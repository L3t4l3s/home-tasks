/**
 * Clearing the Done section: the trash button between the count badge and
 * the caret deletes the visible completed one-off tasks. Completed recurring
 * tasks stay for their next occurrence, and the confirmation says so.
 */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { loadCard } from './setup.mjs';

const LISTS = [{ id: 'L1', name: 'Household' }];
const SECTIONS = [
  { id: 'S_A', name: 'Kitchen', sort_order: 0 },
  { id: 'S_B', name: 'Garden', sort_order: 1 },
];

const TASK = (over) => ({
  completed: false, notes: '', due_date: null, due_time: null, sub_items: [],
  priority: null, reminders: [], recurrence_enabled: false, recurrence_value: 1,
  recurrence_unit: null, tags: [], assigned_person: null, image_url: null,
  history: [], section_id: null, ...over,
});

const TASKS = [
  TASK({ id: 'T1', title: 'Water the plants', sort_order: 0, section_id: 'S_A', tags: ['home'] }),
  TASK({ id: 'T2', title: 'Buy milk', sort_order: 1, completed: true, section_id: 'S_A', tags: ['home'] }),
  TASK({ id: 'T3', title: 'Call back', sort_order: 2, completed: true, tags: ['work'] }),
  TASK({
    id: 'T4', title: 'Take out the bins', sort_order: 3, completed: true,
    section_id: 'S_A', tags: ['home'],
    recurrence_enabled: true, recurrence_unit: 'days',
  }),
];

const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));
async function flush() {
  for (let i = 0; i < 8; i++) await tick();
}

async function clickFilter(card, label) {
  const btn = [...card.shadowRoot.querySelectorAll('.filter-btn')]
    .find((b) => b.textContent.trim() === label);
  assert.ok(btn, `filter button ${label} present`);
  btn.click();
  await tick(230);
}

function makeHass({ tasks = TASKS, sections = SECTIONS, external = false, failId = null } = {}) {
  let state = tasks.map((t) => ({ ...t }));
  const calls = [];
  const services = [];
  return {
    language: 'en',
    states: {},
    auth: {},
    calls,
    services,
    callWS: async (msg) => {
      calls.push(msg);
      if (msg.type === 'home_tasks/get_lists') return { lists: LISTS };
      if (msg.type === 'home_tasks/get_external_lists') {
        return {
          external_lists: external
            ? [{ entity_id: 'todo.ext', name: 'External', linked: true, capabilities: {} }]
            : [],
        };
      }
      if (msg.type === 'home_tasks/get_tasks') {
        return { tasks: state.map((t) => ({ ...t })), sections };
      }
      if (msg.type === 'home_tasks/get_external_tasks') {
        return { tasks: state.map((t) => ({ ...t })), sections };
      }
      if (msg.type === 'home_tasks/delete_completed_tasks') {
        const ids = new Set(msg.task_ids.map(String));
        state = state.filter((t) => !ids.has(String(t.id)));
        return { deleted: msg.task_ids };
      }
      if (msg.type === 'home_tasks/delete_external_overlay') return null;
      return null;
    },
    callService: async (domain, service, data, target) => {
      services.push({ domain, service, data, target });
      if (external && service === 'remove_item') {
        if (String(data.item) === String(failId)) throw new Error('read-only list');
        state = state.filter((t) => String(t.id) !== String(data.item));
      }
    },
  };
}

async function mount(colExtra = {}, options = {}) {
  const { HomeTasksCard } = await loadCard({ force: true });
  const hass = makeHass(options);
  const card = new HomeTasksCard();
  const col = options.external
    ? { entity_id: 'todo.ext', default_filter: 'all', ...colExtra }
    : { list_id: 'L1', default_filter: 'all', ...colExtra };
  card.setConfig({ columns: [col] });
  card.hass = hass;
  await flush();
  return { card, hass };
}

const doneHeader = (card) =>
  card.shadowRoot.querySelector('.section-header[data-section-id="__done__"]');
const deleteBtn = (card) => doneHeader(card)?.querySelector('.done-delete-btn') ?? null;
const filterDeleteBtn = (card) => card.shadowRoot.querySelector('.filters .done-delete-btn');
const badge = (card) => doneHeader(card)?.querySelector('.sub-badge')?.textContent.trim();
const titles = (card) =>
  [...card.shadowRoot.querySelectorAll('.task .task-title')].map((e) => e.textContent.trim());
const dialogOf = (card) => card.shadowRoot.querySelector('dialog.ht-confirm');

async function openDialog(card, btn = deleteBtn(card) || filterDeleteBtn(card)) {
  assert.ok(btn, 'trash button present');
  btn.click();
  await tick();
  const dlg = dialogOf(card);
  assert.ok(dlg, 'confirmation dialog opened');
  return dlg;
}

async function confirm(card, primary) {
  const dlg = await openDialog(card);
  dlg.querySelector(primary ? '.ht-confirm-btn.primary' : '.ht-confirm-btn:not(.primary)').click();
  await flush();
}

describe('clear completed in the Done header', () => {
  test('trash button sits between the count badge and the caret', async () => {
    const { card } = await mount();
    const header = doneHeader(card);
    assert.ok(header);
    const kids = [...header.children];
    const badgeIdx = kids.findIndex((e) => e.classList.contains('sub-badge'));
    const btnIdx = kids.findIndex((e) => e.classList.contains('done-delete-btn'));
    const caretIdx = kids.findIndex((e) => e.classList.contains('section-caret'));
    assert.ok(badgeIdx >= 0 && btnIdx === badgeIdx + 1 && caretIdx === btnIdx + 1);
    const btn = kids[btnIdx];
    assert.equal(btn.tagName, 'BUTTON');
    assert.equal(btn.type, 'button');
    assert.equal(btn.title, 'Delete completed tasks');
    assert.equal(btn.getAttribute('aria-label'), 'Delete completed tasks');
    assert.equal(btn.querySelector('ha-icon')?.getAttribute('icon'), 'mdi:delete-outline');
    assert.equal(badge(card), '3');
  });

  test('confirmation names the count, mentions recurring tasks, cancel does nothing', async () => {
    const { card, hass } = await mount();
    const dlg = await openDialog(card);
    assert.equal(
      dlg.querySelector('.ht-confirm-msg').textContent,
      'Delete all 2 completed tasks? Completed recurring tasks stay and will reopen at their next occurrence.',
    );
    assert.equal(dlg.querySelector('.ht-confirm-btn.primary').textContent, 'Delete');
    assert.equal(doneHeader(card).classList.contains('collapsed'), false, 'clicking the button does not collapse');
    dlg.querySelector('.ht-confirm-btn:not(.primary)').click();
    await flush();
    assert.equal(dialogOf(card), null);
    assert.equal(hass.calls.filter((c) => c.type === 'home_tasks/delete_completed_tasks').length, 0);
    assert.equal(badge(card), '3');
    assert.deepEqual(titles(card).sort(), ['Buy milk', 'Call back', 'Take out the bins', 'Water the plants']);
    assert.ok(deleteBtn(card), 'button is available again after cancel');
  });

  test('confirming deletes visible one-off done tasks and leaves recurring ones', async () => {
    const { card, hass } = await mount();
    await confirm(card, true);
    const call = hass.calls.find((c) => c.type === 'home_tasks/delete_completed_tasks');
    assert.ok(call, 'bulk delete command sent');
    assert.equal(call.list_id, 'L1');
    assert.deepEqual([...call.task_ids].sort(), ['T2', 'T3']);
    assert.equal(hass.calls.filter((c) => c.type === 'home_tasks/delete_task').length, 0);
    assert.equal(badge(card), '1');
    assert.deepEqual(titles(card).sort(), ['Take out the bins', 'Water the plants']);
    assert.equal(deleteBtn(card), null, 'no trash button when only recurring done tasks remain');
  });

  test('no trash button when only recurring completed tasks are shown', async () => {
    const tasks = [
      TASK({ id: 'T1', title: 'Water the plants', sort_order: 0 }),
      TASK({
        id: 'T4', title: 'Take out the bins', sort_order: 1, completed: true,
        recurrence_enabled: true, recurrence_unit: 'days',
      }),
    ];
    const { card } = await mount({}, { tasks, sections: [] });
    assert.equal(badge(card), '1');
    assert.equal(deleteBtn(card), null);
  });

  test('tag chip narrows the Done section and the deletion to its visible tasks', async () => {
    const { card, hass } = await mount();
    const chip = card.shadowRoot.querySelector('.tag-chip[data-tag="work"]');
    assert.ok(chip);
    chip.click();
    await tick(230);
    assert.equal(badge(card), '1');
    const dlg = await openDialog(card);
    assert.equal(dlg.querySelector('.ht-confirm-msg').textContent, 'Delete all 1 completed tasks?');
    dlg.querySelector('.ht-confirm-btn.primary').click();
    await flush();
    const call = hass.calls.find((c) => c.type === 'home_tasks/delete_completed_tasks');
    assert.deepEqual([...call.task_ids], ['T3']);
    assert.ok(!titles(card).includes('Call back'));
    assert.equal(doneHeader(card), null, 'no done tasks match the active work chip anymore');
    card._columns[0].tagFilters.clear();
    card._render();
    await tick();
    assert.equal(badge(card), '2', 'Buy milk and the recurring task remain in Done');
  });

  test('a preset tag filter also narrows the deletion to what Done shows', async () => {
    const { card, hass } = await mount({ filters: { labels: ['work'] } });
    assert.equal(badge(card), '1');
    await openDialog(card);
    dialogOf(card).querySelector('.ht-confirm-btn.primary').click();
    await flush();
    const call = hass.calls.find((c) => c.type === 'home_tasks/delete_completed_tasks');
    assert.deepEqual([...call.task_ids], ['T3']);
  });

  test('Open filter has no Done header or trash button', async () => {
    const { card } = await mount({ default_filter: 'open' });
    assert.equal(doneHeader(card), null);
    assert.equal(deleteBtn(card), null);
  });

  test('Done filter in an un-sectioned list: rows directly under the filter row, trash at its right edge after sort', async () => {
    const tasks = [
      TASK({ id: 'T1', title: 'Open one', sort_order: 0 }),
      TASK({ id: 'T2', title: 'Done one', sort_order: 1, completed: true }),
    ];
    const { card, hass } = await mount({ default_filter: 'done' }, { tasks, sections: [] });
    assert.equal(doneHeader(card), null, 'no redundant Done header under the Done filter');
    assert.equal(card.shadowRoot.querySelector('.task-list .section-body'), null);
    assert.deepEqual(titles(card), ['Done one']);
    const row = card.shadowRoot.querySelector('.filters');
    const kids = [...row.children];
    assert.ok(kids.at(-1).classList.contains('done-delete-btn'), 'trash is the rightmost item');
    assert.ok(kids.at(-2).classList.contains('sort-btn-wrapper'), 'sort sits left of the trash');
    await confirm(card, true);
    assert.deepEqual(hass.calls.find((c) => c.type === 'home_tasks/delete_completed_tasks').task_ids, ['T2']);
    assert.ok(card.shadowRoot.querySelector('.task-list .empty-state'), 'empty state once the last done task is gone');
    assert.equal(doneHeader(card), null);
    assert.equal(filterDeleteBtn(card), null);
  });

  test('Done filter in a sectioned list with hide_empty_sections: rows flat, filter-row trash with sort to its left', async () => {
    const { card, hass } = await mount({ default_filter: 'done', hide_empty_sections: true });
    assert.equal(doneHeader(card), null);
    assert.deepEqual(
      [...card.shadowRoot.querySelectorAll('.section-header .section-name')].map((e) => e.textContent),
      [],
    );
    assert.deepEqual(titles(card), ['Buy milk', 'Call back', 'Take out the bins']);
    const kids = [...card.shadowRoot.querySelector('.filters').children];
    assert.ok(kids.at(-1).classList.contains('done-delete-btn'));
    assert.ok(kids.at(-2).classList.contains('sort-btn-wrapper'));
    const dlg = await openDialog(card, filterDeleteBtn(card));
    assert.match(dlg.querySelector('.ht-confirm-msg').textContent, /Delete all 2 completed tasks\?.*recurring/);
    dlg.querySelector('.ht-confirm-btn.primary').click();
    await flush();
    assert.deepEqual(
      [...hass.calls.find((c) => c.type === 'home_tasks/delete_completed_tasks').task_ids].sort(),
      ['T2', 'T3'],
    );
    assert.deepEqual(titles(card), ['Take out the bins']);
    assert.equal(filterDeleteBtn(card), null, 'hidden when only recurring done tasks remain');
  });

  test('Done filter with sections visible keeps section headers, Done header and its trash', async () => {
    const { card, hass } = await mount({ default_filter: 'done' });
    assert.deepEqual(
      [...card.shadowRoot.querySelectorAll('.section-header .section-name')].map((e) => e.textContent),
      ['Kitchen', 'Garden', 'Done'],
    );
    assert.ok(doneHeader(card));
    assert.equal(badge(card), '3');
    assert.ok(deleteBtn(card), 'trash stays in the Done header');
    assert.equal(filterDeleteBtn(card), null, 'no trash in the filter row');
    assert.deepEqual(titles(card), ['Buy milk', 'Call back', 'Take out the bins']);
    await confirm(card, true);
    assert.deepEqual(
      [...hass.calls.find((c) => c.type === 'home_tasks/delete_completed_tasks').task_ids].sort(),
      ['T2', 'T3'],
    );
    assert.equal(badge(card), '1');
    assert.equal(deleteBtn(card), null, 'hidden when only the recurring task remains');
  });

  test('switching between All and Done moves the trash between Done header and filter row', async () => {
    const { card } = await mount({ hide_empty_sections: true });
    assert.ok(deleteBtn(card), 'header trash under All');
    assert.equal(filterDeleteBtn(card), null);

    await clickFilter(card, 'Done');
    assert.equal(doneHeader(card), null);
    assert.equal(deleteBtn(card), null);
    assert.ok(filterDeleteBtn(card), 'filter-row trash under Done');
    assert.deepEqual(titles(card), ['Buy milk', 'Call back', 'Take out the bins']);

    await clickFilter(card, 'All');
    assert.ok(deleteBtn(card), 'header trash returns under All');
    assert.equal(filterDeleteBtn(card), null);
  });

  test('Done filter with hidden filters and hidden empty sections keeps the clear action right-aligned', async () => {
    const { card } = await mount({ default_filter: 'done', show_filters: false, hide_empty_sections: true });
    assert.equal(doneHeader(card), null);
    assert.equal(card.shadowRoot.querySelector('.filters .filter-btn'), null);
    assert.ok(filterDeleteBtn(card), 'trash still available when filter buttons are hidden');
  });

  test('un-sectioned list with only open tasks stays header-free', async () => {
    const tasks = [TASK({ id: 'T1', title: 'Open one', sort_order: 0 })];
    const { card } = await mount({}, { tasks, sections: [] });
    assert.equal(doneHeader(card), null);
    assert.equal(titles(card).join(), 'Open one');
  });

  test('linked list deletes each visible done task through the provider and cleans its overlay', async () => {
    const { card, hass } = await mount({}, { external: true });
    assert.equal(badge(card), '3');
    const dlg = await openDialog(card);
    assert.match(dlg.querySelector('.ht-confirm-msg').textContent, /Delete all 2 completed tasks\?.*recurring/);
    dlg.querySelector('.ht-confirm-btn.primary').click();
    await flush();
    const removed = hass.services.filter((s) => s.service === 'remove_item');
    assert.deepEqual(removed.map((s) => s.data.item).sort(), ['T2', 'T3']);
    assert.ok(removed.every((s) => s.target.entity_id === 'todo.ext'));
    const cleaned = hass.calls.filter((c) => c.type === 'home_tasks/delete_external_overlay');
    assert.deepEqual(cleaned.map((c) => c.task_uid).sort(), ['T2', 'T3']);
    assert.equal(hass.calls.filter((c) => c.type === 'home_tasks/delete_completed_tasks').length, 0);
    assert.equal(badge(card), '1');
    assert.equal(deleteBtn(card), null);
  });

  test('a provider refusal on one linked task shows an error and keeps the others reported', async () => {
    const { card, hass } = await mount({}, { external: true, failId: 'T2' });
    await confirm(card, true);
    const cleaned = hass.calls.filter((c) => c.type === 'home_tasks/delete_external_overlay');
    assert.deepEqual(cleaned.map((c) => c.task_uid), ['T3'], 'failed task overlay is not cleared');
    assert.ok(card.shadowRoot.querySelector('.toast-error'), 'error toast shown');
    assert.equal(badge(card), '2', 'failed task is shown again after reload');
    assert.ok(deleteBtn(card));
  });
});
