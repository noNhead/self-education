# Correctness policy

**Goal:** every statement a learner reads is correct, precise, and traceable to evidence.

The [`verify-content`](../.claude/skills/verify-content/SKILL.md) skill applies this policy. This document is the standard; the skill is the procedure.

## Rules

1. **No claim without evidence.** A factual claim counts as verified only if it is backed by a source that the verifier actually opened during the check, or by code that was actually executed. Memory, human or LLM, is not evidence.
2. **Simplify, never falsify.** Beginner-friendly simplifications are fine if they remain true. If a simplification hides an important exception, say "usually" or "in most cases" and name the exception or link to it.
3. **Scope version-dependent claims.** Use the `applies_to` frontmatter field, or scope inline ("since Python 3.8", "in PostgreSQL 16").
4. **Absolutes need absolute sources.** "Always", "never", "only", "all", "impossible" require a source that states the absolute.
5. **Label opinions.** Best practices and recommendations are attributed ("the Google SRE book recommends ..."). Present them as consensus only when several independent tier-1 or tier-2 sources agree.
6. **Code runs.** Every runnable example is executed on the stated version, and its output matches the claimed output exactly.
7. **Questions have exactly the stated answers.** The keyed answer is correct, every distractor is definitively wrong, each explanation is correct, and the question is unambiguous in its stated context.
8. **Translations are faithful.** Same claims, same scope, same caveats. Nothing added, nothing dropped.
9. **Freshness.** Content is re-verified when the technology releases a version that affects it, when a source moves or changes, and at least every 12 months.

## Source tiers

| Tier | What | Examples |
|------|------|----------|
| **1. Primary / normative** | Specifications, standards, official reference documentation for the exact product and version, official bodies of knowledge | Language specs and reference docs (docs.python.org, go.dev/ref/spec, ECMA-262, JLS, The Rust Reference), RFCs, ISO/IEC, W3C/WHATWG, NIST, OWASP project pages, official vendor docs (PostgreSQL, Kubernetes, AWS), Scrum Guide, ISTQB syllabi and glossary, BABOK, PMBOK |
| **2. Authoritative secondary** | Material by recognized experts or maintainers, with editorial review | Books by language/tool authors or recognized experts, peer-reviewed papers, maintainers' official blogs, MDN Web Docs |
| **3. Supporting only** | Useful for finding primary sources; never sufficient on its own | Wikipedia, reputable tutorials, Stack Overflow answers that cite sources |
| **Not acceptable** | | LLM output, unsourced blogs, content farms, AI-generated sites, forum posts without references |

A claim needs **at least one tier-1 source**, or **two independent tier-2 sources** where no tier-1 source exists (typical for practices and soft skills). Tier 3 never counts on its own.

**Paywalled tier-1 sources** (for example BABOK or PMBOK): cite the exact section, mark the source `access: paywalled` in frontmatter, and back the claim with a freely accessible tier-1 or tier-2 source the verifier can actually open.

## Verdicts

The verifier assigns one verdict to every atomic claim:

| Verdict | Meaning | Blocks `verified`? |
|---------|---------|:------------------:|
| ✅ `VERIFIED` | Supported by an adequate source or by execution | no |
| ✏️ `IMPRECISE` | Core idea true, but wording is ambiguous, over-general or misleading | yes |
| ❌ `WRONG` | Contradicted by an adequate source or by execution | yes |
| ❓ `UNVERIFIED` | No adequate source found | yes |
| 🕓 `UNSCOPED` | True only for some versions or contexts that are not stated | yes |
| 💬 `OPINION` | Opinion or recommendation presented as fact | yes |
| ▶️ `CODE-FAIL` | Code does not run, or its output differs from what is claimed | yes |
| ⏸️ `NOT-EXECUTED` | Code could not be executed (no runtime available) | yes, until executed |

## File statuses

| Status | Meaning |
|--------|---------|
| `draft` | Written, not checked |
| `in-review` | Checked; open findings are being fixed |
| `verified` | Latest check: zero blocking verdicts. `checked_at` and `checked_by` are filled in, and `verification.md` holds the evidence |
| `outdated` | Was verified, but the canonical file (for translations), a source, or the technology version has changed since |

## Process

1. The author writes the canonical English draft (`status: draft`) with footnote citations.
2. Run `/verify-content <topic-folder>`. The skill writes `verification.md` (the evidence ledger) and reports findings.
3. Fix the findings and re-run until there are zero blocking verdicts. Only then does the skill set `status: verified`.
4. A human review is strongly recommended for new topics; the reviewer adds their handle to `checked_by`.
5. Translations go through the same skill in translation mode, which checks fidelity against the canonical file at `source_commit`.
