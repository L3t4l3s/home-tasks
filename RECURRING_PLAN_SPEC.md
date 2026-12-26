# Home Tasks – Recurring tasks on the day plan, Spec v0.4

Status: v0.4 · 2026-12-26 · all steps of §9 built (see §11 and §12).
Extends `DAY_PLAN_SPEC.md` (v0.3).
Trigger: user feedback on 3.0. A daily chore ("cat litter") cannot be planned
for the coming days. Once it has been done today it cannot be planned for any
day at all.

---

## 1. Problem

Two rules of the day plan get in the way of a recurring task:

1. **Completed tasks cannot be planned.** A recurring task that has been ticked
   off stays completed until its next occurrence reopens it. Until then the
   "Plan a task" search leaves it out (`_planCandidateLists`,
   `_buildPlanCandidates`), `plan_task` refuses it (`_find_open`), and `due_on`
   returns `None`, so it is not on its next due day either. A daily task done
   in the morning is gone from every day until midnight.
2. **One day only** (§4 rule 5). From today on, a task sits on at most one
   day, and planning it for another day moves it. That is right for a
   one-off task. A recurring task has one *occurrence* per period, though,
   and each occurrence is work on a day of its own.

## 2. Concept

A recurring task is one task with a series of **occurrences**. The plan shows
the series, not just the current round:

- The **current round** is the task as it is now. It is open with its due
  date, or completed and waiting to reopen, with its due date already moved
  to the next occurrence (native lists). It is the only round that can be
  ticked off.
- **Coming occurrences** are the dates the recurrence will produce within the
  horizon, counted on from the current round. They are a forecast: an
  "Ab Erledigung" series that is done late moves them.

A recurring task may sit on **several days, at most once per day**. Each row
is that task on that day. A row is one of two things:

| Row | When | Number | Tap on the number |
|---|---|---|---|
| **active** | the first row of the task from the current day on that is not done, while the task is open | order number | completes the task (as now) |
| **preview** | every other open row of the task from the current day on | repeat icon (`mdi:repeat`), muted | nothing (the row opens as usual) |

A preview row becomes active by itself when the task reopens and the rows
before it are done or past. Done rows (`done_on`) and past days stay as they
are today.

Non-recurring tasks keep every current rule. "Recurring" means
`recurrence_enabled` with a `recurrence_unit`, and a series that has not
ended (`reopen_at` is not an explicit `None`, the remaining count is not 0).

## 3. Occurrence days

A new pure helper in `plan.py`:

```python
def occurrence_days(task: dict, start: date, end: date, workdays) -> list[date]
```

- **Anchor**: the task's due date. For an open task with no due date, the
  current day. For a completed one with no due date, the local date of
  `reopen_at`. On a linked list whose provider has not advanced the due date
  yet (completed, due date ≤ today), the next occurrence after it.
- **Stepping**: `_advance_one_occurrence` from `__init__.py` (move it to
  `store.py` next to `recurrence_interval_minutes`, so plan and recurrence
  share one implementation). `hours`: once per plan day while the interval is
  under 24 h, otherwise the days of the due moments.
- **Limits**: `recurrence_end_date` (`_check_end_date`),
  `recurrence_start_date` (`_apply_start_date`), and the remaining count
  (current round included).
- **Days off**: the current round keeps rule 6 (a due date on a day off
  counts on the workday before). *Coming* occurrences on a day off are left
  out. A daily chore on a Mon–Fri plan is not Friday's work three times
  over.
- A JS mirror is **not** needed. The backend sends what the card needs per
  row (§6).
- Test it against a shared fixture of cases, as
  `recurrence_interval_cases.json` is used now.

## 4. Rules, changed

Changes to `DAY_PLAN_SPEC.md` §4. Rule numbers are those of that spec.

- **Rule 5 One day only** applies to non-recurring tasks only. A recurring
  task planned for another day is **added** to it. A row that is *moved*
  (drag, "→ next day", "Other day…") moves alone, and the task's other rows
  stay where they are.
- **Rule 4 Explicit wins** for a recurring task is per day. A row planned on
  Wednesday does not take Tuesday's due row away. `PlanView.placed` becomes
  `ref -> set of days` for recurring tasks.
- **Rule 2 Due items** shows the current round on its due day, as now, and
  also while the task is still completed and waiting. `due_on` returns the
  advanced due date of a completed recurring task when that date is after
  today. This is option A of the first analysis, and it comes with B.
- **New rule: Coming occurrences** (plan setting, §5). When on, every
  occurrence day in the horizon shows the task as a preview row, without
  storing anything. Like due items, these rows are written as `auto` after a
  reorder, and they stop counting once the forecast moves elsewhere.
- **Rule 7 Due items cannot be removed** stays for the current round. A row
  of a coming occurrence can be removed or moved. That writes a `skip` item
  on its day (§7), so it does not come back.
- **Planning a completed recurring task** is allowed for days on or after
  the day it reopens (date of `reopen_at`, else its due date). The row is a
  preview until then. Earlier days are refused, and the search leaves the
  task out there.
- **Carry-over** is unchanged. An undone row of yesterday is carried only
  when the task is not on any day from the current day on, which for a daily
  task with rows ahead is never.
- **Untick** (`async_untick`) no longer drops the task's later rows for a
  recurring task. They are other occurrences, not the same round planned
  twice.

## 5. Plan setting

| Setting | Default | Meaning |
|---|---|---|
| Show coming occurrences | off | Recurring tasks show as preview rows on every occurrence day in the horizon (needs "Include due tasks"). |

Off by default: a plan with ten daily chores would otherwise show ten extra
rows on each of seven days. With it off, the user plans occurrences by hand
through "Plan a task". That alone answers the feedback.

## 6. Card

- **Row identity** becomes `(entry_id, task_id, date)`.
  `_taskStateKey(taskId, colIdx)` has no day, so expanding or editing a row
  would expand it on every day. The plan card needs a day-aware key for
  `_expandedTasks` and `_editingTaskId` (11 uses in `card-base.js`, plus the
  plan's own).
- **Preview row**: the backend sends `preview: true` (and
  `occurrence: "<date>"` for projected rows). The number button shows the
  repeat icon and does nothing. The row stays draggable and expandable.
- **"Plan a task"** builds its candidates per day: open tasks not on that
  day, plus completed recurring tasks whose reopen day is on or before it.
  The backend sends a `plannable_from` date per recurring task in
  `get_plan`, so the card does not compute recurrence.
- **Moving a row** (drag, "→ next day", "Other day…") sends the day it comes
  from. **"Remove from plan"** sends the row's day.
- `_planToggle` is never reached from a preview row, so it cannot reopen a
  completed round from a later day.
- Texts (`ui_translations.json`): preview tooltip ("Repeats – comes back on
  {date}"), the setting, the refusal for days before the reopen day.

## 7. Storage

Still version 1. New optional keys on an item:

- `skip: true`: the task is *not* on this day through its due date or as a
  coming occurrence. It is written when such a row is moved away or removed,
  and pruned with the day.

Several items of one recurring task on different days are allowed. Older
code reads such a plan without errors: each day shows its rows, and
`placed` keeps the last day.

## 8. Services, WebSocket, tools

| Call | Change |
|---|---|
| `plan_task` (service, WS, tool) | Recurring task: adds the day. Optional `from_date`: moves that row. |
| `unplan_task` | Optional `date`: removes that row only. Without it, all rows from today on (as now). |
| `set_day_plan` / `set_plan_day` | A named recurring task is added to the day, not moved. Optional per item: `from_date` (a drag between days). |
| `get_day_plan` / `get_plan` | Rows: `preview`, `occurrence`. Tasks: `plannable_from`. |

The tool set's prompt (§8/§9 of the day plan spec) says that a recurring task
can be planned on several days, that only its first open row can be
completed, and that coming occurrences are a forecast.

## 9. Build order

1. `occurrence_days` and `plannable_from` in `plan.py`, moving
   `_advance_one_occurrence` to `store.py`, with fixture tests (daily, every
   2 days by completion/by due, Mon–Fri, monthly nth weekday, hours, end
   date, count, days off, linked list not advanced).
2. Rules in `plan.py`: `placed` per day, `due_on` for completed recurring
   tasks, `_find_open` becomes `_find_plannable(day)`, plan/unplan/set_day
   with `from_date`, untick, `skip`, and active vs. preview in `day()`.
   Integration tests in `test_plan.py`.
3. WS, services, LLM tools and prompt. Tests in `test_plan_ws.py` and
   `test_plan_llm.py`.
4. Card: day-aware state key, preview row, candidates, move/remove with the
   day. Tests in `tests-js/test_day_plan.mjs`.
5. Plan setting "Show coming occurrences" (config flow, editor).
6. `DAY_PLAN_SPEC.md` §4 and the README updated. Manual test plan entry.

Steps 1–4 answer the feedback. Step 5 can follow in its own release.

## 10. Decisions

Taken as proposed (2026-11-25).

| # | Question | Decision |
|---|---|---|
| 1 | Coming occurrences automatic, by hand, or both? | By hand always. Automatic as a plan setting, off by default (§5). |
| 2 | Can a preview row be ticked (doing tomorrow's round today)? | No. Only the first open row acts on the task. |
| 3 | Coming occurrences on a day off? | Left out. Only the current round moves to the workday before. |
| 4 | Plan a completed recurring task before it reopens? | Only on days from its reopen day on. |
| 5 | Removable rows of coming occurrences (`skip`)? | Yes. The current round's due row stays move-only. |
| 6 | `hours` series? | One row per day. |

## 11. How it was built

Steps 1–4 and 6, without the plan setting of step 5. Where it differs from
the text above:

- **No `occurrence_days` yet.** Only the plan setting needs it, so it comes
  with step 5, and so do the `occurrence` key on rows and the removable rows
  of coming occurrences. Built now: `is_recurring`, `round_day` (the day of
  the current round) and `PlanView.plannable_from`. A completed round on a
  linked list, or one without a due date, is worked out with
  `_compute_next_reopen_target`, imported from `__init__.py` when needed.
  Nothing moved to `store.py`.
- **`plannable_from` is sent once per plan, not per task:** `get_plan` has
  `waiting`, which maps list → task id → the first day the task can be
  planned on. It covers completed recurring tasks only, since open ones can
  be planned on any day.
- A `skip` item is stored with `auto: true`, so every rule that leaves auto
  items alone (carry-over, unplanning, days off) leaves it alone too. Writes
  carry the day's skips along (`kept_items`). Naming the task on that day
  again drops its skip.
- A recurring task's row on its due day can be moved (that writes a skip)
  but not removed: `unplan_task` with a date refuses a due or overdue row.
  It refuses a planned row too when the day would still show the task
  through its due date, e.g. a row planned ahead that is overdue on its day
  now. Removing never writes a skip; only moving does.
- A skip counts only while the task recurs. Once its series ends or its
  recurrence is switched off, its due day shows it again as for any task.
- A skip is no reference to the day: following a linked list does not take
  one as evidence that the task was done today.
- A recurring task that was moved off its due day by an older version has no
  skip there, so it shows on its due day again.
- Ticking a recurring task off in its list (not on the plan) counts as done
  today when it was due today, even if it is also planned on a later day. An
  active row on a later day (with no row today) completes the current round.
  That row then shows the next round as a preview and does not read as done.
- Today's progress (card) and the plan's sensor (state and `total`) leave
  preview rows out: they are not work for today.
- The card keys an opened or edited row by its day as well: the day of the
  row being built, else the day of the row an event last reached. `_findTaskRow`
  prefers the row of that day.
- While its list has not answered yet, a preview row shows "↻" in place of
  its number.
- Tests: `tests/integration/test_plan_recurring.py`, one WebSocket test in
  `test_plan_ws.py`, and "day plan: recurring tasks on several days" in
  `tests-js/test_day_plan.mjs`.

## 12. Step 5: coming occurrences

Built 2026-12-26. The plan setting `show_occurrences` (off by default) is in
the plan's options dialog, in `set_plan_settings` and in the card editor; it
only takes effect with `include_due` (the editor disables it without).

- **The forecast** is `coming_rounds()` in `plan.py`, not a stepper of its
  own: it feeds the task back through `_compute_next_reopen_target` as if each
  round were done on the day it falls on. So "from completion" and "from due
  date", the calendar patterns, start and end date count exactly as the
  recurrence will, and an overdue "from due date" series catches up as it does
  on completion. `_advance_one_occurrence` stays where it is. Days off are
  left out but counted on from; the remaining count includes the current
  round. `hours` gives one row per day. There is no shared JSON fixture:
  the cases are a parametrised test in `test_plan_occurrences.py`.
- **Rows** of coming rounds have kind `occurrence` (no `occurrence` key): a
  preview, there by itself, stored as `auto` after a reorder and dropped
  when the forecast moves elsewhere. They can be moved and removed; removing
  one writes a skip, as a move does. The current round's due row stays
  move-only.
- **No due date:** nothing else puts the current round on a day, so its day
  counts as an occurrence too - the current day for an open task, the day it
  opens for again for a done one. That row is the first open one and ticks
  the task off; done there, the day keeps it as done (`async_mark_completed`
  treats it like a row due today).
- `unplan_task` without a date for a task that is only on the plan through
  coming rounds says to take it off one day at a time.
