---
id: java.basics.variables-and-types
title: "Variables, primitive and reference types"
lang: en
track: Dev/Java
module: 01-basics
order: 20
level: junior
levels: [junior, middle, senior]
interview_relevance: high
optional: false
outcomes:
  junior:
    - "Choose a primitive type for a value and know its range"
    - "Explain the difference between a primitive and a reference"
    - "Predict integer overflow and floating-point rounding"
  middle:
    - "Predict the result of widening, narrowing, numeric promotion and compound assignment"
    - "Explain boxing, the wrapper cache and the NullPointerException thrown by unboxing"
    - "Compare floating-point values correctly, including NaN and signed zero"
  senior:
    - "Choose numeric types for amounts and identifiers that cross service boundaries"
    - "Find silent overflow and lossy conversions in production code and make them fail fast"
    - "Estimate the memory and allocation cost of boxing and decide when to avoid it"
prerequisites:
  - java.basics.how-java-runs
tags: [primitive-types, reference-types, overflow, floating-point, boxing, conversions]
applies_to: "Java SE 17+ (examples run on JDK 17 HotSpot; later changes up to JDK 27 are noted)"
estimated_minutes: 30
sources:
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
  - id: jls-21-ch10
    title: "The Java Language Specification, Java SE 21: Chapter 10, Arrays"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html
    tier: 1
  - id: jls-21-ch14
    title: "The Java Language Specification, Java SE 21: Chapter 14, Blocks, Statements, and Patterns"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html
    tier: 1
  - id: jls-21-ch15
    title: "The Java Language Specification, Java SE 21: Chapter 15, Expressions"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html
    tier: 1
  - id: jls-21-ch16
    title: "The Java Language Specification, Java SE 21: Chapter 16, Definite Assignment"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-16.html
    tier: 1
  - id: jls-21-ch17
    title: "The Java Language Specification, Java SE 21: Chapter 17, Threads and Locks"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html
    tier: 1
  - id: jdk21-api-lang
    title: "Java SE 21 API: Integer, Long, Double, Math, String (java.lang)"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/package-summary.html
    tier: 1
  - id: jdk21-api-bigdecimal
    title: "Java SE 21 API: BigDecimal"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html
    tier: 1
  - id: jdk21-api-threadmxbean
    title: "Java SE 21 API: com.sun.management.ThreadMXBean"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html
    tier: 1
  - id: jdk21-tools
    title: "Java Development Kit Version 21 Tool Specifications: java, javac"
    url: https://docs.oracle.com/en/java/javase/21/docs/specs/man/index.html
    tier: 1
  - id: jdk17u-integer
    title: "OpenJDK jdk17u source: java/lang/Integer.java (IntegerCache)"
    url: https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/Integer.java
    tier: 1
  - id: jep-286
    title: "JEP 286: Local-Variable Type Inference"
    url: https://openjdk.org/jeps/286
    tier: 1
  - id: jep-306
    title: "JEP 306: Restore Always-Strict Floating-Point Semantics"
    url: https://openjdk.org/jeps/306
    tier: 1
  - id: jep-450
    title: "JEP 450: Compact Object Headers (Experimental)"
    url: https://openjdk.org/jeps/450
    tier: 1
  - id: jep-519
    title: "JEP 519: Compact Object Headers"
    url: https://openjdk.org/jeps/519
    tier: 1
  - id: jep-534
    title: "JEP 534: Compact Object Headers by Default"
    url: https://openjdk.org/jeps/534
    tier: 1
  - id: ecma-262
    title: "ECMAScript 2025 Language Specification: Number.MAX_SAFE_INTEGER"
    url: https://tc39.es/ecma262/2025/#sec-number.max_safe_integer
    tier: 1
  - id: rfc-8259
    title: "RFC 8259: The JavaScript Object Notation (JSON) Data Interchange Format"
    url: https://www.rfc-editor.org/rfc/rfc8259
    tier: 1
verification:
  status: verified
  checked_at: 2026-10-25
  checked_by: [verify-content]
---

# Variables, primitive and reference types

> **Why it matters:** every value in a Java program is either a primitive or a reference, and the difference decides what assignment copies, what `==` compares and what can be `null`. A junior needs it to write correct code from the first day. A middle developer needs the conversion and boxing rules to debug wrong numbers and `NullPointerException`s. A senior engineer needs them because silent overflow, lost precision and boxing overhead can turn into wrong balances, failed requests and memory pressure in payment systems.

## TL;DR

- Java is statically typed: every variable has a type known at compile time. Types are either **primitive** (`boolean` and seven numeric types) or **reference** types, whose values are references to objects or `null`.[^jls-4][^jls-4-1]
- Assigning a primitive copies the value; assigning a reference copies the reference, so two variables can refer to the same object.[^jls-4-3-1]
- Integer arithmetic **overflows silently**: `Integer.MAX_VALUE + 1` is `Integer.MIN_VALUE`. `float` and `double` are IEEE 754 binary numbers, so `0.1` is not stored exactly.[^jls-4-2-2][^jls-15-18-2][^jls-4-2-3][^bigdecimal-double]
- Widening can lose precision (`long` to `double`), a cast to a smaller integer type keeps only the low bits, and `+=` contains a hidden cast.[^jls-5-1-2][^jls-5-1-3][^jls-15-26-2]
- Boxing turns a primitive into a wrapper object. Only values from -128 to 127 are guaranteed to be cached, so `==` on wrappers is unreliable, and unboxing `null` throws `NullPointerException`.[^integer-valueof][^jls-5-1-8]
- In production, pick types by range at the boundaries: `Math.*Exact` methods turn overflow into an exception, and integers above 2^53 − 1 are not guaranteed to survive a trip through a JavaScript client or another JSON parser that uses binary64.[^math-api][^rfc8259-6][^ecma-safe]

## Junior: variables, the eight primitive types and references

### Declaring a variable

A variable is a storage location with a type. Java is **statically typed**: every variable and every expression has a type that is known at compile time, and the type limits the values the variable can hold and the operations on them.[^jls-4-12][^jls-4]

```java title="Declare.java"
public class Declare {
    static int transfers;           // a field: starts at 0
    static String lastCurrency;     // a field: starts at null

    public static void main(String[] args) {
        int amountCents = 1_250;    // a local variable with an initializer
        long accountId = 9_000_000_001L;
        double rate = 1.0825;
        boolean active = true;
        char grade = 'A';
        var fee = 35;               // var: the type (int) comes from the initializer
        final int maxRetries = 3;   // final: can be assigned only once

        System.out.println(transfers + " " + lastCurrency);
        System.out.println(amountCents + fee + " " + accountId + " " + rate);
        System.out.println(active + " " + grade + " " + maxRetries);
    }
}
```

Output:

```text
0 null
1285 9000000001 1.0825
true A 3
```

What the example shows:

- **Fields get default values**: `0` for numeric types, `false` for `boolean`, `'\u0000'` for `char` and `null` for reference types. The same holds for array components.[^jls-4-12-5]
- **Local variables don't.** A local variable must be given a value before it is read, and the compiler checks this with the rules of definite assignment.[^jls-4-12-5][^jls-16] Reading `int balance;` before assigning it is a compile-time error; JDK 17 reports `error: variable balance might not have been initialized`.
- **`var`** (since Java 10) declares a local variable whose type is inferred from its initializer. It works only for local variables with an initializer, not for fields, method parameters or return types.[^jep286] `var x;` without an initializer and `var y = null;` are compile-time errors.[^jls-14-4][^jls-14-4-1] The variable is still statically typed: `fee` above is an `int`.
- **`final`** means the variable can be assigned only once.[^jls-4-12-4]

### The eight primitive types

The primitive types are `boolean` and the numeric types: the integral types `byte`, `short`, `int`, `long` and `char`, and the floating-point types `float` and `double`.[^jls-4]

| Type | Values | Range | Default |
|------|--------|-------|---------|
| `byte` | 8-bit signed integer | -128 to 127 | `0` |
| `short` | 16-bit signed integer | -32,768 to 32,767 | `0` |
| `int` | 32-bit signed integer | -2,147,483,648 to 2,147,483,647 | `0` |
| `long` | 64-bit signed integer | -9,223,372,036,854,775,808 to 9,223,372,036,854,775,807 | `0L` |
| `char` | 16-bit unsigned integer, a UTF-16 code unit | 0 to 65,535 (`'\u0000'` to `'\uffff'`) | `'\u0000'` |
| `float` | IEEE 754 binary32 | about ±3.4 × 10^38 | `0.0f` |
| `double` | IEEE 754 binary64 | about ±1.8 × 10^308 | `0.0d` |
| `boolean` | `true` or `false` | two values | `false` |

Sizes, ranges and formats: JLS §4.2 and §4.2.1; defaults: §4.12.5.[^jls-4-2][^jls-4-2-1][^jls-4-12-5] The largest finite values are `Float.MAX_VALUE`, (2 − 2^-23) · 2^127, and `Double.MAX_VALUE`, (2 − 2^-52) · 2^1023.[^float-max][^double-max]

Literals have types too:[^jls-3-10-1][^jls-3-10-2]

- An integer literal is an `int` unless it ends in `L` (or `l`, which looks like `1`, so use `L`). `3_000_000_000` does not compile even when assigned to a `long`; `3_000_000_000L` does.
- Underscores between digits are allowed and only help reading: `1_250` is `1250`.
- A literal that starts with `0` is **octal**: `010` is 8. Hexadecimal starts with `0x`, binary with `0b`.
- A floating-point literal is a `double` unless it ends in `f` or `F`.

Choosing follows from the ranges: `int` covers counts and indexes up to about 2.1 billion; a value that can grow past that (an identifier, an amount in cents, a timestamp in milliseconds) needs a `long`. `char` holds one UTF-16 code unit, and a character above U+FFFF takes two of them,[^jls-3-1] so a `char` is not always a whole character; the [Strings](../strings/) lesson covers text.

### Primitives hold values, references point to objects

The values of a reference type are **references** to objects (a class instance or an array) or the special `null` reference, which refers to no object.[^jls-4-3-1] So the two kinds of variables behave differently when you copy them:

```java title="References.java"
public class References {
    static class Account {
        long balanceCents;
    }

    public static void main(String[] args) {
        long a = 100;
        long b = a;                  // copies the value
        b = 200;
        System.out.println(a + " " + b);

        Account first = new Account();
        first.balanceCents = 100;
        Account second = first;      // copies the reference, not the object
        second.balanceCents = 200;
        System.out.println(first.balanceCents + " " + second.balanceCents);
        System.out.println(first == second);

        Account third = new Account();
        third.balanceCents = 200;
        System.out.println(first == third);
    }
}
```

Output:

```text
100 200
200 200
true
false
```

The diagram shows the state at the end: `a` and `b` are separate values, `first` and `second` refer to one `Account` object, and `third` refers to another. When two variables refer to the same object, a change made through one is visible through the other.[^jls-4-3-1]

```mermaid
flowchart LR
  a["a: 100"]
  b["b: 200"]
  first["first"] -->|"refers to"| acc1["Account: balanceCents = 200"]
  second["second"] -->|"refers to"| acc1
  third["third"] -->|"refers to"| acc2["Account: balanceCents = 200"]
```

Three consequences:

- On references, `==` compares **identity**: it is `true` only when both refer to the same object (or both are `null`), not when two objects hold equal data.[^jls-15-21-3] Comparing contents is the job of `equals`, which defines equality based on value,[^jls-4-3-2] covered in the stage 02 lesson on `equals()` and `hashCode()`; strings are covered in [Strings](../strings/).
- A `final` reference always refers to the same object, but the object itself can still change.[^jls-4-12-4] Making the object unchangeable is the topic of [Immutable objects](../../02-oop/immutability/).
- Only reference variables can be `null`. A primitive variable always holds a value of its type.[^jls-4-12-1][^jls-4-12-2]

Where objects and local variables live in memory (heap, stack) is a JVM topic: see [JVM memory](../../09-jvm/memory-areas/).

### Overflow and rounding: a first look

```java title="Limits.java"
public class Limits {
    public static void main(String[] args) {
        int max = Integer.MAX_VALUE;
        System.out.println(max);
        System.out.println(max + 1);     // overflow: wraps around
        System.out.println(0.1 + 0.2);   // binary rounding
        double total = 0;
        for (int i = 0; i < 10; i++) {
            total += 0.1;
        }
        System.out.println(total);
    }
}
```

Output:

```text
2147483647
-2147483648
0.30000000000000004
0.9999999999999999
```

- The integer operators do not indicate overflow in any way. When an `int` addition overflows, the result is the low-order 32 bits of the true sum, so its sign is wrong.[^jls-4-2-2][^jls-15-18-2]
- `double` values are binary fractions. `0.1` cannot be represented exactly as a `double` (or as any binary fraction of finite length),[^bigdecimal-double] so each operation rounds to the nearest representable value,[^jls-15-17-1] and the small errors add up.

That is why `double` is a poor fit for money. The stage 03 lesson [Numbers and money](../../03-core-apis/bigdecimal-and-money/) covers `BigDecimal` and rounding.

## Middle: conversions, promotion and boxing

### Widening and narrowing

Java converts between primitive types in two directions.[^jls-5-1-2][^jls-5-1-3]

- A **widening** conversion goes to a type with a larger range: `byte` → `short` → `int` → `long` → `float` → `double`, and `char` → `int`. It happens implicitly in an assignment and never throws.[^jls-5-1-2][^jls-5-2]
- A **narrowing** conversion goes the other way and usually needs an explicit cast, such as `(int) x` (the two exceptions follow below). It never throws either: it can silently lose information.[^jls-5-1-3]

The diagram shows the widening conversions. The dashed arrows are the ones that can lose precision: `int` → `float`, `long` → `float` and `long` → `double`.[^jls-5-1-2]

```mermaid
flowchart LR
  byte --> short --> int --> long
  char --> int
  int -.-> float
  long -.-> float
  long -.-> double
  int --> double
  float --> double
```

The program shows both directions:

```java title="Conversions.java"
public class Conversions {
    public static void main(String[] args) {
        int big = 16_777_217;
        float f = big;                          // widening, loses precision
        System.out.println(f);
        long id = 9_007_199_254_740_993L;
        double d = id;                          // widening, loses precision
        System.out.println(d);
        System.out.println((byte) 200);         // keeps the low 8 bits
        System.out.println((int) 3_000_000_000L); // keeps the low 32 bits
        System.out.println((int) 19.99);        // rounds toward zero
        System.out.println((int) -19.99);
        System.out.println((int) 1e20);         // too large: the largest int
        System.out.println((int) Double.NaN);   // NaN becomes 0
    }
}
```

Output:

```text
1.6777216E7
9.007199254740992E15
-56
-1294967296
19
-19
2147483647
0
```

The rules behind each line:[^jls-5-1-2][^jls-5-1-3]

- `float` has 24 bits of precision and `double` 53,[^jls-4-2-3] so not every `int` fits in a `float` and not every `long` fits in a `double`. The result is the nearest representable value, without any warning.
- Narrowing one integer type to another keeps only the low-order bits, so the sign and the magnitude can change.
- Narrowing a floating-point value to an integer rounds toward zero; values too large or too small become the largest or smallest `int` (or `long`), and NaN becomes 0.

### Numeric promotion and compound assignment

Before arithmetic, the operands are **promoted** (wrappers are unboxed first): if either is `double`, both become `double`; otherwise if either is `float`, both become `float`; otherwise if either is `long`, both become `long`; otherwise both become `int`.[^jls-5-6] So `byte + byte` is an `int`:

<!-- snippet -->
```java
byte a = 10, b = 20;
byte sum = a + b;
```

```text
error: incompatible types: possible lossy conversion from int to byte
```

`byte theAnswer = 42;` compiles anyway because of a special rule: a **constant expression** of type `int` may be narrowed in an assignment if its value fits the variable's type.[^jls-5-2]

A compound assignment `E1 op= E2` means `E1 = (T) ((E1) op (E2))`, where `T` is the type of `E1`.[^jls-15-26-2] The cast is hidden, so the compiler doesn't complain:

```java title="Compound.java"
public class Compound {
    public static void main(String[] args) {
        byte b = 10;
        b += 300;                    // b = (byte) (b + 300)
        System.out.println(b);
        short s = 3;
        s += 4.6;                    // s = (short) (s + 4.6)
        System.out.println(s);
        int total = 0;
        total += 3_000_000_000L;     // compiles; the long is narrowed to int
        System.out.println(total);
    }
}
```

Output:

```text
54
7
-1294967296
```

### Overflow happens before widening

The type of an arithmetic expression comes from its operands, not from the variable that receives the result.[^jls-4-2-2] This line computes 30 days in milliseconds in `int` arithmetic, overflows, and only then widens the wrong result to `long`:

```java title="Exact.java"
public class Exact {
    public static void main(String[] args) {
        long wrong = 30 * 24 * 60 * 60 * 1000;   // int arithmetic, then widened
        long right = 30L * 24 * 60 * 60 * 1000;  // long arithmetic from the start
        System.out.println(wrong);
        System.out.println(right);
        try {
            int balance = Integer.MAX_VALUE;
            balance = Math.addExact(balance, 1);
        } catch (ArithmeticException e) {
            System.out.println(e.getMessage());
        }
        try {
            int cents = Math.toIntExact(right);
        } catch (ArithmeticException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

Output on JDK 17:

```text
-1702967296
2592000000
integer overflow
integer overflow
```

Multiplication groups left to right, so making the first operand a `long` (`30L`) makes every multiplication a `long` multiplication.[^jls-15-17][^jls-4-2-2] When an overflow must not pass silently, the `Math` methods whose names end in `Exact` (`addExact`, `subtractExact`, `multiplyExact`, `toIntExact` and others) throw `ArithmeticException` instead of wrapping.[^math-api][^math-exact]

Two more integer edge cases:

- Two's complement has one more negative value than positive ones, so `-Integer.MIN_VALUE` and `Integer.MIN_VALUE / -1` are both `Integer.MIN_VALUE`, without an exception.[^jls-15-15-4][^jls-15-17-2]
- Integer division by zero throws `ArithmeticException` (`/ by zero`), and so does the remainder `%` by zero.[^jls-15-17-2][^jls-15-17-3]

### Floating-point special values

IEEE 754 has positive and negative zero, positive and negative infinity, and NaN (Not-a-Number), the result of invalid operations such as `0.0 / 0.0`.[^jls-4-2-3] Floating-point division never throws: dividing a nonzero value by zero gives an infinity.[^jls-15-17-2]

```java title="FloatSpecials.java"
public class FloatSpecials {
    public static void main(String[] args) {
        System.out.println(1.0 / 0);
        System.out.println(0.0 / 0);
        double nan = Double.NaN;
        System.out.println(nan == nan);
        System.out.println(Double.isNaN(nan));
        System.out.println(Double.valueOf(nan).equals(nan));
        System.out.println(0.0 == -0.0);
        System.out.println(Double.valueOf(0.0).equals(-0.0));
        System.out.println(Double.MIN_VALUE);
    }
}
```

Output:

```text
Infinity
NaN
false
true
true
true
false
4.9E-324
```

- `==` returns `false` if either operand is NaN, so `x != x` is `true` exactly when `x` is NaN. Test with `Double.isNaN`.[^jls-15-21-1]
- `0.0 == -0.0` is `true`, although `1.0 / -0.0` is negative infinity.[^jls-4-2-3]
- `Double.equals` and `compareTo` work differently from `==`: NaN equals NaN, and `0.0` does not equal `-0.0`. That is what lets NaN work as a `HashMap` key.[^double-equivalence]
- `Double.MIN_VALUE` is the smallest **positive** `double` (2^-1074), not the most negative one. The most negative finite `double` is `-Double.MAX_VALUE`.[^double-min]

### Boxing and unboxing

Each primitive type has a **wrapper class**: `Boolean`, `Byte`, `Short`, `Character`, `Integer`, `Long`, `Float` and `Double`. **Boxing** converts a primitive to its wrapper and **unboxing** converts back; the compiler inserts both where needed, for example when you pass an `int` to a method that takes an `Integer`.[^jls-5-1-7][^jls-5-1-8][^jls-5-3] For `Integer`, the JDK 17 javac compiles boxing into a call to `Integer.valueOf(int)` and unboxing into `intValue()`, as `javap -c` shows for the program below.

```java title="Boxing.java"
import java.util.HashMap;
import java.util.Map;

public class Boxing {
    public static void main(String[] args) {
        Integer a = 127, b = 127;
        Integer c = 128, d = 128;
        System.out.println(a == b);
        System.out.println(c == d);
        System.out.println(c.equals(d));
        int e = 128;
        System.out.println(c == e);

        Map<String, Integer> limits = new HashMap<>();
        limits.put("EUR", 500);
        try {
            int usd = limits.get("USD");
        } catch (NullPointerException ex) {
            System.out.println(ex.getMessage());
        }
    }
}
```

Output on JDK 17:

```text
true
false
true
true
Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.Map.get(Object)" is null
```

Line by line:

- `Integer.valueOf` always caches the values from -128 to 127 and may cache others.[^integer-valueof] The JLS requires that boxing a constant expression in this range always gives the same object.[^jls-5-1-7] So `a == b` is `true`.
- For 128 nothing is guaranteed. The JLS explicitly disallows any assumption about the identity of other boxed values,[^jls-5-1-7] and here `==` compares two different objects.[^jls-15-21-3] Compare wrappers with `equals`.
- `c == e` compares an `Integer` with an `int`: the `Integer` is unboxed and the numbers are compared, so it is `true`.[^jls-15-21-1]
- `limits.get("USD")` returns `null`, and unboxing `null` throws `NullPointerException`.[^jls-5-1-8] The detailed message comes from helpful NullPointerException messages, enabled by default.[^java-npe]

`Long.valueOf` gives the same -128 to 127 guarantee.[^long-valueof] The wrapper classes are value-based, and their constructors, such as `new Integer(5)`, are deprecated for removal, so use `valueOf` or autoboxing.[^integer-api]

## Senior: numeric types in production

### Choose types by range at the boundaries

The `Math` class documentation states the rule: the best practice is to choose the primitive type and algorithm to avoid overflow, and to use the `Exact` methods where overflow must be detected.[^math-api] Two boundaries matter most in payments.

**Amounts.** If amounts are stored as whole minor units (cents), the ranges of the integer types give these limits:[^jls-4-2-1]

| Type | Largest amount in cents |
|------|-------------------------|
| `int` | 21,474,836.47 |
| `long` | 92,233,720,368,547,758.07 |

A sum of many payments can pass 21 million units, and then an `int` sum overflows silently, usually to a negative number.[^jls-15-18-2] Fractions of a cent, currencies with three decimal places and rounding rules are the territory of [`BigDecimal`](../../03-core-apis/bigdecimal-and-money/).

**Identifiers in JSON.** A `long` ID is exact inside Java, but JSON software widely uses IEEE 754 binary64 for numbers, and RFC 8259 notes that with such software the integers in the range [-(2^53)+1, 2^53-1] are interoperable: such implementations agree exactly on their values.[^rfc8259-6] JavaScript numbers are binary64, and every integer above `Number.MAX_SAFE_INTEGER` (2^53 − 1) shares its value with at least one other integer.[^ecma-safe] This program parses the number the way a binary64 parser does, rounding to the nearest `double`:[^double-valueof]

```java title="JsonIds.java"
public class JsonIds {
    public static void main(String[] args) {
        long paymentId = 9_007_199_254_740_993L;   // 2^53 + 1
        double asBinary64 = Double.parseDouble(Long.toString(paymentId));
        System.out.println(paymentId);
        System.out.println((long) asBinary64);
    }
}
```

Output:

```text
9007199254740993
9007199254740992
```

The client then shows, stores or sends back the ID of a different payment. A JSON string is not converted to a number, so IDs sent as strings arrive unchanged.

### Silent overflow: how it hides and how to make it fail

Integer overflow and narrowing never throw,[^jls-4-2-2][^jls-5-1-3] so the symptom is often a wrong value far from the cause: a negative balance, a negative array index, a timeout that is already in the past. Typical sources:

- **Multiplying before widening**, as in `30 * 24 * 60 * 60 * 1000` above.
- **Compound assignment** into a smaller type: `int total; total += longAmount;` compiles and truncates.[^jls-15-26-2] JDK 21's javac can warn about it with `-Xlint:lossy-conversions` ("possible lossy conversions in compound assignment").[^javac-lint] The JDK 17 javac does not know this key and stops with `error: invalid flag`.
- **`Math.abs` of `Integer.MIN_VALUE`**, which returns `Integer.MIN_VALUE`, a negative number.[^math-abs] The classic case is choosing a shard or partition from a hash code:

```java title="Shards.java"
public class Shards {
    static int shardOf(String accountId, int shards) {
        return Math.abs(accountId.hashCode()) % shards;   // bug
    }

    static int safeShardOf(String accountId, int shards) {
        return Math.floorMod(accountId.hashCode(), shards);
    }

    public static void main(String[] args) {
        String id = "polygenelubricants";
        System.out.println(id.hashCode());
        System.out.println(shardOf(id, 10));
        System.out.println(safeShardOf(id, 10));
    }
}
```

Output:

```text
-2147483648
-8
2
```

`String.hashCode` is specified as a formula in `int` arithmetic, so this string has this hash code on every JVM.[^string-hashcode] The remainder of a negative dividend is negative or zero,[^jls-15-17-3] so this key gets shard -8, and using that as an array index throws `ArrayIndexOutOfBoundsException`. Only a hash code of exactly `Integer.MIN_VALUE` does this, one value in 2^32, so the bug can pass every test and appear in production months later. `Math.floorMod` returns a result with the sign of the divisor, so with a positive number of shards it is never negative.[^math-floormod]

How to make overflow visible:

- Use `Math.addExact`, `multiplyExact` and `toIntExact` where an overflow must be detected,[^math-api] such as balance updates, totals and conversions at API boundaries. They throw `ArithmeticException` at the line that overflows,[^math-exact] while a wrapped value surfaces somewhere else.
- When a value crosses from `long` to `int` (a count from the database into a page size, for example), use `Math.toIntExact` instead of a cast.[^math-exact]
- On JDK 21, add `-Xlint:lossy-conversions` to the build, so lossy compound assignments are reported.[^javac-lint]

### The cost of boxing

A boxed value is an object. With the traditional header layout, the default of the 64-bit HotSpot JVM through JDK 26, every object has a header of 96 to 128 bits (12 to 16 bytes), depending on how the JVM is configured, before its fields.[^jep450][^jep534] A `long` value is 64 bits;[^jls-4-2] a `Long` takes at least a header plus that value, plus the reference to it from wherever it is stored. Code that boxes in a loop allocates an object per iteration:

```java title="BoxingCost.java"
import java.lang.management.ManagementFactory;

public class BoxingCost {
    static final com.sun.management.ThreadMXBean THREADS =
            (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();

    public static void main(String[] args) {
        long before = THREADS.getCurrentThreadAllocatedBytes();
        long primitive = 0;
        for (int i = 0; i < 1_000_000; i++) {
            primitive += i;
        }
        long middle = THREADS.getCurrentThreadAllocatedBytes();
        Long boxed = 0L;
        for (int i = 0; i < 1_000_000; i++) {
            boxed += i;
        }
        long after = THREADS.getCurrentThreadAllocatedBytes();
        System.out.println(primitive + " long: " + (middle - before) / 1024 + " KB");
        System.out.println(boxed + " Long: " + (after - middle) / 1024 + " KB");
    }
}
```

Output in three runs on JDK 17 (the API returns an approximation, so other JVMs and settings can print other numbers):[^thread-alloc]

```text
499999500000 long: 0 KB
499999500000 Long: 23445 KB
```

`boxed += i` unboxes, adds and boxes a new `Long` each time,[^jls-15-26-2][^jls-5-1-7] which here comes to about 24 bytes per iteration, about 24 million bytes for a million additions, all of it short-lived garbage. The same applies to collections: a `List<Long>` or `Map<Long, Long>` holds a reference to a separate object per value, where the components of a `long[]` are `long` variables that hold the values themselves.[^jls-4-12-2][^jls-10][^jls-4-12-1] So in a hot path or a large in-memory structure (a cache of balances, a batch of transaction IDs), primitives and primitive arrays save both memory and allocations. Measure before and after a change; the [JVM memory](../../09-jvm/memory-areas/) and profiling topics in stage 09 show how.

Newer JDKs reduce the header: compact object headers shrink it to 64 bits on 64-bit x64 and AArch64. They are experimental in JDK 24 (`-XX:+UnlockExperimentalVMOptions -XX:+UseCompactObjectHeaders`) and a product feature in JDK 25, where `-XX:+UseCompactObjectHeaders` alone turns them on.[^jep450][^jep519] JDK 27 makes them the default layout (JEP 534).[^jep534] Boxing still costs a header per value, only a smaller one.

### The Integer cache is configurable

Because only -128 to 127 is guaranteed, code that compares wrappers with `==` can pass tests and fail in production, or behave differently between two JVMs. In OpenJDK the upper bound of the `Integer` cache can be raised with `-XX:AutoBoxCacheMax=<size>`.[^integer-cache-src] With JDK 17:

<!-- snippet -->
```bash
java -XX:AutoBoxCacheMax=1000 Boxing
```

prints `true` on the second line too: the same code, a different result. Tests with small IDs (1, 2, 3) never notice the bug; production IDs are larger. A bigger cache only moves the bound. The fix is `equals`, or `Objects.equals`, which also handles `null` on either side.[^objects-equals]

### long and double across threads

The Java memory model treats a single write to a non-`volatile` `long` or `double` as two separate 32-bit writes, so another thread can see half of one write and half of another. Reads and writes of `volatile` `long` and `double` values, and of references, are always atomic. The JLS encourages declaring shared 64-bit values `volatile` or synchronizing correctly.[^jls-17-7] Making updates such as `balance += amount` safe between threads is a separate problem, covered by [the Java Memory Model](../../08-concurrency/java-memory-model/) and the other stage 08 topics.

### Strict floating point since Java 17

Since Java 17, floating-point operations are consistently strict (JEP 306): the subtly different default floating-point semantics, introduced in Java SE 1.2 because of the x87 instruction set, are gone, and the `strictfp` modifier is no longer needed.[^jep306] JDK 17's javac warns about it: `[strictfp] as of release 17, all floating-point expressions are evaluated strictly and 'strictfp' is not required`. Rounding errors such as `0.1 + 0.2` come from IEEE 754 arithmetic itself,[^jls-4-2-4] so strictness does not make `double` suitable for money.

## Common mistakes and misconceptions

- **"`long total = a * b;` can't overflow because `total` is a `long`."** The multiplication is done in the type of its operands; with two `int`s it overflows first and is widened afterwards.[^jls-4-2-2]
- **"Java throws an exception on overflow."** Integer operators do not indicate overflow in any way; only the `Math.*Exact` methods throw.[^jls-4-2-2][^math-exact]
- **"Widening never loses anything."** `int` → `float`, `long` → `float` and `long` → `double` can lose precision.[^jls-5-1-2]
- **"`b += x` is the same as `b = b + x`."** The compound form contains a cast to the type of `b`, so it compiles where the long form doesn't, and truncates silently.[^jls-15-26-2]
- **"`(int) 19.99` rounds to 20."** Casting rounds toward zero.[^jls-5-1-3]
- **"`Double.MIN_VALUE` is the most negative double."** It is the smallest positive one.[^double-min]
- **"`x == Double.NaN` checks for NaN."** It is always `false`; use `Double.isNaN(x)`.[^jls-15-21-1]
- **"`Integer` values can be compared with `==`."** `==` on two wrappers compares identities, and only -128 to 127 are guaranteed to be cached, so outside that range two separately boxed equal values are usually different objects.[^integer-valueof][^jls-5-1-7]
- **"An `Integer` behaves like an `int`."** It can be `null`, and unboxing `null` throws `NullPointerException`.[^jls-5-1-8]
- **"`final` makes the object immutable."** It fixes the reference, not the object.[^jls-4-12-4]
- **"`Math.abs` never returns a negative number."** `Math.abs(Integer.MIN_VALUE)` is negative.[^math-abs]
- **"`var` makes Java dynamically typed."** The type is inferred once, at compile time, from the initializer.[^jep286][^jls-14-4-1]

## In interviews

### Junior

- What primitive types does Java have, and what are their sizes?
- What is the difference between a primitive and a reference type?
- What does `Integer.MAX_VALUE + 1` evaluate to, and why?
- Why does `0.1 + 0.2` not print `0.3`?
- What are the default values of fields and local variables?

### Middle

- What is the difference between `int` and `Integer`? When does autoboxing happen?
- Why is `Integer a = 128, b = 128; a == b` false, while it is true for 127?
- What does `byte b = 10; b += 300;` leave in `b`, and why does `b = b + 300` not compile?
- How do you check a `double` for NaN? Is `0.0 == -0.0`?

### Senior

- A settlement report shows a negative daily total. What do you suspect, and how do you prevent it?
- A front-end shows the wrong payment ID for some payments. What happened?
- `Math.abs(key.hashCode()) % n` throws `ArrayIndexOutOfBoundsException` once a month. Why?
- A service keeps millions of `Map<Long, Long>` entries in memory. What does it cost, and what would you change?

## Check yourself

### Junior

- [ ] I can choose a primitive type for a value and state the ranges of `int` and `long`
- [ ] I can explain what assignment copies for a primitive and for a reference, and what `==` compares
- [ ] I can predict integer overflow and why `0.1 + 0.2` is not `0.3`

### Middle

- [ ] I can predict widening, narrowing, numeric promotion and compound assignment results
- [ ] I can explain boxing, the -128 to 127 cache and the `NullPointerException` of unboxing
- [ ] I can compare floating-point values correctly, including NaN and `-0.0`

### Senior

- [ ] I can choose types for amounts and identifiers that leave the service, including JSON clients
- [ ] I can find silent overflow and lossy conversions and make them fail fast with `Math.*Exact`, `floorMod` and lint warnings
- [ ] I can estimate the memory cost of boxing and decide when to use primitives instead

## Further reading

- [The Java Language Specification, Chapter 4](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html): types, values and variables, with examples.
- [The Java Language Specification, Chapter 5](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html): every conversion, including boxing and numeric promotion.
- [`java.lang.Math`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html): the `Exact` methods and `floorMod`.
- [`java.lang.Double`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html): floating-point equality, equivalence and comparison.
- [RFC 8259, §6](https://www.rfc-editor.org/rfc/rfc8259#section-6): which JSON numbers are interoperable.

[^jls-3-1]: [Java Language Specification, Java SE 21, §3.1 Unicode](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.1)
[^jls-3-10-1]: [Java Language Specification, Java SE 21, §3.10.1 Integer Literals](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.10.1)
[^jls-3-10-2]: [Java Language Specification, Java SE 21, §3.10.2 Floating-Point Literals](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.10.2)
[^jls-4]: [Java Language Specification, Java SE 21, Chapter 4 Types, Values, and Variables (introduction)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html)
[^jls-4-1]: [Java Language Specification, Java SE 21, §4.1 The Kinds of Types and Values](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.1)
[^jls-4-2]: [Java Language Specification, Java SE 21, §4.2 Primitive Types and Values](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2)
[^jls-4-2-1]: [Java Language Specification, Java SE 21, §4.2.1 Integral Types and Values](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.1)
[^jls-4-2-2]: [Java Language Specification, Java SE 21, §4.2.2 Integer Operations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.2)
[^jls-4-2-3]: [Java Language Specification, Java SE 21, §4.2.3 Floating-Point Types and Values](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.3)
[^jls-4-2-4]: [Java Language Specification, Java SE 21, §4.2.4 Floating-Point Operations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.4)
[^jls-4-3-1]: [Java Language Specification, Java SE 21, §4.3.1 Objects](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.3.1)
[^jls-4-3-2]: [Java Language Specification, Java SE 21, §4.3.2 The Class `Object`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.3.2)
[^jls-4-12]: [Java Language Specification, Java SE 21, §4.12 Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12)
[^jls-4-12-1]: [Java Language Specification, Java SE 21, §4.12.1 Variables of Primitive Type](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.1)
[^jls-4-12-2]: [Java Language Specification, Java SE 21, §4.12.2 Variables of Reference Type](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.2)
[^jls-4-12-4]: [Java Language Specification, Java SE 21, §4.12.4 `final` Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4)
[^jls-4-12-5]: [Java Language Specification, Java SE 21, §4.12.5 Initial Values of Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.5)
[^jls-5-1-2]: [Java Language Specification, Java SE 21, §5.1.2 Widening Primitive Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.2)
[^jls-5-1-3]: [Java Language Specification, Java SE 21, §5.1.3 Narrowing Primitive Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.3)
[^jls-5-1-7]: [Java Language Specification, Java SE 21, §5.1.7 Boxing Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.7)
[^jls-5-1-8]: [Java Language Specification, Java SE 21, §5.1.8 Unboxing Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.8)
[^jls-5-2]: [Java Language Specification, Java SE 21, §5.2 Assignment Contexts](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.2)
[^jls-5-3]: [Java Language Specification, Java SE 21, §5.3 Invocation Contexts](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.3)
[^jls-5-6]: [Java Language Specification, Java SE 21, §5.6 Numeric Contexts](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.6)
[^jls-10]: [Java Language Specification, Java SE 21, Chapter 10 Arrays (introduction)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html)
[^jls-14-4]: [Java Language Specification, Java SE 21, §14.4 Local Variable Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.4)
[^jls-14-4-1]: [Java Language Specification, Java SE 21, §14.4.1 Local Variable Declarators and Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.4.1)
[^jls-15-15-4]: [Java Language Specification, Java SE 21, §15.15.4 Unary Minus Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.15.4)
[^jls-15-17]: [Java Language Specification, Java SE 21, §15.17 Multiplicative Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17)
[^jls-15-17-1]: [Java Language Specification, Java SE 21, §15.17.1 Multiplication Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.1)
[^jls-15-17-2]: [Java Language Specification, Java SE 21, §15.17.2 Division Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.2)
[^jls-15-17-3]: [Java Language Specification, Java SE 21, §15.17.3 Remainder Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.3)
[^jls-15-18-2]: [Java Language Specification, Java SE 21, §15.18.2 Additive Operators for Numeric Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.2)
[^jls-15-21-1]: [Java Language Specification, Java SE 21, §15.21.1 Numerical Equality Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.1)
[^jls-15-21-3]: [Java Language Specification, Java SE 21, §15.21.3 Reference Equality Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.3)
[^jls-15-26-2]: [Java Language Specification, Java SE 21, §15.26.2 Compound Assignment Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.26.2)
[^jls-16]: [Java Language Specification, Java SE 21, Chapter 16 Definite Assignment](https://docs.oracle.com/javase/specs/jls/se21/html/jls-16.html)
[^jls-17-7]: [Java Language Specification, Java SE 21, §17.7 Non-Atomic Treatment of `double` and `long`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.7)
[^jep286]: [JEP 286: Local-Variable Type Inference (JDK 10)](https://openjdk.org/jeps/286)
[^jep306]: [JEP 306: Restore Always-Strict Floating-Point Semantics (JDK 17)](https://openjdk.org/jeps/306)
[^jep450]: [JEP 450: Compact Object Headers (Experimental, JDK 24)](https://openjdk.org/jeps/450)
[^jep519]: [JEP 519: Compact Object Headers (JDK 25)](https://openjdk.org/jeps/519)
[^jep534]: [JEP 534: Compact Object Headers by Default (JDK 27)](https://openjdk.org/jeps/534)
[^integer-api]: [Integer (Java SE 21 API): value-based class; deprecated constructors](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html)
[^integer-valueof]: [Integer.valueOf(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#valueOf(int))
[^long-valueof]: [Long.valueOf(long) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Long.html#valueOf(long))
[^integer-cache-src]: [OpenJDK jdk17u, `Integer.java`: `IntegerCache` and `-XX:AutoBoxCacheMax`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/Integer.java)
[^float-max]: [Float.MAX_VALUE (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Float.html#MAX_VALUE)
[^double-max]: [Double.MAX_VALUE (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#MAX_VALUE)
[^double-min]: [Double.MIN_VALUE (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#MIN_VALUE)
[^double-valueof]: [Double.valueOf(String) (Java SE 21 API): round-to-nearest](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#valueOf(java.lang.String))
[^double-equivalence]: [Double (Java SE 21 API): Floating-point Equality, Equivalence, and Comparison](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#equivalenceRelation)
[^math-api]: [Math (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html)
[^math-exact]: [Math.addExact, multiplyExact, toIntExact (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#addExact(int,int))
[^math-abs]: [Math.abs(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#abs(int))
[^math-floormod]: [Math.floorMod(int, int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#floorMod(int,int))
[^objects-equals]: [Objects.equals(Object, Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#equals(java.lang.Object,java.lang.Object))
[^string-hashcode]: [String.hashCode() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#hashCode())
[^bigdecimal-double]: [BigDecimal(double) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#%3Cinit%3E(double))
[^thread-alloc]: [com.sun.management.ThreadMXBean.getCurrentThreadAllocatedBytes() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html#getCurrentThreadAllocatedBytes())
[^java-npe]: [JDK 21 Tool Specifications: java, Advanced Runtime Options (`-XX:+ShowCodeDetailsInExceptionMessages`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#advanced-runtime-options-for-java)
[^javac-lint]: [JDK 21 Tool Specifications: javac, `-Xlint` keys](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-Xlint-custom)
[^ecma-safe]: [ECMAScript 2025 Language Specification, §21.1.2.6 Number.MAX_SAFE_INTEGER](https://tc39.es/ecma262/2025/#sec-number.max_safe_integer)
[^rfc8259-6]: [RFC 8259, §6 Numbers](https://www.rfc-editor.org/rfc/rfc8259#section-6)
