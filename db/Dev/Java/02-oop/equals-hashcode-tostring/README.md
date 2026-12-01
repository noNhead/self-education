---
id: java.oop.equals-hashcode-tostring
title: "equals(), hashCode() and toString()"
lang: en
track: Dev/Java
module: 02-oop
order: 50
level: junior
levels: [junior, middle, senior]
interview_relevance: high
optional: false
outcomes:
  junior:
    - "Explain what equals, hashCode and toString are for and what the versions inherited from Object do"
    - "Implement equals, hashCode and toString for a value class, with the correct signature and @Override"
  middle:
    - "State the equals and hashCode contracts and explain what breaks in a HashMap or HashSet when they are violated"
    - "Choose between getClass() and instanceof in equals, and handle mutable, floating-point, BigDecimal and array fields"
  senior:
    - "Diagnose production bugs caused by equality: lost map entries, missed duplicates, slow hash tables"
    - "Design equality for JPA entities and write toString methods that are safe to log"
prerequisites:
  - java.oop.classes-and-objects
  - java.oop.inheritance-and-polymorphism
tags: [equals, hashcode, tostring, hashmap, hashset, object-identity, comparable, jpa, logging]
applies_to: "Java SE 17+ (examples run on JDK 17 HotSpot; changes up to JDK 21 are noted)"
estimated_minutes: 35
sources:
  - id: jdk21-object
    title: "Java SE 21 API: java.lang.Object (equals, hashCode, toString)"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html
    tier: 1
  - id: jdk21-objects
    title: "Java SE 21 API: java.util.Objects (equals, hashCode, hash, requireNonNull, toIdentityString)"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html
    tier: 1
  - id: jdk21-collections-api
    title: "Java SE 21 API: Collection, List, Set, Map, HashMap, HashSet, TreeSet, AbstractCollection, IdentityHashMap, Arrays"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html
    tier: 1
  - id: jdk21-lang-api
    title: "Java SE 21 API: Comparable, Double, String, System, Record"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Comparable.html
    tier: 1
  - id: jdk21-bigdecimal
    title: "Java SE 21 API: java.math.BigDecimal"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html
    tier: 1
  - id: jdk21-management
    title: "JDK 21 API, module jdk.management: com.sun.management.ThreadMXBean"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html
    tier: 1
  - id: jdk21-net
    title: "Java SE 21 API: java.net.URL and java.net.URI"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/URL.html
    tier: 1
  - id: jls-21-ch5
    title: "The Java Language Specification, Java SE 21: Chapter 5, Conversions and Contexts"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html
    tier: 1
  - id: jls-21-ch8
    title: "The Java Language Specification, Java SE 21: Chapter 8, Classes"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html
    tier: 1
  - id: jls-21-ch9
    title: "The Java Language Specification, Java SE 21: Chapter 9, Interfaces"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html
    tier: 1
  - id: jls-21-ch10
    title: "The Java Language Specification, Java SE 21: Chapter 10, Arrays"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html
    tier: 1
  - id: jls-21-ch15
    title: "The Java Language Specification, Java SE 21: Chapter 15, Expressions"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html
    tier: 1
  - id: jep-394
    title: "JEP 394: Pattern Matching for instanceof"
    url: https://openjdk.org/jeps/394
    tier: 1
  - id: jdk17u-source
    title: "OpenJDK jdk17u source: java/util/HashMap.java, java/lang/String.java, runtime/synchronizer.cpp, runtime/globals.hpp"
    url: https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java
    tier: 1
  - id: hotspot-glossary
    title: "HotSpot Glossary of Terms (OpenJDK)"
    url: https://openjdk.org/groups/hotspot/docs/HotSpotGlossary.html
    tier: 1
  - id: hibernate-6-6-guide
    title: "Hibernate ORM 6.6 User Guide"
    url: https://docs.hibernate.org/orm/6.6/userguide/html_single/Hibernate_User_Guide.html
    tier: 1
  - id: owasp-logging
    title: "OWASP Cheat Sheet Series: Logging Cheat Sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
    tier: 1
  - id: cwe-532
    title: "CWE-532: Insertion of Sensitive Information into Log File"
    url: https://cwe.mitre.org/data/definitions/532.html
    tier: 1
  - id: odersky-equality
    title: "Martin Odersky, Lex Spoon and Bill Venners: How to Write an Equality Method in Java, Artima, 2009"
    url: https://www.artima.com/articles/how-to-write-an-equality-method-in-java
    tier: 2
  - id: langer-equals
    title: "Angelika Langer and Klaus Kreft: Secrets of equals(), Part 1, Java Solutions, April 2002"
    url: http://www.angelikalanger.com/Articles/JavaSolutions/SecretsOfEquals/Equals.html
    tier: 2
verification:
  status: verified
  checked_at: 2026-10-28
  checked_by: [verify-content]
---

# equals(), hashCode() and toString()

> **Why it matters:** every `HashMap` key, `HashSet` element and `List.contains` call depends on `equals` and `hashCode`, and log lines usually print objects through `toString`. A junior writes them for value classes. A middle developer explains why a map "lost" an entry. A senior engineer designs equality for database entities and keeps card numbers out of the logs.

## TL;DR

- The versions inherited from `Object`: `equals` is identity (`x == y`), `hashCode` gives distinct objects distinct integers as far as is reasonably practical, and `toString` returns the class name, `@` and the hash code in hexadecimal.[^object-equals][^object-hashcode][^object-tostring]
- Override `equals(Object)`, not `equals(MyType)`: the second one is an overload that collections never call. `@Override` turns this mistake into a compile-time error.[^jls-9-6-4-4]
- `equals` must be reflexive, symmetric, transitive, consistent, and `false` for `null`. Equal objects must have equal hash codes, so whenever you override `equals`, override `hashCode` too.[^object-equals][^object-hashcode]
- `HashMap` compares hash codes before it calls `equals`. A missing or changing `hashCode` makes `get` return `null` for a key that "is there" and `put` add a second entry.[^map-api][^hashmap-getnode]
- Sorted collections compare with `compareTo` instead of `equals`: `BigDecimal` values `10.0` and `10.00` are two elements of a `HashSet` and one element of a `TreeSet`.[^comparable][^bigdecimal-equals][^treeset]
- In production, the quality of `hashCode` decides `HashMap` speed, generated ids break entity equality, and `toString` can leak card numbers into logs or recurse until `StackOverflowError`.[^hashmap-api][^hibernate-equals][^owasp-exclude]

## Junior: equality by value for your own classes

### What the three methods are for

Every class inherits `equals`, `hashCode` and `toString` from `Object`, as the [inheritance lesson](../inheritance-and-polymorphism/) showed.[^object-class] Library code calls them on your objects:

| Method | Called by | Version inherited from `Object` |
|--------|-----------|-------------------------------|
| `equals(Object)` | `contains` of collections such as `ArrayList` and `HashSet`, `HashMap` keys, `Objects.equals`[^collection-contains][^map-api][^objects-equals] | `true` only when both references refer to the same object (`x == y`)[^object-equals] |
| `hashCode()` | hash tables such as `HashMap` (and `HashSet`, which is backed by a `HashMap`)[^object-hashcode][^hashset-api] | distinct integers for distinct objects, "as far as is reasonably practical"[^object-hashcode] |
| `toString()` | string concatenation and `String.valueOf`, and so log lines that print objects[^jls-5-1-11][^string-valueof] | the class name, `@`, and the hash code in hexadecimal[^object-tostring] |

Here is what the inherited versions do for a class that represents an amount of money:

```java title="DefaultEquality.java"
import java.util.HashSet;
import java.util.Set;

public class DefaultEquality {
    static class Money {
        final long amountMinor;   // 1999 means 19.99
        final String currency;

        Money(long amountMinor, String currency) {
            this.amountMinor = amountMinor;
            this.currency = currency;
        }
    }

    public static void main(String[] args) {
        Money a = new Money(1999, "EUR");
        Money b = new Money(1999, "EUR");
        System.out.println(a.equals(b));
        Set<Money> seen = new HashSet<>();
        seen.add(a);
        seen.add(b);
        System.out.println(seen.size());
        System.out.println(a);
    }
}
```

Output on JDK 17 (the hexadecimal part is the hash code, which need not be the same in another run[^object-hashcode]):

```text
false
2
DefaultEquality$Money@7bb58ca3
```

`a` and `b` mean the same thing, 19.99 EUR, but for `Object.equals` they are two different objects, so the set keeps both.[^object-equals][^hashset-add] A class like this is a **value**: what matters is its data, not which object holds it. To make equality follow the data, the class overrides `equals` and `hashCode` (and `toString`, so that it prints something useful).

### Writing equals, hashCode and toString

This is a complete value class:

```java title="Money.java"
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

public final class Money {
    private final long amountMinor;   // 1999 means 19.99
    private final String currency;    // ISO 4217 code, never null

    public Money(long amountMinor, String currency) {
        this.amountMinor = amountMinor;
        this.currency = Objects.requireNonNull(currency);
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;                        // same object
        if (!(o instanceof Money other)) return false;     // null or another type
        return amountMinor == other.amountMinor
                && currency.equals(other.currency);        // the fields that define the value
    }

    @Override
    public int hashCode() {
        return Objects.hash(amountMinor, currency);        // the same fields as equals
    }

    @Override
    public String toString() {
        return "Money[" + amountMinor + " " + currency + "]";
    }

    public static void main(String[] args) {
        Money a = new Money(1999, "EUR");
        Money b = new Money(1999, "EUR");
        System.out.println(a.equals(b) + " " + (a.hashCode() == b.hashCode()));
        Map<Money, String> fees = new HashMap<>();
        fees.put(a, "card fee");
        System.out.println(fees.get(b));
        System.out.println("Charged " + a);
        System.out.println(a.equals(null) + " " + a.equals("EUR"));
    }
}
```

Output:

```text
true true
card fee
Charged Money[1999 EUR]
false false
```

Step by step:

1. **The parameter type is `Object`.** Only `equals(Object)` overrides the inherited method (next section).[^jls-8-4-8-1]
2. **`this == o`** is a shortcut: an object is always equal to itself, and the check costs nothing.[^object-equals]
3. **`o instanceof Money other`** is `false` when `o` is `null`, so `equals(null)` returns `false` without a separate null check, as the contract requires. If `o` is a `Money`, the pattern also declares `other` with the right type, so no cast is needed. Pattern matching for `instanceof` is standard since Java 16.[^jls-15-20-2][^jep394]
4. **Compare the fields that define the value:** primitives with `==` (except `float` and `double`, see the middle part), references with `equals`. Use `Objects.equals(x, y)` for a field that can be `null`: it returns `true` when both are `null`, `false` when only `x` is, and otherwise calls `x.equals(y)`.[^objects-equals] Here `currency` cannot be `null`, because the constructor checks it with `Objects.requireNonNull`.[^objects-requirenonnull]
5. **`hashCode` uses the same fields.** `Objects.hash(...)` computes a hash code from a list of values, and its documentation suggests it for implementing `hashCode` on objects with several fields.[^objects-hash] Because equal `Money` objects have equal fields, they get equal hash codes.
6. **`toString`** should be "a concise but informative representation that is easy for a person to read", and the `Object` documentation recommends that every class override it.[^object-tostring] `"Charged " + a` calls it through string conversion.[^jls-5-1-11]
7. **`final class`:** nobody can subclass `Money`, so nobody can override its `equals`.[^jls-8-1-1-2] Why that matters is in the middle part.

A record generates all three methods from its components; [Records, enums and sealed types](../records-enums-sealed/) covers them.[^jls-8-10-3]

### The wrong signature: equals(MyType)

A common mistake is to declare `equals` with the class's own type as the parameter:

```java title="WrongSignature.java"
import java.util.List;
import java.util.Objects;

public class WrongSignature {
    static final class Iban {
        final String value;
        Iban(String value) { this.value = value; }

        public boolean equals(Iban other) {               // overloads, does not override
            return other != null && value.equals(other.value);
        }
        @Override
        public int hashCode() { return value.hashCode(); }
    }

    public static void main(String[] args) {
        Iban a = new Iban("DE89370400440532013000");
        Iban b = new Iban("DE89370400440532013000");
        Object asObject = b;
        System.out.println(a.equals(b));                   // equals(Iban) is chosen
        System.out.println(a.equals(asObject));            // equals(Object) from Object
        System.out.println(List.of(a).contains(b));        // collections call equals(Object)
        System.out.println(Objects.equals(a, b));
    }
}
```

Output:

```text
true
false
false
false
```

`equals(Iban)` has a different parameter type from `equals(Object)`, so it does not override it; the class now has two `equals` methods, an **overload**.[^jls-8-4-8-1][^jls-8-4-9] The compiler chooses between overloads by the compile-time types of the arguments, as the [inheritance lesson](../inheritance-and-polymorphism/) explained. `a.equals(b)` passes an `Iban` and gets the new method. Collections and `Objects.equals` hold the argument as an `Object`, so they call `equals(Object)`, which is still the identity check from `Object`.[^collection-contains][^objects-equals][^object-equals]

The Java Language Specification uses exactly this mistake to explain why `@Override` exists.[^jls-9-6-4-4] With the annotation, the compiler rejects the method, because it overrides nothing:

<!-- snippet -->
```java title="Iban.java"
public final class Iban {
    final String value;
    Iban(String value) { this.value = value; }

    @Override
    public boolean equals(Iban other) {
        return other != null && value.equals(other.value);
    }
}
```

`javac Iban.java` with JDK 17:

```text
Iban.java:5: error: method does not override or implement a method from a supertype
    @Override
    ^
1 error
```

Write `@Override` on every `equals`, `hashCode` and `toString`.

### Override hashCode whenever you override equals

The `Object` documentation says it directly: whenever `equals` is overridden, it is generally necessary to override `hashCode`, because equal objects must have equal hash codes.[^object-equals] This class forgets it:

```java title="NoHashCode.java"
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class NoHashCode {
    static final class Iban {
        final String value;
        Iban(String value) { this.value = value; }

        @Override
        public boolean equals(Object o) {
            return o instanceof Iban other && value.equals(other.value);
        }
        // no hashCode(): the identity-based one from Object is inherited
    }

    public static void main(String[] args) {
        Map<Iban, String> owners = new HashMap<>();
        owners.put(new Iban("DE89370400440532013000"), "Ann");
        Iban lookup = new Iban("DE89370400440532013000");
        System.out.println(owners.get(lookup));
        System.out.println(owners.containsKey(lookup));
        System.out.println(List.copyOf(owners.keySet()).contains(lookup));
        owners.put(lookup, "Ann");
        System.out.println(owners.size());
    }
}
```

Output:

```text
null
false
true
2
```

The two keys are equal, but each has its own identity-based hash code. `HashMap` compares hash codes first (the middle part shows how), so it does not find the key and `put` adds a second entry. A `List` finds it, because `List.contains` uses only `equals`.[^collection-contains][^hashmap-getnode] The map could find the key only if the two identity hash codes happened to be equal, and `Object` makes them distinct as far as is reasonably practical.[^object-hashcode]

## Middle: the contracts and what breaks without them

### The equals contract

The `Object.equals` documentation requires an **equivalence relation** on non-null references:[^object-equals]

| Property | Rule | A typical way to break it |
|----------|------|---------------------------|
| Reflexive | `x.equals(x)` is `true`[^object-equals] | comparing a `double` field holding `NaN` with `==` (below)[^double-equivalence] |
| Symmetric | `x.equals(y)` is `true` exactly when `y.equals(x)` is[^object-equals] | a subclass that adds a field to `equals` (below); `Timestamp` and `Date` ([inheritance lesson](../inheritance-and-polymorphism/)) |
| Transitive | `x.equals(y)` and `y.equals(z)` imply `x.equals(z)`[^object-equals] | a subclass that "fixes" symmetry by comparing differently with superclass objects[^odersky] |
| Consistent | repeated calls return the same result while the fields used by `equals` do not change[^object-equals] | an `equals` that depends on a network lookup, like `URL.equals` (senior part)[^url-equals] |
| Non-null | `x.equals(null)` is `false`[^object-equals] | reading the fields of `o` without a null check, which throws `NullPointerException` instead of returning `false`; `instanceof` is `false` for `null`[^jls-15-20-2] |

The documentation adds what an equivalence relation is for: it partitions objects into classes whose members are substitutable for each other, at least for some purposes.[^object-equals]

### The hashCode contract

`Object.hashCode` has three rules:[^object-hashcode]

1. While the information used by `equals` does not change, repeated calls on one object in one run return the same integer. Different runs may return different values.[^object-hashcode]
2. If two objects are equal according to `equals`, their hash codes are equal.[^object-hashcode]
3. Unequal objects **may** have the same hash code. Distinct hash codes for unequal objects only may improve the performance of hash tables.[^object-hashcode]

Two consequences. `hashCode` may use only fields that `equals` also uses: a field that `equals` ignores could give two equal objects different hash codes.[^object-hashcode] And `return 42;` is a legal `hashCode`, just a slow one (senior part).[^object-hashcode][^hashmap-api]

### How HashMap uses hashCode and equals

The collection interfaces are specified with `equals`: `containsKey(key)` is true if the map has a key `k` with `key.equals(k)` (or both `null`). The documentation adds that implementations may avoid calling `equals`, for example by comparing hash codes first, because the `hashCode` contract guarantees that objects with unequal hash codes cannot be equal.[^map-api][^collection-api] `HashMap` does exactly that. In the JDK 17 source of `HashMap.getNode`:[^hashmap-getnode][^hashmap-hash]

- the key's `hashCode()` is mixed with its own upper 16 bits (`h ^ (h >>> 16)`);[^hashmap-hash]
- the result picks a **bucket**, an index into the table: `(n - 1) & hash`, where `n` is the table length, the number of buckets;[^hashmap-api]
- each entry in the bucket stores its key's hash; an entry matches when its stored hash equals the hash being looked up, **and** its key is the same object (`==`) or `equals` returns `true`.[^hashmap-getnode][^hashmap-node]

The diagram shows the lookup path.[^hashmap-getnode]

```mermaid
flowchart TD
  key["get(key)"] -->|"calls"| hc["key.hashCode()"]
  hc -->|"mixes high bits"| spread["hash = h ^ (h #gt;#gt;#gt; 16)"]
  spread -->|"selects"| bucket["bucket (n - 1) & hash"]
  bucket --> entry{"next entry: same hash?"}
  entry -->|"no"| more{"more entries?"}
  entry -->|"yes"| eq{"same object or equals?"}
  eq -->|"yes"| found["return the value"]
  eq -->|"no"| more
  more -->|"yes"| entry
  more -->|"no"| none["return null"]
```

A `HashSet` stores its elements as the keys of a `HashMap`, so it behaves the same way.[^hashset-api] How buckets grow, and how a long bucket turns into a tree, is covered in [How HashMap, ArrayList and TreeMap work](../../03-core-apis/collections-internals/). For this lesson, two facts are enough: a key is looked for only among entries with the same stored hash, and the stored hash is computed once, when the entry is added.[^hashmap-node]

Each violation of a contract turns into a symptom you can predict:

| Violation | What `HashMap` does | Symptom |
|-----------|---------------------|---------|
| `equals` overridden, `hashCode` not | equal keys have different hash codes, so the stored hash does not match[^hashmap-getnode] | `get` returns `null`, `containsKey` is `false`, `put` adds a second entry (`NoHashCode` above) |
| A field used by `equals`/`hashCode` changes while the object is a key | the entry keeps the old stored hash[^hashmap-node] | the entry can no longer be found, with the old value or the new one; `put` adds a second entry (`MutableKey` below) |
| `equals` not reflexive | the `==` check still finds the very same object[^hashmap-getnode] | an equal copy is not found (`FloatFields` below) |
| `equals` not symmetric | `HashSet.contains(o)` is specified with `Objects.equals(o, e)`, which calls `o.equals(e)`[^hashset-contains][^objects-equals] | the answer depends on which object is the argument |

### Mutable fields in keys

The `Map` documentation warns: "great care must be exercised if mutable objects are used as map keys". If a key changes in a way that affects `equals` while it is in the map, the behaviour of the map is not specified. `Set` says the same about elements.[^map-api][^set-api] This program normalizes an email address that is already a key:

```java title="MutableKey.java"
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

public class MutableKey {
    static final class Customer {
        String email;                                   // mutable, and part of equals
        Customer(String email) { this.email = email; }

        @Override
        public boolean equals(Object o) {
            return o instanceof Customer other && Objects.equals(email, other.email);
        }
        @Override
        public int hashCode() { return Objects.hashCode(email); }
    }

    public static void main(String[] args) {
        Map<Customer, Integer> limits = new HashMap<>();
        Customer ann = new Customer("Ann@Example.com");
        limits.put(ann, 500);
        ann.email = "ann@example.com";                  // "normalized" while it is a key
        System.out.println(limits.get(ann));
        System.out.println(limits.get(new Customer("Ann@Example.com")));
        limits.put(ann, 700);
        System.out.println(limits.size());
        System.out.println(limits.remove(ann) + " " + limits.size());
    }
}
```

Output on JDK 17:

```text
null
null
2
700 1
```

The entry for 500 still sits in the bucket for the hash of `"Ann@Example.com"`. A lookup with the changed object computes the new hash and searches elsewhere; a lookup with a new object holding the old email finds the bucket and the stored hash, but `equals` fails, because `ann.email` has changed.[^hashmap-getnode] `put` adds a second entry, and `remove(ann)` removes only that one: the old entry stays in the map, unreachable by key.

The fix is to build keys from fields that do not change: normalize the email before the object becomes a key, or remove the entry, change the object, and put it back. [Immutable objects](../immutability/) shows how to make whole classes unchangeable.

### getClass() or instanceof

`Money` is `final`, so no subclass of it exists, and its `instanceof` check is `true` only for a `Money`.[^jls-8-1-1-2][^jls-15-20-2] A class that can be extended has a problem when a subclass adds a field to `equals`:

```java title="Symmetry.java"
import java.util.Objects;

public class Symmetry {
    static class Amount {                                   // not final
        final long minor;
        Amount(long minor) { this.minor = minor; }

        @Override
        public boolean equals(Object o) {
            return o instanceof Amount other && minor == other.minor;
        }
        @Override
        public int hashCode() { return Long.hashCode(minor); }
    }

    static class Fee extends Amount {                       // adds a field to equals
        final String type;
        Fee(long minor, String type) { super(minor); this.type = type; }

        @Override
        public boolean equals(Object o) {
            return o instanceof Fee other && minor == other.minor && type.equals(other.type);
        }
        @Override
        public int hashCode() { return Objects.hash(minor, type); }
    }

    public static void main(String[] args) {
        Amount amount = new Amount(150);
        Fee fee = new Fee(150, "FX");
        System.out.println(amount.equals(fee));
        System.out.println(fee.equals(amount));
        System.out.println(amount.hashCode() == fee.hashCode());
    }
}
```

Output:

```text
true
false
false
```

A `Fee` is an `Amount`, so `amount.equals(fee)` is `true`; an `Amount` is not a `Fee`, so `fee.equals(amount)` is `false`. Symmetry is broken, and so is the `hashCode` contract: `amount` and `fee` are equal according to `amount.equals`, but their hash codes differ.[^object-equals][^object-hashcode] Odersky, Spoon and Venners show the same failure with points and colored points, and show that making `Fee.equals` accept plain amounts restores symmetry but breaks transitivity.[^odersky]

There are two consistent ways out, and each costs something:

- **`instanceof` with a `final` class, or a `final equals`.** Langer and Kreft write that the `instanceof` test "is correct only for final classes or if at least method equals() is final in a superclass".[^langer] It also allows equality across implementations of an interface: `List.equals` is true for any other list with the same elements in the same order, which "ensures that the equals method works properly across different implementations of the List interface".[^list-equals] Records are implicitly `final`, so their generated `equals` is safe for the same reason.[^jls-8-10]
- **`getClass() != o.getClass()`.** Only objects of exactly the same class can be equal, which always satisfies the contract.[^langer] The price: an instance of a subclass is never equal to an instance of its superclass, even if the subclass adds no state.[^odersky][^langer]

```java title="GetClassEquals.java"
public class GetClassEquals {
    static class Amount {
        final long minor;
        Amount(long minor) { this.minor = minor; }

        @Override
        public boolean equals(Object o) {
            if (o == null || getClass() != o.getClass()) return false;  // exact class only
            return minor == ((Amount) o).minor;
        }
        @Override
        public int hashCode() { return Long.hashCode(minor); }
    }

    static class AuditedAmount extends Amount {       // adds behaviour, no new state
        AuditedAmount(long minor) { super(minor); }
    }

    public static void main(String[] args) {
        Amount plain = new Amount(150);
        Amount audited = new AuditedAmount(150);
        System.out.println(plain.equals(audited) + " " + audited.equals(plain));
        System.out.println(java.util.Set.of(plain).contains(audited));
    }
}
```

Output:

```text
false false
false
```

Code written for `Amount` now treats an `AuditedAmount` of 150 as a different amount, which is the kind of broken substitution the [inheritance lesson](../inheritance-and-polymorphism/) warned about. Odersky, Spoon and Venners describe a third option, a `canEqual` method that lets each subclass decide whether its instances may equal superclass instances.[^odersky] For value classes, the simple rule is the one `Money` follows: make the class `final` (or a record) and use `instanceof`.

### Fields that need care

**`float` and `double`.** `==` on floating-point values is not an equivalence relation: `NaN == NaN` is `false`, and `0.0 == -0.0` is `true` although the two zeros behave differently in some operations.[^double-equivalence] `Double.equals` and `Double.compare` instead treat `NaN` as equal to itself and `-0.0` as different from `0.0`, and `Double.hashCode` is computed from the same bit representation, so they agree with each other.[^double-equivalence][^double-equals][^double-hashcode] Record classes compare primitive components with the wrapper's `compare` for this reason.[^jls-8-10-3] An `equals` that uses `==` is not reflexive for `NaN`, and for the two zeros it breaks the `hashCode` contract:

```java title="FloatFields.java"
import java.util.HashSet;
import java.util.Set;

public class FloatFields {
    static final class Rate {
        final double value;
        Rate(double value) { this.value = value; }

        @Override
        public boolean equals(Object o) {
            return o instanceof Rate other && value == other.value;   // wrong: uses ==
        }
        @Override
        public int hashCode() { return Double.hashCode(value); }
    }

    public static void main(String[] args) {
        Rate unknown = new Rate(Double.NaN);
        System.out.println(unknown.equals(unknown));                   // not reflexive
        Set<Rate> rates = new HashSet<>(Set.of(unknown, new Rate(0.0)));
        System.out.println(rates.contains(unknown));                   // found through ==
        System.out.println(rates.contains(new Rate(Double.NaN)));
        Rate negativeZero = new Rate(-0.0);
        System.out.println(negativeZero.equals(new Rate(0.0)) + " " + rates.contains(negativeZero));
        System.out.println(Double.compare(Double.NaN, Double.NaN) + " " + Double.compare(0.0, -0.0));
    }
}
```

Output:

```text
false
true
false
true false
0 1
```

The set finds `unknown` itself only because `HashMap` checks `==` before `equals`; an equal-looking `Rate(NaN)` is not found.[^hashmap-getnode] `Rate(-0.0)` equals `Rate(0.0)`, but their hash codes differ, so the set does not find it. Compare with `Double.compare(value, other.value) == 0`, which is consistent with `Double.hashCode`.[^double-compare][^double-equivalence]

**`BigDecimal`.** `equals` compares the value **and the scale**: `2.0` is not equal to `2.00`. `compareTo` compares only the numerical value, and `hashCode` depends on the scale too.[^bigdecimal-equals][^bigdecimal-compareto][^bigdecimal-hashcode] The next section shows what that does to sets. For a money field, normalize the scale in the constructor (for example with `setScale` to the currency's number of decimal places[^bigdecimal-setscale]) so that `equals` compares like with like; [Numbers and money: BigDecimal and rounding](../../03-core-apis/bigdecimal-and-money/) covers the details.

**Arrays.** Arrays inherit `equals` and `hashCode` from `Object`, so they compare by identity.[^jls-10-7] Compare array fields with `Arrays.equals` and hash them with `Arrays.hashCode`, which are consistent with each other;[^arrays-equals][^arrays-hashcode] the [arrays lesson](../../01-basics/arrays/) shows the details. **Collections** need nothing special: `List.equals` compares elements in order and `List.hashCode` is computed from the elements, so `Objects.equals` and `Objects.hash` work on list fields.[^list-equals][^list-hashcode]

**Fields that may be `null`.** `Objects.equals` handles `null` on either side, and `Objects.hashCode(null)` is 0.[^objects-equals][^objects-hashcode]

### Ordering consistent with equals

`TreeSet` and `TreeMap` do not call `equals`: they compare with `compareTo` (or a `Comparator`), and two elements that compare as 0 are the same element to them.[^treeset] The `Comparable` documentation calls an ordering **consistent with equals** when `compareTo` returns 0 exactly for pairs that `equals` accepts. It strongly recommends (without requiring) consistency, because a sorted set with an inconsistent ordering violates the `Set` contract: adding `b` after an equivalent `a` returns `false`. Its example of a core class whose natural ordering is inconsistent with equals is `BigDecimal`.[^comparable]

```java title="ScaleAndOrder.java"
import java.math.BigDecimal;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.TreeSet;

public class ScaleAndOrder {
    public static void main(String[] args) {
        BigDecimal fromApi = new BigDecimal("10.0");
        BigDecimal fromDb = new BigDecimal("10.00");
        System.out.println(fromApi.equals(fromDb) + " " + fromApi.compareTo(fromDb));

        List<BigDecimal> amounts = List.of(fromApi, fromDb);
        Set<BigDecimal> hashed = new HashSet<>(amounts);
        Set<BigDecimal> sorted = new TreeSet<>(amounts);
        System.out.println(hashed.size() + " " + sorted.size());
        System.out.println(hashed.contains(new BigDecimal("10")) + " "
                + sorted.contains(new BigDecimal("10")));
        System.out.println(fromDb.stripTrailingZeros().equals(fromApi.stripTrailingZeros()));
    }
}
```

Output:

```text
false 0
2 1
false true
true
```

The same two amounts are two elements of a `HashSet` and one of a `TreeSet`, and "is 10 in the set?" has different answers. `stripTrailingZeros` gives numerically equal values the same representation (`10.00` becomes `1E+1`).[^bigdecimal-strip] The same applies to your own `Comparator`: one that compares payments only by amount makes a `TreeSet` treat two different payments with the same amount as one.[^treeset]

## Senior: equality in production

### Hash quality and the cost of hashCode

`HashMap` provides constant-time `get` and `put` only "assuming the hash function disperses the elements properly among the buckets". Its documentation calls many keys with the same `hashCode()` "a sure way to slow down performance of any hash table"; when such keys are `Comparable`, `HashMap` may use their order to break ties.[^hashmap-api] So `return 42;`, or a `hashCode` of payment keys built only from the currency code, keeps the map correct but makes every lookup among those keys search one bucket. `HashMap` also mixes the upper bits of each hash into the lower ones, because the bucket index uses only the low bits; its source comment explains that hashes differing only in higher bits would otherwise always collide in small tables.[^hashmap-hash]

The **cost of computing** the hash code matters on hot paths. `Objects.hash(amountMinor, currency)` is a varargs call, so each call creates an `Object[]`, and the `long` is boxed into a `Long`.[^jls-15-12-4-2][^jls-5-1-7] This program measures the allocation with `getThreadAllocatedBytes` of the JDK-specific `com.sun.management.ThreadMXBean`, which returns an approximation of the heap memory a thread has allocated:[^threadmxbean]

```java title="HashCost.java"
import java.lang.management.ManagementFactory;
import java.util.Objects;

public class HashCost {
    static long amountMinor = 1999;
    static String currency = "EUR";

    static int withObjectsHash() { return Objects.hash(amountMinor, currency); }
    static int byHand() { return 31 * Long.hashCode(amountMinor) + currency.hashCode(); }

    public static void main(String[] args) {
        var threads = (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
        long id = Thread.currentThread().getId();
        int sink = 0;
        long before = threads.getThreadAllocatedBytes(id);
        for (int i = 0; i < 1_000; i++) sink += withObjectsHash();
        long middle = threads.getThreadAllocatedBytes(id);
        for (int i = 0; i < 1_000; i++) sink += byHand();
        long after = threads.getThreadAllocatedBytes(id);
        System.out.println("Objects.hash: " + (middle - before) / 1_000 + " bytes per call");
        System.out.println("by hand:      " + (after - middle) / 1_000 + " bytes per call");
        System.out.println(withObjectsHash() == byHand() + 31 * 31);
    }
}
```

Output on JDK 17.0.11 (64-bit HotSpot, default settings):

```text
Objects.hash: 48 bytes per call
by hand:      0 bytes per call
true
```

In this run, the result was the same when each loop ran 10 million times. The hand-written formula allocates nothing. It differs from `Objects.hash` only by the constant 31 × 31 (961), because `Objects.hash` hashes the values like a `List`, whose hash starts at 1, so two keys have equal hash codes under one formula exactly when they do under the other.[^objects-hash][^arrays-hashcode][^list-hashcode] `Objects.hash` is fine in most code. When a profiler shows a key class hashed millions of times per second, the hand-written formula removes this allocation.

A class that is immutable can go further and **cache** its hash code. In JDK 17, `String` stores its hash code in a field the first time `hashCode()` is called, and a second field records a hash code of 0, so the formula runs once per string.[^string-hashcode-source] That only works when the fields used by `hashCode` can never change; see [Immutable objects](../immutability/).

### Identity: when you need the object, not the value

Sometimes you need to know whether two references point to the same object, even for a class that overrides `equals`:

- `System.identityHashCode(x)` returns the hash code that `Object.hashCode()` would return, whether or not the class overrides `hashCode`.[^system-identityhashcode] Since JDK 19, `Objects.toIdentityString(x)` builds the `Class@hex` string of `Object.toString` without calling any overridable method of the object.[^objects-toidentitystring]
- `IdentityHashMap` compares keys with `==`. Its documentation says it "intentionally violates Map's general contract" and is meant for rare cases such as serialization or deep copying, where a table of already-processed objects must not equate distinct objects.[^identityhashmap]

```java title="Identity.java"
import java.util.HashMap;
import java.util.IdentityHashMap;
import java.util.Map;

public class Identity {
    public static void main(String[] args) {
        String a = new String("EUR");
        String b = new String("EUR");
        System.out.println(a.equals(b) + " " + (a == b));

        Map<String, Integer> byValue = new HashMap<>();
        Map<String, Integer> byIdentity = new IdentityHashMap<>();
        for (String s : new String[] {a, b}) {
            byValue.merge(s, 1, Integer::sum);
            byIdentity.merge(s, 1, Integer::sum);
        }
        System.out.println(byValue + " " + byIdentity.size());
    }
}
```

Output:

```text
true false
{EUR=2} 2
```

Where does the identity hash code come from? In HotSpot it is kept in the **mark word**, the first word of every object header.[^glossary-markword] In JDK 17 it is generated when it is first requested and then installed in the header, and the default algorithm (`-XX:hashCode=5`, an experimental flag) is a xor-shift pseudo-random number generator with per-thread state, not the object's address.[^synchronizer-hash][^globals-hashcode]

### Entities: equality in JPA and Hibernate

An entity represents a database row, and its fields change over its life. The Hibernate ORM 6.6 User Guide calls equality for entities "a surprisingly tricky discussion". Its points:[^hibernate-equals]

- Inside one session, Hibernate guarantees that a row is represented by one Java object, so the inherited identity-based `equals` works there. Two sessions load two different objects for the same row.[^hibernate-equals]
- If you use entities outside a session, especially in collections, the guide says you should consider implementing `equals` and `hashCode`.[^hibernate-equals]
- The "naive" approach, `equals` and `hashCode` based on a **generated id**, breaks with sets: the id is `null` until the entity is persisted, so its hash code changes while it is in a `Set`, and `contains` returns `false` afterwards.[^hibernate-equals]
- The guide calls a natural id or business key (its example is an ISBN) the best basis. If only the generated id is available, `hashCode` must return a constant, so that it does not change on flush, and `equals` must compare ids only for entities that are not transient.[^hibernate-equals]

The failure needs no database to reproduce:

```java title="EntityInSet.java"
import java.util.HashSet;
import java.util.Objects;
import java.util.Set;

public class EntityInSet {
    static class Payment {                         // stands in for a JPA entity
        Long id;                                   // generated by the database on persist
        Payment() {}

        @Override
        public boolean equals(Object o) {
            return o instanceof Payment other && Objects.equals(id, other.id);
        }
        @Override
        public int hashCode() { return Objects.hashCode(id); }
    }

    public static void main(String[] args) {
        Set<Payment> batch = new HashSet<>();
        Payment first = new Payment(), second = new Payment();
        batch.add(first);
        System.out.println(batch.add(second) + " " + batch.size());   // null ids are "equal"
        first.id = 42L;                                                // what persist does
        System.out.println(batch.contains(first));
    }
}
```

Output:

```text
false 1
false
```

Two new payments compare equal because both ids are `null`, so the second is silently dropped; then "persisting" the first changes its hash code and the set loses it. A version that follows the guide's two rules:

<!-- snippet -->
```java
@Override
public boolean equals(Object o) {
    if (this == o) return true;
    return o instanceof Payment other && id != null && id.equals(other.id);   // transient: identity only
}

@Override
public int hashCode() {
    return Payment.class.hashCode();   // a constant: unchanged when the id is assigned
}
```

With these two methods in the `Payment` class above, `EntityInSet` prints `true 2` and `true` on JDK 17: both new payments are kept, and the persisted one is still found. The constant hash code has the cost from the previous section: all `Payment` objects in a hash table share one bucket, the slow case for a large table. Two more constraints come from the entity side: the JPA requirements for portable entity classes forbid `final`, and Hibernate's lazy-loading proxies need a non-final entity class (or an interface that declares all its getters and setters), so the `final class` recipe of `Money` is not available; the guide's examples use `instanceof`.[^hibernate-final][^hibernate-equals] [JPA and Hibernate](../../06-databases/jpa-and-hibernate/) goes deeper into sessions and proxies.

### toString in production

`toString` output ends up in logs, exception messages and monitoring tools, so it is production code.

**Sensitive data.** The OWASP Logging Cheat Sheet lists data that should usually not be recorded directly in logs, but removed, masked, sanitized, hashed or encrypted, including access tokens, passwords, sensitive personal data, and "bank account or payment card holder data".[^owasp-exclude] Writing sensitive information to a log file is a catalogued weakness, CWE-532.[^cwe-532] A generated `toString` prints every field: a record's, for example, contains the names and values of all its components.[^record-tostring] For a class that holds a card number, write `toString` by hand:

```java title="SafeToString.java"
public class SafeToString {
    static final class CardPayment {
        private final String paymentId;
        private final String pan;            // full card number: must not reach the logs
        private final String holderName;     // personal data
        private final long amountMinor;

        CardPayment(String paymentId, String pan, String holderName, long amountMinor) {
            this.paymentId = paymentId;
            this.pan = pan;
            this.holderName = holderName;
            this.amountMinor = amountMinor;
        }

        @Override
        public String toString() {           // what an engineer needs to find the record
            return "CardPayment[id=" + paymentId
                    + ", card=****" + pan.substring(pan.length() - 4)
                    + ", amountMinor=" + amountMinor + "]";
        }
    }

    public static void main(String[] args) {
        var p = new CardPayment("pay_81f3", "4111111111111111", "Ann Smith", 1999);
        System.out.println("Payment declined: " + p);
    }
}
```

Output:

```text
Payment declined: CardPayment[id=pay_81f3, card=****1111, amountMinor=1999]
```

**Cycles.** A collection's `toString` converts each element with `String.valueOf`, and `List.hashCode` is computed from the elements' hash codes, so a call on an object passes into every object its collection fields hold.[^abstractcollection-tostring][^list-hashcode] When two classes refer to each other and both include the other side, the call never ends. The [methods lesson](../../01-basics/methods/) shows this for `toString` (a customer printing its orders, the orders printing their customer) and how to read the resulting `StackOverflowError`. The same happens with `hashCode`, here when the customer is added to a `HashSet`:

```java title="HashCycle.java"
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;

public class HashCycle {
    static class Customer {
        final String email;
        final List<Order> orders = new ArrayList<>();
        Customer(String email) { this.email = email; }
        @Override
        public int hashCode() { return Objects.hash(email, orders); }      // follows orders
    }

    static class Order {
        final String number;
        final Customer customer;
        Order(String number, Customer customer) { this.number = number; this.customer = customer; }
        @Override
        public int hashCode() { return Objects.hash(number, customer); }   // follows customer
    }

    public static void main(String[] args) {
        Customer ann = new Customer("ann@example.com");
        ann.orders.add(new Order("A-1", ann));
        try {
            new HashSet<>().add(ann);
        } catch (StackOverflowError e) {
            var classes = new java.util.TreeSet<String>();
            for (StackTraceElement f : e.getStackTrace()) {
                if (f.getMethodName().equals("hashCode")) classes.add(f.getClassName());
            }
            System.out.println(e.getClass().getSimpleName() + ": hashCode of " + classes);
        }
    }
}
```

Output on JDK 17:

```text
StackOverflowError: hashCode of [HashCycle$Customer, HashCycle$Order, java.util.ArrayList, java.util.Arrays]
```

The fix is to cut the cycle on one side: the order's `equals`, `hashCode` and `toString` use the customer's id (or leave the customer out), and only the owning side, if any, looks at the collection.

**Lazy loading.** With `FetchMode.SELECT`, Hibernate fetches an uninitialized lazy collection with a secondary `SELECT` the first time it is accessed. A lazy association must be initialized before it is accessed, otherwise Hibernate throws `LazyInitializationException`; the guide's advice is to fetch the associations you need before the persistence context is closed.[^hibernate-fetch-select][^hibernate-lazy] An entity `toString`, `equals` or `hashCode` that touches a lazy association therefore turns a log statement into a database query, or into an exception. Keep them to the id and basic columns.

**Expensive or unstable equality.** `java.net.URL.equals` considers two hosts equivalent if their names resolve to the same IP addresses, so it is a blocking operation that needs name resolution, and its documentation notes that this "is known to be inconsistent with virtual hosting in HTTP"; `URL.hashCode` is blocking for the same reason.[^url-equals] A `HashSet<URL>` can therefore do DNS lookups, and its answers depend on what the host names resolve to at the moment of the call, which is the "consistent" rule failing in production. `java.net.URI.equals` compares the components of the URI, hosts as strings without regard to case, and its documentation says it satisfies the general contract of `Object.equals`.[^uri-equals] `URI` is the type to use for keys.

### Choosing what equality means

Putting the sections together:

| Kind of class | `equals` and `hashCode` | `toString` |
|---------------|-------------------------|------------|
| Value (`Money`, `Iban`) | all fields that define the value; `final` class with `instanceof`, or a record | the value, unless it contains sensitive data |
| Entity (a `Payment` row) | a natural key, or the id with a constant `hashCode`; no lazy associations[^hibernate-equals] | the id and a few basic columns, masked where needed[^owasp-exclude] |
| Object with identity (a service, a connection, a session) | do not override: the inherited identity is what ordinary Java code usually needs[^hibernate-equals] | the inherited one, or a name |

## Common mistakes and misconceptions

- **"`equals(Money other)` overrides `equals`."** It overloads it; collections still call the inherited `equals(Object)`. `@Override` makes the compiler catch it.[^jls-8-4-9][^jls-9-6-4-4]
- **"`hashCode` only matters if I use `HashMap`."** It is there for hash tables in general, including `HashSet`, which is backed by a `HashMap`. An `equals` without a matching `hashCode` breaks all of them.[^object-hashcode][^hashset-api]
- **"Equal hash codes mean equal objects."** Unequal objects may share a hash code; only the reverse is guaranteed: equal objects have equal hash codes.[^object-hashcode]
- **"The default `hashCode` is the memory address."** In HotSpot 17 the default identity hash code is a pseudo-random number, generated when it is first requested and stored in the object header.[^synchronizer-hash][^glossary-markword]
- **"It's safe to change a key after `put`, the map holds a reference to it."** The entry stays in the bucket of its old hash; the map's behaviour is not specified and in practice the entry is lost.[^map-api][^hashmap-getnode]
- **"Two `BigDecimal`s with the same value are equal."** `equals` also compares the scale: `10.0` and `10.00` are not equal, although `compareTo` returns 0.[^bigdecimal-equals][^bigdecimal-compareto]
- **"`getClass()` in `equals` is always safer than `instanceof`."** It always satisfies the contract, but a subclass object is never equal to a superclass object, which breaks code that substitutes one for the other.[^langer][^odersky]
- **"`toString` is only for debugging."** Its output goes into logs and exception messages, where card numbers and personal data must not appear.[^owasp-exclude][^cwe-532]

## In interviews

### Junior

- What does `equals` of `Object` do? What does `==` compare?
- Why do you override `hashCode` when you override `equals`? What goes wrong if you don't?
- What is wrong with `public boolean equals(Money other)`? How does `@Override` help?
- Write `equals` and `hashCode` for a class with an amount and a currency.
- What does the default `toString` print, and what should a good one print?

### Middle

- State the `equals` contract and the `hashCode` contract.
- How does `HashMap.get` use `hashCode` and `equals`?
- You changed a field of an object that is a key in a `HashMap`. What happens to `get`, `put` and `remove`?
- `getClass()` or `instanceof` in `equals`: what are the trade-offs?
- Why are `new BigDecimal("1.0")` and `new BigDecimal("1.00")` one element in a `TreeSet` and two in a `HashSet`?
- How do you compare `double` fields in `equals`?

### Senior

- A deduplication `HashSet` of payments keeps growing, and `contains` returns `false` for payments that were added. How do you find the cause?
- A `HashMap` with a million keys got slow after a new key class was introduced. What do you check?
- How would you implement `equals` and `hashCode` for a JPA entity with a generated id? What are the options and their costs?
- A security review found card numbers in the logs. Where could they come from, and how do you prevent it?
- A service throws `StackOverflowError` when it logs an order. What happened?
- Is `Objects.hash` a performance problem? When would you write `hashCode` by hand or cache it?

## Check yourself

### Junior

- [ ] I can explain what `equals`, `hashCode` and `toString` are for and what the versions inherited from `Object` do
- [ ] I can write `equals(Object)`, `hashCode` and `toString` for a value class, with `@Override`, and explain why `equals(MyType)` is a bug

### Middle

- [ ] I can state the `equals` and `hashCode` contracts and predict what `HashMap` and `HashSet` do when each rule is broken
- [ ] I can choose between `getClass()` and `instanceof`, and compare `double`, `BigDecimal`, array and mutable fields correctly
- [ ] I can explain why a sorted set and a hash set can disagree about the same elements

### Senior

- [ ] I can diagnose a lost map entry, a missed duplicate or a slow hash table from symptoms
- [ ] I can design `equals` and `hashCode` for a JPA entity and defend the trade-off
- [ ] I can write a `toString` that is safe to log: no sensitive data, no cycles, no lazy loading

## Further reading

- [`Object` (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html): the `equals`, `hashCode` and `toString` contracts
- [`Comparable` (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Comparable.html): what "consistent with equals" means
- [`Double` (Java SE 21 API), Floating-point Equality, Equivalence, and Comparison](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#equivalenceRelation): why `==` is not an equivalence relation
- [Odersky, Spoon and Venners: How to Write an Equality Method in Java](https://www.artima.com/articles/how-to-write-an-equality-method-in-java): the four common pitfalls and the `canEqual` approach
- [Hibernate ORM 6.6 User Guide, Implementing equals() and hashCode()](https://docs.hibernate.org/orm/6.6/userguide/html_single/Hibernate_User_Guide.html#mapping-model-pojo-equalshashcode): entity equality and its options
- [OWASP Logging Cheat Sheet, Data to exclude](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html#data-to-exclude): what must not reach the logs

[^object-equals]: [Object.equals(Object) (Java SE 21 API): the contract, API Note and Implementation Requirements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#equals(java.lang.Object))
[^object-hashcode]: [Object.hashCode() (Java SE 21 API): the general contract and Implementation Requirements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#hashCode())
[^object-tostring]: [Object.toString() (Java SE 21 API): API Note and Implementation Requirements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#toString())
[^object-class]: [Object (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html)
[^objects-equals]: [Objects.equals(Object, Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#equals(java.lang.Object,java.lang.Object))
[^objects-hashcode]: [Objects.hashCode(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#hashCode(java.lang.Object))
[^objects-hash]: [Objects.hash(Object...) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#hash(java.lang.Object...))
[^objects-requirenonnull]: [Objects.requireNonNull(T) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#requireNonNull(T))
[^objects-toidentitystring]: [Objects.toIdentityString(Object) (Java SE 21 API), since 19](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#toIdentityString(java.lang.Object))
[^collection-api]: [Collection (Java SE 21 API): class description, methods defined in terms of `equals`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html)
[^collection-contains]: [Collection.contains(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#contains(java.lang.Object))
[^map-api]: [Map (Java SE 21 API): class description (mutable keys; methods defined in terms of `equals`)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html)
[^set-api]: [Set (Java SE 21 API): class description (mutable elements)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Set.html)
[^list-equals]: [List.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#equals(java.lang.Object))
[^list-hashcode]: [List.hashCode() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#hashCode())
[^hashmap-api]: [HashMap (Java SE 21 API): class description (buckets, capacity, keys with the same `hashCode()`)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)
[^hashset-api]: [HashSet (Java SE 21 API): class description, "backed by a hash table (actually a HashMap instance)"](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html)
[^hashset-add]: [HashSet.add(E) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html#add(E))
[^hashset-contains]: [HashSet.contains(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html#contains(java.lang.Object))
[^treeset]: [TreeSet (Java SE 21 API): class description, ordering consistent with equals](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeSet.html)
[^abstractcollection-tostring]: [AbstractCollection.toString() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/AbstractCollection.html#toString())
[^identityhashmap]: [IdentityHashMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/IdentityHashMap.html)
[^arrays-equals]: [Arrays.equals(long[], long[]) and the other `equals` overloads (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#equals(long%5B%5D,long%5B%5D))
[^arrays-hashcode]: [Arrays.hashCode(Object[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#hashCode(java.lang.Object%5B%5D))
[^comparable]: [Comparable (Java SE 21 API): class description, consistent with equals](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Comparable.html)
[^double-equivalence]: [Double (Java SE 21 API): Floating-point Equality, Equivalence, and Comparison](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#equivalenceRelation)
[^double-equals]: [Double.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#equals(java.lang.Object))
[^double-hashcode]: [Double.hashCode() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#hashCode())
[^double-compare]: [Double.compare(double, double) and Double.compareTo(Double) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#compare(double,double))
[^string-valueof]: [String.valueOf(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#valueOf(java.lang.Object))
[^system-identityhashcode]: [System.identityHashCode(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html#identityHashCode(java.lang.Object))
[^record-tostring]: [Record.toString() (Java SE 21 API): Implementation Requirements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#toString())
[^bigdecimal-equals]: [BigDecimal.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#equals(java.lang.Object))
[^bigdecimal-compareto]: [BigDecimal.compareTo(BigDecimal) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#compareTo(java.math.BigDecimal))
[^bigdecimal-hashcode]: [BigDecimal.hashCode() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#hashCode())
[^bigdecimal-setscale]: [BigDecimal.setScale(int, RoundingMode) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#setScale(int,java.math.RoundingMode))
[^bigdecimal-strip]: [BigDecimal.stripTrailingZeros() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#stripTrailingZeros())
[^threadmxbean]: [com.sun.management.ThreadMXBean.getThreadAllocatedBytes(long) (JDK 21, module jdk.management)](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html#getThreadAllocatedBytes(long))
[^url-equals]: [URL.equals(Object) and URL.hashCode() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/URL.html#equals(java.lang.Object))
[^uri-equals]: [URI.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/URI.html#equals(java.lang.Object))
[^jls-5-1-7]: [Java Language Specification, Java SE 21, §5.1.7 Boxing Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.7)
[^jls-5-1-11]: [Java Language Specification, Java SE 21, §5.1.11 String Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.11)
[^jls-8-1-1-2]: [Java Language Specification, Java SE 21, §8.1.1.2 `sealed`, `non-sealed`, and `final` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.2)
[^jls-8-4-8-1]: [Java Language Specification, Java SE 21, §8.4.8.1 Overriding (by Instance Methods)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.1)
[^jls-8-4-9]: [Java Language Specification, Java SE 21, §8.4.9 Overloading](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.9)
[^jls-8-10]: [Java Language Specification, Java SE 21, §8.10 Record Classes ("A record class is implicitly final")](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10)
[^jls-8-10-3]: [Java Language Specification, Java SE 21, §8.10.3 Record Members (implicitly declared `equals`, `hashCode`, `toString`)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.3)
[^jls-9-6-4-4]: [Java Language Specification, Java SE 21, §9.6.4.4 `@Override`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6.4.4)
[^jls-10-7]: [Java Language Specification, Java SE 21, §10.7 Array Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.7)
[^jls-15-12-4-2]: [Java Language Specification, Java SE 21, §15.12.4.2 Evaluate Arguments (variable arity)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.2)
[^jls-15-20-2]: [Java Language Specification, Java SE 21, §15.20.2 The `instanceof` Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.20.2)
[^jep394]: [JEP 394: Pattern Matching for instanceof (JDK 16), Description](https://openjdk.org/jeps/394)
[^hashmap-getnode]: [OpenJDK jdk17u, `java/util/HashMap.java`: `getNode` and `putVal`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hashmap-hash]: [OpenJDK jdk17u, `java/util/HashMap.java`: `hash(Object)` and its comment](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hashmap-node]: [OpenJDK jdk17u, `java/util/HashMap.java`: `Node` (`final int hash`)](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^string-hashcode-source]: [OpenJDK jdk17u, `java/lang/String.java`: fields `hash` and `hashIsZero`, `hashCode()`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/String.java)
[^synchronizer-hash]: [OpenJDK jdk17u, `runtime/synchronizer.cpp`: `get_next_hash` and `ObjectSynchronizer::FastHashCode`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/synchronizer.cpp)
[^globals-hashcode]: [OpenJDK jdk17u, `runtime/globals.hpp`: `hashCode` (default 5, `EXPERIMENTAL`)](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/globals.hpp)
[^glossary-markword]: [HotSpot Glossary of Terms: mark word](https://openjdk.org/groups/hotspot/docs/HotSpotGlossary.html)
[^hibernate-equals]: [Hibernate ORM 6.6 User Guide, §3.4.7 Implementing equals() and hashCode()](https://docs.hibernate.org/orm/6.6/userguide/html_single/Hibernate_User_Guide.html#mapping-model-pojo-equalshashcode)
[^hibernate-final]: [Hibernate ORM 6.6 User Guide, §3.4.1 and §3.4.2 Prefer non-final classes](https://docs.hibernate.org/orm/6.6/userguide/html_single/Hibernate_User_Guide.html#entity-pojo-final)
[^hibernate-fetch-select]: [Hibernate ORM 6.6 User Guide, §12.10 FetchMode.SELECT](https://docs.hibernate.org/orm/6.6/userguide/html_single/Hibernate_User_Guide.html#fetching-strategies-fetch-mode-select-mapping-example)
[^hibernate-lazy]: [Hibernate ORM 6.6 User Guide, §29.6.1 Fetching associations](https://docs.hibernate.org/orm/6.6/userguide/html_single/Hibernate_User_Guide.html#best-practices-fetching-associations)
[^owasp-exclude]: [OWASP Logging Cheat Sheet, Data to exclude](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html#data-to-exclude)
[^cwe-532]: [CWE-532: Insertion of Sensitive Information into Log File, Description](https://cwe.mitre.org/data/definitions/532.html)
[^odersky]: [Martin Odersky, Lex Spoon and Bill Venners, How to Write an Equality Method in Java (Artima, 2009): pitfalls 1–4 and `canEqual`](https://www.artima.com/articles/how-to-write-an-equality-method-in-java)
[^langer]: [Angelika Langer and Klaus Kreft, Secrets of equals(), Part 1 (Java Solutions, April 2002)](http://www.angelikalanger.com/Articles/JavaSolutions/SecretsOfEquals/Equals.html)
