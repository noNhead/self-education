// Relative links between content files, rewritten to site URLs before the Markdown is rendered.
//
// In db/ a lesson links another topic by its folder, `[Strings](../strings/)`, which works on GitHub.
// On the site that folder is a lesson URL built from the topic id, so the path has to be mapped.
// A link to a topic that is not on the site (not written yet) becomes plain text, so the public site
// has no links to missing pages; docs/pending-links.md lists them for the writers.
// Links to other files in the repository (docs/…) go to the repository when REPO_URL is set.
import path from 'node:path';
import { REPO_BRANCH, REPO_URL } from '../config';
import { lessonUrl } from '../lib/urls';
import type { SourceFile } from './scan';

const FENCE = /^ {0,3}(`{3,}|~{3,})/;
const LINK = /(?<!!)\[([^\]]+)\]\(([^)\s]+)\)/g;
const EXTERNAL = /^([a-z][a-z0-9+.-]*:|#|\/)/i;
const CODE_SPAN = /(`+)[^`][\s\S]*?\1/g;

/** Topic folder in the content tree ("Dev/Java/01-basics/strings") → topic id ("java.basics.strings"). */
export type TopicIds = Map<string, string>;

function target(file: SourceFile, link: string, lang: string, topics: TopicIds): string | undefined {
  const [pathPart, hash] = link.split('#', 2);
  const anchor = hash ? `#${hash}` : '';
  const inTree = path.posix.normalize(path.posix.join(path.posix.dirname(file.rel), pathPart));
  if (!inTree.startsWith('..')) {
    const dir = /(^|\/)(README|questions)(\.[A-Za-z-]+)?\.md$/.test(inTree) ? path.posix.dirname(inTree) : inTree.replace(/\/$/, '');
    const topicId = topics.get(dir);
    if (topicId) return lessonUrl(lang, topicId) + anchor;
    if (!/\.[a-z0-9]+$/i.test(dir)) return undefined; // a topic folder that is not on the site
  }
  if (!REPO_URL) return undefined;
  const inRepo = path.posix.normalize(path.posix.join(path.posix.dirname(file.repoPath), pathPart));
  return inRepo.startsWith('..') ? undefined : `${REPO_URL}/blob/${REPO_BRANCH}/${inRepo}${anchor}`;
}

/** The Markdown with every relative link outside code turned into a site URL, or into its text. */
export function rewriteContentLinks(markdown: string, file: SourceFile, lang: string, topics: TopicIds): string {
  let fence: string | undefined;
  return markdown
    .split('\n')
    .map((line) => {
      const marker = FENCE.exec(line)?.[1][0];
      if (marker) {
        if (!fence) fence = marker;
        else if (fence === marker) fence = undefined;
        return line;
      }
      if (fence) return line;
      // A link that starts inside inline code is code and stays as written; [`code`](link) is a link.
      const code = [...line.matchAll(CODE_SPAN)].map((m) => [m.index!, m.index! + m[0].length]);
      return line.replace(LINK, (whole, text: string, link: string, at: number) => {
        if (EXTERNAL.test(link) || code.some(([start, end]) => at > start && at < end)) return whole;
        const url = target(file, link, lang, topics);
        return url ? `[${text}](${url})` : text;
      });
    })
    .join('\n');
}
