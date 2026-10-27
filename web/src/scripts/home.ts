// Themes page: area filter and the "Continue learning" card.
import { format, readJson, store } from './storage';

const data = readJson<{ topicsByTrack: Record<string, string[]>; countForms: Record<string, string> }>('home-data');
const lang = document.documentElement.lang;

const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-filter]')];
const areas = [...document.querySelectorAll<HTMLElement>('.area')];
buttons.forEach((button) =>
  button.addEventListener('click', () => {
    const group = button.dataset.filter;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    areas.forEach((area) => (area.hidden = group !== 'all' && area.dataset.group !== group));
  }),
);

const last = store.last();
const card = document.querySelector<HTMLAnchorElement>('[data-continue]');
const topics = last && data?.topicsByTrack[last.track];
if (card && last && topics?.includes(last.topicId)) {
  const progress = store.progress();
  const done = topics.filter((id) => progress[id] === 'done').length;
  const nav = readJson<{ lessonBase: string }>('nav-data');
  card.href = nav ? `${nav.lessonBase}${last.topicId.split('.').join('/')}/` : last.url;
  card.querySelector('[data-continue-title]')!.textContent = `${last.trackTitle} · ${last.title}`;
  card.querySelector<HTMLElement>('[data-continue-bar]')!.style.width = `${Math.round((done / topics.length) * 100)}%`;
  card.querySelector('[data-continue-count]')!.textContent = format(data!.countForms, { done, total: topics.length }, topics.length, lang);
  card.hidden = false;
}
