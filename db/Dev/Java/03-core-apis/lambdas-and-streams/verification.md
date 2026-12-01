---
id: java.core-apis.lambdas-and-streams
checked_at: 2026-12-01
checked_by: verify-content (claude-opus-5-5)
result: pass
files:
  - path: README.md
    revision: "uncommitted changes on e4c9c00 (stub replaced)"
    status: draft -> verified
  - path: questions.md
    revision: "uncommitted (new file) on e4c9c00"
    status: draft -> verified
  - path: README.ru.md
    revision: "uncommitted (new file) on e4c9c00; source_commit: null"
    status: draft -> verified
  - path: questions.ru.md
    revision: "uncommitted (new file) on e4c9c00; source_commit: null"
    status: draft -> verified
counts:
  claims: 132
  verified: 132
  blocking: 0
  advisories: 5
  code_blocks: 56
  questions: 18
---

# Verification ledger: Lambdas, functional interfaces and streams

## Summary

- Result: **PASS** (Fix mode: the first-pass findings below were fixed and the changed text re-verified in this run). Translations (ru): 2 files, PASS after the fixes listed in the Translations section.
- Checked: 132 claim rows in README.md (grouped where one source passage supports several adjacent sentences); 18 questions (key, every option and every explanation); 56 code blocks in README.md (25 runnable Java programs, 29 output and tool-output `text` blocks, 2 Mermaid diagrams); 3 runnable `output` questions plus 6 stem fragments in questions.md.
- Blocking findings: 0 (23 found and fixed). Advisories: 5.
- Blind solve: an independent subagent solved all 18 questions with keys and explanations stripped (stems and options only), compiling and running every code-bearing item on JDK 17. All 18 answers matched the keys; its wording flags were fixed (see "Fixed in this run", row 21-23) or recorded as advisories.
- Runtime: Temurin 17.0.11 (`javac 17.0.11`, `java 17.0.11+9`), Windows 10. Every titled Java block of README.md was extracted by script, compiled and run, and its output compared with the following `Output` block: 25 of 25 match exactly (`ParallelPool` run with `-Djava.util.concurrent.ForkJoinPool.common.parallelism=3`, as the text says). Compiler messages quoted in prose come from compiling the full files (`NoTarget.java`, `CaptureError.java`, `Shadow.java`) in the scratch directory; `javap -c -p` and `javap -v` output comes from the compiled `Indy.class`; the class-file listing (`FirstLambda$1.class`, no class file for the lambda) from `ls` of the javac output directory.
- Sources: JLS 21 (chapters 4, 5, 6, 11, 14, 15), JVMS 21 chapter 6, the Java SE 21 API pages and the Java Tutorials pages were downloaded and read as text in this session (accessed 2026-12-01); dev.java "Using Optionals" was downloaded the same way. Every footnote anchor was checked by script against the downloaded pages: all resolve.
- Not checked / residual risk:
  - The Java Tutorials pages carry a banner saying they were written for JDK 8. Every tutorial claim used here (method-reference kinds, lambda scope, when to use lambdas, aggregate operations, parallelism, fork/join) was cross-checked against JLS 21, the Java SE 21 API or execution on JDK 17.
  - "Parallel streams run in the common `ForkJoinPool`" is not stated by the Java SE API; the lesson scopes it to JDK 17 and backs it with the fork/join tutorial plus the thread names observed by execution. Which threads take part varies between runs, and the text says so.
  - Identity of lambda objects (`true` / `false` in `LambdaIdentity`) and the `lambda$main$0` naming are JDK 17 / javac 17 behaviour shown by execution; the text scopes them and cites JLS §15.27.4 for "unspecified".
  - JDK-internal stack frames (`ReferencePipeline$3$1.accept` etc.) are JDK 17 output; the text tells readers not to rely on them.

## Blocking findings

None.

## Fixed in this run

First-pass findings from the author's own Full-mode pass and the blind solve, and the edits that resolved them. Locations are approximate (before the fix).

| # | Location | First-pass verdict | Claim (as written) | What is actually true | Evidence | Fix applied |
|---|----------|--------------------|--------------------|-----------------------|----------|-------------|
| 1 | README.md TL;DR | ✏️ IMPRECISE | "Parallel streams run on the fork/join framework, which uses the shared common pool" | The API does not say parallel streams use the common pool; the tutorial says streams use fork/join, and JDK 17 thread names show the common pool. | [Tutorial: Fork/Join](https://docs.oracle.com/javase/tutorial/essential/concurrency/forkjoin.html); execution | Scoped: "(on JDK 17, in the common `ForkJoinPool` that the whole JVM shares)" |
| 2 | README.md TL;DR, Junior | ✏️ IMPRECISE | "A method reference is a short form for a lambda that only calls an existing method" | JLS defines it as referring to a method invocation without performing it; the tutorial calls it a compact lambda for a named method. | [JLS §15.13](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.13); [Tutorial](https://docs.oracle.com/javase/tutorial/java/javaOO/methodreferences.html) | Reworded with attribution to the tutorial |
| 3 | README.md:121 | ❓ UNVERIFIED | "Before Java 8, passing behaviour meant writing an anonymous class" | Version/history claim without source. | n/a | "To pass behaviour without lambdas, you write an anonymous class; the Java Tutorials show how a lambda replaces one" + footnote |
| 4 | README.md java.util.function | 💬 OPINION | "You rarely need to declare your own functional interface" | Package doc: the interfaces "provide enough to cover common requirements". | [java.util.function](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/function/package-summary.html) | Reworded from the package doc |
| 5 | README.md table | ❓ UNVERIFIED | `UnaryOperator` typical use `List.replaceAll` | List API not opened. | [Stream.iterate](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#iterate(T,java.util.function.Predicate,java.util.function.UnaryOperator)) takes a `UnaryOperator` | Changed to `Stream.iterate` |
| 6 | README.md Comparators | ❓ UNVERIFIED | "`comparingLong` ... the key is compared as a `long` without boxing" | Only the extractor type (`ToLongFunction`) is documented. | Comparator API | "the key is extracted as a primitive `long`" |
| 7 | README.md Optional | ✏️ IMPRECISE | "Parameters and fields can be null themselves, and Optional does not implement Serializable" | Reasoning, not the source's words. | [Optional API note](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html); [dev.java rule #7](https://dev.java/learn/api/collections-and-streams/streams/optionals/) | Tied to the API note and dev.java rule #7 |
| 8 | README.md Senior | ✏️ IMPRECISE | "Splitting a source whose spliterator was built from an iterator gives poor parallel performance" | Doc: "will likely offer poor parallel performance". | [Low-level stream construction](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#StreamSources) | "will likely give poor parallel performance" |
| 9 | README.md Senior | ✏️ IMPRECISE | "`groupingByConcurrent` and `toConcurrentMap` insert into one concurrent map instead, at the cost of encounter order" | Concurrent reduction happens only if the stream is parallel and unordered or the collector is unordered; doc says it "may offer better parallel performance". | [Reduction, concurrency, and ordering](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#ConcurrentReduction) | "when encounter order does not matter, ... can let all threads insert into one shared concurrent map, which may perform better" |
| 10 | README.md Senior | ✏️ IMPRECISE | "`CompletableFuture`'s async methods without an explicit executor also run in `ForkJoinPool.commonPool()`" | Exception: a new thread per task if the common pool's parallelism is below two. | [CompletableFuture](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CompletableFuture.html) | Caveat added |
| 11 | README.md Senior | ✏️ IMPRECISE | "The pool adds threads to keep its parallelism when tasks wait" | Doc: "attempts to maintain enough active (or available) threads". | [ForkJoinPool](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ForkJoinPool.html) | "tries to keep enough active threads by adding, suspending or resuming workers" |
| 12 | README.md Performance | ✏️ IMPRECISE | "Stateful operations in parallel pipelines may need several passes" | Doc: "some pipelines containing stateful intermediate operations may require multiple passes". | [StreamOps](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#StreamOps) | "some pipelines" |
| 13 | README.md Performance | ✏️ IMPRECISE | "the documentation says to prefer the explicit map-reduce form unless combining them saves significant work" | Doc: "should usually be preferred". | [Reduction](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#Reduction) | "should usually be preferred" |
| 14 | README.md invokedynamic | ✏️ IMPRECISE | "The first time it runs, its bootstrap method links the call site" | JVMS ties bootstrap invocation to resolution of the call site, not "first run"; LambdaMetafactory: linkage occurs when its methods are invoked. | [JVMS §6.5 invokedynamic](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.invokedynamic); [LambdaMetafactory](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/LambdaMetafactory.html) | "To link the call site, its bootstrap method ... is called and returns a `CallSite`" |
| 15 | README.md LambdaIdentity | ❓ UNVERIFIED | Output line `isSynthetic() == true` without explanation or source | Implementation detail with no source. | n/a | Line removed from code and output |
| 16 | README.md Fintech | ✏️ IMPRECISE | "`BigDecimal.ZERO` is its identity" | `add` keeps the larger scale, so `ZERO.add(x)` changes the scale of an `x` with negative scale; `equals` compares scale. | [BigDecimal.add](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#add(java.math.BigDecimal)); [BigDecimal.equals](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#equals(java.lang.Object)) | "an identity for amounts with a scale of zero or more" |
| 17 | README.md Fintech | 💬 OPINION / ❓ | "A message broker that delivers a payment event twice produces exactly this"; "the duplicate check belongs in the database too" | Unsourced claim about brokers; recommendation stated as fact. | n/a | "An event delivered twice, for example after a retry"; "a stream sees only one batch ... so it does not replace a uniqueness check in storage" |
| 18 | README.md Fintech | ❓ UNVERIFIED | "Records compare their components with equals"; "`LinkedHashMap::new` keeps the batch order" | Needed sources. | [Record.equals](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#equals(java.lang.Object)); [LinkedHashMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html) | Footnotes added; wording from the sources |
| 19 | README.md orElse | ❓ UNVERIFIED | "`orElse(other)` takes a value, so Java evaluates the argument before the call" | Language rule needed a source. | [JLS §15.12.4.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.2) | Footnote added |
| 20 | README.md ToListDemo | ✏️ IMPRECISE | "`Stream.toList()` ... specified as if built by `Collections.unmodifiableList(...)`, which accepts null elements" | The "as if" is the requirement of the default method only; implementations override it. | [Stream.toList()](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#toList()) | "the default implementation in `Stream` is specified as ...; on JDK 17 it accepted a `null` element, as the output shows" |
| 21 | questions.md `effectively-final-capture` (c) | advisory → fixed | (c) "Using `amount` ..., as the code already does" was not a change (blind-solve flag) | n/a | n/a | New distractor: split declaration `long limit; limit = 10_000;` (compiles on javac 17; JLS §4.12.4, §15.27.2 m2) |
| 22 | questions.md `stream-side-effects` (d) | ✏️ IMPRECISE (ambiguity) | "The result of a `map` may depend on a counter ..., as long as the stream is sequential" | Defensible in practice for a sequential stream (blind-solve flag). | [Stream.forEach](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#forEach(java.util.function.Consumer)) | Replaced with a clearly false distractor: the stream does not synchronize behavioural parameters |
| 23 | questions.md `lambda-linkage` stem; `optional-instead-of-get` (a), `settlement-sum-off-by-cent` (a), `dedup-merge-sums` (a); `parallel-stream-blocking-io` (c), (d) | ✏️ IMPRECISE / cues | Stem said "given what the JLS ... guarantee" while (a) is javac behaviour; keyed options noticeably longest; (c) attributed `collect` behaviour to `toList`; (d) unsourced JIT claim | Blind-solve flags | [LambdaMetafactory](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/LambdaMetafactory.html); [Stream.collect](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#collect(java.util.stream.Collector)) | Stem scoped to "an ordinary, non-serializable lambda compiled by javac 17"; options shortened to similar length; (c) now about collecting; (d) replaced by a distractor refuted by the tutorial |

## Advisories

- `questions.md` `parallel-stream-blocking-io`: option (a) is still slightly longer than the distractors.
- `questions.md` `method-reference-equivalent` (d): a one-parameter lambda for a `BinaryOperator` is a weak distractor (blind-solve note).
- `questions.md` `lambda-linkage` (d): javac uses `LambdaMetafactory.altMetafactory` for serializable lambdas; the stem now excludes them, but a reader who knows `altMetafactory` may pause.
- dev.java "Using Optionals" (cited for rule #5 and #7) also says `get()` "has been deprecated"; `Optional.get()` is not deprecated in Java SE 21. The lesson does not repeat that sentence and cites the Java SE 21 API note for `get()`.
- README.md is long (about 1,500 lines with frontmatter and footnotes); the three layers stay within the 20–35 minute target only because the code blocks are skimmable.

## Claims: README.md

Grouped by section. Evidence excerpts are short; all sources accessed 2026-12-01.

| ID | Section | Claim | Risk | Verdict | Evidence |
|----|---------|-------|------|---------|----------|
| C001 | Why it matters | Streams describe what to do rather than writing the loop; JDK APIs take functional interfaces | low | ✅ VERIFIED | [Tutorial: Differences](https://docs.oracle.com/javase/tutorial/collections/streams/index.html#differences) "internal iteration"; [java.util.function](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/function/package-summary.html) "general purpose functional interfaces used by the JDK" |
| C002 | TL;DR | Lambda: parameters and body; target type must be a functional interface | high | ✅ VERIFIED | [JLS §15.27](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27) "like a method"; [§15.27.3](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27.3) "T is a functional interface type" |
| C003 | TL;DR | Method reference refers to an existing method/constructor; tutorial wording | med | ✅ VERIFIED | JLS §15.13; [Tutorial](https://docs.oracle.com/javase/tutorial/java/javaOO/methodreferences.html) "compact, easy-to-read lambda expressions for methods that already have a name" |
| C004 | TL;DR, Junior | Captured locals must be final or effectively final; `this` same as surrounding | high | ✅ VERIFIED | [JLS §15.27.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27.2) "must either be final or effectively final"; "this and super ... same as in the surrounding context" |
| C005 | TL;DR | Pipeline = source + intermediate + terminal; intermediate lazy; consumed once | high | ✅ VERIFIED | [StreamOps](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#StreamOps) "always lazy"; "considered consumed, and can no longer be used" |
| C006 | TL;DR, Middle | Two-arg `toMap` throws `IllegalStateException` on duplicate keys; merge function resolves | high | ✅ VERIFIED | [Collectors.toMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#toMap(java.util.function.Function,java.util.function.Function)) "an IllegalStateException is thrown"; execution (`ToMapDemo`) |
| C007 | TL;DR, Middle | Non-interference, statelessness, side effects discouraged and may be elided | high | ✅ VERIFIED | [NonInterference](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#NonInterference), [Statelessness](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#Statelessness), [SideEffects](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#SideEffects) "may not always be executed" |
| C008 | TL;DR, Junior | Optional primarily a method return type; `get()` → prefer `orElseThrow()` | high | ✅ VERIFIED | [Optional API note](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html) "primarily intended for use as a method return type"; [get()](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#get()) "preferred alternative ... is orElseThrow()" |
| C009 | TL;DR, Senior | Parallel streams: fork/join; not automatically faster; associative, stateless, non-interfering | high | ✅ VERIFIED | [Tutorial Fork/Join](https://docs.oracle.com/javase/tutorial/essential/concurrency/forkjoin.html) "used by methods in the java.util.streams package"; [Tutorial Parallelism](https://docs.oracle.com/javase/tutorial/collections/streams/parallelism.html) "not automatically faster"; [Reduction](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#Reduction) "associative and stateless"; JDK 17 scope by execution |
| C010 | Junior | Tutorial shows anonymous class → lambda | low | ✅ VERIFIED | [Tutorial approach 4/5](https://docs.oracle.com/javase/tutorial/java/javaOO/lambdaexpressions.html#approach5) |
| C011 | Junior syntax table | `()` required for no params; one inferred param parentheses optional; mixing declared/inferred illegal; block body needs `return` for a value | high | ✅ VERIFIED | JLS §15.27 examples "(x, int y) -> x+y // Illegal"; "no special nullary form"; §15.27.2 value-compatible block |
| C012 | Junior | Evaluating a lambda does not execute the body | med | ✅ VERIFIED | JLS §15.27 "does not cause the execution of the expression's body" |
| C013 | Junior | Lambda only in assignment, invocation or casting context | high | ✅ VERIFIED | JLS §15.27 "compile-time error if a lambda expression occurs ... other than an assignment context, an invocation context, or a casting context" |
| C014 | Junior | Same lambda text, different target types; outputs | low | ✅ VERIFIED | Execution `TargetType` |
| C015 | Junior | `Object task = () -> ...` fails; javac 17 message | med | ✅ VERIFIED | Execution (`NoTarget.java`): "incompatible types: Object is not a functional interface"; JLS §15.27.3 |
| C016 | Junior | Effectively final definition (never assigned again, never ++/--) | high | ✅ VERIFIED | [JLS §4.12.4](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4) 4.12.4-500-A |
| C017 | Junior | Fields not covered by the capture rule | high | ✅ VERIFIED | JLS §15.27.2 lists "local variable, formal parameter, or exception parameter"; execution `Capture` |
| C018 | Junior | javac 17 error for reassigned captured local | med | ✅ VERIFIED | Execution `CaptureError.java`: "local variables referenced from a lambda expression must be final or effectively final" |
| C019 | Junior | Reason: capture of changing locals "would likely introduce concurrency problems" | med | ✅ VERIFIED | JLS §15.27.2 note |
| C020 | Junior | Enhanced-for variable capturable; classic `for` counter not | high | ✅ VERIFIED | JLS §15.27.2 m9/m10 examples |
| C021 | Junior | Four kinds of method references (tutorial taxonomy) | high | ✅ VERIFIED | [Tutorial: Kinds of Method References](https://docs.oracle.com/javase/tutorial/java/javaOO/methodreferences.html) "There are four kinds" |
| C022 | Junior | Arbitrary-object kind: first parameter is the receiver | high | ✅ VERIFIED | [JLS §15.13.3](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.13.3) "the target reference is the first formal parameter" |
| C023 | Junior | Overload selected by the functional interface type | med | ✅ VERIFIED | JLS §15.13 "selected based on the functional interface type targeted" |
| C024 | Junior | JLS also allows `super::method` and `int[]::new` | med | ✅ VERIFIED | JLS §15.13 grammar and examples |
| C025 | Junior | `MethodRefs` output | low | ✅ VERIFIED | Execution |
| C026 | Junior | java.util.function interfaces, methods, shapes; `UnaryOperator`/`BinaryOperator` extend `Function`/`BiFunction` | high | ✅ VERIFIED | [java.util.function](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/function/package-summary.html) "Function (unary function from T to R) ... UnaryOperator (extends Function)" |
| C027 | Junior | Typical uses: `map` Function, `filter` Predicate, `removeIf` Predicate, `forEach` Consumer, `orElseGet` Supplier, `iterate` UnaryOperator, `reduce` BinaryOperator | med | ✅ VERIFIED | Stream, Collection, Optional API signatures |
| C028 | Junior | `Bi` prefix; primitive naming `IntPredicate`, `ToLongFunction`, `IntToDoubleFunction` | med | ✅ VERIFIED | java.util.function naming convention section |
| C029 | Junior | `andThen`, `compose`, `and`, `or`, `negate` | low | ✅ VERIFIED | [Function](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/function/Function.html), [Predicate](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/function/Predicate.html) |
| C030 | Junior | `CoreInterfaces` output | low | ✅ VERIFIED | Execution |
| C031 | Junior | `removeIf` Predicate, `Iterable.forEach` Consumer, `Map.forEach` BiConsumer, `computeIfAbsent` Function, `merge` BiFunction; `Iterable.forEach` in iteration order if specified | med | ✅ VERIFIED | [Collection.removeIf](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#removeIf(java.util.function.Predicate)); [Iterable.forEach](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Iterable.html#forEach(java.util.function.Consumer)) "Actions are performed in the order of iteration, if that order is specified"; [Map](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#merge(K,V,java.util.function.BiFunction)) signatures |
| C032 | Junior | `Comparator` is a functional interface; `comparing` takes `Function<? super T,? extends U>`; `thenComparing` lexicographic; `reversed` | med | ✅ VERIFIED | [Comparator](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html) "This is a functional interface"; signatures |
| C033 | Junior | `comparingLong` takes `ToLongFunction` (primitive key) | low | ✅ VERIFIED | Comparator.comparingLong signature |
| C034 | Junior | `SortPayments` output | low | ✅ VERIFIED | Execution |
| C035 | Junior | Stream: no storage, conveys elements from a source, does not modify source | high | ✅ VERIFIED | [java.util.stream](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html) "No storage"; "does not modify its source" |
| C036 | Junior | Pipeline parts; intermediate returns new stream; terminal produces result or side effect (list and diagram nodes/edges) | high | ✅ VERIFIED | StreamOps; [Stream](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html) class description |
| C037 | Junior | `FirstPipeline` output | low | ✅ VERIFIED | Execution |
| C038 | Junior | `Stream.toList()` (16+) unmodifiable, encounter order, `UnsupportedOperationException` | high | ✅ VERIFIED | [Stream.toList()](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#toList()) "unmodifiable"; "Since: 16" |
| C039 | Junior | Tutorial: aggregate operations, internal iteration | low | ✅ VERIFIED | Tutorial: Differences "They use internal iteration" |
| C040 | Junior | Intermediate lazy; traversal begins at terminal op; reuse may throw `IllegalStateException` | high | ✅ VERIFIED | StreamOps; Stream class description "may throw IllegalStateException if it detects that the stream is being reused" |
| C041 | Junior | `Laziness` output incl. message "stream has already been operated upon or closed" | med | ✅ VERIFIED | Execution JDK 17 (output labelled "on JDK 17") |
| C042 | Junior | Fused single pass; new stream from source to traverse again | med | ✅ VERIFIED | StreamOps "fused into a single pass"; "must return to the data source to get a new stream" |
| C043 | Junior | Optional: container may hold non-null value; API note on return type, never null | high | ✅ VERIFIED | Optional class description and API note |
| C044 | Junior | `findFirst` returns Optional | low | ✅ VERIFIED | [Stream.findFirst](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#findFirst()) |
| C045 | Junior | `OptionalBasics` output | low | ✅ VERIFIED | Execution |
| C046 | Junior | `map` returns empty Optional if mapper returns null | high | ✅ VERIFIED | [Optional.map](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#map(java.util.function.Function)) "If the mapping function returns a null result then this method returns an empty Optional" |
| C047 | Junior | `orElse`, `ifPresent`, `orElseThrow(supplier)` semantics | med | ✅ VERIFIED | Optional method docs |
| C048 | Junior | `get()` throws `NoSuchElementException`; `orElseThrow()` since 10 preferred | high | ✅ VERIFIED | Optional.get, orElseThrow() "Since: 10" |
| C049 | Junior | dev.java rule #5 quoted; rule #7 not serializable; Optional variable never null | med | ✅ VERIFIED | [dev.java Using Optionals](https://dev.java/learn/api/collections-and-streams/streams/optionals/) "Rule #5 Do not use optional in fields, method parameters, collections, and maps." |
| C050 | Middle | `collect(Collector)` = mutable reduction into a container | high | ✅ VERIFIED | [Stream.collect](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#collect(java.util.stream.Collector)); [MutableReduction](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#MutableReduction) |
| C051 | Middle table | `Collectors.toList()` no guarantee on type/mutability | high | ✅ VERIFIED | [Collectors.toList](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#toList()) |
| C052 | Middle table | toMap 2-arg/3-arg; groupingBy result types; partitioningBy both keys always present | high | ✅ VERIFIED | Collectors.toMap, groupingBy, [partitioningBy](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#partitioningBy(java.util.function.Predicate)) "always contains mappings for both false and true keys" |
| C053 | Middle table | counting, summingLong, mapping, joining as downstream collectors | low | ✅ VERIFIED | Collectors docs; `mapping` API note "most useful when used in a multi-level reduction" |
| C054 | Middle | `CollectorsDemo` output | low | ✅ VERIFIED | Execution |
| C055 | Middle | groupingBy no map-type guarantee; map factory creates the map | med | ✅ VERIFIED | Collectors.groupingBy; [groupingBy with Supplier](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#groupingBy(java.util.function.Function,java.util.function.Supplier,java.util.stream.Collector)) "created with the supplied factory function" |
| C056 | Middle | `ToMapDemo` output incl. JDK 17 exception message | med | ✅ VERIFIED | Execution (labelled "on JDK 17") |
| C057 | Middle | Duplicates according to `equals`; docs say use 3-arg form | high | ✅ VERIFIED | Collectors.toMap "according to Object.equals"; "use toMap(Function, Function, BinaryOperator) instead" |
| C058 | Middle | `ToListDemo` output | med | ✅ VERIFIED | Execution |
| C059 | Middle | `Stream.toList()` default implementation "as if" text; JDK 17 accepted null | high | ✅ VERIFIED | Stream.toList Implementation Requirements; execution |
| C060 | Middle | `toUnmodifiableList()` (10+) throws NPE on null | high | ✅ VERIFIED | [Collectors.toUnmodifiableList](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#toUnmodifiableList()) "disallows null values"; "Since: 10" |
| C061 | Middle | `flatMap` one-to-many then flatten | med | ✅ VERIFIED | [Stream.flatMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#flatMap(java.util.function.Function)) API note |
| C062 | Middle | `reduce` identity and associativity requirements; no-identity form returns Optional | high | ✅ VERIFIED | [Stream.reduce(T, BinaryOperator)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#reduce(T,java.util.function.BinaryOperator)) "The identity value must be an identity"; [reduce(BinaryOperator)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#reduce(java.util.function.BinaryOperator)) "returns an Optional describing the reduced value, if any" |
| C063 | Middle | `FlatMapReduce` output; `Optional.toString` format unspecified | med | ✅ VERIFIED | Execution; [Optional.toString](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#toString()) "exact presentation format is unspecified" |
| C064 | Middle | double addition grouping changes result; summingDouble order warning; parallel groups differently | high | ✅ VERIFIED | Execution (`0.6000000000000001` vs `0.6`); [summingDouble](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#summingDouble(java.util.function.ToDoubleFunction)) "can vary depending upon the order"; [Associativity](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#Associativity) |
| C065 | Middle | Stateless vs stateful ops; sort needs all input | high | ✅ VERIFIED | StreamOps "Stateful operations, such as distinct and sorted" |
| C066 | Middle | Short-circuiting: `limit`, `takeWhile`, `findFirst`, `anyMatch`; needed for infinite streams | high | ✅ VERIFIED | StreamOps; Stream.limit, takeWhile, anyMatch "short-circuiting"; "necessary, but not sufficient" (text says "lets ... finish", not guarantees) |
| C067 | Middle | `ShortCircuit` output | med | ✅ VERIFIED | Execution (labelled "on JDK 17") |
| C068 | Middle | `iterate` 2-arg infinite, 3-arg (9+) like a for loop; `generate` infinite unordered | high | ✅ VERIFIED | [Stream.iterate](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#iterate(T,java.util.function.Predicate,java.util.function.UnaryOperator)) "Since: 9", "same sequence ... as ... the corresponding for-loop"; [generate](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#generate(java.util.function.Supplier)) |
| C069 | Middle | sorted stable / distinct keeps first on ordered streams | high | ✅ VERIFIED | [sorted](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#sorted()) "the sort is stable"; [distinct](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#distinct()) "element appearing first ... is preserved" |
| C070 | Middle | Primitive streams; boxing may allocate | high | ✅ VERIFIED | java.util.stream "streams over objects and the primitive int, long, and double types"; [JLS §5.1.7](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.7) "if a new instance ... needs to be allocated" |
| C071 | Middle | `sum`, `average` (OptionalDouble, empty if empty), `summaryStatistics`, `boxed` | med | ✅ VERIFIED | [LongStream](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/LongStream.html#average()) docs |
| C072 | Middle | `PrimitiveStreams` output | low | ✅ VERIFIED | Execution |
| C073 | Middle | Behavioural parameters; non-interference applies to all pipelines; consequences | high | ✅ VERIFIED | NonInterference "applies to all pipelines, not just parallel ones"; "can cause exceptions, incorrect answers, or nonconformant behavior" |
| C074 | Middle | Statelessness "in most cases" | high | ✅ VERIFIED | Statelessness; Stream class description "in most cases must be stateless" |
| C075 | Middle | No guarantees on visibility, same thread, invocation | high | ✅ VERIFIED | SideEffects list |
| C076 | Middle | `SideEffects` output; `count()` may skip pipeline; JDK 17 did | high | ✅ VERIFIED | Execution; [Stream.count](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#count()) API note |
| C077 | Middle | `forEach(results::add)` is the doc's own example of unnecessary side effects | med | ✅ VERIFIED | SideEffects "Unnecessary use of side-effects!" |
| C078 | Middle | Modifying source → CME on JDK 17 | med | ✅ VERIFIED | Execution |
| C079 | Middle | Lambda may throw a checked exception only if the function type declares it; `Function.apply` declares none | high | ✅ VERIFIED | [JLS §11.2.3](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.2.3); Function.apply signature |
| C080 | Middle | `UncheckedIOException` wraps `IOException` | med | ✅ VERIFIED | [UncheckedIOException](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/UncheckedIOException.html) "Wraps an IOException with an unchecked exception" |
| C081 | Middle | `CheckedInLambda` output; loop "judgement call" labelled as opinion | low | ✅ VERIFIED | Execution; labelled |
| C082 | Middle | Lambda vs anonymous: `this`/`super` | high | ✅ VERIFIED | JLS §15.27.2 |
| C083 | Middle | Lambda cannot shadow enclosing locals; anonymous class may; javac 17 message | high | ✅ VERIFIED | [JLS §6.4](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.4) "no special dispensation"; execution `Shadow.java` |
| C084 | Middle | Tutorial: lambda for single unit of behaviour, anonymous class for fields/methods | med | ✅ VERIFIED | [Tutorial: When to Use](https://docs.oracle.com/javase/tutorial/java/javaOO/whentouse.html) |
| C085 | Middle | Lambda identity unpredictable; javac 17 class files | high | ✅ VERIFIED | JLS §15.27.4; `ls` of javac output |
| C086 | Middle | `expr::method` evaluates expr at reference evaluation; NPE if null | high | ✅ VERIFIED | JLS §15.13.3 "If the subexpression evaluates to null, a NullPointerException is raised" |
| C087 | Middle | `ThisInLambda` output | low | ✅ VERIFIED | Execution |
| C088 | Middle | Link: classes-and-objects covers `Outer.this` and leaks via enclosing instance | low | ✅ VERIFIED | That lesson's outcomes ("memory leaks caused by inner and anonymous classes") |
| C089 | Middle | Arguments evaluated before invocation; `orElseGet` calls supplier only when empty | high | ✅ VERIFIED | [JLS §15.12.4.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.2); [orElseGet](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#orElseGet(java.util.function.Supplier)) |
| C090 | Middle | `OrElseVsGet` output | low | ✅ VERIFIED | Execution |
| C091 | Middle | `Optional.of` non-null, `ofNullable`; value-based; `empty()` not a singleton, use isEmpty/isPresent | high | ✅ VERIFIED | Optional.of, class description "value-based", [empty()](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#empty()) API note |
| C092 | Senior | Serial unless requested; most recent mode applies to whole pipeline | high | ✅ VERIFIED | [Parallelism](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#Parallelism) "The most recent sequential or parallel mode setting applies" |
| C093 | Senior | Runtime splits into substreams and combines; fork/join (text and diagram) | med | ✅ VERIFIED | Tutorial Parallelism; Tutorial Fork/Join; Reduction (combiner) |
| C094 | Senior | Common pool used by tasks not submitted to a specific pool; parallelism system property | high | ✅ VERIFIED | [ForkJoinPool](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ForkJoinPool.html) "The common pool is used by any ForkJoinTask that is not explicitly submitted"; `java.util.concurrent.ForkJoinPool.common.parallelism` |
| C095 | Senior | `ParallelPool` output (one run; thread set may vary, as stated) | med | ✅ VERIFIED | Execution with the stated property |
| C096 | Senior | Parallel result same as sequential except explicitly nondeterministic ops (`findAny`, `forEach`) | high | ✅ VERIFIED | Parallelism "Except for operations identified as explicitly nondeterministic"; [forEach](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#forEach(java.util.function.Consumer)) "explicitly nondeterministic" |
| C097 | Senior | CompletableFuture async without executor uses commonPool unless parallelism < 2 | high | ✅ VERIFIED | [CompletableFuture](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CompletableFuture.html) "unless it does not support a parallelism level of at least two" |
| C098 | Senior | No adjustments guaranteed for blocked I/O | high | ✅ VERIFIED | ForkJoinPool "no such adjustments are guaranteed in the face of blocked I/O" |
| C099 | Senior | Not automatically faster; your responsibility | med | ✅ VERIFIED | Tutorial Parallelism |
| C100 | Senior | Iterator-based spliterator likely poor parallel performance | med | ✅ VERIFIED | [StreamSources](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#StreamSources) "will likely offer poor parallel performance" |
| C101 | Senior | `limit` expensive on ordered parallel; `distinct` barrier with buffering; `unordered()`/sequential suggested | high | ✅ VERIFIED | [limit](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#limit(long)) and distinct API notes; [Ordering](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#Ordering) |
| C102 | Senior | groupingBy/toMap merge maps in parallel; concurrent variants may perform better when order does not matter | high | ✅ VERIFIED | groupingBy / toMap implementation notes; ConcurrentReduction |
| C103 | Senior | Parallel `collect` isolates containers, no extra sync | high | ✅ VERIFIED | Stream.collect "no additional synchronization is needed" |
| C104 | Senior | `reduce` identity must stay an identity; mutable containers belong in `collect` | high | ✅ VERIFIED | Reduction ("identity value must be an identity for the combiner"); MutableReduction (supplier constructs new instances) |
| C105 | Senior perf | Fusion and short-circuit; boxing allocation; stateful parallel passes; 3-arg reduce readability | med | ✅ VERIFIED | StreamOps; JLS §5.1.7; Reduction |
| C106 | Senior perf | "The JDK documentation does not promise that a stream is faster or slower than a loop" | med | ✅ VERIFIED | No such statement in the java.util.stream package documentation, Stream or Collectors pages (searched the downloaded text for "faster", "performance") |
| C107 | Senior debug | `peek` mainly for debugging; may be skipped | high | ✅ VERIFIED | [Stream.peek](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#peek(java.util.function.Consumer)) API note |
| C108 | Senior debug | `StackTrace` output; frame reading (lambda line 10, terminal op line 11, `lambda$main$0` name) | med | ✅ VERIFIED | Execution JDK 17; StreamOps (laziness) |
| C109 | Senior debug | Internal frames belong to undocumented implementation classes | low | ✅ VERIFIED | `ReferencePipeline`, `AbstractPipeline` do not appear in the java.util.stream package class list |
| C110 | Senior indy | JLS leaves implementation details open | high | ✅ VERIFIED | JLS §15.27.4 "These rules are meant to offer flexibility to implementations" |
| C111 | Senior indy | `Indy` output; javap output (trimmed, labelled); BootstrapMethods | med | ✅ VERIFIED | Execution; `javap -c -p Indy`, `javap -v Indy` on javac 17 output |
| C112 | Senior indy | Lambda body → private static method; no class file | med | ✅ VERIFIED | javap; `ls` |
| C113 | Senior indy | `invokedynamic` invokes a dynamically-computed call site | high | ✅ VERIFIED | [JVMS §6.5](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.invokedynamic) "Invoke a dynamically-computed call site" |
| C114 | Senior indy | Linkage via metafactory may load a new class; capture may allocate or reuse; captured args passed | high | ✅ VERIFIED | [LambdaMetafactory](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/LambdaMetafactory.html) "Linkage may involve dynamically loading a new class"; "Capture may involve allocation of a new function object, or may return a suitable existing function object" |
| C115 | Senior indy | Identity unpredictable; `LambdaIdentity` output on JDK 17 | high | ✅ VERIFIED | JLS §15.27.4; execution |
| C116 | Senior fintech | BigDecimal methods without MathContext exact → add associative | high | ✅ VERIFIED | [BigDecimal](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html) "arithmetic operations are exact, as are the arithmetic methods which take no MathContext object" |
| C117 | Senior fintech | `add` scale is max of scales; ZERO identity for non-negative scales | high | ✅ VERIFIED | BigDecimal.add "whose scale is max(this.scale(), augend.scale())"; BigDecimal.equals compares scale |
| C118 | Senior fintech | `Collectors.reducing(identity, mapper, op)` for downstream use | med | ✅ VERIFIED | [Collectors.reducing](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#reducing(U,java.util.function.Function,java.util.function.BinaryOperator)) API note |
| C119 | Senior fintech | `MoneyReport` and `DedupPayments` outputs | low | ✅ VERIFIED | Execution |
| C120 | Senior fintech | Merge function decides duplicates; equal keys merged | high | ✅ VERIFIED | Collectors.toMap (3-arg) |
| C121 | Senior fintech | `LinkedHashMap` insertion order | med | ✅ VERIFIED | [LinkedHashMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html) "normally the order in which keys were inserted" |
| C122 | Senior fintech | Record equals uses `Objects.equals` for reference components; BigDecimal equals compares scale (`2.0` vs `2.00`) | high | ✅ VERIFIED | [Record.equals](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#equals(java.lang.Object)); [BigDecimal.equals](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#equals(java.lang.Object)) |
| C123 | Senior fintech | A stream sees one batch; storage uniqueness check (reasoning, not a sourced fact) | low | ✅ VERIFIED | Follows from the code; worded as a consequence, not a standard |
| C124 | Mistakes | Each bullet restates a claim verified above (C004, C005, C040, C077, C107, C006, C051, C089, C048, C099, C064) | high | ✅ VERIFIED | As cited per bullet |
| C125 | In interviews / Check yourself | Questions and "I can" items; no factual content beyond the outcomes | low | ✅ VERIFIED | n/a |
| C126 | Links | Links to interfaces, classes-and-objects, collections, exceptions, generics, immutability, bigdecimal-and-money, executors-and-futures, concurrent-collections, benchmarking resolve to roadmap folders | med | ✅ VERIFIED | `pending_links.py`: 0 broken link targets |
| C127 | Frontmatter | `id`, `level`, `order` match the stub; prerequisites exist | med | ✅ VERIFIED | Stub; grep of `id:` in db/ |
| C128 | Frontmatter | `applies_to` Java SE 17+; features newer than 8 are labelled (toList 16, iterate 9, orElseThrow 10, toUnmodifiableList 10) | high | ✅ VERIFIED | API "Since" tags |
| C129 | Junior | Records used in examples compile and run on JDK 17 | low | ✅ VERIFIED | Execution |
| C130 | Middle | `Collectors` "many take a downstream collector" | low | ✅ VERIFIED | MutableReduction composability; groupingBy/partitioningBy signatures |
| C131 | Middle | Links: Exceptions lesson shows the compiler errors for checked exceptions in lambdas | low | ✅ VERIFIED | `exceptions/README.md` section "Checked exceptions and lambdas" |
| C132 | Senior debug | Link: Exceptions lesson covers exception chaining | low | ✅ VERIFIED | `exceptions/questions.md` `wrap-at-boundary`; theme `exception-chaining` |

## Code: README.md

| Block | Program | Runtime | Command | Result |
|-------|---------|---------|---------|--------|
| B01–B02 | FirstLambda | Temurin 17.0.11 | `check_blocks.py` (javac + java) | ✅ output matches |
| B03–B04 | TargetType | 17.0.11 | same | ✅ |
| B05 | NoTarget error | javac 17.0.11 | `javac NoTarget.java` | ✅ message matches |
| B06–B07 | Capture | 17.0.11 | check_blocks | ✅ |
| B08 | CaptureError error | javac 17.0.11 | `javac CaptureError.java` | ✅ message matches |
| B09–B10 | MethodRefs | 17.0.11 | check_blocks | ✅ |
| B11–B12 | CoreInterfaces | 17.0.11 | check_blocks | ✅ |
| B13–B14 | SortPayments | 17.0.11 | check_blocks | ✅ |
| B15 | Mermaid pipeline | Mermaid (web/node_modules), headless browser | `check_mermaid.py` | ✅ renders |
| B16–B17 | FirstPipeline | 17.0.11 | check_blocks | ✅ |
| B18–B19 | Laziness | 17.0.11 | check_blocks | ✅ |
| B20–B21 | OptionalBasics | 17.0.11 | check_blocks | ✅ |
| B22–B23 | CollectorsDemo | 17.0.11 | check_blocks | ✅ |
| B24–B25 | ToMapDemo | 17.0.11 | check_blocks | ✅ |
| B26–B27 | ToListDemo | 17.0.11 | check_blocks | ✅ |
| B28–B29 | FlatMapReduce | 17.0.11 | check_blocks | ✅ |
| B30–B31 | ShortCircuit | 17.0.11 | check_blocks | ✅ |
| B32–B33 | PrimitiveStreams | 17.0.11 | check_blocks | ✅ |
| B34–B35 | SideEffects | 17.0.11 | check_blocks | ✅ |
| B36–B37 | CheckedInLambda | 17.0.11 | check_blocks | ✅ |
| B38–B39 | ThisInLambda | 17.0.11 | check_blocks | ✅ |
| B40–B41 | OrElseVsGet | 17.0.11 | check_blocks | ✅ |
| B42 | Mermaid parallel reduction | Mermaid | `check_mermaid.py` | ✅ renders |
| B43–B44 | ParallelPool | 17.0.11, `-Djava.util.concurrent.ForkJoinPool.common.parallelism=3` | check_blocks | ✅ (thread set nondeterministic; text says so) |
| B45–B46 | StackTrace | 17.0.11 | check_blocks (stdout+stderr) | ✅ |
| B47–B48 | Indy | 17.0.11 | check_blocks | ✅ |
| B49–B50 | javap output | javap 17.0.11 | `javap -c -p`, `javap -v` | ✅ excerpt matches (trimmed, labelled) |
| B51–B52 | LambdaIdentity | 17.0.11 | check_blocks | ✅ |
| B53–B54 | MoneyReport | 17.0.11 | check_blocks | ✅ |
| B55–B56 | DedupPayments | 17.0.11 | check_blocks | ✅ |

## Questions: questions.md

| Q | Blind solve | Key | Distractors | Explanations | Verdict | Note |
|---|-------------|-----|-------------|--------------|---------|------|
| `effectively-final-capture` | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | (c) replaced after blind solve; new (c) compiled on javac 17 |
| `method-reference-equivalent` | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | blind solver compiled b/c/d: all fail |
| `predicate-for-filter` | Predicate | Predicate ✅ | n/a | ✅ | ✅ | accepted forms include `Predicate<Payment>` and the qualified name |
| `lazy-pipeline-output` | matches | ✅ | n/a | ✅ | ✅ | validator ran the code |
| `optional-instead-of-get` | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | length cue removed |
| `explain-stream-pipeline` | covers i1–i5 | ✅ | n/a | ✅ | ✅ | open |
| `tomap-duplicate-keys` | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | |
| `count-per-merchant` | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | static import stated in stem |
| `orelse-evaluation` | matches | ✅ | n/a | ✅ | ✅ | validator ran the code |
| `stream-side-effects` | a, c | a, c ✅ | b ✅ d ✅ | ✅ | ✅ | (d) reworded after blind solve |
| `this-in-lambda` | matches | ✅ | n/a | ✅ | ✅ | validator ran the code |
| `checked-exception-in-map` | covers i1–i5 | ✅ | n/a | ✅ | ✅ | open |
| `parallel-stream-blocking-io` | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | blind solver reproduced the delay on JDK 17; (c), (d) reworded |
| `settlement-sum-off-by-cent` | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | options equalized |
| `dedup-merge-sums` | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | blind solver ran it: `TX-7=39.98` |
| `lambda-linkage` | a, d | a, d ✅ | b ✅ c ✅ | ✅ | ✅ | stem scoped to javac 17 non-serializable lambdas |
| `stack-trace-in-pipeline` | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | blind solver reproduced the trace shape and line numbers on JDK 17 |
| `when-parallel-stream` | covers i1–i5 | ✅ | n/a | ✅ | ✅ | open |

Validator: `check_questions.mjs`: 18 questions, 0 errors, 0 warnings; at least 3 questions and 1 interview-pool question per level.

## Translations

Translation mode, run after README.md and questions.md reached `verified`. Both translations have `source_commit: null` (the canonical files are uncommitted on e4c9c00), so they were compared with the current canonical files.

### ru: README.ru.md

- Structure: extractor counts match the canonical file exactly: 431 units, 56 code blocks, 92 footnotes defined, 0 undefined. The 210 inline footnote markers appear in the same order in both files; all 11 relative links point to the same folders.
- Code: 54 of 56 blocks are byte-identical to the canonical file (copied by script). The 2 Mermaid blocks differ only in translated labels; both render (`check_mermaid.py`). All 25 Java programs were run again from README.ru.md: 25 of 25 outputs match.
- Terms: per `docs/glossary/ru.md`; 21 new rows were added for this topic (стрим, конвейер стрима, промежуточная/терминальная операция, ссылка на метод, лямбда-выражение, коллектор, нижестоящий коллектор, функция слияния, изменяемая редукция, невмешательство, порядок следования, нейтральный элемент, общий пул, and others). Russian lesson titles in links match the targets' own titles or the titles used for them elsewhere.
- Review: sentence-by-sentence back-translation by the author plus an independent subagent review. No ADDED, DROPPED or reversed claims. First-pass findings and fixes:

| # | Location | Verdict | Canonical | Translation (before) | Fix |
|---|----------|---------|-----------|----------------------|-----|
| 1 | README.ru.md TL;DR | ✏️ DRIFT | "should be stateless" | «должны быть без состояния» (must) | «им следует быть без состояния» |
| 2 | README.ru.md TL;DR | ✏️ DRIFT (ambiguity) | "prefer `orElseThrow()` over `get()`, and `orElseGet` when the default is expensive" | readable as "prefer orElseThrow over get() and orElseGet" | «вместо `get()` предпочитайте `orElseThrow()`, а когда значение по умолчанию дорогое, используйте `orElseGet`» |
| 3 | README.ru.md Middle | 🔤 TERM | "A feed of exchange rates" | «Поток курсов валют» (поток is reserved for threads) | «Лента (фид) курсов валют» |
| 4 | README.ru.md Junior, Middle | 🔤 TERM | "non-null value" | «ненулевое значение» (reads as "nonzero") | «значение, отличное от `null`» |
| 5 | README.ru.md Senior | ✏️ DRIFT | "leaves the details to the implementation" | «оставляет детали реализации» | «оставляет детали на усмотрение реализации» |
| 6 | README.ru.md TL;DR, Mistakes; Senior | advisory | "the whole JVM shares", "shares the common pool"; "calls the call site's target" | «делит» (also "divides"); «целевого метода» | «совместно использует»; «цели (target)» |
| 7 | README.ru.md Junior | advisory | first use of "encounter order", "statelessness" | no English gloss | glosses added |

### ru: questions.ru.md

- Structure: same 18 question ids in the same order; option letters, ✅/❌ marks and checklist ids identical; no `yaml` blocks (metadata comes from the canonical file); 13 code blocks identical to the canonical non-yaml blocks; 48 footnotes, markers in the same order. `check_questions.mjs` (which also checks the translation) reports 0 errors and 0 warnings.
- Review findings and fixes:

| # | Location | Verdict | Canonical | Translation (before) | Fix |
|---|----------|---------|-----------|----------------------|-----|
| 1 | `parallel-stream-blocking-io` (b), (d) | ✏️ DRIFT (ambiguity) | "substreams processed by pool threads" | «подстримы, которые обрабатывают потоки пула» (subject/object ambiguous) | «которые обрабатываются потоками пула» |
| 2 | `tomap-duplicate-keys` stem | 🔤 TERM | "A rates feed" | «В потоке курсов валют» | «В ленте (фиде) курсов валют» |
| 3 | `settlement-sum-off-by-cent` (c) | advisory | "increasing magnitude" | «по возрастанию величины» | «по возрастанию абсолютной величины» |
| 4 | `parallel-stream-blocking-io` title | advisory | "Fraud scoring" | «Оценка мошенничества» | «Антифрод-скоринг» |

After the fixes: 0 blocking translation findings in either file; both are `verified`.

## Sources consulted

1. [JLS 21, Chapter 15](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html) (§15.12.4.2, §15.13, §15.13.3, §15.27–15.27.4), tier 1, accessed 2026-12-01
2. [JLS 21, Chapter 4](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html) (§4.12.4), tier 1
3. [JLS 21, Chapter 5](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html) (§5.1.7), tier 1
4. [JLS 21, Chapter 6](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html) (§6.4), tier 1
5. [JLS 21, Chapter 11](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html) (§11.2.3), tier 1
6. [JVMS 21, Chapter 6](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html) (invokedynamic), tier 1
7. Java SE 21 API: java.util.function package, Function, Predicate, UnaryOperator, BinaryOperator, Consumer, Supplier, FunctionalInterface; java.util.stream package, Stream, BaseStream, IntStream, LongStream, Collector, Collectors; Optional, Comparator, Iterable, Collection, Map, LinkedHashMap, Record; UncheckedIOException; BigDecimal; ForkJoinPool, CompletableFuture; LambdaMetafactory ([docs.oracle.com/en/java/javase/21](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html)), tier 1
8. The Java Tutorials: [Lambda Expressions](https://docs.oracle.com/javase/tutorial/java/javaOO/lambdaexpressions.html), [Method References](https://docs.oracle.com/javase/tutorial/java/javaOO/methodreferences.html), [When to Use ...](https://docs.oracle.com/javase/tutorial/java/javaOO/whentouse.html), [Aggregate Operations](https://docs.oracle.com/javase/tutorial/collections/streams/index.html), [Parallelism](https://docs.oracle.com/javase/tutorial/collections/streams/parallelism.html), [Fork/Join](https://docs.oracle.com/javase/tutorial/essential/concurrency/forkjoin.html), tier 1 (written for JDK 8; cross-checked)
9. [Dev.java: Using Optionals](https://dev.java/learn/api/collections-and-streams/streams/optionals/), tier 1 (Oracle), accessed 2026-12-01
10. Execution: Temurin JDK 17.0.11 (javac, java, javap)
