---
id: java.core-apis.collections-internals
checked_at: 2026-12-01
checked_by: verify-content (claude-opus-5-5)
result: pass
files:
  - path: README.md
    revision: "uncommitted changes on e4c9c00 (stub replaced by the lesson)"
    status: draft -> verified
  - path: questions.md
    revision: "uncommitted (new file)"
    status: draft -> verified
  - path: README.ru.md
    revision: "uncommitted (new file); source_commit: null"
    status: draft -> verified
  - path: questions.ru.md
    revision: "uncommitted (new file); source_commit: null"
    status: draft -> verified
status_note: "The agent's permission check refused the status switch. On the user's instruction (2026-12-01) the main session re-checked the files (all 11 runnable blocks re-run in EN and RU, validators and diagrams, key HashMap/ArrayList constants against the JDK 17 src.zip) and set verified."
counts:
  claims: 112
  verified: 112
  blocking: 0
  advisories: 5
  code_blocks: 26
  questions: 18
---

# Verification ledger: How HashMap, ArrayList and TreeMap work

## Summary

- Result: **PASS** (Fix mode). The first-pass findings listed under "Fixed in this run" were fixed, and the changed text was re-checked.
- Scope checked:
  - README.md: 112 claim rows (prose, tables, the two diagrams and code comments).
  - README.md code: 26 fenced blocks: 11 runnable Java programs, 2 Java snippets, 11 output blocks, 2 Mermaid diagrams.
  - questions.md: 18 questions, checking the key, every option and every explanation. It has 2 runnable `output` programs and 2 code fragments in stems.
  - Translations: 2 (ru).
- Blocking findings: 0. Advisories: 5.
- Runtime: Temurin 17.0.11+9 (`openjdk version "17.0.11" 2024-04-16`) on Windows 10, with default flags (G1, `UseCompressedOops` true, `MaxHeapSize` 4,120,903,680 bytes).
  - A script extracted every runnable block of README.md and README.ru.md and ran it. Blocks that read internals ran with `--add-opens java.base/java.util=ALL-UNNAMED`. stdout+stderr was compared with the following `text` block: 11/11 matched exactly, in both files.
  - `Collisions`, `Flood` and `EntryCost` were run three times each, with identical output.
  - The question validator (`check_questions.mjs`) ran the 2 `output` programs: 0 errors, 0 warnings.
- Blind solve: an independent subagent solved all 18 questions from stems and options only, with keys and explanations stripped. It used the OpenJDK 17 sources, the API text and its own JDK 17 runs.
  - Its answers matched all 18 keys.
  - It flagged two wording problems, both fixed (rows 9–10 below).
  - It also flagged one subtlety, now addressed in the explanation: `fix-colliding-key` (b) and (d) rest on unspecified or implementation behaviour.
- Not checked / residual risk:
  - Only JDK 17 is installed. "OpenJDK 21 is the same" rests on a source diff, not a run. Files were downloaded from github.com/openjdk/jdk21u on 2026-12-01. These parts were byte-identical: `hash`, `putVal`, `resize`, `treeifyBin`, `ArrayList.grow`, `ArraysSupport.newLength`, and the three treeify constants.
  - Memory numbers (32/40/56 bytes per node, 40.4/48.4/40.0 bytes per entry) depend on object layout, compressed references and heap size. The lesson labels them as measurements in the stated configuration.
  - The source files were read from the `master` branch of jdk17u as of 2026-12-01. Footnotes name methods, not line numbers.

## Blocking findings

None.

## Fixed in this run

| # | Location (before fix) | First-pass verdict | Claim (as written) | What is actually true | Evidence | Fix applied |
|---|----------|---------|--------------------|-----------------------|----------|---------------|
| 1 | README.md Middle, TreeMap | ❌ WRONG | "A `TreeMap` never calls `hashCode`" | `TreeMap.hashCode()` (inherited from `AbstractMap`) hashes entries, and so keys. Only lookups avoid `hashCode` | [TreeMap.java](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/TreeMap.java) (`extends AbstractMap`) | "finds keys with `compareTo` (or the comparator), not with `hashCode` and `equals`" |
| 2 | README.md TL;DR, Mistakes; questions `explain-hashmap`, `spec-or-implementation` | ✏️ IMPRECISE | "A bucket that reaches 8 entries becomes a red-black tree" | `TREEIFY_THRESHOLD` doc: bins convert "when adding an element to a bin with at least this many nodes". `putVal` calls `treeifyBin` when appending to a chain of 8 | [HashMap.java `putVal`, `TREEIFY_THRESHOLD`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java) | "a key added to a bucket that already holds 8 entries", everywhere |
| 3 | README.md TL;DR | ✏️ IMPRECISE | "masked with the table length" | The mask is `n - 1` | `getNode` | "masked with the table length minus one" |
| 4 | README.md Senior, flooding | ✏️ IMPRECISE | "keep a CPU at 100% for hours"; "compares long strings about log₂(16,384) = 14 levels deep" | oCERT: "100% of CPU usage which can last up to several hours". A red-black tree of 16,384 nodes is at least 14 levels deep, not exactly 14 | [oCERT-2011-003](https://ocert.org/advisories/ocert-2011-003.html) | "up to several hours"; "a path of 14 or more levels" |
| 5 | README.md Set.of table and paragraph | 🕓 UNSCOPED | "`Set.of`, `Map.of` (more than two elements)" | `Set.of` uses `SetN` from 3 elements. `Map.of` uses `MapN` from 2 entries (`Map1` for 1) | [Set.java, Map.java, ImmutableCollections.java (jdk17u)](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ImmutableCollections.java) | "three or more elements" / "two or more entries"; the salted-iterator claim for `Map.of` is limited to "uses the same salt" |
| 6 | README.md several | ❓ UNVERIFIED / 💬 OPINION | Uncited: the treeify table rows, the tree-bin bullets, "Code may rely only on the first kind", "The common case is not an attacker", "Nothing fails, so nothing is logged", "The fix is always the same", "one of the most common interview questions" | — | — | Footnotes added to the table and bullets. Opinions rewritten as facts ("Only the first kind is a contract"; "has the same effect without any attacker"; "returns correct results, so no error is logged"). The popularity claim was removed |
| 7 | README.md Senior, enum | ✏️ IMPRECISE | "`Enum.hashCode` … is `Object`'s identity hash code" | The source returns `super.hashCode()`. "Identity hash" is not stated there | [Enum.java](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/Enum.java) | "returns `super.hashCode()`, the hash code inherited from `Object`" |
| 8 | README.md ArrayList | ✏️ IMPRECISE | "Near the maximum array size it falls back to the minimum growth" | `newLength` clamps at `SOFT_MAX_ARRAY_LENGTH` (`Integer.MAX_VALUE - 8`) unless the minimum growth needs more | [ArraysSupport.java](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/jdk/internal/util/ArraysSupport.java) | Rewritten as the clamp |
| 9 | questions.md `treemap-comparisons` (b) | ✏️ IMPRECISE (blind solve) | "A few dozen" | Typical counts are about 20–40, at the low edge of "a few dozen" | blind solve | "Some tens" |
| 10 | questions.md `fix-colliding-key` (b), (d) | ✏️ IMPRECISE (blind solve) | (b) "combining the hashes of all components"; (d) "gives O(log n) lookups" | `Record.hashCode`: "derived by combining appropriate hashes from each component", with the precise algorithm unspecified. For (d) the Javadoc only says comparison order "may" be used, and O(log n) is the OpenJDK tree-bin behaviour | [Record.hashCode](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#hashCode()), [HashMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html) | Both explanations scoped: the spec wording quoted, and the behaviour labelled as OpenJDK |
| 11 | README.md EntryCost | ▶️ CODE-FAIL | The output block had a stray last line, `TreeMap$Entry: 40.0 bytes per entry` | The program prints no such line | run | Line removed; 3 runs match |
| 12 | README.md BucketIndex comment | ✏️ IMPRECISE | `// same as spread mod 16` | For negative values `%` differs; `&` equals `Math.floorMod` (probe: 0 mismatches over 114,288 values × 4 table lengths) | probe `PlainTree.java` | `// the low 4 bits of spread` |

## Advisories

- README.md is longer than the 35-minute estimate suggests for a reader who runs every program. Seven of the 11 programs are measurement tools (`Growth`, `Flood`, `Collisions`, `EntryCost`, …). `EntryCost` is about 60 lines, above the skill's ~25-line guideline; it is kept because the per-class breakdown is the evidence for the memory numbers.
- README.ru.md links to `09-jvm/memory-areas` with the text «Память JVM», which matches the three existing Russian links to that topic. The English link text is the full title, "JVM memory: heap, stack and metaspace".
- `Buckets`, `Treeify` and `Growth` need `--add-opens java.base/java.util=ALL-UNNAMED`. The comment in each program says so, and the lesson explains why.
- questions.md `explain-three-structures`: the blind solver added worst-case tree-bin complexity as an extra idea unit. The checklist keeps four junior-level units on purpose.
- The Tomcat page lists `maxParameterCount` (default 10000) next to `maxPartCount` (default 50). The lesson cites neither default, only that parameters beyond the limit are ignored.

## Claims: README.md

Verdict for every row: ✅ VERIFIED. Sources accessed 2026-12-01. "src" means the jdk17u file downloaded from raw.githubusercontent.com/openjdk/jdk17u/master and read in full for the named members.

| ID | Section | Claim | Risk | Evidence |
|----|---------|-------|------|----------|
| C001 | TL;DR | ArrayList keeps elements in an array and grows it when full | med | src ArrayList `elementData`, `add(E,Object[],int)`: `if (s == elementData.length) elementData = grow()` |
| C002 | TL;DR / Middle | OpenJDK 17 grows by about 1.5× (`oldCapacity >> 1` preferred growth) | high | src ArrayList `grow`; src ArraysSupport `newLength`: `oldLength + Math.max(minGrowth, prefGrowth)`; run `Growth`: 10→15→22→33→49 |
| C003 | TL;DR | `add` amortized constant time; adding n elements takes O(n) | high | [ArrayList API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html): "add operation runs in amortized constant time, that is, adding n elements requires O(n) time" |
| C004 | TL;DR / Middle | add(index)/remove(index) shift the following elements | med | ArrayList API `add(int,E)`: "Shifts the element currently at that position … to the right"; `remove(int)`: "Shifts any subsequent elements to the left"; src `System.arraycopy` in `add(int,E)` and `fastRemove` |
| C005 | TL;DR / Middle | `hash` = `h ^ (h >>> 16)`; null key → 0 | high | src HashMap `hash(Object)` |
| C006 | TL;DR / Middle | Table length is always a power of two | high | src HashMap `table` doc: "When allocated, length is always a power of two" |
| C007 | TL;DR / Middle | Index `(n - 1) & hash`; only nodes in that bucket are compared, by stored hash then `==`/`equals` | high | src HashMap `getNode` |
| C008 | TL;DR / Middle | Resize when entries exceed capacity × load factor (default 0.75) | high | HashMap API class description; src `putVal`: `if (++size > threshold) resize()` |
| C009 | TL;DR / Middle | Resize doubles the table, and each bucket splits into lo and hi lists | high | src `resize()`: `newCap = oldCap << 1`; `(e.hash & oldCap) == 0` → `newTab[j]`, else `newTab[j + oldCap]` |
| C010 | TL;DR / Middle | Tree bin when adding to a bin with ≥ 8 nodes and the table has ≥ 64 buckets | high | src `TREEIFY_THRESHOLD = 8` doc, `MIN_TREEIFY_CAPACITY = 64`, `treeifyBin`; run `Treeify` |
| C011 | TL;DR / Middle | TreeMap is a red-black tree with guaranteed log(n) containsKey/get/put/remove, ordered by natural ordering or Comparator | high | [TreeMap API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html): "A Red-Black tree based NavigableMap … guaranteed log(n) time cost for the containsKey, get, put and remove operations" |
| C012 | TL;DR / Middle | LinkedHashMap = HashMap + a doubly linked list that defines the iteration order | high | [LinkedHashMap API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html): "maintains a doubly-linked list running through all of its entries. This linked list defines the encounter order" |
| C013 | TL;DR / Senior | HashMap order not guaranteed; may change over time | high | HashMap API: "makes no guarantees as to the order of the map; in particular, it does not guarantee that the order will remain constant over time" |
| C014 | TL;DR / Senior | The order changed between JDK versions (JEP 180) | high | [JEP 180](https://openjdk.org/jeps/180) Risks: "will likely result in a change to the iteration order of the HashMap class" (Release 8) |
| C015 | TL;DR / Middle | Set.of/Map.of order is unspecified, and on JDK 17 differs per run | high | Set API "Unmodifiable Sets": "iteration order of set elements is unspecified and is subject to change"; src ImmutableCollections `SALT32L` comment "iteration order will vary between JVM runs"; 4 runs of SetOfOrder gave 4 orders |
| C016 | TL;DR / Middle | Tree bins give O(log n) only for distinct hashes or Comparable keys; otherwise a lookup scans | high | src HashMap Implementation notes: "worst-case O(log n) operations when keys either have distinct hashes or are orderable"; `TreeNode.find` searches `pr.find` then `pl`; run `Collisions`: 5001 vs 25 calls |
| C017 | TL;DR / Senior | Many `HashMap$TreeNode` in a histogram are the sign | med | Implementation notes: "In usages with well-distributed user hashCodes, tree bins are rarely used"; jcmd doc for `GC.class_histogram`; run `Flood` |
| C018 | Junior | ArrayList: resizable array plus a count; `get(i)` constant time | med | ArrayList API ("Resizable-array implementation", constant-time get); src `elementData`, `size` |
| C019 | Junior | HashMap: the hash code picks a bucket; constant time if the hash disperses well | high | HashMap API: "constant-time performance for the basic operations … assuming the hash function disperses the elements properly among the buckets" |
| C020 | Junior | TreeMap lookup follows one path from the root, comparing at each node | med | src TreeMap `getEntry` loop: `cmp < 0 → left`, `> 0 → right`, `== 0 → return` |
| C021 | Junior | CountWork output: 1000000 / 1 / 37 | high | run (2 runs identical) |
| C022 | Junior | `contains` on a list is linear | med | ArrayList API: "All of the other operations run in linear time (roughly speaking)" |
| C023 | Middle | OpenJDK 21 is the same for the listed methods | high | diff of jdk17u vs jdk21u sources: identical (see Summary) |
| C024 | Middle | Fields `table`, `size`, `threshold` (= capacity × load factor) | med | src HashMap field docs ("The next size value at which to resize (capacity * load factor)") |
| C025 | Middle | `Node` holds hash, key, value, next | med | src `static class Node` |
| C026 | Middle | Table "initialized on first use" | high | src `table` doc; run `Buckets`: length 0 before the first put |
| C027 | Middle diagram | Chain in bucket 1 (33 → 17 → 1), 2 in bucket 2, a tree bin possible | med | run `PredictOrder` / `ResizeOrder` (same keys, 16 buckets); Implementation notes on tree bins |
| C028 | Middle | Hashes differing only above the mask "will always collide"; XOR "the cheapest possible way" | high | src `hash` comment (quoted) |
| C029 | Middle | BucketIndex output | high | run; `String.hashCode` formula from the [String API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#hashCode()) |
| C030 | Middle | `&` with n − 1 = low bits = floorMod for a power of two | med | probe (0 mismatches) |
| C031 | Middle | String.hashCode is specified by formula, so it is the same on every JVM | high | String API `hashCode()` formula |
| C032 | Middle | getNode: if the first node is a TreeNode, the tree is searched | med | src `getNode`: `if (first instanceof TreeNode) return …getTreeNode` |
| C033 | Middle flowchart | Each step of putVal: table null → resize; empty slot → newNode; same key → replace; tree → putTreeVal; append; chain of 8 → treeifyBin; `++size > threshold` → resize | high | src `putVal` |
| C034 | Middle | New node appended at the end of the chain | high | src `putVal`: `p.next = newNode(…)` after walking to `e == null` |
| C035 | Middle | Replacing a value does not change size and never resizes | high | src `putVal` returns early for an existing mapping (`return oldValue`) before `++size` |
| C036 | Middle | Defaults 16 / 0.75 / threshold 12; the 13th entry doubles | high | HashMap() API: "default initial capacity (16) and the default load factor (0.75)"; src `resize`; run `Buckets` |
| C037 | Middle | Javadoc: rehashed into approximately twice the buckets | high | HashMap API (quoted) |
| C038 | Middle | `--add-opens` needed: java.base does not open java.util | med | run without the flag: `InaccessibleObjectException … module java.base does not "opens java.util" to unnamed module` |
| C039 | Middle | Buckets output (0, 16 at #1, 32 at #13, 64 at #25, 128 for capacity 100) | high | run |
| C040 | Middle | Capacity rounded up to a power of two (`tableSizeFor`) | high | src `HashMap(int,float)`: `threshold = tableSizeFor(initialCapacity)`; `tableSizeFor` |
| C041 | Middle | Split by `hash & oldCap`; order preserved; no rehash call | high | src `resize` comments "preserve order", uses `e.hash` |
| C042 | Middle | ResizeOrder output; key 17 moves to bucket 17 | high | run |
| C043 | Middle | Integer.hashCode is the int value | high | [Integer API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#hashCode()): "equal to the primitive int value represented by this Integer object" |
| C044 | Middle | The iterator walks the table from slot 0 and follows each chain | high | src `HashIterator` constructor and `nextNode` |
| C045 | Middle | The table never shrinks: resize only allocates or doubles | high | src `resize()` has no shrinking branch; no other method replaces `table` with a shorter array (searched `table =` assignments) |
| C046 | Middle | The Javadoc recommends a sufficiently large capacity when many mappings are stored | med | HashMap API: "creating it with a sufficiently large capacity will allow the mappings to be stored more efficiently" |
| C047 | Middle | Since Java 8, JEP 180; worst case of a bucket "from O(n) to O(log n)" | high | JEP 180 Release 8, Description (quoted) |
| C048 | Middle table | TREEIFY 8, MIN_TREEIFY 64, UNTREEIFY 6, with their meanings | high | src constant docs |
| C049 | Middle | Treeify output and its reading (9th and 10th resize, 11th treeifies; no load-factor resize) | high | run; src `treeifyBin` |
| C050 | Middle | Tree bins are ordered by hash, then `compareTo` for `class C implements Comparable<C>` | high | Implementation notes; src `comparableClassFor` |
| C051 | Middle | Non-comparable ties are broken by class name and identityHashCode; a search may need both subtrees | high | src `tieBreakOrder`, `find` |
| C052 | Middle | TreeNodes are about twice the size of Nodes; untreeify at ≤ 6 on split, or 2–6 on removal | high | Implementation notes; `split`; `removeTreeNode` doc (quoted) |
| C053 | Middle | Poisson estimate 0.00000006 for 8 nodes | high | Implementation notes table |
| C054 | Middle | Bins are "structured similarly to those in java.util.TreeMap" | med | Implementation notes (quoted) |
| C055 | Middle | HashSet is backed by a HashMap; PRESENT; `add` = `put == null` | high | [HashSet API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html) ("backed by a hash table (actually a HashMap instance)"); src HashSet `map`, `PRESENT`, `add` |
| C056 | Middle | LinkedHashSet is hash table + linked list, via the package-private HashSet constructor that creates a LinkedHashMap | med | LinkedHashSet API first sentence; src LinkedHashSet constructors `super(…, true)`; HashSet `HashSet(int,float,boolean)` |
| C057 | Middle | LinkedHashMap.Entry extends HashMap.Node with before/after; head eldest, tail youngest; linkNodeLast; afterNodeAccess moves to the tail | high | src LinkedHashMap |
| C058 | Middle | LinkedOrder output | high | run |
| C059 | Middle | Re-insert does not change insertion order; put/get are accesses in access order | high | LinkedHashMap API (quoted) |
| C060 | Middle | LinkedHashMap iteration ∝ size regardless of capacity; HashMap visits every bucket; "likely just slightly below" HashMap | high | LinkedHashMap API; src `HashIterator` |
| C061 | Middle | TreeMap: Javadoc, CLR adaptation | high | TreeMap API |
| C062 | Middle | TreeMap.Entry fields; getEntry; fixAfterInsertion rotates and recolours | high | src TreeMap `Entry`, `getEntry`, `fixAfterInsertion` (`rotateLeft`, `setColor`) |
| C063 | Middle | Ordering must be consistent with equals to obey the Map contract | high | TreeMap API (quoted) |
| C064 | Middle | `get(null)` with natural ordering → NPE via `Objects.requireNonNull` | high | src `getEntry` |
| C065 | Middle | TreeMap allocates one Entry per mapping | med | src `put` creates `new Entry<>(key, value, parent)`; run `EntryCost`: 1,000,000 entries |
| C066 | Middle | ArrayList: elementData + size; capacity = array length | med | src `elementData` doc |
| C067 | Middle | Javadoc growth-policy quote | high | ArrayList API (quoted) |
| C068 | Middle snippet | `grow` source as shown | high | src ArrayList `grow(int)`, character-for-character apart from the comment line |
| C069 | Middle | newLength soft max `Integer.MAX_VALUE - 8` | high | src ArraysSupport `SOFT_MAX_ARRAY_LENGTH`, `hugeLength` |
| C070 | Middle | `new ArrayList<>()` shares an empty array, 10 slots on the first add; Javadoc says "initial capacity of ten" | high | src `DEFAULTCAPACITY_EMPTY_ELEMENTDATA`, `grow`; ArrayList() API; run `Growth` (capacity 0 then 10) |
| C071 | Middle | Growth output; 30 grows; 2,430,972 copies; final 1,215,487; trimToSize → 1,000,000 | high | run |
| C072 | Middle | trimToSize trims to size; ensureCapacity "may reduce the amount of incremental reallocation"; `ArrayList(n)` allocates n | high | ArrayList API; src constructor and `ensureCapacity` |
| C073 | Middle | Removing from the front one by one moves about n²/2 elements; removing the last moves nothing | med | src `fastRemove`: `if ((newSize = size - 1) > i) System.arraycopy(…)` (arithmetic) |
| C074 | Middle | removeIf compacts in one sweep, not one arraycopy per element | med | src `removeIf(Predicate,int,int)`: marks a bit set, then one compaction loop and `shiftTailOverGap` |
| C075 | Middle table | Order rules for each class, guaranteed or not | high | TreeMap/LinkedHashMap/LinkedHashSet API; HashMap API; src HashIterator; Set/Map API; ImmutableCollections |
| C076 | Middle | PredictOrder output and its derivation | high | run; Integer.hashCode; src |
| C077 | Middle | HashSet(Collection) uses the same kind of table | med | src HashSet `HashSet(Collection)`: `new HashMap<>(Math.max((int)(c.size()/.75f) + 1, 16))` |
| C078 | Middle | SetN: array of 2 × size (`EXPAND_FACTOR`), probe from `hashCode`, salted start index and direction; MapN uses the salt | high | src ImmutableCollections `EXPAND_FACTOR = 2`, `SetN.probe`, `SetNIterator`, `REVERSE`, `MapNIterator` |
| C079 | Senior table | Each "specified" cell matches the Javadoc; each "implementation" cell matches src | high | as cited in each cell |
| C080 | Senior | JEP 180: "only the implementations will be changed"; LinkedHashMap order maintained; Hashtable left alone because of legacy order dependence | high | JEP 180 Description and Risks |
| C081 | Senior | Object.hashCode "need not remain consistent from one execution …"; Record.hashCode says the same | high | [Object API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#hashCode()); [Record API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#hashCode()) (quoted) |
| C082 | Senior | Enum.hashCode returns `super.hashCode()` | high | src Enum.java |
| C083 | Senior | String keys stable across runs, and their collisions predictable | med | String API formula |
| C084 | Senior | Crosby & Wallach 2003: hash tables and binary trees "can degenerate to linked lists" | high | [USENIX abstract](https://www.usenix.org/conference/12th-usenix-security-symposium/denial-service-algorithmic-complexity-attacks) |
| C085 | Senior | oCERT-2011-003 (Dec 2011): Java and others; web servers; many POST parameters; 100% CPU for up to several hours; Java all versions, Tomcat, Jetty, GlassFish; predictable collisions | high | [oCERT](https://ocert.org/advisories/ocert-2011-003.html) (advisory release 2011-12-28) |
| C086 | Senior | "Aa" and "BB" collide, so block strings of equal block count collide | high | run `Flood`: 16384 keys, 1 distinct hashCode |
| C087 | Senior | DiagnosticCommand MBean gives the same data as `jcmd GC.class_histogram` | med | [DiagnosticCommandMBean API](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/DiagnosticCommandMBean.html) (operation-name transformation rule); jcmd doc |
| C088 | Senior | Flood output: 16,384 TreeNodes, 917,504 bytes = 56 each | high | run (2 runs) |
| C089 | Senior | String implements Comparable<String>; JEP 180 protection for "any key type that implements Comparable" | high | JEP 180 Motivation; Implementation notes (String bypass in `comparableClassFor`) |
| C090 | Senior | Tomcat ignores parameters beyond `maxParameterCount` | high | [Tomcat 10.1 HTTP connector](https://tomcat.apache.org/tomcat-10.1-doc/config/http.html): "Request parameters beyond this limit will be ignored" |
| C091 | Senior | The map stays correct; lookups land in a few buckets | med | HashMap API ("using many keys with the same hashCode() is a sure way to slow down performance") |
| C092 | Senior | Collisions output: 5001 vs 25 | high | run (3 runs) |
| C093 | Senior | Both maps have a tree bin | med | probe `PlainTree.java`: bucket class `java.util.HashMap$TreeNode` |
| C094 | Senior | 25 calls = one equals plus one compareTo per level | med | src `find`: `k.equals(pk)` then `compareComparables` at each node |
| C095 | Senior | "may waste about a factor of two in time and space"; accepted because such usages are already slow | high | Implementation notes (quoted and paraphrased) |
| C096 | Senior | Profiler frames getNode / TreeNode.find / equals | med | src call path |
| C097 | Senior | jcmd counts live objects unless `-all` is given | high | jcmd doc: "-all: (Optional) Inspects all objects, including unreachable objects (BOOLEAN, false)" |
| C098 | Senior | The hashCode contract does not require distinct values, but they "may improve the performance of hash tables" | high | Object API (quoted) |
| C099 | Senior | A record's hashCode combines the component hashes | high | Record API |
| C100 | Senior | Comparable keys let tree bins work | high | Implementation notes |
| C101 | Senior | EntryCost output and per-class sizes (32, 40, 40; table 8,388,624 bytes) | high | run (3 runs) |
| C102 | Senior | 2,097,152 = the first power of two whose 0.75 exceeds 1,000,000 | med | arithmetic; src `resize` threshold rule |
| C103 | Senior | Arrays lesson: about 24 bytes per boxed Long | med | db/Dev/Java/01-basics/arrays/README.md (verified lesson), "Boxing multiplies the cost" |
| C104 | Senior | TreeNode 56 bytes is consistent with "about twice" | med | run `Flood`; Implementation notes |
| C105 | Senior | 5M / 0.75 → 2^23 buckets; 19 doublings from 16 | high | arithmetic (2^4 → 2^23); src `tableSizeFor`, `resize` |
| C106 | Senior | About 40 bytes × 5M ≈ 200 MB | med | arithmetic on the measured 40.4 bytes |
| C107 | Senior | ConcurrentHashMap uses tree bins too | high | JEP 180: "already been implemented in the latest version of java.util.concurrent.ConcurrentHashMap" |
| C108 | Senior | remove never shrinks the table | high | as C045 |
| C109 | Senior | During `grow`, the old and new arrays coexist | med | src `Arrays.copyOf(elementData, newCapacity)` allocates the new array before `elementData` is reassigned |
| C110 | Senior | Order bugs: pre-sizing (PredictOrder), data volume (ResizeOrder), JDK / key type | high | runs; JEP 180; ImmutableCollections; Object/Enum |
| C111 | Mistakes | Each correction restates a verified claim above (C010, C016, C019, C036, C040, C045, C067, C076, C044, C063, C059) | high | as cited |
| C112 | Further reading | Descriptions of the linked sources | low | sources opened |

## Code: README.md

| Block | Program | Runtime | Command | Result |
|-------|---------|---------|---------|--------|
| B01 | CountWork | Temurin 17.0.11 | `java CountWork.java` | ✅ output matches |
| B04 | `hash()` snippet | n/a | snippet | ✅ identical to src `HashMap.hash` |
| B05 | BucketIndex | 17.0.11 | `java BucketIndex.java` | ✅ |
| B08 | Buckets | 17.0.11 | `java --add-opens java.base/java.util=ALL-UNNAMED Buckets.java` | ✅ |
| B10 | ResizeOrder | 17.0.11 | `java ResizeOrder.java` | ✅ |
| B12 | Treeify | 17.0.11 | with `--add-opens` | ✅ |
| B14 | LinkedOrder | 17.0.11 | `java LinkedOrder.java` | ✅ |
| B16 | `grow` snippet | n/a | snippet | ✅ matches src `ArrayList.grow(int)` |
| B17 | Growth | 17.0.11 | with `--add-opens` | ✅ |
| B19 | PredictOrder | 17.0.11 | `java PredictOrder.java` | ✅ |
| B21 | Flood | 17.0.11 | `java Flood.java` | ✅ (2 runs identical) |
| B23 | Collisions | 17.0.11 | `java Collisions.java` | ✅ (3 runs identical) |
| B25 | EntryCost | 17.0.11 | `java EntryCost.java` | ✅ (3 runs identical) |
| B03, B07 | Mermaid | headless browser | `check_mermaid.py` | ✅ 2 of 2 render (en and ru) |

## Code: questions.md

| Question | Result |
|----------|--------|
| `predict-map-orders` | ✅ validator ran it: matches key |
| `linked-reinsert` | ✅ validator ran it: matches key |
| `remove-front-loop`, `fix-colliding-key` | snippets; APIs checked (`remove(int)`, `Objects.hash`, record syntax) |

## Questions: questions.md

| Q | Blind solve | Key | Distractors | Explanations | Verdict | Note |
|---|-------------|-----|-------------|--------------|---------|------|
| arraylist-get-index | a | a ✅ | b c d ✅ | ✅ | ✅ | |
| hashmap-get-compares | b | b ✅ | a c d ✅ | ✅ | ✅ | |
| treemap-comparisons | b | b ✅ | a c d ✅ | ✅ | ✅ | option wording fixed (row 9) |
| explain-three-structures | units match i1–i4 | — | — | ✅ | ✅ | |
| bucket-of-100 | 36 | 36 ✅ | — | ✅ | ✅ | run |
| first-resize | 13 | 13 ✅ | — | ✅ | ✅ | run |
| ninth-collision | b | b ✅ | a c d ✅ | ✅ | ✅ | run |
| arraylist-capacity-16 | 22 | 22 ✅ | — | ✅ | ✅ | run |
| remove-front-loop | a | a ✅ | b c d ✅ | ✅ | ✅ | |
| predict-map-orders | output | ✅ | — | ✅ | ✅ | run |
| linked-reinsert | output | ✅ | — | ✅ | ✅ | run |
| explain-hashmap | units match i1–i5 | — | — | ✅ | ✅ | "8 entries" wording fixed (row 2) |
| treenode-histogram | a | a ✅ | b c d ✅ | ✅ | ✅ | |
| fix-colliding-key | a, b, d | [a, b, d] ✅ | c e ✅ | ✅ | ✅ | explanations scoped (row 10) |
| presize-broke-snapshot | a | a ✅ | b c d ✅ | ✅ | ✅ | |
| index-memory | 112.8 | 112.8 ±1 ✅ | — | ✅ | ✅ | arithmetic reproduced by the blind solver |
| spec-or-implementation | units match i1–i5 | — | — | ✅ | ✅ | stem wording fixed (row 2) |
| flooding-defence | b | b ✅ | a c d ✅ | ✅ | ✅ | |

Levels: junior 4 (1 interview), middle 8 (1 interview), senior 6 (1 interview). `check_questions.mjs`: 0 errors, 0 warnings.

## Translations

### ru: README.ru.md

- Translated from: the current canonical `README.md`. It is uncommitted and `source_commit` is null, so the comparison is against the working-tree file. Canonical changed since then: no.
- Structure: a script compared the two files.
  - Code: the 24 non-Mermaid fenced blocks were filled in programmatically from the canonical file and are byte-identical. The 2 Mermaid diagrams have translated labels only (same nodes and edges) and render.
  - Footnotes: the sequence of footnote references is identical, and the 41 footnote definitions are copied unchanged.
  - Links: the relative links point to the same folders, in the same order.
  - Counts: 31 headings and 13 table rows in each file. The extractor's list-unit count differs (106 vs 104) only because of its sentence-splitting heuristic.
- Sentence-by-sentence check of every paragraph, list item and table cell, covering quantifiers ("usually", "about", "may", "likely", "only"), negation, numbers and versions. Quotes from sources are given in Russian with the English original in parentheses.
- Link texts follow the Russian titles of the target lessons. One exception: `09-jvm/memory-areas` uses «Память JVM», as the other Russian lessons do (see Advisories).
- Terms follow `docs/glossary/ru.md`; 10 rows were added (chain, collision, hash flooding, hash spreading, implementation detail, red-black tree, resize, salt, slot, tree bin).

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| 1 | Middle, hash spreading (draft) | 🔤 TERM → fixed | "will always collide" | «всегда будут совпадать» | "совпадать" does not say "collision"; changed to «всегда будут давать коллизии» |
| 2 | TL;DR (draft) | ✏️ grammar → fixed | "Only some orders are guaranteed" | «Гарантирован только часть порядков» | agreement fixed: «Гарантирована только часть порядков» |

All other units: ✅ FAITHFUL.

### ru: questions.ru.md

- Translated from: the current canonical `questions.md` (uncommitted; `source_commit: null`). Canonical changed since then: no; the blind-solve fixes were made before translating.
- Structure:
  - The same 18 ids in the same order, with the same option letters and ✅/❌ marks.
  - Checklist ids i1–i5 match, and the footnote references are in the same order.
  - The 6 non-YAML code blocks were copied programmatically and are identical. There are no `yaml` blocks.
- Distractors stay exactly as wrong as in the canonical file. Examples:
  - `fix-colliding-key` (c) keeps "whatever the table length".
  - `flooding-defence` (a) keeps "randomizes … per JVM run".
- Numeric keys are unchanged (36, 13, 22, 112.8); the prose uses decimal commas.
- `check_questions.mjs` on the canonical file, which also checks the translation next to it: 0 errors, 0 warnings.

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| — | — | — | — | — | None: all units ✅ FAITHFUL |

## Sources consulted

1. [OpenJDK jdk17u source](https://github.com/openjdk/jdk17u/tree/master/src/java.base/share/classes), tier 1, accessed 2026-12-01. Files: `java/util/HashMap.java`, `ArrayList.java`, `LinkedHashMap.java`, `TreeMap.java`, `HashSet.java`, `LinkedHashSet.java`, `ImmutableCollections.java`, `Set.java`, `Map.java`, `java/lang/Enum.java`, `Object.java`, `String.java`, `jdk/internal/util/ArraysSupport.java`.
2. [OpenJDK jdk21u source](https://github.com/openjdk/jdk21u/tree/master/src/java.base/share/classes), tier 1, accessed 2026-12-01. Files: `HashMap.java`, `ArrayList.java`, `LinkedHashMap.java`, `ArraysSupport.java`.
3. [Java SE 21 API documentation](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/module-summary.html), tier 1, accessed 2026-12-01. Pages: HashMap, ArrayList, LinkedHashMap, LinkedHashSet, TreeMap, HashSet, Set, Map, Object, String, Integer, Enum, Record, and `com.sun.management.DiagnosticCommandMBean`.
4. [JDK 21 Tool Specifications: jcmd](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html), tier 1, accessed 2026-12-01.
5. [JEP 180](https://openjdk.org/jeps/180), tier 1, accessed 2026-12-01 (WebFetch returned 403; fetched with curl).
6. [oCERT-2011-003](https://ocert.org/advisories/ocert-2011-003.html), tier 1, accessed 2026-12-01.
7. [Crosby and Wallach, USENIX Security 2003](https://www.usenix.org/conference/12th-usenix-security-symposium/denial-service-algorithmic-complexity-attacks), tier 2 (peer-reviewed), accessed 2026-12-01.
8. [Apache Tomcat 10.1 HTTP Connector](https://tomcat.apache.org/tomcat-10.1-doc/config/http.html), tier 1, accessed 2026-12-01.
