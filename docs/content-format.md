# Content format

All learning content lives in [`db/`](../db) as Markdown with YAML frontmatter.

Design goals:

- **Readable on GitHub** without the site: opening a topic folder renders the lesson.
- **Parseable** with standard tools: YAML frontmatter + GitHub Flavored Markdown (GFM).
- **LLM-friendly**: one topic per folder, self-contained text, explicit metadata.
- **Translatable**: language-independent data lives only in the canonical file; translations carry only text.
- **Verifiable**: every factual claim is traceable to a source.

## Folder layout

```text
db/
└── <Track>/                         # existing folders: BA, DA, Dev/Python, DevOps, QA, ...
    ├── README.md                    # track overview + human-readable roadmap
    ├── README.ru.md                 # translation
    └── <NN-module-slug>/            # e.g. 01-basics; NN orders modules on GitHub
        ├── README.md                # module overview (optional)
        └── <topic-slug>/            # e.g. http-methods
            ├── README.md            # lesson, canonical English
            ├── README.ru.md         # lesson, Russian translation
            ├── questions.md         # question bank, canonical English
            ├── questions.ru.md      # question bank, translation
            ├── verification.md      # evidence ledger written by the verify-content skill
            └── assets/              # images (prefer language-neutral)
```

Rules:

- Topic and module slugs: lowercase ASCII kebab-case (`http-methods`, `01-basics`).
- Track folders keep their current names (`BA`, `Dev/Python`, ...).
- `README.md` is used because GitHub renders it automatically when a folder is opened, and `README.<lang>.md` is a widely used convention for translations.

## IDs

Every topic has a stable `id`: `<track-key>.<module>.<topic>`, for example `python.basics.variables-and-types`.

- Track keys: `ba`, `da`, `go`, `java`, `javascript`, `python`, `rust`, `typescript`, `devops`, `is`, `pm`, `po`, `qa`, `sa`.
- An `id` **never changes** after publication: learners' progress is stored against it. Moving or renaming a folder does not change the `id`.
- Prerequisites reference `id`s, never paths.

## Lesson frontmatter (canonical file)

```yaml
---
id: python.basics.variables-and-types
title: Variables and types
lang: en
track: Dev/Python
module: 01-basics
order: 20                         # position inside the module
level: junior                     # junior | middle | senior: the level at which this topic is first expected
levels: [junior, middle, senior]  # depth layers the lesson covers: all three (see "Depth layers")
interview_relevance: high         # high | medium | low
optional: false                   # true: the roadmap marks the topic "Optional" (can wait until needed)
outcomes:                         # "What you will learn" on the roadmap: 1–3 outcomes per covered level
  junior:
    - Explain names, objects and assignment
  middle:
    - Predict aliasing bugs with mutable defaults and shared lists
  senior:
    - Explain how CPython stores objects and what that costs in memory
prerequisites:
  - python.basics.syntax
tags: [types, memory-model]
applies_to: "Python 3.10+"        # versions/standards the content is valid for; required if anything is version-dependent
estimated_minutes: 20
sources:                          # every source cited in the footnotes
  - id: py-datamodel
    title: "The Python Language Reference: Data model"
    url: https://docs.python.org/3/reference/datamodel.html
    tier: 1                       # see correctness-policy.md
verification:
  status: draft                   # draft | in-review | verified | outdated
  checked_at: null                # YYYY-MM-DD of last successful verification
  checked_by: []                  # e.g. [verify-content, "@github-handle"]
---
```

Only the `verify-content` skill (or a human reviewer following the [correctness policy](correctness-policy.md)) sets `status: verified`.

## Translation frontmatter

A translation contains only translatable fields plus translation tracking. Everything else is inherited from the canonical file, so there is one source of truth.

```yaml
---
id: python.basics.variables-and-types
lang: ru
title: Переменные и типы
outcomes:                         # translatable, like title; same levels and order as the canonical file
  junior:
    - Объяснять имена, объекты и присваивание
  middle:
    - Предсказывать ошибки из-за общих изменяемых объектов
  senior:
    - Объяснять, как CPython хранит объекты и сколько это стоит по памяти
translation_of: README.md
source_commit: 1a2b3c4            # git commit of the canonical file this translation matches
verification:
  status: verified
  checked_at: 2026-10-24
  checked_by: [verify-content]
---
```

A translation is **stale** when the canonical file has commits after `source_commit` (`git log --oneline <source_commit>..HEAD -- README.md` is not empty). Stale translations get `status: outdated`.

## Depth layers

Every lesson has **all three layers: junior, middle and senior**, so the same page serves a learner preparing for a first job and one preparing for a senior interview. `level` says where the topic is first expected on the roadmap; `levels` is `[junior, middle, senior]`. For a topic first expected at middle or senior level, the junior layer is short: what a junior should know about the topic (what it is, why it matters, the basic idea), not filler.

| Layer | The learner can… | Typical content |
|-------|------------------|-----------------|
| **Junior** | say what it is, why it exists, and use it correctly in everyday code | definitions, the mental model, the basic workflow, first examples |
| **Middle** | explain how it works well enough to debug it and choose between options | the mechanism under the hood, trade-offs, tools to inspect it, problems seen in real projects |
| **Senior** | reason about it in production: performance, failure modes, diagnostics, design decisions at scale | internals that change behaviour, tuning and its costs, incidents and how to diagnose them, what to decide and why |

If a topic genuinely has little that matters at a layer, keep that layer short rather than dropping it, and say so in it.

## Lesson body

Recommended structure. Sections can be skipped when they add nothing, but their order is fixed.

```markdown
# HTTP methods

> **Why it matters:** where this shows up in real work and in interviews (1–2 sentences).

## TL;DR

- 3–6 bullets with the core facts, across all layers.

## Junior: <the essentials, named after the idea>

### <sub-idea>

## Middle: <how it works>

## Senior: <in production>

## Common mistakes and misconceptions

## In interviews

### Junior
- Typical questions. Answers live in `questions.md`, not here.

### Middle

### Senior

## Check yourself

### Junior
- [ ] I can …

## Further reading

[^safe]: [RFC 9110, §9.2.1 Safe Methods](https://www.rfc-editor.org/rfc/rfc9110#section-9.2.1)
```

- Each layer is an `##` heading that starts with `Junior:`, `Middle:` or `Senior:` (these words stay in English in every language). The site turns the prefix into a level badge and links the layers from the top of the page.
- Each layer is self-contained: explanation and examples together, so a reader can stop at their level.
- The `# Title` line keeps the file readable on GitHub. The site drops it and renders the title from the frontmatter instead.
- Link another topic with a relative link to its folder: `[Immutable objects](../../02-oop/immutability/)`. Do this even when that topic is not written yet (its roadmap stub exists), rather than naming it in prose: [pending-links.md](pending-links.md) lists every link to an unwritten page with the sentence around it, so the writer of that page knows what it has to cover.

## Citing sources

Every non-trivial factual claim gets a GFM footnote that points to the most specific location available (section anchor, page, chapter):

```markdown
GET, HEAD, OPTIONS and TRACE are defined as safe methods.[^safe]

[^safe]: [RFC 9110, §9.2.1 Safe Methods](https://www.rfc-editor.org/rfc/rfc9110#section-9.2.1)
```

- The frontmatter `sources` list contains every source; footnotes map individual claims to them.
- What counts as a source, and which sources are acceptable, is defined in the [correctness policy](correctness-policy.md).

## Code blocks

- Every fenced block has a language tag (`python`, `sql`, `bash`, `text`, ...).
- Code blocks are **runnable as written** on the version in `applies_to`. The verifier executes them.
- A block that is intentionally incomplete is preceded by `<!-- snippet -->` (invisible on GitHub) and is not executed.
- Expected output goes in trailing comments or in a `text` block right after the code, introduced with `Output:`.

```python
x = [1, 2, 3]
y = x
y.append(4)
print(x)  # [1, 2, 3, 4]
```

Optional fence attributes, after the language (GitHub ignores them):

| Attribute | Effect on the site |
|-----------|--------------------|
| `title="WordCount.java"` | Header with the file name, the language and a Copy button |
| `showLineNumbers` | Line numbers |
| `{10}` or `{2,5-7}` | Highlighted lines |

````markdown
```java title="WordCount.java" showLineNumbers {10}
```
````

## Alerts and math

- Callouts use [GitHub alerts](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax#alerts): a blockquote starting with `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` or `[!CAUTION]`.
- Math uses `$inline$` and `$$` blocks, which GitHub also renders.
- Collapsible sections use `<details>` with a `<summary>`.

## Diagrams and images

- Prefer [Mermaid](https://mermaid.js.org/) fenced blocks: GitHub renders them, and the text inside is diffable and translatable.
- Images go in `assets/` with meaningful alt text. Avoid text inside images: it cannot be translated.

## Questions (`questions.md`)

Schema 1, based on the [assessment research](research/understanding-assessment.md) §8. The `write-questions` skill writes these files and its validator checks them; the site grades them in the browser.

### File

```yaml
---
topic: java.basics.how-java-runs  # the lesson's id
lang: en
schema: 1
verification:
  status: draft
  checked_at: null
  checked_by: []
---
```

Translations (`questions.<lang>.md`) have `topic`, `lang`, `translation_of: questions.md`, `source_commit` and `verification`, and no `yaml` blocks.

### One question

````markdown
## `local-id` Short title of the question

The stem: the question, with any scenario or code. Visible before answering.

- (a) First option            ← choice types only
- (b) Second option

<details>
<summary>Answer</summary>

- (a) ❌ Why (a) is wrong.[^source]
- (b) ✅ Why (b) is right.[^source]

Further explanation, a model answer, or for `open` questions the checklist:

- [i1] An idea a complete answer contains

```yaml
type: single
answer: b
points: 1
level: junior
bloom: apply
difficulty: 2
themes: [bytecode]
```

</details>
````

- The heading is `## ` + the local id in backticks + a title. The global id is `<topic>/<local-id>`. It is permanent: learners' scores are stored against it. To change what a question asks, retire it (`status: retired`) and add a new id.
- Options are `- (a) …` list items in the stem, lettered from `a` in order. Explanations are `- (a) ✅ …` / `- (a) ❌ …` items inside `<details>`, one per option.
- `<details>` keeps the answer collapsed on GitHub, so readers can test themselves there too.
- Footnote definitions go at the end of the file and may be used by any question.

### Metadata (canonical file only)

| Field | Required | Meaning |
|-------|----------|---------|
| `type` | yes | `single`, `multi`, `numeric`, `text`, `output` or `open` |
| `answer` | yes, except `open` | `single`: `b` · `multi`: `[a, c]` · `numeric`: `12` · `text`: list of accepted answers · `output`: exact output (YAML `\|` block) |
| `points` | yes, except `open` with a checklist | Weight in the totals: 1 recall, 2 apply, 3 analyse or compare |
| `level` | yes | `junior`, `middle` or `senior` |
| `bloom` | yes | `remember`, `understand`, `apply`, `analyze`, `evaluate` or `create` |
| `difficulty` | no | 1–5, the author's estimate |
| `themes` | no | 1–3 kebab-case concept ids; scores are added up per theme across lessons |
| `pool` | no | `practice` (default) or `interview` (held out of normal practice) |
| `scoring` | `multi` only | `all-or-nothing` (default) or `partial` |
| `tolerance` | `numeric` only | Accepted absolute difference (default 0) |
| `caseSensitive` | `text` only | Default `false` |
| `checklist` | `open` | Points per checklist item: `{i1: 1, i2: 1}`; without it, `points` and a known / not known self-rating |
| `run` | `output` only | `false` if the validator cannot run the code (say why in the explanation) |
| `status` | no | `retired` hides the question; its id is never reused |

### Grading and scores

Everything happens in the learner's browser; there is no server.

| Type | Score |
|------|-------|
| `single` | `points` if the chosen option is the key, else 0 |
| `multi` | all-or-nothing, or with `partial`: `points × max(0, right picked − wrong picked) / number right` |
| `numeric` | `points` if within `tolerance` |
| `text` | `points` if the answer matches an accepted answer, ignoring case and extra spaces (unless `caseSensitive`) |
| `output` | `points` if the output matches line by line, ignoring trailing spaces and trailing blank lines |
| `open` | sum of the ticked checklist items, or `points` / 0 from the self-rating |

The site adds up earned and possible points over the questions a learner has answered, **per topic, per stage (module), per level and per theme**, and shows how many questions are still unanswered. Because answer keys are in public files, scores are for self-assessment, not certification.

`text` and `numeric` answers must be the same in every language (numbers, identifiers, commands, output); natural-language answers belong in choice questions.

### Coverage of levels

A question bank tests every layer its lesson covers: at least three questions per level in the lesson's `levels`, with the senior ones built around production situations (a symptom to diagnose, an option to choose and defend, a design trade-off). The validator reports the points per level and warns about a covered level with too few questions.

### Theme list (`themes.md`)

Each track keeps its themes in `db/<Track>/themes.md`, so the same concept has one id across all lessons and a name in every site language:

```yaml
---
themes:
  bytecode: { en: "Bytecode", ru: "Байт-код" }
  class-file-version: { en: "Class file versions", ru: "Версии class-файлов" }
---
```

A question's `themes` may use only ids from this list; the validator checks it. Ids are permanent, like question ids.

## i18n

- **Canonical language: English.** Facts are verified on the canonical file; translations are verified for fidelity to it.
- Translation file name: `<name>.<lang>.md`, where `<lang>` is a BCP 47 tag: `ru`, `uk`, `de`, `pt-BR`.
- Code, identifiers, commands and program output are **not** translated. Only comments inside code blocks may be translated.
- A translation adds or drops nothing: same claims, same footnotes, same sections.
- Consistent terminology per language will be kept in a glossary (planned: `docs/glossary/<lang>.md`).
- The site falls back to English when a translation is missing, and shows an "outdated translation" notice when it is stale.

## Track README

```yaml
---
key: python
title: Python Developer
lang: en
status: planned                   # planned | in-progress | published
description: "One or two sentences shown under the track title on the roadmap."
---
```

The body contains a short description of the role and a human-readable roadmap (modules → topics, each with its level). The machine-readable roadmap graph is built by the site from topic frontmatter (`module`, `order`, `level`, `prerequisites`), so the topic files remain the single source of truth.

## Area README

Each top-level folder of `db/` is an **area** on the site's home page. Its `README.md` frontmatter has an `area` block. For a single-track area (QA, DevOps, ...) it sits in the track README; `Dev/README.md` has only the area block.

```yaml
area:
  title: Quality Assurance
  abbr: QA                        # short label in the area's badge
  group: engineering              # engineering | analysis | operations | management: home-page filter
  order: 20                       # position on the home page
  description: "Find defects before users do: test design, manual and automated testing."
```

Translations carry `area.title` and `area.description` (and the track's `title` / `description`).

## Module README

Optional `README.md` in a module folder (`01-basics/`) names the roadmap stage:

```yaml
---
title: Language fundamentals
goal: "Write and read plain Java with confidence."   # shown under the stage title
---
```

Without it, the stage title is derived from the folder name.
