"""Overlay store for external todo entities.

Stores Home Tasks extra fields (priority, tags, sub_items, etc.) that external
providers (CalDAV, Google Tasks, Microsoft ToDo) do not support.  The overlay
is keyed by the external task's UID and persisted locally via HA's Store helper.
"""

from __future__ import annotations

import logging
import re
import uuid
from collections.abc import Callable
from datetime import datetime, timezone

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from .const import (
    MAX_NOTES_LENGTH,
    MAX_RECURRENCE_VALUE,
    MAX_REMINDER_OFFSET_MINUTES,
    MAX_REMINDERS_PER_TASK,
    MAX_SECTION_NAME_LENGTH,
    MAX_SECTIONS_PER_LIST,
    MAX_SUB_TASKS_PER_TASK,
    MAX_TAG_LENGTH,
    MAX_TAGS_PER_TASK,
    MAX_TITLE_LENGTH,
    VALID_RECURRENCE_UNITS,
)
from .store import (
    apply_field_validators,
    default_assignees,
    updated_default_assignees,
    sync_assignee_fields,
    task_assignees,
    validate_date,
    validate_priority,
    validate_reminders,
    validate_tag_catalog,
    validate_tags,
    validate_text,
    validate_time,
)

_LOGGER = logging.getLogger(__name__)

OVERLAY_STORAGE_VERSION = 1

# Fields that the overlay store manages (not provided by external providers).
OVERLAY_FIELDS = (
    "priority",
    "due_date",
    "due_time",
    "notes",
    "assigned_person",
    "assigned_persons",
    "tags",
    "reminders",
    "sub_items",
    # The order of sub-tasks the provider holds but cannot order (CalDAV).
    "sub_item_order",
    "sort_order",
    "recurrence_enabled",
    "recurrence_type",
    "recurrence_value",
    "recurrence_unit",
    "recurrence_weekdays",
    "recurrence_start_date",
    "recurrence_time",
    "recurrence_end_type",
    "recurrence_end_date",
    "recurrence_max_count",
    "recurrence_remaining_count",
    "recurrence_month_pattern",
    "recurrence_day_of_month",
    "recurrence_nth_week",
    "recurrence_anniversary",
    "recurrence_anchor",
    "history",
    "completed_at",
    "section_id",
    "image_url",
    # What the provider held for a recurring task when it was completed
    # (title, notes, due) - so the task can be put back if the provider's
    # side is deleted before it reopens (issue #88). Ours alone.
    "recreate",
)

_MAX_HISTORY = 50

_UNSET = object()  # "field not provided", so a partial update cannot wipe the rest


def _empty_overlay() -> dict:
    """Return a fresh overlay with default values for all extra fields."""
    return {
        "priority": None,
        "due_date": None,
        "due_time": None,
        "notes": None,
        "assigned_person": None,
        "assigned_persons": [],
        "tags": [],
        "reminders": [],
        "sub_items": [],
        "sub_item_order": [],
        "sort_order": 0,
        "recurrence_enabled": False,
        "recurrence_type": "interval",
        "recurrence_value": 1,
        "recurrence_unit": None,
        "recurrence_weekdays": [],
        "recurrence_start_date": None,
        "recurrence_time": None,
        "recurrence_end_type": "none",
        "recurrence_end_date": None,
        "recurrence_max_count": None,
        "recurrence_remaining_count": None,
        "recurrence_month_pattern": None,
        "recurrence_day_of_month": None,
        "recurrence_nth_week": None,
        "recurrence_anniversary": None,
        "recurrence_anchor": "completion",
        "history": [],
        "completed_at": None,
        "section_id": None,
        "image_url": None,
        "recreate": None,
    }


def _validate_recreate(value) -> dict:
    """The provider-side snapshot kept for putting a deleted recurring task
    back: its title, notes and due, nothing else."""
    if not isinstance(value, dict):
        raise ValueError("recreate must be an object")
    out = {}
    for key, limit in (("title", MAX_TITLE_LENGTH), ("notes", MAX_NOTES_LENGTH),
                       ("due_date", 10), ("due_time", 5)):
        v = value.get(key)
        if v is not None and not isinstance(v, str):
            raise ValueError(f"recreate.{key} must be a string or null")
        out[key] = v[:limit] if v else None
    # Only from a provider that holds these itself (CalDAV): elsewhere the
    # overlay has them, and moves to the new task as it is.
    if value.get("priority"):
        out["priority"] = validate_priority(value["priority"])
    if value.get("tags"):
        out["tags"] = validate_tags(value["tags"])
    if value.get("sub_tasks"):
        out["sub_tasks"] = [str(title)[:MAX_TITLE_LENGTH] for title in value["sub_tasks"]]
    return out


def _trim_history(hist: list) -> None:
    """Trim history in-place."""
    if len(hist) > _MAX_HISTORY:
        del hist[:-_MAX_HISTORY]


class ExternalTaskOverlayStore:
    """Manage overlay data for tasks belonging to an external todo entity."""

    def __init__(self, hass: HomeAssistant, entity_id: str) -> None:
        """Initialize the overlay store."""
        # Sanitise entity_id for use in the storage filename.
        # Strip everything except alphanumerics and underscores to prevent
        # path traversal (e.g. ../../etc/passwd) or filesystem-special chars.
        safe_id = re.sub(r"[^a-zA-Z0-9_]", "_", entity_id)
        self._store = Store(hass, OVERLAY_STORAGE_VERSION, f"home_tasks_overlay_{safe_id}")
        self._data: dict | None = None
        self._listeners: list[Callable[[], None]] = []
        self.hass = hass
        self.entity_id = entity_id
        # Hooks (parity with HomeTasksStore) so external lists fire the same
        # events / schedule reminders. async_set_overlay is the choke point for
        # both assignment changes and reminder edits (whether they arrive via
        # update_external_task's unsynced fields or update_external_overlay).
        # (task uid, previous primary, everyone assigned before)
        self.on_task_assigned: Callable[[str, str | None, list[str]], None] | None = None
        self.on_reminders_changed: Callable[[str], None] | None = None
        # The list starts reopening recurring tasks on completion (as
        # HomeTasksStore.on_reopen_on_complete_enabled).
        self.on_reopen_on_complete_enabled: Callable[[], None] | None = None

    # -- listener support (mirrors HomeTasksStore) --

    def async_add_listener(self, callback: Callable[[], None]) -> Callable[[], None]:
        """Add a listener for data changes. Returns a removal callable."""
        self._listeners.append(callback)
        return lambda: self._listeners.remove(callback) if callback in self._listeners else None

    # -- persistence --

    async def async_load(self) -> None:
        """Load overlay data from disk."""
        data = await self._store.async_load()
        if data is None:
            self._data = {"overlays": {}, "sections": [], "settings": {}, "defaults": {}}
            await self._async_save()
        else:
            self._data = data
            self._data.setdefault("sections", [])
            self._data.setdefault("settings", {})
            self._data.setdefault("defaults", {})
            self._strip_default_overlays()

    def _strip_default_overlays(self) -> None:
        """Remove fields from stored overlays that match _empty_overlay() defaults.

        Earlier versions stored all defaults on every overlay write.  This
        migration strips them so only user-set values remain, allowing the
        merge logic to distinguish explicit values from defaults.
        """
        defaults = _empty_overlay()
        overlays = self._data.get("overlays", {})
        to_delete = []
        for uid, overlay in overlays.items():
            keys_to_remove = [
                k for k, v in list(overlay.items())
                if k in defaults and v == defaults[k] and k != "sub_items"
            ]
            for k in keys_to_remove:
                del overlay[k]
            # Remove empty overlays entirely
            if not overlay:
                to_delete.append(uid)
        for uid in to_delete:
            del overlays[uid]

    async def _async_save(self) -> None:
        """Save overlay data to disk."""
        await self._store.async_save(self._data)
        for listener in self._listeners:
            listener()

    # -- read --

    def get_settings(self) -> dict:
        """Per-list policy settings — mirrors HomeTasksStore.get_settings."""
        s = self._data.get("settings") or {}
        prefix = s.get("prompt_prefix")
        return {
            "share_images": s.get("share_images", True) is not False,
            "auto_generate_images": s.get("auto_generate_images", False) is True,
            "ai_task_entity_id": s.get("ai_task_entity_id") or None,
            "prompt_prefix": prefix if isinstance(prefix, str) else None,
        }

    async def async_set_settings(
        self,
        share_images: object = None,
        auto_generate_images: object = None,
        ai_task_entity_id: object = _UNSET,
        prompt_prefix: object = _UNSET,
    ) -> dict:
        """Update per-list settings. None (or, for the image settings, an
        omitted argument) keeps the current value - there None is a value:
        "no entity of its own"."""
        if (
            share_images is None and auto_generate_images is None
            and ai_task_entity_id is _UNSET and prompt_prefix is _UNSET
        ):
            return self.get_settings()
        current = self.get_settings()
        if ai_task_entity_id is _UNSET:
            ai_task_entity_id = current["ai_task_entity_id"]
        if prompt_prefix is _UNSET:
            prompt_prefix = current["prompt_prefix"]
        self._data["settings"] = {
            "share_images": bool(
                current["share_images"] if share_images is None else share_images
            ),
            "auto_generate_images": bool(
                current["auto_generate_images"]
                if auto_generate_images is None
                else auto_generate_images
            ),
            "ai_task_entity_id": ai_task_entity_id or None,
            "prompt_prefix": prompt_prefix if isinstance(prompt_prefix, str) else None,
        }
        await self._async_save()
        return self.get_settings()

    def get_overlay(self, task_uid: str) -> dict:
        """Return the overlay for *task_uid*, creating a blank one if needed."""
        overlays = self._data.setdefault("overlays", {})
        if task_uid not in overlays:
            return _empty_overlay()
        return {**_empty_overlay(), **overlays[task_uid]}

    def get_all_overlays(self) -> dict[str, dict]:
        """Return all overlays keyed by task UID."""
        result = {}
        for uid, data in self._data.get("overlays", {}).items():
            result[uid] = {**_empty_overlay(), **data}
        return result

    # -- write --

    async def async_set_overlay(self, task_uid: str, **kwargs) -> dict:
        """Create or update the overlay for *task_uid*.

        Only fields listed in OVERLAY_FIELDS are accepted.  Validation mirrors
        the rules in HomeTasksStore.async_update_task.
        """
        self._validate_overlay_fields(kwargs)
        sync_assignee_fields(kwargs)
        if "section_id" in kwargs:
            self._validate_section_id(kwargs["section_id"])

        overlays = self._data.setdefault("overlays", {})
        if task_uid not in overlays:
            overlays[task_uid] = {}
        overlay = overlays[task_uid]
        prev_assigned = overlay.get("assigned_person")
        prev_people = task_assignees(overlay)

        for key, value in kwargs.items():
            if key in OVERLAY_FIELDS:
                overlay[key] = value
        # Parity with HomeTasksStore: a new end count starts the countdown.
        # The card only sends recurrence_max_count, so without this an end
        # after N times never counted down on a linked list.
        if "recurrence_max_count" in kwargs and "recurrence_remaining_count" not in kwargs:
            overlay["recurrence_remaining_count"] = kwargs["recurrence_max_count"]

        await self._async_save()
        # Parity with the native store: fire assignment on change, and (re)schedule
        # reminders whenever the reminder set is touched.
        if (
            "assigned_person" in kwargs
            and (
                kwargs.get("assigned_person") != prev_assigned
                or set(task_assignees(overlay)) != set(prev_people)
            )
            and self.on_task_assigned
        ):
            self.on_task_assigned(task_uid, prev_assigned, prev_people)
        if "reminders" in kwargs and self.on_reminders_changed:
            self.on_reminders_changed(task_uid)
        return {**_empty_overlay(), **overlay}

    async def async_move_overlay(self, old_uid: str, new_uid: str) -> None:
        """What Home Tasks keeps for a task, now under the task's new uid.

        For a provider that makes a new item of a renamed one: the task is
        the same, only its uid changed. Fields the new uid already has win.
        """
        overlays = self._data.setdefault("overlays", {})
        if old_uid == new_uid or old_uid not in overlays:
            return
        overlays[new_uid] = {**overlays.pop(old_uid), **overlays.get(new_uid, {})}
        await self._async_save()

    async def async_delete_overlay(self, task_uid: str) -> None:
        """Remove the overlay for *task_uid*."""
        self._data.get("overlays", {}).pop(task_uid, None)
        await self._async_save()

    # -- sub-tasks (stored entirely in overlay) --

    async def async_add_sub_task(self, task_uid: str, title: str) -> dict:
        """Add a sub-task to the overlay of *task_uid*."""
        title = validate_text(title, MAX_TITLE_LENGTH, "Sub-task title")
        overlays = self._data.setdefault("overlays", {})
        if task_uid not in overlays:
            overlays[task_uid] = {}
        overlay = overlays[task_uid]
        subs = overlay.setdefault("sub_items", [])
        if len(subs) >= MAX_SUB_TASKS_PER_TASK:
            raise ValueError(f"Maximum number of sub-tasks ({MAX_SUB_TASKS_PER_TASK}) reached")
        sub = {"id": str(uuid.uuid4()), "title": title, "completed": False}
        subs.append(sub)
        await self._async_save()
        return sub

    async def async_update_sub_task(self, task_uid: str, sub_task_id: str, **kwargs) -> dict:
        """Update a sub-task in the overlay."""
        overlay = self._data.get("overlays", {}).get(task_uid)
        if overlay is None:
            raise ValueError("Overlay not found")
        for sub in overlay.get("sub_items", []):
            if sub["id"] == sub_task_id:
                if "title" in kwargs:
                    kwargs["title"] = validate_text(kwargs["title"], MAX_TITLE_LENGTH, "Sub-task title")
                if "completed" in kwargs and not isinstance(kwargs["completed"], bool):
                    raise ValueError("completed must be a boolean")
                for key, value in kwargs.items():
                    if key in ("title", "completed"):
                        sub[key] = value
                await self._async_save()
                return sub
        raise ValueError("Sub-task not found")

    async def async_delete_sub_task(self, task_uid: str, sub_task_id: str) -> None:
        """Delete a sub-task from the overlay."""
        overlay = self._data.get("overlays", {}).get(task_uid)
        if overlay is None:
            raise ValueError("Overlay not found")
        subs = overlay.get("sub_items", [])
        original_len = len(subs)
        overlay["sub_items"] = [s for s in subs if s["id"] != sub_task_id]
        if len(overlay["sub_items"]) == original_len:
            raise ValueError("Sub-task not found")
        await self._async_save()

    async def async_reorder_sub_tasks(self, task_uid: str, sub_task_ids: list[str]) -> None:
        """Reorder sub-tasks within the overlay."""
        overlay = self._data.get("overlays", {}).get(task_uid)
        if overlay is None:
            raise ValueError("Overlay not found")
        id_to_sub = {s["id"]: s for s in overlay.get("sub_items", [])}
        overlay["sub_items"] = [id_to_sub[sid] for sid in sub_task_ids if sid in id_to_sub]
        await self._async_save()

    # -- sections --

    @property
    def sections(self) -> list[dict]:
        """Return sections sorted by order."""
        return sorted(self._data.get("sections", []), key=lambda s: s.get("sort_order", 0))

    def _validate_section_id(self, section_id: str | None) -> None:
        if section_id is None:
            return
        if not isinstance(section_id, str):
            raise ValueError("section_id must be a string or null")
        if not any(s["id"] == section_id for s in self._data.get("sections", [])):
            raise ValueError("Unknown section_id")

    async def async_add_section(self, name: str, icon: str | None = None) -> dict:
        name = validate_text(name, MAX_SECTION_NAME_LENGTH, "Section name")
        sections = self._data.setdefault("sections", [])
        if len(sections) >= MAX_SECTIONS_PER_LIST:
            raise ValueError(f"Maximum number of sections ({MAX_SECTIONS_PER_LIST}) reached")
        if icon is not None and not isinstance(icon, str):
            raise ValueError("icon must be a string or null")
        max_order = max((s.get("sort_order", -1) for s in sections), default=-1)
        section = {
            "id": str(uuid.uuid4()),
            "name": name,
            "icon": icon or None,
            "sort_order": max_order + 1,
        }
        sections.append(section)
        await self._async_save()
        return section

    async def async_update_section(self, section_id: str, **kwargs) -> dict:
        sections = self._data.get("sections", [])
        section = next((s for s in sections if s["id"] == section_id), None)
        if section is None:
            raise ValueError("Section not found")
        if "name" in kwargs:
            section["name"] = validate_text(kwargs["name"], MAX_SECTION_NAME_LENGTH, "Section name")
        if "icon" in kwargs:
            icon = kwargs["icon"]
            if icon is not None and not isinstance(icon, str):
                raise ValueError("icon must be a string or null")
            section["icon"] = icon or None
        await self._async_save()
        return section

    def get_defaults(self) -> dict:
        """List-level defaults applied to tasks created on this external list.

        Same shape and meaning as HomeTasksStore.get_defaults, so the card and
        the WebSocket layer do not care which kind of list they are talking to.
        """
        d = self._data.get("defaults") or {}
        people = default_assignees(d)
        return {
            "assignee": people[0] if people else None,
            "assignees": people,
            "reminders": list(d.get("reminders") or []),
            "tags": list(d.get("tags") or []),
            "priority": d.get("priority"),
            "section_id": d.get("section_id") or None,
            # Not applied to new tasks: the tags always offered when tagging
            # one (issue #61). Lives here so it's edited, stored and synced
            # with the other per-list settings.
            "tag_catalog": list(d.get("tag_catalog") or []),
            # Reopen recurring tasks the moment they are ticked off (as
            # HomeTasksStore.get_defaults) - unless the provider runs the
            # recurrence itself.
            "recurrence_reopen_on_complete": d.get("recurrence_reopen_on_complete") is True,
        }

    async def async_set_defaults(
        self,
        assignee: object = _UNSET,
        reminders: object = _UNSET,
        tags: object = _UNSET,
        priority: object = _UNSET,
        section_id: object = _UNSET,
        tag_catalog: object = _UNSET,
        assignees: object = _UNSET,
        recurrence_reopen_on_complete: object = _UNSET,
    ) -> dict:
        """Update the defaults; omitted fields keep their current value."""
        current = self.get_defaults()
        if recurrence_reopen_on_complete is _UNSET:
            recurrence_reopen_on_complete = current["recurrence_reopen_on_complete"]
        elif not isinstance(recurrence_reopen_on_complete, bool):
            raise ValueError("recurrence_reopen_on_complete must be true or false")
        elif recurrence_reopen_on_complete and not current["recurrence_reopen_on_complete"]:
            from . import _external_owns_recurrence
            if _external_owns_recurrence(self.hass, self.entity_id):
                # Todoist moves its own task on: nothing here would reopen it.
                raise ValueError(
                    "recurrence_reopen_on_complete is not available where the provider "
                    "runs the recurrence"
                )
        people = updated_default_assignees(current, assignee, assignees, _UNSET)
        if reminders is _UNSET:
            reminders = current["reminders"]
        else:
            reminders = validate_reminders(reminders) if reminders else []
        if tags is _UNSET:
            tags = current["tags"]
        else:
            tags = validate_tags(tags) if tags else []
        if priority is _UNSET:
            priority = current["priority"]
        else:
            priority = validate_priority(priority)
        if section_id is _UNSET:
            section_id = current["section_id"]
        elif section_id:
            self._validate_section_id(section_id)
        if tag_catalog is _UNSET:
            tag_catalog = current["tag_catalog"]
        else:
            tag_catalog = validate_tag_catalog(tag_catalog) if tag_catalog else []
        self._data["defaults"] = {
            "assignee": people[0] if people else None,
            "assignees": people,
            "reminders": reminders,
            "tags": tags,
            "priority": priority,
            "section_id": section_id or None,
            "tag_catalog": tag_catalog,
            "recurrence_reopen_on_complete": recurrence_reopen_on_complete,
        }
        await self._async_save()
        if (
            recurrence_reopen_on_complete and not current["recurrence_reopen_on_complete"]
            and self.on_reopen_on_complete_enabled
        ):
            self.on_reopen_on_complete_enabled()
        return self.get_defaults()

    async def async_delete_section(self, section_id: str) -> None:
        sections = self._data.get("sections", [])
        if not any(s["id"] == section_id for s in sections):
            raise ValueError("Section not found")
        self._data["sections"] = [s for s in sections if s["id"] != section_id]
        for overlay in self._data.get("overlays", {}).values():
            if overlay.get("section_id") == section_id:
                overlay["section_id"] = None
        # A default pointing at the deleted section would send every new task
        # into a section that is not there any more.
        defaults = self._data.get("defaults") or {}
        if defaults.get("section_id") == section_id:
            defaults["section_id"] = None
        await self._async_save()

    async def async_reorder_sections(self, section_ids: list[str]) -> None:
        sections = self._data.get("sections", [])
        if len(section_ids) > len(sections):
            raise ValueError("Too many section IDs provided")
        section_map = {s["id"]: s for s in sections}
        for index, sid in enumerate(section_ids):
            if sid in section_map:
                section_map[sid]["sort_order"] = index
        await self._async_save()

    # -- validation helpers --

    @staticmethod
    def _validate_overlay_fields(kwargs: dict) -> None:
        """Validate incoming overlay fields (same rules as HomeTasksStore)."""
        if kwargs.get("recreate") is not None:
            kwargs["recreate"] = _validate_recreate(kwargs["recreate"])
        if "sub_item_order" in kwargs:
            order = kwargs["sub_item_order"]
            if not isinstance(order, list) or not all(isinstance(uid, str) for uid in order):
                raise ValueError("sub_item_order must be a list of ids")
        if "recurrence_time" in kwargs:
            kwargs["recurrence_time"] = validate_time(kwargs["recurrence_time"])
        apply_field_validators(kwargs)
