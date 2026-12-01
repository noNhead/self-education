---
id: java.core-apis.exceptions
checked_at: 2026-10-29
checked_by: verify-content (claude-opus-5-5)
result: pass
files:
  - path: README.md
    revision: "uncommitted changes on e4c9c00 (stub replaced by the lesson)"
    status: draft -> verified
  - path: questions.md
    revision: "uncommitted (new file)"
    status: draft -> verified
  - path: README.ru.md
    revision: "uncommitted (new file); source_commit: null"
    status: draft -> verified
  - path: questions.ru.md
    revision: "uncommitted (new file); source_commit: null"
    status: draft -> verified
counts:
  claims: 118
  verified: 118
  blocking: 0
  advisories: 7
  code_blocks: 47
  questions: 18
---

# Verification ledger: Exceptions and error handling

## Summary

- Result: **PASS** (Fix mode: the first-pass findings under "Fixed in this run" were fixed and the changed text re-verified).
- Checked: 118 claim rows in README.md; 18 questions (key, every option, every explanation); 36 non-diagram fenced blocks in README.md (16 runnable Java programs, 2 snippets, 18 output/compiler-message blocks) plus 2 Mermaid flowcharts and 1 class diagram; 11 non-YAML blocks in questions.md (2 output programs, 5 snippets, 4 text blocks); 2 translations (ru).
- Blocking findings: 0. Advisories: 7.
- Blind solve: an independent subagent solved all 18 questions from stems and options only (keys and explanations stripped), with sources and its own runs on JDK 17. Its answers matched all 18 keys. It flagged five wording problems (rows 14–18 below), all fixed.
- Runtime: Temurin 17.0.11+9 (`openjdk version "17.0.11" 2024-04-16`), Windows 10. Every runnable block of README.md and README.ru.md was extracted, compiled and run from `C:\Users\sun49\AppData\Local\Temp\claude\C--Users-sun49-it-self-tutoring\f8c49b47-ddf0-4815-91e4-02439f31f9b5\scratchpad\agents\exceptions\run\` with a script that compares stdout+stderr with the following `text` block: 16/16 match exactly in both files. Every javac message quoted in prose or tables was produced by javac 17.0.11 in `...\exceptions\ce\`, `...\qc\` and the block directories.
- Not checked / residual risk:
  - Only JDK 17 is installed. javac messages and runtime messages are labelled "javac 17" / "JDK 17"; newer JDKs may word them differently. The JDK frame line numbers in the `Import` trace (`NumberFormatException.java:67`, `Integer.java:668`, `Integer.java:786`) are those of 17.0.11.
  - `FastThrow`: the switch to stack-trace-less NPEs happened in every run (about 5,600 iterations, 5 runs); the text says the number varies and does not depend on it. It depends on C2 compiling the method, so with `-Xint` or a VM without C2 the program prints `every exception had a stack trace`.
  - The HotSpot behaviour (`OmitStackTraceInFastThrow`, `ExitOnOutOfMemoryError`, `CrashOnOutOfMemoryError`) rests on the jdk17u source (`globals.hpp`, `graphKit.cpp`), which is tier 1 for HotSpot but not a specification.
  - Spring, Stripe, OWASP and AWS pages are living documents (the Spring page served was the 7.0 reference; the default rollback rule is the same text as in earlier versions per the version selector, not checked separately).

## Blocking findings

None.

## Fixed in this run

| # | Location (before fix) | First-pass verdict | Claim (as written) | What is actually true | Evidence | Fix applied |
|---|----------|---------|--------------------|-----------------------|----------|---------------|
| 1 | README.md TL;DR | 💬 OPINION | "a request with side effects is safe to retry only if it is idempotent. Messages must not contain card data." | Both are recommendations of named sources | [S22](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter): "In general, our view is that APIs with side effects aren't safe to retry unless they provide idempotency"; [S19](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) "Data to exclude" | Attributed to the Amazon Builders' Library and OWASP |
| 2 | README.md Junior, common exceptions | 💬 OPINION | "the ones your own code should usually throw for the same situations" | Only NPE's API says applications should throw it | S5 NullPointerException | "their definitions fit the same situations in your own code" |
| 3 | README.md table rows ArithmeticException, ArrayIndexOutOfBoundsException | ❓ UNVERIFIED | no citation | API definitions exist | S5 ArithmeticException: "an integer 'divide by zero' throws an instance of this class"; AIOOBE: "either negative or greater than or equal to the size of the array" | Footnotes added; AIOOBE wording follows the API |
| 4 | README.md Middle, finally pitfalls | ✏️ IMPRECISE | "completes abruptly, with `return`, `throw`, `break` or `continue`" | JLS §14.1 also lists `yield`; list read as complete | [S2 §14.1](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.1) | "for example with `return` or `throw`" |
| 5 | README.md Middle, precise rethrow | 🕓 UNSCOPED | "Since Java 7, the compiler tracks…" (cited only JLS 21) | Version needed a source | [S7](https://docs.oracle.com/javase/7/docs/technotes/guides/language/catch-multiple.html): "The Java SE 7 compiler performs more precise analysis of rethrown exceptions than earlier releases" | Cited the Java SE 7 technote |
| 6 | README.md Middle, lambdas | ❓ UNVERIFIED | "`Function.apply`, used by `Stream.map`" | `Stream.map` signature needed a source | S6 Stream: `<R> Stream<R> map(Function<? super T,? extends R> mapper)` | Footnote added |
| 7 | README.md Senior table, Domain outcome | ❓ UNVERIFIED | "No: it will fail the same way" | Not every decline fails the same way later; the sourced reason is that declines are client errors | S17 Stripe: 4xx "a failed charge, or a declined card"; S22: client errors "should not be retried with the same request" | Rewritten with both citations |
| 8 | README.md Senior | 💬 OPINION | "Both designs are in use; what matters is…" | Unsourced | n/a | "Either way, the caller must be able to tell a decline from a technical failure, because only the second may be worth retrying." |
| 9 | README.md Senior, log once | 💬 OPINION | "The alternative is to let the exception propagate … and to log it once" | Recommendation without a source | S5 `getStackTrace()` | Rewritten as a consequence: the trace already holds every frame; logging only where handled gives one entry per failure |
| 10 | README.md Senior, cost | ✏️ IMPRECISE | "which `RuntimeException` and `Exception` expose to subclasses"; "other constructors always record the stack trace" | `Exception` constructor not opened; the doc says other constructors "treat … the stack trace as being writable" | S5 RuntimeException constructors; Throwable 4-arg constructor | Limited to `RuntimeException`; quoted the doc's wording |
| 11 | README.md Senior, OOME | 💬 OPINION / ❓ UNVERIFIED | "so that an orchestrator restarts the process"; "That is a decision for the code that owns the thread"; "may have failed halfway through changing shared state" | Purpose and advice unsourced | [S12 globals.hpp](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/globals.hpp): "JVM exits on the first occurrence…", "JVM aborts, producing an error log and core/mini dump…"; S5 VirtualMachineError | Rewritten to what the flags and VirtualMachineError docs say; both flags "off by default" (globals default `false`) |
| 12 | README.md Senior, debate | ✏️ IMPRECISE | Hejlsberg "observed that most callers do not handle these exceptions individually"; UncheckedIOException "to carry IOException through APIs … such as streams" | Paraphrase too loose; purpose not stated by the API | [S25](https://www.artima.com/articles/the-trouble-with-checked-exceptions): "In a lot of cases, people don't care. They're not going to handle any of these exceptions. There's a bottom level exception handler around their message loop."; S6 UncheckedIOException, Files.list | Paraphrase tightened; API quoted, `Files.list` behaviour stated |
| 13 | README.md footnote `java17-tool` | ✏️ IMPRECISE | "Advanced Serviceability Options (`-XX:+HeapDumpOnOutOfMemoryError`, `-XX:OnOutOfMemoryError`)" | `-XX:OnOutOfMemoryError` is under Advanced Runtime Options | [S10](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-serviceability-options-for-java) | Footnote names both sections |
| 14 | questions.md `swallowed-interrupt` | ✏️ IMPRECISE (blind solve) | "the executor was told to shut down, which interrupts its threads" | Only `shutdownNow()` interrupts (typically); `shutdown()` does not | S6' ExecutorService: "typical implementations will cancel via Thread.interrupt()" | Stem names `executor.shutdownNow()`, "typically", with a footnote |
| 15 | questions.md `log-and-rethrow-review` (b) | ✏️ IMPRECISE (blind solve) | (b) changed only the gateway, so the service still logged | Alone, (b) left two entries | reasoning | (b) now also removes the service's block and keeps the controller's single log call |
| 16 | questions.md `timeout-retry` (c) | advisory → fixed | Correct option much longer than distractors | Length cue | n/a | Shortened |
| 17 | questions.md `npe-without-trace` (a), (b) | ❌ distractor too easy / cue | (a) claimed `new NullPointerException()` has no stack trace; (b) longest | `Throwable()` calls `fillInStackTrace()` | S5 Throwable() | (a) now says only "no message"; (b) shortened. Earlier first-pass (a) "`throw null`…" and (d) "logger limit" were replaced because the JVM may create the NPE for `throw null` without a writable trace (S5 NPE) and (d) was not definitively wrong |
| 18 | questions.md `return-in-finally` (c) | ✏️ IMPRECISE (blind solve) | "nothing records it" | `ledger.write` might log internally | n/a | "the caller never sees it" |
| 19 | questions.md `checked-rollback` (c) | ❓ UNVERIFIED (self-review) | "converted into an `UndeclaredThrowableException`, which Spring does not recognize" | Explanation had no source | S16 | Replaced by "`@Transactional` has no effect on methods that declare checked exceptions", refuted by the doc's "thrown from a transactional method" |

## Advisories

- `README.md` Junior table: rows for `ArithmeticException` and `ArrayIndexOutOfBoundsException` cite the API; the integer-division example is demonstrated by `SplitBill`, the array index case only by the API text (an `Aioobe` run in `...\exceptions\misc\` printed `Index 1 out of bounds for length 1`, not shown in the lesson).
- `README.md` Senior "Translating at the adapter boundary": the `requestMayHaveArrived` classification (only `ConnectException` means "not sent") is a conservative design choice derived from the ConnectException/SocketTimeoutException API descriptions; the lesson presents it as the example's decision, not as a rule.
- `README.md` "In interviews / checked exceptions debate": the closing "One position you can defend" paragraph is explicitly labelled an opinion.
- `README.md` Junior: "Printing an exception calls its `toString()`" relies on `println(Object)` → `String.valueOf`; only the `toString()` format is cited. Demonstrated by `SplitBill` and `CommonExceptions` output.
- `questions.md` `checked-rollback` (b) is the longest option (mild length cue, noted by the blind solver).
- `questions.md` `override-throws` was written, then removed to keep the bank at 18 questions; its id was never published.
- `README.ru.md`: "внезапное завершение (abrupt completion)" is a new glossary entry; Russian Java texts also use «аварийное» or «преждевременное». Recorded in `docs/glossary/ru.md` with the other new terms.

## Claims: README.md

Source keys (S1–S26) are listed under "Sources consulted". All accessed 2026-10-29. "exec" = demonstrated by a block run on JDK 17.0.11.

| ID | Line | Claim | Risk | Verdict | Evidence |
|----|------|-------|------|---------|----------|
| C001 | 141 | Every Java API call can fail, failure handling decides customer-facing outcome (motivation) | low | ✅ VERIFIED | Framing; specifics sourced below |
| C002 | 145 | Every exception is a `Throwable` or subclass | med | ✅ VERIFIED | S5 Throwable: "superclass of all errors and exceptions in the Java language" |
| C003 | 145 | `Error`, `RuntimeException` and subclasses unchecked; all others checked; compiler requires catch or declare | high | ✅ VERIFIED | S1 §11.1.1 "The unchecked exception classes are the run-time exception classes and the error classes"; §11.2 |
| C004 | 146 | `throw` throws an object; `throws` lists checked exceptions | med | ✅ VERIFIED | S2 §14.18; S3 §8.4.6 "A throws clause is used to denote any checked exception classes…" |
| C005 | 146 | First matching catch on the call stack handles it ("nearest dynamically enclosing") | med | ✅ VERIFIED | S1 §11.3 "nearest dynamically enclosing catch clause…that can handle the exception" |
| C006 | 146 | `finally` runs whether the try block completed normally or not | med | ✅ VERIFIED | S8 finally: "always executes when the try block exits"; S2 §14.20.2 |
| C007 | 147 | TWR closes AutoCloseable resources in reverse order before catch/finally; close exception suppressed | high | ✅ VERIFIED | S2 §14.20.3, §14.20.3.2; S8 twr |
| C008 | 148 | `return`/`throw` in finally discards the propagating exception | high | ✅ VERIFIED | S2 §14.20.2 "the throw of value V is discarded and forgotten"; exec FinallyPitfalls |
| C009 | 148 | Wrapping with cause keeps original under `Caused by:` | med | ✅ VERIFIED | S5 printStackTrace example; exec Chaining |
| C010 | 149 | Domain outcomes and technical failures differ; retry only what may succeed later; AWS on side effects; OWASP card data | high | ✅ VERIFIED | S17 error types; S22 "partial and transient failures", idempotency quote; S19 "Bank account or payment card holder data" |
| C011 | 150 | Creating an exception records the stack | med | ✅ VERIFIED | S5 Throwable(): "The fillInStackTrace() method is called…" |
| C012 | 150 | HotSpot may throw hot implicit exceptions without trace or message | high | ✅ VERIFIED | S13 graphKit.cpp builtin_throw (preallocated instance, "Clear the detail message"); exec FastThrow |
| C013 | 150 | Caught InterruptedException should restore the interrupt status | med | ✅ VERIFIED | S14: "should 'reinterrupt itself'… Thread.currentThread().interrupt()" |
| C014 | 156 | Violating semantic constraints → exception; non-local transfer of control; thrown/caught | med | ✅ VERIFIED | S1 ch. 11 intro |
| C015 | 156 | Runtime searches the call stack in reverse order for an exception handler of the type | med | ✅ VERIFIED | S8 definition.html |
| C016 | 158–192 | ParseAmounts output incl. NPE message `"<parameter1>"` and trace | high | ✅ VERIFIED | exec (exit 1) |
| C017 | 194 | try needs ≥1 catch or finally unless TWR | med | ✅ VERIFIED | S2 §14.20 grammar; "permitted to omit catch clauses and a finally clause if it is a try-with-resources statement" |
| C018 | 195 | catch handles the class or a subclass | med | ✅ VERIFIED | S1 §11.3 "one of its catchable exception classes is the class of the exception or a superclass" |
| C019 | 195 | `Integer.parseInt` throws NFE if no parsable integer | low | ✅ VERIFIED | S5 Integer.parseInt Throws |
| C020 | 196 | finally runs also when an exception occurs; uncaught NPE propagates after finally | med | ✅ VERIFIED | S8 finally; S2 §14.20.2; exec |
| C021 | 197 | No handler → thread terminated after all finally clauses | high | ✅ VERIFIED | S1 §11.3 |
| C022 | 197 | Without a handler, thread name + stack trace printed to stderr | med | ✅ VERIFIED | S5 ThreadGroup.uncaughtException; exec ("Exception in thread "main"") |
| C023 | 201 | Only Throwable instances thrown; only Throwable types as catch parameter | high | ✅ VERIFIED | S5 Throwable class description |
| C024 | 203–205 | Exception / RuntimeException / Error descriptions | med | ✅ VERIFIED | S1 §11.1.1 (three quoted sentences); S5 Error "serious problems that a reasonable application should not try to catch" |
| C025 | 207 | Unchecked = RTE, Error, subclasses; others incl. Throwable and Exception checked | high | ✅ VERIFIED | S1 §11.1.1 "the checked exception classes are Throwable and all its subclasses other than…" |
| C026 | 209 | Class diagram edges (Exception/Error ← Throwable; IOException, RTE ← Exception; IAE ← RTE; NFE ← IAE; ISE, NPE ← RTE; VME ← Error; OOME, SOE ← VME) and stereotypes | high | ✅ VERIFIED | S5 NFE, ISE, IAE, OOME, VME pages; `javap` on JDK 17: NPE, ISE extend RuntimeException; IOException extends Exception; StackOverflowError extends VirtualMachineError |
| C027 | 235 | Tutorials' three kinds with examples (FileNotFoundException, error external, runtime = bug, null) | med | ✅ VERIFIED | S8 catchOrDeclare.html |
| C028 | 239 | Compile error if body can throw checked E not covered by throws | high | ✅ VERIFIED | S1 §11.2.3; S3 §8.4.6 |
| C029 | 239 | "Catch or Specify Requirement" name | low | ✅ VERIFIED | S8 catchOrDeclare.html |
| C030 | 241 | Subclass of Exception, not RTE, is checked | med | ✅ VERIFIED | S1 §11.1.1; S5 Exception |
| C031 | 245–286 | Withdraw program and output | high | ✅ VERIFIED | exec |
| C032 | 288 | throw expression must be assignable to Throwable | med | ✅ VERIFIED | S2 §14.18 |
| C033 | 289 | javac 17 `unreported exception InsufficientFundsException; must be caught or declared to be thrown` | med | ✅ VERIFIED | exec (javac 17.0.11, variant without try) |
| C034 | 290 | RTE need not be declared; second catch does not handle IAE | med | ✅ VERIFIED | S5 RuntimeException; exec |
| C035 | 290 | Mentioning unchecked in throws permitted not required | med | ✅ VERIFIED | S3 §8.4.6 |
| C036 | 291 | Code that caused an exception is never resumed | med | ✅ VERIFIED | S1 §11.3 "The code that caused the exception is never resumed." |
| C037 | 293 | Declarations let compiler ensure handling code; RTE exempt (quote); errors exempt | high | ✅ VERIFIED | S3 §8.4.6; S1 §11.2 quotes |
| C038 | 297 | Multi-catch since Java SE 7 | med | ✅ VERIFIED | S8 catch.html "In Java SE 7 and later…" |
| C039 | 301–328 | SplitBill output | med | ✅ VERIFIED | exec |
| C040 | 330 | toString = class name, ": ", message | low | ✅ VERIFIED | S5 Throwable.toString |
| C041 | 330 | Multi-catch parameter implicitly final; javac message `multi-catch parameter e may not be assigned` | med | ✅ VERIFIED | S2 §14.20; S8 catch.html; exec E4 |
| C042 | 330 | Alternatives must not be subtypes; javac message; NFE extends IAE | med | ✅ VERIFIED | S2 §14.20 "Di is a subtype of Dj"; exec E3; S5 NFE |
| C043 | 334 | Stack trace = frames at creation, top first | med | ✅ VERIFIED | S5 Throwable class ("snapshot … at the time it was created"), getStackTrace |
| C044 | 334 | First line is toString() | low | ✅ VERIFIED | S5 printStackTrace |
| C045 | 336–363 | Import program and trace | med | ✅ VERIFIED | exec |
| C046 | 368 | `java.base/` = module name; class-path classes no prefix | med | ✅ VERIFIED | S5 StackTraceElement.toString API note |
| C047 | 369 | Frames below lead down to main, the first method invoked | low | ✅ VERIFIED | S5 getStackTrace "last element … first method invocation" |
| C048 | 377–413 | CommonExceptions output incl. NPE message with static field name | med | ✅ VERIFIED | exec |
| C049 | 417–422 | Table: IAE, ISE, NFE, NPE, ArithmeticException, AIOOBE meanings | med | ✅ VERIFIED | S5 class descriptions (each quoted in row 3 above / below) |
| C050 | 424 | Helpful NPE: JEP 358, JDK 14, option; on by default since JDK 15; on in JDK 17 | high | ✅ VERIFIED | S9 JEP 358 "Release 14", option default false at first; S9' JDK-8233014 Fix Version 15; S10 "By default, this option is enabled" |
| C051 | 424 | Local names only with `javac -g`, else `<parameter1>`/`<local1>` | med | ✅ VERIFIED | S9 JEP 358; exec ParseAmounts |
| C052 | 424 | NPE API: applications should throw it for other illegal uses of null | low | ✅ VERIFIED | S5 NPE |
| C053 | 428 | Resource definition; TWR closes at end; any AutoCloseable incl. Closeable | med | ✅ VERIFIED | S8 tryResourceClose.html |
| C054 | 428 | AutoCloseable has single method close() | low | ✅ VERIFIED | S5 AutoCloseable (method summary: close) |
| C055 | 435–478 | Statements program output (close before catch) | med | ✅ VERIFIED | exec |
| C056 | 482 | Closed whether normal or throws; catch after close | med | ✅ VERIFIED | S8 twr ("any catch or finally block is run after the resources declared have been closed") |
| C057 | 482 | Tutorials: use TWR instead of finally for closing | low | ✅ VERIFIED | S8 finally.html "Important: Use a try-with-resources statement instead of a finally block…" |
| C058 | 488–494 | JLS §14.20.3 rules (L→R init, close on init failure, reverse order, non-null only, close of one does not prevent others, suppression conditions, closed before catch/finally) | high | ✅ VERIFIED | S2 §14.20.3, §14.20.3.2 (quoted) |
| C059 | 497 | Flowchart nodes/edges of TWR order | med | ✅ VERIFIED | Same as C058; exec CloseOrder |
| C060 | 506–554 | CloseOrder output | high | ✅ VERIFIED | exec |
| C061 | 556 | try-block exception propagates; close exceptions via getSuppressed | high | ✅ VERIFIED | S8 twr "Suppressed Exceptions"; S5 addSuppressed |
| C062 | 556 | addSuppressed explains cause vs sibling exceptions | med | ✅ VERIFIED | S5 addSuppressed ("two independent exceptions can be thrown in sibling code blocks") |
| C063 | 556–566 | Suppressed printed indented; snippet output | med | ✅ VERIFIED | S5 printStackTrace; exec Uncaught (matches) |
| C064 | 568–590 | Translation sketch equivalent to JLS basic TWR translation | high | ✅ VERIFIED | S2 §14.20.3.1 (structure identical; hidden variable renamed) |
| C065 | 592 | Normal completion + close throws → close exception propagates | high | ✅ VERIFIED | S2 §14.20.3.1 else-branch; exec q/c ("caught close failed 0") |
| C066 | 592 | Implicit close() exceptions count; javac message and note | med | ✅ VERIFIED | exec E6 (variable `r`) |
| C067 | 592 | AutoCloseable.close throws Exception; implementers strongly encouraged to declare more specific or none | med | ✅ VERIFIED | S5 AutoCloseable.close API Note |
| C068 | 592 | Override may declare fewer checked exceptions | med | ✅ VERIFIED | S3 §8.4.8.3 |
| C069 | 597–599 | Java 9 existing variable resource, final/effectively final; Java SE 7 required new variable; JEP 213 in JDK 9; javac message | high | ✅ VERIFIED | S11 JEP 213 (quoted); S2 §14.20.3; exec E7 and `--release 8` error |
| C070 | 600 | null resource not closed | med | ✅ VERIFIED | S2 §14.20.3 "A resource is closed only if it initialized to a non-null value"; exec ExistingResource |
| C071 | 602–633 | ExistingResource output | med | ✅ VERIFIED | exec |
| C072 | 635 | Closeable.close no effect if already closed; AutoCloseable not required idempotent, strongly encouraged; release and mark closed before throwing | med | ✅ VERIFIED | S6 Closeable.close; S5 AutoCloseable.close |
| C073 | 639 | finally abrupt → exception "discarded and forgotten" | high | ✅ VERIFIED | S2 §14.20.2 |
| C074 | 641–684 | FinallyPitfalls output | high | ✅ VERIFIED | exec |
| C075 | 687 | plain finally adds nothing as suppressed | high | ✅ VERIFIED | S2 §14.20.2 (no suppression); exec "suppressed 0" |
| C076 | 687 | Tutorials show loss with finally calling close | med | ✅ VERIFIED | S8 twr (readFirstLineFromFileWithFinallyBlock) |
| C077 | 688 | return evaluates value first; finally changes variable only; finally return can disrupt | high | ✅ VERIFIED | S2 §14.17 (both quoted sentences); exec "100" |
| C078 | 690 | No warning by default; `-Xlint:finally` warns for both methods | med | ✅ VERIFIED | exec (javac 17.0.11) |
| C079 | 692 | finally may not run if JVM exits | med | ✅ VERIFIED | S8 finally.html Note |
| C080 | 692 | System.exit neither returns nor throws → finally around it does not run | med | ✅ VERIFIED | S5 System.exit "does not complete either normally or abruptly"; exec `SwallowedError.java` in scratch (`System.exit(0)` in try; "finally" not printed) |
| C081 | 696 | Throwable docs: lower-layer cause, "bad design", wrapped exception avoids both | high | ✅ VERIFIED | S5 Throwable class description (quoted) |
| C082 | 696 | Cause via constructor or once via initCause | med | ✅ VERIFIED | S5 Throwable; initCause "can be called at most once" |
| C083 | 700–744 | Chaining output with `Caused by:` and `... 1 more` | high | ✅ VERIFIED | exec |
| C084 | 746 | `... n more` meaning | med | ✅ VERIFIED | S5 printStackTrace (quoted) |
| C085 | 748 | Wrapping without cause loses it; RTE cause constructors since 1.4 | med | ✅ VERIFIED | S5 RuntimeException constructors "Since 1.4" |
| C086 | 752 | Tutorials' four questions for own exception class; "Exception" suffix | low | ✅ VERIFIED | S8 creating.html |
| C087 | 754 | Constructor convention (2 + 2 with cause) | med | ✅ VERIFIED | S5 Throwable class description |
| C088 | 756 | Tutorials guideline quote; "sidesteps the intent" | med | ✅ VERIFIED | S8 runtime.html |
| C089 | 756 | Error subclasses for serious problems preventing JVM from running | low | ✅ VERIFIED | S8 creating.html "Errors are normally used for serious, hard errors…" |
| C090 | 757 | Generic class cannot subclass Throwable; JVM catch mechanism reason | high | ✅ VERIFIED | S3 §8.1.2 (quoted) |
| C091 | 761–769 | Compiler table: five javac 17 messages and rules | high | ✅ VERIFIED | S1 §11.2.3; S2 §14.20; exec E1, E5, E2, E8, E3 |
| C092 | 771 | catch Exception/Throwable/RuntimeException compile around any code; rule excludes Exception and superclasses | high | ✅ VERIFIED | S1 §11.2.3 "unless E1 is Exception or a superclass of Exception"; exec E8 |
| C093 | 771 | Too-general handlers catch unanticipated exceptions | low | ✅ VERIFIED | S8 advantages.html (quoted) |
| C094 | 775 | Overriding: may not declare more checked exceptions; each must be same or subclass; may declare fewer; any unchecked; rationale | high | ✅ VERIFIED | S3 §8.4.8.3 (rules and Example 8.4.8.3-3 rationale); §8.4.6 unchecked permitted |
| C095 | 779 | Java SE 7 precise analysis | med | ✅ VERIFIED | S7 |
| C096 | 779 | Precise rethrow conditions | high | ✅ VERIFIED | S1 §11.2.2 (quoted) |
| C097 | 781–818 | Rethrow output | med | ✅ VERIFIED | exec |
| C098 | 821 | Assigning e disables analysis; javac message | med | ✅ VERIFIED | S7 "This analysis is disabled if the catch parameter is assigned"; exec R2 |
| C099 | 825 | Lambda body may throw checked E only if function type declares it | high | ✅ VERIFIED | S1 §11.2.3 (lambda rule) |
| C100 | 825 | Stream.map takes Function; apply declares no checked exceptions; Files.readString throws IOException; javac messages (lambda, method ref) | med | ✅ VERIFIED | S6 Stream.map, Function.apply, Files.readString; exec Lambdas/L2 |
| C101 | 839 | UncheckedIOException wraps IOException; Files.list wraps later I/O errors | med | ✅ VERIFIED | S6 UncheckedIOException; Files.list ("it is wrapped in an UncheckedIOException") |
| C102 | 847 | Stripe error types card_error ("most common…"), invalid_request_error, api_error ("extremely uncommon") | med | ✅ VERIFIED | S17 Error Types table |
| C103 | 849–855 | Failure-kind table (who acts, retry, Java form) with cited cells | high | ✅ VERIFIED | S17 4xx incl. declined card; S22 client errors / idempotency; S8 runtime.html; S5 Error |
| C104 | 857 | Declines common (Stripe) vs JLS "rare and otherwise truly exceptional conditions"; result-value alternative | med | ✅ VERIFIED | S17; S3 §8.4.6 (quoted) |
| C105 | 861–941 | Checkout program and output | high | ✅ VERIFIED | exec |
| C106 | 945 | ConnectException is an IOException via SocketException; reverse catch order fails | high | ✅ VERIFIED | S6 ConnectException hierarchy; `javap` SocketException extends IOException; S1 §11.2.3 |
| C107 | 946 | ConnectException = error while connecting, typically refused; SocketTimeoutException = timeout on socket read or accept | high | ✅ VERIFIED | S6 class descriptions |
| C108 | 947 | AWS: side effects need idempotency; backoff with jitter; retry at a single point in the stack; Stripe idempotency keys repeat after connection error | high | ✅ VERIFIED | S22 (quoted); S18 "if a connection error occurs, you can safely repeat the request…" |
| C109 | 948–949 | Cause kept, API type not leaked; OWASP "Bank account or payment card holder data" excluded | med | ✅ VERIFIED | S5 Throwable; S19 |
| C110 | 952–958 | Boundary flowchart (IOException wrapped by adapter, propagates, handled once at boundary) | med | ✅ VERIFIED | Matches Checkout and LogAndRethrow; S5 Throwable |
| C111 | 960 | OWASP error handling goal; CWE-209 description and mitigation; globals "Disable this to improve privacy"; JEP 358 risk | med | ✅ VERIFIED | S20 Objective; S21; S12 globals.hpp `ShowCodeDetailsInExceptionMessages`; S9 Risks |
| C112 | 964 | Google style guide §6.2 quotes | med | ✅ VERIFIED | S23 (quoted) |
| C113 | 967–999 | LogAndRethrow output; trace contains frames of every method | med | ✅ VERIFIED | exec; S5 getStackTrace |
| C114 | 1003 | Spring default rollback rule; checked → no rollback unless rule | high | ✅ VERIFIED | S16 (quoted) |
| C115 | 1007–1046 | fillInStackTrace records frames; protected 4-arg constructors (Throwable, RuntimeException); StackCost output; writableStackTrace false → zero-length; suppression disabled; doc's control-flow case | high | ✅ VERIFIED | S5 Throwable 4-arg constructor (quoted); RuntimeException constructors; exec |
| C116 | 1050–1085 | C2 preallocated exceptions for NPE/AE/AIOOBE/ASE/CCE when hot, message cleared, no trace; flag default true with quoted description; NPE API allowance; FastThrow output and `-XX:-OmitStackTraceInFastThrow` result | high | ✅ VERIFIED | S13 graphKit.cpp `builtin_throw` switch and "Clear the detail message"; S12 `product(bool, OmitStackTraceInFastThrow, true, "Omit backtraces for some 'hot' exceptions in optimized code")`; S5 NPE; exec (5 runs) |
| C117 | 1089–1121 | InterruptedException description; sleep clears status; reinterrupt advice; Interrupts output; AutoCloseable advice on InterruptedException | high | ✅ VERIFIED | S5 InterruptedException, Thread.sleep Throws, AutoCloseable.close API Note; S14; exec |
| C118 | 1125–1145 | Error/VME descriptions; catch Exception does not catch Error; OOME may lack trace; HeapDumpOnOutOfMemoryError (default off), OnOutOfMemoryError; Exit/CrashOnOutOfMemoryError (default false); JLS sophisticated programs; debate: JLS quotes, Hejlsberg quotes (lead C# architect, 2003), Kotlin unchecked + @Throws, JLS §13.4.21, recompiled callers fail | high | ✅ VERIFIED | S5 Error, VME, OOME; S1 §11.1.1, §11.2; S10 java options; S12 globals; S25 (quoted); S24 Kotlin; S4 §13.4.21 (quoted); S1 §11.2.3 |

Common mistakes (14 items, lines 1159–1172) and the interview/check-yourself lists restate claims C003–C118 with the same footnotes; each was re-checked against the cited source: all ✅.

## Code: README.md

| Block | Lines | Runtime | Command | Result |
|-------|-------|---------|---------|--------|
| B01 ParseAmounts | 158–179 | JDK 17.0.11 | `javac` + `java ParseAmounts` | ✅ output matches (stdout+stderr), exit 1 |
| B04 Withdraw | 245–278 | JDK 17.0.11 | same | ✅ matches |
| B06 SplitBill | 301–316 | JDK 17.0.11 | same | ✅ matches |
| B08 Import | 334–350 | JDK 17.0.11 | same | ✅ matches |
| B10 CommonExceptions | 377–407 | JDK 17.0.11 | same | ✅ matches |
| B12 Statements | 435–467 | JDK 17.0.11 | same | ✅ matches |
| B15 CloseOrder | 506–540 | JDK 17.0.11 | same | ✅ matches |
| B17 Uncaught (text) | 561–566 | JDK 17.0.11 | `Uncaught.java` in scratch | ✅ snippet output matches the run |
| B18 TWR translation | 572–590 | n/a | snippet | ✅ checked against JLS §14.20.3.1 |
| B19 ExistingResource | 602–623 | JDK 17.0.11 | same | ✅ matches |
| B21 FinallyPitfalls | 641–676 | JDK 17.0.11 | same | ✅ matches; `-Xlint:finally` warnings as stated |
| B23 Chaining | 700–730 | JDK 17.0.11 | same | ✅ matches |
| B25 Rethrow | 781–815 | JDK 17.0.11 | same | ✅ matches |
| B27 Lambdas error (text) | 833–837 | javac 17.0.11 | `Lambdas.java`, `L2.java` | ✅ messages match |
| B28 Checkout | 861–931 | JDK 17.0.11 | same | ✅ matches |
| LogAndRethrow | 967–991 | JDK 17.0.11 | same | ✅ matches |
| StackCost | 1011–1036 | JDK 17.0.11 | same; also `-XX:MaxJavaStackTraceDepth=0` | ✅ matches |
| FastThrow | 1052–1074 | JDK 17.0.11 | same, 5 runs; and `-XX:-OmitStackTraceInFastThrow` | ✅ matches; flag variant prints `every exception had a stack trace` |
| Interrupts | 1091–1109 | JDK 17.0.11 | same | ✅ matches |
| Mermaid ×3 | 209, 497, 954 | check_mermaid.py | headless browser | ✅ 3 of 3 render |

## Code: questions.md

| Question | Block | Result |
|----------|-------|--------|
| `finally-order` | Main.java (output) | ✅ validator ran it; matches key |
| `suppressed-output` | Main.java (output) | ✅ validator ran it; matches key |
| `unreported-exception` | snippet | ✅ compile error message as quoted (exec Withdraw variant) |
| `twr-resource-type` | snippet | ✅ `incompatible types: try-with-resources not applicable to variable type` (exec W.java); (a) compiles |
| `return-in-finally` | snippet | ✅ equivalent S.java prints `SETTLED` |
| `precise-rethrow` | snippet | ✅ equivalent Rethrow.java compiles with the two exceptions; R2 fails as stated |
| `swallowed-interrupt` | snippet | ✅ API-checked (Thread.sleep, Thread.interrupted) |
| `catch-clauses-compile` | options | ✅ each option compiled (E1, E2, E8, D.java, E3) |
| `read-stack-trace`, `npe-without-trace` | text | ✅ traces from real runs |

## Questions: questions.md

| Q | Blind solve | Key | Distractors | Explanations | Verdict | Note |
|---|-------------|-----|-------------|--------------|---------|------|
| which-are-checked | a,c,e | a,c,e ✅ | b ✅ d ✅ | ✅ | ✅ | |
| finally-order | output | ✅ | n/a | ✅ | ✅ | |
| unreported-exception | b | b ✅ | a ✅ c ✅ d ✅ | ✅ | ✅ | |
| read-stack-trace | b | b ✅ | a ✅ c ✅ d ✅ | ✅ | ✅ | |
| twr-resource-type | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | |
| explain-checked-unchecked | idea units | checklist ✅ | n/a | ✅ | ✅ | |
| suppressed-output | output | ✅ | n/a | ✅ | ✅ | |
| return-in-finally | c | c ✅ | a ✅ b ✅ d ✅ | ✅ | ✅ | wording fixed (row 18) |
| catch-clauses-compile | c,d | c,d ✅ | a ✅ b ✅ e ✅ | ✅ | ✅ | |
| precise-rethrow | b | b ✅ | a ✅ c ✅ d ✅ | ✅ | ✅ | |
| wrap-at-boundary | idea units | checklist ✅ | n/a | ✅ | ✅ | |
| timeout-retry | c | c ✅ | a ✅ b ✅ d ✅ | ✅ | ✅ | length cue fixed (row 16) |
| npe-without-trace | b | b ✅ | a ✅ c ✅ d ✅ | ✅ | ✅ | distractors fixed (row 17) |
| light-exception | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | |
| swallowed-interrupt | b | b ✅ | a ✅ c ✅ d ✅ | ✅ | ✅ | stem fixed (row 14) |
| checked-rollback | b | b ✅ | a ✅ c ✅ d ✅ | ✅ | ✅ | (c) replaced (row 19) |
| log-and-rethrow-review | a,b | a,b ✅ | c ✅ d ✅ | ✅ | ✅ | (b) fixed (row 15) |
| design-payment-errors | idea units | checklist ✅ | n/a | ✅ | ✅ | |

Validator: `check_questions.mjs` 0 errors, 0 warnings; 18 questions, 45 points (junior 12, middle 14, senior 19); interview pool: one open question per level.

## Translations

### ru: README.ru.md

- Translated from: the current canonical file (`source_commit: null`: README.md has uncommitted changes and was never committed in this form). Canonical changed since then: no.
- Structure: extractor counts equal (409 units, 38 fenced blocks, 2 snippets, 78 footnotes defined, 0 undefined). The sequence of 202 footnote references and the 20 relative links are identical. All code and output blocks were copied programmatically from README.md (identical, comments untranslated); the two flowcharts are translated and render (check_mermaid 3/3). All 16 runnable blocks re-run from the Russian file: 16/16 match.
- Sentence-by-sentence back-translation: checked quantifiers ("usually", "only", "always", "may", "can"), versions (Java SE 7, Java 9, JDK 14/15/17, Java 1.4, Java 8), quotes (JLS, Tutorials, Google, AWS, Hejlsberg, OWASP) and attributions. Quoted English sentences are rendered as Russian translations inside «», keeping the attribution and footnote.
- Terms: glossary terms used (трассировка стека, фрейм, стек вызовов, переопределение, фактически финальная (effectively final), подкласс/суперкласс, проводка); new rows added to `docs/glossary/ru.md`: abrupt completion, cause, checked exception, exception chaining, exception handler, idempotency key, interrupted status, multi-catch, precise rethrow, retry, suppressed exception, try-with-resources, uncaught exception, unchecked exception, wrapped exception. Lesson titles in links follow the Russian titles of the linked lessons where they exist (`Records, enums и sealed-типы`, `Методы и передача параметров`, ...).

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| — | whole file | ✅ FAITHFUL | | | No drift found |

### ru: questions.ru.md

- Same ids (18), option keys and order, ✅/❌ marks (54), checklist ids (15), footnote references (111) and links as questions.md; no YAML blocks; code blocks copied programmatically. The validator checks the translation next to the canonical file: 0 errors.
- Distractors were re-read to confirm they stay exactly as wrong in Russian (in particular `npe-without-trace` (a), `light-exception` (d), `checked-rollback` (c)).

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| — | whole file | ✅ FAITHFUL | | | No drift found |

## Sources consulted

All accessed 2026-10-29.

1. S1 [JLS SE 21, Chapter 11 Exceptions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html) (§11 intro, 11.1.1–11.1.3, 11.2, 11.2.2, 11.2.3, 11.3), tier 1
2. S2 [JLS SE 21, Chapter 14](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html) (§14.1, 14.17, 14.18, 14.20, 14.20.1–14.20.3.2), tier 1
3. S3 [JLS SE 21, Chapter 8](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html) (§8.1.2, 8.4.6, 8.4.8.3, 8.8.5), tier 1
4. S4 [JLS SE 21, Chapter 13](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html) (§13.4.21), tier 1
5. S5 Java SE 21 API, java.lang: [Throwable](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html), Exception, RuntimeException, Error, VirtualMachineError, OutOfMemoryError, NullPointerException, IllegalArgumentException, IllegalStateException, NumberFormatException, ArithmeticException, ArrayIndexOutOfBoundsException, Integer, AutoCloseable, InterruptedException, Thread, ThreadGroup, StackTraceElement, System, tier 1
6. S6 Java SE 21 API, other packages: [Closeable](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/Closeable.html), UncheckedIOException, Files, ConnectException, SocketTimeoutException, Function, Stream; S6' [ExecutorService](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ExecutorService.html) (questions only), tier 1
7. S7 [Java SE 7 technotes: Catching Multiple Exception Types and Rethrowing Exceptions with Improved Type Checking](https://docs.oracle.com/javase/7/docs/technotes/guides/language/catch-multiple.html), tier 1
8. S8 [The Java Tutorials: Exceptions](https://docs.oracle.com/javase/tutorial/essential/exceptions/index.html) (definition, catchOrDeclare, catch, finally, tryResourceClose, chained, creating, runtime, advantages; written for JDK 8), tier 1
9. S9 [JEP 358](https://openjdk.org/jeps/358); S9' [JDK-8233014](https://bugs.openjdk.org/browse/JDK-8233014), tier 1
10. S10 [JDK 17 java command](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html), tier 1
11. S11 [JEP 213](https://openjdk.org/jeps/213), tier 1
12. S12 [jdk17u globals.hpp](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/globals.hpp) (raw file read with curl), tier 1
13. S13 [jdk17u graphKit.cpp](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/opto/graphKit.cpp) (raw file read with curl), tier 1
14. S14 [Java Thread Primitive Deprecation (SE 21)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/doc-files/threadPrimitiveDeprecation.html), tier 1
16. S16 [Spring Framework Reference: Rolling Back a Declarative Transaction](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/rolling-back.html), tier 1
17. S17 [Stripe API: Errors](https://docs.stripe.com/api/errors), tier 1
18. S18 [Stripe API: Idempotent requests](https://docs.stripe.com/api/idempotent_requests), tier 1
19. S19 [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html), tier 1
20. S20 [OWASP Error Handling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html), tier 1
21. S21 [MITRE CWE-209](https://cwe.mitre.org/data/definitions/209.html), tier 1
22. S22 [Amazon Builders' Library: Timeouts, retries, and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) (redirected from aws.amazon.com/builders-library), tier 2
23. S23 [Google Java Style Guide §6.2](https://google.github.io/styleguide/javaguide.html#s6.2-caught-exceptions), tier 2
24. S24 [Kotlin documentation: Exceptions](https://kotlinlang.org/docs/exceptions.html), tier 1
25. S25 [Artima: The Trouble with Checked Exceptions (Hejlsberg, 2003)](https://www.artima.com/articles/the-trouble-with-checked-exceptions), tier 2
26. S26 `javap` on JDK 17.0.11 (class hierarchies of NullPointerException, IllegalStateException, IOException, FileNotFoundException, SocketException, StackOverflowError, InterruptedException, SQLException), execution evidence
