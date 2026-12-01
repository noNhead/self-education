# web

Static site for the project, built with [Astro](https://astro.build/) 6 from the Markdown in [`db/`](../db). Frontend only: no backend, no accounts; learner progress lives in the browser. See [architecture](../docs/architecture.md).

The interface follows the design canvas "IT Self-Education" (screens: Themes, Roadmap, Learn, Questions, Design tokens).

## Run it

Requires Node.js 22.12 or newer.

```bash
npm install
```

```bash
npm run dev:sample
```

`dev:sample` also loads the sample content in [`fixtures/sample-db/`](fixtures/sample-db): a separate "Sample content" area with a small Java roadmap, one written lesson and seven interview questions, so the Questions screen has something to show. A banner marks it as sample content.

`npm run dev` and `npm run build` show what the public site shows: only written lessons. Roadmap stubs (frontmatter, no body) are left out, and so are stages, tracks and areas with no written lesson. A link in a lesson to a topic that is not on the site is shown as plain text (`docs/pending-links.md` lists those links). `npm run dev:planned` shows the whole roadmap skeleton, stubs included, for planning; the sample content always does.

| Command | What it does |
|---------|--------------|
| `npm run dev` | Dev server with the written lessons in `db/` (as the public site) |
| `npm run dev:planned` | Dev server with the whole `db/` roadmap, stubs and empty tracks included |
| `npm run dev:sample` | Dev server with the whole `db/` roadmap plus the sample content |
| `npm run build` | Static site in `dist/` from `db/` |
| `npm run build:sample` | Same, with the sample content |
| `npm run preview` | Serves `dist/` locally |
| `npm run check` | Type-checks the project |

Build-time environment variables:

| Variable | Meaning |
|----------|---------|
| `BASE_PATH` | Base path when the site is not at the domain root, e.g. `/it-self-tutoring/` for a GitHub Pages project site |
| `SITE_URL` | Full site URL, e.g. `https://user.github.io` |
| `REPO_URL` | Repository URL; enables "view source" links on lessons |
| `CONTENT_SAMPLE` | Set to `1` to include the sample content (what the `:sample` scripts do) |
| `CONTENT_PLANNED` | Set to `1` to include roadmap stubs and empty stages, tracks and areas (what `dev:planned` does) |

## Pages

| URL | Screen |
|-----|--------|
| `/` | Redirects to `/en/` or `/ru/` by browser language |
| `/<lang>/` | Themes: areas and their tracks, filter, "Continue learning" |
| `/<lang>/roadmap/<track>/` | Roadmap: stages (modules), topics, status, progress |
| `/<lang>/learn/<track>/<module>/<topic>/` | Learn: one lesson (the topic `id` with dots as slashes) |
| `/<lang>/learn/<track>/` | Track landing, shown when no lesson is written yet |
| `/<lang>/questions/<track>/` | Questions: filters, self-rating, sorting; `?topic=<id>` narrows to one topic |
| `/<lang>/search.json` | Search index used by the header search |

## Layout

```text
web/
├── astro.config.ts        # Markdown pipeline: code theme, code frames, alerts, math
├── fixtures/sample-db/    # sample content (deliberately not in db/)
└── src/
    ├── config.ts          # site name, languages, content roots
    ├── content.config.ts  # collections built from db/ by custom loaders
    ├── content/           # db/ scanner and questions.md parser
    ├── markdown/          # remark/rehype plugins and the Shiki theme
    ├── i18n/ui.ts         # interface strings (en, ru)
    ├── lib/               # data helpers and URL builders
    ├── layouts/, components/, pages/
    ├── scripts/           # browser code: progress, search, theme, page behavior
    └── styles/            # design tokens (light/dark), base controls, lesson typography
```

## Browser storage

All keys start with `its:` and stay in this browser only: `its:theme`, `its:track` (current track), `its:progress` (topic statuses), `its:results` (the latest graded answer and score per question), `its:checks` ("Check yourself" boxes), `its:last` (last opened lesson). Pages work, without saving, when storage is unavailable.

## Questions and scores

The Questions page grades answers in the browser with [`src/lib/grading.ts`](src/lib/grading.ts) and adds up points by topic, stage, level and theme (theme names come from each track's `themes.md`). The format and the scoring rules are in [content format](../docs/content-format.md), "Questions". The `write-questions` skill's validator imports the same parser and grader, so a bank that passes it grades identically here.

## Adding a language

1. Add the code to `LOCALES` in `src/config.ts`.
2. Add its strings to `src/i18n/ui.ts`; any missing string falls back to English.
3. Translate content as `README.<lang>.md` / `questions.<lang>.md` (see [content format](../docs/content-format.md)). Pages fall back to English per lesson and per question.

## Publishing

The site is published to GitHub Pages by [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) each time a GitHub release is published. Pushing to `main` does not change the public site; a release does. The workflow builds the public version (written lessons only) under the repository's Pages address, for example `https://<user>.github.io/<repo>/`.

One-time setup, in the repository settings on GitHub:

1. **Pages** → "Build and deployment" → Source: **GitHub Actions**.
2. **Environments** → `github-pages` (created by step 1) → "Deployment branches and tags": add a **tag** rule `v*`. Without it the environment accepts only the default branch, and a release, which runs on its tag, is refused.

To publish:

```bash
git push origin main
```

```bash
gh release create v0.1.0 --generate-notes
```

or "Releases" → "Draft a new release" on GitHub with a new `v…` tag. The run shows under "Actions"; when it finishes, the site is live. To publish again without a new release, run the workflow by hand from "Actions" (it builds the branch or tag you pick).
