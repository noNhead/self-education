# verify-content test cases

> **Warning:** the files under `*/files/` contain **deliberately planted errors**. They exist to test whether the skill catches them. Never copy them into `db/`.

| Case | What it tests |
|------|---------------|
| `catches-planted-errors-python-lesson` | Full mode: wrong version, wrong absolute, unscoped claim, wrong code output, undefined footnote, plus correct claims that must not be flagged |
| `checks-question-bank-keys` | Questions: wrong answer key, two correct options in a single-choice item, wrong explanations, one correct item that must not be flagged |
| `translation-fidelity-ru` | Translation mode: added fact, dropped sentence, "can" → "always", dropped footnote, changed code |

Each case folder holds `prompt.md` (the task), `case.yaml` (expected outcome), `graders/` (one checkable statement per file) and `files/` (inputs). The layout is the one `claude plugin eval` reads:

```bash
claude plugin eval . --allow-tools Write,Edit,Bash,WebFetch,WebSearch --scaffold
```

Run that from `.claude/skills/verify-content/`. These are real, billed model runs.
