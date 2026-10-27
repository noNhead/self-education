---
id: java.basics.operators-and-control-flow
title: "Operators and control flow"
lang: en
track: Dev/Java
module: 01-basics
order: 30
level: junior
levels: [junior, middle, senior]
interview_relevance: high
optional: false
outcomes:
  junior:
    - "Use if, switch, loops, break and continue"
    - "Predict integer division and operator precedence"
    - "Write switch expressions"
  middle:
    - "Predict evaluation order, numeric promotion and the hidden cast in compound assignment"
    - "Explain the edge cases of integer arithmetic: overflow, negative remainders, shifts and NaN"
    - "Explain fall-through, null selectors and how javac compiles a switch"
  senior:
    - "Diagnose silent overflow and negative hash buckets, and choose the checked operation that prevents them"
    - "Diagnose a NullPointerException caused by hidden unboxing"
    - "Decide how switches over an evolving enum handle unknown constants, and defend the choice"
prerequisites:
  - java.basics.variables-and-types
tags: [operators, precedence, integer-overflow, switch, loops]
applies_to: "Java SE 17+ (examples run on JDK 17; changes in Java 21 and later are noted)"
estimated_minutes: 35
sources:
  - id: jls-21-ch15
    title: "The Java Language Specification, Java SE 21: Chapter 15, Expressions"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html
    tier: 1
  - id: jls-21-ch14
    title: "The Java Language Specification, Java SE 21: Chapter 14, Blocks, Statements, and Patterns"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html
    tier: 1
  - id: jls-17-ch14
    title: "The Java Language Specification, Java SE 17: Chapter 14, Blocks, Statements, and Patterns"
    url: https://docs.oracle.com/javase/specs/jls/se17/html/jls-14.html
    tier: 1
  - id: jls-17-ch15
    title: "The Java Language Specification, Java SE 17: Chapter 15, Expressions"
    url: https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html
    tier: 1
  - id: jls-21-ch13
    title: "The Java Language Specification, Java SE 21: Chapter 13, Binary Compatibility"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html
    tier: 1
  - id: jls-21-ch4
    title: "The Java Language Specification, Java SE 21: Chapter 4, Types, Values, and Variables"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html
    tier: 1
  - id: jls-21-ch5
    title: "The Java Language Specification, Java SE 21: Chapter 5, Conversions and Contexts"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html
    tier: 1
  - id: jvms-21-ch3
    title: "The Java Virtual Machine Specification, Java SE 21: Chapter 3, Compiling for the Java Virtual Machine"
    url: https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-3.html
    tier: 1
  - id: devjava-operators
    title: "dev.java (Oracle): Using Operators in Your Programs"
    url: https://dev.java/learn/language/constructs/basics/using-operators/
    tier: 1
  - id: jep-361
    title: "JEP 361: Switch Expressions"
    url: https://openjdk.org/jeps/361
    tier: 1
  - id: jep-441
    title: "JEP 441: Pattern Matching for switch"
    url: https://openjdk.org/jeps/441
    tier: 1
  - id: jep-358
    title: "JEP 358: Helpful NullPointerExceptions"
    url: https://openjdk.org/jeps/358
    tier: 1
  - id: jep-507
    title: "JEP 507: Primitive Types in Patterns, instanceof, and switch (Third Preview)"
    url: https://openjdk.org/jeps/507
    tier: 1
  - id: jdk21-math
    title: "Java SE 21 API: java.lang.Math"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html
    tier: 1
  - id: jdk21-api
    title: "Java SE 21 API: String, Map"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html
    tier: 1
  - id: jdk17-tools
    title: "JDK 17 Tool Specifications: java, javac"
    url: https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html
    tier: 1
verification:
  status: verified
  checked_at: 2026-10-26
  checked_by: [verify-content]
---

# Operators and control flow

> **Why it matters:** every line of business logic is built from operators, `if`, `switch` and loops. Junior interviews check integer division, `i++` and `switch`; middle interviews check evaluation order, numeric promotion and overflow. At senior level the same operators show up in incidents: a daily total that turns negative, a `NullPointerException` on a line with no visible method call, a `switch` that silently skips a new payment status.

## TL;DR

- Integer `/` rounds toward zero and the result of `%` has the sign of the dividend. Integer division by zero throws `ArithmeticException`; floating-point division by zero gives an infinity or NaN.[^jls-15-17-2][^jls-15-17-3]
- Operands are evaluated left to right; precedence and parentheses decide how operators group. `&&`, `||` and `? :` evaluate only the operands they need.[^jls-15-7][^jls-15-23][^jls-15-24][^jls-15-25]
- `int` and `long` arithmetic wraps around on overflow without any error. The `Math` methods whose names end in `Exact` throw `ArithmeticException` instead.[^jls-4-2-2][^math]
- A compound assignment `x op= y` casts the result back to the type of `x`, so it can narrow silently.[^jls-15-26-2]
- Arrow labels (`case X ->`) never fall through. A switch expression (Java 14+) produces a value and must be exhaustive.[^jep-361][^jls17-15-28-1]
- An enum switch expression without `default` throws at run time if the enum gains a constant after compilation: `IncompatibleClassChangeError` on Java 17, `MatchException` on Java 21+. A switch statement that is not an enhanced switch just does nothing for the new constant.[^jls17-15-28-2][^jls-15-28-2][^jls-14-11-2]

## Junior: operators, decisions and loops

### Arithmetic and integer division

The arithmetic operators are `+`, `-`, `*`, `/` and `%` (remainder). When both operands are integers, the operation is integer arithmetic and the result is an integer: `int`, or `long` if either operand is a `long`.[^jls-15-17][^jls-5-6] **Integer division rounds toward zero**: it drops the fraction.[^jls-15-17-2] When either operand is a `double` or a `float`, the other one is converted and floating-point arithmetic is used.[^jls-5-6]

```java title="Arithmetic.java"
public class Arithmetic {
    public static void main(String[] args) {
        int totalCents = 1050;
        int people = 4;
        System.out.println(totalCents / people);
        System.out.println(totalCents % people);
        System.out.println(totalCents / 4.0);
        System.out.println(7 / 2 * 2);
        System.out.println(-7 / 2);
        System.out.println(-7 % 2);
    }
}
```

Output:

```text
262
2
262.5
6
-3
-1
```

Splitting 1050 cents between four people gives 262 cents each, and `%` gives the 2 cents left over. `1050 / 4.0` is a `double` division. `7 / 2 * 2` is `6`, not `7`, because `7 / 2` is already `3`. `-7 / 2` is `-3`, not `-4`: rounding goes toward zero. The result of `%` has the sign of the left operand (the dividend), so `-7 % 2` is `-1`.[^jls-15-17-3]

Division by zero depends on the type. An integer division or remainder by zero throws `ArithmeticException`; a floating-point division never throws: a nonzero number divided by zero gives an infinity, and zero divided by zero gives NaN ("not a number").[^jls-15-17-2]

```java title="DivideByZero.java"
public class DivideByZero {
    public static void main(String[] args) {
        System.out.println(1.0 / 0);
        System.out.println(0.0 / 0);
        System.out.println(1 / 0);
    }
}
```

Output:

```text
Infinity
NaN
Exception in thread "main" java.lang.ArithmeticException: / by zero
	at DivideByZero.main(DivideByZero.java:5)
```

The examples in this lesson keep amounts as whole cents in `int` or `long`. Why money should not be a `double`, and how to round it, is the topic of [Numbers and money: BigDecimal](../../03-core-apis/bigdecimal-and-money/).

### Increment, decrement and compound assignment

`i++` (postfix) and `++i` (prefix) both add 1 to the variable. They differ in the value of the expression: postfix gives the value **before** the increment, prefix the value **after** it.[^jls-15-14-2][^jls-15-15-1] `i--` and `--i` work the same way for subtraction.

```java title="Increments.java"
public class Increments {
    public static void main(String[] args) {
        int i = 5;
        int a = i++;
        System.out.println(a + " " + i);
        int b = ++i;
        System.out.println(b + " " + i);
        int balance = 100;
        balance -= 30;
        balance *= 2;
        System.out.println(balance);
    }
}
```

Output:

```text
5 6
7 7
140
```

A **compound assignment** such as `+=`, `-=`, `*=`, `/=` or `%=` combines an operation with an assignment: `balance -= 30` stores `balance - 30` in `balance`. There is one difference from writing `balance = balance - 30`, covered in the middle part.[^jls-15-26-2]

### Comparisons and boolean logic

The relational operators `<`, `<=`, `>`, `>=` and the equality operators `==` and `!=` produce a `boolean`.[^jls-15-21] On numbers, `==` compares values. On objects, it compares references: two different `String` objects with the same characters are not `==`, and their contents are compared with `equals`.[^jls-15-21-3] The [Strings](../strings/) topic covers this in detail.

The boolean operators are `!` (not), `&&` (and) and `||` (or). `&&` evaluates its right operand only if the left one is `true`, and `||` only if the left one is `false`. This is called **short-circuit** evaluation.[^jls-15-23][^jls-15-24] On `boolean` operands, `&` and `|` compute the same results but always evaluate both sides.[^jls-15-22-2][^jls-15-23][^jls-15-24] That difference is what makes a null check work:

```java title="ShortCircuit.java"
public class ShortCircuit {
    public static void main(String[] args) {
        String note = null;
        if (note != null && note.isEmpty()) {
            System.out.println("empty note");
        }
        System.out.println("&& skipped the call");
        if (note != null & note.isEmpty()) {
            System.out.println("never printed");
        }
    }
}
```

Output on JDK 17:

```text
&& skipped the call
Exception in thread "main" java.lang.NullPointerException: Cannot invoke "String.isEmpty()" because "<local1>" is null
	at ShortCircuit.main(ShortCircuit.java:8)
```

`<local1>` stands for `note`; the senior part explains why the name is missing.

The condition of an `if`, a `while` or a `do` must be a `boolean` (or `Boolean`).[^jls-14-9][^jls-14-12][^jls-14-13] So writing `=` instead of `==` in a condition on an `int` does not compile; `javac` reports:

<!-- snippet -->
```java
if (count = 0) {
```

```text
IfAssign.java:4: error: incompatible types: int cannot be converted to boolean
        if (count = 0) {
                  ^
```

### Precedence and associativity

**Precedence** decides how an expression without parentheses groups. The order, from highest to lowest:[^devjava-operators][^jls-15-2]

| Operators | Kind |
|-----------|------|
| `x++` `x--` | postfix |
| `++x` `--x` `+x` `-x` `~` `!` | unary |
| `*` `/` `%` | multiplicative |
| `+` `-` | additive |
| `<<` `>>` `>>>` | shift |
| `<` `>` `<=` `>=` `instanceof` | relational |
| `==` `!=` | equality |
| `&` | bitwise AND |
| `^` | bitwise exclusive OR |
| `\|` | bitwise inclusive OR |
| `&&` | conditional AND |
| `\|\|` | conditional OR |
| `? :` | conditional (ternary) |
| `=` `+=` `-=` and the other assignments | assignment |

**Associativity** decides how operators of the same precedence group: binary operators group left to right, `a - b - c` means `(a - b) - c`, and assignment groups right to left.[^devjava-operators] The conditional operator `? :` also groups right to left.[^jls-15-25]

```java title="Precedence.java"
public class Precedence {
    public static void main(String[] args) {
        System.out.println(2 + 3 * 4);
        System.out.println((2 + 3) * 4);
        System.out.println(10 - 4 - 3);
        System.out.println("Total: " + 2 + 3);
        System.out.println("Total: " + (2 + 3));
        System.out.println(2 + 3 + " items");
        boolean ok = 5 > 3 && 2 + 2 == 4 || false;
        System.out.println(ok);
    }
}
```

Output:

```text
14
20
3
Total: 23
Total: 5
5 items
true
```

`+` with a `String` operand is string concatenation, and it is left-associative like numeric `+`. So `"Total: " + 2 + 3` first makes `"Total: 2"` and then `"Total: 23"`, while `2 + 3 + " items"` adds first.[^jls-15-18][^jls-15-18-1] In `5 > 3 && 2 + 2 == 4 || false`, the arithmetic happens first, then the comparisons, then `&&`, then `||`. Evaluation follows the grouping given by parentheses and by precedence.[^jls-15-7-3]

### if, else and the conditional operator

An `if` statement runs one statement or the other, never both.[^jls-14-9] In an `else if` chain, the conditions are checked from the top and the first one that is `true` wins. The **conditional operator** `condition ? a : b` is the expression form: it evaluates the condition and then only one of the two operands.[^jls-15-25]

```java title="IfElse.java"
public class IfElse {
    static String risk(long amountCents) {
        if (amountCents >= 1_000_000) {
            return "high";
        } else if (amountCents >= 10_000) {
            return "medium";
        } else {
            return "low";
        }
    }

    public static void main(String[] args) {
        System.out.println(risk(5_000) + " " + risk(50_000) + " " + risk(2_000_000));
        long balance = -20;
        String label = balance < 0 ? "overdrawn" : "ok";
        System.out.println(label);
    }
}
```

Output:

```text
low medium high
overdrawn
```

### switch: statements, arrows and switch expressions

A `switch` chooses a branch by the value of its **selector expression**. In Java 17, the selector must be a `char`, `byte`, `short` or `int`, one of the wrappers `Character`, `Byte`, `Short` and `Integer`, a `String` or an enum.[^jls17-14-11] Java 21 also accepts any reference type, for pattern matching, which is the topic of [Pattern matching](../../03-core-apis/pattern-matching/).[^jls-14-11] A `long`, `float`, `double` or `boolean` selector does not compile in Java 17 or 21;[^jls17-14-11][^jls-14-11] Java 25 allows it only as a preview feature.[^jep-507]

The original form uses `case X:` labels. Execution jumps to the matching label and then runs **all** the statements after it, through the following labels, until a `break`. This is **fall-through**.[^jls17-14-11-3] Java 14 added `case X ->` labels: only the code to the right of the arrow runs, and there is no fall-through. Since Java 14, one label can also list several constants.[^jep-361]

```java title="OldSwitch.java"
public class OldSwitch {
    static String describe(int day) {
        String kind;
        switch (day) {
            case 6:
            case 7:
                kind = "weekend";
                break;
            default:
                kind = "weekday";
        }
        return kind;
    }

    static String describeArrow(int day) {
        String kind;
        switch (day) {
            case 6, 7 -> kind = "weekend";
            default -> kind = "weekday";
        }
        return kind;
    }

    public static void main(String[] args) {
        System.out.println(describe(3) + " " + describe(6));
        System.out.println(describeArrow(3) + " " + describeArrow(7));
    }
}
```

Output:

```text
weekday weekend
weekday weekend
```

A **switch expression** (Java 14+) produces a value. The code to the right of an arrow is an expression, a block or a `throw`; a block hands back its value with `yield`.[^jep-361][^jls-14-21] A switch expression must handle every possible value: it needs a `default` label, or, over an enum, a case for every constant, in which case a `default` is allowed but not required.[^jls-14-11-1-1][^jls17-15-28-1]

```java title="Fees.java"
public class Fees {
    enum Channel { CARD, BANK_TRANSFER, WALLET }

    static long feeCents(Channel channel, long amountCents) {
        return switch (channel) {
            case CARD -> amountCents * 2 / 100;
            case BANK_TRANSFER -> 30;
            case WALLET -> {
                long fee = amountCents / 100;
                yield Math.max(fee, 10);
            }
        };
    }

    public static void main(String[] args) {
        for (Channel c : Channel.values()) {
            System.out.println(c + ": " + feeCents(c, 2_500));
        }
    }
}
```

Output:

```text
CARD: 50
BANK_TRANSFER: 30
WALLET: 25
```

### Loops, break and continue

Java has four loops:[^jls-14-12][^jls-14-13][^jls-14-14-1][^jls-14-14-2]

- `while (condition)` checks the condition first, so the body can run zero times;
- `do { … } while (condition);` runs the body first and checks afterwards, so the body runs at least once;
- the basic `for (init; condition; update)` loop runs the init code once, then the condition, the body and the update repeatedly until the condition is `false`;
- the enhanced `for (T x : arrayOrIterable)` loop, which visits every element of an array or an `Iterable`.

The diagram shows the difference between the first two: `while` checks the condition before the body, `do-while` after it.[^jls-14-12][^jls-14-13]

```mermaid
flowchart LR
  subgraph w["while"]
    wc{"condition?"} -->|"true"| wb["body"]
    wb --> wc
    wc -->|"false"| wd["after the loop"]
  end
  subgraph d["do-while"]
    db["body"] --> dc{"condition?"}
    dc -->|"true"| db
    dc -->|"false"| dd["after the loop"]
  end
```

`break` without a label exits the innermost `switch`, `while`, `do` or `for`. `continue` without a label ends the current iteration of the innermost loop and starts the next one.[^jls-14-15][^jls-14-16]

```java title="Loops.java"
public class Loops {
    public static void main(String[] args) {
        long[] amounts = {1200, -50, 300, 0, 99_999};

        long total = 0;
        for (long amount : amounts) {
            if (amount <= 0) {
                continue;
            }
            if (amount > 50_000) {
                System.out.println("needs review: " + amount);
                break;
            }
            total += amount;
        }
        System.out.println("total = " + total);

        int firstRefund = -1;
        for (int i = 0; i < amounts.length; i++) {
            if (amounts[i] < 0) {
                firstRefund = i;
                break;
            }
        }
        System.out.println("first refund at index " + firstRefund);

        int attempt = 0;
        do {
            attempt++;
            System.out.println("attempt " + attempt);
        } while (attempt < 2);

        int retries = 0;
        while (retries > 0) {
            System.out.println("never printed");
        }
    }
}
```

Output:

```text
needs review: 99999
total = 1500
first refund at index 1
attempt 1
attempt 2
```

## Middle: evaluation order, promotion and the edges of integer arithmetic

### Evaluation order and side effects

The JLS guarantees that operands appear to be evaluated **left to right**: the left operand of a binary operator is fully evaluated before any part of the right one, and every operand except those of `&&`, `||` and `? :` is evaluated before the operation itself.[^jls-15-7][^jls-15-7-1][^jls-15-7-2] For a compound assignment, evaluating the left operand includes saving the variable's current value.[^jls-15-7-1] Together with the rules for `++`, this decides expressions that look ambiguous:

```java title="EvalOrder.java"
public class EvalOrder {
    public static void main(String[] args) {
        int i = 1;
        i = i++;
        System.out.println(i);

        int j = 1;
        int k = j++ + ++j;
        System.out.println(k + " " + j);

        int a = 9;
        a += (a = 3);
        System.out.println(a);
    }
}
```

Output:

```text
1
4 3
12
```

- `i = i++`: the value of `i++` is the old value, 1; then `i` becomes 2; then the assignment stores 1.[^jls-15-14-2]
- `j++ + ++j`: the left operand gives 1 and makes `j` 2; the right one makes `j` 3 and gives 3; the sum is 4.[^jls-15-7-1][^jls-15-15-1]
- `a += (a = 3)`: the compound assignment saves the value 9 first, then the right operand sets `a` to 3 and gives 3, so the result is 12. This is an example from the JLS itself.[^jls-15-7-1]

The JLS itself recommends that code not rely crucially on this order, and notes that code is usually clearer when each expression has at most one side effect.[^jls-15-7]

### Numeric promotion

Before most arithmetic, comparison and bitwise operations, the operands go through **numeric promotion**: wrapper types are unboxed; then if either operand is `double`, both become `double`; otherwise if either is `float`, both become `float`; otherwise if either is `long`, both become `long`; otherwise both become `int`.[^jls-5-6] So arithmetic on `byte`, `short` and `char` is done in `int`, and the type of the result is the promoted type.[^jls-5-6][^jls-15-17] Four consequences:

```java title="Promotion.java"
public class Promotion {
    public static void main(String[] args) {
        int units = 50_000;
        int priceCents = 50_000;
        long wrong = units * priceCents;
        long right = (long) units * priceCents;
        System.out.println(wrong);
        System.out.println(right);

        int cents = 10;
        cents *= 1.5;
        System.out.println(cents);

        short s = 30_000;
        s += 30_000;
        System.out.println(s);

        char c = 'A';
        System.out.println(c + 1);
        System.out.println((char) (c + 1));

        System.out.println(true ? 1 : 2.0);
    }
}
```

Output:

```text
-1794967296
2500000000
15
-5536
66
B
1.0
```

1. **The target type does not matter.** `units * priceCents` multiplies two `int`s, so it is computed in 32 bits and overflows *before* the result is widened to `long`.[^jls-4-2-2] Casting one operand to `long` makes the whole multiplication 64-bit.
2. **A compound assignment hides a cast.** `E1 op= E2` means `E1 = (T) ((E1) op (E2))`, where `T` is the type of `E1`.[^jls-15-26-2] So `cents *= 1.5` compiles and truncates 15.0 to 15, and `s += 30_000` narrows 60000 to a `short`, giving -5536. Without the hidden cast, the same code does not compile:

   <!-- snippet -->
   ```java
   short count = 1;
   count = count + 1;
   ```

   ```text
   ShortAdd.java:5: error: incompatible types: possible lossy conversion from int to short
           count = count + 1;
                         ^
   ```

3. **`char` is a number.** `c + 1` is the `int` 66, the code of `'B'`; cast back to `char` to get a character.[^jls-5-6]
4. **The conditional operator promotes too.** When both operands are numeric, the type of `? :` is their promoted type, so `true ? 1 : 2.0` is the `double` 1.0.[^jls-15-25-2]

### Integer arithmetic at the edges

An `int` holds -2147483648 to 2147483647, a `long` -9223372036854775808 to 9223372036854775807.[^jls-4-2-1] The integer operators do not indicate overflow in any way:[^jls-4-2-2] an addition or multiplication that overflows gives the low-order bits of the mathematical result, so the sign can flip.[^jls-15-18-2][^jls-15-17-1]

```java title="IntEdges.java"
public class IntEdges {
    static boolean isOddWrong(int n) { return n % 2 == 1; }
    static boolean isOdd(int n) { return n % 2 != 0; }

    public static void main(String[] args) {
        System.out.println(Integer.MAX_VALUE + 1);
        System.out.println(Integer.MIN_VALUE / -1);
        System.out.println(-3 % 2);
        System.out.println(isOddWrong(-3) + " " + isOdd(-3));
        System.out.println(Math.floorMod(-3, 2));
        System.out.println(1 << 32);
        System.out.println(1L << 32);
        System.out.println(-8 >> 1);
        System.out.println(-8 >>> 28);
        System.out.println(0.0 / 0.0);
        double nan = Double.NaN;
        System.out.println(nan == nan);
        System.out.println(Double.isNaN(nan));
    }
}
```

Output:

```text
-2147483648
-2147483648
-1
false true
1
1
4294967296
-4
15
NaN
false
true
```

- `Integer.MAX_VALUE + 1` wraps to `Integer.MIN_VALUE`. `Integer.MIN_VALUE / -1` overflows to itself, and no exception is thrown.[^jls-15-17-2]
- Because `%` keeps the sign of the dividend, `n % 2 == 1` is `false` for every negative odd number; `n % 2 != 0` is correct. `Math.floorMod` returns a result with the sign of the divisor, so `Math.floorMod(-3, 2)` is 1.[^jls-15-17-3][^math-floormod]
- For an `int`, a shift uses only the five lowest bits of the distance (0 to 31), so `1 << 32` is 1; for a `long` it uses six bits (0 to 63). `>>` fills with the sign bit, `>>>` with zeros.[^jls-15-19]
- NaN is not equal to anything, itself included: `x != x` is `true` only for NaN. Test it with `Double.isNaN`.[^jls-15-21-1]

The bitwise operators bind more loosely than `==` and `!=`.[^jls-15-22][^devjava-operators] So `flags & BLOCKED != 0` groups as `flags & (BLOCKED != 0)`, which mixes an `int` and a `boolean` and does not compile; write `(flags & BLOCKED) != 0`:[^jls-15-22]

```text
Mask.java:6: error: bad operand types for binary operator '&'
        System.out.println(flags & BLOCKED != 0);
                                 ^
  first type:  int
  second type: boolean
```

The increment operators narrow too: `b++` on a `byte` holding 127 stores -128.[^jls-15-14-2] A loop such as `for (byte x = 0; x < 200; x++)` therefore never ends, because `x` is promoted to `int` for the comparison and can never reach 200. This program caps it at 1000 steps:

```java title="ByteWrap.java"
public class ByteWrap {
    public static void main(String[] args) {
        byte b = 127;
        b++;
        System.out.println(b);
        int steps = 0;
        for (byte x = 0; x < 200; x++) {
            if (++steps > 1_000) {
                System.out.println("still looping, x = " + x);
                break;
            }
        }
    }
}
```

Output:

```text
-128
still looping, x = -24
```

### Inside switch: fall-through, strings and null

In a `case X:` switch block, a missing `break` lets execution run on into the next case. For a `String` selector, the cases are compared with `String.equals`, so matching is case-sensitive. A `null` selector throws `NullPointerException` in Java 17; Java 21 does the same unless the switch has a `case null` label.[^jls17-14-11-1][^jls17-14-11-3][^jep-441]

```java title="Fallthrough.java"
public class Fallthrough {
    static int limit(String tier) {
        int limit = 0;
        switch (tier) {
            case "gold":
                limit += 5_000;
            case "silver":
                limit += 1_000;
                break;
            default:
                limit = 100;
        }
        return limit;
    }

    public static void main(String[] args) {
        System.out.println(limit("gold"));
        System.out.println(limit("silver"));
        System.out.println(limit("GOLD"));
        System.out.println(limit(null));
    }
}
```

Output on JDK 17:

```text
6000
1000
100
Exception in thread "main" java.lang.NullPointerException: Cannot invoke "String.hashCode()" because "<local2>" is null
	at Fallthrough.limit(Fallthrough.java:4)
	at Fallthrough.main(Fallthrough.java:20)
```

`"gold"` falls through into the `"silver"` case and gets 6000. `"GOLD"` matches no case. The `NullPointerException` mentions `hashCode()`, a call that is not in the source; the next section shows where it comes from.

A `break` inside a `switch` exits the `switch`, not a loop around it, because the `switch` is the innermost break target.[^jls-14-15] To leave an outer loop, put a **label** on it and use `break label;` (or `continue label;`). A labeled `break` can target any enclosing labeled statement.[^jls-14-15][^jls-14-16]

```java title="Labeled.java"
public class Labeled {
    public static void main(String[] args) {
        long[][] batches = {{100, 200}, {300, -1, 400}, {500}};
        int checked = 0;
        search:
        for (long[] batch : batches) {
            for (long amount : batch) {
                if (amount < 0) {
                    System.out.println("invalid amount " + amount);
                    break search;
                }
                checked++;
            }
        }
        System.out.println("checked " + checked);
    }
}
```

Output:

```text
invalid amount -1
checked 3
```

A `break` cannot jump out of a switch expression; a switch expression produces its value with `yield` instead.[^jls-14-15][^jep-361]

### How a switch is compiled

Switches are compiled using two JVM instructions. `tableswitch` is used when the cases can be represented efficiently as indices into a table of jump targets. When the cases are sparse, `lookupswitch` may be used instead: it pairs sorted keys with targets and must search them for a match.[^jvms-3-10] `javap -c` shows which one `javac` chose. For a `String` switch, JDK 17's `javac` generates more:

```java title="CurrencySwitch.java"
public class CurrencySwitch {
    static int code(String currency) {
        switch (currency) {
            case "EUR": return 978;
            case "USD": return 840;
            default: return 0;
        }
    }
}
```

`javap -c CurrencySwitch` on JDK 17, the `code` method:

```text
  static int code(java.lang.String);
    Code:
       0: aload_0
       1: astore_1
       2: iconst_m1
       3: istore_2
       4: aload_1
       5: invokevirtual #7                  // Method java/lang/String.hashCode:()I
       8: lookupswitch  { // 2
                 69026: 36
                 84326: 50
               default: 61
          }
      36: aload_1
      37: ldc           #13                 // String EUR
      39: invokevirtual #15                 // Method java/lang/String.equals:(Ljava/lang/Object;)Z
      42: ifeq          61
      45: iconst_0
      46: istore_2
      47: goto          61
      50: aload_1
      51: ldc           #19                 // String USD
      53: invokevirtual #15                 // Method java/lang/String.equals:(Ljava/lang/Object;)Z
      56: ifeq          61
      59: iconst_1
      60: istore_2
      61: iload_2
      62: lookupswitch  { // 2
                     0: 88
                     1: 92
               default: 96
          }
      88: sipush        978
      91: ireturn
      92: sipush        840
      95: ireturn
      96: iconst_0
      97: ireturn
}
```

`javac` copies the selector into a hidden local variable, switches on its `hashCode()`, confirms the match with `equals`, stores the number of the matching case, and switches on that number. This is why a `null` selector fails inside `hashCode()`, on a hidden variable such as `<local2>`. On JDK 17, an enum switch is compiled in a similar way: `javac` switches on a number derived from the constant's `ordinal()`, so a `null` enum selector fails with `Cannot invoke "….ordinal()"` instead.

## Senior: when arithmetic and branching fail in production

### Silent overflow in amounts and counters

A nightly job adds up the day's payments in cents. Each payment is positive, yet the total comes out negative:

```java title="DailyTotal.java"
public class DailyTotal {
    public static void main(String[] args) {
        int[] paymentsCents = {900_000_000, 900_000_000, 900_000_000};

        int total = 0;
        for (int p : paymentsCents) {
            total += p;
        }
        System.out.println("int total:  " + total);

        long longTotal = 0;
        for (int p : paymentsCents) {
            longTotal += p;
        }
        System.out.println("long total: " + longTotal);

        int checked = 0;
        for (int p : paymentsCents) {
            checked = Math.addExact(checked, p);
        }
    }
}
```

Output on JDK 17:

```text
int total:  -1594967296
long total: 2700000000
Exception in thread "main" java.lang.ArithmeticException: integer overflow
	at java.base/java.lang.Math.addExact(Math.java:883)
	at DailyTotal.main(DailyTotal.java:19)
```

How to recognise it: a sum or product of positive values that is negative, or much smaller than expected, and values near the limits of `int`, -2,147,483,648 and 2,147,483,647.[^jls-4-2-1] In cents, that limit is 21,474,836.47 currency units: an `int` amount in euro cents cannot exceed about 21 million euros. Nothing in the logs points at it, because integer overflow raises no error.[^jls-4-2-2]

What to change:

- **Pick the type for the range.** The `Math` documentation states the best practice: choose the primitive type and algorithm to avoid overflow.[^math] A `long` holds up to 9,223,372,036,854,775,807 minor units.[^jls-4-2-1] Decimal amounts and rounding are covered in [Numbers and money](../../03-core-apis/bigdecimal-and-money/).
- **Make overflow loud where it must never happen.** `Math.addExact`, `subtractExact`, `multiplyExact`, `negateExact` and `toIntExact` throw `ArithmeticException` when the result overflows.[^math] The trade-off is explicit: the batch stops with a stack trace that names the operation, instead of finishing with a wrong balance.
- **Watch the conversions.** Widening the result does not help (`long x = a * b` with `int` operands, from the middle part), and a compound assignment narrows silently.[^jls-15-26-2] `Math.toIntExact(long)` is the checked way back to `int`.[^math]

### Negative remainders: `Math.abs(hash) % n`

Spreading keys over partitions, shards or worker queues with `Math.abs(key.hashCode()) % n` looks safe, yet for some keys the result is negative, and used as an array index it throws `ArrayIndexOutOfBoundsException`:

```java title="Partition.java"
public class Partition {
    public static void main(String[] args) {
        int partitions = 12;
        String key = "polygenelubricants";
        System.out.println(key.hashCode());
        System.out.println(Math.abs(key.hashCode()) % partitions);
        System.out.println(Math.floorMod(key.hashCode(), partitions));
    }
}
```

Output:

```text
-2147483648
-8
4
```

`String.hashCode` is computed with `int` arithmetic from the characters, so it can be any `int`, including `Integer.MIN_VALUE`.[^string-hashcode] `Math.abs(Integer.MIN_VALUE)` is `Integer.MIN_VALUE` itself, which is negative, because the positive value does not fit in an `int`.[^math-abs] Then `%` keeps the sign.[^jls-15-17-3] Only keys whose hash is exactly `Integer.MIN_VALUE` hit it, so the code can pass every test and still fail in production on a rare key. Without `abs`, `hash % n` is negative for every negative hash. `Math.floorMod(hash, n)` has the sign of the divisor, so for a positive `n` it is always in 0 to n−1.[^math-floormod]

### Hidden unboxing: a NullPointerException without a visible call

A limit check fails with a `NullPointerException` on a line that calls no method on a variable that could be `null`:

```java title="Unboxing.java"
import java.util.Map;

public class Unboxing {
    public static void main(String[] args) {
        Map<String, Integer> dailyLimits = Map.of("EUR", 10_000);
        boolean unlimited = false;
        Integer limit = unlimited ? 0 : dailyLimits.get("USD");
        System.out.println(limit);
    }
}
```

Output on JDK 17:

```text
Exception in thread "main" java.lang.NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.Map.get(Object)" is null
	at Unboxing.main(Unboxing.java:7)
```

`Map.get` returns `null` when there is no mapping.[^map-get] One operand of `? :` is the `int` 0 and the other an `Integer`, so the conditional expression has type `int`.[^jls-15-25-2] The `Integer` is therefore unboxed, and unboxing `null` throws `NullPointerException`.[^jls-5-1-8] Only then would the `int` result be boxed again for the assignment to `Integer limit`.[^jls-5-2] The same happens wherever a `null` wrapper has to be unboxed, for example in `limit + 1` or `limit > 0`: any integer operator can throw `NullPointerException` because of unboxing.[^jls-4-2-2]

How to diagnose it: since JDK 14 the JVM can describe what was `null` in the message (JEP 358), and in JDK 17 this is on by default (`-XX:+ShowCodeDetailsInExceptionMessages`).[^jep-358][^java17-npe] `Integer.intValue()` in the message means unboxing. A message about `String.hashCode()` or `ordinal()` on a `switch` line means a `null` selector (middle part). Local variable names appear only if the class was compiled with debugging information for local variables (`javac -g`); otherwise the message says `<local1>` or `<parameter1>`, as in the earlier examples.[^jep-358][^javac-g]

How to fix it: decide what a missing value means and write it down. If a missing limit means a default, `Map.getOrDefault(key, defaultValue)` says so.[^map-get] If both operands of `? :` are `Integer`, the result stays an `Integer` and can be `null`, so the `null` must be handled where the value is used.[^jls-15-25-2]

### Exhaustive switches and enums that change

A shared library defines `Status { AUTHORIZED, CAPTURED }`. A reporting service switches over it in two ways and is compiled against that version:

```java title="Report.java"
public class Report {
    static String label(Status s) {
        return switch (s) {
            case AUTHORIZED -> "on hold";
            case CAPTURED -> "paid";
        };
    }

    static void count(Status s) {
        switch (s) {
            case AUTHORIZED -> System.out.println("count as pending");
            case CAPTURED -> System.out.println("count as revenue");
        }
    }

    public static void main(String[] args) {
        for (Status s : Status.values()) {
            count(s);
            System.out.println(label(s));
        }
    }
}
```

The library then ships `Status { AUTHORIZED, CAPTURED, REFUNDED }`, and the service runs with the new JAR without being recompiled. Adding an enum constant is a binary-compatible change, so the old class files still load and run, but a switch that meets the new constant can fail.[^jls-13-4-26] Output on JDK 17:

```text
count as pending
on hold
count as revenue
paid
Exception in thread "main" java.lang.IncompatibleClassChangeError
	at Report.label(Report.java:3)
	at Report.main(Report.java:19)
```

Two different failures:

- **The switch statement did nothing for `REFUNDED`.** A switch statement over an enum with constant labels is not an *enhanced* switch, so it does not have to be exhaustive, and when no label matches it completes normally. The JLS calls this "often the cause of difficult-to-detect bugs".[^jls-14-11-2][^jls17-14-11-3] Refunds were silently left out of the counts.
- **The switch expression threw.** A switch expression must be exhaustive. When the cases cover every enum constant, the compiler adds a default branch that throws if the enum has changed between compile time and run time.[^jep-361] On Java 17 that is `IncompatibleClassChangeError`; on Java 21 and later it is `MatchException`.[^jls17-15-28-2][^jls-15-28-2][^jep-441] In `javap -c Report`, the default target of that switch creates and throws a `java/lang/IncompatibleClassChangeError`.

Recompiling the service against the new library turns the run-time failure into a compile-time one:

```text
Report.java:3: error: the switch expression does not cover all possible input values
        return switch (s) {
               ^
```

The design choice follows from this. JEP 361 argues that relying on the implicit default is more robust: when the code is recompiled, the compiler checks that every constant is handled, while an explicit `default` would hide the error.[^jep-361] The cost is a run-time exception when the enum changes without a recompile, which JEP 441 calls highly unusual.[^jep-441] An explicit `default -> throw new IllegalStateException(…)` lets you write a better message, but gives up the compile-time check. Java 17 does not check switch statements over an enum for missing constants, so a statement that must handle every constant has to become a switch expression, or get a `default` that throws, to fail visibly.

## Common mistakes and misconceptions

- **"Integer division rounds to the nearest number."** It rounds toward zero: `7 / 2` is 3 and `-7 / 2` is -3.[^jls-15-17-2]
- **"`%` is the mathematical modulo and is never negative."** Its result has the sign of the dividend: `-3 % 2` is -1. Use `Math.floorMod` for a result with the sign of the divisor.[^jls-15-17-3][^math-floormod]
- **"`i = i++` increments `i`."** The assignment stores the old value back.[^jls-15-14-2]
- **"`&` and `&&` are the same on booleans."** They give the same result, but `&` always evaluates its right operand, so it does not protect a null check.[^jls-15-23]
- **"Integer overflow throws an exception."** It wraps around silently: the JLS lists the exceptions an integer operator can throw, such as `ArithmeticException` for division or remainder by zero, and overflow is not among them.[^jls-4-2-2]
- **"Division by zero always throws."** Only for integers. Floating-point division by zero gives an infinity or NaN.[^jls-15-17-2]
- **"`x += y` is short for `x = x + y`."** It also casts the result to the type of `x`, so it compiles where the long form does not, and can narrow silently.[^jls-15-26-2]
- **"`long total = a * b` cannot overflow, because `total` is a `long`."** With `int` operands the multiplication is done in `int`.[^jls-4-2-2]
- **"`break` inside a `switch` leaves the loop around it."** It leaves the `switch`; use a labeled `break` for the loop.[^jls-14-15]
- **"`Math.abs` never returns a negative number."** `Math.abs(Integer.MIN_VALUE)` is negative.[^math-abs]
- **"A switch over an enum without `default` handles every value."** A switch statement that misses a constant silently does nothing for it; a switch expression throws if the enum changed after compilation.[^jls-14-11-2][^jls17-15-28-2]
- **"`x == Double.NaN` checks for NaN."** It is always `false`; use `Double.isNaN(x)`.[^jls-15-21-1]

## In interviews

### Junior

- What do `7 / 2`, `7 % 2` and `7 / 2.0` give? How do you get 3.5?
- What is the difference between `i++` and `++i`?
- What is the difference between `&&` and `&`? Why does it matter for a null check?
- What does `"Total: " + 2 + 3` print, and why?
- What is the difference between a switch statement and a switch expression? What does `yield` do?
- When does a `do-while` loop differ from a `while` loop? What do `break` and `continue` do?

### Middle

- What does `int i = 1; i = i++;` leave in `i`, and why?
- Why does `short s = 1; s += 1;` compile while `s = s + 1;` does not?
- `long total = quantity * price;` gives a negative number. Why, and how do you fix it?
- How do you check whether an `int` is odd so that it works for negative numbers?
- What does `1 << 32` evaluate to?
- How does a switch on a `String` work, and what happens when the string is `null`?
- How do you exit two nested loops at once?

### Senior

- The nightly settlement report shows a negative total, and every payment in it is positive. What happened, and what do you change?
- `Math.abs(key.hashCode()) % partitions` crashes once a month with a negative index. Why?
- A `NullPointerException` points at `Integer limit = unlimited ? 0 : limits.get(currency);`. Explain it.
- A shared enum gains a new constant. What happens to the switches over it in services that were not recompiled? Would you add `default` to every switch expression?

## Check yourself

### Junior

- [ ] I can write `if`/`else` chains, `while`, `do-while`, `for` and enhanced `for` loops, and use `break` and `continue`
- [ ] I can predict the result of integer division and `%`, and of an expression without parentheses
- [ ] I can write a switch expression with arrow labels and `yield`, and explain fall-through in the old form

### Middle

- [ ] I can predict expressions with `++`, compound assignments and mixed types, and explain the hidden cast in `+=`
- [ ] I can explain integer overflow, negative remainders, shift distances and NaN comparisons
- [ ] I can explain fall-through, `String` and `null` selectors, and read the bytecode of a switch with `javap -c`

### Senior

- [ ] I can recognise silent overflow and `Math.abs(hash) % n` bugs, and fix them with `long`, the `Exact` methods and `Math.floorMod`
- [ ] I can diagnose a `NullPointerException` caused by unboxing from its message
- [ ] I can explain what happens to switch statements and switch expressions when an enum changes, and defend a choice about `default`

## Further reading

- [The Java Language Specification, Chapter 15](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html): every operator, with its exact rules and examples.
- [The Java Language Specification, §14.11](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.11): the switch statement, including the Java 21 rules.
- [JEP 361: Switch Expressions](https://openjdk.org/jeps/361): why arrow labels, `yield` and exhaustiveness were added.
- [`java.lang.Math`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html): the `Exact`, `floorDiv` and `floorMod` methods.
- [JEP 358: Helpful NullPointerExceptions](https://openjdk.org/jeps/358): how the JVM builds the null-detail message.

[^jls-15-2]: [Java Language Specification, Java SE 21, §15.2 Forms of Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.2)
[^jls-15-7]: [Java Language Specification, Java SE 21, §15.7 Evaluation Order](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.7)
[^jls-15-7-1]: [Java Language Specification, Java SE 21, §15.7.1 Evaluate Left-Hand Operand First](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.7.1)
[^jls-15-7-2]: [Java Language Specification, Java SE 21, §15.7.2 Evaluate Operands before Operation](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.7.2)
[^jls-15-7-3]: [Java Language Specification, Java SE 21, §15.7.3 Evaluation Respects Parentheses and Precedence](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.7.3)
[^jls-15-14-2]: [Java Language Specification, Java SE 21, §15.14.2 Postfix Increment Operator `++`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.14.2)
[^jls-15-15-1]: [Java Language Specification, Java SE 21, §15.15.1 Prefix Increment Operator `++`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.15.1)
[^jls-15-17]: [Java Language Specification, Java SE 21, §15.17 Multiplicative Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17)
[^jls-15-17-1]: [Java Language Specification, Java SE 21, §15.17.1 Multiplication Operator `*`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.1)
[^jls-15-17-2]: [Java Language Specification, Java SE 21, §15.17.2 Division Operator `/`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.2)
[^jls-15-17-3]: [Java Language Specification, Java SE 21, §15.17.3 Remainder Operator `%`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.3)
[^jls-15-18]: [Java Language Specification, Java SE 21, §15.18 Additive Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18)
[^jls-15-18-1]: [Java Language Specification, Java SE 21, §15.18.1 String Concatenation Operator `+`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.1)
[^jls-15-18-2]: [Java Language Specification, Java SE 21, §15.18.2 Additive Operators (`+` and `-`) for Numeric Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.2)
[^jls-15-19]: [Java Language Specification, Java SE 21, §15.19 Shift Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.19)
[^jls-15-21]: [Java Language Specification, Java SE 21, §15.21 Equality Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21)
[^jls-15-21-1]: [Java Language Specification, Java SE 21, §15.21.1 Numerical Equality Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.1)
[^jls-15-21-3]: [Java Language Specification, Java SE 21, §15.21.3 Reference Equality Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.3)
[^jls-15-22]: [Java Language Specification, Java SE 21, §15.22 Bitwise and Logical Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.22)
[^jls-15-22-2]: [Java Language Specification, Java SE 21, §15.22.2 Boolean Logical Operators `&`, `^`, and `|`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.22.2)
[^jls-15-23]: [Java Language Specification, Java SE 21, §15.23 Conditional-And Operator `&&`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.23)
[^jls-15-24]: [Java Language Specification, Java SE 21, §15.24 Conditional-Or Operator `||`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.24)
[^jls-15-25]: [Java Language Specification, Java SE 21, §15.25 Conditional Operator `? :`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.25)
[^jls-15-25-2]: [Java Language Specification, Java SE 21, §15.25.2 Numeric Conditional Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.25.2)
[^jls-15-26-2]: [Java Language Specification, Java SE 21, §15.26.2 Compound Assignment Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.26.2)
[^jls-15-28-2]: [Java Language Specification, Java SE 21, §15.28.2 Run-Time Evaluation of `switch` Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.28.2)
[^jls17-15-28-1]: [Java Language Specification, Java SE 17, §15.28.1 The Switch Block of a `switch` Expression](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.28.1)
[^jls17-15-28-2]: [Java Language Specification, Java SE 17, §15.28.2 Run-Time Evaluation of `switch` Expressions](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.28.2)
[^jls-14-9]: [Java Language Specification, Java SE 21, §14.9 The `if` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.9)
[^jls-14-11]: [Java Language Specification, Java SE 21, §14.11 The `switch` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.11)
[^jls-14-11-1-1]: [Java Language Specification, Java SE 21, §14.11.1.1 Exhaustive Switch Blocks](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.11.1.1)
[^jls-14-11-2]: [Java Language Specification, Java SE 21, §14.11.2 The Switch Block of a `switch` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.11.2)
[^jls17-14-11]: [Java Language Specification, Java SE 17, §14.11 The `switch` Statement](https://docs.oracle.com/javase/specs/jls/se17/html/jls-14.html#jls-14.11)
[^jls17-14-11-1]: [Java Language Specification, Java SE 17, §14.11.1 Switch Blocks](https://docs.oracle.com/javase/specs/jls/se17/html/jls-14.html#jls-14.11.1)
[^jls17-14-11-3]: [Java Language Specification, Java SE 17, §14.11.3 Execution of a `switch` Statement](https://docs.oracle.com/javase/specs/jls/se17/html/jls-14.html#jls-14.11.3)
[^jls-14-12]: [Java Language Specification, Java SE 21, §14.12 The `while` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.12)
[^jls-14-13]: [Java Language Specification, Java SE 21, §14.13 The `do` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.13)
[^jls-14-14-1]: [Java Language Specification, Java SE 21, §14.14.1 The basic `for` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.14.1)
[^jls-14-14-2]: [Java Language Specification, Java SE 21, §14.14.2 The enhanced `for` statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.14.2)
[^jls-14-15]: [Java Language Specification, Java SE 21, §14.15 The `break` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.15)
[^jls-14-16]: [Java Language Specification, Java SE 21, §14.16 The `continue` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.16)
[^jls-14-21]: [Java Language Specification, Java SE 21, §14.21 The `yield` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.21)
[^jls-13-4-26]: [Java Language Specification, Java SE 21, §13.4.26 Evolution of Enum Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.26)
[^jls-4-2-1]: [Java Language Specification, Java SE 21, §4.2.1 Integral Types and Values](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.1)
[^jls-4-2-2]: [Java Language Specification, Java SE 21, §4.2.2 Integer Operations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.2)
[^jls-5-1-8]: [Java Language Specification, Java SE 21, §5.1.8 Unboxing Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.8)
[^jls-5-2]: [Java Language Specification, Java SE 21, §5.2 Assignment Contexts](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.2)
[^jls-5-6]: [Java Language Specification, Java SE 21, §5.6 Numeric Contexts](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.6)
[^jvms-3-10]: [JVM Specification, Java SE 21, §3.10 Compiling Switches](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-3.html#jvms-3.10)
[^devjava-operators]: [dev.java: Using Operators in Your Programs, Operator Precedence](https://dev.java/learn/language/constructs/basics/using-operators/)
[^jep-361]: [JEP 361: Switch Expressions (JDK 14)](https://openjdk.org/jeps/361)
[^jep-441]: [JEP 441: Pattern Matching for switch (JDK 21)](https://openjdk.org/jeps/441)
[^jep-358]: [JEP 358: Helpful NullPointerExceptions (JDK 14)](https://openjdk.org/jeps/358)
[^jep-507]: [JEP 507: Primitive Types in Patterns, instanceof, and switch (Third Preview, JDK 25)](https://openjdk.org/jeps/507)
[^math]: [Math (Java SE 21 API): class description and the `addExact`, `multiplyExact`, `toIntExact` methods](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html)
[^math-abs]: [Math (Java SE 21 API): `abs(int)`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#abs(int))
[^math-floormod]: [Math (Java SE 21 API): `floorMod(int, int)`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#floorMod(int,int))
[^string-hashcode]: [String (Java SE 21 API): `hashCode()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#hashCode())
[^map-get]: [Map (Java SE 21 API): `get` and `getOrDefault`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#get(java.lang.Object))
[^java17-npe]: [JDK 17 Tool Specifications: java, Advanced Runtime Options (`-XX:+ShowCodeDetailsInExceptionMessages`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-runtime-options-for-java)
[^javac-g]: [JDK 17 Tool Specifications: javac, `-g` option](https://docs.oracle.com/en/java/javase/17/docs/specs/man/javac.html#option-g)
