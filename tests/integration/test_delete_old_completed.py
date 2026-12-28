"""Deleting completed tasks after a number of days."""
from datetime import datetime, timedelta, timezone

import pytest

pytestmark = pytest.mark.integration


def _task(tid, days_ago=None, **over):
    done = None
    if days_ago is not None:
        done = (datetime.now(timezone.utc) - timedelta(days=days_ago)).isoformat()
    return {"id": tid, "title": tid, "sort_order": 0, "completed": days_ago is not None,
            "completed_at": done, **over}


def _fill(store):
    store._data["tasks"] = [
        _task("open"), _task("recent", 13), _task("old", 15),
        _task("recurring", 30, recurrence_enabled=True),
        _task("unknown-age", completed=True),
    ]


async def test_off_by_default(hass, store):
    _fill(store)
    assert await store.async_delete_old_completed_tasks() == []
    assert len(store.tasks) == 5


async def test_deletes_only_old_one_off_tasks(hass, store):
    _fill(store)
    await store.async_set_settings(delete_completed=True)
    assert store.get_settings()["delete_completed_days"] == 14
    assert await store.async_delete_old_completed_tasks() == ["old"]
    assert [t["id"] for t in store.tasks] == ["open", "recent", "recurring", "unknown-age"]
