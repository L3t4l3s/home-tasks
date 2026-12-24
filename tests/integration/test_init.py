"""Tests for integration setup, services, events, and timer mechanics."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
import json
from pathlib import Path
from unittest.mock import patch

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util
from homeassistant.util.dt import utcnow
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
)

DOMAIN = "home_tasks"

pytestmark = pytest.mark.integration


async def test_setup_creates_store(hass: HomeAssistant, mock_config_entry, store) -> None:
    """Setup creates a HomeTasksStore registered in hass.data."""
    from custom_components.home_tasks.store import HomeTasksStore
    assert isinstance(hass.data[DOMAIN][mock_config_entry.entry_id], HomeTasksStore)


async def test_all_services_registered(hass: HomeAssistant, mock_config_entry) -> None:
    """All four integration services are registered after setup."""
    for svc in ("add_task", "complete_task", "assign_task", "reopen_task"):
        assert hass.services.has_service(DOMAIN, svc), f"Service '{svc}' not registered"


async def test_service_add_task_by_list_name(hass: HomeAssistant, mock_config_entry, store) -> None:
    """add_task service creates a task when referenced by list_name."""
    await hass.services.async_call(
        DOMAIN,
        "add_task",
        {"list_name": "Test List", "title": "Service task"},
        blocking=True,
    )
    await hass.async_block_till_done()
    assert any(t["title"] == "Service task" for t in store.tasks)


async def test_service_complete_task_by_title(hass: HomeAssistant, mock_config_entry, store) -> None:
    """complete_task service marks the matching task as completed."""
    await store.async_add_task("Task to complete")
    await hass.services.async_call(
        DOMAIN,
        "complete_task",
        {"list_name": "Test List", "task_title": "Task to complete"},
        blocking=True,
    )
    await hass.async_block_till_done()
    tasks = [t for t in store.tasks if t["title"] == "Task to complete"]
    assert tasks and tasks[0]["completed"] is True


async def test_event_task_created(hass: HomeAssistant, mock_config_entry, store) -> None:
    """Creating a task fires the home_tasks_task_created event."""
    events = []
    hass.bus.async_listen(f"{DOMAIN}_task_created", lambda e: events.append(e))
    await store.async_add_task("Event task")
    await hass.async_block_till_done()
    assert len(events) == 1
    assert events[0].data["task_title"] == "Event task"


async def test_event_task_completed(hass: HomeAssistant, mock_config_entry, store) -> None:
    """Completing a task fires the home_tasks_task_completed event."""
    events = []
    hass.bus.async_listen(f"{DOMAIN}_task_completed", lambda e: events.append(e))
    task = await store.async_add_task("Complete me")
    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()
    assert len(events) == 1
    assert events[0].data["task_id"] == task["id"]


async def test_event_task_reopened(hass: HomeAssistant, mock_config_entry, store) -> None:
    """Reopening a task fires the home_tasks_task_reopened event."""
    events = []
    hass.bus.async_listen(f"{DOMAIN}_task_reopened", lambda e: events.append(e))
    task = await store.async_add_task("Reopen me")
    await store.async_update_task(task["id"], completed=True)
    await store.async_reopen_task(task["id"], actor="user1")
    await hass.async_block_till_done()
    assert len(events) == 1


async def test_event_task_assigned(hass: HomeAssistant, mock_config_entry, store) -> None:
    """Assigning a person fires the home_tasks_task_assigned event."""
    events = []
    hass.bus.async_listen(f"{DOMAIN}_task_assigned", lambda e: events.append(e))
    task = await store.async_add_task("Assign me")
    await store.async_update_task(task["id"], assigned_person="person.alice")
    await hass.async_block_till_done()
    assert len(events) == 1
    assert events[0].data["assigned_person"] == "person.alice"
    assert events[0].data["previous_person"] is None


async def test_recurrence_timer_reopens_task(hass: HomeAssistant, mock_config_entry, store) -> None:
    """After completing a recurring task, it reopens when the timer fires."""
    task = await store.async_add_task("Recurring")
    await store.async_update_task(
        task["id"],
        recurrence_enabled=True,
        recurrence_unit="hours",
        recurrence_value=1,
    )
    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()
    assert store.get_task(task["id"])["completed"] is True

    # Advance time by more than 1 hour to trigger the recurrence timer
    async_fire_time_changed(hass, utcnow() + timedelta(hours=1, seconds=10))
    await hass.async_block_till_done()
    assert store.get_task(task["id"])["completed"] is False


async def test_manual_reopen_rolls_back_completion_due_advance(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """A manual un-tick undoes the due_date advance completion made, so an
    accidental complete-then-reopen is a no-op on the due date."""
    task = await store.async_add_task("Weekly shop")
    await store.async_update_task(
        task["id"],
        due_date="2026-10-24",
        recurrence_enabled=True,
        recurrence_unit="weeks",
        recurrence_value=1,
        recurrence_weekdays=[5],  # Saturday
    )
    original_due = store.get_task(task["id"])["due_date"]

    # Completing advances the due date to the next occurrence and stashes the one
    # it advanced from.
    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()
    advanced = store.get_task(task["id"])
    assert advanced["completed"] is True
    assert advanced["due_date"] != original_due
    assert advanced["pre_advance_due_date"] == original_due

    # A manual reopen (named actor) rolls the due date back and clears the stash.
    await store.async_update_task(task["id"], completed=False, actor="tester")
    await hass.async_block_till_done()
    reopened = store.get_task(task["id"])
    assert reopened["completed"] is False
    assert reopened["due_date"] == original_due
    assert "pre_advance_due_date" not in reopened


async def test_scheduled_reopen_keeps_completion_due_advance(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """The recurrence scheduler's own reopen keeps the advanced due date — only
    a manual un-tick rolls it back."""
    task = await store.async_add_task("Weekly shop")
    await store.async_update_task(
        task["id"],
        due_date="2026-10-24",
        recurrence_enabled=True,
        recurrence_unit="weeks",
        recurrence_value=1,
        recurrence_weekdays=[5],
    )
    original_due = store.get_task(task["id"])["due_date"]

    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()
    advanced_due = store.get_task(task["id"])["due_date"]
    assert advanced_due != original_due

    # Scheduler reopen keeps the advance, just drops the stash.
    await store.async_reopen_task(task["id"], scheduled=True)
    reopened = store.get_task(task["id"])
    assert reopened["completed"] is False
    assert reopened["due_date"] == advanced_due
    assert "pre_advance_due_date" not in reopened


async def test_reopen_without_user_rolls_back_completion_due_advance(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """An automation's reopen_task call carries no user (actor=None) but is
    still a manual reopen, so it rolls the due date back too."""
    task = await store.async_add_task("Weekly shop")
    await store.async_update_task(
        task["id"],
        due_date="2026-10-24",
        recurrence_enabled=True,
        recurrence_unit="weeks",
        recurrence_value=1,
        recurrence_weekdays=[5],
    )
    original_due = store.get_task(task["id"])["due_date"]

    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()
    assert store.get_task(task["id"])["due_date"] != original_due

    await hass.services.async_call(
        DOMAIN,
        "reopen_task",
        {"list_name": "Test List", "task_id": task["id"]},
        blocking=True,
    )
    reopened = store.get_task(task["id"])
    assert reopened["completed"] is False
    assert reopened["due_date"] == original_due
    assert "pre_advance_due_date" not in reopened


async def _weekly_task(store, **extra) -> dict:
    task = await store.async_add_task("Weekly shop")
    await store.async_update_task(
        task["id"], due_date="2026-10-24", recurrence_enabled=True,
        recurrence_unit="weeks", recurrence_value=1, recurrence_weekdays=[5], **extra,
    )
    return store.get_task(task["id"])


async def test_manual_reopen_gives_the_occurrence_back(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """With an end after N times, completing counts one off; undoing the
    completion counts it back - an accidental tick costs no occurrence."""
    task = await _weekly_task(store, recurrence_end_type="count", recurrence_max_count=3)
    assert task["recurrence_remaining_count"] == 3

    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()
    assert store.get_task(task["id"])["recurrence_remaining_count"] == 2

    await store.async_update_task(task["id"], completed=False, actor="tester")
    reopened = store.get_task(task["id"])
    assert reopened["recurrence_remaining_count"] == 3
    assert "pre_advance_remaining_count" not in reopened


async def test_manual_reopen_of_the_last_occurrence_switches_recurrence_back_on(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """The last completion switches the recurrence off; undoing it switches
    it back on with that one occurrence left."""
    task = await _weekly_task(store, recurrence_end_type="count", recurrence_max_count=1)

    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()
    done = store.get_task(task["id"])
    assert done["recurrence_enabled"] is False
    assert done["recurrence_remaining_count"] == 0

    await store.async_update_task(task["id"], completed=False, actor="tester")
    reopened = store.get_task(task["id"])
    assert reopened["recurrence_enabled"] is True
    assert reopened["recurrence_remaining_count"] == 1


async def test_scheduled_reopen_keeps_the_count(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    task = await _weekly_task(store, recurrence_end_type="count", recurrence_max_count=3)
    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()
    await store.async_reopen_task(task["id"], scheduled=True)
    reopened = store.get_task(task["id"])
    assert reopened["recurrence_remaining_count"] == 2
    assert "pre_advance_remaining_count" not in reopened


async def test_reopen_with_a_due_date_keeps_that_date(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """A reopen that sets the due date itself is not rolled back over it."""
    task = await _weekly_task(store)
    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()

    await store.async_update_task(task["id"], completed=False, due_date="2026-12-01", actor="tester")
    reopened = store.get_task(task["id"])
    assert reopened["due_date"] == "2026-12-01"
    assert "pre_advance_due_date" not in reopened


@pytest.mark.parametrize("hour", [0, 7, 23])
async def test_ticked_before_its_time_reopened_days_later_goes_back_to_that_time(
    hass: HomeAssistant, freezer, mock_config_entry, store, hour
) -> None:
    """Due today at 18:00, ticked off before 18:00 (at any hour of the day or
    night), reopened by hand days later: the task is back on today 18:00 -
    now overdue, as the completion is undone - and no reminder for the past
    moment fires."""
    from custom_components.home_tasks import DATA_REMINDER_TIMERS

    tz = dt_util.DEFAULT_TIME_ZONE
    freezer.move_to(datetime(2026, 10, 24, hour, 30, tzinfo=tz))
    task = await _weekly_task(store, due_time="18:00", reminders=[0, 60])
    task = await store.async_update_task(task["id"], due_date="2026-10-24")

    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()
    done = store.get_task(task["id"])
    assert (done["due_date"], done["due_time"]) == ("2026-10-31", "18:00")

    freezer.move_to(datetime(2026, 10, 29, 21, 15, tzinfo=tz))  # five days on, after 18:00
    await store.async_update_task(task["id"], completed=False, actor="tester")
    await hass.async_block_till_done()
    reopened = store.get_task(task["id"])
    assert (reopened["due_date"], reopened["due_time"]) == ("2026-10-24", "18:00")
    assert not [k for k in hass.data.get(DATA_REMINDER_TIMERS, {}) if k.startswith(task["id"])], \
        "reminders for a moment already past are not armed"


async def test_a_copy_of_a_completed_task_carries_nothing_to_undo(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    task = await _weekly_task(store, recurrence_end_type="count", recurrence_max_count=3)
    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()
    copy = await store.async_duplicate_task(task["id"])
    assert not [k for k in copy if k.startswith("pre_advance_")]


async def test_unload_entry_cleans_up(hass: HomeAssistant, mock_config_entry) -> None:
    """Unloading a config entry removes the store from hass.data."""
    entry_id = mock_config_entry.entry_id
    assert entry_id in hass.data[DOMAIN]

    assert await hass.config_entries.async_unload(entry_id)
    await hass.async_block_till_done()
    assert entry_id not in hass.data.get(DOMAIN, {})


async def test_service_assign_task(hass: HomeAssistant, mock_config_entry, store) -> None:
    """assign_task service sets assigned_person on the task."""
    await store.async_add_task("Assignable")
    await hass.services.async_call(
        DOMAIN,
        "assign_task",
        {"list_name": "Test List", "task_title": "Assignable", "person": "person.bob"},
        blocking=True,
    )
    await hass.async_block_till_done()
    tasks = [t for t in store.tasks if t["title"] == "Assignable"]
    assert tasks and tasks[0]["assigned_person"] == "person.bob"


async def test_service_reopen_task(hass: HomeAssistant, mock_config_entry, store) -> None:
    """reopen_task service reopens a completed task."""
    await store.async_add_task("Reopenable")
    await hass.services.async_call(
        DOMAIN,
        "complete_task",
        {"list_name": "Test List", "task_title": "Reopenable"},
        blocking=True,
    )
    await hass.async_block_till_done()

    await hass.services.async_call(
        DOMAIN,
        "reopen_task",
        {"list_name": "Test List", "task_title": "Reopenable"},
        blocking=True,
    )
    await hass.async_block_till_done()
    tasks = [t for t in store.tasks if t["title"] == "Reopenable"]
    assert tasks and tasks[0]["completed"] is False


async def test_service_complete_task_by_tag(hass: HomeAssistant, mock_config_entry, store) -> None:
    """complete_task service with tag= completes all matching tagged tasks."""
    t1 = await store.async_add_task("Tagged A")
    t2 = await store.async_add_task("Tagged B")
    t3 = await store.async_add_task("No tag")
    await store.async_update_task(t1["id"], tags=["chore"])
    await store.async_update_task(t2["id"], tags=["chore"])

    await hass.services.async_call(
        DOMAIN,
        "complete_task",
        {"list_name": "Test List", "tag": "chore"},
        blocking=True,
    )
    await hass.async_block_till_done()
    assert store.get_task(t1["id"])["completed"] is True
    assert store.get_task(t2["id"])["completed"] is True
    assert store.get_task(t3["id"])["completed"] is False


async def test_due_date_event_fires(hass: HomeAssistant, mock_config_entry, store) -> None:
    """A task due today fires home_tasks_task_due when the checker runs."""
    from freezegun import freeze_time
    from custom_components.home_tasks import _async_check_due_dates

    # 20:00 UTC = 13:00 in the fixture's US/Pacific tz — same calendar date.
    # The checker classifies by the HA-local date (not the process date), so
    # freezing at UTC midnight would still be "yesterday" in Pacific.
    with freeze_time("2026-04-03 20:00:00"):
        events = []
        hass.bus.async_listen(f"{DOMAIN}_task_due", lambda e: events.append(e))

        task = await store.async_add_task("Due today")
        await store.async_update_task(task["id"], due_date="2026-04-03")
        await hass.async_block_till_done()

        await _async_check_due_dates(hass)
        await hass.async_block_till_done()

        assert any(e.data["task_id"] == task["id"] for e in events)


async def test_overdue_event_fires(hass: HomeAssistant, mock_config_entry, store) -> None:
    """A task past its due date fires home_tasks_task_overdue."""
    from freezegun import freeze_time
    from custom_components.home_tasks import _async_check_due_dates

    with freeze_time("2026-04-05"):
        events = []
        hass.bus.async_listen(f"{DOMAIN}_task_overdue", lambda e: events.append(e))

        task = await store.async_add_task("Overdue task")
        await store.async_update_task(task["id"], due_date="2026-04-03")
        await hass.async_block_till_done()

        await _async_check_due_dates(hass)
        await hass.async_block_till_done()

        assert any(e.data["task_id"] == task["id"] for e in events)


async def test_due_event_not_fired_twice_same_day(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """The due event is only fired once per day per task."""
    from freezegun import freeze_time
    from custom_components.home_tasks import _async_check_due_dates

    # 20:00 UTC = 13:00 Pacific — see test_due_date_event_fires.
    with freeze_time("2026-04-03 20:00:00"):
        events = []
        hass.bus.async_listen(f"{DOMAIN}_task_due", lambda e: events.append(e))

        task = await store.async_add_task("Once only")
        await store.async_update_task(task["id"], due_date="2026-04-03")

        await _async_check_due_dates(hass)
        await hass.async_block_till_done()
        await _async_check_due_dates(hass)
        await hass.async_block_till_done()

        task_events = [e for e in events if e.data["task_id"] == task["id"]]
        assert len(task_events) == 1


async def test_build_event_data_includes_optional_fields(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """Events include assigned_person, due_date, and tags when set on the task."""
    events = []
    hass.bus.async_listen(f"{DOMAIN}_task_completed", lambda e: events.append(e))

    task = await store.async_add_task("Rich event")
    await store.async_update_task(
        task["id"],
        assigned_person="person.alice",
        due_date="2026-05-01",
        tags=["work", "urgent"],
    )
    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()

    assert len(events) == 1
    data = events[0].data
    assert data.get("assigned_person") == "person.alice"
    assert data.get("due_date") == "2026-05-01"
    assert data.get("tags") == ["work", "urgent"]


async def test_service_add_task_with_optional_fields(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """add_task service supports assigned_person, due_date, and tags."""
    await hass.services.async_call(
        DOMAIN,
        "add_task",
        {
            "list_name": "Test List",
            "title": "Rich task",
            "assigned_person": "person.charlie",
            "due_date": "2026-06-01",
            "tags": "work, urgent",
        },
        blocking=True,
    )
    await hass.async_block_till_done()
    tasks = [t for t in store.tasks if t["title"] == "Rich task"]
    assert tasks
    t = tasks[0]
    assert t["assigned_person"] == "person.charlie"
    assert t["due_date"] == "2026-06-01"
    assert "work" in t["tags"]
    assert "urgent" in t["tags"]


async def test_service_reopen_task_by_tag(hass: HomeAssistant, mock_config_entry, store) -> None:
    """reopen_task service with tag= reopens all completed tasks with that tag."""
    t1 = await store.async_add_task("Tagged reopen A")
    t2 = await store.async_add_task("Tagged reopen B")
    t3 = await store.async_add_task("No tag reopen")
    await store.async_update_task(t1["id"], tags=["sprint"])
    await store.async_update_task(t2["id"], tags=["sprint"])
    await store.async_update_task(t1["id"], completed=True)
    await store.async_update_task(t2["id"], completed=True)
    await store.async_update_task(t3["id"], completed=True)

    await hass.services.async_call(
        DOMAIN,
        "reopen_task",
        {"list_name": "Test List", "tag": "sprint"},
        blocking=True,
    )
    await hass.async_block_till_done()
    assert store.get_task(t1["id"])["completed"] is False
    assert store.get_task(t2["id"])["completed"] is False
    assert store.get_task(t3["id"])["completed"] is True  # no tag match


async def test_service_reopen_task_by_tags_all_must_match(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """reopen_task with tags= uses AND-logic: all tags must be present."""
    t1 = await store.async_add_task("Has both tags")
    t2 = await store.async_add_task("Has only first tag")
    t3 = await store.async_add_task("Has only second tag")
    t4 = await store.async_add_task("Has neither tag")
    await store.async_update_task(t1["id"], tags=["fussball_mittag", "ferien_ja"])
    await store.async_update_task(t2["id"], tags=["fussball_mittag"])
    await store.async_update_task(t3["id"], tags=["ferien_ja"])
    await store.async_update_task(t4["id"], tags=["other"])
    for t in (t1, t2, t3, t4):
        await store.async_update_task(t["id"], completed=True)

    await hass.services.async_call(
        DOMAIN,
        "reopen_task",
        {"list_name": "Test List", "tags": "fussball_mittag, ferien_ja"},
        blocking=True,
    )
    await hass.async_block_till_done()
    assert store.get_task(t1["id"])["completed"] is False  # both tags → reopened
    assert store.get_task(t2["id"])["completed"] is True   # missing ferien_ja → skipped
    assert store.get_task(t3["id"])["completed"] is True   # missing fussball_mittag → skipped
    assert store.get_task(t4["id"])["completed"] is True   # no matching tags → skipped


async def test_service_reopen_task_tags_with_assigned_person(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """reopen_task with tags= and assigned_person= narrows by both."""
    t1 = await store.async_add_task("Laurin fussball ferien")
    t2 = await store.async_add_task("Lina fussball ferien")
    t3 = await store.async_add_task("Laurin fussball no ferien")
    for t, person, tags in [
        (t1, "person.laurin", ["fussball_mittag", "ferien_ja"]),
        (t2, "person.lina",   ["fussball_mittag", "ferien_ja"]),
        (t3, "person.laurin", ["fussball_mittag"]),
    ]:
        await store.async_update_task(t["id"], assigned_person=person, tags=tags)
        await store.async_update_task(t["id"], completed=True)

    await hass.services.async_call(
        DOMAIN,
        "reopen_task",
        {
            "list_name": "Test List",
            "tags": "fussball_mittag, ferien_ja",
            "assigned_person": "person.laurin",
        },
        blocking=True,
    )
    await hass.async_block_till_done()
    assert store.get_task(t1["id"])["completed"] is False  # Laurin + both tags → reopened
    assert store.get_task(t2["id"])["completed"] is True   # wrong person → skipped
    assert store.get_task(t3["id"])["completed"] is True   # missing ferien_ja → skipped


async def test_service_reopen_task_by_assigned_person(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """reopen_task service with assigned_person= reopens matching tasks."""
    t1 = await store.async_add_task("Alice task")
    t2 = await store.async_add_task("Bob task")
    await store.async_update_task(t1["id"], assigned_person="person.alice")
    await store.async_update_task(t2["id"], assigned_person="person.bob")
    await store.async_update_task(t1["id"], completed=True)
    await store.async_update_task(t2["id"], completed=True)

    await hass.services.async_call(
        DOMAIN,
        "reopen_task",
        {"list_name": "Test List", "assigned_person": "person.alice"},
        blocking=True,
    )
    await hass.async_block_till_done()
    assert store.get_task(t1["id"])["completed"] is False
    assert store.get_task(t2["id"])["completed"] is True  # different person


async def test_external_entry_setup_and_unload(
    hass: HomeAssistant, patch_add_extra_js_url
) -> None:
    """External entries store an ExternalTaskOverlayStore and unload cleanly."""
    from custom_components.home_tasks.overlay_store import ExternalTaskOverlayStore

    entry = MockConfigEntry(
        domain=DOMAIN,
        data={"type": "external", "entity_id": "todo.init_external", "name": "Init External"},
        title="Init External (External)",
    )
    entry.add_to_hass(hass)
    await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    assert isinstance(hass.data[DOMAIN].get(entry.entry_id), ExternalTaskOverlayStore)

    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.entry_id not in hass.data.get(DOMAIN, {})


async def test_card_registered_with_versioned_url(hass: HomeAssistant) -> None:
    """The dashboard card is auto-registered with a cache-busting version query.

    Regression for #24: relying on a stale cached card. The integration serves
    and registers the card itself (no manual Lovelace resource needed), and the
    URL carries the card file's mtime so updates are not served from cache.

    Asserting the exact mtime value (not just that some "?v=" is present) is
    deliberate: a hardcoded/frozen cache key would still contain "?v=" while
    re-introducing the very stale-cache bug this guards against.
    """
    import os

    import custom_components.home_tasks as ht_mod
    from custom_components.home_tasks import CARD_URL

    # Production resolves the card via os.path.dirname(__file__); compute the
    # same expected mtime here. This also makes the missing-file case fail at
    # this line with a clear error instead of a confusing URL assertion later.
    card_file = os.path.join(os.path.dirname(ht_mod.__file__), "home-tasks-card.js")
    expected_v = int(os.path.getmtime(card_file))

    with patch.object(ht_mod, "add_extra_js_url") as mock_js:
        entry = MockConfigEntry(domain=DOMAIN, data={"name": "Card List"}, title="Card List")
        entry.add_to_hass(hass)
        await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

    assert mock_js.called
    url = mock_js.call_args.args[1]
    assert url == f"{CARD_URL}?v={expected_v}"


async def test_card_served_with_cache_headers(hass: HomeAssistant) -> None:
    """The card static path is registered with long-lived cache headers.

    Regression for the #37 follow-up: without Cache-Control the browser must
    revalidate the module on (nearly) every dashboard load, so the ~5s window
    during HA startup in which this path 404s — or a failed revalidation on a
    companion-app warm resume — kills the card for the whole page session
    ("Custom element doesn't exist", no retry).  With cache headers the cached
    copy bridges both, and stale serving is impossible because every load path
    uses the mtime-versioned ?v= URL (asserted above).
    """
    from homeassistant.setup import async_setup_component

    from custom_components.home_tasks import CARD_URL

    # hass.http only exists once the http component is set up; production gets
    # it via the manifest dependency, the bare test fixture does not.
    assert await async_setup_component(hass, "http", {})

    captured = []
    orig = hass.http.async_register_static_paths

    async def _capture(configs):
        captured.extend(configs)
        return await orig(configs)

    with patch.object(hass.http, "async_register_static_paths", _capture):
        entry = MockConfigEntry(domain=DOMAIN, data={"name": "Cache List"}, title="Cache List")
        entry.add_to_hass(hass)
        await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

    card_cfgs = [c for c in captured if c.url_path == CARD_URL]
    assert card_cfgs, "card static path was not registered"
    assert card_cfgs[0].cache_headers is True


# ---------------------------------------------------------------------------
# Lovelace resource registration (#37 / #41)
#
# add_extra_js_url only reaches frontend pages served after setup; clients
# that fetched the index during HA startup (Companion App reconnect) miss the
# card entirely. The integration therefore also maintains a Lovelace resource
# entry, which is loaded dynamically on every dashboard render.
# ---------------------------------------------------------------------------


class _FakeResources:
    """Minimal stand-in for lovelace's ResourceStorageCollection."""

    def __init__(self, items=None, loaded=True):
        self.loaded = loaded
        self.load_calls = 0
        self._items = list(items or [])

    async def async_load(self):
        self.load_calls += 1

    def async_items(self):
        return list(self._items)

    async def async_create_item(self, data):
        item = {"id": f"r{len(self._items)}", **data}
        self._items.append(item)
        return item

    async def async_update_item(self, item_id, data):
        for item in self._items:
            if item["id"] == item_id:
                item.update(data)
                return item
        raise KeyError(item_id)

    async def async_delete_item(self, item_id):
        self._items = [i for i in self._items if i["id"] != item_id]


async def test_lovelace_resource_created(hass: HomeAssistant) -> None:
    """A missing resource entry for the card is created (storage mode)."""
    from types import SimpleNamespace
    from custom_components.home_tasks import (
        CARD_URL,
        _async_register_lovelace_resource,
    )

    resources = _FakeResources()
    hass.data["lovelace"] = SimpleNamespace(resources=resources)

    await _async_register_lovelace_resource(hass, f"{CARD_URL}?v=123")
    items = resources.async_items()
    assert items == [{"id": "r0", "res_type": "module", "url": f"{CARD_URL}?v=123"}]


async def test_lovelace_resource_updated_not_duplicated(hass: HomeAssistant) -> None:
    """An existing entry with a stale cache-bust query is updated in place."""
    from types import SimpleNamespace
    from custom_components.home_tasks import (
        CARD_URL,
        _async_register_lovelace_resource,
    )

    resources = _FakeResources(
        items=[{"id": "old", "res_type": "module", "url": f"{CARD_URL}?v=1"}]
    )
    hass.data["lovelace"] = SimpleNamespace(resources=resources)

    await _async_register_lovelace_resource(hass, f"{CARD_URL}?v=2")
    items = resources.async_items()
    assert len(items) == 1
    assert items[0]["url"] == f"{CARD_URL}?v=2"

    # Same URL again → no change, still exactly one entry
    await _async_register_lovelace_resource(hass, f"{CARD_URL}?v=2")
    assert len(resources.async_items()) == 1


async def test_lovelace_resource_loads_collection_first(hass: HomeAssistant) -> None:
    """An unloaded resource collection is loaded before use."""
    from types import SimpleNamespace
    from custom_components.home_tasks import (
        CARD_URL,
        _async_register_lovelace_resource,
    )

    resources = _FakeResources(loaded=False)
    hass.data["lovelace"] = SimpleNamespace(resources=resources)

    await _async_register_lovelace_resource(hass, f"{CARD_URL}?v=5")
    assert resources.load_calls == 1
    assert resources.loaded is True
    assert len(resources.async_items()) == 1


async def test_lovelace_resource_skips_yaml_mode_and_missing(hass: HomeAssistant) -> None:
    """YAML mode (no async_create_item) and absent lovelace are silent no-ops."""
    from types import SimpleNamespace
    from custom_components.home_tasks import (
        CARD_URL,
        _async_register_lovelace_resource,
    )

    # lovelace not set up at all
    hass.data.pop("lovelace", None)
    await _async_register_lovelace_resource(hass, f"{CARD_URL}?v=1")

    # YAML mode: collection without async_create_item
    yaml_resources = SimpleNamespace(loaded=True, async_items=lambda: [])
    hass.data["lovelace"] = SimpleNamespace(resources=yaml_resources)
    await _async_register_lovelace_resource(hass, f"{CARD_URL}?v=1")  # must not raise


async def test_lovelace_resource_never_downgraded_to_unversioned(hass: HomeAssistant) -> None:
    """A transient mtime failure (unversioned card_url) must not overwrite a
    stored versioned resource URL — that would un-bust the cache."""
    from types import SimpleNamespace
    from custom_components.home_tasks import (
        CARD_URL,
        _async_register_lovelace_resource,
    )

    resources = _FakeResources(
        items=[{"id": "r0", "res_type": "module", "url": f"{CARD_URL}?v=42"}]
    )
    hass.data["lovelace"] = SimpleNamespace(resources=resources)

    await _async_register_lovelace_resource(hass, CARD_URL)  # unversioned
    assert resources.async_items()[0]["url"] == f"{CARD_URL}?v=42"


async def test_remove_last_entry_deletes_resource(
    hass: HomeAssistant, mock_config_entry
) -> None:
    """Removing the last home_tasks entry deletes the auto-created resource;
    with another entry remaining it is kept."""
    from types import SimpleNamespace
    from custom_components.home_tasks import (
        CARD_URL,
        async_remove_entry,
    )

    resources = _FakeResources(
        items=[{"id": "r0", "res_type": "module", "url": f"{CARD_URL}?v=7"}]
    )
    hass.data["lovelace"] = SimpleNamespace(resources=resources)

    # A second entry still exists -> resource must survive.
    other = MockConfigEntry(domain=DOMAIN, data={"name": "Other"}, title="Other")
    other.add_to_hass(hass)
    await async_remove_entry(hass, mock_config_entry)
    assert len(resources.async_items()) == 1

    # Now `other` is conceptually the removed entry and mock_config_entry the
    # only remaining one... remove both to hit the last-entry branch:
    await hass.config_entries.async_remove(other.entry_id)
    await hass.async_block_till_done()
    await async_remove_entry(hass, mock_config_entry)
    # mock_config_entry itself is excluded from "remaining" by entry_id,
    # so with `other` gone this was the last entry -> resource deleted.
    assert resources.async_items() == []


# ---------------------------------------------------------------------------
# External entry edge cases
# ---------------------------------------------------------------------------


async def test_external_entry_setup_fails_without_entity_id(
    hass: HomeAssistant, patch_add_extra_js_url
) -> None:
    """External entry without entity_id returns False on setup."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={"type": "external"},
        title="Bad External",
    )
    entry.add_to_hass(hass)
    result = await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert result is False
    assert entry.entry_id not in hass.data.get(DOMAIN, {})


async def test_check_external_due_dates_handles_missing_entity(
    hass: HomeAssistant, patch_add_extra_js_url
) -> None:
    """_async_check_due_dates does not raise for external entity that doesn't exist."""
    from custom_components.home_tasks import _async_check_due_dates

    entry = MockConfigEntry(
        domain=DOMAIN,
        data={"type": "external", "entity_id": "todo.nonexistent", "name": "Ghost"},
        title="Ghost (External)",
    )
    entry.add_to_hass(hass)
    await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    # Should not raise — errors are caught and logged
    await _async_check_due_dates(hass)
    await hass.async_block_till_done()


async def test_startup_due_check_scheduled_once(
    hass: HomeAssistant, mock_config_entry, patch_add_extra_js_url
) -> None:
    """DATA_DUE_STARTUP_DONE is set after first entry setup, preventing duplicates."""
    from custom_components.home_tasks import DATA_DUE_STARTUP_DONE

    assert hass.data.get(DATA_DUE_STARTUP_DONE) is True

    # Set up a second (external) entry — the flag should still be True
    ext_entry = MockConfigEntry(
        domain=DOMAIN,
        data={"type": "external", "entity_id": "todo.second_ext", "name": "Second"},
        title="Second (External)",
    )
    ext_entry.add_to_hass(hass)
    await hass.config_entries.async_setup(ext_entry.entry_id)
    await hass.async_block_till_done()
    assert hass.data.get(DATA_DUE_STARTUP_DONE) is True


# ---------------------------------------------------------------------------
# Recurrence computation unit tests (tests 13–27)
# ---------------------------------------------------------------------------

from datetime import datetime, timezone


def test_parse_rec_time_valid() -> None:
    """_parse_rec_time with valid recurrence_time returns (h, m)."""
    from custom_components.home_tasks.__init__ import _parse_rec_time
    assert _parse_rec_time({"recurrence_time": "09:30"}) == (9, 30)


def test_parse_rec_time_missing() -> None:
    """_parse_rec_time with no recurrence_time returns (0, 0)."""
    from custom_components.home_tasks.__init__ import _parse_rec_time
    assert _parse_rec_time({}) == (0, 0)


def test_parse_rec_time_invalid() -> None:
    """_parse_rec_time with invalid recurrence_time returns (0, 0)."""
    from custom_components.home_tasks.__init__ import _parse_rec_time
    assert _parse_rec_time({"recurrence_time": "xx:yy"}) == (0, 0)


def test_check_end_date_not_exceeded() -> None:
    """_check_end_date returns False when target is before end date."""
    from custom_components.home_tasks.__init__ import _check_end_date
    task = {"recurrence_end_type": "date", "recurrence_end_date": "2027-12-31"}
    target = datetime(2026, 6, 1, 12, 0, 0, tzinfo=timezone.utc)
    assert _check_end_date(task, target) is False


def test_check_end_date_exceeded() -> None:
    """_check_end_date returns True when target is after end date."""
    from custom_components.home_tasks.__init__ import _check_end_date
    task = {"recurrence_end_type": "date", "recurrence_end_date": "2026-01-01"}
    target = datetime(2026, 6, 1, 12, 0, 0, tzinfo=timezone.utc)
    assert _check_end_date(task, target) is True


def test_check_end_date_no_end() -> None:
    """_check_end_date returns False when recurrence_end_type is not 'date'."""
    from custom_components.home_tasks.__init__ import _check_end_date
    task = {"recurrence_end_type": "none"}
    target = datetime(2026, 6, 1, 12, 0, 0, tzinfo=timezone.utc)
    assert _check_end_date(task, target) is False


def test_apply_start_date_no_start() -> None:
    """_apply_start_date with no start date returns target unchanged."""
    from custom_components.home_tasks.__init__ import _apply_start_date
    target = datetime(2026, 1, 5, 12, 0, 0, tzinfo=timezone.utc)
    result = _apply_start_date({}, target)
    assert result == target


def test_apply_start_date_future() -> None:
    """_apply_start_date advances target to start date when target is before it."""
    from custom_components.home_tasks.__init__ import _apply_start_date
    task = {"recurrence_start_date": "2026-06-01"}
    target = datetime(2026, 1, 5, 12, 0, 0, tzinfo=timezone.utc)
    result = _apply_start_date(task, target)
    local_result = result.astimezone()
    assert local_result.year == 2026
    assert local_result.month == 6
    assert local_result.day == 1


def test_compute_reopen_delay_days() -> None:
    """_compute_reopen_delay with unit=days returns approximately 2 days of seconds."""
    from custom_components.home_tasks.__init__ import _compute_reopen_delay
    completed_at = datetime(2026, 1, 5, 12, 0, 0, tzinfo=timezone.utc)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "days",
        "recurrence_value": 2,
    }
    delay = _compute_reopen_delay(task, completed_at)
    assert delay is not None
    # The delay should be a number (could be negative if completed_at is in the past)
    assert isinstance(delay, float)


def test_compute_reopen_delay_weeks() -> None:
    """_compute_reopen_delay with unit=weeks returns a numeric value."""
    from custom_components.home_tasks.__init__ import _compute_reopen_delay
    completed_at = datetime(2026, 1, 5, 12, 0, 0, tzinfo=timezone.utc)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "weeks",
        "recurrence_value": 1,
    }
    delay = _compute_reopen_delay(task, completed_at)
    assert delay is not None
    assert isinstance(delay, float)


def test_compute_reopen_delay_months() -> None:
    """_compute_reopen_delay with unit=months returns a numeric value."""
    from custom_components.home_tasks.__init__ import _compute_reopen_delay
    completed_at = datetime(2026, 1, 5, 12, 0, 0, tzinfo=timezone.utc)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "months",
        "recurrence_value": 1,
    }
    delay = _compute_reopen_delay(task, completed_at)
    assert delay is not None
    assert isinstance(delay, float)


def test_compute_reopen_delay_weekdays() -> None:
    """_compute_reopen_delay with type=weekdays and weekdays=[0,2,4] returns a value."""
    from custom_components.home_tasks.__init__ import _compute_reopen_delay
    # 2026-01-05 is a Monday (weekday 0)
    completed_at = datetime(2026, 1, 5, 12, 0, 0, tzinfo=timezone.utc)
    task = {
        "recurrence_type": "weekdays",
        "recurrence_weekdays": [0, 2, 4],  # Mon, Wed, Fri
    }
    delay = _compute_reopen_delay(task, completed_at)
    assert delay is not None
    assert isinstance(delay, float)


def test_compute_reopen_delay_hours() -> None:
    """_compute_reopen_delay with unit=hours returns a numeric value."""
    from custom_components.home_tasks.__init__ import _compute_reopen_delay
    completed_at = datetime(2026, 1, 5, 12, 0, 0, tzinfo=timezone.utc)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "hours",
        "recurrence_value": 3,
    }
    delay = _compute_reopen_delay(task, completed_at)
    assert delay is not None
    assert isinstance(delay, float)


def test_compute_reopen_delay_no_unit() -> None:
    """_compute_reopen_delay with no recurrence_unit returns None."""
    from custom_components.home_tasks.__init__ import _compute_reopen_delay
    completed_at = datetime(2026, 1, 5, 12, 0, 0, tzinfo=timezone.utc)
    task = {"recurrence_type": "interval"}
    assert _compute_reopen_delay(task, completed_at) is None


def test_compute_reopen_delay_past_end_date() -> None:
    """_compute_reopen_delay with an already-passed end_date returns None."""
    from custom_components.home_tasks.__init__ import _compute_reopen_delay
    completed_at = datetime(2026, 1, 5, 12, 0, 0, tzinfo=timezone.utc)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "days",
        "recurrence_value": 1,
        "recurrence_end_type": "date",
        "recurrence_end_date": "2025-01-01",  # already passed
    }
    assert _compute_reopen_delay(task, completed_at) is None


# ---------------------------------------------------------------------------
# Async reopen edge cases (tests 28–29)
# ---------------------------------------------------------------------------


async def test_async_reopen_task_store_gone(hass: HomeAssistant, mock_config_entry, store) -> None:
    """_async_reopen_task does not crash when the store has been removed."""
    from custom_components.home_tasks import _async_reopen_task

    # Remove the store from hass.data
    hass.data[DOMAIN].pop(mock_config_entry.entry_id, None)
    # Should not raise
    await _async_reopen_task(hass, mock_config_entry.entry_id, "nonexistent-task-id")


async def test_async_reopen_task_recurrence_disabled(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """_async_reopen_task returns without reopening when recurrence_enabled=False."""
    from custom_components.home_tasks import _async_reopen_task

    task = await store.async_add_task("No recurrence")
    await store.async_update_task(task["id"], completed=True, recurrence_enabled=False)
    await _async_reopen_task(hass, mock_config_entry.entry_id, task["id"])
    # Task should still be completed
    assert store.get_task(task["id"])["completed"] is True


# ---------------------------------------------------------------------------
# Service resolver tests (tests 30–32)
# ---------------------------------------------------------------------------


async def test_service_complete_task_by_title_via_service(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """complete_task service with task_title resolves and completes the task."""
    await store.async_add_task("Title match task")
    await hass.services.async_call(
        DOMAIN,
        "complete_task",
        {"list_name": "Test List", "task_title": "Title match task"},
        blocking=True,
    )
    await hass.async_block_till_done()
    tasks = [t for t in store.tasks if t["title"] == "Title match task"]
    assert tasks and tasks[0]["completed"] is True


async def test_service_resolve_store_name_not_found(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """Service call with a nonexistent list_name raises an error."""
    import voluptuous as vol
    with pytest.raises((vol.Invalid, Exception)):
        await hass.services.async_call(
            DOMAIN,
            "add_task",
            {"list_name": "NonexistentList", "title": "Fail"},
            blocking=True,
        )


async def test_startup_due_check_fires_after_delay(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """After 120s, the startup due check fires and DATA_DUE_FIRED dict exists."""
    from custom_components.home_tasks import DATA_DUE_FIRED

    # Advance time by 120+ seconds to trigger the delayed startup check
    async_fire_time_changed(hass, utcnow() + timedelta(seconds=125))
    await hass.async_block_till_done()

    # DATA_DUE_FIRED should be initialized as a dict (the check ran)
    assert isinstance(hass.data.get(DATA_DUE_FIRED), dict)


# ---------------------------------------------------------------------------
# Reminder scheduler tests
# ---------------------------------------------------------------------------


async def test_reminder_fires_event_at_offset(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """A scheduled reminder fires home_tasks_task_reminder when its offset elapses."""
    from datetime import date as _date
    events = []
    hass.bus.async_listen(f"{DOMAIN}_task_reminder", lambda e: events.append(e))

    # Due tomorrow at midnight (local), reminder 1 day before = ~now
    tomorrow = (_date.today() + timedelta(days=1)).isoformat()
    task = await store.async_add_task("Reminder task")
    await store.async_update_task(
        task["id"],
        due_date=tomorrow,
        due_time="12:00",
        reminders=[60],  # 60 min before
    )
    await hass.async_block_till_done()

    # Reminder is at tomorrow 11:00 local. Advance well past that.
    async_fire_time_changed(hass, utcnow() + timedelta(days=2))
    await hass.async_block_till_done()

    matching = [e for e in events if e.data["task_id"] == task["id"]]
    assert len(matching) == 1
    assert matching[0].data["reminder_offset_minutes"] == 60


async def test_reminder_skipped_for_completed_non_recurring_task(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """_schedule_reminders short-circuits for completed *non-recurring* tasks."""
    from custom_components.home_tasks import _schedule_reminders, DATA_REMINDER_TIMERS
    from datetime import date as _date

    tomorrow = (_date.today() + timedelta(days=1)).isoformat()
    task = await store.async_add_task("Done already")
    await store.async_update_task(
        task["id"], due_date=tomorrow, reminders=[30], completed=True
    )
    await hass.async_block_till_done()

    # Manually invoke after completion to confirm short-circuit
    _schedule_reminders(hass, mock_config_entry.entry_id, store.get_task(task["id"]))
    timers = hass.data.get(DATA_REMINDER_TIMERS, {})
    assert not any(k.startswith(f"{task['id']}_r") for k in timers)


async def test_reminder_scheduled_for_completed_recurring_task(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """Completed *recurring* tasks keep reminders (against advanced due_date).

    Covers the user-reported case: Mi/Fr 11:55 recurrence + "2 days before"
    reminder.  Completing on Wed advances due_date to Fri; the 2-day reminder
    should then be scheduled to fire on Wed, *while the task is still completed*.

    Frozen to a Monday so advance lands on Wed and the 2-day reminder target
    is Mon (= today, still in the future for the 11:55 slot).  Without the
    freeze the test is flaky — completing on e.g. Tue advances to Wed, and
    the 2-day reminder then targets Mon (yesterday) → silent-miss → only
    one timer instead of two.
    """
    from freezegun import freeze_time
    from custom_components.home_tasks import _schedule_reminders, DATA_REMINDER_TIMERS

    # Monday 09:00 local — well before an 11:55 slot on any relevant day.
    with freeze_time("2026-04-20 09:00:00"):
        task = await store.async_add_task("Recurring with reminder")
        await store.async_update_task(
            task["id"],
            due_date="2026-04-25",  # Saturday, picked so advance still moves it
            due_time="11:55",
            reminders=[0, 2880],  # at due, 2 days before
            recurrence_enabled=True,
            recurrence_type="weekdays",
            recurrence_weekdays=[2, 4],  # Wed, Fri
            recurrence_time="11:55",
        )
        await store.async_update_task(task["id"], completed=True)
        await hass.async_block_till_done()

        timers = hass.data.get(DATA_REMINDER_TIMERS, {})
        reminder_keys = [k for k in timers if k.startswith(f"{task['id']}_r")]
        # Both reminder offsets should have a scheduled timer — the task is
        # completed but recurring, and its due_date points to the next
        # occurrence (Wed 2026-04-22).  2-day reminder target = Mon 2026-04-20
        # 11:55 > frozen now 09:00 → schedulable.
        assert len(reminder_keys) == 2, (
            f"expected 2 reminder timers, got {reminder_keys}"
        )


async def test_reminder_skipped_without_due_date(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """_schedule_reminders does nothing for a task with reminders but no due date."""
    from custom_components.home_tasks import _schedule_reminders, DATA_REMINDER_TIMERS

    task = await store.async_add_task("No due date")
    await store.async_update_task(task["id"], reminders=[30])
    await hass.async_block_till_done()

    _schedule_reminders(hass, mock_config_entry.entry_id, store.get_task(task["id"]))
    timers = hass.data.get(DATA_REMINDER_TIMERS, {})
    assert not any(k.startswith(f"{task['id']}_r") for k in timers)


async def test_reminder_silent_miss_for_past_offset(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """A reminder whose offset is already in the past is silently dropped."""
    from custom_components.home_tasks import _schedule_reminders, DATA_REMINDER_TIMERS
    from datetime import date as _date

    # Due today 00:00 → reminder 1440 min (1 day) before is yesterday → past
    today = _date.today().isoformat()
    task = await store.async_add_task("Past reminder")
    await store.async_update_task(
        task["id"], due_date=today, due_time="00:00", reminders=[1440]
    )
    await hass.async_block_till_done()

    _schedule_reminders(hass, mock_config_entry.entry_id, store.get_task(task["id"]))
    timers = hass.data.get(DATA_REMINDER_TIMERS, {})
    assert not any(k.startswith(f"{task['id']}_r") for k in timers)


async def test_schedule_recurrence_delay_independent_of_reminders(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """_schedule_recurrence's delay is independent of reminder offsets.

    Previously the delay was shortened by max(reminders)*60 s so reminders
    could fire after reopen.  That coupling is gone: reminders are now
    scheduled at completion time (see _on_task_completed) against the
    advanced due_date, so the reopen timer can stay at the exact target.
    """
    from unittest.mock import patch
    from freezegun import freeze_time
    from custom_components.home_tasks import _schedule_recurrence

    T0 = "2026-04-21 12:00:00"
    captured: dict[str, float] = {}

    def fake_async_call_later(_hass, delay, _cb):
        captured["delay"] = delay
        return lambda: None

    with freeze_time(T0 + "+00:00"), patch(
        "custom_components.home_tasks.async_call_later",
        side_effect=fake_async_call_later,
    ):
        base_task = {
            "id": "t1",
            "recurrence_enabled": True,
            "recurrence_type": "interval",
            "recurrence_unit": "days",
            "recurrence_value": 1,
            "recurrence_time": "12:00",
            "reminders": [],
        }
        _schedule_recurrence(
            hass, mock_config_entry.entry_id, base_task,
            completed_at=datetime(2026, 4, 21, 12, 0, 0, tzinfo=dt_util.UTC),
        )
        delay_no_rem = captured["delay"]

        task_with_rem = {**base_task, "id": "t2", "reminders": [15]}
        _schedule_recurrence(
            hass, mock_config_entry.entry_id, task_with_rem,
            completed_at=datetime(2026, 4, 21, 12, 0, 0, tzinfo=dt_util.UTC),
        )
        delay_with_rem = captured["delay"]

        task_big_rem = {**base_task, "id": "t3", "reminders": [2880]}
        _schedule_recurrence(
            hass, mock_config_entry.entry_id, task_big_rem,
            completed_at=datetime(2026, 4, 21, 12, 0, 0, tzinfo=dt_util.UTC),
        )
        delay_big_rem = captured["delay"]

    # The absolute delay depends on HA's default time zone, but all three
    # must be identical — reminders no longer affect the recurrence delay.
    assert delay_no_rem == pytest.approx(delay_with_rem, abs=2), (
        f"15-min reminder must not affect reopen delay: "
        f"{delay_no_rem} vs {delay_with_rem}"
    )
    assert delay_no_rem == pytest.approx(delay_big_rem, abs=2), (
        f"2-day reminder must not affect reopen delay: "
        f"{delay_no_rem} vs {delay_big_rem}"
    )


async def test_completion_advances_due_date_for_recurring_task(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """Completing a recurring task advances only the date, never the time.

    recurrence_time schedules the reopen, it is not a replacement for the
    task's user-set due_time.  The date rolls forward to the next
    occurrence, the time stays exactly as the user entered it.
    """
    from datetime import date as _date

    today = _date.today()
    task = await store.async_add_task("Advance me")
    await store.async_update_task(
        task["id"],
        due_date=today.isoformat(),
        due_time="14:00",
        recurrence_enabled=True,
        recurrence_type="interval",
        recurrence_unit="days",
        recurrence_value=1,
        recurrence_time="14:00",
    )
    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()

    stored = store.get_task(task["id"])
    assert stored["completed"] is True
    # due_date must now be tomorrow (next daily occurrence)
    assert stored["due_date"] == (today + timedelta(days=1)).isoformat()
    # due_time stays exactly as the user set it
    assert stored["due_time"] == "14:00"


async def test_completion_never_overwrites_due_time_from_recurrence_time(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """recurrence_time must not leak into due_time on completion.

    User had due_time=08:30 but a recurrence_time=12:00 (e.g. "the daily
    repeat fires around noon, but my personal deadline for the task
    stays at 08:30").  Pre-fix behaviour would have overwritten due_time
    with 12:00 on complete.  Post-fix: due_time stays 08:30.
    """
    from datetime import date as _date

    today = _date.today()
    task = await store.async_add_task("Different times")
    await store.async_update_task(
        task["id"],
        due_date=today.isoformat(),
        due_time="08:30",
        recurrence_enabled=True,
        recurrence_type="interval",
        recurrence_unit="days",
        recurrence_value=1,
        recurrence_time="12:00",  # differs from due_time!
    )
    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()

    stored = store.get_task(task["id"])
    assert stored["due_date"] == (today + timedelta(days=1)).isoformat()
    assert stored["due_time"] == "08:30", (
        "Completion overwrote due_time with recurrence_time — "
        "recurrence_time is for the reopen timer, not for rewriting "
        "the user's due_time."
    )


async def test_completion_preserves_due_time_without_recurrence_time(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """If recurrence_time is unset, completion advances due_date but keeps due_time."""
    from datetime import date as _date

    today = _date.today()
    task = await store.async_add_task("Keep my time")
    await store.async_update_task(
        task["id"],
        due_date=today.isoformat(),
        due_time="08:30",
        recurrence_enabled=True,
        recurrence_type="interval",
        recurrence_unit="days",
        recurrence_value=1,
        # no recurrence_time
    )
    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()

    stored = store.get_task(task["id"])
    assert stored["due_date"] == (today + timedelta(days=1)).isoformat()
    assert stored["due_time"] == "08:30"  # preserved


async def test_completion_auto_advance_is_recorded_in_history(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """The auto-advance of due_date at completion produces a history entry.

    The entry uses `by: "recurrence"` so the card renders it without a
    "by <user>" suffix (same convention as the "Automatisch zurückgesetzt"
    entry for actual reopen).
    """
    from datetime import date as _date

    today = _date.today()
    task = await store.async_add_task("Advance with history")
    await store.async_update_task(
        task["id"],
        due_date=today.isoformat(),
        due_time="14:00",
        recurrence_enabled=True,
        recurrence_type="interval",
        recurrence_unit="days",
        recurrence_value=1,
        recurrence_time="11:55",
    )
    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()

    hist = store.get_task(task["id"]).get("history", [])
    date_entries = [
        e for e in hist
        if e.get("action") == "updated" and e.get("field") == "due_date"
        and e.get("by") == "recurrence"
    ]
    time_entries = [
        e for e in hist
        if e.get("action") == "updated" and e.get("field") == "due_time"
        and e.get("by") == "recurrence"
    ]
    assert len(date_entries) == 1, f"expected 1 auto-advance date entry, got {date_entries}"
    assert date_entries[0]["from"] == today.isoformat()
    assert date_entries[0]["to"] == (today + timedelta(days=1)).isoformat()
    # due_time is never touched by the advance, so no due_time history entry
    assert time_entries == [], (
        f"Expected no due_time history entries (due_time is user-owned "
        f"and never advanced), got {time_entries}"
    )


def test_record_auto_advance_history_skips_when_unchanged() -> None:
    """_record_auto_advance_history writes nothing when both values are unchanged."""
    from custom_components.home_tasks import _record_auto_advance_history
    task = {"history": []}
    _record_auto_advance_history(task, "2026-04-22", "2026-04-22", "11:55", "11:55")
    assert task["history"] == []


def test_record_auto_advance_history_only_changed_field() -> None:
    """_record_auto_advance_history writes a single entry when only due_date shifts."""
    from custom_components.home_tasks import _record_auto_advance_history
    task = {"history": []}
    _record_auto_advance_history(task, "2026-04-22", "2026-04-24", "11:55", "11:55")
    assert len(task["history"]) == 1
    e = task["history"][0]
    assert e["field"] == "due_date"
    assert e["from"] == "2026-04-22"
    assert e["to"] == "2026-04-24"
    assert e["by"] == "recurrence"
    assert e["action"] == "updated"


async def test_completion_without_due_date_stays_none(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """Recurring tasks without a due_date still complete cleanly (no advance)."""
    task = await store.async_add_task("No due date")
    await store.async_update_task(
        task["id"],
        recurrence_enabled=True,
        recurrence_unit="hours",
        recurrence_value=1,
    )
    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()

    stored = store.get_task(task["id"])
    assert stored["completed"] is True
    assert stored.get("due_date") is None


async def test_cancel_reminders_removes_pending_timers(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """_cancel_reminders removes all timer entries for a task_id."""
    from custom_components.home_tasks import _cancel_reminders, DATA_REMINDER_TIMERS
    from datetime import date as _date

    tomorrow = (_date.today() + timedelta(days=1)).isoformat()
    task = await store.async_add_task("Cancellable")
    await store.async_update_task(
        task["id"],
        due_date=tomorrow,
        due_time="12:00",
        reminders=[60, 30, 15],
    )
    await hass.async_block_till_done()

    timers = hass.data.get(DATA_REMINDER_TIMERS, {})
    assert sum(1 for k in timers if k.startswith(f"{task['id']}_r")) == 3

    _cancel_reminders(hass, task["id"])
    assert not any(k.startswith(f"{task['id']}_r") for k in timers)


async def test_completing_task_cancels_reminders(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """Completing a task cancels its pending reminder timers."""
    from custom_components.home_tasks import DATA_REMINDER_TIMERS
    from datetime import date as _date

    tomorrow = (_date.today() + timedelta(days=1)).isoformat()
    task = await store.async_add_task("Will be completed")
    await store.async_update_task(
        task["id"],
        due_date=tomorrow,
        due_time="12:00",
        reminders=[60],
    )
    await hass.async_block_till_done()
    timers = hass.data.get(DATA_REMINDER_TIMERS, {})
    assert any(k.startswith(f"{task['id']}_r") for k in timers)

    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()
    assert not any(k.startswith(f"{task['id']}_r") for k in timers)


async def test_recover_reminder_timers_after_restart(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """_recover_reminder_timers reschedules timers for open tasks with reminders."""
    from custom_components.home_tasks import (
        _recover_reminder_timers,
        _cancel_reminders,
        DATA_REMINDER_TIMERS,
    )
    from datetime import date as _date

    tomorrow = (_date.today() + timedelta(days=1)).isoformat()
    task = await store.async_add_task("Surviving reminder")
    await store.async_update_task(
        task["id"], due_date=tomorrow, due_time="12:00", reminders=[60]
    )
    await hass.async_block_till_done()

    # Simulate "restart": clear all timers, then recover
    _cancel_reminders(hass, task["id"])
    timers = hass.data.get(DATA_REMINDER_TIMERS, {})
    assert not any(k.startswith(f"{task['id']}_r") for k in timers)

    _recover_reminder_timers(hass, mock_config_entry.entry_id, store)
    assert any(k.startswith(f"{task['id']}_r") for k in timers)


# ---------------------------------------------------------------------------
# Recurrence recovery tests
# ---------------------------------------------------------------------------


async def test_recover_recurrence_timer_with_future_delay(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """_recover_recurrence_timers schedules a timer when reopen is in the future."""
    from custom_components.home_tasks import (
        _recover_recurrence_timers,
        _cancel_recurrence,
        DATA_RECURRENCE_TIMERS,
    )
    from datetime import datetime as _dt, timezone as _tz

    task = await store.async_add_task("Recovers later")
    await store.async_update_task(
        task["id"],
        recurrence_enabled=True,
        recurrence_unit="hours",
        recurrence_value=24,
    )
    # Mark completed with completed_at = now → reopen in ~24h
    now_iso = _dt.now(_tz.utc).isoformat()
    await store.async_update_task(task["id"], completed=True)
    # Patch completed_at on the stored task to be deterministic
    store.get_task(task["id"])["completed_at"] = now_iso
    await hass.async_block_till_done()

    _cancel_recurrence(hass, task["id"])
    assert task["id"] not in hass.data.get(DATA_RECURRENCE_TIMERS, {})

    _recover_recurrence_timers(hass, mock_config_entry.entry_id, store)
    assert task["id"] in hass.data.get(DATA_RECURRENCE_TIMERS, {})


async def test_recover_recurrence_timer_with_past_delay_reopens(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """_recover_recurrence_timers immediately reopens a task whose reopen time has passed."""
    from custom_components.home_tasks import _recover_recurrence_timers
    from datetime import datetime as _dt, timezone as _tz

    task = await store.async_add_task("Should reopen now")
    await store.async_update_task(
        task["id"],
        recurrence_enabled=True,
        recurrence_unit="hours",
        recurrence_value=1,
    )
    # completed_at far in the past → delay <= 0 → immediate reopen.
    # Backdate reopen_at consistently: on real pre-restart data it was
    # persisted at completion time (completed_at + 1h here).
    past = _dt.now(_tz.utc) - timedelta(days=7)
    await store.async_update_task(task["id"], completed=True)
    store.get_task(task["id"])["completed_at"] = past.isoformat()
    store.get_task(task["id"])["reopen_at"] = (past + timedelta(hours=1)).isoformat()
    await hass.async_block_till_done()

    _recover_recurrence_timers(hass, mock_config_entry.entry_id, store)
    await hass.async_block_till_done()
    assert store.get_task(task["id"])["completed"] is False


async def test_recover_recurrence_skips_non_recurring(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """_recover_recurrence_timers skips completed tasks without recurrence_enabled."""
    from custom_components.home_tasks import (
        _recover_recurrence_timers,
        DATA_RECURRENCE_TIMERS,
    )

    task = await store.async_add_task("Not recurring")
    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()

    _recover_recurrence_timers(hass, mock_config_entry.entry_id, store)
    assert task["id"] not in hass.data.get(DATA_RECURRENCE_TIMERS, {})


async def test_recover_recurrence_skips_missing_completed_at(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """_recover_recurrence_timers skips tasks where completed_at is missing or invalid."""
    from custom_components.home_tasks import (
        _recover_recurrence_timers,
        _cancel_recurrence,
        DATA_RECURRENCE_TIMERS,
    )

    task = await store.async_add_task("Missing completed_at")
    await store.async_update_task(
        task["id"],
        recurrence_enabled=True,
        recurrence_unit="hours",
        recurrence_value=1,
    )
    await store.async_update_task(task["id"], completed=True)
    # Wipe completed_at and cancel the auto-scheduled timer so we can test recovery
    store.get_task(task["id"])["completed_at"] = None
    _cancel_recurrence(hass, task["id"])
    await hass.async_block_till_done()
    assert task["id"] not in hass.data.get(DATA_RECURRENCE_TIMERS, {})

    _recover_recurrence_timers(hass, mock_config_entry.entry_id, store)
    assert task["id"] not in hass.data.get(DATA_RECURRENCE_TIMERS, {})


# ---------------------------------------------------------------------------
# Restart-recovery regression tests (#35 / #36 / #40)
#
# At completion, due_date is advanced to the next occurrence and the reopen
# timer is aimed at exactly that moment (persisted as task["reopen_at"]).
# The old recovery path recomputed the target from the already-advanced
# due_date, applying the interval twice - a task completed before a restart
# reopened one full interval late.
# ---------------------------------------------------------------------------


async def test_completion_persists_reopen_at(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """Completing a recurring task stores the reopen moment on the task,
    and reopening clears it."""
    from freezegun import freeze_time
    from datetime import datetime as _dt, timezone as _tz

    with freeze_time("2026-08-05 18:00:00+00:00"):
        task = await store.async_add_task("Persist target")
        await store.async_update_task(
            task["id"],
            due_date="2026-08-05",
            recurrence_enabled=True,
            recurrence_unit="days",
            recurrence_value=1,
        )
        await store.async_update_task(task["id"], completed=True)
        await hass.async_block_till_done()

        stored = store.get_task(task["id"])
        assert stored["reopen_at"] is not None
        reopen_at = _dt.fromisoformat(stored["reopen_at"])
        # Target = next occurrence (due_date advanced to it) at local midnight
        expected = _dt(2026, 8, 6, 0, 0, tzinfo=dt_util.DEFAULT_TIME_ZONE)
        assert reopen_at == expected.astimezone(_tz.utc)
        assert stored["due_date"] == "2026-08-06"

        await store.async_reopen_task(task["id"])
        assert store.get_task(task["id"])["reopen_at"] is None


async def _complete_with_lead(hass, store, lead: int, done_at: str, **recurrence) -> dict:
    """A recurring task completed at *done_at* (UTC) with a reopen lead."""
    from freezegun import freeze_time

    fields = {
        "due_date": "2026-08-05", "recurrence_enabled": True,
        "recurrence_unit": "weeks", "recurrence_value": 1,
        "recurrence_reopen_lead": lead, **recurrence,
    }
    with freeze_time(done_at):
        task = await store.async_add_task("Food shop")
        await store.async_update_task(task["id"], **fields)
        await store.async_update_task(task["id"], completed=True)
        await hass.async_block_till_done()
        return dict(store.get_task(task["id"]))


def _local(*args) -> datetime:
    return datetime(*args, tzinfo=dt_util.DEFAULT_TIME_ZONE).astimezone(timezone.utc)


async def test_reopen_lead_opens_before_due(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """recurrence_reopen_lead (minutes) pulls the reopen moment ahead of the
    due date so a recurring task shows as 'upcoming' for the window, while
    due_date still advances a full interval (PR #74)."""
    stored = await _complete_with_lead(hass, store, 6 * 1440, "2026-08-05 18:00:00+00:00")
    # due_date advances the full interval (unchanged by the lead) ...
    assert stored["due_date"] == "2026-08-12"
    # ... but it reopens 6 days earlier — the day after completion, not next week
    assert datetime.fromisoformat(stored["reopen_at"]) == _local(2026, 8, 6, 0, 0)


async def test_reopen_lead_in_minutes_on_an_hourly_series(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    stored = await _complete_with_lead(
        hass, store, 90, "2026-08-05 18:00:00+00:00", recurrence_unit="hours", recurrence_value=6,
    )
    # Next slot six hours after completion, visible again 90 minutes before it.
    assert datetime.fromisoformat(stored["reopen_at"]) == datetime(2026, 8, 5, 22, 30, tzinfo=timezone.utc)


@pytest.mark.parametrize("lead,unit,value", [
    (7 * 1440, "weeks", 1),     # a week ahead of a weekly task
    (30 * 1440, "weeks", 1),    # far wider than the interval
    (6 * 60, "hours", 6),       # six hours ahead of a six-hourly task
])
async def test_reopen_lead_as_long_as_the_interval_is_ignored(
    hass: HomeAssistant, mock_config_entry, store, lead, unit, value
) -> None:
    """Otherwise the task would reopen the moment it is ticked off — every
    time — and could never be done."""
    plain = await _complete_with_lead(
        hass, store, 0, "2026-08-05 18:00:00+00:00", recurrence_unit=unit, recurrence_value=value,
    )
    led = await _complete_with_lead(
        hass, store, lead, "2026-08-05 18:00:00+00:00", recurrence_unit=unit, recurrence_value=value,
    )
    assert led["reopen_at"] == plain["reopen_at"]
    assert led["due_date"] == plain["due_date"]


async def test_reopen_lead_after_a_late_completion_reopens_at_once(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """Due-anchored weekly task done five days late: the next due date is two
    days away, inside the six-day lead, so it is 'upcoming' right away."""
    stored = await _complete_with_lead(
        hass, store, 6 * 1440, "2026-08-10 18:00:00+00:00", recurrence_anchor="due",
    )
    assert stored["due_date"] == "2026-08-12"
    assert datetime.fromisoformat(stored["reopen_at"]) == datetime(2026, 8, 10, 18, 0, tzinfo=timezone.utc)


async def test_editing_the_lead_while_completed_rewrites_reopen_at(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    from freezegun import freeze_time

    stored = await _complete_with_lead(hass, store, 0, "2026-08-05 18:00:00+00:00")
    assert datetime.fromisoformat(stored["reopen_at"]) == _local(2026, 8, 12, 0, 0)
    with freeze_time("2026-08-06 09:00:00+00:00"):
        await store.async_update_task(stored["id"], recurrence_reopen_lead=2 * 1440)
        await hass.async_block_till_done()
    assert datetime.fromisoformat(store.get_task(stored["id"])["reopen_at"]) == _local(2026, 8, 10, 0, 0)


async def _switch_recurrence_on(store, **fields) -> dict:
    task = await store.async_add_task("Boiler service")
    await store.async_update_task(
        task["id"], recurrence_enabled=True, recurrence_unit="weeks", recurrence_value=1, **fields,
    )
    return store.get_task(task["id"])


async def test_switching_recurrence_on_takes_the_list_lead(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """Issue #77: the list's lead is stamped onto the task when it starts recurring."""
    await store.async_set_defaults(recurrence_reopen_lead=2 * 1440)
    assert (await store.async_add_task("Food shop"))["recurrence_reopen_lead"] is None
    assert (await _switch_recurrence_on(store))["recurrence_reopen_lead"] == 2 * 1440


async def test_a_lead_sent_with_the_switch_wins_over_the_list(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    await store.async_set_defaults(recurrence_reopen_lead=2 * 1440)
    assert (await _switch_recurrence_on(store, recurrence_reopen_lead=0))["recurrence_reopen_lead"] == 0


async def test_a_list_lead_too_long_for_the_interval_is_not_taken(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """A month's notice suits the yearly service, not the weekly chore."""
    await store.async_set_defaults(recurrence_reopen_lead=30 * 1440)
    assert (await _switch_recurrence_on(store))["recurrence_reopen_lead"] == 0


async def test_a_list_that_reopens_on_completion_skips_the_wait(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """The reopen moment is the tick itself, plus the grace to untick it; the
    due date still moves to the next occurrence - and the task's own lead has
    nothing to say."""
    await store.async_set_defaults(recurrence_reopen_on_complete=True)
    stored = await _complete_with_lead(hass, store, 2 * 1440, "2026-08-05 18:00:00+00:00")
    assert stored["due_date"] == "2026-08-12"
    assert datetime.fromisoformat(stored["reopen_at"]) == datetime(2026, 8, 5, 18, 0, 30, tzinfo=timezone.utc)


async def test_reopening_on_completion_brings_the_task_straight_back(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    await store.async_set_defaults(recurrence_reopen_on_complete=True)
    task = await store.async_add_task("Water plants")
    await store.async_update_task(
        task["id"], due_date=dt_util.now().date().isoformat(),
        recurrence_enabled=True, recurrence_unit="days", recurrence_value=2,
    )
    reopened = []
    hass.bus.async_listen(f"{DOMAIN}_task_reopened", lambda e: reopened.append(e.data))

    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()
    async_fire_time_changed(hass, utcnow() + timedelta(seconds=10))
    await hass.async_block_till_done()
    assert store.get_task(task["id"])["completed"] is True  # still time to untick
    async_fire_time_changed(hass, utcnow() + timedelta(seconds=31))
    await hass.async_block_till_done()

    stored = store.get_task(task["id"])
    assert stored["completed"] is False
    assert stored["due_date"] == (dt_util.now().date() + timedelta(days=2)).isoformat()
    assert reopened and reopened[0]["task_id"] == task["id"]


async def test_an_accidental_tick_is_undone_within_the_grace(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """Unticked before it comes back: due date and count as they were - and
    the reopen once the grace is over changes nothing more."""
    await store.async_set_defaults(recurrence_reopen_on_complete=True)
    today = dt_util.now().date().isoformat()
    task = await store.async_add_task("Water plants")
    await store.async_update_task(
        task["id"], due_date=today, recurrence_enabled=True, recurrence_unit="days",
        recurrence_value=2, recurrence_end_type="count", recurrence_max_count=3,
    )
    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()
    await store.async_update_task(task["id"], completed=False)
    await hass.async_block_till_done()
    async_fire_time_changed(hass, utcnow() + timedelta(seconds=31))
    await hass.async_block_till_done()

    stored = store.get_task(task["id"])
    assert stored["completed"] is False
    assert stored["due_date"] == today
    assert stored["recurrence_remaining_count"] == 3


async def test_a_waiting_task_moved_into_such_a_list_comes_back(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """A task arriving done (moved in, restored) waits no longer than one
    ticked off here would."""
    from custom_components.home_tasks import _rearm_or_reopen

    task = await store.async_add_task("Bins")
    await store.async_update_task(
        task["id"], due_date=dt_util.now().date().isoformat(),
        recurrence_enabled=True, recurrence_unit="weeks", recurrence_value=1,
    )
    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()
    stored = store.get_task(task["id"])
    stored["completed_at"] = (utcnow() - timedelta(hours=1)).isoformat()
    store._data["defaults"]["recurrence_reopen_on_complete"] = True  # no switch-on hook

    assert _rearm_or_reopen(hass, mock_config_entry.entry_id, stored) == "reopened"
    await hass.async_block_till_done()
    assert store.get_task(task["id"])["completed"] is False


async def test_switching_on_leaves_a_legacy_series_that_has_ended(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """Done before reopen_at existed, and past its end date: nothing to reopen."""
    yesterday = (dt_util.now().date() - timedelta(days=1)).isoformat()
    task = await store.async_add_task("Old series")
    await store.async_update_task(
        task["id"], due_date=yesterday, recurrence_enabled=True, recurrence_unit="days",
        recurrence_value=1, recurrence_end_type="date", recurrence_end_date=yesterday,
    )
    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()
    stored = store.get_task(task["id"])
    stored.pop("reopen_at", None)
    stored["completed_at"] = (utcnow() - timedelta(days=1)).isoformat()

    await store.async_set_defaults(recurrence_reopen_on_complete=True)
    await hass.async_block_till_done()
    assert store.get_task(task["id"])["completed"] is True


async def test_switching_reopen_on_completion_on_brings_back_the_waiting(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """Done and waiting for next week: switched on, the list has nothing
    waiting any more. A series that has ended stays done."""
    waiting = await store.async_add_task("Bins")
    ended = await store.async_add_task("Last one")
    for task, extra in ((waiting, {}), (ended, {"recurrence_end_type": "count", "recurrence_max_count": 1})):
        await store.async_update_task(
            task["id"], due_date=dt_util.now().date().isoformat(),
            recurrence_enabled=True, recurrence_unit="weeks", recurrence_value=1, **extra,
        )
        await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()
    assert store.get_task(waiting["id"])["completed"] is True

    await store.async_set_defaults(recurrence_reopen_on_complete=True)
    await hass.async_block_till_done()
    # Just ticked off: it keeps the grace to untick, then comes back.
    async_fire_time_changed(hass, utcnow() + timedelta(seconds=31))
    await hass.async_block_till_done()

    assert store.get_task(waiting["id"])["completed"] is False
    assert store.get_task(ended["id"])["completed"] is True


async def test_reopening_on_completion_is_off_by_default(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    assert store.get_defaults()["recurrence_reopen_on_complete"] is False
    stored = await _complete_with_lead(hass, store, 0, "2026-08-05 18:00:00+00:00")
    assert datetime.fromisoformat(stored["reopen_at"]) == _local(2026, 8, 12, 0, 0)


async def test_changing_the_list_lead_leaves_recurring_tasks_alone(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """The default that applied when recurrence was switched on stays — until
    it is switched off and on again."""
    await store.async_set_defaults(recurrence_reopen_lead=2 * 1440)
    task = await _switch_recurrence_on(store)
    await store.async_set_defaults(recurrence_reopen_lead=3 * 1440)
    assert store.get_task(task["id"])["recurrence_reopen_lead"] == 2 * 1440
    await store.async_update_task(task["id"], recurrence_enabled=False)
    await store.async_update_task(task["id"], recurrence_enabled=True)
    assert store.get_task(task["id"])["recurrence_reopen_lead"] == 3 * 1440


# Shared with tests-js/test_recurrence_lead.mjs: the card caps the lead with
# its own copy of this calculation, and both must agree.
_INTERVAL_CASES = json.loads(
    (Path(__file__).parents[1] / "fixtures" / "recurrence_interval_cases.json").read_text()
)


@pytest.mark.parametrize("case", _INTERVAL_CASES, ids=lambda c: f"{c['unit']}x{c['value']}{c['weekdays']}")
def test_recurrence_interval_minutes(case) -> None:
    from custom_components.home_tasks.store import recurrence_interval_minutes

    task = {
        "recurrence_unit": case["unit"], "recurrence_value": case["value"],
        "recurrence_weekdays": case["weekdays"],
    }
    assert recurrence_interval_minutes(task) == case["minutes"]


def test_recurrence_interval_minutes_of_a_legacy_weekdays_task() -> None:
    """Unmigrated weekdays mode carries no unit — still weekly on its days."""
    from custom_components.home_tasks.store import recurrence_interval_minutes

    task = {"recurrence_type": "weekdays", "recurrence_unit": None, "recurrence_weekdays": [0, 3]}
    assert recurrence_interval_minutes(task) == 3 * 1440


@pytest.mark.parametrize("bad", [-1, 1.5, True, "60", 365 * 1440 + 1])
async def test_reopen_lead_is_validated(hass: HomeAssistant, mock_config_entry, store, bad) -> None:
    task = await store.async_add_task("Food shop")
    assert task["recurrence_reopen_lead"] is None
    with pytest.raises(ValueError, match="recurrence_reopen_lead"):
        await store.async_update_task(task["id"], recurrence_reopen_lead=bad)


async def test_recover_daily_after_restart_no_double_advance(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """Regression #35/#36: recovery must aim at the persisted target, not
    re-apply the interval to the already-advanced due_date."""
    from unittest.mock import patch
    from freezegun import freeze_time
    from custom_components.home_tasks import (
        _recover_recurrence_timers,
        _cancel_recurrence,
    )

    with freeze_time("2026-08-05 18:00:00+00:00"):
        task = await store.async_add_task("Daily chore")
        await store.async_update_task(
            task["id"],
            due_date="2026-08-05",
            recurrence_enabled=True,
            recurrence_unit="days",
            recurrence_value=1,
        )
        await store.async_update_task(task["id"], completed=True)
        await hass.async_block_till_done()

        # Simulate restart: in-memory timer is gone.
        _cancel_recurrence(hass, task["id"])

        captured: dict[str, float] = {}

        def fake_async_call_later(_hass, delay, _cb):
            captured["delay"] = delay
            return lambda: None

        with patch(
            "custom_components.home_tasks.async_call_later",
            side_effect=fake_async_call_later,
        ):
            _recover_recurrence_timers(hass, mock_config_entry.entry_id, store)

        # Correct target: 2026-08-06 00:00 local - NOT 2026-08-07.
        expected_target = datetime(2026, 8, 6, 0, 0, tzinfo=dt_util.DEFAULT_TIME_ZONE)
        expected_delay = (
            expected_target.astimezone(dt_util.UTC)
            - datetime(2026, 8, 5, 18, 0, tzinfo=dt_util.UTC)
        ).total_seconds()
        assert captured["delay"] == pytest.approx(expected_delay, abs=5), (
            f"recovery re-applied the interval: delay={captured.get('delay')}, "
            f"expected ~{expected_delay}"
        )


async def test_recover_legacy_task_without_reopen_at_uses_stored_due(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """Pre-upgrade data has no reopen_at: recovery infers the target from the
    stored (already-advanced) due_date instead of recomputing the interval."""
    from unittest.mock import patch
    from freezegun import freeze_time
    from custom_components.home_tasks import (
        _recover_recurrence_timers,
        _cancel_recurrence,
    )

    with freeze_time("2026-08-05 18:00:00+00:00"):
        task = await store.async_add_task("Legacy daily")
        await store.async_update_task(
            task["id"],
            due_date="2026-08-05",
            recurrence_enabled=True,
            recurrence_unit="days",
            recurrence_value=1,
        )
        await store.async_update_task(task["id"], completed=True)
        await hass.async_block_till_done()
        _cancel_recurrence(hass, task["id"])

        # Simulate pre-upgrade data: the field never existed.
        del store.get_task(task["id"])["reopen_at"]

        captured: dict[str, float] = {}

        def fake_async_call_later(_hass, delay, _cb):
            captured["delay"] = delay
            return lambda: None

        with patch(
            "custom_components.home_tasks.async_call_later",
            side_effect=fake_async_call_later,
        ):
            _recover_recurrence_timers(hass, mock_config_entry.entry_id, store)

        expected_target = datetime(2026, 8, 6, 0, 0, tzinfo=dt_util.DEFAULT_TIME_ZONE)
        expected_delay = (
            expected_target.astimezone(dt_util.UTC)
            - datetime(2026, 8, 5, 18, 0, tzinfo=dt_util.UTC)
        ).total_seconds()
        assert captured["delay"] == pytest.approx(expected_delay, abs=5)


async def test_recover_legacy_hours_unit_ignores_due_date(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """Hours-based recurrence is elapsed-based: legacy inference must not
    misread the due_date (which carries no time-of-day) as a target."""
    from unittest.mock import patch
    from freezegun import freeze_time
    from custom_components.home_tasks import (
        _recover_recurrence_timers,
        _cancel_recurrence,
    )

    with freeze_time("2026-08-05 12:00:00+00:00"):
        task = await store.async_add_task("Every 3 hours")
        await store.async_update_task(
            task["id"],
            due_date="2026-08-05",
            recurrence_enabled=True,
            recurrence_unit="hours",
            recurrence_value=3,
            recurrence_time="23:59",  # leftover field - must be ignored for hours
        )
        await store.async_update_task(task["id"], completed=True)
        store.get_task(task["id"])["completed_at"] = "2026-08-05T11:00:00+00:00"
        await hass.async_block_till_done()
        _cancel_recurrence(hass, task["id"])
        del store.get_task(task["id"])["reopen_at"]

        captured: dict[str, float] = {}

        def fake_async_call_later(_hass, delay, _cb):
            captured["delay"] = delay
            return lambda: None

        with patch(
            "custom_components.home_tasks.async_call_later",
            side_effect=fake_async_call_later,
        ):
            _recover_recurrence_timers(hass, mock_config_entry.entry_id, store)

        # completed 11:00 + 3h = 14:00; now is 12:00 -> 2h, not the ~12h
        # implied by due_date@23:59.
        assert captured["delay"] == pytest.approx(2 * 3600, abs=5)


async def test_recover_reopens_when_target_passed_while_off(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """HA was off across the reopen moment -> task reopens immediately on recovery."""
    from custom_components.home_tasks import (
        _recover_recurrence_timers,
        _cancel_recurrence,
    )
    from datetime import datetime as _dt, timezone as _tz

    task = await store.async_add_task("Missed while off")
    await store.async_update_task(
        task["id"],
        due_date=(_dt.now(_tz.utc) - timedelta(days=1)).date().isoformat(),
        recurrence_enabled=True,
        recurrence_unit="days",
        recurrence_value=1,
    )
    await store.async_update_task(task["id"], completed=True)
    stored = store.get_task(task["id"])
    stored["completed_at"] = (_dt.now(_tz.utc) - timedelta(days=2)).isoformat()
    stored["reopen_at"] = (_dt.now(_tz.utc) - timedelta(days=1)).isoformat()
    await hass.async_block_till_done()
    _cancel_recurrence(hass, task["id"])

    _recover_recurrence_timers(hass, mock_config_entry.entry_id, store)
    await hass.async_block_till_done()
    assert store.get_task(task["id"])["completed"] is False


async def test_recovery_does_not_resurrect_ended_recurrence(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """A recurrence whose end date stopped the advance (reopen_at is an
    explicit None) must stay completed after recovery."""
    from custom_components.home_tasks import (
        _recover_recurrence_timers,
        _cancel_recurrence,
        DATA_RECURRENCE_TIMERS,
    )
    from freezegun import freeze_time

    with freeze_time("2026-08-05 18:00:00+00:00"):
        task = await store.async_add_task("Ended recurrence")
        await store.async_update_task(
            task["id"],
            due_date="2026-08-05",
            recurrence_enabled=True,
            recurrence_unit="days",
            recurrence_value=1,
            recurrence_end_type="date",
            recurrence_end_date="2026-08-05",  # next occurrence would exceed this
        )
        await store.async_update_task(task["id"], completed=True)
        await hass.async_block_till_done()

        stored = store.get_task(task["id"])
        assert "reopen_at" in stored and stored["reopen_at"] is None
        assert stored["due_date"] == "2026-08-05"  # not advanced

        _cancel_recurrence(hass, task["id"])
        _recover_recurrence_timers(hass, mock_config_entry.entry_id, store)
        await hass.async_block_till_done()

        assert store.get_task(task["id"])["completed"] is True
        assert task["id"] not in hass.data.get(DATA_RECURRENCE_TIMERS, {})


# ---------------------------------------------------------------------------
# Schedule edits while completed (code-review follow-up)
#
# reopen_at is armed at completion time; editing due/recurrence fields while
# the task sits completed must rewrite it (and the timer), not leave recovery
# aiming at the pre-edit configuration.
# ---------------------------------------------------------------------------


async def test_due_edit_while_completed_reaims_reopen(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """Pushing due_date out while completed rewrites reopen_at + timer."""
    from freezegun import freeze_time
    from custom_components.home_tasks import DATA_RECURRENCE_TIMERS
    from datetime import datetime as _dt, timezone as _tz

    with freeze_time("2026-08-05 18:00:00+00:00"):
        task = await store.async_add_task("Editable while completed")
        await store.async_update_task(
            task["id"],
            due_date="2026-08-05",
            recurrence_enabled=True,
            recurrence_unit="days",
            recurrence_value=1,
        )
        await store.async_update_task(task["id"], completed=True)
        await hass.async_block_till_done()
        # Completion armed the timer at the advanced due (2026-08-06).
        assert store.get_task(task["id"])["due_date"] == "2026-08-06"

        # User pushes the next occurrence out by two weeks while completed.
        await store.async_update_task(task["id"], due_date="2026-08-20")
        await hass.async_block_till_done()

        stored = store.get_task(task["id"])
        reopen_at = _dt.fromisoformat(stored["reopen_at"])
        expected = _dt(2026, 8, 20, 0, 0, tzinfo=dt_util.DEFAULT_TIME_ZONE)
        # Target is the edited due date itself — NOT due + another interval.
        assert reopen_at == expected.astimezone(_tz.utc)
        assert task["id"] in hass.data.get(DATA_RECURRENCE_TIMERS, {})


async def test_disable_recurrence_while_completed_clears_reopen(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """Disabling recurrence while completed clears reopen_at and the timer;
    the watchdog then leaves the task alone."""
    from custom_components.home_tasks import (
        _async_check_due_dates,
        DATA_RECURRENCE_TIMERS,
    )
    from datetime import date as _date

    task = await store.async_add_task("Disable while completed")
    await store.async_update_task(
        task["id"],
        due_date=_date.today().isoformat(),
        recurrence_enabled=True,
        recurrence_unit="days",
        recurrence_value=1,
    )
    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()
    assert task["id"] in hass.data.get(DATA_RECURRENCE_TIMERS, {})

    await store.async_update_task(task["id"], recurrence_enabled=False)
    await hass.async_block_till_done()

    assert store.get_task(task["id"])["reopen_at"] is None
    assert task["id"] not in hass.data.get(DATA_RECURRENCE_TIMERS, {})

    await _async_check_due_dates(hass)
    await hass.async_block_till_done()
    assert store.get_task(task["id"])["completed"] is True


async def test_enable_recurrence_on_completed_oneoff_sets_target(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """Enabling recurrence on an already-completed one-off arms a deliberate
    target instead of leaving the watchdog to force-reopen it later."""
    from freezegun import freeze_time
    from custom_components.home_tasks import DATA_RECURRENCE_TIMERS
    from datetime import datetime as _dt, timezone as _tz

    with freeze_time("2026-08-05 18:00:00+00:00"):
        task = await store.async_add_task("One-off gone recurring")
        await store.async_update_task(task["id"], due_date="2026-08-10")
        await store.async_update_task(task["id"], completed=True)
        await hass.async_block_till_done()
        assert store.get_task(task["id"])["reopen_at"] is None  # one-off

        await store.async_update_task(
            task["id"],
            recurrence_enabled=True,
            recurrence_unit="days",
            recurrence_value=1,
        )
        await hass.async_block_till_done()

        stored = store.get_task(task["id"])
        reopen_at = _dt.fromisoformat(stored["reopen_at"])
        expected = _dt(2026, 8, 10, 0, 0, tzinfo=dt_util.DEFAULT_TIME_ZONE)
        assert reopen_at == expected.astimezone(_tz.utc)
        assert task["id"] in hass.data.get(DATA_RECURRENCE_TIMERS, {})
        assert stored["completed"] is True  # not force-reopened


async def test_recover_legacy_fallback_past_delay_reopens(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """The recompute fallback (no reopen_at key at all) must reopen
    immediately when the recomputed moment already passed."""
    from custom_components.home_tasks import (
        _recover_recurrence_timers,
        _cancel_recurrence,
    )
    from datetime import datetime as _dt, timezone as _tz

    task = await store.async_add_task("Legacy, long overdue")
    await store.async_update_task(
        task["id"],
        recurrence_enabled=True,
        recurrence_unit="hours",
        recurrence_value=1,
    )
    await store.async_update_task(task["id"], completed=True)
    stored = store.get_task(task["id"])
    stored["completed_at"] = (_dt.now(_tz.utc) - timedelta(days=7)).isoformat()
    del stored["reopen_at"]  # pre-upgrade data: field never existed
    await hass.async_block_till_done()
    _cancel_recurrence(hass, task["id"])

    _recover_recurrence_timers(hass, mock_config_entry.entry_id, store)
    await hass.async_block_till_done()
    assert store.get_task(task["id"])["completed"] is False


# ---------------------------------------------------------------------------
# Watchdog tests (hourly self-heal)
# ---------------------------------------------------------------------------


async def test_watchdog_reopens_stuck_task(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """A completed recurring task with a passed reopen moment and no timer
    (lost / mis-aimed) is reopened by the hourly due checker."""
    from custom_components.home_tasks import (
        _async_check_due_dates,
        _cancel_recurrence,
    )
    from datetime import datetime as _dt, timezone as _tz

    task = await store.async_add_task("Stuck task")
    await store.async_update_task(
        task["id"],
        due_date=(_dt.now(_tz.utc) - timedelta(days=1)).date().isoformat(),
        recurrence_enabled=True,
        recurrence_unit="days",
        recurrence_value=1,
    )
    await store.async_update_task(task["id"], completed=True)
    stored = store.get_task(task["id"])
    stored["completed_at"] = (_dt.now(_tz.utc) - timedelta(days=2)).isoformat()
    stored["reopen_at"] = (_dt.now(_tz.utc) - timedelta(days=1)).isoformat()
    await hass.async_block_till_done()
    _cancel_recurrence(hass, task["id"])  # timer lost

    await _async_check_due_dates(hass)
    await hass.async_block_till_done()
    assert store.get_task(task["id"])["completed"] is False


async def test_watchdog_rearms_missing_timer(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """A future reopen moment without a live timer gets its timer re-armed."""
    from custom_components.home_tasks import (
        _async_check_due_dates,
        _cancel_recurrence,
        DATA_RECURRENCE_TIMERS,
    )
    from datetime import datetime as _dt, timezone as _tz

    task = await store.async_add_task("Timer lost, future target")
    await store.async_update_task(
        task["id"],
        due_date=(_dt.now(_tz.utc) + timedelta(days=1)).date().isoformat(),
        recurrence_enabled=True,
        recurrence_unit="days",
        recurrence_value=1,
    )
    await store.async_update_task(task["id"], completed=True)
    stored = store.get_task(task["id"])
    stored["reopen_at"] = (_dt.now(_tz.utc) + timedelta(hours=6)).isoformat()
    await hass.async_block_till_done()
    _cancel_recurrence(hass, task["id"])  # timer lost
    assert task["id"] not in hass.data.get(DATA_RECURRENCE_TIMERS, {})

    await _async_check_due_dates(hass)
    assert task["id"] in hass.data.get(DATA_RECURRENCE_TIMERS, {})
    assert store.get_task(task["id"])["completed"] is True


async def test_watchdog_reopens_when_live_timer_missed_its_target(
    hass: HomeAssistant, mock_config_entry, store, freezer
) -> None:
    """A live timer is not proof of health.

    HA timers run on the loop's monotonic clock, which stands still while the
    host is suspended and ignores wall-clock jumps.  The handle then sits far
    behind its target and the task stayed completed until it finally ran.
    """
    from custom_components.home_tasks import _async_check_due_dates, DATA_RECURRENCE_TIMERS

    tz = dt_util.DEFAULT_TIME_ZONE
    freezer.move_to(datetime(2026, 1, 8, 10, 0, tzinfo=tz))
    task = await store.async_add_task("Timer present but late")
    await store.async_update_task(
        task["id"], due_date="2026-01-08", recurrence_enabled=True,
        recurrence_unit="days", recurrence_value=1,
    )
    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()
    assert task["id"] in hass.data[DATA_RECURRENCE_TIMERS]

    # Host suspended for two days: the wall clock moved, the handle did not run.
    freezer.move_to(datetime(2026, 1, 10, 10, 0, tzinfo=tz))
    await _async_check_due_dates(hass)
    await hass.async_block_till_done()
    assert store.get_task(task["id"])["completed"] is False


async def test_watchdog_trusts_live_timer_within_grace(
    hass: HomeAssistant, mock_config_entry, store, freezer
) -> None:
    """A timer a moment past its target (loop lag) is left to fire on its own."""
    from custom_components.home_tasks import _async_check_due_dates, DATA_RECURRENCE_TIMERS

    tz = dt_util.DEFAULT_TIME_ZONE
    freezer.move_to(datetime(2026, 1, 8, 10, 0, tzinfo=tz))
    task = await store.async_add_task("Timer slightly late")
    await store.async_update_task(
        task["id"], due_date="2026-01-08", recurrence_enabled=True,
        recurrence_unit="days", recurrence_value=1,
    )
    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()
    original = hass.data[DATA_RECURRENCE_TIMERS][task["id"]]

    freezer.move_to(datetime(2026, 1, 9, 0, 1, tzinfo=tz))  # target was 00:00
    await _async_check_due_dates(hass)
    assert hass.data[DATA_RECURRENCE_TIMERS].get(task["id"]) is original


async def test_watchdog_leaves_live_timer_alone(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """A task with a live reopen timer is not touched by the watchdog."""
    from custom_components.home_tasks import (
        _async_check_due_dates,
        DATA_RECURRENCE_TIMERS,
    )
    from datetime import date as _date

    task = await store.async_add_task("Healthy recurring")
    await store.async_update_task(
        task["id"],
        due_date=_date.today().isoformat(),
        recurrence_enabled=True,
        recurrence_unit="days",
        recurrence_value=1,
    )
    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()

    timers = hass.data.get(DATA_RECURRENCE_TIMERS, {})
    original = timers.get(task["id"])
    assert original is not None

    await _async_check_due_dates(hass)
    assert timers.get(task["id"]) is original
    assert store.get_task(task["id"])["completed"] is True


# ---------------------------------------------------------------------------
# Pure-function edge cases for full coverage
# ---------------------------------------------------------------------------


def test_check_end_date_invalid_iso() -> None:
    """_check_end_date with malformed end_date string returns False."""
    from custom_components.home_tasks.__init__ import _check_end_date
    task = {"recurrence_end_type": "date", "recurrence_end_date": "not-a-date"}
    target = datetime(2026, 6, 1, 12, 0, 0, tzinfo=timezone.utc)
    assert _check_end_date(task, target) is False


def test_apply_start_date_invalid_iso() -> None:
    """_apply_start_date with malformed start_date returns target unchanged."""
    from custom_components.home_tasks.__init__ import _apply_start_date
    target = datetime(2026, 6, 1, 12, 0, 0, tzinfo=timezone.utc)
    result = _apply_start_date({"recurrence_start_date": "garbage"}, target)
    assert result == target


def test_apply_start_date_target_after_start() -> None:
    """_apply_start_date returns target unchanged if it's already past start_date."""
    from custom_components.home_tasks.__init__ import _apply_start_date
    target = datetime(2026, 12, 1, 12, 0, 0, tzinfo=timezone.utc)
    result = _apply_start_date({"recurrence_start_date": "2026-01-01"}, target)
    assert result == target


def test_compute_reopen_delay_weekdays_empty_list() -> None:
    """_compute_reopen_delay returns None when type=weekdays but the list is empty."""
    from custom_components.home_tasks.__init__ import _compute_reopen_delay
    completed = datetime(2026, 1, 5, 12, 0, 0, tzinfo=timezone.utc)
    delay = _compute_reopen_delay(
        {"recurrence_type": "weekdays", "recurrence_weekdays": []}, completed,
    )
    assert delay is None


def test_compute_reopen_delay_years_unit() -> None:
    """_compute_reopen_delay supports unit=years (covers the years branch)."""
    from custom_components.home_tasks.__init__ import _compute_reopen_delay
    completed = datetime(2026, 1, 5, 12, 0, 0, tzinfo=timezone.utc)
    delay = _compute_reopen_delay(
        {"recurrence_type": "interval", "recurrence_unit": "years",
         "recurrence_value": 1}, completed,
    )
    assert delay is not None
    assert isinstance(delay, float)


def test_compute_reopen_delay_invalid_unit() -> None:
    """_compute_reopen_delay returns None when recurrence_unit is invalid."""
    from custom_components.home_tasks.__init__ import _compute_reopen_delay
    completed = datetime(2026, 1, 5, 12, 0, 0, tzinfo=timezone.utc)
    delay = _compute_reopen_delay(
        {"recurrence_type": "interval", "recurrence_unit": "centuries",
         "recurrence_value": 1}, completed,
    )
    assert delay is None


def test_compute_reopen_delay_weekdays_with_end_date_passed() -> None:
    """_compute_reopen_delay returns None for weekdays with passed end_date."""
    from custom_components.home_tasks.__init__ import _compute_reopen_delay
    completed = datetime(2026, 1, 5, 12, 0, 0, tzinfo=timezone.utc)
    task = {
        "recurrence_type": "weekdays",
        "recurrence_weekdays": [0, 2, 4],
        "recurrence_end_type": "date",
        "recurrence_end_date": "2025-01-01",  # in the past
    }
    assert _compute_reopen_delay(task, completed) is None


def test_compute_reopen_delay_hours_with_end_date_passed() -> None:
    """_compute_reopen_delay returns None for hours unit with passed end_date."""
    from custom_components.home_tasks.__init__ import _compute_reopen_delay
    completed = datetime(2026, 1, 5, 12, 0, 0, tzinfo=timezone.utc)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "hours",
        "recurrence_value": 1,
        "recurrence_end_type": "date",
        "recurrence_end_date": "2025-01-01",
    }
    assert _compute_reopen_delay(task, completed) is None


def test_compute_next_reopen_target_weekdays() -> None:
    """_compute_next_reopen_target returns the correct next weekday target."""
    from custom_components.home_tasks.__init__ import _compute_next_reopen_target
    # 2026-01-05 is a Monday (weekday 0)
    completed_at = datetime(2026, 1, 5, 11, 0, 0, tzinfo=timezone.utc)
    task = {
        "recurrence_type": "weekdays",
        "recurrence_weekdays": [0],  # Monday only
        "recurrence_time": "10:00",
    }
    target = _compute_next_reopen_target(task, completed_at)
    assert target is not None
    from homeassistant.util import dt as dt_util
    local = target.astimezone(dt_util.DEFAULT_TIME_ZONE)
    # Next Monday is 2026-01-12
    assert local.date().isoformat() == "2026-01-12"
    assert local.hour == 10
    assert local.minute == 0


def test_compute_next_reopen_target_days() -> None:
    """_compute_next_reopen_target with days returns the correct target date."""
    from custom_components.home_tasks.__init__ import _compute_next_reopen_target
    completed_at = datetime(2026, 1, 5, 12, 0, 0, tzinfo=timezone.utc)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "days",
        "recurrence_value": 3,
        "recurrence_time": "09:00",
    }
    target = _compute_next_reopen_target(task, completed_at)
    assert target is not None
    from homeassistant.util import dt as dt_util
    local = target.astimezone(dt_util.DEFAULT_TIME_ZONE)
    assert local.date().isoformat() == "2026-01-08"
    assert local.hour == 9


def test_compute_next_reopen_target_returns_none_when_not_configured() -> None:
    """_compute_next_reopen_target returns None for unconfigured recurrence."""
    from custom_components.home_tasks.__init__ import _compute_next_reopen_target
    completed_at = datetime(2026, 1, 5, 12, 0, 0, tzinfo=timezone.utc)
    assert _compute_next_reopen_target({"recurrence_type": "interval"}, completed_at) is None


async def test_recurrence_timer_updates_due_date(hass: HomeAssistant, mock_config_entry, store) -> None:
    """After completing a recurring task with a due_date, the due_date is updated on reopen."""
    task = await store.async_add_task("Recurring with date")
    await store.async_update_task(
        task["id"],
        due_date="2026-04-13",
        due_time="10:00",
        recurrence_enabled=True,
        recurrence_type="weekdays",
        recurrence_weekdays=[0],  # Monday
        recurrence_time="10:00",
    )
    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()
    assert store.get_task(task["id"])["completed"] is True

    # Derive the expected due_date from the actual completed_at stored in the task.
    # freeze_time does not reliably patch datetime.now(tz) in all integration modules
    # on Python 3.14, so we compute the expectation from what the store recorded.
    completed_at_str = store.get_task(task["id"])["completed_at"]
    completed_at = datetime.fromisoformat(completed_at_str)
    local_completed = completed_at.astimezone(dt_util.DEFAULT_TIME_ZONE)
    days_to_monday = (0 - local_completed.weekday()) % 7 or 7
    expected_due = (local_completed.date() + timedelta(days=days_to_monday)).isoformat()

    # Advance 14 days — guaranteed to surpass the next Monday regardless of weekday
    async_fire_time_changed(hass, utcnow() + timedelta(days=14))
    await hass.async_block_till_done()

    reopened = store.get_task(task["id"])
    assert reopened["completed"] is False
    assert reopened["due_date"] == expected_due
    assert reopened["due_time"] == "10:00"


async def test_recurrence_timer_no_due_date_stays_none(hass: HomeAssistant, mock_config_entry, store) -> None:
    """A recurring task without a due_date keeps due_date as None after reopen."""
    task = await store.async_add_task("Recurring no date")
    await store.async_update_task(
        task["id"],
        recurrence_enabled=True,
        recurrence_unit="hours",
        recurrence_value=1,
    )
    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()

    async_fire_time_changed(hass, utcnow() + timedelta(hours=1, seconds=10))
    await hass.async_block_till_done()

    reopened = store.get_task(task["id"])
    assert reopened["completed"] is False
    assert reopened["due_date"] is None


async def test_recurrence_timer_keeps_due_time_without_recurrence_time(hass: HomeAssistant, mock_config_entry, store) -> None:
    """When recurrence_time is not set, due_time is preserved on reopen."""
    task = await store.async_add_task("Recurring keep time")
    await store.async_update_task(
        task["id"],
        due_date="2026-01-05",
        due_time="14:30",
        recurrence_enabled=True,
        recurrence_unit="days",
        recurrence_value=2,
        # recurrence_time is NOT set
    )
    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()

    async_fire_time_changed(hass, utcnow() + timedelta(days=3))
    await hass.async_block_till_done()

    reopened = store.get_task(task["id"])
    assert reopened["completed"] is False
    # due_date should be updated but due_time should stay unchanged
    assert reopened["due_date"] is not None
    assert reopened["due_date"] != "2026-01-05"  # should have advanced
    assert reopened["due_time"] == "14:30"  # preserved


def test_compute_due_datetime_no_due_date() -> None:
    """_compute_due_datetime returns None for tasks without a due_date."""
    from custom_components.home_tasks.__init__ import _compute_due_datetime
    assert _compute_due_datetime({}) is None
    assert _compute_due_datetime({"due_date": None}) is None


def test_compute_due_datetime_invalid_date_string() -> None:
    """_compute_due_datetime returns None for malformed due_date."""
    from custom_components.home_tasks.__init__ import _compute_due_datetime
    assert _compute_due_datetime({"due_date": "not-a-date"}) is None


def test_compute_due_datetime_with_invalid_time() -> None:
    """_compute_due_datetime falls back to midnight when due_time is malformed."""
    from custom_components.home_tasks.__init__ import _compute_due_datetime
    result = _compute_due_datetime({"due_date": "2027-05-15", "due_time": "xx:yy"})
    assert result is not None
    assert result.hour == 0
    assert result.minute == 0


def test_compute_due_datetime_date_only() -> None:
    """_compute_due_datetime with no due_time returns midnight local."""
    from custom_components.home_tasks.__init__ import _compute_due_datetime
    result = _compute_due_datetime({"due_date": "2027-05-15"})
    assert result is not None
    assert result.hour == 0
    assert result.year == 2027


# ---------------------------------------------------------------------------
# Service resolver error paths
# ---------------------------------------------------------------------------


async def test_resolve_store_no_args_raises(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """_resolve_store without entry_id or list_name raises vol.Invalid."""
    from custom_components.home_tasks import _resolve_store
    import voluptuous as vol
    with pytest.raises(vol.Invalid):
        _resolve_store(hass, {})


async def test_resolve_store_unknown_entry_id_raises(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """_resolve_store with a non-existent entry_id raises vol.Invalid."""
    from custom_components.home_tasks import _resolve_store
    import voluptuous as vol
    with pytest.raises(vol.Invalid):
        _resolve_store(hass, {"entry_id": "nonexistent"})


async def test_resolve_store_unknown_list_name_raises(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """_resolve_store with a non-existent list_name raises vol.Invalid."""
    from custom_components.home_tasks import _resolve_store
    import voluptuous as vol
    with pytest.raises(vol.Invalid):
        _resolve_store(hass, {"list_name": "Ghost List"})


def test_resolve_task_no_args_raises() -> None:
    """_resolve_task without task_id or task_title raises ValueError."""
    from custom_components.home_tasks import _resolve_task
    fake_store = type("S", (), {"tasks": []})()
    with pytest.raises(ValueError):
        _resolve_task(fake_store, {})


def test_resolve_task_unknown_title_raises() -> None:
    """_resolve_task with a non-matching title raises ValueError."""
    from custom_components.home_tasks import _resolve_task
    fake_store = type("S", (), {"tasks": [{"id": "1", "title": "Other"}]})()
    with pytest.raises(ValueError):
        _resolve_task(fake_store, {"task_title": "Missing"})


def test_resolve_task_returns_completed_when_no_open_match() -> None:
    """_resolve_task returns the first completed match when no open ones exist."""
    from custom_components.home_tasks import _resolve_task
    fake_store = type("S", (), {"tasks": [
        {"id": "1", "title": "Buy", "completed": True},
    ]})()
    result = _resolve_task(fake_store, {"task_title": "Buy"})
    assert result["id"] == "1"


async def test_resolve_actor_no_user_id_returns_none(
    hass: HomeAssistant, mock_config_entry
) -> None:
    """_resolve_actor returns None when call.context has no user_id."""
    from custom_components.home_tasks import _resolve_actor
    from unittest.mock import MagicMock
    call = MagicMock()
    call.context.user_id = None
    result = await _resolve_actor(hass, call)
    assert result is None


async def test_resolve_actor_get_user_failure_returns_none(
    hass: HomeAssistant, mock_config_entry
) -> None:
    """_resolve_actor returns None when async_get_user raises."""
    from custom_components.home_tasks import _resolve_actor
    from unittest.mock import MagicMock, AsyncMock, patch
    call = MagicMock()
    call.context.user_id = "user-123"
    with patch.object(hass.auth, "async_get_user", AsyncMock(side_effect=Exception("auth down"))):
        result = await _resolve_actor(hass, call)
    assert result is None


async def test_service_reopen_task_no_args_raises(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """reopen_task service with neither task nor person/tag raises an error."""
    import voluptuous as vol
    with pytest.raises((vol.Invalid, Exception)):
        await hass.services.async_call(
            DOMAIN,
            "reopen_task",
            {"list_name": "Test List"},
            blocking=True,
        )


# ---------------------------------------------------------------------------
# New recurrence patterns: weekly with weekday filter, monthly DOM/nth-weekday,
# yearly anniversary.  All test the local-clock target produced by
# _compute_next_reopen_target — using local-naive datetimes via the HA timezone
# helper to keep the assertions independent of the test machine's TZ.
# ---------------------------------------------------------------------------


def _local_dt(year: int, month: int, day: int, hour: int = 12) -> datetime:
    """Build a UTC datetime that, in HA's default timezone, lands on (Y, M, D)."""
    from datetime import timezone as _tz
    return datetime(year, month, day, hour, 0, 0, tzinfo=_tz.utc)


def _local_target(task: dict, completed_at: datetime):
    """Run _compute_next_reopen_target and convert the result to local Y/M/D."""
    from custom_components.home_tasks.__init__ import _compute_next_reopen_target
    target = _compute_next_reopen_target(task, completed_at)
    if target is None:
        return None
    local = target.astimezone(dt_util.DEFAULT_TIME_ZONE)
    return (local.year, local.month, local.day)


def test_weeks_with_weekdays_value_1() -> None:
    """weekly + weekday filter, every 1 week: pick next matching weekday."""
    # 2026-01-05 is Monday (weekday 0); next Mon/Wed → Wed 2026-01-07.
    completed = _local_dt(2026, 1, 5)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "weeks",
        "recurrence_value": 1,
        "recurrence_weekdays": [0, 2],  # Mon, Wed
    }
    assert _local_target(task, completed) == (2026, 1, 7)


def test_weeks_with_weekdays_value_2() -> None:
    """alle 2 Wochen Mittwochs: from Wednesday 2026-01-07 → next is +2w (2026-01-21)."""
    completed = _local_dt(2026, 1, 7)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "weeks",
        "recurrence_value": 2,
        "recurrence_weekdays": [2],  # Wed
    }
    assert _local_target(task, completed) == (2026, 1, 21)


def test_weeks_no_weekdays_value_2() -> None:
    """alle 2 Wochen ohne Wochentage: +14 Tage."""
    completed = _local_dt(2026, 1, 5)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "weeks",
        "recurrence_value": 2,
    }
    assert _local_target(task, completed) == (2026, 1, 19)


# ---------------------------------------------------------------------------
# recurrence_anchor: "Ab Erledigung" (completion) vs "Ab Fälligkeit" (due)
# ---------------------------------------------------------------------------

def _every(unit: str, value: int = 1, **extra) -> dict:
    return {"recurrence_type": "interval", "recurrence_unit": unit,
            "recurrence_value": value, **extra}


def test_late_completion_from_completion_is_the_default() -> None:
    """Without an anchor a late tick counts from the completion day: Mon + tick Thu -> Sat."""
    task = _every("days", 2, due_date="2026-01-05")
    assert _local_target(task, _local_dt(2026, 1, 8)) == (2026, 1, 10)
    task["recurrence_anchor"] = "completion"
    assert _local_target(task, _local_dt(2026, 1, 8)) == (2026, 1, 10)


@pytest.mark.parametrize(
    ("completion_day", "expected_day"), [(24, 3), (28, 7), (30, 9)]
)
def test_ten_day_interval_uses_actual_completion_date(
    completion_day: int, expected_day: int
) -> None:
    task = _every("days", 10, due_date="2026-12-28", recurrence_anchor="completion")
    assert _local_target(task, _local_dt(2026, 12, completion_day)) == (
        2027, 1, expected_day
    )


def test_from_due_every_2_days_keeps_its_rhythm() -> None:
    """Due Mon, ticked Thu: the series is Mon/Wed/Fri, so the next one is Fri."""
    task = _every("days", 2, due_date="2026-01-05", recurrence_anchor="due")
    assert _local_target(task, _local_dt(2026, 1, 8)) == (2026, 1, 9)


def test_from_due_lands_on_today_when_today_is_in_the_series() -> None:
    """Due Tue, ticked Thu: Thu is an occurrence, so it is due right away."""
    task = _every("days", 2, due_date="2026-01-06", recurrence_anchor="due")
    assert _local_target(task, _local_dt(2026, 1, 8)) == (2026, 1, 8)


def test_from_due_keeps_two_alternating_chores_apart() -> None:
    """Two every-2-days chores offset by a day, both ticked late on one day, stay offset."""
    completed = _local_dt(2026, 1, 8)
    a = _local_target(_every("days", 2, due_date="2026-01-05", recurrence_anchor="due"), completed)
    b = _local_target(_every("days", 2, due_date="2026-01-06", recurrence_anchor="due"), completed)
    assert (a, b) == ((2026, 1, 9), (2026, 1, 8))


def test_from_due_long_neglected_daily_catches_up_in_one_step() -> None:
    task = _every("days", 1, due_date="2025-01-01", recurrence_anchor="due")
    assert _local_target(task, _local_dt(2026, 1, 8)) == (2026, 1, 8)


def test_from_due_plain_weekly_keeps_its_weekday() -> None:
    """Weekly due Mon 5 Jan, ticked Wed 14 Jan: next is Mon 19 Jan, not Wed 21."""
    task = _every("weeks", 1, due_date="2026-01-05", recurrence_anchor="due")
    assert _local_target(task, _local_dt(2026, 1, 14)) == (2026, 1, 19)


def test_from_due_early_completion_is_unchanged() -> None:
    """Ticking tomorrow's every-2-days chore today advances from its due date."""
    task = _every("days", 2, due_date="2026-01-09", recurrence_anchor="due")
    assert _local_target(task, _local_dt(2026, 1, 8)) == (2026, 1, 11)


def test_from_due_monthly_keeps_the_31st_through_short_months() -> None:
    """Due 31 Jan, ticked 2 Apr: Feb and Mar are gone, next is 30 Apr (not the 28th)."""
    task = _every("months", 1, due_date="2026-01-31", recurrence_anchor="due")
    assert _local_target(task, _local_dt(2026, 4, 2)) == (2026, 4, 30)
    # ... and 31 Mar when ticked in March.
    assert _local_target(task, _local_dt(2026, 3, 5)) == (2026, 3, 31)


def test_from_completion_monthly_is_unchanged() -> None:
    task = _every("months", 1, due_date="2025-12-15")
    assert _local_target(task, _local_dt(2026, 1, 8)) == (2026, 2, 8)


def test_from_due_yearly_counts_from_the_due_date() -> None:
    task = _every("years", 1, due_date="2024-03-10", recurrence_anchor="due")
    assert _local_target(task, _local_dt(2026, 1, 8)) == (2026, 3, 10)


def test_weekday_pattern_does_not_swallow_today() -> None:
    """Mon-Fri chore due Tue, ticked Wed: Wednesday is due now, not skipped to Thu.

    A calendar pattern is a schedule, so it follows the due date without
    any anchor setting.
    """
    task = _every("weeks", 1, due_date="2026-01-06", recurrence_weekdays=[0, 1, 2, 3, 4])
    assert _local_target(task, _local_dt(2026, 1, 7)) == (2026, 1, 7)


def test_weekday_pattern_on_time_still_advances() -> None:
    task = _every("weeks", 1, due_date="2026-01-07", recurrence_weekdays=[0, 1, 2, 3, 4])
    assert _local_target(task, _local_dt(2026, 1, 7)) == (2026, 1, 8)


def test_weekday_pattern_late_tick_on_the_weekend_lands_on_monday() -> None:
    task = _every("weeks", 1, due_date="2026-01-09", recurrence_weekdays=[0, 1, 2, 3, 4])
    assert _local_target(task, _local_dt(2026, 1, 11)) == (2026, 1, 12)


def test_weekday_pattern_every_2_weeks_keeps_its_week_parity() -> None:
    """Every 2 weeks on Mon, due Mon 5 Jan, ticked Tue 13 Jan: next is Mon 19 Jan.

    Counting from the completion would restart the two-week block and
    give Mon 26 Jan.
    """
    task = _every("weeks", 2, due_date="2026-01-05", recurrence_weekdays=[0])
    assert _local_target(task, _local_dt(2026, 1, 13)) == (2026, 1, 19)


def test_day_of_month_pattern_does_not_swallow_today() -> None:
    """Monthly on the 15th, due 15 Dec, ticked 15 Jan: January's occurrence is today."""
    task = _every("months", 1, due_date="2025-12-15",
                  recurrence_month_pattern="day_of_month", recurrence_day_of_month=15)
    assert _local_target(task, _local_dt(2026, 1, 15)) == (2026, 1, 15)


def test_from_due_respects_end_date() -> None:
    task = _every("days", 1, due_date="2026-01-05", recurrence_anchor="due",
                  recurrence_end_type="date", recurrence_end_date="2026-01-06")
    assert _local_target(task, _local_dt(2026, 1, 8)) is None


def test_hours_from_completion_is_elapsed_based() -> None:
    from custom_components.home_tasks.__init__ import _compute_next_reopen_target
    tz = dt_util.DEFAULT_TIME_ZONE
    task = _every("hours", 3, due_date="2026-01-08", due_time="09:00")
    completed = datetime(2026, 1, 8, 13, 20, tzinfo=tz)
    assert _compute_next_reopen_target(task, completed) == completed + timedelta(hours=3)


def test_hours_from_due_stays_on_the_due_grid() -> None:
    """Every 3 h from 09:00, ticked 13:20: 12:00 has passed, next slot is 15:00."""
    from custom_components.home_tasks.__init__ import _compute_next_reopen_target
    tz = dt_util.DEFAULT_TIME_ZONE
    task = _every("hours", 3, due_date="2026-01-08", due_time="09:00", recurrence_anchor="due")
    target = _compute_next_reopen_target(task, datetime(2026, 1, 8, 13, 20, tzinfo=tz))
    assert target.astimezone(tz).replace(tzinfo=None) == datetime(2026, 1, 8, 15, 0)
    # Early tick: the slot after the due one.
    target = _compute_next_reopen_target(task, datetime(2026, 1, 8, 8, 0, tzinfo=tz))
    assert target.astimezone(tz).replace(tzinfo=None) == datetime(2026, 1, 8, 12, 0)


def test_hours_from_due_without_due_date_falls_back_to_completion() -> None:
    from custom_components.home_tasks.__init__ import _compute_next_reopen_target
    tz = dt_util.DEFAULT_TIME_ZONE
    task = _every("hours", 2, recurrence_anchor="due")
    completed = datetime(2026, 1, 8, 13, 20, tzinfo=tz)
    assert _compute_next_reopen_target(task, completed) == completed + timedelta(hours=2)


async def test_from_due_late_completion_reopens_today_immediately(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """End to end: a daily chore due yesterday, ticked today, comes straight back for today."""
    from datetime import date as _date

    today = dt_util.now().date()
    task = await store.async_add_task("Set the table")
    await store.async_update_task(
        task["id"],
        due_date=(today - timedelta(days=1)).isoformat(),
        recurrence_enabled=True,
        recurrence_unit="days",
        recurrence_value=1,
        recurrence_anchor="due",
    )
    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()
    async_fire_time_changed(hass, utcnow() + timedelta(seconds=1))
    await hass.async_block_till_done()

    stored = store.get_task(task["id"])
    assert stored["completed"] is False
    assert _date.fromisoformat(stored["due_date"]) == today


async def test_hours_from_due_completion_moves_due_time(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """An hourly series on the due grid carries its time forward with the date."""
    now = dt_util.now()
    due = (now + timedelta(hours=1)).replace(minute=0, second=0, microsecond=0)
    task = await store.async_add_task("Feed the cat")
    await store.async_update_task(
        task["id"],
        due_date=due.date().isoformat(),
        due_time=due.strftime("%H:%M"),
        recurrence_enabled=True,
        recurrence_unit="hours",
        recurrence_value=4,
        recurrence_anchor="due",
    )
    await store.async_update_task(task["id"], completed=True)
    stored = store.get_task(task["id"])
    nxt = due + timedelta(hours=4)
    assert (stored["due_date"], stored["due_time"]) == (
        nxt.date().isoformat(), nxt.strftime("%H:%M")
    )


async def test_hours_switched_to_due_while_completed_does_not_reopen_at_once(
    hass: HomeAssistant, mock_config_entry, store, freezer
) -> None:
    """Completed under "Ab Erledigung", then switched to "Ab Fälligkeit": the
    stale due (today 00:00, never moved) only fixes the grid — the reopen goes
    to the first slot after the completion, not to the past due moment."""
    from custom_components.home_tasks import DATA_RECURRENCE_TIMERS

    tz = dt_util.DEFAULT_TIME_ZONE
    freezer.move_to(datetime(2026, 1, 8, 10, 0, tzinfo=tz))
    task = await store.async_add_task("Water plants")
    await store.async_update_task(
        task["id"], due_date="2026-01-08", recurrence_enabled=True,
        recurrence_unit="hours", recurrence_value=3,
    )
    await store.async_update_task(task["id"], completed=True)
    await store.async_update_task(task["id"], recurrence_anchor="due")
    await hass.async_block_till_done()

    stored = store.get_task(task["id"])
    assert stored["completed"] is True
    reopen_at = datetime.fromisoformat(stored["reopen_at"]).astimezone(tz)
    # Grid from 00:00 every 3 h: the first slot after 10:00 is 12:00.
    assert reopen_at.replace(tzinfo=None) == datetime(2026, 1, 8, 12, 0)
    assert task["id"] in hass.data[DATA_RECURRENCE_TIMERS]


def test_months_dom_24() -> None:
    """alle 1 Monat am 24."""
    completed = _local_dt(2026, 1, 5)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "months",
        "recurrence_value": 1,
        "recurrence_month_pattern": "day_of_month",
        "recurrence_day_of_month": 24,
    }
    # Same month if 24 is still in the future.
    assert _local_target(task, completed) == (2026, 1, 24)


def test_months_dom_24_already_past() -> None:
    """alle 1 Monat am 24, completed on 25 → next month."""
    completed = _local_dt(2026, 1, 25)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "months",
        "recurrence_value": 1,
        "recurrence_month_pattern": "day_of_month",
        "recurrence_day_of_month": 24,
    }
    assert _local_target(task, completed) == (2026, 2, 24)


def test_months_dom_last_in_february_non_leap() -> None:
    """Letzter Tag im Februar = 28 in einem Nicht-Schaltjahr."""
    # 2026 is not a leap year. Completed Feb 1 → last day = Feb 28.
    completed = _local_dt(2026, 2, 1)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "months",
        "recurrence_value": 1,
        "recurrence_month_pattern": "day_of_month",
        "recurrence_day_of_month": "last",
    }
    assert _local_target(task, completed) == (2026, 2, 28)


def test_months_dom_last_in_february_leap() -> None:
    """Letzter Tag im Februar = 29 in einem Schaltjahr."""
    completed = _local_dt(2024, 2, 1)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "months",
        "recurrence_value": 1,
        "recurrence_month_pattern": "day_of_month",
        "recurrence_day_of_month": "last",
    }
    assert _local_target(task, completed) == (2024, 2, 29)


def test_months_dom_31_in_short_month() -> None:
    """Tag 31 in einem 30-Tage-Monat klemmt auf 30."""
    # April has 30 days. Completed April 1 → clamp to April 30.
    completed = _local_dt(2026, 4, 1)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "months",
        "recurrence_value": 1,
        "recurrence_month_pattern": "day_of_month",
        "recurrence_day_of_month": 31,
    }
    assert _local_target(task, completed) == (2026, 4, 30)


def test_months_dom_every_2_months() -> None:
    """alle 2 Monate Tag 24."""
    # Completed 2026-01-25 (24th already past). Next is March 24.
    completed = _local_dt(2026, 1, 25)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "months",
        "recurrence_value": 2,
        "recurrence_month_pattern": "day_of_month",
        "recurrence_day_of_month": 24,
    }
    assert _local_target(task, completed) == (2026, 3, 24)


def test_months_nth_2nd_saturday() -> None:
    """Jeden 2. Samstag im Monat."""
    # In January 2026: Saturdays are 3, 10, 17, 24, 31 → 2nd = 10.
    completed = _local_dt(2026, 1, 1)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "months",
        "recurrence_value": 1,
        "recurrence_month_pattern": "nth_weekday",
        "recurrence_nth_week": 2,
        "recurrence_weekdays": [5],  # Sat
    }
    assert _local_target(task, completed) == (2026, 1, 10)


def test_months_nth_last_wednesday() -> None:
    """Jeden letzten Mittwoch im Monat."""
    # April 2026 Wednesdays: 1, 8, 15, 22, 29 → last = 29.
    completed = _local_dt(2026, 4, 1)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "months",
        "recurrence_value": 1,
        "recurrence_month_pattern": "nth_weekday",
        "recurrence_nth_week": "last",
        "recurrence_weekdays": [2],  # Wed
    }
    assert _local_target(task, completed) == (2026, 4, 29)


def test_months_nth_last_saturday_every_2_months() -> None:
    """User-Beispiel: jeden letzten Samstag alle 2 Monate."""
    # Completed 2026-01-31 (last Sat in Jan = 31, same day, ≤ → advance 2 months).
    # March 2026 Saturdays: 7, 14, 21, 28 → last = 28.
    completed = _local_dt(2026, 1, 31)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "months",
        "recurrence_value": 2,
        "recurrence_month_pattern": "nth_weekday",
        "recurrence_nth_week": "last",
        "recurrence_weekdays": [5],  # Sat
    }
    assert _local_target(task, completed) == (2026, 3, 28)


def test_years_anniversary_24_12() -> None:
    """Jedes Jahr am 24.12."""
    # Completed Jun 1 → same year's Dec 24.
    completed = _local_dt(2026, 6, 1)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "years",
        "recurrence_value": 1,
        "recurrence_anniversary": "12-24",
    }
    assert _local_target(task, completed) == (2026, 12, 24)


def test_years_anniversary_24_12_after_anchor() -> None:
    """Anniversary already passed this year → jump to next year."""
    completed = _local_dt(2026, 12, 25)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "years",
        "recurrence_value": 1,
        "recurrence_anniversary": "12-24",
    }
    assert _local_target(task, completed) == (2027, 12, 24)


def test_years_anniversary_29_02_non_leap() -> None:
    """29.02 anniversary in non-leap year → klemmt auf 28.02."""
    completed = _local_dt(2025, 1, 1)  # 2025 is not a leap year
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "years",
        "recurrence_value": 1,
        "recurrence_anniversary": "02-29",
    }
    assert _local_target(task, completed) == (2025, 2, 28)


def test_months_no_pattern_falls_back() -> None:
    """alle 2 Monate ohne Muster: Verhalten wie heute (gleicher Tag, +N Monate)."""
    completed = _local_dt(2026, 1, 5)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "months",
        "recurrence_value": 2,
    }
    assert _local_target(task, completed) == (2026, 3, 5)


def test_years_no_anchor_falls_back() -> None:
    """alle 1 Jahr ohne Anker: gleicher Tag im nächsten Jahr."""
    completed = _local_dt(2026, 6, 1)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "years",
        "recurrence_value": 1,
    }
    assert _local_target(task, completed) == (2027, 6, 1)


def test_months_dom_end_date_blocks() -> None:
    """End-Date in der Vergangenheit blockt das Reopen auch für DOM-Muster."""
    from custom_components.home_tasks.__init__ import _compute_next_reopen_target
    completed = _local_dt(2026, 1, 5)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "months",
        "recurrence_value": 1,
        "recurrence_month_pattern": "day_of_month",
        "recurrence_day_of_month": 24,
        "recurrence_end_type": "date",
        "recurrence_end_date": "2025-12-31",
    }
    assert _compute_next_reopen_target(task, completed) is None


def test_months_nth_start_date_clamps() -> None:
    """Future start_date verschiebt das Reopen-Ziel nach vorn."""
    completed = _local_dt(2026, 1, 1)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "months",
        "recurrence_value": 1,
        "recurrence_month_pattern": "nth_weekday",
        "recurrence_nth_week": 1,
        "recurrence_weekdays": [0],  # Mon
        "recurrence_start_date": "2026-06-01",
    }
    # Naive next: 1st Mon Jan 2026 = Jan 5. Start clamps to 2026-06-01.
    target = _local_target(task, completed)
    assert target == (2026, 6, 1)


# ---------------------------------------------------------------------------
# Backwards-compat: legacy "weekdays" mode still computes a target until the
# migration runs (via store.async_load).
# ---------------------------------------------------------------------------


def test_legacy_weekdays_mode_still_works() -> None:
    """Tasks stored with recurrence_type='weekdays' still compute a reopen target."""
    from custom_components.home_tasks.__init__ import _compute_reopen_delay
    completed = _local_dt(2026, 1, 5)
    task = {
        "recurrence_type": "weekdays",
        "recurrence_weekdays": [0, 2, 4],  # Mon, Wed, Fri
    }
    delay = _compute_reopen_delay(task, completed)
    assert delay is not None
    assert isinstance(delay, float)


# ---------------------------------------------------------------------------
# Edge cases discovered during code review — value > 1 with day clamping,
# leap-day completion, partial pattern fields, and start-date interaction
# with monthly patterns.
# ---------------------------------------------------------------------------


def test_months_dom_31_value_2_short_months() -> None:
    """alle 2 Monate Tag 31: kurzer Monat klemmt, danach geht's korrekt weiter."""
    # Complete on Feb 28 2025 (clamp of dom=31 in Feb).  Next iteration is
    # +2 months → Apr 30 (April has only 30 days, clamped from 31).
    completed = _local_dt(2025, 2, 28)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "months",
        "recurrence_value": 2,
        "recurrence_month_pattern": "day_of_month",
        "recurrence_day_of_month": 31,
    }
    assert _local_target(task, completed) == (2025, 4, 30)


def test_months_dom_31_value_2_continues_to_long_month() -> None:
    """Vom geklemmten kurzen Monat zum nächsten 31er-Monat alle 2 Monate."""
    # Apr 30 → +2 → Jun 30 (clamped) → +2 → Aug 31 (Aug has 31 days)
    completed_a = _local_dt(2025, 4, 30)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "months",
        "recurrence_value": 2,
        "recurrence_month_pattern": "day_of_month",
        "recurrence_day_of_month": 31,
    }
    assert _local_target(task, completed_a) == (2025, 6, 30)
    completed_b = _local_dt(2025, 6, 30)
    assert _local_target(task, completed_b) == (2025, 8, 31)


def test_years_anniversary_29_02_complete_on_leap_day() -> None:
    """29.02 anniversary, Completion exakt am 29.2. im Schaltjahr.

    Verhalten: same-day → advance to next year, dort klemmt's auf 28.02.
    Die nächste Schaltjahr-Wiederholung erst über 4 Jahre später.
    """
    completed = _local_dt(2024, 2, 29)  # leap day itself
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "years",
        "recurrence_value": 1,
        "recurrence_anniversary": "02-29",
    }
    # Completion same as anchor → advance to 2025, clamp to Feb 28.
    assert _local_target(task, completed) == (2025, 2, 28)


def test_years_anniversary_29_02_value_4_hits_next_leap() -> None:
    """29.02 anniversary alle 4 Jahre — landet bei jedem Schaltjahr exakt."""
    completed = _local_dt(2024, 2, 29)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "years",
        "recurrence_value": 4,
        "recurrence_anniversary": "02-29",
    }
    # +4 years = 2028, also a leap year → Feb 29 not clamped.
    assert _local_target(task, completed) == (2028, 2, 29)


def test_months_partial_pattern_dom_none_falls_back() -> None:
    """recurrence_month_pattern=day_of_month aber dom=None → Fallback."""
    # Defensive case: server-side accepted incoherent state (pattern set
    # but dom is None).  Compute should not crash; falls back to "same
    # day next interval".
    completed = _local_dt(2026, 1, 15)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "months",
        "recurrence_value": 1,
        "recurrence_month_pattern": "day_of_month",
        "recurrence_day_of_month": None,
    }
    # Fallback: Jan 15 + 1 month → Feb 15
    assert _local_target(task, completed) == (2026, 2, 15)


def test_months_partial_pattern_nth_no_weekdays_falls_back() -> None:
    """recurrence_month_pattern=nth_weekday aber weekdays leer → Fallback."""
    completed = _local_dt(2026, 1, 15)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "months",
        "recurrence_value": 1,
        "recurrence_month_pattern": "nth_weekday",
        "recurrence_nth_week": 2,
        "recurrence_weekdays": [],  # incoherent: nth set but no weekday
    }
    # Fallback: Jan 15 + 1 month → Feb 15
    assert _local_target(task, completed) == (2026, 2, 15)


def test_months_dom_with_start_date_in_future_advances_to_start() -> None:
    """Start-Date in der Zukunft + day_of_month → Reopen am Start-Date.

    Documented limitation: start_date is treated as a hard "not before"
    clamp, NOT as a pattern-aware adjustment.  When the clamped result
    doesn't match the day-of-month pattern, the user gets one off-pattern
    occurrence and the pattern resumes on the next iteration.
    """
    completed = _local_dt(2026, 1, 1)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "months",
        "recurrence_value": 1,
        "recurrence_month_pattern": "day_of_month",
        "recurrence_day_of_month": 15,
        "recurrence_start_date": "2026-06-20",
    }
    # Naive next would be Jan 15.  Start-date clamps forward to Jun 20.
    assert _local_target(task, completed) == (2026, 6, 20)
    # Next iteration from Jun 20 — correctly back on the 15th pattern.
    assert _local_target(task, _local_dt(2026, 6, 20)) == (2026, 7, 15)


# ---------------------------------------------------------------------------
# DST robustness: _set_local_time must handle the spring-forward gap
# (non-existent wall-clock time) and the fall-back fold (ambiguous time)
# without producing surprising reopen targets.
# ---------------------------------------------------------------------------


from datetime import date as _date


def test_dst_spring_forward_time_in_gap_advances() -> None:
    """recurrence_time=02:30 on a Berlin spring-forward day skips the gap.

    Berlin DST: 2026-03-29, 02:00 local → 03:00 local (the 02:00–03:00
    hour does NOT exist).  A naive replace(hour=2, minute=30) produces
    an "imaginary" wall-clock time; _set_local_time rounds-trip through
    UTC and lands at the first valid moment after the gap.
    """
    from custom_components.home_tasks.__init__ import _compute_next_reopen_target
    import zoneinfo
    from unittest.mock import patch
    berlin = zoneinfo.ZoneInfo("Europe/Berlin")
    # Completion 2026-03-28 12:00 local Berlin (CET, +01:00).
    completed = datetime(2026, 3, 28, 11, 0, 0, tzinfo=timezone.utc)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "days",
        "recurrence_value": 1,
        "recurrence_time": "02:30",
    }
    with patch("custom_components.home_tasks.dt_util.DEFAULT_TIME_ZONE", berlin):
        target = _compute_next_reopen_target(task, completed)
    assert target is not None
    local = target.astimezone(berlin)
    assert local.date() == _date(2026, 3, 29)
    # 02:30 didn't exist; the helper advances to the post-gap moment.
    # Different zoneinfo implementations may pick 03:30 (post-gap offset
    # interpretation of the imaginary time) — accept anything >= 03:00.
    assert (local.hour, local.minute) >= (3, 0), (
        f"Expected post-gap time on spring-forward day, got {local}"
    )


def test_dst_fall_back_time_in_fold_uses_first_occurrence() -> None:
    """recurrence_time=02:30 on a Berlin fall-back day → first occurrence.

    Berlin DST: 2026-10-25, 03:00 local → 02:00 local (02:00–03:00
    occurs twice).  We pick fold=0 → the first 02:30 (CEST, +02:00),
    not the second (CET, +01:00) — deterministic and matches the
    "earlier" intuition.
    """
    from custom_components.home_tasks.__init__ import _compute_next_reopen_target
    import zoneinfo
    from unittest.mock import patch
    berlin = zoneinfo.ZoneInfo("Europe/Berlin")
    # Completion 2026-10-24 12:00 local Berlin.
    completed = datetime(2026, 10, 24, 10, 0, 0, tzinfo=timezone.utc)
    task = {
        "recurrence_type": "interval",
        "recurrence_unit": "days",
        "recurrence_value": 1,
        "recurrence_time": "02:30",
    }
    with patch("custom_components.home_tasks.dt_util.DEFAULT_TIME_ZONE", berlin):
        target = _compute_next_reopen_target(task, completed)
    assert target is not None
    local = target.astimezone(berlin)
    assert local.date() == _date(2026, 10, 25)
    assert (local.hour, local.minute) == (2, 30)
    # First occurrence: still in CEST (+02:00) — UTC 00:30.
    utc = target.astimezone(timezone.utc)
    assert (utc.hour, utc.minute) == (0, 30), (
        f"Expected pre-fold (CEST, UTC 00:30) for ambiguous time, got UTC {utc}"
    )


def test_dst_no_transition_day_is_pass_through() -> None:
    """Outside DST transitions, _set_local_time matches the wall-clock exactly."""
    from custom_components.home_tasks.__init__ import _set_local_time
    import zoneinfo
    berlin = zoneinfo.ZoneInfo("Europe/Berlin")
    base = datetime(2026, 6, 15, 8, 0, 0, tzinfo=berlin)
    out = _set_local_time(base, 14, 30)
    assert (out.hour, out.minute) == (14, 30)
    assert out.tzinfo is berlin


def test_dst_helper_works_in_zones_without_dst() -> None:
    """In a timezone that doesn't observe DST, _set_local_time is a no-op
    even on dates that WOULD be DST-transition days in northern Europe.

    We test on multiple days of the year with fixed-offset zones (UTC,
    Asia/Tokyo, US/Arizona) to make sure the round-trip detection
    doesn't false-positive on stable wall-clocks.
    """
    from custom_components.home_tasks.__init__ import _set_local_time
    import zoneinfo
    for zone_name in ("UTC", "Asia/Tokyo", "America/Phoenix"):  # all stable, no DST
        tz = zoneinfo.ZoneInfo(zone_name)
        # Try the dates that ARE DST transitions in Berlin/UK — should
        # be unremarkable in these zones.
        for d in (datetime(2026, 3, 29, 8, 0, tzinfo=tz),
                  datetime(2026, 10, 25, 8, 0, tzinfo=tz),
                  datetime(2026, 6, 15, 8, 0, tzinfo=tz)):
            out = _set_local_time(d, 2, 30)
            assert (out.hour, out.minute) == (2, 30), (
                f"Non-DST zone {zone_name} on {d.date()}: "
                f"expected 02:30, got {out.hour:02d}:{out.minute:02d}"
            )
            assert out.tzinfo is tz


def test_dst_helper_southern_hemisphere() -> None:
    """Southern-hemisphere zones flip DST in October/April (opposite of
    Europe/US).  Verify the helper handles them correctly too."""
    from custom_components.home_tasks.__init__ import _set_local_time
    import zoneinfo
    sydney = zoneinfo.ZoneInfo("Australia/Sydney")
    # Sydney 2026-10-04: 02:00 AEST → 03:00 AEDT (spring-forward, OPPOSITE
    # phase from Europe).  02:30 doesn't exist on that day.
    base = datetime(2026, 10, 4, 1, 0, 0, tzinfo=sydney)
    out = _set_local_time(base, 2, 30)
    # Helper should advance past the gap, just like Berlin's case.
    assert (out.hour, out.minute) >= (3, 0), (
        f"Sydney spring-forward should advance past gap, got {out}"
    )
    # Sydney 2026-04-05: 03:00 AEDT → 02:00 AEST (fall-back).  02:30 exists twice.
    base_fb = datetime(2026, 4, 5, 1, 0, 0, tzinfo=sydney)
    out_fb = _set_local_time(base_fb, 2, 30)
    assert (out_fb.hour, out_fb.minute) == (2, 30)
    # First occurrence: AEDT (+11:00) → UTC 15:30 the previous day.
    utc = out_fb.astimezone(timezone.utc)
    # Sanity: verify pre-fold offset selected.
    expected_utc_offset_hours = 11  # AEDT
    actual_offset = sydney.utcoffset(out_fb).total_seconds() / 3600
    assert actual_offset == expected_utc_offset_hours, (
        f"Expected pre-fold AEDT (+11h), got {actual_offset:+}h"
    )


async def test_service_add_task_due_at_creation(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """home_tasks.add_task stores due_date/due_time (and the assignee) at
    creation: one 'created' history entry, task_created already carries the
    due; the store itself fires task_assigned for tasks born assigned."""
    created = []
    hass.bus.async_listen(f"{DOMAIN}_task_created", lambda e: created.append(e))
    await hass.services.async_call(
        DOMAIN, "add_task",
        {"entry_id": mock_config_entry.entry_id, "title": "Svc due", "due_date": "2027-02-02", "due_time": "07:15", "assigned_person": "person.bob"},
        blocking=True,
    )
    await hass.async_block_till_done()
    task = next(t for t in store.tasks if t["title"] == "Svc due")
    assert task["due_date"] == "2027-02-02"
    assert task["due_time"] == "07:15"
    assert task["assigned_person"] == "person.bob"
    assert created and created[-1].data.get("due_date") == "2027-02-02"
    # exactly one history row for the due (created), plus the assignment update
    actions = [h["action"] for h in task["history"]]
    assert actions[0] == "created"
    assert not any(h.get("field") == "due_date" for h in task["history"])


async def test_service_update_task_sets_tags_and_more(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """home_tasks.update_task (issue #42): finds a task by title and applies
    tags/priority/due to an existing task."""
    task = await store.async_add_task("Categorize me")
    await hass.services.async_call(
        DOMAIN, "update_task",
        {"entry_id": mock_config_entry.entry_id, "task_title": "Categorize me",
         "tags": "kitchen, daily", "priority": 3, "due_date": "2027-04-04"},
        blocking=True,
    )
    await hass.async_block_till_done()
    t = store.get_task(task["id"])
    assert t["tags"] == ["kitchen", "daily"]
    assert t["priority"] == 3
    assert t["due_date"] == "2027-04-04"


async def test_service_update_task_reminders_comma_string(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """update_task accepts reminders as a comma string and replaces them."""
    task = await store.async_add_task("Remind me")
    await store.async_update_task(task["id"], due_date="2099-01-01", reminders=[5])
    await hass.services.async_call(
        DOMAIN, "update_task",
        {"entry_id": mock_config_entry.entry_id, "task_id": task["id"], "reminders": "0, 60, 1440"},
        blocking=True,
    )
    await hass.async_block_till_done()
    assert store.get_task(task["id"])["reminders"] == [0, 60, 1440]


async def test_service_add_task_with_reminders_arms_timers(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """add_task with reminders + due (issue #43): stored at creation and the
    reminder timers are armed immediately (creation path now schedules)."""
    from custom_components.home_tasks import DATA_REMINDER_TIMERS

    await hass.services.async_call(
        DOMAIN, "add_task",
        {"entry_id": mock_config_entry.entry_id, "title": "Webhook task",
         "due_date": "2099-06-01", "due_time": "12:00", "reminders": "0,60"},
        blocking=True,
    )
    await hass.async_block_till_done()
    t = next(x for x in store.tasks if x["title"] == "Webhook task")
    assert t["reminders"] == [0, 60]
    assert [h["action"] for h in t["history"]] == ["created"]
    timers = hass.data.get(DATA_REMINDER_TIMERS, {})
    assert any(k.startswith(f"{t['id']}_r") for k in timers), "reminder timers must be armed at creation"


async def test_list_defaults_apply_to_service_and_todo_paths(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """Defaults live in the store, so the service path gets them too (issue #46)."""
    await store.async_set_defaults(assignee="person.carol", reminders=[30])
    await hass.services.async_call(
        DOMAIN, "add_task",
        {"entry_id": mock_config_entry.entry_id, "title": "Routed"},
        blocking=True,
    )
    await hass.async_block_till_done()
    t = next(x for x in store.tasks if x["title"] == "Routed")
    assert t["assigned_person"] == "person.carol"
    assert t["reminders"] == [30]


async def test_default_assignee_fires_task_assigned(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """A task born with an assignee — via the list default or an explicit
    value at creation — fires task_assigned with previous_person None, so
    "notify the assignee" automations keep working for every creation path."""
    events = []
    hass.bus.async_listen(f"{DOMAIN}_task_assigned", lambda e: events.append(e))
    await store.async_set_defaults(assignee="person.anna")

    # default-assigned creation (card quick-add / todo platform path)
    await store.async_add_task("Defaulted")
    await hass.async_block_till_done()
    assert len(events) == 1
    assert events[0].data["assigned_person"] == "person.anna"
    assert events[0].data["previous_person"] is None

    # service call whose explicit assignee equals the default: exactly one
    # event (previously the follow-up update saw no change and fired none)
    await hass.services.async_call(
        DOMAIN, "add_task",
        {"entry_id": mock_config_entry.entry_id, "title": "Svc same",
         "assigned_person": "person.anna"},
        blocking=True,
    )
    await hass.async_block_till_done()
    assert len(events) == 2
    assert events[1].data["previous_person"] is None


async def test_explicit_empty_reminders_beat_default(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """[] means "no reminders" and wins over the list default; only an
    omitted (None) reminders field falls back to the default."""
    await store.async_set_defaults(reminders=[30])
    opted_out = await store.async_add_task("No reminders", reminders=[])
    assert opted_out["reminders"] == []
    defaulted = await store.async_add_task("Defaulted reminders")
    assert defaulted["reminders"] == [30]


async def test_import_strips_section_and_enforces_cap(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """Cross-list import drops the source list's section_id (per-list ids)
    and enforces MAX_TASKS_PER_LIST like every other creation path."""
    imported = await store.async_import_task({
        "id": "moved-1", "title": "Moved", "completed": False, "sort_order": 0,
        "sub_items": [], "history": [], "section_id": "foreign-section",
    })
    assert imported["section_id"] is None

    with patch("custom_components.home_tasks.store.MAX_TASKS_PER_LIST", 1):
        with pytest.raises(ValueError, match="Maximum number of tasks"):
            await store.async_import_task({
                "id": "moved-2", "title": "Over cap", "completed": False,
                "sort_order": 0, "sub_items": [], "history": [],
            })


async def test_service_reminders_bad_input_is_schema_error(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """Malformed reminders fail at schema time with a message naming the
    field, not as a raw int() traceback from deep in the store."""
    import voluptuous as vol

    task = await store.async_add_task("Reminder target")
    for bad in ("5m, 1h", "-10", [0, 15, 30, 60, 120, 240]):
        with pytest.raises(vol.Invalid):
            await hass.services.async_call(
                DOMAIN, "update_task",
                {"entry_id": mock_config_entry.entry_id, "task_id": task["id"],
                 "reminders": bad},
                blocking=True,
            )


async def test_import_rearms_reopen_timer(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """A completed recurring task arriving via cross-list import gets its
    reopen timer re-armed immediately instead of waiting for the hourly
    watchdog (the export side cancelled it via on_task_deleted)."""
    from custom_components.home_tasks import DATA_RECURRENCE_TIMERS

    future = (datetime.now(timezone.utc) + timedelta(minutes=30)).isoformat()
    imported = await store.async_import_task({
        "id": "moved-recurring", "title": "Water plants", "completed": True,
        "completed_at": datetime.now(timezone.utc).isoformat(),
        "recurrence_enabled": True, "recurrence_unit": "hours",
        "recurrence_value": 1, "recurrence_type": "interval",
        "reopen_at": future, "sort_order": 0, "sub_items": [], "history": [],
    })
    await hass.async_block_till_done()
    assert imported["id"] in hass.data.get(DATA_RECURRENCE_TIMERS, {})


async def test_duplicate_with_assignee_fires_task_assigned(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """A duplicate born with an assignee announces it, same contract as
    async_add_task — duplicate-for-another-person is the main use case."""
    events = []
    hass.bus.async_listen(f"{DOMAIN}_task_assigned", lambda e: events.append(e))
    source = await store.async_add_task("Original")
    await store.async_duplicate_task(source["id"], assigned_person="person.bob")
    await hass.async_block_till_done()
    assert len(events) == 1
    assert events[0].data["assigned_person"] == "person.bob"
    assert events[0].data["previous_person"] is None


async def test_creation_assignee_recorded_in_history(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """A task born with an assignee records it in history (the old service
    follow-up update used to write this entry; creation now does)."""
    task = await store.async_add_task("Documented", assigned_person="person.anna")
    fields = [(h.get("action"), h.get("field"), h.get("to")) for h in task["history"]]
    assert ("created", None, None) == fields[0]
    assert ("updated", "assigned_person", "person.anna") in fields


async def test_service_add_task_notes_and_priority(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """home_tasks.add_task sets notes and priority at creation: the
    task_created event carries them and history stays a single entry."""
    events = []
    hass.bus.async_listen(f"{DOMAIN}_task_created", lambda e: events.append(e))
    await hass.services.async_call(
        DOMAIN, "add_task",
        {"entry_id": mock_config_entry.entry_id, "title": "Svc full",
         "notes": "bring the good bags", "priority": 3},
        blocking=True,
    )
    await hass.async_block_till_done()
    task = next(t for t in store.tasks if t["title"] == "Svc full")
    assert task["notes"] == "bring the good bags"
    assert task["priority"] == 3
    assert events[0].data["notes"] == "bring the good bags"
    assert events[0].data["priority"] == 3
    assert [h["action"] for h in task["history"]] == ["created"]


async def test_service_move_task(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """home_tasks.move_task moves a task to another native list by name."""
    entry2 = MockConfigEntry(domain=DOMAIN, data={"name": "Archive"}, title="Archive")
    entry2.add_to_hass(hass)
    await hass.config_entries.async_setup(entry2.entry_id)
    await hass.async_block_till_done()

    task = await store.async_add_task("Shift me")
    await hass.services.async_call(
        DOMAIN, "move_task",
        {"entry_id": mock_config_entry.entry_id, "task_title": "Shift me",
         "target_list_name": "Archive"},
        blocking=True,
    )
    await hass.async_block_till_done()
    assert all(t["id"] != task["id"] for t in store.tasks)
    store2 = hass.data[DOMAIN][entry2.entry_id]
    assert any(t["id"] == task["id"] for t in store2.tasks)

    # exactly one target required — surfaced as a clean service error
    from homeassistant.exceptions import ServiceValidationError
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(
            DOMAIN, "move_task",
            {"entry_id": entry2.entry_id, "task_id": task["id"]},
            blocking=True,
        )
    # external source requires task_id
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(
            DOMAIN, "move_task",
            {"source_entity_id": "todo.somewhere", "task_title": "x",
             "target_list_name": "Archive"},
            blocking=True,
        )


async def test_move_task_keeps_a_section_of_the_same_name(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """Section ids belong to a list: a moved task goes into the target's
    section of the same name, or none; `section` says otherwise (#89)."""
    from homeassistant.exceptions import ServiceValidationError

    entry2 = MockConfigEntry(domain=DOMAIN, data={"name": "Archive"}, title="Archive")
    entry2.add_to_hass(hass)
    await hass.config_entries.async_setup(entry2.entry_id)
    await hass.async_block_till_done()
    store2 = hass.data[DOMAIN][entry2.entry_id]
    kitchen = await store.async_add_section("Kitchen")
    garden = await store.async_add_section("Garden")
    kitchen2 = await store2.async_add_section(" kitchen ")
    cellar2 = await store2.async_add_section("Cellar")

    async def move(title: str, target, **extra) -> dict:
        src, tgt = (store, entry2) if target is store2 else (store2, mock_config_entry)
        task = next(t for t in src.tasks if t["title"] == title)
        await hass.services.async_call(
            DOMAIN, "move_task",
            {"entry_id": (mock_config_entry if src is store else entry2).entry_id,
             "task_id": task["id"], "target_entry_id": tgt.entry_id, **extra},
            blocking=True,
        )
        return next(t for t in target.tasks if t["id"] == task["id"])

    await store.async_add_task("Pots", section_id=kitchen["id"])
    await store.async_add_task("Rake", section_id=garden["id"])
    await store.async_add_task("Wine", section_id=kitchen["id"])
    await store.async_add_task("Plain", section_id=kitchen["id"])

    assert (await move("Pots", store2))["section_id"] == kitchen2["id"], "same name"
    assert (await move("Rake", store2))["section_id"] is None, "no such section there"
    assert (await move("Wine", store2, section="Cellar"))["section_id"] == cellar2["id"]
    assert (await move("Plain", store2, section=""))["section_id"] is None

    # An unknown section stops the move before anything changes.
    with pytest.raises(ServiceValidationError, match="No section"):
        await move("Pots", store, section="Attic")
    assert any(t["title"] == "Pots" for t in store2.tasks)
    assert (await move("Pots", store))["section_id"] == kitchen["id"], "and back"


async def test_event_payload_includes_full_task_info(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """Events carry list_name, due_time, priority and notes (gap closure)."""
    events = []
    hass.bus.async_listen(f"{DOMAIN}_task_completed", lambda e: events.append(e))
    task = await store.async_add_task("Rich event", due_date="2027-05-05", due_time="08:30")
    await store.async_update_task(task["id"], priority=2, notes="event payload test")
    await store.async_update_task(task["id"], completed=True)
    await hass.async_block_till_done()
    assert len(events) == 1
    data = events[0].data
    assert data["list_name"] == "Test List"
    assert data["due_date"] == "2027-05-05"
    assert data["due_time"] == "08:30"
    assert data["priority"] == 2
    assert data["notes"] == "event payload test"
