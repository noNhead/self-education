// Roadmap page: topic statuses from local progress, the progress bar, and the selected-topic panel.
import { format, readJson, store, type TopicStatus } from './storage';

const data = readJson<{ topics: string[]; labels: Record<TopicStatus, string>; countForms: Record<string, string> }>('roadmap-data');
const lang = document.documentElement.lang;
const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-topic]')];
const panels = [...document.querySelectorAll<HTMLElement>('[data-panel]')];

function render() {
  if (!data) return;
  const progress = store.progress();
  for (const button of buttons) {
    const status = progress[button.dataset.topic!] ?? 'todo';
    button.dataset.status = status;
    button.querySelector('[data-status-label]')!.textContent = `— ${data.labels[status]}`;
  }
  for (const panel of panels) {
    const status = progress[panel.dataset.panel!] ?? 'todo';
    panel.querySelectorAll<HTMLButtonElement>('[data-set-status]').forEach((seg) => seg.setAttribute('aria-pressed', String(seg.dataset.setStatus === status)));
  }
  const done = data.topics.filter((id) => progress[id] === 'done').length;
  const bar = document.querySelector<HTMLElement>('[data-progress-bar]');
  if (bar) bar.style.width = `${Math.round((done / Math.max(data.topics.length, 1)) * 100)}%`;
  const count = document.querySelector('[data-progress-count]');
  if (count) count.textContent = format(data.countForms, { done, total: data.topics.length }, data.topics.length, lang);
}

function select(topicId: string) {
  buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.topic === topicId)));
  panels.forEach((panel) => (panel.hidden = panel.dataset.panel !== topicId));
}

buttons.forEach((button) =>
  button.addEventListener('click', () => {
    select(button.dataset.topic!);
    if (matchMedia('(max-width: 1000px)').matches) document.getElementById('topic-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }),
);
panels.forEach((panel) =>
  panel.querySelectorAll<HTMLButtonElement>('[data-set-status]').forEach((seg) =>
    seg.addEventListener('click', () => {
      store.setStatus(panel.dataset.panel!, seg.dataset.setStatus as TopicStatus);
      render();
    }),
  ),
);

render();
// Start where the learner is: the first topic in progress, else the first not done.
if (data && buttons.length) {
  const progress = store.progress();
  const first =
    data.topics.find((id) => progress[id] === 'progress') ?? data.topics.find((id) => progress[id] !== 'done') ?? data.topics[0];
  select(first);
}
