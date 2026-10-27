// Search index per language, built at build time and fetched by the header search on first use.
import type { APIRoute } from 'astro';
import { LOCALES } from '../../config';
import { getLessons, getQuestions, getTracks, pick } from '../../lib/content';
import { lessonUrl, questionUrl } from '../../lib/urls';

export function getStaticPaths() {
  return LOCALES.map((lang) => ({ params: { lang } }));
}

/** Markdown reduced to searchable words: no markup, link targets, footnote definitions or HTML tags. */
const plain = (markdown: string) =>
  markdown
    .replace(/^\[\^[^\]]+\]:.*$/gm, ' ')
    .replace(/\]\([^)]*\)/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_`>|~[\]\\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 6000);

export const GET: APIRoute = async ({ params }) => {
  const lang = params.lang!;
  const tracks = await getTracks();
  const trackTitle = (key: string) => pick(tracks.find((track) => track.key === key)?.title ?? {}, lang);
  const lessons = await getLessons(lang);
  const titleOf = new Map(lessons.map((lesson) => [lesson.data.topicId, lesson.data.title]));

  const items = [
    ...lessons.map((lesson) => ({
      t: lesson.data.title,
      m: trackTitle(lesson.data.track),
      u: lessonUrl(lang, lesson.data.topicId),
      k: 'lesson',
      x: `${lesson.data.title} ${lesson.data.tags.join(' ')} ${plain(lesson.body ?? '')}`.toLowerCase(),
    })),
    ...(await getQuestions(lang)).map((q) => ({
      t: q.title.replace(/`/g, ''),
      m: [trackTitle(q.track), titleOf.get(q.topicId)].filter(Boolean).join(' · '),
      u: questionUrl(lang, q.track, q.topicId, q.localId),
      k: 'question',
      x: plain(q.words).toLowerCase(),
    })),
  ];
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
