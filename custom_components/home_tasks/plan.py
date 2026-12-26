"""Day plans: per date, an ordered set of references to tasks.

A plan is a view across lists. The tasks stay where they are - in their
list, their section, their place in the list's order - and the plan only
remembers which of them are meant for which day, and in what order. Ticking
a row off or editing it acts on the task in its own list; taking a row out
of the plan removes the reference and nothing else.

A plan is a config entry of its own (type "plan") so that it has a place for
its settings and its sensor, and so that several plans can sit side by side.
"""

from __future__ import annotations

import asyncio
from collections.abc import Callable, Iterator
from contextlib import contextmanager
import copy
from dataclasses import dataclass
from datetime import date, datetime, time, timedelta, timezone
import json
import logging
import zlib

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import DOMAIN, STORAGE_VERSION
from .overlay_store import ExternalTaskOverlayStore
from .store import HomeTasksStore, task_assignees

_LOGGER = logging.getLogger(__name__)

ENTRY_TYPE_PLAN = "plan"
# Plan stores live apart from the list stores in hass.data[DOMAIN]: plenty of
# code walks those and takes whatever is not a native store for a linked one.
DATA_PLANS = f"{DOMAIN}_plans"
DATA_PROVIDER_FIELDS = f"{DOMAIN}_plan_provider_fields"
# Sent when a list is set up or unloaded, so a plan re-reads which lists it
# draws from.
SIGNAL_LISTS_CHANGED = f"{DOMAIN}_lists_changed"

CONF_SOURCE_LISTS = "source_lists"
CONF_WORKDAYS = "workdays"
CONF_INCLUDE_DUE = "include_due"
CONF_CARRY_OVER = "carry_over"
# Recurring tasks show on every day their coming rounds fall on (needs
# CONF_INCLUDE_DUE). Off by default: ten daily chores would fill each day.
CONF_SHOW_OCCURRENCES = "show_occurrences"

WEEKDAYS = ("mon", "tue", "wed", "thu", "fri", "sat", "sun")
CARRY_OVER_MODES = ("off", "suggest", "auto")
DEFAULT_CARRY_OVER = "suggest"
SET_MODES = ("merge", "replace")

# Today plus the next six workdays: what the card shows and what may be
# written. A plan further out than a week is a calendar, not a plan.
PLAN_HORIZON_DAYS = 7
PLAN_KEEP_PAST_DAYS = 14
MAX_PLAN_ITEMS_PER_DAY = 100
MAX_PLAN_NOTE_LENGTH = 255
# All providers are read concurrently, within the card's five-second wait.
PLAN_PROVIDER_TIMEOUT = 2.0

_UNSET = object()


def is_plan(entry: ConfigEntry) -> bool:
    """Whether a config entry is a plan rather than a list."""
    return entry.data.get("type") == ENTRY_TYPE_PLAN


def plan_name(entry: ConfigEntry) -> str:
    return entry.data.get("name") or entry.title


# ---------------------------------------------------------------------------
#  Storage
# ---------------------------------------------------------------------------

class PlanStore:
    """What a plan remembers: per date, the ordered references and a note.

    An item is ``{"task_id", "list", "auto", "done_on"}``:

    - ``list`` is the entry id of the list the task was in. A hint only - a
      task that moved to another list is found there by its id.
    - ``auto`` marks a task that is on the day through its due date and was
      written only to keep its place after a reorder. Once the due date
      points elsewhere the item no longer counts.
    - ``done_on`` is the day itself once the task was completed while it sat
      there. A recurring task opens again later; the day it was done on
      still shows it as done.
    - ``dropped`` (only ever true) marks an unfinished item of a past day
      that was taken off the plan afterwards: the day keeps it as it was
      left, but it is not carried over any more.
    - ``skip`` (only ever true, with ``auto``) is no row: the day does not
      show the task through its due date or as carried over. A recurring
      task sits on several days, and a row of it moved off its due day
      would otherwise come back there.
    """

    def __init__(self, hass: HomeAssistant, entry_id: str) -> None:
        self._store = Store(hass, STORAGE_VERSION, f"home_tasks_plan_{entry_id}")
        self._data: dict | None = None
        self._listeners: list[Callable[[], None]] = []
        self._external_tasks: dict[str, dict[str, dict]] = {}
        self._external_lock = asyncio.Lock()

    def async_add_listener(self, listener: Callable[[], None]) -> Callable[[], None]:
        """Add a listener for changes. Returns a removal callable."""
        self._listeners.append(listener)
        return lambda: self._listeners.remove(listener) if listener in self._listeners else None

    async def async_load(self) -> None:
        data = await self._store.async_load()
        self._data = data if isinstance(data, dict) else {}
        self._data.setdefault("days", {})

    @property
    def days(self) -> dict[str, dict]:
        """The stored days by ISO date. Mutated in place, then saved."""
        return self._data["days"]

    def day(self, key: str) -> dict:
        """The stored day for *key*, created empty when there is none."""
        return self.days.setdefault(
            key, {"items": [], "note": "", "updated": None, "updated_by": None}
        )

    def restore(self, days: dict[str, dict]) -> None:
        """Put back the days as they were (see _all_or_nothing)."""
        self._data["days"] = days

    @callback
    def notify(self) -> None:
        """Tell the listeners the plan reads differently now."""
        for listener in list(self._listeners):
            listener()

    async def async_save(self, today: date) -> None:
        """Persist, dropping what is too old to matter and what is empty."""
        oldest = (today - timedelta(days=PLAN_KEEP_PAST_DAYS)).isoformat()
        for key in [k for k, d in self.days.items() if k < oldest or not (d["items"] or d["note"])]:
            del self.days[key]
        await self._store.async_save(self._data)
        self.notify()

    async def async_remove(self) -> None:
        await self._store.async_remove()


# ---------------------------------------------------------------------------
#  Days
# ---------------------------------------------------------------------------

def plan_workdays(entry: ConfigEntry) -> frozenset[int]:
    """The weekdays (Monday = 0) that exist in this plan; none chosen = all."""
    chosen = [WEEKDAYS.index(d) for d in entry.options.get(CONF_WORKDAYS) or [] if d in WEEKDAYS]
    return frozenset(chosen or range(7))


def next_workday(day: date, workdays: frozenset[int]) -> date:
    """*day* itself when it is a workday, otherwise the first one after it."""
    while day.weekday() not in workdays:
        day += timedelta(days=1)
    return day


def plan_dates(start: date, count: int, workdays: frozenset[int]) -> list[date]:
    """*count* workdays from *start* on."""
    dates: list[date] = []
    day = next_workday(start, workdays)
    while len(dates) < count:
        dates.append(day)
        day = next_workday(day + timedelta(days=1), workdays)
    return dates


def plan_today_and_horizon(entry: ConfigEntry) -> tuple[date, list[date]]:
    """Today, and the days of a plan that can be planned.

    Needs the plan's workdays and nothing else - no list is read for it.
    """
    today = dt_util.now().date()
    workdays = plan_workdays(entry)
    return today, plan_dates(next_workday(today, workdays), PLAN_HORIZON_DAYS, workdays)


def due_day(due: date, today: date, workdays: frozenset[int]) -> date:
    """The plan day a due date falls on.

    A due date on a day off is work for the workday before it - a delivery
    promised for Saturday has to be finished on Friday. What is already past
    belongs to the current day.
    """
    day = due
    while day.weekday() not in workdays:
        day -= timedelta(days=1)
    return max(day, next_workday(today, workdays))


def plan_fingerprint(view: "PlanView") -> str:
    """Changes exactly when a plan may read differently.

    That is: a task of one of its lists changed, something was written to
    the plan, its settings changed, or the day turned. A provider reporting
    the same tasks again - which linked lists do every few minutes - leaves
    it as it is.
    """
    raw = json.dumps([
        view.today.isoformat(),
        [(src.entry_id, src.name, source_stamp(src)) for src in view.sources],
        view.store.days,
        dict(view.entry.options),
    ], sort_keys=True, default=str)
    return format(zlib.crc32(raw.encode()), "08x")


def _due_order(task: dict) -> tuple:
    """Where a task that is on a day through its due date stands among its like."""
    return (task.get("due_date") or "", task.get("due_time") or "99:99", -(task.get("priority") or 0))


def _parse_date(value) -> date | None:
    try:
        return date.fromisoformat(value) if value else None
    except (TypeError, ValueError):
        return None


def _completed_on(task: dict) -> date | None:
    """The local date a task was completed on."""
    stamp = dt_util.parse_datetime(task.get("completed_at") or "")
    return dt_util.as_local(stamp).date() if stamp else None


# ---------------------------------------------------------------------------
#  Recurring tasks
# ---------------------------------------------------------------------------

def is_recurring(task: dict) -> bool:
    """Whether a task's series goes on (RECURRING_PLAN_SPEC.md §2).

    Such a task may sit on several days of a plan, once per day. A series
    that has ended is a task like any other: its last round was the end of
    it. A native list says so on completion with an explicit ``reopen_at``
    of None, and both kinds switch recurrence off once a count runs out.
    """
    if not (task.get("recurrence_enabled") and task.get("recurrence_unit")):
        return False
    if task.get("completed") and "reopen_at" in task and task["reopen_at"] is None:
        return False
    left = task.get("recurrence_remaining_count")
    return not (task.get("recurrence_end_type") == "count" and left is not None and left <= 0)


def round_day(task: dict, current: date, linked: bool) -> date | None:
    """The day of a recurring task's current round.

    Open: its due date, or the plan's current day when it has none. Done
    and waiting: the occurrence it opens again for. A native list moves the
    due date there on completion; a linked list does not (the provider owns
    the date), and neither does a task without a due date - there it is
    worked out from the completion, as the reopen timer does. None when the
    series has nothing more to give.
    """
    due = _parse_date(task.get("due_date"))
    if not task.get("completed"):
        return due or current
    if due and not linked:
        return due
    from . import _compute_next_reopen_target, _parse_completed_at

    target = _compute_next_reopen_target(task, _parse_completed_at(task))
    return dt_util.as_local(target).date() if target else None


# Enough for an hourly series over the horizon, with room to spare.
MAX_FORECAST_STEPS = 400


def coming_rounds(task: dict, done_on: date, last: date, workdays: frozenset[int]) -> list[date]:
    """The days a recurring task's coming rounds fall on, after *done_on*
    and up to *last* (RECURRING_PLAN_SPEC.md §3).

    A forecast: each round is taken to be done on the day it falls on, the
    current one on *done_on*, and the next is worked out as the recurrence
    does on completion - so "from completion" and "from due date", the
    calendar patterns, the start and end date all count as they will. A
    series done late moves its coming rounds. A round that falls on a day
    off is left out, but the series counts on from it; so does the remaining
    count, of which the current round is one.
    """
    from . import _compute_next_reopen_target

    unit = task.get("recurrence_unit")
    left = None
    if task.get("recurrence_end_type") == "count" and task.get("recurrence_remaining_count") is not None:
        left = int(task["recurrence_remaining_count"]) - 1
    probe = {**task, "completed": True}
    at = datetime.combine(done_on, time(12), tzinfo=dt_util.DEFAULT_TIME_ZONE)
    found: list[date] = []
    for _ in range(MAX_FORECAST_STEPS):
        if left is not None and left <= 0:
            break
        completed_at = at.astimezone(timezone.utc)
        probe["completed_at"] = completed_at.isoformat()
        target = _compute_next_reopen_target(probe, completed_at)
        if target is None:
            break
        local = dt_util.as_local(target)
        day = local.date()
        if day > last:
            break
        if left is not None:
            left -= 1
        probe["due_date"] = day.isoformat()
        if unit == "hours":
            # Done when it falls due: the next one counts from that moment.
            probe["due_time"] = local.strftime("%H:%M")
            at = local
        else:
            at = datetime.combine(day, time(12), tzinfo=dt_util.DEFAULT_TIME_ZONE)
        if day > done_on and day.weekday() in workdays and (not found or found[-1] != day):
            found.append(day)
    return found


def _reopen_day(task: dict) -> date | None:
    """The local date a completed task is set to open again on."""
    stamp = dt_util.parse_datetime(task.get("reopen_at") or "")
    return dt_util.as_local(stamp).date() if stamp else None


# ---------------------------------------------------------------------------
#  Reading a plan
# ---------------------------------------------------------------------------

@dataclass
class SourceList:
    """A list a plan draws from, as it reads right now."""

    entry_id: str
    name: str
    tasks: list[dict]
    # The todo entity of a linked list; None for a native one.
    entity_id: str | None = None
    # A linked list whose todo entity is not there or not answering: what it
    # reads as says nothing about its tasks.
    away: bool = False


def source_stamp(src: SourceList) -> str:
    """A fingerprint of a list's tasks as the plan reads them.

    The card keeps the tasks of every list of a plan; with this it loads a
    list again only when something in it has changed.
    """
    raw = json.dumps(src.tasks, sort_keys=True, default=str)
    return format(zlib.crc32(raw.encode()), "08x")


def all_lists(hass: HomeAssistant) -> list[SourceList]:
    """Every loaded list, native or linked, without its tasks.

    What a plan can choose its lists from. A linked list goes by the name
    of its todo entity.
    """
    stores = hass.data.get(DOMAIN, {})
    lists: list[SourceList] = []
    for other in hass.config_entries.async_entries(DOMAIN):
        if is_plan(other):
            continue
        store = stores.get(other.entry_id)
        if isinstance(store, HomeTasksStore):
            lists.append(SourceList(other.entry_id, plan_name(other), []))
        elif isinstance(store, ExternalTaskOverlayStore):
            state = hass.states.get(store.entity_id)
            lists.append(SourceList(
                other.entry_id, state.name if state else plan_name(other), [], store.entity_id,
            ))
    return lists


def plan_list_names(hass: HomeAssistant, entry: ConfigEntry) -> list[str]:
    """The names of a plan's lists, without reading their tasks."""
    wanted = set(entry.options.get(CONF_SOURCE_LISTS) or [])
    return [src.name for src in all_lists(hass) if not wanted or src.entry_id in wanted]


def source_lists(hass: HomeAssistant, entry: ConfigEntry) -> list[SourceList]:
    """The lists a plan may reference, with their tasks. No lists chosen
    means all of them."""
    return read_lists(hass, set(entry.options.get(CONF_SOURCE_LISTS) or []))


def read_lists(hass: HomeAssistant, wanted: set[str] | None = None) -> list[SourceList]:
    """Lists with their tasks: the ones in *wanted*, or all of them.

    Linked lists are read through the snapshot the sensors use - no I/O, so
    a plan can be read from an entity property as well as from a service.
    """
    from .external_view import get_external_tasks_snapshot
    from .websocket_api import _get_adapter

    stores = hass.data.get(DOMAIN, {})
    sources = [src for src in all_lists(hass) if not wanted or src.entry_id in wanted]
    for src in sources:
        if src.entity_id:
            src.tasks = get_external_tasks_snapshot(hass, src.entity_id)
            cached = hass.data.get(DATA_PROVIDER_FIELDS, {}).get(src.entity_id)
            if cached and cached[0] is _get_adapter(hass, src.entity_id):
                for task in src.tasks:
                    task.update(copy.deepcopy(cached[1].get(str(task["id"]), {})))
            state = hass.states.get(src.entity_id)
            src.away = state is None or state.state in (STATE_UNAVAILABLE, STATE_UNKNOWN)
        else:
            src.tasks = list(stores[src.entry_id].tasks)
    return sources


async def async_read_lists(hass: HomeAssistant, wanted: set[str] | None = None) -> list[SourceList]:
    """As read_lists, with a linked list whose provider has an adapter of
    its own (Todoist) read the way the card reads it: through the provider,
    with the fields only it reports - priority, labels and the like. A list
    that cannot be read that way keeps what the snapshot has."""
    from .provider_adapters import GenericAdapter
    from .websocket_api import _async_get_external_tasks, _get_adapter

    async def read_provider(src: SourceList) -> None:
        if not src.entity_id or src.away:
            return
        adapter = _get_adapter(hass, src.entity_id)
        if adapter is None or isinstance(adapter, GenericAdapter):
            return  # the snapshot is what the card gets too
        try:
            async with asyncio.timeout(PLAN_PROVIDER_TIMEOUT):
                tasks, _overlay = await _async_get_external_tasks(hass, src.entity_id)
        except Exception as err:  # noqa: BLE001 - the provider is away
            _LOGGER.debug("Reading %s through its provider failed: %s", src.entity_id, err)
            return
        src.tasks = tasks
        # Only provider-owned display fields are cached. Live status, due
        # dates and overlay fields must not be overwritten by an old read.
        fields = [field for field, supported in (
            ("priority", adapter.capabilities.can_sync_priority),
            ("tags", adapter.capabilities.can_sync_labels),
        ) if supported]
        hass.data.setdefault(DATA_PROVIDER_FIELDS, {})[src.entity_id] = (
            adapter, {str(task["id"]): {key: copy.deepcopy(task[key]) for key in fields if key in task}
                      for task in tasks},
        )

    sources = read_lists(hass, wanted)
    await asyncio.gather(*(read_provider(src) for src in sources))
    return sources


async def async_plan_view(hass: HomeAssistant, entry: ConfigEntry, store: PlanStore) -> PlanView:
    """A view of the plan for an answer - card, service or assistant - with
    its lists as async_read_lists reads them."""
    await _async_follow_external(hass, entry, store)
    wanted = set(entry.options.get(CONF_SOURCE_LISTS) or [])
    return PlanView(hass, entry, store, sources=await async_read_lists(hass, wanted))


class ListIndex:
    """Lists read once, with their tasks by id - to find a task in them."""

    def __init__(self, sources: list[SourceList]) -> None:
        self.sources = sources
        self.tasks = {src.entry_id: {str(t["id"]): t for t in src.tasks} for src in sources}
        self.linked = {src.entry_id for src in sources if src.entity_id}

    def find(
        self, task_id, list_hint: str | None = None, *, fallback: bool = True,
    ) -> tuple[str, dict] | None:
        """``(list entry id, task)`` for an id, trying its hinted list first.

        With fallback disabled, only the hinted list may supply the task.

        A task that is not in the list it is said to be in was deleted or
        moved. A move keeps the id only from one native list to another, and
        native ids are unique. A linked list's ids are its provider's: the
        same id elsewhere is another task, so a hinted lookup never leaves a
        linked list and never ends in one.
        """
        task_id = str(task_id)
        if list_hint and task_id in self.tasks.get(list_hint, {}):
            return list_hint, self.tasks[list_hint][task_id]
        if not fallback or (list_hint and list_hint in self.linked):
            return None
        for entry_id, by_id in self.tasks.items():
            if list_hint and entry_id in self.linked:
                continue
            if task_id in by_id:
                return entry_id, by_id[task_id]
        return None


class PlanView:
    """One reading of a plan against its lists, as of today.

    Build a new one after every change to the store: it indexes the tasks
    and the explicit placements once.
    """

    def __init__(
        self, hass: HomeAssistant, entry: ConfigEntry, store: PlanStore, today: date | None = None,
        sources: list[SourceList] | None = None,
    ) -> None:
        """*sources* are the plan's lists when they have just been read."""
        self.entry = entry
        self.store = store
        self.today = today or dt_util.now().date()
        self.workdays = plan_workdays(entry)
        # The plan's "today": a plan without weekends reads Monday on a Saturday.
        self.current = next_workday(self.today, self.workdays)
        self.include_due = bool(entry.options.get(CONF_INCLUDE_DUE, True))
        self.carry_over = entry.options.get(CONF_CARRY_OVER, DEFAULT_CARRY_OVER)
        # Coming rounds of recurring tasks are rows of their own - only on a
        # plan that shows due tasks: they are the due dates still to come.
        self.show_occurrences = self.include_due and bool(entry.options.get(CONF_SHOW_OCCURRENCES, False))
        self.sources = source_lists(hass, entry) if sources is None else sources
        self._names = {src.entry_id: src.name for src in self.sources}
        self._index = ListIndex(self.sources)
        self._tasks = self._index.tasks
        self._linked = self._index.linked
        self._away = {src.entry_id for src in self.sources if src.away}
        # (list, task id) -> the day the task is explicitly planned on, from
        # the current day on. Ids are only unique within a list: two linked
        # lists can hold a task with the same id. A recurring task can be
        # planned on several days: placed_days has all of them (placed the
        # last one).
        self.placed: dict[tuple[str, str], str] = {}
        self.placed_days: dict[tuple[str, str], set[str]] = {}
        # (list, task id) -> the days that must not show the task through its
        # due date: its row was moved away from there (a recurring task).
        self.skipped: dict[tuple[str, str], set[str]] = {}
        current_key = self.current.isoformat()
        for key, day in store.days.items():
            if key < current_key:
                continue
            for item in day["items"]:
                if item.get("skip"):
                    ref = self.item_key(item)
                    if ref is not None:
                        self.skipped.setdefault(ref, set()).add(key)
                elif not item.get("auto") and not item.get("done_on"):
                    ref = self.item_key(item)
                    if ref is not None:
                        self.placed[ref] = key
                        self.placed_days.setdefault(ref, set()).add(key)
        self._carry: tuple[str | None, list[tuple[str, dict]]] | None = None
        self._rounds: dict[tuple[str, str], date | None] = {}
        self._first_open: dict[tuple[str, str], str | None] = {}
        self._occurrences: dict[tuple[str, str], frozenset[str]] = {}

    # --- lookups ---

    def find(
        self, task_id, list_hint: str | None = None, *, fallback: bool = True,
    ) -> tuple[str, dict] | None:
        """Resolve an id, trying its hinted list first (see ListIndex.find)."""
        return self._index.find(task_id, list_hint, fallback=fallback)

    def key_of(self, task_id, list_hint: str | None = None) -> tuple[str, str] | None:
        """``(list entry id, task id)`` - what a task is on the plan."""
        found = self.find(task_id, list_hint)
        return (found[0], str(found[1]["id"])) if found else None

    def item_key(self, item: dict) -> tuple[str, str] | None:
        """The task a stored item refers to now; None once it is deleted."""
        return self.key_of(item["task_id"], item.get("list"))

    def unreadable(self, item: dict) -> bool:
        """Whether a stored item's list cannot be read right now.

        Its task is then not known to be gone - only not there to look at: a
        list that is not loaded (or no longer one of the plan's), or a linked
        list whose todo entity is missing or unavailable, which is how a
        provider that is away or still starting looks. A linked list that
        answers - also with no tasks at all - has lost a task it does not
        name; a native list always answers.
        """
        list_id = item.get("list")
        if not list_id or self.item_key(item) is not None:
            return False
        return list_id not in self._tasks or list_id in self._away

    def unread_items(self, day: date) -> list[dict]:
        """The stored items of *day* that a write must carry along unseen.

        A day is written as it reads (materialize), and an item whose list
        cannot be read does not read at all. Without these a reorder made
        while a provider is away would take its tasks off the plan for good.
        """
        stored = (self.store.days.get(day.isoformat()) or {}).get("items", [])
        return [item for item in stored if self.unreadable(item)]

    def kept_items(self, day: date, drop: set[tuple[str, str]] = frozenset()) -> list[dict]:
        """What a write of *day* keeps besides its rows: the items of lists
        that cannot be read (unread_items), and the day's skips - except
        those of the tasks in *drop*, which are put on the day again."""
        stored = (self.store.days.get(day.isoformat()) or {}).get("items", [])
        skips = [
            item for item in stored
            if item.get("skip") and self.item_key(item) is not None and self.item_key(item) not in drop
        ]
        return skips + self.unread_items(day)

    # --- recurring tasks ---

    def recurs(self, entry_id: str, task: dict) -> bool:
        """Whether a task of the list *entry_id* is a series that goes on."""
        return is_recurring(task) and self.round_of(entry_id, task) is not None

    def skips(self, entry_id: str, task: dict, key: str) -> bool:
        """Whether the day *key* keeps a recurring task off through a skip.

        Only while the task recurs: a skip is about one of its rounds. Once
        the series ends or recurrence is switched off, the task is a one-off
        one, and its due day shows it again (DAY_PLAN_SPEC.md §4 rule 7).
        """
        return key in self.skipped.get((entry_id, str(task["id"])), ()) and self.recurs(entry_id, task)

    def round_of(self, entry_id: str, task: dict) -> date | None:
        """The day of a recurring task's current round (round_day)."""
        ref = (entry_id, str(task["id"]))
        if ref not in self._rounds:
            self._rounds[ref] = (
                round_day(task, self.current, entry_id in self._linked) if is_recurring(task) else None
            )
        return self._rounds[ref]

    def plannable_from(self, entry_id: str, task: dict) -> date | None:
        """The first day a completed recurring task can be planned on: the
        day it opens again. None when it cannot be planned at all.

        The reopen lead can bring it back days before its next due date;
        from that day on it is work again.
        """
        if not task.get("completed") or not self.recurs(entry_id, task):
            return None
        return max(_reopen_day(task) or self.round_of(entry_id, task), self.current)

    def waiting(self) -> dict[str, dict[str, str]]:
        """Completed recurring tasks that can be planned: list -> task id ->
        the first day they can be planned on. For the card's search."""
        found: dict[str, dict[str, str]] = {}
        for src in self.sources:
            for task in src.tasks:
                start = self.plannable_from(src.entry_id, task)
                if start is not None:
                    found.setdefault(src.entry_id, {})[str(task["id"])] = start.isoformat()
        return found

    def first_open(self, entry_id: str, task: dict) -> str | None:
        """The first day from the current day on where an open recurring task
        has a row that is not done. Its row there completes it; the rows on
        later days are previews (RECURRING_PLAN_SPEC.md §2)."""
        ref = (entry_id, str(task["id"]))
        if ref not in self._first_open:
            days = set(self.placed_days.get(ref, ()))
            due = self.due_on(task, entry_id) if self.include_due else None
            if due is not None and not self.skips(entry_id, task, due.isoformat()):
                days.add(due.isoformat())
            days.update(key for key in self.occurrences(entry_id, task) if not self.skips(entry_id, task, key))
            if self.carry_over == "auto":
                _from, carried = self.carry_candidates()
                if any((e, str(t["id"])) == ref for e, t in carried):
                    days.add(self.current.isoformat())
            self._first_open[ref] = min(days) if days else None
        return self._first_open[ref]

    def occurrences(self, entry_id: str, task: dict) -> frozenset[str]:
        """The plan days a recurring task shows on as a coming round (plan
        setting "Show coming occurrences"), from the current day on.

        Its current round is on its due day as ever. Without a due date
        nothing puts it on a day, so the day of that round counts as well:
        the plan's current day for an open task, the day it opens for again
        for one that is done. The rounds after it are a forecast
        (coming_rounds), counted from the day the current one shows on.
        """
        ref = (entry_id, str(task["id"]))
        if ref not in self._occurrences:
            days: set[date] = set()
            if self.show_occurrences and self.recurs(entry_id, task):
                round_ = self.round_of(entry_id, task)
                shown = self.due_on(task, entry_id)
                if shown is None:
                    shown = due_day(round_, self.today, self.workdays) if round_ else self.current
                    days.add(shown)
                horizon = self.horizon()
                probe = {**task, "due_date": round_.isoformat()} if round_ else task
                days.update(coming_rounds(probe, shown, horizon[-1], self.workdays))
                days &= set(horizon)
            self._occurrences[ref] = frozenset(day.isoformat() for day in days)
        return self._occurrences[ref]

    def _shows_through_dates(self, entry_id: str, task: dict, day: date) -> bool:
        """Whether *day* shows the task by itself: its due day, or a day of
        one of its coming rounds. What an auto item stands for."""
        return self.include_due and (
            self.due_on(task, entry_id) == day or day.isoformat() in self.occurrences(entry_id, task)
        )

    def _auto_kind(self, entry_id: str, task: dict, day: date, completed: bool) -> str:
        """The kind of a row that is on *day* through the task's dates."""
        if self.due_on(task, entry_id) != day and day.isoformat() in self.occurrences(entry_id, task):
            return "occurrence"
        return self._due_kind(task, completed)

    def is_auto(self, task: dict, day: date, entry_id: str | None = None) -> bool:
        """Whether a task put on *day* is there through its due date anyway.

        Never on a plan that leaves due tasks out: there the item would not
        be shown at all, so planning a task on its due day would lose it.
        """
        return self.include_due and self.due_on(task, entry_id) == day

    def due_on(self, task: dict, entry_id: str | None = None) -> date | None:
        """The plan day a task is on through its due date.

        An open task: its due date. A recurring task that is done and waits
        for its next round (its list named with *entry_id*): the day of that
        round, once it lies after today - it is that day's work already.
        """
        if task.get("completed"):
            if entry_id is None or not task.get("due_date") or not self.recurs(entry_id, task):
                return None
            upcoming = self.round_of(entry_id, task)
            if upcoming is None or upcoming <= self.today:
                return None
            return due_day(upcoming, self.today, self.workdays)
        due = _parse_date(task.get("due_date"))
        return due_day(due, self.today, self.workdays) if due else None

    def horizon(self) -> list[date]:
        """The days that can be planned: the current one and the six after it."""
        return plan_dates(self.current, PLAN_HORIZON_DAYS, self.workdays)

    # --- rows ---

    def _row(
        self, entry_id: str, task: dict, kind: str, completed: bool, preview: bool = False,
    ) -> dict:
        return {
            "task_id": str(task["id"]),
            "entry_id": entry_id,
            "list_name": self._names.get(entry_id, entry_id),
            "title": task.get("title", ""),
            "priority": task.get("priority"),
            "tags": list(task.get("tags") or []),
            "assigned_person": task.get("assigned_person"),
            "assigned_persons": task_assignees(task),
            "due_date": task.get("due_date"),
            "due_time": task.get("due_time"),
            "completed": completed,
            # planned: put there on purpose. due / overdue: there through
            # the due date, and only movable, not removable.
            "kind": kind,
            # A recurring task's row that does not act on the task: a later
            # round, or the next one while the task is still done. Ticking
            # it would complete (or reopen) another round than the one shown.
            "preview": preview,
        }

    def _due_kind(self, task: dict, completed: bool) -> str:
        due = task.get("due_date")
        # A recurring task waiting for its next round is not late: on a
        # linked list its due date stays on the round it was done for.
        late = due and not completed and not task.get("completed") and due < self.today.isoformat()
        return "overdue" if late else "due"

    def carry_candidates(self) -> tuple[str | None, list[tuple[str, dict]]]:
        """What was planned on the last planned day and is still open.

        ``(that day, [(list entry id, task), ...])`` - only tasks that are
        not planned anywhere from the current day on.
        """
        if self._carry is not None:
            return self._carry
        self._carry = (None, [])
        current_key = self.current.isoformat()
        for key in sorted((k for k in self.store.days if k < current_key), reverse=True):
            planned = [i for i in self.store.days[key]["items"] if not i.get("auto")]
            if not planned:
                continue
            still_open: list[tuple[str, dict]] = []
            for item in planned:
                if item.get("done_on") or item.get("dropped"):
                    continue
                found = self.find(item["task_id"], item.get("list"))
                if (
                    found and not found[1].get("completed")
                    and (found[0], str(found[1]["id"])) not in self.placed
                ):
                    still_open.append(found)
            self._carry = (key, still_open)
            break
        return self._carry

    def day(self, day: date) -> dict:
        """One day of the plan, resolved against the lists as they are now."""
        key = day.isoformat()
        stored = self.store.days.get(key) or {}
        past = day < self.current
        rows: list[dict] = []
        seen: set[tuple[str, str]] = set()

        def preview(entry_id: str, task: dict, done: bool) -> bool:
            """A row of a recurring task that does not act on it (see _row)."""
            if done or past or not self.recurs(entry_id, task):
                return False
            if task.get("completed"):
                return True
            first = self.first_open(entry_id, task)
            return first is not None and key > first

        for item in stored.get("items", []):
            if item.get("skip"):
                continue
            found = self.find(item["task_id"], item.get("list"))
            if not found:
                continue  # the task was deleted: the reference just goes
            entry_id, task = found
            ref = (entry_id, str(task["id"]))
            if ref in seen:
                continue
            done = item.get("done_on") == key
            auto = bool(item.get("auto"))
            if not done and not past:
                if auto and not self._shows_through_dates(entry_id, task, day):
                    continue  # the due date (or the forecast) points elsewhere now
                if task.get("completed"):
                    # External completions are remembered in done_on by the
                    # source observer, even without a provider timestamp.
                    if _completed_on(task) == day:
                        done = True
                    elif not self.recurs(entry_id, task):
                        continue
                    # else: a recurring task waiting for its next round.
            seen.add(ref)
            rows.append(self._row(
                entry_id, task,
                (self._due_kind(task, done) if past else self._auto_kind(entry_id, task, day, done))
                if auto else "planned",
                done, preview(entry_id, task, done),
            ))

        if self.include_due and not past:
            due_rows: list[tuple[str, dict]] = []
            for src in self.sources:
                for task in src.tasks:
                    ref = (src.entry_id, str(task["id"]))
                    if ref in seen or self.skips(src.entry_id, task, key):
                        continue
                    if not self._shows_through_dates(src.entry_id, task, day):
                        continue
                    # Explicit wins: a task planned on another day is there
                    # only - unless it recurs, and then it is on several days.
                    if ref in self.placed and not self.recurs(src.entry_id, task):
                        continue
                    seen.add(ref)
                    due_rows.append((src.entry_id, task))
            # Committed dates come first: oldest due, then by time, then by
            # priority. A coming round is due on the day it shows on.
            kinds = {(e, str(t["id"])): self._auto_kind(e, t, day, False) for e, t in due_rows}
            due_rows.sort(key=lambda pair: _due_order(
                {**pair[1], "due_date": key}
                if kinds[(pair[0], str(pair[1]["id"]))] == "occurrence" else pair[1]
            ))
            rows = [
                self._row(e, t, kinds[(e, str(t["id"]))], False, preview(e, t, False))
                for e, t in due_rows
            ] + rows

        result = {
            "date": key,
            "note": stored.get("note") or "",
            "items": rows,
            "updated": stored.get("updated"),
            "updated_by": stored.get("updated_by"),
        }

        if day == self.current and self.carry_over != "off":
            from_day, candidates = self.carry_candidates()
            carried = [
                {**self._row(e, t, "planned", False), "carried_from": from_day}
                for e, t in candidates
                if (e, str(t["id"])) not in seen and not self.skips(e, t, key)
            ]
            if carried and self.carry_over == "auto":
                rows.extend(carried)
            elif carried and not any(row["kind"] == "planned" for row in rows):
                # An offer, made while nothing is planned for the day yet.
                result["carry_over"] = {"date": from_day, "items": carried}
        return result

    def days(self, start: date, count: int) -> list[dict]:
        """*count* plan days from *start* on."""
        return [self.day(day) for day in plan_dates(start, count, self.workdays)]

    def materialize(self, day: date) -> list[dict]:
        """The day as items to store: its full order, due items included."""
        key = day.isoformat()
        return [
            {
                "task_id": row["task_id"],
                "list": row["entry_id"],
                "auto": row["kind"] != "planned",
                "done_on": key if row["completed"] else None,
            }
            for row in self.day(day)["items"]
        ]


# ---------------------------------------------------------------------------
#  Changing a plan
# ---------------------------------------------------------------------------

def _check_writable(view: PlanView, day: date) -> None:
    horizon = view.horizon()
    if day not in horizon:
        raise ServiceValidationError(
            f"{day.isoformat()} can't be planned: the plan covers its workdays from "
            f"{horizon[0].isoformat()} to {horizon[-1].isoformat()}"
        )


def _find_plannable(view: PlanView, task_id, list_hint: str | None, day: date) -> tuple[str, dict]:
    """A task that can be put on *day*: an open one, or a recurring one that
    is done and opens again by then."""
    found = view.find(task_id, list_hint)
    if not found:
        raise ServiceValidationError(f"No task with id {task_id} in the lists of this plan")
    entry_id, task = found
    if task.get("completed"):
        title = task.get("title") or task_id
        start = view.plannable_from(entry_id, task)
        if start is None:
            raise ServiceValidationError(f"{title!r} is completed and can't be planned")
        if day < start:
            raise ServiceValidationError(
                f"{title!r} is done until {start.isoformat()}: it can be planned from that day on"
            )
    return found


def _move_off(
    hass: HomeAssistant, entry: ConfigEntry, store: PlanStore, view: PlanView,
    ref: tuple[str, str], key: str,
) -> None:
    """Take a recurring task's open row off one day, and only that one.

    Its other days are other rounds and stay. A row that is there through
    the due date would come back by itself: the day gets a skip for it.
    """
    day = store.days.get(key)
    if day is not None:
        day["items"] = [
            i for i in day["items"]
            if i.get("done_on") or i.get("skip") or view.item_key(i) != ref
        ]
    after = PlanView(hass, entry, store, today=view.today, sources=view.sources)
    if any(
        (row["entry_id"], row["task_id"]) == ref and not row["completed"]
        for row in after.day(date.fromisoformat(key))["items"]
    ):
        store.day(key)["items"].append(
            {"task_id": ref[1], "list": ref[0], "auto": True, "skip": True, "done_on": None}
        )


def _item_ref(item: dict) -> tuple[str, str]:
    """The task of an item as materialize() writes it: its list is current."""
    return item["list"], item["task_id"]


@contextmanager
def _all_or_nothing(store: PlanStore) -> Iterator[None]:
    """A change that is refused halfway leaves the plan as it was.

    Moving a task takes it off its old day before the new day is checked
    (too many items, a note too long). Without this the refusal would still
    have taken the task off the plan.
    """
    before = copy.deepcopy(store.days)
    try:
        yield
    except Exception:
        store.restore(before)
        raise


def _drop_open(
    view: PlanView, ref: tuple[str, str], from_key: str, except_key: str | None = None,
) -> None:
    """Take a task's open references out of the days from *from_key* on."""
    for key, day in view.store.days.items():
        if key < from_key or key == except_key:
            continue
        day["items"] = [i for i in day["items"] if i.get("done_on") or view.item_key(i) != ref]


def _stop_carrying(
    hass: HomeAssistant, entry: ConfigEntry, store: PlanStore, refs: set[tuple[str, str]],
) -> bool:
    """With carry-over ``auto``, the last planned day stops handing *refs* on.

    A task taken off the current day is otherwise back at once: it is still
    open on the day before, and that is all carry-over asks. Call it after
    the task's references were removed - only then does it read as carried.
    Returns whether there was something to stop.
    """
    view = PlanView(hass, entry, store)
    if view.carry_over != "auto" or not refs:
        return False
    from_day, candidates = view.carry_candidates()
    gone = {(entry_id, str(task["id"])) for entry_id, task in candidates} & refs
    if not gone:
        return False
    for item in store.days[from_day]["items"]:
        if not item.get("auto") and not item.get("done_on") and view.item_key(item) in gone:
            item["dropped"] = True
    return True


def _write(store: PlanStore, key: str, items: list[dict], updated_by: str, note=_UNSET) -> None:
    # The limit is on what somebody put on the day. What is there through
    # its due date comes by itself, in any number - with a hundred overdue
    # tasks the day would otherwise refuse every reorder.
    if sum(1 for item in items if not item.get("auto")) > MAX_PLAN_ITEMS_PER_DAY:
        raise ServiceValidationError(f"A day holds at most {MAX_PLAN_ITEMS_PER_DAY} planned tasks")
    day = store.day(key)
    day["items"] = items
    if note is not _UNSET:
        note = (note or "").strip()
        if len(note) > MAX_PLAN_NOTE_LENGTH:
            raise ServiceValidationError(f"The note is too long (max {MAX_PLAN_NOTE_LENGTH} characters)")
        day["note"] = note
    day["updated"] = dt_util.now().isoformat()
    day["updated_by"] = updated_by


async def async_plan_task(
    hass: HomeAssistant, entry: ConfigEntry, store: PlanStore, task_id,
    day: date | None = None, position: str = "bottom", list_hint: str | None = None,
    updated_by: str = "service", from_day: date | None = None,
) -> None:
    """Put a task on a day. From today on a task sits on one day only, so
    this moves it when it was planned elsewhere.

    A recurring task sits on several days, once per day: it is added to
    *day*. With *from_day* its row there moves (and only that one).
    """
    view = await async_plan_view(hass, entry, store)
    day = day or view.current
    _check_writable(view, day)
    entry_id, task = _find_plannable(view, task_id, list_hint, day)
    ref = (entry_id, str(task["id"]))

    with _all_or_nothing(store):
        if not view.recurs(entry_id, task):
            _drop_open(view, ref, view.current.isoformat())
        elif from_day is not None and from_day != day and from_day >= view.current:
            _move_off(hass, entry, store, view, ref, from_day.isoformat())
        view = PlanView(hass, entry, store, sources=view.sources)
        # The day's full order, so that "top" is the top of what the day shows.
        items = [i for i in view.materialize(day) if _item_ref(i) != ref]
        item = {
            "task_id": ref[1], "list": entry_id, "auto": view.is_auto(task, day, entry_id), "done_on": None,
        }
        if position == "top":
            items.insert(0, item)
        else:
            items.append(item)
        _write(store, day.isoformat(), items + view.kept_items(day, {ref}), updated_by)
        await store.async_save(view.today)


async def async_set_day(
    hass: HomeAssistant, entry: ConfigEntry, store: PlanStore,
    refs: list[tuple], day: date | None = None, note=_UNSET,
    mode: str = "merge", updated_by: str = "service",
) -> None:
    """Set a day's order.

    *refs* are ``(task id, list hint)`` in working order, optionally with
    the day a row was dragged from as a third value. ``merge`` keeps what is
    on the day and is not named, after the named ones - so a briefing can
    sort a day without wiping what the user planned the evening before.
    ``replace`` takes the unnamed ones off, except what is done and what is
    there through its due date.

    A named task that is planned elsewhere moves here - a recurring one is
    added instead, and moves only from the day it was dragged from.
    """
    view = await async_plan_view(hass, entry, store)
    day = day or view.current
    _check_writable(view, day)
    key = day.isoformat()

    # What is on the day already only changes its place - also what is done:
    # a reorder in the card names the day's rows as they stand.
    on_day = {_item_ref(item) for item in view.materialize(day)}
    wanted: dict[tuple[str, str], dict] = {}
    moved_from: dict[tuple[str, str], date] = {}
    for task_id, list_hint, *rest in refs:
        found = view.find(task_id, list_hint)
        if not found or (found[0], str(found[1]["id"])) not in on_day:
            found = _find_plannable(view, task_id, list_hint, day)
        ref = (found[0], str(found[1]["id"]))
        wanted.setdefault(ref, found[1])
        if rest and rest[0] is not None:
            moved_from.setdefault(ref, rest[0])

    with _all_or_nothing(store):
        for ref, task in wanted.items():
            if not view.recurs(ref[0], task):
                _drop_open(view, ref, view.current.isoformat(), except_key=key)
            elif ref in moved_from and moved_from[ref] != day and moved_from[ref] >= view.current:
                _move_off(hass, entry, store, view, ref, moved_from[ref].isoformat())
        view = PlanView(hass, entry, store, sources=view.sources)
        current = view.materialize(day)
        by_ref = {_item_ref(item): item for item in current}
        named = [
            by_ref.get(ref)
            or {"task_id": ref[1], "list": ref[0], "auto": view.is_auto(task, day, ref[0]), "done_on": None}
            for ref, task in wanted.items()
        ]
        rest = [item for item in current if _item_ref(item) not in wanted]
        taken_off: set[tuple[str, str]] = set()
        if mode == "replace":
            keep = [item for item in rest if item["done_on"] or item["auto"]]
            taken_off = {_item_ref(item) for item in rest} - {_item_ref(item) for item in keep}
            rest = keep
        _write(store, key, named + rest + view.kept_items(day, set(wanted)), updated_by, note)
        _stop_carrying(hass, entry, store, taken_off)
        await store.async_save(view.today)


async def async_unplan_task(
    hass: HomeAssistant, entry: ConfigEntry, store: PlanStore, task_id,
    list_hint: str | None = None, day: date | None = None,
) -> None:
    """Take a task off the plan. The task itself is not touched.

    With *day*, a recurring task leaves that day only; its other days are
    other rounds. Without, it leaves every day it was put on.
    """
    view = PlanView(hass, entry, store)
    task_id = str(task_id)
    found = view.find(task_id, list_hint)
    ref = (found[0], str(found[1]["id"])) if found else None
    if found and day is not None and view.recurs(*found):
        await _unplan_one_day(hass, entry, store, view, ref, found[1], day)
        return
    current_key = view.current.isoformat()
    removed = False
    for key, day in store.days.items():
        if ref is None or key < current_key:
            continue
        kept = [
            i for i in day["items"]
            if i.get("done_on") or i.get("auto") or view.item_key(i) != ref
        ]
        removed = removed or len(kept) != len(day["items"])
        day["items"] = kept
    # On the current day only because it was left open on the last planned
    # one: that day must stop handing it on, even if today's reference was
    # already materialized and has just been removed.
    if ref is not None and _stop_carrying(hass, entry, store, {ref}):
        removed = True
    if not removed:
        if found and view.include_due and view.due_on(found[1], found[0]) is not None:
            raise ServiceValidationError(
                f"{found[1].get('title') or task_id!r} is on the plan through its due date: "
                "move it to another day or change the due date"
            )
        if found and view.occurrences(found[0], found[1]):
            raise ServiceValidationError(
                f"{found[1].get('title') or task_id!r} is on the plan as a recurring task's coming "
                "rounds: take it off one day at a time (with a date)"
            )
        raise ServiceValidationError(f"No task with id {task_id} on the plan")
    await store.async_save(view.today)


async def _unplan_one_day(
    hass: HomeAssistant, entry: ConfigEntry, store: PlanStore, view: PlanView,
    ref: tuple[str, str], task: dict, day: date,
) -> None:
    """Take a recurring task's row off *day*. Its due day keeps it: that
    row can be moved, not removed (DAY_PLAN_SPEC.md §4 rule 7).

    That holds also where the task was planned on its due day, or is overdue
    on a day it was planned for: the planned row reads as "planned", but
    without it the due row is there. So a day that still shows the task
    through its due date refuses. A coming round (plan setting "Show coming
    occurrences") is only a forecast: its day gets a skip, as on a move.
    """
    title = task.get("title") or ref[1]
    if day < view.current:
        raise ServiceValidationError(f"{day.isoformat()} is past: its rows stay as they were left")
    key = day.isoformat()

    def open_row(v: PlanView) -> dict | None:
        return next((
            r for r in v.day(day)["items"]
            if (r["entry_id"], r["task_id"]) == ref and not r["completed"]
        ), None)

    if open_row(view) is None:
        raise ServiceValidationError(f"{title!r} is not open on {key}")
    due_refusal = ServiceValidationError(
        f"{title!r} is on {key} through its due date: move it to another day or change the due date"
    )
    with _all_or_nothing(store):
        stored = store.days.get(key)
        if stored is not None:
            stored["items"] = [
                i for i in stored["items"]
                if i.get("done_on") or i.get("skip") or view.item_key(i) != ref
            ]
        _stop_carrying(hass, entry, store, {ref})
        left = open_row(PlanView(hass, entry, store, today=view.today, sources=view.sources))
        if left is not None and left["kind"] != "occurrence":
            raise due_refusal
        if left is not None:
            store.day(key)["items"].append(
                {"task_id": ref[1], "list": ref[0], "auto": True, "skip": True, "done_on": None}
            )
        await store.async_save(view.today)


async def async_untick(
    hass: HomeAssistant, entry: ConfigEntry, store: PlanStore, task_id,
    list_hint: str | None = None,
) -> None:
    """Take back today's "done" of a task that is open (again).

    A recurring task that was ticked off and has been opened for its next
    round stays done on the day - un-ticking it in its list is not possible,
    it is open there. This takes the day's mark back and leaves the task as
    it is: the row is open on the day again, also when the task's due date
    has moved on. Nothing of the recurrence is rolled back.

    A task that is still completed is un-ticked in its list; the plan
    follows that by itself.
    """
    view = PlanView(hass, entry, store)
    found = view.find(task_id, list_hint)
    if not found:
        raise ServiceValidationError(f"No task with id {task_id} in the lists of this plan")
    entry_id, task = found
    if task.get("completed"):
        raise ServiceValidationError(
            f"{task.get('title') or task_id!r} is completed: reopen the task itself"
        )
    ref = (entry_id, str(task["id"]))
    key = view.today.isoformat()
    for item in (store.days.get(key) or {}).get("items", []):
        if item.get("done_on") == key and view.item_key(item) == ref:
            # Open on today again - so not on a later day as well, where its
            # next round may have been planned in the meantime. A task that
            # recurs keeps its later days: they are its other rounds.
            if not view.recurs(entry_id, task):
                _drop_open(view, ref, view.current.isoformat(), except_key=key)
            item["done_on"] = None
            # Kept on the day on purpose unless its due date holds it there.
            item["auto"] = view.is_auto(task, view.today, entry_id)
            item.pop("dropped", None)
            await store.async_save(view.today)
            return
    raise ServiceValidationError(f"{task.get('title') or task_id!r} is not done on today's plan")


async def async_leave_days_off(hass: HomeAssistant, entry: ConfigEntry, store: PlanStore) -> None:
    """After the plan's workdays changed: nothing stays planned on a day off.

    A task planned for a day that is no plan day any more would be on no day
    that is shown, and - being planned - not on its due day either. It moves
    to the workday before, as a due date on a day off does, or to the
    current day when that is already past. What is there through its due
    date or done stays: the first follows the due date by itself, the second
    is the record of its day.
    """
    view = PlanView(hass, entry, store)
    # From today on, not from the current plan day: on a Saturday that has
    # just become a day off, the Sunday lies before the plan's Monday and
    # is still ahead.
    today_key = view.today.isoformat()
    moved = False
    for key in sorted(store.days):
        day = _parse_date(key)
        if day is None or key < today_key or day.weekday() in view.workdays:
            continue
        stay = [i for i in store.days[key]["items"] if i.get("auto") or i.get("done_on")]
        move = [i for i in store.days[key]["items"] if not (i.get("auto") or i.get("done_on"))]
        note = store.days[key].get("note") or ""
        if not move and not note:
            continue
        target = store.day(due_day(day, view.today, view.workdays).isoformat())
        there = {(i.get("list"), i["task_id"]) for i in target["items"]}
        target["items"].extend(i for i in move if (i.get("list"), i["task_id"]) not in there)
        store.days[key]["items"] = stay
        # The day's focus goes where its tasks go - on a day nobody sees it
        # could be neither read nor cleared. A focus the other day already
        # has stays; this one is then dropped with its day.
        if note:
            if not target.get("note"):
                target["note"] = note
            store.days[key]["note"] = ""
        moved = True
    if moved:
        await store.async_save(view.today)


async def async_retarget(hass: HomeAssistant, old: tuple[str, str], new: tuple[str, str]) -> None:
    """A task is now *new* (list entry id, task id) where it was *old*.

    Moving a task to a list of the other kind makes it a new task with a new
    id there, and some providers (Bring!) make a new item of a renamed one.
    Its references on every plan follow it, so it keeps the days it was put
    on. A task that keeps its id within native lists is found anyway; this
    keeps its list hint right too.
    """
    old = (old[0], str(old[1]))
    new = (new[0], str(new[1]))
    if old == new:
        return
    native = {
        e.entry_id for e in hass.config_entries.async_entries(DOMAIN)
        if e.data.get("type") not in ("external", "plan")
    }

    def stale_hint(item: dict) -> bool:
        """A reference to this native task under a list it left earlier.

        Only native ids travel between lists (and they are unique), so only a
        native hint can be stale: its list no longer holds the id.
        """
        hint = item.get("list")
        if old[0] not in native or hint not in native or str(item["task_id"]) != old[1]:
            return False
        tasks = getattr(hass.data.get(DOMAIN, {}).get(hint), "tasks", None) or []
        return not any(str(t.get("id")) == old[1] for t in tasks)

    for entry in hass.config_entries.async_entries(DOMAIN):
        if not is_plan(entry):
            continue
        store = plan_store(hass, entry.entry_id)
        if store is None:
            continue
        changed = False
        for day in store.days.values():
            for item in day["items"]:
                if (item.get("list"), str(item["task_id"])) == old or stale_hint(item):
                    item["list"], item["task_id"] = new
                    changed = True
        if changed:
            await store.async_save(dt_util.now().date())


# ---------------------------------------------------------------------------
#  Following the lists
# ---------------------------------------------------------------------------

async def _async_follow_external(hass: HomeAssistant, entry: ConfigEntry, store: PlanStore) -> None:
    """Persist external ticks, also without a card or a provider timestamp.

    An open-to-done transition is evidence of a new completion. A stored
    reference on today is evidence too: only open tasks can be planned.
    An unrelated completed task first seen in a provider is not new work
    completed today, however old its due date is.
    """
    from . import _external_owns_recurrence
    from .external_watch import _recently_ours, provider_readable

    async with store._external_lock:
        sources = source_lists(hass, entry)
        view = PlanView(hass, entry, store, sources=sources)
        key = view.today.isoformat()
        stored = (store.days.get(key) or {}).get("items", [])
        # A skip is no reference: it says the task is *not* on the day.
        refs = {view.item_key(item) for item in stored if not item.get("done_on") and not item.get("skip")}
        for src in sources:
            if not src.entity_id or src.away or not provider_readable(hass, src.entity_id):
                continue
            previous = store._external_tasks.get(src.entry_id, {})
            current = {
                str(task["id"]): {key: task.get(key) for key in (
                    "completed", "due_date", "completed_at", "recurrence_enabled",
                )}
                for task in src.tasks
            }
            store._external_tasks[src.entry_id] = current
            for task_id, task in current.items():
                before = previous.get(task_id)
                if task.get("completed") and (
                    (before is not None and not before.get("completed"))
                    or (src.entry_id, task_id) in refs
                    or _completed_on(task) == view.today
                ):
                    await async_mark_completed(
                        hass, entry, store, task_id, src.entry_id,
                        (before or task).get("due_date"), sources=sources,
                    )
                elif before and before.get("completed") and not task.get("completed"):
                    # Open again through its recurrence, not unticked: the
                    # reopen moves the due date to the next occurrence, an
                    # untick leaves it. Without a due date only our own
                    # recent write tells - or the provider runs the series.
                    if task.get("recurrence_enabled") and (
                        (before.get("due_date") and task.get("due_date") != before.get("due_date"))
                        or _recently_ours(hass, src.entity_id, task_id)
                        or _external_owns_recurrence(hass, src.entity_id)
                    ):
                        continue  # the next occurrence, not a manual un-tick
                    await async_mark_reopened(hass, entry, store, task_id, src.entry_id)


async def async_mark_completed(
    hass: HomeAssistant, entry: ConfigEntry, store: PlanStore, task_id,
    list_hint: str | None = None, due_before: str | None = None,
    *, sources: list[SourceList] | None = None,
) -> None:
    """A task was completed: if it sits on today, today remembers it as done.

    *due_before* is the due date the task had when it was ticked off - a
    recurring task has moved on to its next occurrence by the time the plan
    looks.
    """
    if sources is None:
        # No provider round trip for a tick: the snapshot with the provider
        # fields last read (priority, labels) keeps the day in the order it
        # is shown in.
        sources = read_lists(hass, set(entry.options.get(CONF_SOURCE_LISTS) or []))
    view = PlanView(hass, entry, store, sources=sources)
    if view.current != view.today or task_id is None:
        return  # no plan day today
    # Events identify the current source, not a hint to a moved task.
    found = view.find(task_id, list_hint, fallback=False)
    if not found:
        return
    entry_id, task = found
    task_id = str(task["id"])
    ref = (entry_id, task_id)
    key = view.today.isoformat()
    due = _parse_date(due_before or task.get("pre_advance_due_date") or task.get("due_date"))
    was_due_today = (
        view.include_due and due is not None and due_day(due, view.today, view.workdays) == view.today
    ) or (
        # No due date, so the plan showed the round on today by itself as a
        # coming round (plan setting "Show coming occurrences").
        view.show_occurrences and due is None and bool(task.get("recurrence_enabled"))
        and key not in view.skipped.get(ref, ())
    )
    for item in (store.days.get(key) or {}).get("items", []):
        if not item.get("skip") and view.item_key(item) == ref:
            # A reorder can leave an auto reference behind after the due
            # date or plan settings change. It no longer belongs to today.
            if item.get("auto") and not was_due_today:
                continue
            if not item.get("done_on"):
                item["done_on"] = key
                await store.async_save(view.today)
            return

    if ref in view.placed and not task.get("recurrence_enabled"):
        # Planned on another day, so not on today. A recurring task is on
        # several days: today's round is done today all the same.
        return
    # Carried over without having been written yet (carry-over "auto").
    from_day = next(
        (k for k in sorted(store.days, reverse=True)
         if k < key and any(not i.get("auto") for i in store.days[k]["items"])),
        None,
    )
    was_carried = view.carry_over == "auto" and from_day is not None and any(
        view.item_key(i) == ref and not i.get("auto") and not i.get("done_on") and not i.get("dropped")
        for i in store.days[from_day]["items"]
    )
    if not (was_due_today or was_carried):
        return
    item = {"task_id": task_id, "list": entry_id, "auto": not was_carried, "done_on": key}
    day = store.day(key)
    if was_carried:
        day["items"].append(item)
    else:
        # Done, it keeps the place it had. It had no stored one: rows that
        # are there through their due date stand first, in their own order,
        # and it was one of them. So the day is written as it reads, with
        # the task where it stood - at the head of the stored items it would
        # have dropped behind every due row that is still open.
        # Without the task itself: completed, it does not read - unless it
        # recurs and is open and due again today, and then the done item is
        # the one reference the day keeps for it.
        shown = [i for i in view.materialize(view.today) if _item_ref(i) != ref]
        stored = {view.item_key(i) for i in day["items"]}
        mine = _due_order({
            **task,
            "due_date": due.isoformat() if due else None,
            "due_time": task.get("pre_advance_due_time", task.get("due_time")),
        })
        at = 0
        for index, other in enumerate(shown):
            other_ref = _item_ref(other)
            if other_ref in stored or _due_order(view._tasks[other_ref[0]][other_ref[1]]) > mine:
                break
            at = index + 1
        shown.insert(at, item)
        day["items"] = shown + view.kept_items(view.today)
    await store.async_save(view.today)


async def async_mark_reopened(
    hass: HomeAssistant, entry: ConfigEntry, store: PlanStore, task_id,
    list_hint: str | None = None, by_recurrence: bool = False,
) -> None:
    """A task was reopened: an un-tick takes back today's "done".

    The recurrence opening a task for its next occurrence (*by_recurrence*,
    as the reopened event says) is not an un-tick: what was done today
    stays done today.
    """
    view = PlanView(hass, entry, store)
    if task_id is None or by_recurrence:
        return
    found = view.find(task_id, list_hint, fallback=False)
    if not found:
        return
    ref = (found[0], str(found[1]["id"]))
    key = view.today.isoformat()
    for item in (store.days.get(key) or {}).get("items", []):
        if item.get("done_on") != key or view.item_key(item) != ref:
            continue
        item["done_on"] = None
        await store.async_save(view.today)
        return


# ---------------------------------------------------------------------------
#  Config entry
# ---------------------------------------------------------------------------

def plan_store(hass: HomeAssistant, entry_id: str) -> PlanStore | None:
    return hass.data.get(DATA_PLANS, {}).get(entry_id)


def resolve_plan(hass: HomeAssistant, name_or_id: str | None) -> tuple[ConfigEntry, PlanStore]:
    """The plan a service call means: by entry id or name, or the only one."""
    plans = [
        (entry, plan_store(hass, entry.entry_id))
        for entry in hass.config_entries.async_entries(DOMAIN) if is_plan(entry)
    ]
    plans = [(entry, store) for entry, store in plans if store is not None]
    if not name_or_id:
        if len(plans) == 1:
            return plans[0]
        raise ServiceValidationError(
            "There is no plan yet - add one under Settings → Devices & services → Home Tasks"
            if not plans else "There are several plans: name one with `plan`"
        )
    for entry, store in plans:
        if entry.entry_id == name_or_id or plan_name(entry).lower() == name_or_id.lower():
            return entry, store
    raise ServiceValidationError(f"No plan found with name or id: {name_or_id}")


async def async_setup_plan_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Load a plan and let it follow completions in its lists."""
    store = PlanStore(hass, entry.entry_id)
    await store.async_load()
    hass.data.setdefault(DATA_PLANS, {})[entry.entry_id] = store

    # Keep completions even with the sensor disabled and no dashboard open.
    from .external_view import async_subscribe_external

    source_unsubs: list[Callable[[], None]] = []

    @callback
    def _unsubscribe_sources() -> None:
        for unsub in source_unsubs:
            unsub()
        source_unsubs.clear()

    @callback
    def _on_source_update() -> None:
        hass.async_create_task(_async_follow_external(hass, entry, store))

    @callback
    def _subscribe_sources() -> None:
        _unsubscribe_sources()
        for src in source_lists(hass, entry):
            if src.entity_id:
                source_unsubs.extend(async_subscribe_external(hass, src.entity_id, _on_source_update))
        _on_source_update()

    @callback
    def _on_completed(event) -> None:
        hass.async_create_task(async_mark_completed(
            hass, entry, store, event.data.get("task_id"),
            event.data.get("entry_id"), event.data.get("due_date"),
        ))

    @callback
    def _on_reopened(event) -> None:
        hass.async_create_task(async_mark_reopened(
            hass, entry, store, event.data.get("task_id"), event.data.get("entry_id"),
            by_recurrence=event.data.get("reopened_by") == "recurrence",
        ))

    async def _on_options_changed(_hass: HomeAssistant, _entry: ConfigEntry) -> None:
        # The settings are read on every look at the plan; nothing to reload.
        # Only what was planned on a day that is a day off now has to move.
        await async_leave_days_off(hass, entry, store)
        _subscribe_sources()
        store.notify()

    entry.async_on_unload(hass.bus.async_listen(f"{DOMAIN}_task_completed", _on_completed))
    entry.async_on_unload(hass.bus.async_listen(f"{DOMAIN}_task_reopened", _on_reopened))
    entry.async_on_unload(entry.add_update_listener(_on_options_changed))
    entry.async_on_unload(_unsubscribe_sources)
    entry.async_on_unload(async_dispatcher_connect(hass, SIGNAL_LISTS_CHANGED, _subscribe_sources))
    _subscribe_sources()

    # The plan's tools for an LLM, there for as long as the plan is loaded.
    # A Home Assistant too old to have tool sets still gets the plan.
    try:
        from .llm_tools import async_register_plan_api
    except ImportError:
        _LOGGER.debug("No LLM tools for plan %s: this Home Assistant has none", plan_name(entry))
    else:
        async_register_plan_api(hass, entry, store)


def async_unload_plan_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    hass.data.get(DATA_PLANS, {}).pop(entry.entry_id, None)
