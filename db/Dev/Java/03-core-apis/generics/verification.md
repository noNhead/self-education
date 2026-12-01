---
id: java.core-apis.generics
checked_at: 2026-10-30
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
  claims: 168
  verified: 168
  blocking: 0
  advisories: 6
  code_blocks: 43
  questions: 17
---

# Verification ledger: Generics

## Summary

- Result: **PASS** (Fix mode: the 16 first-pass findings below were fixed and the changed text re-verified in this run).
- Checked: 168 claim rows in README.md (grouped where one source passage supports several adjacent sentences); 17 questions (key, every option and every explanation); 43 code blocks in README.md (16 runnable Java programs, 4 snippets, 21 output/tool-output text blocks, 2 Mermaid diagrams), 2 runnable `output` questions plus 10 stem fragments in questions.md; 2 translations (ru).
- Blocking findings: 0 (16 found and fixed). Advisories: 6.
- Blind solve: an independent subagent solved all 17 questions with keys and explanations stripped (stems and options only), compiling and running every code-bearing item on JDK 17. All 17 answers matched the keys; its four wording flags were fixed or recorded as advisories.
- Runtime: Temurin 17.0.11 (`javac 17.0.11`, `java 17.0.11+9`), Windows 10. Every runnable block of README.md and README.ru.md was extracted and run by script; all 16 outputs match exactly (twice: after the last English edit and on the Russian file). Compile-error messages quoted in prose and tables come from compiling the full files in the scratch directory.
- Sources: JLS 21, JVMS 21, the Java Tutorials and the Java SE 21 API pages were downloaded and read as text in this session (accessed 2026-10-30); JEP 213, JEP 394, the Spring Javadoc and the InfoWorld report were opened with WebFetch.
- Not checked / residual risk:
  - The Java Tutorials generics trail says it was written for JDK 8. Every tutorial claim used here was cross-checked against JLS 21 or by execution on JDK 17; none depends on JDK 8 behaviour.
  - "javac gives a bridge method the line number of the class declaration" is shown by execution and `javap -l` on javac 17 only; no document states it. The text scopes it to javac 17.
  - The PECS attribution rests on a tier-2 report (InfoWorld, 2009) of Joshua Bloch's JavaOne talk; the book itself was not opened. The rule itself is backed by the Java Tutorials (tier 1).
  - The Spring Javadoc page served version 7.0.10; the class has existed since Spring 3.2, so the cited behaviour does not depend on the version.

## Blocking findings

None.

## Fixed in this run

First-pass findings from the author's own Full-mode pass (claims checked against the downloaded sources before the blind solve), and the edits that resolved them. Locations are approximate (before the fix).

| # | Location | First-pass verdict | Claim (as written) | What is actually true | Evidence | Fix applied |
|---|----------|--------------------|--------------------|-----------------------|----------|-------------|
| 1 | README.md:112 | ✏️ IMPRECISE | "every collection, `Optional`, `Comparator` and stream in Java code is generic" | Primitive streams (`IntStream`) are not generic; "every" is too strong. | API pages for Collection, Optional, Comparator | "the collection interfaces, `Optional` and `Comparator` are generic types, so you use generics whenever you use these APIs" |
| 2 | README.md:112 | 💬 OPINION | "designs APIs that callers cannot misuse" | Absolute and unsupported. | n/a | "designs APIs that are hard to misuse" |
| 3 | README.md:120 | ✏️ IMPRECISE | TL;DR "no `instanceof List<String>`" | `instanceof` with a parameterized type is allowed when the cast is checked (JLS §15.20.2), e.g. on a `List<String>` variable. | [JLS §15.20.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.20.2); execution (`l1 instanceof ArrayList<String>` prints `true`) | "no `instanceof List<String>` on an `Object`" |
| 4 | README.md:207 | ❓ UNVERIFIED | "Boxing has costs and traps of its own (unboxing `null` throws `NullPointerException`, and `==` compares references)" | No source cited in this lesson. | n/a | Reduced to a pointer: "Boxing has traps of its own; they are covered in [Variables, …]" |
| 5 | README.md:322–325 | ✏️ IMPRECISE | Table column "Accepts: only `List<Number>`" etc. | A `List<Number>` parameter also accepts subtypes such as `ArrayList<Number>`; the column is about element types. | [Tutorials: Generics, Inheritance, and Subtypes](https://docs.oracle.com/javase/tutorial/java/generics/inheritance.html) | Column renamed "Accepts lists of" with element types |
| 6 | README.md:584 | ❓ UNVERIFIED | "a type pattern (Java 16+)" | Needs a source. | [JEP 394](https://openjdk.org/jeps/394): Release 16, Closed / Delivered | "a type pattern, final since Java 16" with footnote |
| 7 | README.md:587 | ✏️ IMPRECISE | "A `Class<T>` object passed for this purpose is often called a run-time type token" | "Often" is a frequency claim; the source is Bracha's tutorial. | Bracha §7.3, §8 | "Bracha's generics tutorial calls a `Class<T>` object used this way a run-time type token" |
| 8 | README.md:597 | ❓ UNVERIFIED | "In production code it usually comes from old code with raw types, an unchecked cast, or a reflection or serialization library" | "Usually" is unsourced; reflection is outside the JLS rule. | [JLS §4.12.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.2) | "The operations in that list include calls on raw types and unchecked casts, so old code with raw types is a typical source." |
| 9 | README.md:626 | ✏️ IMPRECISE | "Per the JLS rule above, code that compiles without unchecked warnings and does not alias such arrays cannot cause heap pollution" | Too strong: code using reflection compiles without warnings and can still pollute; the JLS rule is about where pollution comes from. | JLS §4.12.2 | "By the JLS rule above, the source of the pollution is an operation that gave an unchecked warning, or an unsafe array alias, so the warnings point at the candidates." |
| 10 | README.md:740 | ✏️ IMPRECISE | "A frame for a method with the same name, at the line of the class declaration, is the bridge." | Stated as a general rule; shown only for javac 17. | Execution; `javap -l` shows `line 6: 0` for the bridge | Scoped: "javac 17 gave the bridge that line number (`javap -l` shows …)" |
| 11 | README.md:746 | ✏️ IMPRECISE | "the JVM itself does not use it, but reflection does"; "That is how `javap` printed the generic declaration" | JVMS: Oracle's JVM does not *check* Signature attributes at load or link time; they support reflection, debugging and compilation. The `javap` claim was an inference. | [JVMS §4.7.9](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html#jvms-4.7.9), §4.7.9.1 | Rewritten from JVMS wording; `javap -v Bounds` output of the Signature attribute quoted instead |
| 12 | README.md:746 | ✏️ IMPRECISE | Reifiable types listed without the nested-type case, as if complete | JLS §4.7 also lists nested types of reifiable parts. | JLS §4.7 | Added "or a nested type made only of reifiable parts" |
| 13 | README.md:820 | ❓ UNVERIFIED | "Request contexts and per-payment attributes are typical uses" | Frequency claim without a source. | n/a | "For example, a request context:" |
| 14 | README.md:921 | ✏️ IMPRECISE | "they collide as keys in one `Map<Id<?>, …>`. Frameworks that map these IDs to database columns or JSON see only the erased `Id` class." | Collision follows from `Record.equals` but was unshown; the framework sentence is false in general (field declarations keep generic types in `Signature`). | [Record.equals](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#equals(java.lang.Object)); execution (`HashSet` size 1) | Framework sentence removed; set-size line added to `TypedIds.java`; collision cites `Record.equals` |
| 15 | README.md:948, 952 | 💬 OPINION | "So the common design keeps the currency as a field"; "Where generics earn their keep in such code: …" | Popularity claim and unlabelled recommendation. | n/a | "So a design that keeps the currency as a field … fits better"; "as a rule of thumb (a judgement, not a standard)" |
| 16 | questions.md `diamond-meaning` (d), `primitive-type-arguments` (d), `heap-pollution-hunt` (b), `bridge-in-stack-trace` (c), `type-token-for-list` (d), `comparable-super-bound` (a), (c) | ❓ UNVERIFIED / ✏️ IMPRECISE | "With `var` the diamond has no target type"; "(or `OptionalDouble`)"; "which only an unchecked operation … can cause"; "A contract violation … is not reported as a ClassCastException"; "a cast changes only the static type"; "`CardPayment` implements `Comparable<Payment>`"; "compared through `compareTo` of their own type" | Unsourced side claims; the heap-pollution rule omitted the array-alias case; `CardPayment` inherits the interface (blind-solve flag). | JLS §4.12.2; [List.sort](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#sort(java.util.Comparator)) (`IllegalArgumentException` optional on contract violation); [JLS §15.16](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.16) | Side claims removed; array alias added; (c) of `bridge-in-stack-trace` rewritten with `List.sort`; cast explained with §15.16; "inherits" |

## Advisories

- `questions.md` `comparable-super-bound`: option (a) is the longest option (length cue), now slightly more so after the blind-solve wording fix.
- `questions.md` `comparable-super-bound` stem changes both the bound and the parameter type. As the blind solver noted, changing only one of them still compiles (`Comparable<T>` with `List<? extends T>` infers `T = Payment`). The claim in the stem is true as written.
- `questions.md` `heap-pollution-hunt` (b) works only if every writer receives the checked list; the stem now says "the shared list".
- `README.md` "PECS" attribution uses a tier-2 news report of Bloch's talk; cite *Effective Java* (3rd ed., Item 31) directly if a reviewer has the book.
- `README.md` Senior "Generics in a fintech codebase": the `Money` and typed-ID paragraphs are design judgements and are labelled so; a reviewer may want to align them with the future [Numbers and money](../bigdecimal-and-money/) lesson.
- The Java Tutorials pages carry a banner saying they were written for JDK 8; the lesson relies on them for terminology and guidelines, with JLS 21 or execution for every behavioural claim.

## Claims: README.md

Source keys: T = Java Tutorials generics trail page named in brackets; JLS/JVMS = Java SE 21 editions; API = Java SE 21 API page. All accessed 2026-10-30.

| ID | Line | Claim | Risk | Verdict | Evidence |
|----|------|-------|------|---------|----------|
| C001 | 112 | Collection interfaces, `Optional`, `Comparator` are generic types | low | ✅ VERIFIED | API: `interface Collection<E>`, `class Optional<T>`, `interface Comparator<T>` |
| C002 | 116 | Generic classes/interfaces/methods declare type parameters; users supply type arguments; compiler checks types | low | ✅ VERIFIED | T[why]: "Stronger type checks at compile time"; T[types]: type parameter vs type argument |
| C003 | 117 | Type arguments are reference types or wildcards; `List<int>` illegal; `List<Integer>` with autoboxing | high | ✅ VERIFIED | JLS §4.5.1 "Type arguments may be either reference types or wildcards"; JLS §4.5 "Seq<int> is illegal"; T[restrictions#instantiate] |
| C004 | 118 | Generic types invariant; read from `? extends`, write into `? super`; `Collections.copy` signature | high | ✅ VERIFIED | T[inheritance] "Box<Integer> is not a subtype of Box<Number>"; T[wildcardGuidelines]; API `copy(List<? super T> dest, List<? extends T> src)` |
| C005 | 119 | Erasure: replace type variables by bounds, insert casts; one class at run time | high | ✅ VERIFIED | T[erasure]; JLS §8.1.2 "All of these parameterized types share the same class at run time" |
| C006 | 120 | Restrictions list (new T(), new T[n], instanceof on Object, static T, same-erasure overloads, generic exceptions) | high | ✅ VERIFIED | T[restrictions] all seven headings; execution of Restrictions.java (fix 3) |
| C007 | 121 | Heap pollution only after unchecked warning or unsafe array alias; CCE at a later read | high | ✅ VERIFIED | JLS §4.12.2-310; execution HeapPollution.java |
| C008 | 129 | Without generics a collection gives `Object`s; reads need casts | low | ✅ VERIFIED | T[rawTypes] "a Box gives you Objects"; T[why] cast example |
| C009 | 129 | Tutorials name benefits: stronger compile-time checks, elimination of casts | low | ✅ VERIFIED | T[why] |
| C010 | 129 | Raw type = generic type without type arguments | low | ✅ VERIFIED | T[rawTypes] "the name of a generic class or interface without any type arguments" |
| C011 | 131–146 | RawList output, javac note | med | ✅ VERIFIED | Execution B00 (output matches) |
| C012 | 156–163 | `paymentIds.add(42)` error message for `List<String>` | med | ✅ VERIFIED | Execution TypedList.java: `incompatible types: int cannot be converted to String` |
| C013 | 168 | Generic type / type parameter / parameterized type / type argument terms | low | ✅ VERIFIED | T[types] "Type Parameter and Type Argument Terminology" |
| C014 | 168 | Naming conventions E, K, V, T | low | ✅ VERIFIED | T[types] "The most commonly used type parameter names" |
| C015 | 170 | Diamond since Java SE 7, informally called diamond, needs inferable context | med | ✅ VERIFIED | T[types#diamond] "In Java SE 7 and later … informally called the diamond" |
| C016 | 177 | `new HashMap()` without diamond is raw; unchecked conversion warning | low | ✅ VERIFIED | T[genTypeInference] "the compiler generates an unchecked conversion warning" |
| C017 | 181 | Primitive type cannot be a type argument | high | ✅ VERIFIED | JLS §4.5.1; §4.5 example |
| C018 | 181 | Autoboxing converts int to Integer | low | ✅ VERIFIED | T[restrictions#instantiate] "autoboxes 8 to Integer.valueOf(8)" |
| C019 | 183–205 | Boxing.java prints 2050 | low | ✅ VERIFIED | Execution B04 |
| C020 | 207 | Boxing traps covered in variables-and-types; collections lesson link | low | ✅ VERIFIED | Links resolve (pending_links.py: no broken links) |
| C021 | 213 | Class generic if it declares type parameters; section follows class name | low | ✅ VERIFIED | JLS §8.1.2-100, -110 |
| C022 | 213 | `Comparable<T>`, `Comparator<T>` are generic interfaces | low | ✅ VERIFIED | API `public interface Comparable<T>` |
| C023 | 213 | Generic method declares own type parameters; before return type | low | ✅ VERIFIED | JLS §8.4.4-100; T[methods] "appears before the method's return type" |
| C024 | 213 | A record can be generic | low | ✅ VERIFIED | Execution Pages.java (`record Page<T>` compiles) |
| C025 | 215–247 | Pages.java output | low | ✅ VERIFIED | Execution B06 |
| C026 | 249 | Each use of `Page<String>` gets `String` in place of `T` | low | ✅ VERIFIED | JLS §4.5.2 member types substitution (cited §4.5) |
| C027 | 253 | Compiler infers type arguments from arguments and target type | med | ✅ VERIFIED | JLS §8.4.4-120 "can often be inferred (§18)"; T[genTypeInference] target types |
| C028 | 253 | Type witness term and syntax | low | ✅ VERIFIED | T[genTypeInference] "specify the type parameter with a type witness" |
| C029 | 253 | Since Java SE 8 method argument is a target type; `processStringList(Collections.emptyList())` compiles | high | ✅ VERIFIED | T[genTypeInference#target_types] "This is no longer necessary in Java SE 8" |
| C030 | 255 | Inference picks most specific type; `pick` example infers Serializable | med | ✅ VERIFIED | T[genTypeInference] |
| C031 | 255 | JLS 18: reduction, incorporation, resolution | low | ✅ VERIFIED | JLS §18 intro "three processes" |
| C032 | 259 | No bound means bound `Object` | high | ✅ VERIFIED | JLS §4.4-200 "If no bound is declared … Object is assumed" |
| C033 | 259 | Bound lets code call bound's methods; `extends` means extends or implements | low | ✅ VERIFIED | T[bounded]; T[boundedTypeParams] |
| C034 | 261 | Inherited `compareTo` makes the subclass comparable to superclass; `T extends Comparable<T>` fails | med | ✅ VERIFIED | Bracha §9 (Foo implements Comparable<Object>); execution BoundsStrict.java |
| C035 | 263–299 | Bounds.java output | low | ✅ VERIFIED | Execution B08 |
| C036 | 301 | javac 17 message `inference variable T has incompatible equality constraints Payment,CardPayment` | med | ✅ VERIFIED | Execution BoundsStrict.java |
| C037 | 301 | Bracha: "You always want to use Comparable<? super T>" for arbitrary comparable types | med | ✅ VERIFIED | Bracha §9 |
| C038 | 301 | `Collections.sort` declaration | low | ✅ VERIFIED | API `static <T extends Comparable<? super T>> void sort(List<T> list)` |
| C039 | 303 | Multiple bounds; subtype of all; class first | high | ✅ VERIFIED | T[bounded] "If one of the bounds is a class, it must be specified first"; JLS §4.4-240 |
| C040 | 303 | First bound decides erasure | high | ✅ VERIFIED | JLS §4.4-240; §4.6 "erasure of its leftmost bound" |
| C041 | 303 | `Collections.max` signature and binary-compatibility reason | high | ✅ VERIFIED | API max; Bracha §10 "old binary class files that call Collections.max() depend on a signature that returns Object" |
| C042 | 307 | `List<Integer>` not a subtype of `List<Number>`; unrelated for different concrete args | high | ✅ VERIFIED | T[inheritance] note "MyClass<A> has no relationship to MyClass<B>"; T[subtyping] |
| C043 | 307 | If allowed, a Double could be added | low | ✅ VERIFIED | Bracha §3 (lo.add(new Object())) |
| C044 | 309–312 | javac 17 rejection message | med | ✅ VERIFIED | Execution Invariance.java |
| C045 | 314 | Array covariance; ArrayStoreException at run time | high | ✅ VERIFIED | JLS §4.10.3 "S[] >1 T[] iff S >1 T"; JLS §10.5 |
| C046 | 314 | `ArrayList<String>` <: `List<String>` <: `Collection<String>` | low | ✅ VERIFIED | T[inheritance] "Generic Classes and Subtyping" |
| C047 | 318 | Wildcard: unknown type; upper or lower bound, not both | high | ✅ VERIFIED | JLS §4.5.1 grammar; T[lowerBounded] "you cannot specify both" |
| C048 | 320–325 | Table: accepted element types, read type, writable values | high | ✅ VERIFIED | T[upperBounded], T[lowerBounded], T[unboundedWildcards] ("you can only insert null into a List<?>"), T[wildcardGuidelines] ("You can add null"); execution Invariance.java |
| C049 | 327–363 | Wildcards.java output | low | ✅ VERIFIED | Execution B11 |
| C050 | 365 | `readable.add(1)` rejected with `int cannot be converted to CAP#1`; `Integer back = writable.get(0)` rejected | med | ✅ VERIFIED | Execution Invariance.java |
| C051 | 365 | CAP#1 is the capture, a fresh type variable | med | ✅ VERIFIED | JLS §5.1.10-110 "Si is a fresh type variable"; T[capture] |
| C052 | 367 | Diagram edges (subtyping among wildcard list types); `List<Integer>`/`List<Number>` unconnected | high | ✅ VERIFIED | JLS §4.5.1 containment rules 400-A…H with §4.10.2-200-C; execution Edges.java (all 9 assignments compile) |
| C053 | 380 | `new ArrayList<?>()` not allowed; wildcard not used as type argument of generic method call or supertype | med | ✅ VERIFIED | JLS §15.9-310; T[wildcards] "never used as a type argument for a generic method invocation, a generic class instance creation, or a supertype"; execution Checks2.java |
| C054 | 384–391 | In/out guidelines (four rules) | med | ✅ VERIFIED | T[wildcardGuidelines] "Wildcard Guidelines" |
| C055 | 393 | Bloch's *Effective Java* calls it PECS | med | ✅ VERIFIED | InfoWorld 2009: "the acronym he introduced in the second edition: PECS -> Producer Extends, Consumer Super" (tier 2; advisory) |
| C056 | 393 | `Collections.copy` signature; source produces, destination consumes | low | ✅ VERIFIED | API copy |
| C057 | 395–415 | CopyDemo output | low | ✅ VERIFIED | Execution B14 |
| C058 | 417 | With `copy(List<T>, List<T>)` the call would not compile | med | ✅ VERIFIED | Execution Checks2.java (`inference variable T has incompatible equality constraints Integer,Number`) |
| C059 | 417 | `addAll(Collection<? extends E>)`, `List.sort(Comparator<? super E>)`, `Comparator.comparing(Function<? super T,? extends U>)` | low | ✅ VERIFIED | API Collection, List, Comparator |
| C060 | 419 | Tutorials: avoid wildcard return types | med | ✅ VERIFIED | T[wildcardGuidelines] "Using a wildcard as a return type should be avoided" |
| C061 | 423 | Raw type definition | low | ✅ VERIFIED | JLS §4.8-110-A |
| C062 | 423 | Collection classes not generic before JDK 5.0 | med | ✅ VERIFIED | T[rawTypes] "were not generic prior to JDK 5.0" |
| C063 | 423 | JLS: concession, strongly discouraged, may be disallowed | high | ✅ VERIFIED | JLS §4.8-400 |
| C064 | 425 | Unchecked warning on raw `add`; unchecked conversion raw→parameterized | med | ✅ VERIFIED | JLS §4.8-410-B; §5.1.9-110, -200 |
| C065 | 425 | Default: summary note; `-Xlint:unchecked`; `-Xlint:rawtypes` warns about raw types | med | ✅ VERIFIED | T[rawTypes] "disabled, by default, though the compiler gives a hint"; javac `-Xlint` keys "rawtypes: Warns about the use of raw types" |
| C066 | 426–432 | -Xlint:unchecked output for RawList | low | ✅ VERIFIED | Execution `javac -Xlint:unchecked RawList.java` |
| C067 | 434 | `@SuppressWarnings("unchecked")` suppresses unchecked warnings | low | ✅ VERIFIED | T[rawTypes] |
| C068 | 438 | Erasure: bounds or Object, casts, bridge methods | high | ✅ VERIFIED | T[erasure] three bullets |
| C069 | 438 | JLS erasure mapping: G<…>→G, type variable→leftmost bound, T[]→|T|[] | high | ✅ VERIFIED | JLS §4.6-100-A,C,D |
| C070 | 440–447 | Erasure diagram (checks, erases with casts, one class) | med | ✅ VERIFIED | T[erasure]; JLS §8.1.2-300 |
| C071 | 449–478 | Erasure.java output; one class at run time | low | ✅ VERIFIED | Execution B18; JLS §8.1.2 Vector example |
| C072 | 480–488 | `javap -c` shows `List.get` → Object and `checkcast` String | med | ✅ VERIFIED | Execution `javap -c Erasure`; javap doc "-c Prints disassembled code" |
| C073 | 490–495 | `javap -s` output for `Bounds.max` | med | ✅ VERIFIED | Execution; javap doc "-s Prints internal type signatures"; T[genTypes] bounded erasure |
| C074 | 497 | JLS: decision crucial and controversial; migration compatibility; alternative new library rejected | med | ✅ VERIFIED | JLS §4.7 discussion |
| C075 | 501–524 | Restrictions.java: each numbered line rejected | high | ✅ VERIFIED | Execution (7 errors, messages quoted in table) |
| C076 | table r1 | Type parameter of class not usable in static context; static field declaration is one; one static field for all | high | ✅ VERIFIED | JLS §6.5.5.1-110-A; §8.1.3-200/-210-B; T[restrictions#createStatic] |
| C077 | table r2 | Cannot instantiate type parameter; type variables not reified | high | ✅ VERIFIED | T[restrictions#createObjects]; JLS §4.12.2 "type variables are not reified" |
| C078 | table r3 | Array creation needs reifiable element type; JVM store check | high | ✅ VERIFIED | JLS §15.10.1-200; §10.5 note "If the component type of an array were not reifiable…" |
| C079 | table r3 | Workarounds Array.newInstance, toArray(String[]::new), List | med | ✅ VERIFIED | API Array.newInstance; API Collection.toArray(IntFunction); execution Workarounds.java |
| C080 | table r4 | `List<String>` not reifiable; `new List<?>[3]` allowed | high | ✅ VERIFIED | JLS §4.7; §15.10.1 note "unless all type arguments … are unbounded wildcards"; execution Checks.java |
| C081 | table r5 | instanceof needs checked cast; run time can't tell List<String> from List<Integer> | high | ✅ VERIFIED | JLS §15.20.2-200-B, §5.5-150 "checked cast compatible"; T[restrictions#cannotCast] |
| C082 | table r6 | Same-name methods must have different erasures | high | ✅ VERIFIED | JLS §8.4.8.3 note "methods declared in the same class with the same name must have different erasures"; T[restrictions#cannotOverload] |
| C083 | table r7 | Generic class may not extend Throwable; JVM catch works only with non-generic classes; `catch (T e)` error; `throws T` allowed | high | ✅ VERIFIED | JLS §8.1.2-310; T[restrictions#cannotCatch] |
| C084 | 538 | instanceof rule: cast without unchecked warning; `o instanceof List<?>` and `instanceof ArrayList<String>` on `List<String>` compile | high | ✅ VERIFIED | JLS §15.20.2; execution Checks.java prints `true`; T[restrictions#cannotCast] cast example |
| C085 | 540–578 | Workarounds.java output | low | ✅ VERIFIED | Execution B23 |
| C086 | 580 | Array.newInstance creates array with component type at run time | low | ✅ VERIFIED | API Array.newInstance "Creates a new array with the specified component type and length" |
| C087 | 580 | Cast to T[] unchecked → needs @SuppressWarnings; safe because created with right type | med | ✅ VERIFIED | Execution (without the annotation javac prints an unchecked note); reasoning from Array.newInstance |
| C088 | 581 | Supplier<? extends T> by in/out rule | low | ✅ VERIFIED | T[wildcardGuidelines] |
| C089 | 582 | `toArray(IntFunction)` Java 11+; creates array of particular runtime type | med | ✅ VERIFIED | API Collection.toArray(IntFunction): "Since: 11", "allows creation of an array of a particular runtime type" |
| C090 | 583 | Type pattern final in Java 16 | med | ✅ VERIFIED | JEP 394: Release 16, Delivered |
| C091 | 585 | Bracha: run-time type token | low | ✅ VERIFIED | Bracha §7.3 "use class literals as run time type tokens", §8 |
| C092 | 585 | Type of `String.class` is `Class<String>` | low | ✅ VERIFIED | JLS §15.8.2-200 |
| C093 | 585 | `EnumMap(Class<K> keyType)` | low | ✅ VERIFIED | API EnumMap constructor |
| C094 | 591 | Heap pollution definition; occurs only via unchecked-warning operation or array alias through raw/non-generic supertype | high | ✅ VERIFIED | JLS §4.12.2-300, -310 |
| C095 | 591 | Run time cannot detect: instances carry no type-argument information | high | ✅ VERIFIED | JLS §4.12.2 "instances do not carry any information at run time regarding the type arguments" |
| C096 | 593 | Operations in the list include raw-type calls and unchecked casts | med | ✅ VERIFIED | JLS §4.12.2-310 (§4.8, §5.1.6 …) |
| C097 | 595–622 | HeapPollution.java output; trace points at line 14 | med | ✅ VERIFIED | Execution B25 |
| C098 | 624 | Line 14 has no source cast; it is the inserted checkcast; `legacyImport` not in trace | med | ✅ VERIFIED | Execution; T[erasure] "Insert type casts" |
| C099 | 626 | `-Xlint:unchecked`, `-Xlint:rawtypes`, `-Werror` stops on warnings | med | ✅ VERIFIED | javac doc: `-Werror` "Terminates compilation when warnings occur"; -Xlint keys |
| C100 | 626 | Source of pollution is an unchecked-warning operation or unsafe alias | high | ✅ VERIFIED | JLS §4.12.2-310 (after fix 9) |
| C101 | 627 | checkedList throws CCE on wrong insertion; documented debugging use | med | ✅ VERIFIED | API Collections.checkedCollection: "Another use of dynamically typesafe views is debugging…" |
| C102 | 629–634 | checkedList output, fails inside legacyImport | med | ✅ VERIFIED | Execution CheckedView.java (same body as in prose) |
| C103 | 636 | Checked view protects a collection passed to code you don't control | low | ✅ VERIFIED | API checkedCollection "passed to a third-party library" |
| C104 | 640 | Varargs array created by compiler with erased element type; unchecked conversion; javac "unchecked generic array creation" | high | ✅ VERIFIED | JLS §15.12.4.2-200 and note ("Oracle's reference implementation … identifies this unchecked warning as … unchecked generic array creation") |
| C105 | 640 | Declaration also gets a warning; non-reifiable varargs can cause heap pollution | med | ✅ VERIFIED | JLS §9.6.4.7-100; T[nonReifiableVarargsType] warning text |
| C106 | 642 | @SafeVarargs: author assertion; suppresses warnings at declaration and call sites | high | ✅ VERIFIED | JLS §9.6.4.7-110 and note; API SafeVarargs |
| C107 | 642 | Allowed only on constructors, static, final, private methods; private instance since Java 9 | high | ✅ VERIFIED | JLS §9.6.4.7-200/210; JEP 213 (Release 9) "Allow @SafeVargs on private instance methods" |
| C108 | 642 | `List.of(E...)` is @SafeVarargs | low | ✅ VERIFIED | API List.of(E...) shows `@SafeVarargs` |
| C109 | 644 | JLS canonical safe example: reads array, adds to collection | med | ✅ VERIFIED | JLS §9.6.4.7 Collections.addAll note |
| C110 | 644 | Storing into the array or letting it escape is unsafe | med | ✅ VERIFIED | API SafeVarargs (assignment example); execution Varargs.java |
| C111 | 648–681 | Varargs.java output | med | ✅ VERIFIED | Execution B28 |
| C112 | 677 | javac 17 -Xlint:unchecked warnings at asArray and pair | med | ✅ VERIFIED | Execution `javac -Xlint:unchecked Varargs.java` (2 warnings, texts quoted) |
| C113 | 683 | Direct call builds String[]; via pair builds Object[]; cast in main fails | med | ✅ VERIFIED | Execution; JLS §15.12.4.2 |
| C114 | 683 | @SafeVarargs on asArray hides both warnings and keeps failure | med | ✅ VERIFIED | Execution with annotation added: no warnings, same ClassCastException |
| C115 | 683 | JLS example of a body that must not be annotated | low | ✅ VERIFIED | JLS §4.12.2 `m(List<String>... stringLists)` example and "completely inappropriate to use the annotation" |
| C116 | 690 | Erased signatures mismatch; compiler generates synthetic bridge that casts and delegates | high | ✅ VERIFIED | T[bridgeMethods]; JLS §15.12.4.5 example |
| C117 | 690 | Covariant returns also need bridges (link) | low | ✅ VERIFIED | Inheritance lesson (verified) and API Method.isBridge note |
| C118 | 692–721 | Bridge.java output (two methods, CCE at Bridge.java:6) | med | ✅ VERIFIED | Execution B30 (sorted output is deterministic) |
| C119 | 723 | `Method.isBridge()` | low | ✅ VERIFIED | API Method.isBridge |
| C120 | 723 | ACC_BRIDGE/ACC_SYNTHETIC; javap -v flags line | med | ✅ VERIFIED | JVMS §4.6 Table 4.6-A "ACC_BRIDGE 0x0040 A bridge method, generated by the compiler"; execution `javap -v` |
| C121 | 723 | javap -p shows all members; -c bytecode | low | ✅ VERIFIED | javap doc "-private or -p Shows all classes and members" |
| C122 | 727–737 | javap -p -c output of the bridge | low | ✅ VERIFIED | Execution |
| C123 | 739 | JLS §15.12.4.5: CCE before body when erasures differ; implementations can use bridges | high | ✅ VERIFIED | JLS §15.12.4.5-130 and example note |
| C124 | 741 | Bridge frame at class-declaration line in javac 17 (`javap -l` line 6: 0) | med | ✅ VERIFIED | Execution `javap -l -p`; scoped (fix 10) |
| C125 | 742 | Real compare not entered | low | ✅ VERIFIED | Execution (single frame); bytecode shows cast before invokevirtual |
| C126 | 746 | Reifiable type list | high | ✅ VERIFIED | JLS §4.7-110 A–F (after fix 12) |
| C127 | 746 | Compiler must emit Signature for declarations using type variables/parameterized types | high | ✅ VERIFIED | JVMS §4.7.9.1-110 "A Java compiler must emit a signature…" |
| C128 | 746 | Signatures support reflection, debugging, compilation; Oracle JVM doesn't check them at load/link; read by getGenericSuperclass | high | ✅ VERIFIED | JVMS §4.7.9 note; §4.7.9.1-100 |
| C129 | 746 | `javap -v Bounds` Signature line | low | ✅ VERIFIED | Execution |
| C130 | 748 | Super type token: anonymous subclass records type argument; getGenericSuperclass reads it | med | ✅ VERIFIED | API getGenericSuperclass "must accurately reflect the actual type arguments used in the source code"; Spring ParameterizedTypeReference |
| C131 | 750–781 | TypeTokens.java output | low | ✅ VERIFIED | Execution B33 |
| C132 | 783 | List object knows only type parameter E | low | ✅ VERIFIED | Execution; API getTypeParameters |
| C133 | 783 | Class literal names a class; `List.class` is `Class<List>`; `List<Payment>.class` does not exist | high | ✅ VERIFIED | JLS §15.8.2 grammar (`TypeName {[ ]} . class`) and -200 |
| C134 | 783 | Spring ParameterizedTypeReference documentation: anonymous subclass to capture and retain generic type | med | ✅ VERIFIED | Spring Javadoc class description |
| C135 | 789 | addAll example; `Collection<E>` "unnecessarily restrictive" | med | ✅ VERIFIED | JLS §4.5.1 Example 4.5.1-2 |
| C136 | 790 | Type parameter used once → wildcard; JLS "bad style" | med | ✅ VERIFIED | JLS §4.5.1 Example 4.5.1-2 "generic methods are considered bad style, and wildcards are preferred" |
| C137 | 791 | No wildcards in return types | med | ✅ VERIFIED | T[wildcardGuidelines] |
| C138 | 792 | Comparable/Comparator `? super T` for inherited orderings | med | ✅ VERIFIED | Bracha §9; API List.sort |
| C139 | 793 | Same-erasure overloads don't compile; class can't implement two parameterizations of one interface | high | ✅ VERIFIED | JLS §8.4.8.3 note; execution Restrictions.java (6) |
| C140 | 795 | `List<?>` set fails with `Object cannot be converted to CAP#1` | med | ✅ VERIFIED | Execution CaptureError.java |
| C141 | 795 | Private generic helper; inference sets T to capture variable | med | ✅ VERIFIED | T[capture] "the compiler uses inference to determine that T is CAP#1" |
| C142 | 795 | JLS explains Collections.reverse with helper | low | ✅ VERIFIED | JLS §5.1.10 discussion (`rev` helper) |
| C143 | 797–825 | Capture.java output | low | ✅ VERIFIED | Execution B35 |
| C144 | 827 | Tutorials' unsafe swapFirst example; compile error correct | low | ✅ VERIFIED | T[capture] WildcardErrorBad |
| C145 | 829 | `Class.cast` checks at run time, throws CCE | med | ✅ VERIFIED | API Class.cast "ClassCastException - if the object is not null and is not assignable to the type T" |
| C146 | 830–860 | RequestContext.java output | low | ✅ VERIFIED | Execution B37 |
| C147 | 862 | No key for `List<String>` (class literal) | low | ✅ VERIFIED | JLS §15.8.2 |
| C148 | 864 | `Enum<E extends Enum<E>>`; enum class E has direct superclass Enum<E> | high | ✅ VERIFIED | API Enum declaration; JLS §8.9-300 |
| C149 | 864 | `compareTo(E)` only same enum; javac message | med | ✅ VERIFIED | API Enum.compareTo "only comparable to other enum constants of the same enum type"; execution EnumCompare.java |
| C150 | 866–903 | Builders.java output | low | ✅ VERIFIED | Execution B39 |
| C151 | 905 | Bound does not stop a subclass passing another builder type as B | med | ✅ VERIFIED | Execution Checks.java (`class Odd extends PaymentBuilder<Card>` compiles) |
| C152 | 909 | Swapping two UUID arguments compiles; phantom parameter makes compiler distinguish | low | ✅ VERIFIED | Execution TypedIdsSwap.java (`incompatible types: Id<Account> cannot be converted to Id<Payment>`) |
| C153 | 911–944 | TypedIds.java output (true, 1) | low | ✅ VERIFIED | Execution B41 |
| C154 | 946 | One class at run time; record equals compares components (same record class) → equal, set keeps one | high | ✅ VERIFIED | JLS §8.1.2-300; API Record.equals "an instance of the same record class … each component … equal"; execution |
| C155 | 946 | Separate record per entity: run-time distinction at cost of classes; design decision | low | ✅ VERIFIED | Labelled judgement; follows from C154 |
| C156 | 948 | Type parameter pays off when same code works for many types | low | ✅ VERIFIED | T[why] "generic algorithms that work on collections of different types" |
| C157 | 948 | Currency identified by ISO 4217 codes; getInstance | med | ✅ VERIFIED | API Currency class description |
| C158 | 948 | Money<EUR> checks only compile-time currencies; erasure removes it | med | ✅ VERIFIED | Labelled judgement; erasure per JLS §4.6 |
| C159 | 952 | Rule of thumb on where generics pay off; overuse signs | low | ✅ VERIFIED | Labelled as judgement (fix 15); wildcard returns per T[wildcardGuidelines] |
| C160 | 956–964 | Misconceptions 1–3 (invariance, List<Object> vs List<?>, `? extends` not strictly read-only) | med | ✅ VERIFIED | T[inheritance], T[unboundedWildcards], T[wildcardGuidelines] (add null, clear, iterator remove, capture and write) |
| C161 | 959 | Raw type turns off generic checking, unchecked warnings; List<Object> fully checked | med | ✅ VERIFIED | JLS §4.8-210 (erased member types), -410; T[rawTypes] "raw types bypass generic type checks" |
| C162 | 960 | Checks at compile time, casts inserted, pollution undetectable at run time | med | ✅ VERIFIED | T[erasure]; JLS §4.12.2 |
| C163 | 961 | Declarations keep generic info in Signature | med | ✅ VERIFIED | JVMS §4.7.9.1 |
| C164 | 962 | @SafeVarargs only suppresses; unsafe methods stay unsafe | med | ✅ VERIFIED | JLS §9.6.4.7; API SafeVarargs "Not actually safe!" example |
| C165 | 963 | instanceof works when cast is checked | med | ✅ VERIFIED | JLS §15.20.2; execution |
| C166 | 964 | CCE often from inserted cast or bridge | low | ✅ VERIFIED | T[erasure]; T[bridgeMethods]; execution |
| C167 | 966–987 | Interview questions and Check yourself (non-factual prompts matching outcomes) | low | ✅ VERIFIED | n/a (no factual content) |
| C168 | 1008–1013 | Further reading descriptions (trail written for JDK 8, sections covered) | low | ✅ VERIFIED | Tutorial banner "written for JDK 8"; JLS section titles |

## Code: README.md

| Block | Lines (approx.) | Runtime | Command | Result |
|-------|-----------------|---------|---------|--------|
| B00 RawList | 131 | Temurin 17.0.11 | `javac` + `java RawList` | ✅ output matches (incl. stack trace line 10) |
| B02 snippet | 159 | n/a | snippet | ✅ error text checked by compiling TypedList.java |
| B03 snippet | 173 | n/a | snippet | ✅ diamond, checked against T[types#diamond] |
| B04 Boxing | 183 | 17.0.11 | run | ✅ matches |
| B06 Pages | 215 | 17.0.11 | run | ✅ matches |
| B08 Bounds | 263 | 17.0.11 | run | ✅ matches |
| B10 snippet | 309 | n/a | snippet | ✅ error text from Invariance.java |
| B11 Wildcards | 327 | 17.0.11 | run | ✅ matches |
| B13 Mermaid | 370 | check_mermaid.py | render | ✅ renders; edges verified (C052) |
| B14 CopyDemo | 395 | 17.0.11 | run | ✅ matches |
| B16 text | 426 | 17.0.11 | `javac -Xlint:unchecked` | ✅ first warning matches |
| B17 Mermaid | 442 | check_mermaid.py | render | ✅ renders |
| B18 Erasure | 451 | 17.0.11 | run | ✅ matches |
| B20, B21 text | 480, 492 | 17.0.11 | `javap -c`, `javap -s` | ✅ excerpts match |
| B22 snippet Restrictions | 504 | 17.0.11 | `javac` | ✅ 7 errors, messages as in table |
| B23 Workarounds | 540 | 17.0.11 | run | ✅ matches |
| B25 HeapPollution | 595 | 17.0.11 | run | ✅ matches (trace line 14) |
| B27 text | 630 | 17.0.11 | run CheckedView.java | ✅ matches |
| B28 Varargs | 648 | 17.0.11 | run | ✅ matches (trace line 24) |
| B30 Bridge | 692 | 17.0.11 | run | ✅ matches (trace Bridge.java:6, :18) |
| B32 text | 727 | 17.0.11 | `javap -p -c 'Bridge$ByAmount'` | ✅ matches |
| B33 TypeTokens | 750 | 17.0.11 | run | ✅ matches |
| B35 Capture | 797 | 17.0.11 | run | ✅ matches |
| B37 RequestContext | 830 | 17.0.11 | run | ✅ matches |
| B39 Builders | 866 | 17.0.11 | run | ✅ matches |
| B41 TypedIds | 911 | 17.0.11 | run | ✅ matches |
| other text blocks | — | — | — | ✅ each is the `Output:` of the preceding program, compared by script |

## Questions: questions.md

Blind solve by an independent subagent (keys hidden), then compared with the keys.

| Q | Blind solve | Key | Distractors | Explanations | Verdict | Note |
|---|-------------|-----|-------------|--------------|---------|------|
| raw-list-failure | b | b ✅ | a ✅ c ✅ d ✅ | ✅ | ✅ | execution |
| diamond-meaning | a | a ✅ | b ✅ c ✅ d ✅ | ✅ (d fixed) | ✅ | |
| primitive-type-arguments | b, c | [b, c] ✅ | a ✅ d ✅ | ✅ (§4.3 added) | ✅ | javac: `unexpected type, required: reference` |
| explain-why-generics | open | checklist ✅ | n/a | ✅ | ✅ | |
| invariance-assignments | b, c, e | [b, c, e] ✅ | a ✅ d ✅ | ✅ | ✅ | execution |
| extends-wildcard-operations | b, c | [b, c] ✅ | a ✅ d ✅ | ✅ | ✅ | execution |
| move-entries-signature | c | c ✅ | a ✅ b ✅ d ✅ | ✅ | ✅ | |
| erasure-runtime-output | true/ArrayList/true | ✅ | n/a | ✅ | ✅ | validator ran it |
| comparable-super-bound | a | a ✅ | b ✅ c ✅ d ✅ | ✅ (a, c fixed) | ✅ | advisory: length cue; stem varies two things |
| erasure-forbidden | a, d | [a, d] ✅ | b ✅ c ✅ e ✅ | ✅ | ✅ | execution Q10.java |
| explain-erasure-workarounds | open | checklist ✅ | n/a | ✅ | ✅ | |
| heap-pollution-hunt | b | b ✅ | a ✅ c ✅ d ✅ | ✅ (array alias added) | ✅ | stem: "shared list" |
| safevarargs-decision | a, d | [a, d] ✅ | b ✅ c ✅ | ✅ | ✅ | blind solver compiled (c): "Invalid SafeVarargs annotation" |
| generic-varargs-output | String[]/Object[]/ClassCastException | ✅ | n/a | ✅ | ✅ | validator ran it |
| bridge-in-stack-trace | d | d ✅ | a ✅ b ✅ c ✅ | ✅ (c rewritten) | ✅ | blind solver reproduced the frame at the class line |
| type-token-for-list | c | c ✅ | a ✅ b ✅ d ✅ | ✅ (d fixed) | ✅ | |
| design-typed-ids | open | checklist ✅ | n/a | ✅ | ✅ | |

`check_questions.mjs`: 0 errors, 0 warnings; 17 questions, 49 points (junior 4 questions / 10 points, middle 7 / 19, senior 6 / 20; one interview-pool question per level).

## Translations

### ru: README.ru.md

- Translated from the current canonical file (`source_commit: null`: the canonical file has uncommitted changes, so the translation cannot be tied to a commit).
- Structure: extractor counts equal (372 units, 43 code blocks, 4 snippets, 87 footnotes on both sides); the sequence of 179 footnote references is identical; all relative links identical. Code blocks were copied by script from the canonical file and are byte-identical except the erasure Mermaid diagram, whose labels are translated (renders: check_mermaid.py OK). All 16 runnable blocks re-run from the Russian file: outputs match.
- Sentence-by-sentence back-translation: scope words kept ("often" → «часто», "usually" → «обычно», "can only occur" → «может возникнуть, только если», "may have been" → «мог быть»); judgements stay labelled («это суждение, а не стандарт»). Layer headings keep the `Junior:`/`Middle:`/`Senior:` prefixes.
- Terminology from `docs/glossary/ru.md` (existing: стирание, загрязнение кучи, метод-мост, record-класс, компонент record, упаковка, строитель, статический контекст, образец типа); new rows added for: аргумент типа, параметр типа, параметризованный тип, обобщённый, сырой тип, подстановочный тип, ограниченный параметр типа, верхняя/нижняя граница, захват, ромбовидный оператор, выведение типов, целевой тип, явный аргумент типа, непроверяемое предупреждение/преобразование, инвариантность, материализуемый тип, совместимость при миграции, токен типа, токен супертипа.

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| 1 | README.ru.md, record mentions | 🔤 TERM (fixed) | record, record component | «запись», «компонент записи» | replaced with glossary terms «record-класс», «компонент record» |
| 2 | README.ru.md money paragraph | ✏️ DRIFT (fixed) | "when two amounts are combined" | «когда две суммы складываются» ("are added") | narrowed meaning; now «объединяются в одной операции» |

After the fixes: all sentences ✅ FAITHFUL.

### ru: questions.ru.md

- Same ids, option letters and order, ✅/❌ marks, checklist ids; no `yaml` blocks; 12 code blocks identical to the canonical stems and answers. `check_questions.mjs` checks the translation next to the canonical file: 0 errors.

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| 1 | `safevarargs-decision` (c) | ✏️ DRIFT (fixed) | "in a non-final class" | «в незавершённом (не `final`) классе» ("unfinished") | now «в классе без модификатора `final`» |
| 2 | `design-typed-ids` | 🔤 TERM (fixed) | record | «класс записи» | «record-класс» |
| 3 | open questions | 🔤 TERM (fixed) | "Your answer covered" | «Ваш ответ охватывал» | glossary: «В вашем ответе было» |
| 4 | `design-typed-ids` | ✏️ DRIFT (fixed) | "combined" | «складываются» | «объединяются в одной операции» |

After the fixes: every distractor stays exactly as wrong as in English; all items ✅ FAITHFUL.

## Sources consulted

1. [The Java Language Specification, Java SE 21](https://docs.oracle.com/javase/specs/jls/se21/html/index.html): §4.3, §4.4, §4.5, §4.5.1, §4.5.2, §4.6, §4.7, §4.8, §4.10.2, §4.10.3, §4.12.2, §5.1.9, §5.1.10, §5.5, §6.5.5.1, §8.1.2, §8.1.3, §8.4.2, §8.4.4, §8.4.8.3, §8.9, §9.6.4.7, §10.5, §10.6, §15.8.2, §15.9, §15.10.1, §15.12.4.2, §15.12.4.5, §15.16, §15.20.2, chapter 18; tier 1, accessed 2026-10-30
2. [The Java Virtual Machine Specification, Java SE 21, chapter 4](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html): §4.6, §4.7.9; tier 1
3. [The Java Tutorials: Generics (Updated)](https://docs.oracle.com/javase/tutorial/java/generics/index.html), all 21 pages of the lesson; tier 1
4. [Gilad Bracha, Generics in the Java Programming Language (2004)](https://www.oracle.com/technetwork/java/javase/generics-tutorial-159168.pdf): §3, §7–§10; tier 1
5. Java SE 21 API: [Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html), Collection, List, Comparator, Comparable, Optional, Array, Class, Object, Method, Enum, EnumMap, Record, SafeVarargs, Currency, ParameterizedType; tier 1
6. [JDK 21 Tool Specifications: javac](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html) and [javap](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javap.html); tier 1
7. [JEP 213](https://openjdk.org/jeps/213), [JEP 394](https://openjdk.org/jeps/394); tier 1
8. [Spring Framework API: ParameterizedTypeReference](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/ParameterizedTypeReference.html) (7.0.10); tier 1 for Spring
9. [Dustin Marx, 2009 JavaOne: Still Effective Java (InfoWorld)](https://www.infoworld.com/article/2165019/2009-javaone-still-effective-java.html); tier 2
10. Execution: Temurin 17.0.11 (javac, java, javap) in the scratch directory
