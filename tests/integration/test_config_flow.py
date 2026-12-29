"""Tests for the Home Tasks config flow."""
from __future__ import annotations

import pytest
from homeassistant import config_entries
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry

DOMAIN = "home_tasks"

pytestmark = pytest.mark.integration


async def test_user_step_shows_menu(hass: HomeAssistant) -> None:
    """Initial user step shows the native/external menu."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] == FlowResultType.MENU
    assert "native" in result["menu_options"]
    assert "external" in result["menu_options"]


async def test_native_list_creation_success(hass: HomeAssistant) -> None:
    """Creating a native list produces a CREATE_ENTRY result."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result2 = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"next_step_id": "native"}
    )
    assert result2["type"] == FlowResultType.FORM
    assert result2["step_id"] == "native"

    result3 = await hass.config_entries.flow.async_configure(
        result2["flow_id"], {"name": "My Tasks"}
    )
    await hass.async_block_till_done()
    assert result3["type"] == FlowResultType.CREATE_ENTRY
    assert result3["title"] == "My Tasks"
    assert result3["data"]["name"] == "My Tasks"


async def test_native_duplicate_name_rejected(hass: HomeAssistant) -> None:
    """A second list with the same name is rejected with duplicate_name error."""
    entry = MockConfigEntry(domain=DOMAIN, data={"name": "My Tasks"}, title="My Tasks")
    entry.add_to_hass(hass)

    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result2 = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"next_step_id": "native"}
    )
    result3 = await hass.config_entries.flow.async_configure(
        result2["flow_id"], {"name": "My Tasks"}
    )
    assert result3["type"] == FlowResultType.FORM
    assert result3["errors"].get("name") == "duplicate_name"


async def test_native_duplicate_name_case_insensitive(hass: HomeAssistant) -> None:
    """Duplicate name check is case-insensitive."""
    entry = MockConfigEntry(domain=DOMAIN, data={"name": "My Tasks"}, title="My Tasks")
    entry.add_to_hass(hass)

    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result2 = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"next_step_id": "native"}
    )
    result3 = await hass.config_entries.flow.async_configure(
        result2["flow_id"], {"name": "MY TASKS"}
    )
    assert result3["type"] == FlowResultType.FORM
    assert result3["errors"].get("name") == "duplicate_name"


async def test_native_empty_name_rejected(hass: HomeAssistant) -> None:
    """Empty list name is rejected with empty_name error."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result2 = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"next_step_id": "native"}
    )
    result3 = await hass.config_entries.flow.async_configure(
        result2["flow_id"], {"name": "   "}
    )
    assert result3["type"] == FlowResultType.FORM
    assert result3["errors"].get("name") == "empty_name"


async def test_external_aborts_when_no_todo_entities(hass: HomeAssistant) -> None:
    """External flow aborts immediately when no external todo entities exist."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result2 = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"next_step_id": "external"}
    )
    assert result2["type"] == FlowResultType.ABORT
    assert result2["reason"] == "no_external_entities"


async def test_native_name_too_long_rejected(hass: HomeAssistant) -> None:
    """A name exceeding MAX_LIST_NAME_LENGTH is rejected with name_too_long error."""
    from custom_components.home_tasks.const import MAX_LIST_NAME_LENGTH
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result2 = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"next_step_id": "native"}
    )
    result3 = await hass.config_entries.flow.async_configure(
        result2["flow_id"], {"name": "x" * (MAX_LIST_NAME_LENGTH + 1)}
    )
    assert result3["type"] == FlowResultType.FORM
    assert result3["errors"].get("name") == "name_too_long"


async def test_external_flow_shows_form_when_entities_available(hass: HomeAssistant) -> None:
    """External flow shows a form when there is at least one external todo entity."""
    from homeassistant.helpers import entity_registry as er

    reg = er.async_get(hass)
    # Register a fake todo entity that is NOT owned by home_tasks
    reg.async_get_or_create(
        "todo",
        "google_tasks",
        "test_list_unique_id",
        original_name="Google Tasks",
    )

    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result2 = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"next_step_id": "external"}
    )
    assert result2["type"] == FlowResultType.FORM
    assert result2["step_id"] == "external"


async def test_external_flow_creates_entry(hass: HomeAssistant) -> None:
    """Submitting the external form creates a config entry."""
    from homeassistant.helpers import entity_registry as er

    reg = er.async_get(hass)
    ext_entry = reg.async_get_or_create(
        "todo",
        "google_tasks",
        "ext_unique_2",
        original_name="My Google List",
    )
    entity_id = ext_entry.entity_id

    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result2 = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"next_step_id": "external"}
    )
    result3 = await hass.config_entries.flow.async_configure(
        result2["flow_id"], {"entity_id": entity_id}
    )
    await hass.async_block_till_done()
    assert result3["type"] == FlowResultType.CREATE_ENTRY
    assert result3["data"]["entity_id"] == entity_id
    assert result3["data"]["type"] == "external"


# ---------------------------------------------------------------------------
# External flow validation edge cases (tests 45–46)
# ---------------------------------------------------------------------------


async def test_config_flow_external_already_linked(hass: HomeAssistant) -> None:
    """Creating a second external entry for the same entity returns already_linked error.

    Simulates a race: the form is shown when two entities are available,
    then one is linked (via config entry) before the user submits that entity.
    The second entity keeps the dropdown non-empty so the form re-renders
    with the already_linked error instead of aborting.
    """
    from homeassistant.helpers import entity_registry as er

    reg = er.async_get(hass)
    reg.async_get_or_create(
        "todo", "google_tasks", "already_linked_uid",
        suggested_object_id="linked_list",
        original_name="Linked List",
    )
    reg.async_get_or_create(
        "todo", "google_tasks", "other_uid",
        suggested_object_id="other_list",
        original_name="Other List",
    )
    entity_id = "todo.linked_list"

    # Start the flow — both entities available in dropdown
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result2 = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"next_step_id": "external"}
    )
    assert result2["type"] == FlowResultType.FORM
    assert result2["step_id"] == "external"

    # Simulate race: another entry links this entity before user submits
    race_entry = MockConfigEntry(
        domain=DOMAIN,
        data={"type": "external", "entity_id": entity_id, "name": "Linked List"},
        title="Linked List (External)",
    )
    race_entry.add_to_hass(hass)

    # Submit — the already_linked check catches it; other_list keeps form alive
    result3 = await hass.config_entries.flow.async_configure(
        result2["flow_id"], {"entity_id": entity_id}
    )
    assert result3["type"] == FlowResultType.FORM
    assert result3["errors"].get("entity_id") == "already_linked"


async def test_config_flow_external_empty_entity(hass: HomeAssistant) -> None:
    """Submitting an empty entity_id in the external step is rejected by schema validation."""
    from homeassistant.helpers import entity_registry as er
    from homeassistant.data_entry_flow import InvalidData

    reg = er.async_get(hass)
    reg.async_get_or_create(
        "todo", "google_tasks", "empty_entity_uid", original_name="Some List",
    )

    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result2 = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"next_step_id": "external"}
    )
    # Empty string is not in the vol.In(options) schema, so submission raises
    with pytest.raises(InvalidData):
        await hass.config_entries.flow.async_configure(
            result2["flow_id"], {"entity_id": ""}
        )


# ---------------------------------------------------------------------------
# A list's settings dialog
# ---------------------------------------------------------------------------


def _fields(result) -> dict:
    return {str(key): key for key in result["data_schema"].schema}


async def test_a_list_has_a_settings_dialog(hass: HomeAssistant, mock_config_entry, store) -> None:
    """The list's own settings - the same the card editor writes."""
    assert mock_config_entry.supports_options is True
    task = await store.async_add_task("Dishes")
    await store.async_update_task(task["id"], tags=["kitchen"])
    await store.async_set_defaults(tag_catalog=["daily"])

    result = await hass.config_entries.options.async_init(mock_config_entry.entry_id)
    assert (result["type"], result["step_id"]) == (FlowResultType.FORM, "list")
    assert result["description_placeholders"]["name"] == "Test List"
    fields = _fields(result)
    assert set(fields) == {
        "todo_sort", "share_images", "tag_catalog", "delete_completed", "delete_completed_days",
        "recurrence_reopen_on_complete", "recurrence_reopen_lead",
    }
    assert fields["todo_sort"].default() == "manual"
    assert fields["share_images"].default() is True
    assert fields["tag_catalog"].description == {"suggested_value": ["daily"]}
    # The tags of the list's tasks are offered along.
    assert result["data_schema"].schema[fields["tag_catalog"]].config["options"] == ["daily", "kitchen"]
    assert fields["recurrence_reopen_lead"].default() == {"days": 0, "hours": 0, "minutes": 0}

    result = await hass.config_entries.options.async_configure(result["flow_id"], {
        "todo_sort": "due",
        "share_images": False,
        "tag_catalog": ["Daily", "#weekly"],
        "recurrence_reopen_on_complete": False,
        "recurrence_reopen_lead": {"days": 1, "hours": 2, "minutes": 30},
    })
    await hass.async_block_till_done()
    assert result["type"] == FlowResultType.CREATE_ENTRY
    # In the store, where the card reads them - not in the entry's options.
    assert mock_config_entry.options == {}
    assert store.get_settings()["todo_sort"] == "due"
    assert store.get_settings()["share_images"] is False
    defaults = store.get_defaults()
    assert defaults["tag_catalog"] == ["daily", "weekly"]
    assert defaults["recurrence_reopen_lead"] == 24 * 60 + 150
    assert defaults["recurrence_reopen_on_complete"] is False

    # Opened again, it shows what is set.
    result = await hass.config_entries.options.async_init(mock_config_entry.entry_id)
    fields = _fields(result)
    assert fields["todo_sort"].default() == "due"
    assert fields["recurrence_reopen_lead"].default() == {"days": 1, "hours": 2, "minutes": 30}


async def test_a_refused_list_setting_is_said(hass: HomeAssistant, mock_config_entry, store) -> None:
    result = await hass.config_entries.options.async_init(mock_config_entry.entry_id)
    result = await hass.config_entries.options.async_configure(result["flow_id"], {
        "todo_sort": "title",
        "share_images": True,
        "tag_catalog": ["x" * 500],
        "recurrence_reopen_on_complete": False,
        "recurrence_reopen_lead": {"days": 0, "hours": 0, "minutes": 0},
    })
    assert result["type"] == FlowResultType.FORM
    assert result["errors"] == {"base": "invalid_setting"}
    assert "maximum length" in result["description_placeholders"]["error"]
    # Nothing of it was written - the tags are checked before anything is.
    assert store.get_settings()["todo_sort"] == "manual"
    # What was entered stays, to be corrected.
    fields = _fields(result)
    assert fields["todo_sort"].default() == "title"
    assert fields["tag_catalog"].description == {"suggested_value": ["x" * 500]}


async def test_all_fixed_tags_can_be_taken_out(hass: HomeAssistant, mock_config_entry, store) -> None:
    """An emptied choice may be left out of the answer: that means none."""
    await store.async_set_defaults(tag_catalog=["daily", "weekly"])
    result = await hass.config_entries.options.async_init(mock_config_entry.entry_id)
    result = await hass.config_entries.options.async_configure(result["flow_id"], {
        "todo_sort": "manual", "share_images": True, "recurrence_reopen_on_complete": False,
        "recurrence_reopen_lead": {"days": 0, "hours": 0, "minutes": 0},
    })
    assert result["type"] == FlowResultType.CREATE_ENTRY
    assert store.get_defaults()["tag_catalog"] == []


async def test_no_reopen_lead_while_tasks_reopen_right_away(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """As in the card: the lead has nothing to do then, and is kept as it is."""
    await store.async_set_defaults(recurrence_reopen_lead=90, recurrence_reopen_on_complete=True)
    result = await hass.config_entries.options.async_init(mock_config_entry.entry_id)
    assert "recurrence_reopen_lead" not in _fields(result)
    result = await hass.config_entries.options.async_configure(result["flow_id"], {
        "todo_sort": "manual", "share_images": True, "recurrence_reopen_on_complete": True,
    })
    assert result["type"] == FlowResultType.CREATE_ENTRY
    assert store.get_defaults()["recurrence_reopen_lead"] == 90


async def test_a_saved_dialog_tells_the_lists_entities(
    hass: HomeAssistant, mock_config_entry, store
) -> None:
    """Share images is shown by no entity, so the store saves it quietly;
    after the dialog the list's sensor updates all the same."""
    heard = []
    store.async_add_listener(lambda: heard.append(True))
    result = await hass.config_entries.options.async_init(mock_config_entry.entry_id)
    await hass.config_entries.options.async_configure(result["flow_id"], {
        "todo_sort": "manual", "share_images": False, "recurrence_reopen_on_complete": False,
        "recurrence_reopen_lead": {"days": 0, "hours": 0, "minutes": 0},
    })
    assert heard


async def test_a_linked_lists_settings(hass: HomeAssistant, patch_add_extra_js_url) -> None:
    """A linked list's entity order belongs to its integration, and the
    reopen lead is native only."""
    from tests.integration.linked_list_helpers import overlay, setup_linked_list

    linked, _adapter = await setup_linked_list(hass)
    result = await hass.config_entries.options.async_init(linked.entry_id)
    assert result["step_id"] == "list"
    assert set(_fields(result)) == {"share_images", "tag_catalog", "recurrence_reopen_on_complete"}
    result = await hass.config_entries.options.async_configure(result["flow_id"], {
        "share_images": False, "tag_catalog": ["errand"], "recurrence_reopen_on_complete": True,
    })
    assert result["type"] == FlowResultType.CREATE_ENTRY
    store = overlay(hass, linked)
    assert store.get_settings()["share_images"] is False
    assert store.get_defaults()["tag_catalog"] == ["errand"]
    assert store.get_defaults()["recurrence_reopen_on_complete"] is True


async def test_a_list_that_is_not_loaded_has_nothing_to_show(hass: HomeAssistant) -> None:
    entry = MockConfigEntry(domain=DOMAIN, data={"name": "Asleep"}, title="Asleep")
    entry.add_to_hass(hass)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    assert (result["type"], result["reason"]) == (FlowResultType.ABORT, "list_not_loaded")
