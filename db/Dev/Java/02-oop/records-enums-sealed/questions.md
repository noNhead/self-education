---
topic: java.oop.records-enums-sealed
lang: en
schema: 1
verification:
  status: verified
  checked_at: 2026-10-28
  checked_by: [verify-content]
---

# Questions: Records, enums and sealed types

> Answer each question before you open **Answer**. The questions go from junior to senior level, like the lesson.

## `record-members` What a record declaration gives you

A colleague declares:

<!-- snippet -->
```java
public record Money(long minorUnits, String currency) { }
```

Which statement about `Money` is true?

- (a) It has the accessors `getMinorUnits()` and `getCurrency()`, a no-argument constructor and setters for both components.
- (b) It has the accessors `minorUnits()` and `currency()`, a constructor `Money(long, String)`, and `equals`, `hashCode` and `toString` over both components.
- (c) It has the accessors `minorUnits()` and `currency()`, but `equals` compares references unless the record overrides it.
- (d) It has public fields `minorUnits` and `currency` that callers read directly, and a constructor `Money(long, String)`.

<details>
<summary>Answer</summary>

- (a) ❌ Accessors have the component's name, without a `get` prefix, and the component fields are `final`, so there are no setters. A record does not get a default (no-argument) constructor; it gets a canonical constructor with the components as parameters.[^jls-8-10-3][^jls-8-10-4]
- (b) ✅ For each component the compiler declares a `private final` field and a `public` accessor with the component's name; the canonical constructor takes the components in header order; `equals`, `hashCode` and `toString` are derived from all components.[^jls-8-10-1][^jls-8-10-3][^jls-8-10-4]
- (c) ❌ The implicitly declared `equals` returns true when the argument is the same record class and every component is equal.[^jls-8-10-3][^record-equals]
- (d) ❌ Component fields are `private`; callers use the accessors.[^jls-8-10-3]

```yaml
type: single
answer: b
points: 1
level: junior
bloom: remember
difficulty: 1
themes: [records]
```

</details>

## `compact-normalize-output` A compact constructor that normalizes

What does this program print?

```java
import java.util.Locale;

public class Main {
    record Iban(String value) {
        Iban {
            value = value.replace(" ", "").toUpperCase(Locale.ROOT);
        }
    }

    public static void main(String[] args) {
        Iban a = new Iban("de89 3704 0044 0532 0130 00");
        Iban b = new Iban("DE89370400440532013000");
        System.out.println(a);
        System.out.println(a.equals(b) + " " + (a.hashCode() == b.hashCode()));
        System.out.println(a.value().length());
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
Iban[value=DE89370400440532013000]
true true
22
```

The compact constructor reassigns its implicit parameter `value`; after the body, the field is assigned from that parameter, so both records store the same normalized string.[^jls-8-10-4-2] The generated `equals` compares the components with `String.equals`, and equal records have equal hash codes.[^jls-8-10-3][^record-hashcode] `toString` shows the class name and the component's name and value.[^jls-8-10-3]

```yaml
type: output
answer: |
  Iban[value=DE89370400440532013000]
  true true
  22
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [records]
```

</details>

## `enum-api-output` values(), ordinal() and valueOf()

What does this program print?

```java
public class Main {
    enum Status { NEW, AUTHORIZED, CAPTURED, REFUNDED }

    public static void main(String[] args) {
        Status s = Status.valueOf("CAPTURED");
        System.out.println(s.ordinal() + " " + s.name());
        System.out.println(Status.values().length + " " + Status.values()[1]);
        System.out.println(s.compareTo(Status.REFUNDED) < 0);
        try {
            Status.valueOf("Captured");
            System.out.println("found");
        } catch (IllegalArgumentException e) {
            System.out.println("not found");
        }
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
2 CAPTURED
4 AUTHORIZED
true
not found
```

Ordinals count from 0 in declaration order, so `CAPTURED` is 2.[^enum-ordinal] `values()` returns the four constants in declaration order.[^jls-8-9-3] `compareTo` orders constants by declaration, and `CAPTURED` comes before `REFUNDED`.[^enum-compareto] `valueOf` needs the exact name: `"Captured"` does not match `CAPTURED`, so it throws `IllegalArgumentException`.[^enum-valueof]

```yaml
type: output
answer: |
  2 CAPTURED
  4 AUTHORIZED
  true
  not found
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [enums]
```

</details>

## `enum-members-compile` Fields and constructors in an enum

<!-- snippet -->
```java
enum Currency {
    EUR(2), JPY(0);
    private final int digits;
    /* constructor goes here */
}
```

Which of these compile? Assume each one is tried on its own, with the rest of the code unchanged. Select all that apply.

- (a) `Currency(int digits) { this.digits = digits; }` as the constructor
- (b) `public Currency(int digits) { this.digits = digits; }` as the constructor
- (c) The constructor from (a), and in another class: `Currency c = new Currency(2);`
- (d) The constructor from (a), a method `int digits() { return digits; }`, and in another class: `if (c == Currency.EUR) { ... }`

<details>
<summary>Answer</summary>

- (a) ✅ An enum constructor without an access modifier is `private`; the arguments after each constant are passed to it.[^jls-8-9-2][^jls-8-9-1]
- (b) ❌ An enum constructor must not be `public` or `protected`; javac 17 reports `modifier public not allowed here`.[^jls-8-9-2]
- (c) ❌ Explicitly instantiating an enum class is a compile-time error (javac 17: `enum types may not be instantiated`); the constants are the only instances.[^jls-8-9]
- (d) ✅ An enum body can declare methods like a normal class, and `==` is a valid way to compare enum constants because each constant is a single instance.[^jls-8-9-2][^jls-8-9-1]

```yaml
type: multi
answer: [a, d]
scoring: partial
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [enums, constructors]
```

</details>

## `sealed-subclasses-compile` Permitted subclasses

All of these are nested in one class:

<!-- snippet -->
```java
sealed interface PaymentMethod permits Card, BankTransfer, Wallet { }
```

Which declarations compile? Assume each one is tried together with valid declarations of the other permitted types. Select all that apply.

- (a) `record Card(String last4) implements PaymentMethod { }`
- (b) `static class BankTransfer implements PaymentMethod { }`
- (c) `static non-sealed class Wallet implements PaymentMethod { }`
- (d) `static final class Voucher implements PaymentMethod { }`
- (e) `enum Wallet implements PaymentMethod { APPLE_PAY, GOOGLE_PAY }`

<details>
<summary>Answer</summary>

- (a) ✅ A record is implicitly `final`, so it can implement a sealed interface without a modifier.[^jls-8-1-1-2][^jls-8-10]
- (b) ❌ A class with a sealed direct superinterface must be declared `final`, `sealed` or `non-sealed`; javac 17 reports `sealed, non-sealed or final modifiers expected`.[^jls-8-1-1-2]
- (c) ✅ `non-sealed` reopens this branch of the hierarchy to any subclass.[^jls-8-1-1-2]
- (d) ❌ `Voucher` is not listed in `permits`; javac 17 reports `class is not allowed to extend sealed class: PaymentMethod (as it is not listed in its permits clause)`.[^jls-8-1-5]
- (e) ✅ An enum class is implicitly `final` or implicitly `sealed`, so it can implement a sealed interface.[^jls-8-1-1-2][^jls-8-9]

```yaml
type: multi
answer: [a, c, e]
scoring: partial
points: 2
level: junior
bloom: apply
difficulty: 3
themes: [sealed-types]
```

</details>

## `explain-three-features` Records, enums and sealed types

An interviewer asks: "What are records, enums and sealed types in Java, and when would you use each one?" Answer as you would in the interview.

<details>
<summary>Answer</summary>

**Model answer:** A record is a class for plain data: its header lists the components, and the compiler derives `private final` fields, accessors, a canonical constructor and `equals`, `hashCode` and `toString`; a compact constructor validates or normalizes the input. An enum is a class with a fixed set of instances, its constants, which can have fields, a constructor and methods. A sealed class or interface lists its permitted direct subclasses, and each of them must be `final`, `sealed` or `non-sealed`. I would use an enum for a fixed list such as payment statuses or currencies, records for values such as `Money` or DTOs, and a sealed interface of records when there is a fixed set of kinds that carry different data, such as approved, declined or pending results; a `switch` over it can then be exhaustive without `default`.[^jls-8-10][^jls-8-10-3][^jls-8-10-4-2][^jls-8-9][^jls-8-1-1-2][^jls-14-11-1-1][^jep-409]

- [i1] A record's header defines its state; the compiler generates fields, accessors, canonical constructor, `equals`, `hashCode` and `toString`
- [i2] A compact constructor validates or normalizes the components
- [i3] An enum has a fixed set of instances, which can have fields, a constructor and methods
- [i4] A sealed type lists its permitted subclasses with `permits`, and each is `final`, `sealed` or `non-sealed`
- [i5] Enum for a fixed list of values, sealed interface of records for a fixed set of kinds with different data, with exhaustive switches

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: junior
bloom: understand
pool: interview
themes: [records, enums, sealed-types]
```

</details>

## `array-component-output` A record with an array

What does this program print?

```java
import java.util.Arrays;

public class Main {
    record Batch(String id, long[] amounts) { }

    public static void main(String[] args) {
        long[] amounts = { 100, 200 };
        Batch a = new Batch("B-1", amounts);
        Batch b = new Batch("B-1", new long[] { 100, 200 });
        System.out.println(a.equals(b));
        amounts[0] = 999;
        System.out.println(a.amounts()[0]);
        System.out.println(Arrays.equals(a.amounts(), b.amounts()));
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
false
999
false
```

The generated `equals` compares a reference component with its own `equals`, and an array inherits `Object.equals`, which compares identity, so two batches with the same amounts are not equal.[^jls-8-10-3] The implicit constructor stores the reference it receives and the accessor returns the field, so the caller's change to `amounts` is visible through `a.amounts()`.[^jls-8-10-3][^jls-8-10-4] A record is only shallowly immutable.[^record-api]

```yaml
type: output
answer: |
  false
  999
  false
points: 2
level: middle
bloom: apply
difficulty: 3
themes: [records, equals-contract, defensive-copying]
```

</details>

## `fix-shallow-list` A record whose lines change

`record Order(String id, List<String> lines) { }` is validated when it is created: the lines must not be empty. Callers build the list in an `ArrayList`, create the `Order`, and some of them keep adding to their list afterwards; orders then change after validation. Which change to `Order` prevents that?

- (a) A compact constructor with `lines = List.copyOf(lines);` after the validation.
- (b) A compact constructor with `lines = Collections.unmodifiableList(lines);` after the validation.
- (c) Declaring the component as `final List<String> lines` in the header.
- (d) An explicit accessor `public List<String> lines() { return new ArrayList<>(lines); }`.

<details>
<summary>Answer</summary>

- (a) ✅ `List.copyOf` returns an unmodifiable list that does not reflect later changes to the original, so the record no longer shares the caller's list.[^list-copyof][^list-unmodifiable] The compact constructor assigns the field from the reassigned parameter.[^jls-8-10-4-2]
- (b) ❌ `unmodifiableList` returns a *view* whose reads go through to the original list, so the caller's later `add` calls are still visible.[^collections-unmodifiablelist]
- (c) ❌ The component field is already `final`; `final` stops reassigning the field, not changing the list it refers to.[^jls-8-10-3][^record-api]
- (d) ❌ This protects the record from readers, but the field still refers to the caller's `ArrayList`, so the caller's changes still reach it.[^jls-8-10-4]

```yaml
type: single
answer: a
points: 2
level: middle
bloom: apply
difficulty: 3
themes: [records, defensive-copying, unmodifiable-collections]
```

</details>

## `constant-body-output` Constants with bodies

What does this program print?

```java
public class Main {
    enum Fee {
        FLAT { long of(long amount) { return 25; } },
        PERCENT { long of(long amount) { return amount / 100; } },
        NONE;

        long of(long amount) { return 0; }
    }

    public static void main(String[] args) {
        System.out.println(Fee.FLAT.of(5_000) + " " + Fee.PERCENT.of(5_000) + " " + Fee.NONE.of(5_000));
        System.out.println(Fee.FLAT.getClass() == Fee.class);
        System.out.println(Fee.NONE.getClass() == Fee.class);
        System.out.println(Fee.FLAT.getDeclaringClass() == Fee.class);
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
25 50 0
false
true
true
```

A constant's class body declares an anonymous subclass of the enum class, and its methods override the enum's own `of`; `NONE` has no body and uses the enum's method.[^jls-8-9-1] So `FLAT.getClass()` is that anonymous subclass, not `Fee`, while `NONE.getClass()` is `Fee`. `getDeclaringClass()` returns the enum class for every constant.[^enum-getdeclaringclass]

```yaml
type: output
answer: |
  25 50 0
  false
  true
  true
points: 2
level: middle
bloom: apply
difficulty: 3
themes: [enums, overriding]
```

</details>

## `enum-static-registry` Registering constants in a map

<!-- snippet -->
```java
import java.util.HashMap;
import java.util.Map;

enum Currency {
    EUR("978"), USD("840");

    private static final Map<String, Currency> BY_CODE = new HashMap<>();
    private final String numericCode;

    Currency(String numericCode) {
        this.numericCode = numericCode;
        BY_CODE.put(numericCode, this);
    }
}
```

What happens?

- (a) It does not compile: an enum constructor must not refer to a static field of the enum that is not a constant variable.
- (b) It compiles, and initializing the enum throws `NullPointerException` because `BY_CODE` is still `null` when the constructors run.
- (c) It compiles and works: the map contains both currencies after the class is initialized.
- (d) It compiles, but the map ends up empty because `BY_CODE` is reinitialized after the constructors have run.

<details>
<summary>Answer</summary>

- (a) ✅ The JLS makes this a compile-time error; javac 17 reports `illegal reference to static field from initializer`. Fill the map in a `static` block after the constants instead.[^jls-8-9-2]
- (b) ❌ This is what would happen without the rule: the constants are created before the other static fields are initialized, and the JLS gives this code as the example of a `NullPointerException` that the rule prevents.[^jls-8-9-2][^jls-8-9-3]
- (c) ❌ The constants are initialized before `BY_CODE`, so the constructor cannot use the map; the compiler rejects the code.[^jls-8-9-2][^jls-8-9-3]
- (d) ❌ The code never gets that far: it does not compile.[^jls-8-9-2]

```yaml
type: single
answer: a
points: 2
level: middle
bloom: analyze
difficulty: 3
themes: [enums, class-initialization]
```

</details>

## `model-gateway-response` Modelling a gateway response

An interviewer asks: "A payment gateway answers in one of three ways: approved, with an authorization code and the amount; declined, with a reason code; or pending, with a redirect URL for 3-D Secure. Every part of the code that handles a response must be flagged by the compiler when a fourth kind is added. How would you model it?"

- (a) A sealed interface `PaymentResult permits Approved, Declined, Pending`, with a record for each kind, handled by `switch` expressions without `default`.
- (b) An enum `PaymentResult { APPROVED, DECLINED, PENDING }` with fields `authCode`, `reasonCode` and `redirectUrl` that are set for each payment.
- (c) A public interface `PaymentResult` with three implementing classes, handled with `instanceof` checks and a final `else` that throws.
- (d) An abstract class `PaymentResult` with a package-private constructor and three subclasses in the same package, handled by `switch` expressions without `default`.

<details>
<summary>Answer</summary>

- (a) ✅ Each kind carries its own data in a record, and the sealed interface fixes the set of kinds, so a switch that covers all permitted subtypes is exhaustive and stops compiling when a fourth is added.[^jep-409][^jls-14-11-1-1][^jep-441]
- (b) ❌ A switch over an enum would be checked for exhaustiveness, but an enum constant is a single instance shared by the whole program, so it cannot hold the data of one payment; JEP 409 describes enums as modelling a fixed number of instances, not kinds of values.[^jls-8-9][^jep-409][^jls-14-11-1-1]
- (c) ❌ Any class can implement an open interface, and the compiler cannot check that the `instanceof` tests cover all cases; JEP 409 shows that no error is reported when a test is missing.[^jep-409]
- (d) ❌ A package-private constructor limits subclasses but does not make the class sealed, so a switch over it cannot be exhaustive without `default`; JEP 409 calls this approach "useless when the goal is modeling alternatives".[^jep-409][^jls-14-11-1-1]

```yaml
type: single
answer: a
points: 2
level: middle
bloom: evaluate
difficulty: 2
pool: interview
themes: [sealed-types, records, switch]
```

</details>

## `unlisted-subclass-error` A plug-in compiled against the old interface

A library made its public interface `PaymentResult` sealed in version 2, with `permits Approved, Declined`. A plug-in JAR compiled against version 1, when the interface was open, contains `public final class Refunded implements PaymentResult`. The service runs with library version 2 and the old plug-in. Which error does the JVM throw when it loads `Refunded`? Type the class name of the error.

<details>
<summary>Answer</summary>

**Answer:** `IncompatibleClassChangeError`

A sealed interface's class file has a `PermittedSubclasses` attribute. When the JVM derives a class whose superinterface has that attribute and the class is not listed, derivation throws `IncompatibleClassChangeError`; JDK 17 reports `class Refunded cannot implement sealed interface PaymentResult`.[^jvms-5-3-5][^jvms-4-7-31] The JLS warns that making a freely extensible interface sealed has this effect on pre-existing subclasses.[^jls-13-5-2]

```yaml
type: text
answer: [IncompatibleClassChangeError, java.lang.IncompatibleClassChangeError]
points: 1
level: middle
bloom: understand
difficulty: 3
themes: [sealed-types, binary-compatibility]
```

</details>

## `renamed-constant` Payments that no longer load

The payment service maps `PaymentStatus` with `@Enumerated(EnumType.STRING)`. Yesterday's release renamed the constant `CAPTURED` to `SETTLED`. Since then, loading older payments fails with:

```text
java.lang.IllegalArgumentException: No enum constant com.acme.payments.PaymentStatus.CAPTURED
```

What is the cause, and what is the right fix?

- (a) The column stores `name()`, and no constant has that name any more. Migrate the stored values with the rename (or keep the old name), and from now on map a stable code, such as an `@EnumeratedValue` field.
- (b) `EnumType.STRING` is fragile. Switch the mapping to `EnumType.ORDINAL`, which does not depend on names, and the existing rows will load again.
- (c) The persistence provider cached the enum class from the previous release. Restart all instances so that the new class is loaded.
- (d) Override `toString()` in `PaymentStatus` so that `SETTLED` returns `"CAPTURED"`; the provider then finds the old value again.

<details>
<summary>Answer</summary>

- (a) ✅ With `STRING`, each value is stored as the constant's name, so renaming a constant orphans the stored rows, and `valueOf` throws `IllegalArgumentException` for the old name.[^jpa-enumerated][^enum-valueof] `@EnumeratedValue` (new in Jakarta Persistence 3.2; for a `STRING` mapping the field must be a `String`) maps a `final` field of the enum instead, and an attribute converter can do the same in earlier versions.[^jpa-enumeratedvalue][^jpa31-converter]
- (b) ❌ The existing column holds strings, and ordinals break silently whenever constants are inserted or reordered.[^jpa-enumerated][^enum-ordinal][^jls-13-4-26]
- (c) ❌ The error comes from the data, not from a stale class: the new class really has no constant named `CAPTURED`.[^enum-valueof]
- (d) ❌ The `STRING` mapping uses the `name` of the constant, and `name()` is `final` and returns the declared name; `toString` is not involved.[^jpa-enumerated][^enum-name]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 3
themes: [enum-persistence, enums]
```

</details>

## `ordinal-default-mapping` A constant inserted in the middle

A JPA entity has a field `private PaymentStatus status;` with no `@Enumerated` annotation and no converter. The enum is `PaymentStatus { PENDING, AUTHORIZED, CAPTURED, DECLINED }`. A release inserts `REVIEW` after `PENDING`. What happens to rows written before the release?

- (a) They load without errors, but rows that were `AUTHORIZED` now read as `REVIEW`, `CAPTURED` as `AUTHORIZED` and `DECLINED` as `CAPTURED`; only `PENDING` rows keep their meaning.
- (b) The application fails at startup because the persistence provider detects that the enum has changed.
- (c) Nothing changes: without `@Enumerated` the provider stores the constant's name.
- (d) Every row whose stored value is greater than 0 throws `IllegalArgumentException` when it is loaded.

<details>
<summary>Answer</summary>

- (a) ✅ Without `@Enumerated` (and without an `@EnumeratedValue` field) the mapping is `ORDINAL`, so the column holds positions; after the insert, positions 1, 2 and 3 belong to `REVIEW`, `AUTHORIZED` and `CAPTURED`.[^jpa-enumerated][^enum-ordinal] Reordering or inserting constants is binary compatible, so nothing fails.[^jls-13-4-26]
- (b) ❌ The specification defines a mapping to ordinal values, not a check for changes in the enum.[^jpa-enumerated]
- (c) ❌ The default is `ORDINAL`, not `STRING`.[^jpa-enumerated]
- (d) ❌ All stored values 0 to 3 are still valid positions in the new enum, so each one maps to some constant; that is what makes the bug silent.[^enum-ordinal]

```yaml
type: single
answer: a
points: 2
level: senior
bloom: apply
difficulty: 3
themes: [enum-persistence]
```

</details>

## `turkish-pod` A status filter that fails on one server

An endpoint parses `?status=pending` with `PaymentStatus.valueOf(param.toUpperCase())`. It works on three of four servers. On the fourth, every request with `status=pending` fails with:

```text
java.lang.IllegalArgumentException: No enum constant com.acme.payments.PaymentStatus.PENDİNG
```

The client sends exactly the ASCII text `pending`. What is the cause?

- (a) The fourth server's default locale is Turkish, where `toUpperCase()` maps `i` to `İ`; the code should use `toUpperCase(Locale.ROOT)`.
- (b) The fourth server runs an older JDK on which `valueOf` is case-sensitive; upgrading the JDK fixes it.
- (c) The request arrives there with a Turkish character in it; the endpoint should reject non-ASCII input.
- (d) The enum class was loaded by a different class loader on that server, so its constants have different names.

<details>
<summary>Answer</summary>

- (a) ✅ `toUpperCase()` without an argument uses the default locale, and its Javadoc warns that in a Turkish locale `i` becomes `İ` (U+0130); for locale-insensitive strings it recommends `toUpperCase(Locale.ROOT)`.[^string-touppercase] `valueOf` then gets `"PENDİNG"`, which matches no constant.[^enum-valueof]
- (b) ❌ `valueOf` always requires the exact name of a constant; and the code upper-cases the input first, so case is not the problem.[^enum-valueof]
- (c) ❌ The stem says the client sends plain ASCII; the `İ` is produced on the server by the case conversion.[^string-touppercase]
- (d) ❌ Constant names come from the enum declaration, not from the class loader.[^enum-name]

```yaml
type: single
answer: a
points: 2
level: senior
bloom: analyze
difficulty: 3
themes: [enum-persistence, locale]
```

</details>

## `new-permitted-subtype` A new kind of result in a shared library

Version 2.0 of a shared `payments-api` library adds `PartiallyApproved` to `sealed interface PaymentResult permits Approved, Declined, Pending`. Five services on Java 21 use the library; each has `switch` expressions over `PaymentResult` that cover the three old kinds and have no `default`. Select all statements that are true.

- (a) Class files of the services compiled against 1.x still load and link when they run with 2.0.
- (b) A service recompiled against 2.0 fails to compile at each of those switches until it handles `PartiallyApproved`.
- (c) A service that was not recompiled throws `MatchException` when one of those switches meets a `PartiallyApproved` value.
- (d) The JVM refuses to load a service class whose switch does not cover `PartiallyApproved`.
- (e) Adding `default -> ...` to every switch keeps the compiler's check for kinds added in later versions.

<details>
<summary>Answer</summary>

- (a) ✅ Adding a class or interface to the permitted subclasses of a sealed interface does not break compatibility with pre-existing binaries.[^jls-13-5-2]
- (b) ✅ After the change, the cases no longer cover all permitted subtypes, so the switch is not exhaustive and does not compile.[^jls-14-11-1-1]
- (c) ✅ When no switch label applies to a non-null value, a switch expression throws `MatchException`; the JLS calls the change "migration incompatible".[^jls-15-28-2][^jls-13-4-2-1]
- (d) ❌ The JVM is not required to perform exhaustiveness checks when linking a class file that contains an exhaustive switch.[^jls-13-4-2-1]
- (e) ❌ A match-all clause makes every switch exhaustive, so a new kind is only discovered at run time; JEP 441 says such a clause "risks sweeping exhaustiveness errors under the rug".[^jep-441]

```yaml
type: multi
answer: [a, b, c]
scoring: partial
points: 3
level: senior
bloom: analyze
difficulty: 4
themes: [sealed-types, binary-compatibility, api-design]
```

</details>

## `tampered-limit` A crafted serialized limit

A service reads `TransferLimit` objects with Java serialization from a queue. A security review asks what happens when someone writes a stream with `maxMinor = -1` into the queue. There are two versions of the class; both reject negative values in their constructor:

<!-- snippet -->
```java
// version 1
final class TransferLimit implements Serializable {
    private final long maxMinor;
    TransferLimit(long maxMinor) {
        if (maxMinor < 0) throw new IllegalArgumentException("negative limit");
        this.maxMinor = maxMinor;
    }
}

// version 2
record TransferLimit(long maxMinor) implements Serializable {
    TransferLimit {
        if (maxMinor < 0) throw new IllegalArgumentException("negative limit");
    }
}
```

Which statement is correct?

- (a) Version 1 deserializes an object with `maxMinor == -1`; version 2 throws `InvalidObjectException`, because a record is created through its canonical constructor.
- (b) Both versions reject the stream, because deserialization calls the constructor of every serializable class.
- (c) Both versions accept the stream, because deserialization never runs constructors.
- (d) Version 1 rejects the stream and version 2 accepts it, because the record does not define `readObject`.

<details>
<summary>Answer</summary>

- (a) ✅ For an ordinary serializable class, "field initializers and constructors are not executed" during deserialization; the field gets the value from the stream. A record is deserialized by invoking its canonical constructor with the stream values, and an exception from the constructor becomes an `InvalidObjectException`. The lesson's `Wire` example shows both outcomes on JDK 17.[^serial-input][^serial-record]
- (b) ❌ Only the no-argument constructor of the first non-serializable superclass runs for an ordinary class, not the class's own constructor.[^serial-input]
- (c) ❌ Records are the exception: their canonical constructor runs.[^serial-record]
- (d) ❌ `readObject` methods are ignored for records anyway; the canonical constructor is what runs.[^serial-record]

Records close this one hole, not the general risk: Oracle's Secure Coding Guidelines say that deserialization of untrusted data is "inherently dangerous and should be avoided".[^secure-coding]

```yaml
type: single
answer: a
points: 2
level: senior
bloom: analyze
difficulty: 3
themes: [serialization, records]
```

</details>

## `records-and-jpa` Records next to JPA entities

An interviewer asks: "Would you make your JPA entities records? Where do records fit in a Spring service that uses JPA?" Answer as you would in the interview.

<details>
<summary>Answer</summary>

**Model answer:** No. Jakarta Persistence 3.2 says outright that a record may not be designated as an entity, and the entity rules exclude records in older versions too: an entity class must not be `final`, its persistent fields must not be `final`, and it needs a `public` or `protected` no-argument constructor, while a record is `final`, has `final` component fields and no implicit no-argument constructor. Entities also have identity that survives changes to their fields, while records are equal whenever their components are equal. Records fit the data around the entity: request and response DTOs, query projections, value objects, and since Jakarta Persistence 3.2 also embeddables and composite primary keys. Things to watch: the generated `toString` prints every component, so sensitive fields need a custom `toString`; and changing a record's components changes its constructor and accessors, which breaks code compiled against the old shape.[^jpa32-entity][^jpa31-entity][^jls-8-10][^jls-8-10-3][^jpa32-embeddable][^jpa32-pk][^jls-13-4-27]

- [i1] Records cannot be entities: Jakarta Persistence 3.2 forbids it explicitly
- [i2] The entity rules (non-final class and fields, no-argument constructor) conflict with what records are
- [i3] Entities have identity that survives field changes; records are equal by value
- [i4] Records fit DTOs, projections, value objects, and (since 3.2) embeddables and composite keys
- [i5] Cautions: `toString` prints every component; changing components breaks compiled clients

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: senior
bloom: evaluate
pool: interview
themes: [records, api-design]
```

</details>

[^jls-8-1-1-2]: [Java Language Specification, Java SE 21, §8.1.1.2 `sealed`, `non-sealed`, and `final` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.2)
[^jls-8-1-5]: [Java Language Specification, Java SE 21, §8.1.5 Superinterfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.5)
[^jls-8-9]: [Java Language Specification, Java SE 21, §8.9 Enum Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.9)
[^jls-8-9-1]: [Java Language Specification, Java SE 21, §8.9.1 Enum Constants](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.9.1)
[^jls-8-9-2]: [Java Language Specification, Java SE 21, §8.9.2 Enum Body Declarations (Example 8.9.2-2)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.9.2)
[^jls-8-9-3]: [Java Language Specification, Java SE 21, §8.9.3 Enum Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.9.3)
[^jls-8-10]: [Java Language Specification, Java SE 21, §8.10 Record Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10)
[^jls-8-10-1]: [Java Language Specification, Java SE 21, §8.10.1 Record Components](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.1)
[^jls-8-10-3]: [Java Language Specification, Java SE 21, §8.10.3 Record Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.3)
[^jls-8-10-4]: [Java Language Specification, Java SE 21, §8.10.4 Record Constructor Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.4)
[^jls-8-10-4-2]: [Java Language Specification, Java SE 21, §8.10.4.2 Compact Canonical Constructors](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.4.2)
[^jls-13-4-2-1]: [Java Language Specification, Java SE 21, §13.4.2.1 `sealed` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.2.1)
[^jls-13-4-26]: [Java Language Specification, Java SE 21, §13.4.26 Evolution of Enum Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.26)
[^jls-13-4-27]: [Java Language Specification, Java SE 21, §13.4.27 Evolution of Record Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.27)
[^jls-13-5-2]: [Java Language Specification, Java SE 21, §13.5.2 `sealed` and `non-sealed` Interfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.5.2)
[^jls-14-11-1-1]: [Java Language Specification, Java SE 21, §14.11.1.1 Exhaustive Switch Blocks](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.11.1.1)
[^jls-15-28-2]: [Java Language Specification, Java SE 21, §15.28.2 Run-Time Evaluation of `switch` Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.28.2)
[^jvms-4-7-31]: [Java Virtual Machine Specification, Java SE 21, §4.7.31 The `PermittedSubclasses` Attribute](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html#jvms-4.7.31)
[^jvms-5-3-5]: [Java Virtual Machine Specification, Java SE 21, §5.3.5 Deriving a Class from a `class` File Representation](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.3.5)
[^enum-name]: [Enum.name() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#name())
[^enum-ordinal]: [Enum.ordinal() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#ordinal())
[^enum-compareto]: [Enum.compareTo(E) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#compareTo(E))
[^enum-getdeclaringclass]: [Enum.getDeclaringClass() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#getDeclaringClass())
[^enum-valueof]: [Enum.valueOf(Class, String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#valueOf(java.lang.Class,java.lang.String))
[^record-api]: [Record (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html)
[^record-equals]: [Record.equals(Object) (Java SE 21 API): Implementation Requirements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#equals(java.lang.Object))
[^record-hashcode]: [Record.hashCode() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#hashCode())
[^list-unmodifiable]: [List (Java SE 21 API): Unmodifiable Lists](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#unmodifiable)
[^list-copyof]: [List.copyOf(Collection) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#copyOf(java.util.Collection))
[^collections-unmodifiablelist]: [Collections.unmodifiableList(List) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#unmodifiableList(java.util.List))
[^string-touppercase]: [String.toUpperCase() (Java SE 21 API): API Note](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#toUpperCase())
[^serial-record]: [Java Object Serialization Specification, §1.13 Serialization of Records](https://docs.oracle.com/en/java/javase/21/docs/specs/serialization/serial-arch.html#serialization-of-records)
[^serial-input]: [Java Object Serialization Specification, §3.1 The ObjectInputStream Class (`readObject`, step 12)](https://docs.oracle.com/en/java/javase/21/docs/specs/serialization/input.html#the-objectinputstream-class)
[^secure-coding]: [Oracle, Secure Coding Guidelines for Java SE, Section 8 Serialization and Deserialization](https://www.oracle.com/java/technologies/javase/seccodeguide.html#8)
[^jep-409]: [JEP 409: Sealed Classes (JDK 17), Motivation and "Sealed classes and pattern matching"](https://openjdk.org/jeps/409)
[^jep-441]: [JEP 441: Pattern Matching for switch (JDK 21), "Exhaustiveness in practice"](https://openjdk.org/jeps/441)
[^jpa32-entity]: [Jakarta Persistence 3.2, §2.1 The Entity Class](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html#a18)
[^jpa31-entity]: [Jakarta Persistence 3.1, §2.1 The Entity Class](https://jakarta.ee/specifications/persistence/3.1/jakarta-persistence-spec-3.1.html#a18)
[^jpa32-pk]: [Jakarta Persistence 3.2, §2.4.1 Composite Primary Keys](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html#composite-primary-keys)
[^jpa32-embeddable]: [Jakarta Persistence 3.2, §2.7 Embeddable Classes](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html#a487)
[^jpa31-converter]: [Jakarta Persistence 3.1, §3.8 Type Conversion of Basic Attributes](https://jakarta.ee/specifications/persistence/3.1/jakarta-persistence-spec-3.1.html#a2999)
[^jpa-enumerated]: [Jakarta Persistence 3.2, §11.1.18 Enumerated Annotation](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html#a14719)
[^jpa-enumeratedvalue]: [Jakarta Persistence 3.2, §11.1.19 EnumeratedValue Annotation](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html#a14720)
