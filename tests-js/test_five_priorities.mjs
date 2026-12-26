/**
 * five_priorities: urgent (4) and critical (5) are an opt-in per column; the
 * original low/medium/high (1-3) are unchanged.
 */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { loadCard, makeMockHass } from './setup.mjs';

async function makeCard(colConfig, tasks) {
  const { HomeTasksCard } = await loadCard({ force: true });
  const card = new HomeTasksCard();
  card.setConfig({ columns: [{ list_id: 'L1', ...colConfig }] });
  card.hass = makeMockHass();
  card._columns[0].tasks = tasks;
  return card;
}

const T = (id, priority) => ({ id, title: id, sort_order: 0, completed: false, sub_items: [], tags: [], priority });
const buttons = (card, task) => {
  const section = card._buildPrioritySection(task, 0);
  return [...section.querySelectorAll('.priority-btn')].map((b) => b.textContent);
};

describe('five_priorities', () => {
  test('default: three levels, as before', async () => {
    const card = await makeCard({}, [T('a', 2)]);
    assert.deepEqual(buttons(card, T('a', 2)), ['Low', 'Medium', 'High']);
  });

  test('opt-in: five levels', async () => {
    const card = await makeCard({ five_priorities: true }, []);
    assert.deepEqual(buttons(card, T('a', null)), ['Low', 'Medium', 'High', 'Urgent', 'Critical']);
  });

  test('a task already urgent still shows it with the option off', async () => {
    const card = await makeCard({}, []);
    assert.deepEqual(buttons(card, T('a', 4)), ['Low', 'Medium', 'High', 'Urgent', 'Critical']);
  });

  test('labels and badge classes cover 1-5', async () => {
    const card = await makeCard({}, []);
    assert.deepEqual([1, 2, 3, 4, 5].map((p) => card._priorityLabel(p)), ['Low', 'Medium', 'High', 'Urgent', 'Critical']);
    assert.match(card._buildPriorityBadge(T('a', 5)).className, /pri-critical/);
    assert.match(card._buildPriorityBadge(T('a', 3)).className, /pri-high/);
  });

  test('the switch sits with the task features, not with the defaults', async () => {
    const { window } = await loadCard({ force: true });
    const Editor = window.customElements.get('home-tasks-card-editor');
    const ed = new Editor();
    ed.hass = makeMockHass({
      callWS: async (m) => {
        if (m.type === 'home_tasks/get_lists') return { lists: [{ id: 'L1', name: 'Household' }] };
        if (m.type === 'home_tasks/get_external_lists') return { external_lists: [] };
        return null;
      },
    });
    ed.setConfig({ columns: [{ list_id: 'L1' }] });
    window.document.body.appendChild(ed);
    await new Promise((r) => setTimeout(r, 150));
    const row = [...ed.shadowRoot.querySelectorAll('.toggle-row')]
      .find((r) => r.textContent.includes('Five priority levels'));
    assert.ok(row, 'the switch is there');
    assert.match(row.closest('details').querySelector('summary').textContent, /Task features/);
  });

  test('priority sort puts critical before urgent before high', async () => {
    const card = await makeCard({ default_sort: 'priority' }, [T('h', 3), T('c', 5), T('u', 4), T('l', 1)]);
    card._columns[0].sortBy = 'priority';
    const ids = card._filteredTasks(0).map((t) => t.id);
    assert.deepEqual(JSON.parse(JSON.stringify(ids)), ['c', 'u', 'h', 'l']);
  });
});
