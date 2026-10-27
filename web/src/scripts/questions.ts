// Questions page: answering and grading in the browser, results by topic, stage, level and theme,
// filters and sorting. Grading rules: src/lib/grading.ts (shared with the question validator).
import { grade, type GradingKey, type Response } from '../lib/grading';
import { format, readJson, store, type StoredResult } from './storage';

interface PageData {
  keys: Record<string, GradingKey>;
  labels: { topic: Record<string, string>; stage: Record<string, string>; level: Record<string, string>; theme: Record<string, string> };
  strings: Record<'correct' | 'partly' | 'wrong' | 'scored' | 'needAnswer' | 'answeredOf' | 'resetConfirm', string>;
  plurals: { showing: Record<string, string>; resultsTotal: Record<string, string> };
}

const data = readJson<PageData>('questions-data');
const nav = readJson<{ tracks: Record<string, { questions: string }> }>('nav-data');
const lang = document.documentElement.lang;
const number = new Intl.NumberFormat(lang, { maximumFractionDigits: 2 });
const container = document.querySelector<HTMLElement>('[data-items]');
const items = [...document.querySelectorAll<HTMLElement>('[data-question]')];
const qid = (item: HTMLElement) => item.dataset.question!;
const fill = (template: string, vars: Record<string, string | number>) => template.replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? ''));

document.querySelector<HTMLSelectElement>('[data-track-select]')?.addEventListener('change', (event) => {
  const url = nav?.tracks[(event.target as HTMLSelectElement).value]?.questions;
  if (url) location.href = url;
});

/* Opening and closing */

function setOpen(item: HTMLElement, open: boolean) {
  item.querySelector('.q-toggle')!.setAttribute('aria-expanded', String(open));
  item.querySelector<HTMLElement>('.q-content')!.hidden = !open;
}

/* Responses */

const inputs = (item: HTMLElement) => [...item.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('.q-form input, .q-form textarea')];

function collect(item: HTMLElement): Response | null {
  const type = item.dataset.type;
  if (type === 'single' || type === 'multi') {
    const keys = [...item.querySelectorAll<HTMLInputElement>('.opt input:checked')].map((input) => input.value);
    return keys.length ? { kind: 'choice', keys } : null;
  }
  const field = item.querySelector<HTMLInputElement | HTMLTextAreaElement>('[data-input]');
  return field && field.value.trim() ? { kind: 'text', value: field.value } : null;
}

function restore(item: HTMLElement, response: Response) {
  if (response.kind === 'choice') {
    item.querySelectorAll<HTMLInputElement>('.opt input').forEach((input) => (input.checked = response.keys.includes(input.value)));
  } else if (response.kind === 'text') {
    const field = item.querySelector<HTMLInputElement | HTMLTextAreaElement>('[data-input]');
    if (field) field.value = response.value;
  } else if (response.kind === 'checklist') {
    item.querySelectorAll<HTMLInputElement>('[data-check-item]').forEach((input) => (input.checked = response.ids.includes(input.value)));
  }
}

/* Showing a result */

function verdict(result: StoredResult) {
  if (result.score >= result.max) return { label: data!.strings.correct, chip: 'chip-known', feedback: 'is-ok' };
  if (result.score > 0) return { label: data!.strings.partly, chip: 'chip-review', feedback: 'is-partial' };
  return { label: data!.strings.wrong, chip: 'chip-wrong', feedback: 'is-bad' };
}

function show(item: HTMLElement, result: StoredResult | undefined) {
  const type = item.dataset.type;
  const chip = item.querySelector<HTMLElement>('[data-result]')!;
  const feedback = item.querySelector<HTMLElement>('[data-feedback]')!;
  const answer = item.querySelector<HTMLElement>('[data-answer]')!;
  const check = item.querySelector<HTMLElement>('[data-check]');
  const reveal = item.querySelector<HTMLElement>('[data-reveal]');
  const retry = item.querySelector<HTMLElement>('[data-retry]')!;

  chip.className = 'chip';
  feedback.className = 'q-feedback';
  item.querySelectorAll('.opt').forEach((opt) => opt.classList.remove('is-correct', 'is-wrong'));

  if (!result) {
    chip.hidden = true;
    feedback.textContent = '';
    if (type !== 'open') answer.hidden = true;
    inputs(item).forEach((input) => (input.disabled = false));
    if (check) check.hidden = false;
    if (reveal) reveal.hidden = false;
    retry.hidden = true;
    return;
  }

  const v = verdict(result);
  const scored = fill(data!.strings.scored, { score: number.format(result.score), max: number.format(result.max) });
  chip.hidden = false;
  chip.classList.add(v.chip);
  chip.textContent = `${v.label} · ${scored}`;
  feedback.classList.add(v.feedback);
  feedback.textContent = `${v.label}: ${scored}`;
  answer.hidden = false;
  if (check) check.hidden = true;
  if (reveal) reveal.hidden = true;
  retry.hidden = false;
  if (type !== 'open') inputs(item).forEach((input) => (input.disabled = true));
  restore(item, result.response);

  if (type === 'single' || type === 'multi') {
    const key = data!.keys[qid(item)];
    const correct = new Set((Array.isArray(key.answer) ? key.answer : [key.answer]).map(String));
    const chosen = new Set(result.response.kind === 'choice' ? result.response.keys : []);
    item.querySelectorAll<HTMLElement>('.opt').forEach((opt) => {
      const optionKey = opt.dataset.opt!;
      if (correct.has(optionKey)) opt.classList.add('is-correct');
      else if (chosen.has(optionKey)) opt.classList.add('is-wrong');
    });
  }
}

function record(item: HTMLElement, response: Response) {
  const key = data!.keys[qid(item)];
  const { score, max } = grade(key, response);
  const result: StoredResult = { score, max, at: new Date().toISOString(), response };
  store.setResult(qid(item), result);
  show(item, result);
  renderResults();
  applyFilters();
}

function resetItem(item: HTMLElement) {
  store.setResult(qid(item), null);
  inputs(item).forEach((input) => {
    if (input instanceof HTMLInputElement && (input.type === 'radio' || input.type === 'checkbox')) input.checked = false;
    else input.value = '';
  });
  item.querySelectorAll<HTMLInputElement>('[data-check-item]').forEach((input) => (input.checked = false));
  show(item, undefined);
  if (item.dataset.type === 'open') item.querySelector<HTMLElement>('[data-answer]')!.hidden = true;
}

/* Results by topic, stage, level and theme */

interface Tally {
  earned: number;
  max: number;
  answered: number;
  total: number;
}

const humanize = (id: string) => id.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());

function renderResults() {
  if (!data) return;
  const results = store.results();
  const overall: Tally = { earned: 0, max: 0, answered: 0, total: 0 };
  const groups: Record<string, Map<string, Tally>> = { topic: new Map(), stage: new Map(), level: new Map(), theme: new Map() };
  const add = (map: Map<string, Tally>, key: string, earned: number, max: number, answered: boolean) => {
    const tally = map.get(key) ?? { earned: 0, max: 0, answered: 0, total: 0 };
    tally.earned += earned;
    tally.max += max;
    tally.total += 1;
    if (answered) tally.answered += 1;
    map.set(key, tally);
  };

  for (const item of items) {
    const max = Number(item.dataset.points);
    const result = results[qid(item)];
    const earned = result ? result.score : 0;
    add(new Map([['all', overall]]), 'all', earned, max, !!result);
    add(groups.topic, item.dataset.topic!, earned, max, !!result);
    add(groups.stage, item.dataset.stage!, earned, max, !!result);
    add(groups.level, item.dataset.level!, earned, max, !!result);
    for (const theme of (item.dataset.themes ?? '').split(' ').filter(Boolean)) add(groups.theme, theme, earned, max, !!result);
  }

  const total = document.querySelector('[data-results-total]');
  if (total) {
    total.textContent = format(
      data.plurals.resultsTotal,
      { score: number.format(overall.earned), max: number.format(overall.max), answered: overall.answered, total: overall.total },
      overall.max,
      lang,
    );
  }
  const bar = document.querySelector<HTMLElement>('[data-results-bar]');
  if (bar) bar.style.width = `${overall.max ? (overall.earned / overall.max) * 100 : 0}%`;
  const anyAnswered = overall.answered > 0;
  document.querySelector<HTMLElement>('[data-results-empty]')!.hidden = anyAnswered;
  document.querySelector<HTMLElement>('[data-results-grid]')!.hidden = !anyAnswered;
  document.querySelector<HTMLElement>('[data-reset]')!.hidden = !anyAnswered;

  // Themes without a name in the track's themes.md fall back to a readable form of the id.
  const label = (group: string, key: string) =>
    data.labels[group as keyof PageData['labels']][key] ?? (group === 'theme' ? humanize(key) : key);
  const order: Record<string, (a: [string, Tally], b: [string, Tally]) => number> = {
    topic: () => 0,
    stage: (a, b) => a[0].localeCompare(b[0]),
    level: (a, b) => Object.keys(data.labels.level).indexOf(a[0]) - Object.keys(data.labels.level).indexOf(b[0]),
    theme: (a, b) => b[1].max - a[1].max || a[0].localeCompare(b[0]),
  };
  for (const [group, map] of Object.entries(groups)) {
    const list = document.querySelector(`[data-group="${group}"]`);
    if (!list) continue;
    list.replaceChildren(
      ...[...map].sort(order[group]).map(([key, tally]) => {
        const li = document.createElement('li');
        li.title = fill(data.strings.answeredOf, { answered: tally.answered, total: tally.total });
        const name = document.createElement('span');
        name.className = 'row-label';
        name.textContent = label(group, key);
        const score = document.createElement('span');
        score.className = 'row-score';
        score.textContent = `${number.format(tally.earned)} / ${number.format(tally.max)}`;
        const track = document.createElement('span');
        track.className = 'row-bar';
        const fillBar = document.createElement('span');
        fillBar.style.width = `${tally.max ? (tally.earned / tally.max) * 100 : 0}%`;
        track.append(fillBar);
        li.append(name, score, track);
        return li;
      }),
    );
  }
}

/* Filters and sorting */

function applyFilters() {
  const checked = (selector: string) => new Set([...document.querySelectorAll<HTMLInputElement>(`${selector}:checked`)].map((input) => input.value));
  const levels = checked('[data-filter-level]');
  const topics = checked('[data-filter-topic]');
  const pools = document.querySelector('[data-filter-pool]') ? checked('[data-filter-pool]') : null;
  const show = document.querySelector<HTMLInputElement>('[data-filter-show]:checked')?.value ?? 'all';
  const results = store.results();
  let shown = 0;
  // Number the questions in their current (possibly re-sorted) order on the page.
  const ordered = container ? [...container.querySelectorAll<HTMLElement>('[data-question]')] : items;
  for (const item of ordered) {
    const result = results[qid(item)];
    const visible =
      levels.has(item.dataset.level!) &&
      topics.has(item.dataset.topic!) &&
      (!pools || pools.has(item.dataset.pool!)) &&
      (show === 'all' || (show === 'review' && !!result && result.score < result.max) || (show === 'new' && !result));
    item.hidden = !visible;
    if (visible) item.querySelector('[data-n]')!.textContent = `Q${++shown}`;
  }
  const showing = document.querySelector('[data-showing]');
  if (showing && data) showing.textContent = format(data.plurals.showing, { shown, total: items.length }, items.length, lang);
  const empty = document.querySelector<HTMLElement>('[data-no-match]');
  if (empty) empty.hidden = shown > 0;
}

const LEVEL_RANK: Record<string, number> = { junior: 0, middle: 1, senior: 2 };
function sortItems(by: string) {
  if (!container) return;
  const sorted = [...items];
  if (by === 'level') sorted.sort((a, b) => (LEVEL_RANK[a.dataset.level!] ?? 9) - (LEVEL_RANK[b.dataset.level!] ?? 9) || Number(a.dataset.order) - Number(b.dataset.order));
  else if (by === 'random') {
    for (let i = sorted.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [sorted[i], sorted[j]] = [sorted[j], sorted[i]];
    }
  } else sorted.sort((a, b) => Number(a.dataset.order) - Number(b.dataset.order));
  container.append(...sorted);
  applyFilters();
}

/* Wiring */

for (const item of items) {
  item.querySelector('.q-toggle')!.addEventListener('click', () => {
    setOpen(item, item.querySelector('.q-toggle')!.getAttribute('aria-expanded') !== 'true');
  });
  item.querySelector<HTMLFormElement>('[data-form]')!.addEventListener('submit', (event) => {
    event.preventDefault();
    if (item.dataset.type === 'open') return;
    const response = collect(item);
    const feedback = item.querySelector<HTMLElement>('[data-feedback]')!;
    if (!response) {
      feedback.className = 'q-feedback';
      feedback.textContent = data?.strings.needAnswer ?? '';
      return;
    }
    record(item, response);
  });
  item.querySelector('[data-reveal]')?.addEventListener('click', () => {
    item.querySelector<HTMLElement>('[data-answer]')!.hidden = false;
    item.querySelector<HTMLElement>('[data-reveal]')!.hidden = true;
  });
  item.querySelector('[data-save-checklist]')?.addEventListener('click', () => {
    const ids = [...item.querySelectorAll<HTMLInputElement>('[data-check-item]:checked')].map((input) => input.value);
    record(item, { kind: 'checklist', ids });
  });
  item.querySelectorAll<HTMLButtonElement>('[data-self]').forEach((button) =>
    button.addEventListener('click', () => record(item, { kind: 'self', knew: button.dataset.self === 'knew' })),
  );
  item.querySelector('[data-retry]')!.addEventListener('click', () => {
    resetItem(item);
    renderResults();
    applyFilters();
  });
}

document.querySelector('[data-expand-all]')?.addEventListener('click', () => items.forEach((item) => !item.hidden && setOpen(item, true)));
document.querySelector('[data-collapse-all]')?.addEventListener('click', () => items.forEach((item) => setOpen(item, false)));
document.querySelectorAll('[data-filter-level], [data-filter-topic], [data-filter-pool], [data-filter-show]').forEach((input) => input.addEventListener('change', applyFilters));
document.querySelector<HTMLSelectElement>('[data-sort]')?.addEventListener('change', (event) => sortItems((event.target as HTMLSelectElement).value));
document.querySelector('[data-reset]')?.addEventListener('click', () => {
  if (!data || !confirm(data.strings.resetConfirm)) return;
  store.clearResults(items.map(qid));
  items.forEach(resetItem);
  renderResults();
  applyFilters();
});

// ?topic=<id> (from the roadmap and lesson pages) narrows the list to that topic.
const onlyTopic = new URLSearchParams(location.search).get('topic');
if (onlyTopic && items.some((item) => item.dataset.topic === onlyTopic)) {
  document.querySelectorAll<HTMLInputElement>('[data-filter-topic]').forEach((input) => (input.checked = input.value === onlyTopic));
}

const saved = store.results();
for (const item of items) show(item, saved[qid(item)]);
// A link to a question's anchor opens that question.
const target = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
if (target?.matches('[data-question]')) setOpen(target, true);

renderResults();
applyFilters();
