# Lesson template

Copy the block below to `db/<Track>/<NN-module>/<topic>/README.md` and replace every `<…>`. Field meanings: [docs/content-format.md](../../../../docs/content-format.md). Every lesson has all three layers. For a topic whose `level` is middle or senior, keep the junior layer short: what a junior should know about it.

````markdown
---
id: <track>.<module-slug>.<topic-slug>
title: <Title in sentence case>
lang: en
track: <Dev/Java>
module: <NN-module>
order: <10, 20, … within the module>
level: <junior | middle | senior>          # where the topic is first needed
levels: [junior, middle, senior]           # the layers this lesson covers
interview_relevance: <high | medium | low>
optional: false
outcomes:
  junior:
    - "<Explain …>"
    - "<Use … to …>"
  middle:
    - "<Explain how … works and choose between …>"
  senior:
    - "<Diagnose … in production>"
    - "<Decide … and defend the trade-off>"
prerequisites:
  - <topic id>
tags: [<tag>, <tag>]
applies_to: "<e.g. Java SE 17+>"
estimated_minutes: <20–35>
sources:
  - id: <short-id>
    title: "<Official title>"
    url: <https://…>
    tier: 1
verification:
  status: draft
  checked_at: null
  checked_by: []
---

# <Title>

> **Why it matters:** <where this shows up at work and in interviews, at every level, in one or two sentences>

## TL;DR

- <core fact, junior>[^a]
- <core fact, middle>[^b]
- <core fact, senior>[^c]

## Junior: <the essentials, named after the idea>

<Definition first, then the mental model. One idea per paragraph.>[^a]

<The sentence that introduces a diagram says what it shows.>[^a]

```mermaid
flowchart LR
  a["<Step>"] -->|"<verb>"| b["<Step>"]
```

<A first runnable example and its exact output.>

## Middle: <how it works>

### <Mechanism>

<What happens under the hood, as far as it explains real behaviour.>[^b]

### <How to see it>

<The tool or flag that shows the mechanism, with real output.>

## Senior: <in production>

### <What goes wrong / what it costs>

<Failure modes, performance, what it looks like in logs or metrics.>[^c]

### <What you can change, and the trade-off>

<Settings, alternatives and their costs; how you would decide.>[^c]

## Common mistakes and misconceptions

- **"<The wrong belief, as learners say it>"** <Why it's wrong.> <The correct model.>[^a]

## In interviews

### Junior

- <Typical question>

### Middle

- <Typical question>

### Senior

- <Scenario question, as an interviewer at that level would ask it>

## Check yourself

### Junior

- [ ] I can <junior outcome>

### Middle

- [ ] I can <middle outcome>

### Senior

- [ ] I can <senior outcome>

## Further reading

- [<Official source>](<url>): <what it covers>

[^a]: [<Source, §section>](<url#anchor>)
[^b]: [<Source, §section>](<url#anchor>)
[^c]: [<Source, §section>](<url#anchor>)
````

Notes:

- Layer headings start with `Junior:`, `Middle:` or `Senior:`, in English in every language; the site turns the prefix into a level badge. The rest of the heading names the idea, so the "On this page" table of contents reads well.
- Keep `Common mistakes and misconceptions`, `In interviews`, `Check yourself` and `Further reading` with exactly these names, so every lesson feels the same to the learner.
- GitHub alerts (`> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]`, `> [!CAUTION]`) are for things a reader must not miss. More than two or three per page and they stop standing out.
