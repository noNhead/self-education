// Read-side helpers for pages: localized lookups with English fallback, and the roadmap tree of a track.
import { getCollection as loadCollection, type CollectionEntry, type CollectionKey } from 'astro:content';
import { DEFAULT_LOCALE } from '../config';
import { learnTrackUrl, lessonUrl, questionsUrl, roadmapUrl } from './urls';

// Each collection is read once per build; pages filter the cached list.
const cache = new Map<CollectionKey, Promise<unknown[]>>();
async function getCollection<C extends CollectionKey>(name: C, filter?: (entry: CollectionEntry<C>) => boolean) {
  if (!cache.has(name)) cache.set(name, loadCollection(name));
  const all = (await cache.get(name)) as CollectionEntry<C>[];
  return filter ? all.filter(filter) : all;
}

export type Area = CollectionEntry<'areas'>['data'];
export type Track = CollectionEntry<'tracks'>['data'];
export type Module = CollectionEntry<'modules'>['data'];
export type Lesson = CollectionEntry<'lessons'>;
export type Question = CollectionEntry<'questions'>['data'];

export const pick = (value: Record<string, string>, lang: string) => value[lang] || value[DEFAULT_LOCALE] || '';

export const LEVELS = ['junior', 'middle', 'senior'] as const;

export async function getAreas() {
  return (await getCollection('areas')).map((entry) => entry.data).sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
}

/** Tracks grouped like the home page: by area order, then track order, then key. */
export async function getTracks() {
  const areaOrder = new Map((await getAreas()).map((area, i) => [area.id, i]));
  return (await getCollection('tracks'))
    .map((entry) => entry.data)
    .sort((a, b) => (areaOrder.get(a.area) ?? 999) - (areaOrder.get(b.area) ?? 999) || a.order - b.order || a.key.localeCompare(b.key));
}

/** Lessons for one language: the translation where it exists, otherwise the English original. */
export async function getLessons(lang: string, track?: string) {
  const all = await getCollection('lessons', (entry) => !track || entry.data.track === track);
  const byTopic = new Map<string, Lesson>();
  for (const entry of all) {
    if (entry.data.lang === DEFAULT_LOCALE && !byTopic.has(entry.data.topicId)) byTopic.set(entry.data.topicId, entry);
  }
  for (const entry of all) if (entry.data.lang === lang) byTopic.set(entry.data.topicId, entry);
  return [...byTopic.values()];
}

/** Questions for one language with per-question English fallback, in file order. */
export async function getQuestions(lang: string, track?: string) {
  const all = (await getCollection('questions', (entry) => !track || entry.data.track === track)).map((entry) => entry.data);
  const byId = new Map<string, Question>();
  for (const q of all) if (q.lang === DEFAULT_LOCALE) byId.set(`${q.topicId}/${q.localId}`, q);
  for (const q of all) if (q.lang === lang) byId.set(`${q.topicId}/${q.localId}`, q);
  return [...byId.values()];
}

export interface RoadmapTopic {
  topicId: string;
  title: string;
  optional: boolean;
  level: string;
  levels: string[];
  outcomes: { level: string; text: string }[];
  hasBody: boolean;
  url: string;
}

/** Outcomes grouped by level, in file order; a plain list is one group with level ''. */
export function groupOutcomes(outcomes: RoadmapTopic['outcomes']) {
  const groups: { level: string; items: string[] }[] = [];
  for (const { level, text } of outcomes) {
    const last = groups.at(-1);
    if (last && last.level === level) last.items.push(text);
    else groups.push({ level, items: [text] });
  }
  return groups;
}

export interface RoadmapStage {
  module: Module;
  title: string;
  goal: string;
  topics: RoadmapTopic[];
}

/** Modules of a track in folder order, each with its topics ordered by `order`. */
export async function getRoadmap(lang: string, track: string): Promise<RoadmapStage[]> {
  const modules = (await getCollection('modules', (entry) => entry.data.track === track)).map((entry) => entry.data);
  const lessons = await getLessons(lang, track);
  return modules
    .sort((a, b) => a.folder.localeCompare(b.folder))
    .map((module) => ({
      module,
      title: pick(module.title, lang),
      goal: pick(module.goal, lang),
      topics: lessons
        .filter((lesson) => lesson.data.module === module.folder)
        .sort((a, b) => a.data.order - b.data.order || a.data.folder.localeCompare(b.data.folder))
        .map((lesson) => ({
          topicId: lesson.data.topicId,
          title: lesson.data.title,
          optional: lesson.data.optional,
          level: lesson.data.level,
          levels: lesson.data.levels,
          outcomes: lesson.data.outcomes,
          hasBody: lesson.data.hasBody,
          url: lessonUrl(lang, lesson.data.topicId),
        })),
    }))
    .filter((stage) => stage.topics.length > 0);
}

/** Per-track links for the header and the track pickers, shipped to the browser as JSON. */
export async function getNavData(lang: string) {
  const tracks = await getTracks();
  const lessons = await getLessons(lang);
  const out: Record<string, { title: string; roadmap: string; learn: string; questions: string; topics: string[] }> = {};
  for (const track of tracks) {
    const roadmap = await getRoadmap(lang, track.key);
    const ordered = roadmap.flatMap((stage) => stage.topics);
    const first = ordered.find((topic) => topic.hasBody) ?? ordered[0];
    out[track.key] = {
      title: pick(track.title, lang),
      roadmap: roadmapUrl(lang, track.key),
      learn: first ? first.url : learnTrackUrl(lang, track.key),
      questions: questionsUrl(lang, track.key),
      topics: ordered.map((topic) => topic.topicId),
    };
  }
  // A track with written lessons makes a better default than an empty one.
  const preferred = tracks.find((track) => lessons.some((lesson) => lesson.data.track === track.key && lesson.data.hasBody));
  return { tracks: out, defaultTrack: (preferred ?? tracks[0])?.key ?? '' };
}
