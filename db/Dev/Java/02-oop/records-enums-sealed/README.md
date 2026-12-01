---
id: java.oop.records-enums-sealed
title: "Records, enums and sealed types"
lang: en
track: Dev/Java
module: 02-oop
order: 60
level: junior
levels: [junior, middle, senior]
interview_relevance: high
optional: false
outcomes:
  junior:
    - "Model data with records: declare components, use the generated accessors, constructor, equals, hashCode and toString, and validate input in a compact constructor"
    - "Use enums with fields, constructors and methods, together with values(), valueOf(), name(), ordinal() and switch"
    - "Restrict a hierarchy with sealed and permits, and choose final, sealed or non-sealed for each permitted subclass"
  middle:
    - "Explain the restrictions on records, and protect a record with array or collection components from the shallow-immutability pitfall"
    - "Use constant-specific bodies, enums that implement interfaces, enum singletons and EnumMap/EnumSet, and explain why code should not depend on ordinal()"
    - "Model closed domain alternatives as a sealed interface of records with exhaustive switches, and explain how javac and the JVM enforce sealing"
  senior:
    - "Choose how enums are stored and parsed (name, ordinal or a stable code) so that renames, reorders and untrusted input do not corrupt data"
    - "Predict what adding a permitted subtype or an enum constant does to code that switches over it, and design public sealed hierarchies with that in mind"
    - "Decide where records fit (DTOs, value objects, embeddables, not JPA entities) and explain how serialization treats records and enums"
prerequisites:
  - java.oop.classes-and-objects
  - java.oop.inheritance-and-polymorphism
  - java.oop.interfaces-and-abstract-classes
  - java.oop.equals-hashcode-tostring
tags: [records, enums, sealed-classes, sealed-interfaces, exhaustive-switch, serialization, jpa, api-evolution]
applies_to: "Java SE 17+ (examples run on JDK 17 HotSpot; pattern matching for switch is final since Java 21 and was run on JDK 17 with --enable-preview; specification references are Java SE 21)"
estimated_minutes: 35
sources:
  - id: jls-21-ch8
    title: "The Java Language Specification, Java SE 21: Chapter 8, Classes (§8.1.1.2, §8.1.4–8.1.6, §8.9, §8.10)"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html
    tier: 1
  - id: jls-21-ch9
    title: "The Java Language Specification, Java SE 21: Chapter 9, Interfaces (§9.1.1.4, §9.1.4)"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html
    tier: 1
  - id: jls-21-ch10
    title: "The Java Language Specification, Java SE 21: Chapter 10, Arrays (§10.7)"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html
    tier: 1
  - id: jls-21-ch13
    title: "The Java Language Specification, Java SE 21: Chapter 13, Binary Compatibility"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html
    tier: 1
  - id: jls-17-ch15
    title: "The Java Language Specification, Java SE 17: Chapter 15, Expressions (§15.28.2)"
    url: https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html
    tier: 1
  - id: oracle-secure-coding
    title: "Oracle: Secure Coding Guidelines for Java SE, Section 8"
    url: https://www.oracle.com/java/technologies/javase/seccodeguide.html
    tier: 1
  - id: jls-21-ch14
    title: "The Java Language Specification, Java SE 21: Chapter 14, Blocks, Statements, and Patterns (§14.11.1.1)"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html
    tier: 1
  - id: jls-21-ch15
    title: "The Java Language Specification, Java SE 21: Chapter 15, Expressions (§15.28.2)"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html
    tier: 1
  - id: jvms-21-ch4
    title: "The Java Virtual Machine Specification, Java SE 21: Chapter 4, The class File Format (§4.7.30, §4.7.31)"
    url: https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html
    tier: 1
  - id: jvms-21-ch5
    title: "The Java Virtual Machine Specification, Java SE 21: Chapter 5, Loading, Linking, and Initializing (§5.3.5)"
    url: https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html
    tier: 1
  - id: jdk21-api
    title: "Java SE 21 API: Enum, Record, Class, EnumMap, EnumSet, List, Objects, Currency, String, Constructor, ObjectMethods"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html
    tier: 1
  - id: serialization-spec-21
    title: "Java Object Serialization Specification (Java SE 21): §1.12, §1.13, §3.1"
    url: https://docs.oracle.com/en/java/javase/21/docs/specs/serialization/serial-arch.html
    tier: 1
  - id: jep-395
    title: "JEP 395: Records (JDK 16)"
    url: https://openjdk.org/jeps/395
    tier: 1
  - id: jep-409
    title: "JEP 409: Sealed Classes (JDK 17)"
    url: https://openjdk.org/jeps/409
    tier: 1
  - id: jep-406
    title: "JEP 406: Pattern Matching for switch (Preview) (JDK 17)"
    url: https://openjdk.org/jeps/406
    tier: 1
  - id: jep-441
    title: "JEP 441: Pattern Matching for switch (JDK 21)"
    url: https://openjdk.org/jeps/441
    tier: 1
  - id: jep-12
    title: "JEP 12: Preview Features"
    url: https://openjdk.org/jeps/12
    tier: 1
  - id: jakarta-persistence-3-2
    title: "Jakarta Persistence 3.2 Specification (§2.1, §2.4.1, §2.7, §11.1.18, §11.1.19, Appendix A.1)"
    url: https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html
    tier: 1
  - id: jakarta-persistence-3-1
    title: "Jakarta Persistence 3.1 Specification (§2.1, §3.8)"
    url: https://jakarta.ee/specifications/persistence/3.1/jakarta-persistence-spec-3.1.html
    tier: 1
verification:
  status: verified
  checked_at: 2026-10-28
  checked_by: [verify-content]
---

# Records, enums and sealed types

> **Why it matters:** payment statuses, currencies, money amounts and "approved, declined or pending" results are the everyday data of a fintech backend, and Java has three language features made for them: enums for a fixed set of instances, records for plain data, and sealed types for a fixed set of kinds.[^jls-8-9][^jls-8-10][^jep-409] A junior needs to declare and use all three. A middle developer needs their restrictions and pitfalls: shallow immutability, `ordinal()`, exhaustive switches. A senior engineer decides how enums are stored and parsed, what adding a constant or a subtype does to other teams' code, and where records belong next to JPA entities and serialization.

## TL;DR

- A **record** is a restricted kind of class for "a simple aggregate of values". From its header the compiler derives a `private final` field and a public accessor per component, a canonical constructor, and `equals`, `hashCode` and `toString` over all components. A record is implicitly `final` and cannot declare instance fields.[^jls-8-10][^jls-8-10-1][^jls-8-10-2][^jls-8-10-3]
- A **compact constructor** (`Money { ... }`) validates or normalizes the parameters; the fields are assigned after its body. Records are only *shallowly* immutable: an array or list component can still change unless the constructor copies it.[^jls-8-10-4-2][^record-api]
- An **enum** defines a fixed set of named instances. It can have fields, constructors (always `private`), methods and constant-specific bodies, and gets `values()` and `valueOf(String)`; constants can be compared with `==`.[^jls-8-9][^jls-8-9-1][^jls-8-9-2][^jls-8-9-3]
- A **sealed** class or interface lists its permitted direct subclasses with `permits`; each one must be `final`, `sealed` or `non-sealed`. A `switch` that covers all permitted subtypes needs no `default` (pattern matching for `switch` is final since Java 21).[^jls-8-1-1-2][^jls-8-1-6][^jls-14-11-1-1][^jep-441]
- `ordinal()` is a position, not an identifier: stored ordinals break when constants are reordered or inserted, and stored names break when a constant is renamed. Jakarta Persistence maps enums by ordinal unless told otherwise.[^enum-ordinal][^jls-13-4-26][^jpa-enumerated]
- Adding an enum constant or a permitted subtype is binary compatible, but exhaustive switches compiled against the old version fail at run time when they meet the new value, and fail to compile when recompiled. Records cannot be JPA entities; during deserialization a record is created through its canonical constructor, so its validation runs.[^jls-13-4-26][^jls-13-5-2][^jpa32-entity][^serial-record]

## Junior: three kinds of special classes

### Records: classes for plain data

A record declaration names the class and lists its **record components** in a header; the JLS calls a record class "a restricted kind of class that defines a simple aggregate of values".[^jls-8-10] JEP 395 introduced records as final in JDK 16 and describes them as "transparent carriers for immutable data".[^jep-395]

```java title="Payments.java"
public class Payments {
    enum Currency { EUR, USD, JPY }

    record Money(long minorUnits, Currency currency) { }

    public static void main(String[] args) {
        Money a = new Money(1050, Currency.EUR);           // 10.50 EUR in cents
        Money b = new Money(1050, Currency.EUR);
        System.out.println(a);                              // toString()
        System.out.println(a.minorUnits() + " " + a.currency());   // accessors
        System.out.println(a.equals(b) + " " + (a == b));
        System.out.println(a.hashCode() == b.hashCode());
        System.out.println(a.equals(new Money(1050, Currency.USD)));
    }
}
```

Output:

```text
Money[minorUnits=1050, currency=EUR]
1050 EUR
true false
true
false
```

The one-line declaration gives `Money` everything a hand-written value class needs:

- **A component field and an accessor per component.** Each component becomes a `private final` field and a `public` method with the component's name and no parameters. The accessor is `minorUnits()`, not `getMinorUnits()`.[^jls-8-10-1][^jls-8-10-3]
- **A canonical constructor** with the components as parameters, in header order, that assigns every field. A record does not get a no-argument default constructor.[^jls-8-10-4]
- **`equals`, `hashCode` and `toString` over all components.** `equals` is true only for an instance of the same record class whose components are all equal; reference components are compared with their own `equals` (two `null`s count as equal), primitive ones with the wrapper's `compare`. `toString` contains the class name and the name and value of every component.[^jls-8-10-3][^record-equals] Why these three methods matter is the topic of [equals(), hashCode() and toString()](../equals-hashcode-tostring/).

`javap -p` on the compiled record (JDK 17) shows these members. The class extends `java.lang.Record` and is `final`, and `equals`, `hashCode` and `toString` are `final` too:[^jls-8-10][^jls-8-10-3]

```text
Compiled from "Payments.java"
final class Payments$Money extends java.lang.Record {
  private final long minorUnits;
  private final Payments$Currency currency;
  Payments$Money(long, Payments$Currency);
  public final java.lang.String toString();
  public final int hashCode();
  public final boolean equals(java.lang.Object);
  public long minorUnits();
  public Payments$Currency currency();
}
```

The canonical constructor has package access here because the record has none of its own: an implicitly declared canonical constructor gets the record's access modifier, or package access if the record has none.[^jls-8-10-4] A record nested in a class, like `Money`, is implicitly `static`,[^jls-8-10] as [Classes and objects](../classes-and-objects/) explained for nested classes.

> [!NOTE]
> Amounts in these examples are `long` counts of minor units (cents) to keep the code short. How real systems represent money and rounding is the topic of [Numbers and money: BigDecimal and rounding](../../03-core-apis/bigdecimal-and-money/).

### Validating a record: the compact constructor

A record without checks accepts anything: `new Money(1050, null)` compiles and runs. To reject bad input, declare a **compact canonical constructor**: the record name and a body, without a parameter list. Its parameters are implicit and have the component names; after the body completes normally, each field is assigned from its parameter.[^jls-8-10-4-2] The body can reassign a parameter to normalize it, but it must not assign the fields itself and must not contain `return`.[^jls-8-10-4-2] JEP 395 says the compact form lets developers "focus on validating and normalizing parameters".[^jep-395]

```java title="Transfers.java"
import java.util.Locale;
import java.util.Objects;

public class Transfers {
    record AccountId(String value) {
        AccountId {                                         // compact canonical constructor
            Objects.requireNonNull(value, "value");
            value = value.strip().toUpperCase(Locale.ROOT); // normalizes the parameter
            if (!value.startsWith("ACC-")) {
                throw new IllegalArgumentException("bad account id: " + value);
            }
        }                                                   // this.value = value; runs here
    }

    record Transfer(AccountId from, AccountId to, long amountMinor) {
        Transfer {
            Objects.requireNonNull(from, "from");
            Objects.requireNonNull(to, "to");
            if (amountMinor <= 0) {
                throw new IllegalArgumentException("amount must be positive: " + amountMinor);
            }
            if (from.equals(to)) {
                throw new IllegalArgumentException("same account: " + from.value());
            }
        }
    }

    public static void main(String[] args) {
        System.out.println(new AccountId("  acc-17 "));
        String[][] attempts = { {"ACC-1", "ACC-2", "500"}, {"ACC-1", "acc-1", "500"},
                                {"ACC-1", "ACC-2", "0"}, {"ACC-1", "CARD-9", "500"} };
        for (String[] a : attempts) {
            try {
                Transfer t = new Transfer(new AccountId(a[0]), new AccountId(a[1]), Long.parseLong(a[2]));
                System.out.println("ok: " + t);
            } catch (IllegalArgumentException e) {
                System.out.println("rejected: " + e.getMessage());
            }
        }
    }
}
```

Output:

```text
AccountId[value=ACC-17]
ok: Transfer[from=AccountId[value=ACC-1], to=AccountId[value=ACC-2], amountMinor=500]
rejected: same account: ACC-1
rejected: amount must be positive: 0
rejected: bad account id: CARD-9
```

- **Normalization is visible in `equals`.** `"acc-1"` becomes `"ACC-1"` before the field is assigned, so the two account ids are equal and the transfer is rejected. `Locale.ROOT` keeps the case conversion independent of the server's locale ([Strings and text](../../01-basics/strings/)).[^jls-8-10-4-2][^string-touppercase]
- **`Objects.requireNonNull(value, "value")`** throws a `NullPointerException` with that message for `null`.[^objects-requirenonnull]
- **Every way of creating the record runs this check.** A record class always has a canonical constructor, and any other constructor must start by calling another constructor of the record, so it ends up in the canonical one (Middle layer).[^jls-8-10-4]

The Javadoc of `Record` lists the main reasons to declare the canonical constructor or an accessor explicitly: validating constructor arguments, defensive copies of mutable components, and normalizing groups of components.[^record-api]

### Enums: a fixed set of instances

An enum declaration defines an enum class, "a restricted kind of class that defines a small set of named class instances".[^jls-8-9] Each **enum constant** is one instance, available as an implicitly declared `public static final` field; there are no other instances, and `new` on an enum class is a compile-time error.[^jls-8-9][^jls-8-9-3]

```java title="Statuses.java"
public class Statuses {
    enum PaymentStatus { PENDING, AUTHORIZED, CAPTURED, DECLINED }

    static boolean isFinal(PaymentStatus s) {
        return switch (s) {                      // covers every constant: no default needed
            case CAPTURED, DECLINED -> true;
            case PENDING, AUTHORIZED -> false;
        };
    }

    public static void main(String[] args) {
        for (PaymentStatus s : PaymentStatus.values()) {
            System.out.println(s.ordinal() + " " + s.name() + " final=" + isFinal(s));
        }
        PaymentStatus parsed = PaymentStatus.valueOf("CAPTURED");
        System.out.println(parsed == PaymentStatus.CAPTURED);
        System.out.println(PaymentStatus.PENDING.compareTo(PaymentStatus.CAPTURED) < 0);
        try {
            PaymentStatus.valueOf("captured");
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

Output:

```text
0 PENDING final=false
1 AUTHORIZED final=false
2 CAPTURED final=true
3 DECLINED final=true
true
true
No enum constant Statuses.PaymentStatus.captured
```

| Member | What it does | Source |
|--------|--------------|--------|
| `values()` | Implicit static method; returns an array of all constants in declaration order | [^jls-8-9-3] |
| `valueOf(String)` | Implicit static method; returns the constant with exactly that name, otherwise throws `IllegalArgumentException` | [^jls-8-9-3][^enum-valueof] |
| `name()` | The constant's name exactly as declared; `final` | [^enum-name] |
| `toString()` | The name by default, but an enum may override it with a friendlier form | [^enum-tostring] |
| `ordinal()` | The position in the declaration, starting at 0 | [^enum-ordinal] |
| `compareTo` | Orders constants by declaration order | [^enum-compareto] |
| `equals` | `final`, compares identity, so `==` is equivalent for enum constants | [^jls-8-9-1] |

`valueOf` is strict: the name must match a constant exactly, case included, and extra white space is not allowed.[^enum-valueof] A switch expression that has a `case` for every constant is exhaustive without `default`;[^jls-14-11-1-1] what happens to such switches when the enum later gains a constant is shown in [Operators and control flow](../../01-basics/operators-and-control-flow/) and in the Senior layer.

### Enums with fields, constructors and methods

An enum body can declare fields, methods and constructors like a normal class.[^jls-8-9-2] Arguments after a constant's name are passed to the constructor when the constant is created during class initialization.[^jls-8-9-1] An enum constructor cannot be `public` or `protected`, and one without an access modifier is `private`.[^jls-8-9-2]

```java title="Prices.java"
import java.util.Objects;

public class Prices {
    enum Currency {
        EUR("978", 2), USD("840", 2), JPY("392", 0);   // each constant calls the constructor

        private final String numericCode;
        private final int fractionDigits;

        Currency(String numericCode, int fractionDigits) {   // implicitly private
            this.numericCode = numericCode;
            this.fractionDigits = fractionDigits;
        }

        String numericCode() { return numericCode; }
        int fractionDigits() { return fractionDigits; }

        long minorUnitsPerMajor() {
            long factor = 1;
            for (int i = 0; i < fractionDigits; i++) factor *= 10;
            return factor;
        }
    }

    record Price(long minorUnits, Currency currency) {
        Price {
            Objects.requireNonNull(currency, "currency");
            if (minorUnits < 0) throw new IllegalArgumentException("negative price");
        }

        String format() {                                    // an ordinary instance method
            long f = currency.minorUnitsPerMajor();
            String major = String.valueOf(minorUnits / f);
            if (f == 1) return major + " " + currency;
            String minor = String.valueOf(f + minorUnits % f).substring(1);
            return major + "." + minor + " " + currency;
        }
    }

    public static void main(String[] args) {
        System.out.println(new Price(1050, Currency.EUR).format());
        System.out.println(new Price(1050, Currency.JPY).format());
        for (Currency c : Currency.values()) {
            java.util.Currency jdk = java.util.Currency.getInstance(c.name());
            System.out.println(c + " " + c.numericCode() + "/" + c.fractionDigits()
                + " JDK: " + jdk.getNumericCodeAsString() + "/" + jdk.getDefaultFractionDigits());
        }
    }
}
```

Output:

```text
10.50 EUR
1050 JPY
EUR 978/2 JDK: 978/2
USD 840/2 JDK: 840/2
JPY 392/0 JDK: 392/0
```

The numeric codes and minor-unit digits match what the JDK's `java.util.Currency`, which identifies currencies by their ISO 4217 codes, reports for the same currencies, as the last three lines check.[^currency-api] Each constant carries its data in `final` fields, and a method such as `minorUnitsPerMajor()` works on that data, so code that needs "how many decimals does JPY have" asks the constant instead of a `switch`. The JLS shows the same pattern with a `Coin` enum whose constants pass their value in cents to the constructor.[^jls-8-9-2] A record such as `Price` can also declare ordinary instance methods.[^jls-8-10-3]

### Sealed classes and interfaces

By default, any class can extend a non-`final` class and implement an accessible interface; `final` allows no subclasses at all.[^jls-8-1-1-2] [Inheritance and polymorphism](../inheritance-and-polymorphism/) and [Interfaces and abstract classes](../interfaces-and-abstract-classes/) left a third option for this lesson: a `sealed` class or interface lists its permitted direct subclasses in a `permits` clause, and no other class may extend or implement it.[^jls-8-1-1-2][^jls-8-1-6][^jls-9-1-1-4][^jls-9-1-4] Sealed classes are final (no longer preview) since JDK 17.[^jep-409]

Every permitted subclass must say how the sealing continues, with exactly one of three modifiers:[^jls-8-1-1-2][^jep-409]

| Modifier | Meaning |
|----------|---------|
| `final` | No subclasses. Records are implicitly `final`, and enums are implicitly `final` or `sealed`, so both can implement a sealed interface without a modifier.[^jls-8-1-1-2] |
| `sealed` | Has its own `permits` list.[^jep-409] |
| `non-sealed` | Open again: any class may extend it.[^jls-8-1-1-2] |

```java title="Accounts.java"
public class Accounts {
    sealed interface Account permits Checking, Savings, Business { }

    record Checking(String id) implements Account { }            // a record is implicitly final

    static sealed class Savings implements Account permits FixedTerm { }
    static final class FixedTerm extends Savings { }

    static non-sealed class Business implements Account { }     // open again
    static class Corporate extends Business { }                  // allowed: Business is non-sealed

    public static void main(String[] args) {
        Account[] accounts = { new Checking("CHK-1"), new FixedTerm(), new Corporate() };
        for (Account a : accounts) {
            System.out.println(a.getClass().getSimpleName() + " is an Account: " + (a instanceof Account));
        }
        System.out.println(Account.class.isSealed() + " " + Business.class.isSealed());
    }
}
```

Output:

```text
Checking is an Account: true
FixedTerm is an Account: true
Corporate is an Account: true
true false
```

The diagram shows the hierarchy of this example: `Account` permits exactly three direct subtypes, `Savings` permits one, and `Business` is open to any subclass.

```mermaid
classDiagram
  class Account {
    <<sealed interface>>
  }
  class Checking {
    <<record>>
  }
  class Savings {
    <<sealed>>
  }
  class FixedTerm {
    <<final>>
  }
  class Business {
    <<non-sealed>>
  }
  class Corporate
  Account <|.. Checking
  Account <|.. Savings
  Account <|.. Business
  Savings <|-- FixedTerm
  Business <|-- Corporate
```

`Class.isSealed()` reports whether a class or interface is sealed, so it returns `false` for the `non-sealed` `Business`.[^class-issealed] The compiler enforces the rules; these are the messages from javac 17:

| You wrote | javac 17 reports |
|-----------|------------------|
| `final class Crypto implements Account` while `Account` does not list `Crypto` | `class is not allowed to extend sealed class: Account (as it is not listed in its permits clause)` |
| A permitted subclass without `final`, `sealed` or `non-sealed` | `sealed, non-sealed or final modifiers expected` |
| `non-sealed` on a class with no sealed supertype | `non-sealed modifier not allowed here` |
| `permits` on a class that is not `sealed` | `invalid permits clause` with `(class must be sealed)` |
| A class in `permits` that does not extend or implement the sealed type | `invalid permits clause` with `(subclass Checking must extend sealed class)` |

Each row matches a compile-time error in the JLS.[^jls-8-1-4][^jls-8-1-5][^jls-8-1-1-2][^jls-8-1-6][^jls-9-1-4]

### Sealed types and switch

A sealed interface whose subtypes are records models "one of these kinds, each with its own data". Since Java 21, a `switch` can match on the type of the value, and a switch that covers every permitted subtype is exhaustive, so it needs no `default`.[^jls-14-11-1-1][^jep-441] On JDK 17 this `switch` is a preview feature (JEP 406): compile it with `javac --release 17 --enable-preview` and run it with `java --enable-preview`.[^jep-406][^jep-12]

```java title="Checkout.java"
public class Checkout {
    sealed interface PaymentResult permits Approved, Declined, Pending { }
    record Approved(String authCode, long amountMinor) implements PaymentResult { }
    record Declined(String reason) implements PaymentResult { }
    record Pending(String redirectUrl) implements PaymentResult { }

    static String message(PaymentResult result) {
        return switch (result) {                 // exhaustive: no default
            case Approved a -> "paid " + a.amountMinor() + ", auth " + a.authCode();
            case Declined d -> "declined: " + d.reason();
            case Pending p -> "confirm at " + p.redirectUrl();
        };
    }

    public static void main(String[] args) {
        PaymentResult[] results = { new Approved("A-7731", 4_200),
            new Declined("insufficient funds"), new Pending("https://bank.example/3ds") };
        for (PaymentResult r : results) {
            System.out.println(message(r));
        }
    }
}
```

Output (JDK 17, `--enable-preview`):

```text
paid 4200, auth A-7731
declined: insufficient funds
confirm at https://bank.example/3ds
```

Delete the `case Pending` line and the program no longer compiles: javac reports `the switch expression does not cover all possible input values`. That is the point of the combination: when a new kind of result is added to `permits`, the compiler lists every switch that does not handle it yet.[^jls-14-11-1-1][^jep-441] Type patterns, record patterns (`case Approved(var code, var amount)`) and guards are the topic of [Pattern matching](../../03-core-apis/pattern-matching/).

## Middle: restrictions, pitfalls and mechanics

### What a record cannot do

JEP 395 explains the restrictions by one design goal: the header alone defines the record's state, and its API is derived from that state.[^jep-395] javac 17 reports these errors:

| You wrote | javac 17 reports | Rule |
|-----------|------------------|------|
| `record R(long amount) { private long fee; }` | `field declaration must be static` with `(consider replacing field with record component)` | No instance fields beyond the components[^jls-8-10-2] |
| `record R(long amount) extends Object { }` | `'{' expected` | No `extends` clause; the superclass is always `Record`[^jls-8-10] |
| `class S extends R` | `cannot inherit from final R` | A record is implicitly `final`[^jls-8-10] |
| `abstract record R(...)` | `modifier abstract not allowed here` | No `abstract`, `sealed` or `non-sealed`[^jls-8-10] |
| `R { this.amount = Math.abs(amount); }` | `cannot assign a value to final variable amount` | A compact constructor must not assign component fields[^jls-8-10-4-2] |
| `{ System.out.println("init"); }` in the body | `instance initializers not allowed in records` | No instance initializers[^jls-8-10-2] |
| `record R(long hashCode)` | `illegal record component name hashCode` | Component names cannot be `clone`, `finalize`, `getClass`, `hashCode`, `notify`, `notifyAll`, `toString` or `wait`[^jls-8-10-1] |
| `long amount() { return amount; }` | `invalid accessor method in record R` with `(accessor method must be public)` | An explicit accessor must be `public`[^jls-8-10-3] |
| `R(long amount) { ... }` in `record R(long amount, String currency)` | `constructor is not canonical, so its first statement must invoke another constructor of class R` | Other constructors must start with `this(...)`[^jls-8-10-4] |
| `private R { }` in a `public record R` | `invalid canonical constructor in record R` with `(attempting to assign stronger access privileges; was public)` | The canonical constructor needs at least the record's access[^jls-8-10-4] |
| A member record reading a field of the enclosing object | `non-static variable limit cannot be referenced from a static context` | Nested records are implicitly `static`[^jls-8-10] |

Apart from these rules and a ban on `native` methods, a record behaves like a normal class: it can implement interfaces, declare static fields and methods, other constructors and instance methods, be generic, and be declared locally inside a method.[^jep-395][^jls-8-10-2][^jls-8-10-3] A record can also inherit default methods from its interfaces.[^jls-8-10-3]

```java title="Ledger.java"
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Objects;

public class Ledger {
    enum Currency { EUR, USD }

    record Money(long minorUnits, Currency currency) implements Comparable<Money> {
        static final Money ZERO_EUR = new Money(0, Currency.EUR);     // static fields are allowed

        Money {
            Objects.requireNonNull(currency, "currency");
        }

        Money(long minorUnits) {                                      // non-canonical: must call this(...)
            this(minorUnits, Currency.EUR);
        }

        static Money eur(long minorUnits) { return new Money(minorUnits); }

        Money plus(Money other) {                                     // returns a new record
            if (other.currency != currency) {
                throw new IllegalArgumentException(currency + " + " + other.currency);
            }
            return new Money(minorUnits + other.minorUnits, currency);
        }

        @Override
        public int compareTo(Money other) {
            if (other.currency != currency) throw new IllegalArgumentException("different currencies");
            return Long.compare(minorUnits, other.minorUnits);
        }
    }

    public static void main(String[] args) {
        List<Money> postings = new ArrayList<>(List.of(Money.eur(700), Money.eur(-250), Money.eur(1_000)));
        Money total = Money.ZERO_EUR;
        for (Money m : postings) total = total.plus(m);
        Collections.sort(postings);
        System.out.println(total + " " + postings);
        System.out.println(Money.eur(5).equals(new Money(5, Currency.EUR)));
        try {
            total.plus(new Money(1, Currency.USD));
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

Output:

```text
Money[minorUnits=1450, currency=EUR] [Money[minorUnits=-250, currency=EUR], Money[minorUnits=700, currency=EUR], Money[minorUnits=1000, currency=EUR]]
true
EUR + USD
```

`plus` does not change `this`: the component fields are `final`, so an operation returns a new record.[^jls-8-10-3] An explicit accessor, `equals` or `hashCode` is allowed, but it must keep one invariant: copying a record through its accessors and canonical constructor, `new R(r.c1(), ..., r.cn())`, must give a record equal to the original. The JLS calls an accessor that silently adjusts the value "bad style" for that reason, and the compiler cannot check it.[^jls-8-10-3][^record-api]

### Shallow immutability: arrays and collections in records

The `Record` Javadoc calls a record "a shallowly immutable, transparent carrier": the fields cannot be reassigned, but an object that a field refers to can still change.[^record-api] With an array or a mutable list as a component, that breaks the guarantees people expect from a record:

```java title="Batches.java"
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class Batches {
    record Batch(String id, long[] amounts, List<String> payees) { }

    public static void main(String[] args) {
        long[] amounts = { 500, 700 };
        List<String> payees = new ArrayList<>(List.of("ACC-1", "ACC-2"));
        Batch batch = new Batch("B-1", amounts, payees);

        amounts[0] = 9_999;                      // the caller still holds the array...
        payees.add("ACC-666");                   // ...and the list
        batch.amounts()[1] = 0;                  // the accessor hands out the same array

        System.out.println(Arrays.toString(batch.amounts()) + " " + batch.payees());
        Batch same = new Batch("B-1", new long[] { 9_999, 0 }, List.of("ACC-1", "ACC-2", "ACC-666"));
        System.out.println(batch.equals(same));  // arrays are compared by identity
        System.out.println(batch.payees().equals(same.payees()));
    }
}
```

Output:

```text
[9999, 0] [ACC-1, ACC-2, ACC-666]
false
true
```

- **The record stores references.** The implicit constructor assigns the parameter to the field and the implicit accessor returns the field,[^jls-8-10-3][^jls-8-10-4] so the caller and every reader of `amounts()` share one array with the record.
- **Arrays break the generated `equals`.** It compares reference components with their `equals`,[^jls-8-10-3] and an array inherits `equals` from `Object`, which compares identity ([Arrays](../../01-basics/arrays/)).[^jls-10-7] Two batches with the same amounts are not equal, and the generated `hashCode` and `toString` do not use the contents either.
- **A `List` compares by content, but is still shared.** The list was changed through the caller's reference after the record was built.

The fix is to copy in the constructor and, for arrays, copy out in the accessor, as the `Record` Javadoc suggests ("perform defensive copies on mutable components"); an array component also needs its own `equals`, `hashCode` and `toString`:[^record-api]

```java title="SafeBatches.java"
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class SafeBatches {
    record Batch(String id, long[] amounts, List<String> payees) {
        Batch {
            amounts = amounts.clone();           // copy in
            payees = List.copyOf(payees);        // unmodifiable copy; rejects null elements
        }

        @Override
        public long[] amounts() { return amounts.clone(); }   // copy out

        @Override
        public boolean equals(Object o) {
            return o instanceof Batch b && id.equals(b.id)
                && Arrays.equals(amounts, b.amounts) && payees.equals(b.payees);
        }

        @Override
        public int hashCode() {
            return 31 * (31 * id.hashCode() + Arrays.hashCode(amounts)) + payees.hashCode();
        }

        @Override
        public String toString() {
            return "Batch[id=" + id + ", amounts=" + Arrays.toString(amounts) + ", payees=" + payees + "]";
        }
    }

    public static void main(String[] args) {
        long[] amounts = { 500, 700 };
        List<String> payees = new ArrayList<>(List.of("ACC-1", "ACC-2"));
        Batch batch = new Batch("B-1", amounts, payees);
        amounts[0] = 9_999;
        payees.add("ACC-666");
        batch.amounts()[1] = 0;
        System.out.println(batch);
        System.out.println(batch.equals(new Batch("B-1", new long[] { 500, 700 }, List.of("ACC-1", "ACC-2"))));
        try {
            batch.payees().add("ACC-666");
        } catch (UnsupportedOperationException e) {
            System.out.println("payees cannot be changed");
        }
    }
}
```

Output:

```text
Batch[id=B-1, amounts=[500, 700], payees=[ACC-1, ACC-2]]
true
payees cannot be changed
```

`List.copyOf` returns an unmodifiable list that does not reflect later changes to the original; its mutators throw `UnsupportedOperationException`, and it rejects `null` elements with a `NullPointerException`.[^list-copyof][^list-unmodifiable] It only copies the list, though: if the elements themselves were mutable, they could still change.[^list-unmodifiable] Making a whole object graph unchangeable, and when copies are worth their cost, is the topic of [Immutable objects](../immutability/). The simplest fix is often a different component type: a `List<Long>` copied with `List.copyOf` instead of a `long[]`.

### How records work in the class file

A record is an ordinary class file with extra metadata. The JVMS defines a `Record` attribute that marks the class as a record class and lists its components,[^jvms-4-7-30] which is what `Class.isRecord()` and `Class.getRecordComponents()` read through reflection.[^class-isrecord][^class-getrecordcomponents] `javap -v` on `Ledger$Money` (JDK 17) shows it:

```text
Record:
  long minorUnits;
    descriptor: J

  Ledger$Currency currency;
```

The generated `toString`, `hashCode` and `equals` are not loops written by javac. `javap -c` shows that each one is a single `invokedynamic` instruction (excerpt):

```text
  public final java.lang.String toString();
       1: invokedynamic #56,  0             // InvokeDynamic #1:toString:(LLedger$Money;)Ljava/lang/String;
  public final int hashCode();
       1: invokedynamic #60,  0             // InvokeDynamic #1:hashCode:(LLedger$Money;)I
  public final boolean equals(java.lang.Object);
       2: invokedynamic #63,  0             // InvokeDynamic #1:equals:(LLedger$Money;Ljava/lang/Object;)Z
```

Its bootstrap method is `java/lang/runtime/ObjectMethods.bootstrap`, with the record class, the component names `minorUnits;currency` and getters for the fields as arguments. `ObjectMethods` is the JDK's set of bootstrap methods for "state-driven implementations" of these three methods, which compilers may use for record classes.[^objectmethods] The `Record` Javadoc leaves the exact algorithms of the generated methods unspecified and subject to change, so code must not depend on a particular hash value or `toString` format.[^record-equals][^record-hashcode][^record-tostring]

### Constant-specific bodies and enums that implement interfaces

An enum constant can have its own class body. The body declares an anonymous class that is a direct subclass of the enum class and is `final`. An enum that declares an `abstract` method must give every constant a body that implements it.[^jls-8-9-1][^jls-8-9-2] An enum can also implement interfaces, like any class.[^jls-8-9]

```java title="Fees.java"
public class Fees {
    interface FeePolicy {
        long feeMinor(long amountMinor);
    }

    enum CardNetwork implements FeePolicy {
        VISA {
            public long feeMinor(long amountMinor) { return amountMinor * 15 / 1000; }
        },
        MASTERCARD {
            public long feeMinor(long amountMinor) { return amountMinor * 14 / 1000 + 5; }
        },
        LOCAL_DEBIT;                                    // no body: uses the enum's own method

        public long feeMinor(long amountMinor) { return 10; }   // default for constants without a body
    }

    enum Rounding {
        DOWN { long apply(long tenths) { return Math.floorDiv(tenths, 10); } },
        UP   { long apply(long tenths) { return Math.floorDiv(tenths + 9, 10); } };

        abstract long apply(long tenths);               // every constant must implement it
    }

    public static void main(String[] args) {
        for (CardNetwork n : CardNetwork.values()) {
            FeePolicy policy = n;
            System.out.println(n + " fee " + policy.feeMinor(20_000));
        }
        System.out.println(Rounding.UP.apply(41) + " " + Rounding.DOWN.apply(41));
        System.out.println(CardNetwork.VISA.getClass() + " / " + CardNetwork.VISA.getDeclaringClass());
        System.out.println(CardNetwork.LOCAL_DEBIT.getClass());
    }
}
```

Output:

```text
VISA fee 300
MASTERCARD fee 285
LOCAL_DEBIT fee 10
5 4
class Fees$CardNetwork$1 / class Fees$CardNetwork
class Fees$CardNetwork
```

- **An abstract method makes forgetting impossible.** If a new `Rounding` constant has no body, the enum does not compile. The JLS calls this pattern "much safer than using a switch statement" for the same reason.[^jls-8-9-2][^jls-8-9-3]
- **`getClass()` is not the enum type for a constant with a body.** `VISA.getClass()` is the anonymous subclass `Fees$CardNetwork$1`; `getDeclaringClass()` returns the enum class for every constant, and two constants are of the same enum type exactly when their `getDeclaringClass()` results are the same.[^enum-getdeclaringclass] So `constant.getClass() == CardNetwork.class` is `false` for `VISA` and `true` for `LOCAL_DEBIT`, while a comparison of `getDeclaringClass()` works for every constant.
- **An enum with bodies is implicitly `sealed`.** An enum class is implicitly `final` if no constant has a body; otherwise it is implicitly `sealed`, and its permitted subclasses are the anonymous classes of the constants.[^jls-8-9] `javap -v Fees$CardNetwork.class` on JDK 17 shows a `PermittedSubclasses` attribute listing `Fees$CardNetwork$1` and `Fees$CardNetwork$2`.

### Enum singletons, lookups and initialization order

An enum class has no instances other than its constants. Besides the compile-time error for `new`, the JLS names three more guarantees: `Enum.clone` is `final` and never clones, reflective instantiation is prohibited, and serialization never creates duplicates.[^jls-8-9] An enum with one constant is therefore a singleton that reflection and deserialization cannot duplicate:

```java title="Singleton.java"
import java.lang.reflect.Constructor;
import java.util.concurrent.atomic.AtomicLong;

public class Singleton {
    enum PaymentIdGenerator {
        INSTANCE;

        private final AtomicLong next = new AtomicLong(1);

        String nextId() { return "PAY-" + next.getAndIncrement(); }
    }

    public static void main(String[] args) throws Exception {
        System.out.println(PaymentIdGenerator.INSTANCE.nextId());
        System.out.println(PaymentIdGenerator.valueOf("INSTANCE").nextId());

        Constructor<?> c = PaymentIdGenerator.class.getDeclaredConstructors()[0];
        c.setAccessible(true);
        try {
            c.newInstance("SECOND", 1);
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

Output:

```text
PAY-1
PAY-2
Cannot reflectively create enum objects
```

`Constructor.newInstance` throws `IllegalArgumentException` when the constructor belongs to an enum class.[^constructor-newinstance]

Finding a constant by something other than its name, such as an ISO numeric code, needs a lookup table. The obvious place to fill it, the constructor, is not allowed: an enum constructor must not refer to a static field of the enum unless it is a constant variable, because the constants are created before the other static fields are initialized.[^jls-8-9-2][^jls-8-9-3] javac 17 reports `illegal reference to static field from initializer` for `BY_CODE.put(numericCode, this)` in the constructor. Filling the map in a static initializer works, because static initialization runs top to bottom and the constants come first:[^jls-8-9-2]

```java title="Codes.java"
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

public class Codes {
    enum Currency {
        EUR("978"), USD("840"), JPY("392");

        private static final Map<String, Currency> BY_CODE = new HashMap<>();
        static {                                         // runs after all constants exist
            for (Currency c : values()) BY_CODE.put(c.numericCode, c);
        }

        private final String numericCode;

        Currency(String numericCode) { this.numericCode = numericCode; }

        static Optional<Currency> fromNumericCode(String code) {
            return Optional.ofNullable(BY_CODE.get(code));
        }
    }

    public static void main(String[] args) {
        System.out.println(Currency.fromNumericCode("392"));
        System.out.println(Currency.fromNumericCode("999"));
    }
}
```

Output:

```text
Optional[JPY]
Optional.empty
```

`values()` returns an array, and an array can be changed by its caller.[^jls-8-9-3] On JDK 17, `javap -c` shows that javac compiles `values()` to a `clone()` of a private `$VALUES` array, so every call allocates a new array:

```text
  public static Fees$CardNetwork[] values();
    Code:
       0: getstatic     #13                 // Field $VALUES:[LFees$CardNetwork;
       3: invokevirtual #17                 // Method "[LFees$CardNetwork;".clone:()Ljava/lang/Object;
```

### ordinal(), EnumMap and EnumSet

`ordinal()` returns the constant's position in the declaration. Its Javadoc says most programmers "will have no use for this method"; it is "designed for use by sophisticated enum-based data structures, such as `EnumSet` and `EnumMap`".[^enum-ordinal] A position changes whenever someone inserts or reorders constants, and reordering is allowed: it does not break binary compatibility.[^jls-13-4-26]

```java title="Ordinals.java"
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;

public class Ordinals {
    enum StatusV1 { PENDING, AUTHORIZED, CAPTURED }
    enum StatusV2 { PENDING, REVIEW, AUTHORIZED, CAPTURED }   // release 2 inserts REVIEW

    public static void main(String[] args) {
        int storedOrdinal = StatusV1.AUTHORIZED.ordinal();     // written by release 1
        String storedName = StatusV1.AUTHORIZED.name();
        System.out.println("stored: " + storedOrdinal + " / " + storedName);
        System.out.println("release 2 reads ordinal: " + StatusV2.values()[storedOrdinal]);
        System.out.println("release 2 reads name:    " + StatusV2.valueOf(storedName));

        Map<StatusV2, Integer> counts = new EnumMap<>(StatusV2.class);
        for (StatusV2 s : List.of(StatusV2.CAPTURED, StatusV2.PENDING, StatusV2.CAPTURED)) {
            counts.merge(s, 1, Integer::sum);
        }
        EnumSet<StatusV2> open = EnumSet.range(StatusV2.PENDING, StatusV2.AUTHORIZED);
        System.out.println(counts + " " + open);
    }
}
```

Output:

```text
stored: 1 / AUTHORIZED
release 2 reads ordinal: REVIEW
release 2 reads name:    AUTHORIZED
{PENDING=1, CAPTURED=2} [PENDING, REVIEW, AUTHORIZED]
```

The two enums stand for one enum in two releases. A payment stored as ordinal `1` by release 1 is read back by release 2 as `REVIEW`: no exception, just wrong data. The stored name still finds `AUTHORIZED`. The same applies to anything that uses ordinals as identifiers: database columns, array indexes kept across versions, messages.

Within one running program the ordinals do not change, and the `ordinal()` Javadoc names the two collections built for that.[^enum-ordinal] `EnumMap` is a map for keys of one enum type, represented internally as an array and kept in declaration order; `EnumSet` is a set of constants of one enum type, represented as a bit vector, which its Javadoc offers as a typesafe alternative to `int` "bit flags".[^enummap][^enumset] The `Enum` Javadoc points to them for enum keys and enum sets.[^enum-api] [Collections](../../03-core-apis/collections/) covers how to choose a map or a set.

### Sealed hierarchies for closed domain alternatives

The JLS describes the purpose of `sealed`: explicit and exhaustive control over the direct subclasses "is useful when the class hierarchy is used to model the kinds of values in a domain, rather than as a mechanism for code inheritance and reuse".[^jls-8-1-1-2] JEP 409 contrasts the two tools: an enum models a class with "a fixed number of instances", a sealed hierarchy "a fixed set of kinds of values".[^jep-409] Following that distinction:

| Use | When | Example |
|-----|------|---------|
| Enum | The values are a fixed list, and each value is one instance with the same fields | `PaymentStatus`, `Currency`, `CardNetwork` |
| Sealed interface of records | Each alternative carries different data, and there are many instances of each | `PaymentResult = Approved(authCode, amount) \| Declined(reason) \| Pending(redirectUrl)` |
| Open interface or class | Other teams or plug-ins must be able to add implementations | a `PaymentGateway` port with one adapter per provider ([Interfaces and abstract classes](../interfaces-and-abstract-classes/)) |

JEP 409 notes that records and sealed types together are sometimes called algebraic data types: records are product types, sealed classes sum types.[^jep-409]

Some mechanics that matter in real code:

- **Where permitted subclasses may live.** In a named module they must be in the same module as the sealed class; in the unnamed module (a plain class path), in the same package.[^jls-8-1-6][^jls-9-1-4] If the sealed class and its subclasses are in one source file, `permits` can be left out and javac infers the list; anonymous and local classes can never be permitted subclasses.[^jls-8-1-6][^jep-409]
- **The JVM enforces sealing too.** A sealed class or interface has no `ACC_SEALED` flag; its class file carries a `PermittedSubclasses` attribute.[^jvms-4-7-31][^jep-409] When the JVM loads a class whose superclass or superinterface has that attribute, the class must be listed in it, be in the same run-time module and, if it is not `public`, in the same run-time package, or loading throws `IncompatibleClassChangeError`.[^jvms-5-3-5]
- **Reflection** sees the list through `Class.getPermittedSubclasses()`, whose order is unspecified.[^class-getpermittedsubclasses]

A class compiled while `PaymentResult` was an open interface fails to load once `PaymentResult` becomes sealed without it (JDK 17, classes compiled separately; first line of the stack trace):

```text
Exception in thread "main" java.lang.IncompatibleClassChangeError: class Refunded cannot implement sealed interface PaymentResult
```

The JLS says the same: making a freely extensible class or interface sealed throws `IncompatibleClassChangeError` when a pre-existing subclass that is not permitted is loaded, and "such a change is not recommended for widely distributed classes".[^jls-13-4-2-1][^jls-13-5-2]

## Senior: records, enums and sealed types in production

### Storing enums: ordinal, name or a stable code

An enum that reaches a database, a message or a file is stored as something: its ordinal, its name, or a code you choose. Each one breaks under a different change.

| Stored as | Breaks when | How it fails |
|-----------|-------------|--------------|
| `ordinal()` | A constant is inserted before others, reordered or removed | Silently: old rows read as a different constant (the `Ordinals` example) |
| `name()` | A constant is renamed or removed | Loudly: `valueOf` throws `IllegalArgumentException` for the old name[^enum-valueof] |
| An explicit code field | The code of a constant is changed | Only if you change it; the Java name and order can change freely |

Inserting or reordering constants keeps old *binaries* working, and the JLS says removing a constant is "not recommended for widely distributed enum classes".[^jls-13-4-26] Neither rule protects stored *data*. The `name()` Javadoc says it is designed for situations "where correctness depends on getting the exact name, which will not vary from release to release";[^enum-name] storing names makes every rename a data migration ([Database migrations](../../06-databases/migrations/)).

**Jakarta Persistence defaults to ordinals.** The `@Enumerated` annotation's `value` defaults to `EnumType.ORDINAL`, and a field with no `@Enumerated` and no converter is mapped as `ORDINAL` too (version 3.2 adds an exception for enums with an `@EnumeratedValue` field).[^jpa-enumerated] With `@Enumerated(EnumType.STRING)` the provider stores `name()`.[^jpa-enumerated] For a code that survives renames, Jakarta Persistence 3.2 adds `@EnumeratedValue`, which marks a `final` field of the enum as the source of the column value, which must be distinct for each constant and not `null`.[^jpa-enumeratedvalue] In earlier versions, such as 3.1, an attribute converter does the same mapping by hand.[^jpa31-converter]

```java title="StoredStatus.java"
import java.util.Optional;

public class StoredStatus {
    enum PaymentStatus {
        PENDING("P"), AUTHORIZED("A"), SETTLED("C");     // CAPTURED was renamed; its code stayed "C"

        private final String code;

        PaymentStatus(String code) { this.code = code; }

        String code() { return code; }

        static Optional<PaymentStatus> fromCode(String code) {
            for (PaymentStatus s : values()) {
                if (s.code.equals(code)) return Optional.of(s);
            }
            return Optional.empty();
        }
    }

    public static void main(String[] args) {
        String[][] rows = { {"CAPTURED", "C"}, {"PENDING", "P"}, {"REFUNDED", "R"} };  // name, code
        for (String[] row : rows) {
            String byName;
            try {
                byName = PaymentStatus.valueOf(row[0]).toString();
            } catch (IllegalArgumentException e) {
                byName = "IllegalArgumentException";
            }
            System.out.println(row[0] + ": by name " + byName + ", by code " + PaymentStatus.fromCode(row[1]));
        }
    }
}
```

Output:

```text
CAPTURED: by name IllegalArgumentException, by code Optional[SETTLED]
PENDING: by name PENDING, by code Optional[PENDING]
REFUNDED: by name IllegalArgumentException, by code Optional.empty
```

The renamed constant is still found by its code. The last row, a status written by a newer release, shows the other question you have to answer: what a reader does with a value it does not know. `valueOf` gives it no choice; `Optional.empty()` lets the caller decide whether to reject the row, park it for review, or map it to an explicit `UNKNOWN` constant.

Java serialization makes the same choice for you: an enum constant is serialized as its name only, and deserialized with `Enum.valueOf`; field values are not written, and the process cannot be customized (`readObject`, `readResolve` and `serialVersionUID` declared by enums are ignored).[^serial-enum] A renamed constant therefore cannot be read from old serialized data.

### Parsing enums from untrusted input

`valueOf` is a parser with sharp edges when the string comes from a request, a CSV file or a partner's API:

```java title="Parse.java"
import java.util.Locale;
import java.util.Optional;

public class Parse {
    enum PaymentStatus { PENDING, AUTHORIZED, CAPTURED }

    static String naive(String input) {
        try {
            return "ok " + PaymentStatus.valueOf(input.toUpperCase());   // default locale
        } catch (RuntimeException e) {
            return e.getClass().getSimpleName() + ": " + e.getMessage();
        }
    }

    static Optional<PaymentStatus> parse(String input) {
        if (input == null) return Optional.empty();
        String key = input.strip().toUpperCase(Locale.ROOT);
        for (PaymentStatus s : PaymentStatus.values()) {
            if (s.name().equals(key)) return Optional.of(s);
        }
        return Optional.empty();
    }

    public static void main(String[] args) {
        System.out.println(naive("captured"));
        System.out.println(naive("captured "));
        Locale.setDefault(Locale.forLanguageTag("tr-TR"));          // a server with a Turkish locale
        System.out.println(naive("pending"));
        System.out.println(parse("pending") + " " + parse(" Captured ") + " " + parse("refunded"));
    }
}
```

Output (run with `-Dfile.encoding=UTF-8 -Dsun.stdout.encoding=UTF-8` so that the console shows `İ`):

```text
ok CAPTURED
IllegalArgumentException: No enum constant Parse.PaymentStatus.CAPTURED 
IllegalArgumentException: No enum constant Parse.PaymentStatus.PENDİNG
Optional[PENDING] Optional[CAPTURED] Optional.empty
```

- **An unchecked exception for bad input.** `valueOf` throws `IllegalArgumentException` for an unknown name and `NullPointerException` for `null`.[^enum-valueof] Code that does not catch it turns a client's typo into an unexpected exception instead of a validation error.
- **No trimming.** Extraneous white space is not permitted, so `"captured "` fails.[^enum-valueof]
- **Locale-dependent case conversion.** `toUpperCase()` without an argument uses the default locale, and in a Turkish locale the uppercase of `i` is `İ` (U+0130), so `"pending"` becomes `"PENDİNG"` and matches nothing. The Javadoc recommends `toUpperCase(Locale.ROOT)` for locale-insensitive strings.[^string-touppercase] The bug appears only where the default locale has such case rules, Turkish in this example, so it can pass every test on a developer laptop ([Strings and text](../../01-basics/strings/)).
- **The input ends up in the message.** The exception message contains the rejected input, so code that logs it or returns it to the client echoes untrusted text.

`parse` turns all four cases into one decision for the caller: normalize with `Locale.ROOT`, compare with known names (or codes), and return an empty result for anything else.

### Evolving enums and sealed hierarchies

Both an enum and a sealed hierarchy are closed lists, so code that switches over them can be exhaustive. That is useful inside one codebase and a compatibility question as soon as the list is part of a published API.

What the JLS says about growing the list:

- **Adding a constant or a permitted subtype is binary compatible.** Old class files still load and link.[^jls-13-4-26][^jls-13-4-2-1][^jls-13-5-2]
- **Exhaustive switches compiled earlier fail when they meet the new value.** The JLS calls this "a migration incompatible change": no label applies, and on Java 21 the switch throws `MatchException`.[^jls-13-4-2-1][^jls-15-28-2] For enum switch expressions, Java 17 throws `IncompatibleClassChangeError` instead; JEP 441 changed it to `MatchException` in Java 21.[^jls17-15-28-2][^jep-441] The run on JDK 17 is in [Operators and control flow](../../01-basics/operators-and-control-flow/).
- **Recompiling turns the run-time failure into a compile error** in every switch without a match-all clause, as in the `Checkout` example.[^jls-14-11-1-1]
- **Removing a permitted subtype** makes the removed class fail to load with `IncompatibleClassChangeError`, and removing an enum constant deletes its `public static` field.[^jls-13-4-2-1][^jls-13-4-26]

<!-- snippet -->
```java
// payments-api 1.x, published to five consuming services
public sealed interface PaymentResult permits Approved, Declined, Pending { }

// payments-api 2.0 adds a kind of result
public sealed interface PaymentResult permits Approved, Declined, Pending, PartiallyApproved { }

// a consumer compiled against 1.x, running with 2.0:
String text = switch (result) {
    case Approved a -> "paid";
    case Declined d -> "declined";
    case Pending p -> "pending";
};  // a PartiallyApproved result: MatchException on Java 21; recompiling against 2.0: compile error
```

Whether this is good or bad depends on who owns the switch:

- **Inside one service or one team**, the compile error is what you want. JEP 441 argues that an exhaustive switch without a match-all clause is better than one with it: with a match-all clause "we will only discover the new constant value if it shows up at run time", while without one "we will find out about this change the next time we recompile the class containing the switch".[^jep-441]
- **Across a published API**, adding a permitted subtype is binary compatible, but every consumer that switches exhaustively is affected: its build breaks until it handles the new subtype, and its binaries that were not rebuilt can throw `MatchException`.[^jls-13-5-2][^jls-14-11-1-1] For those consumers the change has the effects of a breaking change, so it needs the same announcement and coordination. A consumer that adds `default` to stay compatible gives up the compile-time check that motivated the sealed type.[^jep-441]
- **An escape hatch.** A permitted subtype that is itself `non-sealed` can gain subclasses later; JEP 409 points out that a switch that tests for it "remains exhaustive", since every instance of a subclass is an instance of it.[^jep-409] An API can permit `Approved | Declined | Pending | Other`, where `Other` is a `non-sealed` interface, and add new kinds under `Other`; consumers then handle `Other` generically.

The same reasoning applies to messages such as JSON: an enum or a sealed type in the producer's code does not stop an older consumer from receiving a value it does not know. A reader that maps unknown values to an explicit "unknown" case, like `fromCode` above, keeps working; one that calls `valueOf` fails ([API contracts: OpenAPI and versioning](../../07-spring/api-contracts/)).

### Records, DTOs and JPA entities

Records are designed for plain data aggregates whose API is derived from their state,[^jep-395] which in a service means request and response DTOs, query projections, value objects such as `Money`, keys and events. They are not JPA entities:

- **Jakarta Persistence 3.2 forbids it explicitly**: "An enum, record, or interface may not be designated as an entity."[^jpa32-entity]
- **The entity rules exclude records in older versions too.** An entity class must have a `public` or `protected` no-argument constructor and must not be `final`, and its persistent instance variables must not be `final` (3.1 and 3.2).[^jpa31-entity][^jpa32-entity] A record is `final`, its component fields are `final`, and it gets no implicit no-argument constructor: its canonical constructor takes the components.[^jls-8-10][^jls-8-10-3][^jls-8-10-4]
- **Records can be embeddables and composite keys since Jakarta Persistence 3.2**: an embeddable class "may be any Java record type", and so may a primary key class, without a no-argument constructor.[^jpa32-embeddable][^jpa32-pk][^jpa32-history]

The underlying difference is identity: an entity is the same entity while its fields change, which is why [equals(), hashCode() and toString()](../equals-hashcode-tostring/) needed special rules for entities; a record is equal to any record with the same components.[^jls-8-10-3] A service can keep an entity for the table and records for what goes in and out, with a mapping between them ([JPA and Hibernate](../../06-databases/jpa-and-hibernate/)).

Three cautions for records that leave the service:

- **The generated `toString` prints every component** by name.[^jls-8-10-3] A record that holds a card number or an access token writes it into every log line that prints the record; override `toString` as shown in [equals(), hashCode() and toString()](../equals-hashcode-tostring/).
- **Do not persist or parse what is unspecified.** The `toString` format "should not be parsed", and the generated hash code "need not remain consistent from one execution of an application to another".[^record-tostring][^record-hashcode] Use explicit formats (JSON, a code) for anything stored or sent.
- **Changing components is a breaking change.** Adding, removing, renaming or reordering components changes the canonical constructor and the accessors, and the JLS says such changes "may break compatibility with pre-existing binaries".[^jls-13-4-27] A record in a shared library is part of its API.

### Serialization of records

Java serialization treats records differently from ordinary classes, and the difference is a security property. An ordinary `Serializable` object is deserialized without running its constructor: the fields are restored from the stream, and "field initializers and constructors are not executed".[^serial-input] Oracle's Secure Coding Guidelines draw the consequence: deserialization creates an instance "without invoking any constructor on that class", so it should be designed to behave like normal construction.[^secure-coding] A record is deserialized by reading the component values and then calling its **canonical constructor** with them; if the constructor throws, deserialization throws `InvalidObjectException` with that exception as the cause.[^serial-record][^serial-input][^jls-8-10]

The program serializes a limit of 123 456 789 cents, changes those 8 bytes in the stream to −1 (a tampered message), and reads it back, once for an ordinary class and once for a record with the same check:

```java title="Wire.java"
import java.io.*;
import java.nio.ByteBuffer;

public class Wire {
    record Limit(long maxMinor) implements Serializable {
        Limit {
            if (maxMinor < 0) throw new IllegalArgumentException("negative limit: " + maxMinor);
        }
    }

    static final class LimitClass implements Serializable {        // same check, ordinary class
        private final long maxMinor;
        LimitClass(long maxMinor) {
            if (maxMinor < 0) throw new IllegalArgumentException("negative limit: " + maxMinor);
            this.maxMinor = maxMinor;
        }
        public String toString() { return "LimitClass[maxMinor=" + maxMinor + "]"; }
    }

    // Serializes obj and replaces the 8 bytes of the long 123456789 with -1: a tampered message.
    static byte[] tampered(Object obj) throws IOException {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        try (ObjectOutputStream out = new ObjectOutputStream(bytes)) { out.writeObject(obj); }
        byte[] b = bytes.toByteArray();
        for (int i = 0; i + 8 <= b.length; i++) {
            if (ByteBuffer.wrap(b, i, 8).getLong() == 123_456_789L) {
                ByteBuffer.wrap(b, i, 8).putLong(-1L);
            }
        }
        return b;
    }

    static void read(byte[] b) {
        try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(b))) {
            System.out.println("read " + in.readObject());
        } catch (Exception e) {
            System.out.println(e.getClass().getName() + ": " + e.getMessage());
        }
    }

    public static void main(String[] args) throws IOException {
        read(tampered(new LimitClass(123_456_789L)));
        read(tampered(new Limit(123_456_789L)));
    }
}
```

Output:

```text
read LimitClass[maxMinor=-1]
java.io.InvalidObjectException: negative limit: -1
```

The ordinary class accepted a state its constructor forbids; the record did not. The other rules for records follow from the same design:[^serial-record][^jep-395]

- `writeObject`, `readObject`, `readObjectNoData`, `writeExternal` and `readExternal` declared by a record are ignored; `writeReplace` and `readResolve` still work.[^serial-record]
- The serialized form is the component values, matched to components by name when read; components missing from the stream get their type's default value, and stream fields that match no component are discarded.[^serial-input]
- The `serialVersionUID` of a record is `0L` unless declared, and matching `serialVersionUID` values is not required.[^serial-record]
- A cycle in which a record refers to itself through its components is not preserved, because the components are read before the record exists.[^serial-record]

So a record can gain a component without breaking old streams (the new component arrives as `0`, `false` or `null`, and the compact constructor decides whether that is acceptable), while renaming a component silently drops its old values. Records do not make Java serialization safe in general: Oracle's Secure Coding Guidelines say that "deserialization of untrusted data is inherently dangerous and should be avoided".[^secure-coding] Where that matters in a payment system is part of [Security and compliance](../../11-fintech/security-and-compliance/).

## Common mistakes and misconceptions

- **"A record is immutable."** It is *shallowly* immutable: its fields are `final`, but an array or a mutable collection in a component can still change. Copy them in the compact constructor (and arrays in the accessor).[^record-api][^jls-8-10-3]
- **"Records have getters like `getAmount()`."** The accessor has the component's name: `amount()`.[^jls-8-10-3]
- **"In a compact constructor I assign `this.amount = amount`."** That is a compile-time error; the fields are assigned automatically after the body, from the (possibly reassigned) parameters.[^jls-8-10-4-2]
- **"A record with an array component compares the arrays by content."** The generated `equals` calls the array's `equals`, which compares identity.[^jls-8-10-3]
- **"A record cannot have methods, static fields or interfaces."** It can have all of them; it cannot have instance fields beyond its components, an `extends` clause or instance initializers.[^jep-395][^jls-8-10-2]
- **"Enum constants should be compared with `equals`."** `Enum.equals` is `final` and compares identity, so the JLS permits `==` in its place.[^jls-8-9-1]
- **"`valueOf` ignores case and spaces."** It requires the exact name of a constant and throws `IllegalArgumentException` otherwise, `NullPointerException` for `null`.[^enum-valueof]
- **"`ordinal()` is a stable id for the database."** It is a position: inserting or reordering constants changes it without any error.[^enum-ordinal][^jls-13-4-26]
- **"`toString()` of an enum always returns its name."** That is only the default; use `name()` when you need the declared name.[^enum-name][^enum-tostring]
- **"`getClass()` of an enum constant is the enum class."** Not for a constant with a class body; `getDeclaringClass()` is.[^enum-getdeclaringclass]
- **"`sealed` is just access control."** A sealed type can be `public` and used everywhere; `sealed` restricts only who extends or implements it, and it lets the compiler check switches for exhaustiveness.[^jep-409][^jls-14-11-1-1]
- **"Permitted subclasses can be anywhere."** They must be in the same module, or in the same package when the code is in the unnamed module.[^jls-8-1-6]
- **"A permitted subclass needs no modifier."** Every permitted subclass must be `final`, `sealed` or `non-sealed`; records and enums are implicitly `final` (or `sealed`).[^jls-8-1-1-2]
- **"A `default` branch makes a switch over a sealed type safer."** It hides the compile error that would point at an unhandled new subtype; JEP 441 calls a match-all clause in this situation "pernicious".[^jep-441]
- **"Adding a permitted subclass breaks old class files."** It is binary compatible; only exhaustive switches fail at run time when they meet the new subtype.[^jls-13-4-2-1]
- **"A record can be a JPA entity if I add annotations."** Jakarta Persistence 3.2 forbids records as entities, and the entity rules (non-final class, non-final fields, no-argument constructor) exclude them anyway.[^jpa32-entity][^jpa31-entity]
- **"Deserialization bypasses a record's constructor, like for other classes."** Records are deserialized through the canonical constructor, so its validation runs.[^serial-record]

## In interviews

### Junior

- What does the compiler generate for `record Money(long amount, String currency)`?
- How do you validate the components of a record? What is a compact constructor?
- What do `values()`, `valueOf()`, `name()` and `ordinal()` return? What does `valueOf("captured")` do for a constant `CAPTURED`?
- Can an enum have fields, a constructor and methods? Can its constructor be `public`?
- What do `sealed`, `permits`, `final` and `non-sealed` mean? Why must a permitted subclass have one of those modifiers?

### Middle

- A record has a `List` or `byte[]` component. Is the record immutable? What would you change?
- What can a record not have that a normal class can? Can a record implement an interface or extend a class?
- When would you use an enum, and when a sealed interface of records? Give an example from payments.
- Why should you not store `ordinal()`? What are `EnumMap` and `EnumSet` for?
- How do you implement a singleton with an enum, and why is it harder to break than a class with a private constructor?
- How does a `switch` over a sealed interface become exhaustive, and what happens if you add `default`?

### Senior

- A release renamed the enum constant `CAPTURED` to `SETTLED`, and since then some payments fail to load from the database. What happened, and how would you store enums so that it cannot happen again?
- A status enum is mapped with JPA without `@Enumerated`. Someone inserts a new constant in the middle. What happens to existing rows?
- Your team publishes a library with `sealed interface PaymentResult`. Product wants a new kind of result. What does that do to the five services that use it, and how would you ship it?
- Would you use records as JPA entities? As DTOs? As embeddables? Why?
- How does Java serialization treat a record differently from a normal class, and why does that matter for validation?

## Check yourself

### Junior

- [ ] I can declare a record, use its accessors and say which members the compiler generates
- [ ] I can write a compact constructor that rejects or normalizes bad input
- [ ] I can declare an enum with fields, a constructor and methods, and use `values()`, `valueOf()`, `name()`, `ordinal()` and a `switch` over it
- [ ] I can declare a sealed interface or class with `permits` and give each permitted subclass the right modifier

### Middle

- [ ] I can list what records cannot declare and fix the usual compile errors
- [ ] I can protect a record with array or collection components with copies in the constructor and accessor
- [ ] I can use constant-specific bodies, enums that implement interfaces, an enum singleton and `EnumMap`/`EnumSet`
- [ ] I can explain why `ordinal()` must not be used as a stored identifier
- [ ] I can model alternatives as a sealed interface of records and write an exhaustive `switch`, and explain how the JVM enforces `permits`

### Senior

- [ ] I can choose between ordinal, name and an explicit code for storing an enum, and configure JPA accordingly
- [ ] I can parse enums from untrusted input without exceptions leaking or locale bugs
- [ ] I can predict what adding an enum constant or a permitted subtype does to recompiled and to old consumers, and plan the release
- [ ] I can explain where records fit next to JPA entities and how record serialization differs from ordinary serialization

## Further reading

- [The Java Language Specification, §8.9 Enum Classes and §8.10 Record Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.9): the full rules, with examples.
- [JEP 395: Records](https://openjdk.org/jeps/395) and [JEP 409: Sealed Classes](https://openjdk.org/jeps/409): the design reasoning behind both features.
- [JEP 441: Pattern Matching for switch](https://openjdk.org/jeps/441): exhaustiveness, sealed types and why a match-all clause can hurt.
- [The Java Language Specification, Chapter 13: Binary Compatibility](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.2): what changes to sealed, enum and record classes do to old binaries.
- [Java Object Serialization Specification, §1.12–1.13](https://docs.oracle.com/en/java/javase/21/docs/specs/serialization/serial-arch.html#serialization-of-enum-constants): how enums and records are serialized.

[^jls-8-1-1-2]: [Java Language Specification, Java SE 21, §8.1.1.2 `sealed`, `non-sealed`, and `final` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.2)
[^jls-8-1-4]: [Java Language Specification, Java SE 21, §8.1.4 Superclasses and Subclasses](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.4)
[^jls-8-1-5]: [Java Language Specification, Java SE 21, §8.1.5 Superinterfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.5)
[^jls-8-1-6]: [Java Language Specification, Java SE 21, §8.1.6 Permitted Direct Subclasses](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.6)
[^jls-8-9]: [Java Language Specification, Java SE 21, §8.9 Enum Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.9)
[^jls-8-9-1]: [Java Language Specification, Java SE 21, §8.9.1 Enum Constants](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.9.1)
[^jls-8-9-2]: [Java Language Specification, Java SE 21, §8.9.2 Enum Body Declarations (with Examples 8.9.2-1 and 8.9.2-2)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.9.2)
[^jls-8-9-3]: [Java Language Specification, Java SE 21, §8.9.3 Enum Members (with Example 8.9.3-3)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.9.3)
[^jls-8-10]: [Java Language Specification, Java SE 21, §8.10 Record Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10)
[^jls-8-10-1]: [Java Language Specification, Java SE 21, §8.10.1 Record Components](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.1)
[^jls-8-10-2]: [Java Language Specification, Java SE 21, §8.10.2 Record Body Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.2)
[^jls-8-10-3]: [Java Language Specification, Java SE 21, §8.10.3 Record Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.3)
[^jls-8-10-4]: [Java Language Specification, Java SE 21, §8.10.4 Record Constructor Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.4)
[^jls-8-10-4-2]: [Java Language Specification, Java SE 21, §8.10.4.2 Compact Canonical Constructors](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.4.2)
[^jls-9-1-1-4]: [Java Language Specification, Java SE 21, §9.1.1.4 `sealed` and `non-sealed` Interfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.1.1.4)
[^jls-9-1-4]: [Java Language Specification, Java SE 21, §9.1.4 Permitted Direct Subclasses and Subinterfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.1.4)
[^jls-13-4-2-1]: [Java Language Specification, Java SE 21, §13.4.2.1 `sealed` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.2.1)
[^jls-13-4-26]: [Java Language Specification, Java SE 21, §13.4.26 Evolution of Enum Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.26)
[^jls-13-4-27]: [Java Language Specification, Java SE 21, §13.4.27 Evolution of Record Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.27)
[^jls-13-5-2]: [Java Language Specification, Java SE 21, §13.5.2 `sealed` and `non-sealed` Interfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.5.2)
[^jls-14-11-1-1]: [Java Language Specification, Java SE 21, §14.11.1.1 Exhaustive Switch Blocks](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.11.1.1)
[^jls-15-28-2]: [Java Language Specification, Java SE 21, §15.28.2 Run-Time Evaluation of `switch` Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.28.2)
[^jls-10-7]: [Java Language Specification, Java SE 21, §10.7 Array Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.7)
[^jvms-4-7-30]: [Java Virtual Machine Specification, Java SE 21, §4.7.30 The `Record` Attribute](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html#jvms-4.7.30)
[^jvms-4-7-31]: [Java Virtual Machine Specification, Java SE 21, §4.7.31 The `PermittedSubclasses` Attribute](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html#jvms-4.7.31)
[^jvms-5-3-5]: [Java Virtual Machine Specification, Java SE 21, §5.3.5 Deriving a Class from a `class` File Representation](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.3.5)
[^enum-api]: [Enum (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html)
[^enum-name]: [Enum.name() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#name())
[^enum-tostring]: [Enum.toString() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#toString())
[^enum-ordinal]: [Enum.ordinal() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#ordinal())
[^enum-compareto]: [Enum.compareTo(E) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#compareTo(E))
[^enum-getdeclaringclass]: [Enum.getDeclaringClass() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#getDeclaringClass())
[^enum-valueof]: [Enum.valueOf(Class, String) (Java SE 21 API): the name must match exactly; Throws](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#valueOf(java.lang.Class,java.lang.String))
[^record-api]: [Record (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html)
[^record-equals]: [Record.equals(Object) (Java SE 21 API): Implementation Requirements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#equals(java.lang.Object))
[^record-hashcode]: [Record.hashCode() (Java SE 21 API): Implementation Requirements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#hashCode())
[^record-tostring]: [Record.toString() (Java SE 21 API): Implementation Requirements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#toString())
[^class-isrecord]: [Class.isRecord() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html#isRecord())
[^class-getrecordcomponents]: [Class.getRecordComponents() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html#getRecordComponents())
[^class-issealed]: [Class.isSealed() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html#isSealed())
[^class-getpermittedsubclasses]: [Class.getPermittedSubclasses() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html#getPermittedSubclasses())
[^constructor-newinstance]: [Constructor.newInstance(Object...) (Java SE 21 API): Throws](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Constructor.html#newInstance(java.lang.Object...))
[^objectmethods]: [ObjectMethods (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/runtime/ObjectMethods.html)
[^objects-requirenonnull]: [Objects.requireNonNull(T, String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#requireNonNull(T,java.lang.String))
[^enummap]: [EnumMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/EnumMap.html)
[^enumset]: [EnumSet (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/EnumSet.html)
[^list-unmodifiable]: [List (Java SE 21 API): Unmodifiable Lists](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#unmodifiable)
[^list-copyof]: [List.copyOf(Collection) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#copyOf(java.util.Collection))
[^currency-api]: [java.util.Currency (Java SE 21 API): class description, getDefaultFractionDigits(), getNumericCodeAsString()](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Currency.html)
[^string-touppercase]: [String.toUpperCase() (Java SE 21 API): API Note](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#toUpperCase())
[^serial-enum]: [Java Object Serialization Specification, §1.12 Serialization of Enum Constants](https://docs.oracle.com/en/java/javase/21/docs/specs/serialization/serial-arch.html#serialization-of-enum-constants)
[^serial-record]: [Java Object Serialization Specification, §1.13 Serialization of Records](https://docs.oracle.com/en/java/javase/21/docs/specs/serialization/serial-arch.html#serialization-of-records)
[^serial-input]: [Java Object Serialization Specification, §3.1 The ObjectInputStream Class (`readObject`, step 12)](https://docs.oracle.com/en/java/javase/21/docs/specs/serialization/input.html#the-objectinputstream-class)
[^jep-395]: [JEP 395: Records (JDK 16)](https://openjdk.org/jeps/395)
[^jls17-15-28-2]: [Java Language Specification, Java SE 17, §15.28.2 Run-Time Evaluation of `switch` Expressions](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.28.2)
[^secure-coding]: [Oracle, Secure Coding Guidelines for Java SE, Section 8 Serialization and Deserialization (note and Guideline 8-3)](https://www.oracle.com/java/technologies/javase/seccodeguide.html#8)
[^jep-409]: [JEP 409: Sealed Classes (JDK 17)](https://openjdk.org/jeps/409)
[^jep-406]: [JEP 406: Pattern Matching for switch (Preview), JDK 17](https://openjdk.org/jeps/406)
[^jep-441]: [JEP 441: Pattern Matching for switch (JDK 21): "Exhaustiveness in practice", "Errors"](https://openjdk.org/jeps/441)
[^jep-12]: [JEP 12: Preview Features](https://openjdk.org/jeps/12)
[^jpa32-entity]: [Jakarta Persistence 3.2, §2.1 The Entity Class](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html#a18)
[^jpa31-entity]: [Jakarta Persistence 3.1, §2.1 The Entity Class](https://jakarta.ee/specifications/persistence/3.1/jakarta-persistence-spec-3.1.html#a18)
[^jpa32-pk]: [Jakarta Persistence 3.2, §2.4.1 Composite Primary Keys](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html#composite-primary-keys)
[^jpa32-embeddable]: [Jakarta Persistence 3.2, §2.7 Embeddable Classes](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html#a487)
[^jpa31-converter]: [Jakarta Persistence 3.1, §3.8 Type Conversion of Basic Attributes](https://jakarta.ee/specifications/persistence/3.1/jakarta-persistence-spec-3.1.html#a2999)
[^jpa-enumerated]: [Jakarta Persistence 3.2, §11.1.18 Enumerated Annotation](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html#a14719)
[^jpa-enumeratedvalue]: [Jakarta Persistence 3.2, §11.1.19 EnumeratedValue Annotation](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html#a14720)
[^jpa32-history]: [Jakarta Persistence 3.2, Appendix A.1 (revision history: "Added support for Java record types as embeddable classes")](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html#jakarta-persistence-3-2)
