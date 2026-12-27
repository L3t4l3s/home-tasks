## v3.1.1

Recurring tasks now work the way day plans need them: a daily chore can sit on every day of the plan, by hand or by itself. Linked CalDAV lists (Nextcloud, Baïkal, …) now sync sub-tasks, priority and tags with the server, in both directions. Also new: a settings dialog for each list, an **Overdue** filter, and optional urgent and critical priorities. Fixed: reminders for tasks already done on linked lists, Todoist assignees that never showed, and early completions of "from completion" series.

---

### 🗓️ Highlight: Recurring tasks in the day plan

- **On several days**: a recurring task can now be planned on as many days as you like, once per day; "Plan a task" adds it instead of moving it. Its first open row ticks it off, the later ones show a repeat icon as a preview of the rounds to come. Moving or removing a row affects that day only.
- **Done today, planned ahead**: a task ticked off today already shows on its next due day and can be planned from the day it opens again (thanks to penthiseleia on the Home Assistant forum for the feedback).
- **Coming rounds by themselves**: a new plan setting, *Show recurring tasks on the days of their coming rounds* (off by default), puts a recurring task on every day its coming rounds fall on, without planning it. It is a forecast that follows the task's recurrence; rounds on a day off are left out, and a row can be taken off its day.
- **Services and assistant tools**: `plan_task` takes `from_date` to move one row, `unplan_task` takes `date` to take a task off one day. Preview rows don't count as open work for the plan's sensor.

### ☁️ Highlight: CalDAV sub-tasks, priority and tags

- **Sub-tasks**: those on the server show under their task instead of as tasks of their own. Adding, renaming, ticking off and deleting them in Home Tasks goes straight to the server; deleting a task deletes its sub-tasks too. Sub-tasks of sub-tasks are listed under the same top task, and their structure on the server stays as it is (#92, thanks @Stegarius).
- **Priority and tags**: they are now the server's own. *Urgent* and *critical* reach it as high, and Home Tasks remembers which one it was.
- **Recurring tasks**: when a task reopens, its sub-tasks on the server open again as well.
- **Standards only**: this works through Home Assistant's CalDAV integration and plain iCalendar fields, without extra setup.

---

### New Features

- **Settings dialog for lists**: every list now has *Configure* on its entry in *Devices & services*: the order of its to-do entity, sharing images, fixed tags and both reopen settings. The dialog and the card editor read and write the same values.
- **Day plan settings in the card editor** 🗓️: what becomes of the unfinished tasks of the last planned day, whether tasks show on their due day, and the new coming-rounds setting can be changed right in the day plan card's editor (administrators).
- **Overdue filter**: a new filter shows only open tasks whose due date has passed. It is opt-in per column (editor → *Filters*) and can be the default filter, so a column can show only what is late (#97, thanks @cmackcampbell).
- **Five priority levels**: optionally, urgent and critical next to low, medium and high, switched on per column under *Task features*. Services, the WebSocket API and assistants accept 1–5; Todoist gets 4 and 5 as its top level (#96, thanks @bikingbadger).

### Bug Fixes

- **Reminders for completed tasks**: on linked lists, a task ticked off before its due date still fired its reminder. A reminder now checks the task when it is due and stays silent if the task is done, gone or due at another time (#94, thanks @gauravkothari1982).
- **Todoist assignees**: who a task is assigned to in Todoist now shows in Home Tasks, matched to a Home Assistant person by name, also for other members of a shared project. Assigning someone without a Todoist account clears the assignee in Todoist instead of leaving the previous one (#95, thanks @andreaswiedmer-sudo).
- **Early completions "from completion"**: a series that counts from its completion now counts from the day it was done, also when that is before its due date (#99, thanks @ClamsyHub).

### ⚠️ Good to know when updating (CalDAV lists)

- **Switch it on in the card**: columns with a CalDAV list were usually set up with sub-tasks, priority and tags hidden. Turn them on in the card editor. Until then, sub-tasks from the server keep showing as separate tasks.
- **Main tasks only**: events, sensors, the calendar and day plans no longer count sub-tasks from the server as tasks. One that was on a day plan by itself no longer shows there.
- **Nothing is uploaded unasked**: sub-tasks you already had in Home Tasks stay local, new ones go to the server. Priority and tags kept locally go there when you next edit them.
- **Changes from other apps** still arrive when Home Assistant checks the server, every 15 minutes. The order of sub-tasks is kept locally.

### Documentation

- **README** 🗓️: recurring tasks in day plans, the coming-rounds setting, the overdue filter, five priority levels, and what syncs with CalDAV.
- **View Assist**: a user reports Home Tasks working well with View Assist on a Lenovo ThinkSmart View; the blueprints are still waiting for a test on a physical satellite (#18).

**Full Changelog**: https://github.com/L3t4l3s/home-tasks/compare/v3.0.1...v3.1.1
