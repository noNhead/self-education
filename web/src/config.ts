// Site-wide settings. Read at build time only (Node), never shipped to the browser as-is.

export const SITE_NAME = 'IT Self-Tutoring';

export const LOCALES = ['en', 'ru'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

/** True when the build also loads the sample content in web/fixtures/ (see web/README.md). */
export const SAMPLE_CONTENT = Boolean(process.env.CONTENT_SAMPLE);

/**
 * True when the build also shows what is planned but not written: roadmap stubs, and stages,
 * tracks and areas without a written lesson. The public site shows only written lessons.
 * The sample content always shows them, since it exists to exercise every screen.
 */
export const INCLUDE_PLANNED = Boolean(process.env.CONTENT_PLANNED) || SAMPLE_CONTENT;

/**
 * Content roots, relative to web/. Later roots override earlier ones file by file,
 * so the sample content can add topics to the real tracks without touching db/.
 */
export const CONTENT_ROOTS = ['../db', ...(SAMPLE_CONTENT ? ['fixtures/sample-db'] : [])];

/** Repository URL used for "view source" links, e.g. https://github.com/user/it-self-tutoring. Empty: no links. */
export const REPO_URL = process.env.REPO_URL ?? '';
export const REPO_BRANCH = process.env.REPO_BRANCH ?? 'main';
