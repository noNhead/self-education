---
topic: java.core-apis.collections-internals
lang: en
schema: 1
verification:
  status: verified
  checked_at: 2026-12-01
  checked_by: [verify-content]
---

# Questions: How HashMap, ArrayList and TreeMap work

> Answer each question before you open **Answer**. The questions go from junior to senior level, like the lesson. Programs run on JDK 17; where an answer depends on the OpenJDK implementation rather than on the Java SE specification, the explanation says so.

## `arraylist-get-index` Why get(i) is fast on an ArrayList

`ArrayList.get(i)` runs in constant time, whatever the size of the list. Why?

- (a) The list keeps its elements in an internal array, and `get(i)` reads slot `i` of it directly.
- (b) The list walks from the first element, but stops early because elements are stored in index order.
- (c) The list keeps a hash table from index to element and looks the index up in it.
- (d) The list searches its sorted elements with a binary search.

<details>
<summary>Answer</summary>

- (a) ✅ An `ArrayList` is a resizable-array implementation: the elements are in `elementData`, and reading one slot of an array does not depend on its length.[^al-api][^al-src]
- (b) ❌ Walking from one end is what `LinkedList` does for indexed operations; that takes time proportional to the distance, not constant time.[^linkedlist]
- (c) ❌ There is no hash table inside an `ArrayList`, only an `Object[]` and a size.[^al-src]
- (d) ❌ A list is not kept sorted, and a binary search would take log(n) steps, not constant time.[^al-api]

```yaml
type: single
answer: a
points: 1
level: junior
bloom: understand
difficulty: 1
themes: [arraylist-growth, collections]
```

</details>

## `hashmap-get-compares` Which keys does HashMap.get compare?

A `HashMap` holds 100,000 entries with well-distributed hash codes. You call `get(key)`. Which existing keys are compared with `key`?

- (a) Every key in the map, one by one, until one is equal.
- (b) Only the keys in the bucket selected by `key`'s hash code, and among them only those with the same stored hash.
- (c) The keys on one path from the root of a tree sorted by `compareTo`.
- (d) Only the most recently inserted keys, which `HashMap` keeps at the front.

<details>
<summary>Answer</summary>

- (a) ❌ That is how `contains` works on a list. A hash table avoids it: that is why `get` is constant time when the hash function disperses keys among the buckets.[^hm-api]
- (b) ✅ `getNode` computes the bucket from the spread hash, and compares a key with `==` or `equals` only for nodes in that bucket whose stored hash is equal.[^hm-src-getnode]
- (c) ❌ That describes `TreeMap`, or a single overfull `HashMap` bucket that has been turned into a tree; with well-distributed hash codes, buckets are short lists.[^tm-src][^hm-src-notes]
- (d) ❌ `HashMap` keeps no recency order; a new node is appended at the end of its bucket's chain.[^hm-src-putval]

```yaml
type: single
answer: b
points: 1
level: junior
bloom: understand
difficulty: 1
themes: [hash-tables]
```

</details>

## `treemap-comparisons` How many comparisons in a TreeMap?

A `TreeMap<Long, String>` holds 1,000,000 keys. About how many times is `compareTo` called by one `get`?

- (a) Exactly 1
- (b) Some tens
- (c) About 500,000
- (d) About 1,000,000

<details>
<summary>Answer</summary>

- (a) ❌ One comparison would need direct access by key, which is what a hash table gives (and even then it calls `equals`, not `compareTo`). A tree has to walk from the root.[^tm-src]
- (b) ✅ `TreeMap` is a red-black tree with guaranteed log(n) `get`: the search follows one path from the root, comparing once per level. log₂(1,000,000) is about 20, and the lesson's run on JDK 17 counted 37 comparisons for the last of a million keys.[^tm-api][^tm-src]
- (c) ❌ About n/2 comparisons is a linear search of an unsorted list, on average.[^al-api]
- (d) ❌ That would mean comparing with every key; the tree discards a whole subtree at each step.[^tm-src]

```yaml
type: single
answer: b
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [treemap-internals]
```

</details>

## `explain-three-structures` What is inside ArrayList, HashMap and TreeMap?

An interviewer asks: "What data structure is behind `ArrayList`, `HashMap` and `TreeMap`, and what does `get` cost in each?" Answer as you would in the interview.

<details>
<summary>Answer</summary>

**Model answer:** An `ArrayList` is a resizable array: `get(i)` reads one slot, so it is constant time. A `HashMap` is an array of buckets: the key's hash code picks a bucket, and only the entries in that bucket are compared with `equals`, so `get` is constant time if the hash codes are well spread. A `TreeMap` is a red-black tree sorted by `compareTo` or a comparator: `get` walks one path from the root, so it is guaranteed log(n), and in return the keys are kept sorted.[^al-api][^hm-api][^tm-api]

- [i1] `ArrayList` is backed by an array, and `get(i)` is constant time
- [i2] `HashMap` is an array of buckets chosen by the key's hash code; `get` compares only within one bucket
- [i3] `HashMap.get` is constant time only if the hash codes are well distributed
- [i4] `TreeMap` is a balanced (red-black) tree ordered by `compareTo` or a comparator, with log(n) `get`

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1}
level: junior
bloom: understand
difficulty: 2
pool: interview
themes: [hash-tables, treemap-internals, arraylist-growth]
```

</details>

## `bucket-of-100` Which bucket?

A `HashMap<Integer, String>` currently has a table of 64 buckets. In which bucket (index from 0) does the OpenJDK 17 implementation put the key `Integer.valueOf(100)`?

<details>
<summary>Answer</summary>

**Answer:** 36

`Integer.hashCode()` is the `int` value, 100.[^integer-hashcode] `HashMap.hash` XORs in the high 16 bits, `100 >>> 16` is 0, so the spread hash is still 100. The index is `(64 - 1) & 100`: 100 is binary `1100100`, and its low six bits `100100` are 36.[^hm-src-hash][^hm-src-getnode]

```yaml
type: numeric
answer: 36
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [hash-tables]
```

</details>

## `first-resize` When does a new HashMap grow?

You create `new HashMap<String, Long>()` and put distinct keys into it, one at a time. Which `put` (counting from 1) makes the OpenJDK 17 implementation double the table from 16 to 32 buckets?

<details>
<summary>Answer</summary>

**Answer:** 13

The Javadoc's default initial capacity is 16 and the default load factor 0.75, and the table is rehashed when the number of entries **exceeds** load factor × capacity.[^hm-api-ctor][^hm-api] 16 × 0.75 = 12, and `putVal` resizes when `++size > threshold`: the 13th entry makes the size 13, which exceeds 12. The 12th does not. Replacing the value of an existing key does not count, because the size does not change.[^hm-src-putval][^hm-src-resize]

```yaml
type: numeric
answer: 13
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [hashmap-resize]
```

</details>

## `ninth-collision` A ninth colliding key in a small table

A `HashMap` has a table of 16 buckets and 8 entries, all with the same hash code, so they share one bucket. You put a 9th key with that same hash code. What does OpenJDK 17 do?

- (a) It converts the bucket into a red-black tree, because the bucket now has more than 8 nodes.
- (b) It doubles the table to 32 buckets and keeps the bucket as a linked list.
- (c) Nothing special: the bucket only grows, and the table grows when the map holds 13 entries.
- (d) It throws an exception, because a bucket can hold at most 8 entries.

<details>
<summary>Answer</summary>

- (a) ❌ Treeification also needs a table of at least `MIN_TREEIFY_CAPACITY` (64) buckets. Below that, `treeifyBin` resizes instead.[^hm-src-treeify]
- (b) ✅ Adding to a bin that already has 8 nodes calls `treeifyBin`; with a table shorter than 64 it calls `resize()`, which doubles the table. Keys with equal hash codes stay together, so the bucket is still a list, now of 9 nodes. The lesson's `Treeify` run shows the table going 16 → 32 → 64 before the bucket turns into `TreeNode`s at the 11th key.[^hm-src-treeify][^hm-src-resize]
- (c) ❌ The load-factor threshold (12 for 16 buckets) is not the only trigger: a long bin forces a resize while the table is small.[^hm-src-putval][^hm-src-treeify]
- (d) ❌ A bucket has no maximum size; long buckets become slower, not invalid.[^hm-src-notes]

```yaml
type: single
answer: b
points: 3
level: middle
bloom: analyze
difficulty: 4
themes: [hash-collisions, hashmap-resize]
```

</details>

## `arraylist-capacity-16` Capacity after 16 adds

On OpenJDK 17, you create `new ArrayList<String>()` and call `add` 16 times. What is the length of its internal array afterwards?

<details>
<summary>Answer</summary>

**Answer:** 22

The no-argument constructor starts with a shared empty array and allocates 10 slots on the first `add`. When the array is full, `grow` asks `ArraysSupport.newLength` for the old length plus half of it: the 11th `add` grows 10 to 15, and the 16th grows 15 to 15 + 7 = 22.[^al-src][^arrayssupport-src] This is an implementation detail: the Javadoc specifies only that adding has constant amortized time cost.[^al-api]

```yaml
type: numeric
answer: 22
points: 2
level: middle
bloom: apply
difficulty: 3
themes: [arraylist-growth, spec-vs-implementation]
```

</details>

## `remove-front-loop` A slow drain of a list

A batch job processes a work list like this:

<!-- snippet -->
```java
List<String> pending = loadPending();   // an ArrayList with 200,000 payment ids
while (!pending.isEmpty()) {
    process(pending.remove(0));
}
```

It takes far longer than processing the same ids in a for-each loop. What is the main cause?

- (a) Each `remove(0)` shifts all remaining elements one slot to the left, so the loop moves about n²/2 elements in total.
- (b) The `ArrayList` allocates a smaller array after each removal, and the copies add up.
- (c) `remove(0)` searches the list for an element equal to `0` before removing it.
- (d) Each call checks for concurrent modification by scanning the list, which is linear.

<details>
<summary>Answer</summary>

- (a) ✅ `remove(int)` shifts the subsequent elements to the left with `System.arraycopy`: n − 1 moves, then n − 2, and so on.[^al-api-remove][^al-src] Reading the list in order, or removing from the end, avoids the shifts; for a queue, `ArrayDeque` removes from the head in constant time.[^arraydeque]
- (b) ❌ The array never shrinks on removal; only `trimToSize` reduces the capacity.[^al-src]
- (c) ❌ On a `List<String>`, `remove(0)` is `remove(int index)`: it removes by position, without searching.[^al-api-remove]
- (d) ❌ Fail-fast checking compares a modification counter; it does not scan the list.[^al-src]

```yaml
type: single
answer: a
points: 2
level: middle
bloom: analyze
difficulty: 2
themes: [arraylist-growth]
```

</details>

## `predict-map-orders` Three maps, one set of keys

What does this program print on JDK 17?

```java
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.TreeMap;

public class Main {
    public static void main(String[] args) {
        Map<Integer, String> hash = new HashMap<>();
        Map<Integer, String> linked = new LinkedHashMap<>();
        Map<Integer, String> tree = new TreeMap<>();
        for (int id : new int[] {5, 34, 18, 2}) {
            hash.put(id, "a");
            linked.put(id, "a");
            tree.put(id, "a");
        }
        System.out.println(hash.keySet());
        System.out.println(linked.keySet());
        System.out.println(tree.keySet());
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
[34, 18, 2, 5]
[5, 34, 18, 2]
[2, 5, 18, 34]
```

- `HashMap`: the table has 16 buckets. `Integer.hashCode()` is the value, so 34, 18 and 2 all land in bucket 2 (their low four bits are `0010`) and 5 in bucket 5. The iterator walks the buckets from 0 upwards, and within bucket 2 the chain is in insertion order: 34, 18, 2.[^integer-hashcode][^hm-src-putval][^hm-src-iterator] This order is an OpenJDK detail; the specification guarantees no order.[^hm-api]
- `LinkedHashMap`: insertion order, guaranteed.[^lhm-api]
- `TreeMap`: sorted by natural ordering, guaranteed.[^tm-api]

```yaml
type: output
answer: |
  [34, 18, 2, 5]
  [5, 34, 18, 2]
  [2, 5, 18, 34]
points: 3
level: middle
bloom: apply
difficulty: 3
themes: [iteration-order, hash-tables]
```

</details>

## `linked-reinsert` Re-inserting and removing in a LinkedHashMap

What does this program print?

```java
import java.util.LinkedHashMap;
import java.util.Map;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> limits = new LinkedHashMap<>();
        limits.put("EUR", 1);
        limits.put("USD", 2);
        limits.put("GBP", 3);
        limits.put("EUR", 10);
        limits.remove("USD");
        limits.put("USD", 20);
        System.out.println(limits);
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
{EUR=10, GBP=3, USD=20}
```

In an insertion-ordered `LinkedHashMap`, re-inserting `EUR` with `put` replaces the value and keeps its place: the order "is not affected if a key is re-inserted".[^lhm-api] Removing `USD` unlinks its entry; the next `put("USD", …)` is a new insertion, so it is linked at the tail.[^lhm-src]

```yaml
type: output
answer: |
  {EUR=10, GBP=3, USD=20}
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [iteration-order]
```

</details>

## `explain-hashmap` How does HashMap work?

An interviewer asks: "How does `HashMap` work? What happens on `put` and `get`, on a collision, and when the map fills up?" Answer as you would in the interview.

<details>
<summary>Answer</summary>

**Model answer:** A `HashMap` is an array of buckets whose length is a power of two. `put` and `get` call the key's `hashCode()`, mix the high bits into the low ones, and take `(n - 1) & hash` as the bucket index. In the bucket, a node matches if its stored hash is equal and the key is the same object or `equals` returns true; `put` replaces that node's value, or appends a new node. Keys whose hashes select the same bucket collide and form a linked list. Since Java 8, adding a key to a bucket that already has 8 nodes turns it into a red-black tree if the table has at least 64 buckets (otherwise the table is resized), which bounds the worst case at O(log n) for keys that are `Comparable`. When the size exceeds capacity × load factor (0.75 by default), the table doubles, and each node either stays at its index or moves up by the old capacity.[^hm-api][^hm-src-hash][^hm-src-getnode][^hm-src-putval][^hm-src-resize][^hm-src-treeify][^jep180]

- [i1] An array (table) of buckets indexed by the spread hash code, `(n - 1) & hash`
- [i2] Within a bucket, a key is found by comparing the stored hash, then `==` or `equals`
- [i3] Colliding keys share a bucket as a linked list; since Java 8 a long bucket becomes a red-black tree (a key added to a bin of 8, table of at least 64)
- [i4] When size exceeds capacity × load factor (0.75 by default), the table doubles and entries are redistributed
- [i5] The table length is a power of two, so the index is a cheap bit mask, and a resize moves each node to its old index or old index + old capacity

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: middle
bloom: understand
difficulty: 3
pool: interview
themes: [hash-tables, hash-collisions, hashmap-resize]
```

</details>

## `treenode-histogram` Thousands of TreeNodes in a heap histogram

A pricing service has become slower every week as its in-memory map of instruments grows. CPU profiles show time in `HashMap.getNode` and `HashMap$TreeNode.find`. A heap histogram (`jcmd <pid> GC.class_histogram`) shows about 400,000 instances of `java.util.HashMap$TreeNode`. What is the most likely cause?

- (a) Many keys of the map share a few hash codes, so they pile up in a few buckets that have been converted to trees.
- (b) The map was created without an initial capacity, so the JDK converts it to trees as it grows.
- (c) A `TreeMap` was used instead of a `HashMap`, and its entries show up as `HashMap$TreeNode`.
- (d) The map is a `LinkedHashMap` in access order, which stores its entries as tree nodes.

<details>
<summary>Answer</summary>

- (a) ✅ Buckets become trees only when one bin reaches 8 nodes; with well-distributed hash codes tree bins are rare, so hundreds of thousands of `TreeNode`s mean heavy collisions, typically a `hashCode` that ignores most of the key's fields. Lookups then search trees (or scan them, if the keys are not `Comparable`), which matches the profile.[^hm-src-notes][^hm-src-treeify][^hm-src-treenode]
- (b) ❌ Growing without an initial capacity costs resizes, but resizing spreads entries over more buckets; it does not create tree bins.[^hm-src-resize][^hm-src-treeify]
- (c) ❌ A `TreeMap` stores its mappings as `TreeMap$Entry` objects, a different class.[^tm-src]
- (d) ❌ Access order is kept in the `before`/`after` links of `LinkedHashMap.Entry`; it has nothing to do with tree bins.[^lhm-src]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 3
themes: [hash-collisions]
```

</details>

## `fix-colliding-key` Fixing a key that collides

An account index uses this key class, and lookups have become slow:

<!-- snippet -->
```java
final class AccountKey {
    final String bankCode;      // about 40 distinct values
    final String accountNumber; // unique per bank
    @Override public boolean equals(Object o) {
        return o instanceof AccountKey k
                && k.bankCode.equals(bankCode) && k.accountNumber.equals(accountNumber);
    }
    @Override public int hashCode() { return bankCode.hashCode(); }
}
```

Which changes, each on its own, would bring a lookup back from searching a large part of a bucket to about O(1) or O(log n)? Select all that apply.

- (a) Compute `hashCode` from both `bankCode` and `accountNumber`, for example with `Objects.hash(bankCode, accountNumber)`.
- (b) Replace the class with `record AccountKey(String bankCode, String accountNumber)` and drop the hand-written methods.
- (c) Create the map with a ten times larger initial capacity.
- (d) Make `AccountKey` implement `Comparable<AccountKey>`, ordering by bank code and then account number.
- (e) Create the map with a load factor of 0.25 instead of 0.75.

<details>
<summary>Answer</summary>

- (a) ✅ The hash code then depends on every field `equals` compares, so different accounts get different hash codes and spread over the buckets.[^object-hashcode][^hm-api]
- (b) ✅ A record's implicitly provided `hashCode` is derived by combining hashes from each component, so `accountNumber` now contributes; the precise algorithm is unspecified, but it must combine every component. Its `equals` compares all components.[^record-hashcode]
- (c) ❌ Keys with the same hash code always select the same bucket, whatever the table length. More buckets do not separate them.[^hm-src-getnode]
- (d) ✅ The Javadoc says that when keys are `Comparable`, `HashMap` may use comparison order to help break ties. In OpenJDK 17 the overfull buckets are tree bins, and keys with equal hashes of a class `C implements Comparable<C>` are ordered by `compareTo`, which gives O(log n) lookups within the bucket. It mitigates the bad hash (an implementation behaviour, not a specified bound) rather than fixing it.[^hm-api][^hm-src-notes][^hm-src-treenode]
- (e) ❌ A lower load factor only means more buckets for the same number of entries; colliding keys still share one bucket.[^hm-api][^hm-src-getnode]

```yaml
type: multi
answer: [a, b, d]
scoring: partial
points: 3
level: senior
bloom: evaluate
difficulty: 3
themes: [hash-collisions, hashcode-contract]
```

</details>

## `presize-broke-snapshot` A snapshot test broke after a performance fix

A service builds a JSON object from a `HashMap<String, Object>` of about 20 fields. A colleague changed `new HashMap<>()` to `new HashMap<>(256)` to avoid resizes. No field values changed, but a snapshot test that compares the JSON text now fails because the fields come out in a different order. What happened?

- (a) The iteration order of a `HashMap` follows its bucket layout, and with more buckets the same keys land in other buckets.
- (b) A larger initial capacity changes the `hashCode()` of the `String` keys.
- (c) A pre-sized `HashMap` iterates in insertion order, while a default one sorts its keys.
- (d) The JSON library reads a pre-sized map with a different serializer that sorts the keys.

<details>
<summary>Answer</summary>

- (a) ✅ The bucket index is `(n - 1) & hash`, so it depends on the table length, and the iterator walks the table bucket by bucket. The specification guarantees no order at all. Fix the test to compare parsed JSON objects, or build the response from a `LinkedHashMap` or `TreeMap` if the order matters to clients.[^hm-src-getnode][^hm-src-iterator][^hm-api][^lhm-api]
- (b) ❌ `String.hashCode` is specified by a formula over the characters; it does not depend on any map.[^string-hashcode]
- (c) ❌ No `HashMap` keeps insertion order or sorts keys, pre-sized or not; that is what `LinkedHashMap` and `TreeMap` are for.[^hm-api][^lhm-api][^tm-api]
- (d) ❌ The map's class and contents are the same; only its internal table length changed, and that is invisible to a serializer except through the iteration order.[^hm-src-iterator]

```yaml
type: single
answer: a
points: 2
level: senior
bloom: analyze
difficulty: 2
themes: [iteration-order, spec-vs-implementation]
```

</details>

## `index-memory` Memory of an account index

You plan an index of 3,000,000 accounts in a `HashMap`, created as `new HashMap<>(4_000_001)`. On your JVM a `HashMap$Node` takes 32 bytes and each table slot is a 4-byte reference. How much memory do the map's own structures (nodes and table, without keys and values) take, in millions of bytes? Round to one decimal place.

<details>
<summary>Answer</summary>

**Answer:** 112.8 (accepted: 111.8 to 113.8)

OpenJDK rounds the requested capacity up to a power of two: 4,000,001 becomes 2²² = 4,194,304 buckets.[^hm-src-table] That is more than 3,000,000 / 0.75 = 4,000,000, so the map never resizes while loading.[^hm-api] Table: 4,194,304 × 4 = 16,777,216 bytes. Nodes: 3,000,000 × 32 = 96,000,000 bytes. Total: about 112.8 million bytes, about 37.6 bytes per entry, before counting the key and value objects. The lesson measured 32 bytes per node on JDK 17 with default settings; other JVM configurations differ.

```yaml
type: numeric
answer: 112.8
tolerance: 1
points: 3
level: senior
bloom: apply
difficulty: 3
themes: [memory-footprint, hashmap-resize]
```

</details>

## `spec-or-implementation` Guarantee or implementation detail?

An interviewer asks: "Which of these can production code rely on? `ArrayList` grows by 50%. `HashMap` iterates in bucket order. `TreeMap.get` is O(log n). `LinkedHashMap` iterates in insertion order. A long bucket turns into a red-black tree after 8 entries." Answer as you would in the interview, with a reason for each.

<details>
<summary>Answer</summary>

**Model answer:** Only what the Java SE API specifies is a contract. `TreeMap` guarantees log(n) for `get`, `put`, `containsKey` and `remove`, and `LinkedHashMap` specifies insertion order (or access order): code may rely on both. The rest is OpenJDK 17 behaviour: the `ArrayList` Javadoc leaves the growth policy unspecified beyond amortized constant-time `add`; `HashMap` makes no ordering guarantee and its order changes with capacity, resizes and JDK versions, as JEP 180 did in Java 8; the treeification thresholds are constants in the source, and the Javadoc only says comparison order "may" be used to break ties. Code and tests that depend on those details break when the data, the capacity or the JDK changes.[^al-api][^hm-api][^tm-api][^lhm-api][^jep180][^hm-src-treeify]

- [i1] `TreeMap`'s log(n) cost and `LinkedHashMap`'s insertion order are specified, so code may rely on them
- [i2] `ArrayList`'s 50% growth is an implementation detail; only amortized constant-time `add` is specified
- [i3] `HashMap` iteration order is not specified, and changes with capacity, resizes or the JDK (JEP 180 changed it)
- [i4] The tree-bin threshold (`TREEIFY_THRESHOLD` = 8, with a table of at least 64) is an OpenJDK constant, not part of the API
- [i5] Tests and API output should not depend on implementation details: use ordered structures or compare with `equals`

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: senior
bloom: evaluate
difficulty: 3
pool: interview
themes: [spec-vs-implementation, iteration-order]
```

</details>

## `flooding-defence` Hash flooding at the edge of a service

A security review asks how a public endpoint that parses form fields into a `HashMap<String, String>` is exposed to hash flooding on JDK 17. Which statement is accurate?

- (a) It is immune: since Java 8, `HashMap` randomizes `String` hash codes per JVM run, so attackers cannot predict collisions.
- (b) Colliding `String` keys still share one bucket, but the bucket becomes a tree ordered by `compareTo`, so each lookup costs O(log n) instead of a scan; limiting the number of parameters per request is still worth doing.
- (c) It is fully exposed: every lookup in a flooded bucket scans all colliding keys, as before Java 8.
- (d) It is immune as long as the map is created with a large enough initial capacity.

<details>
<summary>Answer</summary>

- (a) ❌ `String.hashCode` is specified by a fixed formula, which is what makes collisions such as `"Aa"` / `"BB"` predictable; JEP 180 removed the earlier alternative string-hashing mechanism instead of adding randomization.[^string-hashcode][^jep180]
- (b) ✅ `String` implements `Comparable<String>`, so a tree bin orders colliding strings by `compareTo` and keeps the worst case at O(log n); JEP 180 added this protection for `Comparable` keys. Each lookup and insert still costs a tree walk with string comparisons, so servers also cap the number of parameters, as Tomcat's `maxParameterCount` does.[^jep180][^hm-src-notes][^tomcat]
- (c) ❌ That was the situation reported in 2011, before tree bins; for `Comparable` keys such as `String`, lookups no longer scan the bucket.[^ocert][^jep180]
- (d) ❌ Keys with the same hash code share a bucket whatever the table length.[^hm-src-getnode]

```yaml
type: single
answer: b
points: 2
level: senior
bloom: evaluate
difficulty: 3
themes: [hash-collisions]
```

</details>

[^al-api]: [ArrayList (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html)
[^al-api-remove]: [ArrayList.remove(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html#remove(int))
[^al-src]: [OpenJDK jdk17u, `ArrayList.java`: `elementData`, the constructors, `grow`, `fastRemove`, `trimToSize`, the iterator's `checkForComodification`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ArrayList.java)
[^arrayssupport-src]: [OpenJDK jdk17u, `ArraysSupport.java`: `newLength`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/jdk/internal/util/ArraysSupport.java)
[^linkedlist]: [LinkedList (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedList.html)
[^arraydeque]: [ArrayDeque (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html)
[^hm-api]: [HashMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)
[^hm-api-ctor]: [HashMap() constructor (Java SE 21 API): default initial capacity (16) and load factor (0.75)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html#%3Cinit%3E())
[^hm-src-notes]: [OpenJDK jdk17u, `HashMap.java`: "Implementation notes" comment](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-hash]: [OpenJDK jdk17u, `HashMap.java`: `hash(Object)`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-table]: [OpenJDK jdk17u, `HashMap.java`: field `table`, `tableSizeFor`, the `HashMap(int, float)` constructor](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-getnode]: [OpenJDK jdk17u, `HashMap.java`: `getNode(Object)`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-putval]: [OpenJDK jdk17u, `HashMap.java`: `putVal`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-resize]: [OpenJDK jdk17u, `HashMap.java`: `resize()`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-treeify]: [OpenJDK jdk17u, `HashMap.java`: `TREEIFY_THRESHOLD`, `MIN_TREEIFY_CAPACITY`, `treeifyBin`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-treenode]: [OpenJDK jdk17u, `HashMap.java`: `TreeNode.find`, `tieBreakOrder`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-iterator]: [OpenJDK jdk17u, `HashMap.java`: `HashIterator`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^lhm-api]: [LinkedHashMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html)
[^lhm-src]: [OpenJDK jdk17u, `LinkedHashMap.java`: class `Entry` (`before`, `after`), `linkNodeLast`, `afterNodeRemoval`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/LinkedHashMap.java)
[^tm-api]: [TreeMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html)
[^tm-src]: [OpenJDK jdk17u, `TreeMap.java`: class `Entry`, `getEntry`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/TreeMap.java)
[^integer-hashcode]: [Integer.hashCode (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#hashCode())
[^string-hashcode]: [String.hashCode (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#hashCode())
[^object-hashcode]: [Object.hashCode (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#hashCode())
[^record-hashcode]: [Record.hashCode and Record.equals (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#hashCode())
[^jep180]: [JEP 180: Handle Frequent HashMap Collisions with Balanced Trees (Java 8)](https://openjdk.org/jeps/180)
[^ocert]: [oCERT-2011-003: multiple implementations denial-of-service via hash algorithm collision](https://ocert.org/advisories/ocert-2011-003.html)
[^tomcat]: [Apache Tomcat 10.1 Configuration Reference: The HTTP Connector, `maxParameterCount`](https://tomcat.apache.org/tomcat-10.1-doc/config/http.html)
