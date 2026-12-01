---
topic: java.oop.equals-hashcode-tostring
lang: en
schema: 1
verification:
  status: verified
  checked_at: 2026-10-28
  checked_by: [verify-content]
---

# Questions: equals(), hashCode() and toString()

> Answer each question before you open **Answer**. The questions go from junior to senior level, like the lesson.

## `default-equality-output` Two objects with the same data

What does this program print?

```java
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class Main {
    static class AccountId {
        final String value;
        AccountId(String value) { this.value = value; }
    }

    public static void main(String[] args) {
        AccountId a = new AccountId("ACC-1");
        AccountId b = new AccountId("ACC-1");
        AccountId c = a;
        System.out.println(a == b);
        System.out.println(a.equals(b));
        System.out.println(a.equals(c));
        Set<AccountId> ids = new HashSet<>(List.of(a, b, c));
        System.out.println(ids.size());
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
false
false
true
2
```

`AccountId` does not override `equals`, so it inherits the version from `Object`, which is `true` only when both references refer to the same object: `a` and `b` are two objects, `a` and `c` one.[^object-equals] The set adds an element only if no equal element is there yet, so `c` is not added again and `b` is: two elements.[^hashset-add]

```yaml
type: output
answer: |
  false
  false
  true
  2
points: 2
level: junior
bloom: apply
difficulty: 1
themes: [object-identity, equals-contract]
```

</details>

## `overload-output` equals with the class's own type

What does this program print?

```java
import java.util.HashSet;
import java.util.List;

public class Main {
    static final class Currency {
        final String code;
        Currency(String code) { this.code = code; }

        public boolean equals(Currency other) { return code.equals(other.code); }
        public int hashCode() { return code.hashCode(); }
    }

    public static void main(String[] args) {
        Currency a = new Currency("EUR");
        Currency b = new Currency("EUR");
        Object asObject = b;
        System.out.println(a.equals(b));
        System.out.println(a.equals(asObject));
        System.out.println(new HashSet<>(List.of(a)).contains(b));
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
true
false
false
```

`equals(Currency)` does not override `equals(Object)`; it is an overload.[^jls-8-4-8-1][^jls-8-4-9] `a.equals(b)` passes a `Currency`, so the compiler picks the new method. With an argument of type `Object`, it picks the inherited `equals(Object)`, which compares identity.[^object-equals] `HashSet.contains` is specified with `Objects.equals`, which calls `equals(Object)`, so it does not find `b` even though the hash codes are equal.[^hashset-contains][^objects-equals] `@Override` on the method would have been a compile-time error.[^jls-9-6-4-4]

```yaml
type: output
answer: |
  true
  false
  false
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [overriding, overloading, equals-contract]
```

</details>

## `override-annotation` Let the compiler catch it

Which annotation, written on `public boolean equals(Currency other)`, makes the compiler reject the method because it does not override anything? Answer with the annotation's name.

<details>
<summary>Answer</summary>

**Answer:** `@Override`.

A method annotated with `@Override` must override a method of a supertype (or be override-equivalent to a public method of `Object`), otherwise it is a compile-time error. The JLS gives `equals(Foo)` as the classic example of a method meant to override but that overloads.[^jls-9-6-4-4]

```yaml
type: text
answer: [Override, "@Override", java.lang.Override, "@java.lang.Override"]
points: 1
level: junior
bloom: remember
difficulty: 1
themes: [overriding]
```

</details>

## `equals-without-hashcode` Forgot hashCode

A class overrides `equals(Object)` correctly but does not override `hashCode()`. Instances are used as keys of a `HashMap` and as elements of an `ArrayList`. Which of these **can** happen? Select all that apply.

- (a) `map.get(k2)` returns `null`, although the map holds a key `k1` with `k1.equals(k2)`
- (b) `map.put(k2, v)` adds a second entry instead of replacing the value of the equal key `k1`
- (c) The class does not compile, because `equals` and `hashCode` must be overridden together
- (d) `list.contains(k2)` returns `false`, although the list holds an element `k1` with `k1.equals(k2)`

<details>
<summary>Answer</summary>

- (a) ✅ `k1` and `k2` keep their identity-based hash codes, which are distinct as far as is reasonably practical. `HashMap` compares the stored hash before it calls `equals`, so it does not find `k1`.[^object-hashcode][^hashmap-getnode]
- (b) ✅ For the same reason `put` does not find the equal key and adds a new entry.[^hashmap-getnode]
- (c) ❌ The compiler does not check this. Overriding `hashCode` is part of the contract in the documentation ("it is generally necessary"), not a language rule.[^object-equals]
- (d) ❌ `List.contains` uses only `equals`, so the list finds the element.[^collection-contains]

```yaml
type: multi
answer: [a, b]
scoring: partial
points: 2
level: junior
bloom: understand
difficulty: 2
themes: [hashcode-contract, hash-tables]
```

</details>

## `write-money-equals` Write equals, hashCode and toString

An interviewer gives you this class and asks you to make two `Money` objects with the same amount and currency equal, so that they work as `HashMap` keys, and to make it print well in logs. Write the methods (the stem leaves out the constructor; adding one is fine), then compare with the checklist.

<!-- snippet -->
```java
public final class Money {
    private final long amountMinor;   // 1999 means 19.99
    private final String currency;    // never null
}
```

<details>
<summary>Answer</summary>

**Model answer:**

<!-- snippet -->
```java
@Override
public boolean equals(Object o) {
    if (this == o) return true;
    if (!(o instanceof Money other)) return false;
    return amountMinor == other.amountMinor && currency.equals(other.currency);
}

@Override
public int hashCode() {
    return Objects.hash(amountMinor, currency);
}

@Override
public String toString() {
    return "Money[" + amountMinor + " " + currency + "]";
}
```

The parameter of `equals` is `Object`, and `@Override` makes the compiler check it.[^jls-9-6-4-4] `instanceof` is `false` for `null`, so `equals(null)` returns `false`.[^jls-15-20-2][^object-equals] `hashCode` uses the same fields as `equals`, so equal objects have equal hash codes.[^object-hashcode][^objects-hash] The class is `final`, so `instanceof` cannot meet a subclass that changes `equals`.[^jls-8-1-1-2] `toString` gives a concise, readable representation.[^object-tostring]

Your answer covered:

- [i1] `equals` takes `Object` and is marked `@Override`
- [i2] It returns `false` for `null` and for other types (`instanceof` or `getClass`), without throwing
- [i3] It compares every field that defines the value: `==` for the `long`, `equals` for the `String`
- [i4] `hashCode` is overridden and computed from the same fields
- [i5] `toString` is overridden and prints the amount and the currency

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: junior
bloom: apply
difficulty: 2
pool: interview
themes: [equals-contract, hashcode-contract, tostring-logging]
```

</details>

## `contract-rules` What the contracts require

Which of these are required by the documentation of `Object.equals` and `Object.hashCode`? Select all that apply.

- (a) For a non-null `x`, `x.equals(null)` returns `false`
- (b) If `x.equals(y)` and `y.equals(z)` are `true`, then `x.equals(z)` is `true`
- (c) Two objects that are not equal have different hash codes
- (d) `equals` compares every field of the class
- (e) Two objects that are equal have the same hash code

<details>
<summary>Answer</summary>

- (a) ✅ This is the last rule of the `equals` contract.[^object-equals]
- (b) ✅ This is transitivity.[^object-equals]
- (c) ❌ Not required: unequal objects may share a hash code. Distinct hash codes only may improve the performance of hash tables.[^object-hashcode]
- (d) ❌ The contract says nothing about which fields to compare. A class chooses the fields that define its value, as long as the result is an equivalence relation.[^object-equals]
- (e) ✅ This is the second rule of the `hashCode` contract.[^object-hashcode]

```yaml
type: multi
answer: [a, b, e]
scoring: partial
points: 2
level: middle
bloom: remember
difficulty: 2
themes: [equals-contract, hashcode-contract]
```

</details>

## `mutable-key-output` A key that changes

What does this program print?

```java
import java.util.HashSet;
import java.util.Set;

public class Main {
    static final class Tag {
        String name;
        Tag(String name) { this.name = name; }

        @Override
        public boolean equals(Object o) { return o instanceof Tag t && name.equals(t.name); }
        @Override
        public int hashCode() { return name.hashCode(); }
    }

    public static void main(String[] args) {
        Set<Tag> tags = new HashSet<>();
        Tag vip = new Tag("vip");
        tags.add(vip);
        vip.name = "VIP";
        System.out.println(tags.contains(vip));
        tags.add(vip);
        System.out.println(tags.size());
        System.out.println(tags.contains(new Tag("vip")));
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
false
2
false
```

On JDK 17's `HashMap`, which backs `HashSet`, the entry was stored with the hash of `"vip"`. `contains(vip)` computes the hash of `"VIP"`, which does not match the stored hash, so the set does not find it, and `add` inserts the same object a second time.[^hashmap-getnode][^hashmap-node] A new `Tag("vip")` has the old hash, but `equals` compares it with the changed object, whose name is now `"VIP"`. The `Set` documentation leaves the behaviour unspecified when an element changes like this.[^set-api]

```yaml
type: output
answer: |
  false
  2
  false
points: 2
level: middle
bloom: apply
difficulty: 3
themes: [mutable-keys, hash-tables]
```

</details>

## `asymmetric-subclass-output` A subclass adds a field

What does this program print?

```java
import java.util.HashSet;
import java.util.List;

public class Main {
    static class Amount {
        final long minor;
        Amount(long minor) { this.minor = minor; }
        @Override
        public boolean equals(Object o) { return o instanceof Amount a && minor == a.minor; }
        @Override
        public int hashCode() { return Long.hashCode(minor); }
    }

    static class Fee extends Amount {
        final String type;
        Fee(long minor, String type) { super(minor); this.type = type; }
        @Override
        public boolean equals(Object o) { return o instanceof Fee f && minor == f.minor && type.equals(f.type); }
    }

    public static void main(String[] args) {
        Amount amount = new Amount(150);
        Fee fee = new Fee(150, "FX");
        System.out.println(new HashSet<Amount>(List.of(fee)).contains(amount));
        System.out.println(new HashSet<Amount>(List.of(amount)).contains(fee));
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
true
false
```

`Fee` inherits `hashCode`, so both objects land in the same bucket with the same hash. `HashSet.contains(o)` is specified with `Objects.equals(o, e)`, which calls the `equals` of the argument.[^hashset-contains][^objects-equals] `amount.equals(fee)` is `true` because a `Fee` is an `Amount`; `fee.equals(amount)` is `false` because an `Amount` is not a `Fee`. The `equals` relation is not symmetric, so the answer depends on which object you ask about.[^object-equals][^odersky]

```yaml
type: output
answer: |
  true
  false
points: 3
level: middle
bloom: analyze
difficulty: 3
themes: [equals-contract, liskov-substitution, hash-tables]
```

</details>

## `getclass-or-instanceof` Equality for a class that others extend

You maintain `Amount`, a value class with one field, `minor`. Other teams extend it to add behaviour, such as auditing, but never add fields. They need an `AuditedAmount` of 150 to be equal to an `Amount` of 150, and `equals` must keep its contract. Which implementation in `Amount` does that?

- (a) `instanceof Amount` and a comparison of `minor`, with `equals` and `hashCode` declared `final`
- (b) `getClass() == o.getClass()` and a comparison of `minor`
- (c) `instanceof Amount` and a comparison of `minor`, and each subclass overrides `equals` to check its own type as well
- (d) A comparison of `hashCode()` results, which are equal for equal amounts

<details>
<summary>Answer</summary>

- (a) ✅ An `AuditedAmount` is an `Amount`, so `instanceof` accepts it, and a `final` `equals` cannot be changed by a subclass, so the relation stays symmetric. Langer and Kreft write that the `instanceof` test is correct for final classes or when `equals` is final in a superclass.[^langer][^jls-15-20-2]
- (b) ❌ This keeps the contract, but an `AuditedAmount` is never equal to an `Amount`, because the classes differ, and the teams need the opposite.[^langer][^odersky]
- (c) ❌ A subclass that adds a check of its own type breaks symmetry: `amount.equals(audited)` is `true`, `audited.equals(amount)` is `false`.[^odersky][^object-equals]
- (d) ❌ Unequal objects may have equal hash codes, so equal hash codes do not prove equality.[^object-hashcode]

```yaml
type: single
answer: a
points: 3
level: middle
bloom: evaluate
difficulty: 3
themes: [equals-contract, liskov-substitution]
```

</details>

## `bigdecimal-hashset-size` Amounts with different scales

<!-- snippet -->
```java
List<BigDecimal> amounts = List.of(new BigDecimal("2.0"), new BigDecimal("2.00"),
        new BigDecimal("2"), new BigDecimal("2.0"));
Set<BigDecimal> hashed = new HashSet<>(amounts);
```

How many elements does `hashed` contain? Answer with a number.

<details>
<summary>Answer</summary>

**Answer:** 3.

`BigDecimal.equals` considers two values equal only if they are equal in value **and** scale, so `2.0`, `2.00` and `2` are three different elements; the second `2.0` is a duplicate.[^bigdecimal-equals] A `TreeSet` of the same list has one element, because it uses `compareTo`, which ignores the scale.[^bigdecimal-compareto][^treeset] JDK 17 prints `3 1` for the sizes of the two sets.

```yaml
type: numeric
answer: 3
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [equals-compareto, equals-contract]
```

</details>

## `double-field` Comparing a double field

A `Rate` class has a field `double value`. Which comparison should its `equals` use, so that two rates are equal only when their values are the same `double` value, `equals` is an equivalence relation, and it agrees with `hashCode()` implemented as `Double.hashCode(value)`?

- (a) `value == other.value`
- (b) `Double.compare(value, other.value) == 0`
- (c) `Math.abs(value - other.value) < 1e-9`
- (d) `Double.hashCode(value) == Double.hashCode(other.value)`

<details>
<summary>Answer</summary>

- (a) ❌ `==` is not an equivalence relation on doubles: `NaN == NaN` is `false`, and `0.0 == -0.0` is `true` although the two zeros have different `Double.hashCode` values.[^double-equivalence][^double-hashcode]
- (b) ✅ `Double.compare` treats `NaN` as equal to itself and `-0.0` as smaller than `0.0`, which is consistent with `Double.equals` and `Double.hashCode`. Records compare primitive components the same way.[^double-compare][^double-equivalence][^jls-8-10-3]
- (c) ❌ A tolerance is not transitive: `a` can be close to `b` and `b` close to `c` while `a` is not close to `c`. Equal values under it can also have different hash codes.[^object-equals][^object-hashcode]
- (d) ❌ Different values can have the same hash code, so this makes some rates with different values equal, which the stem rules out.[^object-hashcode]

```yaml
type: single
answer: b
points: 2
level: middle
bloom: apply
difficulty: 3
themes: [floating-point, equals-contract]
```

</details>

## `explain-hashmap-lookup` How HashMap uses hashCode and equals

An interviewer asks: "How does `HashMap.get` use `hashCode` and `equals`? What happens if a class overrides `equals` but not `hashCode`?" Answer as you would in the interview, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** `get` calls the key's `hashCode()`, mixes in the high bits, and uses the result to pick a bucket. In that bucket it looks for an entry whose stored hash is the same and whose key is the same object or `equals` the key. So `equals` is called only for keys with the same hash. The contract makes this valid: equal objects must have equal hash codes. If a class overrides `equals` but not `hashCode`, two equal keys keep their different identity hash codes, so `get` returns `null` for an equal key, `containsKey` is `false`, and `put` adds a second entry.[^hashmap-getnode][^hashmap-hash][^object-hashcode][^map-api]

Your answer covered:

- [i1] The key's `hashCode()` selects a bucket
- [i2] Within the bucket, entries are matched by the stored hash first, then by `==` or `equals`
- [i3] This relies on the contract: equal objects must have equal hash codes
- [i4] Without `hashCode`, equal keys have different hash codes, so `get` misses them and `put` duplicates them

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1}
level: middle
bloom: understand
difficulty: 2
pool: interview
themes: [hash-tables, hashcode-contract]
```

</details>

## `dedup-set-grows` A deduplication set that keeps growing

A single-threaded consumer puts every incoming `PaymentKey` into a `HashSet` to skip duplicates. After a release, duplicates get through: `contains` returns `false` for keys that were added a few seconds earlier, and the set keeps growing. `PaymentKey` has `equals` and `hashCode` over `merchantId`, `reference` and `status`, and the new code sets `status` to `"PROCESSED"` after adding a key to the set. What is the most likely cause?

- (a) The code changes a field used by `hashCode` while the key is in the set, so the set searches with a hash different from the stored one
- (b) The garbage collector moved the keys in memory, which changed their hash codes
- (c) `HashSet` is not thread-safe, so concurrent updates corrupted it
- (d) The set reached its capacity and dropped the oldest keys

<details>
<summary>Answer</summary>

- (a) ✅ `HashMap`, which backs `HashSet`, stores each entry's hash when it is added and compares it before `equals`. After `status` changes, `contains` computes a new hash and misses the entry; the `Set` documentation leaves the behaviour unspecified when an element changes this way. Keep `status` out of the key, or build the key from fields that never change.[^hashset-api][^hashmap-node][^hashmap-getnode][^set-api]
- (b) ❌ `PaymentKey` computes its hash code from its fields, so where the object is in memory does not affect it.[^hashmap-hash]
- (c) ❌ The stem says the consumer is single-threaded. Concurrent misuse is a real problem, but not this one.[^hashmap-api]
- (d) ❌ A `HashSet` has no fixed capacity: when the number of entries exceeds the load factor times the capacity, the table is rebuilt with about twice as many buckets, and no entry is dropped.[^hashmap-api]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 3
themes: [mutable-keys, hash-tables]
```

</details>

## `slow-hashmap` A HashMap that got slow

A cache `HashMap<FxQuoteKey, Quote>` holds about a million entries. After a refactoring of `FxQuoteKey`, lookups became much slower, while the results are still correct. The new `hashCode` is `return baseCurrency.hashCode();`, and `equals` compares base currency, quote currency and value date. What explains it?

- (a) `equals` and `hashCode` use different fields, which breaks the contract and makes lookups return wrong results
- (b) Very many keys now share the same few hash codes, so lookups search large buckets; including all three fields of `equals` in `hashCode` restores the spread
- (c) `String.hashCode` is recomputed on every call, which is slow for currency codes
- (d) The map now needs more memory, and the garbage collector slows down the lookups

<details>
<summary>Answer</summary>

- (a) ❌ A `hashCode` built from a subset of the fields of `equals` keeps the contract: equal keys still have equal hash codes. It is legal, and the results are correct, as the stem says.[^object-hashcode]
- (b) ✅ `HashMap` gives constant-time lookups only when the hash function disperses the keys among the buckets; many keys with the same `hashCode()` are "a sure way to slow down performance of any hash table".[^hashmap-api]
- (c) ❌ In JDK 17, `String` caches its hash code after the first call.[^string-hashcode-source]
- (d) ❌ The number of entries did not change, only how their hash codes are spread.[^hashmap-api]

```yaml
type: single
answer: b
points: 3
level: senior
bloom: analyze
difficulty: 3
themes: [hash-tables, hashcode-contract]
```

</details>

## `entity-generated-id` equals for an entity with a generated id

A JPA entity `Payment` has only a database-generated `Long id` (no natural key). New payments are added to a `HashSet` before they are persisted, and the set must still find them after persisting. Which implementation follows the Hibernate User Guide's advice for this case?

- (a) `equals` compares `id` with `Objects.equals`; `hashCode` returns `Objects.hashCode(id)`
- (b) `equals` returns `true` for the same object, and otherwise compares ids only when `id` is not `null`; `hashCode` returns a constant
- (c) `equals` and `hashCode` use all persistent fields of the entity
- (d) `equals` uses `getClass()` and compares `id`; `hashCode` returns `Objects.hashCode(id)`

<details>
<summary>Answer</summary>

- (a) ❌ The id is `null` until the entity is persisted, so its hash code changes while it is in the set, and `contains` returns `false` afterwards. Two new payments with `null` ids are also equal to each other.[^hibernate-equals]
- (b) ✅ The guide's workaround when only the identifier is available: a constant hash code, so that it does not change before and after flush, and id equality only for non-transient entities. The cost is that all payments share one bucket of a hash table.[^hibernate-equals][^hashmap-api]
- (c) ❌ Persistent fields change during the entity's life, which moves it out of its bucket like any mutable key.[^set-api]
- (d) ❌ The hash code still changes on persist, so the set loses the payment just as in (a).[^hibernate-equals]

```yaml
type: single
answer: b
points: 3
level: senior
bloom: evaluate
difficulty: 4
themes: [entity-equality, mutable-keys]
```

</details>

## `card-numbers-in-logs` Card numbers in the logs

A security review found full card numbers (PANs) in the application logs of a payment service. An interviewer asks: "How could they get there, and what would you change?" Answer as you would in the interview, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** Logging an object calls its `toString` through string conversion, so any log line, exception message or debug statement that prints a payment object prints whatever `toString` returns. A generated `toString`, such as a record's, includes every component, so a card number field ends up in the logs. OWASP lists payment card holder data among the data that should not be recorded in logs directly, but removed, masked or otherwise protected; writing sensitive information to logs is CWE-532. The fix is to write `toString` by hand for classes that hold such data: print an id and a masked card number, never the full number or other personal data, and check log statements that print request or entity objects.[^jls-5-1-11][^record-tostring][^owasp-exclude][^cwe-532]

Your answer covered:

- [i1] Printing an object in a log line or exception message calls its `toString`
- [i2] Generated `toString` methods (records, generators) print every field, including sensitive ones
- [i3] Card data must not be logged directly: mask, remove or otherwise protect it (OWASP, CWE-532)
- [i4] Override `toString` in classes that hold such data to print only an id and masked values

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1}
level: senior
bloom: evaluate
difficulty: 3
pool: interview
themes: [tostring-logging]
```

</details>

## `stackoverflow-on-log` StackOverflowError when logging an order

A service throws `StackOverflowError` from the line `log.info("Created " + order)`. The stack trace repeats `Order.toString`, `AbstractCollection.toString` and `Customer.toString`. `Order` has a field `customer`, and `Customer` has a field `List<Order> orders`. What is the best fix?

- (a) Make one side print only an identifier of the other, for example `Order.toString` prints the customer's id instead of the customer
- (b) Raise the thread stack size with `-Xss`, so that `toString` has room to finish
- (c) Use `String.valueOf(order)` instead of string concatenation
- (d) Make `orders` a `Set` instead of a `List`

<details>
<summary>Answer</summary>

- (a) ✅ The two `toString` methods call each other through the collection: a collection's `toString` converts each element with `String.valueOf`, which calls its `toString`. Cutting the cycle on one side ends the recursion.[^abstractcollection-tostring][^string-valueof]
- (b) ❌ The recursion has no end, so no stack is large enough.[^abstractcollection-tostring]
- (c) ❌ `String.valueOf` calls the same `toString`, as string concatenation does.[^string-valueof][^jls-5-1-11]
- (d) ❌ A `Set`'s `toString` also converts every element with `String.valueOf`, so the cycle remains.[^abstractcollection-tostring]

```yaml
type: single
answer: a
points: 2
level: senior
bloom: analyze
difficulty: 2
themes: [tostring-logging]
```

</details>

## `url-as-key` A slow set of URLs

A webhook dispatcher keeps the endpoints it has already called in a `HashSet<java.net.URL>`. Under load, threads spend a long time blocked inside `HashSet.add` and `contains`, and two endpoints with different host names, which resolve to the same load balancer IP addresses, are treated as one. What explains it, and what would you change?

- (a) `URL.equals` and `URL.hashCode` resolve host names, which blocks and treats hosts with the same IP addresses as equal; store `java.net.URI` instead
- (b) `HashSet` is synchronized, so the threads wait for each other's lock; use a `ConcurrentHashMap`-based set instead
- (c) `URL` does not override `hashCode`, so all URLs share one bucket; wrap them in a record
- (d) The set needs resizing too often; create it with a larger initial capacity

<details>
<summary>Answer</summary>

- (a) ✅ `URL.equals` considers two hosts equivalent if their names resolve to the same IP addresses, so it is a blocking operation, and `URL.hashCode` is blocking for the same reason. The documentation notes that this is inconsistent with virtual hosting in HTTP. `URI.equals` compares the components, hosts as strings.[^url-equals][^uri-equals] Because several threads share the set, it also needs a thread-safe set or external synchronization: a plain `HashSet` modified by several threads must be synchronized externally.[^hashmap-api][^hashset-api]
- (b) ❌ `HashMap`, which backs `HashSet`, is not synchronized, so there is no lock to wait for.[^hashmap-api][^hashset-api]
- (c) ❌ `URL` overrides `hashCode`, computed from the URL components relevant for comparison.[^url-equals]
- (d) ❌ Resizing does not explain blocking or two different hosts being treated as one.[^hashmap-api][^url-equals]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 3
themes: [equals-contract, hash-tables]
```

</details>

[^object-equals]: [Object.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#equals(java.lang.Object))
[^object-hashcode]: [Object.hashCode() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#hashCode())
[^object-tostring]: [Object.toString() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#toString())
[^objects-equals]: [Objects.equals(Object, Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#equals(java.lang.Object,java.lang.Object))
[^objects-hash]: [Objects.hash(Object...) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#hash(java.lang.Object...))
[^collection-contains]: [Collection.contains(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#contains(java.lang.Object))
[^map-api]: [Map (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html)
[^set-api]: [Set (Java SE 21 API): class description (mutable elements)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Set.html)
[^hashmap-api]: [HashMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)
[^hashset-api]: [HashSet (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html)
[^hashset-add]: [HashSet.add(E) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html#add(E))
[^hashset-contains]: [HashSet.contains(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html#contains(java.lang.Object))
[^treeset]: [TreeSet (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeSet.html)
[^abstractcollection-tostring]: [AbstractCollection.toString() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/AbstractCollection.html#toString())
[^double-equivalence]: [Double (Java SE 21 API): Floating-point Equality, Equivalence, and Comparison](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#equivalenceRelation)
[^double-hashcode]: [Double.hashCode() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#hashCode())
[^double-compare]: [Double.compare(double, double) and Double.compareTo(Double) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#compare(double,double))
[^string-valueof]: [String.valueOf(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#valueOf(java.lang.Object))
[^record-tostring]: [Record.toString() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#toString())
[^bigdecimal-equals]: [BigDecimal.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#equals(java.lang.Object))
[^bigdecimal-compareto]: [BigDecimal.compareTo(BigDecimal) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#compareTo(java.math.BigDecimal))
[^url-equals]: [URL.equals(Object) and URL.hashCode() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/URL.html#equals(java.lang.Object))
[^uri-equals]: [URI.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/URI.html#equals(java.lang.Object))
[^jls-5-1-11]: [Java Language Specification, Java SE 21, §5.1.11 String Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.11)
[^jls-8-1-1-2]: [Java Language Specification, Java SE 21, §8.1.1.2 `sealed`, `non-sealed`, and `final` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.2)
[^jls-8-4-8-1]: [Java Language Specification, Java SE 21, §8.4.8.1 Overriding (by Instance Methods)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.1)
[^jls-8-4-9]: [Java Language Specification, Java SE 21, §8.4.9 Overloading](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.9)
[^jls-8-10-3]: [Java Language Specification, Java SE 21, §8.10.3 Record Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.3)
[^jls-9-6-4-4]: [Java Language Specification, Java SE 21, §9.6.4.4 `@Override`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6.4.4)
[^jls-15-20-2]: [Java Language Specification, Java SE 21, §15.20.2 The `instanceof` Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.20.2)
[^hashmap-getnode]: [OpenJDK jdk17u, `java/util/HashMap.java`: `getNode` and `putVal`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hashmap-hash]: [OpenJDK jdk17u, `java/util/HashMap.java`: `hash(Object)`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hashmap-node]: [OpenJDK jdk17u, `java/util/HashMap.java`: `Node` (`final int hash`)](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^string-hashcode-source]: [OpenJDK jdk17u, `java/lang/String.java`: `hashCode()`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/String.java)
[^hibernate-equals]: [Hibernate ORM 6.6 User Guide, §3.4.7 Implementing equals() and hashCode()](https://docs.hibernate.org/orm/6.6/userguide/html_single/Hibernate_User_Guide.html#mapping-model-pojo-equalshashcode)
[^owasp-exclude]: [OWASP Logging Cheat Sheet, Data to exclude](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html#data-to-exclude)
[^cwe-532]: [CWE-532: Insertion of Sensitive Information into Log File](https://cwe.mitre.org/data/definitions/532.html)
[^odersky]: [Martin Odersky, Lex Spoon and Bill Venners, How to Write an Equality Method in Java (Artima, 2009)](https://www.artima.com/articles/how-to-write-an-equality-method-in-java)
[^langer]: [Angelika Langer and Klaus Kreft, Secrets of equals(), Part 1 (Java Solutions, April 2002)](http://www.angelikalanger.com/Articles/JavaSolutions/SecretsOfEquals/Equals.html)
