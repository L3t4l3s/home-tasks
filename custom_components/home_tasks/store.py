"""Data store for Home Tasks - per-entry storage."""

from __future__ import annotations

import logging
import re
import uuid
from collections.abc import Callable
from datetime import datetime, timezone, timedelta

_REOPEN_UNCHANGED = object()  # sentinel for "do not change this field"
_UNSET = object()  # sentinel for "field not provided" (partial defaults update)

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from .const import (
    CURRENT_USER,
    MAX_IMAGE_URL_LENGTH,
    MAX_NOTES_LENGTH,
    PRIORITY_LEVELS,
    MAX_RECURRENCE_VALUE,
    MAX_REOPEN_LEAD_MINUTES,
    MAX_REMINDER_OFFSET_MINUTES,
    MAX_REMINDERS_PER_TASK,
    MAX_SECTION_NAME_LENGTH,
    MAX_SECTIONS_PER_LIST,
    MAX_SUB_TASKS_PER_TASK,
    MAX_TAG_CATALOG,
    MAX_TAG_LENGTH,
    MAX_ASSIGNEES_PER_TASK,
    MAX_TAGS_PER_TASK,
    MAX_TASKS_PER_LIST,
    DEFAULT_DELETE_COMPLETED_DAYS,
    MAX_TITLE_LENGTH,
    RECURRENCE_FIELDS,
    STORAGE_VERSION,
    TODO_SORT_MODES,
    VALID_MONTH_PATTERNS,
    VALID_NTH_WEEK,
    VALID_RECURRENCE_ANCHORS,
    VALID_RECURRENCE_UNITS,
)

_LOGGER = logging.getLogger(__name__)

_DATE_PATTERN = re.compile(r"^\d{4}-\d{2}-\d{2}$")
_TIME_PATTERN = re.compile(r"^\d{2}:\d{2}$")
_MMDD_PATTERN = re.compile(r"^\d{2}-\d{2}$")

_MAX_HISTORY = 50  # max history entries per task
_HISTORY_FIELDS = ("title", "due_date", "due_time", "priority", "assigned_person", "assigned_persons", "tags", "notes", "recurrence_enabled")

# Fields that determine WHEN a completed recurring task reopens.  Editing any
# of them on a task that is (and stays) completed invalidates the persisted
# reopen_at / armed timer — see on_task_schedule_changed.
_SCHEDULE_FIELDS = (
    "due_date", "due_time", "recurrence_enabled", "recurrence_unit",
    "recurrence_value", "recurrence_type", "recurrence_weekdays",
    "recurrence_time", "recurrence_start_date", "recurrence_end_date",
    "recurrence_end_type", "recurrence_month_pattern",
    "recurrence_day_of_month", "recurrence_nth_week",
    "recurrence_anniversary", "recurrence_anchor", "recurrence_max_count",
    "recurrence_remaining_count", "recurrence_reopen_lead",
)

# What a recurring task's completion changed, kept on the task until it is
# reopened: a manual reopen undoes the completion and puts these back, the
# recurrence timer's reopen keeps them (Store._rollback_advanced_due).
_ADVANCE_STASH = (
    "pre_advance_due_date", "pre_advance_due_time",
    "pre_advance_remaining_count", "pre_advance_recurrence_enabled",
)


def _trim_history(hist: list) -> None:
    """Trim history in-place to _MAX_HISTORY entries."""
    if len(hist) > _MAX_HISTORY:
        del hist[:-_MAX_HISTORY]


def validate_text(value: str, max_length: int, field_name: str) -> str:
    """Validate and return a trimmed text field."""
    if not isinstance(value, str):
        raise ValueError(f"{field_name} must be a string")
    value = value.strip()
    if not value:
        raise ValueError(f"{field_name} must not be empty")
    if len(value) > max_length:
        raise ValueError(f"{field_name} exceeds maximum length of {max_length}")
    return value


def validate_date(value: str | None, field_name: str = "due_date") -> str | None:
    """Validate a date string (YYYY-MM-DD) or None."""
    if value is None:
        return None
    if not isinstance(value, str):
        raise ValueError(f"{field_name} must be a string or null")
    value = value.strip()
    if not value:
        return None
    if not _DATE_PATTERN.match(value):
        raise ValueError(f"{field_name} must be in YYYY-MM-DD format")
    try:
        year, month, day = int(value[:4]), int(value[5:7]), int(value[8:10])
        if not (1900 <= year <= 2100 and 1 <= month <= 12 and 1 <= day <= 31):
            raise ValueError(f"{field_name} contains invalid date components")
    except (IndexError, TypeError) as err:
        raise ValueError(f"{field_name} must be in YYYY-MM-DD format") from err
    return value


def validate_time(value: str | None) -> str | None:
    """Validate a time string (HH:MM) or None."""
    if value is None:
        return None
    if not isinstance(value, str):
        raise ValueError("due_time must be a string or null")
    value = value.strip()
    if not value:
        return None
    if not _TIME_PATTERN.match(value):
        raise ValueError("due_time must be in HH:MM format")
    h, m = int(value[:2]), int(value[3:5])
    if not (0 <= h <= 23 and 0 <= m <= 59):
        raise ValueError("due_time contains invalid time components")
    return value


# ---------------------------------------------------------------------------
# Per-field validators — shared between HomeTasksStore.async_update_task and
# ExternalTaskOverlayStore.async_set_overlay so the rules stay in one place.
# ---------------------------------------------------------------------------

def validate_notes(value):
    if not isinstance(value, str):
        raise ValueError("Notes must be a string")
    if len(value) > MAX_NOTES_LENGTH:
        raise ValueError(f"Notes exceed maximum length of {MAX_NOTES_LENGTH}")
    return value


def validate_priority(value):
    if value is not None and value not in PRIORITY_LEVELS:
        raise ValueError(
            "priority must be 1 (low), 2 (medium), 3 (high), 4 (urgent), 5 (critical), or null"
        )
    return value


def validate_completed(value):
    if not isinstance(value, bool):
        raise ValueError("completed must be a boolean")
    return value


def validate_recurrence_unit(value):
    if value is not None and value not in VALID_RECURRENCE_UNITS:
        raise ValueError(f"recurrence_unit must be one of {VALID_RECURRENCE_UNITS} or null")
    return value


def validate_recurrence_value(value):
    if not isinstance(value, int) or value < 1 or value > MAX_RECURRENCE_VALUE:
        raise ValueError(f"recurrence_value must be an integer between 1 and {MAX_RECURRENCE_VALUE}")
    return value


def recurrence_interval_minutes(task: dict) -> int | None:
    """The shortest gap between two occurrences, in minutes.

    Nominal, not calendar-exact: a month counts as 28 days, a year as 365,
    and "every week on Mon and Thu" as the 3 days from Mon to Thu.  It only
    has to tell whether a reopen lead fits inside the interval.
    """
    unit = task.get("recurrence_unit")
    value = task.get("recurrence_value") or 1
    if task.get("recurrence_type") == "weekdays":
        # Legacy weekdays mode (unmigrated): weekly on the listed days, and
        # it may carry no unit at all.
        unit, value = "weeks", 1
    days = {"days": 1, "weeks": 7, "months": 28, "years": 365}
    if unit == "hours":
        return value * 60
    if unit not in days:
        return None
    weekdays = sorted(set(task.get("recurrence_weekdays") or []))
    if unit == "weeks" and len(weekdays) > 1:
        gaps = [b - a for a, b in zip(weekdays, weekdays[1:])]
        gaps.append(weekdays[0] + 7 - weekdays[-1])
        return min(gaps) * 1440
    return value * days[unit] * 1440


def validate_recurrence_reopen_lead(value):
    """Minutes, or None: not set yet — the list's default is stamped when
    recurrence is switched on (async_update_task)."""
    if value is None:
        return None
    if isinstance(value, bool) or not isinstance(value, int) or not 0 <= value <= MAX_REOPEN_LEAD_MINUTES:
        raise ValueError(
            f"recurrence_reopen_lead must be minutes between 0 and {MAX_REOPEN_LEAD_MINUTES}"
        )
    return value


def validate_recurrence_enabled(value):
    if not isinstance(value, bool):
        raise ValueError("recurrence_enabled must be a boolean")
    return value


def validate_recurrence_type(value):
    # "weekdays" is accepted for backward compatibility with old stored tasks;
    # new tasks always use "interval" — the legacy mode is normalised on load.
    if value not in ("interval", "weekdays"):
        raise ValueError("recurrence_type must be 'interval' or 'weekdays'")
    return value


def validate_recurrence_month_pattern(value):
    if value is not None and value not in VALID_MONTH_PATTERNS:
        raise ValueError(
            f"recurrence_month_pattern must be one of {VALID_MONTH_PATTERNS} or null"
        )
    return value


def validate_recurrence_day_of_month(value):
    if value is None:
        return None
    if value == "last":
        return value
    if isinstance(value, bool) or not isinstance(value, int):
        raise ValueError("recurrence_day_of_month must be an integer 1–31, 'last' or null")
    if not (1 <= value <= 31):
        raise ValueError("recurrence_day_of_month must be between 1 and 31")
    return value


def validate_recurrence_nth_week(value):
    if value is None:
        return None
    if value == "last":
        return value
    if isinstance(value, bool) or not isinstance(value, int):
        raise ValueError("recurrence_nth_week must be 1–4, 'last' or null")
    if value not in VALID_NTH_WEEK:
        raise ValueError(f"recurrence_nth_week must be one of {VALID_NTH_WEEK} or null")
    return value


def validate_recurrence_anniversary(value):
    if value is None:
        return None
    if not isinstance(value, str):
        raise ValueError("recurrence_anniversary must be a 'MM-DD' string or null")
    value = value.strip()
    if not value:
        return None
    if not _MMDD_PATTERN.match(value):
        raise ValueError("recurrence_anniversary must be in MM-DD format")
    month, day = int(value[:2]), int(value[3:5])
    if not (1 <= month <= 12 and 1 <= day <= 31):
        raise ValueError("recurrence_anniversary contains invalid month or day")
    # Reject impossible (month, day) combinations like 02-30 or 04-31, but
    # explicitly allow 02-29 (handled by leap-year clamping at compute time).
    import calendar as _cal
    max_day = _cal.monthrange(2024, month)[1]  # 2024 is a leap year → handles 02-29
    if day > max_day:
        raise ValueError(f"recurrence_anniversary {value} is not a valid calendar date")
    return value


def validate_recurrence_anchor(value):
    if value not in VALID_RECURRENCE_ANCHORS:
        raise ValueError(
            f"recurrence_anchor must be one of {VALID_RECURRENCE_ANCHORS}"
        )
    return value


def validate_recurrence_weekdays(value):
    if not isinstance(value, list):
        raise ValueError("recurrence_weekdays must be a list")
    if not all(isinstance(d, int) and 0 <= d <= 6 for d in value):
        raise ValueError("recurrence_weekdays entries must be integers 0–6")
    return sorted(set(value))


def validate_recurrence_end_type(value):
    if value not in ("none", "date", "count"):
        raise ValueError("recurrence_end_type must be 'none', 'date', or 'count'")
    return value


def validate_recurrence_max_count(value):
    if value is not None and (not isinstance(value, int) or value < 1):
        raise ValueError("recurrence_max_count must be a positive integer or null")
    return value


def validate_recurrence_remaining_count(value):
    if value is not None and (not isinstance(value, int) or value < 0):
        raise ValueError("recurrence_remaining_count must be a non-negative integer or null")
    return value


def validate_assigned_person(value):
    if value is not None and (not isinstance(value, str) or len(value) > MAX_TITLE_LENGTH):
        raise ValueError("assigned_person must be a string entity_id or null")
    return value


def validate_assigned_persons(value):
    """Everyone a task is assigned to (issue #75): person entity ids, the
    primary assignee first. Duplicates and empty entries are dropped."""
    if value is None:
        return []
    if not isinstance(value, list):
        raise ValueError("assigned_persons must be a list of person entity ids")
    out: list[str] = []
    for item in value:
        validate_assigned_person(item)
        if item and item not in out:
            out.append(item)
    if len(out) > MAX_ASSIGNEES_PER_TASK:
        raise ValueError(f"A task can have at most {MAX_ASSIGNEES_PER_TASK} assignees")
    return out


def task_assignees(task: dict) -> list[str]:
    """A task's assignees, primary first - also for tasks stored before
    assigned_persons existed, which only carry assigned_person."""
    people = list(task.get("assigned_persons") or [])
    primary = task.get("assigned_person")
    if primary and primary not in people:
        people.insert(0, primary)
    return people


def default_assignees(defaults: dict) -> list[str]:
    """Who new tasks on a list are assigned to: the stored list, or the one
    assignee lists stored before a default could name several."""
    people = list(defaults.get("assignees") or [])
    if not people and defaults.get("assignee"):
        people = [defaults["assignee"]]
    return people


def person_of_user(hass, user_id: str | None) -> str | None:
    """The person entity of a Home Assistant user, or None (no user, or a
    user no person belongs to - a wall tablet's account, an automation)."""
    if not user_id:
        return None
    for state in hass.states.async_all("person"):
        if state.attributes.get("user_id") == user_id:
            return state.entity_id
    return None


def resolve_current_user(people: list[str], person: str | None) -> list[str]:
    """Default assignees as a new task takes them: current_user becomes the
    person of whoever creates it, and is left out where there is none."""
    out: list[str] = []
    for value in people:
        value = person if value == CURRENT_USER else value
        if value and value not in out:
            out.append(value)
    return out


def updated_default_assignees(current: dict, assignee, assignees, unset) -> list[str]:
    """The default assignees after a partial set_defaults: assignees replaces
    the list, assignee (older cards) sets it to that one person, and neither
    keeps what is stored."""
    if assignees is not unset:
        return validate_assigned_persons(assignees)
    if assignee is not unset:
        return [validate_assigned_person(assignee)] if assignee else []
    return default_assignees(current)


def _copy_assignees(source: dict, assigned_person: str | None) -> list[str]:
    """Who a copy of source is assigned to: everyone the source has when the
    copy keeps its primary, else just the one person it was made for."""
    if assigned_person and assigned_person == source.get("assigned_person"):
        return task_assignees(source)
    return [assigned_person] if assigned_person else []


def sync_assignee_fields(kwargs: dict) -> None:
    """Keep assigned_person (the primary assignee every older consumer reads)
    and assigned_persons (all of them) consistent in an update payload.

    assigned_persons wins when given: assigned_person becomes its first entry
    (or, if also given and listed, moves to the front). assigned_person alone
    keeps its old meaning - the single assignee - and resets the list to it.
    """
    if "assigned_persons" in kwargs:
        people = kwargs["assigned_persons"]
        primary = kwargs.get("assigned_person")
        if primary and primary in people:
            people = [primary] + [p for p in people if p != primary]
        elif primary:
            people = [primary] + people
        if len(people) > MAX_ASSIGNEES_PER_TASK:
            raise ValueError(f"A task can have at most {MAX_ASSIGNEES_PER_TASK} assignees")
        kwargs["assigned_persons"] = people
        kwargs["assigned_person"] = people[0] if people else None
    elif "assigned_person" in kwargs:
        kwargs["assigned_persons"] = [kwargs["assigned_person"]] if kwargs["assigned_person"] else []


def validate_tag_catalog(value):
    """A list's fixed tags (issue #61): normalised like a task's tags — lower
    case, no leading '#', no duplicates — up to MAX_TAG_CATALOG of them."""
    if not isinstance(value, list):
        raise ValueError("tag_catalog must be a list")
    if len(value) > MAX_TAG_CATALOG:
        raise ValueError(f"Maximum of {MAX_TAG_CATALOG} fixed tags allowed")
    cleaned: list[str] = []
    for tag in value:
        if not isinstance(tag, str):
            raise ValueError("Each tag must be a string")
        tag = tag.strip().lstrip("#").strip().lower()
        if not tag:
            continue
        if len(tag) > MAX_TAG_LENGTH:
            raise ValueError(f"Tag exceeds maximum length of {MAX_TAG_LENGTH}")
        if tag not in cleaned:
            cleaned.append(tag)
    return cleaned


def validate_tags(value):
    if not isinstance(value, list):
        raise ValueError("tags must be a list")
    if len(value) > MAX_TAGS_PER_TASK:
        raise ValueError(f"Maximum of {MAX_TAGS_PER_TASK} tags allowed")
    cleaned: list[str] = []
    seen: set[str] = set()
    for tag in value:
        if not isinstance(tag, str):
            raise ValueError("Each tag must be a string")
        tag = tag.strip().lower()
        if not tag:
            continue
        if len(tag) > MAX_TAG_LENGTH:
            raise ValueError(f"Tag exceeds maximum length of {MAX_TAG_LENGTH}")
        if tag not in seen:
            cleaned.append(tag)
            seen.add(tag)
    return cleaned


def validate_reminders(value):
    if not isinstance(value, list):
        raise ValueError("reminders must be a list")
    if len(value) > MAX_REMINDERS_PER_TASK:
        raise ValueError(f"Maximum of {MAX_REMINDERS_PER_TASK} reminders allowed")
    if not all(isinstance(r, int) and 0 <= r <= MAX_REMINDER_OFFSET_MINUTES for r in value):
        raise ValueError(f"Each reminder must be an integer between 0 and {MAX_REMINDER_OFFSET_MINUTES}")
    return sorted(set(value))


def validate_image_url(value):
    """Validate image_url: None or a string within the length cap."""
    if value is None:
        return None
    if not isinstance(value, str):
        raise ValueError("image_url must be a string or null")
    if len(value) > MAX_IMAGE_URL_LENGTH:
        raise ValueError(
            f"image_url must be at most {MAX_IMAGE_URL_LENGTH} characters"
        )
    return value


# Mapping field name → validator function. Used by both stores' update paths.
_FIELD_VALIDATORS = {
    "image_url": validate_image_url,
    "notes": validate_notes,
    "priority": validate_priority,
    "completed": validate_completed,
    "recurrence_unit": validate_recurrence_unit,
    "recurrence_value": validate_recurrence_value,
    "recurrence_reopen_lead": validate_recurrence_reopen_lead,
    "recurrence_enabled": validate_recurrence_enabled,
    "recurrence_type": validate_recurrence_type,
    "recurrence_weekdays": validate_recurrence_weekdays,
    "recurrence_month_pattern": validate_recurrence_month_pattern,
    "recurrence_day_of_month": validate_recurrence_day_of_month,
    "recurrence_nth_week": validate_recurrence_nth_week,
    "recurrence_anniversary": validate_recurrence_anniversary,
    "recurrence_anchor": validate_recurrence_anchor,
    "recurrence_end_type": validate_recurrence_end_type,
    "recurrence_max_count": validate_recurrence_max_count,
    "recurrence_remaining_count": validate_recurrence_remaining_count,
    "assigned_person": validate_assigned_person,
    "assigned_persons": validate_assigned_persons,
    "tags": validate_tags,
    "reminders": validate_reminders,
    "due_time": validate_time,
}


def apply_field_validators(kwargs: dict) -> None:
    """Run each validator on its field if present in kwargs (in-place)."""
    for field, validator in _FIELD_VALIDATORS.items():
        if field in kwargs:
            kwargs[field] = validator(kwargs[field])
    # Date fields use named validators with field_name kwarg
    if "due_date" in kwargs:
        kwargs["due_date"] = validate_date(kwargs["due_date"])
        if kwargs["due_date"] is None:
            kwargs["due_time"] = None  # clear time when date is cleared
    if "recurrence_start_date" in kwargs:
        kwargs["recurrence_start_date"] = validate_date(
            kwargs["recurrence_start_date"], "recurrence_start_date"
        )
    if "recurrence_end_date" in kwargs:
        kwargs["recurrence_end_date"] = validate_date(
            kwargs["recurrence_end_date"], "recurrence_end_date"
        )


class HomeTasksStore:
    """Manage todo list data for a single list (one per config entry)."""

    def __init__(self, hass: HomeAssistant, entry_id: str) -> None:
        """Initialize the store."""
        self._store = Store(hass, STORAGE_VERSION, f"home_tasks_{entry_id}")
        self._data: dict | None = None
        self._listeners: list[Callable[[], None]] = []
        # Called as on_task_completed(task, actor=<name>, user_id=<HA user id>)
        # — the completing user, when one is known (issue #65).
        self.on_task_completed: Callable[..., None] | None = None
        self.on_task_created: Callable[[dict], None] | None = None
        self.on_task_deleted: Callable[[str], None] | None = None
        # (task, previous primary, everyone assigned before)
        self.on_task_assigned: Callable[[dict, str | None, list[str]], None] | None = None
        # Fired instead of on_task_created when a task is RE-inserted into its
        # original list after a failed move: re-arms timers, no created event.
        self.on_task_restored: Callable[[dict], None] | None = None
        self.on_task_reopened: Callable[[dict], None] | None = None
        # Whether the reopen that on_task_reopened is being called for was
        # the recurrence opening the task for its next occurrence (its timer)
        # rather than somebody - a user, an automation, an assistant - taking
        # a tick back. The history cannot tell: a reopen without a user is
        # recorded as "recurrence" there either way.
        self.reopened_by_recurrence = False
        self.on_reminders_changed: Callable[[dict], None] | None = None
        # Fired when due/recurrence fields of a task that is (and stays)
        # completed are edited — the persisted reopen_at and any armed reopen
        # timer describe the pre-edit configuration and must be recomputed.
        self.on_task_schedule_changed: Callable[[dict], None] | None = None
        # Fired when the list starts reopening recurring tasks on completion:
        # the ones still waiting for their reopen come back now.
        self.on_reopen_on_complete_enabled: Callable[[], None] | None = None

    def async_add_listener(self, callback: Callable[[], None]) -> Callable[[], None]:
        """Add a listener for data changes. Returns a removal callable."""
        self._listeners.append(callback)
        return lambda: self._listeners.remove(callback) if callback in self._listeners else None

    async def async_load(self) -> None:
        """Load data from disk."""
        data = await self._store.async_load()
        if data is None:
            self._data = {"tasks": [], "sections": [], "defaults": {}, "settings": {}}
            await self._async_save()
        else:
            self._data = data
            self._data.setdefault("sections", [])
            self._data.setdefault("defaults", {})
            self._data.setdefault("settings", {})
            self._backfill_recurrence_fields()
            self._backfill_section_id()
            self._migrate_v1_to_v2()

    def _backfill_section_id(self) -> None:
        """Ensure every task has a section_id field (default None)."""
        for task in self._data.get("tasks", []):
            task.setdefault("section_id", None)

    def _migrate_v1_to_v2(self) -> None:
        """Add external sync fields (v1 → v2)."""
        for task in self._data.get("tasks", []):
            task.setdefault("external_id", None)
            task.setdefault("sync_source", None)

    def _backfill_recurrence_fields(self) -> None:
        """Add missing recurrence fields and migrate old format."""
        _MIGRATE = {
            "daily": (1, "days"),
            "weekly": (1, "weeks"),
            "biweekly": (2, "weeks"),
            "monthly": (1, "months"),
        }
        for task in self._data.get("tasks", []):
            # Migrate old recurrence_interval string to value + unit
            old = task.pop("recurrence_interval", None)
            if old and old in _MIGRATE and "recurrence_value" not in task:
                val, unit = _MIGRATE[old]
                task["recurrence_value"] = val
                task["recurrence_unit"] = unit
            # Normalise legacy "weekdays" mode to interval+weeks (UI no longer
            # distinguishes the two; reopen logic now drives the weekday filter
            # off recurrence_weekdays alone).
            if task.get("recurrence_type") == "weekdays":
                task["recurrence_type"] = "interval"
                task["recurrence_unit"] = "weeks"
                task.setdefault("recurrence_value", 1)
            task.setdefault("priority", None)
            task.setdefault("due_time", None)
            task.setdefault("reminders", [])
            task.setdefault("recurrence_value", 1)
            task.setdefault("recurrence_unit", None)
            task.setdefault("recurrence_enabled", False)
            task.setdefault("recurrence_type", "interval")
            task.setdefault("recurrence_weekdays", [])
            task.setdefault("recurrence_start_date", None)
            task.setdefault("recurrence_time", None)
            task.setdefault("recurrence_end_type", "none")
            task.setdefault("recurrence_end_date", None)
            task.setdefault("recurrence_max_count", None)
            task.setdefault("recurrence_remaining_count", None)
            task.setdefault("recurrence_month_pattern", None)
            task.setdefault("recurrence_day_of_month", None)
            task.setdefault("recurrence_nth_week", None)
            task.setdefault("recurrence_anniversary", None)
            task.setdefault("recurrence_anchor", "completion")
            task.setdefault("recurrence_reopen_lead", None)
            task.setdefault("completed_at", None)
            task.setdefault("assigned_person", None)
            task.setdefault("assigned_persons", [task["assigned_person"]] if task["assigned_person"] else [])
            task.setdefault("tags", [])
            task.setdefault("history", [])
            task.setdefault("image_url", None)

    async def _async_save(self) -> None:
        """Save data to disk."""
        await self._store.async_save(self._data)
        for listener in self._listeners:
            listener()

    @property
    def tasks(self) -> list[dict]:
        """Return all tasks sorted by order."""
        return sorted(self._data["tasks"], key=lambda t: t["sort_order"])

    def get_settings(self) -> dict:
        """Per-list policy settings (not task defaults).

        share_images: whether this list takes part in the cross-list image
        pool. Default True — the historical behaviour, where generating an
        image assigns it to every task with the same title everywhere. Off
        means this list neither takes an image from another list nor hands
        one over, which is what separate-but-similar lists need (three kids,
        the same chore, their own pictures).

        auto_generate_images: whether the background queue generates images
        for open tasks in this list. Default False — it spends money at the
        AI provider, so it has to be asked for.

        ai_task_entity_id / prompt_prefix: which AI entity draws this list's
        pictures and what goes in front of the title. The card that shows
        the list hands them over, so two dashboards with different styles
        no longer fight over one global value. None means "never told" —
        the queue then falls back to the card-wide config it was last
        given; an empty prefix is a real answer and stays "".
        """
        s = self._data.get("settings") or {}
        prefix = s.get("prompt_prefix")
        return {
            "share_images": s.get("share_images", True) is not False,
            "auto_generate_images": s.get("auto_generate_images", False) is True,
            "ai_task_entity_id": s.get("ai_task_entity_id") or None,
            "prompt_prefix": prefix if isinstance(prefix, str) else None,
            # The order of the list's todo entity (one of TODO_SORT_MODES).
            "todo_sort": s.get("todo_sort") if s.get("todo_sort") in TODO_SORT_MODES else "manual",
            "delete_completed": s.get("delete_completed", False) is True,
            "delete_completed_days": int(s.get("delete_completed_days") or DEFAULT_DELETE_COMPLETED_DAYS),
        }

    async def async_set_settings(
        self,
        share_images: object = _UNSET,
        auto_generate_images: object = _UNSET,
        ai_task_entity_id: object = _UNSET,
        prompt_prefix: object = _UNSET,
        todo_sort: object = _UNSET,
        delete_completed: object = _UNSET,
        delete_completed_days: object = _UNSET,
    ) -> dict:
        """Update per-list settings. Omitted fields keep their value."""
        current = self.get_settings()
        if todo_sort is _UNSET:
            todo_sort = current["todo_sort"]
        elif todo_sort not in TODO_SORT_MODES:
            raise ValueError(f"todo_sort must be one of {', '.join(TODO_SORT_MODES)}")
        if share_images is _UNSET:
            share_images = current["share_images"]
        if auto_generate_images is _UNSET:
            auto_generate_images = current["auto_generate_images"]
        if ai_task_entity_id is _UNSET:
            ai_task_entity_id = current["ai_task_entity_id"]
        if prompt_prefix is _UNSET:
            prompt_prefix = current["prompt_prefix"]
        if delete_completed is _UNSET:
            delete_completed = current["delete_completed"]
        if delete_completed_days is _UNSET:
            delete_completed_days = current["delete_completed_days"]
        self._data["settings"] = {
            "share_images": bool(share_images),
            "auto_generate_images": bool(auto_generate_images),
            "ai_task_entity_id": ai_task_entity_id or None,
            "prompt_prefix": prompt_prefix if isinstance(prompt_prefix, str) else None,
            "todo_sort": todo_sort,
            "delete_completed": bool(delete_completed),
            "delete_completed_days": int(delete_completed_days),
        }
        # Same reasoning as async_set_defaults: persist immediately, skip the
        # entity listener fanout - except for the todo entity's order, which
        # its state shows.
        if todo_sort != current["todo_sort"]:
            await self._async_save()
        else:
            await self._store.async_save(self._data)
        return self.get_settings()

    def get_defaults(self) -> dict:
        """List-level defaults applied to every newly created task, no matter
        which path creates it — card, WS, service, voice or todo platform
        (issues #44 / #46)."""
        d = self._data.get("defaults") or {}
        people = default_assignees(d)
        return {
            # assignee: the first of assignees, for cards and automations
            # from before a default could name several people.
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
            # Not stamped onto new tasks either: a task takes it over when its
            # recurrence is switched on (async_update_task) and keeps it when
            # this changes later.  0 = reopen when due.
            "recurrence_reopen_lead": d.get("recurrence_reopen_lead") or 0,
            # A list policy, not stamped: every recurring task of the list
            # reopens the moment it is ticked off, its due date already on the
            # next occurrence; the reopen lead has nothing to do then.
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
        recurrence_reopen_lead: object = _UNSET,
        assignees: object = _UNSET,
        recurrence_reopen_on_complete: object = _UNSET,
    ) -> dict:
        """Update the list-level defaults.

        Partial semantics: a field left at _UNSET keeps its current value, so
        WS clients updating only one field cannot silently wipe the other.
        Passing None (assignee) or [] (reminders) clears a field explicitly.
        Defaults are not reflected in any entity state, so this skips the
        listener fanout and coalesces disk writes instead of forcing an
        immediate full-store save per editor interaction.
        """
        current = self.get_defaults()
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
        if recurrence_reopen_lead is _UNSET:
            recurrence_reopen_lead = current["recurrence_reopen_lead"]
        else:
            recurrence_reopen_lead = validate_recurrence_reopen_lead(recurrence_reopen_lead) or 0
        if recurrence_reopen_on_complete is _UNSET:
            recurrence_reopen_on_complete = current["recurrence_reopen_on_complete"]
        elif not isinstance(recurrence_reopen_on_complete, bool):
            raise ValueError("recurrence_reopen_on_complete must be true or false")
        self._data["defaults"] = {
            # assignee kept beside assignees, so a downgrade still finds one.
            "assignee": people[0] if people else None,
            "assignees": people,
            "reminders": reminders,
            "tags": tags,
            "priority": priority,
            "section_id": section_id or None,
            "tag_catalog": tag_catalog,
            "recurrence_reopen_lead": recurrence_reopen_lead,
            "recurrence_reopen_on_complete": recurrence_reopen_on_complete,
        }
        # Immediate save (not async_delay_save): a pending delayed write of an
        # unloaded store instance could clobber newer disk state after a
        # config-entry reload, and the WS ack must mean "persisted".  Client-
        # side write coalescing already keeps the frequency low; only the
        # entity listener fanout is skipped here — except when the fixed tags
        # or the reopen lead changed: cards show those (the lead in the editor
        # of a task not recurring yet), and reload on the listener's sensor update.
        now = self.get_defaults()
        if any(now[k] != current[k] for k in (
            "tag_catalog", "recurrence_reopen_lead", "recurrence_reopen_on_complete",
        )):
            await self._async_save()
        else:
            await self._store.async_save(self._data)
        if (
            now["recurrence_reopen_on_complete"] and not current["recurrence_reopen_on_complete"]
            and self.on_reopen_on_complete_enabled
        ):
            self.on_reopen_on_complete_enabled()
        return self.get_defaults()

    async def async_add_task(
        self,
        title: str,
        actor: str | None = None,
        assigned_person: str | None = None,
        due_date: str | None = None,
        due_time: str | None = None,
        reminders: list | None = None,
        notes: str | None = None,
        priority: int | None = None,
        tags: list | None = None,
        section_id: str | None = None,
        sub_tasks: list[str] | None = None,
        recurrence: dict | None = None,
        assigned_persons: list | None = None,
        current_person: str | None = None,
    ) -> dict:
        """Add a task, optionally with an initial due date/time (issue #38),
        reminders (issue #43), notes, priority, sub-tasks (issue #70) and
        recurrence fields (any of RECURRENCE_FIELDS, as the update path takes
        them).

        Creating with these set (instead of add + update) keeps a single
        history entry / task_created event and no intermediate bare state.
        A due_time without a due_date is meaningless and dropped.

        current_person is the person of the user creating the task: it takes
        the place of current_user in the list's default assignees.
        """
        title = validate_text(title, MAX_TITLE_LENGTH, "Task title")
        # List-level defaults (issues #44 / #46): only fill fields the caller
        # did not provide, so explicit values always win — including an
        # explicit empty reminders list ([] means "no reminders", only None
        # means "not provided", mirroring the assignee check).
        defaults = self._data.get("defaults") or {}
        if assigned_person is None and not assigned_persons:
            assigned_persons = resolve_current_user(default_assignees(defaults), current_person)
        if reminders is None and defaults.get("reminders"):
            reminders = list(defaults["reminders"])
        if tags is None and defaults.get("tags"):
            tags = list(defaults["tags"])
        if priority is None and defaults.get("priority"):
            priority = defaults["priority"]
        if section_id is None and defaults.get("section_id"):
            # A default pointing at a section that has since been deleted is a
            # stale preference, not an instruction: ignore it rather than
            # letting it fail every creation on the list.
            known = {s["id"] for s in self._data.get("sections", [])}
            if defaults["section_id"] in known:
                section_id = defaults["section_id"]
        if assigned_persons:
            people = {"assigned_persons": validate_assigned_persons(assigned_persons)}
            if assigned_person is not None:
                people["assigned_person"] = validate_assigned_person(assigned_person)
            sync_assignee_fields(people)
            assigned_person, assigned_persons = people["assigned_person"], people["assigned_persons"]
        else:
            if assigned_person is not None:
                assigned_person = validate_assigned_person(assigned_person)
            assigned_persons = [assigned_person] if assigned_person else []
        due_date = validate_date(due_date, "due_date")
        due_time = validate_time(due_time) if due_date else None
        reminders = validate_reminders(reminders) if reminders else []
        notes = validate_notes(notes) if notes else ""
        priority = validate_priority(priority)
        tags = validate_tags(tags) if tags else []
        if section_id is not None:
            self._validate_section_id(section_id)
        sub_titles = [validate_text(t, MAX_TITLE_LENGTH, "Sub-task title") for t in sub_tasks or []]
        recurrence = {k: v for k, v in (recurrence or {}).items() if k in RECURRENCE_FIELDS}
        self._validate_update_kwargs(recurrence)
        if len(sub_titles) > MAX_SUB_TASKS_PER_TASK:
            raise ValueError(f"Maximum number of sub-tasks ({MAX_SUB_TASKS_PER_TASK}) reached")
        if len(self._data["tasks"]) >= MAX_TASKS_PER_LIST:
            raise ValueError(f"Maximum number of tasks ({MAX_TASKS_PER_LIST}) reached")
        max_order = max((t["sort_order"] for t in self._data["tasks"]), default=-1)
        created_entry: dict = {"ts": datetime.now(timezone.utc).isoformat(), "action": "created"}
        if actor:
            created_entry["by"] = actor
        history = [created_entry]
        if assigned_person:
            # A task born with an assignee records it, same entry shape as
            # the update path — the history view otherwise never learns who
            # the task was assigned to at creation.
            assigned_entry: dict = {
                "ts": created_entry["ts"],
                "action": "updated",
                "field": "assigned_person",
                "from": None,
                "to": assigned_person,
            }
            if actor:
                assigned_entry["by"] = actor
            history.append(assigned_entry)
            if len(assigned_persons) > 1:
                # Everyone else, too - as the update path records a list.
                history.append({**assigned_entry, "field": "assigned_persons", "from": [], "to": list(assigned_persons)})
        task = {
            "id": str(uuid.uuid4()),
            "title": title,
            "completed": False,
            "notes": notes,
            "due_date": due_date,
            "sort_order": max_order + 1,
            "sub_items": [
                {"id": str(uuid.uuid4()), "title": t, "completed": False} for t in sub_titles
            ],
            "priority": priority,
            "due_time": due_time,
            "reminders": reminders,
            "recurrence_value": 1,
            "recurrence_unit": None,
            "recurrence_enabled": False,
            "recurrence_type": "interval",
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
            "recurrence_reopen_lead": None,
            "completed_at": None,
            "reopen_at": None,
            "assigned_person": assigned_person,
            "assigned_persons": assigned_persons,
            "tags": tags,
            "image_url": None,
            "history": history,
            "external_id": None,
            "sync_source": None,
            "section_id": section_id,
        }
        task.update(recurrence)
        if "recurrence_max_count" in recurrence:
            task["recurrence_remaining_count"] = task["recurrence_max_count"]
        if task["recurrence_enabled"] and "recurrence_reopen_lead" not in recurrence:
            task["recurrence_reopen_lead"] = self.default_reopen_lead(task)
        self._data["tasks"].append(task)
        await self._async_save()
        if self.on_task_created:
            self.on_task_created(task)
        # A task born with an assignee (explicit or via the list default)
        # still announces it, so "notify the assignee" automations keep
        # working for creation paths that never go through async_update_task.
        if assigned_person and self.on_task_assigned:
            self.on_task_assigned(task, None)
        return task

    def get_task(self, task_id: str) -> dict:
        """Get a task by ID."""
        for task in self._data["tasks"]:
            if task["id"] == task_id:
                return task
        raise ValueError("Task not found")

    _UPDATABLE_FIELDS = (
        "title", "completed", "notes", "due_date", "due_time", "priority",
        "reminders", "recurrence_value", "recurrence_unit", "recurrence_enabled",
        "recurrence_type", "recurrence_weekdays", "recurrence_start_date",
        "recurrence_time", "recurrence_end_type", "recurrence_end_date",
        "recurrence_max_count", "recurrence_remaining_count",
        "recurrence_month_pattern", "recurrence_day_of_month",
        "recurrence_nth_week", "recurrence_anniversary", "recurrence_anchor",
        "recurrence_reopen_lead",
        "assigned_person", "assigned_persons", "tags", "section_id", "image_url",
    )

    async def async_update_task(
        self, task_id: str, actor: str | None = None, actor_user_id: str | None = None, **kwargs
    ) -> dict:
        """Update a task's fields.

        *actor* is the name the history records; *actor_user_id* the HA user
        behind it, handed to the completion event so automations can tell
        who ticked the task off.
        """
        task = self.get_task(task_id)
        self._validate_update_kwargs(kwargs)
        if "section_id" in kwargs:
            self._validate_section_id(kwargs["section_id"])
        snapshot = self._snapshot_task(task)
        self._apply_field_updates(task, kwargs)
        if (not snapshot["recurrence_enabled"] and task.get("recurrence_enabled")
                and "recurrence_reopen_lead" not in kwargs):
            task["recurrence_reopen_lead"] = self.default_reopen_lead(task)
        self._handle_completion_transition(task, snapshot, kwargs, actor, actor_user_id)
        # Completed before AND after this update (transitions are handled by
        # on_task_completed / on_task_reopened above): a due/recurrence edit
        # invalidates the reopen schedule armed at completion time.
        if (
            snapshot["completed"]
            and task.get("completed", False)
            and any(k in kwargs for k in _SCHEDULE_FIELDS)
            and self.on_task_schedule_changed
        ):
            # A deliberate due/recurrence edit while completed takes ownership of
            # the dates, so a later reopen must not roll them back to the
            # pre-completion occurrence.
            self._clear_advance_stash(task)
            self.on_task_schedule_changed(task)
        if any(k in kwargs for k in _HISTORY_FIELDS) or "completed" in kwargs:
            self._record_history(task, snapshot, kwargs, actor)
        self._fire_update_callbacks(task, snapshot)
        await self._async_save()
        return task

    def default_reopen_lead(self, task: dict) -> int:
        """The list's reopen lead for a task whose recurrence is switched on.

        Taken over once, then the task's own: changing the list default later
        leaves it alone.  A lead the interval can't hold becomes 0 — the
        card starts the interval long enough, other paths may not.
        """
        lead = self.get_defaults().get("recurrence_reopen_lead", 0)
        interval = recurrence_interval_minutes(task)
        return lead if interval is not None and lead < interval else 0

    @staticmethod
    def _validate_update_kwargs(kwargs: dict) -> None:
        """Validate every field present in kwargs and normalise list values in-place."""
        if "title" in kwargs:
            kwargs["title"] = validate_text(kwargs["title"], MAX_TITLE_LENGTH, "Task title")
        if "recurrence_time" in kwargs:
            kwargs["recurrence_time"] = validate_time(kwargs["recurrence_time"])
        apply_field_validators(kwargs)
        sync_assignee_fields(kwargs)

    @staticmethod
    def _snapshot_task(task: dict) -> dict:
        """Capture pre-update field values for diffing in callbacks/history."""
        return {
            "completed": task.get("completed", False),
            "assigned_person": task.get("assigned_person"),
            "assigned_persons": task_assignees(task),
            "due_date": task.get("due_date"),
            "due_time": task.get("due_time"),
            "reminders": task.get("reminders", []),
            "title": task.get("title", ""),
            "priority": task.get("priority"),
            "tags": list(task.get("tags", [])),
            "notes": task.get("notes", ""),
            "recurrence_enabled": task.get("recurrence_enabled", False),
        }

    def _apply_field_updates(self, task: dict, kwargs: dict) -> None:
        """Copy validated kwargs into the task dict (whitelisted fields only)."""
        for key, value in kwargs.items():
            if key in self._UPDATABLE_FIELDS:
                task[key] = value
        # When max_count is set without an explicit remaining override, reset remaining to match
        if "recurrence_max_count" in kwargs and "recurrence_remaining_count" not in kwargs:
            task["recurrence_remaining_count"] = task.get("recurrence_max_count")

    @staticmethod
    def _clear_advance_stash(task: dict) -> None:
        """Drop the pre-completion stash without restoring it.

        Used by the scheduled recurrence reopen, where the advance made at
        completion time IS the task's real next occurrence."""
        for key in _ADVANCE_STASH:
            task.pop(key, None)

    @staticmethod
    def _rollback_advanced_due(task: dict, keep_due: bool = False) -> None:
        """Undo a completion's advance when that completion is manually
        reopened.

        Completing a recurring task rolls due_date/due_time forward to the next
        occurrence (see _on_task_completed) and, with an end after N times,
        counts one off (switching the recurrence off after the last). A manual
        un-tick means the completion was undone, so all of that is undone too —
        otherwise an accidental tick-then-untick leaves the task stuck a cycle
        ahead, or a run short. A no-op when there is nothing stashed
        (non-recurring tasks, or a reopen not following a completion).

        keep_due: the reopen sets the due date itself; only the count goes
        back."""
        if "pre_advance_remaining_count" in task:
            task["recurrence_remaining_count"] = task.pop("pre_advance_remaining_count")
        if task.pop("pre_advance_recurrence_enabled", False):
            task["recurrence_enabled"] = True
        if "pre_advance_due_date" not in task or keep_due:
            task.pop("pre_advance_due_date", None)
            task.pop("pre_advance_due_time", None)
            return
        old_date = task.pop("pre_advance_due_date")
        old_time = task.pop("pre_advance_due_time", None)
        now = datetime.now(timezone.utc).isoformat()
        hist = task.setdefault("history", [])
        if task.get("due_date") != old_date:
            hist.append({"ts": now, "action": "updated", "field": "due_date",
                         "from": task.get("due_date"), "to": old_date, "by": "recurrence"})
        if task.get("due_time") != old_time:
            hist.append({"ts": now, "action": "updated", "field": "due_time",
                         "from": task.get("due_time"), "to": old_time, "by": "recurrence"})
        _trim_history(hist)
        task["due_date"] = old_date
        task["due_time"] = old_time

    def _handle_completion_transition(
        self, task: dict, snapshot: dict, kwargs: dict,
        actor: str | None = None, actor_user_id: str | None = None,
    ) -> None:
        """Update completed_at, decrement remaining recurrence count, fire callbacks."""
        was_completed = snapshot["completed"]
        is_completed = task.get("completed", False)
        if is_completed and not was_completed:
            task["completed_at"] = datetime.now(timezone.utc).isoformat()
            # A stash from an earlier completion that was never reopened
            # (e.g. completed again after an import) is not this one's.
            self._clear_advance_stash(task)
            # Decrement remaining recurrence count - remembered, so a manual
            # reopen can give the occurrence back (_rollback_advanced_due).
            if task.get("recurrence_end_type") == "count" and task.get("recurrence_remaining_count") is not None:
                task["pre_advance_remaining_count"] = task["recurrence_remaining_count"]
                remaining = task["recurrence_remaining_count"] - 1
                task["recurrence_remaining_count"] = max(0, remaining)
                if remaining <= 0 and task.get("recurrence_enabled"):
                    task["recurrence_enabled"] = False
                    task["pre_advance_recurrence_enabled"] = True
            # Notify: fires event + schedules recurrence (no-op if recurrence not configured)
            if self.on_task_completed:
                self.on_task_completed(task, actor=actor, user_id=actor_user_id)
        elif not is_completed and was_completed:
            task["completed_at"] = None
            task["reopen_at"] = None  # manual reopen — pending schedule is void
            # update_task is only ever user/automation driven (the recurrence
            # timer reopens via async_reopen_task(scheduled=True)), so this
            # reopen always undoes the completion's advance - except a due
            # date the same update sets, which wins.
            self._rollback_advanced_due(
                task, keep_due="due_date" in kwargs or "due_time" in kwargs)
            self.reopened_by_recurrence = False
            if self.on_task_reopened:
                self.on_task_reopened(task)

    # Field name → format of the history entry it should produce when changed.
    #   "from_to": include both from and to values
    #   "to_only": include only to (used for booleans like recurrence_enabled)
    #   "marker":  include neither (used when the actual value is sensitive, e.g. notes)
    _HISTORY_ENTRY_FORMATS = {
        "title": "from_to",
        "due_date": "from_to",
        "due_time": "from_to",
        "priority": "from_to",
        "assigned_person": "from_to",
        "assigned_persons": "from_to",
        "tags": "from_to",
        "notes": "marker",
        "recurrence_enabled": "to_only",
    }

    @classmethod
    def _record_history(cls, task: dict, snapshot: dict, kwargs: dict, actor: str | None) -> None:
        """Append history entries for any fields that actually changed."""
        _now = datetime.now(timezone.utc).isoformat()
        _by = {"by": actor} if actor else {}
        new_hist: list[dict] = []

        for field, fmt in cls._HISTORY_ENTRY_FORMATS.items():
            if field not in kwargs:
                continue
            new_value = task.get(field)
            old_value = snapshot[field]
            # list fields need a copy for accurate diffing
            if field in ("tags", "assigned_persons"):
                new_value = list(new_value or [])
            # A change of the primary alone already shows as assigned_person;
            # only record the list when who is assigned actually changed.
            if field == "assigned_persons" and (
                set(new_value) == set(old_value or [])
                or (len(new_value) <= 1 and len(old_value or []) <= 1)
            ):
                continue
            if new_value == old_value:
                continue
            entry = {"ts": _now, "action": "updated", "field": field, **_by}
            if fmt == "from_to":
                entry["from"] = old_value
                entry["to"] = new_value
            elif fmt == "to_only":
                entry["to"] = new_value
            new_hist.append(entry)

        was_completed = snapshot["completed"]
        is_completed = task.get("completed", False)
        if is_completed and not was_completed:
            new_hist.append({"ts": _now, "action": "completed", **_by})
        elif not is_completed and was_completed:
            new_hist.append({"ts": _now, "action": "reopened", "by": actor or "user"})

        if new_hist:
            hist = task.setdefault("history", [])
            hist.extend(new_hist)
            _trim_history(hist)

    def _fire_update_callbacks(self, task: dict, snapshot: dict) -> None:
        """Fire reminder/assignment callbacks when their fields changed."""
        if self.on_reminders_changed and (
            task.get("due_date") != snapshot["due_date"]
            or task.get("due_time") != snapshot["due_time"]
            or task.get("reminders", []) != snapshot["reminders"]
        ):
            self.on_reminders_changed(task)

        new_person = task.get("assigned_person")
        if self.on_task_assigned and (
            new_person != snapshot["assigned_person"]
            or set(task_assignees(task)) != set(snapshot["assigned_persons"])
        ):
            self.on_task_assigned(task, snapshot["assigned_person"], snapshot["assigned_persons"])

    async def async_reopen_task(
        self,
        task_id: str,
        actor: str | None = None,
        new_due_date: str | None = None,
        new_due_time: object = _REOPEN_UNCHANGED,
        scheduled: bool = False,
    ) -> dict:
        """Reopen a completed task and reset its sub-tasks.

        actor=None means triggered by the recurrence scheduler or by an
        automation without a user; actor="name" means triggered by a user.
        new_due_date: if set, update the task's due_date.
        new_due_time: if not _REOPEN_UNCHANGED, update the task's due_time.
        scheduled: True when the recurrence timer reopens the task.
        """
        task = self.get_task(task_id)
        if not task.get("completed"):
            return task  # already open, nothing to do

        task["completed"] = False
        task["completed_at"] = None
        task["reopen_at"] = None  # consumed — the completed→reopen window is over
        # The recurrence timer reopens the task for its real next occurrence,
        # so the completion's advance stands; any other reopen undoes the
        # completion, advance included. An explicit new_due_date below still
        # wins over either.
        if scheduled:
            self._clear_advance_stash(task)
        else:
            self._rollback_advanced_due(task)
        if new_due_date is not None:
            task["due_date"] = new_due_date
        if new_due_time is not _REOPEN_UNCHANGED:
            task["due_time"] = new_due_time
        for sub in task.get("sub_items", []):
            sub["completed"] = False
        _rec_entry = {"ts": datetime.now(timezone.utc).isoformat(), "action": "reopened", "by": actor or "recurrence"}
        hist = task.setdefault("history", [])
        hist.append(_rec_entry)
        _trim_history(hist)
        await self._async_save()

        self.reopened_by_recurrence = scheduled
        if self.on_task_reopened:
            self.on_task_reopened(task)
        return task

    async def async_delete_task(self, task_id: str) -> None:
        """Delete a task."""
        self.get_task(task_id)  # validate existence
        self._data["tasks"] = [t for t in self._data["tasks"] if t["id"] != task_id]
        if self.on_task_deleted:
            self.on_task_deleted(task_id)
        await self._async_save()

    async def async_delete_old_completed_tasks(self) -> list[str]:
        """Delete tasks completed longer ago than the list is set to keep them.

        Off unless the list asks for it. A recurring task stays: it is only
        waiting for its next occurrence. So does a task with no completion
        time, since its age is unknown.
        """
        settings = self.get_settings()
        if not settings["delete_completed"]:
            return []
        cutoff = datetime.now(timezone.utc) - timedelta(days=settings["delete_completed_days"])
        old = [
            task["id"] for task in self._data["tasks"]
            if task.get("completed")
            and not task.get("recurrence_enabled")
            and task.get("completed_at")
            and datetime.fromisoformat(task["completed_at"]) < cutoff
        ]
        if not old:
            return []
        gone = set(old)
        self._data["tasks"] = [t for t in self._data["tasks"] if t["id"] not in gone]
        for task_id in old:
            if self.on_task_deleted:
                self.on_task_deleted(task_id)
        # One save for all of them: each save rewrites the whole list.
        await self._async_save()
        _LOGGER.info("Deleted %s completed task(s) older than %s days",
                     len(old), settings["delete_completed_days"])
        return old

    async def async_reorder_tasks(self, task_ids: list[str]) -> None:
        """Reorder tasks."""
        if len(task_ids) > len(self._data["tasks"]):
            raise ValueError("Too many task IDs provided")
        task_map = {t["id"]: t for t in self._data["tasks"]}
        for index, tid in enumerate(task_ids):
            if tid in task_map:
                task_map[tid]["sort_order"] = index
        await self._async_save()

    async def async_export_task(self, task_id: str) -> dict:
        """Remove a task from this list and return its data (for cross-list move)."""
        task = self.get_task(task_id)
        self._data["tasks"] = [t for t in self._data["tasks"] if t["id"] != task_id]
        await self._async_save()
        if self.on_task_deleted:
            self.on_task_deleted(task_id)
        return dict(task)

    async def async_import_task(
        self, task: dict, restore: bool = False, section_id: str | None = None
    ) -> dict:
        """Insert an existing task dict into this list (for cross-list move).

        *section_id* is the section of this list the task goes into (the
        caller resolves it - by the source section's name, issue #89).

        restore=True re-inserts a task into its ORIGINAL list after a failed
        move: its section id and sort position are still valid there, and the
        re-insert must not look like a brand-new task — no task_created event
        fires; on_task_restored only re-arms the timers the export cancelled.
        """
        # A restore puts a task back where it just came from — it can never
        # overfill the list and MUST NOT fail, or the task would be lost.
        if not restore and len(self._data["tasks"]) >= MAX_TASKS_PER_LIST:
            raise ValueError(f"Maximum number of tasks ({MAX_TASKS_PER_LIST}) reached")
        max_order = max((t["sort_order"] for t in self._data["tasks"]), default=-1)
        # Section ids are per-list: a moved task must not keep pointing at a
        # section of its source list (phantom grouping in the target).
        if section_id is not None:
            self._validate_section_id(section_id)
        task = {
            **task,
            "sort_order": task.get("sort_order", max_order + 1) if restore else max_order + 1,
            "section_id": task.get("section_id") if restore else section_id,
        }
        self._data["tasks"].append(task)
        await self._async_save()
        if restore:
            cb = self.on_task_restored or self.on_task_created
            if cb:
                cb(task)
        elif self.on_task_created:
            self.on_task_created(task)
        return task

    async def async_duplicate_task(
        self,
        task_id: str,
        assigned_person: str | None = None,
        actor: str | None = None,
    ) -> dict:
        """Create an independent copy of a task, optionally with a different assignee."""
        if len(self._data["tasks"]) >= MAX_TASKS_PER_LIST:
            raise ValueError(f"Maximum number of tasks ({MAX_TASKS_PER_LIST}) reached")
        source = self.get_task(task_id)
        history_entry: dict = {"ts": datetime.now(timezone.utc).isoformat(), "action": "duplicated_from", "source_id": task_id}
        if actor:
            history_entry["by"] = actor
        new_task = {
            **source,
            "id": str(uuid.uuid4()),
            "sub_items": [{"id": str(uuid.uuid4()), "title": s["title"], "completed": False} for s in source.get("sub_items", [])],
            "tags": list(source.get("tags", [])),
            "reminders": list(source.get("reminders", [])),
            "recurrence_weekdays": list(source.get("recurrence_weekdays", [])),
            "image_url": validate_image_url(source.get("image_url")),
            "assigned_person": validate_assigned_person(assigned_person),
            "assigned_persons": _copy_assignees(source, assigned_person),
            "completed": False,
            "completed_at": None,
            "reopen_at": None,
            "sort_order": 0,  # set by the renumber below
            "history": [history_entry],
            "external_id": None,
            "sync_source": None,
            "recurrence_remaining_count": source.get("recurrence_max_count"),
        }
        for key in _ADVANCE_STASH:  # the copy starts open: nothing to undo
            new_task.pop(key, None)
        # Place the copy directly after its source and renumber contiguously, so
        # it always lands right behind the source regardless of any pre-existing
        # sort_order gaps or ties (which get healed in the process).
        ordered = sorted(self._data["tasks"], key=lambda t: t.get("sort_order", 0))
        src_pos = next((i for i, t in enumerate(ordered) if t["id"] == task_id), len(ordered) - 1)
        ordered.insert(src_pos + 1, new_task)
        for i, t in enumerate(ordered):
            t["sort_order"] = i
        self._data["tasks"].append(new_task)
        await self._async_save()
        if self.on_task_created:
            self.on_task_created(new_task)
        # Same contract as async_add_task: a copy born with an assignee
        # (duplicate-for-another-person is this method's main use) announces
        # it so "notify the assignee" automations fire.
        if new_task.get("assigned_person") and self.on_task_assigned:
            self.on_task_assigned(new_task, None)
        return new_task

    # --- Sub-task methods ---

    async def async_add_sub_task(self, task_id: str, title: str) -> dict:
        """Add a sub-task to a task."""
        title = validate_text(title, MAX_TITLE_LENGTH, "Sub-task title")
        task = self.get_task(task_id)
        if len(task["sub_items"]) >= MAX_SUB_TASKS_PER_TASK:
            raise ValueError(f"Maximum number of sub-tasks ({MAX_SUB_TASKS_PER_TASK}) reached")
        sub_task = {"id": str(uuid.uuid4()), "title": title, "completed": False}
        task["sub_items"].append(sub_task)
        await self._async_save()
        return sub_task

    async def async_update_sub_task(self, task_id: str, sub_task_id: str, **kwargs) -> dict:
        """Update a sub-task."""
        task = self.get_task(task_id)
        for sub in task["sub_items"]:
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

    async def async_reorder_sub_tasks(self, task_id: str, sub_task_ids: list[str]) -> None:
        """Reorder sub-tasks within a task."""
        task = self.get_task(task_id)
        id_to_sub = {s["id"]: s for s in task["sub_items"]}
        task["sub_items"] = [id_to_sub[sid] for sid in sub_task_ids if sid in id_to_sub]
        await self._async_save()

    async def async_delete_sub_task(self, task_id: str, sub_task_id: str) -> None:
        """Delete a sub-task."""
        task = self.get_task(task_id)
        original_len = len(task["sub_items"])
        task["sub_items"] = [s for s in task["sub_items"] if s["id"] != sub_task_id]
        if len(task["sub_items"]) == original_len:
            raise ValueError("Sub-task not found")
        await self._async_save()

    # --- Sections ---

    @property
    def sections(self) -> list[dict]:
        """Return all sections sorted by order."""
        return sorted(self._data.get("sections", []), key=lambda s: s.get("sort_order", 0))

    def _validate_section_id(self, section_id: str | None) -> None:
        """Raise ValueError if section_id is not None and not a known section."""
        if section_id is None:
            return
        if not isinstance(section_id, str):
            raise ValueError("section_id must be a string or null")
        if not any(s["id"] == section_id for s in self._data.get("sections", [])):
            raise ValueError("Unknown section_id")

    async def async_add_section(self, name: str, icon: str | None = None) -> dict:
        """Add a section."""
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
        """Update a section's name/icon."""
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

    async def async_delete_section(self, section_id: str) -> None:
        """Delete a section; tasks in it fall back to section_id=None."""
        sections = self._data.get("sections", [])
        if not any(s["id"] == section_id for s in sections):
            raise ValueError("Section not found")
        self._data["sections"] = [s for s in sections if s["id"] != section_id]
        for task in self._data.get("tasks", []):
            if task.get("section_id") == section_id:
                task["section_id"] = None
        # A default that points at the deleted section would put every new
        # task into a section that is not there any more.
        defaults = self._data.get("defaults") or {}
        if defaults.get("section_id") == section_id:
            defaults["section_id"] = None
        await self._async_save()

    async def async_reorder_sections(self, section_ids: list[str]) -> None:
        """Reorder sections by the supplied id list."""
        sections = self._data.get("sections", [])
        if len(section_ids) > len(sections):
            raise ValueError("Too many section IDs provided")
        section_map = {s["id"]: s for s in sections}
        for index, sid in enumerate(section_ids):
            if sid in section_map:
                section_map[sid]["sort_order"] = index
        await self._async_save()
