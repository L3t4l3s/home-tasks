/**
 * Home Tasks Card for Home Assistant
 * A feature-rich todo list with drag & drop, sub-tasks, notes, and due dates.
 *
 * Security: All user-controlled content is set via textContent or DOM properties,
 * never via innerHTML with unsanitized data.
 *
 * Built from src/ by scripts/build-card.mjs. Edit the sources there and run
 * `npm run build` - this file is written over.
 */
console.info("%c HOME-TASKS-CARD %c v3.1.1 ", "color: white; background: #03a9f4; font-weight: bold;", "color: #03a9f4; background: white; font-weight: bold;");

// custom_components/home_tasks/ui_translations.json
var ui_translations_default = {
  en: {
    ed_default_priority: "Default priority",
    ed_default_tags: "Default tags",
    ed_default_section: "Default section",
    ed_default_none: "– None –",
    ed_group_card: "Card",
    ed_person_off: "Off",
    ed_person_name: "Name",
    ed_person_both: "Picture and name",
    ed_group_header: "Header",
    ed_group_tasks: "Tasks",
    ed_show_person_avatar: "Profile picture",
    voice_failed: "Voice input failed",
    voice_input: "Voice input",
    voice_stop: "Stop recording",
    img_label: "Image",
    img_generate: "Generate",
    img_regenerate: "Regenerate",
    img_generating: "Generating…",
    img_from_media: "From media library",
    img_remove: "Remove image",
    img_generate_failed: "Image generation failed: ",
    img_save_failed: "Saving image failed: ",
    mb_title: "Media library",
    mb_loading: "Loading…",
    mb_root: "Media",
    mb_back: "Back",
    mb_empty: "No files",
    mb_error: "Error: ",
    my_tasks: "My Tasks",
    add_placeholder: "Add new task...",
    add_failed: "Could not add task",
    draft_details_failed: "Task added, but some of its details could not be saved",
    duplicate_failed: "Could not duplicate task",
    dialog_cancel: "Cancel",
    dialog_add: "Add",
    filter_all: "All",
    filter_open: "Open",
    filter_done: "Done",
    filter_due_soon: "Due Soon",
    filter_overdue: "Overdue",
    ed_show_due_soon_filter: "Due soon filter",
    ed_show_overdue_filter: "Overdue filter",
    ed_due_soon_days: "Days ahead",
    ed_hide_overdue: "Hide overdue",
    progress: "{0} of {1} done",
    empty: "No tasks",
    drag_handle: "Drag to reorder",
    due_date: "Due",
    notes: "Notes",
    notes_placeholder: "Add notes here",
    notes_edit_hint: "Click to edit",
    sub_items: "Sub-tasks",
    add_sub_item: "+ Add sub-task",
    recurrence: "Recurrence",
    recurrence_enabled: "Enabled",
    recurrence_every: "Every",
    rec_minutes: "Minutes",
    rec_hours: "Hours",
    rec_days: "Days",
    rec_weeks: "Weeks",
    rec_months: "Months",
    rec_years: "Years",
    rec_short_h: "h",
    rec_short_d: "d",
    rec_short_w: "w",
    rec_short_m: "mo",
    rec_short_y: "y",
    priority: "Priority",
    pri_high: "High",
    pri_medium: "Medium",
    pri_low: "Low",
    pri_urgent: "Urgent",
    pri_critical: "Critical",
    ed_five_priorities: "Five priority levels (adds urgent and critical)",
    rec_hourly: "Hourly",
    rec_daily: "Daily",
    rec_weekly: "Weekly",
    rec_monthly: "Monthly",
    rec_yearly: "Yearly",
    rec_type_interval: "Every …",
    rec_type_weekdays: "On weekdays",
    rec_wd_0: "Mon",
    rec_wd_1: "Tue",
    rec_wd_2: "Wed",
    rec_wd_3: "Thu",
    rec_wd_4: "Fri",
    rec_wd_5: "Sat",
    rec_wd_6: "Sun",
    assigned_to: "Assigned people",
    nobody: "– Nobody –",
    delete_task: "Delete task",
    delete_completed: "Delete completed tasks",
    delete_completed_ok: "Delete",
    confirm_delete_completed: "Delete all {0} completed tasks?",
    confirm_delete_completed_recurring: "Delete all {0} completed tasks? Completed recurring tasks stay and will reopen at their next occurrence.",
    delete_completed_failed: "Could not delete completed tasks",
    duplicate_task: "Duplicate",
    move_task: "Move",
    move_task_msg: 'Move "{0}" to:',
    ed_show_move: "Move button",
    delete_sub: "Delete",
    ed_default_filter: "Default filter",
    ed_list: "List",
    ed_title: "Title (optional)",
    ed_title_placeholder: "Default: List name",
    ed_display: "Display",
    ed_show_title: "Title",
    ed_show_progress: "Progress",
    ed_show_due_date: "Due dates",
    ed_show_notes: "Notes",
    ed_show_recurrence: "Recurrences",
    ed_show_sub_items: "Sub-tasks",
    ed_show_person: "Assignees",
    ed_auto_delete: "Delete completed immediately",
    ed_confirm_complete: "Confirm before completing",
    ed_tap_to_complete: "Tap row to complete",
    ed_show_add_due: "Due date when adding",
    ed_max_height: "Max height (px, 0 = unlimited)",
    ed_badge_priority: "Priority chips",
    ed_badge_progress: "Progress chips",
    ed_badge_due: "Due chips",
    ed_badge_recurrence: "Recurrence chips",
    ed_badge_person: "Person",
    ed_badge_tags: "Tag chips",
    ed_badge_reminders: "Reminder chips",
    ed_sec_defaults: "Defaults",
    ed_sec_images: "Images",
    ed_share_images: "Share images with other lists",
    ed_share_images_hint: "Off keeps this list's pictures to itself — the same task title on another list gets its own image.",
    ed_queue_empty: "Nothing waiting for a picture.",
    ed_queue_pending: "Waiting for a picture: {0}",
    ed_queue_cancel: "Cancel",
    ed_ai_image_hint: "Applies to the whole card, not just this column.",
    ed_queue_running: "generating…",
    ed_queue_title: "Generation queue",
    ed_default_assignee: "Default people",
    ed_defaults_saved: "Saved",
    ed_defaults_load_failed: "Could not load defaults",
    ed_defaults_save_failed: "Save failed",
    confirm_complete_msg: 'Mark "{0}" as completed?',
    confirm_complete_ok: "Complete",
    ed_compact: "Compact",
    ed_hide_empty_sections: "Hide empty sections",
    ed_hide_empty_sections_hint: 'List view only: hides section headings that currently have no visible tasks. Active filters such as "Open" or "Done" decide what counts as visible.',
    ed_show_tags: "Tags",
    ed_hint: "New lists can be created under Settings → Integrations → Home Tasks.",
    ed_external_lists: "External",
    tags: "Tags",
    add_tag: "+ Add tag",
    tag_placeholder: "New tag...",
    remove_tag: "Remove",
    tag_suggestions_label: "Existing tags",
    tag_no_matches: "No matching tags",
    new_sub_item: "New sub-task",
    remove_reminder: "Remove reminder",
    sort_label: "Sort",
    sort_manual: "Manual",
    sort_due: "Due date",
    sort_priority: "Priority",
    sort_title: "Title (A–Z)",
    sort_person: "Assigned",
    ed_show_sort: "Sort",
    ed_show_filters: "Status filter",
    ed_show_tag_chips: "Tag filter",
    ed_show_person_chips: "Person filter",
    ed_show_voice: "Voice input",
    ed_task_search: "Task search",
    ed_auto_image: "Auto-generate image",
    ed_show_priority: "Priorities",
    ed_default_sort: "Default sort",
    ed_tag_catalog: "Fixed tags",
    ed_tag_catalog_hint: "Always suggested when tagging a task in this list — other tags can still be added on the task.",
    ed_default_lead_hint: "Taken over by a task when its recurrence is switched on",
    ed_reopen_on_complete: "Reopen recurring tasks right away",
    ed_reopen_on_complete_hint: "A ticked-off recurring task comes straight back, due on its next occurrence",
    tag_did_you_mean: "Did you mean {0}?",
    ed_overdue_first: "Overdue tasks first",
    ed_todo_sort: "Order in Home Assistant's to-do list",
    ed_todo_sort_hint: "For the list's to-do entity (to-do page, phone, Assist). Items can only be moved in manual order",
    reminder: "Reminders",
    rem_add: "+ Add reminder",
    rem_none: "No reminder",
    rem_at_due: "At due time",
    rem_5m: "5 min before",
    rem_15m: "15 min before",
    rem_30m: "30 min before",
    rem_1h: "1 hour before",
    rem_2h: "2 hours before",
    rem_1d: "1 day before",
    rem_2d: "2 days before",
    ed_show_reminders: "Reminders",
    ed_add_column: "Add column",
    ed_move_left: "Move left",
    ed_move_right: "Move right",
    ed_duplicate: "Duplicate column",
    ed_delete_column: "Delete column",
    ed_code_editor: "Code editor",
    ed_visual_editor: "Visual editor",
    ed_icon: "Icon (optional)",
    ed_card_title: "Card title (optional)",
    ed_card_title_placeholder: "Title shown above columns",
    ed_sec_view: "Display",
    ed_sec_display: "Task features",
    ed_tile_help: "Tile view:\n• Click = complete\n• Hold = edit\n• Drag = reorder",
    due_time_lbl: "Time",
    due_date_lbl: "Date",
    rec_mode_lbl: "Mode",
    rec_time: "Time",
    rec_end: "End",
    rec_end_never: "Never",
    rec_end_date: "Until",
    rec_end_count: "X times",
    rec_end_date_lbl: "Until",
    rec_max_count_lbl: "Count",
    rec_remaining: "{0} left",
    rec_start_date_lbl: "From",
    rec_pattern_dom: "Day of month",
    rec_pattern_nth: "Nth weekday",
    rec_pattern_none: "From completion",
    rec_pattern_due: "From due date",
    rec_dom_lbl: "Day",
    rec_dom_last: "Last day",
    rec_nth_lbl: "On the",
    rec_nth_1: "1st",
    rec_nth_2: "2nd",
    rec_nth_3: "3rd",
    rec_nth_4: "4th",
    rec_nth_last: "Last",
    rec_anniversary_lbl: "On",
    rec_dd: "Day",
    rec_mm: "Month",
    rec_dom_short: "th",
    rec_last_short: "last",
    rec_value_lbl: "Every",
    rec_unit_lbl: "Unit",
    rec_wd_lbl: "Weekday",
    rec_at_lbl: "At",
    rec_lead_lbl: "Reopen early",
    rec_lead_hint: "Reopens the task this long before it is due again, so it shows as upcoming. 0 = when it is due.",
    rec_todoist_pattern_unsupported: "Sub-patterns aren't supported when the interval is greater than 1.",
    history: "History",
    history_created: "Created",
    history_completed: "Completed",
    history_reopened: "Reopened",
    history_reset: "Auto-reset (recurrence)",
    history_changed: "changed",
    history_empty: "No history yet",
    hist_title: "Title",
    history_disabled: "Disabled",
    ed_show_history: "Histories",
    hist_by_user: "User",
    ed_show_images: "Images",
    ed_view_mode: "View mode",
    ed_view_mode_list: "List",
    ed_view_mode_tiles: "Tiles",
    ed_show_tile_title: "Title in tiles",
    ed_show_add_task: "Add task",
    assigned_unknown: "Unknown (%s)",
    recurrence_readonly: "Managed by %s",
    synced_with: "Synced with %s",
    due_today: "Today",
    due_tomorrow: "Tomorrow",
    due_yesterday: "Yesterday",
    due_day_after_tomorrow: "In 2 days",
    due_day_before_yesterday: "2 days ago",
    due_in_hours: "In {0}h {1}m",
    due_in_minutes: "In {0} min",
    due_in_seconds: "Now",
    due_ago_hours: "{0}h {1}m ago",
    due_ago_minutes: "{0} min ago",
    due_ago_seconds: "Just now",
    done_section_header: "Done",
    ed_sec_sections: "Sections",
    ed_section_name: "Name",
    ed_section_icon: "Icon",
    ed_add_section: "+ Add section",
    ed_delete_section: "Delete section",
    ed_section_name_prompt: "Section name:",
    ed_sections_select_list_hint: "Select a list first to manage its sections.",
    ed_sections_empty: "No sections yet — tasks will render flat.",
    ed_loading: "Loading…",
    ed_move_up: "Move up",
    ed_move_down: "Move down",
    confirm_delete_section: "Delete this section? Tasks inside will become unsorted.",
    ed_sec_filters: "Filters",
    ed_preset_assignees: "Limit to people",
    ed_preset_unassigned: "Unassigned",
    ed_preset_current_user: "Current user",
    ed_sec_visibility: "Visibility",
    ed_visibility_hint: "The column is shown when ALL conditions below are met. Without conditions it always shows. While the dashboard is edited, hidden columns appear dimmed.",
    ed_preset_labels: "Limit to tags",
    ed_ms_add: "Add…",
    ed_ai_image_entity: "AI entity for image generation",
    ed_ai_image_entity_placeholder: "e.g. ai_task.openai",
    ed_ai_prompt_prefix: "Prompt prefix (optional)",
    ed_ai_prompt_prefix_placeholder: "e.g. Minimalist icon of",
    calendar_minutes_before: "{value} min before",
    calendar_hours_before: "{value}h before",
    calendar_days_before: "{value}d before",
    section_label: "Section",
    ed_show_section: "Section field",
    ed_section_field_no_sections: "Shows once the list has sections",
    ed_list_columns: "Task columns",
    ed_tile_size: "Tile size",
    ed_tile_size_small: "Small",
    ed_tile_size_compact: "Compact",
    ed_tile_size_medium: "Normal",
    ed_tile_size_large: "Large",
    due_quick_week: "In 1 week",
    due_quick_month: "In 1 month",
    due_quick_3months: "In 3 months",
    ed_offered_persons: "Selectable people",
    ed_offered_persons_hint: "Only highlighted people can be assigned in this card",
    add_with_details: "Add with details",
    add_clear: "Clear",
    ed_show_add_details: "Details when adding",
    plan_note_placeholder: "Focus for the day",
    plan_empty: "Nothing planned",
    plan_add: "Plan a task",
    plan_search_placeholder: "Search tasks…",
    plan_no_results: "No matching open tasks",
    plan_carry_over: "Carry over open tasks from {0} ({1})",
    plan_move_day: "Other day…",
    plan_day_msg: 'Which day for "{0}"?',
    plan_remove: "Remove from plan",
    plan_for: "Plan for…",
    plan_ok: "Plan",
    plan_none: "No day plan found. Day plans can be created under Settings → Integrations → Home Tasks.",
    ed_view_lists: "Lists",
    ed_view_day_plan: "Day plan",
    ed_plan_days: "Days shown",
    ed_plan_all_lists: "All lists",
    plan_due_hint: "On the plan through its due date: move it, or change the date.",
    plan_preview_tip: "Repeats: a later round of this task. Tick off the first open one.",
    ed_plan_workdays: "Workdays",
    new_entry_link: "Create a new list or day plan",
    ed_plan_list_missing: "List not available",
    picker_list_name: "Home Tasks: List",
    picker_plan_name: "Home Tasks: Day plan",
    picker_list_desc: "Task lists in columns, with drag & drop, sub-tasks, notes and due dates.",
    picker_plan_desc: "The days of a day plan: tasks from several lists in the order you work on them.",
    ed_plan_carry_over: "Unfinished tasks of the last planned day",
    ed_plan_carry_off: "Leave them",
    ed_plan_carry_suggest: "Offer to carry them over",
    ed_plan_carry_auto: "Carry them over automatically",
    ed_plan_include_due: "Show tasks on the day they are due",
    ed_plan_show_occurrences: "Show recurring tasks on the days of their coming rounds",
    ed_plan_show_occurrences_hint: "Needs tasks shown on their due day. Only the first open row can be ticked off; the later ones are previews and can be taken off their day."
  },
  nl: {
    ed_default_priority: "Standaardprioriteit",
    ed_default_tags: "Standaardtags",
    ed_default_section: "Standaardsectie",
    ed_default_none: "– Geen –",
    ed_group_card: "Kaart",
    ed_person_off: "Uit",
    ed_person_name: "Naam",
    ed_person_both: "Foto en naam",
    ed_group_header: "Koptekst",
    ed_group_tasks: "Taken",
    ed_show_person_avatar: "Profielfoto",
    voice_failed: "Spraakinvoer mislukt",
    confirm_delete_section: "Deze sectie verwijderen? Taken erin worden ongesorteerd.",
    done_section_header: "Klaar",
    duplicate_task: "Dupliceren",
    move_task: "Verplaatsen",
    move_task_msg: "„{0}” verplaatsen naar:",
    ed_show_move: "Verplaatsknop",
    ed_add_section: "+ Sectie toevoegen",
    ed_ai_image_entity: "AI-entiteit voor beeldgeneratie",
    ed_ai_image_entity_placeholder: "bijv. ai_task.openai",
    ed_ai_prompt_prefix: "Prompt-prefix (optioneel)",
    ed_ai_prompt_prefix_placeholder: "bijv. Minimalistisch icoon van",
    ed_auto_image: "Afbeelding automatisch genereren",
    ed_delete_section: "Sectie verwijderen",
    ed_external_lists: "Extern",
    ed_loading: "Laden…",
    ed_move_down: "Omlaag verplaatsen",
    ed_move_up: "Omhoog verplaatsen",
    ed_sec_sections: "Secties",
    ed_section_icon: "Pictogram",
    ed_section_name: "Naam",
    ed_section_name_prompt: "Sectienaam:",
    ed_sections_empty: "Nog geen secties — taken worden plat weergegeven.",
    ed_sections_select_list_hint: "Selecteer eerst een lijst om de secties te beheren.",
    ed_show_filters: "Statusfilter",
    ed_show_images: "Afbeeldingen",
    ed_show_person_chips: "Persoonfilter",
    ed_show_tag_chips: "Tagfilter",
    ed_show_tile_title: "Titel in tegels",
    ed_show_voice: "Spraakinvoer",
    ed_task_search: "Taken zoeken",
    ed_tile_help: "Tegelweergave:\n• Klikken = voltooien\n• Vasthouden = bewerken\n• Slepen = volgorde wijzigen",
    ed_view_mode: "Weergavemodus",
    ed_view_mode_list: "Lijst",
    ed_view_mode_tiles: "Tegels",
    voice_input: "Spraakinvoer",
    voice_stop: "Opname stoppen",
    img_label: "Afbeelding",
    img_generate: "Genereren",
    img_regenerate: "Opnieuw genereren",
    img_generating: "Genereren…",
    img_from_media: "Uit mediabibliotheek",
    img_remove: "Afbeelding verwijderen",
    img_generate_failed: "Genereren van afbeelding mislukt: ",
    img_save_failed: "Afbeelding opslaan mislukt: ",
    mb_title: "Mediabibliotheek",
    mb_loading: "Laden…",
    mb_root: "Media",
    mb_back: "Terug",
    mb_empty: "Geen bestanden",
    mb_error: "Fout: ",
    my_tasks: "Mijn taken",
    add_placeholder: "Nieuwe taak toevoegen...",
    add_failed: "Taak kon niet worden toegevoegd",
    draft_details_failed: "Taak toegevoegd, maar sommige details konden niet worden opgeslagen",
    duplicate_failed: "Taak kon niet worden gedupliceerd",
    dialog_cancel: "Annuleren",
    dialog_add: "Toevoegen",
    filter_all: "Alle",
    filter_open: "Open",
    filter_done: "Klaar",
    filter_due_soon: "Binnenkort",
    filter_overdue: "Verlopen",
    ed_show_due_soon_filter: "Binnenkort-filter",
    ed_show_overdue_filter: "Verlopen-filter",
    ed_due_soon_days: "Dagen vooruit",
    ed_hide_overdue: "Verlopen verbergen",
    progress: "{0} van {1} klaar",
    empty: "Geen taken",
    drag_handle: "Slepen om te herordenen",
    due_date: "Deadline",
    notes: "Notities",
    notes_placeholder: "Voeg notities toe",
    notes_edit_hint: "Klik om te bewerken",
    sub_items: "Subtaken",
    add_sub_item: "+ Subtaak toevoegen",
    recurrence: "Herhaling",
    recurrence_enabled: "Ingeschakeld",
    recurrence_every: "Elke",
    rec_minutes: "Minuten",
    rec_hours: "Uren",
    rec_days: "Dagen",
    rec_weeks: "Weken",
    rec_months: "Maanden",
    rec_years: "Jaren",
    rec_short_h: "u",
    rec_short_d: "d",
    rec_short_w: "w",
    rec_short_m: "m",
    rec_short_y: "j",
    priority: "Prioriteit",
    pri_high: "Hoog",
    pri_medium: "Middel",
    pri_low: "Laag",
    pri_urgent: "Dringend",
    pri_critical: "Kritiek",
    ed_five_priorities: "Vijf prioriteitsniveaus (met dringend en kritiek)",
    ed_show_priority: "Prioriteiten",
    rec_hourly: "Uurlijks",
    rec_daily: "Dagelijks",
    rec_weekly: "Wekelijks",
    rec_monthly: "Maandelijks",
    rec_yearly: "Jaarlijks",
    rec_type_interval: "Elke …",
    rec_type_weekdays: "Op weekdagen",
    rec_wd_0: "Ma",
    rec_wd_1: "Di",
    rec_wd_2: "Wo",
    rec_wd_3: "Do",
    rec_wd_4: "Vr",
    rec_wd_5: "Za",
    rec_wd_6: "Zo",
    assigned_to: "Toegewezen personen",
    nobody: "– Niemand –",
    delete_task: "Taak verwijderen",
    delete_completed: "Voltooide taken verwijderen",
    delete_completed_ok: "Verwijderen",
    confirm_delete_completed: "Alle {0} voltooide taken verwijderen?",
    confirm_delete_completed_recurring: "Alle {0} voltooide taken verwijderen? Voltooide terugkerende taken blijven staan en openen zich bij hun volgende keer opnieuw.",
    delete_completed_failed: "Voltooide taken konden niet worden verwijderd",
    delete_sub: "Verwijderen",
    ed_default_filter: "Standaardfilter",
    ed_list: "Lijst",
    ed_title: "Titel (optioneel)",
    ed_title_placeholder: "Standaard: lijstnaam",
    ed_display: "Weergave",
    ed_show_title: "Titel",
    ed_show_progress: "Voortgang",
    ed_show_due_date: "Deadlines",
    ed_show_notes: "Notities",
    ed_show_recurrence: "Herhalingen",
    ed_show_sub_items: "Subtaken",
    ed_show_person: "Personen",
    ed_auto_delete: "Voltooide meteen verwijderen",
    ed_compact: "Compact",
    ed_hide_empty_sections: "Lege secties verbergen",
    ed_hide_empty_sections_hint: "Alleen lijstweergave: verbergt sectiekoppen die momenteel geen zichtbare taken hebben. Actieve filters zoals „Open” of „Klaar” bepalen wat als zichtbaar telt.",
    ed_show_tags: "Tags",
    ed_confirm_complete: "Bevestigen voor afronden",
    ed_tap_to_complete: "Tik op rij om af te ronden",
    ed_show_add_due: "Vervaldatum bij toevoegen",
    ed_max_height: "Max. hoogte (px, 0 = onbeperkt)",
    ed_badge_priority: "Prioriteitschips",
    ed_badge_progress: "Voortgangschips",
    ed_badge_due: "Vervaldatumchips",
    ed_badge_recurrence: "Herhalingschips",
    ed_badge_person: "Persoon",
    ed_badge_tags: "Tagchips",
    ed_badge_reminders: "Herinneringschips",
    ed_sec_defaults: "Standaardwaarden",
    ed_sec_images: "Afbeeldingen",
    ed_share_images: "Afbeeldingen delen met andere lijsten",
    ed_share_images_hint: "Uit houdt de afbeeldingen van deze lijst apart — dezelfde taaktitel op een andere lijst krijgt een eigen afbeelding.",
    ed_queue_empty: "Niets wacht op een afbeelding.",
    ed_queue_pending: "Wacht op een afbeelding: {0}",
    ed_queue_cancel: "Annuleren",
    ed_ai_image_hint: "Geldt voor de hele kaart, niet alleen voor deze kolom.",
    ed_queue_running: "wordt gemaakt…",
    ed_queue_title: "Wachtrij",
    ed_default_assignee: "Standaardpersonen",
    ed_defaults_saved: "Opgeslagen",
    ed_defaults_load_failed: "Standaardwaarden konden niet worden geladen",
    ed_defaults_save_failed: "Opslaan mislukt",
    confirm_complete_msg: "„{0}” als afgerond markeren?",
    confirm_complete_ok: "Afronden",
    ed_hint: "Nieuwe lijsten kunnen worden aangemaakt via Instellingen → Integraties → Home Tasks.",
    tags: "Tags",
    add_tag: "+ Tag toevoegen",
    tag_placeholder: "Nieuwe tag...",
    remove_tag: "Verwijderen",
    tag_suggestions_label: "Bestaande tags",
    tag_no_matches: "Geen overeenkomende tags",
    new_sub_item: "Nieuwe subtaak",
    remove_reminder: "Herinnering verwijderen",
    sort_label: "Sorteren",
    sort_manual: "Handmatig",
    sort_due: "Deadline",
    sort_priority: "Prioriteit",
    sort_title: "Titel (A–Z)",
    sort_person: "Toegewezen",
    ed_show_sort: "Sorteren",
    ed_default_sort: "Standaard sortering",
    ed_tag_catalog: "Vaste tags",
    ed_tag_catalog_hint: "Altijd voorgesteld bij het taggen in deze lijst — andere tags kun je bij de taak nog toevoegen.",
    ed_default_lead_hint: "Wordt door een taak overgenomen wanneer de herhaling wordt ingeschakeld",
    ed_reopen_on_complete: "Terugkerende taken direct heropenen",
    ed_reopen_on_complete_hint: "Een afgevinkte terugkerende taak komt meteen terug, met de volgende keer als vervaldatum",
    tag_did_you_mean: "Bedoel je {0}?",
    ed_overdue_first: "Verlopen taken eerst",
    ed_todo_sort: "Volgorde in de takenlijst van Home Assistant",
    ed_todo_sort_hint: "Voor de taken-entiteit van de lijst (takenpagina, telefoon, Assist). Verplaatsen kan alleen bij handmatige volgorde",
    reminder: "Herinneringen",
    rem_add: "+ Herinnering toevoegen",
    rem_none: "Geen herinnering",
    rem_at_due: "Op vervaldatum",
    rem_5m: "5 min. eerder",
    rem_15m: "15 min. eerder",
    rem_30m: "30 min. eerder",
    rem_1h: "1 uur eerder",
    rem_2h: "2 uur eerder",
    rem_1d: "1 dag eerder",
    rem_2d: "2 dagen eerder",
    ed_show_reminders: "Herinneringen",
    ed_add_column: "Kolom toevoegen",
    ed_move_left: "Naar links",
    ed_move_right: "Naar rechts",
    ed_duplicate: "Kolom dupliceren",
    ed_delete_column: "Kolom verwijderen",
    ed_code_editor: "Code-editor",
    ed_visual_editor: "Visuele editor",
    ed_icon: "Pictogram (optioneel)",
    ed_card_title: "Kaarttitel (optioneel)",
    ed_card_title_placeholder: "Titel boven kolommen",
    ed_sec_view: "Weergave",
    ed_sec_display: "Configuratie",
    ed_sec_filters: "Filters",
    ed_preset_assignees: "Beperken tot personen",
    ed_preset_unassigned: "Niet toegewezen",
    ed_preset_current_user: "Huidige gebruiker",
    ed_sec_visibility: "Zichtbaarheid",
    ed_visibility_hint: "De kolom wordt getoond als ALLE onderstaande voorwaarden zijn vervuld. Zonder voorwaarden is hij altijd zichtbaar. Tijdens het bewerken van het dashboard worden verborgen kolommen gedimd weergegeven.",
    ed_preset_labels: "Beperken tot tags",
    ed_ms_add: "Toevoegen…",
    due_time_lbl: "Tijd",
    due_date_lbl: "Datum",
    rec_mode_lbl: "Modus",
    rec_time: "Tijdstip",
    rec_end: "Einde",
    rec_end_never: "Nooit",
    rec_end_date: "Tot",
    rec_end_count: "X keer",
    rec_end_date_lbl: "Tot",
    rec_max_count_lbl: "Aantal",
    rec_remaining: "nog {0}",
    rec_start_date_lbl: "Vanaf",
    rec_pattern_dom: "Dag van de maand",
    rec_pattern_nth: "Nde weekdag",
    rec_pattern_none: "Vanaf voltooiing",
    rec_pattern_due: "Vanaf vervaldatum",
    rec_dom_lbl: "Dag",
    rec_dom_last: "Laatste dag",
    rec_nth_lbl: "Op",
    rec_nth_1: "1e",
    rec_nth_2: "2e",
    rec_nth_3: "3e",
    rec_nth_4: "4e",
    rec_nth_last: "Laatste",
    rec_anniversary_lbl: "Op",
    rec_dd: "Dag",
    rec_mm: "Maand",
    rec_dom_short: "e",
    rec_last_short: "laatste",
    rec_value_lbl: "Elke",
    rec_unit_lbl: "Eenheid",
    rec_wd_lbl: "Weekdag",
    rec_at_lbl: "Om",
    rec_lead_lbl: "Eerder heropenen",
    rec_lead_hint: "De taak wordt al zo lang voor de nieuwe deadline weer geopend, zodat hij als ‘binnenkort’ wordt weergegeven. 0 = op de deadline zelf.",
    rec_todoist_pattern_unsupported: "Subpatronen werken niet als het interval groter is dan 1.",
    history: "Geschiedenis",
    history_created: "Aangemaakt",
    history_completed: "Voltooid",
    history_reopened: "Heropend",
    history_reset: "Automatisch teruggezet",
    history_changed: "gewijzigd",
    history_empty: "Geen geschiedenis",
    hist_title: "Titel",
    history_disabled: "Uitgeschakeld",
    ed_show_history: "Geschiedenissen",
    hist_by_user: "Gebruiker",
    ed_show_add_task: "Taak toevoegen",
    assigned_unknown: "Onbekend (%s)",
    recurrence_readonly: "Beheerd door %s",
    synced_with: "Gesynchroniseerd met %s",
    due_today: "Vandaag",
    due_tomorrow: "Morgen",
    due_yesterday: "Gisteren",
    due_day_after_tomorrow: "Overmorgen",
    due_day_before_yesterday: "Eergisteren",
    due_in_hours: "Over {0} u {1} min",
    due_in_minutes: "Over {0} min",
    due_in_seconds: "Nu",
    due_ago_hours: "{0} u {1} min geleden",
    due_ago_minutes: "{0} min geleden",
    due_ago_seconds: "Zojuist",
    calendar_minutes_before: "{value} min van tevoren",
    calendar_hours_before: "{value} uur van tevoren",
    calendar_days_before: "{value} dagen van tevoren",
    ed_show_section: "Sectieveld",
    ed_section_field_no_sections: "Verschijnt zodra de lijst secties heeft",
    section_label: "Sectie",
    ed_list_columns: "Takenkolommen",
    ed_tile_size: "Tegelgrootte",
    ed_tile_size_small: "Klein",
    ed_tile_size_compact: "Compact",
    ed_tile_size_medium: "Normaal",
    ed_tile_size_large: "Groot",
    due_quick_week: "Over 1 week",
    due_quick_month: "Over 1 maand",
    due_quick_3months: "Over 3 maanden",
    ed_offered_persons: "Selecteerbare personen",
    ed_offered_persons_hint: "Alleen gemarkeerde personen kunnen in deze kaart worden toegewezen",
    ed_show_add_details: "Details bij toevoegen",
    add_with_details: "Toevoegen met details",
    add_clear: "Wissen",
    plan_note_placeholder: "Focus voor de dag",
    plan_empty: "Niets gepland",
    plan_add: "Taak inplannen",
    plan_search_placeholder: "Taken zoeken…",
    plan_no_results: "Geen overeenkomende open taken",
    plan_carry_over: "Open taken van {0} overnemen ({1})",
    plan_move_day: "Andere dag…",
    plan_day_msg: "Welke dag voor „{0}”?",
    plan_remove: "Uit het plan halen",
    plan_for: "Inplannen voor…",
    plan_ok: "Inplannen",
    plan_none: "Geen dagplan gevonden. Dagplannen kunnen worden aangemaakt via Instellingen → Integraties → Home Tasks.",
    ed_view_lists: "Lijsten",
    ed_view_day_plan: "Dagplan",
    ed_plan_days: "Getoonde dagen",
    ed_plan_all_lists: "Alle lijsten",
    plan_due_hint: "Staat op het plan door de vervaldatum: verplaats de taak of wijzig de datum.",
    plan_preview_tip: "Herhaalt zich: een latere ronde van deze taak. Vink de eerste openstaande af.",
    ed_plan_workdays: "Werkdagen",
    new_entry_link: "Nieuwe lijst of nieuw dagplan aanmaken",
    ed_plan_list_missing: "Lijst niet beschikbaar",
    picker_list_name: "Home Tasks: Lijst",
    picker_plan_name: "Home Tasks: Dagplan",
    picker_list_desc: "Takenlijsten in kolommen, met slepen, subtaken, notities en vervaldatums.",
    picker_plan_desc: "De dagen van een dagplan: taken uit meerdere lijsten in de volgorde waarin je ze afwerkt.",
    ed_plan_carry_over: "Onafgemaakte taken van de laatst geplande dag",
    ed_plan_carry_off: "Laten staan",
    ed_plan_carry_suggest: "Aanbieden om over te nemen",
    ed_plan_carry_auto: "Automatisch overnemen",
    ed_plan_include_due: "Taken tonen op de dag dat ze vervallen",
    ed_plan_show_occurrences: "Terugkerende taken tonen op de dagen van hun volgende keren",
    ed_plan_show_occurrences_hint: "Werkt alleen als taken op hun vervaldag worden getoond. Alleen de eerste open rij kan worden afgevinkt; de latere zijn voorbeelden en kunnen van hun dag worden gehaald."
  },
  it: {
    ed_default_priority: "Priorità predefinita",
    ed_default_tags: "Tag predefiniti",
    ed_default_section: "Sezione predefinita",
    ed_default_none: "– Nessuna –",
    ed_group_card: "Scheda",
    ed_person_off: "Disattivato",
    ed_person_name: "Nome",
    ed_person_both: "Foto e nome",
    ed_group_header: "Intestazione",
    ed_group_tasks: "Attività",
    ed_show_person_avatar: "Foto del profilo",
    voice_failed: "Input vocale non riuscito",
    confirm_delete_section: "Eliminare questa sezione? Le attività al suo interno diventeranno non ordinate.",
    done_section_header: "Fatto",
    duplicate_task: "Duplica",
    move_task: "Sposta",
    move_task_msg: "Sposta “{0}” in:",
    ed_show_move: "Pulsante Sposta",
    ed_add_section: "+ Aggiungi sezione",
    ed_ai_image_entity: "Entità IA per la generazione di immagini",
    ed_ai_image_entity_placeholder: "es. ai_task.openai",
    ed_ai_prompt_prefix: "Prefisso prompt (facoltativo)",
    ed_ai_prompt_prefix_placeholder: "es. Icona minimalista di",
    ed_auto_image: "Genera immagine automaticamente",
    ed_delete_section: "Elimina sezione",
    ed_external_lists: "Esterna",
    ed_loading: "Caricamento…",
    ed_move_down: "Sposta giù",
    ed_move_up: "Sposta su",
    ed_sec_sections: "Sezioni",
    ed_section_icon: "Icona",
    ed_section_name: "Nome",
    ed_section_name_prompt: "Nome sezione:",
    ed_sections_empty: "Nessuna sezione — le attività verranno mostrate senza raggruppamenti.",
    ed_sections_select_list_hint: "Seleziona prima un elenco per gestirne le sezioni.",
    ed_show_filters: "Filtro stato",
    ed_show_images: "Immagini",
    ed_show_person_chips: "Filtro persone",
    ed_show_tag_chips: "Filtro tag",
    ed_show_tile_title: "Titolo nelle caselle",
    ed_show_voice: "Input vocale",
    ed_task_search: "Ricerca attività",
    ed_tile_help: "Vista a caselle:\n• Clic = completa\n• Tieni premuto = modifica\n• Trascina = riordina",
    ed_view_mode: "Modalità di visualizzazione",
    ed_view_mode_list: "Elenco",
    ed_view_mode_tiles: "Caselle",
    voice_input: "Input vocale",
    voice_stop: "Interrompi registrazione",
    img_label: "Immagine",
    img_generate: "Genera",
    img_regenerate: "Rigenera",
    img_generating: "Generazione…",
    img_from_media: "Dalla libreria multimediale",
    img_remove: "Rimuovi immagine",
    img_generate_failed: "Generazione immagine non riuscita: ",
    img_save_failed: "Salvataggio immagine non riuscito: ",
    mb_title: "Libreria multimediale",
    mb_loading: "Caricamento…",
    mb_root: "Media",
    mb_back: "Indietro",
    mb_empty: "Nessun file",
    mb_error: "Errore: ",
    my_tasks: "Le mie attività",
    add_placeholder: "Aggiungi nuova attività...",
    add_failed: "Impossibile aggiungere l'attività",
    draft_details_failed: "Attività creata, ma alcuni dettagli non sono stati salvati",
    duplicate_failed: "Impossibile duplicare l'attività",
    dialog_cancel: "Annulla",
    dialog_add: "Aggiungi",
    filter_all: "Tutte",
    filter_open: "Aperte",
    filter_done: "Completate",
    filter_due_soon: "In scadenza",
    filter_overdue: "Scadute",
    ed_show_due_soon_filter: "Filtro in scadenza",
    ed_show_overdue_filter: "Filtro scadute",
    ed_due_soon_days: "Giorni avanti",
    ed_hide_overdue: "Nascondi scadute",
    progress: "{0} di {1} completate",
    empty: "Nessuna attività",
    drag_handle: "Trascina per riordinare",
    due_date: "Scadenza",
    notes: "Note",
    notes_placeholder: "Aggiungi note qui",
    notes_edit_hint: "Clicca per modificare",
    sub_items: "Sotto-attività",
    add_sub_item: "+ Aggiungi sotto-attività",
    recurrence: "Ricorrenza",
    recurrence_enabled: "Attivata",
    recurrence_every: "Ogni",
    rec_minutes: "Minuti",
    rec_hours: "Ore",
    rec_days: "Giorni",
    rec_weeks: "Settimane",
    rec_months: "Mesi",
    rec_years: "Anni",
    rec_short_h: "h",
    rec_short_d: "g",
    rec_short_w: "s",
    rec_short_m: "m",
    rec_short_y: "a",
    priority: "Priorità",
    pri_high: "Alta",
    pri_medium: "Media",
    pri_low: "Bassa",
    pri_urgent: "Urgente",
    pri_critical: "Critica",
    ed_five_priorities: "Cinque livelli di priorità (aggiunge urgente e critica)",
    ed_show_priority: "Priorità",
    rec_hourly: "Oraria",
    rec_daily: "Giornaliera",
    rec_weekly: "Settimanale",
    rec_monthly: "Mensile",
    rec_yearly: "Annuale",
    rec_type_interval: "Ogni …",
    rec_type_weekdays: "Nei giorni feriali",
    rec_wd_0: "Lun",
    rec_wd_1: "Mar",
    rec_wd_2: "Mer",
    rec_wd_3: "Gio",
    rec_wd_4: "Ven",
    rec_wd_5: "Sab",
    rec_wd_6: "Dom",
    assigned_to: "Persone assegnate",
    nobody: "– Nessuno –",
    delete_task: "Elimina attività",
    delete_completed: "Elimina attività completate",
    delete_completed_ok: "Elimina",
    confirm_delete_completed: "Eliminare tutte le {0} attività completate?",
    confirm_delete_completed_recurring: "Eliminare tutte le {0} attività completate? Le attività ricorrenti completate restano e si riapriranno alla prossima occorrenza.",
    delete_completed_failed: "Impossibile eliminare le attività completate",
    delete_sub: "Elimina",
    ed_default_filter: "Filtro predefinito",
    ed_list: "Lista",
    ed_title: "Titolo (opzionale)",
    ed_title_placeholder: "Predefinito: nome lista",
    ed_display: "Visualizzazione",
    ed_show_title: "Titolo",
    ed_show_progress: "Avanzamento",
    ed_show_due_date: "Scadenze",
    ed_show_notes: "Note",
    ed_show_recurrence: "Ricorrenze",
    ed_show_sub_items: "Sotto-attività",
    ed_show_person: "Persone",
    ed_auto_delete: "Elimina completate immediatamente",
    ed_compact: "Compatto",
    ed_hide_empty_sections: "Nascondi sezioni vuote",
    ed_hide_empty_sections_hint: "Solo vista elenco: nasconde le intestazioni delle sezioni che al momento non hanno attività visibili. I filtri attivi come “Aperte” o “Completate” decidono cosa conta come visibile.",
    ed_show_tags: "Tag",
    ed_confirm_complete: "Conferma prima di completare",
    ed_tap_to_complete: "Tocca la riga per completare",
    ed_show_add_due: "Scadenza alla creazione",
    ed_max_height: "Altezza max (px, 0 = illimitata)",
    ed_badge_priority: "Chip priorità",
    ed_badge_progress: "Chip avanzamento",
    ed_badge_due: "Chip scadenza",
    ed_badge_recurrence: "Chip ricorrenza",
    ed_badge_person: "Persona",
    ed_badge_tags: "Chip tag",
    ed_badge_reminders: "Chip promemoria",
    ed_sec_defaults: "Predefiniti",
    ed_sec_images: "Immagini",
    ed_share_images: "Condividi le immagini con altri elenchi",
    ed_share_images_hint: "Disattivato mantiene le immagini di questo elenco separate — lo stesso titolo in un altro elenco riceve un'immagine propria.",
    ed_queue_empty: "Nessuna attesa di immagine.",
    ed_queue_pending: "In attesa di un'immagine: {0}",
    ed_queue_cancel: "Annulla",
    ed_ai_image_hint: "Vale per l'intera scheda, non solo per questa colonna.",
    ed_queue_running: "in creazione…",
    ed_queue_title: "Coda di generazione",
    ed_default_assignee: "Persone predefinite",
    ed_defaults_saved: "Salvato",
    ed_defaults_load_failed: "Impossibile caricare i valori predefiniti",
    ed_defaults_save_failed: "Salvataggio non riuscito",
    confirm_complete_msg: "Segnare “{0}” come completata?",
    confirm_complete_ok: "Completa",
    ed_hint: "Nuove liste possono essere create in Impostazioni → Integrazioni → Home Tasks.",
    tags: "Tag",
    add_tag: "+ Aggiungi tag",
    tag_placeholder: "Nuovo tag...",
    remove_tag: "Rimuovi",
    tag_suggestions_label: "Tag esistenti",
    tag_no_matches: "Nessun tag corrispondente",
    new_sub_item: "Nuova sotto-attività",
    remove_reminder: "Rimuovi promemoria",
    sort_label: "Ordina",
    sort_manual: "Manuale",
    sort_due: "Scadenza",
    sort_priority: "Priorità",
    sort_title: "Titolo (A–Z)",
    sort_person: "Assegnato",
    ed_show_sort: "Ordinamento",
    ed_default_sort: "Ordinamento predefinito",
    ed_tag_catalog: "Tag fissi",
    ed_tag_catalog_hint: "Sempre suggeriti quando assegni tag in questo elenco — altri tag si possono aggiungere nell'attività.",
    ed_default_lead_hint: "Viene adottato da un'attività quando se ne attiva la ripetizione",
    ed_reopen_on_complete: "Riapri subito le attività ricorrenti",
    ed_reopen_on_complete_hint: "Un'attività ricorrente spuntata torna subito, con scadenza alla prossima occorrenza",
    tag_did_you_mean: "Intendevi {0}?",
    ed_overdue_first: "Attività scadute per prime",
    ed_todo_sort: "Ordine nella lista di cose da fare di Home Assistant",
    ed_todo_sort_hint: "Per l'entità todo della lista (pagina Da fare, telefono, Assist). Gli elementi si spostano solo con l'ordine manuale",
    reminder: "Promemoria",
    rem_add: "+ Aggiungi promemoria",
    rem_none: "Nessun promemoria",
    rem_at_due: "All’ora di scadenza",
    rem_5m: "5 min. prima",
    rem_15m: "15 min. prima",
    rem_30m: "30 min. prima",
    rem_1h: "1 ora prima",
    rem_2h: "2 ore prima",
    rem_1d: "1 giorno prima",
    rem_2d: "2 giorni prima",
    ed_show_reminders: "Promemoria",
    ed_add_column: "Aggiungi colonna",
    ed_move_left: "Sposta a sinistra",
    ed_move_right: "Sposta a destra",
    ed_duplicate: "Duplica colonna",
    ed_delete_column: "Elimina colonna",
    ed_code_editor: "Editor codice",
    ed_visual_editor: "Editor visuale",
    ed_icon: "Icona (opzionale)",
    ed_card_title: "Titolo scheda (opzionale)",
    ed_card_title_placeholder: "Titolo sopra le colonne",
    ed_sec_view: "Visualizzazione",
    ed_sec_display: "Configurazione",
    ed_sec_filters: "Filtri",
    ed_preset_assignees: "Limita alle persone",
    ed_preset_unassigned: "Non assegnate",
    ed_preset_current_user: "Utente attuale",
    ed_sec_visibility: "Visibilità",
    ed_visibility_hint: "La colonna viene mostrata quando TUTTE le condizioni seguenti sono soddisfatte. Senza condizioni è sempre visibile. Durante la modifica della dashboard le colonne nascoste appaiono attenuate.",
    ed_preset_labels: "Limita ai tag",
    ed_ms_add: "Aggiungi…",
    due_time_lbl: "Ora",
    due_date_lbl: "Data",
    rec_mode_lbl: "Modalità",
    rec_time: "Orario",
    rec_end: "Fine",
    rec_end_never: "Mai",
    rec_end_date: "Fino al",
    rec_end_count: "X volte",
    rec_end_date_lbl: "Fino al",
    rec_max_count_lbl: "Numero",
    rec_remaining: "ancora {0}",
    rec_start_date_lbl: "Dal",
    rec_pattern_dom: "Giorno del mese",
    rec_pattern_nth: "Nº giorno",
    rec_pattern_none: "Dal completamento",
    rec_pattern_due: "Dalla scadenza",
    rec_dom_lbl: "Giorno",
    rec_dom_last: "Ultimo giorno",
    rec_nth_lbl: "Il",
    rec_nth_1: "1º",
    rec_nth_2: "2º",
    rec_nth_3: "3º",
    rec_nth_4: "4º",
    rec_nth_last: "Ultimo",
    rec_anniversary_lbl: "Il",
    rec_dd: "Giorno",
    rec_mm: "Mese",
    rec_dom_short: "º",
    rec_last_short: "ultimo",
    rec_value_lbl: "Ogni",
    rec_unit_lbl: "Unità",
    rec_wd_lbl: "Giorno",
    rec_at_lbl: "Alle",
    rec_lead_lbl: "Riapri in anticipo",
    rec_lead_hint: `Riapre l'attività con questo anticipo rispetto alla nuova scadenza, così viene visualizzata come "in arrivo". 0 = alla scadenza.`,
    rec_todoist_pattern_unsupported: "I sottoschemi non sono supportati con intervallo maggiore di 1.",
    history: "Cronologia",
    history_created: "Creato",
    history_completed: "Completato",
    history_reopened: "Riaperto",
    history_reset: "Ripristino automatico",
    history_changed: "modificato",
    history_empty: "Nessuna cronologia",
    hist_title: "Titolo",
    history_disabled: "Disabilitato",
    ed_show_history: "Cronologie",
    hist_by_user: "Utente",
    ed_show_add_task: "Aggiungi attività",
    assigned_unknown: "Sconosciuto (%s)",
    recurrence_readonly: "Gestito da %s",
    synced_with: "Sincronizzato con %s",
    due_today: "Oggi",
    due_tomorrow: "Domani",
    due_yesterday: "Ieri",
    due_day_after_tomorrow: "Dopodomani",
    due_day_before_yesterday: "L'altroieri",
    due_in_hours: "Tra {0} h {1} min",
    due_in_minutes: "Tra {0} min",
    due_in_seconds: "Adesso",
    due_ago_hours: "{0} h {1} min fa",
    due_ago_minutes: "{0} min fa",
    due_ago_seconds: "Proprio ora",
    calendar_minutes_before: "{value} min prima",
    calendar_hours_before: "{value} ore prima",
    calendar_days_before: "{value} giorni prima",
    ed_show_section: "Campo sezione",
    ed_section_field_no_sections: "Compare quando l'elenco ha delle sezioni",
    section_label: "Sezione",
    ed_list_columns: "Colonne di attività",
    ed_tile_size: "Dimensione caselle",
    ed_tile_size_small: "Piccola",
    ed_tile_size_compact: "Compatta",
    ed_tile_size_medium: "Normale",
    ed_tile_size_large: "Grande",
    due_quick_week: "Tra 1 settimana",
    due_quick_month: "Tra 1 mese",
    due_quick_3months: "Tra 3 mesi",
    ed_offered_persons: "Persone selezionabili",
    ed_offered_persons_hint: "In questa scheda si possono assegnare solo le persone evidenziate",
    ed_show_add_details: "Dettagli alla creazione",
    add_with_details: "Crea con dettagli",
    add_clear: "Cancella",
    plan_note_placeholder: "Obiettivo della giornata",
    plan_empty: "Niente in programma",
    plan_add: "Pianifica un'attività",
    plan_search_placeholder: "Cerca attività…",
    plan_no_results: "Nessuna attività aperta corrispondente",
    plan_carry_over: "Riporta le attività aperte del {0} ({1})",
    plan_move_day: "Altro giorno…",
    plan_day_msg: "Quale giorno per “{0}”?",
    plan_remove: "Rimuovi dal piano",
    plan_for: "Pianifica per…",
    plan_ok: "Pianifica",
    plan_none: "Nessun piano giornaliero trovato. I piani giornalieri possono essere creati in Impostazioni → Integrazioni → Home Tasks.",
    ed_view_lists: "Liste",
    ed_view_day_plan: "Piano giornaliero",
    ed_plan_days: "Giorni mostrati",
    ed_plan_all_lists: "Tutte le liste",
    plan_due_hint: "È nel piano per la data di scadenza: spostala o cambia la data.",
    plan_preview_tip: "Si ripete: un turno successivo di questa attività. Spunta il primo ancora aperto.",
    ed_plan_workdays: "Giorni lavorativi",
    new_entry_link: "Crea una nuova lista o un nuovo piano giornaliero",
    ed_plan_list_missing: "Lista non disponibile",
    picker_list_name: "Home Tasks: Lista",
    picker_plan_name: "Home Tasks: Piano giornaliero",
    picker_list_desc: "Elenchi di attività in colonne, con trascinamento, sottoattività, note e scadenze.",
    picker_plan_desc: "I giorni di un piano giornaliero: attività di più liste nell'ordine in cui le svolgi.",
    ed_plan_carry_over: "Attività non completate dell'ultimo giorno pianificato",
    ed_plan_carry_off: "Lasciale",
    ed_plan_carry_suggest: "Proponi di riportarle",
    ed_plan_carry_auto: "Riportale automaticamente",
    ed_plan_include_due: "Mostra le attività nel giorno di scadenza",
    ed_plan_show_occurrences: "Mostra le attività ricorrenti nei giorni delle prossime occorrenze",
    ed_plan_show_occurrences_hint: "Richiede che le attività compaiano nel giorno di scadenza. Si spunta solo la prima riga aperta; le successive sono anteprime e si possono togliere dal loro giorno."
  },
  pl: {
    ed_default_priority: "Domyślny priorytet",
    ed_default_tags: "Domyślne tagi",
    ed_default_section: "Domyślna sekcja",
    ed_default_none: "– Brak –",
    ed_group_card: "Karta",
    ed_person_off: "Wyłączone",
    ed_person_name: "Imię",
    ed_person_both: "Zdjęcie i imię",
    ed_group_header: "Nagłówek",
    ed_group_tasks: "Zadania",
    ed_show_person_avatar: "Zdjęcie profilowe",
    voice_failed: "Wprowadzanie głosowe nie powiodło się",
    confirm_delete_section: "Usunąć tę sekcję? Zadania w niej staną się nieposortowane.",
    done_section_header: "Gotowe",
    duplicate_task: "Duplikuj",
    move_task: "Przenieś",
    move_task_msg: "Przenieś „{0}” do:",
    ed_show_move: "Przycisk przenoszenia",
    ed_add_section: "+ Dodaj sekcję",
    ed_ai_image_entity: "Encja AI do generowania obrazów",
    ed_ai_image_entity_placeholder: "np. ai_task.openai",
    ed_ai_prompt_prefix: "Prefiks promptu (opcjonalnie)",
    ed_ai_prompt_prefix_placeholder: "np. Minimalistyczna ikona",
    ed_auto_image: "Automatycznie generuj obraz",
    ed_delete_section: "Usuń sekcję",
    ed_external_lists: "Zewnętrzna",
    ed_loading: "Ładowanie…",
    ed_move_down: "Przenieś w dół",
    ed_move_up: "Przenieś w górę",
    ed_sec_sections: "Sekcje",
    ed_section_icon: "Ikona",
    ed_section_name: "Nazwa",
    ed_section_name_prompt: "Nazwa sekcji:",
    ed_sections_empty: "Brak sekcji — zadania będą wyświetlane płasko.",
    ed_sections_select_list_hint: "Najpierw wybierz listę, aby zarządzać jej sekcjami.",
    ed_show_filters: "Filtr statusu",
    ed_show_images: "Obrazy",
    ed_show_person_chips: "Filtr osób",
    ed_show_tag_chips: "Filtr tagów",
    ed_show_tile_title: "Tytuł na kafelkach",
    ed_show_voice: "Wprowadzanie głosowe",
    ed_task_search: "Wyszukiwanie zadań",
    ed_tile_help: "Widok kafelków:\n• Kliknięcie = ukończ\n• Przytrzymanie = edycja\n• Przeciągnięcie = zmiana kolejności",
    ed_view_mode: "Tryb widoku",
    ed_view_mode_list: "Lista",
    ed_view_mode_tiles: "Kafelki",
    voice_input: "Wprowadzanie głosowe",
    voice_stop: "Zatrzymaj nagrywanie",
    img_label: "Obraz",
    img_generate: "Generuj",
    img_regenerate: "Generuj ponownie",
    img_generating: "Generowanie…",
    img_from_media: "Z biblioteki multimediów",
    img_remove: "Usuń obraz",
    img_generate_failed: "Generowanie obrazu nie powiodło się: ",
    img_save_failed: "Zapisywanie obrazu nie powiodło się: ",
    mb_title: "Biblioteka multimediów",
    mb_loading: "Ładowanie…",
    mb_root: "Multimedia",
    mb_back: "Wstecz",
    mb_empty: "Brak plików",
    mb_error: "Błąd: ",
    my_tasks: "Moje zadania",
    add_placeholder: "Dodaj nowe zadanie...",
    add_failed: "Nie udało się dodać zadania",
    draft_details_failed: "Zadanie dodano, ale nie udało się zapisać niektórych szczegółów",
    duplicate_failed: "Nie udało się zduplikować zadania",
    dialog_cancel: "Anuluj",
    dialog_add: "Dodaj",
    filter_all: "Wszystkie",
    filter_open: "Otwarte",
    filter_done: "Ukończone",
    filter_due_soon: "Wkrótce",
    filter_overdue: "Zaległe",
    ed_show_due_soon_filter: "Filtr wkrótce",
    ed_show_overdue_filter: "Filtr zaległe",
    ed_due_soon_days: "Dni naprzód",
    ed_hide_overdue: "Ukryj zaległe",
    progress: "{0} z {1} ukończono",
    empty: "Brak zadań",
    drag_handle: "Przeciągnij, aby zmienić kolejność",
    due_date: "Termin",
    notes: "Notatki",
    notes_placeholder: "Dodaj notatki tutaj",
    notes_edit_hint: "Kliknij, aby edytować",
    sub_items: "Podzadania",
    add_sub_item: "+ Dodaj podzadanie",
    recurrence: "Powtarzanie",
    recurrence_enabled: "Włączone",
    recurrence_every: "Co",
    rec_minutes: "Minuty",
    rec_hours: "Godziny",
    rec_days: "Dni",
    rec_weeks: "Tygodnie",
    rec_months: "Miesiące",
    rec_years: "Lata",
    rec_short_h: "g",
    rec_short_d: "d",
    rec_short_w: "t",
    rec_short_m: "m",
    rec_short_y: "r",
    priority: "Priorytet",
    pri_high: "Wysoki",
    pri_medium: "Średnij",
    pri_low: "Niski",
    pri_urgent: "Pilny",
    pri_critical: "Krytyczny",
    ed_five_priorities: "Pięć poziomów priorytetu (dodaje pilny i krytyczny)",
    ed_show_priority: "Priorytety",
    rec_hourly: "Co godz.",
    rec_daily: "Codziennie",
    rec_weekly: "Co tydz.",
    rec_monthly: "Co mies.",
    rec_yearly: "Rocznie",
    rec_type_interval: "Co …",
    rec_type_weekdays: "W dni robocze",
    rec_wd_0: "Pn",
    rec_wd_1: "Wt",
    rec_wd_2: "Śr",
    rec_wd_3: "Cz",
    rec_wd_4: "Pt",
    rec_wd_5: "So",
    rec_wd_6: "Nd",
    assigned_to: "Przypisane osoby",
    nobody: "– Nikt –",
    delete_task: "Usuń zadanie",
    delete_completed: "Usuń ukończone zadania",
    delete_completed_ok: "Usuń",
    confirm_delete_completed: "Usunąć wszystkie ukończone zadania ({0})?",
    confirm_delete_completed_recurring: "Usunąć wszystkie ukończone zadania ({0})? Ukończone zadania cykliczne pozostaną i otworzą się ponownie przy następnym wystąpieniu.",
    delete_completed_failed: "Nie udało się usunąć ukończonych zadań",
    delete_sub: "Usuń",
    ed_default_filter: "Domyślny filtr",
    ed_list: "Lista",
    ed_title: "Tytuł (opcjonalnie)",
    ed_title_placeholder: "Domyślnie: nazwa listy",
    ed_display: "Wyświetlanie",
    ed_show_title: "Tytuł",
    ed_show_progress: "Postęp",
    ed_show_due_date: "Terminy",
    ed_show_notes: "Notatki",
    ed_show_recurrence: "Powtórzenia",
    ed_show_sub_items: "Podzadania",
    ed_show_person: "Osoby",
    ed_auto_delete: "Natychmiast usuń ukończone",
    ed_compact: "Kompaktowy",
    ed_hide_empty_sections: "Ukryj puste sekcje",
    ed_hide_empty_sections_hint: "Tylko widok listy: ukrywa nagłówki sekcji, które obecnie nie mają widocznych zadań. O tym, co jest widoczne, decydują aktywne filtry, takie jak „Otwarte” lub „Ukończone”.",
    ed_show_tags: "Tagi",
    ed_confirm_complete: "Potwierdź przed ukończeniem",
    ed_tap_to_complete: "Dotknij wiersz, aby ukończyć",
    ed_show_add_due: "Termin przy dodawaniu",
    ed_max_height: "Maks. wysokość (px, 0 = bez limitu)",
    ed_badge_priority: "Znaczniki priorytetu",
    ed_badge_progress: "Znaczniki postępu",
    ed_badge_due: "Znaczniki terminu",
    ed_badge_recurrence: "Znaczniki powtarzania",
    ed_badge_person: "Osoba",
    ed_badge_tags: "Znaczniki tagów",
    ed_badge_reminders: "Znaczniki przypomnień",
    ed_sec_defaults: "Domyślne",
    ed_sec_images: "Obrazy",
    ed_share_images: "Współdziel obrazy z innymi listami",
    ed_share_images_hint: "Wyłączone zachowuje obrazy tej listy osobno — ten sam tytuł na innej liście otrzyma własny obraz.",
    ed_queue_empty: "Nic nie czeka na obraz.",
    ed_queue_pending: "Czeka na obraz: {0}",
    ed_queue_cancel: "Anuluj",
    ed_ai_image_hint: "Dotyczy całej karty, nie tylko tej kolumny.",
    ed_queue_running: "generowanie…",
    ed_queue_title: "Kolejka generowania",
    ed_default_assignee: "Domyślne osoby",
    ed_defaults_saved: "Zapisano",
    ed_defaults_load_failed: "Nie udało się wczytać ustawień domyślnych",
    ed_defaults_save_failed: "Zapis nie powiódł się",
    confirm_complete_msg: "Oznaczyć „{0}” jako ukończone?",
    confirm_complete_ok: "Ukończ",
    ed_hint: "Nowe listy można tworzyć w Ustawienia → Integracje → Home Tasks.",
    tags: "Tagi",
    add_tag: "+ Dodaj tag",
    tag_placeholder: "Nowy tag...",
    remove_tag: "Usuń",
    tag_suggestions_label: "Istniejące tagi",
    tag_no_matches: "Brak pasujących tagów",
    new_sub_item: "Nowe podzadanie",
    remove_reminder: "Usuń przypomnienie",
    sort_label: "Sortuj",
    sort_manual: "Ręcznie",
    sort_due: "Termin",
    sort_priority: "Priorytet",
    sort_title: "Tytuł (A–Z)",
    sort_person: "Przypisany",
    ed_show_sort: "Sortowanie",
    ed_default_sort: "Domyślne sortowanie",
    ed_tag_catalog: "Stałe tagi",
    ed_tag_catalog_hint: "Zawsze podpowiadane przy tagowaniu w tej liście — inne tagi można dodać w zadaniu.",
    ed_default_lead_hint: "Przejmowane przez zadanie po włączeniu jego powtarzania",
    ed_reopen_on_complete: "Od razu ponownie otwieraj zadania cykliczne",
    ed_reopen_on_complete_hint: "Odhaczone zadanie cykliczne wraca od razu, z terminem na następne wystąpienie",
    tag_did_you_mean: "Czy chodziło o {0}?",
    ed_overdue_first: "Zaległe zadania najpierw",
    ed_todo_sort: "Kolejność na liście zadań Home Assistant",
    ed_todo_sort_hint: "Dla encji todo listy (strona zadań, telefon, Assist). Przesuwanie działa tylko przy kolejności ręcznej",
    reminder: "Przypomnienia",
    rem_add: "+ Dodaj przypomnienie",
    rem_none: "Brak przypomnienia",
    rem_at_due: "W czasie terminu",
    rem_5m: "5 min. wcześniej",
    rem_15m: "15 min. wcześniej",
    rem_30m: "30 min. wcześniej",
    rem_1h: "1 godz. wcześniej",
    rem_2h: "2 godz. wcześniej",
    rem_1d: "1 dzień wcześniej",
    rem_2d: "2 dni wcześniej",
    ed_show_reminders: "Przypomnienia",
    ed_add_column: "Dodaj kolumnę",
    ed_move_left: "Przesuń w lewo",
    ed_move_right: "Przesuń w prawo",
    ed_duplicate: "Duplikuj kolumnę",
    ed_delete_column: "Usuń kolumnę",
    ed_code_editor: "Edytor kodu",
    ed_visual_editor: "Edytor wizualny",
    ed_icon: "Ikona (opcjonalnie)",
    ed_card_title: "Tytuł karty (opcjonalnie)",
    ed_card_title_placeholder: "Tytuł nad kolumnami",
    ed_sec_view: "Wyświetlanie",
    ed_sec_display: "Konfiguracja",
    ed_sec_filters: "Filtry",
    ed_preset_assignees: "Ogranicz do osób",
    ed_preset_unassigned: "Nieprzypisane",
    ed_preset_current_user: "Bieżący użytkownik",
    ed_sec_visibility: "Widoczność",
    ed_visibility_hint: "Kolumna jest wyświetlana, gdy WSZYSTKIE poniższe warunki są spełnione. Bez warunków jest zawsze widoczna. Podczas edycji dashboardu ukryte kolumny są przyciemnione.",
    ed_preset_labels: "Ogranicz do tagów",
    ed_ms_add: "Dodaj…",
    due_time_lbl: "Czas",
    due_date_lbl: "Data",
    rec_mode_lbl: "Tryb",
    rec_time: "Godzina",
    rec_end: "Koniec",
    rec_end_never: "Nigdy",
    rec_end_date: "Do",
    rec_end_count: "X razy",
    rec_end_date_lbl: "Do",
    rec_max_count_lbl: "Liczba",
    rec_remaining: "jeszcze {0}",
    rec_start_date_lbl: "Od",
    rec_pattern_dom: "Dzień miesiąca",
    rec_pattern_nth: "N-ty dzień",
    rec_pattern_none: "Od wykonania",
    rec_pattern_due: "Od terminu",
    rec_dom_lbl: "Dzień",
    rec_dom_last: "Ostatni dzień",
    rec_nth_lbl: "W",
    rec_nth_1: "1.",
    rec_nth_2: "2.",
    rec_nth_3: "3.",
    rec_nth_4: "4.",
    rec_nth_last: "Ostatni",
    rec_anniversary_lbl: "W",
    rec_dd: "Dzień",
    rec_mm: "Miesiąc",
    rec_dom_short: ".",
    rec_last_short: "ostatni",
    rec_value_lbl: "Co",
    rec_unit_lbl: "Jednostka",
    rec_wd_lbl: "Dzień tygodnia",
    rec_at_lbl: "O",
    rec_lead_lbl: "Otwórz wcześniej",
    rec_lead_hint: "Ponownie otwiera zadanie na tyle wcześnie przed kolejnym terminem, że pojawia się ono jako „nadchodzące”. 0 = w momencie terminu.",
    rec_todoist_pattern_unsupported: "Podwzorce nie są obsługiwane, gdy interwał jest większy niż 1.",
    history: "Historia",
    history_created: "Utworzono",
    history_completed: "Ukończono",
    history_reopened: "Ponownie otwarto",
    history_reset: "Auto-reset",
    history_changed: "zmieniono",
    history_empty: "Brak historii",
    hist_title: "Tytuł",
    history_disabled: "Wyłączono",
    ed_show_history: "Historie",
    hist_by_user: "Użytkownik",
    ed_show_add_task: "Dodaj zadanie",
    assigned_unknown: "Nieznany (%s)",
    recurrence_readonly: "Zarządzane przez %s",
    synced_with: "Zsynchronizowane z %s",
    due_today: "Dzisiaj",
    due_tomorrow: "Jutro",
    due_yesterday: "Wczoraj",
    due_day_after_tomorrow: "Pojutrze",
    due_day_before_yesterday: "Przedwczoraj",
    due_in_hours: "Za {0} godz. {1} min",
    due_in_minutes: "Za {0} min",
    due_in_seconds: "Teraz",
    due_ago_hours: "{0} godz. {1} min temu",
    due_ago_minutes: "{0} min temu",
    due_ago_seconds: "Właśnie",
    calendar_minutes_before: "{value} min przed",
    calendar_hours_before: "{value} godz. przed",
    calendar_days_before: "{value} dni przed",
    ed_show_section: "Pole sekcji",
    ed_section_field_no_sections: "Pojawi się, gdy lista będzie mieć sekcje",
    section_label: "Sekcja",
    ed_list_columns: "Kolumny zadań",
    ed_tile_size: "Rozmiar kafelków",
    ed_tile_size_small: "Mały",
    ed_tile_size_compact: "Kompaktowy",
    ed_tile_size_medium: "Normalny",
    ed_tile_size_large: "Duży",
    due_quick_week: "Za 1 tydzień",
    due_quick_month: "Za 1 miesiąc",
    due_quick_3months: "Za 3 miesiące",
    ed_offered_persons: "Osoby do wyboru",
    ed_offered_persons_hint: "W tej karcie można przypisać tylko wyróżnione osoby",
    ed_show_add_details: "Szczegóły przy dodawaniu",
    add_with_details: "Dodaj ze szczegółami",
    add_clear: "Wyczyść",
    plan_note_placeholder: "Cel na ten dzień",
    plan_empty: "Nic nie zaplanowano",
    plan_add: "Zaplanuj zadanie",
    plan_search_placeholder: "Szukaj zadań…",
    plan_no_results: "Brak pasujących otwartych zadań",
    plan_carry_over: "Przenieś otwarte zadania z {0} ({1})",
    plan_move_day: "Inny dzień…",
    plan_day_msg: "Który dzień dla „{0}”?",
    plan_remove: "Usuń z planu",
    plan_for: "Zaplanuj na…",
    plan_ok: "Zaplanuj",
    plan_none: "Nie znaleziono planu dnia. Plany dnia można tworzyć w Ustawienia → Integracje → Home Tasks.",
    ed_view_lists: "Listy",
    ed_view_day_plan: "Plan dnia",
    ed_plan_days: "Wyświetlane dni",
    ed_plan_all_lists: "Wszystkie listy",
    plan_due_hint: "Jest w planie ze względu na termin: przenieś zadanie lub zmień datę.",
    plan_preview_tip: "Powtarza się: późniejsza runda tego zadania. Odhacz pierwszą otwartą.",
    ed_plan_workdays: "Dni robocze",
    new_entry_link: "Utwórz nową listę lub plan dnia",
    ed_plan_list_missing: "Lista niedostępna",
    picker_list_name: "Home Tasks: Lista",
    picker_plan_name: "Home Tasks: Plan dnia",
    picker_list_desc: "Listy zadań w kolumnach, z przeciąganiem, podzadaniami, notatkami i terminami.",
    picker_plan_desc: "Dni planu dnia: zadania z kilku list w kolejności, w jakiej je wykonujesz.",
    ed_plan_carry_over: "Niewykonane zadania z ostatniego zaplanowanego dnia",
    ed_plan_carry_off: "Zostaw je",
    ed_plan_carry_suggest: "Zaproponuj przeniesienie",
    ed_plan_carry_auto: "Przenieś automatycznie",
    ed_plan_include_due: "Pokazuj zadania w dniu ich terminu",
    ed_plan_show_occurrences: "Pokazuj zadania cykliczne w dniach ich kolejnych wystąpień",
    ed_plan_show_occurrences_hint: "Wymaga pokazywania zadań w dniu terminu. Odhaczyć można tylko pierwszy otwarty wiersz; kolejne są podglądem i można je zdjąć z ich dnia."
  },
  sv: {
    ed_default_priority: "Standardprioritet",
    ed_default_tags: "Standardtaggar",
    ed_default_section: "Standardavsnitt",
    ed_default_none: "– Ingen –",
    ed_group_card: "Kort",
    ed_person_off: "Av",
    ed_person_name: "Namn",
    ed_person_both: "Bild och namn",
    ed_group_header: "Sidhuvud",
    ed_group_tasks: "Uppgifter",
    ed_show_person_avatar: "Profilbild",
    voice_failed: "Röstinmatning misslyckades",
    confirm_delete_section: "Ta bort det här avsnittet? Uppgifter i det blir osorterade.",
    done_section_header: "Klar",
    duplicate_task: "Duplicera",
    move_task: "Flytta",
    move_task_msg: "Flytta ”{0}” till:",
    ed_show_move: "Flytta-knapp",
    ed_add_section: "+ Lägg till avsnitt",
    ed_ai_image_entity: "AI-entitet för bildgenerering",
    ed_ai_image_entity_placeholder: "t.ex. ai_task.openai",
    ed_ai_prompt_prefix: "Promptprefix (valfritt)",
    ed_ai_prompt_prefix_placeholder: "t.ex. Minimalistisk ikon av",
    ed_auto_image: "Generera bild automatiskt",
    ed_delete_section: "Ta bort avsnitt",
    ed_external_lists: "Extern",
    ed_loading: "Läser in…",
    ed_move_down: "Flytta ned",
    ed_move_up: "Flytta upp",
    ed_sec_sections: "Avsnitt",
    ed_section_icon: "Ikon",
    ed_section_name: "Namn",
    ed_section_name_prompt: "Avsnittsnamn:",
    ed_sections_empty: "Inga avsnitt än — uppgifter visas platt.",
    ed_sections_select_list_hint: "Välj en lista först för att hantera dess avsnitt.",
    ed_show_filters: "Statusfilter",
    ed_show_images: "Bilder",
    ed_show_person_chips: "Personfilter",
    ed_show_tag_chips: "Taggfilter",
    ed_show_tile_title: "Titel i rutor",
    ed_show_voice: "Röstinmatning",
    ed_task_search: "Uppgiftssökning",
    ed_tile_help: "Rutvy:\n• Klick = slutför\n• Håll = redigera\n• Dra = ändra ordning",
    ed_view_mode: "Visningsläge",
    ed_view_mode_list: "Lista",
    ed_view_mode_tiles: "Rutor",
    voice_input: "Röstinmatning",
    voice_stop: "Stoppa inspelning",
    img_label: "Bild",
    img_generate: "Generera",
    img_regenerate: "Generera igen",
    img_generating: "Genererar…",
    img_from_media: "Från mediabibliotek",
    img_remove: "Ta bort bild",
    img_generate_failed: "Bildgenerering misslyckades: ",
    img_save_failed: "Det gick inte att spara bilden: ",
    mb_title: "Mediabibliotek",
    mb_loading: "Läser in…",
    mb_root: "Media",
    mb_back: "Tillbaka",
    mb_empty: "Inga filer",
    mb_error: "Fel: ",
    my_tasks: "Mina uppgifter",
    add_placeholder: "Lägg till ny uppgift...",
    add_failed: "Kunde inte lägga till uppgiften",
    draft_details_failed: "Uppgiften har lagts till, men vissa detaljer kunde inte sparas",
    duplicate_failed: "Kunde inte duplicera uppgiften",
    dialog_cancel: "Avbryt",
    dialog_add: "Lägg till",
    filter_all: "Alla",
    filter_open: "Öppna",
    filter_done: "Klara",
    filter_due_soon: "Snart",
    filter_overdue: "Försenade",
    ed_show_due_soon_filter: "Snart-filter",
    ed_show_overdue_filter: "Försenade-filter",
    ed_due_soon_days: "Dagar framåt",
    ed_hide_overdue: "Dölj försenade",
    progress: "{0} av {1} klara",
    empty: "Inga uppgifter",
    drag_handle: "Dra för att ändra ordning",
    due_date: "Förfallodatum",
    notes: "Anteckningar",
    notes_placeholder: "Lägg till anteckningar här",
    notes_edit_hint: "Klicka för att redigera",
    sub_items: "Deluppgifter",
    add_sub_item: "+ Lägg till deluppgift",
    recurrence: "Upprepning",
    recurrence_enabled: "Aktiverad",
    recurrence_every: "Var",
    rec_minutes: "Minuter",
    rec_hours: "Timmar",
    rec_days: "Dagar",
    rec_weeks: "Veckor",
    rec_months: "Månader",
    rec_years: "År",
    rec_short_h: "t",
    rec_short_d: "d",
    rec_short_w: "v",
    rec_short_m: "mån",
    rec_short_y: "år",
    priority: "Prioritet",
    pri_high: "Hög",
    pri_medium: "Medel",
    pri_low: "Låg",
    pri_urgent: "Brådskande",
    pri_critical: "Kritisk",
    ed_five_priorities: "Fem prioritetsnivåer (lägger till brådskande och kritisk)",
    ed_show_priority: "Prioriteter",
    rec_hourly: "Varje timme",
    rec_daily: "Dagligen",
    rec_weekly: "Veckovis",
    rec_monthly: "Månadsvis",
    rec_yearly: "Årligen",
    rec_type_interval: "Var …",
    rec_type_weekdays: "På vardagar",
    rec_wd_0: "Mån",
    rec_wd_1: "Tis",
    rec_wd_2: "Ons",
    rec_wd_3: "Tor",
    rec_wd_4: "Fre",
    rec_wd_5: "Lör",
    rec_wd_6: "Sön",
    assigned_to: "Tilldelade personer",
    nobody: "– Ingen –",
    delete_task: "Ta bort uppgift",
    delete_completed: "Ta bort slutförda uppgifter",
    delete_completed_ok: "Ta bort",
    confirm_delete_completed: "Ta bort alla {0} slutförda uppgifter?",
    confirm_delete_completed_recurring: "Ta bort alla {0} slutförda uppgifter? Slutförda återkommande uppgifter ligger kvar och öppnas igen vid nästa förekomst.",
    delete_completed_failed: "Det gick inte att ta bort slutförda uppgifter",
    delete_sub: "Ta bort",
    ed_default_filter: "Standardfilter",
    ed_list: "Lista",
    ed_title: "Titel (valfritt)",
    ed_title_placeholder: "Standard: listnamn",
    ed_display: "Visning",
    ed_show_title: "Titel",
    ed_show_progress: "Framsteg",
    ed_show_due_date: "Förfallodatum",
    ed_show_notes: "Anteckningar",
    ed_show_recurrence: "Upprepningar",
    ed_show_sub_items: "Deluppgifter",
    ed_show_person: "Personer",
    ed_auto_delete: "Ta bort slutförda omedelbart",
    ed_compact: "Kompakt",
    ed_hide_empty_sections: "Dölj tomma avsnitt",
    ed_hide_empty_sections_hint: "Endast listvy: döljer avsnittsrubriker som för närvarande inte har några synliga uppgifter. Aktiva filter som ”Öppna” eller ”Klara” avgör vad som räknas som synligt.",
    ed_show_tags: "Taggar",
    ed_confirm_complete: "Bekräfta innan slutförande",
    ed_tap_to_complete: "Tryck på raden för att slutföra",
    ed_show_add_due: "Förfallodatum vid tillägg",
    ed_max_height: "Maxhöjd (px, 0 = obegränsad)",
    ed_badge_priority: "Prioritetschips",
    ed_badge_progress: "Förloppschips",
    ed_badge_due: "Förfallochips",
    ed_badge_recurrence: "Upprepningschips",
    ed_badge_person: "Person",
    ed_badge_tags: "Taggchips",
    ed_badge_reminders: "Påminnelsechips",
    ed_sec_defaults: "Standardvärden",
    ed_sec_images: "Bilder",
    ed_share_images: "Dela bilder med andra listor",
    ed_share_images_hint: "Av håller listans bilder för sig själv — samma uppgiftstitel i en annan lista får en egen bild.",
    ed_queue_empty: "Inget väntar på en bild.",
    ed_queue_pending: "Väntar på en bild: {0}",
    ed_queue_cancel: "Avbryt",
    ed_ai_image_hint: "Gäller hela kortet, inte bara den här kolumnen.",
    ed_queue_running: "skapas…",
    ed_queue_title: "Genereringskö",
    ed_default_assignee: "Standardpersoner",
    ed_defaults_saved: "Sparat",
    ed_defaults_load_failed: "Det gick inte att läsa in standardvärdena",
    ed_defaults_save_failed: "Det gick inte att spara",
    confirm_complete_msg: "Markera ”{0}” som slutförd?",
    confirm_complete_ok: "Slutför",
    ed_hint: "Nya listor kan skapas under Inställningar → Integrationer → Home Tasks.",
    tags: "Taggar",
    add_tag: "+ Lägg till tagg",
    tag_placeholder: "Ny tagg...",
    remove_tag: "Ta bort",
    tag_suggestions_label: "Befintliga taggar",
    tag_no_matches: "Inga matchande taggar",
    new_sub_item: "Ny deluppgift",
    remove_reminder: "Ta bort påminnelse",
    sort_label: "Sortera",
    sort_manual: "Manuell",
    sort_due: "Förfallodatum",
    sort_priority: "Prioritet",
    sort_title: "Titel (A–Ö)",
    sort_person: "Tilldelad",
    ed_show_sort: "Sortering",
    ed_default_sort: "Standardsortering",
    ed_tag_catalog: "Fasta taggar",
    ed_tag_catalog_hint: "Föreslås alltid när du taggar i den här listan — andra taggar kan läggas till på uppgiften.",
    ed_default_lead_hint: "Tas över av en uppgift när dess upprepning slås på",
    ed_reopen_on_complete: "Öppna återkommande uppgifter direkt igen",
    ed_reopen_on_complete_hint: "En avbockad återkommande uppgift kommer tillbaka direkt, med förfallodag vid nästa tillfälle",
    tag_did_you_mean: "Menade du {0}?",
    ed_overdue_first: "Försenade uppgifter först",
    ed_todo_sort: "Ordning i Home Assistants att göra-lista",
    ed_todo_sort_hint: "För listans att göra-entitet (att göra-sidan, telefonen, Assist). Objekt kan bara flyttas i manuell ordning",
    reminder: "Påminnelser",
    rem_add: "+ Lägg till påminnelse",
    rem_none: "Ingen påminnelse",
    rem_at_due: "Vid förfallotid",
    rem_5m: "5 min. före",
    rem_15m: "15 min. före",
    rem_30m: "30 min. före",
    rem_1h: "1 timme före",
    rem_2h: "2 timmar före",
    rem_1d: "1 dag före",
    rem_2d: "2 dagar före",
    ed_show_reminders: "Påminnelser",
    ed_add_column: "Lägg till kolumn",
    ed_move_left: "Flytta vänster",
    ed_move_right: "Flytta höger",
    ed_duplicate: "Duplicera kolumn",
    ed_delete_column: "Ta bort kolumn",
    ed_code_editor: "Kodredigerare",
    ed_visual_editor: "Visuell redigerare",
    ed_icon: "Ikon (valfritt)",
    ed_card_title: "Korttitel (valfritt)",
    ed_card_title_placeholder: "Titel ovanför kolumner",
    ed_sec_view: "Visning",
    ed_sec_display: "Konfiguration",
    ed_sec_filters: "Filter",
    ed_preset_assignees: "Begränsa till personer",
    ed_preset_unassigned: "Ej tilldelade",
    ed_preset_current_user: "Aktuell användare",
    ed_sec_visibility: "Synlighet",
    ed_visibility_hint: "Kolumnen visas när ALLA villkor nedan är uppfyllda. Utan villkor visas den alltid. När instrumentpanelen redigeras visas dolda kolumner nedtonade.",
    ed_preset_labels: "Begränsa till taggar",
    ed_ms_add: "Lägg till…",
    due_time_lbl: "Tid",
    due_date_lbl: "Datum",
    rec_mode_lbl: "Läge",
    rec_time: "Tid",
    rec_end: "Slut",
    rec_end_never: "Aldrig",
    rec_end_date: "Till",
    rec_end_count: "X gånger",
    rec_end_date_lbl: "Till",
    rec_max_count_lbl: "Antal",
    rec_remaining: "{0} kvar",
    rec_start_date_lbl: "Från",
    rec_pattern_dom: "Dag i månaden",
    rec_pattern_nth: "Nte veckodag",
    rec_pattern_none: "Från slutförande",
    rec_pattern_due: "Från förfallodatum",
    rec_dom_lbl: "Dag",
    rec_dom_last: "Sista dagen",
    rec_nth_lbl: "På",
    rec_nth_1: "1:a",
    rec_nth_2: "2:a",
    rec_nth_3: "3:e",
    rec_nth_4: "4:e",
    rec_nth_last: "Sista",
    rec_anniversary_lbl: "Den",
    rec_dd: "Dag",
    rec_mm: "Månad",
    rec_dom_short: ":a",
    rec_last_short: "sista",
    rec_value_lbl: "Var",
    rec_unit_lbl: "Enhet",
    rec_wd_lbl: "Veckodag",
    rec_at_lbl: "Kl.",
    rec_lead_lbl: "Öppna igen tidigt",
    rec_lead_hint: "Öppnar uppgiften på nytt så här långt innan den förfaller igen, så att den visas som kommande. 0 = när den förfaller.",
    rec_todoist_pattern_unsupported: "Undermönster stöds inte när intervallet är större än 1.",
    history: "Historik",
    history_created: "Skapad",
    history_completed: "Avklarad",
    history_reopened: "Öppnad igen",
    history_reset: "Auto-återställd",
    history_changed: "ändrad",
    history_empty: "Ingen historik",
    hist_title: "Titel",
    history_disabled: "Inaktiverad",
    ed_show_history: "Historiker",
    hist_by_user: "Användare",
    ed_show_add_task: "Lägg till uppgift",
    assigned_unknown: "Okänd (%s)",
    recurrence_readonly: "Hanteras av %s",
    synced_with: "Synkroniserat med %s",
    due_today: "Idag",
    due_tomorrow: "Imorgon",
    due_yesterday: "Igår",
    due_day_after_tomorrow: "Övermorgon",
    due_day_before_yesterday: "Förrgår",
    due_in_hours: "Om {0} tim {1} min",
    due_in_minutes: "Om {0} min",
    due_in_seconds: "Nu",
    due_ago_hours: "{0} tim {1} min sedan",
    due_ago_minutes: "{0} min sedan",
    due_ago_seconds: "Just nu",
    calendar_minutes_before: "{value} min innan",
    calendar_hours_before: "{value} tim innan",
    calendar_days_before: "{value} dagar innan",
    ed_show_section: "Avsnittsfält",
    ed_section_field_no_sections: "Visas när listan har avsnitt",
    section_label: "Avsnitt",
    ed_list_columns: "Uppgiftskolumner",
    ed_tile_size: "Rutstorlek",
    ed_tile_size_small: "Liten",
    ed_tile_size_compact: "Kompakt",
    ed_tile_size_medium: "Normal",
    ed_tile_size_large: "Stor",
    due_quick_week: "Om 1 vecka",
    due_quick_month: "Om 1 månad",
    due_quick_3months: "Om 3 månader",
    ed_offered_persons: "Valbara personer",
    ed_offered_persons_hint: "Endast markerade personer kan tilldelas i det här kortet",
    ed_show_add_details: "Detaljer vid tillägg",
    add_with_details: "Lägg till med detaljer",
    add_clear: "Rensa",
    plan_note_placeholder: "Fokus för dagen",
    plan_empty: "Inget planerat",
    plan_add: "Planera en uppgift",
    plan_search_placeholder: "Sök uppgifter…",
    plan_no_results: "Inga matchande öppna uppgifter",
    plan_carry_over: "Ta över öppna uppgifter från {0} ({1})",
    plan_move_day: "Annan dag…",
    plan_day_msg: "Vilken dag för ”{0}”?",
    plan_remove: "Ta bort från planen",
    plan_for: "Planera för…",
    plan_ok: "Planera",
    plan_none: "Ingen dagsplan hittades. Dagsplaner kan skapas under Inställningar → Integrationer → Home Tasks.",
    ed_view_lists: "Listor",
    ed_view_day_plan: "Dagsplan",
    ed_plan_days: "Visade dagar",
    ed_plan_all_lists: "Alla listor",
    plan_due_hint: "Står i planen genom sitt förfallodatum: flytta den eller ändra datumet.",
    plan_preview_tip: "Upprepas: en senare omgång av uppgiften. Bocka av den första öppna.",
    ed_plan_workdays: "Arbetsdagar",
    new_entry_link: "Skapa en ny lista eller dagsplan",
    ed_plan_list_missing: "Listan är inte tillgänglig",
    picker_list_name: "Home Tasks: Lista",
    picker_plan_name: "Home Tasks: Dagsplan",
    picker_list_desc: "Uppgiftslistor i kolumner, med dra och släpp, deluppgifter, anteckningar och förfallodatum.",
    picker_plan_desc: "Dagarna i en dagsplan: uppgifter från flera listor i den ordning du gör dem.",
    ed_plan_carry_over: "Ofärdiga uppgifter från den senast planerade dagen",
    ed_plan_carry_off: "Låt dem vara",
    ed_plan_carry_suggest: "Erbjud att flytta över dem",
    ed_plan_carry_auto: "Flytta över dem automatiskt",
    ed_plan_include_due: "Visa uppgifter på dagen de förfaller",
    ed_plan_show_occurrences: "Visa återkommande uppgifter på dagarna för kommande tillfällen",
    ed_plan_show_occurrences_hint: "Kräver att uppgifter visas på förfallodagen. Bara den första öppna raden kan bockas av; de senare är förhandsvisningar och kan tas bort från sin dag."
  },
  fr: {
    ed_default_priority: "Priorité par défaut",
    ed_default_tags: "Étiquettes par défaut",
    ed_default_section: "Section par défaut",
    ed_default_none: "– Aucune –",
    ed_group_card: "Carte",
    ed_person_off: "Désactivé",
    ed_person_name: "Nom",
    ed_person_both: "Photo et nom",
    ed_group_header: "En-tête",
    ed_group_tasks: "Tâches",
    ed_show_person_avatar: "Photo de profil",
    voice_failed: "Échec de la saisie vocale",
    confirm_delete_section: "Supprimer cette section ? Les tâches qu'elle contient ne seront plus triées.",
    done_section_header: "Terminé",
    duplicate_task: "Dupliquer",
    move_task: "Déplacer",
    move_task_msg: "Déplacer « {0} » vers :",
    ed_show_move: "Bouton Déplacer",
    ed_add_section: "+ Ajouter une section",
    ed_ai_image_entity: "Entité IA pour la génération d'images",
    ed_ai_image_entity_placeholder: "ex. ai_task.openai",
    ed_ai_prompt_prefix: "Préfixe d'invite (facultatif)",
    ed_ai_prompt_prefix_placeholder: "ex. Icône minimaliste de",
    ed_auto_image: "Générer l'image automatiquement",
    ed_delete_section: "Supprimer la section",
    ed_external_lists: "Externe",
    ed_loading: "Chargement…",
    ed_move_down: "Déplacer vers le bas",
    ed_move_up: "Déplacer vers le haut",
    ed_sec_sections: "Sections",
    ed_section_icon: "Icône",
    ed_section_name: "Nom",
    ed_section_name_prompt: "Nom de la section :",
    ed_sections_empty: "Aucune section pour l'instant — les tâches s'affichent à plat.",
    ed_sections_select_list_hint: "Sélectionnez d'abord une liste pour gérer ses sections.",
    ed_show_filters: "Filtre d'état",
    ed_show_images: "Images",
    ed_show_person_chips: "Filtre de personnes",
    ed_show_tag_chips: "Filtre d'étiquettes",
    ed_show_tile_title: "Titre sur les tuiles",
    ed_show_voice: "Saisie vocale",
    ed_task_search: "Recherche de tâches",
    ed_tile_help: "Vue en tuiles :\n• Clic = terminer\n• Maintenir = modifier\n• Glisser = réorganiser",
    ed_view_mode: "Mode d'affichage",
    ed_view_mode_list: "Liste",
    ed_view_mode_tiles: "Tuiles",
    voice_input: "Saisie vocale",
    voice_stop: "Arrêter l'enregistrement",
    img_label: "Image",
    img_generate: "Générer",
    img_regenerate: "Régénérer",
    img_generating: "Génération…",
    img_from_media: "Depuis la médiathèque",
    img_remove: "Supprimer l'image",
    img_generate_failed: "Échec de la génération de l'image : ",
    img_save_failed: "Échec de l'enregistrement de l'image : ",
    mb_title: "Médiathèque",
    mb_loading: "Chargement…",
    mb_root: "Médias",
    mb_back: "Retour",
    mb_empty: "Aucun fichier",
    mb_error: "Erreur : ",
    my_tasks: "Mes tâches",
    add_placeholder: "Ajouter une nouvelle tâche...",
    add_failed: "Impossible d'ajouter la tâche",
    draft_details_failed: "Tâche créée, mais certains détails n'ont pas pu être enregistrés",
    duplicate_failed: "Impossible de dupliquer la tâche",
    dialog_cancel: "Annuler",
    dialog_add: "Ajouter",
    filter_all: "Toutes",
    filter_open: "Ouvertes",
    filter_done: "Terminées",
    filter_due_soon: "Bientôt",
    filter_overdue: "En retard",
    ed_show_due_soon_filter: "Filtre bientôt",
    ed_show_overdue_filter: "Filtre en retard",
    ed_due_soon_days: "Jours à venir",
    ed_hide_overdue: "Masquer en retard",
    progress: "{0} sur {1} terminées",
    empty: "Aucune tâche",
    drag_handle: "Glisser pour réorganiser",
    due_date: "Échéance",
    notes: "Notes",
    notes_placeholder: "Ajouter des notes ici",
    notes_edit_hint: "Cliquer pour modifier",
    sub_items: "Sous-tâches",
    add_sub_item: "+ Ajouter une sous-tâche",
    recurrence: "Récurrence",
    recurrence_enabled: "Activée",
    recurrence_every: "Tous les",
    rec_minutes: "Minutes",
    rec_hours: "Heures",
    rec_days: "Jours",
    rec_weeks: "Semaines",
    rec_months: "Mois",
    rec_years: "Années",
    rec_short_h: "h",
    rec_short_d: "j",
    rec_short_w: "s",
    rec_short_m: "m",
    rec_short_y: "a",
    priority: "Priorité",
    pri_high: "Haute",
    pri_medium: "Moyenne",
    pri_low: "Basse",
    pri_urgent: "Urgente",
    pri_critical: "Critique",
    ed_five_priorities: "Cinq niveaux de priorité (ajoute urgente et critique)",
    ed_show_priority: "Priorités",
    rec_hourly: "Horaire",
    rec_daily: "Quotidien",
    rec_weekly: "Hebdomadaire",
    rec_monthly: "Mensuel",
    rec_yearly: "Annuel",
    rec_type_interval: "Tous les …",
    rec_type_weekdays: "Les jours de semaine",
    rec_wd_0: "Lun",
    rec_wd_1: "Mar",
    rec_wd_2: "Mer",
    rec_wd_3: "Jeu",
    rec_wd_4: "Ven",
    rec_wd_5: "Sam",
    rec_wd_6: "Dim",
    assigned_to: "Personnes assignées",
    nobody: "– Personne –",
    delete_task: "Supprimer la tâche",
    delete_completed: "Supprimer les tâches terminées",
    delete_completed_ok: "Supprimer",
    confirm_delete_completed: "Supprimer toutes les {0} tâches terminées ?",
    confirm_delete_completed_recurring: "Supprimer toutes les {0} tâches terminées ? Les tâches récurrentes terminées restent et se rouvriront à leur prochaine échéance.",
    delete_completed_failed: "Impossible de supprimer les tâches terminées",
    delete_sub: "Supprimer",
    ed_default_filter: "Filtre par défaut",
    ed_list: "Liste",
    ed_title: "Titre (optionnel)",
    ed_title_placeholder: "Par défaut : nom de la liste",
    ed_display: "Affichage",
    ed_show_title: "Titre",
    ed_show_progress: "Progression",
    ed_show_due_date: "Échéances",
    ed_show_notes: "Notes",
    ed_show_recurrence: "Récurrences",
    ed_show_sub_items: "Sous-tâches",
    ed_show_person: "Personnes",
    ed_auto_delete: "Supprimer les terminées immédiatement",
    ed_compact: "Compact",
    ed_hide_empty_sections: "Masquer les sections vides",
    ed_hide_empty_sections_hint: "Vue liste uniquement : masque les en-têtes de section qui n'ont actuellement aucune tâche visible. Les filtres actifs comme « Ouvertes » ou « Terminées » déterminent ce qui est considéré comme visible.",
    ed_show_tags: "Étiquettes",
    ed_confirm_complete: "Confirmer avant de terminer",
    ed_tap_to_complete: "Toucher la ligne pour terminer",
    ed_show_add_due: "Échéance à la création",
    ed_max_height: "Hauteur max (px, 0 = illimitée)",
    ed_badge_priority: "Puces priorité",
    ed_badge_progress: "Puces progression",
    ed_badge_due: "Puces échéance",
    ed_badge_recurrence: "Puces récurrence",
    ed_badge_person: "Personne",
    ed_badge_tags: "Puces étiquettes",
    ed_badge_reminders: "Puces rappel",
    ed_sec_defaults: "Valeurs par défaut",
    ed_sec_images: "Images",
    ed_share_images: "Partager les images avec d'autres listes",
    ed_share_images_hint: "Désactivé garde les images de cette liste pour elle — le même titre dans une autre liste obtient sa propre image.",
    ed_queue_empty: "Rien n'attend d'image.",
    ed_queue_pending: "En attente d'une image : {0}",
    ed_queue_cancel: "Annuler",
    ed_ai_image_hint: "S'applique à toute la carte, pas seulement à cette colonne.",
    ed_queue_running: "en cours…",
    ed_queue_title: "File de génération",
    ed_default_assignee: "Personnes par défaut",
    ed_defaults_saved: "Enregistré",
    ed_defaults_load_failed: "Impossible de charger les valeurs par défaut",
    ed_defaults_save_failed: "Échec de l'enregistrement",
    confirm_complete_msg: "Marquer « {0} » comme terminée ?",
    confirm_complete_ok: "Terminer",
    ed_hint: "De nouvelles listes peuvent être créées dans Paramètres → Intégrations → Home Tasks.",
    tags: "Étiquettes",
    add_tag: "+ Ajouter une étiquette",
    tag_placeholder: "Nouvelle étiquette...",
    remove_tag: "Supprimer",
    tag_suggestions_label: "Étiquettes existantes",
    tag_no_matches: "Aucune étiquette correspondante",
    new_sub_item: "Nouvelle sous-tâche",
    remove_reminder: "Supprimer le rappel",
    sort_label: "Trier",
    sort_manual: "Manuel",
    sort_due: "Échéance",
    sort_priority: "Priorité",
    sort_title: "Titre (A–Z)",
    sort_person: "Assigné",
    ed_show_sort: "Tri",
    ed_default_sort: "Tri par défaut",
    ed_tag_catalog: "Étiquettes fixes",
    ed_tag_catalog_hint: "Toujours proposées lors de l'étiquetage dans cette liste — d'autres étiquettes peuvent être ajoutées dans la tâche.",
    ed_default_lead_hint: "Repris par une tâche lorsque sa répétition est activée",
    ed_reopen_on_complete: "Rouvrir immédiatement les tâches récurrentes",
    ed_reopen_on_complete_hint: "Une tâche récurrente cochée revient aussitôt, avec l'échéance de sa prochaine occurrence",
    tag_did_you_mean: "Vouliez-vous dire {0} ?",
    ed_overdue_first: "Tâches en retard en premier",
    ed_todo_sort: "Ordre dans la liste de tâches de Home Assistant",
    ed_todo_sort_hint: "Pour l'entité todo de la liste (page Tâches, téléphone, Assist). Les éléments ne se déplacent qu'en ordre manuel",
    reminder: "Rappels",
    rem_add: "+ Ajouter un rappel",
    rem_none: "Aucun rappel",
    rem_at_due: "À l’heure d’échéance",
    rem_5m: "5 min. avant",
    rem_15m: "15 min. avant",
    rem_30m: "30 min. avant",
    rem_1h: "1 heure avant",
    rem_2h: "2 heures avant",
    rem_1d: "1 jour avant",
    rem_2d: "2 jours avant",
    ed_show_reminders: "Rappels",
    ed_add_column: "Ajouter une colonne",
    ed_move_left: "Déplacer à gauche",
    ed_move_right: "Déplacer à droite",
    ed_duplicate: "Dupliquer la colonne",
    ed_delete_column: "Supprimer la colonne",
    ed_code_editor: "Éditeur de code",
    ed_visual_editor: "Éditeur visuel",
    ed_icon: "Icône (optionnel)",
    ed_card_title: "Titre de la carte (optionnel)",
    ed_card_title_placeholder: "Titre au-dessus des colonnes",
    ed_sec_view: "Affichage",
    ed_sec_display: "Configuration",
    ed_sec_filters: "Filtres",
    ed_preset_assignees: "Limiter aux personnes",
    ed_preset_unassigned: "Non assignées",
    ed_preset_current_user: "Utilisateur actuel",
    ed_sec_visibility: "Visibilité",
    ed_visibility_hint: "La colonne s'affiche lorsque TOUTES les conditions ci-dessous sont remplies. Sans condition, elle s'affiche toujours. Pendant la modification du tableau de bord, les colonnes masquées apparaissent estompées.",
    ed_preset_labels: "Limiter aux étiquettes",
    ed_ms_add: "Ajouter…",
    due_time_lbl: "Heure",
    due_date_lbl: "Date",
    rec_mode_lbl: "Mode",
    rec_time: "Heure",
    rec_end: "Fin",
    rec_end_never: "Jamais",
    rec_end_date: "Jusqu'au",
    rec_end_count: "X fois",
    rec_end_date_lbl: "Jusqu'au",
    rec_max_count_lbl: "Nombre",
    rec_remaining: "encore {0}",
    rec_start_date_lbl: "À partir du",
    rec_pattern_dom: "Jour du mois",
    rec_pattern_nth: "Nième jour",
    rec_pattern_none: "Depuis l'achèvement",
    rec_pattern_due: "Depuis l'échéance",
    rec_dom_lbl: "Jour",
    rec_dom_last: "Dernier jour",
    rec_nth_lbl: "Le",
    rec_nth_1: "1er",
    rec_nth_2: "2e",
    rec_nth_3: "3e",
    rec_nth_4: "4e",
    rec_nth_last: "Dernier",
    rec_anniversary_lbl: "Le",
    rec_dd: "Jour",
    rec_mm: "Mois",
    rec_dom_short: "e",
    rec_last_short: "dernier",
    rec_value_lbl: "Tous les",
    rec_unit_lbl: "Unité",
    rec_wd_lbl: "Jour",
    rec_at_lbl: "À",
    rec_lead_lbl: "Réouverture anticipée",
    rec_lead_hint: "Rouvre la tâche ce délai avant sa prochaine échéance, pour qu'elle apparaisse « à venir ». 0 = à l'échéance.",
    rec_todoist_pattern_unsupported: "Les sous-modèles ne sont pas pris en charge si l'intervalle est supérieur à 1.",
    history: "Historique",
    history_created: "Créé",
    history_completed: "Terminé",
    history_reopened: "Réouvert",
    history_reset: "Réinitialisation auto.",
    history_changed: "modifié",
    history_empty: "Aucun historique",
    hist_title: "Titre",
    history_disabled: "Désactivé",
    ed_show_history: "Historiques",
    hist_by_user: "Utilisateur",
    ed_show_add_task: "Ajouter tâche",
    assigned_unknown: "Inconnu (%s)",
    recurrence_readonly: "Géré par %s",
    synced_with: "Synchronisé avec %s",
    due_today: "Aujourd'hui",
    due_tomorrow: "Demain",
    due_yesterday: "Hier",
    due_day_after_tomorrow: "Après-demain",
    due_day_before_yesterday: "Avant-hier",
    due_in_hours: "Dans {0} h {1} min",
    due_in_minutes: "Dans {0} min",
    due_in_seconds: "Maintenant",
    due_ago_hours: "Il y a {0} h {1} min",
    due_ago_minutes: "Il y a {0} min",
    due_ago_seconds: "À l'instant",
    calendar_minutes_before: "{value} min avant",
    calendar_hours_before: "{value} h avant",
    calendar_days_before: "{value} j avant",
    ed_show_section: "Champ de section",
    ed_section_field_no_sections: "Apparaît dès que la liste a des sections",
    section_label: "Section",
    ed_list_columns: "Colonnes de tâches",
    ed_tile_size: "Taille des tuiles",
    ed_tile_size_small: "Petite",
    ed_tile_size_compact: "Compacte",
    ed_tile_size_medium: "Normale",
    ed_tile_size_large: "Grande",
    due_quick_week: "Dans 1 semaine",
    due_quick_month: "Dans 1 mois",
    due_quick_3months: "Dans 3 mois",
    ed_offered_persons: "Personnes sélectionnables",
    ed_offered_persons_hint: "Seules les personnes en surbrillance peuvent être assignées dans cette carte",
    ed_show_add_details: "Détails à la création",
    add_with_details: "Créer avec détails",
    add_clear: "Effacer",
    plan_note_placeholder: "Objectif du jour",
    plan_empty: "Rien de prévu",
    plan_add: "Planifier une tâche",
    plan_search_placeholder: "Rechercher des tâches…",
    plan_no_results: "Aucune tâche ouverte correspondante",
    plan_carry_over: "Reprendre les tâches ouvertes du {0} ({1})",
    plan_move_day: "Autre jour…",
    plan_day_msg: "Quel jour pour « {0} » ?",
    plan_remove: "Retirer du plan",
    plan_for: "Planifier pour…",
    plan_ok: "Planifier",
    plan_none: "Aucun plan du jour trouvé. Les plans du jour peuvent être créés dans Paramètres → Intégrations → Home Tasks.",
    ed_view_lists: "Listes",
    ed_view_day_plan: "Plan du jour",
    ed_plan_days: "Jours affichés",
    ed_plan_all_lists: "Toutes les listes",
    plan_due_hint: "Figure dans le plan par sa date d'échéance : déplacez-la ou modifiez la date.",
    plan_preview_tip: "Se répète : un tour ultérieur de cette tâche. Cochez le premier encore ouvert.",
    ed_plan_workdays: "Jours ouvrés",
    new_entry_link: "Créer une nouvelle liste ou un plan du jour",
    ed_plan_list_missing: "Liste indisponible",
    picker_list_name: "Home Tasks : Liste",
    picker_plan_name: "Home Tasks : Plan du jour",
    picker_list_desc: "Listes de tâches en colonnes, avec glisser-déposer, sous-tâches, notes et échéances.",
    picker_plan_desc: "Les jours d'un plan du jour : des tâches de plusieurs listes dans l'ordre où vous les traitez.",
    ed_plan_carry_over: "Tâches non terminées du dernier jour planifié",
    ed_plan_carry_off: "Les laisser",
    ed_plan_carry_suggest: "Proposer de les reporter",
    ed_plan_carry_auto: "Les reporter automatiquement",
    ed_plan_include_due: "Afficher les tâches le jour de leur échéance",
    ed_plan_show_occurrences: "Afficher les tâches récurrentes les jours de leurs prochaines occurrences",
    ed_plan_show_occurrences_hint: "Nécessite d'afficher les tâches le jour de leur échéance. Seule la première ligne ouverte peut être cochée ; les suivantes sont des aperçus et peuvent être retirées de leur jour."
  },
  pt: {
    ed_default_priority: "Prioridade padrão",
    ed_default_tags: "Etiquetas padrão",
    ed_default_section: "Seção padrão",
    ed_default_none: "– Nenhuma –",
    ed_group_card: "Cartão",
    ed_person_off: "Desativado",
    ed_person_name: "Nome",
    ed_person_both: "Foto e nome",
    ed_group_header: "Cabeçalho",
    ed_group_tasks: "Tarefas",
    ed_show_person_avatar: "Foto do perfil",
    voice_failed: "Falha na entrada de voz",
    confirm_delete_section: "Excluir esta seção? As tarefas dentro dela ficarão sem ordenação.",
    done_section_header: "Concluído",
    duplicate_task: "Duplicar",
    move_task: "Mover",
    move_task_msg: "Mover “{0}” para:",
    ed_show_move: "Botão Mover",
    ed_add_section: "+ Adicionar seção",
    ed_ai_image_entity: "Entidade de IA para geração de imagens",
    ed_ai_image_entity_placeholder: "ex. ai_task.openai",
    ed_ai_prompt_prefix: "Prefixo do prompt (opcional)",
    ed_ai_prompt_prefix_placeholder: "ex. Ícone minimalista de",
    ed_auto_image: "Gerar imagem automaticamente",
    ed_delete_section: "Excluir seção",
    ed_external_lists: "Externa",
    ed_loading: "Carregando…",
    ed_move_down: "Mover para baixo",
    ed_move_up: "Mover para cima",
    ed_sec_sections: "Seções",
    ed_section_icon: "Ícone",
    ed_section_name: "Nome",
    ed_section_name_prompt: "Nome da seção:",
    ed_sections_empty: "Nenhuma seção ainda — as tarefas serão exibidas sem agrupamento.",
    ed_sections_select_list_hint: "Selecione uma lista primeiro para gerenciar suas seções.",
    ed_show_filters: "Filtro de estado",
    ed_show_images: "Imagens",
    ed_show_person_chips: "Filtro de pessoas",
    ed_show_tag_chips: "Filtro de etiquetas",
    ed_show_tile_title: "Título nos blocos",
    ed_show_voice: "Entrada de voz",
    ed_task_search: "Pesquisa de tarefas",
    ed_tile_help: "Visualização em blocos:\n• Clique = concluir\n• Segurar = editar\n• Arrastar = reordenar",
    ed_view_mode: "Modo de exibição",
    ed_view_mode_list: "Lista",
    ed_view_mode_tiles: "Blocos",
    voice_input: "Entrada de voz",
    voice_stop: "Parar gravação",
    img_label: "Imagem",
    img_generate: "Gerar",
    img_regenerate: "Gerar novamente",
    img_generating: "Gerando…",
    img_from_media: "Da biblioteca de mídia",
    img_remove: "Remover imagem",
    img_generate_failed: "Falha ao gerar imagem: ",
    img_save_failed: "Falha ao salvar imagem: ",
    mb_title: "Biblioteca de mídia",
    mb_loading: "Carregando…",
    mb_root: "Mídia",
    mb_back: "Voltar",
    mb_empty: "Sem arquivos",
    mb_error: "Erro: ",
    my_tasks: "Minhas tarefas",
    add_placeholder: "Adicionar nova tarefa...",
    add_failed: "Não foi possível adicionar a tarefa",
    draft_details_failed: "Tarefa adicionada, mas não foi possível guardar alguns detalhes",
    duplicate_failed: "Não foi possível duplicar a tarefa",
    dialog_cancel: "Cancelar",
    dialog_add: "Adicionar",
    filter_all: "Todas",
    filter_open: "Abertas",
    filter_done: "Concluídas",
    filter_due_soon: "Em breve",
    filter_overdue: "Atrasadas",
    ed_show_due_soon_filter: "Filtro em breve",
    ed_show_overdue_filter: "Filtro atrasadas",
    ed_due_soon_days: "Dias à frente",
    ed_hide_overdue: "Ocultar atrasadas",
    progress: "{0} de {1} concluídas",
    empty: "Nenhuma tarefa",
    drag_handle: "Arrastar para reordenar",
    due_date: "Prazo",
    notes: "Notas",
    notes_placeholder: "Adicionar notas aqui",
    notes_edit_hint: "Clique para editar",
    sub_items: "Subtarefas",
    add_sub_item: "+ Adicionar subtarefa",
    recurrence: "Recorrência",
    recurrence_enabled: "Ativada",
    recurrence_every: "A cada",
    rec_minutes: "Minutos",
    rec_hours: "Horas",
    rec_days: "Dias",
    rec_weeks: "Semanas",
    rec_months: "Meses",
    rec_years: "Anos",
    rec_short_h: "h",
    rec_short_d: "d",
    rec_short_w: "s",
    rec_short_m: "m",
    rec_short_y: "a",
    priority: "Prioridade",
    pri_high: "Alta",
    pri_medium: "Média",
    pri_low: "Baixa",
    pri_urgent: "Urgente",
    pri_critical: "Crítica",
    ed_five_priorities: "Cinco níveis de prioridade (adiciona urgente e crítica)",
    ed_show_priority: "Prioridades",
    rec_hourly: "Por hora",
    rec_daily: "Diário",
    rec_weekly: "Semanal",
    rec_monthly: "Mensal",
    rec_yearly: "Anual",
    rec_type_interval: "A cada …",
    rec_type_weekdays: "Nos dias úteis",
    rec_wd_0: "Seg",
    rec_wd_1: "Ter",
    rec_wd_2: "Qua",
    rec_wd_3: "Qui",
    rec_wd_4: "Sex",
    rec_wd_5: "Sáb",
    rec_wd_6: "Dom",
    assigned_to: "Pessoas atribuídas",
    nobody: "– Ninguém –",
    delete_task: "Excluir tarefa",
    delete_completed: "Excluir tarefas concluídas",
    delete_completed_ok: "Excluir",
    confirm_delete_completed: "Excluir todas as {0} tarefas concluídas?",
    confirm_delete_completed_recurring: "Excluir todas as {0} tarefas concluídas? Tarefas recorrentes concluídas permanecem e serão reabertas na próxima ocorrência.",
    delete_completed_failed: "Não foi possível excluir as tarefas concluídas",
    delete_sub: "Excluir",
    ed_default_filter: "Filtro padrão",
    ed_list: "Lista",
    ed_title: "Título (opcional)",
    ed_title_placeholder: "Padrão: nome da lista",
    ed_display: "Exibição",
    ed_show_title: "Título",
    ed_show_progress: "Progresso",
    ed_show_due_date: "Prazos",
    ed_show_notes: "Notas",
    ed_show_recurrence: "Recorrências",
    ed_show_sub_items: "Subtarefas",
    ed_show_person: "Pessoas",
    ed_auto_delete: "Excluir concluídas imediatamente",
    ed_compact: "Compacto",
    ed_hide_empty_sections: "Ocultar seções vazias",
    ed_hide_empty_sections_hint: "Somente na exibição em lista: oculta os cabeçalhos de seção que atualmente não têm tarefas visíveis. Os filtros ativos, como “Abertas” ou “Concluídas”, determinam o que conta como visível.",
    ed_show_tags: "Etiquetas",
    ed_confirm_complete: "Confirmar antes de concluir",
    ed_tap_to_complete: "Toque na linha para concluir",
    ed_show_add_due: "Prazo ao adicionar",
    ed_max_height: "Altura máx. (px, 0 = ilimitada)",
    ed_badge_priority: "Chips de prioridade",
    ed_badge_progress: "Chips de progresso",
    ed_badge_due: "Chips de prazo",
    ed_badge_recurrence: "Chips de recorrência",
    ed_badge_person: "Pessoa",
    ed_badge_tags: "Chips de etiquetas",
    ed_badge_reminders: "Chips de lembrete",
    ed_sec_defaults: "Padrões",
    ed_sec_images: "Imagens",
    ed_share_images: "Partilhar imagens com outras listas",
    ed_share_images_hint: "Desligado mantém as imagens desta lista separadas — o mesmo título noutra lista recebe a sua própria imagem.",
    ed_queue_empty: "Nada à espera de imagem.",
    ed_queue_pending: "À espera de uma imagem: {0}",
    ed_queue_cancel: "Cancelar",
    ed_ai_image_hint: "Aplica-se a todo o cartão, não apenas a esta coluna.",
    ed_queue_running: "a gerar…",
    ed_queue_title: "Fila de geração",
    ed_default_assignee: "Pessoas padrão",
    ed_defaults_saved: "Guardado",
    ed_defaults_load_failed: "Não foi possível carregar as predefinições",
    ed_defaults_save_failed: "Falha ao guardar",
    confirm_complete_msg: "Marcar “{0}” como concluída?",
    confirm_complete_ok: "Concluir",
    ed_hint: "Novas listas podem ser criadas em Configurações → Integrações → Home Tasks.",
    tags: "Etiquetas",
    add_tag: "+ Adicionar etiqueta",
    tag_placeholder: "Nova etiqueta...",
    remove_tag: "Remover",
    tag_suggestions_label: "Etiquetas existentes",
    tag_no_matches: "Nenhuma etiqueta correspondente",
    new_sub_item: "Nova subtarefa",
    remove_reminder: "Remover lembrete",
    sort_label: "Ordenar",
    sort_manual: "Manual",
    sort_due: "Prazo",
    sort_priority: "Prioridade",
    sort_title: "Título (A–Z)",
    sort_person: "Atribuído",
    ed_show_sort: "Ordenação",
    ed_default_sort: "Ordenação padrão",
    ed_tag_catalog: "Tags fixas",
    ed_tag_catalog_hint: "Sempre sugeridas ao etiquetar nesta lista — outras tags podem ser adicionadas na tarefa.",
    ed_default_lead_hint: "Assumido por uma tarefa quando a sua repetição é ativada",
    ed_reopen_on_complete: "Reabrir de imediato as tarefas recorrentes",
    ed_reopen_on_complete_hint: "Uma tarefa recorrente concluída volta logo, com o prazo na próxima ocorrência",
    tag_did_you_mean: "Queria dizer {0}?",
    ed_overdue_first: "Tarefas atrasadas primeiro",
    ed_todo_sort: "Ordem na lista de tarefas do Home Assistant",
    ed_todo_sort_hint: "Para a entidade de tarefas da lista (página de tarefas, telemóvel, Assist). Só se movem itens na ordem manual",
    reminder: "Lembretes",
    rem_add: "+ Adicionar lembrete",
    rem_none: "Sem lembrete",
    rem_at_due: "No prazo",
    rem_5m: "5 min. antes",
    rem_15m: "15 min. antes",
    rem_30m: "30 min. antes",
    rem_1h: "1 hora antes",
    rem_2h: "2 horas antes",
    rem_1d: "1 dia antes",
    rem_2d: "2 dias antes",
    ed_show_reminders: "Lembretes",
    ed_add_column: "Adicionar coluna",
    ed_move_left: "Mover para esquerda",
    ed_move_right: "Mover para direita",
    ed_duplicate: "Duplicar coluna",
    ed_delete_column: "Excluir coluna",
    ed_code_editor: "Editor de código",
    ed_visual_editor: "Editor visual",
    ed_icon: "Ícone (opcional)",
    ed_card_title: "Título do cartão (opcional)",
    ed_card_title_placeholder: "Título acima das colunas",
    ed_sec_view: "Exibição",
    ed_sec_display: "Configuração",
    ed_sec_filters: "Filtros",
    ed_preset_assignees: "Limitar a pessoas",
    ed_preset_unassigned: "Não atribuídas",
    ed_preset_current_user: "Utilizador atual",
    ed_sec_visibility: "Visibilidade",
    ed_visibility_hint: "A coluna é mostrada quando TODAS as condições abaixo forem cumpridas. Sem condições, é sempre mostrada. Ao editar o painel, as colunas ocultas aparecem esbatidas.",
    ed_preset_labels: "Limitar a etiquetas",
    ed_ms_add: "Adicionar…",
    due_time_lbl: "Hora",
    due_date_lbl: "Data",
    rec_mode_lbl: "Modo",
    rec_time: "Hora",
    rec_end: "Fim",
    rec_end_never: "Nunca",
    rec_end_date: "Até",
    rec_end_count: "X vezes",
    rec_end_date_lbl: "Até",
    rec_max_count_lbl: "Quantidade",
    rec_remaining: "ainda {0}",
    rec_start_date_lbl: "De",
    rec_pattern_dom: "Dia do mês",
    rec_pattern_nth: "Nº dia",
    rec_pattern_none: "Desde a conclusão",
    rec_pattern_due: "Desde o vencimento",
    rec_dom_lbl: "Dia",
    rec_dom_last: "Último dia",
    rec_nth_lbl: "No",
    rec_nth_1: "1º",
    rec_nth_2: "2º",
    rec_nth_3: "3º",
    rec_nth_4: "4º",
    rec_nth_last: "Último",
    rec_anniversary_lbl: "No",
    rec_dd: "Dia",
    rec_mm: "Mês",
    rec_dom_short: "º",
    rec_last_short: "último",
    rec_value_lbl: "A cada",
    rec_unit_lbl: "Unidade",
    rec_wd_lbl: "Dia da semana",
    rec_at_lbl: "Às",
    rec_lead_lbl: "Reabrir mais cedo",
    rec_lead_hint: "Reabre a tarefa com esta antecedência em relação à data de vencimento, para que apareça como «em breve». 0 = na data de vencimento.",
    rec_todoist_pattern_unsupported: "Subpadrões não são suportados quando o intervalo é maior que 1.",
    history: "Histórico",
    history_created: "Criado",
    history_completed: "Concluído",
    history_reopened: "Reaberto",
    history_reset: "Reiniciado automaticamente",
    history_changed: "alterado",
    history_empty: "Sem histórico",
    hist_title: "Título",
    history_disabled: "Desativado",
    ed_show_history: "Históricos",
    hist_by_user: "Utilizador",
    ed_show_add_task: "Adicionar tarefa",
    assigned_unknown: "Desconhecido (%s)",
    recurrence_readonly: "Gerenciado por %s",
    synced_with: "Sincronizado com %s",
    due_today: "Hoje",
    due_tomorrow: "Amanhã",
    due_yesterday: "Ontem",
    due_day_after_tomorrow: "Depois de amanhã",
    due_day_before_yesterday: "Anteontem",
    due_in_hours: "Em {0} h {1} min",
    due_in_minutes: "Em {0} min",
    due_in_seconds: "Agora",
    due_ago_hours: "Há {0} h {1} min",
    due_ago_minutes: "Há {0} min",
    due_ago_seconds: "Agora mesmo",
    calendar_minutes_before: "{value} min antes",
    calendar_hours_before: "{value}h antes",
    calendar_days_before: "{value}d antes",
    ed_show_section: "Campo de seção",
    ed_section_field_no_sections: "Aparece quando a lista tiver seções",
    section_label: "Seção",
    ed_list_columns: "Colunas de tarefas",
    ed_tile_size: "Tamanho dos blocos",
    ed_tile_size_small: "Pequeno",
    ed_tile_size_compact: "Compacto",
    ed_tile_size_medium: "Normal",
    ed_tile_size_large: "Grande",
    due_quick_week: "Daqui a 1 semana",
    due_quick_month: "Daqui a 1 mês",
    due_quick_3months: "Daqui a 3 meses",
    ed_offered_persons: "Pessoas selecionáveis",
    ed_offered_persons_hint: "Só as pessoas destacadas podem ser atribuídas neste cartão",
    ed_show_add_details: "Detalhes ao adicionar",
    add_with_details: "Adicionar com detalhes",
    add_clear: "Limpar",
    plan_note_placeholder: "Foco do dia",
    plan_empty: "Nada planeado",
    plan_add: "Planear uma tarefa",
    plan_search_placeholder: "Pesquisar tarefas…",
    plan_no_results: "Nenhuma tarefa aberta correspondente",
    plan_carry_over: "Transferir tarefas abertas de {0} ({1})",
    plan_move_day: "Outro dia…",
    plan_day_msg: "Que dia para “{0}”?",
    plan_remove: "Remover do plano",
    plan_for: "Planear para…",
    plan_ok: "Planear",
    plan_none: "Nenhum plano diário encontrado. Os planos diários podem ser criados em Configurações → Integrações → Home Tasks.",
    ed_view_lists: "Listas",
    ed_view_day_plan: "Plano diário",
    ed_plan_days: "Dias apresentados",
    ed_plan_all_lists: "Todas as listas",
    plan_due_hint: "Está no plano pela data de vencimento: mova-a ou altere a data.",
    plan_preview_tip: "Repete-se: uma ronda posterior desta tarefa. Marque a primeira em aberto.",
    ed_plan_workdays: "Dias úteis",
    new_entry_link: "Criar uma nova lista ou um plano diário",
    ed_plan_list_missing: "Lista indisponível",
    picker_list_name: "Home Tasks: Lista",
    picker_plan_name: "Home Tasks: Plano diário",
    picker_list_desc: "Listas de tarefas em colunas, com arrastar e largar, subtarefas, notas e prazos.",
    picker_plan_desc: "Os dias de um plano diário: tarefas de várias listas pela ordem em que as realiza.",
    ed_plan_carry_over: "Tarefas por concluir do último dia planeado",
    ed_plan_carry_off: "Deixá-las",
    ed_plan_carry_suggest: "Oferecer para as transferir",
    ed_plan_carry_auto: "Transferi-las automaticamente",
    ed_plan_include_due: "Mostrar as tarefas no dia em que vencem",
    ed_plan_show_occurrences: "Mostrar as tarefas recorrentes nos dias das próximas ocorrências",
    ed_plan_show_occurrences_hint: "Requer que as tarefas apareçam no dia em que vencem. Só a primeira linha em aberto pode ser concluída; as seguintes são pré-visualizações e podem ser retiradas do seu dia."
  },
  "pt-BR": {
    ed_default_priority: "Prioridade padrão",
    ed_default_tags: "Etiquetas padrão",
    ed_default_section: "Seção padrão",
    ed_default_none: "– Nenhuma –",
    ed_group_card: "Cartão",
    ed_person_off: "Desativado",
    ed_person_name: "Nome",
    ed_person_both: "Foto e nome",
    ed_group_header: "Cabeçalho",
    ed_group_tasks: "Tarefas",
    ed_show_person_avatar: "Foto do perfil",
    voice_failed: "Falha na entrada de voz",
    confirm_delete_section: "Excluir esta seção? As tarefas dentro dela ficarão sem ordenação.",
    done_section_header: "Concluídas",
    duplicate_task: "Duplicar",
    move_task: "Mover",
    move_task_msg: "Mover “{0}” para:",
    ed_show_move: "Botão Mover",
    ed_add_section: "+ Adicionar seção",
    ed_ai_image_entity: "Entidade de IA para geração de imagens",
    ed_ai_image_entity_placeholder: "ex. ai_task.openai",
    ed_ai_prompt_prefix: "Prefixo do prompt (opcional)",
    ed_ai_prompt_prefix_placeholder: "ex. Ícone minimalista de",
    ed_auto_image: "Gerar imagem automaticamente",
    ed_delete_section: "Excluir seção",
    ed_external_lists: "Externas",
    ed_loading: "Carregando…",
    ed_move_down: "Mover para baixo",
    ed_move_up: "Mover para cima",
    ed_sec_sections: "Seções",
    ed_section_icon: "Ícone",
    ed_section_name: "Nome",
    ed_section_name_prompt: "Nome da seção:",
    ed_sections_empty: "Nenhuma seção ainda — as tarefas serão exibidas sem agrupamento.",
    ed_sections_select_list_hint: "Selecione uma lista primeiro para gerenciar suas seções.",
    ed_show_filters: "Filtro de estado",
    ed_show_images: "Imagens",
    ed_show_person_chips: "Filtro de pessoas",
    ed_show_tag_chips: "Filtro de etiquetas",
    ed_show_tile_title: "Título nos blocos",
    ed_show_voice: "Entrada de voz",
    ed_task_search: "Pesquisa de tarefas",
    ed_tile_help: "Visualização em blocos:\n• Clique = concluir\n• Segurar = editar\n• Arrastar = reordenar",
    ed_view_mode: "Modo de exibição",
    ed_view_mode_list: "Lista",
    ed_view_mode_tiles: "Blocos",
    voice_input: "Entrada de voz",
    voice_stop: "Parar gravação",
    img_label: "Imagem",
    img_generate: "Gerar",
    img_regenerate: "Gerar novamente",
    img_generating: "Gerando…",
    img_from_media: "Da biblioteca de mídia",
    img_remove: "Remover imagem",
    img_generate_failed: "Falha ao gerar imagem: ",
    img_save_failed: "Falha ao salvar imagem: ",
    mb_title: "Biblioteca de mídia",
    mb_loading: "Carregando…",
    mb_root: "Mídia",
    mb_back: "Voltar",
    mb_empty: "Sem arquivos",
    mb_error: "Erro: ",
    my_tasks: "Minhas tarefas",
    add_placeholder: "Adicionar nova tarefa...",
    add_failed: "Não foi possível adicionar a tarefa",
    draft_details_failed: "Tarefa adicionada, mas não foi possível salvar alguns detalhes",
    duplicate_failed: "Não foi possível duplicar a tarefa",
    dialog_cancel: "Cancelar",
    dialog_add: "Adicionar",
    filter_all: "Todas",
    filter_open: "Abertas",
    filter_done: "Concluídas",
    filter_due_soon: "Em breve",
    filter_overdue: "Atrasadas",
    ed_show_due_soon_filter: "Filtro em breve",
    ed_show_overdue_filter: "Filtro atrasadas",
    ed_due_soon_days: "Dias à frente",
    ed_hide_overdue: "Ocultar atrasadas",
    progress: "{0} de {1} concluídas",
    empty: "Nenhuma tarefa",
    drag_handle: "Arrastar para reordenar",
    due_date: "Prazo",
    notes: "Notas",
    notes_placeholder: "Adicionar notas aqui",
    notes_edit_hint: "Clique para editar",
    sub_items: "Subtarefas",
    add_sub_item: "+ Adicionar subtarefa",
    recurrence: "Recorrência",
    recurrence_enabled: "Ativada",
    recurrence_every: "A cada",
    rec_minutes: "Minutos",
    rec_hours: "Horas",
    rec_days: "Dias",
    rec_weeks: "Semanas",
    rec_months: "Meses",
    rec_years: "Anos",
    rec_short_h: "h",
    rec_short_d: "d",
    rec_short_w: "sem",
    rec_short_m: "mês",
    rec_short_y: "a",
    priority: "Prioridade",
    pri_high: "Alta",
    pri_medium: "Média",
    pri_low: "Baixa",
    pri_urgent: "Urgente",
    pri_critical: "Crítica",
    ed_five_priorities: "Cinco níveis de prioridade (adiciona urgente e crítica)",
    ed_show_priority: "Prioridades",
    rec_hourly: "Por hora",
    rec_daily: "Diário",
    rec_weekly: "Semanal",
    rec_monthly: "Mensal",
    rec_yearly: "Anual",
    rec_type_interval: "A cada …",
    rec_type_weekdays: "Em dias da semana",
    rec_wd_0: "Seg",
    rec_wd_1: "Ter",
    rec_wd_2: "Qua",
    rec_wd_3: "Qui",
    rec_wd_4: "Sex",
    rec_wd_5: "Sáb",
    rec_wd_6: "Dom",
    assigned_to: "Pessoas atribuídas",
    nobody: "– Ninguém –",
    delete_task: "Excluir tarefa",
    delete_completed: "Excluir tarefas concluídas",
    delete_completed_ok: "Excluir",
    confirm_delete_completed: "Excluir todas as {0} tarefas concluídas?",
    confirm_delete_completed_recurring: "Excluir todas as {0} tarefas concluídas? Tarefas recorrentes concluídas permanecem e serão reabertas na próxima ocorrência.",
    delete_completed_failed: "Não foi possível excluir as tarefas concluídas",
    delete_sub: "Excluir",
    ed_default_filter: "Filtro padrão",
    ed_list: "Lista",
    ed_title: "Título (opcional)",
    ed_title_placeholder: "Padrão: nome da lista",
    ed_display: "Exibição",
    ed_show_title: "Título",
    ed_show_progress: "Progresso",
    ed_show_due_date: "Prazos",
    ed_show_notes: "Notas",
    ed_show_recurrence: "Recorrências",
    ed_show_sub_items: "Subtarefas",
    ed_show_person: "Responsáveis",
    ed_auto_delete: "Excluir concluídas imediatamente",
    ed_compact: "Compacto",
    ed_hide_empty_sections: "Ocultar seções vazias",
    ed_hide_empty_sections_hint: "Somente na exibição em lista: oculta os cabeçalhos de seção que atualmente não têm tarefas visíveis. Os filtros ativos, como “Abertas” ou “Concluídas”, determinam o que conta como visível.",
    ed_show_tags: "Etiquetas",
    ed_confirm_complete: "Confirmar antes de concluir",
    ed_tap_to_complete: "Toque na linha para concluir",
    ed_show_add_due: "Prazo ao adicionar",
    ed_max_height: "Altura máx. (px, 0 = ilimitada)",
    ed_badge_priority: "Chips de prioridade",
    ed_badge_progress: "Chips de progresso",
    ed_badge_due: "Chips de prazo",
    ed_badge_recurrence: "Chips de recorrência",
    ed_badge_person: "Pessoa",
    ed_badge_tags: "Chips de etiquetas",
    ed_badge_reminders: "Chips de lembrete",
    ed_sec_defaults: "Padrões",
    ed_sec_images: "Imagens",
    ed_share_images: "Compartilhar imagens com outras listas",
    ed_share_images_hint: "Quando desativado, mantém as imagens exclusivas desta lista — uma tarefa com o mesmo título em outra lista recebe sua própria imagem.",
    ed_queue_empty: "Nenhuma imagem aguardando geração.",
    ed_queue_pending: "Aguardando imagem: {0}",
    ed_queue_cancel: "Cancelar",
    ed_ai_image_hint: "Aplica-se a todo o cartão, não apenas a esta coluna.",
    ed_queue_running: "gerando…",
    ed_queue_title: "Fila de geração",
    ed_default_assignee: "Pessoas padrão",
    ed_defaults_saved: "Salvo",
    ed_defaults_load_failed: "Não foi possível carregar os padrões",
    ed_defaults_save_failed: "Falha ao salvar",
    confirm_complete_msg: "Marcar “{0}” como concluída?",
    confirm_complete_ok: "Concluir",
    ed_hint: "Novas listas podem ser criadas em Configurações → Integrações → Home Tasks.",
    tags: "Etiquetas",
    add_tag: "+ Adicionar etiqueta",
    tag_placeholder: "Nova etiqueta...",
    remove_tag: "Remover",
    tag_suggestions_label: "Etiquetas existentes",
    tag_no_matches: "Nenhuma etiqueta correspondente",
    new_sub_item: "Nova subtarefa",
    remove_reminder: "Remover lembrete",
    sort_label: "Ordenar",
    sort_manual: "Manual",
    sort_due: "Prazo",
    sort_priority: "Prioridade",
    sort_title: "Título (A–Z)",
    sort_person: "Responsável",
    ed_show_sort: "Ordenação",
    ed_default_sort: "Ordenação padrão",
    ed_tag_catalog: "Etiquetas fixas",
    ed_tag_catalog_hint: "Sempre sugeridas ao adicionar etiquetas às tarefas desta lista — outras etiquetas também podem ser adicionadas à tarefa.",
    ed_default_lead_hint: "Assumido por uma tarefa quando a repetição dela é ativada",
    ed_reopen_on_complete: "Reabrir tarefas recorrentes imediatamente",
    ed_reopen_on_complete_hint: "Uma tarefa recorrente concluída volta na hora, com vencimento na próxima ocorrência",
    tag_did_you_mean: "Você quis dizer {0}?",
    ed_overdue_first: "Tarefas atrasadas primeiro",
    ed_todo_sort: "Ordem na lista de tarefas do Home Assistant",
    ed_todo_sort_hint: "Para a entidade de tarefas da lista (página de tarefas, celular, Assist). Só dá para mover itens na ordem manual",
    reminder: "Lembretes",
    rem_add: "+ Adicionar lembrete",
    rem_none: "Sem lembrete",
    rem_at_due: "No horário de vencimento",
    rem_5m: "5 min. antes",
    rem_15m: "15 min. antes",
    rem_30m: "30 min. antes",
    rem_1h: "1 hora antes",
    rem_2h: "2 horas antes",
    rem_1d: "1 dia antes",
    rem_2d: "2 dias antes",
    ed_show_reminders: "Lembretes",
    ed_add_column: "Adicionar coluna",
    ed_move_left: "Mover para esquerda",
    ed_move_right: "Mover para direita",
    ed_duplicate: "Duplicar coluna",
    ed_delete_column: "Excluir coluna",
    ed_code_editor: "Editor de código",
    ed_visual_editor: "Editor visual",
    ed_icon: "Ícone (opcional)",
    ed_card_title: "Título do cartão (opcional)",
    ed_card_title_placeholder: "Título acima das colunas",
    ed_sec_view: "Exibição",
    ed_sec_display: "Recursos das tarefas",
    ed_sec_filters: "Filtros",
    ed_preset_assignees: "Limitar a pessoas",
    ed_preset_unassigned: "Não atribuídas",
    ed_preset_current_user: "Usuário atual",
    ed_sec_visibility: "Visibilidade",
    ed_visibility_hint: "A coluna é exibida quando TODAS as condições abaixo forem atendidas. Sem condições, ela sempre aparece. Ao editar o painel, as colunas ocultas aparecem esmaecidas.",
    ed_preset_labels: "Limitar a etiquetas",
    ed_ms_add: "Adicionar…",
    due_time_lbl: "Hora",
    due_date_lbl: "Data",
    rec_mode_lbl: "Modo",
    rec_time: "Hora",
    rec_end: "Fim",
    rec_end_never: "Nunca",
    rec_end_date: "Até",
    rec_end_count: "X vezes",
    rec_end_date_lbl: "Até",
    rec_max_count_lbl: "Quantidade",
    rec_remaining: "{0} restantes",
    rec_start_date_lbl: "De",
    rec_pattern_dom: "Dia do mês",
    rec_pattern_nth: "Ocorrência do dia da semana",
    rec_pattern_none: "A partir da conclusão",
    rec_pattern_due: "A partir do vencimento",
    rec_dom_lbl: "Dia",
    rec_dom_last: "Último dia",
    rec_nth_lbl: "No",
    rec_nth_1: "1º",
    rec_nth_2: "2º",
    rec_nth_3: "3º",
    rec_nth_4: "4º",
    rec_nth_last: "Último",
    rec_anniversary_lbl: "No",
    rec_dd: "Dia",
    rec_mm: "Mês",
    rec_dom_short: "º",
    rec_last_short: "último",
    rec_value_lbl: "A cada",
    rec_unit_lbl: "Unidade",
    rec_wd_lbl: "Dia da semana",
    rec_at_lbl: "Às",
    rec_lead_lbl: "Reabrir mais cedo",
    rec_lead_hint: "Reabre a tarefa com essa antecedência em relação ao novo prazo, de modo que ela apareça como “em breve”. 0 = quando for o prazo.",
    rec_todoist_pattern_unsupported: "Subpadrões não são suportados quando o intervalo é maior que 1.",
    history: "Histórico",
    history_created: "Criado",
    history_completed: "Concluído",
    history_reopened: "Reaberto",
    history_reset: "Reiniciado automaticamente",
    history_changed: "alterado",
    history_empty: "Sem histórico",
    hist_title: "Título",
    history_disabled: "Desativado",
    ed_show_history: "Históricos",
    hist_by_user: "Usuário",
    ed_show_add_task: "Adicionar tarefa",
    assigned_unknown: "Desconhecido (%s)",
    recurrence_readonly: "Gerenciado por %s",
    synced_with: "Sincronizado com %s",
    due_today: "Hoje",
    due_tomorrow: "Amanhã",
    due_yesterday: "Ontem",
    due_day_after_tomorrow: "Depois de amanhã",
    due_day_before_yesterday: "Anteontem",
    due_in_hours: "Em {0} h {1} min",
    due_in_minutes: "Em {0} min",
    due_in_seconds: "Agora",
    due_ago_hours: "Há {0} h {1} min",
    due_ago_minutes: "Há {0} min",
    due_ago_seconds: "Agora mesmo",
    calendar_minutes_before: "{value} min antes",
    calendar_hours_before: "{value}h antes",
    calendar_days_before: "{value}d antes",
    ed_show_section: "Campo de seção",
    ed_section_field_no_sections: "Aparece quando a lista tiver seções",
    section_label: "Seção",
    ed_list_columns: "Colunas de tarefas",
    ed_tile_size: "Tamanho dos blocos",
    ed_tile_size_small: "Pequeno",
    ed_tile_size_compact: "Compacto",
    ed_tile_size_medium: "Normal",
    ed_tile_size_large: "Grande",
    due_quick_week: "Em 1 semana",
    due_quick_month: "Em 1 mês",
    due_quick_3months: "Em 3 meses",
    ed_offered_persons: "Pessoas selecionáveis",
    ed_offered_persons_hint: "Somente as pessoas destacadas podem ser atribuídas neste cartão",
    ed_show_add_details: "Detalhes ao adicionar",
    add_with_details: "Adicionar com detalhes",
    add_clear: "Limpar",
    plan_note_placeholder: "Foco do dia",
    plan_empty: "Nada planejado",
    plan_add: "Planejar uma tarefa",
    plan_search_placeholder: "Pesquisar tarefas…",
    plan_no_results: "Nenhuma tarefa aberta correspondente",
    plan_carry_over: "Trazer tarefas abertas de {0} ({1})",
    plan_move_day: "Outro dia…",
    plan_day_msg: "Qual dia para “{0}”?",
    plan_remove: "Remover do plano",
    plan_for: "Planejar para…",
    plan_ok: "Planejar",
    plan_none: "Nenhum plano diário encontrado. Os planos diários podem ser criados em Configurações → Integrações → Home Tasks.",
    ed_view_lists: "Listas",
    ed_view_day_plan: "Plano diário",
    ed_plan_days: "Dias exibidos",
    ed_plan_all_lists: "Todas as listas",
    plan_due_hint: "Está no plano pela data de vencimento: mova-a ou altere a data.",
    plan_preview_tip: "Repete: uma rodada posterior desta tarefa. Marque a primeira em aberto.",
    ed_plan_workdays: "Dias úteis",
    new_entry_link: "Criar uma nova lista ou um plano diário",
    ed_plan_list_missing: "Lista indisponível",
    picker_list_name: "Home Tasks: Lista",
    picker_plan_name: "Home Tasks: Plano diário",
    picker_list_desc: "Listas de tarefas em colunas, com arrastar e soltar, subtarefas, notas e prazos.",
    picker_plan_desc: "Os dias de um plano diário: tarefas de várias listas na ordem em que você as realiza.",
    ed_plan_carry_over: "Tarefas não concluídas do último dia planejado",
    ed_plan_carry_off: "Deixar como estão",
    ed_plan_carry_suggest: "Oferecer para transferir",
    ed_plan_carry_auto: "Transferir automaticamente",
    ed_plan_include_due: "Mostrar tarefas no dia do vencimento",
    ed_plan_show_occurrences: "Mostrar tarefas recorrentes nos dias das próximas ocorrências",
    ed_plan_show_occurrences_hint: "Requer tarefas no dia do vencimento. Só a primeira linha em aberto pode ser concluída; as seguintes são prévias e podem ser tiradas do seu dia."
  },
  es: {
    ed_default_priority: "Prioridad predeterminada",
    ed_default_tags: "Etiquetas predeterminadas",
    ed_default_section: "Sección predeterminada",
    ed_default_none: "– Ninguna –",
    ed_group_card: "Tarjeta",
    ed_person_off: "Desactivado",
    ed_person_name: "Nombre",
    ed_person_both: "Foto y nombre",
    ed_group_header: "Encabezado",
    ed_group_tasks: "Tareas",
    ed_show_person_avatar: "Foto de perfil",
    voice_failed: "Error en la entrada de voz",
    confirm_delete_section: "¿Eliminar esta sección? Las tareas que contiene quedarán sin ordenar.",
    done_section_header: "Hecho",
    duplicate_task: "Duplicar",
    move_task: "Mover",
    move_task_msg: "Mover “{0}” a:",
    ed_show_move: "Botón Mover",
    ed_add_section: "+ Añadir sección",
    ed_ai_image_entity: "Entidad de IA para la generación de imágenes",
    ed_ai_image_entity_placeholder: "p. ej. ai_task.openai",
    ed_ai_prompt_prefix: "Prefijo del prompt (opcional)",
    ed_ai_prompt_prefix_placeholder: "p. ej. Icono minimalista de",
    ed_auto_image: "Generar imagen automáticamente",
    ed_delete_section: "Eliminar sección",
    ed_external_lists: "Externa",
    ed_loading: "Cargando…",
    ed_move_down: "Mover abajo",
    ed_move_up: "Mover arriba",
    ed_sec_sections: "Secciones",
    ed_section_icon: "Icono",
    ed_section_name: "Nombre",
    ed_section_name_prompt: "Nombre de la sección:",
    ed_sections_empty: "Aún no hay secciones: las tareas se mostrarán sin agrupar.",
    ed_sections_select_list_hint: "Selecciona primero una lista para gestionar sus secciones.",
    ed_show_filters: "Filtro de estado",
    ed_show_images: "Imágenes",
    ed_show_person_chips: "Filtro de personas",
    ed_show_tag_chips: "Filtro de etiquetas",
    ed_show_tile_title: "Título en mosaicos",
    ed_show_voice: "Entrada de voz",
    ed_task_search: "Búsqueda de tareas",
    ed_tile_help: "Vista de mosaicos:\n• Clic = completar\n• Mantener = editar\n• Arrastrar = reordenar",
    ed_view_mode: "Modo de vista",
    ed_view_mode_list: "Lista",
    ed_view_mode_tiles: "Mosaicos",
    voice_input: "Entrada de voz",
    voice_stop: "Detener grabación",
    img_label: "Imagen",
    img_generate: "Generar",
    img_regenerate: "Regenerar",
    img_generating: "Generando…",
    img_from_media: "Desde la biblioteca multimedia",
    img_remove: "Eliminar imagen",
    img_generate_failed: "Error al generar la imagen: ",
    img_save_failed: "Error al guardar la imagen: ",
    mb_title: "Biblioteca multimedia",
    mb_loading: "Cargando…",
    mb_root: "Multimedia",
    mb_back: "Atrás",
    mb_empty: "Sin archivos",
    mb_error: "Error: ",
    my_tasks: "Mis tareas",
    add_placeholder: "Añadir nueva tarea...",
    add_failed: "No se pudo añadir la tarea",
    draft_details_failed: "Tarea añadida, pero no se pudieron guardar algunos detalles",
    duplicate_failed: "No se pudo duplicar la tarea",
    dialog_cancel: "Cancelar",
    dialog_add: "Agregar",
    filter_all: "Todas",
    filter_open: "Abiertas",
    filter_done: "Completadas",
    filter_due_soon: "Próximamente",
    filter_overdue: "Vencidas",
    ed_show_due_soon_filter: "Filtro próximo",
    ed_show_overdue_filter: "Filtro vencidas",
    ed_due_soon_days: "Días adelante",
    ed_hide_overdue: "Ocultar vencidas",
    progress: "{0} de {1} completadas",
    empty: "Sin tareas",
    drag_handle: "Arrastrar para reordenar",
    due_date: "Vencimiento",
    notes: "Notas",
    notes_placeholder: "Añadir notas aquí",
    notes_edit_hint: "Haz clic para editar",
    sub_items: "Subtareas",
    add_sub_item: "+ Añadir subtarea",
    recurrence: "Recurrencia",
    recurrence_enabled: "Activada",
    recurrence_every: "Cada",
    rec_minutes: "Minutos",
    rec_hours: "Horas",
    rec_days: "Días",
    rec_weeks: "Semanas",
    rec_months: "Meses",
    rec_years: "Años",
    rec_short_h: "h",
    rec_short_d: "d",
    rec_short_w: "s",
    rec_short_m: "m",
    rec_short_y: "a",
    priority: "Prioridad",
    pri_high: "Alta",
    pri_medium: "Media",
    pri_low: "Baja",
    pri_urgent: "Urgente",
    pri_critical: "Crítica",
    ed_five_priorities: "Cinco niveles de prioridad (añade urgente y crítica)",
    ed_show_priority: "Prioridades",
    rec_hourly: "Por hora",
    rec_daily: "Diaria",
    rec_weekly: "Semanal",
    rec_monthly: "Mensual",
    rec_yearly: "Anual",
    rec_type_interval: "Cada …",
    rec_type_weekdays: "En días laborables",
    rec_wd_0: "Lun",
    rec_wd_1: "Mar",
    rec_wd_2: "Mié",
    rec_wd_3: "Jue",
    rec_wd_4: "Vie",
    rec_wd_5: "Sáb",
    rec_wd_6: "Dom",
    assigned_to: "Personas asignadas",
    nobody: "– Nadie –",
    delete_task: "Eliminar tarea",
    delete_completed: "Eliminar tareas completadas",
    delete_completed_ok: "Eliminar",
    confirm_delete_completed: "¿Eliminar las {0} tareas completadas?",
    confirm_delete_completed_recurring: "¿Eliminar las {0} tareas completadas? Las tareas recurrentes completadas se mantienen y se reabrirán en su próxima aparición.",
    delete_completed_failed: "No se pudieron eliminar las tareas completadas",
    delete_sub: "Eliminar",
    ed_default_filter: "Filtro predeterminado",
    ed_list: "Lista",
    ed_title: "Título (opcional)",
    ed_title_placeholder: "Predeterminado: nombre de lista",
    ed_display: "Visualización",
    ed_show_title: "Título",
    ed_show_progress: "Progreso",
    ed_show_due_date: "Vencimientos",
    ed_show_notes: "Notas",
    ed_show_recurrence: "Recurrencias",
    ed_show_sub_items: "Subtareas",
    ed_show_person: "Personas",
    ed_auto_delete: "Eliminar completadas inmediatamente",
    ed_compact: "Compacto",
    ed_hide_empty_sections: "Ocultar secciones vacías",
    ed_hide_empty_sections_hint: "Solo en la vista de lista: oculta los encabezados de sección que actualmente no tienen tareas visibles. Los filtros activos como «Abiertas» o «Completadas» determinan qué cuenta como visible.",
    ed_show_tags: "Etiquetas",
    ed_confirm_complete: "Confirmar antes de completar",
    ed_tap_to_complete: "Toca la fila para completar",
    ed_show_add_due: "Fecha límite al añadir",
    ed_max_height: "Altura máx. (px, 0 = ilimitada)",
    ed_badge_priority: "Chips de prioridad",
    ed_badge_progress: "Chips de progreso",
    ed_badge_due: "Chips de vencimiento",
    ed_badge_recurrence: "Chips de repetición",
    ed_badge_person: "Persona",
    ed_badge_tags: "Chips de etiquetas",
    ed_badge_reminders: "Chips de recordatorio",
    ed_sec_defaults: "Predeterminados",
    ed_sec_images: "Imágenes",
    ed_share_images: "Compartir imágenes con otras listas",
    ed_share_images_hint: "Desactivado mantiene las imágenes de esta lista aparte: el mismo título en otra lista obtiene su propia imagen.",
    ed_queue_empty: "Nada esperando imagen.",
    ed_queue_pending: "Esperando una imagen: {0}",
    ed_queue_cancel: "Cancelar",
    ed_ai_image_hint: "Se aplica a toda la tarjeta, no solo a esta columna.",
    ed_queue_running: "generando…",
    ed_queue_title: "Cola de generación",
    ed_default_assignee: "Personas predeterminadas",
    ed_defaults_saved: "Guardado",
    ed_defaults_load_failed: "No se pudieron cargar los valores predeterminados",
    ed_defaults_save_failed: "Error al guardar",
    confirm_complete_msg: "¿Marcar «{0}» como completada?",
    confirm_complete_ok: "Completar",
    ed_hint: "Se pueden crear nuevas listas en Configuración → Integraciones → Home Tasks.",
    tags: "Etiquetas",
    add_tag: "+ Añadir etiqueta",
    tag_placeholder: "Nueva etiqueta...",
    remove_tag: "Eliminar",
    tag_suggestions_label: "Etiquetas existentes",
    tag_no_matches: "No hay etiquetas coincidentes",
    new_sub_item: "Nueva subtarea",
    remove_reminder: "Eliminar recordatorio",
    sort_label: "Ordenar",
    sort_manual: "Manual",
    sort_due: "Vencimiento",
    sort_priority: "Prioridad",
    sort_title: "Título (A–Z)",
    sort_person: "Asignado",
    ed_show_sort: "Ordenación",
    ed_default_sort: "Ordenación predeterminada",
    ed_tag_catalog: "Etiquetas fijas",
    ed_tag_catalog_hint: "Siempre sugeridas al etiquetar en esta lista; se pueden añadir otras etiquetas en la tarea.",
    ed_default_lead_hint: "Lo adopta una tarea cuando se activa su repetición",
    ed_reopen_on_complete: "Reabrir al instante las tareas recurrentes",
    ed_reopen_on_complete_hint: "Una tarea recurrente marcada vuelve enseguida, con vencimiento en la próxima vez",
    tag_did_you_mean: "¿Quisiste decir {0}?",
    ed_overdue_first: "Tareas vencidas primero",
    ed_todo_sort: "Orden en la lista de tareas de Home Assistant",
    ed_todo_sort_hint: "Para la entidad de tareas de la lista (página de tareas, móvil, Assist). Solo se pueden mover elementos en orden manual",
    reminder: "Recordatorios",
    rem_add: "+ Añadir recordatorio",
    rem_none: "Sin recordatorio",
    rem_at_due: "A la hora de vencimiento",
    rem_5m: "5 min. antes",
    rem_15m: "15 min. antes",
    rem_30m: "30 min. antes",
    rem_1h: "1 hora antes",
    rem_2h: "2 horas antes",
    rem_1d: "1 día antes",
    rem_2d: "2 días antes",
    ed_show_reminders: "Recordatorios",
    ed_add_column: "Añadir columna",
    ed_move_left: "Mover a la izquierda",
    ed_move_right: "Mover a la derecha",
    ed_duplicate: "Duplicar columna",
    ed_delete_column: "Eliminar columna",
    ed_code_editor: "Editor de código",
    ed_visual_editor: "Editor visual",
    ed_icon: "Icono (opcional)",
    ed_card_title: "Título de la tarjeta (opcional)",
    ed_card_title_placeholder: "Título sobre las columnas",
    ed_sec_view: "Visualización",
    ed_sec_display: "Configuración",
    ed_sec_filters: "Filtros",
    ed_preset_assignees: "Limitar a personas",
    ed_preset_unassigned: "Sin asignar",
    ed_preset_current_user: "Usuario actual",
    ed_sec_visibility: "Visibilidad",
    ed_visibility_hint: "La columna se muestra cuando se cumplen TODAS las condiciones de abajo. Sin condiciones se muestra siempre. Al editar el panel, las columnas ocultas aparecen atenuadas.",
    ed_preset_labels: "Limitar a etiquetas",
    ed_ms_add: "Añadir…",
    due_time_lbl: "Hora",
    due_date_lbl: "Fecha",
    rec_mode_lbl: "Modo",
    rec_time: "Hora",
    rec_end: "Fin",
    rec_end_never: "Nunca",
    rec_end_date: "Hasta",
    rec_end_count: "X veces",
    rec_end_date_lbl: "Hasta",
    rec_max_count_lbl: "Cantidad",
    rec_remaining: "aún {0}",
    rec_start_date_lbl: "Desde",
    rec_pattern_dom: "Día del mes",
    rec_pattern_nth: "Día Nº",
    rec_pattern_none: "Desde la finalización",
    rec_pattern_due: "Desde el vencimiento",
    rec_dom_lbl: "Día",
    rec_dom_last: "Último día",
    rec_nth_lbl: "El",
    rec_nth_1: "1º",
    rec_nth_2: "2º",
    rec_nth_3: "3º",
    rec_nth_4: "4º",
    rec_nth_last: "Último",
    rec_anniversary_lbl: "El",
    rec_dd: "Día",
    rec_mm: "Mes",
    rec_dom_short: "º",
    rec_last_short: "último",
    rec_value_lbl: "Cada",
    rec_unit_lbl: "Unidad",
    rec_wd_lbl: "Día",
    rec_at_lbl: "A las",
    rec_lead_lbl: "Reabrir antes",
    rec_lead_hint: "Vuelve a abrir la tarea con esta antelación respecto a la nueva fecha de vencimiento, para que aparezca como «próxima». 0 = cuando vence.",
    rec_todoist_pattern_unsupported: "Los subpatrones no son compatibles cuando el intervalo es mayor que 1.",
    history: "Historial",
    history_created: "Creado",
    history_completed: "Completado",
    history_reopened: "Reabierto",
    history_reset: "Restablecimiento autom.",
    history_changed: "modificado",
    history_empty: "Sin historial",
    hist_title: "Título",
    history_disabled: "Desactivado",
    ed_show_history: "Historiales",
    hist_by_user: "Usuario",
    ed_show_add_task: "Agregar tarea",
    assigned_unknown: "Desconocido (%s)",
    recurrence_readonly: "Gestionado por %s",
    synced_with: "Sincronizado con %s",
    due_today: "Hoy",
    due_tomorrow: "Mañana",
    due_yesterday: "Ayer",
    due_day_after_tomorrow: "Pasado mañana",
    due_day_before_yesterday: "Anteayer",
    due_in_hours: "En {0} h {1} min",
    due_in_minutes: "En {0} min",
    due_in_seconds: "Ahora",
    due_ago_hours: "Hace {0} h {1} min",
    due_ago_minutes: "Hace {0} min",
    due_ago_seconds: "Ahora mismo",
    calendar_minutes_before: "{value} min antes",
    calendar_hours_before: "{value} h antes",
    calendar_days_before: "{value} d antes",
    ed_show_section: "Campo de sección",
    ed_section_field_no_sections: "Aparece cuando la lista tenga secciones",
    section_label: "Sección",
    ed_list_columns: "Columnas de tareas",
    ed_tile_size: "Tamaño de mosaicos",
    ed_tile_size_small: "Pequeño",
    ed_tile_size_compact: "Compacto",
    ed_tile_size_medium: "Normal",
    ed_tile_size_large: "Grande",
    due_quick_week: "En 1 semana",
    due_quick_month: "En 1 mes",
    due_quick_3months: "En 3 meses",
    ed_offered_persons: "Personas seleccionables",
    ed_offered_persons_hint: "En esta tarjeta solo se pueden asignar las personas resaltadas",
    ed_show_add_details: "Detalles al añadir",
    add_with_details: "Añadir con detalles",
    add_clear: "Borrar",
    plan_note_placeholder: "Enfoque del día",
    plan_empty: "Nada planificado",
    plan_add: "Planificar una tarea",
    plan_search_placeholder: "Buscar tareas…",
    plan_no_results: "No hay tareas abiertas coincidentes",
    plan_carry_over: "Traer las tareas abiertas del {0} ({1})",
    plan_move_day: "Otro día…",
    plan_day_msg: "¿Qué día para «{0}»?",
    plan_remove: "Quitar del plan",
    plan_for: "Planificar para…",
    plan_ok: "Planificar",
    plan_none: "No se encontró ningún plan diario. Los planes diarios se pueden crear en Configuración → Integraciones → Home Tasks.",
    ed_view_lists: "Listas",
    ed_view_day_plan: "Plan diario",
    ed_plan_days: "Días mostrados",
    ed_plan_all_lists: "Todas las listas",
    plan_due_hint: "Está en el plan por su fecha de vencimiento: muévela o cambia la fecha.",
    plan_preview_tip: "Se repite: una ronda posterior de esta tarea. Marca la primera abierta.",
    ed_plan_workdays: "Días laborables",
    new_entry_link: "Crear una nueva lista o un plan diario",
    ed_plan_list_missing: "Lista no disponible",
    picker_list_name: "Home Tasks: Lista",
    picker_plan_name: "Home Tasks: Plan diario",
    picker_list_desc: "Listas de tareas en columnas, con arrastrar y soltar, subtareas, notas y vencimientos.",
    picker_plan_desc: "Los días de un plan diario: tareas de varias listas en el orden en que las haces.",
    ed_plan_carry_over: "Tareas sin terminar del último día planificado",
    ed_plan_carry_off: "Dejarlas",
    ed_plan_carry_suggest: "Ofrecer trasladarlas",
    ed_plan_carry_auto: "Trasladarlas automáticamente",
    ed_plan_include_due: "Mostrar las tareas el día de su vencimiento",
    ed_plan_show_occurrences: "Mostrar las tareas recurrentes en los días de sus próximas veces",
    ed_plan_show_occurrences_hint: "Requiere mostrar las tareas el día de su vencimiento. Solo se puede marcar la primera fila abierta; las siguientes son vistas previas y se pueden quitar de su día."
  },
  ru: {
    ed_default_priority: "Приоритет по умолчанию",
    ed_default_tags: "Теги по умолчанию",
    ed_default_section: "Раздел по умолчанию",
    ed_default_none: "– Нет –",
    ed_group_card: "Карточка",
    ed_person_off: "Выкл.",
    ed_person_name: "Имя",
    ed_person_both: "Фото и имя",
    ed_group_header: "Заголовок",
    ed_group_tasks: "Задачи",
    ed_show_person_avatar: "Фото профиля",
    voice_failed: "Сбой голосового ввода",
    confirm_delete_section: "Удалить этот раздел? Задачи в нём станут несортированными.",
    done_section_header: "Готово",
    duplicate_task: "Дублировать",
    move_task: "Переместить",
    move_task_msg: "Переместить «{0}» в:",
    ed_show_move: "Кнопка перемещения",
    ed_add_section: "+ Добавить раздел",
    ed_ai_image_entity: "ИИ-сущность для генерации изображений",
    ed_ai_image_entity_placeholder: "напр. ai_task.openai",
    ed_ai_prompt_prefix: "Префикс запроса (необязательно)",
    ed_ai_prompt_prefix_placeholder: "напр. Минималистичная иконка",
    ed_auto_image: "Автоматически генерировать изображение",
    ed_delete_section: "Удалить раздел",
    ed_external_lists: "Внешний",
    ed_loading: "Загрузка…",
    ed_move_down: "Переместить вниз",
    ed_move_up: "Переместить вверх",
    ed_sec_sections: "Разделы",
    ed_section_icon: "Значок",
    ed_section_name: "Имя",
    ed_section_name_prompt: "Название раздела:",
    ed_sections_empty: "Разделов пока нет — задачи отображаются списком.",
    ed_sections_select_list_hint: "Сначала выберите список, чтобы управлять его разделами.",
    ed_show_filters: "Фильтр статуса",
    ed_show_images: "Изображения",
    ed_show_person_chips: "Фильтр людей",
    ed_show_tag_chips: "Фильтр тегов",
    ed_show_tile_title: "Заголовок на плитках",
    ed_show_voice: "Голосовой ввод",
    ed_task_search: "Поиск задач",
    ed_tile_help: "Режим плиток:\n• Клик = выполнить\n• Удержание = редактировать\n• Перетаскивание = изменить порядок",
    ed_view_mode: "Режим отображения",
    ed_view_mode_list: "Список",
    ed_view_mode_tiles: "Плитки",
    voice_input: "Голосовой ввод",
    voice_stop: "Остановить запись",
    img_label: "Изображение",
    img_generate: "Сгенерировать",
    img_regenerate: "Сгенерировать заново",
    img_generating: "Генерация…",
    img_from_media: "Из медиатеки",
    img_remove: "Удалить изображение",
    img_generate_failed: "Не удалось сгенерировать изображение: ",
    img_save_failed: "Не удалось сохранить изображение: ",
    mb_title: "Медиатека",
    mb_loading: "Загрузка…",
    mb_root: "Медиа",
    mb_back: "Назад",
    mb_empty: "Нет файлов",
    mb_error: "Ошибка: ",
    my_tasks: "Мои задачи",
    add_placeholder: "Добавить новую задачу...",
    add_failed: "Не удалось добавить задачу",
    draft_details_failed: "Задача добавлена, но некоторые детали не удалось сохранить",
    duplicate_failed: "Не удалось дублировать задачу",
    dialog_cancel: "Отмена",
    dialog_add: "Добавить",
    filter_all: "Все",
    filter_open: "Открытые",
    filter_done: "Выполненные",
    filter_due_soon: "Скоро",
    filter_overdue: "Просроченные",
    ed_show_due_soon_filter: "Фильтр скоро",
    ed_show_overdue_filter: "Фильтр просроченных",
    ed_due_soon_days: "Дней вперёд",
    ed_hide_overdue: "Скрыть просроченные",
    progress: "{0} из {1} выполнено",
    empty: "Нет задач",
    drag_handle: "Перетащить для изменения порядка",
    due_date: "Срок",
    notes: "Заметки",
    notes_placeholder: "Добавить заметки здесь",
    notes_edit_hint: "Нажмите для редактирования",
    sub_items: "Подзадачи",
    add_sub_item: "+ Добавить подзадачу",
    recurrence: "Повторение",
    recurrence_enabled: "Включено",
    recurrence_every: "Каждые",
    rec_minutes: "Минуты",
    rec_hours: "Часы",
    rec_days: "Дни",
    rec_weeks: "Недели",
    rec_months: "Месяцы",
    rec_years: "Годы",
    rec_short_h: "ч",
    rec_short_d: "д",
    rec_short_w: "н",
    rec_short_m: "м",
    rec_short_y: "г",
    priority: "Приоритет",
    pri_high: "Высокий",
    pri_medium: "Средний",
    pri_low: "Низкий",
    pri_urgent: "Срочный",
    pri_critical: "Критический",
    ed_five_priorities: "Пять уровней приоритета (добавляет срочный и критический)",
    ed_show_priority: "Приоритеты",
    rec_hourly: "Ежечасно",
    rec_daily: "Ежедневно",
    rec_weekly: "Еженедельно",
    rec_monthly: "Ежемесячно",
    rec_yearly: "Ежегодно",
    rec_type_interval: "Каждые …",
    rec_type_weekdays: "По будням",
    rec_wd_0: "Пн",
    rec_wd_1: "Вт",
    rec_wd_2: "Ср",
    rec_wd_3: "Чт",
    rec_wd_4: "Пт",
    rec_wd_5: "Сб",
    rec_wd_6: "Вс",
    assigned_to: "Назначенные люди",
    nobody: "– Никто –",
    delete_task: "Удалить задачу",
    delete_completed: "Удалить выполненные задачи",
    delete_completed_ok: "Удалить",
    confirm_delete_completed: "Удалить все выполненные задачи ({0})?",
    confirm_delete_completed_recurring: "Удалить все выполненные задачи ({0})? Выполненные повторяющиеся задачи останутся и откроются снова в следующий срок.",
    delete_completed_failed: "Не удалось удалить выполненные задачи",
    delete_sub: "Удалить",
    ed_default_filter: "Фильтр по умолчанию",
    ed_list: "Список",
    ed_title: "Заголовок (необязательно)",
    ed_title_placeholder: "По умолчанию: название списка",
    ed_display: "Отображение",
    ed_show_title: "Заголовок",
    ed_show_progress: "Прогресс",
    ed_show_due_date: "Сроки",
    ed_show_notes: "Заметки",
    ed_show_recurrence: "Повторения",
    ed_show_sub_items: "Подзадачи",
    ed_show_person: "Исполнители",
    ed_auto_delete: "Сразу удалять выполненные",
    ed_compact: "Компактный",
    ed_hide_empty_sections: "Скрыть пустые разделы",
    ed_hide_empty_sections_hint: "Только в виде списка: скрывает заголовки разделов, в которых сейчас нет видимых задач. Активные фильтры, такие как «Открытые» или «Выполненные», определяют, что считается видимым.",
    ed_show_tags: "Теги",
    ed_confirm_complete: "Подтверждать перед завершением",
    ed_tap_to_complete: "Нажатие на строку завершает",
    ed_show_add_due: "Срок при добавлении",
    ed_max_height: "Макс. высота (px, 0 = без ограничения)",
    ed_badge_priority: "Чипы приоритета",
    ed_badge_progress: "Чипы прогресса",
    ed_badge_due: "Чипы срока",
    ed_badge_recurrence: "Чипы повторения",
    ed_badge_person: "Человек",
    ed_badge_tags: "Чипы тегов",
    ed_badge_reminders: "Чипы напоминаний",
    ed_sec_defaults: "Значения по умолчанию",
    ed_sec_images: "Изображения",
    ed_share_images: "Делиться изображениями с другими списками",
    ed_share_images_hint: "Выключено — изображения этого списка остаются только в нём: одинаковое название в другом списке получит своё изображение.",
    ed_queue_empty: "Ничто не ждёт изображения.",
    ed_queue_pending: "Ждут изображения: {0}",
    ed_queue_cancel: "Отмена",
    ed_ai_image_hint: "Действует для всей карточки, а не только для этого столбца.",
    ed_queue_running: "создаётся…",
    ed_queue_title: "Очередь генерации",
    ed_default_assignee: "Люди по умолчанию",
    ed_defaults_saved: "Сохранено",
    ed_defaults_load_failed: "Не удалось загрузить значения по умолчанию",
    ed_defaults_save_failed: "Не удалось сохранить",
    confirm_complete_msg: "Отметить «{0}» как выполненную?",
    confirm_complete_ok: "Выполнить",
    ed_hint: "Новые списки можно создать в Настройки → Интеграции → Home Tasks.",
    tags: "Теги",
    add_tag: "+ Добавить тег",
    tag_placeholder: "Новый тег...",
    remove_tag: "Удалить",
    tag_suggestions_label: "Существующие теги",
    tag_no_matches: "Нет совпадающих тегов",
    new_sub_item: "Новая подзадача",
    remove_reminder: "Удалить напоминание",
    sort_label: "Сортировка",
    sort_manual: "Вручную",
    sort_due: "Срок",
    sort_priority: "Приоритет",
    sort_title: "Заголовок (А–Я)",
    sort_person: "Назначено",
    ed_show_sort: "Сортировка",
    ed_default_sort: "Сортировка по умолчанию",
    ed_tag_catalog: "Постоянные теги",
    ed_tag_catalog_hint: "Всегда предлагаются при добавлении тега в этом списке — другие теги можно добавить в самой задаче.",
    ed_default_lead_hint: "Применяется к задаче при включении её повторения",
    ed_reopen_on_complete: "Сразу снова открывать повторяющиеся задачи",
    ed_reopen_on_complete_hint: "Отмеченная повторяющаяся задача сразу возвращается со сроком следующего повторения",
    tag_did_you_mean: "Вы имели в виду {0}?",
    ed_overdue_first: "Просроченные сначала",
    ed_todo_sort: "Порядок в списке дел Home Assistant",
    ed_todo_sort_hint: "Для сущности todo этого списка (страница дел, телефон, Assist). Перемещать элементы можно только при ручном порядке",
    reminder: "Напоминания",
    rem_add: "+ Добавить напоминание",
    rem_none: "Нет напоминания",
    rem_at_due: "В срок",
    rem_5m: "За 5 мин.",
    rem_15m: "За 15 мин.",
    rem_30m: "За 30 мин.",
    rem_1h: "За 1 час",
    rem_2h: "За 2 часа",
    rem_1d: "За 1 день",
    rem_2d: "За 2 дня",
    ed_show_reminders: "Напоминания",
    ed_add_column: "Добавить столбец",
    ed_move_left: "Влево",
    ed_move_right: "Вправо",
    ed_duplicate: "Дублировать столбец",
    ed_delete_column: "Удалить столбец",
    ed_code_editor: "Редактор кода",
    ed_visual_editor: "Визуальный редактор",
    ed_icon: "Иконка (необязательно)",
    ed_card_title: "Заголовок карточки (необязательно)",
    ed_card_title_placeholder: "Заголовок над столбцами",
    ed_sec_view: "Отображение",
    ed_sec_display: "Конфигурация",
    ed_sec_filters: "Фильтры",
    ed_preset_assignees: "Ограничить по людям",
    ed_preset_unassigned: "Без исполнителя",
    ed_preset_current_user: "Текущий пользователь",
    ed_sec_visibility: "Видимость",
    ed_visibility_hint: "Столбец отображается, когда выполнены ВСЕ условия ниже. Без условий он виден всегда. При редактировании панели скрытые столбцы показаны приглушённо.",
    ed_preset_labels: "Ограничить по тегам",
    ed_ms_add: "Добавить…",
    due_time_lbl: "Время",
    due_date_lbl: "Дата",
    rec_mode_lbl: "Режим",
    rec_time: "Время",
    rec_end: "Окончание",
    rec_end_never: "Никогда",
    rec_end_date: "До",
    rec_end_count: "X раз",
    rec_end_date_lbl: "До",
    rec_max_count_lbl: "Количество",
    rec_remaining: "ещё {0}",
    rec_start_date_lbl: "С",
    rec_pattern_dom: "День месяца",
    rec_pattern_nth: "N-й день",
    rec_pattern_none: "От выполнения",
    rec_pattern_due: "От срока",
    rec_dom_lbl: "День",
    rec_dom_last: "Последний день",
    rec_nth_lbl: "В",
    rec_nth_1: "1-й",
    rec_nth_2: "2-й",
    rec_nth_3: "3-й",
    rec_nth_4: "4-й",
    rec_nth_last: "Последний",
    rec_anniversary_lbl: "В",
    rec_dd: "День",
    rec_mm: "Месяц",
    rec_dom_short: "-й",
    rec_last_short: "последний",
    rec_value_lbl: "Каждые",
    rec_unit_lbl: "Единица",
    rec_wd_lbl: "День недели",
    rec_at_lbl: "В",
    rec_lead_lbl: "Открыть заранее",
    rec_lead_hint: "Снова открывает задачу за указанное время до срока, чтобы она отображалась как «предстоящая». 0 = в момент срока.",
    rec_todoist_pattern_unsupported: "Субшаблоны не поддерживаются при интервале больше 1.",
    history: "История",
    history_created: "Создано",
    history_completed: "Выполнено",
    history_reopened: "Переоткрыто",
    history_reset: "Автосброс",
    history_changed: "изменено",
    history_empty: "Нет истории",
    hist_title: "Заголовок",
    history_disabled: "Отключено",
    ed_show_history: "Истории",
    hist_by_user: "Пользователь",
    ed_show_add_task: "Добавить задачу",
    assigned_unknown: "Неизвестный (%s)",
    recurrence_readonly: "Управляется %s",
    synced_with: "Синхронизировано с %s",
    due_today: "Сегодня",
    due_tomorrow: "Завтра",
    due_yesterday: "Вчера",
    due_day_after_tomorrow: "Послезавтра",
    due_day_before_yesterday: "Позавчера",
    due_in_hours: "Через {0} ч {1} мин",
    due_in_minutes: "Через {0} мин",
    due_in_seconds: "Сейчас",
    due_ago_hours: "{0} ч {1} мин назад",
    due_ago_minutes: "{0} мин назад",
    due_ago_seconds: "Только что",
    calendar_minutes_before: "за {value} мин",
    calendar_hours_before: "за {value} ч",
    calendar_days_before: "за {value} дн.",
    ed_show_section: "Поле раздела",
    ed_section_field_no_sections: "Появится, когда в списке будут разделы",
    section_label: "Раздел",
    ed_list_columns: "Колонки задач",
    ed_tile_size: "Размер плиток",
    ed_tile_size_small: "Маленький",
    ed_tile_size_compact: "Компактный",
    ed_tile_size_medium: "Обычный",
    ed_tile_size_large: "Большой",
    due_quick_week: "Через 1 неделю",
    due_quick_month: "Через 1 месяц",
    due_quick_3months: "Через 3 месяца",
    ed_offered_persons: "Доступные люди",
    ed_offered_persons_hint: "В этой карточке можно назначать только выделенных людей",
    ed_show_add_details: "Детали при добавлении",
    add_with_details: "Добавить с деталями",
    add_clear: "Очистить",
    plan_note_placeholder: "Фокус дня",
    plan_empty: "Ничего не запланировано",
    plan_add: "Запланировать задачу",
    plan_search_placeholder: "Поиск задач…",
    plan_no_results: "Нет подходящих открытых задач",
    plan_carry_over: "Перенести открытые задачи с {0} ({1})",
    plan_move_day: "Другой день…",
    plan_day_msg: "Какой день для «{0}»?",
    plan_remove: "Убрать из плана",
    plan_for: "Запланировать на…",
    plan_ok: "Запланировать",
    plan_none: "План дня не найден. Планы дня можно создать в Настройки → Интеграции → Home Tasks.",
    ed_view_lists: "Списки",
    ed_view_day_plan: "План дня",
    ed_plan_days: "Показываемые дни",
    ed_plan_all_lists: "Все списки",
    plan_due_hint: "В плане из-за срока выполнения: перенесите задачу или измените дату.",
    plan_preview_tip: "Повторяется: более поздний круг этой задачи. Отмечайте первый открытый.",
    ed_plan_workdays: "Рабочие дни",
    new_entry_link: "Создать новый список или план дня",
    ed_plan_list_missing: "Список недоступен",
    picker_list_name: "Home Tasks: Список",
    picker_plan_name: "Home Tasks: План дня",
    picker_list_desc: "Списки задач в колонках: перетаскивание, подзадачи, заметки и сроки.",
    picker_plan_desc: "Дни плана дня: задачи из нескольких списков в том порядке, в котором вы их выполняете.",
    ed_plan_carry_over: "Невыполненные задачи последнего запланированного дня",
    ed_plan_carry_off: "Оставить",
    ed_plan_carry_suggest: "Предложить перенести",
    ed_plan_carry_auto: "Переносить автоматически",
    ed_plan_include_due: "Показывать задачи в день их срока",
    ed_plan_show_occurrences: "Показывать повторяющиеся задачи в дни следующих повторений",
    ed_plan_show_occurrences_hint: "Нужно, чтобы задачи показывались в день срока. Отметить можно только первую открытую строку; следующие — предпросмотр, их можно убрать с их дня."
  },
  cs: {
    ed_default_priority: "Výchozí priorita",
    ed_default_tags: "Výchozí štítky",
    ed_default_section: "Výchozí sekce",
    ed_default_none: "– Žádná –",
    ed_group_card: "Karta",
    ed_person_off: "Vypnuto",
    ed_person_name: "Jméno",
    ed_person_both: "Fotka a jméno",
    ed_group_header: "Záhlaví",
    ed_group_tasks: "Úkoly",
    ed_show_person_avatar: "Profilová fotka",
    voice_failed: "Hlasový vstup selhal",
    confirm_delete_section: "Odstranit tuto sekci? Úkoly v ní zůstanou neseřazené.",
    done_section_header: "Hotovo",
    duplicate_task: "Duplikovat",
    move_task: "Přesunout",
    move_task_msg: "Přesunout „{0}“ do:",
    ed_show_move: "Tlačítko přesunutí",
    ed_add_section: "+ Přidat sekci",
    ed_ai_image_entity: "Entita AI pro generování obrázků",
    ed_ai_image_entity_placeholder: "např. ai_task.openai",
    ed_ai_prompt_prefix: "Předpona promptu (volitelné)",
    ed_ai_prompt_prefix_placeholder: "např. Minimalistická ikona",
    ed_auto_image: "Automaticky generovat obrázek",
    ed_delete_section: "Odstranit sekci",
    ed_external_lists: "Externí",
    ed_loading: "Načítání…",
    ed_move_down: "Posunout dolů",
    ed_move_up: "Posunout nahoru",
    ed_sec_sections: "Sekce",
    ed_section_icon: "Ikona",
    ed_section_name: "Název",
    ed_section_name_prompt: "Název sekce:",
    ed_sections_empty: "Zatím žádné sekce — úkoly se zobrazí bez seskupení.",
    ed_sections_select_list_hint: "Nejprve vyberte seznam pro správu jeho sekcí.",
    ed_show_filters: "Filtr stavu",
    ed_show_images: "Obrázky",
    ed_show_person_chips: "Filtr osob",
    ed_show_tag_chips: "Filtr štítků",
    ed_show_tile_title: "Název na dlaždicích",
    ed_show_voice: "Hlasový vstup",
    ed_task_search: "Hledání úkolů",
    ed_tile_help: "Zobrazení dlaždic:\n• Kliknutí = dokončit\n• Podržení = upravit\n• Přetažení = změnit pořadí",
    ed_view_mode: "Režim zobrazení",
    ed_view_mode_list: "Seznam",
    ed_view_mode_tiles: "Dlaždice",
    voice_input: "Hlasový vstup",
    voice_stop: "Zastavit nahrávání",
    img_label: "Obrázek",
    img_generate: "Vygenerovat",
    img_regenerate: "Vygenerovat znovu",
    img_generating: "Generování…",
    img_from_media: "Z knihovny médií",
    img_remove: "Odebrat obrázek",
    img_generate_failed: "Generování obrázku se nezdařilo: ",
    img_save_failed: "Uložení obrázku se nezdařilo: ",
    mb_title: "Knihovna médií",
    mb_loading: "Načítání…",
    mb_root: "Média",
    mb_back: "Zpět",
    mb_empty: "Žádné soubory",
    mb_error: "Chyba: ",
    my_tasks: "Moje úkoly",
    add_placeholder: "Přidat nový úkol...",
    add_failed: "Úkol se nepodařilo přidat",
    draft_details_failed: "Úkol byl přidán, ale některé podrobnosti se nepodařilo uložit",
    duplicate_failed: "Úkol se nepodařilo duplikovat",
    dialog_cancel: "Zrušit",
    dialog_add: "Přidat",
    filter_all: "Vše",
    filter_open: "Otevřené",
    filter_done: "Dokončené",
    filter_due_soon: "Brzy",
    filter_overdue: "Po termínu",
    ed_show_due_soon_filter: "Filtr brzy",
    ed_show_overdue_filter: "Filtr po termínu",
    ed_due_soon_days: "Dnů dopředu",
    ed_hide_overdue: "Skrýt po termínu",
    progress: "{0} z {1} dokončeno",
    empty: "Žádné úkoly",
    drag_handle: "Přetáhnout pro změnu pořadí",
    due_date: "Termín",
    notes: "Poznámky",
    notes_placeholder: "Přidat poznámky zde",
    notes_edit_hint: "Klikněte pro úpravu",
    sub_items: "Podúkoly",
    add_sub_item: "+ Přidat podúkol",
    recurrence: "Opakování",
    recurrence_enabled: "Povoleno",
    recurrence_every: "Každý",
    rec_minutes: "Minuty",
    rec_hours: "Hodiny",
    rec_days: "Dny",
    rec_weeks: "Týdny",
    rec_months: "Měsíce",
    rec_years: "Roky",
    rec_short_h: "h",
    rec_short_d: "d",
    rec_short_w: "t",
    rec_short_m: "m",
    rec_short_y: "r",
    priority: "Priorita",
    pri_high: "Vysoká",
    pri_medium: "Střední",
    pri_low: "Nízká",
    pri_urgent: "Naléhavá",
    pri_critical: "Kritická",
    ed_five_priorities: "Pět úrovní priority (přidá naléhavou a kritickou)",
    ed_show_priority: "Priority",
    rec_hourly: "Hodinově",
    rec_daily: "Denně",
    rec_weekly: "Týdně",
    rec_monthly: "Měsíčně",
    rec_yearly: "Ročně",
    rec_type_interval: "Každý …",
    rec_type_weekdays: "Ve všední dny",
    rec_wd_0: "Po",
    rec_wd_1: "Út",
    rec_wd_2: "St",
    rec_wd_3: "Čt",
    rec_wd_4: "Pá",
    rec_wd_5: "So",
    rec_wd_6: "Ne",
    assigned_to: "Přiřazené osoby",
    nobody: "– Nikdo –",
    delete_task: "Smazat úkol",
    delete_completed: "Smazat dokončené úkoly",
    delete_completed_ok: "Smazat",
    confirm_delete_completed: "Smazat všech {0} dokončených úkolů?",
    confirm_delete_completed_recurring: "Smazat všech {0} dokončených úkolů? Dokončené opakující se úkoly zůstanou a znovu se otevřou při dalším výskytu.",
    delete_completed_failed: "Dokončené úkoly se nepodařilo smazat",
    delete_sub: "Smazat",
    ed_default_filter: "Výchozí filtr",
    ed_list: "Seznam",
    ed_title: "Název (volitelně)",
    ed_title_placeholder: "Výchozí: název seznamu",
    ed_display: "Zobrazení",
    ed_show_title: "Název",
    ed_show_progress: "Pokrok",
    ed_show_due_date: "Termíny",
    ed_show_notes: "Poznámky",
    ed_show_recurrence: "Opakování",
    ed_show_sub_items: "Podúkoly",
    ed_show_person: "Osoby",
    ed_auto_delete: "Okamžitě smazat dokončené",
    ed_compact: "Kompaktní",
    ed_hide_empty_sections: "Skrýt prázdné sekce",
    ed_hide_empty_sections_hint: "Pouze zobrazení seznamu: skryje nadpisy sekcí, které momentálně nemají žádné viditelné úkoly. O tom, co je viditelné, rozhodují aktivní filtry jako „Otevřené“ nebo „Dokončené“.",
    ed_show_tags: "Štítky",
    ed_confirm_complete: "Potvrdit před dokončením",
    ed_tap_to_complete: "Klepnutím na řádek dokončit",
    ed_show_add_due: "Termín při přidání",
    ed_max_height: "Max. výška (px, 0 = bez limitu)",
    ed_badge_priority: "Čipy priority",
    ed_badge_progress: "Čipy průběhu",
    ed_badge_due: "Čipy termínu",
    ed_badge_recurrence: "Čipy opakování",
    ed_badge_person: "Osoba",
    ed_badge_tags: "Čipy štítků",
    ed_badge_reminders: "Čipy připomenutí",
    ed_sec_defaults: "Výchozí hodnoty",
    ed_sec_images: "Obrázky",
    ed_share_images: "Sdílet obrázky s jinými seznamy",
    ed_share_images_hint: "Vypnuto ponechá obrázky tohoto seznamu jen jemu — stejný název v jiném seznamu dostane vlastní obrázek.",
    ed_queue_empty: "Nic nečeká na obrázek.",
    ed_queue_pending: "Čeká na obrázek: {0}",
    ed_queue_cancel: "Zrušit",
    ed_ai_image_hint: "Platí pro celou kartu, nejen pro tento sloupec.",
    ed_queue_running: "generuje se…",
    ed_queue_title: "Fronta generování",
    ed_default_assignee: "Výchozí osoby",
    ed_defaults_saved: "Uloženo",
    ed_defaults_load_failed: "Výchozí hodnoty se nepodařilo načíst",
    ed_defaults_save_failed: "Uložení se nezdařilo",
    confirm_complete_msg: "Označit „{0}“ jako dokončené?",
    confirm_complete_ok: "Dokončit",
    ed_hint: "Nové seznamy lze vytvořit v Nastavení → Integrace → Home Tasks.",
    tags: "Štítky",
    add_tag: "+ Přidat štítek",
    tag_placeholder: "Nový štítek...",
    remove_tag: "Odebrat",
    tag_suggestions_label: "Existující štítky",
    tag_no_matches: "Žádné odpovídající štítky",
    new_sub_item: "Nový podúkol",
    remove_reminder: "Odebrat připomínku",
    sort_label: "Řadit",
    sort_manual: "Ručně",
    sort_due: "Termín",
    sort_priority: "Priorita",
    sort_title: "Název (A–Z)",
    sort_person: "Přiřazeno",
    ed_show_sort: "Řazení",
    ed_default_sort: "Výchozí řazení",
    ed_tag_catalog: "Pevné štítky",
    ed_tag_catalog_hint: "Vždy nabízeny při štítkování v tomto seznamu — další štítky lze přidat přímo v úkolu.",
    ed_default_lead_hint: "Úkol jej převezme, když se zapne jeho opakování",
    ed_reopen_on_complete: "Opakované úkoly hned znovu otevřít",
    ed_reopen_on_complete_hint: "Odškrtnutý opakovaný úkol se hned vrátí s termínem dalšího výskytu",
    tag_did_you_mean: "Mysleli jste {0}?",
    ed_overdue_first: "Úkoly po termínu nahoře",
    ed_todo_sort: "Pořadí v seznamu úkolů Home Assistantu",
    ed_todo_sort_hint: "Pro entitu úkolů seznamu (stránka úkolů, telefon, Assist). Položky lze přesouvat jen v ručním pořadí",
    reminder: "Připomínky",
    rem_add: "+ Přidat připomínku",
    rem_none: "Bez připomínky",
    rem_at_due: "V čas termínu",
    rem_5m: "5 min. před",
    rem_15m: "15 min. před",
    rem_30m: "30 min. před",
    rem_1h: "1 hod. před",
    rem_2h: "2 hod. před",
    rem_1d: "1 den před",
    rem_2d: "2 dny před",
    ed_show_reminders: "Připomínky",
    ed_add_column: "Přidat sloupec",
    ed_move_left: "Přesunout vlevo",
    ed_move_right: "Přesunout vpravo",
    ed_duplicate: "Duplikovat sloupec",
    ed_delete_column: "Smazat sloupec",
    ed_code_editor: "Editor kódu",
    ed_visual_editor: "Vizuální editor",
    ed_icon: "Ikona (volitelně)",
    ed_card_title: "Název karty (volitelně)",
    ed_card_title_placeholder: "Název nad sloupci",
    ed_sec_view: "Zobrazení",
    ed_sec_display: "Konfigurace",
    ed_sec_filters: "Filtry",
    ed_preset_assignees: "Omezit na osoby",
    ed_preset_unassigned: "Nepřiřazené",
    ed_preset_current_user: "Aktuální uživatel",
    ed_sec_visibility: "Viditelnost",
    ed_visibility_hint: "Sloupec se zobrazí, když jsou splněny VŠECHNY podmínky níže. Bez podmínek je vždy viditelný. Při úpravě dashboardu se skryté sloupce zobrazují ztlumeně.",
    ed_preset_labels: "Omezit na štítky",
    ed_ms_add: "Přidat…",
    due_time_lbl: "Čas",
    due_date_lbl: "Datum",
    rec_mode_lbl: "Režim",
    rec_time: "Čas",
    rec_end: "Konec",
    rec_end_never: "Nikdy",
    rec_end_date: "Do",
    rec_end_count: "X krát",
    rec_end_date_lbl: "Do",
    rec_max_count_lbl: "Počet",
    rec_remaining: "ještě {0}",
    rec_start_date_lbl: "Od",
    rec_pattern_dom: "Den v měsíci",
    rec_pattern_nth: "N-tý den",
    rec_pattern_none: "Od dokončení",
    rec_pattern_due: "Od termínu",
    rec_dom_lbl: "Den",
    rec_dom_last: "Poslední den",
    rec_nth_lbl: "V",
    rec_nth_1: "1.",
    rec_nth_2: "2.",
    rec_nth_3: "3.",
    rec_nth_4: "4.",
    rec_nth_last: "Poslední",
    rec_anniversary_lbl: "V",
    rec_dd: "Den",
    rec_mm: "Měsíc",
    rec_dom_short: ".",
    rec_last_short: "poslední",
    rec_value_lbl: "Každý",
    rec_unit_lbl: "Jednotka",
    rec_wd_lbl: "Den v týdnu",
    rec_at_lbl: "V",
    rec_lead_lbl: "Otevřít dříve",
    rec_lead_hint: "Úkol se znovu otevře s tímto časovým předstihem před novým termínem splnění, takže se zobrazí jako nadcházející. 0 = v termínu splnění.",
    rec_todoist_pattern_unsupported: "Podvzory nejsou podporovány, pokud je interval větší než 1.",
    history: "Historie",
    history_created: "Vytvořeno",
    history_completed: "Dokončeno",
    history_reopened: "Znovu otevřeno",
    history_reset: "Automaticky obnoveno",
    history_changed: "změněno",
    history_empty: "Žádná historie",
    hist_title: "Název",
    history_disabled: "Deaktivováno",
    ed_show_history: "Historie",
    hist_by_user: "Uživatel",
    ed_show_add_task: "Přidat úkol",
    assigned_unknown: "Neznámý (%s)",
    recurrence_readonly: "Spravováno %s",
    synced_with: "Synchronizováno s %s",
    due_today: "Dnes",
    due_tomorrow: "Zítra",
    due_yesterday: "Včera",
    due_day_after_tomorrow: "Pozítří",
    due_day_before_yesterday: "Předevčírem",
    due_in_hours: "Za {0} hod {1} min",
    due_in_minutes: "Za {0} min",
    due_in_seconds: "Nyní",
    due_ago_hours: "Před {0} hod {1} min",
    due_ago_minutes: "Před {0} min",
    due_ago_seconds: "Právě teď",
    calendar_minutes_before: "{value} min předem",
    calendar_hours_before: "{value} h předem",
    calendar_days_before: "{value} d předem",
    ed_show_section: "Pole sekce",
    ed_section_field_no_sections: "Zobrazí se, jakmile bude mít seznam sekce",
    section_label: "Sekce",
    ed_list_columns: "Sloupce úkolů",
    ed_tile_size: "Velikost dlaždic",
    ed_tile_size_small: "Malá",
    ed_tile_size_compact: "Kompaktní",
    ed_tile_size_medium: "Normální",
    ed_tile_size_large: "Velká",
    due_quick_week: "Za 1 týden",
    due_quick_month: "Za 1 měsíc",
    due_quick_3months: "Za 3 měsíce",
    ed_offered_persons: "Volitelné osoby",
    ed_offered_persons_hint: "V této kartě lze přiřadit jen zvýrazněné osoby",
    ed_show_add_details: "Podrobnosti při přidání",
    add_with_details: "Přidat s podrobnostmi",
    add_clear: "Vymazat",
    plan_note_placeholder: "Zaměření dne",
    plan_empty: "Nic naplánováno",
    plan_add: "Naplánovat úkol",
    plan_search_placeholder: "Hledat úkoly…",
    plan_no_results: "Žádné odpovídající otevřené úkoly",
    plan_carry_over: "Převzít otevřené úkoly z {0} ({1})",
    plan_move_day: "Jiný den…",
    plan_day_msg: "Který den pro „{0}“?",
    plan_remove: "Odebrat z plánu",
    plan_for: "Naplánovat na…",
    plan_ok: "Naplánovat",
    plan_none: "Nebyl nalezen žádný denní plán. Denní plány lze vytvořit v Nastavení → Integrace → Home Tasks.",
    ed_view_lists: "Seznamy",
    ed_view_day_plan: "Denní plán",
    ed_plan_days: "Zobrazené dny",
    ed_plan_all_lists: "Všechny seznamy",
    plan_due_hint: "Je v plánu kvůli termínu: přesuňte úkol nebo změňte datum.",
    plan_preview_tip: "Opakuje se: pozdější kolo tohoto úkolu. Odškrtněte první otevřené.",
    ed_plan_workdays: "Pracovní dny",
    new_entry_link: "Vytvořit nový seznam nebo denní plán",
    ed_plan_list_missing: "Seznam není dostupný",
    picker_list_name: "Home Tasks: Seznam",
    picker_plan_name: "Home Tasks: Denní plán",
    picker_list_desc: "Seznamy úkolů ve sloupcích, s přetahováním, podúkoly, poznámkami a termíny.",
    picker_plan_desc: "Dny denního plánu: úkoly z několika seznamů v pořadí, v jakém na nich pracujete.",
    ed_plan_carry_over: "Nedokončené úkoly posledního naplánovaného dne",
    ed_plan_carry_off: "Nechat je",
    ed_plan_carry_suggest: "Nabídnout přenesení",
    ed_plan_carry_auto: "Přenést automaticky",
    ed_plan_include_due: "Zobrazovat úkoly v den jejich termínu",
    ed_plan_show_occurrences: "Zobrazovat opakované úkoly ve dnech jejich dalších opakování",
    ed_plan_show_occurrences_hint: "Vyžaduje zobrazení úkolů v den jejich termínu. Odškrtnout lze jen první otevřený řádek; další jsou náhledy a lze je ze dne odebrat."
  },
  da: {
    ed_default_priority: "Standardprioritet",
    ed_default_tags: "Standardtags",
    ed_default_section: "Standardafsnit",
    ed_default_none: "– Ingen –",
    ed_group_card: "Kort",
    ed_person_off: "Fra",
    ed_person_name: "Navn",
    ed_person_both: "Billede og navn",
    ed_group_header: "Sidehoved",
    ed_group_tasks: "Opgaver",
    ed_show_person_avatar: "Profilbillede",
    voice_failed: "Stemmeinput mislykkedes",
    confirm_delete_section: "Slet dette afsnit? Opgaver i det bliver usorterede.",
    done_section_header: "Færdig",
    duplicate_task: "Dupliker",
    move_task: "Flyt",
    move_task_msg: "Flyt ”{0}” til:",
    ed_show_move: "Flyt-knap",
    ed_add_section: "+ Tilføj afsnit",
    ed_ai_image_entity: "AI-entitet til billedgenerering",
    ed_ai_image_entity_placeholder: "f.eks. ai_task.openai",
    ed_ai_prompt_prefix: "Prompt-præfiks (valgfrit)",
    ed_ai_prompt_prefix_placeholder: "f.eks. Minimalistisk ikon af",
    ed_auto_image: "Generér billede automatisk",
    ed_delete_section: "Slet afsnit",
    ed_external_lists: "Ekstern",
    ed_loading: "Indlæser…",
    ed_move_down: "Flyt ned",
    ed_move_up: "Flyt op",
    ed_sec_sections: "Afsnit",
    ed_section_icon: "Ikon",
    ed_section_name: "Navn",
    ed_section_name_prompt: "Afsnitsnavn:",
    ed_sections_empty: "Ingen afsnit endnu — opgaver vises fladt.",
    ed_sections_select_list_hint: "Vælg først en liste for at administrere dens afsnit.",
    ed_show_filters: "Statusfilter",
    ed_show_images: "Billeder",
    ed_show_person_chips: "Personfilter",
    ed_show_tag_chips: "Tagfilter",
    ed_show_tile_title: "Titel i fliser",
    ed_show_voice: "Stemmeinput",
    ed_task_search: "Opgavesøgning",
    ed_tile_help: "Flisevisning:\n• Klik = fuldfør\n• Hold = rediger\n• Træk = omarrangér",
    ed_view_mode: "Visningstilstand",
    ed_view_mode_list: "Liste",
    ed_view_mode_tiles: "Fliser",
    voice_input: "Stemmeinput",
    voice_stop: "Stop optagelse",
    img_label: "Billede",
    img_generate: "Generér",
    img_regenerate: "Generér igen",
    img_generating: "Genererer…",
    img_from_media: "Fra mediebibliotek",
    img_remove: "Fjern billede",
    img_generate_failed: "Billedgenerering mislykkedes: ",
    img_save_failed: "Kunne ikke gemme billede: ",
    mb_title: "Mediebibliotek",
    mb_loading: "Indlæser…",
    mb_root: "Medier",
    mb_back: "Tilbage",
    mb_empty: "Ingen filer",
    mb_error: "Fejl: ",
    my_tasks: "Mine opgaver",
    add_placeholder: "Tilføj ny opgave...",
    add_failed: "Opgaven kunne ikke tilføjes",
    draft_details_failed: "Opgaven er tilføjet, men nogle detaljer kunne ikke gemmes",
    duplicate_failed: "Opgaven kunne ikke duplikeres",
    dialog_cancel: "Annullér",
    dialog_add: "Tilføj",
    filter_all: "Alle",
    filter_open: "Åbne",
    filter_done: "Færdige",
    filter_due_soon: "Snart",
    filter_overdue: "Forfaldne",
    ed_show_due_soon_filter: "Snart-filter",
    ed_show_overdue_filter: "Forfaldne-filter",
    ed_due_soon_days: "Dage frem",
    ed_hide_overdue: "Skjul forfaldne",
    progress: "{0} af {1} færdige",
    empty: "Ingen opgaver",
    drag_handle: "Træk for at sortere",
    due_date: "Forfald",
    notes: "Noter",
    notes_placeholder: "Tilføj noter her",
    notes_edit_hint: "Klik for at redigere",
    sub_items: "Delopgaver",
    add_sub_item: "+ Tilføj delopgave",
    recurrence: "Gentagelse",
    recurrence_enabled: "Aktiveret",
    recurrence_every: "Hver",
    rec_minutes: "Minutter",
    rec_hours: "Timer",
    rec_days: "Dage",
    rec_weeks: "Uger",
    rec_months: "Måneder",
    rec_years: "År",
    rec_short_h: "t",
    rec_short_d: "d",
    rec_short_w: "u",
    rec_short_m: "md",
    rec_short_y: "år",
    priority: "Prioritet",
    pri_high: "Høj",
    pri_medium: "Mellem",
    pri_low: "Lav",
    pri_urgent: "Haster",
    pri_critical: "Kritisk",
    ed_five_priorities: "Fem prioritetsniveauer (tilføjer haster og kritisk)",
    ed_show_priority: "Prioriteter",
    rec_hourly: "Hver time",
    rec_daily: "Dagligt",
    rec_weekly: "Ugentligt",
    rec_monthly: "Månedligt",
    rec_yearly: "Årligt",
    rec_type_interval: "Hver …",
    rec_type_weekdays: "På hverdage",
    rec_wd_0: "Man",
    rec_wd_1: "Tir",
    rec_wd_2: "Ons",
    rec_wd_3: "Tor",
    rec_wd_4: "Fre",
    rec_wd_5: "Lør",
    rec_wd_6: "Søn",
    assigned_to: "Tildelte personer",
    nobody: "– Ingen –",
    delete_task: "Slet opgave",
    delete_completed: "Slet færdige opgaver",
    delete_completed_ok: "Slet",
    confirm_delete_completed: "Slet alle {0} færdige opgaver?",
    confirm_delete_completed_recurring: "Slet alle {0} færdige opgaver? Færdige tilbagevendende opgaver bliver liggende og åbner igen ved næste forekomst.",
    delete_completed_failed: "Kunne ikke slette færdige opgaver",
    delete_sub: "Slet",
    ed_default_filter: "Standardfilter",
    ed_list: "Liste",
    ed_title: "Titel (valgfrit)",
    ed_title_placeholder: "Standard: listenavn",
    ed_display: "Visning",
    ed_show_title: "Titel",
    ed_show_progress: "Fremgang",
    ed_show_due_date: "Forfaldsdatoer",
    ed_show_notes: "Noter",
    ed_show_recurrence: "Gentagelser",
    ed_show_sub_items: "Delopgaver",
    ed_show_person: "Personer",
    ed_auto_delete: "Slet færdige øjeblikkeligt",
    ed_compact: "Kompakt",
    ed_hide_empty_sections: "Skjul tomme afsnit",
    ed_hide_empty_sections_hint: "Kun listevisning: skjuler afsnitsoverskrifter, der i øjeblikket ikke har nogen synlige opgaver. Aktive filtre som ”Åbne” eller ”Færdige” afgør, hvad der tæller som synligt.",
    ed_show_tags: "Tags",
    ed_confirm_complete: "Bekræft før fuldførelse",
    ed_tap_to_complete: "Tryk på rækken for at fuldføre",
    ed_show_add_due: "Forfaldsdato ved tilføjelse",
    ed_max_height: "Maks. højde (px, 0 = ubegrænset)",
    ed_badge_priority: "Prioritetschips",
    ed_badge_progress: "Fremdriftschips",
    ed_badge_due: "Forfaldschips",
    ed_badge_recurrence: "Gentagelseschips",
    ed_badge_person: "Person",
    ed_badge_tags: "Tagchips",
    ed_badge_reminders: "Påmindelseschips",
    ed_sec_defaults: "Standarder",
    ed_sec_images: "Billeder",
    ed_share_images: "Del billeder med andre lister",
    ed_share_images_hint: "Fra holder listens billeder for sig selv — samme opgavetitel på en anden liste får sit eget billede.",
    ed_queue_empty: "Intet venter på et billede.",
    ed_queue_pending: "Venter på et billede: {0}",
    ed_queue_cancel: "Annullér",
    ed_ai_image_hint: "Gælder hele kortet, ikke kun denne kolonne.",
    ed_queue_running: "genereres…",
    ed_queue_title: "Genereringskø",
    ed_default_assignee: "Standardpersoner",
    ed_defaults_saved: "Gemt",
    ed_defaults_load_failed: "Standardværdierne kunne ikke indlæses",
    ed_defaults_save_failed: "Kunne ikke gemme",
    confirm_complete_msg: "Markér ”{0}” som fuldført?",
    confirm_complete_ok: "Fuldfør",
    ed_hint: "Nye lister kan oprettes under Indstillinger → Integrationer → Home Tasks.",
    tags: "Tags",
    add_tag: "+ Tilføj tag",
    tag_placeholder: "Nyt tag...",
    remove_tag: "Fjern",
    tag_suggestions_label: "Eksisterende tags",
    tag_no_matches: "Ingen matchende tags",
    new_sub_item: "Ny delopgave",
    remove_reminder: "Fjern påmindelse",
    sort_label: "Sorter",
    sort_manual: "Manuel",
    sort_due: "Forfald",
    sort_priority: "Prioritet",
    sort_title: "Titel (A–Z)",
    sort_person: "Tildelt",
    ed_show_sort: "Sortering",
    ed_default_sort: "Standardsortering",
    ed_tag_catalog: "Faste tags",
    ed_tag_catalog_hint: "Foreslås altid, når du tagger i denne liste — andre tags kan tilføjes på opgaven.",
    ed_default_lead_hint: "Overtages af en opgave, når dens gentagelse slås til",
    ed_reopen_on_complete: "Genåbn gentagne opgaver med det samme",
    ed_reopen_on_complete_hint: "En afkrydset gentagen opgave kommer straks tilbage, med forfald ved næste gentagelse",
    tag_did_you_mean: "Mente du {0}?",
    ed_overdue_first: "Forfaldne opgaver først",
    ed_todo_sort: "Rækkefølge i Home Assistants opgaveliste",
    ed_todo_sort_hint: "For listens opgave-entitet (opgavesiden, telefonen, Assist). Elementer kan kun flyttes i manuel rækkefølge",
    reminder: "Påmindelser",
    rem_add: "+ Tilføj påmindelse",
    rem_none: "Ingen påmindelse",
    rem_at_due: "Ved forfaldstid",
    rem_5m: "5 min. før",
    rem_15m: "15 min. før",
    rem_30m: "30 min. før",
    rem_1h: "1 time før",
    rem_2h: "2 timer før",
    rem_1d: "1 dag før",
    rem_2d: "2 dage før",
    ed_show_reminders: "Påmindelser",
    ed_add_column: "Tilføj kolonne",
    ed_move_left: "Flyt til venstre",
    ed_move_right: "Flyt til højre",
    ed_duplicate: "Dupliker kolonne",
    ed_delete_column: "Slet kolonne",
    ed_code_editor: "Kodeeditor",
    ed_visual_editor: "Visuel editor",
    ed_icon: "Ikon (valgfrit)",
    ed_card_title: "Korttitel (valgfrit)",
    ed_card_title_placeholder: "Titel over kolonner",
    ed_sec_view: "Visning",
    ed_sec_display: "Konfiguration",
    ed_sec_filters: "Filtre",
    ed_preset_assignees: "Begræns til personer",
    ed_preset_unassigned: "Ikke tildelt",
    ed_preset_current_user: "Aktuel bruger",
    ed_sec_visibility: "Synlighed",
    ed_visibility_hint: "Kolonnen vises, når ALLE betingelser nedenfor er opfyldt. Uden betingelser vises den altid. Når dashboardet redigeres, vises skjulte kolonner nedtonet.",
    ed_preset_labels: "Begræns til tags",
    ed_ms_add: "Tilføj…",
    due_time_lbl: "Tid",
    due_date_lbl: "Dato",
    rec_mode_lbl: "Tilstand",
    rec_time: "Tidspunkt",
    rec_end: "Slut",
    rec_end_never: "Aldrig",
    rec_end_date: "Til",
    rec_end_count: "X gange",
    rec_end_date_lbl: "Til",
    rec_max_count_lbl: "Antal",
    rec_remaining: "{0} tilbage",
    rec_start_date_lbl: "Fra",
    rec_pattern_dom: "Dag i måneden",
    rec_pattern_nth: "Nte ugedag",
    rec_pattern_none: "Fra fuldførelse",
    rec_pattern_due: "Fra forfaldsdato",
    rec_dom_lbl: "Dag",
    rec_dom_last: "Sidste dag",
    rec_nth_lbl: "Den",
    rec_nth_1: "1.",
    rec_nth_2: "2.",
    rec_nth_3: "3.",
    rec_nth_4: "4.",
    rec_nth_last: "Sidste",
    rec_anniversary_lbl: "Den",
    rec_dd: "Dag",
    rec_mm: "Måned",
    rec_dom_short: ".",
    rec_last_short: "sidste",
    rec_value_lbl: "Hver",
    rec_unit_lbl: "Enhed",
    rec_wd_lbl: "Ugedag",
    rec_at_lbl: "Kl.",
    rec_lead_lbl: "Genåbn tidligt",
    rec_lead_hint: "Genåbner opgaven så længe før den forfalder igen, at den vises som »kommende«. 0 = når den forfalder.",
    rec_todoist_pattern_unsupported: "Undermønstre understøttes ikke, når intervallet er større end 1.",
    history: "Historik",
    history_created: "Oprettet",
    history_completed: "Færdiggjort",
    history_reopened: "Åbnet igen",
    history_reset: "Auto-nulstillet",
    history_changed: "ændret",
    history_empty: "Ingen historik",
    hist_title: "Titel",
    history_disabled: "Deaktiveret",
    ed_show_history: "Historikker",
    hist_by_user: "Bruger",
    ed_show_add_task: "Tilføj opgave",
    assigned_unknown: "Ukendt (%s)",
    recurrence_readonly: "Styret af %s",
    synced_with: "Synkroniseret med %s",
    due_today: "I dag",
    due_tomorrow: "I morgen",
    due_yesterday: "I går",
    due_day_after_tomorrow: "I overmorgen",
    due_day_before_yesterday: "I forgårs",
    due_in_hours: "Om {0} t {1} min",
    due_in_minutes: "Om {0} min",
    due_in_seconds: "Nu",
    due_ago_hours: "{0} t {1} min siden",
    due_ago_minutes: "{0} min siden",
    due_ago_seconds: "Lige nu",
    calendar_minutes_before: "{value} min før",
    calendar_hours_before: "{value} timer før",
    calendar_days_before: "{value} dage før",
    ed_show_section: "Afsnitsfelt",
    ed_section_field_no_sections: "Vises, når listen har afsnit",
    section_label: "Afsnit",
    ed_list_columns: "Opgavekolonner",
    ed_tile_size: "Flisestørrelse",
    ed_tile_size_small: "Lille",
    ed_tile_size_compact: "Kompakt",
    ed_tile_size_medium: "Normal",
    ed_tile_size_large: "Stor",
    due_quick_week: "Om 1 uge",
    due_quick_month: "Om 1 måned",
    due_quick_3months: "Om 3 måneder",
    ed_offered_persons: "Valgbare personer",
    ed_offered_persons_hint: "Kun fremhævede personer kan tildeles i dette kort",
    ed_show_add_details: "Detaljer ved tilføjelse",
    add_with_details: "Tilføj med detaljer",
    add_clear: "Ryd",
    plan_note_placeholder: "Fokus for dagen",
    plan_empty: "Intet planlagt",
    plan_add: "Planlæg en opgave",
    plan_search_placeholder: "Søg opgaver…",
    plan_no_results: "Ingen matchende åbne opgaver",
    plan_carry_over: "Overfør åbne opgaver fra {0} ({1})",
    plan_move_day: "Anden dag…",
    plan_day_msg: "Hvilken dag til ”{0}”?",
    plan_remove: "Fjern fra planen",
    plan_for: "Planlæg til…",
    plan_ok: "Planlæg",
    plan_none: "Ingen dagsplan fundet. Dagsplaner kan oprettes under Indstillinger → Integrationer → Home Tasks.",
    ed_view_lists: "Lister",
    ed_view_day_plan: "Dagsplan",
    ed_plan_days: "Viste dage",
    ed_plan_all_lists: "Alle lister",
    plan_due_hint: "Står i planen på grund af forfaldsdatoen: flyt den, eller ændr datoen.",
    plan_preview_tip: "Gentages: en senere runde af opgaven. Afkryds den første åbne.",
    ed_plan_workdays: "Arbejdsdage",
    new_entry_link: "Opret en ny liste eller dagsplan",
    ed_plan_list_missing: "Listen er ikke tilgængelig",
    picker_list_name: "Home Tasks: Liste",
    picker_plan_name: "Home Tasks: Dagsplan",
    picker_list_desc: "Opgavelister i kolonner, med træk og slip, underopgaver, noter og forfaldsdatoer.",
    picker_plan_desc: "Dagene i en dagsplan: opgaver fra flere lister i den rækkefølge, du løser dem.",
    ed_plan_carry_over: "Ufærdige opgaver fra den sidst planlagte dag",
    ed_plan_carry_off: "Lad dem være",
    ed_plan_carry_suggest: "Tilbyd at overføre dem",
    ed_plan_carry_auto: "Overfør dem automatisk",
    ed_plan_include_due: "Vis opgaver på den dag, de forfalder",
    ed_plan_show_occurrences: "Vis tilbagevendende opgaver på dagene for de næste gange",
    ed_plan_show_occurrences_hint: "Kræver, at opgaver vises på deres forfaldsdag. Kun den første åbne række kan krydses af; de senere er forhåndsvisninger og kan fjernes fra deres dag."
  },
  no: {
    ed_default_priority: "Standardprioritet",
    ed_default_tags: "Standardtagger",
    ed_default_section: "Standardseksjon",
    ed_default_none: "– Ingen –",
    ed_group_card: "Kort",
    ed_person_off: "Av",
    ed_person_name: "Navn",
    ed_person_both: "Bilde og navn",
    ed_group_header: "Topptekst",
    ed_group_tasks: "Oppgaver",
    ed_show_person_avatar: "Profilbilde",
    voice_failed: "Taleinndata mislyktes",
    confirm_delete_section: "Slette denne seksjonen? Oppgaver i den blir usorterte.",
    done_section_header: "Ferdig",
    duplicate_task: "Dupliser",
    move_task: "Flytt",
    move_task_msg: "Flytt ”{0}” til:",
    ed_show_move: "Flytt-knapp",
    ed_add_section: "+ Legg til seksjon",
    ed_ai_image_entity: "AI-entitet for bildegenerering",
    ed_ai_image_entity_placeholder: "f.eks. ai_task.openai",
    ed_ai_prompt_prefix: "Ledetekst-prefiks (valgfritt)",
    ed_ai_prompt_prefix_placeholder: "f.eks. Minimalistisk ikon av",
    ed_auto_image: "Generer bilde automatisk",
    ed_delete_section: "Slett seksjon",
    ed_external_lists: "Ekstern",
    ed_loading: "Laster…",
    ed_move_down: "Flytt ned",
    ed_move_up: "Flytt opp",
    ed_sec_sections: "Seksjoner",
    ed_section_icon: "Ikon",
    ed_section_name: "Navn",
    ed_section_name_prompt: "Seksjonsnavn:",
    ed_sections_empty: "Ingen seksjoner ennå — oppgaver vises flatt.",
    ed_sections_select_list_hint: "Velg en liste først for å administrere seksjonene.",
    ed_show_filters: "Statusfilter",
    ed_show_images: "Bilder",
    ed_show_person_chips: "Personfilter",
    ed_show_tag_chips: "Taggfilter",
    ed_show_tile_title: "Tittel i fliser",
    ed_show_voice: "Taleinndata",
    ed_task_search: "Oppgavesøk",
    ed_tile_help: "Flisevisning:\n• Klikk = fullfør\n• Hold = rediger\n• Dra = endre rekkefølge",
    ed_view_mode: "Visningsmodus",
    ed_view_mode_list: "Liste",
    ed_view_mode_tiles: "Fliser",
    voice_input: "Taleinndata",
    voice_stop: "Stopp opptak",
    img_label: "Bilde",
    img_generate: "Generer",
    img_regenerate: "Generer på nytt",
    img_generating: "Genererer…",
    img_from_media: "Fra mediebibliotek",
    img_remove: "Fjern bilde",
    img_generate_failed: "Bildegenerering mislyktes: ",
    img_save_failed: "Kunne ikke lagre bilde: ",
    mb_title: "Mediebibliotek",
    mb_loading: "Laster…",
    mb_root: "Medier",
    mb_back: "Tilbake",
    mb_empty: "Ingen filer",
    mb_error: "Feil: ",
    my_tasks: "Mine oppgaver",
    add_placeholder: "Legg til ny oppgave...",
    add_failed: "Kunne ikke legge til oppgaven",
    draft_details_failed: "Oppgaven er lagt til, men noen detaljer kunne ikke lagres",
    duplicate_failed: "Oppgaven kunne ikke dupliseres",
    dialog_cancel: "Avbryt",
    dialog_add: "Legg til",
    filter_all: "Alle",
    filter_open: "Åpne",
    filter_done: "Ferdige",
    filter_due_soon: "Snart",
    filter_overdue: "Forfalte",
    ed_show_due_soon_filter: "Snart-filter",
    ed_show_overdue_filter: "Forfalte-filter",
    ed_due_soon_days: "Dager fremover",
    ed_hide_overdue: "Skjul forfalte",
    progress: "{0} av {1} ferdige",
    empty: "Ingen oppgaver",
    drag_handle: "Dra for å endre rekkeflølge",
    due_date: "Frist",
    notes: "Notater",
    notes_placeholder: "Legg til notater her",
    notes_edit_hint: "Klikk for å redigere",
    sub_items: "Deloppgaver",
    add_sub_item: "+ Legg til deloppgave",
    recurrence: "Gjentakelse",
    recurrence_enabled: "Aktivert",
    recurrence_every: "Hver",
    rec_minutes: "Minutter",
    rec_hours: "Timer",
    rec_days: "Dager",
    rec_weeks: "Uker",
    rec_months: "Måneder",
    rec_years: "År",
    rec_short_h: "t",
    rec_short_d: "d",
    rec_short_w: "u",
    rec_short_m: "md",
    rec_short_y: "år",
    priority: "Prioritet",
    pri_high: "Høy",
    pri_medium: "Middels",
    pri_low: "Lav",
    pri_urgent: "Haster",
    pri_critical: "Kritisk",
    ed_five_priorities: "Fem prioritetsnivåer (legger til haster og kritisk)",
    ed_show_priority: "Prioriteter",
    rec_hourly: "Hver time",
    rec_daily: "Daglig",
    rec_weekly: "Ukentlig",
    rec_monthly: "Månedlig",
    rec_yearly: "Årlig",
    rec_type_interval: "Hver …",
    rec_type_weekdays: "På hverdager",
    rec_wd_0: "Man",
    rec_wd_1: "Tir",
    rec_wd_2: "Ons",
    rec_wd_3: "Tor",
    rec_wd_4: "Fre",
    rec_wd_5: "Lør",
    rec_wd_6: "Søn",
    assigned_to: "Tildelte personer",
    nobody: "– Ingen –",
    delete_task: "Slett oppgave",
    delete_completed: "Slett ferdige oppgaver",
    delete_completed_ok: "Slett",
    confirm_delete_completed: "Slette alle {0} ferdige oppgaver?",
    confirm_delete_completed_recurring: "Slette alle {0} ferdige oppgaver? Ferdige gjentakende oppgaver blir liggende og åpnes igjen ved neste forekomst.",
    delete_completed_failed: "Kunne ikke slette ferdige oppgaver",
    delete_sub: "Slett",
    ed_default_filter: "Standardfilter",
    ed_list: "Liste",
    ed_title: "Tittel (valgfritt)",
    ed_title_placeholder: "Standard: listenavn",
    ed_display: "Visning",
    ed_show_title: "Tittel",
    ed_show_progress: "Fremgang",
    ed_show_due_date: "Frister",
    ed_show_notes: "Notater",
    ed_show_recurrence: "Gjentakelser",
    ed_show_sub_items: "Deloppgaver",
    ed_show_person: "Personer",
    ed_auto_delete: "Slett ferdige umiddelbart",
    ed_compact: "Kompakt",
    ed_hide_empty_sections: "Skjul tomme seksjoner",
    ed_hide_empty_sections_hint: "Kun listevisning: skjuler seksjonsoverskrifter som for øyeblikket ikke har noen synlige oppgaver. Aktive filtre som «Åpne» eller «Ferdige» avgjør hva som regnes som synlig.",
    ed_show_tags: "Tagger",
    ed_confirm_complete: "Bekreft før fullføring",
    ed_tap_to_complete: "Trykk på raden for å fullføre",
    ed_show_add_due: "Forfallsdato ved tillegg",
    ed_max_height: "Maks. høyde (px, 0 = ubegrenset)",
    ed_badge_priority: "Prioritetschips",
    ed_badge_progress: "Fremdriftschips",
    ed_badge_due: "Forfallschips",
    ed_badge_recurrence: "Gjentakelseschips",
    ed_badge_person: "Person",
    ed_badge_tags: "Taggchips",
    ed_badge_reminders: "Påminnelseschips",
    ed_sec_defaults: "Standarder",
    ed_sec_images: "Bilder",
    ed_share_images: "Del bilder med andre lister",
    ed_share_images_hint: "Av holder listens bilder for seg selv — samme oppgavetittel i en annen liste får sitt eget bilde.",
    ed_queue_empty: "Ingenting venter på et bilde.",
    ed_queue_pending: "Venter på et bilde: {0}",
    ed_queue_cancel: "Avbryt",
    ed_ai_image_hint: "Gjelder hele kortet, ikke bare denne kolonnen.",
    ed_queue_running: "genereres…",
    ed_queue_title: "Genereringskø",
    ed_default_assignee: "Standardpersoner",
    ed_defaults_saved: "Lagret",
    ed_defaults_load_failed: "Kunne ikke laste standardverdiene",
    ed_defaults_save_failed: "Kunne ikke lagre",
    confirm_complete_msg: "Merke «{0}» som fullført?",
    confirm_complete_ok: "Fullfør",
    ed_hint: "Nye lister kan opprettes under Innstillinger → Integrasjoner → Home Tasks.",
    tags: "Tagger",
    add_tag: "+ Legg til tagg",
    tag_placeholder: "Ny tagg...",
    remove_tag: "Fjern",
    tag_suggestions_label: "Eksisterende tagger",
    tag_no_matches: "Ingen samsvarende tagger",
    new_sub_item: "Ny deloppgave",
    remove_reminder: "Fjern påminnelse",
    sort_label: "Sorter",
    sort_manual: "Manuell",
    sort_due: "Frist",
    sort_priority: "Prioritet",
    sort_title: "Tittel (A–Z)",
    sort_person: "Tildelt",
    ed_show_sort: "Sortering",
    ed_default_sort: "Standardsortering",
    ed_tag_catalog: "Faste tagger",
    ed_tag_catalog_hint: "Foreslås alltid når du tagger i denne listen — andre tagger kan legges til på oppgaven.",
    ed_default_lead_hint: "Overtas av en oppgave når gjentakelsen slås på",
    ed_reopen_on_complete: "Gjenåpne gjentakende oppgaver med en gang",
    ed_reopen_on_complete_hint: "En avkrysset gjentakende oppgave kommer straks tilbake, med frist ved neste gang",
    tag_did_you_mean: "Mente du {0}?",
    ed_overdue_first: "Forfalte oppgaver først",
    ed_todo_sort: "Rekkefølge i Home Assistants gjøremålsliste",
    ed_todo_sort_hint: "For listens gjøremålsentitet (gjøremålssiden, telefonen, Assist). Elementer kan bare flyttes i manuell rekkefølge",
    reminder: "Påminnelser",
    rem_add: "+ Legg til påminnelse",
    rem_none: "Ingen påminnelse",
    rem_at_due: "Ved fristen",
    rem_5m: "5 min. før",
    rem_15m: "15 min. før",
    rem_30m: "30 min. før",
    rem_1h: "1 time før",
    rem_2h: "2 timer før",
    rem_1d: "1 dag før",
    rem_2d: "2 dager før",
    ed_show_reminders: "Påminnelser",
    ed_add_column: "Legg til kolonne",
    ed_move_left: "Flytt til venstre",
    ed_move_right: "Flytt til høyre",
    ed_duplicate: "Dupliser kolonne",
    ed_delete_column: "Slett kolonne",
    ed_code_editor: "Kodeeditor",
    ed_visual_editor: "Visuell editor",
    ed_icon: "Ikon (valgfritt)",
    ed_card_title: "Korttittel (valgfritt)",
    ed_card_title_placeholder: "Tittel over kolonner",
    ed_sec_view: "Visning",
    ed_sec_display: "Konfigurasjon",
    ed_sec_filters: "Filtre",
    ed_preset_assignees: "Begrens til personer",
    ed_preset_unassigned: "Ikke tildelt",
    ed_preset_current_user: "Gjeldende bruker",
    ed_sec_visibility: "Synlighet",
    ed_visibility_hint: "Kolonnen vises når ALLE betingelsene nedenfor er oppfylt. Uten betingelser vises den alltid. Når dashbordet redigeres, vises skjulte kolonner nedtonet.",
    ed_preset_labels: "Begrens til tagger",
    ed_ms_add: "Legg til…",
    due_time_lbl: "Tid",
    due_date_lbl: "Dato",
    rec_mode_lbl: "Modus",
    rec_time: "Klokkeslett",
    rec_end: "Slutt",
    rec_end_never: "Aldri",
    rec_end_date: "Til",
    rec_end_count: "X ganger",
    rec_end_date_lbl: "Til",
    rec_max_count_lbl: "Antall",
    rec_remaining: "{0} igjen",
    rec_start_date_lbl: "Fra",
    rec_pattern_dom: "Dag i måneden",
    rec_pattern_nth: "Nte ukedag",
    rec_pattern_none: "Fra fullføring",
    rec_pattern_due: "Fra forfallsdato",
    rec_dom_lbl: "Dag",
    rec_dom_last: "Siste dag",
    rec_nth_lbl: "Den",
    rec_nth_1: "1.",
    rec_nth_2: "2.",
    rec_nth_3: "3.",
    rec_nth_4: "4.",
    rec_nth_last: "Siste",
    rec_anniversary_lbl: "Den",
    rec_dd: "Dag",
    rec_mm: "Måned",
    rec_dom_short: ".",
    rec_last_short: "siste",
    rec_value_lbl: "Hver",
    rec_unit_lbl: "Enhet",
    rec_wd_lbl: "Ukedag",
    rec_at_lbl: "Kl.",
    rec_lead_lbl: "Åpne igjen tidlig",
    rec_lead_hint: "Åpner oppgaven på nytt så lenge før den forfaller igjen, slik at den vises som «kommende». 0 = når den forfaller.",
    rec_todoist_pattern_unsupported: "Undermønstre støttes ikke når intervallet er større enn 1.",
    history: "Historikk",
    history_created: "Opprettet",
    history_completed: "Fullført",
    history_reopened: "Åpnet igjen",
    history_reset: "Auto-tilbakestilt",
    history_changed: "endret",
    history_empty: "Ingen historikk",
    hist_title: "Tittel",
    history_disabled: "Deaktivert",
    ed_show_history: "Historikker",
    hist_by_user: "Bruker",
    ed_show_add_task: "Legg til oppgave",
    assigned_unknown: "Ukjent (%s)",
    recurrence_readonly: "Administrert av %s",
    synced_with: "Synkronisert med %s",
    due_today: "I dag",
    due_tomorrow: "I morgen",
    due_yesterday: "I går",
    due_day_after_tomorrow: "I overmorgen",
    due_day_before_yesterday: "I forgårs",
    due_in_hours: "Om {0} t {1} min",
    due_in_minutes: "Om {0} min",
    due_in_seconds: "Nå",
    due_ago_hours: "{0} t {1} min siden",
    due_ago_minutes: "{0} min siden",
    due_ago_seconds: "Akkurat nå",
    calendar_minutes_before: "{value} min før",
    calendar_hours_before: "{value} timer før",
    calendar_days_before: "{value} dager før",
    ed_show_section: "Seksjonsfelt",
    ed_section_field_no_sections: "Vises når listen har seksjoner",
    section_label: "Seksjon",
    ed_list_columns: "Oppgavekolonner",
    ed_tile_size: "Flisestørrelse",
    ed_tile_size_small: "Liten",
    ed_tile_size_compact: "Kompakt",
    ed_tile_size_medium: "Normal",
    ed_tile_size_large: "Stor",
    due_quick_week: "Om 1 uke",
    due_quick_month: "Om 1 måned",
    due_quick_3months: "Om 3 måneder",
    ed_offered_persons: "Valgbare personer",
    ed_offered_persons_hint: "Bare uthevede personer kan tildeles i dette kortet",
    ed_show_add_details: "Detaljer ved tillegg",
    add_with_details: "Legg til med detaljer",
    add_clear: "Tøm",
    plan_note_placeholder: "Fokus for dagen",
    plan_empty: "Ingenting planlagt",
    plan_add: "Planlegg en oppgave",
    plan_search_placeholder: "Søk i oppgaver…",
    plan_no_results: "Ingen samsvarende åpne oppgaver",
    plan_carry_over: "Overfør åpne oppgaver fra {0} ({1})",
    plan_move_day: "Annen dag…",
    plan_day_msg: "Hvilken dag for «{0}»?",
    plan_remove: "Fjern fra planen",
    plan_for: "Planlegg for…",
    plan_ok: "Planlegg",
    plan_none: "Fant ingen dagsplan. Dagsplaner kan opprettes under Innstillinger → Integrasjoner → Home Tasks.",
    ed_view_lists: "Lister",
    ed_view_day_plan: "Dagsplan",
    ed_plan_days: "Viste dager",
    ed_plan_all_lists: "Alle lister",
    plan_due_hint: "Står i planen på grunn av forfallsdatoen: flytt den, eller endre datoen.",
    plan_preview_tip: "Gjentas: en senere runde av oppgaven. Kryss av den første åpne.",
    ed_plan_workdays: "Arbeidsdager",
    new_entry_link: "Opprett en ny liste eller dagsplan",
    ed_plan_list_missing: "Listen er ikke tilgjengelig",
    picker_list_name: "Home Tasks: Liste",
    picker_plan_name: "Home Tasks: Dagsplan",
    picker_list_desc: "Oppgavelister i kolonner, med dra og slipp, underoppgaver, notater og forfallsdatoer.",
    picker_plan_desc: "Dagene i en dagsplan: oppgaver fra flere lister i den rekkefølgen du gjør dem.",
    ed_plan_carry_over: "Uferdige oppgaver fra den sist planlagte dagen",
    ed_plan_carry_off: "La dem stå",
    ed_plan_carry_suggest: "Tilby å flytte dem over",
    ed_plan_carry_auto: "Flytt dem over automatisk",
    ed_plan_include_due: "Vis oppgaver på dagen de forfaller",
    ed_plan_show_occurrences: "Vis gjentakende oppgaver på dagene for de neste gangene",
    ed_plan_show_occurrences_hint: "Krever at oppgaver vises på forfallsdagen. Bare den første åpne raden kan krysses av; de senere er forhåndsvisninger og kan tas bort fra dagen sin."
  },
  fi: {
    ed_default_priority: "Oletusprioriteetti",
    ed_default_tags: "Oletustunnisteet",
    ed_default_section: "Oletusosio",
    ed_default_none: "– Ei mitään –",
    ed_group_card: "Kortti",
    ed_person_off: "Pois",
    ed_person_name: "Nimi",
    ed_person_both: "Kuva ja nimi",
    ed_group_header: "Yläosa",
    ed_group_tasks: "Tehtävät",
    ed_show_person_avatar: "Profiilikuva",
    voice_failed: "Puhesyöttö epäonnistui",
    confirm_delete_section: "Poistetaanko tämä osio? Sen tehtävät muuttuvat lajittelemattomiksi.",
    done_section_header: "Valmis",
    duplicate_task: "Monista",
    move_task: "Siirrä",
    move_task_msg: "Siirrä ”{0}” kohteeseen:",
    ed_show_move: "Siirrä-painike",
    ed_add_section: "+ Lisää osio",
    ed_ai_image_entity: "Tekoälyentiteetti kuvien luontiin",
    ed_ai_image_entity_placeholder: "esim. ai_task.openai",
    ed_ai_prompt_prefix: "Kehotteen etuliite (valinnainen)",
    ed_ai_prompt_prefix_placeholder: "esim. Minimalistinen kuvake",
    ed_auto_image: "Luo kuva automaattisesti",
    ed_delete_section: "Poista osio",
    ed_external_lists: "Ulkoinen",
    ed_loading: "Ladataan…",
    ed_move_down: "Siirrä alas",
    ed_move_up: "Siirrä ylös",
    ed_sec_sections: "Osiot",
    ed_section_icon: "Kuvake",
    ed_section_name: "Nimi",
    ed_section_name_prompt: "Osion nimi:",
    ed_sections_empty: "Ei vielä osioita — tehtävät näytetään listana.",
    ed_sections_select_list_hint: "Valitse ensin lista hallitaksesi sen osioita.",
    ed_show_filters: "Tilasuodatin",
    ed_show_images: "Kuvat",
    ed_show_person_chips: "Henkilösuodatin",
    ed_show_tag_chips: "Tunnistesuodatin",
    ed_show_tile_title: "Otsikko ruuduissa",
    ed_show_voice: "Puhesyöttö",
    ed_task_search: "Tehtävähaku",
    ed_tile_help: "Ruutunäkymä:\n• Napsautus = valmis\n• Pidä = muokkaa\n• Vedä = järjestä uudelleen",
    ed_view_mode: "Näkymätila",
    ed_view_mode_list: "Lista",
    ed_view_mode_tiles: "Ruudut",
    voice_input: "Puhesyöttö",
    voice_stop: "Lopeta nauhoitus",
    img_label: "Kuva",
    img_generate: "Luo",
    img_regenerate: "Luo uudelleen",
    img_generating: "Luodaan…",
    img_from_media: "Mediakirjastosta",
    img_remove: "Poista kuva",
    img_generate_failed: "Kuvan luonti epäonnistui: ",
    img_save_failed: "Kuvan tallennus epäonnistui: ",
    mb_title: "Mediakirjasto",
    mb_loading: "Ladataan…",
    mb_root: "Media",
    mb_back: "Takaisin",
    mb_empty: "Ei tiedostoja",
    mb_error: "Virhe: ",
    my_tasks: "Omat tehtävät",
    add_placeholder: "Lisää uusi tehtävä...",
    add_failed: "Tehtävän lisääminen epäonnistui",
    draft_details_failed: "Tehtävä lisättiin, mutta joitakin tietoja ei voitu tallentaa",
    duplicate_failed: "Tehtävän monistaminen epäonnistui",
    dialog_cancel: "Peruuta",
    dialog_add: "Lisää",
    filter_all: "Kaikki",
    filter_open: "Avoimet",
    filter_done: "Valmiit",
    filter_due_soon: "Pian",
    filter_overdue: "Myöhässä",
    ed_show_due_soon_filter: "Pian-suodatin",
    ed_show_overdue_filter: "Myöhässä-suodatin",
    ed_due_soon_days: "Päiviä eteenpäin",
    ed_hide_overdue: "Piilota myöhässä olevat",
    progress: "{0} / {1} valmis",
    empty: "Ei tehtäviä",
    drag_handle: "Vetää järjestääksesi",
    due_date: "Eräpäivä",
    notes: "Muistiinpanot",
    notes_placeholder: "Lisää muistiinpanoja tähän",
    notes_edit_hint: "Muokkaa napsauttamalla",
    sub_items: "Alitehtävät",
    add_sub_item: "+ Lisää alitehtävä",
    recurrence: "Toistuvuus",
    recurrence_enabled: "Käytössä",
    recurrence_every: "Joka",
    rec_minutes: "Minuutit",
    rec_hours: "Tunnit",
    rec_days: "Päivät",
    rec_weeks: "Viikot",
    rec_months: "Kuukaudet",
    rec_years: "Vuodet",
    rec_short_h: "t",
    rec_short_d: "p",
    rec_short_w: "v",
    rec_short_m: "kk",
    rec_short_y: "v",
    priority: "Prioriteetti",
    pri_high: "Korkea",
    pri_medium: "Keskitaso",
    pri_low: "Matala",
    pri_urgent: "Kiireellinen",
    pri_critical: "Kriittinen",
    ed_five_priorities: "Viisi prioriteettitasoa (lisää kiireellisen ja kriittisen)",
    ed_show_priority: "Prioriteetit",
    rec_hourly: "Tunneittain",
    rec_daily: "Päivittäin",
    rec_weekly: "Viikoittain",
    rec_monthly: "Kuukausittain",
    rec_yearly: "Vuosittain",
    rec_type_interval: "Joka …",
    rec_type_weekdays: "Arkipäivinä",
    rec_wd_0: "Ma",
    rec_wd_1: "Ti",
    rec_wd_2: "Ke",
    rec_wd_3: "To",
    rec_wd_4: "Pe",
    rec_wd_5: "La",
    rec_wd_6: "Su",
    assigned_to: "Määritetyt henkilöt",
    nobody: "– Ei ketään –",
    delete_task: "Poista tehtävä",
    delete_completed: "Poista valmiit tehtävät",
    delete_completed_ok: "Poista",
    confirm_delete_completed: "Poistetaanko kaikki {0} valmista tehtävää?",
    confirm_delete_completed_recurring: "Poistetaanko kaikki {0} valmista tehtävää? Valmiit toistuvat tehtävät jäävät ja avautuvat uudelleen seuraavalla kerralla.",
    delete_completed_failed: "Valmiiden tehtävien poistaminen epäonnistui",
    delete_sub: "Poista",
    ed_default_filter: "Oletussuodatin",
    ed_list: "Lista",
    ed_title: "Otsikko (valinnainen)",
    ed_title_placeholder: "Oletus: listan nimi",
    ed_display: "Näyttö",
    ed_show_title: "Otsikko",
    ed_show_progress: "Edistyminen",
    ed_show_due_date: "Eräpäivät",
    ed_show_notes: "Muistiinpanot",
    ed_show_recurrence: "Toistot",
    ed_show_sub_items: "Alitehtävät",
    ed_show_person: "Henkilöt",
    ed_auto_delete: "Poista valmiit välittömästi",
    ed_compact: "Kompakti",
    ed_hide_empty_sections: "Piilota tyhjät osiot",
    ed_hide_empty_sections_hint: "Vain listanäkymä: piilottaa osioiden otsikot, joissa ei tällä hetkellä ole näkyviä tehtäviä. Aktiiviset suodattimet, kuten ”Avoimet” tai ”Valmiit”, määräävät, mikä lasketaan näkyväksi.",
    ed_show_tags: "Tunnisteet",
    ed_confirm_complete: "Vahvista ennen valmiiksi merkitsemistä",
    ed_tap_to_complete: "Merkitse valmiiksi napauttamalla riviä",
    ed_show_add_due: "Eräpäivä lisättäessä",
    ed_max_height: "Enimmäiskorkeus (px, 0 = rajaton)",
    ed_badge_priority: "Prioriteettimerkit",
    ed_badge_progress: "Edistymismerkit",
    ed_badge_due: "Eräpäivämerkit",
    ed_badge_recurrence: "Toistomerkit",
    ed_badge_person: "Henkilö",
    ed_badge_tags: "Tunnistemerkit",
    ed_badge_reminders: "Muistutusmerkit",
    ed_sec_defaults: "Oletukset",
    ed_sec_images: "Kuvat",
    ed_share_images: "Jaa kuvat muiden listojen kanssa",
    ed_share_images_hint: "Pois pitää tämän listan kuvat omanaan — sama tehtävän nimi toisessa listassa saa oman kuvansa.",
    ed_queue_empty: "Mikään ei odota kuvaa.",
    ed_queue_pending: "Odottaa kuvaa: {0}",
    ed_queue_cancel: "Peruuta",
    ed_ai_image_hint: "Koskee koko korttia, ei vain tätä saraketta.",
    ed_queue_running: "luodaan…",
    ed_queue_title: "Luontijono",
    ed_default_assignee: "Oletushenkilöt",
    ed_defaults_saved: "Tallennettu",
    ed_defaults_load_failed: "Oletuksia ei voitu ladata",
    ed_defaults_save_failed: "Tallennus epäonnistui",
    confirm_complete_msg: "Merkitäänkö ”{0}” valmiiksi?",
    confirm_complete_ok: "Merkitse valmiiksi",
    ed_hint: "Uusia listoja voi luoda kohdassa Asetukset → Integraatiot → Home Tasks.",
    tags: "Tunnisteet",
    add_tag: "+ Lisää tunniste",
    tag_placeholder: "Uusi tunniste...",
    remove_tag: "Poista",
    tag_suggestions_label: "Olemassa olevat tunnisteet",
    tag_no_matches: "Ei vastaavia tunnisteita",
    new_sub_item: "Uusi alitehtävä",
    remove_reminder: "Poista muistutus",
    sort_label: "Lajittele",
    sort_manual: "Manuaalinen",
    sort_due: "Eräpäivä",
    sort_priority: "Prioriteetti",
    sort_title: "Otsikko (A–Ö)",
    sort_person: "Määritetty",
    ed_show_sort: "Lajittelu",
    ed_default_sort: "Oletuslajittelu",
    ed_tag_catalog: "Kiinteät tagit",
    ed_tag_catalog_hint: "Ehdotetaan aina tagattaessa tässä listassa — muita tageja voi lisätä tehtävässä.",
    ed_default_lead_hint: "Tehtävä ottaa sen käyttöön, kun sen toisto kytketään päälle",
    ed_reopen_on_complete: "Avaa toistuvat tehtävät heti uudelleen",
    ed_reopen_on_complete_hint: "Kuitattu toistuva tehtävä palaa heti, eräpäivänä seuraava kerta",
    tag_did_you_mean: "Tarkoititko {0}?",
    ed_overdue_first: "Myöhässä olevat ensin",
    ed_todo_sort: "Järjestys Home Assistantin tehtävälistassa",
    ed_todo_sort_hint: "Listan tehtäväentiteetille (tehtäväsivu, puhelin, Assist). Kohteita voi siirtää vain manuaalisessa järjestyksessä",
    reminder: "Muistutukset",
    rem_add: "+ Lisää muistutus",
    rem_none: "Ei muistutusta",
    rem_at_due: "Eräajalla",
    rem_5m: "5 min. ennen",
    rem_15m: "15 min. ennen",
    rem_30m: "30 min. ennen",
    rem_1h: "1 tunti ennen",
    rem_2h: "2 tuntia ennen",
    rem_1d: "1 päivä ennen",
    rem_2d: "2 päivää ennen",
    ed_show_reminders: "Muistutukset",
    ed_add_column: "Lisää sarake",
    ed_move_left: "Siirrä vasemmalle",
    ed_move_right: "Siirrä oikealle",
    ed_duplicate: "Kopioi sarake",
    ed_delete_column: "Poista sarake",
    ed_code_editor: "Koodieditori",
    ed_visual_editor: "Visuaalinen editori",
    ed_icon: "Kuvake (valinnainen)",
    ed_card_title: "Kortin otsikko (valinnainen)",
    ed_card_title_placeholder: "Otsikko sarakkeiden yläpuolella",
    ed_sec_view: "Näyttö",
    ed_sec_display: "Konfiguraatio",
    ed_sec_filters: "Suodattimet",
    ed_preset_assignees: "Rajaa henkilöihin",
    ed_preset_unassigned: "Ei vastuuhenkilöä",
    ed_preset_current_user: "Nykyinen käyttäjä",
    ed_sec_visibility: "Näkyvyys",
    ed_visibility_hint: "Sarake näytetään, kun KAIKKI alla olevat ehdot täyttyvät. Ilman ehtoja se näkyy aina. Kojelautaa muokattaessa piilotetut sarakkeet näytetään himmennettyinä.",
    ed_preset_labels: "Rajaa tunnisteisiin",
    ed_ms_add: "Lisää…",
    due_time_lbl: "Aika",
    due_date_lbl: "Päivämäärä",
    rec_mode_lbl: "Tila",
    rec_time: "Aika",
    rec_end: "Loppu",
    rec_end_never: "Ei koskaan",
    rec_end_date: "Asti",
    rec_end_count: "X kertaa",
    rec_end_date_lbl: "Asti",
    rec_max_count_lbl: "Määrä",
    rec_remaining: "{0} jäljellä",
    rec_start_date_lbl: "Alkaen",
    rec_pattern_dom: "Kuukauden päivä",
    rec_pattern_nth: "N. viikonpäivä",
    rec_pattern_none: "Valmistumisesta",
    rec_pattern_due: "Eräpäivästä",
    rec_dom_lbl: "Päivä",
    rec_dom_last: "Viimeinen päivä",
    rec_nth_lbl: "Numero",
    rec_nth_1: "1.",
    rec_nth_2: "2.",
    rec_nth_3: "3.",
    rec_nth_4: "4.",
    rec_nth_last: "Viimeinen",
    rec_anniversary_lbl: "Pvm",
    rec_dd: "Päivä",
    rec_mm: "Kuukausi",
    rec_dom_short: ".",
    rec_last_short: "viimeinen",
    rec_value_lbl: "Joka",
    rec_unit_lbl: "Yksikkö",
    rec_wd_lbl: "Viikonpäivä",
    rec_at_lbl: "Klo",
    rec_lead_lbl: "Avaa uudelleen aikaisemmin",
    rec_lead_hint: "Avaa tehtävän uudelleen näin kauan ennen sen uutta määräaikaa, jolloin se näkyy tulevana. 0 = kun se erääntyy.",
    rec_todoist_pattern_unsupported: "Alikaavat eivät ole tuettuja, kun aikaväli on suurempi kuin 1.",
    history: "Historia",
    history_created: "Luotu",
    history_completed: "Valmis",
    history_reopened: "Avattu uudelleen",
    history_reset: "Automaattinen palautus",
    history_changed: "muutettu",
    history_empty: "Ei historiaa",
    hist_title: "Otsikko",
    history_disabled: "Käytössä poistettu",
    ed_show_history: "Historiat",
    hist_by_user: "Käyttäjä",
    ed_show_add_task: "Lisää tehtävä",
    assigned_unknown: "Tuntematon (%s)",
    recurrence_readonly: "Hallinnoi %s",
    synced_with: "Synkronoitu %s kanssa",
    due_today: "Tänään",
    due_tomorrow: "Huomenna",
    due_yesterday: "Eilen",
    due_day_after_tomorrow: "Ylihuomenna",
    due_day_before_yesterday: "Toissapäivänä",
    due_in_hours: "{0} t {1} min päästä",
    due_in_minutes: "{0} min päästä",
    due_in_seconds: "Nyt",
    due_ago_hours: "{0} t {1} min sitten",
    due_ago_minutes: "{0} min sitten",
    due_ago_seconds: "Juuri nyt",
    calendar_minutes_before: "{value} min ennen",
    calendar_hours_before: "{value} h ennen",
    calendar_days_before: "{value} pv ennen",
    ed_show_section: "Osiokenttä",
    ed_section_field_no_sections: "Näkyy, kun listalla on osioita",
    section_label: "Osio",
    ed_list_columns: "Tehtäväsarakkeet",
    ed_tile_size: "Ruutujen koko",
    ed_tile_size_small: "Pieni",
    ed_tile_size_compact: "Kompakti",
    ed_tile_size_medium: "Normaali",
    ed_tile_size_large: "Suuri",
    due_quick_week: "1 viikon päästä",
    due_quick_month: "1 kuukauden päästä",
    due_quick_3months: "3 kuukauden päästä",
    ed_offered_persons: "Valittavat henkilöt",
    ed_offered_persons_hint: "Tässä kortissa voi määrittää vain korostettuja henkilöitä",
    ed_show_add_details: "Tiedot lisättäessä",
    add_with_details: "Lisää tietojen kanssa",
    add_clear: "Tyhjennä",
    plan_note_placeholder: "Päivän painopiste",
    plan_empty: "Ei mitään suunniteltu",
    plan_add: "Suunnittele tehtävä",
    plan_search_placeholder: "Hae tehtäviä…",
    plan_no_results: "Ei vastaavia avoimia tehtäviä",
    plan_carry_over: "Siirrä avoimet tehtävät päivältä {0} ({1})",
    plan_move_day: "Toinen päivä…",
    plan_day_msg: "Mille päivälle ”{0}”?",
    plan_remove: "Poista suunnitelmasta",
    plan_for: "Suunnittele päivälle…",
    plan_ok: "Suunnittele",
    plan_none: "Päiväsuunnitelmaa ei löytynyt. Päiväsuunnitelmia voi luoda kohdassa Asetukset → Integraatiot → Home Tasks.",
    ed_view_lists: "Listat",
    ed_view_day_plan: "Päiväsuunnitelma",
    ed_plan_days: "Näytettävät päivät",
    ed_plan_all_lists: "Kaikki listat",
    plan_due_hint: "On suunnitelmassa eräpäivänsä vuoksi: siirrä tehtävä tai muuta päivämäärää.",
    plan_preview_tip: "Toistuu: tehtävän myöhempi kierros. Merkitse ensimmäinen avoin tehdyksi.",
    ed_plan_workdays: "Työpäivät",
    new_entry_link: "Luo uusi lista tai päiväsuunnitelma",
    ed_plan_list_missing: "Lista ei ole käytettävissä",
    picker_list_name: "Home Tasks: Lista",
    picker_plan_name: "Home Tasks: Päiväsuunnitelma",
    picker_list_desc: "Tehtävälistat sarakkeina: vedä ja pudota, alitehtävät, muistiinpanot ja eräpäivät.",
    picker_plan_desc: "Päiväsuunnitelman päivät: tehtävät useista listoista siinä järjestyksessä, jossa teet ne.",
    ed_plan_carry_over: "Viimeisen suunnitellun päivän keskeneräiset tehtävät",
    ed_plan_carry_off: "Jätä ne",
    ed_plan_carry_suggest: "Tarjoa siirtoa",
    ed_plan_carry_auto: "Siirrä automaattisesti",
    ed_plan_include_due: "Näytä tehtävät eräpäivänään",
    ed_plan_show_occurrences: "Näytä toistuvat tehtävät tulevien kertojen päivinä",
    ed_plan_show_occurrences_hint: "Edellyttää, että tehtävät näytetään eräpäivänään. Vain ensimmäisen avoimen rivin voi kuitata; myöhemmät ovat esikatseluja ja ne voi poistaa päivältään."
  },
  hu: {
    ed_default_priority: "Alapértelmezett prioritás",
    ed_default_tags: "Alapértelmezett címkék",
    ed_default_section: "Alapértelmezett szakasz",
    ed_default_none: "– Nincs –",
    ed_group_card: "Kártya",
    ed_person_off: "Ki",
    ed_person_name: "Név",
    ed_person_both: "Kép és név",
    ed_group_header: "Fejléc",
    ed_group_tasks: "Feladatok",
    ed_show_person_avatar: "Profilkép",
    voice_failed: "A hangbevitel sikertelen",
    confirm_delete_section: "Törli ezt a szakaszt? A benne lévő feladatok rendezetlenné válnak.",
    done_section_header: "Kész",
    duplicate_task: "Másolat",
    move_task: "Áthelyezés",
    move_task_msg: "„{0}” áthelyezése ide:",
    ed_show_move: "Áthelyezés gomb",
    ed_add_section: "+ Szakasz hozzáadása",
    ed_ai_image_entity: "MI-entitás képgeneráláshoz",
    ed_ai_image_entity_placeholder: "pl. ai_task.openai",
    ed_ai_prompt_prefix: "Prompt előtag (opcionális)",
    ed_ai_prompt_prefix_placeholder: "pl. Minimalista ikon",
    ed_auto_image: "Kép automatikus generálása",
    ed_delete_section: "Szakasz törlése",
    ed_external_lists: "Külső",
    ed_loading: "Betöltés…",
    ed_move_down: "Mozgatás le",
    ed_move_up: "Mozgatás fel",
    ed_sec_sections: "Szakaszok",
    ed_section_icon: "Ikon",
    ed_section_name: "Név",
    ed_section_name_prompt: "Szakasz neve:",
    ed_sections_empty: "Még nincsenek szakaszok — a feladatok csoportosítás nélkül jelennek meg.",
    ed_sections_select_list_hint: "Először válassz egy listát a szakaszok kezeléséhez.",
    ed_show_filters: "Állapotszűrő",
    ed_show_images: "Képek",
    ed_show_person_chips: "Személyszűrő",
    ed_show_tag_chips: "Címkeszűrő",
    ed_show_tile_title: "Cím a csempéken",
    ed_show_voice: "Hangbevitel",
    ed_task_search: "Feladatkeresés",
    ed_tile_help: "Csempenézet:\n• Kattintás = kész\n• Nyomva tartás = szerkesztés\n• Húzás = átrendezés",
    ed_view_mode: "Nézet mód",
    ed_view_mode_list: "Lista",
    ed_view_mode_tiles: "Csempék",
    voice_input: "Hangbevitel",
    voice_stop: "Felvétel leállítása",
    img_label: "Kép",
    img_generate: "Generálás",
    img_regenerate: "Újragenerálás",
    img_generating: "Generálás…",
    img_from_media: "Médiatárból",
    img_remove: "Kép eltávolítása",
    img_generate_failed: "A képgenerálás sikertelen: ",
    img_save_failed: "A kép mentése sikertelen: ",
    mb_title: "Médiatár",
    mb_loading: "Betöltés…",
    mb_root: "Média",
    mb_back: "Vissza",
    mb_empty: "Nincsenek fájlok",
    mb_error: "Hiba: ",
    my_tasks: "Feladataim",
    add_placeholder: "Új feladat hozzáadása...",
    add_failed: "A feladat hozzáadása nem sikerült",
    draft_details_failed: "A feladat hozzáadva, de néhány részletet nem sikerült menteni",
    duplicate_failed: "A feladat nem másolható",
    dialog_cancel: "Mégse",
    dialog_add: "Hozzáad",
    filter_all: "Összes",
    filter_open: "Nyitott",
    filter_done: "Kész",
    filter_due_soon: "Hamarosan",
    filter_overdue: "Lejárt",
    ed_show_due_soon_filter: "Hamarosan szűrő",
    ed_show_overdue_filter: "Lejárt szűrő",
    ed_due_soon_days: "Napok előre",
    ed_hide_overdue: "Lejártak elrejtése",
    progress: "{0} / {1} kész",
    empty: "Nincsenek feladatok",
    drag_handle: "Húzza az átrendezéshez",
    due_date: "Határidő",
    notes: "Megjegyzések",
    notes_placeholder: "Megjegyzések hozzáadása",
    notes_edit_hint: "Kattints a szerkesztéshez",
    sub_items: "Alfeladatok",
    add_sub_item: "+ Alfeladat hozzáadása",
    recurrence: "Ismétlés",
    recurrence_enabled: "Engedélyezve",
    recurrence_every: "Minden",
    rec_minutes: "Perc",
    rec_hours: "Óra",
    rec_days: "Nap",
    rec_weeks: "Hét",
    rec_months: "Hónap",
    rec_years: "Év",
    rec_short_h: "ó",
    rec_short_d: "n",
    rec_short_w: "h",
    rec_short_m: "hó",
    rec_short_y: "év",
    priority: "Prioritás",
    pri_high: "Magas",
    pri_medium: "Közepes",
    pri_low: "Alacsony",
    pri_urgent: "Sürgős",
    pri_critical: "Kritikus",
    ed_five_priorities: "Öt prioritási szint (sürgős és kritikus hozzáadása)",
    ed_show_priority: "Prioritások",
    rec_hourly: "Óránként",
    rec_daily: "Naponta",
    rec_weekly: "Hetente",
    rec_monthly: "Havonta",
    rec_yearly: "Évente",
    rec_type_interval: "Minden …",
    rec_type_weekdays: "Munkanapokon",
    rec_wd_0: "H",
    rec_wd_1: "K",
    rec_wd_2: "Sze",
    rec_wd_3: "Cs",
    rec_wd_4: "P",
    rec_wd_5: "Szo",
    rec_wd_6: "V",
    assigned_to: "Hozzárendelt személyek",
    nobody: "– Senki –",
    delete_task: "Feladat törlése",
    delete_completed: "Befejezett feladatok törlése",
    delete_completed_ok: "Törlés",
    confirm_delete_completed: "Törli mind a(z) {0} befejezett feladatot?",
    confirm_delete_completed_recurring: "Törli mind a(z) {0} befejezett feladatot? A befejezett ismétlődő feladatok megmaradnak, és a következő előforduláskor újra megnyílnak.",
    delete_completed_failed: "Nem sikerült törölni a befejezett feladatokat",
    delete_sub: "Törlés",
    ed_default_filter: "Alapértelmezett szűrő",
    ed_list: "Lista",
    ed_title: "Cím (nem kötelező)",
    ed_title_placeholder: "Alapértelmezett: lista neve",
    ed_display: "Megjelenítés",
    ed_show_title: "Cím",
    ed_show_progress: "Haladás",
    ed_show_due_date: "Határidők",
    ed_show_notes: "Megjegyzések",
    ed_show_recurrence: "Ismétlések",
    ed_show_sub_items: "Alfeladatok",
    ed_show_person: "Személyek",
    ed_auto_delete: "Kész feladatok azonnali törlése",
    ed_compact: "Kompakt",
    ed_hide_empty_sections: "Üres szakaszok elrejtése",
    ed_hide_empty_sections_hint: "Csak listanézet: elrejti azoknak a szakaszoknak a címsorait, amelyekben jelenleg nincs látható feladat. Az aktív szűrők, például a „Nyitott” vagy a „Kész”, döntik el, mi számít láthatónak.",
    ed_show_tags: "Címkék",
    ed_confirm_complete: "Megerősítés befejezés előtt",
    ed_tap_to_complete: "Koppintás a sorra befejezi",
    ed_show_add_due: "Határidő hozzáadáskor",
    ed_max_height: "Max. magasság (px, 0 = korlátlan)",
    ed_badge_priority: "Prioritás-címkék",
    ed_badge_progress: "Folyamat-címkék",
    ed_badge_due: "Határidő-címkék",
    ed_badge_recurrence: "Ismétlés-címkék",
    ed_badge_person: "Személy",
    ed_badge_tags: "Címke-chipek",
    ed_badge_reminders: "Emlékeztető-címkék",
    ed_sec_defaults: "Alapértelmezések",
    ed_sec_images: "Képek",
    ed_share_images: "Képek megosztása más listákkal",
    ed_share_images_hint: "Kikapcsolva a lista képei csak ehhez a listához tartoznak — ugyanaz a cím egy másik listán saját képet kap.",
    ed_queue_empty: "Semmi sem vár képre.",
    ed_queue_pending: "Képre vár: {0}",
    ed_queue_cancel: "Mégse",
    ed_ai_image_hint: "Az egész kártyára vonatkozik, nem csak erre az oszlopra.",
    ed_queue_running: "készül…",
    ed_queue_title: "Generálási sor",
    ed_default_assignee: "Alapértelmezett személyek",
    ed_defaults_saved: "Mentve",
    ed_defaults_load_failed: "Az alapértelmezések betöltése sikertelen",
    ed_defaults_save_failed: "A mentés sikertelen",
    confirm_complete_msg: "Megjelölöd „{0}”-t készként?",
    confirm_complete_ok: "Kész",
    ed_hint: "Új listák a Beállítások → Integrációk → Home Tasks alatt hozhatók létre.",
    tags: "Címkék",
    add_tag: "+ Címke hozzáadása",
    tag_placeholder: "Új címke...",
    remove_tag: "Eltávolítás",
    tag_suggestions_label: "Létező címkék",
    tag_no_matches: "Nincs egyező címke",
    new_sub_item: "Új alfeladat",
    remove_reminder: "Emlékeztető eltávolítása",
    sort_label: "Rendezés",
    sort_manual: "Manuális",
    sort_due: "Határidő",
    sort_priority: "Prioritás",
    sort_title: "Cím (A–Z)",
    sort_person: "Hozzárendelve",
    ed_show_sort: "Rendezés",
    ed_default_sort: "Alapértelmezett rendezés",
    ed_tag_catalog: "Rögzített címkék",
    ed_tag_catalog_hint: "Mindig felajánlva címkézéskor ebben a listában — további címkék a feladatnál adhatók hozzá.",
    ed_default_lead_hint: "A feladat átveszi, amikor bekapcsolják az ismétlését",
    ed_reopen_on_complete: "Ismétlődő feladatok azonnali újranyitása",
    ed_reopen_on_complete_hint: "A kipipált ismétlődő feladat azonnal visszatér, a következő alkalom határidejével",
    tag_did_you_mean: "Erre gondoltál: {0}?",
    ed_overdue_first: "Lejárt feladatok elöl",
    ed_todo_sort: "Sorrend a Home Assistant teendőlistájában",
    ed_todo_sort_hint: "A lista teendő-entitásához (teendők oldal, telefon, Assist). Elemeket csak kézi sorrendben lehet mozgatni",
    reminder: "Emlékeztetők",
    rem_add: "+ Emlékeztető hozzáadása",
    rem_none: "Nincs emlékeztető",
    rem_at_due: "A határidőkor",
    rem_5m: "5 perccel előtte",
    rem_15m: "15 perccel előtte",
    rem_30m: "30 perccel előtte",
    rem_1h: "1 órával előtte",
    rem_2h: "2 órával előtte",
    rem_1d: "1 nappal előtte",
    rem_2d: "2 nappal előtte",
    ed_show_reminders: "Emlékeztetők",
    ed_add_column: "Oszlop hozzáadása",
    ed_move_left: "Mozgatás balra",
    ed_move_right: "Mozgatás jobbra",
    ed_duplicate: "Oszlop duplikálása",
    ed_delete_column: "Oszlop törlése",
    ed_code_editor: "Kódszerkesztő",
    ed_visual_editor: "Vizuális szerkesztő",
    ed_icon: "Ikon (nem kötelező)",
    ed_card_title: "Kártya címe (nem kötelező)",
    ed_card_title_placeholder: "Cím az oszlopok felett",
    ed_sec_view: "Megjelenítés",
    ed_sec_display: "Konfiguráció",
    ed_sec_filters: "Szűrők",
    ed_preset_assignees: "Személyekre szűkítés",
    ed_preset_unassigned: "Nincs hozzárendelve",
    ed_preset_current_user: "Jelenlegi felhasználó",
    ed_sec_visibility: "Láthatóság",
    ed_visibility_hint: "Az oszlop akkor jelenik meg, ha az alábbi ÖSSZES feltétel teljesül. Feltételek nélkül mindig látható. Az irányítópult szerkesztésekor a rejtett oszlopok halványan jelennek meg.",
    ed_preset_labels: "Korlátozás címkékre",
    ed_ms_add: "Hozzáadás…",
    due_time_lbl: "Időpont",
    due_date_lbl: "Dátum",
    rec_mode_lbl: "Mód",
    rec_time: "Időpont",
    rec_end: "Vége",
    rec_end_never: "Soha",
    rec_end_date: "Eddig",
    rec_end_count: "X alkalom",
    rec_end_date_lbl: "Eddig",
    rec_max_count_lbl: "Darabszám",
    rec_remaining: "még {0}",
    rec_start_date_lbl: "Ettől",
    rec_pattern_dom: "Hónap napja",
    rec_pattern_nth: "N-edik nap",
    rec_pattern_none: "Befejezéstől",
    rec_pattern_due: "Határidőtől",
    rec_dom_lbl: "Nap",
    rec_dom_last: "Utolsó nap",
    rec_nth_lbl: "Sorszám",
    rec_nth_1: "1.",
    rec_nth_2: "2.",
    rec_nth_3: "3.",
    rec_nth_4: "4.",
    rec_nth_last: "Utolsó",
    rec_anniversary_lbl: "Dátum",
    rec_dd: "Nap",
    rec_mm: "Hónap",
    rec_dom_short: ".",
    rec_last_short: "utolsó",
    rec_value_lbl: "Minden",
    rec_unit_lbl: "Egység",
    rec_wd_lbl: "Hét napja",
    rec_at_lbl: "Időpont",
    rec_lead_lbl: "Korábbi újranyitás",
    rec_lead_hint: "Ennyivel a következő esedékesség előtt újra megnyitja a feladatot, így az hamarosan esedékesként jelenik meg. 0 = az esedékesség időpontjában.",
    rec_todoist_pattern_unsupported: "Az almintázatok nem támogatottak, ha az időköz nagyobb mint 1.",
    history: "Előzmények",
    history_created: "Létrehozva",
    history_completed: "Teljesítve",
    history_reopened: "Újranyitva",
    history_reset: "Automatikus visszavonas",
    history_changed: "módosítva",
    history_empty: "Nincs előzmény",
    hist_title: "Cím",
    history_disabled: "Letiltva",
    ed_show_history: "Előzmények",
    hist_by_user: "Felhasználó",
    ed_show_add_task: "Feladat hozzáadása",
    assigned_unknown: "Ismeretlen (%s)",
    recurrence_readonly: "Kezeli: %s",
    synced_with: "Szinkronizálva: %s",
    due_today: "Ma",
    due_tomorrow: "Holnap",
    due_yesterday: "Tegnap",
    due_day_after_tomorrow: "Holnapután",
    due_day_before_yesterday: "Tegnapelőtt",
    due_in_hours: "{0} ó {1} perc múlva",
    due_in_minutes: "{0} perc múlva",
    due_in_seconds: "Most",
    due_ago_hours: "{0} ó {1} perccel ezelőtt",
    due_ago_minutes: "{0} perccel ezelőtt",
    due_ago_seconds: "Épp most",
    calendar_minutes_before: "{value} perccel előtte",
    calendar_hours_before: "{value} órával előtte",
    calendar_days_before: "{value} nappal előtte",
    ed_show_section: "Szakasz mező",
    ed_section_field_no_sections: "Akkor jelenik meg, ha a listának vannak szakaszai",
    section_label: "Szakasz",
    ed_list_columns: "Feladatoszlopok",
    ed_tile_size: "Csempeméret",
    ed_tile_size_small: "Kicsi",
    ed_tile_size_compact: "Kompakt",
    ed_tile_size_medium: "Normál",
    ed_tile_size_large: "Nagy",
    due_quick_week: "1 hét múlva",
    due_quick_month: "1 hónap múlva",
    due_quick_3months: "3 hónap múlva",
    ed_offered_persons: "Választható személyek",
    ed_offered_persons_hint: "Ebben a kártyában csak a kiemelt személyek rendelhetők hozzá",
    ed_show_add_details: "Részletek hozzáadáskor",
    add_with_details: "Hozzáadás részletekkel",
    add_clear: "Törlés",
    plan_note_placeholder: "A nap fókusza",
    plan_empty: "Nincs semmi betervezve",
    plan_add: "Feladat betervezése",
    plan_search_placeholder: "Feladatok keresése…",
    plan_no_results: "Nincs egyező nyitott feladat",
    plan_carry_over: "Nyitott feladatok átvétele innen: {0} ({1})",
    plan_move_day: "Másik nap…",
    plan_day_msg: "Melyik napra kerüljön: „{0}”?",
    plan_remove: "Eltávolítás a tervből",
    plan_for: "Betervezés…",
    plan_ok: "Betervezés",
    plan_none: "Nem található napi terv. Napi tervek a Beállítások → Integrációk → Home Tasks alatt hozhatók létre.",
    ed_view_lists: "Listák",
    ed_view_day_plan: "Napi terv",
    ed_plan_days: "Megjelenített napok",
    ed_plan_all_lists: "Minden lista",
    plan_due_hint: "A határideje miatt van a tervben: helyezd át, vagy módosítsd a dátumot.",
    plan_preview_tip: "Ismétlődik: a feladat egy későbbi köre. Az első nyitottat pipáld ki.",
    ed_plan_workdays: "Munkanapok",
    new_entry_link: "Új lista vagy napi terv létrehozása",
    ed_plan_list_missing: "A lista nem érhető el",
    picker_list_name: "Home Tasks: Lista",
    picker_plan_name: "Home Tasks: Napi terv",
    picker_list_desc: "Feladatlisták oszlopokban, húzással, alfeladatokkal, jegyzetekkel és határidőkkel.",
    picker_plan_desc: "Egy napi terv napjai: több lista feladatai abban a sorrendben, ahogy dolgozol rajtuk.",
    ed_plan_carry_over: "Az utolsó tervezett nap befejezetlen feladatai",
    ed_plan_carry_off: "Hagyd őket",
    ed_plan_carry_suggest: "Áthozatal felajánlása",
    ed_plan_carry_auto: "Automatikus áthozatal",
    ed_plan_include_due: "Feladatok megjelenítése a határidejük napján",
    ed_plan_show_occurrences: "Ismétlődő feladatok megjelenítése a következő alkalmak napjain",
    ed_plan_show_occurrences_hint: "Csak akkor működik, ha a feladatok a határidejük napján látszanak. Csak az első nyitott sor pipálható ki; a későbbiek előnézetek, és levehetők a napjukról."
  },
  de: {
    ed_default_priority: "Standard-Priorität",
    ed_default_tags: "Standard-Tags",
    ed_default_section: "Standard-Bereich",
    ed_default_none: "– Keine –",
    ed_group_card: "Karte",
    ed_person_off: "Aus",
    ed_person_name: "Name",
    ed_person_both: "Bild und Name",
    ed_group_header: "Kopfzeile",
    ed_group_tasks: "Aufgaben",
    ed_show_person_avatar: "Profilbild",
    voice_failed: "Spracheingabe fehlgeschlagen",
    ed_external_lists: "Extern",
    voice_input: "Spracheingabe",
    voice_stop: "Aufnahme stoppen",
    img_label: "Bild",
    img_generate: "Generieren",
    img_regenerate: "Neu generieren",
    img_generating: "Generiere…",
    img_from_media: "Aus Mediathek",
    img_remove: "Bild entfernen",
    img_generate_failed: "Bildgenerierung fehlgeschlagen: ",
    img_save_failed: "Bild speichern fehlgeschlagen: ",
    mb_title: "Mediathek",
    mb_loading: "Lädt…",
    mb_root: "Medien",
    mb_back: "Zurück",
    mb_empty: "Keine Dateien",
    mb_error: "Fehler: ",
    my_tasks: "Meine Aufgaben",
    add_placeholder: "Neue Aufgabe hinzufügen...",
    add_failed: "Aufgabe konnte nicht hinzugefügt werden",
    draft_details_failed: "Aufgabe angelegt, aber einige Details konnten nicht gespeichert werden",
    duplicate_failed: "Aufgabe konnte nicht dupliziert werden",
    dialog_cancel: "Abbrechen",
    dialog_add: "Hinzufügen",
    filter_all: "Alle",
    filter_open: "Offen",
    filter_done: "Erledigt",
    filter_due_soon: "Bald fällig",
    filter_overdue: "Überfällig",
    ed_show_due_soon_filter: "Bald-fällig-Filter",
    ed_show_overdue_filter: "Überfällig-Filter",
    ed_due_soon_days: "Tage voraus",
    ed_hide_overdue: "Überfällige ausblenden",
    progress: "{0} von {1} erledigt",
    empty: "Keine Aufgaben vorhanden",
    drag_handle: "Verschieben",
    due_date: "Fälligkeit",
    notes: "Notizen",
    notes_placeholder: "Hier kannst du Notizen hinzufügen",
    notes_edit_hint: "Zum Bearbeiten klicken",
    sub_items: "Unteraufgaben",
    add_sub_item: "+ Unteraufgabe hinzufügen",
    recurrence: "Wiederholung",
    recurrence_enabled: "Aktiviert",
    recurrence_every: "Alle",
    rec_minutes: "Minuten",
    rec_hours: "Stunden",
    rec_days: "Tage",
    rec_weeks: "Wochen",
    rec_months: "Monate",
    rec_years: "Jahre",
    rec_short_h: "Std.",
    rec_short_d: "T.",
    rec_short_w: "Wo.",
    rec_short_m: "Mon.",
    rec_short_y: "J.",
    priority: "Priorität",
    pri_high: "Hoch",
    pri_medium: "Mittel",
    pri_low: "Niedrig",
    pri_urgent: "Dringend",
    pri_critical: "Kritisch",
    ed_five_priorities: "Fünf Prioritätsstufen (mit dringend und kritisch)",
    ed_show_priority: "Prioritäten",
    rec_hourly: "Stündl.",
    rec_daily: "Täglich",
    rec_weekly: "Wöchentl.",
    rec_monthly: "Monatl.",
    rec_yearly: "Jährl.",
    rec_type_interval: "Alle …",
    rec_type_weekdays: "An Wochentagen",
    rec_wd_0: "Mo",
    rec_wd_1: "Di",
    rec_wd_2: "Mi",
    rec_wd_3: "Do",
    rec_wd_4: "Fr",
    rec_wd_5: "Sa",
    rec_wd_6: "So",
    assigned_to: "Zugewiesene Personen",
    nobody: "– Niemand –",
    delete_task: "Aufgabe löschen",
    delete_completed: "Erledigte Aufgaben löschen",
    delete_completed_ok: "Löschen",
    confirm_delete_completed: "Alle {0} erledigten Aufgaben löschen?",
    confirm_delete_completed_recurring: "Alle {0} erledigten Aufgaben löschen? Erledigte wiederkehrende Aufgaben bleiben erhalten und öffnen sich zum nächsten Termin erneut.",
    delete_completed_failed: "Erledigte Aufgaben konnten nicht gelöscht werden",
    duplicate_task: "Duplizieren",
    move_task: "Verschieben",
    move_task_msg: "„{0}“ verschieben nach:",
    ed_show_move: "Verschieben-Button",
    delete_sub: "Löschen",
    ed_default_filter: "Standardfilter",
    ed_list: "Liste",
    ed_title: "Titel (optional)",
    ed_title_placeholder: "Standard: Listenname",
    ed_display: "Anzeige",
    ed_show_title: "Titel",
    ed_show_progress: "Fortschritt",
    ed_show_due_date: "Fälligkeiten",
    ed_show_notes: "Notizen",
    ed_show_recurrence: "Wiederholungen",
    ed_show_sub_items: "Unteraufgaben",
    ed_show_person: "Personen",
    ed_auto_delete: "Erledigte sofort löschen",
    ed_confirm_complete: "Vor dem Erledigen nachfragen",
    ed_tap_to_complete: "Zeile antippen zum Erledigen",
    ed_show_add_due: "Fälligkeit beim Anlegen",
    ed_max_height: "Max. Höhe (px, 0 = unbegrenzt)",
    ed_badge_priority: "Prioritäts-Chips",
    ed_badge_progress: "Fortschritts-Chips",
    ed_badge_due: "Fälligkeits-Chips",
    ed_badge_recurrence: "Wiederholungs-Chips",
    ed_badge_person: "Person",
    ed_badge_tags: "Tag-Chips",
    ed_badge_reminders: "Erinnerungs-Chips",
    ed_sec_defaults: "Standardwerte",
    ed_sec_images: "Bilder",
    ed_share_images: "Bilder mit anderen Listen teilen",
    ed_share_images_hint: "Aus behält die Bilder dieser Liste für sich — der gleiche Aufgabentitel auf einer anderen Liste bekommt ein eigenes Bild.",
    ed_queue_empty: "Nichts wartet auf ein Bild.",
    ed_queue_pending: "Wartet auf ein Bild: {0}",
    ed_queue_cancel: "Abbrechen",
    ed_ai_image_hint: "Gilt für die ganze Karte, nicht nur für diese Spalte.",
    ed_queue_running: "wird erzeugt…",
    ed_queue_title: "Warteschlange",
    ed_default_assignee: "Standard-Personen",
    ed_defaults_saved: "Gespeichert",
    ed_defaults_load_failed: "Defaults konnten nicht geladen werden",
    ed_defaults_save_failed: "Speichern fehlgeschlagen",
    confirm_complete_msg: "„{0}“ als erledigt markieren?",
    confirm_complete_ok: "Erledigen",
    ed_compact: "Kompakt",
    ed_hide_empty_sections: "Leere Bereiche ausblenden",
    ed_hide_empty_sections_hint: "Nur Listenansicht: Blendet Bereichsüberschriften aus, die aktuell keine sichtbaren Aufgaben enthalten. Maßgeblich sind aktive Filter wie „Offen“ oder „Erledigt“.",
    ed_show_tags: "Tags",
    ed_hint: "Neue Listen können unter Einstellungen → Integrationen → Home Tasks erstellt werden.",
    tags: "Tags",
    add_tag: "+ Tag hinzufügen",
    tag_placeholder: "Neues Tag...",
    remove_tag: "Entfernen",
    tag_suggestions_label: "Vorhandene Tags",
    tag_no_matches: "Keine passenden Tags",
    new_sub_item: "Neue Unteraufgabe",
    remove_reminder: "Erinnerung entfernen",
    sort_label: "Sortierung",
    sort_manual: "Manuell",
    sort_due: "Fälligkeit",
    sort_priority: "Priorität",
    sort_title: "Titel (A–Z)",
    sort_person: "Zugewiesen",
    ed_show_sort: "Sortierung",
    ed_show_filters: "Status-Filter",
    ed_show_tag_chips: "Tag-Filter",
    ed_show_person_chips: "Personen-Filter",
    ed_show_voice: "Spracheingabe",
    ed_task_search: "Aufgaben-Suche",
    ed_auto_image: "Bild automatisch generieren",
    ed_default_sort: "Standard-Sortierung",
    ed_tag_catalog: "Feste Tags",
    ed_tag_catalog_hint: "Werden beim Taggen in dieser Liste immer vorgeschlagen — weitere Tags können in der Aufgabe ergänzt werden.",
    ed_default_lead_hint: "Wird von einer Aufgabe übernommen, wenn ihre Wiederholung eingeschaltet wird",
    ed_reopen_on_complete: "Wiederkehrende Aufgaben sofort wieder öffnen",
    ed_reopen_on_complete_hint: "Eine abgehakte wiederkehrende Aufgabe kommt direkt zurück, fällig zum nächsten Termin",
    tag_did_you_mean: "Meintest du {0}?",
    ed_overdue_first: "Überfällige Aufgaben zuerst",
    ed_todo_sort: "Reihenfolge in der To-do-Liste von Home Assistant",
    ed_todo_sort_hint: "Für die To-do-Entität der Liste (To-do-Seite, Handy, Assist). Verschieben geht nur bei manueller Reihenfolge",
    reminder: "Erinnerungen",
    rem_add: "+ Erinnerung hinzufügen",
    rem_none: "Keine Erinnerung",
    rem_at_due: "Zur Fälligkeit",
    rem_5m: "5 Min. vorher",
    rem_15m: "15 Min. vorher",
    rem_30m: "30 Min. vorher",
    rem_1h: "1 Std. vorher",
    rem_2h: "2 Std. vorher",
    rem_1d: "1 Tag vorher",
    rem_2d: "2 Tage vorher",
    ed_show_reminders: "Erinnerungen",
    ed_add_column: "Spalte hinzufügen",
    ed_move_left: "Nach links",
    ed_move_right: "Nach rechts",
    ed_duplicate: "Spalte duplizieren",
    ed_delete_column: "Spalte löschen",
    ed_code_editor: "Code-Editor",
    ed_visual_editor: "Visueller Editor",
    ed_icon: "Symbol (optional)",
    ed_card_title: "Kartentitel (optional)",
    ed_card_title_placeholder: "Titel über den Spalten",
    ed_sec_view: "Darstellung",
    ed_sec_display: "Aufgaben-Funktionen",
    ed_tile_help: "Kachelansicht:\n• Klicken = erledigen\n• Gedrückt halten = editieren\n• Ziehen = Position ändern",
    due_time_lbl: "Uhrzeit",
    due_date_lbl: "Datum",
    rec_mode_lbl: "Modus",
    rec_time: "Uhrzeit",
    rec_end: "Ende",
    rec_end_never: "Nie",
    rec_end_date: "Bis",
    rec_end_count: "X mal",
    rec_end_date_lbl: "Bis",
    rec_max_count_lbl: "Anzahl",
    rec_remaining: "noch {0}",
    rec_start_date_lbl: "Ab",
    rec_pattern_dom: "Tag im Monat",
    rec_pattern_nth: "N-ter Wochentag",
    rec_pattern_none: "Ab Erledigung",
    rec_pattern_due: "Ab Fälligkeit",
    rec_dom_lbl: "Tag",
    rec_dom_last: "letzten Tag",
    rec_nth_lbl: "Am",
    rec_nth_1: "1.",
    rec_nth_2: "2.",
    rec_nth_3: "3.",
    rec_nth_4: "4.",
    rec_nth_last: "letzten",
    rec_anniversary_lbl: "Am",
    rec_dd: "Tag",
    rec_mm: "Monat",
    rec_dom_short: ".",
    rec_last_short: "letzter",
    rec_value_lbl: "Alle",
    rec_unit_lbl: "Einheit",
    rec_wd_lbl: "Wochentag",
    rec_at_lbl: "Um",
    rec_lead_lbl: "Früher öffnen",
    rec_lead_hint: "Öffnet die Aufgabe um diese Zeit vor der nächsten Fälligkeit wieder, damit sie als anstehend erscheint. 0 = erst bei Fälligkeit.",
    rec_todoist_pattern_unsupported: "Untermuster sind nicht möglich, wenn das Intervall größer als 1 ist.",
    history: "Verlauf",
    history_created: "Erstellt",
    history_completed: "Erledigt",
    history_reopened: "Wieder geöffnet",
    history_reset: "Automatisch zurückgesetzt",
    history_changed: "geändert",
    history_empty: "Noch kein Verlauf",
    hist_title: "Titel",
    history_disabled: "Deaktiviert",
    ed_show_history: "Verläufe",
    hist_by_user: "Benutzer",
    ed_show_images: "Bilder",
    ed_view_mode: "Ansichtsmodus",
    ed_view_mode_list: "Liste",
    ed_view_mode_tiles: "Kacheln",
    ed_show_tile_title: "Titel in Kacheln",
    ed_show_add_task: "Aufgabe hinzufügen",
    assigned_unknown: "Unbekannt (%s)",
    recurrence_readonly: "Verwaltet von %s",
    synced_with: "Synchronisiert mit %s",
    due_today: "Heute",
    due_tomorrow: "Morgen",
    due_yesterday: "Gestern",
    due_day_after_tomorrow: "Übermorgen",
    due_day_before_yesterday: "Vorgestern",
    due_in_hours: "In {0} Std {1} Min",
    due_in_minutes: "In {0} Min",
    due_in_seconds: "Jetzt",
    due_ago_hours: "Vor {0} Std {1} Min",
    due_ago_minutes: "Vor {0} Min",
    due_ago_seconds: "Gerade eben",
    done_section_header: "Erledigt",
    ed_sec_sections: "Bereiche",
    ed_section_name: "Name",
    ed_section_icon: "Symbol",
    ed_add_section: "+ Bereich hinzufügen",
    ed_delete_section: "Bereich löschen",
    ed_section_name_prompt: "Name des Bereichs:",
    ed_sections_select_list_hint: "Erst eine Liste wählen, dann Bereiche verwalten.",
    ed_sections_empty: "Noch keine Bereiche – Aufgaben werden flach angezeigt.",
    ed_loading: "Lädt…",
    ed_move_up: "Nach oben",
    ed_move_down: "Nach unten",
    confirm_delete_section: "Diesen Bereich wirklich löschen? Enthaltene Aufgaben werden unsortiert.",
    ed_sec_filters: "Filter",
    ed_preset_assignees: "Auf Personen begrenzen",
    ed_preset_unassigned: "Nicht zugewiesen",
    ed_preset_current_user: "Aktueller Nutzer",
    ed_sec_visibility: "Sichtbarkeit",
    ed_visibility_hint: "Die Spalte wird angezeigt, wenn ALLE Bedingungen unten erfüllt sind. Ohne Bedingungen ist sie immer sichtbar. Beim Bearbeiten des Dashboards erscheinen ausgeblendete Spalten abgeblendet.",
    ed_preset_labels: "Auf Tags begrenzen",
    ed_ms_add: "Hinzufügen…",
    ed_ai_image_entity: "KI-Entität für Bildgenerierung",
    ed_ai_image_entity_placeholder: "z.B. ai_task.openai",
    ed_ai_prompt_prefix: "Prompt-Präfix (optional)",
    ed_ai_prompt_prefix_placeholder: "z.B. Minimalistisches Icon von",
    calendar_minutes_before: "{value} Min. vorher",
    calendar_hours_before: "{value} Std. vorher",
    calendar_days_before: "{value} Tage vorher",
    ed_show_section: "Bereichsfeld",
    ed_section_field_no_sections: "Erscheint, sobald die Liste Bereiche hat",
    section_label: "Bereich",
    ed_list_columns: "Aufgabenspalten",
    ed_tile_size: "Kachelgröße",
    ed_tile_size_small: "Klein",
    ed_tile_size_compact: "Kompakt",
    ed_tile_size_medium: "Normal",
    ed_tile_size_large: "Groß",
    due_quick_week: "In 1 Woche",
    due_quick_month: "In 1 Monat",
    due_quick_3months: "In 3 Monaten",
    ed_offered_persons: "Auswählbare Personen",
    ed_offered_persons_hint: "Nur markierte Personen können in dieser Karte zugewiesen werden",
    add_with_details: "Mit Details anlegen",
    add_clear: "Leeren",
    ed_show_add_details: "Details beim Anlegen",
    plan_note_placeholder: "Fokus für den Tag",
    plan_empty: "Nichts geplant",
    plan_add: "Aufgabe einplanen",
    plan_search_placeholder: "Aufgaben suchen…",
    plan_no_results: "Keine passenden offenen Aufgaben",
    plan_carry_over: "Offene Aufgaben vom {0} übernehmen ({1})",
    plan_move_day: "Anderer Tag…",
    plan_day_msg: "Welcher Tag für „{0}“?",
    plan_remove: "Aus dem Plan nehmen",
    plan_for: "Einplanen für…",
    plan_ok: "Einplanen",
    plan_none: "Kein Tagesplan gefunden. Tagespläne können unter Einstellungen → Integrationen → Home Tasks erstellt werden.",
    ed_view_lists: "Listen",
    ed_view_day_plan: "Tagesplan",
    ed_plan_days: "Angezeigte Tage",
    ed_plan_all_lists: "Alle Listen",
    plan_due_hint: "Steht über das Fälligkeitsdatum im Plan: verschieben oder das Datum ändern.",
    plan_preview_tip: "Wiederholt sich: eine spätere Runde dieser Aufgabe. Abgehakt wird die erste offene.",
    ed_plan_workdays: "Arbeitstage",
    new_entry_link: "Neue Liste oder neuen Tagesplan anlegen",
    ed_plan_list_missing: "Liste nicht verfügbar",
    picker_list_name: "Home Tasks: Liste",
    picker_plan_name: "Home Tasks: Tagesplan",
    picker_list_desc: "Aufgabenlisten in Spalten, mit Drag & Drop, Unteraufgaben, Notizen und Fälligkeiten.",
    picker_plan_desc: "Die Tage eines Tagesplans: Aufgaben aus mehreren Listen in der Reihenfolge, in der du sie erledigst.",
    ed_plan_carry_over: "Unerledigte Aufgaben des letzten geplanten Tags",
    ed_plan_carry_off: "Stehen lassen",
    ed_plan_carry_suggest: "Übernahme anbieten",
    ed_plan_carry_auto: "Automatisch übernehmen",
    ed_plan_include_due: "Aufgaben an ihrem Fälligkeitstag anzeigen",
    ed_plan_show_occurrences: "Wiederkehrende Aufgaben an den Tagen ihrer kommenden Termine anzeigen",
    ed_plan_show_occurrences_hint: "Nur zusammen mit Aufgaben an ihrem Fälligkeitstag. Abgehakt wird nur die erste offene Zeile; die späteren sind Vorschauen und lassen sich von ihrem Tag nehmen."
  }
};

// src/core/i18n.js
var _TRANSLATIONS = ui_translations_default;
function _htText(lang, key, args = []) {
  lang = String(lang || "en");
  if (lang === "nb" || lang === "nn") lang = "no";
  const table = _TRANSLATIONS[lang] || _TRANSLATIONS[lang.split("-")[0]] || _TRANSLATIONS.en;
  const str = table[key] || _TRANSLATIONS.en[key] || key;
  return args.length ? str.replace(/\{(\d+)\}/g, (_, i) => args[i] ?? "") : str;
}

// src/core/helpers.js
var REMINDER_OFFSETS = [
  [0, "rem_at_due"],
  [5, "rem_5m"],
  [15, "rem_15m"],
  [30, "rem_30m"],
  [60, "rem_1h"],
  [120, "rem_2h"],
  [1440, "rem_1d"],
  [2880, "rem_2d"]
];
var MAX_REMINDERS = 5;
var MAX_REOPEN_LEAD_MINUTES = 365 * 24 * 60;
var reminderOffsetOptions = (host, offset) => {
  const opts = [];
  let matched = false;
  for (const [val, key] of REMINDER_OFFSETS) {
    const opt = host._el("option", { value: String(val), textContent: host._t(key) });
    if (val === offset) {
      opt.selected = true;
      matched = true;
    }
    opts.push(opt);
  }
  if (!matched && Number.isFinite(offset)) {
    const opt = host._el("option", { value: String(offset), textContent: offset + " min" });
    opt.selected = true;
    opts.push(opt);
  }
  return opts;
};
var nextFreeReminderOffset = (used) => (REMINDER_OFFSETS.find(([v]) => !used.has(v)) || REMINDER_OFFSETS[0])[0];
var personEntries = (hass, hidden = []) => Object.keys(hass && hass.states || {}).filter((eid) => eid.startsWith("person.") && !hidden.includes(eid)).sort().map((eid) => ({
  value: eid,
  label: hass.states[eid] && hass.states[eid].attributes && hass.states[eid].attributes.friendly_name || eid
}));
var PERSON_MODES = ["off", "picture", "name", "both"];
var PERSON_COLORS = [
  "#185fa5",
  "#0f6e56",
  "#993c1d",
  "#993556",
  "#534ab7",
  "#3b6d11",
  "#854f0b",
  "#a32d2d",
  "#5f5e5a"
];
var WS_TIMEOUT = "timeout";
var TODO_FEATURE = { SET_DUE_DATE: 16, SET_DUE_DATETIME: 32, SET_DESCRIPTION: 64 };
function imageSettingsForLists(host) {
  const imgCfg = host._config?.image_generation || {};
  if (!imgCfg.entity_id) return null;
  return { ai_task_entity_id: imgCfg.entity_id, prompt_prefix: imgCfg.prompt_prefix || "" };
}
function listInfoFor(host, col) {
  return col.entity_id ? (host._externalLists || []).find((l) => l.entity_id === col.entity_id) : (host._lists || []).find((l) => l.id === col.list_id);
}
function listSupportsDue(info) {
  const features = info && info.supported_features || 0;
  const caps = info && info.capabilities || {};
  return !!(features & TODO_FEATURE.SET_DUE_DATE || features & TODO_FEATURE.SET_DUE_DATETIME || caps.can_sync_due_time);
}
function listSupportsDueTime(info) {
  const features = info && info.supported_features || 0;
  return !!(features & TODO_FEATURE.SET_DUE_DATETIME);
}
function _listColumns(col) {
  const n = parseInt(col && col.list_columns, 10);
  return Number.isFinite(n) ? Math.max(1, Math.min(4, n)) : 1;
}
function _listMinWidth(col) {
  const n = parseInt(col && col.list_column_min_width, 10);
  return Number.isFinite(n) ? Math.max(80, Math.min(600, n)) : null;
}
var _TILE_SIZES = { small: 80, compact: 100, large: 200 };
function _tileMinWidth(col) {
  const v = col && col.tile_size;
  if (v == null || v === "" || v === "medium") return null;
  if (typeof v === "string" && _TILE_SIZES[v]) return _TILE_SIZES[v];
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? Math.max(60, Math.min(400, n)) : null;
}
var DETAIL_FOLD_STORAGE_KEY = "home_tasks_card:detail_fold";
var DETAIL_FOLD_EVENT = "home-tasks-detail-fold";
var _foldedDetailSets = /* @__PURE__ */ new Map();
function _foldedDetailKeys(list) {
  let keys = _foldedDetailSets.get(list);
  if (!keys) {
    try {
      const raw = window.localStorage.getItem(`${DETAIL_FOLD_STORAGE_KEY}:${list}`);
      const parsed = raw ? JSON.parse(raw) : [];
      keys = new Set(Array.isArray(parsed) ? parsed : []);
    } catch (e) {
      keys = /* @__PURE__ */ new Set();
    }
    _foldedDetailSets.set(list, keys);
  }
  return keys;
}
function _assignees(task) {
  const people = Array.isArray(task && task.assigned_persons) ? task.assigned_persons.filter(Boolean) : [];
  const primary = task && task.assigned_person;
  if (primary && !people.includes(primary)) people.unshift(primary);
  return people;
}
var UNASSIGNED = "unassigned";
var CURRENT_USER = "current_user";
var SORT_MODES = ["manual", "due", "priority", "title", "person"];
var DETAIL_FIELDS = [
  ["notes", "ed_show_notes", "show_notes", true],
  ["sub_tasks", "ed_show_sub_items", "show_sub_tasks", true, "show_sub_items"],
  ["person", "ed_show_person", "show_assigned_person", true],
  ["section", "ed_show_section", "show_section", true],
  ["priority", "ed_show_priority", "show_priority", true],
  ["tags", "ed_show_tags", "show_tags", true],
  ["due_date", "ed_show_due_date", "show_due_date", true],
  ["reminders", "ed_show_reminders", "show_reminders", true],
  ["recurrence", "ed_show_recurrence", "show_recurrence", true],
  ["history", "ed_show_history", "show_history", false],
  ["images", "ed_show_images", "show_images", false]
];
var DETAIL_FIELD = Object.fromEntries(DETAIL_FIELDS.map((f) => [f[0], f]));
var DETAIL_KEYS = DETAIL_FIELDS.map((f) => f[0]);
function _detailFieldOn(col, key) {
  const [, , option, defaultOn, legacy] = DETAIL_FIELD[key];
  const v = col[option] ?? (legacy ? col[legacy] : void 0);
  return defaultOn ? v !== false : v === true;
}
function _detailOrder(col, defaults = DETAIL_KEYS) {
  const wanted = Array.isArray(col && col.detail_order) ? col.detail_order : [];
  const listed = wanted.filter((k, i) => defaults.includes(k) && wanted.indexOf(k) === i);
  return [...listed, ...defaults.filter((k) => !listed.includes(k))];
}
function _shortDetailOrder(order) {
  let n = order.length;
  while (n > 0 && _detailOrder({ detail_order: order.slice(0, n - 1) }).join() === order.join()) n--;
  return n ? order.slice(0, n) : void 0;
}
var NEW_ENTRY_PATH = "/config/integrations/integration/home_tasks";

// src/core/visibility.js
var CLIENT_TYPES = /* @__PURE__ */ new Set(["screen", "user", "view_columns", "location", "time"]);
var LOGICAL_TYPES = /* @__PURE__ */ new Set(["and", "or", "not"]);
var ROW_CONFIG_KEYS = ["alias", "note", "enabled"];
var WEEKDAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
var UNKNOWN_COMMAND = "unknown_command";
var REFUSALS = /* @__PURE__ */ new Set([UNKNOWN_COMMAND, "unauthorized"]);
var ensureArray = (v) => v === void 0 || v === null ? v : Array.isArray(v) ? v : [v];
var isValidEntityId = (v) => typeof v === "string" && /^(\w+)\.(\w+)$/.test(v);
var isObject = (c) => typeof c === "object" && c !== null && !Array.isArray(c);
var domainOf = (entityId) => String(entityId).split(".", 1)[0];
function normalizeVisibility(value) {
  if (value === void 0 || value === null) return void 0;
  const list = dropInvalid(Array.isArray(value) ? value : [value]);
  return list.length ? list : void 0;
}
function dropInvalid(conditions) {
  const valid = [];
  for (const c of conditions) {
    if (!isObject(c)) continue;
    if ("conditions" in c && c.conditions != null) {
      valid.push({ ...c, conditions: dropInvalid(ensureArray(c.conditions)) });
    } else {
      valid.push(c);
    }
  }
  return valid;
}
function withEntity(conditions, entityId) {
  if (!entityId || !conditions) return conditions;
  let changed = false;
  const fill = (c) => {
    if ("conditions" in c && c.conditions != null) {
      const kids = ensureArray(c.conditions);
      const next = kids.map(fill);
      if (next.every((k, i) => k === kids[i])) return c;
      changed = true;
      return { ...c, conditions: next };
    }
    const type = "condition" in c ? c.condition : "state";
    if ((type === "state" || type === "numeric_state") && !c.entity && !("entity_id" in c)) {
      changed = true;
      return { ...c, entity: entityId };
    }
    return c;
  };
  const out = conditions.map(fill);
  return changed ? out : conditions;
}
var isLogicalCondition = (c) => "condition" in c && LOGICAL_TYPES.has(c.condition);
var logicalChildren = (c) => ensureArray(c.conditions) || [];
var isDisabledCondition = (c) => "enabled" in c && c.enabled === false;
var isEntityReference = (v) => typeof v === "string" && isNaN(Number(v)) && isValidEntityId(v);
function hasLegacyOnlySemantics(c) {
  if (c.condition === "numeric_state") return [c.above, c.below].some(isEntityReference);
  if ("attribute" in c && c.attribute !== void 0) return true;
  return [...ensureArray(c.state) || [], ...ensureArray(c.state_not) || []].some(isEntityReference);
}
function isServerCondition(c) {
  if (isLogicalCondition(c)) return logicalChildren(c).every(isServerCondition);
  if (!("condition" in c)) return !hasLegacyOnlySemantics(c);
  if (CLIENT_TYPES.has(c.condition)) return false;
  if ((c.condition === "state" || c.condition === "numeric_state") && !("entity_id" in c)) {
    return !hasLegacyOnlySemantics(c);
  }
  return true;
}
var isClientCondition = (c) => !isServerCondition(c);
function pickRowConfig(c) {
  const out = {};
  for (const k of ROW_CONFIG_KEYS) if (k in c) out[k] = c[k];
  return out;
}
var alwaysFalse = () => ({ condition: "not", conditions: [{ condition: "and", conditions: [] }] });
var NEVER = /* @__PURE__ */ Symbol("never-satisfied");
function toCoreCondition(c) {
  if (!("condition" in c)) return toCoreState({ condition: "state", ...c });
  if (isLogicalCondition(c)) {
    const row = pickRowConfig(c);
    if (c.conditions === void 0) return { ...row, condition: "and", conditions: [] };
    const conditions = logicalChildren(c).map(toCoreCondition);
    if (c.condition === "not") return { ...row, condition: "not", conditions: [{ condition: "and", conditions }] };
    return { ...row, condition: c.condition, conditions };
  }
  if (c.condition === "state") return toCoreState(c);
  if (c.condition === "numeric_state") return toCoreNumericState(c);
  return c;
}
function toCoreState(c) {
  if ("entity_id" in c) return c;
  const row = pickRowConfig(c);
  if (!c.entity || c.state === void 0 && c.state_not === void 0) return { ...row, ...alwaysFalse() };
  const base = { condition: "state", entity_id: c.entity, ...c.attribute !== void 0 ? { attribute: c.attribute } : {} };
  if (c.state !== void 0) return { ...row, ...base, state: c.state };
  return { ...row, condition: "not", conditions: [{ ...base, state: c.state_not }] };
}
function toCoreBound(bound, side) {
  if (bound == null) return void 0;
  const n = typeof bound === "number" ? bound : Number(bound);
  if (isNaN(n)) return typeof bound === "string" && isValidEntityId(bound) ? bound : void 0;
  if (!isFinite(n)) return side === "above" === n > 0 ? NEVER : void 0;
  return n;
}
function toCoreNumericState(c) {
  if ("entity_id" in c) return c;
  const row = pickRowConfig(c);
  if (!c.entity) return { ...row, ...alwaysFalse() };
  const above = toCoreBound(c.above, "above");
  const below = toCoreBound(c.below, "below");
  if (above === NEVER || below === NEVER) return { ...row, ...alwaysFalse() };
  if (above === void 0 && below === void 0) {
    return {
      ...row,
      condition: "template",
      value_template: c.attribute === void 0 ? `{{ is_number(states(${JSON.stringify(c.entity)})) }}` : `{{ is_number(state_attr(${JSON.stringify(c.entity)}, ${JSON.stringify(c.attribute)})) }}`
    };
  }
  const core = { ...row, condition: "numeric_state", entity_id: c.entity };
  if (c.attribute !== void 0) core.attribute = c.attribute;
  if (above !== void 0) core.above = above;
  if (below !== void 0) core.below = below;
  return core;
}
function stateFromEntityId(hass, value) {
  return isValidEntityId(value) && hass.states[value] ? hass.states[value].state : void 0;
}
function checkState(c, hass, ctx) {
  const entityId = c.entity_id || c.entity;
  const stateObj = entityId ? hass.states[entityId] : void 0;
  let state;
  if (!stateObj) state = "unknown";
  else if (c.attribute) {
    const v = stateObj.attributes?.[c.attribute];
    state = v == null ? "unknown" : String(v);
  } else state = stateObj.state;
  let value = c.state ?? c.state_not;
  if (value === void 0) return false;
  if (Array.isArray(value)) {
    value = [...value, ...value.map((v) => stateFromEntityId(hass, v)).filter((v) => v !== void 0)];
  } else if (typeof value === "string") {
    const fromEntity = stateFromEntityId(hass, value);
    value = fromEntity ? [value, fromEntity] : [value];
  }
  return c.state != null ? ensureArray(value).includes(state) : !ensureArray(value).includes(state);
}
function checkNumericState(c, hass, ctx) {
  const entityId = c.entity_id || c.entity;
  const stateObj = entityId ? hass.states[entityId] : void 0;
  const state = c.attribute ? stateObj?.attributes?.[c.attribute] : stateObj?.state;
  let above = c.above;
  let below = c.below;
  if (typeof above === "string") above = stateFromEntityId(hass, above) ?? above;
  if (typeof below === "string") below = stateFromEntityId(hass, below) ?? below;
  const n = Number(state);
  const a = Number(above);
  const b = Number(below);
  if (isNaN(n)) return false;
  return (c.above == null || isNaN(a) || a < n) && (c.below == null || isNaN(b) || b > n);
}
function conditionTimeZone(hass) {
  if (hass.locale?.time_zone === "server" && hass.config?.time_zone) return hass.config.time_zone;
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch (_) {
    return "UTC";
  }
}
var wallFormats = /* @__PURE__ */ new Map();
function wallClock(zone, date) {
  let fmt = wallFormats.get(zone);
  if (fmt === void 0) {
    try {
      fmt = new Intl.DateTimeFormat("en-US", {
        timeZone: zone,
        hourCycle: "h23",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      });
    } catch (_) {
      fmt = null;
    }
    wallFormats.set(zone, fmt);
  }
  if (!fmt) {
    return { weekday: WEEKDAYS[date.getDay()], seconds: date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds() };
  }
  const parts = Object.fromEntries(fmt.formatToParts(date).map((p) => [p.type, p.value]));
  const hour = Number(parts.hour) % 24;
  return {
    weekday: String(parts.weekday).slice(0, 3).toLowerCase(),
    seconds: hour * 3600 + Number(parts.minute) * 60 + Number(parts.second)
  };
}
function timeOfDay(value) {
  if (typeof value !== "string") return null;
  const parts = value.split(":");
  if (parts.length < 2 || parts.length > 3 || !parts.every((p) => /^\d+$/.test(p))) return null;
  const [h, m, s = 0] = parts.map(Number);
  if (h > 23 || m > 59 || s > 59) return null;
  return h * 3600 + m * 60 + s;
}
function checkTime(c, hass, now = /* @__PURE__ */ new Date()) {
  const wall = wallClock(conditionTimeZone(hass), now);
  if (Array.isArray(c.weekdays) && c.weekdays.length > 0 && !c.weekdays.includes(wall.weekday)) return false;
  if (!c.after && !c.before) return true;
  const after = c.after ? timeOfDay(c.after) : null;
  const before = c.before ? timeOfDay(c.before) : null;
  const t = wall.seconds;
  if (after !== null && before !== null) {
    if (before < after) return t >= after || t <= before;
    return t >= after && t <= before;
  }
  if (after !== null) return t >= after;
  if (before !== null) return t <= before;
  return true;
}
var personOfUser = /* @__PURE__ */ new Map();
function viewerPersonId(hass) {
  const userId = hass?.user?.id;
  const states = hass?.states;
  if (!userId || !states) return void 0;
  const cached = personOfUser.get(userId);
  if (cached && states[cached]?.attributes?.user_id === userId) return cached;
  for (const id of Object.keys(states)) {
    if (domainOf(id) === "person" && states[id]?.attributes?.user_id === userId) {
      personOfUser.set(userId, id);
      return id;
    }
  }
  return void 0;
}
function viewerPerson(hass) {
  const id = viewerPersonId(hass);
  return id ? hass.states[id] : void 0;
}
var TARGET_KEYS = ["entity_id", "device_id", "area_id", "floor_id", "label_id"];
var isIdList = (v) => typeof v === "string" || Array.isArray(v) && v.every((x) => typeof x === "string");
function isTarget(t, allowExclude = true) {
  return isObject(t) && Object.entries(t).every(([k, v]) => k === "exclude" ? allowExclude && isTarget(v, false) : TARGET_KEYS.includes(k) && isIdList(v));
}
var zoneCache = /* @__PURE__ */ new WeakMap();
function targetZones(hass, target) {
  const entities = hass.entities || {};
  const devices = hass.devices || {};
  const areas = hass.areas || {};
  const cached = zoneCache.get(target);
  if (cached && cached.entities === entities && cached.devices === devices && cached.areas === areas) {
    return cached.zones.filter((id) => id in hass.states);
  }
  const zones = resolveTargetZones(hass, target, entities, devices, areas);
  zoneCache.set(target, { entities, devices, areas, zones });
  return zones.filter((id) => id in hass.states);
}
function resolveTargetZones(hass, target, entities, devices, areas) {
  const ids = (v) => ensureArray(v) || [];
  const zoneIds = /* @__PURE__ */ new Set([
    ...Object.keys(entities).filter((id) => domainOf(id) === "zone"),
    ...Object.keys(hass.states).filter((id) => domainOf(id) === "zone")
  ]);
  const resolve = (t) => {
    const out = new Set(ids(t.entity_id).filter((id) => domainOf(id) === "zone"));
    const areaIds = new Set(ids(t.area_id));
    for (const floor of ids(t.floor_id)) {
      for (const [areaId, area] of Object.entries(areas)) if (area?.floor_id === floor) areaIds.add(areaId);
    }
    const deviceIds = new Set(ids(t.device_id));
    const labels = new Set(ids(t.label_id));
    for (const [areaId, area] of Object.entries(areas)) {
      if ((area?.labels || []).some((l) => labels.has(l))) areaIds.add(areaId);
    }
    for (const [deviceId, device] of Object.entries(devices)) {
      if ((device?.labels || []).some((l) => labels.has(l))) deviceIds.add(deviceId);
      if (device?.area_id && areaIds.has(device.area_id)) deviceIds.add(deviceId);
    }
    for (const id of zoneIds) {
      const entry = entities[id];
      if (!entry) continue;
      const area = entry.area_id || (entry.device_id ? devices[entry.device_id]?.area_id : void 0);
      if ((entry.labels || []).some((l) => labels.has(l)) || entry.device_id && deviceIds.has(entry.device_id) || area && areaIds.has(area)) {
        out.add(id);
      }
    }
    return out;
  };
  const zones = resolve(target);
  if (target.exclude) for (const id of resolve(target.exclude)) zones.delete(id);
  return [...zones];
}
function activeZoneState(hass, zoneId) {
  const stateObj = hass.states[zoneId];
  if (!stateObj || stateObj.attributes?.passive) return void 0;
  return zoneId === "zone.home" ? "home" : stateObj.attributes?.friendly_name;
}
function checkLocation(c, hass) {
  const stateObj = viewerPerson(hass);
  if (!stateObj) return false;
  if (c.locations?.includes(stateObj.state)) return true;
  if (c.away === true && stateObj.state === "not_home") return true;
  if (!isTarget(c.target)) return false;
  const zones = targetZones(hass, c.target);
  const inZones = stateObj.attributes?.in_zones;
  if (!Array.isArray(inZones) || inZones.length === 0) {
    return stateObj.state !== "not_home" && zones.some((z) => activeZoneState(hass, z) === stateObj.state);
  }
  if (c.match_mode === "active_zone") {
    const active = inZones.find((z) => activeZoneState(hass, z) === stateObj.state);
    return active !== void 0 && zones.includes(active);
  }
  return inZones.some((z) => zones.includes(z));
}
function checkUser(c, hass) {
  return c.users && hass.user?.id ? c.users.includes(hass.user.id) : false;
}
function checkViewColumns(c, ctx) {
  if (!ctx.max_columns) return true;
  return (c.min == null || ctx.max_columns >= c.min) && (c.max == null || ctx.max_columns <= c.max);
}
function matchesMedia(query) {
  try {
    return !!window.matchMedia && window.matchMedia(query).matches;
  } catch (_) {
    return false;
  }
}
function checkConditionsMet(conditions, hass, ctx = {}) {
  return conditions.every((c) => {
    if (!("condition" in c)) return checkState(c, hass, ctx);
    switch (c.condition) {
      case "view_columns":
        return checkViewColumns(c, ctx);
      case "time":
        return checkTime(c, hass, ctx.now);
      case "screen":
        return c.media_query ? matchesMedia(c.media_query) : false;
      case "user":
        return checkUser(c, hass);
      case "location":
        return checkLocation(c, hass);
      case "numeric_state":
        return checkNumericState(c, hass, ctx);
      case "and":
        return !c.conditions || checkConditionsMet(ensureArray(c.conditions), hass, ctx);
      case "not":
        return !c.conditions || !checkConditionsMet(ensureArray(c.conditions), hass, ctx);
      case "or":
        return !c.conditions || ensureArray(c.conditions).some((x) => checkConditionsMet([x], hass, ctx));
      default:
        return checkState(c, hass, ctx);
    }
  });
}
function checkLeaf(c, hass, ctx) {
  try {
    return checkConditionsMet([c], hass, ctx);
  } catch (_) {
    return false;
  }
}
function andOf(values) {
  let unknown = false;
  for (const v of values) {
    if (v === false) return false;
    if (v === void 0) unknown = true;
  }
  return unknown ? void 0 : true;
}
function orOf(values) {
  let unknown = false;
  for (const v of values) {
    if (v === true) return true;
    if (v === void 0) unknown = true;
  }
  return unknown ? void 0 : false;
}
function isLocallyEvaluableServerLeaf(c, states, ctx) {
  const type = "condition" in c ? c.condition : "state";
  if (type !== "state" && type !== "numeric_state") return false;
  if (!("entity_id" in c)) {
    const target = c.entity;
    return !!target && target in states;
  }
  if (typeof c.entity_id !== "string" || !(c.entity_id in states) || c.attribute !== void 0 || c.for !== void 0 || c.match !== void 0 || c.value_template !== void 0) {
    return false;
  }
  if (type === "numeric_state") {
    const bounds = [c.above, c.below].filter((b) => b !== void 0);
    return bounds.length > 0 && bounds.every((b) => typeof b === "number");
  }
  return !(ensureArray(c.state) || []).some(isEntityReference);
}
function evaluateLocally(conditions, hass, ctx = {}) {
  const node = (c) => {
    if ("enabled" in c && typeof c.enabled !== "boolean") return void 0;
    if (isLogicalCondition(c)) {
      if (c.conditions === void 0) return true;
      const values = logicalChildren(c).filter((x) => !isDisabledCondition(x)).map(node);
      if (c.condition === "or") return orOf(values);
      const all = andOf(values);
      return c.condition === "not" ? all === void 0 ? void 0 : !all : all;
    }
    if (isClientCondition(c) || isLocallyEvaluableServerLeaf(c, hass.states, ctx)) return checkLeaf(c, hass, ctx);
    return void 0;
  };
  return andOf(conditions.filter((c) => !isDisabledCondition(c)).map(node));
}
function splitConditionTree(conditions) {
  const subtrees = [];
  const addSubtree = (coreCondition, original, operator) => {
    const id = String(subtrees.length);
    subtrees.push({ id, coreCondition, original, operator });
    return (_client, server) => server[id];
  };
  const siblings = (children, operator) => {
    const server = [];
    const client = [];
    for (const child of children) {
      if (isDisabledCondition(child)) continue;
      (isServerCondition(child) ? server : client).push(child);
    }
    const nodes = [];
    if (server.length === 1) {
      nodes.push(addSubtree(toCoreCondition(server[0]), server, operator));
    } else if (server.length > 1) {
      nodes.push(addSubtree({ condition: operator, conditions: server.map(toCoreCondition) }, server, operator));
    }
    for (const child of client) nodes.push(build(child));
    return nodes;
  };
  const build = (c) => {
    if ("enabled" in c && typeof c.enabled !== "boolean") return () => void 0;
    if (isLogicalCondition(c)) {
      const children = logicalChildren(c);
      if (c.condition === "or") {
        const nodes2 = siblings(children, "or");
        return (cl, sv) => orOf(nodes2.map((n) => n(cl, sv)));
      }
      const nodes = siblings(children, "and");
      if (c.condition === "not") {
        return (cl, sv) => {
          const v = andOf(nodes.map((n) => n(cl, sv)));
          return v === void 0 ? void 0 : !v;
        };
      }
      return (cl, sv) => andOf(nodes.map((n) => n(cl, sv)));
    }
    if (isServerCondition(c)) return addSubtree(toCoreCondition(c), [c], "and");
    return (client) => client(c);
  };
  const roots = siblings(conditions, "and");
  return {
    subtrees,
    evaluate: (client, server) => andOf(roots.map((n) => n(client, server)))
  };
}
function collect(conditions, type) {
  const out = [];
  for (const c of conditions) {
    if ("conditions" in c && c.conditions) out.push(...collect(ensureArray(c.conditions), type));
    if (c.condition === type) out.push(c);
  }
  return out;
}
var connectionSupport = /* @__PURE__ */ new WeakMap();
function supportOf(connection) {
  let rec = connectionSupport.get(connection);
  if (!rec) {
    rec = { support: "unknown", listeners: /* @__PURE__ */ new Set() };
    connectionSupport.set(connection, rec);
    try {
      connection.addEventListener?.("ready", () => {
        if (rec.support === "no") rec.support = "unknown";
        for (const l of [...rec.listeners]) l();
      });
    } catch (_) {
    }
  }
  return rec;
}
var ConditionWatcher = class {
  constructor(onChange) {
    this._onChange = onChange;
    this._conditions = void 0;
    this._signature = void 0;
    this._subscribedSignature = void 0;
    this._hass = null;
    this._ctx = {};
    this._connection = null;
    this._split = null;
    this._server = {};
    this._errors = {};
    this._refused = /* @__PURE__ */ new Set();
    this._subscriptions = [];
    this._listeners = [];
    this._generation = 0;
    this._result = "unknown";
    this._stopped = false;
    this._unsubscribed = false;
    this._onReady = () => {
      if (this._stopped || !this._unsubscribed) return;
      this._resubscribe();
      if (this._onChange) this._onChange();
    };
  }
  // Take the current conditions and hass; subscribes again only when the
  // conditions say something else or Home Assistant's connection changed.
  observe(conditions, hass, ctx = {}) {
    this._stopped = false;
    this._hass = hass;
    this._ctx = ctx;
    if (conditions !== this._conditions) {
      this._conditions = conditions;
      this._signature = conditions ? JSON.stringify(conditions) : void 0;
    }
    const connection = hass?.connection || null;
    if (this._signature !== this._subscribedSignature || connection !== this._connection) {
      this._resubscribe();
    } else {
      this._recompute();
    }
  }
  get visible() {
    const conditions = this._conditions;
    if (!conditions || conditions.length === 0) return true;
    if (this._result !== "unknown") return this._result === "visible";
    if (!this._hass) return true;
    return evaluateLocally(conditions, this._hass, this._ctx) === true;
  }
  stop() {
    this._stopped = true;
    this._teardown();
    this._subscribedSignature = void 0;
    this._connection = null;
    this._result = "unknown";
  }
  _teardown() {
    this._generation += 1;
    for (const sub of this._subscriptions) {
      Promise.resolve(sub).then((unsub) => {
        if (typeof unsub === "function") unsub();
      }).catch(() => void 0);
    }
    this._subscriptions = [];
    for (const unsub of this._listeners) {
      try {
        unsub();
      } catch (_) {
      }
    }
    this._listeners = [];
    if (this._connection) supportOf(this._connection).listeners.delete(this._onReady);
    this._split = null;
    this._server = {};
    this._errors = {};
    this._refused = /* @__PURE__ */ new Set();
    this._unsubscribed = false;
  }
  _resubscribe() {
    this._teardown();
    const conditions = this._conditions;
    const hass = this._hass;
    this._connection = hass?.connection || null;
    this._subscribedSignature = this._signature;
    if (!conditions || !hass) {
      this._setResult("unknown");
      return;
    }
    const split = splitConditionTree(conditions);
    this._split = split;
    const generation = this._generation;
    const connection = this._connection;
    const canSubscribe = connection && typeof connection.subscribeMessage === "function";
    const rec = canSubscribe ? supportOf(connection) : null;
    if (rec) rec.listeners.add(this._onReady);
    for (const subtree of split.subtrees) {
      this._server[subtree.id] = void 0;
      if (!canSubscribe || rec.support === "no") {
        this._refused.add(subtree.id);
        this._unsubscribed = true;
        continue;
      }
      const sub = connection.subscribeMessage((msg) => {
        if (generation !== this._generation) return;
        if (msg && msg.error !== void 0) {
          this._server[subtree.id] = false;
          this._errors[subtree.id] = typeof msg.error === "string" ? msg.error : msg.error?.message || "error";
        } else {
          this._server[subtree.id] = msg ? msg.result : void 0;
          this._errors[subtree.id] = void 0;
        }
        this._changed();
      }, { type: "subscribe_condition", condition: subtree.coreCondition });
      Promise.resolve(sub).then(() => {
        rec.support = "yes";
      }, (err) => {
        if (generation !== this._generation) return;
        this._unsubscribed = true;
        if (REFUSALS.has(err?.code)) {
          if (err.code === UNKNOWN_COMMAND) rec.support = "no";
          this._refused.add(subtree.id);
          this._server[subtree.id] = void 0;
        } else {
          this._server[subtree.id] = false;
          this._errors[subtree.id] = err?.message || "error";
        }
        this._changed();
      });
      this._subscriptions.push(sub);
    }
    for (const c of collect(conditions, "screen")) {
      if (!c.media_query || !window.matchMedia) continue;
      try {
        const mql = window.matchMedia(c.media_query);
        const handler = () => this._changed();
        if (mql.addEventListener) {
          mql.addEventListener("change", handler);
          this._listeners.push(() => mql.removeEventListener("change", handler));
        } else if (mql.addListener) {
          mql.addListener(handler);
          this._listeners.push(() => mql.removeListener(handler));
        }
      } catch (_) {
      }
    }
    if (collect(conditions, "time").length) {
      let timer = null;
      const tick = () => {
        const now = Date.now();
        timer = setTimeout(() => {
          this._changed();
          tick();
        }, 6e4 - now % 6e4 + 500);
      };
      tick();
      this._listeners.push(() => clearTimeout(timer));
    }
    this._recompute();
  }
  // Something the browser cannot see coming changed (core answered, a media
  // query flipped, a minute passed): judged again and the card told.
  _changed() {
    this._recompute();
    if (this._onChange) this._onChange();
  }
  _recompute() {
    if (!this._split || !this._hass) {
      this._setResult("unknown");
      return;
    }
    const hass = this._hass;
    const ctx = this._ctx;
    if (Object.values(this._errors).some((e) => !!e)) {
      this._setResult("hidden");
      return;
    }
    const server = { ...this._server };
    for (const subtree of this._split.subtrees) {
      if (!this._refused.has(subtree.id)) continue;
      const values = subtree.original.map((c) => evaluateLocally([c], hass, ctx));
      server[subtree.id] = subtree.operator === "or" ? orOf(values) : andOf(values);
    }
    const value = this._split.evaluate((c) => checkLeaf(c, hass, ctx), server);
    this._setResult(value === void 0 ? "unknown" : value ? "visible" : "hidden");
  }
  _setResult(result) {
    this._result = result;
  }
};

// src/core/card-base.js
var TasksCardBase = class _TasksCardBase extends HTMLElement {
  // The shortest gap between two occurrences, in minutes — what a reopen
  // lead must stay below.  Must match _recurrence_interval_minutes in
  // __init__.py; tests/fixtures/recurrence_interval_cases.json is checked
  // against both.  A month counts as 28 days, a year as 365, and "weekly on
  // Mon + Thu" as the 3 days from Mon to Thu.
  static recurrenceIntervalMinutes(unit, value, weekdays = []) {
    const n = Math.max(1, value || 1);
    if (unit === "hours") return n * 60;
    const days = { days: 1, weeks: 7, months: 28, years: 365 }[unit];
    if (!days) return null;
    const wd = [...new Set(weekdays)].sort((a, b) => a - b);
    if (unit === "weeks" && wd.length > 1) {
      const gaps = wd.slice(1).map((d, i) => d - wd[i]);
      gaps.push(wd[0] + 7 - wd[wd.length - 1]);
      return Math.min(...gaps) * 1440;
    }
    return n * days * 1440;
  }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.addEventListener("focusout", () => {
      requestAnimationFrame(() => setTimeout(() => {
        if (!this._pendingRender || this.shadowRoot.activeElement) return;
        if (this._pointerIsDown) this._flushOnRelease = true;
        else this._render();
      }, 0));
    });
    this._pointerIsDown = false;
    this.shadowRoot.addEventListener("pointerdown", () => {
      this._pointerIsDown = true;
      const release = () => {
        this._pointerIsDown = false;
        window.removeEventListener("pointerup", release, true);
        window.removeEventListener("pointercancel", release, true);
        if (this._flushOnRelease) {
          this._flushOnRelease = false;
          setTimeout(() => {
            if (this._pendingRender && !this.shadowRoot.activeElement) this._render();
          }, 0);
        }
      };
      window.addEventListener("pointerup", release, true);
      window.addEventListener("pointercancel", release, true);
    }, true);
    this._config = { columns: [{}] };
    this._hass = null;
    this._lists = [];
    this._externalLists = [];
    this._columns = [];
    this._sourceDefaults = {};
    this._expandedTasks = /* @__PURE__ */ new Set();
    this._editingTaskId = null;
    this._editingSubTaskId = null;
    this._draggedTaskId = null;
    this._draggedColIdx = null;
    this._draggedTaskElement = null;
    this._touchClone = null;
    this._touchStartTimer = null;
    this._touchOffsetY = 0;
    this._draggedSubTaskId = null;
    this._subTouchClone = null;
    this._subTouchStartTimer = null;
    this._subTouchOffsetY = 0;
    this._lastTitleClick = null;
    this._initialized = false;
    this._extPollTimer = null;
    this._pendingRender = false;
    this._styleEl = null;
    this._justAddedTaskId = null;
    this._addInputRect = null;
    this._justAppearedTaskIds = null;
    this._filterAnimPending = false;
    this._weekPatternOverride = /* @__PURE__ */ new Map();
    this._yearPatternOverride = /* @__PURE__ */ new Map();
    this._generatingImage = /* @__PURE__ */ new Set();
    this._voiceActive = /* @__PURE__ */ new Map();
  }
  _defaultColState() {
    return { filter: "all", sortBy: "manual", sortOpen: false, tagFilters: /* @__PURE__ */ new Set(), personFilters: /* @__PURE__ */ new Set(), tasks: [], sections: [], newTaskTitle: "", newTaskDue: "", newTaskDueTime: "", taskSearchQuery: "", draft: null };
  }
  _t(key, ...args) {
    return _htText(this._localeCode(), key, args);
  }
  // After the user picks an option in a <select>, drop focus right away.
  // Otherwise the dropdown stays "highlighted" and the very next click
  // on a sibling control is consumed by the implicit focus transition
  // rather than by the new control's own change handler.  Defer to the
  // next microtask so any synchronous change handler runs first against
  // the still-focused element.
  _blurSelectOnChange(select) {
    select.addEventListener("change", () => {
      Promise.resolve().then(() => select.blur());
    });
  }
  // Format an ordinal day-of-month in the user's language: "1." in
  // German/most European, "1st"/"2nd"/"3rd"/"4th" in English.
  _domOrdinal(d) {
    const lang = this._localeCode();
    if (lang === "en" || lang.startsWith("en-") || lang === "en_US" || lang === "en_GB") {
      const mod100 = d % 100;
      if (mod100 >= 11 && mod100 <= 13) return `${d}th`;
      const last = d % 10;
      const suffix = last === 1 ? "st" : last === 2 ? "nd" : last === 3 ? "rd" : "th";
      return `${d}${suffix}`;
    }
    return `${d}.`;
  }
  set hass(hass) {
    const prev = this._hass;
    this._hass = hass;
    this._hassChanged();
    if (!this._initialized) {
      this._initialized = true;
      this._loadLists();
      return;
    }
    if (prev && hass) {
      if (this._watchHass(prev, hass)) return;
    }
    this._syncExtPollTimer();
  }
  // Whether a change Home Assistant reports concerns one of this card's
  // lists - then it is loaded again, and true says so. A card type watches
  // what it shows; this is a card of lists' way (a day plan has its own).
  _watchHass(prev, hass) {
    for (const col of this._sourceCols()) {
      if (col.entity_id) {
        if (prev.states?.[col.entity_id] !== hass.states?.[col.entity_id]) {
          this._bgUpdates = (this._bgUpdates || 0) + 1;
          this._loadAllTasks().finally(() => {
            this._bgUpdates = Math.max(0, (this._bgUpdates || 0) - 1);
          });
          return true;
        }
      }
      if (col.list_id) {
        const list = (this._lists || []).find((l) => l.id === col.list_id);
        const seid = list?.sensor_entity_id;
        if (seid && prev.states?.[seid] !== hass.states?.[seid]) {
          this._bgUpdates = (this._bgUpdates || 0) + 1;
          this._loadAllTasks().finally(() => {
            this._bgUpdates = Math.max(0, (this._bgUpdates || 0) - 1);
          });
          return true;
        }
      }
    }
    return false;
  }
  _syncExtPollTimer() {
    const hasExternal = this._sourceCols().some((c) => c.entity_id);
    if (hasExternal && !this._extPollTimer) {
      this._extPollTimer = setInterval(async () => {
        this._beforePoll();
        this._bgUpdates = (this._bgUpdates || 0) + 1;
        try {
          await this._loadAllTasks(true);
        } finally {
          this._bgUpdates = Math.max(0, (this._bgUpdates || 0) - 1);
        }
      }, 3e4);
    } else if (!hasExternal && this._extPollTimer) {
      clearInterval(this._extPollTimer);
      this._extPollTimer = null;
    }
  }
  // --- Safe DOM helpers ---
  _el(tag, attrs = {}, children = []) {
    const el = document.createElement(tag);
    for (const [key, val] of Object.entries(attrs)) {
      if (key === "className") {
        el.className = val;
      } else if (key === "textContent") {
        el.textContent = val;
      } else if (key.startsWith("on")) {
        el.addEventListener(key.slice(2).toLowerCase(), val);
      } else if (key === "checked") {
        el.checked = val;
      } else if (key === "draggable") {
        el.draggable = val;
      } else if (key === "value") {
        el.value = val;
      } else if (key === "disabled") {
        el.disabled = val;
      } else if (key === "rows") {
        el.rows = val;
      } else if (key === "type") {
        el.type = val;
      } else if (key === "placeholder") {
        el.placeholder = val;
      } else if (key === "title") {
        el.title = val;
      } else if (key === "htmlFor") {
        el.htmlFor = val;
      } else if (key === "innerHTML") {
        el.innerHTML = val;
      } else {
        el.setAttribute(key, val);
      }
    }
    for (const child of children) {
      if (typeof child === "string") {
        el.appendChild(document.createTextNode(child));
      } else if (child) {
        el.appendChild(child);
      }
    }
    return el;
  }
  // --- Data methods ---
  // `rethrow` is for callers that have to tell a refusal from our own 5s
  // race: the backend saying no means the action did not happen, a timeout
  // means we stopped waiting and it may well have happened anyway.
  async _callWs(type, data = {}, { rethrow = false } = {}) {
    if (!this._hass) return null;
    try {
      const timeout = new Promise(
        (_, reject) => setTimeout(() => reject(new Error(WS_TIMEOUT)), 5e3)
      );
      return await Promise.race([
        this._hass.callWS({ type, ...data }),
        timeout
      ]);
    } catch (err) {
      console.warn(`WS call ${type} failed:`, err.message);
      if (rethrow) throw err;
      return null;
    }
  }
  _isWsTimeout(err) {
    return !!err && err.message === WS_TIMEOUT;
  }
  // --- External entity routing helpers ---
  /**
   * Schedule a delayed reload for an external column.
   * External providers have latency — the entity may not reflect changes
   * immediately after a service call.  Callers should apply optimistic
   * local updates first so the UI responds instantly; this method only
   * schedules a background reload to pick up the confirmed provider state.
   */
  _reloadExternal(colIdx) {
    setTimeout(() => {
      this._beforeExternalReload(colIdx);
      this._loadAllTasks();
    }, 1500);
  }
  _isExternalCol(colIdx) {
    return !!this._sourceCol(colIdx)?.entity_id;
  }
  _colEntityId(colIdx) {
    return this._sourceCol(colIdx)?.entity_id;
  }
  _getExternalListInfo(colIdx) {
    if (!this._isExternalCol(colIdx)) return null;
    const entityId = this._colEntityId(colIdx);
    return (this._externalLists || []).find((l) => l.entity_id === entityId) || null;
  }
  _colSupportsDueTime(colIdx) {
    if (!this._isExternalCol(colIdx)) return true;
    return listSupportsDueTime(this._getExternalListInfo(colIdx));
  }
  _colSupportedFeatures(colIdx) {
    if (!this._isExternalCol(colIdx)) return -1;
    return this._getExternalListInfo(colIdx)?.supported_features ?? 0;
  }
  _colCapabilities(colIdx) {
    return this._getExternalListInfo(colIdx)?.capabilities ?? (this._isExternalCol(colIdx) ? {} : null);
  }
  /**
   * Route a task update to the correct backend.
   * For native columns: single WS call to home_tasks/update_task.
   * For external columns: routed through the backend adapter (handles
   * provider-specific sync + overlay for unsynced fields).
   */
  async _updateTaskRouted(colIdx, taskId, fields, { rethrow = false } = {}) {
    const draft = this._draftFor(colIdx, taskId);
    if (draft) {
      Object.assign(draft, fields);
      if (Array.isArray(fields.assigned_persons)) draft.assigned_person = fields.assigned_persons[0] || null;
      this._render();
      return;
    }
    if (!this._isExternalCol(colIdx)) {
      return this._callWs("home_tasks/update_task", {
        list_id: this._colListId(colIdx),
        task_id: taskId,
        ...fields
      }, { rethrow });
    }
    const result = await this._callWs("home_tasks/update_external_task", {
      entity_id: this._colEntityId(colIdx),
      task_uid: taskId,
      ...fields
    }, { rethrow });
    if (result?.uid && String(result.uid) !== String(taskId)) this._taskIdChanged(colIdx, taskId, result.uid);
  }
  // A task of the column has a new id: the card holds it under that from now on.
  _taskIdChanged(colIdx, oldId, newId) {
    const task = (this._columns[colIdx]?.tasks || []).find((t) => String(t.id) === String(oldId));
    if (task) task.id = newId;
    const oldKey = this._taskStateKey(oldId, colIdx);
    const newKey = this._taskStateKey(newId, colIdx);
    if (this._expandedTasks.delete(oldKey)) this._expandedTasks.add(newKey);
    if (this._editingTaskId === oldKey) this._editingTaskId = newKey;
    this._onTaskIdChanged(colIdx, oldId, newId);
  }
  // The column's draft (show_add_details) when taskId is its id, else null.
  // A detail field that saves on its own must keep a draft's edits on it.
  _draftFor(colIdx, taskId) {
    const draft = this._columns[colIdx]?.draft;
    return draft && taskId === draft.id ? draft : null;
  }
  async _deleteTaskCmd(colIdx, taskId, { rethrow = false } = {}) {
    if (this._isExternalCol(colIdx)) {
      try {
        await this._hass.callService("todo", "remove_item", {
          item: taskId
        }, { entity_id: this._colEntityId(colIdx) });
      } catch (err) {
        console.warn("Failed to delete external task:", err);
        if (rethrow) throw err;
        return;
      }
      await this._callWs("home_tasks/delete_external_overlay", {
        entity_id: this._colEntityId(colIdx),
        task_uid: taskId
      });
    } else {
      await this._callWs("home_tasks/delete_task", {
        list_id: this._colListId(colIdx),
        task_id: taskId
      }, { rethrow });
    }
  }
  _showError(message) {
    const root = this.shadowRoot;
    if (!root) return;
    const existing = root.querySelector(".toast-error");
    if (existing) existing.remove();
    const toast = this._el("div", { className: "toast-error", textContent: message });
    root.appendChild(toast);
    setTimeout(() => toast.remove(), 4e3);
  }
  // A card is the only place auto_generate_image and the ai_task entity are
  // configured, but the background queue has to work without one being open.
  // Whenever a card with the option loads, it hands both to the backend:
  // once card-wide as the fallback, and to every list it shows as that
  // list's own - so a task is always drawn with the prefix of its list,
  // and a second dashboard with another style cannot overwrite it.
  async _syncImageGenerationConfig() {
    if (!this._hass || !this._config) return;
    const wanted = (this._sourceCols() || []).filter(
      (c) => c.auto_generate_image === true && c.show_images === true && (c.list_id || c.entity_id)
    );
    if (!wanted.length) return;
    const own = imageSettingsForLists(this);
    try {
      if (own) {
        await this._hass.callWS({ type: "home_tasks/sync_image_config", ...own });
      }
      for (const col of wanted) {
        const info = listInfoFor(this, col);
        const change = {};
        if (!(info && info.auto_generate_images === true)) change.auto_generate_images = true;
        if (own && !(info && info.ai_task_entity_id === own.ai_task_entity_id && info.prompt_prefix === own.prompt_prefix)) {
          Object.assign(change, own);
        }
        if (!Object.keys(change).length) continue;
        await this._hass.callWS({
          type: "home_tasks/set_list_settings",
          ...col.entity_id ? { entity_id: col.entity_id } : { list_id: col.list_id },
          ...change
        });
        if (info) Object.assign(info, change);
      }
    } catch (e) {
      console.warn("Could not sync automatic image generation:", e);
    }
  }
  async _loadLists() {
    const [nativeResult, externalResult] = await Promise.all([
      this._callWs("home_tasks/get_lists"),
      this._callWs("home_tasks/get_external_lists"),
      // What the card type needs besides the lists: a day plan its plan,
      // a card of lists the plans it can offer "Plan for…" with.
      this._loadOwnData()
    ]);
    if (nativeResult && Array.isArray(nativeResult.lists)) {
      this._lists = nativeResult.lists;
    }
    this._externalLists = externalResult && Array.isArray(externalResult.external_lists) ? externalResult.external_lists.filter((l) => l.linked) : [];
    if (nativeResult === null || externalResult === null || this._bootIncomplete()) {
      this._scheduleListsRetry();
    } else {
      this._listsRetryCount = 0;
      if (this._listsRetryTimer) {
        clearTimeout(this._listsRetryTimer);
        this._listsRetryTimer = null;
      }
    }
    this._syncImageGenerationConfig();
    await this._afterListsLoaded();
  }
  _scheduleListsRetry() {
    const delays = [2e3, 5e3, 1e4, 3e4, 6e4, 6e4, 6e4, 6e4];
    const attempt = this._listsRetryCount || 0;
    if (attempt >= delays.length || this._listsRetryTimer) return;
    this._listsRetryCount = attempt + 1;
    this._listsRetryTimer = setTimeout(() => {
      this._listsRetryTimer = null;
      if (!this.isConnected) return;
      this._bgUpdates = (this._bgUpdates || 0) + 1;
      this._loadLists().finally(() => {
        this._bgUpdates = Math.max(0, (this._bgUpdates || 0) - 1);
      });
    }, delays[attempt]);
  }
  // What a new task on this list starts with. Only external columns need it:
  // the native path draws the task the store hands back, while the external
  // one shows a placeholder for a moment and would otherwise show a task
  // without the tags and priority it is about to get.
  async _loadListDefaults(entityId) {
    if (this._sourceDefaults[entityId] !== void 0) return;
    this._sourceDefaults[entityId] = null;
    const r = await this._callWs("home_tasks/get_defaults", { entity_id: entityId });
    this._sourceDefaults[entityId] = r && r.defaults || null;
  }
  // Read the tasks of the card's lists again and draw the card. *quiet*: a
  // look in the background (a sensor changed, the poll) - a card type may
  // leave the card as it is when it finds nothing new (the day plan does).
  async _loadAllTasks(quiet = false) {
    await this._loadColumnTasks();
    this._render();
  }
  // Returns how many of a day plan's lists came back different from what
  // the card held (0 for a card of lists, which renders after every load).
  async _loadColumnTasks() {
    const states = this._columns;
    const sources = this._sourceStamps();
    let changed = 0;
    const content = (cs) => JSON.stringify([cs.tasks, cs.sections, cs.tagCatalog]);
    await Promise.all(this._sourceCols().map(async (col, i) => {
      const cs = states[i];
      if (!cs) return;
      const stamp = sources ? sources[i] && sources[i].stamp : void 0;
      if (sources && cs.loaded && !cs.stale && stamp !== void 0 && cs.stamp === stamp) return;
      cs.stale = false;
      const held = sources ? content(cs) : null;
      const kept = sources ? { tasks: cs.tasks, sections: cs.sections, tagCatalog: cs.tagCatalog } : null;
      if (col.entity_id) {
        this._loadListDefaults(col.entity_id);
        const r = await this._callWs("home_tasks/get_external_tasks", {
          entity_id: col.entity_id,
          ..._detailFieldOn(col, "sub_tasks") ? {} : { sub_tasks_as_tasks: true }
        });
        cs.tasks = r?.tasks ?? [];
        cs.sections = r?.sections ?? [];
        cs.tagCatalog = r?.tag_catalog ?? [];
        cs.reopenOnComplete = r?.reopen_on_complete === true;
        cs.loaded = !!r;
      } else if (col.list_id) {
        const r = await this._callWs("home_tasks/get_tasks", { list_id: col.list_id });
        cs.tasks = r?.tasks ?? [];
        cs.sections = r?.sections ?? [];
        cs.tagCatalog = r?.tag_catalog ?? [];
        cs.reopenLead = r?.reopen_lead ?? 0;
        cs.reopenOnComplete = r?.reopen_on_complete === true;
        cs.loaded = !!r;
      } else {
        cs.tasks = [];
        cs.sections = [];
      }
      if (sources) {
        cs.stamp = stamp;
        if (content(cs) !== held) changed += 1;
        else Object.assign(cs, kept);
      }
    }));
    return changed;
  }
  _colListId(colIdx) {
    return this._sourceCol(colIdx)?.list_id;
  }
  // Whether the column's list takes part in the cross-list image pool. The
  // backend decides what is actually stored; the card asks the same question
  // so its optimistic update does not show an image that will never arrive.
  _colSharesImages(colIdx) {
    const col = this._sourceCol(colIdx);
    if (!col) return false;
    const info = col.entity_id ? (this._externalLists || []).find((l) => l.entity_id === col.entity_id) : (this._lists || []).find((l) => l.id === col.list_id);
    return info ? info.share_images !== false : true;
  }
  // Identity of the list a column shows, for deciding which columns hold the
  // same task. Task ids are only unique within a list — external providers
  // hand out their own uids and two of them can collide — so anything that
  // patches "this task everywhere" must compare source, not just id.
  _colSourceKey(colIdx) {
    const col = this._sourceCol(colIdx);
    if (!col) return null;
    if (col.entity_id) return `ext:${col.entity_id}`;
    if (col.list_id) return `native:${col.list_id}`;
    return null;
  }
  // Wrapper around the toggle logic: ticking off a task you searched for
  // ends the search, so the section view comes back instead of leaving you
  // on a result that is now done. Only when the task was really completed —
  // _toggleTaskCore returns false when the confirm_complete prompt was
  // cancelled, and throwing away what the user typed on a tap they just
  // took back is the opposite of helpful. Reopening keeps the search: the
  // list you were looking through is still the list you want.
  async _toggleTask(taskId, completed, colIdx) {
    const cs = this._columns[colIdx];
    const wasSearching = !!this._activeSearchQuery(colIdx);
    const toggled = await this._toggleTaskCore(taskId, completed, colIdx);
    if (wasSearching && toggled && !completed) {
      cs.taskSearchQuery = "";
      cs.newTaskTitle = "";
      this._render();
    }
  }
  // Returns whether the task actually changed state (false = the user
  // cancelled the confirm_complete prompt).
  async _toggleTaskCore(taskId, completed, colIdx) {
    const col = this._sourceCol(colIdx);
    const cs = this._columns[colIdx];
    const newCompleted = !completed;
    const task = cs.tasks.find((t) => t.id === taskId);
    const hasRecurrence = task && task.recurrence_enabled && task.recurrence_unit;
    if (newCompleted && col.confirm_complete === true) {
      const ok = await this._confirmDialog(
        this._t("confirm_complete_msg", task ? task.title : ""),
        this._t("confirm_complete_ok")
      );
      if (!ok) {
        this._render();
        return false;
      }
    }
    if (newCompleted && col.auto_delete_completed && !hasRecurrence) {
      await this._deleteTask(taskId, colIdx);
      return true;
    }
    const before = this._captureListFlip(colIdx);
    if (this._isExternalCol(colIdx) && task) {
      if (newCompleted && hasRecurrence) {
        await this._updateTaskRouted(colIdx, taskId, { completed: newCompleted });
        await this._reloadExternal(colIdx);
        this._applyFlip(before, colIdx, 0.28);
        return true;
      }
      task.completed = newCompleted;
      this._render();
      this._applyFlip(before, colIdx, 0.28);
      await this._updateTaskRouted(colIdx, taskId, { completed: newCompleted });
      this._reloadExternal(colIdx);
    } else {
      await this._updateTaskRouted(colIdx, taskId, { completed: newCompleted });
      await this._loadAllTasks();
      this._applyFlip(before, colIdx, 0.28);
    }
    return true;
  }
  async _updateTaskTitle(taskId, title, colIdx) {
    if (!title.trim()) return;
    const task = this._columns[colIdx]?.tasks?.find((t) => t.id === taskId);
    if (task) task.title = title.trim();
    this._editingTaskId = null;
    this._render();
    await this._updateTaskRouted(colIdx, taskId, { title: title.trim() });
    if (this._isExternalCol(colIdx)) this._reloadExternal(colIdx);
  }
  async _updateTaskNotes(taskId, notes, colIdx) {
    const task = this._columns[colIdx]?.tasks?.find((t) => t.id === taskId);
    if (task) task.notes = notes;
    await this._updateTaskRouted(colIdx, taskId, { notes });
  }
  async _updateTaskDue(taskId, dueDate, dueTime, colIdx) {
    const task = this._columns[colIdx]?.tasks?.find((t) => t.id === taskId);
    if (task) {
      task.due_date = dueDate || null;
      task.due_time = dueDate ? dueTime || null : null;
    }
    await this._updateTaskRouted(colIdx, taskId, {
      due_date: dueDate || null,
      due_time: dueDate ? dueTime || null : null
    });
    if (this._isExternalCol(colIdx)) {
      this._reloadExternal();
    }
  }
  async _deleteTask(taskId, colIdx) {
    const taskEl = this.shadowRoot.querySelector(
      `.task[data-task-id="${CSS.escape(String(taskId))}"]`
    );
    if (taskEl) {
      const before = this._captureListFlip(colIdx);
      before.delete(String(taskId));
      await new Promise((resolve) => {
        taskEl.style.transition = "opacity 0.18s ease, transform 0.18s ease";
        taskEl.style.opacity = "0";
        taskEl.style.transform = "scale(0.95)";
        taskEl.addEventListener("transitionend", resolve, { once: true });
        setTimeout(resolve, 250);
      });
      const cs = this._columns[colIdx];
      if (cs?.tasks) cs.tasks = cs.tasks.filter((t) => String(t.id) !== String(taskId));
      this._taskGoneLocally(taskId, colIdx);
      this._expandedTasks.delete(this._taskStateKey(taskId, colIdx));
      this._render();
      this._applyFlip(before, colIdx, 0.22);
      await this._deleteTaskCmd(colIdx, taskId);
      this._afterDeleteSent();
      await this._loadAllTasks();
    } else {
      await this._deleteTaskCmd(colIdx, taskId);
      this._expandedTasks.delete(this._taskStateKey(taskId, colIdx));
      await this._loadAllTasks();
    }
  }
  async _addSubTask(taskId, colIdx) {
    const title = this._t("new_sub_item");
    const tempId = "_pending_sub_" + Date.now();
    const cs = this._columns[colIdx];
    const task = cs.tasks.find((t) => t.id === taskId);
    if (task) {
      if (!task.sub_items) task.sub_items = [];
      task.sub_items.push({ id: tempId, title, completed: false });
      this._editingSubTaskId = tempId;
      this._render();
    }
    let result;
    if (this._isExternalCol(colIdx)) {
      result = await this._callWs("home_tasks/add_external_sub_task", {
        entity_id: this._colEntityId(colIdx),
        task_uid: taskId,
        title
      });
    } else {
      result = await this._callWs("home_tasks/add_sub_task", {
        list_id: this._colListId(colIdx),
        task_id: taskId,
        title
      });
    }
    if (result && task) {
      const sub = task.sub_items.find((s) => s.id === tempId);
      if (sub) sub.id = result.id;
      if (this._editingSubTaskId === tempId) {
        this._editingSubTaskId = result.id;
      }
      const root = this.shadowRoot;
      const editedInput = root?.querySelector(`[data-focus-key="sub_title_${CSS.escape(tempId)}"]`);
      if (editedInput) editedInput.setAttribute("data-focus-key", `sub_title_${result.id}`);
      const subEl = root?.querySelector(`.sub-task[data-sub-task-id="${CSS.escape(tempId)}"]`);
      if (subEl) subEl.dataset.subTaskId = result.id;
    }
  }
  async _toggleSubTask(taskId, subItemId, completed, colIdx) {
    const task = this._columns[colIdx]?.tasks?.find((t) => t.id === taskId);
    const sub = task?.sub_items?.find((s) => s.id === subItemId);
    if (sub) sub.completed = !completed;
    this._render();
    if (this._isExternalCol(colIdx)) {
      await this._callWs("home_tasks/update_external_sub_task", {
        entity_id: this._colEntityId(colIdx),
        task_uid: taskId,
        sub_task_id: subItemId,
        completed: !completed
      });
    } else {
      await this._callWs("home_tasks/update_sub_task", {
        list_id: this._colListId(colIdx),
        task_id: taskId,
        sub_task_id: subItemId,
        completed: !completed
      });
    }
  }
  async _updateSubTaskTitle(taskId, subItemId, title, colIdx) {
    if (!title.trim()) return;
    const task = this._columns[colIdx]?.tasks?.find((t) => t.id === taskId);
    const sub = task?.sub_items?.find((s) => s.id === subItemId);
    if (sub) sub.title = title.trim();
    this._editingSubTaskId = null;
    this._render();
    if (this._isExternalCol(colIdx)) {
      await this._callWs("home_tasks/update_external_sub_task", {
        entity_id: this._colEntityId(colIdx),
        task_uid: taskId,
        sub_task_id: subItemId,
        title: title.trim()
      });
    } else {
      await this._callWs("home_tasks/update_sub_task", {
        list_id: this._colListId(colIdx),
        task_id: taskId,
        sub_task_id: subItemId,
        title: title.trim()
      });
    }
  }
  async _deleteSubTask(taskId, subItemId, colIdx) {
    const task = this._columns[colIdx]?.tasks?.find((t) => t.id === taskId);
    if (task?.sub_items) {
      task.sub_items = task.sub_items.filter((s) => s.id !== subItemId);
    }
    this._render();
    if (this._isExternalCol(colIdx)) {
      await this._callWs("home_tasks/delete_external_sub_task", {
        entity_id: this._colEntityId(colIdx),
        task_uid: taskId,
        sub_task_id: subItemId
      });
    } else {
      await this._callWs("home_tasks/delete_sub_task", {
        list_id: this._colListId(colIdx),
        task_id: taskId,
        sub_task_id: subItemId
      });
    }
  }
  async _reorderSubTasks(taskId, subTaskIds, colIdx) {
    if (this._isExternalCol(colIdx)) {
      await this._callWs("home_tasks/reorder_external_sub_tasks", {
        entity_id: this._colEntityId(colIdx),
        task_uid: taskId,
        sub_task_ids: subTaskIds
      });
    } else {
      await this._callWs("home_tasks/reorder_sub_tasks", {
        list_id: this._colListId(colIdx),
        task_id: taskId,
        sub_task_ids: subTaskIds
      });
    }
    const tasks = this._columns[colIdx]?.tasks;
    if (tasks) {
      const task = tasks.find((t) => t.id === taskId);
      if (task && task.sub_items) {
        const idToSub = Object.fromEntries(task.sub_items.map((s) => [s.id, s]));
        task.sub_items = subTaskIds.map((id) => idToSub[id]).filter(Boolean);
      }
    }
  }
  // Apply pending section_id changes to tasks that crossed a section header
  // during the drag, then persist the new order. Tasks dropped under the
  // global Done header keep their original section_id so reactivation
  // returns them to the right bucket.
  async _applySectionChangesAndReorder(colIdx, sectionedOrder, draggedId = null) {
    const cs = this._columns[colIdx];
    const tasksById = new Map((cs.tasks || []).map((t) => [t.id, t]));
    const knownSectionIds = new Set((cs.sections || []).map((s) => s.id));
    const isExternal = this._isExternalCol(colIdx);
    const updates = [];
    for (const { taskId, sectionId } of sectionedOrder) {
      const task = tasksById.get(taskId);
      if (!task) continue;
      if (sectionId === "__done__") continue;
      const targetSectionId = sectionId && knownSectionIds.has(sectionId) ? sectionId : null;
      const currentSectionId = task.section_id || null;
      if (targetSectionId !== currentSectionId) {
        updates.push({ taskId, section_id: targetSectionId });
      }
    }
    for (const u of updates) {
      try {
        await this._saveSectionId(colIdx, u.taskId, u.section_id);
      } catch (err) {
        this._showError(`Section update failed: ${err.message || err}`);
      }
    }
    const visibleOrder = sectionedOrder.map((p) => p.taskId);
    const fullOrder = this._mergeHiddenTasks(colIdx, visibleOrder, draggedId);
    await this._reorderTasks(fullOrder, colIdx);
  }
  // A task's section: ours alone, so on a linked list it lives in the
  // overlay, never at the provider.
  async _saveSectionId(colIdx, taskId, sectionId) {
    const draft = this._draftFor(colIdx, taskId);
    if (draft) {
      draft.section_id = sectionId;
      return;
    }
    if (this._isExternalCol(colIdx)) {
      await this._callWs("home_tasks/update_external_overlay", {
        entity_id: this._colEntityId(colIdx),
        task_uid: taskId,
        section_id: sectionId
      });
    } else {
      await this._callWs("home_tasks/update_task", {
        list_id: this._colListId(colIdx),
        task_id: taskId,
        section_id: sectionId
      });
    }
  }
  async _reorderTasks(taskIds, colIdx) {
    if (this._isExternalCol(colIdx)) {
      await this._callWs("home_tasks/reorder_external_tasks", {
        entity_id: this._colEntityId(colIdx),
        task_uids: taskIds
      });
    } else {
      const listId = this._colListId(colIdx);
      if (!listId) return;
      await this._callWs("home_tasks/reorder_tasks", {
        list_id: listId,
        task_ids: taskIds
      });
    }
    await this._loadAllTasks();
  }
  async _moveTask(srcColIdx, tgtColIdx, taskId, targetTaskIds) {
    const srcIsExternal = this._isExternalCol(srcColIdx);
    const tgtIsExternal = this._isExternalCol(tgtColIdx);
    const payload = { task_id: taskId };
    if (srcIsExternal) {
      payload.source_entity_id = this._colEntityId(srcColIdx);
    } else {
      payload.source_list_id = this._colListId(srcColIdx);
    }
    if (tgtIsExternal) {
      payload.target_entity_id = this._colEntityId(tgtColIdx);
    } else {
      payload.target_list_id = this._colListId(tgtColIdx);
    }
    if (!payload.source_list_id && !payload.source_entity_id) {
      this._showError("Cannot move task: source list not configured");
      await this._loadAllTasks();
      return;
    }
    if (!payload.target_list_id && !payload.target_entity_id) {
      this._showError("Cannot move task: target list not configured");
      await this._loadAllTasks();
      return;
    }
    const dropped = this._getOrderWithSectionFromDom(tgtColIdx).find((p) => String(p.taskId) === String(taskId));
    if (dropped && dropped.sectionId !== "__done__") payload.section = dropped.sectionId;
    if (!await this._execMove(payload)) {
      await this._loadAllTasks();
      if (srcIsExternal || tgtIsExternal) this._reloadExternal();
      return;
    }
    if (targetTaskIds.length > 0) {
      if (tgtIsExternal) {
        await this._callWs("home_tasks/reorder_external_tasks", {
          entity_id: this._colEntityId(tgtColIdx),
          task_uids: targetTaskIds
        });
      } else {
        await this._callWs("home_tasks/reorder_tasks", {
          list_id: this._colListId(tgtColIdx),
          task_ids: targetTaskIds
        });
      }
    }
    await this._loadAllTasks();
    if (srcIsExternal || tgtIsExternal) {
      this._reloadExternal();
    }
  }
  // --- Filter & Sort ---
  _preFilteredTasks(colIdx) {
    const cs = this._columns[colIdx];
    const col = this._sourceCol(colIdx);
    let tasks = cs.tasks;
    const preAssignees = col.filters?.assignees;
    const preLabels = col.filters?.labels;
    if (preAssignees && preAssignees.length > 0) {
      const set = new Set(this._presetAssignees(col));
      tasks = tasks.filter((t) => {
        const people = _assignees(t);
        return people.length === 0 ? set.has(UNASSIGNED) : people.some((p) => set.has(p));
      });
    }
    if (preLabels && preLabels.length > 0) {
      const set = new Set(preLabels);
      tasks = tasks.filter((t) => t.tags && t.tags.some((tag) => set.has(tag)));
    }
    return tasks;
  }
  // A column's preset assignees with "current user" put in as the person of
  // the user viewing the dashboard - left out for a user who has none.
  _presetAssignees(col) {
    const preset = col?.filters?.assignees || [];
    if (!preset.includes(CURRENT_USER)) return preset;
    const me = viewerPersonId(this._hass);
    return [...new Set(preset.flatMap((v) => v === CURRENT_USER ? me ? [me] : [] : [v]))];
  }
  _filteredTasks(colIdx) {
    const cs = this._columns[colIdx];
    const baseTasks = this._preFilteredTasks(colIdx);
    let tasks;
    switch (cs.filter) {
      case "open":
        tasks = baseTasks.filter((t) => !t.completed);
        break;
      case "done":
        tasks = baseTasks.filter((t) => t.completed);
        break;
      case "due_soon": {
        const col = this._sourceCol(colIdx);
        const days = col.due_soon_days ?? 7;
        const hideOverdue = col.hide_overdue === true;
        tasks = baseTasks.filter(
          (t) => !t.completed && t.due_date && (!hideOverdue && this._isDueDateOverdue(t.due_date) || this._isDueDateWithinDays(t.due_date, days))
        );
        break;
      }
      case "overdue":
        tasks = baseTasks.filter((t) => !t.completed && t.due_date && this._isDueDateOverdue(t.due_date));
        break;
      default:
        tasks = baseTasks;
    }
    if (cs.tagFilters.size > 0) {
      tasks = tasks.filter((t) => t.tags && t.tags.some((tag) => cs.tagFilters.has(tag)));
    }
    if (cs.personFilters.size > 0) {
      tasks = tasks.filter((t) => _assignees(t).some((p) => cs.personFilters.has(p)));
    }
    const cmp = this._buildSortComparator(colIdx);
    const overdueFirst = this._sourceCol(colIdx)?.overdue_first === true;
    const overdue = (t) => overdueFirst && !t.completed && this._isDueDateOverdue(t.due_date);
    return tasks.slice().sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const oa = overdue(a), ob = overdue(b);
      if (oa !== ob) return oa ? -1 : 1;
      if (oa) {
        const da = a.due_date + "T" + (a.due_time || "00:00");
        const db = b.due_date + "T" + (b.due_time || "00:00");
        if (da !== db) return da < db ? -1 : 1;
      }
      return cmp(a, b);
    });
  }
  _buildSortComparator(colIdx) {
    const sortBy = this._columns[colIdx].sortBy;
    switch (sortBy) {
      case "due":
        return (a, b) => {
          const da = a.due_date ? a.due_date + "T" + (a.due_time || "00:00") : null;
          const db = b.due_date ? b.due_date + "T" + (b.due_time || "00:00") : null;
          if (da && db) return da < db ? -1 : da > db ? 1 : 0;
          return da ? -1 : db ? 1 : 0;
        };
      case "priority":
        return (a, b) => {
          const pa = a.priority ?? 0;
          const pb = b.priority ?? 0;
          return pb - pa;
        };
      case "title":
        return (a, b) => (a.title || "").localeCompare(b.title || "", void 0, { sensitivity: "base" });
      case "person":
        return (a, b) => {
          const pa = a.assigned_person || "￿";
          const pb = b.assigned_person || "￿";
          return pa.localeCompare(pb);
        };
      default:
        return (a, b) => a.sort_order - b.sort_order;
    }
  }
  // --- FLIP & Filter Animation Helpers ---
  _applyFlip(before, colIdx, duration = 0.3) {
    if (!before || before.size === 0) return;
    this._flipActive = true;
    const endFlip = () => {
      this._flipActive = false;
      if (this._pendingRender) {
        this._pendingRender = false;
        this._render();
      }
    };
    requestAnimationFrame(() => {
      const taskListEl = this.shadowRoot.querySelector(`.task-list[data-col-idx="${colIdx}"], .tile-grid-wrap[data-col-idx="${colIdx}"]`);
      if (!taskListEl) {
        endFlip();
        return;
      }
      const curRect = taskListEl.getBoundingClientRect();
      const newPositions = /* @__PURE__ */ new Map();
      const elMap = /* @__PURE__ */ new Map();
      taskListEl.querySelectorAll(".task[data-task-id], .task-tile[data-task-id]").forEach((el) => {
        const id = el.dataset.taskId;
        if (id && before.has(id)) {
          const er = el.getBoundingClientRect();
          newPositions.set(id, { top: er.top - curRect.top, left: er.left - curRect.left });
          elMap.set(id, el);
        }
      });
      const flipEls = [];
      newPositions.forEach((np, id) => {
        const el = elMap.get(id);
        if (!el) return;
        const old = before.get(id);
        const dx = Math.round(old.left - np.left);
        const dy = Math.round(old.top - np.top);
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
        el.style.transition = "none";
        el.style.transform = `translate(${dx}px, ${dy}px)`;
        flipEls.push(el);
      });
      if (flipEls.length === 0) {
        endFlip();
        return;
      }
      flipEls[0].getBoundingClientRect();
      requestAnimationFrame(() => {
        flipEls.forEach((el) => {
          el.style.transition = `transform ${duration}s ease`;
          el.style.transform = "";
          el.addEventListener("transitionend", () => {
            el.style.transition = "";
            el.style.transform = "";
          }, { once: true });
        });
        setTimeout(endFlip, duration * 1e3 + 50);
      });
    });
  }
  _captureListFlip(colIdx) {
    const listEl = this.shadowRoot.querySelector(`.task-list[data-col-idx="${colIdx}"], .tile-grid-wrap[data-col-idx="${colIdx}"]`);
    const before = /* @__PURE__ */ new Map();
    if (!listEl) return before;
    const tasks = listEl.querySelectorAll(".task[data-task-id], .task-tile[data-task-id]");
    tasks.forEach((el) => {
      if (el.style.transform) {
        el.style.transition = "none";
        el.style.transform = "";
      }
    });
    const r = listEl.getBoundingClientRect();
    tasks.forEach((el) => {
      const er = el.getBoundingClientRect();
      before.set(el.dataset.taskId, { top: er.top - r.top, left: er.left - r.left });
    });
    return before;
  }
  // Slide a newly-added task in from the add-input position. Shared by list
  // rows (.task) and tiles (.task-tile) so both views animate identically.
  _animateTaskEntry(taskId, colIdx) {
    const inputRect = this._addInputRect;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const idEsc = CSS.escape(String(taskId));
        const el = this.shadowRoot.querySelector(
          `.task-list[data-col-idx="${colIdx}"] .task[data-task-id="${idEsc}"], .tile-grid-wrap[data-col-idx="${colIdx}"] .task-tile[data-task-id="${idEsc}"]`
        );
        if (!el) return;
        const taskTop = el.getBoundingClientRect().top;
        const originDy = inputRect ? inputRect.bottom - taskTop : -30;
        el.style.transition = "none";
        el.style.opacity = "0";
        el.style.transform = `translateY(${originDy}px)`;
        el.getBoundingClientRect();
        el.style.transition = "opacity 0.25s ease, transform 0.25s ease";
        el.style.opacity = "";
        el.style.transform = "";
        el.addEventListener("transitionend", () => {
          el.style.transition = "";
        }, { once: true });
      });
    });
  }
  _animateFilterChange(colIdx, applyFilterFn) {
    if (this._filterAnimPending) {
      applyFilterFn();
      this._render();
      return;
    }
    const taskList = this.shadowRoot.querySelector(`.task-list[data-col-idx="${colIdx}"]`);
    if (!taskList) {
      applyFilterFn();
      this._render();
      return;
    }
    const before = this._captureListFlip(colIdx);
    const currentIds = new Set(before.keys());
    applyFilterFn();
    const futureIds = new Set(this._filteredTasks(colIdx).map((t) => String(t.id)));
    const disappearing = [...currentIds].filter((id) => !futureIds.has(id));
    const appearing = [...futureIds].filter((id) => !currentIds.has(id));
    disappearing.forEach((id) => {
      const el = taskList.querySelector(`.task[data-task-id="${CSS.escape(id)}"]`);
      if (el) el.classList.add("task-anim-exit");
    });
    const delay = disappearing.length > 0 ? 175 : 0;
    this._filterAnimPending = true;
    setTimeout(() => {
      this._filterAnimPending = false;
      this._justAppearedTaskIds = new Set(appearing);
      this._render();
      this._justAppearedTaskIds = null;
      this._applyFlip(before, colIdx, 0.25);
    }, delay);
  }
  _getSubTaskProgress(task) {
    if (!task.sub_items || task.sub_items.length === 0) return null;
    const done = task.sub_items.filter((s) => s.completed).length;
    return `${done}/${task.sub_items.length}`;
  }
  _isDueDateOverdue(dueDate) {
    if (!dueDate) return false;
    const [y, m, d] = dueDate.split("-").map(Number);
    if (!y || !m || !d) return false;
    const due = new Date(y, m - 1, d);
    const today = /* @__PURE__ */ new Date();
    today.setHours(0, 0, 0, 0);
    return due < today;
  }
  // Advance a Date by N days/weeks/months/years with month-end clamping:
  // Jan 31 + 1 month must be Feb 28, not Mar 3 (bare setMonth overflows
  // into the next month), and Feb 29 + 1 year must be Feb 28, not Mar 1.
  // "hours" (or any unknown unit) returns the date unchanged.
  _advanceDateClamped(from, unit, val) {
    const next = new Date(from);
    if (unit === "days") next.setDate(next.getDate() + val);
    else if (unit === "weeks") next.setDate(next.getDate() + val * 7);
    else if (unit === "months" || unit === "years") {
      const day = next.getDate();
      next.setDate(1);
      if (unit === "months") next.setMonth(next.getMonth() + val);
      else next.setFullYear(next.getFullYear() + val);
      const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
      next.setDate(Math.min(day, lastDay));
    }
    return next;
  }
  // In-card confirmation dialog. Browsers render window.confirm() as a
  // detached prompt at the top of the window — this renders a modal in the
  // card's own look instead (same shell as the media dialog). Resolves
  // true (confirm) / false (cancel, Esc, backdrop click). Lives in the
  // shadow root, so _render's overlay preservation keeps it open across a
  // background refresh.
  // Shared shell for the in-card modal dialogs (confirm, move): backdrop
  // click, Esc, the close-race guard, and the jsdom fallbacks live here
  // once. `body` nodes go between the message and the action row; `resolveOk`
  // computes the OK button's resolution value; every cancel path resolves
  // null.
  _modalDialog({ message, okLabel, body = [], resolveOk }) {
    return new Promise((resolve) => {
      const dialog = document.createElement("dialog");
      dialog.className = "ht-confirm";
      let settled = false;
      const finish = (val) => {
        if (settled) return;
        settled = true;
        try {
          if (dialog.open) dialog.close();
        } catch (_) {
        }
        dialog.remove();
        resolve(val);
      };
      const cancelBtn = this._el("button", { className: "ht-confirm-btn", textContent: this._t("dialog_cancel") });
      const okBtn = this._el("button", { className: "ht-confirm-btn primary", textContent: okLabel });
      cancelBtn.addEventListener("click", () => finish(null));
      okBtn.addEventListener("click", () => finish(resolveOk()));
      dialog.addEventListener("cancel", (e) => {
        e.preventDefault();
        finish(null);
      });
      dialog.addEventListener("close", () => finish(null));
      dialog.addEventListener("click", (e) => {
        if (e.target === dialog) finish(null);
      });
      dialog.appendChild(this._el("div", { className: "ht-confirm-body" }, [
        this._el("div", { className: "ht-confirm-msg", textContent: message }),
        ...body,
        this._el("div", { className: "ht-confirm-actions" }, [cancelBtn, okBtn])
      ]));
      this.shadowRoot.appendChild(dialog);
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
      try {
        okBtn.focus();
      } catch (_) {
      }
    });
  }
  _confirmDialog(message, okLabel) {
    return this._modalDialog({ message, okLabel, resolveOk: () => true }).then((v) => !!v);
  }
  // Grow a textarea to fit its content (issue #32): reset to auto so it can
  // also shrink, then take the scroll height plus the border (the field is
  // box-sizing: border-box, scrollHeight excludes borders). The CSS
  // min-height still applies. If the user dragged the resize handle — the
  // browser then writes its own inline height that differs from ours — stop
  // auto-sizing that element so the manual size sticks.
  _autoGrowTextarea(el) {
    if (!el) return;
    if (el.style.height && el.dataset.autoH && el.style.height !== el.dataset.autoH) return;
    el.style.height = "auto";
    const border = Math.max(0, (el.offsetHeight || 0) - (el.clientHeight || 0));
    const h = el.scrollHeight + border;
    el.style.height = h + "px";
    el.dataset.autoH = h + "px";
  }
  // Format a Date as its *local* YYYY-MM-DD calendar date. Never use
  // toISOString() for this: it returns the UTC date, which differs from
  // the local date for several hours each day in any non-UTC timezone.
  _localDateStr(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  _isDueDateToday(dueDate) {
    if (!dueDate) return false;
    return dueDate === this._localDateStr(/* @__PURE__ */ new Date());
  }
  _isDueDateWithinDays(dueDate, days) {
    if (!dueDate) return false;
    const [y, m, d] = dueDate.split("-").map(Number);
    if (!y || !m || !d) return false;
    const due = new Date(y, m - 1, d);
    const today = /* @__PURE__ */ new Date();
    today.setHours(0, 0, 0, 0);
    const future = new Date(today);
    future.setDate(future.getDate() + days);
    future.setHours(23, 59, 59, 999);
    return due >= today && due <= future;
  }
  // ---- Locale helpers (issue #30) -----------------------------------
  // HA exposes the user's profile settings on hass.locale:
  //   language     UI language (falls back to hass.language)
  //   date_format  "language" | "system" | "DMY" | "MDY" | "YMD"
  //   time_format  "language" | "system" | "am_pm" | "24"
  // "system" is the only case where the browser locale is intentionally
  // used; everything else must follow the HA profile, not the browser.
  // Day of month for the recurrence badge: "24th" style suffixes. English
  // needs the real ordinal (1st, 2nd, 3rd, 11th-13th, 21st ...), Swedish
  // too (1:a, 2:a, 3:e, 11:e, 21:a), and French writes the first as 1er;
  // the other languages use one suffix for every day (24., 24º, 24e ...).
  // By the base language, so en-GB counts as English.
  _dayOrdinal(day) {
    const n = Number(day);
    if (Number.isInteger(n)) {
      const lang = this._localeCode().split("-")[0];
      const tens = n % 100;
      if (lang === "en") {
        const suffix = tens >= 11 && tens <= 13 ? "th" : { 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th";
        return `${n}${suffix}`;
      }
      if (lang === "sv") return `${n}${(n % 10 === 1 || n % 10 === 2) && tens !== 11 && tens !== 12 ? ":a" : ":e"}`;
      if (lang === "fr" && n === 1) return "1er";
    }
    return `${day}${this._t("rec_dom_short")}`;
  }
  _localeCode() {
    const loc = this._hass?.locale;
    return loc && loc.language || this._hass?.language || "en";
  }
  // Format an absolute timestamp (Date) per the HA profile settings.
  // Mirrors HA frontend's format_date/format_time: the explicit numeric
  // date formats are produced by borrowing a locale that natively uses
  // that ordering (DMY -> en-GB, MDY -> en-US, YMD -> en-CA).
  _fmtTimestamp(ts) {
    const loc = this._hass?.locale || {};
    const lang = this._localeCode();
    const dateLang = { DMY: "en-GB", MDY: "en-US", YMD: "en-CA" }[loc.date_format] || (loc.date_format === "system" ? void 0 : lang);
    const dateStr = ts.toLocaleDateString(dateLang, { day: "numeric", month: "numeric", year: "numeric" });
    const timeOpts = { hour: "numeric", minute: "2-digit" };
    if (loc.time_format === "am_pm") timeOpts.hour12 = true;
    else if (loc.time_format === "24") timeOpts.hour12 = false;
    const timeStr = ts.toLocaleTimeString(loc.time_format === "system" ? void 0 : lang, timeOpts);
    return `${dateStr}, ${timeStr}`;
  }
  _formatDueDate(dueDate, dueTime) {
    if (!dueDate) return "";
    const now = /* @__PURE__ */ new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = /* @__PURE__ */ new Date(dueDate + "T00:00:00");
    const diffDays = Math.round((target - today) / 864e5);
    const lang = this._localeCode();
    if (diffDays >= -2 && diffDays <= 2) {
      if (diffDays === 0 && dueTime) {
        const [h, m] = dueTime.split(":").map(Number);
        const dueMs = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m).getTime();
        const diffMs = dueMs - now.getTime();
        const absDiffMs = Math.abs(diffMs);
        const mins = Math.floor(absDiffMs / 6e4);
        const hrs = Math.floor(mins / 60);
        const remMins = mins % 60;
        if (diffMs >= 0) {
          if (hrs > 0) return this._t("due_in_hours", hrs, remMins);
          if (mins > 0) return this._t("due_in_minutes", mins);
          return this._t("due_in_seconds");
        } else {
          if (hrs > 0) return this._t("due_ago_hours", hrs, remMins);
          if (mins > 0) return this._t("due_ago_minutes", mins);
          return this._t("due_ago_seconds");
        }
      }
      const relKey = { "-2": "due_day_before_yesterday", "-1": "due_yesterday", 0: "due_today", 1: "due_tomorrow", 2: "due_day_after_tomorrow" }[diffDays];
      return this._t(relKey);
    }
    const opts = { day: "numeric", month: "short" };
    if (target.getFullYear() !== now.getFullYear()) opts.year = "2-digit";
    return target.toLocaleDateString(lang, opts);
  }
  // --- Render ---
  // Hold a render back until the focused field is left, then run it —
  // as a background render again when it was one (`background`).
  _deferRenderUntilBlur(el, background) {
    this._pendingRender = true;
    if (this._deferredRenderBoundBlur === el) return;
    this._deferredRenderBoundBlur = el;
    el.addEventListener("blur", () => {
      if (this._deferredRenderBoundBlur === el) this._deferredRenderBoundBlur = null;
      const flush = () => {
        window.removeEventListener("pointerup", flush, true);
        window.removeEventListener("pointercancel", flush, true);
        setTimeout(run, 0);
      };
      const run = () => {
        if (!this._pendingRender) return;
        if (!background) {
          this._render();
          return;
        }
        this._bgUpdates = (this._bgUpdates || 0) + 1;
        try {
          this._render();
        } finally {
          this._bgUpdates = Math.max(0, this._bgUpdates - 1);
        }
      };
      if (this._pointerIsDown) {
        window.addEventListener("pointerup", flush, true);
        window.addEventListener("pointercancel", flush, true);
      } else {
        flush();
      }
    }, { once: true });
  }
  _render() {
    if (this._bgUpdates > 0) {
      if (this._flipActive) {
        this._pendingRender = true;
        return;
      }
      if (this._draggedTaskId !== null || this._draggedSubTaskId !== null || this._editingTaskId || this._editingSubTaskId || this._planNoteEditing) {
        this._pendingRender = true;
        return;
      }
      const active = this.shadowRoot?.activeElement;
      const activeStateful = active && (active.tagName === "INPUT" && ["date", "time", "datetime-local", "month", "week"].includes(active.type) || active.tagName === "SELECT");
      const activeNotes = active && active.tagName === "TEXTAREA" && active.dataset?.focusKey === "notes";
      if (activeStateful || activeNotes) {
        this._deferRenderUntilBlur(active, true);
        return;
      }
    }
    const activeNow = this.shadowRoot?.activeElement;
    const isStatefulInput = activeNow && (activeNow.tagName === "INPUT" && ["date", "time", "datetime-local", "month", "week"].includes(activeNow.type) || activeNow.tagName === "SELECT");
    if (isStatefulInput) {
      this._deferRenderUntilBlur(activeNow, false);
      return;
    }
    this._pendingRender = false;
    let focusSnap = null;
    const activeForSnap = this.shadowRoot?.activeElement;
    if (activeForSnap && activeForSnap.dataset && activeForSnap.dataset.focusKey) {
      const taskEl = activeForSnap.closest?.("[data-task-id]");
      focusSnap = {
        taskId: taskEl?.dataset?.taskId ?? null,
        planEntry: taskEl?.dataset?.planEntry ?? null,
        key: activeForSnap.dataset.focusKey,
        selStart: activeForSnap.selectionStart ?? null,
        selEnd: activeForSnap.selectionEnd ?? null
      };
    }
    if (this._sortCloseHandler) {
      document.removeEventListener("click", this._sortCloseHandler);
      this._sortCloseHandler = null;
    }
    const root = this.shadowRoot;
    const KEEP = ".task-detail-backdrop, .task-detail-sheet, dialog, card-mod, .toast-error";
    this._clearTileLp();
    for (const child of [...root.children]) {
      if (child === this._styleEl) continue;
      if (child.matches && child.matches(KEEP)) continue;
      child.remove();
    }
    this._pendingFocusRestore = focusSnap;
    this._updateFitRows();
    if (!this._styleEl) {
      this._styleEl = document.createElement("style");
      this._styleEl.textContent = this._getStyles();
    }
    if (!this._styleEl.isConnected) root.insertBefore(this._styleEl, root.firstChild);
    const card = this._el("ha-card", {}, [
      this._buildCardContent()
    ]);
    root.insertBefore(card, this._styleEl.nextSibling);
    const fs = this._pendingFocusRestore;
    this._pendingFocusRestore = null;
    if (fs && fs.key) {
      const planScope = fs.planEntry == null ? "" : `[data-plan-entry="${CSS.escape(fs.planEntry)}"]`;
      const selector = fs.taskId ? `[data-task-id="${CSS.escape(String(fs.taskId))}"]${planScope} [data-focus-key="${fs.key}"]` : `[data-focus-key="${fs.key}"]`;
      const restore = () => {
        const target = root.querySelector(selector);
        if (target && typeof target.focus === "function") {
          target.focus();
          if (fs.selStart != null && typeof target.setSelectionRange === "function") {
            try {
              target.setSelectionRange(fs.selStart, fs.selEnd ?? fs.selStart);
            } catch {
            }
          }
        }
      };
      requestAnimationFrame(() => requestAnimationFrame(restore));
    }
    if (this._columns.some((c) => c.sortOpen)) {
      this._sortCloseHandler = () => {
        this._sortCloseHandler = null;
        this._columns.forEach((c) => {
          c.sortOpen = false;
        });
        this._render();
      };
      setTimeout(() => document.addEventListener("click", this._sortCloseHandler, { once: true }), 0);
    }
  }
  // The trimmed search query in effect for a column — "" when nothing is
  // typed or the column opted out via show_task_search: false.
  _activeSearchQuery(colIdx) {
    const col = this._sourceCol(colIdx);
    if (!col || col.show_task_search === false) return "";
    return (this._columns[colIdx]?.taskSearchQuery || "").trim();
  }
  // Derive the small WebP thumbnail URL for one of our public images
  // (/local/home_tasks/<base>.<ext> -> <base>_thumb.webp). Other URLs unchanged.
  _thumbUrl(url) {
    if (!url) return url;
    const i = url.indexOf("?");
    const path = i === -1 ? url : url.slice(0, i);
    const q = i === -1 ? "" : url.slice(i);
    if (!path.startsWith("/local/home_tasks/")) return url;
    return path.replace(/\.[^/.]+$/, "") + "_thumb.webp" + q;
  }
  _buildTaskTile(task, colIdx) {
    const col = this._sourceCol(colIdx);
    const showImages = col.show_images === true;
    const thumbUrl = showImages ? task.image_url || null : null;
    const cls = [
      "task-tile",
      task.completed ? "completed" : "",
      thumbUrl ? "has-image" : ""
    ].filter(Boolean).join(" ");
    const tile = this._el("div", { className: cls, "data-task-id": String(task.id), draggable: true });
    if (thumbUrl) {
      const small = this._thumbUrl(thumbUrl);
      const img = this._el("img", { className: "tile-bg", src: small, alt: "", draggable: false });
      if (small !== thumbUrl) img.addEventListener("error", () => {
        img.src = thumbUrl;
      }, { once: true });
      tile.appendChild(img);
    } else {
      const placeholder = this._el("div", {
        className: "tile-placeholder",
        textContent: (task.title || "?").charAt(0).toUpperCase()
      });
      tile.appendChild(placeholder);
    }
    const showTitle = col.show_tile_title !== false;
    if (showTitle || task.completed) {
      const overlay = this._el("div", { className: "tile-overlay" });
      if (showTitle) {
        const titleEl = this._el("div", { className: "tile-title", textContent: task.title || "" });
        overlay.appendChild(titleEl);
      }
      if (task.completed) {
        const badge = this._el("div", { className: "tile-done-badge", textContent: "✓" });
        overlay.appendChild(badge);
      }
      tile.appendChild(overlay);
    }
    let _mDown = null, _mDetail = false, _mDrag = false;
    tile.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      _mDown = { x: e.clientX, y: e.clientY };
      _mDetail = false;
      _mDrag = false;
      this._clearTileLp();
      this._tileLpTimer = setTimeout(() => {
        this._tileLpTimer = null;
        _mDetail = true;
        this._openTaskDetailSheet(task, colIdx);
      }, 500);
    });
    tile.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || !_mDown) return;
      if (this._tileLpTimer && (Math.abs(e.clientX - _mDown.x) > 6 || Math.abs(e.clientY - _mDown.y) > 6)) this._clearTileLp();
    });
    tile.addEventListener("pointerup", () => {
      this._clearTileLp();
      _mDown = null;
    });
    tile.addEventListener("click", () => {
      if (_mDetail || _mDrag) {
        _mDetail = false;
        _mDrag = false;
        return;
      }
      this._toggleTask(task.id, task.completed, colIdx);
    });
    tile.addEventListener("dragstart", (e) => {
      this._clearTileLp();
      _mDrag = true;
      this._draggedTileId = task.id;
      this._draggedTileCol = colIdx;
      this._dragPrevX = null;
      this._dragPrevY = null;
      try {
        e.dataTransfer.effectAllowed = "move";
      } catch (_) {
      }
      tile.classList.add("dragging");
    });
    tile.addEventListener("dragend", () => this._finishTileDrag(colIdx));
    tile.addEventListener("dragover", (e) => {
      e.preventDefault();
      try {
        e.dataTransfer.dropEffect = "move";
      } catch (_) {
      }
      if (this._draggedTileId == null || this._draggedTileCol !== colIdx || String(this._draggedTileId) === String(task.id)) return;
      const draggedEl = tile.parentNode.querySelector(`.task-tile[data-task-id="${CSS.escape(String(this._draggedTileId))}"]`);
      this._liveMoveTile(draggedEl, tile, e.clientX, e.clientY);
    });
    tile.addEventListener("drop", (e) => {
      e.preventDefault();
      this._finishTileDrag(colIdx);
    });
    let _t = null;
    tile.addEventListener("touchstart", (e) => {
      if (e.touches.length !== 1) return;
      _t = { x: e.touches[0].clientX, y: e.touches[0].clientY, armed: false, dragging: false };
      this._clearTileLp();
      this._tileLpTimer = setTimeout(() => {
        this._tileLpTimer = null;
        if (_t) {
          _t.armed = true;
          tile.classList.add("armed");
        }
      }, 400);
    }, { passive: true });
    tile.addEventListener("touchmove", (e) => {
      const tt = e.touches[0];
      if (!tt || !_t) return;
      if (!_t.armed) {
        if (Math.abs(tt.clientX - _t.x) > 8 || Math.abs(tt.clientY - _t.y) > 8) {
          this._clearTileLp();
          _t = null;
        }
        return;
      }
      e.preventDefault();
      if (!_t.dragging) {
        _t.dragging = true;
        tile.classList.remove("armed");
        this._startTileTouchDrag(tile, colIdx, tt.clientX, tt.clientY);
      }
      this._moveTileTouchDrag(tt.clientX, tt.clientY);
    }, { passive: false });
    const _tEnd = () => {
      this._clearTileLp();
      if (_t && _t.dragging) this._finishTileDrag(colIdx);
      else if (_t && _t.armed) {
        tile.classList.remove("armed");
        this._openTaskDetailSheet(task, colIdx);
      } else if (_t) this._toggleTask(task.id, task.completed, colIdx);
      _t = null;
    };
    tile.addEventListener("touchend", _tEnd);
    tile.addEventListener("touchcancel", _tEnd);
    if (this._justAddedTaskId && this._justAddedTaskId === String(task.id)) {
      this._animateTaskEntry(task.id, colIdx);
    }
    return tile;
  }
  // Live-reorder during a tile drag. Whole-tile catch + direction gate: hovering
  // a tile takes over its slot, but only in the pointer's travel direction; the
  // displaced tiles then FLIP (translate x+y) to their new grid slots.
  _liveMoveTile(draggedEl, targetEl, clientX, clientY) {
    if (!draggedEl || !targetEl || draggedEl === targetEl) return;
    const grid = targetEl.parentNode;
    if (!grid) return;
    const mx = clientX - (this._dragPrevX == null ? clientX : this._dragPrevX);
    const my = clientY - (this._dragPrevY == null ? clientY : this._dragPrevY);
    this._dragPrevX = clientX;
    this._dragPrevY = clientY;
    if (Math.abs(mx) <= 1 && Math.abs(my) <= 1) return;
    const all = [...grid.querySelectorAll(".task-tile")];
    const draggedBefore = all.indexOf(draggedEl) < all.indexOf(targetEl);
    if (draggedBefore !== my * 2 + mx > 0) return;
    const ref = draggedBefore ? targetEl.nextSibling : targetEl;
    if (ref === draggedEl || draggedEl.nextSibling === ref) return;
    const siblings = [...grid.querySelectorAll(".task-tile:not(.dragging)")];
    const before = new Map(siblings.map((el) => [el, el.getBoundingClientRect()]));
    grid.insertBefore(draggedEl, ref);
    siblings.forEach((el) => {
      const b = before.get(el);
      const now = el.getBoundingClientRect();
      const dx = (b ? b.left : now.left) - now.left;
      const dy = (b ? b.top : now.top) - now.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      el.style.transition = "none";
      el.style.transform = `translate(${dx}px, ${dy}px)`;
      requestAnimationFrame(() => {
        el.style.transition = "transform 0.18s ease";
        el.style.transform = "";
        el.addEventListener("transitionend", () => {
          el.style.transition = "";
          el.style.transform = "";
        }, { once: true });
      });
    });
  }
  // Touch drag: a clone follows the finger while the real tile (dimmed) is
  // reordered in place — same approach as the list's row touch drag.
  _startTileTouchDrag(tile, colIdx, clientX, clientY) {
    this._draggedTileId = tile.dataset.taskId;
    this._draggedTileCol = colIdx;
    this._dragPrevX = null;
    this._dragPrevY = null;
    tile.classList.add("dragging");
    const rect = tile.getBoundingClientRect();
    const clone = tile.cloneNode(true);
    clone.classList.remove("dragging");
    clone.classList.add("drag-clone");
    clone.style.cssText = `position:fixed; top:${rect.top}px; left:${rect.left}px; width:${rect.width}px; height:${rect.height}px; z-index:1000; opacity:0.92; pointer-events:none; margin:0; box-shadow:0 10px 26px rgba(0,0,0,0.4);`;
    this.shadowRoot.appendChild(clone);
    this._tileClone = clone;
    this._tileCloneOffX = clientX - rect.left;
    this._tileCloneOffY = clientY - rect.top;
  }
  _moveTileTouchDrag(clientX, clientY) {
    if (this._tileClone) {
      this._tileClone.style.left = `${clientX - this._tileCloneOffX}px`;
      this._tileClone.style.top = `${clientY - this._tileCloneOffY}px`;
      this._tileClone.style.display = "none";
    }
    const el = this.shadowRoot.elementFromPoint(clientX, clientY);
    if (this._tileClone) this._tileClone.style.display = "";
    const target = el ? el.closest(".task-tile") : null;
    if (target && target.dataset.taskId && target.dataset.taskId !== String(this._draggedTileId) && !target.classList.contains("drag-clone")) {
      const draggedEl = this.shadowRoot.querySelector(`.task-tile[data-task-id="${CSS.escape(String(this._draggedTileId))}"]`);
      this._liveMoveTile(draggedEl, target, clientX, clientY);
    }
  }
  _finishTileDrag(colIdx) {
    const draggedId = this._draggedTileId;
    this._draggedTileId = null;
    this._draggedTileCol = null;
    if (this._tileClone) {
      this._tileClone.remove();
      this._tileClone = null;
    }
    this.shadowRoot.querySelectorAll(".task-tile.dragging").forEach((el) => el.classList.remove("dragging"));
    if (draggedId == null) return;
    const grid = this.shadowRoot.querySelector(`.tile-grid-wrap[data-col-idx="${colIdx}"] .tile-grid-inner`);
    if (!grid) return;
    const order = [...grid.querySelectorAll(".task-tile[data-task-id]")].map((el) => el.dataset.taskId);
    if (order.length > 1) this._reorderTasks(this._mergeHiddenTasks(colIdx, order, draggedId), colIdx);
  }
  // Cancel a pending tile long-press (detail) timer. Centralised so a re-render
  // (e.g. from a rapid complete/uncomplete) reliably clears it — otherwise the
  // pressed tile gets replaced, its pointerup never fires, and the timer would
  // pop the detail sheet open.
  _clearTileLp() {
    if (this._tileLpTimer) {
      clearTimeout(this._tileLpTimer);
      this._tileLpTimer = null;
    }
  }
  // Remove the detail sheet + backdrop immediately (no slide-out). Used by the
  // action buttons and before opening a new sheet; the animated dismissal is the
  // close() closure inside _openTaskDetailSheet.
  _closeTaskDetailSheet() {
    this.shadowRoot.querySelector(".task-detail-sheet")?.remove();
    this.shadowRoot.querySelector(".task-detail-backdrop")?.remove();
  }
  _openTaskDetailSheet(task, colIdx) {
    this._closeTaskDetailSheet();
    const backdrop = this._el("div", { className: "task-detail-backdrop" });
    const sheet = this._el("div", { className: "task-detail-sheet" });
    const cardRect = this.getBoundingClientRect();
    if (cardRect.width) {
      sheet.style.left = `${Math.round(cardRect.left)}px`;
      sheet.style.right = "auto";
      sheet.style.width = `${Math.round(cardRect.width)}px`;
    }
    const close = () => {
      sheet.classList.remove("open");
      sheet.addEventListener("transitionend", () => {
        sheet.remove();
        backdrop.remove();
      }, { once: true });
      setTimeout(() => {
        sheet.remove();
        backdrop.remove();
      }, 350);
    };
    backdrop.addEventListener("click", close);
    const handle = this._el("div", { className: "sheet-handle" });
    const titleEl = this._el("input", { className: "sheet-title", type: "text", value: task.title });
    titleEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        titleEl.blur();
      }
    });
    titleEl.addEventListener("change", () => {
      const v = titleEl.value.trim();
      if (v && v !== task.title) this._updateTaskTitle(task.id, v, colIdx);
    });
    const closeBtn = document.createElement("button");
    closeBtn.className = "sheet-close";
    const closeIco = document.createElement("ha-icon");
    closeIco.setAttribute("icon", "mdi:close");
    closeIco.style.cssText = "--mdc-icon-size:20px;";
    closeBtn.appendChild(closeIco);
    closeBtn.addEventListener("click", close);
    const header = this._el("div", { className: "sheet-header" }, [titleEl, closeBtn]);
    const body = this._el("div", { className: "sheet-body" });
    body.appendChild(this._buildTaskDetails(task, colIdx));
    sheet.append(handle, header, body);
    this.shadowRoot.append(backdrop, sheet);
    requestAnimationFrame(() => requestAnimationFrame(() => sheet.classList.add("open")));
  }
  _columnStorageKey(colIdx) {
    const col = this._sourceCol(colIdx) || {};
    return col.list_id || col.entity_id || `col_${colIdx}`;
  }
  // Views can scope UI state without changing the task id sent to services.
  _taskStateKey(taskId, _colIdx) {
    return taskId;
  }
  _buildTaskContentChildren(task, colIdx, isEditing) {
    const stateKey = this._taskStateKey(task.id, colIdx);
    const children = [];
    if (isEditing || this._expandedTasks.has(stateKey)) {
      const editInput = this._el("input", {
        type: "text",
        className: "edit-title-input",
        value: task.title,
        "data-focus-key": "task_title"
      });
      editInput.addEventListener("mousedown", (e) => {
        e.stopPropagation();
      });
      editInput.addEventListener("focus", () => {
        this._editingTaskId = this._taskStateKey(task.id, colIdx);
      });
      const saveTitle = () => {
        this._editingTaskId = null;
        const v = editInput.value.trim();
        if (v && v !== task.title) this._updateTaskTitle(task.id, v, colIdx);
        else if (!v) editInput.value = task.title;
      };
      editInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          saveTitle();
          editInput.blur();
        } else if (e.key === "Escape") {
          this._editingTaskId = null;
          editInput.value = task.title;
          editInput.blur();
        }
      });
      editInput.addEventListener("blur", saveTitle);
      children.push(editInput);
      if (isEditing) setTimeout(() => {
        editInput.focus();
        editInput.select();
      }, 0);
    } else {
      const titleSpan = this._el("span", { className: "task-title", textContent: task.title });
      if (this._sourceCol(colIdx)?.tap_to_complete !== true) titleSpan.addEventListener("dblclick", (e) => {
        e.stopPropagation();
        const key = this._taskStateKey(task.id, colIdx);
        this._expandedTasks.add(key);
        this._editingTaskId = key;
        this._render();
      });
      children.push(titleSpan);
    }
    return children;
  }
  _buildTaskExpandButton(isExpanded) {
    const expandBtn = this._el("button", { className: "expand-btn" + (isExpanded ? " expanded" : "") });
    const expandIcon = document.createElement("ha-icon");
    expandIcon.setAttribute("icon", "mdi:chevron-down");
    expandBtn.appendChild(expandIcon);
    return expandBtn;
  }
  _buildTaskMetaBadges(task, col, cs, colIdx) {
    const meta = [];
    if (task.priority && col.show_priority !== false && col.badge_priority !== false) {
      meta.push(this._buildPriorityBadge(task));
    }
    const subProgress = this._getSubTaskProgress(task);
    if (subProgress && _detailFieldOn(col, "sub_tasks") && col.badge_progress !== false) {
      meta.push(this._el("span", { className: "sub-badge", textContent: subProgress }));
    }
    if (task.due_date && col.show_due_date !== false && col.badge_due !== false) {
      meta.push(this._buildDueDateBadge(task));
    }
    if (task.recurrence_enabled && col.show_recurrence !== false && col.badge_recurrence !== false) {
      const badge = this._buildRecurrenceBadge(task);
      if (badge) meta.push(badge);
    }
    if ((task.assigned_person || task.assigned_name) && col.show_assigned_person !== false && this._personMode(colIdx, "badge") !== "off") {
      const people = _assignees(task);
      if (people.length) for (const eid of people) meta.push(this._buildAssignedPersonBadge(task, cs, colIdx, eid));
      else meta.push(this._buildAssignedPersonBadge(task, cs, colIdx));
    }
    if (task.tags && task.tags.length > 0 && col.show_tags !== false && col.badge_tags !== false) {
      for (const tag of task.tags) {
        meta.push(this._buildTagBadge(tag, cs, colIdx));
      }
    }
    if (task.reminders && task.reminders.length > 0 && col.show_reminders !== false && col.badge_reminders !== false) {
      meta.push(this._buildReminderBadge(task));
    }
    return meta;
  }
  _priorityLabel(priority) {
    return {
      1: this._t("pri_low"),
      2: this._t("pri_medium"),
      3: this._t("pri_high"),
      4: this._t("pri_urgent"),
      5: this._t("pri_critical")
    }[priority];
  }
  _buildPriorityBadge(task) {
    const priClass = { 1: "pri-low", 2: "pri-medium", 3: "pri-high", 4: "pri-urgent", 5: "pri-critical" };
    return this._el("span", {
      className: `priority-badge ${priClass[task.priority] || ""}`,
      textContent: this._priorityLabel(task.priority)
    });
  }
  _buildDueDateBadge(task) {
    let dueCls = "due-date";
    if (this._isDueDateOverdue(task.due_date)) dueCls += " overdue";
    else if (this._isDueDateToday(task.due_date)) dueCls += " today";
    return this._el("span", {
      className: dueCls,
      textContent: this._formatDueDate(task.due_date, task.due_time)
    });
  }
  _buildRecurrenceBadge(task) {
    let recLabel = null;
    const unit = task.recurrence_unit;
    const val = task.recurrence_value || 1;
    const unitLabels = { hours: this._t("rec_short_h"), days: this._t("rec_short_d"), weeks: this._t("rec_short_w"), months: this._t("rec_short_m"), years: this._t("rec_short_y") };
    const singleLabels = { hours: this._t("rec_hourly"), days: this._t("rec_daily"), weeks: this._t("rec_weekly"), months: this._t("rec_monthly"), years: this._t("rec_yearly") };
    if (task.recurrence_type === "weekdays" && task.recurrence_weekdays && task.recurrence_weekdays.length) {
      recLabel = task.recurrence_weekdays.map((d) => this._t(`rec_wd_${d}`)).join(" ");
    } else if (unit === "weeks" && task.recurrence_weekdays && task.recurrence_weekdays.length) {
      const days = task.recurrence_weekdays.map((d) => this._t(`rec_wd_${d}`)).join(" ");
      recLabel = val === 1 ? days : `${val} ${unitLabels.weeks} ${days}`;
    } else if (unit === "months" && task.recurrence_month_pattern === "day_of_month" && task.recurrence_day_of_month != null) {
      const dom = task.recurrence_day_of_month;
      const dayPart = dom === "last" ? this._t("rec_last_short") : this._dayOrdinal(dom);
      recLabel = val === 1 ? dayPart : `${dayPart} · ${val} ${unitLabels.months}`;
    } else if (unit === "months" && task.recurrence_month_pattern === "nth_weekday" && task.recurrence_nth_week != null && task.recurrence_weekdays && task.recurrence_weekdays.length) {
      const nth = task.recurrence_nth_week;
      const wdShort = this._t(`rec_wd_${task.recurrence_weekdays[0]}`);
      const nthLbl = nth === "last" ? this._t("rec_last_short") : `${nth}.`;
      const head = `${nthLbl} ${wdShort}`;
      recLabel = val === 1 ? head : `${head} · ${val} ${unitLabels.months}`;
    } else if (unit === "years" && task.recurrence_anniversary && /^\d{2}-\d{2}$/.test(task.recurrence_anniversary)) {
      const m = task.recurrence_anniversary.slice(0, 2);
      const d = task.recurrence_anniversary.slice(3, 5);
      const head = `${parseInt(d, 10)}.${parseInt(m, 10)}.`;
      recLabel = val === 1 ? head : `${head} · ${val} ${unitLabels.years}`;
    } else if (unit) {
      recLabel = val === 1 ? singleLabels[unit] : `${val} ${unitLabels[unit] || unit}`;
    }
    if (!recLabel && task._todoist_recurrence_string) {
      recLabel = task._todoist_recurrence_string;
    }
    if (!recLabel) return null;
    let badgeText = "↻ " + recLabel;
    if (task.recurrence_end_type === "count" && task.recurrence_remaining_count != null) {
      badgeText += " · " + this._t("rec_remaining", task.recurrence_remaining_count);
    }
    return this._el("span", { className: "recurrence-badge", textContent: badgeText });
  }
  // Only Home Assistant's own person picture is ever shown. entity_picture
  // may hold whatever the person's config puts there; an absolute URL points
  // at a host we do not control, so it is treated like no picture at all.
  // HA serves uploaded pictures at 256 and 512 only (image_upload's
  // VALID_SIZES) - the small one is plenty for an 18px circle.
  _personPictureUrl(entityId) {
    const url = this._hass?.states?.[entityId]?.attributes?.entity_picture;
    if (typeof url !== "string" || !url.startsWith("/")) return null;
    if (!url.startsWith("/api/image/serve/")) return url;
    return url.replace("/512x512", "/256x256");
  }
  // `which` is "badge" (in the task row) or "filter" (the row above it).
  // Configs written before the dropdown existed are read through their old
  // keys, so an update changes nothing on screen.
  _personMode(colIdx, which) {
    const col = this._sourceCol(colIdx) || {};
    const chosen = which === "badge" ? col.person_badge : col.person_filter;
    if (PERSON_MODES.includes(chosen)) return chosen;
    const chipOn = which === "badge" ? col.badge_person !== false : col.show_person_chips !== false;
    const picture = col.show_person_avatar === true;
    if (!chipOn) return picture ? "picture" : "off";
    return picture ? "both" : "name";
  }
  _personInitials(name) {
    const letters = String(name || "").trim().split(/\s+/).map((w) => (w.match(/[\p{L}\p{N}]/u) || [""])[0]).filter(Boolean);
    if (!letters.length) return "?";
    const last = letters.length > 1 ? letters[letters.length - 1] : "";
    return (letters[0] + last).toUpperCase();
  }
  _personColor(key) {
    const s = String(key || "");
    let hash = 0;
    for (let i = 0; i < s.length; i++) hash = hash * 31 + s.charCodeAt(i) | 0;
    return PERSON_COLORS[Math.abs(hash) % PERSON_COLORS.length];
  }
  _buildInitialsAvatar(key, name) {
    const el = this._el("span", {
      className: "person-avatar initials",
      textContent: this._personInitials(name)
    });
    el.style.background = this._personColor(key);
    return el;
  }
  // A picture when the person has one, initials otherwise (issue #48).
  _buildPersonAvatar(entityId, name) {
    const url = this._personPictureUrl(entityId);
    if (!url) return this._buildInitialsAvatar(entityId || name, name);
    const img = this._el("img", { className: "person-avatar", src: url, alt: "" });
    img.addEventListener(
      "error",
      () => img.replaceWith(this._buildInitialsAvatar(entityId || name, name)),
      { once: true }
    );
    return img;
  }
  _buildAssignedPersonBadge(task, cs, colIdx, eid = task.assigned_person) {
    let personName;
    if (eid && this._hass && this._hass.states && this._hass.states[eid]) {
      const attrs = this._hass.states[eid].attributes;
      personName = attrs && attrs.friendly_name || eid;
    } else if (task.assigned_name) {
      personName = this._t("assigned_unknown").replace("%s", task.assigned_name);
    } else {
      personName = eid;
    }
    const isActivePerson = cs.personFilters.has(eid);
    const mode = this._personMode(colIdx, "badge");
    const withAvatar = mode === "picture" || mode === "both";
    const avatarOnly = mode === "picture";
    const assignedBadge = this._el("span", {
      className: "assigned-badge" + (isActivePerson ? " active" : "") + (withAvatar ? " with-avatar" : "") + (avatarOnly ? " avatar-only" : ""),
      "data-eid": eid,
      title: personName
    });
    if (avatarOnly) {
      assignedBadge.appendChild(this._buildPersonAvatar(eid, personName));
    } else if (withAvatar) {
      assignedBadge.append(
        this._buildPersonAvatar(eid, personName),
        this._el("span", { textContent: personName })
      );
    } else {
      assignedBadge.textContent = "👤 " + personName;
    }
    assignedBadge.addEventListener("click", (e) => {
      e.stopPropagation();
      this._animateFilterChange(colIdx, () => {
        if (cs.personFilters.has(eid)) cs.personFilters.delete(eid);
        else cs.personFilters.add(eid);
      });
      setTimeout(() => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            this.shadowRoot.querySelectorAll(`.assigned-badge[data-eid="${CSS.escape(eid)}"]`).forEach((b) => {
              b.classList.add("chip-anim");
              b.addEventListener("animationend", () => b.classList.remove("chip-anim"), { once: true });
            });
          });
        });
      }, 0);
    });
    return assignedBadge;
  }
  _buildTagBadge(tag, cs, colIdx) {
    const isActive = cs.tagFilters.has(tag);
    const tagBadge = this._el("span", {
      className: "tag-badge" + (isActive ? " active" : ""),
      textContent: "#" + tag,
      "data-tag": tag
    });
    tagBadge.addEventListener("click", (e) => {
      e.stopPropagation();
      this._animateFilterChange(colIdx, () => {
        if (cs.tagFilters.has(tag)) cs.tagFilters.delete(tag);
        else cs.tagFilters.add(tag);
      });
      setTimeout(() => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            this.shadowRoot.querySelectorAll(`.tag-badge[data-tag="${CSS.escape(tag)}"]`).forEach((b) => {
              b.classList.add("chip-anim");
              b.addEventListener("animationend", () => b.classList.remove("chip-anim"), { once: true });
            });
          });
        });
      }, 0);
    });
    return tagBadge;
  }
  // A reminder offset (minutes before due) as its label, e.g. "1 day before".
  _reminderLabel(minutes) {
    const entry = REMINDER_OFFSETS.find(([v]) => v === minutes);
    return entry ? this._t(entry[1]) : minutes + " min";
  }
  _buildReminderBadge(task) {
    let remText;
    if (task.reminders.length === 1) {
      remText = "⏰ " + this._reminderLabel(task.reminders[0]);
    } else {
      remText = "⏰ " + task.reminders.length;
    }
    return this._el("span", { className: "reminder-badge", textContent: remText });
  }
  _attachTaskExpandClickHandler(mainRow, task, taskEl, colIdx) {
    const tapToComplete = this._sourceCol(colIdx)?.tap_to_complete === true;
    mainRow.addEventListener("click", (e) => {
      const stateKey = this._taskStateKey(task.id, colIdx);
      if (e.detail > 1) return;
      if (e.target.closest(".checkbox-container")) return;
      if (e.target.closest(".tag-badge")) return;
      if (e.target.closest(".assigned-badge")) return;
      if (e.target.closest(".edit-title-input")) return;
      if (tapToComplete && !e.target.closest(".expand-btn")) {
        if (Date.now() < (this._suppressRowTapUntil || 0)) return;
        this._toggleTask(task.id, task.completed, colIdx);
        return;
      }
      if (this._animatingTaskIds?.has(stateKey)) {
        this._animatingTaskIds.delete(stateKey);
        if (this._expandedTasks.has(stateKey)) {
          this._expandedTasks.delete(stateKey);
        } else {
          this._expandedTasks.add(stateKey);
        }
        this._render();
        return;
      }
      if (this._expandedTasks.has(stateKey)) {
        this._collapseExpandedTask(task, taskEl, colIdx);
      } else {
        if (!this._animatingTaskIds) this._animatingTaskIds = /* @__PURE__ */ new Set();
        this._animatingTaskIds.add(stateKey);
        this._justExpandedTaskId = stateKey;
        this._expandedTasks.add(stateKey);
        this._render();
        this._justExpandedTaskId = null;
      }
    });
  }
  _collapseExpandedTask(task, taskEl, colIdx) {
    const stateKey = this._taskStateKey(task.id, colIdx);
    this._expandedTasks.delete(stateKey);
    const detailsEl = taskEl.querySelector(".task-details");
    if (!detailsEl) {
      this._render();
      return;
    }
    const h = detailsEl.offsetHeight;
    if (!h) {
      this._render();
      return;
    }
    detailsEl.style.height = h + "px";
    if (!this._animatingTaskIds) this._animatingTaskIds = /* @__PURE__ */ new Set();
    this._animatingTaskIds.add(stateKey);
    const finish = () => {
      if (!this._animatingTaskIds?.delete(stateKey)) return;
      this._render();
    };
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        detailsEl.style.height = "0";
        detailsEl.addEventListener("transitionend", finish, { once: true });
        setTimeout(finish, 300);
      });
    });
  }
  _animateExpandedDetails(detailsEl, task, colIdx) {
    const stateKey = this._taskStateKey(task.id, colIdx);
    if (this._justExpandedTaskId === stateKey) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          detailsEl.style.height = detailsEl.scrollHeight + "px";
          detailsEl.addEventListener("transitionend", () => {
            this._animatingTaskIds?.delete(stateKey);
            detailsEl.style.height = "auto";
          }, { once: true });
        });
      });
    } else {
      detailsEl.style.height = "auto";
    }
  }
  _buildTaskDetails(task, colIdx, { draft = false } = {}) {
    const col = this._sourceCol(colIdx);
    const build = {
      notes: () => this._buildNotesSection(task, colIdx),
      sub_tasks: () => this._buildSubTasksSection(task, colIdx),
      person: () => this._buildAssignedPersonSection(task, colIdx),
      section: () => this._buildSectionPickerSection(task, colIdx),
      priority: () => this._buildPrioritySection(task, colIdx),
      tags: () => this._buildTagsSection(task, colIdx),
      due_date: () => this._buildDateSection(task, colIdx),
      reminders: () => this._buildRemindersSection(task, colIdx),
      recurrence: () => this._buildRecurrenceSection(task, colIdx),
      history: () => this._buildHistorySection(task),
      images: () => this._buildImageSection(task, colIdx)
    };
    const hasSections = (this._columns[colIdx].sections || []).length > 0;
    const details = [];
    for (const key of _detailOrder(col)) {
      if (draft && (key === "sub_tasks" || key === "images" || key === "history")) continue;
      if (_detailFieldOn(col, key) && (key !== "section" || hasSections)) {
        details.push(this._foldableDetail(build[key](), key, task, colIdx));
      }
    }
    if (!draft) details.push(this._buildActionsSection(task, colIdx));
    const inner = this._el("div", { className: "task-details-inner" }, details);
    const wrapper = this._el("div", { className: "task-details" }, [inner]);
    wrapper.addEventListener("mousedown", (e) => {
      if (this._isInteractiveTarget(e.target)) e.stopPropagation();
    });
    return wrapper;
  }
  // Fields of the task details folded by the user in this column's list,
  // by key: one choice for every task of the list (see _foldedDetailKeys).
  _foldedDetails(colIdx) {
    return _foldedDetailKeys(this._columnStorageKey(colIdx));
  }
  // Folds or opens a field of a column's list everywhere it shows: in this
  // card's open task details at once, in other cards on the page with the
  // same list through an event (each listens while connected), and in
  // localStorage for the next visit.
  _setDetailFolded(colIdx, key, folded) {
    const list = this._columnStorageKey(colIdx);
    const keys = _foldedDetailKeys(list);
    if (folded) keys.add(key);
    else keys.delete(key);
    try {
      window.localStorage.setItem(`${DETAIL_FOLD_STORAGE_KEY}:${list}`, JSON.stringify([...keys]));
    } catch (e) {
    }
    this._applyDetailFold(list, key, folded);
    window.dispatchEvent(new CustomEvent(DETAIL_FOLD_EVENT, { detail: { list, key, folded, source: this } }));
  }
  _applyDetailFold(list, key, folded) {
    for (const s of this.shadowRoot?.querySelectorAll(`.detail-section[data-detail-key="${key}"]`) || []) {
      if (s.dataset.foldList === list) s._applyFold?.(folded);
    }
  }
  // A one-line summary of what a field holds, shown next to its heading
  // while it is folded; "" when nothing is set (then nothing is shown).
  _detailSummary(key, task, colIdx) {
    const nameOf = (eid) => this._hass?.states?.[eid]?.attributes?.friendly_name || eid;
    switch (key) {
      case "notes":
        return (task.notes || "").trim().split("\n")[0];
      case "sub_tasks":
        return this._getSubTaskProgress(task) || "";
      case "person": {
        const names = _assignees(task).map(nameOf);
        if (!names.length && task.assigned_name) names.push(task.assigned_name);
        return names.join(", ");
      }
      case "section":
        return (this._columns[colIdx].sections || []).find((x) => x.id === task.section_id)?.name || "";
      case "priority":
        return task.priority ? this._priorityLabel(task.priority) : "";
      case "tags":
        return (task.tags || []).map((t) => "#" + t).join(" ");
      case "due_date":
        return task.due_date ? this._formatDueDate(task.due_date, task.due_time) : "";
      case "reminders":
        return (task.reminders || []).map((m) => this._reminderLabel(m)).join(", ");
      case "recurrence": {
        const badge = task.recurrence_enabled ? this._buildRecurrenceBadge(task) : null;
        return badge ? badge.textContent.replace(/^↻\s*/, "").trim() : "";
      }
      default:
        return "";
    }
  }
  // Makes a task-details field foldable: a tap on its heading folds it to
  // that heading (plus the summary of what is set), and the choice is
  // remembered per field. The heading is the field's label - for the
  // recurrence its switch row, so the switch stays usable while folded.
  _foldableDetail(section, key, task, colIdx) {
    const head = section.firstElementChild;
    const label = head && (head.classList.contains("detail-label") ? head : head.querySelector(".detail-label"));
    if (!label) return section;
    section.dataset.detailKey = key;
    section.dataset.foldList = this._columnStorageKey(colIdx);
    head.classList.add("detail-fold-head");
    const caret = document.createElement("ha-icon");
    caret.className = "detail-fold-caret";
    caret.setAttribute("icon", "mdi:chevron-down");
    head.insertBefore(caret, head.firstChild);
    const summary = this._el("span", { className: "detail-fold-summary" });
    if (head === label) head.appendChild(summary);
    else label.after(summary);
    label.tabIndex = 0;
    label.setAttribute("role", "button");
    let shown = task;
    const apply = (folded) => {
      section.classList.toggle("folded", folded);
      label.setAttribute("aria-expanded", String(!folded));
      summary.textContent = folded ? this._detailSummary(key, shown, colIdx) : "";
    };
    section._applyFold = apply;
    apply(this._foldedDetails(colIdx).has(key));
    const toggle = () => {
      const folded = !section.classList.contains("folded");
      this._setDetailFolded(colIdx, key, folded);
      apply(folded);
    };
    head.addEventListener("change", (e) => {
      if (!e.target.matches?.("ha-switch")) return;
      shown = { ...shown, recurrence_enabled: e.target.checked };
      apply(section.classList.contains("folded"));
    });
    head.addEventListener("click", (e) => {
      if (e.target.closest("ha-switch, input, button, select, a")) return;
      e.preventDefault();
      toggle();
    });
    label.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      toggle();
    });
    return section;
  }
  _buildDateSection(task, colIdx) {
    const dateInput = this._el("input", { type: "date", value: task.due_date || "" });
    const features = this._colSupportedFeatures(colIdx);
    const supportsTime = this._colSupportsDueTime(colIdx);
    const timeInput = this._el("input", { type: "time", value: task.due_time || "" });
    if (!task.due_date) timeInput.disabled = true;
    const saveDueDate = () => {
      if (!dateInput.value) timeInput.value = "";
      timeInput.disabled = !dateInput.value;
      this._updateTaskDue(task.id, dateInput.value, supportsTime ? timeInput.value : "", colIdx);
    };
    const saveDueTime = () => this._updateTaskDue(task.id, dateInput.value, timeInput.value, colIdx);
    const quickRow = this._el("div", { className: "due-quick-row" });
    const quickDate = (b) => this._localDateStr(this._advanceDateClamped(/* @__PURE__ */ new Date(), b.dataset.unit, Number(b.dataset.val)));
    const markQuickPick = () => quickRow.querySelectorAll(".due-quick-btn").forEach((b) => {
      const on = quickDate(b) === dateInput.value;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    const dateClearBtn = this._el("button", { className: "field-clear-btn", textContent: "×" });
    const timeClearBtn = this._el("button", { className: "field-clear-btn", textContent: "×" });
    if (!dateInput.value) dateClearBtn.style.display = "none";
    if (!timeInput.value) timeClearBtn.style.display = "none";
    dateInput.addEventListener("change", () => {
      saveDueDate();
      dateClearBtn.style.display = dateInput.value ? "" : "none";
      markQuickPick();
    });
    dateInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") dateInput.blur();
    });
    timeInput.addEventListener("change", () => {
      saveDueTime();
      timeClearBtn.style.display = timeInput.value ? "" : "none";
    });
    timeInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") timeInput.blur();
    });
    dateClearBtn.addEventListener("click", () => {
      dateInput.value = "";
      timeInput.value = "";
      timeInput.disabled = true;
      saveDueDate();
      dateClearBtn.style.display = "none";
      timeClearBtn.style.display = "none";
      markQuickPick();
    });
    timeClearBtn.addEventListener("click", () => {
      timeInput.value = "";
      saveDueTime();
      timeClearBtn.style.display = "none";
    });
    const dateFieldWrap = this._el("div", { className: "field-wrap" }, [
      dateInput,
      this._el("span", { textContent: this._t("due_date_lbl") })
    ]);
    const dateWrap = this._el("div", { className: "field-with-clear" }, [dateFieldWrap, dateClearBtn]);
    const timeFieldWrap = this._el("div", { className: "field-wrap" }, [
      timeInput,
      this._el("span", { textContent: this._t("due_time_lbl") })
    ]);
    const timeWrap = this._el("div", { className: "field-with-clear" }, [timeFieldWrap, timeClearBtn]);
    if (!supportsTime) timeWrap.style.display = "none";
    for (const [key, unit, val] of [
      ["due_today", "days", 0],
      ["due_tomorrow", "days", 1],
      ["due_quick_week", "days", 7],
      ["due_quick_month", "months", 1],
      ["due_quick_3months", "months", 3]
    ]) {
      const btn = this._el("button", { className: "due-quick-btn", textContent: this._t(key) });
      btn.dataset.unit = unit;
      btn.dataset.val = val;
      btn.addEventListener("click", () => {
        const iso = quickDate(btn);
        if (dateInput.value === iso) {
          markQuickPick();
          return;
        }
        dateInput.value = iso;
        dateClearBtn.style.display = "";
        timeInput.disabled = false;
        markQuickPick();
        this._updateTaskDue(task.id, iso, supportsTime ? timeInput.value : "", colIdx);
      });
      quickRow.appendChild(btn);
    }
    markQuickPick();
    return this._el("div", { className: "detail-section" }, [
      this._el("label", { className: "detail-label", textContent: this._t("due_date") }),
      this._el("div", { className: "due-input-row" }, [dateWrap, timeWrap]),
      quickRow
    ]);
  }
  // http(s) URLs in *text*, as [start, end) ranges.  Trailing punctuation
  // that closes the sentence ("see https://x.y/z.") is not part of the link,
  // and a closing bracket only is when the URL opened one ("(…/wiki/Foo_(bar))").
  _findUrls(text) {
    const found = [];
    const re = /\bhttps?:\/\/[^\s<>"'`]+/gi;
    let m;
    while ((m = re.exec(text || "")) !== null) {
      let url = m[0];
      for (; ; ) {
        const last = url.slice(-1);
        if (/[.,;:!?'"]/.test(last)) {
          url = url.slice(0, -1);
          continue;
        }
        const opener = { ")": "(", "]": "[", "}": "{" }[last];
        const count = (ch) => url.split(ch).length - 1;
        if (opener && count(last) > count(opener)) {
          url = url.slice(0, -1);
          continue;
        }
        break;
      }
      if (url.length > "https://".length) found.push({ start: m.index, end: m.index + url.length, url });
    }
    return found;
  }
  // Fill *container* with *text* as text nodes and <a> elements for its
  // URLs.  Only text nodes and hrefs from _findUrls — notes can come from
  // anywhere (services, synced providers), so no markup is ever parsed.
  _renderLinkified(container, text) {
    let pos = 0;
    for (const { start, end, url } of this._findUrls(text)) {
      if (start > pos) container.appendChild(document.createTextNode(text.slice(pos, start)));
      const a = this._el("a", { href: url, textContent: url, target: "_blank", rel: "noopener noreferrer" });
      container.appendChild(a);
      pos = end;
    }
    if (pos < text.length) container.appendChild(document.createTextNode(text.slice(pos)));
  }
  _buildNotesSection(task, colIdx) {
    if (!this._notesEditing) this._notesEditing = /* @__PURE__ */ new Set();
    const currentNotes = () => (this._columns[colIdx]?.tasks?.find((t) => t.id === task.id) || task).notes || "";
    const notesWrap = this._el("div", { className: "field-wrap no-label" });
    const section = this._el("div", { className: "detail-section" }, [
      this._el("label", { className: "detail-label", textContent: this._t("notes") }),
      notesWrap
    ]);
    const showView = () => {
      const text = currentNotes();
      const view = this._el("div", {
        className: "notes-view",
        tabIndex: 0,
        role: "button",
        title: this._t("notes_edit_hint")
      });
      this._renderLinkified(view, text);
      let downAt = null;
      view.addEventListener("pointerdown", (e) => {
        downAt = { x: e.clientX, y: e.clientY };
      });
      const selecting = (e) => {
        if (downAt && e && e.clientX != null && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 4) return true;
        const root = this.shadowRoot;
        const sel = root && typeof root.getSelection === "function" && root.getSelection() || window.getSelection && window.getSelection();
        return !!(sel && !sel.isCollapsed && sel.anchorNode && view.contains(sel.anchorNode));
      };
      const edit = () => {
        this._notesEditing.add(task.id);
        showEditor(true);
      };
      view.addEventListener("click", (e) => {
        if (e.target.closest && e.target.closest("a")) return;
        const skip = selecting(e);
        downAt = null;
        if (!skip) edit();
      });
      view.addEventListener("keydown", (e) => {
        if (e.target !== view) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          edit();
        }
      });
      notesWrap.replaceChildren(view);
    };
    const showEditor = (focus) => {
      const notesInput = this._el("textarea", {
        placeholder: this._t("notes_placeholder"),
        rows: 2,
        value: currentNotes(),
        "data-focus-key": "notes"
      });
      let debounceTimer;
      const saveNotes = () => {
        clearTimeout(debounceTimer);
        debounceTimer = null;
        this._updateTaskNotes(task.id, notesInput.value, colIdx);
      };
      notesInput.addEventListener("focus", () => this._notesEditing.add(task.id));
      notesInput.addEventListener("input", () => {
        this._autoGrowTextarea(notesInput);
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(saveNotes, 500);
      });
      notesInput.addEventListener("blur", () => {
        saveNotes();
        setTimeout(() => {
          if (!notesInput.isConnected) return;
          this._notesEditing.delete(task.id);
          if ((notesInput.value || "").trim()) showView();
        }, 0);
      });
      notesWrap.replaceChildren(notesInput);
      requestAnimationFrame(() => this._autoGrowTextarea(notesInput));
      if (focus) {
        notesInput.focus();
        const end = notesInput.value.length;
        try {
          notesInput.setSelectionRange(end, end);
        } catch {
        }
      }
    };
    if (currentNotes().trim() && !this._notesEditing.has(task.id)) showView();
    else showEditor(false);
    return section;
  }
  _buildSubTasksSection(task, colIdx) {
    const subList = this._el("div", { className: "sub-task-list" });
    subList.dataset.taskId = task.id;
    for (const sub of task.sub_items || []) {
      subList.appendChild(this._buildSubTask(task.id, sub, colIdx));
    }
    subList.addEventListener("dragover", (e) => {
      e.preventDefault();
    });
    subList.addEventListener("drop", (e) => {
      e.preventDefault();
      this._finishSubDrag(task.id, colIdx);
    });
    const addSubBtn = this._el("button", {
      className: "add-sub-btn",
      textContent: this._t("add_sub_item")
    });
    addSubBtn.addEventListener("click", () => this._addSubTask(task.id, colIdx));
    return this._el("div", { className: "detail-section" }, [
      this._el("label", { className: "detail-label", textContent: this._t("sub_items") }),
      subList,
      addSubBtn
    ]);
  }
  _buildPrioritySection(task, colIdx) {
    const currentPriority = task.priority || null;
    const priorityBtnRow = this._el("div", { className: "priority-btn-row" });
    const fiveLevels = this._sourceCol(colIdx)?.five_priorities === true || currentPriority > 3;
    const levels = [[1, "pri_low"], [2, "pri_medium"], [3, "pri_high"]];
    if (fiveLevels) levels.push([4, "pri_urgent"], [5, "pri_critical"]);
    for (const [val, key] of levels) {
      const btn = this._el("button", {
        className: `priority-btn pri-${val}${currentPriority === val ? " active" : ""}`,
        textContent: this._t(key)
      });
      btn.addEventListener("click", () => {
        const newPri = currentPriority === val ? null : val;
        task.priority = newPri;
        this._render();
        this._updateTaskRouted(colIdx, task.id, { priority: newPri });
      });
      priorityBtnRow.appendChild(btn);
    }
    return this._el("div", { className: "detail-section" }, [
      this._el("label", { className: "detail-label", textContent: this._t("priority") }),
      priorityBtnRow
    ]);
  }
  _buildRecurrenceSection(task, colIdx) {
    const recurrenceEnabled = task.recurrence_enabled || false;
    const listLead = this._columns[colIdx]?.reopenOnComplete ? 0 : this._columns[colIdx]?.reopenLead || 0;
    const leadDays = !task.recurrence_unit && listLead >= 1440 ? Math.floor(listLead / 1440) + 1 : 0;
    const recurrenceValue = leadDays > 365 ? 2 : leadDays || task.recurrence_value || 1;
    const legacyWeekdaysMode = task.recurrence_type === "weekdays";
    const recurrenceUnit = legacyWeekdaysMode ? "weeks" : leadDays > 365 ? "years" : task.recurrence_unit || "days";
    const recurrenceWeekdays = task.recurrence_weekdays || [];
    const recurrenceStartDate = task.recurrence_start_date || "";
    const recurrenceTime = task.recurrence_time || "00:00";
    const recurrenceEndType = task.recurrence_end_type === "count" ? "count" : "date";
    const recurrenceEndDate = task.recurrence_end_date || "";
    const recurrenceMaxCount = task.recurrence_max_count ?? null;
    const recurrenceRemainingCount = task.recurrence_remaining_count ?? task.recurrence_max_count ?? null;
    const recurrenceMonthPattern = task.recurrence_month_pattern || "none";
    const recurrenceDayOfMonth = task.recurrence_day_of_month;
    const recurrenceNthWeek = task.recurrence_nth_week;
    const recurrenceAnniversary = task.recurrence_anniversary || "";
    const _anchorCaps = this._colCapabilities(colIdx);
    const recurrenceAnchor = task.recurrence_anchor === "due" && !(_anchorCaps && _anchorCaps.can_sync_recurrence) ? "due" : "completion";
    const recSwitch = document.createElement("ha-switch");
    recSwitch.checked = recurrenceEnabled;
    const recurrenceToggleRow = this._el("div", { className: "recurrence-toggle-row" }, [
      this._el("label", { className: "detail-label", style: "margin: 0;" }, [
        document.createTextNode(this._t("recurrence"))
      ]),
      recSwitch
    ]);
    const recurrenceValueInput = this._el("input", {
      type: "number",
      value: recurrenceValue,
      "data-focus-key": "recurrence_value"
    });
    recurrenceValueInput.min = 1;
    recurrenceValueInput.max = 365;
    const recurrenceUnitSelect = this._el("select", {});
    for (const opt of [
      { value: "hours", label: this._t("rec_hours") },
      { value: "days", label: this._t("rec_days") },
      { value: "weeks", label: this._t("rec_weeks") },
      { value: "months", label: this._t("rec_months") },
      { value: "years", label: this._t("rec_years") }
    ]) {
      const optEl = this._el("option", { value: opt.value, textContent: opt.label });
      if (opt.value === recurrenceUnit) optEl.selected = true;
      recurrenceUnitSelect.appendChild(optEl);
    }
    const spinUp = this._el("button", { className: "spin-btn spin-up", textContent: "▴", type: "button" });
    const spinDown = this._el("button", { className: "spin-btn spin-down", textContent: "▾", type: "button" });
    spinUp.addEventListener("click", () => {
      const v = Math.min(365, (parseInt(recurrenceValueInput.value) || 1) + 1);
      recurrenceValueInput.value = v;
      recurrenceValueInput.dispatchEvent(new Event("change"));
    });
    spinDown.addEventListener("click", () => {
      const v = Math.max(1, (parseInt(recurrenceValueInput.value) || 1) - 1);
      recurrenceValueInput.value = v;
      recurrenceValueInput.dispatchEvent(new Event("change"));
    });
    const recValueWrap = this._el("div", { className: "field-wrap inline" }, [
      recurrenceValueInput,
      this._el("span", { textContent: this._t("rec_value_lbl") }),
      this._el("div", { className: "spin-btns" }, [spinUp, spinDown])
    ]);
    const recUnitWrap = this._el("div", { className: "sel-wrap inline" }, [
      recurrenceUnitSelect,
      this._el("span", { textContent: this._t("rec_unit_lbl") })
    ]);
    const recurrenceIntervalRow = this._el("div", { className: "recurrence-input-row" }, [recValueWrap, recUnitWrap]);
    const _basicPatName = `rec_basic_pattern_${task.id}`;
    const _mkBasicRadio = (val) => {
      const r = this._el("input", { type: "radio", name: _basicPatName, value: val });
      if (recurrenceAnchor === val) r.checked = true;
      return r;
    };
    const basicPatNoneRadio = _mkBasicRadio("completion");
    const basicPatDueRadio = _mkBasicRadio("due");
    const recurrenceBasicRadioRow = this._el("div", { className: "recurrence-radio-row" }, [
      this._el("label", { className: "weekday-label" }, [
        basicPatNoneRadio,
        this._el("span", { textContent: this._t("rec_pattern_none") })
      ]),
      this._el("label", { className: "weekday-label" }, [
        basicPatDueRadio,
        this._el("span", { textContent: this._t("rec_pattern_due") })
      ])
    ]);
    const _weekPatName = `rec_week_pattern_${task.id}`;
    const weekHasFilter = recurrenceWeekdays && recurrenceWeekdays.length > 0 || this._weekPatternOverride.get(task.id) === "on";
    const _mkWeekRadio = (val, checked) => {
      const r = this._el("input", { type: "radio", name: _weekPatName, value: val });
      if (checked) r.checked = true;
      return r;
    };
    const weekPatNoneRadio = _mkWeekRadio("none", !weekHasFilter && recurrenceAnchor !== "due");
    const weekPatDueRadio = _mkWeekRadio("due", !weekHasFilter && recurrenceAnchor === "due");
    const weekPatOnRadio = _mkWeekRadio("on", weekHasFilter);
    const weekPatNoneLabel = this._el("label", { className: "weekday-label" }, [
      weekPatNoneRadio,
      this._el("span", { textContent: this._t("rec_pattern_none") })
    ]);
    const weekPatDueLabel = this._el("label", { className: "weekday-label" }, [
      weekPatDueRadio,
      this._el("span", { textContent: this._t("rec_pattern_due") })
    ]);
    const weekPatOnLabel = this._el("label", { className: "weekday-label" }, [
      weekPatOnRadio,
      this._el("span", { textContent: this._t("rec_anniversary_lbl") })
    ]);
    const recurrenceWeekRadioRow = this._el("div", { className: "recurrence-radio-row" }, [
      weekPatNoneLabel,
      weekPatDueLabel,
      weekPatOnLabel
    ]);
    const weekdayCheckboxes = [];
    const recurrenceWeekdayCheckboxRow = this._el("div", { className: "recurrence-weekday-row" });
    for (let d = 0; d < 7; d++) {
      const cb = this._el("input", { type: "checkbox", checked: recurrenceWeekdays.includes(d) });
      const lbl = this._el("label", { className: "weekday-label" }, [
        cb,
        this._el("span", { textContent: this._t(`rec_wd_${d}`) })
      ]);
      weekdayCheckboxes.push(cb);
      recurrenceWeekdayCheckboxRow.appendChild(lbl);
    }
    const recurrenceWeekSection = this._el("div", { className: "recurrence-week-section" }, [
      recurrenceWeekRadioRow,
      recurrenceWeekdayCheckboxRow
    ]);
    const _patternName = `rec_month_pattern_${task.id}`;
    const _monthChecked = recurrenceMonthPattern !== "none" ? recurrenceMonthPattern : recurrenceAnchor === "due" ? "due" : "none";
    const _mkPatternRadio = (val) => {
      const r = this._el("input", { type: "radio", name: _patternName, value: val });
      if (_monthChecked === val) r.checked = true;
      return r;
    };
    const monthPatNoneRadio = _mkPatternRadio("none");
    const monthPatDueRadio = _mkPatternRadio("due");
    const monthPatDomRadio = _mkPatternRadio("day_of_month");
    const monthPatNthRadio = _mkPatternRadio("nth_weekday");
    const monthDomSelect = this._el("select", {});
    const _domEffective = recurrenceDayOfMonth ?? 1;
    for (let d = 1; d <= 31; d++) {
      const opt = this._el("option", {
        value: String(d),
        textContent: `${this._domOrdinal(d)} ${this._t("rec_dom_lbl")}`
      });
      if (_domEffective === d) opt.selected = true;
      monthDomSelect.appendChild(opt);
    }
    const lastOpt = this._el("option", { value: "last", textContent: this._t("rec_dom_last") });
    if (recurrenceDayOfMonth === "last") lastOpt.selected = true;
    monthDomSelect.appendChild(lastOpt);
    const monthDomWrap = this._el("div", { className: "sel-wrap" }, [
      monthDomSelect,
      this._el("span", { textContent: this._t("rec_anniversary_lbl") })
    ]);
    const monthNthSelect = this._el("select", {});
    for (const [val, key] of [[1, "rec_nth_1"], [2, "rec_nth_2"], [3, "rec_nth_3"], [4, "rec_nth_4"], ["last", "rec_nth_last"]]) {
      const opt = this._el("option", { value: String(val), textContent: this._t(key) });
      if (recurrenceNthWeek === val) opt.selected = true;
      monthNthSelect.appendChild(opt);
    }
    const monthNthWrap = this._el("div", { className: "sel-wrap" }, [
      monthNthSelect,
      this._el("span", { textContent: this._t("rec_nth_lbl") })
    ]);
    const monthWeekdaySelect = this._el("select", {});
    const monthWeekdayInitial = recurrenceWeekdays && recurrenceWeekdays.length ? recurrenceWeekdays[0] : 0;
    const _wdLang = this._localeCode();
    for (let d = 0; d < 7; d++) {
      const fullName = new Date(2024, 0, d + 1).toLocaleString(_wdLang, { weekday: "long" });
      const opt = this._el("option", { value: String(d), textContent: fullName });
      if (d === monthWeekdayInitial) opt.selected = true;
      monthWeekdaySelect.appendChild(opt);
    }
    const monthWeekdayWrap = this._el("div", { className: "sel-wrap" }, [
      monthWeekdaySelect,
      this._el("span", { textContent: this._t("rec_wd_lbl") })
    ]);
    const monthPatNoneLabel = this._el("label", { className: "weekday-label" }, [
      monthPatNoneRadio,
      this._el("span", { textContent: this._t("rec_pattern_none") })
    ]);
    const monthPatDueLabel = this._el("label", { className: "weekday-label" }, [
      monthPatDueRadio,
      this._el("span", { textContent: this._t("rec_pattern_due") })
    ]);
    const monthPatDomLabel = this._el("label", { className: "weekday-label" }, [
      monthPatDomRadio,
      this._el("span", { textContent: this._t("rec_pattern_dom") })
    ]);
    const monthPatNthLabel = this._el("label", { className: "weekday-label" }, [
      monthPatNthRadio,
      this._el("span", { textContent: this._t("rec_pattern_nth") })
    ]);
    const recurrenceMonthRadioRow = this._el("div", { className: "recurrence-radio-row" }, [
      monthPatNoneLabel,
      monthPatDueLabel,
      monthPatDomLabel,
      monthPatNthLabel
    ]);
    const recurrenceMonthDomRow = this._el("div", { className: "recurrence-sub-row" }, [
      monthDomWrap
    ]);
    const recurrenceMonthNthRow = this._el("div", { className: "recurrence-sub-row" }, [
      monthNthWrap,
      monthWeekdayWrap
    ]);
    const recurrenceTodoistMonthNote = this._el("div", {
      className: "recurrence-todoist-note",
      textContent: this._t("rec_todoist_pattern_unsupported")
    });
    recurrenceTodoistMonthNote.style.display = "none";
    const recurrenceMonthSection = this._el("div", { className: "recurrence-month-section" }, [
      recurrenceMonthRadioRow,
      recurrenceMonthDomRow,
      recurrenceMonthNthRow,
      recurrenceTodoistMonthNote
    ]);
    const _yearPatName = `rec_year_pattern_${task.id}`;
    const yearHasAnchor = !!(recurrenceAnniversary && /^\d{2}-\d{2}$/.test(recurrenceAnniversary)) || this._yearPatternOverride.get(task.id) === "on";
    const _mkYearRadio = (val, checked) => {
      const r = this._el("input", { type: "radio", name: _yearPatName, value: val });
      if (checked) r.checked = true;
      return r;
    };
    const yearPatNoneRadio = _mkYearRadio("none", !yearHasAnchor && recurrenceAnchor !== "due");
    const yearPatDueRadio = _mkYearRadio("due", !yearHasAnchor && recurrenceAnchor === "due");
    const yearPatOnRadio = _mkYearRadio("on", yearHasAnchor);
    const yearPatNoneLabel = this._el("label", { className: "weekday-label" }, [
      yearPatNoneRadio,
      this._el("span", { textContent: this._t("rec_pattern_none") })
    ]);
    const yearPatDueLabel = this._el("label", { className: "weekday-label" }, [
      yearPatDueRadio,
      this._el("span", { textContent: this._t("rec_pattern_due") })
    ]);
    const yearPatOnLabel = this._el("label", { className: "weekday-label" }, [
      yearPatOnRadio,
      this._el("span", { textContent: this._t("rec_anniversary_lbl") })
    ]);
    const recurrenceYearRadioRow = this._el("div", { className: "recurrence-radio-row" }, [
      yearPatNoneLabel,
      yearPatDueLabel,
      yearPatOnLabel
    ]);
    const annDayInput = this._el("input", { type: "number" });
    annDayInput.min = 1;
    annDayInput.max = 31;
    annDayInput.placeholder = "TT";
    const annDaySpinUp = this._el("button", { className: "spin-btn spin-up", textContent: "▴", type: "button" });
    const annDaySpinDown = this._el("button", { className: "spin-btn spin-down", textContent: "▾", type: "button" });
    annDaySpinUp.addEventListener("click", () => {
      const v = Math.min(31, (parseInt(annDayInput.value) || 0) + 1);
      annDayInput.value = v;
      annDayInput.dispatchEvent(new Event("change"));
    });
    annDaySpinDown.addEventListener("click", () => {
      const cur = parseInt(annDayInput.value);
      const v = isNaN(cur) ? 1 : Math.max(1, cur - 1);
      annDayInput.value = v;
      annDayInput.dispatchEvent(new Event("change"));
    });
    const annMonthSelect = this._el("select", {});
    const _lang = this._localeCode();
    for (let i = 1; i <= 12; i++) {
      const name = new Date(2024, i - 1, 1).toLocaleString(_lang, { month: "long" });
      annMonthSelect.appendChild(this._el("option", { value: String(i), textContent: name }));
    }
    if (yearHasAnchor) {
      annMonthSelect.value = String(parseInt(recurrenceAnniversary.slice(0, 2), 10));
      annDayInput.value = parseInt(recurrenceAnniversary.slice(3, 5), 10);
    } else {
      annDayInput.value = "1";
      annMonthSelect.value = "1";
    }
    const annDayWrap = this._el("div", { className: "field-wrap inline year-day" }, [
      annDayInput,
      this._el("span", { textContent: this._t("rec_dd") }),
      this._el("div", { className: "spin-btns" }, [annDaySpinUp, annDaySpinDown])
    ]);
    const _syncDotVisibility = () => {
      const v = annDayInput.value || "";
      annDayWrap.classList.toggle("has-value", !!v);
      annDayWrap.style.setProperty("--day-len", String(v.length));
    };
    annDayInput.addEventListener("input", _syncDotVisibility);
    annDayInput.addEventListener("change", _syncDotVisibility);
    _syncDotVisibility();
    const annMonthWrap = this._el("div", { className: "sel-wrap" }, [
      annMonthSelect,
      this._el("span", { textContent: this._t("rec_mm") })
    ]);
    const recurrenceTodoistYearNote = this._el("div", {
      className: "recurrence-todoist-note",
      textContent: this._t("rec_todoist_pattern_unsupported")
    });
    recurrenceTodoistYearNote.style.display = "none";
    const recurrenceYearInputs = this._el("div", { className: "recurrence-year-row" }, [
      annDayWrap,
      annMonthWrap
    ]);
    const recurrenceYearRow = this._el("div", { className: "recurrence-year-section" }, [
      recurrenceYearRadioRow,
      recurrenceYearInputs,
      recurrenceTodoistYearNote
    ]);
    const _todayStr = this._localDateStr(/* @__PURE__ */ new Date());
    const recurrenceStartDateInput = this._el("input", {
      type: "date",
      value: recurrenceStartDate,
      min: _todayStr,
      "data-focus-key": "recurrence_start_date"
    });
    const recStartClearBtn = this._el("button", { className: "field-clear-btn", textContent: "×" });
    recStartClearBtn.addEventListener("click", () => {
      recurrenceStartDateInput.value = "";
      saveStartDate();
      recStartClearBtn.style.display = "none";
    });
    if (!recurrenceStartDate) recStartClearBtn.style.display = "none";
    recurrenceStartDateInput.addEventListener("change", () => {
      recStartClearBtn.style.display = recurrenceStartDateInput.value ? "" : "none";
    });
    const recStartFieldWrap = this._el("div", { className: "field-wrap" }, [
      recurrenceStartDateInput,
      this._el("span", { textContent: this._t("rec_start_date_lbl") })
    ]);
    const recurrenceStartDateWrap = this._el("div", { className: "field-with-clear" }, [recStartFieldWrap, recStartClearBtn]);
    const recurrenceTimeInput = this._el("input", {
      type: "time",
      value: recurrenceTime,
      "data-focus-key": "recurrence_time"
    });
    const recTimeClearBtn = this._el("button", { className: "field-clear-btn", textContent: "×" });
    recTimeClearBtn.addEventListener("click", () => {
      recurrenceTimeInput.value = "";
      saveRecurrenceTime();
      recTimeClearBtn.style.display = "none";
    });
    if (!recurrenceTime) recTimeClearBtn.style.display = "none";
    recurrenceTimeInput.addEventListener("change", () => {
      recTimeClearBtn.style.display = recurrenceTimeInput.value ? "" : "none";
    });
    const recTimeFieldWrap = this._el("div", { className: "field-wrap" }, [
      recurrenceTimeInput,
      this._el("span", { textContent: this._t("rec_at_lbl") })
    ]);
    const recurrenceTimeWrap = this._el("div", { className: "field-with-clear" }, [recTimeFieldWrap, recTimeClearBtn]);
    const recurrenceTimeRow = this._el("div", { className: "due-input-row single" }, [
      recurrenceTimeWrap
    ]);
    const recurrenceStartDateRow = this._el("div", { className: "due-input-row single" }, [
      recurrenceStartDateWrap
    ]);
    const caps = this._colCapabilities(colIdx);
    const providerSupportsCount = !this._isExternalCol(colIdx) || !caps || !caps.can_sync_recurrence;
    const initialEndType = recurrenceEndType === "count" && providerSupportsCount ? "count" : "date";
    const _endName = `rec_end_${task.id}`;
    const _mkEndRadio = (val) => {
      const r = this._el("input", { type: "radio", name: _endName, value: val });
      if (initialEndType === val) r.checked = true;
      return r;
    };
    const endDateRadio = _mkEndRadio("date");
    const endCountRadio = _mkEndRadio("count");
    const endDateLabel = this._el("label", { className: "weekday-label" }, [
      endDateRadio,
      this._el("span", { textContent: this._t("rec_end_date") })
    ]);
    const endCountLabel = this._el("label", { className: "weekday-label" }, [
      endCountRadio,
      this._el("span", { textContent: this._t("rec_end_count") })
    ]);
    const recurrenceEndRow = this._el("div", { className: "recurrence-radio-row" });
    recurrenceEndRow.appendChild(endDateLabel);
    if (providerSupportsCount) recurrenceEndRow.appendChild(endCountLabel);
    const _computeMinEndDate = () => {
      const unit = recurrenceUnitSelect.value || "days";
      const val = parseInt(recurrenceValueInput.value) || 1;
      return this._localDateStr(this._advanceDateClamped(/* @__PURE__ */ new Date(), unit, val));
    };
    const _updateEndDateMin = () => {
      const minEnd = _computeMinEndDate();
      recurrenceEndDateInput.min = minEnd;
      if (recurrenceEndDateInput.value && recurrenceEndDateInput.value < minEnd) {
        recurrenceEndDateInput.value = "";
      }
    };
    const recurrenceEndDateInput = this._el("input", {
      type: "date",
      value: recurrenceEndDate,
      min: _computeMinEndDate(),
      "data-focus-key": "recurrence_end_date"
    });
    const recEndClearBtn = this._el("button", { className: "field-clear-btn", textContent: "×" });
    recEndClearBtn.addEventListener("click", () => {
      recurrenceEndDateInput.value = "";
      saveEndCondition();
      recEndClearBtn.style.display = "none";
    });
    if (!recurrenceEndDate) recEndClearBtn.style.display = "none";
    recurrenceEndDateInput.addEventListener("change", () => {
      recEndClearBtn.style.display = recurrenceEndDateInput.value ? "" : "none";
    });
    const recEndFieldWrap = this._el("div", { className: "field-wrap" }, [
      recurrenceEndDateInput,
      this._el("span", { textContent: this._t("rec_end_date_lbl") })
    ]);
    const recurrenceEndDateWrap = this._el("div", { className: "due-input-row single" }, [
      this._el("div", { className: "field-with-clear" }, [recEndFieldWrap, recEndClearBtn])
    ]);
    const recurrenceMaxCountInput = this._el("input", {
      type: "number",
      value: recurrenceMaxCount !== null ? recurrenceMaxCount : "",
      "data-focus-key": "recurrence_max_count"
    });
    recurrenceMaxCountInput.min = 1;
    recurrenceMaxCountInput.max = 999;
    const spinUp2 = this._el("button", { className: "spin-btn spin-up", textContent: "▴", type: "button" });
    const spinDown2 = this._el("button", { className: "spin-btn spin-down", textContent: "▾", type: "button" });
    spinUp2.addEventListener("click", () => {
      const v = Math.min(999, (parseInt(recurrenceMaxCountInput.value) || 1) + 1);
      recurrenceMaxCountInput.value = v;
      recurrenceMaxCountInput.dispatchEvent(new Event("change"));
    });
    spinDown2.addEventListener("click", () => {
      const v = Math.max(1, (parseInt(recurrenceMaxCountInput.value) || 1) - 1);
      recurrenceMaxCountInput.value = v;
      recurrenceMaxCountInput.dispatchEvent(new Event("change"));
    });
    const recRemainingSpan = this._el("span", { className: "rec-remaining" });
    if (recurrenceRemainingCount !== null) {
      recRemainingSpan.textContent = this._t("rec_remaining", recurrenceRemainingCount);
    }
    const recMaxCountWrap = this._el("div", { className: "field-wrap inline" }, [
      recurrenceMaxCountInput,
      this._el("span", { textContent: this._t("rec_max_count_lbl") }),
      this._el("div", { className: "spin-btns" }, [spinUp2, spinDown2])
    ]);
    const recMaxCountClearBtn = this._el("button", { className: "field-clear-btn", textContent: "×" });
    recMaxCountClearBtn.addEventListener("click", () => {
      recurrenceMaxCountInput.value = "";
      saveEndCondition();
      recMaxCountClearBtn.style.display = "none";
    });
    if (recurrenceMaxCount === null || recurrenceMaxCount === void 0) recMaxCountClearBtn.style.display = "none";
    recurrenceMaxCountInput.addEventListener("change", () => {
      recMaxCountClearBtn.style.display = recurrenceMaxCountInput.value ? "" : "none";
    });
    const recMaxCountWithClear = this._el("div", { className: "field-with-clear" }, [recMaxCountWrap, recMaxCountClearBtn]);
    const recurrenceCountRow = this._el("div", { className: "recurrence-input-row" }, [recMaxCountWithClear, recRemainingSpan]);
    const leadSupported = !this._isExternalCol(colIdx) && !this._columns[colIdx]?.reopenOnComplete;
    const LEAD_FACTORS = { minutes: 1, hours: 60, days: 1440 };
    let leadMinutes = recurrenceEnabled ? Number.isInteger(task.recurrence_reopen_lead) ? task.recurrence_reopen_lead : 0 : null;
    const _intervalMinutes = () => {
      const unit = recurrenceUnitSelect.value || "days";
      const weekdays = unit === "weeks" && weekPatOnRadio.checked ? weekdayCheckboxes.map((cb, i) => cb.checked ? i : -1).filter((i) => i >= 0) : [];
      return _TasksCardBase.recurrenceIntervalMinutes(
        unit,
        parseInt(recurrenceValueInput.value) || 1,
        weekdays
      ) || 1440;
    };
    const _leadMaxIn = (unit) => Math.floor((_intervalMinutes() - 1) / LEAD_FACTORS[unit]);
    const _shownLead = () => leadMinutes ?? (listLead < _intervalMinutes() ? listLead : 0);
    const leadInput = this._el("input", {
      type: "number",
      "data-focus-key": "recurrence_reopen_lead"
    });
    leadInput.min = 0;
    const leadUnitSelect = this._el("select", {});
    const leadSpinUp = this._el("button", { className: "spin-btn spin-up", textContent: "▴", type: "button" });
    const leadSpinDown = this._el("button", { className: "spin-btn spin-down", textContent: "▾", type: "button" });
    const _fillLeadUnits = () => {
      const base = recurrenceUnitSelect.value === "hours" ? ["minutes", "hours"] : ["hours", "days"];
      const units = base.filter((u, i) => i === 0 || _leadMaxIn(u) >= 1);
      const shown = _shownLead();
      if (shown % LEAD_FACTORS[units[0]] !== 0) units.unshift("minutes");
      const pick = [...units].reverse().find((u) => shown % LEAD_FACTORS[u] === 0) || units[0];
      leadUnitSelect.replaceChildren(...units.map((u) => {
        const opt = this._el("option", { value: u, textContent: this._t(`rec_${u}`) });
        if (u === pick) opt.selected = true;
        return opt;
      }));
      leadInput.value = String(shown / LEAD_FACTORS[pick]);
      leadInput.max = String(_leadMaxIn(pick));
    };
    const saveLead = () => {
      const unit = leadUnitSelect.value;
      const n = Math.min(Math.max(0, parseInt(leadInput.value) || 0), _leadMaxIn(unit));
      leadInput.value = String(n);
      leadInput.max = String(_leadMaxIn(unit));
      if (n * LEAD_FACTORS[unit] === leadMinutes) return;
      leadMinutes = n * LEAD_FACTORS[unit];
      _saveAndReload(this._updateTaskRouted(colIdx, task.id, { recurrence_reopen_lead: leadMinutes }));
    };
    const _leadFieldsAfterIntervalChange = () => {
      if (!leadSupported) return {};
      _fillLeadUnits();
      if (leadMinutes > 0 && leadMinutes >= _intervalMinutes()) {
        leadMinutes = 0;
        _fillLeadUnits();
        return { recurrence_reopen_lead: 0 };
      }
      return {};
    };
    leadSpinUp.addEventListener("click", () => {
      leadInput.value = Math.min(_leadMaxIn(leadUnitSelect.value), (parseInt(leadInput.value) || 0) + 1);
      leadInput.dispatchEvent(new Event("change"));
    });
    leadSpinDown.addEventListener("click", () => {
      leadInput.value = Math.max(0, (parseInt(leadInput.value) || 0) - 1);
      leadInput.dispatchEvent(new Event("change"));
    });
    const recurrenceLeadSection = this._el("div", { className: "recurrence-lead-section" }, [
      this._el("div", { className: "recurrence-input-row" }, [
        this._el("div", { className: "field-wrap inline" }, [
          leadInput,
          this._el("span", { textContent: this._t("rec_lead_lbl") }),
          this._el("div", { className: "spin-btns" }, [leadSpinUp, leadSpinDown])
        ]),
        this._el("div", { className: "sel-wrap inline" }, [
          leadUnitSelect,
          this._el("span", { textContent: this._t("rec_unit_lbl") })
        ])
      ]),
      this._el("div", { className: "recurrence-note", textContent: this._t("rec_lead_hint") })
    ]);
    if (!leadSupported) recurrenceLeadSection.style.display = "none";
    const providerSyncsRecurrence = caps && caps.can_sync_recurrence;
    const todoistPatternBlocked = (unit, value) => providerSyncsRecurrence && value > 1 && (unit === "months" || unit === "years");
    const applyRowVisibility = (unit, value) => {
      recurrenceIntervalRow.style.display = "";
      recurrenceBasicRadioRow.style.display = (unit === "hours" || unit === "days") && !providerSyncsRecurrence ? "" : "none";
      for (const lbl of [weekPatDueLabel, monthPatDueLabel, yearPatDueLabel]) {
        lbl.style.display = providerSyncsRecurrence ? "none" : "";
      }
      recurrenceWeekSection.style.display = unit === "weeks" ? "" : "none";
      recurrenceWeekdayCheckboxRow.style.display = unit === "weeks" && weekPatOnRadio.checked ? "" : "none";
      const blockMonthly = todoistPatternBlocked(unit, value);
      recurrenceMonthSection.style.display = unit === "months" ? "" : "none";
      recurrenceMonthRadioRow.style.display = unit === "months" && !blockMonthly ? "" : "none";
      recurrenceMonthDomRow.style.display = unit === "months" && !blockMonthly && monthPatDomRadio.checked ? "" : "none";
      recurrenceMonthNthRow.style.display = unit === "months" && !blockMonthly && monthPatNthRadio.checked ? "" : "none";
      recurrenceTodoistMonthNote.style.display = unit === "months" && blockMonthly ? "" : "none";
      recurrenceYearRow.style.display = unit === "years" ? "" : "none";
      const blockYearly = todoistPatternBlocked(unit, value);
      recurrenceYearRadioRow.style.display = unit === "years" && !blockYearly ? "" : "none";
      recurrenceYearInputs.style.display = unit === "years" && !blockYearly && yearPatOnRadio.checked ? "" : "none";
      recurrenceTodoistYearNote.style.display = unit === "years" && blockYearly ? "" : "none";
      const hideTime = unit === "hours";
      recurrenceTimeRow.style.display = hideTime ? "none" : "";
      recurrenceStartDateRow.style.display = providerSyncsRecurrence ? "none" : "";
      if (leadSupported) _fillLeadUnits();
    };
    applyRowVisibility(recurrenceUnit, recurrenceValue);
    const applyEndTypeVisibility = (endType) => {
      recurrenceEndDateWrap.style.display = endType === "date" ? "" : "none";
      recurrenceCountRow.style.display = endType === "count" ? "" : "none";
    };
    applyEndTypeVisibility(initialEndType);
    const applyMonthPatternState = () => {
      const isDom = monthPatDomRadio.checked;
      const isNth = monthPatNthRadio.checked;
      monthDomSelect.disabled = !recSwitch.checked || !isDom;
      monthNthSelect.disabled = !recSwitch.checked || !isNth;
      monthWeekdaySelect.disabled = !recSwitch.checked || !isNth;
    };
    const applyWeekPatternState = () => {
      const isOn = weekPatOnRadio.checked;
      weekdayCheckboxes.forEach((cb) => {
        cb.disabled = !recSwitch.checked || !isOn;
      });
    };
    const applyYearPatternState = () => {
      const isOn = yearPatOnRadio.checked;
      const off = !recSwitch.checked || !isOn;
      annDayInput.disabled = off;
      annDaySpinUp.disabled = off;
      annDaySpinDown.disabled = off;
      annMonthSelect.disabled = off;
    };
    const applyEnabledState = (enabled) => {
      recurrenceValueInput.disabled = !enabled;
      recurrenceUnitSelect.disabled = !enabled;
      spinUp.disabled = !enabled;
      spinDown.disabled = !enabled;
      basicPatNoneRadio.disabled = !enabled;
      basicPatDueRadio.disabled = !enabled;
      weekPatNoneRadio.disabled = !enabled;
      weekPatDueRadio.disabled = !enabled;
      weekPatOnRadio.disabled = !enabled;
      monthPatNoneRadio.disabled = !enabled;
      monthPatDueRadio.disabled = !enabled;
      monthPatDomRadio.disabled = !enabled;
      monthPatNthRadio.disabled = !enabled;
      yearPatNoneRadio.disabled = !enabled;
      yearPatDueRadio.disabled = !enabled;
      yearPatOnRadio.disabled = !enabled;
      recurrenceStartDateInput.disabled = !enabled;
      recurrenceTimeInput.disabled = !enabled;
      endDateRadio.disabled = !enabled;
      endCountRadio.disabled = !enabled;
      recurrenceEndDateInput.disabled = !enabled;
      recurrenceMaxCountInput.disabled = !enabled;
      spinUp2.disabled = !enabled;
      spinDown2.disabled = !enabled;
      leadInput.disabled = !enabled;
      leadUnitSelect.disabled = !enabled;
      leadSpinUp.disabled = !enabled;
      leadSpinDown.disabled = !enabled;
      applyMonthPatternState();
      applyWeekPatternState();
      applyYearPatternState();
    };
    applyEnabledState(recurrenceEnabled);
    const _normaliseDom = () => {
      const v = monthDomSelect.value;
      return v === "last" ? "last" : parseInt(v, 10);
    };
    const _normaliseNth = () => {
      const v = monthNthSelect.value;
      return v === "last" ? "last" : parseInt(v, 10);
    };
    const _collectMonthlyFields = () => {
      if (monthPatDomRadio.checked) {
        return {
          recurrence_month_pattern: "day_of_month",
          recurrence_day_of_month: _normaliseDom(),
          recurrence_nth_week: null
        };
      }
      if (monthPatNthRadio.checked) {
        return {
          recurrence_month_pattern: "nth_weekday",
          recurrence_day_of_month: null,
          recurrence_nth_week: _normaliseNth()
        };
      }
      return {
        recurrence_month_pattern: null,
        recurrence_day_of_month: null,
        recurrence_nth_week: null
      };
    };
    const _collectAnniversary = () => {
      const dStr = annDayInput.value;
      const mStr = annMonthSelect.value;
      if (!dStr && !mStr) return null;
      if (!dStr || !mStr) return void 0;
      const d = parseInt(dStr, 10);
      const m = parseInt(mStr, 10);
      if (!(d >= 1 && d <= 31 && m >= 1 && m <= 12)) return void 0;
      return `${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    };
    const _collectWeekdaysSelected = () => weekdayCheckboxes.map((cb, i) => cb.checked ? i : -1).filter((i) => i >= 0);
    const _activeWeekdaysForUnit = (unit) => {
      if (unit === "weeks" && weekPatOnRadio.checked) return _collectWeekdaysSelected();
      if (unit === "months" && monthPatNthRadio.checked) {
        return [parseInt(monthWeekdaySelect.value, 10)];
      }
      return [];
    };
    let currentAnchor = recurrenceAnchor;
    const syncAnchorRadios = () => {
      const due = currentAnchor === "due";
      basicPatDueRadio.checked = due;
      basicPatNoneRadio.checked = !due;
      if (!weekPatOnRadio.checked) {
        weekPatDueRadio.checked = due;
        weekPatNoneRadio.checked = !due;
      }
      if (!monthPatDomRadio.checked && !monthPatNthRadio.checked) {
        monthPatDueRadio.checked = due;
        monthPatNoneRadio.checked = !due;
      }
      if (!yearPatOnRadio.checked) {
        yearPatDueRadio.checked = due;
        yearPatNoneRadio.checked = !due;
      }
    };
    const _setAnchor = (dueChecked) => {
      currentAnchor = dueChecked ? "due" : "completion";
      syncAnchorRadios();
      return currentAnchor;
    };
    const saveBasicPattern = () => {
      _saveAndReload(this._updateTaskRouted(colIdx, task.id, {
        recurrence_anchor: _setAnchor(basicPatDueRadio.checked)
      }));
    };
    const saveWeekdays = () => {
      if (recurrenceUnitSelect.value === "weeks" && !weekPatOnRadio.checked) {
        const any = weekdayCheckboxes.some((cb) => cb.checked);
        if (any) {
          weekPatOnRadio.checked = true;
          applyRowVisibility("weeks", parseInt(recurrenceValueInput.value) || 1);
          applyWeekPatternState();
        }
      }
      _saveAndReload(this._updateTaskRouted(colIdx, task.id, {
        recurrence_weekdays: _activeWeekdaysForUnit(recurrenceUnitSelect.value),
        ..._leadFieldsAfterIntervalChange()
      }));
    };
    const saveMonthlyPattern = () => {
      applyRowVisibility(recurrenceUnitSelect.value, parseInt(recurrenceValueInput.value) || 1);
      applyMonthPatternState();
      const monthly = _collectMonthlyFields();
      const fields = { ...monthly };
      if (monthPatNoneRadio.checked || monthPatDueRadio.checked) {
        fields.recurrence_anchor = _setAnchor(monthPatDueRadio.checked);
      }
      if (recurrenceUnitSelect.value === "months") {
        fields.recurrence_weekdays = _activeWeekdaysForUnit("months");
      }
      _saveAndReload(this._updateTaskRouted(colIdx, task.id, fields));
    };
    const saveAnniversary = () => {
      const ann = _collectAnniversary();
      if (ann === void 0) return;
      _saveAndReload(this._updateTaskRouted(colIdx, task.id, {
        recurrence_anniversary: ann
      }));
    };
    const saveWeekPattern = () => {
      applyRowVisibility(recurrenceUnitSelect.value, parseInt(recurrenceValueInput.value) || 1);
      applyWeekPatternState();
      if (!weekPatOnRadio.checked) {
        this._weekPatternOverride.delete(task.id);
        _saveAndReload(this._updateTaskRouted(colIdx, task.id, {
          recurrence_weekdays: [],
          recurrence_anchor: _setAnchor(weekPatDueRadio.checked)
        }));
      } else {
        this._weekPatternOverride.set(task.id, "on");
      }
    };
    const saveYearPattern = () => {
      applyRowVisibility(recurrenceUnitSelect.value, parseInt(recurrenceValueInput.value) || 1);
      applyYearPatternState();
      if (!yearPatOnRadio.checked) {
        this._yearPatternOverride.delete(task.id);
        _saveAndReload(this._updateTaskRouted(colIdx, task.id, {
          recurrence_anniversary: null,
          recurrence_anchor: _setAnchor(yearPatDueRadio.checked)
        }));
      } else {
        this._yearPatternOverride.set(task.id, "on");
        const ann = _collectAnniversary();
        if (!ann) return;
        _saveAndReload(this._updateTaskRouted(colIdx, task.id, {
          recurrence_anniversary: ann
        }));
      }
    };
    const saveInterval = () => {
      const val = Math.max(1, Math.min(365, parseInt(recurrenceValueInput.value) || 1));
      recurrenceValueInput.value = val;
      const newUnit = recurrenceUnitSelect.value;
      if (newUnit !== "weeks") this._weekPatternOverride.delete(task.id);
      if (newUnit !== "years") this._yearPatternOverride.delete(task.id);
      syncAnchorRadios();
      applyRowVisibility(newUnit, val);
      const oldEndVal = recurrenceEndDateInput.value;
      _updateEndDateMin();
      const fields = {
        recurrence_type: "interval",
        // legacy "weekdays" mode is gone
        recurrence_value: val,
        recurrence_unit: newUnit,
        // Re-sync weekdays so switching unit clears stale selections
        recurrence_weekdays: _activeWeekdaysForUnit(newUnit)
      };
      const todoistBlocks = todoistPatternBlocked(newUnit, val);
      if (newUnit === "months" && !todoistBlocks) {
        Object.assign(fields, _collectMonthlyFields());
        fields.recurrence_anniversary = null;
      } else if (newUnit === "years" && !todoistBlocks) {
        fields.recurrence_anniversary = _collectAnniversary();
        fields.recurrence_month_pattern = null;
        fields.recurrence_day_of_month = null;
        fields.recurrence_nth_week = null;
      } else {
        fields.recurrence_month_pattern = null;
        fields.recurrence_day_of_month = null;
        fields.recurrence_nth_week = null;
        fields.recurrence_anniversary = null;
      }
      if (oldEndVal && !recurrenceEndDateInput.value) {
        fields.recurrence_end_date = null;
        fields.recurrence_end_type = "none";
      }
      Object.assign(fields, _leadFieldsAfterIntervalChange());
      _saveAndReload(this._updateTaskRouted(colIdx, task.id, fields));
    };
    const _saveAndReload = (promise) => {
      promise?.then(async () => {
        this._bgUpdates = (this._bgUpdates || 0) + 1;
        try {
          if (this._isExternalCol(colIdx)) await this._reloadExternal();
          else await this._loadAllTasks();
        } finally {
          this._bgUpdates = Math.max(0, (this._bgUpdates || 0) - 1);
        }
      });
    };
    const saveStartDate = () => {
      _saveAndReload(this._updateTaskRouted(colIdx, task.id, {
        recurrence_start_date: recurrenceStartDateInput.value || null
      }));
    };
    const saveRecurrenceTime = () => {
      _saveAndReload(this._updateTaskRouted(colIdx, task.id, {
        recurrence_time: recurrenceTimeInput.value || null
      }));
    };
    const _selectedEndType = () => endCountRadio.checked ? "count" : "date";
    const saveEndCondition = () => {
      const endType = _selectedEndType();
      applyEndTypeVisibility(endType);
      if (endType === "date" && recurrenceEndDateInput.value) {
        const minEnd = _computeMinEndDate();
        if (recurrenceEndDateInput.value < minEnd) {
          recurrenceEndDateInput.value = minEnd;
        }
      }
      const effectiveEndType = endType === "date" && !recurrenceEndDateInput.value ? "none" : endType;
      _saveAndReload(this._updateTaskRouted(colIdx, task.id, {
        recurrence_end_type: effectiveEndType,
        recurrence_end_date: endType === "date" ? recurrenceEndDateInput.value || null : null,
        recurrence_max_count: endType === "count" ? parseInt(recurrenceMaxCountInput.value) || null : null
      }));
    };
    recSwitch.addEventListener("change", () => {
      const enabled = recSwitch.checked;
      applyEnabledState(enabled);
      const newUnit = recurrenceUnitSelect.value;
      const val = Math.max(1, Math.min(365, parseInt(recurrenceValueInput.value) || 1));
      const endType = _selectedEndType();
      const todoistBlocks = todoistPatternBlocked(newUnit, val);
      const fields = {
        recurrence_enabled: enabled,
        recurrence_type: "interval",
        recurrence_value: val,
        recurrence_unit: newUnit,
        recurrence_weekdays: _activeWeekdaysForUnit(newUnit),
        recurrence_start_date: recurrenceStartDateInput.value || null,
        recurrence_time: recurrenceTimeInput.value || null,
        recurrence_end_type: endType,
        recurrence_end_date: endType === "date" ? recurrenceEndDateInput.value || null : null,
        recurrence_max_count: endType === "count" ? parseInt(recurrenceMaxCountInput.value) || null : null,
        recurrence_anchor: currentAnchor,
        // Include current reminders — Todoist deletes them when due changes,
        // so the backend needs to re-create them after the update.
        reminders: task.reminders || []
      };
      if (newUnit === "months" && !todoistBlocks) {
        Object.assign(fields, _collectMonthlyFields());
        fields.recurrence_anniversary = null;
      } else if (newUnit === "years" && !todoistBlocks) {
        fields.recurrence_anniversary = _collectAnniversary();
        fields.recurrence_month_pattern = null;
        fields.recurrence_day_of_month = null;
        fields.recurrence_nth_week = null;
      } else {
        fields.recurrence_month_pattern = null;
        fields.recurrence_day_of_month = null;
        fields.recurrence_nth_week = null;
        fields.recurrence_anniversary = null;
      }
      leadMinutes = enabled ? _shownLead() : null;
      if (enabled && leadSupported) fields.recurrence_reopen_lead = leadMinutes;
      _fillLeadUnits();
      _saveAndReload(this._updateTaskRouted(colIdx, task.id, fields));
    });
    recurrenceValueInput.addEventListener("change", saveInterval);
    recurrenceValueInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") recurrenceValueInput.blur();
    });
    const _blurAfterChange = (el) => this._blurSelectOnChange(el);
    recurrenceUnitSelect.addEventListener("change", saveInterval);
    _blurAfterChange(recurrenceUnitSelect);
    weekdayCheckboxes.forEach((cb) => cb.addEventListener("change", saveWeekdays));
    [basicPatNoneRadio, basicPatDueRadio].forEach((r) => r.addEventListener("change", saveBasicPattern));
    [monthPatNoneRadio, monthPatDueRadio, monthPatDomRadio, monthPatNthRadio].forEach((r) => r.addEventListener("change", saveMonthlyPattern));
    monthDomSelect.addEventListener("change", saveMonthlyPattern);
    monthNthSelect.addEventListener("change", saveMonthlyPattern);
    monthWeekdaySelect.addEventListener("change", saveMonthlyPattern);
    _blurAfterChange(monthDomSelect);
    _blurAfterChange(monthNthSelect);
    _blurAfterChange(monthWeekdaySelect);
    annDayInput.addEventListener("blur", saveAnniversary);
    annDayInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") annDayInput.blur();
    });
    annMonthSelect.addEventListener("change", saveAnniversary);
    _blurAfterChange(annMonthSelect);
    [weekPatNoneRadio, weekPatDueRadio, weekPatOnRadio].forEach((r) => r.addEventListener("change", saveWeekPattern));
    [yearPatNoneRadio, yearPatDueRadio, yearPatOnRadio].forEach((r) => r.addEventListener("change", saveYearPattern));
    [endDateRadio, endCountRadio].forEach((r) => r.addEventListener("change", saveEndCondition));
    recurrenceStartDateInput.addEventListener("blur", saveStartDate);
    recurrenceStartDateInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") recurrenceStartDateInput.blur();
    });
    recurrenceTimeInput.addEventListener("blur", saveRecurrenceTime);
    recurrenceTimeInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") recurrenceTimeInput.blur();
    });
    recurrenceEndDateInput.addEventListener("blur", saveEndCondition);
    recurrenceEndDateInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") recurrenceEndDateInput.blur();
    });
    recurrenceMaxCountInput.addEventListener("change", saveEndCondition);
    recurrenceMaxCountInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") recurrenceMaxCountInput.blur();
    });
    leadInput.addEventListener("change", saveLead);
    leadInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") leadInput.blur();
    });
    leadUnitSelect.addEventListener("change", saveLead);
    _blurAfterChange(leadUnitSelect);
    return this._el("div", { className: "detail-section" }, [
      recurrenceToggleRow,
      recurrenceIntervalRow,
      recurrenceBasicRadioRow,
      recurrenceWeekSection,
      recurrenceMonthSection,
      recurrenceYearRow,
      recurrenceTimeRow,
      recurrenceStartDateRow,
      recurrenceLeadSection,
      recurrenceEndRow,
      recurrenceEndDateWrap,
      recurrenceCountRow
    ]);
  }
  _buildAssignedPersonSection(task, colIdx) {
    const hiddenPersons = (this._sourceCol(colIdx) || {}).hidden_persons || [];
    const assigned = _assignees(task);
    const offered = personEntries(this._hass, hiddenPersons.filter((p) => !assigned.includes(p)));
    const row = this._el("div", { className: "assignee-chip-row" });
    for (const { value, label } of offered) {
      const on = assigned.includes(value);
      const chip = this._el("button", {
        className: "assignee-chip" + (on ? " active" : ""),
        textContent: label,
        title: label
      });
      chip.setAttribute("aria-pressed", on ? "true" : "false");
      chip.addEventListener("click", () => {
        const now = _assignees(task);
        const next = now.includes(value) ? now.filter((p) => p !== value) : [...now, value];
        task.assigned_persons = next;
        task.assigned_person = next[0] || null;
        this._render();
        this._updateTaskRouted(colIdx, task.id, { assigned_persons: next });
      });
      row.appendChild(chip);
    }
    return this._el("div", { className: "detail-section" }, [
      this._el("label", { className: "detail-label", textContent: this._t("assigned_to") }),
      row
    ]);
  }
  // Section picker in the task details: the same section_id update a drag
  // across a section header makes, without needing to drag (hard on phones,
  // and impossible to discover for tasks added outside a section).
  _buildSectionPickerSection(task, colIdx) {
    const sections = (this._columns[colIdx].sections || []).slice().sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    const sectionSelect = this._el("select", {});
    const noneOpt = this._el("option", { value: "", textContent: this._t("ed_default_none") });
    const current = sections.some((x) => x.id === task.section_id) ? task.section_id : "";
    if (!current) noneOpt.selected = true;
    sectionSelect.appendChild(noneOpt);
    for (const sec of sections) {
      const opt = this._el("option", { value: sec.id, textContent: sec.name });
      if (sec.id === current) opt.selected = true;
      sectionSelect.appendChild(opt);
    }
    sectionSelect.addEventListener("change", async () => {
      const sectionId = sectionSelect.value || null;
      task.section_id = sectionId;
      this._render();
      try {
        await this._saveSectionId(colIdx, task.id, sectionId);
      } catch (err) {
        this._showError(`Section update failed: ${err.message || err}`);
        if (this._isExternalCol(colIdx)) await this._reloadExternal();
        else await this._loadAllTasks();
      }
    });
    this._blurSelectOnChange(sectionSelect);
    const sectionWrap = this._el("div", { className: "sel-wrap no-label" }, [sectionSelect]);
    return this._el("div", { className: "detail-section" }, [
      this._el("label", { className: "detail-label", textContent: this._t("section_label") }),
      sectionWrap
    ]);
  }
  _buildTagsSection(task, colIdx) {
    const tagSectionChildren = [
      this._el("label", { className: "detail-label", textContent: this._t("tags") })
    ];
    const taskTags = task.tags || [];
    if (taskTags.length > 0) {
      const tagListEl = this._el("div", { className: "tag-list" });
      for (const tag of taskTags) {
        const removeBtn = this._el("button", {
          className: "remove-tag-btn",
          title: this._t("remove_tag"),
          textContent: "×"
        });
        removeBtn.addEventListener("click", () => {
          const newTags = taskTags.filter((t) => t !== tag);
          task.tags = newTags;
          this._render();
          this._updateTaskRouted(colIdx, task.id, { tags: newTags });
        });
        tagListEl.appendChild(
          this._el("span", { className: "tag-item" }, [
            this._el("span", { textContent: "#" + tag }),
            removeBtn
          ])
        );
      }
      tagSectionChildren.push(tagListEl);
    }
    const tagInput = this._el("input", {
      type: "text",
      placeholder: this._t("tag_placeholder"),
      "data-focus-key": "tag_input",
      autocomplete: "off"
    });
    const tagInputWrap = this._el("div", { className: "field-wrap" }, [
      tagInput,
      this._el("span", { textContent: this._t("add_tag").replace("+ ", "") })
    ]);
    const dropdown = this._el("div", {
      className: "tag-autocomplete-dropdown",
      role: "listbox",
      "aria-label": this._t("tag_suggestions_label")
    });
    dropdown.hidden = true;
    const state = { activeIndex: -1, items: [] };
    const applyHighlight = () => {
      for (let i = 0; i < state.items.length; i++) {
        state.items[i].classList.toggle("highlighted", i === state.activeIndex);
      }
    };
    const refresh = () => {
      const q = tagInput.value.trim().replace(/^#/, "").toLowerCase();
      const catalog = this._columns[colIdx]?.tagCatalog || [];
      const known = [.../* @__PURE__ */ new Set([...catalog, ...this._collectAllKnownTags()])];
      const taken = new Set(task.tags || []);
      const suggestions = known.filter((t) => !taken.has(t) && (q === "" || t.startsWith(q)));
      const typoFixes = q && !catalog.includes(q) ? catalog.filter((t) => !taken.has(t) && !suggestions.includes(t) && this._isNearMiss(q, t)) : [];
      dropdown.innerHTML = "";
      state.items = [];
      state.activeIndex = -1;
      for (const tag of typoFixes) {
        const item = this._el("div", {
          className: "tag-autocomplete-item did-you-mean",
          role: "option",
          "data-tag": tag,
          textContent: this._t("tag_did_you_mean", "#" + tag)
        });
        item.addEventListener("mousedown", (e) => {
          e.preventDefault();
          this._addTagFromSuggestion(task, colIdx, tagInput, tag);
        });
        dropdown.appendChild(item);
        state.items.push(item);
      }
      if (suggestions.length === 0 && typoFixes.length === 0) {
        dropdown.appendChild(this._el("div", {
          className: "tag-autocomplete-empty",
          textContent: this._t("tag_no_matches")
        }));
        return;
      }
      for (const tag of suggestions) {
        const item = this._el("div", {
          className: "tag-autocomplete-item" + (catalog.includes(tag) ? " catalog" : ""),
          role: "option",
          "data-tag": tag,
          textContent: "#" + tag
        });
        item.addEventListener("mousedown", (e) => {
          e.preventDefault();
          this._addTagFromSuggestion(task, colIdx, tagInput, tag);
        });
        dropdown.appendChild(item);
        state.items.push(item);
      }
    };
    tagInput.addEventListener("focus", () => {
      dropdown.hidden = false;
      refresh();
    });
    tagInput.addEventListener("input", () => {
      dropdown.hidden = false;
      refresh();
    });
    tagInput.addEventListener("blur", () => {
      setTimeout(() => {
        dropdown.hidden = true;
        state.activeIndex = -1;
      }, 120);
    });
    tagInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!dropdown.hidden) {
          e.preventDefault();
          dropdown.hidden = true;
          state.activeIndex = -1;
        }
        return;
      }
      const n = state.items.length;
      const listOpen = !dropdown.hidden && n > 0;
      const tabForward = e.key === "Tab" && !e.shiftKey;
      const tabBackward = e.key === "Tab" && e.shiftKey;
      if (listOpen && (e.key === "ArrowDown" || tabForward)) {
        e.preventDefault();
        state.activeIndex = state.activeIndex < 0 ? 0 : (state.activeIndex + 1) % n;
        applyHighlight();
        state.items[state.activeIndex].scrollIntoView({ block: "nearest" });
        return;
      }
      if (listOpen && (e.key === "ArrowUp" || tabBackward)) {
        e.preventDefault();
        state.activeIndex = state.activeIndex < 0 ? n - 1 : (state.activeIndex - 1 + n) % n;
        applyHighlight();
        state.items[state.activeIndex].scrollIntoView({ block: "nearest" });
        return;
      }
      if (e.key === "Enter") {
        if (listOpen && state.activeIndex >= 0) {
          e.preventDefault();
          const pick = state.items[state.activeIndex].dataset.tag;
          this._addTagFromSuggestion(task, colIdx, tagInput, pick);
        } else {
          this._commitNewTag(task, colIdx, tagInput);
        }
      }
    });
    const anchor = this._el("div", { className: "tag-autocomplete-anchor" }, [
      tagInputWrap,
      dropdown
    ]);
    tagSectionChildren.push(anchor);
    return this._el("div", { className: "detail-section" }, tagSectionChildren);
  }
  // Damerau-free edit distance ≤ 1 (short tags) or ≤ 2, early-exit: good
  // enough to catch "kitchn" / "kichen" for "kitchen" without flagging
  // unrelated short words.
  _isNearMiss(a, b) {
    if (a === b) return false;
    const max = Math.min(a.length, b.length) <= 4 ? 1 : 2;
    if (Math.abs(a.length - b.length) > max) return false;
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      let rowMin = i;
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        rowMin = Math.min(rowMin, cur[j]);
      }
      if (rowMin > max) return false;
      prev = cur;
    }
    return prev[b.length] <= max;
  }
  _collectAllKnownTags() {
    const all = /* @__PURE__ */ new Set();
    for (const cs of this._columns || []) {
      for (const t of cs?.tasks || []) {
        for (const tag of t.tags || []) all.add(tag);
      }
    }
    return [...all].sort();
  }
  _commitNewTag(task, colIdx, tagInput) {
    const val = tagInput.value.trim().toLowerCase();
    const taskTags = task.tags || [];
    if (val && !taskTags.includes(val)) {
      const newTags = [...taskTags, val];
      task.tags = newTags;
      tagInput.value = "";
      this._render();
      this._updateTaskRouted(colIdx, task.id, { tags: newTags });
    } else {
      tagInput.value = "";
    }
  }
  _addTagFromSuggestion(task, colIdx, tagInput, tag) {
    const taskTags = task.tags || [];
    tagInput.value = "";
    if (taskTags.includes(tag)) return;
    const newTags = [...taskTags, tag];
    task.tags = newTags;
    this._render();
    this._updateTaskRouted(colIdx, task.id, { tags: newTags });
  }
  _buildRemindersSection(task, colIdx) {
    const taskReminders = task.reminders || [];
    const reminderSectionChildren = [
      this._el("label", { className: "detail-label", textContent: this._t("reminder") })
    ];
    const _rebuildReminders = (newReminders) => {
      task.reminders = newReminders;
      this._render();
      this._updateTaskRouted(colIdx, task.id, { reminders: newReminders });
    };
    for (let ri = 0; ri < taskReminders.length; ri++) {
      const offset = taskReminders[ri];
      const sel = this._el("select", {});
      for (const opt of reminderOffsetOptions(this, offset)) sel.appendChild(opt);
      sel.addEventListener("change", () => {
        const updated = [...taskReminders];
        updated[ri] = parseInt(sel.value, 10);
        _rebuildReminders(updated);
      });
      this._blurSelectOnChange(sel);
      const removeBtn = this._el("button", {
        className: "reminder-remove",
        textContent: "×",
        title: this._t("remove_reminder")
      });
      removeBtn.addEventListener("click", () => {
        const updated = taskReminders.filter((_, i) => i !== ri);
        _rebuildReminders(updated);
      });
      const remSelWrap = this._el("div", { className: "sel-wrap" }, [
        sel,
        this._el("span", { textContent: this._t("reminder") })
      ]);
      reminderSectionChildren.push(this._el("div", { className: "reminder-row" }, [remSelWrap, removeBtn]));
    }
    if (taskReminders.length < MAX_REMINDERS) {
      const addReminderBtn = this._el("button", {
        className: "add-reminder-btn",
        textContent: this._t("rem_add")
      });
      addReminderBtn.addEventListener("click", () => {
        const used = new Set(taskReminders);
        _rebuildReminders([...taskReminders, nextFreeReminderOffset(used)]);
      });
      reminderSectionChildren.push(addReminderBtn);
    }
    return this._el("div", { className: "detail-section" }, reminderSectionChildren);
  }
  _buildActionsSection(task, colIdx) {
    const col = this._sourceCol(colIdx);
    const children = [];
    children.push(...this._extraTaskActions(task, colIdx));
    const moveTargets = this._moveTargets(colIdx);
    if (col.show_move !== false && moveTargets.length > 0) {
      const moveBtn = this._el("button", {
        className: "move-task-btn",
        textContent: this._t("move_task")
      });
      moveBtn.addEventListener("click", () => this._moveTaskViaDialog(task, colIdx, moveTargets));
      children.push(moveBtn);
    }
    {
      const dupBtn = this._el("button", {
        className: "duplicate-task-btn",
        textContent: this._t("duplicate_task")
      });
      dupBtn.addEventListener("click", () => {
        this._closeTaskDetailSheet();
        this._duplicateTask(task, colIdx);
      });
      children.push(dupBtn);
    }
    const deleteBtn = this._el("button", {
      className: "delete-task-btn",
      textContent: this._t("delete_task")
    });
    deleteBtn.addEventListener("click", () => {
      this._closeTaskDetailSheet();
      this._deleteTask(task.id, colIdx);
    });
    children.push(deleteBtn);
    return this._el("div", { className: "detail-actions" }, children);
  }
  async _duplicateTask(task, colIdx) {
    if (this._isExternalCol(colIdx)) {
      let err = null;
      try {
        await this._callWs("home_tasks/duplicate_external_task", {
          entity_id: this._colEntityId(colIdx),
          task_uid: task.id,
          assigned_person: task.assigned_person ?? null
        }, { rethrow: true });
      } catch (e) {
        err = e;
      }
      if (err && !this._isWsTimeout(err)) this._showError(this._t("duplicate_failed"));
      this._reloadExternal(colIdx);
      return;
    }
    const newTask = await this._callWs("home_tasks/duplicate_task", {
      list_id: this._colListId(colIdx),
      task_id: task.id,
      assigned_person: task.assigned_person ?? null
    });
    if (!newTask) return;
    await this._loadAllTasks();
  }
  // Possible move targets for a task in colIdx (issue #47): every native
  // list except the source list, plus the external lists shown as other
  // columns of this card (a cross move needs an entity_id, which the card
  // only knows for configured columns).
  _moveTargets(colIdx) {
    const targets = [];
    const srcIsExternal = this._isExternalCol(colIdx);
    const srcListId = srcIsExternal ? null : this._colListId(colIdx);
    for (const list of this._lists || []) {
      if (list.id !== srcListId) targets.push({ label: list.name, list_id: list.id });
    }
    const srcEntityId = srcIsExternal ? this._colEntityId(colIdx) : null;
    const seen = /* @__PURE__ */ new Set();
    for (let i = 0; i < (this._sourceCols() || []).length; i++) {
      if (!this._isExternalCol(i)) continue;
      const eid = this._colEntityId(i);
      if (!eid || eid === srcEntityId || seen.has(eid)) continue;
      seen.add(eid);
      const st = this._hass && this._hass.states ? this._hass.states[eid] : null;
      targets.push({ label: st && st.attributes && st.attributes.friendly_name || eid, entity_id: eid });
    }
    return targets;
  }
  async _moveTaskViaDialog(task, colIdx, targets) {
    const choice = await this._moveDialog(task, targets);
    if (!choice) return;
    this._closeTaskDetailSheet();
    const payload = { task_id: task.id };
    if (this._isExternalCol(colIdx)) payload.source_entity_id = this._colEntityId(colIdx);
    else payload.source_list_id = this._colListId(colIdx);
    if (choice.entity_id) payload.target_entity_id = choice.entity_id;
    else payload.target_list_id = choice.list_id;
    await this._execMove(payload);
    await this._loadAllTasks();
    if (payload.source_entity_id || payload.target_entity_id) this._reloadExternal();
  }
  // Single move executor shared by cross-column drag & drop and the detail
  // sheet's Move dialog: native→native goes through the move_task fast path,
  // anything external through move_task_cross. Failures (backend errors,
  // disconnects) surface as the in-card error toast instead of vanishing in
  // _callWs's silent catch. Returns true on success.
  async _execMove(payload) {
    const bothNative = !!(payload.source_list_id && payload.target_list_id);
    const msg = {
      type: bothNative ? "home_tasks/move_task" : "home_tasks/move_task_cross",
      ...payload
    };
    try {
      await this._hass.callWS(msg);
      return true;
    } catch (err) {
      this._showError("Move failed: " + (err && err.message || err));
      return false;
    }
  }
  // The confirm dialog plus a target <select>; resolves with the chosen
  // target object, or null on cancel/Esc/backdrop click.
  _moveDialog(task, targets) {
    const sel = this._el(
      "select",
      { className: "ht-move-select" },
      targets.map((t, i) => this._el("option", { value: String(i), textContent: t.label }))
    );
    return this._modalDialog({
      message: this._t("move_task_msg", task.title),
      okLabel: this._t("move_task"),
      body: [sel],
      resolveOk: () => targets[sel.value]
    });
  }
  _buildImageSection(task, colIdx) {
    const col = this._sourceCol(colIdx);
    const isGenerating = this._generatingImage.has(task.id);
    const children = [];
    if (task.image_url) {
      const imgWrap = this._el("div", { className: "task-image-wrap" });
      const img = this._el("img", { className: "task-image", src: task.image_url, alt: task.title });
      imgWrap.appendChild(img);
      const removeBtn = this._el("button", { className: "task-image-remove", title: this._t("img_remove") });
      removeBtn.innerHTML = `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`;
      removeBtn.addEventListener("click", () => this._saveImageUrl(task, colIdx, null));
      imgWrap.appendChild(removeBtn);
      children.push(imgWrap);
    }
    const busy = isGenerating;
    const genBtn = this._el("button", {
      className: "generate-image-btn" + (busy ? " generating" : ""),
      disabled: busy
    });
    if (isGenerating) {
      genBtn.innerHTML = `<span class="spinner"></span> ${this._t("img_generating")}`;
    } else {
      genBtn.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" style="margin-right:6px;vertical-align:-3px"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-1 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>${task.image_url ? this._t("img_regenerate") : "✨ " + this._t("img_generate")}`;
    }
    genBtn.addEventListener("click", () => this._generateTaskImage(task, colIdx, !!task.image_url));
    children.push(genBtn);
    const selectBtn = this._el("button", {
      className: "generate-image-btn",
      disabled: busy
    });
    selectBtn.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" style="margin-right:6px;vertical-align:-3px"><path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-1 9H9V9h10v2zm-4 4H9v-2h6v2zm4-8H9V5h10v2z"/></svg>${this._t("img_from_media")}`;
    selectBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this._openMediaPicker(task, colIdx);
    });
    children.push(selectBtn);
    return this._el("div", { className: "detail-section detail-section--image" }, [
      this._el("label", { className: "detail-label", textContent: this._t("img_label") }),
      this._el("div", { className: "image-section-body" }, children)
    ]);
  }
  async _openMediaPicker(task, colIdx) {
    const navStack = [];
    const dialog = document.createElement("dialog");
    dialog.className = "mb-dialog";
    const header = this._el("div", { className: "mb-header" }, [
      this._el("span", { className: "mb-title", textContent: this._t("mb_title") })
    ]);
    const closeBtn = document.createElement("button");
    closeBtn.className = "mb-close";
    const closeIco = document.createElement("ha-icon");
    closeIco.setAttribute("icon", "mdi:close");
    closeIco.style.cssText = "--mdc-icon-size:20px;";
    closeBtn.appendChild(closeIco);
    closeBtn.addEventListener("click", () => {
      dialog.close();
      dialog.remove();
    });
    header.appendChild(closeBtn);
    const list = this._el("div", { className: "mb-list" });
    const load = async (id) => {
      list.innerHTML = `<div class="mb-status">${this._t("mb_loading")}</div>`;
      try {
        const data = await this._hass.callWS({
          type: "media_source/browse_media",
          media_content_id: id
        });
        list.innerHTML = "";
        if (navStack.length > 0) {
          const prev = navStack[navStack.length - 1];
          const backBtn = document.createElement("button");
          backBtn.className = "mb-item mb-back";
          const backIco = document.createElement("ha-icon");
          backIco.setAttribute("icon", "mdi:arrow-left");
          backIco.style.cssText = "--mdc-icon-size:20px;flex-shrink:0;";
          backBtn.append(backIco, prev.title);
          backBtn.addEventListener("click", () => {
            navStack.pop();
            load(prev.id);
          });
          list.appendChild(backBtn);
        }
        const crumb = this._el("div", { className: "mb-crumb", textContent: data.title || this._t("mb_root") });
        list.appendChild(crumb);
        const children = data.children || [];
        const folders = children.filter((i) => i.can_expand);
        const files = children.filter((i) => !i.can_expand);
        const pickFile = async (item) => {
          await this._saveImageUrl(task, colIdx, item.media_content_id || item.thumbnail);
          dialog.close();
          dialog.remove();
        };
        for (const item of folders) {
          const row = document.createElement("button");
          row.className = "mb-item mb-folder";
          const ico = document.createElement("ha-icon");
          const iconMap = { directory: "mdi:folder", image: "mdi:folder-image", music: "mdi:folder-music", video: "mdi:folder-play" };
          ico.setAttribute("icon", iconMap[item.media_class] || "mdi:folder");
          ico.style.cssText = "--mdc-icon-size:24px;flex-shrink:0;color:var(--secondary-text-color);";
          row.appendChild(ico);
          row.appendChild(this._el("span", { className: "mb-item-title", textContent: item.title }));
          const chev = document.createElement("ha-icon");
          chev.setAttribute("icon", "mdi:chevron-right");
          chev.style.cssText = "--mdc-icon-size:18px;flex-shrink:0;color:var(--secondary-text-color);";
          row.appendChild(chev);
          row.addEventListener("click", () => {
            navStack.push({ id, title: data.title || this._t("mb_back") });
            load(item.media_content_id);
          });
          list.appendChild(row);
        }
        if (files.length > 0) {
          const grid = this._el("div", { className: "mb-grid" });
          for (const item of files) {
            const cell = document.createElement("button");
            cell.className = "mb-grid-item";
            const isImage = item.media_class === "image" || /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(item.title || "");
            if (item.thumbnail) {
              const img = this._el("img", { className: "mb-grid-thumb", alt: item.title });
              this._fetchAuthThumb(item.thumbnail).then((src) => {
                img.src = src;
              });
              cell.appendChild(img);
            } else if (isImage) {
              const img = this._el("img", { className: "mb-grid-thumb", alt: item.title });
              cell.appendChild(img);
              this._hass.callWS({ type: "media_source/resolve_media", media_content_id: item.media_content_id }).then((r) => this._fetchAuthThumb(r.url)).then((src) => {
                img.src = src;
              }).catch(() => {
                img.remove();
                const ico = document.createElement("ha-icon");
                ico.setAttribute("icon", "mdi:image");
                ico.style.cssText = "--mdc-icon-size:40px;color:var(--secondary-text-color);";
                cell.insertBefore(ico, cell.firstChild);
              });
            } else {
              const ico = document.createElement("ha-icon");
              ico.setAttribute("icon", "mdi:image");
              ico.style.cssText = "--mdc-icon-size:40px;color:var(--secondary-text-color);";
              cell.appendChild(ico);
            }
            cell.appendChild(this._el("span", { className: "mb-grid-title", textContent: item.title }));
            cell.addEventListener("click", () => pickFile(item));
            grid.appendChild(cell);
          }
          list.appendChild(grid);
        }
        if (!data.children?.length) {
          list.appendChild(this._el("div", { className: "mb-status", textContent: this._t("mb_empty") }));
        }
      } catch (e) {
        list.innerHTML = `<div class="mb-status mb-error">${this._t("mb_error")}${e.message || e}</div>`;
      }
    };
    dialog.append(header, list);
    dialog.addEventListener("close", () => {
      dialog.remove();
      this._revokeThumbCache();
    });
    this.shadowRoot.appendChild(dialog);
    dialog.showModal();
    await load("media-source://media_source");
  }
  // Replace a task's tile(s) in place (any column) so an image change shows
  // without a full _render() — which would reset the page scroll ("jump").
  _refreshTaskTileEverywhere(taskId) {
    this.shadowRoot.querySelectorAll(`.task-tile[data-task-id="${CSS.escape(String(taskId))}"]`).forEach((el) => {
      const wrap = el.closest(".tile-grid-wrap");
      const ci = wrap ? parseInt(wrap.dataset.colIdx, 10) : NaN;
      if (Number.isNaN(ci)) return;
      const cs = this._columns[ci];
      const t = cs && cs.tasks ? cs.tasks.find((x) => x.id === taskId) : null;
      if (t) el.replaceWith(this._buildTaskTile(t, ci));
    });
  }
  // Refresh only the image section inside an open detail sheet (so the spinner
  // and the finished image appear without rebuilding the body or scrolling it).
  _refreshOpenSheetImage(taskId, colIdx) {
    const oldSec = this.shadowRoot.querySelector(".task-detail-sheet .detail-section--image");
    if (!oldSec) return;
    const cs = this._columns[colIdx];
    const task = cs && cs.tasks ? cs.tasks.find((t) => t.id === taskId) : null;
    if (!task) return;
    const body = this.shadowRoot.querySelector(".task-detail-sheet .sheet-body");
    const st = body ? body.scrollTop : 0;
    oldSec.replaceWith(this._buildImageSection(task, colIdx));
    if (body) body.scrollTop = st;
  }
  async _generateTaskImage(task, colIdx, force = false) {
    const col = this._sourceCol(colIdx);
    const imgCfg = this._config.image_generation || {};
    this._generatingImage.add(task.id);
    this._refreshOpenSheetImage(task.id, colIdx);
    const payload = {
      type: "home_tasks/generate_task_image",
      task_id: task.id,
      force
    };
    if (col.entity_id) payload.todo_entity_id = col.entity_id;
    else payload.entry_id = col.list_id;
    if (imgCfg.prompt_prefix) payload.prompt_prefix = imgCfg.prompt_prefix;
    if (imgCfg.entity_id) payload.entity_id = imgCfg.entity_id;
    try {
      const result = await this._hass.callWS(payload);
      const newImageUrl = result.task?.image_url;
      const titleKey = (task.title || "").trim().toLowerCase();
      const sourceKey = this._colSourceKey(colIdx);
      const sourceShares = this._colSharesImages(colIdx);
      for (let ci = 0; ci < this._columns.length; ci++) {
        const cs = this._columns[ci];
        if (!cs || !cs.tasks) continue;
        const sameSource = this._colSourceKey(ci) === sourceKey;
        const sharesWithSource = sameSource || sourceShares && this._colSharesImages(ci);
        for (let i = 0; i < cs.tasks.length; i++) {
          const t = cs.tasks[i];
          if (sameSource && t.id === task.id) {
            cs.tasks[i] = result.task;
          } else if (sharesWithSource && newImageUrl && titleKey && (t.title || "").trim().toLowerCase() === titleKey) {
            cs.tasks[i] = { ...t, image_url: newImageUrl };
          }
        }
      }
    } catch (err) {
      console.error("Image generation failed:", err);
      alert(this._t("img_generate_failed") + (err.message || err));
    } finally {
      this._generatingImage.delete(task.id);
      this._refreshOpenSheetImage(task.id, colIdx);
      this._refreshTaskTileEverywhere(task.id);
    }
  }
  async _fetchAuthThumb(url) {
    if (!url || !url.startsWith("/")) return url;
    this._thumbCache = this._thumbCache || /* @__PURE__ */ new Map();
    if (this._thumbCache.has(url)) return this._thumbCache.get(url);
    try {
      const token = this._hass.auth?.data?.access_token;
      if (!token) return url;
      const resp = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      if (!resp.ok) return url;
      const blobUrl = URL.createObjectURL(await resp.blob());
      this._thumbCache.set(url, blobUrl);
      return blobUrl;
    } catch {
      return url;
    }
  }
  // Revoke + drop cached blob: thumbnail URLs (called when the media picker
  // closes) so browsing large libraries repeatedly doesn't leak blob memory.
  _revokeThumbCache() {
    if (!this._thumbCache) return;
    for (const v of this._thumbCache.values()) {
      if (typeof v === "string" && v.startsWith("blob:")) URL.revokeObjectURL(v);
    }
    this._thumbCache.clear();
  }
  async _saveImageUrl(task, colIdx, url) {
    const col = this._sourceCol(colIdx);
    try {
      let result;
      if (col.entity_id) {
        const overlay = await this._hass.callWS({
          type: "home_tasks/update_external_overlay",
          entity_id: col.entity_id,
          task_uid: task.id,
          image_url: url
        });
        result = { ...task, image_url: overlay?.image_url ?? url };
      } else {
        result = await this._hass.callWS({
          type: "home_tasks/update_task",
          list_id: col.list_id,
          task_id: task.id,
          image_url: url
        });
      }
      const sourceKey = this._colSourceKey(colIdx);
      for (let ci = 0; ci < this._columns.length; ci++) {
        if (this._colSourceKey(ci) !== sourceKey) continue;
        const cs = this._columns[ci];
        const idx = cs?.tasks?.findIndex((t) => t.id === task.id) ?? -1;
        if (idx >= 0) cs.tasks[idx] = result;
      }
      this._refreshOpenSheetImage(task.id, colIdx);
      this._refreshTaskTileEverywhere(task.id);
    } catch (err) {
      console.error("Failed to save image URL:", err);
      alert(this._t("img_save_failed") + (err.message || err));
    }
  }
  _buildHistorySection(task) {
    const taskHistory = (task.history || []).slice().reverse();
    const histContent = this._el("div", { className: "history-list" });
    if (taskHistory.length === 0) {
      histContent.appendChild(this._el("p", { className: "history-empty", textContent: this._t("history_empty") }));
    } else {
      for (const entry of taskHistory) {
        histContent.appendChild(this._buildHistoryEntry(entry));
      }
    }
    return this._el("div", { className: "detail-section" }, [
      this._el("label", { className: "detail-label", textContent: this._t("history") }),
      histContent
    ]);
  }
  _buildHistoryEntry(entry) {
    const row = this._el("div", { className: "history-entry" });
    const ts = new Date(entry.ts);
    const tsStr = this._fmtTimestamp(ts);
    const { icon, text } = this._formatHistoryEntry(entry);
    const byLabel = entry.by && entry.by !== "recurrence" ? ` · ${entry.by === "user" ? this._t("hist_by_user") : entry.by}` : "";
    row.appendChild(this._el("span", { className: "history-icon", textContent: icon }));
    row.appendChild(this._el("span", { className: "history-text", textContent: text + byLabel }));
    row.appendChild(this._el("span", { className: "history-ts", textContent: tsStr }));
    return row;
  }
  _formatHistoryEntry(entry) {
    if (entry.action === "created") {
      return { icon: "★", text: this._t("history_created") };
    }
    if (entry.action === "completed") {
      return { icon: "✓", text: this._t("history_completed") };
    }
    if (entry.action === "reopened") {
      const text = entry.by === "recurrence" ? this._t("history_reset") : this._t("history_reopened");
      return { icon: "↺", text };
    }
    if (entry.action === "updated") {
      return { icon: "✎", text: this._formatHistoryUpdateText(entry) };
    }
    return { icon: "•", text: "" };
  }
  _formatHistoryUpdateText(entry) {
    const fieldNames = {
      title: this._t("hist_title"),
      due_date: this._t("due_date"),
      due_time: this._t("due_time_lbl"),
      priority: this._t("priority"),
      assigned_person: this._t("assigned_to"),
      assigned_persons: this._t("assigned_to"),
      tags: this._t("tags"),
      notes: this._t("notes"),
      recurrence_enabled: this._t("recurrence")
    };
    const lbl = fieldNames[entry.field] || entry.field;
    if (entry.field === "recurrence_enabled") {
      return `${lbl}: ${entry.to ? this._t("recurrence_enabled") : this._t("history_disabled")}`;
    }
    if (entry.from !== void 0 || entry.to !== void 0) {
      return `${lbl}: ${this._formatHistoryValue(entry.from, entry.field)} → ${this._formatHistoryValue(entry.to, entry.field)}`;
    }
    return `${lbl} ${this._t("history_changed")}`;
  }
  _formatHistoryValue(v, field) {
    if (v == null) return "–";
    if (field === "priority") {
      return this._priorityLabel(v) || String(v);
    }
    if (field === "assigned_person") {
      return this._hass?.states?.[v]?.attributes?.friendly_name || v;
    }
    if (field === "assigned_persons") {
      const names = (Array.isArray(v) ? v : []).map((p) => this._hass?.states?.[p]?.attributes?.friendly_name || p);
      return names.join(", ") || "–";
    }
    if (field === "tags") {
      return Array.isArray(v) ? v.join(", ") || "–" : String(v);
    }
    return String(v);
  }
  _isInteractiveTarget(el) {
    if (!el) return false;
    const tag = el.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable === true || typeof el.closest === "function" && !!el.closest(".notes-view");
  }
  _buildSubTask(taskId, sub, colIdx) {
    const isEditing = this._editingSubTaskId === sub.id;
    const handle = this._el("span", {
      className: "sub-drag-handle",
      textContent: "∷",
      title: this._t("drag_handle")
    });
    const checkbox = this._el("input", { type: "checkbox", checked: sub.completed });
    checkbox.addEventListener(
      "change",
      () => this._toggleSubTask(taskId, sub.id, sub.completed, colIdx)
    );
    const checkmark = this._el("span", { className: "checkmark" });
    const label = this._el("label", { className: "checkbox-container small" }, [
      checkbox,
      checkmark
    ]);
    let titleEl;
    if (isEditing) {
      titleEl = this._el("input", {
        type: "text",
        className: "edit-sub-input",
        value: sub.title,
        "data-focus-key": `sub_title_${sub.id}`
      });
      titleEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          this._editingSubTaskId = null;
          this._updateSubTaskTitle(taskId, sub.id, titleEl.value, colIdx);
        } else if (e.key === "Escape") {
          this._editingSubTaskId = null;
          this._render();
        }
      });
      titleEl.addEventListener("blur", () => {
        if (this._editingSubTaskId === sub.id) this._updateSubTaskTitle(taskId, sub.id, titleEl.value, colIdx);
      });
      setTimeout(() => {
        titleEl.focus();
        titleEl.select();
      }, 0);
    } else {
      let subCls = "sub-title";
      if (sub.completed) subCls += " completed";
      titleEl = this._el("span", { className: subCls, textContent: sub.title });
      titleEl.addEventListener("dblclick", () => {
        this._editingSubTaskId = sub.id;
        this._render();
      });
    }
    const deleteBtn = this._el("button", {
      className: "delete-sub-btn",
      title: this._t("delete_sub"),
      textContent: "×"
    });
    deleteBtn.addEventListener("click", () => this._deleteSubTask(taskId, sub.id, colIdx));
    const subEl = this._el("div", { className: "sub-task" }, [handle, label, titleEl, deleteBtn]);
    subEl.draggable = true;
    subEl.dataset.subTaskId = sub.id;
    subEl.addEventListener("dragstart", (e) => {
      e.stopPropagation();
      this._draggedSubTaskId = sub.id;
      e.dataTransfer.effectAllowed = "move";
      subEl.classList.add("dragging");
    });
    subEl.addEventListener("dragend", (e) => {
      e.stopPropagation();
      this._finishSubDrag(taskId, colIdx);
    });
    subEl.addEventListener("dragover", (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.dataTransfer.dropEffect = "move";
      if (!this._draggedSubTaskId || this._draggedSubTaskId === sub.id) return;
      const draggedEl = this.shadowRoot.querySelector(`.sub-task[data-sub-task-id="${CSS.escape(this._draggedSubTaskId)}"]`);
      this._liveMoveSubTask(draggedEl, subEl, e.clientY);
    });
    subEl.addEventListener("drop", (e) => {
      e.preventDefault();
      e.stopPropagation();
      this._finishSubDrag(taskId, colIdx);
    });
    handle.addEventListener("touchstart", (e) => {
      e.stopPropagation();
      if (e.touches.length !== 1) return;
      const touch = e.touches[0];
      this._subTouchStartTimer = setTimeout(() => {
        this._draggedSubTaskId = sub.id;
        subEl.classList.add("dragging");
        const rect = subEl.getBoundingClientRect();
        const clone = subEl.cloneNode(true);
        clone.style.cssText = `position:fixed;top:${rect.top}px;left:${rect.left}px;width:${rect.width}px;z-index:1000;opacity:0.85;pointer-events:none;box-shadow:0 4px 12px rgba(0,0,0,0.3);background:var(--todo-bg,#fff);border-radius:4px;border:1px solid var(--todo-primary,#03a9f4);`;
        this.shadowRoot.appendChild(clone);
        this._subTouchClone = clone;
        this._subTouchOffsetY = touch.clientY - rect.top;
      }, 150);
    }, { passive: true });
    const onSubTouchMove = (e) => {
      if (!this._draggedSubTaskId) {
        clearTimeout(this._subTouchStartTimer);
        this._subTouchStartTimer = null;
        return;
      }
      e.preventDefault();
      const touch = e.touches[0];
      if (this._subTouchClone) this._subTouchClone.style.top = `${touch.clientY - this._subTouchOffsetY}px`;
      if (this._subTouchClone) this._subTouchClone.style.display = "none";
      const shadowEl = this.shadowRoot.elementFromPoint(touch.clientX, touch.clientY);
      if (this._subTouchClone) this._subTouchClone.style.display = "";
      const target = shadowEl?.closest(".sub-task");
      if (target && target.dataset.subTaskId && target.dataset.subTaskId !== this._draggedSubTaskId) {
        const draggedEl = this.shadowRoot.querySelector(`.sub-task[data-sub-task-id="${CSS.escape(this._draggedSubTaskId)}"]`);
        this._liveMoveSubTask(draggedEl, target, touch.clientY);
      }
    };
    const onSubTouchEnd = () => {
      clearTimeout(this._subTouchStartTimer);
      this._subTouchStartTimer = null;
      if (this._draggedSubTaskId) this._finishSubDrag(taskId, colIdx);
    };
    handle.addEventListener("touchmove", onSubTouchMove, { passive: false });
    handle.addEventListener("touchend", onSubTouchEnd);
    handle.addEventListener("touchcancel", onSubTouchEnd);
    return subEl;
  }
  // --- Drag & Drop ---
  _getOrderFromDom(colIdx) {
    const taskList = this.shadowRoot.querySelector(`.task-list[data-col-idx="${CSS.escape(String(colIdx))}"]`);
    if (!taskList) return [];
    return Array.from(taskList.querySelectorAll(".task")).map((el) => el.dataset.taskId);
  }
  // Walks the rendered list in order and returns [{taskId, sectionId}] pairs
  // where sectionId is the id of the most recent section header (or null if
  // the task sits in the unsorted top bucket / "__done__" for the Done bucket).
  // Tasks inside a section live in a .section-body wrapper; tasks in the
  // unsorted top bucket are direct children of the task-list.
  _getOrderWithSectionFromDom(colIdx) {
    const taskList = this.shadowRoot.querySelector(`.task-list[data-col-idx="${CSS.escape(String(colIdx))}"]`);
    if (!taskList) return [];
    const result = [];
    let currentSection = null;
    for (const el of taskList.children) {
      if (el.classList.contains("section-header")) {
        currentSection = el.dataset.sectionId || null;
      } else if (el.classList.contains("section-body")) {
        for (const inner of el.children) {
          if (inner.classList.contains("task")) {
            result.push({ taskId: inner.dataset.taskId, sectionId: currentSection });
          }
        }
      } else if (el.classList.contains("task")) {
        result.push({ taskId: el.dataset.taskId, sectionId: null });
      }
    }
    return result;
  }
  _mergeHiddenTasks(colIdx, visibleOrder, draggedId = null) {
    const cs = this._columns[colIdx];
    if (this._sourceCol(colIdx)?.overdue_first === true) {
      const pinned = new Set(
        (cs.tasks || []).filter((t) => !t.completed && this._isDueDateOverdue(t.due_date) && String(t.id) !== String(draggedId)).map((t) => t.id)
      );
      visibleOrder = visibleOrder.filter((id) => !pinned.has(id));
    }
    const filteredIds = new Set(visibleOrder);
    const hiddenIds = cs.tasks.map((t) => t.id).filter((id) => !filteredIds.has(id));
    const fullOrder = [...visibleOrder];
    const origOrder = cs.tasks.map((t) => t.id);
    for (const hid of hiddenIds) {
      const origIdx = origOrder.indexOf(hid);
      let insertIdx = fullOrder.length;
      for (let i = origIdx - 1; i >= 0; i--) {
        const prevId = origOrder[i];
        const posInNew = fullOrder.indexOf(prevId);
        if (posInNew !== -1) {
          insertIdx = posInNew + 1;
          break;
        }
      }
      fullOrder.splice(insertIdx, 0, hid);
    }
    return fullOrder;
  }
  _liveMoveTask(draggedEl, targetEl, clientX, clientY) {
    if (!draggedEl || !targetEl || draggedEl === targetEl) return;
    const targetList = targetEl.parentNode;
    if (!targetList) return;
    const siblings = [...targetList.querySelectorAll(".task:not(.dragging), .section-header")];
    const before = new Map(siblings.map((el) => [el, el.getBoundingClientRect()]));
    const targetRect = targetEl.getBoundingClientRect();
    const sideBySide = getComputedStyle(targetList).display === "grid";
    const inFirstHalf = sideBySide ? clientX < targetRect.left + targetRect.width / 2 : clientY < targetRect.top + targetRect.height / 2;
    if (inFirstHalf) {
      targetList.insertBefore(draggedEl, targetEl);
    } else {
      targetList.insertBefore(draggedEl, targetEl.nextSibling);
    }
    siblings.forEach((el) => {
      const was = before.get(el);
      const now = el.getBoundingClientRect();
      const dx = was ? was.left - now.left : 0;
      const dy = was ? was.top - now.top : 0;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      el.style.transition = "none";
      el.style.transform = `translate(${dx}px, ${dy}px)`;
      requestAnimationFrame(() => {
        el.style.transition = "transform 0.18s ease";
        el.style.transform = "";
        el.addEventListener("transitionend", () => {
          el.style.transition = "";
          el.style.transform = "";
        }, { once: true });
      });
    });
  }
  _liveMoveSubTask(draggedEl, targetEl, clientY) {
    if (!draggedEl || !targetEl || draggedEl === targetEl) return;
    const list = targetEl.parentNode;
    if (!list) return;
    const siblings = [...list.querySelectorAll(".sub-task:not(.dragging)")];
    const before = new Map(siblings.map((el) => [el, el.getBoundingClientRect().top]));
    const r2 = targetEl.getBoundingClientRect();
    if (clientY < r2.top + r2.height / 2) {
      list.insertBefore(draggedEl, targetEl);
    } else {
      list.insertBefore(draggedEl, targetEl.nextSibling);
    }
    siblings.forEach((el) => {
      const dy = (before.get(el) ?? el.getBoundingClientRect().top) - el.getBoundingClientRect().top;
      if (Math.abs(dy) < 1) return;
      el.style.transition = "none";
      el.style.transform = `translateY(${dy}px)`;
      requestAnimationFrame(() => {
        el.style.transition = "transform 0.18s ease";
        el.style.transform = "";
        el.addEventListener("transitionend", () => {
          el.style.transition = "";
          el.style.transform = "";
        }, { once: true });
      });
    });
  }
  _finishSubDrag(taskId, colIdx) {
    const draggedId = this._draggedSubTaskId;
    this._draggedSubTaskId = null;
    this.shadowRoot.querySelectorAll(".sub-task").forEach((el) => el.classList.remove("dragging"));
    if (this._subTouchClone) {
      this._subTouchClone.remove();
      this._subTouchClone = null;
    }
    if (this._subTouchStartTimer) {
      clearTimeout(this._subTouchStartTimer);
      this._subTouchStartTimer = null;
    }
    if (!draggedId) return;
    const subList = this.shadowRoot.querySelector(`.sub-task-list[data-task-id="${CSS.escape(taskId)}"]`);
    if (!subList) return;
    const order = [...subList.querySelectorAll(".sub-task")].map((el) => el.dataset.subTaskId).filter(Boolean);
    if (order.length > 1) this._reorderSubTasks(taskId, order, colIdx);
  }
  _finishDrag() {
    const draggedId = this._draggedTaskId;
    const srcColIdx = this._draggedColIdx;
    const draggedEl = draggedId ? this._taskDragElement(draggedId, srcColIdx) : null;
    const currentTaskList = draggedEl?.closest(".task-list");
    const tgtColIdx = currentTaskList !== null && currentTaskList !== void 0 && currentTaskList.dataset.colIdx !== void 0 ? parseInt(currentTaskList.dataset.colIdx, 10) : srcColIdx;
    this._draggedTaskId = null;
    this._draggedColIdx = null;
    this._draggedTaskElement = null;
    this.shadowRoot.querySelectorAll(".task").forEach((el) => {
      el.classList.remove("dragging", "drag-over");
    });
    this.shadowRoot.querySelectorAll(".card-column").forEach((el) => {
      el.classList.remove("drag-target");
    });
    this.shadowRoot.querySelectorAll(".section-header.drop-target").forEach((el) => {
      el.classList.remove("drop-target");
    });
    if (this._springLoadTimer) {
      clearTimeout(this._springLoadTimer);
      this._springLoadTimer = null;
    }
    this._springLoadOriginallyCollapsed = null;
    if (this._touchClone) {
      this._touchClone.remove();
      this._touchClone = null;
    }
    if (this._touchStartTimer) {
      clearTimeout(this._touchStartTimer);
      this._touchStartTimer = null;
    }
    if (!draggedId || srcColIdx === null) return;
    this._dropDragged(draggedEl, draggedId, srcColIdx, tgtColIdx);
  }
  // Where a dragged row was let go: a card of lists moves it to the column
  // and section it lies in now (a day plan re-plans its day instead).
  _dropDragged(draggedEl, draggedId, srcColIdx, tgtColIdx) {
    if (!isNaN(tgtColIdx) && tgtColIdx !== srcColIdx) {
      const targetTaskIds = this._getOrderFromDom(tgtColIdx);
      this._moveTask(srcColIdx, tgtColIdx, draggedId, targetTaskIds);
    } else {
      const idx = srcColIdx ?? 0;
      const sectionedOrder = this._getOrderWithSectionFromDom(idx);
      if (sectionedOrder.length > 0) {
        this._applySectionChangesAndReorder(idx, sectionedOrder, draggedId);
      }
    }
    if (this._pendingRender) this._render();
  }
  _collapseAllForDrag() {
    if (this._expandedTasks.size === 0) return;
    if (this._animatingTaskIds) this._animatingTaskIds.clear();
    this._expandedTasks.clear();
    const details = this.shadowRoot.querySelectorAll(".task-details");
    for (const det of details) {
      det.style.height = det.offsetHeight + "px";
    }
    for (const btn of this.shadowRoot.querySelectorAll(".expand-btn.expanded")) {
      btn.classList.remove("expanded");
    }
    requestAnimationFrame(() => {
      for (const det of details) {
        det.style.height = "0";
      }
    });
  }
  _attachDragToTask(taskEl, taskId, colIdx) {
    taskEl.addEventListener("dragstart", (e) => {
      if (this._isInteractiveTarget(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      this._draggedTaskId = taskId;
      this._draggedColIdx = colIdx;
      this._draggedTaskElement = taskEl;
      e.dataTransfer.effectAllowed = "move";
      this._collapseAllForDrag();
      taskEl.classList.add("dragging");
    });
    taskEl.addEventListener("dragend", () => {
      this._finishDrag();
    });
    taskEl.addEventListener("dragover", (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      if (!this._draggedTaskId) return;
      const draggedEl = this._taskDragElement();
      if (draggedEl === taskEl) return;
      this._liveMoveTask(draggedEl, taskEl, e.clientX, e.clientY);
      const tgtList = taskEl.closest(".task-list");
      const tgtColIdx = tgtList ? parseInt(tgtList.dataset.colIdx) : colIdx;
      if (tgtColIdx !== this._draggedColIdx) {
        this.shadowRoot.querySelectorAll(".card-column").forEach((el) => el.classList.remove("drag-target"));
        taskEl.closest(".card-column")?.classList.add("drag-target");
      }
    });
    taskEl.addEventListener("drop", (e) => {
      e.preventDefault();
      this._finishDrag();
    });
    taskEl.addEventListener("touchstart", (e) => {
      if (e.touches.length !== 1) return;
      if (this._isInteractiveTarget(e.target)) return;
      const touch = e.touches[0];
      this._touchStartTimer = setTimeout(() => {
        this._draggedTaskId = taskId;
        this._draggedColIdx = colIdx;
        this._draggedTaskElement = taskEl;
        this._touchDragStartedAt = Date.now();
        this._touchDragMoved = false;
        this._collapseAllForDrag();
        taskEl = this._taskDragElement();
        if (taskEl) taskEl.classList.add("dragging");
        const rect = taskEl.getBoundingClientRect();
        const clone = taskEl.cloneNode(true);
        const cloneDetails = clone.querySelector(".task-details");
        if (cloneDetails) cloneDetails.remove();
        clone.className = "task drag-clone";
        clone.style.cssText = `
          position: fixed; top: ${rect.top}px; left: ${rect.left}px;
          width: ${rect.width}px; z-index: 1000; opacity: 0.85;
          pointer-events: none;
          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
          background: var(--todo-bg, #fff);
          border-radius: var(--todo-radius, 8px);
          border: 1px solid var(--todo-primary, #03a9f4);
        `;
        this.shadowRoot.appendChild(clone);
        this._touchClone = clone;
        this._touchOffsetY = touch.clientY - rect.top;
      }, 150);
    }, { passive: true });
    const onTouchMove = (e) => {
      if (!this._draggedTaskId) {
        if (this._touchStartTimer) {
          clearTimeout(this._touchStartTimer);
          this._touchStartTimer = null;
        }
        return;
      }
      e.preventDefault();
      this._touchDragMoved = true;
      const touch = e.touches[0];
      if (this._touchClone) {
        this._touchClone.style.top = `${touch.clientY - this._touchOffsetY}px`;
      }
      if (this._touchClone) this._touchClone.style.display = "none";
      const shadowEl = this.shadowRoot.elementFromPoint(touch.clientX, touch.clientY);
      if (this._touchClone) this._touchClone.style.display = "";
      const target = shadowEl ? shadowEl.closest(".task") : null;
      const sectionHeader = shadowEl ? shadowEl.closest(".section-header") : null;
      if (target && target.dataset.taskId && target !== this._taskDragElement() && !target.classList.contains("drag-clone")) {
        const draggedEl = this._taskDragElement();
        this._liveMoveTask(draggedEl, target, touch.clientX, touch.clientY);
      } else if (sectionHeader && sectionHeader.dataset.sectionId !== "__done__") {
        const draggedEl = this._taskDragElement();
        const body = sectionHeader.nextElementSibling;
        if (draggedEl && body && body.classList.contains("section-body") && draggedEl.parentNode !== body) {
          body.insertBefore(draggedEl, body.firstChild);
        }
      } else if (shadowEl) {
        this._touchOverNothing(shadowEl);
      }
    };
    const onTouchEnd = () => {
      if (this._touchStartTimer) {
        clearTimeout(this._touchStartTimer);
        this._touchStartTimer = null;
      }
      if (this._draggedTaskId) {
        if (this._touchDragMoved || Date.now() - (this._touchDragStartedAt || 0) >= 300) {
          this._suppressRowTapUntil = Date.now() + 500;
        }
        this._finishDrag();
      }
    };
    taskEl.addEventListener("touchmove", onTouchMove, { passive: false });
    taskEl.addEventListener("touchend", onTouchEnd);
    taskEl.addEventListener("touchcancel", onTouchEnd);
  }
  _planDate(str) {
    const [y, m, d] = String(str).split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  // "Today", "Tomorrow" or the weekday, seen from *today* (an ISO date).
  _planDayName(dateStr, today) {
    if (dateStr === today) return this._t("due_today");
    const next = this._planDate(today);
    next.setDate(next.getDate() + 1);
    if (this._localDateStr(next) === dateStr) return this._t("due_tomorrow");
    return this._planDate(dateStr).toLocaleDateString(this._localeCode(), { weekday: "long" });
  }
  _planShortDate(dateStr) {
    return this._planDate(dateStr).toLocaleDateString(this._localeCode(), { day: "numeric", month: "short" });
  }
  _planDayLabel(dateStr, today) {
    return `${this._planDayName(dateStr, today)}, ${this._planShortDate(dateStr)}`;
  }
  _taskDragElement(taskId = this._draggedTaskId, colIdx = this._draggedColIdx) {
    if (this._draggedTaskElement?.isConnected && String(taskId) === String(this._draggedTaskId) && colIdx === this._draggedColIdx) {
      return this._draggedTaskElement;
    }
    return this._findTaskRow(taskId, colIdx);
  }
  // The row of a task of the card's list *colIdx*.
  _findTaskRow(taskId, colIdx) {
    const selector = `.task[data-task-id="${CSS.escape(String(taskId))}"]`;
    const found = [...this.shadowRoot.querySelectorAll(selector)];
    if (found.length < 2) return found[0] || null;
    return found.find((el) => el.classList.contains("dragging")) || found.find((el) => el.closest(".task-list")?.dataset.colIdx === String(colIdx)) || found[0];
  }
  // --- Styles ---
  _getStyles() {
    return `
      :host {
        --todo-primary: var(--primary-color, #03a9f4);
        --todo-bg: var(--card-background-color, #fff);
        --todo-text: var(--primary-text-color, #212121);
        --todo-secondary-text: var(--secondary-text-color, #727272);
        --todo-divider: var(--divider-color, #e0e0e0);
        --todo-surface: var(--secondary-background-color, #f5f5f5);
        --todo-disabled: var(--disabled-text-color, #bdbdbd);
        --todo-error: var(--error-color, #db4437);
        --todo-success: var(--success-color, #43a047);
        --todo-radius: 8px;
      }
      ha-card { overflow: hidden; box-sizing: border-box; display: flex; flex-direction: column; }
      ha-card > div { display: flex; flex-direction: column; min-height: 0; }
      /* Fixed-height contract of HA's sections view (issue #33): when the
         Layout tab sets a fixed number of rows, HA sizes the card's grid
         cell and exposes --row-size. We then fill the cell (like core cards
         do via ha-card { height: 100% }) but scroll only the task body, so
         title, add-task row and filters stay put (issue #34). Detection and
         the .fit-rows class live in _updateFitRows(). */
      :host(.fit-rows) { display: block; height: 100%; }
      :host(.fit-rows) ha-card { height: 100%; }
      :host(.fit-rows) ha-card > div,
      :host(.fit-rows) .multi-columns { flex: 1 1 auto; min-height: 0; }
      /* .card-column is deliberately NOT in that list: inside .multi-columns
         the flex axis is horizontal and ".multi-columns .card-column { flex: 1 }"
         keeps the kanban columns equal-width; vertical fill comes from
         align-items: stretch plus the column's own min-height: 0. */
      .multi-columns { display: flex; gap: 0; align-items: stretch; }
      .multi-columns .card-column { flex: 1; min-width: 240px; border-right: 1px solid var(--todo-divider); }
      .multi-columns .card-column:last-child { border-right: none; }
      @media (max-width: 600px) { .multi-columns { flex-direction: column; } .multi-columns .card-column { border-right: none; border-bottom: 1px solid var(--todo-divider); } .multi-columns .card-column:last-child { border-bottom: none; } :host(.fit-rows) .multi-columns .card-column { flex: 1 1 0%; } }
      .card-column.drag-target { outline: 2px dashed var(--todo-primary); outline-offset: -2px; border-radius: var(--todo-radius); }
      .card-column { padding: 16px; display: flex; flex-direction: column; min-height: 0; }
      /* A column its visibility conditions hide, while the dashboard is edited. */
      .card-column.visibility-hidden { opacity: 0.45; }
      /* All columns hidden: the card hides itself (hui-card follows). */
      :host([hidden]) { display: none !important; }
      .header { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 16px; }
      .card-global-title { font-size: 1.25rem; font-weight: 500; color: var(--ha-card-header-color, var(--todo-text)); margin: 0; padding: 16px 16px 0; line-height: 1.2; }
      .title { font-size: 1.25rem; font-weight: 500; color: var(--ha-card-header-color, var(--todo-text)); margin: 0; line-height: 1.2; display: flex; align-items: center; gap: 6px; }
      .progress { font-size: 14px; color: var(--todo-secondary-text); }
      .add-task { display: flex; gap: 8px; margin-bottom: 16px; }
      .add-input {
        flex: 1; padding: 10px 14px; border: 1px solid var(--todo-divider);
        border-radius: var(--todo-radius); background: var(--todo-bg);
        color: var(--todo-text); font-size: 14px; outline: none; font-family: inherit;
      }
      .add-input:focus { border-color: var(--todo-primary); }
      .add-input.nudge { animation: ht-add-nudge 0.6s ease; }
      @keyframes ht-add-nudge {
        0%, 100% { border-color: var(--todo-divider); }
        25%, 75% { border-color: var(--todo-primary); }
      }
      @media (prefers-reduced-motion: reduce) {
        .add-input.nudge { animation: none; border-color: var(--todo-primary); }
      }
      .add-input::placeholder { color: var(--todo-disabled); }
      .add-btn {
        padding: 10px 20px; background: var(--todo-primary); color: #fff;
        border: none; border-radius: var(--todo-radius); font-size: 14px;
        font-weight: 500; cursor: pointer; white-space: nowrap; font-family: inherit;
      }
      .add-btn:hover { opacity: 0.9; }
      .add-details-btn { padding: 10px 14px; }
      .add-details-btn.active {
        background: none; color: var(--todo-primary); box-shadow: inset 0 0 0 2px var(--todo-primary);
      }
      .task-draft {
        border: 1px solid var(--todo-primary); border-radius: var(--todo-radius);
        padding: 10px; margin: -8px 0 16px; display: flex; flex-direction: column; gap: 8px;
      }
      /* the details normally open via a height animation on the task row */
      .task-draft .task-details { height: auto; border-top: none; }
      .draft-actions { display: flex; justify-content: flex-end; gap: 8px; }
      .draft-cancel-btn {
        padding: 10px 16px; background: none; color: var(--todo-secondary-text);
        border: 1px solid var(--todo-divider); border-radius: var(--todo-radius); cursor: pointer; font-family: inherit;
      }
      .add-input-wrap { position: relative; flex: 1; display: flex; min-width: 0; }
      .add-input-wrap .add-input { padding-right: 34px; min-width: 0; }
      .add-clear-btn {
        position: absolute; right: 6px; top: 50%; transform: translateY(-50%);
        width: 24px; height: 24px; border: none; border-radius: 50%; background: none;
        color: var(--todo-secondary-text); font-size: 18px; line-height: 1; cursor: pointer; padding: 0;
      }
      .add-clear-btn:hover { background: var(--todo-surface); }
      .mic-btn {
        flex-shrink: 0; width: 38px; height: 38px; padding: 0;
        border: none; border-radius: var(--todo-radius);
        background: var(--todo-primary); color: #fff;
        cursor: pointer; display: flex; align-items: center; justify-content: center;
        transition: opacity 0.2s, background 0.2s;
      }
      .mic-btn:hover { opacity: 0.9; }
      /* Due-at-creation row (issue #38) */
      .add-task-group { margin-bottom: 16px; }
      .add-task-group .add-task { margin-bottom: 0; }
      .add-due-row { display: flex; gap: 8px; margin-top: 8px; align-items: center; }
      .add-due-row input {
        flex: 1 1 0; min-width: 0; padding: 8px 10px; font: inherit; font-size: 13px;
        border: 1px solid var(--todo-divider); border-radius: var(--todo-radius);
        background: transparent; color: var(--todo-text); color-scheme: light dark;
      }
      .add-due-row input:focus { outline: none; border-color: var(--todo-primary); }
      .compact .add-task-group { margin-bottom: 10px; }
      .compact .add-due-row input { padding: 5px 8px; font-size: 12px; }
      .mic-btn svg { width: 18px; height: 18px; fill: currentColor; }
      .mic-btn.recording {
        background: #e53935; color: #fff;
        animation: mic-pulse 1s ease-in-out infinite;
      }
      @keyframes mic-pulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(229, 57, 53, 0.4); }
        50% { box-shadow: 0 0 0 6px rgba(229, 57, 53, 0); }
      }
      .filters { display: flex; gap: 4px; margin-bottom: 12px; align-items: center; }
      .filter-spacer { flex: 1; }
      .filter-btn {
        padding: 6px 16px; border: none; border-radius: 20px; background: transparent;
        color: var(--todo-secondary-text); font-size: 13px; cursor: pointer;
        font-family: inherit; transition: all 0.2s;
      }
      .filter-btn.active { background: var(--todo-primary); color: #fff; }
      .filter-btn:not(.active):hover { background: var(--todo-surface); }
      .sort-btn-wrapper { position: relative; }
      .sort-btn {
        padding: 5px 10px; border: 1px solid var(--todo-divider); border-radius: 20px;
        background: transparent; color: var(--todo-secondary-text); font-size: 12px;
        cursor: pointer; font-family: inherit; transition: all 0.2s; white-space: nowrap;
      }
      .sort-btn.active { border-color: var(--todo-primary); color: var(--todo-primary); }
      .sort-btn:hover { background: var(--todo-surface); }
      .sort-dropdown {
        position: absolute; right: 0; top: calc(100% + 4px); z-index: 20;
        background: var(--card-background-color, var(--todo-bg)); border: 1px solid var(--todo-divider);
        border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); min-width: 150px; overflow: hidden;
      }
      .sort-dropdown.hidden { display: none; }
      .sort-option {
        padding: 9px 14px; cursor: pointer; font-size: 13px;
        color: var(--todo-text); transition: background 0.15s;
      }
      .sort-option:hover { background: var(--todo-surface); }
      .sort-option.active { color: var(--todo-primary); font-weight: 500; }
      .task-list { display: flex; flex-direction: column; gap: 6px; min-height: 40px; }
      /* When the list is height-constrained (max_height / fit-rows / card-mod),
         flex would first *shrink* its children before overflowing into the
         scrollbar — section headers (min-height: 0) collapsed to 0px and their
         text/icon overlapped the neighbouring task. Children must keep their
         natural height and let the container scroll instead. */
      .task-list > *, .tile-grid-wrap > * { flex-shrink: 0; }
      /* max_height column option: body scrolls, chrome above stays fixed. The
         1px inset padding keeps the focus ring / box-shadow of the first and
         last task from being clipped by the overflow box. */
      .task-list.scrollable, .tile-grid-wrap.scrollable,
      :host(.fit-rows) .task-list, :host(.fit-rows) .tile-grid-wrap {
        overflow-y: auto; overscroll-behavior: contain;
        padding: 1px 2px 1px 1px; scrollbar-gutter: stable;
      }
      :host(.fit-rows) .task-list, :host(.fit-rows) .tile-grid-wrap { flex: 1 1 auto; min-height: 40px; }
      .empty-state { text-align: center; padding: 24px; color: var(--todo-disabled); font-size: 14px; }
      .section-header {
        display: flex; align-items: center; gap: 6px;
        padding: 2px 4px; min-height: 0;
        background: transparent; border: none; border-radius: 0;
        cursor: pointer; user-select: none;
        font-size: 14px; font-weight: 500;
        color: var(--todo-secondary-text);
        transition: color 0.15s, opacity 0.15s;
      }
      .section-header:hover { color: var(--todo-text); }
      .section-header.drop-target { color: var(--todo-primary); }
      .section-header ha-icon { --mdc-icon-size: 16px; color: inherit; flex-shrink: 0; }
      .section-header .section-name { flex: 1; min-width: 0; word-break: break-word; line-height: 1.2; }
      .section-header .sub-badge { background: transparent; padding: 0; font-size: 11px; color: inherit; opacity: 0.8; }
      .section-header .section-caret {
        --mdc-icon-size: 16px; color: inherit;
        transition: transform 0.2s; flex-shrink: 0; opacity: 0.7;
      }
      .done-delete-btn {
        display: inline-flex; align-items: center; justify-content: center;
        background: none; border: none; padding: 4px; margin: 0; border-radius: 4px;
        color: var(--todo-secondary-text); cursor: pointer; flex-shrink: 0; opacity: 0.75; font: inherit;
      }
      .done-delete-btn ha-icon { --mdc-icon-size: 18px; color: inherit; flex-shrink: 0; }
      .section-header .done-delete-btn { padding: 2px; color: inherit; }
      .section-header .done-delete-btn ha-icon { --mdc-icon-size: 16px; }
      .done-delete-btn:hover {
        color: var(--todo-error); opacity: 1; background: rgba(244, 67, 54, 0.12);
      }
      .done-delete-btn:disabled { opacity: 0.4; cursor: default; }
      .section-header.collapsed .section-caret { transform: rotate(-90deg); }
      .section-body { display: flex; flex-direction: column; gap: 6px; }
      .section-body.collapsed,
      .section-body.expanding { max-height: 0; opacity: 0; overflow: hidden; pointer-events: none; }
      .section-body:empty { display: none; }
      /* list_columns: tasks flow into N columns (sections keep full-width
         headers). Each column is at least --ht-list-min-width (160px) wide, so a
         narrow card falls back to fewer columns instead of squashing. An
         expanded task keeps its column: its details open in place. */
      .list-cols .task-list,
      .list-cols .section-body:not(.collapsed):not(.expanding):not(:empty) {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(
          max(var(--ht-list-min-width, 160px), calc((100% - (var(--ht-list-cols, 1) - 1) * 8px) / var(--ht-list-cols, 1))),
          1fr));
        column-gap: 8px;
        align-items: start;
      }
      .list-cols .task-list > :not(.task) { grid-column: 1 / -1; }
      .list-cols .task { min-width: 0; }
      .task {
        border: 1px solid var(--todo-divider); border-radius: var(--todo-radius);
        background: rgba(var(--rgb-primary-text-color, 33, 33, 33), 0.06);
        transition: box-shadow 0.2s, border-color 0.2s;
      }
      .task.dragging { opacity: 0.4; }
      .task-main { display: flex; align-items: center; padding: 10px 12px; gap: 8px; min-height: 44px; cursor: pointer; }
      .task-content { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
      .checkbox-container {
        position: relative; display: inline-flex; align-items: center;
        cursor: pointer; flex-shrink: 0;
      }
      .checkbox-container input { position: absolute; opacity: 0; cursor: pointer; height: 0; width: 0; }
      .checkmark {
        height: 20px; width: 20px; border: 2px solid var(--todo-divider);
        border-radius: 4px; transition: all 0.2s; display: flex;
        align-items: center; justify-content: center;
      }
      .checkbox-container:hover .checkmark { border-color: var(--todo-primary); }
      .checkbox-container input:checked ~ .checkmark { background: var(--todo-primary); border-color: var(--todo-primary); }
      .checkbox-container input:checked ~ .checkmark::after {
        content: ""; display: block; width: 5px; height: 9px;
        border: solid #fff; border-width: 0 2px 2px 0; transform: rotate(45deg); margin-top: -1px;
      }
      .checkbox-container.small .checkmark { height: 16px; width: 16px; }
      .checkbox-container.small input:checked ~ .checkmark::after { width: 4px; height: 7px; }
      /* Theme hooks (issue #31): card-mod can't reach into this card's
         shadow root, so the task title exposes CSS custom properties that
         can be set in an HA theme. Fallbacks equal the previous fixed values. */
      .task-title {
        font-family: var(--ht-task-title-font-family, inherit);
        font-size: var(--ht-task-title-font-size, 14px);
        font-weight: var(--ht-task-title-font-weight, inherit);
        color: var(--ht-task-title-color, var(--todo-text)); cursor: pointer;
        line-height: 1.3; word-break: break-word;
      }
      .task.completed .task-title { text-decoration: line-through; color: var(--todo-disabled); }
      .edit-title-input, .edit-sub-input {
        flex: 1; padding: 7px 10px;
        border: 1px solid var(--outline-color, var(--divider-color, rgba(127,127,127,0.4)));
        border-radius: 4px; font-size: 14px;
        background: var(--mdc-text-field-fill-color, var(--input-fill-color, var(--todo-bg)));
        color: var(--todo-text); outline: none; font-family: inherit; min-width: 0;
      }
      .edit-title-input:focus, .edit-sub-input:focus { border-color: var(--todo-primary); border-width: 2px; padding: 6px 9px; }
      .task-meta { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
      .sub-badge {
        font-size: 11px; padding: 2px 8px; border-radius: 10px;
        background: var(--todo-surface); color: var(--todo-secondary-text); font-weight: 500;
      }
      .due-date {
        font-size: 11px; padding: 2px 8px; border-radius: 10px;
        background: var(--todo-surface); color: var(--todo-secondary-text);
      }
      .due-date.today { background: rgba(255, 152, 0, 0.15); color: var(--warning-color, #ff9800); }
      .due-date.overdue { background: rgba(244, 67, 54, 0.15); color: var(--todo-error); font-weight: 500; }
      .priority-badge {
        font-size: 11px; padding: 2px 8px; border-radius: 10px; font-weight: 600;
      }
      .priority-badge.pri-high { background: rgba(244, 67, 54, 0.15); color: var(--todo-error, #f44336); }
      .priority-badge.pri-medium { background: rgba(255, 152, 0, 0.15); color: var(--warning-color, #ff9800); }
      .priority-badge.pri-urgent { background: rgba(244, 67, 54, 0.3); color: var(--todo-error, #f44336); font-weight: 700; }
      .priority-badge.pri-critical { background: var(--todo-error, #f44336); color: #fff; font-weight: 700; }
      .priority-badge.pri-low { background: rgba(3, 169, 244, 0.15); color: var(--info-color, #03a9f4); }
      .priority-btn-row { display: flex; gap: 6px; }
      .assignee-chip-row { display: flex; flex-wrap: wrap; gap: 6px; }
      .assignee-chip, .due-quick-btn {
        padding: 5px 10px; border-radius: 14px; font-size: 12px; font-family: inherit;
        border: 1px solid var(--todo-divider); background: var(--todo-bg);
        color: var(--todo-secondary-text); cursor: pointer; transition: background 0.15s, color 0.15s, border-color 0.15s;
      }
      .assignee-chip.active, .due-quick-btn.active {
        background: color-mix(in srgb, var(--todo-primary) 18%, transparent);
        color: var(--todo-primary); border-color: var(--todo-primary);
      }
      .due-quick-row { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
      /* Folding a task-details field: its heading stays, with a caret and,
         while folded, a one-line summary of what is set. */
      .detail-fold-head { cursor: pointer; display: flex; align-items: center; gap: 6px; min-width: 0; }
      .detail-fold-caret {
        --mdc-icon-size: 16px; flex-shrink: 0; color: var(--todo-secondary-text);
        transition: transform 0.15s;
      }
      .detail-section.folded .detail-fold-caret { transform: rotate(-90deg); }
      .detail-fold-summary {
        flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        font-weight: normal; text-transform: none; letter-spacing: normal;
        color: var(--todo-secondary-text);
      }
      .detail-section.folded > :not(.detail-fold-head) { display: none !important; }
      .priority-btn {
        flex: 1; padding: 5px 8px; border-radius: 4px; font-size: 12px; font-family: inherit;
        border: 1px solid var(--todo-divider); background: var(--todo-bg);
        color: var(--todo-secondary-text); cursor: pointer; transition: background 0.15s, color 0.15s, border-color 0.15s;
      }
      .priority-btn.pri-3.active { background: rgba(244, 67, 54, 0.2); color: var(--todo-error, #f44336); border-color: var(--todo-error, #f44336); }
      .priority-btn.pri-5.active { background: var(--todo-error, #f44336); color: #fff; border-color: var(--todo-error, #f44336); }
      .priority-btn.pri-4.active { background: rgba(244, 67, 54, 0.35); color: var(--todo-error, #f44336); border-color: var(--todo-error, #f44336); font-weight: 700; }
      .priority-btn.pri-2.active { background: rgba(255, 152, 0, 0.2); color: var(--warning-color, #ff9800); border-color: var(--warning-color, #ff9800); }
      .priority-btn.pri-1.active { background: rgba(3, 169, 244, 0.2); color: var(--info-color, #03a9f4); border-color: var(--info-color, #03a9f4); }
      .recurrence-badge {
        font-size: 11px; padding: 2px 8px; border-radius: 10px;
        background: rgba(3, 169, 244, 0.15); color: var(--info-color, #03a9f4);
      }
      .assigned-badge {
        font-size: 11px; padding: 2px 8px; border-radius: 10px;
        background: rgba(33, 150, 243, 0.15); color: var(--primary-color, #2196f3);
        cursor: pointer; transition: all 0.2s;
      }
      .assigned-badge.with-avatar { display: inline-flex; align-items: center; gap: 5px; padding: 2px 8px 2px 3px; }
      .person-chip.with-avatar { display: inline-flex; align-items: center; gap: 6px; padding: 3px 12px 3px 4px; }
      .person-avatar {
        flex-shrink: 0; border-radius: 50%; object-fit: cover; overflow: hidden;
        display: inline-flex; align-items: center; justify-content: center;
        color: #fff; font-weight: 500; line-height: 1;
      }
      .assigned-badge.avatar-only, .person-chip.avatar-only {
        background: none; border: none; padding: 0; border-radius: 50%;
      }
      .assigned-badge.avatar-only .person-avatar { width: 20px; height: 20px; font-size: 10px; }
      .person-chip.avatar-only .person-avatar { width: 24px; height: 24px; font-size: 11px; }
      .assigned-badge.avatar-only.active .person-avatar,
      .person-chip.avatar-only.active .person-avatar {
        box-shadow: 0 0 0 2px var(--todo-primary);
      }
      .assigned-badge .person-avatar { width: 16px; height: 16px; font-size: 9px; }
      .person-chip .person-avatar { width: 18px; height: 18px; font-size: 10px; }
      .compact .assigned-badge .person-avatar { width: 14px; height: 14px; font-size: 8px; }
      .assigned-badge:hover { opacity: 0.8; }
      .assigned-badge.active { background: var(--primary-color, #2196f3); color: #fff; }
      .tag-badge {
        font-size: 11px; padding: 2px 8px; border-radius: 10px;
        background: rgba(76, 175, 80, 0.15); color: var(--success-color, #4caf50);
        cursor: pointer; transition: all 0.2s;
      }
      .tag-badge:hover { opacity: 0.8; }
      .tag-badge.active { background: var(--success-color, #4caf50); color: #fff; }
      .reminder-badge {
        font-size: 11px; padding: 2px 8px; border-radius: 10px;
        background: rgba(255, 152, 0, 0.15); color: var(--warning-color, #ff9800);
      }
      .tag-chips { display: flex; gap: 4px; margin-bottom: 12px; flex-wrap: wrap; }
      .tag-chips-row { display: flex; align-items: flex-start; gap: 4px; margin-bottom: 12px; }
      .tag-chips-row .tag-chips { flex: 1; margin-bottom: 0; }
      .tag-chip {
        padding: 4px 12px; border: 1px solid rgba(76, 175, 80, 0.3); border-radius: 16px;
        background: transparent; color: var(--success-color, #4caf50); font-size: 12px;
        cursor: pointer; font-family: inherit; transition: background-color 0.2s, color 0.2s, border-color 0.2s;
      }
      .tag-chip:hover { background: rgba(76, 175, 80, 0.1); }
      .tag-chip.active { background: var(--success-color, #4caf50); color: #fff; border-color: var(--success-color, #4caf50); }
      @keyframes chip-pop {
        0%   { transform: scale(0.78); }
        55%  { transform: scale(1.16); }
        100% { transform: scale(1); }
      }
      .chip-anim { animation: chip-pop 0.22s ease-out; }
      .person-chips { display: flex; gap: 4px; margin-bottom: 12px; flex-wrap: wrap; }
      .person-chips-row { display: flex; align-items: flex-start; gap: 4px; margin-bottom: 12px; }
      .person-chips-row .person-chips { flex: 1; margin-bottom: 0; }
      .person-chip {
        padding: 4px 12px; border: 1px solid var(--primary-color, #2196f3); border-radius: 16px;
        background: transparent; color: var(--primary-color, #2196f3); font-size: 12px;
        cursor: pointer; font-family: inherit; transition: background-color 0.2s, color 0.2s, border-color 0.2s;
      }
      .person-chip:hover { background: var(--todo-surface); }
      .person-chip.active { background: var(--primary-color, #2196f3); color: #fff; }
      .tag-list { display: flex; gap: 6px; flex-wrap: wrap; }
      .tag-item {
        display: inline-flex; align-items: center; gap: 4px;
        padding: 2px 8px; border-radius: 10px;
        background: rgba(76, 175, 80, 0.15); color: var(--success-color, #4caf50);
        font-size: 12px;
      }
      .remove-tag-btn {
        background: none; border: none; color: var(--success-color, #4caf50);
        cursor: pointer; font-size: 14px; padding: 0 2px; line-height: 1; opacity: 0.7;
      }
      .remove-tag-btn:hover { opacity: 1; }
      .tag-autocomplete-anchor { position: relative; width: 100%; }
      .tag-autocomplete-dropdown {
        position: absolute; top: calc(100% + 2px); left: 0; right: 0; z-index: 20;
        background: var(--card-background-color, var(--todo-bg));
        border: 1px solid var(--outline-color, var(--divider-color, rgba(255,255,255,0.12)));
        border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        max-height: 240px; overflow-y: auto; padding: 4px 0;
      }
      .tag-autocomplete-dropdown[hidden] { display: none; }
      .tag-autocomplete-item {
        padding: 8px 14px; cursor: pointer; font-size: 13px;
        color: var(--todo-text); user-select: none;
      }
      .tag-autocomplete-item.did-you-mean { font-style: italic; color: var(--primary-color, #03a9f4); }
      .tag-autocomplete-item:hover,
      .tag-autocomplete-item.highlighted {
        background: rgba(76, 175, 80, 0.15); color: var(--success-color, #4caf50);
      }
      .tag-autocomplete-empty {
        padding: 8px 14px; font-size: 12px; font-style: italic;
        color: var(--todo-secondary-text);
      }
      .recurrence-toggle-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px; }
      .recurrence-input-row { display: flex; align-items: flex-end; gap: 8px; }
      .rec-remaining { font-size: 12px; color: var(--secondary-text-color); align-self: center; flex-shrink: 0; }
      .recurrence-prefix { font-size: 13px; color: var(--todo-secondary-text); white-space: nowrap; }
      .recurrence-weekday-row { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; margin-top: 6px; }
      .weekday-label {
        display: block; font-size: 12px; color: var(--todo-secondary-text); cursor: pointer; user-select: none;
      }
      .weekday-label input[type="checkbox"], .weekday-label input[type="radio"] { display: none; }
      .weekday-label span {
        display: block; text-align: center; padding: 4px 2px; border-radius: 4px; border: 1px solid var(--todo-divider);
        background: var(--todo-bg); transition: background 0.15s, color 0.15s;
      }
      .weekday-label input[type="checkbox"]:checked + span,
      .weekday-label input[type="radio"]:checked + span {
        background: var(--primary-color, #03a9f4); color: #fff; border-color: var(--primary-color, #03a9f4);
      }
      .weekday-label input[type="checkbox"]:disabled + span,
      .weekday-label input[type="radio"]:disabled + span { opacity: 0.5; cursor: default; }
      /* Generic radio-pill row used for the monthly pattern + end-mode toggles. */
      .recurrence-radio-row { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 6px; margin-top: 6px; }
      /* Inline rows where a labeled select sits below a pill-toggle. */
      .recurrence-sub-row { display: flex; gap: 8px; align-items: stretch; margin-top: 6px; }
      .recurrence-sub-row .sel-wrap { flex: 1; min-width: 0; }
      /* Yearly TT.MM input: 50/50 split between TT field and the month
         dropdown.  Spacing under the radio row matches .recurrence-sub-row. */
      .recurrence-year-row { display: flex; gap: 6px; align-items: center; margin-top: 6px; }
      .recurrence-year-row > .field-wrap,
      .recurrence-year-row > .sel-wrap { flex: 1 1 0; min-width: 0; }
      .recurrence-year-row .field-wrap input { padding: 18px 4px 4px 8px; font-size: 13px; }
      .recurrence-year-row .field-wrap > span { left: 8px; font-size: 10px; }
      /* TT field special-cases: left-aligned number (matches the rest of
         the card) with a "." rendered inside the field immediately after
         the typed value.  We can't style the input's value content
         directly, so we read the value's length via a CSS custom
         property and place the dot at left = padding + len * 1ch.
         tabular-nums keeps digit widths uniform so the offset is stable
         when the user types or spins. */
      .field-wrap.year-day input[type="number"] {
        text-align: left;
        padding-right: 30px;  /* reserve room for spin buttons */
        font-variant-numeric: tabular-nums;
      }
      .field-wrap.year-day::after {
        content: ".";
        position: absolute;
        left: calc(8px + var(--day-len, 1) * 1ch + 1px);
        bottom: 6px;
        color: var(--primary-text-color);
        font-size: 13px;
        font-variant-numeric: tabular-nums;
        pointer-events: none;
      }
      .field-wrap.year-day:not(.has-value)::after { display: none; }
      .recurrence-todoist-note, .recurrence-note {
        font-size: 11px; color: var(--secondary-text-color);
        font-style: italic; margin-top: 4px;
      }
      .reminder-row { display: flex; gap: 6px; align-items: center; }
      .reminder-remove {
        background: none; border: none; color: var(--todo-secondary-text);
        cursor: pointer; font-size: 16px; padding: 2px 6px; border-radius: 4px; line-height: 1;
      }
      .reminder-remove:hover { color: var(--todo-error); background: rgba(244, 67, 54, 0.15); }
      .add-reminder-btn {
        background: none; border: none; color: var(--warning-color, #ff9800); cursor: pointer;
        font-size: 13px; padding: 6px 0; text-align: left; font-family: inherit;
      }
      .add-reminder-btn:hover { text-decoration: underline; }
      .expand-btn {
        background: none; border: none; color: var(--todo-secondary-text);
        cursor: pointer; padding: 4px; border-radius: 4px;
        display: inline-flex; align-items: center; justify-content: center;
        flex-shrink: 0;
      }
      .expand-btn:hover { background: var(--todo-surface); }
      .expand-btn ha-icon { --mdc-icon-size: 18px; transition: transform 0.2s; }
      .expand-btn.expanded ha-icon { transform: rotate(180deg); }
      .task-details {
        border-top: 1px solid var(--todo-divider);
        overflow: hidden; box-sizing: border-box;
        height: 0; transition: height 0.25s ease;
      }
      .task-details-inner {
        padding: 8px 12px 12px 12px; display: flex; flex-direction: column; gap: 12px;
        overflow-x: hidden;
      }
      .detail-section { display: flex; flex-direction: column; gap: 6px; }
      .detail-label {
        font-size: 11px; font-weight: 600; text-transform: uppercase;
        color: var(--todo-secondary-text); letter-spacing: 0.5px;
      }
      /* Date and time side by side while both fit (date with its clear
         button needs ~145px); in a narrow column (list_columns) the time
         goes below the date instead of being pushed out on the right. */
      .due-input-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(145px, 1fr)); gap: 6px; overflow: hidden; }
      .due-input-row .field-wrap { min-width: 0; overflow: hidden; }
      .due-input-row .field-wrap input { padding: 18px 4px 4px 8px; font-size: 13px; }
      .due-input-row .field-wrap input:focus { padding: 17px 3px 3px 7px; }
      .due-input-row .field-wrap > span { left: 8px; font-size: 10px; }
      .field-wrap input[type="date"], .field-wrap input[type="time"] { text-align: left; padding-right: 6px; max-width: 100%; -webkit-appearance: none; appearance: none; }
      .field-wrap { position: relative; width: 100%; overflow: hidden; }
      .due-input-row.single { grid-template-columns: 1fr; }
      .field-wrap input, .field-wrap textarea { width: 100%; box-sizing: border-box; padding: 20px 12px 6px; height: 48px; border: 1px solid var(--outline-color, var(--divider-color, rgba(255,255,255,0.12))); border-radius: 4px; background: var(--mdc-text-field-fill-color, var(--input-fill-color, transparent)); color: var(--primary-text-color); font-size: 0.875rem; font-family: inherit; outline: none; color-scheme: light dark; }
      .field-wrap textarea { height: auto; }
      .field-wrap input:focus, .field-wrap textarea:focus { border: 2px solid var(--primary-color); padding: 19px 11px 5px; }
      .field-wrap input:disabled, .field-wrap textarea:disabled { opacity: 0.4; }
      .field-wrap textarea { resize: vertical; min-height: 60px; }
      .notes-view { box-sizing: border-box; width: 100%; min-height: 40px; padding: 10px 12px; border: 1px solid var(--outline-color, var(--divider-color, rgba(255,255,255,0.12))); border-radius: 4px; background: var(--mdc-text-field-fill-color, var(--input-fill-color, transparent)); color: var(--primary-text-color); font-size: 0.875rem; line-height: 1.4; white-space: pre-wrap; overflow-wrap: anywhere; cursor: text; }
      .notes-view:focus-visible { outline: none; border: 2px solid var(--primary-color); padding: 9px 11px; }
      .notes-view a { color: var(--primary-color, #03a9f4); text-decoration: underline; cursor: pointer; }
      .field-wrap > span { position: absolute; top: 6px; left: 12px; font-size: 11px; font-weight: 400; color: var(--secondary-text-color); text-transform: none; letter-spacing: 0; pointer-events: none; }
      .field-with-clear { display: flex; align-items: center; gap: 2px; min-width: 0; }
      .field-with-clear .field-wrap { flex: 1; min-width: 0; }
      .field-clear-btn {
        flex-shrink: 0; background: none; border: none; color: var(--secondary-text-color);
        cursor: pointer; font-size: 16px; padding: 2px 4px; border-radius: 4px; line-height: 1;
      }
      .field-clear-btn:hover { color: var(--error-color, #f44336); background: rgba(244, 67, 54, 0.15); }
      .field-wrap input:focus ~ span, .field-wrap textarea:focus ~ span { color: var(--primary-color); }
      .field-wrap.inline { flex: 1; width: auto; }
      .field-wrap.inline input { height: 48px; padding: 20px 8px 4px; box-sizing: border-box; }
      .field-wrap.inline input[type="number"] { padding-right: 28px; -moz-appearance: textfield; }
      .field-wrap.inline input[type="number"]::-webkit-inner-spin-button { -webkit-appearance: none; }
      .field-wrap.inline > span { top: 4px; left: 8px; }
      .spin-btns { position: absolute; right: 2px; top: 50%; transform: translateY(-50%); display: flex; flex-direction: column; }
      .spin-btn { background: none; border: none; padding: 2px 4px; cursor: pointer; color: var(--secondary-text-color); line-height: 1; font-size: 12px; }
      .spin-btn:hover { color: var(--primary-color); }
      .spin-btn:disabled { opacity: 0.4; cursor: default; }
      .sel-wrap { position: relative; width: 100%; }
      .sel-wrap select { width: 100%; height: 48px; padding: 18px 32px 4px 12px; border: 1px solid var(--outline-color, var(--divider-color, rgba(255,255,255,0.12))); border-radius: 4px; background: var(--mdc-text-field-fill-color, var(--input-fill-color, transparent)); color: var(--primary-text-color); font-size: 0.875rem; font-family: inherit; appearance: none; -webkit-appearance: none; cursor: pointer; outline: none; box-sizing: border-box; color-scheme: light dark; }
      .sel-wrap select:focus { border: 2px solid var(--primary-color); padding: 17px 31px 3px 11px; }
      .sel-wrap select:disabled { opacity: 0.4; cursor: default; }
      /* The native options panel ignores the page palette unless we set
         these explicitly — without them HA's dark theme falls back to the
         browser's white default. */
      .sel-wrap select option {
        background: var(--card-background-color, var(--ha-card-background, var(--primary-background-color, #fff)));
        color: var(--primary-text-color);
      }
      .sel-wrap > span { position: absolute; top: 6px; left: 12px; font-size: 11px; font-weight: 400; color: var(--secondary-text-color); text-transform: none; letter-spacing: 0; pointer-events: none; }
      .sel-wrap::after { content: "▾"; position: absolute; right: 10px; top: 50%; transform: translateY(-50%); pointer-events: none; color: var(--secondary-text-color); font-size: 16px; line-height: 1; }
      .sel-wrap.inline { flex: 1; width: auto; }
      .sel-wrap.inline select { height: 48px; padding: 18px 28px 4px 10px; }
      .sel-wrap.inline > span { top: 4px; left: 10px; font-size: 10px; }
      .field-wrap.no-label input, .field-wrap.no-label textarea { padding: 10px 12px; }
      .field-wrap.no-label input:focus, .field-wrap.no-label textarea:focus { padding: 9px 11px; }
      .sel-wrap.no-label select { padding: 12px 32px 12px 12px; height: 44px; }
      .sel-wrap.no-label select:focus { padding: 11px 31px 11px 11px; }
      .sub-task-list { display: flex; flex-direction: column; }
      .sub-task { display: flex; align-items: center; gap: 8px; padding: 4px 0; }
      .sub-task.dragging { opacity: 0.4; }
      .sub-drag-handle { cursor: grab; color: var(--todo-disabled); font-size: 14px; padding: 0 2px 0 0; user-select: none; flex-shrink: 0; }
      .sub-drag-handle:active { cursor: grabbing; }
      @media (pointer: coarse) { .sub-drag-handle { padding: 4px 4px 4px 0; font-size: 16px; } }
      .sub-title {
        flex: 1; font-size: 13px; color: var(--todo-text); cursor: default;
        min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .sub-title.completed { text-decoration: line-through; color: var(--todo-disabled); }
      .delete-sub-btn {
        background: none; border: none; color: var(--todo-disabled); cursor: pointer;
        font-size: 16px; padding: 2px 6px; border-radius: 4px; line-height: 1; flex-shrink: 0;
      }
      .delete-sub-btn:hover { color: var(--todo-error); background: rgba(244, 67, 54, 0.15); }
      .add-sub-btn {
        background: none; border: none; color: var(--todo-primary); cursor: pointer;
        font-size: 13px; padding: 6px 0; text-align: left; font-family: inherit;
      }
      .add-sub-btn:hover { text-decoration: underline; }
      .history-list { display: flex; flex-direction: column; gap: 0; max-height: 220px; overflow-y: auto; }
      .history-entry { display: grid; grid-template-columns: 18px 1fr auto; align-items: baseline; gap: 6px; padding: 5px 14px 5px 0; border-bottom: 1px solid var(--divider-color, rgba(128,128,128,0.15)); font-size: 12px; }
      .history-entry:last-child { border-bottom: none; }
      .history-icon { color: var(--secondary-text-color); text-align: center; font-size: 11px; }
      .history-text { color: var(--primary-text-color); }
      .history-ts { color: var(--secondary-text-color); white-space: nowrap; font-size: 11px; }
      .history-empty { margin: 0; font-size: 12px; color: var(--secondary-text-color); }
      /* In a narrow column (list_columns) the buttons wrap - Delete goes
         below the others - instead of squeezing their labels. */
      .detail-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; padding-top: 4px; gap: 8px; }
      .detail-actions > button { white-space: nowrap; }
      .delete-task-btn {
        background: none; border: 1px solid var(--todo-error); color: var(--todo-error);
        padding: 6px 14px; border-radius: 4px; font-size: 12px; cursor: pointer; font-family: inherit;
      }
      .delete-task-btn:hover { background: rgba(244, 67, 54, 0.15); }
      .duplicate-task-btn {
        background: none; border: 1px solid var(--todo-primary); color: var(--todo-primary);
        padding: 6px 14px; border-radius: 4px; font-size: 12px; cursor: pointer; font-family: inherit;
      }
      .duplicate-task-btn:hover { background: color-mix(in srgb, var(--todo-primary) 15%, transparent); }
      .move-task-btn {
        background: none; border: 1px solid var(--todo-primary); color: var(--todo-primary);
        padding: 6px 14px; border-radius: 4px; font-size: 12px; cursor: pointer; font-family: inherit;
      }
      .move-task-btn:hover { background: color-mix(in srgb, var(--todo-primary) 15%, transparent); }
      .ht-move-select {
        width: 100%; box-sizing: border-box; margin-top: 12px; padding: 8px 10px;
        border: 1px solid var(--outline-color, var(--divider-color, rgba(255,255,255,0.12)));
        border-radius: 4px; background: var(--mdc-text-field-fill-color, var(--input-fill-color, transparent));
        color: var(--primary-text-color); font-size: 0.875rem; font-family: inherit;
        cursor: pointer; outline: none; color-scheme: light dark;
      }
      /* --- Task image --- */
      .task-thumb {
        width: 40px; height: 40px; border-radius: 6px; object-fit: cover;
        flex-shrink: 0; opacity: 0.88; transition: opacity 0.2s, transform 0.15s;
        cursor: pointer; border: 1px solid var(--todo-divider);
      }
      .task-thumb:hover { opacity: 1; transform: scale(1.05); }
      .task.completed .task-thumb { opacity: 0.45; }
      .detail-section--image .image-section-body { display: flex; flex-direction: column; gap: 10px; }
      .image-section-body { gap: 6px; }
      .image-section-body .generate-image-btn { flex: 1; }
      .task-image-wrap {
        position: relative; display: inline-block; width: 100%;
        border-radius: 8px; overflow: hidden;
        max-height: 300px;
      }
      .task-image {
        width: 100%; max-height: 300px; object-fit: contain;
        border-radius: 8px; display: block;
      }
      .task-image-remove {
        position: absolute; top: 6px; right: 6px; width: 24px; height: 24px;
        border-radius: 50%; background: rgba(0,0,0,0.55); color: #fff;
        border: none; font-size: 16px; line-height: 1; cursor: pointer;
        display: flex; align-items: center; justify-content: center;
        transition: background 0.15s;
      }
      .task-image-remove:hover { background: rgba(0,0,0,0.8); }
      .generate-image-btn {
        display: inline-flex; align-items: center; padding: 7px 14px;
        border: 1px solid var(--todo-primary); background: transparent;
        color: var(--todo-primary); border-radius: var(--todo-radius);
        font-size: 13px; cursor: pointer; font-family: inherit;
        transition: background 0.15s, opacity 0.15s;
      }
      .generate-image-btn:hover:not(:disabled) { background: rgba(var(--rgb-primary-color, 33,150,243), 0.1); }
      .generate-image-btn:disabled { opacity: 0.6; cursor: default; }
      .generate-image-btn.generating { border-style: dashed; }
      .spinner {
        display: inline-block; width: 14px; height: 14px;
        border: 2px solid currentColor; border-top-color: transparent;
        border-radius: 50%; animation: spin 0.7s linear infinite;
        margin-right: 6px; flex-shrink: 0;
      }
      @keyframes spin { to { transform: rotate(360deg); } }

      .toast-error {
        position: fixed; bottom: 16px; left: 50%; transform: translateX(-50%);
        background: var(--todo-error, #db4437); color: #fff; padding: 10px 20px;
        border-radius: 8px; font-size: 13px; z-index: 999; animation: fadeIn 0.3s;
        box-shadow: 0 2px 8px rgba(0,0,0,0.2);
      }
      @keyframes fadeIn { from { opacity: 0; transform: translateX(-50%) translateY(10px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }

      /* Compact mode overrides */
      .compact { padding: 10px; }
      .compact .header { margin-bottom: 10px; }
      .compact .title { font-size: 1rem; }
      .compact .progress { font-size: 12px; }
      .compact .add-task { margin-bottom: 10px; }
      .compact .add-input { padding: 6px 10px; font-size: 13px; }
      .compact .add-btn { padding: 6px 14px; font-size: 13px; }
      .compact .mic-btn { width: 32px; height: 32px; }
      .compact .mic-btn svg { width: 15px; height: 15px; }
      .compact .filters { margin-bottom: 8px; }
      .compact .filter-btn { padding: 4px 12px; font-size: 12px; }
      .compact .tag-chips { margin-bottom: 8px; gap: 3px; }
      .compact .tag-chips-row { margin-bottom: 8px; }
      .compact .tag-chips-row .tag-chips { margin-bottom: 0; }
      .compact .tag-chip { padding: 2px 8px; font-size: 11px; }
      .compact .person-chips { margin-bottom: 8px; gap: 3px; }
      .compact .person-chips-row { margin-bottom: 8px; }
      .compact .person-chips-row .person-chips { margin-bottom: 0; }
      .compact .person-chip { padding: 2px 8px; font-size: 11px; }
      .compact .task-list { gap: 3px; }
      .compact .task-main { padding: 6px 8px; gap: 6px; min-height: 32px; }
      .compact .task-title { font-size: 13px; }
      .compact .task-meta { gap: 4px; }
      .compact .task-thumb { width: 30px; height: 30px; border-radius: 4px; }
      .compact .sub-badge, .compact .due-date, .compact .priority-badge, .compact .recurrence-badge,
      .compact .assigned-badge, .compact .tag-badge, .compact .reminder-badge { font-size: 10px; padding: 1px 6px; }
      .compact .checkmark { height: 16px; width: 16px; }
      .compact .checkbox-container input:checked ~ .checkmark::after { width: 4px; height: 7px; }
      .compact .expand-btn { padding: 2px; }
      .compact .expand-btn ha-icon { --mdc-icon-size: 16px; }
      .compact .empty-state { padding: 16px; font-size: 13px; }
      .compact .task-details-inner { padding: 8px 10px; }

      /* ── Tile / Kachel view ──────────────────────────────────── */
      .tile-grid-wrap { display: flex; flex-direction: column; gap: 12px; padding: 4px 0; }
      .tile-grid-inner {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(var(--ht-tile-min, 140px), 1fr));
        gap: 10px;
      }
      .task-tile {
        position: relative; border-radius: 14px; overflow: hidden;
        aspect-ratio: 1 / 1; cursor: pointer;
        background: var(--todo-surface);
        border: 1px solid var(--todo-divider);
        transition: transform 0.18s ease, box-shadow 0.18s ease;
        user-select: none; -webkit-user-select: none;
        /* Stop iOS Safari from hijacking a long-press on the tile image with
           its native "save/copy image" callout instead of our detail gesture. */
        -webkit-touch-callout: none;
      }
      .task-tile:hover { transform: scale(1.04); box-shadow: 0 6px 18px rgba(0,0,0,0.15); }
      .task-tile.selected { outline: 2.5px solid var(--todo-primary); outline-offset: 2px; }
      .task-tile.completed { opacity: 0.50; }
      .task-tile.dragging { opacity: 0.4; }
      .task-tile.dragging:hover { transform: none; box-shadow: none; }
      .task-tile.armed { transform: scale(1.08); box-shadow: 0 8px 22px rgba(0,0,0,0.28); z-index: 2; }
      .tile-bg {
        width: 100%; height: 100%; object-fit: cover; display: block;
        position: absolute; inset: 0;
        /* Decorative only: never intercept touches, never offer iOS image
           actions / drag-save — all gestures belong to the parent tile. */
        pointer-events: none; -webkit-touch-callout: none; -webkit-user-drag: none;
      }
      .tile-placeholder {
        width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;
        font-size: 2.8rem; font-weight: 700; color: var(--todo-disabled);
        background: linear-gradient(135deg, var(--todo-surface) 0%, var(--todo-divider) 100%);
        position: absolute; inset: 0;
      }
      .tile-overlay {
        position: absolute; bottom: 0; left: 0; right: 0; z-index: 2;
        padding: 24px 9px 9px;
        background: linear-gradient(transparent, rgba(0,0,0,0.68));
        display: flex; align-items: flex-end; justify-content: space-between; gap: 4px;
      }
      .task-tile:not(.has-image) .tile-overlay {
        background: linear-gradient(transparent, rgba(0,0,0,0.25));
      }

      /* Task detail bottom sheet (tile long-press) */
      .task-detail-backdrop {
        position: fixed; inset: 0; z-index: 998;
        background: rgba(0,0,0,0.32);
      }
      .task-detail-sheet {
        position: fixed; bottom: 0; left: 0; right: 0; z-index: 999;
        /* Composite the (possibly translucent) themed card colour over an
           opaque page-background base so frosted-glass themes don't make the
           popup see-through and unreadable. */
        background-color: var(--primary-background-color, #1c1c1c);
        background-image: linear-gradient(var(--ha-card-background, var(--card-background-color, transparent)), var(--ha-card-background, var(--card-background-color, transparent)));
        border-radius: 16px 16px 0 0;
        box-shadow: 0 -4px 24px rgba(0,0,0,0.28);
        transform: translateY(100%);
        transition: transform 0.28s cubic-bezier(0.32, 0.72, 0, 1);
        max-height: 85vh;
        display: flex; flex-direction: column;
        padding-bottom: env(safe-area-inset-bottom, 0);
      }
      .task-detail-sheet.open { transform: translateY(0); }
      .sheet-handle {
        width: 40px; height: 4px; border-radius: 2px;
        background: var(--divider-color, rgba(255,255,255,0.2));
        margin: 10px auto 4px; flex-shrink: 0;
      }
      .sheet-header {
        display: flex; align-items: center; gap: 8px;
        padding: 8px 8px 12px 20px; flex-shrink: 0;
        border-bottom: 1px solid var(--divider-color, rgba(255,255,255,0.08));
      }
      .sheet-title {
        flex: 1; min-width: 0; font-size: 16px; font-weight: 500; color: var(--primary-text-color);
        background: var(--mdc-text-field-fill-color, var(--input-fill-color, transparent));
        border: 1px solid var(--outline-color, var(--divider-color, rgba(127,127,127,0.4)));
        border-radius: 4px; outline: none; font-family: inherit; padding: 8px 12px;
      }
      .sheet-title:focus { border-color: var(--todo-primary); border-width: 2px; padding: 7px 11px; }
      .sheet-close {
        background: none; border: none; cursor: pointer; border-radius: 50%;
        color: var(--secondary-text-color); padding: 8px; display: flex; align-items: center;
      }
      .sheet-close:hover { background: var(--secondary-background-color); }
      .sheet-body { overflow-y: auto; flex: 1; padding: 12px 0 8px; }
      .sheet-body .task-details { height: auto; border-top: none; }
      .sheet-body .task-details-inner { padding: 0 16px 16px; }
      .tile-title {
        color: #fff; font-size: 12px; font-weight: 600; line-height: 1.3;
        text-shadow: 0 1px 4px rgba(0,0,0,0.5);
        display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
        flex: 1;
      }
      .task-tile:not(.has-image) .tile-title { color: var(--todo-text); text-shadow: none; }
      .tile-done-badge {
        color: #fff; font-weight: 700; flex-shrink: 0;
        background: rgba(67,160,71,0.85); border-radius: 50%;
        width: 20px; height: 20px; display: flex; align-items: center; justify-content: center;
        font-size: 11px;
      }
      .tiles-mode { padding: 12px; }

      /* Media browser dialog */
      dialog.mb-dialog {
        padding: 0; border: none; border-radius: 12px;
        width: min(480px, 95vw); max-height: 70vh;
        background-color: var(--primary-background-color, #1c1c1c);
        background-image: linear-gradient(var(--ha-card-background, var(--card-background-color, transparent)), var(--ha-card-background, var(--card-background-color, transparent)));
        color: var(--primary-text-color);
        box-shadow: 0 8px 32px rgba(0,0,0,0.32);
        overflow: hidden;
      }
      dialog.mb-dialog::backdrop { background: rgba(0,0,0,0.5); }
      /* In-card confirmation dialog (see _confirmDialog) */
      dialog.ht-confirm {
        padding: 0; border: none; border-radius: 12px;
        width: min(360px, 92vw);
        background-color: var(--primary-background-color, #1c1c1c);
        background-image: linear-gradient(var(--ha-card-background, var(--card-background-color, transparent)), var(--ha-card-background, var(--card-background-color, transparent)));
        color: var(--primary-text-color);
        box-shadow: 0 8px 32px rgba(0,0,0,0.32);
      }
      dialog.ht-confirm::backdrop { background: rgba(0,0,0,0.5); }
      .ht-confirm-body { padding: 20px; }
      .ht-confirm-msg { font-size: 15px; line-height: 1.4; word-break: break-word; }
      .ht-confirm-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 18px; }
      .ht-confirm-btn {
        padding: 8px 16px; border-radius: 8px; font-size: 14px; font-family: inherit; cursor: pointer;
        border: 1px solid var(--divider-color, rgba(0,0,0,0.12));
        background: transparent; color: var(--primary-text-color);
      }
      .ht-confirm-btn:hover { background: var(--secondary-background-color); }
      .ht-confirm-btn.primary {
        background: var(--todo-primary); border-color: var(--todo-primary);
        color: var(--text-primary-color, #fff);
      }
      .ht-confirm-btn.primary:hover { filter: brightness(1.08); }
      .mb-header {
        display: flex; align-items: center; gap: 8px;
        padding: 16px 8px 16px 20px; flex-shrink: 0;
        border-bottom: 1px solid var(--divider-color, rgba(0,0,0,0.12));
      }
      .mb-title { flex: 1; font-size: 18px; font-weight: 500; }
      .mb-close {
        background: none; border: none; cursor: pointer;
        color: var(--secondary-text-color); padding: 8px; border-radius: 50%;
        display: flex; align-items: center;
      }
      .mb-close:hover { background: var(--secondary-background-color); }
      .mb-list { overflow-y: auto; max-height: calc(70vh - 64px); }
      .mb-status { padding: 32px; text-align: center; color: var(--secondary-text-color); font-size: 14px; }
      .mb-error { color: var(--error-color, #db4437); }
      .mb-crumb {
        padding: 8px 16px 4px; font-size: 11px; font-weight: 600;
        color: var(--secondary-text-color); text-transform: uppercase; letter-spacing: 0.6px;
      }
      .mb-item {
        display: flex; align-items: center; gap: 12px;
        width: 100%; padding: 10px 16px;
        background: none; border: none; border-bottom: 1px solid var(--divider-color, rgba(0,0,0,0.06));
        cursor: pointer; color: var(--primary-text-color);
        font-family: inherit; font-size: 14px; text-align: left;
      }
      .mb-item:hover { background: var(--secondary-background-color, rgba(0,0,0,0.04)); }
      .mb-back {
        color: var(--primary-color); font-weight: 500;
        border-bottom: 2px solid var(--divider-color, rgba(0,0,0,0.12));
      }
      .mb-item-title { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .mb-grid {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(88px, 1fr));
        gap: 8px; padding: 8px;
      }
      .mb-grid-item {
        display: flex; flex-direction: column; align-items: center; gap: 5px;
        background: none; border: none; cursor: pointer; padding: 6px; border-radius: 8px;
        font-family: inherit;
      }
      .mb-grid-item:hover { background: var(--secondary-background-color, rgba(0,0,0,0.06)); }
      .mb-grid-thumb {
        width: 100%; aspect-ratio: 1 / 1; object-fit: cover; border-radius: 6px;
        display: block;
      }
      .mb-grid-title {
        font-size: 11px; color: var(--secondary-text-color); width: 100%;
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: center;
      }

      /* Compact tile variant */
      /* No tile width here: the size is tile_size's alone (100px is "compact"). */
      .compact .tile-grid-inner { gap: 7px; }
      .compact .task-tile { border-radius: 10px; }
      .compact .tile-title { font-size: 11px; }

      @keyframes task-exit {
        0%   { opacity: 1; transform: translateY(0); }
        100% { opacity: 0; transform: translateY(-8px); }
      }
      @keyframes task-enter {
        0%   { opacity: 0; transform: translateY(10px); }
        100% { opacity: 1; transform: translateY(0); }
      }
      .task-anim-exit {
        animation: task-exit 0.17s ease-out forwards;
        pointer-events: none;
        overflow: hidden;
      }
      .task-anim-enter {
        animation: task-enter 0.22s ease-out;
      }
    `;
  }
  // --- Card config ---
  connectedCallback() {
    this._ensureCardMod();
    if (!this._detailFoldHandler) {
      this._detailFoldHandler = (e) => {
        if (e.detail.source !== this) this._applyDetailFold(e.detail.list, e.detail.key, e.detail.folded);
      };
      window.addEventListener(DETAIL_FOLD_EVENT, this._detailFoldHandler);
    }
    this._updateFitRows();
    if (this._initialized && this._listsRetryCount > 0 && !this._listsRetryTimer) {
      this._listsRetryCount--;
      this._scheduleListsRetry();
    }
  }
  // HA's sections view sets --row-size on the card's grid cell wrapper when
  // the Layout tab uses a fixed number of rows (inherited into our shadow
  // DOM); it is empty/"auto" otherwise and in masonry views. Toggle a host
  // class so the CSS can switch to fill-and-scroll mode (see ha-card rules).
  _updateFitRows() {
    let rows = "";
    try {
      rows = (getComputedStyle(this).getPropertyValue("--row-size") || "").trim();
    } catch (_) {
    }
    this.classList.toggle("fit-rows", rows !== "" && rows !== "auto");
  }
  // card-mod compatibility (issues #31 / #34). card-mod normally styles us
  // through its hui-card hook, but on a cold page load — while this (large)
  // module is still being fetched — HA mounts a placeholder first and
  // card-mod's application can get lost in the swap. card-mod's developer
  // API exists for exactly this: ask it to apply to this element ourselves.
  // apply_card_mod reuses an existing <card-mod> node of the same type, so
  // calling it when the hook already ran is a no-op, and the node survives
  // our re-renders (see _render's overlay preservation).
  _ensureCardMod() {
    if (!(this._config && this._config.card_mod)) return;
    if (!("customElements" in window) || !customElements.whenDefined) return;
    if (this._cardModPending) return;
    this._cardModPending = true;
    customElements.whenDefined("card-mod").then((cm) => {
      this._cardModPending = false;
      cm = cm || customElements.get("card-mod");
      const cur = this._config && this._config.card_mod;
      if (!this.isConnected || !cur) return;
      if (!cm || typeof cm.applyToElement !== "function") return;
      try {
        cm.applyToElement(this, "card", cur, { config: this._config }, true, "type-custom-home-tasks-card");
      } catch (_) {
      }
    });
  }
  disconnectedCallback() {
    if (this._detailFoldHandler) {
      window.removeEventListener(DETAIL_FOLD_EVENT, this._detailFoldHandler);
      this._detailFoldHandler = null;
    }
    if (this._sortCloseHandler) {
      document.removeEventListener("click", this._sortCloseHandler);
      this._sortCloseHandler = null;
    }
    if (this._touchStartTimer) {
      clearTimeout(this._touchStartTimer);
      this._touchStartTimer = null;
    }
    if (this._subTouchStartTimer) {
      clearTimeout(this._subTouchStartTimer);
      this._subTouchStartTimer = null;
    }
    if (this._extPollTimer) {
      clearInterval(this._extPollTimer);
      this._extPollTimer = null;
    }
    if (this._listsRetryTimer) {
      clearTimeout(this._listsRetryTimer);
      this._listsRetryTimer = null;
    }
    if (this._voiceActive) {
      for (const cleanup of this._voiceActive.values()) {
        try {
          cleanup();
        } catch (_) {
        }
      }
      this._voiceActive.clear();
    }
  }
  getCardSize() {
    return 3 + this._columns.reduce((sum, cs) => sum + cs.tasks.length, 0);
  }
  getLayoutOptions() {
    return {
      grid_columns: "full",
      grid_min_columns: 4,
      grid_rows: "auto",
      grid_min_rows: 2
    };
  }
  // Current HA API (sections view Layout tab, 12-column grid — the legacy
  // getLayoutOptions above speaks the old 4-column grid, HA migrates ×3).
  // Rows default to "auto"; a fixed number makes the card fill the cell and
  // scroll its body.
  getGridOptions() {
    return {
      columns: "full",
      min_columns: 12,
      rows: "auto",
      min_rows: 2
    };
  }
  // ── What a card type fills in ─────────────────────────────────────────────
  //
  // The shared code above knows a card's lists by their index ("colIdx")
  // and reaches their settings through _sourceCols()/_sourceCol(i): the
  // columns a card of lists is configured with, the lists a day plan draws
  // from. The rest are the points where card types differ.
  // The lists the card shows tasks of, as column options.
  _sourceCols() {
    return this._config.columns;
  }
  _sourceCol(i) {
    return this._config.columns[i];
  }
  // What the card draws in its ha-card.
  _buildCardContent() {
    return document.createElement("div");
  }
  // Loaded together with the lists when the card starts.
  _loadOwnData() {
    return null;
  }
  // Whether what the backend answered at start is not all there yet (it is
  // still starting): the lists are asked for again then.
  _bootIncomplete() {
    return false;
  }
  // The lists are known: load their tasks.
  async _afterListsLoaded() {
    await this._loadAllTasks();
  }
  // Per list, what says whether its tasks changed since the card read them
  // ({stamp}), or null when the card reads every list every time.
  _sourceStamps() {
    return null;
  }
  // Home Assistant handed the card a new hass (any state changed).
  _hassChanged() {
  }
  // Before the 30 s poll of linked lists.
  _beforePoll() {
  }
  // Before a linked list is read again after a write to it.
  _beforeExternalReload(_colIdx) {
  }
  // A task was deleted on the card, ahead of the backend's answer.
  _taskGoneLocally(_taskId, _colIdx) {
  }
  // ... and the backend has been told.
  _afterDeleteSent() {
  }
  // A task has a new id (a provider made a new item of it on a rename).
  _onTaskIdChanged(_colIdx, _oldId, _newId) {
  }
  // Buttons the card type puts first among a task's actions.
  _extraTaskActions(_task, _colIdx) {
    return [];
  }
  // A touch drag over the card but over no row.
  _touchOverNothing(_el) {
  }
};

// src/views/list-card.js
var VISIBILITY_CACHE = /* @__PURE__ */ new WeakMap();
var HomeTasksCard = class extends TasksCardBase {
  setConfig(config) {
    if (config.view === "day_plan") {
      throw new Error(
        "The day plan is a card of its own: use type custom:home-tasks-day-plan-card (and drop view)"
      );
    }
    if (config.list_id && !config.columns) {
      const { type, columns: _c, ...colConfig } = config;
      config = { ...type ? { type } : {}, columns: [colConfig] };
    }
    if (!config.columns || !Array.isArray(config.columns) || config.columns.length === 0) {
      config = { ...config, columns: [{}] };
    }
    config = {
      ...config,
      columns: config.columns.map(({ type: _t, ...col }) => col)
    };
    const prevConfig = this._config || { columns: [] };
    this._config = config;
    while (this._columns.length < config.columns.length) {
      this._columns.push(this._defaultColState());
    }
    this._columns.length = config.columns.length;
    if (this._editingTaskId) {
      const taskStillExists = this._columns.some((cs) => cs.tasks?.some((t) => t.id === this._editingTaskId));
      if (!taskStillExists) this._editingTaskId = null;
    }
    const allTaskIds = new Set(this._columns.flatMap((cs) => (cs.tasks || []).map((t) => t.id)));
    for (const id of this._expandedTasks) {
      if (!allTaskIds.has(id)) this._expandedTasks.delete(id);
    }
    for (let i = 0; i < config.columns.length; i++) {
      const col = config.columns[i];
      const prevCol = prevConfig.columns?.[i];
      const colSourceChanged = col.list_id !== prevCol?.list_id || col.entity_id !== prevCol?.entity_id;
      if (colSourceChanged) {
        this._columns[i].taskSearchQuery = "";
        this._columns[i].newTaskTitle = "";
      }
      if (colSourceChanged || col.default_filter !== prevCol?.default_filter) {
        this._columns[i].filter = col.default_filter || "all";
        if (this._columns[i].filter === "due_soon" && col.show_due_soon_filter !== true) {
          this._columns[i].filter = "all";
        }
        if (this._columns[i].filter === "overdue" && col.show_overdue_filter !== true) {
          this._columns[i].filter = "all";
        }
        this._columns[i].tagFilters = /* @__PURE__ */ new Set();
        this._columns[i].personFilters = /* @__PURE__ */ new Set();
      }
      if (col.show_tags === false && prevCol?.show_tags !== false) {
        this._columns[i].tagFilters = /* @__PURE__ */ new Set();
      }
      if (col.show_assigned_person === false && prevCol?.show_assigned_person !== false) {
        this._columns[i].personFilters = /* @__PURE__ */ new Set();
      }
      if (colSourceChanged || col.default_sort !== prevCol?.default_sort) {
        this._columns[i].sortBy = col.default_sort || "manual";
      }
    }
    this._syncColumnVisibility(false);
    if (this._initialized) {
      this._loadAllTasks();
    } else {
      this._render();
    }
    this._syncImageGenerationConfig();
    this._ensureCardMod();
  }
  _text(str) {
    return document.createTextNode(str);
  }
  // Can tasks in this column carry a due date / a due time? Native lists
  // always; external lists per provider capability (see listSupportsDue /
  // listSupportsDueTime at module level).
  _colSupportsDue(colIdx) {
    if (!this._isExternalCol(colIdx)) return true;
    return listSupportsDue(this._getExternalListInfo(colIdx));
  }
  _colProviderType(colIdx) {
    return this._getExternalListInfo(colIdx)?.provider_type ?? (this._isExternalCol(colIdx) ? "generic" : "native");
  }
  // Enter inside the add-row date/time inputs: _render defers rebuilds while
  // a date/time input has focus (its segment state would be lost), which
  // would swallow the render that shows the new task. Hand focus to the
  // title input first (focus restore after the rebuild targets it anyway).
  _addTaskFromDueRow(colIdx) {
    const titleInput = this.shadowRoot.querySelector(`.add-input[data-focus-key="add_task_col_${colIdx}"]`);
    if (titleInput) {
      try {
        titleInput.focus();
      } catch (_) {
      }
    } else {
      const active = this.shadowRoot.activeElement;
      if (active && active.blur) active.blur();
    }
    return this._addTask(colIdx);
  }
  _nudgeAddInput(colIdx) {
    const el = this.shadowRoot?.querySelector(
      `.add-input[data-focus-key="add_task_col_${colIdx}"]`
    );
    if (!el) return;
    try {
      el.focus();
    } catch (_) {
    }
    el.classList.remove("nudge");
    void el.offsetWidth;
    el.classList.add("nudge");
    setTimeout(() => el.classList.remove("nudge"), 700);
  }
  // show_add_details: a new task is drafted under the add row with the same
  // detail fields as an existing one, and only created on Add.
  async _openDraft(colIdx) {
    const cs = this._columns[colIdx];
    const title = (cs.newTaskTitle || "").trim();
    const isExt = this._isExternalCol(colIdx);
    const r = await this._callWs(
      "home_tasks/get_defaults",
      isExt ? { entity_id: this._colEntityId(colIdx) } : { list_id: this._colListId(colIdx) }
    );
    const defaults = r && r.defaults || {};
    if (isExt && r) this._sourceDefaults[this._colEntityId(colIdx)] = r.defaults || null;
    const person = this._autoAssignPerson(colIdx);
    const people = person ? [person] : this._keepsNewTasksUnassigned(colIdx) ? [] : this._defaultAssignees(defaults);
    const { addDue, addDueTime } = this._addRowDue(colIdx);
    cs.draft = {
      id: `__draft__${colIdx}`,
      _draft: true,
      title,
      completed: false,
      notes: "",
      sub_items: [],
      due_date: addDue,
      due_time: addDueTime,
      priority: defaults.priority ?? null,
      tags: [...defaults.tags || []],
      reminders: [...defaults.reminders || []],
      section_id: defaults.section_id || null,
      assigned_person: people[0] || null,
      assigned_persons: people,
      recurrence_enabled: false,
      recurrence_value: 1,
      recurrence_unit: null,
      recurrence_type: "interval",
      recurrence_weekdays: [],
      // What the list fills in by itself: a field the draft empties is
      // cleared again once the task exists (see _saveDraft).
      _defaults: defaults
    };
    cs.newTaskTitle = "";
    cs.newTaskDue = "";
    cs.newTaskDueTime = "";
    cs.taskSearchQuery = "";
    this._render();
    requestAnimationFrame(() => {
      const input = this.shadowRoot?.querySelector(`.add-input[data-focus-key="add_task_col_${colIdx}"]`);
      try {
        input?.focus();
      } catch (_) {
      }
    });
  }
  // Closes the draft. With giveBack, its title and due date stay in the add
  // row (Cancel, Escape, or the pencil again); without, the draft is dropped
  // (the add row's clear).
  _closeDraft(colIdx, giveBack) {
    const cs = this._columns[colIdx];
    const draft = cs.draft;
    if (!draft) return;
    if (giveBack) {
      cs.newTaskTitle = draft.title || "";
      if (this._config.columns[colIdx].show_task_search !== false) cs.taskSearchQuery = cs.newTaskTitle.trim();
      if (this._config.columns[colIdx].show_add_due === true) {
        cs.newTaskDue = draft.due_date || "";
        cs.newTaskDueTime = draft.due_time || "";
      }
    }
    cs.draft = null;
    this._render();
  }
  // The draft's title is the add row's field (see _buildColumnAddTask); the
  // panel holds its detail fields.
  _buildDraftPanel(cs, colIdx) {
    const draft = cs.draft;
    const addBtn = this._el("button", { className: "add-btn", textContent: this._t("dialog_add") });
    addBtn.addEventListener("click", () => this._saveDraft(colIdx));
    const cancelBtn = this._el("button", { className: "draft-cancel-btn", textContent: this._t("dialog_cancel") });
    cancelBtn.addEventListener("click", () => this._closeDraft(colIdx, true));
    return this._el("div", { className: "task-draft" }, [
      this._buildTaskDetails(draft, colIdx, { draft: true }),
      this._el("div", { className: "draft-actions" }, [cancelBtn, addBtn])
    ]);
  }
  async _saveDraft(colIdx) {
    const cs = this._columns[colIdx];
    const draft = cs.draft;
    if (!draft || draft._saving) return;
    const title = (draft.title || "").trim();
    if (!title) {
      this._nudgeAddInput(colIdx);
      return;
    }
    const base = {};
    for (const k of ["due_date", "due_time", "notes", "priority", "tags", "reminders", "assigned_persons"]) {
      const v = draft[k];
      if (v !== null && v !== void 0 && v !== "" && !(Array.isArray(v) && !v.length)) base[k] = v;
    }
    if (!base.due_date) delete base.due_time;
    const d = draft._defaults || {};
    const after = {};
    if (draft.priority == null && d.priority) after.priority = null;
    if (!draft.tags?.length && d.tags?.length) after.tags = [];
    if (!draft.reminders?.length && d.reminders?.length) after.reminders = [];
    if (!draft.assigned_persons?.length && (d.assignees?.length || d.assignee)) {
      after.assigned_person = null;
      after.assigned_persons = [];
    }
    if (!draft.section_id && d.section_id && !this._isExternalCol(colIdx)) after.section_id = null;
    if (draft.recurrence_enabled) {
      for (const [k, v] of Object.entries(draft)) if (k.startsWith("recurrence_")) after[k] = v;
    }
    const isExt = this._isExternalCol(colIdx);
    draft._saving = true;
    let newId;
    try {
      if (isExt) {
        const res = await this._callWs(
          "home_tasks/create_external_task",
          { entity_id: this._colEntityId(colIdx), title, ...base },
          { rethrow: true }
        );
        newId = res?.uid;
      } else {
        const payload = { list_id: this._colListId(colIdx), title, ...base };
        if (draft.section_id) payload.section_id = draft.section_id;
        const res = await this._callWs("home_tasks/add_task", payload, { rethrow: true });
        newId = res?.id;
      }
    } catch (err) {
      draft._saving = false;
      this._showError(this._t("add_failed"));
      return;
    }
    try {
      if (newId && isExt && (draft.section_id || d.section_id)) {
        await this._callWs(
          "home_tasks/update_external_overlay",
          { entity_id: this._colEntityId(colIdx), task_uid: newId, section_id: draft.section_id || null },
          { rethrow: true }
        );
      }
      if (newId && Object.keys(after).length) await this._updateTaskRouted(colIdx, newId, after, { rethrow: true });
    } catch (err) {
      this._showError(this._t("draft_details_failed"));
    }
    if (cs.draft === draft) cs.draft = null;
    if (this._isExternalCol(colIdx)) this._reloadExternal(colIdx);
    else await this._loadAllTasks();
    this._render();
  }
  // Auto-assign: the one person active in the person filter, or else the
  // column's one preset assignee unless this card doesn't offer them
  // (hidden_persons). null when neither applies - also for a column that
  // only shows unassigned tasks, whose new tasks stay unassigned, and for
  // "current user": a filter says what shows, not who gets new tasks (the
  // list's default assignees take current_user for that).
  _autoAssignPerson(colIdx) {
    const cs = this._columns[colIdx];
    const col = this._config.columns[colIdx];
    if (cs.personFilters.size === 1) return [...cs.personFilters][0];
    const preset = col.filters?.assignees || [];
    if (cs.personFilters.size === 0 && preset.length === 1 && preset[0] !== UNASSIGNED && preset[0] !== CURRENT_USER && !(col.hidden_persons || []).includes(preset[0])) {
      return preset[0];
    }
    return null;
  }
  // A list's default assignees as a task created here gets them: current_user
  // is the viewer's person, or left out (as the backend does on creation).
  _defaultAssignees(defaults) {
    const people = defaults?.assignees || (defaults?.assignee ? [defaults.assignee] : []);
    if (!people.includes(CURRENT_USER)) return [...people];
    const me = viewerPersonId(this._hass);
    return [...new Set(people.flatMap((p) => p === CURRENT_USER ? me ? [me] : [] : [p]))];
  }
  // A column that shows unassigned tasks (issue #93) and has no one to give a
  // new task to keeps it unassigned: the list's default assignees would take
  // it straight out of the column it was added in.
  // A preset of people that resolves to no one: only "current user", for a
  // user who has no person. A task added there could never show.
  _presetShowsNobody(col) {
    return (col.filters?.assignees || []).length > 0 && this._presetAssignees(col).length === 0;
  }
  _keepsNewTasksUnassigned(colIdx) {
    const preset = this._config.columns[colIdx].filters?.assignees || [];
    return preset.includes(UNASSIGNED) && !this._autoAssignPerson(colIdx);
  }
  // Due date chosen in the add row (issue #38) — only when the option is
  // on and the column supports due dates; a time without a date is ignored.
  _addRowDue(colIdx) {
    const cs = this._columns[colIdx];
    const col = this._config.columns[colIdx];
    const addDue = col.show_add_due === true && this._colSupportsDue(colIdx) && cs.newTaskDue ? cs.newTaskDue : null;
    const addDueTime = addDue && cs.newTaskDueTime && this._colSupportsDueTime(colIdx) ? cs.newTaskDueTime : null;
    return { addDue, addDueTime };
  }
  async _addTask(colIdx) {
    const cs = this._columns[colIdx];
    const title = cs.newTaskTitle.trim();
    if (!title) {
      this._nudgeAddInput(colIdx);
      return;
    }
    cs.taskSearchQuery = "";
    if (!this._colListId(colIdx) && !this._colEntityId(colIdx)) return;
    const addInput = this.shadowRoot.querySelector(`.add-input[data-focus-key="add_task_col_${colIdx}"]`);
    const addInputRect = addInput ? addInput.getBoundingClientRect() : null;
    const before = this._captureListFlip(colIdx);
    const col = this._config.columns[colIdx];
    const autoAssignPerson = this._autoAssignPerson(colIdx);
    const keepUnassigned = this._keepsNewTasksUnassigned(colIdx);
    const unassign = (taskId) => this._updateTaskRouted(
      colIdx,
      taskId,
      { assigned_person: null, assigned_persons: [] },
      { rethrow: true }
    ).catch(() => this._showError(this._t("draft_details_failed")));
    const { addDue, addDueTime } = this._addRowDue(colIdx);
    const resetAddDue = () => {
      cs.newTaskDue = "";
      cs.newTaskDueTime = "";
    };
    let result;
    if (this._isExternalCol(colIdx)) {
      const tempId = "_pending_" + Date.now();
      const listDefaults = this._sourceDefaults[this._colEntityId(colIdx)] || {};
      cs.tasks.push({
        id: tempId,
        title,
        completed: false,
        notes: "",
        due_date: addDue,
        due_time: addDueTime,
        sort_order: cs.tasks.length,
        sub_items: [],
        priority: listDefaults.priority ?? null,
        tags: [...listDefaults.tags || []],
        reminders: [...listDefaults.reminders || []],
        section_id: listDefaults.section_id || null,
        assigned_person: autoAssignPerson || (keepUnassigned ? null : this._defaultAssignees(listDefaults)[0]) || null,
        assigned_persons: autoAssignPerson ? [autoAssignPerson] : keepUnassigned ? [] : this._defaultAssignees(listDefaults),
        recurrence_enabled: false,
        _external: true
      });
      const typed = { title, due: cs.newTaskDue, dueTime: cs.newTaskDueTime };
      cs.newTaskTitle = "";
      resetAddDue();
      this._justAddedTaskId = tempId;
      this._addInputRect = addInputRect;
      this._render();
      this._justAddedTaskId = null;
      this._addInputRect = null;
      this._applyFlip(before, colIdx, 0.25);
      let addError = null;
      try {
        const payload = { entity_id: this._colEntityId(colIdx), title };
        if (autoAssignPerson) payload.assigned_person = autoAssignPerson;
        if (addDue) {
          payload.due_date = addDue;
          if (addDueTime) payload.due_time = addDueTime;
        }
        result = await this._callWs("home_tasks/create_external_task", payload, { rethrow: true });
      } catch (err) {
        addError = err;
      }
      const cached = this._sourceDefaults[this._colEntityId(colIdx)];
      if (result?.uid && keepUnassigned && (!cached || cached.assignees?.length || cached.assignee)) {
        await unassign(String(result.uid));
      }
      if (!result && !this._isWsTimeout(addError)) {
        cs.tasks = cs.tasks.filter((t) => t.id !== tempId);
        cs.newTaskTitle = typed.title;
        cs.newTaskDue = typed.due;
        cs.newTaskDueTime = typed.dueTime;
        this._showError(this._t("add_failed"));
        this._render();
      }
      this._reloadExternal(colIdx);
      if (result?.uid && col.auto_generate_image && col.show_images === true && this._config.image_generation?.entity_id) {
        this._autoGenerateExternalImage(colIdx, String(result.uid));
      }
    } else {
      const payload = { list_id: this._colListId(colIdx), title };
      if (autoAssignPerson) payload.assigned_person = autoAssignPerson;
      if (addDue) {
        payload.due_date = addDue;
        if (addDueTime) payload.due_time = addDueTime;
      }
      let addError = null;
      try {
        result = await this._callWs("home_tasks/add_task", payload, { rethrow: true });
      } catch (err) {
        addError = err;
      }
      if (result) {
        if (keepUnassigned && _assignees(result).length) await unassign(result.id);
        cs.newTaskTitle = "";
        resetAddDue();
        this._justAddedTaskId = result.id ? String(result.id) : null;
        this._addInputRect = addInputRect;
        await this._loadAllTasks();
        this._justAddedTaskId = null;
        this._addInputRect = null;
        this._applyFlip(before, colIdx, 0.25);
        if (result && col.auto_generate_image && col.show_images === true && this._config.image_generation?.entity_id) {
          this._generateTaskImage(result, colIdx);
        }
      } else if (this._isWsTimeout(addError)) {
        await this._loadAllTasks();
      } else {
        this._showError(this._t("add_failed"));
      }
    }
  }
  // --- Helpers ---
  _getCompletedCount(colIdx) {
    return this._columns[colIdx].tasks.filter((t) => t.completed).length;
  }
  // Per-column max_height (issues #33 / #34): cap only the task body and let
  // it scroll internally. Header, add-task row, filters and chips are
  // siblings above it and therefore stay put. 0 / unset = unlimited.
  // Every path that builds a column body must go through this — a targeted
  // refresh (see _refreshTaskListDOM) replaces that node, and without the cap
  // the list grows out of the card, which clips it in an overflow-hidden or
  // fixed-row layout.
  _applyColumnMaxHeight(body, col) {
    const maxH = this._columnMaxHeight(col);
    if (maxH) {
      body.classList.add("scrollable");
      body.style.maxHeight = `${maxH}px`;
    }
  }
  // Column max_height in px, or 0 when unset/invalid/non-positive.
  _columnMaxHeight(col) {
    const n = Number(col && col.max_height);
    return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
  }
  _getListName(colIdx) {
    const col = this._config.columns[colIdx];
    if (col.title) return col.title;
    if (col.entity_id) {
      const ext = (this._externalLists || []).find((l) => l.entity_id === col.entity_id);
      return ext ? ext.name : col.entity_id;
    }
    const list = this._lists.find((l) => l.id === col.list_id);
    return list ? list.name : this._t("my_tasks");
  }
  _buildCardContent() {
    const cols = this._config.columns;
    const preview = this.preview;
    const shown = cols.map((_, i) => i).filter((i) => preview || this._columnVisible(i));
    this._shownVisibilityKey = this._visibilityKey();
    this._setHostHidden(shown.length === 0);
    const build = (i) => {
      const el = this._buildColumn(i);
      if (preview && !this._columnVisible(i)) el.classList.add("visibility-hidden");
      return el;
    };
    if (cols.length === 1) {
      return shown.length ? build(0) : document.createElement("div");
    }
    if (shown.length === 1 && !this._config.title) return build(shown[0]);
    const children = [];
    if (this._config.title) {
      const titleEl = document.createElement("h1");
      titleEl.className = "card-global-title";
      titleEl.textContent = this._config.title;
      children.push(titleEl);
    }
    children.push(this._el("div", { className: "multi-columns" }, shown.map(build)));
    return this._el("div", {}, children);
  }
  // -- Column visibility ------------------------------------------------------
  //
  // A column's `visibility` takes the conditions of a card's own Visibility
  // tab and is judged as Home Assistant judges them (core/visibility.js).
  // A hidden column is not drawn; its tasks still load, so it shows at once
  // when its conditions hold again. With no column left the card hides, and
  // stays connected while hidden (connectedWhileHidden) to notice that.
  // Set by Home Assistant while the dashboard or this card is edited.
  set preview(value) {
    const on = value === true;
    if (on === (this._preview === true)) return;
    this._preview = on;
    if (this._shownVisibilityKey !== void 0) this._render();
  }
  get preview() {
    return this._preview === true;
  }
  // Asks hui-card to keep the card in the page while it is hidden - only
  // when a column has conditions that could show it again. Hidden by its
  // own card conditions alone, it leaves the page and stops loading.
  get connectedWhileHidden() {
    return (this._config?.columns || []).some((col) => col?.visibility != null);
  }
  _colConditions(colIdx) {
    const col = this._config.columns[colIdx];
    if (!col || col.visibility == null) return void 0;
    let entry = VISIBILITY_CACHE.get(col);
    if (!entry || entry.source !== col.visibility || entry.entityId !== col.entity_id) {
      entry = {
        source: col.visibility,
        entityId: col.entity_id,
        list: withEntity(normalizeVisibility(col.visibility), col.entity_id)
      };
      VISIBILITY_CACHE.set(col, entry);
    }
    return entry.list;
  }
  // `view_columns` reads the columns of the sections view the card is in.
  _colConditionContext() {
    return this._maxColumns ? { max_columns: this._maxColumns } : {};
  }
  // The column count of the sections view around the card, which Home
  // Assistant hands its own cards as a Lit context ("lovelace-max-columns").
  // Asked through the context protocol a custom card can speak without Lit;
  // no view answers outside a sections view, and view_columns then holds,
  // as in Home Assistant.
  _requestMaxColumns() {
    if (this._maxColumnsUnsub) return;
    const ev = new Event("context-request", { bubbles: true, composed: true });
    Object.assign(ev, {
      context: "lovelace-max-columns",
      contextTarget: this,
      subscribe: true,
      callback: (value, unsubscribe) => {
        if (typeof unsubscribe === "function") {
          if (this._maxColumnsUnsub && this._maxColumnsUnsub !== unsubscribe) this._maxColumnsUnsub();
          this._maxColumnsUnsub = unsubscribe;
        }
        const n = typeof value === "number" && value > 0 ? value : void 0;
        if (n === this._maxColumns) return;
        this._maxColumns = n;
        if (this.isConnected) this._syncColumnVisibility();
      }
    });
    this.dispatchEvent(ev);
  }
  _columnVisible(colIdx) {
    const conditions = this._colConditions(colIdx);
    if (!conditions) return true;
    const watcher = this._colWatchers?.[colIdx];
    if (watcher) return watcher.visible;
    if (!this._hass) return true;
    return evaluateLocally(conditions, this._hass, this._colConditionContext(colIdx)) === true;
  }
  _visibilityKey() {
    return this._config.columns.map((_, i) => this._columnVisible(i) ? "1" : "0").join("") + (this.preview ? "p" : "");
  }
  // Watches each column's conditions while the card is in the page (core
  // subscriptions, media queries, time); redraws when what shows changed.
  _syncColumnVisibility(redraw = true) {
    const cols = this._config && this._config.columns || [];
    const watchers = this._colWatchers || (this._colWatchers = []);
    for (let i = cols.length; i < watchers.length; i++) watchers[i]?.stop();
    watchers.length = Math.min(watchers.length, cols.length);
    for (let i = 0; i < cols.length; i++) {
      const conditions = this._colConditions(i);
      if (!conditions || !this.isConnected || !this._hass) {
        if (watchers[i]) {
          watchers[i].stop();
          watchers[i] = null;
        }
        continue;
      }
      if (!watchers[i]) watchers[i] = new ConditionWatcher(() => this._columnVisibilityChanged());
      watchers[i].observe(conditions, this._hass, this._colConditionContext(i));
    }
    if (redraw) this._columnVisibilityChanged();
  }
  _columnVisibilityChanged() {
    if (this._shownVisibilityKey === void 0) return;
    if (this._visibilityKey() !== this._shownVisibilityKey) this._render();
  }
  _setHostHidden(hidden) {
    if (this.hidden === hidden) return;
    this.hidden = hidden;
    this.dispatchEvent(new CustomEvent("card-visibility-changed", {
      bubbles: true,
      composed: true,
      detail: { value: !hidden }
    }));
  }
  _hassChanged() {
    this._syncColumnVisibility();
  }
  connectedCallback() {
    super.connectedCallback();
    this._requestMaxColumns();
    this._syncColumnVisibility();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    for (const watcher of this._colWatchers || []) watcher?.stop();
    this._colWatchers = [];
    if (this._maxColumnsUnsub) {
      try {
        this._maxColumnsUnsub();
      } catch (_) {
      }
      this._maxColumnsUnsub = null;
    }
    this._maxColumns = void 0;
  }
  _buildColumn(colIdx) {
    const col = this._config.columns[colIdx];
    const cs = this._columns[colIdx];
    const filteredTasks = this._filteredTasks(colIdx);
    const completedCount = this._getCompletedCount(colIdx);
    const totalCount = cs.tasks.length;
    const dateFilter = col.show_due_soon_filter === true || col.show_overdue_filter === true;
    const hideFilters = col.auto_delete_completed === true && !dateFilter || col.show_filters === false;
    const header = this._buildColumnHeader(col, colIdx, completedCount, totalCount);
    const addTask = this._buildColumnAddTask(cs, colIdx);
    const sortBtnWrapper = col.show_sort !== false ? this._buildColumnSortControl(col, cs, colIdx) : null;
    const tagChips = col.show_tag_chips === false ? null : this._buildColumnTagChips(col, cs, colIdx);
    const personChips = this._personMode(colIdx, "filter") === "off" ? null : this._buildColumnPersonChips(col, cs, colIdx);
    const sortInTagRow = hideFilters && tagChips !== null && sortBtnWrapper !== null;
    const sortInPersonRow = hideFilters && tagChips === null && personChips !== null && sortBtnWrapper !== null;
    const sections = cs.sections || [];
    const doneFilterFlat = cs.filter === "done" && (sections.length === 0 || col.hide_empty_sections === true);
    const doneFilterDelete = col.view_mode !== "tiles" && doneFilterFlat && filteredTasks.some((t) => t.completed && !this._isRecurringTask(t));
    const filters = this._buildColumnFilterRow(
      hideFilters,
      sortBtnWrapper,
      sortInTagRow,
      sortInPersonRow,
      colIdx,
      doneFilterDelete
    );
    const tagChipsEl = tagChips && sortInTagRow ? this._el("div", { className: "tag-chips-row" }, [tagChips, sortBtnWrapper]) : tagChips;
    const personChipsEl = personChips && sortInPersonRow ? this._el("div", { className: "person-chips-row" }, [personChips, sortBtnWrapper]) : personChips;
    const isTiles = col.view_mode === "tiles";
    const taskList = this._buildColumnBody(filteredTasks, colIdx);
    this._applyColumnMaxHeight(taskList, col);
    const children = [];
    if (header) children.push(header);
    if (col.show_add_task !== false && !this._presetShowsNobody(col)) children.push(addTask);
    if (cs.draft) children.push(this._buildDraftPanel(cs, colIdx));
    if (filters) children.push(filters);
    if (tagChipsEl) children.push(tagChipsEl);
    if (personChipsEl) children.push(personChipsEl);
    children.push(taskList);
    const listCols = _listColumns(col);
    const className = "card-column" + (col.compact === true ? " compact" : "") + (isTiles ? " tiles-mode" : "") + (listCols > 1 ? " list-cols" : "");
    const columnEl = this._el("div", { className }, children);
    if (listCols > 1) {
      columnEl.style.setProperty("--ht-list-cols", String(listCols));
      const minW = _listMinWidth(col);
      if (minW) columnEl.style.setProperty("--ht-list-min-width", `${minW}px`);
    }
    const tileMin = _tileMinWidth(col);
    if (tileMin) columnEl.style.setProperty("--ht-tile-min", `${tileMin}px`);
    return columnEl;
  }
  _buildColumnHeader(col, colIdx, completedCount, totalCount) {
    const showTitle = col.show_title !== false;
    const showProgress = col.show_progress !== false;
    const headerChildren = [];
    if (showTitle) {
      const titleEl = document.createElement("h1");
      titleEl.className = "title";
      if (col.icon) {
        const iconEl = document.createElement("ha-icon");
        iconEl.setAttribute("icon", col.icon);
        iconEl.style.cssText = "--mdc-icon-size:1em;width:1em;height:1em;flex-shrink:0;";
        titleEl.appendChild(iconEl);
      }
      titleEl.appendChild(document.createTextNode(this._getListName(colIdx)));
      headerChildren.push(titleEl);
    }
    if (showProgress) {
      headerChildren.push(this._el("span", {
        className: "progress",
        textContent: this._t("progress", completedCount, totalCount)
      }));
    }
    return headerChildren.length > 0 ? this._el("div", { className: "header" }, headerChildren) : null;
  }
  // Start voice input. colIdx identifies the column; inputEl is the <input>
  // element to fill (list-row input or tile-dialog input). If omitted the
  // column's newTaskTitle state is updated instead (legacy path).
  // Voice capture needs a secure context: browser mic (getUserMedia) or the
  // Web Speech API. Neither exists in e.g. the Home Assistant iOS app's webview
  // or plain-HTTP contexts — hide the mic button there instead of showing a
  // button that can only fail.
  _voiceSupported() {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) || !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }
  _startVoiceInput(colIdx, inputEl = null) {
    if (this._voiceActive.has(colIdx)) {
      this._voiceActive.get(colIdx)();
      return;
    }
    const setTranscript = (text) => {
      const cs = this._columns[colIdx];
      const draft = !inputEl && cs?.draft;
      if (draft) draft.title = text;
      else if (cs) cs.newTaskTitle = text;
      if (inputEl) {
        inputEl.value = text;
      } else {
        const inp = this.shadowRoot.querySelector(`.add-input[data-focus-key="add_task_col_${colIdx}"]`);
        if (inp) inp.value = text;
      }
      if (cs && !draft && this._config.columns[colIdx]?.show_task_search !== false) {
        cs.taskSearchQuery = text.trim();
        this._refreshTaskListDOM(colIdx);
      }
    };
    const stopRecording = () => {
      const cleanup = this._voiceActive.get(colIdx);
      if (cleanup) cleanup();
    };
    this._startHAStt(colIdx, inputEl, setTranscript, stopRecording).catch((err) => {
      console.warn("Home Tasks voice: HA Assist STT failed.", err);
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SR) {
        this._startWebSpeech(colIdx, inputEl, setTranscript);
      } else {
        const reason = err && err.message ? ": " + err.message : "";
        this._showError(this._t("voice_failed") + reason);
      }
    });
  }
  // Primary: HA assist_pipeline/run STT (streams raw PCM to HA's STT backend)
  async _startHAStt(colIdx, inputEl, setTranscript) {
    if (!this._hass || !this._hass.connection) throw new Error("no hass");
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      throw new Error("mic denied: " + err.message);
    }
    let audioRefs = null;
    let sttHandlerId = null;
    let unsub = null;
    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      if (audioRefs) {
        try {
          audioRefs.processor.disconnect();
        } catch (_) {
        }
        try {
          audioRefs.audioCtx.close();
        } catch (_) {
        }
        try {
          if (sttHandlerId != null) {
            this._hass.connection.socket.send(new Uint8Array([sttHandlerId]).buffer);
          }
        } catch (_) {
        }
        audioRefs = null;
      }
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
        stream = null;
      }
      if (unsub) {
        try {
          unsub();
        } catch (_) {
        }
        unsub = null;
      }
      this._voiceActive.delete(colIdx);
      this._updateMicBtn(colIdx, inputEl, false);
    };
    this._voiceActive.set(colIdx, cleanup);
    this._updateMicBtn(colIdx, inputEl, true);
    try {
      unsub = await this._hass.connection.subscribeMessage(
        (event) => {
          if (!event || !event.type) return;
          if (event.type === "run-start") {
            sttHandlerId = event.data?.runner_data?.stt_binary_handler_id ?? null;
          } else if (event.type === "stt-start") {
            if (sttHandlerId == null) {
              console.warn("HA STT: missing stt_binary_handler_id, falling back to Web Speech");
              cleanup();
              this._startWebSpeech(colIdx, inputEl, setTranscript);
              return;
            }
            audioRefs = this._streamPcmAudio(stream, cleanup, sttHandlerId);
          } else if (event.type === "stt-end") {
            const text = event.data?.stt_output?.text || "";
            if (text) setTranscript(text);
            cleanup();
          } else if (event.type === "error") {
            console.warn("HA STT error:", event.data);
            cleanup();
            this._startWebSpeech(colIdx, inputEl, setTranscript);
          } else if (event.type === "run-end") {
            cleanup();
          }
        },
        {
          type: "assist_pipeline/run",
          start_stage: "stt",
          end_stage: "stt",
          input: { sample_rate: 16e3 }
        }
      );
    } catch (err) {
      cleanup();
      throw err;
    }
  }
  // Stream PCM audio from the MediaStream to HA via binary WebSocket frames.
  // Returns { audioCtx, processor } for the caller to store and disconnect later.
  _streamPcmAudio(stream, onError, handlerId) {
    const SAMPLE_RATE = 16e3;
    const BUFFER_SIZE = 4096;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: SAMPLE_RATE });
      const source = audioCtx.createMediaStreamSource(stream);
      const processor = audioCtx.createScriptProcessor(BUFFER_SIZE, 1, 1);
      processor.onaudioprocess = (e) => {
        const float32 = e.inputBuffer.getChannelData(0);
        const pcm16 = new Int16Array(float32.length);
        for (let i = 0; i < float32.length; i++) {
          pcm16[i] = Math.max(-32768, Math.min(32767, float32[i] * 32767));
        }
        const frame = new Uint8Array(1 + pcm16.byteLength);
        frame[0] = handlerId;
        frame.set(new Uint8Array(pcm16.buffer), 1);
        try {
          this._hass.connection.socket.send(frame.buffer);
        } catch (err) {
          if (onError) onError(err);
        }
      };
      source.connect(processor);
      processor.connect(audioCtx.destination);
      return { audioCtx, processor };
    } catch (err) {
      console.warn("PCM stream setup failed:", err);
      if (onError) onError(err);
      return null;
    }
  }
  // Fallback: Web Speech API (browser-native, less accurate)
  _startWebSpeech(colIdx, inputEl, setTranscript) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      this._updateMicBtn(colIdx, inputEl, false);
      console.warn("Home Tasks voice: no browser speech recognition available.");
      this._showError(this._t("voice_failed"));
      return;
    }
    if (!this._voiceActive.has(colIdx)) {
    }
    const recognition = new SR();
    recognition.lang = this._config.voice_lang || "de-DE";
    recognition.interimResults = true;
    recognition.maxAlternatives = 3;
    recognition.continuous = false;
    const cleanup = () => {
      try {
        recognition.abort();
      } catch (_) {
      }
      this._voiceActive.delete(colIdx);
      this._updateMicBtn(colIdx, inputEl, false);
    };
    this._voiceActive.set(colIdx, cleanup);
    this._updateMicBtn(colIdx, inputEl, true);
    recognition.onresult = (event) => {
      const result = event.results[event.results.length - 1];
      const transcript = result[0].transcript;
      setTranscript(transcript);
      if (result.isFinal) {
        this._voiceActive.delete(colIdx);
        this._updateMicBtn(colIdx, inputEl, false);
      }
    };
    recognition.onerror = (e) => {
      console.warn("Web Speech error:", e.error);
      cleanup();
    };
    recognition.onend = () => {
      if (this._voiceActive.has(colIdx)) cleanup();
    };
    try {
      recognition.start();
    } catch (err) {
      cleanup();
    }
  }
  // Update the mic button state without a full re-render.
  // inputEl: if set, update a mic-btn inside the tile dialog; else find
  // the column-level mic-btn via data attribute.
  _updateMicBtn(colIdx, inputEl, recording) {
    const MIC_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="15" height="15"><path d="M12 15c1.66 0 3-1.34 3-3V6c0-1.66-1.34-3-3-3S9 4.34 9 6v6c0 1.66 1.34 3 3 3zm-1-9c0-.55.45-1 1-1s1 .45 1 1v6c0 .55-.45 1-1 1s-1-.45-1-1V6zm6 6c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-2.08c3.39-.49 6-3.39 6-6.92h-2z"/></svg>`;
    const STOP_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="15" height="15"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>`;
    let btn;
    if (inputEl) {
      btn = inputEl.closest(".tile-dialog")?.querySelector(".mic-btn");
    } else {
      btn = this.shadowRoot.querySelector(`.mic-btn[data-col-idx="${colIdx}"]`);
    }
    if (!btn) {
      this._render();
      return;
    }
    btn.innerHTML = recording ? STOP_SVG : MIC_SVG;
    btn.title = recording ? this._t("voice_stop") : this._t("voice_input");
    if (recording) {
      btn.classList.add("recording");
    } else {
      btn.classList.remove("recording");
    }
  }
  // The scrollable body of a column: task list or tile grid. Both the full
  // render and the targeted refresh below go through here, so a refresh
  // produces exactly what a re-render would.
  _buildColumnBody(filteredTasks, colIdx) {
    const col = this._config.columns[colIdx];
    if (col.view_mode === "tiles") {
      const query = this._activeSearchQuery(colIdx);
      return this._buildColumnTileGrid(
        query ? this._searchMatches(query, colIdx) : filteredTasks,
        colIdx
      );
    }
    return this._buildColumnTaskList(filteredTasks, colIdx);
  }
  // Updates only the column body, leaving the add-task <input> untouched.
  //
  // A full this._render() rebuilds the whole card, and even though focus
  // and caret position are restored afterwards via data-focus-key, the
  // <input> DOM node is technically removed and recreated in the process.
  // On mobile this makes the on-screen keyboard flicker closed and open
  // again on every keystroke. Replacing only the body container avoids
  // that, since the <input> is never touched.
  _refreshTaskListDOM(colIdx) {
    const col = this._config.columns[colIdx];
    const selector = col.view_mode === "tiles" ? `.tile-grid-wrap[data-col-idx="${colIdx}"]` : `.task-list[data-col-idx="${colIdx}"]`;
    const oldBody = this.shadowRoot.querySelector(selector);
    if (!oldBody || !oldBody.parentNode) {
      this._render();
      return;
    }
    const before = this._captureListFlip(colIdx);
    const newBody = this._buildColumnBody(this._filteredTasks(colIdx), colIdx);
    this._applyColumnMaxHeight(newBody, col);
    oldBody.replaceWith(newBody);
    this._applyFlip(before, colIdx, 0.2);
  }
  _buildColumnAddTask(cs, colIdx) {
    const col = this._config.columns[colIdx];
    const searchEnabled = col.show_task_search !== false;
    const draft = cs.draft;
    const addInput = this._el("input", {
      type: "text",
      className: "add-input",
      placeholder: this._t("add_placeholder"),
      value: draft ? draft.title : cs.newTaskTitle,
      "data-focus-key": `add_task_col_${colIdx}`,
      autocomplete: "off"
    });
    addInput.addEventListener("input", (e) => {
      if (draft) {
        draft.title = e.target.value;
        return;
      }
      cs.newTaskTitle = e.target.value;
      if (searchEnabled) {
        cs.taskSearchQuery = e.target.value.trim();
        this._refreshTaskListDOM(colIdx);
      }
    });
    addInput.addEventListener("keydown", (e) => {
      if (draft) {
        if (e.key === "Enter") this._saveDraft(colIdx);
        else if (e.key === "Escape") {
          e.preventDefault();
          this._closeDraft(colIdx, true);
        }
        return;
      }
      if (e.key === "Enter") {
        this._addTask(colIdx);
      } else if (searchEnabled && e.key === "Escape" && cs.taskSearchQuery) {
        e.preventDefault();
        addInput.value = "";
        cs.newTaskTitle = "";
        cs.taskSearchQuery = "";
        this._refreshTaskListDOM(colIdx);
      }
    });
    const addBtn = this._el("button", { className: "add-btn", textContent: "+" });
    addBtn.addEventListener("click", () => draft ? this._saveDraft(colIdx) : this._addTask(colIdx));
    const clearBtn = this._el("button", {
      className: "add-clear-btn",
      textContent: "×",
      title: this._t("add_clear")
    });
    clearBtn.type = "button";
    clearBtn.setAttribute("aria-label", this._t("add_clear"));
    if (!cs.newTaskTitle && !draft) clearBtn.style.display = "none";
    addInput.addEventListener("input", () => {
      clearBtn.style.display = addInput.value || draft ? "" : "none";
    });
    clearBtn.addEventListener("click", () => {
      addInput.value = "";
      cs.newTaskTitle = "";
      clearBtn.style.display = "none";
      if (draft) {
        try {
          addInput.focus();
        } catch (_) {
        }
        this._closeDraft(colIdx, false);
        return;
      }
      if (cs.taskSearchQuery) {
        cs.taskSearchQuery = "";
        this._refreshTaskListDOM(colIdx);
      }
      try {
        addInput.focus();
      } catch (_) {
      }
    });
    const inputWrap = this._el("div", { className: "add-input-wrap" }, [addInput, clearBtn]);
    const children = [inputWrap];
    if (col.show_voice !== false && this._voiceSupported()) {
      const isRecording = this._voiceActive.has(colIdx);
      const micBtn = this._el("button", {
        className: "mic-btn" + (isRecording ? " recording" : ""),
        title: isRecording ? this._t("voice_stop") : this._t("voice_input"),
        "data-col-idx": String(colIdx),
        innerHTML: isRecording ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="15" height="15"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>` : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="15" height="15"><path d="M12 15c1.66 0 3-1.34 3-3V6c0-1.66-1.34-3-3-3S9 4.34 9 6v6c0 1.66 1.34 3 3 3zm-1-9c0-.55.45-1 1-1s1 .45 1 1v6c0 .55-.45 1-1 1s-1-.45-1-1V6zm6 6c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-2.08c3.39-.49 6-3.39 6-6.92h-2z"/></svg>`
      });
      micBtn.addEventListener("click", () => this._startVoiceInput(colIdx));
      children.push(micBtn);
    }
    const showAddDue = col.show_add_due === true && this._colSupportsDue(colIdx) && !draft;
    let dueRow = null;
    if (showAddDue) {
      const dateInput = this._el("input", {
        type: "date",
        className: "add-due-date",
        value: cs.newTaskDue || "",
        "data-focus-key": `add_due_col_${colIdx}`,
        "aria-label": this._t("due_date_lbl")
      });
      dateInput.addEventListener("change", () => {
        cs.newTaskDue = dateInput.value || "";
      });
      dateInput.addEventListener("keydown", (e) => {
        if (e.key !== "Enter") return;
        e.preventDefault();
        cs.newTaskDue = dateInput.value || "";
        this._addTaskFromDueRow(colIdx);
      });
      const rowChildren = [dateInput];
      if (this._colSupportsDueTime(colIdx)) {
        const timeInput = this._el("input", {
          type: "time",
          className: "add-due-time",
          value: cs.newTaskDueTime || "",
          "data-focus-key": `add_due_time_col_${colIdx}`,
          "aria-label": this._t("due_time_lbl")
        });
        timeInput.addEventListener("change", () => {
          cs.newTaskDueTime = timeInput.value || "";
        });
        timeInput.addEventListener("keydown", (e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          cs.newTaskDueTime = timeInput.value || "";
          this._addTaskFromDueRow(colIdx);
        });
        rowChildren.push(timeInput);
      }
      dueRow = this._el("div", { className: "add-due-row" }, rowChildren);
    }
    if (col.show_add_details === true) {
      const detailsLabel = this._t(draft ? "dialog_cancel" : "add_with_details");
      const detailsBtn = this._el("button", {
        className: "add-btn add-details-btn" + (draft ? " active" : ""),
        textContent: "✎",
        title: detailsLabel
      });
      detailsBtn.setAttribute("aria-label", detailsLabel);
      detailsBtn.setAttribute("aria-pressed", draft ? "true" : "false");
      detailsBtn.addEventListener("click", () => {
        if (draft) this._closeDraft(colIdx, true);
        else this._openDraft(colIdx);
      });
      children.push(detailsBtn);
    }
    children.push(addBtn);
    const row = this._el("div", { className: "add-task" }, children);
    if (!dueRow) return row;
    return this._el("div", { className: "add-task-group" }, [row, dueRow]);
  }
  _buildColumnSortControl(col, cs, colIdx) {
    const sortLabels = {
      manual: this._t("sort_manual"),
      due: this._t("sort_due"),
      priority: this._t("sort_priority"),
      title: this._t("sort_title"),
      person: this._t("sort_person")
    };
    const sortKeys = ["manual"];
    if (col.show_due_date !== false) sortKeys.push("due");
    if (col.show_priority !== false) sortKeys.push("priority");
    sortKeys.push("title");
    if (col.show_assigned_person !== false) sortKeys.push("person");
    const effectiveSortBy = sortKeys.includes(cs.sortBy) ? cs.sortBy : "manual";
    const sortDropdown = this._el("div", { className: "sort-dropdown" + (cs.sortOpen ? "" : " hidden") });
    for (const key of sortKeys) {
      const opt = this._el("div", {
        className: "sort-option" + (effectiveSortBy === key ? " active" : ""),
        textContent: sortLabels[key]
      });
      opt.addEventListener("click", (e) => {
        e.stopPropagation();
        const before = this._captureListFlip(colIdx);
        cs.sortBy = key;
        cs.sortOpen = false;
        this._render();
        this._applyFlip(before, colIdx, 0.3);
      });
      sortDropdown.appendChild(opt);
    }
    const sortBtnWrapper = this._el("div", { className: "sort-btn-wrapper" });
    const sortBtn = this._el("button", {
      className: "sort-btn" + (effectiveSortBy !== "manual" ? " active" : ""),
      textContent: "↑ ↓",
      title: sortLabels[effectiveSortBy]
    });
    sortBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const wasOpen = cs.sortOpen;
      this._columns.forEach((c) => {
        c.sortOpen = false;
      });
      cs.sortOpen = !wasOpen;
      this._render();
    });
    sortBtnWrapper.appendChild(sortBtn);
    sortBtnWrapper.appendChild(sortDropdown);
    return sortBtnWrapper;
  }
  _buildColumnTagChips(col, cs, colIdx) {
    if (col.show_tags === false) return null;
    const allTags = /* @__PURE__ */ new Set();
    const baseTasks = this._preFilteredTasks(colIdx);
    for (const t of baseTasks) {
      for (const tag of t.tags || []) allTags.add(tag);
    }
    for (const label of col.filters?.labels || []) allTags.delete(label);
    if (allTags.size === 0) return null;
    const chipChildren = [];
    for (const tag of [...allTags].sort()) {
      chipChildren.push(this._buildColumnTagChip(tag, cs, colIdx));
    }
    return this._el("div", { className: "tag-chips" }, chipChildren);
  }
  _buildColumnTagChip(tag, cs, colIdx) {
    const isActive = cs.tagFilters.has(tag);
    const chip = this._el("button", {
      className: "tag-chip" + (isActive ? " active" : ""),
      textContent: "#" + tag,
      "data-tag": tag
    });
    chip.addEventListener("click", () => {
      this._animateFilterChange(colIdx, () => {
        if (cs.tagFilters.has(tag)) cs.tagFilters.delete(tag);
        else cs.tagFilters.add(tag);
      });
      setTimeout(() => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            this.shadowRoot.querySelectorAll(`.tag-chip[data-tag="${CSS.escape(tag)}"]`).forEach((c) => {
              c.classList.add("chip-anim");
              c.addEventListener("animationend", () => c.classList.remove("chip-anim"), { once: true });
            });
          });
        });
      }, 0);
    });
    return chip;
  }
  _buildColumnPersonChips(col, cs, colIdx) {
    if (col.show_assigned_person === false) return null;
    const assignedPersons = /* @__PURE__ */ new Set();
    const baseTasks = this._preFilteredTasks(colIdx);
    for (const t of baseTasks) {
      for (const p of _assignees(t)) assignedPersons.add(p);
    }
    for (const eid of this._presetAssignees(col)) assignedPersons.delete(eid);
    if (assignedPersons.size === 0) return null;
    const chipChildren = [];
    for (const eid of [...assignedPersons].sort()) {
      chipChildren.push(this._buildColumnPersonChip(eid, cs, colIdx));
    }
    return this._el("div", { className: "person-chips" }, chipChildren);
  }
  _buildColumnPersonChip(eid, cs, colIdx) {
    const isActive = cs.personFilters.has(eid);
    let name = eid;
    if (this._hass && this._hass.states && this._hass.states[eid]) {
      name = this._hass.states[eid].attributes?.friendly_name || eid;
    }
    const mode = this._personMode(colIdx, "filter");
    const withAvatar = mode === "picture" || mode === "both";
    const avatarOnly = mode === "picture";
    const chip = this._el("button", {
      className: "person-chip" + (isActive ? " active" : "") + (withAvatar ? " with-avatar" : "") + (avatarOnly ? " avatar-only" : ""),
      "data-eid": eid,
      title: name
    });
    if (avatarOnly) {
      chip.appendChild(this._buildPersonAvatar(eid, name));
    } else if (withAvatar) {
      chip.append(this._buildPersonAvatar(eid, name), this._el("span", { textContent: name }));
    } else {
      chip.textContent = "👤 " + name;
    }
    chip.addEventListener("click", () => {
      this._animateFilterChange(colIdx, () => {
        if (cs.personFilters.has(eid)) cs.personFilters.delete(eid);
        else cs.personFilters.add(eid);
      });
      setTimeout(() => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            this.shadowRoot.querySelectorAll(`.person-chip[data-eid="${CSS.escape(eid)}"]`).forEach((c) => {
              c.classList.add("chip-anim");
              c.addEventListener("animationend", () => c.classList.remove("chip-anim"), { once: true });
            });
          });
        });
      }, 0);
    });
    return chip;
  }
  _buildColumnFilterRow(hideFilters, sortBtnWrapper, sortInTagRow, sortInPersonRow, colIdx, showDoneDelete = false) {
    const col = this._config.columns[colIdx];
    const autoDelete = col.auto_delete_completed === true;
    const dueSoonEnabled = col.show_due_soon_filter === true;
    const overdueEnabled = col.show_overdue_filter === true;
    const children = [];
    if (hideFilters) {
      if (sortBtnWrapper && !sortInTagRow && !sortInPersonRow) {
        children.push(this._el("div", { className: "filter-spacer" }));
        children.push(sortBtnWrapper);
      }
      if (showDoneDelete) {
        if (children.length === 0) children.push(this._el("div", { className: "filter-spacer" }));
        children.push(this._buildDoneDeleteButton(colIdx));
      }
    } else {
      if (autoDelete) {
        children.push(this._buildFilterBtn(this._t("filter_all"), "all", colIdx));
      } else {
        children.push(
          this._buildFilterBtn(this._t("filter_all"), "all", colIdx),
          this._buildFilterBtn(this._t("filter_open"), "open", colIdx),
          this._buildFilterBtn(this._t("filter_done"), "done", colIdx)
        );
      }
      if (dueSoonEnabled) {
        children.push(this._buildFilterBtn(this._t("filter_due_soon"), "due_soon", colIdx));
      }
      if (overdueEnabled) {
        children.push(this._buildFilterBtn(this._t("filter_overdue"), "overdue", colIdx));
      }
      children.push(this._el("div", { className: "filter-spacer" }));
      if (sortBtnWrapper) children.push(sortBtnWrapper);
      if (showDoneDelete) children.push(this._buildDoneDeleteButton(colIdx));
    }
    return children.length > 0 ? this._el("div", { className: "filters" }, children) : null;
  }
  // Tasks whose title contains the query, prefix matches first. Deliberately
  // ignores the All/Open/Done filter and the tag/person chips: the point of
  // the search is to find a task you already have, wherever it sits.
  _searchMatches(query, colIdx) {
    const cs = this._columns[colIdx];
    const q = query.toLowerCase();
    return (cs.tasks || []).filter((t) => t.title && t.title.toLowerCase().includes(q)).sort((a, b) => {
      const aStarts = a.title.toLowerCase().startsWith(q) ? 0 : 1;
      const bStarts = b.title.toLowerCase().startsWith(q) ? 0 : 1;
      if (aStarts !== bStarts) return aStarts - bStarts;
      return a.title.localeCompare(b.title);
    });
  }
  // While searching, replaces the normal section-grouped view with a flat
  // list of matches (open + completed, across all sections) so section
  // headers don't eat the whole screen on mobile.
  _buildTaskSearchResults(query, colIdx) {
    const matches = this._searchMatches(query, colIdx);
    const children = matches.length === 0 ? [this._el("div", { className: "empty-state", textContent: this._t("empty") })] : matches.map((task) => this._buildTask(task, colIdx));
    return this._el("div", { className: "task-list", "data-col-idx": String(colIdx) }, children);
  }
  _buildColumnTaskList(filteredTasks, colIdx) {
    const cs = this._columns[colIdx];
    const col = this._config.columns[colIdx];
    const activeQuery = this._activeSearchQuery(colIdx);
    if (activeQuery) {
      return this._buildTaskSearchResults(activeQuery, colIdx);
    }
    const sections = (cs.sections || []).slice().sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    const doneFilterFlat = cs.filter === "done" && (sections.length === 0 || col.hide_empty_sections === true);
    const taskListChildren = [];
    if (filteredTasks.length === 0) {
      taskListChildren.push(
        this._el("div", { className: "empty-state", textContent: this._t("empty") })
      );
    } else if (doneFilterFlat) {
      for (const task of filteredTasks) taskListChildren.push(this._buildTask(task, colIdx));
    } else if (sections.length === 0) {
      const openTasks = filteredTasks.filter((t) => !t.completed);
      const doneTasks = filteredTasks.filter((t) => t.completed);
      for (const task of openTasks) taskListChildren.push(this._buildTask(task, colIdx));
      if (doneTasks.length > 0) {
        const collapsed = this._isSectionCollapsed(colIdx, "__done__");
        taskListChildren.push(this._buildDoneHeader(colIdx, { collapsed, count: doneTasks.length, tasks: doneTasks }));
        taskListChildren.push(this._buildSectionBody("__done__", doneTasks, colIdx, collapsed));
      }
    } else {
      const knownIds = new Set(sections.map((s) => s.id));
      const openTasks = filteredTasks.filter((t) => !t.completed);
      const doneTasks = filteredTasks.filter((t) => t.completed);
      const unsorted = openTasks.filter((t) => !t.section_id || !knownIds.has(t.section_id));
      const bySection = new Map(sections.map((s) => [s.id, []]));
      for (const t of openTasks) {
        if (t.section_id && knownIds.has(t.section_id)) bySection.get(t.section_id).push(t);
      }
      for (const t of unsorted) taskListChildren.push(this._buildTask(t, colIdx));
      for (const section of sections) {
        const tasksIn = bySection.get(section.id) || [];
        if (col.hide_empty_sections === true && tasksIn.length === 0) continue;
        const collapsed = this._isSectionCollapsed(colIdx, section.id);
        taskListChildren.push(this._buildSectionHeader(section, colIdx, { collapsed, count: tasksIn.length }));
        taskListChildren.push(this._buildSectionBody(section.id, tasksIn, colIdx, collapsed));
      }
      if (doneTasks.length > 0) {
        const collapsed = this._isSectionCollapsed(colIdx, "__done__");
        taskListChildren.push(this._buildDoneHeader(colIdx, { collapsed, count: doneTasks.length, tasks: doneTasks }));
        taskListChildren.push(this._buildSectionBody("__done__", doneTasks, colIdx, collapsed));
      }
    }
    const taskList = this._el("div", {
      className: "task-list",
      "data-col-idx": String(colIdx)
    }, taskListChildren);
    taskList.addEventListener("dragover", (e) => {
      e.preventDefault();
      if (!this._draggedTaskId) return;
      const tgtColIdx = parseInt(taskList.dataset.colIdx);
      if (tgtColIdx !== this._draggedColIdx) {
        const draggedEl = this._taskDragElement();
        if (draggedEl && draggedEl.parentNode !== taskList) {
          if (draggedEl.parentElement) draggedEl.parentElement.removeChild(draggedEl);
          taskList.appendChild(draggedEl);
        }
        taskList.closest(".card-column")?.classList.add("drag-target");
      }
    });
    taskList.addEventListener("drop", (e) => {
      e.preventDefault();
      this._finishDrag();
    });
    return taskList;
  }
  // ── Tile / Kachel view ─────────────────────────────────────────────────────
  _buildColumnTileGrid(filteredTasks, colIdx) {
    const openTasks = filteredTasks.filter((t) => !t.completed);
    const doneTasks = filteredTasks.filter((t) => t.completed);
    const ordered = [...openTasks, ...doneTasks];
    const tileEls = ordered.map((task) => this._buildTaskTile(task, colIdx));
    if (tileEls.length === 0) {
      const empty = this._el("div", { className: "empty-state", textContent: this._t("empty") });
      return this._el("div", { className: "tile-grid-wrap", "data-col-idx": String(colIdx) }, [empty]);
    }
    const grid = this._el("div", { className: "tile-grid-inner" }, tileEls);
    return this._el("div", { className: "tile-grid-wrap", "data-col-idx": String(colIdx) }, [grid]);
  }
  _buildFilterBtn(label, value, colIdx) {
    const cs = this._columns[colIdx];
    const btn = this._el("button", {
      className: `filter-btn${cs.filter === value ? " active" : ""}`,
      textContent: label
    });
    btn.addEventListener("click", () => {
      this._animateFilterChange(colIdx, () => {
        cs.filter = value;
      });
    });
    return btn;
  }
  _isSectionCollapsed(colIdx, sectionId) {
    try {
      const key = `home_tasks_card:section_collapse:${this._columnStorageKey(colIdx)}:${sectionId}`;
      return window.localStorage.getItem(key) === "1";
    } catch (e) {
      return false;
    }
  }
  _setSectionCollapsed(colIdx, sectionId, collapsed) {
    try {
      const key = `home_tasks_card:section_collapse:${this._columnStorageKey(colIdx)}:${sectionId}`;
      if (collapsed) window.localStorage.setItem(key, "1");
      else window.localStorage.removeItem(key);
    } catch (e) {
    }
  }
  _toggleSectionCollapsed(colIdx, sectionId) {
    const currentlyCollapsed = this._isSectionCollapsed(colIdx, sectionId);
    if (currentlyCollapsed) {
      this._setSectionCollapsed(colIdx, sectionId, false);
      this._expandingSection = sectionId;
      this._render();
      this._expandingSection = null;
      this._animateSectionExpand(colIdx, sectionId);
    } else {
      const header = this._findSectionHeader(colIdx, sectionId);
      if (header) header.classList.add("collapsed");
      this._animateSectionCollapse(colIdx, sectionId, () => {
        this._setSectionCollapsed(colIdx, sectionId, true);
        this._render();
      });
    }
  }
  _buildSectionBody(sectionId, tasks, colIdx, collapsed) {
    let cls = "section-body";
    if (collapsed) cls += " collapsed";
    if (!collapsed && this._expandingSection === sectionId) cls += " expanding";
    const body = this._el("div", { className: cls });
    body.dataset.sectionId = sectionId;
    for (const t of tasks) body.appendChild(this._buildTask(t, colIdx));
    return body;
  }
  _findSectionHeader(colIdx, sectionId) {
    return this.shadowRoot.querySelector(
      `.task-list[data-col-idx="${CSS.escape(String(colIdx))}"] .section-header[data-section-id="${CSS.escape(String(sectionId))}"]`
    );
  }
  _findSectionBody(colIdx, sectionId) {
    return this.shadowRoot.querySelector(
      `.task-list[data-col-idx="${CSS.escape(String(colIdx))}"] .section-body[data-section-id="${CSS.escape(String(sectionId))}"]`
    );
  }
  _animateSectionCollapse(colIdx, sectionId, done) {
    const body = this._findSectionBody(colIdx, sectionId);
    if (!body) {
      done();
      return;
    }
    if (document.hidden) {
      done();
      return;
    }
    const h = body.scrollHeight;
    body.style.maxHeight = h + "px";
    body.style.opacity = "1";
    body.style.overflow = "hidden";
    void body.offsetHeight;
    let finished = false;
    const finish = (e) => {
      if (e && e.propertyName !== "max-height") return;
      if (finished) return;
      finished = true;
      body.removeEventListener("transitionend", finish);
      body.style.transition = "";
      body.style.maxHeight = "";
      body.style.opacity = "";
      body.style.overflow = "";
      done();
    };
    body.addEventListener("transitionend", finish);
    setTimeout(() => finish(), 320);
    requestAnimationFrame(() => {
      if (finished) return;
      body.style.transition = "max-height 0.22s ease, opacity 0.18s ease";
      body.style.maxHeight = "0";
      body.style.opacity = "0";
    });
  }
  _animateSectionExpand(colIdx, sectionId) {
    let cleared = false;
    const clear = (e) => {
      if (e && e.propertyName !== "max-height") return;
      if (cleared) return;
      cleared = true;
      const body = this._findSectionBody(colIdx, sectionId);
      if (!body) return;
      body.removeEventListener("transitionend", clear);
      body.classList.remove("expanding");
      body.style.transition = "";
      body.style.maxHeight = "";
      body.style.opacity = "";
      body.style.overflow = "";
    };
    setTimeout(() => clear(), 360);
    if (document.hidden) {
      clear();
      return;
    }
    requestAnimationFrame(() => {
      if (cleared) return;
      const body = this._findSectionBody(colIdx, sectionId);
      if (!body) return;
      const targetH = body.scrollHeight;
      body.classList.remove("expanding");
      body.style.maxHeight = "0";
      body.style.opacity = "0";
      body.style.overflow = "hidden";
      void body.offsetHeight;
      body.addEventListener("transitionend", clear);
      requestAnimationFrame(() => {
        if (cleared) return;
        body.style.transition = "max-height 0.22s ease, opacity 0.22s ease";
        body.style.maxHeight = targetH + "px";
        body.style.opacity = "1";
      });
    });
  }
  _buildSectionHeader(section, colIdx, opts = {}) {
    const { collapsed = false, count = 0, isDone = false, deletableCount = 0 } = opts;
    let className = "section-header";
    if (collapsed) className += " collapsed";
    if (isDone) className += " done-header";
    const header = this._el("div", { className });
    header.dataset.sectionId = section.id;
    if (section.icon) {
      const icon = document.createElement("ha-icon");
      icon.setAttribute("icon", section.icon);
      header.appendChild(icon);
    }
    const name = this._el("span", { className: "section-name", textContent: section.name });
    header.appendChild(name);
    if (count > 0) {
      header.appendChild(this._el("span", { className: "sub-badge", textContent: String(count) }));
    }
    if (isDone && deletableCount > 0) {
      header.appendChild(this._buildDoneDeleteButton(colIdx));
    }
    const caret = document.createElement("ha-icon");
    caret.setAttribute("icon", "mdi:chevron-down");
    caret.className = "section-caret";
    header.appendChild(caret);
    header.addEventListener("click", (e) => {
      e.stopPropagation();
      this._toggleSectionCollapsed(colIdx, section.id);
    });
    this._attachDragToSectionHeader(header, section.id, colIdx, opts.isDone === true);
    return header;
  }
  _attachDragToSectionHeader(headerEl, sectionId, colIdx, isDoneHeader) {
    const onEnter = () => {
      if (!this._draggedTaskId) return;
      headerEl.classList.add("drop-target");
      if (!isDoneHeader && this._isSectionCollapsed(colIdx, sectionId)) {
        if (this._springLoadTimer) clearTimeout(this._springLoadTimer);
        this._springLoadOriginallyCollapsed = sectionId;
        this._springLoadTimer = setTimeout(() => {
          this._setSectionCollapsed(colIdx, sectionId, false);
          this._render();
        }, 600);
      }
    };
    const onLeave = () => {
      headerEl.classList.remove("drop-target");
      if (this._springLoadTimer) {
        clearTimeout(this._springLoadTimer);
        this._springLoadTimer = null;
      }
    };
    const onOver = (e) => {
      if (!this._draggedTaskId) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = isDoneHeader ? "none" : "move";
      headerEl.classList.add("drop-target");
      if (isDoneHeader) return;
      const draggedEl = this.shadowRoot.querySelector(`.task[data-task-id="${CSS.escape(String(this._draggedTaskId))}"]`);
      if (!draggedEl) return;
      const body = headerEl.nextElementSibling;
      const target = body && body.classList.contains("section-body") ? body : null;
      if (target && draggedEl.parentNode === target && draggedEl === target.firstChild) return;
      if (target) {
        const list = headerEl.closest(".task-list");
        const siblings = [...list.querySelectorAll(".task:not(.dragging), .section-header, .section-body")];
        const before = new Map(siblings.map((el) => [el, el.getBoundingClientRect().top]));
        target.insertBefore(draggedEl, target.firstChild);
        siblings.forEach((el) => {
          const dy = (before.get(el) ?? el.getBoundingClientRect().top) - el.getBoundingClientRect().top;
          if (Math.abs(dy) < 1) return;
          el.style.transition = "none";
          el.style.transform = `translateY(${dy}px)`;
          requestAnimationFrame(() => {
            el.style.transition = "transform 0.18s ease";
            el.style.transform = "";
            el.addEventListener("transitionend", () => {
              el.style.transition = "";
              el.style.transform = "";
            }, { once: true });
          });
        });
      }
    };
    headerEl.addEventListener("dragenter", onEnter);
    headerEl.addEventListener("dragleave", onLeave);
    headerEl.addEventListener("dragover", onOver);
    headerEl.addEventListener("drop", (e) => {
      e.preventDefault();
      headerEl.classList.remove("drop-target");
      this._finishDrag();
    });
  }
  _buildDoneHeader(colIdx, opts = {}) {
    const tasks = opts.tasks || [];
    const deletableCount = tasks.filter((t) => !this._isRecurringTask(t)).length;
    return this._buildSectionHeader(
      { id: "__done__", name: this._t("done_section_header"), icon: "mdi:check-circle-outline" },
      colIdx,
      { ...opts, isDone: true, deletableCount }
    );
  }
  _isRecurringTask(task) {
    return !!(task && task.recurrence_enabled && task.recurrence_unit);
  }
  _buildDoneDeleteButton(colIdx) {
    const btn = this._el("button", {
      className: "done-delete-btn",
      type: "button",
      title: this._t("delete_completed"),
      "aria-label": this._t("delete_completed")
    });
    const icon = document.createElement("ha-icon");
    icon.setAttribute("icon", "mdi:delete-outline");
    btn.appendChild(icon);
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      this._deleteCompletedTasks(colIdx);
    });
    return btn;
  }
  // Deletes the non-recurring tasks currently visible under the Done header.
  // Completed recurring tasks stay: they are only waiting to reopen. A
  // confirmation names the count and calls out recurring tasks that remain.
  async _deleteCompletedTasks(colIdx) {
    const pending = this._deletingCompleted || (this._deletingCompleted = /* @__PURE__ */ new Set());
    if (pending.has(colIdx)) return;
    const doneTasks = this._filteredTasks(colIdx).filter((t) => t.completed);
    const deletable = doneTasks.filter((t) => !this._isRecurringTask(t));
    if (deletable.length === 0) return;
    const hasRecurring = doneTasks.length > deletable.length;
    pending.add(colIdx);
    let ok = false;
    try {
      ok = await this._confirmDialog(
        this._t(
          hasRecurring ? "confirm_delete_completed_recurring" : "confirm_delete_completed",
          String(deletable.length)
        ),
        this._t("delete_completed_ok")
      );
      if (!ok) return;
    } finally {
      if (!ok) pending.delete(colIdx);
    }
    try {
      const cs = this._columns[colIdx];
      const ids = deletable.map((t) => String(t.id));
      const idSet = new Set(ids);
      const before = this._captureListFlip(colIdx);
      for (const id of ids) before.delete(id);
      cs.tasks = cs.tasks.filter((t) => !idSet.has(String(t.id)));
      for (const id of ids) {
        const stateKey = this._taskStateKey(id, colIdx);
        this._expandedTasks.delete(stateKey);
        if (this._editingTaskId === stateKey) this._editingTaskId = null;
        this._taskGoneLocally(id, colIdx);
      }
      this._render();
      this._applyFlip(before, colIdx, 0.22);
      let failed = false;
      if (this._isExternalCol(colIdx)) {
        for (const id of ids) {
          try {
            await this._deleteTaskCmd(colIdx, id, { rethrow: true });
          } catch (err) {
            failed = true;
          }
        }
      } else {
        try {
          await this._callWs("home_tasks/delete_completed_tasks", {
            list_id: this._colListId(colIdx),
            task_ids: ids
          }, { rethrow: true });
        } catch (err) {
          if (!this._isWsTimeout(err)) failed = true;
        }
      }
      this._afterDeleteSent();
      if (failed) this._showError(this._t("delete_completed_failed"));
      await this._loadAllTasks();
    } finally {
      pending.delete(colIdx);
    }
  }
  _buildTask(task, colIdx) {
    const cs = this._columns[colIdx];
    const col = this._config.columns[colIdx];
    const isExpanded = this._expandedTasks.has(task.id);
    const isEditing = this._editingTaskId === task.id;
    let className = "task";
    if (task.completed) className += " completed";
    if (isExpanded) className += " is-expanded";
    const taskEl = this._el("div", { className, draggable: !isEditing && !isExpanded });
    taskEl.dataset.taskId = task.id;
    const checkboxEl = this._buildTaskCheckbox(task, colIdx);
    const contentChildren = this._buildTaskContentChildren(task, colIdx, isEditing);
    const metaBadges = this._buildTaskMetaBadges(task, col, cs, colIdx);
    if (metaBadges.length > 0) {
      contentChildren.push(this._el("div", { className: "task-meta" }, metaBadges));
    }
    const contentEl = this._el("div", { className: "task-content" }, contentChildren);
    const expandBtn = this._buildTaskExpandButton(isExpanded);
    const mainRowChildren = [checkboxEl, contentEl];
    if (task.image_url && !isEditing && col.show_images === true) {
      const _full = task.image_url;
      const _small = this._thumbUrl(_full);
      const thumb = this._el("img", {
        className: "task-thumb",
        src: _small,
        alt: "",
        title: task.title
      });
      if (_small !== _full) thumb.addEventListener("error", () => {
        thumb.src = _full;
      }, { once: true });
      thumb.addEventListener("click", (e) => {
        e.stopPropagation();
        if (isExpanded) this._expandedTasks.delete(task.id);
        else this._expandedTasks.add(task.id);
        this._render();
      });
      mainRowChildren.push(thumb);
    }
    mainRowChildren.push(expandBtn);
    const mainRow = this._el("div", { className: "task-main" }, mainRowChildren);
    this._attachTaskExpandClickHandler(mainRow, task, taskEl, colIdx);
    taskEl.appendChild(mainRow);
    if (isExpanded) {
      const detailsEl = this._buildTaskDetails(task, colIdx);
      taskEl.appendChild(detailsEl);
      this._animateExpandedDetails(detailsEl, task);
    }
    this._attachDragToTask(taskEl, task.id, colIdx);
    this._attachTaskAppearanceAnimations(task, colIdx);
    return taskEl;
  }
  _buildTaskCheckbox(task, colIdx) {
    const checkbox = this._el("input", { type: "checkbox", checked: task.completed });
    checkbox.addEventListener("click", (e) => {
      if (Date.now() < (this._suppressRowTapUntil || 0)) e.preventDefault();
    });
    checkbox.addEventListener("change", () => this._toggleTask(task.id, task.completed, colIdx));
    const checkmark = this._el("span", { className: "checkmark" });
    return this._el("label", { className: "checkbox-container" }, [checkbox, checkmark]);
  }
  _attachTaskAppearanceAnimations(task, colIdx) {
    if (this._justAppearedTaskIds && this._justAppearedTaskIds.has(String(task.id))) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const el = this.shadowRoot.querySelector(
            `.task-list[data-col-idx="${colIdx}"] .task[data-task-id="${CSS.escape(String(task.id))}"]`
          );
          if (el) {
            el.classList.add("task-anim-enter");
            el.addEventListener("animationend", () => el.classList.remove("task-anim-enter"), { once: true });
          }
        });
      });
    }
    if (this._justAddedTaskId && this._justAddedTaskId === String(task.id)) {
      this._animateTaskEntry(task.id, colIdx);
    }
  }
  // Auto-generation for an external column, waiting for the task the provider
  // just created to reach the card. Polls rather than chaining onto
  // _reloadExternal, which is a fire-and-forget timer. Gives up quietly: an
  // automatic extra is not worth an error popup, and the button in the task
  // details still works.
  async _autoGenerateExternalImage(colIdx, uid) {
    const sourceKey = this._colSourceKey(colIdx);
    for (let attempt = 0; attempt < 12; attempt++) {
      if (!this.isConnected) return;
      if (this._colSourceKey(colIdx) !== sourceKey) return;
      const task = this._columns[colIdx]?.tasks?.find((t) => String(t.id) === uid);
      if (task) {
        if (!task.image_url) await this._generateTaskImage(task, colIdx);
        return;
      }
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  // --- "Plan for…" in a list ---
  async _loadPlans() {
    const r = await this._callWs("home_tasks/get_plans");
    this._plans = r && Array.isArray(r.plans) ? r.plans : [];
  }
  // The plans a column's list belongs to, with the list's id in each.
  _plansForCol(colIdx) {
    const col = this._config.columns[colIdx];
    if (!col) return [];
    const found = [];
    for (const plan of this._plans || []) {
      const src = (plan.sources || []).find(
        (s) => col.entity_id ? s.entity_id === col.entity_id : s.entry_id === col.list_id
      );
      if (src) found.push({ plan, entry_id: src.entry_id });
    }
    return found;
  }
  async _planTaskViaDialog(task, colIdx) {
    await this._loadPlans();
    const targets = this._plansForCol(colIdx);
    if (targets.length === 0) return;
    const planSel = this._el("select", { className: "ht-move-select plan-pick" }, targets.map(
      (t, i) => this._el("option", { value: String(i), textContent: t.plan.name })
    ));
    const daySel = this._el("select", { className: "ht-move-select day-pick" });
    const fillDays = () => {
      const plan = targets[Number(planSel.value) || 0].plan;
      const today = plan.today || this._localDateStr(/* @__PURE__ */ new Date());
      daySel.replaceChildren(...(plan.horizon || []).map(
        (d) => this._el("option", { value: d, textContent: this._planDayLabel(d, today) })
      ));
    };
    planSel.addEventListener("change", fillDays);
    fillDays();
    const choice = await this._modalDialog({
      message: this._t("plan_day_msg", task.title),
      okLabel: this._t("plan_ok"),
      body: targets.length > 1 ? [planSel, daySel] : [daySel],
      resolveOk: () => ({ target: targets[Number(planSel.value) || 0], date: daySel.value })
    });
    if (!choice || !choice.date) return;
    try {
      await this._callWs("home_tasks/plan_task", {
        plan: choice.target.plan.id,
        task_id: String(task.id),
        entry_id: choice.target.entry_id,
        date: choice.date
      }, { rethrow: true });
    } catch (err) {
      if (!this._isWsTimeout(err)) this._showError(err && err.message || String(err));
    }
  }
  static getConfigElement() {
    return document.createElement("home-tasks-card-editor");
  }
  static getStubConfig() {
    return { columns: [{}] };
  }
  // ── TasksCardBase hooks ───────────────────────────────────────────────────
  // The plans this card's lists belong to, for "Plan for…".
  _loadOwnData() {
    return this._loadPlans();
  }
  // During Home Assistant's start: a configured list the backend does not
  // know yet.
  _bootIncomplete() {
    return this._config.columns.some(
      (c) => c.list_id && !this._lists.some((l) => l.id === c.list_id)
    );
  }
  async _afterListsLoaded() {
    const hasAnyList = this._config.columns.some((c) => c.list_id || c.entity_id);
    if (!hasAnyList && this._lists.length > 0) {
      const newCols = [...this._config.columns];
      newCols[0] = { ...newCols[0], list_id: this._lists[0].id };
      this._config = { ...this._config, columns: newCols };
      this._columns[0].filter = newCols[0].default_filter || "all";
    }
    await this._loadAllTasks();
  }
  // On a list that a day plan draws from: put the task on one of its days.
  _extraTaskActions(task, colIdx) {
    if (task.completed || this._plansForCol(colIdx).length === 0) return [];
    const planBtn = this._el("button", {
      className: "move-task-btn plan-for-btn",
      textContent: this._t("plan_for")
    });
    planBtn.addEventListener("click", () => this._planTaskViaDialog(task, colIdx));
    return [planBtn];
  }
};

// src/views/day-plan-card.js
var PLAN_DEFAULT_DAYS = 3;
var HomeTasksDayPlanCard = class extends TasksCardBase {
  setConfig(config) {
    this._setPlanConfig(config || {});
  }
  static getConfigElement() {
    return document.createElement("home-tasks-day-plan-card-editor");
  }
  // What the picker starts a new card with: the first plan there is. With
  // several plans a card has to name one, so it is named from the start.
  static async getStubConfig(hass) {
    const config = { days: PLAN_DEFAULT_DAYS };
    try {
      const result = await hass.callWS({ type: "home_tasks/get_plans" });
      const first = result && Array.isArray(result.plans) && result.plans[0];
      if (first) config.plan = first.id;
    } catch (_) {
    }
    return config;
  }
  // ── Day plan view ──────────────────────────────────────────────────────────
  //
  // The card shows the days of a plan. A plan only refers to tasks, so the
  // card loads the lists the plan draws from - TasksCardBase's lists, made
  // from the plan (_planCols), never drawn as columns. Every row is a task
  // of one of them, and ticking it off, editing it or opening its details
  // runs through TasksCardBase, as in the list card.
  _setPlanConfig(config) {
    const { type: _type, view: _view, plan, days, title: _title, columns: _c, list_id: _l, entity_id: _e, ...template } = config;
    for (const key of ["tap_to_complete", "auto_delete_completed", "view_mode", "list_columns"]) delete template[key];
    const wasPlan = this._planTemplate !== void 0;
    this._planTemplate = template;
    const n = parseInt(days, 10);
    this._planDays = Number.isFinite(n) ? Math.min(7, Math.max(1, n)) : 1;
    if (!wasPlan || (plan || null) !== this._planId) {
      this._plan = null;
      this._planError = null;
      this._planLoaded = false;
      this._planSensorId = null;
    }
    this._planId = plan || null;
    this._config = { ...config };
    if (!wasPlan) {
      this._columns = [];
      this._planCols = [];
    }
    this._applyPlanSources();
    if (this._initialized) this._loadAllTasks();
    else this._render();
    this._ensureCardMod();
  }
  _planSourceKey(col) {
    return col.entity_id ? `ext:${col.entity_id}` : `native:${col.list_id}`;
  }
  // The plan's lists as columns (never drawn). A list keeps the tasks it
  // has loaded when the plan is read again.
  _applyPlanSources() {
    const sources = this._plan && this._plan.sources || [];
    const kept = new Map(
      (this._sourceCols() || []).map((c, i) => [this._planSourceKey(c), this._columns[i]])
    );
    const columns = sources.map((s) => ({
      ...this._planTemplate,
      ...s.kind === "external" ? { entity_id: s.entity_id } : { list_id: s.entry_id }
    }));
    this._planCols = columns;
    this._columns = columns.map((c) => kept.get(this._planSourceKey(c)) || this._defaultColState());
    this._planColByEntry = new Map(sources.map((s, i) => [s.entry_id, i]));
  }
  // What tells a day plan card to look again: the plan's sensor (it changes
  // when the plan reads differently, and only then), and for a linked list
  // its todo entity. Without the sensor - its entity disabled - the sensors
  // of the native lists stand in.
  _watchPlan(prev, hass) {
    const changed = (id) => !!id && prev.states?.[id] !== hass.states?.[id];
    const planSensor = this._planSensorId;
    const sensorThere = !!(planSensor && hass.states?.[planSensor]);
    let reload = changed(planSensor);
    this._sourceCols().forEach((col, i) => {
      const cs = this._columns[i];
      if (!cs) return;
      let watch = null;
      if (col.entity_id) watch = col.entity_id;
      else if (!sensorThere) watch = (this._lists || []).find((l) => l.id === col.list_id)?.sensor_entity_id;
      if (changed(watch)) {
        cs.stale = true;
        reload = true;
      }
    });
    if (!reload) return;
    this._bgUpdates = (this._bgUpdates || 0) + 1;
    this._loadAllTasks(true).finally(() => {
      this._bgUpdates = Math.max(0, (this._bgUpdates || 0) - 1);
    });
  }
  // Doubt the card's copy of a list (of every linked list when none is
  // named): the next load asks for it again.
  _planDoubt(colIdx) {
    this._columns.forEach((cs, i) => {
      if (colIdx === void 0 ? !!this._sourceCol(i)?.entity_id : i === colIdx) cs.stale = true;
    });
  }
  // The poll of a day plan: a provider can change what Home Assistant's own
  // todo entity does not carry (labels, a priority). Asked only for linked
  // lists that have a row on the days shown.
  _planDoubtShown() {
    const shown = /* @__PURE__ */ new Set();
    for (const day of this._plan && this._plan.days || []) {
      for (const row of day.items || []) shown.add(row.entry_id);
    }
    (this._plan && this._plan.sources || []).forEach((src, i) => {
      if (src.kind === "external" && shown.has(src.entry_id) && this._columns[i]) this._columns[i].stale = true;
    });
  }
  async _loadPlan() {
    const msg = { days: this._planDays };
    if (this._planId) msg.plan = this._planId;
    let result = null;
    let refused = null;
    try {
      result = await this._callWs("home_tasks/get_plan", msg, { rethrow: true });
    } catch (err) {
      if (this._isWsTimeout(err)) return;
      refused = err && err.message || String(err);
    }
    if (result && Array.isArray(result.days)) {
      const json = JSON.stringify(result);
      if (!this._plan || json !== this._planJson) {
        this._plan = result;
        this._planJson = json;
      }
      this._planError = null;
      if (result.sensor_entity_id) this._planSensorId = result.sensor_entity_id;
    } else {
      this._plan = null;
      this._planJson = null;
      this._planError = refused;
      if (refused) this._scheduleListsRetry();
    }
    this._planLoaded = true;
    this._applyPlanSources();
  }
  // A change to the plan itself. A refusal is a rule of the plan and is
  // shown as the backend words it; the plan is read again either way.
  async _planWrite(type, data) {
    const msg = { ...data };
    const planId = this._plan && this._plan.id || this._planId;
    if (planId) msg.plan = planId;
    try {
      await this._callWs(type, msg, { rethrow: true });
    } catch (err) {
      if (!this._isWsTimeout(err)) this._showError(err && err.message || String(err));
      this._planJson = null;
    }
    await this._loadPlan();
    this._render();
  }
  _buildPlanView() {
    const children = [];
    if (this._config.title) {
      children.push(this._el("h1", { className: "card-global-title", textContent: this._config.title }));
    }
    const plan = this._plan;
    if (!plan) {
      if (this._planLoaded) {
        const lines = [this._el("div", { textContent: this._t("plan_none") })];
        if (this._planError) {
          lines.push(this._el("div", { className: "plan-missing-detail", textContent: this._planError }));
        }
        if (this._hass?.user?.is_admin === true) {
          const link = this._el("a", {
            className: "new-entry-link",
            href: NEW_ENTRY_PATH,
            textContent: `+ ${this._t("new_entry_link")}`
          });
          link.addEventListener("click", (e) => {
            if (e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
            e.preventDefault();
            history.pushState(null, "", NEW_ENTRY_PATH);
            window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
          });
          lines.push(link);
        }
        children.push(this._el("div", { className: "plan-missing" }, lines));
      }
      return this._el("div", { className: "plan-view" }, children);
    }
    const days = plan.days || [];
    children.push(this._el(
      "div",
      { className: "plan-days" + (days.length === 1 ? " single" : "") },
      days.map((day, i) => this._buildPlanDay(day, i === 0))
    ));
    const compact = this._planTemplate.compact === true ? " compact" : "";
    return this._el("div", { className: "plan-view" + compact }, children);
  }
  _buildPlanDay(day, isCurrent) {
    const plan = this._plan;
    const rows = day.items || [];
    const work = rows.filter((r) => !r.preview || r.completed);
    const done = work.filter((r) => r.completed).length;
    const opts = this._planTemplate || {};
    const headLine = [
      this._el("span", { className: "plan-day-name", textContent: this._planDayName(day.date, plan.today) })
    ];
    if (opts.show_date !== false) {
      headLine.push(this._el("span", { className: "plan-day-date", textContent: this._planShortDate(day.date) }));
    }
    if (!isCurrent) {
      headLine.push(this._el("span", { className: "plan-count", textContent: String(rows.length) }));
    } else if (opts.show_progress !== false) {
      const fill = this._el("div", { className: "plan-bar-fill" });
      fill.style.width = work.length ? `${Math.round(done / work.length * 100)}%` : "0%";
      headLine.push(this._el("div", { className: "plan-progress" }, [
        this._el("span", { className: "plan-progress-text", textContent: this._t("progress", done, work.length) }),
        this._el("div", { className: "plan-bar" }, [fill])
      ]));
    }
    const head = [this._el("div", { className: "plan-head-line" }, headLine)];
    if (opts.show_focus !== false) head.push(this._buildPlanNote(day));
    const showList = (plan.sources || []).length > 1;
    const list = this._el("div", { className: "task-list plan-day-list", "data-plan-date": day.date }, [
      ...rows.map((row, i) => this._buildPlanRow(row, i + 1, showList, day)),
      // Hidden by CSS as soon as the day holds a row - also one dragged in.
      this._el("div", { className: "plan-empty", textContent: this._t("plan_empty") })
    ]);
    list.addEventListener("dragover", (e) => {
      e.preventDefault();
      if (!this._draggedTaskId || e.target.closest && e.target.closest(".task")) return;
      this._planDropInto(list);
    });
    list.addEventListener("drop", (e) => {
      e.preventDefault();
      this._finishDrag();
    });
    const children = [this._el("div", { className: "plan-day-head" }, head), list];
    const offer = day.carry_over;
    if (offer && (offer.items || []).length) children.push(this._buildPlanCarryOver(day, offer));
    children.push(this._buildPlanAdd(day));
    return this._el("div", { className: "plan-day" + (isCurrent ? " plan-current" : "") }, children);
  }
  _planDropInto(list) {
    const el = this._taskDragElement();
    if (el && el.parentNode !== list) list.insertBefore(el, list.querySelector(".plan-empty"));
  }
  // The day's focus: a line of text, edited in place.
  _buildPlanNote(day) {
    if (this._planNoteEditing === day.date) {
      const input = this._el("input", {
        type: "text",
        className: "plan-note-input",
        value: day.note || "",
        maxlength: "255",
        placeholder: this._t("plan_note_placeholder")
      });
      let finished = false;
      const finish = (save) => {
        if (finished) return;
        finished = true;
        this._planNoteEditing = null;
        const value = input.value.trim();
        if (save && value !== (day.note || "")) {
          this._planWrite("home_tasks/set_plan_day", { date: day.date, note: value || null });
        } else {
          this._render();
        }
      };
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          finish(true);
        } else if (e.key === "Escape") finish(false);
      });
      input.addEventListener("blur", () => finish(true));
      setTimeout(() => {
        if (input.isConnected) input.focus();
      }, 0);
      return input;
    }
    const note = this._el("div", {
      className: "plan-note" + (day.note ? "" : " empty"),
      textContent: day.note || this._t("plan_note_placeholder")
    });
    note.addEventListener("click", () => {
      this._planNoteEditing = day.date;
      this._render();
    });
    return note;
  }
  _buildPlanCarryOver(day, offer) {
    const btn = this._el("button", {
      className: "plan-carry",
      textContent: this._t("plan_carry_over", this._planShortDate(offer.date), offer.items.length)
    });
    btn.addEventListener("click", () => this._planWrite("home_tasks/set_plan_day", {
      date: day.date,
      items: offer.items.map((r) => ({ task_id: r.task_id, entry_id: r.entry_id }))
    }));
    return btn;
  }
  // One row of a day: a task of one of the plan's lists, with its place in
  // the day's order where a list has the checkbox.
  _buildPlanRow(row, number, showList, day) {
    this._planBuildDay = day.date;
    try {
      return this._buildPlanRowOfDay(row, number, showList, day);
    } finally {
      this._planBuildDay = null;
    }
  }
  _buildPlanRowOfDay(row, number, showList, day) {
    const colIdx = this._planColByEntry ? this._planColByEntry.get(row.entry_id) : void 0;
    const cs = colIdx !== void 0 ? this._columns[colIdx] : null;
    const task = cs ? (cs.tasks || []).find((t) => String(t.id) === String(row.task_id)) : null;
    const listBadge = showList ? this._el("span", { className: "plan-list-badge", textContent: row.list_name }) : null;
    const done = !!row.completed;
    let className = `task plan-row plan-kind-${row.kind}`;
    if (done) className += " completed";
    if (row.preview) className += " preview";
    if (!task) {
      const meta2 = listBadge ? [this._el("div", { className: "task-meta" }, [listBadge])] : [];
      return this._el("div", { className }, [
        this._el("div", { className: "task-main" }, [
          this._el("span", {
            className: "plan-num" + (done ? " done" : "") + (row.preview ? " preview" : ""),
            textContent: done ? "✓" : row.preview ? "↻" : String(number)
          }),
          this._el("div", { className: "task-content" }, [
            this._el("span", { className: "task-title", textContent: row.title }),
            ...meta2
          ])
        ])
      ]);
    }
    const col = this._sourceCol(colIdx);
    const stateKey = this._taskStateKey(task.id, colIdx);
    const isExpanded = this._expandedTasks.has(stateKey);
    const isEditing = this._editingTaskId === stateKey;
    if (isExpanded) className += " is-expanded";
    const taskEl = this._el("div", { className, draggable: !done && !isEditing && !isExpanded });
    taskEl.dataset.taskId = task.id;
    taskEl.dataset.planEntry = row.entry_id;
    taskEl.dataset.planFrom = day.date;
    for (const type of ["pointerdown", "click", "dblclick", "focus", "input", "change", "keydown"]) {
      taskEl.addEventListener(type, () => {
        this._planEventDay = day.date;
      }, true);
    }
    const contentChildren = this._buildTaskContentChildren(task, colIdx, isEditing);
    const meta = this._buildTaskMetaBadges(task, col, cs, colIdx);
    if (listBadge) meta.unshift(listBadge);
    if (meta.length > 0) contentChildren.push(this._el("div", { className: "task-meta" }, meta));
    const mainRow = this._el("div", { className: "task-main" }, [
      this._buildPlanNumber(row, task, colIdx, number),
      this._el("div", { className: "task-content" }, contentChildren),
      this._buildTaskExpandButton(isExpanded)
    ]);
    this._attachTaskExpandClickHandler(mainRow, task, taskEl, colIdx);
    taskEl.appendChild(mainRow);
    if (isExpanded) {
      const actions = this._buildPlanActions(task, day, row);
      if (actions.length > 0) taskEl.appendChild(this._el("div", { className: "plan-actions" }, actions));
      const detailsEl = this._buildTaskDetails(task, colIdx);
      taskEl.appendChild(detailsEl);
      this._animateExpandedDetails(detailsEl, task, colIdx);
    }
    if (!done) this._attachDragToTask(taskEl, task.id, colIdx);
    return taskEl;
  }
  _buildPlanNumber(row, task, colIdx, number) {
    const done = !!row.completed;
    if (row.preview && !done) {
      const icon = document.createElement("ha-icon");
      icon.setAttribute("icon", "mdi:repeat");
      const btn2 = this._el("button", {
        className: "plan-num preview",
        title: this._t("plan_preview_tip"),
        "aria-disabled": "true"
      }, [icon]);
      btn2.addEventListener("click", (e) => e.stopPropagation());
      return btn2;
    }
    const btn = this._el("button", { className: "plan-num" + (done ? " done" : ""), title: task.title });
    if (done) {
      const icon = document.createElement("ha-icon");
      icon.setAttribute("icon", "mdi:check");
      btn.appendChild(icon);
    } else {
      btn.textContent = String(number);
    }
    const rowKey = `${row.entry_id}|${task.id}`;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (Date.now() < (this._suppressRowTapUntil || 0)) return;
      const guard = this._planUntickGuard;
      if (guard && guard.key === rowKey && Date.now() < guard.until) return;
      if (done && !task.completed) {
        row.completed = false;
        this._planUntickGuard = { key: rowKey, until: Date.now() + 700 };
        this._render();
        this._planWrite("home_tasks/untick_plan_task", { task_id: String(task.id), entry_id: row.entry_id });
        return;
      }
      this._planToggle(row, task, colIdx);
    });
    return btn;
  }
  // Tick a row off (or take the tick back). The row shows it at once; the
  // task's list and the plan follow.
  async _planToggle(row, task, colIdx) {
    const col = this._sourceCol(colIdx);
    const done = !task.completed;
    if (done && col.confirm_complete === true) {
      const ok = await this._confirmDialog(
        this._t("confirm_complete_msg", task.title),
        this._t("confirm_complete_ok")
      );
      if (!ok) return;
    }
    const was = { row: row.completed, task: task.completed };
    row.completed = done;
    const recurring = task.recurrence_enabled && task.recurrence_unit;
    if (!(this._isExternalCol(colIdx) && recurring)) task.completed = done;
    this._render();
    try {
      await this._updateTaskRouted(colIdx, task.id, { completed: done }, { rethrow: true });
    } catch (err) {
      row.completed = was.row;
      task.completed = was.task;
      if (this._columns[colIdx]) this._columns[colIdx].stale = true;
      if (!this._isWsTimeout(err)) this._showError(err && err.message || String(err));
    }
    if (this._isExternalCol(colIdx)) this._reloadExternal(colIdx);
    await this._loadAllTasks();
  }
  // "Plan a task" under a day: a search across the plan's lists.
  _buildPlanAdd(day) {
    const state = this._planAdd;
    if (!state || state.date !== day.date) {
      const icon = document.createElement("ha-icon");
      icon.setAttribute("icon", "mdi:plus");
      const btn = this._el("button", { className: "plan-add-btn" }, [icon, this._t("plan_add")]);
      btn.addEventListener("click", () => {
        this._planAdd = { date: day.date, query: "", fresh: true };
        this._render();
      });
      return btn;
    }
    const input = this._el("input", {
      type: "text",
      className: "plan-add-input",
      value: state.query,
      placeholder: this._t("plan_search_placeholder"),
      "data-focus-key": "plan_add"
    });
    const results = this._el("div", { className: "plan-add-results" });
    if (!state.lists) state.lists = /* @__PURE__ */ new Set();
    const fill = () => results.replaceChildren(...this._buildPlanCandidates(day, state.query, state.lists));
    const withTasks = this._planCandidateLists(day);
    for (const entryId of [...state.lists]) {
      if (!withTasks.some((src) => src.entry_id === entryId)) state.lists.delete(entryId);
    }
    const chips = withTasks.length > 1 ? this._el("div", { className: "plan-add-lists" }, withTasks.map((src) => {
      const chip = this._el("button", {
        className: "plan-list-chip" + (state.lists.has(src.entry_id) ? " active" : ""),
        textContent: src.name
      });
      chip.dataset.planEntry = src.entry_id;
      chip.addEventListener("click", () => {
        if (state.lists.has(src.entry_id)) state.lists.delete(src.entry_id);
        else state.lists.add(src.entry_id);
        chip.classList.toggle("active", state.lists.has(src.entry_id));
        fill();
      });
      return chip;
    })) : null;
    input.addEventListener("input", () => {
      state.query = input.value;
      fill();
    });
    const close = () => {
      this._planAdd = null;
      this._render();
    };
    input.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });
    fill();
    if (state.fresh) {
      state.fresh = false;
      setTimeout(() => {
        if (input.isConnected) input.focus();
      }, 0);
    }
    const closeIcon = document.createElement("ha-icon");
    closeIcon.setAttribute("icon", "mdi:close");
    const closeBtn = this._el("button", { className: "plan-add-close", title: this._t("dialog_cancel") }, [closeIcon]);
    closeBtn.addEventListener("click", close);
    return this._el("div", { className: "plan-add" }, [
      this._el("div", { className: "plan-add-row" }, [input, closeBtn]),
      chips,
      results
    ]);
  }
  // Whether a task of the list *entryId* can be put on *day*: an open one,
  // or a recurring one that is done and opens again by then (the plan's
  // "waiting" says from which day on).
  _planPlannable(entryId, task, day) {
    if (!task.completed) return true;
    const from = (this._plan && this._plan.waiting || {})[entryId]?.[String(task.id)];
    return !!from && from <= day.date;
  }
  // The plan's lists that hold a task to plan that is not on *day* yet.
  _planCandidateLists(day) {
    const onDay = new Set((day.items || []).map((r) => `${r.entry_id}|${r.task_id}`));
    return (this._plan.sources || []).filter((src, i) => (this._columns[i] && this._columns[i].tasks || []).some(
      (task) => this._planPlannable(src.entry_id, task, day) && !onDay.has(`${src.entry_id}|${task.id}`)
    ));
  }
  // Tasks of the plan's lists to plan that are not on *day* yet.
  _buildPlanCandidates(day, query, lists = /* @__PURE__ */ new Set()) {
    const onDay = new Set((day.items || []).map((r) => `${r.entry_id}|${r.task_id}`));
    const q = String(query || "").trim().toLowerCase();
    const sources = this._plan.sources || [];
    const showList = sources.length > 1;
    const found = [];
    sources.forEach((src, i) => {
      if (lists.size > 0 && !lists.has(src.entry_id)) return;
      for (const task of this._columns[i] && this._columns[i].tasks || []) {
        if (!this._planPlannable(src.entry_id, task, day) || onDay.has(`${src.entry_id}|${task.id}`)) continue;
        if (q && !String(task.title || "").toLowerCase().includes(q)) continue;
        found.push({ task, src });
      }
    });
    if (found.length === 0) {
      return [this._el("div", { className: "plan-no-results", textContent: this._t("plan_no_results") })];
    }
    return found.slice(0, 8).map(({ task, src }) => {
      const children = [this._el("span", { className: "plan-candidate-title", textContent: task.title })];
      if (task.due_date) children.push(this._buildDueDateBadge(task));
      if (showList) children.push(this._el("span", { className: "plan-list-badge", textContent: src.name }));
      const btn = this._el("button", { className: "plan-candidate" }, children);
      btn.addEventListener("click", () => this._planWrite("home_tasks/plan_task", {
        task_id: String(task.id),
        entry_id: src.entry_id,
        date: day.date
      }));
      return btn;
    });
  }
  // Take a task's rows out of the plan as it is shown, ahead of the backend
  // (which drops the reference to a deleted task on its own).
  _planForget(taskId, colIdx) {
    const src = this._plan && (this._plan.sources || [])[colIdx];
    if (!src) return;
    for (const day of this._plan.days || []) {
      day.items = (day.items || []).filter(
        (r) => !(r.entry_id === src.entry_id && String(r.task_id) === String(taskId))
      );
    }
  }
  // At the top of an open row: to the next day, to another day, off the
  // plan. A task that is there through its due date can only be moved.
  _buildPlanActions(task, day, row) {
    if (row.completed) return [];
    const plan = this._plan;
    const ref = { task_id: String(task.id), entry_id: row.entry_id };
    const move = { ...ref, from_date: day.date };
    const others = (plan.horizon || []).filter((d) => d !== day.date);
    const next = (plan.horizon || [])[(plan.horizon || []).indexOf(day.date) + 1];
    const buttons = [];
    const button = (cls, label, onClick) => {
      const btn = this._el("button", { className: `move-task-btn ${cls}`, textContent: label });
      btn.addEventListener("click", onClick);
      buttons.push(btn);
    };
    if (next) {
      button("plan-next-btn", `→ ${this._planDayName(next, plan.today)}`, () => this._planWrite("home_tasks/plan_task", { ...move, date: next }));
    }
    if (others.length > 1) {
      button("plan-move-btn", `→ ${this._t("plan_move_day")}`, async () => {
        const date = await this._planDayDialog(task, others, plan.today, this._t("move_task"));
        if (date) this._planWrite("home_tasks/plan_task", { ...move, date });
      });
    }
    if (row.kind === "planned" || row.kind === "occurrence") {
      button("plan-remove-btn", this._t("plan_remove"), () => this._planWrite("home_tasks/unplan_task", { ...ref, date: day.date }));
    } else {
      buttons.push(this._el("span", { className: "plan-due-hint", textContent: this._t("plan_due_hint") }));
    }
    return buttons;
  }
  // Resolves with the day picked (an ISO date), or null.
  _planDayDialog(task, dates, today, okLabel) {
    const sel = this._el("select", { className: "ht-move-select" }, dates.map(
      (d) => this._el("option", { value: d, textContent: this._planDayLabel(d, today) })
    ));
    return this._modalDialog({
      message: this._t("plan_day_msg", task.title),
      okLabel,
      body: [sel],
      resolveOk: () => sel.value
    });
  }
  // A drag ended: the day the row lies in now gets its rows in the order
  // they stand. That re-plans a row that came from another day.
  async _finishPlanDrag(el) {
    const list = el && el.closest(".plan-day-list");
    if (!list) {
      this._render();
      return;
    }
    const date = list.dataset.planDate;
    const items = [...list.querySelectorAll(".task[data-task-id]")].map((n) => ({
      task_id: n.dataset.taskId,
      entry_id: n.dataset.planEntry,
      // A row from another day: a recurring task moves from there only.
      ...n.dataset.planFrom && n.dataset.planFrom !== date ? { from_date: n.dataset.planFrom } : {}
    }));
    const day = (this._plan && this._plan.days || []).find((d) => d.date === date);
    const was = (day && day.items || []).map((r) => `${r.entry_id}|${r.task_id}`).join("\n");
    if (items.map((r) => `${r.entry_id}|${r.task_id}`).join("\n") === was) {
      this._render();
      return;
    }
    await this._planWrite("home_tasks/set_plan_day", { date, items });
  }
  // ── TasksCardBase hooks ───────────────────────────────────────────────────
  // A recurring task can be on several days, and each of its rows opens on
  // its own. The day is the one of the row being built, else of the row an
  // event last reached (see _buildPlanRow).
  _taskStateKey(taskId, colIdx) {
    const entryId = this._plan?.sources?.[colIdx]?.entry_id;
    const day = this._planBuildDay || this._planEventDay || null;
    return JSON.stringify([entryId, String(taskId), day]);
  }
  // The lists of the plan, as columns made from it - not columns of the
  // card's config.
  _sourceCols() {
    return this._planCols || [];
  }
  _sourceCol(i) {
    return (this._planCols || [])[i];
  }
  _buildCardContent() {
    return this._buildPlanView();
  }
  // The plan names the lists it draws from.
  _loadOwnData() {
    return this._loadPlan();
  }
  // During Home Assistant's start: the plan's entry may not be loaded yet.
  _bootIncomplete() {
    return !this._plan;
  }
  // The plan is read; now the tasks of its lists.
  async _afterListsLoaded() {
    await this._loadColumnTasks();
    this._render();
  }
  // *quiet*: a look in the background (a sensor changed, the poll). One
  // that finds nothing new leaves the card as it is - a rebuild under the
  // pointer or mid-scroll for no change is only a flicker.
  async _loadAllTasks(quiet = false) {
    const before = this._planJson;
    await this._loadPlan();
    const changed = await this._loadColumnTasks();
    if (quiet && changed === 0 && before !== void 0 && this._planJson === before) return;
    this._render();
  }
  // A list is loaded again only when the plan says its tasks changed.
  _sourceStamps() {
    return this._plan && this._plan.sources || [];
  }
  // Its sensor changes whenever the plan reads differently (a row planned,
  // a task of one of its lists changed, midnight).
  _watchHass(prev, hass) {
    this._watchPlan(prev, hass);
    return false;
  }
  // A day plan asks the providers only about the lists it shows rows of.
  _beforePoll() {
    this._planDoubtShown();
  }
  // A day plan keeps its lists until they change; after a write to a linked
  // list the provider's answer is what counts.
  _beforeExternalReload(colIdx) {
    this._planDoubt(colIdx);
  }
  // The row goes with the task; otherwise it would show for a moment as a
  // row whose list has not answered.
  _taskGoneLocally(taskId, colIdx) {
    this._planForget(taskId, colIdx);
  }
  // The backend moved the task's places on the plan to its new id; the
  // card's copy follows until the plan is read again.
  _onTaskIdChanged(colIdx, oldId, newId) {
    const entryId = (this._plan && this._plan.sources || [])[colIdx]?.entry_id;
    for (const day of this._plan && this._plan.days || []) {
      for (const row of day.items || []) {
        if (row.entry_id === entryId && String(row.task_id) === String(oldId)) row.task_id = newId;
      }
    }
    this._planJson = null;
  }
  // The row was taken out of the card's copy of the plan. Deleted or not,
  // the plan as it reads now replaces that copy.
  _afterDeleteSent() {
    this._planJson = null;
  }
  // Days, not lists: the row's new place is a place on the plan.
  _dropDragged(draggedEl) {
    this._finishPlanDrag(draggedEl);
  }
  // A day of the plan without a row under the finger.
  _touchOverNothing(el) {
    const dayList = el.closest(".plan-day-list");
    if (dayList) this._planDropInto(dayList);
  }
  // A task can be on the plan twice (done today, open again tomorrow): the
  // row is the one of the list *colIdx*.
  // A recurring task can be on several days: then it is the row of the day
  // last touched.
  _findTaskRow(taskId, colIdx) {
    const src = this._plan?.sources?.[colIdx];
    if (!src) return null;
    const sel = `.task[data-task-id="${CSS.escape(String(taskId))}"][data-plan-entry="${CSS.escape(String(src.entry_id))}"]`;
    const day = this._planBuildDay || this._planEventDay;
    return day && this.shadowRoot.querySelector(`${sel}[data-plan-from="${CSS.escape(day)}"]`) || this.shadowRoot.querySelector(sel);
  }
  getCardSize() {
    const days = this._plan && this._plan.days || [];
    return 4 + Math.max(0, ...days.map((day) => (day.items || []).length));
  }
  _getStyles() {
    return super._getStyles() + `
      /* ── Day plan view ── */
      .plan-view { display: flex; flex-direction: column; min-height: 0; }
      .plan-view.compact { padding: 0; }
      .plan-days { display: flex; align-items: stretch; overflow-x: auto; min-height: 0; }
      .plan-day {
        flex: 1 1 0; min-width: 260px; display: flex; flex-direction: column;
        padding-bottom: 12px; border-right: 1px solid var(--todo-divider); box-sizing: border-box;
      }
      .plan-day:last-child { border-right: none; }
      .plan-days.single .plan-day { min-width: 0; }
      .plan-day-head {
        display: flex; flex-direction: column; gap: 6px; padding: 14px 16px 12px;
        border-bottom: 1px solid var(--todo-divider);
      }
      /* The current day is what the card is about: its head is tinted, so a
         plan never reads as one more list. */
      .plan-current .plan-day-head {
        background: color-mix(in srgb, var(--todo-primary) 14%, var(--todo-bg));
        border-bottom-color: color-mix(in srgb, var(--todo-primary) 40%, transparent);
      }
      /* A card title is the plan's heading: it gets the tint of the current
         day's head over the whole width. Left plain, it was a bare line
         above a coloured box. */
      .plan-view > .card-global-title {
        padding: 14px 16px 12px;
        background: color-mix(in srgb, var(--todo-primary) 14%, var(--todo-bg));
        border-bottom: 1px solid color-mix(in srgb, var(--todo-primary) 40%, transparent);
      }
      /* As tall as the current day's larger name on every day: the heads
         end at one height across the columns. Every part of the line has a
         fixed height - the texts their line-height, the count and the
         progress 20px, centred - and the line never wraps (the progress
         shrinks instead), so what differs between the days cannot make
         one line taller than the others. */
      .plan-head-line {
        display: flex; flex-wrap: nowrap; align-items: baseline; gap: 8px;
        line-height: 1.2; min-height: max(calc(1.35rem * 1.2), 20px);
      }
      .plan-day-name, .plan-day-date { flex: none; white-space: nowrap; }
      .plan-view.compact .plan-head-line { min-height: max(calc(1.1rem * 1.2), 20px); }
      .plan-day-name { font-size: 1rem; font-weight: 600; color: var(--todo-text); line-height: 1.2; }
      .plan-current .plan-day-name { font-size: 1.35rem; color: var(--todo-primary); }
      .plan-day-date { font-size: 13px; color: var(--todo-secondary-text); }
      .plan-count {
        margin-left: auto; font-size: 12px; min-width: 20px; text-align: center; padding: 0 6px;
        box-sizing: border-box; height: 20px; line-height: 20px; align-self: center;
        border-radius: 10px; background: rgba(var(--rgb-primary-text-color, 33, 33, 33), 0.08);
        color: var(--todo-secondary-text);
      }
      .plan-note {
        font-size: 14px; line-height: 1.4; color: var(--todo-text); cursor: text;
        padding: 2px 6px; margin: 0 -6px; border-radius: 4px; word-break: break-word;
      }
      .plan-note:hover { background: rgba(var(--rgb-primary-text-color, 33, 33, 33), 0.06); }
      .plan-note.empty { color: var(--todo-disabled); font-style: italic; }
      .plan-note-input {
        font: inherit; font-size: 14px; padding: 3px 6px; margin: 0 -6px; box-sizing: border-box;
        width: calc(100% + 12px); border: 1px solid var(--todo-primary); border-radius: 4px;
        background: var(--todo-bg); color: var(--todo-text); outline: none;
      }
      .plan-progress {
        margin-left: auto; flex: 0 1 180px; min-width: 0; height: 20px; align-self: center;
        display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--todo-secondary-text);
      }
      .plan-progress-text { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
      .plan-bar {
        flex: 1; min-width: 24px; height: 4px; border-radius: 2px; overflow: hidden;
        background: color-mix(in srgb, var(--todo-primary) 22%, transparent);
      }
      .plan-bar-fill { height: 100%; border-radius: 2px; background: var(--todo-primary); transition: width 0.3s ease; }
      .plan-day-list { padding: 12px 12px 0; }
      .plan-empty { text-align: center; padding: 14px 8px; color: var(--todo-disabled); font-size: 13px; }
      .plan-day-list:has(.task) .plan-empty { display: none; }
      .plan-num {
        flex: 0 0 auto; width: 26px; height: 26px; padding: 0; border-radius: 50%;
        border: 2px solid var(--todo-primary); background: transparent; color: var(--todo-primary);
        font: inherit; font-size: 12px; font-weight: 600; line-height: 1;
        display: inline-flex; align-items: center; justify-content: center;
        /* No transition: a row rebuilt under the pointer would fade in its
           hover colour again each time, which reads as a flicker. */
        cursor: pointer; font-variant-numeric: tabular-nums;
      }
      button.plan-num:hover:not(:disabled) { background: var(--todo-primary); color: var(--text-primary-color, #fff); }
      .plan-num.done {
        background: var(--todo-primary); border-color: var(--todo-primary);
        color: var(--text-primary-color, #fff); opacity: 0.55;
      }
      .plan-num:disabled { cursor: default; }
      .plan-num ha-icon { --mdc-icon-size: 16px; display: flex; }
      .plan-kind-overdue .plan-num:not(.done) { border-color: var(--todo-error); color: var(--todo-error); }
      .plan-kind-overdue button.plan-num:hover:not(:disabled) { background: var(--todo-error); }
      /* A later round of a recurring task: it repeats here, nothing to tick. */
      .plan-num.preview, .plan-kind-overdue .plan-num.preview {
        border-style: dashed; border-color: var(--todo-secondary-text); color: var(--todo-secondary-text);
        cursor: default;
      }
      button.plan-num.preview:hover { background: transparent; color: var(--todo-secondary-text); }
      .plan-row.preview .task-title { color: var(--todo-secondary-text); }
      .plan-list-badge {
        font-size: 11px; padding: 2px 8px; border-radius: 10px; white-space: nowrap;
        background: rgba(var(--rgb-primary-text-color, 33, 33, 33), 0.08); color: var(--todo-secondary-text);
      }
      .plan-actions { display: flex; flex-wrap: wrap; gap: 8px; padding: 0 12px 10px 46px; }
      .plan-actions > button { white-space: nowrap; }
      .plan-due-hint {
        flex: 1 1 160px; align-self: center; font-size: 12px; line-height: 1.3;
        color: var(--todo-secondary-text);
      }
      .plan-add-lists { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
      .plan-list-chip {
        font: inherit; font-size: 12px; padding: 3px 10px; border-radius: 12px; cursor: pointer;
        border: 1px solid var(--todo-divider); background: transparent; color: var(--todo-secondary-text);
      }
      .plan-list-chip:hover { border-color: var(--todo-primary); color: var(--todo-primary); }
      .plan-list-chip.active {
        background: color-mix(in srgb, var(--todo-primary) 18%, transparent);
        border-color: var(--todo-primary); color: var(--todo-primary);
      }
      /* Compact: the same day in less height. */
      .plan-view.compact .plan-day-head { padding: 8px 12px 8px; gap: 3px; }
      .plan-view.compact .plan-current .plan-day-name { font-size: 1.1rem; }
      .plan-view.compact > .card-global-title { padding: 10px 12px 8px; font-size: 1.1rem; }
      .plan-view.compact .plan-day-list { padding: 8px 8px 0; gap: 4px; }
      .plan-view.compact .plan-num { width: 22px; height: 22px; font-size: 11px; }
      .plan-view.compact .plan-num ha-icon { --mdc-icon-size: 14px; }
      .plan-view.compact .plan-actions { padding: 0 8px 6px 38px; gap: 6px; }
      .plan-view.compact .plan-carry, .plan-view.compact .plan-add-btn { margin: 6px 8px 0; padding: 5px 8px; }
      .plan-view.compact .plan-add { margin: 6px 8px 0; }
      .plan-view.compact .plan-day { padding-bottom: 8px; }
      .plan-carry, .plan-add-btn {
        display: flex; align-items: center; justify-content: center; gap: 6px;
        margin: 8px 12px 0; padding: 8px 10px; border-radius: var(--todo-radius);
        border: 1px dashed var(--todo-divider); background: transparent;
        color: var(--todo-secondary-text); font: inherit; font-size: 13px; cursor: pointer;
      }
      .plan-carry { border-color: var(--todo-primary); color: var(--todo-primary); }
      .plan-carry:hover, .plan-add-btn:hover {
        border-color: var(--todo-primary); color: var(--todo-primary);
        background: color-mix(in srgb, var(--todo-primary) 8%, transparent);
      }
      .plan-add-btn ha-icon { --mdc-icon-size: 18px; display: flex; }
      .plan-add { margin: 8px 12px 0; }
      .plan-add-row { display: flex; gap: 6px; align-items: center; }
      .plan-add-input {
        flex: 1; min-width: 0; padding: 8px 10px; border: 1px solid var(--todo-divider);
        border-radius: var(--todo-radius); background: var(--todo-bg); color: var(--todo-text);
        font: inherit; font-size: 14px; outline: none; box-sizing: border-box;
      }
      .plan-add-input:focus { border-color: var(--todo-primary); }
      .plan-add-close {
        flex: 0 0 auto; width: 32px; height: 32px; padding: 0; border: none; border-radius: 50%;
        background: transparent; color: var(--todo-secondary-text); cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center;
      }
      .plan-add-close:hover { background: rgba(var(--rgb-primary-text-color, 33, 33, 33), 0.08); }
      .plan-add-close ha-icon { --mdc-icon-size: 18px; display: flex; }
      .plan-add-results { display: flex; flex-direction: column; gap: 4px; margin-top: 6px; }
      .plan-candidate {
        display: flex; align-items: center; gap: 8px; width: 100%; text-align: left;
        padding: 8px 10px; border: 1px solid var(--todo-divider); border-radius: var(--todo-radius);
        background: transparent; color: var(--todo-text); font: inherit; font-size: 14px; cursor: pointer;
      }
      .plan-candidate:hover { border-color: var(--todo-primary); }
      .plan-candidate-title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .plan-no-results { padding: 8px 4px; font-size: 13px; color: var(--todo-disabled); }
      .plan-missing { padding: 24px 16px; text-align: center; color: var(--todo-secondary-text); font-size: 14px; }
      .plan-missing-detail { margin-top: 6px; font-size: 12px; color: var(--todo-disabled); }
      .plan-missing .new-entry-link {
        display: inline-block; margin-top: 12px; color: var(--todo-primary); text-decoration: none;
      }
      .plan-missing .new-entry-link:hover { text-decoration: underline; }
      /* On a phone a day takes most of the width and the next one peeks in. */
      @media (max-width: 600px) {
        .plan-days { scroll-snap-type: x proximity; }
        .plan-day { min-width: 86%; scroll-snap-align: start; }
        .plan-days.single .plan-day { min-width: 0; }
      }
    `;
  }
};

// src/editors/editor-base.js
var EditorBase = class extends HTMLElement {
  // "Defaults" section (issues #44 / #46): list-level default assignee and
  // reminders, stored in the list itself so they apply to every creation
  // path (card, service, WS, voice, todo). Loaded/saved via WS.
  _loadSectionState() {
    try {
      const raw = localStorage.getItem("ht-editor-sections");
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) {
      return {};
    }
  }
  _saveSectionState() {
    try {
      localStorage.setItem("ht-editor-sections", JSON.stringify(this._sectionOpen));
    } catch (e) {
    }
  }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = { columns: [{}] };
    this._hass = null;
    this._lists = [];
    this._externalLists = [];
    this._listsLoaded = false;
    this._editorTab = 0;
    this._editorCodeMode = {};
    this._sectionOpen = this._loadSectionState();
    this._ignoreNextSetConfig = false;
    this._listSections = {};
    this._listMeta = {};
    this._listDefaults = {};
  }
  _t(key, ...args) {
    return _htText(this._hass?.locale?.language || this._hass?.language, key, args);
  }
  _el(tag, attrs = {}, children = []) {
    const el = document.createElement(tag);
    for (const [key, val] of Object.entries(attrs)) {
      if (key === "className") el.className = val;
      else if (key === "textContent") el.textContent = val;
      else if (key === "value") el.value = val;
      else if (key === "selected") {
        if (val) el.selected = true;
      } else if (key === "placeholder") el.placeholder = val;
      else if (key === "type") el.type = val;
      else if (key === "id") el.id = val;
      else if (key === "checked") el.checked = val;
      else el.setAttribute(key, val);
    }
    for (const child of children) {
      if (typeof child === "string") el.appendChild(document.createTextNode(child));
      else if (child) el.appendChild(child);
    }
    return el;
  }
  set hass(hass) {
    this._hass = hass;
    for (const el of this.shadowRoot?.querySelectorAll("ha-card-conditions-editor") || []) el.hass = hass;
    if (!this._listsLoaded) {
      this._loadLists();
    }
  }
  // Settings of a list or plan may be changed elsewhere meanwhile - in its
  // settings dialog in another tab. Coming back to this one reads them again.
  connectedCallback() {
    if (!this._onWindowFocus) {
      this._onWindowFocus = () => {
        if (this._listsLoaded && this.isConnected) this._loadLists();
      };
    }
    window.addEventListener("focus", this._onWindowFocus);
  }
  disconnectedCallback() {
    if (this._onWindowFocus) window.removeEventListener("focus", this._onWindowFocus);
  }
  async _loadLists() {
    try {
      const [nativeResult, externalResult, plansResult] = await Promise.all([
        this._hass.callWS({ type: "home_tasks/get_lists" }),
        this._hass.callWS({ type: "home_tasks/get_external_lists" }).catch(() => null),
        this._hass.callWS({ type: "home_tasks/get_plans" }).catch(() => null)
      ]);
      if (nativeResult && Array.isArray(nativeResult.lists)) {
        this._lists = nativeResult.lists;
      }
      this._plans = plansResult && Array.isArray(plansResult.plans) ? plansResult.plans : [];
      this._planLists = plansResult && Array.isArray(plansResult.lists) ? plansResult.lists : [];
      this._externalLists = externalResult && Array.isArray(externalResult.external_lists) ? externalResult.external_lists.filter((l) => l.linked) : [];
      this._listsLoaded = true;
      this._afterListsLoaded();
      this._render();
    } catch (e) {
    }
  }
  _render() {
    const root = this.shadowRoot;
    root.innerHTML = "";
    const style = document.createElement("style");
    style.textContent = `
      :host { display: block; }
      .editor { display: flex; flex-direction: column; gap: 0; padding: 16px 0; }
      .editor-card-title-row { margin-bottom: 12px; }
      .editor-native-select {
        width: 100%; box-sizing: border-box; padding: 8px;
        background: var(--card-background-color); color: var(--primary-text-color);
        border: 1px solid var(--divider-color); border-radius: 4px; font-size: 14px;
      }
      .editor-native-select:focus {
        outline: none; border-color: var(--primary-color);
      }
      .editor-tabs-row {
        display: flex; align-items: center;
        border-bottom: 1px solid var(--divider-color, #e0e0e0);
        margin-bottom: 0;
      }
      .editor-tabs { display: flex; gap: 0; align-items: center; flex: 1; }
      .editor-tab {
        min-width: 40px; height: 40px; padding: 0 14px;
        border: none; border-bottom: 3px solid transparent;
        background: transparent; cursor: pointer; font-size: 14px; font-weight: 500;
        font-family: inherit; color: var(--secondary-text-color);
        display: flex; align-items: center; justify-content: center;
        transition: color 0.15s, border-color 0.15s;
      }
      .editor-tab.active { color: var(--primary-color); border-bottom: 3px solid var(--primary-color); }
      .editor-tab:hover:not(.active) { color: var(--primary-text-color); background: var(--secondary-background-color); }
      .editor-tab-add {
        width: 36px; height: 36px; border-radius: 50%; border: none;
        background: transparent; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center;
        color: var(--secondary-text-color); flex-shrink: 0; padding: 0; margin-left: 4px;
        transition: background 0.15s, color 0.15s;
      }
      .editor-tab-add:hover { background: var(--secondary-background-color); color: var(--primary-color); }
      .editor-col-controls {
        display: flex; gap: 0; align-items: center;
        padding: 4px 0 8px; margin-bottom: 8px;
        border-bottom: 1px solid var(--divider-color, #e0e0e0);
      }
      .icon-btn {
        width: 36px; height: 36px; border-radius: 50%; border: none;
        background: transparent; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center;
        color: var(--secondary-text-color); flex-shrink: 0; padding: 0;
        transition: background 0.15s, color 0.15s;
      }
      .icon-btn:hover:not(:disabled) { background: var(--secondary-background-color); }
      .icon-btn.active { color: var(--primary-color); }
      .icon-btn.del { color: var(--error-color, #db4437); }
      .icon-btn:disabled { opacity: 0.3; cursor: default; }
      .icon-btn-spacer { flex: 1; }
      .toggle-grid { display: grid; grid-template-columns: 1fr 1fr; column-gap: 16px; }
      .assignee-chip-row { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0; }
      .assignee-chip {
        padding: 5px 10px; border-radius: 14px; font-size: 12px; font-family: inherit;
        border: 1px solid var(--divider-color); background: none;
        color: var(--secondary-text-color); cursor: pointer;
      }
      .assignee-chip.active {
        background: color-mix(in srgb, var(--primary-color) 18%, transparent);
        color: var(--primary-color); border-color: var(--primary-color);
      }
      .assignee-chip:disabled { cursor: default; }
      .plan-workday { min-width: 40px; }
      .detail-field-row { gap: 4px; }
      .detail-field-row > .toggle-label { flex: 1; display: flex; flex-direction: column; }
      .detail-field-row.unavailable > .toggle-label { color: var(--secondary-text-color); }
      .detail-field-row > ha-switch { margin-left: 8px; }
      .group-label {
        display: flex; align-items: center; gap: 10px; margin: 14px 0 2px;
        font-size: 12px; font-weight: 500; color: var(--secondary-text-color, #888);
        text-transform: uppercase; letter-spacing: 0.06em;
      }
      .group-label::before, .group-label::after {
        content: ""; flex: 1; height: 1px;
        background: var(--divider-color, rgba(127,127,127,0.3));
      }
      .visual-editor { display: flex; flex-direction: column; gap: 8px; }
      .field { display: flex; flex-direction: column; gap: 6px; }
      details { border: 1px solid var(--divider-color, rgba(255,255,255,0.12)); border-radius: 8px; overflow: hidden; }
      summary { display: flex; align-items: center; gap: 8px; padding: 12px 16px; cursor: pointer; font-size: 14px; font-weight: 500; color: var(--primary-text-color); user-select: none; list-style: none; }
      summary::-webkit-details-marker { display: none; }
      .sum-chevron { margin-left: auto; display: inline-flex; transition: transform 0.2s; color: var(--secondary-text-color); }
      details[open] .sum-chevron { transform: rotate(180deg); }
      .section-content { display: flex; flex-direction: column; gap: 16px; padding: 16px 16px; border-top: 1px solid var(--divider-color, rgba(255,255,255,0.12)); box-sizing: border-box; }
      label { font-size: 12px; font-weight: 500; color: var(--secondary-text-color); text-transform: uppercase; letter-spacing: 0.5px; }
      ha-icon-picker { width: 100%; }
      select.editor-native-select { width: 100%; padding: 10px 12px; border: 1px solid var(--input-outlined-idle-border-color, var(--divider-color, rgba(0,0,0,0.38))); border-radius: 4px; background-color: var(--input-fill-color, var(--secondary-background-color, transparent)); color: var(--primary-text-color, #212121); font-size: 1rem; font-family: var(--mdc-typography-body1-font-family, Roboto, sans-serif); cursor: pointer; box-sizing: border-box; }
      select.editor-native-select:hover { border-color: var(--input-outlined-hover-border-color, var(--primary-text-color, rgba(0,0,0,0.87))); }
      select.editor-native-select:focus { outline: none; border-color: var(--primary-color, #03a9f4); border-width: 2px; padding: 9px 11px; }
      select.editor-native-select option { background-color: var(--card-background-color, var(--ha-card-background, #fff)); color: var(--primary-text-color, #212121); }
      .hint { font-size: 12px; color: var(--secondary-text-color); font-style: italic; margin-top: 2px; }
      .hint.plan-lists-error { color: var(--error-color, #db4437); font-style: normal; }
      .assignee-chip.plan-list-missing { font-style: italic; }
      .new-entry-link { font-size: 13px; color: var(--primary-color); text-decoration: none; align-self: flex-start; }
      .new-entry-link:hover { text-decoration: underline; }
      /* A hint belongs to what stands right above it (a field, or a group
         heading it introduces): pull it up to that instead of floating
         halfway to the next setting. */
      .section-content > * + .hint, .defaults-editor > * + .hint { margin-top: -12px; }
      .toggle-row { display: flex; align-items: center; justify-content: space-between; padding: 6px 0; min-height: 40px; }
      .toggle-label { font-size: 14px; color: var(--primary-text-color); }
      .queue-panel { display: flex; flex-direction: column; gap: 4px; margin-top: 6px; }
      .queue-row {
        display: flex; align-items: center; gap: 8px;
        padding: 4px 8px; border-radius: 6px;
        background: var(--secondary-background-color, rgba(127,127,127,0.08));
      }
      .queue-row.current { background: var(--primary-color, #03a9f4); background: color-mix(in srgb, var(--primary-color, #03a9f4) 14%, transparent); }
      .queue-pos {
        flex-shrink: 0; min-width: 18px; font-size: 12px;
        color: var(--secondary-text-color); font-variant-numeric: tabular-nums;
      }
      .queue-title { flex: 1; min-width: 0; font-size: 13px; word-break: break-word; color: var(--primary-text-color); }
      .queue-state { flex-shrink: 0; font-size: 12px; font-style: italic; color: var(--secondary-text-color); }
      .queue-cancel {
        border: none; background: transparent; cursor: pointer;
        font-size: 18px; line-height: 1; color: var(--secondary-text-color);
      }
      .queue-cancel:hover { color: var(--error-color, #db4437); }
      .queue-cancel:disabled { opacity: 0.4; cursor: default; }
      .field-wrap { position: relative; width: 100%; }
      .field-wrap input { width: 100%; box-sizing: border-box; padding: 20px 12px 6px; height: 48px; border: 1px solid var(--outline-color, var(--divider-color, rgba(255,255,255,0.12))); border-radius: 4px; background: var(--mdc-text-field-fill-color, var(--input-fill-color, transparent)); color: var(--primary-text-color); font-size: 0.875rem; font-family: inherit; outline: none; }
      .field-wrap input:focus { border: 2px solid var(--primary-color); padding: 19px 11px 5px; }
      .field-wrap input[type="number"] { padding-right: 28px; -moz-appearance: textfield; }
      .field-wrap input[type="number"]::-webkit-inner-spin-button { -webkit-appearance: none; }
      .field-wrap > span { position: absolute; top: 6px; left: 12px; font-size: 11px; font-weight: 400; color: var(--secondary-text-color); pointer-events: none; }
      .field-wrap input:focus ~ span { color: var(--primary-color); }
      .spin-btns { position: absolute; right: 2px; top: 50%; transform: translateY(-50%); display: flex; flex-direction: column; }
      .spin-btn { background: none; border: none; padding: 2px 4px; cursor: pointer; color: var(--secondary-text-color); line-height: 1; font-size: 12px; }
      .spin-btn:hover { color: var(--primary-color); }
      ha-yaml-editor { display: block; }
      .sections-editor-row { display: flex; align-items: center; gap: 6px; padding: 4px 0; }
      .sections-editor-row .field-wrap { flex: 1 1 0; min-width: 80px; }
      .sections-editor-row ha-icon-picker { flex: 1 1 0; min-width: 0; }
      .icon-btn { background: none; border: 1px solid var(--divider-color, rgba(255,255,255,0.12)); border-radius: 6px; padding: 6px; cursor: pointer; color: var(--primary-text-color); display: inline-flex; align-items: center; justify-content: center; }
      .icon-btn:hover:not(:disabled) { background: var(--secondary-background-color, rgba(0,0,0,0.05)); }
      .icon-btn:disabled { opacity: 0.4; cursor: default; }
      .icon-btn.del { color: var(--error-color, #db4437); }
      .icon-btn ha-icon { --mdc-icon-size: 18px; }
      .add-section-btn { margin-top: 8px; padding: 8px 14px; border: 1px dashed var(--primary-color); border-radius: 6px; background: transparent; color: var(--primary-color); cursor: pointer; font-family: inherit; font-size: 14px; }
      .add-section-btn:hover { background: rgba(3,169,244,0.08); }
      .defaults-editor { display: flex; flex-direction: column; gap: 16px; }
      .def-reminder-row { display: flex; align-items: center; gap: 8px; }
      .def-reminder-row .field-wrap { flex: 1; min-width: 0; }
      .def-reminder-row .icon-btn { font-size: 18px; line-height: 1; }
      .def-lead-row { display: flex; gap: 8px; }
      .def-lead-row .field-wrap { flex: 1; min-width: 0; }
      .def-saved-flash { opacity: 0; transition: opacity 0.3s; color: var(--primary-color, #03a9f4); font-size: 12px; font-weight: 500; }
      .def-saved-flash.show { opacity: 1; }
      .def-saved-flash.err { color: var(--error-color, #db4437); }
      /* In the heading, take up room only while shown — else the empty flash
         shortens the line after the heading text. */
      .group-label .def-saved-flash:not(.show) { display: none; }
      .field-wrap select { width: 100%; box-sizing: border-box; padding: 20px 12px 6px; height: 48px; border: 1px solid var(--outline-color, var(--divider-color, rgba(255,255,255,0.12))); border-radius: 4px; background: var(--mdc-text-field-fill-color, var(--input-fill-color, transparent)); color: var(--primary-text-color); font-size: 0.875rem; font-family: inherit; outline: none; cursor: pointer; }
      .field-wrap select:focus { border: 2px solid var(--primary-color); padding: 19px 11px 5px; }
      .field-wrap select:focus ~ span { color: var(--primary-color); }
      .ms-chips { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; min-height: 48px; box-sizing: border-box; padding: 20px 10px 6px; border: 1px solid var(--outline-color, var(--divider-color, rgba(255,255,255,0.12))); border-radius: 4px; background: var(--mdc-text-field-fill-color, var(--input-fill-color, transparent)); }
      .ms-chips:focus-within { border: 2px solid var(--primary-color); padding: 19px 9px 5px; }
      .field-wrap .ms-chips:focus-within ~ span { color: var(--primary-color); }
      .ms-chip { display: inline-flex; align-items: center; gap: 4px; background: var(--primary-color); color: var(--text-primary-color, #fff); border-radius: 12px; padding: 2px 4px 2px 10px; font-size: 13px; line-height: 1.7; }
      .ms-chip-x { border: none; background: rgba(0,0,0,0.22); color: inherit; width: 18px; height: 18px; border-radius: 50%; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; font-size: 13px; line-height: 1; padding: 0; }
      .ms-chip-x:hover { background: rgba(0,0,0,0.42); }
      .ms-input { flex: 1 1 80px; min-width: 80px; border: none; outline: none; background: transparent; color: var(--primary-text-color); font-size: 14px; font-family: inherit; padding: 4px 2px; }
      /* Reset the generic .field-wrap input box styles (border/height/full-width) for the chip-input */
      .field-wrap .ms-input, .field-wrap .ms-input:focus { width: auto; height: auto; padding: 4px 2px; border: none; background: transparent; }
    `;
    root.appendChild(style);
    const cardTitleInput = this._editorText(
      "ed_card_title",
      "ed_card_title_placeholder",
      "card-title-input",
      this._config.title,
      (value) => {
        this._config = { ...this._config, title: value || void 0 };
        this._fireChanged();
      }
    );
    const cardTitleRow = this._el("div", { className: "editor-card-title-row" }, [cardTitleInput]);
    root.appendChild(this._el("div", { className: "editor" }, [cardTitleRow, ...this._buildEditorBody()]));
  }
  // The way to a new list or a new day plan: the integration's page, where
  // Home Assistant adds an entry. In a new tab, so that this editor
  // stays open with what was changed in it; when the user comes back, lists
  // and plans are read again and the new one can be picked. Null for anyone
  // who is not an administrator - nobody else may add an entry.
  _newEntryLink() {
    if (this._hass?.user?.is_admin !== true) return null;
    const link = this._el("a", {
      className: "new-entry-link",
      href: NEW_ENTRY_PATH,
      target: "_blank",
      rel: "noopener",
      textContent: `+ ${this._t("new_entry_link")}`
    });
    return link;
  }
  // A line of text with its label inside the box. An input of the editor's
  // own: Home Assistant's ha-textfield is no longer there in 2026.11, and an
  // element that is not defined takes no room - the field was simply gone.
  _editorText(labelKey, placeholderKey, cls, value, onChange) {
    const input = this._el("input", { type: "text", className: cls, value: value || "" });
    input.placeholder = this._t(placeholderKey);
    input.addEventListener("change", () => onChange(input.value));
    return this._el("div", { className: "field-wrap title-field" }, [
      input,
      this._el("span", { textContent: this._t(labelKey) })
    ]);
  }
  // A dropdown with its label inside the box, as the list editor's.
  // *options* are [value, text] pairs.
  _editorSelect(labelKey, cls, options, value, onChange) {
    const sel = this._el("select", { className: `editor-native-select ${cls}` }, options.map(
      ([val, text]) => this._el("option", { value: val, textContent: text })
    ));
    sel.value = value;
    sel.addEventListener("change", () => onChange(sel.value));
    return this._el("div", { className: "field-wrap" }, [
      sel,
      this._el("span", { textContent: this._t(labelKey) })
    ]);
  }
  // The task-details fields as one list: switched on or off, and moved up or
  // down to set the order they appear in (detail_order). *get* gives the
  // config the options are in as it is now - a column, or the card itself
  // for a day plan - and *update* writes to it.
  _buildDetailFieldList({ get, update, noSections = false, onToggle = null }) {
    const list = this._el("div", { className: "detail-field-list" });
    const draw = () => {
      const cur = get() || {};
      const order = _detailOrder(cur);
      list.replaceChildren();
      order.forEach((key, i) => {
        const [, labelKey, option, , legacy] = DETAIL_FIELD[key];
        const move = (d) => {
          const next = order.slice();
          [next[i], next[i + d]] = [next[i + d], next[i]];
          update({ detail_order: _shortDetailOrder(next) });
          draw();
        };
        const label = this._el("span", { className: "toggle-label", textContent: this._t(labelKey) });
        const unavailable = key === "section" && noSections;
        if (unavailable) {
          label.appendChild(this._el("span", { className: "hint", textContent: this._t("ed_section_field_no_sections") }));
        }
        const sw = document.createElement("ha-switch");
        sw.checked = _detailFieldOn(cur, key);
        sw.setAttribute("aria-label", this._t(labelKey));
        sw.addEventListener("change", () => {
          const updates = { [option]: sw.checked };
          if (legacy && legacy in (get() || {})) updates[legacy] = void 0;
          update(updates);
          if (onToggle) onToggle(key, sw.checked);
        });
        list.appendChild(this._el("div", {
          className: "toggle-row detail-field-row" + (unavailable ? " unavailable" : ""),
          "data-key": key
        }, [
          label,
          this._iconButton("mdi:arrow-up", "ed_move_up", i === 0, () => move(-1)),
          this._iconButton("mdi:arrow-down", "ed_move_down", i === order.length - 1, () => move(1)),
          sw
        ]));
      });
    };
    draw();
    return list;
  }
  // A section that opens: icon, title, chevron, and the settings inside.
  // Open or closed is remembered per section id.
  _buildEditorSection(sectionId, icon, titleKey, nodes) {
    const det = document.createElement("details");
    const isOpen = this._sectionOpen[sectionId] === true;
    if (isOpen) det.open = true;
    const sum = document.createElement("summary");
    const ico = document.createElement("ha-icon");
    ico.setAttribute("icon", icon);
    ico.style.cssText = "--mdc-icon-size:20px;width:20px;height:20px;flex-shrink:0;";
    const chevWrap = document.createElement("span");
    chevWrap.className = "sum-chevron";
    const chev = document.createElement("ha-icon");
    chev.setAttribute("icon", "mdi:chevron-down");
    chev.style.cssText = "--mdc-icon-size:20px;width:20px;height:20px;";
    chevWrap.appendChild(chev);
    sum.appendChild(ico);
    sum.appendChild(document.createTextNode(this._t(titleKey)));
    sum.appendChild(chevWrap);
    det.appendChild(sum);
    const content = document.createElement("div");
    content.className = "section-content";
    for (const n of nodes) if (n) content.appendChild(n);
    const wrap = document.createElement("div");
    wrap.appendChild(content);
    det.appendChild(wrap);
    sum.addEventListener("click", (e) => {
      e.preventDefault();
      if (det.open) {
        this._sectionOpen[sectionId] = false;
        this._saveSectionState();
        const h = wrap.offsetHeight;
        if (!h) {
          det.open = false;
          return;
        }
        wrap.style.cssText = `overflow:hidden;max-height:${h}px;`;
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            wrap.style.transition = "max-height 0.22s ease-in";
            wrap.style.maxHeight = "0";
            wrap.addEventListener("transitionend", () => {
              det.open = false;
              wrap.style.cssText = "";
            }, { once: true });
          });
        });
      } else {
        this._sectionOpen[sectionId] = true;
        this._saveSectionState();
        det.open = true;
        wrap.style.cssText = "overflow:hidden;max-height:0;";
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            wrap.style.transition = "max-height 0.28s ease-out";
            wrap.style.maxHeight = "800px";
            wrap.addEventListener("transitionend", () => {
              wrap.style.cssText = "";
            }, { once: true });
          });
        });
      }
    });
    return det;
  }
  // An icon-only button, e.g. the up/down arrows in the editor's lists.
  _iconButton(icon, titleKey, disabled, onClick) {
    const btn = this._el("button", { className: "icon-btn", type: "button", title: this._t(titleKey) });
    const ic = document.createElement("ha-icon");
    ic.setAttribute("icon", icon);
    btn.appendChild(ic);
    btn.disabled = disabled;
    btn.addEventListener("click", onClick);
    return btn;
  }
  _fireChanged() {
    this._ignoreNextSetConfig = true;
    this.dispatchEvent(new CustomEvent("config-changed", {
      detail: { config: this._config },
      bubbles: true,
      composed: true
    }));
  }
  // ── What an editor fills in ───────────────────────────────────────────────
  // What stands below the card title.
  _buildEditorBody() {
    return [];
  }
  // The lists and plans are known (and the config may need one of them).
  _afterListsLoaded() {
  }
};

// src/editors/list-editor.js
var HomeTasksCardEditor = class extends EditorBase {
  _buildDefaultsEditor(col) {
    const container = this._el("div", { className: "defaults-editor" });
    const target = this._sectionsTargetPayload(col);
    const key = this._sourceKeyForCol(col);
    if (!target) return container;
    const cached = this._listDefaults[key];
    if (cached) {
      this._renderDefaultsInto(container, col, cached);
      return container;
    }
    container.appendChild(this._el("span", { className: "hint", textContent: this._t("ed_loading") }));
    this._hass.callWS({ type: "home_tasks/get_defaults", ...target }).then((r) => {
      const d = r && r.defaults || {};
      this._listDefaults[key] = {
        assignees: [...d.assignees || (d.assignee ? [d.assignee] : [])],
        reminders: [...d.reminders || []],
        tags: [...d.tags || []],
        priority: d.priority ?? null,
        section_id: d.section_id || null,
        tag_catalog: [...d.tag_catalog || []],
        recurrence_reopen_lead: d.recurrence_reopen_lead || 0,
        recurrence_reopen_on_complete: d.recurrence_reopen_on_complete === true
      };
      this._renderDefaultsInto(container, col, this._listDefaults[key]);
    }).catch(() => {
      container.replaceChildren(
        this._el("span", { className: "hint", textContent: this._t("ed_defaults_load_failed") })
      );
    });
    return container;
  }
  // Whether this column's LIST takes part in the cross-list image pool.
  // Unlike the switches above this is not a card option: it belongs to the
  // list itself, so every card showing it behaves the same and the backend
  // can honour it for generations triggered anywhere.
  // What the background generation still has to do. Cancelling a job also
  // switches its list's automatic generation off - leaving it on would just
  // put the task back on the next scan and make the button look broken.
  // The queue runs without a dashboard, so the list has to remember that it
  // wants images, and the backend has to know which ai_task entity to use.
  async _syncAutoGenerate(col, on) {
    const target = col.entity_id ? { entity_id: col.entity_id } : { list_id: col.list_id };
    if (!target.entity_id && !target.list_id) return;
    try {
      const own = on ? imageSettingsForLists(this) : null;
      if (own) {
        await this._hass.callWS({ type: "home_tasks/sync_image_config", ...own });
      }
      const change = { auto_generate_images: on, ...own || {} };
      await this._hass.callWS({ type: "home_tasks/set_list_settings", ...target, ...change });
      const info = listInfoFor(this, col);
      if (info) Object.assign(info, change);
    } catch (e) {
      console.warn("Could not sync automatic image generation:", e);
    }
  }
  _buildQueuePanel() {
    const wrap = this._el("div", { className: "queue-panel" });
    const cancelBtn = (job) => {
      const btn = this._el("button", { className: "queue-cancel", textContent: "×" });
      btn.title = this._t("ed_queue_cancel");
      btn.addEventListener("click", async () => {
        btn.disabled = true;
        try {
          await this._hass.callWS({
            type: "home_tasks/cancel_image_queue",
            jobs: [{
              ...job.list_id ? { list_id: job.list_id } : {},
              ...job.entity_id ? { entity_id: job.entity_id } : {},
              task_id: job.task_id
            }]
          });
        } catch (e) {
        }
        load();
      });
      return btn;
    };
    const render = (current, jobs) => {
      wrap.innerHTML = "";
      if (!current && !jobs.length) {
        wrap.appendChild(this._el("div", {
          className: "hint",
          textContent: this._t("ed_queue_empty")
        }));
        return;
      }
      if (current) {
        const row = this._el("div", { className: "queue-row current" }, [
          this._el("span", { className: "queue-pos", textContent: "▶" }),
          this._el("span", { className: "queue-title", textContent: current.title || current.task_id }),
          this._el("span", { className: "queue-state", textContent: this._t("ed_queue_running") })
        ]);
        wrap.appendChild(row);
      }
      if (jobs.length) {
        wrap.appendChild(this._el("div", {
          className: "hint",
          textContent: this._t("ed_queue_pending", String(jobs.length))
        }));
      }
      jobs.forEach((job, i) => {
        const row = this._el("div", { className: "queue-row" }, [
          // Numbered so the order is not a guess: 1 is generated next.
          this._el("span", { className: "queue-pos", textContent: `${i + 1}.` }),
          this._el("span", { className: "queue-title", textContent: job.title || job.task_id })
        ]);
        row.appendChild(cancelBtn(job));
        wrap.appendChild(row);
      });
    };
    let timer = null;
    const stop = () => {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    };
    const load = async (scheduled = false) => {
      stop();
      if (scheduled && !wrap.isConnected) return;
      let current = null;
      let jobs = [];
      try {
        const r = await this._hass.callWS({ type: "home_tasks/get_image_queue" });
        current = r && r.current || null;
        jobs = r && r.queue || [];
      } catch (e) {
      }
      render(current, jobs);
      if ((current || jobs.length) && wrap.isConnected) {
        timer = setTimeout(() => load(true), 3e3);
      }
    };
    load();
    return wrap;
  }
  _buildListSettingToggle(col, key, labelKey, defaultOn) {
    const info = col.entity_id ? (this._externalLists || []).find((l) => l.entity_id === col.entity_id) : (this._lists || []).find((l) => l.id === col.list_id);
    const sw = document.createElement("ha-switch");
    sw.checked = info && info[key] !== void 0 ? info[key] !== false : defaultOn;
    sw.disabled = !info;
    sw.setAttribute("aria-label", this._t(labelKey));
    sw.addEventListener("change", async () => {
      const target = col.entity_id ? { entity_id: col.entity_id } : { list_id: col.list_id };
      try {
        await this._hass.callWS({
          type: "home_tasks/set_list_settings",
          ...target,
          [key]: sw.checked
        });
        if (info) info[key] = sw.checked;
      } catch (e) {
        sw.checked = !sw.checked;
      }
    });
    return this._el("div", { className: "toggle-row" }, [
      this._el("span", { className: "toggle-label", textContent: this._t(labelKey) }),
      sw
    ]);
  }
  // The order of the list's own todo entity - what Home Assistant's to-do
  // page, the phone and Assist show - in the card's sort modes. A setting of
  // the list, so it holds for every card; native lists only, a linked list's
  // entity belongs to its integration.
  _buildTodoSortField(col) {
    const info = (this._lists || []).find((l) => l.id === col.list_id);
    const select = this._el("select", { className: "editor-native-select" });
    const current = info && info.todo_sort || "manual";
    for (const mode of SORT_MODES) {
      const opt = this._el("option", { value: mode, textContent: this._t(`sort_${mode}`) });
      if (mode === current) opt.selected = true;
      select.appendChild(opt);
    }
    select.disabled = !info;
    select.addEventListener("change", async () => {
      const prev = info && info.todo_sort || "manual";
      try {
        await this._hass.callWS({ type: "home_tasks/set_list_settings", list_id: col.list_id, todo_sort: select.value });
        if (info) info.todo_sort = select.value;
      } catch (e) {
        select.value = prev;
      }
    });
    return this._el("div", { className: "todo-sort-field" }, [
      this._el("div", { className: "field-wrap" }, [
        select,
        this._el("span", { textContent: this._t("ed_todo_sort") })
      ]),
      this._el("span", { className: "hint", textContent: this._t("ed_todo_sort_hint") })
    ]);
  }
  // The list's "Reopen on completion" switch: a recurring task comes straight
  // back when ticked off, already due on its next occurrence.
  _buildReopenOnComplete(defaults, onChange) {
    const sw = document.createElement("ha-switch");
    sw.checked = defaults.recurrence_reopen_on_complete === true;
    sw.setAttribute("aria-label", this._t("ed_reopen_on_complete"));
    sw.addEventListener("change", () => {
      defaults.recurrence_reopen_on_complete = sw.checked;
      onChange(sw.checked);
    });
    return [
      this._el("div", { className: "toggle-row" }, [
        this._el("span", { className: "toggle-label", textContent: this._t("ed_reopen_on_complete") }),
        sw
      ]),
      this._el("span", { className: "hint", textContent: this._t("ed_reopen_on_complete_hint") })
    ];
  }
  // The list's "Reopen early": number + unit like the task's own field, but
  // with no interval to fit — a task starts its interval long enough for it.
  _buildDefaultLead(defaults, save) {
    const FACTORS = { minutes: 1, hours: 60, days: 1440 };
    const lead = defaults.recurrence_reopen_lead || 0;
    const units = ["hours", "days"];
    if (lead % 60) units.unshift("minutes");
    const pick = [...units].reverse().find((u) => lead % FACTORS[u] === 0);
    const maxIn = (u) => Math.floor(MAX_REOPEN_LEAD_MINUTES / FACTORS[u]);
    const input = this._el("input", { type: "number", value: String(lead / FACTORS[pick]) });
    input.min = 0;
    input.max = maxIn(pick);
    const unitSelect = this._el("select", { className: "editor-native-select" });
    for (const u of units) {
      const opt = this._el("option", { value: u, textContent: this._t(`rec_${u}`) });
      if (u === pick) opt.selected = true;
      unitSelect.appendChild(opt);
    }
    const commit = () => {
      const u = unitSelect.value;
      const n = Math.min(Math.max(0, parseInt(input.value, 10) || 0), maxIn(u));
      input.value = n;
      input.max = maxIn(u);
      if (n * FACTORS[u] === defaults.recurrence_reopen_lead) return;
      defaults.recurrence_reopen_lead = n * FACTORS[u];
      save({ recurrence_reopen_lead: defaults.recurrence_reopen_lead });
    };
    input.addEventListener("change", commit);
    unitSelect.addEventListener("change", commit);
    const spinUp = this._el("button", { className: "spin-btn spin-up", textContent: "▴", type: "button" });
    const spinDown = this._el("button", { className: "spin-btn spin-down", textContent: "▾", type: "button" });
    spinUp.addEventListener("click", () => {
      input.value = (parseInt(input.value, 10) || 0) + 1;
      commit();
    });
    spinDown.addEventListener("click", () => {
      input.value = (parseInt(input.value, 10) || 0) - 1;
      commit();
    });
    return [
      this._el("div", { className: "def-lead-row" }, [
        this._el("div", { className: "field-wrap" }, [
          input,
          this._el("span", { textContent: this._t("rec_lead_lbl") }),
          this._el("div", { className: "spin-btns" }, [spinUp, spinDown])
        ]),
        this._el("div", { className: "field-wrap" }, [
          unitSelect,
          this._el("span", { textContent: this._t("rec_unit_lbl") })
        ])
      ]),
      this._el("span", { className: "hint", textContent: this._t("ed_default_lead_hint") })
    ];
  }
  _renderDefaultsInto(container, col, defaults) {
    const target = this._sectionsTargetPayload(col);
    const key = this._sourceKeyForCol(col);
    const savedFlash = this._el("span", { className: "def-saved-flash" });
    let saving = false;
    let pending = null;
    let renderInto;
    const flush = () => {
      const patch = pending;
      pending = null;
      saving = true;
      this._hass.callWS({ type: "home_tasks/set_defaults", ...target, ...patch }).then((r) => {
        if (!pending) {
          const d = r && r.defaults || {};
          const norm = d.reminders || [];
          const normTags = d.tags || [];
          const normCatalog = d.tag_catalog || [];
          const normPeople = d.assignees || (d.assignee ? [d.assignee] : []);
          const changed = JSON.stringify(normPeople) !== JSON.stringify(defaults.assignees || []) || (d.priority ?? null) !== defaults.priority || (d.section_id || null) !== defaults.section_id || JSON.stringify(norm) !== JSON.stringify(defaults.reminders) || JSON.stringify(normTags) !== JSON.stringify(defaults.tags) || JSON.stringify(normCatalog) !== JSON.stringify(defaults.tag_catalog || []) || (d.recurrence_reopen_lead || 0) !== (defaults.recurrence_reopen_lead || 0) || d.recurrence_reopen_on_complete === true !== (defaults.recurrence_reopen_on_complete === true);
          defaults.recurrence_reopen_lead = d.recurrence_reopen_lead || 0;
          defaults.recurrence_reopen_on_complete = d.recurrence_reopen_on_complete === true;
          defaults.assignees = [...normPeople];
          defaults.priority = d.priority ?? null;
          defaults.section_id = d.section_id || null;
          defaults.reminders.splice(0, defaults.reminders.length, ...norm);
          defaults.tags.splice(0, defaults.tags.length, ...normTags);
          defaults.tag_catalog = [...normCatalog];
          if (changed) renderInto();
        }
        savedFlash.classList.remove("err");
        savedFlash.textContent = "✓ " + this._t("ed_defaults_saved");
        savedFlash.classList.add("show");
        clearTimeout(savedFlash._hideT);
        savedFlash._hideT = setTimeout(() => savedFlash.classList.remove("show"), 1500);
      }).catch(() => {
        clearTimeout(savedFlash._hideT);
        savedFlash.textContent = "✗ " + this._t("ed_defaults_save_failed");
        savedFlash.classList.add("err", "show");
        delete this._listDefaults[key];
      }).then(() => {
        saving = false;
        if (pending) flush();
      });
    };
    const save = (patch) => {
      pending = { ...pending || {}, ...patch };
      if (!saving) flush();
    };
    renderInto = () => {
      const known = key && this._listMeta[key] || { tags: [] };
      const kids = [];
      if (!defaults.tag_catalog) defaults.tag_catalog = [];
      kids.push(this._buildMultiSelect(
        this._t("ed_tag_catalog"),
        defaults.tag_catalog,
        known.tags,
        (vals) => {
          defaults.tag_catalog = vals.map((v) => String(v).trim().replace(/^#/, "").toLowerCase()).filter(Boolean);
          save({ tag_catalog: [...defaults.tag_catalog] });
        }
      ));
      kids.push(this._el("span", { className: "hint", textContent: this._t("ed_tag_catalog_hint") }));
      const ext = col.entity_id ? (this._externalLists || []).find((l) => l.entity_id === col.entity_id) : null;
      if (!ext?.capabilities?.can_sync_recurrence) {
        kids.push(...this._buildReopenOnComplete(defaults, (on) => {
          save({ recurrence_reopen_on_complete: on });
          renderInto();
        }));
      }
      if (!col.entity_id && !defaults.recurrence_reopen_on_complete) {
        kids.push(...this._buildDefaultLead(defaults, save));
      }
      const peopleField = this._buildPersonChips(
        this._t("ed_default_assignee"),
        [
          ...this._personOptions(defaults.assignees).filter((p) => p.value !== CURRENT_USER),
          { value: CURRENT_USER, label: this._t("ed_preset_current_user") }
        ],
        defaults.assignees,
        (people) => {
          defaults.assignees = people;
          save({ assignees: people });
        }
      );
      peopleField.querySelector(".group-label").appendChild(savedFlash);
      kids.push(peopleField);
      const prioritySelect = this._el("select", { className: "editor-native-select" });
      const priorityOptions = [["", "ed_default_none"], ["1", "pri_low"], ["2", "pri_medium"], ["3", "pri_high"]];
      if (col.five_priorities === true || (defaults.priority ?? 0) > 3) {
        priorityOptions.push(["4", "pri_urgent"], ["5", "pri_critical"]);
      }
      for (const [value, labelKey] of priorityOptions) {
        const opt = this._el("option", { value, textContent: this._t(labelKey) });
        if (String(defaults.priority ?? "") === value) opt.selected = true;
        prioritySelect.appendChild(opt);
      }
      prioritySelect.addEventListener("change", () => {
        defaults.priority = prioritySelect.value ? parseInt(prioritySelect.value, 10) : null;
        save({ priority: defaults.priority });
      });
      kids.push(this._el("div", { className: "field-wrap" }, [
        prioritySelect,
        this._el("span", { textContent: this._t("ed_default_priority") })
      ]));
      kids.push(this._buildMultiSelect(
        this._t("ed_default_tags"),
        defaults.tags,
        known.tags,
        (vals) => {
          defaults.tags.splice(0, defaults.tags.length, ...vals);
          save({ tags: [...defaults.tags] });
        }
      ));
      const sections = key && this._listSections[key] || [];
      if (sections.length) {
        const sectionSelect = this._el("select", { className: "editor-native-select" });
        const noSection = this._el("option", { value: "", textContent: this._t("ed_default_none") });
        if (!defaults.section_id) noSection.selected = true;
        sectionSelect.appendChild(noSection);
        for (const s of [...sections].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))) {
          const opt = this._el("option", { value: s.id, textContent: s.name });
          if (s.id === defaults.section_id) opt.selected = true;
          sectionSelect.appendChild(opt);
        }
        sectionSelect.addEventListener("change", () => {
          defaults.section_id = sectionSelect.value || null;
          save({ section_id: defaults.section_id });
        });
        kids.push(this._el("div", { className: "field-wrap" }, [
          sectionSelect,
          this._el("span", { textContent: this._t("ed_default_section") })
        ]));
      }
      defaults.reminders.forEach((offset, ri) => {
        const sel = this._el("select", { className: "editor-native-select" });
        for (const opt of reminderOffsetOptions(this, offset)) sel.appendChild(opt);
        sel.addEventListener("change", () => {
          defaults.reminders[ri] = parseInt(sel.value, 10);
          save({ reminders: [...defaults.reminders] });
        });
        const removeBtn = this._el("button", { className: "icon-btn del", textContent: "×", title: this._t("remove_reminder"), type: "button" });
        removeBtn.addEventListener("click", () => {
          defaults.reminders.splice(ri, 1);
          save({ reminders: [...defaults.reminders] });
          renderInto();
        });
        kids.push(this._el("div", { className: "def-reminder-row" }, [
          this._el("div", { className: "field-wrap" }, [sel, this._el("span", { textContent: this._t("reminder") })]),
          removeBtn
        ]));
      });
      if (defaults.reminders.length < MAX_REMINDERS) {
        const addBtn = this._el("button", { className: "add-section-btn", textContent: this._t("rem_add"), type: "button" });
        addBtn.addEventListener("click", () => {
          defaults.reminders.push(nextFreeReminderOffset(new Set(defaults.reminders)));
          save({ reminders: [...defaults.reminders] });
          renderInto();
        });
        kids.push(addBtn);
      }
      container.replaceChildren(...kids);
    };
    renderInto();
  }
  _sourceKeyForCol(col) {
    if (!col) return null;
    if (col.entity_id) return `ext:${col.entity_id}`;
    if (col.list_id) return col.list_id;
    return null;
  }
  _sectionsTargetPayload(col) {
    if (col.entity_id) return { entity_id: col.entity_id };
    if (col.list_id) return { list_id: col.list_id };
    return null;
  }
  async _loadSectionsFor(col) {
    const target = this._sectionsTargetPayload(col);
    if (!target) return [];
    const key = this._sourceKeyForCol(col);
    try {
      const r = await this._hass.callWS({ type: "home_tasks/get_sections", ...target });
      const arr = r && r.sections || [];
      this._listSections[key] = arr;
      return arr;
    } catch (e) {
      this._listSections[key] = [];
      return [];
    }
  }
  // Fetch the column's tasks once to derive the tag + assignee-name sets used
  // as autocomplete suggestions in the preset-filter multi-selects. Cached per
  // source key like _listSections; missing/empty is fine (free-text entry).
  async _loadMetaFor(col) {
    const key = this._sourceKeyForCol(col);
    if (!key) return { tags: [], persons: [] };
    try {
      let tasks = [];
      if (col.entity_id) {
        const r = await this._hass.callWS({ type: "home_tasks/get_external_tasks", entity_id: col.entity_id });
        tasks = r && r.tasks || [];
      } else if (col.list_id) {
        const r = await this._hass.callWS({ type: "home_tasks/get_tasks", list_id: col.list_id });
        tasks = r && r.tasks || [];
      }
      const tags = /* @__PURE__ */ new Set();
      const persons = /* @__PURE__ */ new Set();
      for (const t of tasks) {
        for (const tag of t.tags || []) tags.add(tag);
        for (const p of _assignees(t)) persons.add(p);
      }
      const personOpts = [...persons].sort().map((v) => ({
        value: v,
        label: this._hass?.states?.[v]?.attributes?.friendly_name || v
      }));
      this._listMeta[key] = { tags: [...tags].sort(), persons: personOpts };
    } catch (e) {
      this._listMeta[key] = { tags: [], persons: [] };
    }
    return this._listMeta[key];
  }
  async _wsCallSection(col, type, extra = {}) {
    const target = this._sectionsTargetPayload(col);
    if (!target) throw new Error("No list selected");
    return this._hass.callWS({ type, ...target, ...extra });
  }
  setConfig(config) {
    if (config.list_id && !config.columns) {
      const { type, columns: _c, ...colConfig } = config;
      config = { ...type ? { type } : {}, columns: [colConfig] };
    }
    if (!config.columns || !Array.isArray(config.columns) || config.columns.length === 0) {
      config = { ...config, columns: [{}] };
    }
    config = {
      ...config,
      columns: config.columns.map(({ type: _t, ...col }) => col)
    };
    this._config = { ...config };
    if (this._editorTab >= this._config.columns.length) {
      this._editorTab = this._config.columns.length - 1;
    }
    if (this._ignoreNextSetConfig) {
      this._ignoreNextSetConfig = false;
      return;
    }
    if (this._listsLoaded) {
      this._render();
    }
  }
  _clearCodeState() {
    this._editorCodeMode = {};
  }
  // The card-level ai_task entity and prompt prefix, rendered inside the
  // column's Images section. Card-level, but shown where images are.
  _buildImgGenForm() {
    const imgGen = this._config.image_generation || {};
    const form = document.createElement("ha-form");
    form.hass = this._hass;
    form.data = { entity_id: imgGen.entity_id || "", prompt_prefix: imgGen.prompt_prefix || "" };
    form.schema = [
      {
        name: "entity_id",
        selector: { entity: { domain: ["ai_task"] } }
      },
      {
        name: "prompt_prefix",
        selector: { text: {} }
      }
    ];
    form.computeLabel = (schema) => schema.name === "entity_id" ? this._t("ed_ai_image_entity") : schema.name === "prompt_prefix" ? this._t("ed_ai_prompt_prefix") : schema.name;
    let touched = false;
    for (const type of ["pointerdown", "keydown", "focusin"]) {
      form.addEventListener(type, () => {
        touched = true;
      });
    }
    form.addEventListener("value-changed", (e) => {
      if (!touched) return;
      const val = e.detail?.value;
      if (!val || typeof val !== "object") return;
      const current = this._config.image_generation || {};
      const next = { ...current };
      for (const key of ["entity_id", "prompt_prefix"]) {
        if (!(key in val)) continue;
        if (val[key]) next[key] = val[key];
        else delete next[key];
      }
      if (JSON.stringify(next) === JSON.stringify(current)) return;
      this._config = { ...this._config, image_generation: Object.keys(next).length ? next : void 0 };
      this._fireChanged();
    });
    return form;
  }
  _buildCodeEditor(tabIdx) {
    const col = this._config.columns[tabIdx] || {};
    const editor = document.createElement("ha-yaml-editor");
    editor.defaultValue = col;
    editor.addEventListener("value-changed", (e) => {
      const val = e.detail.value;
      if (val !== void 0 && typeof val === "object" && !Array.isArray(val)) {
        const { type: _t, ...stripped } = val;
        const newCols = [...this._config.columns];
        newCols[tabIdx] = stripped;
        this._config = { ...this._config, columns: newCols };
        this._fireChanged();
      }
    });
    return editor;
  }
  _buildVisualEditor(tabIdx) {
    const col = this._config.columns[tabIdx] || {};
    const updateCol = (updates) => {
      const newCols = [...this._config.columns];
      newCols[tabIdx] = { ...newCols[tabIdx], ...updates };
      this._config = { ...this._config, columns: newCols };
      this._fireChanged();
    };
    const groupLabel = (key) => this._el("div", { className: "group-label" }, [
      this._el("span", { textContent: this._t(key) })
    ]);
    const makeSelect = (labelKey, options, currentVal, onChange) => {
      const sel = document.createElement("select");
      sel.className = "editor-native-select";
      for (const [val, key] of options) {
        const opt = document.createElement("option");
        opt.value = val;
        opt.textContent = this._t(key);
        if (val === currentVal) opt.selected = true;
        sel.appendChild(opt);
      }
      sel.addEventListener("change", () => onChange(sel.value));
      return this._el("div", { className: "field-wrap" }, [
        sel,
        this._el("span", { textContent: this._t(labelKey) })
      ]);
    };
    const personMode = (which) => {
      const current = (this._config.columns || [])[tabIdx] || {};
      const chosen = which === "badge" ? current.person_badge : current.person_filter;
      if (["off", "picture", "name", "both"].includes(chosen)) return chosen;
      const chipOn = which === "badge" ? current.badge_person !== false : current.show_person_chips !== false;
      const picture = current.show_person_avatar === true;
      if (!chipOn) return picture ? "picture" : "off";
      return picture ? "both" : "name";
    };
    const makePersonSelect = (which) => makeSelect(
      which === "badge" ? "ed_badge_person" : "ed_show_person_chips",
      [
        ["off", "ed_person_off"],
        ["picture", "ed_show_person_avatar"],
        ["name", "ed_person_name"],
        ["both", "ed_person_both"]
      ],
      personMode(which),
      (val) => updateCol({
        person_badge: which === "badge" ? val : personMode("badge"),
        person_filter: which === "filter" ? val : personMode("filter"),
        badge_person: void 0,
        show_person_chips: void 0,
        show_person_avatar: void 0
      })
    );
    const listSelect = document.createElement("select");
    listSelect.className = "editor-native-select";
    const currentSource = col.entity_id ? `ext:${col.entity_id}` : col.list_id || "";
    if (!col.list_id && !col.entity_id) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "—";
      opt.selected = true;
      listSelect.appendChild(opt);
    }
    for (const l of this._lists) {
      const opt = document.createElement("option");
      opt.value = l.id;
      opt.textContent = l.name;
      if (l.id === col.list_id && !col.entity_id) opt.selected = true;
      listSelect.appendChild(opt);
    }
    if (this._externalLists && this._externalLists.length > 0) {
      const optGroup = document.createElement("optgroup");
      optGroup.label = this._t("ed_external_lists") || "External";
      for (const el of this._externalLists) {
        const opt = document.createElement("option");
        opt.value = `ext:${el.entity_id}`;
        opt.textContent = `${el.name} ↗`;
        if (col.entity_id === el.entity_id) opt.selected = true;
        optGroup.appendChild(opt);
      }
      listSelect.appendChild(optGroup);
    }
    listSelect.addEventListener("change", () => {
      const val = listSelect.value || "";
      if (val.startsWith("ext:")) {
        const entityId = val.slice(4);
        const extList = (this._externalLists || []).find((l) => l.entity_id === entityId);
        const features = extList?.supported_features || 0;
        const caps = extList?.capabilities || {};
        const HAS_DUE = listSupportsDue(extList);
        const HAS_DESC = !!(features & TODO_FEATURE.SET_DESCRIPTION);
        updateCol({
          entity_id: entityId,
          list_id: void 0,
          default_sort: "manual",
          show_due_date: HAS_DUE,
          show_notes: HAS_DESC || !!caps.can_sync_description,
          show_priority: !!caps.can_sync_priority,
          show_tags: !!caps.can_sync_labels,
          show_sub_tasks: !!caps.can_sync_sub_items,
          show_assigned_person: !!caps.can_sync_assignee,
          show_reminders: HAS_DUE,
          show_recurrence: !!caps.can_sync_recurrence,
          show_history: false
        });
        this._render();
      } else {
        updateCol({
          list_id: val || void 0,
          entity_id: void 0,
          default_sort: "manual",
          show_due_date: true,
          show_notes: true,
          show_priority: true,
          show_tags: true,
          show_sub_tasks: true,
          show_assigned_person: true,
          show_reminders: true,
          show_recurrence: true,
          show_history: void 0
          // default off for native too
        });
        this._render();
      }
    });
    const titleInput = this._editorText(
      "ed_title",
      "ed_title_placeholder",
      "column-title-input",
      col.title,
      (value) => updateCol({ title: value || void 0 })
    );
    const iconPicker = document.createElement("ha-icon-picker");
    iconPicker.label = this._t("ed_icon");
    iconPicker.value = col.icon || "";
    iconPicker.addEventListener("value-changed", (e) => updateCol({ icon: e.detail.value || void 0 }));
    const filterOptions = [["all", "filter_all"], ["open", "filter_open"], ["done", "filter_done"]];
    if (col.show_due_soon_filter === true) {
      filterOptions.push(["due_soon", "filter_due_soon"]);
    }
    if (col.show_overdue_filter === true) {
      filterOptions.push(["overdue", "filter_overdue"]);
    }
    const filterField = makeSelect(
      "ed_default_filter",
      filterOptions,
      col.default_filter || "all",
      (val) => {
        if (val !== (col.default_filter || "all")) updateCol({ default_filter: val });
      }
    );
    const sortField = makeSelect(
      "ed_default_sort",
      SORT_MODES.map((mode) => [mode, `sort_${mode}`]),
      col.default_sort || "manual",
      (val) => {
        if (val !== (col.default_sort || "manual")) updateCol({ default_sort: val });
      }
    );
    const makeToggle = (_id, labelKey, configKey, defaultOn = true, onChange = null) => {
      const checked = defaultOn ? col[configKey] !== false : col[configKey] === true;
      const sw = document.createElement("ha-switch");
      sw.checked = checked;
      sw.setAttribute("aria-label", this._t(labelKey));
      sw.addEventListener("change", () => {
        updateCol({ [configKey]: sw.checked });
        if (onChange) onChange(sw.checked);
      });
      return this._el("div", { className: "toggle-row" }, [
        this._el("span", { className: "toggle-label", textContent: this._t(labelKey) }),
        sw
      ]);
    };
    const hint = this._newEntryLink() || this._el("span", { className: "hint", textContent: this._t("ed_hint") });
    const makeSection = (...args) => this._buildEditorSection(...args);
    const updateFilters = (patch) => {
      const live = this._config.columns[tabIdx] || {};
      const filters = { ...live.filters || {}, ...patch };
      for (const k of Object.keys(filters)) {
        const v = filters[k];
        if (v == null || Array.isArray(v) && v.length === 0) delete filters[k];
      }
      updateCol({ filters: Object.keys(filters).length ? filters : void 0 });
    };
    const metaKey = this._sourceKeyForCol(col);
    if (metaKey && this._listMeta[metaKey] === void 0) {
      this._loadMetaFor(col).then(() => this._render());
    }
    const meta = metaKey && this._listMeta[metaKey] || { tags: [], persons: [] };
    const dueSoonToggle = (() => {
      const sw = document.createElement("ha-switch");
      sw.checked = col.show_due_soon_filter === true;
      sw.setAttribute("aria-label", this._t("ed_show_due_soon_filter"));
      sw.addEventListener("change", () => {
        const updates = { show_due_soon_filter: sw.checked };
        if (!sw.checked && col.default_filter === "due_soon") updates.default_filter = "all";
        updateCol(updates);
        this._render();
      });
      return this._el("div", { className: "toggle-row" }, [
        this._el("span", { className: "toggle-label", textContent: this._t("ed_show_due_soon_filter") }),
        sw
      ]);
    })();
    const overdueToggle = (() => {
      const sw = document.createElement("ha-switch");
      sw.checked = col.show_overdue_filter === true;
      sw.setAttribute("aria-label", this._t("ed_show_overdue_filter"));
      sw.addEventListener("change", () => {
        const updates = { show_overdue_filter: sw.checked };
        if (!sw.checked && col.default_filter === "overdue") updates.default_filter = "all";
        updateCol(updates);
        this._render();
      });
      return this._el("div", { className: "toggle-row" }, [
        this._el("span", { className: "toggle-label", textContent: this._t("ed_show_overdue_filter") }),
        sw
      ]);
    })();
    const dueSoonDetail = col.show_due_soon_filter === true ? [(() => {
      const daysInput = this._el("input", { type: "number", value: col.due_soon_days ?? 7 });
      daysInput.min = 0;
      daysInput.max = 90;
      const clampDays = (n) => Math.max(0, Math.min(90, Number.isNaN(n) ? 7 : n));
      daysInput.addEventListener("change", () => {
        const v = clampDays(parseInt(daysInput.value, 10));
        daysInput.value = v;
        updateCol({ due_soon_days: v });
      });
      const spinUp = this._el("button", { className: "spin-btn spin-up", textContent: "▴", type: "button" });
      const spinDown = this._el("button", { className: "spin-btn spin-down", textContent: "▾", type: "button" });
      spinUp.addEventListener("click", () => {
        daysInput.value = clampDays(parseInt(daysInput.value, 10)) + 1;
        daysInput.dispatchEvent(new Event("change"));
      });
      spinDown.addEventListener("click", () => {
        daysInput.value = clampDays(parseInt(daysInput.value, 10)) - 1;
        daysInput.dispatchEvent(new Event("change"));
      });
      return this._el("div", { className: "field-wrap inline" }, [
        daysInput,
        this._el("span", { textContent: this._t("ed_due_soon_days") }),
        this._el("div", { className: "spin-btns" }, [spinUp, spinDown])
      ]);
    })(), makeToggle("hide-overdue", "ed_hide_overdue", "hide_overdue", false)] : [];
    const offeredPersons = (() => {
      const people = this._personOptions(col.hidden_persons);
      const hidden = new Set(col.hidden_persons || []);
      const field = this._buildPersonChips(
        this._t("ed_offered_persons"),
        people,
        people.filter((p) => !hidden.has(p.value)).map((p) => p.value),
        (on) => {
          const off = people.map((p) => p.value).filter((v) => !on.includes(v)).sort();
          updateCol({ hidden_persons: off.length ? off : void 0 });
        },
        {
          hint: this._t("ed_offered_persons_hint"),
          // At least one person stays selectable: with none, the task
          // details would show an empty assignee row.
          keep: (on) => on.some((v) => this._hass?.states?.[v])
        }
      );
      if (col.show_assigned_person === false) field.style.display = "none";
      return field;
    })();
    const imagesToggle = makeToggle("show-images", "ed_show_images", "show_images", false, (on) => {
      const twin = detailFields.querySelector('.detail-field-row[data-key="images"] ha-switch');
      if (twin) twin.checked = on;
    });
    const listSections = this._listSections[this._sourceKeyForCol(col)];
    const detailFields = this._buildDetailFieldList({
      get: () => this._config.columns[tabIdx] || {},
      update: updateCol,
      // Section only shows in the details once the list has sections.
      noSections: Array.isArray(listSections) && listSections.length === 0,
      onToggle: (key, on) => {
        if (key === "person") offeredPersons.style.display = on ? "" : "none";
        if (key === "images") imagesToggle.querySelector("ha-switch").checked = on;
      }
    });
    return this._el("div", { className: "visual-editor" }, [
      this._el("div", { className: "field" }, [
        this._el("div", { className: "field-wrap" }, [listSelect, this._el("span", { textContent: this._t("ed_list") })]),
        hint
      ]),
      makeSection("view", "mdi:eye", "ed_sec_view", [
        // Two dozen switches in one grid meant reading every label to find
        // the one you wanted, and two of them said "person". Three groups
        // by where the effect shows up: the card as a whole, its header,
        // the task rows.
        groupLabel("ed_group_card"),
        makeSelect(
          "ed_view_mode",
          [["list", "ed_view_mode_list"], ["tiles", "ed_view_mode_tiles"]],
          col.view_mode || "list",
          (val) => {
            updateCol({ view_mode: val === "list" ? void 0 : val });
            this._render();
          }
        ),
        ...col.view_mode === "tiles" ? [this._el("div", { className: "hint", textContent: this._t("ed_tile_help"), style: "white-space:pre-line" })] : [],
        col.view_mode === "tiles" ? makeSelect(
          "ed_tile_size",
          [
            ["small", "ed_tile_size_small"],
            ["compact", "ed_tile_size_compact"],
            ["medium", "ed_tile_size_medium"],
            ["large", "ed_tile_size_large"],
            // A width in px set in YAML: shown as itself, kept unless changed.
            ..._tileMinWidth(col) && !_TILE_SIZES[col.tile_size] ? [[String(col.tile_size), `${_tileMinWidth(col)} px`]] : []
          ],
          // Medium is the default: unset (or unknown) shows as it.
          _tileMinWidth(col) ? String(col.tile_size) : "medium",
          (val) => updateCol({ tile_size: val === "medium" ? void 0 : _TILE_SIZES[val] ? val : parseInt(val, 10) })
        ) : makeSelect(
          "ed_list_columns",
          [["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"]],
          String(col.list_columns || 1),
          (val) => updateCol({ list_columns: val === "1" ? void 0 : parseInt(val, 10) })
        ),
        this._el("div", { className: "toggle-grid" }, [
          makeToggle("compact", "ed_compact", "compact", false),
          ...col.view_mode !== "tiles" ? [(() => {
            const toggle = makeToggle("hide-empty-sections", "ed_hide_empty_sections", "hide_empty_sections", false);
            toggle.style.gridColumn = "1 / -1";
            return toggle;
          })()] : []
        ]),
        ...col.view_mode !== "tiles" ? [this._el("div", { className: "hint", textContent: this._t("ed_hide_empty_sections_hint") })] : [],
        this._el("div", { className: "field" }, [(() => {
          const curMh = Number(col.max_height);
          const mhInput = this._el("input", { type: "number", value: Number.isFinite(curMh) && curMh > 0 ? Math.round(curMh) : "" });
          mhInput.min = 0;
          mhInput.step = 10;
          mhInput.placeholder = "0";
          mhInput.addEventListener("change", () => {
            const v = parseInt(mhInput.value, 10);
            const valid = Number.isFinite(v) && v > 0;
            mhInput.value = valid ? v : "";
            updateCol({ max_height: valid ? v : void 0 });
          });
          return this._el("div", { className: "field-wrap" }, [
            mhInput,
            this._el("span", { textContent: this._t("ed_max_height") })
          ]);
        })()]),
        groupLabel("ed_group_header"),
        this._el("div", { className: "field" }, [titleInput]),
        this._el("div", { className: "field" }, [iconPicker]),
        this._el("div", { className: "toggle-grid" }, [
          makeToggle("show-title", "ed_show_title", "show_title", true),
          makeToggle("show-progress", "ed_show_progress", "show_progress", true),
          makeToggle("show-add-task", "ed_show_add_task", "show_add_task", true),
          // On/off switch for the live search in the add-task field.
          makeToggle("task-search", "ed_task_search", "show_task_search", true),
          makeToggle("show-add-due", "ed_show_add_due", "show_add_due", false),
          makeToggle("show-voice", "ed_show_voice", "show_voice", true),
          makeToggle("show-add-details", "ed_show_add_details", "show_add_details", false),
          makeToggle("show-sort", "ed_show_sort", "show_sort", true),
          makeToggle("show-filters", "ed_show_filters", "show_filters", true),
          makeToggle("show-tag-chips", "ed_show_tag_chips", "show_tag_chips", true)
        ]),
        makePersonSelect("filter"),
        groupLabel("ed_group_tasks"),
        this._el("div", { className: "toggle-grid" }, [
          makeToggle("badge-priority", "ed_badge_priority", "badge_priority", true),
          makeToggle("badge-progress", "ed_badge_progress", "badge_progress", true),
          makeToggle("badge-due", "ed_badge_due", "badge_due", true),
          makeToggle("badge-recurrence", "ed_badge_recurrence", "badge_recurrence", true),
          makeToggle("badge-tags", "ed_badge_tags", "badge_tags", true),
          makeToggle("badge-reminders", "ed_badge_reminders", "badge_reminders", true),
          makeToggle("auto-delete", "ed_auto_delete", "auto_delete_completed", false),
          makeToggle("confirm-complete", "ed_confirm_complete", "confirm_complete", false),
          ...col.view_mode === "tiles" ? [makeToggle("show-tile-title", "ed_show_tile_title", "show_tile_title", true)] : [makeToggle("tap-to-complete", "ed_tap_to_complete", "tap_to_complete", false)]
        ]),
        makePersonSelect("badge")
      ]),
      makeSection("defaults", "mdi:account-check-outline", "ed_sec_defaults", [
        sortField,
        makeToggle("overdue-first", "ed_overdue_first", "overdue_first", false),
        ...col.list_id && !col.entity_id ? [this._buildTodoSortField(col)] : [],
        // Defaults live with the list, native or external, so they apply
        // however the task is created - card, voice, service or todo entity.
        this._buildDefaultsEditor(col)
      ]),
      makeSection("filters", "mdi:filter-variant", "ed_sec_filters", [
        filterField,
        dueSoonToggle,
        ...dueSoonDetail,
        overdueToggle,
        this._buildPersonChips(
          this._t("ed_preset_assignees"),
          // Linked lists can name people Home Assistant doesn't know (a
          // Todoist collaborator), so the list's own assignees come too.
          // "Unassigned" comes last (issue #93).
          // "Current user" stands for whoever views the dashboard.
          [
            ...this._personOptions([...meta.persons.map((p) => p.value), ...col.filters?.assignees || []]).filter((p) => p.value !== UNASSIGNED && p.value !== CURRENT_USER),
            { value: CURRENT_USER, label: this._t("ed_preset_current_user") },
            { value: UNASSIGNED, label: this._t("ed_preset_unassigned") }
          ],
          col.filters?.assignees || [],
          (vals) => updateFilters({ assignees: vals })
        ),
        this._buildMultiSelect(
          this._t("ed_preset_labels"),
          col.filters?.labels || [],
          meta.tags,
          (vals) => updateFilters({ labels: vals })
        )
      ]),
      makeSection(
        "visibility",
        "mdi:eye-check-outline",
        "ed_sec_visibility",
        this._buildVisibilityEditor(tabIdx, updateCol)
      ),
      makeSection("config", "mdi:tune", "ed_sec_display", [
        detailFields,
        makeToggle("show-move", "ed_show_move", "show_move", true),
        // Which priority buttons the details offer: a feature of the task
        // here, not a default for new tasks.
        makeToggle("five-priorities", "ed_five_priorities", "five_priorities", false),
        offeredPersons
      ]),
      this._buildSectionsEditor(col),
      makeSection("images", "mdi:image-multiple", "ed_sec_images", [
        this._el("div", { className: "toggle-grid" }, [
          imagesToggle,
          // Also tells the integration to generate for this list when no
          // dashboard is open - one switch, both behaviours.
          makeToggle("auto-image", "ed_auto_image", "auto_generate_image", false, (on) => {
            this._syncAutoGenerate(col, on);
            this._render();
          }),
          ...col.list_id || col.entity_id ? [this._buildListSettingToggle(col, "share_images", "ed_share_images", true)] : []
        ]),
        ...col.list_id || col.entity_id ? [this._el("div", { className: "hint", textContent: this._t("ed_share_images_hint") })] : [],
        this._buildImgGenForm(),
        this._el("div", { className: "hint", textContent: this._t("ed_ai_image_hint") }),
        // Only worth showing once the list actually asks for background
        // generation - otherwise "nothing waiting" is a sentence without a
        // subject.
        ...(col.list_id || col.entity_id) && col.auto_generate_image === true ? [
          this._el("label", { textContent: this._t("ed_queue_title") }),
          this._buildQueuePanel()
        ] : []
      ])
    ]);
  }
  // The column's visibility conditions, set as a card's own are: with Home
  // Assistant's Visibility editor, the one under a card's Visibility tab. It
  // is defined wherever Home Assistant's card editor is open; until it is, or
  // where something in the list is no condition it can show, the conditions
  // are edited as YAML.
  _buildVisibilityEditor(tabIdx, updateCol) {
    const col = this._config.columns[tabIdx] || {};
    const raw = col.visibility;
    const list = raw == null ? [] : Array.isArray(raw) ? raw : [raw];
    const allConditions = (items) => items.every((c) => {
      if (typeof c !== "object" || c === null || Array.isArray(c)) return false;
      if (c.conditions == null) return true;
      return allConditions(Array.isArray(c.conditions) ? c.conditions : [c.conditions]);
    });
    const save = (value) => {
      const next = Array.isArray(value) && value.length ? value : void 0;
      if (JSON.stringify(next) === JSON.stringify(this._config.columns[tabIdx]?.visibility)) return;
      updateCol({ visibility: next });
    };
    const nodes = [this._el("div", { className: "hint", textContent: this._t("ed_visibility_hint") })];
    const Editor = customElements.get("ha-card-conditions-editor");
    if (Editor && allConditions(list)) {
      const ed = document.createElement("ha-card-conditions-editor");
      ed.hass = this._hass;
      ed.conditions = list;
      ed.addEventListener("value-changed", (e) => {
        e.stopPropagation();
        const value = e.detail?.value;
        if (!Array.isArray(value)) return;
        ed.conditions = value;
        save(value);
      });
      nodes.push(ed);
      return nodes;
    }
    if (!Editor && !this._waitingForConditionsEditor && customElements.whenDefined) {
      this._waitingForConditionsEditor = true;
      customElements.whenDefined("ha-card-conditions-editor").then(() => {
        this._waitingForConditionsEditor = false;
        if (this.isConnected) this._render();
      });
    }
    const yaml = document.createElement("ha-yaml-editor");
    yaml.defaultValue = list;
    yaml.addEventListener("value-changed", (e) => {
      e.stopPropagation();
      if (e.detail?.isValid === false) return;
      const value = e.detail?.value;
      const empty = value == null || typeof value === "object" && !Array.isArray(value) && Object.keys(value).length === 0;
      if (empty) save([]);
      else if (Array.isArray(value) && allConditions(value)) save(value);
      else if (typeof value === "object" && allConditions([value])) save([value]);
    });
    nodes.push(yaml);
    return nodes;
  }
  // Everyone Home Assistant knows as a person, plus *extra* values that are
  // not one (a removed person, a provider's collaborator), named as stored.
  _personOptions(extra = []) {
    const people = personEntries(this._hass);
    for (const v of extra || []) {
      if (v && !people.some((p) => p.value === v)) {
        people.push({ value: v, label: String(v).replace(/^person\./, "") });
      }
    }
    return people;
  }
  // A row of person chips, any number on - the editor's counterpart of the
  // assignee chips in the task details. onChange gets who is on in the order
  // they were switched on, as there (the first is a default's primary);
  // *keep* can refuse a change (returns false).
  _buildPersonChips(labelText, options, selected, onChange, { hint = null, keep = null } = {}) {
    let on = [...selected || []];
    const row = this._el("div", { className: "assignee-chip-row" });
    for (const { value, label } of options) {
      const chip = this._el("button", { className: "assignee-chip", textContent: label });
      chip.type = "button";
      const mark = () => {
        chip.classList.toggle("active", on.includes(value));
        chip.setAttribute("aria-pressed", String(on.includes(value)));
      };
      mark();
      chip.addEventListener("click", () => {
        const next = on.includes(value) ? on.filter((v) => v !== value) : [...on, value];
        if (keep && !keep(next)) return;
        on = next;
        mark();
        onChange([...on]);
      });
      row.appendChild(chip);
    }
    const kids = [this._el("div", { className: "group-label", textContent: labelText }), row];
    if (hint) kids.push(this._el("div", { className: "hint", textContent: hint }));
    return this._el("div", { className: "field" }, kids);
  }
  // Chip multi-select: removable chips for the selected values plus a text
  // input with datalist autocomplete from `suggestions`. Free-text entry is
  // allowed (Enter / comma / blur), so a value can be preset even when no
  // task currently uses it. Renders fine with zero suggestions.
  //
  // `suggestions` items are plain strings or {value,label} objects. Chips and
  // the datalist show the label; the stored value (e.g. a `person.*` entity
  // id) is what the filter matches — so the editor can show "Ben" while the
  // config keeps `person.ben`.
  _buildMultiSelect(labelText, currentValues, suggestions, onChange) {
    const values = Array.isArray(currentValues) ? currentValues.slice() : [];
    const opts = (suggestions || []).map((s) => s && typeof s === "object" ? { value: s.value, label: s.label || s.value } : { value: s, label: s });
    const labelOf = (v) => {
      const o = opts.find((o2) => o2.value === v);
      return o ? o.label : v;
    };
    const valueOf = (typed) => {
      const o = opts.find((o2) => o2.label === typed || o2.value === typed);
      return o ? o.value : typed;
    };
    const dlId = "ms-dl-" + Math.random().toString(36).slice(2, 9);
    const input = this._el("input", { className: "ms-input", type: "text", list: dlId, placeholder: this._t("ed_ms_add") });
    const chipBox = this._el("div", { className: "ms-chips" });
    const datalist = document.createElement("datalist");
    datalist.id = dlId;
    for (const o of opts) {
      const opt = document.createElement("option");
      opt.value = o.label;
      datalist.appendChild(opt);
    }
    const renderChips = () => {
      chipBox.innerHTML = "";
      for (const v of values) {
        const x = this._el("button", { className: "ms-chip-x", type: "button", textContent: "×" });
        x.addEventListener("click", () => {
          const i = values.indexOf(v);
          if (i < 0) return;
          values.splice(i, 1);
          renderChips();
          onChange(values.slice());
          input.focus();
        });
        chipBox.appendChild(this._el("span", { className: "ms-chip" }, [
          this._el("span", { textContent: labelOf(v) }),
          x
        ]));
      }
      chipBox.appendChild(input);
    };
    const addValue = (raw) => {
      const typed = (raw || "").trim();
      input.value = "";
      if (!typed) return;
      const v = valueOf(typed);
      if (values.includes(v)) return;
      values.push(v);
      renderChips();
      onChange(values.slice());
      input.focus();
    };
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === ",") {
        e.preventDefault();
        addValue(input.value);
      } else if (e.key === "Backspace" && !input.value && values.length) {
        values.pop();
        renderChips();
        onChange(values.slice());
      }
    });
    input.addEventListener("blur", () => {
      if (input.value.trim()) addValue(input.value);
    });
    renderChips();
    return this._el("div", { className: "field-wrap" }, [
      chipBox,
      this._el("span", { textContent: labelText }),
      datalist
    ]);
  }
  _buildSectionsEditor(col) {
    const key = this._sourceKeyForCol(col);
    const cached = key ? this._listSections[key] : null;
    if (!key) {
      return this._el("div", { className: "field" }, [
        this._el("span", { className: "hint", textContent: this._t("ed_sections_select_list_hint") })
      ]);
    }
    const list = (cached || []).slice().sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    const det = document.createElement("details");
    if (this._sectionOpen.sections) det.open = true;
    const sum = document.createElement("summary");
    const ico = document.createElement("ha-icon");
    ico.setAttribute("icon", "mdi:folder-multiple");
    ico.style.cssText = "--mdc-icon-size:20px;width:20px;height:20px;flex-shrink:0;";
    const chevWrap = document.createElement("span");
    chevWrap.className = "sum-chevron";
    const chev = document.createElement("ha-icon");
    chev.setAttribute("icon", "mdi:chevron-down");
    chev.style.cssText = "--mdc-icon-size:20px;width:20px;height:20px;";
    chevWrap.appendChild(chev);
    sum.appendChild(ico);
    sum.appendChild(document.createTextNode(this._t("ed_sec_sections")));
    sum.appendChild(chevWrap);
    sum.addEventListener("click", () => {
      this._sectionOpen.sections = !det.open;
      this._saveSectionState();
    });
    det.appendChild(sum);
    const content = document.createElement("div");
    content.className = "section-content";
    if (cached === null || cached === void 0) {
      this._loadSectionsFor(col).then(() => this._render());
      content.appendChild(this._el("span", { className: "hint", textContent: this._t("ed_loading") || "…" }));
    } else if (list.length === 0) {
      content.appendChild(this._el("span", { className: "hint", textContent: this._t("ed_sections_empty") }));
    }
    for (let i = 0; i < list.length; i++) {
      const section = list[i];
      const row = this._el("div", { className: "sections-editor-row" });
      const upBtn = this._iconButton("mdi:arrow-up", "ed_move_up", i === 0, async () => {
        if (i === 0) return;
        const ids = list.map((s) => s.id);
        [ids[i - 1], ids[i]] = [ids[i], ids[i - 1]];
        await this._wsCallSection(col, "home_tasks/reorder_sections", { section_ids: ids });
        await this._loadSectionsFor(col);
        this._render();
      });
      row.appendChild(upBtn);
      const downBtn = this._iconButton("mdi:arrow-down", "ed_move_down", i === list.length - 1, async () => {
        if (i === list.length - 1) return;
        const ids = list.map((s) => s.id);
        [ids[i], ids[i + 1]] = [ids[i + 1], ids[i]];
        await this._wsCallSection(col, "home_tasks/reorder_sections", { section_ids: ids });
        await this._loadSectionsFor(col);
        this._render();
      });
      row.appendChild(downBtn);
      const nameInput = this._el("input", { type: "text", autocomplete: "off" });
      nameInput.value = section.name;
      nameInput.addEventListener("change", async (e) => {
        const newName = (e.target.value || "").trim();
        if (!newName || newName === section.name) {
          e.target.value = section.name;
          return;
        }
        await this._wsCallSection(col, "home_tasks/update_section", { section_id: section.id, name: newName });
        await this._loadSectionsFor(col);
        this._render();
      });
      const nameWrap = this._el("div", { className: "field-wrap" }, [
        nameInput,
        this._el("span", { textContent: this._t("ed_section_name") })
      ]);
      row.appendChild(nameWrap);
      const iconPicker = document.createElement("ha-icon-picker");
      iconPicker.label = this._t("ed_section_icon");
      iconPicker.value = section.icon || "";
      iconPicker.addEventListener("value-changed", async (e) => {
        const newIcon = e.detail.value || null;
        await this._wsCallSection(col, "home_tasks/update_section", { section_id: section.id, icon: newIcon });
        await this._loadSectionsFor(col);
        this._render();
      });
      row.appendChild(iconPicker);
      const delBtn = this._el("button", { className: "icon-btn del", type: "button", title: this._t("ed_delete_section") });
      delBtn.appendChild((() => {
        const ic = document.createElement("ha-icon");
        ic.setAttribute("icon", "mdi:delete");
        return ic;
      })());
      delBtn.addEventListener("click", async () => {
        if (!window.confirm(this._t("confirm_delete_section"))) return;
        await this._wsCallSection(col, "home_tasks/delete_section", { section_id: section.id });
        await this._loadSectionsFor(col);
        this._render();
      });
      row.appendChild(delBtn);
      content.appendChild(row);
    }
    if (cached !== null && cached !== void 0) {
      const addBtn = this._el("button", { className: "add-section-btn", type: "button", textContent: this._t("ed_add_section") });
      addBtn.addEventListener("click", async () => {
        const name = window.prompt(this._t("ed_section_name_prompt"));
        if (!name || !name.trim()) return;
        try {
          await this._wsCallSection(col, "home_tasks/add_section", { name: name.trim() });
          await this._loadSectionsFor(col);
          this._render();
        } catch (err) {
          window.alert(err.message || String(err));
        }
      });
      content.appendChild(addBtn);
    }
    const wrap = document.createElement("div");
    wrap.appendChild(content);
    det.appendChild(wrap);
    return det;
  }
  // ── EditorBase hooks ──────────────────────────────────────────────────────
  // Below the card title: a tab per column, its controls and its settings.
  _buildEditorBody() {
    const cols = this._config.columns || [];
    const activeTab = Math.min(this._editorTab, cols.length - 1);
    const tabsEl = this._el("div", { className: "editor-tabs" });
    for (let i = 0; i < cols.length; i++) {
      const colName = cols[i].title || this._lists.find((l) => l.id === cols[i].list_id)?.name || cols[i].entity_id && (this._externalLists || []).find((l) => l.entity_id === cols[i].entity_id)?.name || String(i + 1);
      const tab = this._el("button", {
        className: "editor-tab" + (i === activeTab ? " active" : ""),
        textContent: String(i + 1),
        title: colName
      });
      tab.addEventListener("click", () => {
        this._editorTab = i;
        this._render();
      });
      tabsEl.appendChild(tab);
    }
    const addTabBtn = document.createElement("button");
    addTabBtn.className = "editor-tab-add";
    addTabBtn.title = this._t("ed_add_column");
    const _plusIcon = document.createElement("ha-icon");
    _plusIcon.setAttribute("icon", "mdi:plus");
    _plusIcon.style.setProperty("--mdc-icon-size", "20px");
    addTabBtn.appendChild(_plusIcon);
    addTabBtn.addEventListener("click", () => {
      this._clearCodeState();
      const newCols = [...cols, {}];
      this._config = { ...this._config, columns: newCols };
      this._editorTab = newCols.length - 1;
      this._fireChanged();
      this._render();
    });
    const tabsRow = this._el("div", { className: "editor-tabs-row" }, [tabsEl, addTabBtn]);
    const isCodeMode = this._editorCodeMode[activeTab] === true;
    const controls = this._el("div", { className: "editor-col-controls" });
    const makeIconBtn = (icon, label, cls, handler, disabled = false) => {
      const btn = document.createElement("button");
      btn.className = "icon-btn" + (cls ? " " + cls : "");
      btn.title = label;
      btn.disabled = disabled;
      const haIcon = document.createElement("ha-icon");
      haIcon.setAttribute("icon", icon);
      haIcon.style.setProperty("--mdc-icon-size", "20px");
      btn.appendChild(haIcon);
      btn.addEventListener("click", handler);
      return btn;
    };
    controls.appendChild(makeIconBtn(
      "mdi:code-braces",
      isCodeMode ? this._t("ed_visual_editor") : this._t("ed_code_editor"),
      isCodeMode ? "active" : "",
      () => {
        this._editorCodeMode[activeTab] = !isCodeMode;
        this._render();
      }
    ));
    const _btnSpacer = document.createElement("div");
    _btnSpacer.className = "icon-btn-spacer";
    controls.appendChild(_btnSpacer);
    controls.appendChild(makeIconBtn("mdi:arrow-left", this._t("ed_move_left"), "", () => {
      this._clearCodeState();
      const newCols = [...cols];
      [newCols[activeTab - 1], newCols[activeTab]] = [newCols[activeTab], newCols[activeTab - 1]];
      this._config = { ...this._config, columns: newCols };
      this._editorTab = activeTab - 1;
      this._fireChanged();
      this._render();
    }, cols.length < 2 || activeTab === 0));
    controls.appendChild(makeIconBtn("mdi:arrow-right", this._t("ed_move_right"), "", () => {
      this._clearCodeState();
      const newCols = [...cols];
      [newCols[activeTab], newCols[activeTab + 1]] = [newCols[activeTab + 1], newCols[activeTab]];
      this._config = { ...this._config, columns: newCols };
      this._editorTab = activeTab + 1;
      this._fireChanged();
      this._render();
    }, cols.length < 2 || activeTab === cols.length - 1));
    if (cols.length > 1) {
      controls.appendChild(makeIconBtn("mdi:content-copy", this._t("ed_duplicate"), "", () => {
        this._clearCodeState();
        const newCols = [...cols];
        newCols.splice(activeTab + 1, 0, { ...cols[activeTab] });
        this._config = { ...this._config, columns: newCols };
        this._editorTab = activeTab + 1;
        this._fireChanged();
        this._render();
      }));
      controls.appendChild(makeIconBtn("mdi:delete", this._t("ed_delete_column"), "del", () => {
        this._clearCodeState();
        const newCols = cols.filter((_, i) => i !== activeTab);
        this._config = { ...this._config, columns: newCols };
        this._editorTab = Math.min(activeTab, newCols.length - 1);
        this._fireChanged();
        this._render();
      }));
    }
    const tabContent = isCodeMode ? this._buildCodeEditor(activeTab) : this._buildVisualEditor(activeTab);
    return [tabsRow, controls, tabContent];
  }
  // Auto-select first list for first column if none set
  _afterListsLoaded() {
    if (!this._config.columns[0]?.list_id && !this._config.columns[0]?.entity_id && this._lists.length > 0) {
      const newCols = [...this._config.columns];
      newCols[0] = { ...newCols[0], list_id: this._lists[0].id };
      this._config = { ...this._config, columns: newCols };
      this._fireChanged();
    }
  }
};

// src/editors/plan-editor.js
var HomeTasksDayPlanCardEditor = class extends EditorBase {
  setConfig(config) {
    const { columns: _c, view: _v, ...rest } = config || {};
    this._config = rest;
    if (this._ignoreNextSetConfig) {
      this._ignoreNextSetConfig = false;
      return;
    }
    if (this._listsLoaded) this._render();
  }
  // The day plan's settings, laid out like a list column's: the plan where a
  // column has its list, then sections that open - what is shown, grouped by
  // card and day header, the fields of an open task, and the lists the plan
  // draws from.
  _buildPlanEditor(plans) {
    const set = (updates) => {
      const next = { ...this._config };
      for (const [key, value] of Object.entries(updates)) {
        if (value === void 0) delete next[key];
        else next[key] = value;
      }
      this._config = next;
      this._fireChanged();
    };
    const groupLabel = (key) => this._el("div", { className: "group-label" }, [this._el("span", { textContent: this._t(key) })]);
    const toggle = (cls, labelKey, key, defaultOn) => {
      const sw = document.createElement("ha-switch");
      sw.className = cls;
      const now = this._config[key];
      sw.checked = defaultOn ? now !== false : now === true;
      sw.setAttribute("aria-label", this._t(labelKey));
      sw.addEventListener("change", () => set({ [key]: sw.checked === defaultOn ? void 0 : sw.checked }));
      return this._el("div", { className: "toggle-row" }, [
        this._el("span", { className: "toggle-label", textContent: this._t(labelKey) }),
        sw
      ]);
    };
    const known = plans.some((p) => p.id === this._config.plan);
    const planOptions = plans.map((p) => [p.id, p.name]);
    if (this._config.plan && !known) planOptions.unshift([this._config.plan, this._config.plan]);
    const planSelect = this._editorSelect(
      "ed_view_day_plan",
      "plan-select",
      planOptions,
      this._config.plan || plans[0] && plans[0].id || "",
      (value) => {
        set({ plan: value });
        this._render();
      }
    );
    const days = Math.min(7, Math.max(1, parseInt(this._config.days, 10) || 1));
    const daysSelect = this._editorSelect(
      "ed_plan_days",
      "days-select",
      [1, 2, 3, 4, 5, 6, 7].map((n) => [String(n), String(n)]),
      String(days),
      (value) => set({ days: Number(value) })
    );
    const planInfo = plans.find((p) => p.id === (this._config.plan || plans[0] && plans[0].id));
    const workdayNodes = [];
    if (planInfo) {
      const ALL = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
      const current = new Set((planInfo.workdays || []).length ? planInfo.workdays : ALL);
      const chips = ALL.map((day, index) => {
        const on = current.has(day);
        const btn = this._el("button", {
          className: "assignee-chip plan-workday" + (on ? " active" : ""),
          textContent: this._t(`rec_wd_${index}`)
        });
        btn.type = "button";
        btn.dataset.day = day;
        btn.setAttribute("aria-pressed", String(on));
        if (on && current.size === 1) btn.disabled = true;
        btn.addEventListener("click", () => {
          const next = new Set((planInfo.workdays || []).length ? planInfo.workdays : ALL);
          if (next.has(day)) next.delete(day);
          else next.add(day);
          if (!next.size) return;
          const workdays = ALL.filter((d) => next.has(d));
          if (planInfo._savedWorkdays === void 0) planInfo._savedWorkdays = planInfo.workdays || [];
          planInfo.workdays = workdays.length === ALL.length ? [] : workdays;
          const seq = planInfo._workdaysSeq = (planInfo._workdaysSeq || 0) + 1;
          planInfo._daysError = null;
          this._render();
          this._workdaysWrite = (this._workdaysWrite || Promise.resolve()).then(() => this._hass.callWS({ type: "home_tasks/set_plan_workdays", plan: planInfo.id, workdays }).then((info) => {
            planInfo._savedWorkdays = info && info.workdays || (workdays.length === ALL.length ? [] : workdays);
            if (seq === planInfo._workdaysSeq) {
              planInfo.workdays = planInfo._savedWorkdays;
              this._render();
            }
          }).catch((err) => {
            if (seq === planInfo._workdaysSeq) {
              planInfo.workdays = planInfo._savedWorkdays;
              planInfo._daysError = err && err.message || String(err);
              this._render();
            }
          }));
        });
        return btn;
      });
      workdayNodes.push(
        groupLabel("ed_plan_workdays"),
        this._el("div", { className: "assignee-chip-row plan-workdays" }, chips)
      );
    }
    const settingNodes = [];
    if (planInfo) {
      const saveSetting = (key, value) => {
        if (!planInfo._savedSettings) {
          planInfo._savedSettings = {
            carry_over: planInfo.carry_over,
            include_due: planInfo.include_due,
            show_occurrences: planInfo.show_occurrences
          };
        }
        planInfo[key] = value;
        const seq = planInfo._settingsSeq = (planInfo._settingsSeq || 0) + 1;
        planInfo._settingsError = null;
        this._render();
        const all = {
          carry_over: planInfo.carry_over || "suggest",
          include_due: planInfo.include_due !== false,
          show_occurrences: planInfo.show_occurrences === true
        };
        this._settingsWrite = (this._settingsWrite || Promise.resolve()).then(() => this._hass.callWS({ type: "home_tasks/set_plan_settings", plan: planInfo.id, ...all }).then((info) => {
          planInfo._savedSettings = {
            carry_over: info ? info.carry_over : planInfo.carry_over,
            include_due: info ? info.include_due : planInfo.include_due,
            show_occurrences: info ? info.show_occurrences : planInfo.show_occurrences
          };
          if (seq === planInfo._settingsSeq) {
            Object.assign(planInfo, planInfo._savedSettings);
            this._render();
          }
        }).catch((err) => {
          if (seq === planInfo._settingsSeq) {
            Object.assign(planInfo, planInfo._savedSettings);
            planInfo._settingsError = err && err.message || String(err);
            this._render();
          }
        }));
      };
      const carrySelect = this._editorSelect(
        "ed_plan_carry_over",
        "carry-over-select",
        ["off", "suggest", "auto"].map((mode) => [mode, this._t(`ed_plan_carry_${mode}`)]),
        planInfo.carry_over || "suggest",
        (value) => saveSetting("carry_over", value)
      );
      const dueSwitch = document.createElement("ha-switch");
      dueSwitch.className = "include-due-switch";
      dueSwitch.checked = planInfo.include_due !== false;
      dueSwitch.setAttribute("aria-label", this._t("ed_plan_include_due"));
      dueSwitch.addEventListener("change", () => saveSetting("include_due", dueSwitch.checked));
      const occurrenceSwitch = document.createElement("ha-switch");
      occurrenceSwitch.className = "show-occurrences-switch";
      occurrenceSwitch.checked = planInfo.show_occurrences === true;
      occurrenceSwitch.disabled = planInfo.include_due === false;
      occurrenceSwitch.setAttribute("aria-label", this._t("ed_plan_show_occurrences"));
      occurrenceSwitch.addEventListener("change", () => saveSetting("show_occurrences", occurrenceSwitch.checked));
      settingNodes.push(
        carrySelect,
        this._el("div", { className: "toggle-row" }, [
          this._el("span", { className: "toggle-label", textContent: this._t("ed_plan_include_due") }),
          dueSwitch
        ]),
        this._el("div", { className: "toggle-row" }, [
          this._el("span", { className: "toggle-label", textContent: this._t("ed_plan_show_occurrences") }),
          occurrenceSwitch
        ]),
        this._el("span", { className: "hint", textContent: this._t("ed_plan_show_occurrences_hint") })
      );
      if (planInfo._settingsError) {
        settingNodes.push(this._el("div", {
          className: "hint plan-lists-error plan-settings-error",
          textContent: planInfo._settingsError
        }));
      }
    }
    const sections = [
      this._buildEditorSection("plan_view", "mdi:eye", "ed_sec_view", [
        groupLabel("ed_group_card"),
        daysSelect,
        this._el("div", { className: "toggle-grid" }, [
          toggle("compact-switch", "ed_compact", "compact", false)
        ]),
        ...workdayNodes,
        ...planInfo && planInfo._daysError ? [this._el("div", { className: "hint plan-lists-error plan-days-error", textContent: planInfo._daysError })] : [],
        ...settingNodes,
        groupLabel("ed_group_header"),
        this._el("div", { className: "toggle-grid" }, [
          toggle("date-switch", "due_date_lbl", "show_date", true),
          toggle("progress-switch", "ed_show_progress", "show_progress", true),
          toggle("focus-switch", "plan_note_placeholder", "show_focus", true)
        ])
      ]),
      // What an open row shows, and in which order: the options a column
      // has for it, at the root of the card config - a plan's rows come
      // from several lists and all follow the one setting.
      this._buildEditorSection("plan_features", "mdi:tune", "ed_sec_display", [
        this._buildDetailFieldList({ get: () => this._config, update: set }),
        toggle("move-switch", "ed_show_move", "show_move", true)
      ])
    ];
    const allLists = this._planLists || [];
    if (planInfo && allLists.length > 0) {
      const chosen = new Set(planInfo.source_lists || []);
      const missing = [...chosen].filter((id) => !allLists.some((l) => l.entry_id === id));
      const ordered = (ids) => [
        ...allLists.map((x) => x.entry_id).filter((id) => ids.has(id)),
        ...missing.filter((id) => ids.has(id))
      ];
      const save = (ids) => {
        if (planInfo._savedLists === void 0) planInfo._savedLists = planInfo.source_lists || [];
        planInfo.source_lists = ids;
        const seq = planInfo._listsSeq = (planInfo._listsSeq || 0) + 1;
        planInfo._listsError = null;
        this._render();
        this._listsWrite = (this._listsWrite || Promise.resolve()).then(() => this._hass.callWS({ type: "home_tasks/set_plan_lists", plan: planInfo.id, source_lists: ids }).then((info) => {
          planInfo._savedLists = info && info.source_lists || ids;
          if (seq === planInfo._listsSeq) {
            planInfo.source_lists = planInfo._savedLists;
            this._render();
          }
        }).catch((err) => {
          if (seq === planInfo._listsSeq) {
            planInfo.source_lists = planInfo._savedLists;
            planInfo._listsError = err && err.message || String(err);
            this._render();
          }
        }));
      };
      const shown = () => new Set(planInfo.source_lists || []);
      const chip = (label, active, cls, onClick) => {
        const btn = this._el("button", { className: `assignee-chip ${cls}` + (active ? " active" : ""), textContent: label });
        btn.type = "button";
        btn.setAttribute("aria-pressed", String(active));
        btn.addEventListener("click", onClick);
        return btn;
      };
      const chips = [
        chip(this._t("ed_plan_all_lists"), chosen.size === 0, "plan-all-lists", () => save([])),
        ...allLists.map((l) => {
          const btn = chip(l.name, chosen.has(l.entry_id), "plan-list", () => {
            const next = shown();
            if (next.has(l.entry_id)) next.delete(l.entry_id);
            else next.add(l.entry_id);
            save(ordered(next));
          });
          btn.dataset.entryId = l.entry_id;
          return btn;
        }),
        // Chosen, but not there: a tap takes it out of the choice.
        ...missing.map((id) => {
          const btn = chip(this._t("ed_plan_list_missing"), true, "plan-list plan-list-missing", () => {
            const next = shown();
            next.delete(id);
            save(ordered(next));
          });
          btn.dataset.entryId = id;
          return btn;
        })
      ];
      const nodes = [this._el("div", { className: "assignee-chip-row plan-lists" }, chips)];
      if (planInfo._listsError) {
        nodes.push(this._el("div", { className: "hint plan-lists-error", textContent: planInfo._listsError }));
      }
      sections.push(this._buildEditorSection("plan_lists", "mdi:format-list-checks", "ed_view_lists", nodes));
    }
    return this._el("div", { className: "visual-editor plan-editor" }, [
      this._el("div", { className: "field" }, [planSelect, this._newEntryLink()]),
      ...sections
    ]);
  }
  // ── EditorBase hooks ──────────────────────────────────────────────────────
  // A day plan has no columns to set up: its rows come from the plan.
  _buildEditorBody() {
    return [this._buildPlanEditor(this._plans || [])];
  }
  // A new card names its plan from the start (see getStubConfig); one
  // written by hand without a plan gets the first one once there is a
  // choice to make.
  _afterListsLoaded() {
    if (!this._config.plan && this._plans.length > 1) {
      this._config = { ...this._config, plan: this._plans[0].id };
      this._fireChanged();
    }
  }
};

// src/index.js
var _htRegister = () => {
  for (const [name, element] of [
    ["home-tasks-card", HomeTasksCard],
    ["home-tasks-card-editor", HomeTasksCardEditor],
    ["home-tasks-day-plan-card", HomeTasksDayPlanCard],
    ["home-tasks-day-plan-card-editor", HomeTasksDayPlanCardEditor]
  ]) {
    try {
      customElements.define(name, element);
    } catch (_) {
    }
  }
};
var _htIsPolyfillReady = () => !customElements.define.toString().includes("[native code]");
var _htSafeReload = (attemptsLeft) => {
  try {
    if (sessionStorage.getItem("ht-poly-reload")) return;
  } catch (_) {
    return;
  }
  let active = document.activeElement;
  while (active && active.shadowRoot && active.shadowRoot.activeElement) {
    active = active.shadowRoot.activeElement;
  }
  const busy = !!active && (active.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(active.tagName));
  if (busy) {
    if (attemptsLeft > 0) setTimeout(() => _htSafeReload(attemptsLeft - 1), 3e4);
    return;
  }
  try {
    sessionStorage.setItem("ht-poly-reload", "1");
  } catch (_) {
    return;
  }
  location.reload();
};
var _htTicks = 0;
var _htTick = () => {
  if (_htIsPolyfillReady()) {
    _htRegister();
    if (_htTicks >= 200 && !customElements.get("home-tasks-card")) {
      _htSafeReload(10);
    } else {
      try {
        sessionStorage.removeItem("ht-poly-reload");
      } catch (_) {
      }
    }
    return;
  }
  _htTicks++;
  if (_htTicks === 200) _htRegister();
  if (_htTicks >= 500) return;
  setTimeout(_htTick, _htTicks < 200 ? 50 : 1e3);
};
_htTick();
var _htPickerText = (key) => {
  let lang = "";
  try {
    lang = JSON.parse(localStorage.getItem("selectedLanguage") || "null") || "";
  } catch (_) {
  }
  if (!lang && typeof navigator !== "undefined") lang = navigator.language || "";
  return _htText(lang, key);
};
var _htDeviceKey = (device) => {
  for (const [domain, id] of device?.identifiers || []) {
    const m = domain === "home_tasks" && /^(list|linked|plan):(.+)$/.exec(id);
    if (m) return { kind: m[1], id: m[2] };
  }
  return null;
};
var _htEntityKey = (hass, entityId) => {
  const deviceId = hass.entities?.[entityId]?.device_id;
  const own = deviceId ? _htDeviceKey(hass.devices?.[deviceId]) : null;
  if (own) return own;
  if (!entityId?.startsWith("todo.")) return null;
  const linked = Object.values(hass.devices || {}).some((d) => {
    const key = _htDeviceKey(d);
    return key && key.kind === "linked" && key.id === entityId;
  });
  return linked ? { kind: "linked", id: entityId } : null;
};
var _htSuggestList = (hass, entityId) => {
  const key = _htEntityKey(hass, entityId);
  const column = key?.kind === "list" ? { list_id: key.id } : key?.kind === "linked" ? { entity_id: key.id } : null;
  return column ? { config: { type: "custom:home-tasks-card", columns: [column] } } : null;
};
var _htSuggestPlan = (hass, entityId) => {
  const key = _htEntityKey(hass, entityId);
  return key?.kind === "plan" ? { config: { type: "custom:home-tasks-day-plan-card", plan: key.id, days: PLAN_DEFAULT_DAYS } } : null;
};
window.customCards = window.customCards || [];
window.customCards.push({
  type: "home-tasks-card",
  name: _htPickerText("picker_list_name"),
  description: _htPickerText("picker_list_desc"),
  preview: true,
  getEntitySuggestion: _htSuggestList
}, {
  type: "home-tasks-day-plan-card",
  name: _htPickerText("picker_plan_name"),
  description: _htPickerText("picker_plan_desc"),
  preview: true,
  getEntitySuggestion: _htSuggestPlan
});
