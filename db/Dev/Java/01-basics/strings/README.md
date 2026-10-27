---
id: java.basics.strings
title: "Strings and text"
lang: en
track: Dev/Java
module: 01-basics
order: 40
level: junior
levels: [junior, middle, senior]
interview_relevance: high
optional: false
outcomes:
  junior:
    - "Explain why String is immutable and what the string pool is"
    - "Compare strings correctly"
    - "Build strings with StringBuilder and text blocks"
  middle:
    - "Predict when == is true for two strings, using constant expressions and intern()"
    - "Explain how javac compiles + and when a StringBuilder makes a difference"
    - "Handle Unicode and charsets correctly: char vs code point, explicit charsets for bytes"
  senior:
    - "Estimate what strings cost in memory and read a heap histogram"
    - "Choose between intern() and string deduplication for duplicate strings"
    - "Diagnose locale and charset bugs that appear only on some servers"
prerequisites:
  - java.basics.variables-and-types
tags: [string, immutability, string-pool, stringbuilder, text-blocks, unicode, charsets, compact-strings]
applies_to: "Java SE 17+ (examples run on JDK 17 HotSpot; changes up to JDK 25 are noted)"
estimated_minutes: 35
sources:
  - id: jdk21-api-string
    title: "Java SE 21 API: java.lang.String"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html
    tier: 1
  - id: jdk21-api-stringbuilder
    title: "Java SE 21 API: java.lang.StringBuilder"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StringBuilder.html
    tier: 1
  - id: jdk21-api-character
    title: "Java SE 21 API: java.lang.Character"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Character.html
    tier: 1
  - id: jdk21-api-other
    title: "Java SE 21 API: Objects, Locale, Formatter, Normalizer, Pattern, Charset, CharsetDecoder, StringConcatFactory, ThreadMXBean"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/index.html
    tier: 1
  - id: jls-21-ch3
    title: "The Java Language Specification, Java SE 21: Chapter 3, Lexical Structure"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html
    tier: 1
  - id: jls-21-ch4
    title: "The Java Language Specification, Java SE 21: Chapter 4, Types, Values, and Variables"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html
    tier: 1
  - id: jls-21-ch5
    title: "The Java Language Specification, Java SE 21: Chapter 5, Conversions and Contexts"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html
    tier: 1
  - id: jls-21-ch15
    title: "The Java Language Specification, Java SE 21: Chapter 15, Expressions"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html
    tier: 1
  - id: jls-21-ch17
    title: "The Java Language Specification, Java SE 21: Chapter 17, Threads and Locks"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html
    tier: 1
  - id: jdk21-tools
    title: "Java Development Kit Version 21 Tool Specifications: java, jcmd"
    url: https://docs.oracle.com/en/java/javase/21/docs/specs/man/index.html
    tier: 1
  - id: jdk17-java
    title: "Java Development Kit Version 17 Tool Specifications: java"
    url: https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html
    tier: 1
  - id: jdk17u-string
    title: "OpenJDK jdk17u source: java/lang/String.java"
    url: https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/String.java
    tier: 1
  - id: jca-guide
    title: "Java SE 21 Security Developer's Guide: Java Cryptography Architecture (JCA) Reference Guide"
    url: https://docs.oracle.com/en/java/javase/21/security/java-cryptography-architecture-jca-reference-guide.html
    tier: 1
  - id: jep-192
    title: "JEP 192: String Deduplication in G1"
    url: https://openjdk.org/jeps/192
    tier: 1
  - id: jep-254
    title: "JEP 254: Compact Strings"
    url: https://openjdk.org/jeps/254
    tier: 1
  - id: jep-280
    title: "JEP 280: Indify String Concatenation"
    url: https://openjdk.org/jeps/280
    tier: 1
  - id: jep-378
    title: "JEP 378: Text Blocks"
    url: https://openjdk.org/jeps/378
    tier: 1
  - id: jep-400
    title: "JEP 400: UTF-8 by Default"
    url: https://openjdk.org/jeps/400
    tier: 1
  - id: jep-430
    title: "JEP 430: String Templates (Preview)"
    url: https://openjdk.org/jeps/430
    tier: 1
  - id: jep-465
    title: "JEP 465: String Templates (Third Preview), withdrawn"
    url: https://openjdk.org/jeps/465
    tier: 1
  - id: jdk7-relnotes
    title: "Java SE 7 Release Notes: Features and Enhancements"
    url: https://www.oracle.com/java/technologies/javase/jdk7-relnotes.html
    tier: 1
  - id: jdk18-relnotes
    title: "JDK 18 Release Notes"
    url: https://www.oracle.com/java/technologies/javase/18-relnote-issues.html
    tier: 1
  - id: jdk23-relnotes
    title: "JDK 23 Release Notes"
    url: https://www.oracle.com/java/technologies/javase/23-relnote-issues.html
    tier: 1
verification:
  status: verified
  checked_at: 2026-10-26
  checked_by: [verify-content]
---

# Strings and text

> **Why it matters:** account numbers, currency codes, JSON bodies and log lines are all strings, so string bugs reach every layer of a service. A junior needs to compare and build strings correctly from the first day. A middle developer needs to know what `==`, `+` and `char` really do to debug strange comparisons and broken text. A senior engineer meets strings among the largest entries of a heap histogram, and as bugs that appear only on servers with another locale or charset.

## TL;DR

- A `String` is an immutable sequence of UTF-16 code units: no method changes it, and methods such as `strip()` or `replace()` return a new string.[^string-class][^jls-3-1]
- Compare contents with `equals`. `==` compares references: it is `true` only for the same object, for example two literals, which the JVM shares through the string pool.[^jls-15-21-3][^jls-3-10-5]
- Build text with `+` for a few pieces, `StringBuilder` in loops, `String.format` or `formatted` for templates, and text blocks (Java 15) for multi-line text.[^jls-15-18-1][^stringbuilder][^string-formatted][^jep378]
- `length()` counts `char` values, not characters: a character above U+FFFF, such as the emoji U+1F4B3, takes two. Converting between strings and bytes always uses a charset, so name it.[^string-length][^character-unicode][^string-new-bytes]
- Since Java 9, a string that contains only Latin-1 characters stores one byte per character (compact strings). G1 can also deduplicate the arrays of equal strings.[^jep254][^java-dedup]
- Case mapping and `String.format` use the default locale unless you pass one, so `toUpperCase()` and `"%.2f"` can give different results on different servers.[^string-tolowercase][^string-format]

## Junior: working with `String`

### A string never changes

A `String` represents a sequence of characters, and every string literal such as `"EUR"` is an instance of the class `String`.[^string-class] The API documentation states the most important rule in one line: strings are constant, their values cannot be changed after they are created.[^string-class]

So a method that seems to change a string returns a new one, and the original stays as it was. Forgetting to use the result is a classic bug:

```java title="Immutable.java"
import java.util.Locale;

public class Immutable {
    public static void main(String[] args) {
        String iban = " de89 3704 0044 0532 0130 00 ";
        iban.strip();                              // result thrown away
        System.out.println("[" + iban + "]");

        String normalized = iban.strip().replace(" ", "").toUpperCase(Locale.ROOT);
        System.out.println("[" + normalized + "]");
        System.out.println(normalized.length());
    }
}
```

Output:

```text
[ de89 3704 0044 0532 0130 00 ]
[DE89370400440532013000]
22
```

`Locale.ROOT` makes the case conversion independent of the server's language settings; the senior part shows what goes wrong without it.[^locale-root]

Immutability gives three things you rely on every day:

- **Sharing.** Because `String` objects are immutable, they can be shared.[^string-class] The same object can be stored in a map, passed to a method and kept in a field, and nobody can change it behind your back.
- **Thread safety.** A string can be passed between threads without synchronization. The Java Language Specification uses `String` as its example: security features of the language depend on strings being seen as truly immutable, even by code that passes them between threads with a data race.[^jls-17-5]
- **A cached hash code.** `String.hashCode()` is a formula over the characters,[^string-hashcode] and in JDK 17 the `String` class caches the result in a field after the first call, so the hash code of a string used as a `HashMap` key is computed only once.[^string17-source]

For text that you do need to change step by step there is a mutable class, `StringBuilder` (below).[^stringbuilder]

### The everyday methods

Positions in a string are counted from 0. The most used methods:[^string-class]

| Method | Returns |
|--------|---------|
| `length()` | the number of `char` values (UTF-16 code units) in the string[^string-length] |
| `charAt(i)` | the `char` at index `i`, from `0` to `length() - 1`[^string-charat] |
| `substring(begin, end)` | the part from `begin` (inclusive) to `end` (exclusive), so its length is `end - begin`[^string-substring] |
| `indexOf(x)`, `lastIndexOf(x)` | the index of the first or last occurrence, or `-1` if there is none[^string-indexof] |
| `startsWith(p)`, `endsWith(s)`, `contains(s)` | `true` or `false`[^string-class] |
| `isEmpty()`, `isBlank()` | `true` if the length is 0; `true` if the string is empty or has only white space (Java 11)[^string-isblank] |
| `strip()`, `trim()` | the string without leading and trailing white space (`strip`, Java 11) or without characters up to and including U+0020 (`trim`)[^string-strip][^string-trim] |
| `replace(target, replacement)` | every occurrence of a literal text replaced[^string-replace] |
| `replaceAll(regex, replacement)`, `split(regex)` | every match replaced; the parts between the matches. In both, the first argument is a **regular expression**[^string-replaceall][^string-split] |
| `String.join(delimiter, parts…)`, `repeat(n)` | the parts joined with a delimiter; the string repeated `n` times (Java 11)[^string-join][^string-repeat] |

```java title="Basics.java"
public class Basics {
    public static void main(String[] args) {
        String ref = "PAY-2024-000123";
        System.out.println(ref.length());            // 15
        System.out.println(ref.charAt(0));           // P
        System.out.println(ref.substring(4, 8));     // 2024
        System.out.println(ref.substring(9));        // 000123
        System.out.println(ref.indexOf('-'));        // 3
        System.out.println(ref.lastIndexOf('-'));    // 8
        System.out.println(ref.indexOf("EUR"));      // -1
        System.out.println(ref.startsWith("PAY-"));  // true
        System.out.println(ref.contains("2024"));    // true
        System.out.println("   ".isEmpty() + " " + "   ".isBlank());  // false true
        System.out.println(String.join("|", "EUR", "USD", "GBP"));   // EUR|USD|GBP
        System.out.println("=".repeat(5));           // =====
    }
}
```

Two families of methods surprise people. `split` and `replaceAll` take a regular expression, where `.` means "any character". And `split` with no limit drops empty strings at the end, while a negative limit keeps them:[^string-split][^string-replaceall]

```java title="Split.java"
import java.util.Arrays;

public class Split {
    public static void main(String[] args) {
        System.out.println(Arrays.toString("10.50".split(".")));
        System.out.println(Arrays.toString("10.50".split("\\.")));
        System.out.println(Arrays.toString("EUR;USD;;".split(";")));
        System.out.println(Arrays.toString("EUR;USD;;".split(";", -1)));
        System.out.println("[" + "1.000.000".replace(".", "") + "]");
        System.out.println("[" + "1.000.000".replaceAll(".", "") + "]");
    }
}
```

Output:

```text
[]
[10, 50]
[EUR, USD]
[EUR, USD, , ]
[1000000]
[]
```

`"10.50".split(".")` matches every character, so every piece is empty, and the empty pieces at the end are removed: nothing is left. Escape the dot (`"\\."`) or use `replace`, which treats its argument literally.[^string-split][^string-replace]

`strip()` and `trim()` also differ. `trim()` removes characters up to and including U+0020, the ASCII space; `strip()` removes white space as defined by `Character.isWhitespace`, which includes Unicode spaces such as U+2003 EM SPACE but not the no-break spaces such as U+00A0.[^string-trim][^string-strip][^character-iswhitespace]

```java title="Strip.java"
public class Strip {
    public static void main(String[] args) {
        String emSpace = "\u2003100.00\u2003";   // EM SPACE around the amount
        String noBreak = "\u00A0100.00";            // NO-BREAK SPACE before the amount
        System.out.println(emSpace.trim().length());     // 8
        System.out.println(emSpace.strip().length());    // 6
        System.out.println(noBreak.strip().length());    // 7
        System.out.println(noBreak.replace('\u00A0', ' ').strip()); // 100.00
    }
}
```

### Comparing strings

`==` on two references is `true` only when both refer to the same object. The JLS says it outright for strings: the result is `false` for distinct `String` objects even if they contain the same characters, and contents are compared with `s.equals(t)`.[^jls-15-21-3] `equals` returns `true` when the argument is a `String` with the same sequence of characters.[^string-equals]

```java title="Compare.java"
import java.util.Objects;

public class Compare {
    public static void main(String[] args) {
        String code = "EUR";
        String sameLiteral = "EUR";
        String fromRequest = new String("EUR");          // a new object, as parsed input would be
        String built = "EU" + fromRequest.substring(2);  // computed at run time

        System.out.println(code == sameLiteral);         // true
        System.out.println(code == fromRequest);         // false
        System.out.println(code.equals(fromRequest));    // true
        System.out.println(code == built);               // false
        System.out.println(code.equals(built));          // true
        System.out.println("eur".equalsIgnoreCase(code));  // true
        System.out.println("EUR".compareTo("USD"));      // -16
        System.out.println("Zurich".compareTo("amsterdam") < 0);  // true

        String missing = null;
        System.out.println("EUR".equals(missing));       // false
        System.out.println(Objects.equals(missing, null));  // true
    }
}
```

What each comparison does:

- `equalsIgnoreCase` compares code point by code point, ignoring case. It does not take the locale into account.[^string-equalsic]
- `compareTo` orders strings by the numeric values of their `char`s and returns the difference at the first position where they differ: `'E' - 'U'` is `-16`.[^string-compareto] That is not alphabetical order for people: `'Z'` has the value 90 and `'a'` the value 97, so `"Zurich"` comes before `"amsterdam"`. For language-aware ordering the API points to `java.text.Collator`.[^string-class]
- Calling a method on `null` throws `NullPointerException`,[^jls-15-12-4-4] so put the literal first (`"EUR".equals(input)` is `false` for `null`) or use `Objects.equals(a, b)`, which is `true` when both are `null`.[^string-equals][^objects-equals]

### Literals and the string pool

Why is `code == sameLiteral` `true` above? A string literal always refers to the same instance of `String`: literals, and more generally strings that are values of constant expressions, are **interned** so that they share unique instances.[^jls-3-10-5] The shared instances are kept in a pool maintained by the `String` class.[^string-intern] The diagram shows the three variables from the example: the two literals point to one pooled object, and `new String("EUR")` creates another object with the same characters.[^jls-3-10-5][^string-new-string]

```mermaid
flowchart LR
  code["code"] --> pooled["String #quot;EUR#quot; in the pool"]
  same["sameLiteral"] --> pooled
  req["fromRequest"] --> fresh["new String object #quot;EUR#quot;"]
```

This is why `==` on strings can pass a test written with literals and then fail in production, where the strings come from a request, a file or a database. Strings computed at run time are new objects.[^jls-3-10-5] Use `equals`.

### Building strings

`+` with a `String` operand is string concatenation. The other operand is converted to a string: `null` becomes `"null"`, and an object becomes the result of its `toString()`.[^jls-15-18-1][^jls-5-1-11] `+` groups from left to right, so once the left side is a string, the numbers that follow are appended, not added (the [Operators and control flow](../operators-and-control-flow/) lesson covers evaluation order).[^jls-15-18-1]

For a string built in a loop, use a `StringBuilder`: a mutable sequence of characters whose `append` adds to the end without creating a new string each time.[^stringbuilder] It is not safe for use by several threads; its synchronized twin is `StringBuffer`, which the documentation recommends only where synchronization is needed.[^stringbuilder] For a list of values with a separator, `String.join` is shorter.[^string-join]

For text with placeholders, `String.format` takes a format string and arguments, and `formatted` (Java 15) does the same on the format string itself.[^string-format][^string-formatted]

```java title="Build.java"
import java.util.List;
import java.util.Locale;

public class Build {
    public static void main(String[] args) {
        int retries = 3;
        System.out.println("Retries: " + retries + 1);    // Retries: 31
        System.out.println("Retries: " + (retries + 1));  // Retries: 4
        System.out.println("Payer: " + null);             // Payer: null

        List<String> ids = List.of("p1", "p2", "p3");
        StringBuilder sb = new StringBuilder();
        for (String id : ids) {
            if (sb.length() > 0) {
                sb.append(", ");
            }
            sb.append(id);
        }
        System.out.println(sb);                           // p1, p2, p3
        System.out.println(String.join(", ", ids));       // p1, p2, p3

        System.out.println(String.format(Locale.ROOT, "%-5s|%9.2f|%06d", "EUR", 1234.5, 42));
        System.out.println("%s paid %d invoices".formatted("Ann", 2));
    }
}
```

Output:

```text
Retries: 31
Retries: 4
Payer: null
p1, p2, p3
p1, p2, p3
EUR  |  1234.50|000042
Ann paid 2 invoices
```

`%-5s` left-aligns the text in a field of 5 characters, `%9.2f` prints a number in a field of 9 characters with 2 decimals, and `%06d` pads an integer with zeros to 6 digits.[^formatter] Formatting money properly (`BigDecimal`, rounding, currencies) is the topic of the stage 03 lesson on numbers and money.

### Text blocks

A **text block** (final in Java 15) is a multi-line string literal: it starts with `"""` and a line break and ends with `"""`.[^jep378][^jls-3-10-6] Line breaks and double quotes can be written directly inside it (only three quotes in a row need an escape), and the indentation that only aligns the text with your code (incidental white space) is removed.[^jls-3-10-6] A `\` at the end of a line joins it with the next one.[^jls-3-10-7]

```java title="TextBlock.java"
public class TextBlock {
    public static void main(String[] args) {
        String json = """
            {
              "account": "%s",
              "amount": "%s"
            }
            """.formatted("ACC-1", "10.00");
        System.out.print(json);

        String sql = """
            SELECT id, amount \
            FROM payments \
            WHERE status = 'NEW'""";
        System.out.println(sql);
    }
}
```

Output:

```text
{
  "account": "ACC-1",
  "amount": "10.00"
}
SELECT id, amount FROM payments WHERE status = 'NEW'
```

A text block is an ordinary `String`, interned like a literal.[^jls-3-10-6] It has no placeholders of its own; use `formatted`, as above. String Templates, which would have added embedded expressions, were a preview feature in JDK 21 and JDK 22 and were then withdrawn, so JDK 23 does not include them.[^jep430][^jep465][^jdk23-rn]

## Middle: what happens under the hood

### When `==` is `true`: constant expressions and `intern()`

The pool rule is precise. Strings that are values of **constant expressions** are interned, and strings computed by concatenation at run time are newly created and therefore distinct.[^jls-3-10-5] A constant expression is built from literals, names of **constant variables** and a fixed list of operators such as `+`, with no method calls.[^jls-15-29] A constant variable is a `final` variable of primitive type or `String` initialized with a constant expression.[^jls-4-12-4] `intern()` returns the pooled string equal to its receiver, adding the receiver to the pool if no equal string is there yet, so `s.intern() == t.intern()` is `true` exactly when `s.equals(t)`.[^string-intern]

```java title="Pool.java"
public class Pool {
    static final String PREFIX = "ACC-";

    public static void main(String[] args) {
        String id = "ACC-1";
        String suffix = "1";
        final String finalSuffix = "1";

        System.out.println(id == ("ACC-" + "1"));            // true
        System.out.println(id == (PREFIX + "1"));            // true
        System.out.println(id == (PREFIX + finalSuffix));    // true
        System.out.println(id == (PREFIX + suffix));         // false
        System.out.println(id == (PREFIX + suffix).intern()); // true
        System.out.println(id == new String("ACC-1"));       // false
    }
}
```

- `"ACC-" + "1"` is computed by the compiler and treated as the literal `"ACC-1"`.[^jls-3-10-5]
- `PREFIX` and `finalSuffix` are constant variables, so the expressions with them are constant expressions too.[^jls-4-12-4][^jls-15-29]
- `suffix` is not `final`, so `PREFIX + suffix` is computed at run time and creates a new object.[^jls-15-18-1]
- `intern()` returns the pooled `"ACC-1"`, the object `id` refers to.[^string-intern]
- `new String(…)` always creates a copy; the API calls this constructor unnecessary unless an explicit copy is needed.[^string-new-string]

None of this makes `==` a good way to compare text: whether a value went through the pool depends on where it came from. The rule matters for reading code and for interview questions, and `intern()` has a production use covered in the senior part.

### What javac does with `+`

The JLS leaves the implementation of `+` to the compiler, and the `String` documentation says javac may use `StringBuffer`, `StringBuilder` or `java.lang.invoke.StringConcatFactory` depending on the JDK version.[^string-class] Since JDK 9 (JEP 280), javac compiles a concatenation into one `invokedynamic` call, whose bootstrap method in `StringConcatFactory` creates the concatenation code at run time.[^jep280][^concat-factory]

```java title="Concat.java"
public class Concat {
    static String describe(String account, long cents) {
        return account + ": " + cents + " cents";
    }

    public static void main(String[] args) {
        System.out.println(describe("ACC-1", 1050));
    }
}
```

`javap -c Concat` on JDK 17 shows no `StringBuilder` in `describe`:

<!-- snippet -->
```bash
javac Concat.java
javap -c Concat
```

Output (the `describe` method):

```text
  static java.lang.String describe(java.lang.String, long);
    Code:
       0: aload_0
       1: lload_1
       2: invokedynamic #7,  0              // InvokeDynamic #0:makeConcatWithConstants:(Ljava/lang/String;J)Ljava/lang/String;
       7: areturn
```

Only the two variables are passed; the constant parts `": "` and `" cents"` are given to the bootstrap method as a recipe, and the `long` is passed without boxing.[^jep280] JEP 280 reports that its optimized strategies perform as well as or better than the `StringBuilder` chains javac generated before, so a single expression with `+` does not need to be rewritten by hand, however many parts it has.[^jep280]

### Concatenation in a loop

A loop is different. Each `s += x` is a separate concatenation whose result is a newly created `String`,[^jls-15-18-1] and the new string holds all the characters so far. For `n` iterations that is about n²/2 characters in total. `StringBuilder` keeps one buffer and makes it larger only when it overflows.[^stringbuilder] This program measures the bytes the current thread allocates for each way of building a 20,000-character string:[^thread-alloc]

```java title="LoopConcat.java"
import java.lang.management.ManagementFactory;

public class LoopConcat {
    static final com.sun.management.ThreadMXBean THREADS =
            (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();

    public static void main(String[] args) {
        int n = 20_000;

        long before = THREADS.getCurrentThreadAllocatedBytes();
        String s = "";
        for (int i = 0; i < n; i++) {
            s += "x";
        }
        long middle = THREADS.getCurrentThreadAllocatedBytes();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            sb.append("x");
        }
        String t = sb.toString();
        long after = THREADS.getCurrentThreadAllocatedBytes();

        System.out.println(s.equals(t));
        System.out.println("+=            " + (middle - before) / 1024 + " KB");
        System.out.println("StringBuilder " + (after - middle) / 1024 + " KB");
    }
}
```

Output of one run on JDK 17.0.11 (the numbers can differ slightly between JDK builds):

```text
true
+=            196198 KB
StringBuilder 92 KB
```

About 190 MB of garbage against less than 0.1 MB, for the same result: 20,000² / 2 is 200 million bytes, which matches. Twice as many iterations mean four times as much copying.

### Text block rules

The string a text block represents is computed in three steps: line terminators are normalized to LF (`\n`), incidental white space is removed as if by `String.stripIndent()`, and then escape sequences are interpreted.[^jls-3-10-6] Three consequences:

- The indentation removed is the smallest indentation of the non-blank lines **and of the line with the closing `"""`**. Move the closing delimiter to the left to keep indentation in the string.[^string-stripindent]
- Trailing white space on each line is removed.[^string-stripindent] To keep a space at the end of a line, write the escape `\s`, which is interpreted only after the stripping.[^jls-3-10-7][^jls-3-10-6]
- The string contains `\n` line breaks even if the source file was saved with Windows CRLF line endings.[^jls-3-10-6]

```java title="Indent.java"
public class Indent {
    public static void main(String[] args) {
        String closingLeft = """
              EUR
              USD
            """;
        String closingRight = """
              EUR
              USD
              """;
        String keepSpace = """
            EUR\s
            USD""";
        System.out.print(closingLeft.replace(' ', '.'));
        System.out.print(closingRight.replace(' ', '.'));
        System.out.println(keepSpace.replace(' ', '.'));
        System.out.println(closingLeft.contains("\r"));
    }
}
```

Output (spaces shown as dots):

```text
..EUR
..USD
EUR
USD
EUR.
USD
false
```

### `char` is not a character: UTF-16 and code points

Unicode code points range from U+0000 to U+10FFFF, but a `char` has 16 bits. Java represents text in UTF-16: characters above U+FFFF (supplementary characters) are stored as a **surrogate pair** of two `char` values, a high surrogate followed by a low one.[^jls-3-1] A `String` is such a UTF-16 sequence, and its indexes count `char` code units, so a supplementary character uses two positions.[^string-class]

```java title="Unicode.java"
import java.nio.charset.StandardCharsets;

public class Unicode {
    public static void main(String[] args) {
        String label = "Card \uD83D\uDCB3";      // "Card " + U+1F4B3 CREDIT CARD
        System.out.println(label.length());                            // 7
        System.out.println(label.codePointCount(0, label.length()));   // 6
        System.out.println(Integer.toHexString(label.codePointAt(5))); // 1f4b3
        System.out.println(Character.charCount(label.codePointAt(5))); // 2

        String cut = label.substring(0, 6);     // ends with half of the pair
        System.out.println(Character.isHighSurrogate(cut.charAt(5)));  // true
        byte[] utf8 = cut.getBytes(StandardCharsets.UTF_8);
        System.out.println((char) utf8[utf8.length - 1]);              // ?
    }
}
```

`length()` is 7, but `codePointCount` counts 6 code points.[^string-length][^string-codepointcount] `substring(0, 6)` cuts the pair in half, and the lone surrogate cannot be encoded: `getBytes` replaces it with the charset's replacement, here `?`.[^string-getbytes] A name or a payment description truncated this way can reach another system with a `?` at the end. To work with characters rather than code units, use the code point methods: `codePoints()` returns a stream of code points, combining surrogate pairs, where `chars()` returns raw `char` values.[^string-codepoints][^string-chars] `StringBuilder.reverse()` also keeps surrogate pairs together.[^stringbuilder-reverse]

Even a code point is not always what a user sees as one character. An accented letter can be one code point or a letter followed by a combining accent, and `equals` treats these as different. The `java.text.Normalizer` documentation says that text being searched or compared must treat both forms as equivalent; `Normalizer.normalize` converts text into a standard composed or decomposed form, so normalize both sides before comparing.[^normalizer]

```java title="Normalize.java"
import java.text.Normalizer;

public class Normalize {
    public static void main(String[] args) {
        String composed = "Jos\u00E9";      // e with acute as one code point
        String decomposed = "Jose\u0301";   // e + COMBINING ACUTE ACCENT
        System.out.println(composed.length() + " " + decomposed.length());  // 4 5
        System.out.println(composed.equals(decomposed));                     // false
        String nfc = Normalizer.normalize(decomposed, Normalizer.Form.NFC);
        System.out.println(nfc.equals(composed));                            // true
    }
}
```

### Strings and bytes: charsets

A string holds characters; files, sockets and databases hold bytes. A **charset** maps between them, and the same text has different bytes in different charsets.[^jep400] `getBytes(charset)` encodes a string into bytes, and `new String(bytes, charset)` decodes bytes into a string.[^string-getbytes][^string-new-bytes] Decoding with another charset than the one used for encoding does not make `new String` fail; it produces wrong text:

```java title="Charsets.java"
import java.nio.charset.StandardCharsets;

public class Charsets {
    public static void main(String[] args) {
        String city = "Z\u00FCrich";                    // Zurich with u-umlaut
        byte[] utf8 = city.getBytes(StandardCharsets.UTF_8);
        byte[] latin1 = city.getBytes(StandardCharsets.ISO_8859_1);
        System.out.println(city.length() + " " + utf8.length + " " + latin1.length);  // 6 7 6

        String wrong = new String(utf8, StandardCharsets.ISO_8859_1);
        System.out.println(wrong.length() + " " + wrong.equals(city));  // 7 false
        String right = new String(utf8, StandardCharsets.UTF_8);
        System.out.println(right.equals(city));                         // true
    }
}
```

`ü` takes two bytes in UTF-8 and one in ISO-8859-1, so decoding the UTF-8 bytes as ISO-8859-1 turns it into two wrong characters.

The methods without a charset argument, `getBytes()` and `new String(bytes)`, use the **default charset**.[^string-getbytes-default] In JDK 17 and earlier it is chosen at startup from the operating system, the user's locale and other factors (on Windows, a code page such as windows-1252); since JDK 18 it is UTF-8 (JEP 400).[^jep400][^charset-default] Text written by one JVM and read by another with a different default can be silently corrupted, so pass `StandardCharsets.UTF_8` (or whatever the other side uses) explicitly.[^jep400] Readers, writers and files are covered in the stage 03 lesson on files and I/O.

## Senior: strings in production

### What a string costs in memory

In JDK 17 a `String` object has a `byte[] value` field with the characters, a `byte coder` field that says how they are encoded (`LATIN1` or `UTF16`), and two fields that cache the hash code.[^string17-source] This is **compact strings** (JEP 254, JDK 9): a string whose characters are all in ISO-8859-1/Latin-1 stores one byte per character, any other string stores two bytes per character in UTF-16.[^jep254] One character that needs more than one byte, such as `€` or a Cyrillic letter, makes the whole string use two bytes per character.[^java-compactstrings] `-XX:-CompactStrings` turns the feature off and makes every string UTF-16.[^java-compactstrings]

The diagram shows what one string in a list costs: the reference, the `String` object and the array it points to.[^string17-source][^jep254]

```mermaid
flowchart LR
  list["List element: a reference"] --> str["String object: header, value, coder, hash, hashIsZero"]
  str -->|"value"| arr["byte array: header + 1 byte per char (LATIN1) or 2 (UTF16)"]
```

To see the real numbers, hold a million 11-character account ids and take a class histogram with `jcmd <pid> GC.class_histogram`, which prints the number of instances and bytes per class.[^jcmd]

```java title="Ids.java"
import java.util.ArrayList;
import java.util.List;

public class Ids {
    public static void main(String[] args) throws InterruptedException {
        List<String> ids = new ArrayList<>();
        for (int i = 0; i < 1_000_000; i++) {
            ids.add("ACC-" + (1_000_000 + i));   // 11 Latin-1 characters each
        }
        System.out.println("ready, pid " + ProcessHandle.current().pid());
        Thread.sleep(30_000);                    // time to run jcmd
        System.out.println(ids.size());
    }
}
```

The top of the histogram on JDK 17.0.11 with default settings (64-bit, G1, compressed references):

```text
 num     #instances         #bytes  class name (module)
-------------------------------------------------------
   1:       1002653       32132752  [B (java.base@17.0.11)
   2:       1002567       24061608  java.lang.String (java.base@17.0.11)
   3:          1081        4930592  [Ljava.lang.Object; (java.base@17.0.11)
```

`[B` is `byte[]`. Each id costs about 24 bytes for the `String` object and 32 bytes for its array: 56 bytes for 11 characters. The same run with `-XX:-CompactStrings`:

```text
   1:       1002656       40184328  [B (java.base@17.0.11)
   2:       1002570       24061680  java.lang.String (java.base@17.0.11)
```

The arrays grow from 32 to 40 bytes each. The exact sizes depend on the JVM and its settings: JEP 192 puts the overhead of a `String` object at 24 to 32 bytes, depending on platform and configuration.[^jep192] Measure on your own JVM rather than reusing these numbers.

In a real service, `[B` and `java.lang.String` near the top of the histogram are normal; measurements cited in JEP 192 found strings to be about a quarter of the live heap data of large applications.[^jep192] A histogram is a first look; to find *which* code keeps the strings, take a heap dump (`jcmd <pid> GC.heap_dump`), covered in the stage 09 lesson on profiling.[^jcmd]

### Duplicate strings: `intern()` or deduplication

Services often hold many equal strings: the same currency code, status or country in every record parsed from JSON or read from a database. JEP 192 reports that about half of the strings in the applications it measured were duplicates.[^jep192] There are two ways to stop paying for each copy.

**`intern()`** returns one canonical instance from the JVM's string table, so all equal strings become one object.[^string-intern] In JDK 7, interned strings moved from the permanent generation to the main part of the Java heap, so heavy use of `intern()` shows up in heap usage.[^jdk7-rn] `jcmd <pid> VM.stringtable` prints the table's statistics.[^jcmd] Interning pays off only for values that repeat. When the `Ids` program above stores `("ACC-" + …).intern()` instead, the histogram on JDK 17.0.11 shows the same million strings and arrays as before, because every id is distinct, and the string table grows to hold them:

```text
StringTable statistics:
Number of buckets       :    262144 =   2097152 bytes, each 8
Number of entries       :   1002240 =  16035840 bytes, each 16
```

**String deduplication** is done by the garbage collector: it finds `String` objects with equal contents and makes them share one array. It replaces only the array, not the `String` object, because replacing objects would be visible to code that relies on their identity.[^jep192] It is off by default and turned on with `-XX:+UseStringDeduplication`; the JDK 17 `java` documentation says it requires G1, and JDK 18 added it to the Serial, Parallel and Z collectors.[^java-dedup][^jdk18-rn] A string becomes a candidate when it reaches an age, the number of collections it has survived, set by `-XX:StringDeduplicationAgeThreshold` (3 by default), or when it is promoted to an old region before that age.[^java-dedup]

`Dedup.java` creates a million equal but distinct `"EUR"` strings, as a parser would, and runs a few collections:

```java title="Dedup.java"
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

public class Dedup {
    public static void main(String[] args) throws InterruptedException {
        byte[] wire = "EUR".getBytes(StandardCharsets.US_ASCII);
        List<String> currencies = new ArrayList<>();
        for (int i = 0; i < 1_000_000; i++) {
            currencies.add(new String(wire, StandardCharsets.US_ASCII)); // equal, but distinct
        }
        for (int i = 0; i < 5; i++) {
            System.gc();
            Thread.sleep(500);
        }
        System.out.println("ready, pid " + ProcessHandle.current().pid());
        Thread.sleep(20_000);
        System.out.println(currencies.size());
    }
}
```

Histograms on JDK 17.0.11 with G1. Without deduplication:

```text
   1:       1002606       24130824  [B (java.base@17.0.11)
   2:       1002520       24060480  java.lang.String (java.base@17.0.11)
```

With `-XX:+UseStringDeduplication`:

```text
   1:       1002520       24060480  java.lang.String (java.base@17.0.11)
   2:          1030        4929160  [Ljava.lang.Object; (java.base@17.0.11)
   3:          2581         129856  [B (java.base@17.0.11)
```

The arrays are gone, but the million `String` objects remain, because deduplication never merges them.[^jep192] `intern()` at the point where the value is parsed would have left one `String` object.[^string-intern]

How to choose:

| | `intern()` | String deduplication |
|---|------------|-----------------------|
| Code change | yes, at every place that creates the strings | no, a JVM flag[^java-dedup] |
| What is shared | the whole `String` object[^string-intern] | only the array[^jep192] |
| When | immediately, on each call | in the background, after the string has survived some collections[^java-dedup][^jep192] |
| Works for | values from a small, repeating set | any duplicates that live long enough |
| Cost | a table lookup on every call; interning distinct values only grows the table (above)[^string-intern][^jcmd] | work for the GC and a background thread[^jep192] |

From the table: deduplication needs no code change but leaves every `String` object in place, while `intern()` removes the duplicate objects too but must be called where the values are created and only pays off for a small set of repeating values, such as currency codes. Either way, a class histogram before and after shows what was saved.[^jcmd]

### Locale bugs that appear only on some servers

`toLowerCase()` and `toUpperCase()` without arguments use the rules of the default locale, which the JVM takes from the host environment at startup.[^string-tolowercase][^locale-setdefault] The documentation warns that this gives unexpected results for strings meant to be locale-independent, such as identifiers and protocol keys: in a Turkish locale, `"TITLE".toLowerCase()` returns `"tıtle"` with a dotless `ı`, and the uppercase of `i` is `İ` with a dot.[^string-tolowercase][^string-touppercase-locale] `String.format` without a locale uses the default `FORMAT` locale, and number formatting uses that locale's decimal separator (and its grouping separator with the `,` flag).[^string-format][^formatter-l10n]

The program sets the default locale itself so that the output is reproducible; on a server it comes from the environment:[^locale-setdefault]

```java title="Locales.java"
import java.util.Locale;

public class Locales {
    enum Status { NEW, PAID, FAILED }

    public static void main(String[] args) {
        Locale.setDefault(Locale.forLanguageTag("tr-TR"));   // as on a server set up for Turkey
        String fromApi = "paid";
        System.out.println(fromApi.toUpperCase().equals("PAID"));             // false
        System.out.println(fromApi.toUpperCase(Locale.ROOT).equals("PAID"));  // true
        try {
            Status.valueOf(fromApi.toUpperCase());
        } catch (IllegalArgumentException e) {
            System.out.println("no such status");
        }
        System.out.println(Status.valueOf(fromApi.toUpperCase(Locale.ROOT)));  // PAID

        Locale.setDefault(Locale.GERMANY);
        System.out.println(String.format("%.2f", 1234.5));               // 1234,50
        System.out.println(String.format(Locale.ROOT, "%.2f", 1234.5));  // 1234.50
    }
}
```

Output:

```text
false
true
no such status
PAID
1234,50
1234.50
```

Tests pass on machines with an English locale, while the service throws `IllegalArgumentException` on a host or container image with a Turkish locale, or writes `1234,50` into a file whose reader expects `1234.50`. The fix: pass `Locale.ROOT` to case conversion of identifiers, keys and codes, and an explicit locale to every `format` whose output a program will read. `equalsIgnoreCase` does not depend on the locale.[^locale-root][^string-equalsic]

### Bad bytes are replaced silently

`new String(bytes, charset)` always replaces malformed input and unmappable characters with the charset's replacement string,[^string-new-bytes] which is `"\uFFFD"` for decoders by default.[^charset-decoder] A file from a partner that is really ISO-8859-1, read as UTF-8, therefore produces strings with U+FFFD in them, and no exception says so. When wrong input must stop the processing, decode with a `CharsetDecoder` of a charset that can detect it, such as UTF-8: a decoder's default action for malformed input is to report it, and `decode` then throws `MalformedInputException`.[^charset-decoder][^charset-decoder-decode]

```java title="Decode.java"
import java.nio.ByteBuffer;
import java.nio.charset.CharacterCodingException;
import java.nio.charset.StandardCharsets;

public class Decode {
    public static void main(String[] args) {
        byte[] latin1 = {'Z', (byte) 0xFC, 'r', 'i', 'c', 'h'};   // "Zurich" with u-umlaut, in ISO-8859-1

        String lenient = new String(latin1, StandardCharsets.UTF_8);
        System.out.println(lenient.length() + " " + Integer.toHexString(lenient.charAt(1)));  // 6 fffd

        try {
            StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(latin1));
        } catch (CharacterCodingException e) {
            System.out.println(e);
        }
    }
}
```

Output:

```text
6 fffd
java.nio.charset.MalformedInputException: Input length = 1
```

The same applies to a JDK upgrade. Code that relies on the default charset to read files in a Windows code page, such as windows-31j, works on JDK 17 on Windows, where that code page is the default, and breaks on JDK 18+, where the default is UTF-8. JEP 400 lists the fixes: pass the charset explicitly, or, if the code cannot be changed yet, start the JVM with `-Dfile.encoding=COMPAT` to get the old behaviour back.[^jep400] Before an upgrade, JEP 400 recommends testing on the current JDK with `-Dfile.encoding=UTF-8`.[^jep400]

### Secrets in strings

Because a `String` cannot be changed, it cannot be overwritten or zeroed after use either. The JCA Reference Guide therefore calls `String` unsuitable for passwords and other security-sensitive data and says to collect and store them in a `char` array, which is why `PBEKeySpec` takes a `char[]` password.[^jca-pbe] Code that receives a secret as a `char[]` can clear it with `Arrays.fill(password, '\0')` when done. The same applies to card numbers and other secrets held in strings: the string stays in memory until the garbage collector reclaims it, and while it is still referenced it is part of any heap dump.[^jcmd] Card-data rules themselves are covered in the stage 11 lesson on security and compliance.

## Common mistakes and misconceptions

- **"`s.toUpperCase()` changes `s`."** Strings are immutable; the method returns a new string, which you must assign.[^string-class]
- **"`==` works for strings, my test passed."** It compares references. Literals and constant expressions are interned, so they compare equal; strings from input or computed at run time are new objects.[^jls-15-21-3][^jls-3-10-5]
- **"A `final` variable makes concatenation a run-time operation anyway."** A `final` `String` initialized with a constant expression is a constant variable, so `PREFIX + "1"` is a constant expression and is interned.[^jls-4-12-4][^jls-15-29][^jls-3-10-5]
- **"`split(".")` splits at dots."** The argument is a regular expression, and `.` matches any character.[^string-split]
- **"Always replace `+` with `StringBuilder`."** A single expression with `+` compiles to one `invokedynamic` call since JDK 9;[^jep280] `StringBuilder` matters in loops, where each `+=` creates a new string.[^jls-15-18-1]
- **"`length()` is the number of characters."** It is the number of UTF-16 code units; a supplementary character such as the emoji U+1F4B3 counts as two.[^string-length][^string-class]
- **"`compareTo` sorts alphabetically."** It compares `char` values, so `"Zurich"` sorts before `"amsterdam"`; use a `Collator` for language-aware order.[^string-compareto][^string-class]
- **"`strip()` removes every kind of space."** It removes what `Character.isWhitespace` accepts, which excludes no-break spaces such as U+00A0.[^string-strip][^character-iswhitespace]
- **"Java stores strings as UTF-16, two bytes per character."** Since JDK 9, a string with only Latin-1 characters uses one byte per character.[^jep254]
- **"`-Dfile.encoding=...` sets the charset on any JDK."** Before JDK 18 setting it on the command line was never supported; since JDK 18 the supported values are `COMPAT` and `UTF-8`.[^jep400]
- **"`intern()` saves memory."** Only for values that repeat; interning distinct values adds table entries and removes no objects.[^string-intern][^jcmd]
- **"Java has string templates."** They were a preview in JDK 21 and 22 and were withdrawn in JDK 23.[^jep430][^jdk23-rn]

## In interviews

### Junior

- Why is `String` immutable? What does that give you?
- What is the difference between `==` and `equals` for strings? When can `==` return `true`?
- What is the string pool?
- When do you use `StringBuilder` instead of `+`? What is the difference between `StringBuilder` and `StringBuffer`?
- What does `"1" + 2 + 3` evaluate to, and why?

### Middle

- How many objects does `new String("abc")` create?
- Is `a + b == "ab"` true when `a` and `b` are `final` strings? And when they are not?
- How does javac compile string concatenation in modern Java?
- How many `char` values does the emoji U+1F4B3 take in a Java string? What breaks because of that?
- A service receives `Z?rich` or `ZÃ¼rich` instead of `Zürich`. What happened?

### Senior

- The heap histogram of a service is topped by `byte[]` and `String`. How do you find out whether that is a problem, and what can you do?
- `intern()` or `-XX:+UseStringDeduplication`: which would you use for millions of duplicate status codes, and why?
- A status lookup with `Status.valueOf(s.toUpperCase())` fails on one host only. How do you investigate it?
- Why should a password not be kept in a `String`?

## Check yourself

### Junior

- [ ] I can explain why `String` is immutable, what that gives, and what the string pool is
- [ ] I can compare strings with `equals`, `equalsIgnoreCase` and `compareTo`, null-safely, and explain why `==` is wrong
- [ ] I can build strings with `+`, `StringBuilder`, `String.join`, `formatted` and text blocks

### Middle

- [ ] I can predict whether `==` is `true` for two strings, using constant expressions and `intern()`
- [ ] I can explain how javac compiles `+` and why a loop needs a `StringBuilder`
- [ ] I can tell `char` from code point, and always name the charset when converting between strings and bytes

### Senior

- [ ] I can estimate the memory cost of strings, explain compact strings, and read a class histogram
- [ ] I can choose between `intern()` and string deduplication and defend the choice
- [ ] I can diagnose locale and charset bugs and fix them with `Locale.ROOT`, explicit locales and explicit charsets

## Further reading

- [String (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html): every method, with its exact rules.
- [JLS §3.10.5–3.10.6](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.10.5): string literals, text blocks and interning.
- [JEP 280](https://openjdk.org/jeps/280): how and why `+` became an `invokedynamic` call.
- [JEP 254](https://openjdk.org/jeps/254) and [JEP 192](https://openjdk.org/jeps/192): compact strings and string deduplication.
- [JEP 400](https://openjdk.org/jeps/400): the default charset, its history and migration advice.

[^string-class]: [String (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#class-description)
[^string-length]: [String.length() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#length())
[^string-charat]: [String.charAt(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#charAt(int))
[^string-substring]: [String.substring(int, int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#substring(int,int))
[^string-indexof]: [String.indexOf(int) and lastIndexOf(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#indexOf(int))
[^string-isblank]: [String.isEmpty() and isBlank() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#isBlank())
[^string-strip]: [String.strip() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#strip())
[^string-trim]: [String.trim() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#trim())
[^string-replace]: [String.replace(CharSequence, CharSequence) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#replace(java.lang.CharSequence,java.lang.CharSequence))
[^string-replaceall]: [String.replaceAll(String, String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#replaceAll(java.lang.String,java.lang.String))
[^string-split]: [String.split(String, int) and split(String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#split(java.lang.String,int))
[^string-join]: [String.join(CharSequence, CharSequence...) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#join(java.lang.CharSequence,java.lang.CharSequence...))
[^string-repeat]: [String.repeat(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#repeat(int))
[^string-equals]: [String.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#equals(java.lang.Object))
[^string-equalsic]: [String.equalsIgnoreCase(String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#equalsIgnoreCase(java.lang.String))
[^string-compareto]: [String.compareTo(String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#compareTo(java.lang.String))
[^string-intern]: [String.intern() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#intern())
[^string-new-string]: [String(String) constructor (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#%3Cinit%3E(java.lang.String))
[^string-hashcode]: [String.hashCode() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#hashCode())
[^string-format]: [String.format(String, Object...) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#format(java.lang.String,java.lang.Object...))
[^string-formatted]: [String.formatted(Object...) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#formatted(java.lang.Object...))
[^string-stripindent]: [String.stripIndent() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#stripIndent())
[^string-codepointcount]: [String.codePointCount(int, int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#codePointCount(int,int))
[^string-codepoints]: [String.codePoints() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#codePoints())
[^string-chars]: [String.chars() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#chars())
[^string-tolowercase]: [String.toLowerCase() (Java SE 21 API): API Note](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#toLowerCase())
[^string-touppercase-locale]: [String.toUpperCase(Locale) (Java SE 21 API): table of locale-sensitive mappings](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#toUpperCase(java.util.Locale))
[^string-getbytes]: [String.getBytes(Charset) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#getBytes(java.nio.charset.Charset))
[^string-getbytes-default]: [String.getBytes() and String(byte[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#getBytes())
[^string-new-bytes]: [String(byte[], Charset) constructor (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#%3Cinit%3E(byte%5B%5D,java.nio.charset.Charset))
[^stringbuilder]: [StringBuilder (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StringBuilder.html)
[^stringbuilder-reverse]: [StringBuilder.reverse() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StringBuilder.html#reverse())
[^character-unicode]: [Character (Java SE 21 API): Unicode Character Representations](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Character.html#unicode)
[^character-iswhitespace]: [Character.isWhitespace(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Character.html#isWhitespace(int))
[^objects-equals]: [Objects.equals(Object, Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#equals(java.lang.Object,java.lang.Object))
[^locale-root]: [Locale.ROOT (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Locale.html#ROOT)
[^locale-setdefault]: [Locale.setDefault(Locale) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Locale.html#setDefault(java.util.Locale))
[^formatter]: [Formatter (Java SE 21 API): Format String Syntax](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Formatter.html#syntax)
[^formatter-l10n]: [Formatter (Java SE 21 API): Number Localization Algorithm](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Formatter.html#L10nAlgorithm)
[^normalizer]: [Normalizer (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/text/Normalizer.html)
[^charset-default]: [Charset.defaultCharset() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/charset/Charset.html#defaultCharset())
[^charset-decoder]: [CharsetDecoder (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/charset/CharsetDecoder.html)
[^charset-decoder-decode]: [CharsetDecoder.decode(ByteBuffer) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/charset/CharsetDecoder.html#decode(java.nio.ByteBuffer))
[^concat-factory]: [StringConcatFactory (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/StringConcatFactory.html)
[^thread-alloc]: [com.sun.management.ThreadMXBean.getCurrentThreadAllocatedBytes() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html#getCurrentThreadAllocatedBytes())
[^jls-3-1]: [Java Language Specification, Java SE 21, §3.1 Unicode](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.1)
[^jls-3-10-5]: [Java Language Specification, Java SE 21, §3.10.5 String Literals (with Example 3.10.5-1)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.10.5)
[^jls-3-10-6]: [Java Language Specification, Java SE 21, §3.10.6 Text Blocks](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.10.6)
[^jls-3-10-7]: [Java Language Specification, Java SE 21, §3.10.7 Escape Sequences](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.10.7)
[^jls-4-12-4]: [Java Language Specification, Java SE 21, §4.12.4 `final` Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4)
[^jls-5-1-11]: [Java Language Specification, Java SE 21, §5.1.11 String Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.11)
[^jls-15-12-4-4]: [Java Language Specification, Java SE 21, §15.12.4.4 Locate Method to Invoke](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.4)
[^jls-15-18-1]: [Java Language Specification, Java SE 21, §15.18.1 String Concatenation Operator +](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.1)
[^jls-15-21-3]: [Java Language Specification, Java SE 21, §15.21.3 Reference Equality Operators == and !=](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.3)
[^jls-15-29]: [Java Language Specification, Java SE 21, §15.29 Constant Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.29)
[^jls-17-5]: [Java Language Specification, Java SE 21, §17.5 final Field Semantics, Example 17.5-2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.5)
[^java-compactstrings]: [JDK 17 Tool Specifications: java, Advanced Runtime Options (`-XX:-CompactStrings`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-runtime-options-for-java)
[^java-dedup]: [JDK 17 Tool Specifications: java, Advanced Garbage Collection Options (`-XX:+UseStringDeduplication`, `-XX:StringDeduplicationAgeThreshold`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-garbage-collection-options-for-java)
[^jcmd]: [JDK 21 Tool Specifications: jcmd, Commands for jcmd (`GC.class_histogram`, `GC.heap_dump`, `VM.stringtable`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html#commands-for-jcmd)
[^string17-source]: [OpenJDK jdk17u, `String.java`: fields `value`, `coder`, `hash`, `hashIsZero` and `hashCode()`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/String.java)
[^jca-pbe]: [JCA Reference Guide (Java SE 21): Using Password-Based Encryption](https://docs.oracle.com/en/java/javase/21/security/java-cryptography-architecture-jca-reference-guide.html)
[^jep192]: [JEP 192: String Deduplication in G1 (JDK 8u20)](https://openjdk.org/jeps/192)
[^jep254]: [JEP 254: Compact Strings (JDK 9)](https://openjdk.org/jeps/254)
[^jep280]: [JEP 280: Indify String Concatenation (JDK 9)](https://openjdk.org/jeps/280)
[^jep378]: [JEP 378: Text Blocks (JDK 15)](https://openjdk.org/jeps/378)
[^jep400]: [JEP 400: UTF-8 by Default (JDK 18)](https://openjdk.org/jeps/400)
[^jep430]: [JEP 430: String Templates (Preview) (JDK 21)](https://openjdk.org/jeps/430)
[^jep465]: [JEP 465: String Templates (Third Preview), status Closed / Withdrawn; its History section names JEP 459 in JDK 22](https://openjdk.org/jeps/465)
[^jdk7-rn]: [Java SE 7 Release Notes: Features and Enhancements, RFE 6693236 (interned strings in the main Java heap)](https://www.oracle.com/java/technologies/javase/jdk7-relnotes.html)
[^jdk18-rn]: [JDK 18 Release Notes: ZGC, SerialGC and ParallelGC support string deduplication](https://www.oracle.com/java/technologies/javase/18-relnote-issues.html)
[^jdk23-rn]: [JDK 23 Release Notes: String Templates withdrawn](https://www.oracle.com/java/technologies/javase/23-relnote-issues.html)
