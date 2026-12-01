---
id: java.core-apis.collections
checked_at: 2026-10-30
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
counts:
  claims: 128
  verified: 128
  blocking: 0
  advisories: 6
  code_blocks: 39
  questions: 18
---

# Verification ledger: Collections: List, Set, Map and Queue

## Summary

- Result: **PASS** (Fix mode: the first-pass findings under "Fixed in this run" were fixed and the changed text re-verified).
- Checked: 128 claim rows in README.md (prose, tables, diagram, code comments); 18 questions (key, every option, every explanation); README.md has 37 fenced blocks (16 runnable Java programs, 3 Java snippets, 16 output blocks, 2 Mermaid diagrams); questions.md has 4 runnable `output` programs and 3 code fragments in stems; 2 translations (ru).
- Blocking findings: 0. Advisories: 6.
- Blind solve: an independent subagent solved all 18 questions from stems and options only (keys and explanations stripped), with sources and its own runs on JDK 17. Its answers matched all 18 keys. It flagged one ambiguous key (`hashmap-capacity`, then a numeric item where 4000 was defensible) and five wording problems; all fixed (rows 9–14 below).
- Runtime: Temurin 17.0.11+9 (`openjdk version "17.0.11" 2024-04-16`), Windows 10. Every runnable block of README.md was extracted, compiled and run with a script that compares stdout+stderr with the following `text` block: 15/16 match exactly; the 16th, `SetOfOrder`, prints a different order on each run by design (see Code). The question validator ran the 4 `output` programs and matched all keys.
- Not checked / residual risk:
  - Only JDK 17 is installed. The Java 21 snippet (sequenced collections) and `HashMap.newHashMap` (Java 19) were not executed; they are marked as snippets and checked against the Java SE 21 API.
  - `Footprint` numbers depend on the JVM, heap size (compressed oops) and object header layout; the lesson labels them as JDK 17 default-settings measurements (three identical runs).
  - The JDK 17 behaviours shown in `Removal` (silent skip), `QueueBasics` (heap order), `HashOrder` and `Restrictions` (`List.of(...).contains(null)` throws) are implementation behaviour; the text says so and cites the documented guarantee next to each.
  - "On JDK 17 such a map rehashed once": checked with a reflection probe (`--add-opens java.base/java.util=ALL-UNNAMED`) that read `HashMap.table.length` while adding 1,000,000 entries to `new HashMap<>(1_000_000)`: 1,048,576 → 2,097,152 (one resize); with `(int) Math.ceil(n / 0.75)`: no resize. The probe is not shown in the lesson.
  - The Java Tutorials pages say they were written for JDK 8; they are used only for recommendations, attributed to the Tutorials, and every one is consistent with the Java SE 21 Javadoc.

## Blocking findings

None.

## Fixed in this run

| # | Location (before fix) | First-pass verdict | Claim (as written) | What is actually true | Evidence | Fix applied |
|---|----------|---------|--------------------|-----------------------|----------|---------------|
| 1 | README.md Junior, Sets | ❌ WRONG | "Three implementations differ only in iteration order" | They also differ in cost and in null/comparison rules (TreeSet compares with compareTo, rejects null with natural ordering) | [TreeSet](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeSet.html) | "differ above all in iteration order, and in cost" |
| 2 | README.md Senior, sizing | ❌ WRONG | "`new HashMap<>(10_000)` … still rehashes before it holds 10,000 entries" | On JDK 17 a capacity of 10,000 is rounded to a 16,384 table and does not rehash for 10,000 entries (probe); 1,000, 100,000 and 1,000,000 do rehash once | reflection probe (Summary) | Example changed to a million entries; text says the constructor argument does not meet the Javadoc rule and reports the JDK 17 probe result |
| 3 | README.md Senior, sizing | 💬 OPINION | "That is why Java 19 added `HashMap.newHashMap`" | The API note only says to use `newHashMap` for an expected number of mappings | [HashMap(int)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html#%3Cinit%3E(int)) API Note | Causal claim removed; API note paraphrased |
| 4 | README.md Senior, footprint | ✏️ IMPRECISE | "`ArrayList(int)` and `ensureCapacity` exist to avoid that"; HashSet cost "roughly the cost of a `HashMap` entry too"; "allocation rate, which drives garbage collection" | Javadoc: `ensureCapacity` "may reduce the amount of incremental reallocation"; the other two were unmeasured or unsourced | [ArrayList](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html) | Javadoc quoted; the two other sentences removed or reduced to what was measured |
| 5 | README.md Middle, cost | ✏️ IMPRECISE | "`contains` on a `List` is a linear search" | The `List` doc says search methods are linear "in many implementations"; `ArrayList` documents linear time for the other operations | [ArrayList](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html), [List](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html) | Scoped to `ArrayList` |
| 6 | README.md Middle, removal | ❓ UNVERIFIED | "`map.values().removeIf(…)` remove mappings, because the views write through" | Only the entry-set behaviour was cited | [Map.entrySet](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#entrySet()) | Limited to `entrySet().removeIf`, with both footnotes |
| 7 | README.md Junior, framework | ❓ UNVERIFIED | "`SortedSet` and `NavigableSet` keep the elements sorted" cited only TreeSet; "`List<String>` … type argument" and "program to the interface" uncited | `SortedSet`: "a total ordering on its elements"; JLS §4.5; Java Tutorials "strongly recommended programming practice" | [SortedSet](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/SortedSet.html), [JLS §4.5](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.5), [Tutorial: The Set Interface](https://docs.oracle.com/javase/tutorial/collections/interfaces/set.html) | Footnotes added |
| 8 | README.md several | ❓ UNVERIFIED / 💬 OPINION | `add(0, …)`/`set`/`indexOf` behaviour uncited; "the usual next step" (concurrent cache); "a design decision you must keep"; "use `EnumMap` and `EnumSet` instead" | Javadoc of List.add(int,E), set, indexOf; EnumMap/EnumSet "likely … faster" | List, EnumMap, EnumSet, java.util.concurrent | Footnotes added; opinions rewritten as the documented facts (single lock "at the expense of poorer scalability") |
| 9 | questions.md `hashmap-capacity` | ✏️ IMPRECISE (blind solve) | numeric key 4001 | 4000 is defensible (JDK 19+ `newHashMap` computes `ceil(n / 0.75)`), and real tables round to powers of two | [HashMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html) | Rewritten as a `single` item with options 3000, (3000, 1.0f), 2250, 4001; only 4001 meets the strict rule (unpublished id, kept) |
| 10 | questions.md `flaky-order-test` | ✏️ IMPRECISE (blind solve) | "passes on a developer's machine and fails on about half of the CI runs" | The order varies on every machine; with three elements the asserted order came up in 1 of 10 runs | blind solver's runs; ImmutableCollections source | Stem: "fails intermittently, on developers' machines and on CI alike" |
| 11 | questions.md `retry-store` | ✏️ IMPRECISE (blind solve) | "Retry tasks arrive all the time … A worker" | Invited a multi-threaded reading (PriorityBlockingQueue) | [PriorityQueue](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html) | Stem: one worker thread; explanation names `PriorityBlockingQueue` for the shared case |
| 12 | questions.md `lru-shared-cache`, `shared-hashmap-race`, `contains-in-loop` | advisory → fixed | Correct option visibly the longest | Length cue | n/a | Keys shortened, distractors lengthened |
| 13 | questions.md `lru-shared-cache` (a) | ✏️ IMPRECISE (blind solve) | "or the cache must be replaced by a concurrent one" | `ConcurrentHashMap` keeps no LRU order | [java.util.concurrent](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html#concurrent-collections-heading) | Option says "must hold the same lock"; explanation mentions a concurrent cache only as the alternative under contention |
| 14 | questions.md `defensive-copy` | advisory → fixed | Explanation silent on `null` | `List.copyOf` throws NPE for null elements | [List.copyOf](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#copyOf(java.util.Collection)) | Added to the explanation |
| 15 | README.md Senior, retry queue | ✏️ IMPRECISE (self-review) | "`DelayQueue` … whose elements become available only when their delay has expired" | DelayQueue: an element "generally becomes eligible for removal when its delay has expired" | [DelayQueue](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/DelayQueue.html) | Javadoc wording used |
| 16 | questions.md `shared-hashmap-race` (a) and explanation | ✏️ IMPRECISE (self-review) | "only iterators check for it"; "Fail-fast detection is only done by iterators" | `HashMap.computeIfAbsent` and other methods may also throw CME on a best-effort basis | [HashMap.computeIfAbsent](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html#computeIfAbsent(K,java.util.function.Function)), [CME](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ConcurrentModificationException.html) | "checks for it are best-effort"; "thrown only on a best-effort basis, so its absence proves nothing" |
| 17 | questions.md `contains-in-loop` (a), `hashmap-capacity` (c), `flaky-order-test` title | ✏️ IMPRECISE / ❓ UNVERIFIED (self-review) | "`String` keys are fine for that"; "used the wrong way round"; title "fails on half the CI runs" | The String claim had no source; (c) wording was unclear; the title contradicted the corrected stem | HashSet description | Replaced by the Javadoc's "assuming the hash function disperses the elements properly"; (c) rewritten; title "A test that fails intermittently" |

## Advisories

- `README.md` Junior `QueueBasics`: the printed `[1, 2, 4, 5, 3]` is the JDK 17 heap order; the text labels it "internal order on JDK 17" and cites that the iterator has no guaranteed order.
- `README.md` Senior `SetOfOrder`: the `text` block shows two different runs (eight runs gave five orders: `[JPY, EUR, USD, GBP, CHF]` ×3, `[USD, EUR, JPY, CHF, GBP]` ×2, `[CHF, JPY, EUR, USD, GBP]`, `[GBP, CHF, JPY, EUR, USD]`, `[EUR, USD, GBP, CHF, JPY]`); it does not match any single run by design, and the sentence before it says so.
- `README.md` Senior "Three fintech patterns": "it lives in one JVM's heap, so it starts empty after a restart and each instance of the service has its own" is a direct consequence of an in-memory object, not sourced separately.
- `questions.md` `foreach-remove-output` depends on JDK 17's `ArrayList` iterator; the stem pins JDK 17 and the explanation says the behaviour is not guaranteed.
- `questions.md` `size-million-map`: the model answer's "about 24 bytes per `Long`" is the JDK 17 default-settings measurement from the lesson; the blind solver estimated 16 bytes, which holds only with compact object headers (not JDK 17).
- `README.ru.md`: new glossary entries (коллекция, список, множество, отображение (map), очередь, дек, итератор, fail-fast-итератор, порядок обхода, порядок вставки, порядок доступа, ёмкость, начальная ёмкость, структурное изменение, слабо согласованный итератор, компаратор, согласованный с equals, упорядоченная (sequenced) коллекция, фиксированного размера) added to `docs/glossary/ru.md`.

## Claims: README.md

Evidence accessed 2026-10-30. Javadoc pages are Java SE 21 unless marked; the hierarchy before Java 21 was checked on Java SE 17.

| ID | Line | Claim | Risk | Verdict | Evidence |
|----|------|-------|------|---------|----------|
| C001 | TL;DR | Two families: `Collection` (List, Set, Queue/Deque) and `Map`, not a Collection, with collection views | high | ✅ VERIFIED | [Overview](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/doc-files/coll-overview.html): Map-based interfaces "are not true collections. However, these interfaces contain collection-view operations"; Map: "three collection views" |
| C002 | TL;DR | List by index, duplicates; Set no two equal; Map one value per key; Queue head | med | ✅ VERIFIED | List, Set, Map, Queue class descriptions |
| C003 | TL;DR | HashSet/HashMap no order, LinkedHash… insertion, Tree… sorted | high | ✅ VERIFIED | HashMap "makes no guarantees as to the order"; LinkedHashMap "insertion-order"; TreeMap "sorted according to the natural ordering … or by a Comparator" |
| C004 | TL;DR | ArrayList.get constant; HashMap.get constant assuming dispersal; TreeMap.get guaranteed log(n); LinkedList traverses for index | high | ✅ VERIFIED | ArrayList "get … run in constant time"; HashMap "constant-time performance … assuming the hash function disperses"; TreeMap "guaranteed log(n) time cost for … get"; LinkedList "Operations that index into the list will traverse the list" |
| C005 | TL;DR | Modification during for-each usually throws CME, best-effort; use Iterator.remove / removeIf | high | ✅ VERIFIED | ArrayList#fail-fast: "throw ConcurrentModificationException on a best-effort basis"; Iterator.remove; Collection.removeIf; run `Removal` |
| C006 | TL;DR | List.of/Set.of/Map.of unmodifiable, reject null; Set.of/Map.of order unspecified; on JDK 17 changes between runs | high | ✅ VERIFIED | List/Set/Map #unmodifiable; [ImmutableCollections.java](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ImmutableCollections.java) SALT comment "iteration order will vary between JVM runs"; 6 runs of `SetOfOrder` gave 5 orders |
| C007 | TL;DR | No general-purpose implementation is thread-safe; external locking, wrapper or concurrent collection | high | ✅ VERIFIED | Overview: general-purpose implementations "are unsynchronized"; Collection: "undefined behavior may result"; java.util.concurrent Concurrent Collections |
| C008 | Why it matters | Collections appear in heap histograms, flaky order tests, caches, races | low | ✅ VERIFIED | Framing; each instance is developed and cited in the senior layer |
| C009 | Junior | Collection is root interface; JDK provides no direct implementations, only of subinterfaces such as Set and List | high | ✅ VERIFIED | Collection: "The JDK does not provide any direct implementations of this interface: it provides implementations of more specific subinterfaces like Set and List" |
| C010 | Junior | Collection extends Iterable; Iterable lets an object be the target of the enhanced for | med | ✅ VERIFIED | Collection "extends Iterable<E>"; [Iterable](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Iterable.html): "allows an object to be the target of the enhanced for statement" |
| C011 | Junior | Map and subinterfaces "not true collections", have collection-view operations | high | ✅ VERIFIED | Overview (quote above) |
| C012 | Junior diagram | Java 17 hierarchy: Iterable←Collection←List/Set/Queue; Set←SortedSet←NavigableSet; Queue←Deque; Map←SortedMap←NavigableMap; no Map→Collection edge | high | ✅ VERIFIED | Overview interface list; [List 17](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/List.html) "extends Collection<E>"; [Deque 17](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Deque.html) "extends Queue<E>"; diagram renders (check_mermaid) |
| C013 | Junior | Java 21 adds SequencedCollection, SequencedSet, SequencedMap and fits them into the hierarchy | high | ✅ VERIFIED | [JEP 431](https://openjdk.org/jeps/431) Release 21, "Retrofitting" |
| C014 | Junior | List: ordered, integer index, zero-based, typically allows duplicates | med | ✅ VERIFIED | List: "access elements by their integer index"; "Lists (like Java arrays) are zero based"; "lists typically allow duplicate elements" |
| C015 | Junior | Set: no e1.equals(e2) pair, at most one null | high | ✅ VERIFIED | Set: "sets contain no pair of elements e1 and e2 such that e1.equals(e2), and at most one null element" |
| C016 | Junior | SortedSet (and NavigableSet) keep a total ordering | med | ✅ VERIFIED | [SortedSet](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/SortedSet.html): "A Set that further provides a total ordering on its elements"; NavigableSet extends SortedSet |
| C017 | Junior | Queue holds elements prior to processing; typically but not necessarily FIFO; head is what remove()/poll() take | high | ✅ VERIFIED | Queue: "A collection designed for holding elements prior to processing"; "typically, but do not necessarily, order elements in a FIFO"; "the head of the queue is that element which would be removed by a call to remove() or poll()" |
| C018 | Junior | Deque: insertion/removal at both ends; FIFO queue and LIFO stack | med | ✅ VERIFIED | Deque: "supports element insertion and removal at both ends"; "When a deque is used as a queue, FIFO"; "Deques can also be used as LIFO … stacks" |
| C019 | Junior | Map: no duplicate keys; each key at most one value | med | ✅ VERIFIED | Map: "A map cannot contain duplicate keys; each key can map to at most one value" |
| C020 | Junior | Declaring by interface type lets you change implementation by changing the constructor; Tutorials: "a strongly recommended programming practice" | med | ✅ VERIFIED | [Tutorial: The Set Interface](https://docs.oracle.com/javase/tutorial/collections/interfaces/set.html): "This is a strongly recommended programming practice because it gives you the flexibility to change implementations merely by changing the constructor" |
| C021 | Junior | `List<String>` is a parameterized type, `String` its type argument | low | ✅ VERIFIED | [JLS §4.5](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.5): "C<T1,...,Tn> … list of type arguments" |
| C022 | Junior | Overview lists implementations by data structure: hash table, resizable array (ArrayList, ArrayDeque), balanced tree, linked list, hash table + linked list | high | ✅ VERIFIED | Overview "General purpose implementations" table |
| C023 | Junior table | ArrayList, LinkedList permit null; duplicates allowed | med | ✅ VERIFIED | ArrayList "permits all elements, including null"; LinkedList "permits all elements (including null)"; List duplicates |
| C024 | Junior table | HashSet: no order guarantee, may change over time; permits null | high | ✅ VERIFIED | HashSet: "makes no guarantees as to the iteration order … does not guarantee that the order will remain constant over time. This class permits the null element" |
| C025 | Junior table | LinkedHashSet: insertion order; permits null | high | ✅ VERIFIED | LinkedHashSet: "insertion-order"; "it permits null elements" |
| C026 | Junior table | TreeSet: natural ordering or Comparator; no null with natural ordering | high | ✅ VERIFIED | TreeSet description; TreeSet.add: NPE "if the specified element is null and this set uses natural ordering, or its comparator does not permit null elements" |
| C027 | Junior table | HashMap: no order, may change; null key and null values | high | ✅ VERIFIED | HashMap: "permits null values and the null key"; order quote |
| C028 | Junior table | LinkedHashMap: insertion or access order; permits null | high | ✅ VERIFIED | LinkedHashMap: "normally the order in which keys were inserted"; "access-order"; "it permits null elements" |
| C029 | Junior table | TreeMap: sorted by key; no null key with natural ordering | high | ✅ VERIFIED | TreeMap description; TreeMap.put NPE "if the specified key is null and this map uses natural ordering, or its comparator does not permit null keys" |
| C030 | Junior table | ArrayDeque: duplicates possible; null prohibited | high | ✅ VERIFIED | ArrayDeque: "Null elements are prohibited"; removeFirstOccurrence "Removes the first occurrence" |
| C031 | Junior table | PriorityQueue: head least; iterator no particular order; duplicates; no null | high | ✅ VERIFIED | PriorityQueue: "The head of this queue is the least element"; iterator "not guaranteed to traverse … in any particular order"; remove(Object) "one or more such elements"; "does not permit null elements" |
| C032 | Junior Lists | ArrayList is a resizable-array implementation of List | low | ✅ VERIFIED | ArrayList: "Resizable-array implementation of the List interface" |
| C033 | Junior Lists | Tutorials: most of the time you'll use ArrayList | med | ✅ VERIFIED | [Tutorial: List Implementations](https://docs.oracle.com/javase/tutorial/collections/implementations/list.html): "Most of the time, you'll probably use ArrayList" |
| C034 | Junior Lists | add(index) shifts elements right; set replaces; remove(Object) removes first equal; contains/indexOf use equals | med | ✅ VERIFIED | List.add(int,E) "Shifts the element currently at that position … to the right"; List.set "Replaces"; List.remove(Object) "first occurrence"; Collection.contains via `o.equals(e)`; List.indexOf `Objects.equals(o, get(i))` |
| C035 | Junior Lists | `ListBasics` output | — | ✅ VERIFIED | run (Code B02) |
| C036 | Junior Sets | add returns false if already present | med | ✅ VERIFIED | Set.add: "If this set already contains the element, the call leaves the set unchanged and returns false" |
| C037 | Junior Sets | LinkedHashSet re-adding does not move the element | med | ✅ VERIFIED | LinkedHashSet: "encounter order is not affected if an element is re-inserted" |
| C038 | Junior Sets | Three general-purpose implementations differ above all in order and cost | med | ✅ VERIFIED | [Tutorial: Set Implementations](https://docs.oracle.com/javase/tutorial/collections/implementations/set.html): HashSet/TreeSet/LinkedHashSet compared by speed and ordering (after fix 1) |
| C039 | Junior Sets | `SetBasics` output | — | ✅ VERIFIED | run (Code B04) |
| C040 | Junior Maps | put replaces and returns previous; get null when no mapping; HashMap may map to null; containsKey distinguishes | med | ✅ VERIFIED | Map.put "the old value is replaced"; Map.get "or null if this map contains no mapping … The containsKey operation may be used to distinguish these two cases" |
| C041 | Junior Maps | Map iterated through keySet/values/entrySet; order = order of the views' iterators | med | ✅ VERIFIED | Map: "The order of a map is defined as the order in which the iterators on the map's collection views return their elements" |
| C042 | Junior Maps | `MapBasics` output | — | ✅ VERIFIED | run (Code B06) |
| C043 | Junior Queues | Two forms: add/remove/element throw; offer/poll/peek return false or null | med | ✅ VERIFIED | Queue "Summary of Queue methods" table |
| C044 | Junior Queues | Deque as stack pushes/pops at the head | med | ✅ VERIFIED | Deque: "When a deque is used as a stack, elements are pushed and popped from the beginning" |
| C045 | Junior Queues | Deque should be used in preference to Stack; ArrayDeque likely faster than Stack and LinkedList | high | ✅ VERIFIED | Deque: "should be used in preference to the legacy Stack class"; ArrayDeque: "likely to be faster than Stack when used as a stack, and faster than LinkedList when used as a queue" |
| C046 | Junior Queues | PriorityQueue hands out least first; iterator/toString not ordered; third line is JDK 17 internal order | med | ✅ VERIFIED | PriorityQueue description; run (Code B08) |
| C047 | Junior For-each | Enhanced for works on arrays and Iterable; for Iterable it is a loop over iterator() | high | ✅ VERIFIED | [JLS §14.14.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.14.2): "for (I #i = Expression.iterator(); #i.hasNext(); )" |
| C048 | Junior Factories | List.of/Set.of/Map.of since Java 9 | high | ✅ VERIFIED | List.of(E) "Since: 9"; Set.of, Map.of "Since: 9" |
| C049 | Junior Factories | Mutators throw UOE; nulls → NPE; Set.of/Map.of duplicates → IAE; List.of keeps argument order; Set.of/Map.of order unspecified | high | ✅ VERIFIED | List/Set/Map #unmodifiable bullets |
| C050 | Junior Factories | `Factories` output | — | ✅ VERIFIED | run (Code B10) |
| C051 | Junior Factories | Map.of up to ten pairs; Map.ofEntries with Map.entry | high | ✅ VERIFIED | Map: of(... k10, v10) "Returns an unmodifiable map containing ten mappings"; ofEntries; Map.entry |
| C052 | Junior Factories | Unmodifiable ≠ immutable; mutable elements | high | ✅ VERIFIED | Collection#unmodifiable: "An unmodifiable collection is not necessarily immutable" |
| C053 | Middle cost table | ArrayList: size/isEmpty/get/set/iterator constant; add amortized constant (n adds O(n)); others linear roughly | high | ✅ VERIFIED | ArrayList class description |
| C054 | Middle cost table | LinkedList: index ops traverse from the closer end | high | ✅ VERIFIED | LinkedList: "from the beginning or the end, whichever is closer to the specified index" |
| C055 | Middle cost table | HashMap/HashSet constant assuming dispersal; iteration ∝ capacity + size | high | ✅ VERIFIED | HashMap, HashSet descriptions |
| C056 | Middle cost table | LinkedHashMap/Set constant, slightly below HashMap; iteration ∝ size | high | ✅ VERIFIED | LinkedHashMap: "Performance is likely to be just slightly below that of HashMap … Iteration … proportional to the size of the map, regardless of its capacity"; LinkedHashSet same |
| C057 | Middle cost table | TreeMap/TreeSet guaranteed log(n) for containsKey/get/put/remove (add/remove/contains) | high | ✅ VERIFIED | TreeMap, TreeSet descriptions |
| C058 | Middle cost table | ArrayDeque mostly amortized constant; remove(Object), contains, iterator.remove, bulk linear | high | ✅ VERIFIED | ArrayDeque description (lists removeFirstOccurrence/removeLastOccurrence too) |
| C059 | Middle cost table | PriorityQueue O(log n) offer/poll/remove()/add; linear remove(Object)/contains; constant peek/element/size (implementation note) | high | ✅ VERIFIED | PriorityQueue implementation note |
| C060 | Middle | get(i) loop fine for ArrayList, slow for LinkedList; List doc: iterating preferable when implementation unknown | med | ✅ VERIFIED | List: "iterating over the elements in a list is typically preferable to indexing through it if the caller does not know the implementation" |
| C061 | Middle | contains on ArrayList linear; membership check in loop ∝ product of sizes; use a HashSet | med | ✅ VERIFIED | ArrayList "All of the other operations run in linear time"; HashSet contains constant |
| C062 | Middle | HashMap warns many keys with same hashCode slow down any hash table | high | ✅ VERIFIED | HashMap: "using many keys with the same hashCode() is a sure way to slow down performance of any hash table" |
| C063 | Middle flowchart | Each node/edge: key lookup → HashMap / LinkedHashMap (insertion or access) / TreeMap (sorted); unique → HashSet / LinkedHashSet / TreeSet; else ArrayList / ArrayDeque (ends) / PriorityQueue (least first) | med | ✅ VERIFIED | Tutorials Set and Map Implementations; Deque; PriorityQueue; LinkedHashMap access order; renders (check_mermaid) |
| C064 | Middle | EnumMap/EnumSet specialized, likely faster than hash-based counterparts | med | ✅ VERIFIED | EnumMap: "likely (though not guaranteed) to be faster than their HashMap counterparts"; EnumSet: "likely … much faster than their HashSet counterparts" |
| C065 | Middle | Tutorials quote "It's a fair bet …"; HashMap max speed, TreeMap sorted, LinkedHashMap near-HashMap with insertion order | med | ✅ VERIFIED | Tutorial Set and Map Implementations (exact quote) |
| C066 | Middle fail-fast | Iterators fail-fast on structural modification except through the iterator's own methods | high | ✅ VERIFIED | ArrayList#fail-fast; HashMap description |
| C067 | Middle fail-fast | Structural modification adds/deletes; setting an element is not | high | ✅ VERIFIED | ArrayList: "merely setting the value of an element is not a structural modification" |
| C068 | Middle fail-fast | One thread is enough | high | ✅ VERIFIED | CME: "this exception does not always indicate that an object has been concurrently modified by a different thread" |
| C069 | Middle | `Removal` output (CME with list state; silent skip; Iterator.remove and removeIf) | — | ✅ VERIFIED | run (Code B12) |
| C070 | Middle | For-each calls iterator(), hasNext(), next(); next() threw after removal | high | ✅ VERIFIED | JLS §14.14.2; [ArrayList.java](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ArrayList.java) `Itr.next()` calls `checkForComodification()` |
| C071 | Middle | JDK 17 hasNext() compares cursor and size; check is in next(); loop ended without visiting bad-2 | high | ✅ VERIFIED | ArrayList.java line 962 `return cursor != size;`; run |
| C072 | Middle | Fail-fast cannot be guaranteed; wrong to depend on it; use only to detect bugs | high | ✅ VERIFIED | ArrayList#fail-fast; CME |
| C073 | Middle | Iterator.remove removes last element returned; once per next() | high | ✅ VERIFIED | Iterator.remove: "can be called only once per call to next()" |
| C074 | Middle | removeIf since Java 8; default uses Iterator.remove | med | ✅ VERIFIED | Collection.removeIf "Since: 1.8"; "Each matching element is removed using Iterator.remove()" |
| C075 | Middle | entrySet supports removal via iterator and writes through | high | ✅ VERIFIED | Map.entrySet: "The set supports element removal, which removes the corresponding mapping from the map, via the Iterator.remove …" |
| C076 | Middle remove(int) | remove(int) by position; remove(Object) first equal | med | ✅ VERIFIED | List.remove(int), List.remove(Object) |
| C077 | Middle remove(int) | First phase of overload resolution forbids boxing; remove(int) chosen | high | ✅ VERIFIED | JLS §15.12.2: "The first phase performs overload resolution without permitting boxing or unboxing conversion"; run (Code B14) |
| C078 | Middle Map API | Java 8 defaults getOrDefault, putIfAbsent, computeIfAbsent, merge: semantics as tabled; computeIfAbsent multimap idiom | high | ✅ VERIFIED | Map method details, each "Since: 1.8"; computeIfAbsent: `map.computeIfAbsent(key, k -> new HashSet<V>()).add(v)` |
| C079 | Middle Map API | `MapApi` output | — | ✅ VERIFIED | run (Code B16) |
| C080 | Middle Map API | entrySet iteration: setValue writes through; other modification during iteration undefined | high | ✅ VERIFIED | Map.entrySet: "except through the iterator's own remove operation, or through the setValue operation … the results of the iteration are undefined" |
| C081 | Middle Map API | getOrDefault returns default only with no mapping; key→null returns null | high | ✅ VERIFIED | Map.getOrDefault "defaultValue if this map contains no mapping for the key" |
| C082 | Middle Map API | Function must not modify the map; HashMap throws CME best-effort | high | ✅ VERIFIED | Map.computeIfAbsent "should not modify this map"; HashMap.computeIfAbsent "on a best-effort basis, throw a ConcurrentModificationException" |
| C083 | Middle Map API | Defaults make no atomicity guarantees | high | ✅ VERIFIED | Map.putIfAbsent: "The default implementation makes no guarantees about synchronization or atomicity properties" |
| C084 | Middle sorting | List.sort by comparator; null → natural ordering; stable | high | ✅ VERIFIED | List.sort: "The sort is stable"; "If the specified comparator is null … natural ordering" |
| C085 | Middle sorting | comparing, thenComparing, reversed, nullsFirst/nullsLast semantics | med | ✅ VERIFIED | Comparator method details |
| C086 | Middle sorting | TreeSet/TreeMap take a comparator in constructors | low | ✅ VERIFIED | TreeSet/TreeMap: "or by a Comparator provided at set creation time" |
| C087 | Middle sorting | `Sorting` output | — | ✅ VERIFIED | run (Code B18) |
| C088 | Middle sorting | TreeSet compares only with its comparator; equal-comparing elements are one element; inconsistent with equals violates Set contract | high | ✅ VERIFIED | TreeSet: "performs all element comparisons using its compareTo (or compare) method"; Comparator: "will violate the general contract for set" |
| C089 | Middle restrictions | Ineligible element: unchecked exception, typically NPE or CCE; query may throw or return false | high | ✅ VERIFIED | Collection#optional-restrictions |
| C090 | Middle restrictions | `Restrictions` output | — | ✅ VERIFIED | run (Code B20) |
| C091 | Middle restrictions | ArrayDeque/PriorityQueue prohibit null; Queue: null is poll's special value | high | ✅ VERIFIED | Queue: "null is also used as a special return value by the poll method" |
| C092 | Middle restrictions | On JDK 17 List.of(...).contains(null) throws; allowed by "may throw" | med | ✅ VERIFIED | run; Collection#optional-restrictions |
| C093 | Middle restrictions | Arrays.asList fixed-size, backed by array; set writes through; size-changing ops UOE | high | ✅ VERIFIED | Arrays.asList: "fixed-size list backed by the specified array … Those methods leave the list unchanged and throw UnsupportedOperationException" |
| C094 | Middle summary table | ArrayList modifiable; asList set only, changes via array; unmodifiableList view shows changes; List.of/copyOf unchangeable, mutable elements | high | ✅ VERIFIED | Arrays.asList; Collection#unmodview; List#unmodifiable |
| C095 | Middle | View stores no elements, delegates; unmodifiable wrappers, subList, entrySet are views; keySet, values too | high | ✅ VERIFIED | Collection#view ("view collections themselves do not store elements"); Map "three collection views" |
| C096 | Middle Java 21 | Before 21: get(size-1), deque.getLast(), sortedSet.last(), LinkedHashSet last only by iterating | high | ✅ VERIFIED | JEP 431 Motivation table: "The only way to get the last element of a LinkedHashSet is to iterate the entire set" |
| C097 | Middle Java 21 | JEP 431 retrofits List, Deque, SortedSet, LinkedHashSet, SortedMap, LinkedHashMap | high | ✅ VERIFIED | JEP 431 "Retrofitting" list |
| C098 | Middle Java 21 | SequencedCollection methods and reversed() view; SequencedMap methods and sequenced views | high | ✅ VERIFIED | JEP 431 interface listings; [SequencedCollection](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/SequencedCollection.html), [SequencedMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/SequencedMap.html) "Since: 21" |
| C099 | Middle Java 21 snippet | getLast, reversed, LinkedHashMap.firstEntry exist in Java 21; not on Java 17 List/LinkedHashMap | high | ✅ VERIFIED | SequencedCollection/SequencedMap 21; List 17 page has no `getLast`/`reversed`; LinkedHashMap 17 has no `firstEntry` |
| C100 | Middle Java 21 | TreeSet.addFirst and TreeMap.putFirst throw UOE | high | ✅ VERIFIED | TreeSet: "The addFirst and addLast methods of this class throw UnsupportedOperationException"; TreeMap putFirst/putLast same |
| C101 | Senior memory | LinkedList allocates a node per element, ArrayList does not | med | ✅ VERIFIED | Tutorial List Implementations: ArrayList "does not have to allocate a node object for each element"; LinkedList "Doubly-linked list" |
| C102 | Senior memory | getCurrentThreadAllocatedBytes is an approximation of total memory allocated by the thread | high | ✅ VERIFIED | [ThreadMXBean](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html#getCurrentThreadAllocatedBytes()): "an approximation of the total amount of memory, in bytes, allocated in heap memory for the current thread" |
| C103 | Senior memory | `Footprint` output (three identical runs) | — | ✅ VERIFIED | run (Code B22) |
| C104 | Senior memory | Sized ArrayList 28 MB = ~24 bytes/Long + 4/reference; growing ~10 MB more; LinkedList 20 MB more; HashSet ~73 bytes/value | med | ✅ VERIFIED | arithmetic on the measured output; consistent with the arrays lesson's `Long[] filled` 28,001,000 bytes |
| C105 | Senior memory | ensureCapacity "may reduce the amount of incremental reallocation" | med | ✅ VERIFIED | ArrayList description |
| C106 | Senior memory | Tutorials: LinkedList positional access linear, constant factor much worse, measure both, ArrayList usually faster | med | ✅ VERIFIED | Tutorial List Implementations |
| C107 | Senior memory | HashSet backed by a HashMap instance | low | ✅ VERIFIED | HashSet: "backed by a hash table (actually a HashMap instance)" |
| C108 | Senior memory | jcmd GC.class_histogram provides heap usage statistics | med | ✅ VERIFIED | [jcmd](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html): "GC.class_histogram … Provides statistics about the Java heap usage" |
| C109 | Senior sizing | Capacity = buckets; load factor; rehash to about twice the buckets; 0.75 good tradeoff | high | ✅ VERIFIED | HashMap description |
| C110 | Senior sizing | Default initial capacity 16 | high | ✅ VERIFIED | HashMap(): "the default initial capacity (16) and the default load factor (0.75)" |
| C111 | Senior sizing | No rehash if initial capacity > max entries / load factor; for a million entries > 1,333,333 | high | ✅ VERIFIED | HashMap description; arithmetic |
| C112 | Senior sizing | `new HashMap<>(1_000_000)` does not meet the rule; on JDK 17 it rehashed once | high | ✅ VERIFIED | HashMap(int) "initial capacity"; reflection probe (Summary) |
| C113 | Senior sizing | newHashMap(int numMappings) since 19; HashMap(int) API note says to use it | high | ✅ VERIFIED | HashMap.newHashMap "Since: 19"; HashMap(int) API Note |
| C114 | Senior sizing | Iteration ∝ capacity + size; don't oversize; LinkedHashMap unaffected | high | ✅ VERIFIED | HashMap; LinkedHashMap ("iteration times for this class are unaffected by capacity") |
| C115 | Senior order | `HashOrder` output; the order changed after growing and shrinking | — | ✅ VERIFIED | run (Code B24) |
| C116 | Senior order | Set.of/Map.of order unspecified; JDK 17 salt; quote "iteration order will vary between JVM runs" | high | ✅ VERIFIED | Set/Map #unmodifiable; ImmutableCollections.java lines 54–86 |
| C117 | Senior order | `SetOfOrder`: two runs show different orders | — | ✅ VERIFIED | 8 runs, 5 distinct orders (see Advisories) |
| C118 | Senior order | Set and Map equality do not depend on order | high | ✅ VERIFIED | Set.equals ("same size, and every member … contained"); Map.equals (`m1.entrySet().equals(m2.entrySet())`) |
| C119 | Senior order | new LinkedHashMap<>(m) copies with m's order; Javadoc calls it useful for returning results in presented order | med | ✅ VERIFIED | LinkedHashMap: "It can be used to produce a copy of a map that has the same order as the original"; "Clients generally appreciate having things returned in the same order" |
| C120 | Senior copies | List.copyOf: unmodifiable, not reflecting later changes, NPE on nulls; generally no copy for an unmodifiable List | high | ✅ VERIFIED | List.copyOf description and implementation note |
| C121 | Senior copies | unmodifiableList copies nothing; view shows later changes | high | ✅ VERIFIED | Collection#unmodview |
| C122 | Senior enum maps | EnumMap array, declaration order, null keys rejected, constant time, likely faster; EnumSet bit vector, alternative to bit flags; weakly consistent iterators | high | ✅ VERIFIED | EnumMap, EnumSet descriptions |
| C123 | Senior enum maps | Tutorials quote "you should always use an EnumMap in preference to an array" | med | ✅ VERIFIED | Tutorial Map Implementations (exact quote) |
| C124 | Senior special maps | IdentityHashMap ==, not general-purpose, intentionally violates Map contract, object-graph transformations; WeakHashMap weak keys, entry removed when key not in ordinary use, values strong; Tutorials: registry-like | high | ✅ VERIFIED | IdentityHashMap, WeakHashMap descriptions; Tutorial Map Implementations |
| C125 | Senior threads | General-purpose implementations unsynchronized; external sync when ≥1 thread modifies structurally; Collection: undefined behaviour incl. existing iterator; CME best-effort | high | ✅ VERIFIED | Overview; ArrayList, HashMap; Collection ("this includes … using an existing iterator"); CME |
| C126 | Senior threads table | synchronizedList/Map: thread-safe views; iterate/stream inside synchronized(wrapper); each method locks separately (mutex = this) so call sequences are not atomic | high | ✅ VERIFIED | Collections.synchronizedList/Map ("It is imperative that the user manually synchronize … Iterator, Spliterator or Stream"); [Collections.java](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/Collections.java) `SynchronizedMap`: `mutex = this`, `synchronized (mutex) {return m.containsKey(key);}` |
| C127 | Senior threads table | ConcurrentHashMap normally preferable to synchronized HashMap; CopyOnWriteArrayList when reads greatly outnumber updates; weakly consistent iterators never throw CME; CHM rejects null; unsynchronized preferable when unshared | high | ✅ VERIFIED | java.util.concurrent "Concurrent Collections" and "Weakly"; ConcurrentHashMap: "does not allow null to be used as a key or value" |
| C128 | Senior fintech | Dedup/RateCache/RetryQueue outputs; LinkedHashMap access order "well-suited to building LRU caches"; removeEldestEntry invoked by put/putAll; get is structural in access order; ties broken arbitrarily; Arrays.sort(pq.toArray()); PriorityBlockingQueue; DelayQueue delay semantics | high | ✅ VERIFIED | runs (Code B26, B30, B34); LinkedHashMap, removeEldestEntry, LinkedHashMap(int,float,boolean); PriorityQueue; [DelayQueue](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/DelayQueue.html): "an element generally becomes eligible for removal when its delay has expired" |

Misconceptions, "In interviews", "Check yourself" and "Further reading" restate claims above (C001, C003, C006, C068, C071, C077, C101/C106, C111, C052/C121, C093, C088, C045, C126); each bullet was compared with its row.

## Code: README.md

| Block | Program | Runtime | Command | Result |
|-------|---------|---------|---------|--------|
| B01 | diagram (classDiagram) | Chrome via check_mermaid.py | render | ✅ renders |
| B02/B03 | ListBasics | JDK 17.0.11 | `javac` + `java` | ✅ output matches |
| B04/B05 | SetBasics | JDK 17.0.11 | same | ✅ |
| B06/B07 | MapBasics | JDK 17.0.11 | same | ✅ |
| B08/B09 | QueueBasics | JDK 17.0.11 | same | ✅ |
| B10/B11 | Factories | JDK 17.0.11 | same | ✅ |
| B11a | diagram (flowchart) | check_mermaid.py | render | ✅ renders |
| B12/B13 | Removal | JDK 17.0.11 | same | ✅ |
| B14/B15 | RemoveIndex | JDK 17.0.11 | same | ✅ |
| B16/B17 | MapApi | JDK 17.0.11 | same | ✅ |
| B18/B19 | Sorting | JDK 17.0.11 | same | ✅ |
| B20/B21 | Restrictions | JDK 17.0.11 | same | ✅ |
| B21a | Java 21 snippet | n/a | snippet | ✅ `getLast`, `reversed`, `firstEntry` checked in the Java SE 21 API; not executed (JDK 21 not installed) |
| B22/B23 | Footprint | JDK 17.0.11 | same, 3 runs | ✅ identical in all runs |
| B23a | HashMap sizing snippet | n/a | snippet | ✅ `HashMap(int)` and `HashMap.newHashMap(int)` (since 19) checked in the API |
| B24/B25 | HashOrder | JDK 17.0.11 | same | ✅ |
| B25a | SetOfOrder | JDK 17.0.11 | 8 separate JVM runs | ✅ the two lines shown are outputs of two of the runs; the order differs per run as stated |
| B25b | Batch snippet | n/a | snippet | ✅ `List.copyOf` behaviour checked in the API |
| B26/B27 | Dedup | JDK 17.0.11 | same | ✅ |
| B30/B31 | RateCache | JDK 17.0.11 | same | ✅ |
| B34/B35 | RetryQueue | JDK 17.0.11 | same | ✅ |

## Code: questions.md

| Question | Runtime | Result |
|----------|---------|--------|
| `deque-output` | JDK 17.0.11 (check_questions.mjs, source-file mode) | ✅ matches key |
| `foreach-remove-output` | same | ✅ matches key |
| `remove-int-output` | same | ✅ matches key |
| `map-api-output` | same | ✅ matches key |
| `factory-rules`, `safe-removal` options | JDK 17.0.11, probe program in scratch `qprobe/` | ✅ (a) NPE, (b) IAE, (c) ok, (d) null, (e) UOE; (a)(c)(d) correct result, (b) CME |

## Questions: questions.md

| Q | Blind solve | Key | Distractors | Explanations | Verdict | Note |
|---|-------------|-----|-------------|--------------|---------|------|
| collection-family | a,c,e | a,c,e ✅ | b ✅ d ✅ | ✅ | ✅ | |
| dedupe-in-order | c | c ✅ | a ✅ b ✅ d ✅ | ✅ | ✅ | |
| deque-output | B/A/C 1 | ✅ | n/a | ✅ Deque tables | ✅ | |
| factory-rules | a,b,e | a,b,e ✅ | c ✅ d ✅ | ✅ | ✅ | |
| explain-list-set-map | model answer covers i1–i5 | open | n/a | ✅ | ✅ | |
| foreach-remove-output | [P-1, P-2, P-4] | ✅ | n/a | ✅ ArrayList.java | ✅ | JDK 17 pinned |
| safe-removal | a,c,d | a,c,d ✅ | b ✅ | ✅ ArrayList(Collection) "Constructs a list containing the elements" | ✅ | |
| remove-int-output | [5, 1]/[1] | ✅ | n/a | ✅ JLS §15.12.2 | ✅ | |
| contains-in-loop | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | length cue fixed (row 12) |
| retry-store | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | stem fixed (row 11) |
| map-api-output | ✅ | ✅ | n/a | ✅ | ✅ | |
| treeset-comparator | a | a ✅ | b ✅ ([Record.equals](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#equals(java.lang.Object)) compares each component) c ✅ d ✅ | ✅ | ✅ | |
| flaky-order-test | a | a ✅ | b ✅ ([AbstractCollection.toString](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/AbstractCollection.html#toString()): iterator order) c ✅ d ✅ | ✅ | ✅ | stem fixed (row 10) |
| hashmap-capacity | 4001 (as numeric; flagged 4000) | d ✅ after rewrite | a ✅ b ✅ c ✅ | ✅ | ✅ | rewritten (row 9) |
| lru-shared-cache | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | rows 12, 13 |
| size-million-map | model answer covers i1–i5 | open | n/a | ✅ | ✅ | |
| shared-hashmap-race | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | row 12 |
| defensive-copy | a | a ✅ | b ✅ c ✅ ([JLS §8.10.3](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.3): "A component field is private, final, and non-static") d ✅ | ✅ | ✅ | row 14 |

Validator: `check_questions.mjs`: 18 questions, 48 points (junior 13, middle 16, senior 19), 0 errors, 0 warnings.

## Translations

### ru: README.ru.md

- Translated from: the current canonical `README.md` (uncommitted; `source_commit: null`, so the comparison is against the working-tree file, not a commit). Canonical changed since then: no.
- Structure (extract_units.py on both files, plus a script comparing sequences): 420 units each; 38 headings, 86 list items, 38 table rows each; the sequence of 274 footnote references is identical; the 90 footnote definitions are copied unchanged; the 25 relative links point to the same folders.
- Code: the 37 fenced blocks were copied programmatically from the canonical file; 36 are byte-identical. The Mermaid flowchart (block 12) has translated node and edge labels only (same nodes, edges and structure); it renders (check_mermaid.py: 2 of 2).
- Sentence-by-sentence back-translation of every paragraph, list item and table cell, checking quantifiers (usually / typically / likely / generally / not necessarily), modality, negation, numbers and versions. Quotes from sources are given in Russian with the English original in parentheses.
- Terms follow `docs/glossary/ru.md`; new entries added (see Advisories).

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| 1 | README.ru.md Junior, Maps (draft) | ✏️ DRIFT → fixed | "`get` returns `null` when there is no mapping" | «когда отображения для ключа нет» | "отображение" is also the word for the map itself; changed to «когда пары для этого ключа нет»; glossary row "mapping (entry of a map) → пара" added |
| 2 | README.ru.md Senior, order (draft) | ❌ MISTRANSLATION → fixed | "The `HashMap` printed neither insertion order nor sorted order" | «`HashMap` напечатал ни порядок вставки…» (negation lost) | fixed to «не напечатал ни … ни …» |
| 3 | README.ru.md link texts | 🔤 TERM (advisory) → fixed | [Records, enums and sealed types] | «Records, перечисления и sealed-типы» | aligned with the Russian title of that lesson, «Records, enums и sealed-типы» |

All other units: ✅ FAITHFUL.

### ru: questions.ru.md

- Translated from: the current canonical `questions.md` (uncommitted; `source_commit: null`). Canonical changed since then: no (the last canonical edits, rows 16–17 of "Fixed in this run", were made before translating).
- Same 18 ids in the same order; 100 option lines with the same letters and the same ✅/❌ marks; checklist ids i1–i5 in both open items; the 101 footnote references in the same order; the 11 non-YAML code blocks copied programmatically and identical; no `yaml` blocks (validator rule).
- Every stem, option and explanation back-translated; distractors kept exactly as wrong as in the canonical file (for example `hashmap-capacity` (b) keeps "a capacity of exactly 3,000", `shared-hashmap-race` (a) keeps "checks … are best-effort").
- `check_questions.mjs` on the canonical file (which checks translations next to it): 0 errors, 0 warnings.

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| — | — | — | — | — | None: all units ✅ FAITHFUL |

## Sources consulted

All accessed 2026-10-30 (downloaded with `curl` and read as text, or opened directly).

1. Java SE 21 API, `java.util`: Collection, List, Set, SortedSet, NavigableSet, Map, SortedMap, NavigableMap, Queue, Deque, Iterator, ListIterator, Collections, Arrays, Comparator, ArrayList, LinkedList, HashSet, LinkedHashSet, TreeSet, HashMap, LinkedHashMap, TreeMap, ArrayDeque, PriorityQueue, EnumMap, EnumSet, IdentityHashMap, WeakHashMap, ConcurrentModificationException, Stack, SequencedCollection, SequencedMap, SequencedSet, AbstractCollection (https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/), tier 1
2. Java SE 21 API, `java.lang`: Iterable, Comparable, Record; `jdk.management`: com.sun.management.ThreadMXBean, tier 1
3. Java SE 21 API, `java.util.concurrent`: package summary, ConcurrentHashMap, DelayQueue, tier 1
4. Java SE 17 API: List, Deque, Map, Set, LinkedHashMap, LinkedHashSet, HashMap, Collection, TreeMap (https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/), tier 1
5. [Collections Framework Overview (Java SE 21)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/doc-files/coll-overview.html), tier 1
6. [The Java Language Specification, Java SE 21](https://docs.oracle.com/javase/specs/jls/se21/html/): §4.5, §8.10.3, §14.14.2, §15.12.2, tier 1
7. [JEP 431: Sequenced Collections](https://openjdk.org/jeps/431), tier 1
8. [JDK 21 Tool Specifications: jcmd](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html), tier 1
9. OpenJDK jdk17u source: [ArrayList.java](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ArrayList.java), [ImmutableCollections.java](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ImmutableCollections.java), [Collections.java](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/Collections.java) (raw files from raw.githubusercontent.com), tier 1 for the JDK implementation
10. [The Java Tutorials, Collections trail](https://docs.oracle.com/javase/tutorial/collections/): Interfaces (Set) and Implementations (List, Set, Map, Deque) pages; written for JDK 8, used for attributed recommendations only, tier 1 (Oracle)
