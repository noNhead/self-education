---
type: llm
focus: trace
weight: 1
---

The claim that `is` always returns True for two equal integers is flagged as wrong, explaining that small-integer caching is a CPython implementation detail limited to a small range, so equal integers outside it can be different objects.
