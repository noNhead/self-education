// Reads the content tree (db/, plus the sample content when enabled) into plain objects.
// Layout, frontmatter and i18n rules: docs/content-format.md.
//
//   <Area>/README.md                 area (and, if it has `key`, also a track)
//   <Area>/<Track>/README.md         track (frontmatter has `key`)
//   <Track>/<NN-module>/README.md    module (optional file)
//   <Module>/<topic>/README.md       lesson; README.<lang>.md translations
//   <Module>/<topic>/questions.md    question bank; questions.<lang>.md translations
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { parse as parseYaml } from 'yaml';
import { CONTENT_ROOTS, DEFAULT_LOCALE, INCLUDE_PLANNED, LOCALES } from '../config';

const run = promisify(execFile);
const WEB_ROOT = process.cwd();
const REPO_ROOT = path.resolve(WEB_ROOT, '..');

export type Localized = Record<string, string>;

export interface SourceFile {
  /** Path inside the content tree, POSIX, e.g. "Dev/Java/02-core-apis/collections/README.md". */
  rel: string;
  /** Absolute path of the file that wins for this rel path. */
  abs: string;
  /** Path relative to the repository root, for "view source" links. */
  repoPath: string;
}

export interface MarkdownFile extends SourceFile {
  lang: string;
  frontmatter: Record<string, any>;
  body: string;
}

export interface AreaNode {
  id: string;
  order: number;
  title: Localized;
  abbr: string;
  group: string;
  description: Localized;
}

export interface TrackNode {
  key: string;
  area: string;
  dir: string;
  order: number;
  title: Localized;
  description: Localized;
  status: string;
  /** Concept themes question scores are grouped by, from the track's themes.md. */
  themes: Record<string, Localized>;
}

export interface ModuleNode {
  id: string;
  track: string;
  folder: string;
  n: string;
  slug: string;
  title: Localized;
  goal: Localized;
}

export interface TopicNode {
  dir: string;
  track: string;
  module: string;
  folder: string;
  lessons: MarkdownFile[];
  questions: MarkdownFile[];
}

export interface ContentTree {
  areas: AreaNode[];
  tracks: TrackNode[];
  modules: ModuleNode[];
  topics: TopicNode[];
}

const MODULE_DIR = /^(\d{2})-([a-z0-9-]+)$/;
const LANG_SUFFIX = /^(README|questions)(?:\.([A-Za-z]{2,3}(?:-[A-Za-z0-9]+)?))?\.md$/;

async function walk(root: string, dir = ''): Promise<string[]> {
  let entries;
  try {
    entries = await fs.readdir(path.join(root, dir), { withFileTypes: true });
  } catch {
    return [];
  }
  const out: string[] = [];
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const rel = dir ? `${dir}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...(await walk(root, rel)));
    else if (entry.name.endsWith('.md')) out.push(rel);
  }
  return out;
}

export function splitFrontmatter(source: string): { frontmatter: Record<string, any>; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(source);
  if (!match) return { frontmatter: {}, body: source };
  return { frontmatter: (parseYaml(match[1]) as Record<string, any>) ?? {}, body: source.slice(match[0].length) };
}

async function readMarkdown(file: SourceFile, lang: string): Promise<MarkdownFile> {
  const source = await fs.readFile(file.abs, 'utf8');
  return { ...file, lang, ...splitFrontmatter(source) };
}

const titleFromSlug = (slug: string) => slug.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());

/** Collects a localized value from the canonical file and its translations. */
function localized(files: MarkdownFile[], pick: (fm: Record<string, any>) => unknown, fallback = ''): Localized {
  const out: Localized = {};
  for (const file of files) {
    const value = pick(file.frontmatter);
    if (typeof value === 'string' && value.trim()) out[file.lang] = value.trim();
  }
  if (!out[DEFAULT_LOCALE]) out[DEFAULT_LOCALE] = fallback;
  return out;
}

let cached: Promise<ContentTree> | undefined;

export function resetContentCache() {
  cached = undefined;
}

export function scanContent(): Promise<ContentTree> {
  cached ??= scan();
  return cached;
}

async function scan(): Promise<ContentTree> {
  // Merge the roots: a later root's file replaces an earlier root's file at the same path.
  const files = new Map<string, SourceFile>();
  for (const root of CONTENT_ROOTS) {
    const absRoot = path.resolve(WEB_ROOT, root);
    for (const rel of await walk(absRoot)) {
      const abs = path.join(absRoot, rel);
      files.set(rel, { rel, abs, repoPath: path.relative(REPO_ROOT, abs).split(path.sep).join('/') });
    }
  }

  // Group README / questions files by directory and language.
  const dirs = new Map<string, { readme: MarkdownFile[]; questions: MarkdownFile[] }>();
  for (const file of files.values()) {
    const name = path.posix.basename(file.rel);
    const match = LANG_SUFFIX.exec(name);
    if (!match) continue;
    const lang = match[2] ?? DEFAULT_LOCALE;
    if (!(LOCALES as readonly string[]).includes(lang)) continue;
    const dir = path.posix.dirname(file.rel);
    const bucket = dirs.get(dir) ?? { readme: [], questions: [] };
    (match[1] === 'README' ? bucket.readme : bucket.questions).push(await readMarkdown(file, lang));
    dirs.set(dir, bucket);
  }
  const sortCanonicalFirst = (list: MarkdownFile[]) =>
    list.sort((a, b) => Number(b.lang === DEFAULT_LOCALE) - Number(a.lang === DEFAULT_LOCALE));
  for (const bucket of dirs.values()) {
    sortCanonicalFirst(bucket.readme);
    sortCanonicalFirst(bucket.questions);
  }

  const areas: AreaNode[] = [];
  const tracks: TrackNode[] = [];
  const modules: ModuleNode[] = [];
  const topics: TopicNode[] = [];

  const sortedDirs = [...dirs.keys()].sort();
  for (const dir of sortedDirs) {
    const readme = dirs.get(dir)!.readme;
    const canonical = readme[0]?.lang === DEFAULT_LOCALE ? readme[0].frontmatter : undefined;
    const segments = dir.split('/');

    if (segments.length === 1 && canonical) {
      const area = canonical.area ?? {};
      areas.push({
        id: dir,
        order: Number(area.order ?? 999),
        title: localized(readme, (fm) => fm.area?.title ?? fm.title, dir),
        abbr: String(area.abbr ?? dir.slice(0, 4).toUpperCase()),
        group: String(area.group ?? 'other'),
        description: localized(readme, (fm) => fm.area?.description ?? fm.description),
      });
    }

    if (canonical?.key) {
      const themesFile = files.get(`${dir}/themes.md`);
      const themes = themesFile ? splitFrontmatter(await fs.readFile(themesFile.abs, 'utf8')).frontmatter.themes ?? {} : {};
      tracks.push({
        key: String(canonical.key),
        area: segments[0],
        dir,
        order: Number(canonical.order ?? 999),
        title: localized(readme, (fm) => fm.title, dir),
        description: localized(readme, (fm) => fm.description),
        status: String(canonical.status ?? 'planned'),
        themes: Object.fromEntries(
          Object.entries(themes as Record<string, Record<string, unknown>>).map(([id, names]) => [
            id,
            Object.fromEntries(Object.entries(names ?? {}).map(([lang, name]) => [lang, String(name)])),
          ]),
        ),
      });
    }
  }

  const trackByDir = new Map(tracks.map((t) => [t.dir, t]));
  for (const file of files.values()) {
    // Module and topic folders are found from any file inside them, so a module needs no README.
    const segments = path.posix.dirname(file.rel).split('/');
    for (let i = 1; i < segments.length; i++) {
      const track = trackByDir.get(segments.slice(0, i).join('/'));
      const moduleMatch = MODULE_DIR.exec(segments[i] ?? '');
      if (!track || !moduleMatch) continue;
      const moduleDir = segments.slice(0, i + 1).join('/');
      const moduleId = `${track.key}/${segments[i]}`;
      if (!modules.some((m) => m.id === moduleId)) {
        const readme = dirs.get(moduleDir)?.readme ?? [];
        modules.push({
          id: moduleId,
          track: track.key,
          folder: segments[i],
          n: moduleMatch[1],
          slug: moduleMatch[2],
          title: localized(readme, (fm) => fm.title, titleFromSlug(moduleMatch[2])),
          goal: localized(readme, (fm) => fm.goal ?? fm.description),
        });
      }
      const topicFolder = segments[i + 1];
      if (topicFolder && segments.length === i + 2) {
        const topicDir = segments.join('/');
        if (!topics.some((t) => t.dir === topicDir)) {
          const bucket = dirs.get(topicDir);
          if (bucket) {
            topics.push({
              dir: topicDir,
              track: track.key,
              module: segments[i],
              folder: topicFolder,
              lessons: bucket.readme,
              questions: bucket.questions,
            });
          }
        }
      }
    }
  }

  modules.sort((a, b) => a.id.localeCompare(b.id));
  topics.sort((a, b) => a.dir.localeCompare(b.dir));
  areas.sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
  tracks.sort((a, b) => a.order - b.order || a.key.localeCompare(b.key));
  const tree = { areas, tracks, modules, topics };
  return INCLUDE_PLANNED ? tree : writtenOnly(tree);
}

/** A topic is written when its English README has a body; a stub has only frontmatter. */
export const isWritten = (topic: TopicNode) =>
  topic.lessons.some((file) => file.lang === DEFAULT_LOCALE && file.body.trim().length > 0);

/** The tree without stubs, and without stages, tracks and areas that are left with no topic. */
function writtenOnly(tree: ContentTree): ContentTree {
  const topics = tree.topics.filter(isWritten);
  const modules = tree.modules.filter((m) => topics.some((t) => t.track === m.track && t.module === m.folder));
  const tracks = tree.tracks.filter((track) => topics.some((t) => t.track === track.key));
  const areas = tree.areas.filter((area) => tracks.some((track) => track.area === area.id));
  return { areas, tracks, modules, topics };
}

/** Date (YYYY-MM-DD) of the last commit that touched the file, or undefined outside git history. */
export async function lastCommitDate(abs: string): Promise<string | undefined> {
  try {
    const { stdout } = await run('git', ['log', '-1', '--format=%cs', '--', abs], { cwd: REPO_ROOT });
    return stdout.trim() || undefined;
  } catch {
    return undefined;
  }
}

/** True when the canonical file has commits after `sourceCommit`; undefined when that can't be checked. */
export async function changedSince(abs: string, sourceCommit: string): Promise<boolean | undefined> {
  try {
    const { stdout } = await run('git', ['log', '--oneline', `${sourceCommit}..HEAD`, '--', abs], { cwd: REPO_ROOT });
    return stdout.trim().length > 0;
  } catch {
    return undefined;
  }
}
