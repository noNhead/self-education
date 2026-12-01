---
topic: java.core-apis.collections
lang: en
schema: 1
verification:
  status: verified
  checked_at: 2026-10-30
  checked_by: [verify-content]
---

# Questions: Collections

> Answer each question before you open **Answer**. The questions go from junior to senior level, like the lesson. Programs run on JDK 17.

## `collection-family` Which interfaces are collections?

Which of these interfaces extend `java.util.Collection`, directly or indirectly? Select all that apply.

- (a) `List`
- (b) `Map`
- (c) `Deque`
- (d) `SortedMap`
- (e) `NavigableSet`

<details>
<summary>Answer</summary>

- (a) ✅ `List` extends `Collection` (in Java 21 through `SequencedCollection`).[^list][^coll-overview]
- (b) ❌ `Map` is a separate family: maps are "not true collections", though they offer collection views of keys, values and entries.[^coll-overview][^map]
- (c) ✅ `Deque` extends `Queue`, which extends `Collection`.[^deque][^queue]
- (d) ❌ `SortedMap` extends `Map`, so it is not a `Collection` either.[^coll-overview]
- (e) ✅ `NavigableSet` extends `SortedSet`, which extends `Set`, which extends `Collection`.[^coll-overview]

```yaml
type: multi
answer: [a, c, e]
scoring: partial
points: 2
level: junior
bloom: understand
difficulty: 2
themes: [collections]
```

</details>

## `dedupe-in-order` Each currency once, in the order seen

A job reads currency codes from a file, with repeats: `USD, EUR, USD, GBP, EUR`. The report must list each code once, in the order in which it first appeared: `USD, EUR, GBP`. Which collection do you add the codes to?

- (a) `HashSet<String>`
- (b) `TreeSet<String>`
- (c) `LinkedHashSet<String>`
- (d) `ArrayList<String>`, adding each code as it is read

<details>
<summary>Answer</summary>

- (a) ❌ A `HashSet` drops the duplicates but makes no guarantees about iteration order.[^hashset]
- (b) ❌ A `TreeSet` drops the duplicates but iterates in sorted order: `EUR, GBP, USD`.[^treeset]
- (c) ✅ A `LinkedHashSet` drops the duplicates and iterates in insertion order; adding an element that is already present does not move it.[^linkedhashset]
- (d) ❌ A list allows duplicates, so it would keep all five codes.[^list]

```yaml
type: single
answer: c
points: 2
level: junior
bloom: apply
difficulty: 1
themes: [collection-choice, iteration-order]
```

</details>

## `deque-output` A deque used from both ends

What does this program print?

```java
import java.util.ArrayDeque;
import java.util.Deque;

public class Main {
    public static void main(String[] args) {
        Deque<String> d = new ArrayDeque<>();
        d.offer("A");
        d.push("B");
        d.offer("C");
        System.out.println(d.poll());
        System.out.println(d.pop());
        System.out.println(d.peek() + " " + d.size());
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
B
A
C 1
```

`offer` is the `Queue` method that adds at the tail (`offerLast`); `push` is the stack method that adds at the head (`addFirst`). After the three calls the deque is `B, A, C` from head to tail. `poll` and `pop` both remove from the head, and `peek` reads the head without removing it.[^deque]

```yaml
type: output
answer: |
  B
  A
  C 1
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [queues-and-deques]
```

</details>

## `factory-rules` What List.of, Set.of and Map.of reject

Which of these expressions throw an exception at run time? Select all that apply.

- (a) `List.of("EUR", null)`
- (b) `Set.of("EUR", "EUR")`
- (c) `List.of("EUR", "EUR")`
- (d) `Map.of("EUR", 2).get("USD")`
- (e) `List.of("EUR").set(0, "USD")`

<details>
<summary>Answer</summary>

- (a) ✅ The unmodifiable lists disallow `null` elements: `NullPointerException`.[^list-unmodifiable]
- (b) ✅ `Set.of` rejects duplicate elements at creation time with `IllegalArgumentException`.[^set-unmodifiable]
- (c) ❌ Lists allow duplicates, and the `List.of` rules say nothing against them; this returns a two-element list.[^list][^list-unmodifiable]
- (d) ❌ `get` with a key that has no mapping returns `null`; only a `null` key would be a problem for a map that rejects `null` keys.[^map-get][^map-unmodifiable]
- (e) ✅ `set` is a mutator, and every mutator of these lists throws `UnsupportedOperationException`.[^list-unmodifiable]

```yaml
type: multi
answer: [a, b, e]
scoring: partial
points: 2
level: junior
bloom: understand
difficulty: 2
themes: [unmodifiable-collections]
```

</details>

## `explain-list-set-map` List, Set and Map in an interview

An interviewer asks: "What is the difference between a `List`, a `Set` and a `Map`? Is a `Map` a `Collection`?" Answer as you would in the interview, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** A `List` is an ordered collection with access by index; it typically allows duplicates. `ArrayList` is the usual implementation. A `Set` contains no two elements that are equal by `equals`, and at most one `null`; `HashSet` gives no order, `LinkedHashSet` keeps insertion order and `TreeSet` keeps sorted order. A `Map` maps keys to values, with at most one value per key; `HashMap`, `LinkedHashMap` and `TreeMap` follow the same order rules as the sets. A `Map` is not a `Collection`: it is a separate family, but it offers collection views, `keySet()`, `values()` and `entrySet()`, which is how you iterate over it.[^list][^set][^map][^coll-overview][^tut-set][^tut-map]

Your answer covered:

- [i1] A `List` is ordered by index and allows duplicates
- [i2] A `Set` holds no two equal elements (by `equals`)
- [i3] A `Map` holds key-value pairs with unique keys
- [i4] `Map` does not extend `Collection`, but offers the views `keySet`, `values` and `entrySet`
- [i5] The implementations differ in order: hash (none), linked (insertion), tree (sorted)

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: junior
bloom: understand
difficulty: 2
pool: interview
themes: [collections, collection-choice]
```

</details>

## `foreach-remove-output` Removing inside a for-each loop

What does this program print on JDK 17? If you think it throws, answer `ConcurrentModificationException`.

```java
import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<String> ids = new ArrayList<>(List.of("P-1", "P-2", "X-3", "P-4"));
        for (String id : ids) {
            if (id.startsWith("X")) {
                ids.remove(id);
            }
        }
        System.out.println(ids);
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
[P-1, P-2, P-4]
```

No exception, and that is the trap. The for-each loop runs on the list's iterator.[^jls-14-14-2] `X-3` is the second-to-last element: after it is removed the list has three elements, and in the JDK 17 source `hasNext()` only compares the cursor (now 3) with the size (now 3), so the loop ends before `next()`, where the modification check is, runs again.[^arraylist-source] `P-4` is never visited. Remove any other element and `next()` throws `ConcurrentModificationException`. The documentation says fail-fast behavior cannot be guaranteed and must only be used to detect bugs; remove with `Iterator.remove` or `removeIf` instead.[^arraylist-failfast]

```yaml
type: output
answer: |
  [P-1, P-2, P-4]
points: 3
level: middle
bloom: analyze
difficulty: 4
themes: [fail-fast-iterators]
```

</details>

## `safe-removal` Removing expired holds from a map

`holdUntil` is a `HashMap<String, Long>` from payment id to the time a hold expires, and `now` is the current time. Which of these remove every expired hold (value less than `now`) without risking a `ConcurrentModificationException`? Select all that apply.

- (a) `holdUntil.entrySet().removeIf(e -> e.getValue() < now);`
- (b) `for (String id : holdUntil.keySet()) { if (holdUntil.get(id) < now) holdUntil.remove(id); }`
- (c) `for (Iterator<Map.Entry<String, Long>> it = holdUntil.entrySet().iterator(); it.hasNext(); ) { if (it.next().getValue() < now) it.remove(); }`
- (d) `for (String id : new ArrayList<>(holdUntil.keySet())) { if (holdUntil.get(id) < now) holdUntil.remove(id); }`

<details>
<summary>Answer</summary>

- (a) ✅ The entry set is a view that supports removal, and `removeIf` removes the matching elements through the iterator's `remove`.[^map-entryset][^collection-removeif]
- (b) ❌ The loop iterates over the key set view while `holdUntil.remove` modifies the map directly; the fail-fast iterator throws `ConcurrentModificationException` (or, on a best-effort check, misbehaves silently).[^hashmap][^arraylist-failfast]
- (c) ✅ Removing through the iterator's own `remove` is the documented exception to fail-fast behavior.[^hashmap][^iterator-remove]
- (d) ✅ The loop iterates over a new `ArrayList` holding a copy of the keys, so changing the map does not affect the list being iterated.[^arraylist-ctor]

```yaml
type: multi
answer: [a, c, d]
scoring: partial
points: 2
level: middle
bloom: apply
difficulty: 3
themes: [fail-fast-iterators, map-api]
```

</details>

## `remove-int-output` remove on a List of Integer

What does this program print?

```java
import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Integer> codes = new ArrayList<>(List.of(5, 3, 1));
        codes.remove(1);
        System.out.println(codes);
        codes.remove(Integer.valueOf(5));
        System.out.println(codes);
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
[5, 1]
[1]
```

`codes.remove(1)` calls `remove(int index)`: the first phase of overload resolution does not allow boxing, and `remove(int)` applies without it, so the element at index 1 (the `3`) goes.[^jls-15-12-2][^list-remove-int] `remove(Integer.valueOf(5))` passes an object, so `remove(Object)` removes the first element equal to 5.[^list-remove-object]

```yaml
type: output
answer: |
  [5, 1]
  [1]
points: 2
level: middle
bloom: apply
difficulty: 3
themes: [overloading, boxing]
```

</details>

## `contains-in-loop` A reconciliation job that takes hours

For each of 200,000 bank statement lines, a reconciliation job checks `knownIds.contains(line.paymentId())`, where `knownIds` is an `ArrayList<String>` with 500,000 ids. The job takes hours. Which change helps most?

- (a) Copy `knownIds` into a `HashSet<String>` before the loop and call `contains` on it
- (b) Replace the `ArrayList` with a `LinkedList` that holds the same 500,000 ids
- (c) Sort `knownIds` with `List.sort` before the loop, then call `contains` as before
- (d) Create the `ArrayList` with an initial capacity of 500,000 before filling it

<details>
<summary>Answer</summary>

- (a) ✅ `ArrayList.contains` runs in linear time, so the loop does about 200,000 × 500,000 comparisons in the worst case. `HashSet.contains` runs in constant time, assuming the hash function disperses the elements properly.[^arraylist][^hashset]
- (b) ❌ `LinkedList` still searches element by element, and the Java Tutorials note its constant factor is much worse than `ArrayList`'s.[^linkedlist][^tut-list]
- (c) ❌ Sorting does not change how `contains` works: it still compares elements one by one in linear time.[^arraylist][^list-sort]
- (d) ❌ The capacity only affects how often the internal array grows while elements are added; it does not change the cost of `contains`.[^arraylist]

```yaml
type: single
answer: a
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [collection-choice]
```

</details>

## `retry-store` Where to keep retries ordered by due time

A single worker thread receives retry tasks all the time, each with a due time, and several tasks can have the same due time. Between arrivals, the same thread always takes the task that is due first. Which collection fits best?

- (a) A `PriorityQueue<Task>` with a comparator on the due time
- (b) An `ArrayList<Task>` that is sorted with `List.sort` after every `add`
- (c) A `TreeSet<Task>` with a comparator on the due time
- (d) An `ArrayDeque<Task>`, adding at the tail and taking from the head

<details>
<summary>Answer</summary>

- (a) ✅ The head of a `PriorityQueue` is its least element under the comparator; `offer` and `poll` take O(log n) and `peek` constant time. Ties are broken arbitrarily, so add a sequence number to the comparator if equal due times must run in arrival order. If several threads shared the queue, the `PriorityQueue` Javadoc points to the thread-safe `PriorityBlockingQueue`.[^priorityqueue]
- (b) ❌ It works, but every add is followed by a sort of the whole list, which has to examine every element: far more work per task than O(log n).[^list-sort][^priorityqueue]
- (c) ❌ A `TreeSet` treats elements that its comparator considers equal as one element, so a second task with the same due time is silently not added.[^treeset][^comparator]
- (d) ❌ An `ArrayDeque` used as a queue is first-in-first-out: tasks come out in arrival order, not in due-time order.[^deque]

```yaml
type: single
answer: a
points: 2
level: middle
bloom: evaluate
difficulty: 3
themes: [collection-choice, queues-and-deques]
```

</details>

## `map-api-output` merge, getOrDefault and friends

What does this program print?

```java
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> fails = new TreeMap<>();
        for (String code : List.of("TIMEOUT", "DECLINED", "TIMEOUT", "TIMEOUT")) {
            fails.merge(code, 1, Integer::sum);
        }
        System.out.println(fails);
        System.out.println(fails.getOrDefault("FRAUD", 0) + " " + fails.get("FRAUD"));
        fails.putIfAbsent("DECLINED", 100);
        fails.computeIfAbsent("FRAUD", k -> 0);
        System.out.println(fails);
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
{DECLINED=1, TIMEOUT=3}
0 null
{DECLINED=1, FRAUD=0, TIMEOUT=3}
```

`merge` stores 1 for a new key and otherwise replaces the value with `Integer.sum(old, 1)`, which counts the codes.[^map-merge] `getOrDefault` returns the default because there is no mapping, while `get` returns `null`; neither adds a mapping.[^map-getordefault][^map-get] `putIfAbsent` does nothing for `DECLINED`, which already has a value, and `computeIfAbsent` stores the computed 0 for the absent `FRAUD`.[^map-putifabsent][^map-computeifabsent] A `TreeMap` prints its keys in sorted order.[^treemap]

```yaml
type: output
answer: |
  {DECLINED=1, TIMEOUT=3}
  0 null
  {DECLINED=1, FRAUD=0, TIMEOUT=3}
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [map-api]
```

</details>

## `treeset-comparator` 1,000 payments in, 812 out

In a code review you find:

```java
Set<Payment> byAmount = new TreeSet<>(Comparator.comparingLong(Payment::cents));
byAmount.addAll(todaysPayments);   // 1,000 distinct payments
report.print(byAmount);            // prints 812 payments
```

`Payment` is a record with the components `String id` and `long cents`. What is going on, and what is the fix?

- (a) The `TreeSet` decides duplicates with the comparator, so payments with equal amounts count as one element; add a tie-breaker such as `.thenComparing(Payment::id)`
- (b) `Payment`'s `equals` treats payments with equal amounts as equal; override `equals` to compare the ids too
- (c) `TreeSet` skips elements whose `hashCode` collides with an element already in the set; give `Payment` a better `hashCode`
- (d) `addAll` stops copying once the tree is full and has to rebalance; add the payments one by one with `add`

<details>
<summary>Answer</summary>

- (a) ✅ A `TreeSet` performs all element comparisons with its comparator, and two elements the comparator considers equal are, from the set's standpoint, equal. An ordering that is inconsistent with `equals` makes a sorted set violate the `Set` contract.[^treeset][^comparator]
- (b) ❌ A record's `equals` compares all its components, so two payments with different ids are not equal; and the `TreeSet` does not call `equals` to find duplicates anyway.[^record-equals][^treeset]
- (c) ❌ `TreeSet` does not use `hashCode`; it compares elements with its comparator.[^treeset]
- (d) ❌ There is no such limit: `TreeSet` grows with every element, and `addAll` adds all elements of the argument.[^treeset]

```yaml
type: single
answer: a
points: 3
level: middle
bloom: analyze
difficulty: 3
pool: interview
themes: [comparators, equals-compareto]
```

</details>

## `flaky-order-test` A test that fails intermittently

A unit test checks:

```java
assertEquals("[CAD, EUR, USD]", service.supportedCurrencies().toString());
```

`supportedCurrencies()` returns `Set.of("EUR", "USD", "CAD")`. The test fails intermittently, on developers' machines and on CI alike, always on the same JDK 17 build; rerunning it sometimes makes it pass. What is the cause, and what is the right fix?

- (a) The order of `Set.of` is unspecified and varies between JVM runs; compare the sets with `equals`
- (b) `toString` sorts the elements by the default locale, which differs between runs; fix the locale in the test setup
- (c) Another test running in parallel modifies the shared set; give each test its own copy of the set
- (d) `Set.of` keeps the order of its arguments only after the JIT has compiled it; warm the method up first

<details>
<summary>Answer</summary>

- (a) ✅ The iteration order of `Set.of` sets is unspecified and subject to change, and the JDK 17 implementation chooses a salt at startup so that the order varies between JVM runs. `Set.equals` does not depend on order.[^set-unmodifiable][^immutablecollections][^set-equals]
- (b) ❌ A collection's `toString` lists the elements in the order its iterator returns them; it does not sort, by locale or otherwise.[^abstractcollection-tostring]
- (c) ❌ The set returned by `Set.of` is unmodifiable: any attempt to modify it throws `UnsupportedOperationException`.[^set-unmodifiable]
- (d) ❌ `Set.of` never promises the order of its arguments; its order is unspecified, compiled or not.[^set-unmodifiable]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 3
themes: [iteration-order]
```

</details>

## `hashmap-capacity` A map that must never rehash

A map on Java 17 will hold at most 3,000 entries and must never be rehashed. Which constructor call does the rule in the `HashMap` Javadoc guarantee to meet that?

- (a) `new HashMap<>(3000)`
- (b) `new HashMap<>(3000, 1.0f)`
- (c) `new HashMap<>(2250)`
- (d) `new HashMap<>(4001)`

<details>
<summary>Answer</summary>

- (a) ❌ The argument is the capacity, not the number of entries. The Javadoc guarantees no rehash only if the initial capacity is greater than the maximum number of entries divided by the load factor: 3,000 / 0.75 = 4,000, and 3,000 is not greater.[^hashmap][^hashmap-ctor]
- (b) ❌ With load factor 1.0 the rule needs a capacity greater than 3,000 / 1.0 = 3,000; a capacity of exactly 3,000 does not meet it.[^hashmap]
- (c) ❌ 2,250 is 3,000 multiplied by the load factor; the rule divides by it and needs a capacity greater than 4,000.[^hashmap]
- (d) ✅ 4,001 is greater than 3,000 / 0.75 = 4,000 with the default load factor 0.75, so the rule applies. On Java 19 and later, `HashMap.newHashMap(3000)` creates a map sized for 3,000 mappings directly.[^hashmap][^hashmap-ctor][^hashmap-newhashmap]

```yaml
type: single
answer: d
points: 2
level: senior
bloom: apply
difficulty: 3
themes: [collection-choice, hash-tables]
```

</details>

## `lru-shared-cache` An LRU cache that fails under load

A rates service keeps an LRU cache: a subclass of `LinkedHashMap` created with `accessOrder = true` and a `removeEldestEntry` override. Fifty request threads call `cache.get(pair)` without any lock "because reads do not change the map"; a refresh job calls `put` once a minute inside a `synchronized` block. Under load, a metrics job that iterates over `cache.keySet()` sometimes fails with `ConcurrentModificationException`, and some lookups return wrong results. What is the cause?

- (a) In access order, `get` moves the entry, a structural modification; every call, `get` included, must hold the same lock
- (b) `removeEldestEntry` is called by `get`, so reads evict entries while the metrics job iterates; move eviction into the refresh job
- (c) The load factor 0.75 is too high for fifty concurrent threads; create the map with a load factor of 0.5 instead
- (d) `LinkedHashMap` iterators are weakly consistent snapshots, so the metrics job sees stale entries; copy the key set first

<details>
<summary>Answer</summary>

- (a) ✅ The `LinkedHashMap` Javadoc: "In access-ordered linked hash maps, merely querying the map with `get` is a structural modification", and a map modified structurally by any of several threads must be synchronized externally. The fail-fast iterator of the metrics job detects the modifications on a best-effort basis. A synchronized wrapper or one shared lock fixes it; a concurrent cache is the alternative when one lock becomes a bottleneck.[^linkedhashmap][^concurrent]
- (b) ❌ `removeEldestEntry` is invoked by `put` and `putAll` after inserting a new entry, not by `get`.[^linkedhashmap-removeeldest]
- (c) ❌ The load factor controls how full the table gets before it is rehashed; it has nothing to do with thread safety.[^hashmap]
- (d) ❌ `LinkedHashMap`'s collection-view iterators are fail-fast, not weakly consistent; weakly consistent iterators belong to the concurrent collections.[^linkedhashmap][^concurrent]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 4
themes: [collection-thread-safety, map-api]
```

</details>

## `size-million-map` A million balances in a hot path

An interviewer asks: "A hot path keeps about a million account ids mapped to balances in a `HashMap<Long, Long>`. How do you create the map, what does it cost in memory, and what would you check before and after a change?" Answer as you would in the interview, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** I would size it up front. `new HashMap<>(1_000_000)` sets the capacity, not the number of entries; the Javadoc guarantees no rehash only if the initial capacity is greater than the number of entries divided by the load factor, so with 0.75 I pass more than 1,333,333, or on Java 19+ call `HashMap.newHashMap(1_000_000)`. I would not oversize it much, because iteration takes time proportional to capacity plus size. Memory: every key and value is a boxed `Long` object, and every mapping is an entry object; on JDK 17 with default settings a `Long` takes about 24 bytes, and a `HashSet<Long>` of a million values allocated about 73 MB. If the map is shared between threads, a plain `HashMap` is not enough: `ConcurrentHashMap` or a lock. I would measure instead of guessing: an allocation counter in a test, and `jcmd <pid> GC.class_histogram` on the running service.[^hashmap][^hashmap-newhashmap][^hashset][^concurrent][^jcmd][^threadmxbean]

Your answer covered:

- [i1] Initial capacity above n / load factor (about 1,333,334 here), or `HashMap.newHashMap(n)` on Java 19+, because the constructor argument is a capacity
- [i2] Not oversizing: iteration is proportional to capacity plus size
- [i3] Boxing: keys and values are `Long` objects, plus an entry object per mapping
- [i4] Measuring with an allocation counter or a class histogram rather than guessing
- [i5] Thread safety: a shared map needs `ConcurrentHashMap` or external locking

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: senior
bloom: evaluate
difficulty: 4
pool: interview
themes: [hash-tables, memory-footprint, boxing]
```

</details>

## `shared-hashmap-race` Lost updates without an exception

A payment service keeps `Map<String, Status> statusById = new HashMap<>()` in a singleton. Request threads call `put` and `get` on it concurrently, without locks. Load tests never showed a `ConcurrentModificationException`, but in production some status updates are lost and some `get` calls return `null` for ids that were stored. What is going on, and what do you change?

- (a) Unsynchronized concurrent modification of a `HashMap` has undefined results, and checks for it are best-effort; use a `ConcurrentHashMap`
- (b) `HashMap` is thread-safe as long as different threads write different keys, so some ids must collide; use UUIDs as keys
- (c) The `Status` enum's `hashCode` changes from one thread to another; store `status.name()` in the map instead
- (d) Readers see writes in progress; give the readers `Collections.unmodifiableMap(statusById)` and keep the original for writers

<details>
<summary>Answer</summary>

- (a) ✅ The `HashMap` Javadoc requires external synchronization when several threads access a map and at least one modifies it structurally, and the `Collection` documentation says undefined behavior may result otherwise. `ConcurrentModificationException` is thrown only on a best-effort basis, so its absence proves nothing. The `java.util.concurrent` documentation recommends `ConcurrentHashMap` over a synchronized `HashMap` when many threads access it; guarding every access with one lock would also be correct.[^hashmap][^collection][^cme][^concurrent]
- (b) ❌ The requirement applies whenever several threads access the map and at least one modifies it structurally; adding new keys is a structural modification, whichever keys they are.[^hashmap]
- (c) ❌ The keys here are the `String` ids; the `Status` values are stored as map values, whose hash codes a `HashMap` does not use for lookup. The missing synchronization is enough to explain the symptoms.[^hashmap]
- (d) ❌ An unmodifiable view delegates reads to the backing map, so the readers still read the map while writers change it, without any synchronization.[^collection-unmodview]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 3
themes: [collection-thread-safety]
```

</details>

## `defensive-copy` A signed batch that changed afterwards

```java
public final class Batch {
    private final List<Payment> payments;

    public Batch(List<Payment> payments) {
        this.payments = Collections.unmodifiableList(payments);
    }

    public List<Payment> payments() { return payments; }
}
```

`Payment` is a record with `String` and `long` components. A caller fills an `ArrayList`, creates a `Batch`, computes a signature over `batch.payments()`, and then keeps adding to the same `ArrayList` for the next batch. Later, checking the signature of the first batch fails. Why, and what is the fix?

- (a) `unmodifiableList` returns a view that reads through to the caller's list, so the batch shows the new payments; copy the argument with `List.copyOf` in the constructor
- (b) `unmodifiableList` copies the list lazily, on the first read, which happened after the caller added more payments; read the list once in the constructor to force the copy
- (c) The `Payment` records are mutable, so their contents changed; make `Payment` a final class with private fields
- (d) The `payments` field is not `final`, so it was reassigned; declare it `final`

<details>
<summary>Answer</summary>

- (a) ✅ An unmodifiable view delegates reads to its backing collection, and changes to the backing collection are visible through it. `List.copyOf` returns an unmodifiable list that does not reflect later changes to its source; it also throws `NullPointerException` if the argument contains `null`.[^collection-unmodview][^list-copyof]
- (b) ❌ The method returns a view; it never copies. Reading it in the constructor changes nothing.[^collection-unmodview]
- (c) ❌ A record's fields are `private final`, and `String` and `long` components cannot be changed; the elements did not change, the list did.[^record-fields]
- (d) ❌ The field is already `final`; `final` stops reassignment of the field, not changes to the list it refers to.[^collection-unmodview]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 3
themes: [defensive-copying, unmodifiable-collections]
```

</details>

[^coll-overview]: [Collections Framework Overview (Java SE 21)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/doc-files/coll-overview.html)
[^collection]: [Collection (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html)
[^collection-unmodview]: [Collection (Java SE 21 API): Unmodifiable View Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#unmodview)
[^collection-removeif]: [Collection.removeIf (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#removeIf(java.util.function.Predicate))
[^abstractcollection-tostring]: [AbstractCollection.toString (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/AbstractCollection.html#toString())
[^iterator-remove]: [Iterator.remove (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Iterator.html#remove())
[^list]: [List (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html)
[^list-unmodifiable]: [List (Java SE 21 API): Unmodifiable Lists](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#unmodifiable)
[^list-copyof]: [List.copyOf (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#copyOf(java.util.Collection))
[^list-remove-int]: [List.remove(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#remove(int))
[^list-remove-object]: [List.remove(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#remove(java.lang.Object))
[^list-sort]: [List.sort (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#sort(java.util.Comparator))
[^set]: [Set (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Set.html)
[^set-equals]: [Set.equals (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Set.html#equals(java.lang.Object))
[^set-unmodifiable]: [Set (Java SE 21 API): Unmodifiable Sets](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Set.html#unmodifiable)
[^map]: [Map (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html)
[^map-get]: [Map.get (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#get(java.lang.Object))
[^map-entryset]: [Map.entrySet (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#entrySet())
[^map-unmodifiable]: [Map (Java SE 21 API): Unmodifiable Maps](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#unmodifiable)
[^map-getordefault]: [Map.getOrDefault (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#getOrDefault(java.lang.Object,V))
[^map-putifabsent]: [Map.putIfAbsent (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#putIfAbsent(K,V))
[^map-computeifabsent]: [Map.computeIfAbsent (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#computeIfAbsent(K,java.util.function.Function))
[^map-merge]: [Map.merge (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#merge(K,V,java.util.function.BiFunction))
[^queue]: [Queue (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Queue.html)
[^deque]: [Deque (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Deque.html)
[^arraylist]: [ArrayList (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html)
[^arraylist-ctor]: [ArrayList(Collection) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html#%3Cinit%3E(java.util.Collection))
[^arraylist-failfast]: [ArrayList (Java SE 21 API): fail-fast iterators](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html#fail-fast)
[^arraylist-source]: [OpenJDK jdk17u, `ArrayList.java`: `Itr.hasNext`, `Itr.next`, `checkForComodification`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ArrayList.java)
[^linkedlist]: [LinkedList (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedList.html)
[^hashset]: [HashSet (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html)
[^linkedhashset]: [LinkedHashSet (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashSet.html)
[^treeset]: [TreeSet (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeSet.html)
[^hashmap]: [HashMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)
[^hashmap-ctor]: [HashMap(int) constructor (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html#%3Cinit%3E(int))
[^hashmap-newhashmap]: [HashMap.newHashMap (Java SE 21 API; since 19)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html#newHashMap(int))
[^linkedhashmap]: [LinkedHashMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html)
[^linkedhashmap-removeeldest]: [LinkedHashMap.removeEldestEntry (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html#removeEldestEntry(java.util.Map.Entry))
[^treemap]: [TreeMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html)
[^priorityqueue]: [PriorityQueue (Java SE 21 API): class description and implementation note](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html)
[^cme]: [ConcurrentModificationException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ConcurrentModificationException.html)
[^comparator]: [Comparator (Java SE 21 API): consistent with equals](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html)
[^record-equals]: [Record.equals (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#equals(java.lang.Object))
[^record-fields]: [Java Language Specification, Java SE 21, §8.10.3 Record Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.3)
[^immutablecollections]: [OpenJDK jdk17u, `ImmutableCollections.java`: `SALT32L`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ImmutableCollections.java)
[^concurrent]: [Package java.util.concurrent (Java SE 21 API): Concurrent Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html#concurrent-collections-heading)
[^jcmd]: [JDK 21 Tool Specifications: jcmd, `GC.class_histogram`](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html)
[^threadmxbean]: [com.sun.management.ThreadMXBean.getCurrentThreadAllocatedBytes() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html#getCurrentThreadAllocatedBytes())
[^jls-14-14-2]: [Java Language Specification, Java SE 21, §14.14.2 The enhanced for statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.14.2)
[^jls-15-12-2]: [Java Language Specification, Java SE 21, §15.12.2 Compile-Time Step 2: Determine Method Signature](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.2)
[^tut-list]: [The Java Tutorials: List Implementations](https://docs.oracle.com/javase/tutorial/collections/implementations/list.html)
[^tut-set]: [The Java Tutorials: Set Implementations](https://docs.oracle.com/javase/tutorial/collections/implementations/set.html)
[^tut-map]: [The Java Tutorials: Map Implementations](https://docs.oracle.com/javase/tutorial/collections/implementations/map.html)
