---
id: java-sample.core-apis.collections
title: Collections
lang: en
track: Sample
module: 02-core-apis
order: 10
level: junior
interview_relevance: high
prerequisites:
  - java-sample.language-fundamentals.generics
tags: [collections, java.util]
applies_to: "Java SE 21"
estimated_minutes: 12
outcomes:
  - "List, Set, Map and Queue"
  - "The equals() / hashCode() contract"
  - "Complexity of common operations"
sources:
  - id: jcf-overview
    title: "Collections Framework Overview (Java SE 21)"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/doc-files/coll-overview.html
    tier: 1
  - id: javadoc-util
    title: "java.util (Java SE 21 API)"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/package-summary.html
    tier: 1
  - id: jdk-hashmap-source
    title: "OpenJDK source: java/util/HashMap.java"
    url: https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/HashMap.java
    tier: 1
  - id: jep-330
    title: "JEP 330: Launch Single-File Source-Code Programs"
    url: https://openjdk.org/jeps/330
    tier: 1
verification:
  status: draft
  checked_at: null
  checked_by: []
---

# Collections

> **Why it matters:** almost every Java program stores objects in collections, so picking one, and explaining the choice, is everyday work.

The Java Collections Framework in `java.util` gives you ready-made data structures.[^jcf] You program against **interfaces** such as `List` and choose an *implementation* such as `ArrayList` only when you create the object. The legacy synchronized classes ~~`Vector`~~ and ~~`Hashtable`~~ are kept for compatibility; their documentation recommends `ArrayList`, `HashMap` or [`java.util.concurrent`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html) instead.[^vector][^hashtable]

## Core interfaces

- **List**: an ordered collection with access by index; lists usually allow duplicates.[^list]
- **Set**: a collection with no duplicate elements.[^set]
  - `HashSet`: no guaranteed iteration order[^hashset]
  - `TreeSet`: sorted[^treeset]
- **Queue**: elements waiting to be processed, usually but not necessarily in FIFO order.[^queue]
- **Map**: key → value pairs. It belongs to the framework but does *not* extend `Collection`.[^map]

```mermaid
flowchart TD
  iterable["Iterable#lt;E#gt;"] --> collection["Collection#lt;E#gt;"]
  collection --> list["List#lt;E#gt;"]
  collection --> set["Set#lt;E#gt;"]
  collection --> queue["Queue#lt;E#gt;"]
  map["Map#lt;K, V#gt; (not a Collection)"]
```

## Choosing an implementation

Typical time cost of the most common operations, as the class documentation states it:[^arraylist][^linkedlist][^hashmap][^treemap]

| Class | Order | Lookup | Insert | Nulls |
|-------|-------|:------:|:------:|------:|
| `ArrayList` | Insertion | O(1) by index | O(1) amortized at end | Yes |
| `LinkedList` | Insertion | O(n) by index | O(1) at either end | Yes |
| `HashSet` | None | O(1) average | O(1) average | One |
| `TreeSet` | Sorted | O(log n) | O(log n) | No\* |
| `HashMap` | None | O(1) average | O(1) average | One null key |
| `TreeMap` | Sorted by key | O(log n) | O(log n) | No null key\* |

\* With natural ordering. A custom `Comparator` may accept null.

> [!TIP]
> Declare variables by interface: `List<String> names = new ArrayList<>();` Switching the implementation later then touches one line.

> Rule of thumb: start with `ArrayList` and `HashMap`. Switch only when you have a measured reason.

<details>
<summary>Why does LinkedList rarely win in practice?</summary>

Access by index walks the list from one end. Even as a queue, the `ArrayDeque` documentation says it is likely to be faster than `LinkedList`.[^deque]

</details>

## Counting words with a HashMap

```java title="WordCount.java" showLineNumbers {10}
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class WordCount {
    public static void main(String[] args) {
        List<String> words = List.of("map", "set", "map", "list");
        Map<String, Integer> counts = new HashMap<>();
        for (String word : words) {
            counts.merge(word, 1, Integer::sum);
        }
        System.out.println(counts.get("map")); // 2
    }
}
```

Line 10 does the work: `merge` stores `1` for a new key, otherwise combines the old value with `Integer::sum`.[^merge] Run it with <kbd>java WordCount.java</kbd>: since Java 11 the `java` launcher runs a single source file directly.[^jep330]

> [!WARNING]
> `List.of(...)` returns an unmodifiable list: `add` throws `UnsupportedOperationException`, and null elements throw `NullPointerException`.[^unmodifiable]

### How a HashMap stores and grows

1. Compute the key's `hashCode()` and spread its high bits into the low bits.[^source]
2. Pick a bucket: `index = (n - 1) & hash`, where *n* is the table size, always a power of two.[^source]
3. Walk the bucket; if a key is `equals()` to the new one, replace its value, otherwise append.[^treeify]
4. Double the table once the number of entries exceeds the threshold.[^hashmap]

The map resizes when $size > capacity \times loadFactor$. With the defaults:[^hashmap]

$$
threshold = 16 \times 0.75 = 12
$$

---

## Check yourself

- [ ] I can explain the difference between List, Set and Map
- [ ] I know why `equals()` and `hashCode()` go together
- [ ] I can pick a collection by its complexity

> [!NOTE]
> Official reference: [HashMap (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html).

[^jcf]: [Collections Framework Overview (Java SE 21)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/doc-files/coll-overview.html)
[^vector]: [Vector (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Vector.html)
[^hashtable]: [Hashtable (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Hashtable.html)
[^list]: [List (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html)
[^set]: [Set (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Set.html)
[^hashset]: [HashSet (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html)
[^treeset]: [TreeSet (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeSet.html)
[^queue]: [Queue (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Queue.html)
[^map]: [Map (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html)
[^arraylist]: [ArrayList (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html)
[^linkedlist]: [LinkedList (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedList.html)
[^hashmap]: [HashMap (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)
[^treemap]: [TreeMap (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html)
[^deque]: [ArrayDeque (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html)
[^merge]: [Map.merge (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#merge(K,V,java.util.function.BiFunction))
[^jep330]: [JEP 330: Launch Single-File Source-Code Programs](https://openjdk.org/jeps/330)
[^unmodifiable]: [List: Unmodifiable Lists (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#unmodifiable)
[^source]: [OpenJDK source: HashMap.java, `hash()` and `getNode()`](https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^treeify]: Since Java 8, a bucket is turned into a balanced tree when an entry is added to a bucket that already holds 8 entries (`TREEIFY_THRESHOLD`) and the table has at least 64 buckets (`MIN_TREEIFY_CAPACITY`); smaller tables are resized instead. [OpenJDK source: HashMap.java](https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/HashMap.java)
