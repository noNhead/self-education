---
id: java.core-apis.collections
title: "Collections: List, Set, Map and Queue"
lang: en
track: Dev/Java
module: 03-core-apis
order: 30
level: junior
levels: [junior, middle, senior]
interview_relevance: high
optional: false
outcomes:
  junior:
    - "Name the main collection interfaces and implementations and say what each one guarantees about order, duplicates and null"
    - "Use lists, sets, maps and queues for everyday tasks and iterate over them with for-each"
    - "Use unmodifiable collections created with List.of, Set.of and Map.of"
  middle:
    - "Choose a collection by its behavior and its documented cost"
    - "Iterate and modify collections safely: fail-fast iterators, Iterator.remove, removeIf and the remove(int) trap"
    - "Use the Map API (getOrDefault, merge, computeIfAbsent, entrySet) and sort with Comparator"
  senior:
    - "Estimate the memory and allocation cost of a collection choice and size a HashMap from its documented load factor"
    - "Keep iteration order, defensive copies and thread safety correct at API boundaries and in tests"
    - "Build a deduplication set, an LRU cache and a retry queue from JDK collections, and defend the trade-offs"
prerequisites:
  - java.basics.arrays
  - java.oop.interfaces-and-abstract-classes
  - java.oop.equals-hashcode-tostring
tags: [collections, list, set, map, queue, iterator, comparator, hashmap]
applies_to: "Java SE 17+ (examples run on JDK 17 HotSpot; API references are Java SE 21; Java 21 additions are labelled)"
estimated_minutes: 35
sources:
  - id: jdk21-collection-interfaces
    title: "Java SE 21 API: Collection, List, Set, SortedSet, NavigableSet, Map, Queue, Deque, Iterable, Iterator"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html
    tier: 1
  - id: jdk21-collection-classes
    title: "Java SE 21 API: ArrayList, LinkedList, HashSet, LinkedHashSet, TreeSet, HashMap, LinkedHashMap, TreeMap, ArrayDeque, PriorityQueue, Stack"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html
    tier: 1
  - id: jdk21-special-maps
    title: "Java SE 21 API: EnumMap, EnumSet, IdentityHashMap, WeakHashMap"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/EnumMap.html
    tier: 1
  - id: jdk21-utilities
    title: "Java SE 21 API: Collections, Arrays, Comparator, Comparable, ConcurrentModificationException"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html
    tier: 1
  - id: jdk21-sequenced
    title: "Java SE 21 API: SequencedCollection, SequencedMap"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/SequencedCollection.html
    tier: 1
  - id: jdk17-api
    title: "Java SE 17 API: List, Deque (hierarchy before Java 21)"
    url: https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/List.html
    tier: 1
  - id: jdk21-coll-overview
    title: "Java SE 21: Collections Framework Overview"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/doc-files/coll-overview.html
    tier: 1
  - id: jdk21-concurrent
    title: "Java SE 21 API: package java.util.concurrent (Concurrent Collections), ConcurrentHashMap, DelayQueue"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html
    tier: 1
  - id: jdk21-threadmxbean
    title: "Java SE 21 API: com.sun.management.ThreadMXBean"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html
    tier: 1
  - id: jdk21-jcmd
    title: "JDK 21 Tool Specifications: jcmd"
    url: https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html
    tier: 1
  - id: jls-21-ch4
    title: "The Java Language Specification, Java SE 21: §4.5 Parameterized Types"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.5
    tier: 1
  - id: jls-21-ch14
    title: "The Java Language Specification, Java SE 21: §14.14.2 The enhanced for statement"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.14.2
    tier: 1
  - id: jls-21-ch15
    title: "The Java Language Specification, Java SE 21: §15.12.2 Compile-Time Step 2"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.2
    tier: 1
  - id: jep-431
    title: "JEP 431: Sequenced Collections"
    url: https://openjdk.org/jeps/431
    tier: 1
  - id: jdk17u-source
    title: "OpenJDK jdk17u source: ArrayList.java, ImmutableCollections.java, Collections.java"
    url: https://github.com/openjdk/jdk17u/tree/master/src/java.base/share/classes/java/util
    tier: 1
  - id: java-tutorial-collections
    title: "The Java Tutorials: Collections trail (Interfaces: Set; Implementations: List, Set, Map)"
    url: https://docs.oracle.com/javase/tutorial/collections/implementations/index.html
    tier: 1
verification:
  status: verified
  checked_at: 2026-10-30
  checked_by: [verify-content]
---

# Collections: List, Set, Map and Queue

> **Why it matters:** almost every Java method that handles more than one value takes or returns a collection: the payments in a batch, the balances by account, the retries waiting to run. A junior must pick a list, a set or a map and use it without surprises. A middle developer is asked why a loop threw `ConcurrentModificationException` and which map to choose. A senior engineer meets collections in heap histograms, in flaky tests that depend on `HashMap` order, in caches and in race conditions.

## TL;DR

- The framework has two families: `Collection` (with `List`, `Set` and `Queue`/`Deque`) and `Map`, which is not a `Collection` but offers collection views of its keys, values and entries.[^coll-overview][^map]
- A `List` keeps elements by index and allows duplicates; a `Set` holds no two equal elements; a `Map` holds at most one value per key; a `Queue` hands out elements from its head. The implementation decides the order: `HashSet` and `HashMap` guarantee none, `LinkedHash…` keep insertion order, `Tree…` keep sorted order.[^list][^set][^map][^queue][^hashmap][^linkedhashmap][^treemap]
- The Javadoc documents the costs: `ArrayList.get` is constant time, `HashMap.get` is constant time if the hash function disperses keys well, `TreeMap.get` is guaranteed log(n), `LinkedList` walks the list for an index.[^arraylist][^hashmap][^treemap][^linkedlist]
- Modifying a collection while a for-each loop iterates over it usually throws `ConcurrentModificationException`, but only on a best-effort basis. Remove through `Iterator.remove` or `removeIf`.[^arraylist-failfast][^iterator-remove][^collection-removeif]
- `List.of`, `Set.of` and `Map.of` create unmodifiable collections that reject `null`; the iteration order of `Set.of` and `Map.of` is unspecified, and on JDK 17 it changes from one JVM run to the next.[^list-unmodifiable][^set-unmodifiable][^immutablecollections]
- None of the general-purpose implementations is thread-safe: share them between threads only with external locking, a synchronized wrapper or a concurrent collection.[^coll-overview][^collection][^concurrent]

## Junior: the collection types and what they guarantee

### The map of the framework

A **collection** is an object that groups other objects, its **elements**. `Collection` is the root interface; the JDK has no direct implementation of it, only of more specific interfaces such as `List` and `Set`.[^collection] `Collection` extends `Iterable`, and that is what lets a collection be the target of a for-each loop.[^iterable] `Map` and its subinterfaces are a second family: they are "not true collections", but have collection-view operations.[^coll-overview]

The diagram shows the core interfaces as they are in Java 17. The arrows point from a subinterface to the interface it extends; `Map` has no arrow to `Collection`.[^coll-overview][^list-17][^deque-17]

```mermaid
classDiagram
  Iterable~E~ <|-- Collection~E~
  Collection~E~ <|-- List~E~
  Collection~E~ <|-- Set~E~
  Collection~E~ <|-- Queue~E~
  Set~E~ <|-- SortedSet~E~
  SortedSet~E~ <|-- NavigableSet~E~
  Queue~E~ <|-- Deque~E~
  Map~K,V~ <|-- SortedMap~K,V~
  SortedMap~K,V~ <|-- NavigableMap~K,V~
```

Java 21 adds three interfaces for collections with a defined order, `SequencedCollection`, `SequencedSet` and `SequencedMap`, and fits them into this hierarchy; the middle layer shows what they add.[^jep431]

What each interface promises:

- **`List`**: an ordered collection with access by integer index, starting at 0. Lists typically allow duplicates.[^list]
- **`Set`**: no two elements `e1` and `e2` with `e1.equals(e2)`, and at most one `null`.[^set] `SortedSet` (and its subinterface `NavigableSet`) keeps the elements in a total ordering.[^sortedset]
- **`Queue`**: holds elements prior to processing. Queues typically, but not necessarily, order elements first-in-first-out; whatever the order, the head is the element `remove()` or `poll()` would take.[^queue]
- **`Deque`**: a double-ended queue, with insertion and removal at both ends. It works as a FIFO queue and as a LIFO stack.[^deque]
- **`Map`**: maps keys to values. A map cannot contain duplicate keys, and each key maps to at most one value.[^map]

Write variables and parameters with the interface type (`List<String> ids = new ArrayList<>()`), so the implementation can change by changing only the constructor call, which the Java Tutorials call "a strongly recommended programming practice";[^tut-interfaces] [Interfaces and abstract classes](../../02-oop/interfaces-and-abstract-classes/) explains why. `List<String>` is a parameterized type, and `String` is its type argument: the list holds `String` elements.[^jls-4-5] How such types work is the topic of [Generics](../../03-core-apis/generics/).

### The implementations you will use

The Collections Framework overview lists the general-purpose implementations by data structure: hash table (`HashSet`, `HashMap`), resizable array (`ArrayList`, `ArrayDeque`), balanced tree (`TreeSet`, `TreeMap`), linked list (`LinkedList`) and hash table plus linked list (`LinkedHashSet`, `LinkedHashMap`).[^coll-overview] With `PriorityQueue`, these are the classes this lesson covers. What each one guarantees:

| Class | Interfaces | Iteration order | Duplicates | `null` |
|-------|-----------|-----------------|------------|--------|
| `ArrayList` | `List` | by index | yes | allowed[^arraylist] |
| `LinkedList` | `List`, `Deque` | by index | yes | allowed[^linkedlist] |
| `HashSet` | `Set` | no guarantee, may change over time[^hashset] | no | one `null`[^hashset] |
| `LinkedHashSet` | `Set` | insertion order[^linkedhashset] | no | allowed[^linkedhashset] |
| `TreeSet` | `NavigableSet` | sorted: natural ordering or a `Comparator`[^treeset] | no | not with natural ordering[^treeset-add] |
| `HashMap` | `Map` | no guarantee, may change over time[^hashmap] | keys unique | `null` key and `null` values[^hashmap] |
| `LinkedHashMap` | `Map` | insertion order, or access order[^linkedhashmap] | keys unique | allowed[^linkedhashmap] |
| `TreeMap` | `NavigableMap` | sorted by key[^treemap] | keys unique | no `null` key with natural ordering[^treemap-put] |
| `ArrayDeque` | `Deque` | head to tail | yes[^arraydeque-occurrence] | not allowed[^arraydeque] |
| `PriorityQueue` | `Queue` | head is the least element; the iterator has no particular order[^priorityqueue] | yes[^priorityqueue-remove] | not allowed[^priorityqueue] |

### Lists

`ArrayList` is a resizable-array implementation of `List`, and the [Arrays](../../01-basics/arrays/) lesson compares it with a plain array.[^arraylist] The Java Tutorials say that most of the time you will use `ArrayList` rather than `LinkedList`.[^tut-list] The basic operations:

```java title="ListBasics.java"
import java.util.ArrayList;
import java.util.List;

public class ListBasics {
    public static void main(String[] args) {
        List<String> payments = new ArrayList<>();
        payments.add("P-1");
        payments.add("P-2");
        payments.add("P-1");                 // duplicates are allowed
        payments.add(0, "P-0");              // insert at index 0
        System.out.println(payments + " size=" + payments.size());

        System.out.println(payments.get(1));            // by index, from 0
        payments.set(1, "P-1a");                         // replace
        System.out.println(payments.indexOf("P-1") + " " + payments.contains("P-9"));
        payments.remove("P-1");                          // first occurrence
        System.out.println(payments);

        for (String id : payments) {                     // for-each, in list order
            System.out.print(id + ";");
        }
        System.out.println();
    }
}
```

Output:

```text
[P-0, P-1, P-2, P-1] size=4
P-1
3 false
[P-0, P-1a, P-2]
P-0;P-1a;P-2;
```

`add(0, …)` shifts the element at that position and the ones after it to the right, `set` replaces an element, and `remove(Object)` removes the first element equal to its argument.[^list-add-index][^list-set][^list-remove-object] `contains` and `indexOf` compare with `equals`,[^collection][^list-indexof] so a list of your own objects needs a correct `equals`: see [equals, hashCode and toString](../../02-oop/equals-hashcode-tostring/).

### Sets

A set answers "have I seen this?" and drops duplicates. The three general-purpose implementations differ above all in iteration order, and in cost:[^tut-set]

```java title="SetBasics.java"
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.TreeSet;

public class SetBasics {
    public static void main(String[] args) {
        List<String> incoming = List.of("USD", "EUR", "USD", "GBP", "EUR");

        Set<String> hash = new HashSet<>(incoming);
        System.out.println(hash.size() + " " + hash.contains("GBP"));
        System.out.println(hash.add("USD") + " " + hash.add("CHF"));   // false: already there

        Set<String> linked = new LinkedHashSet<>(incoming);
        System.out.println(linked);                  // first-insertion order

        Set<String> sorted = new TreeSet<>(incoming);
        System.out.println(sorted);                  // natural (alphabetical) order
    }
}
```

Output:

```text
3 true
false true
[USD, EUR, GBP]
[EUR, GBP, USD]
```

`add` returns `false` when the element is already in the set.[^set-add] The program does not print the `HashSet` itself: it guarantees no iteration order, so code must not depend on the one it shows.[^hashset] `LinkedHashSet` iterates in insertion order, and adding an element that is already there does not move it.[^linkedhashset] `TreeSet` sorts by natural ordering or by a `Comparator`.[^treeset] Hash-based sets find elements through `hashCode` and `equals`; what happens when those are wrong is in [equals, hashCode and toString](../../02-oop/equals-hashcode-tostring/).

### Maps

A map stores values by key: balances by account, rates by currency pair.

```java title="MapBasics.java"
import java.util.HashMap;
import java.util.Map;
import java.util.TreeMap;

public class MapBasics {
    public static void main(String[] args) {
        Map<String, Long> balances = new HashMap<>();    // account -> cents
        balances.put("ACC-2", 5_000L);
        balances.put("ACC-1", 12_000L);
        Long old = balances.put("ACC-2", 7_500L);        // same key: value replaced
        System.out.println(old + " " + balances.get("ACC-2") + " " + balances.size());
        System.out.println(balances.get("ACC-9") + " " + balances.containsKey("ACC-9"));

        Map<String, Long> sorted = new TreeMap<>(balances);
        for (Map.Entry<String, Long> e : sorted.entrySet()) {
            System.out.println(e.getKey() + " -> " + e.getValue());
        }
        balances.remove("ACC-1");
        System.out.println(balances);
    }
}
```

Output:

```text
5000 7500 2
null false
ACC-1 -> 12000
ACC-2 -> 7500
{ACC-2=7500}
```

`put` with an existing key replaces the value and returns the previous one; `get` returns `null` when there is no mapping.[^map-put][^map-get] A `HashMap` may also map a key to `null`,[^hashmap] so a `null` from `get` does not tell the two cases apart: `containsKey` does.[^map-get] A `Map` is iterated through one of its three views, `keySet()`, `values()` or `entrySet()`; the order is the order of those views' iterators.[^map] `TreeMap` keeps keys sorted, `LinkedHashMap` keeps insertion order, `HashMap` promises no order.[^treemap][^linkedhashmap][^hashmap] `EnumMap` is the map for enum keys (senior layer).

### Queues and stacks

```java title="QueueBasics.java"
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.PriorityQueue;
import java.util.Queue;

public class QueueBasics {
    public static void main(String[] args) {
        Queue<String> fifo = new ArrayDeque<>();
        fifo.offer("first");
        fifo.offer("second");
        System.out.println(fifo.poll() + " " + fifo.peek() + " " + fifo.size());

        Deque<String> stack = new ArrayDeque<>();
        stack.push("a");
        stack.push("b");
        System.out.println(stack.pop() + " " + stack.pop() + " " + stack.poll());

        Queue<Integer> byPriority = new PriorityQueue<>();
        for (int n : new int[] {5, 1, 4, 2, 3}) {
            byPriority.offer(n);
        }
        System.out.println(byPriority);              // internal order, not sorted
        StringBuilder out = new StringBuilder();
        while (!byPriority.isEmpty()) {
            out.append(byPriority.poll()).append(' '); // always the least element
        }
        System.out.println(out.toString().trim());
    }
}
```

Output on JDK 17:

```text
first second 1
b a null
[1, 2, 4, 5, 3]
1 2 3 4 5
```

Each `Queue` operation has two forms: `add`, `remove`, `element` throw an exception when they fail, `offer`, `poll`, `peek` return a special value (`false` or `null`).[^queue] `poll` on the empty stack returned `null`. Used as a stack, a `Deque` pushes and pops at its head.[^deque] The `Deque` documentation says it should be used in preference to the legacy `Stack` class, and `ArrayDeque` is likely to be faster than `Stack` as a stack and than `LinkedList` as a queue.[^deque][^arraydeque] A `PriorityQueue` always hands out its least element first, but its iterator, and so its `toString`, is not guaranteed to follow any order:[^priorityqueue] the third line shows the internal order on JDK 17. [Stacks, queues and heaps](../../04-algorithms/stacks-queues-heaps/) uses these classes in algorithms.

### For-each and the unmodifiable factories

The enhanced `for` statement works on arrays and on any `Iterable`; for an `Iterable`, the compiler turns it into a loop over `iterator()`.[^jls-14-14-2] That detail explains the middle layer's first pitfall.

`List.of`, `Set.of` and `Map.of` (since Java 9) create small **unmodifiable** collections in one expression:[^list-unmodifiable][^set-unmodifiable][^map-unmodifiable]

```java title="Factories.java"
import java.util.List;
import java.util.Map;
import java.util.Set;

public class Factories {
    static void attempt(String label, Runnable action) {
        try {
            action.run();
            System.out.println(label + ": ok");
        } catch (RuntimeException e) {
            System.out.println(label + ": " + e.getClass().getSimpleName());
        }
    }

    public static void main(String[] args) {
        List<String> currencies = List.of("EUR", "USD");
        Set<String> blocked = Set.of("XXX", "XTS");
        Map<String, Integer> decimals = Map.of("EUR", 2, "JPY", 0);
        System.out.println(currencies.get(1) + " " + blocked.contains("XTS") + " " + decimals.get("JPY"));

        attempt("List.of add", () -> currencies.add("GBP"));
        attempt("Map.of put", () -> decimals.put("GBP", 2));
        attempt("List.of with null", () -> List.of("EUR", null));
        attempt("Set.of duplicate", () -> Set.of("EUR", "EUR"));
        attempt("Map.of duplicate key", () -> Map.of("EUR", 2, "EUR", 3));
    }
}
```

Output:

```text
USD true 0
List.of add: UnsupportedOperationException
Map.of put: UnsupportedOperationException
List.of with null: NullPointerException
Set.of duplicate: IllegalArgumentException
Map.of duplicate key: IllegalArgumentException
```

The rules, from the `List`, `Set` and `Map` documentation:[^list-unmodifiable][^set-unmodifiable][^map-unmodifiable]

- Every mutator method throws `UnsupportedOperationException`.[^list-unmodifiable][^map-unmodifiable]
- `null` elements, keys and values are rejected with `NullPointerException`.[^list-unmodifiable][^map-unmodifiable]
- `Set.of` and `Map.of` reject duplicate elements or keys with `IllegalArgumentException`.[^set-unmodifiable][^map-unmodifiable]
- `List.of` keeps the order of its arguments; the iteration order of `Set.of` and `Map.of` is unspecified and subject to change.[^list-unmodifiable][^set-unmodifiable][^map-unmodifiable]

`Map.of` takes up to ten key-value pairs; for more, `Map.ofEntries` takes `Map.entry(k, v)` pairs.[^map-of] These collections are unmodifiable, which is not the same as immutable: their elements can still be mutable objects. [Immutable objects](../../02-oop/immutability/) compares them with `List.copyOf` and `Collections.unmodifiableList`.[^collection-unmodifiable]

## Middle: choosing, iterating and modifying safely

### What the documentation promises about cost

The Javadoc of each class states its performance guarantees. How the classes achieve them (array growth, hash buckets, red-black trees) is in [How HashMap, ArrayList and TreeMap work](../../03-core-apis/collections-internals/).

| Class | Documented cost |
|-------|-----------------|
| `ArrayList` | `size`, `isEmpty`, `get`, `set`, `iterator` in constant time; `add` in amortized constant time (adding n elements takes O(n)); the other operations in linear time, roughly speaking[^arraylist] |
| `LinkedList` | operations that index into the list traverse it from the beginning or the end, whichever is closer[^linkedlist] |
| `HashMap`, `HashSet` | `get`/`put` (`add`, `remove`, `contains`) in constant time, assuming the hash function disperses the elements properly among the buckets; iteration in time proportional to capacity plus size[^hashmap][^hashset] |
| `LinkedHashMap`, `LinkedHashSet` | basic operations in constant time, likely slightly slower than `HashMap`; iteration proportional to the size only[^linkedhashmap][^linkedhashset] |
| `TreeMap`, `TreeSet` | guaranteed log(n) for `containsKey`, `get`, `put`, `remove` (`add`, `remove`, `contains`)[^treemap][^treeset] |
| `ArrayDeque` | most operations in amortized constant time; `remove(Object)`, `contains`, `iterator.remove()` and bulk operations in linear time[^arraydeque] |
| `PriorityQueue` | O(log n) for `offer`, `poll`, `remove()`, `add`; linear for `remove(Object)` and `contains`; constant for `peek`, `element`, `size` (implementation note)[^priorityqueue] |

Three consequences that come up in code review:

- `list.get(i)` in a loop is fine for `ArrayList` and slow for `LinkedList`. The `List` documentation itself says iterating is typically preferable to indexing when the caller does not know the implementation.[^list]
- `contains` on an `ArrayList` runs in linear time,[^arraylist] so checking membership in a large list inside a loop costs time proportional to the product of the two sizes. Put the values to check in a `HashSet` first.
- "Constant time" for hash-based collections assumes a good `hashCode`. The `HashMap` Javadoc warns that many keys with the same `hashCode()` are a sure way to slow down any hash table.[^hashmap]

### Choosing a collection

The flowchart turns the guarantees into questions: whether you look values up by a key, whether elements must be unique, and which order you need. It follows the Java Tutorials' advice on the general-purpose implementations and the class documentation above.[^tut-set][^tut-map][^tut-list][^deque][^priorityqueue]

```mermaid
flowchart TD
  start{"Look values up by a key?"} -->|"yes"| korder{"Key order?"}
  korder -->|"none"| hm["HashMap"]
  korder -->|"insertion or access"| lhm["LinkedHashMap"]
  korder -->|"sorted"| tm["TreeMap"]
  start -->|"no"| uniq{"Unique elements?"}
  uniq -->|"yes"| sorder{"Order?"}
  sorder -->|"none"| hs["HashSet"]
  sorder -->|"insertion"| lhs["LinkedHashSet"]
  sorder -->|"sorted"| ts["TreeSet"]
  uniq -->|"no"| access{"How are elements taken?"}
  access -->|"by index or in order"| al["ArrayList"]
  access -->|"from the ends"| ad["ArrayDeque"]
  access -->|"least first"| pq["PriorityQueue"]
```

For enum keys or enum elements, `EnumMap` and `EnumSet` are the specialized implementations, likely faster than their hash-based counterparts (senior layer).[^enummap][^enumset] The Java Tutorials put the default choices plainly: "It's a fair bet that you'll end up using `HashSet` most of the time"; for maps, `HashMap` for maximum speed when iteration order does not matter, `TreeMap` for sorted keys, `LinkedHashMap` for near-`HashMap` performance with insertion order.[^tut-set][^tut-map]

### Fail-fast iterators and ConcurrentModificationException

The iterators of `ArrayList`, `HashMap` and the other general-purpose classes are **fail-fast**: if the collection is structurally modified after the iterator is created, in any way except through the iterator's own methods, the iterator throws `ConcurrentModificationException`.[^arraylist-failfast][^hashmap] A structural modification adds or deletes elements; setting the value of an element is not one.[^arraylist] Despite the name, one thread is enough:[^cme]

```java title="Removal.java"
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;

public class Removal {
    public static void main(String[] args) {
        List<String> ids = new ArrayList<>(List.of("ok-1", "bad-1", "ok-2", "bad-2"));
        try {
            for (String id : ids) {
                if (id.startsWith("bad")) ids.remove(id);    // modifies the list directly
            }
        } catch (RuntimeException e) {
            System.out.println("for-each: " + e.getClass().getSimpleName() + " " + ids);
        }

        List<String> three = new ArrayList<>(List.of("ok-1", "bad-1", "bad-2"));
        for (String id : three) {
            if (id.startsWith("bad")) three.remove(id);  // removes the second-to-last element
        }
        System.out.println("no exception, but: " + three);

        List<String> safe = new ArrayList<>(List.of("ok-1", "bad-1", "ok-2", "bad-2"));
        for (Iterator<String> it = safe.iterator(); it.hasNext(); ) {
            if (it.next().startsWith("bad")) it.remove();  // removes through the iterator
        }
        List<String> shorter = new ArrayList<>(List.of("ok-1", "bad-1", "ok-2", "bad-2"));
        shorter.removeIf(id -> id.startsWith("bad"));
        System.out.println(safe + " " + shorter);
    }
}
```

Output on JDK 17:

```text
for-each: ConcurrentModificationException [ok-1, ok-2, bad-2]
no exception, but: [ok-1, bad-2]
[ok-1, ok-2] [ok-1, ok-2]
```

Read it line by line:

- The for-each loop calls `iterator()` and then `hasNext()` and `next()` on each pass.[^jls-14-14-2] After `ids.remove("bad-1")`, the next call to `next()` saw that the list had changed and threw.[^arraylist-failfast][^arraylist-source]
- The second loop removed the second-to-last element. In the JDK 17 source, `hasNext()` only compares the cursor with the current size, and the check that throws is in `next()`;[^arraylist-source] after the removal `hasNext()` returned `false`, so the loop ended quietly and never looked at `bad-2`. This is why the documentation says fail-fast behavior "cannot be guaranteed": iterators throw on a best-effort basis, and it would be wrong to write a program that depends on the exception for its correctness. Use it only to detect bugs.[^arraylist-failfast][^cme]
- `Iterator.remove()` removes the last element returned by `next()`, and may be called once per call to `next()`.[^iterator-remove] `removeIf` (Java 8+) removes every element that matches a predicate; its default implementation uses the iterator's `remove`.[^collection-removeif] For a map, apply the same tools to a view: `map.entrySet().removeIf(…)` removes mappings, because the entry set supports removal through its iterator and writes through to the map.[^map-entryset][^collection-removeif]

The lambda `id -> id.startsWith("bad")` is a predicate; [Lambdas and streams](../../03-core-apis/lambdas-and-streams/) covers lambdas and `forEach`.

### The remove(int) trap with Integer lists

`List` has two `remove` methods: `remove(int index)` removes the element at a position, `remove(Object o)` removes the first element equal to `o`.[^list-remove-int][^list-remove-object] With a `List<Integer>`, a call with an `int` argument picks the first:

```java title="RemoveIndex.java"
import java.util.ArrayList;
import java.util.List;

public class RemoveIndex {
    public static void main(String[] args) {
        List<Integer> amounts = new ArrayList<>(List.of(10, 1, 20, 1));
        amounts.remove(1);                     // remove(int index): the element at index 1
        System.out.println(amounts);

        amounts.remove(Integer.valueOf(1));    // remove(Object o): the first element equal to 1
        System.out.println(amounts);
    }
}
```

Output:

```text
[10, 20, 1]
[10, 20]
```

The compiler chooses between overloads in phases, and the first phase does not allow boxing. `remove(int)` applies to the argument `1` without boxing, so it is chosen and `remove(Object)` is never considered.[^jls-15-12-2] The first call removed the element at index 1, which happened to be a `1`; with `List.of(10, 20, 1)` it would have removed the `20`. To remove by value, pass an `Integer`.

### The Map API beyond get and put

Java 8 added default methods to `Map` that replace the usual "get, check for `null`, put" sequences:[^map-getordefault][^map-putifabsent][^map-computeifabsent][^map-merge]

| Method | What it does |
|--------|--------------|
| `getOrDefault(key, d)` | the value, or `d` if the map contains no mapping for the key[^map-getordefault] |
| `putIfAbsent(key, v)` | associates `v` only if the key is absent (or mapped to `null`); returns the current value, or `null`[^map-putifabsent] |
| `computeIfAbsent(key, f)` | if the key is absent (or mapped to `null`), computes the value with `f` and stores it unless it is `null`; returns the current value. The Javadoc's idiom for a multi-value map is `map.computeIfAbsent(key, k -> new HashSet<V>()).add(v)`[^map-computeifabsent] |
| `merge(key, v, f)` | stores `v` if the key is absent (or mapped to `null`), otherwise replaces the value with `f(old, v)`, and removes the mapping if that result is `null`[^map-merge] |

```java title="MapApi.java"
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class MapApi {
    record Payment(String id, String currency, long cents) {}

    public static void main(String[] args) {
        List<Payment> batch = List.of(
                new Payment("P-1", "EUR", 1_000), new Payment("P-2", "USD", 500),
                new Payment("P-3", "EUR", 250), new Payment("P-4", "GBP", 700));

        Map<String, Long> totals = new TreeMap<>();
        Map<String, List<String>> idsByCurrency = new TreeMap<>();
        for (Payment p : batch) {
            totals.merge(p.currency(), p.cents(), Long::sum);           // add or sum up
            idsByCurrency.computeIfAbsent(p.currency(), c -> new ArrayList<>()).add(p.id());
        }
        System.out.println(totals);
        System.out.println(idsByCurrency);
        System.out.println(totals.getOrDefault("CHF", 0L));            // no mapping: the default

        System.out.println(totals.putIfAbsent("EUR", 0L) + " " + totals.putIfAbsent("CHF", 0L));
        for (Map.Entry<String, Long> e : totals.entrySet()) {
            if (e.getKey().equals("USD")) e.setValue(e.getValue() * 2);  // writes through to the map
        }
        System.out.println(totals);
    }
}
```

Output:

```text
{EUR=1250, GBP=700, USD=500}
{EUR=[P-1, P-3], GBP=[P-4], USD=[P-2]}
0
1250 null
{CHF=0, EUR=1250, GBP=700, USD=1000}
```

Points worth knowing:

- Iterate over `entrySet()` when you need keys and values: each entry carries both, and `setValue` on an entry from the iterator changes the map; modifying the map in other ways during the iteration makes the results undefined.[^map-entryset]
- `getOrDefault` returns the default only when there is **no mapping**. If a `HashMap` maps the key to `null`, it returns `null`.[^map-getordefault]
- The function passed to `computeIfAbsent` or `merge` must not modify the map. `HashMap` throws `ConcurrentModificationException`, on a best-effort basis, if it detects that.[^map-computeifabsent][^hashmap-computeifabsent]
- The default implementations make no guarantees about atomicity.[^map-putifabsent] For maps shared between threads, see the senior layer.

`record Payment(…)` declares a small data class; [Records, enums and sealed types](../../02-oop/records-enums-sealed/) covers it.

### Sorting with Comparator

`List.sort(c)` sorts a list by a `Comparator`, and with `null` by the elements' natural ordering (`Comparable`). The sort is stable: equal elements keep their relative order.[^list-sort] `Comparator` has factory and combinator methods: `comparing` extracts a sort key, `thenComparing` breaks ties with a second comparator, `reversed` reverses the order, and `nullsFirst`/`nullsLast` wrap a comparator to handle `null`.[^comparator-comparing][^comparator-thencomparing][^comparator-reversed][^comparator-nullsfirst] `TreeSet` and `TreeMap` take a comparator in their constructors.[^treeset][^treemap]

```java title="Sorting.java"
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.TreeSet;

public class Sorting {
    record Payment(String id, String currency, long cents) {}

    public static void main(String[] args) {
        List<Payment> payments = new ArrayList<>(List.of(
                new Payment("P-1", "USD", 500), new Payment("P-2", "EUR", 900),
                new Payment("P-3", "EUR", 500), new Payment("P-4", "USD", 900)));

        payments.sort(Comparator.comparing(Payment::currency)
                .thenComparing(Payment::cents, Comparator.reverseOrder()));
        List<String> order = new ArrayList<>();
        for (Payment p : payments) order.add(p.id());
        System.out.println(order);

        Comparator<Payment> byAmount = Comparator.comparingLong(Payment::cents);
        Set<Payment> largestFirst = new TreeSet<>(byAmount.reversed());
        largestFirst.addAll(payments);
        System.out.println(largestFirst.size() + " of " + payments.size());  // equal amounts collapse

        Set<Payment> fixed = new TreeSet<>(byAmount.reversed().thenComparing(Payment::id));
        fixed.addAll(payments);
        System.out.println(fixed.size() + " of " + payments.size());
    }
}
```

Output:

```text
[P-2, P-3, P-4, P-1]
2 of 4
4 of 4
```

The list is sorted by currency, then by amount from largest to smallest. The `TreeSet` lost two payments: a sorted set compares elements only with its comparator, so two payments with the same amount are "the same element" to it, and the second `add` is ignored.[^treeset] The `Comparator` documentation calls such an ordering **inconsistent with equals** and warns that a sorted set or map using it violates the general contract of `Set` or `Map`.[^comparator] Adding a unique tie-breaker (the id) fixes it. The same effect with `BigDecimal` keys is shown in [equals, hashCode and toString](../../02-oop/equals-hashcode-tostring/).

### Nulls, fixed-size lists and other restrictions

Some implementations restrict their elements, and violating a restriction throws an unchecked exception, typically `NullPointerException` or `ClassCastException`. Asking whether an ineligible element is present may throw or may return `false`, depending on the implementation.[^collection-restrictions]

```java title="Restrictions.java"
import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class Restrictions {
    static void attempt(String label, Runnable action) {
        try {
            action.run();
            System.out.println(label + ": ok");
        } catch (RuntimeException e) {
            System.out.println(label + ": " + e.getClass().getSimpleName());
        }
    }

    public static void main(String[] args) {
        attempt("HashMap null key", () -> new HashMap<String, Long>().put(null, 1L));
        attempt("TreeMap null key", () -> new TreeMap<String, Long>().put(null, 1L));
        attempt("ArrayDeque null", () -> new ArrayDeque<String>().offer(null));
        attempt("List.of contains(null)", () -> List.of("EUR").contains(null));

        String[] codes = {"EUR", "USD"};
        List<String> fixedSize = Arrays.asList(codes);
        attempt("Arrays.asList set", () -> fixedSize.set(0, "GBP"));
        attempt("Arrays.asList add", () -> fixedSize.add("CHF"));
        System.out.println(codes[0]);                   // the list writes through to the array
    }
}
```

Output on JDK 17:

```text
HashMap null key: ok
TreeMap null key: NullPointerException
ArrayDeque null: NullPointerException
List.of contains(null): NullPointerException
Arrays.asList set: ok
Arrays.asList add: UnsupportedOperationException
GBP
```

- `HashMap` permits the `null` key; `TreeMap` throws for a `null` key when it uses natural ordering (or a comparator that does not permit `null`).[^hashmap][^treemap-put]
- `ArrayDeque` and `PriorityQueue` prohibit `null`; the `Queue` documentation explains that `null` is the special value `poll` returns for an empty queue.[^arraydeque][^priorityqueue][^queue]
- `List.of` lists reject `null` elements;[^list-unmodifiable] on JDK 17 even `contains(null)` throws, which the "may throw" rule above allows.[^collection-restrictions]
- `Arrays.asList` returns a **fixed-size** list backed by the array: `set` works and writes through to the array, operations that would change the size throw `UnsupportedOperationException`.[^arrays-aslist] The [Arrays](../../01-basics/arrays/) lesson shows more of this bridge. For a list you can grow, copy it: `new ArrayList<>(Arrays.asList(codes))`.

### Unmodifiable is not immutable: a summary

| You have | Can you change it through this reference? | Can it change under you? |
|----------|-------------------------------------------|--------------------------|
| `new ArrayList<>(…)` | yes | yes |
| `Arrays.asList(array)` | `set` only; size is fixed[^arrays-aslist] | yes, through the array[^arrays-aslist] |
| `Collections.unmodifiableList(list)` | no[^collection-unmodview] | yes, through `list`: it is a view[^collection-unmodview] |
| `List.of(…)`, `List.copyOf(…)` | no[^list-unmodifiable] | no; elements that are mutable objects can still change[^list-unmodifiable] |

A **view** stores no elements of its own and delegates to a backing collection: the unmodifiable wrappers, `subList` and `entrySet` are views,[^collection-view] and so are a map's `keySet` and `values`.[^map] An unmodifiable collection is not necessarily immutable: if its elements are mutable, the collection is clearly mutable too.[^collection-unmodifiable] [Immutable objects](../../02-oop/immutability/) covers when to use each one; the senior layer below applies them at API boundaries. The `UnsupportedOperationException` from an optional operation, seen from the caller's side, is discussed in [SOLID](../../02-oop/solid/).

### Java 21: sequenced collections

Before Java 21, collections with an order had no common type, and getting the first or last element was different for each: `list.get(list.size() - 1)`, `deque.getLast()`, `sortedSet.last()`, and for the last element of a `LinkedHashSet` no way short of iterating over the whole set.[^jep431] JEP 431 (Java 21) added `SequencedCollection`, `SequencedSet` and `SequencedMap`, retrofitted as superinterfaces of `List`, `Deque`, `SortedSet`, `LinkedHashSet`, `SortedMap` and `LinkedHashMap`.[^jep431] They declare `getFirst`, `getLast`, `addFirst`, `addLast`, `removeFirst`, `removeLast` and `reversed()`, a reverse-ordered view; `SequencedMap` adds `firstEntry`, `lastEntry`, `pollFirstEntry`, `pollLastEntry`, `putFirst`, `putLast` and sequenced views of keys, values and entries.[^sequencedcollection][^sequencedmap] On Java 21 or later:

<!-- snippet -->
```java
List<String> ids = new ArrayList<>(List.of("P-1", "P-2", "P-3"));
String last = ids.getLast();                   // "P-3"; on Java 17: ids.get(ids.size() - 1)
for (String id : ids.reversed()) { /* P-3, P-2, P-1 */ }

LinkedHashMap<String, Long> recent = new LinkedHashMap<>();
recent.put("P-1", 100L);
recent.put("P-2", 200L);
Map.Entry<String, Long> oldest = recent.firstEntry();   // P-1=100
```

The examples in this lesson run on Java 17, where these methods do not exist on `List` or `LinkedHashMap`.[^list-17] Sorted collections cannot position elements explicitly: `TreeSet.addFirst` and `TreeMap.putFirst` throw `UnsupportedOperationException`.[^jep431][^treeset][^treemap]

## Senior: collections in production

### What a collection costs in memory

Collections hold references, so `long` and `int` values are boxed into objects (see [Arrays](../../01-basics/arrays/) for the boxing cost itself). `LinkedList` allocates a node for every element, which `ArrayList` does not have to do.[^tut-list][^linkedlist] This program measures how many bytes the current thread allocates to build each collection of a million `Long` values, with the same counter as the arrays lesson:[^threadmxbean]

```java title="Footprint.java"
import java.lang.management.ManagementFactory;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashSet;
import java.util.LinkedList;
import java.util.Locale;
import java.util.function.Supplier;

public class Footprint {
    static final com.sun.management.ThreadMXBean THREADS =
            (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
    static final int N = 1_000_000;
    static Object keep;                                   // keeps each result reachable

    static void measure(String label, Supplier<Object> work) {
        long before = THREADS.getCurrentThreadAllocatedBytes();
        keep = work.get();
        long after = THREADS.getCurrentThreadAllocatedBytes();
        System.out.printf(Locale.ROOT, "%-26s %,12d bytes%n", label, after - before);
    }

    static Object fill(Collection<Long> c) {
        for (int i = 0; i < N; i++) c.add(1_000L + i);    // boxes each long into a Long
        return c;
    }

    public static void main(String[] args) {
        measure("long[]", () -> new long[N]);
        measure("ArrayList<Long> (sized)", () -> fill(new ArrayList<>(N)));
        measure("ArrayList<Long> (grown)", () -> fill(new ArrayList<>()));
        measure("ArrayDeque<Long>", () -> fill(new ArrayDeque<>()));
        measure("LinkedList<Long>", () -> fill(new LinkedList<>()));
        measure("HashSet<Long>", () -> fill(new HashSet<>()));
    }
}
```

Output in three runs on JDK 17 with default settings (the counter is an approximation, and other JVMs or settings print other numbers):[^threadmxbean]

```text
long[]                        8,000,016 bytes
ArrayList<Long> (sized)      28,001,624 bytes
ArrayList<Long> (grown)      38,586,416 bytes
ArrayDeque<Long>             38,853,408 bytes
LinkedList<Long>             48,000,264 bytes
HashSet<Long>                72,778,112 bytes
```

The counter reports the total memory allocated by the thread, so it includes arrays thrown away while a collection grows.[^threadmxbean] What the numbers show:

- **Boxing dominates.** The `ArrayList` sized up front allocated 28 MB for 8 MB of values: about 24 bytes per `Long` object plus 4 bytes per reference in its array, the same split the [Arrays](../../01-basics/arrays/) lesson measured for a `Long[]`.
- **Growing costs allocations.** The `ArrayList` that started empty allocated about 10 MB more than the sized one: the arrays it outgrew became garbage. Creating the list with its expected size, or calling `ensureCapacity` before adding many elements, "may reduce the amount of incremental reallocation", as the Javadoc puts it.[^arraylist]
- **A node per element.** `LinkedList` allocated 20 MB more than the sized `ArrayList`: one node object per element instead of one slot in an array. The Java Tutorials add that its positional access is linear and its constant factor much worse, and advise measuring both before choosing `LinkedList`, since `ArrayList` is usually faster.[^tut-list]
- **Hash sets cost the most per element** here: about 73 bytes allocated per value, including the `Long`. A `HashSet` is backed by a `HashMap` instance.[^hashset]

So the choice of collection shows up in heap usage and in the amount of garbage a program creates. For large numeric data a primitive array is several times smaller. `jcmd <pid> GC.class_histogram` provides statistics about heap usage per class,[^jcmd] and the [Arrays](../../01-basics/arrays/) lesson shows how to read boxed collections in it. [Garbage collection](../../09-jvm/garbage-collection/) covers what garbage costs.

### Sizing a HashMap: initial capacity and load factor

A `HashMap` has two parameters that affect its performance. The **capacity** is the number of buckets; the **load factor** is how full the table may get before it is rehashed into approximately twice the number of buckets. The default load factor 0.75 is, per the Javadoc, a good tradeoff between time and space costs.[^hashmap] The default initial capacity is 16.[^hashmap-ctor]

The rule the Javadoc gives: if the initial capacity is greater than the maximum number of entries divided by the load factor, no rehash operations will ever occur.[^hashmap] For a million entries with the default load factor that is more than 1,333,333:

<!-- snippet -->
```java
int expected = 1_000_000;
Map<String, Long> byAccount = new HashMap<>((int) Math.ceil(expected / 0.75));   // Java 17
Map<String, Long> same = HashMap.newHashMap(expected);                           // Java 19+
```

`new HashMap<>(1_000_000)` does not meet that rule: its argument is the capacity, not the expected number of entries. On JDK 17 such a map rehashed once while a million entries were added (checked by reading its table size). Java 19 added `HashMap.newHashMap(int numMappings)`, which takes the expected number of mappings, and the Java 21 Javadoc of `HashMap(int)` says to use it for that purpose.[^hashmap-newhashmap][^hashmap-ctor] Do not oversize either: iteration over a `HashMap` or `HashSet` takes time proportional to the capacity plus the size, so the Javadoc warns against setting the initial capacity too high (or the load factor too low) if iteration performance is important. `LinkedHashMap` iteration does not depend on capacity.[^hashmap][^linkedhashmap]

### Iteration order is not a contract

`HashMap` makes no guarantees as to the order of the map, and does not guarantee that the order will remain constant over time.[^hashmap] Both halves show up in one program:

```java title="HashOrder.java"
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.TreeMap;

public class HashOrder {
    public static void main(String[] args) {
        Map<Integer, String> hash = new HashMap<>();
        Map<Integer, String> linked = new LinkedHashMap<>();
        Map<Integer, String> tree = new TreeMap<>();
        for (int id : new int[] {3, 17, 1}) {
            hash.put(id, "acc" + id);
            linked.put(id, "acc" + id);
            tree.put(id, "acc" + id);
        }
        System.out.println("HashMap       " + hash.keySet());
        System.out.println("LinkedHashMap " + linked.keySet());
        System.out.println("TreeMap       " + tree.keySet());

        for (int id = 100; id < 110; id++) hash.put(id, "acc" + id);   // the map grows
        for (int id = 100; id < 110; id++) hash.remove(id);
        System.out.println("HashMap later " + hash.keySet());          // same keys, new order
    }
}
```

Output on JDK 17:

```text
HashMap       [17, 1, 3]
LinkedHashMap [3, 17, 1]
TreeMap       [1, 3, 17]
HashMap later [1, 3, 17]
```

The `HashMap` printed neither insertion order nor sorted order, and after it grew and shrank back to the same three keys, it printed another order. The unmodifiable `Set.of` and `Map.of` go further: their iteration order is unspecified and subject to change,[^set-unmodifiable][^map-unmodifiable] and the JDK 17 implementation mixes in a "salt" chosen at startup so that, in its source comment's words, "iteration order will vary between JVM runs".[^immutablecollections]

```java title="SetOfOrder.java"
import java.util.Set;

public class SetOfOrder {
    public static void main(String[] args) {
        System.out.println(Set.of("EUR", "USD", "GBP", "CHF", "JPY"));
    }
}
```

Two runs of the same class file on JDK 17 (the order differs between runs):

```text
[GBP, CHF, JPY, EUR, USD]
[JPY, EUR, USD, GBP, CHF]
```

What follows for production code:

- **Tests.** A test that compares `map.toString()` or the first element of a `HashSet` with a fixed string passes until the JDK, the data or the capacity changes. Compare collections with `equals` instead: `Set` and `Map` equality does not depend on order.[^set-equals][^map-equals] Where order matters, sort first, or build a `TreeMap` or `LinkedHashMap`.
- **Output to clients.** A JSON response built from a `HashMap` can list fields or items in a different order after a deploy. If clients or signatures depend on the order, produce it explicitly with a `LinkedHashMap` (insertion order) or a `TreeMap` (sorted).[^linkedhashmap][^treemap]
- **Copies keep the order of the type you copy into.** `new LinkedHashMap<>(m)` produces a copy with the same order as `m`, whatever `m`'s class; the Javadoc calls this out as useful for returning results in the order they were presented.[^linkedhashmap]

### Defensive copies at API boundaries

A collection passed into or out of an object is shared with the caller. The [Immutable objects](../../02-oop/immutability/) and [Encapsulation](../../02-oop/encapsulation-and-packages/) lessons show the leaks; for collections the tools are:

<!-- snippet -->
```java
public final class Batch {
    private final List<Payment> payments;

    public Batch(List<Payment> payments) {
        this.payments = List.copyOf(payments);   // later changes to the argument are not reflected
    }

    public List<Payment> payments() {
        return payments;                          // unmodifiable: callers cannot add or remove
    }
}
```

- `List.copyOf`, `Set.copyOf` and `Map.copyOf` return unmodifiable copies that do not reflect later changes to the source, and throw `NullPointerException` for `null` elements, which also validates the input.[^list-copyof]
- When the argument is already an unmodifiable `List` from `List.of` or `List.copyOf`, `copyOf` will generally not create a copy, so the defensive copy is cheap when callers already pass unmodifiable lists.[^list-copyof]
- `Collections.unmodifiableList(internal)` copies nothing, but it is a view: callers see every later change of `internal`.[^collection-unmodview] Use it when that is what you want, such as read-only access to state the owner keeps changing.

### EnumMap, EnumSet and the special-purpose maps

For enum keys, `EnumMap` is represented internally as an array, is kept in the declaration order of the keys, rejects `null` keys, and its basic operations run in constant time and are likely, though not guaranteed, to be faster than `HashMap`'s.[^enummap] `EnumSet` is a bit vector, and its Javadoc presents it as a typesafe alternative to `int` "bit flags".[^enumset] The Java Tutorials go further: "If you want to map an enum to a value, you should always use an `EnumMap` in preference to an array."[^tut-map] Their iterators are weakly consistent: they never throw `ConcurrentModificationException`.[^enummap][^enumset] [Records, enums and sealed types](../../02-oop/records-enums-sealed/) shows why to key by the enum constant rather than its `ordinal()`.

Two maps break the usual rules on purpose:

- **`IdentityHashMap`** compares keys with `==` instead of `equals`. Its Javadoc says it is not a general-purpose `Map` and intentionally violates the `Map` contract; typical uses are object-graph transformations such as serialization or deep copying, which must not merge distinct but equal objects.[^identityhashmap]
- **`WeakHashMap`** holds its keys weakly: an entry is removed automatically when its key is no longer in ordinary use. Values are held strongly, so a value that refers to its own key keeps the entry alive.[^weakhashmap] The Java Tutorials suggest it for "registry-like" data structures.[^tut-map]

### Thread safety: none of these classes is thread-safe

Every general-purpose implementation in this lesson is unsynchronized.[^coll-overview] Their Javadoc repeats the rule: if several threads access the collection concurrently and at least one modifies it structurally, access must be synchronized externally.[^arraylist][^hashmap] The `Collection` documentation adds that without a stronger guarantee from the implementation, calling any method on a collection that another thread is mutating has undefined behavior, including iterating with an existing iterator.[^collection] So a `ConcurrentModificationException` in a multithreaded service is a symptom worth chasing, but its absence proves nothing: the check is best-effort.[^cme]

| Option | What you get | Watch out for |
|--------|--------------|---------------|
| `Collections.synchronizedList`, `synchronizedMap`, … | a thread-safe view; each method locks the wrapper[^collections-synchronizedlist][^collections-source] | all access must go through the wrapper; iterating, and streaming, must be done inside `synchronized (wrapper) { … }`[^collections-synchronizedlist][^collections-synchronizedmap]; a sequence of calls such as `containsKey` then `put` is not atomic, because each call takes the lock separately[^collections-source] |
| `java.util.concurrent` collections | `ConcurrentHashMap` is normally preferable to a synchronized `HashMap` when many threads access it; `CopyOnWriteArrayList` when reads and traversals greatly outnumber updates[^concurrent] | iterators are weakly consistent: they never throw `ConcurrentModificationException` and may or may not show later changes;[^concurrent] `ConcurrentHashMap` rejects `null` keys and values[^concurrenthashmap] |
| no sharing | unsynchronized collections are preferable when collections are unshared, or accessible only while holding other locks[^concurrent] | nothing in the collection enforces this: it is a property of your design |

How the concurrent collections work, and how to use their atomic operations, is the topic of [Concurrent collections and atomics](../../08-concurrency/concurrent-collections/).

### Three fintech patterns

**A deduplication set.** Payment events may be delivered more than once. `Set.add` returns `false` for an element that is already present, which is the whole duplicate check:[^set-add]

```java title="Dedup.java"
import java.util.EnumMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

public class Dedup {
    enum Status { PENDING, AUTHORIZED, CAPTURED, FAILED }

    record Event(String paymentId, Status status) {}

    public static void main(String[] args) {
        List<Event> events = List.of(
                new Event("P-1", Status.CAPTURED), new Event("P-2", Status.FAILED),
                new Event("P-1", Status.CAPTURED), new Event("P-3", Status.CAPTURED));

        Set<String> processed = new HashSet<>();
        Map<Status, Integer> counts = new EnumMap<>(Status.class);
        for (Event e : events) {
            if (!processed.add(e.paymentId())) {        // add returns false for a duplicate
                System.out.println("skip duplicate " + e.paymentId());
                continue;
            }
            counts.merge(e.status(), 1, Integer::sum);
        }
        System.out.println(counts);                     // keys in declaration order
    }
}
```

Output:

```text
skip duplicate P-1
{CAPTURED=2, FAILED=1}
```

The trade-offs to defend: the set grows with every id it sees (about 73 bytes per element in the footprint test above, before counting the `String`), it lives in one JVM's heap, so it starts empty after a restart and each instance of the service has its own, and a `HashSet` is not safe to share between threads.[^hashset] An in-memory set is a fast first filter; durable deduplication of payments belongs in storage, as [Idempotent APIs and idempotency keys](../../11-fintech/idempotent-apis/) explains.

**An LRU cache with `LinkedHashMap`.** A `LinkedHashMap` created with `accessOrder = true` orders entries from least recently to most recently accessed, and its Javadoc calls that "well-suited to building LRU caches". `removeEldestEntry` is called by `put` after each insertion, and returning `true` removes the eldest entry.[^linkedhashmap][^linkedhashmap-ctor][^linkedhashmap-removeeldest]

```java title="RateCache.java"
import java.util.LinkedHashMap;
import java.util.Map;

public class RateCache {
    static final class LruCache<K, V> extends LinkedHashMap<K, V> {
        private final int maxEntries;

        LruCache(int maxEntries) {
            super(16, 0.75f, true);                 // true: access order, not insertion order
            this.maxEntries = maxEntries;
        }

        @Override
        protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
            return size() > maxEntries;             // called by put after each insertion
        }
    }

    public static void main(String[] args) {
        LruCache<String, String> rates = new LruCache<>(3);
        rates.put("EUR/USD", "1.0841");
        rates.put("GBP/USD", "1.2702");
        rates.put("USD/JPY", "151.32");
        rates.get("EUR/USD");                       // an access moves EUR/USD to the end
        rates.put("USD/CHF", "0.9037");             // a fourth entry evicts the eldest
        System.out.println(rates.keySet());
    }
}
```

Output:

```text
[USD/JPY, EUR/USD, USD/CHF]
```

`GBP/USD` was evicted: after the `get`, it was the least recently used. The catch for a service: in an access-ordered `LinkedHashMap`, merely querying the map with `get` is a structural modification.[^linkedhashmap] Readers change the map, so a cache that several threads only read from still needs external synchronization around every call, because at least one thread modifies it structurally;[^linkedhashmap] and iterating over it while calling `get` fails fast. A synchronized wrapper makes it correct with a single lock for every lookup, which the `java.util.concurrent` documentation describes as coming at the expense of poorer scalability.[^concurrent] The alternatives are in [Concurrent collections and atomics](../../08-concurrency/concurrent-collections/).

**A retry queue with `PriorityQueue`.** Failed payment calls are retried at different times. The head of a `PriorityQueue` is its least element, so a queue ordered by due time hands out the retry that is due first:[^priorityqueue]

```java title="RetryQueue.java"
import java.util.Comparator;
import java.util.PriorityQueue;

public class RetryQueue {
    record Retry(String paymentId, long dueAtMillis, long seq) {}

    public static void main(String[] args) {
        PriorityQueue<Retry> retries = new PriorityQueue<>(
                Comparator.comparingLong(Retry::dueAtMillis)
                          .thenComparingLong(Retry::seq));  // FIFO among equal due times
        long seq = 0;
        retries.add(new Retry("P-7", 3_000, seq++));
        retries.add(new Retry("P-3", 1_000, seq++));
        retries.add(new Retry("P-9", 3_000, seq++));
        retries.add(new Retry("P-5", 2_000, seq++));

        long now = 2_500;
        while (!retries.isEmpty() && retries.peek().dueAtMillis() <= now) {
            System.out.println("retry " + retries.poll().paymentId());
        }
        System.out.println("waiting: " + retries.size() + ", next due at " + retries.peek().dueAtMillis());
    }
}
```

Output:

```text
retry P-3
retry P-5
waiting: 2, next due at 3000
```

Decisions this code makes, and why:

- **A tie-breaker.** When several elements are tied for least, the head is one of them and ties are broken arbitrarily,[^priorityqueue] so `P-7` and `P-9`, both due at 3,000, would come out in no defined order. The sequence number makes equal due times first-in-first-out.
- **`peek` and `poll`, never iteration.** The iterator does not traverse the queue in priority order; the Javadoc suggests `Arrays.sort(pq.toArray())` if you need ordered traversal.[^priorityqueue]
- **Costs.** Adding and polling are O(log n), `peek` is constant, but cancelling a retry with `remove(Object)` is linear.[^priorityqueue]
- **Threads.** `PriorityQueue` must not be accessed concurrently if any thread modifies it; its Javadoc points to `PriorityBlockingQueue`, and `DelayQueue` is a blocking queue in which an element generally becomes eligible for removal when its delay has expired.[^priorityqueue][^delayqueue] Retry policy itself (backoff, limits) is in [Timeouts, retries and circuit breakers](../../10-distributed/resilience/).

## Common mistakes and misconceptions

- **"`Map` is a `Collection`."** It is a separate family: `Map` does not extend `Collection`, and offers collection views of its keys, values and entries instead.[^coll-overview][^map]
- **"A `HashMap` (or `HashSet`) iterates in insertion order", or "in sorted order for numbers".** It makes no ordering guarantee, and the order can change as the map grows. Use `LinkedHashMap` or `TreeMap` when order matters.[^hashmap]
- **"`Set.of` keeps the order I wrote."** Its iteration order is unspecified; on JDK 17 it changes between JVM runs.[^set-unmodifiable][^immutablecollections]
- **"`ConcurrentModificationException` means another thread changed the collection."** One thread that modifies a collection while iterating over it is enough.[^cme]
- **"If no `ConcurrentModificationException` is thrown, the loop was fine."** Fail-fast detection is best-effort; removing the second-to-last element of an `ArrayList` in a for-each loop silently skips the last one.[^arraylist-failfast][^arraylist-source]
- **"`list.remove(1)` removes the value 1 from a `List<Integer>`."** It removes the element at index 1; use `remove(Integer.valueOf(1))` for the value.[^list-remove-int][^jls-15-12-2]
- **"`LinkedList` is faster for inserts, so use it for lists that change."** Indexing walks the list, each element costs a node, and the Java Tutorials say `ArrayList` is usually faster: measure both.[^linkedlist][^tut-list]
- **"`new HashMap<>(n)` makes room for n entries."** `n` is the capacity, and the map is rehashed when the number of entries exceeds load factor × capacity. Use a capacity above `n / 0.75` or, on Java 19+, `HashMap.newHashMap(n)`.[^hashmap][^hashmap-newhashmap]
- **"`List.of` and `Collections.unmodifiableList` are immutable."** Both are unmodifiable; the second is a view that shows changes to its backing list, and neither protects mutable elements.[^collection-unmodifiable][^collection-unmodview]
- **"`Arrays.asList` returns an `ArrayList` I can add to."** It returns a fixed-size list backed by the array.[^arrays-aslist]
- **"A `TreeSet` with a comparator uses `equals` to find duplicates."** It uses the comparator: elements that compare as 0 are the same element.[^treeset][^comparator]
- **"`Stack` is the stack class to use."** The `Stack` and `Deque` documentation both recommend `Deque` implementations such as `ArrayDeque`.[^stack][^deque]
- **"`Collections.synchronizedMap` makes my check-then-put safe."** Each call is synchronized on its own; the sequence is not atomic, and iteration needs a `synchronized` block.[^collections-synchronizedmap][^collections-source]

## In interviews

### Junior

- What is the difference between a `List`, a `Set` and a `Map`? Is `Map` a `Collection`?
- `ArrayList` or `LinkedList`: which do you use by default, and why?
- What is the difference between `HashSet`, `LinkedHashSet` and `TreeSet`?
- What happens when you call `add` on a list created with `List.of`?

### Middle

- Why does removing elements in a for-each loop throw `ConcurrentModificationException`? How do you remove elements safely?
- What is the time complexity of `get` and `contains` for `ArrayList`, `HashMap` and `TreeMap`?
- What does `list.remove(1)` do on a `List<Integer>`?
- How would you count occurrences or group values in a map in one line per element?
- Why might a `TreeSet` with a comparator contain fewer elements than you added?

### Senior

- A test that compares `map.toString()` with a fixed string started failing after a JDK upgrade. What happened, and how do you fix the test?
- You need a map for about a million entries in a hot path. How do you size it, and what does the choice cost in memory?
- Design an in-memory LRU cache for exchange rates read by many threads. What does `LinkedHashMap` give you, and where does it break?
- A shared `HashMap` in a service sometimes returns wrong values but never throws. What is going on, and what do you replace it with?
- How do you protect an aggregate's internal list at its API boundary, and what does each option cost?

## Check yourself

### Junior

- [ ] I can name the main collection interfaces and implementations and say what each guarantees about order, duplicates and `null`
- [ ] I can use lists, sets, maps and queues for everyday tasks and iterate over them with for-each
- [ ] I can create collections with `List.of`, `Set.of` and `Map.of` and say which operations they reject

### Middle

- [ ] I can choose a collection from its behavior and its documented cost
- [ ] I can explain fail-fast iterators and remove elements safely, and I avoid the `remove(int)` trap
- [ ] I can use `getOrDefault`, `merge`, `computeIfAbsent` and `entrySet`, and sort with `Comparator` without losing elements in a `TreeSet`

### Senior

- [ ] I can estimate the memory and allocation cost of a collection choice and size a `HashMap` from its load factor
- [ ] I can keep iteration order, defensive copies and thread safety correct at API boundaries and in tests
- [ ] I can build a deduplication set, an LRU cache and a retry queue from JDK collections and defend the trade-offs

## Further reading

- [Collections Framework Overview (Java SE 21)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/doc-files/coll-overview.html): the interfaces, the implementations and the terms (unmodifiable, immutable, fixed-size).
- [The `Collection` interface](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html): optional operations, views and unmodifiable collections in the API's own words.
- [The Java Tutorials: Implementations](https://docs.oracle.com/javase/tutorial/collections/implementations/index.html): how to choose between the implementations (written for JDK 8).
- [JEP 431: Sequenced Collections](https://openjdk.org/jeps/431): the Java 21 interfaces and the problems they solve.
- [Package `java.util.concurrent`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html#concurrent-collections-heading): concurrent collections and how they differ from synchronized ones.

[^coll-overview]: [Collections Framework Overview (Java SE 21): Collection Interfaces and Collection Implementations](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/doc-files/coll-overview.html)
[^collection]: [Collection (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html)
[^collection-restrictions]: [Collection (Java SE 21 API): restrictions on elements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#optional-restrictions)
[^collection-view]: [Collection (Java SE 21 API): View Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#view)
[^collection-unmodifiable]: [Collection (Java SE 21 API): Unmodifiable Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#unmodifiable)
[^collection-unmodview]: [Collection (Java SE 21 API): Unmodifiable View Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#unmodview)
[^collection-removeif]: [Collection.removeIf (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#removeIf(java.util.function.Predicate))
[^iterable]: [Iterable (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Iterable.html)
[^iterator-remove]: [Iterator.remove (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Iterator.html#remove())
[^list]: [List (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html)
[^list-17]: [List (Java SE 17 API): `public interface List<E> extends Collection<E>`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/List.html)
[^deque-17]: [Deque (Java SE 17 API): `public interface Deque<E> extends Queue<E>`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Deque.html)
[^list-unmodifiable]: [List (Java SE 21 API): Unmodifiable Lists](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#unmodifiable)
[^list-copyof]: [List.copyOf (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#copyOf(java.util.Collection))
[^list-add-index]: [List.add(int, E) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#add(int,E))
[^list-set]: [List.set (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#set(int,E))
[^list-indexof]: [List.indexOf (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#indexOf(java.lang.Object))
[^list-remove-int]: [List.remove(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#remove(int))
[^list-remove-object]: [List.remove(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#remove(java.lang.Object))
[^list-sort]: [List.sort (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#sort(java.util.Comparator))
[^set]: [Set (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Set.html)
[^sortedset]: [SortedSet (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/SortedSet.html)
[^set-add]: [Set.add (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Set.html#add(E))
[^set-equals]: [Set.equals (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Set.html#equals(java.lang.Object))
[^set-unmodifiable]: [Set (Java SE 21 API): Unmodifiable Sets](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Set.html#unmodifiable)
[^map]: [Map (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html)
[^map-put]: [Map.put (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#put(K,V))
[^map-get]: [Map.get (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#get(java.lang.Object))
[^map-equals]: [Map.equals (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#equals(java.lang.Object))
[^map-entryset]: [Map.entrySet (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#entrySet())
[^map-unmodifiable]: [Map (Java SE 21 API): Unmodifiable Maps](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#unmodifiable)
[^map-of]: [Map.of and Map.ofEntries (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#ofEntries(java.util.Map.Entry...))
[^map-getordefault]: [Map.getOrDefault (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#getOrDefault(java.lang.Object,V))
[^map-putifabsent]: [Map.putIfAbsent (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#putIfAbsent(K,V))
[^map-computeifabsent]: [Map.computeIfAbsent (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#computeIfAbsent(K,java.util.function.Function))
[^map-merge]: [Map.merge (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#merge(K,V,java.util.function.BiFunction))
[^queue]: [Queue (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Queue.html)
[^deque]: [Deque (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Deque.html)
[^arraylist]: [ArrayList (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html)
[^arraylist-failfast]: [ArrayList (Java SE 21 API): fail-fast iterators](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html#fail-fast)
[^arraylist-source]: [OpenJDK jdk17u, `ArrayList.java`: `Itr.hasNext`, `Itr.next`, `checkForComodification`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ArrayList.java)
[^linkedlist]: [LinkedList (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedList.html)
[^hashset]: [HashSet (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html)
[^linkedhashset]: [LinkedHashSet (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashSet.html)
[^treeset]: [TreeSet (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeSet.html)
[^treeset-add]: [TreeSet.add (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeSet.html#add(E))
[^hashmap]: [HashMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)
[^hashmap-ctor]: [HashMap() and HashMap(int) constructors (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html#%3Cinit%3E(int))
[^hashmap-newhashmap]: [HashMap.newHashMap (Java SE 21 API; since 19)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html#newHashMap(int))
[^hashmap-computeifabsent]: [HashMap.computeIfAbsent (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html#computeIfAbsent(K,java.util.function.Function))
[^linkedhashmap]: [LinkedHashMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html)
[^linkedhashmap-ctor]: [LinkedHashMap(int, float, boolean) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html#%3Cinit%3E(int,float,boolean))
[^linkedhashmap-removeeldest]: [LinkedHashMap.removeEldestEntry (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html#removeEldestEntry(java.util.Map.Entry))
[^treemap]: [TreeMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html)
[^treemap-put]: [TreeMap.put (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html#put(K,V))
[^arraydeque]: [ArrayDeque (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html)
[^arraydeque-occurrence]: [ArrayDeque.removeFirstOccurrence (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html#removeFirstOccurrence(java.lang.Object))
[^priorityqueue]: [PriorityQueue (Java SE 21 API): class description and implementation note](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html)
[^priorityqueue-remove]: [PriorityQueue.remove(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html#remove(java.lang.Object))
[^stack]: [Stack (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Stack.html)
[^enummap]: [EnumMap (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/EnumMap.html)
[^enumset]: [EnumSet (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/EnumSet.html)
[^identityhashmap]: [IdentityHashMap (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/IdentityHashMap.html)
[^weakhashmap]: [WeakHashMap (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/WeakHashMap.html)
[^cme]: [ConcurrentModificationException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ConcurrentModificationException.html)
[^arrays-aslist]: [Arrays.asList (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#asList(T...))
[^collections-synchronizedlist]: [Collections.synchronizedList (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#synchronizedList(java.util.List))
[^collections-synchronizedmap]: [Collections.synchronizedMap (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#synchronizedMap(java.util.Map))
[^collections-source]: [OpenJDK jdk17u, `Collections.java`: `SynchronizedMap`, each method in `synchronized (mutex)`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/Collections.java)
[^comparator]: [Comparator (Java SE 21 API): consistent with equals](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html)
[^comparator-comparing]: [Comparator.comparing (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html#comparing(java.util.function.Function))
[^comparator-thencomparing]: [Comparator.thenComparing (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html#thenComparing(java.util.Comparator))
[^comparator-reversed]: [Comparator.reversed (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html#reversed())
[^comparator-nullsfirst]: [Comparator.nullsFirst (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html#nullsFirst(java.util.Comparator))
[^sequencedcollection]: [SequencedCollection (Java SE 21 API; since 21)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/SequencedCollection.html)
[^sequencedmap]: [SequencedMap (Java SE 21 API; since 21)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/SequencedMap.html)
[^jep431]: [JEP 431: Sequenced Collections (Java 21): Motivation, Description, Retrofitting](https://openjdk.org/jeps/431)
[^immutablecollections]: [OpenJDK jdk17u, `ImmutableCollections.java`: `SALT32L`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ImmutableCollections.java)
[^concurrent]: [Package java.util.concurrent (Java SE 21 API): Concurrent Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html#concurrent-collections-heading)
[^concurrenthashmap]: [ConcurrentHashMap (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html)
[^delayqueue]: [DelayQueue (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/DelayQueue.html)
[^jcmd]: [JDK 21 Tool Specifications: jcmd, `GC.class_histogram`](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html)
[^threadmxbean]: [com.sun.management.ThreadMXBean.getCurrentThreadAllocatedBytes() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html#getCurrentThreadAllocatedBytes())
[^jls-14-14-2]: [Java Language Specification, Java SE 21, §14.14.2 The enhanced for statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.14.2)
[^jls-15-12-2]: [Java Language Specification, Java SE 21, §15.12.2 Compile-Time Step 2: Determine Method Signature](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.2)
[^tut-interfaces]: [The Java Tutorials: The Set Interface](https://docs.oracle.com/javase/tutorial/collections/interfaces/set.html)
[^jls-4-5]: [Java Language Specification, Java SE 21, §4.5 Parameterized Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.5)
[^tut-list]: [The Java Tutorials: List Implementations](https://docs.oracle.com/javase/tutorial/collections/implementations/list.html)
[^tut-set]: [The Java Tutorials: Set Implementations](https://docs.oracle.com/javase/tutorial/collections/implementations/set.html)
[^tut-map]: [The Java Tutorials: Map Implementations](https://docs.oracle.com/javase/tutorial/collections/implementations/map.html)
