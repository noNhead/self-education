---
id: java.core-apis.collections-internals
title: "How HashMap, ArrayList and TreeMap work"
lang: en
track: Dev/Java
module: 03-core-apis
order: 40
level: middle
levels: [junior, middle, senior]
interview_relevance: high
optional: false
outcomes:
  junior:
    - "Explain why get by index in an ArrayList and get by key in a HashMap or TreeMap do not look at every element"
  middle:
    - "Explain how HashMap stores and finds entries: hash spreading, buckets, resizing and tree bins"
    - "Explain how ArrayList grows and what adding and removing elements cost"
    - "Predict the iteration order of HashMap, HashSet, LinkedHashMap, TreeMap and Set.of, and say which orders are guaranteed"
  senior:
    - "Tell documented guarantees from OpenJDK implementation details, and keep code and tests independent of the details"
    - "Diagnose a HashMap slowed down by colliding hash codes, and fix the key or the input"
    - "Estimate the memory of a large in-memory index and size its map or list up front"
prerequisites:
  - java.core-apis.collections
  - java.oop.equals-hashcode-tostring
  - java.basics.arrays
tags: [hashmap, arraylist, treemap, linkedhashmap, hashing, collections, performance]
applies_to: "Java SE 17+ (examples run on JDK 17 HotSpot; internals are OpenJDK 17 source, unchanged in OpenJDK 21 for the code shown; guarantees quoted from the Java SE 21 API)"
estimated_minutes: 35
sources:
  - id: jdk21-hashmap
    title: "Java SE 21 API: HashMap"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html
    tier: 1
  - id: jdk21-arraylist
    title: "Java SE 21 API: ArrayList"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html
    tier: 1
  - id: jdk21-linkedhashmap
    title: "Java SE 21 API: LinkedHashMap"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html
    tier: 1
  - id: jdk21-treemap
    title: "Java SE 21 API: TreeMap"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html
    tier: 1
  - id: jdk21-hashset
    title: "Java SE 21 API: HashSet, LinkedHashSet, Set (unmodifiable sets), Map (unmodifiable maps)"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html
    tier: 1
  - id: jdk21-hashcodes
    title: "Java SE 21 API: Object.hashCode, Record.hashCode, String.hashCode, Integer.hashCode"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#hashCode()
    tier: 1
  - id: jdk17u-hashmap
    title: "OpenJDK jdk17u source: java/util/HashMap.java"
    url: https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java
    tier: 1
  - id: jdk17u-arraylist
    title: "OpenJDK jdk17u source: java/util/ArrayList.java and jdk/internal/util/ArraysSupport.java"
    url: https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ArrayList.java
    tier: 1
  - id: jdk17u-linkedhashmap
    title: "OpenJDK jdk17u source: java/util/LinkedHashMap.java, HashSet.java"
    url: https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/LinkedHashMap.java
    tier: 1
  - id: jdk17u-treemap
    title: "OpenJDK jdk17u source: java/util/TreeMap.java"
    url: https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/TreeMap.java
    tier: 1
  - id: jdk17u-immutablecollections
    title: "OpenJDK jdk17u source: java/util/ImmutableCollections.java, java/lang/Enum.java"
    url: https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ImmutableCollections.java
    tier: 1
  - id: jdk21u-source
    title: "OpenJDK jdk21u source: java/util/HashMap.java, ArrayList.java, jdk/internal/util/ArraysSupport.java"
    url: https://github.com/openjdk/jdk21u/blob/master/src/java.base/share/classes/java/util/HashMap.java
    tier: 1
  - id: jep-180
    title: "JEP 180: Handle Frequent HashMap Collisions with Balanced Trees"
    url: https://openjdk.org/jeps/180
    tier: 1
  - id: jdk21-jcmd
    title: "JDK 21 Tool Specifications: jcmd (GC.class_histogram); Java SE 21 API: DiagnosticCommandMBean"
    url: https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html
    tier: 1
  - id: ocert-2011-003
    title: "oCERT-2011-003: multiple implementations denial-of-service via hash algorithm collision"
    url: https://ocert.org/advisories/ocert-2011-003.html
    tier: 1
  - id: crosby-wallach-2003
    title: "Crosby and Wallach, Denial of Service via Algorithmic Complexity Attacks, USENIX Security 2003"
    url: https://www.usenix.org/conference/12th-usenix-security-symposium/denial-service-algorithmic-complexity-attacks
    tier: 2
  - id: tomcat-http-connector
    title: "Apache Tomcat 10.1 Configuration Reference: The HTTP Connector (maxParameterCount)"
    url: https://tomcat.apache.org/tomcat-10.1-doc/config/http.html
    tier: 1
verification:
  status: verified
  checked_at: 2026-12-01
  checked_by: [verify-content]
---

# How HashMap, ArrayList and TreeMap work

> **Why it matters:** "How does `HashMap` work?" comes up in Java interviews at every level, and the answer explains real behaviour: why a lookup is fast, why a map's order changes, why a list that grows one element at a time allocates garbage. A senior engineer meets the same internals in production as a service that slows down because of colliding keys, a heap full of map entries, or a test that broke after a JDK upgrade.

## TL;DR

- An `ArrayList` keeps its elements in an array and grows it when it is full; in OpenJDK 17 the new array is about 1.5 times the old one, so `add` at the end costs amortized constant time, while `add` or `remove` in the middle shifts every element after the index.[^al-api][^al-src-grow][^arrayssupport-src]
- A `HashMap` is an array of buckets. The key's `hashCode()` is mixed (`h ^ (h >>> 16)`) and masked with the table length minus one (the length is always a power of two) to pick a bucket; only the entries in that bucket are compared with `equals`.[^hm-src-hash][^hm-src-table][^hm-src-getnode]
- When the number of entries exceeds capacity × load factor (0.75 by default), the table doubles and every bucket splits into two. A key added to a bucket that already holds 8 entries turns the bucket into a red-black tree, once the table has at least 64 buckets.[^hm-api][^hm-src-resize][^hm-src-treeify]
- A `TreeMap` is a red-black tree ordered by `compareTo` or a `Comparator`, with guaranteed log(n) `get`, `put`, `containsKey` and `remove`; a `LinkedHashMap` is a `HashMap` plus a doubly linked list that fixes the iteration order.[^tm-api][^lhm-api]
- Only some orders are guaranteed: `TreeMap` (sorted) and `LinkedHashMap` (insertion or access order) are; `HashMap` and `HashSet` follow the bucket layout, which changes with capacity and JDK version; `Set.of` and `Map.of` change from one JVM run to the next on JDK 17.[^hm-api][^jep180][^set-unmodifiable][^ic-src]
- Tree bins keep a flooded bucket at O(log n) only when the keys are `Comparable`; with a bad `hashCode` and non-comparable keys, a lookup still scans the bucket. A heap histogram full of `HashMap$TreeNode` objects is the sign.[^hm-src-notes][^jep180][^jcmd]

## Junior: what is inside an ArrayList, a HashMap and a TreeMap

The [Collections](../../03-core-apis/collections/) lesson lists what each class guarantees and what its operations cost. This lesson shows the data structures that make those costs true. A junior needs the three pictures below; the middle layer takes them apart.

- **`ArrayList`** is a resizable array: it stores the elements in an internal array and keeps a count of how many slots are used.[^al-api][^al-src-grow] `get(i)` reads slot `i` directly, which is why it runs in constant time.[^al-api] The array itself works like the ones in [Arrays](../../01-basics/arrays/).
- **`HashMap`** is a hash table: an array of **buckets**. The key's `hashCode()` decides which bucket an entry goes to, and `get` looks only in that bucket, so the cost does not grow with the size of the map as long as the hash codes are spread well.[^hm-api][^hm-src-getnode] This is why keys need a correct `hashCode` and `equals`: see [equals(), hashCode() and toString()](../../02-oop/equals-hashcode-tostring/).
- **`TreeMap`** is a red-black tree: a balanced binary search tree sorted by key. Each comparison sends the search left or right, so a lookup follows one path from the root and costs log(n).[^tm-api][^tm-src]

You can count the work. This program looks up the same account in a list, a hash map and a tree map of a million accounts, and counts how many times the key's `equals` or `compareTo` is called:

```java title="CountWork.java"
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class CountWork {
    static long equalsCalls, compareCalls;

    record AccountId(long number) implements Comparable<AccountId> {
        @Override public boolean equals(Object o) {
            equalsCalls++;
            return o instanceof AccountId other && other.number == number;
        }
        @Override public int hashCode() { return Long.hashCode(number); }
        @Override public int compareTo(AccountId o) {
            compareCalls++;
            return Long.compare(number, o.number);
        }
    }

    public static void main(String[] args) {
        int n = 1_000_000;
        List<AccountId> list = new ArrayList<>();
        Map<AccountId, String> hash = new HashMap<>();
        Map<AccountId, String> tree = new TreeMap<>();
        for (long i = 0; i < n; i++) {
            list.add(new AccountId(i));
            hash.put(new AccountId(i), "owner" + i);
            tree.put(new AccountId(i), "owner" + i);
        }
        AccountId wanted = new AccountId(n - 1);           // the last account
        equalsCalls = 0;
        list.contains(wanted);
        System.out.println("ArrayList.contains: " + equalsCalls + " equals calls");
        equalsCalls = 0;
        hash.get(wanted);
        System.out.println("HashMap.get:        " + equalsCalls + " equals call");
        compareCalls = 0;
        tree.get(wanted);
        System.out.println("TreeMap.get:        " + compareCalls + " compareTo calls");
    }
}
```

Output on JDK 17:

```text
ArrayList.contains: 1000000 equals calls
HashMap.get:        1 equals call
TreeMap.get:        37 compareTo calls
```

`contains` on a list compares the element with every element until it finds a match, which is the linear time the Javadoc documents.[^al-api] The `HashMap` went straight to one bucket and called `equals` once. The `TreeMap` walked one path from the root of the tree: 37 comparisons for a million keys, because its documented cost grows with log(n), not with n.[^tm-api] That is the whole junior picture: an array indexed by position, an array of buckets indexed by hash, and a sorted tree.

## Middle: how the three classes work inside

Everything in this layer describes the OpenJDK 17 source. The Javadoc promises less, and the senior layer separates the two. For the parts shown here (the hash function, `putVal`, `resize`, `treeifyBin`, `ArrayList.grow` and `ArraysSupport.newLength`), the OpenJDK 21 source is the same.[^jdk21u]

### HashMap: a table of nodes

A `HashMap` holds three things: `table`, an array of `Node` objects; `size`, the number of mappings; and `threshold`, the size at which the table grows (capacity × load factor).[^hm-src-table] Each `Node` stores the key's hash, the key, the value and a `next` link to the following node in the same bucket.[^hm-src-node] The table is "initialized on first use", and "when allocated, length is always a power of two".[^hm-src-table]

The diagram shows a table of 16 buckets with keys 2, 33, 17 and 1: bucket 1 holds a chain of three nodes, bucket 2 holds one, and a bucket with many colliding keys holds a tree of `TreeNode` objects instead of a chain.[^hm-src-table][^hm-src-notes]

```mermaid
flowchart LR
  table["table: Node[16]"] -->|"slot 0"| e0["null"]
  table -->|"slot 1"| n33["Node 33"]
  n33 -->|"next"| n17["Node 17"]
  n17 -->|"next"| n1["Node 1"]
  table -->|"slot 2"| n2["Node 2"]
  table -->|"slot 7"| root["TreeNode (root of a red-black tree)"]
  root -->|"left"| tl["TreeNode"]
  root -->|"right"| tr["TreeNode"]
```

### Picking a bucket: hash spreading and a power-of-two table

`HashMap` does not use `hashCode()` directly. Its `hash` method XORs the high 16 bits into the low 16, and a `null` key gets hash 0:[^hm-src-hash]

<!-- snippet -->
```java
static final int hash(Object key) {            // OpenJDK 17, java.util.HashMap
    int h;
    return (key == null) ? 0 : (h = key.hashCode()) ^ (h >>> 16);
}
```

The bucket index is `(n - 1) & hash`, where `n` is the table length.[^hm-src-getnode] Because `n` is a power of two, `n - 1` is a mask of the low bits (15 is binary `1111`), so the index is the low bits of the hash, and computing it takes one AND instead of a division. The cost of the mask is that only the low bits count: the source comment explains that hashes which differ only in bits above the mask "will always collide", and that XORing in the shifted high bits is "the cheapest possible way" to reduce such losses and let the highest bits affect the index.[^hm-src-hash] This program computes the bucket for three account ids in a new map of 16 buckets:

```java title="BucketIndex.java"
public class BucketIndex {
    public static void main(String[] args) {
        int buckets = 16;                                    // a new HashMap's table length
        for (String account : new String[] {"ACC-1", "ACC-2", "ACC-10"}) {
            int h = account.hashCode();
            int spread = h ^ (h >>> 16);                     // mixes the high bits in
            int index = (buckets - 1) & spread;              // the low 4 bits of spread
            System.out.println(account + " hashCode=" + h + " bucket=" + index);
        }
    }
}
```

Output:

```text
ACC-1 hashCode=62090693 bucket=6
ACC-2 hashCode=62090694 bucket=5
ACC-10 hashCode=1924811531 bucket=1
```

`String.hashCode` is specified as `s[0]*31^(n-1) + … + s[n-1]` in `int` arithmetic, so these numbers are the same on every JVM.[^string-hashcode] [equals(), hashCode() and toString()](../../02-oop/equals-hashcode-tostring/) draws the rest of the lookup path: `get` goes to the bucket, skips nodes whose stored hash differs, and compares the key with `==` or `equals`.[^hm-src-getnode] If the first node of the bucket is a `TreeNode`, the search continues in the tree instead of along the chain.[^hm-src-getnode]

### put, collisions and chains

The flowchart shows what `put` does in `putVal`, including the two moments when the map changes shape: a resize and a treeification.[^hm-src-putval][^hm-src-treeify]

```mermaid
flowchart TD
  put["put(key, value)"] --> empty{"table allocated?"}
  empty -->|"no"| first["resize(): allocate the table"]
  first --> slot{"bucket empty?"}
  empty -->|"yes"| slot
  slot -->|"yes"| newnode["store a new Node in the slot"]
  slot -->|"no"| same{"a node with the same key?"}
  same -->|"yes"| replace["replace the value, return the old one"]
  same -->|"no"| append["append a new node to the chain (or insert into the tree)"]
  append --> long{"chain had 8 nodes?"}
  long -->|"yes"| treeify["treeifyBin()"]
  long -->|"no"| grow{"++size #gt; threshold?"}
  treeify --> grow
  newnode --> grow
  grow -->|"yes"| resize["resize(): double the table"]
```

Details that matter:

- A new node goes to the **end** of the bucket's chain, so within one bucket the chain keeps insertion order.[^hm-src-putval]
- Replacing the value of an existing key does not change `size` and never triggers a resize.[^hm-src-putval]
- The resize check is `++size > threshold`: with the defaults (16 buckets, load factor 0.75, threshold 12), the 13th entry doubles the table.[^hm-src-putval][^hm-src-resize]

### Resizing: doubling the table and splitting buckets

The Javadoc says that when the number of entries exceeds load factor × capacity, the table is rehashed into approximately twice the number of buckets.[^hm-api] The source does exactly double it: `resize()` allocates a new array of twice the length and moves every node.[^hm-src-resize] The table length is internal, but reflection can read it. On JDK 17 that needs `--add-opens`, because `java.base` does not open `java.util` to your code (see [Encapsulation, packages and access modifiers](../../02-oop/encapsulation-and-packages/)):

```java title="Buckets.java"
import java.lang.reflect.Field;
import java.util.HashMap;
import java.util.Map;

// Run with: java --add-opens java.base/java.util=ALL-UNNAMED Buckets.java
public class Buckets {
    static int tableLength(HashMap<?, ?> map) throws Exception {
        Field f = HashMap.class.getDeclaredField("table");   // internal field, OpenJDK only
        f.setAccessible(true);
        Object[] table = (Object[]) f.get(map);
        return table == null ? 0 : table.length;
    }

    public static void main(String[] args) throws Exception {
        HashMap<Integer, String> map = new HashMap<>();
        System.out.println("new HashMap(): table length " + tableLength(map));
        for (int i = 1; i <= 25; i++) {
            int before = tableLength(map);
            map.put(i, "v" + i);
            int after = tableLength(map);
            if (after != before) {
                System.out.println("put #" + i + ": table " + before + " -> " + after);
            }
        }
        HashMap<Integer, String> sized = new HashMap<>(100);
        sized.put(1, "v1");
        System.out.println("new HashMap(100): table length " + tableLength(sized));
    }
}
```

Output on JDK 17:

```text
new HashMap(): table length 0
put #1: table 0 -> 16
put #13: table 16 -> 32
put #25: table 32 -> 64
new HashMap(100): table length 128
```

A new map has no table at all; the first `put` allocates 16 buckets.[^hm-src-table][^hm-src-resize] The table doubled at the 13th and the 25th entry, when `size` passed 12 (16 × 0.75) and then 24 (32 × 0.75).[^hm-src-resize] A requested capacity of 100 became 128: the constructor rounds it up to the next power of two (`tableSizeFor`).[^hm-src-table]

Doubling a power-of-two table adds one bit to the mask, so each node either keeps its index `j` or moves to `j + oldCapacity`, depending on that one bit of its hash (`hash & oldCap`). `resize()` splits each chain into a "lo" list and a "hi" list in one pass and, as its comment says, preserves their order.[^hm-src-resize] No `hashCode()` is called again: the node stores its hash.[^hm-src-node] Here keys 33, 17 and 1 share bucket 1 of 16, and after a resize to 32 buckets key 17 moves to bucket 17:

```java title="ResizeOrder.java"
import java.util.HashMap;
import java.util.Map;

public class ResizeOrder {
    static int bucket(Object key, int tableLength) {
        int h = key.hashCode();
        return (tableLength - 1) & (h ^ (h >>> 16));        // what HashMap computes
    }

    public static void main(String[] args) {
        Map<Integer, String> map = new HashMap<>();          // 16 buckets
        for (int id : new int[] {33, 17, 1}) map.put(id, "acc" + id);
        System.out.println("16 buckets: " + map.keySet() + "  buckets "
                + bucket(33, 16) + " " + bucket(17, 16) + " " + bucket(1, 16));

        for (int id = 100; id < 110; id++) map.put(id, "tmp"); // 13 entries > 12: resize
        for (int id = 100; id < 110; id++) map.remove(id);
        System.out.println("32 buckets: " + map.keySet() + "  buckets "
                + bucket(33, 32) + " " + bucket(17, 32) + " " + bucket(1, 32));
    }
}
```

Output on JDK 17:

```text
16 buckets: [33, 17, 1]  buckets 1 1 1
32 buckets: [33, 1, 17]  buckets 1 17 1
```

`Integer.hashCode()` is the `int` value itself, so the bucket of a small `Integer` is the value masked by the table length.[^integer-hashcode] The same three keys now iterate in another order, because the iterator walks the table from slot 0 upwards and follows each chain.[^hm-src-iterator] Removing the temporary keys did not shrink the table: `resize()` only allocates the first table or doubles it, so a map that was once big keeps its big table.[^hm-src-resize]

A resize visits every node, which is why the Javadoc recommends creating a map that will hold many mappings with a sufficiently large capacity.[^hm-api] [Collections](../../03-core-apis/collections/) shows how to compute that capacity from the load factor.

### Tree bins: when a long bucket becomes a red-black tree

Since Java 8 (JEP 180), a bucket with many entries can switch from a linked list to a balanced tree, which improves the worst case of a bucket "from O(n) to O(log n)".[^jep180] Three constants in the OpenJDK 17 source control it:[^hm-src-treeify]

| Constant | Value | Meaning |
|----------|-------|---------|
| `TREEIFY_THRESHOLD` | 8 | a bin is converted to a tree when an element is added to a bin with at least this many nodes[^hm-src-treeify] |
| `MIN_TREEIFY_CAPACITY` | 64 | the smallest table that may have tree bins; below it, the table is resized instead[^hm-src-treeify] |
| `UNTREEIFY_THRESHOLD` | 6 | a tree bin split by a resize that has at most this many nodes becomes a list again[^hm-src-treeify][^hm-src-treenode] |

This program puts keys that all return the same hash code into one map and prints, after each `put`, the table length and the class of the shared bucket's first node:

```java title="Treeify.java"
import java.lang.reflect.Field;
import java.util.HashMap;

// Run with: java --add-opens java.base/java.util=ALL-UNNAMED Treeify.java
public class Treeify {
    record Iban(String value) implements Comparable<Iban> {
        @Override public int hashCode() { return 42; }        // every key collides
        @Override public int compareTo(Iban o) { return value.compareTo(o.value); }
    }

    static String describe(HashMap<?, ?> map) throws Exception {
        Field f = HashMap.class.getDeclaredField("table");
        f.setAccessible(true);
        Object[] table = (Object[]) f.get(map);
        Object first = table[42 & (table.length - 1)];         // the bucket all keys share
        return "table " + table.length + ", bucket holds " + first.getClass().getSimpleName();
    }

    public static void main(String[] args) throws Exception {
        HashMap<Iban, Long> balances = new HashMap<>();
        for (int i = 1; i <= 12; i++) {
            balances.put(new Iban("DE" + i), 100L * i);
            System.out.println("size " + i + ": " + describe(balances));
        }
    }
}
```

Output on JDK 17:

```text
size 1: table 16, bucket holds Node
size 2: table 16, bucket holds Node
size 3: table 16, bucket holds Node
size 4: table 16, bucket holds Node
size 5: table 16, bucket holds Node
size 6: table 16, bucket holds Node
size 7: table 16, bucket holds Node
size 8: table 16, bucket holds Node
size 9: table 32, bucket holds Node
size 10: table 64, bucket holds Node
size 11: table 64, bucket holds TreeNode
size 12: table 64, bucket holds TreeNode
```

Adding the 9th key to the 8-node bucket called `treeifyBin`, but the table had fewer than 64 buckets, so it doubled the table instead; the 10th key did the same. The 11th found a table of 64 and turned the bucket into a tree of `TreeNode`s.[^hm-src-treeify] None of these resizes came from the load factor: the map never held more entries than its threshold (12 for 16 buckets).[^hm-src-putval][^hm-src-resize]

How the tree orders its nodes decides how much it helps:

- Tree bins are ordered by hash first. For equal hashes, if the keys are of the same class `C` that `implements Comparable<C>`, `compareTo` decides; this is what gives worst-case O(log n) "when keys either have distinct hashes or are orderable".[^hm-src-notes]
- For equal hashes and keys that are not comparable, insertion breaks ties by class name and `System.identityHashCode`, which keeps the tree consistent but cannot guide a search: a lookup may have to search both subtrees.[^hm-src-treenode] The senior layer measures the difference.
- `TreeNode`s are about twice the size of regular nodes, so they are used only for long bins. A tree bin becomes a list again when a resize leaves it with 6 or fewer nodes, or when removals make the tree too small ("somewhere between 2 and 6 nodes, depending on tree structure").[^hm-src-notes][^hm-src-treenode]
- With well-distributed hash codes, tree bins are rare: the source estimates, for random hash codes and the default load factor, a probability of 0.00000006 that a bin holds 8 nodes.[^hm-src-notes]

The tree inside a bin is the same kind of red-black tree as `TreeMap` uses; the comment says the bins are "structured similarly to those in java.util.TreeMap".[^hm-src-notes] How red-black trees stay balanced is in [Trees and graphs](../../04-algorithms/trees-and-graphs/).

### HashSet and LinkedHashSet are maps underneath

A `HashSet` is backed by a `HashMap` instance.[^hs-api] In OpenJDK 17 each element is a key, every value is the same dummy object `PRESENT`, and `add(e)` is `map.put(e, PRESENT) == null`.[^hs-src] Everything above, buckets, resizing and tree bins, applies to a `HashSet` unchanged. `LinkedHashSet` is the hash table and linked list version;[^lhs-api] in OpenJDK 17 it calls a package-private `HashSet` constructor that creates a `LinkedHashMap`.[^hs-src]

### LinkedHashMap: a hash table plus a doubly linked list

`LinkedHashMap` differs from `HashMap` in that it maintains a doubly-linked list running through all of its entries, and that list defines the iteration order.[^lhm-api] In OpenJDK 17 its `Entry` extends `HashMap.Node` with `before` and `after` links, and the map keeps `head` (the eldest entry) and `tail` (the youngest).[^lhm-src] A new entry is linked at the tail. With access order turned on, `afterNodeAccess` moves an accessed entry to the tail.[^lhm-src]

```java title="LinkedOrder.java"
import java.util.LinkedHashMap;
import java.util.Map;

public class LinkedOrder {
    static void touch(Map<String, Long> m) {
        m.put("EUR", 1L);
        m.put("USD", 2L);
        m.put("GBP", 3L);
        m.put("EUR", 4L);                                    // re-insert an existing key
        m.get("USD");                                        // read a key
    }

    public static void main(String[] args) {
        Map<String, Long> insertion = new LinkedHashMap<>();
        Map<String, Long> access = new LinkedHashMap<>(16, 0.75f, true);
        touch(insertion);
        touch(access);
        System.out.println("insertion order: " + insertion);
        System.out.println("access order:    " + access);
    }
}
```

Output:

```text
insertion order: {EUR=4, USD=2, GBP=3}
access order:    {GBP=3, EUR=4, USD=2}
```

- In insertion order, re-inserting `EUR` with `put` changed its value but not its position: the Javadoc states that the order is not affected if a key is re-inserted.[^lhm-api]
- In access order, `put` and `get` both count as accesses, so `EUR` and then `USD` moved to the end.[^lhm-api] [Collections](../../03-core-apis/collections/) builds an LRU cache on this.
- Iterating a `LinkedHashMap` follows the list, so it takes time proportional to the size, regardless of the capacity, while `HashMap` iteration visits every bucket.[^lhm-api][^hm-src-iterator] The price is two more references per entry and basic operations likely just slightly slower than `HashMap`'s.[^lhm-api][^lhm-src]

### TreeMap: a red-black tree

`TreeMap` is a red-black tree based `NavigableMap`, sorted by the natural ordering of its keys or by a `Comparator` given at creation, with guaranteed log(n) time for `containsKey`, `get`, `put` and `remove`; its algorithms are adaptations of those in Cormen, Leiserson and Rivest's *Introduction to Algorithms*.[^tm-api] In OpenJDK 17 each `Entry` holds the key, the value, `left`, `right` and `parent` links and a colour; `getEntry` starts at the root and goes left or right by the result of `compareTo` (or `compare`) until it returns 0; after an insertion, `fixAfterInsertion` recolours and rotates nodes to keep the tree balanced.[^tm-src]

Two consequences follow from "compare, not hash":

- A `TreeMap` finds keys with `compareTo` (or the comparator), not with `hashCode` and `equals`. Two keys that compare as 0 are the same key to it, so the ordering must be consistent with `equals` for the map to obey the `Map` contract.[^tm-api] [Collections](../../03-core-apis/collections/) shows a `TreeSet` losing elements this way, and [equals(), hashCode() and toString()](../../02-oop/equals-hashcode-tostring/) shows it with `BigDecimal` keys.
- With natural ordering, `get(null)` throws `NullPointerException`: `getEntry` checks the key with `Objects.requireNonNull` before comparing.[^tm-src]

`TreeMap` has no table to resize and allocates one `Entry` per mapping;[^tm-src] the senior layer measures what that costs.

### ArrayList: an array that grows by half

An `ArrayList` keeps its elements in `elementData`, an `Object[]`, plus a `size`; the capacity is the length of that array.[^al-src-grow] The Javadoc promises only that the capacity is at least the size and grows automatically: "The details of the growth policy are not specified beyond the fact that adding an element has constant amortized time cost."[^al-api] In OpenJDK 17 the policy is in `grow`:[^al-src-grow][^arrayssupport-src]

<!-- snippet -->
```java
// OpenJDK 17, java.util.ArrayList
private Object[] grow(int minCapacity) {
    int oldCapacity = elementData.length;
    if (oldCapacity > 0 || elementData != DEFAULTCAPACITY_EMPTY_ELEMENTDATA) {
        int newCapacity = ArraysSupport.newLength(oldCapacity,
                minCapacity - oldCapacity, /* minimum growth */
                oldCapacity >> 1           /* preferred growth */);
        return elementData = Arrays.copyOf(elementData, newCapacity);
    } else {
        return elementData = new Object[Math.max(DEFAULT_CAPACITY, minCapacity)];
    }
}
```

`ArraysSupport.newLength` returns the old length plus the larger of the two growth amounts, so a full list grows by half of its capacity (`oldCapacity >> 1`), and by more when one call needs more room. The result is clamped at a soft maximum of `Integer.MAX_VALUE - 8` unless the minimum growth needs more.[^arrayssupport-src] `Arrays.copyOf` allocates the new array and copies the elements into it. A list created with `new ArrayList<>()` starts with a shared empty array and allocates 10 slots on the first `add`, although the Javadoc describes it as "an empty list with an initial capacity of ten".[^al-src-grow][^al-api-ctor]

This program records the capacity while it adds a million elements, and counts how many elements the grows copied:

```java title="Growth.java"
import java.lang.reflect.Field;
import java.util.ArrayList;

// Run with: java --add-opens java.base/java.util=ALL-UNNAMED Growth.java
public class Growth {
    static final Field DATA;
    static {
        try {
            DATA = ArrayList.class.getDeclaredField("elementData");  // internal field, OpenJDK only
            DATA.setAccessible(true);
        } catch (ReflectiveOperationException e) {
            throw new ExceptionInInitializerError(e);
        }
    }

    static int capacity(ArrayList<?> list) throws IllegalAccessException {
        return ((Object[]) DATA.get(list)).length;
    }

    public static void main(String[] args) throws Exception {
        ArrayList<Long> amounts = new ArrayList<>();
        StringBuilder steps = new StringBuilder("capacity: " + capacity(amounts));
        long copied = 0;
        int grows = 0;
        for (int i = 0; i < 1_000_000; i++) {
            int before = capacity(amounts);
            amounts.add((long) i);
            int after = capacity(amounts);
            if (after != before) {
                grows++;
                copied += before;                           // grow() copies the old array
                if (grows <= 8) steps.append(" -> ").append(after);
            }
        }
        System.out.println(steps + " -> ...");
        System.out.println("1,000,000 adds: " + grows + " grows, " + copied
                + " element copies, final capacity " + capacity(amounts));
        amounts.trimToSize();
        System.out.println("after trimToSize: capacity " + capacity(amounts));
    }
}
```

Output on JDK 17:

```text
capacity: 0 -> 10 -> 15 -> 22 -> 33 -> 49 -> 73 -> 109 -> 163 -> ...
1,000,000 adds: 30 grows, 2430972 element copies, final capacity 1215487
after trimToSize: capacity 1000000
```

What it shows:

- **Amortized constant time.** A million adds caused 30 grows that copied about 2.4 million elements in total, roughly 2.4 copies per element added. Each grow is expensive, but they get rarer as the list grows, which is what "amortized constant time" means: adding n elements takes O(n) time.[^al-api]
- **Slack.** After the last grow the array had 1,215,487 slots for 1,000,000 elements. `trimToSize()` copies the elements into an array of exactly `size` slots.[^al-src-grow][^al-api-trim]
- **Sizing.** `new ArrayList<>(n)` allocates `n` slots at once, and `ensureCapacity(n)` grows the array to at least `n` before a bulk load; the Javadoc says this "may reduce the amount of incremental reallocation".[^al-api][^al-src-grow]

Adding at the end is the cheap case. `add(index, e)` shifts the element at that position and every element after it one slot to the right, and `remove(index)` shifts the following elements to the left; both are a `System.arraycopy` of the elements after the index.[^al-api-add][^al-api-remove][^al-src-grow] So inserting or removing at position 0 of a list of n elements moves n elements, and removing elements one by one from the front of a large list moves about n²/2 elements in total. Removing the last element moves nothing. When a loop must remove many elements, `removeIf` does it in one pass; in OpenJDK 17 it compacts the array with a single sweep instead of one `arraycopy` per removed element.[^al-src-grow]

### Predicting iteration order

With the structures in mind, each order can be predicted, and you can tell which predictions are guaranteed:

| Class | Iteration order | Guaranteed? |
|-------|-----------------|-------------|
| `TreeMap`, `TreeSet` | sorted by `compareTo` or the comparator | yes[^tm-api] |
| `LinkedHashMap`, `LinkedHashSet` | insertion order (or access order for an access-ordered `LinkedHashMap`) | yes[^lhm-api][^lhs-api] |
| `HashMap`, `HashSet` | bucket by bucket from slot 0, each chain in the order its nodes were linked | no: an OpenJDK implementation detail that changes with capacity, resizes and JDK version[^hm-api][^hm-src-iterator][^jep180] |
| `Set.of` (three or more elements), `Map.of` (two or more entries) | from a slot chosen at JVM startup, in a direction chosen at startup | no: unspecified, and on JDK 17 different in each JVM run[^set-unmodifiable][^map-unmodifiable][^ic-src] |

```java title="PredictOrder.java"
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;

public class PredictOrder {
    public static void main(String[] args) {
        List<Integer> ids = List.of(2, 33, 17, 1);            // insertion order
        Map<Integer, String> hash = new HashMap<>();
        Map<Integer, String> linked = new LinkedHashMap<>();
        Map<Integer, String> tree = new TreeMap<>();
        for (int id : ids) {
            hash.put(id, "acc" + id);
            linked.put(id, "acc" + id);
            tree.put(id, "acc" + id);
        }
        System.out.println("HashMap       " + hash.keySet());
        System.out.println("HashSet       " + new HashSet<>(ids));
        System.out.println("LinkedHashMap " + linked.keySet());
        System.out.println("TreeMap       " + tree.keySet());

        Map<Integer, String> presized = new HashMap<>(64);   // same keys, more buckets
        for (int id : ids) presized.put(id, "acc" + id);
        System.out.println("HashMap(64)   " + presized.keySet());
    }
}
```

Output on JDK 17:

```text
HashMap       [33, 17, 1, 2]
HashSet       [33, 17, 1, 2]
LinkedHashMap [2, 33, 17, 1]
TreeMap       [1, 2, 17, 33]
HashMap(64)   [1, 2, 17, 33]
```

Work it out from the structures: in 16 buckets, 33, 17 and 1 all land in bucket 1 and form a chain in insertion order, and 2 is in bucket 2, so the `HashMap` prints `[33, 17, 1, 2]`.[^integer-hashcode][^hm-src-putval][^hm-src-iterator] The `HashSet` holds the same keys in the same kind of table.[^hs-src] With 64 buckets every key has a bucket of its own, equal to its value, and the map happens to print the keys sorted. That is a coincidence of small `Integer` keys, not a property of `HashMap`: the same keys printed in another order in the smaller table.

`Set.of` with three or more elements stores them in an array twice as long as the number of elements, at a position derived from `hashCode()`. Its iterator starts at an index computed from a "salt" chosen when the JVM starts, and walks the array forwards or backwards depending on the salt; the source comment says the salt varies so that "iteration order will vary between JVM runs". `Map.of` with two or more entries uses the same salt for its iterator.[^ic-src] The [Collections](../../03-core-apis/collections/) lesson shows two runs printing different orders.

## Senior: internals in production

### Guaranteed or implementation detail?

Interviews and code reviews mix two kinds of statements: what the Java SE API specifies, and what OpenJDK happens to do. Only the first kind is a contract; the second can change between releases, as JEP 180 below shows.

| Topic | Specified by the Java SE API | OpenJDK 17 implementation detail |
|-------|------------------------------|----------------------------------|
| `ArrayList` growth | capacity ≥ size; `add` in amortized constant time; policy "not specified" beyond that[^al-api] | grows by half: 10, 15, 22, 33, …[^al-src-grow][^arrayssupport-src] |
| `HashMap` capacity | default initial capacity 16 and load factor 0.75; table rehashed into approximately twice the buckets when entries exceed load factor × capacity[^hm-api][^hm-api-ctor] | table length always a power of two; requested capacity rounded up[^hm-src-table] |
| `HashMap` order | no guarantee; may change over time[^hm-api] | bucket order, chains in insertion order[^hm-src-iterator] |
| Colliding keys | "may use comparison order among keys to help break ties" when keys are `Comparable`[^hm-api] | tree bins at 8 nodes and 64 buckets, back to lists at 6[^hm-src-treeify] |
| `Set.of` order | unspecified and subject to change[^set-unmodifiable] | salted, different in each JVM run[^ic-src] |
| `TreeMap` | red-black tree; guaranteed log(n) for `containsKey`, `get`, `put`, `remove`[^tm-api] | rotations and recolouring in `fixAfterInsertion` and `fixAfterDeletion`[^tm-src] |

The implementation has changed under existing code before. JEP 180, delivered in Java 8, introduced tree bins in `HashMap` and `LinkedHashMap`, stated that "only the implementations will be changed", and warned that it "will likely result in a change to the iteration order of the HashMap class", which the specification allowed; `LinkedHashMap`'s order was maintained, and `Hashtable` was deliberately left alone because some legacy code depends on its iteration order.[^jep180]

Hash codes themselves are not always stable between runs. The `Object.hashCode` contract says the value "need not remain consistent from one execution of an application to another", and `Record.hashCode` says the same even when the hash codes of the components are stable.[^object-hashcode][^record-hashcode] `Enum.hashCode` in OpenJDK 17 returns `super.hashCode()`, the hash code inherited from `Object`.[^enum-src] So a `HashMap` keyed by enum constants (prefer `EnumMap`, see [Collections](../../03-core-apis/collections/)) or by objects that inherit `Object.hashCode` has no reason to iterate in the same order in two runs. `String.hashCode` is specified by formula, which makes `String` keys stable across runs, and also makes their collisions predictable.[^string-hashcode]

### Hash flooding: colliding keys as an attack

In 2003, Crosby and Wallach described low-bandwidth denial-of-service attacks that exploit the gap between the average and the worst case of data structures: with carefully chosen input, both binary trees and hash tables "can degenerate to linked lists".[^crosby] In December 2011, oCERT advisory 2011-003 reported the same attack against hash tables in Java, PHP, Python, Ruby and others, with particular exposure in web servers: many POST parameters whose names collide can push CPU usage to 100% for up to several hours, at little cost to the attacker. It listed Java as affected in all versions, along with Tomcat, Jetty and GlassFish, and noted that the condition comes from predictable collisions in the language's hash functions.[^ocert]

Predictable collisions are easy to build for `String`: `"Aa"` and `"BB"` have the same hash code, so any string built from these two-character blocks collides with every other string of the same number of blocks. This program builds 16,384 such keys, puts them into a `HashMap` the way a naive request parser would, and asks the JVM for a class histogram of the live heap (the same data as `jcmd <pid> GC.class_histogram`, obtained through the `DiagnosticCommand` MBean):[^jcmd][^dcmd]

```java title="Flood.java"
import java.lang.management.ManagementFactory;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import javax.management.ObjectName;

public class Flood {
    public static void main(String[] args) throws Exception {
        List<String> keys = new ArrayList<>(List.of(""));
        for (int block = 0; block < 14; block++) {           // 2^14 strings of 28 chars
            List<String> longer = new ArrayList<>();
            for (String k : keys) { longer.add(k + "Aa"); longer.add(k + "BB"); }
            keys = longer;
        }
        HashSet<Integer> hashes = new HashSet<>();
        for (String k : keys) hashes.add(k.hashCode());
        System.out.println(keys.size() + " keys, " + hashes.size() + " distinct hashCode");

        Map<String, String> params = new HashMap<>();
        for (String k : keys) params.put(k, "x");             // what a naive form parser does

        String histogram = (String) ManagementFactory.getPlatformMBeanServer().invoke(
                new ObjectName("com.sun.management:type=DiagnosticCommand"),
                "gcClassHistogram", new Object[] {null}, new String[] {String[].class.getName()});
        for (String line : histogram.split("\n")) {
            String[] f = line.trim().split("\\s+");          // rank, instances, bytes, class
            if (line.contains("HashMap$TreeNode")) {
                System.out.println("HashMap$TreeNode: " + f[1] + " instances, " + f[2] + " bytes");
            }
        }
    }
}
```

Output on JDK 17:

```text
16384 keys, 1 distinct hashCode
HashMap$TreeNode: 16384 instances, 917504 bytes
```

All 16,384 keys share one hash code, so they all sit in one bucket, which OpenJDK 17 has turned into a tree of 16,384 `TreeNode`s, 56 bytes each in this run. Because `String` implements `Comparable<String>`, the tree is ordered by `compareTo`, and a lookup costs O(log n) string comparisons instead of a scan of the whole bucket: this is the protection JEP 180 added for "any key type that implements Comparable".[^jep180][^hm-src-notes] It limits the damage; it does not remove it. Each lookup and each insert still compares 28-character strings along a path of 14 or more levels (log₂ 16,384 = 14). The defence in depth is to limit how many keys untrusted input may create: for example, Tomcat's HTTP connector ignores request parameters beyond `maxParameterCount`.[^tomcat]

### A bad hashCode in production

A key class whose `hashCode` uses too little information has the same effect without any attacker: a hash of only the currency of a payment key, only the bank code of an account key, or a constant. The map still returns correct results, but every lookup lands in one of a few huge buckets.[^hm-api] How bad it gets depends on whether the keys are `Comparable`.[^hm-src-notes] This program puts 10,000 keys with one hash code into a `HashMap` and counts the `equals` and `compareTo` calls of a lookup:

```java title="Collisions.java"
import java.util.HashMap;
import java.util.Map;

public class Collisions {
    static long calls;                                        // equals + compareTo calls

    static class PlainKey {                                   // one hash code, not Comparable
        final String id;
        PlainKey(String id) { this.id = id; }
        @Override public int hashCode() { return 7; }
        @Override public boolean equals(Object o) {
            calls++;
            return o instanceof PlainKey k && k.id.equals(id);
        }
    }

    static final class SortableKey extends PlainKey implements Comparable<SortableKey> {
        SortableKey(String id) { super(id); }
        @Override public int compareTo(SortableKey o) { calls++; return id.compareTo(o.id); }
    }

    public static void main(String[] args) {
        int n = 10_000;
        for (boolean sortable : new boolean[] {false, true}) {
            Map<PlainKey, Long> map = new HashMap<>();
            for (int i = 0; i < n; i++) {
                String id = "TX" + (100_000 + i);
                map.put(sortable ? new SortableKey(id) : new PlainKey(id), 1L);
            }
            calls = 0;
            for (int i = 0; i < n; i++) {                     // look up with new, equal keys
                String id = "TX" + (100_000 + i);
                map.get(sortable ? new SortableKey(id) : new PlainKey(id));
            }
            System.out.println((sortable ? "Comparable keys: " : "plain keys:      ")
                    + calls / n + " calls per get");
        }
    }
}
```

Output on JDK 17 (three runs, the same output each time):

```text
plain keys:      5001 calls per get
Comparable keys: 25 calls per get
```

Both maps have a tree bin. With plain keys the tree cannot be searched by key, so a lookup compared, on average, half of the 10,000 keys: a hash map that behaves like a list. With `Comparable` keys a lookup took about 25 calls, an `equals` and a `compareTo` on each level of the tree.[^hm-src-treenode][^hm-src-notes] The source comment is frank about the non-comparable case: the trees then "may waste about a factor of two in time and space" compared to taking no precautions, a cost it accepts because such usages are already slow.[^hm-src-notes]

How it shows up and how to confirm it:

- **Symptoms.** Latency that grows with the size of one map, and CPU time in `HashMap.getNode`, `HashMap$TreeNode.find` and your key's `equals` in a profiler: those are the methods a lookup runs through.[^hm-src-getnode][^hm-src-treenode] The map returns correct results, so no error is logged.
- **The heap histogram.** `jcmd <pid> GC.class_histogram` lists live instances per class (unreachable objects are left out unless you pass `-all`).[^jcmd] With well-distributed hash codes tree bins are rare,[^hm-src-notes] so thousands of `java.util.HashMap$TreeNode` instances, as in `Flood` above, point at colliding keys. A histogram does not say which map they belong to; a heap dump does. [Profiling](../../09-jvm/profiling/) covers both tools.
- **A test on the key.** Count the distinct hash codes of a realistic sample of keys: for 10,000 distinct keys you expect close to 10,000. A handful means the `hashCode` ignores most of the fields that `equals` uses. The `hashCode` contract does not require distinct values for unequal objects, but notes that they "may improve the performance of hash tables".[^object-hashcode]
- **The fix.** Derive `hashCode` from every field `equals` compares, or make the key a record, whose generated `hashCode` combines the hashes of all components.[^record-hashcode] [equals(), hashCode() and toString()](../../02-oop/equals-hashcode-tostring/) shows how. Implementing `Comparable<C>` on the key class is a useful second line of defence, because it lets tree bins work.[^hm-src-notes]

### What a map entry costs in memory

Every mapping in a `HashMap` is a separate node object, and the table is an extra array of references. This program measures the live bytes of the map classes, from a class histogram before and after filling a map with a million mappings; the `Long` keys and values exist before the first histogram, so only the map's own structures are counted:[^jcmd][^dcmd]

```java title="EntryCost.java"
import java.lang.management.ManagementFactory;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;
import java.util.function.Supplier;
import javax.management.ObjectName;

public class EntryCost {
    static final int N = 1_000_000;
    static final Long[] KEYS = new Long[N];                    // created before measuring
    static Object keep;

    // Live instances and bytes of the map classes, from a GC.class_histogram
    static List<String[]> histogram() throws Exception {
        String text = (String) ManagementFactory.getPlatformMBeanServer().invoke(
                new ObjectName("com.sun.management:type=DiagnosticCommand"),
                "gcClassHistogram", new Object[] {null}, new String[] {String[].class.getName()});
        List<String[]> rows = new ArrayList<>();
        for (String line : text.split("\n")) {
            String[] f = line.trim().split("\\s+");            // rank, instances, bytes, class
            if (f.length >= 4 && f[3].matches(".*java\\.util\\.(HashMap|LinkedHashMap|TreeMap)\\b.*")) {
                String name = f[3].startsWith("[L") ? f[3].substring(2, f[3].length() - 1) + "[]" : f[3];
                rows.add(new String[] {name.replace("java.util.", ""), f[1], f[2]});
            }
        }
        return rows;
    }

    static long[] find(List<String[]> rows, String name) {
        for (String[] r : rows) if (r[0].equals(name)) return new long[] {Long.parseLong(r[1]), Long.parseLong(r[2])};
        return new long[2];
    }

    static void measure(String label, Supplier<Map<Long, Long>> factory) throws Exception {
        List<String[]> before = histogram();
        Map<Long, Long> map = factory.get();
        for (Long k : KEYS) map.put(k, k);                     // the key is also the value
        keep = map;
        long total = 0;
        StringBuilder parts = new StringBuilder();
        for (String[] row : histogram()) {
            long[] old = find(before, row[0]);
            long count = Long.parseLong(row[1]) - old[0], bytes = Long.parseLong(row[2]) - old[1];
            if (bytes < 1_000) continue;                       // the map object itself
            total += bytes;
            parts.append(String.format(Locale.ROOT, "%n    %,9d x %,9d bytes  %s", count, bytes / count, row[0]));
        }
        System.out.printf(Locale.ROOT, "%s: %.1f bytes per entry%s%n", label, total / (double) N, parts);
        keep = null;
    }

    public static void main(String[] args) throws Exception {
        for (int i = 0; i < N; i++) KEYS[i] = 1_000_000L + i;
        measure("HashMap", HashMap::new);
        measure("LinkedHashMap", LinkedHashMap::new);
        measure("TreeMap", TreeMap::new);
    }
}
```

Output on JDK 17 in three runs (64-bit HotSpot, default settings: G1, compressed references, a default maximum heap of about 3.8 GiB; other heap sizes and JVMs give other numbers):

```text
HashMap: 40.4 bytes per entry
    1,000,000 x        32 bytes  HashMap$Node
            1 x 8,388,624 bytes  HashMap$Node[]
LinkedHashMap: 48.4 bytes per entry
    1,000,000 x        40 bytes  LinkedHashMap$Entry
            1 x 8,388,624 bytes  HashMap$Node[]
TreeMap: 40.0 bytes per entry
    1,000,000 x        40 bytes  TreeMap$Entry
```

What the numbers say, measured in this configuration:

- A `HashMap` node took 32 bytes, and the table of 2,097,152 slots (the first power of two whose 0.75 is above a million)[^hm-src-resize] added about 8.4 bytes per entry. `LinkedHashMap` entries carry the two extra links and took 40 bytes. A `TreeMap` has no table, but its entry holds three links and a colour and also took 40 bytes. The size of an object depends on its header and on whether references are compressed, which [JVM memory: heap, stack and metaspace](../../09-jvm/memory-areas/) explains.
- These are the map's own costs. The keys and values come on top: a `Long` is a separate object, and the [Arrays](../../01-basics/arrays/) lesson measured about 24 bytes per boxed value.
- A tree bin's `TreeNode` took 56 bytes in the `Flood` run, consistent with the source comment that tree nodes are about twice the size of regular nodes.[^hm-src-notes]

### Two fintech cases: an account index and a reconciliation map

**An in-memory index of accounts.** A payment service keeps `Map<AccountId, Account>` for 5 million accounts to authorize payments without a database round trip.

- Size it once: with the default load factor, a capacity above 5,000,000 / 0.75 means no rehash ever happens while loading, and OpenJDK rounds it up to 2^23 = 8,388,608 buckets.[^hm-api][^hm-src-table] Without sizing, the map would double its table about 19 times on the way from 16 buckets, and every doubling moves every node.[^hm-src-resize]
- Estimate the memory from the measurement above: about 40 bytes of `HashMap` structure per entry is roughly 200 MB before a single key or `Account` object is counted. If memory is tight, that number, not the `Account` objects alone, is what to put in the capacity plan.
- Make `AccountId` a record or give it a `hashCode` over every field, so that the index cannot degrade into a few tree bins. If several threads read and update the index, a `HashMap` is the wrong class: [Concurrent collections and atomics](../../08-concurrency/concurrent-collections/) covers `ConcurrentHashMap`, which uses tree bins too.[^jep180]

**A batch reconciliation map.** An end-of-day job matches 2 million bank statement lines against ledger entries by transaction reference: it loads one side into a `HashMap<String, LedgerEntry>`, then for each statement line calls `remove(reference)`; what remains in the map at the end is unmatched.

- `remove` empties the buckets but never shrinks the table, because `resize()` only grows it.[^hm-src-resize] If the job keeps the map for later, copying the leftovers into a new map releases the big table.
- Transaction references come from an external system. If an attacker or a bug can make many of them collide, `String` keys are protected by tree bins (they are `Comparable`), but a custom key class that is not `Comparable` is not.[^hm-src-notes]
- The report must not list the unmatched entries in `HashMap` order: it depends on the capacity, which depends on how many entries were loaded. Sort the leftovers, or collect them into a `TreeMap`, before writing the report.[^hm-api][^tm-api]

The same reasoning applies to big lists: an `ArrayList` of 10 million elements that grows one element at a time briefly holds both the old array and the new one, 1.5 times larger, during the copy in `grow`.[^al-src-grow] `new ArrayList<>(expectedSize)` avoids both the copies and that peak.

### Order bugs after a resize, a pre-size or a JDK upgrade

[Collections](../../03-core-apis/collections/) shows the symptoms: tests that compare `toString()` with a fixed string and JSON responses whose field order changes after a deploy. The mechanism above explains the triggers, which are not only JDK upgrades:

- **Pre-sizing.** In `PredictOrder`, the same four keys printed `[33, 17, 1, 2]` in a default map and `[1, 2, 17, 33]` in `new HashMap<>(64)`. A performance fix that adds an initial capacity can change an API's output order.
- **Data volume.** A resize moves nodes between buckets (`ResizeOrder`), so the order of the same keys depends on how many other keys passed through the map, which in production differs from the test.
- **JDK and key type.** JEP 180 changed `HashMap` order in Java 8;[^jep180] the order of `Set.of` and `Map.of` changes on every run on JDK 17;[^ic-src] keys with identity-based hash codes, such as enum constants, may hash differently in every run.[^object-hashcode][^enum-src]

Whatever the trigger, the remedy is the same: if anything depends on order, use a structure that specifies it (`LinkedHashMap`, `TreeMap`, or a sort before output), and compare collections in tests with `equals`.

## Common mistakes and misconceptions

- **"`HashMap.get` is always O(1)."** It is constant time only if the hash function disperses the keys properly among the buckets.[^hm-api] With colliding hash codes, a lookup is O(log n) for `Comparable` keys and can scan the whole bucket for others (`Collisions`).[^hm-src-notes]
- **"Java 8's tree bins made bad hash codes harmless."** They help only when the colliding keys have distinct hashes or are `Comparable`; for other keys the source accepts up to about twice the cost of no precaution.[^hm-src-notes] Fix the `hashCode`.
- **"A bucket becomes a tree as soon as it has 8 entries."** The conversion happens when a key is added to a bucket that already has 8 nodes, and only when the table has at least 64 buckets; in a smaller table, `treeifyBin` doubles the table instead (`Treeify`).[^hm-src-treeify]
- **"`new HashMap<>(100)` has 100 buckets."** OpenJDK rounds the capacity up to a power of two, here 128, and allocates the table only on the first `put`.[^hm-src-table]
- **"`ArrayList` doubles its capacity."** That is not specified at all, and OpenJDK 17 grows it by half: 10, 15, 22, 33.[^al-api][^al-src-grow] Code should rely only on amortized constant time.
- **"Removing from a `HashMap` frees its memory."** It frees the nodes, but the table never shrinks.[^hm-src-resize]
- **"My `HashMap` iterates in sorted order."** Small `Integer` keys in a large enough table each get the bucket equal to their value and print sorted by coincidence (`PredictOrder`); other keys or a smaller table give another order.[^integer-hashcode][^hm-api]
- **"`HashMap` iteration order is random."** It is not specified, but in OpenJDK it is deterministic: bucket by bucket, chains in the order their nodes were linked. It changes when the capacity, the data or the JDK changes, which is why tests that depend on it pass for months and then fail.[^hm-src-iterator][^jep180]
- **"`TreeMap` uses `hashCode` and `equals` like `HashMap`."** It uses only `compareTo` or the comparator, so keys that compare as 0 are the same key.[^tm-api][^tm-src]
- **"`LinkedHashMap` keeps entries in the order I last `put` them."** Re-inserting an existing key does not move it in insertion order; only an access-ordered map moves entries on `put` and `get`.[^lhm-api]

## In interviews

### Junior

- Why is `get(i)` fast on an `ArrayList` and slow on a `LinkedList`?
- What is a bucket in a `HashMap`? Why do keys need `hashCode` and `equals`?
- Why is `TreeMap.get` slower than `HashMap.get`, and when would you still choose a `TreeMap`?

### Middle

- How does `HashMap` work? Walk through `put` and `get`.
- What happens on a collision? What changed in Java 8?
- Why is the capacity of a `HashMap` a power of two, and why does it XOR the high bits of the hash into the low bits?
- When does a `HashMap` resize, and what happens to the entries?
- How does an `ArrayList` grow, and what is the cost of `add` at the end and in the middle?
- In what order will this `HashMap` (or `HashSet`, `LinkedHashMap`, `TreeMap`) print its keys, and which of those orders can you rely on?

### Senior

- A service's latency grows with the size of an in-memory map, and the profiler shows `HashMap$TreeNode.find`. What is going on, how do you confirm it, and how do you fix it?
- What is hash flooding? How does `HashMap` limit its impact, and what else would you do at the edge of a service?
- Estimate the heap needed for an index of 5 million accounts in a `HashMap`, and say how you would size it.
- A snapshot test of a JSON response broke after a colleague added an initial capacity to a `HashMap`. Explain why, and how to make the output order stable.
- Which facts about `HashMap` and `ArrayList` are guaranteed by the specification, and which are OpenJDK details?

## Check yourself

### Junior

- [ ] I can explain why get by index in an `ArrayList` and get by key in a `HashMap` or `TreeMap` do not look at every element

### Middle

- [ ] I can explain how `HashMap` stores and finds entries: hash spreading, buckets, resizing and tree bins
- [ ] I can explain how `ArrayList` grows and what adding and removing elements cost
- [ ] I can predict the iteration order of `HashMap`, `HashSet`, `LinkedHashMap`, `TreeMap` and `Set.of`, and say which orders are guaranteed

### Senior

- [ ] I can tell documented guarantees from OpenJDK implementation details, and keep code and tests independent of the details
- [ ] I can diagnose a `HashMap` slowed down by colliding hash codes, and fix the key or the input
- [ ] I can estimate the memory of a large in-memory index and size its map or list up front

## Further reading

- [`HashMap.java` in OpenJDK 17](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java): the "Implementation notes" comment at the top of the class explains tree bins, the thresholds and the hash spreading in the authors' words.
- [JEP 180: Handle Frequent HashMap Collisions with Balanced Trees](https://openjdk.org/jeps/180): why tree bins were added and what it changed.
- [`ArrayList.java`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ArrayList.java) and [`ArraysSupport.java`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/jdk/internal/util/ArraysSupport.java): the growth policy.
- [`TreeMap` (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html) and [`LinkedHashMap` (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html): what is guaranteed about order and cost.
- [Crosby and Wallach, Denial of Service via Algorithmic Complexity Attacks (2003)](https://www.usenix.org/conference/12th-usenix-security-symposium/denial-service-algorithmic-complexity-attacks): the paper behind hash flooding.

[^hm-api]: [HashMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)
[^hm-api-ctor]: [HashMap() constructor (Java SE 21 API): default initial capacity (16) and load factor (0.75)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html#%3Cinit%3E())
[^hm-src-notes]: [OpenJDK jdk17u, `HashMap.java`: "Implementation notes" comment](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-hash]: [OpenJDK jdk17u, `HashMap.java`: `hash(Object)` and its comment](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-table]: [OpenJDK jdk17u, `HashMap.java`: fields `table`, `size`, `threshold`; `tableSizeFor`; the `HashMap(int, float)` constructor](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-node]: [OpenJDK jdk17u, `HashMap.java`: class `Node` (fields `hash`, `key`, `value`, `next`)](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-getnode]: [OpenJDK jdk17u, `HashMap.java`: `getNode(Object)`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-putval]: [OpenJDK jdk17u, `HashMap.java`: `putVal`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-resize]: [OpenJDK jdk17u, `HashMap.java`: `resize()`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-treeify]: [OpenJDK jdk17u, `HashMap.java`: `TREEIFY_THRESHOLD`, `UNTREEIFY_THRESHOLD`, `MIN_TREEIFY_CAPACITY`, `treeifyBin`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-treenode]: [OpenJDK jdk17u, `HashMap.java`: `TreeNode.find`, `tieBreakOrder`, `removeTreeNode`, `split`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-iterator]: [OpenJDK jdk17u, `HashMap.java`: `HashIterator`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^jdk21u]: [OpenJDK jdk21u: `HashMap.java`](https://github.com/openjdk/jdk21u/blob/master/src/java.base/share/classes/java/util/HashMap.java), [`ArrayList.java`](https://github.com/openjdk/jdk21u/blob/master/src/java.base/share/classes/java/util/ArrayList.java), [`ArraysSupport.java`](https://github.com/openjdk/jdk21u/blob/master/src/java.base/share/classes/jdk/internal/util/ArraysSupport.java)
[^hs-api]: [HashSet (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html)
[^hs-src]: [OpenJDK jdk17u, `HashSet.java`: field `map`, `PRESENT`, `add`, the package-private `HashSet(int, float, boolean)` constructor](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashSet.java)
[^lhs-api]: [LinkedHashSet (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashSet.html)
[^lhm-api]: [LinkedHashMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html)
[^lhm-src]: [OpenJDK jdk17u, `LinkedHashMap.java`: class `Entry`, fields `head`, `tail`, `accessOrder`; `linkNodeLast`, `afterNodeAccess`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/LinkedHashMap.java)
[^tm-api]: [TreeMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html)
[^tm-src]: [OpenJDK jdk17u, `TreeMap.java`: class `Entry`, `getEntry`, `fixAfterInsertion`, `fixAfterDeletion`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/TreeMap.java)
[^al-api]: [ArrayList (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html)
[^al-api-ctor]: [ArrayList() constructor (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html#%3Cinit%3E())
[^al-api-trim]: [ArrayList.trimToSize (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html#trimToSize())
[^al-api-add]: [ArrayList.add(int, E) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html#add(int,E))
[^al-api-remove]: [ArrayList.remove(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html#remove(int))
[^al-src-grow]: [OpenJDK jdk17u, `ArrayList.java`: `elementData`, `DEFAULT_CAPACITY`, the constructors, `grow`, `add`, `add(int, E)`, `fastRemove`, `removeIf`, `ensureCapacity`, `trimToSize`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ArrayList.java)
[^arrayssupport-src]: [OpenJDK jdk17u, `ArraysSupport.java`: `newLength`, `hugeLength`, `SOFT_MAX_ARRAY_LENGTH`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/jdk/internal/util/ArraysSupport.java)
[^set-unmodifiable]: [Set (Java SE 21 API): Unmodifiable Sets](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Set.html#unmodifiable)
[^map-unmodifiable]: [Map (Java SE 21 API): Unmodifiable Maps](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#unmodifiable)
[^ic-src]: [OpenJDK jdk17u, `ImmutableCollections.java`: `SALT32L`, `REVERSE`, `EXPAND_FACTOR`, `SetN.probe`, `SetNIterator`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ImmutableCollections.java)
[^object-hashcode]: [Object.hashCode (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#hashCode())
[^record-hashcode]: [Record.hashCode (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#hashCode())
[^string-hashcode]: [String.hashCode (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#hashCode())
[^integer-hashcode]: [Integer.hashCode (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#hashCode())
[^enum-src]: [OpenJDK jdk17u, `Enum.java`: `hashCode()` returns `super.hashCode()`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/Enum.java)
[^jep180]: [JEP 180: Handle Frequent HashMap Collisions with Balanced Trees (delivered in Java 8): Motivation, Description, Risks and Assumptions](https://openjdk.org/jeps/180)
[^jcmd]: [JDK 21 Tool Specifications: jcmd, `GC.class_histogram`](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html)
[^dcmd]: [com.sun.management.DiagnosticCommandMBean (Java SE 21 API): operation names](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/DiagnosticCommandMBean.html)
[^crosby]: [Crosby and Wallach, "Denial of Service via Algorithmic Complexity Attacks", 12th USENIX Security Symposium, 2003: abstract](https://www.usenix.org/conference/12th-usenix-security-symposium/denial-service-algorithmic-complexity-attacks)
[^ocert]: [oCERT-2011-003: multiple implementations denial-of-service via hash algorithm collision](https://ocert.org/advisories/ocert-2011-003.html)
[^tomcat]: [Apache Tomcat 10.1 Configuration Reference: The HTTP Connector, `maxParameterCount`](https://tomcat.apache.org/tomcat-10.1-doc/config/http.html)
