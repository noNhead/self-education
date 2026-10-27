// Content collections built from db/ by custom loaders (src/content/scan.ts does the reading).
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { z } from 'astro/zod';
import { defineCollection } from 'astro:content';
import type { Loader, LoaderContext } from 'astro/loaders';
import { CONTENT_ROOTS, DEFAULT_LOCALE } from './config';
import { parseQuestions } from './content/questions';
import { rewriteContentLinks } from './content/links';
import { changedSince, lastCommitDate, resetContentCache, scanContent, type ContentTree } from './content/scan';
import { localizeRenderedHtml } from './i18n/ui';
import { maxPoints, QUESTION_TYPES, type GradingKey } from './lib/grading';

const localized = z.record(z.string(), z.string());

/** A loader that fills its store from the scanned tree and refills it when content changes in dev. */
function treeLoader(name: string, fill: (tree: ContentTree, context: LoaderContext) => Promise<void>): Loader {
  return {
    name,
    load: async (context) => {
      const refill = async () => {
        context.store.clear();
        await fill(await scanContent(), context);
      };
      await refill();
      if (context.watcher) {
        const roots = CONTENT_ROOTS.map((root) => path.resolve(process.cwd(), root));
        context.watcher.add(roots);
        context.watcher.on('all', async (_event, changed) => {
          if (!roots.some((root) => path.resolve(changed).startsWith(root))) return;
          resetContentCache();
          await refill();
        });
      }
    },
  };
}

const countWords = (markdown: string) =>
  markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .split(/\s+/)
    .filter((word) => /[\p{L}\p{N}]/u.test(word)).length;

/** Outcomes come as a list or as a map by level (`junior: [...]`); both become [{ level, text }], level '' for a list. */
function outcomesOf(value: unknown) {
  if (Array.isArray(value)) return value.map((text) => ({ level: '', text: String(text) }));
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([level, list]) => (Array.isArray(list) ? list : [list]).map((text) => ({ level, text: String(text) })));
  }
  return [];
}

function topicIdOf(topic: ContentTree['topics'][number]) {
  const canonical = topic.lessons.find((file) => file.lang === DEFAULT_LOCALE);
  const moduleSlug = topic.module.replace(/^\d{2}-/, '');
  return String(canonical?.frontmatter.id ?? `${topic.track}.${moduleSlug}.${topic.folder}`);
}

/** Topic folder → topic id, for turning links between topics into site URLs. */
const topicIdsOf = (tree: ContentTree) => new Map(tree.topics.map((topic) => [topic.dir, topicIdOf(topic)]));

const areas = defineCollection({
  loader: treeLoader('areas', async (tree, { store, parseData }) => {
    for (const area of tree.areas) store.set({ id: area.id, data: await parseData({ id: area.id, data: { ...area } }) });
  }),
  schema: z.object({
    id: z.string(),
    order: z.number(),
    title: localized,
    abbr: z.string(),
    group: z.string(),
    description: localized,
  }),
});

const tracks = defineCollection({
  loader: treeLoader('tracks', async (tree, { store, parseData }) => {
    for (const track of tree.tracks) store.set({ id: track.key, data: await parseData({ id: track.key, data: { ...track } }) });
  }),
  schema: z.object({
    key: z.string(),
    area: z.string(),
    dir: z.string(),
    order: z.number(),
    title: localized,
    description: localized,
    status: z.string(),
    themes: z.record(z.string(), localized),
  }),
});

const modules = defineCollection({
  loader: treeLoader('modules', async (tree, { store, parseData }) => {
    for (const mod of tree.modules) store.set({ id: mod.id, data: await parseData({ id: mod.id, data: { ...mod } }) });
  }),
  schema: z.object({
    id: z.string(),
    track: z.string(),
    folder: z.string(),
    n: z.string(),
    slug: z.string(),
    title: localized,
    goal: localized,
  }),
});

const lessons = defineCollection({
  loader: treeLoader('lessons', async (tree, { store, parseData, renderMarkdown, logger }) => {
    const topicIds = topicIdsOf(tree);
    for (const topic of tree.topics) {
      const canonical = topic.lessons.find((file) => file.lang === DEFAULT_LOCALE);
      if (!canonical) continue;
      const fm = canonical.frontmatter;
      const topicId = topicIdOf(topic);
      if (!fm.id) logger.warn(`${canonical.repoPath}: no "id" in frontmatter, using "${topicId}"`);

      for (const file of topic.lessons) {
        const own = file.frontmatter;
        const isCanonical = file.lang === DEFAULT_LOCALE;
        const body = rewriteContentLinks(file.body, file, file.lang, topicIds);
        const rendered = await renderMarkdown(body, { fileURL: pathToFileURL(file.abs) });
        const verification = own.verification ?? {};
        const stale = !isCanonical && own.source_commit ? await changedSince(canonical.abs, String(own.source_commit)) : false;
        const id = `${topicId}@${file.lang}`;
        const data = {
          topicId,
          lang: file.lang,
          track: topic.track,
          module: topic.module,
          folder: topic.folder,
          title: String(own.title ?? fm.title ?? topic.folder),
          order: Number(fm.order ?? 999),
          level: String(fm.level ?? 'junior'),
          levels: Array.isArray(fm.levels) && fm.levels.length ? fm.levels.map(String) : [String(fm.level ?? 'junior')],
          optional: Boolean(fm.optional),
          outcomes: outcomesOf(isCanonical ? fm.outcomes : own.outcomes ?? fm.outcomes),
          tags: (fm.tags ?? []).map(String),
          appliesTo: fm.applies_to ? String(fm.applies_to) : undefined,
          minutes: fm.estimated_minutes ? Number(fm.estimated_minutes) : undefined,
          status: String(verification.status ?? 'draft'),
          stale: stale === true,
          repoPath: file.repoPath,
          updated: (await lastCommitDate(file.abs)) ?? (verification.checked_at ? String(verification.checked_at) : undefined),
          words: countWords(file.body),
          hasBody: file.body.trim().length > 0,
        };
        store.set({
          id,
          data: await parseData({ id, data }),
          body: file.body,
          rendered: { html: localizeRenderedHtml(rendered.html, file.lang), metadata: rendered.metadata },
        });
      }
    }
  }),
  schema: z.object({
    topicId: z.string(),
    lang: z.string(),
    track: z.string(),
    module: z.string(),
    folder: z.string(),
    title: z.string(),
    order: z.number(),
    level: z.string(),
    levels: z.array(z.string()),
    optional: z.boolean(),
    outcomes: z.array(z.object({ level: z.string(), text: z.string() })),
    tags: z.array(z.string()),
    appliesTo: z.string().optional(),
    minutes: z.number().optional(),
    status: z.string(),
    stale: z.boolean(),
    repoPath: z.string(),
    updated: z.string().optional(),
    words: z.number(),
    hasBody: z.boolean(),
  }),
});

const questions = defineCollection({
  loader: treeLoader('questions', async (tree, { store, parseData, renderMarkdown, logger }) => {
    const topicIds = topicIdsOf(tree);
    for (const topic of tree.topics) {
      const canonicalFile = topic.questions.find((file) => file.lang === DEFAULT_LOCALE);
      if (!canonicalFile) continue;
      const topicId = topicIdOf(topic);
      const lessonFm = topic.lessons.find((file) => file.lang === DEFAULT_LOCALE)?.frontmatter ?? {};
      const canonical = parseQuestions(canonicalFile.body);
      for (const heading of canonical.skipped) logger.warn(`${canonicalFile.repoPath}: skipped "${heading}" (no backticked id)`);

      for (const file of topic.questions) {
        const parsed = file === canonicalFile ? canonical : parseQuestions(file.body);
        const byId = new Map(parsed.questions.map((q) => [q.localId, q]));
        const anchorBase = `${topicId}-`.replace(/[^a-z0-9-]/gi, '-');

        for (const [order, source] of canonical.questions.entries()) {
          const text = byId.get(source.localId);
          if (!text) continue;
          const meta = source.meta;
          if (meta.status === 'retired') continue;
          // Every part is rendered on its own, so footnote ids get a per-question prefix to stay unique on the page.
          const prefix = `${anchorBase}${source.localId}-`;
          const render = async (markdown: string) => {
            if (!markdown) return '';
            const source = rewriteContentLinks(`${markdown}\n\n${parsed.footnotes}`, file, file.lang, topicIds);
            const { html } = await renderMarkdown(source, { fileURL: pathToFileURL(file.abs) });
            return localizeRenderedHtml(html, file.lang)
              .replace(/user-content-fn/g, `${prefix}fn`)
              .replace(/footnote-label/g, `${prefix}footnotes`);
          };
          const inline = async (markdown: string) => (await render(markdown)).trim().replace(/^<p>([\s\S]*)<\/p>$/, '$1');
          // Option notes are shown as one list after answering, exactly as GitHub shows them.
          const notes = text.notes
            .map((note) => `- **(${note.key})** ${note.correct ? '✅' : '❌'} ${note.text.replace(/\n/g, '\n  ')}`)
            .join('\n');
          const type = (QUESTION_TYPES as readonly string[]).includes(meta.type) ? (meta.type as GradingKey['type']) : 'open';
          const key: GradingKey = {
            type,
            answer: meta.answer,
            points: Number(meta.points ?? 0),
            scoring: meta.scoring === 'partial' ? 'partial' : undefined,
            tolerance: meta.tolerance != null ? Number(meta.tolerance) : undefined,
            caseSensitive: meta.caseSensitive === true ? true : undefined,
            checklist: meta.checklist ?? undefined,
          };
          const id = `${topicId}/${source.localId}@${file.lang}`;
          const data = {
            topicId,
            localId: source.localId,
            lang: file.lang,
            track: topic.track,
            module: topic.module,
            order,
            title: text.title,
            type,
            level: String(meta.level ?? lessonFm.level ?? 'junior'),
            bloom: meta.bloom ? String(meta.bloom) : undefined,
            difficulty: meta.difficulty ? Number(meta.difficulty) : undefined,
            pool: meta.pool === 'interview' ? 'interview' : 'practice',
            themes: Array.isArray(meta.themes) ? meta.themes.map(String) : [],
            points: maxPoints(key),
            key,
            stemHtml: await render(text.stem),
            options: await Promise.all(text.options.map(async (option) => ({ key: option.key, html: await inline(option.text) }))),
            checklist: await Promise.all(
              text.checklist.map(async (item) => ({ id: item.id, html: await inline(item.text), points: Number(meta.checklist?.[item.id] ?? 0) })),
            ),
            explanationHtml: await render([notes, text.answer].filter(Boolean).join('\n\n')),
            words: `${text.title} ${text.stem} ${text.options.map((o) => o.text).join(' ')} ${text.answer}`,
          };
          store.set({ id, data: await parseData({ id, data }) });
        }
      }
    }
  }),
  schema: z.object({
    topicId: z.string(),
    localId: z.string(),
    lang: z.string(),
    track: z.string(),
    module: z.string(),
    order: z.number(),
    title: z.string(),
    type: z.enum(QUESTION_TYPES),
    level: z.string(),
    bloom: z.string().optional(),
    difficulty: z.number().optional(),
    pool: z.enum(['practice', 'interview']),
    themes: z.array(z.string()),
    points: z.number(),
    key: z.custom<GradingKey>(),
    stemHtml: z.string(),
    options: z.array(z.object({ key: z.string(), html: z.string() })),
    checklist: z.array(z.object({ id: z.string(), html: z.string(), points: z.number() })),
    explanationHtml: z.string(),
    words: z.string(),
  }),
});

export const collections = { areas, tracks, modules, lessons, questions };
