// Learner state lives only in this browser (docs/architecture.md). Storage can be unavailable
// (private windows, blocked site data), so every access is guarded and pages work without it.
import type { Response } from '../lib/grading';

export type TopicStatus = 'todo' | 'progress' | 'done';

/** The latest graded attempt at a question, keyed by its global id `<topic>/<local-id>`. */
export interface StoredResult {
  score: number;
  max: number;
  at: string;
  response: Response;
}

export interface LastLesson {
  topicId: string;
  track: string;
  title: string;
  trackTitle: string;
  url: string;
}

const KEYS = {
  theme: 'its:theme',
  track: 'its:track',
  progress: 'its:progress',
  results: 'its:results',
  checks: 'its:checks',
  last: 'its:last',
} as const;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw == null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Not persisted; the page still works for this visit.
  }
}

export const store = {
  theme: () => {
    try {
      return localStorage.getItem(KEYS.theme);
    } catch {
      return null;
    }
  },
  setTheme: (theme: 'light' | 'dark') => {
    try {
      localStorage.setItem(KEYS.theme, theme);
    } catch {}
  },
  track: () => read<string | null>(KEYS.track, null),
  setTrack: (track: string) => write(KEYS.track, track),
  progress: () => read<Record<string, TopicStatus>>(KEYS.progress, {}),
  setStatus: (topicId: string, status: TopicStatus) => {
    const all = store.progress();
    if (status === 'todo') delete all[topicId];
    else all[topicId] = status;
    write(KEYS.progress, all);
  },
  results: () => read<Record<string, StoredResult>>(KEYS.results, {}),
  setResult: (questionId: string, result: StoredResult | null) => {
    const all = store.results();
    if (result) all[questionId] = result;
    else delete all[questionId];
    write(KEYS.results, all);
  },
  clearResults: (questionIds: string[]) => {
    const all = store.results();
    for (const id of questionIds) delete all[id];
    write(KEYS.results, all);
  },
  checks: (topicId: string) => read<Record<string, number[]>>(KEYS.checks, {})[topicId] ?? [],
  setChecks: (topicId: string, indexes: number[]) => {
    const all = read<Record<string, number[]>>(KEYS.checks, {});
    all[topicId] = indexes;
    write(KEYS.checks, all);
  },
  last: () => read<LastLesson | null>(KEYS.last, null),
  setLast: (lesson: LastLesson) => write(KEYS.last, lesson),
};

export function readJson<T>(id: string): T | undefined {
  const el = document.getElementById(id);
  if (!el?.textContent) return undefined;
  try {
    return JSON.parse(el.textContent) as T;
  } catch {
    return undefined;
  }
}

/** Picks the plural form for `count` and fills {placeholders}. */
export function format(forms: Record<string, string>, vars: Record<string, string | number>, count: number, lang: string) {
  const category = new Intl.PluralRules(lang).select(count);
  const template = forms[category] ?? forms.other ?? '';
  return template.replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? ''));
}
