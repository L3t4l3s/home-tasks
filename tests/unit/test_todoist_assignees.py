"""Issue #95: who a task is assigned to in Todoist shows in Home Tasks.

Todoist's api/v1 reads the assignee back as ``responsible_uid``. The adapter
matches it to a person by name, the way a write matches a person to a
collaborator, and the merge puts it over what the overlay keeps.
"""
from __future__ import annotations

from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock

from custom_components.home_tasks.provider_adapters import TodoistAdapter
from custom_components.home_tasks.todoist_api import TodoistTask
from custom_components.home_tasks.websocket_api import _assignees_with_provider

PERSONS = {"person.andreas": "Andreas", "person.maria": "Maria", "person.kid": "Kid"}


def _adapter(collaborators=(("1", "Andreas Wiedmer"), ("2", "Maria")), read=True):
    states = {eid: SimpleNamespace(entity_id=eid, attributes={"friendly_name": name}) for eid, name in PERSONS.items()}
    hass = MagicMock()
    hass.states.get = lambda eid: states.get(eid)
    hass.states.async_all = lambda domain=None: list(states.values())
    adapter = TodoistAdapter(hass, "todo.family", {}, "tok")
    api = MagicMock()
    api.get_all_reminders = AsyncMock(return_value=[])
    api.update_task = AsyncMock()
    adapter._api = api
    adapter._project_id = "P"
    adapter._collaborators = [SimpleNamespace(id=cid, name=name) for cid, name in collaborators]
    adapter._collaborators_read = read
    return adapter, api


def _task(assignee: str | None) -> TodoistTask:
    return TodoistTask.from_dict({"id": "t1", "content": "Cat litter", "responsible_uid": assignee})


def test_api_v1_names_the_assignee_responsible_uid():
    assert TodoistTask.from_dict({"id": "1", "responsible_uid": 2}).assignee_id == "2"
    assert TodoistTask.from_dict({"id": "1", "assignee_id": 7}).assignee_id == "7"   # REST v2
    assert TodoistTask.from_dict({"id": "1", "responsible_uid": None}).assignee_id is None


async def test_the_second_member_is_read_as_their_person():
    adapter, api = _adapter()
    api.get_tasks = AsyncMock(return_value=[_task("2")])
    (item,) = await adapter.async_read_tasks()
    assert item["assignee"] == {"person": "person.maria", "synced": ["person.andreas", "person.maria"]}


async def test_unassigned_in_todoist_is_read_as_nobody():
    adapter, api = _adapter()
    api.get_tasks = AsyncMock(return_value=[_task(None)])
    (item,) = await adapter.async_read_tasks()
    assert item["assignee"]["person"] is None


async def test_nothing_is_told_without_the_collaborators_or_for_a_stranger():
    adapter, api = _adapter(read=False)
    api.get_tasks = AsyncMock(return_value=[_task("2")])
    (item,) = await adapter.async_read_tasks()
    assert "assignee" not in item

    adapter, api = _adapter(collaborators=(("9", "Somebody Else"),))
    api.get_tasks = AsyncMock(return_value=[_task("9")])
    (item,) = await adapter.async_read_tasks()
    assert "assignee" not in item


async def test_a_project_that_is_not_shared_has_no_say():
    """Todoist drops assignments in a project nobody shares: a person set in
    Home Tasks must not go because Todoist reports nobody."""
    adapter, api = _adapter(collaborators=(("1", "Andreas Wiedmer"),))
    api.get_tasks = AsyncMock(return_value=[_task(None)])
    (item,) = await adapter.async_read_tasks()
    assert "assignee" not in item


async def test_assigning_somebody_todoist_does_not_know_clears_it_there():
    adapter, api = _adapter()
    api.get_task = AsyncMock(return_value=_task("2"))
    await adapter.async_update_task("t1", {"assigned_person": "person.kid"})
    assert api.update_task.await_args.kwargs.get("assignee_id", "missing") is None


SYNCED = {"synced": ["person.andreas", "person.maria"]}


def test_the_provider_assignee_leads():
    assert _assignees_with_provider([], {"person": "person.maria", **SYNCED}) == {
        "assigned_person": "person.maria", "assigned_persons": ["person.maria"],
    }


def test_reassigned_in_todoist_replaces_the_first_one_and_keeps_the_rest():
    merged = _assignees_with_provider(["person.andreas", "person.kid"], {"person": "person.maria", **SYNCED})
    assert merged["assigned_persons"] == ["person.maria", "person.kid"]


def test_unassigned_in_todoist_drops_only_who_todoist_held():
    merged = _assignees_with_provider(["person.andreas", "person.kid"], {"person": None, **SYNCED})
    assert merged["assigned_persons"] == ["person.kid"]
    # Somebody Todoist cannot hold was never there: stays.
    merged = _assignees_with_provider(["person.kid"], {"person": None, **SYNCED})
    assert merged["assigned_persons"] == ["person.kid"]


def test_without_word_from_the_provider_the_overlay_stands():
    assert _assignees_with_provider(["person.kid", "person.maria"], None) == {
        "assigned_person": "person.kid", "assigned_persons": ["person.kid", "person.maria"],
    }
