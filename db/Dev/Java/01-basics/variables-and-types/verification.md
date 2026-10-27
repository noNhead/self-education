---
id: java.basics.variables-and-types
checked_at: 2026-10-25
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
  claims: 142
  verified: 142
  blocking: 0
  advisories: 6
  code_blocks: 38
  questions: 17
---

# Verification ledger: Variables, primitive and reference types

## Summary

- Result: **PASS** (Fix mode: the findings of the first pass and of the blind solve were fixed and the changed text re-verified in this run)
- Checked: 142 claim rows in README.md (some rows bundle atomic claims checked against one passage); 17 questions (key, every option, every explanation); 38 code blocks (27 in README.md, 11 in questions.md); 2 translations (README.ru.md, questions.ru.md).
- Blocking findings: 0 (12 found and fixed, see below). Advisories: 6.
- Blind solve: a subagent with keys and explanations stripped answered all 17 questions with sources and JDK 17.0.11 runs; every answer matched the key. Its three flags are resolved (fixes 10–12).
- Every runnable block was executed on Temurin 17.0.11+9 after the last edit and its output matched exactly.
- Not checked / residual risk:
  - Only JDK 17 is installed (Docker daemon not running), so nothing ran on JDK 21, 24, 25 or 27. Version notes for those releases rest on the JDK 21 docs and JEPs 450, 519 and 534. `Double.toString`/`Float.toString` changed algorithm in JDK 19; the printed values in this lesson (`0.30000000000000004`, `0.9999999999999999`, `1.6777216E7`, `9.007199254740992E15`, `4.9E-324`) are already the shortest decimal that identifies the value, so they should print the same on JDK 21, but this was reasoned, not executed.
  - The `-Xlint:lossy-conversions` claim for JDK 21 rests on the JDK 21 javac page; that JDK 17 rejects the key was executed.
  - The allocation figure (23445 KB for a million `Long` additions) is from three runs on one machine; the text labels it as approximate and JVM-dependent.
  - `-XX:AutoBoxCacheMax` is not in the `java` tool page; it is documented in the OpenJDK `Integer.java` source comment and was executed on JDK 17.

## Blocking findings

None.

## Fixed in this run

| # | Location (before fix) | First-pass verdict | Claim (as written) | What is actually true | Evidence | Fix applied |
|---|----------|---------|--------------------|-----------------------|----------|---------------|
| 1 | README.md TL;DR, §JSON | ✏️ IMPRECISE | integers above 2^53 − 1 "do not survive"; RFC 8259 says JSON integers are interoperable "only" in ±(2^53−1) | Some larger integers (e.g. 2^53) are exact; the RFC states which range is interoperable, not that others always break | [RFC 8259 §6](https://www.rfc-editor.org/rfc/rfc8259#section-6); [ECMA-262 §21.1.2.6](https://tc39.es/ecma262/2025/#sec-number.max_safe_integer) | "are not guaranteed to survive"; "integers in the range … are interoperable: such implementations agree exactly on their values" |
| 2 | README.md §Floating-point special values | ❌ WRONG | "Floating-point operations never throw" | JLS §4.2.4: floating-point operators can throw `NullPointerException` (unboxing) or `OutOfMemoryError` (boxing); §15.17.2 says division never throws | [JLS §4.2.4](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.4), [§15.17.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.2) | "Floating-point division never throws" |
| 3 | README.md §Senior intro, §JSON | 💬 OPINION | "Most numeric bugs in production are a type that was big enough in development"; "Snowflake-style IDs exceed 2^53 sooner than people expect" | No source | none | Both sentences removed |
| 4 | README.md §long and double | ✏️ IMPRECISE | "A `long` balance or counter shared between threads therefore needs `volatile`, a lock or an atomic class" | `volatile` makes single reads/writes atomic (§17.7) but not `+=`; the JLS only encourages `volatile` or correct synchronization | [JLS §17.7](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.7) | Rewritten: JLS recommendation quoted; read-modify-write safety deferred to stage 08 |
| 5 | README.md §Strict FP | ✏️ IMPRECISE | heading "Floating point is the same everywhere since Java 17"; "the same on every platform" | JEP 306 makes operations strict; `Math` library methods are not covered by that claim | [JEP 306](https://openjdk.org/jeps/306) | Heading "Strict floating point since Java 17"; platform sentence removed; JEP wording (x87, Java SE 1.2) used |
| 6 | README.md §Shards | ✏️ IMPRECISE | "The remainder of a negative dividend is negative"; "one key in about four billion" | JLS: negative "only if the dividend is negative", i.e. negative or zero; only a hash of exactly `MIN_VALUE` is affected | [JLS §15.17.3](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.3); [Math.abs](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#abs(int)) | "negative or zero"; "Only a hash code of exactly `Integer.MIN_VALUE` does this, one value in 2^32" |
| 7 | README.md §Boxing cost | ✏️ IMPRECISE | "every object has a header of 96 to 128 bits" (unscoped); "a `Long` is a header plus that field"; "about 23 MB" | JEP 534 makes 64-bit compact headers the default in JDK 27; 23445 KB is about 24 million bytes | [JEP 450](https://openjdk.org/jeps/450), [JEP 534](https://openjdk.org/jeps/534); execution | Scoped to the traditional layout "the default … through JDK 26"; "at least a header plus that value"; "about 24 million bytes"; JDK 27 default added; `applies_to` now says changes up to JDK 27 are noted |
| 8 | README.md §Junior table, Middle §widening | ✏️ IMPRECISE | "narrowing … needs a cast"; "casts drop high bits" (TL;DR) | Constant narrowing in assignment (§5.2) and compound assignment (§15.26.2) narrow without a cast; float→int casts don't "drop high bits" | [JLS §5.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.2), [§5.1.3](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.3) | "usually needs an explicit cast … (the two exceptions follow below)"; TL;DR "a cast to a smaller integer type keeps only the low bits" |
| 9 | README.md §everyday types; "Use `Exact` where a wrong number is worse than a failed request"; "prefer primitives" | 💬 OPINION | Recommendations stated as fact | `Math` class docs give the attributable rule ("best practice … choose the primitive type and algorithm to avoid overflow"; `Exact` where overflow must be detected) | [Math](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html) | Rephrased as consequences of ranges and of the `Math` docs; "measure before and after" |
| 10 | questions.md `boxing-memory` (a) | 🕓 UNSCOPED | "12 to 16 bytes … for 64-bit HotSpot" | False with compact headers (opt-in JDK 24/25, default JDK 27); flagged by the blind solve | [JEP 519](https://openjdk.org/jeps/519), [JEP 534](https://openjdk.org/jeps/534) | Stem scoped to JDK 21 with the default header layout; note mentions compact headers |
| 11 | questions.md `limit-npe` (a) | ✏️ IMPRECISE | "The map has no entry for "CHF"" | `Map.get` also returns `null` for a key mapped to `null`; flagged by the blind solve | Map.get Javadoc (quoted by the blind solve) | "(or maps it to `null`)" |
| 12 | questions.md `json-payment-id` (a), `negative-settlement` (d), `shard-index` stem and (d), `max-plus-two` | ✏️ IMPRECISE | "only integers up to 2^53 − 1 are exact"; "`volatile` concerns visibility between threads" (cited to §17.7); "Once in many millions of accounts"; local-variable claim cited to §4.12.5; fragment without `<!-- snippet -->` | RFC wording; §17.7 is about atomicity; 1 in 2^32; §4.12.3 describes local-variable creation | [RFC 8259 §6](https://www.rfc-editor.org/rfc/rfc8259#section-6); [JLS §4.12.3](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.3) | RFC wording used; (d) now cites the `int` range only; "For a very small number of accounts"; §4.12.3 cited; snippet marker added |

## Advisories

- `README.md` §Senior: `-XX:AutoBoxCacheMax` is documented only in the OpenJDK source comment, not in the `java` tool reference. It is a HotSpot-specific flag; the text says "In OpenJDK".
- `README.md` §JSON: "IDs sent as strings arrive unchanged" is reasoning (a JSON string is not parsed as a number), not a quoted source. RFC 8259 §7 could be cited if wanted.
- `questions.md` `negative-settlement`: the keyed option (a) is the longest option (length cue).
- `questions.md` `boxing-memory`: the item depends on the stem's "JDK 21 with the default object header layout". Keep it if the stem is edited.
- `questions.md` `wrapper-identity` (b) note: the `-XX:AutoBoxCacheMax=1000` behaviour is OpenJDK-specific; it is offered as an illustration of "not guaranteed".
- Terminology (ru): no `docs/glossary/ru.md` exists yet. Proposed entries: boxing/unboxing → упаковка/распаковка (autoboxing → автоупаковка); widening/narrowing conversion → расширяющее/сужающее преобразование; numeric promotion → числовое продвижение; compound assignment → составное присваивание; wrapper class → класс-обёртка; definite assignment → определённое присваивание.

## Claims: README.md

Source keys (S1–S33) are listed under "Sources consulted". All accessed 2026-10-25. "Exec" means executed on Temurin 17.0.11.

| ID | Line | Claim | Risk | Verdict | Evidence |
|----|------|-------|------|---------|----------|
| C001 | 119 | Every value is a primitive or a reference; this decides what assignment copies, what `==` compares, what can be `null` | med | ✅ VERIFIED | S2 §4.1 "two kinds of data values"; §4.3.1; §15.21 (S5) |
| C002 | 119 | Overflow, precision loss and boxing overhead can turn into wrong balances, failures, memory pressure | low | ✅ VERIFIED | Derived from C060, C071, C127 ("can") |
| C003 | 123 | Statically typed: every variable has a compile-time type | low | ✅ VERIFIED | S2 ch. 4 intro: "every variable and every expression has a type that is known at compile time" |
| C004 | 123 | Primitive = `boolean` + seven numeric types; reference values are references or `null` | low | ✅ VERIFIED | S2 ch. 4 intro, §4.1 |
| C005 | 124 | Assigning copies value vs reference; two variables can refer to one object | med | ✅ VERIFIED | S2 §4.3.1 Example 4.3.1-2 |
| C006 | 125 | `Integer.MAX_VALUE + 1` is `Integer.MIN_VALUE`, silently | high | ✅ VERIFIED | S2 §4.2.2 "do not indicate overflow"; S5 §15.18.2; exec B06 |
| C007 | 125 | `float`/`double` are IEEE 754 binary; `0.1` not stored exactly | med | ✅ VERIFIED | S2 §4.2.3; S14 BigDecimal(double): "0.1 cannot be represented exactly as a double" |
| C008 | 126 | Widening can lose precision (`long`→`double`); integer cast keeps low bits; `+=` hides a cast | high | ✅ VERIFIED | S3 §5.1.2, §5.1.3; S5 §15.26.2 (fix 8) |
| C009 | 127 | Boxing → wrapper; only -128..127 guaranteed cached; unboxing `null` throws NPE | high | ✅ VERIFIED | S11 Integer.valueOf "always cache values in the range -128 to 127"; S3 §5.1.8 |
| C010 | 128 | `Math.*Exact` turns overflow into an exception; integers > 2^53−1 not guaranteed to survive binary64 JSON | high | ✅ VERIFIED | S13 Math; S32 RFC 8259 §6; S31 ECMA-262 (fix 1) |
| C011 | 134 | A variable is a storage location with a type; type limits values and operations | low | ✅ VERIFIED | S2 §4.12; ch. 4 intro "types limit the values that a variable … can hold" |
| C012 | 136–163 | `Declare` program and output | high | ✅ VERIFIED | Exec B01: exact match |
| C013 | 167 | Field defaults `0`, `false`, `'\u0000'`, `null`; same for array components | med | ✅ VERIFIED | S2 §4.12.5 list |
| C014 | 168 | Locals must be assigned before read; checked by definite assignment | med | ✅ VERIFIED | S2 §4.12.5; S6 ch. 16 |
| C015 | 168 | JDK 17 error text "variable balance might not have been initialized" | med | ✅ VERIFIED | Exec (Uninit.java) |
| C016 | 169 | `var` since Java 10; locals with initializer only, not fields/params/returns | high | ✅ VERIFIED | S21 JEP 286 Release 10; "not available for method formals, … method return types, fields" |
| C017 | 169 | `var x;` and `var y = null;` are compile-time errors; type static | med | ✅ VERIFIED | S4 §14.4 ("lacks an initializer"), §14.4.1 ("T is the null type"); exec (`var nothing;` error) |
| C018 | 170 | `final`: assigned only once | low | ✅ VERIFIED | S2 §4.12.4 |
| C019 | 174 | Primitive types list (integral incl. `char`, floating `float`/`double`) | low | ✅ VERIFIED | S2 ch. 4 intro |
| C020 | 176–185 | Table: bit widths, signedness, ranges of byte/short/int/long/char | high | ✅ VERIFIED | S2 §4.2, §4.2.1 |
| C021 | 182 | `char` is a UTF-16 code unit, `'\u0000'`–`'￿'` | med | ✅ VERIFIED | S2 §4.2, §4.2.1 |
| C022 | 183–184 | `float` binary32 ≈ ±3.4e38; `double` binary64 ≈ ±1.8e308 | high | ✅ VERIFIED | S2 §4.2; S12 Float.MAX_VALUE (2−2^−23)·2^127 ≈ 3.40e38; Double.MAX_VALUE (2−2^−52)·2^1023 ≈ 1.80e308 |
| C023 | 176–185 | Default column | med | ✅ VERIFIED | S2 §4.12.5 |
| C024 | 185 | `boolean` has two values | low | ✅ VERIFIED | S2 §4.2 "exactly two values" |
| C025 | 187 | Float.MAX_VALUE and Double.MAX_VALUE formulas | high | ✅ VERIFIED | S12 field docs |
| C026 | 191 | Integer literal is `int` unless suffixed `L`/`l`; `L` preferred | med | ✅ VERIFIED | S1 §3.10.1 "The suffix L is preferred, because the letter l … hard to distinguish from the digit 1" |
| C027 | 191 | `3_000_000_000` does not compile even for a `long`; with `L` it does | high | ✅ VERIFIED | S1 §3.10.1 (int literal larger than 2^31 is an error); exec: "integer number too large" |
| C028 | 192 | Underscores between digits allowed; value unchanged | low | ✅ VERIFIED | S1 §3.10.1 "separators between digits" |
| C029 | 193 | Leading `0` = octal, `010` is 8; `0x` hex, `0b` binary | high | ✅ VERIFIED | S1 §3.10.1 octal numeral definition; exec prints 8 |
| C030 | 194 | Floating literal is `double` unless `f`/`F` | low | ✅ VERIFIED | S1 §3.10.2 |
| C031 | 196 | `int` up to ≈2.1 billion; larger values need `long` | low | ✅ VERIFIED | S2 §4.2.1 |
| C032 | 196 | A character above U+FFFF takes two UTF-16 code units | med | ✅ VERIFIED | S1 §3.1 "supplementary characters are represented as pairs of 16-bit code units" |
| C033 | 200 | Reference values point to objects (class instance or array) or `null` | low | ✅ VERIFIED | S2 §4.3.1 |
| C034 | 202–235 | `References` program and output | high | ✅ VERIFIED | Exec B03: exact match |
| C035 | 237–246 | Diagram and sentence: change via one alias visible via other | med | ✅ VERIFIED | S2 §4.3.1 "the altered state can be observed through the reference in the other variable" |
| C036 | 250 | `==` on references: true only for same object or both null | med | ✅ VERIFIED | S5 §15.21.3 |
| C037 | 250 | `equals` defines equality based on value | low | ✅ VERIFIED | S2 §4.3.2 "based on value, not reference, comparison" |
| C038 | 251 | `final` reference: same object, object can change | med | ✅ VERIFIED | S2 §4.12.4 |
| C039 | 252 | Only reference variables can be `null`; primitive always holds a value of its type | med | ✅ VERIFIED | S2 §4.12.1 "always holds a primitive value of that exact primitive type"; §4.12.2 |
| C040 | 258–281 | `Limits` program and output | high | ✅ VERIFIED | Exec B06: exact match |
| C041 | 283 | Integer operators don't indicate overflow; result is low-order bits, sign wrong | high | ✅ VERIFIED | S2 §4.2.2; S5 §15.18.2 "the sign of the result is not the same" |
| C042 | 284 | `0.1` not exact as double or any finite binary fraction | med | ✅ VERIFIED | S14 BigDecimal(double) |
| C043 | 284 | Each operation rounds to nearest representable value | med | ✅ VERIFIED | S5 §15.17.1 "rounded to the nearest representable value"; S2 §4.2.4 |
| C044 | 286 | `double` is a poor fit for money | low | ✅ VERIFIED | Follows from C042; topic delegated to the BigDecimal lesson |
| C045 | 292–295 | Widening: chain, implicit in assignment, never throws | med | ✅ VERIFIED | S3 §5.1.2 "never results in a run-time exception"; §5.2 |
| C046 | 295 | Narrowing usually needs a cast; never throws; can lose information | med | ✅ VERIFIED | S3 §5.1.3; fix 8 |
| C047 | 297–308 | Diagram: widening edges; lossy ones dashed (int→float, long→float, long→double) | high | ✅ VERIFIED | S3 §5.1.2 list of 19 conversions and "may result in loss of precision" |
| C048 | 312–342 | `Conversions` program and output | high | ✅ VERIFIED | Exec B09: exact match |
| C049 | 346 | `float` 24 bits, `double` 53 bits of precision; nearest value, no warning | high | ✅ VERIFIED | S2 Table 4.2.3-A (N = 24, 53); S3 §5.1.2 "correctly rounded … round to nearest" |
| C050 | 347 | Integer narrowing keeps low-order bits; sign/magnitude can change | med | ✅ VERIFIED | S3 §5.1.3 |
| C051 | 348 | Float→int rounds toward zero; saturates; NaN → 0 | high | ✅ VERIFIED | S3 §5.1.3 two-step rules |
| C052 | 352 | Promotion rules (unbox first; double, float, long, else int) | high | ✅ VERIFIED | S3 §5.6 |
| C053 | 354–362 | `byte sum = a + b` error text on JDK 17 | med | ✅ VERIFIED | Exec: "incompatible types: possible lossy conversion from int to byte" |
| C054 | 364 | `byte theAnswer = 42;` compiles: constant narrowing in assignment | med | ✅ VERIFIED | S3 §5.2 (example `byte theAnswer = 42;`) |
| C055 | 366 | `E1 op= E2` ≡ `E1 = (T)((E1) op (E2))` | high | ✅ VERIFIED | S5 §15.26.2 |
| C056 | 368–390 | `Compound` program and output | high | ✅ VERIFIED | Exec B13: exact match |
| C057 | 394 | Type of arithmetic comes from operands, not target | med | ✅ VERIFIED | S2 §4.2.2 (32-bit unless a `long` operand) |
| C058 | 396–425 | `Exact` program and output on JDK 17 | high | ✅ VERIFIED | Exec B15: exact match |
| C059 | 427 | Multiplication groups left to right; `30L` makes every multiplication `long` | med | ✅ VERIFIED | S5 §15.17 "left-associative (they group left-to-right)"; S2 §4.2.2 |
| C060 | 427 | `Exact` methods (`addExact`, `subtractExact`, `multiplyExact`, `toIntExact`) throw `ArithmeticException` | med | ✅ VERIFIED | S13 class description ("methods whose names end with Exact throw an ArithmeticException"); method docs |
| C061 | 431 | `-Integer.MIN_VALUE` and `MIN_VALUE / -1` are `MIN_VALUE`, no exception | high | ✅ VERIFIED | S5 §15.15.4; §15.17.2; exec |
| C062 | 432 | Integer `/` and `%` by zero throw `ArithmeticException` (`/ by zero`) | med | ✅ VERIFIED | S5 §15.17.2, §15.17.3; exec message |
| C063 | 436 | IEEE 754 signed zeros, infinities, NaN from `0.0/0.0` | med | ✅ VERIFIED | S2 §4.2.3 |
| C064 | 436 | Floating-point division never throws; nonzero/0 → infinity | high | ✅ VERIFIED | S5 §15.17.2 (fix 2) |
| C065 | 438–465 | `FloatSpecials` program and output | high | ✅ VERIFIED | Exec B17: exact match |
| C066 | 467 | `==` false with NaN; `x != x` iff NaN; `Double.isNaN` | high | ✅ VERIFIED | S5 §15.21.1 |
| C067 | 468 | `0.0 == -0.0` true; `1.0/-0.0` is −∞ | med | ✅ VERIFIED | S2 §4.2.3 |
| C068 | 469 | `Double.equals`/`compareTo`: NaN equals NaN, 0.0 ≠ −0.0; enables NaN as HashMap key | high | ✅ VERIFIED | S12 Double "Floating-point Equality, Equivalence, and Comparison" |
| C069 | 470 | `Double.MIN_VALUE` smallest positive, 2^−1074; most negative finite is `-Double.MAX_VALUE` | high | ✅ VERIFIED | S12 MIN_VALUE "smallest positive nonzero value"; S2 §4.2.3 ordering/sign symmetry |
| C070 | 474 | Eight wrapper classes; boxing/unboxing inserted where needed, e.g. method argument | med | ✅ VERIFIED | S3 §5.1.7, §5.1.8, §5.3 (loose invocation allows boxing) |
| C071 | 474 | JDK 17 javac compiles boxing to `Integer.valueOf(int)`, unboxing to `intValue()` | med | ✅ VERIFIED | Exec: `javap -c Boxing` shows `Integer.valueOf:(I)` and `Integer.intValue:()I` |
| C072 | 476–509 | `Boxing` program and output on JDK 17 | high | ✅ VERIFIED | Exec B19: exact match |
| C073 | 513 | `Integer.valueOf` always caches −128..127, may cache others | high | ✅ VERIFIED | S11 Integer.valueOf |
| C074 | 513 | JLS: boxing a constant expression in −128..127 always gives `a == b` | high | ✅ VERIFIED | S3 §5.1.7 |
| C075 | 514 | Nothing guaranteed for 128; JLS disallows identity assumptions; here different objects | high | ✅ VERIFIED | S3 §5.1.7 "disallows any assumptions about the identity"; exec |
| C076 | 515 | `Integer == int` unboxes and compares numbers | med | ✅ VERIFIED | S5 §15.21.1 (binary numeric promotion may include unboxing) |
| C077 | 516 | Unboxing `null` throws NPE; helpful NPE messages on by default | med | ✅ VERIFIED | S3 §5.1.8; S16 java `-XX:+ShowCodeDetailsInExceptionMessages` "By default, this option is enabled"; exec on 17 |
| C078 | 518 | `Long.valueOf` same −128..127 guarantee | med | ✅ VERIFIED | S11 Long.valueOf "will always cache values in the range -128 to 127" |
| C079 | 518 | Wrappers value-based; constructors deprecated for removal | med | ✅ VERIFIED | S11 Integer class: "value-based class"; constructors "Deprecated, for removal" |
| C080 | 524 | `Math` docs: best practice is to choose type and algorithm to avoid overflow; `Exact` to detect | med | ✅ VERIFIED | S13 class description (attributed, fix 9) |
| C081 | 526–531 | Largest amounts in cents: int 21,474,836.47; long 92,233,720,368,547,758.07 | high | ✅ VERIFIED | S2 §4.2.1; exec `Long.MAX_VALUE/100` = 92233720368547758 |
| C082 | 533 | A sum can pass 21 million units; `int` sum overflows silently, usually negative | med | ✅ VERIFIED | S5 §15.18.2 |
| C083 | 535 | JSON software widely uses binary64; RFC: ±(2^53−1) integers interoperable | high | ✅ VERIFIED | S32 RFC 8259 §6 "generally available and widely used"; "[-(2**53)+1, (2**53)-1] are interoperable" (fix 1) |
| C084 | 535 | JS numbers binary64; every integer above MAX_SAFE_INTEGER shares its value with another | high | ✅ VERIFIED | S31 ECMA-262 §21.1.2.6 Note; §6.1.6.1 |
| C085 | 535 | `Double.parseDouble` rounds to nearest double | med | ✅ VERIFIED | S12 parseDouble "as performed by the valueOf method"; valueOf "rounded … by the usual round-to-nearest rule" |
| C086 | 537–553 | `JsonIds` program and output | high | ✅ VERIFIED | Exec B21: exact match; node 22 `JSON.parse` gives the same (blind solve) |
| C087 | 555 | The client then uses a different payment's ID; strings arrive unchanged | low | ✅ VERIFIED | Follows from C084; advisory on citation |
| C088 | 559 | Integer overflow and narrowing never throw | high | ✅ VERIFIED | S2 §4.2.2; S3 §5.1.3 "never results in a run-time exception" |
| C089 | 562 | `int total; total += longAmount;` compiles and truncates | high | ✅ VERIFIED | S5 §15.26.2; exec (Compound, Lossy.java) |
| C090 | 562 | JDK 21 javac `-Xlint:lossy-conversions` "possible lossy conversions in compound assignment" | high | ✅ VERIFIED | S17 javac 21 `-Xlint` keys |
| C091 | 562 | JDK 17 javac rejects the key with `error: invalid flag` | high | ✅ VERIFIED | Exec on 17.0.11: "error: invalid flag: -Xlint:lossy-conversions" |
| C092 | 563 | `Math.abs(Integer.MIN_VALUE)` returns `MIN_VALUE`, negative | high | ✅ VERIFIED | S13 Math.abs(int) |
| C093 | 565–590 | `Shards` program and output | high | ✅ VERIFIED | Exec B23: exact match |
| C094 | 592 | `String.hashCode` specified as an `int` formula → same on every JVM | med | ✅ VERIFIED | S15 String.hashCode "computed as s[0]*31^(n-1) + … using int arithmetic" |
| C095 | 592 | Remainder of negative dividend negative or zero; −8 → `ArrayIndexOutOfBoundsException` | high | ✅ VERIFIED | S5 §15.17.3; exec message "Index -8 out of bounds for length 10" (fix 6) |
| C096 | 592 | Only `MIN_VALUE` hash affected; 1 in 2^32 | med | ✅ VERIFIED | S13 Math.abs (other negatives negate to positive) |
| C097 | 592 | `floorMod` has the sign of the divisor → non-negative for positive shard count | high | ✅ VERIFIED | S13 floorMod "has the same sign as the divisor y or is zero" |
| C098 | 596–597 | Use `Exact` methods where overflow must be detected; `toIntExact` instead of cast | med | ✅ VERIFIED | S13 class description; toIntExact "throwing an exception if the value overflows an int" (fix 9) |
| C099 | 598 | On JDK 21 add `-Xlint:lossy-conversions` | low | ✅ VERIFIED | S17 |
| C100 | 602 | Traditional layout (default through JDK 26): header 96–128 bits depending on config | high | ✅ VERIFIED | S22 JEP 450 "between 96 bits (12 bytes) and 128 bits (16 bytes), depending on how the JVM is configured"; S24 JEP 534 (default in 27) (fix 7) |
| C101 | 602 | `long` is 64 bits; `Long` = at least header + value + reference | med | ✅ VERIFIED | S2 §4.2; S2 §4.12.2 (reference variables) |
| C102 | 604–634 | `BoxingCost` program and output (3 runs) | high | ✅ VERIFIED | Exec B25: identical output in 3 runs |
| C103 | 629 | API returns an approximation | med | ✅ VERIFIED | S18 getCurrentThreadAllocatedBytes "Returns an approximation" |
| C104 | 636 | `boxed += i` unboxes, adds, boxes new `Long`; ≈24 bytes/iteration, ≈24 million bytes | med | ✅ VERIFIED | S5 §15.26.2; S3 §5.1.7; 23445·1024/10^6 ≈ 24.0 |
| C105 | 636 | `List<Long>`/`Map<Long,Long>` hold references; `long[]` components hold values | med | ✅ VERIFIED | S2 §4.12.2, §4.12.1; S7 ch. 10 (components are variables) |
| C106 | 636 | Primitives save memory and allocations in hot paths and large structures | low | ✅ VERIFIED | Derived from C100–C105 |
| C107 | 638 | Compact headers: 64 bits on x64/AArch64; experimental JDK 24 with the two flags | high | ✅ VERIFIED | S22 JEP 450 Goals and Description |
| C108 | 638 | JDK 25 product feature; `-XX:+UseCompactObjectHeaders` alone | high | ✅ VERIFIED | S23 JEP 519 Release 25; "-XX:+UnlockExperimentalVMOptions, will no longer be needed" |
| C109 | 638 | JDK 27 makes them the default (JEP 534) | high | ✅ VERIFIED | S24 JEP 534 Status Closed/Delivered, Release 27, Summary |
| C110 | 642 | Only −128..127 guaranteed → `==` can pass tests, fail in production, differ between JVMs | med | ✅ VERIFIED | S11; S3 §5.1.7; exec with and without AutoBoxCacheMax |
| C111 | 642 | OpenJDK: `-XX:AutoBoxCacheMax=<size>` raises the `Integer` cache upper bound | high | ✅ VERIFIED | S19 Integer.java "may be controlled by the -XX:AutoBoxCacheMax=<size> option"; `h = Math.max(…, 127)` (raise only) |
| C112 | 644–649 | With `-XX:AutoBoxCacheMax=1000`, line 2 of `Boxing` prints `true` | high | ✅ VERIFIED | Exec on 17.0.11 |
| C113 | 649 | A bigger cache only moves the bound; `Objects.equals` handles `null` | med | ✅ VERIFIED | S19 (bounded cache); S20 Objects.equals "if both arguments are null, true is returned" |
| C114 | 653 | Non-volatile long/double write = two 32-bit writes; volatile long/double and references atomic | high | ✅ VERIFIED | S8 §17.7 |
| C115 | 653 | JLS encourages volatile or correct synchronization | med | ✅ VERIFIED | S8 §17.7 "Programmers are encouraged to declare shared 64-bit values as volatile or synchronize" (fix 4) |
| C116 | 657 | Java 17: FP consistently strict; old default mode (Java SE 1.2, x87) gone; `strictfp` not needed | high | ✅ VERIFIED | S25 JEP 306 Summary, Motivation, Release 17 (fix 5) |
| C117 | 657 | JDK 17 javac `[strictfp]` warning text | med | ✅ VERIFIED | Exec on 17.0.11 (printed by default) |
| C118 | 657 | Rounding errors come from IEEE 754 arithmetic itself | med | ✅ VERIFIED | S2 §4.2.4 "carried out in accordance with the rules of the IEEE 754 Standard" |
| C119 | 661 | `long total = a * b` with `int`s overflows before widening | high | ✅ VERIFIED | S2 §4.2.2; exec B15 |
| C120 | 662 | Integer operators don't indicate overflow; only `Exact` methods throw | high | ✅ VERIFIED | S2 §4.2.2; S13 |
| C121 | 663 | Lossy widenings listed | high | ✅ VERIFIED | S3 §5.1.2 |
| C122 | 664 | `b += x` contains a cast; compiles where `b = b + x` doesn't | high | ✅ VERIFIED | S5 §15.26.2; exec |
| C123 | 665 | `(int) 19.99` rounds toward zero | med | ✅ VERIFIED | S3 §5.1.3; exec |
| C124 | 666 | `Double.MIN_VALUE` smallest positive | high | ✅ VERIFIED | S12 |
| C125 | 667 | `x == Double.NaN` always false | high | ✅ VERIFIED | S5 §15.21.1 |
| C126 | 668 | `==` on wrappers compares identities; only −128..127 guaranteed cached; equal values usually different objects outside | high | ✅ VERIFIED | S5 §15.21.3; S11; exec |
| C127 | 669 | `Integer` can be `null`; unboxing `null` throws NPE | med | ✅ VERIFIED | S3 §5.1.8 |
| C128 | 670 | `final` fixes the reference, not the object | med | ✅ VERIFIED | S2 §4.12.4 |
| C129 | 671 | `Math.abs(Integer.MIN_VALUE)` is negative | high | ✅ VERIFIED | S13 |
| C130 | 672 | `var` type inferred once at compile time | med | ✅ VERIFIED | S21; S4 §14.4.1 |
| C131 | 254, 286, 533, 636, 653 | Neighbour links (memory-areas, bigdecimal-and-money, immutability, java-memory-model, strings) resolve to existing roadmap folders | low | ✅ VERIFIED | Files exist under db/Dev/Java |
| C132 | front matter | `applies_to` "Java SE 17+ … later changes up to JDK 27 are noted"; prerequisite `java.basics.how-java-runs` exists | low | ✅ VERIFIED | grep `id: java.basics.how-java-runs` |
| C133 | 676–696 | Interview questions | low | ✅ VERIFIED | No factual claims; each maps to a section of the lesson |
| C134 | 698–716 | Check-yourself items match the frontmatter outcomes | low | ✅ VERIFIED | Compared one to one |
| C135 | 718–724 | Further-reading blurbs (JLS ch. 4/5, Math, Double, RFC 8259 §6) describe their pages | low | ✅ VERIFIED | S2, S3, S13, S12, S32 |
| C136 | 187 | Section references (JLS §4.2, §4.2.1, §4.12.5) are the right sections | low | ✅ VERIFIED | S2 |
| C137 | 284 | "or as any binary fraction of finite length" | med | ✅ VERIFIED | S14 BigDecimal(double) |
| C138 | 346 | 16,777,217 = 2^24 + 1 becomes 1.6777216E7; 2^53 + 1 becomes 9.007199254740992E15 | high | ✅ VERIFIED | Exec B09; S2 Table 4.2.3-A |
| C139 | 474 | `javap -c` shows the calls "for the program below" | low | ✅ VERIFIED | Exec |
| C140 | 562 | "JDK 21's javac can warn" uses "can": warning requires the key | low | ✅ VERIFIED | S17 |
| C141 | 602 | 12–16 bytes, i.e. 96–128 bits | low | ✅ VERIFIED | S22 |
| C142 | 636 | "all of it short-lived garbage": each intermediate `Long` is unreachable after the next iteration | low | ✅ VERIFIED | Program logic; S3 §5.1.7 (new object per boxing outside cache) |

## Code: README.md

| Block | Lines | Runtime | Command | Result |
|-------|-------|---------|---------|--------|
| B01–B02 | 136–163 | Temurin 17.0.11+9 | `javac Declare.java && java Declare` | ✅ exact match |
| B03–B04 | 202–235 | Temurin 17.0.11+9 | `java References` | ✅ exact match |
| B05 | 239–246 | Mermaid (web/node_modules, headless browser) | `check_mermaid.py` | ✅ renders |
| B06–B07 | 258–281 | Temurin 17.0.11+9 | `java Limits` | ✅ exact match |
| B08 | 299–308 | Mermaid | `check_mermaid.py` | ✅ renders |
| B09–B10 | 312–342 | Temurin 17.0.11+9 | `java Conversions` | ✅ exact match |
| B11–B12 | 354–362 | Temurin 17.0.11+9 | snippet compiled inside a class | ✅ error text matches |
| B13–B14 | 368–390 | Temurin 17.0.11+9 | `java Compound` | ✅ exact match |
| B15–B16 | 396–425 | Temurin 17.0.11+9 | `java Exact` | ✅ exact match |
| B17–B18 | 438–465 | Temurin 17.0.11+9 | `java FloatSpecials` | ✅ exact match |
| B19–B20 | 476–509 | Temurin 17.0.11+9 | `java Boxing`; `javap -c Boxing` | ✅ exact match; `valueOf`/`intValue` calls present |
| B21–B22 | 537–553 | Temurin 17.0.11+9 | `java JsonIds` | ✅ exact match |
| B23–B24 | 565–590 | Temurin 17.0.11+9 | `java Shards` | ✅ exact match |
| B25–B26 | 604–634 | Temurin 17.0.11+9 | `java BoxingCost` (3 runs) | ✅ identical in 3 runs |
| B27 | 644–647 | Temurin 17.0.11+9 | `java -XX:AutoBoxCacheMax=1000 Boxing` | ✅ line 2 prints `true` |
| (prose) | 168, 191, 562, 657 | Temurin 17.0.11+9 | uninitialized local; `3_000_000_000`; `-Xlint:lossy-conversions`; `strictfp` | ✅ messages as quoted |

## Questions: questions.md

Blind solve: a subagent received only stems and options (keys, explanations and metadata stripped) and answered every item with tier-1 sources and JDK 17.0.11 runs, before the keys were compared. `check_questions.mjs`: 0 errors, 0 warnings (it ran both `output` items). Every option of `literals-compile` and `locals-compile` was compiled separately on JDK 17; `micros-per-hour`, `wrapper-identity`, `max-plus-two` and the `shard-index` message were executed.

| Q | Blind solve | Key | Distractors | Explanations | Verdict | Note |
|---|-------------|-----|-------------|--------------|---------|------|
| type-for-amount | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | S2 §4.2.1, Table 4.2.3-A |
| wallet-aliasing | output | ✅ | n/a | ✅ | ✅ | executed |
| max-plus-two | -2147483647 | ✅ | n/a | ✅ | ✅ | executed; snippet marker added (fix 12) |
| literals-compile | b, d, e | b, d, e ✅ | a ✅ c ✅ | ✅ | ✅ | each option compiled |
| locals-compile | c | c ✅ | a ✅ b ✅ d ✅ | ✅ | ✅ | each option compiled |
| explain-primitive-reference | open | checklist ✅ | n/a | ✅ | ✅ | blind idea units cover i1–i5 |
| cast-results | output | ✅ | n/a | ✅ | ✅ | executed; `Float.toString` on 21 reasoned (residual risk) |
| micros-per-hour | a, c | a, c ✅ | b ✅ d ✅ | ✅ | ✅ | executed all four |
| wrapper-identity | a, c, d | a, c, d ✅ | b ✅ | ✅ | ✅ | "guaranteed" rules out (b); AutoBoxCacheMax executed |
| limit-npe | a (flag: null value) | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | option a now "(or maps it to `null`)" (fix 11) |
| float-specials | b, c | b, c ✅ | a ✅ d ✅ e ✅ | ✅ | ✅ | executed |
| explain-int-integer | open | checklist ✅ | n/a | ✅ | ✅ | |
| negative-settlement | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | note d re-cited (fix 12); advisory: length cue |
| json-payment-id | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | node 22 confirms; note a reworded (fix 12) |
| shard-index | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | message executed; stem reworded (fix 12) |
| boxing-memory | a, b (flag: compact headers) | a, b ✅ | c ✅ d ✅ | ✅ | ✅ | stem scoped to JDK 21 default layout (fix 10); Long cache fixed at −128..127 (S19 `Long.java`) |
| explain-numeric-safety | open | checklist ✅ | n/a | ✅ | ✅ | |

## Translations

### ru: README.ru.md

- Translated from: the uncommitted canonical file (`source_commit: null`; the repository has no commits). Compared against the current README.md.
- Structure: extractor counts identical (311 units: 30 headings, 72 paragraphs, 102 list items, 10 table rows, 4 quote units); 64 footnotes, same references with the same multiplicity; all 25 non-Mermaid code blocks byte-identical (comments not translated). Mermaid: diagram 1 edge labels translated ("refers to" → "ссылается на"), diagram 2 identical; both render.
- Sentence-by-sentence back-translation: every sentence FAITHFUL after the fixes below. Checked quantifiers ("usually", "only", "never", "can"), version scopes (Java 10, 17, 21, 24, 25, 27; "through JDK 26" → "до JDK 26 включительно"), numbers (Russian thousands separators and decimal commas in prose; code and output unchanged).

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| 1 | README.ru.md, Boxing, last bullet | ✏️ DRIFT (fixed) | "The detailed message comes from helpful NullPointerException messages" | first draft: "Подробное сообщение — это helpful … messages" ("the message is the messages") | now "Подробное сообщение дают helpful NullPointerException messages (подробные сообщения NPE)" |
| 2 | README.ru.md, Strict FP heading | ✏️ DRIFT (fixed with canonical) | heading changed in canonical fix 5 | old heading "плавающая точка одинакова везде" | now "Строгая плавающая точка начиная с Java 17" |

### ru: questions.ru.md

- Same 17 ids in the same order, same option letters and ✅/❌ marks, same checklist ids (i1–i6), no `yaml` blocks, all 11 non-YAML code blocks byte-identical, same footnotes with the same multiplicity. Text answers: the only `numeric` key (-2147483647) and the `output` keys are language-independent.
- Distractors stay exactly as wrong: checked each ❌ option's back-translation, especially `micros-per-hour` (c) and (d), `wrapper-identity` ("гарантированно … в любой реализации Java SE"), `boxing-memory` scope ("JDK 21 … с раскладкой заголовков объектов по умолчанию").
- Verdict: all items FAITHFUL.

## Sources consulted

All accessed 2026-10-25. Tier 1 unless noted.

1. S1 [JLS SE 21 ch. 3: §3.1, §3.10.1, §3.10.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html)
2. S2 [JLS SE 21 ch. 4: intro, §4.1, §4.2–§4.2.5, §4.3.1, §4.3.2, §4.12–§4.12.5](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html)
3. S3 [JLS SE 21 ch. 5: §5.1.2, §5.1.3, §5.1.7, §5.1.8, §5.2, §5.3, §5.6](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html)
4. S4 [JLS SE 21 §14.4, §14.4.1](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.4)
5. S5 [JLS SE 21 ch. 15: §15.15.4, §15.17–§15.17.3, §15.18.2, §15.21.1, §15.21.3, §15.26.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html)
6. S6 [JLS SE 21 ch. 16](https://docs.oracle.com/javase/specs/jls/se21/html/jls-16.html)
7. S7 [JLS SE 21 ch. 10 (intro)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html)
8. S8 [JLS SE 21 §17.7](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.7)
11. S11 [Integer](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html) and [Long](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Long.html) (SE 21 API)
12. S12 [Double](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html) and [Float](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Float.html) (SE 21 API)
13. S13 [Math (SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html)
14. S14 [BigDecimal (SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html)
15. S15 [String.hashCode (SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#hashCode())
16. S16 [java tool (JDK 21)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html)
17. S17 [javac tool (JDK 21)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html)
18. S18 [com.sun.management.ThreadMXBean (SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html)
19. S19 [jdk17u `Integer.java`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/Integer.java) and [`Long.java`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/Long.java)
20. S20 [Objects.equals (SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html)
21. S21 [JEP 286](https://openjdk.org/jeps/286)
22. S22 [JEP 450](https://openjdk.org/jeps/450)
23. S23 [JEP 519](https://openjdk.org/jeps/519)
24. S24 [JEP 534](https://openjdk.org/jeps/534)
25. S25 [JEP 306](https://openjdk.org/jeps/306)
26. S26 [JEP 358](https://openjdk.org/jeps/358) (background for helpful NPE messages)
27. S31 [ECMAScript 2025 §21.1.2.6 and §6.1.6.1](https://tc39.es/ecma262/2025/#sec-number.max_safe_integer)
28. S32 [RFC 8259 §6](https://www.rfc-editor.org/rfc/rfc8259#section-6)
