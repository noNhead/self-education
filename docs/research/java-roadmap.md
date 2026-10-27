# Java track: from junior to fintech senior

> **What this is:** the research behind the Java track roadmap in [db/Dev/Java](../../db/Dev/Java/README.md): which stages and topics a Java backend developer needs, from a first job to a senior role at a fintech company, judged by what employers ask for and what interviews test.
> **Date:** 2026-10-25. Versions, postings and interview formats change; re-check this note at least yearly.
> **Evidence levels:** **[P]** primary source opened for this note (official docs, a company's own framework, a full job posting). **[S]** seen only as a search-engine summary or third-party report; treat as indicative, not verified.

## 1. Findings

### 1.1 Platform baseline

- OpenJDK ships a feature release every six months. JDK 21 reached GA on 2023-09-19, JDK 25 on 2025-09-16, and JDK 27 on 2026-09-15; JDK 28 is in development. **[P]** [S1]
- Java 25, 21 and 17 are long-term-support (LTS) versions, available until at least Sep 2031, Dec 2029 and Oct 2027 respectively (Eclipse Temurin). Java 27 is not LTS. **[P]** [S2]
- Spring Boot 4.1.2 requires at least Java 17, works with versions up to Java 27, and needs Spring Framework 7.0.10 or later. **[P]** [S3]
- Postings ask for "Java 17+" (MTS Bank) **[P]** [S5]; a Revolut engineering article reportedly mentions Java 21 **[S]** [S9].
- Notable features by release, for "since version" notes in lessons: virtual threads, pattern matching for `switch`, record patterns and sequenced collections are final in JDK 21 **[P]** [S6]; compact source files and instance main methods, module import declarations, flexible constructor bodies and scoped values are final in JDK 25 **[P]** [S7].

**Decision:** teach on **Java 21 LTS** as the baseline and mark Java 25 features where they change what a learner writes. A lesson whose examples need nothing newer can declare `applies_to: Java SE 17+` and run its examples on 17.

### 1.2 What fintech employers ask for

| Posting | Evidence | Stack and requirements |
|---------|----------|------------------------|
| Senior Java Developer, banking and payment systems project (OGD Solutions, posted 2026-09-08) | **[P]** [S4] | Java, Spring Boot, Kafka, REST and SOAP integrations, PostgreSQL, S3; distributed systems and integrations; mandatory banking / payments / fintech experience. Preferred: transaction processing or payment flows, high-load systems, event-driven architecture. |
| Lead Java developer, contactless payments product (MTS Bank, archived 2026-08-13) | **[P]** [S5] | Java 17+, Spring Boot, Kafka, PostgreSQL, Kubernetes, GitLab CI; microservices; two or more years of **profiling** Java applications; understanding of **Spring internals**; choosing architecture patterns; **incident analysis**; code review. 3–6 years of experience. |
| Several senior Java postings, mostly EU fintech (search summary) | **[S]** [S8] | Same core (Java, Spring Boot, Kafka, PostgreSQL); one asks for Kafka consumer-group design, delivery semantics and partition tuning; one for Redis-based idempotency keys and distributed locks; Docker, Kubernetes, CI/CD; Grafana, Prometheus, OpenTelemetry. |
| Revolut Java teams (search summary of the company's blog) | **[S]** [S9] | Java 21, PostgreSQL via jOOQ, Redis, Kubernetes, DDD and CQRS. |
| T-Group (T-Bank) Java vacancies (search summary) | **[S]** [S10] | Spring Boot, Kafka, PostgreSQL, Docker; another lists Java and Kotlin, Spring (Data, Web, Boot, Cloud, Security), Kafka, Oracle, PostgreSQL, Kubernetes. |

The common core across all of them: **Java + Spring Boot + PostgreSQL + Kafka**, deployed as microservices on Kubernetes. Senior postings add production depth (profiling, incidents, observability), distributed-systems design, and payment-domain experience.

### 1.3 What "senior" means at a fintech

Monzo, a UK bank, publishes its engineering progression framework (v4.0, status "Live", updated 2025-02-13) **[P]** [S11]. It is language-agnostic ("it should not matter which programming language you choose to use"), so it describes seniority rather than Java skills:

- Levels run from Associate Software Engineer (Level 10) through Engineer I–III (20–40), Senior Engineer (50), Staff Engineer (60), to Senior Staff (70) and Principal (80). Levels are cumulative.
- "Impact is the main driver for progression"; scope grows with level, from tasks (Engineer II) to a project or feature (Engineer III) to "large or complex projects and features" (Senior).
- Engineer III is already expected to own a feature end to end, mentor, find gaps in observability, and be "a trusted problem solver" in incidents.
- A Senior Engineer can "independently lead on the design and implementation of complex features", and "good documentation, alerts and runbooks are inherently linked with their delivery". Seniors can be tech leads or domain experts, for example in "a particular technology such as Kafka".

So "fintech senior" is not only more Java knowledge. It is owning the design, production behaviour and incidents of systems that move money, and raising the level of the team.

### 1.4 How interviews are structured

Only candidate reports and third-party guides were available (both companies' own pages blocked automated access), so this is **[S]** evidence [S9][S12][S13]:

- An online assessment: an algorithm task, often an SQL query, sometimes a small API task.
- Live coding or pair programming.
- Java depth questions, especially concurrency and memory.
- System design, often with a payments flavour (one report: design a system for temporary debit cards).
- Behavioural or values interviews.

T-Bank guides describe algorithm, platform (Java/Kotlin/Go) and system design sections, with system design reportedly mandatory in 2026 [S13].

## 2. Level expectations (synthesis)

| | Junior | Middle | Senior (fintech) |
|---|--------|--------|------------------|
| **Scope** | Well-defined tasks with support | Features end to end, independently | Large or ambiguous projects; sets direction for a team or domain |
| **Java** | Language, OOP, collections, exceptions, streams | Generics, collection internals, concurrency basics, Java 21 features | Java Memory Model, JVM and GC behaviour, profiling and tuning |
| **Data** | SQL, JDBC, basic JPA | Transactions and isolation, indexes, locking, N+1 | Consistency across services, ledgers, reconciliation |
| **Services** | Spring Boot REST service with tests | Spring internals, security, messaging with Kafka | Distributed-systems design: idempotency, outbox, sagas, delivery semantics |
| **Production** | Git, build tools, logs | Docker, CI/CD, metrics and traces | Incidents, on-call, runbooks, capacity and performance |
| **Interview** | Algorithms, Java core, SQL | + Spring, concurrency, design of a service | + system design of a payment system, past incidents and decisions |

## 3. The roadmap

Fourteen stages; each topic has a level, so a learner can stop at the level they are aiming for. The authoritative list, with outcomes, is the track README and its topic stubs in [db/Dev/Java](../../db/Dev/Java/README.md).

| # | Stage | Why it is there |
|---|-------|-----------------|
| 01 | Java basics | Everyone starts here; first interview questions |
| 02 | Object-oriented Java | Core of every Java interview |
| 03 | Core APIs | Daily work; collections and streams are interview staples; `BigDecimal` matters from day one in fintech |
| 04 | Algorithms for interviews | Online assessments and live coding [S12][S13] |
| 05 | Tooling and testing | Expected of any production developer |
| 06 | Databases and SQL | PostgreSQL is in every posting; transactions are critical where money moves |
| 07 | Spring and web services | Spring Boot is in every posting; Spring internals asked at senior [S5] |
| 08 | Concurrency | Interview depth area [S9]; high-load services |
| 09 | JVM and performance | Profiling required at senior [S5] |
| 10 | Distributed systems and messaging | Kafka in every posting; delivery semantics and idempotency [S8] |
| 11 | Fintech domain | Mandatory domain experience in senior postings [S4] |
| 12 | Production and operations | Kubernetes, CI/CD, observability, incidents [S5][S8][S11] |
| 13 | System design and architecture | A system design round at senior level [S12][S13] |
| 14 | Working as a senior engineer | Scope, mentoring, design docs, code review [S11] |

## 4. Open decisions

1. **Kotlin.** Several fintech employers use Java and Kotlin side by side [S10]. Add a "Kotlin for Java developers" stage, or a separate track?
2. **Reactive programming** (Spring WebFlux, Project Reactor) is left out: it did not appear in the opened postings, and virtual threads reduce the need for it. Revisit if postings show demand.
3. **Database flavour.** PostgreSQL is the default; Oracle appears in some bank postings [S10]. Teach SQL on PostgreSQL and note dialect differences?
4. **Regulation.** The fintech stage covers widely applicable standards (PCI DSS, strong customer authentication, audit trails). Region-specific regulation (EU, UK, Russia) needs a decision about audience.
5. **Algorithm depth.** The stage targets interview-level problems, not competitive programming.

## Sources

- **S1.** OpenJDK, JDK Project (release list). https://openjdk.org/projects/jdk/ — accessed 2026-10-25.
- **S2.** Eclipse Adoptium, Support (Temurin LTS versions and availability). https://adoptium.net/support/ — accessed 2026-10-25.
- **S3.** Spring Boot reference, System Requirements (4.1.2). https://docs.spring.io/spring-boot/system-requirements.html — accessed 2026-10-25.
- **S4.** OGD Solutions, Senior Java Developer (banking and payment systems), DOU. https://jobs.dou.ua/companies/ogd-solutions/vacancies/372604/ — posted 2026-09-08, inactive when accessed 2026-10-25.
- **S5.** MTS Bank, Ведущий Java-разработчик (contactless payments), hh.ru. https://hh.ru/vacancy/135185254 — archived 2026-08-13, accessed 2026-10-25.
- **S6.** OpenJDK, JDK 21 (features). https://openjdk.org/projects/jdk/21/ — accessed 2026-10-25.
- **S7.** OpenJDK, JDK 25 (features). https://openjdk.org/projects/jdk/25/ — accessed 2026-10-25.
- **S8.** Web search summary of senior Java fintech postings (pracuj.pl, justjoin.it, djinni.co, helmes.com, dou.ua), 2026-10-25. Indicative only.
- **S9.** Revolut, "How to ace your Java interview at Revolut", https://www.revolut.com/blog/post/how-to-ace-your-java-interview-at-revolut/ — blocked automated access (HTTP 403); content known only from search summaries.
- **S10.** Web search summary of T-Group / T-Bank Java vacancies on career.habr.com, 2026-10-25. Indicative only.
- **S11.** Monzo, Engineering Progression Framework v4.0. https://monzo.com/documents/engineering-progression-framework-v4-0.pdf — accessed 2026-10-25.
- **S12.** Candidate reports and interview guides for Revolut and Wise (dataford.io, Glassdoor, jointaro.com) via web search, 2026-10-25. Indicative only.
- **S13.** enigmai.ru, guides to backend interviews at T-Bank (third party), via web search, 2026-10-25. Indicative only.
