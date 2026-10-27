---
topic: java.basics.strings
lang: en
schema: 1
verification:
  status: verified
  checked_at: 2026-10-26
  checked_by: [verify-content]
---

# Questions: Strings and text

> Answer each question before you open **Answer**. The questions go from junior to senior level, like the lesson.

## `ignored-result` A status that does not change

What does this program print?

```java
import java.util.Locale;

public class Main {
    public static void main(String[] args) {
        String status = " paid ";
        status.strip();
        status.toUpperCase(Locale.ROOT);
        System.out.println("[" + status + "]");
        status = status.strip().toUpperCase(Locale.ROOT);
        System.out.println("[" + status + "]");
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
[ paid ]
[PAID]
```

Strings are immutable: `strip()` and `toUpperCase()` return new strings and leave `status` as it was.[^string-class] The first two calls throw their results away; only the assignment on the second-to-last line makes `status` refer to the new string.

```yaml
type: output
answer: |
  [ paid ]
  [PAID]
points: 2
level: junior
bloom: apply
difficulty: 1
themes: [string-immutability]
```

</details>

## `currency-check-fails` The test passes, production does not

A payment service has this check:

<!-- snippet -->
```java
static boolean isEuro(String currency) {
    return currency == "EUR";
}
```

The unit test `isEuro("EUR")` passes. In production, `currency` comes from a parsed JSON request, a debugger shows its value as exactly the three characters `EUR`, and `isEuro` returns `false`. What is the cause, and what is the fix?

- (a) `==` compares references; the literal in the test is the same pooled object as the literal in the method, the parsed value is another object. Use `"EUR".equals(currency)`
- (b) The parsed value contains invisible white space around the code; call `currency.strip()` before comparing with `==`
- (c) Strings parsed from JSON are stored in UTF-8, literals in UTF-16, so `==` sees different bytes; convert the value with `getBytes` first
- (d) `==` on strings compares only their hash codes, and the hash code of a parsed string is computed later; call `currency.hashCode()` first

<details>
<summary>Answer</summary>

- (a) ✅ `==` is `true` only when both operands refer to the same object, and distinct `String` objects with the same characters compare `false`.[^jls-15-21-3] Literals are interned, so the test compares one pooled object with itself; a string created at run time by a parser is a new object.[^jls-3-10-5] `equals` compares the characters, and putting the literal first also handles `null`.[^string-equals]
- (b) ❌ The debugger shows exactly three characters, and `strip()` would return yet another new object, which `==` would still not match with the literal.[^string-strip][^jls-15-21-3]
- (c) ❌ Every `String` is a sequence of UTF-16 code units, whatever bytes it was decoded from; `==` does not compare bytes or characters at all, only references.[^string-class][^jls-15-21-3]
- (d) ❌ `==` on references never calls `hashCode`; it is `true` only for the same object.[^jls-15-21-3]

```yaml
type: single
answer: a
points: 3
level: junior
bloom: analyze
difficulty: 2
themes: [string-equality, string-pool]
```

</details>

## `split-version` Splitting a version string

What does this program print?

```java
public class Main {
    public static void main(String[] args) {
        String version = "17.0.11";
        System.out.println(version.split(".").length);
        System.out.println(version.split("\\.").length);
        System.out.println("EUR,USD,,".split(",").length);
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
0
3
2
```

The argument of `split` is a regular expression, and `.` matches any character. Every character is a delimiter, all pieces are empty, and `split` without a limit discards trailing empty strings, so nothing is left. `"\\."` is an escaped dot and splits into `17`, `0` and `11`. In the last line the two empty strings at the end are discarded.[^string-split]

```yaml
type: output
answer: |
  0
  3
  2
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [string-api]
```

</details>

## `concat-order` Numbers and null in concatenation

What does this program print?

```java
public class Main {
    public static void main(String[] args) {
        int fee = 2;
        String note = null;
        System.out.println("Fee: " + fee + 3);
        System.out.println(fee + 3 + " EUR");
        System.out.println("Note: " + note);
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
Fee: 23
5 EUR
Note: null
```

`+` groups from left to right. In the first line `"Fee: " + fee` is already a string, so `3` is appended. In the second line `fee + 3` is integer addition, done before the string appears.[^jls-15-18-1] String conversion turns a `null` reference into `"null"`.[^jls-5-1-11]

```yaml
type: output
answer: |
  Fee: 23
  5 EUR
  Note: null
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [string-concatenation]
```

</details>

## `text-block-letter` A letter in a text block

What does this program print?

```java
public class Main {
    public static void main(String[] args) {
        String letter = """
            Dear %s,
              your balance is %s.
            """.formatted("Ann", "10.00");
        System.out.print(letter);
        System.out.println(letter.endsWith("\n"));
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
Dear Ann,
  your balance is 10.00.
true
```

The indentation shared by all lines, including the line with the closing `"""`, is incidental and removed; the two extra spaces before `your` are kept. The closing delimiter is on its own line, so the string ends with a line break.[^jls-3-10-6][^string-stripindent] `formatted` replaces the `%s` placeholders.[^string-formatted]

```yaml
type: output
answer: |
  Dear Ann,
    your balance is 10.00.
  true
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [text-blocks]
```

</details>

## `explain-immutability` Why is String immutable?

An interviewer asks: "Why is `String` immutable in Java, and what does that cost you?" Answer as you would in the interview, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** A `String` cannot change after it is created; methods such as `replace` return a new string. Because of that, strings can be shared safely: literals are interned in the string pool, and the same object can sit in many maps and fields. Immutable strings can be passed between threads without synchronization, and the JLS points out that security features of the language rely on strings being truly immutable. The class can also cache its hash code, which helps `HashMap` keys. The cost is that every change creates a new object, so text built step by step, for example in a loop, should use a `StringBuilder`.[^string-class][^jls-3-10-5][^jls-17-5][^string17-source][^stringbuilder]

Your answer covered:

- [i1] A string never changes; "modifying" methods return a new string
- [i2] Sharing: the string pool and safe reuse of the same object
- [i3] Thread safety and security without synchronization
- [i4] The cached hash code
- [i5] The cost: a new object per change, so use `StringBuilder` for step-by-step building

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: junior
bloom: understand
difficulty: 2
pool: interview
themes: [string-immutability, string-pool]
```

</details>

## `pool-which-true` Which comparisons are true?

<!-- snippet -->
```java
static final String CCY = "EUR";

public static void main(String[] args) {
    String id = "EUR-1";
    String n = "1";
    final String f = "1";
    // each option is printed here
}
```

Which of these lines print `true`? Select all that apply.

- (a) `System.out.println(id == (CCY + "-1"));`
- (b) `System.out.println(id == (CCY + "-" + f));`
- (c) `System.out.println(id == (CCY + "-" + n));`
- (d) `System.out.println(id == (CCY + "-" + n).intern());`
- (e) `System.out.println(id == new String("EUR-1"));`

<details>
<summary>Answer</summary>

- (a) ✅ `CCY` is a constant variable, so `CCY + "-1"` is a constant expression; it is computed at compile time and interned like the literal `"EUR-1"`.[^jls-15-29][^jls-3-10-5]
- (b) ✅ `f` is `final` and initialized with a literal, so it is a constant variable too, and the whole expression is a constant expression.[^jls-15-29]
- (c) ❌ `n` is not `final`, so the concatenation happens at run time and creates a new `String`.[^jls-15-18-1][^jls-3-10-5]
- (d) ✅ `intern()` returns the pooled string equal to the result, which is the object `id` refers to.[^string-intern]
- (e) ❌ `new String` creates a copy, a new object.[^string-new-string]

```yaml
type: multi
answer: [a, b, d]
scoring: partial
points: 3
level: middle
bloom: apply
difficulty: 3
themes: [string-pool, string-equality]
```

</details>

## `javac-concat-bytecode` What does javac generate for +?

With JDK 17's `javac` and default options, you compile:

<!-- snippet -->
```java
String line = id + ";" + amount + ";" + currency;   // id, currency: String; amount: long
```

What does the bytecode for the right-hand side do?

- (a) It makes one `invokedynamic` call; its bootstrap method in `StringConcatFactory` creates the concatenation code at run time, and only `id`, `amount` and `currency` are passed as arguments
- (b) It creates a `StringBuilder`, calls `append` five times and then `toString`
- (c) It loads one string constant that javac computed at compile time
- (d) It calls `String.concat` four times, creating an intermediate string at each step

<details>
<summary>Answer</summary>

- (a) ✅ Since JDK 9, javac translates concatenation into an `invokedynamic` call bootstrapped by `StringConcatFactory`; the constant parts go into a recipe, so only the variable values are passed. `javap -c` on JDK 17 shows `makeConcatWithConstants`.[^jep280][^concat-factory]
- (b) ❌ That is how javac compiled concatenation before JDK 9, the translation JEP 280 replaced.[^jep280]
- (c) ❌ Only constant expressions are computed at compile time, and `id`, `amount` and `currency` are not constant variables.[^jls-15-29]
- (d) ❌ javac does not translate `+` into `String.concat` calls; with JDK 17 it emits one `invokedynamic`.[^jep280]

```yaml
type: single
answer: a
points: 2
level: middle
bloom: understand
difficulty: 3
themes: [string-concatenation]
```

</details>

## `emoji-length` How long is this string?

<!-- snippet -->
```java
String s = "Pay " + new String(Character.toChars(0x1F4B3)) + "!";   // U+1F4B3 CREDIT CARD
```

What does `s.length()` return?

<details>
<summary>Answer</summary>

**Answer:** 7.

`"Pay "` has 4 `char`s and `"!"` has 1. U+1F4B3 is above U+FFFF, so it is a supplementary character and takes two `char` values, a surrogate pair. `length()` counts UTF-16 code units: 4 + 2 + 1 = 7, while `codePointCount` would return 6.[^jls-3-1][^string-length][^string-codepointcount]

```yaml
type: numeric
answer: 7
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [unicode]
```

</details>

## `mojibake-zurich` Two characters instead of one

A partner's report shows the city `Zürich` as `ZÃ¼rich`: the `ü` became the two characters `Ã¼`, and everything else is intact. Which explanation produces exactly this result?

- (a) The text was encoded in UTF-8, where `ü` is two bytes, and the bytes were decoded as ISO-8859-1 or windows-1252, where each byte is one character
- (b) The text was encoded in ISO-8859-1 and decoded as UTF-8, so the byte of `ü` was replaced
- (c) Compact strings cannot store `ü` in one byte, so the JVM split it into two characters
- (d) `substring` cut a surrogate pair in half, and each half became a separate character

<details>
<summary>Answer</summary>

- (a) ✅ `ü` takes two bytes in UTF-8 and one in ISO-8859-1. Decoding the two UTF-8 bytes with a one-byte charset turns each byte into its own character, which here are `Ã` and `¼`.[^jep400][^string-new-bytes]
- (b) ❌ The opposite mistake gives a different symptom: the single byte `0xFC` is not valid UTF-8, and `new String(bytes, UTF_8)` replaces it with U+FFFD, one replacement character.[^string-new-bytes][^charset-decoder]
- (c) ❌ `ü` (U+00FC) is a Latin-1 character, which compact strings store in one byte; and the internal storage never changes the characters a string holds.[^jep254]
- (d) ❌ `ü` is U+00FC, a single `char`; surrogate pairs exist only for characters above U+FFFF.[^jls-3-1]

```yaml
type: single
answer: a
points: 3
level: middle
bloom: analyze
difficulty: 3
themes: [charsets]
```

</details>

## `text-block-closing` Where is the closing delimiter?

What does this program print? (Spaces are replaced with dots.)

```java
public class Main {
    public static void main(String[] args) {
        String codes = """
                EUR
              USD
              """;
        System.out.print(codes.replace(' ', '.'));
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
..EUR
USD
```

The incidental white space removed is the smallest indentation among the non-blank lines and the line of the closing delimiter: here 14 spaces, from `USD` and the closing `"""`. `EUR` has 16, so 2 spaces stay.[^string-stripindent][^jls-3-10-6]

```yaml
type: output
answer: |
  ..EUR
  USD
points: 2
level: middle
bloom: apply
difficulty: 3
themes: [text-blocks]
```

</details>

## `explain-string-pool` Explain the string pool

An interviewer asks: "What is the string pool? How does a string get into it, and when is `==` true for two strings?" Answer, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** The pool is a set of unique `String` instances maintained by the `String` class. Every string literal and every string-valued constant expression is interned, so the same literal always refers to the same object, even across classes. A constant expression may use `final` variables initialized with constants, so `PREFIX + "1"` with a `final` `PREFIX` is pooled too. Strings computed at run time, by concatenation with non-constant values, parsing or `new String`, are new objects outside the pool unless you call `intern()`, which returns the pooled equal string. So `==` is true for two strings only when both refer to the same object, for example two literals or two interned strings; to compare contents you use `equals`.[^string-intern][^jls-3-10-5][^jls-15-29][^jls-15-21-3]

Your answer covered:

- [i1] Literals and constant expressions are interned automatically
- [i2] Constant expressions include `final` variables initialized with constants
- [i3] Run-time strings are new objects; `intern()` returns the pooled instance
- [i4] `==` compares references; contents are compared with `equals`

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1}
level: middle
bloom: understand
difficulty: 3
pool: interview
themes: [string-pool, string-equality]
```

</details>

## `dedup-what-changes` Turning on string deduplication

A service on JDK 17 with G1 holds about 4 million `java.lang.String` objects and 4 million `byte[]` arrays in its heap, according to `jcmd <pid> GC.class_histogram`. Almost all of them are the values of `status` and `currency` fields parsed from JSON: a dozen distinct values, each repeated many times. The strings live for hours. You restart the service with `-XX:+UseStringDeduplication`. Which statements are true? Select all that apply.

- (a) After some collections, most of the `byte[]` instances are gone, because equal strings now share one array
- (b) The number of `java.lang.String` instances stays about the same
- (c) Deduplication only finds strings that were interned with `intern()` first
- (d) Each string is deduplicated at the moment it is created, before the parser returns it

<details>
<summary>Answer</summary>

- (a) ✅ Deduplication makes `String` objects with equal contents point to one shared array, and the old arrays become garbage.[^jep192][^java-dedup]
- (b) ✅ It never replaces the `String` objects themselves, because that would be visible to code relying on their identity; only the arrays are shared.[^jep192]
- (c) ❌ Deduplication works on any `String` objects the collector visits; it needs no code changes. Interned strings are already shared without it.[^jep192][^string-intern]
- (d) ❌ Candidates are selected during collections, once they reach the age threshold (3 by default) or are promoted to an old region, and a background thread processes them.[^java-dedup][^jep192]

```yaml
type: multi
answer: [a, b]
scoring: partial
points: 3
level: senior
bloom: analyze
difficulty: 3
themes: [string-memory, string-pool]
```

</details>

## `status-on-one-region` An enum lookup fails in one region

Payment statuses arrive as lowercase strings and are mapped with `PaymentStatus.valueOf(status.toUpperCase())`. The code has run for years. After the service is deployed to new hosts in another region, only those hosts log:

```text
java.lang.IllegalArgumentException: No enum constant com.example.PaymentStatus.FAİLED
```

What is the cause?

- (a) `toUpperCase()` uses the default locale, which on the new hosts is Turkish, where the uppercase of `i` is `İ` with a dot, so `"failed"` becomes `"FAİLED"`
- (b) The JSON body is decoded with the platform charset on the new hosts, and the ASCII letter `i` is corrupted during decoding
- (c) `Enum.valueOf` compares names using the collation of the default locale, which differs on the new hosts
- (d) The JVM on the new hosts runs without compact strings, so the letter `i` is stored as two bytes and no longer matches

<details>
<summary>Answer</summary>

- (a) ✅ `toUpperCase()` without arguments uses the default locale, which the JVM takes from the host environment, and the Turkish mapping of `i` is `İ` (U+0130). The fix is `toUpperCase(Locale.ROOT)`.[^string-touppercase-locale][^string-tolowercase][^locale-setdefault][^locale-root]
- (b) ❌ The message shows the right letters except one that was correctly uppercased by different rules. A wrong charset would produce replacement characters or mojibake, not a locale-specific capital letter.[^string-new-bytes][^jep400]
- (c) ❌ `valueOf` requires the name to match an enum constant's identifier exactly; it does not use a locale.[^enum-valueof]
- (d) ❌ The internal storage of a string never changes its characters or the result of comparisons.[^jep254][^java-compactstrings]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 3
themes: [locale]
```

</details>

## `replacement-chars-in-names` Strange characters in imported names

A nightly job imports customer names from a partner's file with `new String(bytes, StandardCharsets.UTF_8)`. Names with umlauts arrive with U+FFFD (shown as `�`) instead of the umlaut, and the logs show no errors. The partner confirms the file is ISO-8859-1. Which statement is correct?

- (a) The constructor silently replaces malformed input with U+FFFD; decode the file with `StandardCharsets.ISO_8859_1`
- (b) The constructor threw `MalformedInputException`, and a `catch` block in the job swallowed it; log the exception to see the cause
- (c) The JVM stores names in Latin-1 because of compact strings, so umlauts are lost; start it with `-XX:-CompactStrings`
- (d) Starting the JVM with `-Dfile.encoding=UTF-8` makes the constructor decode the file correctly

<details>
<summary>Answer</summary>

- (a) ✅ `String(byte[], Charset)` always replaces malformed input and unmappable characters with the charset's replacement, and a decoder's replacement is U+FFFD, so the job sees no error. Decoding with the charset the file was written in fixes it. Where wrong input must fail a job, decode with a `CharsetDecoder` of a charset that can detect it, such as UTF-8: its default action is to report errors, so `decode` throws `MalformedInputException`.[^string-new-bytes][^charset-decoder][^charset-decoder-decode]
- (b) ❌ This constructor does not throw on malformed input; it replaces it.[^string-new-bytes]
- (c) ❌ Latin-1 contains the umlauts, and compact strings never change a string's characters; the damage happened while decoding.[^jep254]
- (d) ❌ The charset is passed explicitly, so the default charset plays no part, and the bytes are ISO-8859-1, not UTF-8.[^string-new-bytes][^jep400]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 3
themes: [charsets]
```

</details>

## `one-byte-per-char` Which strings are compact?

On JDK 17 with default settings, which of these strings store one byte per character? Select all that apply.

- (a) `"EUR"`
- (b) `"Zürich"` (the `ü` is U+00FC)
- (c) `"100 €"` (the `€` is U+20AC)
- (d) `"Москва"` (Cyrillic letters)

<details>
<summary>Answer</summary>

- (a) ✅ All characters are Latin-1, so the string uses one byte per character.[^jep254][^java-compactstrings]
- (b) ✅ U+00FC is part of ISO-8859-1/Latin-1, so `Zürich` is stored with one byte per character too.[^jep254]
- (c) ❌ `€` is not in Latin-1, and one such character makes the whole string UTF-16, two bytes per character.[^java-compactstrings]
- (d) ❌ Cyrillic letters are not in Latin-1, so the string is stored in UTF-16.[^java-compactstrings]

You can see the effect in a class histogram: the `byte[]` arrays of UTF-16 strings are larger.[^jcmd]

```yaml
type: multi
answer: [a, b]
scoring: partial
points: 2
level: senior
bloom: apply
difficulty: 3
themes: [string-memory, unicode]
```

</details>

## `explain-intern-vs-dedup` Millions of duplicate strings

An interviewer says: "Our service holds millions of strings, but most are the same few status and currency codes. Would you use `intern()` or string deduplication, and why?" Answer, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** First I would confirm it with a class histogram: `String` and `byte[]` counts in the millions. Deduplication (`-XX:+UseStringDeduplication`, G1 on JDK 17, also other collectors since JDK 18) needs no code change: during collections it makes equal strings share one array, but every `String` object stays, and only strings that survive long enough are processed. `intern()` returns one canonical `String`, so the duplicate objects disappear too, but it has to be called where the values are created, it costs a table lookup each time, and it pays off only for values that repeat: interning unique values such as IDs only grows the string table. For a dozen codes I would intern them, or map them to an enum or a small map of canonical values, at the parser; deduplication is the no-code-change option when the duplicates come from many places. Then I would measure again with the histogram.[^jcmd][^jep192][^java-dedup][^jdk18-rn][^string-intern]

Your answer covered:

- [i1] Measure first, with a class histogram (`jcmd GC.class_histogram`)
- [i2] Deduplication shares only the arrays; the `String` objects stay
- [i3] Deduplication needs no code change and works on strings that survive collections
- [i4] `intern()` removes duplicate objects but must be called at creation and only helps for repeating values
- [i5] A decision for this case, with a re-measurement afterwards

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: senior
bloom: evaluate
difficulty: 4
pool: interview
themes: [string-memory, string-pool]
```

</details>

[^string-class]: [String (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#class-description)
[^string-equals]: [String.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#equals(java.lang.Object))
[^string-strip]: [String.strip() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#strip())
[^string-split]: [String.split(String, int) and split(String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#split(java.lang.String,int))
[^string-formatted]: [String.formatted(Object...) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#formatted(java.lang.Object...))
[^string-stripindent]: [String.stripIndent() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#stripIndent())
[^string-intern]: [String.intern() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#intern())
[^string-new-string]: [String(String) constructor (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#%3Cinit%3E(java.lang.String))
[^string-length]: [String.length() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#length())
[^string-codepointcount]: [String.codePointCount(int, int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#codePointCount(int,int))
[^string-new-bytes]: [String(byte[], Charset) constructor (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#%3Cinit%3E(byte%5B%5D,java.nio.charset.Charset))
[^string-tolowercase]: [String.toLowerCase() (Java SE 21 API): API Note](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#toLowerCase())
[^string-touppercase-locale]: [String.toUpperCase(Locale) (Java SE 21 API): table of locale-sensitive mappings](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#toUpperCase(java.util.Locale))
[^string17-source]: [OpenJDK jdk17u, `String.java`: fields `value`, `coder`, `hash`, `hashIsZero` and `hashCode()`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/String.java)
[^stringbuilder]: [StringBuilder (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StringBuilder.html)
[^locale-root]: [Locale.ROOT (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Locale.html#ROOT)
[^locale-setdefault]: [Locale.setDefault(Locale) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Locale.html#setDefault(java.util.Locale))
[^enum-valueof]: [Enum.valueOf(Class, String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#valueOf(java.lang.Class,java.lang.String))
[^charset-decoder]: [CharsetDecoder (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/charset/CharsetDecoder.html)
[^charset-decoder-decode]: [CharsetDecoder.decode(ByteBuffer) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/charset/CharsetDecoder.html#decode(java.nio.ByteBuffer))
[^concat-factory]: [StringConcatFactory (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/StringConcatFactory.html)
[^jls-3-1]: [Java Language Specification, Java SE 21, §3.1 Unicode](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.1)
[^jls-3-10-5]: [Java Language Specification, Java SE 21, §3.10.5 String Literals](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.10.5)
[^jls-3-10-6]: [Java Language Specification, Java SE 21, §3.10.6 Text Blocks](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.10.6)
[^jls-5-1-11]: [Java Language Specification, Java SE 21, §5.1.11 String Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.11)
[^jls-15-18-1]: [Java Language Specification, Java SE 21, §15.18.1 String Concatenation Operator +](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.1)
[^jls-15-21-3]: [Java Language Specification, Java SE 21, §15.21.3 Reference Equality Operators == and !=](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.3)
[^jls-15-29]: [Java Language Specification, Java SE 21, §15.29 Constant Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.29)
[^jls-17-5]: [Java Language Specification, Java SE 21, §17.5 final Field Semantics, Example 17.5-2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.5)
[^java-compactstrings]: [JDK 17 Tool Specifications: java, Advanced Runtime Options (`-XX:-CompactStrings`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-runtime-options-for-java)
[^java-dedup]: [JDK 17 Tool Specifications: java, Advanced Garbage Collection Options (`-XX:+UseStringDeduplication`, `-XX:StringDeduplicationAgeThreshold`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-garbage-collection-options-for-java)
[^jcmd]: [JDK 21 Tool Specifications: jcmd, Commands for jcmd (`GC.class_histogram`, `GC.heap_dump`, `VM.stringtable`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html#commands-for-jcmd)
[^jep192]: [JEP 192: String Deduplication in G1 (JDK 8u20)](https://openjdk.org/jeps/192)
[^jep254]: [JEP 254: Compact Strings (JDK 9)](https://openjdk.org/jeps/254)
[^jep280]: [JEP 280: Indify String Concatenation (JDK 9)](https://openjdk.org/jeps/280)
[^jep400]: [JEP 400: UTF-8 by Default (JDK 18)](https://openjdk.org/jeps/400)
[^jdk18-rn]: [JDK 18 Release Notes: ZGC, SerialGC and ParallelGC support string deduplication](https://www.oracle.com/java/technologies/javase/18-relnote-issues.html)
