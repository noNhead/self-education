# Checking understanding and retention on a static site

> **What this is:** the research behind the assessment design: question types, grading without a backend, spaced repetition, the mastery model, and the `questions.md` schema.
> **Date:** 2026-10-24. Library versions, download sizes and prices were checked on that date and will drift.
> **Conventions:** `[S12]` points to an entry in [§11 Sources](#11-sources). **(unverified)** marks a statement I could not confirm in a primary or high-quality source. **Measured** marks numbers I produced myself (downloads, code runs), with the method stated.
> **Status:** research input for Phase 1. Nothing here is content, so the [correctness policy](../correctness-policy.md) for `db/` does not apply to it directly. The sample questions in §4 and §8 were still checked to that standard: every code sample was executed and every key was checked against a tier-1 source.

## Contents

1. [TL;DR](#1-tldr)
2. [Evidence summary](#2-evidence-summary)
3. [Levels of understanding and the question-type catalogue](#3-levels-of-understanding-and-the-question-type-catalogue)
4. [Per-role-family guidance and sample questions](#4-per-role-family-guidance-and-sample-questions)
5. [Grading open-ended answers without a backend](#5-grading-open-ended-answers-without-a-backend)
6. [Retention: spaced repetition, stored state, sync](#6-retention-spaced-repetition-stored-state-sync)
7. [Mastery model and the learning flow for a topic](#7-mastery-model-and-the-learning-flow-for-a-topic)
8. [Proposed schema for `questions.md`](#8-proposed-schema-for-questionsmd)
9. [Prior art and the gap](#9-prior-art-and-the-gap)
10. [Open decisions for the project owner](#10-open-decisions-for-the-project-owner)
11. [Sources](#11-sources)

---

## 1. TL;DR

The recommended assessment system:

1. **Retrieval is the default action, not an add-on.** Every lesson ends in questions, and the learner commits to an answer (types it, selects it, orders it) *before* anything is revealed. Testing beats restudying on delayed tests, even though restudying feels more effective [S1][S2][S3]. Left alone, most students reread instead of testing themselves [S4].
2. **Prefer production over recognition wherever it can be graded in the browser.** Recall-type practice produces larger benefits than recognition-type practice [S3]. Use predict-the-output, find-the-bug (select lines), code cloze, numeric, ordering (Parsons) and query-result checks. Keep multiple choice, but only with distractors built from real misconceptions, and always with feedback, because unexplained lures can teach false facts [S21][S22].
3. **Separate knowing from guessing.** Add *two-tier* items (answer + reason) [S30] and optional *certainty-based marking* (CBM: +1/+2/+3 if right, 0/−2/−6 if wrong). The scheme rewards honest confidence, flags confident misconceptions, and improved score reliability in UCL exams [S23][S24]. Confidently held errors are the ones most likely to be corrected after feedback [S19].
4. **Grade open answers by self-assessment against an idea-unit checklist by default.** Checklist ("idea-unit") standards reduce overconfidence compared with a plain model answer [S25][S26]. Offer **bring-your-own-key LLM grading** only as an opt-in second opinion: the best model in one study came close to human agreement (κ 0.70 vs 0.75), a weaker one did not (κ 0.44) [S76]. **No in-browser LLM or embedding grading in v1.**
5. **Schedule reviews with FSRS via `ts-fsrs`** (MIT, no runtime dependencies). Pin the stable 5.x line, which implements FSRS-6. Keep the **append-only review log** as the source of truth, so card state can be recomputed when the algorithm changes [S88][S87].
6. **Interleave in reviews, mainly between confusable concepts.** Interleaving helps most when categories are similar and have to be told apart, and is ambiguous for expository text [S14]. Learners judge blocked practice as better even when it is worse [S12], so the site should not offer "blocked review" as a comfort option.
7. **"Mastered" means passing evidence gates**: correct at the Apply level or higher, again after a delay, in mixed review, with no unresolved confident errors, plus held-out interview items. A topic is never mastered just because the page was read. The roadmap's prerequisite graph decides what is unlocked and where to send a learner after a misconception-tagged error (§7).
8. **Topic flow:** pre-check → lesson → immediate check → spaced reviews → interleaved mixed review → interview simulation (§7.3).
9. **"Precompute, don't execute."** For predict-output and compile-error items the answer is fixed, so CI runs every such snippet on the pinned real toolchain and fails on any mismatch. This enforces the correctness policy's "code runs" rule for all six languages. In-browser runners are needed only for free coding and SQL exercises: Python (Pyodide), JS/TS and SQL (sql.js, PGlite, DuckDB-WASM) are feasible; Go, Rust and Java in the browser are immature, heavy or licence-constrained (§3.3).
10. **`questions.md` format:** one `##` section per question with a stable backticked ID. The stem and options are visible; the explanations and a YAML metadata block sit inside `<details>`, so GitHub readers can self-test without spoilers. Translations mirror the structure without the YAML. CI validates the canonical file and every translation against each other (§8). A prototype validator and a GitHub render of the full example both passed.
11. **Privacy by construction.** Progress lives in IndexedDB (ask for persistent storage), can be exported and imported as a JSON log, and can optionally sync to the learner's own encrypted GitHub Gist. There is no telemetry by default. Difficulty starts from author estimates and is later calibrated from community statistics that learners choose to submit (§3.5, §6).

---

## 2. Evidence summary

### 2.1 What works, and what it implies

| Principle | What the evidence says | So the site should |
|---|---|---|
| **Testing effect / retrieval practice** | Students read prose, then either restudied it or took free-recall tests without feedback. After 5 minutes restudy won (Exp. 2: 83% recall for SSSS vs 71% for STTT). After 1 week testing won (STTT 61%, SSST 56%, SSSS 40%), yet the repeated-study group *predicted* better memory [S1]. A meta-analysis of testing vs restudy found g = 0.50 [S3]. Practice testing and distributed practice were the only techniques rated "high utility"; rereading, highlighting and summarization were rated low [S2]. Retrieval also beat elaborative concept mapping on inference questions [S5], and testing transferred to new inferential questions and to new knowledge domains [S6]. | Put questions after every lesson and in daily reviews, and present them as learning, not as an exam. |
| **Recall > recognition** | In Rowland's high-exposure subset (feedback given or > 75% initial success), initial cued recall (g ≈ 0.72) and free recall (g ≈ 0.8) produced larger effects than recognition (g ≈ 0.36). Rowland also reports that initial short-answer tests with feedback beat initial multiple-choice tests even on a final multiple-choice test (Kang et al., 2007, as reported in [S3]). | Default to production formats: typed tokens, numbers, orderings, line selection, written explanations. |
| **Feedback matters** | Testing effect with feedback g = 0.73, without g = 0.39; with no feedback and ≤ 50% initial success there was no reliable effect (g = 0.03) [S3]. Multiple-choice lures can implant false knowledge; immediate and delayed feedback both increased later correct recall and reduced lure intrusions [S21]. Feedback doubled retention of answers that were correct but given with low confidence [S20]. | Always show the explanation for *every* option, including after correct answers. Never leave a learner with an unexplained lure. |
| **Well-built MCQs can still trigger retrieval** | MCQs with plausible alternatives engaged productive retrieval and improved later recall of information about the *incorrect* alternatives, which cued recall did not [S22]. | Keep MCQ, but every distractor must be a plausible, tagged misconception. |
| **Spacing** | A synthesis of 839 assessments from 317 experiments: the best gap between study sessions grows as the retention interval grows [S7]. In a study with more than 1,350 people, the optimal gap was about 20–40% of a 1-week test delay but only about 5–10% of a 1-year delay [S8]. | Use an algorithmic scheduler (FSRS) instead of fixed "review after N days" rules. |
| **Interleaving** | Interleaved practice of volume formulas: 63% vs 20% correct on new problems a week later (Rohrer & Taylor 2007, as reported in [S9]; original [S13]). Interleaving helped learners tell painters' styles apart, yet most participants believed blocking had worked better, even after their own results showed the opposite [S12]. Meta-analysis: overall g = 0.42; paintings 0.67; maths 0.34; expository texts ambiguous (not significant); word lists favoured *blocking* (g = −0.39). Effects were stronger when categories were more similar to each other [S14]. | Interleave review sessions across topics, prioritising *confusable* pairs (PUT vs PATCH, EP vs BVA, LEFT vs INNER join). Do not interleave inside the first exposure to a new concept. |
| **Generation and errorful retrieval** | Generating an answer beats reading it: d ≈ 0.40 across 86 studies [S15][S16]. Even *unsuccessful* retrieval attempts before seeing the answer enhanced later learning [S18]. | A pre-check before the lesson is useful even when the learner fails it. Always ask before telling. |
| **Self-explanation / elaboration** | Rated "moderate utility" [S2]. A meta-analysis of self-explanation prompts found g = .55 (69 effect sizes from 64 reports) [S17]. | Include "explain why" items: two-tier reasons and "explain to an interviewer" prompts. |
| **Desirable difficulties** | Conditions that slow apparent progress (spacing, interleaving, varied conditions, tests instead of re-presentation) often improve long-term retention and transfer. The same difficulties become *undesirable* when the learner lacks the background knowledge to respond to them [S9]. | Difficulty must sit on top of the prerequisites: the roadmap gates new topics until the prerequisites are practised. |
| **Illusions of competence / fluency** | Rereading creates familiarity that is mistaken for understanding; current performance is a poor index of long-term learning [S9][S10]. Judgments of learning are inflated because the answer is present during study and absent at test ("foresight bias"); test experience and delayed judgments reduce the bias [S11]. | Never show the answer next to the question. Ask for confidence *before* feedback, and show calibration over time. |
| **Metacognition and calibration** | Errors made with high confidence were the most likely to be corrected on a retest ("hypercorrection") [S19]. Under CBM, optimal behaviour is C=3 when P(correct) > 80%, C=1 when < 67%, and C=2 in between; answering at C=1 always beats omitting [S23][S24]. In UCL exams, 41% of answers were given at C=3 with 95% correct, 19% at C=2 with 79% correct, and 40% at C=1 with 62% correct. Correlations between odd- and even-numbered questions were significantly higher for CBM scores than for conventional scores (P < 0.01). In their data, CBM matched the reliability of conventional marking with 2.0× fewer questions for the bottom third of students and 2.2× fewer for the top third [S23]. | Offer CBM as an optional mode. Report "confident errors" explicitly; they are the most valuable thing to review. |
| **Self-assessment needs a standard** | Comparing one's own answer with a standard improves calibration. Idea-unit standards (a checklist of the elements a correct answer contains) reduced overconfidence more than full-definition standards (bias 0.06 vs 0.14), and low performers overestimated themselves the most [S25] (building on [S26]). | Self-graded items show a checklist of idea units, not only a model paragraph. |
| **Difficulty "sweet spot"** | For stochastic-gradient learners on binary classification, learning was fastest at about 15.87% training error (≈ 85% accuracy) [S27]. This is a modelling result, not a human-learning trial. | Treat ~80–85% expected success in practice sessions as a tunable heuristic, not a law. |

### 2.2 What this means for "understand and remember, not just recognize"

A static site cannot watch a learner think, but it can control **what evidence counts**:

- **Recognition is weak evidence; production is stronger evidence.** Bloom's revised taxonomy itself splits *Remember* into *Recognizing* and *Recalling* [S28]. Recognizing a correct option is the lowest rung.
- **Immediate success is weak evidence; delayed success is stronger** [S1][S8].
- **Success on a practised item is weak evidence; success on a new item about the same idea is stronger** (transfer [S6]). Hence held-out "interview pool" items (§7).
- **A correct answer with a wrong reason is not understanding.** Two-tier items make this visible [S30].
- **Confidence is evidence too.** "Correct but unsure" and "wrong but sure" call for different actions [S19][S20][S23].

---

## 3. Levels of understanding and the question-type catalogue

### 3.1 Taxonomies used for tagging

- **Bloom's revised taxonomy** [S28]. Cognitive processes: *Remember* (recognizing, recalling), *Understand* (interpreting, exemplifying, classifying, summarizing, inferring, comparing, explaining), *Apply* (executing, implementing), *Analyze* (differentiating, organizing, attributing), *Evaluate* (checking, critiquing), *Create* (generating, planning, producing). Knowledge types: *factual, conceptual, procedural, metacognitive*. Every question gets a `bloom` tag and, optionally, a `knowledge` tag.
- **SOLO** [S29]: prestructural → unistructural (one relevant point) → multistructural (several unconnected points) → relational (points integrated into a coherent whole) → extended abstract (generalised to new situations). SOLO fits **open answers** better than MCQs: a checklist captures *which* points were made, and a "relational" criterion captures whether they were connected (for example, cause → effect → fix).
- **Two-tier diagnostic items** [S30]: tier 1 asks for the answer, tier 2 for the reason; distractor reasons encode known misconceptions. The format comes from Treagust's science-education work (bibliographic details verified; full text not accessed).

### 3.2 Catalogue

"Client-side" means: graded deterministically in the browser from data shipped with the site.

| # | Type (`type`) | What it measures | Bloom / SOLO | Auto-gradable client-side? | Implementation notes |
|---|---|---|---|---|---|
| 1 | Single choice with diagnostic distractors (`single`) | Choosing the correct concept, rule or behaviour among plausible misconceptions | Remember (recognizing) up to Analyze, depending on the stem | ✅ | 3–4 options; each distractor tagged with a misconception ID; explanation per option; shuffle unless order is logical [S31]. |
| 2 | Multiple response, "select all" (`multi`) | Knowing the boundaries of a concept | Understand (classifying) | ✅ | All-or-nothing scoring by default; partial credit optional. Say "Select all that apply" in the stem. |
| 3 | Two-tier: answer + reason (`two-tier`) | Whether the answer comes from correct reasoning | Understand (explaining), Analyze | ✅ | "Right answer, wrong reason" counts as incorrect for scheduling and raises a misconception flag [S30]. |
| 4 | Predict the output / result | Mental execution of code, queries, commands | Understand (inferring), Apply (executing) | ✅ (as `single`, `numeric` or `cloze`) | Expected output is **precomputed in CI** (`check.stdout`); no runtime in the browser. Avoid non-deterministic output. |
| 5 | Find the bug: select lines (`lines`) | Locating a defect or a vulnerability | Analyze (differentiating), Evaluate (checking) | ✅ | 1-based line numbers of the first code block in the stem. The stem must state the *intent*, otherwise several lines may be defensible (see the `falsy-check` item in §8). |
| 6 | Compile or not / which lines error | Type systems, borrow checking, syntax rules | Analyze | ✅ | Diagnostics precomputed with the pinned compiler (TS, Rust, Java, Go). |
| 7 | Ordering / Parsons (`order`) | Procedures and code structure | Apply, Analyze (organizing) | ✅ | Code lines go in a `text` fence with indentation included; natural-language steps go in a list. The key must be the *only* valid order; check this when writing. |
| 8 | Cloze (`cloze`) | Recalling exact tokens: keywords, flags, identifiers, numbers | Remember (recalling), Apply | ✅ **only for language-neutral answers** | Blanks are `⟦1⟧`, `⟦2⟧` (not valid syntax in any track language). Natural-language blanks are excluded: their accepted answers would differ per translation. |
| 9 | Numeric (`numeric`) | Calculations: complexity counts, capacities, statistics, schedule maths | Apply | ✅ | `tolerance` or `range`. Accept the locale's decimal separator (`Intl.NumberFormat('ru')` formats 0.5 as `0,5`; measured in Node 22). |
| 10 | Matching / classification (`match`) | Mapping cases to categories (threat → STRIDE class, situation → test technique) | Understand (classifying) | ✅ | Add at least one extra right-hand option, so the last pair cannot be found by elimination (design choice). |
| 11 | Scenario / situational judgement | Applying rules or judgement in a realistic situation | Apply, Evaluate | ✅ (as `single`, `multi` or `order`) | The main format for PM/PO/BA. Situational judgement tests show useful validity for job performance (ρ = .34) [S38]. Keys must rest on a cited standard, never on opinion. |
| 12 | Query with result check (extension `query`) | Writing SQL | Apply, Create | ✅ with sql.js / PGlite / DuckDB-WASM | Run the learner's query and the reference query on the same seeded database, then compare row multisets (ordered only if the task requires `ORDER BY`). |
| 13 | Code with hidden tests (extension `code`) | Writing small functions | Apply, Create | ✅ for Python, JS, TS; ⚠️ Go, Rust, Java (§3.3) | Tests run in a Worker with a timeout. There are no stakes, so tests visible in the bundle are acceptable. |
| 14 | Confidence rating (CBM) | Calibration, guessing vs knowing | Metacognitive | ✅ | A modifier on types 1–13, not a separate type [S23][S24]. |
| 15 | Flashcard (`open` with a short answer) | Free recall of a definition or fact | Remember (recalling) | ⚠️ self-graded | The learner types first, then compares. Reserve for core facts worth automaticity, never trivia. |
| 16 | Explain-to-an-interviewer (`open`) | Connected understanding, verbal explanation | Understand (explaining) → SOLO relational | ❌ (self-graded checklist; optional LLM) | Model answer plus idea-unit checklist [S25]. |
| 17 | Design task (`open`): API, schema, test plan, threat model, process | Integration and trade-offs | Evaluate, Create; SOLO relational / extended abstract | ❌ | Rubric of required considerations plus a model solution; self-graded; optional LLM second opinion. |
| 18 | Diagram reading | Understanding models (sequence, state, BPMN-like flows) | Understand (interpreting) | ✅ (as choice or ordering) | Mermaid diagram in the stem; questions about it. *Drawing* a diagram is not auto-gradable. |

### 3.3 In-browser code execution: feasibility per language

Sizes are **measured** on 2026-10-24 by downloading from jsDelivr with `Accept-Encoding: br, gzip` (compressed = bytes on the wire, raw = file size) [S75].

| Language | Option | Licence / status | Size (measured) | Assessment |
|---|---|---|---|---|
| **Python** | Pyodide 314.0.7 (2026-09-14). The 314.x line upgraded to CPython 3.14 [S63] | MPL-2.0, active | `pyodide.asm.wasm` 9.6 MB raw / ~3.4 MB compressed; `python_stdlib.zip` ~2.5 MB | ✅ **Feasible.** Run it in a Web Worker and load it lazily on the first code exercise. Interrupting a runaway loop needs a `SharedArrayBuffer` and therefore cross-origin isolation headers [S64]; GitHub Pages cannot set headers, but `coi-serviceworker` can add them at the cost of an extra first-load reload [S65]. Simpler alternative: `worker.terminate()` on timeout, then reload Pyodide. |
| **JavaScript** | The browser's own engine, in a sandboxed `<iframe sandbox="allow-scripts">` or a Worker | — | 0 | ✅ **Feasible.** Without `allow-same-origin` the frame gets an origin that always fails the same-origin policy; combining `allow-scripts` with `allow-same-origin` on a same-origin frame defeats the sandbox [S66]. Browser JS is not Node: questions about `fs`, `process` or Node's event-loop phases must be precomputed. |
| **TypeScript** | TS 6.0.3 compiler as JavaScript (`lib/typescript.js`) | Apache-2.0 | 9.1 MB raw / ~1.5 MB compressed | ✅ **Feasible for type checking in the browser** with the 6.0 compiler. TypeScript 7.0 (released 2026-07-08) is a native Go port and ships *without* a programmatic API, which is expected in 7.1 [S67]. I found no confirmed official WASM build of 7.x (unverified). For "which line errors" items, precompute diagnostics in CI with the TS version in `applies_to`. |
| **Go** | Yaegi (Go interpreter) compiled to WASM, as used by LiveCodes (Yaegi v0.16.1 running go1.25.0) [S68]; also TinyGo and GopherJS | Yaegi Apache-2.0 | not measured | ⚠️ **Sandbox only.** Yaegi is an interpreter. Its README lists limitations, including that `reflect` and `%T` output may differ from compiled mode [S68], so it must not be used to *verify* expected outputs. Precompute with the real `go` toolchain. |
| **Rust** | `rubrc`: a WASM-hosted `rustc`/Cargo in a browser worker | Pre-release ("not yet ready for general production use"); needs COOP/COEP; no external crates or proc macros [S69] | not measured | ❌ **Not for v1.** The official Rust Playground compiles on a server in Docker containers [S69], so it is not client-side. Precompute in CI; optionally offer an "open in Playground" link (a third-party service: tell the learner that their code leaves the site). |
| **Java** | CheerpJ 4.3 (2026-04-21): WASM JVM supporting Java 8, 11 and 17 [S70]; JavaFiddle runs `javac` in the browser on CheerpJ [S70]. TeaVM compiles bytecode ahead of time (no in-browser `javac`) [S71]. Doppio's repository was last pushed in December 2022 [S71]. | CheerpJ: Community License, free for personal projects, FOSS and technical evaluation; commercial licence otherwise [S70] | not measured | ⚠️ **Possible but licence-dependent and heavy.** Precompute in CI. Revisit CheerpJ only if a free-to-use Java sandbox becomes a requirement and the licence fits the project. |
| **SQL** | sql.js 1.15.1 (SQLite) [S72]; PGlite 0.5.11 (PostgreSQL in WASM) [S73]; DuckDB-WASM [S74] | MIT; Apache-2.0; MIT | sql.js `sql-wasm.wasm` 685 KB raw / ~290 KB compressed. PGlite `pglite.wasm` + `pglite.data` ~16.4 MB raw / ~4.7 MB compressed. DuckDB-WASM 1.32.0 `duckdb-eh.wasm` 34 MB raw / ~5.2 MB compressed | ✅ **Feasible.** Pick the engine whose **dialect matches the lesson's `applies_to`**: SQLite semantics differ from PostgreSQL. PGlite suits a PostgreSQL-flavoured DA track; sql.js is the lightest. DuckDB-WASM: GitHub has a v1.33.0 release, but npm `latest` points to a dev build and the newest non-dev npm version is 1.32.0. Check before pinning. |

**Key design point: precompute, don't execute.** Most interview-style code questions (predict the output, which line fails, what happens) have a fixed answer. Store the expected output in the question's metadata (`check.stdout`) and have CI run the snippet on the pinned toolchain (Docker images per language). This (a) enforces correctness for all six languages, including Go, Rust and Java, (b) needs zero runtime in the browser, and (c) is exactly what the `verify-content` skill already does with lesson code. A prototype run of this check on the §8 example passed with Python 3.13.7 (**measured**).

### 3.4 Writing items that are not too easy

**Evidence-based guidelines.** Haladyna, Downing and Rodriguez distilled 31 item-writing guidelines from 27 textbooks and 27 studies and reviews [S31]. The ones that matter most for "too easy" and "cueing" problems:

- Base each item on important content and avoid trivia (#2). Use novel material to test higher-level learning (#3). Keep items independent (#4). Avoid trick items (#7).
- Put the central idea in the stem (#15). Word stems positively; if a negative is unavoidable, emphasise it (#17).
- "Develop as many effective choices as you can, but research suggests three is adequate" (#18) [S31][S32]. Exactly one right answer (#19). Vary its position (#20): the site shuffles. Order options logically or numerically when relevant (#21): set `shuffle: false`.
- Keep options homogeneous and of similar length (#23, #24). Avoid "all of the above" (#26) and use "none of the above" carefully (#25).
- Avoid cues (#28): specific determiners (*always, never*), clang associations (option words repeated from the stem), grammatical mismatch, a conspicuous correct option, option pairs that give the answer away, absurd options. Make all distractors plausible (#29) and build them from typical errors (#30).

**Distractors that actually work.** In 514 teacher-written four-option items, only 52.2% of distractors were functioning (a non-functioning option was one chosen by fewer than 5% of examinees or with positive option discrimination). Items averaged 1.54 functioning distractors, and items with more functioning distractors were harder and discriminated better [S33]. Hence: **three strong options beat four weak ones**, and each distractor carries a misconception ID that names the error it diagnoses.

**Project-specific rules** (design proposals):

1. **Cover-the-options test.** A competent person should be able to answer the stem without seeing the options (guideline #15). Such an item can also be reused as a recall prompt.
2. **No implementation-defined or version-dependent keys** unless the item is *about* that dependence. Example of a trap: "`Integer c = 1000, d = 1000; c == d` prints `false`". It does on default HotSpot, but the JLS only guarantees identical boxes for constant `int` values from −128 to 127 and "disallows any assumptions" for other values [S62]. With `-XX:AutoBoxCacheMax=2000` the same program printed `true` (**measured**, OpenJDK 17.0.11). The §4.1 Java sample turns this trap into a legitimate question.
3. **No non-deterministic output** (hash-dependent ordering, timings, addresses), and scope every item to the lesson's `applies_to`.
4. **At least half of each topic's items at Apply or above**, and at least one two-tier or open item per topic.
5. **Blind-solve before publishing.** The `verify-content` skill already solves items with the keys hidden. The schema in §8 makes stripping keys trivial: remove everything inside `<details>`.

### 3.5 Estimating difficulty without a server

- **Before release:** author estimate `difficulty: 1–5` as a prior, plus the structural signals that are known up front (Bloom level, number of reasoning steps, item type). The verifier's blind-solve notes ("defensible alternative", "answerable from cues") are the main quality gate.
- **Per learner (local):** the learner's own history drives adaptivity (FSRS difficulty and stability per item; §6). No population data is needed for that.
- **Population calibration (later, opt-in):** classical item analysis (proportion correct, option selection rates, functioning distractors [S33]) needs population data. Options:
  1. **No telemetry** (default). Item quality relies on authoring rules and verification.
  2. **Voluntary statistics submission:** the site produces an anonymised file of *first-attempt* item outcomes and option choices (no free text, no timestamps finer than a day, no IDs except question IDs), and the learner chooses to submit it as a GitHub issue or PR. CI aggregates the files. This is transparent and needs no backend; the samples are self-selected and small.
  3. **An opt-in beacon to a third-party collector.** This is a backend in all but name and conflicts with the project's principles. Not recommended.

---

## 4. Per-role-family guidance and sample questions

What a given company asks varies. I found no neutral, empirical census of interview questions per role (unverified gap), and one study found that simply being watched cut performance in a whiteboard-style coding task by more than half [S39]. The guidance below therefore anchors on **normative bodies of knowledge** (tier-1 sources) and on **work-sample formats**: reading, debugging, deciding, reporting.

| Role family | What work and interviews require (anchor) | Auto-gradable formats | Self-graded / optional LLM |
|---|---|---|---|
| **Developers** (Go, Java, JS, Python, Rust, TS) | Reading code and predicting behaviour; language semantics (aliasing, mutability, async, types, ownership); spotting bugs; trade-offs; design | predict-output, `lines`, compile-or-not, Parsons, code cloze, code with tests (Py/JS/TS), SQL | explain-to-interviewer, API or system design checklists |
| **QA** | Test design techniques: equivalence partitioning, boundary value analysis, decision tables, state transitions; white-box coverage; experience-based testing (error guessing, exploratory, checklist-based) [S40]. Defect reports: ID, title, environment, steps, expected vs actual results, severity, priority, status, references [S40] | "which test value reveals this defect", numeric (how many test cases), `multi` (which partitions), ordering | write a defect report from a scenario, graded with a checklist built from the ISTQB field list [S40] |
| **BA / SA** | Requirements and their quality; modelling (BPMN, UML); integration and API semantics (methods, idempotency, status codes) [S43][S44]. BABOK defines six knowledge areas [S53] (paywalled; cite exact sections plus a free source, per the policy) | diagram reading (Mermaid sequence or state diagram), matching notation to meaning, `multi` (which requirements are ambiguous or untestable), HTTP-semantics scenarios | user story with acceptance criteria; integration design (checklist) |
| **PM / PO** | Applying the framework to situations: Scrum accountabilities, events and artifacts [S42]; prioritisation; stakeholder conflict; risk | situational judgement (`single`, ranked `order`), numeric (schedule or metric arithmetic) | stakeholder message, prioritisation rationale (checklist) |
| **DevOps** | Structured troubleshooting: problem report → triage → examine → diagnose → test and treat, "an application of the hypothetico-deductive method" [S45]; tool fluency (for example `kubectl`) [S46][S47] | "next diagnostic step", command cloze, reading command output, config find-the-bug, ordering the troubleshooting steps | incident or postmortem write-up (checklist) |
| **IS** | Recognising vulnerabilities in code; choosing controls from OWASP guidance [S48][S49]; threat modelling with STRIDE (spoofing, tampering, repudiation, information disclosure, denial of service, elevation of privilege) [S50] | `lines` (vulnerable line), `match` (threat → STRIDE category), `single` (control choice) | threat model of a small system, with a checklist per STRIDE category |
| **DA** | SQL semantics (joins, NULLs, aggregation) [S52]; interpreting statistics correctly [S51]; metric definitions | predict result rows, `query` with result check, numeric, interpretation MCQs with misconception distractors | written interpretation of an analysis (checklist) |

### Sample questions

Each sample shows the key, why it is right, and why every distractor is wrong. Code was **executed** with the stated version; claims cite tier-1 sources. In the site these would be shuffled and tagged; here they are shown plainly.

#### 4.1 Developers

**JavaScript: event-loop order** (*predict the output*; executed with Node.js 22.19.0)

```js
console.log("A");
setTimeout(() => console.log("B"), 0);
Promise.resolve().then(() => console.log("C"));
console.log("D");
```

Options: (a) `A B C D` · (b) `A D C B` · (c) `A D B C` · (d) `A C D B`. **Key: (b).**

- (b) ✅ Synchronous code runs first (A, D). Promise callbacks use the microtask queue, which is drained when the call stack is empty, before the next task. A `setTimeout` callback is a task, so it runs last [S58].
- (a) ❌ Assumes callbacks run inline, at the point where they are scheduled.
- (c) ❌ Assumes the timer's task runs before pending microtasks; microtasks run first [S58].
- (d) ❌ Assumes `.then` callbacks run synchronously; they run only after the current script finishes [S58].

**Go: slice aliasing** (*predict the output*; executed with go1.25.1)

```go
package main

import "fmt"

func main() {
	s := []int{1, 2, 3}
	t := s[:2]
	t = append(t, 99)
	fmt.Println(s)
}
```

Options: (a) `[1 2 3]` · (b) `[1 2 99]` · (c) `[1 2 3 99]` · (d) compile error. **Key: (b).**

- (b) ✅ `t` has length 2 and capacity 3. "If the capacity of s is not large enough … append allocates a new … array. Otherwise, append re-uses the underlying array" [S59], so `99` is written into the element that `s[2]` also refers to.
- (a) ❌ Assumes `append` always copies; it re-uses the array when capacity allows [S59].
- (c) ❌ Confuses `s` with `t`; `s` still has length 3.
- (d) ❌ The program is valid and compiles.

**Rust: borrow checking** (*what happens when you build it?*; checked with rustc 1.97.1)

```rust
fn main() {
    let mut v = vec![1, 2, 3];
    let first = &v[0];
    v.push(4);
    println!("{first}");
}
```

Options: (a) prints `1` · (b) prints `4` · (c) compile error E0502 · (d) panics at run time. **Key: (c).**

- (c) ✅ `first` is an immutable borrow that is still used after `v.push(4)`, which needs a mutable borrow. A push may reallocate and move the elements, which would leave `first` pointing to freed memory, so the borrow rules reject the program (error E0502) [S60].
- (a) ❌ The program never runs. It would print `1` if the `println!` were moved above the `push`.
- (b) ❌ `first` refers to index 0, not to the new element; in any case the program does not compile.
- (d) ❌ Index 0 is in bounds; the error happens at compile time, not at run time.

**TypeScript: excess property checks** (*which lines does `tsc` report?*; checked with tsc 5.3.3; re-check on the track's TS version)

```ts
interface Point { x: number; y: number }

const p = { x: 1, y: 2, z: 3 };
const q: Point = p;
const r: Point = { x: 1, y: 2, z: 3 };
```

Options: (a) line 4 only · (b) line 5 only · (c) lines 4 and 5 · (d) no errors. **Key: (b)** (tsc 5.3.3 reports TS2353 on line 5).

- (b) ✅ Excess property checking applies when an object literal is created and assigned to an object type in one step [S61]. On line 4, `p` is not a fresh literal, and structural typing only requires `x` and `y`.
- (a) ❌ Line 4 is accepted: `p` has at least the properties `Point` requires.
- (c) ❌ Only the fresh object literal on line 5 is checked for excess properties [S61].
- (d) ❌ Line 5 is an error.

**Java: what the specification guarantees** (*two-tier style*; behaviour measured with OpenJDK 17.0.11)

```java
Integer a = 127, b = 127;
Integer c = 1000, d = 1000;
System.out.println(a == b);
System.out.println(c == d);
```

"Which statement matches the Java Language Specification?" (a) It guarantees `true` then `false` · (b) It guarantees the first `true`; the second result is not guaranteed · (c) It guarantees `true` twice · (d) It guarantees neither. **Key: (b).**

- (b) ✅ Boxing a constant `int` from −128 to 127 always yields identical references; for other values "the rule disallows any assumptions about the identity of the boxed values" [S62]. Default HotSpot printed `true` / `false`, and `-XX:AutoBoxCacheMax=2000` printed `true` / `true` (**measured**).
- (a) ❌ The common belief, but `false` is an implementation default, not a guarantee [S62].
- (c) ❌ Nothing guarantees identity for 1000 [S62].
- (d) ❌ The first comparison *is* guaranteed [S62].
- The interview point: compare boxed values with `equals`, not `==`.

(The Python sample is the `mutable-default` item in the §8 example.)

#### 4.2 QA

**Boundary value analysis** (*which test reveals the defect?*)

> The requirement: an integer age from 18 to 65 inclusive is accepted. The implementation is `if (age >= 18 && age < 65) accept();`. 2-value boundary value analysis gives the test values 17, 18, 65 and 66. Which of them reveals the defect?

Options: (a) 17 · (b) 18 · (c) 65 · (d) 66. **Key: (c).**

- Background: in 2-value BVA, each boundary value and its closest neighbour in the adjacent partition are coverage items, and the boundary values are the minimum and maximum of each ordered partition [S40][S41]. The partitions are ≤ 17, 18–65 and ≥ 66, so the values are {17, 18, 65, 66}.
- (c) ✅ 65 should be accepted, but `age < 65` rejects it.
- (a) ❌ 17: expected reject, actual reject.
- (b) ❌ 18: expected accept, actual accept.
- (d) ❌ 66: expected reject, actual reject.

A second QA item type: **write the defect report** for a described failure, self-graded against a checklist built from the ISTQB contents of a defect report (reproducible steps, expected vs actual results, environment, severity, priority, …) [S40].

#### 4.3 BA / SA

**Retrying requests safely** (*scenario*)

> A mobile client's request times out before any response arrives. According to RFC 9110, which request may the client retry *automatically*, without extra knowledge of the server's implementation?

Options: (a) `POST /orders` that creates an order · (b) `PUT /orders/42` with the complete new representation · (c) `PATCH /orders/42` that increments a quantity · (d) none; HTTP never allows automatic retries. **Key: (b).**

- (b) ✅ "PUT, DELETE, and safe request methods are idempotent", and idempotent requests "can be repeated automatically if a communication failure occurs before the client is able to read the server's response" [S43].
- (a) ❌ POST is not among the idempotent methods; "a client SHOULD NOT automatically retry a request with a non-idempotent method unless it has some means to know that the request semantics are actually idempotent" [S43].
- (c) ❌ "PATCH is neither safe nor idempotent" [S44], and an increment is a non-idempotent operation.
- (d) ❌ RFC 9110 explicitly allows automatic retries of idempotent requests [S43].

#### 4.4 PM / PO

**Mid-Sprint scope request** (*situational judgement*, Scrum Guide 2020)

> Mid-Sprint, a senior stakeholder asks a Developer to add a new feature to the current Sprint. Adding it would make the Sprint Goal unachievable. What does the Scrum Guide prescribe?

Options: (a) The Developer adds it to the Sprint Backlog, because stakeholder requests take priority · (b) The Scrum Master decides whether the feature replaces planned Sprint work · (c) The request goes to the Product Owner, who orders the Product Backlog; no change is made that would endanger the Sprint Goal · (d) The Sprint is automatically cancelled and re-planned with the feature. **Key: (c).**

- (c) ✅ During the Sprint "no changes are made that would endanger the Sprint Goal". The Product Owner is accountable for Product Backlog management, including "ordering Product Backlog items", and "those wanting to change the Product Backlog can do so by trying to convince the Product Owner" [S42].
- (a) ❌ Violates the rule above [S42].
- (b) ❌ The Scrum Master is accountable for the Scrum Team's effectiveness and for establishing Scrum, not for Product Backlog decisions [S42].
- (d) ❌ A Sprint "could be cancelled if the Sprint Goal becomes obsolete", and "only the Product Owner has the authority to cancel the Sprint". Cancellation is neither automatic nor triggered by a new request [S42].

#### 4.5 DevOps

**Reading a crashed container's logs** (*command choice*)

> A pod is in `CrashLoopBackOff`. `kubectl logs mypod` shows almost nothing, because the container has just restarted. Which command prints the log output of the *previous* container instance, the one that crashed?

Options: (a) `kubectl logs mypod` · (b) `kubectl logs mypod --previous` · (c) `kubectl describe pod mypod` · (d) `kubectl get events`. **Key: (b).**

- (b) ✅ `-p, --previous`: "print the logs for the previous instance of the container in a pod if it exists" [S46]; the debugging guide uses it to read a crashed container's log [S47].
- (a) ❌ Shows the current instance.
- (c) ❌ Shows container state, restart count and recent events [S47], not the application's log output. It is a useful *next* step, but it does not answer this question.
- (d) ❌ Lists events, not the container's output.

#### 4.6 IS

**Password storage** (*control choice*)

> Which option should a new web application use to store user passwords?

Options: (a) SHA-256 with a unique salt per user · (b) AES-256 encryption with the key stored on the application server · (c) Argon2id with OWASP's recommended minimum parameters · (d) MD5 with a global pepper. **Key: (c).**

- (c) ✅ OWASP lists Argon2id as the preferred algorithm (minimum 19 MiB memory, 2 iterations, parallelism 1) [S48].
- (a) ❌ SHA-256 is unsuitable because it is fast, which lets attackers make large numbers of guesses quickly; password hashing must be deliberately slow [S48]. A salt does not make the hash any slower.
- (b) ❌ Encryption is reversible by anyone who has the key; passwords should be hashed, not encrypted [S48].
- (d) ❌ MD5 was designed to be fast, the opposite of what password hashing needs [S48].

A second IS item type: select the line that concatenates user input into SQL. OWASP's primary defence is prepared statements with parameterized queries; escaping is "strongly discouraged" and "validation of a value does not make it safe to concatenate into SQL" [S49].

#### 4.7 DA

**LEFT JOIN with a WHERE filter** (*predict the result*; executed with SQLite 3.50.4 via Python 3.13.7)

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, status TEXT);
INSERT INTO customers VALUES (1, 'Ann'), (2, 'Bob'), (3, 'Cid');
INSERT INTO orders VALUES (10, 1, 'paid'), (11, 1, 'cancelled'), (12, 2, 'cancelled');

SELECT c.name, o.id
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'paid'
ORDER BY c.name;
```

Options: (a) Ann, Bob and Cid · (b) Ann only, once · (c) Ann and Bob · (d) Ann twice. **Key: (b)** (result: `Ann | 10`).

- (b) ✅ "A restriction placed in the ON clause is processed before the join, while a restriction placed in the WHERE clause is processed after the join … it matters a lot with outer joins" [S52]. The WHERE removes Ann's cancelled order, Bob's cancelled order, and Cid's row with `NULL` columns. Moving the condition into `ON` keeps all three customers (measured: `Ann 10`, `Bob NULL`, `Cid NULL`).
- (a) ❌ Would be the result with the condition in `ON`, not in `WHERE` [S52].
- (c) ❌ Bob's only order is cancelled, so his row fails the filter.
- (d) ❌ Ann's second row (the cancelled order) fails the filter.

**Interpreting a p-value** (*interpretation with misconception distractors*)

> An A/B test reports p = 0.03 for the difference in conversion rate between variants A and B. Which statement is correct?

Options: (a) There is a 3% probability that the null hypothesis is true · (b) There is a 97% probability that B is better than A · (c) The p-value alone does not tell you how large or how important the difference is · (d) The result shows the effect is large enough to ship. **Key: (c).**

- (c) ✅ "A p-value, or statistical significance, does not measure the size of an effect or the importance of a result" [S51].
- (a) ❌ "P-values do not measure the probability that the studied hypothesis is true" [S51].
- (b) ❌ The same misconception, stated as the probability of the alternative [S51].
- (d) ❌ Size is not measured by p (principle 5), and decisions "should not be based only on whether a p-value passes a specific threshold" (principle 3) [S51].

---

## 5. Grading open-ended answers without a backend

### 5.1 Options compared

| Option | Quality | Cost / size | Privacy | Works offline | Verdict |
|---|---|---|---|---|---|
| **Self-grading against a model answer and an idea-unit checklist** | Calibration improves with standards; idea-unit standards reduce overconfidence more than full-definition standards, and low performers overestimate most [S25][S26]. Without standards, students' self-estimates do not improve [S25]. | Free | Nothing leaves the device | ✅ | **Default.** |
| **BYOK LLM grading from the browser** (learner's own key) | Depends heavily on the model: on K-12 short answers, GPT-4 few-shot reached κ = 0.70 against expert human agreement of κ = 0.75, while GPT-3.5 reached κ = 0.44–0.45 [S76]. | Example arithmetic with Claude Haiku 5.5 list prices ($0.10 per million input tokens and $0.50 per million output tokens for prompts up to 100K tokens [S80]): a 1,500-token prompt plus a 300-token reply costs about $0.0003, before any reasoning tokens the provider bills as output. | The answer and question go to the provider the learner chose | ❌ | **Opt-in second opinion.** The learner's own checklist decision stays authoritative. |
| **In-browser LLM** (WebLLM on WebGPU) | I found no evaluation of 1–8B-parameter models for short-answer grading in this domain (unverified). Given the GPT-3.5 vs GPT-4 gap above, expect lower reliability than hosted frontier models. | VRAM listed in WebLLM's config: Llama-3.2-1B q4f16 ~0.9 GB, Qwen3-4B q4f16 ~3.4 GB, Llama-3.1-8B q4f16 ~5.0 GB [S81]. Needs WebGPU: Chrome/Edge 113+ (Windows, macOS, ChromeOS), Firefox 141+ on Windows (macOS ARM from 145), Safari 26 [S82]. | Fully local | ✅ after download | **Experimental, behind a flag.** Not in v1. |
| **Embedding similarity** (transformers.js) | Measures topical similarity, not correctness. An analysis of current universal text-embedding models found "a significant lack of negation awareness in these models, often interpreting negated text pairs as semantically similar" [S84], so "X is evaluated once" and "X is not evaluated once" can score as near-identical. | all-MiniLM-L6-v2 quantized ONNX ~23 MB; multilingual-e5-small quantized ~118 MB (Hugging Face file listings) [S83] | Local | ✅ | **No.** At most a hint ("your answer may not mention …"), and even that is risky. |
| **Keyword / regex matching** | Brittle with synonyms, other languages and negation | Free | Local | ✅ | Only for **language-neutral tokens** (identifiers, flags, numbers), i.e. the `cloze` type. |

### 5.2 Recommendation

1. **Self-grading is the default for `open` items.** The learner must type an answer first (generation [S16], and avoiding the "answer present at study" bias [S11]). Then the model answer and checklist appear, the learner ticks the idea units they covered, and the item is graded: all required units → *Good*; any required unit missing → *Again* (mapping in §6.3). Self-graded results are marked as such and weigh less in the mastery gates (§7).
2. **BYOK LLM** as an opt-in "second opinion":
   - **Browser access is technically possible.** Anthropic's official TypeScript SDK sends the header `anthropic-dangerous-direct-browser-access: true` when `dangerouslyAllowBrowser` is enabled [S77]. OpenAI's SDK has the same `dangerouslyAllowBrowser` switch [S78]. OpenRouter offers an OAuth PKCE flow that issues a key tied to the user's own account and credits, entirely from client-side JavaScript [S79].
   - **Key safety:** keep the key in memory or `sessionStorage` by default, and in IndexedDB only on an explicit "remember on this device". Never include it in exports or sync. Use a strict Content Security Policy with no third-party scripts, because any script running on the origin can read the key. Recommend keys with spending limits where the provider supports them (unverified per provider).
   - **Prompt design:** send the question, the model answer, the checklist and the learner's answer. Ask for structured JSON with one verdict per idea unit and a short quote from the learner's answer as evidence, and use few-shot examples (the best configuration in [S76] was few-shot). Show the verdicts next to the learner's own ticks; disagreements are a learning moment, not an override.
   - **Disclosure:** tell the learner exactly what is sent and to whom.
3. **Revisit in-browser models** once a pilot measures their agreement with human checklist grading on the project's own items.

---

## 6. Retention: spaced repetition, stored state, sync

### 6.1 Algorithm

- **SM-2** (Woźniak 1990): grades 0–5, first intervals of 1 and 6 days, then interval × E-Factor; EF starts at 2.5, with a minimum of 1.3; a grade below 3 restarts the intervals [S85]. Simple, but with fixed constants for everyone.
- **FSRS** (Free Spaced Repetition Scheduler) models memory with difficulty, stability and retrievability, and schedules each card for a target recall probability ("desired retention", 90% by default in Anki [S86]). Anki has supported FSRS since 23.10 [S86]. The open SRS benchmark evaluates predictive accuracy on about 727 million reviews from about 10,000 Anki users. Its current table includes FSRS-6 and FSRS-7 variants (FSRS-7 is the newest version and supports fractional intervals), but not SM-2, so I cannot cite a current head-to-head figure against SM-2 [S87]. RemNote states that FSRS gives "20–30% fewer reviews for the same retention" (vendor claim) [S103].
- **Recommendation: FSRS**, with desired retention 0.9 as the default and a user setting.

### 6.2 Library

**`ts-fsrs`** (open-spaced-repetition/ts-fsrs) [S88]:

- MIT licence; actively maintained (repository pushed 2026-10-24).
- **Stable 5.4.2** (npm `latest`, 2026-09-01): FSRS-6, API `fsrs()`, `createEmptyCard()`, `repeat()` (preview of all four ratings), `next()`, plus `rollback`, `forget` and `reschedule` helpers. No runtime dependencies; the ESM build is ~61 KB; a UMD build is included (npm metadata and jsDelivr file list, **measured**).
- **6.0.0-beta.15** (npm `beta`, 2026-10-19): defaults to FSRS-7, with a new `DefaultScheduler()` API. FSRS-7 needs extra memory state (`stabilityFast`).
- **Decision:** pin 5.x now and store the algorithm name and version with every card. Because the review log is kept (below), cards can be **re-derived** under FSRS-7 later instead of being migrated in place.
- The optional optimizer (`@open-spaced-repetition/binding`) trains personal parameters from review logs [S88]. Not needed for v1; default parameters are fine for new learners.

### 6.3 Ratings: mapping answers to FSRS grades (proposal)

| Outcome | FSRS rating |
|---|---|
| Auto-graded wrong; two-tier with the right answer but the wrong reason; self-graded with a required idea unit missing | **Again** |
| Correct with confidence C=1 (unsure), or self-graded "covered, but with effort" | **Hard**: Anki's guidance is "correct, but you had doubts about it or it took a long time to recall" [S108] |
| Correct with C=2 or C=3, or self-graded with all required units | **Good** |
| Only on an explicit "too easy" action by the learner | **Easy** |

### 6.4 What must be stored

IndexedDB object stores (proposal; all keyed by permanent IDs):

| Store | Contents | Notes |
|---|---|---|
| `reviews` (append-only) | `{id (random UUID), q: "python.functions.default-arguments/mutable-default", rev, ts, mode: precheck/practice/review/mixed/interview, outcome, choice, reason, confidence, rating, ms, lang}` | **Source of truth.** Free-text answers are stored only if the learner opts in. |
| `cards` | `{q, rev, algo: "ts-fsrs@5.4.2/FSRS-6", due, stability, difficulty, scheduled_days, learning_steps, reps, lapses, state, last_review}` | Derived from `reviews`, so it can be recomputed. Fields as in ts-fsrs 5.x `Card` [S88] (`elapsed_days` is deprecated there). |
| `topics` | `{topic, state, gates: {...}, updated}` | Derived cache for the roadmap view (§7). |
| `settings` | desired retention, daily limits, CBM on/off, UI and content language, LLM provider (never the key unless "remember" is chosen) | |
| `meta` | schema version, a random device ID, last export or sync time | |

When a question's **meaning or key changes** (an error fix), the author bumps `rev` in its metadata and the client resets that card. Published IDs never change, per the repo rules; retired questions keep their IDs.

### 6.5 Storage durability, export and sync

- **Browser storage can disappear.** By default it is "best-effort" and can be evicted under storage pressure (least recently used origins first); `navigator.storage.persist()` asks for persistent storage, which Firefox prompts for and Chromium and Safari grant or deny automatically [S89]. With tracking prevention enabled, **Safari deletes script-created data for an origin with no user interaction in the last seven days** of browser use [S89]. Export and sync are therefore needed in practice, not just nice to have.
- **Export/import:** one JSON file `{format: "it-self-tutoring-progress", version: 1, exported_at, device_id, reviews: [...], settings: {...}}`. **Merge = union of `reviews` by `id`, then replay to rebuild `cards` and `topics`.** The merge is deterministic and idempotent, so the order of imports and duplicate imports do not matter.
- **Optional GitHub Gist sync:**
  - GitHub's REST API supports CORS from any origin [S90], so the browser can call it directly.
  - Token: a fine-grained personal access token with the **Gists** user permission (write) covers creating and updating gists [S91]; the classic alternative is the `gist` OAuth scope.
  - **Secret gists are not private**: anyone with the URL can read them [S92]. **Encrypt the payload client-side** (Web Crypto AES-GCM, key derived from a passphrase with PBKDF2-HMAC-SHA256; 600,000 iterations is OWASP's figure for PBKDF2 password hashing [S48]).
  - Sync = download, merge (as above), upload. Concurrent devices converge because the merge is a union.
- **Privacy defaults:** no analytics, no third-party scripts, no accounts. LLM grading and Gist sync are explicit opt-ins with a clear statement of what leaves the device.
- **Hosting fits:** a published GitHub Pages site may be up to 1 GB, with a soft bandwidth limit of 100 GB per month [S93]. Large runtimes (Pyodide, PGlite) can come from a CDN or be lazy-loaded.

---

## 7. Mastery model and the learning flow for a topic

### 7.1 Options considered

- **Mastery learning** (Bloom): students must reach a criterion before moving on. Bloom's "2 sigma" paper discusses mastery learning as a way to approach one-to-one tutoring with group instruction [S34], and a meta-analysis of 108 controlled evaluations found positive effects of mastery programmes on examination performance [S35].
- **Bayesian Knowledge Tracing** (Corbett & Anderson 1995) models each skill as a hidden known/unknown state with four parameters: initial knowledge, learning rate, guess and slip [S36]. A mastery threshold of 0.95 is widely used; a correlational 2025 study found that students who reached ≥ 0.98 did better in the next lesson [S37]. **Problem for this project:** without population data there is nothing to fit the parameters to, so they would be guesses.
- **Transparent evidence gates on top of FSRS** (recommended for v1). Easy to explain to the learner, which supports metacognition, and every gate maps to a finding in §2.

### 7.2 Proposed gates (defaults to tune in a pilot)

| State | Gate (all conditions) | Why |
|---|---|---|
| **New** | No attempts | |
| **Learning** | At least one attempt | |
| **Practiced** | ≥ 3 distinct items correct, including ≥ 1 at Apply or higher | Production and higher-level evidence [S3][S28] |
| **Retained** | Practiced, plus ≥ 2 items answered correctly in reviews at least 1 day after first exposure, with the latest attempt on each correct | Delayed retrieval is the meaningful signal [S1][S8] |
| **Mastered** | Retained, plus ≥ 1 correct answer in a mixed (interleaved) session; **no unresolved confident errors** (a C=3 error with no later correct answer on the same item or misconception); and, if the topic has interview-pool items, ≥ 80% of them correct in interview mode | Discrimination under interleaving [S12][S14]; calibration [S19][S23]; transfer to new items [S6] |
| **Needs review** | Was Retained or Mastered, but the mean predicted retrievability of the topic's reviewed cards is below the desired retention, or cards are overdue | Forgetting is expected; scheduling replaces guilt |

Self-graded items count toward gates at reduced weight (proposal: they can satisfy at most one of the "≥ N items" conditions).

**Prerequisite graph:**

- A topic is **ready** when all its prerequisites are at least *Practiced*. "Recommended next" = ready topics in roadmap order.
- A topic can be *Mastered* only when its prerequisites are at least *Retained* (no castles on sand: desirable difficulties need background knowledge [S9]).
- **Diagnostic routing:** a misconception ID can be owned by a prerequisite topic. Errors tagged with it propose the specific lesson section in that prerequisite.

**Adaptive selection** (client-side priority queue):

1. Due cards (FSRS `due ≤ now`), lowest retrievability first, with a daily cap.
2. "Repair" items: a *different* item targeting a misconception the learner recently showed (varied practice [S9]).
3. New items in the current topic, ordered by Bloom level, aiming for roughly 80–85% expected success (heuristic [S27]). Always give feedback: without it, low initial success brings no benefit [S3].
4. In review sessions, mix at least 3 topics, and prefer confusable groups (`contrast` tag, §8) [S14].

### 7.3 Learning flow for one topic

```mermaid
flowchart LR
    P["Pre-check<br/>2-4 items, no stakes"] --> L["Lesson"]
    L --> I["Immediate check<br/>3-6 items, full feedback"]
    I --> S["Spaced reviews<br/>FSRS schedule"]
    S --> M["Mixed review<br/>interleaved across topics"]
    M --> V["Interview simulation<br/>held-out items, timed"]
    I -- "confident error" --> L
    V -- "debrief: weak spots" --> S
```

1. **Pre-check** (precheck pool). Failing it is fine, because unsuccessful retrieval attempts enhance later learning [S18]. All correct at C ≥ 2 → "tested out": the topic is marked Practiced and a delayed review is scheduled; it still needs the delayed and mixed gates to become Mastered.
2. **Lesson** (`README.md`).
3. **Immediate check:** 3–6 items in rising Bloom order, with feedback on every option, including after correct answers [S20][S21]. Wrong items reappear later in the same session, after other items.
4. **Spaced reviews:** FSRS-scheduled [S7][S8].
5. **Mixed review:** daily sessions interleaving due items across topics, weighted toward confusable groups [S14].
6. **Interview simulation** (§7.4).

### 7.4 Interview simulation mode

- **Input:** track, level (junior / middle / senior), duration (for example 30, 45 or 60 minutes).
- **Content:** mostly **held-out `pool: interview` items** the learner has not seen in practice, plus due items from Retained or Mastered topics. Interleaved across ≥ 3 topics; mostly Apply and higher; at least one open "explain to the interviewer" item, and for developers at least one code-reading item.
- **Conditions:** per-item time limits (`time_limit_s`), confidence required, **no feedback until the end**. Delayed feedback still works [S21] (Rowland even found larger effects for delayed feedback, from only six studies [S3]).
- **Debrief:** score, calibration chart (confidence vs accuracy), confident errors first, misconceptions with links to lesson sections, and the topics whose gates changed. Results enter the review log with `mode: interview`.
- **Honest limitation:** being observed alone can halve performance on interview-style coding tasks [S39], so a solo simulation measures knowledge under time pressure, not interview performance. An optional "answer aloud, then self-grade" step brings it a little closer (design idea, untested).

---

## 8. Proposed schema for `questions.md`

### 8.1 Design goals and the main trade-off

Requirements from [content-format.md](../content-format.md): stable IDs shared by all languages; language-independent data only in the canonical file; an explanation for every option; interview-level questions; verifiable like lessons.

Where to put the metadata (type, key, tags):

| Option | GitHub readability | Spoilers | Translation | LLM / parser | Verdict |
|---|---|---|---|---|---|
| All metadata in frontmatter (`questions:` map) | Poor: GitHub shows the frontmatter block at the top of the file (unverified) | All keys visible at the top | Clean: bodies are text only | Two places to edit per question | ✗ |
| HTML comments (`<!-- meta -->`) | Good | None | Clean | Invisible to human reviewers: hidden data is risky | ✗ |
| YAML block right under each heading | OK | Key visible before the options | Translators must skip it | Good | ✗ |
| Task-list keys (`- [x] B. …`), as in the current `verify-content` eval fixture `checks-question-bank-keys` | Good | **Key visible** before answering | Key data is duplicated into every translation | Easy, but type and tags still need a home | ✗ |
| **YAML block inside each question's `<details>`** | Good: stem and options visible, answer collapsed [S94] | None until the reader clicks | Translations simply omit it | Co-located, explicit, trivially strippable for blind solving | ✅ **Proposed** |

### 8.2 Format rules

**File level**

- Canonical: `questions.md` with frontmatter `topic` (the lesson's `id`), `lang: en`, `schema: 1`, `sources` (same shape as lesson sources), `verification` (same as lessons).
- Translation: `questions.<lang>.md` with `topic`, `lang`, `translation_of: questions.md`, `source_commit`, `verification`. **No YAML blocks in the body.**
- Footnote labels equal source IDs (`[^py-faq-defaults]`); definitions at the end of the file. A translation may point to an official localised edition, per the content format.

**Question level**

- A question starts with `## \`<local-id>\` <title>`: an ASCII kebab-case local ID in backticks (do not translate), then a translatable title. It ends at the next `##` heading.
- **Global question ID = `<topic id>/<local-id>`**, for example `python.functions.default-arguments/mutable-default`. Permanent once published. Retire a question with `status: retired`; never reuse its ID.
- **Stem:** Markdown before the options. Code blocks follow the content-format rules (language tag; `<!-- snippet -->` before non-runnable fragments such as cloze templates).
- **Options:** list items `- (a) …`. Two-tier items and matching items use a second list keyed `(1)`, `(2)`, … under a bold label (**Reason**, **Matches**). Parsons code lines go in a `text` fence as `(a) <line with indentation>`.
- **`<details>` with `<summary>Answer</summary>`** contains, in this order:
  1. Explanations: `- (a) ❌ …` / `- (b) ✅ …`, one per option, each citing a source for its claim. Explanations must not refer to *other* options by key, because the site shuffles keys. For non-choice types: a bold answer line plus explanation; for `open`: **Model answer** and a **Checklist** with `- [i1] …` items.
  2. The metadata: **the last ```` ```yaml ```` fence inside `<details>`**.
- **✅/❌ markers** are the one piece of derived, language-independent data that translations repeat, so GitHub readers of a translation can see the answer. CI checks that they match the canonical `answer` exactly. If the owner rejects this exception, translations drop the markers and the site renders correctness from the canonical key (open decision 1).

**Metadata fields** (canonical only)

| Field | Required | Values / meaning |
|---|---|---|
| `type` | ✅ | `single`, `multi`, `two-tier`, `lines`, `order`, `cloze`, `numeric`, `match`, `open`. Extensions: `query`, `code` |
| `answer` | ✅ except `open` | `single`: `b` · `multi`: `[a, b, e]` · `two-tier`: `{choice: b, reason: 2}` · `lines`: `[2]` · `order`: `[b, e, c, a, d]` · `cloze`: `{1: ["None"], 2: ["None"]}` · `numeric`: `3` · `match`: `{a: 2, b: 1}` |
| `bloom` | ✅ | `remember`, `understand`, `apply`, `analyze`, `evaluate`, `create` [S28] |
| `difficulty` | ✅ | 1–5, author's prior |
| `knowledge` | — | `factual`, `conceptual`, `procedural`, `metacognitive` [S28] |
| `level` | — | Overrides the topic's `level` |
| `misconceptions` | — | Map option key → misconception ID. IDs can be described in the lesson's "Common mistakes and misconceptions" section by starting a bullet with the ID |
| `targets` | — | Misconception IDs a non-choice item probes |
| `contrast` | — | Confusable-concept group IDs for interleaving, for example `http-put-vs-patch` |
| `pool` | — | `practice` (default), `precheck`, `interview` (held out of practice) |
| `confidence` | — | Ask for CBM confidence (default `true` for auto-graded types) |
| `shuffle` | — | Default `true`; `false` for logically ordered options |
| `scoring` | — | `multi`: `all-or-nothing` (default) or `partial` |
| `tolerance` / `range` | — | `numeric` |
| `match` | — | `cloze`: `exact` (default), `trim`, `case-insensitive`, `regex` |
| `items` | — | `order`: `list` (default) or `code-block` |
| `grading`, `checklist` | `open` | `grading: checklist`; `checklist: {i1: required, …, iN: bonus}`; `llm: allow` or `deny` |
| `check` | — | CI execution: `stdout` (expected output of the stem's code), `append` (extra code run after the stem's code), and `fixture` / `reference` for `query` |
| `time_limit_s` | — | Interview simulation |
| `srs` | — | Default `true`; `false` excludes the item from scheduling |
| `rev` | — | Default 1; bump when the key or meaning changes (resets learners' cards) |
| `status` | — | `active` (default) or `retired` |

**CI checks** (build step, per [architecture.md](../architecture.md)): frontmatter schema; unique local IDs; `answer` keys exist among the options; ✅/❌ markers equal the key (canonical and every translation); every option has an explanation; translation has the same question IDs, the same option keys, identical code blocks (comments excepted) and no metadata; `check.stdout` matches a real run on the pinned toolchain; footnotes resolve; `bloom` distribution per topic (≥ 50% Apply+).

**Build output:** per topic and language, JSON = canonical metadata + that language's text, falling back to English per question when a translation is missing or outdated.

**Blind solving:** strip every `<details>…</details>` block. What remains is exactly what a GitHub reader sees before answering.

### 8.3 Full canonical example

This example was **rendered through GitHub's Markdown API** (`POST /markdown`, GFM mode [S107]): the `<details>` sections collapse, footnotes resolve inside them, code spans render in headings, and the `<!-- snippet -->` comment is invisible. A ~100-line prototype validator parsed it, checked the keys against the ✅/❌ markers, and ran every `check.stdout` with Python 3.13.7: 8 questions, 0 errors (**measured**). Every claim in the explanations cites a tier-1 Python document [S54][S55][S56][S57], and every code sample was executed.

````markdown
---
topic: python.functions.default-arguments
lang: en
schema: 1
sources:
  - id: py-tutorial-defaults
    title: "The Python Tutorial: Default Argument Values"
    url: https://docs.python.org/3/tutorial/controlflow.html#default-argument-values
    tier: 1
  - id: py-faq-defaults
    title: "Python Programming FAQ: Why are default values shared between objects?"
    url: https://docs.python.org/3/faq/programming.html#why-are-default-values-shared-between-objects
    tier: 1
  - id: py-stdtypes-set
    title: "Python Built-in Types: Set Types"
    url: https://docs.python.org/3/library/stdtypes.html#set-types-set-frozenset
    tier: 1
  - id: py-ref-augassign
    title: "The Python Language Reference: Augmented assignment statements"
    url: https://docs.python.org/3/reference/simple_stmts.html#augmented-assignment-statements
    tier: 1
verification:
  status: draft
  checked_at: null
  checked_by: []
---

# Questions: Default argument values

> Answer each question before you open **Answer**.

## `mutable-default` Shared default list

What does this program print?

```python
def add_tag(tag, tags=[]):
    tags.append(tag)
    return tags

print(add_tag("a"))
print(add_tag("b"))
```

- (a) `['a']`, then `['b']`
- (b) `['a']`, then `['a', 'b']`
- (c) `['a', 'b']`, then `['a', 'b']`
- (d) `['a']`, then a `TypeError`

<details>
<summary>Answer</summary>

- (a) ❌ This would need the default `[]` to be evaluated on every call. It is evaluated once, when the `def` statement runs.[^py-tutorial-defaults]
- (b) ✅ Both calls get the same list object, so the second call appends to the list that the first call returned.[^py-tutorial-defaults]
- (c) ❌ Each `print` runs right after its call and formats the list at that moment, so the first line shows the list after one append.
- (d) ❌ Appending to a reused default list is valid code; nothing is raised.

```yaml
type: single
answer: b
bloom: apply
knowledge: conceptual
difficulty: 2
misconceptions: {a: default-evaluated-per-call, c: print-shows-final-state}
check:
  stdout: |
    ['a']
    ['a', 'b']
```

</details>

## `falsy-check` Which line breaks the intent?

The author wants `add_item` to create a new list **only when the caller passes no list**. Which line implements that intent incorrectly?

```python
def add_item(item, items=None):
    if not items:
        items = []
    items.append(item)
    return items

mine = []
add_item(1, mine)
print(mine)  # prints [] instead of [1]
```

<details>
<summary>Answer</summary>

**Line 2.** `not items` is also true for an empty list that the caller did pass, so the function replaces the caller's list with a new one and `mine` stays empty. The check for "no list was passed" is `items is None`.[^py-faq-defaults]

```yaml
type: lines
answer: [2]
bloom: analyze
knowledge: procedural
difficulty: 3
targets: [falsy-equals-missing]
check:
  stdout: |
    []
```

</details>

## `sentinel-fix` Complete the documented fix

Fill in both blanks with the default value that the Python FAQ recommends instead of a mutable default, so that every call without `tags` gets a new list.

<!-- snippet -->
```python
def add_tag(tag, tags=⟦1⟧):
    if tags is ⟦2⟧:
        tags = []
    tags.append(tag)
    return tags
```

<details>
<summary>Answer</summary>

Both blanks are `None`: the FAQ recommends `None` as the default and creating the list inside the function when the parameter is `None`.[^py-faq-defaults]

```yaml
type: cloze
answer: {1: ["None"], 2: ["None"]}
match: exact
bloom: remember
knowledge: procedural
difficulty: 1
```

</details>

## `parsons-fix` Put the lines in order

Arrange the lines into a function that returns a new list on every call that omits `tags`, and appends to the caller's list otherwise. Indentation is part of each line.

```text
(a)     tags.append(tag)
(b) def add_tag(tag, tags=None):
(c)         tags = []
(d)     return tags
(e)     if tags is None:
```

<details>
<summary>Answer</summary>

**b, e, c, a, d.** The `None` check must run before `append`, because `None` has no `append` method, and `return` comes last.[^py-faq-defaults]

```yaml
type: order
answer: [b, e, c, a, d]
items: code-block
bloom: apply
knowledge: procedural
difficulty: 2
```

</details>

## `which-defaults-mutable` Which defaults can carry state?

Which of these default values are **mutable** objects, so that an in-place change made during one call is still there in later calls? Select all that apply.

- (a) `[]`
- (b) `{}`
- (c) `None`
- (d) `()`
- (e) `set()`
- (f) `"tags"`

<details>
<summary>Answer</summary>

- (a) ✅ Lists are mutable.[^py-faq-defaults]
- (b) ✅ Dictionaries are mutable.[^py-faq-defaults]
- (c) ❌ `None` is immutable; the FAQ recommends it as the default instead of a mutable object.[^py-faq-defaults]
- (d) ❌ Tuples are immutable.[^py-faq-defaults]
- (e) ✅ The `set` type is mutable.[^py-stdtypes-set]
- (f) ❌ Strings are immutable.[^py-faq-defaults]

```yaml
type: multi
answer: [a, b, e]
scoring: all-or-nothing
bloom: understand
knowledge: conceptual
difficulty: 2
misconceptions: {d: tuple-is-mutable}
```

</details>

## `tuple-default` Is a tuple default safe?

```python
def f(x, items=()):
    items += (x,)
    return items
```

Can calls such as `f(1)` followed by `f(2)` change the default value that later calls receive for `items`? Choose an answer **and** a reason.

**Answer**

- (a) Yes
- (b) No

**Reason**

- (1) Default values are evaluated again on every call.
- (2) A tuple cannot be changed in place, so `items += (x,)` builds a new tuple and rebinds only the local name `items`.
- (3) `+=` changes the default tuple in place, so the change persists.
- (4) Python copies default values into each call.

<details>
<summary>Answer</summary>

- (a) ❌ No call can change the shared default tuple, because tuples are immutable.[^py-faq-defaults]
- (b) ✅ The default stays `()`.
- (1) ❌ The default is evaluated once, when the function is defined.[^py-tutorial-defaults]
- (2) ✅ `+=` modifies an object in place only when that is possible.[^py-ref-augassign] A tuple is immutable,[^py-faq-defaults] so a new tuple is created and assigned to the local name.
- (3) ❌ A tuple is immutable, so `+=` cannot modify the default tuple.[^py-faq-defaults]
- (4) ❌ Nothing is copied: every call that omits `items` gets the same default object.[^py-faq-defaults]

```yaml
type: two-tier
answer: {choice: b, reason: 2}
bloom: analyze
knowledge: conceptual
difficulty: 3
misconceptions: {1: default-evaluated-per-call, 3: augmented-assignment-mutates-tuple, 4: defaults-copied-per-call}
check:
  append: |
    print(f(1))
    print(f(2))
    print(f.__defaults__)
  stdout: |
    (1,)
    (2,)
    ((),)
```

</details>

## `default-count` Count the appends

```python
def add_tag(tag, tags=[]):
    tags.append(tag)
    return tags

add_tag("a")
add_tag("a")
add_tag("a")
print(len(add_tag.__defaults__[0]))
```

What number does the last line print?

<details>
<summary>Answer</summary>

**3.** `__defaults__` holds the single default list, and each of the three calls appended to it.[^py-faq-defaults]

```yaml
type: numeric
answer: 3
tolerance: 0
bloom: apply
knowledge: conceptual
difficulty: 2
check:
  stdout: |
    3
```

</details>

## `explain-defaults` Explain it to an interviewer

An interviewer asks: "Why is `def f(items=[])` considered a bug risk in Python, and how do you avoid it?" Write your answer in 2–4 sentences, then open **Answer** and tick the points you covered.

<details>
<summary>Answer</summary>

**Model answer.** A default value is evaluated once, when the `def` statement is executed, not on each call. Every call that omits `items` therefore shares one list object, so an in-place change such as `append` is still there in the next call. The usual fix is to default to `None` and create a new list inside the function when the parameter is `None`.[^py-faq-defaults]

**Checklist**

- [i1] Says the default is evaluated once, when the function is defined.
- [i2] Says calls share that one object, so in-place changes persist between calls.
- [i3] Gives the fix: `None` as the default plus a new list inside the function.
- [i4] *(bonus)* Mentions that sharing can be intentional, for example a memoization cache.[^py-faq-defaults]

```yaml
type: open
grading: checklist
checklist: {i1: required, i2: required, i3: required, i4: bonus}
pool: interview
bloom: understand
knowledge: conceptual
difficulty: 2
time_limit_s: 120
```

</details>

[^py-tutorial-defaults]: [The Python Tutorial: Default Argument Values](https://docs.python.org/3/tutorial/controlflow.html#default-argument-values)
[^py-faq-defaults]: [Python Programming FAQ: Why are default values shared between objects?](https://docs.python.org/3/faq/programming.html#why-are-default-values-shared-between-objects)
[^py-stdtypes-set]: [Python Built-in Types: Set Types](https://docs.python.org/3/library/stdtypes.html#set-types-set-frozenset)
[^py-ref-augassign]: [The Python Language Reference: Augmented assignment statements](https://docs.python.org/3/reference/simple_stmts.html#augmented-assignment-statements)
````

### 8.4 Matching translation (excerpt of `questions.ru.md`)

Same IDs, same option keys, identical code, no YAML. The prototype validator checked it against the canonical file and caught a deliberately wrong ✅ marker (**measured**).

````markdown
---
topic: python.functions.default-arguments
lang: ru
translation_of: questions.md
source_commit: 1a2b3c4
verification:
  status: draft
  checked_at: null
  checked_by: []
---

# Вопросы: значения аргументов по умолчанию

> Ответьте на вопрос, прежде чем открывать **Ответ**.

## `mutable-default` Общий список по умолчанию

Что выведет эта программа?

```python
def add_tag(tag, tags=[]):
    tags.append(tag)
    return tags

print(add_tag("a"))
print(add_tag("b"))
```

- (a) `['a']`, затем `['b']`
- (b) `['a']`, затем `['a', 'b']`
- (c) `['a', 'b']`, затем `['a', 'b']`
- (d) `['a']`, затем `TypeError`

<details>
<summary>Ответ</summary>

- (a) ❌ Так было бы, если бы значение по умолчанию `[]` вычислялось при каждом вызове. Оно вычисляется один раз — когда выполняется инструкция `def`.[^py-tutorial-defaults]
- (b) ✅ Оба вызова получают один и тот же объект списка, поэтому второй вызов добавляет элемент в список, который вернул первый вызов.[^py-tutorial-defaults]
- (c) ❌ Каждый `print` выполняется сразу после своего вызова и выводит список в его состоянии на этот момент, поэтому первая строка показывает список после одного добавления.
- (d) ❌ Добавление элемента в повторно используемый список по умолчанию — корректный код, исключение не возникает.

</details>

<!-- … the remaining questions follow the same pattern … -->

[^py-tutorial-defaults]: [The Python Tutorial: Default Argument Values (на английском)](https://docs.python.org/3/tutorial/controlflow.html#default-argument-values)
````

---

## 9. Prior art and the gap

| Product | What it does well | Limits relative to this project |
|---|---|---|
| **Anki** | Mature SRS with FSRS support since 23.10 [S86]; open source (AGPL-3.0-or-later, with BSD-3 user contributions) [S95] | No curriculum or roadmap; quality depends on user-made cards; mostly flashcards, with no diagnostic distractors or two-tier items |
| **roadmap.sh** | Popular role roadmaps; question sets presented as flashcards with "Already Know that / Didn't Know that / Skip" self-rating [S96] | Self-report only; content is **not openly licensed** ("not allowed to use it for any other purpose", per the repository licence), so it cannot be reused here [S96] |
| **Exercism** | Free, not-for-profit, many language tracks, human mentoring [S97]; per-language **test runners** (Docker images) run tests against student code [S97] | Server-side execution; programming only; practice exercises rather than spaced retention or interview-level conceptual checks |
| **freeCodeCamp** | Code under BSD-3-Clause [S98]; curriculum stored as **Markdown** files with `# --quizzes--`, `#### --distractors--` and `#### --answer--` sections; the sample quiz requires 9 of 10 correct [S98] | Quiz format stores the answer as plain text, not as a key separate from translatable text; no per-option explanations in that sample; no SRS |
| **Khan Academy** | Mastery levels: *Attempted* (< 70%), *Familiar* (70–99%), *Proficient* (100%), *Mastered*, which needs correct answers on the skill in a **mixed-skill assessment** after Proficient; levels can also drop [S99] (read via a search-engine excerpt; direct fetch was blocked) | K-12 subjects; not IT careers |
| **Duolingo** | Trainable spaced-repetition model (half-life regression) published at ACL 2016, code MIT [S100] | Language learning only |
| **Hyperskill (JetBrains Academy)** | A knowledge map of topics; project-based study plans with theory and practice; uses spaced repetition (marketing and blog sources, unverified details) [S101] | Mostly paid; programming-centred |
| **Stepik** | Rich auto-checked step types; its open plugins repository lists `choice`, `code`, `dataset`, `fill_blanks`, `free_answer`, `matching`, `number`, `sorting`, `sql`, `string`, `table` and more [S102] (repository last pushed 2022) | A course platform with a server; quality varies by course author |
| **LeetCode** | Large bank of algorithm problems with automated judging (unverified; not reviewed in depth) | Narrow on data structures and algorithms; nothing for non-coding roles |
| **Brilliant** | Interactive, problem-first lessons (unverified; not reviewed in depth) | Not role- or interview-specific |
| **RemNote / Mochi** | Notes plus SRS: RemNote supports FSRS (beta) [S103]; Mochi cards are Markdown with `---` separating sides [S104] | Bring-your-own content; no verified curriculum |
| **Text formats:** Moodle GIFT, text2qti | GIFT covers multiple choice with per-option feedback, true/false, short answer, matching, missing word, numeric with tolerance, essay [S105]; text2qti turns Markdown-like text into QTI quizzes [S106] | Not designed for GitHub readability, stable IDs across translations, or misconception metadata |

**The gap.** None of the products reviewed here, as far as I could verify, combines all of the following:

1. Role-based roadmaps for coding **and** non-coding IT roles.
2. Openly licensed, **cited and verified** content.
3. Interview-level **diagnostic** items: misconception-tagged distractors, two-tier reasons, confidence, held-out interview pools.
4. Spaced repetition **plus** interleaving **plus** mastery gates tied to a prerequisite graph.
5. Fully static hosting with **user-owned progress**.
6. Translations sharing stable question IDs, with CI-checked fidelity.

---

## 10. Open decisions for the project owner

1. **✅/❌ markers in translations:** allow them as derived, CI-checked data so GitHub readers of translations see the answer (proposed), or keep translations strictly text-only?
2. **Question ID form:** `<topic id>/<local-id>` (proposed), or fully explicit global IDs in metadata?
3. **CBM:** on by default for auto-graded items, or opt-in? Show the CBM score, or only calibration feedback?
4. **Mastery thresholds** (counts, 1-day delay, 80% on interview items, weight of self-graded items): accept the defaults for the pilot and tune afterwards?
5. **SQL engine per track:** PGlite (PostgreSQL dialect), sql.js (SQLite, smallest) or DuckDB-WASM? It must match `applies_to`.
6. **In-browser runners in v1:** Python + JS/TS + SQL (proposed), or precompute-only for v1?
7. **Cross-origin isolation:** adopt `coi-serviceworker` (needed only for `SharedArrayBuffer` features such as Pyodide interrupts), or rely on `worker.terminate()`?
8. **BYOK LLM grading:** which providers to support first, and whether "remember key on this device" is offered at all.
9. **Sync:** file export/import only in v1, or encrypted Gist sync as well?
10. **Difficulty calibration:** stay telemetry-free, or accept voluntary statistics files via GitHub issues or PRs?
11. **ts-fsrs:** stay on 5.x (FSRS-6) now and re-derive later (proposed), or start on the 6.0 beta (FSRS-7)?
12. **Minimum question bank per topic:** for example ≥ 6 items, ≥ 50% at Apply or higher, ≥ 1 two-tier or open item, ≥ 2 interview-pool items.
13. **Shared-context item sets** (one scenario, several questions) for BA/PM/DevOps cases: support in schema v1, or defer?
14. **Skill alignment:** if this schema is adopted, update the `verify-content` skill's question-bank eval fixture, which currently uses `- [x]` task-list keys, and teach the skill to strip `<details>` blocks for blind solving.
15. **Content licence** (README: not chosen yet): affects what can be adapted from BSD-3 sources such as freeCodeCamp. roadmap.sh content cannot be reused under any choice [S96].

---

## 11. Sources

All URLs were accessed on 2026-10-24. "Bibliographic only" means the citation was confirmed (for example via Crossref) but the cited finding comes from another listed source.

**Learning science**

- **S1.** Roediger, H. L., & Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves long-term retention. *Psychological Science, 17*(3), 249–255. https://doi.org/10.1111/j.1467-9280.2006.01693.x — full text read: https://psychology.ecu.edu/wp-content/pv-uploads/sites/216/2019/03/Roediger-Karpicke-2006.pdf
- **S2.** Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., & Willingham, D. T. (2013). Improving students' learning with effective learning techniques. *Psychological Science in the Public Interest, 14*(1), 4–58. https://doi.org/10.1177/1529100612453266 — abstract: https://scholars.duke.edu/publication/954654
- **S3.** Rowland, C. A. (2014). The effect of testing versus restudy on retention: A meta-analytic review of the testing effect. *Psychological Bulletin, 140*(6), 1432–1463. https://doi.org/10.1037/a0037559 — full text read: https://courseware.epfl.ch/assets/courseware/v1/fdde2f0aa590bf3b1324077a6bf1540c/asset-v1%3AEPFL%2BDEMO%2B2020%2Btype%40asset%2Bblock/Rowland2014-meta-analysis.pdf
- **S4.** Karpicke, J. D., Butler, A. C., & Roediger, H. L. (2009). Metacognitive strategies in student learning: Do students practise retrieval when they study on their own? *Memory, 17*(4), 471–479. https://doi.org/10.1080/09658210802647009 — full text read: https://bpb-us-e2.wpmucdn.com/sites.wustl.edu/dist/8/805/files/2026/06/Karpicke-et-al.-2009-Metacognitive-strategies-in-student-learning-Do-students-practise-retrieval-when-they-study-on-thei.pdf
- **S5.** Karpicke, J. D., & Blunt, J. R. (2011). Retrieval practice produces more learning than elaborative studying with concept mapping. *Science, 331*(6018), 772–775. https://pubmed.ncbi.nlm.nih.gov/21252317/
- **S6.** Butler, A. C. (2010). Repeated testing produces superior transfer of learning relative to repeated studying. *JEP: Learning, Memory, and Cognition, 36*(5), 1118–1133. https://doi.org/10.1037/a0019902 — abstract (via search excerpt): https://profiles.wustl.edu/en/publications/repeated-testing-produces-superior-transfer-of-learning-relative-/
- **S7.** Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. *Psychological Bulletin, 132*(3), 354–380. https://doi.org/10.1037/0033-2909.132.3.354 — abstract: https://www.yorku.ca/ncepeda/publications/CPVWR2006.html
- **S8.** Cepeda, N. J., Vul, E., Rohrer, D., Wixted, J. T., & Pashler, H. (2008). Spacing effects in learning: A temporal ridgeline of optimal retention. *Psychological Science, 19*(11), 1095–1102. https://doi.org/10.1111/j.1467-9280.2008.02209.x — full text read: https://www.evullab.org/pdf/CepedaVulRohrerWixtedPashler-PS-2008.pdf
- **S9.** Bjork, E. L., & Bjork, R. A. (2011). Making things hard on yourself, but in a good way: Creating desirable difficulties to enhance learning. In *Psychology and the Real World* (pp. 56–64). Worth. https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/04/EBjork_RBjork_2011.pdf
- **S10.** Bjork, R. A., Dunlosky, J., & Kornell, N. (2013). Self-regulated learning: Beliefs, techniques, and illusions. *Annual Review of Psychology, 64*, 417–444. https://pubmed.ncbi.nlm.nih.gov/23020639/
- **S11.** Koriat, A., & Bjork, R. A. (2006). Illusions of competence during study can be remedied by manipulations that enhance learners' sensitivity to retrieval conditions at test. *Memory & Cognition, 34*(5), 959–972. https://pubmed.ncbi.nlm.nih.gov/17128596/
- **S12.** Kornell, N., & Bjork, R. A. (2008). Learning concepts and categories: Is spacing the "enemy of induction"? *Psychological Science, 19*(6), 585–592. https://pubmed.ncbi.nlm.nih.gov/18578849/
- **S13.** Rohrer, D., & Taylor, K. (2007). The shuffling of mathematics problems improves learning. *Instructional Science, 35*(6), 481–498. https://doi.org/10.1007/s11251-007-9015-8 — bibliographic only; the figures are as reported in S9.
- **S14.** Brunmair, M., & Richter, T. (2019). Similarity matters: A meta-analysis of interleaved learning and its moderators. *Psychological Bulletin, 145*(11), 1029–1052. https://doi.org/10.1037/bul0000209 — accepted manuscript read: https://www.psychologie.uni-wuerzburg.de/fileadmin/06020400/2019/Brunmair_Richter_in_press__2019_META-ANALYSIS_OF_INTERLEAVED_LEARNING.pdf
- **S15.** Slamecka, N. J., & Graf, P. (1978). The generation effect: Delineation of a phenomenon. *JEP: Human Learning and Memory, 4*(6), 592–604. https://doi.org/10.1037/0278-7393.4.6.592 — bibliographic only.
- **S16.** Bertsch, S., Pesta, B. J., Wiscott, R., & McDaniel, M. A. (2007). The generation effect: A meta-analytic review. *Memory & Cognition, 35*(2), 201–210. https://pubmed.ncbi.nlm.nih.gov/17645161/
- **S17.** Bisra, K., Liu, Q., Nesbit, J. C., Salimi, F., & Winne, P. H. (2018). Inducing self-explanation: A meta-analysis. *Educational Psychology Review, 30*(3), 703–725. https://doi.org/10.1007/s10648-018-9434-x — abstract: https://link.springer.com/article/10.1007/s10648-018-9434-x
- **S18.** Kornell, N., Hays, M. J., & Bjork, R. A. (2009). Unsuccessful retrieval attempts enhance subsequent learning. *JEP: LMC, 35*(4), 989–998. https://pubmed.ncbi.nlm.nih.gov/19586265/
- **S19.** Butterfield, B., & Metcalfe, J. (2001). Errors committed with high confidence are hypercorrected. *JEP: LMC, 27*(6), 1491–1494. https://pubmed.ncbi.nlm.nih.gov/11713883/
- **S20.** Butler, A. C., Karpicke, J. D., & Roediger, H. L. (2008). Correcting a metacognitive error: Feedback increases retention of low-confidence correct responses. *JEP: LMC, 34*(4), 918–928. https://doi.org/10.1037/0278-7393.34.4.918 — abstract: https://profiles.wustl.edu/en/publications/correcting-a-metacognitive-error-feedback-increases-retention-of-/
- **S21.** Butler, A. C., & Roediger, H. L. (2008). Feedback enhances the positive effects and reduces the negative effects of multiple-choice testing. *Memory & Cognition, 36*(3), 604–616. https://doi.org/10.3758/MC.36.3.604
- **S22.** Little, J. L., Bjork, E. L., Bjork, R. A., & Angello, G. (2012). Multiple-choice tests exonerated, at least of some charges. *Psychological Science, 23*(11), 1337–1344. https://doi.org/10.1177/0956797612443370 — abstract: https://www.psychologicalscience.org/journals/psychological-science/0956797612443370/
- **S23.** Gardner-Medwin, A. R., & Gahan, M. (2003). Formative and summative confidence-based assessment. *Proc. 7th International Computer-Aided Assessment Conference*, Loughborough, 147–155. https://tmedwin.net/~ucgbarg/tea/caa03a.pdf — background: https://tmedwin.net/cbm/
- **S24.** Moodle documentation: Using certainty-based marking. https://docs.moodle.org/39/en/Using_certainty-based_marking
- **S25.** Nederhand, M. L., Tabbers, H. K., Abrahimi, H., & Rikers, R. M. J. P. (2018). Improving calibration over texts by providing standards both with and without idea-units. *Journal of Cognitive Psychology, 30*(7), 689–700. https://doi.org/10.1080/20445911.2018.1513005 — open access: https://repub.eur.nl/pub/109964
- **S26.** Dunlosky, J., Hartwig, M. K., Rawson, K. A., & Lipko, A. R. (2011). Improving college students' evaluation of text learning using idea-unit standards. *Quarterly Journal of Experimental Psychology, 64*(3), 467–484. https://doi.org/10.1080/17470218.2010.502239 — bibliographic only; findings as summarised in S25.
- **S27.** Wilson, R. C., Shenhav, A., Straccia, M., & Cohen, J. D. (2019). The Eighty Five Percent Rule for optimal learning. *Nature Communications, 10*. https://doi.org/10.1038/s41467-019-12552-4 — https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579/

**Taxonomies and item writing**

- **S28.** Krathwohl, D. R. (2002). A revision of Bloom's taxonomy: An overview. *Theory Into Practice, 41*(4), 212–218. https://doi.org/10.1207/s15430421tip4104_2 — full text read: https://rvc-web-app01.live01.azure.rvc.ac.uk/Media/Default/About/Academic%20Quality,%20Regulations%20and%20Procedures/Academic%20Quality%20Assurance%20and%20Enhancement%20Procedures/Module%20Development%20and%20Approval/A%20Revision%20of%20Bloom's%20Taxonomy%20-%20An%20Overview.%20David%20R.%20Krathwohl.pdf
- **S29.** Biggs, J., & Collis, K. (1982). *Evaluating the Quality of Learning: The SOLO Taxonomy.* Academic Press. — described in CUHK, "A framework for assessment": https://www.cuhk.edu.hk/policy/assessment/SOLO-description.pdf
- **S30.** Treagust, D. F. (1988). Development and use of diagnostic tests to evaluate students' misconceptions in science. *International Journal of Science Education, 10*(2), 159–169. https://doi.org/10.1080/0950069880100204 — bibliographic only; full text not accessed.
- **S31.** Haladyna, T. M., Downing, S. M., & Rodriguez, M. C. (2002). A review of multiple-choice item-writing guidelines for classroom assessment. *Applied Measurement in Education, 15*(3), 309–333. https://doi.org/10.1207/S15324818AME1503_5 — guideline list as reproduced at https://bookdown.org/stefanmosjos/manualesitems/_book/haladyna-2002.html
- **S32.** Rodriguez, M. C. (2005). Three options are optimal for multiple-choice items: A meta-analysis of 80 years of research. *Educational Measurement: Issues and Practice, 24*(2), 3–13. https://doi.org/10.1111/j.1745-3992.2005.00006.x — full text not accessed (unverified beyond the title and secondary summaries).
- **S33.** Tarrant, M., Ware, J., & Mohammed, A. M. (2009). An assessment of functioning and non-functioning distractors in multiple-choice questions: A descriptive analysis. *BMC Medical Education, 9*, 40. https://doi.org/10.1186/1472-6920-9-40

**Mastery and knowledge tracing**

- **S34.** Bloom, B. S. (1984). The 2 sigma problem. *Educational Researcher, 13*(6), 4–16. https://doi.org/10.2307/1175554 — ERIC abstract EJ303699.
- **S35.** Kulik, C.-L. C., Kulik, J. A., & Bangert-Drowns, R. L. (1990). Effectiveness of mastery learning programs: A meta-analysis. *Review of Educational Research, 60*(2), 265–299. https://eric.ed.gov/?id=EJ415887
- **S36.** Corbett, A. T., & Anderson, J. R. (1995). Knowledge tracing: Modeling the acquisition of procedural knowledge. *User Modeling and User-Adapted Interaction, 4*(4), 253–278. https://doi.org/10.1007/BF01099821
- **S37.** Zhang, J., Vanacore, K., Baker, R. S., Ch, N., Mills, C., & Henkel, O. (2025). How much mastery is enough mastery? *EDM 2025 short paper.* https://educationaldatamining.org/EDM2025/proceedings/2025.EDM.short-papers.4/index.html

**Interviews and role anchors**

- **S38.** McDaniel, M. A., Morgeson, F. P., Finnegan, E. B., Campion, M. A., & Braverman, E. P. (2001). Use of situational judgment tests to predict job performance. *Journal of Applied Psychology, 86*(4), 730–740. https://pubmed.ncbi.nlm.nih.gov/11519656/
- **S39.** Behroozi, M., Shirolkar, S., Barik, T., & Parnin, C. (2020). Does stress impact technical interview performance? *ESEC/FSE 2020*, 481–492. https://doi.org/10.1145/3368089.3409712 — https://2020.esec-fse.org/details/fse-2020-papers/140/Does-Stress-Impact-Technical-Interview-Performance-
- **S40.** ISTQB. *Certified Tester Foundation Level Syllabus v4.0.1* (2024-09-15), §4.2 and §5.5. https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf
- **S41.** ISTQB. *Boundary Value Analysis* white paper. https://istqb.org/wp-content/uploads/2025/10/Boundary-Value-Analysis-white-paper.pdf
- **S42.** Schwaber, K., & Sutherland, J. (2020). *The Scrum Guide.* https://scrumguides.org/docs/scrumguide/v2020/2020-Scrum-Guide-US.pdf
- **S43.** RFC 9110, *HTTP Semantics*, §9.2.2 Idempotent Methods. https://www.rfc-editor.org/rfc/rfc9110#section-9.2.2
- **S44.** RFC 5789, *PATCH Method for HTTP*, §2. https://www.rfc-editor.org/rfc/rfc5789#section-2
- **S45.** Google. *Site Reliability Engineering*, ch. 12 "Effective Troubleshooting". https://sre.google/sre-book/effective-troubleshooting/
- **S46.** Kubernetes. `kubectl logs` reference. https://kubernetes.io/docs/reference/kubectl/generated/kubectl_logs/
- **S47.** Kubernetes. Debug Running Pods. https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/
- **S48.** OWASP. Password Storage Cheat Sheet. https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- **S49.** OWASP. SQL Injection Prevention Cheat Sheet. https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html
- **S50.** Microsoft. Threats: Microsoft Threat Modeling Tool (STRIDE). https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats
- **S51.** American Statistical Association (2016). Statement on statistical significance and p-values (press release with the six principles). https://www.amstat.org/asa/files/pdfs/p-valuestatement.pdf
- **S52.** PostgreSQL documentation, §7.2.1.1 Joined Tables. https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-JOIN
- **S53.** IIBA. BABOK Guide page. https://www.iiba.org/career-resources/a-business-analysis-professionals-foundation-for-success/babok/

**Language references used by the samples**

- **S54.** The Python Tutorial: Default Argument Values. https://docs.python.org/3/tutorial/controlflow.html#default-argument-values
- **S55.** Python Programming FAQ: Why are default values shared between objects? https://docs.python.org/3/faq/programming.html#why-are-default-values-shared-between-objects
- **S56.** Python Built-in Types: Set Types. https://docs.python.org/3/library/stdtypes.html#set-types-set-frozenset
- **S57.** Python Language Reference: Augmented assignment statements. https://docs.python.org/3/reference/simple_stmts.html#augmented-assignment-statements
- **S58.** MDN: Using microtasks in JavaScript with queueMicrotask(). https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide
- **S59.** The Go Programming Language Specification: Appending to and copying slices. https://go.dev/ref/spec#Appending_and_copying_slices
- **S60.** The Rust Programming Language, §8.1 Storing Lists of Values with Vectors. https://doc.rust-lang.org/book/ch08-01-vectors.html
- **S61.** TypeScript Handbook: Object Types, "Excess Property Checks". https://www.typescriptlang.org/docs/handbook/2/objects.html
- **S62.** Java Language Specification, Java SE 17, §5.1.7 Boxing Conversion. https://docs.oracle.com/javase/specs/jls/se17/html/jls-5.html#jls-5.1.7

**Runtimes and tooling**

- **S63.** Pyodide changelog and repository (MPL-2.0; release 314.0.7, 2026-09-14). https://pyodide.org/en/stable/project/changelog.html · https://github.com/pyodide/pyodide
- **S64.** Pyodide: Interrupting execution. https://pyodide.org/en/stable/usage/keyboard-interrupts.html
- **S65.** coi-serviceworker (MIT). https://github.com/gzuidhof/coi-serviceworker · GitHub community request for COOP/COEP headers on Pages: https://github.com/orgs/community/discussions/13309
- **S66.** MDN: `<iframe>` element, `sandbox` attribute. https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe
- **S67.** Microsoft (2026-07-08). Announcing TypeScript 7.0. https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/
- **S68.** Yaegi (Apache-2.0), README "Limitations". https://github.com/traefik/yaegi · LiveCodes: Go (Wasm). https://livecodes.io/docs/languages/go-wasm
- **S69.** rubrc README. https://github.com/oligamiq/rubrc · Rust Playground README. https://github.com/rust-lang/rust-playground
- **S70.** Leaning Technologies: CheerpJ 4.3 release (2026-04-21) https://labs.leaningtech.com/blog/cheerpj-4.3 · CheerpJ licensing https://cheerpj.com/docs/licensing · JavaFiddle showcase https://labs.leaningtech.com/showcase/javafiddle
- **S71.** TeaVM (Apache-2.0). https://github.com/konsoletyper/teavm · Doppio (MIT; last push 2022-12-06). https://github.com/plasma-umass/doppio
- **S72.** sql.js (MIT; v1.15.1, 2026-10-19). https://github.com/sql-js/sql.js
- **S73.** PGlite (Apache-2.0; 0.5.11, 2026-10-21). https://github.com/electric-sql/pglite
- **S74.** DuckDB-WASM (MIT). https://github.com/duckdb/duckdb-wasm
- **S75.** Measurement source: jsDelivr CDN files, e.g. https://cdn.jsdelivr.net/pyodide/v314.0.7/full/pyodide.asm.wasm, https://cdn.jsdelivr.net/npm/sql.js@1.15.1/dist/sql-wasm.wasm, https://cdn.jsdelivr.net/npm/@electric-sql/pglite@0.5.11/dist/pglite.wasm, https://cdn.jsdelivr.net/npm/@duckdb/duckdb-wasm@1.32.0/dist/duckdb-eh.wasm, https://cdn.jsdelivr.net/npm/typescript@6.0.3/lib/typescript.js

**Grading**

- **S76.** Henkel, O., Boxer, A., Hills, L., & Roberts, B. (2024). Can Large Language Models make the grade? An empirical study evaluating LLMs ability to mark short answer questions in K-12 education. arXiv:2405.02985 (L@S '24). https://arxiv.org/abs/2405.02985
- **S77.** Anthropic TypeScript SDK: README (browser support via `dangerouslyAllowBrowser`) and `src/client.ts` (sends `anthropic-dangerous-direct-browser-access: true`). https://github.com/anthropics/anthropic-sdk-typescript
- **S78.** OpenAI Node SDK README (`dangerouslyAllowBrowser`). https://github.com/openai/openai-node
- **S79.** OpenRouter: OAuth PKCE. https://openrouter.ai/docs/guides/overview/auth/oauth
- **S80.** Anthropic: Pricing. https://platform.claude.com/docs/en/about-claude/pricing
- **S81.** WebLLM (Apache-2.0), `src/config.ts` model list with `vram_required_MB`. https://github.com/mlc-ai/web-llm
- **S82.** web.dev (2025-11-25). WebGPU is now supported in major browsers. https://web.dev/blog/webgpu-supported-major-browsers
- **S83.** Transformers.js (Apache-2.0; 4.3.1). https://github.com/huggingface/transformers.js · model files: https://huggingface.co/Xenova/all-MiniLM-L6-v2 · https://huggingface.co/Xenova/multilingual-e5-small
- **S84.** Cao, H. (2025). Semantic adapter for universal text embeddings: Diagnosing and mitigating negation blindness to enhance universality. arXiv:2504.00584 (preprint). https://arxiv.org/abs/2504.00584

**Retention, storage and sync**

- **S85.** Woźniak, P. (1990). Algorithm SM-2 (from *Optimization of learning*). https://super-memory.com/english/ol/sm2.htm
- **S86.** Anki Manual: Deck Options (FSRS, desired retention). https://docs.ankiweb.net/deck-options.html
- **S87.** open-spaced-repetition: SRS Benchmark. https://github.com/open-spaced-repetition/srs-benchmark
- **S88.** ts-fsrs (MIT): repository, v5.4.2 README and `models.ts`; npm dist-tags. https://github.com/open-spaced-repetition/ts-fsrs · https://www.npmjs.com/package/ts-fsrs
- **S89.** MDN: Storage quotas and eviction criteria. https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria
- **S90.** GitHub Docs: Using CORS and JSONP to make cross-origin requests. https://docs.github.com/en/rest/using-the-rest-api/using-cors-and-jsonp-to-make-cross-origin-requests
- **S91.** GitHub Docs: Permissions required for fine-grained personal access tokens ("Gists"). https://docs.github.com/en/rest/authentication/permissions-required-for-fine-grained-personal-access-tokens
- **S92.** GitHub Docs: Creating gists (secret gists are not private). https://docs.github.com/en/get-started/writing-on-github/editing-and-sharing-content-with-gists/creating-gists
- **S93.** GitHub Docs: GitHub Pages limits. https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- **S94.** GitHub Docs: Organizing information with collapsed sections. https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/organizing-information-with-collapsed-sections

**Prior art and formats**

- **S95.** Anki LICENSE. https://github.com/ankitects/anki/blob/main/LICENSE
- **S96.** roadmap.sh Questions (JavaScript) https://roadmap.sh/questions/javascript · repository licence file (the repository now resolves to `nilbuild/developer-roadmap`, formerly `kamranahmedse/developer-roadmap`): https://github.com/nilbuild/developer-roadmap
- **S97.** Exercism: About https://exercism.org/about · Test Runners docs https://exercism.org/docs/building/tooling/test-runners
- **S98.** freeCodeCamp: LICENSE.md (BSD-3-Clause) and sample quiz file. https://github.com/freeCodeCamp/freeCodeCamp/blob/main/curriculum/challenges/english/blocks/en-a2-quiz-analyzing-documentation/696036c75bfa3a06d9fecf9d.md
- **S99.** Khan Academy Help Center: How do Khan Academy's Mastery levels work? https://support.khanacademy.org/hc/en-us/articles/5548760867853 (403 to direct fetch; content read via a search-engine excerpt)
- **S100.** Settles, B., & Meeder, B. (2016). A trainable spaced repetition model for language learning. *ACL 2016*, 1848–1858. https://doi.org/10.18653/v1/P16-1174 · code (MIT): https://github.com/duolingo/halflife-regression
- **S101.** Hyperskill: How we teach. https://hyperskill.org/how-we-teach (marketing page; details unverified)
- **S102.** Stepik plugins: quiz types. https://github.com/StepicOrg/stepik-plugins/tree/master/stepic_plugins/quizzes
- **S103.** RemNote Help: The FSRS spaced repetition algorithm. https://help.remnote.com/en/articles/9124137-the-fsrs-spaced-repetition-algorithm
- **S104.** Mochi docs: Cards. https://mochi.cards/docs/cards/
- **S105.** Moodle docs: GIFT format. https://docs.moodle.org/en/GIFT_format
- **S106.** text2qti (BSD-3-Clause). https://github.com/gpoore/text2qti
- **S107.** GitHub REST API: Markdown (used to render the §8 example). https://docs.github.com/en/rest/markdown/markdown
- **S108.** Anki Manual: Studying (meaning of the Again / Hard / Good / Easy buttons). https://docs.ankiweb.net/studying.html
