"""Constants for the Home Tasks integration."""

DOMAIN = "home_tasks"
STORAGE_VERSION = 1

# --- Security limits ---
MAX_LISTS = 50
MAX_TASKS_PER_LIST = 500  # default; a list can raise it in its settings
MAX_TASKS_PER_LIST_LIMIT = 1000  # as far as it can be raised
MAX_SUB_TASKS_PER_TASK = 50
MAX_TITLE_LENGTH = 255
MAX_LIST_NAME_LENGTH = 100
MAX_NOTES_LENGTH = 5000
MAX_REORDER_IDS = MAX_TASKS_PER_LIST_LIMIT
MAX_TAGS_PER_TASK = 20
MAX_ASSIGNEES_PER_TASK = 10
# In a list's default assignees: whoever creates the task - their person,
# found through the person's user. Never stored on a task itself.
CURRENT_USER = "current_user"
MAX_TAG_LENGTH = 50
# Fixed tags per list, always offered when tagging (issue #61).
MAX_TAG_CATALOG = 100
MAX_SECTIONS_PER_LIST = 50
MAX_SECTION_NAME_LENGTH = 100

# --- Recurrence ---
VALID_RECURRENCE_UNITS = ("hours", "days", "weeks", "months", "years")

# Every user-facing recurrence field, in one place. Copying a task (move,
# duplicate) walks this list; a new field added here travels everywhere.
# recurrence_remaining_count is bookkeeping, not configuration, and is
# derived from recurrence_max_count by whoever creates the task.
RECURRENCE_FIELDS = (
    "recurrence_enabled", "recurrence_type", "recurrence_value", "recurrence_unit",
    "recurrence_weekdays", "recurrence_start_date", "recurrence_time",
    "recurrence_end_type", "recurrence_end_date", "recurrence_max_count",
    "recurrence_month_pattern", "recurrence_day_of_month", "recurrence_nth_week",
    "recurrence_anniversary", "recurrence_anchor", "recurrence_reopen_lead",
)
RECURRENCE_UNIT_SECONDS = {
    "hours": 3600,
    "days": 86400,
    "weeks": 604800,
    "months": 2592000,  # 30 days
    "years": 31536000,  # 365 days
}
MAX_RECURRENCE_VALUE = 365
# How long (minutes) before its due moment a recurring task may reopen as
# "upcoming" — at most a year; a lead as long as the interval is ignored.
MAX_REOPEN_LEAD_MINUTES = 365 * 24 * 60
# The order a native list's todo entity hands its items to Home Assistant -
# the card's sort modes. Only "manual" lets Home Assistant move items: any
# other order would put a moved item straight back.
TODO_SORT_MODES = ("manual", "due", "priority", "title", "person")

# Task priority. 1 (low), 2 (medium) and 3 (high) are the original three
# levels and keep their meaning; 4 (urgent) and 5 (critical) extend the scale
# upwards, so stored data and sorting (higher = more important) stay valid.
# Whether the card offers 4 and 5 is a per-column option (five_priorities).
PRIORITY_LEVELS = (1, 2, 3, 4, 5)

VALID_MONTH_PATTERNS = ("day_of_month", "nth_weekday")
VALID_NTH_WEEK = (1, 2, 3, 4, "last")
# What a late completion counts the next occurrence from: the moment the task
# was ticked off ("Ab Erledigung", default) or its due date ("Ab Fälligkeit").
VALID_RECURRENCE_ANCHORS = ("completion", "due")

# --- Reminders ---
MAX_REMINDERS_PER_TASK = 5
MAX_REMINDER_OFFSET_MINUTES = 43200  # 30 days

# --- Images ---
MAX_IMAGE_URL_LENGTH = 2048
