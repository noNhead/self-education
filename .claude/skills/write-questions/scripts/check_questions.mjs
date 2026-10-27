#!/usr/bin/env node
// Validates question banks and reports how their points are spread.
//
//   node .claude/skills/write-questions/scripts/check_questions.mjs <questions.md> [more files]
//
// For every canonical questions.md: structure, answer keys vs ✅/❌ notes, metadata, points,
// citations, and (for `output` questions) runs the code in the stem and compares its output
// with the key. Translations (questions.<lang>.md next to it) are checked against it.
// Uses the site's own parser and grader (web/src), so a file that passes here renders and
// grades the same way on the site. Needs Node.js 22.18+ (runs TypeScript directly) and
// `npm install` in web/.
//
// Exit codes: 0 no errors (warnings allowed), 1 errors found, 2 could not run.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const web = (rel) => pathToFileURL(path.join(REPO, 'web', rel)).href;

let parseQuestions, QUESTION_TYPES, maxPoints, normalizeOutput, parseYaml;
try {
  ({ parseQuestions } = await import(web('src/content/questions.ts')));
  ({ QUESTION_TYPES, maxPoints, normalizeOutput } = await import(web('src/lib/grading.ts')));
  ({ parse: parseYaml } = await import(web('node_modules/yaml/dist/index.js')));
} catch (error) {
  console.error(`Cannot load the site's parser (${error.message}). Run \`npm install\` in web/ and use Node.js 22.18 or newer.`);
  process.exit(2);
}

const LEVELS = ['junior', 'middle', 'senior'];
const BLOOM = ['remember', 'understand', 'apply', 'analyze', 'evaluate', 'create'];
const APPLY_OR_HIGHER = new Set(['apply', 'analyze', 'evaluate', 'create']);
const POOLS = ['practice', 'interview'];
const THEME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CITATION = /\[\^[^\]]+\]/;
const RUNNERS = {
  // UTF-8 for the source and stdout: before JDK 18 the default on Windows is the ANSI code page.
  java: { file: 'Main.java', cmd: (f) => ['java', '-Dfile.encoding=UTF-8', '-Dsun.stdout.encoding=UTF-8', f] },
  python: { file: 'main.py', cmd: (f) => ['python', f] },
  javascript: { file: 'main.mjs', cmd: (f) => ['node', f] },
  js: { file: 'main.mjs', cmd: (f) => ['node', f] },
};

let errors = 0;
let warnings = 0;
const report = (kind, where, message) => {
  if (kind === 'error') errors++;
  else warnings++;
  console.log(`${where}: ${kind.toUpperCase()} ${message}`);
};

function frontmatter(source) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(source);
  return match ? { fm: parseYaml(match[1]) ?? {}, body: source.slice(match[0].length) } : { fm: {}, body: source };
}

function codeBlocks(markdown) {
  return [...markdown.matchAll(/^ {0,3}(`{3,})\s*([\w+-]*)[^\n]*\n([\s\S]*?)^ {0,3}\1\s*$/gm)].map((m) => ({ lang: m[2], code: m[3] }));
}

function runCode(lang, code) {
  const runner = RUNNERS[lang];
  if (!runner) return { skipped: `no runner for "${lang || 'unlabelled'}" code` };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'questions-'));
  const file = path.join(dir, runner.file);
  fs.writeFileSync(file, code);
  const [cmd, ...args] = runner.cmd(file);
  try {
    return { stdout: execFileSync(cmd, args, { cwd: dir, encoding: 'utf8', timeout: 60_000, stdio: ['ignore', 'pipe', 'pipe'] }) };
  } catch (error) {
    if (error.code === 'ENOENT') return { skipped: `${cmd} is not installed` };
    return { failed: (error.stderr || error.message || '').toString().trim().split('\n').slice(0, 3).join(' | ') };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/** The track's theme list: the nearest themes.md above the file, or null. */
function themeRegistry(file) {
  for (let dir = path.dirname(path.resolve(file)); dir.startsWith(REPO) && dir !== REPO; dir = path.dirname(dir)) {
    const candidate = path.join(dir, 'themes.md');
    if (fs.existsSync(candidate)) return { file: candidate, ids: new Set(Object.keys(frontmatter(fs.readFileSync(candidate, 'utf8')).fm.themes ?? {})) };
  }
  return null;
}

function checkCanonical(file) {
  const source = fs.readFileSync(file, 'utf8');
  const { fm, body } = frontmatter(source);
  const offset = source.slice(0, source.length - body.length).split('\n').length - 1;
  const at = (line) => `${file}:${line + offset}`;
  const registry = themeRegistry(file);

  for (const key of ['topic', 'lang', 'schema', 'verification']) if (fm[key] == null) report('error', `${file}:1`, `frontmatter is missing "${key}"`);
  const checkedBy = [].concat(fm.verification?.checked_by ?? []).map(String);
  if (fm.verification?.status === 'verified' && !checkedBy.includes('verify-content')) {
    report('warning', `${file}:1`, 'status is "verified" but checked_by has no verify-content: only verify-content sets that');
  }

  const { questions, footnotes, skipped } = parseQuestions(body);
  for (const heading of skipped) report('error', file, `section "${heading}" has no backticked id; it is ignored`);
  if (!questions.length) report('error', file, 'no questions found');
  const definedFootnotes = new Set([...footnotes.matchAll(/^\[\^([^\]]+)\]:/gm)].map((m) => m[1]));

  const ids = new Set();
  const stats = [];
  for (const q of questions) {
    const where = at(q.line);
    const m = q.meta;
    if (ids.has(q.localId)) report('error', where, `duplicate id "${q.localId}"`);
    ids.add(q.localId);
    if (!Object.keys(m).length) {
      report('error', where, 'no ```yaml metadata block inside <details>');
      continue;
    }
    if (!QUESTION_TYPES.includes(m.type)) {
      report('error', where, `type "${m.type}" is not one of ${QUESTION_TYPES.join(', ')}`);
      continue;
    }
    if (!LEVELS.includes(m.level)) report('error', where, `level must be one of ${LEVELS.join(', ')}`);
    if (!BLOOM.includes(m.bloom)) report('error', where, `bloom must be one of ${BLOOM.join(', ')}`);
    if (m.difficulty != null && !(Number.isInteger(m.difficulty) && m.difficulty >= 1 && m.difficulty <= 5)) report('error', where, 'difficulty must be 1–5');
    if (m.pool != null && !POOLS.includes(m.pool)) report('error', where, `pool must be one of ${POOLS.join(', ')}`);
    if (m.themes != null && !(Array.isArray(m.themes) && m.themes.every((t) => THEME.test(t)))) report('error', where, 'themes must be a list of kebab-case ids');
    else if (Array.isArray(m.themes) && registry) {
      for (const theme of m.themes) if (!registry.ids.has(theme)) report('error', where, `theme "${theme}" is not in ${path.relative(REPO, registry.file)}; add it there first`);
    } else if (Array.isArray(m.themes) && m.themes.length && !registry) {
      report('warning', where, 'no themes.md found for this track, so theme names cannot be shown');
    }
    if (m.type !== 'open' && !(typeof m.points === 'number' && m.points > 0)) report('error', where, 'points must be a positive number');

    const keys = q.options.map((o) => o.key);
    const choice = m.type === 'single' || m.type === 'multi';
    if (choice) {
      const expected = 'abcdefgh'.slice(0, keys.length).split('');
      if (keys.join('') !== expected.join('')) report('error', where, `options must be (a), (b), (c)… in order; found ${keys.join(', ') || 'none'}`);
      if (keys.length < 3) report('warning', where, 'fewer than 3 options makes guessing easy');
      const answer = m.type === 'single' ? [String(m.answer)] : Array.isArray(m.answer) ? m.answer.map(String) : [];
      if (m.type === 'single' && (Array.isArray(m.answer) || m.answer == null)) report('error', where, 'single: answer must be one option key');
      if (m.type === 'multi' && !Array.isArray(m.answer)) report('error', where, 'multi: answer must be a list of option keys');
      if (m.type === 'multi' && answer.length === keys.length) report('warning', where, 'multi: every option is correct, so the question tests nothing');
      for (const key of answer) if (!keys.includes(key)) report('error', where, `answer "${key}" is not an option`);
      const notes = new Map(q.notes.map((n) => [n.key, n]));
      for (const key of keys) {
        const note = notes.get(key);
        if (!note) report('error', where, `option (${key}) has no ✅/❌ explanation`);
        else if (note.correct !== answer.includes(key)) report('error', where, `(${key}) is marked ${note.correct ? '✅' : '❌'} but the answer key says ${answer.includes(key) ? 'correct' : 'wrong'}`);
      }
    } else if (q.options.length) {
      report('error', where, `type ${m.type} must not have options`);
    }
    if (m.type === 'numeric' && !Number.isFinite(Number(m.answer))) report('error', where, 'numeric: answer must be a number');
    if (m.type === 'text') {
      const accepted = Array.isArray(m.answer) ? m.answer : m.answer != null ? [m.answer] : [];
      if (!accepted.length) report('error', where, 'text: answer must list the accepted answers');
      if (accepted.some((a) => String(a).split(/\s+/).length > 4)) report('warning', where, 'text: accepted answers longer than a few words are hard to match exactly; prefer a choice question');
    }
    if (m.type === 'output') {
      if (typeof m.answer !== 'string') report('error', where, 'output: answer must be the exact expected output (use a | block)');
      const blocks = codeBlocks(q.stem);
      if (!blocks.length) report('error', where, 'output: the stem has no code block to run');
      else if (m.run !== false) {
        const result = runCode(blocks[0].lang, blocks[0].code);
        if (result.skipped) report('warning', where, `output not executed: ${result.skipped}`);
        else if (result.failed) report('error', where, `the stem's code failed: ${result.failed}`);
        else if (normalizeOutput(result.stdout) !== normalizeOutput(String(m.answer ?? ''))) {
          report('error', where, `expected output differs from the real one:\n    expected: ${JSON.stringify(normalizeOutput(String(m.answer ?? '')))}\n    actual:   ${JSON.stringify(normalizeOutput(result.stdout))}`);
        }
      }
    }
    if (m.type === 'open') {
      const ids = q.checklist.map((c) => c.id);
      if (m.checklist) {
        const declared = Object.keys(m.checklist);
        if (declared.join() !== ids.join()) report('error', where, `checklist ids in the answer (${ids.join(', ')}) and metadata (${declared.join(', ')}) differ`);
        if (!Object.values(m.checklist).every((p) => typeof p === 'number' && p > 0)) report('error', where, 'checklist points must be positive numbers');
      } else if (!(typeof m.points === 'number' && m.points > 0)) {
        report('error', where, 'open: give a checklist with points, or points for self-rating');
      }
      if (!q.answer && !ids.length) report('error', where, 'open: no model answer or checklist');
    }

    const explained = [...q.notes.map((n) => n.text), q.answer].join('\n');
    if (!CITATION.test(explained)) report('warning', where, 'no footnote citation in the explanations');
    for (const ref of explained.matchAll(/\[\^([^\]]+)\]/g)) if (!definedFootnotes.has(ref[1])) report('error', where, `footnote [^${ref[1]}] is not defined`);

    const points = maxPoints({ type: m.type, points: m.points, checklist: m.checklist }) || 0;
    stats.push({ id: q.localId, type: m.type, level: m.level, bloom: m.bloom, pool: m.pool ?? 'practice', themes: m.themes ?? [], points });
  }
  return { questions, stats, topic: fm.topic };
}

function checkTranslation(file, canonical) {
  const source = fs.readFileSync(file, 'utf8');
  const { fm, body } = frontmatter(source);
  const offset = source.slice(0, source.length - body.length).split('\n').length - 1;
  if (fm.topic !== canonical.topic) report('error', `${file}:1`, `topic "${fm.topic}" differs from the canonical "${canonical.topic}"`);
  if (!fm.translation_of) report('error', `${file}:1`, 'frontmatter is missing "translation_of"');
  const { questions } = parseQuestions(body);
  const byId = new Map(questions.map((q) => [q.localId, q]));
  for (const original of canonical.questions) {
    const q = byId.get(original.localId);
    if (!q) {
      report('warning', file, `"${original.localId}" is not translated; the site shows the English text`);
      continue;
    }
    const where = `${file}:${q.line + offset}`;
    if (Object.keys(q.meta).length) report('error', where, 'translations carry no ```yaml block; metadata comes from the canonical file');
    if (q.options.map((o) => o.key).join() !== original.options.map((o) => o.key).join()) report('error', where, 'option keys differ from the canonical file');
    for (const note of q.notes) {
      const twin = original.notes.find((n) => n.key === note.key);
      if (!twin || twin.correct !== note.correct) report('error', where, `(${note.key}) ✅/❌ differs from the canonical file`);
    }
    if (q.checklist.map((c) => c.id).join() !== original.checklist.map((c) => c.id).join()) report('error', where, 'checklist ids differ from the canonical file');
    const code = (md) => codeBlocks(md).map((b) => b.code.replace(/\/\/.*$|#.*$/gm, '').trim()).join('\n---\n');
    if (code(q.stem) !== code(original.stem)) report('error', where, 'code in the stem differs from the canonical file (only comments may be translated)');
  }
  for (const q of questions) if (!canonical.questions.some((o) => o.localId === q.localId)) report('error', file, `"${q.localId}" does not exist in the canonical file`);
}

/** The lesson's covered levels: `levels` from README.md next to the bank, else its `level`. */
function lessonLevels(file) {
  const readme = path.join(path.dirname(file), 'README.md');
  if (!fs.existsSync(readme)) return null;
  const { fm } = frontmatter(fs.readFileSync(readme, 'utf8'));
  if (Array.isArray(fm.levels) && fm.levels.length) return fm.levels.map(String);
  return fm.level ? [String(fm.level)] : null;
}

function checkLevels(file, stats) {
  const levels = lessonLevels(file);
  if (!levels) {
    report('warning', 'blueprint', 'no lesson README.md with levels next to the bank, so level coverage is not checked');
    return;
  }
  for (const level of levels) {
    const atLevel = stats.filter((s) => s.level === level);
    if (atLevel.length < 3) report('warning', 'blueprint', `the lesson covers ${level}, but only ${atLevel.length} question(s) are at that level; aim for at least 3`);
    if (!atLevel.some((s) => s.pool === 'interview')) report('warning', 'blueprint', `no interview-pool question at ${level} level`);
  }
  for (const s of stats) if (!levels.includes(s.level)) report('warning', 'blueprint', `"${s.id}" is at ${s.level} level, which the lesson does not cover`);
}

function summary(stats) {
  const total = stats.reduce((sum, s) => sum + s.points, 0);
  const by = (field) => {
    const groups = new Map();
    for (const s of stats) for (const value of [s[field]].flat()) groups.set(value, (groups.get(value) ?? 0) + s.points);
    return [...groups].map(([k, v]) => `${k} ${v}`).join(' · ') || '—';
  };
  const applyShare = stats.filter((s) => APPLY_OR_HIGHER.has(s.bloom)).length / Math.max(stats.length, 1);
  console.log(`\n  ${stats.length} questions, ${total} points`);
  console.log(`  points by type:   ${by('type')}`);
  console.log(`  points by level:  ${by('level')}`);
  console.log(`  points by bloom:  ${by('bloom')}`);
  console.log(`  points by theme:  ${by('themes')}`);
  console.log(`  pool:             ${by('pool')}`);
  if (applyShare < 0.5) report('warning', 'blueprint', `only ${Math.round(applyShare * 100)}% of questions are at "apply" or higher; aim for at least half`);
}

const files = process.argv.slice(2);
if (!files.length) {
  console.log('Usage: node check_questions.mjs <questions.md> [more files]');
  process.exit(2);
}
const canonicalFiles = [...new Set(files.map((f) => f.replace(/questions\.[A-Za-z-]+\.md$/, 'questions.md')))];
for (const file of canonicalFiles) {
  if (!fs.existsSync(file)) {
    report('error', file, 'file not found');
    continue;
  }
  console.log(`\n# ${file}`);
  const canonical = checkCanonical(file);
  const dir = path.dirname(file);
  for (const name of fs.readdirSync(dir).filter((n) => /^questions\.[A-Za-z-]+\.md$/.test(n))) checkTranslation(path.join(dir, name), canonical);
  summary(canonical.stats);
  checkLevels(file, canonical.stats);
}
console.log(`\n${errors} error(s), ${warnings} warning(s).`);
process.exit(errors ? 1 : 0);
