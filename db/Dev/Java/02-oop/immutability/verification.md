---
id: java.oop.immutability
checked_at: 2026-10-28
checked_by: verify-content (claude-opus-5-5)
result: pass
files:
  - path: README.md
    revision: "uncommitted changes on e4c9c00 (the stub is committed; the lesson is not)"
    status: draft -> verified
  - path: questions.md
    revision: "uncommitted (new file on e4c9c00)"
    status: draft -> verified
  - path: README.ru.md
    revision: "uncommitted (new file on e4c9c00); source_commit: null"
    status: draft -> verified
  - path: questions.ru.md
    revision: "uncommitted (new file on e4c9c00); source_commit: null"
    status: draft -> verified
counts:
  claims: 104
  verified: 104
  blocking: 0
  advisories: 6
  code_blocks: 43
  questions: 17
---

# Verification ledger: Immutable objects

## Summary

- Result: **PASS** (Fix mode: the findings of the first pass and of the blind solve were fixed, and the changed text was re-verified in this run).
- Checked: 104 claim rows in README.md (a row may group closely related atomic claims from one sentence or table row); 17 questions (key, every option, every explanation); 43 code blocks: 29 in README.md (14 Java programs, 14 output blocks, 1 Mermaid diagram) and 14 in questions.md (4 output programs, their 4 answer blocks, and 6 snippets compiled separately); 2 translations (ru).
- Blind solve: an independent subagent saw only the stems and options (keys and explanations stripped), solved all 17 questions with sources it downloaded, and ran the 4 output programs (plus a probe for `copyof-null`) on JDK 17.0.11. All 17 answers matched the keys. It flagged one wording risk (`publish-snapshot` option (e)) and four explanation gaps; all were fixed (see below).
- Blocking findings: 0 (11 found and fixed). Advisories: 6.
- Runtime: Temurin 17.0.11 (`openjdk version "17.0.11" 2024-04-16`) on Windows, default settings. Each program ran in source-file mode (`java Name.java`) from its own directory; outputs were compared byte for byte (trailing newline ignored).
- Not checked / residual risk:
  - JEP 500 behaviour (JDK 26 run-time warning) was checked against the JEP text only; JDK 26 is not installed, so it was not executed.
  - `RateSnapshot` prints `inconsistent quotes seen: 0` on every run; the 0 is guaranteed by the design (each `Quote` is validated in its constructor and its fields are final), not by timing, which is why the claim is stated that way. It was run 3 times with the same output.
  - `List.copyOf` returning the same instance for `List.of` lists is an implementation detail of JDK 17 (`ImmutableCollections.listCopy`); the text scopes it to JDK 17 and quotes the API's "generally" wording.
  - The Java Tutorials are written for JDK 8; the claims taken from them (definition, recipe, cost argument, SynchronizedRGB) are not version-dependent, and the text says so.
  - Martin Fowler's pages (tier 2) carry only attributed statements (value objects, aliasing bug, accounting entries, reversal adjustment); they are never presented as consensus.

## Blocking findings

None.

## Fixed in this run

| # | Location | First-pass verdict | Claim (as written) | What is actually true | Evidence | Fix applied |
|---|----------|--------------------|--------------------|-----------------------|----------|-------------|
| 1 | README.md:221 | ✏️ IMPRECISE | "never return the internal mutable objects" | The tutorial says to create copies of internal mutable objects "when necessary to avoid returning the originals"; "never" overstates it. | [S1 imstrat](https://docs.oracle.com/javase/tutorial/essential/concurrency/imstrat.html) | "return copies instead of the internal mutable objects" |
| 2 | README.md:453 | ✏️ IMPRECISE | the record accessor "returns the value of that field" | Only the implicitly declared accessor does; an explicit one may return something else (used later for array copies). | [S6 §8.10.3](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.3) | "an accessor method that, unless you declare it yourself, returns the value of that field" |
| 3 | README.md:552 | ❓ UNVERIFIED | "With two mutable fields updated one after the other, a reader could observe a bid from one update and an ask from the previous one; avoiding that needs a lock." | No source; "needs a lock" is an absolute. The Java Tutorials show the same inconsistency with SynchronizedRGB and the `synchronized` block that binds the two reads. | [S1 syncrgb](https://docs.oracle.com/javase/tutorial/essential/concurrency/syncrgb.html) | sentence replaced by the tutorial's example, cited (`tut-syncrgb`) |
| 4 | README.md:556 | ✏️ IMPRECISE | "a lazily cached value is safe under the same conditions" | The String source states the conditions for `int` fields; a non-volatile `long`/`double` cache can tear (JLS §17.7). | [S14 String.java](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/String.java); [S8 §17.7](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.7) | conditions listed, `int`/reference only, JLS §17.7 caveat added |
| 5 | README.md:560 | ✏️ IMPRECISE | "`clone()` of an array is shallow" | The JLS statement is about multidimensional arrays: the clone is one new array and subarrays are shared. | [S7 §10.7](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.7) | "creates one new array: a clone of a multidimensional array shares its subarrays" |
| 6 | README.md:712 | ✏️ IMPRECISE | "Immutable parts … there is never more than one Currency instance" (implied: Currency is documented immutable) | The `Currency` docs say there is one instance per currency and no public constructor; they do not use the word immutable. | [S11 Currency](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Currency.html) | "`Currency` has no public constructor: there is never more than one instance … obtained with `getInstance`" |
| 7 | README.md:768, 872 | 💬 OPINION / ✏️ IMPRECISE | "A constructor with many parameters … is hard to call correctly"; value-based classes "have no accessible constructors" | First: unsourced opinion. Second: the definition allows deprecated constructors (as `Integer` has). | [S2 Guideline 6-1](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6); [S9 ValueBased](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/doc-files/ValueBased.html) | builder motivation tied to Guideline 6-1; "declares no accessible constructors (or has deprecated them)" |
| 8 | README.md:510, 859 | 💬 OPINION / 🕓 UNSCOPED | "A common pattern combines both"; "A view is always copied" | Popularity claim without source; the "always" holds for the JDK 17 implementation only. | [S14 ImmutableCollections.java](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ImmutableCollections.java) | "The two can be combined"; "In JDK 17 a view is always copied, because it is not one of those lists" |
| 9 | questions.md (all fragments) | ✏️ IMPRECISE | stem code without `main` and without imports was not marked as a snippet | Such fragments do not run as written. | content-format "Code blocks" | `<!-- snippet -->` added before 6 fragments; each compiled inside a wrapper class on JDK 17 (see Code) |
| 10 | questions.md `when-immutability-costs` (a), (c), (d) | ✏️ IMPRECISE | (a) cited `ImmutableCollections.listCopy` for `Map.copyOf`; (d) "a HashMap changed while it is read is not safe" uncited | `Map.copyOf` has its own doc; the HashMap rule is "must be synchronized externally". | [S10 Map.copyOf](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#copyOf(java.util.Map)); [S10 HashMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html) | citations replaced, wording aligned with the docs |
| 11 | questions.md `publish-snapshot` stem, (c), (d), (e) | ✏️ IMPRECISE (blind-solve flag) | (e) could be read as not reaching existing request threads; (c)/(d) explanations did not say that a reader who sees the table sees it fully built | The executor edge reaches the code that runs the submitted tasks; the final-field guarantee covers a reader that sees the reference, but not seeing it. | [S12 Memory Consistency Properties](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html#MemoryVisibility); [S16 FAQ](https://www.cs.umd.edu/~pugh/java/memoryModel/jsr-133-faq.html#finalRight) | stem: "the code that gets the table through the mechanism described"; (e): "the tasks run on the executor's threads"; (c), (d) explanations extended |

Also from the blind solve (non-blocking, applied): `escaping-this` explanation now notes that `ALL` is an unsynchronized `ArrayList` (second bug); `fix-leaky-constructor` (b) notes that `List.copyOf` now rejects `null`; `which-are-immutable` (c) notes that `BigDecimal` is not `final`.

## Advisories

- `README.md`: `PaymentOrder.java`, `ViewVsCopy.java`, `Money.java`, `Ledger.java` and `TransferRequest.java` are 30–50 lines, longer than the skill's "about 25 lines" guideline; they are kept whole because each runs as written and shows one design.
- `README.md` "How to decide" table and the "Typical choice" column synthesize the cited sections; they are labelled "typical" and each cell is traceable to its footnote. Keep it that way when editing.
- `README.md` relies on two tier-2 sources for attributed domain statements only (Fowler; Manson and Goetz). The JMM claims themselves are carried by JLS §17.5 (tier 1).
- `questions.md` `when-immutability-costs`: the keyed option (b) is a little longer than the distractors (length cue).
- `questions.md` `copyof-null` is recall (Bloom: remember); it is kept as a 1-point check of a frequent interview detail.
- `README.ru.md`: «ошибка алиасинга» is a calque; no official Russian source for "aliasing bug" was found. The English term is given in parentheses at first use and the term was added to `docs/glossary/ru.md`.

## Claims: README.md

Source keys (S1, S2, S5–S20) are listed under "Sources consulted". All accessed 2026-10-28. EXEC means executed on Temurin 17.0.11 with the output compared exactly. Line numbers are those of the checked revision (start of the paragraph, list item or table row).

| ID | Line | Claim | Risk | Verdict | Evidence |
|----|------|-------|------|---------|----------|
| C001 | 114 | Immutable = state cannot change after construction; String, BigDecimal, java.time classes immutable; "changing" methods return new objects | med | ✅ VERIFIED | S1 immutable.html "An object is considered immutable if its state cannot change after it is constructed"; S9 String "Strings are constant"; S11 BigDecimal "Immutable, arbitrary-precision"; S11 java.time "All the classes are immutable and thread-safe" |
| C002 | 115 | final fixes the reference, not the object | high | ✅ VERIFIED | S5 §4.12.4 "the state of the object may be changed by operations on the object, but the variable will always refer to the same object" |
| C003 | 116 | Recipe: no setters, private final fields, final class or private ctor + factories, copy mutable objects in and out | high | ✅ VERIFIED | S1 imstrat rules 1–4; S2 Guideline 6-1 |
| C004 | 117 | unmodifiableList is a view showing backing changes; copyOf/of unmodifiable; elements not made immutable | high | ✅ VERIFIED | S10 Collection "Unmodifiable View Collections"; S10 List "Unmodifiable Lists" ("if the contained elements are themselves mutable…"); S10 List.copyOf |
| C005 | 118 | Record is shallowly immutable; compact constructor can copy a List | high | ✅ VERIFIED | S9 Record "a shallowly immutable, transparent carrier"; S6 §8.10.4.2; EXEC RecordCopies |
| C006 | 119 | final fields: a thread that sees the reference after the constructor sees correct final values, even via a data race, if this did not escape | high | ✅ VERIFIED | S8 §17.5 (three passages: "even if a data race is used", "completely initialized", usage model) |
| C007 | 125 | Strings are constant; values cannot be changed after creation | low | ✅ VERIFIED | S9 String class description |
| C008 | 125 | toUpperCase returns a new string; strings lesson showed discarding the result | low | ✅ VERIFIED | S9 String; repo: `db/Dev/Java/01-basics/strings/README.md` Immutable.java; EXEC FinalIsNotImmutable |
| C009 | 129 | BigDecimal described as "immutable, arbitrary-precision signed decimal numbers" | low | ✅ VERIFIED | S11 BigDecimal class description |
| C010 | 129 | setScale returns an object with the new scale instead of modifying (API note) | med | ✅ VERIFIED | S11 setScale(int, RoundingMode) API Note "Since BigDecimal objects are immutable, calls of this method do not result in the original object being modified" |
| C011 | 130 | All java.time classes immutable and thread-safe; plusDays returns a copy | med | ✅ VERIFIED | S11 java.time package summary; LocalDate.plusDays "Returns a copy of this LocalDate with the specified number of days added" |
| C012 | 134 | final variable always holds the same value; referenced object's state may change | high | ✅ VERIFIED | S5 §4.12.4 |
| C013 | 136–169 | FinalIsNotImmutable output; reassigning `approvers` is a compile-time error | med | ✅ VERIFIED | EXEC (output matches); javac 17 on the uncommented line: "cannot assign a value to final variable approvers" |
| C014 | 171 | final list changed because ArrayList is mutable; no BigDecimal object changed | low | ✅ VERIFIED | EXEC; S11 BigDecimal; S10 ArrayList "Implements all optional list operations" |
| C015 | 175 | Fowler: aliasing bug; rule: value objects should be immutable; create a new object | low | ✅ VERIFIED | S17 ValueObject: "This is an example of an Aliasing Bug…", "value objects should be immutable. If I want to change my party date, I create a new object instead" |
| C016 | 175 | Date is mutable (setTime changes the instant); LocalDate is not | med | ✅ VERIFIED | S11 Date.setTime "Sets this Date object to represent a point in time…"; S11 LocalDate "This class is immutable and thread-safe" |
| C017 | 177–202 | Aliasing output (true; dates) ; minusDays returns a new object | low | ✅ VERIFIED | EXEC; S11 LocalDate.minusDays "Returns a copy" |
| C018 | 206 | Because strings are immutable they can be shared | low | ✅ VERIFIED | S9 String "Because String objects are immutable they can be shared" |
| C019 | 207 | Map docs warn about mutable keys; key changes lose entries | med | ✅ VERIFIED | S10 Map "great care must be exercised if mutable objects are used as map keys…not specified"; repo equals lesson MutableKey |
| C020 | 208 | Immutable objects cannot be corrupted by thread interference or observed inconsistent | med | ✅ VERIFIED | S1 immutable.html "they cannot be corrupted by thread interference or observed in an inconsistent state" |
| C021 | 214 | Tutorial strategy; Guideline 6-1 "Prefer immutability for value types" | low | ✅ VERIFIED | S1 imstrat; S2 Guideline 6-1 title |
| C022 | 218 | No setters: methods that modify fields or objects referred to by fields | low | ✅ VERIFIED | S1 imstrat rule 1 |
| C023 | 219 | All fields private and final; final gives the thread-safety guarantee | med | ✅ VERIFIED | S1 imstrat rule 2; S2 6-1 "declare fields final"; S8 §17.5 |
| C024 | 220 | No overriding: final class or private ctor + factories; immutable classes should not be subclassable | med | ✅ VERIFIED | S1 imstrat rule 3; S2 6-1 "Immutable classes should not be subclassable" |
| C025 | 221 | Copy mutable ctor args; return copies instead of internal mutable objects | med | ✅ VERIFIED | S1 imstrat rule 4 ("create copies… avoid returning the originals") |
| C026 | 222 | Do not let this escape; another thread could see the object before its fields are set | high | ✅ VERIFIED | S8 §17.5 usage model |
| C027 | 224 | Not all classes documented immutable follow these rules; "sophisticated analysis…not for beginners" | low | ✅ VERIFIED | S1 imstrat introduction |
| C028 | 228–262 | LeakyOrder follows first three rules yet is mutable; output | med | ✅ VERIFIED | EXEC |
| C029 | 265 | Guidelines 6-2 (copy mutable outputs unless sharing state is the intention) and 6-3 (copy mutable inputs) | low | ✅ VERIFIED | S2 Guideline 6-2, 6-3 |
| C030 | 267–315 | PaymentOrder output | med | ✅ VERIFIED | EXEC |
| C031 | 319 | List.copyOf returns unmodifiable list; later changes not reflected; String/BigDecimal need no copy | med | ✅ VERIFIED | S10 List.copyOf "If the given Collection is subsequently modified, the returned List will not reflect such modifications"; S9; S11 |
| C032 | 320 | Validation must occur after defensive copying; TOCTOU | high | ✅ VERIFIED | S2 §5 note "input validation must occur after any defensive copying"; S2 6-3 TOCTOU passage |
| C033 | 321 | copyOf list throws UOE on any mutator; Date/array fields must be copied on return | med | ✅ VERIFIED | S10 List "Calling any mutator method on the List will always cause UnsupportedOperationException"; S2 6-2 |
| C034 | 322 | java.time: `with` = "the immutable equivalent of a setter"; plus returns a copy | low | ✅ VERIFIED | S11 java.time package summary prefixes; LocalDate.plusDays |
| C035 | 324 | ArrayList from a collection is a shallow copy; mutable elements need a deep copy | med | ✅ VERIFIED | S2 6-3 ("produces a shallow copy… a deep copy over the elements is required") |
| C036 | 328 | unmodifiableList: view, queries read through, modification throws UOE | med | ✅ VERIFIED | S10 Collections.unmodifiableList |
| C037 | 328 | Backing changes visible through a view; a view is not necessarily immutable | high | ✅ VERIFIED | S10 Collection "Unmodifiable View Collections" |
| C038 | 330 | Diagram: view reads through to source; copy copied once; both refer to the same elements | med | ✅ VERIFIED | S10 unmodifiableList, List.copyOf; S2 6-3 (shallow copies share elements); EXEC ViewVsCopy (StringBuilder case); `check_mermaid.py`: renders |
| C039 | 338–383 | ViewVsCopy output | med | ✅ VERIFIED | EXEC |
| C040 | 385–391 | Table: what each is; later changes; mutators; nulls; Java 9/10 | high | ✅ VERIFIED | S10 List.of "Since: 9", List.copyOf "Since: 10", nulls → NPE for both, unmodifiableList view; Collection views |
| C041 | 391 | Use: view for read access to internal state; copies for immutable class fields; of for constants | med | ✅ VERIFIED | S10 Collection views ("useful for a component to provide users with read access to an internal collection"); S1 imstrat; S2 6-12 example (`SIMPLE = List.of(...)`) |
| C042 | 395 | JDK says unmodifiable not immutable; unmodifiable collection with mutable elements is mutable; all immutable elements → effectively immutable | high | ✅ VERIFIED | S10 Collection "Unmodifiable Collections" |
| C043 | 396 | View effectively immutable if backing is, or only reference is through the view | high | ✅ VERIFIED | S10 Collection "Unmodifiable View Collections" (last sentence) |
| C044 | 397 | Stream.toList (16) unmodifiable; Collectors.toList no guarantees on type or mutability | med | ✅ VERIFIED | S10 Stream.toList ("Since: 16"); Collectors.toList |
| C045 | 399 | Map.of/copyOf, Set.of/copyOf, unmodifiableMap follow the same pattern | low | ✅ VERIFIED | S2 6-12 ("of/ofEntries… copyOf… Collections.unmodifiable... APIs") |
| C046 | 403 | Mutable key change makes map behaviour unspecified | med | ✅ VERIFIED | S10 Map class description |
| C047 | 405 | String caches its hash code in a field on the first call (JDK 17) | med | ✅ VERIFIED | S14 String.java `private int hash; // Default to 0`, `hashCode()` |
| C048 | 407–446 | StaleHash output | med | ✅ VERIFIED | EXEC |
| C049 | 449 | Equal objects must have equal hash codes; HashSet backed by HashMap; lookup compares stored hash before equals | high | ✅ VERIFIED | S10 Object.hashCode contract; S10 HashSet "(actually a HashMap instance)"; S14 HashMap.getNode `first.hash == hash && (…equals…)` |
| C050 | 453 | Record component field private final; implicit accessor returns field value | high | ✅ VERIFIED | S6 §8.10.3 "A component field is private, final, and non-static"; implicit accessor "Its body returns the value of the corresponding component field" |
| C051 | 453 | Record = "a shallowly immutable, transparent carrier for a fixed set of values" | low | ✅ VERIFIED | S9 Record class description |
| C052 | 455 | Compact constructor omits parameters; body validates/normalizes; fields assigned from parameters after it | high | ✅ VERIFIED | S6 §8.10.4.2 ("After the last statement… all component fields… are implicitly initialized to the values of the corresponding formal parameters"); S13 JEP 395 compact form |
| C053 | 457–488 | RecordCopies output | med | ✅ VERIFIED | EXEC |
| C054 | 491 | Compact body may not assign fields; component name denotes the parameter | high | ✅ VERIFIED | S6 §8.10.4.2 ("must not contain an assignment to a component field"; "the simple name c… denotes the implicit formal parameter") |
| C055 | 497 | §17.5: final fields allow thread-safe immutable objects without synchronization, seen immutable even through a data race | high | ✅ VERIFIED | S8 §17.5 |
| C056 | 499 | Completely initialized at constructor end; reader that sees reference afterwards sees correct final values | high | ✅ VERIFIED | S8 §17.5 |
| C057 | 500 | Objects/arrays referenced by final fields at least as up to date; as of end of constructor | high | ✅ VERIFIED | S8 §17.5; S16 FAQ "up to date as of the end of the object's constructor" |
| C058 | 501 | Freeze when the constructor exits; nested constructor: freeze at end of invoked constructor | high | ✅ VERIFIED | S8 §17.5.1 |
| C059 | 502 | JLS example: guaranteed 3 for final x, could see 0 for y | med | ✅ VERIFIED | S8 Example 17.5-1 |
| C060 | 504 | Usage model quote; FAQ: don't assign this to static field or register as listener in constructor | high | ✅ VERIFIED | S8 §17.5; S16 "do not assign it to a static field, do not register it as a listener" |
| C061 | 504 | Classes lesson showed a final field read as null after this escaped | low | ✅ VERIFIED | repo: `db/Dev/Java/02-oop/classes-and-objects/README.md` RateFeed output `null = 1.0842` |
| C062 | 508 | Final fields don't make the reference visible; still typically need synchronization | high | ✅ VERIFIED | S16 FAQ ("you still typically need to use synchronization") |
| C063 | 508 | volatile write hb subsequent read; concurrent collection; Executor submission | high | ✅ VERIFIED | S12 Memory Consistency Properties |
| C064 | 512–549 | RateSnapshot output (0 inconsistent; last quote) | high | ✅ VERIFIED | EXEC ×3; the 0 follows from constructor validation of final fields (S8 §17.5) |
| C065 | 552 | Reader reads one reference; final fields validated never change; volatile makes each quote visible | high | ✅ VERIFIED | S8 §17.5; S12 |
| C066 | 552 | Tutorials: SynchronizedRGB inconsistent between two getters unless bound by synchronized; only possible for mutable objects | med | ✅ VERIFIED | S1 syncrgb.html ("This kind of inconsistency is only possible for mutable objects") |
| C067 | 556 | String: non-final hash and hashIsZero; benign data race; one field written; idempotent; derived from immutable state | high | ✅ VERIFIED | S14 String.java fields and `hashCode()` comment |
| C068 | 556 | Thread seeing the default recomputes the same hash | med | ✅ VERIFIED | S14 String.hashCode (h == 0 && !hashIsZero → recompute) |
| C069 | 556 | Non-volatile long/double write treated as two 32-bit writes | high | ✅ VERIFIED | S8 §17.7 |
| C070 | 560 | Guidelines use Date in 6-2 and 6-3 ("java.util.Date is mutable") | low | ✅ VERIFIED | S2 6-2 CopyOutput, 6-3 CopyMutableInput comment |
| C071 | 560 | Arrays always mutable; final fixes reference; array clone one new array, subarrays shared | med | ✅ VERIFIED | S5 §4.12.4 (arrays); S7 §10.7 |
| C072 | 562–598 | LeakyEntry output | med | ✅ VERIFIED | EXEC |
| C073 | 601 | Instant is immutable (replace Date) | low | ✅ VERIFIED | S11 Instant "This class is immutable and thread-safe" |
| C074 | 602 | Explicit accessor must be public with the component's type; record equals uses the component's equals; arrays inherit equals from Object (identity) | high | ✅ VERIFIED | S6 §8.10.3 (explicit accessor rules; equals "invoking the equals method on the value of the component field"); S7 §10.7 ("All the members inherited from class Object") |
| C075 | 603 | Date.clone overridable → guidelines copy untrusted Date with new Date(getTime()) | med | ✅ VERIFIED | S2 6-3 |
| C076 | 603 | Some types subclassable though they appear immutable; BigDecimal is `public class`, not final | high | ✅ VERIFIED | S2 6-3 ("java.io.File, are subclassable even though they appear to be immutable"); S11 BigDecimal declaration `public class BigDecimal extends Number` |
| C077 | 607 | Deserialization creates an instance without invoking any constructor; Guideline 8-3 | high | ✅ VERIFIED | S2 Guideline 8-3 |
| C078 | 607 | Records: canonical constructor invoked during deserialization | high | ✅ VERIFIED | S9 Record ("During deserialization the record's canonical constructor is invoked"); S13 JEP 395 |
| C079 | 608 | Field.set write access to final non-static field after setAccessible unless record or hidden class | high | ✅ VERIFIED | S9 Field.set |
| C080 | 608 | JLS 17.5.3: only reasonable pattern is update right after construction, before visible | high | ✅ VERIFIED | S8 §17.5.3 |
| C081 | 610–645 | FinalByReflection output | high | ✅ VERIFIED | EXEC |
| C082 | 648 | JEP 500 delivered in JDK 26: run-time warning by default; future: exceptions unless enabled; serialization libraries supported | high | ✅ VERIFIED | S15 JEP 500 (Status "Closed / Delivered", Release 26; Summary; Description "In JDK 26… a warning"; "a future JDK release will, by default, throw exceptions"; "serialization libraries… via a limited-purpose API") |
| C083 | 652 | Fowler: monies are good value objects; equality by value vs reference; immutable | low | ✅ VERIFIED | S17 ("Small objects, such as points, monies, or ranges, are good examples of value objects"; two classes of object by how they are told apart) |
| C084 | 654–707 | Money output (2.50 EUR, 102.50 EUR, 1500 JPY; true; Rounding necessary) | high | ✅ VERIFIED | EXEC |
| C085 | 710 | Private ctor + static factory is the tutorial's alternative to a final class | low | ✅ VERIFIED | S1 imstrat rule 3 |
| C086 | 711 | getDefaultFractionDigits = ISO 4217 minor unit; setScale(int) throws ArithmeticException if not possible; equals compares scale (2.0 vs 2.00) | high | ✅ VERIFIED | S11 Currency.getDefaultFractionDigits; BigDecimal.setScale(int) "Throws an ArithmeticException if this is not possible"; BigDecimal.equals "2.0 is not equal to 2.00" |
| C087 | 712 | Currency: one instance per currency, no public constructor, getInstance | low | ✅ VERIFIED | S11 Currency class description |
| C088 | 714 | Fowler: entries immutable always or until booked; reversal adjustment posts opposite entries, processing then continues normally | med | ✅ VERIFIED | S18 AccountingEntry ("Entries may often be immutable at all times or they may be mutable until they are booked"); S18 ReversalAdjustment ("Reversing just involves posting an opposite entry for each original entry") |
| C089 | 716–761 | Ledger output | med | ✅ VERIFIED | EXEC |
| C090 | 764 | Reversal cost: three entries for every one; queries filter reversal pairs | low | ✅ VERIFIED | S18 ReversalAdjustment "When to Use It" and the paragraph on filtering |
| C091 | 768 | Guideline 6-1: builders make construction of immutable objects easier | low | ✅ VERIFIED | S2 6-1 last sentence |
| C092 | 768 | HttpRequest built through HttpRequest.Builder; build returns the request once required parameters are set | low | ✅ VERIFIED | S19 HttpRequest class description |
| C093 | 770–825 | TransferRequest output | med | ✅ VERIFIED | EXEC |
| C094 | 828 | requireNonNull(obj, message) throws NPE with that message | low | ✅ VERIFIED | S11 Objects.requireNonNull(T, String) |
| C095 | 832 | Tutorial: object creation impact often overestimated, offset by less GC overhead and no protective code; written for JDK 8 | med | ✅ VERIFIED | S1 immutable.html; tutorial banner "written for JDK 8" |
| C096 | 834–856 | CopyCost output | high | ✅ VERIFIED | EXEC |
| C097 | 859 | copyOf of an unmodifiable List "will generally not create a copy"; JDK 17 returns the list itself for List.of/copyOf lists; views copied in JDK 17 | high | ✅ VERIFIED | S10 List.copyOf Implementation Note; S14 ImmutableCollections.listCopy (`coll instanceof List12 \|\| (coll instanceof ListN && !allowNulls)` → return coll, else `List.of(coll.toArray())`) |
| C098 | 863–868 | Decision table: rows and their citations; List.copyOf copies every element | med | ✅ VERIFIED | S17; S2 6-1; S8 §17.5; S12; S9 StringBuilder "A mutable sequence of characters"; S14 listCopy (`toArray()`) |
| C099 | 872 | Value-based: Integer, LocalDate, List.of/copyOf lists | med | ✅ VERIFIED | S9 ValueBased ("Some classes, such as java.lang.Integer and java.time.LocalDate, are value-based"); S10 List "They are value-based" |
| C100 | 872 | Value-based properties: final, final fields, no accessible (or deprecated) ctors, factories may return equal identical instances; avoid ==, synchronization, identity hashing; sync strongly discouraged | high | ✅ VERIFIED | S9 ValueBased (property list and the two following paragraphs) |
| C101 | 872 | JDK 16 javac `synchronization` lint on by default; HotSpot -XX:DiagnoseSyncOnValueBasedClasses | high | ✅ VERIFIED | S20 JEP 390 (Release 16; Description) |
| C102 | 876–884 | Common mistakes (9 items) restate C002, C028, C037, C042, C005, C032, C062, C006/C060, C097/C095 | med | ✅ VERIFIED | same sources as the claims they restate |
| C103 | 110 | Why it matters: shareable, cacheable, map keys, threads | low | ✅ VERIFIED | summary of C018–C020, C055 |
| C104 | 933–938 | Further reading descriptions match the pages | low | ✅ VERIFIED | S1, S2, S8, S16, S10, S17 opened |

## Code: README.md

| Block | Lines | Runtime | Command | Result |
|-------|-------|---------|---------|--------|
| B01/B02 | 136–169 | Temurin 17.0.11 | `java FinalIsNotImmutable.java` | ✅ output matches; commented line rejected by javac as claimed |
| B03/B04 | 177–202 | Temurin 17.0.11 | `java Aliasing.java` | ✅ output matches |
| B05/B06 | 230–262 | Temurin 17.0.11 | `java LeakyOrder.java` | ✅ output matches |
| B07/B08 | 269–315 | Temurin 17.0.11 | `java PaymentOrder.java` | ✅ output matches |
| B09 | 330–336 | Mermaid (web/node_modules) | `check_mermaid.py` | ✅ renders (flowchart-v2) |
| B10/B11 | 338–383 | Temurin 17.0.11 | `java ViewVsCopy.java` | ✅ output matches |
| B12/B13 | 407–446 | Temurin 17.0.11 | `java StaleHash.java` | ✅ output matches |
| B14/B15 | 457–488 | Temurin 17.0.11 | `java RecordCopies.java` | ✅ output matches |
| B16/B17 | 512–549 | Temurin 17.0.11 | `java RateSnapshot.java` (3 runs) | ✅ output matches every run |
| B18/B19 | 562–598 | Temurin 17.0.11 | `java LeakyEntry.java` | ✅ output matches |
| B20/B21 | 610–645 | Temurin 17.0.11 | `java FinalByReflection.java` | ✅ output matches |
| B22/B23 | 654–707 | Temurin 17.0.11 | `java Money.java` | ✅ output matches |
| B24/B25 | 716–761 | Temurin 17.0.11 | `java Ledger.java` | ✅ output matches |
| B26/B27 | 770–825 | Temurin 17.0.11 | `java TransferRequest.java` | ✅ output matches |
| B28/B29 | 834–856 | Temurin 17.0.11 | `java CopyCost.java` | ✅ output matches |

## Code: questions.md

| Question | Runtime | Command | Result |
|----------|---------|---------|--------|
| `final-list-output`, `discarded-result-output`, `view-copy-output`, `record-list-output` | Temurin 17.0.11 | `check_questions.mjs` (runs each program) and the blind solver's own runs | ✅ output matches the key |
| `fix-leaky-constructor`, `copy-then-validate`, `design-immutable-class`, `final-field-race`, `escaping-this`, `ledger-date-leak` (snippets) | Temurin 17.0.11 | compiled together inside a wrapper class with imports (`java Frags.java`) | ✅ compile; the `CardLimits` leak reproduced (`[1, 2]`) |
| `copyof-null` | Temurin 17.0.11 | `List.copyOf(Arrays.asList("EUR", null))` | ✅ `java.lang.NullPointerException` |

Validator: `node .claude/skills/write-questions/scripts/check_questions.mjs …/questions.md`: 17 questions, 45 points (junior 10 · middle 16 · senior 19), 0 errors, 0 warnings; the translation `questions.ru.md` also passes.

## Questions: questions.md

| Q | Blind solve | Key | Distractors | Explanations | Verdict | Note |
|---|-------------|-----|-------------|--------------|---------|------|
| final-list-output | output | ✅ | n/a | ✅ S5, S9 | ✅ | |
| discarded-result-output | output | ✅ | n/a | ✅ S11 | ✅ | |
| which-are-immutable | a, c, e | a, c, e ✅ | b ✅ d ✅ f ✅ | ✅ | ✅ | note on non-final BigDecimal added |
| explain-immutability | outline | open | n/a | ✅ S1, S5, S17, S10 | ✅ | interview pool |
| view-copy-output | output | ✅ | n/a | ✅ S10 | ✅ | |
| fix-leaky-constructor | b | b ✅ | a ✅ c ✅ d ✅ | ✅ | ✅ | null-rejection note added |
| record-list-output | output | ✅ | n/a | ✅ S6, S9 | ✅ | |
| copy-then-validate | b | b ✅ | a ✅ c ✅ d ✅ | ✅ S2 | ✅ | |
| when-cache-hash | a | a ✅ | b ✅ c ✅ d ✅ | ✅ S14, S10, S12, S6 | ✅ | |
| copyof-null | NullPointerException | ✅ | n/a | ✅ S10 | ✅ | |
| design-immutable-class | outline | open | n/a | ✅ | ✅ | interview pool |
| final-field-race | a | a ✅ | b ✅ c ✅ d ✅ | ✅ S8 Example 17.5-1 | ✅ | |
| escaping-this | a | a ✅ | b ✅ c ✅ d ✅ | ✅ S8, S16, S12, S10 ArrayList "not synchronized" | ✅ | interview pool; second bug noted |
| ledger-date-leak | b | b ✅ | a ✅ c ✅ d ✅ | ✅ S2, S11 | ✅ | |
| when-immutability-costs | b | b ✅ | a ✅ c ✅ d ✅ | ✅ S10 Map.copyOf, HashMap; S12; S1 syncrgb | ✅ | citations fixed (finding 10) |
| design-money | outline | open | n/a | ✅ S17, S11, S1 | ✅ | interview pool |
| publish-snapshot | a, b, e | a, b, e ✅ | c ✅ d ✅ | ✅ S12, S16, S8 | ✅ | wording fixed (finding 11) |

## Translations

### ru: README.ru.md

- Translated from: the current canonical file (`source_commit: null`: the lesson is not committed yet, so the translation cannot be tied to a commit). Canonical changed since then: no (the translation was made after the last canonical edit).
- Structure: 29 code blocks; the 28 non-Mermaid blocks were inserted from README.md by script and are byte-identical; the Mermaid block has the same nodes and edges with translated labels and renders (`check_mermaid.py`). The sequence of 165 footnote references is identical to the canonical file, the 55 footnote definitions are copied unchanged, and all 16 relative links point to the same folders. Headings: same count; layer prefixes `Junior:`/`Middle:`/`Senior:` kept in English.
- Sentence-by-sentence check (back-translation) of every paragraph, list item and table row against README.md: quantifiers ("all", "only", "always" in "In JDK 17 a view is always copied", "usually"), modality ("can", "may", "should", "typically"), scope ("in JDK 17", "since JDK 16", "Java 9+/10+/16+", "JDK 26") and caveats are preserved. Terms follow `docs/glossary/ru.md` (неизменяемый, немодифицируемый, защитная копия, поверхностная/глубокая копия, безопасная публикация, глубокая рефлексия); new terms were added there (see below).

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| 1 | whole file | ✅ FAITHFUL | | | no drift, additions or omissions found |
| 2 | README.ru.md "Почему это важно" | ✅ FAITHFUL | "types that cannot drift" | «типы…, которые не могут незаметно измениться» | idiomatic rendering of "drift" |
| 3 | README.ru.md TL;DR, recipe | ✅ FAITHFUL | "copy them on the way in and on the way out" | «копируйте их на входе и на выходе» | |
| 4 | README.ru.md senior, JSR-133 | ✅ FAITHFUL | "you still typically need synchronization" | «обычно всё равно нужна синхронизация» | modality kept |

### ru: questions.ru.md

- Same ids, option letters and order, ✅/❌ marks and checklist ids (`check_questions.mjs` checks them); no `yaml` blocks; code blocks and `<!-- snippet -->` markers inserted from questions.md by script (identical). Footnote reference sequence identical; definitions copied unchanged.
- Each distractor was re-read in Russian to confirm it stays exactly as wrong as in English (in particular `final-field-race` (a) «может всё ещё быть `null`» keeps "may", and `publish-snapshot` (e) keeps "the tasks run on the executor's threads").

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| 1 | whole file | ✅ FAITHFUL | | | |

### Glossary rows added (`docs/glossary/ru.md`)

accessor method, aliasing bug, builder (pattern), compact canonical constructor, data race, freeze (final field), happens-before, ledger entry, mutable, reversal adjustment, shallowly immutable, static factory method, thread-safe, unmodifiable view, value object, value-based class, wither.

## Sources consulted

All accessed 2026-10-28; pages were downloaded and searched for the quoted passages.

1. S1. [The Java Tutorials: Immutable Objects](https://docs.oracle.com/javase/tutorial/essential/concurrency/immutable.html), [A Synchronized Class Example](https://docs.oracle.com/javase/tutorial/essential/concurrency/syncrgb.html), [A Strategy for Defining Immutable Objects](https://docs.oracle.com/javase/tutorial/essential/concurrency/imstrat.html), tier 1 (Oracle; written for JDK 8)
2. S2. [Secure Coding Guidelines for Java SE, document version 11.0](https://www.oracle.com/java/technologies/javase/seccodeguide.html), §5 (5-1 note), §6 (6-1, 6-2, 6-3, 6-12), §8 (8-3), tier 1
5. S5. [JLS 21, Chapter 4](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4), §4.12.4, tier 1
6. S6. [JLS 21, Chapter 8](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html), §8.1.1.2, §8.10, §8.10.3, §8.10.4.2, tier 1
7. S7. [JLS 21, Chapter 10](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.7), §10.7, tier 1
8. S8. [JLS 21, Chapter 17](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html), §17.5, §17.5.1, §17.5.3, §17.7, tier 1
9. S9. Java SE 21 API, java.lang: [String](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html), [StringBuilder](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StringBuilder.html), [Record](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html), [Value-based Classes](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/doc-files/ValueBased.html), [Field](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Field.html), tier 1
10. S10. Java SE 21 API, collections: [Object](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html), [Collection](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html), [List](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html), [Map](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html), [HashMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html), [HashSet](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html), [ArrayList](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html), [Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html), [Stream](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html), [Collectors](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html), tier 1
11. S11. Java SE 21 API, money and time: [BigDecimal](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html), [Currency](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Currency.html), [Date](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Date.html), [java.time](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/package-summary.html), [LocalDate](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/LocalDate.html), [Instant](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/Instant.html), [Objects](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html), tier 1
12. S12. [java.util.concurrent, Memory Consistency Properties](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html#MemoryVisibility), tier 1
13. S13. [JEP 395: Records](https://openjdk.org/jeps/395) (Closed / Delivered, JDK 16), tier 1
14. S14. OpenJDK jdk17u source: [String.java](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/String.java), [HashMap.java](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java), [ImmutableCollections.java](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ImmutableCollections.java) (read via raw.githubusercontent.com), tier 1
15. S15. [JEP 500: Prepare to Make Final Mean Final](https://openjdk.org/jeps/500) (Closed / Delivered, JDK 26), tier 1
16. S16. [Jeremy Manson and Brian Goetz, JSR 133 (Java Memory Model) FAQ, 2004](https://www.cs.umd.edu/~pugh/java/memoryModel/jsr-133-faq.html#finalRight), tier 2 (authors of the JMM revision)
17. S17. [Martin Fowler, ValueObject](https://martinfowler.com/bliki/ValueObject.html), tier 2
18. S18. Martin Fowler, [Accounting Entry](https://martinfowler.com/eaaDev/AccountingEntry.html) and [Reversal Adjustment](https://martinfowler.com/eaaDev/ReversalAdjustment.html), tier 2
19. S19. [HttpRequest (Java SE 21 API, java.net.http)](https://docs.oracle.com/en/java/javase/21/docs/api/java.net.http/java/net/http/HttpRequest.html), tier 1
20. S20. [JEP 390: Warnings for Value-Based Classes](https://openjdk.org/jeps/390) (Closed / Delivered, JDK 16), tier 1
