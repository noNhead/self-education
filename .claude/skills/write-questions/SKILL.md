---
name: write-questions
description: Write the question bank (questions.md) for a lesson in this repo's db/ folder - tests that check whether a learner understood and can apply the topic, not whether they recognise phrases from it. Plans a blueprint from the lesson's outcomes and misconceptions, writes graded items the static site can score in the browser (single/multi choice with explanations per option, numeric, short text, predict-the-output, self-checked open answers), assigns points and themes so scores add up per topic, stage, level and theme, runs the code in output questions, and validates the file. Use this whenever the user asks for questions, a quiz, a test, exercises, flashcards, practice or interview questions for a topic or lesson, or to translate or extend a question bank, even if they don't say "questions.md".
---

# write-questions

A question bank exists to answer one question for the learner: *do I actually understand this, and could I use it at work or explain it in an interview?* Recognising a sentence from the lesson is not that. Good items make the learner **produce** something (predict an output, compute a value, pick the right tool for a case, find the bug) or **discriminate** between ideas that are easy to confuse, and each wrong option is a mistake real learners make, so a wrong answer tells them exactly what to fix.

Read these before writing:
- [docs/content-format.md](../../../docs/content-format.md), section "Questions": the file format, metadata fields and scoring rules. That section is the contract with the site.
- [docs/research/understanding-assessment.md](../../../docs/research/understanding-assessment.md) §2–3: why these item types and rules work.
- The lesson itself (`README.md` in the same folder): its outcomes, explanations, examples, misconceptions and footnotes.

## What a frontend-only site means for questions

The site has no server: it grades in the browser and keeps scores in the browser. Every rule below follows from that.

1. **Only deterministic types.** The browser can grade `single`, `multi`, `numeric`, `text` (short exact answers), `output` (exact program output) and `open` (the learner checks their answer against a checklist). Nothing can judge free prose, so anything that needs judgement is an `open` item with a checklist of idea units.
2. **Answer keys are public.** They sit in a static file and on GitHub. The bank is for self-assessment, not certification, so secrecy is not a goal. What matters is that each item stands alone: one question must not give away another's answer.
3. **Exact answers must be unambiguous.** A `text` answer is one to four words, and every accepted spelling is listed (`[javac, "javac.exe"]`). A `numeric` answer gets a tolerance if rounding is involved. An `output` answer is produced by running the code, never typed from memory; the validator runs it.
4. **Keys are language-independent.** Translations carry text, not metadata, so `text` and `numeric` answers must be the same in every language: numbers, identifiers, commands, code output. When the natural answer is a phrase in English, write a choice question instead.
5. **No usage statistics.** There is no server to measure which items are hard, so `difficulty` and `points` are author estimates. Set them consistently, using the scale below, so totals mean the same across lessons.
6. **Scores live in the learner's browser, keyed by id.** A question's id is permanent. If you change what a question asks, give it a new id and retire the old one (`status: retired`); otherwise old scores would describe a different question.

## How points add up

Each question has `points`. Choice, numeric, text and output items score all or nothing; `multi` can use `scoring: partial`; `open` items score the sum of the checklist items the learner ticks. The site adds up earned and possible points of the answered questions **per topic, per stage (module), per level and per theme**, and shows how many questions are still unanswered. So:

- **Points measure weight, not just difficulty.** Use the scale: 1 for recall or a single concept, 2 for applying it (predict, compute, choose for a case), 3 for analysing or comparing (find the bug, explain a trade-off), and 1 per idea unit in an `open` checklist (usually 3–5 in total).
- **Themes are cross-cutting concepts**, 1–3 kebab-case ids per question, such as `bytecode` or `class-file-version`. They come from the track's theme list, `db/<Track>/themes.md`, which gives each id its name in every site language. Reuse an existing theme whenever it fits, so "bytecode" in two lessons adds up to one score. Add a new theme to that file (with its English and Russian names) only for a concept no existing theme covers, and never rename an id: results are grouped by it.
- **Levels** follow the lesson's depth layers: a question's `level` is the layer whose knowledge it tests, so the "by level" totals tell a learner whether they are ready for a junior, middle or senior interview on this topic.

## Workflow

### 1. Read the lesson and plan a blueprint

Before writing any question, write a short blueprint in your notes: one row per question, with its outcome, type, Bloom level, points, themes and the misconception it probes. Check it against these rules:

- **Every layer is tested.** For each level in the lesson's `levels`, at least three questions (usually four or five), and at least one of them in `pool: interview`. A bank that is all junior for a lesson that goes to senior is a preview, not a test.
- Every outcome in the lesson's frontmatter has at least two questions, and they test it in different ways.
- Every item in the lesson's "Common mistakes and misconceptions" section is the target of at least one question, usually as a distractor.
- At least half the questions are at Bloom **apply** or higher: predicting, computing, choosing for a scenario, diagnosing. Recall-only banks feel easy and measure little.
- At least three item types are used.
- Twelve to eighteen questions for a three-layer lesson. Interview-pool questions are phrased the way an interviewer at that level would ask them, and kept out of normal practice so they can serve as a final check.
- Every question can be answered from this lesson plus its prerequisites. If it can't, either the question goes or the lesson needs a fix; say which.

What each level's questions look like:

| Level | Asks the learner to… | Example shape |
|-------|----------------------|---------------|
| **Junior** | use the concept correctly and name its parts | "Which command runs…", "What does this print…" |
| **Middle** | explain the mechanism and predict its effects | "When exactly is this class initialized?", "Which loader finds this class, and why?" |
| **Senior** | diagnose production behaviour, choose a setting or design, and defend the trade-off | a log line or metric plus "what happened and what would you change?", "which of these reduces startup time, and what does it cost?" |

Senior questions are not harder trivia (an obscure flag name, a constant's value). They give a realistic situation and test judgement: the cause, the right tool, the cost of a fix.

### 2. Write the items

Use the type guide in [references/question-types.md](references/question-types.md) and the item-writing rules in [references/item-writing.md](references/item-writing.md). The short version:

- **Stems** are complete questions that make sense before the options are read. Give the scenario or code in the stem, and ask one thing.
- **Distractors** are real misconceptions, never filler or jokes, and they are plausible to someone who has the misconception. All options have similar length and grammar. No "all of the above" or "none of the above".
- **Explanations:** every option gets a ✅ or ❌ line that says *why*, not only "correct" or "wrong". The learner who chose it should understand their mistake. Cite the facts with footnotes to the same sources the lesson uses (or new sources you actually opened), and define the footnotes at the end of the file.
- **Code:** in `output` questions, keep programs short (about 15 lines), deterministic and runnable as they are. Run them; never guess the output.

### 3. Assign metadata

Fill the `yaml` block of each question: `type`, `answer`, `points`, `level`, `bloom`, `difficulty`, `themes`, and `pool` when it is `interview`. Use `scoring: partial` for `multi` only when picking some right options is genuine partial understanding. Use `tolerance` for `numeric` and `checklist` for `open`, as described in content-format.

### 4. Validate

```bash
node .claude/skills/write-questions/scripts/check_questions.mjs db/<Track>/<module>/<topic>/questions.md
```

It uses the site's own parser and grader, so a file that passes renders and grades on the site exactly as checked. It checks the structure, answer keys against the ✅/❌ notes, metadata and footnotes, runs the code of every `output` question and compares it with the key, checks translations against the canonical file, and prints the points per type, level, Bloom level and theme together with blueprint warnings. Fix every error. Treat each warning as a question: is there a good reason for it?

If the bank links to other topics (in a stem or an explanation), run `python .claude/skills/write-lesson/scripts/pending_links.py` too, so links to unwritten topics are recorded in `docs/pending-links.md`.

### 5. Hand off

Leave `verification.status: draft`. Tell the user what you wrote, show the blueprint (outcome → questions, points by theme), and recommend running `/verify-content` on the topic: its blind solve is the best way to catch a wrong key or an ambiguous item before learners do.

## Translating a question bank

Translate `questions.md` into `questions.<lang>.md` with the same ids, the same option keys and order, the same ✅/❌ marks and checklist ids, and identical code (only comments may be translated). Leave out the `yaml` blocks: metadata comes from the canonical file. Keep distractors exactly as wrong as in the original: a translation that makes a distractor accidentally correct breaks the item. Run the validator on the canonical file; it checks every translation next to it.

## Bundled files

| File | Read it when |
|------|--------------|
| [references/question-types.md](references/question-types.md) | Choosing and writing each item type |
| [references/item-writing.md](references/item-writing.md) | Writing stems, distractors and explanations; final review |
| [scripts/check_questions.mjs](scripts/check_questions.mjs) | Validating a bank (run it, no need to read it) |
