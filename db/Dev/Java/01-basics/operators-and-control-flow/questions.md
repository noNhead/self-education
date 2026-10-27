---
topic: java.basics.operators-and-control-flow
lang: en
schema: 1
verification:
  status: verified
  checked_at: 2026-10-26
  checked_by: [verify-content]
---

# Questions: Operators and control flow

> Answer each question before you open **Answer**. The questions go from junior to senior level, like the lesson.

## `cents-division` Splitting an amount in cents

What does this program print?

```java
public class Main {
    public static void main(String[] args) {
        int cents = 1999;
        System.out.println(cents / 100);
        System.out.println(cents % 100);
        System.out.println(cents / 100.0);
        System.out.println(-cents / 100);
        System.out.println(cents / 0.0);
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
19
99
19.99
-19
Infinity
```

`1999 / 100` is integer division, which rounds toward zero, so it is 19, and `%` gives the remaining 99.[^jls-15-17-2][^jls-15-17-3] With `100.0` the division is done in `double`.[^jls-5-6] `-1999 / 100` is -19, not -20: rounding goes toward zero, not down. Dividing a nonzero `double` by zero does not throw; it gives an infinity.[^jls-15-17-2]

```yaml
type: output
answer: |
  19
  99
  19.99
  -19
  Infinity
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [arithmetic-operators]
```

</details>

## `null-safe-condition` A condition that survives null

`account` may be `null`. Which condition never throws `NullPointerException` and is `true` only for an account that exists and is active?

- (a) `account != null & account.isActive()`
- (b) `account.isActive() && account != null`
- (c) `account != null && account.isActive()`
- (d) `account == null || account.isActive()`

<details>
<summary>Answer</summary>

- (a) ❌ On `boolean` operands, `&` always evaluates both sides, so `account.isActive()` is called even when `account` is `null`.[^jls-15-22-2][^jls-15-23]
- (b) ❌ The left operand is evaluated first, so `account.isActive()` runs before the null check.[^jls-15-7-1][^jls-15-23]
- (c) ✅ `&&` evaluates its right operand only when the left one is `true`, so `isActive()` is called only on a non-null account.[^jls-15-23]
- (d) ❌ It never throws, because `||` skips the right operand when the left one is `true`, but for that reason it is `true` when `account` is `null`.[^jls-15-24]

```yaml
type: single
answer: c
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [boolean-logic]
```

</details>

## `precedence-output` Precedence, concatenation and i++

What does this program print?

```java
public class Main {
    public static void main(String[] args) {
        int i = 3;
        int a = i++ + 2 * 3;
        System.out.println(a + " " + i);
        System.out.println("Fee: " + 2 + 3);
        System.out.println(2 + 3 + " EUR");
        System.out.println(1 + 2 * 3 - 4 / 2);
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
9 4
Fee: 23
5 EUR
5
```

- `i++` gives the old value 3 and then sets `i` to 4; `*` binds tighter than `+`, so `a` is 3 + 6 = 9.[^jls-15-14-2][^devjava-operators]
- `+` is left-associative. With a `String` on the left, `"Fee: " + 2` is concatenation and gives `"Fee: 2"`, and then `+ 3` appends `3`. In `2 + 3 + " EUR"` the numbers are added first.[^jls-15-18-1]
- `1 + 2 * 3 - 4 / 2` is `1 + 6 - 2`, which is 5.[^devjava-operators]

```yaml
type: output
answer: |
  9 4
  Fee: 23
  5 EUR
  5
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [operator-precedence]
```

</details>

## `switch-expression-rules` Rules of switch expressions

Which statements about switch expressions in Java 17 are true? Select all that apply.

- (a) With `case X ->` labels, only the code to the right of the matching arrow runs
- (b) A switch expression over an enum compiles without `default` when its cases cover every constant of the enum
- (c) In a block to the right of an arrow, `yield` gives the switch expression its value
- (d) A switch expression over an `int` compiles without `default` when its cases are 1, 2 and 3
- (e) `break value;` gives a switch expression its value

<details>
<summary>Answer</summary>

- (a) ✅ Arrow labels have no fall-through: if the label matches, only the expression, block or `throw` to the right of it runs.[^jep-361]
- (b) ✅ A switch expression must be exhaustive, and a set of cases that names every constant of the enum is exhaustive; a `default` is then permitted but not required.[^jls-14-11-1-1][^jls17-15-28-1]
- (c) ✅ `yield` makes the enclosing switch expression complete with that value.[^jls-14-21][^jep-361]
- (d) ❌ For a selector that is not an enum, a switch expression in Java 17 needs exactly one `default` label; three cases do not cover every `int`.[^jls17-15-28-1]
- (e) ❌ `break` cannot leave a switch expression. A preview version in JDK 12 used `break` with a value, and it was replaced by `yield`.[^jls-14-15][^jep-361]

```yaml
type: multi
answer: [a, b, c]
scoring: partial
points: 2
level: junior
bloom: understand
difficulty: 2
themes: [switch]
```

</details>

## `events-loop-output` A loop with break and a switch expression

What does this program print?

```java
public class Main {
    enum Kind { PAYMENT, REFUND, STOP }

    public static void main(String[] args) {
        Kind[] events = {Kind.PAYMENT, Kind.REFUND, Kind.PAYMENT, Kind.STOP, Kind.PAYMENT};
        int balance = 0;
        for (Kind k : events) {
            if (k == Kind.STOP) break;
            balance += switch (k) {
                case PAYMENT -> 100;
                case REFUND -> {
                    int fee = 5;
                    yield -30 - fee;
                }
                case STOP -> 0;
            };
        }
        System.out.println(balance);
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
165
```

The loop sees `PAYMENT` (+100), `REFUND` (the block yields -35) and `PAYMENT` (+100), then `break` ends the loop at `STOP`, so the last `PAYMENT` is never processed: 100 − 35 + 100 = 165.[^jls-14-15][^jls-14-21] The `case STOP` arm is never reached, but it is still required: the switch expression must cover every constant of `Kind`.[^jls17-15-28-1]

```yaml
type: output
answer: |
  165
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [loops, switch]
```

</details>

## `explain-switch-forms` Switch statement or switch expression?

An interviewer asks: "What is the difference between an old-style `switch` statement with `case X:` labels and a switch expression with arrow labels?" Answer as you would in the interview, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** In a switch with `case X:` labels, execution starts at the matching label and runs on through the following labels until a `break`: that is fall-through.[^jls17-14-11-3] Arrow labels, added in Java 14, run only the code to the right of the arrow, with no fall-through, and one label can list several constants.[^jep-361] A switch expression produces a value: an arrow followed by an expression, or a block that ends with `yield`.[^jep-361][^jls-14-21] The two choices are independent, though: arrow labels also work in switch statements, and a switch expression can use `case X:` labels with `yield`.[^jep-361] And a switch expression must be exhaustive: it has a `default`, or, over an enum, a case for every constant. An old-style switch statement does not have to cover every value, and when nothing matches it does nothing.[^jls-14-11-1-1][^jls17-14-11-3]

- [i1] With `case X:` labels, execution falls through to the next labels until `break`
- [i2] Arrow labels run only their own code, with no fall-through, and can list several constants
- [i3] A switch expression produces a value, with `yield` in a block
- [i4] A switch expression must be exhaustive; a non-matching old-style switch statement does nothing

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1}
level: junior
bloom: understand
difficulty: 2
pool: interview
themes: [switch]
```

</details>

## `postfix-assignment` What is left in the variable?

An interviewer writes this on the whiteboard and asks what it prints:

```java
public class Main {
    public static void main(String[] args) {
        int n = 5;
        n = n++;
        System.out.println(n);
        int m = 2;
        m = m++ * ++m;
        System.out.println(m);
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
5
8
```

The value of `n++` is the value before the increment, 5. `n` becomes 6, and then the assignment stores 5 back.[^jls-15-14-2] In `m++ * ++m`, the left operand is evaluated first: it gives 2 and makes `m` 3. Then `++m` makes `m` 4 and gives 4. The product 8 is assigned last.[^jls-15-7-1][^jls-15-15-1]

```yaml
type: output
answer: |
  5
  8
points: 2
level: middle
bloom: apply
difficulty: 3
pool: interview
themes: [operator-precedence]
```

</details>

## `compound-assignment-cast` Why does += compile?

```java
short count = 1;
count += 1;          // compiles
count = count + 1;   // error: possible lossy conversion from int to short
```

Why does the compound assignment compile when the simple assignment does not?

- (a) `count + 1` is computed in `short` arithmetic when it is written as `+=`, so there is nothing to convert
- (b) `count += 1` means `count = (short) (count + 1)`: a compound assignment casts the result to the type of the left operand
- (c) For `+=`, the compiler first checks that the result fits in a `short`, and reports an error if it might not
- (d) `count + 1` has type `long`, which can't be assigned to `short`, but `+=` uses `int` arithmetic

<details>
<summary>Answer</summary>

- (a) ❌ The addition is done in `int` in both forms: binary numeric promotion turns `short` operands into `int`.[^jls-5-6]
- (b) ✅ `E1 op= E2` is equivalent to `E1 = (T) ((E1) op (E2))`, where `T` is the type of `E1`, except that `E1` is evaluated only once. The cast is what makes it compile.[^jls-15-26-2]
- (c) ❌ Nothing is checked: the cast narrows silently, so `short s = 30_000; s += 30_000;` stores -5536.[^jls-15-26-2]
- (d) ❌ `count + 1` has type `int`: neither operand is a `long`.[^jls-5-6]

```yaml
type: single
answer: b
points: 2
level: middle
bloom: understand
difficulty: 2
themes: [numeric-conversions]
```

</details>

## `order-total-overflow` A negative order total

```java
int quantity = 100_000;
int priceCents = 30_000;
long total = quantity * priceCents;
```

What is the value of `total`? Answer with the exact number.

<details>
<summary>Answer</summary>

**Answer:** -1294967296.

`quantity * priceCents` multiplies two `int`s, so it is computed in 32 bits. The true product, 3,000,000,000, is larger than `Integer.MAX_VALUE` (2,147,483,647), and the result is its low-order 32 bits: 3,000,000,000 − 4,294,967,296 = −1,294,967,296.[^jls-15-17-1][^jls-4-2-1] Only then is it widened to `long`. `(long) quantity * priceCents` gives 3000000000.[^jls-4-2-2]

```yaml
type: numeric
answer: -1294967296
points: 2
level: middle
bloom: apply
difficulty: 3
themes: [integer-overflow, numeric-conversions]
```

</details>

## `is-odd-negative` An odd-number check

```java
static boolean isOdd(int n) {
    return n % 2 == 1;
}
```

For which inputs does `isOdd` return the wrong answer?

- (a) Negative odd numbers, such as -3
- (b) Negative even numbers, such as -4
- (c) Zero
- (d) `Integer.MAX_VALUE`

<details>
<summary>Answer</summary>

- (a) ✅ The result of `%` has the sign of the dividend, so `-3 % 2` is -1, and the method returns `false` for an odd number. `n % 2 != 0` or `Math.floorMod(n, 2) == 1` is correct.[^jls-15-17-3][^math-floormod]
- (b) ❌ `-4 % 2` is 0, so the method correctly returns `false`.[^jls-15-17-3]
- (c) ❌ `0 % 2` is 0, so the method correctly returns `false`.[^jls-15-17-3]
- (d) ❌ `Integer.MAX_VALUE` (2147483647) is odd and positive; `%` does not overflow, and `2147483647 % 2` is 1.[^jls-4-2-1][^jls-15-17-3]

```yaml
type: single
answer: a
points: 2
level: middle
bloom: analyze
difficulty: 2
themes: [arithmetic-operators]
```

</details>

## `switch-in-loop-output` break inside a switch inside a loop

What does this program print?

```java
public class Main {
    public static void main(String[] args) {
        int points = 0;
        for (String tier : new String[] {"gold", "stop", "silver"}) {
            switch (tier) {
                case "gold":
                    points += 10;
                case "silver":
                    points += 1;
                    break;
                case "stop":
                    break;
            }
        }
        System.out.println(points);
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
12
```

`"gold"` has no `break`, so it falls through into the `"silver"` case: 10 + 1.[^jls17-14-11-3] For `"stop"`, `break` exits the `switch`, which is the innermost break target, not the loop, so the loop goes on.[^jls-14-15] `"silver"` adds 1 more: 12.

```yaml
type: output
answer: |
  12
points: 2
level: middle
bloom: apply
difficulty: 3
themes: [switch, loops]
```

</details>

## `which-are-true` Edge cases of numeric operators

Which of these expressions evaluate to `true`? Select all that apply.

- (a) `-7 / 2 == -3`
- (b) `Double.NaN == Double.NaN`
- (c) `(1 << 32) == 1`
- (d) `Math.abs(Integer.MIN_VALUE) > 0`
- (e) `Integer.MIN_VALUE / -1 == Integer.MIN_VALUE`

<details>
<summary>Answer</summary>

- (a) ✅ Integer division rounds toward zero, so `-7 / 2` is -3, not -4.[^jls-15-17-2]
- (b) ❌ If either operand is NaN, `==` is `false`, even for NaN itself; `Double.isNaN` is the test for NaN.[^jls-15-21-1]
- (c) ✅ For an `int`, only the five lowest bits of the shift distance are used, so a shift by 32 is a shift by 0.[^jls-15-19]
- (d) ❌ `Math.abs(Integer.MIN_VALUE)` is `Integer.MIN_VALUE` itself, which is negative.[^math-abs]
- (e) ✅ This division overflows, and the result is the dividend; no exception is thrown.[^jls-15-17-2]

```yaml
type: multi
answer: [a, c, e]
scoring: partial
points: 3
level: middle
bloom: apply
difficulty: 3
themes: [arithmetic-operators, integer-overflow, floating-point]
```

</details>

## `switch-null-selector` A NullPointerException on a switch line

A service on JDK 17 logs:

```text
java.lang.NullPointerException: Cannot invoke "String.hashCode()" because "<local2>" is null
	at FeeService.limit(FeeService.java:4)
```

Line 4 is the `switch` line of this method:

<!-- snippet -->
```java
static int limit(String tier) {
    int limit = 0;
    switch (tier) {
        case "gold": limit = 5_000; break;
        case "silver": limit = 1_000; break;
        default: limit = 100;
    }
    return limit;
}
```

What is the cause, and what is a correct fix?

- (a) `tier` is `null`: `javac` compiles a `String` switch into a `hashCode()` call on a hidden copy of the selector. Check for `null` before the switch
- (b) `tier` is a value that matches no case. Add a `case` for that value
- (c) `tier` is `null`, and the `default` label does not catch it because it is not the last label. Move `default` to the top
- (d) The JIT compiler removed the variable `tier`, so the JVM reports `<local2>`. Run with `-Xint` to see the real error

<details>
<summary>Answer</summary>

- (a) ✅ A `null` selector throws `NullPointerException`.[^jls17-14-11-3] JDK 17's `javac` copies the selector into a hidden local variable and calls `hashCode()` on it, which is why the message names `hashCode()` and `<local2>` (the lesson's `javap -c` output shows the same code). Handle `null` before the switch; on Java 21+, a `case null` label is the other option.[^jep-441]
- (b) ❌ When no case matches, the `default` label matches; even without one, the switch would just complete normally.[^jls17-14-11-1][^jls17-14-11-3]
- (c) ❌ The position of `default` does not matter: a `null` selector throws before any label is considered, and even on Java 21 the `default` label does not match `null`.[^jls17-14-11-3][^jep-441]
- (d) ❌ `<local2>` is not a sign of optimization: local variable names appear in the message only when the class was compiled with debugging information for local variables (`javac -g`); otherwise it uses placeholders such as `<local2>`.[^jep-358][^javac-g]

```yaml
type: single
answer: a
points: 2
level: middle
bloom: analyze
difficulty: 3
themes: [switch]
```

</details>

## `negative-daily-total` A negative settlement total

A nightly job adds up the day's card payments:

<!-- snippet -->
```java
int totalCents = 0;
for (Payment p : payments) {
    totalCents += p.amountCents();   // amountCents() returns int
}
```

The report was right for months. After a record sales day it shows a total of `-1594967296`, although every payment is positive and no exception was logged. What happened, and what is the right fix?

- (a) The sum passed `Integer.MAX_VALUE` and wrapped around silently. Sum into a `long`, and use `Math.addExact` where an overflow must stop the job instead of corrupting the total
- (b) Rounding errors from floating-point addition piled up over a large number of payments. Sum the amounts as `BigDecimal`
- (c) The JIT compiler reordered the additions in the hot loop, which changed the result. Disable the JIT for this job with `-Xint`
- (d) A refund with a negative amount got into the list. Filter out negative amounts before adding

<details>
<summary>Answer</summary>

- (a) ✅ `int` addition that overflows gives the low-order bits of the true sum, with the opposite sign, and integer operators do not indicate overflow in any way.[^jls-15-18-2][^jls-4-2-2] A `long` holds up to 9223372036854775807, and `Math.addExact` throws `ArithmeticException` on overflow.[^jls-4-2-1][^math]
- (b) ❌ The amounts are `int` cents, so the additions are integer arithmetic; no floating-point rounding is involved.[^jls-15-18-2]
- (c) ❌ The JLS lets an implementation reorder only when the result is provably the same, and integer addition is associative, so the order does not change the result.[^jls-15-7-3][^jls-15-18-2]
- (d) ❌ The story says every payment is positive, so there is no refund to filter out. The negative total comes from wrapping past `Integer.MAX_VALUE`.[^jls-4-2-1][^jls-15-18-2]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 3
themes: [integer-overflow]
```

</details>

## `abs-hash-partition` A negative queue index

A router picks one of 12 queues for each payment key:

<!-- snippet -->
```java
int idx = Math.abs(key.hashCode()) % queues.length;
return queues[idx];
```

It has worked for millions of keys. Then one key always fails with `ArrayIndexOutOfBoundsException: Index -8 out of bounds for length 12`. What is the cause, and the fix?

- (a) The key's `hashCode()` is `Integer.MIN_VALUE`, for which `Math.abs` returns the same negative value, and `%` keeps the sign. Use `Math.floorMod(key.hashCode(), queues.length)`
- (b) `String.hashCode()` returns different values in different JVM runs, and this key was routed with a hash from another run. Store the queue index with the key
- (c) `%` returns a negative result when the divisor is not a power of two. Make the number of queues 16
- (d) `%` overflowed because the hash code was a large number. Compute the index in `long` arithmetic

<details>
<summary>Answer</summary>

- (a) ✅ `Math.abs(Integer.MIN_VALUE)` is `Integer.MIN_VALUE`, which is negative, and the result of `%` has the sign of the dividend.[^math-abs][^jls-15-17-3] `"polygenelubricants".hashCode()` is such a key: on JDK 17 this code fails with exactly this message. `Math.floorMod` has the sign of the divisor, so for 12 queues it is always 0 to 11.[^math-floormod]
- (b) ❌ `String.hashCode()` is defined by a formula over the characters, so it does not depend on the run; and even a different hash would give a non-negative index after `Math.abs`, except for `Integer.MIN_VALUE`.[^string-hashcode][^math-abs]
- (c) ❌ The sign of `%` depends on the dividend, not on the divisor; with a negative dividend it can be negative for any divisor.[^jls-15-17-3]
- (d) ❌ The remainder never overflows: its magnitude is always less than the magnitude of the divisor.[^jls-15-17-3]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 3
themes: [integer-overflow, arithmetic-operators]
```

</details>

## `ternary-unboxing-npe` A NullPointerException in a limit check

A limit check fails in production on JDK 17:

<!-- snippet -->
```java
Integer limit = unlimited ? 0 : dailyLimits.get(currency);   // line 42
```

```text
java.lang.NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.Map.get(Object)" is null
	at LimitService.check(LimitService.java:42)
```

`dailyLimits` is a `Map<String, Integer>` and `unlimited` is `false`. What is the cause?

- (a) `dailyLimits` is `null`, so calling `get` on it throws
- (b) One operand is the `int` 0, so the conditional expression has type `int`, and the `Integer` that `get` returned, `null`, is unboxed
- (c) A variable of type `Integer` cannot hold `null`, so assigning the result of `get` to `limit` throws
- (d) `Map.get` throws `NullPointerException` when the map has no entry for the key

<details>
<summary>Answer</summary>

- (a) ❌ The message says that the **return value** of `Map.get(Object)` was `null`, so the map existed and `get` returned normally.[^jep-358]
- (b) ✅ When one operand of `? :` has a primitive type and the other is its wrapper, the type of the expression is the primitive type.[^jls-15-25-2] `Map.get` returns `null` when there is no mapping, and unboxing `null` throws `NullPointerException`; `Integer.intValue()` in the message is the unboxing.[^map-get][^jls-5-1-8] Decide what a missing limit means and handle it explicitly, for example with `getOrDefault` if a default applies.[^map-get]
- (c) ❌ `Integer` is a reference type and can hold `null`; if the expression had type `Integer`, `limit` would simply be `null`.[^jls-15-25-2]
- (d) ❌ `Map.get` returns `null` when the map contains no mapping for the key.[^map-get]

```yaml
type: single
answer: b
points: 3
level: senior
bloom: analyze
difficulty: 4
themes: [boxing]
```

</details>

## `enum-new-constant` A new constant in a shared enum

A reporting service on JDK 17 was compiled against `enum Status { AUTHORIZED, CAPTURED }`:

<!-- snippet -->
```java
static String label(Status s) {
    return switch (s) {
        case AUTHORIZED -> "on hold";
        case CAPTURED -> "paid";
    };
}

static void count(Status s) {
    switch (s) {
        case AUTHORIZED -> pending++;
        case CAPTURED -> revenue++;
    }
}
```

The shared library then ships `Status` with a third constant, `REFUNDED`, and the service runs with it without being recompiled. What happens when a `REFUNDED` payment goes through `count` and then `label`?

- (a) `count` does nothing for it, and `label` throws `IncompatibleClassChangeError`
- (b) Both methods throw `IncompatibleClassChangeError`
- (c) `count` does nothing for it, and `label` returns `null`
- (d) The JVM refuses to load the service's class at startup, because `Status` has changed

<details>
<summary>Answer</summary>

- (a) ✅ A switch statement does not have to be exhaustive, and when no label matches it completes normally.[^jls17-14-11-3] A switch expression that covers all constants gets a default added by the compiler, which on Java 17 throws `IncompatibleClassChangeError`; Java 21 and later throw `MatchException` instead.[^jep-361][^jls17-15-28-2][^jep-441]
- (b) ❌ Only the switch expression has the hidden default. The JLS points out that a switch statement silently does nothing when no label applies.[^jls-14-11-2]
- (c) ❌ A switch expression never completes without a value: when no label matches, it throws.[^jls17-15-28-2]
- (d) ❌ Adding an enum constant is a binary-compatible change, so pre-existing class files still load; only a switch that meets the new constant can fail.[^jls-13-4-26]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 3
themes: [switch]
```

</details>

## `default-in-enum-switch` Should every enum switch have a default?

In a code review, a colleague adds `default -> throw new IllegalStateException("unknown status")` to every switch expression over your team's `PaymentStatus` enum, "to be safe". An interviewer asks whether you agree. Answer as you would in a senior interview, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** Not for switch expressions over our own enum. A switch expression must be exhaustive, so without a `default` the compiler checks that every constant is handled, and when someone adds a constant, every switch expression that misses it fails to compile.[^jls-14-11-1-1] There is already run-time safety: for a switch expression that covers all constants, the compiler adds a hidden default that throws if the enum changed after compilation, `IncompatibleClassChangeError` on Java 17 and `MatchException` on Java 21+.[^jep-361][^jls17-15-28-2][^jls-15-28-2] An explicit `default` removes the compile-time check: a new constant silently goes to `default` and is found only at run time, which is the argument JEP 361 makes.[^jep-361] Its benefit is a custom error message, at the cost of that check. Where a `default` that throws does help is old-style switch statements over the enum: they are not checked and do nothing for an unhandled constant, so they should become switch expressions or get a throwing `default`.[^jls-14-11-2]

- [i1] Without `default`, the compiler reports switch expressions that miss a constant when the code is recompiled
- [i2] The compiler already adds a default that throws at run time if the enum changed (`IncompatibleClassChangeError` on 17, `MatchException` on 21+)
- [i3] An explicit `default` hides a missing constant until run time; what it gains is a custom message
- [i4] Old-style switch statements are not checked and silently do nothing, so they need a throwing `default` or a rewrite as switch expressions

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1}
level: senior
bloom: evaluate
difficulty: 4
pool: interview
themes: [switch]
```

</details>

[^jls-15-7-1]: [Java Language Specification, Java SE 21, §15.7.1 Evaluate Left-Hand Operand First](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.7.1)
[^jls-15-7-3]: [Java Language Specification, Java SE 21, §15.7.3 Evaluation Respects Parentheses and Precedence](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.7.3)
[^jls-15-14-2]: [Java Language Specification, Java SE 21, §15.14.2 Postfix Increment Operator `++`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.14.2)
[^jls-15-15-1]: [Java Language Specification, Java SE 21, §15.15.1 Prefix Increment Operator `++`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.15.1)
[^jls-15-17-1]: [Java Language Specification, Java SE 21, §15.17.1 Multiplication Operator `*`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.1)
[^jls-15-17-2]: [Java Language Specification, Java SE 21, §15.17.2 Division Operator `/`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.2)
[^jls-15-17-3]: [Java Language Specification, Java SE 21, §15.17.3 Remainder Operator `%`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.3)
[^jls-15-18-1]: [Java Language Specification, Java SE 21, §15.18.1 String Concatenation Operator `+`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.1)
[^jls-15-18-2]: [Java Language Specification, Java SE 21, §15.18.2 Additive Operators (`+` and `-`) for Numeric Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.2)
[^jls-15-19]: [Java Language Specification, Java SE 21, §15.19 Shift Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.19)
[^jls-15-21-1]: [Java Language Specification, Java SE 21, §15.21.1 Numerical Equality Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.1)
[^jls-15-22-2]: [Java Language Specification, Java SE 21, §15.22.2 Boolean Logical Operators `&`, `^`, and `|`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.22.2)
[^jls-15-23]: [Java Language Specification, Java SE 21, §15.23 Conditional-And Operator `&&`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.23)
[^jls-15-24]: [Java Language Specification, Java SE 21, §15.24 Conditional-Or Operator `||`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.24)
[^jls-15-25-2]: [Java Language Specification, Java SE 21, §15.25.2 Numeric Conditional Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.25.2)
[^jls-15-26-2]: [Java Language Specification, Java SE 21, §15.26.2 Compound Assignment Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.26.2)
[^jls-15-28-2]: [Java Language Specification, Java SE 21, §15.28.2 Run-Time Evaluation of `switch` Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.28.2)
[^jls17-15-28-1]: [Java Language Specification, Java SE 17, §15.28.1 The Switch Block of a `switch` Expression](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.28.1)
[^jls17-15-28-2]: [Java Language Specification, Java SE 17, §15.28.2 Run-Time Evaluation of `switch` Expressions](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.28.2)
[^jls-14-11-1-1]: [Java Language Specification, Java SE 21, §14.11.1.1 Exhaustive Switch Blocks](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.11.1.1)
[^jls-13-4-26]: [Java Language Specification, Java SE 21, §13.4.26 Evolution of Enum Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.26)
[^jls-14-11-2]: [Java Language Specification, Java SE 21, §14.11.2 The Switch Block of a `switch` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.11.2)
[^jls17-14-11-1]: [Java Language Specification, Java SE 17, §14.11.1 Switch Blocks](https://docs.oracle.com/javase/specs/jls/se17/html/jls-14.html#jls-14.11.1)
[^jls17-14-11-3]: [Java Language Specification, Java SE 17, §14.11.3 Execution of a `switch` Statement](https://docs.oracle.com/javase/specs/jls/se17/html/jls-14.html#jls-14.11.3)
[^jls-14-15]: [Java Language Specification, Java SE 21, §14.15 The `break` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.15)
[^jls-14-21]: [Java Language Specification, Java SE 21, §14.21 The `yield` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.21)
[^jls-4-2-1]: [Java Language Specification, Java SE 21, §4.2.1 Integral Types and Values](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.1)
[^jls-4-2-2]: [Java Language Specification, Java SE 21, §4.2.2 Integer Operations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.2)
[^jls-5-1-8]: [Java Language Specification, Java SE 21, §5.1.8 Unboxing Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.8)
[^jls-5-6]: [Java Language Specification, Java SE 21, §5.6 Numeric Contexts](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.6)
[^devjava-operators]: [dev.java: Using Operators in Your Programs, Operator Precedence](https://dev.java/learn/language/constructs/basics/using-operators/)
[^jep-361]: [JEP 361: Switch Expressions (JDK 14)](https://openjdk.org/jeps/361)
[^jep-441]: [JEP 441: Pattern Matching for switch (JDK 21)](https://openjdk.org/jeps/441)
[^jep-358]: [JEP 358: Helpful NullPointerExceptions (JDK 14)](https://openjdk.org/jeps/358)
[^math]: [Math (Java SE 21 API): class description and the `addExact`, `multiplyExact`, `toIntExact` methods](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html)
[^math-abs]: [Math (Java SE 21 API): `abs(int)`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#abs(int))
[^math-floormod]: [Math (Java SE 21 API): `floorMod(int, int)`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#floorMod(int,int))
[^string-hashcode]: [String (Java SE 21 API): `hashCode()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#hashCode())
[^map-get]: [Map (Java SE 21 API): `get` and `getOrDefault`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#get(java.lang.Object))
[^javac-g]: [JDK 17 Tool Specifications: javac, `-g` option](https://docs.oracle.com/en/java/javase/17/docs/specs/man/javac.html#option-g)
