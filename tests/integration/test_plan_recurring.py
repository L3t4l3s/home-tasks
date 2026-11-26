"""Recurring tasks on a day plan (RECURRING_PLAN_SPEC.md).

A recurring task can sit on several days, once per day. Its first open row
acts on the task; the rows after it are previews of later rounds. A task that
is done and waits for its next round can be planned from the day it opens
again, and shows on its next due day already.
"""
from __future__ import annotations

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from pytest_homeassistant_custom_component.common import MockConfigEntry

from tests.integration.test_plan import (
    MON, THU, TUE, WED, _add_plan, _at, _call, _days, _task, _today, titles,
)

pytestmark = pytest.mark.integration

DOMAIN = "home_tasks"


@pytest.fixture
async def monday(freezer):
    freezer.move_to(_at(MON))


@pytest.fixture
async def plan(hass: HomeAssistant, mock_config_entry, store, monday) -> MockConfigEntry:
    return await _add_plan(hass)


async def _daily(store, title: str = "Cat litter", **fields) -> str:
    task_id = await _task(store, title, **fields)
    await store.async_update_task(task_id, recurrence_enabled=True, recurrence_unit="days", recurrence_value=1)
    return task_id


def _by_day(days: list[dict]) -> dict[str, list[tuple[str, bool, bool]]]:
    """Per day: (title, completed, preview) of every row."""
    return {
        day["date"]: [(row["title"], row["completed"], row["preview"]) for row in day["items"]]
        for day in days
    }


async def test_an_open_recurring_task_can_be_planned_on_several_days(
    hass: HomeAssistant, plan, store
) -> None:
    """The feedback: a daily chore for each of the coming days. Planning it
    for another day adds it there; the first row acts, the others wait."""
    daily = await _daily(store)
    for day in (MON, TUE, WED):
        await _call(hass, "plan_task", task_id=daily, date=day)

    assert _by_day(await _days(hass, days=4)) == {
        MON: [("Cat litter", False, False)],
        TUE: [("Cat litter", False, True)],
        WED: [("Cat litter", False, True)],
        THU: [],
    }


async def test_a_one_off_task_still_moves(hass: HomeAssistant, plan, store) -> None:
    once = await _task(store, "Once")
    await _call(hass, "plan_task", task_id=once, date=MON)
    await _call(hass, "plan_task", task_id=once, date=TUE)
    assert [titles(day) for day in await _days(hass, days=2)] == [[], ["Once"]]


async def test_a_recurring_task_done_today_shows_on_its_next_day_and_can_be_planned_ahead(
    hass: HomeAssistant, plan, store, mock_config_entry
) -> None:
    """Done in the morning, it used to be gone from every day until it
    opened again: not in the search, and refused by plan_task."""
    daily = await _daily(store, due_date=MON)
    await _call(hass, "complete_task", entry_id=mock_config_entry.entry_id, task_id=daily)
    assert store.get_task(daily)["completed"] is True

    # Its next round is tomorrow's work already, shown as a preview.
    await _call(hass, "plan_task", task_id=daily, date=WED)
    days = _by_day(await _days(hass, days=3))
    assert days == {
        MON: [("Cat litter", True, False)],
        TUE: [("Cat litter", False, True)],
        WED: [("Cat litter", False, True)],
    }
    (tue_row,) = (await _days(hass, days=2))[1]["items"]
    assert tue_row["kind"] == "due"

    # Not before it opens again: today's round is done.
    with pytest.raises(ServiceValidationError, match="done until 2026-11-17"):
        await _call(hass, "plan_task", task_id=daily, date=MON)


async def test_the_next_round_becomes_the_one_to_tick(
    hass: HomeAssistant, plan, store, mock_config_entry, freezer
) -> None:
    daily = await _daily(store, due_date=MON)
    await _call(hass, "plan_task", task_id=daily, date=WED)
    await _call(hass, "complete_task", entry_id=mock_config_entry.entry_id, task_id=daily)

    freezer.move_to(_at(TUE))
    await store.async_reopen_task(daily, scheduled=True)   # what the recurrence timer does
    await hass.async_block_till_done()
    assert _by_day(await _days(hass, days=2)) == {
        TUE: [("Cat litter", False, False)],
        WED: [("Cat litter", False, True)],
    }


async def test_a_one_off_completed_task_still_cannot_be_planned(
    hass: HomeAssistant, plan, store, mock_config_entry
) -> None:
    once = await _task(store, "Once")
    await _call(hass, "complete_task", entry_id=mock_config_entry.entry_id, task_id=once)
    with pytest.raises(ServiceValidationError, match="is completed and can't be planned"):
        await _call(hass, "plan_task", task_id=once, date=TUE)


async def test_a_series_that_has_ended_is_a_task_like_any_other(
    hass: HomeAssistant, plan, store, mock_config_entry
) -> None:
    last = await _task(store, "Last round", due_date=MON)
    await store.async_update_task(
        last, recurrence_enabled=True, recurrence_unit="days", recurrence_value=1,
        recurrence_end_type="count", recurrence_max_count=1,
    )
    await _call(hass, "complete_task", entry_id=mock_config_entry.entry_id, task_id=last)
    with pytest.raises(ServiceValidationError, match="is completed and can't be planned"):
        await _call(hass, "plan_task", task_id=last, date=TUE)
    assert [titles(day) for day in await _days(hass, days=2)] == [["Last round"], []]


async def test_moving_a_row_moves_that_row_only(hass: HomeAssistant, plan, store) -> None:
    daily = await _daily(store)
    await _call(hass, "plan_task", task_id=daily, date=TUE)
    await _call(hass, "plan_task", task_id=daily, date=WED)
    await _call(hass, "plan_task", task_id=daily, date=THU, from_date=TUE)
    assert [titles(day) for day in await _days(hass, days=4)] == [[], [], ["Cat litter"], ["Cat litter"]]


async def test_moving_the_due_row_away_keeps_it_off_its_due_day(hass: HomeAssistant, plan, store) -> None:
    """A row there through its due date would come back by itself: the day
    remembers that it was moved away - until the task is put back on it."""
    daily = await _daily(store, due_date=MON)
    assert titles(await _today(hass)) == ["Cat litter"]

    await _call(hass, "plan_task", task_id=daily, date=TUE, from_date=MON)
    assert _by_day(await _days(hass, days=2)) == {MON: [], TUE: [("Cat litter", False, False)]}

    await _call(hass, "set_day_plan", date=MON, items=[daily])
    assert _by_day(await _days(hass, days=2)) == {
        MON: [("Cat litter", False, False)],
        TUE: [("Cat litter", False, True)],
    }


async def test_a_drag_moves_a_recurring_row_from_its_day_only(hass: HomeAssistant, plan, store) -> None:
    daily = await _daily(store)
    await _call(hass, "plan_task", task_id=daily, date=MON)
    await _call(hass, "plan_task", task_id=daily, date=TUE)
    # Named without the day it comes from (an assistant): added.
    await _call(hass, "set_day_plan", date=WED, items=[daily])
    assert [titles(day) for day in await _days(hass, days=3)] == [["Cat litter"]] * 3
    # Dragged from Tuesday: moved.
    await _call(hass, "set_day_plan", date=THU, items=[{"task_id": daily, "from_date": TUE}])
    assert [titles(day) for day in await _days(hass, days=4)] == [
        ["Cat litter"], [], ["Cat litter"], ["Cat litter"],
    ]


async def test_unplan_with_a_date_takes_one_day_off(hass: HomeAssistant, plan, store) -> None:
    daily = await _daily(store, due_date=MON)
    await _call(hass, "plan_task", task_id=daily, date=TUE)
    await _call(hass, "plan_task", task_id=daily, date=WED)

    await _call(hass, "unplan_task", task_id=daily, date=WED)
    assert [titles(day) for day in await _days(hass, days=3)] == [["Cat litter"], ["Cat litter"], []]

    # The due row can be moved, not removed.
    with pytest.raises(ServiceValidationError, match="through its due date"):
        await _call(hass, "unplan_task", task_id=daily, date=MON)

    # Without a date: off every day it was put on; its due day keeps it.
    await _call(hass, "unplan_task", task_id=daily)
    assert [titles(day) for day in await _days(hass, days=2)] == [["Cat litter"], []]


async def test_a_planned_row_that_is_overdue_there_cannot_be_removed(
    hass: HomeAssistant, plan, store, freezer
) -> None:
    """Planned ahead for Tuesday and left undone on Monday: on Tuesday the
    planned row is the overdue round as well. Taking it off would take the
    open task off the plan - it can be moved, not removed (rule 7)."""
    daily = await _daily(store, due_date=MON)
    await _call(hass, "plan_task", task_id=daily, date=TUE)

    freezer.move_to(_at(TUE))
    (row,) = (await _today(hass))["items"]
    assert row["kind"] == "planned"
    with pytest.raises(ServiceValidationError, match="through its due date"):
        await _call(hass, "unplan_task", task_id=daily, date=TUE)
    assert titles(await _today(hass)) == ["Cat litter"]

    # Moved, it leaves the day.
    await _call(hass, "plan_task", task_id=daily, date=WED, from_date=TUE)
    assert [titles(day) for day in await _days(hass, days=2)] == [[], ["Cat litter"]]


async def test_a_skip_ends_with_the_recurrence(hass: HomeAssistant, plan, store) -> None:
    """A skip is about a round. Once the task no longer recurs, its due day
    shows it again when nothing else holds it."""
    daily = await _daily(store, due_date=WED)
    await _call(hass, "plan_task", task_id=daily, date=THU, from_date=WED)
    assert [titles(day) for day in await _days(hass, days=4)][2:] == [[], ["Cat litter"]]

    await store.async_update_task(daily, recurrence_enabled=False)
    await _call(hass, "unplan_task", task_id=daily)
    assert [titles(day) for day in await _days(hass, days=4)][2:] == [["Cat litter"], []]


async def test_untick_keeps_the_later_rounds(
    hass: HomeAssistant, plan, store, mock_config_entry
) -> None:
    from custom_components.home_tasks.plan import async_untick, plan_store

    daily = await _daily(store)
    await _call(hass, "plan_task", task_id=daily, date=MON)
    await _call(hass, "plan_task", task_id=daily, date=WED)
    await _call(hass, "complete_task", entry_id=mock_config_entry.entry_id, task_id=daily)
    await store.async_reopen_task(daily, scheduled=True)
    await hass.async_block_till_done()

    await async_untick(hass, plan, plan_store(hass, plan.entry_id), daily)
    assert _by_day(await _days(hass, days=3)) == {
        MON: [("Cat litter", False, False)],
        TUE: [],
        WED: [("Cat litter", False, True)],
    }


async def test_a_preview_on_today_is_not_open_work(
    hass: HomeAssistant, plan, store, mock_config_entry, freezer
) -> None:
    """Planned for today and done yesterday, and not open again yet (it
    opens in the evening): the sensor does not count it."""
    daily = await _daily(store, due_date=MON)
    await store.async_update_task(daily, recurrence_time="18:00")
    await _call(hass, "plan_task", task_id=daily, date=TUE)
    await _call(hass, "complete_task", entry_id=mock_config_entry.entry_id, task_id=daily)

    freezer.move_to(_at(TUE))
    await hass.async_block_till_done()
    (row,) = (await _today(hass))["items"]
    assert store.get_task(daily)["completed"] is True
    assert (row["completed"], row["preview"]) == (False, True)

    sensor = next(
        entity for entity in hass.data["sensor"].entities
        if entity.unique_id == f"{plan.entry_id}_plan_open_items"
    )
    sensor._day = None
    assert sensor.native_value == 0
    assert sensor.extra_state_attributes["total"] == 0
