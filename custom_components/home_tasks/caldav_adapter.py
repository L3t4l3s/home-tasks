"""CalDAV lists: what Home Assistant's todo entity does not pass on (issue #92).

Home Assistant's own CalDAV integration reads and writes title, status, notes
and due. The calendar server holds more, all of it plain iCalendar (RFC 5545):

- sub-tasks - tasks of their own that name their parent (``RELATED-TO``),
- a priority (``PRIORITY``),
- tags (``CATEGORIES``).

This adapter leaves the first group to the todo entity, as the generic adapter
does, and takes care of the rest itself, over the connection the CalDAV
integration already has. It reads the server when the entity reports a new
look at it - never more often - and lays what it found over the entity's items
(``enrich_items``). Everything that reads a linked list goes through those
items, so the card, events, sensors, calendar and plans all see the same.

The connection is an internal of Home Assistant's. Where it is not to be had,
the list works as any other linked list: the extras are kept locally.
"""

from __future__ import annotations

import asyncio
import logging
import time
import uuid
from collections.abc import Callable
from dataclasses import dataclass, field, replace
from datetime import datetime, timezone
from typing import Any

from homeassistant.const import STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_component import async_update_entity
from homeassistant.helpers.event import (
    async_track_state_change_event,
    async_track_state_report_event,
)

from .const import MAX_TAG_LENGTH, MAX_TAGS_PER_TASK
from .provider_adapters import GenericAdapter, ProviderCapabilities

_LOGGER = logging.getLogger(__name__)

# After a read that failed: how long the next one waits, unless the entity
# itself got through to the server in the meantime.
_RETRY_AFTER = 60.0
# How long a read of the list waits for the server before it goes with what
# is known. The read itself goes on.
_READ_PATIENCE = 10.0

# iCalendar has 1 (highest) to 9 (lowest), 0 for none. Apps with three levels
# - and the RFC - read 1-4 as high, 5 as medium, 6-9 as low.
_PRIORITY_TO_ICAL = {1: 9, 2: 5, 3: 1}
_HIGH = 3


def priority_from_ical(value: Any) -> int | None:
    """iCalendar's PRIORITY as a Home Tasks level (1 low, 2 medium, 3 high)."""
    try:
        number = int(value)
    except (TypeError, ValueError):
        return None
    if 1 <= number <= 4:
        return _HIGH
    if number == 5:
        return 2
    if 6 <= number <= 9:
        return 1
    return None


@dataclass(frozen=True)
class ServerTask:
    """What the server holds of a task beyond what the entity reports."""

    title: str = ""
    completed: bool = False
    parent: str | None = None
    priority: int | None = None
    labels: tuple[str, ...] = field(default=())
    created: str = ""


# ---------------------------------------------------------------------------
#  iCalendar in and out - blocking code below runs in the executor
# ---------------------------------------------------------------------------


def _as_list(value: Any) -> list:
    if value is None:
        return []
    return list(value) if isinstance(value, list) else [value]


def _categories(component: Any) -> list[str]:
    """A task's categories as they are written on the server."""
    names: list[str] = []
    for prop in _as_list(component.get("categories")):
        for name in getattr(prop, "cats", None) or [prop]:
            text = str(name).strip()
            if text and text not in names:
                names.append(text)
    return names


def _labels(names: list[str]) -> tuple[str, ...]:
    """Categories as Home Tasks tags: lower case, each once, within the limits."""
    tags = dict.fromkeys(name.lower()[:MAX_TAG_LENGTH] for name in names)
    return tuple(tags)[:MAX_TAGS_PER_TASK]


def _relation(prop: Any) -> str:
    """The kind of a RELATED-TO; without one it names the parent."""
    params = getattr(prop, "params", None) or {}
    return str(params.get("RELTYPE") or "PARENT").upper()


def _read_server(calendar: Any) -> dict[str, ServerTask]:
    """Every task of the list by its uid."""
    tasks: dict[str, ServerTask] = {}
    children: dict[str, str] = {}  # child -> parent, as named by the parent
    for resource in calendar.search(todo=True, include_completed=True):
        component = resource.icalendar_component
        uid = str(component.get("uid") or "")
        if not uid:
            continue
        parent = None
        for prop in _as_list(component.get("related-to")):
            kind = _relation(prop)
            if kind == "PARENT" and parent is None:
                parent = str(prop)
            elif kind == "CHILD":
                children.setdefault(str(prop), uid)
        created = component.get("created")
        tasks[uid] = ServerTask(
            title=str(component.get("summary") or ""),
            completed=str(component.get("status") or "").upper() in ("COMPLETED", "CANCELLED"),
            parent=parent,
            priority=priority_from_ical(component.get("priority")),
            labels=_labels(_categories(component)),
            created=created.dt.isoformat() if hasattr(created, "dt") else "",
        )
    for child, parent in children.items():
        if child in tasks and tasks[child].parent is None:
            tasks[child] = replace(tasks[child], parent=parent)
    return tasks


def _reason(err: Exception) -> str:
    """An error in one line: the library puts the server's whole answer into
    its text, which can be a web page."""
    lines = str(err).strip().splitlines()
    return lines[0][:200] if lines else type(err).__name__


def _find(calendar: Any, uid: str) -> Any:
    # todo_by_uid: the library's name for it before 3.0
    return (getattr(calendar, "get_todo_by_uid", None) or calendar.todo_by_uid)(uid)


def _change(calendar: Any, uid: str, apply: Callable[[Any], bool | None]) -> None:
    """Load a task, apply a change to it and save it; everything else on it
    stays as it is. *apply* returns False when there is nothing to save.

    Someone else may save the same task in between - the todo entity's own
    write often has just now. Then the change is made again on what is there.
    """
    for last_try in (False, True):
        todo = _find(calendar, uid)
        component = todo.icalendar_component
        if apply(component) is False:
            return
        component.pop("LAST-MODIFIED", None)
        component.add("last-modified", datetime.now(timezone.utc))
        try:
            todo.save(no_create=True, obj_type="todo")
            return
        except Exception as err:  # noqa: BLE001
            if last_try or "TagMismatch" not in type(err).__name__:
                raise


def _create_sub_task(calendar: Any, parent_uid: str, title: str) -> tuple[str, str]:
    """A new open task under *parent_uid*; its uid and when it was created."""
    from caldav.calendarobjectresource import Todo as ServerTodo
    from icalendar import Calendar, Todo

    now = datetime.now(timezone.utc).replace(microsecond=0)
    uid = str(uuid.uuid4())
    component = Todo()
    component.add("uid", uid)
    component.add("dtstamp", now)
    component.add("created", now)
    component.add("last-modified", now)
    component.add("summary", title)
    component.add("status", "NEEDS-ACTION")
    component.add("related-to", parent_uid)
    document = Calendar()
    document.add("version", "2.0")
    document.add("prodid", "-//Home Tasks//Home Assistant//EN")
    document.add_component(component)
    # Not calendar.add_todo(): that also writes a relation into the parent,
    # which no app asks for.
    ServerTodo(
        client=calendar.client, data=document.to_ical().decode("utf-8"), parent=calendar,
    ).save()
    return uid, now.isoformat()


def _set_completed(component: Any, completed: bool) -> None:
    for key in ("STATUS", "COMPLETED", "PERCENT-COMPLETE"):
        component.pop(key, None)
    if completed:
        component.add("status", "COMPLETED")
        component.add("completed", datetime.now(timezone.utc))
        component.add("percent-complete", 100)
    else:
        component.add("status", "NEEDS-ACTION")


def _set_parent(component: Any, parent_uid: str | None) -> None:
    others = [p for p in _as_list(component.get("related-to")) if _relation(p) != "PARENT"]
    component.pop("RELATED-TO", None)
    if parent_uid:
        component.add("related-to", parent_uid)
    for prop in others:
        component.add("related-to", prop, encode=0)


def _set_priority_and_tags(component: Any, fields: dict) -> bool:
    """Write the fields given; False if the server already says the same."""
    changed = False
    if "priority" in fields:
        level = min(fields["priority"] or 0, _HIGH) or None
        # An app's 2 or 3 is "high" as well: left alone while it still is.
        if priority_from_ical(component.get("priority")) != level:
            component.pop("PRIORITY", None)
            if level:
                component.add("priority", _PRIORITY_TO_ICAL[level])
            changed = True
    if "tags" in fields:
        names = _categories(component)
        tags = list(fields["tags"] or [])
        if set(_labels(names)) != set(tags):
            # Home Tasks' tags are lower case; one that stays keeps the
            # spelling it has on the server.
            spelled = {name.lower()[:MAX_TAG_LENGTH]: name for name in names}
            component.pop("CATEGORIES", None)
            if tags:
                component.add("categories", [spelled.get(tag, tag) for tag in tags])
            changed = True
    return changed


# ---------------------------------------------------------------------------
#  The adapter
# ---------------------------------------------------------------------------


class CalDavAdapter(GenericAdapter):
    """The todo entity for the basics, the calendar server for the rest."""

    provider_type = "caldav"
    enriches_items = True

    def __init__(self, hass: HomeAssistant, entity_id: str, config_data: dict[str, Any]) -> None:
        super().__init__(hass, entity_id, config_data)
        self._tasks: dict[str, ServerTask] | None = None  # None: not read yet
        # Deleted by us, while the entity may still list them.
        self._gone: set[str] = set()
        self._lock = asyncio.Lock()  # one at a time: a read never undoes a write
        self._reading: asyncio.Task | None = None
        self._seen: Any = None      # the entity's look the last read belongs to
        self._failed: Any = None    # ... and the one a read failed for
        self._retry_at = 0.0
        self._warned = False

    # -- the connection ------------------------------------------------------

    def _entity(self) -> Any:
        component = self._hass.data.get("todo")
        return component.get_entity(self._entity_id) if component else None

    def _calendar(self) -> Any:
        """The list on the server; raises while there is no connection."""
        calendar = getattr(self._entity(), "_calendar", None)
        if calendar is None:
            raise HomeAssistantError(f"{self._entity_id} is not connected to its CalDAV server")
        return calendar

    @property
    def capabilities(self) -> ProviderCapabilities:
        """The extras - unless this Home Assistant keeps its connection
        elsewhere. A list that is merely away still has them: an edit then
        fails, instead of ending up where nobody looks for it later."""
        entity = self._entity()
        if entity is not None and getattr(entity, "_calendar", None) is None:
            return ProviderCapabilities()
        return ProviderCapabilities(
            can_sync_priority=True, can_sync_labels=True, can_sync_sub_items=True,
        )

    def _overlay_store(self) -> Any:
        from .websocket_api import _get_overlay_store
        return _get_overlay_store(self._hass, self._entity_id)

    # -- reading the server --------------------------------------------------

    @callback
    def async_start(self) -> Callable[[], None]:
        """Follow the entity: each time it has looked at the server, so do we."""

        @callback
        def _entity_reported(_event: Any) -> None:
            self._async_read_if_stale()

        unsubs = [
            async_track_state_change_event(self._hass, [self._entity_id], _entity_reported),
            async_track_state_report_event(self._hass, [self._entity_id], _entity_reported),
        ]
        self._async_read_if_stale()

        @callback
        def _stop() -> None:
            for unsub in unsubs:
                unsub()
            if self._reading is not None:
                self._reading.cancel()

        return _stop

    def _entity_look(self) -> Any:
        """When the entity last heard from the server; None while it is away."""
        state = self._hass.states.get(self._entity_id)
        if state is None or state.state in (STATE_UNAVAILABLE, STATE_UNKNOWN):
            return None
        return state.last_reported

    @callback
    def _async_read_if_stale(self) -> asyncio.Task | None:
        """The read under way, a new one if the entity is ahead of us, or None."""
        if self._reading is not None and not self._reading.done():
            return self._reading
        look = self._entity_look()
        if look is None or look == self._seen:
            return None
        if look == self._failed and time.monotonic() < self._retry_at:
            return None
        if getattr(self._entity(), "_calendar", None) is None:
            return None
        self._reading = self._hass.async_create_background_task(
            self._async_read(), f"home_tasks caldav {self._entity_id}",
        )
        return self._reading

    async def async_prepare_read(self) -> None:
        """Before a list is read: be as recent as the entity is."""
        reading = self._async_read_if_stale()
        if reading is not None:
            await asyncio.wait({reading}, timeout=_READ_PATIENCE)

    async def _async_read(self) -> None:
        while True:
            look = self._entity_look()
            try:
                async with self._lock:
                    before = self._tasks
                    tasks = await self._hass.async_add_executor_job(_read_server, self._calendar())
                    self._tasks = tasks
            except Exception as err:  # noqa: BLE001 - whatever the server or the library raise
                self._failed, self._retry_at = look, time.monotonic() + _RETRY_AFTER
                level = logging.DEBUG if self._warned else logging.WARNING
                self._warned = True
                _LOGGER.log(level, "Could not read the sub-tasks, priorities and tags of %s: %s",
                            self._entity_id, _reason(err))
                return
            self._seen, self._warned = look, False
            if self._gone:
                # Kept while the entity still lists what the server has not.
                self._gone = {uid for uid in self._gone & self._listed_by_entity() if uid not in tasks}
            await self._async_drop_overruled(before, tasks)
            if tasks != before:
                self._notify()
            if self._entity_look() in (look, None):
                return
            # The entity has looked again while we were reading.

    def _listed_by_entity(self) -> set[str]:
        items = getattr(self._entity(), "todo_items", None) or []
        return {str(item.uid) for item in items if item.uid}

    async def _async_drop_overruled(
        self, before: dict[str, ServerTask] | None, now: dict[str, ServerTask]
    ) -> None:
        """A priority changed in another app counts, also over a local one
        (one from before it was synced, or a level the server has no word
        for)."""
        if before is None:
            return
        for uid, task in now.items():
            if uid in before and before[uid].priority != task.priority:
                await self._async_forget_local(uid, "priority")

    async def _async_forget_local(self, task_uid: str, *keys: str) -> None:
        """Drop the local value of fields the server now has."""
        try:
            store = self._overlay_store()
        except ValueError:
            return
        overlay = store.get_overlay(task_uid)
        empty = {"priority": None, "tags": []}
        stale = {key: empty[key] for key in keys if overlay.get(key)}
        if stale:
            await store.async_set_overlay(task_uid, **stale)

    @callback
    def _notify(self) -> None:
        """Tell whoever shows the list (sensors, calendar, plans)."""
        try:
            listeners = list(self._overlay_store()._listeners)
        except ValueError:
            return
        for listener in listeners:
            listener()

    # -- the merged items ----------------------------------------------------

    def _top_of(self, uid: str) -> str | None:
        """The task a sub-task ends up under - sub-tasks of sub-tasks too, as
        Home Tasks has one level. None for a task of its own, which one whose
        parent is not in the list is as well."""
        assert self._tasks is not None
        top, seen = uid, {uid}
        while (parent := self._tasks[top].parent) in self._tasks:
            if parent in seen:
                return None  # they name each other
            seen.add(parent)
            top = parent
        return top if top != uid else None

    def _below(self, uid: str) -> list[str]:
        """All tasks under *uid*, which itself may be gone already."""
        found: list[str] = []
        level = [uid]
        while level:
            level = [
                child for child, task in (self._tasks or {}).items()
                if task.parent in level and child != uid and child not in found
            ]
            found.extend(level)
        return found

    def enrich_items(self, items: list[dict], include_sub_tasks: bool = False) -> list[dict]:
        """The entity's items with priority, labels and sub_items; the
        sub-tasks are not among the tasks any more, unless asked for."""
        if self._gone:
            items = [item for item in items if item["uid"] not in self._gone]
        if self._tasks is None:
            return items
        listed = {item["uid"] for item in items}
        subs: dict[str, list[str]] = {}
        hidden: set[str] = set()
        for uid in self._tasks:
            top = self._top_of(uid)
            if top in listed:
                subs.setdefault(top, []).append(uid)
                hidden.add(uid)
        result = []
        for item in items:
            uid = item["uid"]
            if uid in hidden and not include_sub_tasks:
                continue
            task = self._tasks.get(uid)
            if task is not None:
                children = sorted(subs.get(uid, ()), key=lambda u: (self._tasks[u].created, u))
                item = {
                    **item,
                    "priority": task.priority,
                    "labels": list(task.labels),
                    "sub_items": [
                        {"id": u, "title": self._tasks[u].title, "completed": self._tasks[u].completed}
                        for u in children
                    ],
                }
            result.append(item)
        return result

    # -- writing -------------------------------------------------------------

    async def _async_write(self, func: Callable[..., Any], *args: Any) -> Any:
        """Run a change on the server; the lock is held by the caller."""
        try:
            return await self._hass.async_add_executor_job(func, self._calendar(), *args)
        except HomeAssistantError:
            raise
        except Exception as err:  # noqa: BLE001 - DAV and connection errors alike
            raise HomeAssistantError(f"CalDAV error on {self._entity_id}: {_reason(err)}") from err

    @callback
    def _async_wrote(self) -> None:
        """After a change to sub-tasks: the entity counts them, so it looks again."""
        self._notify()
        self._hass.async_create_background_task(
            async_update_entity(self._hass, self._entity_id),
            f"home_tasks refresh {self._entity_id}",
        )

    def _patch(self, uid: str, **changes: Any) -> None:
        """Keep what is known in step with a change just saved."""
        if self._tasks is not None:
            self._tasks = {
                **self._tasks, uid: replace(self._tasks.get(uid, ServerTask()), **changes),
            }

    async def _async_write_extras(self, task_uid: str, fields: dict) -> dict:
        """Put priority and tags on the server. Returns what it has no word
        for: "urgent" and "critical" are "high" there, the level stays here."""
        fields = dict(fields)
        if "tags" in fields:
            from .store import validate_tags
            fields["tags"] = validate_tags(fields["tags"] or [])

        async with self._lock:
            await self._async_write(
                _change, task_uid, lambda component: _set_priority_and_tags(component, fields))
            changes: dict[str, Any] = {}
            if "priority" in fields:
                changes["priority"] = min(fields["priority"] or 0, _HIGH) or None
            if "tags" in fields:
                changes["labels"] = tuple(fields["tags"])
            self._patch(task_uid, **changes)
        await self._async_forget_local(task_uid, *fields)
        self._notify()
        if (fields.get("priority") or 0) > _HIGH:
            return {"priority": fields["priority"]}
        return {}

    async def async_create_task(self, fields: dict) -> tuple[str | None, dict]:
        synced = self.capabilities.can_sync_priority
        uid, unsynced = await super().async_create_task(fields)
        extras = {key: unsynced[key] for key in ("priority", "tags") if unsynced.get(key)}
        if uid and extras and synced:
            try:
                kept = await self._async_write_extras(uid, extras)
            except HomeAssistantError as err:
                # The task is there; what could not follow is kept locally.
                _LOGGER.warning("Created a task on %s without its priority and tags: %s",
                                self._entity_id, err)
            else:
                unsynced = {k: v for k, v in unsynced.items() if k not in extras} | kept
        return uid, unsynced

    async def async_update_task(self, task_uid: str, fields: dict) -> dict:
        unsynced = await super().async_update_task(task_uid, fields)
        extras = {key: fields[key] for key in ("priority", "tags") if key in fields}
        if extras and self.capabilities.can_sync_priority:
            kept = await self._async_write_extras(task_uid, extras)
            unsynced = {k: v for k, v in unsynced.items() if k not in extras} | kept
        return unsynced

    async def async_delete_task(self, task_uid: str) -> None:
        await super().async_delete_task(task_uid)
        await self.async_task_deleted(task_uid)

    async def async_task_deleted(self, task_uid: str) -> None:
        """A task was deleted in Home Tasks: its sub-tasks go with it. Left on
        the server they would come back as tasks of their own."""
        if not self.capabilities.can_sync_sub_items:
            return
        async with self._lock:
            below = self._below(task_uid)
            # The deepest first: stopped halfway, nothing hangs in the air.
            for uid in reversed(below):
                await self._async_write(_delete, uid)
                self._forget(uid)
            self._forget(task_uid)
        if below:
            self._async_wrote()

    def _forget(self, uid: str) -> None:
        self._gone.add(uid)
        if self._tasks is not None:
            self._tasks = {k: v for k, v in self._tasks.items() if k != uid}

    # -- sub-tasks -----------------------------------------------------------

    async def async_add_sub_task(self, parent_uid: str, title: str) -> str | None:
        if not self.capabilities.can_sync_sub_items:
            return None
        async with self._lock:
            uid, created = await self._async_write(_create_sub_task, parent_uid, title)
            self._patch(uid, title=title, parent=parent_uid, created=created)
        self._async_wrote()
        return uid

    async def async_update_sub_task(self, sub_task_uid: str, **fields: Any) -> bool:
        def _apply(component: Any) -> None:
            if "title" in fields:
                component.pop("SUMMARY", None)
                component.add("summary", fields["title"])
            if "completed" in fields:
                _set_completed(component, fields["completed"])

        async with self._lock:
            await self._async_write(_change, sub_task_uid, _apply)
            self._patch(sub_task_uid, **{k: fields[k] for k in ("title", "completed") if k in fields})
        self._async_wrote()
        return True

    async def async_delete_sub_task(self, sub_task_uid: str) -> bool:
        async with self._lock:
            tasks = self._tasks or {}
            parent = tasks[sub_task_uid].parent if sub_task_uid in tasks else None
            # Its own sub-tasks are its neighbours in the card: they stay.
            await self._async_reparent(sub_task_uid, parent)
            await self._async_write(_delete, sub_task_uid)
            self._forget(sub_task_uid)
        self._async_wrote()
        return True

    async def _async_reparent(self, old_parent: str, new_parent: str | None) -> list[str]:
        """Move the direct sub-tasks of one task to another; the lock is held."""
        moved = [uid for uid, task in (self._tasks or {}).items() if task.parent == old_parent]
        for uid in moved:
            await self._async_write(
                _change, uid, lambda component: _set_parent(component, new_parent))
            self._patch(uid, parent=new_parent)
        return moved

    async def async_adopt_sub_tasks(self, old_uid: str, new_uid: str) -> bool:
        """A task was put back under a new uid: sub-tasks still on the server
        follow it, open again. False if there are none left."""
        async with self._lock:
            moved = await self._async_reparent(old_uid, new_uid)
        for uid in self._below(new_uid):
            if self._tasks and self._tasks[uid].completed:
                await self.async_update_sub_task(uid, completed=False)
        if moved:
            self._async_wrote()
        return bool(moved)

    async def async_reorder_sub_tasks(self, parent_uid: str, sub_task_uids: list[str]) -> bool:
        """iCalendar has no order, so it is kept locally."""
        await self._overlay_store().async_set_overlay(
            parent_uid, sub_item_order=list(sub_task_uids))
        return True


def _delete(calendar: Any, uid: str) -> None:
    from caldav.lib.error import NotFoundError

    for last_try in (False, True):
        try:
            _find(calendar, uid).delete()
            return
        except NotFoundError:
            # Somebody was faster - or the server is in trouble: Nextcloud
            # then says 404 to everything. The list tells which it is, and
            # reading it fails as well in the second case.
            if uid not in _read_server(calendar):
                return
            if last_try:
                raise
