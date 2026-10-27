# Architecture

Two parts in one repository, and **no backend**.

```mermaid
flowchart LR
    subgraph db["db/ (Markdown content)"]
        md["README.md, questions.md,<br/>translations, verification.md"]
    end
    subgraph build["Build step (CI)"]
        parse["Parse frontmatter + GFM"]
        validate["Validate schema, IDs,<br/>prerequisites, links"]
        index["Build roadmap graph<br/>and search index"]
    end
    subgraph web["web/ (static site)"]
        site["HTML/JS/CSS<br/>on static hosting"]
        store[("Browser storage:<br/>progress, reviews")]
    end
    md --> parse --> validate --> index --> site
    site <--> store
```

## db: content

- Markdown with YAML frontmatter, as defined in [content-format.md](content-format.md).
- Correctness is enforced by the [correctness policy](correctness-policy.md) and the `verify-content` skill.
- The content is useful on its own: browsable on GitHub, and consumable by LLMs, without the site.

## Build step

Content is processed **at build time**, not fetched at runtime, so that:

- broken content never reaches learners: CI fails on invalid frontmatter, duplicate `id`s, unknown prerequisites, prerequisite cycles, broken links, and stale translations;
- the roadmap graph and search index are precomputed;
- the site works on any static host with no API rate limits.

## web: static frontend

- Built with Astro 6 ([web/README.md](../web/README.md)). Static output, deployable to GitHub Pages or any static host.
- Renders track roadmaps (graph from topic `prerequisites`), lessons, and quizzes.
- UI i18n plus content i18n with English fallback.
- **Progress lives in the browser** (IndexedDB/localStorage), keyed by topic and question `id`s. Export/import as a file is planned; optional sync to storage the user owns (for example their own GitHub Gist) will be decided after the [assessment research](research/understanding-assessment.md).
- No accounts, no server, no tracking by default.

## Open decisions

| Decision | Options | Notes |
|----------|---------|-------|
| ~~Site framework~~ | **Decided: Astro 6** | Content collections with custom loaders over `db/`, static output, plain browser scripts for interactivity (no UI framework). Astro 7 needs Node.js 22.23.4+; upgrade when the build machines have it. See [web/README.md](../web/README.md). |
| Question schema | See research | Finalized in Phase 1 |
| Grading open-ended answers | Self-grading with a rubric, bring-your-own-key LLM, in-browser model | See research |
| Spaced repetition algorithm | SM-2, FSRS | See research |
| Show unverified content? | Hide, or show behind a toggle with a badge | Proposal: show only `verified` by default |
