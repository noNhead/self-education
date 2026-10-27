# IT Self-Tutoring

Free, open, interview-focused IT self-education: structured roadmaps, **verified** content, and questions that check real understanding, not just recognition.

## Why this project exists

1. **Shallow sources.** Many self-education sites give simplified information with no self-assessment, or with questions that are far too easy.
2. **Deep but chaotic sources.** Sites with in-depth information are often poorly structured and hard to absorb.
3. **No focus.** It is hard to tell what you actually need for a tech interview or for the job itself.

## Principles

| # | Principle | What it means in practice |
|---|-----------|---------------------------|
| 1 | **Roadmap first** | Every track is a graph of topics with prerequisites and a target level (junior / middle / senior). You always know what to learn next and why. |
| 2 | **Correct, or not published** | Every factual claim cites an authoritative source, every code sample is executed, and nothing is marked `verified` without recorded evidence. See [correctness policy](docs/correctness-policy.md). |
| 3 | **Check understanding, not reading** | Retrieval practice, spaced repetition and interview-level questions. Research: [understanding assessment](docs/research/understanding-assessment.md). |
| 4 | **Markdown is the database** | Content is plain Markdown with YAML frontmatter: readable on GitHub, easy for LLMs, parsed by the site. See [content format](docs/content-format.md). |
| 5 | **i18n from day one** | English is canonical; translations live next to it and are tracked for staleness. |
| 6 | **Frontend only** | Static site, no backend. Your progress stays in your browser (export/import planned). See [architecture](docs/architecture.md). |
| 7 | **Job relevance** | Each topic states why it matters at work and at what level it is asked in interviews. |

## Repository structure

```text
it-self-tutoring/
├── db/                          # content: Markdown "database", one folder per track
├── web/                         # static frontend (Astro), see web/README.md
├── docs/                        # project documentation
│   ├── content-format.md        # how content files are structured
│   ├── correctness-policy.md    # what "100% correct" means and how it is enforced
│   ├── architecture.md          # db + web, build pipeline, no backend
│   └── research/                # research notes that drive design decisions
└── .claude/skills/
    ├── write-lesson/            # Claude Code skill that researches and writes lessons and roadmaps
    ├── write-questions/         # Claude Code skill that writes graded question banks from a lesson
    └── verify-content/          # Claude Code skill that fact-checks content
```

## Tracks

| Folder | Track | Status |
|--------|-------|--------|
| [`db/BA`](db/BA) | Business Analyst | planned |
| [`db/DA`](db/DA) | Data Analyst | planned |
| [`db/Dev/Go`](db/Dev/Go) | Go Developer | planned |
| [`db/Dev/Java`](db/Dev/Java) | Java Developer | roadmap done (94 topics), 1 lesson (junior to senior) and its questions drafted |
| [`db/Dev/JavaScript`](db/Dev/JavaScript) | JavaScript Developer | planned |
| [`db/Dev/Python`](db/Dev/Python) | Python Developer | planned |
| [`db/Dev/Rust`](db/Dev/Rust) | Rust Developer | planned |
| [`db/Dev/TypeScript`](db/Dev/TypeScript) | TypeScript Developer | planned |
| [`db/DevOps`](db/DevOps) | DevOps Engineer | planned |
| [`db/IS`](db/IS) | Information Security | planned |
| [`db/PM`](db/PM) | Project Manager | planned |
| [`db/PO`](db/PO) | Product Owner | planned |
| [`db/QA`](db/QA) | QA Engineer | planned |
| [`db/SA`](db/SA) | Systems Analyst | planned |

## Project roadmap

- **Phase 0 — Foundation** *(current)*: project docs, content format, correctness policy and `verify-content` skill, assessment research, git.
- **Phase 1 — Pilot topic**: finalize the `questions.md` schema from the research; build one topic end-to-end (lesson + questions + Russian translation + verification ledger) to prove the format.
- **Phase 2 — Web MVP** *(in progress)*: static site that renders roadmaps, lessons and quizzes; local progress; UI i18n *(done, see [web/](web))*; CI validation of content *(to do)*.
- **Phase 3 — Track roadmaps and content**: roadmap per track, then topics in roadmap order, junior level first.
- **Phase 4 — Retention**: spaced repetition, mixed reviews, interview-simulation mode, progress export/import.

## Contributing

1. Read [content format](docs/content-format.md) and [correctness policy](docs/correctness-policy.md).
2. Write the canonical version in English with footnote citations for every factual claim. With [Claude Code](https://claude.com/claude-code), `/write-lesson <topic>` researches the topic and drafts the page.
3. Add questions: `/write-questions <topic>` writes a `questions.md` the site can grade, with points that add up by topic, stage, level and theme.
4. Verify it: `/verify-content <path-to-topic>` fact-checks every claim and writes a `verification.md` evidence ledger.
5. Fix everything the report flags, then re-run until it passes.

## License

[MIT](LICENSE), for both the code and the content.
