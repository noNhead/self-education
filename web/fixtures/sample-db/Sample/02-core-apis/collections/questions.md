---
topic: java-sample.core-apis.collections
lang: en
schema: 1
verification:
  status: draft
  checked_at: null
  checked_by: []
---

# Questions: Collections

> Answer each question before you open **Answer**.

## `equals-hashcode-contract` What is the contract between equals() and hashCode()?

<details>
<summary>Answer</summary>

1. If `a.equals(b)` is true, then `a.hashCode() == b.hashCode()` must be true.[^object-hashcode]
2. Equal hash codes do *not* mean the objects are equal: collisions are allowed.[^object-hashcode]
3. `hashCode()` must keep returning the same value as long as the fields used by `equals()` do not change.[^object-hashcode]

> [!WARNING]
> Override `equals()` without `hashCode()` and `HashMap` / `HashSet` break: equal keys can land in different buckets, so lookups miss.

```yaml
type: open
points: 2
level: junior
bloom: understand
difficulty: 2
```

</details>

## `hashmap-internals` How does HashMap work internally?

<details>
<summary>Answer</summary>

`HashMap` is an array of **buckets**. Each bucket holds the entries whose keys map to that index.[^hashmap-source]

1. The key's `hashCode()` is mixed with its own high bits, so small tables still use them.
2. The bucket index is `(n - 1) & hash`; the table size *n* is always a power of two.
3. Collisions are kept in a linked list; a crowded bucket becomes a red-black tree.
4. When the number of entries exceeds *capacity × load factor*, the table doubles and entries are redistributed.

```java title="HashMap.java (JDK source)"
static final int hash(Object key) {
    int h;
    return (key == null) ? 0 : (h = key.hashCode()) ^ (h >>> 16);
}
```

| Constant | Value | Meaning |
|----------|------:|---------|
| `DEFAULT_INITIAL_CAPACITY` | 16 | Buckets in a new table |
| `DEFAULT_LOAD_FACTOR` | 0.75 | How full before resizing |
| `TREEIFY_THRESHOLD` | 8 | List → tree in a bucket |
| `UNTREEIFY_THRESHOLD` | 6 | Tree → list after a resize split |
| `MIN_TREEIFY_CAPACITY` | 64 | Smaller tables resize instead |

> [!NOTE]
> `HashMap` is not thread-safe. For concurrent access use `ConcurrentHashMap`.[^hashmap-api]

```yaml
type: open
points: 2
level: middle
bloom: understand
difficulty: 3
```

</details>

## `arraylist-vs-linkedlist` ArrayList or LinkedList: when do you use which?

<details>
<summary>Answer</summary>

- **ArrayList** is backed by a resizable array: `get(i)` is O(1), adding at the end is amortized O(1), inserting in the middle is O(n) because elements shift.[^arraylist]
- **LinkedList** is a doubly linked list: adding or removing at either end is O(1), but `get(i)` walks the list, so it is O(n).[^linkedlist]

Default to `ArrayList`. For a queue or a stack, `ArrayDeque` is likely to be faster than `LinkedList`.[^arraydeque]

```yaml
type: open
points: 2
level: junior
bloom: analyze
difficulty: 2
```

</details>

[^object-hashcode]: [Object.hashCode() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#hashCode())
[^hashmap-source]: [OpenJDK source: HashMap.java](https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hashmap-api]: [HashMap (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)
[^arraylist]: [ArrayList (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html)
[^linkedlist]: [LinkedList (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedList.html)
[^arraydeque]: [ArrayDeque (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html)
