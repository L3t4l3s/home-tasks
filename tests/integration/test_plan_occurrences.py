"""Coming rounds of recurring tasks on a day plan (RECURRING_PLAN_SPEC.md §3, §5).

With the plan setting "show_occurrences" a recurring task is on every day its
coming rounds fall on, without being planned: a forecast, worked out as the
recurrence does on completion. Only its first open row acts on the task.
"""
from __future__ import annotations

from datetime import date

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.home_tasks.plan import coming_rounds, plan_store
from tests.integration.test_plan import (
    FRI, MON, NEXT_MON, NEXT_TUE, SAT, THU, TUE, WED, WEEK, _add_plan, _at, _call, _days, _task,
    _today, titles,
)

pytestmark = pytest.mark.integration

ALL_DAYS = frozenset(range(7))
MON_FRI = frozenset(range(5))


def _d(iso: str) -> date:
    return date.fromisoformat(iso)


def _every(unit: str, value: int = 1, **fields) -> dict:
    return {
        "id": "t", "recurrence_enabled": True, "recurrence_type": "interval",
        "recurrence_unit": unit, "recurrence_value": value, **fields,
    }


@pytest.fixture
async def monday(freezer):
    freezer.move_to(_at(MON))


@pytest.fixture
async def plan(hass: HomeAssistant, mock_config_entry, store, monday) -> MockConfigEntry:
    return await _add_plan(hass, show_occurrences=True)


async def _daily(store, title: str = "Cat litter", **fields) -> str:
    task_id = await _task(store, title, **fields)
    await store.async_update_task(task_id, recurrence_enabled=True, recurrence_unit="days", recurrence_value=1)
    return task_id


def _rows(days: list[dict]) -> dict[str, list[tuple[str, str, bool]]]:
    """Per day: (title, kind, preview) of every row."""
    return {
        day["date"]: [(row["title"], row["kind"], row["preview"]) for row in day["items"]]
        for day in days
    }


# --- the forecast ---------------------------------------------------------


@pytest.mark.parametrize(("task", "workdays", "last", "expected"), [
    pytest.param(_every("days", due_date=MON), ALL_DAYS, THU, [TUE, WED, THU], id="daily"),
    pytest.param(_every("days", 2, due_date=MON), ALL_DAYS, NEXT_MON, [WED, FRI, "2026-11-22"], id="every-2-days"),
    pytest.param(_every("days", due_date=MON), MON_FRI, NEXT_MON, [TUE, WED, THU, FRI, NEXT_MON], id="days-off-left-out"),
    # Sunday's round is left out, but the series counts on from it.
    pytest.param(_every("days", 2, due_date=MON), MON_FRI, NEXT_TUE, [WED, FRI, NEXT_TUE], id="counts-on-over-days-off"),
    pytest.param(_every("weeks", recurrence_weekdays=[0, 3], due_date=MON), ALL_DAYS, NEXT_MON, [THU, NEXT_MON], id="weekdays"),
    pytest.param(_every("months", recurrence_month_pattern="nth_weekday", recurrence_weekdays=[0], due_date=MON),
                 ALL_DAYS, NEXT_MON, [], id="monthly-none-within"),
    pytest.param(_every("days", due_date=MON, recurrence_end_type="date", recurrence_end_date=WED),
                 ALL_DAYS, NEXT_MON, [TUE, WED], id="end-date"),
    # The current round is one of the three left.
    pytest.param(_every("days", due_date=MON, recurrence_end_type="count", recurrence_remaining_count=3),
                 ALL_DAYS, NEXT_MON, [TUE, WED], id="count"),
    pytest.param(_every("hours", 8, due_date=MON, due_time="09:00"), ALL_DAYS, WED, [TUE, WED], id="hours-one-row-a-day"),
    # From due date, overdue: done today, the next round is today again, then tomorrow.
    pytest.param(_every("days", due_date="2026-11-10", recurrence_anchor="due"), ALL_DAYS, WED, [TUE, WED], id="due-anchored-overdue"),
])
async def test_coming_rounds(hass: HomeAssistant, task, workdays, last, expected) -> None:
    assert coming_rounds(task, _d(MON), _d(last), workdays) == [_d(day) for day in expected]


async def test_from_completion_counts_from_the_day_it_is_done(hass: HomeAssistant) -> None:
    """Every 3 days, due Monday but done only on Wednesday: Saturday next."""
    task = _every("days", 3, due_date=MON)
    assert coming_rounds(task, _d(WED), _d(NEXT_TUE), ALL_DAYS) == [_d(SAT), _d(NEXT_TUE)]


# --- on the plan ------------------------------------------------------------


async def test_off_by_default(hass: HomeAssistant, mock_config_entry, store, monday) -> None:
    await _add_plan(hass)
    await _daily(store, due_date=MON)
    assert [titles(day) for day in await _days(hass, days=3)] == [["Cat litter"], [], []]


async def test_a_daily_task_is_on_every_day(hass: HomeAssistant, plan, store) -> None:
    await _daily(store, due_date=MON)
    assert _rows(await _days(hass, days=4)) == {
        MON: [("Cat litter", "due", False)],
        TUE: [("Cat litter", "occurrence", True)],
        WED: [("Cat litter", "occurrence", True)],
        THU: [("Cat litter", "occurrence", True)],
    }


async def test_it_needs_due_tasks_shown(hass: HomeAssistant, mock_config_entry, store, monday) -> None:
    await _add_plan(hass, show_occurrences=True, include_due=False)
    await _daily(store, due_date=MON)
    assert [titles(day) for day in await _days(hass, days=3)] == [[], [], []]


async def test_days_off_are_left_out(hass: HomeAssistant, mock_config_entry, store, monday) -> None:
    await _add_plan(hass, show_occurrences=True, workdays=WEEK)
    await _daily(store, due_date=MON)
    days = await _days(hass, days=6)
    assert [day["date"] for day in days] == [MON, TUE, WED, THU, FRI, NEXT_MON]
    assert all(titles(day) == ["Cat litter"] for day in days)


async def test_one_off_tasks_are_not_forecast(hass: HomeAssistant, plan, store) -> None:
    await _task(store, "Once", due_date=MON)
    assert [titles(day) for day in await _days(hass, days=2)] == [["Once"], []]


async def test_without_a_due_date_its_round_is_today(
    hass: HomeAssistant, plan, store, mock_config_entry
) -> None:
    """Nothing puts it on a day but the setting: today's row is the one to
    tick, and ticking it keeps it there as done."""
    daily = await _daily(store)
    assert _rows(await _days(hass, days=2)) == {
        MON: [("Cat litter", "occurrence", False)],
        TUE: [("Cat litter", "occurrence", True)],
    }
    await _call(hass, "complete_task", entry_id=mock_config_entry.entry_id, task_id=daily)
    days = await _days(hass, days=2)
    assert [(row["title"], row["completed"]) for row in days[0]["items"]] == [("Cat litter", True)]
    assert _rows(days)[TUE] == [("Cat litter", "occurrence", True)]


async def test_done_today_it_is_on_the_coming_days(
    hass: HomeAssistant, plan, store, mock_config_entry
) -> None:
    daily = await _daily(store, due_date=MON)
    await _call(hass, "complete_task", entry_id=mock_config_entry.entry_id, task_id=daily)
    assert _rows(await _days(hass, days=3)) == {
        MON: [("Cat litter", "due", False)],
        TUE: [("Cat litter", "due", True)],
        WED: [("Cat litter", "occurrence", True)],
    }
    assert (await _today(hass))["items"][0]["completed"] is True


async def test_a_coming_round_can_be_taken_off_its_day(hass: HomeAssistant, plan, store) -> None:
    daily = await _daily(store, due_date=MON)
    await _call(hass, "unplan_task", task_id=daily, date=WED)
    assert [titles(day) for day in await _days(hass, days=4)] == [
        ["Cat litter"], ["Cat litter"], [], ["Cat litter"],
    ]
    skips = [i for i in plan_store(hass, plan.entry_id).days[WED]["items"] if i.get("skip")]
    assert len(skips) == 1

    # The current round's due row stays: moved, not removed.
    with pytest.raises(ServiceValidationError, match="through its due date"):
        await _call(hass, "unplan_task", task_id=daily, date=MON)
    # Without a date there is nothing it was put on.
    other = await _daily(store, "No due date")
    with pytest.raises(ServiceValidationError, match="coming rounds"):
        await _call(hass, "unplan_task", task_id=other)


async def test_a_coming_round_can_be_moved(hass: HomeAssistant, plan, store) -> None:
    # Ending on Wednesday: Thursday has no round of its own.
    daily = await _daily(store, due_date=MON)
    await store.async_update_task(daily, recurrence_end_type="date", recurrence_end_date=WED)
    await _call(hass, "plan_task", task_id=daily, date=THU, from_date=WED)
    assert _rows(await _days(hass, days=4)) == {
        MON: [("Cat litter", "due", False)],
        TUE: [("Cat litter", "occurrence", True)],
        WED: [],
        THU: [("Cat litter", "planned", True)],
    }


async def test_a_reorder_keeps_a_coming_round_where_it_was_put(hass: HomeAssistant, plan, store) -> None:
    daily = await _daily(store, due_date=MON)
    other = await _task(store, "Other")
    await _call(hass, "plan_task", task_id=other, date=TUE)
    # As the card sends a reorder: the day's rows as they stand, in the new order.
    await _call(hass, "set_day_plan", date=TUE, items=[other, daily])
    assert _rows(await _days(hass, days=2))[TUE] == [
        ("Other", "planned", False), ("Cat litter", "occurrence", True),
    ]
    # Stored as there by itself: it goes when the forecast moves.
    await store.async_update_task(daily, recurrence_value=2)
    assert _rows(await _days(hass, days=3)) == {
        MON: [("Cat litter", "due", False)],
        TUE: [("Other", "planned", False)],
        WED: [("Cat litter", "occurrence", True)],
    }


async def test_the_setting_is_read_on_the_next_look(hass: HomeAssistant, mock_config_entry, store, monday) -> None:
    plan = await _add_plan(hass)
    await _daily(store, due_date=MON)
    hass.config_entries.async_update_entry(plan, options={**plan.options, "show_occurrences": True})
    await hass.async_block_till_done()
    assert [titles(day) for day in await _days(hass, days=2)] == [["Cat litter"], ["Cat litter"]]


DOMAIN = "home_tasks"
