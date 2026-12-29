"""Config flow for Home Tasks integration."""

import voluptuous as vol

from homeassistant import config_entries
from homeassistant.core import callback
from homeassistant.helpers import entity_registry as er, selector

from .const import DOMAIN, MAX_LIST_NAME_LENGTH, MAX_LISTS, TODO_SORT_MODES
from .plan import (
    CARRY_OVER_MODES,
    CONF_CARRY_OVER,
    CONF_INCLUDE_DUE,
    CONF_SHOW_OCCURRENCES,
    CONF_SOURCE_LISTS,
    CONF_WORKDAYS,
    DEFAULT_CARRY_OVER,
    ENTRY_TYPE_PLAN,
    WEEKDAYS,
    is_plan,
    plan_name,
)


class HomeTasksConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Handle a config flow for Home Tasks."""

    VERSION = 1
    # 2: each list and plan is a service; areas moved to it (device.py).
    MINOR_VERSION = 2

    @staticmethod
    @callback
    def async_get_options_flow(config_entry):
        return PlanOptionsFlow() if is_plan(config_entry) else ListOptionsFlow()

    def _lists(self) -> list:
        """The entries that are lists - a plan is a view, not a list."""
        return [entry for entry in self._async_current_entries() if not is_plan(entry)]

    async def async_step_user(self, user_input=None):
        """Let the user choose between a native list, a linked one, or a plan."""
        return self.async_show_menu(
            step_id="user",
            menu_options=["native", "external", "plan"],
        )

    async def async_step_plan(self, user_input=None):
        """Create a day plan: a view across lists, with nothing in it yet."""
        errors = {}

        if user_input is not None:
            name = user_input["name"].strip()
            if not name:
                errors["name"] = "empty_name"
            elif len(name) > MAX_LIST_NAME_LENGTH:
                errors["name"] = "name_too_long"
            elif any(
                is_plan(entry) and plan_name(entry).lower() == name.lower()
                for entry in self._async_current_entries()
            ):
                errors["name"] = "duplicate_plan_name"

            if not errors:
                return self.async_create_entry(
                    title=name, data={"type": ENTRY_TYPE_PLAN, "name": name},
                )

        return self.async_show_form(
            step_id="plan",
            data_schema=vol.Schema({vol.Required("name"): str}),
            errors=errors,
        )

    async def async_step_native(self, user_input=None):
        """Handle creating a new native task list."""
        if len(self._lists()) >= MAX_LISTS:
            return self.async_abort(reason="max_lists_reached")
        errors = {}

        if user_input is not None:
            name = user_input["name"].strip()
            if not name:
                errors["name"] = "empty_name"
            elif len(name) > MAX_LIST_NAME_LENGTH:
                errors["name"] = "name_too_long"
            else:
                for entry in self._lists():
                    if entry.data.get("name", "").lower() == name.lower():
                        errors["name"] = "duplicate_name"
                        break

            if not errors:
                return self.async_create_entry(
                    title=name,
                    data={"name": name},
                )

        return self.async_show_form(
            step_id="native",
            data_schema=vol.Schema(
                {vol.Required("name"): str}
            ),
            errors=errors,
        )

    async def async_step_external(self, user_input=None):
        """Handle linking an external todo entity."""
        if len(self._lists()) >= MAX_LISTS:
            return self.async_abort(reason="max_lists_reached")
        errors = {}

        if user_input is not None:
            entity_id = user_input.get("entity_id", "").strip()
            if not entity_id:
                errors["entity_id"] = "empty_entity"
            else:
                # Check not already linked
                for entry in self._async_current_entries():
                    if entry.data.get("entity_id") == entity_id:
                        errors["entity_id"] = "already_linked"
                        break

            if not errors:
                # Derive a friendly name from the entity
                entity_reg = er.async_get(self.hass)
                entity_entry = entity_reg.async_get(entity_id)
                name = (
                    entity_entry.name
                    or entity_entry.original_name
                    or entity_id
                ) if entity_entry else entity_id

                # Auto-detect provider type
                from .provider_adapters import detect_provider_type  # noqa: WPS433

                provider_type = detect_provider_type(self.hass, entity_id)
                if provider_type == "generic":
                    title_suffix = "External"
                else:
                    title_suffix = provider_type.replace("_", " ").title()

                return self.async_create_entry(
                    title=f"{name} ({title_suffix})",
                    data={
                        "type": "external",
                        "entity_id": entity_id,
                        "name": name,
                        "provider_type": provider_type,
                    },
                )

        # Build list of available external todo entities
        entity_reg = er.async_get(self.hass)
        our_entries = {e.entry_id for e in self._async_current_entries()}
        already_linked = {
            e.data.get("entity_id")
            for e in self._async_current_entries()
            if e.data.get("type") == "external"
        }

        options = {}
        for entity_entry in entity_reg.entities.values():
            if entity_entry.domain != "todo":
                continue
            if entity_entry.config_entry_id in our_entries:
                continue
            if entity_entry.entity_id in already_linked:
                continue
            label = (
                entity_entry.name
                or entity_entry.original_name
                or entity_entry.entity_id
            )
            options[entity_entry.entity_id] = label

        if not options:
            return self.async_abort(reason="no_external_entities")

        return self.async_show_form(
            step_id="external",
            data_schema=vol.Schema(
                {vol.Required("entity_id"): vol.In(options)}
            ),
            errors=errors,
        )


class PlanOptionsFlow(config_entries.OptionsFlow):
    """The settings of a day plan."""

    async def async_step_init(self, user_input=None):
        if user_input is not None:
            return self.async_create_entry(data=user_input)

        options = self.config_entry.options
        lists = [
            selector.SelectOptionDict(value=entry.entry_id, label=plan_name(entry))
            for entry in self.hass.config_entries.async_entries(DOMAIN)
            if not is_plan(entry)
        ]
        known = {option["value"] for option in lists}
        chosen = list(options.get(CONF_SOURCE_LISTS) or [])
        # A chosen list that has been deleted still limits the plan - it does
        # not fall back to all lists behind the user's back. So it has to
        # show here as chosen too, until the user takes it out.
        lists += [
            selector.SelectOptionDict(value=entry_id, label="Deleted list")
            for entry_id in chosen if entry_id not in known
        ]
        schema = vol.Schema({
            # Nothing chosen means all lists, also those added later.
            vol.Optional(CONF_SOURCE_LISTS, default=chosen): selector.SelectSelector(
                selector.SelectSelectorConfig(options=lists, multiple=True)
            ),
            # Nothing chosen means every day.
            vol.Optional(
                CONF_WORKDAYS, default=list(options.get(CONF_WORKDAYS) or []),
            ): selector.SelectSelector(selector.SelectSelectorConfig(
                options=list(WEEKDAYS), multiple=True, translation_key="plan_workdays",
            )),
            vol.Required(
                CONF_INCLUDE_DUE, default=options.get(CONF_INCLUDE_DUE, True),
            ): selector.BooleanSelector(),
            vol.Required(
                CONF_SHOW_OCCURRENCES, default=options.get(CONF_SHOW_OCCURRENCES, False),
            ): selector.BooleanSelector(),
            vol.Required(
                CONF_CARRY_OVER, default=options.get(CONF_CARRY_OVER, DEFAULT_CARRY_OVER),
            ): selector.SelectSelector(selector.SelectSelectorConfig(
                options=list(CARRY_OVER_MODES), translation_key="plan_carry_over",
            )),
        })
        return self.async_show_form(step_id="init", data_schema=schema)


class ListOptionsFlow(config_entries.OptionsFlow):
    """The settings of a list - those that belong to the list itself and hold
    for every card showing it. They live in the list's store, not in the
    entry's options, so the card editor and this dialog read and write the
    same values. How a card shows the list, and what a new task gets, stay in
    the card.
    """

    def _store(self):
        return self.hass.data.get(DOMAIN, {}).get(self.config_entry.entry_id)

    async def async_step_init(self, user_input=None):
        # A step of its own name: "init" is the day plan's dialog.
        return await self.async_step_list()

    async def async_step_list(self, user_input=None):
        from .overlay_store import ExternalTaskOverlayStore  # noqa: WPS433
        from .store import HomeTasksStore  # noqa: WPS433

        store = self._store()
        if not isinstance(store, (HomeTasksStore, ExternalTaskOverlayStore)):
            # Not loaded (disabled, or failed to set up): nothing to read from.
            return self.async_abort(reason="list_not_loaded")
        native = isinstance(store, HomeTasksStore)
        # Where the provider runs the recurrence (Todoist), nothing here reopens.
        reopen = native or not _provider_owns_recurrence(self.hass, store.entity_id)
        errors = {}
        problem = ""

        if user_input is not None:
            try:
                settings, defaults = _validated(native, reopen, user_input, store.get_defaults())
            except ValueError as err:
                errors["base"] = "invalid_setting"
                problem = str(err)
            else:
                # Everything checked before anything is written, so a refusal
                # leaves the list as it was.
                await store.async_set_defaults(**defaults)
                await store.async_set_settings(**settings)
                _notify(store)
                return self.async_create_entry(data=dict(self.config_entry.options))

        settings = store.get_settings()
        defaults = store.get_defaults()
        lead = int(defaults.get("recurrence_reopen_lead") or 0)
        shown = {
            "todo_sort": settings.get("todo_sort", "manual"),
            "delete_completed": settings.get("delete_completed", False),
            "delete_completed_days": settings.get("delete_completed_days"),
            "share_images": settings["share_images"],
            "tag_catalog": list(defaults.get("tag_catalog") or []),
            "recurrence_reopen_on_complete": defaults["recurrence_reopen_on_complete"],
            "recurrence_reopen_lead": {
                "days": lead // 1440, "hours": lead % 1440 // 60, "minutes": lead % 60,
            },
        }
        if user_input is not None:
            # Refused: what was entered stays, to be corrected.
            shown.update(user_input)
            shown["tag_catalog"] = list(user_input.get("tag_catalog") or [])
        fields = {}
        if native:
            fields[vol.Required("todo_sort", default=shown["todo_sort"])] = selector.SelectSelector(
                selector.SelectSelectorConfig(
                    options=list(TODO_SORT_MODES), translation_key="list_todo_sort",
                    mode=selector.SelectSelectorMode.DROPDOWN,
                )
            )
        fields[vol.Required("share_images", default=shown["share_images"])] = selector.BooleanSelector()
        if native:
            fields[vol.Required("delete_completed", default=shown["delete_completed"])] = (
                selector.BooleanSelector()
            )
            fields[vol.Required("delete_completed_days", default=shown["delete_completed_days"])] = (
                selector.NumberSelector(selector.NumberSelectorConfig(
                    min=1, max=365, step=1, mode=selector.NumberSelectorMode.BOX,
                ))
            )
        # Tags of the list's tasks are offered along, as in the card editor.
        # A suggestion, not a default: a choice emptied by the user may be
        # left out of the answer, and a default would bring the tags back.
        known = sorted(
            {tag for task in _tasks_of(store) for tag in task.get("tags") or []}
            | set(defaults.get("tag_catalog") or []) | set(shown["tag_catalog"])
        )
        fields[vol.Optional(
            "tag_catalog", description={"suggested_value": shown["tag_catalog"]},
        )] = selector.SelectSelector(
            selector.SelectSelectorConfig(options=known, multiple=True, custom_value=True)
        )
        if reopen:
            fields[vol.Required(
                "recurrence_reopen_on_complete", default=bool(shown["recurrence_reopen_on_complete"]),
            )] = selector.BooleanSelector()
        # As in the card: the lead has nothing to do while tasks reopen right
        # away, so it only shows without that.
        if native and not (reopen and shown["recurrence_reopen_on_complete"]):
            fields[vol.Required("recurrence_reopen_lead", default=shown["recurrence_reopen_lead"])] = (
                selector.DurationSelector(selector.DurationSelectorConfig(enable_day=True))
            )
        return self.async_show_form(
            step_id="list",
            data_schema=vol.Schema(fields),
            errors=errors,
            description_placeholders={
                "name": self.config_entry.data.get("name", self.config_entry.title),
                "error": problem,
            },
        )


def _validated(native: bool, reopen: bool, user_input: dict, current: dict) -> tuple[dict, dict]:
    """The settings and defaults to write, every one checked - or ValueError."""
    from .store import validate_recurrence_reopen_lead, validate_tag_catalog  # noqa: WPS433

    settings = {"share_images": bool(user_input.get("share_images", True))}
    if native and "todo_sort" in user_input:
        if user_input["todo_sort"] not in TODO_SORT_MODES:
            raise ValueError(f"todo_sort must be one of {', '.join(TODO_SORT_MODES)}")
        settings["todo_sort"] = user_input["todo_sort"]
    if native and "delete_completed" in user_input:
        settings["delete_completed"] = bool(user_input["delete_completed"])
        settings["delete_completed_days"] = int(user_input["delete_completed_days"])
    # Left out means emptied: there is no default to fall back on.
    defaults = {"tag_catalog": validate_tag_catalog(list(user_input.get("tag_catalog") or []))}
    if reopen and "recurrence_reopen_on_complete" in user_input:
        defaults["recurrence_reopen_on_complete"] = bool(user_input["recurrence_reopen_on_complete"])
    if native and "recurrence_reopen_lead" in user_input:
        lead = user_input["recurrence_reopen_lead"] or {}
        minutes = int(
            lead.get("days", 0) * 1440 + lead.get("hours", 0) * 60
            + lead.get("minutes", 0) + lead.get("seconds", 0) // 60
        )
        defaults["recurrence_reopen_lead"] = validate_recurrence_reopen_lead(minutes) or 0
    return settings, defaults


def _notify(store) -> None:
    """Tell the list's entities that its settings changed. The store skips
    that for settings no entity shows; after the dialog the sensors update
    anyway, so whatever follows the list hears of the change."""
    for listener in list(getattr(store, "_listeners", [])):
        listener()


def _provider_owns_recurrence(hass, entity_id) -> bool:
    from . import _external_owns_recurrence  # noqa: WPS433

    return _external_owns_recurrence(hass, entity_id)


def _tasks_of(store) -> list:
    """The tasks a store knows - a linked list's overlays carry their tags."""
    if hasattr(store, "get_all_overlays"):
        return [o for o in store.get_all_overlays().values() if isinstance(o, dict)]
    return list(store.tasks)
