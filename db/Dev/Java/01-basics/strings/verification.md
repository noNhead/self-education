---
id: java.basics.strings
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
  code_blocks: 50
  questions: 17
---

# Verification ledger: Strings and text

## Summary

- Result: **PASS** (Fix mode: the 16 blocking findings of the first pass were fixed and the changed text re-verified in this run).
- Checked: 132 claim rows in README.md (every unit of `extract_units.py` was walked; 332 units, 71 footnotes, all defined and used); 17 questions (key, every option and every explanation); 50 code blocks (35 in README.md, 15 non-YAML blocks in questions.md); 2 translations (ru), see "Translations".
- Blocking findings: 0 (16 found and fixed, see below). Advisories: 7.
- No wrong answer key: an independent blind solve (a subagent given only stems and options, keys and explanations stripped) matched all 17 keys and flagged one wording issue, fixed below (fix 16).
- Every runnable block was executed on Temurin 17.0.11 from the files written by `extract_units.py` after the last edit, and its output matched the `Output:` block or the trailing comments exactly. Run-dependent output (allocation counts, histograms, string table statistics) is labelled as one run on JDK 17.0.11.
- Not checked / residual risk:
  - Behaviour on JDK 18–25 is stated from release notes and JEPs (string deduplication in other collectors, UTF-8 default, String Templates withdrawn), not executed: only JDK 17 is installed.
  - "Since JDK 9 javac compiles `+` into one `invokedynamic`": JEP 280 (Closed / Delivered, Release 9) and the JDK 9 project page list it; the bytecode was observed only on JDK 17.
  - The 2-byte growth of a string with one non-Latin-1 character was confirmed by reading the private `coder` field with reflection on 17.0.11; the public documentation states it for "multibyte" characters only.

## Blocking findings

None.

## Fixed in this run

First-pass findings and the edits that resolved them. Each changed sentence was re-verified against the evidence in the row; locations are approximate (before the fix).

| # | Location | First-pass verdict | Claim (as written) | What is actually true | Evidence | Fix applied |
|---|----------|---------|--------------------|-----------------------|----------|---------------|
| 1 | README.md:131 | ✏️ IMPRECISE | "meets strings as the largest group of objects in a heap histogram" | Strings are a large share (about 25% of live data in JEP 192's measurements), not always the largest. | S13 Motivation | "among the largest entries of a heap histogram" |
| 2 | README.md:176 | 💬 OPINION | "Immutability is not an accident of the API" | Unsourced statement of intent. | n/a | removed |
| 3 | README.md:180 | ✏️ IMPRECISE | "a string used as a HashMap key is hashed once" | `HashMap` calls `hashCode()` every time; the cached value means it is computed once. | S11 `hashCode()` | "the hash code … is computed only once" |
| 4 | README.md:317 | ✏️ IMPRECISE | "`+` is evaluated left to right" | The JLS statement is about grouping: `+` is left-associative. | S7 §15.18.1 | "`+` groups from left to right" |
| 5 | README.md:363 | ❌ WRONG | "`%-5s` pads the text to 5 characters on the left side" | `-` left-justifies; the padding is on the right (`EUR  |` in the output). | S4 Formatter syntax; execution | "left-aligns the text in a field of 5 characters" |
| 6 | README.md:367 | ✏️ IMPRECISE | "Line breaks and double quotes need no escapes inside it" | Three consecutive double quotes must be escaped. | S5 §3.10.6 | "can be written directly inside it (only three quotes in a row need an escape)" |
| 7 | README.md:399 | 🕓 UNSCOPED | "Java has no string interpolation" | Verified only up to the JDK 23 release notes; no source for JDK 24–25. | S20 | Reworded to what the sources state: text blocks have no placeholders; String Templates were previewed in 21 and 22 and withdrawn in 23. |
| 8 | README.md:469 | 💬 OPINION | "replacing it with a hand-written StringBuilder does not make it faster" | Unsourced performance claim. JEP 280 reports its strategies "perform as well or better than the baseline". | S16 Description | Attributed to JEP 280. |
| 9 | README.md:405 | ✏️ IMPRECISE | "A constant expression is built only from literals, operators such as `+`, and names of constant variables" | The JLS list also contains casts, the conditional operator and parenthesized expressions; "only" plus "such as" was over-general. | S7 §15.29; S6 §4.12.4 | "built from literals, names of constant variables and a fixed list of operators such as `+`, with no method calls"; constant variable definition cited to §4.12.4. |
| 10 | README.md:629 | ✏️ IMPRECISE | "One character outside Latin-1 … makes the whole string use two bytes" | Correct, but uncited; the `java` page says strings "containing at least one multibyte character" are UTF-16. | S24 `-XX:-CompactStrings`; execution (reflection on `coder`) | Reworded to "one character that needs more than one byte" and cited. |
| 11 | README.md:668 | ❓ UNVERIFIED | "plus 4 bytes for the reference in the list's array" | Not shown by the histogram output used as evidence. | n/a | removed |
| 12 | README.md:683 | 🕓 UNSCOPED | "Since JDK 7 interned strings live in the main Java heap, not in the permanent generation" | The JDK 7 release note describes the move in JDK 7; later JDKs have no permanent generation at all. | S19 RFE 6693236 | "In JDK 7, interned strings moved from the permanent generation to the main part of the Java heap" (RFE number corrected from 6962931). |
| 13 | README.md:691 | ✏️ IMPRECISE | "A string becomes a candidate after it has survived a number of collections, 3 by default" | Strings promoted to an old region before the age threshold are also candidates. | S25 `-XX:StringDeduplicationAgeThreshold` | Added "or when it is promoted to an old region before that age". |
| 14 | README.md:743–745 | 💬 OPINION | "Risk … extra GC work"; "The table suggests deduplication as the low-risk first step …" | A recommendation without attribution. | S13; S11 `intern()` | Row renamed "Cost" with sourced entries; the paragraph now restates the table's facts. |
| 15 | README.md:749, 789, 827 | ✏️ IMPRECISE | "puts in that locale's decimal and grouping separators"; "the bank parses as 1234 and 50"; "keep such values out of strings you do not control, out of `toString()` and out of logs" | The grouping separator is used only with the `,` flag; the bank parsing is invented; the advice is unsourced. | S4 Number Localization Algorithm; S28 `GC.heap_dump` | "uses that locale's decimal separator (and its grouping separator with the `,` flag)"; "a file whose reader expects `1234.50`"; the advice replaced by the sourced heap-dump fact. |
| 16 | questions.md `replacement-chars-in-names` (a); README.md:793 | ✏️ IMPRECISE | "use a `CharsetDecoder`, which reports malformed input by default, where wrong input must fail the job" (with an ISO-8859-1 file) | An ISO-8859-1 decoder never reports malformed input: every byte is valid (executed by the blind solver). Fail-fast needs a charset that can detect errors, such as UTF-8. Flagged by the blind solve. | S10 CharsetDecoder; execution | Option (a) shortened to the decoding fix; the explanation and README.md:793 now say "a `CharsetDecoder` of a charset that can detect it, such as UTF-8". |

Other edits made in the same pass, each re-verified: "such as an emoji" → "such as the emoji U+1F4B3" (README.md:138, 836, 859; not every emoji is above U+FFFF); "every uppercase ASCII letter has a smaller value than every lowercase one" → "`'Z'` has the value 90 and `'a'` the value 97" (README.md:299, executed); `NullPointerException` on a `null` target cited to JLS §15.12.4.4 (README.md:300); the `split` table row no longer says "the same" (README.md:198); "removes characters up to U+0020" → "up to and including U+0020" (README.md:196, 251; S11 `trim()`: "less than or equal to 'U+0020'"); "does not fail" → "does not make `new String` fail" (README.md:601); "from the operating system and the user's locale" → "…, the user's locale and other factors" (README.md:623; S17); the JDK upgrade sentence names windows-31j "where that code page is the default" (README.md:823; S17); the Normalizer recommendation is attributed to its documentation (README.md:582).

## Advisories

- `README.md:505`, `README.md:658`, `README.md:718`: allocation and histogram numbers come from single runs on Temurin 17.0.11 and are labelled so; they will drift with JDK builds, collectors and flags (compact object headers on JDK 25, for example).
- `README.md:174`, `README.md:789`: "Locale.ROOT makes the case conversion independent of the server's language settings" rests on the `Locale.ROOT` description ("the language/country neutral locale for the locale sensitive operations").
- `questions.md` `status-on-one-region`: Azerbaijani locales map `i` to `İ` too; the option names Turkish, which is the documented example (raised by the blind solve).
- `questions.md` `one-byte-per-char`: `€` exists in windows-1252 (0x80) but not in ISO-8859-1; a learner who confuses the two may pick (c). The item is still unambiguous.
- `questions.md` `currency-check-fails`: the keyed option (a) is the longest option (length cue).
- `README.md:856` (interview question "How many objects does `new String("abc")` create?"): the expected answer depends on whether the literal was already interned; the lesson does not answer it explicitly, which is fine for an interview prompt, but no question in `questions.md` covers it.
- The lesson cites Java SE 21 API pages for a `Java SE 17+` lesson; every method used exists in Java 17 (the "Since" tags are 1.0–15 except `chars()`, 9), and all examples ran on 17.0.11.

## Claims: README.md

Source keys (S1–S33) are listed under "Sources consulted". All accessed 2026-10-26. "exec" means the claim was confirmed by running the code on Temurin 17.0.11.

| ID | Line | Claim | Risk | Verdict | Evidence |
|----|------|-------|------|---------|----------|
| C001 | 135 | A `String` is a sequence of UTF-16 code units | med | ✅ VERIFIED | S11 class description: "represents a string in the UTF-16 format"; S5 §3.1 |
| C002 | 135 | No method changes a string; `strip()`/`replace()` return a new one | med | ✅ VERIFIED | S11: "Strings are constant; their values cannot be changed after they are created" |
| C003 | 136 | `==` compares references, true only for the same object | high | ✅ VERIFIED | S7 §15.21.3 |
| C004 | 136 | Two literals are the same object, shared through the pool | med | ✅ VERIFIED | S5 §3.10.5: "a string literal always refers to the same instance" |
| C005 | 137 | Text blocks since Java 15 | high | ✅ VERIFIED | S18 JEP 378: Closed / Delivered, Release 15 |
| C006 | 138 | `length()` counts `char` values; a character above U+FFFF takes two | high | ✅ VERIFIED | S11 `length()`: "number of Unicode code units"; S12 Unicode Character Representations; exec |
| C007 | 138 | String/byte conversion always uses a charset (explicit or default) | med | ✅ VERIFIED | S11 `getBytes()`, `String(byte[], Charset)` |
| C008 | 139 | Since Java 9, a Latin-1-only string stores one byte per character | high | ✅ VERIFIED | S14 JEP 254 (Release 9); S24 `-XX:-CompactStrings` |
| C009 | 139 | G1 can deduplicate the arrays of equal strings | med | ✅ VERIFIED | S13; S25 |
| C010 | 140 | Case mapping and `String.format` use the default locale unless one is passed | high | ✅ VERIFIED | S11 `toLowerCase()`: "equivalent to toLowerCase(Locale.getDefault())"; `format`: default FORMAT locale |
| C011 | 146 | Every string literal is an instance of `String` | low | ✅ VERIFIED | S11: "All string literals … are implemented as instances of this class" |
| C012 | 146 | The documented rule: strings are constant | low | ✅ VERIFIED | S11 |
| C013 | 150–172 | `Immutable` output | low | ✅ VERIFIED | exec, exact match |
| C014 | 174 | `Locale.ROOT` makes case conversion locale-neutral | med | ✅ VERIFIED | S29 `Locale.ROOT`: "the language/country neutral locale for the locale sensitive operations" |
| C015 | 178 | Immutable strings can be shared | low | ✅ VERIFIED | S11: "Because String objects are immutable they can be shared" |
| C016 | 179 | Strings can be passed between threads without synchronization; JLS uses String as its example for security relying on immutability under data races | med | ✅ VERIFIED | S8 §17.5 and Example 17.5-2 |
| C017 | 180 | `hashCode()` is a formula over the characters | low | ✅ VERIFIED | S11 `hashCode()`: s[0]*31^(n-1)+… |
| C018 | 180 | JDK 17 caches the hash in a field, computed once | med | ✅ VERIFIED | S27 jdk17u `String.java`: "Cache the hash code for the string"; `hashIsZero` |
| C019 | 182 | `StringBuilder` is a mutable class | low | ✅ VERIFIED | S11 "String buffers support mutable strings"; S21 "A mutable sequence of characters" |
| C020 | 186 | Positions are counted from 0 | low | ✅ VERIFIED | S11 `charAt`: "the first char value … is at index 0" |
| C021 | 190 | `length()`: number of UTF-16 code units | med | ✅ VERIFIED | S11 `length()` |
| C022 | 191 | `charAt(i)` with index 0 to length()-1 | low | ✅ VERIFIED | S11 `charAt` |
| C023 | 192 | `substring(begin, end)`: begin inclusive, end exclusive, length end-begin | med | ✅ VERIFIED | S11 `substring(int,int)` |
| C024 | 193 | `indexOf`/`lastIndexOf` return the index or -1 | low | ✅ VERIFIED | S11 `indexOf(int)`, `lastIndexOf(int)` |
| C025 | 194 | `startsWith`, `endsWith`, `contains` return boolean | low | ✅ VERIFIED | S11 method details |
| C026 | 195 | `isEmpty`: length 0; `isBlank`: empty or only white space, Java 11 | med | ✅ VERIFIED | S11 `isEmpty()`, `isBlank()` (Since 11) |
| C027 | 196 | `strip` (Java 11) removes white space; `trim` removes chars up to and including U+0020 | med | ✅ VERIFIED | S11 `strip()` (Since 11), `trim()`: "less than or equal to 'U+0020'" |
| C028 | 197 | `replace` replaces literal occurrences | low | ✅ VERIFIED | S11 `replace(CharSequence,CharSequence)`: "literal target sequence" |
| C029 | 198 | `replaceAll` and `split` take a regular expression | med | ✅ VERIFIED | S11 `replaceAll`, `split` |
| C030 | 199 | `String.join`; `repeat` (Java 11) | low | ✅ VERIFIED | S11 `join`, `repeat` (Since 11) |
| C031 | 201–219 | `Basics` comments | low | ✅ VERIFIED | exec, all 12 lines match |
| C032 | 221 | In a regex `.` means any character | low | ✅ VERIFIED | S30 Pattern; exec |
| C033 | 221 | `split` without limit drops trailing empty strings; negative limit keeps them | high | ✅ VERIFIED | S11 `split(String,int)`: limit zero "trailing empty strings will be discarded"; negative "any length" |
| C034 | 223–247 | `Split` output | med | ✅ VERIFIED | exec, exact match |
| C035 | 249 | `"10.50".split(".")` → nothing left; escaping or `replace` fixes it | med | ✅ VERIFIED | S11 `split`; exec |
| C036 | 251 | `strip` uses `Character.isWhitespace`, which includes U+2003 EM SPACE and excludes U+00A0 | high | ✅ VERIFIED | S12 `isWhitespace(int)`: space separators "but is not also a non-breaking space ('\u00A0', '\u2007', '\u202F')"; exec; `Character.getName(0x2003)` = EM SPACE (exec) |
| C037 | 253–264 | `Strip` comments (8, 6, 7, 100.00) | low | ✅ VERIFIED | exec |
| C038 | 268 | JLS: distinct String objects with the same characters compare false; use `equals` | high | ✅ VERIFIED | S7 §15.21.3 |
| C039 | 268 | `equals` is true for a String with the same character sequence | low | ✅ VERIFIED | S11 `equals(Object)` |
| C040 | 270–294 | `Compare` comments | med | ✅ VERIFIED | exec, all 10 lines match |
| C041 | 298 | `equalsIgnoreCase` compares code points ignoring case and ignores locale | med | ✅ VERIFIED | S11 `equalsIgnoreCase`: "does not take locale into account" |
| C042 | 299 | `compareTo` uses char values and returns the difference at the first differing index; 'E'-'U' = -16 | med | ✅ VERIFIED | S11 `compareTo`; exec |
| C043 | 299 | 'Z' = 90, 'a' = 97, so "Zurich" < "amsterdam" | low | ✅ VERIFIED | exec |
| C044 | 299 | The API points to `Collator` for locale-sensitive comparison | low | ✅ VERIFIED | S11: "The Collator class provides methods for finer-grain, locale-sensitive String comparison" |
| C045 | 300 | A method call on `null` throws NPE | low | ✅ VERIFIED | S7 §15.12.4.4: "If the target reference is null, a NullPointerException is thrown" |
| C046 | 300 | `"EUR".equals(null)` is false; `Objects.equals` true for two nulls | low | ✅ VERIFIED | S11 `equals`: "argument is not null"; S31 Objects.equals |
| C047 | 304 | Literals and constant-expression strings are interned and share instances | high | ✅ VERIFIED | S5 §3.10.5 |
| C048 | 304 | The pool is maintained by the String class | low | ✅ VERIFIED | S11 `intern()`: "maintained privately by the class String" |
| C049 | 304, 306–311 | Diagram: two literals → one pooled object; `new String` → another object | med | ✅ VERIFIED | S5 §3.10.5; S11 `String(String)`: "a copy of the argument string"; exec (`Compare`) |
| C050 | 313 | Strings computed at run time are new objects | high | ✅ VERIFIED | S5 Example 3.10.5-1: "computed by concatenation at run time are newly created" |
| C051 | 317 | `+` with a String operand converts the other operand; null → "null"; object → toString() | med | ✅ VERIFIED | S7 §15.18.1; S6b §5.1.11 |
| C052 | 317 | `+` is left-associative, numbers after a string are appended | med | ✅ VERIFIED | S7 §15.18.1 ("fiddlers 12" example) |
| C053 | 319 | `StringBuilder` append adds at the end, is not thread-safe; `StringBuffer` recommended where synchronization is required | med | ✅ VERIFIED | S21 class description |
| C054 | 321 | `format` takes a format string and args; `formatted` (Java 15) is equivalent to `format(this, args)` | low | ✅ VERIFIED | S11 `format`, `formatted` (Since 15) |
| C055 | 323–361 | `Build` output | med | ✅ VERIFIED | exec, exact match |
| C056 | 363 | `%-5s` left-justifies in width 5; `%9.2f` width 9, 2 decimals; `%06d` zero-padded to 6 | med | ✅ VERIFIED | S4 Formatter flags/width/precision; exec |
| C057 | 367 | A text block is final in Java 15, a multi-line string literal, delimited by `"""`+line terminator and `"""` | med | ✅ VERIFIED | S18 Summary and History; S5 §3.10.6 |
| C058 | 367 | Line breaks and quotes written directly; three quotes need an escape; incidental white space removed | med | ✅ VERIFIED | S5 §3.10.6 |
| C059 | 367 | `\` at the end of a line joins lines | med | ✅ VERIFIED | S5 §3.10.7 line continuation: "replacing it with nothing"; exec |
| C060 | 369–397 | `TextBlock` output | med | ✅ VERIFIED | exec, exact match |
| C061 | 399 | A text block is a String, interned like a literal | med | ✅ VERIFIED | S5 §3.10.6: "a text block always refers to the same instance" |
| C062 | 399 | String Templates: preview in 21 and 22, withdrawn, not in JDK 23 | high | ✅ VERIFIED | S22 JEP 430 (Release 21); S23 JEP 465 History (JEP 459 in JDK 22), Status Withdrawn; S20 JDK 23 release notes |
| C063 | 405 | Constant-expression strings interned; run-time concatenation newly created | high | ✅ VERIFIED | S5 §3.10.5 and Example 3.10.5-1 |
| C064 | 405 | Constant expression composition; no method calls | high | ✅ VERIFIED | S7 §15.29 list |
| C065 | 405 | Constant variable: final, primitive or String, initialized with a constant expression | high | ✅ VERIFIED | S6 §4.12.4 |
| C066 | 405 | `intern()` returns the pooled equal string or adds this one; `s.intern()==t.intern()` iff `s.equals(t)` | high | ✅ VERIFIED | S11 `intern()` |
| C067 | 407–424 | `Pool` comments | high | ✅ VERIFIED | exec, all 6 lines match |
| C068 | 426–430 | Explanations of the five cases; `String(String)` "unnecessary" unless a copy is needed | med | ✅ VERIFIED | S5; S7 §15.29, §15.18.1; S11 `intern()`, `String(String)` |
| C069 | 436 | Implementation of `+` left to the compiler; javac may use StringBuffer, StringBuilder or StringConcatFactory depending on the JDK version | med | ✅ VERIFIED | S11 Implementation Note |
| C070 | 436 | Since JDK 9 (JEP 280), one `invokedynamic`, bootstrap in `StringConcatFactory` | high | ✅ VERIFIED | S16 (Release 9); S32 StringConcatFactory: "typically used as bootstrap methods for invokedynamic call sites"; S33 JDK 9 project page lists JEP 280; exec (`javap`) |
| C071 | 450–467 | `javap -c Concat` output on JDK 17 | med | ✅ VERIFIED | exec, exact match for `describe` |
| C072 | 469 | Only variables passed; constants as a recipe; long without boxing | med | ✅ VERIFIED | S16 `indyWithConstants` description; exec (`(Ljava/lang/String;J)` descriptor) |
| C073 | 469 | JEP 280 reports its strategies perform as well or better than the StringBuilder baseline | med | ✅ VERIFIED | S16: "Optimized strategies are shown to perform as well or better than the baseline" |
| C074 | 473 | Each `+=` result is a newly created String | high | ✅ VERIFIED | S7 §15.18.1: "newly created … unless the expression is a constant expression" |
| C075 | 473 | About n²/2 characters for n iterations | low | ✅ VERIFIED | arithmetic; exec (196198 KB ≈ 20,000²/2 bytes) |
| C076 | 473 | StringBuilder enlarges its buffer only on overflow | med | ✅ VERIFIED | S21: "If the internal buffer overflows, it is automatically made larger" |
| C077 | 473 | `getCurrentThreadAllocatedBytes` measures the current thread's allocation | low | ✅ VERIFIED | S34 ThreadMXBean |
| C078 | 475–511 | `LoopConcat` output (labelled one run) | med | ✅ VERIFIED | exec, identical in 4 runs on 17.0.11 |
| C079 | 513 | ~190 MB vs < 0.1 MB; quadratic growth | low | ✅ VERIFIED | arithmetic from C078 |
| C080 | 517 | Three steps: LF normalization, stripIndent, escapes | high | ✅ VERIFIED | S5 §3.10.6 transformations list |
| C081 | 519 | Removed indentation includes the closing-delimiter line | high | ✅ VERIFIED | S11 `stripIndent()`: "leading white space characters on the last line are also counted even if blank"; exec |
| C082 | 520 | Trailing white space removed; `\s` survives because escapes are interpreted last | high | ✅ VERIFIED | S11 `stripIndent()`; S5 §3.10.7 (`\s`), §3.10.6 order; exec |
| C083 | 521 | CRLF in the source becomes `\n` | med | ✅ VERIFIED | S5 §3.10.6 step 1; exec (`contains("\r")` false) |
| C084 | 523–555 | `Indent` output | med | ✅ VERIFIED | exec, exact match |
| C085 | 559 | Code points U+0000–U+10FFFF; supplementary characters as surrogate pairs (high then low) | med | ✅ VERIFIED | S5 §3.1 |
| C086 | 559 | String indexes count char code units; a supplementary char uses two positions | med | ✅ VERIFIED | S11 class description |
| C087 | 561–578 | `Unicode` comments (7, 6, 1f4b3, 2, true, ?) | med | ✅ VERIFIED | exec; `Character.getName(0x1F4B3)` = CREDIT CARD (exec) |
| C088 | 580 | `getBytes(UTF_8)` replaces the lone surrogate with the charset's replacement `?` | high | ✅ VERIFIED | S11 `getBytes(Charset)`: "always replaces malformed-input … with this charset's default replacement byte array"; exec |
| C089 | 580 | `codePoints()` combines surrogate pairs; `chars()` gives raw chars | med | ✅ VERIFIED | S11 `codePoints()`, `chars()` |
| C090 | 580 | `StringBuilder.reverse()` keeps surrogate pairs | med | ✅ VERIFIED | S21 `reverse()` |
| C091 | 582 | Composed and decomposed forms differ for `equals`; Normalizer docs say they must be treated as equivalent; `normalize` converts | med | ✅ VERIFIED | S30 Normalizer class description; exec (`Normalize`) |
| C092 | 584–597 | `Normalize` comments | low | ✅ VERIFIED | exec |
| C093 | 601 | A charset maps between chars and bytes; same text, different bytes | low | ✅ VERIFIED | S17 Motivation: "A charset governs the conversion between raw bytes and the 16-bit char values"; exec |
| C094 | 601 | `getBytes(charset)` encodes; `new String(bytes, charset)` decodes; a wrong charset gives wrong text, no exception | high | ✅ VERIFIED | S11 `getBytes(Charset)`, `String(byte[], Charset)` ("always replaces"); exec |
| C095 | 603–619 | `Charsets` comments | low | ✅ VERIFIED | exec |
| C096 | 621 | ü: 2 bytes in UTF-8, 1 in ISO-8859-1 → two wrong chars | low | ✅ VERIFIED | exec (Ã, ¼ by `Character.getName`) |
| C097 | 623 | No-charset methods use the default charset | med | ✅ VERIFIED | S11 `getBytes()`, `String(byte[])` |
| C098 | 623 | JDK ≤17: default chosen from OS, locale, other factors (Windows code page); JDK 18+: UTF-8 | high | ✅ VERIFIED | S17 Description; S26 `Charset.defaultCharset()` |
| C099 | 623 | Mismatched defaults can silently corrupt text | med | ✅ VERIFIED | S17 Motivation: "may be silently corrupted or incomplete" |
| C100 | 629 | JDK 17 String fields `value`, `coder` (LATIN1/UTF16), `hash`, `hashIsZero` | high | ✅ VERIFIED | S27 lines 156–178, 4556–4557 |
| C101 | 629 | Compact strings, JEP 254, JDK 9: Latin-1 one byte, otherwise UTF-16 | high | ✅ VERIFIED | S14 Description; S24 |
| C102 | 629 | One multibyte character (€, Cyrillic) makes the whole string UTF-16 | high | ✅ VERIFIED | S24: "Java Strings containing at least one multibyte character: these are represented … using UTF-16"; exec (`coder` = 1 for "ACC-1€" and "Ж", 0 for "Zürich") |
| C103 | 629 | `-XX:-CompactStrings` forces UTF-16 for all strings | med | ✅ VERIFIED | S24 |
| C104 | 631–637 | Diagram: reference → String (header, fields) → byte array (1 or 2 bytes per char) | med | ✅ VERIFIED | S27; S14 |
| C105 | 639 | `jcmd GC.class_histogram` prints instances and bytes per class | low | ✅ VERIFIED | S28 ("Provides statistics about the Java heap usage"); exec |
| C106 | 641–666 | `Ids` histogram (default settings: 64-bit, G1, compressed references) | med | ✅ VERIFIED | exec; `jcmd VM.flags` showed `+UseG1GC`, `+UseCompressedOops` |
| C107 | 668 | `[B` is `byte[]`; ~24 bytes per String, 32 per array | med | ✅ VERIFIED | exec (`byte[].class.getName()` = `[B`; 24,061,608/1,002,567; 32,132,752/1,002,653) |
| C108 | 670–675 | `-XX:-CompactStrings` histogram; arrays 32 → 40 bytes | med | ✅ VERIFIED | exec |
| C109 | 675 | JEP 192: String object overhead 24–32 bytes, platform/configuration dependent | med | ✅ VERIFIED | S13 Expected Benefit |
| C110 | 677 | Strings ≈ 25% of the live heap of large applications (JEP 192 measurements) | med | ✅ VERIFIED | S13 Motivation |
| C111 | 677 | `jcmd GC.heap_dump` takes a heap dump | low | ✅ VERIFIED | S28 |
| C112 | 681 | About half of the strings were duplicates (JEP 192) | med | ✅ VERIFIED | S13 Motivation: "roughly half of those String objects are duplicates" |
| C113 | 683 | `intern()` returns one canonical instance | med | ✅ VERIFIED | S11 `intern()` |
| C114 | 683 | JDK 7 moved interned strings from PermGen to the main heap | high | ✅ VERIFIED | S19 RFE 6693236 |
| C115 | 683 | `jcmd VM.stringtable` prints table statistics | low | ✅ VERIFIED | S28 ("Dumps the string table"); exec |
| C116 | 683–689 | Interning 1M distinct ids: same objects, table grows to ~1M entries | med | ✅ VERIFIED | exec (histogram 1,002,636 `[B` / 1,002,550 String; StringTable 1,002,240 entries) |
| C117 | 691 | Dedup by the GC shares arrays, never the String object (identity) | high | ✅ VERIFIED | S13 Description |
| C118 | 691 | Off by default; `-XX:+UseStringDeduplication`; JDK 17 docs require G1 | high | ✅ VERIFIED | S25 |
| C119 | 691 | JDK 18 added it to Serial, Parallel and ZGC | high | ✅ VERIFIED | S20b JDK 18 release notes (three entries) |
| C120 | 691 | Candidate at age threshold (default 3) or earlier promotion to an old region | high | ✅ VERIFIED | S25 `-XX:StringDeduplicationAgeThreshold` |
| C121 | 693–731 | `Dedup` histograms with and without dedup | med | ✅ VERIFIED | exec (also reproduced independently by the blind solver: 2,570 `[B` after dedup) |
| C122 | 733 | Arrays gone, String objects remain; `intern()` would leave one object | med | ✅ VERIFIED | exec; S13; S11 `intern()` |
| C123 | 737–745 | Comparison table and the paragraph after it (code change, what is shared, when, cost) | med | ✅ VERIFIED | S11 `intern()`; S13 (background thread, candidate selection during GC); S25; exec (C116) |
| C124 | 749 | No-arg case mapping uses the default locale, taken from the host environment at startup | high | ✅ VERIFIED | S11 `toLowerCase()`; S29 `setDefault`: "sets the default locale during startup based on the host environment" |
| C125 | 749 | Turkish: "TITLE".toLowerCase() → "tıtle"; uppercase of i is İ | high | ✅ VERIFIED | S11 `toLowerCase()` API Note; `toUpperCase(Locale)` table (tr: \u0069 → \u0130) |
| C126 | 749 | `format` uses the default FORMAT locale; locale decimal separator, grouping with `,` | med | ✅ VERIFIED | S11 `format`; S4 Number Localization Algorithm |
| C127 | 751–787 | `Locales` output; `setDefault(Locale)` sets every category | med | ✅ VERIFIED | exec; S29 `setDefault`: "all of the default locales for each Category are also set" |
| C128 | 789 | Fix with `Locale.ROOT` / explicit locale; `equalsIgnoreCase` locale-independent | med | ✅ VERIFIED | S29; S11 `equalsIgnoreCase` |
| C129 | 793 | `String(byte[], Charset)` always replaces; decoder replacement is "\uFFFD"; decoder default action REPORT; `decode` throws `MalformedInputException` | high | ✅ VERIFIED | S11; S10 CharsetDecoder class description and `decode(ByteBuffer)` |
| C130 | 795–821 | `Decode` output | med | ✅ VERIFIED | exec, exact match |
| C131 | 823 | JDK 18 default UTF-8 breaks code relying on a Windows code page default; fixes: explicit charset or `-Dfile.encoding=COMPAT`; test with `-Dfile.encoding=UTF-8` first | high | ✅ VERIFIED | S17 Risks and Assumptions (windows-31j example), Description |
| C132 | 827 | JCA guide: String unsuitable for passwords, use char[]; `PBEKeySpec` takes char[]; a referenced string is in heap dumps | med | ✅ VERIFIED | S9 "Using Password-Based Encryption"; S28 `GC.heap_dump` (live objects unless `-all`) |

The "Common mistakes and misconceptions" bullets (README.md:831–842) restate C002, C003/C047/C050, C063–C065, C033, C070/C074, C006, C042, C036, C008, C098 (`file.encoding`: S17 "has never been supported"; "COMPAT"/"UTF-8"), C116 and C062 with the same footnotes; each was re-checked against the same evidence. "In interviews" and "Check yourself" contain no factual claims beyond those above.

## Code: README.md

All Java blocks were written out by `extract_units.py` after the final edit and compiled and run from separate directories (`javac X.java && java X`), Temurin 17.0.11 on Windows. Outputs were compared by a script with the following `Output:` block or with the trailing `//` comments.

| Block | Lines | Runtime | Command | Result |
|-------|-------|---------|---------|--------|
| B01–B02 | 150–172 | Temurin 17.0.11 | `java Immutable` | ✅ exact |
| B03 | 201–219 | Temurin 17.0.11 | `java Basics` | ✅ comments match |
| B04–B05 | 223–247 | Temurin 17.0.11 | `java Split` | ✅ exact |
| B06 | 253–264 | Temurin 17.0.11 | `java Strip` | ✅ comments match |
| B07 | 270–294 | Temurin 17.0.11 | `java Compare` | ✅ comments match |
| B08 | 306–311 | check_mermaid.py | render | ✅ renders |
| B09–B10 | 323–361 | Temurin 17.0.11 | `java Build` | ✅ exact |
| B11–B12 | 369–397 | Temurin 17.0.11 | `java TextBlock` | ✅ exact |
| B13 | 407–424 | Temurin 17.0.11 | `java Pool` | ✅ comments match |
| B14–B16 | 438–467 | Temurin 17.0.11 | `javac Concat.java && javap -c Concat` (B15 is a snippet of these commands) | ✅ `describe` bytecode exact |
| B17–B18 | 475–511 | Temurin 17.0.11 | `java LoopConcat` (4 runs) | ✅ exact in every run |
| B19–B20 | 523–555 | Temurin 17.0.11 | `java Indent` | ✅ exact |
| B21 | 561–578 | Temurin 17.0.11 | `java Unicode` | ✅ comments match |
| B22 | 584–597 | Temurin 17.0.11 | `java Normalize` | ✅ comments match |
| B23 | 603–619 | Temurin 17.0.11 | `java Charsets` | ✅ comments match |
| B24 | 633–637 | check_mermaid.py | render | ✅ renders |
| B25–B27 | 641–673 | Temurin 17.0.11 | `java [-XX:-CompactStrings] Ids` + `jcmd <pid> GC.class_histogram` | ✅ shown lines are from these runs (counts vary by a few instances between runs) |
| B28 | 685–689 | Temurin 17.0.11 | `Ids` with `.intern()` + `jcmd <pid> VM.stringtable` | ✅ |
| B29–B31 | 695–731 | Temurin 17.0.11 | `java -XX:+UseG1GC [-XX:+UseStringDeduplication] Dedup` + `jcmd <pid> GC.class_histogram` | ✅ |
| B32–B33 | 753–787 | Temurin 17.0.11 | `java Locales` | ✅ exact |
| B34–B35 | 795–821 | Temurin 17.0.11 | `java Decode` | ✅ exact |

Note for re-runs: the examples use `\u` escapes, not raw non-ASCII characters, so they compile with the default `javac` encoding of any platform (on this Windows machine it is not UTF-8).

## Questions: questions.md

Blind solve: a subagent with the keys and explanations stripped answered all 17, with sources and runs on JDK 17.0.11. `check_questions.mjs`: 0 errors; it runs the 5 `output` programs and compares them with the keys (all match). Points: junior 16, middle 16, senior 16; 3 interview-pool items (one per level).

| Q | Blind solve | Key | Distractors | Explanations | Verdict | Note |
|---|-------------|-----|-------------|--------------|---------|------|
| ignored-result | output | ✅ | n/a | ✅ | ✅ | executed |
| currency-check-fails | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | advisory: length cue |
| split-version | output | ✅ | n/a | ✅ | ✅ | executed |
| concat-order | output | ✅ | n/a | ✅ | ✅ | executed |
| text-block-letter | output | ✅ | n/a | ✅ | ✅ | executed |
| explain-immutability | open | checklist ✅ | n/a | ✅ | ✅ | |
| pool-which-true | a, b, d | a, b, d ✅ | c ✅ e ✅ | ✅ | ✅ | each line executed |
| javac-concat-bytecode | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | `javap -v` executed by the blind solver |
| emoji-length | 7 | 7 ✅ | n/a | ✅ | ✅ | executed |
| mojibake-zurich | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | ISO-8859-1 and windows-1252 both give `ZÃ¼rich` (executed) |
| text-block-closing | output | ✅ | n/a | ✅ | ✅ | executed |
| explain-string-pool | open | checklist ✅ | n/a | ✅ | ✅ | |
| dedup-what-changes | a, b | a, b ✅ | c ✅ d ✅ | ✅ | ✅ | reproduced with G1 on 17.0.11 |
| status-on-one-region | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | S35 Enum.valueOf "must match exactly"; advisory: Azerbaijani |
| replacement-chars-in-names | a (flagged) | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | fix 16 |
| one-byte-per-char | a, b | a, b ✅ | c ✅ d ✅ | ✅ | ✅ | `coder` read by reflection (executed) |
| explain-intern-vs-dedup | open | checklist ✅ | n/a | ✅ | ✅ | |

## Translations

Translation mode, 2026-10-26. Both canonical files were `verified` before the check. The repository has no commits, so `source_commit` is `null` in both translations and they were compared with the current canonical files (as verified above). Canonical changed since then: not determinable without history; the only canonical edit made during translation ("up to U+0020" → "up to and including U+0020", README.md:196, 251) was made before the final comparison, re-verified against S11 `trim()`, and the translation matches it.

Method: both translations were generated from templates in which every code block and every footnote definition is copied byte for byte from the canonical file by a script, so code cannot drift; only the two Mermaid diagrams have translated labels. Then: `extract_units.py` on all four files (README: 332 units in both, 35 code blocks, 71 footnotes); a scripted line-by-line comparison of the non-code lines (same count, same line kinds, the same footnote references in the same order on every line, the same inline code spans except `true`/`false` rendered as «истинно»/«ложен» in prose, and in questions the same option letters, ✅/❌ marks and checklist ids); a byte comparison of all code blocks (identical except the Mermaid labels); `check_mermaid.py` on README.ru.md (2 of 2 render); `check_questions.mjs`, which checks the translation's ids, option keys, marks, checklist ids and stem code against the canonical file (0 errors); and a sentence-by-sentence back-translation, checking quantifiers, modality, negation, numbers, versions and caveats.

### ru: README.ru.md

- Translated from: current README.md (`source_commit: null`). Canonical changed since then: no (see above).
- Layer headings keep the `Junior:` / `Middle:` / `Senior:` prefixes, and the level groups under «На собеседовании» and «Проверьте себя» stay `### Junior` / `### Middle` / `### Senior`.
- Footnote link texts are kept in English: they are the titles of the English sources.

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| 1 | README.ru.md:28 | ✏️ DRIFT (fixed) | among the largest entries of a heap histogram | среди самых крупных строк гистограммы | "строк" read as "strings"; fixed to «позиций» |
| 2 | README.ru.md:260 | ✏️ DRIFT (fixed) | with 2 decimals | с 2 знаками после запятой ("after the comma") | misleading in a lesson about decimal separators; fixed to «в дробной части» |
| 3 | README.ru.md:477 | ✏️ DRIFT (fixed, stylistic) | replaces it with the charset's replacement | заменяет его заменой | fixed to «значением замены, принятым в кодировке» |
| 4 | README.ru.md:778 | ✏️ DRIFT (fixed) | always name the charset | всегда указываю кодовую страницу ("code page") | wrong term; fixed to «кодировку» |

After the fixes, every sentence back-translates to the canonical meaning: ✅ FAITHFUL. Blocking findings: 0.

### ru: questions.ru.md

- Translated from: current questions.md (`source_commit: null`). Canonical changed since then: no.
- Structure: the same 17 ids in the same order, the same option keys and order, ✅/❌ marks and checklist ids (validator: 0 errors); no `yaml` blocks; 230 non-blank body lines in both (canonical without its `yaml` blocks); the 15 code blocks byte-identical; 37 footnotes with the same ids and URLs.
- Every distractor was re-read against its explanation to confirm it is exactly as wrong as in the canonical file, and every keyed option exactly as right.

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| 1 | questions.ru.md `status-on-one-region` (b) | 🔤 TERM (fixed, stylistic) | mojibake | «кракозябры» | colloquial; fixed to «искажённый текст (mojibake)», added to the glossary |

After the fix: ✅ FAITHFUL. Blocking findings: 0.

### Terminology (ru)

`docs/glossary/ru.md` was used for existing terms (константное выражение, константная переменная, регион, дамп кучи, гистограмма кучи/классов). New rows added (alphabetically, rows only): bootstrap method → bootstrap-метод; charset → кодировка (charset); class histogram → гистограмма классов; code point → кодовая точка; code unit → кодовая единица; compact strings → компактные строки; default charset → кодировка по умолчанию; escape sequence → escape-последовательность; immutable → неизменяемый; incidental white space → несущественные пробелы; interning → интернирование; locale → локаль; malformed input → некорректные входные данные; mojibake → искажённый текст (mojibake); permanent generation → постоянное поколение; string deduplication → дедупликация строк; string literal → строковый литерал; string pool → пул строк; supplementary character → дополнительный символ; surrogate pair → суррогатная пара; text block → текстовый блок; unmappable character → неотображаемый символ; white space → пробельные символы.

### Advisories (translations)

- "compressed references" (README.md:658) is rendered «сжатые ссылки»; the glossary has «сжатые указатели (compressed oops)» for the flag name. The English text does not use the flag name, so the literal rendering was kept.

## Sources consulted

All accessed 2026-10-26. Tier 1 unless noted. Pages were downloaded with `curl` and searched as text.

1. S4 [Formatter (SE 21 API): syntax, flags, Number Localization Algorithm](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Formatter.html)
2. S5 [JLS SE 21 Chapter 3: §3.1, §3.10.5, §3.10.6, §3.10.7](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html)
3. S6 [JLS SE 21 §4.12.4](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4); S6b [JLS SE 21 §5.1.11](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.11)
4. S7 [JLS SE 21 Chapter 15: §15.12.4.4, §15.18.1, §15.21.3, §15.29](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html)
5. S8 [JLS SE 21 §17.5, Example 17.5-2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.5)
6. S9 [JCA Reference Guide (SE 21): Using Password-Based Encryption](https://docs.oracle.com/en/java/javase/21/security/java-cryptography-architecture-jca-reference-guide.html)
7. S10 [CharsetDecoder (SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/charset/CharsetDecoder.html); CharsetEncoder for the encoder replacement
8. S11 [String (SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html): class description and the methods cited
9. S12 [Character (SE 21 API): Unicode Character Representations, isWhitespace(int), charCount](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Character.html)
10. S13 [JEP 192: String Deduplication in G1](https://openjdk.org/jeps/192)
11. S14 [JEP 254: Compact Strings](https://openjdk.org/jeps/254)
12. S16 [JEP 280: Indify String Concatenation](https://openjdk.org/jeps/280)
13. S17 [JEP 400: UTF-8 by Default](https://openjdk.org/jeps/400)
14. S18 [JEP 378: Text Blocks](https://openjdk.org/jeps/378)
15. S19 [Java SE 7 Release Notes: Features and Enhancements (RFE 6693236)](https://www.oracle.com/java/technologies/javase/jdk7-relnotes.html)
16. S20 [JDK 23 Release Notes (String Templates)](https://www.oracle.com/java/technologies/javase/23-relnote-issues.html); S20b [JDK 18 Release Notes (string deduplication in ZGC, SerialGC, ParallelGC)](https://www.oracle.com/java/technologies/javase/18-relnote-issues.html)
17. S21 [StringBuilder (SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StringBuilder.html)
18. S22 [JEP 430: String Templates (Preview)](https://openjdk.org/jeps/430)
19. S23 [JEP 465: String Templates (Third Preview), Withdrawn](https://openjdk.org/jeps/465)
20. S24 [java (JDK 17): Advanced Runtime Options, `-XX:-CompactStrings`](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-runtime-options-for-java)
21. S25 [java (JDK 17): Advanced Garbage Collection Options, `-XX:+UseStringDeduplication`, `-XX:StringDeduplicationAgeThreshold`](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-garbage-collection-options-for-java)
22. S26 [Charset.defaultCharset() (SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/charset/Charset.html#defaultCharset())
23. S27 [OpenJDK jdk17u `String.java`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/String.java)
24. S28 [jcmd (JDK 21): GC.class_histogram, GC.heap_dump, VM.stringtable](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html#commands-for-jcmd)
25. S29 [Locale (SE 21 API): ROOT, setDefault(Locale)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Locale.html)
26. S30 [Normalizer](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/text/Normalizer.html) and [Pattern](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/regex/Pattern.html) (SE 21 API)
27. S31 [Objects.equals (SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#equals(java.lang.Object,java.lang.Object))
28. S32 [StringConcatFactory (SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/StringConcatFactory.html)
29. S33 [JDK 9 project page (JEP list)](https://openjdk.org/projects/jdk9/)
30. S34 [com.sun.management.ThreadMXBean (SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html#getCurrentThreadAllocatedBytes())
31. S35 [Enum.valueOf (SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#valueOf(java.lang.Class,java.lang.String))
