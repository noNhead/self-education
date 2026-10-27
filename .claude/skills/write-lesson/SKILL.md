---
name: write-lesson
description: Research a topic from authoritative sources and write an educational page for this repo's db/ folder - a lesson (topic README.md), a translation of one, or a track roadmap page - following docs/content-format.md and docs/correctness-policy.md. Covers learning design (why it matters, step-by-step explanation, runnable examples, misconceptions, interview angle, self-check), a footnote citation for every claim, and Mermaid diagrams where a picture explains better than text. Use this whenever the user asks to write, draft, create, expand, rewrite or translate a lesson, topic, page, article or explanation for a track, or to research something "and write it up" for learners, even if they never say "lesson".
---

# write-lesson

A lesson teaches **one topic in depth**: from the level where the topic is first needed up to what a senior engineer knows about it. A junior reader gets the essentials and can stop there. A middle reader learns how it works and why. A senior reader finds the internals, production behaviour and trade-offs that interviews at that level probe and that real incidents depend on. A page that only covers the basics is a preview, not a lesson.

It is read by people who trust it, so it must also be correct: every fact comes from a source opened during the research, and every code sample has been run. The page is then checked by the `verify-content` skill; this skill's job is to make that check pass on the first try.

Read [docs/content-format.md](../../../docs/content-format.md) and [docs/correctness-policy.md](../../../docs/correctness-policy.md) before writing. They define the file layout, the frontmatter and what "correct" means. This skill is about how to write a good page within those rules.

## Pick the mode

| Mode | Use when | Produces |
|------|----------|----------|
| **Lesson** (default) | A topic needs its page written or rewritten | `db/<Track>/<NN-module>/<topic>/README.md` |
| **Translation** | A lesson needs a `README.<lang>.md` | The translated file, structure identical to the canonical one |
| **Roadmap** | A track needs its stages and topics laid out | Track `README.md`, module `README.md` files, topic stubs |

Questions (`questions.md`) are written by the `write-questions` skill once the lesson exists.

## Lesson mode

### 1. Settle the frame

Before researching, pin down what the page is for. Writing without this is how lessons end up too long, too shallow or overlapping.

- **Place in the roadmap.** Find the topic in the track `README.md` and its frontmatter stub: `id`, `module`, `order`, `level`, `outcomes`. If the topic is not on the roadmap, stop and propose where it belongs instead of inventing an id: ids are permanent.
- **Prerequisites.** Read the lessons this one builds on. Don't re-teach them; link to them.
- **Versions.** Decide `applies_to` from the track's baseline, and check what is current (latest LTS, framework major) in an official source. Never assume a version from memory.
- **Depth.** Every lesson has all three layers, `levels: [junior, middle, senior]`, whatever the topic's `level`. For a middle or senior topic, the junior layer is short: what a junior should know about it. Before researching, write one line per layer: what a learner at that level must be able to do with this topic. Use the layer definitions in content-format ("Depth layers"); for a senior layer, ask what goes wrong with this in production, how you would diagnose it, and what decisions it forces. If a layer has little that matters for this topic, keep it short rather than dropping it, and say so in your report.
- **Neighbours.** Check the roadmap for topics that go deeper into part of this one (for example a dedicated GC or class-loader topic). Cover your layer of it and link there instead of duplicating it. Link a topic by its folder even if it is not written yet, so the link is recorded in `docs/pending-links.md`.
- **Promises to keep.** Look up this topic in [docs/pending-links.md](../../../docs/pending-links.md). Each entry is a sentence in another lesson that links here and says what this lesson covers ("how to override `equals` correctly is the topic of …"). Cover each of those points, or, if one does not belong here, say so in your report so the linking sentence can be fixed.
- **Size.** Each layer is roughly 5–12 minutes of reading; a three-layer lesson is 20–35 minutes. If one layer grows past that, the topic is too big: split it and say so.

### 2. Research and keep a source log

Open the sources, read the relevant sections, and keep a log in your scratch notes: *claim → URL with section anchor → short supporting excerpt*. The log is what makes the footnotes honest, and `verify-content` will retrace it.

- Start with tier-1 sources for the track ([../verify-content/references/sources.md](../verify-content/references/sources.md)). Use tutorials and Q&A sites only to find primary sources.
- Research **every layer**, not just the basics. Middle and senior layers usually need different sources: specifications and their deeper chapters, implementation guides (for Java: the JVM Specification, HotSpot guides and glossary, JEPs, OpenJDK source comments), performance and troubleshooting guides, and the documentation of diagnostic tools.
- For senior layers, look for the production angle: what fails, what it looks like in logs and metrics, which tool shows it, which settings change it and what they cost.
- For anything version-dependent, look for "Changed in version", release notes, JEPs or RFC errata. Read [../verify-content/references/hotspots.md](../verify-content/references/hotspots.md) for the track: those are the places where pages usually go wrong.
- Collect the **misconceptions** learners actually have (official FAQs, the hotspots file, "common mistakes" sections of official docs). They become their own section, and they are what interviewers probe.
- Look at how the topic is asked about in interviews to shape the "In interviews" section. An interview-question list is never a source for a fact.
- If you cannot find a source for something, leave it out or mark it for the author. Don't write it from memory: plausible-but-wrong is exactly what this project exists to avoid.

### 3. Design the page

- Write 1–3 **outcomes per layer** ("Explain why…", "Choose between…", "Diagnose…"), as a map by level in the frontmatter. They show on the roadmap and in "Check yourself", so everything on the page should serve one of them. Senior outcomes are about production: diagnose, tune, decide, defend.
- Outline using the lesson anatomy below. Decide which ideas need an example, which need a table, and which need a diagram. Every layer gets at least one runnable example or tool output, not just prose.
- Pick examples from the track's domain where it helps. For the Java track that means backend and fintech flavour (accounts, payments, money) without turning a language lesson into a domain lesson.

### 4. Write

Use [references/lesson-template.md](references/lesson-template.md) as the starting file. The anatomy:

| Section | What it must do |
|---------|-----------------|
| **Why it matters** | One or two sentences: where this shows up at work and in interviews, at every level. No hype. |
| **TL;DR** | 3–6 bullets with the core facts across all layers, each cited. Someone who reads only this gets the essentials right. |
| **`## Junior: …`** | The mental model and everyday use, built step by step from the prerequisites, with first examples. |
| **`## Middle: …`** | How it works under the hood, as far as needed to debug and to choose; the tools to look inside; problems seen in real projects. |
| **`## Senior: …`** | Production depth: internals that change behaviour, performance and failure modes, diagnostics, settings and their costs, decisions and how to defend them. |
| **Common mistakes and misconceptions** | For each: the wrong belief, why it's wrong, the correct model. Include the subtle senior-level ones. |
| **In interviews** | Typical questions and follow-ups, grouped under `### Junior`, `### Middle`, `### Senior`, without answers (answers belong in `questions.md`). |
| **Check yourself** | "I can…" task lists grouped by level, matching the outcomes. |
| **Further reading** | The best tier-1 sources, for going deeper. |

Each layer heading starts with `Junior:`, `Middle:` or `Senior:` (in every language) followed by what the layer is about, for example `## Senior: warm-up and startup in production`. Each layer contains its own explanation and examples, so a reader can stop at their level.

Style rules, each for a reason:

- **Plain, precise English, short sentences, "you".** The canonical file is translated, and simple sentences translate faithfully.
- **Scope words are facts.** "Always", "never", "only" need a source that says so; otherwise write "usually" and name the exception. "Can" and "does" are different claims.
- **One name per concept.** Pick the term the official docs use and stick to it; synonyms make learners think there are two things.
- **Cite as you write.** Put the footnote on the sentence that makes the claim, pointing at the most specific section. Adding citations afterwards produces wrong ones.
- **No filler.** No "simply", "just", "obviously", no restating the heading, no motivational padding. Every paragraph should teach something.
- **Code is part of the lesson.** Idiomatic for `applies_to`, meaningful names, at most about 25 lines per example. Show output as a comment or an `Output:` block.

### 5. Diagrams

A diagram earns its place when it shows a **structure or a flow** that prose describes poorly: a lifecycle, a request passing through components, a hierarchy, a data model. A list, a two-way comparison or a single relationship is clearer as text or a table.

Rules (details and examples of each type: [references/mermaid.md](references/mermaid.md)):

- Use Mermaid fenced blocks. GitHub renders them, the site renders them, and the text is diffable and translatable.
- One idea per diagram, roughly 12 nodes at most. Label edges with verbs ("compiles to", "loads").
- No colors, themes, `style` or `classDef` lines: the site applies its light and dark themes, and GitHub uses its own.
- Write `<` and `>` in labels as `#lt;` and `#gt;`; quote labels that contain punctuation.
- The sentence before the diagram says what it shows, so the page reads correctly even where the diagram doesn't render, and screen-reader users get the same information. A diagram's facts need sources like any text; cite them in that sentence.
- Validate every diagram:

  ```bash
  python .claude/skills/write-lesson/scripts/check_mermaid.py <file.md>
  ```

  It renders each block with the Mermaid copy in `web/node_modules` in a local headless Chrome or Edge and reports errors with line numbers. If no browser is found it says so; then check the page in the site's dev server instead.

### 6. Run and self-check

1. **Run every example** on the lowest version in `applies_to`, from a scratch directory, and paste the exact output. Mark intentional fragments with `<!-- snippet -->`; their APIs still need sources.
2. **Coverage:** run `python .claude/skills/verify-content/scripts/extract_units.py <file>`. Every unit flagged `NOCITE` must be either non-factual (a transition, an instruction) or get a citation. Footnotes must all be defined and used.
3. **Diagrams:** run `check_mermaid.py`.
4. **Frontmatter:** `verification.status: draft`, `checked_at: null`. Never set `verified`: only `verify-content` does that.
5. **Depth review.** Read each layer as an interviewer at that level would. Would a middle developer learn *how* it works, not just what it is? Would a senior engineer find something they'd be asked about, or need during an incident? If a layer only restates the one below in more words, rewrite it.
6. **Pending links:** run `python .claude/skills/write-lesson/scripts/pending_links.py`. It rebuilds `docs/pending-links.md` from the files: links to this page drop out now that it is written, and the links this page makes to unwritten topics are added. Never edit that file by hand. Check the "Broken links" section: a link there points to no roadmap topic and must be fixed.
7. Optionally preview it: `npm --prefix web run dev` and open the lesson.

### 7. Report

Tell the user what you wrote (path, the layers and their outcomes, sections), which sources carry the main claims, what you could not verify or run (for example a newer JDK than the machine has), and any decisions they should make (scope cuts, a topic that should be split, overlap with another roadmap topic). Recommend `/write-questions` for the topic and `/verify-content` on the folder next.

## Translation mode

- Translate from the canonical file as committed. Set `source_commit` to `git log -1 --format=%h -- README.md`; if the canonical file has uncommitted changes (or the repository has no commits yet), set `source_commit: null` and say so, because the translation can't be tied to a commit yet.
- Same sections, paragraphs, list items, footnotes and code blocks. Code stays identical; only comments may be translated.
- Keep every scope word, modality and caveat exactly ("can" stays "can"). Prefer terms used by official localized sources, and keep them consistent.
- The translation frontmatter carries only `id`, `lang`, `title`, `outcomes`, `translation_of`, `source_commit` and `verification` (status `draft`).
- Keep every link of the original, pointing to the same folder. Then run `pending_links.py` (Lesson mode, step 6): it also lists links in a translation to topics that are not translated into that language yet.
- Recommend `/verify-content` in translation mode afterwards.

## Roadmap mode

A roadmap is a set of decisions about what a learner needs, so it starts from research, not memory.

1. **Research the target role:** job postings at the target level and domain, public engineering career frameworks, and interview guides from the companies or communities that run those interviews. Record sources and access dates in a research note under `docs/research/`.
2. **Group into stages** (modules) that build on each other. Give each topic a `level` (junior, middle, senior) and mark nice-to-have topics `optional: true`.
3. **Write the files:**
   - The track `README.md` gets `description` and a human-readable roadmap: stages, then topics with their level, linking to the research note.
   - Each module gets a `README.md` with `title` and `goal`.
   - Each topic gets a stub `README.md` with only frontmatter (`id`, `title`, `order`, `level`, `optional`, `outcomes`, `verification.status: draft`). The site shows stubs as "not written yet".
4. Topic ids follow `<track-key>.<module-slug>.<topic-slug>` and become permanent once published, so choose slugs carefully.

## Bundled files

| File | Read it when |
|------|--------------|
| [references/lesson-template.md](references/lesson-template.md) | Starting a lesson |
| [references/mermaid.md](references/mermaid.md) | Drawing a diagram |
| [scripts/check_mermaid.py](scripts/check_mermaid.py) | Validating diagrams (run it, no need to read it) |
| [scripts/pending_links.py](scripts/pending_links.py) | Rebuilding `docs/pending-links.md` after writing any page (run it, no need to read it) |
