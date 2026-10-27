// Splits a questions.md file into questions. Format: docs/content-format.md, "Questions".
//
//   ## `local-id` Question title
//   Stem (Markdown, visible before answering), then for choice types the options:
//   - (a) option text
//   - (b) option text
//   <details>
//   <summary>Answer</summary>
//   - (a) ❌ why a is wrong          explanations, one per option (choice types)
//   - (b) ✅ why b is right
//   - [i1] idea a full answer has     checklist items (open type)
//   Any other Markdown: the explanation or model answer.
//   ```yaml                           metadata, canonical file only
//   type: single
//   ```
//   </details>
//
// Footnote definitions may sit anywhere outside the questions; they are returned separately so
// every rendered part can include them. This module has no Astro dependencies: the
// write-questions skill's validator imports it too.
import { parse as parseYaml } from 'yaml';

export interface ParsedOption {
  key: string;
  text: string;
}

export interface ParsedNote {
  key: string;
  correct: boolean;
  text: string;
}

export interface ParsedChecklistItem {
  id: string;
  text: string;
}

export interface ParsedQuestion {
  localId: string;
  title: string;
  /** 1-based line of the question heading, for error messages. */
  line: number;
  stem: string;
  options: ParsedOption[];
  notes: ParsedNote[];
  checklist: ParsedChecklistItem[];
  /** Markdown inside <details> that is not an option note, a checklist item or the metadata. */
  answer: string;
  meta: Record<string, any>;
}

interface Line {
  text: string;
  fence: boolean;
  no: number;
}

const FENCE = /^ {0,3}(`{3,}|~{3,})(.*)$/;
const HEADING = /^##\s+`([a-z0-9][a-z0-9-]*)`\s+(.+?)\s*$/;
const FOOTNOTE_DEF = /^\[\^[^\]]+\]:/;
const OPTION = /^- \(([a-z])\)\s+(.*)$/;
const NOTE = /^- \(([a-z])\)\s*(✅|❌)\s*(.*)$/;
const CHECK_ITEM = /^- \[(i\d+)\]\s+(.*)$/;
const CONTINUATION = /^(?: {2,}|\t)\S/;

/** Fenced blocks in `lines`: index of the opening and closing fence, and the info string. */
function fencedBlocks(lines: string[]): { start: number; end: number; info: string }[] {
  const blocks: { start: number; end: number; info: string }[] = [];
  let open: { start: number; marker: string; info: string } | undefined;
  lines.forEach((line, index) => {
    const match = FENCE.exec(line);
    if (!match) return;
    if (!open) open = { start: index, marker: match[1], info: match[2].trim() };
    else if (match[1][0] === open.marker[0] && match[1].length >= open.marker.length && !match[2].trim()) {
      blocks.push({ start: open.start, end: index, info: open.info });
      open = undefined;
    }
  });
  return blocks;
}

/** Lines tagged with whether they sit inside a fenced code block. */
function scanFences(lines: string[]): boolean[] {
  const inside: boolean[] = [];
  let open: string | undefined;
  for (const line of lines) {
    const match = FENCE.exec(line);
    if (open) {
      inside.push(true);
      if (match && match[1][0] === open[0] && match[1].length >= open.length && !match[2].trim()) open = undefined;
    } else if (match) {
      inside.push(true);
      open = match[1];
    } else inside.push(false);
  }
  return inside;
}

/**
 * Pulls list items matching `pattern` (with their indented continuation lines) out of `lines`.
 * Returns the items' regex matches with their full text, and the remaining lines.
 */
function takeItems(lines: Line[], pattern: RegExp) {
  const items: { match: RegExpExecArray; text: string }[] = [];
  const rest: Line[] = [];
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].fence ? null : pattern.exec(lines[i].text);
    if (!match) {
      rest.push(lines[i]);
      continue;
    }
    const parts = [match[match.length - 1]];
    while (i + 1 < lines.length && CONTINUATION.test(lines[i + 1].text)) parts.push(lines[++i].text.trim());
    items.push({ match, text: parts.join('\n').trim() });
  }
  return { items, rest };
}

const joinLines = (lines: Line[]) => lines.map((l) => l.text).join('\n').trim();

export function parseQuestions(body: string): { questions: ParsedQuestion[]; footnotes: string; skipped: string[] } {
  const raw = body.split(/\r?\n/);
  const inFence = scanFences(raw);

  const footnoteLines: string[] = [];
  const kept: Line[] = [];
  for (let i = 0; i < raw.length; i++) {
    if (!inFence[i] && FOOTNOTE_DEF.test(raw[i])) {
      footnoteLines.push(raw[i]);
      while (i + 1 < raw.length && CONTINUATION.test(raw[i + 1])) footnoteLines.push(raw[++i]);
      continue;
    }
    kept.push({ text: raw[i], fence: inFence[i], no: i + 1 });
  }

  const sections: { heading: Line; body: Line[] }[] = [];
  for (const line of kept) {
    if (!line.fence && /^##\s/.test(line.text)) sections.push({ heading: line, body: [] });
    else sections.at(-1)?.body.push(line);
  }

  const questions: ParsedQuestion[] = [];
  const skipped: string[] = [];
  for (const section of sections) {
    const heading = HEADING.exec(section.heading.text);
    if (!heading) {
      skipped.push(section.heading.text);
      continue;
    }
    const open = section.body.findLastIndex((l) => !l.fence && /^<details\b/i.test(l.text.trim()));
    const close = section.body.findLastIndex((l) => !l.fence && /^<\/details>/i.test(l.text.trim()));
    const stemPart = open >= 0 ? section.body.slice(0, open) : section.body;
    const answerPart = (open >= 0 ? section.body.slice(open + 1, close > open ? close : undefined) : []).filter(
      (l) => l.fence || !/^<summary\b.*<\/summary>\s*$/i.test(l.text.trim()),
    );

    // The last ```yaml fence inside <details> is the metadata.
    let answerLines = answerPart;
    let meta: Record<string, any> = {};
    const yaml = fencedBlocks(answerPart.map((l) => l.text)).filter((block) => block.info === 'yaml').at(-1);
    if (yaml) {
      meta = (parseYaml(answerPart.slice(yaml.start + 1, yaml.end).map((l) => l.text).join('\n')) as Record<string, any>) ?? {};
      answerLines = [...answerPart.slice(0, yaml.start), ...answerPart.slice(yaml.end + 1)];
    }

    const stem = takeItems(stemPart, OPTION);
    const notes = takeItems(answerLines, NOTE);
    const checklist = takeItems(notes.rest, CHECK_ITEM);

    questions.push({
      localId: heading[1],
      title: heading[2],
      line: section.heading.no,
      stem: joinLines(stem.rest),
      options: stem.items.map(({ match, text }) => ({ key: match[1], text })),
      notes: notes.items.map(({ match, text }) => ({ key: match[1], correct: match[2] === '✅', text })),
      checklist: checklist.items.map(({ match, text }) => ({ id: match[1], text })),
      answer: joinLines(checklist.rest),
      meta,
    });
  }
  return { questions, footnotes: footnoteLines.join('\n'), skipped };
}
