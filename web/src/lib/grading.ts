// Grading for question banks, done entirely in the browser (the site has no backend).
// Shared by the Questions page and the write-questions skill's validator; no Astro or DOM imports.

export const QUESTION_TYPES = ['single', 'multi', 'numeric', 'text', 'output', 'open'] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];

/** What a page needs to grade one question: the metadata block, minus authoring-only fields. */
export interface GradingKey {
  type: QuestionType;
  /** single: "b"; multi: ["a", "c"]; numeric: 61; text: ["javac"]; output: "line 1\nline 2"; open: unused. */
  answer?: unknown;
  points: number;
  /** multi only: "all-or-nothing" (default) or "partial". */
  scoring?: 'all-or-nothing' | 'partial';
  /** numeric only: accepted absolute difference. */
  tolerance?: number;
  /** text only: compare case-sensitively (default false). */
  caseSensitive?: boolean;
  /** open only: points per checklist item id; empty means the learner rates the whole answer. */
  checklist?: Record<string, number>;
}

/** A learner's response: chosen option keys, typed text, ticked checklist ids, or a self-rating. */
export type Response =
  | { kind: 'choice'; keys: string[] }
  | { kind: 'text'; value: string }
  | { kind: 'checklist'; ids: string[] }
  | { kind: 'self'; knew: boolean };

export interface Grade {
  score: number;
  max: number;
}

const asList = (value: unknown): string[] => (Array.isArray(value) ? value.map(String) : value == null ? [] : [String(value)]);

export function maxPoints(key: GradingKey): number {
  if (key.type === 'open' && key.checklist && Object.keys(key.checklist).length) {
    return Object.values(key.checklist).reduce((sum, points) => sum + points, 0);
  }
  return key.points;
}

/** Text answers: trimmed, inner whitespace collapsed, case-folded unless case matters. */
export function normalizeText(value: string, caseSensitive = false): string {
  const collapsed = value.trim().replace(/\s+/g, ' ');
  return caseSensitive ? collapsed : collapsed.toLowerCase();
}

/** Program output: line endings unified, trailing spaces and trailing blank lines dropped. */
export function normalizeOutput(value: string): string {
  return value
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.replace(/\s+$/, ''))
    .join('\n')
    .replace(/\n+$/, '');
}

const round = (value: number) => Math.round(value * 100) / 100;

export function grade(key: GradingKey, response: Response): Grade {
  const max = maxPoints(key);
  const full = { score: max, max };
  const none = { score: 0, max };

  switch (key.type) {
    case 'single': {
      if (response.kind !== 'choice') return none;
      return response.keys.length === 1 && response.keys[0] === String(key.answer) ? full : none;
    }
    case 'multi': {
      if (response.kind !== 'choice') return none;
      const correct = new Set(asList(key.answer));
      const chosen = new Set(response.keys);
      const hits = [...chosen].filter((k) => correct.has(k)).length;
      const falseAlarms = chosen.size - hits;
      if (key.scoring === 'partial') return { score: round((max * Math.max(0, hits - falseAlarms)) / correct.size), max };
      return hits === correct.size && falseAlarms === 0 ? full : none;
    }
    case 'numeric': {
      if (response.kind !== 'text' || !response.value.trim()) return none;
      const value = Number(response.value.trim().replace(',', '.'));
      if (!Number.isFinite(value)) return none;
      return Math.abs(value - Number(key.answer)) <= (key.tolerance ?? 0) ? full : none;
    }
    case 'text': {
      if (response.kind !== 'text') return none;
      const given = normalizeText(response.value, key.caseSensitive);
      return asList(key.answer).some((accepted) => normalizeText(accepted, key.caseSensitive) === given) ? full : none;
    }
    case 'output': {
      if (response.kind !== 'text') return none;
      return normalizeOutput(response.value) === normalizeOutput(String(key.answer ?? '')) ? full : none;
    }
    case 'open': {
      if (response.kind === 'self') return response.knew ? full : none;
      if (response.kind !== 'checklist' || !key.checklist) return none;
      const score = response.ids.reduce((sum, id) => sum + (key.checklist?.[id] ?? 0), 0);
      return { score: Math.min(score, max), max };
    }
  }
}
