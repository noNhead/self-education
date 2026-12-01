---
id: java.oop.immutability
title: "Immutable objects"
lang: en
track: Dev/Java
module: 02-oop
order: 70
level: middle
levels: [junior, middle, senior]
interview_relevance: high
optional: false
outcomes:
  junior:
    - "Explain what an immutable object is and how it differs from a final variable"
    - "Use immutable JDK types such as String, BigDecimal and LocalDate correctly, keeping the result of every operation"
  middle:
    - "Design an immutable class: no setters, private final fields, no subclasses, defensive copies in and out"
    - "Choose between an unmodifiable view, an unmodifiable copy and List.of, and make a record with a list component immutable"
  senior:
    - "Explain why immutable objects are safe to share between threads (JLS 17.5) and what publishing them still requires"
    - "Design value objects such as Money and ledger entries, find mutability leaks, and weigh the cost of allocation and copying"
prerequisites:
  - java.oop.classes-and-objects
  - java.oop.encapsulation-and-packages
  - java.oop.equals-hashcode-tostring
tags: [immutability, final, defensive-copy, unmodifiable-collections, records, thread-safety, value-objects, builder]
applies_to: "Java SE 17+ (examples run on JDK 17 HotSpot; changes up to JDK 26 are noted)"
estimated_minutes: 35
sources:
  - id: tutorial-immutable
    title: "The Java Tutorials (Oracle): Immutable Objects, A Synchronized Class Example, A Strategy for Defining Immutable Objects"
    url: https://docs.oracle.com/javase/tutorial/essential/concurrency/imstrat.html
    tier: 1
  - id: secure-coding
    title: "Secure Coding Guidelines for Java SE (Oracle), document version 11.0"
    url: https://www.oracle.com/java/technologies/javase/seccodeguide.html
    tier: 1
  - id: jls-21-ch4
    title: "The Java Language Specification, Java SE 21: Chapter 4, Types, Values, and Variables"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html
    tier: 1
  - id: jls-21-ch8
    title: "The Java Language Specification, Java SE 21: Chapter 8, Classes"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html
    tier: 1
  - id: jls-21-ch10
    title: "The Java Language Specification, Java SE 21: Chapter 10, Arrays"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html
    tier: 1
  - id: jls-21-ch17
    title: "The Java Language Specification, Java SE 21: Chapter 17, Threads and Locks"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html
    tier: 1
  - id: jdk21-lang-api
    title: "Java SE 21 API: String, StringBuilder, Record, Value-based Classes, java.lang.reflect.Field"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html
    tier: 1
  - id: jdk21-collections-api
    title: "Java SE 21 API: Object, Collection, List, Map, HashSet, Collections, Stream, Collectors"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html
    tier: 1
  - id: jdk21-money-time-api
    title: "Java SE 21 API: BigDecimal, Currency, Date, java.time, LocalDate, Instant, Objects"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html
    tier: 1
  - id: jdk21-concurrent
    title: "Java SE 21 API: java.util.concurrent package summary, Memory Consistency Properties"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html
    tier: 1
  - id: jdk21-httprequest
    title: "Java SE 21 API, module java.net.http: HttpRequest"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.net.http/java/net/http/HttpRequest.html
    tier: 1
  - id: jep-390
    title: "JEP 390: Warnings for Value-Based Classes"
    url: https://openjdk.org/jeps/390
    tier: 1
  - id: jep-395
    title: "JEP 395: Records"
    url: https://openjdk.org/jeps/395
    tier: 1
  - id: jep-500
    title: "JEP 500: Prepare to Make Final Mean Final"
    url: https://openjdk.org/jeps/500
    tier: 1
  - id: jdk17u-source
    title: "OpenJDK jdk17u source: java/lang/String.java, java/util/HashMap.java, java/util/ImmutableCollections.java"
    url: https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/String.java
    tier: 1
  - id: jsr133-faq
    title: "Jeremy Manson and Brian Goetz: JSR 133 (Java Memory Model) FAQ, February 2004"
    url: https://www.cs.umd.edu/~pugh/java/memoryModel/jsr-133-faq.html
    tier: 2
  - id: fowler-value-object
    title: "Martin Fowler: ValueObject (bliki)"
    url: https://martinfowler.com/bliki/ValueObject.html
    tier: 2
  - id: fowler-accounting
    title: "Martin Fowler: Accounting Entry and Reversal Adjustment (Patterns for Accounting)"
    url: https://martinfowler.com/eaaDev/ReversalAdjustment.html
    tier: 2
verification:
  status: verified
  checked_at: 2026-10-28
  checked_by: [verify-content]
---

# Immutable objects

> **Why it matters:** immutable objects can be shared, cached, used as map keys and passed between threads without anyone changing them behind your back. A junior uses `String`, `BigDecimal` and `LocalDate` without losing results. A middle developer designs immutable classes and knows a read-only view from a copy. A senior engineer explains the thread-safety guarantee from the Java Language Specification and builds money and ledger types that cannot drift.

## TL;DR

- An object is immutable if its state cannot change after it is constructed. `String`, `BigDecimal` and the `java.time` classes are immutable: their "changing" methods return new objects.[^tut-immutable][^string-class][^bigdecimal-class][^time-package]
- `final` on a variable or field fixes the reference, not the object: the object it refers to can still change.[^jls-4-12-4]
- The recipe: no setters, all fields `private final`, no overriding (a `final` class, or a private constructor with factory methods), and no shared references to mutable objects: copy them on the way in and on the way out.[^tut-strategy][^sec-6-1]
- `Collections.unmodifiableList` is a read-only **view** that still shows changes to its backing list; `List.copyOf` and `List.of` create **unmodifiable lists** that do not change. Neither makes mutable elements immutable.[^collection-views][^list-unmodifiable][^list-copyof]
- A record is only **shallowly** immutable: a `List` component is still the caller's list unless the compact constructor copies it.[^record-class][^jls-8-10-4-2]
- `final` fields give immutable objects their thread-safety: a thread that sees a reference only after the constructor finished sees the correct values of the final fields, even through a data race, provided `this` did not escape the constructor.[^jls-17-5]

## Junior: what immutable means

### An object that never changes

An object is **immutable** if its state cannot change after it is constructed.[^tut-immutable] You have used one from your first program: the `String` documentation says that strings are constant, and their values cannot be changed after they are created.[^string-class] A method that seems to change a string, such as `toUpperCase`, returns a new string; the [strings lesson](../../01-basics/strings/) showed the bug of throwing that result away.

The same holds for other JDK types you use for money and time:

- `BigDecimal` is described as "immutable, arbitrary-precision signed decimal numbers".[^bigdecimal-class] Even `setScale` does not set anything: its documentation notes that because `BigDecimal` objects are immutable, the method returns an object with the new scale instead of modifying the original.[^bigdecimal-setscale]
- All classes of the `java.time` package, such as `LocalDate` and `Instant`, are immutable and thread-safe.[^time-package] `plusDays` returns a copy of the date with the days added.[^localdate-plusdays]

### final variable vs immutable object

`final` and "immutable" are different things. A `final` variable always holds the same value once it is assigned. If that value is a reference, the variable always refers to the same object, but the state of the object may still be changed by operations on it.[^jls-4-12-4] The [variables lesson](../../01-basics/variables-and-types/) and the [classes lesson](../classes-and-objects/) showed this for `final` variables and fields; this program puts both ideas side by side:

```java title="FinalIsNotImmutable.java"
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public class FinalIsNotImmutable {
    public static void main(String[] args) {
        final List<String> approvers = new ArrayList<>();
        approvers.add("ann");                  // the object changes; the reference does not
        System.out.println(approvers);
        // approvers = new ArrayList<>();      // compile-time error: approvers is final

        String currency = "eur";
        String upper = currency.toUpperCase(Locale.ROOT); // a new String; the old one is unchanged
        System.out.println(currency + " " + upper);

        BigDecimal balance = new BigDecimal("100.00");
        balance.add(new BigDecimal("5.00"));   // result thrown away
        System.out.println(balance);
        balance = balance.add(new BigDecimal("5.00"));
        System.out.println(balance);
    }
}
```

Output:

```text
[ann]
eur EUR
100.00
105.00
```

The `final` list changed, because `ArrayList` is mutable. The non-`final` variable `balance` was reassigned to a new `BigDecimal`, but no `BigDecimal` object ever changed. Immutability is a property of the **object**; `final` is a property of the **variable**.[^jls-4-12-4]

### Why it matters

Two references to one mutable object are a trap. Martin Fowler calls it an **aliasing bug**: you change a date in one place, and it has consequences beyond what you expected. His rule to avoid it is that value objects should be immutable; to change the value, create a new object.[^fowler-vo] `java.util.Date` is mutable (`setTime` changes the instant the object represents), and `LocalDate` is not:[^date-settime][^localdate-class]

```java title="Aliasing.java"
import java.time.LocalDate;
import java.util.Calendar;
import java.util.Date;
import java.util.GregorianCalendar;

public class Aliasing {
    public static void main(String[] args) {
        Date dueDate = new GregorianCalendar(2026, Calendar.NOVEMBER, 2).getTime();
        Date reminder = dueDate;                     // two references, one object
        reminder.setTime(reminder.getTime() - 86_400_000L);  // "one day earlier"
        System.out.println(dueDate.equals(reminder)); // the due date moved too

        LocalDate due = LocalDate.of(2026, 11, 2);
        LocalDate remind = due.minusDays(1);         // a new object
        System.out.println(due + " " + remind);
    }
}
```

Output:

```text
true
2026-11-02 2026-11-01
```

What immutability gives you:

- **Safe sharing.** Because strings are immutable, they can be shared.[^string-class] Any immutable object can be stored in a field, passed to a method or put in a cache without a copy.
- **Valid map keys.** A key that changes while it is in a `HashMap` gets lost, and the `Map` documentation warns about mutable keys.[^map-mutable-keys] The [equals lesson](../equals-hashcode-tostring/) showed the lost entry; an immutable key cannot change.
- **Thread safety.** Immutable objects cannot be corrupted by thread interference or observed in an inconsistent state.[^tut-immutable] The senior part explains the guarantee behind this.

## Middle: designing immutable classes

### The recipe

The Java Tutorials give a simple strategy for creating immutable objects; Oracle's Secure Coding Guidelines say the same for value types (Guideline 6-1, "Prefer immutability for value types"):[^tut-strategy][^sec-6-1]

| Rule | Why |
|------|-----|
| No setters: no methods that modify fields or objects referred to by fields[^tut-strategy] | the state is set once, in the constructor |
| All fields `private` and `final`[^tut-strategy][^sec-6-1] | nobody outside can reassign them, and `final` gives the thread-safety guarantee (senior part)[^jls-17-5] |
| No overriding: a `final` class, or a private constructor with static factory methods[^tut-strategy] | a subclass could add mutable state or override methods; the guidelines say immutable classes should not be subclassable[^sec-6-1] |
| No shared references to mutable objects: copy mutable constructor arguments, and return copies instead of the internal mutable objects[^tut-strategy] | otherwise the caller who passed the object, or anyone who gets it from a getter, can change your state |
| Do not let `this` escape the constructor[^jls-17-5] | another thread could see the object before its fields are set (senior part) |

The tutorial adds that not every class documented as immutable follows these rules; other strategies "require sophisticated analysis and are not for beginners".[^tut-strategy] `String` is one such class (senior part).

### The leak that `final` does not stop

This class follows the first three rules and is still mutable:

```java title="LeakyOrder.java"
import java.util.ArrayList;
import java.util.List;

public class LeakyOrder {
    static final class PaymentOrder {               // final class, final fields, no setters...
        private final String iban;
        private final List<String> approvers;

        PaymentOrder(String iban, List<String> approvers) {
            this.iban = iban;
            this.approvers = approvers;             // ...but stores the caller's list
        }
        String iban() { return iban; }
        List<String> approvers() { return approvers; }   // ...and hands out its own list
    }

    public static void main(String[] args) {
        List<String> names = new ArrayList<>(List.of("ann", "bob"));
        PaymentOrder order = new PaymentOrder("DE89370400440532013000", names);
        names.clear();                              // the caller still holds the list
        System.out.println(order.approvers());
        order.approvers().add("mallory");           // any reader can change it
        System.out.println(order.approvers());
    }
}
```

Output:

```text
[]
[mallory]
```

The field is `final`, but the list it refers to is shared with the caller and with every reader. The Secure Coding Guidelines name both holes: copy mutable output values unless the intention is to share state (Guideline 6-2), and create safe copies of mutable input values (Guideline 6-3).[^sec-6-2][^sec-6-3]

### An immutable class, step by step

```java title="PaymentOrder.java"
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

public final class PaymentOrder {
    private final String iban;
    private final BigDecimal amount;                  // BigDecimal is immutable
    private final List<String> approvers;             // an unmodifiable copy

    public PaymentOrder(String iban, BigDecimal amount, List<String> approvers) {
        this.iban = Objects.requireNonNull(iban);
        this.amount = Objects.requireNonNull(amount);
        this.approvers = List.copyOf(approvers);      // copy in, then validate the copy
        if (this.approvers.isEmpty()) throw new IllegalArgumentException("no approvers");
    }

    public List<String> approvers() { return approvers; }  // safe: cannot be modified
    public BigDecimal amount() { return amount; }

    public PaymentOrder withAmount(BigDecimal newAmount) {  // a "wither"
        return new PaymentOrder(iban, newAmount, approvers);
    }

    public static void main(String[] args) {
        List<String> names = new ArrayList<>(List.of("ann", "bob"));
        PaymentOrder order = new PaymentOrder("DE89370400440532013000", new BigDecimal("250.00"), names);
        names.clear();
        System.out.println(order.approvers());
        try {
            order.approvers().add("mallory");
        } catch (UnsupportedOperationException e) {
            System.out.println("approvers are read-only");
        }
        PaymentOrder bigger = order.withAmount(new BigDecimal("300.00"));
        System.out.println(order.amount() + " -> " + bigger.amount());
    }
}
```

Output:

```text
[ann, bob]
approvers are read-only
250.00 -> 300.00
```

1. **`final class`, `private final` fields, no setters**: the first three rules.[^tut-strategy]
2. **Copy in.** `List.copyOf` returns an unmodifiable list with the elements of the given collection; later changes to that collection are not reflected in it.[^list-copyof] `String` and `BigDecimal` fields need no copy, because those objects cannot change.[^string-class][^bigdecimal-class]
3. **Validate the copy, not the argument.** The guidelines require validation after any defensive copying.[^sec-5-1] A caller who keeps the original could change it between your check and your use, a time-of-check, time-of-use (TOCTOU) problem.[^sec-6-3]
4. **Copy out, or don't need to.** The getter returns the internal list as it is, because a list from `List.copyOf` throws `UnsupportedOperationException` on any change.[^list-unmodifiable] A field holding a mutable object, such as a `Date` or an array, must be copied on every return (senior part).[^sec-6-2]
5. **Withers instead of setters.** `withAmount` returns a new object and leaves the original unchanged. `java.time` uses the same convention: its documentation calls the `with` prefix "the immutable equivalent of a setter", and `plus` methods return a copy.[^time-package][^localdate-plusdays]

How deep the copy must be depends on the elements. Creating an `ArrayList` from a collection produces a shallow copy: the copy and the original share the same element objects. With immutable elements such as `String` this is enough; with mutable elements such as `Date` you need a deep copy, one new element per old element.[^sec-6-3]

### Unmodifiable view, unmodifiable copy, unmodifiable list

The [encapsulation lesson](../encapsulation-and-packages/) used `Collections.unmodifiableList` to stop callers from changing a list. That method returns a **view**: query operations "read through" to the list you passed, and attempts to modify the view throw `UnsupportedOperationException`.[^collections-unmodifiablelist] The `Collection` documentation explains the consequence: changes to the backing collection are still possible and visible through the view, so a view is not necessarily immutable.[^collection-views] The diagram shows what each list refers to:[^collections-unmodifiablelist][^list-copyof][^sec-6-3]

```mermaid
flowchart LR
  view["unmodifiable view"] -->|"reads through to"| src["source ArrayList"]
  copy["List.copyOf result"] -.->|"copied once from"| src
  src -->|"refers to"| el["element objects"]
  copy -->|"refers to"| el
```

```java title="ViewVsCopy.java"
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

public class ViewVsCopy {
    public static void main(String[] args) {
        List<String> source = new ArrayList<>(List.of("EUR", "USD"));
        List<String> view = Collections.unmodifiableList(source);
        List<String> copy = List.copyOf(source);
        source.add("GBP");                                   // change the backing list
        System.out.println("view: " + view + ", copy: " + copy);

        List<String> results = new ArrayList<>();
        for (List<String> list : List.of(view, copy, List.of("CHF"))) {
            try {
                list.add("JPY");
                results.add("added");
            } catch (UnsupportedOperationException e) {
                results.add("UOE");
            }
        }
        System.out.println(results);

        try {
            List.copyOf(Arrays.asList("EUR", null));
        } catch (NullPointerException e) {
            System.out.println("List.copyOf rejects null elements");
        }

        List<StringBuilder> notes = List.of(new StringBuilder("draft"));
        notes.get(0).append(" (edited)");                    // an element is still mutable
        System.out.println(notes);
    }
}
```

Output:

```text
view: [EUR, USD, GBP], copy: [EUR, USD]
[UOE, UOE, UOE]
List.copyOf rejects null elements
[draft (edited)]
```

| | `Collections.unmodifiableList(list)` | `List.copyOf(coll)` (Java 10+) | `List.of(...)` (Java 9+) |
|---|---|---|---|
| What it is | a view of `list`[^collections-unmodifiablelist] | an unmodifiable list with the elements of `coll`[^list-copyof] | an unmodifiable list with the given elements[^list-unmodifiable] |
| Later changes to the source | visible[^collection-views] | not reflected[^list-copyof] | no source |
| Mutator methods | throw `UnsupportedOperationException`[^collections-unmodifiablelist] | throw `UnsupportedOperationException`[^list-unmodifiable] | throw `UnsupportedOperationException`[^list-unmodifiable] |
| `null` elements | whatever the source holds | `NullPointerException`[^list-copyof] | `NullPointerException`[^list-unmodifiable] |
| Use it for | read-only access to state that the owner keeps changing[^collection-views] | fields of immutable classes, snapshots[^tut-strategy][^list-copyof] | constants and literals[^sec-6-12] |

Three points that interviews probe:

- The JDK documentation says **unmodifiable**, not "immutable", for all three. An unmodifiable collection is not necessarily immutable: if its elements are mutable, the whole collection is mutable, as the `StringBuilder` above shows. With all elements immutable it can be considered effectively immutable.[^collection-unmodifiable][^list-unmodifiable]
- A view can be considered effectively immutable if its backing collection is, or if the only reference to the backing collection is through the view.[^collection-views] That is why `Collections.unmodifiableList(new ArrayList<>(input))`, a view over a private copy that nobody else can reach, also works in an immutable class when the elements are immutable.
- Streams: `Stream.toList()` (Java 16+) returns an unmodifiable list, while `Collectors.toList()` gives no guarantees on the type or mutability of the list.[^stream-tolist][^collectors-tolist]

`Map.of`, `Map.copyOf`, `Set.of`, `Set.copyOf` and `Collections.unmodifiableMap` follow the same pattern; [Collections](../../03-core-apis/collections/) covers the collection types themselves.[^sec-6-12]

### Immutability and hashing

A mutable key that changes while it is in a `HashMap` makes the map's behaviour unspecified.[^map-mutable-keys] The [equals lesson](../equals-hashcode-tostring/) showed the entry getting lost. With an immutable key, the fields that `equals` and `hashCode` use never change, so the hash code stored with the entry stays correct.

Immutability also allows **caching** the hash code, as `String` does in JDK 17: the first `hashCode()` call remembers the result in a field.[^string-hash-source] A mutable class that does the same returns a stale hash code after a change:

```java title="StaleHash.java"
import java.util.HashSet;
import java.util.Objects;
import java.util.Set;

public class StaleHash {
    static final class AccountRef {                  // mutable, and it caches its hash code
        String number;
        private int hash;                            // 0 means "not computed yet"
        AccountRef(String number) { this.number = number; }

        @Override
        public boolean equals(Object o) {
            return o instanceof AccountRef other && number.equals(other.number);
        }
        @Override
        public int hashCode() {
            if (hash == 0) hash = Objects.hash(number);
            return hash;                             // stale once number changes
        }
    }

    public static void main(String[] args) {
        AccountRef a = new AccountRef("40817-001");
        Set<AccountRef> blocked = new HashSet<>(Set.of(new AccountRef("40817-002")));
        a.hashCode();                                // the cache is filled
        a.number = "40817-002";                      // now equal to the blocked account
        System.out.println(a.equals(new AccountRef("40817-002")));
        System.out.println(a.hashCode() == new AccountRef("40817-002").hashCode());
        System.out.println(blocked.contains(a));
    }
}
```

Output:

```text
true
false
false
```

The two objects are equal, but their hash codes differ, which breaks the `hashCode` contract: equal objects must have equal hash codes.[^object-hashcode] `HashSet` is backed by a `HashMap`, whose lookup compares the stored hash before it calls `equals`, so the blocked account is not found.[^hashset-api][^hashmap-getnode] A cached hash code is correct only if every field it is computed from can never change.

### Records: shallowly immutable carriers

A record declares its components in its header; [Records, enums and sealed types](../records-enums-sealed/) covers the syntax. For each component the record has a field that is `private` and `final`, and an accessor method that, unless you declare it yourself, returns the value of that field.[^jls-8-10-3] The `Record` documentation calls a record class "a shallowly immutable, transparent carrier for a fixed set of values".[^record-class] **Shallowly**: the fields cannot be reassigned, but the objects they refer to can still change.

A **compact canonical constructor** leaves out the parameter list; its body validates or normalizes the parameters, and after it completes the fields are assigned from the parameters.[^jls-8-10-4-2][^jep395] Assigning `List.copyOf(...)` to the parameter therefore stores a copy:

```java title="RecordCopies.java"
import java.util.ArrayList;
import java.util.List;

public class RecordCopies {
    record Batch(String id, List<String> paymentIds) {}            // shallowly immutable

    record SafeBatch(String id, List<String> paymentIds) {
        SafeBatch {                                                 // compact canonical constructor
            paymentIds = List.copyOf(paymentIds);                   // assigns the parameter
        }
    }

    public static void main(String[] args) {
        List<String> ids = new ArrayList<>(List.of("p1", "p2"));
        Batch batch = new Batch("b-1", ids);
        SafeBatch safe = new SafeBatch("b-1", ids);
        ids.add("p3");
        batch.paymentIds().remove("p1");
        System.out.println(batch);
        System.out.println(safe);
        System.out.println(safe.paymentIds() == safe.paymentIds());
    }
}
```

Output:

```text
Batch[id=b-1, paymentIds=[p2, p3]]
SafeBatch[id=b-1, paymentIds=[p1, p2]]
true
```

`Batch` changed twice: through the caller's list and through its own accessor. `SafeBatch` holds an unmodifiable copy, so its accessor can return the field itself without a copy per call. The body of a compact constructor may not assign the fields directly; inside it, the component name refers to the parameter.[^jls-8-10-4-2]

## Senior: thread safety, value objects and costs

### Why immutable objects are thread-safe: final field semantics

The guarantee is in the Java Language Specification, §17.5. `final` fields allow programmers to implement thread-safe immutable objects without synchronization, and such an object is seen as immutable by all threads, "even if a data race is used to pass references to the immutable object between threads".[^jls-17-5] The rules:

- An object is **completely initialized** when its constructor finishes. A thread that can only see a reference to the object after that is guaranteed to see the correctly initialized values of its `final` fields.[^jls-17-5]
- It also sees the objects and arrays referenced by those `final` fields "at least as up-to-date as the final fields are".[^jls-17-5] So the contents of a `List.copyOf` copy stored in a `final` field are visible too, as they were at the end of the constructor.[^jsr133-faq]
- The specification calls the moment the guarantee is fixed a **freeze**: it happens when the constructor that writes the field exits; if one constructor invokes another that sets the field, the freeze happens at the end of the invoked constructor.[^jls-17-5-1]
- Non-`final` fields get no such guarantee: in the JLS example, a reader is guaranteed to see `3` in the `final` field `x` and could see `0` in the non-`final` field `y`.[^jls-17-5]

The condition is the **usage model**: set the `final` fields in the constructor, and "do not write a reference to the object being constructed in a place where another thread can see it before the object's constructor is finished".[^jls-17-5] Manson and Goetz call this proper construction: do not assign `this` to a static field or register it as a listener in the constructor; do it after the constructor completes.[^jsr133-faq] The [classes lesson](../classes-and-objects/) showed a `final` field read as `null` after `this` escaped. If an "immutable" object is occasionally seen with `null` or zero in a field that its constructor always sets, look for an escaping `this`. [The Java Memory Model](../../08-concurrency/java-memory-model/) treats §17.5 in depth.

### Publishing still needs a happens-before edge

`final` fields guarantee what a thread sees **once it has the reference**. They do not make the reference itself visible. Manson and Goetz: after a thread constructs an immutable object, you still typically need synchronization to make sure other threads see it.[^jsr133-faq] The `java.util.concurrent` documentation lists the edges that do this: a write to a `volatile` field happens-before every subsequent read of it; placing an object into a concurrent collection happens-before its access or removal in another thread; submitting a task to an `Executor` happens-before its execution; and so on.[^concurrent-memory]

The two can be combined: readers read one `volatile` reference to an immutable snapshot, and the writer replaces the whole snapshot:

```java title="RateSnapshot.java"
import java.math.BigDecimal;

public class RateSnapshot {
    // Immutable: both rates are read together from one object, so they always match.
    record Quote(String pair, BigDecimal bid, BigDecimal ask) {
        Quote {
            if (bid.compareTo(ask) > 0) throw new IllegalArgumentException("bid > ask");
        }
    }

    static volatile Quote current = new Quote("EUR/USD", new BigDecimal("1.0840"), new BigDecimal("1.0842"));

    public static void main(String[] args) throws InterruptedException {
        Thread pricer = new Thread(() -> {
            for (int i = 1; i < 100_000; i++) {
                BigDecimal bid = new BigDecimal("1.0840").add(BigDecimal.valueOf(i % 50, 4));
                current = new Quote("EUR/USD", bid, bid.add(new BigDecimal("0.0002")));  // publish
            }
        });
        pricer.start();
        long inconsistent = 0;
        while (pricer.isAlive()) {
            Quote q = current;                       // one read: a consistent snapshot
            if (q.bid().compareTo(q.ask()) > 0) inconsistent++;
        }
        pricer.join();
        System.out.println("inconsistent quotes seen: " + inconsistent);
        System.out.println("last: " + current);
    }
}
```

Output on JDK 17:

```text
inconsistent quotes seen: 0
last: Quote[pair=EUR/USD, bid=1.0889, ask=1.0891]
```

The reader cannot see a bid from one update and an ask from another: it reads one reference, and that object's `final` fields were validated in its constructor and never change.[^jls-17-5] The `volatile` write makes each new quote visible to the reader.[^concurrent-memory] The Java Tutorials show the opposite case with a mutable, synchronized color class: if another thread changes the object between a reader's two getter calls, the two values do not match, unless the reader binds both calls together in a `synchronized` block; the tutorial notes that this inconsistency is only possible for mutable objects.[^tut-syncrgb] Designing whole services this way is the topic of [Designing thread-safe services](../../08-concurrency/thread-safe-design/).

### Lazy caching inside an immutable class

`String` is immutable but has non-`final` fields: `hash` caches the hash code, and `hashIsZero` records a hash code of 0. The JDK 17 source explains why that is safe without synchronization: the fields "are subject to a benign data race"; only one of the two is ever written for a given string, and the computation is idempotent and "derived from immutable state".[^string-hash-source] A thread that sees the default value computes the same hash again. This is the "sophisticated analysis" the tutorial warns about.[^tut-strategy] A lazily cached value in your own class can rely on the same reasoning only under the same conditions: it is computed from fields that never change, every thread that computes it gets the same result, and the cache field is an `int` or a reference. A non-`volatile` `long` or `double` does not qualify: JLS §17.7 treats one write to it as two separate writes, one per 32-bit half, so another thread can see half of one value and half of another.[^jls-17-7]

### Mutability leaks: arrays, Date and subclassable types

The most common leak is a getter that returns a mutable internal object. The Secure Coding Guidelines use `java.util.Date` as the example in Guideline 6-2 (copy mutable outputs) and 6-3 (copy mutable inputs, "java.util.Date is mutable").[^sec-6-2][^sec-6-3] Arrays are always mutable, and `final` on the field only fixes the reference.[^jls-4-12-4] `clone()` of an array creates one new array: a clone of a multidimensional array shares its subarrays.[^jls-10-7] The [arrays lesson](../../01-basics/arrays/) showed defensive copies of arrays.

```java title="LeakyEntry.java"
import java.time.Instant;
import java.util.Arrays;
import java.util.Date;

public class LeakyEntry {
    static final class Entry {                       // looks immutable: final class, final fields
        private final Date bookedAt;
        private final byte[] signature;
        Entry(Date bookedAt, byte[] signature) { this.bookedAt = bookedAt; this.signature = signature; }
        Date bookedAt() { return bookedAt; }
        byte[] signature() { return signature; }
    }

    record SafeEntry(Instant bookedAt, byte[] signature) {
        SafeEntry { signature = signature.clone(); }          // copy in
        @Override public byte[] signature() { return signature.clone(); }  // copy out
    }

    public static void main(String[] args) {
        Entry e = new Entry(new Date(0), new byte[] {1, 2, 3});
        e.bookedAt().setTime(86_400_000L);           // moved by one day through a getter
        e.signature()[0] = 9;
        System.out.println(e.bookedAt().getTime() + " " + Arrays.toString(e.signature()));

        SafeEntry s = new SafeEntry(Instant.EPOCH, new byte[] {1, 2, 3});
        s.signature()[0] = 9;                        // changes only a copy
        System.out.println(s.bookedAt() + " " + Arrays.toString(s.signature()));
    }
}
```

Output:

```text
86400000 [9, 2, 3]
1970-01-01T00:00:00Z [1, 2, 3]
```

- **Replace mutable types with immutable ones** where possible: `Instant` instead of `Date`.[^instant-class] [Date and time](../../03-core-apis/date-and-time/) covers `java.time`.
- **An array component in a record** needs a copy in the compact constructor and an explicit accessor that returns a copy; an explicit accessor must be `public`, with the component's type.[^jls-8-10-3] The record's `equals` compares an array component with the array's `equals`, which arrays inherit from `Object`, so it compares identity, not contents.[^jls-8-10-3][^jls-10-7]
- **Don't copy untrusted input with `clone()` if the type can be subclassed.** `Date.clone()` can be overridden, so the guidelines copy untrusted dates with `new Date(date.getTime())`.[^sec-6-3] The same guideline notes that some types are subclassable even though they appear immutable; `BigDecimal`, for example, is declared `public class`, not `final`.[^sec-6-3][^bigdecimal-class] Code that must not trust its callers cannot assume a `BigDecimal` argument behaves like one.

Two mechanisms bypass the constructor entirely:

- **Deserialization** creates an instance without invoking any constructor of the class, so the copies and checks in it do not run; Guideline 8-3 asks you to make deserialization behave like construction.[^sec-8-3] Records are the exception: their canonical constructor is invoked during deserialization.[^record-class]
- **Deep reflection** can change `final` fields: `Field.set` has write access to a non-static `final` field after `setAccessible(true)` succeeds, unless the declaring class is a record or a hidden class.[^field-set] JLS §17.5.3 says the only pattern with reasonable semantics is to update the fields right after construction, before the object is visible to other threads.[^jls-17-5-3]

```java title="FinalByReflection.java"
import java.lang.reflect.Field;

public class FinalByReflection {
    static final class Limit {
        private final long cents;
        Limit(long cents) { this.cents = cents; }
        long cents() { return cents; }
    }

    record LimitRecord(long cents) {}

    public static void main(String[] args) throws Exception {
        Limit limit = new Limit(500_00);
        Field f = Limit.class.getDeclaredField("cents");
        f.setAccessible(true);
        f.setLong(limit, 1_000_000_00);                // deep reflection rewrites a final field
        System.out.println(limit.cents());

        LimitRecord rec = new LimitRecord(500_00);
        Field rf = LimitRecord.class.getDeclaredField("cents");
        rf.setAccessible(true);
        try {
            rf.setLong(rec, 1_000_000_00);
        } catch (IllegalAccessException e) {
            System.out.println("record field: IllegalAccessException");
        }
    }
}
```

Output on JDK 17:

```text
100000000
record field: IllegalAccessException
```

This is changing: JEP 500, delivered in JDK 26, issues a warning at run time by default when deep reflection mutates a `final` field, and a future release will throw exceptions instead unless final field mutation is enabled on the command line.[^jep500] Serialization libraries keep a supported path.[^jep500]

### Value objects in fintech: Money and the ledger

Fowler names monies as a good example of value objects, objects whose equality is based on their values rather than identity, and recommends that they be immutable.[^fowler-vo] A `Money` type built from the parts of this lesson:

```java title="Money.java"
import java.math.BigDecimal;
import java.util.Currency;
import java.util.Objects;

public final class Money {
    private final BigDecimal amount;
    private final Currency currency;

    private Money(BigDecimal amount, Currency currency) {
        this.amount = amount;
        this.currency = currency;
    }

    public static Money of(String amount, String currencyCode) {
        Currency currency = Currency.getInstance(currencyCode);
        // setScale(n) without a rounding mode throws if digits would be lost
        BigDecimal scaled = new BigDecimal(amount).setScale(currency.getDefaultFractionDigits());
        return new Money(scaled, currency);
    }

    public Money plus(Money other) {
        if (!currency.equals(other.currency)) throw new IllegalArgumentException("currency mismatch");
        return new Money(amount.add(other.amount), currency);   // a new object
    }

    public Money negate() { return new Money(amount.negate(), currency); }

    @Override public boolean equals(Object o) {
        return o instanceof Money m && amount.equals(m.amount) && currency.equals(m.currency);
    }
    @Override public int hashCode() { return Objects.hash(amount, currency); }
    @Override public String toString() { return amount + " " + currency; }

    public static void main(String[] args) {
        Money fee = Money.of("2.5", "EUR");
        Money total = Money.of("100", "EUR").plus(fee);
        System.out.println(fee + " | " + total + " | " + Money.of("1500", "JPY"));
        System.out.println(Money.of("2.50", "EUR").equals(fee));
        try {
            Money.of("0.001", "EUR");
        } catch (ArithmeticException e) {
            System.out.println("rejected: " + e.getMessage());
        }
    }
}
```

Output:

```text
2.50 EUR | 102.50 EUR | 1500 JPY
true
rejected: Rounding necessary
```

- **A private constructor and a static factory** (`of`), the tutorial's alternative to a `final` class; here the class is both.[^tut-strategy] The factory is the one place that validates and normalizes.
- **Normalized scale.** `getDefaultFractionDigits` returns the currency's number of fraction digits, the same as ISO 4217's minor unit (2 for EUR, 0 for JPY in the output).[^currency-class] `setScale(int)` throws `ArithmeticException` if the value cannot be represented at that scale without rounding.[^bigdecimal-setscale-int] Because every `Money` has its currency's scale, `BigDecimal.equals`, which also compares the scale, works; the [equals lesson](../equals-hashcode-tostring/) showed `2.0` and `2.00` being unequal.[^bigdecimal-equals]
- **Immutable parts.** `BigDecimal` is immutable.[^bigdecimal-class] `Currency` has no public constructor: there is never more than one `Currency` instance for a given currency, obtained with `getInstance`.[^currency-class] Rounding rules and money arithmetic are in [Numbers and money: BigDecimal and rounding](../../03-core-apis/bigdecimal-and-money/).

A **ledger entry** is a record of a booked change, and a booked change should not be edited. Fowler's accounting patterns discuss exactly this: entries may be immutable at all times, or mutable only until they are booked. When entries are immutable, a mistake is corrected with a **reversal adjustment**: an opposite entry cancels the wrong one, and a new correct entry is added.[^fowler-entry][^fowler-reversal]

```java title="Ledger.java"
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Currency;
import java.util.List;
import java.util.Objects;

public class Ledger {
    record Entry(String id, String account, BigDecimal amount, Currency currency,
                 Instant bookedAt, String reverses) {          // reverses: null or an entry id
        Entry {
            Objects.requireNonNull(id);
            amount = amount.setScale(currency.getDefaultFractionDigits());
        }
        Entry reversal(String newId, Instant at) {             // a correction is a new entry
            return new Entry(newId, account, amount.negate(), currency, at, id);
        }
    }

    public static void main(String[] args) {
        Currency eur = Currency.getInstance("EUR");
        List<Entry> journal = new ArrayList<>();               // append-only
        Entry wrong = new Entry("e1", "acc-7", new BigDecimal("120"), eur,
                Instant.parse("2026-10-01T09:00:00Z"), null);
        journal.add(wrong);
        journal.add(wrong.reversal("e2", Instant.parse("2026-10-02T10:00:00Z")));
        journal.add(new Entry("e3", "acc-7", new BigDecimal("102"), eur,
                Instant.parse("2026-10-02T10:00:00Z"), null));
        BigDecimal balance = BigDecimal.ZERO;
        for (Entry e : journal) {
            balance = balance.add(e.amount());
            System.out.println(e.id() + " " + e.amount() + " reverses=" + e.reverses());
        }
        System.out.println("balance " + balance + " " + eur);
    }
}
```

Output:

```text
e1 120.00 reverses=null
e2 -120.00 reverses=e1
e3 102.00 reverses=null
balance 102.00 EUR
```

The wrong entry stays in the journal, so the history of what was booked and when is kept. Fowler names the cost: a correction leaves three entries where there was one, and anyone who wants to see the entries usually needs a query that filters out the reversal pairs.[^fowler-reversal]

### Builders for objects with many fields

For a class with many fields, several of them optional, Guideline 6-1 notes that construction of immutable objects can be made easier by providing builders.[^sec-6-1] The JDK does this itself: an `HttpRequest` is built through an `HttpRequest.Builder`, and its `build` method returns the request once all required parameters are set.[^httprequest] The builder is mutable and lives only while the object is assembled; the `TransferRequest` it builds is immutable:

```java title="TransferRequest.java"
import java.math.BigDecimal;
import java.util.Objects;

public final class TransferRequest {
    private final String fromIban, toIban, reference;
    private final BigDecimal amount;
    private final boolean instant;

    private TransferRequest(Builder b) {                 // only the builder can call it
        this.fromIban = Objects.requireNonNull(b.fromIban, "fromIban");
        this.toIban = Objects.requireNonNull(b.toIban, "toIban");
        this.amount = Objects.requireNonNull(b.amount, "amount");
        this.reference = b.reference;                     // optional
        this.instant = b.instant;                         // optional, default false
        if (amount.signum() <= 0) throw new IllegalArgumentException("amount must be positive");
    }

    public static Builder builder() { return new Builder(); }

    public static final class Builder {                  // mutable, used by one thread, then thrown away
        private String fromIban, toIban, reference;
        private BigDecimal amount;
        private boolean instant;
        public Builder from(String iban) { this.fromIban = iban; return this; }
        public Builder to(String iban) { this.toIban = iban; return this; }
        public Builder amount(String value) { this.amount = new BigDecimal(value); return this; }
        public Builder reference(String text) { this.reference = text; return this; }
        public Builder instant(boolean value) { this.instant = value; return this; }
        public TransferRequest build() { return new TransferRequest(this); }
    }

    @Override public String toString() {
        return "Transfer[" + amount + " " + fromIban + " -> " + toIban + ", instant=" + instant
                + ", ref=" + reference + "]";
    }

    public static void main(String[] args) {
        TransferRequest t = TransferRequest.builder()
                .from("DE89370400440532013000").to("FR1420041010050500013M02606")
                .amount("75.00").instant(true).build();
        System.out.println(t);
        try {
            TransferRequest.builder().from("DE89370400440532013000").amount("5").build();
        } catch (NullPointerException e) {
            System.out.println("not built: " + e.getMessage());
        }
    }
}
```

Output:

```text
Transfer[75.00 DE89370400440532013000 -> FR1420041010050500013M02606, instant=true, ref=null]
not built: toIban
```

The constructor reads the builder's fields once and checks them, so a builder changed later cannot affect the built object. `Objects.requireNonNull(obj, message)` throws a `NullPointerException` with that message.[^objects-requirenonnull]

### What immutability costs, and when to pay it

Every "change" allocates a new object, and every defensive copy allocates and copies. The Java Tutorials acknowledge the worry and argue that the impact of object creation is often overestimated and can be offset by decreased garbage collection overhead and by no longer needing code that protects mutable objects from corruption.[^tut-immutable] (The tutorials were written for JDK 8.) Some costs are smaller than they look:

```java title="CopyCost.java"
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class CopyCost {
    public static void main(String[] args) {
        List<String> unmodifiable = List.of("p1", "p2", "p3");
        List<String> mutable = new ArrayList<>(unmodifiable);
        List<String> view = Collections.unmodifiableList(mutable);
        System.out.println(List.copyOf(unmodifiable) == unmodifiable);  // no copy made
        System.out.println(List.copyOf(mutable) == mutable);
        System.out.println(List.copyOf(view) == view);                  // a view is copied
    }
}
```

Output on JDK 17:

```text
true
false
false
```

The `List.copyOf` documentation says that for an unmodifiable `List` it "will generally not create a copy"; in JDK 17 it returns the list itself when it is one of the lists created by `List.of` or `List.copyOf`.[^list-copyof][^immutablecollections-source] So `withAmount` in `PaymentOrder` does not copy the approvers again. In JDK 17 a view is always copied, because it is not one of those lists, and its backing list can change.[^immutablecollections-source][^collection-views]

How to decide:

| Situation | Cost of immutability | Typical choice |
|-----------|----------------------|----------------|
| Small values: money, ids, dates, quotes, requests | one small object per change | immutable value objects[^fowler-vo][^sec-6-1] |
| State read by many threads and replaced rarely (configuration, rate tables) | a new snapshot per update | an immutable snapshot behind a `volatile` reference (`RateSnapshot` above)[^jls-17-5][^concurrent-memory] |
| Building a value in many steps | one copy per step if each step makes a new object | a mutable builder (`StringBuilder` for strings[^stringbuilder], a `Builder` for objects), then one immutable result |
| A large collection updated thousands of times per second | `List.copyOf` copies every element on each update[^immutablecollections-source] | a mutable structure confined to one thread or guarded by a lock, publishing immutable snapshots only when readers need them ([thread-safe design](../../08-concurrency/thread-safe-design/)) |

### Value-based classes: don't rely on identity

Many immutable JDK types are **value-based**: `Integer`, `LocalDate`, the lists from `List.of` and `List.copyOf`, and others.[^valuebased][^list-unmodifiable] A value-based class is `final`, declares only `final` instance fields, declares no accessible constructors (or has deprecated them), and its factories may return the same instance for equal values. Programs should not use identity on equal instances: no `==`, no `synchronized`, no identity hash codes.[^valuebased] Synchronizing on one is strongly discouraged, because you cannot guarantee exclusive ownership of its monitor.[^valuebased] Since JDK 16, `javac` warns about `synchronized` on a value-based class by default (lint category `synchronization`), and HotSpot can log or fail such synchronization with `-XX:DiagnoseSyncOnValueBasedClasses`.[^jep390]

## Common mistakes and misconceptions

- **"`final` makes the object immutable."** It makes the variable always refer to the same object; the object's state can still change.[^jls-4-12-4]
- **"A class with only `final` fields is immutable."** Not if a field refers to a mutable object that the caller kept or a getter hands out (`LeakyOrder`).[^tut-strategy][^sec-6-2]
- **"`Collections.unmodifiableList` gives me an immutable copy."** It gives a view; changes to the backing list show through it.[^collections-unmodifiablelist][^collection-views]
- **"`List.of` and `List.copyOf` make the elements immutable."** They make the list unmodifiable; mutable elements can still change.[^list-unmodifiable][^collection-unmodifiable]
- **"Records are immutable."** They are shallowly immutable: copy mutable components in the compact constructor.[^record-class][^jls-8-10-4-2]
- **"Validate the argument, then copy it."** Copy first, then validate the copy; otherwise the caller can change the value between the check and the use.[^sec-5-1][^sec-6-3]
- **"Immutable objects need no synchronization at all."** The object needs none, but another thread must still get the reference through a happens-before edge, such as a `volatile` field or a concurrent collection, to be sure to see it.[^jsr133-faq][^concurrent-memory]
- **"`final` fields can never be seen with their default values."** They can, if `this` escapes the constructor.[^jls-17-5][^jsr133-faq]
- **"Immutability is always too slow."** Copies of unmodifiable lists are often skipped, and the cost is usually one small object per change; measure before replacing a value object with a mutable one.[^list-copyof][^tut-immutable]

## In interviews

### Junior

- What is an immutable object? Give examples from the JDK.
- What is the difference between a `final` variable and an immutable object?
- Why does `balance.add(fee);` leave `balance` unchanged?
- Why is `String` immutable, and what does that give you?

### Middle

- How do you make a class immutable? Walk through each rule and why it is needed.
- What is a defensive copy? When do you copy on the way in, and when on the way out?
- What is the difference between `Collections.unmodifiableList`, `List.copyOf` and `List.of`?
- Is a record immutable? How do you make a record with a `List` component immutable?
- Why can an immutable class cache its hash code, and a mutable one not?

### Senior

- Why are immutable objects thread-safe? What exactly does JLS §17.5 guarantee, and under which condition?
- An immutable `Quote` is sometimes seen with a `null` currency in production. What do you look for?
- Do you still need `volatile` or a lock to share an immutable object between threads?
- Design a `Money` type. Why `BigDecimal` and `Currency`, and how do you keep `equals` correct?
- A ledger entry was booked with the wrong amount. Do you update it? What does an immutable design do instead?
- When is immutability too expensive, and what do you use instead?

## Check yourself

### Junior

- [ ] I can explain what an immutable object is and why `final` on a variable does not make the object immutable
- [ ] I can use `String`, `BigDecimal` and `LocalDate` without losing the result of an operation

### Middle

- [ ] I can write an immutable class with defensive copies in and out, and validate after copying
- [ ] I can choose between an unmodifiable view, `List.copyOf` and `List.of`, and say what each one does when the source or an element changes
- [ ] I can make a record with a mutable component immutable with a compact constructor

### Senior

- [ ] I can explain the final field guarantee of JLS §17.5, its condition, and what publication still requires
- [ ] I can design `Money` and a ledger entry as value objects and find mutability leaks through getters, arrays and `Date`
- [ ] I can judge when copying and allocation cost too much and pick an alternative

## Further reading

- [The Java Tutorials: A Strategy for Defining Immutable Objects](https://docs.oracle.com/javase/tutorial/essential/concurrency/imstrat.html): the recipe, with a worked example
- [Secure Coding Guidelines for Java SE, section 6: Mutability](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6): defensive copies, unmodifiable collections, subclassable types
- [JLS §17.5 final Field Semantics](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.5): the thread-safety guarantee of immutable objects
- [JSR 133 (Java Memory Model) FAQ](https://www.cs.umd.edu/~pugh/java/memoryModel/jsr-133-faq.html#finalRight): how final fields work, by Jeremy Manson and Brian Goetz
- [`Collection` (Java SE 21 API): Unmodifiable Collections and Unmodifiable View Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#unmodifiable): the exact terms
- [Martin Fowler: ValueObject](https://martinfowler.com/bliki/ValueObject.html): value objects and aliasing bugs

[^tut-immutable]: [The Java Tutorials: Immutable Objects (Concurrency lesson; written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/concurrency/immutable.html)
[^tut-syncrgb]: [The Java Tutorials: A Synchronized Class Example (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/concurrency/syncrgb.html)
[^tut-strategy]: [The Java Tutorials: A Strategy for Defining Immutable Objects (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/concurrency/imstrat.html)
[^sec-5-1]: [Secure Coding Guidelines for Java SE, Guideline 5-1 / INPUT-1: Validate inputs ("input validation must occur after any defensive copying")](https://www.oracle.com/java/technologies/javase/seccodeguide.html#5)
[^sec-6-1]: [Secure Coding Guidelines for Java SE, Guideline 6-1 / MUTABLE-1: Prefer immutability for value types](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6)
[^sec-6-2]: [Secure Coding Guidelines for Java SE, Guideline 6-2 / MUTABLE-2: Create copies of mutable output values](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6)
[^sec-6-3]: [Secure Coding Guidelines for Java SE, Guideline 6-3 / MUTABLE-3: Create safe copies of mutable and subclassable input values](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6)
[^sec-6-12]: [Secure Coding Guidelines for Java SE, Guideline 6-12 / MUTABLE-12: Do not expose modifiable collections](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6)
[^sec-8-3]: [Secure Coding Guidelines for Java SE, Guideline 8-3 / SERIAL-3: View deserialization the same as object construction](https://www.oracle.com/java/technologies/javase/seccodeguide.html#8)
[^jls-4-12-4]: [Java Language Specification, Java SE 21, §4.12.4 `final` Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4)
[^jls-8-10-3]: [Java Language Specification, Java SE 21, §8.10.3 Record Members (component fields, accessor methods, `equals`)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.3)
[^jls-8-10-4-2]: [Java Language Specification, Java SE 21, §8.10.4.2 Compact Canonical Constructors](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.4.2)
[^jls-10-7]: [Java Language Specification, Java SE 21, §10.7 Array Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.7)
[^jls-17-5]: [Java Language Specification, Java SE 21, §17.5 `final` Field Semantics](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.5)
[^jls-17-5-1]: [Java Language Specification, Java SE 21, §17.5.1 Semantics of `final` Fields (freeze)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.5.1)
[^jls-17-7]: [Java Language Specification, Java SE 21, §17.7 Non-Atomic Treatment of `double` and `long`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.7)
[^jls-17-5-3]: [Java Language Specification, Java SE 21, §17.5.3 Subsequent Modification of `final` Fields](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.5.3)
[^string-class]: [String (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html)
[^stringbuilder]: [StringBuilder (Java SE 21 API): "A mutable sequence of characters"](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StringBuilder.html)
[^record-class]: [Record (Java SE 21 API): class description (shallowly immutable; serializable records)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html)
[^valuebased]: [Value-based Classes (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/doc-files/ValueBased.html)
[^field-set]: [Field.set(Object, Object) (Java SE 21 API): write access to `final` fields](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Field.html#set(java.lang.Object,java.lang.Object))
[^hashset-api]: [HashSet (Java SE 21 API): class description, "backed by a hash table (actually a HashMap instance)"](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html)
[^object-hashcode]: [Object.hashCode() (Java SE 21 API): the general contract](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#hashCode())
[^collection-unmodifiable]: [Collection (Java SE 21 API): Unmodifiable Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#unmodifiable)
[^collection-views]: [Collection (Java SE 21 API): Unmodifiable View Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#unmodview)
[^collections-unmodifiablelist]: [Collections.unmodifiableList(List) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#unmodifiableList(java.util.List))
[^list-unmodifiable]: [List (Java SE 21 API): Unmodifiable Lists](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#unmodifiable)
[^list-copyof]: [List.copyOf(Collection) (Java SE 21 API), since 10](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#copyOf(java.util.Collection))
[^map-mutable-keys]: [Map (Java SE 21 API): class description (mutable objects as keys)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html)
[^stream-tolist]: [Stream.toList() (Java SE 21 API), since 16](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#toList())
[^collectors-tolist]: [Collectors.toList() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#toList())
[^bigdecimal-class]: [BigDecimal (Java SE 21 API): class description and declaration](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html)
[^bigdecimal-setscale]: [BigDecimal.setScale(int, RoundingMode) (Java SE 21 API): API Note](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#setScale(int,java.math.RoundingMode))
[^bigdecimal-setscale-int]: [BigDecimal.setScale(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#setScale(int))
[^bigdecimal-equals]: [BigDecimal.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#equals(java.lang.Object))
[^currency-class]: [Currency (Java SE 21 API): class description, getInstance(String), getDefaultFractionDigits(), toString()](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Currency.html)
[^date-settime]: [Date.setTime(long) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Date.html#setTime(long))
[^time-package]: [java.time package summary (Java SE 21 API): immutability and method prefixes](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/package-summary.html)
[^localdate-class]: [LocalDate (Java SE 21 API): class description (immutable and thread-safe; value-based)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/LocalDate.html)
[^localdate-plusdays]: [LocalDate.plusDays(long) and minusDays(long) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/LocalDate.html#plusDays(long))
[^instant-class]: [Instant (Java SE 21 API): class description (immutable and thread-safe)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/Instant.html)
[^objects-requirenonnull]: [Objects.requireNonNull(T, String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#requireNonNull(T,java.lang.String))
[^concurrent-memory]: [java.util.concurrent (Java SE 21 API): Memory Consistency Properties](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html#MemoryVisibility)
[^httprequest]: [HttpRequest (Java SE 21 API, module java.net.http): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.net.http/java/net/http/HttpRequest.html)
[^jep390]: [JEP 390: Warnings for Value-Based Classes (JDK 16), Description](https://openjdk.org/jeps/390)
[^jep395]: [JEP 395: Records (JDK 16), Description: compact canonical constructors](https://openjdk.org/jeps/395)
[^jep500]: [JEP 500: Prepare to Make Final Mean Final (JDK 26), Summary and Description](https://openjdk.org/jeps/500)
[^string-hash-source]: [OpenJDK jdk17u, `java/lang/String.java`: fields `hash` and `hashIsZero`, `hashCode()`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/String.java)
[^hashmap-getnode]: [OpenJDK jdk17u, `java/util/HashMap.java`: `getNode`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^immutablecollections-source]: [OpenJDK jdk17u, `java/util/ImmutableCollections.java`: `listCopy`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ImmutableCollections.java)
[^jsr133-faq]: [Jeremy Manson and Brian Goetz, JSR 133 (Java Memory Model) FAQ (2004): "How do final fields work under the new JMM?"](https://www.cs.umd.edu/~pugh/java/memoryModel/jsr-133-faq.html#finalRight)
[^fowler-vo]: [Martin Fowler, ValueObject (bliki)](https://martinfowler.com/bliki/ValueObject.html)
[^fowler-entry]: [Martin Fowler, Accounting Entry (Patterns for Accounting)](https://martinfowler.com/eaaDev/AccountingEntry.html)
[^fowler-reversal]: [Martin Fowler, Reversal Adjustment (Patterns for Accounting)](https://martinfowler.com/eaaDev/ReversalAdjustment.html)
