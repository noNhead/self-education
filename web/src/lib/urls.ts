// Every internal link goes through these helpers so the site works under a base path (GitHub Pages).
import { REPO_BRANCH, REPO_URL } from '../config';

const REPO = REPO_URL.replace(/\/$/, '');
const BASE = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;

export const href = (...parts: (string | undefined)[]) => {
  const path = parts.filter(Boolean).join('/');
  return path ? `${BASE}${path}/` : BASE;
};

export const homeUrl = (lang: string) => href(lang);
export const roadmapUrl = (lang: string, track: string) => href(lang, 'roadmap', track);
export const learnTrackUrl = (lang: string, track: string) => href(lang, 'learn', track);
export const lessonUrl = (lang: string, topicId: string) => href(lang, 'learn', ...topicId.split('.'));
export const questionsUrl = (lang: string, track: string) => href(lang, 'questions', track);
export const searchIndexUrl = (lang: string) => `${BASE}${lang}/search.json`;

/** A file of the repository on GitHub, or undefined when REPO_URL is not set. */
export const repoFileUrl = (file: string) => (REPO ? `${REPO}/blob/${REPO_BRANCH}/${file}` : undefined);

/** A new issue in the repository with the title and body filled in, or undefined when REPO_URL is not set. */
export const newIssueUrl = (fields: { title?: string; body?: string } = {}) => {
  if (!REPO) return undefined;
  const query = new URLSearchParams(Object.entries(fields).filter(([, value]) => value) as [string, string][]).toString();
  return `${REPO}/issues/new${query ? `?${query}` : ''}`;
};

/** Element id of a question on its track's questions page. */
export const questionDomId = (topicId: string, localId: string) => `q-${topicId.replace(/\./g, '-')}-${localId}`;
export const questionUrl = (lang: string, track: string, topicId: string, localId: string) =>
  `${questionsUrl(lang, track)}#${questionDomId(topicId, localId)}`;

/** The same page in another language: swaps the language segment right after the base path. */
export function switchLanguage(pathname: string, from: string, to: string) {
  const prefix = `${BASE}${from}/`;
  return pathname.startsWith(prefix) ? `${BASE}${to}/${pathname.slice(prefix.length)}` : href(to);
}
