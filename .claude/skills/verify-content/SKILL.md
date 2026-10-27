---
name: verify-content
description: Fact-check learning content in this repo's db/ folder so it is 100% correct. Breaks lessons, question banks and translations into atomic claims, verifies each against tier-1/2 sources it actually opens, executes code samples, blind-solves quiz questions to catch wrong answer keys and ambiguous distractors, checks translation fidelity, writes a verification.md evidence ledger and sets verification.status. Use this whenever the user wants to verify, fact-check, review, validate or proofread a lesson, topic, questions, quiz or translation, asks "is this correct?" about anything in db/, finishes writing or editing content, or wants something marked verified, even if they never say "verify".
---

# verify-content

Learners trust a topic marked `verified`. A wrong fact taught confidently does more damage than a missing one, because the learner stops questioning it and repeats it in an interview. So this check is deliberately biased: **a false alarm costs the author a few minutes; a false pass costs the learner.** When in doubt, flag it.

The standard is [docs/correctness-policy.md](../../../docs/correctness-policy.md) and the file format is [docs/content-format.md](../../../docs/content-format.md). Read both at the start of every run. A summary is below so you can work even if they are missing. If the repo policy and this summary ever disagree, the policy wins, and you mention the mismatch in your report.

## Ground rules

1. **Evidence means a source you opened in this session and in which you found the supporting passage, or code you actually ran.** Your memory is not evidence: plausible-but-wrong "facts" come from exactly there, so it is the thing being checked. A remembered URL counts only after you fetch it and find the passage. If a claim is right, the source is usually quick to find; if you cannot find one, that itself is a finding.
2. **Unsure means `UNVERIFIED`, never `VERIFIED`.** Never upgrade a verdict without evidence.
3. **Check the claim as written, not as the author probably meant it.** "Always" vs "usually", "can" vs "does", "in CPython" vs "in Python" are where most errors hide.
4. **Hunt for the counterexample.** For every non-trivial claim ask "when is this false?": another version, platform, configuration, dialect, edge case.
5. **Don't edit content silently.** Outside Fix mode, change only the frontmatter `verification` block and the ledger.
6. **No web access, no verification.** If WebFetch/WebSearch fail persistently, stop and report that the check could not be done. Do not fall back to memory.

## The standard (summary)

**Sources.** Tier 1: specs, standards, official reference docs for the exact version, official bodies of knowledge. Tier 2: books by recognized experts or maintainers, peer-reviewed papers, maintainers' blogs, MDN. Tier 3 (Wikipedia, tutorials, Stack Overflow): only for finding tier-1/2 sources. Never acceptable: LLM output, unsourced blogs, content farms, quiz-dump sites. A claim needs **≥1 tier-1 source, or 2 independent tier-2 sources** when no tier-1 source exists. Paywalled tier-1 sources (BABOK, PMBOK, ISO) need a freely accessible tier-1/2 source as well. Starting points per track: [references/sources.md](references/sources.md).

**Claim verdicts** (all except ✅ block `verified`):

| Verdict | Meaning |
|---------|---------|
| ✅ `VERIFIED` | Supported by an adequate source, or by execution |
| ✏️ `IMPRECISE` | Core idea true, but wording ambiguous, over-general or misleading |
| ❌ `WRONG` | Contradicted by an adequate source or by execution |
| ❓ `UNVERIFIED` | No adequate source found |
| 🕓 `UNSCOPED` | True only for versions or contexts the text doesn't state |
| 💬 `OPINION` | Opinion or recommendation presented as fact |
| ▶️ `CODE-FAIL` | Code fails, or its output differs from what is claimed |
| ⏸️ `NOT-EXECUTED` | Runnable code that could not be executed |

Non-blocking problems (style, item-writing quality that doesn't create ambiguity, a missing-but-optional section) are **advisories**.

## Pick the mode

| Mode | Use when | Changes files? |
|------|----------|----------------|
| **Full** (default) | A topic folder or a canonical file (`README.md`, `questions.md`) | Ledger + `verification` block |
| **Translation** | `README.<lang>.md` or `questions.<lang>.md` | Ledger + `verification` block |
| **Quick** | Pasted text, a paragraph or a single claim; "is this right?" while writing | No; chat report only |
| **Fix** | The user asked to verify *and fix* | Content too; then re-verifies |

For a topic folder: run Full on the canonical files, then Translation on each translation, but only once the canonical files pass. A faithful translation of a wrong fact is still wrong, so a translation cannot pass before its canonical file does.

## Full mode

### 1. Prepare

- Read the policy and format docs. List the files in the target folder.
- Record each file's state: `git log -1 --format=%h -- <file>` and `git status --porcelain -- <file>`. The ledger records exactly which revision was checked; "uncommitted changes" is a valid state, just say so.
- Run the extractor on each file to be checked (path relative to the repo root):

  ```bash
  python .claude/skills/verify-content/scripts/extract_units.py <file> --code-dir <scratch-dir>/code
  ```

  It numbers every heading, sentence, list item, table row, code block and footnote with its line number; flags absolutes (`ABS`), numbers and versions (`NUM`), opinion words (`OPINION`) and uncited text (`NOCITE`); checks frontmatter keys and footnote references; and writes each code block to a file so you can run it. Its sentence splitting is heuristic: use the output as a **coverage checklist** that guarantees you look at every unit, not as the final claim list.
- If a `verification.md` ledger already exists, read it. Earlier blocking findings must now be resolved. Its sources are good starting points, but re-check its verdicts: the content or the sources may have changed since.

### 2. Structural checks

Required frontmatter keys present; `id` format; `level` one of junior/middle/senior; every `sources` entry has `url` and `tier`; every footnote referenced is defined and vice versa; every code block has a language tag; each `prerequisites` id exists somewhere in `db/` (grep for `id: <value>`); relative links resolve to files. Run `python .claude/skills/write-lesson/scripts/pending_links.py`: a link to a topic that is not written yet is fine (it is recorded in `docs/pending-links.md`), a link in its "Broken links" section is blocking.

Broken traceability (a missing footnote definition, an empty `sources` list) is **blocking**: a claim whose citation leads nowhere cannot be checked by a reader. Cosmetic structure is an advisory.

### 3. Extract atomic claims

Walk the unit checklist from top to bottom. Mark each unit either "no factual content" or split it into atomic claims `C001`, `C002`, ...: the smallest statements that are independently true or false.

- Split compound sentences: "Tuples are immutable and faster than lists" is two claims, and the second needs scoping.
- Catch implicit claims: an enumeration ("the three kinds of X") claims completeness; a comparison claims something about both sides; an example claims it is representative; an asserting heading ("Why GET is idempotent") is a claim; so are code comments, table cells, and every node and edge in a diagram.
- Rate risk. **High**: numbers, versions, dates, limits, defaults, complexity, absolutes, comparisons, "since version X", security advice, history and attribution, anything listed for this track in [references/hotspots.md](references/hotspots.md). High-risk claims get the full counterexample hunt in step 4.

### 4. Verify each claim

For each claim:

1. **Open the cited source** with WebFetch and find the passage. A footnote that points at the right page but doesn't actually support the claim counts as no citation.
2. **Compare strength and scope.** Source says "may", text says "always". Source covers version 3.12, text implies all versions. Source says "of the methods defined in this specification", text says "all HTTP methods". Any mismatch is `IMPRECISE`, `UNSCOPED` or `WRONG`.
3. **If the citation is missing or weak, find a better one.** Use [references/sources.md](references/sources.md), prefer the documentation for the version in `applies_to`, and record the source so the author can add the footnote.
4. **For high-risk claims, look for the counterexample.** Search "Changed in version", deprecation notices, release notes, errata, "Obsoleted by" headers on RFCs, and spec-guaranteed vs implementation-defined behaviour (Python vs CPython, ECMAScript vs V8, SQL standard vs PostgreSQL).
5. **Record the verdict and evidence:** URL with section anchor, a short locating excerpt (at most about 25 words; paraphrase when longer), and the access date.

If a page won't load (403, JavaScript-only), try the docs' source repository (many official docs are on GitHub), an official mirror, or `curl`. Note what you used.

### 5. Run the code

- **Execute every block not marked `<!-- snippet -->`** from the extractor's code directory, with a runtime that matches `applies_to`. Record the exact version (`python --version`, `node --version`, `go version`, ...).
- **Compare actual output with every claim about it**: trailing comments, `Output:` blocks, and prose such as "this raises `TypeError`". The match must be exact.
- **Version-dependent behaviour:** when `applies_to` is a range ("3.10+") and the behaviour changed within it, run on the lowest version too (for example `docker run --rm python:3.10-slim`), or confirm through "Changed in version" notes.
- **Nondeterministic output** (set order of strings, hashes, `id()`, addresses, timings): the text must not claim a specific value. Flag it `IMPRECISE`.
- **Safety:** run only inside the scratch directory. Never run destructive commands, commands against real infrastructure or services (`kubectl` on a real cluster, cloud CLIs, `DROP` on a real database), or exploit payloads. Verify those against the documentation instead, and require the author to mark them `<!-- snippet -->`.
- **No runtime available:** try a Docker image; otherwise the verdict is `NOT-EXECUTED`, which blocks.
- **Snippets** are not executed, but every API, flag and keyword in them is checked against the documentation as a claim.

### 6. Check questions

The `questions.md` schema may still be evolving; work with whatever structure the file uses and check it against docs/content-format.md.

1. **Blind-solve first.** Answer every question *before* reading its answer key or explanations, using sources, and note any item where more than one option is defensible or none is. This is the single most effective way to catch a wrong key, because reading the key first anchors you to it. If you can launch a subagent, give it only the stems and options (keys and explanations stripped) and ask it to answer each one with sources and to flag ambiguity. Otherwise solve them yourself before scrolling to the keys.
2. **Compare with the key.** Every mismatch means the key is wrong, your solution is wrong, or the item is ambiguous. Resolve it with sources before going on.
3. **Key and distractors.** The keyed option must be true and **every distractor definitively false in the stated context**, each with evidence. A distractor that is true for some version or configuration makes the item ambiguous, which is blocking.
4. **Explanations** are verified like any other claims.
5. **Code in questions** is executed like lesson code.
6. **Item quality** (advisories, unless they make the item ambiguous or answerable without the knowledge being tested): cues such as the correct option being the longest or most qualified, grammatical mismatches, absolutes only in distractors, "all/none of the above", overlapping options; trivia that tests an arbitrary detail rather than understanding; difficulty below the topic's `level`; negative stems without emphasis; questions that need knowledge from neither the lesson nor its prerequisites.

### 7. Write the ledger and set the status

Write `<topic>/verification.md` using [references/ledger-template.md](references/ledger-template.md). Escape `|` inside table cells.

Then update only the `verification` block of each checked file:

- **Zero blocking findings:** `status: verified`, `checked_at: <today>`, and add `verify-content` to `checked_by` (keep existing human handles).
- **Any blocking finding:** `status: in-review`. Leave `checked_at` at the last successful date.
- **Was `verified`, fails now only because a source or the technology changed:** `status: outdated`.

### 8. Report

```markdown
## verify-content: <id or path>: PASS | FAIL

Claims: N (✅ n · ✏️ n · ❌ n · ❓ n · 🕓 n · 💬 n) · Code: N blocks (▶️ n failed · ⏸️ n not executed) · Questions: N

### Blocking
1. `README.md:23` ❌ WRONG: "<claim as written>". <What is actually true, with source link.> Fix: <proposed wording>

### Advisories
- ...

### Not checked / residual risk
- <anything you could not check, and why>

Ledger: <path> · Status: <old> → <new>
```

Lead with blocking findings. Every finding names its location, quotes the claim, says what is actually true, links the evidence, and proposes a concrete fix. The ledger holds the full detail.

## Translation mode

1. **Canonical first.** Check the canonical file's `verification.status`. If it isn't `verified`, stop and recommend verifying it first.
2. **Resolve the canonical text the translation was made from:** `git show <source_commit>:<canonical-path>`. Staleness: `git log --oneline <source_commit>..HEAD -- <canonical-path>`; any output means the canonical file changed since. If `source_commit` can't be resolved (no git history, unknown commit), compare against the current canonical file and say so in the report.
3. **Structure:** run the extractor on both files and compare the counts of headings, paragraphs, list items, table rows, footnotes and code blocks. Footnotes must point to the same sources (an official localized edition of the same source is fine; note it).
4. **Code blocks** must be identical except for translated comments. Diff them.
5. **Sentence by sentence:** back-translate each translated sentence literally into English and compare it with the canonical sentence. Check quantifiers (some/all/usually/always), modality (can/may/must/should), negation, conditions, numbers, units and versions, comparatives, named entities, terms of art, and caveats. Drift here creates new factual errors in a file that looks verified.
6. **Terminology:** use `docs/glossary/<lang>.md` if it exists; otherwise prefer the term used by official localized sources (official translations of the Scrum Guide, national ISTQB glossaries, localized vendor docs), keep it consistent within the file, and propose glossary entries.

Translation verdicts: ✅ `FAITHFUL` · ✏️ `DRIFT` (meaning shifted) · ❌ `MISTRANSLATION` · ➕ `ADDED` · ➖ `DROPPED` · 🔤 `TERM` (a wrong or misleading term; a merely stylistic one is an advisory) · ▶️ `CODE-CHANGED`. Everything except `FAITHFUL` blocks, apart from stylistic `TERM` advisories. Awkward but faithful wording is an advisory.

Status rules are the same as in Full mode, with one addition: if the canonical file changed after `source_commit`, the translation is `outdated` even if it matches the old text.

## Quick mode

Same evidence rules: open the sources, run the code. Output only the report, with a verdict and a source for each claim. Don't touch any files. This is for checking a paragraph while writing; it never sets a status.

## Fix mode

- Make minimal edits: fix wording, add scope or caveats, add or correct footnotes (and the `sources` frontmatter), fix code or output. Don't restyle or restructure beyond what the fixes need.
- **Re-verify every claim you changed.** Fixes are new text and can introduce new errors.
- In translations, fix the translation to match the canonical file. Never change canonical facts based on a translation.
- List every edit in the report, then write the ledger and status as usual.

## Large inputs

With more than about 60 claims, or several files, work section by section. You may hand batches of claims to subagents. Give each one the path of this SKILL.md, the policy path, its claim list and the file paths. Afterwards, re-open the sources for all of their high-risk `VERIFIED` verdicts and at least 10% of the rest: delegated verification is only as good as its evidence. Merge everything into one ledger.

## Bundled files

| File | Read it when |
|------|--------------|
| [scripts/extract_units.py](scripts/extract_units.py) | Step 1 (run it, no need to read it) |
| [references/sources.md](references/sources.md) | Step 4: authoritative sources for the track |
| [references/hotspots.md](references/hotspots.md) | Step 3: error-prone areas per track, to calibrate risk |
| [references/ledger-template.md](references/ledger-template.md) | Step 7 |
