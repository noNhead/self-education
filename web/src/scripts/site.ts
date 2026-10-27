// Runs on every page: theme toggle, header links for the learner's current track, search, code copy.
import { readJson, store } from './storage';

interface NavData {
  tracks: Record<string, { title: string; roadmap: string; learn: string; questions: string; topics: string[] }>;
  defaultTrack: string;
  pageTrack: string | null;
  lang: string;
  lessonBase: string;
}
interface Strings {
  copy: string;
  copied: string;
  searchEmpty: string;
  searchLesson: string;
  searchQuestion: string;
}

const nav = readJson<NavData>('nav-data');
const strings = readJson<Strings>('ui-strings');

/* Theme */
const toggle = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
function syncThemeButton() {
  if (!toggle) return;
  const dark = document.documentElement.dataset.theme === 'dark';
  toggle.setAttribute('aria-label', (dark ? toggle.dataset.labelLight : toggle.dataset.labelDark) ?? '');
}
syncThemeButton();
toggle?.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  store.setTheme(next);
  syncThemeButton();
  document.dispatchEvent(new CustomEvent('its:themechange'));
});

/* Header links follow the learner's current track. */
if (nav) {
  if (nav.pageTrack) store.setTrack(nav.pageTrack);
  const current = nav.pageTrack ?? store.track();
  const track = current && nav.tracks[current] ? current : null;
  if (track) {
    const links = nav.tracks[track];
    const last = store.last();
    const learn = last && last.track === track ? `${nav.lessonBase}${last.topicId.split('.').join('/')}/` : links.learn;
    const set = (id: string, url: string) => {
      const a = document.querySelector<HTMLAnchorElement>(`.main-nav [data-nav="${id}"]`);
      if (a && !a.hasAttribute('aria-current')) a.href = url;
    };
    set('roadmap', links.roadmap);
    set('learn', learn);
    set('questions', links.questions);
  }
}

/* Search */
interface SearchItem {
  t: string; // title
  m: string; // meta line (track, topic)
  u: string; // url
  k: 'lesson' | 'question';
  x: string; // lowercased text to match against
}

const search = document.querySelector<HTMLElement>('[data-search]');
const input = search?.querySelector<HTMLInputElement>('input');
const results = search?.querySelector<HTMLUListElement>('.search-results');
const kbd = search?.querySelector<HTMLElement>('[data-search-kbd]');
let index: SearchItem[] | undefined;
let loading: Promise<void> | undefined;
let active = -1;

if (kbd && /Mac|iPhone|iPad/.test(navigator.platform)) kbd.textContent = '⌘ K';

function loadIndex() {
  loading ??= fetch(search!.dataset.index!)
    .then((response) => response.json())
    .then((items: SearchItem[]) => {
      index = items;
    })
    .catch(() => {
      index = [];
    });
  return loading;
}

function closeResults() {
  if (!results || !input) return;
  results.hidden = true;
  input.setAttribute('aria-expanded', 'false');
  input.removeAttribute('aria-activedescendant');
  active = -1;
}

function setActive(next: number) {
  const options = results ? [...results.querySelectorAll<HTMLLIElement>('[role="option"]')] : [];
  if (!options.length || !input) return;
  active = (next + options.length) % options.length;
  options.forEach((option, i) => option.setAttribute('aria-selected', String(i === active)));
  input.setAttribute('aria-activedescendant', options[active].id);
  options[active].scrollIntoView({ block: 'nearest' });
}

function render(query: string) {
  if (!results || !input || !strings) return;
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return closeResults();
  const matches = (index ?? [])
    .filter((item) => terms.every((term) => item.x.includes(term)))
    .map((item) => ({ item, score: terms.filter((term) => item.t.toLowerCase().includes(term)).length + (item.k === 'lesson' ? 0.5 : 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);
  results.replaceChildren();
  if (!matches.length) {
    const li = document.createElement('li');
    li.className = 'search-empty';
    li.textContent = strings.searchEmpty;
    results.append(li);
  }
  matches.forEach(({ item }, i) => {
    const li = document.createElement('li');
    li.id = `search-option-${i}`;
    li.setAttribute('role', 'option');
    li.setAttribute('aria-selected', 'false');
    const a = document.createElement('a');
    a.href = item.u;
    a.tabIndex = -1;
    const title = document.createElement('span');
    title.className = 'search-title';
    title.textContent = item.t;
    const meta = document.createElement('span');
    meta.className = 'search-meta';
    meta.textContent = `${item.k === 'lesson' ? strings.searchLesson : strings.searchQuestion} · ${item.m}`;
    a.append(title, meta);
    li.append(a);
    results.append(li);
  });
  active = -1;
  results.hidden = false;
  input.setAttribute('aria-expanded', 'true');
}

input?.addEventListener('focus', () => void loadIndex());
input?.addEventListener('input', async () => {
  await loadIndex();
  render(input.value);
});
input?.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    setActive(active + 1);
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    setActive(active - 1);
  } else if (event.key === 'Enter') {
    const link = results?.querySelectorAll<HTMLAnchorElement>('[role="option"] a')[Math.max(active, 0)];
    if (link) {
      event.preventDefault();
      location.href = link.href;
    }
  } else if (event.key === 'Escape') {
    if (!results?.hidden) closeResults();
    else input.value = '';
  }
});
document.addEventListener('click', (event) => {
  if (search && !search.contains(event.target as Node)) closeResults();
});
document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    input?.focus();
    input?.select();
  }
});

/* Copy buttons on code frames */
document.addEventListener('click', async (event) => {
  const button = (event.target as Element).closest<HTMLButtonElement>('[data-copy]');
  if (!button || !strings) return;
  const lines = button.closest('.code-frame')?.querySelectorAll('pre .line');
  if (!lines) return;
  const text = [...lines].map((line) => line.textContent ?? '').join('\n');
  const label = button.querySelector('[data-copy-label]');
  try {
    await navigator.clipboard.writeText(text);
    if (label) label.textContent = strings.copied;
  } catch {
    return;
  }
  setTimeout(() => {
    if (label) label.textContent = strings.copy;
  }, 1500);
});
