---
topic: java.basics.variables-and-types
lang: en
schema: 1
verification:
  status: verified
  checked_at: 2026-10-25
  checked_by: [verify-content]
---

# Questions: Variables, primitive and reference types

> Answer each question before you open **Answer**. The questions go from junior to senior level, like the lesson.

## `type-for-amount` A type for amounts in cents

A payment service stores amounts as whole cents. A single transfer can be up to 50,000,000.00 EUR, that is 5,000,000,000 cents, and every cent must be exact. Which primitive type should the amount field have?

- (a) `long`
- (b) `int`
- (c) `float`
- (d) `short`

<details>
<summary>Answer</summary>

- (a) ✅ A `long` holds integers up to 9,223,372,036,854,775,807, so 5,000,000,000 fits exactly.[^jls-4-2-1]
- (b) ❌ The largest `int` is 2,147,483,647, less than 5,000,000,000; the value would not fit, and sums would overflow silently.[^jls-4-2-1][^jls-4-2-2]
- (c) ❌ A `float` has only 24 bits of precision, so above 2^24 (16,777,216) not every whole number of cents can be represented.[^jls-4-2-3][^jls-5-1-2]
- (d) ❌ A `short` only goes up to 32,767.[^jls-4-2-1]

```yaml
type: single
answer: a
points: 2
level: junior
bloom: apply
difficulty: 1
themes: [primitive-types]
```

</details>

## `wallet-aliasing` Two variables, one wallet

What does this program print?

```java
public class Wallets {
    static class Wallet {
        long cents;
    }

    public static void main(String[] args) {
        final Wallet main = new Wallet();
        Wallet backup = main;
        long limit = 100;
        long copy = limit;
        backup.cents = 500;
        copy = 300;
        main.cents += 1;
        System.out.println(main.cents + " " + backup.cents);
        System.out.println(limit + " " + copy);
        System.out.println(main == backup);
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
501 501
100 300
true
```

`backup = main` copies the reference, so both variables refer to the same `Wallet` object, and a change through either one is visible through the other.[^jls-4-3-1] `copy = limit` copies the value, so changing `copy` leaves `limit` alone.[^jls-4-3-1] `final` stops `main` from being assigned again, but the object's fields can still change.[^jls-4-12-4] `==` on references is `true` because both refer to the same object.[^jls-15-21-3]

```yaml
type: output
answer: |
  501 501
  100 300
  true
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [reference-types]
```

</details>

## `max-plus-two` Past the largest int

<!-- snippet -->
```java
int x = Integer.MAX_VALUE;
x = x + 2;
System.out.println(x);
```

What does the last line print? Answer with the number.

<details>
<summary>Answer</summary>

**Answer:** -2147483647.

`Integer.MAX_VALUE` is 2,147,483,647. The true sum, 2,147,483,649, does not fit in an `int`, and the result of an overflowing addition is the low-order 32 bits of the true sum: 2,147,483,649 − 2^32 = −2,147,483,647. No exception is thrown.[^jls-4-2-1][^jls-4-2-2][^jls-15-18-2]

```yaml
type: numeric
answer: -2147483647
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [integer-overflow]
```

</details>

## `literals-compile` Which declarations compile?

Which of these local variable declarations compile? Select all that apply.

- (a) `long fee = 3_000_000_000;`
- (b) `long fee = 3_000_000_000L;`
- (c) `float rate = 1.5;`
- (d) `byte flags = 100;`
- (e) `int code = 010;`

<details>
<summary>Answer</summary>

- (a) ❌ Without `L` the literal is an `int`, and 3,000,000,000 is too large for an `int` literal; javac reports "integer number too large". The target type does not matter.[^jls-3-10-1]
- (b) ✅ With the `L` suffix the literal is a `long`; underscores between digits are allowed.[^jls-3-10-1]
- (c) ❌ `1.5` is a `double` literal, and `double` to `float` is a narrowing conversion that an assignment does not do implicitly; write `1.5f`.[^jls-3-10-2][^jls-5-2]
- (d) ✅ `100` is a constant expression of type `int` whose value fits in a `byte`, so the assignment may narrow it.[^jls-5-2]
- (e) ✅ It compiles, but a leading `0` makes the literal octal, so `code` is 8, not 10.[^jls-3-10-1]

```yaml
type: multi
answer: [b, d, e]
scoring: partial
points: 2
level: junior
bloom: apply
difficulty: 3
themes: [primitive-types]
```

</details>

## `locals-compile` Local variables, var and final

Each snippet is the body of a method. Which of them compile? Select all that apply.

- (a) `int total; System.out.println(total);`
- (b) `var fee = 35; fee = "35";`
- (c) `var rate = 1.5; rate = rate * 2;`
- (d) `final int retries = 3; retries = 4;`

<details>
<summary>Answer</summary>

- (a) ❌ A local variable gets no default value; it must be definitely assigned before it is read, so javac reports "variable total might not have been initialized".[^jls-4-12-5][^jls-16]
- (b) ❌ `var` infers the type once, from the initializer: `fee` is an `int`, and a `String` cannot be assigned to it.[^jls-14-4-1][^jep286]
- (c) ✅ `rate` is a `double`, and `rate * 2` is a `double` too.[^jls-14-4-1][^jls-5-6]
- (d) ❌ A `final` variable may be assigned only once.[^jls-4-12-4]

```yaml
type: multi
answer: [c]
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [variables]
```

</details>

## `explain-primitive-reference` Primitive or reference?

An interviewer asks: "What is the difference between a primitive type and a reference type in Java?" Answer as you would in the interview, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** Java has eight primitive types: `boolean` and the numeric types `byte`, `short`, `int`, `long`, `char`, `float` and `double`. A variable of a primitive type holds the value itself. Everything else is a reference type: classes, interfaces and arrays. A reference variable holds a reference to an object, or `null`. Assignment copies what the variable holds, so after `b = a` two reference variables point to the same object, and a change through one is visible through the other. `==` compares values for primitives and identity for references; contents are compared with `equals`. Fields get defaults (`0`, `false`, `null`), local variables must be assigned before use.[^jls-4][^jls-4-12-1][^jls-4-12-2][^jls-4-3-1][^jls-15-21-3][^jls-4-12-5]

Your answer covered:

- [i1] The eight primitive types, and that reference types are classes, interfaces and arrays
- [i2] A primitive variable holds the value; a reference variable holds a reference to an object or `null`
- [i3] Assignment copies the reference, so two variables can share one object
- [i4] `==` compares identity for references; `equals` compares contents
- [i5] Fields have default values; local variables must be assigned before use

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: junior
bloom: understand
difficulty: 2
pool: interview
themes: [primitive-types, reference-types]
```

</details>

## `cast-results` Casts and compound assignment

What does this program print?

```java
public class Casts {
    public static void main(String[] args) {
        byte b = 120;
        b += 10;
        System.out.println(b);
        System.out.println((int) -7.9);
        System.out.println((short) 70_000);
        System.out.println((int) 1e10);
        float f = 16_777_217;
        System.out.println(f);
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
-126
-7
4464
2147483647
1.6777216E7
```

- `b += 10` means `b = (byte) (b + 10)`: 130 does not fit in a `byte`, and keeping its low 8 bits gives 130 − 256 = −126.[^jls-15-26-2][^jls-5-1-3]
- Casting a `double` to `int` rounds toward zero, so −7.9 becomes −7.[^jls-5-1-3]
- `(short) 70_000` keeps the low 16 bits: 70,000 − 65,536 = 4,464.[^jls-5-1-3]
- `1e10` is too large for an `int`, so the cast gives the largest `int`.[^jls-5-1-3]
- `int` to `float` is a widening conversion, but a `float` has 24 bits of precision, so 16,777,217 (2^24 + 1) is rounded to 16,777,216.[^jls-5-1-2][^jls-4-2-3]

```yaml
type: output
answer: |
  -126
  -7
  4464
  2147483647
  1.6777216E7
points: 3
level: middle
bloom: apply
difficulty: 3
themes: [numeric-conversions]
```

</details>

## `micros-per-hour` Microseconds in an hour

This line is meant to compute the number of microseconds in an hour, 3,600,000,000:

<!-- snippet -->
```java
long micros = 1000 * 1000 * 3600;
```

It gives −694967296 instead. Which replacements give 3,600,000,000? Select all that apply.

- (a) `long micros = 1000L * 1000 * 3600;`
- (b) `long micros = (long) (1000 * 1000 * 3600);`
- (c) `long micros = 1000 * 1000 * 3600L;`
- (d) `double micros = 1000 * 1000 * 3600;`

<details>
<summary>Answer</summary>

- (a) ✅ With a `long` first operand, the first multiplication is done in 64 bits, and so is the next one, because its left operand is now a `long`.[^jls-4-2-2]
- (b) ❌ The cast applies to the result of the `int` multiplication, which has already overflowed; widening the wrong value keeps it wrong.[^jls-4-2-2][^jls-15-17-1]
- (c) ✅ `1000 * 1000` is 1,000,000, which fits in an `int`; then `1,000,000 * 3600L` is a `long` multiplication.[^jls-4-2-2]
- (d) ❌ The right-hand side is still computed in `int` arithmetic; the overflowed result is then widened to `double`.[^jls-4-2-2][^jls-5-1-2]

```yaml
type: multi
answer: [a, c]
scoring: partial
points: 2
level: middle
bloom: analyze
difficulty: 3
themes: [integer-overflow, numeric-conversions]
```

</details>

## `wrapper-identity` What is guaranteed about boxed values?

<!-- snippet -->
```java
Integer a = 100, b = 100;
Integer c = 1000, d = 1000;
```

Which expressions are guaranteed to be `true` on every Java SE implementation? Select all that apply.

- (a) `a == b`
- (b) `c == d`
- (c) `c.equals(d)`
- (d) `c == 1000`

<details>
<summary>Answer</summary>

- (a) ✅ Boxing a constant expression whose value is between -128 and 127 always gives the same object, so `==` is `true`.[^jls-5-1-7]
- (b) ❌ For other values the JLS disallows any assumption about the identity of boxed values. On JDK 17 with default settings this is `false`; with `-XX:AutoBoxCacheMax=1000` it is `true`.[^jls-5-1-7][^integer-cache-src]
- (c) ✅ `equals` compares the `int` values the objects hold.[^integer-equals]
- (d) ✅ One operand is an `int`, so the `Integer` is unboxed and the numbers are compared.[^jls-15-21-1]

```yaml
type: multi
answer: [a, c, d]
scoring: partial
points: 2
level: middle
bloom: analyze
difficulty: 3
themes: [boxing]
```

</details>

## `limit-npe` A NullPointerException with no null in sight

A service reads daily limits like this:

<!-- snippet -->
```java
Map<String, Integer> dailyLimits = loadLimits();
int limit = dailyLimits.get(currency);
```

For `currency = "CHF"` the second line throws:

```text
java.lang.NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.Map.get(Object)" is null
```

What happened?

- (a) The map has no entry for `"CHF"` (or maps it to `null`), so `get` returned `null`, and unboxing `null` into an `int` throws `NullPointerException`
- (b) `dailyLimits` itself is `null`, so calling `get` on it throws
- (c) The limit for `"CHF"` is above 127, so `Integer` cannot convert it back to an `int`
- (d) An `Integer` cannot be assigned to an `int` without an explicit cast, so the JVM rejects the assignment at run time

<details>
<summary>Answer</summary>

- (a) ✅ Unboxing an `Integer` calls `intValue()`, and unboxing a `null` reference throws `NullPointerException`; the message names `Map.get` as the source of the `null`.[^jls-5-1-8][^java-npe] Check for a missing entry before unboxing.
- (b) ❌ The message says the return value of `Map.get` is `null`, so `get` was called on an existing map.[^java-npe]
- (c) ❌ The -128 to 127 range is about which boxed objects are cached; unboxing works for every `int` value.[^integer-valueof][^jls-5-1-8]
- (d) ❌ Assignment contexts allow unboxing, so the code compiles without a cast.[^jls-5-2]

```yaml
type: single
answer: a
points: 2
level: middle
bloom: analyze
difficulty: 2
themes: [boxing]
```

</details>

## `float-specials` NaN, zeros and infinity

`x` is a `double`. Which statements are true? Select all that apply.

- (a) `x == Double.NaN` is `true` exactly when `x` is NaN
- (b) `Double.isNaN(x)` is `true` exactly when `x` is NaN
- (c) `0.0 == -0.0` is `true`
- (d) `Double.MIN_VALUE` is the most negative finite `double`
- (e) `1.0 / 0` throws `ArithmeticException`

<details>
<summary>Answer</summary>

- (a) ❌ `==` is `false` whenever an operand is NaN, so this is `false` even when `x` is NaN.[^jls-15-21-1]
- (b) ✅ That is the test for NaN; `x != x` also works.[^jls-15-21-1]
- (c) ✅ Positive and negative zero compare equal with `==`, although `Double.equals` tells them apart.[^jls-4-2-3][^double-equivalence]
- (d) ❌ `Double.MIN_VALUE` is the smallest **positive** `double`, 2^-1074; the most negative finite `double` is `-Double.MAX_VALUE`.[^double-min]
- (e) ❌ `0` is promoted to `double`, and floating-point division by zero gives positive infinity without an exception. Only integer division by zero throws.[^jls-5-6][^jls-15-17-2]

```yaml
type: multi
answer: [b, c]
scoring: partial
points: 2
level: middle
bloom: understand
difficulty: 3
themes: [floating-point]
```

</details>

## `explain-int-integer` int versus Integer

An interviewer asks: "What is the difference between `int` and `Integer`? What can go wrong when you mix them?" Answer, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** `int` is a primitive type: the variable holds the number and can't be `null`. `Integer` is its wrapper class: a reference to an object, which can be `null`. The compiler converts between them automatically (boxing and unboxing); for `Integer`, boxing compiles to `Integer.valueOf`. Three things go wrong. Unboxing a `null`, for example the result of `Map.get` for a missing key, throws `NullPointerException`. `==` on two `Integer`s compares identity, and only values from -128 to 127 are guaranteed to be cached, so `==` works in tests with small numbers and fails with larger ones; use `equals`. And each boxed value is a separate object, so boxing in loops and large collections costs memory and allocations.[^jls-4-12-1][^jls-5-1-7][^jls-5-1-8][^integer-valueof][^jls-15-21-3][^jep450]

Your answer covered:

- [i1] `int` holds the value and can't be `null`; `Integer` is a reference to an object and can be `null`
- [i2] The compiler boxes and unboxes automatically (`Integer.valueOf`, `intValue`)
- [i3] Unboxing `null` throws `NullPointerException`
- [i4] `==` on wrappers compares identity; only -128 to 127 are guaranteed cached; use `equals`
- [i5] Boxed values are objects, which costs memory and allocations

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: middle
bloom: understand
difficulty: 3
pool: interview
themes: [boxing]
```

</details>

## `negative-settlement` A negative daily total

A settlement job adds up the day's card payments:

<!-- snippet -->
```java
int totalCents = 0;
for (Payment p : payments) {
    totalCents += p.amountCents();   // amountCents() returns int
}
```

It has worked for a year. On the first day of a big sale, the report shows a negative total, although every payment is positive. What is the most likely cause, and the right fix?

- (a) The sum passed 2,147,483,647 cents and the `int` overflowed silently; accumulate in a `long` with `Math.addExact`, so a future overflow throws instead of corrupting the total
- (b) The `int` lost precision at large values, as floating-point types do; accumulate in a `double` instead
- (c) Java would have thrown an exception on overflow, so a payment with a negative amount must have been processed; add a validation step
- (d) The JIT compiler reordered the additions under load; mark `totalCents` as `volatile`

<details>
<summary>Answer</summary>

- (a) ✅ The largest `int` is 2,147,483,647, about 21.5 million in currency units, and integer addition overflows without any error, usually to a negative number.[^jls-4-2-1][^jls-15-18-2] A `long` has room, and `Math.addExact` throws `ArithmeticException` if even that overflows.[^math-exact]
- (b) ❌ `int` arithmetic is exact until it overflows; `double` would add rounding errors, since amounts like 0.1 can't be represented exactly in binary.[^jls-4-2-2][^bigdecimal-double]
- (c) ❌ The integer operators do not indicate overflow in any way, so a negative total doesn't require a negative payment.[^jls-4-2-2]
- (d) ❌ The loop runs in one thread, so no other thread interferes with it, and `volatile` does not change the range of an `int`: 2,147,483,647 is still the largest value.[^jls-4-2-1]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 2
themes: [integer-overflow]
```

</details>

## `json-payment-id` The web app shows the wrong payment ID

A Java service returns payments as JSON, with `long` IDs written as JSON numbers. Support reports that the web app shows payment `9007199254740992` when the database row and the service log say `9007199254740993`. Smaller IDs are shown correctly. What is the cause, and what is the fix?

- (a) The browser parses JSON numbers as IEEE 754 binary64 values, which cannot hold every integer above 2^53 − 1; send the ID as a JSON string
- (b) The Java `long` overflowed when the ID was generated; switch the ID column and the field to `BigInteger`
- (c) The JSON library rounds every `long` to `int` before writing it; configure it to write 64-bit numbers
- (d) The database stored the ID as a `double`; change the column type to an integer type

<details>
<summary>Answer</summary>

- (a) ✅ JavaScript numbers are binary64, and every integer above `Number.MAX_SAFE_INTEGER` (2^53 − 1) shares its value with another integer; 9007199254740993 becomes 9007199254740992. RFC 8259 notes that with such software, integers in the range [-(2^53)+1, 2^53-1] are interoperable. A string is not converted to a number.[^ecma-safe][^rfc8259-6]
- (b) ❌ 9007199254740993 is far below the largest `long`, 9,223,372,036,854,775,807, and the service log shows the right value.[^jls-4-2-1]
- (c) ❌ An `int` cannot hold a value near 9 × 10^15 at all, so the value would be wildly different, not off by one.[^jls-4-2-1][^jls-5-1-3]
- (d) ❌ The database row and the service log have the right value, so the change happens after the service.

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 3
themes: [floating-point, numeric-conversions]
```

</details>

## `shard-index` A crash once in a blue moon

A router picks one of 10 database shards for an account:

<!-- snippet -->
```java
int index = Math.abs(accountId.hashCode()) % 10;
return shards[index];
```

For a very small number of accounts it throws `ArrayIndexOutOfBoundsException: Index -8 out of bounds for length 10`. Why, and what is the fix?

- (a) For a hash code of `Integer.MIN_VALUE`, `Math.abs` returns `Integer.MIN_VALUE`, and its remainder by 10 is −8; use `Math.floorMod(accountId.hashCode(), 10)`
- (b) `String.hashCode` returns a random value on each JVM start, so the index changes between runs; store the shard number with the account
- (c) The `%` operator throws for negative numbers, and the exception is reported as an index error; use `/` instead
- (d) Two threads write to `index` at the same time, so it sometimes holds a value from another call; make the method `synchronized`

<details>
<summary>Answer</summary>

- (a) ✅ `Math.abs(Integer.MIN_VALUE)` is `Integer.MIN_VALUE`, which is negative.[^math-abs] The remainder of a negative dividend is negative or zero, here −8.[^jls-15-17-3] `Math.floorMod` returns a result with the sign of the divisor, so with 10 shards it is between 0 and 9.[^math-floormod]
- (b) ❌ `String.hashCode` is specified as a formula over the characters, so it is the same on every run and every JVM.[^string-hashcode]
- (c) ❌ `%` works for negative operands; it throws only when the divisor is zero.[^jls-15-17-3]
- (d) ❌ `index` is a local variable, created anew each time the method runs, so calls don't share it; and the value is wrong for this key on every call.[^jls-4-12-3]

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

## `boxing-memory` A cache of balances

A service on JDK 21 keeps 20 million account balances in memory in a `Map<Long, Long>` and spends much of its time in garbage collection. Which statements are true for its 64-bit HotSpot JVM with the default object header layout? Select all that apply.

- (a) Each `Long` key and value is a separate object with its own header, 12 to 16 bytes before its 8 bytes of value, depending on JVM configuration
- (b) Code such as `Long total = 0L; for (...) total += amount;` can allocate a new `Long` on every iteration
- (c) Starting the JVM with a large `-XX:AutoBoxCacheMax` removes the per-entry cost, because every boxed value then comes from the cache
- (d) A `HashMap` stores `Long` values inline in its table, the way a `long[]` stores its elements, so boxing costs nothing extra there

<details>
<summary>Answer</summary>

- (a) ✅ Boxing creates a wrapper object, and with the traditional header layout, the default through JDK 26, object headers in the 64-bit HotSpot JVM take 96 to 128 bits, depending on configuration; a `long` value is 64 bits. (Compact 64-bit headers are opt-in in JDK 24 and 25 and the default from JDK 27.)[^jls-5-1-7][^jep450][^jep534][^jls-4-2]
- (b) ✅ `total += amount` unboxes, adds and boxes the result again; outside the cached range `Long.valueOf` creates a new object. On JDK 17, a million such additions allocated about 24 MB.[^jls-15-26-2][^jls-5-1-7][^long-valueof]
- (c) ❌ `-XX:AutoBoxCacheMax` sizes the `Integer` cache, not the `Long` cache, and balances are spread over a far larger range than any cache.[^integer-cache-src][^long-valueof]
- (d) ❌ A variable of type `Long` holds a reference to an object, not the number itself; a `long[]` holds the values.[^jls-4-12-2][^jls-4-3-1]

```yaml
type: multi
answer: [a, b]
scoring: partial
points: 3
level: senior
bloom: evaluate
difficulty: 4
themes: [boxing]
```

</details>

## `explain-numeric-safety` Numbers you can trust in a payment service

An interviewer asks: "Which numeric mistakes do you guard against in a payment service, and how?" Answer, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** First, overflow: Java integer arithmetic wraps silently, so amounts and totals go into `long` (or `BigDecimal` when fractions of a minor unit matter), and where a wrong number is worse than a failed request I use `Math.addExact`, `multiplyExact` and `toIntExact`. I watch for `int` arithmetic that overflows before it is widened, such as `a * b` assigned to a `long`, and for compound assignments that narrow silently; JDK 21's `-Xlint:lossy-conversions` reports those. Second, `double` is not used for money, because values like 0.1 are not exact in binary. Third, edge cases: `Math.abs(Integer.MIN_VALUE)` is negative, so hash-based routing uses `Math.floorMod`. Fourth, boxing: wrappers are compared with `equals`, never `==`, and unboxing `null` is a `NullPointerException`. Fifth, boundaries: IDs above 2^53 − 1 are sent to JSON clients as strings.[^jls-4-2-2][^math-exact][^jls-15-26-2][^javac-lint][^bigdecimal-double][^math-abs][^math-floormod][^jls-5-1-7][^jls-5-1-8][^rfc8259-6]

Your answer covered:

- [i1] Integer overflow is silent; amounts and totals in `long` or `BigDecimal`, with `Math.*Exact` where overflow must be caught
- [i2] Overflow before widening and lossy compound assignment, and a way to find them (code review, `-Xlint:lossy-conversions`)
- [i3] No `double` for money, because of binary rounding
- [i4] `Math.abs(Integer.MIN_VALUE)` and `Math.floorMod` for hash-based routing
- [i5] Wrappers: `equals` instead of `==`, and `null` when unboxing
- [i6] IDs above 2^53 − 1 as strings in JSON

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1, i6: 1}
level: senior
bloom: evaluate
difficulty: 4
pool: interview
themes: [integer-overflow, numeric-conversions, boxing]
```

</details>

[^jls-3-10-1]: [Java Language Specification, Java SE 21, §3.10.1 Integer Literals](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.10.1)
[^jls-3-10-2]: [Java Language Specification, Java SE 21, §3.10.2 Floating-Point Literals](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.10.2)
[^jls-4]: [Java Language Specification, Java SE 21, Chapter 4 Types, Values, and Variables (introduction)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html)
[^jls-4-2]: [Java Language Specification, Java SE 21, §4.2 Primitive Types and Values](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2)
[^jls-4-2-1]: [Java Language Specification, Java SE 21, §4.2.1 Integral Types and Values](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.1)
[^jls-4-2-2]: [Java Language Specification, Java SE 21, §4.2.2 Integer Operations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.2)
[^jls-4-2-3]: [Java Language Specification, Java SE 21, §4.2.3 Floating-Point Types and Values](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.3)
[^jls-4-3-1]: [Java Language Specification, Java SE 21, §4.3.1 Objects](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.3.1)
[^jls-4-12-1]: [Java Language Specification, Java SE 21, §4.12.1 Variables of Primitive Type](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.1)
[^jls-4-12-2]: [Java Language Specification, Java SE 21, §4.12.2 Variables of Reference Type](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.2)
[^jls-4-12-3]: [Java Language Specification, Java SE 21, §4.12.3 Kinds of Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.3)
[^jls-4-12-4]: [Java Language Specification, Java SE 21, §4.12.4 `final` Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4)
[^jls-4-12-5]: [Java Language Specification, Java SE 21, §4.12.5 Initial Values of Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.5)
[^jls-5-1-2]: [Java Language Specification, Java SE 21, §5.1.2 Widening Primitive Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.2)
[^jls-5-1-3]: [Java Language Specification, Java SE 21, §5.1.3 Narrowing Primitive Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.3)
[^jls-5-1-7]: [Java Language Specification, Java SE 21, §5.1.7 Boxing Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.7)
[^jls-5-1-8]: [Java Language Specification, Java SE 21, §5.1.8 Unboxing Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.8)
[^jls-5-2]: [Java Language Specification, Java SE 21, §5.2 Assignment Contexts](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.2)
[^jls-5-6]: [Java Language Specification, Java SE 21, §5.6 Numeric Contexts](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.6)
[^jls-14-4-1]: [Java Language Specification, Java SE 21, §14.4.1 Local Variable Declarators and Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.4.1)
[^jls-15-17-1]: [Java Language Specification, Java SE 21, §15.17.1 Multiplication Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.1)
[^jls-15-17-2]: [Java Language Specification, Java SE 21, §15.17.2 Division Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.2)
[^jls-15-17-3]: [Java Language Specification, Java SE 21, §15.17.3 Remainder Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.3)
[^jls-15-18-2]: [Java Language Specification, Java SE 21, §15.18.2 Additive Operators for Numeric Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.2)
[^jls-15-21-1]: [Java Language Specification, Java SE 21, §15.21.1 Numerical Equality Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.1)
[^jls-15-21-3]: [Java Language Specification, Java SE 21, §15.21.3 Reference Equality Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.3)
[^jls-15-26-2]: [Java Language Specification, Java SE 21, §15.26.2 Compound Assignment Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.26.2)
[^jls-16]: [Java Language Specification, Java SE 21, Chapter 16 Definite Assignment](https://docs.oracle.com/javase/specs/jls/se21/html/jls-16.html)
[^jep286]: [JEP 286: Local-Variable Type Inference (JDK 10)](https://openjdk.org/jeps/286)
[^jep450]: [JEP 450: Compact Object Headers (Experimental, JDK 24)](https://openjdk.org/jeps/450)
[^jep534]: [JEP 534: Compact Object Headers by Default (JDK 27)](https://openjdk.org/jeps/534)
[^integer-valueof]: [Integer.valueOf(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#valueOf(int))
[^integer-equals]: [Integer.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#equals(java.lang.Object))
[^long-valueof]: [Long.valueOf(long) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Long.html#valueOf(long))
[^integer-cache-src]: [OpenJDK jdk17u, `Integer.java`: `IntegerCache` and `-XX:AutoBoxCacheMax`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/Integer.java)
[^double-min]: [Double.MIN_VALUE (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#MIN_VALUE)
[^double-equivalence]: [Double (Java SE 21 API): Floating-point Equality, Equivalence, and Comparison](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#equivalenceRelation)
[^math-exact]: [Math.addExact, multiplyExact, toIntExact (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#addExact(int,int))
[^math-abs]: [Math.abs(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#abs(int))
[^math-floormod]: [Math.floorMod(int, int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#floorMod(int,int))
[^string-hashcode]: [String.hashCode() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#hashCode())
[^bigdecimal-double]: [BigDecimal(double) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#%3Cinit%3E(double))
[^java-npe]: [JDK 21 Tool Specifications: java, Advanced Runtime Options (`-XX:+ShowCodeDetailsInExceptionMessages`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#advanced-runtime-options-for-java)
[^javac-lint]: [JDK 21 Tool Specifications: javac, `-Xlint` keys](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-Xlint-custom)
[^ecma-safe]: [ECMAScript 2025 Language Specification, §21.1.2.6 Number.MAX_SAFE_INTEGER](https://tc39.es/ecma262/2025/#sec-number.max_safe_integer)
[^rfc8259-6]: [RFC 8259, §6 Numbers](https://www.rfc-editor.org/rfc/rfc8259#section-6)
