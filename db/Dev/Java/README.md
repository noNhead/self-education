---
key: java
title: Java Developer
lang: en
status: in-progress
description: "From your first program to a senior role in fintech: the Java language, Spring Boot, databases, Kafka, concurrency, the JVM and how payment systems work. Each topic is marked junior, middle or senior."
---

# Java Developer

From your first program to a senior role in fintech: the Java language, Spring Boot, databases, Kafka, concurrency, the JVM and how payment systems work. Each topic is marked junior, middle or senior.

The roadmap is built from what fintech employers ask for and what their interviews test; the reasoning and sources are in [docs/research/java-roadmap.md](../../../docs/research/java-roadmap.md). Baseline: Java 21 LTS, with Java 25 changes noted.

## How to use it

- Go through the stages in order. Inside a stage, the topics build on each other.
- Aiming for a first job? Do every **Junior** topic first, then come back for **Middle** and **Senior**.
- *Optional* topics can wait until you need them.

## Roadmap

### 01 · Java basics

Write, compile and run small programs, and read other people's code.

| Topic | Level |
|-------|-------|
| [How Java runs: JDK, JVM and bytecode](01-basics/how-java-runs/) | Junior |
| [Variables, primitive and reference types](01-basics/variables-and-types/) | Junior |
| [Operators and control flow](01-basics/operators-and-control-flow/) | Junior |
| [Strings and text](01-basics/strings/) | Junior |
| [Arrays](01-basics/arrays/) | Junior |
| [Methods and parameter passing](01-basics/methods/) | Junior |

### 02 · Object-oriented Java

Model a problem with classes, interfaces and immutable values.

| Topic | Level |
|-------|-------|
| [Classes and objects](02-oop/classes-and-objects/) | Junior |
| [Encapsulation, packages and access modifiers](02-oop/encapsulation-and-packages/) | Junior |
| [Inheritance and polymorphism](02-oop/inheritance-and-polymorphism/) | Junior |
| [Interfaces and abstract classes](02-oop/interfaces-and-abstract-classes/) | Junior |
| [equals(), hashCode() and toString()](02-oop/equals-hashcode-tostring/) | Junior |
| [Records, enums and sealed types](02-oop/records-enums-sealed/) | Junior |
| [Immutable objects](02-oop/immutability/) | Middle |
| [Design principles: SOLID](02-oop/solid/) | Middle |

### 03 · Core APIs

Use the standard library instead of reinventing it.

| Topic | Level |
|-------|-------|
| [Exceptions](03-core-apis/exceptions/) | Junior |
| [Generics](03-core-apis/generics/) | Middle |
| [Collections: List, Set, Map and Queue](03-core-apis/collections/) | Junior |
| [How HashMap, ArrayList and TreeMap work](03-core-apis/collections-internals/) | Middle |
| [Lambdas, functional interfaces and streams](03-core-apis/lambdas-and-streams/) | Junior |
| [Numbers and money: BigDecimal and rounding](03-core-apis/bigdecimal-and-money/) | Junior |
| [Date and time: java.time and time zones](03-core-apis/date-and-time/) | Middle |
| [Pattern matching: instanceof, switch and records](03-core-apis/pattern-matching/) | Middle |
| [Files and I/O](03-core-apis/files-and-io/) | Junior · optional |

### 04 · Algorithms for interviews

Solve typical interview problems and explain their cost.

| Topic | Level |
|-------|-------|
| [Time and space complexity](04-algorithms/complexity/) | Junior |
| [Arrays, strings and two pointers](04-algorithms/arrays-and-strings/) | Junior |
| [Hash maps and sets in problems](04-algorithms/hashing/) | Junior |
| [Sorting and binary search](04-algorithms/sorting-and-searching/) | Junior |
| [Stacks, queues and heaps](04-algorithms/stacks-queues-heaps/) | Middle |
| [Trees and graphs](04-algorithms/trees-and-graphs/) | Middle |
| [Live coding: solving out loud](04-algorithms/live-coding/) | Middle |

### 05 · Tooling and testing

Build, test and version code the way a team does.

| Topic | Level |
|-------|-------|
| [Git](05-tooling/git/) | Junior |
| [Maven and Gradle](05-tooling/maven-and-gradle/) | Junior |
| [Unit testing with JUnit 5](05-tooling/junit/) | Junior |
| [Test doubles with Mockito](05-tooling/mockito/) | Junior |
| [Integration tests and Testcontainers](05-tooling/integration-testing/) | Middle |
| [Debugging and logging](05-tooling/debugging-and-logging/) | Junior |

### 06 · Databases and SQL

Store data safely and query it efficiently.

| Topic | Level |
|-------|-------|
| [SQL: queries, joins and aggregation](06-databases/sql-basics/) | Junior |
| [Schema design and normalization](06-databases/schema-design/) | Junior |
| [Indexes and query plans](06-databases/indexes-and-query-plans/) | Middle |
| [Transactions, ACID and isolation levels](06-databases/transactions-and-isolation/) | Middle |
| [Locking: optimistic and pessimistic](06-databases/locking/) | Middle |
| [JDBC and connection pools](06-databases/jdbc/) | Junior |
| [JPA and Hibernate](06-databases/jpa-and-hibernate/) | Middle |
| [Schema migrations with Flyway or Liquibase](06-databases/migrations/) | Junior |
| [Caching and Redis](06-databases/caching-and-redis/) | Middle |

### 07 · Spring and web services

Build and secure production REST services with Spring Boot.

| Topic | Level |
|-------|-------|
| [HTTP and REST](07-spring/http-and-rest/) | Junior |
| [Spring core: IoC and dependency injection](07-spring/spring-core/) | Junior |
| [Spring Boot: auto-configuration and properties](07-spring/spring-boot/) | Junior |
| [REST controllers, validation and errors](07-spring/spring-mvc/) | Junior |
| [Spring Data JPA](07-spring/spring-data/) | Junior |
| [Transactions in Spring: @Transactional](07-spring/spring-transactions/) | Middle |
| [Spring Security](07-spring/spring-security/) | Middle |
| [How Spring works inside](07-spring/spring-internals/) | Senior |
| [API contracts: OpenAPI and versioning](07-spring/api-contracts/) | Middle · optional |

### 08 · Concurrency

Write correct concurrent code and explain why it is correct.

| Topic | Level |
|-------|-------|
| [Threads and their lifecycle](08-concurrency/threads/) | Middle |
| [synchronized, locks and deadlocks](08-concurrency/synchronization/) | Middle |
| [The Java Memory Model](08-concurrency/java-memory-model/) | Senior |
| [Executors, thread pools and CompletableFuture](08-concurrency/executors-and-futures/) | Middle |
| [Concurrent collections and atomics](08-concurrency/concurrent-collections/) | Middle |
| [Virtual threads](08-concurrency/virtual-threads/) | Middle |
| [Designing thread-safe services](08-concurrency/thread-safe-design/) | Senior |

### 09 · JVM and performance

Understand what runs your code and find out why it is slow.

| Topic | Level |
|-------|-------|
| [JVM memory: heap, stack and metaspace](09-jvm/memory-areas/) | Middle |
| [Garbage collection and choosing a collector](09-jvm/garbage-collection/) | Senior |
| [Custom class loaders, isolation and leaks](09-jvm/class-loaders/) | Senior |
| [JIT optimizations: inlining, escape analysis and intrinsics](09-jvm/jit-optimizations/) | Senior · optional |
| [Profiling: JFR, thread dumps and heap dumps](09-jvm/profiling/) | Senior |
| [Microbenchmarks with JMH](09-jvm/benchmarking/) | Senior · optional |

### 10 · Distributed systems and messaging

Build services that talk to each other reliably.

| Topic | Level |
|-------|-------|
| [Monolith and microservices](10-distributed/microservices/) | Middle |
| [Synchronous and asynchronous communication](10-distributed/service-communication/) | Middle |
| [Kafka: topics, partitions and consumer groups](10-distributed/kafka/) | Middle |
| [Delivery semantics and idempotent consumers](10-distributed/delivery-semantics/) | Senior |
| [Transactional outbox and sagas](10-distributed/outbox-and-sagas/) | Senior |
| [Consistency and distributed transactions](10-distributed/consistency/) | Senior |
| [Timeouts, retries and circuit breakers](10-distributed/resilience/) | Middle |

### 11 · Fintech domain

Build software that moves money correctly and passes an audit.

| Topic | Level |
|-------|-------|
| [How card payments work](11-fintech/card-payments/) | Middle |
| [Idempotent APIs and idempotency keys](11-fintech/idempotent-apis/) | Middle |
| [Double-entry ledgers and balances](11-fintech/double-entry-ledger/) | Senior |
| [Reconciliation and settlement](11-fintech/reconciliation-and-settlement/) | Senior |
| [Security and compliance: PCI DSS, SCA and audit](11-fintech/security-and-compliance/) | Senior |
| [Limits, risk and fraud checks](11-fintech/limits-and-fraud/) | Senior · optional |

### 12 · Production and operations

Ship, run and observe services in production.

| Topic | Level |
|-------|-------|
| [Docker](12-production/docker/) | Junior |
| [Kubernetes for developers](12-production/kubernetes/) | Middle |
| [CI/CD pipelines](12-production/ci-cd/) | Middle |
| [Logs, metrics and traces](12-production/observability/) | Middle |
| [Incidents, on-call and postmortems](12-production/incidents/) | Senior |

### 13 · System design and architecture

Design systems and defend the trade-offs, in an interview and at work.

| Topic | Level |
|-------|-------|
| [The system design interview](13-design/system-design-interview/) | Middle |
| [Scaling data: replication, partitioning and caching](13-design/scaling-data/) | Senior |
| [Domain-driven design](13-design/domain-driven-design/) | Senior |
| [Event-driven architecture, event sourcing and CQRS](13-design/event-driven-and-cqrs/) | Senior |
| [Designing a payment system](13-design/payment-system-design/) | Senior |

### 14 · Working as a senior engineer

Lead projects, raise the team's level and own the outcome.

| Topic | Level |
|-------|-------|
| [Design documents and ADRs](14-senior/design-documents/) | Senior |
| [Code review](14-senior/code-review/) | Senior |
| [Leading a project and mentoring](14-senior/leading-and-mentoring/) | Senior |
| [Behavioural interviews](14-senior/behavioral-interview/) | Senior |

94 topics: 36 junior, 34 middle, 24 senior.
