---
id: java.oop.records-enums-sealed
checked_at: 2026-10-28
checked_by: verify-content (claude-opus-5-5)
result: pass
files:
  - path: README.md
    revision: "uncommitted (not in the initial commit e4c9c00)"
    status: draft -> verified
  - path: questions.md
    revision: "uncommitted (not in the initial commit e4c9c00)"
    status: draft -> verified
  - path: README.ru.md
    revision: "uncommitted; source_commit: null"
    status: draft -> verified
  - path: questions.ru.md
    revision: "uncommitted; source_commit: null"
    status: draft -> verified
counts:
  claims: 142
  verified: 142
  blocking: 0
  advisories: 6
  code_blocks: 39
  questions: 18
---

# Verification ledger: Records, enums and sealed types

## Summary

- Result: **PASS** (Fix mode: the first-pass findings under "Fixed in this run" were fixed and the changed text re-verified).
- Checked: 142 claim rows in README.md (every unit of `extract_units.py` was walked; transitions, instructions and interview/check-yourself prompts carry no claims); 18 questions (key, every option, every explanation); 39 fenced blocks in README.md (16 runnable Java programs, 1 snippet, 21 output/`javap`/error text blocks, 1 Mermaid diagram) and 15 non-YAML blocks in questions.md (3 output programs, 5 snippets, 7 text blocks); 2 translations (ru).
- Blocking findings: 0. Advisories: 6.
- Blind solve: an independent subagent solved all 18 questions from stems and options only (keys and explanations stripped), with sources and by compiling and running the code on JDK 17. Its answers matched every key. It raised two wording notes (`model-gateway-response`, `renamed-constant`); both explanations were extended (rows 9 and 10 below).
- Runtime: Temurin 17.0.11+9 (`openjdk version "17.0.11" 2024-04-16`), Windows 10. Every runnable block was extracted with `tools/runblocks.py` and compiled and run from `C:\Users\sun49\AppData\Local\Temp\claude\C--Users-sun49-it-self-tutoring\f8c49b47-ddf0-4815-91e4-02439f31f9b5\scratchpad\agents\records-enums-sealed\code\run-en\` (and again from the Russian file, `run-ru\`): 16/16 outputs match exactly. `Checkout.java` was compiled with `javac --release 17 --enable-preview` and run with `java --enable-preview`; `Parse.java` with `-Dfile.encoding=UTF-8 -Dsun.stdout.encoding=UTF-8`.
- Not checked / residual risk:
  - No JDK 21 is installed. The sealed-type `switch` (`Checkout.java`) ran under JDK 17's preview of JEP 406; its Java 21 behaviour (final feature, `MatchException` for an unexpected subtype) rests on JLS 21 §14.11.1.1, §15.28.2, §13.4.2.1 and JEP 441, not on execution. The lesson labels the output "JDK 17, `--enable-preview`".
  - javac messages, `javap` excerpts and the anonymous class names `Fees$CardNetwork$1` are labelled "javac 17" / "JDK 17"; other compilers and versions may differ.
  - The separate-compilation runs (`Refunded` loaded against a sealed `PaymentResult`; the compile errors in the tables) were run as shell sequences in scratch directories (`code\m1`, `code\m10`, `code\j5\e1`); the lesson shows their output, not runnable programs.
  - Jakarta Persistence claims rest on the 3.1 and 3.2 specifications; provider-specific behaviour (Hibernate, EclipseLink) was not checked.

## Blocking findings

None.

## Fixed in this run

| # | Location (before fix) | First-pass verdict | Claim (as written) | What is actually true | Evidence | Fix applied |
|---|----------|---------|--------------------|-----------------------|----------|---------------|
| 1 | README.md (JPA section) | ❌ WRONG | "it has no no-argument constructor unless it has no components" | A record may declare a non-canonical no-arg constructor that delegates with `this(...)`; what it lacks is an *implicit* default constructor | [S1 §8.10.4](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.4): "does not implicitly declare a default constructor"; non-canonical constructors must start with an alternate constructor invocation | "it gets no implicit no-argument constructor: its canonical constructor takes the components"; same fix in questions.md `records-and-jpa` |
| 2 | README.md (sealed mechanics) | ✏️ IMPRECISE | JVM: the class "must be listed… and, if it is not public, be in the same run-time package" | JVMS §5.3.5 also requires the same run-time module | [S7 §5.3.5](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.3.5) | Added "be in the same run-time module" |
| 3 | README.md (senior, evolution) | ✏️ IMPRECISE | JEP 441 quotes "will only be discovered if it shows up at run time" / "will find out about this change the next time we recompile" | Not verbatim | [S13](https://openjdk.org/jeps/441) "Exhaustiveness in practice" | Replaced with the exact sentences |
| 4 | README.md (senior, evolution) | 💬 OPINION | "Treat it like removing a method: a new major version, release notes…" | Unattributed release advice | n/a | Rewritten as consequences: builds break, non-rebuilt binaries can throw `MatchException`, so it "has the effects of a breaking change" (cited §13.5.2, §14.11.1.1) |
| 5 | README.md (Middle) | 💬 OPINION / ❓ | "The same rule makes a singleton enum a poor fit where a framework must create the object…"; "When ordinals are used inside one running program, they are safe and fast"; "This is why the Record Javadoc leaves…"; "Records fit data that is defined by its values…"; "A common shape is…"; "Unless the code catches it, a typo… becomes a 500 error instead of a 400"; "only on servers whose locale is Turkish" | Unsourced advice, causal claim or over-absolute | S8 Enum.ordinal, Record; S10 JEP 395; S8 String.toUpperCase | Removed or rephrased (ordinal Javadoc names the collections; JEP 395 "plain data aggregates"; "can keep"; locale rule scoped to "where the default locale has such case rules") |
| 6 | README.md (Middle) | ✏️ IMPRECISE | "Everything else that a class can do, a record can do" | Records also cannot declare `native` methods | [S1 §8.10.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.2); [S10](https://openjdk.org/jeps/395) | "Apart from these rules and a ban on `native` methods…" |
| 7 | README.md (Middle) | ✏️ IMPRECISE | "The restrictions all serve one rule: the header alone defines the record's state" | JEP 395 gives that reason for instance fields/initializers, and "API defined solely by its state description" for final/abstract | S10 "Rules for record classes" | "JEP 395 explains the restrictions by one design goal: the header alone defines the record's state, and its API is derived from that state" |
| 8 | README.md (several) | ❓ UNVERIFIED | Array `equals` is identity (no footnote); serialization risk sentence without source; Java 17 `IncompatibleClassChangeError` for enum switch expressions cited only to JEP 441; "Before 3.2, an attribute converter…" cited to 3.2; "Two cautions" heading over three items | Needed tier-1 citations / count was wrong | [S18 JLS §10.7](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.7); [Secure Coding Guidelines §8](https://www.oracle.com/java/technologies/javase/seccodeguide.html#8); [JLS 17 §15.28.2](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.28.2); [Jakarta Persistence 3.1 §3.8](https://jakarta.ee/specifications/persistence/3.1/jakarta-persistence-spec-3.1.html#a2999) | Footnotes and sources added; "Three cautions" |
| 9 | questions.md `model-gateway-response` (b) | ✏️ IMPRECISE (blind solve) | Explanation did not say why an enum fails although enum switches are also checked for exhaustiveness | The reason is per-payment data, not the compile check | S1 §14.11.1.1; S11 | Explanation now says the switch would be checked, but a constant is one shared instance |
| 10 | questions.md `renamed-constant` (a) | ✏️ IMPRECISE (blind solve) | `@EnumeratedValue` without version or type constraint | New in Jakarta Persistence 3.2; for `STRING` the field must be a `String` | [S15 §11.1.19](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html#a14720) | Added both; option (a) shortened (length cue) |
| 11 | README.md `getClass()` bullet; misconception on `==` | 💬 OPINION / ❓ | "Code that logs or compares `getClass()`… should use `getDeclaringClass()`"; "`==`… also works for a `null` reference on one side" | Advice; second clause had no source | S8 Enum.getDeclaringClass; S1 §8.9.1 | Replaced by the observable consequence (`getClass() == CardNetwork.class` false for `VISA`) and by "the JLS permits `==` in its place" |

## Advisories

- `README.md`: `Transfers.java`, `Ledger.java`, `SafeBatches.java`, `Fees.java`, `StoredStatus.java`, `Parse.java` and `Wire.java` exceed the skill's ~25-line guideline (30–47 lines). Each shows one complete scenario; splitting them would lose the comparison they make.
- `README.md` "Use / When" table (enum vs sealed interface of records vs open interface) is guidance derived from JEP 409's "fixed number of instances" vs "fixed set of kinds of values"; it is introduced as "Following that distinction".
- `README.md` senior "escape hatch" (`Other` as a `non-sealed` permitted interface) is a design option derived from JEP 409's statement that a switch over a `non-sealed` subtype "remains exhaustive"; it is not a recommendation from a source.
- `questions.md` `explain-three-features` and `records-and-jpa`: open items; the checklists are idea units, self-graded.
- `questions.md` `fix-shallow-list` (c): `final` on a record component is in fact a compile error ("record components cannot have modifiers", found by the blind solver); the explanation's reason (the field is already `final` and `final` does not freeze the list) is still correct, and the option is wrong either way.
- Promise wording elsewhere: `db/Dev/Java/02-oop/classes-and-objects/README.ru.md:456` names this lesson «Записи, перечисления и запечатанные типы» and `db/Dev/Java/02-oop/inheritance-and-polymorphism/README.ru.md:272` «Records, перечисления и запечатанные типы»; the lesson's Russian title is «Records, enums и sealed-типы», as in the arrays, equals-hashcode-tostring and interfaces lessons. Not edited by this run (outside this topic); both were fixed on 2026-10-28 and recorded in those topics' ledgers.

## Claims: README.md

Source keys S1–S18 are listed under "Sources consulted". All accessed 2026-10-28. "Exec" = verified by running the code on JDK 17 (see "Code").

| ID | Line | Claim | Risk | Verdict | Evidence |
|----|------|-------|------|---------|----------|
| C001 | 118 | Enums: fixed set of instances; records: plain data; sealed: fixed set of kinds | low | ✅ VERIFIED | S1 §8.9 "small set of named class instances", §8.10 "simple aggregate of values"; S11 "fixed set of kinds of values" |
| C002 | 122 | Record: restricted class, "a simple aggregate of values" | low | ✅ VERIFIED | S1 §8.10 |
| C003 | 122 | Header → private final field + public accessor per component, canonical constructor, equals/hashCode/toString over all components | med | ✅ VERIFIED | S1 §8.10.1, §8.10.3, §8.10.4 |
| C004 | 122 | Implicitly final; no instance fields | med | ✅ VERIFIED | S1 §8.10 "implicitly final"; §8.10.2 "non-static field declaration" is an error |
| C005 | 123 | Compact constructor validates/normalizes; fields assigned after its body | med | ✅ VERIFIED | S1 §8.10.4.2 |
| C006 | 123 | Records only shallowly immutable; array/list components can change unless copied | med | ✅ VERIFIED | S8 Record "shallowly immutable"; Exec B17 |
| C007 | 124 | Enum: fixed set of named instances; fields, private constructors, methods, constant bodies; values(), valueOf(String); == | med | ✅ VERIFIED | S1 §8.9, §8.9.1, §8.9.2 (constructor without modifier is private; public/protected is an error), §8.9.3 |
| C008 | 125 | Sealed lists permitted direct subclasses; each final/sealed/non-sealed | med | ✅ VERIFIED | S1 §8.1.1.2, §8.1.6 |
| C009 | 125 | Switch covering all permitted subtypes needs no default; pattern switch final since Java 21 | high | ✅ VERIFIED | S4 §14.11.1.1; S13 (Release 21) |
| C010 | 126 | ordinal is a position; stored ordinals break on reorder/insert; names break on rename | med | ✅ VERIFIED | S8 Enum.ordinal; S3 §13.4.26; Exec B30, B33 |
| C011 | 126 | Jakarta Persistence maps enums by ordinal unless told otherwise | high | ✅ VERIFIED | S15 §11.1.18 "EnumType value() default ORDINAL"; "otherwise, the enumerated type is taken to be ORDINAL" |
| C012 | 127 | Adding constant/permitted subtype binary compatible; old exhaustive switches fail at run time on the new value; fail to compile after recompiling | high | ✅ VERIFIED | S3 §13.4.26, §13.4.2.1, §13.5.2; S4 §14.11.1.1 |
| C013 | 127 | Records cannot be JPA entities; deserialized via canonical constructor, so validation runs | high | ✅ VERIFIED | S15 §2.1; S9 §1.13; Exec B38 |
| C014 | 133 | JLS: "a restricted kind of class that defines a simple aggregate of values" | low | ✅ VERIFIED | S1 §8.10 |
| C015 | 133 | JEP 395 finalized records in JDK 16; "transparent carriers for immutable data" | med | ✅ VERIFIED | S10 (Release 16, Summary) |
| C016 | 135–162 | `Payments.java` output | low | ✅ VERIFIED | Exec B01 |
| C017 | 165 | Component → private final field and public no-arg accessor named after the component; `minorUnits()` | low | ✅ VERIFIED | S1 §8.10.1, §8.10.3 |
| C018 | 166 | Canonical constructor with components in header order, assigns every field; no default constructor | med | ✅ VERIFIED | S1 §8.10.4 "does not implicitly declare a default constructor" |
| C019 | 167 | equals: same record class, all components equal; reference components via their equals, null==null; primitives via wrapper compare | med | ✅ VERIFIED | S1 §8.10.3; S8 Record.equals |
| C020 | 167 | toString contains class name, names and values of components | low | ✅ VERIFIED | S1 §8.10.3 |
| C021 | 169 | Record extends java.lang.Record and is final; equals/hashCode/toString final | low | ✅ VERIFIED | S1 §8.10, §8.10.3 ("public final boolean equals"…); Exec javap |
| C022 | 171–183 | `javap -p` output | low | ✅ VERIFIED | Exec (JDK 17 javap) |
| C023 | 185 | Implicit canonical constructor gets the record's access, or package access | med | ✅ VERIFIED | S1 §8.10.4 |
| C024 | 185 | Nested record implicitly static | low | ✅ VERIFIED | S1 §8.10 |
| C025 | 192 | Compact constructor: name + body, implicit parameters with component names; fields assigned after normal completion | med | ✅ VERIFIED | S1 §8.10.4.2 |
| C026 | 192 | Body may reassign a parameter; must not assign fields; no return | med | ✅ VERIFIED | S1 §8.10.4.2 (Rational example; the three conditions) |
| C027 | 192 | JEP 395: "focus on validating and normalizing parameters" | low | ✅ VERIFIED | S10 "The compact form helps developers focus on validating and normalizing parameters" |
| C028 | 194–246 | `Transfers.java` output | low | ✅ VERIFIED | Exec B04 |
| C029 | 248 | Normalization happens before assignment, so ids equal; Locale.ROOT makes case conversion locale-independent | low | ✅ VERIFIED | S1 §8.10.4.2; S8 String.toUpperCase API note; Exec |
| C030 | 249 | requireNonNull(obj, msg) throws NPE with that message | low | ✅ VERIFIED | S8 Objects.requireNonNull(T,String) "throws a customized NullPointerException" |
| C031 | 250 | A record always has a canonical constructor; other constructors must start with another constructor of the record | med | ✅ VERIFIED | S1 §8.10.4 |
| C032 | 252 | Record Javadoc: reasons to declare explicitly = validate, defensive copies, normalize | low | ✅ VERIFIED | S8 Record class description |
| C033 | 256 | Enum: "a restricted kind of class that defines a small set of named class instances" | low | ✅ VERIFIED | S1 §8.9 |
| C034 | 256 | Each constant is an implicit public static final field; no other instances; `new` is a compile error | med | ✅ VERIFIED | S1 §8.9, §8.9.3 |
| C035 | 258–295 | `Statuses.java` output | low | ✅ VERIFIED | Exec B06 |
| C036 | 299 | values(): implicit static, all constants in declaration order | low | ✅ VERIFIED | S1 §8.9.3 |
| C037 | 300 | valueOf(String): constant with that name, else IllegalArgumentException | med | ✅ VERIFIED | S1 §8.9.3; S8 Enum.valueOf Throws |
| C038 | 301 | name(): exactly as declared; final | low | ✅ VERIFIED | S8 Enum.name |
| C039 | 302 | toString(): name by default; may be overridden with a friendlier form | low | ✅ VERIFIED | S8 Enum.toString |
| C040 | 303 | ordinal(): position, initial constant 0 | low | ✅ VERIFIED | S8 Enum.ordinal |
| C041 | 304 | compareTo: declaration order | low | ✅ VERIFIED | S8 Enum.compareTo "natural order… the order in which the constants are declared" |
| C042 | 305 | equals final, identity; == usable | low | ✅ VERIFIED | S1 §8.9.1 |
| C043 | 307 | valueOf: exact name, case included, no extraneous white space | med | ✅ VERIFIED | S8 Enum.valueOf "must match exactly… (Extraneous whitespace characters are not permitted.)" |
| C044 | 307 | Switch expression with a case per constant is exhaustive without default | med | ✅ VERIFIED | S4 §14.11.1.1 (enum example) |
| C045 | 311 | Enum body can declare fields, methods, constructors like a class | low | ✅ VERIFIED | S1 §8.9.2 |
| C046 | 311 | Constant arguments passed to the constructor when the constant is created during class initialization | low | ✅ VERIFIED | S1 §8.9.1 |
| C047 | 311 | Enum constructor not public/protected; without modifier it is private | med | ✅ VERIFIED | S1 §8.9.2 |
| C048 | 313–375 | `Prices.java` output | low | ✅ VERIFIED | Exec B08 |
| C049 | 377 | Numeric codes/fraction digits match java.util.Currency, which identifies currencies by ISO 4217 codes | med | ✅ VERIFIED | S8 Currency class description; Exec (978/2, 840/2, 392/0) |
| C050 | 377 | JLS shows the Coin enum passing cents to the constructor | low | ✅ VERIFIED | S1 Example 8.9.2-1 |
| C051 | 377 | Records can declare instance methods | low | ✅ VERIFIED | S1 §8.10.3 |
| C052 | 381 | Any class may extend a non-final class / implement an interface by default; final allows no subclasses | low | ✅ VERIFIED | S1 §8.1.1.2 ("freely extensible"; final "no subclasses") |
| C053 | 381 | Sealed lists permitted direct subclasses in permits; no other class may extend/implement | med | ✅ VERIFIED | S1 §8.1.4, §8.1.5, §8.1.6; S2 §9.1.1.4, §9.1.4 |
| C054 | 381 | Sealed classes final in JDK 17 | med | ✅ VERIFIED | S11 (Release 17, "finalize… with no changes from JDK 16") |
| C055 | 383 | Exactly one of final/sealed/non-sealed per permitted subclass | med | ✅ VERIFIED | S1 §8.1.1.2; S11 "Exactly one of the modifiers" |
| C056 | 385 | Records implicitly final; enums implicitly final or sealed; both can implement a sealed interface | med | ✅ VERIFIED | S1 §8.1.1.2 note |
| C057 | 386–387 | sealed has its own permits; non-sealed open to any class | low | ✅ VERIFIED | S11; S1 §8.1.1.2 ("freely extensible if and only if it is declared non-sealed") |
| C058 | 389–419 | `Accounts.java` output | low | ✅ VERIFIED | Exec B10 |
| C059 | 420–443 | Diagram: Account permits 3, Savings permits 1, Business open | low | ✅ VERIFIED | Matches B10 source; `check_mermaid.py` renders |
| C060 | 445 | Class.isSealed() → false for non-sealed Business | low | ✅ VERIFIED | S8 Class.isSealed; Exec |
| C061 | 449–455 | javac 17 messages for the five sealed mistakes | low | ✅ VERIFIED | Exec (code\j5\e1 E1–E5) |
| C062 | 457 | Each row is a JLS compile-time error | med | ✅ VERIFIED | S1 §8.1.4, §8.1.5, §8.1.1.2, §8.1.6; S2 §9.1.4 |
| C063 | 461 | Since Java 21 switch can match on type; covering all permitted subtypes is exhaustive | high | ✅ VERIFIED | S4 §14.11.1.1; S13 |
| C064 | 461 | On JDK 17 a preview (JEP 406); `--release 17 --enable-preview` / `java --enable-preview` | high | ✅ VERIFIED | S12 "preview language feature in JDK 17"; S14 (flag combination); Exec |
| C065 | 463–494 | `Checkout.java` output on JDK 17 preview | low | ✅ VERIFIED | Exec B13 (preview) |
| C066 | 496 | Removing `case Pending` → "the switch expression does not cover all possible input values" | low | ✅ VERIFIED | Exec (code\j6\miss) |
| C067 | 496 | Compiler flags every switch not handling a new permitted subtype | med | ✅ VERIFIED | S4 §14.11.1.1; S13 "Exhaustiveness in practice" |
| C068 | 502 | JEP 395: header alone defines state; API derived from it | low | ✅ VERIFIED | S10 "These restrictions ensure that the record header alone defines the state"; "API is derived mechanically" |
| C069 | 506–516 | javac 17 messages in the record-restrictions table | low | ✅ VERIFIED | Exec (code\m1) |
| C070 | 506–516 | Rules column (no instance fields, no extends, implicitly final, no abstract/sealed/non-sealed, compact constructor no field assignment, no instance initializers, forbidden component names, public accessor, this(...) first, canonical access, nested records static) | high | ✅ VERIFIED | S1 §8.10, §8.10.1, §8.10.2, §8.10.3, §8.10.4, §8.10.4.2 |
| C071 | 518 | Apart from these and native methods: interfaces, static members, constructors, instance methods, generic, local | med | ✅ VERIFIED | S10 "Beyond the restrictions above…"; S1 §8.10.2 (abstract/native) |
| C072 | 518 | Records inherit default methods from superinterfaces | low | ✅ VERIFIED | S1 §8.10.3 (Logging example) |
| C073 | 520–578 | `Ledger.java` output | low | ✅ VERIFIED | Exec B15 |
| C074 | 580 | Component fields final, so operations return new records | low | ✅ VERIFIED | S1 §8.10.3 |
| C075 | 580 | Copy invariant `new R(r.c1(), …)` equals r; JLS calls a clipping accessor bad style; not checkable by the compiler | med | ✅ VERIFIED | S1 §8.10.3 (SmallPoint); S8 Record |
| C076 | 584 | Record Javadoc: "a shallowly immutable, transparent carrier" | low | ✅ VERIFIED | S8 Record |
| C077 | 586–617 | `Batches.java` output | low | ✅ VERIFIED | Exec B17 |
| C078 | 619 | Implicit constructor assigns the parameter; implicit accessor returns the field | low | ✅ VERIFIED | S1 §8.10.3, §8.10.4 |
| C079 | 620 | Generated equals uses component equals; arrays inherit Object.equals (identity) | med | ✅ VERIFIED | S1 §8.10.3; JLS §10.7 "All the members inherited from class Object" |
| C080 | 621 | List compares by content but shared | low | ✅ VERIFIED | Exec B17 |
| C081 | 623 | Javadoc suggests defensive copies of mutable components | low | ✅ VERIFIED | S8 Record |
| C082 | 625–683 | `SafeBatches.java` output | low | ✅ VERIFIED | Exec B19 |
| C083 | 685 | List.copyOf: unmodifiable, not reflecting later changes, UOE on mutators, NPE for null elements | med | ✅ VERIFIED | S8 List.copyOf; List "Unmodifiable Lists" |
| C084 | 685 | Copies only the list; mutable elements can still change | low | ✅ VERIFIED | S8 List "Unmodifiable Lists" ("if the contained elements are themselves mutable…") |
| C085 | 689 | JVMS Record attribute marks a record class and lists components | med | ✅ VERIFIED | S6 §4.7.30 |
| C086 | 689 | Class.isRecord / getRecordComponents | low | ✅ VERIFIED | S8 Class |
| C087 | 691–697 | `javap -v` Record attribute excerpt | low | ✅ VERIFIED | Exec (code\m2) |
| C088 | 699–707 | toString/hashCode/equals are single invokedynamic instructions (javap excerpt) | med | ✅ VERIFIED | Exec (javap -c, JDK 17) |
| C089 | 709 | Bootstrap `ObjectMethods.bootstrap` with class, names, getters; ObjectMethods: state-driven implementations compilers may use for records | med | ✅ VERIFIED | Exec (javap -v BootstrapMethods); S8 ObjectMethods |
| C090 | 709 | Record Javadoc leaves algorithms unspecified and subject to change | med | ✅ VERIFIED | S8 Record.equals/hashCode/toString Implementation Requirements |
| C091 | 712 | Constant body = anonymous final direct subclass; abstract method needs a body in every constant | med | ✅ VERIFIED | S1 §8.9.1, §8.9.2 |
| C092 | 712 | Enums can implement interfaces | low | ✅ VERIFIED | S1 §8.9 grammar `[ClassImplements]` |
| C093 | 714–760 | `Fees.java` output | low | ✅ VERIFIED | Exec B23 |
| C094 | 762 | Missing body → no compile; JLS "much safer than using a switch statement" | low | ✅ VERIFIED | S1 §8.9.2; Example 8.9.3-3 |
| C095 | 763 | getClass of a constant with body is the anonymous subclass; getDeclaringClass returns the enum class; same type iff same getDeclaringClass | med | ✅ VERIFIED | S8 Enum.getDeclaringClass; Exec |
| C096 | 764 | Enum implicitly final without bodies, implicitly sealed with; permitted subclasses = anonymous classes | high | ✅ VERIFIED | S1 §8.9; Exec (javap -v PermittedSubclasses) |
| C097 | 768 | No instances beyond constants; clone final; reflective instantiation prohibited; serialization no duplicates | med | ✅ VERIFIED | S1 §8.9 |
| C098 | 770–804 | `Singleton.java` output | low | ✅ VERIFIED | Exec B25 |
| C099 | 806 | Constructor.newInstance throws IAE for enum classes | low | ✅ VERIFIED | S8 Constructor.newInstance Throws |
| C100 | 808 | Enum constructor must not reference a non-constant static field; constants created before other static fields | high | ✅ VERIFIED | S1 §8.9.2; §8.9.3 (field order); Example 8.9.2-2 |
| C101 | 808 | javac 17: "illegal reference to static field from initializer" | low | ✅ VERIFIED | Exec (code\m8\bad) |
| C102 | 808 | Static initializer works: top to bottom, constants first | med | ✅ VERIFIED | S1 Example 8.9.2-2 ("static initialization occurs top to bottom") |
| C103 | 810–846 | `Codes.java` output | low | ✅ VERIFIED | Exec B27 |
| C104 | 848–853 | values() returns an array; javac 17 compiles it to `$VALUES.clone()` | low | ✅ VERIFIED | S1 §8.9.3; Exec (javap -c) |
| C105 | 858 | ordinal Javadoc quotes ("will have no use…", "designed for use by sophisticated…") | low | ✅ VERIFIED | S8 Enum.ordinal |
| C106 | 858 | Reordering does not break binary compatibility | med | ✅ VERIFIED | S3 §13.4.26 |
| C107 | 860–894 | `Ordinals.java` output | low | ✅ VERIFIED | Exec B30 |
| C108 | 896 | Ordinal stored by release 1 read as REVIEW by release 2; name still finds AUTHORIZED | low | ✅ VERIFIED | Exec B30 |
| C109 | 898 | Ordinal Javadoc names EnumSet/EnumMap | low | ✅ VERIFIED | S8 Enum.ordinal |
| C110 | 898 | EnumMap: one enum key type, internally arrays, declaration order; EnumSet: bit vector, typesafe alternative to int "bit flags" | med | ✅ VERIFIED | S8 EnumMap, EnumSet class descriptions |
| C111 | 898 | Enum Javadoc points to specialized set and map implementations | low | ✅ VERIFIED | S8 Enum class description |
| C112 | 902 | JLS quote on sealed purpose (domain kinds, not code reuse) | low | ✅ VERIFIED | S1 §8.1.1.2 |
| C113 | 902 | JEP 409: enum "a fixed number of instances", sealed "a fixed set of kinds of values" | low | ✅ VERIFIED | S11 Motivation |
| C114 | 910 | JEP 409: records + sealed = algebraic data types; product vs sum types | low | ✅ VERIFIED | S11 "Sealing and record classes" |
| C115 | 914 | Same module (named) / same package (unnamed); permits may be omitted in one compilation unit; anonymous/local cannot be permitted | high | ✅ VERIFIED | S1 §8.1.6; S2 §9.1.4; S11 |
| C116 | 915 | No ACC_SEALED; PermittedSubclasses attribute | med | ✅ VERIFIED | S6 §4.7.31; S11 "JVM support" |
| C117 | 915 | Loading: listed, same run-time module, same run-time package if not public, else ICCE | high | ✅ VERIFIED | S7 §5.3.5 (after fix 2) |
| C118 | 916 | getPermittedSubclasses order unspecified | low | ✅ VERIFIED | S8 Class.getPermittedSubclasses |
| C119 | 918–922 | ICCE "class Refunded cannot implement sealed interface PaymentResult" | low | ✅ VERIFIED | Exec (code\m10) |
| C120 | 924 | Making a freely extensible type sealed → ICCE for unlisted pre-existing subclasses; "not recommended for widely distributed classes" | med | ✅ VERIFIED | S3 §13.4.2.1, §13.5.2 |
| C121 | 932–936 | Storage table: ordinal fails silently, name fails with IAE, code survives renames | med | ✅ VERIFIED | Exec B30, B33; S8 Enum.valueOf |
| C122 | 938 | Insert/reorder keeps binaries; removing a constant "not recommended for widely distributed enum classes" | med | ✅ VERIFIED | S3 §13.4.26 |
| C123 | 938 | name() Javadoc quote "where correctness depends on getting the exact name…" | low | ✅ VERIFIED | S8 Enum.name |
| C124 | 940 | @Enumerated default ORDINAL; no annotation and no converter → ORDINAL; 3.2 exception for @EnumeratedValue String field; STRING stores name | high | ✅ VERIFIED | S15 §11.1.18 |
| C125 | 940 | @EnumeratedValue: final field, distinct per constant, not null (3.2) | med | ✅ VERIFIED | S15 §11.1.19; absent from S16 (3.1) |
| C126 | 940 | Attribute converters in 3.1 | low | ✅ VERIFIED | S16 §3.8 |
| C127 | 942–984 | `StoredStatus.java` output | low | ✅ VERIFIED | Exec B33 |
| C128 | 988 | Enum serialized as name only, deserialized with Enum.valueOf; fields not written; not customizable (readObject, readResolve, serialVersionUID ignored) | high | ✅ VERIFIED | S9 §1.12 |
| C129 | 994–1034 | `Parse.java` output (UTF-8 flags) | low | ✅ VERIFIED | Exec B35 |
| C130 | 1037–1040 | valueOf: IAE for unknown name, NPE for null, no extraneous white space; toUpperCase() uses default locale, Turkish i → İ (U+0130), use Locale.ROOT; message contains input | high | ✅ VERIFIED | S8 Enum.valueOf; String.toUpperCase API note; Exec |
| C131 | 1050 | Adding constant/permitted subtype binary compatible | high | ✅ VERIFIED | S3 §13.4.26, §13.4.2.1, §13.5.2 |
| C132 | 1051 | "migration incompatible"; MatchException in Java 21; Java 17 ICCE for enum switch expressions; JEP 441 changed it | high | ✅ VERIFIED | S3 §13.4.2.1; S5 §15.28.2; JLS 17 §15.28.2 ("an IncompatibleClassChangeError is thrown"); S13 "Errors" |
| C133 | 1052–1053 | Recompile → compile error without match-all; removing a permitted subtype → ICCE on loading it; removing a constant deletes its field | high | ✅ VERIFIED | S4 §14.11.1.1; S3 §13.4.2.1, §13.4.26 |
| C134 | 1073 | JEP 441 argument and exact quotes | med | ✅ VERIFIED | S13 "Exhaustiveness in practice" (after fix 3) |
| C135 | 1074 | Published API: builds break, non-rebuilt binaries can throw MatchException; default gives up the check | high | ✅ VERIFIED | S3 §13.5.2; S4 §14.11.1.1; S13 (after fix 4) |
| C136 | 1075 | non-sealed permitted subtype can gain subclasses; JEP 409 "remains exhaustive" | med | ✅ VERIFIED | S1 §8.1.1.2; S11 (WeirdShape paragraph) |
| C137 | 1081 | Records designed for plain data aggregates whose API is derived from state | low | ✅ VERIFIED | S10 Description |
| C138 | 1083–1085 | JPA 3.2: "An enum, record, or interface may not be designated as an entity"; 3.1/3.2 entity rules (no-arg public/protected constructor, non-final class, non-final persistent fields); record final with final fields, no implicit no-arg constructor; 3.2 records as embeddables and composite primary keys without no-arg constructor | high | ✅ VERIFIED | S15 §2.1, §2.4.1, §2.7, A.1; S16 §2.1; S1 §8.10, §8.10.3, §8.10.4 (after fix 1) |
| C139 | 1087 | A record equals any record with the same components | low | ✅ VERIFIED | S1 §8.10.3 |
| C140 | 1091–1093 | toString prints every component; toString "should not be parsed"; hash code "need not remain consistent from one execution of an application to another"; component changes "may break compatibility with pre-existing binaries" | med | ✅ VERIFIED | S1 §8.10.3; S8 Record.toString, Record.hashCode; S3 §13.4.27 |
| C141 | 1097 | Ordinary serializable: "field initializers and constructors are not executed"; Secure Coding Guidelines 8-3 "without invoking any constructor on that class", design like normal construction; record: components read, canonical constructor invoked, exception → InvalidObjectException with cause | high | ✅ VERIFIED | S9 §3.1 step 12; S17 Guideline 8-3; S9 §1.13; Exec B38 |
| C142 | 1101–1163 | `Wire.java` output; record serialization rules (ignored methods, writeReplace/readResolve, name matching, defaults, discarded fields, serialVersionUID 0L, waived matching, cycles not preserved); Secure Coding Guidelines "inherently dangerous and should be avoided" | high | ✅ VERIFIED | Exec B38; S9 §1.13, §3.1; S17 §8 note |

Common mistakes (lines 1167–1183): each item restates claims above (C006, C017, C026, C079, C071, C042, C043, C040, C039, C095, C053, C115, C055, C134, C131, C138, C141) with the same footnotes; all ✅ VERIFIED. "In interviews" and "Check yourself" are prompts without claims. "Further reading" links resolve to the sources listed below.

## Code: README.md

| Block | Lines | Runtime | Command | Result |
|-------|-------|---------|---------|--------|
| B01 `Payments.java` | 135–153 | JDK 17.0.11 | `javac` + `java` | ✅ output matches |
| B03 | 171–183 | JDK 17.0.11 | `javap -p Payments$Money.class` | ✅ matches |
| B04 `Transfers.java` | 194–238 | JDK 17.0.11 | `javac` + `java` | ✅ output matches |
| B06 `Statuses.java` | 258–285 | JDK 17.0.11 | `javac` + `java` | ✅ output matches |
| B08 `Prices.java` | 313–365 | JDK 17.0.11 | `javac` + `java` | ✅ output matches |
| B10 `Accounts.java` | 389–411 | JDK 17.0.11 | `javac` + `java` | ✅ output matches |
| B12 | 422–443 | Mermaid (web/node_modules) | `check_mermaid.py` | ✅ renders |
| B13 `Checkout.java` | 463–488 | JDK 17.0.11 | `javac --release 17 --enable-preview` + `java --enable-preview` | ✅ output matches; missing-case variant gives the quoted error |
| B15 `Ledger.java` | 520–572 | JDK 17.0.11 | `javac` + `java` | ✅ output matches |
| B17 `Batches.java` | 586–611 | JDK 17.0.11 | `javac` + `java` | ✅ output matches |
| B19 `SafeBatches.java` | 625–675 | JDK 17.0.11 | `javac` + `java` | ✅ output matches |
| B21, B22 | 689–707 | JDK 17.0.11 | `javap -v` / `javap -c Ledger$Money.class` | ✅ excerpts match |
| B23 `Fees.java` | 714–751 | JDK 17.0.11 | `javac` + `java`; `javap -v` | ✅ output matches; `PermittedSubclasses` as stated |
| B25 `Singleton.java` | 770–798 | JDK 17.0.11 | `javac` + `java` | ✅ output matches |
| B27 `Codes.java` | 810–840 | JDK 17.0.11 | `javac` + `java` | ✅ output matches; constructor variant gives the quoted error |
| B29 | 849–854 | JDK 17.0.11 | `javap -c Fees$CardNetwork.class` | ✅ excerpt matches |
| B30 `Ordinals.java` | 860–887 | JDK 17.0.11 | `javac` + `java` | ✅ output matches |
| B32 | 920–922 | JDK 17.0.11 | separate compilation (code\m10) | ✅ first line matches |
| B33 `StoredStatus.java` | 942–978 | JDK 17.0.11 | `javac` + `java` | ✅ output matches |
| B35 `Parse.java` | 994–1028 | JDK 17.0.11 | `java -Dfile.encoding=UTF-8 -Dsun.stdout.encoding=UTF-8` | ✅ output matches |
| B37 | 1056–1069 | n/a | snippet | ✅ `permits` syntax and `MatchException` behaviour checked against S1 §8.1.6, S5 §15.28.2, S3 §13.5.2 |
| B38 `Wire.java` | 1101–1149 | JDK 17.0.11 | `javac` + `java` | ✅ output matches |

Text blocks B02, B05, B07, B09, B11, B14, B16, B18, B20, B24, B26, B28, B31, B34, B36, B39 are the outputs compared above.

## Questions: questions.md

| Q | Blind solve | Key | Distractors | Explanations | Verdict | Note |
|---|-------------|-----|-------------|--------------|---------|------|
| record-members | b | b ✅ | a ✅ c ✅ d ✅ | ✅ | ✅ | S1 §8.10.1–8.10.4 |
| compact-normalize-output | 3 lines | ✅ | n/a | ✅ | ✅ | validator ran it on JDK 17 |
| enum-api-output | 4 lines | ✅ | n/a | ✅ | ✅ | validator ran it |
| enum-members-compile | a, d | a, d ✅ | b ✅ c ✅ | ✅ | ✅ | each option compiled (code\q\q4a–c) |
| sealed-subclasses-compile | a, c, e | a, c, e ✅ | b ✅ d ✅ | ✅ | ✅ | each option compiled (code\q\q5a–e) |
| explain-three-features | model answer | open | n/a | ✅ | ✅ | checklist matches lesson |
| array-component-output | 3 lines | ✅ | n/a | ✅ | ✅ | validator ran it |
| fix-shallow-list | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | S8 Collections.unmodifiableList "view… read through"; advisory on (c) |
| constant-body-output | 4 lines | ✅ | n/a | ✅ | ✅ | validator ran it |
| enum-static-registry | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | Exec (code\m8\bad); S1 Example 8.9.2-2 |
| model-gateway-response | a | a ✅ | b ✅ c ✅ d ✅ | ✅ (fix 9) | ✅ | S11 "useless when the goal is modeling alternatives" |
| unlisted-subclass-error | IncompatibleClassChangeError | ✅ | n/a | ✅ | ✅ | Exec (code\m10); both spellings accepted |
| renamed-constant | a | a ✅ | b ✅ c ✅ d ✅ | ✅ (fix 10) | ✅ | S15 §11.1.18–19 |
| ordinal-default-mapping | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | S15 §11.1.18 |
| turkish-pod | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | Exec B35; blind solver reproduced with `-Duser.language=tr` |
| new-permitted-subtype | a, b, c | a, b, c ✅ | d ✅ e ✅ | ✅ | ✅ | S3 §13.4.2.1, §13.5.2; S5 §15.28.2; S13 "risks sweeping exhaustiveness errors under the rug" |
| tampered-limit | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | Exec B38; S9 §3.1, §1.13 |
| records-and-jpa | model answer | open | n/a | ✅ | ✅ | S15 §2.1, §2.4.1, §2.7; S16 §2.1 |

`node .claude/skills/write-questions/scripts/check_questions.mjs`: 18 questions, 42 points (junior 14 · middle 11 · senior 17), 0 errors, 0 warnings; interview pool: one or more per level.

## Translations

### ru: README.ru.md

- Translated from: the current canonical file (`source_commit: null`; the topic is not in the initial commit). Canonical changed since then: no (translated after the last canonical fix).
- Structure: `extract_units.py` gives 409 units in both files (33 headings, 101 paragraphs, 125 list items, 32 table rows, 5 quote lines, 68 footnotes, 39 code blocks, 1 snippet). The footnote references and relative links of every line are identical in order (script comparison, 124 lines with references).
- Code blocks: byte-identical (`cmp` of all fenced content); the Russian file's 16 programs were run again: 16/16 match.
- Sentence-by-sentence back-translation: every sentence was compared with the canonical one for quantifiers, modality, negation, numbers and caveats. Fixed during the check: «нельзя только поля экземпляра…» added "only" (rewritten as «у него не может быть полей экземпляра…»); «Оператору `switch`» narrowed "a switch" to a statement (now «Конструкции `switch`»). Quotations from English sources are translated, not quoted in English.
- Terms follow `docs/glossary/ru.md`; rows added for record class, record component, record pattern, canonical constructor, enum class, enum constant, constant-specific class body, sealed class / interface, permitted direct subclass, freely extensible, match-all clause, migration incompatible, preview feature, type pattern, embeddable, attribute converter, algebraic data type. Existing rows used: метод доступа (accessor), компактный канонический конструктор, поверхностно неизменяемый, исчерпывающий, выражение switch, двоичная совместимость, немодифицируемое представление.
- Title «Records, enums и sealed-типы», as linked from the arrays, equals-hashcode-tostring and interfaces lessons.

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| 1 | README.ru.md (Middle, record restrictions) | ✅ FAITHFUL (after fix) | "it cannot have instance fields beyond its components, an `extends` clause or instance initializers" | «у него не может быть полей экземпляра сверх компонентов, предложения `extends` и инициализаторов экземпляра» | first draft added «только» |
| 2 | README.ru.md TL;DR | ✅ FAITHFUL (after fix) | "A `switch` that covers…" | «Конструкции `switch`, которая охватывает…» | first draft said «Оператору» (statement) |

### ru: questions.ru.md

- Same ids, option letters and order (92 option lines), ✅/❌ marks and checklist ids (script comparison, 82 lines); no YAML blocks; code identical (inserted from the canonical file by script).
- Back-translation of every stem, option and explanation: faithful; distractors stay as wrong as in the canonical file. The validator reports 0 errors for the canonical file and its translation.

## Sources consulted

1. S1 [JLS SE 21, Chapter 8 (§8.1.1.2, §8.1.4–8.1.6, §8.9–8.9.3, §8.10–8.10.4.2)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html), tier 1, accessed 2026-10-28
2. S2 [JLS SE 21, Chapter 9 (§9.1.1.4, §9.1.4)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html), tier 1
3. S3 [JLS SE 21, Chapter 13 (§13.4.2.1, §13.4.26, §13.4.27, §13.5.2)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html), tier 1
4. S4 [JLS SE 21, Chapter 14 (§14.11.1.1)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html), tier 1
5. S5 [JLS SE 21, Chapter 15 (§15.28.2)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html) and [JLS SE 17, §15.28.2](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.28.2), tier 1
6. S6 [JVMS SE 21, Chapter 4 (§4.7.30, §4.7.31)](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html), tier 1
7. S7 [JVMS SE 21, Chapter 5 (§5.3.5)](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html), tier 1
8. S8 Java SE 21 API: [Enum](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html), [Record](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html), [Class](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html), [EnumMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/EnumMap.html), [EnumSet](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/EnumSet.html), [List](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html), [Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html), [Objects](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html), [Currency](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Currency.html), [String](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html), [Constructor](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Constructor.html), [ObjectMethods](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/runtime/ObjectMethods.html), tier 1
9. S9 Java Object Serialization Specification: [§1.12, §1.13](https://docs.oracle.com/en/java/javase/21/docs/specs/serialization/serial-arch.html), [§3.1](https://docs.oracle.com/en/java/javase/21/docs/specs/serialization/input.html), tier 1
10. S10 [JEP 395: Records](https://openjdk.org/jeps/395), tier 1
11. S11 [JEP 409: Sealed Classes](https://openjdk.org/jeps/409), tier 1
12. S12 [JEP 406: Pattern Matching for switch (Preview)](https://openjdk.org/jeps/406), tier 1
13. S13 [JEP 441: Pattern Matching for switch](https://openjdk.org/jeps/441), tier 1
14. S14 [JEP 12: Preview Features](https://openjdk.org/jeps/12), tier 1
15. S15 [Jakarta Persistence 3.2 Specification](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html), tier 1
16. S16 [Jakarta Persistence 3.1 Specification](https://jakarta.ee/specifications/persistence/3.1/jakarta-persistence-spec-3.1.html), tier 1
17. S17 [Oracle: Secure Coding Guidelines for Java SE, Section 8](https://www.oracle.com/java/technologies/javase/seccodeguide.html#8), tier 1
18. S18 [JLS SE 21, Chapter 10 (§10.7)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.7), tier 1
