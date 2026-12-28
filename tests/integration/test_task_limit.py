"""The per-list task limit."""
import pytest

from custom_components.home_tasks.store import ListFullError

pytestmark = pytest.mark.integration


async def test_default_limit_is_500(hass, store):
    assert store.max_tasks == 500


@pytest.mark.parametrize(("asked", "kept"), [(100, 500), (750, 750), (5000, 1000)])
async def test_limit_stays_within_bounds(hass, store, asked, kept):
    await store.async_set_settings(max_tasks=asked)
    assert store.max_tasks == kept


async def test_full_list_says_so_and_a_higher_limit_makes_room(hass, store):
    store._data["tasks"] = [{"id": str(i), "title": f"T{i}", "sort_order": i, "completed": False} for i in range(500)]
    with pytest.raises(ListFullError, match="500"):
        await store.async_add_task("One too many")
    await store.async_set_settings(max_tasks=600)
    await store.async_add_task("Fits now")
    assert len(store.tasks) == 501
