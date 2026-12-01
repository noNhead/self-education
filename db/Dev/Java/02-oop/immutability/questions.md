---
topic: java.oop.immutability
lang: en
schema: 1
verification:
  status: verified
  checked_at: 2026-10-28
  checked_by: [verify-content]
---

# Questions: Immutable objects

> Answer each question before you open **Answer**. The questions go from junior to senior level, like the lesson.

## `final-list-output` A final list and a string

What does this program print?

```java
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public class Main {
    public static void main(String[] args) {
        final List<String> tags = new ArrayList<>(List.of("fx"));
        String code = "usd";
        tags.add("card");
        code.toUpperCase(Locale.ROOT);
        String upper = code.toUpperCase(Locale.ROOT);
        System.out.println(tags);
        System.out.println(code + " " + upper);
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
[fx, card]
usd USD
```

`final` only means that `tags` always refers to the same list; the state of that list can still be changed by operations on it, so `add` works.[^jls-4-12-4] A `String` cannot be changed after it is created, so `toUpperCase` returns a new string: the first call's result is thrown away, and `code` still refers to `"usd"`.[^string-class]

```yaml
type: output
answer: |
  [fx, card]
  usd USD
points: 2
level: junior
bloom: apply
difficulty: 1
themes: [immutable-classes, string-immutability]
```

</details>

## `discarded-result-output` BigDecimal and LocalDate results

What does this program print?

```java
import java.math.BigDecimal;
import java.time.LocalDate;

public class Main {
    public static void main(String[] args) {
        BigDecimal price = new BigDecimal("10.00");
        price.add(new BigDecimal("2.50"));
        System.out.println(price);
        LocalDate due = LocalDate.of(2026, 1, 31);
        due.plusDays(1);
        LocalDate next = due.plusDays(1);
        System.out.println(due + " " + next);
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
10.00
2026-01-31 2026-02-01
```

`BigDecimal` is immutable, so `add` returns a new object and the result of the first call is lost.[^bigdecimal-class] `LocalDate` is immutable too: `plusDays` returns a copy with the days added, and the date `due` refers to does not change.[^localdate-class][^localdate-plusdays] Only `next` holds the result.

```yaml
type: output
answer: |
  10.00
  2026-01-31 2026-02-01
points: 2
level: junior
bloom: apply
difficulty: 1
themes: [immutable-classes]
```

</details>

## `which-are-immutable` Immutable classes in the JDK

Which of these JDK classes are immutable? Select all that apply.

- (a) `String`
- (b) `StringBuilder`
- (c) `BigDecimal`
- (d) `java.util.Date`
- (e) `java.time.LocalDate`
- (f) `ArrayList`

<details>
<summary>Answer</summary>

- (a) ✅ Strings are constant: their values cannot be changed after they are created.[^string-class]
- (b) ❌ `StringBuilder` is documented as "a mutable sequence of characters"; it exists for text you build step by step.[^stringbuilder]
- (c) ✅ `BigDecimal` is documented as "immutable, arbitrary-precision signed decimal numbers"; even `setScale` returns a new object. (The class is not `final`, so code that cannot trust its callers has to keep subclasses in mind.)[^bigdecimal-class][^bigdecimal-setscale][^sec-6-3]
- (d) ❌ `Date.setTime` changes the instant a `Date` object represents, so a `Date` can change after it is created.[^date-settime]
- (e) ✅ `LocalDate` is immutable and thread-safe, like all classes of the `java.time` package.[^localdate-class][^time-package]
- (f) ❌ `ArrayList` is a resizable-array implementation of `List` that implements all optional list operations, such as `add` and `remove`.[^arraylist]

```yaml
type: multi
answer: [a, c, e]
scoring: partial
points: 2
level: junior
bloom: remember
difficulty: 1
themes: [immutable-classes]
```

</details>

## `explain-immutability` What is an immutable object?

An interviewer asks: "What is an immutable object, and why would you make a class immutable?" Answer as you would in the interview.

<details>
<summary>Answer</summary>

**Model answer:** An immutable object is one whose state cannot change after it is constructed.[^tut-immutable] `String`, `BigDecimal` and `LocalDate` are examples: methods that seem to change them return new objects.[^string-class][^bigdecimal-class][^localdate-plusdays] This is not the same as a `final` variable, which always refers to the same object while that object may still change.[^jls-4-12-4] Immutable objects can be shared freely: nobody can change them behind your back, so there are no aliasing bugs,[^fowler-vo] they stay valid as map keys,[^map-mutable-keys] and they cannot be corrupted by thread interference or seen in an inconsistent state, so they are safe to share between threads.[^tut-immutable]

- [i1] State cannot change after construction; "changing" methods return new objects
- [i2] A `final` variable is not the same: it fixes the reference, not the object
- [i3] Safe to share and alias, and safe as map keys
- [i4] Safe to share between threads without synchronization of the object itself

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1}
level: junior
bloom: understand
difficulty: 2
pool: interview
themes: [immutable-classes, string-immutability]
```

</details>

## `view-copy-output` A view, two copies and a mutable element

What does this program print?

```java
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<String> source = new ArrayList<>(List.of("a"));
        List<String> view = Collections.unmodifiableList(source);
        List<String> copy = List.copyOf(source);
        List<String> copyOfView = List.copyOf(view);
        source.add("b");
        System.out.println(view.size() + " " + copy.size() + " " + copyOfView.size());

        List<StringBuilder> notes = List.of(new StringBuilder("x"));
        notes.get(0).append("y");
        System.out.println(notes);
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
2 1 1
[xy]
```

`Collections.unmodifiableList` returns a view whose query operations read through to `source`, so it sees the added element.[^collections-unmodifiablelist] `List.copyOf` returns an unmodifiable list that does not reflect later changes to the collection it was copied from; that holds for a copy of the view as well, taken when the view had one element.[^list-copyof] An unmodifiable list can still have mutable elements, so the `StringBuilder` inside `List.of` changes.[^list-unmodifiable][^collection-unmodifiable]

```yaml
type: output
answer: |
  2 1 1
  [xy]
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [unmodifiable-collections, defensive-copying]
```

</details>

## `fix-leaky-constructor` Which change makes the class immutable?

<!-- snippet -->
```java
public final class CardLimits {
    private final List<Long> dailyLimits;

    public CardLimits(List<Long> dailyLimits) {
        this.dailyLimits = dailyLimits;
    }

    public List<Long> dailyLimits() {
        return Collections.unmodifiableList(dailyLimits);
    }
}
```

A test shows that a caller who changes the `ArrayList` it passed to the constructor also changes the limits of the `CardLimits` object. Which single change makes `CardLimits` immutable?

- (a) In the getter, return `new ArrayList<>(dailyLimits)` instead of the view
- (b) In the constructor, assign `List.copyOf(dailyLimits)` to the field
- (c) In the constructor, assign `Collections.unmodifiableList(dailyLimits)` to the field
- (d) Declare the parameter of the constructor `final`

<details>
<summary>Answer</summary>

- (a) ❌ Copying on the way out does not help: the field is still the caller's list, which the caller keeps changing. The tutorial's rule is to never store references to external mutable objects passed to the constructor.[^tut-strategy]
- (b) ✅ `List.copyOf` stores an unmodifiable copy that does not reflect later changes to the caller's list. `Long` elements are immutable, so the copy is enough, and the existing getter now wraps a list that nobody can change. One behaviour changes: a list with a `null` element is now rejected with `NullPointerException`.[^list-copyof][^collection-views]
- (c) ❌ A view reads through to its backing list, so the caller's changes are still visible through it.[^collections-unmodifiablelist][^collection-views]
- (d) ❌ A `final` parameter cannot be reassigned inside the constructor, but the list it refers to can still change.[^jls-4-12-4]

```yaml
type: single
answer: b
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [defensive-copying, unmodifiable-collections, immutable-classes]
```

</details>

## `record-list-output` A record with a list component

What does this program print?

```java
import java.util.ArrayList;
import java.util.List;

public class Main {
    record Basket(String id, List<String> items) {}

    public static void main(String[] args) {
        List<String> items = new ArrayList<>(List.of("x"));
        Basket first = new Basket("b1", items);
        Basket second = new Basket("b1", new ArrayList<>(items));
        System.out.println(first.equals(second));
        items.add("y");
        System.out.println(first.items() + " " + first.equals(second));
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
true
[x, y] false
```

A record is shallowly immutable: its component fields are `final`, but `first` holds the very list the caller keeps changing.[^record-class][^jls-8-10-3] The record's `equals` compares the `List` component with `List.equals`, so two baskets that were equal stop being equal when one list changes.[^jls-8-10-3] A compact constructor with `items = List.copyOf(items);` would prevent both effects.[^jls-8-10-4-2][^list-copyof]

```yaml
type: output
answer: |
  true
  [x, y] false
points: 2
level: middle
bloom: analyze
difficulty: 3
themes: [records, immutable-classes, defensive-copying]
```

</details>

## `copy-then-validate` Copy first or check first?

A constructor stores a list of transfer amounts and must reject any amount above a limit. A colleague writes it like this:

<!-- snippet -->
```java
TransferBatch(List<BigDecimal> amounts) {
    for (BigDecimal a : amounts) {
        if (a.compareTo(LIMIT) > 0) throw new IllegalArgumentException("over limit");
    }
    this.amounts = List.copyOf(amounts);
}
```

What is wrong with it, if anything?

- (a) Nothing: the field holds an unmodifiable copy, so the order of the check and the copy does not matter
- (b) The check runs on the caller's list, which can change between the check and the copy; copy first, then check the copy
- (c) `List.copyOf` must be called before the loop because it is the only way to reject `null` amounts
- (d) The constructor must check the caller's list again after the copy, so the check runs on both lists

<details>
<summary>Answer</summary>

- (a) ❌ The copy is unmodifiable, but it is made after the check, from a list the caller still controls. What was checked is not necessarily what was stored.[^sec-6-3]
- (b) ✅ A mutable input may be changed during a constructor call, which allows a time-of-check, time-of-use inconsistency; the guidelines require validation after any defensive copying.[^sec-6-3][^sec-5-1]
- (c) ❌ `List.copyOf` does reject `null` elements with `NullPointerException`, but that is not why the order matters, and an explicit check could reject `null` too.[^list-copyof]
- (d) ❌ Checking the caller's list again proves nothing about the copy: the caller can change its list between the copy and the second check, or between the first check and the copy. Only the copy itself is safe to check.[^sec-6-3]

```yaml
type: single
answer: b
points: 2
level: middle
bloom: analyze
difficulty: 3
themes: [defensive-copying, encapsulation]
```

</details>

## `when-cache-hash` When can hashCode be cached?

A class computes its hash code on the first `hashCode()` call and stores it in a `private int hash` field, as `String` does. In which of these classes is that correct?

- (a) A class whose fields used by `equals` and `hashCode` are `final` and refer to immutable objects
- (b) A class whose fields are `private` and read only through getters, with a `rename` method that changes one of them
- (c) A class whose fields can be changed, but whose `hash` cache field is declared `volatile`
- (d) A class that is declared `final` and whose fields have public setters

<details>
<summary>Answer</summary>

- (a) ✅ The values a cached hash code depends on can never change, so the cached value stays equal to what the formula would compute now. `String` caches its hash code under the same condition: the computation is derived from immutable state.[^string-hash-source]
- (b) ❌ After `rename`, `equals` uses the new value while `hashCode` returns the cached old one, so equal objects can have different hash codes, which breaks the `hashCode` contract.[^object-hashcode]
- (c) ❌ `volatile` makes writes to the cache visible to other threads, but the cached value is still stale after a field changes.[^concurrent-memory][^object-hashcode]
- (d) ❌ `final` on the class only prevents subclasses; the setters still change the fields the hash code was computed from.[^jls-8-1-1-2][^object-hashcode]

```yaml
type: single
answer: a
points: 2
level: middle
bloom: understand
difficulty: 2
themes: [hashcode-contract, immutable-classes, mutable-keys]
```

</details>

## `copyof-null` Which exception?

What does `List.copyOf(Arrays.asList("EUR", null))` throw? Give the simple class name of the exception.

<details>
<summary>Answer</summary>

**Answer:** `NullPointerException`

`List.copyOf` requires a collection without `null` elements and throws `NullPointerException` if it contains any; `List.of` behaves the same way.[^list-copyof][^list-unmodifiable] `Collections.unmodifiableList` would accept the list, because it only wraps it.[^collections-unmodifiablelist]

```yaml
type: text
answer: [NullPointerException, java.lang.NullPointerException]
points: 1
level: middle
bloom: remember
difficulty: 2
themes: [unmodifiable-collections]
```

</details>

## `design-immutable-class` Make this class immutable

An interviewer shows this class and asks: "Make it immutable. Walk me through every change and why."

<!-- snippet -->
```java
public class PaymentOrder {
    public String iban;
    public BigDecimal amount;
    public List<String> approvers;
    public Date createdAt;

    public PaymentOrder(String iban, BigDecimal amount, List<String> approvers, Date createdAt) {
        this.iban = iban;
        this.amount = amount;
        this.approvers = approvers;
        this.createdAt = createdAt;
    }

    public void setAmount(BigDecimal amount) { this.amount = amount; }
}
```

<details>
<summary>Answer</summary>

**Model answer:** Make the class `final` (or give it a private constructor and static factories), so no subclass can override methods or add state.[^tut-strategy][^sec-6-1] Make every field `private final`, add getters, and replace `setAmount` with a wither such as `withAmount` that returns a new `PaymentOrder`.[^tut-strategy][^time-package] `String` and `BigDecimal` fields need no copies because those objects are immutable.[^string-class][^bigdecimal-class] Copy the approvers with `List.copyOf` in the constructor; the copy is unmodifiable, so the getter can return it.[^list-copyof][^list-unmodifiable] `Date` is mutable: store an `Instant` instead, or copy the `Date` in the constructor and in the getter.[^date-settime][^instant-class][^sec-6-2][^sec-6-3] Validate after copying, and don't let `this` escape the constructor.[^sec-5-1][^jls-17-5]

- [i1] `final` class (or private constructor and factories), `private final` fields
- [i2] No setters: a wither that returns a new object
- [i3] Copy the list in the constructor (`List.copyOf`), and return an unmodifiable list, not the caller's one
- [i4] Replace `Date` with `Instant`, or copy the `Date` on the way in and on the way out
- [i5] Validate after copying; no `this` escape from the constructor

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: middle
bloom: create
difficulty: 3
pool: interview
themes: [immutable-classes, defensive-copying, api-design]
```

</details>

## `final-field-race` What is the reader guaranteed to see?

<!-- snippet -->
```java
class Quote {
    final BigDecimal bid;
    BigDecimal ask;                       // not final
    Quote(BigDecimal bid, BigDecimal ask) { this.bid = bid; this.ask = ask; }
}

static Quote last;                        // not volatile, no locks

// thread A: last = new Quote(new BigDecimal("1.0840"), new BigDecimal("1.0842"));
// thread B: Quote q = last; if (q != null) price(q.bid, q.ask);
```

Thread B reads `last` and sees the new `Quote` object. According to the Java Language Specification, what is thread B guaranteed to see?

- (a) `bid` is the `BigDecimal` with value 1.0840; `ask` may still be `null`
- (b) both values, because the constructor finished before `last` was assigned
- (c) neither value, because without `volatile` no field of the object is guaranteed
- (d) both values, because `BigDecimal` is immutable

<details>
<summary>Answer</summary>

- (a) ✅ A thread that sees a reference to an object only after its constructor finished is guaranteed to see the correctly initialized values of its `final` fields, also the state of the objects they refer to as of that point; the JLS example shows that a non-`final` field could still be seen with its default value.[^jls-17-5]
- (b) ❌ Program order in thread A does not create a happens-before edge to thread B; that is why the JLS example says the non-`final` field "could see 0".[^jls-17-5][^concurrent-memory]
- (c) ❌ The `final` field guarantee holds even when a data race passes the reference between threads.[^jls-17-5]
- (d) ❌ `BigDecimal` being immutable says nothing about the `ask` field of `Quote`, which is not `final`; the `Quote` object is not immutable.[^jls-17-5][^tut-strategy]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 4
themes: [final-field-semantics, safe-publication]
```

</details>

## `escaping-this` A null field in an "immutable" object

A fee service has this class. Pricing threads iterate over `ALL` without locks. About once a day, a pricing thread throws a `NullPointerException` because `currency` is `null` on a `FeeSchedule` it found in `ALL`.

<!-- snippet -->
```java
public final class FeeSchedule {
    static final List<FeeSchedule> ALL = new ArrayList<>();
    private final Currency currency;
    private final BigDecimal rate;

    public FeeSchedule(Currency currency, BigDecimal rate) {
        this.currency = currency;
        this.rate = rate;
        ALL.add(this);                       // the last statement
    }
}
```

What is the cause?

- (a) `this` is published before the constructor finishes, so the `final` field guarantee does not cover threads that find it in `ALL`, even though the fields were assigned first
- (b) `final` fields are guaranteed only for objects that are published through a `volatile` field
- (c) `BigDecimal` is not a `final` class, so the fields of `FeeSchedule` are not covered by the `final` field rules
- (d) The JIT always moves writes of `final` fields to after the constructor returns

<details>
<summary>Answer</summary>

- (a) ✅ The usage model of `final` fields is to set them in the constructor and not write a reference to the object being constructed where another thread can see it before the constructor is finished; the guarantee is only for threads that see the reference after the object is completely initialized.[^jls-17-5] Manson and Goetz name registering `this` from the constructor as improper construction.[^jsr133-faq] Publish from a static factory after construction instead, through a thread-safe collection.[^concurrent-memory] That also fixes a second bug: `ALL` is a plain `ArrayList` modified while other threads iterate over it, and `ArrayList` is not synchronized.[^arraylist]
- (b) ❌ The guarantee holds even when a data race passes the reference, as long as the object was completely constructed first.[^jls-17-5]
- (c) ❌ The guarantee is about the `final` fields of `FeeSchedule`, whatever their types; and the `currency` field, of type `Currency`, is the one seen as `null`.[^jls-17-5]
- (d) ❌ The JLS does not describe it that way: it says what a reader is guaranteed to see when the usage model is followed, and here it is not followed, so a reader can see the default value.[^jls-17-5]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 4
pool: interview
themes: [safe-publication, final-field-semantics]
```

</details>

## `ledger-date-leak` Booking times that moved

A reconciliation finds that the booking time of some posted ledger entries changed after posting. The entry class:

<!-- snippet -->
```java
public final class LedgerEntry {
    private final String id;
    private final Date bookedAt;

    public LedgerEntry(String id, Date bookedAt) { this.id = id; this.bookedAt = bookedAt; }
    public Date bookedAt() { return bookedAt; }
}
```

A report job calls `entry.bookedAt().setTime(...)` to round times to the hour. Which change makes `LedgerEntry` immutable?

- (a) Return `(Date) bookedAt.clone()` from the getter
- (b) Store an `Instant` instead of a `Date` (or copy the `Date` in the constructor and in the getter)
- (c) Make the report job's method `synchronized`
- (d) Wrap the `Date` with `Collections.unmodifiableCollection(List.of(bookedAt))` in the constructor

<details>
<summary>Answer</summary>

- (a) ❌ It stops the report job, but the constructor still stores the caller's `Date`, which the caller can change; the guidelines ask for copies of mutable inputs as well as outputs.[^sec-6-2][^sec-6-3]
- (b) ✅ `Instant` is immutable and thread-safe, so nothing needs copying. If the type must stay `Date`, copy it on the way in and on the way out; for untrusted input, copy with `new Date(date.getTime())`, because `clone` can be overridden.[^instant-class][^sec-6-2][^sec-6-3]
- (c) ❌ A lock orders the calls but does not stop them: `setTime` still changes the entry's `Date`.[^date-settime]
- (d) ❌ An unmodifiable collection does not make its elements immutable; the `Date` inside can still be changed with `setTime`.[^collection-unmodifiable][^date-settime]

```yaml
type: single
answer: b
points: 2
level: senior
bloom: apply
difficulty: 3
themes: [defensive-copying, immutable-classes]
```

</details>

## `when-immutability-costs` Snapshot or mutable state?

A trading service has two parts:

1. An FX rate table: 200 rates, replaced once per second by a feed thread, read by 64 request threads. A request must use rates that all come from the same update.
2. An order book: one million orders, changed 50,000 times per second by one matching thread. Other threads need a copy of the book once per minute for a report.

Which design fits both parts?

- (a) Both as immutable snapshots: every update creates a new copy of the whole table or book with `Map.copyOf` and publishes it through a `volatile` field
- (b) The rate table as an immutable snapshot behind a `volatile` field; the order book as a mutable structure used only by the matching thread, which hands out a copy once a minute
- (c) The rate table as a `ConcurrentHashMap` updated rate by rate; the order book as an immutable snapshot per update
- (d) Both as plain `HashMap`s without synchronization, because each part has only one writer thread

<details>
<summary>Answer</summary>

- (a) ❌ Right for the rate table, but `Map.copyOf` of a changing map builds a new unmodifiable map with all its entries, one that does not reflect later changes: one million entries copied 50,000 times per second is a cost that no reader needs, since readers want a copy once a minute.[^map-copyof]
- (b) ✅ The rate table is small and read often: one `volatile` read gives a consistent snapshot, and the `final` fields of each new snapshot are seen correctly.[^jls-17-5][^concurrent-memory] The order book stays mutable but is touched by one thread only, so it needs no synchronization; the copy it hands out once a minute must be published safely, for example through a concurrent collection or a `Future`.[^concurrent-memory]
- (c) ❌ Updating rates one by one lets a reader see some rates from the new update and some from the old one, which the requirement forbids; and a full copy per order-book change has the cost described in (a).[^tut-syncrgb][^map-copyof]
- (d) ❌ One writer is not enough: a write is guaranteed to be visible to another thread only if it happens-before the read, and a `HashMap` that one thread modifies structurally while others access it must be synchronized externally.[^concurrent-memory][^hashmap-api]

```yaml
type: single
answer: b
points: 3
level: senior
bloom: evaluate
difficulty: 4
themes: [safe-publication, unmodifiable-collections]
```

</details>

## `design-money` Design a Money type

An interviewer asks: "Design a `Money` type for a payments service. What does the class look like, and why?" Answer as you would in the interview.

<details>
<summary>Answer</summary>

**Model answer:** `Money` is a value object, so it should be immutable.[^fowler-vo] A `final` class with a private constructor and a static factory `of(amount, currencyCode)`, holding a `BigDecimal` amount and a `Currency`, both in `private final` fields; `BigDecimal` is immutable and there is one `Currency` instance per currency.[^tut-strategy][^bigdecimal-class][^currency-class] The factory normalizes the amount to the currency's number of fraction digits with `setScale(currency.getDefaultFractionDigits())`, which throws `ArithmeticException` instead of silently rounding.[^currency-class][^bigdecimal-setscale-int] Operations such as `plus` check that the currencies match and return a new `Money`.[^tut-strategy] `equals` and `hashCode` use amount and currency; because the scale is normalized, `BigDecimal.equals`, which also compares the scale, gives the expected answer.[^bigdecimal-equals] The result can be shared between threads and used as a map key.[^jls-17-5][^map-mutable-keys]

- [i1] `final` class (or private constructor and factory), `private final` `BigDecimal` and `Currency` fields
- [i2] The scale is normalized to the currency's fraction digits, and lost digits are rejected rather than rounded silently
- [i3] Operations return new objects and check that the currencies match
- [i4] `equals` and `hashCode` on amount and currency, correct because the scale is normalized
- [i5] Safe to share between threads and to use as a map key

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: senior
bloom: create
difficulty: 4
pool: interview
themes: [value-objects, immutable-classes]
```

</details>

## `publish-snapshot` Making a new snapshot visible

A configuration service builds a new immutable `RoutingTable` (all fields `final`, `this` never escapes) and wants request threads to use it. Which of these make sure that the code that gets the table through the mechanism described sees the new reference and a fully built table? Select all that apply.

- (a) The writer stores it in a `volatile` field, and request threads read that field
- (b) The writer puts it into a `ConcurrentHashMap`, and request threads get it from the map
- (c) The writer stores it in a plain `static` field; request threads read the field, because `final` fields make the reference visible
- (d) The writer stores it in a plain field inside a `synchronized` block; request threads read the field without locking
- (e) The writer submits the tasks that use the table to an `ExecutorService`; the tasks run on the executor's threads

<details>
<summary>Answer</summary>

- (a) ✅ A write to a `volatile` field happens-before every subsequent read of that field.[^concurrent-memory]
- (b) ✅ Actions in a thread before placing an object into a concurrent collection happen-before actions after accessing it from the collection in another thread.[^concurrent-memory]
- (c) ❌ `final` fields guarantee what a thread sees once it has the reference: a reader that does see the new table sees it fully built. They do not guarantee that it ever sees the new reference; you still typically need synchronization for that.[^jsr133-faq][^jls-17-5]
- (d) ❌ A monitor creates a happens-before edge only between an unlock and a later lock of the same monitor; a reader that does not lock gets no edge, so, as in (c), nothing guarantees that it sees the new reference.[^concurrent-memory][^jsr133-faq]
- (e) ✅ Actions in a thread before submitting a task to an `Executor` happen-before the task's execution begins.[^concurrent-memory]

```yaml
type: multi
answer: [a, b, e]
scoring: partial
points: 3
level: senior
bloom: apply
difficulty: 4
themes: [safe-publication, final-field-semantics]
```

</details>

[^jls-4-12-4]: [Java Language Specification, Java SE 21, §4.12.4 `final` Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4)
[^jls-8-1-1-2]: [Java Language Specification, Java SE 21, §8.1.1.2 `sealed`, `non-sealed`, and `final` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.2)
[^jls-8-10-3]: [Java Language Specification, Java SE 21, §8.10.3 Record Members (component fields, accessor methods, `equals`)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.3)
[^jls-8-10-4-2]: [Java Language Specification, Java SE 21, §8.10.4.2 Compact Canonical Constructors](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.4.2)
[^jls-17-5]: [Java Language Specification, Java SE 21, §17.5 `final` Field Semantics](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.5)
[^tut-immutable]: [The Java Tutorials: Immutable Objects (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/concurrency/immutable.html)
[^tut-strategy]: [The Java Tutorials: A Strategy for Defining Immutable Objects (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/concurrency/imstrat.html)
[^tut-syncrgb]: [The Java Tutorials: A Synchronized Class Example (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/concurrency/syncrgb.html)
[^sec-5-1]: [Secure Coding Guidelines for Java SE, Guideline 5-1 / INPUT-1: Validate inputs](https://www.oracle.com/java/technologies/javase/seccodeguide.html#5)
[^sec-6-1]: [Secure Coding Guidelines for Java SE, Guideline 6-1 / MUTABLE-1: Prefer immutability for value types](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6)
[^sec-6-2]: [Secure Coding Guidelines for Java SE, Guideline 6-2 / MUTABLE-2: Create copies of mutable output values](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6)
[^sec-6-3]: [Secure Coding Guidelines for Java SE, Guideline 6-3 / MUTABLE-3: Create safe copies of mutable and subclassable input values](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6)
[^string-class]: [String (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html)
[^stringbuilder]: [StringBuilder (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StringBuilder.html)
[^record-class]: [Record (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html)
[^object-hashcode]: [Object.hashCode() (Java SE 21 API): the general contract](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#hashCode())
[^arraylist]: [ArrayList (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html)
[^collection-unmodifiable]: [Collection (Java SE 21 API): Unmodifiable Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#unmodifiable)
[^collection-views]: [Collection (Java SE 21 API): Unmodifiable View Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#unmodview)
[^collections-unmodifiablelist]: [Collections.unmodifiableList(List) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#unmodifiableList(java.util.List))
[^list-unmodifiable]: [List (Java SE 21 API): Unmodifiable Lists](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#unmodifiable)
[^list-copyof]: [List.copyOf(Collection) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#copyOf(java.util.Collection))
[^map-mutable-keys]: [Map (Java SE 21 API): class description (mutable objects as keys)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html)
[^bigdecimal-class]: [BigDecimal (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html)
[^bigdecimal-setscale]: [BigDecimal.setScale(int, RoundingMode) (Java SE 21 API): API Note](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#setScale(int,java.math.RoundingMode))
[^bigdecimal-setscale-int]: [BigDecimal.setScale(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#setScale(int))
[^bigdecimal-equals]: [BigDecimal.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#equals(java.lang.Object))
[^currency-class]: [Currency (Java SE 21 API): class description and getDefaultFractionDigits()](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Currency.html)
[^date-settime]: [Date.setTime(long) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Date.html#setTime(long))
[^time-package]: [java.time package summary (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/package-summary.html)
[^localdate-class]: [LocalDate (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/LocalDate.html)
[^localdate-plusdays]: [LocalDate.plusDays(long) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/LocalDate.html#plusDays(long))
[^instant-class]: [Instant (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/Instant.html)
[^concurrent-memory]: [java.util.concurrent (Java SE 21 API): Memory Consistency Properties](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html#MemoryVisibility)
[^string-hash-source]: [OpenJDK jdk17u, `java/lang/String.java`: `hashCode()` and its comment](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/String.java)
[^map-copyof]: [Map.copyOf(Map) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#copyOf(java.util.Map))
[^hashmap-api]: [HashMap (Java SE 21 API): class description (concurrent access must be synchronized externally)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)
[^jsr133-faq]: [Jeremy Manson and Brian Goetz, JSR 133 (Java Memory Model) FAQ (2004): "How do final fields work under the new JMM?"](https://www.cs.umd.edu/~pugh/java/memoryModel/jsr-133-faq.html#finalRight)
[^fowler-vo]: [Martin Fowler, ValueObject (bliki)](https://martinfowler.com/bliki/ValueObject.html)
