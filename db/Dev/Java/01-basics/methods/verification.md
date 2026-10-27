---
id: java.basics.methods
checked_at: 2026-10-26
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
    revision: "uncommitted (repository has no commits yet); source_commit: null"
    status: draft -> verified
  - path: questions.ru.md
    revision: "uncommitted (repository has no commits yet); source_commit: null"
    status: draft -> verified
counts:
  claims: 124
  verified: 124
  blocking: 0
  advisories: 6
  code_blocks: 54
  questions: 18
---

# Verification ledger: Methods and parameter passing

## Summary

- Result: **PASS** (Fix mode: the 21 blocking findings of the first pass were fixed and the changed text re-verified in this run).
- Checked: 124 claim rows in README.md (every unit of `extract_units.py` was walked: 344 units, 60 footnotes, all defined and used); 18 questions (key, every option, every explanation); 54 code blocks (41 in README.md including 3 Mermaid diagrams and 2 snippets, 13 non-YAML blocks in questions.md); 2 translations (ru), see "Translations".
- Blocking findings: 0 (21 found and fixed, see below). Advisories: 6.
- No wrong answer key: an independent blind solve (a subagent given only stems and options, keys and explanations stripped) matched all 18 keys and flagged five wording points, fixed below (fixes 17–21).
- Every runnable block was executed on Temurin 17.0.11+9 (Windows x64) from the files written by `extract_units.py` after the last edit; outputs matched exactly, except the two run-dependent blocks, which the text labels as such: the `javap` listing for `Calls.java` (matched as a contiguous part of the real `javap -c -p` output) and `Depth.java` (recursion depth, labelled "one run", other runs quoted).
- Every Mermaid diagram renders (`check_mermaid.py`: 3 of 3 in README.md and 3 of 3 in README.ru.md).
- Not checked / residual risk:
  - Behaviour on JDK 18–25 is not executed (only JDK 17 is installed). The language rules cited (JLS 17 §8.4, §15.12, §13.4.23) are unchanged in the JLS 21 text read for the earlier lessons; the virtual-thread facts are from JEP 444 (JDK 21), not executed.
  - `FreqInlineSize` = 325 is the x86/x64 platform default in jdk17u (`c2_globals_x86.hpp`); other CPUs were not checked, and the text scopes the value to x86 and x64.
  - The `-Xss` defaults per OS are quoted from the JDK 17 `java` page; only Windows was run.
  - The HotSpot messages "callee is too large" and "hot method too big" are attributed to C1 and C2 from the jdk17u source; their wording may change in later JDKs.

## Blocking findings

None.

## Fixed in this run

First-pass findings and the edits that resolved them. Each changed sentence was re-verified against the evidence in the row; locations are approximate (before the fix).

| # | Location | First-pass verdict | Claim (as written) | What is actually true | Evidence | Fix applied |
|---|----------|---------|--------------------|-----------------------|----------|---------------|
| 1 | README.md:103 | 💬 OPINION | "one of the most common interview questions" | Popularity claim with no source. | n/a | Removed. |
| 2 | README.md:107, 151 | ✏️ IMPRECISE | "A method with a return type must end with `return value;` or a `throw`" | §8.4.7 forbids a body that *can complete normally*; an infinite loop also satisfies it. | S3 §8.4.7 | "Execution must not reach the end … it leaves through `return value;` or an exception". |
| 3 | README.md:111 | ✏️ IMPRECISE | "Its size is set per thread (`-Xss`, or the `Thread` constructor)" | `-Xss` sets the size for the JVM's threads; only the constructor is per thread. | S11 `-Xss`; S12 Thread; execution (`XssDefault`) | "set for the JVM's threads with `-Xss`, or for one thread through the `Thread` constructor". |
| 4 | README.md:112 | ✏️ IMPRECISE | "inlines only small callees (35 bytes, or 325 for hot ones in C2)" | "only" is too strong (other inlining rules exist), and 325 is a platform default. | S11 JIT options; S15 `c2_globals_x86.hpp` | "its size limits for inlining are 35 bytes … or 325 for frequently called callees in C2 on x86 and x64". |
| 5 | README.md:205 | ✏️ IMPRECISE | "a reference, a pointer to an object" | Reference values are pointers to objects, or the null reference. | S1 §4.3.1 | Added "(or `null`)". |
| 6 | README.md:199 | 💬 OPINION | "A useful rule: if a method does not use the object's state, it can be `static`." | Unattributed rule; the precise condition is §8.4.3.2's list (no `this`, `super`, instance members). | S3 §8.4.3.2 | "A method that does not use `this`, `super` or the instance fields and instance methods of its class can usually be declared `static`." |
| 7 | README.md:322 | 💬 OPINION | "A common use, as here, is a short overload that fills in a default" | Frequency claim without source. | n/a | "Here the short overload fills in a default …". |
| 8 | README.md:355 | ✏️ IMPRECISE | "`printf` is the varargs method you meet most often" | The Tutorials say varargs are most commonly seen "with the printing methods". | S9 Arbitrary Number of Arguments | Attributed to the Java Tutorials with their wording. |
| 9 | README.md:647 | 🕓 UNSCOPED | "Rewriting a method in tail-recursive form does not help on HotSpot 17" | Shown by one executed example; no specification states it. | execution (`TailCall`) | "did not help on HotSpot 17 in this test". |
| 10 | README.md:682 | 💬 OPINION | "that is where several well-known bugs come from" | Unsourced. | n/a | "that explains the surprises in this program". |
| 11 | README.md:720 | 💬 OPINION | "a fraud check that silently passes looks exactly like this" | Rhetorical; replaced with the observed fact. | execution (`javac -Xlint:all`, no warning) | "`javac` compiles it without a warning, and the block-list check silently lets the id through." |
| 12 | README.md:721 | ❓ UNVERIFIED | "a type variable cannot stand for `int`" | Type arguments are reference types or wildcards (§4.5.1); `asList` returns `List<T>`. | S1 §4.5.1; S13 Arrays.asList | Reworded with both citations. |
| 13 | README.md:729 | 💬 OPINION | "let static analysis flag calls such as `contains` with an argument of an unrelated type" | Tool recommendation without a source. | n/a | Replaced with the fixes the program demonstrates (explicit types; different names). |
| 14 | README.md:750 | 💬 OPINION | "treat a new overload … as a behaviour change, and prefer a new method name" | Recommendation presented as fact. | S6 §13.4.23 | Restated as the consequence of §13.4.23. |
| 15 | README.md:754 | ✏️ IMPRECISE | "In services it usually appears in one of these shapes" and CWE paraphrase "exhausts the stack" | "usually" unsourced; CWE-674 says "consuming excessive resources, such as … the program stack". | S17 | "can take shapes such as"; CWE wording followed. |
| 16 | README.md:801, 807, 850 | ✏️ IMPRECISE | "reserves stack space only for a few annotated critical sections"; "`-XX:ThreadStackSize` is the same setting"; "Frame size depends on whether a method is interpreted or compiled"; "Any recursion can be rewritten …" | JEP 270 gives no count; the `java` page says "similar to `-Xss`"; the frame-size cause was inferred, not sourced; "any" is an unsourced absolute. | S14 JEP 270; S11; execution (`Depth`, `-Xint`) | Reworded to what the sources and runs show; heap allocation of the `Deque` cited to JVMS §2.5.3. |
| 17 | questions.md `frames-true` | ✏️ IMPRECISE (blind solve) | Stem "about method calls on HotSpot (JDK 17)" with option (e) "When a thread needs a larger stack than is permitted …" | (e) is the JVMS wording; on HotSpot an overflow in native or VM code can crash the JVM instead, and inlined callees have no physical frame. | S8 §2.5.2, §2.6 | Stem scoped to Java code and to the JVM Specification's model; (e) says "a thread running Java code … a larger JVM stack". |
| 18 | questions.md `soe-trace` | ✏️ IMPRECISE (blind solve) | "The stack trace has exactly 1024 lines" | `printStackTrace` prints a header line plus 1024 `at` lines. | execution (`Cycle`) | "1024 frames (`at …` lines)". |
| 19 | questions.md `blocked-ids` | ✏️ IMPRECISE (blind solve) | `Set<Long> blockedIds = loadBlockedIds();` | With a `TreeSet<Long>`, `contains(Integer)` throws `ClassCastException` instead of returning `false`. | S13 Collection.contains | `new HashSet<>(loadBlockedIds())`. |
| 20 | questions.md `deep-tree` | 🕓 UNSCOPED (blind solve) | Option (c) about virtual threads, stem without a JDK version | Virtual threads are final only in JDK 21. | S16 JEP 444 | Stem says "A service on JDK 21". |
| 21 | questions.md `new-overload`, `overload-phases` | ✏️ IMPRECISE | "restarts it" (the JAR or the service?); "apply without conversion of the primitive kind" | Ambiguous wording. | S6 §13.4.23; S3 §15.12.2, S2 §5.3 | "restarts the service"; "apply in phase 1, by identity and by widening reference conversion". |

## Advisories

- `README.md`: about 35 minutes of reading, at the upper end of the 20–35 minute range in write-lesson; no layer exceeds its budget.
- `README.md` cites The Java Tutorials, which say they were "written for JDK 8". Every claim cited to them is also backed by JLS 17 (§8.4.1, §8.4.2), and the behaviour was executed on JDK 17.
- `questions.md` `frames-true` (d) and `huge-mapper` (a) refer to executed lesson examples rather than a document; the facts are backed by execution recorded in this ledger.
- `questions.md` `merge-helpers` (a) is longer than the distractors (cue). Its two parts are both needed for the item to be correct, so it was kept.
- `questions.md` `remove-index` was drafted and removed before publication (never published), to keep the bank at 18 questions; its id is not used.
- `README.md` `Calls.java` block: the program's own output is `300` (stated in prose); the following text block is `javap` output, not program output.

## Claims: README.md

Sources are numbered as in "Sources consulted". All accessed 2026-10-26.

| ID | Line | Claim | Risk | Verdict | Evidence |
|----|------|-------|------|---------|----------|
| C001 | 107 | A method has a result (type or `void`), name, parameters, body | low | ✅ VERIFIED | S3 §8.4, §8.4.5 grammar `Result MethodDeclarator` |
| C002 | 107 | A method with a return type must not be able to complete normally | med | ✅ VERIFIED | S3 §8.4.7: "compile-time error occurs if the body of the method can complete normally" |
| C003 | 107, 151 | `void` method may use `return;`; `return` with value in a `void` method is an error | low | ✅ VERIFIED | S5 §14.17: errors for "return … with no value … not declared void" and "with value … declared void" |
| C004 | 108, 164 | static = class method, invoked without an object, `this` prohibited; instance method always invoked with respect to an object (`this`) | med | ✅ VERIFIED | S3 §8.4.3.2 |
| C005 | 109, 203 | Argument values initialize newly created parameter variables (pass by value) | high | ✅ VERIFIED | S3 §8.4.1: "the values of the actual argument expressions initialize newly created parameter variables" |
| C006 | 109, 203 | Tutorials: primitives and references are both passed by value | high | ✅ VERIFIED | S9: "Reference data type parameters, such as objects, are also passed into methods by value." |
| C007 | 205 | Reference values are pointers to objects, or null | med | ✅ VERIFIED | S1 §4.3.1 |
| C008 | 205 | Two variables with the same reference see each other's state changes | med | ✅ VERIFIED | S1 §4.3.1-300 |
| C009 | 110 | Overloads chosen at compile time from compile-time types | high | ✅ VERIFIED | S3 §8.4.9-200 |
| C010 | 110, 438–444 | Three phases: strict (no boxing, no varargs), loose (boxing), varargs; later phase only if earlier found none | high | ✅ VERIFIED | S4 §15.12.2-200…210-C |
| C011 | 110, 444 | Most specific chosen; otherwise ambiguous compile-time error | high | ✅ VERIFIED | S4 §15.12.2.5-530-C "the method invocation is ambiguous, and a compile-time error occurs" |
| C012 | 111, 392 | New frame per invocation; frames on the thread's private JVM stack; destroyed on normal or abrupt completion | med | ✅ VERIFIED | S8 §2.5.2, §2.6 |
| C013 | 111, 392 | Larger stack than permitted → `StackOverflowError` | high | ✅ VERIFIED | S8 §2.5.2-200-A |
| C014 | 111 | `-Xss` sets thread stack size; `Thread` constructor takes a per-thread `stackSize` | med | ✅ VERIFIED | S11 `-Xss`; S12 Thread(…, long stackSize) |
| C015 | 112, 929 | Default `DontCompileHugeMethods` true, `HugeMethodLimit` 8000, larger methods not compiled | high | ✅ VERIFIED | S15 `compiler_globals.hpp` L368–373; `compilationPolicy.cpp` `can_be_compiled` L131; OSR path calls it too (L156); PrintFlagsFinal `DontCompileHugeMethods = true` |
| C016 | 112, 916 | `MaxInlineSize` 35 (C2), `C1MaxInlineSize` 35, `FreqInlineSize` platform-dependent, 325 on x86/x64 | high | ✅ VERIFIED | S11 Advanced JIT options; S15 `c2_globals_x86.hpp` L45; PrintFlagsFinal on 17.0.11 |
| C017 | 118 | A method declares executable code invoked with arguments | low | ✅ VERIFIED | S3 §8.4-100 |
| C018 | 151 | `return` transfers control to the invoker; its value becomes the value of the invocation | low | ✅ VERIFIED | S5 §14.17-200 |
| C019 | 155 | Parameters are the variables in the declaration, arguments the values passed; must match in type and order | low | ✅ VERIFIED | S9 Note |
| C020 | 157 | New parameter variables per call; cease to exist when the body completes | low | ✅ VERIFIED | S1 §4.12.3-100-D.1 |
| C021 | 158 | Two formal parameters with the same name: error | low | ✅ VERIFIED | S3 §8.4.1-340 |
| C022 | 159 | `final` parameter cannot be assigned | low | ✅ VERIFIED | S3 §8.4.1-350 |
| C023 | 160 | Arguments evaluated left to right, each fully before the next | med | ✅ VERIFIED | S4 §15.7.4 |
| C024 | 199 | A method not using `this`, `super`, instance members can usually be static | med | ✅ VERIFIED | S3 §8.4.3.2-110 (what a static context prohibits) |
| C025 | 199 | `Account`: instance methods change one object; `withBalance` static | low | ✅ VERIFIED | execution B03 (`750 100`) |
| C026 | 246–248 | Three calls: primitive unchanged, object changed, reassignment lost | high | ✅ VERIFIED | execution B05 (`500 600`); S9 moveCircle example |
| C027 | 250, diagram | `acct` and `account` copies of one reference; assignment repoints only the parameter | med | ✅ VERIFIED | S3 §8.4.1; S1 §4.3.1; execution B05 |
| C028 | 259–286 | `swap` cannot swap the caller's variables | high | ✅ VERIFIED | S3 §8.4.1; execution B07 |
| C029 | 286 | A method can change mutable objects it receives but never which object/value the caller's variables hold | high | ✅ VERIFIED | S3 §8.4.1; S1 §4.3.1-300; S9 |
| C030 | 290 | Same name, signatures not override-equivalent → overloaded | low | ✅ VERIFIED | S3 §8.4.9-100 |
| C031 | 290 | Signature = name + parameter types (+ type parameters); return type not part; two methods differing only by return type cannot be declared | high | ✅ VERIFIED | S3 §8.4.2-100, -200; S9b "The compiler does not consider return type when differentiating methods"; execution (`ReturnOnly`: "method parse(String) is already defined") |
| C032 | 322 | Compiler picks by number and compile-time types of arguments | med | ✅ VERIFIED | S3 §8.4.9-200 |
| C033 | 322 | Tutorials: use overloading sparingly, less readable | low | ✅ VERIFIED | S9b Note "Overloaded methods should be used sparingly" (attributed) |
| C034 | 326 | Varargs: ellipsis, at most one, last position, declared type is an array | med | ✅ VERIFIED | S3 §8.4.1-200, -400-B |
| C035 | 355 | Any number of arguments including none, collected in a new array; or pass an array | med | ✅ VERIFIED | S9 Arbitrary Number of Arguments; S4 §15.12.4.2-200; execution B11 |
| C036 | 355 | Tutorials: varargs most commonly seen with printing methods, `printf(String, Object...)` | low | ✅ VERIFIED | S9 |
| C037 | 359 | Without a base case a method keeps calling itself until the stack runs out | med | ✅ VERIFIED | execution B13; S8 §2.5.2 |
| C038 | 392 | `StackOverflowError` API: "because an application recurses too deeply" | low | ✅ VERIFIED | S12 StackOverflowError |
| C039 | 394 | Stack trace element 0 is the top of the stack (last invocation); last element the first | med | ✅ VERIFIED | S12 Throwable.getStackTrace |
| C040 | 416–426 | `CallStack` trace: validate, pay, main | low | ✅ VERIFIED | execution B15 |
| C041 | 438 | Three phases kept for compatibility with pre-Java SE 5.0 code | med | ✅ VERIFIED | S4 §15.12.2-200 |
| C042 | 440–441 | Strict context: identity, widening primitive, widening reference; loose adds boxing/unboxing | high | ✅ VERIFIED | S2 §5.3-200, -210 |
| C043 | 444 | Never chosen through varargs if applicable by fixed arity | high | ✅ VERIFIED | S4 §15.12.2-210-B note |
| C044 | 446 diagram | Phases → most specific → ambiguous | med | ✅ VERIFIED | S4 §15.12.2, §15.12.2.5 |
| C045 | 481–495 | `Resolution` output and its explanation: widening beats boxing; boxing then widening reference; varargs only in phase 3; `null` → `String`; static type decides | high | ✅ VERIFIED | execution B17; S4 §15.12.2; S2 §5.3-210-G (boxing followed by widening reference) |
| C046 | 492 | In phase 1 a variable arity method is treated as fixed arity (`b(int[])`) | high | ✅ VERIFIED | S4 §15.12.2-210-A note "a variable arity method is treated as a fixed arity method in the first phase" |
| C047 | 494 | Primitive subtyping `int <: long <: float <: double`; `format(1999)` picks `format(long)` | high | ✅ VERIFIED | S1 §4.10.1; S4 §15.12.2.5-300; execution B09 |
| C048 | 499–516 | `transfer(Integer,long)`/`(long,Integer)` with `(100, 2)`: ambiguous; javac message | high | ✅ VERIFIED | execution (`Ambiguous.java`, JDK 17 javac message identical); S4 §15.12.2.5 |
| C049 | 518 | `log(null)` with `log(String)`, `log(Integer)` ambiguous | med | ✅ VERIFIED | execution (`NullAmb.java`) |
| C050 | 522 | Invocation contexts do not narrow constants; javac message | high | ✅ VERIFIED | S2 §5.3 final note; execution (`Narrow.java`) |
| C051 | 523 | Methods with the same name in one class must have different erasures; javac "name clash" | high | ✅ VERIFIED | S3 §8.4.8.3-300 note; execution (`Erasure.java`) |
| C052 | 527 | Instance method: code found at run time by dynamic method lookup | med | ✅ VERIFIED | S3 §8.4.9-200 |
| C053 | 529 | Descriptor (signature + return type) of the most specific method used at run time | med | ✅ VERIFIED | S4 §15.12.2-110 |
| C054 | 533 | Varargs call evaluated as `new T[]{…}` unless k = n and last argument assignable to `T[]` | high | ✅ VERIFIED | S4 §15.12.4.2-200 |
| C055 | 551–561 | `VarargsEdges` output; `(String) null` wrapped, `(String[]) null` passed | high | ✅ VERIFIED | execution B21 |
| C056 | 561 | Uncast `count(null)`: javac passes null and prints the quoted warning | med | ✅ VERIFIED | execution (`VN.java`, JDK 17 javac) |
| C057 | 565 | JLS example: adding `m(Object...)` next to `m(Object)` changes `m(null)` | high | ✅ VERIFIED | S4 §15.12.2-210-A note |
| C058 | 566 | Non-reifiable varargs element type: unchecked warnings, heap pollution; `@SafeVarargs` is a programmer assertion suppressing them at declaration and invocations | med | ✅ VERIFIED | S3 §8.4.1-410; S3b §9.6.4.7 |
| C059 | 570 | Five run-time steps of an invocation | med | ✅ VERIFIED | S4 §15.12.4-100 |
| C060 | 570 | Frame contains target reference and argument values; they become parameters and `this` | med | ✅ VERIFIED | S4 §15.12.4.5-110, -120 |
| C061 | 572 | Frame: local variables and operand stack, sizes determined at compile time and supplied with the code | med | ✅ VERIFIED | S8 §2.6-110, -120 |
| C062 | 572 | Static: parameters from local 0; instance: `this` in 0, parameters from 1; long/double take two | high | ✅ VERIFIED | S8 §2.6.1-110, -300 |
| C063 | 572 | Operand stack prepares parameters and receives results | med | ✅ VERIFIED | S8 §2.6.2-200 |
| C064 | 594 | `javap -c -p` disassembles every method, private ones included | low | ✅ VERIFIED | S10 javap `-c`, `-p` |
| C065 | 596–639 | `javap` listing; slots 0–1/2 in `fee`, `this` 0 and 1–2 in `deposit`; `invokestatic`/`invokevirtual`; descriptor `(JI)J` | high | ✅ VERIFIED | execution (listing is a contiguous part of the real output); S8 §2.6.1 |
| C066 | 639 | `invokevirtual` dispatches on the object's (virtual) type | med | ✅ VERIFIED | S8 §2.11.8-100-A |
| C067 | 641 | Static invocation through an expression: evaluated, result discarded, not checked for null | high | ✅ VERIFIED | S4 §15.12.4.1-100-C-A and Example 15.12.4.1-1; execution (`Pricing.java` prints `EUR`) |
| C068 | 641 | `javac -Xlint:static` warns | low | ✅ VERIFIED | execution: "[static] static method should be qualified by type name" |
| C069 | 645 | JVMS permits fixed or dynamic stacks and user control of size; frame size implementation-dependent | med | ✅ VERIFIED | S8 §2.5.2-110; §2.6-120 |
| C070 | 645 | HotSpot thread stack size set with `-Xss` | low | ✅ VERIFIED | S11 `-Xss` |
| C071 | 647–674 | Tail-recursive `sumTo(10_000_000)` overflows on HotSpot 17, also with `-Xss64m` | high | ✅ VERIFIED | execution B25 (default and `-Xss64m`) |
| C072 | 676 | Recursion fits small bounded depth; a loop avoids the limit | low | ✅ VERIFIED | follows from C013, C071 and B36 |
| C073 | 682 | Resolution uses static types and prefers widening to boxing | high | ✅ VERIFIED | S4 §15.12.2; S3 §8.4.9 |
| C074 | 709–719 | `ApiSurprises` output; `List.remove(int)` vs `remove(Object)` | high | ✅ VERIFIED | execution B27; S13 List.remove(int), remove(Object) |
| C075 | 720 | `contains(Object)` uses equals; `Long.equals` true only for `Long`; no javac warning | high | ✅ VERIFIED | S13 Collection.contains "Objects.equals(o, e)"; Long.equals; execution (`-Xlint:all` silent, by the blind solver) |
| C076 | 721 | `asList` returns `List<T>`; type arguments are reference types; arrays are objects; list of one `int[]` | high | ✅ VERIFIED | S13 Arrays.asList; S1 §4.5.1, §4.3.1; execution |
| C077 | 723 | `valueOf(Object)` returns "null" for null; `valueOf(char[])` exists; `valueOf(null)` picks `char[]` and throws NPE with the quoted message | high | ✅ VERIFIED | S13 String.valueOf; S4 §15.12.2.5; execution + `javap` shows `valueOf:([C)` |
| C078 | 729 | Same NPE for a `char[]` variable holding null | low | ✅ VERIFIED | execution (`Pricing.java`) |
| C079 | 729 | Explicit types at the call remove the traps; overloads related by boxing/subtyping set the same trap | low | ✅ VERIFIED | follows from C073–C077 (executed) |
| C080 | 733 | Adding overloads is binary compatible; signature fixed at caller compile time; newly added methods not used by existing binaries; no run-time overload resolution | high | ✅ VERIFIED | S6 §13.4.23-100, -110 |
| C081 | 742–746 | `Audit` v1/v2 runs: Object, Object, String | high | ✅ VERIFIED | execution (javac/java with separate class path directories) |
| C082 | 750 | A new overload can cause an ambiguity error at the next compile only | med | ✅ VERIFIED | S6 §13.4.23-110 |
| C083 | 754 | CWE-674 definition | med | ✅ VERIFIED | S17: "does not properly control the amount of recursion … such as allocated memory or the program stack" |
| C084 | 756–757 | Input-driven depth and reference cycles in `toString`/`equals`/`hashCode` | low | ✅ VERIFIED | execution B32 (cycle); input-driven depth follows from C013 |
| C085 | 793–795 | `Cycle` output: SOE, 1024 frames, no `main` | high | ✅ VERIFIED | execution B32 (3 runs identical) |
| C086 | 799 | `MaxJavaStackTraceDepth` default 1024, 0 means all | high | ✅ VERIFIED | S15 `globals.hpp` L1357–1359; PrintFlagsFinal `1024` |
| C087 | 799 | With `=0` the trace has about 5,000 frames including `main` | med | ✅ VERIFIED | execution: 5034 and 5030 frames, `main` present; blind solver: 4828 |
| C088 | 799 | `jcmd <pid> Thread.print` prints all threads with stack traces | low | ✅ VERIFIED | S10 jcmd Thread.print |
| C089 | 801 | `StackOverflowError` extends `VirtualMachineError`; quoted description | med | ✅ VERIFIED | S12 StackOverflowError ("extends VirtualMachineError"), VirtualMachineError |
| C090 | 801 | JEP 270: SOE in the middle of modifications can leave data inconsistent; HotSpot checks stack size at method invocation | high | ✅ VERIFIED | S14 Motivation ("stack-size checks are performed at method-invocation time (in HotSpot, at least)") |
| C091 | 801 | JEP 270 (JDK 9) reserves space only for annotated critical sections of privileged code (e.g. `ReentrantLock`); non-goal: other code | high | ✅ VERIFIED | S14 header "Release 9", Non-Goals, Description (`@ReservedStackAccess`) |
| C092 | 803 | Fixes in code; a larger stack moves the limit | low | ✅ VERIFIED | follows from C013 and execution B34/B36 |
| C093 | 807 | `-Xss` defaults: 1024 KB Linux/x64, macOS; Windows depends on virtual memory | high | ✅ VERIFIED | S11 `-Xss` |
| C094 | 807 | `-XX:ThreadStackSize` similar, in kilobytes | med | ✅ VERIFIED | S11 Advanced Runtime Options ("This option is similar to -Xss") |
| C095 | 807 | `-Xss` affects threads created without a size: ~9,500 vs ~101,000 frames | med | ✅ VERIFIED | execution (`XssDefault`: 9551 with `-Xss512k`, 101664 with `-Xss4m`) |
| C096 | 809 | `Thread` stackSize: approximate address space; deeper recursion / more threads; suggestion, rounding, ignoring; platform dependent | high | ✅ VERIFIED | S12 Thread(ThreadGroup, Runnable, String, long) |
| C097 | 841–850 | `Depth` numbers, run-to-run variation, `-Xint` lower; labelled one run | med | ✅ VERIFIED | execution (runs: 10074/208518, 10437/208490, 10331/521314, 10109/521226; `-Xint` 5412/94786) |
| C098 | 850 | `-Xint` runs everything in the interpreter | low | ✅ VERIFIED | S11 `-Xint` |
| C099 | 852 | Virtual threads final in JDK 21; stacks in heap as stack chunks, grow/shrink up to the platform thread stack size; G1 humongous limitation, half a region, as small as 512 KB | high | ✅ VERIFIED | S16 header "Release 21"; "Memory use and interaction with garbage collection" |
| C100 | 856 | A `Deque` is an object allocated on the heap | low | ✅ VERIFIED | S8 §2.5.3 ("the run-time data area from which memory for all class instances and arrays is allocated") |
| C101 | 903–910 | `Iterative` output; a million nested nodes iterative OK, recursive SOE | med | ✅ VERIFIED | execution B36 |
| C102 | 916 | Inlining on by default "to increase performance" | med | ✅ VERIFIED | S11 `-XX:+Inline` |
| C103 | 916 | C2 inlines at most 15 nested levels (`MaxInlineLevel`) | high | ✅ VERIFIED | S15 `c2_globals.hpp` L644; PrintFlagsFinal `15` |
| C104 | 916 | A getter/short helper from hot code is usually inlined | low | ✅ VERIFIED | C016; execution (`Inline::small … inline (hot)`) |
| C105 | 917 | `PrintInlining` is diagnostic, needs `-XX:+UnlockDiagnosticVMOptions` | med | ✅ VERIFIED | S15 `globals.hpp` L1023 (`DIAGNOSTIC`); S11 Advanced Options |
| C106 | 919–925 | Quoted PrintInlining lines for 10- and 402-byte methods | med | ✅ VERIFIED | execution (`Inline.java`, lines copied) |
| C107 | 925 | "callee is too large" from C1; "hot method too big" from C2, each for a callee above its size limit | med | ✅ VERIFIED | S15 `c1_GraphBuilder.cpp` L3816; `bytecodeInfo.cpp` L184–188 |
| C108 | 926 | 9002-byte method: no PrintCompilation line by default; compiled at levels 3 and 4 with `-XX:-DontCompileHugeMethods` | high | ✅ VERIFIED | execution (`Huge.java`) |
| C109 | 926 | Generated or huge methods can stay interpreted for the life of the process | med | ✅ VERIFIED | C015 (no compilation path for them while the flag is on) |
| C110 | 927 | `code_length` < 65536 | high | ✅ VERIFIED | S8b §4.7.3 |
| C111 | 927 | Parameter slots ≤ 255 including `this`; long/double count two | high | ✅ VERIFIED | S8b §4.3.3-200 |
| C112 | 927 | javac errors `code too large`, `too many parameters`; static with 255 ints compiles, instance does not | med | ✅ VERIFIED | execution (`TooLarge`, `TooMany`, `Max255`) |
| C113 | 928 | Varargs call evaluated as if creating a new array | med | ✅ VERIFIED | S4 §15.12.4.2-200 |
| C114 | 928 | `EnumSet.of`: fixed-arity overloads for 1–5 elements, varargs version likely slower | med | ✅ VERIFIED | S13 EnumSet.of |
| C115 | 932–942 | Misconceptions (11 bullets) restate C005–C113 | med | ✅ VERIFIED | same evidence as the claims they restate; `count++` on `Integer`: S4 §15.14.2-200 (boxing before storing into the variable), execution (`Counter.java`: `1 2`) |
| C116 | 199, 527, 757, 910, 914 | Relative links to other topics resolve | low | ✅ VERIFIED | folders exist: `02-oop/classes-and-objects`, `02-oop/inheritance-and-polymorphism`, `02-oop/equals-hashcode-tostring`, `04-algorithms/stacks-queues-heaps`, `09-jvm/jit-optimizations` |
| C117 | 103–105 | "Why it matters" statements | low | ✅ VERIFIED | descriptive of the lesson's layers, no external fact |
| C118 | 145–149 | `Fees` output (integer division 999·150/10000 = 14) | low | ✅ VERIFIED | execution B01 |
| C119 | 314–320 | `Money` output | low | ✅ VERIFIED | execution B09 |
| C120 | 347–353 | `Total` output | low | ✅ VERIFIED | execution B11 |
| C121 | 385–390 | `Recursion` output | low | ✅ VERIFIED | execution B13 |
| C122 | 948–968 | Interview questions (no factual content) | low | ✅ VERIFIED | n/a (questions only) |
| C123 | 974–988 | Check-yourself items match the outcomes | low | ✅ VERIFIED | frontmatter outcomes |
| C124 | 992–996 | Further reading links point at the sections described | low | ✅ VERIFIED | S3, S4, S6, S8, S14 anchors opened |

## Code: README.md

Runtime: OpenJDK 17.0.11+9 (Temurin), Windows x64. Blocks were compiled with `javac` and run with `java` from `extract_units.py` output by a runner that compares with the next `text` block.

| Block | Lines | Command | Result |
|-------|-------|---------|--------|
| B01 Fees | 120–141 | `javac`/`java Fees` | ✅ output matches |
| B03 Account | 166–191 | `java Account` | ✅ output matches |
| B05 PassByValue | 207–236 | `java PassByValue` | ✅ output matches |
| B07 Swap | 261–277 | `java Swap` | ✅ output matches |
| B09 Money | 292–312 | `java Money` | ✅ output matches |
| B11 Total | 328–345 | `java Total` | ✅ output matches |
| B13 Recursion | 361–383 | `java Recursion` | ✅ output matches |
| B15 CallStack | 396–414 | `java CallStack` (exit 1) | ✅ output matches, including the trace |
| B17 Resolution | 456–479 | `java Resolution` | ✅ output matches |
| B19 transfer | 502–507 | snippet; full class `Ambiguous.java` compiled | ✅ javac error B20 matches |
| B21 VarargsEdges | 535–549 | `java VarargsEdges` | ✅ output matches |
| B23 Calls | 574–590 | `java Calls`; `javap -c -p Calls` | ✅ prints `300`; B24 is a contiguous part of the `javap` output |
| B25 TailCall | 649–667 | `java TailCall`; `java -Xss64m TailCall` | ✅ output matches (both) |
| B27 ApiSurprises | 684–707 | `java ApiSurprises` | ✅ output matches |
| B29 valueOf | 725–727 | `ValueOfNull.java` | ✅ first line of the trace matches |
| B30 Audit | 736–740 | snippet; v1/v2/Client compiled into separate directories | ✅ B31 matches |
| B32 Cycle | 759–791 | `java Cycle` (3 runs) | ✅ output matches |
| B34 Depth | 811–839 | `java Depth` (4 runs), `java -Xint Depth` | ✅ run-dependent; labelled "one run"; quoted numbers are from real runs |
| B36 Iterative | 856–901 | `java Iterative` | ✅ output matches |
| B38 PrintInlining | 919–923 | `java -XX:+UnlockDiagnosticVMOptions -XX:+PrintInlining Inline` | ✅ lines present in the output |
| Mermaid ×3 | 252, 428, 446 | `check_mermaid.py` | ✅ render |

## Code: questions.md

| Question | Command | Result |
|----------|---------|--------|
| `topup-wallet`, `retry-counter`, `overload-phases`, `static-type-overload` | `check_questions.mjs` (runs `output` items) and manual runs | ✅ match the keys |
| `static-cart` | `javac Cart.java` | ✅ quoted error message |
| `overload-by-return` | `javac ReturnOnly.java` (same shape) | ✅ "is already defined" |
| `varargs-calls` | `javac`/`java` with (a)(b)(c)(e); `Bad.java` with (d) | ✅ (d) fails with "cannot be applied to given types" |
| `pay-overloads` | `java Main` | ✅ prints `pay(long, Object)` |
| `local-slot` | `javap -c Acc` | ✅ `lload_1`, `iload_3` |
| `blocked-ids` | `ApiSurprises` with and without `-Xint` | ✅ `false` both |
| `soe-trace`, `deep-tree`, `huge-mapper`, `merge-helpers` | lesson runs `Cycle`, `Iterative`, `Huge`, `Inline` | ✅ |

## Questions: questions.md

Blind solve by an independent subagent (stems and options only), then key comparison.

| Q | Blind solve | Key | Distractors | Explanations | Verdict | Note |
|---|-------------|-----|-------------|--------------|---------|------|
| topup-wallet | `300 300` | ✅ | n/a | ✅ | ✅ | |
| retry-counter | `1 [retry retry ]` | ✅ | n/a | ✅ | ✅ | |
| static-cart | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | |
| overload-by-return | b | b ✅ | a ✅ c ✅ d ✅ | ✅ | ✅ | |
| varargs-calls | a,b,c,e | a,b,c,e ✅ | d ✅ | ✅ | ✅ | |
| explain-pass-by-value | checklist | ✅ | n/a | ✅ | ✅ | open |
| overload-phases | output | ✅ | n/a | ✅ | ✅ | wording fixed (fix 21) |
| pay-overloads | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | |
| static-type-overload | output | ✅ | n/a | ✅ | ✅ | |
| local-slot | 3 | 3 ✅ | n/a | ✅ | ✅ | |
| frames-true | a,b,e | a,b,e ✅ | c ✅ d ✅ | ✅ | ✅ | stem scoped (fix 17) |
| explain-overload-resolution | checklist | ✅ | n/a | ✅ | ✅ | open |
| blocked-ids | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | `HashSet` made explicit (fix 19) |
| soe-trace | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | "1024 frames" (fix 18) |
| deep-tree | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | JDK 21 in stem (fix 20) |
| new-overload | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | |
| huge-mapper | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | (c) checked: a 402-byte method too large to inline was still compiled at levels 3 and 4 |
| merge-helpers | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | |

Validator: `check_questions.mjs` 0 errors, 0 warnings; 18 questions, junior 6 / middle 6 / senior 6, one interview-pool question per level or more.

## Translations

### ru: README.ru.md

- Translated from: the current canonical file (`source_commit: null`; the repository has no commits). Canonical changed since then: cannot be determined by git; the translation was regenerated and re-checked after the last canonical edit in this run.
- Structure: 344 units in both files; 34 headings in both; 148 footnote references in identical order; 60 footnote definitions copied verbatim; all 38 non-Mermaid code blocks are byte-identical (inserted from the canonical file by script); the 3 Mermaid diagrams have translated labels with the same nodes and edges and render.
- Sentence-by-sentence back-translation: no drift found in quantifiers, modality, numbers or versions. One wording fixed during the check: "в сервисе — контроллер или потребитель сообщений" added "messages" to "consumer"; changed to "контроллер или consumer".
- Terminology: follows `docs/glossary/ru.md`; rows added for the terms of this topic (frame, call stack, overloading, overload resolution, most specific method, signature, instance method, class method, pass by value, varargs-related terms, inlining, identity / widening / narrowing conversion, stack trace and others). Quoted API wording is kept in English with a Russian gloss in parentheses.

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| 1 | README.ru.md, StackOverflowError section | ➕ ADDED (fixed) | a controller or consumer | контроллер или потребитель сообщений | "messages" added; fixed to "контроллер или consumer" |

### ru: questions.ru.md

- Same ids, option letters and order, ✅/❌ marks and checklist ids as `questions.md` (checked by `check_questions.mjs`, 0 errors); all 13 code blocks byte-identical (inserted by script); no `yaml` blocks; footnote definitions copied verbatim.
- Back-translation of every stem, option and explanation: faithful; each distractor stays as wrong as in English (in particular `frames-true` (e), `deep-tree` (c), `merge-helpers` (a) keep their scope words "Java code", "JDK 21", "on x64", "usually").

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| — | — | — | — | — | None. |

## Sources consulted

All accessed 2026-10-26.

1. S1 [JLS 17, Chapter 4](https://docs.oracle.com/javase/specs/jls/se17/html/jls-4.html) (§4.3.1, §4.5.1, §4.10.1, §4.12.3), tier 1
2. S2 [JLS 17, Chapter 5](https://docs.oracle.com/javase/specs/jls/se17/html/jls-5.html) (§5.3), tier 1
3. S3 [JLS 17, Chapter 8](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html) (§8.4–§8.4.9); S3b [Chapter 9](https://docs.oracle.com/javase/specs/jls/se17/html/jls-9.html) (§9.6.4.7), tier 1
4. S4 [JLS 17, Chapter 15](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html) (§15.7.4, §15.12–§15.12.4.5, §15.14.2), tier 1
5. S5 [JLS 17, Chapter 14](https://docs.oracle.com/javase/specs/jls/se17/html/jls-14.html) (§14.17), tier 1
6. S6 [JLS 17, Chapter 13](https://docs.oracle.com/javase/specs/jls/se17/html/jls-13.html) (§13.4.23), tier 1
7. S8 [JVMS 17, Chapter 2](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html) (§2.5.2, §2.5.3, §2.6–§2.6.4, §2.11.8); S8b [Chapter 4](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-4.html) (§4.3.3, §4.7.3), tier 1
8. S9 [The Java Tutorials: Passing Information to a Method or a Constructor](https://docs.oracle.com/javase/tutorial/java/javaOO/arguments.html); S9b [Defining Methods](https://docs.oracle.com/javase/tutorial/java/javaOO/methods.html), tier 1 (official; written for JDK 8)
9. S10 [JDK 17 Tool Specifications: javap](https://docs.oracle.com/en/java/javase/17/docs/specs/man/javap.html), [jcmd](https://docs.oracle.com/en/java/javase/17/docs/specs/man/jcmd.html), tier 1
10. S11 [JDK 17 Tool Specifications: java](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html) (`-Xss`, `-Xint`, `-XX:ThreadStackSize`, `-XX:+UnlockDiagnosticVMOptions`, Advanced JIT Compiler Options), tier 1
11. S12 Java SE 17 API: [StackOverflowError](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/StackOverflowError.html), [VirtualMachineError](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/VirtualMachineError.html), [Thread](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Thread.html), [Throwable](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Throwable.html), tier 1
12. S13 Java SE 17 API: [List](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/List.html), [Collection](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Collection.html), [Long](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Long.html), [String](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/String.html), [Arrays](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Arrays.html), [EnumSet](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/EnumSet.html), tier 1
13. S14 [JEP 270: Reserved Stack Areas for Critical Sections](https://openjdk.org/jeps/270), tier 1
14. S15 OpenJDK jdk17u source: [compiler_globals.hpp](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/compiler/compiler_globals.hpp), [compilationPolicy.cpp](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/compiler/compilationPolicy.cpp), [globals.hpp](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/globals.hpp), [c2_globals.hpp](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/opto/c2_globals.hpp), [c2_globals_x86.hpp](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/cpu/x86/c2_globals_x86.hpp), [bytecodeInfo.cpp](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/opto/bytecodeInfo.cpp), [c1_GraphBuilder.cpp](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/c1/c1_GraphBuilder.cpp), [codeCache.cpp](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/code/codeCache.cpp), tier 1
15. S16 [JEP 444: Virtual Threads](https://openjdk.org/jeps/444), tier 1
16. S17 [CWE-674: Uncontrolled Recursion](https://cwe.mitre.org/data/definitions/674.html), tier 1
