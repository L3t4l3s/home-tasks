/**
 * hide_empty_sections: a list-view column option that hides named sections
 * with no currently visible tasks (after status filter, preset filters and
 * tag/person chips), plus its switch in the editor.
 */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { loadCard, makeMockHass } from './setup.mjs';

const LISTS = [
  { id: 'L1', name: 'Household', sensor_entity_id: 'sensor.household_open_tasks' },
];

const SECTIONS = [
  { id: 'S_A', name: 'Indoors', sort_order: 0 },
  { id: 'S_B', name: 'Outdoors', sort_order: 1 },
  { id: 'S_C', name: 'Garage', sort_order: 2 },
];

const TASK = (over) => ({
  completed: false, notes: '', due_date: null, due_time: null, sub_items: [],
  priority: null, reminders: [], recurrence_enabled: false, tags: [],
  assigned_person: null, image_url: null, history: [], section_id: null, ...over,
});

const TASKS = [
  TASK({ id: 'T1', title: 'Water the plants', sort_order: 0, section_id: 'S_A', tags: ['home'], assigned_person: 'person.anna' }),
  TASK({ id: 'T2', title: 'Take out the bins', sort_order: 1, section_id: 'S_B', tags: ['outside'], assigned_person: 'person.ben' }),
  TASK({ id: 'T3', title: 'Bin bags', sort_order: 2 }),
  TASK({ id: 'T4', title: 'Sort the recycling', sort_order: 3, completed: true, section_id: 'S_A' }),
];

function makeHass({ tasks = TASKS, sections = SECTIONS } = {}) {
  return {
    language: 'en',
    states: {
      'person.anna': { entity_id: 'person.anna', attributes: { friendly_name: 'Anna' } },
      'person.ben': { entity_id: 'person.ben', attributes: { friendly_name: 'Ben' } },
    },
    auth: {},
    callWS: async (msg) => {
      if (msg.type === 'home_tasks/get_lists') return { lists: LISTS };
      if (msg.type === 'home_tasks/get_external_lists') return { external_lists: [] };
      if (msg.type === 'home_tasks/get_tasks') {
        return { tasks: tasks.map((t) => ({ ...t })), sections };
      }
      if (msg.type === 'home_tasks/update_task') return null;
      return null;
    },
    callService: async () => null,
  };
}

const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));

async function flush() {
  for (let i = 0; i < 6; i++) await tick();
}

async function mount(colExtra = {}, options = {}) {
  const { HomeTasksCard } = await loadCard({ force: true });
  const card = new HomeTasksCard();
  card.setConfig({ columns: [{ list_id: 'L1', default_filter: 'all', ...colExtra }] });
  card.hass = makeHass(options);
  await flush();
  return card;
}

const sectionNames = (card) =>
  [...card.shadowRoot.querySelectorAll('.section-header .section-name')].map((e) => e.textContent.trim());
const sectionIds = (card) =>
  [...card.shadowRoot.querySelectorAll('.section-header')].map((e) => e.dataset.sectionId);
const titles = (card) =>
  [...card.shadowRoot.querySelectorAll('.task .task-title')].map((e) => e.textContent.trim());

async function clickFilter(card, label) {
  const btn = [...card.shadowRoot.querySelectorAll('.filter-btn')].find((b) => b.textContent.trim() === label);
  assert.ok(btn, `filter button ${label} present`);
  btn.click();
  // _animateFilterChange waits 175 ms when tasks are disappearing.
  await tick(230);
}

describe('hide_empty_sections rendering', () => {
  test('unset shows every section as before, once a task is visible', async () => {
    const card = await mount();
    assert.deepEqual(sectionNames(card), ['Indoors', 'Outdoors', 'Garage', 'Done']);
    assert.deepEqual(sectionIds(card), ['S_A', 'S_B', 'S_C', '__done__']);
    assert.deepEqual(titles(card).sort(), ['Bin bags', 'Sort the recycling', 'Take out the bins', 'Water the plants']);
    assert.ok(card.shadowRoot.querySelector('.section-body[data-section-id="S_C"]'), 'empty section body rendered');
    assert.equal(card.shadowRoot.querySelector('.empty-state'), null);
  });

  test('false shows every section exactly like unset', async () => {
    const card = await mount({ hide_empty_sections: false });
    assert.deepEqual(sectionNames(card), ['Indoors', 'Outdoors', 'Garage', 'Done']);
    assert.deepEqual(sectionIds(card), ['S_A', 'S_B', 'S_C', '__done__']);
    assert.ok(card.shadowRoot.querySelector('.section-body[data-section-id="S_C"]'));
  });

  test('true skips sections without visible tasks, keeps filled sections and tasks', async () => {
    const card = await mount({ hide_empty_sections: true });
    assert.deepEqual(sectionNames(card), ['Indoors', 'Outdoors', 'Done']);
    assert.deepEqual(sectionIds(card), ['S_A', 'S_B', '__done__']);
    assert.equal(card.shadowRoot.querySelector('.section-header[data-section-id="S_C"]'), null);
    assert.equal(card.shadowRoot.querySelector('.section-body[data-section-id="S_C"]'), null);
    assert.deepEqual(titles(card).sort(), ['Bin bags', 'Sort the recycling', 'Take out the bins', 'Water the plants']);
  });

  test('Open filter: only sections with visible open tasks', async () => {
    const card = await mount({ hide_empty_sections: true, default_filter: 'open' });
    assert.deepEqual(sectionNames(card), ['Indoors', 'Outdoors']);
    assert.deepEqual(sectionIds(card), ['S_A', 'S_B']);
    assert.deepEqual(titles(card).sort(), ['Bin bags', 'Take out the bins', 'Water the plants']);
  });

  test('Done filter: empty sections hide only with the option on, otherwise all headers show', async () => {
    const card = await mount({ hide_empty_sections: true, default_filter: 'done' });
    assert.deepEqual(sectionNames(card), []);
    assert.deepEqual(titles(card), ['Sort the recycling']);

    const off = await mount({ hide_empty_sections: false, default_filter: 'done' });
    assert.deepEqual(sectionNames(off), ['Indoors', 'Outdoors', 'Garage', 'Done']);
    assert.deepEqual(titles(off), ['Sort the recycling']);
  });

  test('switching filters by click updates which sections are shown', async () => {
    const card = await mount({ hide_empty_sections: true });
    assert.deepEqual(sectionNames(card), ['Indoors', 'Outdoors', 'Done']);

    await clickFilter(card, 'Open');
    assert.deepEqual(sectionNames(card), ['Indoors', 'Outdoors']);

    await clickFilter(card, 'Done');
    assert.deepEqual(sectionNames(card), []);
    assert.deepEqual(titles(card), ['Sort the recycling']);

    await clickFilter(card, 'All');
    assert.deepEqual(sectionNames(card), ['Indoors', 'Outdoors', 'Done']);
  });

  test('preset tag filter decides which sections count as visible', async () => {
    const on = await mount({ hide_empty_sections: true, filters: { labels: ['home'] } });
    assert.deepEqual(sectionNames(on), ['Indoors']);
    assert.deepEqual(titles(on), ['Water the plants']);

    const off = await mount({ hide_empty_sections: false, filters: { labels: ['home'] } });
    assert.deepEqual(sectionNames(off), ['Indoors', 'Outdoors', 'Garage']);
  });

  test('tag chip filter hides sections without matching tasks, toggling it back restores them', async () => {
    const card = await mount({ hide_empty_sections: true });
    const chip = card.shadowRoot.querySelector('.tag-chip[data-tag="outside"]');
    assert.ok(chip, 'outside tag chip present');
    chip.click();
    await tick(230);
    assert.deepEqual(sectionNames(card), ['Outdoors']);
    assert.deepEqual(titles(card), ['Take out the bins']);

    card.shadowRoot.querySelector('.tag-chip[data-tag="outside"]').click();
    await tick(230);
    assert.deepEqual(sectionNames(card), ['Indoors', 'Outdoors', 'Done']);
  });

  test('person chip filter hides sections without matching tasks', async () => {
    const card = await mount({ hide_empty_sections: true });
    const chip = card.shadowRoot.querySelector('.person-chip[data-eid="person.anna"]');
    assert.ok(chip, 'person chip present');
    chip.click();
    await tick(230);
    assert.deepEqual(sectionNames(card), ['Indoors']);
    assert.deepEqual(titles(card), ['Water the plants']);
  });

  test('an empty list keeps the empty state', async () => {
    const on = await mount({ hide_empty_sections: true }, { tasks: [] });
    assert.ok(on.shadowRoot.querySelector('.task-list .empty-state'));
    assert.equal(on.shadowRoot.querySelector('.task-list .empty-state').textContent, 'No tasks');
    assert.deepEqual(sectionNames(on), []);
    assert.deepEqual(titles(on), []);

    const off = await mount({ hide_empty_sections: false }, { tasks: [] });
    assert.ok(off.shadowRoot.querySelector('.task-list .empty-state'));
    assert.deepEqual(sectionNames(off), []);
  });

  test('unsorted tasks alone stay visible without named section headers', async () => {
    const tasks = [
      TASK({ id: 'U1', title: 'Loose one', sort_order: 0 }),
      TASK({ id: 'U2', title: 'Loose two', sort_order: 1, section_id: 'gone' }),
    ];
    const on = await mount({ hide_empty_sections: true }, { tasks });
    assert.deepEqual(titles(on).sort(), ['Loose one', 'Loose two']);
    assert.deepEqual(sectionNames(on), []);
    assert.equal(on.shadowRoot.querySelector('.empty-state'), null);

    const off = await mount({ hide_empty_sections: false }, { tasks });
    assert.deepEqual(sectionNames(off), ['Indoors', 'Outdoors', 'Garage']);
    assert.deepEqual(titles(off).sort(), ['Loose one', 'Loose two']);
  });

  test('search and Escape keep honoring the option', async () => {
    const card = await mount({ hide_empty_sections: true });
    assert.deepEqual(sectionNames(card), ['Indoors', 'Outdoors', 'Done']);
    const input = card.shadowRoot.querySelector('.add-input[data-focus-key="add_task_col_0"]');

    input.value = 'bin';
    input.dispatchEvent(new card.ownerDocument.defaultView.Event('input', { bubbles: true }));
    await flush();
    assert.deepEqual(sectionNames(card), []);
    assert.deepEqual(titles(card), ['Bin bags', 'Take out the bins']);

    input.dispatchEvent(new card.ownerDocument.defaultView.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await flush();
    assert.equal(input.value, '');
    assert.deepEqual(sectionNames(card), ['Indoors', 'Outdoors', 'Done']);
    assert.equal(card.shadowRoot.querySelector('.section-header[data-section-id="S_C"]'), null);
    assert.deepEqual(titles(card).sort(), ['Bin bags', 'Sort the recycling', 'Take out the bins', 'Water the plants']);
  });

  test('tiles view is unchanged: no sections, all tiles shown', async () => {
    const card = await mount({ view_mode: 'tiles', hide_empty_sections: true });
    assert.equal(card.shadowRoot.querySelector('.task-list'), null);
    assert.equal(card.shadowRoot.querySelector('.section-header'), null);
    assert.equal(card.shadowRoot.querySelector('.empty-state'), null);
    const tileTitles = [...card.shadowRoot.querySelectorAll('.task-tile .tile-title')]
      .map((e) => e.textContent.trim());
    assert.deepEqual(tileTitles.sort(), ['Bin bags', 'Sort the recycling', 'Take out the bins', 'Water the plants']);
  });
});

// ---------------------------------------------------------------------------
// Editor
// ---------------------------------------------------------------------------

async function editor({ col = {}, language = 'en' } = {}) {
  const { window } = await loadCard({ force: true });
  const Editor = window.customElements.get('home-tasks-card-editor');
  const ed = new Editor();
  ed.hass = makeMockHass({
    language,
    states: {
      'person.anna': { entity_id: 'person.anna', attributes: { friendly_name: 'Anna' } },
      'person.ben': { entity_id: 'person.ben', attributes: { friendly_name: 'Ben' } },
    },
    callWS: async (msg) => {
      if (msg.type === 'home_tasks/get_lists') return { lists: LISTS };
      if (msg.type === 'home_tasks/get_external_lists') return { external_lists: [] };
      if (msg.type === 'home_tasks/get_defaults') {
        return { defaults: { reminders: [], tags: [], assignees: [], tag_catalog: [] } };
      }
      if (msg.type === 'home_tasks/get_tasks') return { tasks: [], sections: [] };
      return null;
    },
  });
  ed._listMeta = { L1: { tags: [], persons: [] } };
  ed._listSections = { L1: [] };
  ed.setConfig({ columns: [{ list_id: 'L1', ...col }] });
  const changes = [];
  ed.addEventListener('config-changed', (e) => changes.push(JSON.parse(JSON.stringify(e.detail.config))));
  const root = ed._buildVisualEditor(0);
  return { ed, root, changes, window };
}

const rowLabel = (row) => row.querySelector('.toggle-label')?.textContent.trim();
const toggleRow = (root, label) =>
  [...root.querySelectorAll('.toggle-row')].find((r) => rowLabel(r) === label);

function displaySection(root, title) {
  const det = [...root.querySelectorAll('details')].find(
    (d) => (d.querySelector('summary')?.textContent || '').includes(title));
  assert.ok(det, `section ${title} present`);
  return det;
}

describe('hide_empty_sections in the editor', () => {
  test('sits in Display -> Card directly below Compact on its own full-width row, with a hint', async () => {
    const { root } = await editor();
    const section = displaySection(root, 'Display');
    const marks = [...section.querySelectorAll('.group-label, .toggle-row')];
    const cardIdx = marks.findIndex((e) => e.classList.contains('group-label') && e.textContent.trim() === 'Card');
    const compactIdx = marks.findIndex((e) => e.classList.contains('toggle-row') && rowLabel(e) === 'Compact');
    const hideIdx = marks.findIndex((e) => e.classList.contains('toggle-row') && rowLabel(e) === 'Hide empty sections');
    const headerIdx = marks.findIndex((e) => e.classList.contains('group-label') && e.textContent.trim() === 'Header');
    assert.ok(cardIdx >= 0 && compactIdx > cardIdx && hideIdx === compactIdx + 1 && headerIdx > hideIdx,
      'Compact and Hide empty sections are adjacent in the Card group');

    const compactRow = marks[compactIdx];
    const hideRow = marks[hideIdx];
    assert.equal(hideRow.parentElement, compactRow.parentElement);
    assert.ok(hideRow.parentElement.classList.contains('toggle-grid'));
    assert.equal(hideRow.style.gridColumn, '1 / -1');
    assert.equal(hideRow.style.getPropertyValue('grid-column'), '1 / -1');

    const hint = [...section.querySelectorAll('.hint')].find((e) =>
      e.textContent === 'List view only: hides section headings that currently have no visible tasks. Active filters such as "Open" or "Done" decide what counts as visible.');
    assert.ok(hint, 'hint text present');
    assert.equal(hint.previousElementSibling, hideRow.parentElement, 'hint sits directly below the toggle grid');
  });

  test('is off by default and shows true when configured', async () => {
    const off = await editor();
    const offSwitch = toggleRow(off.root, 'Hide empty sections').querySelector('ha-switch');
    assert.equal(offSwitch.checked, false);
    assert.equal(offSwitch.getAttribute('aria-label'), 'Hide empty sections');

    const explicitOff = await editor({ col: { hide_empty_sections: false } });
    assert.equal(toggleRow(explicitOff.root, 'Hide empty sections').querySelector('ha-switch').checked, false);

    const on = await editor({ col: { hide_empty_sections: true } });
    assert.equal(toggleRow(on.root, 'Hide empty sections').querySelector('ha-switch').checked, true);
  });

  test('toggling writes true and false into the column config', async () => {
    const { root, changes, window } = await editor();
    const sw = toggleRow(root, 'Hide empty sections').querySelector('ha-switch');

    sw.checked = true;
    sw.dispatchEvent(new window.Event('change'));
    assert.equal(changes.at(-1).columns[0].hide_empty_sections, true);

    sw.checked = false;
    sw.dispatchEvent(new window.Event('change'));
    assert.equal(changes.at(-1).columns[0].hide_empty_sections, false);
  });

  test('is not shown in tiles view (nor its hint)', async () => {
    const { root } = await editor({ col: { view_mode: 'tiles', hide_empty_sections: true } });
    assert.equal(toggleRow(root, 'Hide empty sections'), undefined);
    assert.equal(toggleRow(root, 'Compact') !== undefined, true, 'Compact stays');
    assert.ok(![...root.querySelectorAll('.hint')].some((e) => e.textContent.startsWith('List view only:')));
  });

  test('German labels and hint', async () => {
    const { root } = await editor({ language: 'de' });
    const section = displaySection(root, 'Darstellung');
    assert.ok([...section.querySelectorAll('.group-label')].some((e) => e.textContent.trim() === 'Karte'));
    const row = toggleRow(section, 'Leere Bereiche ausblenden');
    assert.ok(row, 'German toggle label present');
    assert.equal(row.querySelector('ha-switch').getAttribute('aria-label'), 'Leere Bereiche ausblenden');
    assert.equal(row.style.gridColumn, '1 / -1');
    assert.ok([...section.querySelectorAll('.hint')].some((e) =>
      e.textContent === 'Nur Listenansicht: Blendet Bereichsüberschriften aus, die aktuell keine sichtbaren Aufgaben enthalten. Maßgeblich sind aktive Filter wie „Offen“ oder „Erledigt“.'));
  });
});
