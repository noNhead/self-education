# Authoritative sources by track

Starting points for step 4. Tiers follow [docs/correctness-policy.md](../../../../docs/correctness-policy.md). Always open the documentation for the version named in `applies_to`. Where a source has editions, check which edition is current and cite the one you used.

This list tells you where to look. It is not evidence by itself.

## Cross-cutting

| Source | URL | Tier | Notes |
|--------|-----|:----:|-------|
| RFC Editor (IETF RFCs) | https://www.rfc-editor.org/ | 1 | Check the "Obsoletes" / "Obsoleted by" / "Updated by" header and the errata |
| W3C Technical Reports | https://www.w3.org/TR/ | 1 | |
| WHATWG Living Standards | https://spec.whatwg.org/ | 1 | HTML (including the event loop), DOM, Fetch, URL |
| ISO / IEC | https://www.iso.org/ | 1 | Mostly paywalled: back claims with a free source as well |
| Unicode | https://www.unicode.org/ | 1 | |

## Dev/Python

| Source | URL | Tier | Notes |
|--------|-----|:----:|-------|
| Python documentation (reference, library, "What's New") | https://docs.python.org/3/ | 1 | Version-specific URLs such as `/3.12/`; look for "Changed in version" notes and "CPython implementation detail" boxes |
| PEPs | https://peps.python.org/ | 1 | Check the status: only Final/Accepted describe the language |
| Python Packaging User Guide | https://packaging.python.org/ | 1 | |

## Dev/Go

| Source | URL | Tier | Notes |
|--------|-----|:----:|-------|
| The Go Programming Language Specification | https://go.dev/ref/spec | 1 | |
| The Go Memory Model | https://go.dev/ref/mem | 1 | |
| Go documentation (FAQ, release notes, Effective Go) | https://go.dev/doc/ | 1 | Effective Go says it has not been significantly updated since its original release; confirm against the spec and release notes |
| Standard library | https://pkg.go.dev/std | 1 | |

## Dev/Java

| Source | URL | Tier | Notes |
|--------|-----|:----:|-------|
| Java Language and Virtual Machine Specifications (JLS, JVMS) | https://docs.oracle.com/javase/specs/ | 1 | Pick the Java SE version |
| Java SE API documentation | https://docs.oracle.com/en/java/javase/ | 1 | |
| JDK Enhancement Proposals (JEPs) | https://openjdk.org/jeps/0 | 1 | Check status and release: preview features differ from final ones |

## Dev/JavaScript

| Source | URL | Tier | Notes |
|--------|-----|:----:|-------|
| ECMAScript specification (living draft) | https://tc39.es/ecma262/ | 1 | Yearly editions: https://262.ecma-international.org/ |
| TC39 proposals | https://github.com/tc39/proposals | 1 | Only stage 4 proposals are part of the language |
| WHATWG HTML / DOM / Fetch | https://spec.whatwg.org/ | 1 | The browser event loop is defined in the HTML standard |
| Node.js API documentation | https://nodejs.org/docs/latest/api/ | 1 | Choose the version |
| MDN Web Docs | https://developer.mozilla.org/ | 2 | Browser-compatibility tables |

## Dev/TypeScript

| Source | URL | Tier | Notes |
|--------|-----|:----:|-------|
| TypeScript documentation (Handbook, reference) | https://www.typescriptlang.org/docs/ | 1 | There is no maintained formal specification; the official docs and release notes are the reference |
| TSConfig reference | https://www.typescriptlang.org/tsconfig | 1 | Many behaviours depend on compiler flags |
| Release notes | https://www.typescriptlang.org/docs/handbook/release-notes/overview.html | 1 | |

## Dev/Rust

| Source | URL | Tier | Notes |
|--------|-----|:----:|-------|
| The Rust Reference | https://doc.rust-lang.org/reference/ | 1 | |
| The Rust Programming Language (the Book) | https://doc.rust-lang.org/book/ | 1 | |
| Standard library documentation | https://doc.rust-lang.org/std/ | 1 | |
| The Rustonomicon | https://doc.rust-lang.org/nomicon/ | 1 | `unsafe`, data races vs race conditions |
| The Rust Edition Guide | https://doc.rust-lang.org/edition-guide/ | 1 | Edition-dependent behaviour |

## DevOps

| Source | URL | Tier | Notes |
|--------|-----|:----:|-------|
| Kubernetes documentation | https://kubernetes.io/docs/ | 1 | Version-specific; check the feature state (alpha/beta/stable) and API removals |
| Docker documentation | https://docs.docker.com/ | 1 | |
| Terraform documentation | https://developer.hashicorp.com/terraform/docs | 1 | OpenTofu (fork) has its own docs: https://opentofu.org/docs/ |
| Linux man pages | https://man7.org/linux/man-pages/ | 1 | GNU and BSD/macOS tools differ |
| Git documentation | https://git-scm.com/docs | 1 | |
| GNU Bash manual | https://www.gnu.org/software/bash/manual/ | 1 | |
| Prometheus documentation | https://prometheus.io/docs/ | 1 | |
| Cloud vendor docs | https://docs.aws.amazon.com/ · https://cloud.google.com/docs · https://learn.microsoft.com/azure/ | 1 | |
| Google SRE books | https://sre.google/books/ | 2 | Practices: attribute them to Google |

## IS (Information Security)

| Source | URL | Tier | Notes |
|--------|-----|:----:|-------|
| OWASP projects (Top 10, ASVS, WSTG) | https://owasp.org/ | 1 | Categories and numbering change between Top 10 editions: cite the edition |
| OWASP Cheat Sheet Series | https://cheatsheetseries.owasp.org/ | 1 | |
| NIST Computer Security Resource Center (SP 800 series, CSF) | https://csrc.nist.gov/ | 1 | Check for superseding revisions |
| MITRE CWE / ATT&CK / CAPEC | https://cwe.mitre.org/ · https://attack.mitre.org/ · https://capec.mitre.org/ | 1 | |
| CVE / NVD | https://www.cve.org/ · https://nvd.nist.gov/ | 1 | |
| CIS Controls and Benchmarks | https://www.cisecurity.org/ | 1–2 | Some downloads need registration |

## QA

| Source | URL | Tier | Notes |
|--------|-----|:----:|-------|
| ISTQB syllabi | https://www.istqb.org/ | 1 | Cite syllabus and version: wording changes between versions |
| ISTQB Glossary | https://glossary.istqb.org/ | 1 | |
| ISO/IEC/IEEE 29119 | https://www.iso.org/ | 1 | Paywalled |
| Test tool documentation | https://playwright.dev/docs · https://www.selenium.dev/documentation/ · https://docs.pytest.org/ · https://junit.org/ | 1 | |

## BA / SA

| Source | URL | Tier | Notes |
|--------|-----|:----:|-------|
| BABOK Guide (IIBA) | https://www.iiba.org/ | 1 | Paywalled; cite edition and section |
| BPMN specification (OMG) | https://www.omg.org/spec/BPMN/ | 1 | Free |
| UML specification (OMG) | https://www.omg.org/spec/UML/ | 1 | Free |
| ISO/IEC/IEEE 29148 (requirements engineering) | https://www.iso.org/ | 1 | Paywalled |
| HTTP Semantics, RFC 9110 | https://www.rfc-editor.org/rfc/rfc9110 | 1 | |
| Fielding's dissertation (origin of REST) | https://ics.uci.edu/~fielding/pubs/dissertation/top.htm | 1 | |
| OpenAPI Specification | https://spec.openapis.org/ | 1 | Cite the version |
| JSON Schema | https://json-schema.org/specification | 1 | |
| AsyncAPI | https://www.asyncapi.com/docs/reference/specification/latest | 1 | |
| C4 model | https://c4model.com/ | 1 | |

## PM / PO

| Source | URL | Tier | Notes |
|--------|-----|:----:|-------|
| The Scrum Guide | https://scrumguides.org/ | 1 | Official translations exist; cite the edition |
| Manifesto for Agile Software Development | https://agilemanifesto.org/ | 1 | |
| The Kanban Guide | https://kanbanguides.org/ | 1 | |
| PMI: PMBOK Guide, PMI Lexicon | https://www.pmi.org/ | 1 | PMBOK is paywalled, and editions differ fundamentally: cite the edition |

## DA

| Source | URL | Tier | Notes |
|--------|-----|:----:|-------|
| PostgreSQL documentation | https://www.postgresql.org/docs/current/ | 1 | The SQL standard (ISO/IEC 9075) is paywalled: cite vendor docs and name the dialect |
| SQLite documentation | https://www.sqlite.org/docs.html | 1 | |
| pandas documentation | https://pandas.pydata.org/docs/ | 1 | Behaviour changes between versions: state the version |
| NIST/SEMATECH e-Handbook of Statistical Methods | https://www.itl.nist.gov/div898/handbook/ | 1–2 | |
| ASA Statement on p-Values (Wasserstein & Lazar, 2016) | https://doi.org/10.1080/00031305.2016.1154108 | 1–2 | |
| OpenIntro Statistics | https://www.openintro.org/book/os/ | 2 | Free textbook |

## Not acceptable as evidence

- LLM output, including your own earlier answers.
- Quiz-dump and flashcard sites: their answer keys are frequently wrong, which is part of why this project exists.
- Content farms, unsourced blog posts, and sites that rewrite official docs without review.
- Forum answers without references (they may point you to a real source; cite that source instead).
