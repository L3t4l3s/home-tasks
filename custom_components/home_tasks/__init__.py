"""The Home Tasks integration."""

from calendar import monthrange
import logging
import os
from datetime import date, datetime, timedelta, timezone

import voluptuous as vol

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EVENT_HOMEASSISTANT_STARTED
from homeassistant.core import Context, HassJob, HomeAssistant, ServiceCall, ServiceResponse, SupportsResponse, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.event import async_call_later, async_track_time_interval

from .image_library import async_get_image_library, async_register_image_library
from .image_queue import async_register_image_queue
from homeassistant.util import dt as dt_util

from .ui_translations import load_ui_translations
from .const import (
    DOMAIN,
    MAX_IMAGE_URL_LENGTH,
    MAX_RECURRENCE_VALUE,
    PRIORITY_LEVELS,
    MAX_REOPEN_LEAD_MINUTES,
    MAX_SUB_TASKS_PER_TASK,
    MAX_TITLE_LENGTH,
    RECURRENCE_UNIT_SECONDS,
    VALID_MONTH_PATTERNS,
    VALID_RECURRENCE_ANCHORS,
    VALID_RECURRENCE_UNITS,
)

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)
from .overlay_store import ExternalTaskOverlayStore
from .store import (
    HomeTasksStore,
    _REOPEN_UNCHANGED,
    person_of_user,
    recurrence_interval_minutes,
    task_assignees,
    validate_reminders,
    validate_text,
)
from .plan import (
    SIGNAL_LISTS_CHANGED,
    PlanStore,
    async_setup_plan_entry,
    async_unload_plan_entry,
    is_plan,
)
from .plan_services import async_register_plan_services
from .service_fields import recurrence_fields, resolve_section
from .websocket_api import SAME_SECTION, async_move_task_any, async_register_websocket_commands

_LOGGER = logging.getLogger(__name__)

PLATFORMS = ["todo", "sensor", "binary_sensor", "calendar"]
# A linked list gets the same entities as a native one, except the todo
# entity - that one is the provider's own.
EXTERNAL_PLATFORMS = ["calendar", "sensor", "binary_sensor"]
# A plan holds no tasks of its own: it only counts what is on today.
PLAN_PLATFORMS = ["sensor"]
CARD_URL = "/home_tasks/home-tasks-card.js"
DATA_SETUP_DONE = f"{DOMAIN}_setup_done"
DATA_RESOURCE_UNSUB = f"{DOMAIN}_resource_unsub"
DATA_RECURRENCE_TIMERS = f"{DOMAIN}_recurrence_timers"
DATA_REMINDER_TIMERS = f"{DOMAIN}_reminder_timers"
DATA_DUE_CHECK_UNSUB = f"{DOMAIN}_due_check_unsub"
DATA_DUE_FIRED = f"{DOMAIN}_due_fired"
DATA_DUE_STARTUP_DONE = f"{DOMAIN}_due_startup_done"

DUE_CHECK_INTERVAL = timedelta(hours=1)
# How far past its wall-clock target an armed reopen timer may be before the
# watchdog stops trusting it.  HA timers run on the event loop's monotonic
# clock, which stands still while the host is suspended and ignores wall-clock
# jumps (e.g. NTP catching up on a board without RTC), so a live handle can
# sit far behind its target.  Generous enough for loop lag, far below the
# hourly watchdog interval.
TIMER_STALE_GRACE = timedelta(minutes=5)
# On a list that reopens recurring tasks on completion, how long a ticked-off
# task stays done before it comes back: time to untick an accidental tick,
# which undoes the due date's advance - there is nothing to untick once it is
# open again.
REOPEN_ON_COMPLETE_GRACE = timedelta(seconds=30)


# ---------------------------------------------------------------------------
#  Setup
# ---------------------------------------------------------------------------

async def async_setup(hass: HomeAssistant, config: dict) -> bool:
    """Set up the Home Tasks component."""
    hass.data.setdefault(DOMAIN, {})
    await _async_register_card(hass)
    _async_register_services(hass)
    _async_register_due_checker(hass)
    async_register_image_library(hass)
    async_register_image_queue(hass)
    # The tools for every list and plan. A Home Assistant too old to have
    # tool sets still gets everything else.
    try:
        from .llm_tools import async_register_home_tasks_api
    except ImportError:
        _LOGGER.debug("No LLM tools: this Home Assistant has none")
    else:
        async_register_home_tasks_api(hass)
    hass.async_create_task(_async_load_image_library(hass))
    # One-time: generate thumbnails for any pre-existing task images so tile
    # grids load fast without re-saving each image. Runs in the background.
    from .websocket_api import _backfill_thumbnails
    hass.async_create_task(_backfill_thumbnails(hass))
    return True


BACKFILL_RETRIES = 5
BACKFILL_RETRY_DELAY = 300


async def _async_load_image_library(hass: HomeAssistant) -> None:
    """Read the title-to-picture library from disk once, then learn.

    The backfill waits: config entries are set up after async_setup, so at
    this point there are no lists to read pictures from yet.
    """
    library = async_get_image_library(hass)
    if library is None:
        return
    await library.async_load()

    # A linked list whose provider is still loading a minute after boot is
    # not readable yet; try those again a few times before giving up.
    tries_left = [BACKFILL_RETRIES]

    async def _run() -> None:
        await library.async_backfill()
        if library.unread_lists and tries_left[0] > 0:
            tries_left[0] -= 1
            async_call_later(hass, BACKFILL_RETRY_DELAY, _backfill_job)

    @callback
    def _backfill(_now) -> None:
        hass.async_create_task(_run())

    # Nothing to learn while Home Assistant is shutting down.
    _backfill_job = HassJob(_backfill, "image_library_backfill", cancel_on_shutdown=True)
    async_call_later(hass, 60, _backfill_job)


async def _async_register_card(hass: HomeAssistant) -> None:
    """Register websocket commands and serve static files (once)."""
    if hass.data.get(DATA_SETUP_DONE):
        return
    hass.data[DATA_SETUP_DONE] = True

    await hass.async_add_executor_job(load_ui_translations)
    async_register_websocket_commands(hass)

    comp_path = hass.config.path(f"custom_components/{DOMAIN}")
    static_paths = [
        StaticPathConfig(
            CARD_URL,
            f"{comp_path}/home-tasks-card.js",
            # Long-lived cache headers (31 days), like HACS serves /hacsfiles/
            # and HA core serves /local/.  Safe because every load path uses
            # the mtime-versioned ?v= URL: any file change produces a new URL
            # and forces a fresh fetch.  Critically, the cached copy bridges
            # the startup window in which the frontend is already serving but
            # this static path is not yet registered (404), and failed
            # revalidations on flaky reconnects (companion-app warm resume) —
            # without it the module import fails and the dashboard shows
            # "Custom element doesn't exist" until a full reload (#37).
            cache_headers=True,
        ),
        StaticPathConfig(
            f"/{DOMAIN}/generation_failed.svg",
            f"{comp_path}/generation_failed.svg",
            cache_headers=True,
        ),
        StaticPathConfig(
            f"/{DOMAIN}/generating.svg",
            f"{comp_path}/generating.svg",
            cache_headers=True,
        ),
        StaticPathConfig(
            f"/brands/{DOMAIN}/icon.png",
            f"{comp_path}/icon.png",
            cache_headers=True,
        ),
        StaticPathConfig(
            f"/brands/{DOMAIN}/icon@2x.png",
            f"{comp_path}/icon@2x.png",
            cache_headers=True,
        ),
        StaticPathConfig(
            f"/brands/{DOMAIN}/logo.png",
            f"{comp_path}/icon.png",
            cache_headers=True,
        ),
    ]
    try:
        await hass.http.async_register_static_paths(static_paths)
    except RuntimeError as err:
        # A failure here means the card cannot be served and will not load
        # automatically — surface it instead of silently swallowing it.
        _LOGGER.warning(
            "Home Tasks could not register static paths; the dashboard card "
            "may not load automatically: %s",
            err,
        )

    # Cache-bust the card URL with the file's modification time so browsers and
    # the Lovelace resource cache pick up updates instead of serving a stale
    # copy. Using mtime (not the integration version) means every change to the
    # file busts the cache — including dev deploys that don't bump the version.
    # Resolve the card relative to this package (os.path.dirname(__file__)).
    # In a real install this equals comp_path, but the divergence is
    # intentional and load-bearing: under the test harness the config dir
    # differs from the package dir, so deriving this from comp_path would make
    # the mtime lookup miss the file (no ?v=) and break the regression test.
    # Do not "DRY" this against comp_path.
    card_path = os.path.join(os.path.dirname(__file__), "home-tasks-card.js")
    card_url = CARD_URL
    try:
        mtime = await hass.async_add_executor_job(os.path.getmtime, card_path)
        card_url = f"{CARD_URL}?v={int(mtime)}"
    except OSError as err:
        # Never advertise the bare URL: with cache_headers=True an unversioned
        # response would be cached for a month.  A per-boot timestamp busts
        # the cache each restart in this (rare) error path, which is the safe
        # direction; the next successful stat restores mtime versioning.
        card_url = f"{CARD_URL}?v={int(datetime.now(timezone.utc).timestamp())}"
        _LOGGER.warning("Could not stat card file for cache-busting: %s", err)

    # Auto-register card JS so users don't need to add a Lovelace resource manually
    add_extra_js_url(hass, card_url)
    _LOGGER.info("Home Tasks card served at %s", card_url)

    # add_extra_js_url only lands in frontend pages served *after* this point.
    # A client that fetched the index while HA was still starting (typical for
    # the Companion App, which auto-reloads on reconnect during a restart)
    # never loads the card and shows "Custom element doesn't exist" until a
    # hard refresh (#37, #41).  Registering the card additionally as a
    # Lovelace *resource* closes that gap: resources are loaded dynamically on
    # every dashboard render, independent of when the index was served.  Both
    # point at the identical module URL, so the browser evaluates it once.
    if hass.is_running:
        hass.async_create_task(_async_register_lovelace_resource(hass, card_url))
    else:
        async def _on_started(_event) -> None:
            hass.data.pop(DATA_RESOURCE_UNSUB, None)
            # All entries removed before HA finished starting — don't
            # (re)create a resource for an integration that is gone.
            if not hass.config_entries.async_entries(DOMAIN):
                return
            await _async_register_lovelace_resource(hass, card_url)

        hass.data[DATA_RESOURCE_UNSUB] = hass.bus.async_listen_once(
            EVENT_HOMEASSISTANT_STARTED, _on_started
        )


async def _async_register_lovelace_resource(hass: HomeAssistant, card_url: str) -> None:
    """Ensure a Lovelace resource entry for the card exists and is current.

    Storage mode only — in YAML mode the resource collection isn't editable
    and add_extra_js_url remains the sole mechanism (unchanged behavior).
    An existing entry (auto-created earlier, or added manually by a user)
    is updated in place when the cache-busting ?v= changed, never duplicated.
    Best-effort: any failure is logged and the card still loads via
    add_extra_js_url for freshly served pages.
    """
    try:
        lovelace = hass.data.get("lovelace")
        resources = getattr(lovelace, "resources", None)
        if resources is None and isinstance(lovelace, dict):  # pre-2024 layout
            resources = lovelace.get("resources")
        if resources is None or not hasattr(resources, "async_create_item"):
            return  # lovelace not set up, or YAML mode
        if not resources.loaded:
            await resources.async_load()
            resources.loaded = True
        for item in resources.async_items():
            if (item.get("url") or "").split("?")[0] == CARD_URL:
                if item["url"] != card_url:
                    # Never downgrade a versioned URL to an unversioned one: an
                    # unversioned card_url means the mtime lookup failed this
                    # start (transient) — overwriting would un-bust the cache
                    # for every client (the #24 stale-card class).
                    if "?v=" in item["url"] and "?v=" not in card_url:
                        return
                    await resources.async_update_item(
                        item["id"], {"url": card_url}
                    )
                    _LOGGER.info(
                        "Updated Lovelace resource for Home Tasks card: %s", card_url
                    )
                return
        await resources.async_create_item({"res_type": "module", "url": card_url})
        _LOGGER.info("Registered Lovelace resource for Home Tasks card: %s", card_url)
    except Exception as err:  # noqa: BLE001 — must never break setup
        _LOGGER.warning(
            "Could not register the Home Tasks card as a Lovelace resource "
            "(the card still loads via frontend extra module): %s",
            err,
        )


# ---------------------------------------------------------------------------
#  Events
# ---------------------------------------------------------------------------

def _build_event_data(hass: HomeAssistant, entry_id: str, task: dict) -> dict:
    """Build common event data dict."""
    data = {
        "entry_id": entry_id,
        "task_id": task["id"],
        "task_title": task.get("title", ""),
    }
    entry = hass.config_entries.async_get_entry(entry_id)
    if entry:
        data["list_name"] = entry.data.get("name", entry.title)
    if task.get("_entity_id"):
        data["entity_id"] = task["_entity_id"]
    if task.get("assigned_person"):
        data["assigned_person"] = task["assigned_person"]
    # Everyone assigned (issue #75), primary first - lets a reminder/due
    # automation notify each of them. Absent when nobody is assigned, like
    # assigned_person.
    people = task_assignees(task)
    if people:
        data["assigned_persons"] = people
    if task.get("due_date"):
        data["due_date"] = task["due_date"]
    if task.get("due_time"):
        data["due_time"] = task["due_time"]
    if task.get("priority"):
        data["priority"] = task["priority"]
    if task.get("notes"):
        # Events are persisted verbatim by HA's recorder; full notes (up to
        # 5000 chars, re-fired daily by due/overdue) would bloat the events
        # table and can push an event over the recorder size cap. Ship a
        # preview; consumers needing the full text fetch the task.
        data["notes"] = task["notes"][:255]
    if task.get("tags"):
        data["tags"] = task["tags"]
    return data


def completed_by_data(hass: HomeAssistant, actor: str | None, user_id: str | None) -> dict:
    """Who completed a task, for the task_completed event (issue #65).

    completed_by is the name the task history records, completed_by_user_id
    the HA user, completed_by_person the person entity linked to that user.
    Empty when nobody is known (an automation, the recurrence, a provider's
    own app).
    """
    data: dict = {}
    if actor:
        data["completed_by"] = actor
    if user_id:
        data["completed_by_user_id"] = user_id
        person = next(
            (s.entity_id for s in hass.states.async_all("person")
             if s.attributes.get("user_id") == user_id),
            None,
        )
        if person:
            data["completed_by_person"] = person
    return data


def _parse_completed_at(task: dict) -> datetime:
    """Parse task['completed_at'] to a timezone-aware UTC datetime, or fall back to now()."""
    raw = task.get("completed_at")
    if raw:
        try:
            parsed = datetime.fromisoformat(raw)
            if parsed.tzinfo is None:
                parsed = parsed.replace(tzinfo=timezone.utc)
            return parsed
        except (ValueError, TypeError):
            pass
    return datetime.now(timezone.utc)


def _record_auto_advance_history(task: dict, old_due_date, new_due_date, old_due_time, new_due_time) -> None:
    """Append history entries for the auto-advance of due_date/due_time on completion.

    Uses `by: "recurrence"` so the UI renders it like other automatic entries
    (no "by Kevin" suffix) — matching the existing "Automatisch zurückgesetzt"
    convention for reopen entries.
    """
    if old_due_date == new_due_date and old_due_time == new_due_time:
        return
    ts = datetime.now(timezone.utc).isoformat()
    hist = task.setdefault("history", [])
    if old_due_date != new_due_date:
        hist.append({
            "ts": ts, "action": "updated", "field": "due_date",
            "from": old_due_date, "to": new_due_date, "by": "recurrence",
        })
    if old_due_time != new_due_time:
        hist.append({
            "ts": ts, "action": "updated", "field": "due_time",
            "from": old_due_time, "to": new_due_time, "by": "recurrence",
        })


def _on_task_completed(
    hass: HomeAssistant, entry_id: str, task: dict,
    actor: str | None = None, user_id: str | None = None,
) -> None:
    """Handle task completion: fire event, advance due_date, schedule reminders + recurrence.

    For a recurring task with a due_date we advance due_date/due_time on the
    task dict to the next occurrence *immediately* (while still completed).
    This has two benefits:

    1. Reminders (scheduled right after) target the NEXT occurrence's due
       moment, so "N days before" reminders can fire during the window
       between completion and actual reopen.
    2. The UI / calendar show the task as "completed, next due <future>"
       rather than "completed, was due <past>".

    The due advance is also recorded in task["history"] (by="recurrence")
    so the user sees the shift in the task's audit trail.

    The task dict is mutated in place; the store persists it on its next
    _async_save() (which is triggered by the same update_task call that
    invoked this callback).
    """
    # In the completing user's context, so the logbook names them too.
    hass.bus.async_fire(
        f"{DOMAIN}_task_completed",
        {**_build_event_data(hass, entry_id, task), **completed_by_data(hass, actor, user_id)},
        context=Context(user_id=user_id) if user_id else None,
    )

    completed_at = _parse_completed_at(task)

    target = None
    reopen_target = None
    if task.get("recurrence_enabled"):
        target = _compute_next_reopen_target(task, completed_at)
        # recurrence_reopen_lead pulls the REOPEN moment earlier than the due
        # target, so the task shows as "upcoming" ahead of its due date; a
        # list that reopens on completion brings it back right now. The
        # due_date advance below still uses the un-shifted target.
        reopen_target = _reopen_moment(hass, entry_id, task, target, completed_at)
        # Persist the reopen moment on the task.  The in-memory timer dies
        # with HA; after a restart this field is the *authoritative* target
        # (see _recovery_reopen_target) — recomputing against the advanced
        # due_date would roll one interval further (#35, #36, #40).
        # Explicit None (recurrence end reached) is meaningful too: it tells
        # recovery there is nothing to re-arm.
        task["reopen_at"] = (
            reopen_target.astimezone(timezone.utc).isoformat()
            if reopen_target is not None
            else None
        )
    if target is not None and task.get("due_date"):
        local_target = target.astimezone(dt_util.DEFAULT_TIME_ZONE)
        old_due_date = task.get("due_date")
        old_due_time = task.get("due_time")
        task["due_date"] = local_target.date().isoformat()
        # due_time belongs to the user.  We advance the DATE to the next
        # occurrence; the time-of-day — if the user set one — is kept,
        # and if the user didn't set one we don't invent one.  The
        # recurrence_time field is only used by the scheduler to place
        # the reopen timer, not to rewrite the task's due_time.
        # Exception: an hourly series on the due grid IS its due moment,
        # so the time moves with it (the next completion anchors on it).
        if task.get("recurrence_unit") == "hours" and _is_due_anchored(task, "hours"):
            task["due_time"] = local_target.strftime("%H:%M")
        # Remember the occurrence we advanced FROM so a manual un-tick can undo
        # it: completing accidentally then reopening must not leave the task
        # stuck a cycle ahead (see Store._rollback_advanced_due). Cleared by the
        # scheduled recurrence reopen, which makes this advance the real one.
        task["pre_advance_due_date"] = old_due_date
        task["pre_advance_due_time"] = old_due_time
        _record_auto_advance_history(
            task,
            old_due_date, task["due_date"],
            old_due_time, task.get("due_time"),
        )

    # Pass the lead-shifted reopen target into the scheduler so the reopen
    # timer fires ahead of the due date; the due_date advance above used the
    # un-shifted target.
    _schedule_recurrence(hass, entry_id, task, completed_at=completed_at, precomputed_target=reopen_target)
    # _schedule_reminders cancels old timers first, then (for recurring tasks)
    # reschedules against the newly-advanced due_date.
    _schedule_reminders(hass, entry_id, task)


def _rearm_task_timers(hass: HomeAssistant, entry_id: str, task: dict) -> None:
    """(Re-)arm a task's reminder and recurrence-reopen timers.

    Used after creation/import — and alone (no task_created event) when a
    task is restored into its source list after a failed move, where the
    export side had cancelled its timers."""
    if task.get("reminders") and task.get("due_date"):
        _schedule_reminders(hass, entry_id, task)
    if task.get("completed") and task.get("recurrence_enabled"):
        _rearm_or_reopen(hass, entry_id, task)


def _on_task_created(hass: HomeAssistant, entry_id: str, task: dict) -> None:
    """Fire event when a task is created and arm its timers (issue #43;
    completed recurring tasks arrive via cross-list import)."""
    hass.bus.async_fire(f"{DOMAIN}_task_created", _build_event_data(hass, entry_id, task))
    _rearm_task_timers(hass, entry_id, task)


def _on_task_deleted(hass: HomeAssistant, task_id: str) -> None:
    """Handle task deletion: cancel recurrence, reminders, and clean due-fired cache."""
    _cancel_recurrence(hass, task_id)
    _cancel_reminders(hass, task_id)
    hass.data.get(DATA_DUE_FIRED, {}).pop(task_id, None)


def _on_task_reopened(hass: HomeAssistant, entry_id: str, task: dict) -> None:
    """Fire event when a task is reopened and reschedule its reminders."""
    data = _build_event_data(hass, entry_id, task)
    # Say when it was the recurrence, opening the task for its next
    # occurrence: to a listener (a day plan) that is not an un-tick. The
    # store knows - it was its reopen timer or it was not.
    store = hass.data.get(DOMAIN, {}).get(entry_id)
    if getattr(store, "reopened_by_recurrence", False):
        data["reopened_by"] = "recurrence"
    hass.bus.async_fire(f"{DOMAIN}_task_reopened", data)
    _schedule_reminders(hass, entry_id, task)


def _on_task_schedule_changed(hass: HomeAssistant, entry_id: str, task: dict) -> None:
    """Due/recurrence fields of a task that is (and stays) completed were
    edited: the reopen schedule armed at completion time describes the old
    configuration.  Recompute the target from the current fields, rewrite the
    persisted reopen_at, and re-arm (or drop) the timer.

    Target semantics differ from completion time: the stored due_date already
    IS the next occurrence (completion advanced it, or the user just set it),
    so for date-based units the new target is due_date @ recurrence_time —
    NOT due_date plus one more interval.  Hours stay elapsed-based from
    completed_at; without a due_date the target is recomputed the same way
    completion would have.  recurrence_start_date still applies.

    (Reminders need no handling here — the store's on_reminders_changed
    already fires on due_date/due_time edits.)
    """
    _cancel_recurrence(hass, task["id"])
    if not task.get("recurrence_enabled"):
        task["reopen_at"] = None
        return

    completed_at = _parse_completed_at(task)
    unit = task.get("recurrence_unit")
    due_at = _due_moment(task) if unit == "hours" and _is_due_anchored(task, unit) else None
    if due_at is not None:
        # Hourly on the due grid: the first slot after the completion.  When
        # completion already moved due_date/due_time to the next slot, that
        # is the stored due moment itself; when the task was completed under
        # another setting (anchor or unit just switched), the stored due is
        # stale and only fixes the grid — reopening at it could fire at once.
        step = timedelta(seconds=RECURRENCE_UNIT_SECONDS["hours"] * task.get("recurrence_value", 1))
        target = due_at + ((completed_at - due_at) // step + 1) * step
        target = None if _check_end_date(task, target) else _apply_start_date(task, target)
    elif unit == "hours" or not task.get("due_date"):
        target = _compute_next_reopen_target(task, completed_at)
    else:
        target = _due_date_reopen_target(task)
        if target is not None:
            target = _apply_start_date(task, target)
    # Same reopen moment as completion: ahead of the due target by the lead,
    # or right away on a list that reopens on completion.
    reopen_target = _reopen_moment(hass, entry_id, task, target, completed_at)
    task["reopen_at"] = (
        reopen_target.astimezone(timezone.utc).isoformat()
        if reopen_target is not None
        else None
    )
    if reopen_target is None:
        return
    _schedule_recurrence(
        hass, entry_id, task, completed_at=completed_at, precomputed_target=reopen_target
    )


def _add_assignment_change(
    data: dict, task: dict, previous_person: str | None, previous_persons: list[str] | None,
) -> None:
    """Who was assigned before and who is new, for a task_assigned event.

    previous_person is the former primary assignee (unchanged contract);
    previous_persons all former assignees, and added_persons the people who
    are new to the task - the ones an "assigned to you" notification is for.
    """
    data["previous_person"] = previous_person
    before = list(previous_persons) if previous_persons is not None else (
        [previous_person] if previous_person else []
    )
    data["previous_persons"] = before
    data["added_persons"] = [p for p in task_assignees(task) if p not in before]


def _fire_assignment_event(
    hass: HomeAssistant, entry_id: str, task: dict, previous_person: str | None,
    previous_persons: list[str] | None = None,
) -> None:
    """Fire an event when a task's assignees change."""
    data = _build_event_data(hass, entry_id, task)
    _add_assignment_change(data, task, previous_person, previous_persons)
    hass.bus.async_fire(f"{DOMAIN}_task_assigned", data)


# ---------------------------------------------------------------------------
#  Due-date checker (hourly)
# ---------------------------------------------------------------------------

def _async_register_due_checker(hass: HomeAssistant) -> None:
    """Register the periodic due-date checker (once globally)."""
    if hass.data.get(DATA_DUE_CHECK_UNSUB):
        return

    @callback
    def _periodic_check(_now=None) -> None:
        hass.async_create_task(_async_check_due_dates(hass))

    unsub = async_track_time_interval(hass, _periodic_check, DUE_CHECK_INTERVAL, cancel_on_shutdown=True)
    hass.data[DATA_DUE_CHECK_UNSUB] = unsub
    _LOGGER.debug("Due-date checker registered, interval=%s", DUE_CHECK_INTERVAL)


def _schedule_startup_due_check(hass: HomeAssistant) -> None:
    """Schedule a single delayed due-date check after startup (once globally).

    Delayed by 120s so external todo entities from other integrations have time
    to finish loading before we try to read their tasks.
    """
    if hass.data.get(DATA_DUE_STARTUP_DONE):
        return
    hass.data[DATA_DUE_STARTUP_DONE] = True

    @callback
    def _delayed_check(_now):
        hass.async_create_task(_async_check_due_dates(hass))

    async_call_later(hass, 120, HassJob(_delayed_check, "startup_due_check", cancel_on_shutdown=True))
    _LOGGER.debug("Startup due-date check scheduled in 120s")


async def _async_check_due_dates(hass: HomeAssistant, _now=None) -> None:
    """Check all tasks for due/overdue and fire events once per day per task."""
    # HA-configured local date, NOT date.today(): HA never sets the process
    # timezone, so in container installs date.today() can disagree with the
    # profile timezone for hours each day and fire due/overdue on the wrong day.
    today = dt_util.now().date().isoformat()
    fired = hass.data.setdefault(DATA_DUE_FIRED, {})
    stores = hass.data.get(DOMAIN, {})
    store_count = sum(1 for s in stores.values() if isinstance(s, HomeTasksStore))
    _LOGGER.debug("Due-date check: today=%s, stores=%d", today, store_count)

    for entry_id, store in stores.items():
        if not isinstance(store, HomeTasksStore):
            continue
        for task in store.tasks:
            _check_task_due(hass, entry_id, task, today, fired)
            _watchdog_recurring_reopen(hass, entry_id, task)

    # Also check external entities for due dates
    _check_external_due_dates(hass, today, fired)

    # External self-heal: the startup recovery for external lists is a single
    # shot 120s after boot and gives up silently when the third-party todo
    # entity isn't loaded yet.  Re-running it hourly (it skips tasks that
    # already own a live timer) closes that race — parity with the native
    # watchdog above.
    for entry_id, store in stores.items():
        if isinstance(store, ExternalTaskOverlayStore):
            _recover_external_recurrence_timers(hass, entry_id, store.entity_id)


def _watchdog_recurring_reopen(hass: HomeAssistant, entry_id: str, task: dict) -> None:
    """Self-heal: a completed recurring task must never stay completed past
    its reopen moment.

    The reopen normally fires from an in-memory timer, which can be lost or
    mis-aimed (crash before recovery ran, an earlier scheduling bug, clock
    jumps).  Piggybacking on the hourly due checker, this re-arms a missing
    timer — or reopens immediately if the moment has passed — so a stuck
    task recovers within an hour instead of staying completed forever.
    """
    if not task.get("completed") or not task.get("recurrence_enabled"):
        return
    if not task.get("completed_at"):
        return
    try:
        datetime.fromisoformat(task["completed_at"])
    except (ValueError, TypeError):
        return
    reason = "had no reopen timer"
    if task["id"] in hass.data.get(DATA_RECURRENCE_TIMERS, {}):
        # A live timer is not proof of health: it runs on the loop's
        # monotonic clock, so after a host suspend or a wall-clock jump it
        # can sit far behind its target.  Trust it only while the target is
        # still ahead (within a grace margin).
        target = _recovery_reopen_target(task, _parse_completed_at(task))
        if target is None or target > datetime.now(timezone.utc) - TIMER_STALE_GRACE:
            return
        _cancel_recurrence(hass, task["id"])
        reason = f"had a reopen timer that missed its target {target.isoformat()}"
    action = _rearm_or_reopen(hass, entry_id, task)
    if action:
        _LOGGER.warning(
            "Watchdog: completed recurring task '%s' %s — %s",
            task.get("title", task["id"]), reason, action,
        )


def _check_task_due(hass: HomeAssistant, entry_id: str, task: dict, today: str, fired: dict) -> None:
    """Check a single task for due/overdue and fire events."""
    if task.get("completed"):
        return
    dd = task.get("due_date")
    if not dd:
        return
    task_id = task["id"]
    task_fired = fired.setdefault(task_id, {})

    event_data = _build_event_data(hass, entry_id, task)

    if dd == today and task_fired.get("due") != today:
        _LOGGER.info("Firing task_due for '%s' (due=%s)", task.get("title"), dd)
        hass.bus.async_fire(f"{DOMAIN}_task_due", event_data)
        task_fired["due"] = today
    elif dd < today and task_fired.get("overdue") != today:
        _LOGGER.info("Firing task_overdue for '%s' (due=%s)", task.get("title"), dd)
        hass.bus.async_fire(f"{DOMAIN}_task_overdue", event_data)
        task_fired["overdue"] = today
    else:
        _LOGGER.debug(
            "Skipping task '%s': due=%s, fired=%s",
            task.get("title"), dd, task_fired,
        )


def _check_external_due_dates(hass: HomeAssistant, today: str, fired: dict) -> None:
    """Check external todo entities for due/overdue tasks."""
    stores = hass.data.get(DOMAIN, {})
    for entry_id, store in stores.items():
        if not isinstance(store, ExternalTaskOverlayStore):
            continue
        entity_id = store.entity_id
        # Read tasks from the external entity via HA state
        try:
            from .provider_adapters import _get_external_todo_items
            from .websocket_api import _merge_tasks_with_overlays
            external_items = _get_external_todo_items(hass, entity_id)
            tasks = _merge_tasks_with_overlays(external_items, store)
            for task in tasks:
                # Inject entity_id so events carry the external entity reference
                task["_entity_id"] = entity_id
                _check_task_due(hass, entry_id, task, today, fired)
        except (ValueError, Exception) as err:
            _LOGGER.debug("Could not check due dates for external entity %s: %s", entity_id, err)


def _build_external_task(hass: HomeAssistant, entry_id: str, entity_id: str, task_uid: str) -> dict | None:
    """Merge an external entity item with its overlay into a Home Tasks task dict.

    A completed recurring task the provider no longer has (deleted in its
    app, issue #88) comes back as built from what the overlay kept of it,
    marked "_vanished" - the reopen puts it back at the provider.
    """
    store = hass.data.get(DOMAIN, {}).get(entry_id)
    if not isinstance(store, ExternalTaskOverlayStore):
        return None
    try:
        from .provider_adapters import _get_external_todo_items
        items = _get_external_todo_items(hass, entity_id, include_sub_tasks=True)
        from .websocket_api import _merge_tasks_with_overlays
        merged = _merge_tasks_with_overlays(items, store)
    except Exception as err:  # noqa: BLE001
        _LOGGER.debug("Could not build external task %s/%s: %s", entity_id, task_uid, err)
        return None
    task = next((t for t in merged if str(t.get("id")) == str(task_uid)), None)
    if task is None:
        task = next((t for t in _vanished_external_tasks(hass, entity_id, store, items)
                     if str(t.get("id")) == str(task_uid)), None)
    if task is not None:
        task["_entity_id"] = entity_id  # so events carry the external entity ref
    return task


def _recreate_snapshot(task: dict) -> dict:
    """What a linked recurring task is put back with if its provider side is
    deleted while it waits to reopen (issue #88): title, notes and due - and
    priority, tags and sub-tasks where the provider holds those (CalDAV)."""
    return {
        "title": task.get("title") or "", "notes": task.get("notes") or None,
        "due_date": task.get("due_date"), "due_time": task.get("due_time"),
        **{key: value for key, value in (task.get("_synced") or {}).items() if value},
    }


def _vanished_external_tasks(
    hass: HomeAssistant, entity_id: str, store: ExternalTaskOverlayStore, items: list[dict]
) -> list[dict]:
    """Completed recurring tasks of a linked list that its provider no longer
    has, built from the overlay's snapshot of them (issue #88).

    Only a real read of the provider - available, its items loaded - decides
    what is gone, so a list that could not be read loses nothing and gets no
    second copy.
    """
    from .external_watch import provider_readable
    from .websocket_api import _merge_tasks_with_overlays
    if not provider_readable(hass, entity_id):
        return []
    present = {str(i.get("uid")) for i in items}
    synthetic = []
    for uid, overlay in store.get_all_overlays().items():
        snap = overlay.get("recreate")
        if (str(uid) in present or not snap or not overlay.get("completed_at")
                or not overlay.get("recurrence_enabled")):
            continue
        synthetic.append({
            "uid": uid, "summary": snap.get("title") or "", "description": snap.get("notes"),
            "due": snap.get("due_date"), "due_time": snap.get("due_time"), "status": "completed",
            "priority": snap.get("priority"), "labels": snap.get("tags", []),
        })
    tasks = _merge_tasks_with_overlays(synthetic, store) if synthetic else []
    for task in tasks:
        task["_vanished"] = True
    return tasks


def _fire_external_assignment(
    hass: HomeAssistant, entry_id: str, entity_id: str, task_uid: str, previous_person,
    previous_persons: list[str] | None = None,
) -> None:
    """Fire home_tasks_task_assigned for an external task whose assignees changed."""
    task = _build_external_task(hass, entry_id, entity_id, task_uid) or {
        "id": task_uid, "title": "", "_entity_id": entity_id,
    }
    data = _build_event_data(hass, entry_id, task)
    _add_assignment_change(data, task, previous_person, previous_persons)
    hass.bus.async_fire(f"{DOMAIN}_task_assigned", data)


def _schedule_external_reminders(hass: HomeAssistant, entry_id: str, entity_id: str, task_uid: str) -> None:
    """(Re)schedule reminder timers for one external task after its overlay changed."""
    task = _build_external_task(hass, entry_id, entity_id, task_uid)
    if task is not None:
        _schedule_reminders(hass, entry_id, task)


def _external_task_renamed(hass: HomeAssistant, entry_id: str, entity_id: str, old_uid: str, new_uid: str) -> None:
    """A provider made a new item of a renamed task (Bring!): its timers go with it.

    Its overlay is already under the new uid. Left alone, a reminder would
    fire for a uid that is gone, and a pending reopen would find nothing.
    """
    had_reopen = old_uid in hass.data.get(DATA_RECURRENCE_TIMERS, {})
    _cancel_recurrence(hass, old_uid)
    _cancel_reminders(hass, old_uid)
    hass.data.get(DATA_DUE_FIRED, {}).pop(old_uid, None)
    _schedule_external_reminders(hass, entry_id, entity_id, new_uid)
    if had_reopen:
        _recover_external_recurrence_timers(hass, entry_id, entity_id)


def _recover_external_reminder_timers(hass: HomeAssistant, entry_id: str, entity_id: str) -> None:
    """On startup, reschedule reminder timers for external tasks (parity with native)."""
    store = hass.data.get(DOMAIN, {}).get(entry_id)
    if not isinstance(store, ExternalTaskOverlayStore):
        return
    try:
        from .provider_adapters import _get_external_todo_items
        from .websocket_api import _merge_tasks_with_overlays
        # With the sub-tasks: a reminder set on one while it was shown as a
        # task of its own is still wanted.
        merged = _merge_tasks_with_overlays(
            _get_external_todo_items(hass, entity_id, include_sub_tasks=True), store)
    except Exception as err:  # noqa: BLE001
        _LOGGER.debug("Could not recover external reminders for %s: %s", entity_id, err)
        return
    for task in merged:
        if not task.get("reminders") or not task.get("due_date"):
            continue
        if task.get("completed") and not task.get("recurrence_enabled"):
            continue
        task["_entity_id"] = entity_id
        _schedule_reminders(hass, entry_id, task)


# ---------------------------------------------------------------------------
#  Recurrence scheduling
# ---------------------------------------------------------------------------

def _parse_rec_time(task: dict) -> tuple[int, int]:
    """Return (hour, minute) for recurrence_time, defaulting to midnight."""
    rec_time = task.get("recurrence_time")
    if rec_time and isinstance(rec_time, str) and len(rec_time) == 5:
        try:
            return int(rec_time[:2]), int(rec_time[3:5])
        except ValueError:
            pass
    return 0, 0


def _set_local_time(local_dt: datetime, hour: int, minute: int) -> datetime:
    """Replace hour/minute on a TZ-aware local datetime, robust against DST.

    - **Spring-forward gap** (e.g. 02:30 on a day where 02:00→03:00):
      the requested wall-clock time doesn't exist.  We advance to the
      first valid moment after the gap (i.e. 03:00 or later).
    - **Fall-back fold** (e.g. 02:30 on a day where 03:00→02:00 makes
      the 02:00–03:00 hour repeat): the time is ambiguous.  We pick
      ``fold=0`` (the first occurrence, pre-transition offset) for
      deterministic behaviour.

    Without this helper a naive ``replace(hour=h, minute=m)`` produces
    an "imaginary" datetime in the gap, and ``astimezone(UTC)`` lands at
    a surprising moment that differs from the user's wall-clock intent.
    """
    candidate = local_dt.replace(hour=hour, minute=minute, second=0, microsecond=0, fold=0)
    # Round-trip through UTC to detect a DST gap.  In a gap, the
    # round-tripped wall-clock time differs from the requested one
    # (zoneinfo resolves the imaginary time using the post-transition
    # offset, so 02:30 maps back to 03:30).
    tz = candidate.tzinfo
    roundtrip = candidate.astimezone(timezone.utc).astimezone(tz)
    if roundtrip.hour != hour or roundtrip.minute != minute:
        # Spring-forward: use the first valid moment after the gap.
        return roundtrip
    return candidate


def _check_end_date(task: dict, target: datetime) -> bool:
    """Return True if target exceeds the recurrence end date (meaning: stop).

    Comparison uses local date because end_date is user-specified in local time.
    """
    if task.get("recurrence_end_type") != "date":
        return False
    end_date_str = task.get("recurrence_end_date")
    if not end_date_str:
        return False
    try:
        end_date = date.fromisoformat(end_date_str)
        return target.astimezone(dt_util.DEFAULT_TIME_ZONE).date() > end_date
    except ValueError:
        return False


def _apply_start_date(task: dict, target: datetime) -> datetime:
    """Advance target to recurrence_start_date if target falls before it.

    Comparison uses local date because start_date is user-specified in local time.
    """
    start_date_str = task.get("recurrence_start_date")
    if not start_date_str:
        return target
    try:
        start_date = date.fromisoformat(start_date_str)
        local_target = target.astimezone(dt_util.DEFAULT_TIME_ZONE)
        if local_target.date() < start_date:
            t_h, t_m = _parse_rec_time(task)
            shifted = local_target.replace(
                year=start_date.year, month=start_date.month, day=start_date.day,
            )
            return _set_local_time(shifted, t_h, t_m)
    except ValueError:
        pass
    return target


def _apply_reopen_lead(
    task: dict, due_target: datetime | None, completed_at: datetime
) -> datetime | None:
    """Move the reopen moment `recurrence_reopen_lead` minutes before the due target.

    A recurring task normally reopens (completed -> False) exactly at its next
    due moment, so it stays hidden as "Done" for the whole interval. With a
    lead it reopens that much earlier and shows as an upcoming to-do ahead of
    its due date. The *due target itself is untouched*; only when the task
    becomes visible again moves.

    A lead as long as the interval or longer is ignored: the task would
    reopen the moment it is ticked off, every time, and could never be done.
    A shorter lead that still reaches back before this completion (it was
    done late) reopens it right away — the "upcoming" window has begun.
    """
    if due_target is None:
        return None
    lead = task.get("recurrence_reopen_lead") or 0
    if not isinstance(lead, int) or lead <= 0:
        return due_target
    interval = recurrence_interval_minutes(task)
    if interval is not None and lead >= interval:
        return due_target
    # Wall-clock arithmetic in local time: "1 day before Sunday 20:00" is
    # Saturday 20:00 also across a DST switch.
    local_due = due_target.astimezone(dt_util.DEFAULT_TIME_ZONE)
    reopen = (local_due - timedelta(minutes=lead)).astimezone(timezone.utc)
    return reopen if reopen > completed_at else completed_at


def _reopens_on_completion(hass: HomeAssistant, entry_id: str) -> bool:
    """Whether the list reopens its recurring tasks the moment they are ticked off.

    A list setting (recurrence_reopen_on_complete in its defaults), off by
    default: the task comes straight back, its due date already on the next
    occurrence, instead of waiting as done until then.
    """
    store = hass.data.get(DOMAIN, {}).get(entry_id)
    return store is not None and store.get_defaults()["recurrence_reopen_on_complete"]


def _on_completion_reopen(
    hass: HomeAssistant, entry_id: str, completed_at: datetime,
) -> datetime | None:
    """The latest a task completed at *completed_at* reopens on a list that
    reopens on completion (after the grace to untick it), or None where the
    list waits for the next occurrence."""
    if not _reopens_on_completion(hass, entry_id):
        return None
    return completed_at + REOPEN_ON_COMPLETE_GRACE


def _reopen_moment(
    hass: HomeAssistant, entry_id: str, task: dict,
    due_target: datetime | None, completed_at: datetime,
) -> datetime | None:
    """When a completed recurring task reopens for *due_target*: right away
    on a list that reopens on completion, else its reopen lead before it."""
    if due_target is None:
        return None
    return _on_completion_reopen(hass, entry_id, completed_at) or _apply_reopen_lead(
        task, due_target, completed_at)


@callback
def _reopen_waiting_tasks(hass: HomeAssistant, entry_id: str) -> None:
    """The list has started reopening recurring tasks on completion: those
    still waiting as done for their next occurrence come back now - by the
    same re-arming as after a restart, which caps every wait at the grace."""
    store = hass.data.get(DOMAIN, {}).get(entry_id)
    if isinstance(store, ExternalTaskOverlayStore):
        _recover_external_recurrence_timers(hass, entry_id, store.entity_id, replace_timers=True)
    elif store is not None:
        _recover_recurrence_timers(hass, entry_id, store)


def _resolve_dom(year: int, month: int, dom) -> int:
    """Resolve recurrence_day_of_month into a concrete day for (year, month).

    Accepts an int 1–31 (clamped to the month's last day) or the literal "last".
    """
    last = monthrange(year, month)[1]
    if dom == "last":
        return last
    return min(int(dom), last)


def _resolve_nth_weekday(year: int, month: int, nth, weekday: int) -> date | None:
    """Return the date of the nth (1–4) or last *weekday* in (year, month)."""
    matching_days = [
        day for day in range(1, monthrange(year, month)[1] + 1)
        if date(year, month, day).weekday() == weekday
    ]
    if not matching_days:
        return None
    if nth == "last":
        return date(year, month, matching_days[-1])
    idx = int(nth) - 1
    if 0 <= idx < len(matching_days):
        return date(year, month, matching_days[idx])
    return None


def _add_months(year: int, month: int, months: int) -> tuple[int, int]:
    """Advance (year, month) by *months* months."""
    m = month - 1 + months
    return year + m // 12, m % 12 + 1


def _is_due_anchored(task: dict, unit: str | None) -> bool:
    """True when the series follows the due date rather than the completion.

    "Ab Fälligkeit" (recurrence_anchor == "due") asks for it explicitly.  A
    fixed calendar pattern — weekdays, day of month, nth weekday or an
    anniversary — is a schedule by definition, so it follows the due date as
    well: ticking Tuesday's Mon–Fri chore on Wednesday must not swallow
    Wednesday.  Everything else ("Ab Erledigung") restarts from the moment
    the task was ticked off.
    """
    return task.get("recurrence_anchor") == "due" or _has_calendar_pattern(task, unit)


def _has_calendar_pattern(task: dict, unit: str | None) -> bool:
    """True when a weekday, month or anniversary pattern drives the series."""
    if unit == "weeks":
        return bool(task.get("recurrence_weekdays"))
    if unit == "months":
        return task.get("recurrence_month_pattern") in VALID_MONTH_PATTERNS
    if unit == "years":
        ann = task.get("recurrence_anniversary")
        return bool(ann and len(ann) == 5 and ann[2] == "-")
    return False


def _due_moment(task: dict) -> datetime | None:
    """The task's due_date at due_time (local midnight when unset), in UTC."""
    due_date_str = task.get("due_date")
    if not due_date_str:
        return None
    try:
        due_d = date.fromisoformat(due_date_str)
    except (ValueError, TypeError):
        return None
    h, m = 0, 0
    due_time = task.get("due_time")
    if due_time:
        try:
            h, m = (int(x) for x in due_time.split(":")[:2])
        except ValueError:
            h, m = 0, 0
    local_midnight = datetime(due_d.year, due_d.month, due_d.day, tzinfo=dt_util.DEFAULT_TIME_ZONE)
    return _set_local_time(local_midnight, h, m).astimezone(timezone.utc)


def _advance_one_occurrence(
    task: dict, anchor_local: datetime, unit: str, value: int
) -> datetime | None:
    """The occurrence that follows *anchor_local* for a date-based unit.

    Returns a local datetime (time-of-day is applied by the caller), or None
    when the pattern cannot produce a date.
    """
    if unit == "days":
        return anchor_local + timedelta(days=value)
    if unit == "weeks":
        weekdays = task.get("recurrence_weekdays") or []
        if not weekdays:
            return anchor_local + timedelta(weeks=value)
        # Each iteration = value calendar weeks (Mon–Sun blocks).  Within
        # the current iteration, pick the next selected weekday strictly
        # after the anchor weekday.  If none remain in this iteration,
        # jump to the first selected weekday of iteration N+value.
        weekdays_sorted = sorted(set(weekdays))
        anchor_wd = anchor_local.weekday()
        in_this_week = [w for w in weekdays_sorted if w > anchor_wd]
        if in_this_week:
            delta_days = in_this_week[0] - anchor_wd
        else:
            delta_days = max(1, value) * 7 - anchor_wd + weekdays_sorted[0]
        return anchor_local + timedelta(days=delta_days)
    if unit == "months":
        return _next_monthly_target(task, anchor_local, value)
    return _next_yearly_target(task, anchor_local, value)


def _catch_up_occurrence(
    task: dict, due_anchor: datetime, today: date, unit: str, value: int
) -> datetime | None:
    """First occurrence after an overdue *due_anchor* that is on or after *today*.

    Used for due-anchored series completed late: the tick closes the
    occurrence on screen, missed ones in between collapse into one, and the
    series keeps its rhythm — an every-2-days chore stays on its own days, a
    Mon–Fri chore on weekdays.  Today's occurrence is never skipped; a target
    that already lies in the past reopens the task immediately.
    """
    patterned = _has_calendar_pattern(task, unit)
    if unit == "days" or (unit == "weeks" and not patterned):
        step = value * (7 if unit == "weeks" else 1)
        gap = (today - due_anchor.date()).days
        k = max(1, -(-gap // step))
        return due_anchor + timedelta(days=k * step)

    if not patterned:
        # Plain months/years: count whole intervals from the due date instead
        # of stepping, so a task due on the 31st keeps the 31st after passing
        # a short month.
        months = value * (12 if unit == "years" else 1)
        k = 1
        while True:
            year, month = _add_months(due_anchor.year, due_anchor.month, k * months)
            day = min(due_anchor.day, monthrange(year, month)[1])
            candidate = due_anchor.replace(year=year, month=month, day=day)
            if candidate.date() >= today:
                return candidate
            k += 1

    # Calendar pattern: walk the pattern itself.
    current = due_anchor
    while True:
        nxt = _advance_one_occurrence(task, current, unit, value)
        if nxt is None or nxt.date() >= today or nxt <= current:
            return nxt
        current = nxt


def _compute_next_reopen_target(task: dict, completed_at: datetime) -> datetime | None:
    """Compute the target datetime (UTC-aware) when the task should reopen.

    - hours: exact elapsed-based interval (e.g. every 3 h → reopen 3 h after
      completion), or on the due moment's grid when due-anchored
    - days / weeks / months / years: recurrence_time (or midnight) of the target day
      with optional sub-patterns:
        * weeks  + recurrence_weekdays      → next matching weekday in N-week window
        * months + recurrence_month_pattern → day-of-month or nth-weekday-of-month
        * years  + recurrence_anniversary   → fixed MM-DD anchor
    recurrence_anchor picks what an interval counts from: "completion"
    (default, "Ab Erledigung") or "due" ("Ab Fälligkeit") — see
    _is_due_anchored.
    Returns None if recurrence is not configured or end conditions are met.
    """
    rec_type = task.get("recurrence_type", "interval")
    t_h, t_m = _parse_rec_time(task)

    # Legacy "weekdays" mode (pre-migration tasks): treat as weekly with weekdays
    # filter, value=1.  The migration in store.py normalises new data to
    # interval+weeks; this branch is a safety net for unmigrated stores.
    if rec_type == "weekdays":
        weekdays = task.get("recurrence_weekdays", [])
        if not weekdays:
            return None
        local_completed = completed_at.astimezone(dt_util.DEFAULT_TIME_ZONE)
        completed_weekday = local_completed.weekday()
        min_days = min((w - completed_weekday) % 7 or 7 for w in weekdays)
        target = _set_local_time(local_completed + timedelta(days=min_days), t_h, t_m)
        if _check_end_date(task, target):
            return None
        return _apply_start_date(task, target)

    unit = task.get("recurrence_unit")
    value = task.get("recurrence_value", 1)
    if not unit or unit not in RECURRENCE_UNIT_SECONDS:
        return None

    if unit == "hours":
        step = timedelta(seconds=RECURRENCE_UNIT_SECONDS["hours"] * value)
        due_at = _due_moment(task) if _is_due_anchored(task, unit) else None
        if due_at is not None:
            # On the due moment's grid: the next slot after the one closed,
            # skipping slots that passed while the task sat open.  UTC
            # arithmetic so a DST switch doesn't bend the interval.
            k = 1
            if due_at + step <= completed_at:
                k = int((completed_at - due_at) // step) + 1
            reopen_at = due_at + k * step
        else:
            reopen_at = completed_at + step
        if _check_end_date(task, reopen_at):
            return None
        return _apply_start_date(task, reopen_at)

    local_completed = completed_at.astimezone(dt_util.DEFAULT_TIME_ZONE)
    today = local_completed.date()

    # Completion-based intervals start on the local day the task was done.
    # Due-based and fixed calendar schedules keep their existing grid.
    due_anchor = None
    due_date_str = task.get("due_date")
    if due_date_str and _is_due_anchored(task, unit):
        try:
            due_d = date.fromisoformat(due_date_str)
            due_anchor = local_completed.replace(
                year=due_d.year, month=due_d.month, day=due_d.day,
                hour=0, minute=0, second=0, microsecond=0,
            )
        except ValueError:
            pass

    if due_anchor is not None and due_anchor.date() >= today:
        target_local = _advance_one_occurrence(task, due_anchor, unit, value)
    elif due_anchor is not None:
        target_local = _catch_up_occurrence(task, due_anchor, today, unit, value)
    else:
        target_local = _advance_one_occurrence(task, local_completed, unit, value)
    if target_local is None:
        return None

    target_time = _set_local_time(target_local, t_h, t_m)
    if _check_end_date(task, target_time):
        return None
    return _apply_start_date(task, target_time)


def _next_monthly_target(task: dict, local_completed: datetime, value: int) -> datetime | None:
    """Compute the next monthly recurrence date (no time component)."""
    pattern = task.get("recurrence_month_pattern")

    if pattern == "day_of_month":
        dom = task.get("recurrence_day_of_month")
        if dom is None:
            # Misconfigured — fall back to "same day next interval".
            year, month = _add_months(local_completed.year, local_completed.month, value)
            return local_completed.replace(
                year=year, month=month,
                day=min(local_completed.day, monthrange(year, month)[1]),
            )
        # First candidate: same month if the resolved day is still ahead.
        candidate_year, candidate_month = local_completed.year, local_completed.month
        candidate_day = _resolve_dom(candidate_year, candidate_month, dom)
        candidate = local_completed.replace(year=candidate_year, month=candidate_month, day=candidate_day)
        if candidate.date() <= local_completed.date():
            candidate_year, candidate_month = _add_months(candidate_year, candidate_month, value)
            candidate_day = _resolve_dom(candidate_year, candidate_month, dom)
            candidate = local_completed.replace(year=candidate_year, month=candidate_month, day=candidate_day)
        return candidate

    if pattern == "nth_weekday":
        nth = task.get("recurrence_nth_week")
        weekdays = task.get("recurrence_weekdays") or []
        if nth is None or not weekdays:
            year, month = _add_months(local_completed.year, local_completed.month, value)
            return local_completed.replace(
                year=year, month=month,
                day=min(local_completed.day, monthrange(year, month)[1]),
            )
        weekday = weekdays[0]
        # Try the same month first; if that hit is not strictly after completion,
        # advance by *value* months.
        target_date = _resolve_nth_weekday(local_completed.year, local_completed.month, nth, weekday)
        if target_date is None or target_date <= local_completed.date():
            year, month = _add_months(local_completed.year, local_completed.month, value)
            target_date = _resolve_nth_weekday(year, month, nth, weekday)
        if target_date is None:
            return None
        return local_completed.replace(year=target_date.year, month=target_date.month, day=target_date.day)

    # No pattern → simple "every N months from completion" behaviour.
    year, month = _add_months(local_completed.year, local_completed.month, value)
    day = min(local_completed.day, monthrange(year, month)[1])
    return local_completed.replace(year=year, month=month, day=day)


def _next_yearly_target(task: dict, local_completed: datetime, value: int) -> datetime | None:
    """Compute the next yearly recurrence date (no time component)."""
    anniversary = task.get("recurrence_anniversary")
    if anniversary and len(anniversary) == 5 and anniversary[2] == "-":
        try:
            month = int(anniversary[:2])
            anchor_day = int(anniversary[3:5])
        except ValueError:
            anchor_day = local_completed.day
            month = local_completed.month
        # Try the current year's anniversary; if it's already past, jump *value* years.
        candidate_year = local_completed.year
        day = min(anchor_day, monthrange(candidate_year, month)[1])
        candidate = local_completed.replace(year=candidate_year, month=month, day=day)
        if candidate.date() <= local_completed.date():
            candidate_year += value
            day = min(anchor_day, monthrange(candidate_year, month)[1])
            candidate = local_completed.replace(year=candidate_year, month=month, day=day)
        return candidate

    # No anchor → "every N years from completion" with leap-year clamping.
    year = local_completed.year + value
    day = min(local_completed.day, monthrange(year, local_completed.month)[1])
    return local_completed.replace(year=year, day=day)


def _compute_reopen_delay(task: dict, completed_at: datetime) -> float | None:
    """Compute seconds from now until the task should reopen.

    Returns None if recurrence is not configured or end conditions are met.
    """
    target = _compute_next_reopen_target(task, completed_at)
    if target is None:
        return None
    now = datetime.now(timezone.utc)
    return (target.astimezone(timezone.utc) - now).total_seconds()


def _schedule_recurrence(
    hass: HomeAssistant,
    entry_id: str,
    task: dict,
    completed_at: datetime | None = None,
    precomputed_target: datetime | None = None,
) -> None:
    """Schedule a task to reopen at its next recurrence target.

    Reminders are NOT handled here — _on_task_completed advances the task's
    due_date/due_time at completion time and calls _schedule_reminders
    separately, so reminders can fire during the completed→reopen window.

    *precomputed_target* lets callers (specifically _on_task_completed, which
    has already mutated task['due_date'] to the next occurrence) reuse the
    target they computed before the mutation.  Without it, this function
    would recompute against the advanced due_date and roll forward a second
    time.
    """
    timers = hass.data.setdefault(DATA_RECURRENCE_TIMERS, {})
    task_id = task["id"]

    _cancel_recurrence(hass, task_id)

    if completed_at is None:
        completed_at = datetime.now(timezone.utc)

    if precomputed_target is not None:
        delay = (precomputed_target.astimezone(timezone.utc) - datetime.now(timezone.utc)).total_seconds()
    else:
        delay = _compute_reopen_delay(task, completed_at)
    if delay is None:
        return

    delay = max(0.0, delay)

    @callback
    def _reopen_task(_now):
        timers.pop(task_id, None)
        hass.async_create_task(_async_reopen_task(hass, entry_id, task_id))

    # The reopen time is stored on the task: the next start picks it up.
    cancel = async_call_later(
        hass, delay, HassJob(_reopen_task, "recurrence_reopen", cancel_on_shutdown=True)
    )
    timers[task_id] = cancel
    _LOGGER.debug("Scheduled recurrence for task %s in %.0f seconds", task_id, delay)


async def _async_reopen_task(hass: HomeAssistant, entry_id: str, task_id: str) -> None:
    """Reopen a recurring task and reset its sub-tasks.

    No due_date/due_time manipulation here: the advance happens at
    completion time (see _on_task_completed).  This timer callback's
    only job is to flip completed=False and reset sub-task completion
    state — the store does that for us.  Decoupling keeps the
    user-owned due fields untouched, lets manual edits between
    completion and reopen survive, and makes the reopen semantics
    explicit ("flip back to open, nothing else").
    """
    stores = hass.data.get(DOMAIN, {})
    store = stores.get(entry_id)
    if store is None:
        return
    if isinstance(store, ExternalTaskOverlayStore):
        await _async_reopen_external_task(hass, entry_id, store.entity_id, task_id)
        return
    try:
        task = store.get_task(task_id)
    except ValueError:
        return

    if not task.get("recurrence_enabled"):
        return

    await store.async_reopen_task(
        task_id,
        new_due_date=None,           # leave due_date as-is
        new_due_time=_REOPEN_UNCHANGED,  # and due_time too
        scheduled=True,
    )
    _LOGGER.info("Recurring task '%s' reopened", task.get("title", task_id))


def _cancel_recurrence(hass: HomeAssistant, task_id: str) -> None:
    """Cancel a pending recurrence timer."""
    timers = hass.data.get(DATA_RECURRENCE_TIMERS, {})
    cancel = timers.pop(task_id, None)
    if cancel:
        cancel()


# ---------------------------------------------------------------------------
#  Reminder scheduling
# ---------------------------------------------------------------------------

def _compute_due_datetime(task: dict) -> datetime | None:
    """Return timezone-aware datetime for the task's due moment (local time).

    - due_date + due_time → exact datetime
    - due_date only → midnight of that day (local time)
    - no due_date → None
    """
    due_date = task.get("due_date")
    if not due_date:
        return None
    try:
        d = date.fromisoformat(due_date)
    except (ValueError, TypeError):
        return None
    due_time_str = task.get("due_time")
    if due_time_str:
        try:
            h, m = int(due_time_str[:2]), int(due_time_str[3:5])
        except (ValueError, TypeError, IndexError):
            h, m = 0, 0
    else:
        h, m = 0, 0
    return datetime(d.year, d.month, d.day, h, m, 0, tzinfo=dt_util.DEFAULT_TIME_ZONE)


def _schedule_reminders(hass: HomeAssistant, entry_id: str, task: dict) -> None:
    """Schedule async_call_later timers for all reminder offsets of a task.

    Reminders DO fire for completed *recurring* tasks.  When such a task
    is completed, _on_task_completed advances its due_date/due_time to the
    next occurrence; reminders then schedule relative to that future due
    moment and fire during the completed→reopen gap (e.g. a "2 days before"
    reminder can fire 2 days before the task next becomes active).

    Completed *non-recurring* tasks are done for good — no reminders.
    """
    task_id = task["id"]
    _cancel_reminders(hass, task_id)

    if task.get("completed") and not task.get("recurrence_enabled"):
        return

    due_dt = _compute_due_datetime(task)
    if due_dt is None:
        return

    reminders = task.get("reminders", [])
    if not reminders:
        return

    timers = hass.data.setdefault(DATA_REMINDER_TIMERS, {})
    now = datetime.now(timezone.utc)

    for offset in reminders:
        target = due_dt - timedelta(minutes=offset)
        delay = (target.astimezone(timezone.utc) - now).total_seconds()
        if delay <= 0:
            continue  # already past — silent miss

        @callback
        def _fire_reminder(_now, _task=task, _offset=offset, _due=due_dt):
            key = f"{_task['id']}_r{_offset}"
            hass.data.get(DATA_REMINDER_TIMERS, {}).pop(key, None)
            # The task as it is now, not as it was when the timer was armed:
            # it may have been ticked off since - in a linked list's own app,
            # where nothing here hears of it in time (issue #94).
            current = _current_task(hass, entry_id, _task)
            if current is None or not _reminder_still_due(current, _due):
                _LOGGER.debug("Reminder for task %s (offset %d min) skipped: done or moved", _task["id"], _offset)
                return
            event_data = {
                **_build_event_data(hass, entry_id, current),
                "reminder_offset_minutes": _offset,
            }
            hass.bus.async_fire(f"{DOMAIN}_task_reminder", event_data)

        cancel = async_call_later(
            hass, delay, HassJob(_fire_reminder, "task_reminder", cancel_on_shutdown=True)
        )
        timers[f"{task_id}_r{offset}"] = cancel
        _LOGGER.debug(
            "Scheduled reminder for task %s (offset %d min) in %.0f s",
            task_id, offset, delay,
        )


def _current_task(hass: HomeAssistant, entry_id: str, task: dict) -> dict | None:
    """*task* as its list holds it now, or None when it is gone.

    A linked list is read from its provider. When that cannot be read, the
    task as it was is all there is: a reminder rather comes than not.
    """
    store = hass.data.get(DOMAIN, {}).get(entry_id)
    if isinstance(store, HomeTasksStore):
        try:
            return store.get_task(task["id"])
        except ValueError:
            return None
    if isinstance(store, ExternalTaskOverlayStore):
        try:
            fresh = _build_external_task(hass, entry_id, store.entity_id, task["id"])
        except Exception:  # noqa: BLE001
            fresh = None
        return {**task, **fresh} if fresh else task
    return task


def _reminder_still_due(task: dict, due_dt: datetime) -> bool:
    """Whether a reminder armed for the due moment *due_dt* still belongs to
    *task* as it is now.

    Not when the due moment moved: the change armed timers of its own. Not
    when the task is done - except a recurring one whose due date has moved
    on to its next round at completion (native lists): that round is still
    to come. A linked list keeps the due date of the round that was done.
    """
    if _compute_due_datetime(task) != due_dt:
        return False
    if task.get("completed"):
        return bool(task.get("recurrence_enabled")) and task.get("pre_advance_due_date") is not None
    return True


def _cancel_reminders(hass: HomeAssistant, task_id: str) -> None:
    """Cancel all pending reminder timers for a task."""
    timers = hass.data.get(DATA_REMINDER_TIMERS, {})
    prefix = f"{task_id}_r"
    keys = [k for k in list(timers) if k.startswith(prefix)]
    for key in keys:
        cancel = timers.pop(key, None)
        if cancel:
            cancel()


def _recover_reminder_timers(hass: HomeAssistant, entry_id: str, store: HomeTasksStore) -> None:
    """On startup, reschedule reminder timers for tasks with due dates.

    Includes completed *recurring* tasks: their due_date was advanced to
    the next occurrence at completion, so pending reminders may still need
    to fire.  _schedule_reminders itself short-circuits for completed
    non-recurring tasks.
    """
    for task in store.tasks:
        if not task.get("reminders"):
            continue
        if not task.get("due_date"):
            continue
        if task.get("completed") and not task.get("recurrence_enabled"):
            continue
        _schedule_reminders(hass, entry_id, task)


def _due_date_reopen_target(task: dict) -> datetime | None:
    """UTC datetime of the task's stored due_date at recurrence_time.

    For date-based units, completion advances due_date to the next occurrence
    and aims the reopen timer at exactly that day at recurrence_time (local
    midnight when unset) — so "due_date @ recurrence_time" IS the reopen
    moment encoded in the task itself.  Returns None when there is no
    parseable due_date.
    """
    due_date_str = task.get("due_date")
    if not due_date_str:
        return None
    try:
        due_d = date.fromisoformat(due_date_str)
    except (ValueError, TypeError):
        return None
    t_h, t_m = _parse_rec_time(task)
    local_midnight = datetime(due_d.year, due_d.month, due_d.day, tzinfo=dt_util.DEFAULT_TIME_ZONE)
    return _set_local_time(local_midnight, t_h, t_m).astimezone(timezone.utc)


def _recovery_reopen_target(task: dict, completed_at: datetime) -> datetime | None:
    """Reopen target for re-arming a completed recurring task's timer.

    The authoritative source is task["reopen_at"], persisted by
    _on_task_completed when the original timer was armed (and rewritten by
    _on_task_schedule_changed when due/recurrence fields are edited while
    the task sits completed).  Feeding the task back through
    _compute_next_reopen_target instead would anchor on the already-advanced
    due_date and roll one interval further, leaving the task completed a
    full extra interval after every restart (#35, #36, #40).

    Returns None when there is no usable persisted target; the caller then
    falls back to recomputing from completed_at.  (The explicit
    reopen_at=None case — nothing to re-arm — is short-circuited by
    _rearm_or_reopen before this function is consulted; an unparseable
    reopen_at string degrades to the recompute here.)

    Legacy tasks completed before reopen_at existed carry no key at all.
    For those, the stored due_date at recurrence_time is the original
    timer's target — provided it lies after completed_at (i.e. the due was
    actually advanced at completion) and the unit is date-based (for hours
    the due date carries no time-of-day information).
    """
    if "reopen_at" in task:
        raw = task["reopen_at"]
        if raw:
            try:
                parsed = datetime.fromisoformat(raw)
                if parsed.tzinfo is None:
                    parsed = parsed.replace(tzinfo=timezone.utc)
                return parsed
            except (ValueError, TypeError):
                pass
        return None

    # ---- Legacy inference (pre-reopen_at data) ----
    if task.get("recurrence_unit") == "hours":
        return None
    target = _due_date_reopen_target(task)
    if target is None or target <= completed_at:
        return None
    return target


def _rearm_or_reopen(hass: HomeAssistant, entry_id: str, task: dict) -> str | None:
    """Re-arm the reopen timer for a completed recurring task, or reopen it
    immediately if its reopen moment has already passed.

    Shared by startup recovery and the hourly watchdog.  Prefers the
    persisted reopen_at; falls back to legacy due-date inference for
    pre-upgrade data, then to recomputing from completed_at (hours unit,
    no due_date).

    Returns "reopened", "scheduled", or None (nothing to do — e.g. the
    recurrence hit its end condition).
    """
    if "reopen_at" in task and task["reopen_at"] is None:
        # Explicitly no target: the recurrence hit its end condition at
        # completion time (or the task completed as a one-off — enabling
        # recurrence afterwards rewrites reopen_at via
        # _on_task_schedule_changed).  Nothing to re-arm, and no point in
        # recomputing this every hourly watchdog pass.
        return None
    completed_at = _parse_completed_at(task)
    now = datetime.now(timezone.utc)
    target = _recovery_reopen_target(task, completed_at)
    if target is None:
        delay = _compute_reopen_delay(task, completed_at)
        if delay is None:
            return None
        target = now + timedelta(seconds=delay)
    # A list that reopens on completion keeps nothing waiting past the grace
    # - also a task that waited before it was switched on, or moved in.
    quick = _on_completion_reopen(hass, entry_id, completed_at)
    if quick is not None and quick < target:
        target = quick
    delay = (target - now).total_seconds()

    if delay <= 0:
        # A timer still armed for the old moment must not reopen it again.
        _cancel_recurrence(hass, task["id"])
        hass.async_create_task(_async_reopen_task(hass, entry_id, task["id"]))
        return "reopened"
    _schedule_recurrence(
        hass, entry_id, task, completed_at=completed_at, precomputed_target=target
    )
    return "scheduled"


def _recover_recurrence_timers(hass: HomeAssistant, entry_id: str, store: HomeTasksStore) -> None:
    """On startup, recover timers for completed recurring tasks."""
    for task in store.tasks:
        if not task.get("completed") or not task.get("recurrence_enabled"):
            continue

        # Silently skip tasks with missing/invalid completed_at — there's
        # nothing to anchor the next target to.
        if not task.get("completed_at"):
            continue
        try:
            datetime.fromisoformat(task["completed_at"])
        except (ValueError, TypeError):
            continue

        _rearm_or_reopen(hass, entry_id, task)


# ---------------------------------------------------------------------------
#  External-list recurrence (overlay-driven; provider must not own recurrence)
# ---------------------------------------------------------------------------

def _external_owns_recurrence(hass: HomeAssistant, entity_id: str) -> bool:
    """True if the provider handles recurrence itself (e.g. Todoist) — then we
    must NOT apply our overlay recurrence on top (it would double up)."""
    try:
        from .websocket_api import _get_adapter
        adapter = _get_adapter(hass, entity_id)
        return bool(adapter and adapter.capabilities.can_sync_recurrence)
    except Exception:  # noqa: BLE001
        return False


async def _handle_external_recurrence_completion(
    hass: HomeAssistant, entry_id: str, entity_id: str, task_uid: str,
    last_item: dict | None = None,
) -> None:
    """On external completion of a recurring task: stamp completed_at, apply the
    count limit, and schedule the reopen — unless the provider owns recurrence.

    *last_item* - the provider item as last seen - stands in for one that is
    already gone (issue #88). The card's path and the watcher of the
    provider's app (external_watch) never both report one completion: the
    watcher leaves a tick of ours alone (own_change).
    """
    if _external_owns_recurrence(hass, entity_id):
        return  # provider auto-recurs on close (e.g. Todoist)
    task = _build_external_task(hass, entry_id, entity_id, task_uid)
    if task is None and last_item is not None:
        from .websocket_api import _get_overlay_store, _merge_tasks_with_overlays
        task = _merge_tasks_with_overlays(
            [{**last_item, "status": "completed"}], _get_overlay_store(hass, entity_id))[0]
        task["_entity_id"] = entity_id
    if task is None or not task.get("recurrence_enabled"):
        return
    completed_at = datetime.now(timezone.utc)
    overlay_kwargs: dict = {
        "completed_at": completed_at.isoformat(),
        # What the provider holds now, to put the task back if its side is
        # deleted before it reopens ("clear completed" in another app, #88).
        "recreate": _recreate_snapshot(task),
    }
    # A count set before the overlay started the countdown itself was never
    # started: it starts here, at the full count.
    left = task.get("recurrence_remaining_count")
    if left is None and task.get("recurrence_end_type") == "count":
        left = task.get("recurrence_max_count")
    if task.get("recurrence_end_type") == "count" and left is not None:
        remaining = left - 1
        overlay_kwargs["recurrence_remaining_count"] = max(0, remaining)
        if remaining <= 0:
            overlay_kwargs["recurrence_enabled"] = False
    from .websocket_api import _get_overlay_store
    await _get_overlay_store(hass, entity_id).async_set_overlay(task_uid, **overlay_kwargs)
    if overlay_kwargs.get("recurrence_enabled") is False:
        return  # count exhausted — no further reopen
    task["completed_at"] = overlay_kwargs["completed_at"]
    # A list that reopens on completion brings it back right away - as long
    # as there is a next occurrence to reopen for (no end date passed).
    quick = (
        _on_completion_reopen(hass, entry_id, completed_at)
        if _compute_next_reopen_target(task, completed_at) is not None else None
    )
    _schedule_recurrence(
        hass, entry_id, task, completed_at=completed_at, precomputed_target=quick,
    )


async def _async_reopen_external_task(
    hass: HomeAssistant, entry_id: str, entity_id: str, task_uid: str
) -> None:
    """Reopen a recurring external task: flip the provider item back to open,
    reset sub-items, clear completed_at, fire task_reopened, reschedule reminders."""
    task = _build_external_task(hass, entry_id, entity_id, task_uid)
    if task is None or not task.get("recurrence_enabled"):
        return
    from .external_watch import own_change
    from .provider_adapters import GenericAdapter
    from .websocket_api import _get_adapter, _get_overlay_store, async_reset_external_sub_tasks
    adapter = _get_adapter(hass, entity_id) or GenericAdapter(hass, entity_id, {})
    # A linked list's due date is not advanced at completion (the provider
    # owns it), so it moves here, to the occurrence the task reopens for -
    # as a native list's does at completion, whatever the series counts
    # from. Left behind, the task would come back already overdue, and a
    # due-anchored series would count its next completion from a stale date.
    fields: dict = {"completed": False}
    unit = task.get("recurrence_unit")
    if task.get("due_date"):
        target = _compute_next_reopen_target(task, _parse_completed_at(task))
        if target is not None:
            local_target = target.astimezone(dt_util.DEFAULT_TIME_ZONE)
            new_due_date = local_target.date().isoformat()
            # The time moves only for an hourly series on the due grid, whose
            # due moment it is (as _on_task_completed).
            new_due_time = (
                local_target.strftime("%H:%M")
                if unit == "hours" and _is_due_anchored(task, unit) else task.get("due_time")
            )
            if (new_due_date, new_due_time) != (task.get("due_date"), task.get("due_time")):
                fields["due_date"] = new_due_date
                if new_due_time:
                    fields["due_time"] = new_due_time
    if task.get("_vanished"):
        await _async_recreate_external_task(hass, entry_id, entity_id, task, fields)
        return
    with own_change(hass, entity_id, task_uid):
        try:
            unsynced = await adapter.async_update_task(task_uid, fields)
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("Could not reopen external recurring task %s: %s", task_uid, err)
            return
        overlay_kwargs: dict = {"completed_at": None, "recreate": None}
        for key in ("due_date", "due_time"):
            if unsynced and key in unsynced:
                overlay_kwargs[key] = unsynced[key]
        await _get_overlay_store(hass, entity_id).async_set_overlay(task_uid, **overlay_kwargs)
        await async_reset_external_sub_tasks(hass, entity_id, task_uid, task.get("sub_items") or [])
    task["completed"] = False
    task["completed_at"] = None
    task.update({k: fields[k] for k in ("due_date", "due_time") if k in fields})
    hass.bus.async_fire(
        f"{DOMAIN}_task_reopened",
        {**_build_event_data(hass, entry_id, task), "reopened_by": "recurrence"},
    )
    _schedule_reminders(hass, entry_id, task)
    _LOGGER.info("Recurring external task '%s' reopened", task.get("title", task_uid))


async def _async_recreate_external_task(
    hass: HomeAssistant, entry_id: str, entity_id: str, task: dict, fields: dict
) -> None:
    """Put a recurring task back on its linked list at its reopen moment, after
    the provider's side was deleted while it waited (issue #88).

    The provider gets it as a new, open item - with the title, notes and due
    it had, the due moved on as a normal reopen would - and the overlay (tags,
    people, recurrence, section, picture, sub-tasks ...) moves to the new id.
    """
    from .external_watch import note_own_change
    from .websocket_api import (
        _get_adapter, _get_overlay_store, async_add_external_sub_task, async_create_external_task,
    )

    old_uid = task["id"]
    store = _get_overlay_store(hass, entity_id)
    snap = store.get_overlay(old_uid).get("recreate") or {}
    create: dict = {"title": task.get("title") or ""}
    if task.get("notes"):
        create["notes"] = task["notes"]
    for key in ("priority", "tags"):  # only there if the provider held them
        if snap.get(key):
            create[key] = snap[key]
    due_date = fields.get("due_date", task.get("due_date"))
    if due_date:
        create["due_date"] = due_date
        due_time = fields.get("due_time", task.get("due_time"))
        if due_time:
            create["due_time"] = due_time
    try:
        new_uid = await async_create_external_task(hass, entity_id, create, apply_defaults=False)
    except Exception as err:  # noqa: BLE001 - retried by the hourly watchdog
        _LOGGER.warning("Could not put recurring task '%s' back on %s: %s",
                        task.get("title"), entity_id, err)
        return
    _cancel_recurrence(hass, old_uid)
    _cancel_reminders(hass, old_uid)
    old = dict(store._data.get("overlays", {}).get(old_uid, {}))
    if not new_uid:
        # Created, but the provider never said under which id: the overlay
        # cannot follow, and trying again would add a second copy.
        await store.async_delete_overlay(old_uid)
        _LOGGER.warning("Put recurring task '%s' back on %s, but without its id - "
                        "its recurrence and extras could not follow", task.get("title"), entity_id)
        return
    note_own_change(hass, entity_id, new_uid)
    carry = {k: v for k, v in old.items() if k not in ("completed_at", "recreate")}
    if "sub_items" in carry:
        carry["sub_items"] = [{**sub, "completed": False} for sub in carry["sub_items"]]
    for key in ("due_date", "due_time"):  # kept by the overlay for a provider without them
        if key in carry and key in create:
            carry[key] = create[key]
    if carry:
        await store.async_set_overlay(new_uid, **carry)
    await store.async_delete_overlay(old_uid)  # only once everything is on the new id
    adapter = _get_adapter(hass, entity_id)
    if snap.get("sub_tasks") and adapter:
        try:
            if not await adapter.async_adopt_sub_tasks(old_uid, new_uid):
                for title in snap["sub_tasks"]:
                    await async_add_external_sub_task(hass, entity_id, new_uid, title)
        except Exception as err:  # noqa: BLE001 - the task itself is back
            _LOGGER.warning("Put '%s' back on %s, but not all of its sub-tasks: %s",
                            task.get("title"), entity_id, err)
    reopened = {**task, "id": new_uid, "completed": False, "completed_at": None,
                **{k: create[k] for k in ("due_date", "due_time") if k in create}}
    reopened.pop("_vanished", None)
    hass.bus.async_fire(
        f"{DOMAIN}_task_reopened",
        {**_build_event_data(hass, entry_id, reopened), "reopened_by": "recurrence"},
    )
    _schedule_reminders(hass, entry_id, reopened)
    _LOGGER.info("Recurring task '%s' was deleted on %s while it waited - put back as %s",
                 task.get("title"), entity_id, new_uid)


def _recover_external_recurrence_timers(
    hass: HomeAssistant, entry_id: str, entity_id: str, replace_timers: bool = False,
) -> None:
    """Reschedule reopen timers for completed recurring external tasks.

    Runs once 120s after startup AND hourly from the due checker (external
    watchdog) — tasks that already own a live timer are skipped, so repeat
    invocations only pick up what the startup shot missed (e.g. a provider
    that loaded late). *replace_timers*: re-arm those too - the list has
    started reopening on completion, which their timers know nothing of.
    """
    if _external_owns_recurrence(hass, entity_id):
        return
    store = hass.data.get(DOMAIN, {}).get(entry_id)
    if not isinstance(store, ExternalTaskOverlayStore):
        return
    try:
        from .provider_adapters import _get_external_todo_items
        from .websocket_api import _merge_tasks_with_overlays
        items = _get_external_todo_items(hass, entity_id, include_sub_tasks=True)
        merged = _merge_tasks_with_overlays(items, store)
    except Exception as err:  # noqa: BLE001
        _LOGGER.debug("Could not recover external recurrence for %s: %s", entity_id, err)
        return
    timers = hass.data.get(DATA_RECURRENCE_TIMERS, {})
    # Deleted at the provider while waiting (#88): still due to reopen - and
    # be put back - like any other.
    for task in merged + _vanished_external_tasks(hass, entity_id, store, items):
        if not task.get("completed") or not task.get("recurrence_enabled"):
            continue
        if not task.get("completed_at"):
            continue
        try:
            datetime.fromisoformat(task["completed_at"])
        except (ValueError, TypeError):
            continue
        completed_at = _parse_completed_at(task)
        delay = _compute_reopen_delay(task, completed_at)
        if delay is None:
            continue
        # A list that reopens on completion keeps nothing waiting past the grace.
        quick = _on_completion_reopen(hass, entry_id, completed_at)
        if quick is not None:
            delay = min(delay, (quick - datetime.now(timezone.utc)).total_seconds())
        if task["id"] in timers and not replace_timers:
            # A live timer owns this task (hourly watchdog re-entry) — unless
            # it missed its wall-clock target, see _watchdog_recurring_reopen.
            if delay > -TIMER_STALE_GRACE.total_seconds():
                continue
            _LOGGER.warning(
                "Watchdog: reopen timer for external task '%s' missed its target — reopening",
                task.get("title", task["id"]),
            )
            _cancel_recurrence(hass, task["id"])
        task["_entity_id"] = entity_id
        if delay <= 0:
            _cancel_recurrence(hass, task["id"])
            hass.async_create_task(_async_reopen_task(hass, entry_id, task["id"]))
        else:
            _schedule_recurrence(
                hass, entry_id, task, completed_at=completed_at,
                precomputed_target=datetime.now(timezone.utc) + timedelta(seconds=delay),
            )


# ---------------------------------------------------------------------------
#  Services
# ---------------------------------------------------------------------------

def _entry_for_name(hass: HomeAssistant, list_name: str):
    """The config entry whose list is called *list_name*, native or linked.

    A native list wins a name it shares with a linked one. That is how the
    name has always resolved, and one name must not mean two different lists
    depending on which service happens to read it.
    """
    matches = [
        entry for entry in hass.config_entries.async_entries(DOMAIN)
        if not is_plan(entry)
        and (entry.data.get("name", entry.title) or "").lower() == list_name.lower()
    ]
    stores = hass.data.get(DOMAIN, {})
    for entry in matches:
        if isinstance(stores.get(entry.entry_id), HomeTasksStore):
            return entry
    return matches[0] if matches else None


def _resolve_target(hass: HomeAssistant, data: dict) -> tuple[str, str, object]:
    """Resolve a service call's list to work on.

    Returns ``(kind, ident, store)`` where kind is "native" (ident is the
    config entry id, store is the HomeTasksStore) or "external" (ident is the
    todo entity id, store is its overlay store).

    Linked lists used to fall through here and be reported as missing, so an
    automation could tag a task the card could tag (issue #63).
    """
    from .overlay_store import ExternalTaskOverlayStore

    stores = hass.data.get(DOMAIN, {})

    given = [key for key in ("list_name", "entry_id", "entity_id") if data.get(key)]
    if len(given) > 1:
        # Silently letting one win means an automation that still carries an
        # old entity_id keeps writing to the old list while reading as if it
        # targets the new one.
        raise vol.Invalid(
            "Provide exactly one of list_name, entry_id or entity_id (got: "
            + ", ".join(given) + ")"
        )

    entity_id = data.get("entity_id")
    if entity_id:
        for store in stores.values():
            if isinstance(store, ExternalTaskOverlayStore) and store.entity_id == entity_id:
                return "external", entity_id, store
        raise vol.Invalid(
            f"{entity_id} is not a linked list — add it under Settings → Devices & "
            f"services → Home Tasks first"
        )

    entry_id = data.get("entry_id")
    if entry_id:
        store = stores.get(entry_id)
        if isinstance(store, HomeTasksStore):
            return "native", entry_id, store
        if isinstance(store, ExternalTaskOverlayStore):
            return "external", store.entity_id, store
        raise vol.Invalid(f"No list found with entry_id: {entry_id}")

    list_name = data.get("list_name")
    if list_name:
        entry = _entry_for_name(hass, list_name)
        store = stores.get(entry.entry_id) if entry else None
        if isinstance(store, HomeTasksStore):
            return "native", entry.entry_id, store
        if isinstance(store, ExternalTaskOverlayStore):
            return "external", store.entity_id, store
        raise vol.Invalid(f"No list found with name: {list_name}")

    raise vol.Invalid("Either entry_id, list_name or entity_id must be provided")


def _resolve_targets(hass: HomeAssistant, data: dict) -> list[tuple[str, str, object]]:
    """As _resolve_target, for a call that may name several lists.

    The one key the call gives (list_name, entry_id or entity_id) may hold a
    list; each name resolves as it would alone, and a list named twice is
    read once.
    """
    given = [key for key in ("list_name", "entry_id", "entity_id") if data.get(key)]
    if len(given) != 1 or not isinstance(data[given[0]], list):
        return [_resolve_target(hass, data)]
    key = given[0]
    targets: list[tuple[str, str, object]] = []
    for value in data[key]:
        target = _resolve_target(hass, {key: value})
        if not any(target[2] is known[2] for known in targets):
            targets.append(target)
    return targets


async def _resolve_external_task(hass: HomeAssistant, entity_id: str, data: dict) -> dict:
    """Find a task on a linked list by task_id or task_title."""
    tasks = await _external_tasks(hass, entity_id)
    task_id = data.get("task_id")
    if task_id:
        for task in tasks:
            if str(task.get("id")) == str(task_id):
                return task
        raise ValueError(f"No task found with id: {task_id}")

    task_title = data.get("task_title")
    if task_title:
        matches = [t for t in tasks if (t.get("title") or "").lower() == task_title.lower()]
        if not matches:
            raise ValueError(f"No task found with title: {task_title}")
        incomplete = [t for t in matches if not t.get("completed")]
        return incomplete[0] if incomplete else matches[0]

    raise ValueError("Either task_id or task_title must be provided")


async def _external_tasks(hass: HomeAssistant, entity_id: str) -> list[dict]:
    """The merged view of a linked list, the same one the card reads."""
    from .websocket_api import _async_get_external_tasks

    tasks, _overlay = await _async_get_external_tasks(hass, entity_id)
    return tasks


def _resolve_store(hass: HomeAssistant, data: dict) -> tuple[str, HomeTasksStore]:
    """Find the store by entry_id or list_name."""
    entry_id = data.get("entry_id")
    list_name = data.get("list_name")

    if entry_id:
        store = hass.data.get(DOMAIN, {}).get(entry_id)
        if store is None or not isinstance(store, HomeTasksStore):
            raise vol.Invalid(f"No list found with entry_id: {entry_id}")
        return entry_id, store

    if list_name:
        entry = _entry_for_name(hass, list_name)
        store = hass.data.get(DOMAIN, {}).get(entry.entry_id) if entry else None
        if isinstance(store, HomeTasksStore):
            return entry.entry_id, store
        if entry is not None:
            raise vol.Invalid(
                f"{list_name} is a linked external list; this field needs a native one"
            )
        raise vol.Invalid(f"No list found with name: {list_name}")

    raise vol.Invalid("Either entry_id or list_name must be provided")


def _parse_service_reminders(value) -> list[int]:
    """Service input for reminders: a list of ints or a comma-separated string
    of minute offsets before the due moment (0 = at due time)."""
    if isinstance(value, list):
        return [int(v) for v in value]
    return [int(part.strip()) for part in str(value).split(",") if part.strip()]


def _validate_service_reminders(value) -> list[int]:
    """Schema-time validator for the reminders service field.

    Parses and range-checks at validation time so bad input ("5m", negative
    offsets, too many entries) surfaces as a proper service validation error
    naming the field, not as a raw ValueError traceback from deep in the
    store.
    """
    try:
        parsed = _parse_service_reminders(value)
    except (ValueError, TypeError):
        raise vol.Invalid(
            'reminders must be integer minute offsets before the due moment, '
            'e.g. "60, 0" (0 = at due time)'
        ) from None
    try:
        return validate_reminders(parsed)
    except ValueError as err:
        raise vol.Invalid(str(err)) from None


def _parse_service_tags(value: str) -> list[str]:
    """Service input for tags: a comma-separated string."""
    return [t.strip() for t in value.split(",") if t.strip()]


def _resolve_task(store: HomeTasksStore, data: dict) -> dict:
    """Find a task by task_id or task_title."""
    task_id = data.get("task_id")
    task_title = data.get("task_title")

    if task_id:
        return store.get_task(task_id)

    if task_title:
        matches = [t for t in store.tasks if t["title"].lower() == task_title.lower()]
        if not matches:
            raise ValueError(f"No task found with title: {task_title}")
        incomplete = [t for t in matches if not t.get("completed")]
        return incomplete[0] if incomplete else matches[0]

    raise ValueError("Either task_id or task_title must be provided")


def _resolve_sub_task(task: dict, data: dict, completed: bool | None = None) -> dict:
    """Find a task's sub-task by sub_task_id or sub_task_title (issue #70).

    Two sub-tasks may share a title; when the call sets *completed*, the one
    not already in that state wins, so "check off 'milk'" twice ticks both.
    """
    subs = task.get("sub_items") or []
    sub_id = data.get("sub_task_id")
    if sub_id:
        for sub in subs:
            if str(sub.get("id")) == str(sub_id):
                return sub
        raise ServiceValidationError(f"No sub-task found with id: {sub_id}")
    sub_title = data.get("sub_task_title")
    if sub_title:
        matches = [s for s in subs if (s.get("title") or "").lower() == sub_title.lower()]
        if not matches:
            raise ServiceValidationError(
                f"{task.get('title')!r} has no sub-task with title: {sub_title}"
            )
        if completed is not None:
            pending = [s for s in matches if bool(s.get("completed")) != completed]
            if pending:
                return pending[0]
        return matches[0]
    raise ServiceValidationError("Either sub_task_id or sub_task_title must be provided")


async def _resolve_actor(hass: HomeAssistant, call: ServiceCall) -> str | None:
    """Resolve the actor name from a service call context (user or automation)."""
    return await actor_name(hass, call.context)


async def actor_name(hass: HomeAssistant, context) -> str | None:
    """The name of the user behind a context, for a task's history; None for
    an automation, or when the user cannot be looked up."""
    user_id = context.user_id if context else None
    if not user_id:
        return None
    try:
        user = await hass.auth.async_get_user(user_id)
        return user.name if user else None
    except Exception:  # noqa: BLE001
        return None


async def _update_external(
    hass: HomeAssistant, entity_id: str, data: dict, fields: dict, task: dict | None = None,
    actor: str | None = None, actor_user_id: str | None = None,
) -> str:
    """Apply service fields to a task on a linked list; the task's uid afterwards.

    Routes through the same code the card uses, so the provider takes what it
    can and the overlay keeps the rest — and the completion events and
    recurrence handling come along with it.

    Pass *task* when the caller already has it: resolving it again means
    reading the whole list off the provider once more, which on a bulk
    operation is one round trip per task.

    A provider that makes a new item of a renamed one (Bring!) gives the task
    a new uid: what the caller does with it next belongs there.
    """
    from .websocket_api import async_update_external_task

    if task is None:
        task = await _resolve_external_task(hass, entity_id, data)
    _unsynced, uid = await async_update_external_task(
        hass, entity_id, task["id"], fields, actor=actor, actor_user_id=actor_user_id
    )
    return uid


def _service_task_fields(
    hass: HomeAssistant, kind: str, ident: str, store, data: dict, task: dict | None,
) -> dict:
    """The recurrence and section fields a service call names, as task fields.

    Checked before anything is written, so a bad combination fails the call
    instead of leaving a half-updated task.
    """
    if data.get("image_url") and data.get("generate_image"):
        raise ServiceValidationError("Use either image_url or generate_image, not both")
    try:
        fields = recurrence_fields(
            data, task, native=kind == "native",
            provider_syncs=kind == "external" and _external_owns_recurrence(hass, ident),
        )
        if "section" in data:
            fields["section_id"] = resolve_section(store.sections, data["section"])
    except ValueError as err:
        raise ServiceValidationError(str(err)) from err
    return fields


async def _async_service_image(
    hass: HomeAssistant, kind: str, ident: str, store, task_id: str, data: dict, *, force: bool,
) -> None:
    """Set, clear or draw the picture a service call asks for."""
    from .websocket_api import async_generate_service_image, async_set_task_image

    try:
        if "image_url" in data:
            await async_set_task_image(hass, store, task_id, data["image_url"])
        if data.get("generate_image"):
            await async_generate_service_image(
                hass, task_id, force=force,
                entry_id=ident if kind == "native" else None,
                todo_entity_id=ident if kind == "external" else None,
            )
    except Exception as err:
        # The task itself is saved by now; say so, so a retry doesn't
        # create it twice.
        raise HomeAssistantError(f"The task was saved, but its picture was not: {err}") from err


async def _async_service_position(
    hass: HomeAssistant, kind: str, ident: str, store, task_id: str, position: str | None,
) -> None:
    """Move the task to the top or bottom of the list's manual order."""
    if not position:
        return
    if kind == "native":
        ids = [t["id"] for t in sorted(store.tasks, key=lambda t: t.get("sort_order", 0))]
    else:
        tasks = sorted(await _external_tasks(hass, ident), key=lambda t: t.get("sort_order", 0))
        ids = [t["id"] for t in tasks]
    others = [i for i in ids if i != task_id]
    order = [task_id, *others] if position == "top" else [*others, task_id]
    if order == ids:
        return
    if kind == "native":
        await store.async_reorder_tasks(order)
    else:
        from .websocket_api import async_reorder_external_tasks

        await async_reorder_external_tasks(hass, ident, order)


def _parse_service_persons(value) -> list[str]:
    """assigned_persons from a service call: a list, or comma-separated ids."""
    if isinstance(value, list):
        return [str(v).strip() for v in value if str(v).strip()]
    return [v.strip() for v in str(value or "").split(",") if v.strip()]


def _async_register_services(hass: HomeAssistant) -> None:
    """Register integration services (once globally)."""
    if hass.services.has_service(DOMAIN, "add_task"):
        return

    async def _async_add_task(call: ServiceCall, data: dict) -> tuple[str, str, str | None]:
        """Create a task from service fields.

        Returns ``(kind, list ident, task id)`` — the id is None when a
        linked list did not report one.
        """
        kind, ident, store = _resolve_target(hass, call.data)
        actor = await _resolve_actor(hass, call)
        extra = _service_task_fields(hass, kind, ident, store, data, None)
        if kind == "external":
            from .websocket_api import (
                async_add_external_sub_task,
                async_create_external_task,
                async_update_external_task,
            )

            fields = {"title": data["title"]}
            for key in ("assigned_person", "due_date", "due_time", "notes", "priority"):
                if key in data:
                    fields[key] = data[key]
            if "reminders" in data:
                fields["reminders"] = data["reminders"]
            if "tags" in data:
                fields["tags"] = _parse_service_tags(data["tags"])
            if "assigned_persons" in data:
                fields["assigned_persons"] = _parse_service_persons(data["assigned_persons"])
            # Checked before anything is created: the provider gets the task
            # first and the sub-tasks one by one after it, so a bad title
            # found halfway would leave a half-built task behind.
            try:
                sub_titles = [
                    validate_text(t, MAX_TITLE_LENGTH, "Sub-task title")
                    for t in data.get("sub_tasks") or []
                ]
            except ValueError as err:
                raise ServiceValidationError(str(err)) from err
            new_uid = await async_create_external_task(
                hass, ident, fields, user_id=call.context.user_id if call.context else None,
            )
            wants_more = sub_titles or extra or "image_url" in data or data.get("generate_image")
            if wants_more and not new_uid:
                raise HomeAssistantError(
                    f"{ident} created the task but did not report its id; "
                    "its sub-tasks, recurrence, section and picture were not set"
                )
            for done, title in enumerate(sub_titles):
                try:
                    await async_add_external_sub_task(hass, ident, new_uid, title)
                except Exception as err:
                    # The provider can still fail (network, quota): say what
                    # exists, so a retry doesn't create the task twice.
                    raise HomeAssistantError(
                        f"Created {data['title']!r} on {ident}, but only {done} of "
                        f"{len(sub_titles)} sub-tasks: {err}"
                    ) from err
            # The same routes the card takes once the task exists: recurrence
            # through the provider where it can carry it, the section (ours
            # alone) straight into the overlay.
            section = {"section_id": extra.pop("section_id")} if "section_id" in extra else None
            if extra:
                await async_update_external_task(hass, ident, new_uid, extra, actor=actor)
            if section:
                await store.async_set_overlay(new_uid, **section)
            await _async_service_position(hass, kind, ident, store, new_uid, data.get("position"))
            await _async_service_image(hass, kind, ident, store, new_uid, data, force=False)
            return kind, ident, new_uid
        # Everything goes in at creation (one task_created event, one
        # 'created' history entry, no intermediate bare state); the store
        # fires task_assigned itself for tasks born with an assignee, so the
        # old follow-up-update workaround is no longer needed — and no longer
        # correct, since the list default assignee is applied at creation.
        task = await store.async_add_task(
            data["title"],
            actor=actor,
            current_person=person_of_user(hass, call.context.user_id if call.context else None),
            assigned_person=data.get("assigned_person"),
            due_date=data.get("due_date"),
            due_time=data.get("due_time"),
            reminders=data.get("reminders"),
            notes=data.get("notes"),
            priority=data.get("priority"),
            # Comma parsing stays service-side, but the tags themselves go in
            # at creation: as a follow-up update they arrived after
            # task_created had already fired with the list's default tags, and
            # left an "updated tags" entry in the history of a brand-new task.
            tags=_parse_service_tags(data["tags"]) if "tags" in data else None,
            sub_tasks=data.get("sub_tasks"),
            section_id=extra.pop("section_id", None),
            recurrence=extra,
            assigned_persons=(
                _parse_service_persons(data["assigned_persons"]) if "assigned_persons" in data else None
            ),
        )
        await _async_service_position(hass, kind, ident, store, task["id"], data.get("position"))
        await _async_service_image(hass, kind, ident, store, task["id"], data, force=False)
        return kind, ident, task["id"]

    def _list_label(kind: str, ident: str) -> str:
        """The name a list goes by: the entry's for a native list, the todo
        entity's for a linked one."""
        if kind == "native":
            entry = hass.config_entries.async_get_entry(ident)
            return (entry.data.get("name") or entry.title) if entry else ident
        state = hass.states.get(ident)
        return state.name if state else ident

    async def async_handle_add_task(call: ServiceCall) -> ServiceResponse:
        """Create a task; with response_variable, say which one it became,
        so a script can go on working with it (plan it, add to it)."""
        kind, ident, task_id = await _async_add_task(call, call.data)
        if not call.return_response:
            return None
        return {"task_id": task_id, "list_name": _list_label(kind, ident)}

    async def async_handle_add_task_from_text(call: ServiceCall) -> ServiceResponse:
        """A spoken sentence → a task with the fields it names (issue #18)."""
        from .task_text_parser import describe_task, parse_task_text, supported_language

        language = call.data.get("language") or hass.config.language
        persons = [
            (state.entity_id, state.attributes.get("friendly_name") or state.name)
            for state in hass.states.async_all("person")
        ]
        now = dt_util.now()
        try:
            parsed = parse_task_text(call.data["text"], language, persons, now)
        except ValueError as err:
            raise ServiceValidationError(f"Could not read a task from {call.data['text']!r}: {err}") from err

        data: dict = {"title": parsed.title}
        if parsed.person:
            data["assigned_person"] = parsed.person
        if parsed.priority:
            data["priority"] = parsed.priority
        if parsed.due_date:
            data["due_date"] = parsed.due_date.isoformat()
        if parsed.due_time:
            data["due_time"] = parsed.due_time
        kind, ident, task_id = await _async_add_task(call, data)

        return {
            "task_id": task_id,
            "list_name": _list_label(kind, ident),
            "title": parsed.title,
            "assigned_person": parsed.person,
            "person_name": parsed.person_name,
            "priority": parsed.priority,
            "due_date": data.get("due_date"),
            "due_time": parsed.due_time,
            "language": supported_language(language),
            "details": describe_task(parsed, language, now.date()),
        }

    async def async_handle_get_tasks(call: ServiceCall) -> ServiceResponse:
        """A list's tasks with every Home Tasks field (issue #67).

        todo.get_items is bound to HA's TodoItem (no assignee, no tags); this
        is the same read with them, for automations and template sensors.

        Several lists in one call come back as one run of tasks, list after
        list in the order they were named, each task saying which list it is
        from - one read for an overview across lists.
        """
        targets = _resolve_targets(hass, call.data)
        stores = hass.data.get(DOMAIN, {})

        status = call.data.get("status", "open")
        person = call.data.get("assigned_person")
        tag = (call.data.get("tag") or "").strip().lower()
        due = call.data.get("due")
        today = dt_util.now().date().isoformat()

        def wanted(task: dict) -> bool:
            done = bool(task.get("completed"))
            if (status == "open" and done) or (status == "completed" and not done):
                return False
            if person and person not in task_assignees(task):
                return False
            if tag and tag not in (t.lower() for t in task.get("tags") or []):
                return False
            if due:
                d = task.get("due_date")
                if not d:
                    return False
                if due == "today" and d != today:
                    return False
                if due == "overdue" and d >= today:
                    return False
                if due == "today_or_overdue" and d > today:
                    return False
            return True

        def last_changed(task: dict) -> str | None:
            """When the task's history last recorded something (its creation,
            a field change, a completion); sub-task edits leave no entry."""
            history = task.get("history") or []
            return history[-1].get("ts") if history else None

        lists: list[dict] = []
        found: list[dict] = []
        for kind, ident, store in targets:
            list_name = _list_label(kind, ident)
            entry_id = next((eid for eid, s in stores.items() if s is store), None)
            info = {
                "list_name": list_name,
                "entry_id": entry_id,
                "tag_catalog": store.get_defaults()["tag_catalog"],
            }
            lists.append(info)
            try:
                tasks = store.tasks if kind == "native" else await _external_tasks(hass, ident)
            except Exception as err:  # noqa: BLE001
                if len(targets) == 1:
                    raise
                # One linked list whose provider is away (or gone) must not
                # cost the overview of all the others: say so and go on.
                info["error"] = str(err) or type(err).__name__
                continue
            found.extend(
                {
                    "id": t["id"],
                    "list_name": list_name,
                    "entry_id": entry_id,
                    "last_changed": last_changed(t),
                    "title": t.get("title", ""),
                    "completed": bool(t.get("completed")),
                    "completed_at": t.get("completed_at"),
                    "due_date": t.get("due_date"),
                    "due_time": t.get("due_time"),
                    "assigned_person": t.get("assigned_person"),
                    "assigned_persons": task_assignees(t),
                    "tags": list(t.get("tags") or []),
                    "priority": t.get("priority"),
                    "notes": t.get("notes") or "",
                    "section_id": t.get("section_id"),
                    "sub_items": [
                        {
                            "id": sub.get("id"),
                            "title": sub.get("title", ""),
                            "completed": bool(sub.get("completed")),
                        }
                        for sub in t.get("sub_items") or []
                    ],
                    "recurrence_enabled": bool(t.get("recurrence_enabled")),
                }
                # The card's order. On a linked list that is the overlay's
                # sort_order where the provider can't reorder (shopping_list
                # and other generic lists).
                for t in sorted(tasks, key=lambda t: t.get("sort_order", 0)) if wanted(t)
            )

        result: dict = {"lists": lists, "tasks": found}
        if len(lists) == 1:
            # What a call for one list has always returned.
            result["list_name"] = lists[0]["list_name"]
            result["tag_catalog"] = lists[0]["tag_catalog"]
        return result

    async def async_handle_update_task(call: ServiceCall) -> None:
        """Update fields of an existing task (issue #42) — find it by task_id
        or task_title, then apply whatever fields the call provides."""
        kind, ident, store = _resolve_target(hass, call.data)
        actor = await _resolve_actor(hass, call)
        kwargs: dict = {}
        for key in ("title", "due_date", "due_time", "notes", "assigned_person", "priority"):
            if key in call.data:
                kwargs[key] = call.data[key]
        # An empty due date clears it, and the time with it. A native list's
        # store reads "" that way itself; a provider only understands None
        # and would be sent the empty string as a date.
        for key in ("due_date", "due_time"):
            if isinstance(kwargs.get(key), str) and not kwargs[key].strip():
                kwargs[key] = None
        if "due_date" in kwargs and kwargs["due_date"] is None:
            kwargs["due_time"] = None
        if "tags" in call.data:
            kwargs["tags"] = _parse_service_tags(call.data["tags"])
        if "reminders" in call.data:
            kwargs["reminders"] = call.data["reminders"]
        if "assigned_persons" in call.data:
            kwargs["assigned_persons"] = _parse_service_persons(call.data["assigned_persons"])
        if kind == "external":
            task = await _resolve_external_task(hass, ident, call.data)
            kwargs.update(_service_task_fields(hass, kind, ident, store, call.data, task))
            # Sections are ours alone: the overlay, as the card sets them.
            section = {"section_id": kwargs.pop("section_id")} if "section_id" in kwargs else None
            task_id = task["id"]
            if kwargs:
                # A rename can give the task a new uid (Bring!): the rest goes there.
                task_id = await _update_external(hass, ident, call.data, kwargs, task=task, actor=actor)
            if section:
                await store.async_set_overlay(task_id, **section)
        else:
            task = _resolve_task(store, call.data)
            task_id = task["id"]
            kwargs.update(_service_task_fields(hass, kind, ident, store, call.data, task))
            if kwargs:
                await store.async_update_task(task_id, actor=actor, **kwargs)
        await _async_service_position(hass, kind, ident, store, task_id, call.data.get("position"))
        await _async_service_image(hass, kind, ident, store, task_id, call.data, force=True)

    async def _resolve_any_task(call: ServiceCall) -> tuple[str, str, object, dict]:
        """The list and the task a call names, native or linked.

        A task that isn't there is a mistake in the call, reported like a
        sub-task that isn't there — not as an unexpected error.
        """
        kind, ident, store = _resolve_target(hass, call.data)
        try:
            if kind == "external":
                return kind, ident, store, await _resolve_external_task(hass, ident, call.data)
            return kind, ident, store, _resolve_task(store, call.data)
        except ValueError as err:
            raise ServiceValidationError(str(err)) from err

    async def async_handle_add_sub_task(call: ServiceCall) -> ServiceResponse:
        """Add a sub-task to a task (issue #70) - the card's "+ sub-task"."""
        from .websocket_api import async_add_external_sub_task

        kind, ident, store, task = await _resolve_any_task(call)
        if kind == "external":
            sub = await async_add_external_sub_task(hass, ident, task["id"], call.data["title"])
        else:
            sub = await store.async_add_sub_task(task["id"], call.data["title"])
        return {"task_id": task["id"], "sub_task_id": sub.get("id")}

    async def async_handle_update_sub_task(call: ServiceCall) -> None:
        """Rename a sub-task or check it off (issue #70)."""
        from .websocket_api import async_update_external_sub_task

        fields = {key: call.data[key] for key in ("title", "completed") if key in call.data}
        if not fields:
            # Returning quietly would let a call with a wrong task or a
            # template that rendered empty look like it worked.
            raise ServiceValidationError("update_sub_task needs title and/or completed")
        kind, ident, store, task = await _resolve_any_task(call)
        sub = _resolve_sub_task(task, call.data, fields.get("completed"))
        if kind == "external":
            await async_update_external_sub_task(hass, ident, task["id"], sub["id"], **fields)
        else:
            await store.async_update_sub_task(task["id"], sub["id"], **fields)

    async def async_handle_remove_sub_task(call: ServiceCall) -> None:
        """Delete a sub-task (issue #70)."""
        from .websocket_api import async_delete_external_sub_task

        kind, ident, store, task = await _resolve_any_task(call)
        sub = _resolve_sub_task(task, call.data)
        if kind == "external":
            await async_delete_external_sub_task(hass, ident, task["id"], sub["id"])
        else:
            await store.async_delete_sub_task(task["id"], sub["id"])

    async def async_handle_move_task(call: ServiceCall) -> None:
        """Move a task to another list — parity with the card's Move button.

        Source: a native list (list_name/entry_id + task_title/task_id) or a
        linked external todo entity (source_entity_id + task_id). Target:
        exactly one of target_list_name / target_entry_id (native) or
        target_entity_id (linked external). Routes through the same shared
        cross-move implementation as the card, incl. the full-target safety
        net; errors surface as clean service validation messages.
        """
        src_entity = call.data.get("source_entity_id")
        if src_entity:
            task_id = call.data.get("task_id")
            if not task_id:
                # By title, like every other service and like a native source.
                if not call.data.get("task_title"):
                    raise ServiceValidationError(
                        "task_id or task_title is required when source_entity_id is used"
                    )
                try:
                    task_id = (await _resolve_external_task(hass, src_entity, call.data))["id"]
                except ValueError as err:
                    raise ServiceValidationError(str(err)) from err
            src_list_id = None
        else:
            src_list_id, store = _resolve_store(hass, call.data)
            task_id = _resolve_task(store, call.data)["id"]
        tgt_entity = call.data.get("target_entity_id")
        tgt_entry = call.data.get("target_entry_id")
        tgt_name = call.data.get("target_list_name")
        if sum(1 for x in (tgt_entity, tgt_entry, tgt_name) if x) != 1:
            raise ServiceValidationError(
                "Provide exactly one of target_list_name, target_entry_id "
                "or target_entity_id"
            )
        tgt_list_id = None
        if not tgt_entity:
            tgt_list_id, _ = _resolve_store(
                hass, {"entry_id": tgt_entry, "list_name": tgt_name}
            )
        try:
            await async_move_task_any(
                hass,
                task_id=task_id,
                src_list_id=src_list_id,
                src_entity_id=src_entity,
                tgt_list_id=tgt_list_id,
                tgt_entity_id=tgt_entity,
                section=call.data.get("section", SAME_SECTION),
            )
        except ValueError as err:
            raise ServiceValidationError(str(err)) from err

    async def async_handle_complete_task(call: ServiceCall) -> None:
        kind, ident, store = _resolve_target(hass, call.data)
        actor = await _resolve_actor(hass, call)
        tag = call.data.get("tag")

        if kind == "external":
            if tag:
                wanted = tag.strip().lower()
                for task in await _external_tasks(hass, ident):
                    if task.get("completed"):
                        continue
                    if wanted in (t.lower() for t in task.get("tags", [])):
                        await _update_external(
                            hass, ident, {}, {"completed": True}, task=task,
                            actor=actor, actor_user_id=call.context.user_id,
                        )
                return
            task = await _resolve_external_task(hass, ident, call.data)
            if not task.get("completed"):
                await _update_external(
                    hass, ident, {}, {"completed": True}, task=task,
                    actor=actor, actor_user_id=call.context.user_id,
                )
            return

        if tag:
            tag = tag.strip().lower()
            for task in store.tasks:
                if (
                    not task.get("completed")
                    and tag in (t.lower() for t in task.get("tags", []))
                ):
                    await store.async_update_task(
                        task["id"], actor=actor, actor_user_id=call.context.user_id, completed=True
                    )
        else:
            task = _resolve_task(store, call.data)
            if not task.get("completed"):
                await store.async_update_task(
                    task["id"], actor=actor, actor_user_id=call.context.user_id, completed=True
                )

    async def async_handle_assign_task(call: ServiceCall) -> None:
        kind, ident, store = _resolve_target(hass, call.data)
        actor = await _resolve_actor(hass, call)
        if kind == "external":
            await _update_external(
                hass, ident, call.data, {"assigned_person": call.data["person"]}
            )
            return
        task = _resolve_task(store, call.data)
        await store.async_update_task(task["id"], actor=actor, assigned_person=call.data["person"])

    async def async_handle_reopen_task(call: ServiceCall) -> None:
        kind, ident, store = _resolve_target(hass, call.data)
        actor = await _resolve_actor(hass, call)
        task_id = call.data.get("task_id")
        task_title = call.data.get("task_title")
        assigned_person = call.data.get("assigned_person")
        tag = call.data.get("tag")
        tags_raw = call.data.get("tags")

        # Build the required tag set.  `tags` (comma-separated, AND-logic) takes
        # precedence over the legacy `tag` (single value).  Both remain supported
        # for backwards compatibility.
        if tags_raw:
            required_tags = {t.strip().lower() for t in tags_raw.split(",") if t.strip()}
        elif tag:
            required_tags = {tag.strip().lower()}
        else:
            required_tags = set()

        if kind == "external":
            if task_id or task_title:
                one_task = await _resolve_external_task(hass, ident, call.data)
                candidates = [one_task] if one_task.get("completed") else []
            elif assigned_person or required_tags:
                candidates = [
                    t for t in await _external_tasks(hass, ident)
                    if t.get("completed")
                    and (not assigned_person or t.get("assigned_person") == assigned_person)
                    and (not required_tags
                         or required_tags.issubset({x.lower() for x in t.get("tags", [])}))
                ]
            else:
                raise vol.Invalid(
                    "Either task_id, task_title, assigned_person, tag, or tags must be provided"
                )
            for task in candidates:
                await _update_external(hass, ident, {}, {"completed": False}, task=task)
            return

        if task_id or task_title:
            # Reopen a single task
            task = _resolve_task(store, call.data)
            if task.get("completed"):
                await store.async_reopen_task(task["id"], actor=actor)
        elif assigned_person or required_tags:
            # Reopen completed tasks matching person and/or tag(s).
            # When multiple tags are given, ALL must be present on the task (AND).
            for task in store.tasks:
                if not task.get("completed"):
                    continue
                if assigned_person and task.get("assigned_person") != assigned_person:
                    continue
                if required_tags:
                    task_tags = {t.lower() for t in task.get("tags", [])}
                    if not required_tags.issubset(task_tags):
                        continue
                await store.async_reopen_task(task["id"], actor=actor)
        else:
            raise vol.Invalid(
                "Either task_id, task_title, assigned_person, tag, or tags must be provided"
            )

    # Shared by add_task and update_task: what the card's task editor sets
    # beyond the basics.  service_fields.recurrence_fields checks how the
    # recurrence fields go together.
    task_extras = {
        vol.Optional("section"): vol.Any(None, cv.string),
        vol.Optional("image_url"): vol.Any(
            None, vol.All(cv.string, vol.Length(max=MAX_IMAGE_URL_LENGTH))
        ),
        vol.Optional("generate_image"): cv.boolean,
        vol.Optional("position"): vol.In(("top", "bottom")),
        vol.Optional("recurrence_enabled"): cv.boolean,
        vol.Optional("recurrence_value"): vol.All(
            vol.Coerce(int), vol.Range(min=1, max=MAX_RECURRENCE_VALUE)
        ),
        vol.Optional("recurrence_unit"): vol.In(VALID_RECURRENCE_UNITS),
        vol.Optional("recurrence_weekdays"): vol.All(cv.ensure_list_csv, vol.Length(max=7)),
        vol.Optional("recurrence_day_of_month"): vol.Any(
            None, "last", vol.All(vol.Coerce(int), vol.Range(min=1, max=31))
        ),
        vol.Optional("recurrence_nth_week"): vol.Any(
            None, "last", vol.All(vol.Coerce(int), vol.Range(min=1, max=4))
        ),
        vol.Optional("recurrence_anniversary"): vol.Any(
            None, "", vol.Match(r"^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$")
        ),
        vol.Optional("recurrence_anchor"): vol.In(VALID_RECURRENCE_ANCHORS),
        vol.Optional("recurrence_start_date"): vol.Any(None, cv.date),
        # A time selector sends HH:MM:SS; the task keeps HH:MM.
        vol.Optional("recurrence_time"): vol.Any(
            None, vol.All(cv.string, vol.Match(r"^\d{2}:\d{2}(:\d{2})?$"), lambda v: v[:5])
        ),
        vol.Optional("recurrence_end_date"): vol.Any(None, cv.date),
        vol.Optional("recurrence_max_count"): vol.Any(
            None, vol.All(vol.Coerce(int), vol.Range(min=1))
        ),
        vol.Optional("recurrence_reopen_lead"): vol.All(
            vol.Coerce(int), vol.Range(min=0, max=MAX_REOPEN_LEAD_MINUTES)
        ),
    }
    hass.services.async_register(
        DOMAIN, "add_task", async_handle_add_task,
        schema=vol.Schema({
            vol.Optional("entry_id"): cv.string,
            vol.Optional("list_name"): cv.string,
            vol.Optional("entity_id"): cv.string,
            vol.Required("title"): cv.string,
            vol.Optional("assigned_person"): cv.string,
            vol.Optional("assigned_persons"): vol.Any(cv.string, [cv.string]),
            vol.Optional("due_date"): cv.string,
            vol.Optional("due_time"): cv.string,
            vol.Optional("notes"): cv.string,
            vol.Optional("priority"): vol.Any(vol.All(vol.Coerce(int), vol.In(list(PRIORITY_LEVELS))), None),
            vol.Optional("tags"): cv.string,
            vol.Optional("reminders"): _validate_service_reminders,
            vol.Optional("sub_tasks"): vol.All(
                cv.ensure_list, [cv.string], vol.Length(max=MAX_SUB_TASKS_PER_TASK)
            ),
            **task_extras,
        }),
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN, "add_task_from_text", async_handle_add_task_from_text,
        schema=vol.Schema({
            vol.Optional("entry_id"): cv.string,
            vol.Optional("list_name"): cv.string,
            vol.Optional("entity_id"): cv.string,
            vol.Required("text"): vol.All(cv.string, vol.Length(min=1, max=500)),
            vol.Optional("language"): cv.string,
        }),
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN, "get_tasks", async_handle_get_tasks,
        schema=vol.Schema({
            # One list, or several for an overview across lists.
            vol.Optional("entry_id"): vol.Any(cv.string, [cv.string]),
            vol.Optional("list_name"): vol.Any(cv.string, [cv.string]),
            vol.Optional("entity_id"): vol.Any(cv.string, [cv.string]),
            vol.Optional("status", default="open"): vol.In(["open", "completed", "all"]),
            vol.Optional("assigned_person"): cv.string,
            vol.Optional("tag"): cv.string,
            vol.Optional("due"): vol.In(["today", "overdue", "today_or_overdue"]),
        }),
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN, "update_task", async_handle_update_task,
        schema=vol.Schema({
            vol.Optional("entry_id"): cv.string,
            vol.Optional("list_name"): cv.string,
            vol.Optional("entity_id"): cv.string,
            vol.Optional("task_id"): cv.string,
            vol.Optional("task_title"): cv.string,
            vol.Optional("title"): cv.string,
            vol.Optional("due_date"): cv.string,
            vol.Optional("due_time"): cv.string,
            vol.Optional("notes"): cv.string,
            vol.Optional("assigned_person"): cv.string,
            vol.Optional("assigned_persons"): vol.Any(cv.string, [cv.string]),
            vol.Optional("priority"): vol.Any(vol.All(vol.Coerce(int), vol.In(list(PRIORITY_LEVELS))), None),
            vol.Optional("tags"): cv.string,
            vol.Optional("reminders"): _validate_service_reminders,
            **task_extras,
        }),
    )
    sub_task_target = {
        vol.Optional("entry_id"): cv.string,
        vol.Optional("list_name"): cv.string,
        vol.Optional("entity_id"): cv.string,
        vol.Optional("task_id"): cv.string,
        vol.Optional("task_title"): cv.string,
    }
    hass.services.async_register(
        DOMAIN, "add_sub_task", async_handle_add_sub_task,
        schema=vol.Schema({**sub_task_target, vol.Required("title"): cv.string}),
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN, "update_sub_task", async_handle_update_sub_task,
        schema=vol.Schema({
            **sub_task_target,
            vol.Optional("sub_task_id"): cv.string,
            vol.Optional("sub_task_title"): cv.string,
            vol.Optional("title"): cv.string,
            vol.Optional("completed"): cv.boolean,
        }),
    )
    hass.services.async_register(
        DOMAIN, "remove_sub_task", async_handle_remove_sub_task,
        schema=vol.Schema({
            **sub_task_target,
            vol.Optional("sub_task_id"): cv.string,
            vol.Optional("sub_task_title"): cv.string,
        }),
    )
    hass.services.async_register(
        DOMAIN, "move_task", async_handle_move_task,
        schema=vol.Schema({
            vol.Optional("entry_id"): cv.string,
            vol.Optional("list_name"): cv.string,
            vol.Optional("source_entity_id"): cv.string,
            vol.Optional("task_id"): cv.string,
            vol.Optional("task_title"): cv.string,
            vol.Optional("target_list_name"): cv.string,
            vol.Optional("target_entry_id"): cv.string,
            vol.Optional("target_entity_id"): cv.string,
            vol.Optional("section"): vol.Any(None, cv.string),
        }),
    )
    hass.services.async_register(
        DOMAIN, "complete_task", async_handle_complete_task,
        schema=vol.Schema({
            vol.Optional("entry_id"): cv.string,
            vol.Optional("list_name"): cv.string,
            vol.Optional("entity_id"): cv.string,
            vol.Optional("task_id"): cv.string,
            vol.Optional("task_title"): cv.string,
            vol.Optional("tag"): cv.string,
        }),
    )
    hass.services.async_register(
        DOMAIN, "assign_task", async_handle_assign_task,
        schema=vol.Schema({
            vol.Optional("entry_id"): cv.string,
            vol.Optional("list_name"): cv.string,
            vol.Optional("entity_id"): cv.string,
            vol.Optional("task_id"): cv.string,
            vol.Optional("task_title"): cv.string,
            vol.Required("person"): cv.string,
        }),
    )
    hass.services.async_register(
        DOMAIN, "reopen_task", async_handle_reopen_task,
        schema=vol.Schema({
            vol.Optional("entry_id"): cv.string,
            vol.Optional("list_name"): cv.string,
            vol.Optional("entity_id"): cv.string,
            vol.Optional("task_id"): cv.string,
            vol.Optional("task_title"): cv.string,
            vol.Optional("assigned_person"): cv.string,
            vol.Optional("tag"): cv.string,
            vol.Optional("tags"): cv.string,
        }),
    )

    async_register_plan_services(hass)

    _LOGGER.info("Home Tasks services registered")


# ---------------------------------------------------------------------------
#  Config entry lifecycle
# ---------------------------------------------------------------------------

async def async_migrate_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Bring an entry up to the config flow's version."""
    if entry.version > 1:
        return False  # from a newer release
    if entry.minor_version < 2:
        from .device import async_move_areas_to_service  # noqa: WPS433

        async_move_areas_to_service(hass, entry)
        hass.config_entries.async_update_entry(entry, minor_version=2)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up Home Tasks from a config entry."""
    await _async_register_card(hass)
    _async_register_services(hass)

    if is_plan(entry):
        await async_setup_plan_entry(hass, entry)
        await hass.config_entries.async_forward_entry_setups(entry, PLAN_PLATFORMS)
        return True

    if entry.data.get("type") == "external":
        ok = await _async_setup_external_entry(hass, entry)
    else:
        ok = await _async_setup_native_entry(hass, entry)
    # A plan drawing from "all lists" has one more to read now.
    async_dispatcher_send(hass, SIGNAL_LISTS_CHANGED)
    return ok


async def _async_setup_native_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up a native Home Tasks list from a config entry."""
    store = HomeTasksStore(hass, entry.entry_id)
    await store.async_load()
    hass.data.setdefault(DOMAIN, {})[entry.entry_id] = store

    # Wire up callbacks
    store.on_task_completed = lambda task, **who: _on_task_completed(hass, entry.entry_id, task, **who)
    store.on_task_created = lambda task: _on_task_created(hass, entry.entry_id, task)
    store.on_task_deleted = lambda task_id: _on_task_deleted(hass, task_id)

    async def _delete_old_completed(_now=None) -> None:
        await store.async_delete_old_completed_tasks()

    # At start, then hourly; does nothing unless the list's settings ask for it.
    await _delete_old_completed()
    entry.async_on_unload(async_track_time_interval(
        hass, _delete_old_completed, timedelta(hours=1), cancel_on_shutdown=True,
    ))
    store.on_task_restored = lambda task: _rearm_task_timers(hass, entry.entry_id, task)
    store.on_task_assigned = lambda task, prev, prev_all=None: _fire_assignment_event(
        hass, entry.entry_id, task, prev, prev_all
    )
    store.on_task_reopened = lambda task: _on_task_reopened(hass, entry.entry_id, task)
    store.on_reminders_changed = lambda task: _schedule_reminders(hass, entry.entry_id, task)
    store.on_task_schedule_changed = lambda task: _on_task_schedule_changed(hass, entry.entry_id, task)
    store.on_reopen_on_complete_enabled = lambda: _reopen_waiting_tasks(hass, entry.entry_id)

    # Recover any pending timers from before restart
    _recover_recurrence_timers(hass, entry.entry_id, store)
    _recover_reminder_timers(hass, entry.entry_id, store)

    # Schedule a delayed due-date check (120s) to let all integrations finish loading.
    # This ensures external todo entities are available when we check their tasks.
    _schedule_startup_due_check(hass)

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def _async_setup_external_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up a linked external todo entity with an overlay store."""
    entity_id = entry.data.get("entity_id")
    if not entity_id:
        _LOGGER.error("External entry %s has no entity_id", entry.entry_id)
        return False

    overlay_store = ExternalTaskOverlayStore(hass, entity_id)
    await overlay_store.async_load()
    hass.data.setdefault(DOMAIN, {})[entry.entry_id] = overlay_store

    # Wire event/reminder hooks so external lists behave like native ones:
    # assignment fires task_assigned; reminder edits (re)schedule timers.
    overlay_store.on_task_assigned = lambda uid, prev, prev_all=None: _fire_external_assignment(
        hass, entry.entry_id, entity_id, uid, prev, prev_all
    )
    overlay_store.on_reminders_changed = lambda uid: _schedule_external_reminders(
        hass, entry.entry_id, entity_id, uid
    )
    overlay_store.on_reopen_on_complete_enabled = lambda: _reopen_waiting_tasks(hass, entry.entry_id)

    # Instantiate the provider adapter.
    # Detect provider_type on the fly if missing (pre-1.7 entries) — do NOT call
    # async_update_entry here because that triggers a config entry reload which
    # would abort this setup mid-flight and cause transient "overlay not found" errors.
    from .provider_adapters import detect_provider_type, get_adapter  # noqa: WPS433

    config_data = dict(entry.data)
    if "provider_type" not in config_data:
        config_data["provider_type"] = detect_provider_type(hass, entity_id)
        _LOGGER.info("Detected provider_type '%s' for %s", config_data["provider_type"], entity_id)

    adapter = get_adapter(hass, entity_id, config_data)
    hass.data.setdefault(f"{DOMAIN}_adapters", {})[entity_id] = adapter
    entry.async_on_unload(adapter.async_start())

    _LOGGER.info(
        "Linked external todo entity: %s (provider: %s)",
        entity_id,
        adapter.provider_type,
    )
    # External entries don't forward the todo platform (the provider owns that
    # entity) — but they DO get a calendar entity that projects their
    # due/recurring tasks (#27) and the open-tasks / overdue sensors.
    await hass.config_entries.async_forward_entry_setups(entry, EXTERNAL_PLATFORMS)

    _schedule_startup_due_check(hass)

    # Reschedule external reminder + recurrence timers once HA has settled (the
    # external entity may not be loaded yet at setup time).
    @callback
    def _recover_external_timers(_now) -> None:
        _recover_external_reminder_timers(hass, entry.entry_id, entity_id)
        _recover_external_recurrence_timers(hass, entry.entry_id, entity_id)

    async_call_later(
        hass, 120,
        HassJob(_recover_external_timers, "recover_external_timers", cancel_on_shutdown=True),
    )

    # Ticks, reopens and deletions made in the provider's own app (#88).
    from .external_watch import async_watch_external
    entry.async_on_unload(async_watch_external(hass, entry.entry_id, entity_id))
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a config entry."""
    if is_plan(entry):
        unload_ok = await hass.config_entries.async_unload_platforms(entry, PLAN_PLATFORMS)
        if unload_ok:
            async_unload_plan_entry(hass, entry)
        return unload_ok

    if entry.data.get("type") == "external":
        unload_ok = await hass.config_entries.async_unload_platforms(
            entry, EXTERNAL_PLATFORMS
        )
        if unload_ok:
            hass.data.get(DOMAIN, {}).pop(entry.entry_id, None)
            eid = entry.data.get("entity_id")
            if eid:
                hass.data.get(f"{DOMAIN}_adapters", {}).pop(eid, None)
            async_dispatcher_send(hass, SIGNAL_LISTS_CHANGED)
        return unload_ok

    store = hass.data.get(DOMAIN, {}).get(entry.entry_id)
    if store and isinstance(store, HomeTasksStore):
        fired = hass.data.get(DATA_DUE_FIRED, {})
        for task in store.tasks:
            _cancel_recurrence(hass, task["id"])
            _cancel_reminders(hass, task["id"])
            fired.pop(task["id"], None)

    unload_ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unload_ok:
        hass.data[DOMAIN].pop(entry.entry_id, None)
        async_dispatcher_send(hass, SIGNAL_LISTS_CHANGED)
    return unload_ok


async def async_remove_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """A config entry was permanently removed.

    When it was the last home_tasks entry, delete the Lovelace resource this
    integration auto-created — otherwise every dashboard render keeps trying
    to import a module URL nothing serves after the next restart — and drop
    the pending startup listener.  User-managed YAML resources and the
    extra_js_url registration (page-serve-time only, not persisted) need no
    cleanup.
    """
    if is_plan(entry):
        # A plan's days mean nothing without the plan.
        await PlanStore(hass, entry.entry_id).async_remove()

    remaining = [
        e for e in hass.config_entries.async_entries(DOMAIN)
        if e.entry_id != entry.entry_id
    ]
    if remaining:
        return

    unsub = hass.data.pop(DATA_RESOURCE_UNSUB, None)
    if unsub:
        unsub()

    try:
        lovelace = hass.data.get("lovelace")
        resources = getattr(lovelace, "resources", None)
        if resources is None and isinstance(lovelace, dict):
            resources = lovelace.get("resources")
        if resources is None or not hasattr(resources, "async_delete_item"):
            return
        if not resources.loaded:
            await resources.async_load()
            resources.loaded = True
        for item in list(resources.async_items()):
            if (item.get("url") or "").split("?")[0] == CARD_URL:
                await resources.async_delete_item(item["id"])
                _LOGGER.info("Removed Lovelace resource for Home Tasks card")
                return
    except Exception as err:  # noqa: BLE001 — cleanup must never block removal
        _LOGGER.debug("Could not remove Lovelace resource: %s", err)
