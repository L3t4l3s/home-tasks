<center>

<p align="center">
  <img src="https://raw.githubusercontent.com/L3t4l3s/home-tasks/main/custom_components/home_tasks/brand/icon@2x.png" width="96" alt="Home Tasks icon">
</p>

<h1 align="center">Home Tasks</h1>

<p align="center">
  <b>Get things done at home — together, right in Home Assistant.</b><br>
  Chores, shopping, projects and kids' tasks, with recurring tasks, reminders, people, pictures and voice.
</p>

<p align="center">
  <a href="https://hacs.xyz/"><img src="https://img.shields.io/badge/HACS-Default-41BDF5.svg" alt="HACS Default"></a>
  <a href="https://github.com/L3t4l3s/home-tasks/actions/workflows/validate.yaml"><img src="https://github.com/L3t4l3s/home-tasks/actions/workflows/validate.yaml/badge.svg" alt="Validate"></a>
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/L3t4l3s/home-tasks/main/docs/header-light.png" height="460" alt="A household list with people, tags and recurring tasks">
  <img src="https://raw.githubusercontent.com/L3t4l3s/home-tasks/main/docs/header-chores.png" height="460" alt="Kids chores as picture tiles in the Frosted Glass theme">
</p>

</center>

## What is Home Tasks?

Home Tasks turns Home Assistant into the place where your household keeps its to-dos. It has two parts that work together:

- 🧩 **An integration** that keeps your lists in Home Assistant. Every list is a regular `todo.*` entity with a calendar, sensors, events and services — so tasks can drive automations, show up on your phone and be added by voice.
- 🖼️ **Two dashboard cards** to work with them: the **list card** — a clean list or a picture grid, several lists side by side, drag & drop, filters per person and tag, and every detail of a task one tap away — and the **day plan card**, which lays out today and the days ahead with the tasks from all your lists.

Already using **Todoist, Google Tasks, Nextcloud, Bring** or another to-do app? Link those lists, and they get the same cards and the same features — while your family keeps using the app they know.

<table>
<tr>
<td width="33%" valign="top" align="center">
<img src="https://raw.githubusercontent.com/L3t4l3s/home-tasks/main/docs/usecase-work.png" height="460" alt="A task with sub-tasks, priority and due date"><br>
<b>Everything a task needs</b><br>
<sub>Due dates, priorities, sub-tasks, reminders, people and notes</sub>
</td>
<td width="33%" valign="top" align="center">
<img src="https://raw.githubusercontent.com/L3t4l3s/home-tasks/main/docs/Shopping-list.png" height="460" alt="Shopping list grouped in sections"><br>
<b>Sorted the way you shop</b><br>
<sub>Sections like store aisles, done items out of the way</sub>
</td>
<td width="33%" valign="top" align="center">
<img src="https://raw.githubusercontent.com/L3t4l3s/home-tasks/main/docs/meals.png" height="460" alt="Tile view with pictures"><br>
<b>Lists or pictures</b><br>
<sub>A picture grid for meals, products or kids' chores — AI can draw them</sub>
</td>
</tr>
</table>

<p align="center">
<img src="https://raw.githubusercontent.com/L3t4l3s/home-tasks/main/docs/Day-plan.png" width="820" alt="A work week as a day plan: three days with tasks from a work list and a clients list"><br>
<b>Plan your days</b><br>
<sub>Which task gets done on which day, from all your lists — with a focus for the day and its progress</sub>
</p>

**Why Home Tasks?**

- 🔁 **Recurring tasks done right** — "every 2nd Saturday", "Mon–Fri" or "3 days after I last did it", and they come back on their own.
- 👨‍👩‍👧 **Made for families** — assign tasks to people, filter by person, and let reminders find the right one.
- 🤖 **Ready for automations** — events when tasks are due, overdue or completed, plus services, a calendar and sensors for every list.
- 🏠 **Local** — your lists live in Home Assistant. Nothing leaves the house unless you link a cloud list or ask AI for a picture.

---

## Contents

- ✨ [Features](https://github.com/L3t4l3s/home-tasks#features)
- 📊 [Entities](https://github.com/L3t4l3s/home-tasks#entities)
- 📦 [Installation](https://github.com/L3t4l3s/home-tasks#installation)
- ⚙️ [Setup](https://github.com/L3t4l3s/home-tasks#setup) — lists, linked lists and their providers, day plans, AI assistants, AI pictures
- 🎨 [Card configuration](https://github.com/L3t4l3s/home-tasks#card-configuration) — list card and day plan card options, list defaults, styling, examples
- 🤖 [Automations](https://github.com/L3t4l3s/home-tasks#automations) — events, services, example automations
- 🗣️ [View Assist](https://github.com/L3t4l3s/home-tasks#view-assist)
- ❤️ [Support](https://github.com/L3t4l3s/home-tasks#support)

---

## Features

### Tasks

- **Due date and time**, with overdue highlighting
- **Priority** — low, medium, high; optionally urgent and critical (card editor → *Task features* → *Five priority levels*)
- **Several assignees** — any Home Assistant person
- **Tags**, **notes** and **sub-tasks** with a progress bar
- **Reminders** — up to 5 per task, as Home Assistant events
- **Picture** — picked from your media or generated by AI
- **Recurring tasks** — every N hours to years, on weekdays, on a day of the month, "the 2nd Saturday" or a yearly date; with a start date, end date or number of times
  - counts from when you did it or keeps to its due dates — your choice
  - can reopen early, e.g. the Saturday shop comes back on Monday — or, per list, right away when ticked off, already due on the next occurrence
  - survives Home Assistant's *clear completed*; to end it, delete it in the card or switch recurrence off
- **History** — every change with who made it and when

### Dashboard cards

**List card** — your lists, one or several side by side:

- **List or tile view** per list — rows with every detail one tap away, or a picture grid where you tap a tile to tick it off
- **Several lists side by side** in one card, e.g. as a Kanban board
- **Sections** — group a list under headers like store aisles, rooms or project phases; every dashboard shows the same ones
- **Drag & drop** — reorder, sort into sections, or move tasks to another list
- **Filter and sort** — open/done/due soon, by date, priority, title or person; tap a tag or person chip to filter
- **A card per person, in one card** — a column can show *the current user's* tasks, new tasks can go to whoever adds them, and each column can be shown only under conditions, set as in a card's own Visibility tab: to some users, on some screens, at some times, or while an entity has a state ([how](https://github.com/L3t4l3s/home-tasks#showing-a-column-under-conditions))
- **Task details inline** — edit every field; fold the ones you rarely need; one-tap due dates (today, tomorrow, in 1 week …)
- **Voice input** — dictate a task with the mic button (Home Assistant Assist, or the browser's speech recognition)
- **Pictures and AI** — a picture per task from your media, or drawn by AI from its title and reused for every task with that title ([setup](https://github.com/L3t4l3s/home-tasks#task-pictures-and-ai-generation))
- **Linked to-do lists** — Todoist, Google Tasks, Nextcloud/CalDAV, Bring and more in the same card, with every Home Tasks feature ([providers](https://github.com/L3t4l3s/home-tasks#linked-lists))
- **Duplicate, move, auto-delete completed** — per task or per list
- **Clear completed** — the trash icon in the **Done** header deletes the completed one-off tasks currently shown; when the **Done** filter shows the completed rows without a Done header (no sections, or empty sections hidden), the trash moves to the right end of the filter row instead. Completed recurring tasks stay for their next occurrence
- **Compact mode**, smooth animations, and a **visual editor** for all of it

**Day plan card** — what you do when, across your lists ([day plans](https://github.com/L3t4l3s/home-tasks#day-plans), [card](https://github.com/L3t4l3s/home-tasks#day-plan-card)):

- **Today and the days ahead** side by side — the tasks you planned for each day and the ones due on it, from native and linked lists alike
- **A focus note** per day and the progress of today
- **Tick off, reorder, re-plan** — tap a row's number to complete the task, drag it within a day or onto another one
- **Plan a task** under a day by searching the plan's lists, or with **Plan for…** in a task's details in the list card
- **Same task details** as in its list — tap a row to edit every field
- **Carry over** what was left open on the last planned day
- A task keeps its day when it moves to another list, and ticking it off shows in both cards

### Home Assistant integration

- **7 automation events** — created, completed, reopened, due, overdue, assigned, reminder ([Events](https://github.com/L3t4l3s/home-tasks#events))
- **Services** — add (also from a spoken sentence), update, move, complete, reopen, assign and read tasks ([Services](https://github.com/L3t4l3s/home-tasks#services))
- **Tools for AI assistants** — conversation agents and Home Assistant's MCP Server can do with your lists what you can: one set of tools for everything, and one per [day plan](https://github.com/L3t4l3s/home-tasks#day-plans) for just its lists ([AI assistants](https://github.com/L3t4l3s/home-tasks#ai-assistants))
- **[View Assist](https://github.com/L3t4l3s/home-tasks#view-assist)** — a ready-made view and blueprints for voice satellites with a screen

### Languages

English · German · French · Spanish · Portuguese · Brazilian Portuguese · Italian · Dutch · Polish · Swedish · Danish · Norwegian · Finnish · Czech · Russian · Hungarian

---

## Entities

For each list — native and linked — the integration creates:

| Entity | What it shows |
|--------|---------------|
| `todo.{list_name}` | The list as a standard to-do entity (Companion App, Assist, Apple Watch, every to-do card). Native lists only — a linked list already has its provider's. Its order is the list's own, or by due date, priority, title or person (card editor → *Defaults* → *Order in Home Assistant's to-do list*); items can be moved there only in the list's own order |
| `calendar.{list_name}_calendar` | Tasks with a due date as events — all-day, or one hour at the due time. Recurring tasks appear on every occurrence |
| `sensor.{list_name}_open_tasks` | Number of open tasks. Attributes: `open_task_titles`, `overdue_count`, `total_tasks` |
| `binary_sensor.{list_name}_overdue` | `on` while a task is overdue. Attributes: `overdue_tasks`, `overdue_count` |

On a linked list, the sensors are `unavailable` while the provider is, so an outage never reads as an empty list.

For each [day plan](https://github.com/L3t4l3s/home-tasks#day-plans):

| Entity | What it shows |
|--------|---------------|
| `sensor.{plan_name}_open_items` | Number of tasks still open on the plan today. Attributes: `date`, `done`, `total`, `note` |

---

## Installation

[![Open the Home Tasks repository in the Marketplace (or in HACS before 2026.11) on your Home Assistant instance.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=L3t4l3s&repository=home-tasks&category=integration)

The button opens Home Tasks in the Marketplace — or in HACS on Home Assistant before 2026.11.

### Marketplace (Home Assistant 2026.11 and newer, recommended)

Home Tasks is in the catalog of the Marketplace that is built into Home Assistant.

1. Click the button above — or go to **Settings** → **Marketplace** and search for **Home Tasks**
2. Click **Download**
3. Set it up as described under [Setup](https://github.com/L3t4l3s/home-tasks#setup) — a first install needs no restart; after an update, Home Assistant offers the restart as a repair

An existing HACS installation carries over when you update to 2026.11: Home Tasks stays installed and keeps getting its updates through the Marketplace.

### HACS (Home Assistant before 2026.11)

Home Tasks is available in the HACS default repository.

1. Click the button above — or open HACS and search for **Home Tasks**
2. Click **Download**
3. Restart Home Assistant

### Manual

1. Copy the `custom_components/home_tasks` folder into your `config/custom_components/` directory
2. Restart Home Assistant

## Setup

Every list is set up as its own entry of the integration. Both dashboard cards are registered automatically — just add them to your dashboard.

### Native Lists

1. Go to **Settings** → **Devices & Services** → **Add Integration**
2. Search for **Home Tasks**
3. Click **Add Service**
4. Choose **Create a new task list**
5. Enter a name for your list
6. Repeat for additional lists

### Linked Lists

1. Set up the external provider's HA integration first (e.g. CalDAV, Google Tasks, Todoist)
2. Go to **Settings** → **Devices & Services** → **Add Integration**
3. Search for **Home Tasks**
4. Click **Add Service**
5. Choose **Link an external todo list**
6. Select the todo entity from the dropdown
7. The external list is now available in the card editor

**Supported providers**

| Provider | Synced with the provider |
|----------|--------------------------|
| **[Todoist](https://www.home-assistant.io/integrations/todoist/)** | Nearly everything: title, status, notes, due date & time, priority, labels, order, sub-tasks, assignee, recurrence, reminders |
| **[CalDAV](https://www.home-assistant.io/integrations/caldav/)** (Nextcloud, Baïkal, …) | Title, status, notes, due date & time, priority, tags, sub-tasks |
| **[Google Tasks](https://www.home-assistant.io/integrations/google_tasks/)** | Title, status, notes, due date, order |
| **[Local To-do](https://www.home-assistant.io/integrations/local_todo/)** | Title, status, notes, due date |
| **[Bring!](https://www.home-assistant.io/integrations/bring/)** | Title, status, notes |
| **[Shopping List](https://www.home-assistant.io/integrations/shopping_list/)** | Title, status |

Anything a provider can't store — priority, tags, sub-tasks, reminders, recurrence, pictures — Home Tasks keeps locally, so **every feature works on every list**, including events, calendar and sensors. Any other integration with standard `todo.*` entities should work too.

- **Recurrence** runs in Home Tasks for providers that have none; Todoist keeps its own.
- **Google Tasks** — Google's API has no due times and no recurrence ([open issue](https://issuetracker.google.com/issues/36759725)); the recurrence in Google's web UI never reaches the API. Use Home Tasks' recurrence instead.
- **Todoist** — Home Tasks talks to the Todoist API directly, with the token of your existing Todoist integration; no extra setup. Not synced: comments, attachments, Todoist sections, task duration, label colors, deadlines, favorites and saved filters.
- **CalDAV** — sub-tasks are the server's own (`RELATED-TO`), so apps that use this standard show the same ones:
  - Home Tasks shows a title and a checkbox per sub-task, on one level: a sub-task's sub-tasks are listed under the same task. What else the server knows about them stays there.
  - A column with `show_sub_tasks: false` shows them as tasks of their own. Events, sensors, the calendar and day plans only have the tasks above them.
  - Sub-tasks you already had in Home Tasks stay local, new ones go to the server. Their order is kept locally.
  - CalDAV has no levels above high: *urgent* and *critical* reach the server as high, and Home Tasks remembers which one it was.
  - Changes made in another app arrive when Home Assistant looks at the server, every 15 minutes.
- **Bring!** — renaming an item makes a new one in Bring!. Home Tasks takes what it keeps locally over to it — tags, reminders, recurrence, its place on a day plan.

### Day Plans

A day plan is a view across your lists: for today and the days after it, which
tasks are meant for which day, and in what order. The tasks stay in their
lists — the plan only refers to them. Checking a task off in its list shows on
the plan, and taking a task off the plan leaves the task as it is.

1. Go to **Settings → Devices & Services → Add Integration → Home Tasks**
2. Select **"Create a day plan"** and name it (e.g. *Today*)
3. Optional: **Configure** on the plan's entry — or in the day plan card's editor, which offers the same settings

| Setting | Default | What it does |
|---------|---------|--------------|
| Lists | all | The lists the plan may show tasks from — e.g. only your work lists. Lists added later belong to an "all lists" plan automatically. A chosen list that is deleted later keeps limiting the plan (shown as *Deleted list*) until you take it out |
| Workdays | every day | The days the plan has. Other days are skipped: with Monday–Friday, the day after Friday is Monday |
| Show tasks with a due date on their day | on | A task with a due date is on its day without being planned. Overdue tasks are on today; a task due on a day off is on the workday before it. Such a task can be moved to another day, but not taken off the plan |
| Show recurring tasks on the days of their coming rounds | off | A recurring task is also on each day its coming rounds fall on — the daily chore on every day of the plan — without being planned. A forecast: done late, a "from completion" series moves its coming rounds. Rounds on a day off are left out. Only the first open row ticks the task off; a later one can be taken off its day. Needs the setting above |
| Unfinished tasks of the last planned day | offer | `get_day_plan` offers them as `carry_over` while nothing is planned for today — or they come over automatically, or not at all |

A plan covers its current day and the six plan days after it. From today on a
task sits on one day only: planning it for another day moves it. A recurring
task can sit on several days, once per day — the daily chore on each of the
coming days. Its first open day is the one to tick off; the later ones show
that it repeats. Once done, it can be planned again from the day it comes
back, and it already shows on its next due day. With *coming rounds* on, a
recurring task needs no planning at all: it is on every day it falls on. Past days are
kept for two weeks. A task keeps its day when it moves to another list, and
when a provider gives it a new ID — Bring! does that on a rename.

Show a plan with the [day plan card](https://github.com/L3t4l3s/home-tasks#day-plan-card), and
fill it there, with the [plan services](https://github.com/L3t4l3s/home-tasks#day-plan-services), or let an
[assistant](https://github.com/L3t4l3s/home-tasks#ai-assistants) do it. In a list card, a task
of a list that a plan draws from has **Plan for…** in its details.

### AI assistants

Home Tasks offers AI assistants **sets of tools**. With them an assistant can
do what you do in the cards and what automations do with the services: read
and add tasks; change, complete, move, duplicate, order and delete them, with
priorities, tags, assignees, sub-tasks, reminders and recurrence; keep a
list's sections and defaults; and fill a day plan. Plain to-do entities give
it none of that. A set reaches nothing until you hand it to an assistant.

| Set | What it reaches |
|-----|-----------------|
| **Home Tasks** | All your lists and all day plans |
| **One per [day plan](https://github.com/L3t4l3s/home-tasks#day-plans)**, named after the plan | The plan and the lists it draws from, nothing else. A plan over your work lists gives an assistant your work tasks and not the house |

Adding or removing a list or a plan, and a plan's settings, stay in Home
Assistant's settings.

The tools are marked as reading, changing or deleting, which Home Assistant's
MCP Server passes on: a read-only connection gets `get_lists`, `get_tasks`,
`get_task` and `get_plan` only, and a client can ask before it runs a tool
that deletes.

| Tool | What it does |
|------|--------------|
| `home_tasks__get_lists` | Reads the lists: kind, open tasks, sections, fixed tags, the defaults for new tasks — and the day plans with their lists |
| `home_tasks__get_tasks` | Reads tasks with all fields. Filters: lists, status, tag, person, due |
| `home_tasks__get_task` | Reads all of one task: also its reminders, how it recurs, its section, its picture and its recent history |
| `home_tasks__add_task` | Creates a task — with notes, due date, priority, tags, assignees, sub-tasks, section, reminders, recurrence, position, picture |
| `home_tasks__update_task` | Changes fields of a task; `null` clears a due date, a priority, the notes, the section or the picture and switches recurring off |
| `home_tasks__complete_task` / `reopen_task` | Marks a task as done, or opens it again |
| `home_tasks__delete_task` | Deletes a task for good; the assistant is told to use it only when asked to delete |
| `home_tasks__move_task` | Moves a task to another list |
| `home_tasks__duplicate_task` | Makes an open copy of a task, optionally for another person |
| `home_tasks__reorder_tasks` | Puts the tasks of a list in order |
| `home_tasks__add_sub_task` / `update_sub_task` / `remove_sub_task` | Adds a sub-task, renames it or ticks it off, removes it |
| `home_tasks__add_section` / `update_section` / `delete_section` | Adds a section to a list, renames or moves it, deletes it (its tasks stay) |
| `home_tasks__set_list_defaults` | Sets what new tasks of a list get, its fixed tags and how early recurring tasks come back |
| `home_tasks__get_plan` | Reads a plan, 1–7 days |
| `home_tasks__set_plan` | Sets the working order of a day and its note (`merge` or `replace`) |
| `home_tasks__plan_task` | Puts one task on a day, or moves it there (a recurring task is added) |
| `home_tasks__unplan_task` | Takes a task off the plan, or a recurring task off one day |

The plan tools are there when there is a plan. In the **Home Tasks** set they
take the plan's name as `plan` when there are several.

Two ways to hand a set to an assistant:

- **A conversation agent in Home Assistant**: in the agent's settings (the
  configuration of your AI integration), choose **Home Tasks** or a plan
  among the tools it may use — next to Assist, or instead of it.
- **An assistant outside Home Assistant**, through the
  [Model Context Protocol Server](https://www.home-assistant.io/integrations/mcp_server/)
  integration. There every set of tools has its own address, listed under
  **Settings → System → AI**: `/api/mcp/home_tasks` for Home Tasks, and
  `/api/mcp/home_tasks-<entry ID>` for a plan. Point the assistant's
  connector at that address and it gets that set and nothing else. It needs
  the access token of an administrator account.

Along with the tools the assistant is told how the lists work and, in a set
with a plan, how to plan a day: keep what is already on today, treat due and
overdue tasks as fixed points, fill up in working order and write with
`merge`, so that nothing you planned yourself gets lost. A morning briefing
is then one automation:

```yaml
automation:
  - alias: Plan my day
    triggers:
      - trigger: time
        at: "07:30:00"
    actions:
      - action: conversation.process
        data:
          agent_id: conversation.my_agent   # an agent that has the plan's tools
          text: Plan my day.
```

### Task pictures and AI generation

Turn pictures on per list with `show_images: true` (card editor → *Images*). Then the task details offer:

- **Pick** — any file from your Home Assistant `media/` sources
- **Generate** — a picture from the task title, by an [`ai_task`](https://www.home-assistant.io/integrations/ai_task/) entity
- **Remove** — the × on the thumbnail

To generate pictures, set the AI entity in the card editor under *Images*, or in YAML:

```yaml
type: custom:home-tasks-card
image_generation:
  entity_id: ai_task.openai          # any ai_task.* entity (OpenAI, Gemini, …)
  prompt_prefix: "Minimalist icon of" # optional, prepended to every prompt
columns:
  - list_id: "your-list-id"
    show_images: true
    auto_generate_image: true        # generate automatically on task creation
```

> The main **Model** of your AI entity must be a text/vision model; the actual image model is configured in the AI integration's *image generation* option. `auto_generate_image` only runs when `show_images` is on **and** an `image_generation` entity is set.

**Automatic pictures** — with `auto_generate_image`, the integration draws a picture for every new task of the list on its own, however it was added (voice, automation, recurrence), no open dashboard needed. A failed generation is not retried; the task shows a placeholder, and the generate button tries again. The card editor's *Images* section shows the queue.

Pictures are stored in `config/www/home_tasks/` and reused for every task with the same title, in every list. A list can opt out under *Images* → **Share images with other lists**, e.g. when each child has their own list with their own pictures.

---

## Card Configuration

There are two card types: the list card (**Home Tasks: List** in the card picker, `custom:home-tasks-card`), whose options come first, and the [day plan card](https://github.com/L3t4l3s/home-tasks#day-plan-card) (**Home Tasks: Day plan**, `custom:home-tasks-day-plan-card`). When you add a card by entity, Home Assistant offers them too: the list card for any entity of a list (also for a provider's todo entity linked to Home Tasks), the day plan card for a plan's *Open Items* sensor. Each list and each plan is a service in Home Assistant (*Settings → Devices & services → Home Tasks*), which holds its entities together; put a list in an area there, and its entities are in it. All options are available in the visual card editor. The examples below cover the most common setups.

<center>

<p align="center">
  <img src="https://raw.githubusercontent.com/L3t4l3s/home-tasks/main/docs/Card-editor.png" width="700" alt="The visual card editor">
</p>

</center>

### Column option reference

Each entry in `columns` of the list card accepts the following options.

| Option | Default | Description |
|--------|---------|-------------|
| `list_id` | — | The native list to display (use this **or** `entity_id`) |
| `entity_id` | — | An external todo entity to display (use this **or** `list_id`) |
| `title` | List name | Custom column title |
| `icon` | — | MDI icon shown next to the column title (e.g. `mdi:home`) |
| `view_mode` | `list` | Layout: `list` (detailed rows) or `tiles` (image grid) |
| `list_columns` | `1` | List view: lay a list's tasks out in up to 4 columns (section headers stay full width, an opened task spans the row). Columns stay at least `list_column_min_width` wide (default 160px — two fit on a phone), so narrow screens fall back to fewer |
| `list_column_min_width` | `160` | List view with `list_columns`: minimum column width in px (80–600) before the card drops to fewer columns |
| `tile_size` | `medium` | Tiles view: `small` (80px), `compact` (100px), `medium` ("Normal", the built-in size: 140px), `large` (200px), or a minimum tile width in px (60–400). `compact: true` does not change it |
| `default_filter` | `all` | Initial filter: `all`, `open`, `done`, `due_soon` or `overdue` (the last two need their filter button on) |
| `default_sort` | `manual` | Initial sort: `manual`, `due`, `priority`, `title`, or `person` |
| `five_priorities` | `false` | Offer two more priority levels, 4 (urgent) and 5 (critical), next to low/medium/high (1-3). Existing tasks keep their level; the services and the WebSocket API always accept 1-5. Todoist-linked lists map 4 and 5 to Todoist's top level |
| `overdue_first` | `false` | Open overdue tasks lead the list — oldest due date first — whatever the sort; completed tasks stay at the bottom. Works within each section. With manual sort, an overdue task stays on top even when dragged; the position you drag it to applies once it's no longer overdue |
| `compact` | `false` | Compact mode for denser task rows |
| `hide_empty_sections` | `false` | List view: hides sections that currently have no visible tasks. Active filters and tag/person chips decide what counts as visible. Set in the editor under *Display* → *Card*, right below *Compact* |
| `auto_delete_completed` | `false` | Automatically delete completed tasks |
| `confirm_complete` | `false` | Ask for confirmation before marking a task as completed (guards against accidental taps on touch devices) |
| `tap_to_complete` | `false` | List view: tapping anywhere on a task row completes it (or reopens a done one), like a tile; the chevron on the right opens the details, where the title is edited. Works together with `confirm_complete`. Tiles always behave this way |
| `visibility` | — | Show the column only while conditions hold: the conditions of a card's own **Visibility** tab (user, screen, time, location, state, numeric state, template, sun, zone, device, view columns, and/or/not). See [Showing a column under conditions](https://github.com/L3t4l3s/home-tasks#showing-a-column-under-conditions) |
| `filters.assignees` | — | Show only tasks of these people: `person.*` entities, `current_user` (the person of whoever views the dashboard) and `unassigned` (tasks nobody has). Set in the visual editor under *Filters* → *Limit to people* |
| `filters.labels` | — | Show only tasks with one of these tags |
| `max_height` | — | Maximum height of the task list in px; the list scrolls internally while title, add-task row and filters stay fixed (e.g. `max_height: 350`). Unset/0 = grows with content. In a *sections* dashboard prefer the card's **Layout** tab: a fixed number of rows makes the card fill exactly that height and scroll its list the same way |
| **Header / chrome** | | |
| `show_title` | `true` | Show/hide the column title |
| `show_progress` | `true` | Show/hide the task progress counter |
| `show_add_task` | `true` | Show/hide the "add task" input row (set `false` for a read-only display) |
| `show_add_due` | `false` | Show a due date (+ time) row under the add-task input so a due date can be set while creating the task; leave it empty to create without one. Hidden for external lists whose provider can't store due dates |
| `show_add_details` | `false` | A second button (✎) next to + that opens a **draft** under the add field (also with the field still empty) with the same detail fields as a task (in your `detail_order`, honouring the `show_*` switches), filled with the list's defaults and the add row's due date. A default you remove in the draft stays off. Sub-tasks, images and the history come once the task exists. While it is open, the add field is the draft's title (no search) and the add row's due-date inputs give way to the draft's own. Nothing is created until *Add*, + or Enter; *Cancel*, Escape or ✎ again closes it and keeps the title, the field's clear × discards it. Without a draft, + and Enter still quick-add. (The add field also has a clear × while it holds text.) |
| `show_voice` | `true` | Show/hide the voice-input mic button on the add-task row |
| `show_task_search` | `true` | Live-search while typing (or dictating) in the add-task row: the column shows matching tasks — open and completed, across all sections — so you spot a task you already have instead of adding a duplicate. Escape, adding the task, or ticking off a match ends the search |
| `show_sort` | `true` | Show/hide the sort button |
| `show_filters` | `true` | Show/hide the All / Open / Done filter buttons |
| `show_tag_chips` | `true` | Show/hide the tag filter chips in the header |
| `person_filter` | `name` | How the person filter row in the header shows people: `off`, `picture` (profile picture only), `name`, `both`. Replaces `show_person_chips` |
| `show_due_soon_filter` | `false` | Enable the "Due Soon" filter button |
| `due_soon_days` | `7` | Days ahead for the "Due Soon" filter (0–90, 0 = due today only) |
| `hide_overdue` | `false` | Hide overdue tasks in the "Due Soon" filter (overdue shown by default) |
| `show_overdue_filter` | `false` | Enable the "Overdue" filter button: open tasks whose due date has passed. With `default_filter: overdue` and `show_filters: false`, a column shows only what is late — next to one with `due_soon_days: 0` and `hide_overdue` for today's tasks |
| **Per-task fields** | | |
| `show_images` | `false` | Show task images (tile background / list thumbnail) |
| `auto_generate_image` | `false` | Auto-generate an image with AI when a task is created (needs `show_images` + a card-level `image_generation` entity). Works on native and external lists; on an external list the image follows once the provider has assigned the task its id |
| `show_tile_title` | `true` | (Tiles view) Show the title overlay on each tile |
| `show_notes` | `true` | Show/hide the notes field |
| `show_sub_tasks` | `true` | Show/hide sub-tasks |
| `show_assigned_person` | `true` | Show/hide person assignment |
| `hidden_persons` | — | List of `person.*` entities not offered for assignment in this card (e.g. a system or visiting person). Someone already assigned to a task stays visible. Set in the visual editor under *Selectable people*: only the highlighted people are offered |
| `person_badge` | `name` | How the assigned person is shown on a task row: `off`, `picture`, `name`, `both`. Replaces `badge_person`. The picture is the person entity's Home Assistant profile picture; people without one get their initials |
| `show_priority` | `true` | Show/hide priority field and badge |
| `show_section` | `true` | Show/hide the section field in the task details (only shown when the list has sections) |
| `show_tags` | `true` | Show/hide tags, badges, and filter chips |
| `show_due_date` | `true` | Show/hide due date and time |
| `show_reminders` | `true` | Show/hide reminders |
| `show_recurrence` | `true` | Show/hide recurrence settings |
| `detail_order` | — | Order of the task-details fields, e.g. `[due_date, person, reminders, recurrence, notes]`. Keys: `notes`, `sub_tasks`, `person`, `section`, `priority`, `tags`, `due_date`, `reminders`, `recurrence`, `history`, `images`; fields not listed follow in the default order. In the visual editor, the arrows next to each field in *Task features* set it |
| `show_history` | `false` | Show/hide the task change history |
| `badge_priority` / `badge_progress` / `badge_due` / `badge_recurrence` / `badge_tags` / `badge_reminders` | `true` | Show/hide the corresponding chip on task rows without disabling the feature itself — e.g. keep reminders active but hide their chip (`badge_reminders: false`). The matching `show_*` switch still controls the feature (detail editor + chip) |
| `show_move` | `true` | Show/hide the Move button in the task details (moves a task to another list, next to Duplicate / Delete) |

### Showing a column under conditions

One card can look different for each person in the household. Two settings make that, per column:

- **Current user** in *Filters* → *Limit to people* (`filters.assignees: [current_user]`): the column shows the tasks of whoever is signed in, found through the person their Home Assistant user belongs to. Together with *Unassigned* it shows their tasks and the unclaimed ones. The filter only decides what shows: to have new tasks go to whoever adds them, pick *Current user* among the list's default assignees (card editor → *Defaults*). A user without a person (a wall tablet's account, say) sees none of the people's tasks.
- **Visibility** (`visibility:`): the column shows only while all its conditions hold. The card editor has the same Visibility editor as a card's own Visibility tab, which picks people by name. A state or numeric state condition without an entity reads the column's list (a linked column's to-do entity); *view columns* reads the columns of the sections view the card is in. While the dashboard is edited every column shows, the hidden ones dimmed. With one column left, the card looks like a card of one column; with none, the card hides.

```yaml
type: custom:home-tasks-card
columns:
  - list_id: household
    title: My tasks
    filters:
      assignees: [current_user, unassigned]
  - entity_id: todo.work
    visibility:
      - condition: user
        users: [8a1c3f2e9b0d4c6a]
      - condition: state
        entity: input_boolean.vacation
        state: "off"
  - list_id: shopping
    visibility:
      - condition: screen
        media_query: "(min-width: 1024px)"
```

Conditions are judged as Home Assistant judges a card's: user, screen, time and location in the browser, everything else by Home Assistant itself (2026.10 and newer). On an older Home Assistant, state and numeric state are judged in the browser and the conditions only Home Assistant can judge keep the column hidden.

For a card per person, one column with *Current user* is enough. A column per person, each with a *user* condition, does the same and lets every column have settings of its own: each person then sees what looks like a card of their own.

This tidies what each person sees; it is not access control. Anyone signed in to Home Assistant can still open every list.

### Card-level option reference

These options live at the **root** of the list card's config, not inside a column.

| Option | Default | Description |
|--------|---------|-------------|
| `columns` | — | List of column configs (required) |
| `title` | — | Optional card title shown above the columns |
| `image_generation.entity_id` | — | An `ai_task.*` entity used to generate task images |
| `image_generation.prompt_prefix` | — | Text prepended to every AI image prompt (e.g. `Minimalist icon of`) |
| `grid_options` | — | Standard HA grid sizing (e.g. `columns: 36`, `rows: auto`) |

The old flat format (`list_id` at root level) is still supported and migrated automatically.

### Day plan card

A card type of its own, **Home Tasks: Day plan** in the card picker
(`custom:home-tasks-day-plan-card`), next to the list card (**Home Tasks:
List**, `custom:home-tasks-card`). It shows a [day plan](https://github.com/L3t4l3s/home-tasks#day-plans):
one column per day, the current day first with its focus note and progress.

<p align="center">
  <img src="https://raw.githubusercontent.com/L3t4l3s/home-tasks/main/docs/Day-plan.png" width="820" alt="A work week as a day plan: three days with tasks from a work list and a clients list">
</p>

Its editor is laid out like a list
column's: the plan on top, below it the sections *Display* — the number of
days, a compact mode, the plan's **workdays** Monday to Sunday (any days,
for a part-time week too), and switches for the date, the progress bar and
the focus line of a day — *Task features* — which fields an open row
shows and in which order, as for a list — and *Lists*, the **lists the plan
draws from**. The lists and the workdays are settings of the plan
itself: they are saved at once, and they also apply
to other cards showing the plan and to the plan's tools for assistants
(administrators only).

For administrators the editor — the list card's as well — has a link
**Create a new list or day plan**. It opens the Home Tasks page of Home
Assistant's settings in a new tab — **Add service** there makes the list or
the plan; back in the editor, it can be picked. A day plan card that finds no
plan shows the same link.

```yaml
type: custom:home-tasks-day-plan-card
plan: <entry ID of the plan>   # not needed when there is only one plan
days: 5                        # 1–7 day columns; 1 = today only
```

| Option | Default | Description |
|--------|---------|-------------|
| `plan` | the only plan | Entry ID of the plan to show; the card picker and the visual editor fill it in |
| `days` | `1` | How many plan days to show, 1–7. Days off (see the plan's workdays) are skipped |
| `title` | — | Optional card title above the days |
| `show_date` | `true` | The date next to a day's name ("Today, 14 Nov") |
| `show_progress` | `true` | The progress bar of the current day |
| `show_focus` | `true` | The focus line of a day. Off hides it altogether, also a focus that is set |
| `compact` | `false` | Denser rows and day headers |

- **Rows** are tasks of your lists, in the working order of the day. A row's
  number takes the place of the checkbox: tap it to complete the task. A
  completed task stays on its day, struck through; a tap on its tick takes
  the completion back. A recurring task that has already been opened for
  its next round stays done on the day too — there a tap takes back the
  day's "done" only: the row is open on the day again, the task and its
  next due date are left as they are. A recurring task on several days has a
  repeat icon in place of the number on its later days: those rounds are
  not due yet, and the icon ticks nothing off. Moving or removing such a row
  moves or removes that day's row only — also a coming round the plan shows
  by itself (plan setting *coming rounds*).
- **Tap a row** to open the task's details — the same editor as in its list.
  Right at the top are the plan's own actions: to the next day, to another
  day, off the plan. Tasks that are on a day through their due date can be
  moved, but not taken off — the row says so where the button would be.
- **Drag** a row to reorder the day, or onto another day to re-plan it.
- **Plan a task** under a day searches the open tasks of the plan's lists;
  the lists show as chips under the search field to narrow it down.
- **The focus note** of a day is edited by tapping it.
- When nothing is planned for today yet and the last planned day has open
  tasks left, the card offers to **carry them over** (plan setting
  *Unfinished tasks of the last planned day*).

What a row shows is set with the [column options](https://github.com/L3t4l3s/home-tasks#column-option-reference)
that deal with tasks — `show_priority`, `show_tags`, `person_badge`,
`compact`, `detail_order` and so on — at the root of the card config. The
visual editor sets the fields of an open row (*Task features*); the badges on
a row are YAML. The options that shape a list (filters, sort, sections,
add-task row, tiles) have no effect here, and neither has `columns`.

### List defaults

Each list — native or linked — can preset new tasks (card editor → *Defaults*): assignees, reminders, tags, priority and section. They apply however a task is created: card, voice, service or `todo.add_item`; values given when creating it win. Among the assignees, *Current user* (`current_user`) is the person of whoever creates the task — from the card, a service call or an assistant on their behalf; an automation, or a user no person belongs to, leaves it out. The same place sets:

- **Fixed tags** — always suggested in the tag input, and a near-miss typo (`kitchn`) offers the fixed tag instead
- **Reopen early** — a list-wide lead for recurring tasks ([Tasks](https://github.com/L3t4l3s/home-tasks#tasks))
- **Reopen recurring tasks right away** — a ticked-off recurring task comes back half a minute later instead of waiting as done, its due date already on the next occurrence. The half minute is there to untick a tick by mistake, which puts the due date back. For every recurring task of the list, the waiting ones too; the reopen lead has nothing to do then and is hidden. Not on lists whose provider runs the recurrence itself (Todoist)
- **Order in Home Assistant's to-do list** — native lists: how the list's `todo` entity is sorted ([Entities](https://github.com/L3t4l3s/home-tasks#entities))

The settings that belong to the list itself — the order of its to-do entity, *Share images with other lists*, the fixed tags and both reopen settings — are also on **Configure** on the list's entry (**Settings → Devices & Services → Home Tasks**). Card editor and dialog read and write the same values.

### Styling

**card-mod** works on this card — a plain `style:` string is applied inside the card's shadow DOM, so you can target its classes directly:

```yaml
type: custom:home-tasks-card
columns:
  - list_id: ...
card_mod:
  style: |
    .task-title { font-size: 16px !important; }
```

For a theme-wide setting, the task title also exposes CSS custom properties that you can set in a [Home Assistant theme](https://www.home-assistant.io/integrations/frontend/#defining-themes) — or per card via card-mod with `:host { --ht-task-title-font-size: 16px; }` (fallbacks equal the defaults):

| Variable | Default |
|----------|---------|
| `--ht-task-title-font-family` | inherited |
| `--ht-task-title-font-size` | `14px` |
| `--ht-task-title-font-weight` | inherited |
| `--ht-task-title-color` | theme text color |

```yaml
# themes.yaml
my_theme:
  ht-task-title-font-family: "'Comic Neue', cursive"
  ht-task-title-font-size: 16px
```

---

### Use Cases

<table>
<tr>
<td width="50%" valign="top">

#### 🏠 Household

<img src="https://raw.githubusercontent.com/L3t4l3s/home-tasks/main/docs/Household-full.png" alt="Household list">

Full-featured list for shared household tasks — priorities, due dates, person assignment, and recurrence keep everything organized. Default filter `open` keeps the view focused.

```yaml
type: custom:home-tasks-card
columns:
  - list_id: "your-list-id"
    default_filter: open
```

</td>
<td width="50%" valign="top">

#### 🛒 Shopping List

<img src="https://raw.githubusercontent.com/L3t4l3s/home-tasks/main/docs/Shopping-list.png" alt="Shopping list grouped in sections">

Minimal and fast — just items and checkboxes. Completed entries disappear immediately. All metadata fields hidden to reduce clutter.

```yaml
type: custom:home-tasks-card
columns:
  - list_id: "your-list-id"
    auto_delete_completed: true
    show_notes: false
    show_sub_tasks: false
    show_assigned_person: false
    show_priority: false
    show_tags: false
    show_due_date: false
    show_reminders: false
    show_recurrence: false
    show_sort: false
```

</td>
</tr>
<tr>
<td width="50%" valign="top">

#### 🍽️ Meals (Tile View)

<img src="https://raw.githubusercontent.com/L3t4l3s/home-tasks/main/docs/meals.png" alt="Meals in tile view with pictures">

A visual board in [tile view](https://github.com/L3t4l3s/home-tasks#dashboard-cards) — each task is a card with its (optionally AI-generated) image. Great for meal plans, recipes, or anything where the picture matters. Tap to complete, long-press for details.

```yaml
type: custom:home-tasks-card
columns:
  - list_id: "your-list-id"
    title: Meals
    icon: mdi:silverware-fork-knife
    view_mode: tiles
    show_images: true
```

</td>
<td width="50%" valign="top">

#### 🎒 Kids Chores

<img src="https://raw.githubusercontent.com/L3t4l3s/home-tasks/main/docs/usecase-chores.png" alt="Kids chores in tile view with comic-style images">

Kid-friendly [tile view](https://github.com/L3t4l3s/home-tasks#dashboard-cards) — each chore is a picture card with a playful, AI-generated comic image (prompt prefix `Comic style illustration for kids:`). Tap to complete. Person assignment and weekday recurrence still run underneath.

```yaml
type: custom:home-tasks-card
columns:
  - list_id: "your-list-id"
    title: Kids Chores
    icon: mdi:school
    view_mode: tiles
    show_images: true
```

</td>
</tr>
<tr>
<td width="50%" valign="top">

#### External: Nextcloud CalDAV

Display a Nextcloud todo list in the Home Tasks card. Title, status, notes, due date, priority, tags and sub-tasks are the ones on the server.

```yaml
type: custom:home-tasks-card
columns:
  - entity_id: "todo.nextcloud_tasks"
    title: Nextcloud Tasks
    icon: mdi:cloud-sync
    show_priority: true
    show_tags: true
    show_sub_tasks: true
    show_assigned_person: false
    show_reminders: false
    show_recurrence: false
```

</td>
<td width="50%" valign="top">

#### Mixed: Native + External

Combine a native Home Tasks list with a synced Google Tasks list on the same card. Each column is independently configured.

```yaml
type: custom:home-tasks-card
columns:
  - list_id: "your-native-list-id"
    title: Home
    icon: mdi:home
  - entity_id: "todo.google_tasks_my_tasks"
    title: Google
    icon: mdi:google
```

</td>
</tr>
</table>

---

### Multi-Column Example: Kanban Board

<center>

<p align="center">
  <img src="https://raw.githubusercontent.com/L3t4l3s/home-tasks/main/docs/Multi-column-kanban.png" width="820" alt="Multi-column Kanban board">
</p>

</center>

Multiple lists displayed side-by-side on a single card. Tasks can be dragged between columns. Extend `grid_options` to give the card more horizontal space.

```yaml
type: custom:home-tasks-card
title: Kanban Board
columns:
  - list_id: "your-list-id1"
    auto_delete_completed: true
    show_recurrence: false
  - list_id: "your-list-id2"
    show_recurrence: false
  - list_id: "your-list-id3"
    show_recurrence: false
grid_options:
  columns: 36
  rows: auto
```

---

## Automations

### Events

| Event | Description |
|-------|-------------|
| `home_tasks_task_created` | Fired when a task is created |
| `home_tasks_task_completed` | Fired when a task is marked as done |
| `home_tasks_task_due` | Fired when a task's due date is today (once per day) |
| `home_tasks_task_overdue` | Fired when a task is past its due date (once per day) |
| `home_tasks_task_assigned` | Fired when a task's assignees change — including tasks *created* with an assignee (explicitly, via the list default, or by duplicating for another person); `previous_person` is `null` in that case. Also carries `previous_persons` (everyone assigned before) and `added_persons` (the people new to the task — the ones to notify). It also fires when only a co-assignee is added or removed and `assigned_person` stays the same, so an automation that notifies on this event should send to `added_persons`, not to `assigned_person` |
| `home_tasks_task_reopened` | Fired when a task is reopened (manually or by recurrence) |
| `home_tasks_task_reminder` | Fired at the configured offset before a task's due time |

All events include: `entry_id`, `task_id`, `task_title`, `list_name`, and (if set) `assigned_person` (the primary assignee), `assigned_persons` (everyone assigned, primary first), `due_date`, `due_time`, `priority`, `notes` (truncated to 255 chars), `tags`.
Events for external lists additionally include `entity_id` (the external todo entity).
The `home_tasks_task_reminder` event additionally includes `reminder_offset_minutes`.
The `home_tasks_task_reopened` event additionally includes `reopened_by: recurrence` when the task's recurrence opened it for its next occurrence, rather than somebody un-ticking it.
The `home_tasks_task_completed` event additionally includes who ticked the task off, when a user did — from the card, the HA todo entity's actions (Companion App, `todo.update_item`) or a service called by a user: `completed_by` (the user's name, as in the task history), `completed_by_user_id`, and `completed_by_person` (the `person.*` linked to that user). The event runs in that user's context, so the logbook names them too. Completions by automations, by the recurrence, in a provider's own app or by an Assist voice command (Home Assistant's todo intents don't pass on who spoke) carry none of these fields.

### Services

Every task service works on a **linked list** too: name it with `list_name` as usual, or give its todo entity as `entity_id`. The provider stores what it can, Home Tasks keeps the rest.

#### `home_tasks.add_task`

| Field | Required | Description |
|-------|----------|-------------|
| `list_name` | * | Name of the list |
| `entry_id` | * | Config entry ID (alternative to `list_name`) |
| `title` | yes | Task title |
| `assigned_person` | no | Person entity ID (e.g. `person.ben`) |
| `assigned_persons` | no | Everyone the task is assigned to: comma-separated person entity IDs, the first being the primary (`assigned_person`). Overrides `assigned_person` |
| `due_date` | no | Due date (`YYYY-MM-DD`) |
| `due_time` | no | Due time (`HH:MM`, needs `due_date`) |
| `notes` | no | Notes text |
| `priority` | no | `1` (low) – `3` (high) |
| `tags` | no | Comma-separated tags (e.g. `"kitchen,daily"`) |
| `reminders` | no | Minute offsets before the due moment, comma-separated or list (e.g. `"60, 0"`; `0` = at due time). An explicitly empty value creates the task without reminders even when the list has default reminders |
| `sub_tasks` | no | Sub-task titles as a list (e.g. `["Milk", "Bread"]`), created unchecked |
| `section` | no | Section name (or id); left out, the list's default section applies |
| `image_url` | no | A picture: `https://…`, `/local/…` or a `media-source://` id. A media-source id or an internal HA path is copied to `/local/home_tasks` so every device can load it; a URL is kept as given |
| `generate_image` | no | `true` draws the picture with the AI task entity of the list's card, like the card's button (not together with `image_url`) |
| `position` | no | `top` or `bottom` of the list's manual order (default: bottom); in the card that is within the task's section |
| `recurrence_…` | no | Make it recurring — see [Recurrence fields](https://github.com/L3t4l3s/home-tasks#recurrence-fields) |

Returns (with `response_variable`) the new task's `task_id` and the
`list_name`, so a script can go on working with the task it just created.

#### `home_tasks.add_task_from_text`

Create a task from a spoken-style sentence — made for voice (see the
[add-by-voice blueprint](docs/view-assist/README.md#4-add-tasks-by-voice-optional)).
Clauses at the end of the text fill the fields, in any order; everything else
is the title. A clause only counts when it really parses, so "look for the
keys" stays a title.

| Clause | Examples (English / German) |
|--------|-----------------------------|
| Person — only people that exist, full or unique first name | `for Anna` / `für Anna` |
| Priority | `with high priority`, `low priority`, `priority high` / `mit hoher Priorität`, `Priorität hoch` |
| Due date | `today`, `tomorrow`, `the day after tomorrow`, `due Friday`, `next Monday`, `in 3 days`, `in two weeks`, `in a month`, `in a year`, `on 5 October` / `heute`, `morgen`, `übermorgen`, `am Freitag`, `nächsten Montag`, `in drei Tagen`, `in zwei Monaten`, `in einem Jahr`, `am 5. Oktober`, `bis zum 5.10.` |
| Time (a time alone means today, or tomorrow if already past) | `at 5 pm`, `at 17:30`, `at noon` / `um 17 Uhr`, `um 9:30` |

A weekday on its own ("due Friday", "am Freitag") is the next one, today
included; "next Friday" is never today. Numbers can be digits or words up
to 999 ("in sixty days", "in einundzwanzig Tagen"); "in a month" keeps the
day of the month, or takes the month's last day when it has fewer.

| Field | Required | Description |
|-------|----------|-------------|
| `list_name` / `entry_id` / `entity_id` | * | The list, as for `add_task` |
| `text` | yes | The sentence, without the command in front of it |
| `language` | no | `en` or `de`; defaults to the Home Assistant language (other languages are read with the English words) |

Returns (with `response_variable`) `task_id`, `list_name`, `title`,
`assigned_person`, `person_name`, `priority`, `due_date`, `due_time`,
`language` and `details` — the understood fields as a phrase for a spoken
answer, e.g. `for Anna, high priority, due Friday 2 October at 17:00`.

#### `home_tasks.get_tasks`

Read a list's tasks with every Home Tasks field — what `todo.get_items` can't
return, since Home Assistant's todo items have no assignee or tags. Call it
with `response_variable`.

| Field | Required | Description |
|-------|----------|-------------|
| `list_name` / `entry_id` / `entity_id` | * | The list, as for `add_task` — or several, as a YAML list (e.g. `list_name: [Household, Garden]`), for one overview across lists |
| `status` | no | `open` (default), `completed` or `all` |
| `assigned_person` | no | Only tasks this person is one of the assignees of (e.g. `person.anna`) |
| `tag` | no | Only tasks with this tag (case-insensitive) |
| `due` | no | `today`, `overdue` or `today_or_overdue` |

Returns `list_name`, the list's fixed tags as `tag_catalog`, and `tasks`, in the card's order; each task has `id`,
`title`, `completed`, `completed_at`, `due_date`, `due_time`,
`assigned_person`, `tags`, `priority`, `notes`, `section_id`, `sub_items`
(`id`, `title`, `completed`), `recurrence_enabled`, the `list_name` and
`entry_id` of its list, and `last_changed` — when its history last recorded
something (its creation, a field change, a completion; sub-task edits don't
count).

With several lists, `tasks` holds them list after list in the order the lists
were named, and `lists` has each list's `list_name`, `entry_id` and
`tag_catalog` (the top-level `list_name` and `tag_catalog` are only there for
a single list). A linked list that cannot be read right now — its provider is
away, or the list is gone — does not fail the call: its entry in `lists`
carries an `error` and the other lists' tasks are returned.

A badge count of *my* tasks due today, as a trigger-based template sensor:

```yaml
template:
  - trigger:
      - trigger: time_pattern
        minutes: /5
      - trigger: event
        event_type: home_tasks_task_completed
    action:
      - action: home_tasks.get_tasks
        data:
          list_name: Household
          due: today
          assigned_person: person.anna
        response_variable: mine
    sensor:
      - name: Anna due today
        state: "{{ mine.tasks | count }}"
```

#### `home_tasks.update_task`

Update any field of an existing task, found by `task_id` or `task_title`. Only the provided fields change.

| Field | Required | Description |
|-------|----------|-------------|
| `list_name` | * | Name of the list |
| `entry_id` | * | Config entry ID |
| `task_title` | ** | Title of the task |
| `task_id` | ** | UUID of the task |
| `title` | no | New title |
| `due_date` | no | Due date (`YYYY-MM-DD`); empty (`""`) removes it, and the due time with it |
| `due_time` | no | Due time (`HH:MM`); empty (`""`) removes it |
| `notes` | no | Notes text |
| `assigned_person` | no | Person entity ID |
| `assigned_persons` | no | Everyone the task is assigned to: comma-separated person entity IDs, the first being the primary (`assigned_person`). Overrides `assigned_person` |
| `priority` | no | `1` (low) – `3` (high) |
| `tags` | no | Comma-separated tags — replaces the existing tags |
| `reminders` | no | Minute offsets before the due moment — replaces the existing reminders |
| `section` | no | Section name (or id); empty moves the task out of its section |
| `image_url` | no | A picture, as for `add_task`; empty removes it |
| `generate_image` | no | `true` draws a new picture, even when the task has one |
| `position` | no | `top` or `bottom` moves the task to that end of the list's manual order, within its section in the card |
| `recurrence_…` | no | Change the recurrence — see [Recurrence fields](https://github.com/L3t4l3s/home-tasks#recurrence-fields) |

#### Recurrence fields

`add_task` and `update_task` take the recurrence settings of the card's task
editor. Name only what you want set: the rest stays as it is, and settings
that belong to another unit are cleared, as in the card. Naming any of them
makes the task recurring; `recurrence_enabled: false` switches it off.

| Field | Description |
|-------|-------------|
| `recurrence_unit` | `hours`, `days`, `weeks`, `months` or `years` — needed when the task has never recurred |
| `recurrence_value` | Every how many units (`2` + `weeks` = every 2 weeks) |
| `recurrence_weekdays` | Weekly on these days, as a list or comma-separated (`mon` … `sun`); monthly, the one day for `recurrence_nth_week`. `[]` ends a weekday pattern |
| `recurrence_day_of_month` | Monthly on this day (`1`–`31` or `last`) |
| `recurrence_nth_week` | Monthly on the nth weekday (`1`–`4` or `last`), with one day in `recurrence_weekdays` |
| `recurrence_anniversary` | Yearly on this date (`MM-DD`) |
| `recurrence_anchor` | Without a fixed day: count from the `completion` (default) or the `due` date |
| `recurrence_start_date` / `recurrence_time` | Start date, and the time of day it becomes due |
| `recurrence_end_date` / `recurrence_max_count` | End after a date, or after a number of repetitions (one of them; empty = no end) |
| `recurrence_reopen_lead` | [Reopen early](https://github.com/L3t4l3s/home-tasks#list-defaults), in minutes, shorter than the interval — Home Tasks lists only. Left out, a task that starts recurring takes the list's default |
| `recurrence_enabled` | `false` switches recurrence off, keeping its settings for later |

A combination the card wouldn't offer — a day of month on a weekly task, a
lead as long as the interval — fails the call and changes nothing. On a
Todoist list the provider repeats the task itself, so there is no `due`
anchor and no fixed day on an every-2-months series.

```yaml
action: home_tasks.add_task
data:
  list_name: Household
  title: Bins out
  recurrence_unit: weeks
  recurrence_weekdays: [mon, thu]
  recurrence_time: "07:00"
  section: Outside
```

#### `home_tasks.move_task`

Move a task to another list — same as the card's Move button. Provide exactly one target. The task keeps its section when the target list has one of the same name (in the card too); `section` puts it somewhere else.

| Field | Required | Description |
|-------|----------|-------------|
| `list_name` | * | Name of the source list |
| `entry_id` | * | Config entry ID of the source list |
| `source_entity_id` | * | Linked external todo entity to move the task out of (requires `task_id`) |
| `task_title` | ** | Title of the task |
| `task_id` | ** | UUID of the task (required with `source_entity_id`) |
| `target_list_name` | *** | Name of the native target list |
| `target_entry_id` | *** | Config entry ID of the native target list |
| `target_entity_id` | *** | Linked external todo entity to move the task into |
| `section` | no | Section name (or id) in the target list; `""` puts the task in no section |

*\*\*\* Exactly one of the three target fields.*

#### `home_tasks.complete_task`

Provide `task_title`/`task_id` for a single task, or `tag` to complete all open tasks with that tag.

| Field | Required | Description |
|-------|----------|-------------|
| `list_name` | * | Name of the list |
| `entry_id` | * | Config entry ID |
| `task_title` | ** | Title of the task |
| `task_id` | ** | UUID of the task |
| `tag` | ** | Complete all open tasks with this tag |

#### `home_tasks.reopen_task`

Target by single task, person, tag, or a combination.

| Field | Required | Description |
|-------|----------|-------------|
| `list_name` | * | Name of the list |
| `entry_id` | * | Config entry ID |
| `task_title` | ** | Title of the task |
| `task_id` | ** | UUID of the task |
| `assigned_person` | ** | Reopen all completed tasks for this person |
| `tag` | ** | Reopen all completed tasks with this tag |

#### `home_tasks.assign_task`

| Field | Required | Description |
|-------|----------|-------------|
| `list_name` | * | Name of the list |
| `entry_id` | * | Config entry ID |
| `task_title` | ** | Title of the task |
| `task_id` | ** | UUID of the task |
| `person` | yes | Person entity ID |

#### `home_tasks.add_sub_task` / `update_sub_task` / `remove_sub_task`

Manage a task's sub-tasks, the same as the card does. On a linked Todoist
list they are Todoist's own sub-tasks; on other linked lists Home Tasks keeps
them. `add_sub_task` returns (with `response_variable`) `task_id` and the new
`sub_task_id`.

| Field | Required | Description |
|-------|----------|-------------|
| `list_name` / `entry_id` / `entity_id` | * | The list, as for `add_task` |
| `task_title` | ** | Title of the task |
| `task_id` | ** | ID of the task |
| `title` | add: yes, update: no | The sub-task's title; for `update_sub_task` its new title |
| `sub_task_title` | update/remove | Current title of the sub-task (case-insensitive) |
| `sub_task_id` | update/remove | ID of the sub-task, as `get_tasks` returns it (alternative to `sub_task_title`) |
| `completed` | no | `update_sub_task` only: `true` checks it off, `false` unchecks it |

When two sub-tasks share a title, `update_sub_task` changes the one not yet in
the requested state — ticking "Milk" twice ticks both.

```yaml
- action: home_tasks.update_sub_task
  data:
    list_name: Household
    task_title: Groceries
    sub_task_title: Milk
    completed: true
```

*\* Either `list_name` or `entry_id`. \*\* See individual service descriptions for required combinations.*

#### Day plan services

For [day plans](https://github.com/L3t4l3s/home-tasks#day-plans). Every one
takes `plan` — the plan's name or entry ID, not needed when there is only one
plan — and `date` (`YYYY-MM-DD`), which defaults to the plan's current day.
Tasks are named by their ID, as `get_tasks` returns it.

| Service | Fields | What it does |
|---------|--------|--------------|
| `home_tasks.get_day_plan` | `days` (1–7, default 1) | Returns `days`, each with `date`, `note` and `items` in working order. Call it with `response_variable` |
| `home_tasks.set_day_plan` | `items` (task IDs in order), `note`, `mode` | Sets a day's tasks and their order. `mode: merge` (default) keeps what is already on the day, after the tasks named; `replace` takes the rest off, except what is done or there through its due date |
| `home_tasks.plan_task` | `task_id`, `position` (`top` / `bottom`) | Puts one task on a day, or moves it there |
| `home_tasks.unplan_task` | `task_id`, `entry_id` (the task's list, only needed when two lists share the ID) | Takes a task off the plan; the task itself is not changed |

Each item of `get_day_plan` has `task_id`, the `entry_id` and `list_name` of its
list, `title`, `priority`, `tags`, `assigned_person`, `assigned_persons`,
`due_date`, `due_time`, `completed`, `preview` and `kind`: `planned` (put
there on purpose), `due` or `overdue` (there through its due date), or
`occurrence` (a coming round of a recurring task, with *coming rounds* on). A task completed
while it is on a day stays on that day as done — also a recurring one that has
opened again for its next round.

```yaml
- action: home_tasks.get_day_plan
  data:
    days: 5
  response_variable: plan
- action: home_tasks.set_day_plan
  data:
    items: ["{{ first_task_id }}", "{{ second_task_id }}"]
    note: "Focus: release"
```

### Example Automations

Count who gets things done — one [counter](https://www.home-assistant.io/integrations/counter/) helper per person (`counter.done_kevin`, `counter.done_anna`, …), bumped on every completion:

```yaml
automation:
  - alias: "Home Tasks: count completions per person"
    trigger:
      - platform: event
        event_type: home_tasks_task_completed
    condition:
      - "{{ trigger.event.data.completed_by_person is defined }}"
    action:
      - service: counter.increment
        target:
          entity_id: "counter.done_{{ trigger.event.data.completed_by_person.split('.')[1] }}"
```

Reset the counters weekly, feed them into a statistics card, or skip the
counters and chart the events straight from the logbook.

Send a notification when a reminder fires:

```yaml
automation:
  - alias: "Home Tasks: Reminder notification"
    trigger:
      - platform: event
        event_type: home_tasks_task_reminder
    action:
      - service: notify.mobile_app
        data:
          title: "Task reminder"
          message: "{{ trigger.event.data.task_title }} is due soon"
```

Reopen morning chores when a child arrives home:

```yaml
automation:
  - alias: "Reopen morning tasks for Ben"
    trigger:
      - platform: state
        entity_id: person.ben
        to: "home"
    action:
      - service: home_tasks.reopen_task
        data:
          list_name: "Kids Chores"
          assigned_person: person.ben
          tag: "morning"
```

Complete all weekend tasks on Monday morning:

```yaml
automation:
  - alias: "Complete weekend tasks"
    trigger:
      - platform: time
        at: "08:00:00"
    condition:
      - condition: time
        weekday: [mon]
    action:
      - service: home_tasks.complete_task
        data:
          list_name: "Household"
          tag: "weekend"
```

## View Assist

[View Assist](https://dinki.github.io/View-Assist/) turns tablets and old smart
displays into voice satellites with a screen. [`docs/view-assist/`](docs/view-assist/)
ships the pieces to put a Home Tasks list on one:

- **A view** — the full Home Tasks card as a View Assist panel view at `/view-assist/hometasks`, with satellite-friendly defaults (compact rows, confirm-before-complete, open tasks only, sorted by due date). A second variant picks the list per satellite at runtime.
- **A blueprint** — "show me my task list" makes the satellite say how many tasks are open and open the view. Sentences and spoken responses are configurable.
- **A reminders blueprint** — reminders and overdue tasks are announced on the satellites, open the view and leave a status-bar icon until the task is done. Satellites are chosen like in View Assist's own blueprints (all, specific, or a template — e.g. by assigned person or the satellite used last), with quiet hours and do-not-disturb respected.
- **An add-by-voice blueprint** — "add task pay the bill for Anna with high priority due Friday at 5 pm" creates the task with all those fields and says what it added. Works on any Assist device, View Assist optional; English and German built in.

All of them are copy-and-install files, so a Home Tasks update never overwrites
your customised view or blueprints. Installation, how to pin a specific list,
choosing satellites for reminders, German sentences for the voice blueprint and
tuning the view for 800×480 screens: **[docs/view-assist/README.md](docs/view-assist/README.md)**.

Home Tasks lists are ordinary `todo.*` entities, so View Assist's built-in
**list** view and its **List Management** blueprint work with them out of the
box too — the view above just shows the real card instead of a plain todo list.

## Support

If Home Tasks is useful to you, consider supporting the project — it keeps the motivation going and helps fund future development. 🙏

[![GitHub Sponsors](https://img.shields.io/badge/Sponsor-GitHub-%23EA4AAA?logo=github)](https://github.com/sponsors/L3t4l3s)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-%23FFDD00?logo=buy-me-a-coffee&logoColor=black)](https://buymeacoffee.com/l3t4l3s)
[![PayPal](https://img.shields.io/badge/Donate-PayPal-%2300457C?logo=paypal&logoColor=white)](https://paypal.me/kevinschimnick)

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

### Maintaining translations

`custom_components/home_tasks/ui_translations.json` is the shared source for card,
editor, and calendar description text. After changing it, run `npm run build`
and commit the generated `home-tasks-card.js` too. The distributed card embeds
these strings so it does not need a separate network request. The backend loads
the same JSON once in an executor during setup. Translation tests check that the
built card says what the JSON says. HA integration setup translations
stay in `translations/`, following Home Assistant's config-flow schema.

### Working on the card

The card's sources are in `src/`: `core/` (texts, shared helpers and
`TasksCardBase`, what every card type is built on), `views/` (the list card
and the day plan card), `editors/` (`EditorBase` and the editor of each
card type) and `index.js`, which defines the elements. `npm run build` bundles them with esbuild into
`custom_components/home_tasks/home-tasks-card.js` — the one file Home Assistant
loads. Edit `src/`, never the built file: the next build writes over it. Commit
the built file with your change; CI checks that it is what `src/` builds to.
`npm test` builds first.
