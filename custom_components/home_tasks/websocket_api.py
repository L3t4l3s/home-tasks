"""WebSocket API for Home Tasks - extended features (sub-tasks, reorder, external)."""

import asyncio
import logging
import time

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import Context, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError, Unauthorized

from .image_library import async_get_image_library
from .image_queue import PLACEHOLDER_IMAGE_URLS, async_get_image_queue
from .const import DOMAIN, MAX_ASSIGNEES_PER_TASK, MAX_IMAGE_URL_LENGTH, MAX_REORDER_IDS, MAX_RECURRENCE_VALUE, MAX_REOPEN_LEAD_MINUTES, MAX_REMINDER_OFFSET_MINUTES, MAX_REMINDERS_PER_TASK, MAX_SUB_TASKS_PER_TASK, MAX_TAG_CATALOG, MAX_TAGS_PER_TASK, MAX_TASKS_PER_LIST, MAX_TITLE_LENGTH, PRIORITY_LEVELS, RECURRENCE_FIELDS, TODO_SORT_MODES, VALID_RECURRENCE_ANCHORS, VALID_RECURRENCE_UNITS
from .overlay_store import ExternalTaskOverlayStore, OVERLAY_FIELDS, _empty_overlay
from .store import (
    person_of_user,
    resolve_current_user,
    sync_assignee_fields,
    task_assignees,
    validate_assigned_person,
    validate_assigned_persons,
)
from .provider_adapters import ProviderAdapter, GenericAdapter, _get_external_todo_items
from .service_fields import resolve_section, section_id_by_name

_LOGGER = logging.getLogger(__name__)

_val_title = vol.All(str, vol.Length(min=1, max=MAX_TITLE_LENGTH))
_val_id = vol.All(str, vol.Length(min=1, max=40))
_val_entity_id = vol.All(str, vol.Length(min=1, max=255))
_val_task_uid = vol.All(str, vol.Length(min=1, max=255))
_val_date = vol.Any(vol.All(str, vol.Match(r"^\d{4}-\d{2}-\d{2}$")), None)
_val_reminders = vol.All(
    list,
    vol.Length(max=MAX_REMINDERS_PER_TASK),
    [vol.All(int, vol.Range(min=0, max=MAX_REMINDER_OFFSET_MINUTES))],
)
_val_time = vol.Any(vol.All(str, vol.Match(r"^\d{2}:\d{2}$")), None)
# Anniversary is "MM-DD" — month 01–12, day 01–31.  The deeper calendar
# check (e.g. rejecting 02-30) lives in store.py's validate_recurrence_anniversary;
# this regex just keeps obvious garbage out of the WS layer.
_val_anniversary = vol.Any(
    vol.All(str, vol.Match(r"^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$")),
    None,
)


@callback
def async_register_websocket_commands(hass: HomeAssistant) -> None:
    """Register WebSocket commands."""
    # Day plans
    from .plan_ws import async_register_plan_websocket_commands

    async_register_plan_websocket_commands(hass)
    # Native list commands
    websocket_api.async_register_command(hass, ws_get_lists)
    websocket_api.async_register_command(hass, ws_get_tasks)
    websocket_api.async_register_command(hass, ws_add_task)
    websocket_api.async_register_command(hass, ws_update_task)
    websocket_api.async_register_command(hass, ws_delete_task)
    websocket_api.async_register_command(hass, ws_delete_completed_tasks)
    websocket_api.async_register_command(hass, ws_duplicate_task)
    websocket_api.async_register_command(hass, ws_reorder_tasks)
    websocket_api.async_register_command(hass, ws_add_sub_task)
    websocket_api.async_register_command(hass, ws_update_sub_task)
    websocket_api.async_register_command(hass, ws_delete_sub_task)
    websocket_api.async_register_command(hass, ws_reorder_sub_tasks)
    websocket_api.async_register_command(hass, ws_move_task)
    websocket_api.async_register_command(hass, ws_move_task_cross)
    websocket_api.async_register_command(hass, ws_set_list_settings)
    websocket_api.async_register_command(hass, ws_get_image_queue)
    websocket_api.async_register_command(hass, ws_cancel_image_queue)
    websocket_api.async_register_command(hass, ws_sync_image_config)
    websocket_api.async_register_command(hass, ws_get_defaults)
    websocket_api.async_register_command(hass, ws_set_defaults)
    # External list commands
    websocket_api.async_register_command(hass, ws_get_external_lists)
    websocket_api.async_register_command(hass, ws_get_external_tasks)
    websocket_api.async_register_command(hass, ws_update_external_overlay)
    websocket_api.async_register_command(hass, ws_add_external_sub_task)
    websocket_api.async_register_command(hass, ws_update_external_sub_task)
    websocket_api.async_register_command(hass, ws_delete_external_sub_task)
    websocket_api.async_register_command(hass, ws_reorder_external_sub_tasks)
    websocket_api.async_register_command(hass, ws_delete_external_overlay)
    # Adapter-routed external commands
    websocket_api.async_register_command(hass, ws_create_external_task)
    websocket_api.async_register_command(hass, ws_update_external_task)
    websocket_api.async_register_command(hass, ws_duplicate_external_task)
    websocket_api.async_register_command(hass, ws_reorder_external_tasks)
    # Section commands (work for both native and external lists)
    websocket_api.async_register_command(hass, ws_get_sections)
    websocket_api.async_register_command(hass, ws_add_section)
    websocket_api.async_register_command(hass, ws_update_section)
    websocket_api.async_register_command(hass, ws_delete_section)
    websocket_api.async_register_command(hass, ws_reorder_sections)
    # Image generation
    websocket_api.async_register_command(hass, ws_generate_task_image)


# Which list a command is aimed at: a native list by config entry, or an
# external one by entity id. Same pair as the section commands use.
_TARGET = {
    vol.Exclusive("list_id", "target"): _val_id,
    vol.Exclusive("entity_id", "target"): _val_entity_id,
}

DEFAULT_FIELDS = (
    "assignee", "assignees", "reminders", "tags", "priority", "section_id", "tag_catalog",
    "recurrence_reopen_on_complete",
)


def _get_target_store(hass, msg):
    """Return the store that holds this target's own data (native or overlay)."""
    if "list_id" in msg:
        return _get_store(hass, msg["list_id"])
    if "entity_id" in msg:
        return _get_overlay_store(hass, msg["entity_id"])
    raise ValueError("Either list_id or entity_id is required")


def _get_store(hass, entry_id):
    """Get native HomeTasksStore for a config entry."""
    from .store import HomeTasksStore

    stores = hass.data.get(DOMAIN, {})
    store = stores.get(entry_id)
    if store is None:
        raise ValueError("List not found")
    if not isinstance(store, HomeTasksStore):
        raise ValueError("This command is not supported for external lists")
    return store


def _handle_error(connection, msg_id, err):
    """Send error without leaking internals."""
    if isinstance(err, ValueError):
        connection.send_error(msg_id, "invalid_request", str(err))
    elif isinstance(err, Unauthorized):
        connection.send_error(msg_id, websocket_api.ERR_UNAUTHORIZED, str(err) or "Unauthorized")
    elif isinstance(err, HomeAssistantError):
        # What a provider's integration says went wrong ("the server refused
        # the item") is written for the user; hiding it helps nobody.
        _LOGGER.warning("home_tasks: %s", err)
        connection.send_error(msg_id, websocket_api.ERR_HOME_ASSISTANT_ERROR, str(err) or type(err).__name__)
    else:
        _LOGGER.exception("Unexpected error in home_tasks")
        connection.send_error(msg_id, "unknown_error", "An internal error occurred")


# --- List overview (returns config entries as lists) ---


@websocket_api.websocket_command({vol.Required("type"): "home_tasks/get_lists"})
@websocket_api.async_response
async def ws_get_lists(hass, connection, msg):
    """Get all lists (native config entries only)."""
    try:
        from .store import HomeTasksStore
        from homeassistant.helpers import entity_registry as er

        stores = hass.data.get(DOMAIN, {})
        entries = hass.config_entries.async_entries(DOMAIN)
        entity_reg = er.async_get(hass)
        lists = []
        for entry in entries:
            if entry.data.get("type") in ("external", "plan"):
                # external lists are handled by ws_get_external_lists; a
                # plan is a view across lists, not a list
                continue
            store = stores.get(entry.entry_id)
            # Resolve the sensor entity ID so the frontend can subscribe to
            # state-changed events for real-time cross-device updates.
            sensor_unique_id = f"{entry.entry_id}_open_tasks"
            sensor_entity_id = entity_reg.async_get_entity_id("sensor", DOMAIN, sensor_unique_id)
            lists.append({
                "id": entry.entry_id,
                "name": entry.data.get("name", entry.title),
                "task_count": len(store.tasks) if store and isinstance(store, HomeTasksStore) else 0,
                "sensor_entity_id": sensor_entity_id,
                **(
                    store.get_settings()
                    if store and isinstance(store, HomeTasksStore)
                    else {"share_images": True, "auto_generate_images": False}
                ),
            })
        connection.send_result(msg["id"], {"lists": lists})
    except Exception as err:
        _handle_error(connection, msg["id"], err)


# --- Task commands (list_id = entry_id) ---


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/get_tasks",
        vol.Required("list_id"): _val_id,
    }
)
@websocket_api.async_response
async def ws_get_tasks(hass, connection, msg):
    """Get all tasks for a list."""
    try:
        store = _get_store(hass, msg["list_id"])
        defaults = store.get_defaults()
        connection.send_result(msg["id"], {
            "tasks": store.tasks, "sections": store.sections,
            "tag_catalog": defaults["tag_catalog"],
            # The lead a task takes over when its recurrence is switched on (issue #77).
            "reopen_lead": defaults["recurrence_reopen_lead"],
            # Recurring tasks reopen the moment they are ticked off: the card
            # has no reopen lead to offer then.
            "reopen_on_complete": defaults["recurrence_reopen_on_complete"],
        })
    except Exception as err:
        _handle_error(connection, msg["id"], err)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/add_task",
        vol.Required("list_id"): _val_id,
        vol.Required("title"): _val_title,
        vol.Optional("assigned_person"): vol.Any(str, None),
        vol.Optional("assigned_persons"): vol.All(list, vol.Length(max=MAX_ASSIGNEES_PER_TASK), [str]),
        vol.Optional("due_date"): _val_date,
        vol.Optional("due_time"): _val_time,
        vol.Optional("reminders"): _val_reminders,
        vol.Optional("tags"): vol.All(list, vol.Length(max=MAX_TAGS_PER_TASK)),
        vol.Optional("priority"): vol.Any(vol.In(list(PRIORITY_LEVELS)), None),
        vol.Optional("section_id"): vol.Any(_val_id, None),
        vol.Optional("notes"): vol.All(str, vol.Length(max=5000)),
    }
)
@websocket_api.async_response
async def ws_add_task(hass, connection, msg):
    """Add a task (optionally with an initial due date/time — issue #38)."""
    try:
        store = _get_store(hass, msg["list_id"])
        actor = connection.user.name if connection.user else None
        task = await store.async_add_task(
            msg["title"],
            actor=actor,
            current_person=person_of_user(hass, connection.user.id if connection.user else None),
            assigned_person=msg.get("assigned_person"),
            assigned_persons=msg.get("assigned_persons"),
            due_date=msg.get("due_date"),
            due_time=msg.get("due_time"),
            reminders=msg.get("reminders"),
            tags=msg.get("tags"),
            priority=msg.get("priority"),
            section_id=msg.get("section_id"),
            notes=msg.get("notes"),
        )
        connection.send_result(msg["id"], task)
    except Exception as err:
        _handle_error(connection, msg["id"], err)


@websocket_api.websocket_command({vol.Required("type"): "home_tasks/get_image_queue"})
@websocket_api.async_response
async def ws_get_image_queue(hass, connection, msg):
    """What the background image queue still has to do."""
    queue = async_get_image_queue(hass)
    if queue is None:
        connection.send_result(msg["id"], {"current": None, "queue": [], "failed": 0})
        return
    connection.send_result(msg["id"], {
        "current": queue.current,
        "queue": queue.queue,
        "failed": len(queue.failed),
    })


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/cancel_image_queue",
        vol.Required("jobs"): [
            {
                vol.Optional("list_id"): vol.Any(_val_id, None),
                vol.Optional("entity_id"): vol.Any(_val_entity_id, None),
                vol.Required("task_id"): _val_task_uid,
            }
        ],
    }
)
@websocket_api.async_response
async def ws_cancel_image_queue(hass, connection, msg):
    """Drop queued jobs and stop the list that produced them.

    Cancelling a job the user never asked for individually would be futile
    while the switch that queued it is still on: the next scan would put it
    straight back. So the lists involved are switched off as well.
    """
    try:
        queue = async_get_image_queue(hass)
        if queue is None:
            raise ValueError("Image queue is not running")
        jobs = msg["jobs"]
        keys = [(j.get("list_id"), j.get("entity_id"), j["task_id"]) for j in jobs]
        removed = await queue.async_cancel(keys)

        stopped = []
        for list_id, entity_id, _task in set((k[0], k[1], None) for k in keys):
            try:
                store = _get_store(hass, list_id) if list_id else _get_overlay_store(hass, entity_id)
            except ValueError:
                continue
            if store.get_settings()["auto_generate_images"]:
                await store.async_set_settings(auto_generate_images=False)
                stopped.append(list_id or entity_id)
                # The switch is off now, so nothing else queued for this list
                # should still be waiting - or still wearing the placeholder.
                removed += await queue.async_drop_for(list_id, entity_id)
        connection.send_result(msg["id"], {"removed": removed, "stopped": stopped})
    except Exception as err:
        _handle_error(connection, msg["id"], err)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/sync_image_config",
        vol.Optional("ai_task_entity_id"): vol.Any(_val_entity_id, None),
        vol.Optional("prompt_prefix"): vol.All(str, vol.Length(max=200)),
    }
)
@websocket_api.async_response
async def ws_sync_image_config(hass, connection, msg):
    """Adopt the card's image-generation settings for background use.

    The queue has no dashboard to read them from, so the card hands them over
    whenever it loads a configuration that asks for automatic images.
    """
    try:
        queue = async_get_image_queue(hass)
        if queue is None:
            raise ValueError("Image queue is not running")
        cfg = await queue.async_sync_config(
            ai_task_entity_id=msg.get("ai_task_entity_id"),
            prompt_prefix=msg.get("prompt_prefix"),
        )
        connection.send_result(msg["id"], {"config": cfg})
    except Exception as err:
        _handle_error(connection, msg["id"], err)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/set_list_settings",
        vol.Optional("list_id"): _val_id,
        vol.Optional("entity_id"): _val_entity_id,
        vol.Optional("share_images"): bool,
        vol.Optional("auto_generate_images"): bool,
        vol.Optional("ai_task_entity_id"): vol.Any(_val_entity_id, None),
        vol.Optional("prompt_prefix"): vol.All(str, vol.Length(max=200)),
        vol.Optional("todo_sort"): vol.In(TODO_SORT_MODES),
    }
)
@websocket_api.async_response
async def ws_set_list_settings(hass, connection, msg):
    """Set per-list policy settings for a native or a linked list."""
    try:
        list_id = msg.get("list_id")
        entity_id = msg.get("entity_id")
        if bool(list_id) == bool(entity_id):
            raise ValueError("Provide exactly one of list_id or entity_id")
        store = _get_store(hass, list_id) if list_id else _get_overlay_store(hass, entity_id)
        kwargs = {
            k: msg[k]
            for k in ("share_images", "auto_generate_images", "ai_task_entity_id", "prompt_prefix", "todo_sort")
            if k in msg
        }
        if not kwargs:
            raise ValueError("No settings given")
        if "todo_sort" in kwargs and entity_id:
            # A linked list's todo entity belongs to its own integration.
            raise ValueError("todo_sort is only available on Home Tasks lists")
        was_on = store.get_settings()["auto_generate_images"]
        settings = await store.async_set_settings(**kwargs)

        queue = async_get_image_queue(hass)
        if queue is not None and "auto_generate_images" in kwargs:
            if settings["auto_generate_images"] and not was_on:
                # Switched on: give the tasks that failed before another go —
                # the placeholder on them would otherwise keep them out for
                # ever.
                await queue.async_clear_failed_for(list_id, entity_id)
                queue.async_kick()
            elif not settings["auto_generate_images"] and was_on:
                # Switched off: stop what is still queued for this list.
                await queue.async_drop_for(list_id, entity_id)
        connection.send_result(msg["id"], {"settings": settings})
    except Exception as err:
        _handle_error(connection, msg["id"], err)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/get_defaults",
        **_TARGET,
    }
)
@websocket_api.async_response
async def ws_get_defaults(hass, connection, msg):
    """Get the list-level defaults for new tasks (issues #44 / #46).

    Native list or external one: both stores answer the same question.
    """
    try:
        store = _get_target_store(hass, msg)
        connection.send_result(msg["id"], {"defaults": store.get_defaults()})
    except Exception as err:
        _handle_error(connection, msg["id"], err)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/set_defaults",
        vol.Optional("assignee"): vol.Any(str, None),
        vol.Optional("assignees"): vol.All(list, vol.Length(max=MAX_ASSIGNEES_PER_TASK), [str]),
        vol.Optional("reminders"): _val_reminders,
        vol.Optional("tags"): vol.All(list, vol.Length(max=MAX_TAGS_PER_TASK)),
        vol.Optional("priority"): vol.Any(vol.In(list(PRIORITY_LEVELS)), None),
        vol.Optional("section_id"): vol.Any(_val_id, None),
        vol.Optional("tag_catalog"): vol.All(list, vol.Length(max=MAX_TAG_CATALOG)),
        vol.Optional("recurrence_reopen_lead"): vol.All(
            int, vol.Range(min=0, max=MAX_REOPEN_LEAD_MINUTES)
        ),
        vol.Optional("recurrence_reopen_on_complete"): bool,
        **_TARGET,
    }
)
@websocket_api.async_response
async def ws_set_defaults(hass, connection, msg):
    """Update the list-level defaults for new tasks (issues #44 / #46).

    Partial update: omitted fields keep their current value.
    """
    try:
        store = _get_target_store(hass, msg)
        # Pass only the fields the client sent: async_set_defaults has
        # partial-update semantics, so an omitted field keeps its value
        # instead of being silently cleared.
        kwargs = {k: msg[k] for k in DEFAULT_FIELDS if k in msg}
        if "recurrence_reopen_lead" in msg:
            # Reopening early is native-only, like the task's own lead.
            if isinstance(store, ExternalTaskOverlayStore):
                raise ValueError("recurrence_reopen_lead is not supported on linked lists")
            kwargs["recurrence_reopen_lead"] = msg["recurrence_reopen_lead"]
        defaults = await store.async_set_defaults(**kwargs)
        connection.send_result(msg["id"], {"defaults": defaults})
    except Exception as err:
        _handle_error(connection, msg["id"], err)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/update_task",
        vol.Required("list_id"): _val_id,
        vol.Required("task_id"): _val_id,
        vol.Optional("title"): _val_title,
        vol.Optional("completed"): bool,
        vol.Optional("notes"): vol.All(str, vol.Length(max=5000)),
        vol.Optional("due_date"): _val_date,
        vol.Optional("due_time"): _val_time,
        vol.Optional("reminders"): _val_reminders,
        vol.Optional("priority"): vol.Any(vol.In(list(PRIORITY_LEVELS)), None),
        vol.Optional("recurrence_value"): vol.All(int, vol.Range(min=1, max=MAX_RECURRENCE_VALUE)),
        vol.Optional("recurrence_unit"): vol.Any(vol.In(list(VALID_RECURRENCE_UNITS)), None),
        vol.Optional("recurrence_enabled"): bool,
        vol.Optional("recurrence_type"): vol.In(["interval", "weekdays"]),
        vol.Optional("recurrence_weekdays"): vol.All(list, [vol.All(int, vol.Range(min=0, max=6))]),
        vol.Optional("recurrence_start_date"): _val_date,
        vol.Optional("recurrence_time"): _val_time,
        vol.Optional("recurrence_end_type"): vol.In(["none", "date", "count"]),
        vol.Optional("recurrence_end_date"): _val_date,
        vol.Optional("recurrence_max_count"): vol.Any(vol.All(int, vol.Range(min=1)), None),
        vol.Optional("recurrence_remaining_count"): vol.Any(vol.All(int, vol.Range(min=0)), None),
        vol.Optional("recurrence_month_pattern"): vol.Any(vol.In(["day_of_month", "nth_weekday"]), None),
        vol.Optional("recurrence_day_of_month"): vol.Any(vol.All(int, vol.Range(min=1, max=31)), "last", None),
        vol.Optional("recurrence_nth_week"): vol.Any(vol.All(int, vol.Range(min=1, max=4)), "last", None),
        vol.Optional("recurrence_anniversary"): _val_anniversary,
        vol.Optional("recurrence_anchor"): vol.In(list(VALID_RECURRENCE_ANCHORS)),
        vol.Optional("recurrence_reopen_lead"): vol.All(int, vol.Range(min=0, max=MAX_REOPEN_LEAD_MINUTES)),
        vol.Optional("assigned_person"): vol.Any(str, None),
        vol.Optional("assigned_persons"): vol.All(list, vol.Length(max=MAX_ASSIGNEES_PER_TASK), [str]),
        vol.Optional("tags"): vol.All(list, vol.Length(max=MAX_TAGS_PER_TASK)),
        vol.Optional("section_id"): vol.Any(_val_id, None),
        vol.Optional("image_url"): vol.Any(str, None),
    }
)
@websocket_api.async_response
async def ws_update_task(hass, connection, msg):
    """Update a task."""
    try:
        store = _get_store(hass, msg["list_id"])
        actor = connection.user.name if connection.user else None
        kwargs = {}
        for key in (
            "title", "completed", "notes", "due_date", "due_time", "reminders", "priority",
            "recurrence_value", "recurrence_unit", "recurrence_enabled", "recurrence_type",
            "recurrence_weekdays", "recurrence_start_date", "recurrence_time",
            "recurrence_end_type", "recurrence_end_date", "recurrence_max_count",
            "recurrence_remaining_count", "recurrence_month_pattern",
            "recurrence_day_of_month", "recurrence_nth_week", "recurrence_anniversary",
            "recurrence_anchor", "recurrence_reopen_lead", "assigned_person", "assigned_persons", "tags", "section_id", "image_url",
        ):
            if key in msg:
                kwargs[key] = msg[key]
        # Re-publish a newly set image into our public www dir so the card can
        # load it without auth and it doesn't expire when the issuing token is
        # removed. media-source:// URIs are copied off disk; internal signed
        # paths are downloaded. /local/home_tasks/ URLs are already public.
        iu = kwargs.get("image_url")
        if iu and len(iu) > MAX_IMAGE_URL_LENGTH:
            # Reject over-length URLs before doing any download/copy I/O (the
            # store validates the final /local URL, which is always short, so the
            # cap would otherwise be bypassed for the original input).
            raise ValueError(f"image_url must be at most {MAX_IMAGE_URL_LENGTH} characters")
        # Remember the previous image so we can reclaim it if it changes/clears.
        old_image_url = None
        if "image_url" in kwargs:
            try:
                old_image_url = store.get_task(msg["task_id"]).get("image_url")
            except Exception:  # noqa: BLE001
                old_image_url = None
        if iu:
            kwargs["image_url"] = await _async_publish_image_url(hass, connection, iu)
        task = await store.async_update_task(
            msg["task_id"], actor=actor,
            actor_user_id=connection.user.id if connection.user else None, **kwargs,
        )
        if "image_url" in kwargs:
            await _async_forget_rejected(hass, old_image_url, kwargs.get("image_url"))
            # A picture picked from the media library is as reusable as a
            # generated one: without this the library only learns it at the
            # next backfill, and the same title pays for a generation in
            # between.
            await _async_remember_image(
                hass, task.get("title", ""), kwargs.get("image_url"),
                store.get_settings()["share_images"],
            )
            await _cleanup_orphan_image(hass, old_image_url, kwargs.get("image_url"))
        connection.send_result(msg["id"], task)
    except Exception as err:
        _handle_error(connection, msg["id"], err)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/delete_task",
        vol.Required("list_id"): _val_id,
        vol.Required("task_id"): _val_id,
    }
)
@websocket_api.async_response
async def ws_delete_task(hass, connection, msg):
    """Delete a task."""
    try:
        store = _get_store(hass, msg["list_id"])
        await store.async_delete_task(msg["task_id"])
        connection.send_result(msg["id"])
    except Exception as err:
        _handle_error(connection, msg["id"], err)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/delete_completed_tasks",
        vol.Required("list_id"): _val_id,
        vol.Required("task_ids"): vol.All([_val_id], vol.Length(min=1, max=MAX_TASKS_PER_LIST)),
    }
)
@websocket_api.async_response
async def ws_delete_completed_tasks(hass, connection, msg):
    """Delete the given completed one-off tasks; recurring ones stay to reopen."""
    try:
        store = _get_store(hass, msg["list_id"])
        deleted = await store.async_delete_completed_tasks(msg["task_ids"])
        connection.send_result(msg["id"], {"deleted": deleted})
    except Exception as err:
        _handle_error(connection, msg["id"], err)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/duplicate_task",
        vol.Required("list_id"): _val_id,
        vol.Required("task_id"): _val_id,
        vol.Optional("assigned_person"): vol.Any(str, None),
    }
)
@websocket_api.async_response
async def ws_duplicate_task(hass, connection, msg):
    """Duplicate a task, optionally reassigning it to another person."""
    try:
        store = _get_store(hass, msg["list_id"])
        actor = connection.user.name if connection.user else None
        task = await store.async_duplicate_task(
            msg["task_id"],
            assigned_person=msg.get("assigned_person"),
            actor=actor,
        )
        connection.send_result(msg["id"], task)
    except Exception as err:
        _handle_error(connection, msg["id"], err)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/reorder_tasks",
        vol.Required("list_id"): _val_id,
        vol.Required("task_ids"): vol.All([_val_id], vol.Length(max=MAX_REORDER_IDS)),
    }
)
@websocket_api.async_response
async def ws_reorder_tasks(hass, connection, msg):
    """Reorder tasks."""
    try:
        store = _get_store(hass, msg["list_id"])
        await store.async_reorder_tasks(msg["task_ids"])
        connection.send_result(msg["id"])
    except Exception as err:
        _handle_error(connection, msg["id"], err)


# --- Sub-task commands ---


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/add_sub_task",
        vol.Required("list_id"): _val_id,
        vol.Required("task_id"): _val_id,
        vol.Required("title"): _val_title,
    }
)
@websocket_api.async_response
async def ws_add_sub_task(hass, connection, msg):
    """Add a sub-task."""
    try:
        store = _get_store(hass, msg["list_id"])
        sub = await store.async_add_sub_task(msg["task_id"], msg["title"])
        connection.send_result(msg["id"], sub)
    except Exception as err:
        _handle_error(connection, msg["id"], err)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/update_sub_task",
        vol.Required("list_id"): _val_id,
        vol.Required("task_id"): _val_id,
        vol.Required("sub_task_id"): _val_id,
        vol.Optional("title"): _val_title,
        vol.Optional("completed"): bool,
    }
)
@websocket_api.async_response
async def ws_update_sub_task(hass, connection, msg):
    """Update a sub-task."""
    try:
        store = _get_store(hass, msg["list_id"])
        kwargs = {}
        for key in ("title", "completed"):
            if key in msg:
                kwargs[key] = msg[key]
        sub = await store.async_update_sub_task(msg["task_id"], msg["sub_task_id"], **kwargs)
        connection.send_result(msg["id"], sub)
    except Exception as err:
        _handle_error(connection, msg["id"], err)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/delete_sub_task",
        vol.Required("list_id"): _val_id,
        vol.Required("task_id"): _val_id,
        vol.Required("sub_task_id"): _val_id,
    }
)
@websocket_api.async_response
async def ws_delete_sub_task(hass, connection, msg):
    """Delete a sub-task."""
    try:
        store = _get_store(hass, msg["list_id"])
        await store.async_delete_sub_task(msg["task_id"], msg["sub_task_id"])
        connection.send_result(msg["id"])
    except Exception as err:
        _handle_error(connection, msg["id"], err)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/reorder_sub_tasks",
        vol.Required("list_id"): _val_id,
        vol.Required("task_id"): _val_id,
        vol.Required("sub_task_ids"): vol.All([_val_id], vol.Length(max=MAX_SUB_TASKS_PER_TASK)),
    }
)
@websocket_api.async_response
async def ws_reorder_sub_tasks(hass, connection, msg):
    """Reorder sub-tasks within a task."""
    try:
        store = _get_store(hass, msg["list_id"])
        await store.async_reorder_sub_tasks(msg["task_id"], msg["sub_task_ids"])
        connection.send_result(msg["id"])
    except Exception as err:
        _handle_error(connection, msg["id"], err)


# --- Cross-list move ---


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/move_task",
        vol.Required("source_list_id"): _val_id,
        vol.Required("target_list_id"): _val_id,
        vol.Required("task_id"): _val_id,
        vol.Optional("section"): vol.Any(None, _val_id),
    }
)
@websocket_api.async_response
async def ws_move_task(hass, connection, msg):
    """Move a task from one list to another."""
    try:
        await async_move_task_any(
            hass,
            task_id=msg["task_id"],
            src_list_id=msg["source_list_id"],
            tgt_list_id=msg["target_list_id"],
            section=msg.get("section", SAME_SECTION),
        )
        connection.send_result(msg["id"])
    except Exception as err:
        _handle_error(connection, msg["id"], err)


SAME_SECTION = object()


def _moved_task_section(
    hass, task_id: str, src_list_id: str | None, src_entity_id: str | None,
    tgt_list_id: str | None, tgt_entity_id: str | None, section,
) -> str | None:
    """The target list's section a moved task goes into (issue #89).

    Section ids belong to a list, so the task goes into the target's section
    of the same name as its own, if there is one. *section* - a name or id
    in the target, empty for none - says otherwise.
    """
    tgt_sections = (_get_store(hass, tgt_list_id) if tgt_list_id
                    else _get_overlay_store(hass, tgt_entity_id)).sections
    if section is not SAME_SECTION:
        return resolve_section(tgt_sections, section)
    if src_list_id:
        src = _get_store(hass, src_list_id)
        src_section_id = src.get_task(task_id).get("section_id")
    else:
        src = _get_overlay_store(hass, src_entity_id)
        src_section_id = src.get_overlay(task_id).get("section_id")
    name = next((s.get("name") for s in src.sections if s["id"] == src_section_id), None)
    return section_id_by_name(tgt_sections, name)


async def async_move_task_any(
    hass,
    task_id: str,
    src_list_id: str | None = None,
    src_entity_id: str | None = None,
    tgt_list_id: str | None = None,
    tgt_entity_id: str | None = None,
    section=SAME_SECTION,
) -> None:
    """Move a task between any combination of native and external lists.

    Shared implementation behind the home_tasks/move_task_cross WS command
    and the home_tasks.move_task service. Raises ValueError on invalid input
    or provider errors; the callers translate that for their client.

    The task keeps its section where the target has one of the same name;
    *section* (a name or id in the target, empty for none) overrides that.
    """
    import uuid

    if not (src_list_id or src_entity_id):
        raise ValueError("source_list_id or source_entity_id required")
    if not (tgt_list_id or tgt_entity_id):
        raise ValueError("target_list_id or target_entity_id required")

    src_is_native = bool(src_list_id)
    tgt_is_native = bool(tgt_list_id)
    if (src_list_id, src_entity_id) == (tgt_list_id, tgt_entity_id):
        raise ValueError("source and target must be different")
    # Before anything moves: an unknown section must not leave a half move.
    tgt_section_id = _moved_task_section(
        hass, task_id, src_list_id, src_entity_id, tgt_list_id, tgt_entity_id, section)

    # --- Native → Native (delegate to existing logic) ---
    if src_is_native and tgt_is_native:
        src_store = _get_store(hass, src_list_id)
        tgt_store = _get_store(hass, tgt_list_id)
        task_data = await src_store.async_export_task(task_id)
        try:
            await tgt_store.async_import_task(task_data, section_id=tgt_section_id)
        except ValueError:
            # Never lose the task when the target rejects it (e.g. list
            # full): put it back where it was — same section, same sort
            # position, and no task_created event (on_task_restored only
            # re-arms the timers the export side cancelled).
            await src_store.async_import_task(task_data, restore=True)
            raise
        from .plan import async_retarget
        await async_retarget(hass, (src_list_id, task_id), (tgt_list_id, task_id))
        return

    # --- Read full task data from source ---
    if src_is_native:
        src_store = _get_store(hass, src_list_id)
        task_data = src_store.get_task(task_id)
    else:
        # External source: the merged view, as the card shows it
        merged, src_overlay = await _async_get_external_tasks(hass, src_entity_id)
        item = next((t for t in merged if t.get("id") == task_id), None)
        if item is None:
            raise ValueError(f"Task {task_id} not found in {src_entity_id}")
        task_data = {
            "title": item.get("title", ""),
            "completed": item.get("completed", False),
            "notes": item.get("notes", ""),
            "due_date": item.get("due_date"),
            "due_time": item.get("due_time"),
            "priority": item.get("priority"),
            "assigned_person": item.get("assigned_person"),
            "assigned_persons": task_assignees(item),
            "tags": item.get("tags", []),
            "reminders": item.get("reminders", []),
            "sub_items": item.get("sub_items", []),
            "recurrence_enabled": item.get("recurrence_enabled", False),
            "recurrence_type": item.get("recurrence_type", "interval"),
            "recurrence_value": item.get("recurrence_value", 1),
            "recurrence_unit": item.get("recurrence_unit"),
            "recurrence_weekdays": item.get("recurrence_weekdays", []),
            "recurrence_start_date": item.get("recurrence_start_date"),
            "recurrence_time": item.get("recurrence_time"),
            "recurrence_end_type": item.get("recurrence_end_type", "none"),
            "recurrence_end_date": item.get("recurrence_end_date"),
            "recurrence_max_count": item.get("recurrence_max_count"),
            "recurrence_remaining_count": item.get("recurrence_remaining_count"),
            "recurrence_month_pattern": item.get("recurrence_month_pattern"),
            "recurrence_day_of_month": item.get("recurrence_day_of_month"),
            "recurrence_nth_week": item.get("recurrence_nth_week"),
            "recurrence_anniversary": item.get("recurrence_anniversary"),
            "recurrence_anchor": item.get("recurrence_anchor", "completion"),
            "completed_at": item.get("completed_at"),
            "history": item.get("history", []),
            "image_url": item.get("image_url"),
        }

    # --- Create task in target ---
    if tgt_is_native:
        tgt_store = _get_store(hass, tgt_list_id)
        # Build a full native task dict (sort_order/section_id are set by
        # async_import_task, which also enforces the task cap)
        new_task = {
            "id": str(uuid.uuid4()),  # the moved task's id: see moved_id below
            "title": task_data.get("title", ""),
            "completed": task_data.get("completed", False),
            "notes": task_data.get("notes", ""),
            "due_date": task_data.get("due_date"),
            "sort_order": 0,
            # A provider's uid can be longer than an id of ours may be.
            "sub_items": [
                sub if len(str(sub["id"])) <= 40 else {**sub, "id": str(uuid.uuid4())}
                for sub in task_data.get("sub_items", [])
            ],
            "priority": task_data.get("priority"),
            "due_time": task_data.get("due_time"),
            "reminders": task_data.get("reminders", []),
            "recurrence_value": task_data.get("recurrence_value", 1),
            "recurrence_unit": task_data.get("recurrence_unit"),
            "recurrence_enabled": task_data.get("recurrence_enabled", False),
            "recurrence_type": task_data.get("recurrence_type", "interval"),
            "recurrence_weekdays": task_data.get("recurrence_weekdays", []),
            "recurrence_start_date": task_data.get("recurrence_start_date"),
            "recurrence_time": task_data.get("recurrence_time"),
            "recurrence_end_type": task_data.get("recurrence_end_type", "none"),
            "recurrence_end_date": task_data.get("recurrence_end_date"),
            "recurrence_max_count": task_data.get("recurrence_max_count"),
            "recurrence_remaining_count": task_data.get("recurrence_remaining_count"),
            "recurrence_month_pattern": task_data.get("recurrence_month_pattern"),
            "recurrence_day_of_month": task_data.get("recurrence_day_of_month"),
            "recurrence_nth_week": task_data.get("recurrence_nth_week"),
            "recurrence_anniversary": task_data.get("recurrence_anniversary"),
            "recurrence_anchor": task_data.get("recurrence_anchor", "completion"),
            "recurrence_reopen_lead": None,
            "completed_at": task_data.get("completed_at"),
            "assigned_person": task_data.get("assigned_person"),
            "assigned_persons": task_assignees(task_data),
            "tags": task_data.get("tags", []),
            "history": task_data.get("history", []),
            # Without this the picture is not just detached from the moved
            # task: nothing references the file afterwards, so the orphan
            # cleanup on the source side deletes it.
            "image_url": task_data.get("image_url"),
            "external_id": None,
            "sync_source": None,
        }
        # A linked list has no reopen lead: arriving here as a recurring
        # task counts as switching recurrence on, so it takes the list's.
        if new_task["recurrence_enabled"]:
            new_task["recurrence_reopen_lead"] = tgt_store.default_reopen_lead(new_task)
        # The provider read above can take a while; a section deleted in
        # the meantime must not fail the move.
        if not any(s["id"] == tgt_section_id for s in tgt_store.sections):
            tgt_section_id = None
        await tgt_store.async_import_task(new_task, section_id=tgt_section_id)
    else:
        # External target: create via adapter, then set overlay for all fields
        tgt_adapter = _get_adapter(hass, tgt_entity_id)
        tgt_overlay = _get_overlay_store(hass, tgt_entity_id)
        # Don't pass reminders in create_fields — Todoist may add
        # default reminders on creation.  We sync them explicitly
        # afterwards via _sync_reminders to avoid duplicates.
        move_reminders = task_data.get("reminders", [])
        create_fields = {
            "title": task_data.get("title", ""),
            "notes": task_data.get("notes", ""),
            "due_date": task_data.get("due_date"),
            "due_time": task_data.get("due_time"),
            "priority": task_data.get("priority"),
            "tags": task_data.get("tags", []),
            "assigned_person": task_data.get("assigned_person"),
        }
        if task_data.get("recurrence_enabled"):
            for k in RECURRENCE_FIELDS:
                if task_data.get(k) is not None:
                    create_fields[k] = task_data[k]

        create_adapter = tgt_adapter or GenericAdapter(hass, tgt_entity_id, {})
        new_uid, _adapter_unsynced = await create_adapter.async_create_task(create_fields)

        # If the adapter couldn't discover the UID on its own, fall back
        # to re-fetching and picking the newest matching task by title.
        if new_uid is None:
            import asyncio
            await asyncio.sleep(1)  # give provider time to persist
            new_items = _get_external_todo_items(hass, tgt_entity_id)
            title_lower = (task_data.get("title") or "").lower()
            for ni in reversed(new_items):
                if (ni.get("summary") or "").lower() == title_lower:
                    new_uid = ni.get("uid")
                    break

        # A completed task must arrive completed: providers create items open,
        # and neither create_fields nor the overlay carries completion state.
        if new_uid and task_data.get("completed"):
            try:
                await create_adapter.async_update_task(new_uid, {"completed": True})
            except Exception:  # noqa: BLE001
                _LOGGER.warning(
                    "Could not mark moved task %s as completed in %s",
                    new_uid, tgt_entity_id,
                )

        # Sync reminders after creation (avoids duplicates with provider defaults)
        if new_uid and move_reminders and tgt_adapter and hasattr(tgt_adapter, "_sync_reminders"):
            try:
                await tgt_adapter._sync_reminders(new_uid, move_reminders)
            except Exception:  # noqa: BLE001
                _LOGGER.debug("Could not sync reminders for moved task %s", new_uid)

        # Create sub-tasks via adapter if supported (Todoist, CalDAV)
        sub_items = task_data.get("sub_items", [])
        not_created: list[dict] = []
        if new_uid and sub_items and tgt_adapter:
            for sub in sub_items:
                sub_title = sub.get("title", "")
                if sub_title:
                    try:
                        sub_uid = await tgt_adapter.async_add_sub_task(new_uid, sub_title)
                    except Exception:  # noqa: BLE001
                        _LOGGER.debug("Could not create sub-task '%s' via adapter", sub_title)
                        not_created.append(sub)
                        continue
                    if sub_uid and sub.get("completed"):
                        try:
                            await tgt_adapter.async_update_sub_task(sub_uid, completed=True)
                        except Exception:  # noqa: BLE001
                            _LOGGER.debug("Could not tick moved sub-task '%s'", sub_title)

        # Store ALL overlay fields on the new task so nothing is lost
        overlay_fields = {}
        for field in OVERLAY_FIELDS:
            val = task_data.get(field)
            if val is not None:
                overlay_fields[field] = val
        # Always transfer list-type fields even if empty (to preserve cleared state)
        for field in ("tags", "reminders", "sub_items", "recurrence_weekdays"):
            overlay_fields[field] = task_data.get(field, [])
        if getattr(tgt_adapter, "enriches_items", False) is True:
            # What this provider took is read back from it: a local copy on
            # top would show every sub-task twice.
            caps = tgt_adapter.capabilities
            if caps.can_sync_sub_items:
                overlay_fields["sub_items"] = not_created
            for field, synced in (("priority", caps.can_sync_priority), ("tags", caps.can_sync_labels)):
                if synced and field not in _adapter_unsynced:
                    overlay_fields.pop(field, None)
        # The target's own section, never the source list's id - and only
        # if it still exists after the provider round trip: a section deleted
        # meanwhile would fail the overlay write and leave a bare duplicate.
        overlay_fields["section_id"] = (
            tgt_section_id
            if any(s["id"] == tgt_section_id for s in tgt_overlay.sections) else None
        )

        if new_uid and overlay_fields:
            await tgt_overlay.async_set_overlay(new_uid, **overlay_fields)
        elif not new_uid:
            _LOGGER.warning(
                "Could not discover UID for moved task '%s' in %s — overlay fields not saved",
                task_data.get("title"), tgt_entity_id,
            )

    # --- Delete task from source ---
    if src_is_native:
        await src_store.async_export_task(task_id)  # removes + triggers callback
    else:
        # Delete from external provider
        src_adapter = _get_adapter(hass, src_entity_id)
        if src_adapter:
            await src_adapter.async_delete_task(task_id)
        else:
            generic = GenericAdapter(hass, src_entity_id, {})
            await generic.async_delete_task(task_id)
        # Clean up overlay and delete its image file when the move did not
        # transfer a reference to the target task.
        old_image_url = src_overlay.get_overlay(task_id).get("image_url")
        await src_overlay.async_delete_overlay(task_id)
        await _cleanup_orphan_image(hass, old_image_url, None)

    # --- The plans: the task keeps the days it was put on, now as the new
    #     task of the target list (its id is a new one there) ---
    moved_id = new_task["id"] if tgt_is_native else new_uid
    if moved_id:
        from .plan import async_retarget
        await async_retarget(
            hass,
            (src_list_id if src_is_native else _external_entry_id(hass, src_entity_id), task_id),
            (tgt_list_id if tgt_is_native else _external_entry_id(hass, tgt_entity_id), moved_id),
        )



@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/move_task_cross",
        vol.Required("task_id"): vol.All(str, vol.Length(min=1, max=255)),
        vol.Optional("source_list_id"): _val_id,
        vol.Optional("source_entity_id"): _val_entity_id,
        vol.Optional("target_list_id"): _val_id,
        vol.Optional("target_entity_id"): _val_entity_id,
        vol.Optional("section"): vol.Any(None, _val_id),
    }
)
@websocket_api.async_response
async def ws_move_task_cross(hass, connection, msg):
    """Move a task between any combination of native and external lists."""
    try:
        await async_move_task_any(
            hass,
            task_id=msg["task_id"],
            src_list_id=msg.get("source_list_id"),
            src_entity_id=msg.get("source_entity_id"),
            tgt_list_id=msg.get("target_list_id"),
            tgt_entity_id=msg.get("target_entity_id"),
            section=msg.get("section", SAME_SECTION),
        )
        connection.send_result(msg["id"])
    except Exception as err:
        _handle_error(connection, msg["id"], err)


# ---------------------------------------------------------------------------
#  External todo entity commands
# ---------------------------------------------------------------------------


def _get_overlay_store(hass, entity_id: str) -> ExternalTaskOverlayStore:
    """Get the overlay store for an external entity_id."""
    stores = hass.data.get(DOMAIN, {})
    for store in stores.values():
        if isinstance(store, ExternalTaskOverlayStore) and store.entity_id == entity_id:
            return store
    raise ValueError(f"No overlay store found for entity: {entity_id}")


def _get_adapter(hass, entity_id: str) -> ProviderAdapter | None:
    """Get the provider adapter for an external entity_id.  Returns *None* if not found."""
    return hass.data.get(f"{DOMAIN}_adapters", {}).get(entity_id)



def _merged_priority(item: dict, overlay: dict) -> int | None:
    """The provider's priority where it reports one, else the local one. A
    provider with three levels says "high" for urgent and critical too: the
    level kept locally then says which it is."""
    local, provider = overlay.get("priority"), item.get("priority")
    if provider is None or (provider == 3 and (local or 0) > 3):
        return local
    return provider


def _merged_tags(item: dict, overlay: dict) -> list[str]:
    """The provider's tags, and those only kept locally (from before the
    provider's were synced) until the task's tags are next edited."""
    local = overlay.get("tags", [])
    if not item.get("labels"):
        return local
    return list(dict.fromkeys([*item["labels"], *local]))[:MAX_TAGS_PER_TASK]


def _merged_sub_items(item: dict, overlay: dict) -> list[dict]:
    """The provider's sub-tasks, then those only kept locally, in the order
    they were put in on a card."""
    local = overlay.get("sub_items", [])
    if "sub_items" not in item:
        return local
    place = {uid: i for i, uid in enumerate(overlay.get("sub_item_order", []))}
    return sorted([*item["sub_items"], *local], key=lambda sub: place.get(sub["id"], len(place)))


def _merge_tasks_with_overlays(
    external_items: list[dict],
    overlay_store: ExternalTaskOverlayStore,
    provider_owns_order: bool = False,
) -> list[dict]:
    """Merge external todo items with overlay data to produce Home Tasks-compatible dicts."""
    overlays = overlay_store.get_all_overlays()
    raw_overlays = overlay_store._data.get("overlays", {}) if overlay_store._data else {}
    tasks = []
    for idx, item in enumerate(external_items):
        uid = item.get("uid") or ""
        overlay = overlays.get(uid, {})
        if provider_owns_order:
            # Provider can reorder natively (MOVE_TODO_ITEM supported) — its index
            # is authoritative.  This lets external reorders (e.g. in the Google
            # Tasks app) flow back through our card without a stale overlay
            # sort_order overriding them.
            sort_order = idx
        else:
            # No MOVE support — overlay sort_order is our only way to persist a
            # user-initiated reorder, so it wins when explicitly set.
            raw = raw_overlays.get(uid, {})
            sort_order = raw["sort_order"] if "sort_order" in raw else idx
        completed = item.get("status") == "completed"
        task = {
            "id": uid,
            "title": item.get("summary") or "",
            "completed": completed,
            # Provider wins; fall back to overlay when the provider can't
            # hold the field (e.g. shopping_list has no description/due).
            "notes": item.get("description") or overlay.get("notes") or "",
            "due_date": item.get("due") or overlay.get("due_date"),
            "sort_order": sort_order,
            "sub_items": _merged_sub_items(item, overlay),
            "priority": _merged_priority(item, overlay),
            "due_time": item.get("due_time") or overlay.get("due_time"),
            "reminders": overlay.get("reminders", []),
            "recurrence_value": overlay.get("recurrence_value", 1),
            "recurrence_unit": overlay.get("recurrence_unit"),
            "recurrence_enabled": overlay.get("recurrence_enabled", False),
            "recurrence_type": overlay.get("recurrence_type", "interval"),
            "recurrence_weekdays": overlay.get("recurrence_weekdays", []),
            "recurrence_start_date": overlay.get("recurrence_start_date"),
            "recurrence_time": overlay.get("recurrence_time"),
            "recurrence_end_type": overlay.get("recurrence_end_type", "none"),
            "recurrence_end_date": overlay.get("recurrence_end_date"),
            "recurrence_max_count": overlay.get("recurrence_max_count"),
            "recurrence_remaining_count": overlay.get("recurrence_remaining_count"),
            "recurrence_month_pattern": overlay.get("recurrence_month_pattern"),
            "recurrence_day_of_month": overlay.get("recurrence_day_of_month"),
            "recurrence_nth_week": overlay.get("recurrence_nth_week"),
            "recurrence_anniversary": overlay.get("recurrence_anniversary"),
            "recurrence_anchor": overlay.get("recurrence_anchor", "completion"),
            "completed_at": overlay.get("completed_at"),
            "assigned_person": overlay.get("assigned_person"),
            "assigned_persons": task_assignees(overlay),
            "tags": _merged_tags(item, overlay),
            "history": overlay.get("history", []),
            "image_url": overlay.get("image_url"),
            # Sections live in the overlay for external lists; without
            # this the card reloads after a drop and puts the task
            # straight back into the unsorted bucket (issue #60).
            "section_id": overlay.get("section_id"),
            # Mark as external so the card knows how to route CRUD
            "_external": True,
        }
        if "sub_items" in item:
            # What of these the provider holds: gone with the task, if it is
            # deleted there (_recreate_snapshot).
            task["_synced"] = {
                "priority": item.get("priority"), "tags": item.get("labels", []),
                "sub_tasks": [s["title"][:MAX_TITLE_LENGTH] for s in item["sub_items"] if s["title"]],
            }
        tasks.append(task)
    return tasks


def _assignees_with_provider(people: list[str], provider: dict | None) -> dict:
    """A linked task's assignees: what the overlay keeps, with the provider's
    own assignee over it (issue #95).

    A provider like Todoist holds one assignee and only the persons it knows
    (*provider*: ``person``, ``synced`` - see TodoistAdapter._assignee_info).
    Its assignee leads the list; one changed there replaces the overlay's
    first one, if Todoist could have held that one. Unassigned there, that
    one goes. People Todoist cannot hold stay as they were.
    """
    if provider is not None:
        person = provider.get("person")
        replaced = people[0] if people and people[0] in set(provider.get("synced") or ()) else None
        rest = [p for p in people if p != person and p != replaced]
        people = ([person] if person else []) + rest
    return {"assigned_person": people[0] if people else None, "assigned_persons": people}


def _merge_tasks_with_adapter_data(
    adapter_items: list[dict],
    overlay_store: ExternalTaskOverlayStore,
    adapter_capabilities=None,
) -> list[dict]:
    """Merge tasks from a rich adapter with remaining overlay data.

    The adapter already provides synced fields (priority, labels, order, sub_items,
    assigned_person, recurrence, etc.).  The overlay is only consulted for fields
    the adapter does NOT sync.
    """
    overlays = overlay_store.get_all_overlays()
    raw_overlays = overlay_store._data.get("overlays", {}) if overlay_store._data else {}
    can_sync_order = adapter_capabilities.can_sync_order if adapter_capabilities else False
    tasks = []
    for idx, item in enumerate(adapter_items):
        uid = item.get("uid") or ""
        overlay = overlays.get(uid, {})
        raw = raw_overlays.get(uid, {})
        completed = item.get("status") == "completed"

        # Sort order: use provider order if synced, else overlay, else provider index
        if can_sync_order:
            sort_order = item.get("order", idx)
        else:
            sort_order = raw["sort_order"] if "sort_order" in raw else item.get("order", idx)

        # When overlay holds a structured monthly/yearly pattern, the value
        # parsed back from Todoist's simplified phrase is unreliable —
        # prefer overlay's value in that case so user-set "every 2 months"
        # survives the round-trip even when Todoist only stores "every month".
        overlay_owns_recurrence_shape = (
            overlay.get("recurrence_month_pattern") is not None
            or overlay.get("recurrence_anniversary") is not None
        )
        recurrence_value = (
            overlay.get("recurrence_value", 1) if overlay_owns_recurrence_shape
            else item.get("recurrence_value", overlay.get("recurrence_value", 1))
        )

        task = {
            "id": uid,
            "title": item.get("summary") or "",
            "completed": completed,
            # Provider wins; overlay fallback for providers that can't hold it.
            "notes": item.get("description") or overlay.get("notes") or "",
            "due_date": item.get("due") or overlay.get("due_date"),
            "sort_order": sort_order,
            # --- Fields from adapter (synced) ---
            "priority": item.get("priority"),
            "tags": item.get("labels", []),
            "due_time": item.get("due_time") or overlay.get("due_time"),
            "sub_items": item.get("sub_items", []),
            **_assignees_with_provider(task_assignees(overlay), item.get("assignee")),
            # Recurrence (from adapter if synced, else overlay)
            "recurrence_enabled": item.get("recurrence_enabled", overlay.get("recurrence_enabled", False)),
            "recurrence_type": item.get("recurrence_type", overlay.get("recurrence_type", "interval")),
            "recurrence_value": recurrence_value,
            "recurrence_unit": item.get("recurrence_unit", overlay.get("recurrence_unit")),
            "recurrence_weekdays": item.get("recurrence_weekdays", overlay.get("recurrence_weekdays", [])),
            "recurrence_start_date": item.get("recurrence_start_date", overlay.get("recurrence_start_date")),
            "recurrence_time": item.get("recurrence_time", overlay.get("recurrence_time")),
            # Recurrence end — from adapter (parsed from due_string) or overlay
            "recurrence_end_type": item.get("recurrence_end_type", overlay.get("recurrence_end_type", "none")),
            "recurrence_end_date": item.get("recurrence_end_date", overlay.get("recurrence_end_date")),
            "recurrence_max_count": overlay.get("recurrence_max_count"),
            "recurrence_remaining_count": overlay.get("recurrence_remaining_count"),
            "recurrence_month_pattern": item.get("recurrence_month_pattern", overlay.get("recurrence_month_pattern")),
            "recurrence_day_of_month": item.get("recurrence_day_of_month", overlay.get("recurrence_day_of_month")),
            "recurrence_nth_week": item.get("recurrence_nth_week", overlay.get("recurrence_nth_week")),
            "recurrence_anniversary": item.get("recurrence_anniversary", overlay.get("recurrence_anniversary")),
            "recurrence_anchor": overlay.get("recurrence_anchor", "completion"),
            # Reminders — adapter reads them, overlay as fallback
            "reminders": item.get("reminders", overlay.get("reminders", [])),
            # History & completed_at always from overlay
            "completed_at": overlay.get("completed_at"),
            "history": overlay.get("history", []),
            "image_url": overlay.get("image_url"),
            # Sections are ours, never the provider's (issue #60).
            "section_id": overlay.get("section_id"),
            # Todoist recurrence string for read-only display
            "_todoist_recurrence_string": item.get("_todoist_recurrence_string"),
            # Mark as external
            "_external": True,
        }
        tasks.append(task)
    return tasks


@websocket_api.websocket_command({vol.Required("type"): "home_tasks/get_external_lists"})
@websocket_api.async_response
async def ws_get_external_lists(hass, connection, msg):
    """List all available external todo entities (from other integrations)."""
    try:
        # Find all todo entities NOT owned by home_tasks
        from homeassistant.helpers import entity_registry as er
        entity_reg = er.async_get(hass)
        our_entries = {e.entry_id for e in hass.config_entries.async_entries(DOMAIN)}

        external = []
        # Also include linked external entries
        linked_entity_ids = set()
        for entry in hass.config_entries.async_entries(DOMAIN):
            if entry.data.get("type") == "external":
                eid = entry.data.get("entity_id")
                if eid:
                    linked_entity_ids.add(eid)

        for entity_entry in entity_reg.entities.values():
            if entity_entry.domain != "todo":
                continue
            if entity_entry.config_entry_id in our_entries:
                continue

            # Read supported_features from entity state attributes
            features = 0
            state = hass.states.get(entity_entry.entity_id)
            if state and state.attributes:
                features = state.attributes.get("supported_features", 0)

            # Look up adapter for capabilities
            adapter = _get_adapter(hass, entity_entry.entity_id)
            provider_type = adapter.provider_type if adapter else "generic"
            capabilities = adapter.capabilities.to_dict() if adapter else {}

            settings = {"share_images": True, "auto_generate_images": False}
            if entity_entry.entity_id in linked_entity_ids:
                try:
                    settings = _get_overlay_store(
                        hass, entity_entry.entity_id
                    ).get_settings()
                except ValueError:
                    pass  # linked but not loaded yet — report the defaults

            external.append({
                "entity_id": entity_entry.entity_id,
                "name": entity_entry.name or entity_entry.original_name or entity_entry.entity_id,
                "linked": entity_entry.entity_id in linked_entity_ids,
                "supported_features": features,
                "provider_type": provider_type,
                "capabilities": capabilities,
                **settings,
            })

        connection.send_result(msg["id"], {"external_lists": external})
    except Exception as err:
        _handle_error(connection, msg["id"], err)


async def _async_forget_rejected(hass, old_url: str | None, new_url: str | None) -> None:
    """Clearing or replacing a picture rejects it — drop it from the library.

    Otherwise the next generation for that title would hand back the very
    image the user just got rid of.
    """
    if not _is_real_image(old_url) or old_url == new_url:
        return
    library = async_get_image_library(hass)
    if library is not None:
        # The file itself is reclaimed by _cleanup_orphan_image right after,
        # which checks whether any task still uses it.
        await library.async_forget(old_url, delete_file=False)


async def _async_remember_image(hass, title: str, url: str | None, shares: bool) -> None:
    """Keep a title-to-picture pair for later, if the list shares at all."""
    if not shares or not title or not _is_real_image(url):
        return
    library = async_get_image_library(hass)
    if library is not None:
        await library.async_remember(title, url)


def _is_real_image(url: str | None) -> bool:
    """Whether a task image may be handed to a same-titled task.

    The "generating" and "generation failed" placeholders are status, not
    pictures: sharing one would spread a spinner across the card and, worse,
    count as "this title already has an image".
    """
    return bool(url) and url.split("?")[0] not in PLACEHOLDER_IMAGE_URLS


async def _async_all_external_lists(
    hass, preloaded: tuple[str, list[dict], ExternalTaskOverlayStore] | None = None
) -> list[tuple[ExternalTaskOverlayStore, list[dict]]]:
    """Read every linked external list, merged with its overlay.

    Same-title image sharing has to match on titles, and an external task's
    title lives at the provider — so every linked list has to be read. The
    caller's own list is passed in as *preloaded* so it is not fetched twice,
    and a provider that is unreachable is skipped instead of failing the whole
    operation.
    """
    lists: list[tuple[ExternalTaskOverlayStore, list[dict]]] = []
    seen: set[str] = set()
    if preloaded:
        entity_id, tasks, overlay_store = preloaded
        lists.append((overlay_store, tasks))
        seen.add(entity_id)
    for store in list(hass.data.get(DOMAIN, {}).values()):
        if not isinstance(store, ExternalTaskOverlayStore) or store.entity_id in seen:
            continue
        seen.add(store.entity_id)
        try:
            tasks, _ = await _async_get_external_tasks(hass, store.entity_id)
        except Exception as err:  # noqa: BLE001 — one dead provider must not block the rest
            _LOGGER.debug(
                "Skipping external list %s while sharing an image: %s", store.entity_id, err
            )
            continue
        lists.append((store, tasks))
    return lists


async def _async_get_external_tasks(
    hass, entity_id: str, sub_tasks_as_tasks: bool = False
) -> tuple[list[dict], ExternalTaskOverlayStore]:
    """Read an external list and merge provider data with its local overlay.

    *sub_tasks_as_tasks*: sub-tasks the todo entity lists as tasks of their
    own (CalDAV) are among the tasks as well.
    """
    overlay_store = _get_overlay_store(hass, entity_id)
    adapter = _get_adapter(hass, entity_id)

    if adapter and not isinstance(adapter, GenericAdapter):
        external_items = await adapter.async_read_tasks()
        tasks = _merge_tasks_with_adapter_data(
            external_items, overlay_store, adapter.capabilities,
        )
    else:
        if adapter:
            await adapter.async_prepare_read()
        external_items = _get_external_todo_items(hass, entity_id, sub_tasks_as_tasks)
        features = 0
        state = hass.states.get(entity_id)
        if state and state.attributes:
            features = state.attributes.get("supported_features", 0)
        provider_owns_order = bool(features & 8)  # MOVE_TODO_ITEM
        tasks = _merge_tasks_with_overlays(external_items, overlay_store, provider_owns_order)
    return tasks, overlay_store


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/get_external_tasks",
        vol.Required("entity_id"): _val_entity_id,
        vol.Optional("sub_tasks_as_tasks", default=False): bool,
    }
)
@websocket_api.async_response
async def ws_get_external_tasks(hass, connection, msg):
    """Get tasks from an external todo entity, merged with overlay data."""
    try:
        tasks, overlay_store = await _async_get_external_tasks(
            hass, msg["entity_id"], msg["sub_tasks_as_tasks"])
        defaults = overlay_store.get_defaults()
        connection.send_result(msg["id"], {
            "tasks": tasks, "sections": overlay_store.sections,
            "tag_catalog": defaults["tag_catalog"],
            "reopen_on_complete": defaults["recurrence_reopen_on_complete"],
        })
    except Exception as err:
        _handle_error(connection, msg["id"], err)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/update_external_overlay",
        vol.Required("entity_id"): _val_entity_id,
        vol.Required("task_uid"): _val_task_uid,
        vol.Optional("priority"): vol.Any(vol.In(list(PRIORITY_LEVELS)), None),
        vol.Optional("due_time"): _val_time,
        vol.Optional("assigned_person"): vol.Any(str, None),
        vol.Optional("assigned_persons"): vol.All(list, vol.Length(max=MAX_ASSIGNEES_PER_TASK), [str]),
        vol.Optional("tags"): vol.All(list, vol.Length(max=MAX_TAGS_PER_TASK)),
        vol.Optional("reminders"): _val_reminders,
        vol.Optional("sort_order"): int,
        vol.Optional("recurrence_value"): vol.All(int, vol.Range(min=1, max=MAX_RECURRENCE_VALUE)),
        vol.Optional("recurrence_unit"): vol.Any(vol.In(list(VALID_RECURRENCE_UNITS)), None),
        vol.Optional("recurrence_enabled"): bool,
        vol.Optional("recurrence_type"): vol.In(["interval", "weekdays"]),
        vol.Optional("recurrence_weekdays"): vol.All(list, [vol.All(int, vol.Range(min=0, max=6))]),
        vol.Optional("recurrence_start_date"): _val_date,
        vol.Optional("recurrence_time"): _val_time,
        vol.Optional("recurrence_end_type"): vol.In(["none", "date", "count"]),
        vol.Optional("recurrence_end_date"): _val_date,
        vol.Optional("recurrence_max_count"): vol.Any(vol.All(int, vol.Range(min=1)), None),
        vol.Optional("recurrence_remaining_count"): vol.Any(vol.All(int, vol.Range(min=0)), None),
        vol.Optional("recurrence_month_pattern"): vol.Any(vol.In(["day_of_month", "nth_weekday"]), None),
        vol.Optional("recurrence_day_of_month"): vol.Any(vol.All(int, vol.Range(min=1, max=31)), "last", None),
        vol.Optional("recurrence_nth_week"): vol.Any(vol.All(int, vol.Range(min=1, max=4)), "last", None),
        vol.Optional("recurrence_anniversary"): _val_anniversary,
        vol.Optional("recurrence_anchor"): vol.In(list(VALID_RECURRENCE_ANCHORS)),
        vol.Optional("section_id"): vol.Any(_val_id, None),
        vol.Optional("image_url"): vol.Any(
            vol.All(str, vol.Length(max=MAX_IMAGE_URL_LENGTH)), None
        ),
    }
)
@websocket_api.async_response
async def ws_update_external_overlay(hass, connection, msg):
    """Update overlay fields for an external task."""
    try:
        overlay_store = _get_overlay_store(hass, msg["entity_id"])
        old_image_url = overlay_store.get_overlay(msg["task_uid"]).get("image_url")
        kwargs = {}
        for key in OVERLAY_FIELDS:
            if key in msg:
                kwargs[key] = msg[key]
        if kwargs.get("image_url"):
            # Same re-publish as the native path: a media-source id or signed
            # path would otherwise be stored verbatim and render as a broken
            # image.
            kwargs["image_url"] = await _async_publish_image_url(
                hass, connection, kwargs["image_url"]
            )
        overlay = await overlay_store.async_set_overlay(msg["task_uid"], **kwargs)
        if "image_url" in kwargs:
            await _async_forget_rejected(hass, old_image_url, kwargs["image_url"])
            # Same on an external list; the title comes from the merged view,
            # since the overlay itself does not hold one.
            title = ""
            try:
                tasks, _ = await _async_get_external_tasks(hass, msg["entity_id"])
                title = next(
                    (t["title"] for t in tasks if t["id"] == msg["task_uid"]), ""
                )
            except Exception:  # noqa: BLE001 - remembering is a nicety
                title = ""
            await _async_remember_image(
                hass, title, kwargs["image_url"],
                overlay_store.get_settings()["share_images"],
            )
            await _cleanup_orphan_image(hass, old_image_url, kwargs["image_url"])
        connection.send_result(msg["id"], overlay)
    except Exception as err:
        _handle_error(connection, msg["id"], err)


def _provider_sub_tasks(hass, entity_id: str, task_uid: str, sub_task_id: str) -> ProviderAdapter | None:
    """The adapter to change this sub-task through, or None for one that is
    kept locally - also on a provider that syncs them by now."""
    adapter = _get_adapter(hass, entity_id)
    if not adapter or not adapter.capabilities.can_sync_sub_items:
        return None
    local = _get_overlay_store(hass, entity_id).get_overlay(task_uid)["sub_items"]
    return None if any(sub["id"] == sub_task_id for sub in local) else adapter


async def async_reset_external_sub_tasks(hass, entity_id: str, task_uid: str, subs: list[dict]) -> None:
    """Open the sub-tasks of a recurring task again, wherever they are kept."""
    store = _get_overlay_store(hass, entity_id)
    local = store.get_overlay(task_uid)["sub_items"]
    if local:
        await store.async_set_overlay(
            task_uid, sub_items=[{**sub, "completed": False} for sub in local])
    kept = {sub["id"] for sub in local}
    for sub in subs:
        if sub["id"] in kept or not sub.get("completed"):
            continue
        try:
            await async_update_external_sub_task(hass, entity_id, task_uid, sub["id"], completed=False)
        except Exception as err:  # noqa: BLE001 - the task itself is open again
            _LOGGER.warning("Could not reopen sub-task '%s' on %s: %s", sub.get("title"), entity_id, err)


async def async_add_external_sub_task(hass, entity_id: str, task_uid: str, title: str) -> dict:
    """Add a sub-task on a linked list — the provider's own where it has
    them (Todoist), the overlay otherwise.

    Shared by the card and the services (issue #70).
    """
    adapter = _get_adapter(hass, entity_id)
    if adapter and adapter.capabilities.can_sync_sub_items:
        new_uid = await adapter.async_add_sub_task(task_uid, title)
        return {"id": new_uid, "title": title, "completed": False}
    return await _get_overlay_store(hass, entity_id).async_add_sub_task(task_uid, title)


async def async_update_external_sub_task(
    hass, entity_id: str, task_uid: str, sub_task_id: str, **kwargs
) -> dict:
    """Change a sub-task's title or completed state on a linked list."""
    adapter = _provider_sub_tasks(hass, entity_id, task_uid, sub_task_id)
    if adapter:
        await adapter.async_update_sub_task(sub_task_id, **kwargs)
        return {"id": sub_task_id, **kwargs}
    return await _get_overlay_store(hass, entity_id).async_update_sub_task(
        task_uid, sub_task_id, **kwargs
    )


async def async_delete_external_sub_task(
    hass, entity_id: str, task_uid: str, sub_task_id: str
) -> None:
    """Remove a sub-task from a task on a linked list."""
    adapter = _provider_sub_tasks(hass, entity_id, task_uid, sub_task_id)
    if adapter:
        await adapter.async_delete_sub_task(sub_task_id)
    else:
        await _get_overlay_store(hass, entity_id).async_delete_sub_task(task_uid, sub_task_id)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/add_external_sub_task",
        vol.Required("entity_id"): _val_entity_id,
        vol.Required("task_uid"): _val_task_uid,
        vol.Required("title"): _val_title,
    }
)
@websocket_api.async_response
async def ws_add_external_sub_task(hass, connection, msg):
    """Add a sub-task to an external task — via adapter or overlay."""
    try:
        sub = await async_add_external_sub_task(
            hass, msg["entity_id"], msg["task_uid"], msg["title"]
        )
        connection.send_result(msg["id"], sub)
    except Exception as err:
        _handle_error(connection, msg["id"], err)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/update_external_sub_task",
        vol.Required("entity_id"): _val_entity_id,
        vol.Required("task_uid"): _val_task_uid,
        vol.Required("sub_task_id"): _val_task_uid,  # the provider's own uid
        vol.Optional("title"): _val_title,
        vol.Optional("completed"): bool,
    }
)
@websocket_api.async_response
async def ws_update_external_sub_task(hass, connection, msg):
    """Update a sub-task — via adapter or overlay."""
    try:
        kwargs = {key: msg[key] for key in ("title", "completed") if key in msg}
        sub = await async_update_external_sub_task(
            hass, msg["entity_id"], msg["task_uid"], msg["sub_task_id"], **kwargs
        )
        connection.send_result(msg["id"], sub)
    except Exception as err:
        _handle_error(connection, msg["id"], err)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/delete_external_sub_task",
        vol.Required("entity_id"): _val_entity_id,
        vol.Required("task_uid"): _val_task_uid,
        vol.Required("sub_task_id"): _val_task_uid,  # the provider's own uid
    }
)
@websocket_api.async_response
async def ws_delete_external_sub_task(hass, connection, msg):
    """Delete a sub-task — via adapter or overlay."""
    try:
        await async_delete_external_sub_task(
            hass, msg["entity_id"], msg["task_uid"], msg["sub_task_id"]
        )
        connection.send_result(msg["id"])
    except Exception as err:
        _handle_error(connection, msg["id"], err)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/reorder_external_sub_tasks",
        vol.Required("entity_id"): _val_entity_id,
        vol.Required("task_uid"): _val_task_uid,
        vol.Required("sub_task_ids"): vol.All([_val_task_uid], vol.Length(max=MAX_REORDER_IDS)),
    }
)
@websocket_api.async_response
async def ws_reorder_external_sub_tasks(hass, connection, msg):
    """Reorder sub-tasks — via adapter or overlay."""
    try:
        entity_id = msg["entity_id"]
        adapter = _get_adapter(hass, entity_id)

        if adapter and adapter.capabilities.can_sync_sub_items:
            await adapter.async_reorder_sub_tasks(msg["task_uid"], msg["sub_task_ids"])
        else:
            overlay_store = _get_overlay_store(hass, entity_id)
            await overlay_store.async_reorder_sub_tasks(msg["task_uid"], msg["sub_task_ids"])

        connection.send_result(msg["id"])
    except Exception as err:
        _handle_error(connection, msg["id"], err)


# ---------------------------------------------------------------------------
#  Adapter-routed external commands (create / update / reorder)
# ---------------------------------------------------------------------------


def _external_entry_id(hass, entity_id: str) -> str | None:
    """Config-entry id of the external list linked to entity_id, if any."""
    for entry in hass.config_entries.async_entries(DOMAIN):
        if entry.data.get("type") == "external" and entry.data.get("entity_id") == entity_id:
            return entry.entry_id
    return None


def renamed_task_uid(hass, entity_id: str, task_uid: str) -> str | None:
    """The new uid of a task its provider replaced on a rename, if it did lately."""
    return hass.data.get(f"{DOMAIN}_renamed", {}).get((entity_id, str(task_uid)))


async def _follow_renamed_item(hass, entity_id: str, task_uid: str, title: str, before: set) -> str:
    """The uid of a task after it was renamed: the same one, or the new item's.

    When the provider has replaced the item (Bring! does on a rename), what
    Home Tasks kept for it and its places on the plans move to the new uid.
    """
    after = _get_external_todo_items(hass, entity_id)
    if any(str(i.get("uid")) == str(task_uid) for i in after):
        return task_uid
    fresh = [i for i in after if str(i.get("uid")) not in before]

    def _name(text) -> str:
        return " ".join(str(text or "").split()).casefold()

    # The new item carries the new name - as the provider writes it, which
    # need not be letter for letter what was sent ("milch " -> "Milch").
    named = [i for i in fresh if _name(i.get("summary")) == _name(title)]
    if len(named) == 1:
        new_uid = str(named[0].get("uid"))
    elif len(fresh) == 1:
        new_uid = str(fresh[0].get("uid"))   # the one item that appeared
    else:
        return task_uid
    renamed = hass.data.setdefault(f"{DOMAIN}_renamed", {})
    renamed[(entity_id, str(task_uid))] = new_uid
    while len(renamed) > 50:     # only the last few: a caller asks right away
        renamed.pop(next(iter(renamed)))
    await _get_overlay_store(hass, entity_id).async_move_overlay(str(task_uid), new_uid)
    entry_id = _external_entry_id(hass, entity_id)
    if entry_id:
        from . import _external_task_renamed
        from .plan import async_retarget
        _external_task_renamed(hass, entry_id, entity_id, str(task_uid), new_uid)
        await async_retarget(hass, (entry_id, task_uid), (entry_id, new_uid))
    _LOGGER.debug("%s made a new item of renamed task %s: %s", entity_id, task_uid, new_uid)
    return new_uid


def _split_assignees(fields: dict) -> list[str] | None:
    """Take assigned_persons out of a provider payload (issue #75).

    The provider only knows one assignee: fields keeps the primary as
    assigned_person, and the whole list - for the overlay - is returned.
    None when the payload names no list.
    """
    if "assigned_persons" not in fields:
        return None
    split = {"assigned_persons": validate_assigned_persons(fields.pop("assigned_persons"))}
    if fields.get("assigned_person"):
        split["assigned_person"] = validate_assigned_person(fields["assigned_person"])
    sync_assignee_fields(split)
    fields["assigned_person"] = split["assigned_person"]
    return split["assigned_persons"]


def _fire_external_task_event(
    hass, event_type: str, entity_id: str, task_uid: str, fields: dict, *, task: dict | None = None,
    actor: str | None = None, actor_user_id: str | None = None,
) -> None:
    """Fire a home_tasks_<event_type> event for an external-list task.

    External tasks live on the linked todo entity and are mutated through the
    provider adapter, which bypasses the native store's on_task_* callbacks — so
    we fire the same events here for parity with native lists (issue #27).

    Event data is taken from the merged task snapshot (``task``) when given so
    completion events carry title/assignee/due/tags like native; the WS payload
    (``fields``) overrides it for the values the caller just changed.
    """
    src = dict(task or {})  # merged snapshot: title, assigned_person, due_date, tags …
    for key in ("title", "assigned_person", "assigned_persons", "due_date", "tags"):
        if key in fields:
            src[key] = fields[key]
    if "assigned_person" in fields and "assigned_persons" not in fields:
        # assigned_person alone is the single assignee, as everywhere else.
        src["assigned_persons"] = []
    data: dict = {"task_id": task_uid, "task_title": src.get("title") or "", "entity_id": entity_id}
    entry_id = _external_entry_id(hass, entity_id)
    if entry_id:
        data["entry_id"] = entry_id
    if src.get("due_date"):
        data["due_date"] = src["due_date"]
    if src.get("tags"):
        data["tags"] = src["tags"]
    if src.get("assigned_person"):
        data["assigned_person"] = src["assigned_person"]
    people = task_assignees(src)
    if people:
        data["assigned_persons"] = people
    context = None
    if event_type == "task_completed":
        from . import completed_by_data
        data.update(completed_by_data(hass, actor, actor_user_id))
        if actor_user_id:
            context = Context(user_id=actor_user_id)
    hass.bus.async_fire(f"{DOMAIN}_{event_type}", data, context=context)


async def async_create_external_task(
    hass, entity_id: str, fields: dict, apply_defaults: bool = True,
    user_id: str | None = None,
) -> str | None:
    """Create a task on a linked external list and return its new uid.

    Shared by the WebSocket command and the add_task service (issue #63):
    the list's defaults, the adapter, the overlay and the created event all
    belong to creating a task, wherever the call came from. A copy of an
    existing task passes apply_defaults=False: it is meant to be that task
    again, not a new one dressed in the list's defaults. user_id is the user
    creating it: their person takes the place of current_user in the
    default assignees.
    """
    adapter = _get_adapter(hass, entity_id)

    # List-level defaults, same rule as the native path: fill only what
    # the caller left out, and do it before the adapter runs so a provider
    # that syncs labels or priority gets them too.
    # An unlinked external entity has no overlay store, and no defaults.
    try:
        overlay_store = _get_overlay_store(hass, entity_id)
    except ValueError:
        overlay_store = None
    default_section = None
    if overlay_store is not None and apply_defaults:
        defaults = overlay_store.get_defaults()
        # The default assignees only for a task the caller named nobody for.
        if (fields.get("assigned_person") is None and not fields.get("assigned_persons")
                and defaults["assignees"]):
            people = resolve_current_user(defaults["assignees"], person_of_user(hass, user_id))
            if people:
                fields["assigned_persons"] = people
        # Presence, not truthiness: "reminders": [] is the caller saying
        # "this one gets none", the same as on a native list.
        if "reminders" not in fields and defaults["reminders"]:
            fields["reminders"] = list(defaults["reminders"])
        if "tags" not in fields and defaults["tags"]:
            fields["tags"] = list(defaults["tags"])
        if fields.get("priority") is None and defaults["priority"]:
            fields["priority"] = defaults["priority"]
        # Sections are ours alone - no provider knows about them, so this
        # one goes straight into the overlay below.
        if defaults["section_id"] and any(
            s["id"] == defaults["section_id"] for s in overlay_store.sections
        ):
            default_section = defaults["section_id"]

    # Several assignees (issue #75): the provider only knows one, so it gets
    # the primary and the full list lives in the overlay.
    people = _split_assignees(fields)

    if adapter:
        new_uid, adapter_unsynced = await adapter.async_create_task(fields)
    else:
        # Fallback: generic create via todo.add_item
        generic = GenericAdapter(hass, entity_id, {})
        new_uid, adapter_unsynced = await generic.async_create_task(fields)

    # Store overlay fields: the adapter's unsynced set (fields the
    # provider couldn't accept) PLUS the fields that home_tasks keeps
    # locally regardless of adapter (reminders for non-reminder-syncing
    # adapters, recurrence bookkeeping).
    if new_uid and adapter:  # overlay store only exists for registered externals
        overlay_store = _get_overlay_store(hass, entity_id)
        overlay_fields: dict = dict(adapter_unsynced) if adapter_unsynced else {}
        if not adapter.capabilities.can_sync_reminders and fields.get("reminders"):
            overlay_fields.setdefault("reminders", fields["reminders"])
        for key in ("recurrence_end_type", "recurrence_max_count", "recurrence_remaining_count"):
            if key in fields:
                overlay_fields.setdefault(key, fields[key])
        if default_section:
            overlay_fields.setdefault("section_id", default_section)
        if people is not None:
            overlay_fields.pop("assigned_person", None)
            overlay_fields["assigned_persons"] = people
        # Only persist keys the overlay store knows about
        overlay_kwargs = {k: v for k, v in overlay_fields.items() if k in OVERLAY_FIELDS}
        if overlay_kwargs:
            await overlay_store.async_set_overlay(new_uid, **overlay_kwargs)
    elif adapter_unsynced:
        _LOGGER.warning(
            "Created external task on %s but could not discover UID; "
            "overlay fields lost: %s",
            entity_id, list(adapter_unsynced.keys()),
        )
    # Fire created for every provider — even when the generic adapter can't
    # resolve a UID, the title + entity are still useful to automations.
    _fire_external_task_event(
        hass, "task_created", entity_id, new_uid or "",
        fields if people is None else {**fields, "assigned_persons": people},
    )
    return new_uid


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/create_external_task",
        vol.Required("entity_id"): _val_entity_id,
        vol.Required("title"): _val_title,
        vol.Optional("notes"): vol.All(str, vol.Length(max=5000)),
        vol.Optional("due_date"): _val_date,
        vol.Optional("due_time"): _val_time,
        vol.Optional("priority"): vol.Any(vol.In(list(PRIORITY_LEVELS)), None),
        vol.Optional("tags"): vol.All(list, vol.Length(max=MAX_TAGS_PER_TASK)),
        vol.Optional("assigned_person"): vol.Any(str, None),
        vol.Optional("assigned_persons"): vol.All(list, vol.Length(max=MAX_ASSIGNEES_PER_TASK), [str]),
        vol.Optional("reminders"): _val_reminders,
        vol.Optional("recurrence_enabled"): bool,
        vol.Optional("recurrence_type"): vol.In(["interval", "weekdays"]),
        vol.Optional("recurrence_value"): vol.All(int, vol.Range(min=1, max=MAX_RECURRENCE_VALUE)),
        vol.Optional("recurrence_unit"): vol.Any(vol.In(list(VALID_RECURRENCE_UNITS)), None),
        vol.Optional("recurrence_weekdays"): vol.All(list, [vol.All(int, vol.Range(min=0, max=6))]),
        vol.Optional("recurrence_start_date"): _val_date,
        vol.Optional("recurrence_time"): _val_time,
        vol.Optional("recurrence_end_date"): _val_date,
        vol.Optional("recurrence_month_pattern"): vol.Any(vol.In(["day_of_month", "nth_weekday"]), None),
        vol.Optional("recurrence_day_of_month"): vol.Any(vol.All(int, vol.Range(min=1, max=31)), "last", None),
        vol.Optional("recurrence_nth_week"): vol.Any(vol.All(int, vol.Range(min=1, max=4)), "last", None),
        vol.Optional("recurrence_anniversary"): _val_anniversary,
        vol.Optional("recurrence_anchor"): vol.In(list(VALID_RECURRENCE_ANCHORS)),
    }
)
@websocket_api.async_response
async def ws_create_external_task(hass, connection, msg):
    """Create a task via the provider adapter."""
    try:
        fields = {k: v for k, v in msg.items() if k not in ("id", "type", "entity_id")}
        new_uid = await async_create_external_task(
            hass, msg["entity_id"], fields, user_id=connection.user.id if connection.user else None,
        )
        connection.send_result(msg["id"], {"uid": new_uid})
    except Exception as err:
        _handle_error(connection, msg["id"], err)


async def async_update_external_task(
    hass, entity_id: str, task_uid: str, fields: dict,
    actor: str | None = None, actor_user_id: str | None = None,
) -> tuple[dict, str]:
    """Apply an update to a task on a linked external list.

    The provider takes what it can; the rest goes to the overlay, and the
    native-parity events (and overlay-driven recurrence) are fired here so
    every caller gets them - the card over WebSocket, and the services
    (issue #63), which used to refuse external lists outright.

    Returns the fields the provider could not take, so a caller can say what
    was kept locally, and the task's uid afterwards: a provider that makes a
    new item of a renamed one (Bring!) gives it a new one, which whatever the
    caller does next with the task needs.
    """
    if "completed" not in fields:
        return await _async_update_external_task(hass, entity_id, task_uid, fields, actor, actor_user_id)
    unsynced: dict = {}
    if "title" in fields:
        # The rename first: the tick below is then guarded under the uid the
        # task has once the provider is done with the rename.
        rest = {k: v for k, v in fields.items() if k != "completed"}
        fields = {"completed": fields["completed"]}
        unsynced, task_uid = await _async_update_external_task(
            hass, entity_id, task_uid, rest, actor, actor_user_id)
    # Ours: the watcher of the provider's own app (external_watch) leaves
    # this tick or reopen to the code below, however long the provider takes.
    from .external_watch import own_change
    with own_change(hass, entity_id, task_uid):
        more, task_uid = await _async_update_external_task(
            hass, entity_id, task_uid, fields, actor, actor_user_id)
    return {**unsynced, **more}, task_uid


async def _async_update_external_task(
    hass, entity_id: str, task_uid: str, fields: dict,
    actor: str | None, actor_user_id: str | None,
) -> tuple[dict, str]:
    adapter = _get_adapter(hass, entity_id)

    # Several assignees (issue #75): the provider gets the primary, the
    # overlay keeps everyone (written after the provider's leftovers, so an
    # echoed assigned_person can't collapse the list back to one).
    fields = dict(fields)
    people = _split_assignees(fields)

    # Some providers (Bring!) make a new item of a renamed one: what was there
    # before tells the new item from the old.
    before: set[str] = set()
    if "title" in fields:
        try:
            before = {str(i.get("uid")) for i in _get_external_todo_items(hass, entity_id)}
        except ValueError:
            pass  # no state to read: the update decides, not this lookout

    if adapter:
        unsynced = await adapter.async_update_task(task_uid, fields)
    else:
        generic = GenericAdapter(hass, entity_id, {})
        unsynced = await generic.async_update_task(task_uid, fields)

    if str(task_uid) in before:
        task_uid = await _follow_renamed_item(hass, entity_id, task_uid, fields["title"], before)

    if people is not None:
        unsynced = {k: v for k, v in (unsynced or {}).items() if k != "assigned_person"}
        await _get_overlay_store(hass, entity_id).async_set_overlay(task_uid, assigned_persons=people)

    # Store unsynced fields in overlay
    if unsynced:
        overlay_store = _get_overlay_store(hass, entity_id)
        overlay_kwargs = {}
        for key in OVERLAY_FIELDS:
            if key in unsynced:
                overlay_kwargs[key] = unsynced[key]
        if overlay_kwargs:
            await overlay_store.async_set_overlay(task_uid, **overlay_kwargs)

    # Fire native-parity events so automations work for external lists too
    # (issue #27): the adapter path bypasses the store's on_task_* callbacks.
    if "completed" in fields:
        merged = None
        try:
            ostore = _get_overlay_store(hass, entity_id)
            merged = next(
                (t for t in _merge_tasks_with_overlays(
                    _get_external_todo_items(hass, entity_id, include_sub_tasks=True), ostore)
                 if str(t.get("id")) == str(task_uid)),
                None,
            )
        except Exception:  # noqa: BLE001
            merged = None
        event_type = "task_completed" if fields["completed"] else "task_reopened"
        _fire_external_task_event(
            hass, event_type, entity_id, task_uid, fields, task=merged,
            actor=actor, actor_user_id=actor_user_id,
        )
        # Overlay-driven recurrence (issue #27): on completion schedule the
        # reopen (skipped for providers that own recurrence); on a manual
        # reopen, cancel any pending reopen timer.
        from . import _cancel_recurrence, _handle_external_recurrence_completion
        if fields["completed"]:
            entry_id = _external_entry_id(hass, entity_id)
            if entry_id:
                await _handle_external_recurrence_completion(hass, entry_id, entity_id, task_uid)
        else:
            _cancel_recurrence(hass, task_uid)
            # Clear the recurrence completion stamp so a manually reopened
            # task isn't seen as still-completed by startup recovery / UI.
            if merged and merged.get("completed_at"):
                await _get_overlay_store(hass, entity_id).async_set_overlay(
                    task_uid, completed_at=None, recreate=None, **_undo_count_off(merged)
                )
    return unsynced or {}, task_uid


def _undo_count_off(task: dict) -> dict:
    """The overlay fields that give back the occurrence a completion counted
    off (end after N times), for a manual reopen - parity with the native
    Store._rollback_advanced_due. Only called when the task carries the
    completion stamp, which _handle_external_recurrence_completion sets in
    the same write as the count."""
    if task.get("recurrence_end_type") != "count" or task.get("recurrence_remaining_count") is None:
        return {}
    remaining = task["recurrence_remaining_count"]
    out = {"recurrence_remaining_count": remaining + 1}
    if task.get("recurrence_max_count"):
        out["recurrence_remaining_count"] = min(remaining + 1, task["recurrence_max_count"])
    if remaining == 0 and not task.get("recurrence_enabled"):
        out["recurrence_enabled"] = True  # the last completion had switched it off
    return out


async def async_duplicate_external_task(
    hass, entity_id: str, task_uid: str, assigned_person: str | None = None
) -> str | None:
    """An independent copy of a task on a linked list, optionally reassigned.

    Mirrors HomeTasksStore.async_duplicate_task: everything the source has
    comes along - title, notes, due, priority, tags, reminders, recurrence,
    section, picture, and fresh open copies of the sub-tasks - and the copy
    starts open. The provider decides where it lands; "right after the
    source" is not a promise a remote list can keep.
    """
    tasks, overlay_store = await _async_get_external_tasks(hass, entity_id)
    source = next((t for t in tasks if str(t.get("id")) == str(task_uid)), None)
    if source is None:
        raise ValueError(f"Task {task_uid} not found in {entity_id}")

    # The merged view fills every field the task does not set with its
    # default (recurrence_type "interval" on a task that never recurs, and
    # so on). Those are not the source's data and must not become the
    # copy's overlay.
    blank = _empty_overlay()
    fields: dict = {"title": source.get("title") or ""}
    for key in ("notes", "due_date", "due_time", "priority", "tags", "reminders", *RECURRENCE_FIELDS):
        value = source.get(key)
        if value in (None, "", []) or (key in blank and value == blank[key]):
            continue
        fields[key] = list(value) if isinstance(value, list) else value
    if fields.get("recurrence_enabled") and source.get("recurrence_max_count") is not None:
        fields["recurrence_remaining_count"] = source["recurrence_max_count"]
    # The explicit assignee wins, including "nobody" - that is what
    # duplicate-for-someone-else is for.
    fields["assigned_person"] = validate_assigned_person(assigned_person)
    if assigned_person and assigned_person == source.get("assigned_person"):
        fields["assigned_persons"] = task_assignees(source)

    # No list defaults: a copy is the source again, not a fresh task.
    new_uid = await async_create_external_task(hass, entity_id, fields, apply_defaults=False)
    if not new_uid:
        # The provider has the bare copy but never told us its id, so the
        # section, picture and sub-tasks cannot follow. Saying "done" here
        # would hide that; the caller reloads and sees what did arrive.
        raise ValueError(
            f"{entity_id} created the copy but did not report its id; "
            "section, picture and sub-tasks were not copied"
        )

    # What the create path does not carry: the section and the picture are
    # ours alone, the sub-tasks go wherever this provider keeps them.
    extras: dict = {}
    if source.get("section_id"):
        extras["section_id"] = source["section_id"]
    if _is_real_image(source.get("image_url")):
        extras["image_url"] = source["image_url"]
    if extras:
        await overlay_store.async_set_overlay(new_uid, **extras)
    for sub in source.get("sub_items") or []:
        if sub.get("title"):
            await async_add_external_sub_task(hass, entity_id, new_uid, sub["title"])
    return new_uid


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/duplicate_external_task",
        vol.Required("entity_id"): _val_entity_id,
        vol.Required("task_uid"): _val_task_uid,
        vol.Optional("assigned_person"): vol.Any(str, None),
    }
)
@websocket_api.async_response
async def ws_duplicate_external_task(hass, connection, msg):
    """Duplicate a task on a linked list, optionally reassigning it."""
    try:
        new_uid = await async_duplicate_external_task(
            hass, msg["entity_id"], msg["task_uid"], msg.get("assigned_person")
        )
        connection.send_result(msg["id"], {"uid": new_uid})
    except Exception as err:
        _handle_error(connection, msg["id"], err)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/update_external_task",
        vol.Required("entity_id"): _val_entity_id,
        vol.Required("task_uid"): _val_task_uid,
        vol.Optional("title"): _val_title,
        vol.Optional("completed"): bool,
        vol.Optional("notes"): vol.All(str, vol.Length(max=5000)),
        vol.Optional("due_date"): _val_date,
        vol.Optional("due_time"): _val_time,
        vol.Optional("priority"): vol.Any(vol.In(list(PRIORITY_LEVELS)), None),
        vol.Optional("tags"): vol.All(list, vol.Length(max=MAX_TAGS_PER_TASK)),
        vol.Optional("assigned_person"): vol.Any(str, None),
        vol.Optional("assigned_persons"): vol.All(list, vol.Length(max=MAX_ASSIGNEES_PER_TASK), [str]),
        vol.Optional("reminders"): _val_reminders,
        vol.Optional("sort_order"): int,
        vol.Optional("recurrence_enabled"): bool,
        vol.Optional("recurrence_type"): vol.In(["interval", "weekdays"]),
        vol.Optional("recurrence_value"): vol.All(int, vol.Range(min=1, max=MAX_RECURRENCE_VALUE)),
        vol.Optional("recurrence_unit"): vol.Any(vol.In(list(VALID_RECURRENCE_UNITS)), None),
        vol.Optional("recurrence_weekdays"): vol.All(list, [vol.All(int, vol.Range(min=0, max=6))]),
        vol.Optional("recurrence_start_date"): _val_date,
        vol.Optional("recurrence_time"): _val_time,
        vol.Optional("recurrence_end_type"): vol.In(["none", "date", "count"]),
        vol.Optional("recurrence_end_date"): _val_date,
        vol.Optional("recurrence_max_count"): vol.Any(vol.All(int, vol.Range(min=1)), None),
        vol.Optional("recurrence_remaining_count"): vol.Any(vol.All(int, vol.Range(min=0)), None),
        vol.Optional("recurrence_month_pattern"): vol.Any(vol.In(["day_of_month", "nth_weekday"]), None),
        vol.Optional("recurrence_day_of_month"): vol.Any(vol.All(int, vol.Range(min=1, max=31)), "last", None),
        vol.Optional("recurrence_nth_week"): vol.Any(vol.All(int, vol.Range(min=1, max=4)), "last", None),
        vol.Optional("recurrence_anniversary"): _val_anniversary,
        vol.Optional("recurrence_anchor"): vol.In(list(VALID_RECURRENCE_ANCHORS)),
    }
)
@websocket_api.async_response
async def ws_update_external_task(hass, connection, msg):
    """Update a task via the provider adapter.  Unsynced fields go to overlay."""
    try:
        fields = {k: v for k, v in msg.items() if k not in ("id", "type", "entity_id", "task_uid")}
        unsynced, uid = await async_update_external_task(
            hass, msg["entity_id"], msg["task_uid"], fields,
            actor=connection.user.name if connection.user else None,
            actor_user_id=connection.user.id if connection.user else None,
        )
        connection.send_result(msg["id"], {"unsynced": list(unsynced.keys()), "uid": uid})
    except Exception as err:
        _handle_error(connection, msg["id"], err)


async def async_reorder_external_tasks(hass, entity_id: str, task_uids: list[str]) -> bool:
    """Put a linked list's tasks in this order; True if the provider took it."""
    adapter = _get_adapter(hass, entity_id)
    handled = False
    if adapter:
        handled = await adapter.async_reorder_tasks(task_uids)
    if not handled:
        # Fallback: store order in overlay
        overlay_store = _get_overlay_store(hass, entity_id)
        for i, uid in enumerate(task_uids):
            await overlay_store.async_set_overlay(uid, sort_order=i)
    return handled


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/reorder_external_tasks",
        vol.Required("entity_id"): _val_entity_id,
        vol.Required("task_uids"): vol.All([_val_task_uid], vol.Length(max=MAX_REORDER_IDS)),
    }
)
@websocket_api.async_response
async def ws_reorder_external_tasks(hass, connection, msg):
    """Reorder tasks via the provider adapter."""
    try:
        handled = await async_reorder_external_tasks(hass, msg["entity_id"], msg["task_uids"])
        connection.send_result(msg["id"], {"provider_handled": handled})
    except Exception as err:
        _handle_error(connection, msg["id"], err)


# ---------------------------------------------------------------------------
#  External overlay commands (backward compat + cleanup)
# ---------------------------------------------------------------------------


async def async_delete_external_overlay(hass, entity_id: str, task_uid: str) -> None:
    """What Home Tasks keeps for a linked task, gone with the task."""
    overlay_store = _get_overlay_store(hass, entity_id)
    old_image_url = overlay_store.get_overlay(task_uid).get("image_url")
    await overlay_store.async_delete_overlay(task_uid)
    await _cleanup_orphan_image(hass, old_image_url, None)
    # Cancel any pending reminder/recurrence timers so they don't fire (and
    # leak) for a task that no longer exists.
    from . import _cancel_recurrence, _cancel_reminders
    _cancel_reminders(hass, task_uid)
    _cancel_recurrence(hass, task_uid)
    # The todo entity deleted the task alone; sub-tasks that are tasks of
    # their own at the provider go too.
    adapter = _get_adapter(hass, entity_id)
    if getattr(adapter, "enriches_items", False) is True:
        await adapter.async_task_deleted(task_uid)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/delete_external_overlay",
        vol.Required("entity_id"): _val_entity_id,
        vol.Required("task_uid"): _val_task_uid,
    }
)
@websocket_api.async_response
async def ws_delete_external_overlay(hass, connection, msg):
    """Delete overlay data for an external task (cleanup after deletion)."""
    try:
        await async_delete_external_overlay(hass, msg["entity_id"], msg["task_uid"])
        connection.send_result(msg["id"])
    except Exception as err:
        _handle_error(connection, msg["id"], err)


# --- Sections (work for both native lists via list_id and external lists via entity_id) ---


_val_icon = vol.Any(vol.All(str, vol.Length(min=1, max=64)), None)
_val_section_name = vol.All(str, vol.Length(min=1, max=100))


_SECTION_TARGET = _TARGET


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/get_sections",
        **_SECTION_TARGET,
    }
)
@websocket_api.async_response
async def ws_get_sections(hass, connection, msg):
    """Return sections for a list."""
    try:
        store = _get_target_store(hass, msg)
        connection.send_result(msg["id"], {"sections": store.sections})
    except Exception as err:
        _handle_error(connection, msg["id"], err)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/add_section",
        vol.Required("name"): _val_section_name,
        vol.Optional("icon"): _val_icon,
        **_SECTION_TARGET,
    }
)
@websocket_api.async_response
async def ws_add_section(hass, connection, msg):
    """Create a new section."""
    try:
        store = _get_target_store(hass, msg)
        section = await store.async_add_section(msg["name"], icon=msg.get("icon"))
        connection.send_result(msg["id"], section)
    except Exception as err:
        _handle_error(connection, msg["id"], err)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/update_section",
        vol.Required("section_id"): _val_id,
        vol.Optional("name"): _val_section_name,
        vol.Optional("icon"): _val_icon,
        **_SECTION_TARGET,
    }
)
@websocket_api.async_response
async def ws_update_section(hass, connection, msg):
    """Update a section's name and/or icon."""
    try:
        store = _get_target_store(hass, msg)
        kwargs = {}
        if "name" in msg:
            kwargs["name"] = msg["name"]
        if "icon" in msg:
            kwargs["icon"] = msg["icon"]
        section = await store.async_update_section(msg["section_id"], **kwargs)
        connection.send_result(msg["id"], section)
    except Exception as err:
        _handle_error(connection, msg["id"], err)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/delete_section",
        vol.Required("section_id"): _val_id,
        **_SECTION_TARGET,
    }
)
@websocket_api.async_response
async def ws_delete_section(hass, connection, msg):
    """Delete a section; tasks fall back to section_id=None."""
    try:
        store = _get_target_store(hass, msg)
        await store.async_delete_section(msg["section_id"])
        connection.send_result(msg["id"])
    except Exception as err:
        _handle_error(connection, msg["id"], err)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/reorder_sections",
        vol.Required("section_ids"): vol.All(list, vol.Length(max=MAX_REORDER_IDS), [_val_id]),
        **_SECTION_TARGET,
    }
)
@websocket_api.async_response
async def ws_reorder_sections(hass, connection, msg):
    """Reorder sections."""
    try:
        store = _get_target_store(hass, msg)
        await store.async_reorder_sections(msg["section_ids"])
        connection.send_result(msg["id"])
    except Exception as err:
        _handle_error(connection, msg["id"], err)


# ---------------------------------------------------------------------------
# Image generation
# ---------------------------------------------------------------------------

def _local_image_name(url: str | None) -> str | None:
    """Bare filename if url is one of our public /local/home_tasks/ images, else None."""
    if not url:
        return None
    path = url.split("?")[0]
    prefix = "/local/home_tasks/"
    return path[len(prefix):] if path.startswith(prefix) else None


def _is_private_host(host: str | None) -> bool:
    """True if host is a private/loopback IP (LAN address). Named hosts → False."""
    if not host:
        return False
    try:
        import ipaddress
        ip = ipaddress.ip_address(host)
        return ip.is_private or ip.is_loopback
    except ValueError:
        return False


async def _cleanup_orphan_image(hass, old_url: str | None, new_url: str | None) -> None:
    """Delete an old public www image once no task references it any more.

    Bounds growth of config/www/home_tasks: when a task's image changes or is
    removed, the previous /local/home_tasks/<file> is deleted — unless another
    task in any list still points at it (same-title tasks share one file).
    """
    old_name = _local_image_name(old_url)
    if not old_name or old_name == _local_image_name(new_url):
        return
    # A truthy new value that isn't one of our public files means the re-save
    # failed (it returned the raw media-source:// / http URL) — keep the old file
    # as a fallback. (new_url is None for an explicit removal, which still reclaims it.)
    if new_url and _local_image_name(new_url) is None:
        return
    for s in hass.data.get(DOMAIN, {}).values():
        if isinstance(s, ExternalTaskOverlayStore):
            tasks = s.get_all_overlays().values()
        elif hasattr(s, "tasks"):
            # Membership only — read the raw list instead of the .tasks property,
            # which builds a freshly-sorted copy on every access.
            raw = getattr(s, "_data", None)
            tasks = raw["tasks"] if isinstance(raw, dict) and "tasks" in raw else s.tasks
        else:
            continue
        for t in tasks:
            if _local_image_name(t.get("image_url")) == old_name:
                return  # still referenced — keep the file
    # The library may still hand the file out for that title on the next
    # generation; it drops its own entries (forget, eviction) before asking
    # here, so one that is left is still wanted.
    library = async_get_image_library(hass)
    if library is not None and any(
        _local_image_name(url) == old_name for url in library.entries
    ):
        return
    import os
    path = hass.config.path("www", "home_tasks", old_name)
    thumb = os.path.splitext(path)[0] + "_thumb.webp"

    def _rm() -> None:
        for p in (path, thumb):
            try:
                os.remove(p)
            except OSError:
                pass

    await hass.async_add_executor_job(_rm)


# ---------------------------------------------------------------------------
#  Thumbnails — small WebP copies so tile grids load fast (the full PNGs the
#  AI / media picker produce are ~1-2 MB each).  Thumb path is derived by
#  convention: <base>.<ext> -> <base>_thumb.webp (no task-schema change).
# ---------------------------------------------------------------------------

_MAX_THUMB_PX = 512


def _make_thumbnail(src_path: str) -> None:
    """Write a downscaled WebP thumbnail next to src_path as <base>_thumb.webp."""
    import os
    from PIL import Image

    thumb_path = os.path.splitext(src_path)[0] + "_thumb.webp"
    with Image.open(src_path) as im:
        if im.mode not in ("RGB", "RGBA"):
            im = im.convert("RGBA")
        im.thumbnail((_MAX_THUMB_PX, _MAX_THUMB_PX))
        im.save(thumb_path, "WEBP", quality=80, method=4)


async def _save_thumbnail(hass, dest: str) -> None:
    """Generate a thumbnail for a freshly-saved image; best-effort (never raises)."""
    try:
        await hass.async_add_executor_job(_make_thumbnail, dest)
    except Exception as err:  # noqa: BLE001
        _LOGGER.debug("Thumbnail generation failed for %s: %s", dest, err)


async def _backfill_thumbnails(hass) -> None:
    """One-time: create thumbnails for existing public images that lack one."""
    import os
    www_dir = hass.config.path("www", "home_tasks")

    def _scan() -> None:
        if not os.path.isdir(www_dir):
            return
        for fn in os.listdir(www_dir):
            base, _ext = os.path.splitext(fn)
            if base.endswith("_thumb"):
                continue  # already a thumbnail
            if os.path.exists(os.path.join(www_dir, base + "_thumb.webp")):
                continue
            try:
                _make_thumbnail(os.path.join(www_dir, fn))
            except Exception:  # noqa: BLE001
                pass  # skip non-images / unreadable files

    try:
        await hass.async_add_executor_job(_scan)
    except Exception as err:  # noqa: BLE001
        _LOGGER.debug("Thumbnail backfill failed: %s", err)


async def _async_publish_image_url(hass, connection, url: str | None) -> str | None:
    """Return a public /local URL for a picked image, copying it if needed.

    media-source:// URIs are copied off disk and internal signed paths are
    downloaded, so the card can load the image without auth and it does not
    expire with the token that issued it. Values that are already public
    (/local/home_tasks/...) or external are returned unchanged. Every route
    that accepts a user-picked image_url has to go through here — native and
    external alike, or the card ends up rendering an unusable URI.
    """
    if not url or not (
        url.startswith("media-source://")
        or (url.startswith("/") and not url.split("?")[0].startswith("/local/home_tasks/"))
    ):
        return url
    import hashlib
    import os

    clean = url.split("?")[0]
    ext = os.path.splitext(clean)[1] or ".png"
    fn = f"{hashlib.sha1(clean.encode()).hexdigest()[:16]}{ext}"
    return await _save_image_to_public_media(hass, connection, url, fn)


async def _save_image_to_public_media(hass, connection, image_url: str, filename: str) -> str:
    """Download an image URL and save it to the public media dir.

    Handles HA-internal paths (auth-required), external https:// URLs (may expire),
    and media-source:// URIs (only renderable by native HA apps).
    Returns a /local/home_tasks/<filename> URL (public www, no auth, no expiry)
    accessible on all devices.
    Falls back to the original URL on any error.
    """
    import os
    from homeassistant.helpers.aiohttp_client import async_get_clientsession

    if not image_url:
        return image_url

    # Already saved to our local directory — nothing to do.
    # Strip any ?v= query param before checking so versioned URLs don't slip through.
    if image_url.split("?")[0].startswith("/local/home_tasks/"):
        return image_url

    try:
        www_dir = hass.config.path("www", "home_tasks")
        await hass.async_add_executor_job(os.makedirs, www_dir, 0o755, True)
        dest = os.path.join(www_dir, filename)

        session = async_get_clientsession(hass, verify_ssl=False)

        # Resolve media-source:// URIs (returned by HA's ai_task integration)
        # to an actual HTTP URL before downloading.
        if image_url.startswith("media-source://"):
            try:
                from homeassistant.components.media_source import async_resolve_media
                resolved = await async_resolve_media(hass, image_url, None)
            except Exception as resolve_err:  # noqa: BLE001
                _LOGGER.warning("Failed to resolve media source %s: %s", image_url, resolve_err)
                return image_url
            # Prefer copying the file straight off disk — no HTTP request, so no
            # dependency on a signed URL (those die the moment their issuing
            # refresh token is removed). Fall back to the resolved URL otherwise.
            src_path = getattr(resolved, "path", None)
            if src_path:
                import shutil
                try:
                    await hass.async_add_executor_job(shutil.copyfile, str(src_path), dest)
                    await _save_thumbnail(hass, dest)
                    return f"/local/home_tasks/{filename}"
                except Exception as copy_err:  # noqa: BLE001
                    _LOGGER.warning("Failed to copy media file %s: %s", src_path, copy_err)
                    return image_url
            image_url = resolved.url

        # Determine the download URL and headers
        if image_url.startswith(("http://", "https://")):
            # Fully-qualified URL.  Could be external (OpenAI CDN) or an internal
            # HA URL (e.g. ai_task may return http://<host>[:port]/ai_task/image/
            # ...?authSig=...).  We recognise the internal case by the path HA
            # serves (or our own host/port) and always fetch it via the 127.0.0.1
            # loopback on the real internal server port + a Bearer token.  That
            # works no matter how HA is exposed — LAN IP, a custom port, or a
            # reverse-proxied domain (where there is no port to compare).
            from urllib.parse import urlparse, urlunparse
            parsed = urlparse(image_url)
            try:
                ha_port = hass.http.server_port
            except AttributeError:
                ha_port = 8123
            # Internal = points at THIS HA instance. Cheap checks first (loopback,
            # our server port, or a private/LAN IP); only consult get_url() — which
            # can trigger cloud remote-UI resolution — as a fallback for named
            # hosts. Matching on path prefix alone is unsafe (an external CDN URL
            # like https://cdn.x/media/y.png would be wrongly rewritten to loopback).
            host = parsed.hostname
            is_internal = (
                host in ("127.0.0.1", "localhost")
                or parsed.port == ha_port
                or _is_private_host(host)
            )
            if not is_internal and host:
                ha_hosts: set = set()
                try:
                    from homeassistant.helpers.network import get_url
                    for _pref in (False, True):
                        try:
                            ha_hosts.add(urlparse(get_url(hass, prefer_external=_pref)).hostname)
                        except Exception:  # noqa: BLE001
                            pass
                except Exception:  # noqa: BLE001
                    pass
                is_internal = host in ha_hosts
            if is_internal:
                if connection is None:
                    _LOGGER.debug("No websocket connection; cannot download %s", image_url)
                    return image_url
                refresh_token = hass.auth.async_get_refresh_token(connection.refresh_token_id)
                if refresh_token is None:
                    _LOGGER.warning("No refresh token available for internal URL download")
                    return image_url
                access_token = hass.auth.async_create_access_token(refresh_token)
                use_ssl = bool(getattr(hass.http, "ssl_certificate", None))
                scheme = "https" if use_ssl else "http"
                download_url = urlunparse((
                    scheme, f"127.0.0.1:{ha_port}",
                    parsed.path, parsed.params, parsed.query, "",
                ))
                headers: dict = {"Authorization": f"Bearer {access_token}"}
            else:
                # Genuinely external (e.g. the OpenAI image CDN) — fetch as-is.
                download_url = image_url
                headers = {}
        else:
            # HA-internal path — needs Bearer token + loopback URL
            if connection is None:
                _LOGGER.debug("No websocket connection; cannot download %s", image_url)
                return image_url
            refresh_token = hass.auth.async_get_refresh_token(connection.refresh_token_id)
            if refresh_token is None:
                _LOGGER.warning("No refresh token available; skipping image re-save")
                return image_url
            access_token = hass.auth.async_create_access_token(refresh_token)

            try:
                port = hass.http.server_port
                use_ssl = bool(getattr(hass.http, "ssl_certificate", None))
            except AttributeError:
                port = 8123
                use_ssl = False

            scheme = "https" if use_ssl else "http"
            download_url = f"{scheme}://127.0.0.1:{port}{image_url}"
            headers = {"Authorization": f"Bearer {access_token}"}

        async with session.get(download_url, headers=headers) as resp:
            if resp.status != 200:
                _LOGGER.warning(
                    "Image download returned HTTP %s for %s — keeping original URL",
                    resp.status, image_url,
                )
                return image_url
            image_data = await resp.read()

        def _write() -> None:
            with open(dest, "wb") as fh:
                fh.write(image_data)

        await hass.async_add_executor_job(_write)
        await _save_thumbnail(hass, dest)
        return f"/local/home_tasks/{filename}"

    except Exception as exc:  # noqa: BLE001
        _LOGGER.warning("Failed to save image to public media dir: %s", exc)
        return image_url
DATA_IMAGE_INFLIGHT = f"{DOMAIN}_image_inflight"


async def async_generate_task_image(
    hass: HomeAssistant,
    connection,
    *,
    task_id: str,
    entry_id: str | None = None,
    todo_entity_id: str | None = None,
    prompt_prefix: str = "",
    ai_entity_id: str | None = None,
    force: bool = False,
) -> dict:
    """Generate the image for one task, once, however many callers ask.

    The card generates for a task the moment it creates it, and the
    background queue picks the same task up from the created event. Both
    looked for an existing image, neither had finished yet, and the provider
    was paid twice for the same picture. The first caller here does the work;
    the others wait for its result and take it. A forced regeneration is an
    explicit request and never waits.
    """
    inflight = hass.data.setdefault(DATA_IMAGE_INFLIGHT, {})
    key = (entry_id or todo_entity_id, task_id)
    pending = inflight.get(key)
    if pending is not None and not force:
        # shield: our caller going away must not cancel the generation the
        # others are waiting on.
        result = await asyncio.shield(pending)
        if result is not None:
            return {"task": result["task"], "reused": True}

    flight: asyncio.Future = hass.loop.create_future()
    inflight[key] = flight
    try:
        result = await _async_generate_task_image(
            hass, connection, task_id=task_id, entry_id=entry_id,
            todo_entity_id=todo_entity_id, prompt_prefix=prompt_prefix,
            ai_entity_id=ai_entity_id, force=force,
        )
        if not flight.done():
            flight.set_result(result)
        return result
    finally:
        if inflight.get(key) is flight:
            inflight.pop(key, None)
        if not flight.done():
            flight.set_result(None)  # failed: the waiters generate for themselves


async def _async_generate_task_image(
    hass: HomeAssistant,
    connection,
    *,
    task_id: str,
    entry_id: str | None = None,
    todo_entity_id: str | None = None,
    prompt_prefix: str = "",
    ai_entity_id: str | None = None,
    force: bool = False,
) -> dict:
    """Generate (or reuse) the image for one task. Raises on failure.

    Returns {"task": <updated task>, "reused": bool} - reused meaning an
    image with the same title already existed, so no provider call was
    made. Callers that pace provider requests need that distinction.

    connection may be None when no websocket client is involved (the
    background queue): only the download branch for HA-internal signed
    URLs needs it, and ai_task hands back a media-source id, which is
    copied off disk instead.
    """
    import hashlib
    entry_id = entry_id
    todo_entity_id = todo_entity_id
    if bool(entry_id) == bool(todo_entity_id):
        raise ValueError("Provide exactly one of entry_id or todo_entity_id")

    store = None
    overlay_store = None
    external_tasks: list[dict] = []
    if todo_entity_id:
        external_tasks, overlay_store = await _async_get_external_tasks(
            hass, todo_entity_id
        )
        task = next(
            (candidate for candidate in external_tasks if candidate["id"] == task_id),
            None,
        )
        if task is None:
            raise ValueError("Task not found")
    else:
        store = _get_store(hass, entry_id)
        task = store.get_task(task_id)

    title = task.get("title", "")
    old_image_url = task.get("image_url")
    title_key = title.strip().lower()
    title_hash = hashlib.md5(title_key.encode(), usedforsecurity=False).hexdigest()[:16]

    all_stores = hass.data.get(DOMAIN, {})

    # Same-title sharing is per-list opt-out. A list with share_images off
    # keeps to itself in both directions: it neither takes an image from
    # another list nor hands one over. Three children with the same chore
    # on three lists want three pictures, not one.
    source_store = overlay_store or store
    shares = source_store.get_settings()["share_images"]
    if shares:
        native_stores = [
            st for st in all_stores.values()
            if hasattr(st, "tasks") and st.get_settings()["share_images"]
        ]
        # Read every linked list once — both the reuse check below and the
        # fan-out afterwards match on titles the providers hold.
        external_lists = [
            (ov, tasks)
            for ov, tasks in await _async_all_external_lists(
                hass,
                (todo_entity_id, external_tasks, overlay_store) if overlay_store else None,
            )
            if ov.get_settings()["share_images"]
        ] if title_key else []
    else:
        # Keeping to itself still means sharing *within* this one list:
        # two identical titles in the same list use one picture.
        native_stores = [store] if store is not None else []
        external_lists = [(overlay_store, external_tasks)] if overlay_store else []

    # ------------------------------------------------------------------
    # 1. Reuse: if any task with the same title already has an image URL,
    #    skip the service call (bypass with force=True).
    # ------------------------------------------------------------------
    if not force and title_key:
        existing_url: str | None = None
        for s in native_stores:
            for t in s.tasks:
                if (
                    t.get("title", "").strip().lower() == title_key
                    and _is_real_image(t.get("image_url"))
                ):
                    existing_url = t["image_url"]
                    break
            if existing_url:
                break

        # Nothing open has that title — but something did once. The library
        # only serves lists that take part in the shared pool; a list that
        # keeps to itself must not draw from it either.
        if not existing_url and shares:
            library = async_get_image_library(hass)
            if library is not None:
                remembered = library.find(title)
                if remembered and _is_real_image(remembered):
                    existing_url = remembered
                    await library.async_touch(remembered)

        if not existing_url:
            for _ov_store, ext_tasks in external_lists:
                for candidate in ext_tasks:
                    if (
                        candidate.get("title", "").strip().lower() == title_key
                        and _is_real_image(candidate.get("image_url"))
                    ):
                        existing_url = candidate["image_url"]
                        break
                if existing_url:
                    break

        if existing_url:
            # (already in the library, or just found in a live task — remember
            # either way so the next lookup is a hit)
            await _async_remember_image(hass, title, existing_url, shares)
            if overlay_store:
                await overlay_store.async_set_overlay(
                    task_id, image_url=existing_url
                )
                updated_task = {**task, "image_url": existing_url}
            else:
                updated_task = await store.async_update_task(
                    task_id, image_url=existing_url
                )
            return {"task": updated_task, "reused": True}

    # ------------------------------------------------------------------
    # 2. Generate via ai_task.generate_image (provider-agnostic).
    # ------------------------------------------------------------------
    prompt_prefix = prompt_prefix
    prompt = f"{prompt_prefix}{title}" if prompt_prefix else title
    # The card renders images in square tiles. ai_task exposes no size
    # parameter, but gpt-image (and most models) honour an explicit aspect
    # instruction — so ask for 1:1 to avoid the tiles cropping the result.
    # For providers that ignore it this is just harmless extra prompt text.
    instructions = f"{prompt}\n\nThe image must have a square 1:1 aspect ratio."

    entity_id = ai_entity_id
    if not entity_id:
        from homeassistant.helpers import entity_registry as er
        ent_reg = er.async_get(hass)
        ai_entities = [
            e.entity_id for e in ent_reg.entities.values()
            if e.domain == "ai_task" and not e.disabled_by
        ]
        if not ai_entities:
            raise ValueError("No ai_task entity found — configure one in the card editor")
        entity_id = ai_entities[0]

    try:
        service_result = await hass.services.async_call(
            "ai_task",
            "generate_image",
            {
                "task_name": f"home_tasks_{title_hash}",
                "instructions": instructions,
                "entity_id": entity_id,
            },
            blocking=True,
            return_response=True,
        )
    except Exception as service_err:
        raise ValueError(f"Image generation failed: {service_err}") from service_err

    _LOGGER.debug("ai_task.generate_image result: %s", service_result)
    result_dict = service_result or {}
    # Prefer the media-source id: it lets _save_image_to_public_media copy
    # the file straight off disk (no auth-dependent HTTP download). The
    # signed "url" is only a fallback.
    image_url = (
        result_dict.get("media_source_id")
        or result_dict.get("url")
        or (result_dict.get("image") or {}).get("url")
    )
    if not image_url:
        raise ValueError(
            f"ai_task.generate_image returned no image URL. Full result: {result_dict}"
        )

    # Convert auth-required internal URLs to public /media/local/ URLs so
    # the Lovelace card can display them without auth headers.
    # The shared pool uses one file per title. A list that keeps its
    # pictures to itself needs a file of its own as well — named by the
    # title alone, the same chore drawn on another list overwrote this
    # list's picture on disk, sharing switch or not.
    if shares:
        image_filename = f"{title_hash}.png"
    else:
        list_key = (todo_entity_id if overlay_store else entry_id) or ""
        list_hash = hashlib.md5(list_key.encode(), usedforsecurity=False).hexdigest()[:8]
        image_filename = f"{title_hash}_{list_hash}.png"
    image_url = await _save_image_to_public_media(hass, connection, image_url, image_filename)

    # Never persist an unresolved media-source:// URI — the browser can't
    # render it, so it would show as a permanently broken image. Surface a
    # clear error instead (e.g. media-source resolution failed above).
    if image_url and image_url.startswith("media-source://"):
        raise ValueError(
            "Generated image could not be resolved to a displayable URL"
        )

    # Append a cache-busting timestamp so browsers/apps that cache by URL
    # (including the Android HA app which cannot be hard-refreshed) always
    # fetch the new image after regeneration.
    if image_url.startswith("/local/home_tasks/"):
        image_url = f"{image_url}?v={int(time.time())}"

    # ------------------------------------------------------------------
    # 3. Propagate the URL to every task with that title, in every list.
    # ------------------------------------------------------------------
    updated_task = None
    # Only fan out to same-title tasks when the title is non-empty — an empty
    # title would match every blank-title task across all lists and overwrite
    # their images.
    if title_key:
        for s in native_stores:
            for t in s.tasks:
                if t.get("title", "").strip().lower() == title_key and t.get("image_url") != image_url:
                    stamped = await s.async_update_task(t["id"], image_url=image_url)
                    if t["id"] == task_id:
                        updated_task = stamped

        # External provider tasks keep Home Tasks-only image metadata in
        # their overlay; the providers themselves are never edited here.
        for ov_store, ext_tasks in external_lists:
            for candidate in ext_tasks:
                if (
                    candidate.get("title", "").strip().lower() == title_key
                    and candidate.get("image_url") != image_url
                ):
                    await ov_store.async_set_overlay(
                        candidate["id"], image_url=image_url
                    )
                    # Only the list this request came from can hold the
                    # requested task — uids are unique per provider, not
                    # across providers.
                    if ov_store is overlay_store and candidate["id"] == task_id:
                        updated_task = {**candidate, "image_url": image_url}

    if updated_task is None:
        if overlay_store:
            await overlay_store.async_set_overlay(task_id, image_url=image_url)
            updated_task = {**task, "image_url": image_url}
        else:
            updated_task = await store.async_update_task(
                task_id, image_url=image_url
            )

    await _async_remember_image(hass, title, image_url, shares)
    # A list that moved to a file of its own leaves the one it used before;
    # reclaim it unless another task (or the library) still uses it.
    await _cleanup_orphan_image(hass, old_image_url, image_url)
    return {"task": updated_task, "reused": False}



async def async_set_task_image(hass, store, task_id: str, url: str | None) -> None:
    """Set or clear a task's picture from a service call, as the card's
    image picker does: published to /local, remembered for same-title tasks,
    the picture it replaces cleaned up.

    *store* is a native list's store or a linked list's overlay store.
    """
    if url and len(url) > MAX_IMAGE_URL_LENGTH:
        raise ValueError(f"image_url must be at most {MAX_IMAGE_URL_LENGTH} characters")
    if isinstance(store, ExternalTaskOverlayStore):
        old_url = store.get_overlay(task_id).get("image_url")
        tasks, _ = await _async_get_external_tasks(hass, store.entity_id)
        title = next((t["title"] for t in tasks if t["id"] == task_id), "")
    else:
        task = store.get_task(task_id)
        old_url, title = task.get("image_url"), task.get("title", "")
    if url:
        url = await _async_publish_image_url(hass, None, url)
    if isinstance(store, ExternalTaskOverlayStore):
        await store.async_set_overlay(task_id, image_url=url or None)
    else:
        await store.async_update_task(task_id, image_url=url or None)
    await _async_forget_rejected(hass, old_url, url)
    await _async_remember_image(hass, title, url, store.get_settings()["share_images"])
    await _cleanup_orphan_image(hass, old_url, url)


async def async_generate_service_image(
    hass, task_id: str, *, entry_id: str | None = None,
    todo_entity_id: str | None = None, force: bool = False,
) -> None:
    """Draw a task's picture for a service call, with the AI entity and
    prompt prefix the list's card handed over — the same the background
    queue uses (no entity handed over: the first ai_task entity)."""
    queue = async_get_image_queue(hass)
    cfg = queue.config_for({"list_id": entry_id, "entity_id": todo_entity_id}) if queue else {}
    await async_generate_task_image(
        hass, None, task_id=task_id, entry_id=entry_id, todo_entity_id=todo_entity_id,
        prompt_prefix=cfg.get("prompt_prefix") or "", ai_entity_id=cfg.get("ai_task_entity_id"),
        force=force,
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "home_tasks/generate_task_image",
        vol.Optional("entry_id"): _val_id,
        vol.Optional("todo_entity_id"): _val_entity_id,
        vol.Required("task_id"): _val_task_uid,
        vol.Optional("prompt_prefix"): vol.All(str, vol.Length(max=200)),
        vol.Optional("entity_id"): _val_entity_id,
        vol.Optional("force"): bool,
    }
)
@websocket_api.async_response
async def ws_generate_task_image(hass: HomeAssistant, connection, msg):
    """Websocket entry point - the work happens in the core above."""
    try:
        result = await async_generate_task_image(
            hass,
            connection,
            task_id=msg["task_id"],
            entry_id=msg.get("entry_id"),
            todo_entity_id=msg.get("todo_entity_id"),
            prompt_prefix=msg.get("prompt_prefix", ""),
            ai_entity_id=msg.get("entity_id"),
            force=msg.get("force", False),
        )
        connection.send_result(msg["id"], {"task": result["task"]})
    except Exception as err:
        _handle_error(connection, msg["id"], err)
