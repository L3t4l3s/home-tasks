"""Sub-tasks, priority and tags of a CalDAV list (issue #92): Home Tasks on
Home Assistant's own CalDAV integration on a real server."""
from __future__ import annotations

from datetime import timedelta
from unittest.mock import patch

import pytest

pytest.importorskip("radicale")
pytest.importorskip("caldav")

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.entity_component import async_update_entity
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_capture_events

from custom_components.home_tasks import caldav_adapter
from custom_components.home_tasks.external_view import get_external_tasks_snapshot
from tests.integration.caldav_server import PASSWORD, USER, CalDavServer

DOMAIN = "home_tasks"


@pytest.fixture
def server(tmp_path, socket_enabled):
    """A server of its own for each test."""
    running = CalDavServer(tmp_path)
    yield running
    running.stop()


class Linked:
    """A CalDAV list linked in Home Tasks, and the same list on the server."""

    def __init__(self, hass, other, entity_id, entry, ws) -> None:
        self.hass, self.other, self.entity_id, self.entry, self._ws = hass, other, entity_id, entry, ws

    async def app(self, func, *args, **kwargs):
        """Something another app does or sees on the server."""
        return await self.hass.async_add_executor_job(lambda: func(*args, **kwargs))

    async def look(self) -> None:
        """Home Assistant's regular look at the server."""
        await async_update_entity(self.hass, self.entity_id)
        await self.settle()

    async def settle(self) -> None:
        await self.hass.async_block_till_done(wait_background_tasks=True)

    async def ws(self, command: str, **data):
        await self._ws.send_json_auto_id({"type": f"{DOMAIN}/{command}", "entity_id": self.entity_id, **data})
        answer = await self._ws.receive_json()
        await self.settle()
        assert answer["success"], answer
        return answer["result"]

    async def tasks(self) -> dict[str, dict]:
        """What the card shows, by title."""
        return {t["title"]: t for t in (await self.ws("get_external_tasks"))["tasks"]}

    @property
    def overlay(self):
        return self.hass.data[DOMAIN][self.entry.entry_id]

    @property
    def adapter(self):
        return self.hass.data[f"{DOMAIN}_adapters"][self.entity_id]


async def _link(hass, server, name: str, ws, caldav_entry=None, before=None) -> Linked:
    other = await hass.async_add_executor_job(server.make_list, name)
    if before:
        await hass.async_add_executor_job(before, other)
    if caldav_entry is None:
        caldav_entry = MockConfigEntry(domain="caldav", data={
            "url": server.url, "username": USER, "password": PASSWORD, "verify_ssl": True})
        caldav_entry.add_to_hass(hass)
        assert await hass.config_entries.async_setup(caldav_entry.entry_id)
    else:
        assert await hass.config_entries.async_reload(caldav_entry.entry_id)
    await hass.async_block_till_done()
    entity_id = next(
        e.entity_id for e in er.async_entries_for_config_entry(er.async_get(hass), caldav_entry.entry_id)
        if e.domain == "todo" and e.unique_id.endswith(str(other.calendar.id)))
    entry = MockConfigEntry(domain=DOMAIN, title=f"{name} (External)", data={
        "type": "external", "entity_id": entity_id, "name": name, "provider_type": "caldav"})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    linked = Linked(hass, other, entity_id, entry, ws)
    linked.caldav_entry = caldav_entry
    return linked


@pytest.fixture
async def linked(hass: HomeAssistant, server, hass_ws_client, mock_config_entry) -> Linked:
    return await _link(hass, server, "House", await hass_ws_client(hass))


def _subs(task: dict) -> list[tuple[str, bool]]:
    return [(s["title"], s["completed"]) for s in task["sub_items"]]


# --- Sub-tasks -------------------------------------------------------------


async def test_sub_tasks_of_another_app_are_under_their_task(linked: Linked) -> None:
    def write(other):
        top = other.put("Guest room", "CREATED:20270101T080000Z")
        other.put("Sheets", f"RELATED-TO:{top}", "CREATED:20270101T090000Z", "STATUS:COMPLETED")
        towels = other.put("Towels", f"RELATED-TO;RELTYPE=PARENT:{top}", "CREATED:20270101T100000Z")
        # Home Tasks has one level: a sub-task's sub-task is under the same task.
        other.put("Blue ones", f"RELATED-TO:{towels}", "CREATED:20270101T110000Z")
        other.put("Bins", "RELATED-TO;RELTYPE=SIBLING:whatever")

    await linked.app(write, linked.other)
    await linked.look()
    tasks = await linked.tasks()
    assert set(tasks) == {"Guest room", "Bins"}
    assert _subs(tasks["Guest room"]) == [("Sheets", True), ("Towels", False), ("Blue ones", False)]
    assert tasks["Bins"]["sub_items"] == []
    # Sensors, calendar and plans read without asking the server.
    assert {t["title"] for t in get_external_tasks_snapshot(linked.hass, linked.entity_id)} == set(tasks)


async def test_a_parent_that_names_its_sub_tasks(linked: Linked) -> None:
    kid = await linked.app(linked.other.put, "Kid")
    await linked.app(linked.other.put, "Top", f"RELATED-TO;RELTYPE=CHILD:{kid}")
    await linked.look()
    tasks = await linked.tasks()
    assert set(tasks) == {"Top"} and _subs(tasks["Top"]) == [("Kid", False)]


async def test_a_sub_task_without_its_parent_is_a_task(linked: Linked) -> None:
    await linked.app(linked.other.put, "Orphan", "RELATED-TO:not-in-this-list")
    a = await linked.app(linked.other.put, "A", "RELATED-TO:b-1", uid="a-1")
    await linked.app(linked.other.put, "B", f"RELATED-TO:{a}", uid="b-1")
    await linked.app(linked.other.put, "Self", "RELATED-TO:self-1", uid="self-1")
    await linked.look()
    assert set(await linked.tasks()) == {"Orphan", "A", "B", "Self"}


async def test_sub_task_from_the_card_reaches_the_server(linked: Linked) -> None:
    top = await linked.app(linked.other.put, "Shopping", "X-OTHER-APP:keep me")
    await linked.look()
    sub = await linked.ws("add_external_sub_task", task_uid=top, title="Milk")
    assert _subs((await linked.tasks())["Shopping"]) == [("Milk", False)]
    on_server = await linked.app(linked.other.get, sub["id"])
    assert (str(on_server["summary"]), str(on_server["related-to"])) == ("Milk", top)
    # Nothing was written into the parent.
    assert "RELATED-TO" not in await linked.app(linked.other.text, top)

    await linked.ws("update_external_sub_task", task_uid=top, sub_task_id=sub["id"], title="Oat milk")
    await linked.ws("update_external_sub_task", task_uid=top, sub_task_id=sub["id"], completed=True)
    assert _subs((await linked.tasks())["Shopping"]) == [("Oat milk", True)]
    on_server = await linked.app(linked.other.get, sub["id"])
    assert str(on_server["summary"]) == "Oat milk"
    assert str(on_server["status"]) == "COMPLETED" and "completed" in on_server

    await linked.ws("update_external_sub_task", task_uid=top, sub_task_id=sub["id"], completed=False)
    on_server = await linked.app(linked.other.get, sub["id"])
    assert str(on_server["status"]) == "NEEDS-ACTION" and "completed" not in on_server

    await linked.ws("delete_external_sub_task", task_uid=top, sub_task_id=sub["id"])
    assert list((await linked.app(linked.other.titles)).values()) == ["Shopping"]
    tasks = await linked.tasks()
    assert set(tasks) == {"Shopping"} and tasks["Shopping"]["sub_items"] == []
    assert "X-OTHER-APP:keep me" in await linked.app(linked.other.text, top)


async def test_deleting_a_task_takes_its_sub_tasks_along(linked: Linked) -> None:
    top = await linked.app(linked.other.put, "Trip")
    kid = await linked.app(linked.other.put, "Pack", f"RELATED-TO:{top}")
    await linked.app(linked.other.put, "Socks", f"RELATED-TO:{kid}")
    await linked.app(linked.other.put, "Bins")
    await linked.look()
    # The way the card deletes: through the entity, then what we keep.
    await linked.hass.services.async_call(
        "todo", "remove_item", {"item": top}, target={"entity_id": linked.entity_id}, blocking=True)
    await linked.ws("delete_external_overlay", task_uid=top)
    assert list((await linked.app(linked.other.titles)).values()) == ["Bins"]
    assert set(await linked.tasks()) == {"Bins"}


async def test_deleting_a_sub_task_keeps_the_ones_below_it(linked: Linked) -> None:
    top = await linked.app(linked.other.put, "Trip")
    kid = await linked.app(linked.other.put, "Pack", f"RELATED-TO:{top}")
    socks = await linked.app(linked.other.put, "Socks", f"RELATED-TO:{kid}")
    await linked.look()
    await linked.ws("delete_external_sub_task", task_uid=top, sub_task_id=kid)
    tasks = await linked.tasks()
    assert set(tasks) == {"Trip"} and _subs(tasks["Trip"]) == [("Socks", False)]
    assert str((await linked.app(linked.other.get, socks))["related-to"]) == top


async def test_a_deleted_task_that_is_put_back_shows_again(linked: Linked) -> None:
    top = await linked.app(linked.other.put, "Trip")
    kid = await linked.app(linked.other.put, "Pack", f"RELATED-TO:{top}")
    await linked.look()
    await linked.ws("delete_external_sub_task", task_uid=top, sub_task_id=kid)
    await linked.app(linked.other.put, "Pack", f"RELATED-TO:{top}", uid=kid)
    await linked.look()
    assert _subs((await linked.tasks())["Trip"]) == [("Pack", False)]


async def test_a_deleted_sub_task_the_entity_still_lists(linked: Linked) -> None:
    """It must not turn up as a task until the entity looks again."""
    top = await linked.app(linked.other.put, "Trip")
    kid = await linked.app(linked.other.put, "Pack", f"RELATED-TO:{top}")
    await linked.look()
    with patch.object(caldav_adapter, "async_update_entity"):
        await linked.ws("delete_external_sub_task", task_uid=top, sub_task_id=kid)
        assert set(await linked.tasks()) == {"Trip"}
        assert set(linked.adapter._listed_by_entity()) == {top, kid}
    await linked.look()
    assert set(await linked.tasks()) == {"Trip"} and not linked.adapter._gone


async def test_a_column_without_sub_tasks_shows_them_as_tasks(linked: Linked) -> None:
    """As before they were synced: a card set up then hides sub-tasks."""
    top = await linked.app(linked.other.put, "Trip")
    await linked.app(linked.other.put, "Pack", f"RELATED-TO:{top}")
    await linked.look()
    tasks = (await linked.ws("get_external_tasks", sub_tasks_as_tasks=True))["tasks"]
    assert {t["title"] for t in tasks} == {"Trip", "Pack"}


async def test_local_sub_tasks_stay_and_order_is_kept(linked: Linked) -> None:
    """The ones from before the server's were synced: still there, still
    local, and in one order with the server's."""
    top = await linked.app(linked.other.put, "Shopping")
    await linked.app(linked.other.put, "Milk", f"RELATED-TO:{top}")
    local = await linked.overlay.async_add_sub_task(top, "Bread")
    await linked.look()
    task = (await linked.tasks())["Shopping"]
    assert _subs(task) == [("Milk", False), ("Bread", False)]

    await linked.ws("reorder_external_sub_tasks", task_uid=top,
                    sub_task_ids=[s["id"] for s in reversed(task["sub_items"])])
    await linked.ws("update_external_sub_task", task_uid=top, sub_task_id=local["id"], completed=True)
    assert _subs((await linked.tasks())["Shopping"]) == [("Bread", True), ("Milk", False)]
    await linked.ws("delete_external_sub_task", task_uid=top, sub_task_id=local["id"])
    assert _subs((await linked.tasks())["Shopping"]) == [("Milk", False)]
    assert len(await linked.app(linked.other.titles)) == 2


async def test_long_uids_of_other_apps(linked: Linked) -> None:
    top = await linked.app(linked.other.put, "Top")
    kid = await linked.app(linked.other.put, "Kid", f"RELATED-TO:{top}", uid="k" * 120)
    await linked.look()
    await linked.ws("update_external_sub_task", task_uid=top, sub_task_id=kid, completed=True)
    assert _subs((await linked.tasks())["Top"]) == [("Kid", True)]


# --- Priority and tags -----------------------------------------------------


@pytest.mark.parametrize(("ical", "level"), [
    (0, None), (1, 3), (3, 3), (4, 3), (5, 2), (6, 1), (9, 1), ("x", None), (None, None)])
def test_priority_levels(ical, level) -> None:
    assert caldav_adapter.priority_from_ical(ical) == level


async def test_priority_and_tags_of_another_app(linked: Linked) -> None:
    await linked.app(linked.other.put, "Bill", "PRIORITY:5", "CATEGORIES:Money,Home", "CATEGORIES:home,Urgent")
    await linked.look()
    task = (await linked.tasks())["Bill"]
    assert task["priority"] == 2
    assert task["tags"] == ["money", "home", "urgent"]


async def test_priority_and_tags_from_the_card(linked: Linked) -> None:
    uid = await linked.app(linked.other.put, "Bill", "CATEGORIES:Money,Old", "DESCRIPTION:note")
    await linked.look()
    await linked.ws("update_external_task", task_uid=uid, title="The bill", priority=1, tags=["money", "new"])
    task = (await linked.tasks())["The bill"]
    assert (task["priority"], task["tags"], task["notes"]) == (1, ["money", "new"], "note")
    on_server = await linked.app(linked.other.get, uid)
    assert on_server["priority"] == 9
    # A tag that stays keeps the spelling the other app gave it.
    assert [str(c) for c in on_server["categories"].cats] == ["Money", "new"]
    overlay = linked.overlay.get_overlay(uid)
    assert (overlay["priority"], overlay["tags"]) == (None, [])

    await linked.ws("update_external_task", task_uid=uid, priority=None, tags=[])
    task = (await linked.tasks())["The bill"]
    assert (task["priority"], task["tags"]) == (None, [])
    text = await linked.app(linked.other.text, uid)
    assert "PRIORITY" not in text and "CATEGORIES" not in text


async def test_an_unchanged_priority_is_left_as_the_app_wrote_it(linked: Linked) -> None:
    uid = await linked.app(linked.other.put, "Bill", "PRIORITY:3")
    await linked.look()
    await linked.ws("update_external_task", task_uid=uid, priority=3)
    assert (await linked.app(linked.other.get, uid))["priority"] == 3


async def test_the_two_levels_above_high(linked: Linked) -> None:
    """The server says "high" for them; the level itself is ours - until
    another app changes the priority."""
    uid = await linked.app(linked.other.put, "Bill")
    await linked.look()
    await linked.ws("update_external_task", task_uid=uid, priority=5)
    await linked.look()
    assert (await linked.tasks())["Bill"]["priority"] == 5
    assert (await linked.app(linked.other.get, uid))["priority"] == 1
    await linked.app(linked.other.put, "Bill", uid=uid)
    await linked.look()
    assert (await linked.tasks())["Bill"]["priority"] is None


async def test_local_values_stay_until_edited(linked: Linked) -> None:
    uid = await linked.app(linked.other.put, "Bill", "CATEGORIES:Money")
    await linked.overlay.async_set_overlay(uid, priority=2, tags=["mine"])
    await linked.look()
    task = (await linked.tasks())["Bill"]
    assert (task["priority"], task["tags"]) == (2, ["money", "mine"])
    assert "PRIORITY" not in await linked.app(linked.other.text, uid)
    await linked.ws("update_external_task", task_uid=uid, tags=["mine"])
    assert (await linked.tasks())["Bill"]["tags"] == ["mine"]
    assert [str(c) for c in (await linked.app(linked.other.get, uid))["categories"].cats] == ["mine"]


async def test_create_with_everything(linked: Linked) -> None:
    result = await linked.ws("create_external_task", title="Bill", priority=3, tags=["money"],
                             due_date="2030-01-02", due_time="17:00")
    task = (await linked.tasks())["Bill"]
    assert (task["id"], task["priority"], task["tags"]) == (result["uid"], 3, ["money"])
    on_server = await linked.app(linked.other.get, result["uid"])
    assert on_server["priority"] == 1 and "due" in on_server
    assert linked.overlay.get_overlay(result["uid"])["tags"] == []


# --- The rest of Home Tasks ------------------------------------------------


async def test_events_are_for_tasks_not_sub_tasks(linked: Linked) -> None:
    from custom_components.home_tasks import _check_external_due_dates

    yesterday = (dt_util.now().date() - timedelta(days=1)).strftime("%Y%m%d")
    top = await linked.app(linked.other.put, "Trip", f"DUE;VALUE=DATE:{yesterday}", "CATEGORIES:Fun")
    await linked.app(linked.other.put, "Pack", f"DUE;VALUE=DATE:{yesterday}", f"RELATED-TO:{top}")
    await linked.look()
    events = async_capture_events(linked.hass, f"{DOMAIN}_task_overdue")
    _check_external_due_dates(linked.hass, dt_util.now().date().isoformat(), {})
    await linked.settle()
    assert [(e.data["task_title"], e.data["tags"]) for e in events] == [("Trip", ["fun"])]


async def test_a_recurring_task_reopens_with_its_sub_tasks(linked: Linked) -> None:
    from custom_components.home_tasks import _async_reopen_external_task

    top = await linked.app(linked.other.put, "Clean", "DUE;VALUE=DATE:20270101")
    kid = await linked.app(linked.other.put, "Bath", f"RELATED-TO:{top}")
    await linked.look()
    await linked.overlay.async_add_sub_task(top, "Local")
    await linked.ws("update_external_task", task_uid=top, recurrence_enabled=True,
                    recurrence_type="interval", recurrence_unit="days", recurrence_value=1)
    for sub in (await linked.tasks())["Clean"]["sub_items"]:
        await linked.ws("update_external_sub_task", task_uid=top, sub_task_id=sub["id"], completed=True)
    await linked.ws("update_external_task", task_uid=top, completed=True)
    await _async_reopen_external_task(linked.hass, linked.entry.entry_id, linked.entity_id, top)
    await linked.settle()
    task = (await linked.tasks())["Clean"]
    assert not task["completed"]
    assert _subs(task) == [("Bath", False), ("Local", False)]
    assert str((await linked.app(linked.other.get, kid))["status"]) == "NEEDS-ACTION"
    assert [s["title"] for s in linked.overlay.get_overlay(top)["sub_items"]] == ["Local"]


@pytest.mark.parametrize("sub_tasks_too", [True, False])
async def test_a_recurring_task_deleted_while_waiting_comes_back_whole(
    linked: Linked, sub_tasks_too: bool
) -> None:
    from custom_components.home_tasks import _async_reopen_external_task

    top = await linked.app(linked.other.put, "Clean", "PRIORITY:5", "CATEGORIES:Home")
    kid = await linked.app(linked.other.put, "Bath", f"RELATED-TO:{top}")
    await linked.look()
    await linked.ws("update_external_task", task_uid=top, recurrence_enabled=True,
                    recurrence_type="interval", recurrence_unit="days", recurrence_value=1)
    await linked.ws("update_external_task", task_uid=top, completed=True)
    await linked.app(linked.other.delete, top)
    if sub_tasks_too:
        await linked.app(linked.other.delete, kid)
    await linked.look()
    await _async_reopen_external_task(linked.hass, linked.entry.entry_id, linked.entity_id, top)
    await linked.settle()
    tasks = await linked.tasks()
    assert set(tasks) == {"Clean"}
    task = tasks["Clean"]
    assert task["id"] != top and not task["completed"] and task["recurrence_enabled"]
    assert (task["priority"], task["tags"], _subs(task)) == (2, ["home"], [("Bath", False)])
    assert len(await linked.app(linked.other.titles)) == 2


async def test_a_recurring_task_made_a_sub_task_is_not_gone(linked: Linked) -> None:
    from custom_components.home_tasks.external_watch import _ExternalWatch

    uid = await linked.app(linked.other.put, "Bath")
    top = await linked.app(linked.other.put, "Clean")
    await linked.look()
    await linked.ws("update_external_task", task_uid=uid, recurrence_enabled=True,
                    recurrence_type="interval", recurrence_unit="days", recurrence_value=1)
    watch = _ExternalWatch(linked.hass, linked.entry.entry_id, linked.entity_id)
    await watch.async_check()
    await linked.app(linked.other.put, "Bath", f"RELATED-TO:{top}", uid=uid)
    await linked.look()
    await watch.async_check()
    assert not watch.missing_since
    watch.cancel()


async def test_move_to_a_native_list_and_back(linked: Linked, mock_config_entry, store) -> None:
    from custom_components.home_tasks.websocket_api import async_move_task_any

    top = await linked.app(linked.other.put, "Trip", "PRIORITY:5", "CATEGORIES:Fun")
    await linked.app(linked.other.put, "Pack", f"RELATED-TO:{top}", "STATUS:COMPLETED", uid="p" * 60)
    await linked.app(linked.other.put, "Tickets", f"RELATED-TO:{top}")
    await linked.look()
    await async_move_task_any(linked.hass, task_id=top, src_entity_id=linked.entity_id,
                              tgt_list_id=mock_config_entry.entry_id)
    await linked.settle()
    native = store.tasks[0]
    assert (native["priority"], native["tags"]) == (2, ["fun"])
    assert sorted(_subs(native)) == [("Pack", True), ("Tickets", False)]
    assert all(len(s["id"]) <= 40 for s in native["sub_items"])
    assert await linked.app(linked.other.titles) == {}
    assert await linked.tasks() == {}

    await async_move_task_any(linked.hass, task_id=native["id"], src_list_id=mock_config_entry.entry_id,
                              tgt_entity_id=linked.entity_id)
    await linked.settle()
    tasks = await linked.tasks()
    assert set(tasks) == {"Trip"}
    assert (tasks["Trip"]["priority"], tasks["Trip"]["tags"]) == (2, ["fun"])
    assert sorted(_subs(tasks["Trip"])) == [("Pack", True), ("Tickets", False)]
    assert sorted((await linked.app(linked.other.titles)).values()) == ["Pack", "Tickets", "Trip"]


async def test_services_and_duplicate(linked: Linked) -> None:
    from custom_components.home_tasks.websocket_api import async_duplicate_external_task

    await linked.hass.services.async_call(DOMAIN, "add_task", {
        "entry_id": linked.entry.entry_id, "title": "Trip", "priority": 5, "tags": "fun",
        "sub_tasks": ["Pack", "Tickets"]}, blocking=True)
    await linked.settle()
    task = (await linked.tasks())["Trip"]
    assert sorted(_subs(task)) == [("Pack", False), ("Tickets", False)]
    assert (task["priority"], task["tags"]) == (5, ["fun"])
    copy = await async_duplicate_external_task(linked.hass, linked.entity_id, task["id"])
    await linked.settle()
    tasks = (await linked.ws("get_external_tasks"))["tasks"]
    assert len(tasks) == 2
    twin = next(t for t in tasks if t["id"] == copy)
    assert (twin["priority"], twin["tags"], len(twin["sub_items"])) == (5, ["fun"], 2)
    assert len(await linked.app(linked.other.titles)) == 6


# --- Reading the server ----------------------------------------------------


async def test_the_server_is_read_once_per_look(linked: Linked) -> None:
    await linked.app(linked.other.put, "Bins")
    with patch.object(caldav_adapter, "_read_server", wraps=caldav_adapter._read_server) as read:
        await linked.look()
        for _ in range(3):
            await linked.tasks()
        assert read.call_count == 1


async def test_a_failing_read_keeps_what_is_known(linked: Linked, caplog) -> None:
    top = await linked.app(linked.other.put, "Trip")
    await linked.app(linked.other.put, "Pack", f"RELATED-TO:{top}")
    await linked.look()
    with patch.object(caldav_adapter, "_read_server", side_effect=OSError("away")) as read:
        await linked.look()
        for _ in range(3):
            tasks = await linked.tasks()
        assert read.call_count == 1  # not once per card
    assert set(tasks) == {"Trip"} and _subs(tasks["Trip"]) == [("Pack", False)]
    assert caplog.text.count("Could not read the sub-tasks") == 1


def _trouble(*args, **kwargs):
    """What the library raises when Nextcloud answers with its error page."""
    from caldav.lib.error import NotFoundError

    raise NotFoundError("404 Not Found\n\n<!DOCTYPE html>\n<html>Page not found</html>")


async def test_a_server_in_trouble_has_not_deleted_anything(linked: Linked) -> None:
    """Its 404 is not the 404 of a task that is gone already."""
    top = await linked.app(linked.other.put, "Trip")
    kid = await linked.app(linked.other.put, "Pack", f"RELATED-TO:{top}")
    await linked.look()
    calendar = type(linked.other.calendar)
    with patch.object(calendar, "search", _trouble):
        await linked._ws.send_json_auto_id({
            "type": f"{DOMAIN}/delete_external_sub_task", "entity_id": linked.entity_id,
            "task_uid": top, "sub_task_id": kid})
        answer = await linked._ws.receive_json()
    assert not answer["success"]
    assert "404 Not Found" in answer["error"]["message"]
    assert "html" not in answer["error"]["message"]
    assert _subs((await linked.tasks())["Trip"]) == [("Pack", False)]

    # Trouble with the one request only: done at the second try.
    find, calls = caldav_adapter._find, []

    def _once(*args):
        calls.append(args)
        return _trouble() if len(calls) == 1 else find(*args)

    with patch.object(caldav_adapter, "_find", _once):
        await linked.ws("delete_external_sub_task", task_uid=top, sub_task_id=kid)
    assert list((await linked.app(linked.other.titles)).values()) == ["Trip"]


async def test_deleting_what_another_app_has_deleted(linked: Linked) -> None:
    top = await linked.app(linked.other.put, "Trip")
    kid = await linked.app(linked.other.put, "Pack", f"RELATED-TO:{top}")
    await linked.look()
    await linked.app(linked.other.delete, kid)
    await linked.ws("delete_external_sub_task", task_uid=top, sub_task_id=kid)
    assert (await linked.tasks())["Trip"]["sub_items"] == []


async def test_without_the_connection_it_is_a_plain_list(linked: Linked) -> None:
    uid = await linked.app(linked.other.put, "Bill")
    await linked.look()
    entity = linked.hass.data["todo"].get_entity(linked.entity_id)
    with patch.object(type(entity), "_calendar", None, create=True):
        calendar = entity.__dict__.pop("_calendar")
        try:
            assert linked.adapter.capabilities.to_dict()["can_sync_sub_items"] is False
            unsynced = await linked.adapter.async_update_task(uid, {"priority": 2, "tags": ["a"]})
            assert unsynced == {"priority": 2, "tags": ["a"]}
            await linked.ws("add_external_sub_task", task_uid=uid, title="Here")
        finally:
            entity.__dict__["_calendar"] = calendar
    assert [s["title"] for s in linked.overlay.get_overlay(uid)["sub_items"]] == ["Here"]
    assert linked.adapter.capabilities.to_dict()["can_sync_sub_items"] is True


async def test_a_list_linked_before_is_picked_up(hass, server, hass_ws_client, mock_config_entry) -> None:
    """Set up with tasks already there - what an update meets."""
    def before(other):
        top = other.put("Trip")
        other.put("Pack", f"RELATED-TO:{top}")

    linked = await _link(hass, server, "Old", await hass_ws_client(hass), before=before)
    assert [t["title"] for t in get_external_tasks_snapshot(hass, linked.entity_id)] == ["Trip"]
    assert await hass.config_entries.async_unload(linked.entry.entry_id)


async def test_trouble_right_after_creating_loses_nothing(linked: Linked) -> None:
    """The task is on the server; its priority and tags are kept locally."""
    with patch.object(caldav_adapter, "_find", _trouble):
        result = await linked.ws("create_external_task", title="Bill", priority=2, tags=["money"])
    task = (await linked.tasks())["Bill"]
    assert (task["id"], task["priority"], task["tags"]) == (result["uid"], 2, ["money"])
    assert "PRIORITY" not in await linked.app(linked.other.text, result["uid"])
