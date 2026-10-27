---
id: java.basics.operators-and-control-flow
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
  claims: 132
  verified: 132
  blocking: 0
  advisories: 7
  code_blocks: 33
  questions: 18
---

# Verification ledger: Operators and control flow

## Summary

- Result: **PASS** (Fix mode: the 7 blocking findings of the first pass were fixed and the changed text re-verified in this run).
- Checked: 132 claim rows (README.md 110, questions.md explanations 22 beyond the lesson's claims); 18 questions (key, every option, every explanation); 33 executed code blocks (19 Java programs in README.md, the `javap -c` listing, 4 compiler error texts, 5 output questions run by `check_questions.mjs`, and the 4 stem logs of the senior and middle diagnosis questions reproduced); 2 translations (ru).
- Blocking findings: 0 (7 found and fixed, see below). Advisories: 7.
- No wrong answer key: an independent blind solve (subagent given only stems and options) matched all 18 keys; it flagged one ambiguity (`explain-switch-forms`), fixed below.
- Runtime: Temurin 17.0.11 (`openjdk version "17.0.11" 2024-04-16`), `javac` + `java` from a scratch directory, default `javac` options.
- Not checked / residual risk:
  - `MatchException` on Java 21+ (README.md TL;DR, senior layer; questions `enum-new-constant`, `default-in-enum-switch`) rests on JLS 21 §15.28.2, JEP 441 and the `MatchException` API; only JDK 17 is installed, so it was not executed.
  - The JDK 17 `javac` translation of `String` and enum switches (hidden local copy, `hashCode()` + `equals`, `ordinal()`), shown and scoped as "JDK 17's `javac`", is backed by `javap -c` output only; no specification states it, because it is an implementation choice.
  - Java 25 primitive selectors (JEP 507, preview) were not executed.

## Blocking findings

None.

## Fixed in this run

| # | Location (before fix) | First-pass verdict | Claim (as written) | What is actually true | Evidence | Fix applied |
|---|----------|---------|--------------------|-----------------------|----------|---------------|
| 1 | README.md:385; questions.md `switch-expression-rules` (b), `explain-switch-forms` model, `default-in-enum-switch` model | ✏️ IMPRECISE | "over an enum, the cases must cover every constant (a `default` is allowed but not required)" | A switch expression is exhaustive with a `default` label **or** with cases for every enum constant. JDK 17 compiles `case A -> 1; default -> 0;` over a 3-constant enum (executed). JLS 17 §15.28.1 literally lists only the "every constant" rule for enums; JLS 21 §14.11.1.1 states both. | [S2 §14.11.1.1](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.11.1.1); [S4 §15.28.1](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.28.1); execution | "it needs a `default` label, or, over an enum, a case for every constant, in which case a `default` is allowed but not required"; questions reworded and footnoted to §14.11.1.1 |
| 2 | questions.md `explain-switch-forms` | ✏️ IMPRECISE (blind solve) | Model answer treated arrow labels and switch expressions as one choice | Label form (`:` / `->`) and statement / expression are independent: arrow statements and colon-label switch expressions with `yield` both exist. | [S9 JEP 361](https://openjdk.org/jeps/361): "A switch expression can, like a switch statement, also use a traditional switch block with case L: labels" | Added: "The two choices are independent, though: arrow labels also work in switch statements, and a switch expression can use `case X:` labels with `yield`." |
| 3 | README.md:970 | ❌ WRONG | "Integer operators throw only for division or remainder by zero, and `NullPointerException` when unboxing `null`." | JLS §4.2.2 also lists `OutOfMemoryError` for `++`/`--` when boxing is required. | [S5 §4.2.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.2) | "the JLS lists the exceptions an integer operator can throw, such as `ArithmeticException` for division or remainder by zero, and overflow is not among them" |
| 4 | README.md:836 | ✏️ IMPRECISE | "values near ±2,147,483,647, the limits of `int`" | The limits are -2,147,483,648 and 2,147,483,647. | [S5 §4.2.1](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.1) | "values near the limits of `int`, -2,147,483,648 and 2,147,483,647" |
| 5 | README.md:112 | ✏️ IMPRECISE | "A switch statement that is not an enhanced switch just does nothing." | It does nothing only when no label matches (here: the new constant). | [S2 §14.11.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.11.2); [S3 §14.11.3](https://docs.oracle.com/javase/specs/jls/se17/html/jls-14.html#jls-14.11.3) | "…just does nothing for the new constant." |
| 6 | README.md:343 | ✏️ IMPRECISE | "Java 14 added `case X ->` labels: … and one label can list several constants" | Several constants per label (JEP 361) apply to both label forms; the sentence implied arrow labels only. | [S9](https://openjdk.org/jeps/361): "We also propose to allow multiple constants per case"; [S3 §14.11.1](https://docs.oracle.com/javase/specs/jls/se17/html/jls-14.html#jls-14.11.1) grammar `case CaseConstant {, CaseConstant}` | "…and there is no fall-through. Since Java 14, one label can also list several constants." |
| 7 | README.md:745 | ✏️ IMPRECISE | "Switches are compiled to two JVM instructions." | JVMS: compilation of switches *uses* `tableswitch` and `lookupswitch`; a `String` switch uses two `lookupswitch` instructions. | [S8 §3.10](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-3.html#jvms-3.10); `javap -c` | "Switches are compiled using two JVM instructions." |

Also fixed before the formal pass, during self-check (wording only): opinion sentences removed ("Use them whenever a reader might hesitate", "Interviewers ask these expressions…", "usually for counting", "which a merchant's daily volume can reach"); "(two strings can share a hash code)" removed for lack of a cited source; the enum-switch bytecode sentence scoped to JDK 17; "boxes the result again afterwards" reworded and cited to JLS §5.2; `questions.md` `default-in-enum-switch` i3 "its only gain" softened to "what it gains".

## Advisories

- `README.md:385`, questions `switch-expression-rules`: JLS 17 §15.28.1 (enum rule) reads as if `default` alone were not enough for an enum switch expression, while `javac` 17 accepts it and JLS 21 §14.11.1.1 states the rule clearly. The text cites both and was confirmed by execution.
- `README.md:251–264`: the precedence table follows dev.java (Oracle), which calls `&&`/`||` "logical AND/OR"; the lesson uses the JLS names "conditional AND/OR" (§15.23, §15.24). The JLS defines precedence through its grammar (§15.2), which matches the table.
- `README.md:207–229`: the `<local1>` placeholder depends on compiling without `-g` (the `javac` default). Build tools that pass `-g` print `note` instead; the lesson explains this in the senior layer.
- `README.md:345`: Java 25 primitive selectors are a preview feature (JEP 507); a fourth preview (JEP 530) is listed as related. Re-check when it becomes final.
- `questions.md` `negative-daily-total`: the keyed option (a) is the longest option (length cue).
- `questions.md` `enum-new-constant`, `default-in-enum-switch`: correct because the stem says JDK 17; a Java 21 variant must say `MatchException` (the explanations already do).
- `questions.md` `switch-null-selector`: option (a) relies on `javac` 17's implementation, which the lesson shows with `javap`; the language-level fact (a `null` selector throws) is cited to JLS 17 §14.11.3.

## Claims: README.md

Source keys (S1–S24) are listed under "Sources consulted". All accessed 2026-10-25 or 2026-10-26. "Exec" = executed on Temurin 17.0.11, output identical to the text.

| ID | Line | Claim | Risk | Verdict | Evidence |
|----|------|-------|------|---------|----------|
| C001 | 103 | Why-it-matters framing (interview topics, incident examples) | low | ✅ VERIFIED | Each example is demonstrated later (C087–C104) |
| C002 | 107 | Integer `/` rounds toward zero; `%` has the sign of the dividend | high | ✅ VERIFIED | S1 §15.17.2 "Integer division rounds toward 0"; §15.17.3 "can be negative only if the dividend is negative" |
| C003 | 107 | Integer division by zero throws `ArithmeticException`; FP gives infinity or NaN | high | ✅ VERIFIED | S1 §15.17.2 (both rules) |
| C004 | 108 | Operands evaluated left to right; precedence and parentheses group | med | ✅ VERIFIED | S1 §15.7, §15.7.3 |
| C005 | 108 | `&&`, `\|\|`, `? :` evaluate only needed operands | med | ✅ VERIFIED | S1 §15.23, §15.24, §15.25 ("operand expression not chosen is not evaluated") |
| C006 | 109 | `int`/`long` overflow wraps without error | high | ✅ VERIFIED | S5 §4.2.2 "do not indicate overflow or underflow in any way"; S1 §15.18.2 |
| C007 | 109 | `Math` `…Exact` methods throw `ArithmeticException` | med | ✅ VERIFIED | S13 class description |
| C008 | 110 | `x op= y` casts back to the type of `x` | high | ✅ VERIFIED | S1 §15.26.2 |
| C009 | 111 | Arrow labels never fall through | high | ✅ VERIFIED | S9 "with no fall through"; S3 §14.11.3 example |
| C010 | 111 | Switch expression (Java 14+) produces a value and must be exhaustive | high | ✅ VERIFIED | S9 Release 14; S2 §14.11.1.1; S1 §15.28.1 |
| C011 | 112 | Enum switch expression without `default` throws ICCE (17) / MatchException (21+) after a new constant | high | ✅ VERIFIED | S4 §15.28.2; S1 §15.28.2; S10; exec (17) |
| C012 | 112 | Non-enhanced switch statement does nothing for the new constant | high | ✅ VERIFIED | S2 §14.11.2 note; exec — after fix 5 |
| C013 | 118 | Arithmetic operators `+ - * / %` | low | ✅ VERIFIED | S1 §15.17, §15.18 |
| C014 | 118 | Two integer operands → integer arithmetic; `int`, or `long` if either is `long` | med | ✅ VERIFIED | S1 §15.17-320; S6 §5.6 |
| C015 | 118 | Integer division drops the fraction (toward zero) | high | ✅ VERIFIED | S1 §15.17.2 |
| C016 | 118 | `double`/`float` operand → the other converted, FP arithmetic | med | ✅ VERIFIED | S6 §5.6; S1 §15.17-330 |
| C017 | 120–135 | `Arithmetic.java` output | med | ✅ VERIFIED | Exec |
| C018 | 145 | Explanation of 262, 2, 262.5, 6, -3, -1; `%` sign of dividend | med | ✅ VERIFIED | Exec; S1 §15.17.3 |
| C019 | 147 | Integer `/` or `%` by zero throws; FP never throws; nonzero/0 → infinity; 0/0 → NaN | high | ✅ VERIFIED | S1 §15.17.2-210, -300-F, -300-G, -400; §15.17.3-230 |
| C020 | 150–167 | `DivideByZero.java` output incl. exception text | med | ✅ VERIFIED | Exec |
| C021 | 169 | Examples keep amounts in cents; money topic link | low | ✅ VERIFIED | Relative link resolves (`../../03-core-apis/bigdecimal-and-money/README.md` exists) |
| C022 | 173 | Postfix gives value before, prefix after; both add 1 | med | ✅ VERIFIED | S1 §15.14.2-200, §15.15.1-200 |
| C023 | 173 | `--` works the same for subtraction | low | ✅ VERIFIED | S1 §15.14.3 |
| C024 | 175–197 | `Increments.java` output | low | ✅ VERIFIED | Exec |
| C025 | 199 | Compound assignment combines operation and assignment; differs from simple form (cast) | med | ✅ VERIFIED | S1 §15.26.2 |
| C026 | 203 | Relational and equality operators produce `boolean` | low | ✅ VERIFIED | S1 §15.21-210; §15.20 |
| C027 | 203 | `==` on numbers compares values, on objects references; strings via `equals` | med | ✅ VERIFIED | S1 §15.21.1, §15.21.3-200, -400 |
| C028 | 205 | `&&` evaluates right only if left true; `\|\|` only if left false (short-circuit) | med | ✅ VERIFIED | S1 §15.23-410, §15.24 |
| C029 | 205 | `&`/`\|` on booleans same result, always evaluate both | med | ✅ VERIFIED | S1 §15.23-430 "differs only in that the right-hand operand expression is evaluated conditionally"; §15.24; §15.22.2 |
| C030 | 207–229 | `ShortCircuit.java` output incl. NPE message with `<local1>` | med | ✅ VERIFIED | Exec (default `javac`); with `javac -g` the message says `"note"` (exec) |
| C031 | 231 | `<local1>` stands for `note` | low | ✅ VERIFIED | Exec with `-g` |
| C032 | 233 | `if`/`while`/`do` condition must be `boolean` or `Boolean` | med | ✅ VERIFIED | S2 §14.9-200, §14.12-200, §14.13-200 |
| C033 | 235–242 | `if (count = 0)` compile error text | med | ✅ VERIFIED | Exec (`IfAssign.java`, line 4) |
| C034 | 247–264 | Precedence table, highest to lowest | high | ✅ VERIFIED | S11 Operator Precedence table (same rows); S1 §15.2 "Precedence among operators is managed by a hierarchy of grammar productions" and the grammar of §15.14–15.26 |
| C035 | 266 | Binary operators group left to right; assignment right to left | med | ✅ VERIFIED | S11: "All binary operators except for the assignment operators are evaluated from left to right; assignment operators are evaluated right to left" |
| C036 | 266 | `? :` groups right to left | med | ✅ VERIFIED | S1 §15.25-120 |
| C037 | 268–293 | `Precedence.java` output | med | ✅ VERIFIED | Exec |
| C038 | 295 | `+` with a String is concatenation, left-associative; `"Total: " + 2 + 3` → `"Total: 23"` | med | ✅ VERIFIED | S1 §15.18-200; §15.18.1 example ("fiddlers " + 1 + 2) |
| C039 | 295 | Evaluation order in the boolean example; evaluation follows parentheses and precedence | low | ✅ VERIFIED | S1 §15.7.3; table |
| C040 | 299 | `if` runs one statement or the other, never both | low | ✅ VERIFIED | S2 §14.9-100 "executing one or the other but not both" |
| C041 | 299 | `? :` evaluates the condition and then only one operand | med | ✅ VERIFIED | S1 §15.25-510, -540 |
| C042 | 301–327 | `IfElse.java` output | low | ✅ VERIFIED | Exec |
| C043 | 331 | Java 17 selector types: char, byte, short, int, wrappers, String, enum | high | ✅ VERIFIED | S3 §14.11-200; S4 §15.28-200 |
| C044 | 331 | Java 21 also accepts any reference type (pattern matching) | high | ✅ VERIFIED | S2 §14.11-200 "char, byte, short, int, or a reference type"; §14.11.2 note |
| C045 | 331 | `long`/`float`/`double`/`boolean` selectors don't compile in 17 or 21 | high | ✅ VERIFIED | S3 §14.11-200; S2 §14.11-200 |
| C046 | 331 | Java 25 allows them only as preview | high | ✅ VERIFIED | S12 JEP 507: Release 25, "This is a preview language feature" |
| C047 | 333 | `case X:` labels: run all statements after the match until `break` (fall-through) | high | ✅ VERIFIED | S3 §14.11.3-200-B-D; Example 14.11.3-1 |
| C048 | 333 | Java 14 arrow labels: only right side runs, no fall-through | high | ✅ VERIFIED | S9 Summary and "case L ->" section |
| C049 | 333 | Since Java 14 one label can list several constants | med | ✅ VERIFIED | S9 — after fix 6 |
| C050 | 335–372 | `OldSwitch.java` output | low | ✅ VERIFIED | Exec |
| C051 | 374 | Switch expression produces a value; right of arrow: expression, block or `throw`; block uses `yield` | med | ✅ VERIFIED | S9 ("restricted to be an expression, a block, or … a throw statement"); S2 §14.21 |
| C052 | 374 | Must handle every value: `default`, or all enum constants (then `default` optional) | high | ✅ VERIFIED | S2 §14.11.1.1; S4 §15.28.1; exec — after fix 1 |
| C053 | 375–404 | `Fees.java` output | low | ✅ VERIFIED | Exec |
| C054 | 408–412 | Four loops: while (check first, may run zero times), do (body first, at least once), basic for (init, then condition/body/update), enhanced for (arrays, `Iterable`) | med | ✅ VERIFIED | S2 §14.12-300, §14.13-300, §14.14.1-100, §14.14.2 |
| C055 | 414–428 | Diagram: while checks before body, do-while after | low | ✅ VERIFIED | S2 §14.12, §14.13; renders (`check_mermaid.py`) |
| C056 | 431 | Unlabeled `break` exits innermost switch/while/do/for; `continue` ends current iteration of innermost loop | high | ✅ VERIFIED | S2 §14.15-200, §14.16-200 |
| C057 | 433–482 | `Loops.java` output | low | ✅ VERIFIED | Exec |
| C058 | 488 | Operands appear evaluated left to right; left fully before right; operands (except `&&`, `\|\|`, `? :`) before operation | high | ✅ VERIFIED | S1 §15.7-100, §15.7.1-100, §15.7.2-100 |
| C059 | 488 | Compound assignment saves the variable's value when evaluating the left operand | med | ✅ VERIFIED | S1 §15.7.1-110 |
| C060 | 490–516 | `EvalOrder.java` output (1; 4 3; 12) | med | ✅ VERIFIED | Exec |
| C061 | 518–520 | Step-by-step explanations; `a += (a = 3)` is a JLS example | med | ✅ VERIFIED | S1 §15.14.2, §15.15.1; Example 15.7.1-2 |
| C062 | 522 | JLS recommends not relying crucially on order; one side effect per expression is clearer | low | ✅ VERIFIED | S1 §15.7-100 (attributed to the JLS) |
| C063 | 526 | Numeric promotion: unbox; double > float > long > int | high | ✅ VERIFIED | S6 §5.6-500-A, -B-A…-B-D.1 |
| C064 | 526 | `byte`/`short`/`char` arithmetic done in `int`; result has the promoted type | med | ✅ VERIFIED | S6 §5.6-500-B-D.1; S1 §15.17-310 |
| C065 | 528–561 | `Promotion.java` output | med | ✅ VERIFIED | Exec |
| C066 | 563 | `int * int` overflows before widening to `long`; casting one operand fixes it | high | ✅ VERIFIED | S5 §4.2.2-210 and Example 4.2.2-1; exec |
| C067 | 564 | `E1 op= E2` ≡ `E1 = (T)((E1) op (E2))`; `cents *= 1.5` → 15; `s += 30_000` → -5536 | high | ✅ VERIFIED | S1 §15.26.2-100; exec |
| C068 | 566–575 | `count = count + 1` (short) compile error text | med | ✅ VERIFIED | Exec (`ShortAdd.java`, line 5) |
| C069 | 577 | `c + 1` is `int` 66; cast to `char` gives `'B'` | low | ✅ VERIFIED | S6 §5.6; exec |
| C070 | 578 | Numeric `? :` has the promoted type; `true ? 1 : 2.0` is 1.0 | med | ✅ VERIFIED | S1 §15.25.2-200-F; exec |
| C071 | 585 | `int` and `long` ranges | high | ✅ VERIFIED | S5 §4.2.1 |
| C072 | 585 | Integer operators don't indicate overflow; overflowing add/multiply gives low-order bits, sign can flip | high | ✅ VERIFIED | S5 §4.2.2-220; S1 §15.18.2-400, §15.17.1-200 |
| C073 | 587–631 | `IntEdges.java` output | high | ✅ VERIFIED | Exec |
| C074 | 633 | `MAX_VALUE + 1` wraps to `MIN_VALUE`; `MIN_VALUE / -1` overflows to itself, no exception | high | ✅ VERIFIED | S1 §15.17.2-210; exec |
| C075 | 634 | `n % 2 == 1` false for negative odds; `!= 0` correct; `floorMod` has divisor's sign | high | ✅ VERIFIED | S1 §15.17.3-220; S13 `floorMod`: "has the same sign as the divisor y or is zero"; exec |
| C076 | 635 | `int` shift uses 5 low bits (0–31), `long` 6 bits; `>>` sign-extends, `>>>` zero-extends | high | ✅ VERIFIED | S1 §15.19-300, -310, -420, -430 |
| C077 | 636 | NaN unequal to everything incl. itself; `x != x` true only for NaN; `Double.isNaN` | high | ✅ VERIFIED | S1 §15.21.1-200-A, -A.1 |
| C078 | 638 | Bitwise operators bind more loosely than `==`/`!=`; `flags & BLOCKED != 0` doesn't compile | med | ✅ VERIFIED | S1 §15.22 grammar (`AndExpression & EqualityExpression`); S11 table; exec |
| C079 | 640–646 | Mask compile error text | med | ✅ VERIFIED | Exec (`Mask.java`, line 6) |
| C080 | 648 | `b++` on `byte` 127 stores -128; `for (byte x…; x < 200…)` never ends | high | ✅ VERIFIED | S1 §15.14.2-200 (narrowing); exec |
| C081 | 650–666 | `ByteWrap.java` output | low | ✅ VERIFIED | Exec |
| C082 | 670 | Missing `break` runs into next case; String cases compared with `String.equals` (case-sensitive) | high | ✅ VERIFIED | S3 §14.11.1-400-A.1 "equals method of class String"; §14.11.3; exec ("GOLD") |
| C083 | 670 | `null` selector throws NPE in 17; Java 21 too unless `case null` | high | ✅ VERIFIED | S3 §14.11.3-100-B; S10 "without a case null, the switch throws NullPointerException, just as before" |
| C084 | 672–706 | `Fallthrough.java` output incl. NPE with `String.hashCode()` and `<local2>` | med | ✅ VERIFIED | Exec |
| C085 | 710 | `break` in switch exits the switch (innermost break target); labeled break/continue; labeled break can target any enclosing labeled statement | high | ✅ VERIFIED | S2 §14.15-200, -300 ("need not be a switch, while, do, or for"); §14.16 |
| C086 | 712–738 | `Labeled.java` output | low | ✅ VERIFIED | Exec |
| C087 | 740 | `break` cannot leave a switch expression; it yields instead | high | ✅ VERIFIED | S2 §14.15-410; S9 |
| C088 | 743 | `tableswitch` for cases representable as table indices; `lookupswitch` for sparse, sorted keys, must search | med | ✅ VERIFIED | S8 §3.10-100, -300, -320 — after fix 7 |
| C089 | 745–800 | `CurrencySwitch` `javap -c` listing | med | ✅ VERIFIED | Exec: byte-for-byte match |
| C090 | 802 | JDK 17 `javac`: hidden copy, `hashCode()` switch, `equals`, index switch; why null fails in `hashCode()` | med | ✅ VERIFIED | Exec (`javap -c`), scoped to JDK 17 |
| C091 | 802 | JDK 17 enum switch uses `ordinal()`; null enum selector → `Cannot invoke "….ordinal()"` | med | ✅ VERIFIED | Exec: `javap -c Report` (`$SwitchMap$Status`, `ordinal`) and run with `null` (`Cannot invoke "Status.ordinal()" because "<parameter1>" is null`) |
| C092 | 809–850 | `DailyTotal.java` output incl. `ArithmeticException: integer overflow` | high | ✅ VERIFIED | Exec |
| C093 | 836 | Symptoms; `int` limits | med | ✅ VERIFIED | S5 §4.2.1 — after fix 4 |
| C094 | 836 | 2,147,483,647 cents = 21,474,836.47 units (~21 million euros) | med | ✅ VERIFIED | Arithmetic from S5 §4.2.1 |
| C095 | 836 | Nothing in logs: overflow raises no error | med | ✅ VERIFIED | S5 §4.2.2-220 |
| C096 | 840 | `Math` docs: best practice is to choose type and algorithm to avoid overflow (attributed) | med | ✅ VERIFIED | S13 class description |
| C097 | 840 | `long` holds up to 9,223,372,036,854,775,807 | med | ✅ VERIFIED | S5 §4.2.1 |
| C098 | 841 | `addExact`, `subtractExact`, `multiplyExact`, `negateExact`, `toIntExact` throw `ArithmeticException` on overflow | med | ✅ VERIFIED | S13 (method list and "methods whose names end with Exact throw an ArithmeticException when the results overflow") |
| C099 | 842 | Widening doesn't help; compound assignment narrows; `toIntExact` checked way back | med | ✅ VERIFIED | S5 §4.2.2; S1 §15.26.2; S13 `toIntExact` |
| C100 | 854–876 | `Partition.java` output | high | ✅ VERIFIED | Exec |
| C101 | 876 | `String.hashCode` uses `int` arithmetic; `Math.abs(MIN_VALUE)` is negative; `%` keeps sign; only MIN_VALUE hashes hit it; `floorMod` in 0..n−1 for positive n | high | ✅ VERIFIED | S14 `hashCode()` "using int arithmetic"; S13 `abs(int)` "the result is that same value, which is negative"; S1 §15.17.3; S13 `floorMod` range "-abs(y) < r < +abs(y)" |
| C102 | 880–902 | `Unboxing.java` output incl. NPE message | high | ✅ VERIFIED | Exec |
| C103 | 904 | `Map.get` returns null without mapping; `int` + `Integer` operands → `int`; unboxing null → NPE; reboxing only for assignment | high | ✅ VERIFIED | S14 `Map.get`; S1 §15.25.2-200-B; S6 §5.1.8 "If r is null, unboxing conversion throws a NullPointerException"; S6 §5.2 (boxing in assignment) |
| C104 | 904 | Any integer operator can throw NPE because of unboxing (`limit + 1`, `limit > 0`) | med | ✅ VERIFIED | S5 §4.2.2-400-A |
| C105 | 906 | Helpful NPE since JDK 14 (JEP 358); on by default in JDK 17 | high | ✅ VERIFIED | S16 Release 14; S17 `-XX:+ShowCodeDetailsInExceptionMessages` "By default, this option is enabled" |
| C106 | 906 | Local names only with `javac -g`, otherwise `<local i>` / `<parameter i>` | med | ✅ VERIFIED | S16 ("otherwise "<parameter i >" or "<local i >"", "via javac -g"); S18 `-g` "By default, only line number and source file information is generated" |
| C107 | 907 | `getOrDefault` expresses a default; `Integer`/`Integer` conditional stays `Integer`, can be null | med | ✅ VERIFIED | S14 `getOrDefault`; S1 §15.25.2-200-A |
| C108 | 912–948 | `Report` scenario and output (statement silent, expression ICCE), recompile error text | high | ✅ VERIFIED | Exec with separate compilation; S20 §13.4.26 binary compatibility |
| C109 | 950–951 | Statement over enum constants not enhanced, need not be exhaustive, completes normally; JLS quote; expression gets compiler default that throws; ICCE (17) / MatchException (21+); javap shows `IncompatibleClassChangeError` | high | ✅ VERIFIED | S2 §14.11.2-110, -120-B note (quoted); S3 §14.11.3-200-A; S9 Exhaustiveness; S4 §15.28.2-200-A; S1 §15.28.2-200-B-B; S10 compatibility note; exec `javap` |
| C110 | 958 | JEP 361's argument for the implicit default (attributed); JEP 441 "highly unusual"; trade-off of explicit `default`; Java 17 does not check statements | high | ✅ VERIFIED | S9 Exhaustiveness paragraph; S10; S2 §14.11.2 note |

Common mistakes (README.md:966–977): each bullet restates a claim above (C015, C075, C060, C029, C072 with fix 3, C019, C067, C066, C056/C085, C101, C109, C077) and was checked against the same source: ✅. "In interviews" and "Check yourself" contain questions and outcomes only (no factual claims). "Further reading" descriptions: ✅ (each source opened).

## Code: README.md

| Block | Lines | Runtime | Command | Result |
|-------|-------|---------|---------|--------|
| Arithmetic | 120–135 | Temurin 17.0.11 | `javac Arithmetic.java && java Arithmetic` | ✅ output matches |
| DivideByZero | 150–158 | Temurin 17.0.11 | same pattern | ✅ matches (incl. stack trace line 5) |
| Increments | 175–189 | 17.0.11 | | ✅ |
| ShortCircuit | 207–218 | 17.0.11 | | ✅ (`<local1>` with default `javac`) |
| IfAssign (snippet) + error | 235–242 | 17.0.11 | `javac IfAssign.java` | ✅ error text matches |
| Precedence | 268–281 | 17.0.11 | | ✅ |
| IfElse | 301–320 | 17.0.11 | | ✅ |
| OldSwitch | 335–364 | 17.0.11 | | ✅ |
| Fees | 375–396 | 17.0.11 | | ✅ |
| Mermaid | 414–428 | Mermaid (web/node_modules) | `check_mermaid.py` | ✅ renders |
| Loops | 433–472 | 17.0.11 | | ✅ |
| EvalOrder | 490–506 | 17.0.11 | | ✅ |
| Promotion | 526–551 | 17.0.11 | | ✅ |
| ShortAdd (snippet) + error | 566–575 | 17.0.11 | `javac ShortAdd.java` | ✅ |
| IntEdges | 587–608 | 17.0.11 | | ✅ |
| Mask error | 640–646 | 17.0.11 | `javac Mask.java` | ✅ |
| ByteWrap | 644–659 | 17.0.11 | | ✅ |
| Fallthrough | 672–694 | 17.0.11 | | ✅ |
| Labeled | 712–730 | 17.0.11 | | ✅ |
| CurrencySwitch + javap | 745–800 | 17.0.11 | `javac CurrencySwitch.java && javap -c CurrencySwitch` | ✅ byte-identical `code` method |
| DailyTotal | 809–832 | 17.0.11 | | ✅ |
| Partition | 856–866 | 17.0.11 | | ✅ |
| Unboxing | 882–893 | 17.0.11 | | ✅ |
| Report + Status (2 versions) | 912–948 | 17.0.11 | compile with old `Status`, recompile only `Status` with `REFUNDED`, `java Report`; then `javac Report.java` | ✅ output and compile error match |

Runner: a script extracted every `java` block from README.md, compiled and ran it in its own directory, and compared stdout+stderr with the following `text` block exactly: 19 of 19 matched.

## Questions: questions.md

Blind solve: a subagent with keys and explanations stripped answered all 18, opening JLS 17/21 and the Math API and running every program on JDK 17.0.11. `check_questions.mjs`: 0 errors, 0 warnings; it ran the 5 `output` programs and compared them with the keys.

| Q | Blind solve | Key | Distractors | Explanations | Verdict | Note |
|---|-------------|-----|-------------|--------------|---------|------|
| cents-division | 19/99/19.99/-19/Infinity | ✅ | n/a | ✅ | ✅ | executed |
| null-safe-condition | c | c ✅ | a ✅ b ✅ d ✅ | ✅ | ✅ | S1 §15.22.2, §15.23, §15.24 |
| precedence-output | 9 4/Fee: 23/5 EUR/5 | ✅ | n/a | ✅ | ✅ | executed |
| switch-expression-rules | a, b, c | a, b, c ✅ | d ✅ (exec: "does not cover all possible input values") e ✅ | ✅ | ✅ | (b) reworded (fix 1) |
| events-loop-output | 165 | ✅ | n/a | ✅ | ✅ | executed |
| explain-switch-forms | open | checklist ✅ | n/a | ✅ | ✅ | flagged conflation; fixed (fix 2) |
| postfix-assignment | 5/8 | ✅ | n/a | ✅ | ✅ | executed |
| compound-assignment-cast | b | b ✅ | a ✅ c ✅ d ✅ | ✅ | ✅ | S1 §15.26.2; exec (-5536) |
| order-total-overflow | -1294967296 | ✅ | n/a | ✅ | ✅ | executed |
| is-odd-negative | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | exec isOdd(-3), isOdd(MAX_VALUE) |
| switch-in-loop-output | 12 | ✅ | n/a | ✅ | ✅ | executed |
| which-are-true | a, c, e | a, c, e ✅ | b ✅ d ✅ | ✅ | ✅ | exec each expression |
| switch-null-selector | a | a ✅ | b ✅ c ✅ (S10: "the default label does not match a null selector") d ✅ | ✅ | ✅ | message reproduced exactly |
| negative-daily-total | a | a ✅ | b ✅ c ✅ (S1 §15.7.3) d ✅ | ✅ | ✅ | -1594967296 reproduced; advisory: length cue |
| abs-hash-partition | a | a ✅ | b ✅ (S14 formula) c ✅ d ✅ (§15.17.3 magnitude) | ✅ | ✅ | `Index -8 out of bounds for length 12` reproduced |
| ternary-unboxing-npe | b | b ✅ | a ✅ c ✅ d ✅ | ✅ | ✅ | message reproduced exactly |
| enum-new-constant | a | a ✅ | b ✅ c ✅ d ✅ (S20 §13.4.26) | ✅ | ✅ | separate-compilation run |
| default-in-enum-switch | open | checklist ✅ | n/a | ✅ | ✅ | i3 softened |

Additional claims in question explanations not already in the lesson (22), all ✅: `-1999 / 100` is -19 (exec); a nonzero `double` / 0 is infinity (§15.17.2); left operand evaluated first in (b) of `null-safe-condition` (§15.7.1); JDK 12 preview used `break` with a value, replaced by `yield` (S9 History); three cases don't cover `int` (S4 §15.28.1-100-A); the `STOP` arm is required (§14.11.1.1, exec); `E1` evaluated only once (§15.26.2); 3,000,000,000 − 4,294,967,296 (arithmetic, exec); `-4 % 2`, `0 % 2`, `2147483647 % 2` (exec); remainder magnitude below the divisor's (§15.17.3-220); `default` matches when no case does (S3 §14.11.1-400-B); `default` does not match `null` even on 21 (S10); position of `default` irrelevant because null throws first (S3 §14.11.3-100-B); placeholders from missing local variable table (S16, S18); reordering only when provably equivalent and integer addition associative (§15.7.3-100, -130); `String.hashCode` formula (S14); `Integer` can hold `null`, `Integer`/`Integer` conditional is `Integer` (§15.25.2-200-A); `Map.get` returns null (S14); binary-compatible enum evolution (S20); switch expression never completes without value (S4 §15.28.2-200-A); JLS "silently do nothing" note (S2 §14.11.2); Java 21 `case null` option (S10).

## Translations

Translation mode, 2026-10-26. Both canonical files were `verified` before the check. The repository has no commits, so `source_commit` is `null` in both translations and they were compared with the current canonical files. Canonical changed since then: not determinable without history; the canonical files were not edited after the translations were built (the last canonical edit, fix 7 and the `questions.md` i3 wording, was made before the final rebuild of both translations).

Method: the translations were generated line by line from the canonical files, so every code block is copied byte for byte; then a scripted per-line comparison of footnote references, inline code spans and link targets (0 differences after one fix, below); a byte comparison of every code block (README: 46 of 47 identical, the 47th is the Mermaid diagram with translated labels; questions: 20 of 20); `check_mermaid.py` (renders); `check_questions.mjs` on the canonical file, which compares the translation's ids, option keys, ✅/❌ marks, checklist ids and stem code (0 errors); and a sentence-by-sentence back-translation check of quantifiers, modality, negation, numbers, versions and caveats.

### ru: README.ru.md

- Translated from: current README.md (`source_commit: null`). Canonical changed since then: no (see above).
- Structure: 997 body lines in both, matching line by line in kind, footnote references, inline code and links; 47 code blocks; 61 footnotes with the same ids and URLs (link texts kept in English, the titles of the English sources).
- Layer headings keep the `Junior:` / `Middle:` / `Senior:` prefixes; level groups under "На собеседовании" and "Проверьте себя" stay `### Junior` / `### Middle` / `### Senior`.

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| 1 | README.ru.md, switch expression paragraph | ➕ ADDED (fixed) | a case for every constant | `case` для каждой константы | added a code span not in the canonical text; fixed to "по варианту case на каждую константу" |
| 2 | README.ru.md, "How a switch is compiled" | ✏️ DRIFT (fixed) | Switches are compiled to two JVM instructions | Switch компилируется в одну из двух инструкций JVM ("into one of two") | wrong for a `String` switch, which uses two `lookupswitch`; canonical clarified (fix 7) and translation changed to "с помощью двух инструкций JVM" |

After the fixes, every sentence back-translates to the canonical meaning: ✅ FAITHFUL. Blocking findings: 0.

### ru: questions.ru.md

- Translated from: current questions.md (`source_commit: null`). Canonical changed since then: no.
- Structure: the same 18 ids in the same order; same option keys and order, ✅/❌ marks and checklist ids (validator: 0 errors); no `yaml` blocks; 411 non-blank body lines in both (canonical without `yaml`), matching line by line in footnote references and inline code; 20 code blocks byte-identical; 40 footnotes, same ids and URLs.
- Every distractor was re-read against its explanation: none became correct or more wrong in translation; keyed options keep their scope words (for example "только" for "only", "никогда" for "never", "может" for "can").

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| — | — | ✅ FAITHFUL | — | — | no findings |

### Terminology (ru)

Terms follow `docs/glossary/ru.md`; existing entries used: class-файл, байт-код. New rows added in this run (alphabetical): метка-стрелка (arrow label), ассоциативность, двоичная совместимость, составное присваивание, условный оператор, делимое / делитель, улучшенный цикл for, расширенный switch (enhanced switch), порядок вычисления, исчерпывающий, проваливание (fall-through), инструкция с меткой, числовое продвижение, приоритет операторов, переполнение, остаток, выражение-селектор, сокращённое вычисление, выражение switch, оператор switch, распаковка. There is no official Russian edition of the JLS; the terms are those common in Russian-language Java literature, with the English term in parentheses at first use where it is ambiguous.

### Advisories (translations)

- "wraps around" is rendered as «перескакивает через границу диапазона», a description rather than a fixed term; consider a glossary entry if other lessons need it.
- Theme names for the new themes (`arithmetic-operators`, `operator-precedence`, `boolean-logic`, `switch`, `loops`) were added to `db/Dev/Java/themes.md` with Russian names consistent with this glossary.

## Sources consulted

1. S1 [JLS, Java SE 21, Chapter 15 Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html), tier 1
2. S2 [JLS, Java SE 21, Chapter 14 Blocks, Statements, and Patterns](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html), tier 1
3. S3 [JLS, Java SE 17, Chapter 14](https://docs.oracle.com/javase/specs/jls/se17/html/jls-14.html), tier 1
4. S4 [JLS, Java SE 17, Chapter 15](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html), tier 1
5. S5 [JLS, Java SE 21, Chapter 4 Types, Values, and Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html), tier 1
6. S6 [JLS, Java SE 21, Chapter 5 Conversions and Contexts](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html), tier 1
7. S7 [The Java Tutorials (JDK 8): Operators](https://docs.oracle.com/javase/tutorial/java/nutsandbolts/operators.html), tier 1 (precedence table, cross-check of S11)
8. S8 [JVMS, Java SE 21, Chapter 3 Compiling for the JVM, §3.10](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-3.html#jvms-3.10), tier 1
9. S9 [JEP 361: Switch Expressions](https://openjdk.org/jeps/361), tier 1 (Release 14)
10. S10 [JEP 441: Pattern Matching for switch](https://openjdk.org/jeps/441), tier 1 (Release 21)
11. S11 [dev.java: Using Operators in Your Programs](https://dev.java/learn/language/constructs/basics/using-operators/), tier 1 (Oracle); cross-checked with the JDK 8 Java Tutorial page of the same name
12. S12 [JEP 507: Primitive Types in Patterns, instanceof, and switch (Third Preview)](https://openjdk.org/jeps/507), tier 1 (Release 25)
13. S13 [java.lang.Math, Java SE 21 API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html), tier 1
14. S14 [String](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html) and [Map](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html), Java SE 21 API, tier 1
15. S15 [MatchException, Java SE 21 API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/MatchException.html), tier 1 (separate compilation of enum constants)
16. S16 [JEP 358: Helpful NullPointerExceptions](https://openjdk.org/jeps/358), tier 1 (Release 14)
17. S17 [JDK 17 Tool Specifications: java](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html), tier 1
18. S18 [JDK 17 Tool Specifications: javac](https://docs.oracle.com/en/java/javase/17/docs/specs/man/javac.html), tier 1
19. S19 [JEP 455](https://openjdk.org/jeps/455), tier 1 (history of primitive patterns, JDK 23 preview)
20. S20 [JLS, Java SE 21, Chapter 13 Binary Compatibility, §13.4.26](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.26), tier 1
