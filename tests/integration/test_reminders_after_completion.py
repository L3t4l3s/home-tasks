"""Issue #94: a task done before its due date must not fire its reminder."""
from __future__ import annotations

from datetime import date, timedelta

import pytest
from homeassistant.components.todo import TodoItemStatus
from homeassistant.core import HomeAssistant
from homeassistant.util.dt import utcnow
from pytest_homeassistant_custom_component.common import async_fire_time_changed

from tests.integration.linked_list_helpers import EXT_ENTITY, overlay, setup_linked_list

pytestmark = pytest.mark.integration

DOMAIN = "home_tasks"


async def _two_days_later(hass: HomeAssistant) -> None:
    """Past the reminder. The startup recovery (two minutes after setup)
    re-arms the timers first, as it does for real."""
    async_fire_time_changed(hass, utcnow() + timedelta(seconds=200))
    await hass.async_block_till_done()
    async_fire_time_changed(hass, utcnow() + timedelta(days=2))
    await hass.async_block_till_done()


def _reminders(hass: HomeAssistant) -> list:
    events: list = []
    hass.bus.async_listen(f"{DOMAIN}_task_reminder", events.append)
    return events


async def _linked_with_reminder(hass: HomeAssistant):
    linked, _adapter = await setup_linked_list(hass)
    tomorrow = (date.today() + timedelta(days=1)).isoformat()
    await overlay(hass, linked).async_set_overlay("uid-1", due_date=tomorrow, due_time="12:00", reminders=[60])
    await hass.async_block_till_done()
    return linked


async def test_a_linked_task_ticked_in_its_app_fires_no_reminder(hass: HomeAssistant, mock_config_entry) -> None:
    events = _reminders(hass)
    await _linked_with_reminder(hass)

    hass.data["todo"].get_entity.return_value.todo_items[0].status = TodoItemStatus.COMPLETED
    hass.states.async_set(EXT_ENTITY, "0")
    await hass.async_block_till_done()

    await _two_days_later(hass)
    assert [e.data["task_id"] for e in events] == []


async def test_a_linked_task_ticked_in_home_tasks_fires_no_reminder(hass: HomeAssistant, mock_config_entry) -> None:
    events = _reminders(hass)
    linked = await _linked_with_reminder(hass)

    await hass.services.async_call(
        DOMAIN, "complete_task", {"entry_id": linked.entry_id, "task_id": "uid-1"}, blocking=True,
    )
    hass.data["todo"].get_entity.return_value.todo_items[0].status = TodoItemStatus.COMPLETED
    await hass.async_block_till_done()

    await _two_days_later(hass)
    assert [e.data["task_id"] for e in events] == []


async def test_an_open_linked_task_still_fires_its_reminder(hass: HomeAssistant, mock_config_entry) -> None:
    """The control: left open, the reminder comes."""
    events = _reminders(hass)
    await _linked_with_reminder(hass)
    await _two_days_later(hass)
    assert [e.data["task_id"] for e in events] == ["uid-1"]
