# Ledger template (`<topic>/verification.md`)

The ledger is the public evidence behind a `verified` badge: anyone can open it and re-check any claim. Write it for that reader. Keep excerpts short (at most about 25 words; paraphrase longer passages) and escape `|` inside table cells as `\|`.

Replace the whole file on every run. Git keeps the history.

```markdown
---
id: <topic id>
checked_at: <YYYY-MM-DD>
checked_by: verify-content (<model id>)
result: pass | fail
files:
  - path: README.md
    revision: <short sha, or "uncommitted changes on <short sha>">
    status: <old> -> <new>
  - path: questions.md
    revision: ...
    status: ...
counts:
  claims: 0
  verified: 0
  blocking: 0
  advisories: 0
  code_blocks: 0
  questions: 0
---

# Verification ledger: <title>

## Summary

- Result: **PASS** | **FAIL**
- Checked: N claims, N code blocks, N questions, N translations.
- Blocking findings: N. Advisories: N.
- Not checked / residual risk: <what could not be checked and why, or "none">.

## Blocking findings

| # | Location | Verdict | Claim (as written) | What is actually true | Evidence | Suggested fix |
|---|----------|---------|--------------------|-----------------------|----------|---------------|
| 1 | README.md:23 | ❌ WRONG | ... | ... | [Source §x](url) | ... |

## Advisories

- `questions.md` q03: the correct option is noticeably longer than the distractors (cue).

## Claims: README.md

| ID | Line | Claim | Risk | Verdict | Evidence |
|----|------|-------|------|---------|----------|
| C001 | 12 | GET, HEAD, OPTIONS and TRACE are safe methods | high | ✅ VERIFIED | [RFC 9110 §9.2.1](https://www.rfc-editor.org/rfc/rfc9110#section-9.2.1): GET, HEAD, OPTIONS and TRACE "are defined to be safe" (accessed 2026-10-24) |

## Code: README.md

| Block | Lines | Runtime | Command | Result |
|-------|-------|---------|---------|--------|
| B01 | 30–35 | Python 3.13.7 | `python B01-L30.py` | ✅ output matches |
| B02 | 40–42 | n/a | snippet | ✅ flags checked against [docs](url) |

## Questions: questions.md

| Q | Blind solve | Key | Distractors | Explanations | Verdict | Note |
|---|-------------|-----|-------------|--------------|---------|------|
| q01 | C | C ✅ | A ✅ B ✅ D ✅ | ✅ | ✅ | |

## Translations

### ru: README.ru.md

- Translated from: `<source_commit>`. Canonical changed since then: no.

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| 1 | README.ru.md:18 | ✏️ DRIFT | can retry | всегда повторяет ("always retries") | modality changed |

## Sources consulted

1. [RFC 9110: HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110), tier 1, accessed 2026-10-24
```

Sections with nothing to report keep their heading with "None." so a reader can tell they were checked rather than skipped.
