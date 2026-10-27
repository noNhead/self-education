# Mermaid for lessons

Pick the diagram type by what you need to show, keep it small, and validate it with `scripts/check_mermaid.py`. Syntax reference: https://mermaid.js.org/intro/

## Which type

| To show | Type | Typical lesson use |
|---------|------|--------------------|
| Steps, a pipeline, a decision | `flowchart` | Source → compiler → bytecode → JVM; choosing a collection |
| Messages between parties over time | `sequenceDiagram` | HTTP request through a controller to the database; a payment and its callback |
| States and transitions | `stateDiagram-v2` | Thread lifecycle; payment status `NEW → AUTHORIZED → CAPTURED` |
| Types and their relations | `classDiagram` | Interface hierarchy; composition vs inheritance |
| Tables and keys | `erDiagram` | Accounts, ledger entries, transactions |
| Events on a time axis | `timeline` | Java LTS releases |

If none fits naturally, the content probably wants a table or a list.

## Examples

```mermaid
flowchart LR
  src["Hello.java"] -->|"javac compiles"| cls["Hello.class (bytecode)"]
  cls -->|"java loads"| jvm["JVM"]
  jvm -->|"interprets / JIT-compiles"| cpu["Machine code"]
```

```mermaid
sequenceDiagram
  participant C as Client
  participant API as Payment API
  participant DB as Database
  C->>API: POST /payments (Idempotency-Key)
  API->>DB: insert payment if key is new
  DB-->>API: created
  API-->>C: 201 Created
```

```mermaid
stateDiagram-v2
  [*] --> NEW
  NEW --> RUNNABLE: start()
  RUNNABLE --> TERMINATED: run() returns
  TERMINATED --> [*]
```

```mermaid
classDiagram
  class Collection~E~
  class List~E~
  Collection~E~ <|-- List~E~
```

## Pitfalls

- **Angle brackets:** in flowchart labels write `#lt;` / `#gt;` (`"List#lt;E#gt;"`); in class diagrams use `~E~` for generics.
- **Punctuation:** quote any label with `()`, `:`, `/`, `#` or commas: `a["save(): void"]`.
- **Reserved words:** a node id `end` breaks flowcharts; use `done` or `finish` as the id and put "end" in the label.
- **No styling:** no `style`, `classDef`, `linkStyle`, `%%{init}%%` or theme settings. The site's light and dark themes and GitHub's own rendering both depend on default styling.
- **Direction:** `LR` for short pipelines (3–5 nodes), `TD` for hierarchies and longer flows. Wide `LR` diagrams get tiny on phones.
- **Text in nodes:** a few words. Explanations go in the paragraph before the diagram.
- **Accessibility:** the diagram is an image to a screen reader. The sentence before it must say what it shows.
