---
id: java.oop.classes-and-objects
checked_at: 2026-10-27
checked_by: verify-content (claude-opus-5-5)
result: pass
files:
  - path: README.md
    revision: "uncommitted (repository has no commits yet)"
    status: draft -> verified
  - path: questions.md
    revision: "uncommitted (repository has no commits yet)"
    status: draft -> verified
  - path: README.ru.md
    revision: "uncommitted (repository has no commits yet)"
    status: draft -> verified
  - path: questions.ru.md
    revision: "uncommitted (repository has no commits yet)"
    status: draft -> verified
counts:
  claims: 118
  verified: 118
  blocking: 0
  advisories: 7
  code_blocks: 51
  questions: 17
---

# Verification ledger: Classes and objects

## Summary

- Result: **PASS** (Fix mode: the findings below were fixed during the run and the changed text re-verified).
- Checked: 118 claim rows in README.md (some rows bundle atomic claims checked against one passage); 17 questions (key, every option, every explanation); 51 code blocks (37 non-Mermaid and 3 Mermaid in README.md; 17 non-YAML in questions.md, of which 4 programs and 7 compile checks were executed); 2 translations.
- Blocking findings: 0 (11 found and fixed, see below). Advisories: 7.
- Blind solve: a subagent received only the stems and options (keys, explanations and metadata stripped), answered all 17 items with JLS/API sources and JDK 17.0.11 runs, and matched every key. Its one wording flag (`identity-checks`) is fixed (fix 10).
- Every runnable block was executed on Temurin 17.0.11+9 after the last edit and matched exactly (allocation figures: see advisories). Compile-error blocks were compiled and the messages matched byte for byte.
- `check_mermaid.py`: 3/3 diagrams render in both README.md and README.ru.md. `check_questions.mjs`: 0 errors, 0 warnings. `extract_units.py`: 0 undefined and 0 unused footnotes in all four files.
- Not checked / residual risk:
  - Only JDK 17 is installed (no Docker daemon). JDK 18+ claims (no `this$0` for unused outer references, Serializable exception), the JDK 21 `-Xlint:this-escape` lint and the JDK 25 flexible constructor bodies rest on the JDK 18 release notes, JDK-8271623, the JDK 21 javac page, JDK-8015831 and JEP 513, not on execution. JDK 17's rejection of `-Xlint:this-escape` was executed.
  - The two JDK 25 / fix snippets (`Reminder`, `Quoter.create`, `Transfer` with statements before `super()`) are marked `<!-- snippet -->` and were not compiled.

## Blocking findings

None.

## Fixed in this run

| # | Location (before fix) | First-pass verdict | Claim (as written) | What is actually true | Evidence | Fix applied |
|---|----------|---------|--------------------|-----------------------|----------|---------------|
| 1 | README.md Why it matters | ❌ WRONG | "every value that is not a primitive is an object created from one [class]" | Reference values are references or `null`; arrays are not created from a class declaration | [JLS §4.3.1](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.3.1) | "most of the data they work with lives in objects created from them" |
| 2 | README.md TL;DR, §Memory leaks, misconception "inner object" | 🕓 UNSCOPED | "javac stores the reference in a synthetic field"; "Every inner object holds a strong reference to its outer object" | Since JDK 18 javac omits unused `this$` fields, except for Serializable subclasses | [JDK 18 release notes](https://www.oracle.com/java/technologies/javase/18-relnote-issues.html), [JDK-8271623](https://bugs.openjdk.org/browse/JDK-8271623) | Scoped: "since JDK 18 only when the inner class uses it or is serializable"; "javac 17 stores" |
| 3 | README.md §Fields | ✏️ IMPRECISE | "a blank final ... every constructor must assign it" | It must be definitely assigned at the end of every constructor; a constructor starting with `this(...)` counts as assigning it | [JLS §8.3.1.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.3.1.2), [§16.9](https://docs.oracle.com/javase/specs/jls/se21/html/jls-16.html#jls-16.9) | Rewritten with the definite-assignment rule and §16.9 citation |
| 4 | README.md TL;DR, §Allocation | 💬 OPINION / ❓ UNVERIFIED | "Allocation on HotSpot is usually a fast thread-local pointer bump"; "most objects are allocated in a TLAB"; "Allocation itself is cheap; the cost comes later" | The glossary says TLAB allocation is fast and has a few-instruction fast path; no source for "most"/"usually" | [HotSpot Glossary: TLAB](https://openjdk.org/groups/hotspot/docs/HotSpotGlossary.html) | Glossary wording ("tries to bump a high-water mark"); "HotSpot has a fast thread-local allocation path" |
| 5 | README.md §Allocation | ❓ UNVERIFIED | "the HotSpot server compiler (C2)" | The VM guide says "Java HotSpot Server Compiler"; the glossary's C2 entry does not call it the server compiler | [VM guide: Escape Analysis](https://docs.oracle.com/en/java/javase/21/vm/java-hotspot-virtual-machine-performance-enhancements.html) | "the Java HotSpot Server Compiler" |
| 6 | README.md §Static members, §Nested classes table, §How to choose, §Memory leaks fix | 💬 OPINION | "makes the instance form misleading"; "Typical use" column; "Use a static nested class unless..."; "remove listeners ... no compiler change can know that" | Recommendations without an attributed source | [javac `-Xlint:static`](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-Xlint-custom), JLS §6.3, §14.3, §8.1.1.4 | Replaced by facts: the `-Xlint:static` warning; a "Has a name" column; consequences of having no enclosing instance; the JDK 18 change does not help code that uses the outer instance |
| 7 | README.md §Publishing this | ✏️ IMPRECISE | "The Java memory model guarantees that an object is completely initialized when its constructor finishes"; "it does not reproduce in a debugger" | JLS 17.5 *considers* an object completely initialized then and guarantees `final` values only to threads that see the reference afterwards; the debugger claim has no source | [JLS §17.5](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.5) | JLS wording, quote of "an incorrectly published reference"; debugger claim removed |
| 8 | README.md §JDK 25, §Finalizers | ✏️ IMPRECISE | "they can assign its fields"; "Java has no destructors"; "use the cleaner API ... for long-lived objects that hold native resources" | JEP 513 allows assignments only to same-class fields without initializers; the other two were unsourced or unattributed | [JEP 513](https://openjdk.org/jeps/513), [JEP 421](https://openjdk.org/jeps/421) | Exception stated exactly; destructor sentence removed; alternatives attributed to JEP 421 |
| 9 | README.md §Capture (B22/B23) | ▶️ CODE-FAIL | The snippet showed a method without its class while the error text came from the full file (different indentation) | Output must match the shown code | execution | Snippet replaced by the full `Capture.java`; the message now matches byte for byte |
| 10 | questions.md `identity-checks` stem | ✏️ IMPRECISE | "it does **not** override `equals`" | A superclass override or a record would change (c) and (d); flagged by the blind solve | [Object.equals](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#equals(java.lang.Object)) | "an ordinary class ... Neither `Customer` nor any of its superclasses overrides `equals`" |
| 11 | questions.md `growing-listeners` stem | ❌ WRONG (key unsupported) | The constructor parameter was named `id`, like the field, so the listener captured the parameter, not `this` | With JDK 18+ javac the listener would then not store the enclosing instance, so (a) would be false on newer JDKs | [JLS §15.8.3](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.8.3), [JDK 18 release notes](https://www.oracle.com/java/technologies/javase/18-relnote-issues.html) | Parameter renamed `sessionId`; explanation says the listener reads the field |

## Advisories

- `README.md` §Allocation: the default-settings figures (240–246 MB per round) vary between runs and JIT versions; the text says so and cites the "approximation" wording of the API. With `-XX:-DoEscapeAnalysis` the 480 MB figure was identical in 3 runs.
- `README.md` §Memory leaks: the histogram is an excerpt from one run of a variant program (`LeakService`, 200 reports of 1 MB); the text labels it as such. Instance counts of the two application classes are deterministic; the JDK lines are not.
- `README.md` §Memory leaks, §OuterRef: reading `this$0` by reflection depends on javac's naming, which the serialization specification calls implementation dependent; the text attributes the name to javac.
- `README.md` §Bytecode: the `javap -c` output is an excerpt (marked with `...`); the shown lines are verbatim from JDK 17.
- `README.md` §Initialization order: the `InitOrder` example (≈45 lines) exceeds the skill's ~25-line guideline; kept because it is the runnable proof the topic requires.
- `questions.md` `growing-listeners` (a) is the longest option (length cue).
- `questions.md` `explain-object-pool` i6 (risks of pooled mutable objects) is reasoning rather than a quoted source; it is phrased as part of the model answer's judgement.

## Claims: README.md

Source keys are listed under "Sources consulted". All accessed 2026-10-26. "Exec" = executed on Temurin 17.0.11+9.

| ID | Section | Claim | Risk | Verdict | Evidence |
|----|---------|-------|------|---------|----------|
| C001 | TL;DR | A class declares fields, methods, constructors; object = instance created by `new`; every evaluation creates a fresh object | med | ✅ VERIFIED | S2 ch. 8 intro; S1 §4.3.1; S6 §15.9.4 "Every time the expression is evaluated, a fresh object is created" |
| C002 | TL;DR | Instance field once per object; static field once per class; static method has no `this` | med | ✅ VERIFIED | S2 §8.3.1.1 "exactly one incarnation"; §8.4.3.2 |
| C003 | TL;DR | Default constructor only when no constructor is declared; `this(...)` first statement until JDK 25 | high | ✅ VERIFIED | S2 §8.8.9, §8.8.7; S20 JEP 513 (Release 25) |
| C004 | TL;DR | Creation order: defaults, superclass ctor, initializers in textual order, rest of body | high | ✅ VERIFIED | S3 §12.5 steps 1–5; Exec InitOrder |
| C005 | TL;DR | Inner class = not static, incl. local and anonymous; tied to enclosing instance; synthetic field, since JDK 18 only when used or Serializable | high | ✅ VERIFIED | S2 §8.1.3; S17 release note |
| C006 | TL;DR | Escaped `this` can be seen with defaults even in final fields | high | ✅ VERIFIED | S8 §17.5; Exec RateFeed |
| C007 | TL;DR | Fast thread-local allocation path; EA can remove some allocations | med | ✅ VERIFIED | S26 TLAB; S23 Escape Analysis |
| C008 | Junior | A class declaration defines a new class; body declares fields, methods, constructors, initializers, nested classes | low | ✅ VERIFIED | S2 ch. 8 intro "The body of a class declares members ..., instance and static initializers, and constructors" |
| C009 | Junior | Object = class instance or array; `new` value is a reference to the new object | low | ✅ VERIFIED | S1 §4.3.1; S6 §15.9, §15.9.4 |
| C010 | Junior | Each object has its own copy of instance fields | low | ✅ VERIFIED | S2 §8.3.1.1 |
| C011 | Junior | Account program output | — | ✅ VERIFIED | Exec B01 |
| C012 | Junior | Diagram: one `created`, two objects with own fields | low | ✅ VERIFIED | S2 §8.3.1.1; Exec B01 |
| C013 | Junior | Instance method invoked with respect to an object, which becomes the current object | low | ✅ VERIFIED | S2 §8.4.3.2 |
| C014 | Junior | Default values 0 / false / '\u0000' / null | med | ✅ VERIFIED | S1 §4.12.5 |
| C015 | Junior | Non-final unassigned field is 0/false/null, not an error; locals get no default | low | ✅ VERIFIED | S1 §4.12.5 (fields "when it is created"); locals covered by the prerequisite lesson |
| C016 | Junior | Instance field initializer runs each creation; static once at class initialization | med | ✅ VERIFIED | S2 §8.3.2 "performed exactly once, when the class is initialized"; "each time an instance ... is created" |
| C017 | Junior | final assigned once; blank final definitely assigned at end of every constructor; `this(...)` counts | high | ✅ VERIFIED | S1 §4.12.4; S2 §8.3.1.2; S30 §16.9 "definitely assigned ... after an alternate constructor invocation" |
| C018 | Junior | final reference: same object, object can change | low | ✅ VERIFIED | S1 §4.12.4 |
| C019 | Junior | Constructor has the class name; like a method with no result; not a member; never inherited; never invoked by method invocation; invoked by `new`, explicit ctor invocations, string concatenation | med | ✅ VERIFIED | S2 §8.8 |
| C020 | Junior | Default constructor of a top level class: no parameters, body calls superclass ctor with no arguments | med | ✅ VERIFIED | S2 §8.8.9 |
| C021 | Junior | `new Payment()` after adding `Payment(long)`: javac 17 error text | — | ✅ VERIFIED | Exec B03/B04 (byte-identical) |
| C022 | Junior | `this` denotes the object for which the method was invoked or the object being constructed | low | ✅ VERIFIED | S6 §15.8.3 |
| C023 | Junior | Parameter hides the field; Wallet prints 0; javac 17 without options gives no warning | med | ✅ VERIFIED | Exec B05/B06; S1 §4.12.5 |
| C024 | Junior | With `final`, javac 17 reports `variable balanceCents might not have been initialized` | med | ✅ VERIFIED | Exec (final variant); S2 §8.3.1.2 |
| C025 | Junior | `this(...)` is an alternate constructor invocation | low | ✅ VERIFIED | S2 §8.8.7.1 |
| C026 | Junior | Java 17–24 (no preview): explicit invocation only as first statement; otherwise implicit `super()`; cycles are errors | high | ✅ VERIFIED | S2 §8.8.7 (grammar, "implicitly begins with ... super();", "compile-time error ... invoke itself"); S20 JEP 513 history (previews 22–24) |
| C027 | Junior | Constructor throwing → creation completes abruptly, no reference returned | med | ✅ VERIFIED | S3 §12.5 "completes abruptly for the same reason" |
| C028 | Junior | `Objects.requireNonNull` designed for parameter validation in methods and constructors | low | ✅ VERIFIED | S11 Objects "designed primarily for doing parameter validation in methods and constructors" |
| C029 | Junior | Static field: exactly one incarnation, possibly zero instances, incarnated at class initialization; instance variable per object | med | ✅ VERIFIED | S2 §8.3.1.1 |
| C030 | Junior | `p.origin` and `Point.origin` are one variable (JLS example) | low | ✅ VERIFIED | S2 Example 8.3.1.1-1 |
| C031 | Junior | `-Xlint:static` warns about accessing a static member through an instance | med | ✅ VERIFIED | S13 javac 21 "static: Warns about the accessing a static member using an instance"; Exec (javac 17 warning) |
| C032 | Junior | Static method: no reference to an object; `this` and unqualified instance refs disallowed | med | ✅ VERIFIED | S2 §8.4.3.2 |
| C033 | Junior | Counter javac 17 error text | — | ✅ VERIFIED | Exec B08/B09 |
| C034 | Junior | Making `count` static gives one shared count | low | ✅ VERIFIED | S2 §8.3.1.1 |
| C035 | Junior | Static initializers and static field initializers run once, in textual order | med | ✅ VERIFIED | S3 §12.4.2 step 9 "in textual order"; S2 §8.3.2 "exactly once" |
| C036 | Junior | Reference or null; many references to one object | low | ✅ VERIFIED | S1 §4.3.1 "There may be many references to the same object" |
| C037 | Junior | `==` true iff same object or both null | med | ✅ VERIFIED | S6 §15.21.3 |
| C038 | Junior | Identity program output (compiled with `-g`) | — | ✅ VERIFIED | Exec B10/B11 |
| C039 | Junior | `Object.equals` is identity | med | ✅ VERIFIED | S10 Object.equals "returns true if and only if x and y refer to the same object" |
| C040 | Junior | NPE on field access and method invocation on null | med | ✅ VERIFIED | S6 §15.11.1, §15.12.4.4 |
| C041 | Junior | Helpful NPE messages (JEP 358) enabled by default in JDK 17 and 21 | high | ✅ VERIFIED | S19 JEP 358; S12 java 21 "By default, this option is enabled"; Exec on 17 without options |
| C042 | Junior | Local name only with a local variable table, else `<localN>` | med | ✅ VERIFIED | S19 table ("otherwise "<parameter i>" or "<local i>""); Exec without `-g` printed `"<local4>"` |
| C043 | Junior | javac default: only line numbers and source file info; `-g` adds locals | med | ✅ VERIFIED | S13 javac `-g` |
| C044 | Junior | Objects in the heap, never explicitly deallocated; memory reusable once unreachable; GC reclaims | med | ✅ VERIFIED | S9 JVMS §2.5.3; S24 GC guide "considered garbage and its memory can be reused ... when it can no longer be reached" |
| C045 | Middle | Steps 1–6 of object creation incl. OOME, argument evaluation left to right | high | ✅ VERIFIED | S3 §12.5; S6 §15.9.4 |
| C046 | Middle | Diagram nodes and edges match the steps | med | ✅ VERIFIED | S3 §12.5; S6 §15.9.4 |
| C047 | Middle | InitOrder output | — | ✅ VERIFIED | Exec B12/B13 |
| C048 | Middle | Static parts once, before first object, because instance creation initializes the class | med | ✅ VERIFIED | S3 §12.4.1 "an instance of T is created"; S2 §8.7 |
| C049 | Middle | Superclass part complete before subclass initializers; textual order; initializers once with `this(...)` | high | ✅ VERIFIED | S3 §12.5 steps 2–4; Exec |
| C050 | Middle | Constructors compile to `<init>`, static initializers to `<clinit>` | med | ✅ VERIFIED | S9 JVMS §2.9.1, §2.9.2; Exec `javap -c` (`static {}`) |
| C051 | Middle | javap excerpt; initializers copied into `Payment(String)` after `Base.<init>`, absent from `Payment()` | — | ✅ VERIFIED | Exec `javap -c 'InitOrder$Payment.class'` (lines verbatim) |
| C052 | Middle | Overriding methods are used even before the object is completely initialized | high | ✅ VERIFIED | S3 §12.5 final paragraph and Example 12.5-2 |
| C053 | Middle | Dispatch output; fields seen as defaults; steps 5 and 6 had not happened | — | ✅ VERIFIED | Exec B16/B17; S1 §4.12.5 |
| C054 | Middle | Nested class kinds: member, local, anonymous | med | ✅ VERIFIED | S2 ch. 8 intro |
| C055 | Middle | Inner class definition (three kinds) | med | ✅ VERIFIED | S2 §8.1.3 |
| C056 | Middle | Table: static nested no enclosing instance; inner member given at creation; local/anonymous have one unless in static context | high | ✅ VERIFIED | S2 §8.1.1.4; S6 §15.9.2 |
| C057 | Middle | Table: local class named only in its block; anonymous has no name | med | ✅ VERIFIED | S29 JLS §6.3 (scope of a local class = rest of the block); S5 §14.3 "Unlike an anonymous class, a local class ... has a simple name"; S6 §15.9.5 |
| C058 | Middle | Member enum/record/interface and local enum/record implicitly static | med | ✅ VERIFIED | S2 §8.1.3 list; S5 §14.3 |
| C059 | Middle | Bank output | — | ✅ VERIFIED | Exec B18/B19 |
| C060 | Middle | `new Fee()` in static main works: no enclosing instance | low | ✅ VERIFIED | S2 §8.1.1.4 |
| C061 | Middle | Unqualified inner member creation in static context is an error; javac 17 message | high | ✅ VERIFIED | S6 §15.9.2; Exec NoOuter |
| C062 | Middle | `name` in inner class = enclosing instance's field; qualified this | med | ✅ VERIFIED | S2 §8.1.3 ("the variable of the corresponding lexically enclosing instance is used"); S6 §15.8.4 |
| C063 | Middle | Class files `Bank$Fee`, `Bank$Statement`, `Bank$1Letter`, `Bank$1`; binary-name rules | med | ✅ VERIFIED | Exec (`ls *.class`); S4 §13.1 |
| C064 | Middle | Since Java SE 16 inner classes may declare static members; before only constant variables | high | ✅ VERIFIED | S2 §8.1.3 "Prior to Java SE 16, an inner class could not declare static initializers, and could only declare static members that were constant variables" |
| C065 | Middle | Captured locals/params/exception params must be final or effectively final | high | ✅ VERIFIED | S2 §8.1.3; S1 §4.12.4 |
| C066 | Middle | Capture.java javac 17 message | — | ✅ VERIFIED | Exec B20/B21 (after fix 9) |
| C067 | Middle | Similar rules in lambda bodies | low | ✅ VERIFIED | S2 §8.1.3 "Similar rules on variable use apply in the body of a lambda expression" |
| C068 | Middle | Immediately enclosing instance determined at creation | med | ✅ VERIFIED | S2 §8.1.3 |
| C069 | Middle | Non-private inner member class ctor has implicit first parameter | med | ✅ VERIFIED | S2 §8.8.1; Exec `javap -p` shows `OuterRef$IgnoresOuter(OuterRef)` |
| C070 | Middle | javac 17 stores it in a synthetic field starting with `this$` | high | ✅ VERIFIED | S17 release note; Exec OuterRef |
| C071 | Middle | OuterRef output on JDK 17 | — | ✅ VERIFIED | Exec B22/B23 |
| C072 | Middle | Before JDK 18 field for every inner class; since 18 omitted when unused; Serializable not affected; decided by the compiling javac | high | ✅ VERIFIED | S17 release note (under tools/javac); S18 JDK-8271623 Fix Version 18 |
| C073 | Middle | `this` in anonymous class = anonymous object; `Outer.this`; lambda `this` = surrounding | med | ✅ VERIFIED | S6 §15.8.3 ("The value denoted by this in a lambda body ... same as ... surrounding context"), §15.8.4 |
| C074 | Middle | Static nested cannot hold an outer object by accident and can be created without one | low | ✅ VERIFIED | S2 §8.1.1.4 |
| C075 | Senior | TLAB: fast, no synchronization, few-instruction fast path bumping a high-water mark | med | ✅ VERIFIED | S26 TLAB entry |
| C076 | Senior | Weak generational hypothesis: most objects survive only a short time | med | ✅ VERIFIED | S24 "weak generational hypothesis, which states that most objects survive for only a short period of time" |
| C077 | Senior | Vast majority allocated in young gen, most die there; minor GC cost ∝ live objects; dead young gen collected quickly | med | ✅ VERIFIED | S24 Generations |
| C078 | Senior | Survivors copied between survivor spaces, may move to old gen; major collections usually much longer | med | ✅ VERIFIED | S24 ("aging", "Major collections usually last much longer than minor collections") |
| C079 | Senior | EA lets the Java HotSpot Server Compiler analyze object scope; NoEscape allocations eliminated; no stack allocation | high | ✅ VERIFIED | S23 "It does not replace a heap allocation with a stack allocation" |
| C080 | Senior | EA enabled by default; `-XX:-DoEscapeAnalysis` disables | med | ✅ VERIFIED | S12 java 21 "-XX:+DoEscapeAnalysis ... This option is enabled by default" |
| C081 | Senior | `getCurrentThreadAllocatedBytes()` returns an approximation | low | ✅ VERIFIED | S11 ThreadMXBean |
| C082 | Senior | Allocation output: 480 MB ×3 without EA; 240–246 MB with defaults | — | ✅ VERIFIED | Exec B24 (3 runs each, values as stated) |
| C083 | Senior | 20 million objects per round; 24 bytes per `Money`; about half removed | med | ✅ VERIFIED | Program logic (2 `new` × 10^7); 480,xxx,xxx / 2×10^7 ≈ 24; Exec |
| C084 | Senior | What EA removes depends on JIT and settings; illustration only | low | ✅ VERIFIED | Exec (with/without flag); S11 approximation; S23 |
| C085 | Senior | Memory leak definition | med | ✅ VERIFIED | S25 "A memory leak occurs when an application unintentionally holds references to Java objects or classes, preventing them from being garbage collected" |
| C086 | Senior | Stored outer instance keeps the outer object reachable while the inner object is reachable | med | ✅ VERIFIED | S17 release note ("may cause enclosing instances to be garbage collected sooner, if previously they were only reachable from a reference in an inner class") |
| C087 | Senior | JDK-8271623 names anonymous listeners capturing enclosing state | low | ✅ VERIFIED | S18 description |
| C088 | Senior | Reminder reads `name`, so needs `Report.this` on every version | high | ✅ VERIFIED | S17 ("the field is only generated for inner classes that reference their enclosing instance") |
| C089 | Senior | Static field belongs to its class; class unloaded only when its loader can be reclaimed | med | ✅ VERIFIED | S2 §8.3.1.1; S3 §12.7 |
| C090 | Senior | ReminderLeak output | — | ✅ VERIFIED | Exec B27/B28 |
| C091 | Senior | Leak diagram chain; leak tools show paths to GC roots | low | ✅ VERIFIED | Exec (reflection); S25 JMC "Path to GC Root" |
| C092 | Senior | Production symptoms: growing live set, full GCs reclaim little, OOME Java heap space | med | ✅ VERIFIED | S25 "Detecting a Memory Leak", GC logs, OOME detail message |
| C093 | Senior | Histogram to narrow down quickly; heap dumps "most important data" | med | ✅ VERIFIED | S25 "Heap Histograms", "Heap Dumps" |
| C094 | Senior | `jcmd GC.class_histogram`, `GC.heap_dump filename=` | med | ✅ VERIFIED | S14 jcmd 21; S25 |
| C095 | Senior | Histogram counts only reachable objects by default | med | ✅ VERIFIED | S14 "-all: (Optional) Inspects all objects, including unreachable objects (BOOLEAN, false)" |
| C096 | Senior | Histogram excerpt (200 Report, 200 Report$1, ~200 MB `[B`) | — | ✅ VERIFIED | Exec LeakService + `jcmd GC.class_histogram` (one run; labelled) |
| C097 | Senior | Histograms minutes apart show trends; MAT is one example tool | low | ✅ VERIFIED | S25 ("every two minutes"; "Eclipse Memory Analyzer Tool (MAT) and YourKit are two examples") |
| C098 | Senior | Static nested class cannot capture an enclosing instance | low | ✅ VERIFIED | S2 §8.1.1.4 |
| C099 | Senior | JDK 18 change does not help; static nested reminder stays until removed | low | ✅ VERIFIED | S17; program logic |
| C100 | Senior | Double brace = anonymous subclass with instance initializer | med | ✅ VERIFIED | S6 §15.9.5 (ClassBody declares instance initializers); S2 §8.6 |
| C101 | Senior | Headers output (`Headers$1`, `NotSerializableException: Headers`) | — | ✅ VERIFIED | Exec B32/B33 |
| C102 | Senior | Each expression declares a new anonymous class; created in instance method → enclosing instance | med | ✅ VERIFIED | S6 §15.9.5, §15.9.2; S4 §13.1 |
| C103 | Senior | HashMap implements Serializable; Serializable classes keep `this$` with JDK 18+ | high | ✅ VERIFIED | S11 HashMap "All Implemented Interfaces: Serializable"; S17 "Subclasses of java.io.Serializable are not affected" |
| C104 | Senior | Serialization spec strongly discourages serializing inner classes; implicit non-transient refs; compiler-dependent synthetic fields and names | med | ✅ VERIFIED | S21 §1.10 note |
| C105 | Senior | `javap -p` lists `val$requestId` and `this$0`; `Map.of` unmodifiable, no new class | low | ✅ VERIFIED | Exec `javap -p 'Headers$1.class'`; S11 Map "Unmodifiable Maps" |
| C106 | Senior | JLS 17.5: completely initialized when ctor finishes; guarantee for threads seeing the reference afterwards; usage model (two rules) | high | ✅ VERIFIED | S8 §17.5 |
| C107 | Senior | RateFeed output; final field read as null | — | ✅ VERIFIED | Exec B34/B35; S1 §4.12.5 |
| C108 | Senior | JLS describes a thread that saw "an incorrectly published reference" and the default value of a final field | high | ✅ VERIFIED | S8 §17.5 (final-field-safe context paragraph) |
| C109 | Senior | Escape routes: listener/executor; static field / shared collection (JLS §15.9.4 `head = this`); overridable call; inner object created in ctor | med | ✅ VERIFIED | S8 §17.5; S6 Example 15.9.4-1; S3 §12.5; S6 §15.9.2 |
| C110 | Senior | JDK 21 javac `this-escape` lint, its scope (subclass outside module/package; final and non-public classes no warning) | high | ✅ VERIFIED | S13 javac 21 `-Xlint` keys |
| C111 | Senior | Added in JDK 21; JDK 17 javac rejects `-Xlint:this-escape` | high | ✅ VERIFIED | S16 JDK-8015831 Fix Version 21; javac 20 page has no `this-escape`; S15 javac 17 page has none; Exec "invalid flag" |
| C112 | Senior | JEP 513: statements before `super(...)`/`this(...)`; no use of the instance except assigning same-class fields without initializers | high | ✅ VERIFIED | S20 "Early construction contexts" |
| C113 | Senior | Finalizer purpose; timing and thread unspecified | med | ✅ VERIFIED | S3 §12.6 |
| C114 | Senior | JEP 421 deprecated finalization for removal in JDK 18; as of SE 21 finalization may be disabled | high | ✅ VERIFIED | S22 JEP 421 (Release 18); S3 §12.6 first paragraph |
| C115 | Senior | JEP 421 names try-with-resources and the cleaner API (Java 9) as alternatives | med | ✅ VERIFIED | S22 "Alternative techniques" |
| C116 | Mistakes | Each of the 11 misconception corrections | med | ✅ VERIFIED | Same sources as C020, C023, C032, C049, C052, C006, C074, C072, C079, C044, C113–C114 |
| C117 | In interviews / Check yourself | Questions and "I can" items (no factual claims beyond the layers) | low | ✅ VERIFIED | n/a |
| C118 | Further reading | Links resolve and describe their targets | low | ✅ VERIFIED | S2, S3, S8, S25, S20 opened |

## Code: README.md

| Block | Runtime | Command | Result |
|-------|---------|---------|--------|
| B01–B02 Account | Temurin 17.0.11+9 | `javac -g Account.java && java Account` | ✅ exact match |
| B03–B04 Payment (snippet, compile error) | Temurin 17.0.11+9 | `javac Payment.java` | ✅ message byte-identical |
| B05–B06 Wallet | Temurin 17.0.11+9 | `java Wallet` | ✅ exact match; `final` variant error text as quoted |
| B07 requireNonNull | n/a | snippet | ✅ API checked (S11) |
| B08–B09 Counter (snippet, compile error) | Temurin 17.0.11+9 | `javac Counter.java` | ✅ message byte-identical |
| B10–B11 Identity | Temurin 17.0.11+9 | `javac -g`; `java Identity` | ✅ exact match; without `-g` `"<local4>"` |
| B12–B13 InitOrder | Temurin 17.0.11+9 | `java InitOrder` | ✅ exact match |
| B14–B15 javap excerpt | Temurin 17.0.11+9 | `javap -c 'InitOrder$Payment.class'` | ✅ shown lines verbatim |
| B16–B17 Dispatch | Temurin 17.0.11+9 | `java Dispatch` | ✅ exact match |
| B18–B19 Bank | Temurin 17.0.11+9 | `java Bank` | ✅ exact match; class file names checked |
| B20–B21 Capture (snippet, compile error) | Temurin 17.0.11+9 | `javac Capture.java` | ✅ message byte-identical (after fix 9) |
| B22–B23 OuterRef | Temurin 17.0.11+9 | `java OuterRef` | ✅ exact match |
| B24–B26 Allocation | Temurin 17.0.11+9 | `java -XX:-DoEscapeAnalysis Allocation` (3×), `java Allocation` (3×) | ✅ 480 MB ×3 identical; default 240–246 MB as stated |
| B27–B28 ReminderLeak | Temurin 17.0.11+9 | `java ReminderLeak` | ✅ exact match |
| B29–B30 jcmd | Temurin 17.0.11+9 | `jcmd <pid> GC.class_histogram` on `LeakService` | ✅ excerpt lines from the real output |
| B31 Reminder | n/a | snippet | ✅ structure only (no API) |
| B32–B33 Headers | Temurin 17.0.11+9 | `java Headers`; `javap -p 'Headers$1.class'` | ✅ exact match |
| B34–B35 RateFeed | Temurin 17.0.11+9 | `java RateFeed` | ✅ exact match; `volatile` variant also prints `null = 1.0842` |
| B36 Quoter.create | n/a | snippet | ✅ structure only |
| B37 Transfer (JDK 25) | n/a | snippet | ⏸️ not compiled (JDK 25 not installed); syntax per S20 — non-blocking because marked snippet |
| Mermaid ×3 | web/node_modules Mermaid, headless browser | `check_mermaid.py` | ✅ render |

## Questions: questions.md

Blind solve: subagent with stems and options only, sources and JDK 17 runs, before keys were compared. `check_questions.mjs`: 0 errors, 0 warnings (it ran all 4 `output` items). Every option of `inner-from-static`, `capture-rules` and `static-context-fix` was compiled separately on JDK 17.

| Q | Blind solve | Key | Distractors | Explanations | Verdict | Note |
|---|-------------|-----|-------------|--------------|---------|------|
| default-ctor-gone | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | S2 §8.8.9; S6 §15.9.3 |
| shadowed-limit | output | ✅ | n/a | ✅ | ✅ | executed |
| ticket-counter | output | ✅ | n/a | ✅ | ✅ | executed |
| static-context-fix | b | b ✅ | a ✅ c ✅ d ✅ | ✅ | ✅ | (c), (d) compiled: errors as stated |
| identity-checks | b, d, e | b, d, e ✅ | a ✅ c ✅ | ✅ | ✅ | stem tightened (fix 10) |
| explain-class-object | open | checklist ✅ | n/a | ✅ | ✅ | blind idea units cover i1–i5 |
| init-order-block | output | ✅ | n/a | ✅ | ✅ | executed |
| override-in-ctor | output | ✅ | n/a | ✅ | ✅ | executed; field is not a constant variable |
| inner-from-static | c | c ✅ | a ✅ b ✅ d ✅ | ✅ | ✅ | each option compiled |
| capture-rules | a, c, e | a, c, e ✅ | b ✅ d ✅ | ✅ | ✅ | compiled: errors only at (b), (d) |
| builder-kind | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | S29 §6.3, S5 §14.3 |
| explain-init-order | open | checklist ✅ | n/a | ✅ | ✅ | blind idea units cover i1–i6 |
| growing-listeners | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | parameter renamed (fix 11); advisory: length cue |
| escaped-quoter | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | (b) executed with `volatile` |
| escape-analysis-facts | a, c | a, c ✅ | b ✅ d ✅ | ✅ | ✅ | S23, S12 |
| double-brace-cache | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | S11 Serializable, NotSerializableException; executed analogue |
| explain-object-pool | open | checklist ✅ | n/a | ✅ | ✅ | advisory on i6 |

## Translations

### ru: README.ru.md

- Translated from: the uncommitted canonical file (`source_commit: null`; the repository has no commits). Compared against the current README.md.
- Structure: extractor counts identical (335 units, 30 headings, 59 list items, 6 table rows); 62 footnote definitions identical; 178 footnote references in the same order; all 37 non-Mermaid code blocks byte-identical (comments not translated); 3 Mermaid diagrams with translated labels, all render; relative links identical.
- Sentence-by-sentence back-translation: FAITHFUL after one fix. Checked scope words ("only", "never", "usually", "can", "may"), version scopes (Java SE 16, JDK 17, 18, 21, 24, 25; "Java 17 to 24 (without preview features)" → «с 17 по 24 (без preview-возможностей)»), and the JLS quote "an incorrectly published reference" (kept in English with a translation).
- Terms follow docs/glossary/ru.md; new entries added there (anonymous/inner/local/member/nested class, enclosing instance, effectively final, blank final, escape analysis, TLAB, generations, live set, memory leak, safe publication, synthetic field, static context, qualified this, finalizer, initializer block, instance variable).

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| 1 | README.ru.md TL;DR bullet 3 | ✏️ DRIFT (fixed) | "(until JDK 25 relaxes the rule)" | first draft «(пока JDK 25 не ослабляет это правило)» read as a present condition | now «(до JDK 25, который ослабляет это правило)» |

### ru: questions.ru.md

- Same 17 ids in the same order, same option letters and ✅/❌ marks, same checklist ids, no `yaml` blocks, all 17 non-YAML code blocks byte-identical, same 37 footnotes with the same 84 references in order. Keys are language-independent (option letters and program output).
- Distractors stay exactly as wrong: checked `static-context-fix` (a), (d); `growing-listeners` (b) "не может освободить объекты, которые образуют цикл"; `escaped-quoter` (b) «с `volatile` вместо `final`»; `escape-analysis-facts` (d) «если он маленький».
- Verdict: all items FAITHFUL.

## Later edits

- 2026-10-28, wording only, no claim changed: README.ru.md now names the records lesson «Records, enums и sealed-типы», its Russian title, and calls records «record-классы» as in `docs/glossary/ru.md` (was «Записи, перечисления и запечатанные типы»).

## Sources consulted

All accessed 2026-10-26 (HTML downloaded and read; passages located by section anchor). Tier 1.

1. S1 [JLS SE 21 ch. 4: §4.3.1, §4.12.4, §4.12.5](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html)
2. S2 [JLS SE 21 ch. 8: intro, §8.1.1.4, §8.1.3, §8.3.1.1, §8.3.1.2, §8.3.2, §8.3.3, §8.4.3.2, §8.5, §8.6, §8.7, §8.8, §8.8.1, §8.8.7, §8.8.7.1, §8.8.9](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html)
3. S3 [JLS SE 21 ch. 12: §12.4.1, §12.4.2, §12.5, §12.6, §12.6.1, §12.7](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html)
4. S4 [JLS SE 21 §13.1](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.1)
5. S5 [JLS SE 21 §14.3](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.3)
6. S6 [JLS SE 21 ch. 15: §15.8.3, §15.8.4, §15.9, §15.9.2, §15.9.3, §15.9.4, §15.9.5, §15.11.1, §15.12.4.4, §15.21.3](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html)
7. S29 [JLS SE 21 §6.3](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.3) · S30 [JLS SE 21 §16.9](https://docs.oracle.com/javase/specs/jls/se21/html/jls-16.html#jls-16.9)
8. S8 [JLS SE 21 §17.4.1, §17.5](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.5)
9. S9 [JVMS SE 21 §2.5.3, §2.9.1, §2.9.2](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html)
10. S10 [Object (SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html)
11. S11 [Objects](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html), [HashMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html), [Map](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html), [Serializable](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/Serializable.html), [NotSerializableException](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/NotSerializableException.html), [com.sun.management.ThreadMXBean](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html) (SE 21 API)
12. S12 [java tool (JDK 21)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html)
13. S13 [javac tool (JDK 21)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html) and, for absence of `this-escape`, [javac (JDK 20)](https://docs.oracle.com/en/java/javase/20/docs/specs/man/javac.html)
14. S14 [jcmd tool (JDK 21)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html)
15. S15 [javac tool (JDK 17)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/javac.html)
16. S16 [JDK-8015831](https://bugs.openjdk.org/browse/JDK-8015831) (read via the JBS REST API)
17. S17 [JDK 18 Release Notes: Enclosing Instance Fields Omitted ...](https://www.oracle.com/java/technologies/javase/18-relnote-issues.html)
18. S18 [JDK-8271623](https://bugs.openjdk.org/browse/JDK-8271623) (read via the JBS REST API)
19. S19 [JEP 358](https://openjdk.org/jeps/358) · S20 [JEP 513](https://openjdk.org/jeps/513) · S22 [JEP 421](https://openjdk.org/jeps/421)
20. S21 [Java Object Serialization Specification, ch. 1 (§1.10)](https://docs.oracle.com/en/java/javase/21/docs/specs/serialization/serial-arch.html#the-serializable-interface)
21. S23 [Java SE 21 HotSpot VM Guide: Performance Enhancements, Escape Analysis](https://docs.oracle.com/en/java/javase/21/vm/java-hotspot-virtual-machine-performance-enhancements.html)
22. S24 [Java SE 21 GC Tuning Guide: Garbage Collector Implementation](https://docs.oracle.com/en/java/javase/21/gctuning/garbage-collector-implementation1.html)
23. S25 [Java SE 21 Troubleshooting Guide: Troubleshoot Memory Leaks](https://docs.oracle.com/en/java/javase/21/troubleshoot/troubleshooting-memory-leaks.html)
24. S26 [HotSpot Glossary of Terms](https://openjdk.org/groups/hotspot/docs/HotSpotGlossary.html)
