---
id: java.basics.arrays
checked_at: 2026-10-26
checked_by: verify-content (claude-opus-5-5)
result: pass
files:
  - path: README.md
    revision: "uncommitted (repository has no commits yet)"
    status: draft -> verified
  - path: questions.md
    revision: "uncommitted (repository has no commits yet)"
    status: draft -> verified
  - path: README.ru.md
    revision: "uncommitted (repository has no commits yet)"
    status: draft -> verified
  - path: questions.ru.md
    revision: "uncommitted (repository has no commits yet)"
    status: draft -> verified
counts:
  claims: 132
  verified: 132
  blocking: 0
  advisories: 6
  code_blocks: 49
  questions: 17
---

# Verification ledger: Arrays

## Summary

- Result: **PASS** (Fix mode: the findings of the first pass and of the blind solve were fixed and the changed text re-verified in this run)
- Checked: 132 claim rows in README.md (some rows bundle atomic claims checked against one passage); 17 questions (key, every option, every explanation); 49 code blocks (33 in README.md including 1 Mermaid diagram and 3 snippets, 16 in questions.md); 2 translations (README.ru.md, questions.ru.md).
- Blocking findings: 0 (11 found and fixed, see below). Advisories: 6.
- Blind solve: a subagent received only the stems and options (keys, explanations and metadata stripped), answered every item with tier-1 sources and JDK 17.0.11 runs, and every answer matched the key. Its flags (histogram realism, humongous waste note) are resolved (fixes 10–11).
- Every runnable block was executed on Temurin 17.0.11+9 after the last edit, and its output matched exactly (`check_questions.mjs` ran the 3 `output` items too: 0 errors).
- Not checked / residual risk:
  - Only JDK 17 is installed, so nothing ran on JDK 21, 24, 25 or 27. The statements about later JDKs (compact object headers in JEPs 450/519/534; humongous objects moving only in a last-resort collection per the JDK 25 G1 guide) rest on those documents. The lesson says explicitly that its byte counts apply to the traditional header layout.
  - The allocation figures (ArrayCost) come from three identical runs on one machine; the text labels them as approximate and JVM-dependent. The GC log excerpt and the class histogram are labelled as from one run and marked `<!-- snippet -->`.
  - The HotSpot array layout rests on the jdk17u `arrayOop.hpp` source comment plus measurement; the JVMS itself does not mandate any layout (stated in the lesson).

## Blocking findings

None.

## Fixed in this run

| # | Location (before fix) | First-pass verdict | Claim (as written) | What is actually true | Evidence | Fix applied |
|---|----------|---------|--------------------|-----------------------|----------|---------------|
| 1 | README.md §memory cost | ✏️ IMPRECISE | "The values above 127 are not cached by `Long.valueOf`, so each is a new object", cited to another lesson | `Long.valueOf` "will always cache values in the range -128 to 127 … and may cache other values"; a lesson is not a source | [Long.valueOf](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Long.html#valueOf(long)) | Rephrased to boxing in assignment (JLS §5.1.7) plus the measured 24 bytes per value; lesson footnote removed |
| 2 | README.md §huge sizes | ✏️ IMPRECISE | "The OpenJDK sources therefore grow internal arrays only up to `Integer.MAX_VALUE - 8`" | It is a *soft* maximum for growth computations; `hugeLength` can exceed it when the minimum growth requires | [ArraysSupport.java](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/jdk/internal/util/ArraysSupport.java) | "the array growth computations … use a soft maximum of `Integer.MAX_VALUE - 8`" |
| 3 | README.md §huge sizes | 💬 OPINION | "in a service it usually means the size should have been rejected earlier"; "should be rejected by validation, not by the JVM" | Recommendation without attribution | [Secure Coding Guideline 1-1](https://www.oracle.com/java/technologies/javase/seccodeguide.html#1-1) | Attributed to Guideline 1-1 and reworded as its consequence |
| 4 | README.md §G1 | 🕓 UNSCOPED / ✏️ IMPRECISE | "G1, the default collector here"; "with a heap of a few gigabytes any array of a megabyte or more is humongous" | G1 is the default in JDK 17 (guide); region size depends on heap (2 MB for the 4 GB heap measured) | [G1 guide 17](https://docs.oracle.com/en/java/javase/17/gctuning/garbage-first-g1-garbage-collector1.html); `-XX:+PrintFlagsFinal` | "the default collector in JDK 17"; concrete 4 GB → 2 MB → 1 MB statement |
| 5 | README.md §G1 fixes | ✏️ IMPRECISE | "The fixes, in the guide's order: …" | The guide lists the options but not as an ordered list | [G1 tuning 17](https://docs.oracle.com/en/java/javase/17/gctuning/garbage-first-garbage-collector-tuning.html#GUID-2428DA90-B93D-48E6-B336-A849ADF1C552) | "The tuning guide names the options: …"; chunking given as an example |
| 6 | README.md §threads | ❓ UNVERIFIED | "a plain `balances[i]++` from several threads remains an unsynchronized read-modify-write" | No passage opened states this for arrays | — | Removed; the claim now rests on JLS §8.3.1.4, ch. 10 and the Java 8 atomic package text |
| 7 | README.md §threads | ✏️ IMPRECISE | VarHandle "with the stronger access modes" (no access-mode source) | `arrayElementVarHandle` (since 9) plus the VarHandle access modes (`getVolatile`, `compareAndSet`) | [MethodHandles](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/MethodHandles.html#arrayElementVarHandle(java.lang.Class)), [VarHandle](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/VarHandle.html) | Named the modes; VarHandle footnote added |
| 8 | README.md §memory cost | 🕓 UNSCOPED | Compact headers "so those JDKs print smaller numbers" | Not executed on those JDKs; long[] alignment may keep the base offset | [JEP 450](https://openjdk.org/jeps/450) | "the header numbers above apply to the traditional layout: measure again" |
| 9 | README.md §histogram, §defensive copies | ✏️ IMPRECISE / 💬 OPINION | "The histogram is a full heap traversal"; "copies … matter only in hot paths"; "Override … or store an immutable type instead" (records) | jcmd doc only rates impact "High"; the others were unattributed advice | [jcmd 17](https://docs.oracle.com/en/java/javase/17/docs/specs/man/jcmd.html#commands-for-jcmd), [Guideline 6-10](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6-10) | Reworded to the documented facts |
| 10 | questions.md `histogram-boxed-ids` | ✏️ IMPRECISE (blind-solve flag) | Histogram row "12 … 200000400 [Ljava.lang.Object;" | A default-grown `ArrayList` of 40M `Long` gives ~187 MB of `Object[]` (826 instances) on JDK 17 | Executed `jcmd GC.class_histogram` on a 40M-element `ArrayList<Long>` | Row replaced by the measured one; "1.15 GB", "187 MB" |
| 11 | questions.md `humongous-export` (a), `default-values`, `print-contents` (c), `byte-array-key` (b) | ✏️ IMPRECISE | (a) lacked the region-waste fact flagged by the blind solve; "Local arrays get defaults"; "`int[]` … subtype of `Object` only"; "identity-based `Object.hashCode`" | `int[]` supertypes are Object, Cloneable, Serializable (§4.10.3); Object.hashCode was not opened for "identity-based" | JLS §4.10.3; §10.7; G1 guide 17 | Waste sentence added; wording fixed; (b) now argues via `equals` |

## Advisories

- `README.md` §Why it matters: "A junior uses them daily …" sentences are framing, not checked as facts.
- `README.md` §G1: the footnote `g1-fragmentation` points at the "Humongous Object Fragmentation" anchor; the `Humongous regions: X->Y` advice sits in the preceding "Observing Full Garbage Collections" section of the same page (the footnote title names both).
- `README.md` §threads quotes the Java 8 atomic package text ("not supported for ordinary arrays"), which was removed in Java 9 when VarHandles arrived; the lesson says so by citing `arrayElementVarHandle` "since Java 9". Still accurate for plain `a[i]` access.
- `questions.md` `humongous-export`: the keyed option (a) is the longest option (length cue).
- `questions.md` `explain-balance-memory`: 1.4 GB figures are computed from the measured 24-byte `Long`, 24-byte `long[1]` row and 4-byte references; they hold for JDK 17 defaults only (the stem says so).
- `README.md` uses JDK 17 docs for VM/GC specifics and Java SE 21 docs for the API (unchanged between 17 and 21 for every method cited: the `Arrays` class text was diffed against the JDK 17 page).

## Claims: README.md

Source keys (S1–S31) are listed under "Sources consulted". All accessed 2026-10-26. "Exec" means executed on Temurin 17.0.11+9.

| ID | Line | Claim | Risk | Verdict | Evidence |
|----|------|-------|------|---------|----------|
| C001 | 163 | `main` receives a `String[]`; `ArrayList` and `String` keep their data in an array | low | ✅ VERIFIED | S18 Description "must accept a String array"; S13 ArrayList "Resizable-array implementation"; S20 Compact Strings "byte array" |
| C002 | 167 | Array: fixed number of components of one type, indexed 0..length−1; length never changes; defaults | med | ✅ VERIFIED | S4 ch.10 intro "indices from 0 to n - 1"; §10.2 "its length never changes"; S1 §4.12.5 |
| C003 | 168 | Every access checked at run time; bad index → AIOOBE; negative size → NegativeArraySizeException | high | ✅ VERIFIED | S4 §10.4 "All array accesses are checked at run time"; S6 §15.10.2 |
| C004 | 169 | `=` copies the reference; clone/copyOf/arraycopy copy components and are shallow; 2D rows shared | high | ✅ VERIFIED | S4 §10.2, §10.7 "Subarrays are shared"; S9 copyOf; S10; exec Grid |
| C005 | 170 | Arrays inherit equals/hashCode/toString from Object → identity; use Arrays.* | high | ✅ VERIFIED | S4 §10.7 "only method of Object that is not inherited is its clone"; S11 equals implementation requirements |
| C006 | 171 | Covariant; wrong store caught only at run time; generics checked at compile time | high | ✅ VERIFIED | S1 §4.10.3; S4 §10.5; exec E4 javac error |
| C007 | 172 | JDK 17 HotSpot default: 16-byte header; boolean 1 byte/element; each 2D row an object; large arrays humongous | high | ✅ VERIFIED | Exec ArrayCost; S27 layout; S7 §2.3.4 "8 bits per boolean element"; S6 §15.10.2; S21 |
| C008 | 178 | Array object contains variables (components) of the component type; length n; may be empty; dynamically created; assignable to Object | low | ✅ VERIFIED | S4 ch.10 intro |
| C009 | 182 | Array variable holds a reference; declaration creates no array | low | ✅ VERIFIED | S4 §10.2 "does not create an array object" |
| C010 | 183 | Length fixed; new array + copy needed to grow; `length` is a final field | low | ✅ VERIFIED | S4 §10.2 "a reference to a different array must be assigned"; §10.3 "final instance variable length" |
| C011 | 184 | Default values 0 / false / '\u0000' / null for components | med | ✅ VERIFIED | S1 §4.12.5 |
| C012 | 186–225 | `Basics` program and output | high | ✅ VERIFIED | Exec B01: exact match |
| C013 | 227 | `new long[3]` is an array creation expression; `{…}` an initializer: length = number of values, filled left to right | low | ✅ VERIFIED | S6 §15.10.1; S4 §10.6 "executed from left to right" |
| C014 | 227 | `Arrays.toString` format `[a, b]` | low | ✅ VERIFIED | S9 toString(int[]) |
| C015 | 227 | Printing an array prints `[I@hex`: Object.toString = class name + '@' + hex hash; class name of int[] is `[I` | med | ✅ VERIFIED | S11 toString implementation requirements; S12 Class.getName table; S4 §10.8 example output "class [I" |
| C016 | 227 | Hash part differs between runs | low | ✅ VERIFIED | S11 hashCode "need not remain consistent from one execution … to another"; blind-solve run printed a different hash |
| C017 | 230 | `int limits[]` allowed; mixing allowed (`int[] a, b[]` → `b` is `int[][]`); JLS does not recommend mixed notation | med | ✅ VERIFIED | S4 §10.2 "We do not recommend 'mixed notation'"; Example 10.2-2 |
| C018 | 232 | A bare initializer only in a declaration; elsewhere `new int[] {…}` | med | ✅ VERIFIED | S4 §10.6 "field declaration … or local variable declaration … or as part of an array creation expression" |
| C019 | 235–242 | Snippet: `limits = {1,2,3}` and `new int[3] {1,2,3}` are compile errors; JDK 17 messages | high | ✅ VERIFIED | Exec E1 ("illegal start of expression"), E3 ("array creation with both dimension expression and initialization is illegal"); S6 §15.10.1 grammar |
| C020 | 246 | 0-origin; index <0 or ≥length → AIOOBE | med | ✅ VERIFIED | S4 §10.4 |
| C021 | 246 | Index must be int; byte/short/char promoted; long index compile error | med | ✅ VERIFIED | S4 §10.4 "long index value results in a compile-time error"; exec E2 |
| C022 | 246 | Negative length → NegativeArraySizeException; null array → NPE | med | ✅ VERIFIED | S6 §15.10.2, §15.10.4 |
| C023 | 248–290 | `Bounds` program and JDK 17 output (incl. helpful NPE message for a static field) | high | ✅ VERIFIED | Exec B04: exact match |
| C024 | 290 | Last valid index is length−1; empty array is a normal object | low | ✅ VERIFIED | S4 ch.10 intro "may be zero, in which case the array is said to be empty" |
| C025 | 294 | Enhanced for copies each component into a new local variable per iteration; assigning it doesn't change the array | med | ✅ VERIFIED | S5 §14.14.2 translation `T Identifier = #a[#i];` inside the loop body; exec Loops |
| C026 | 296–332 | `Loops` program and output | high | ✅ VERIFIED | Exec B06: exact match |
| C027 | 334 | Variable arity parameter has an array type; extra args stored in a new array; an existing array can be passed | med | ✅ VERIFIED | S3 §8.4.1-400-B, §8.4.1-510; exec `sum(fees)` |
| C028 | 335 | java launcher passes the arguments after the class name to `main(String[])` | low | ✅ VERIFIED | S18 Synopsis "args … are passed as arguments to the main class" |
| C029 | 338 | Assignment copies the reference | low | ✅ VERIFIED | S4 §10.2 |
| C030 | 340–345 | Copy table: clone (same type/length/values), copyOf (truncate/pad defaults), copyOfRange (from incl., to excl.), arraycopy (existing array, overlap OK) | high | ✅ VERIFIED | S4 §10.7; S11 clone; S9 copyOf, copyOfRange; S10 arraycopy "as if … first copied to a temporary array" |
| C031 | 347–380 | `Copying` program and output | high | ✅ VERIFIED | Exec B08: exact match |
| C032 | 382 | Overlapping shift gives `[1, 1, 2, 3, 4]` because of the temporary-array semantics; clone is a different array under `==` | med | ✅ VERIFIED | S10; exec |
| C033 | 386 | `java.util.Arrays`: static methods for sorting, searching, comparing, filling, strings, lists; NPE on null array except where noted | low | ✅ VERIFIED | S9 class description |
| C034 | 388–430 | `Utilities` program and output | high | ✅ VERIFIED | Exec B10: exact match |
| C035 | 432 | sort(int[]) in place ascending; sort(Object[]) natural ordering; String compares Unicode values ("USD" < "eur"); Comparator overload | med | ✅ VERIFIED | S9 sort(int[]), sort(Object[]), sort(T[],Comparator); S12 String.compareTo |
| C036 | 433 | binarySearch needs a sorted array, else undefined; returns index or −(insertion point)−1, always negative when absent; duplicates: no guarantee; 300 → −4 | high | ✅ VERIFIED | S9 binarySearch(int[],int); exec |
| C037 | 434 | Arrays.equals: same length and equal elements in order, or both null; `amounts.equals(copy)` is Object.equals | med | ✅ VERIFIED | S9 equals(int[],int[]); S11 equals |
| C038 | 435 | Arrays.fill assigns a value to every element | low | ✅ VERIFIED | S9 fill(int[],int) |
| C039 | 443 | `int[][]` is an array of references to `int[]` rows | low | ✅ VERIFIED | S4 ch.10 intro "component type of an array may itself be an array type" |
| C040 | 443 | `new int[2][3]` behaves like outer array + rows in a loop; rows may differ in length; `new int[3][]` leaves components null | med | ✅ VERIFIED | S6 §15.10.2 Example 15.10.2-2 and "need not have arrays of the same length"; exec Grid |
| C041 | 445–454 | Diagram: clone is a new outer array whose components refer to the same rows | med | ✅ VERIFIED | S4 §10.7 Example 10.7-2; renders (check_mermaid) |
| C042 | 457–503 | `Grid` program and output | high | ✅ VERIFIED | Exec B13: exact match |
| C043 | 505 | deepToString prints nested contents; toString(Object[]) prints rows via Object.toString | low | ✅ VERIFIED | S9 deepToString; toString(Object[]) "describes their identities rather than their contents" |
| C044 | 506 | Clone of multidimensional array creates a single new array; copyOf and arraycopy copy references the same way; deep copy copies each row | high | ✅ VERIFIED | S4 §10.7; S9 copyOf(T[]) "identical values"; S10 |
| C045 | 507 | fill(Object[], v) stores the same reference in every component → one shared row | med | ✅ VERIFIED | S9 fill(Object[],Object) "Assigns the specified Object reference"; exec |
| C046 | 511 | Array type members: length, public clone, all Object members; equals/hashCode/toString not overridden; Object.equals = same object | high | ✅ VERIFIED | S4 §10.7; S11 |
| C047 | 513–555 | `Equality` program and output | high | ✅ VERIFIED | Exec B15: exact match |
| C048 | 557 | Arrays.equals(Object[]) uses Objects.equals → rows by identity; deepEquals compares by content at any depth | high | ✅ VERIFIED | S9 equals(Object[],Object[]), deepEquals |
| C049 | 558 | Arrays poor hash keys; List equals compares elements; Arrays.hashCode content-based, consistent with Arrays.equals | med | ✅ VERIFIED | S13 List.equals; S9 hashCode(int[]); exec |
| C050 | 559 | Record equals uses Objects.equals for reference components; Objects.equals calls a.equals(b); so array component compared by identity | high | ✅ VERIFIED | S12 Record.equals implementation requirements; S13 Objects.equals; exec `s1.equals(s2)` false |
| C051 | 562–565 | Table: primitives Dual-Pivot Quicksort O(n log n) on all data sets; objects stable adaptive iterative mergesort from TimSort | high | ✅ VERIFIED | S9 sort(int[]) and sort(Object[]) implementation notes |
| C052 | 567 | Algorithm descriptions are implementation notes; sort(Object[]) must be stable | high | ✅ VERIFIED | S9 class description "(… does not have to be a MergeSort, but it does have to be stable.)" |
| C053 | 569–605 | `Sorting` program and JDK 17 output | high | ✅ VERIFIED | Exec B17: exact match |
| C054 | 607 | sort(double[]) uses Double.compareTo total order: −0.0 < 0.0, NaN greatest | high | ✅ VERIFIED | S9 sort(double[]) |
| C055 | 608 | Object sort stable: p2 before p4, p1 before p3 | med | ✅ VERIFIED | S9 sort(T[],Comparator) "guaranteed to be stable"; exec |
| C056 | 609 | `x - y` overflows for MIN_VALUE − 1; claims MIN > 1, breaks transitivity; silent wrong order; Integer.compare compares numerically; IAE optional | high | ✅ VERIFIED | S1 §4.2.2; S13 Comparator.compare transitivity; S12 Integer.compare; S9 sort(T[],Comparator) "IllegalArgumentException - (optional)"; exec |
| C057 | 612 | S <: T ⇒ S[] <: T[]; every array type <: Object, Cloneable, Serializable | high | ✅ VERIFIED | S1 §4.10.3 |
| C058 | 612 | Every store into a reference array checked at run time; incompatible → ArrayStoreException | high | ✅ VERIFIED | S4 §10.5; S8 aastore run-time exceptions |
| C059 | 614–637 | `Covariance` program and output | high | ✅ VERIFIED | Exec B19: exact match |
| C060 | 639 | Generics not covariant; JDK 17 javac message; `new T[10]` / `new List<String>[3]` compile errors because the store check needs a reifiable type | high | ✅ VERIFIED | Exec E4, E5 ("generic array creation"); S4 §10.5 note; S6 §15.10.1-200 |
| C061 | 643 | asList: fixed-size, backed by the array, write-through both ways; size-changing methods throw UOE | high | ✅ VERIFIED | S9 asList |
| C062 | 643 | List.of: unmodifiable; elements cannot be added, removed or replaced | med | ✅ VERIFIED | S13 List "Unmodifiable Lists" |
| C063 | 645–686 | `AsList` program and output | high | ✅ VERIFIED | Exec B21: exact match |
| C064 | 688 | asList generic; type arguments cannot be primitive; int[] → List<int[]> of one element | high | ✅ VERIFIED | S1 §4.5.1 "Type arguments may be either reference types or wildcards"; exec |
| C065 | 689 | List.of(array) uses the array's elements; unmodifiable so later array change not visible | med | ✅ VERIFIED | S13 List.of(E...) API note; Unmodifiable Lists; exec |
| C066 | 690 | toArray(new String[0]) returns an array with the runtime type of the argument | low | ✅ VERIFIED | S13 Collection.toArray(T[]) |
| C067 | 694 | ArrayList: resizable-array implementation, internal array grows automatically | low | ✅ VERIFIED | S13 ArrayList class description |
| C068 | 696–702 | Table: fixed vs grows (amortized constant add); primitives vs references only (boxing); run-time vs compile-time store check; identity vs element equals | med | ✅ VERIFIED | S4 §10.2, §10.1, §10.5, §10.7; S13 ArrayList "constant amortized time cost"; S1 §4.5.1; S13 List.equals |
| C069 | 706 | Array holds the values themselves without boxing | low | ✅ VERIFIED | S4 ch.10 (components are variables); S1 §4.12.1 |
| C070 | 707 | List: content equals, can be unmodifiable, element type checked by compiler | low | ✅ VERIFIED | S13 List.equals, Unmodifiable Lists |
| C071 | 713 | JVM spec does not mandate object internal structure | med | ✅ VERIFIED | S7 §2.7 |
| C072 | 713 | HotSpot array layout: mark word, class pointer (32 bits if compressed), 32-bit length, then components | high | ✅ VERIFIED | S27 comment "markWord / Klass* // 32 bits if compressed / length" |
| C073 | 713 | Oracle JVM: boolean arrays are byte arrays, 8 bits per element | high | ✅ VERIFIED | S7 §2.3.4 |
| C074 | 713 | Compressed oops: 32-bit offsets; default for heaps below 32 GB | high | ✅ VERIFIED | S20 "32-bit object offsets … enabled by default … for values of -Xmx less than 32 gigabytes"; S18 `-XX:-UseCompressedOops` "By default this range is 32 GB" |
| C075 | 715 | Measurement uses the current thread's allocation counter; approximate | med | ✅ VERIFIED | S17 "Returns an approximation" |
| C076 | 717–758 | `ArrayCost` program and output, three identical runs | high | ✅ VERIFIED | Exec B23 ×3: identical, exact match |
| C077 | 762 | Header 16 bytes here (8,000,016 = 16 + 8·10⁶); 16 of 24 bytes in a 2-element int[] row | high | ✅ VERIFIED | Exec arithmetic (int[1M][2]: (28,000,016 − 4,000,016)/10⁶ = 24) |
| C078 | 763 | Long[] 4 bytes/ref; filling boxes each value (assignment boxing) ≈ 24 bytes/value; ≈28 MB vs 8 MB | high | ✅ VERIFIED | S2 §5.1.7; exec (28,001,000); histogram exec: 1,000,000 Long = 24,000,000 bytes |
| C079 | 764 | int[1M][2] creates a million rows, 24 bytes/row + 4/ref = 28 MB; int[2][1M] 8 MB; flat array avoids per-row headers | high | ✅ VERIFIED | S6 §15.10.2; exec |
| C080 | 765 | boolean[] one byte per element | med | ✅ VERIFIED | S7 §2.3.4; exec 1,000,016 |
| C081 | 767 | `-XX:-UseCompressedOops` → Long[] refs 8,000,016 bytes; JDK 17 turns oops off with -Xmx40g | high | ✅ VERIFIED | Exec (8,000,016); exec `java -Xmx40g -XX:+PrintFlagsFinal -version` → `UseCompressedOops = false`; S18 |
| C082 | 767 | Compact object headers: JEP 450 experimental JDK 24; JEP 519 product JDK 25; JEP 534 default JDK 27; 64-bit header; array length encoding unchanged | high | ✅ VERIFIED | S29 Release 24, non-goal "Change the encoding of … array metadata (i.e., array length)"; S30 Release 25; S31 Release 27 "make compact object headers the default mode" |
| C083 | 771 | `jcmd <pid> GC.class_histogram` prints instances and bytes per class | med | ✅ VERIFIED | S24 Heap Histograms; S19 GC.class_histogram |
| C084 | 771 | `[B`, `[J`, `[C`, `[Ljava.lang.Object;` names | med | ✅ VERIFIED | S12 Class.getName encoding table |
| C085 | 774–781 | Histogram excerpt for `long[2_000_000]` + `ArrayList<Long>` of 1M | med | ✅ VERIFIED | Exec `jcmd GC.class_histogram` on BalanceCache (rows copied) |
| C086 | 783 | long[2M] ≈16 MB; 1M Long = 24 MB plus Object[] | med | ✅ VERIFIED | From the executed histogram |
| C087 | 785 | Histogram doesn't show holders; heap dump via `jcmd GC.heap_dump filename=`; heap dumps "most important data" for leaks | med | ✅ VERIFIED | S24 Heap Dumps "Heap dumps are the most important data to troubleshoot memory leaks"; command shown there |
| C088 | 789 | jcmd rates impact High depending on heap size and content; sequence of histograms shows trend | low | ✅ VERIFIED | S19 "Impact: High --- depends on Java heap size and content"; S24 "(for example, every two minutes) … see a trend" |
| C089 | 793 | Array length is an int → at most Integer.MAX_VALUE components | high | ✅ VERIFIED | S6 §15.10.1 "The promoted type must be int" |
| C090 | 793 | HotSpot: request near MAX_VALUE → "Requested array size exceeds VM limit" regardless of heap; class library soft max MAX_VALUE − 8 for growth | high | ✅ VERIFIED | S24 "irrespective of how much heap size is available"; S28 SOFT_MAX_ARRAY_LENGTH comment (fix 2) |
| C091 | 793 | int arithmetic overflows silently | med | ✅ VERIFIED | S1 §4.2.2 "do not indicate overflow" |
| C092 | 795–830 | `HugeArray` program and output with -Xmx256m | high | ✅ VERIFIED | Exec B26: exact match |
| C093 | 832 | JDK 17: MAX and MAX−1 hit the VM limit for long[], int[], byte[], boolean[]; MAX−2 heap space; limit implementation-dependent (header size) | high | ✅ VERIFIED | Exec H_boolean/H_byte/H_int/HL (long); S28 "might depend on … object header size" |
| C094 | 834 | Guideline 1-1: check untrusted sizes/lengths/dimensions before allocating; check array lengths against a maximum | med | ✅ VERIFIED | S26 Guideline 1-1 (fix 3) |
| C095 | 834 | Math.multiplyExact throws when the int product overflows | med | ✅ VERIFIED | S12 Math.multiplyExact; exec |
| C096 | 838 | G1 default collector in JDK 17 | med | ✅ VERIFIED | S21 "G1 is the default collector." (fix 4) |
| C097 | 838 | Humongous = ≥ half a region; allocated in old gen as contiguous regions; leftover of last region unusable until reclaimed | high | ✅ VERIFIED | S21 Humongous Objects |
| C098 | 838 | JDK 17 region size: ~2048 regions, power of 2, 1–32 MB; 4 GB heap → 2 MB (measured) → ≥1 MB arrays humongous | high | ✅ VERIFIED | S21 Ergonomic Defaults; S18 `-XX:G1HeapRegionSize`; exec PrintFlagsFinal `G1HeapRegionSize = 2097152` with MaxHeapSize 4120903680 |
| C099 | 842 | IHOP checked at every humongous allocation; may start a concurrent cycle immediately; premature pauses | high | ✅ VERIFIED | S21 "may force an initial mark young collection immediately"; "may cause garbage collection pauses to occur prematurely" |
| C100 | 843 | Need contiguous regions; Full GC before heap full; VM exit possible despite free memory | high | ✅ VERIFIED | S22 Humongous Object Fragmentation |
| C101 | 844 | JDK 17: humongous never move, not even Full GC; JDK 25: only in last-resort collection after a first Full GC failed | high | ✅ VERIFIED | S21 "never move, not even during a Full GC"; S23 "only move in a last-resort collection effort …" |
| C102 | 846 | Eager reclaim of humongous primitive arrays at any GC pause if not referenced by many objects | high | ✅ VERIFIED | S21 "special provision for humongous objects for arrays of primitive types" |
| C103 | 846 | G1 picks 1 MB regions for a 256 MB heap; 800 KB arrays humongous | med | ✅ VERIFIED | Exec `-Xlog:gc+init` "Heap Region Size: 1M" |
| C104 | 848–857 | `Humongous` program (prints 100000) | med | ✅ VERIFIED | Exec |
| C105 | 861–867 | GC log excerpt: `Humongous regions: 110->1`, `Pause Young (Concurrent Start) (G1 Humongous Allocation)` | med | ✅ VERIFIED | Exec (snippet; values from one run, labelled) |
| C106 | 869 | Look for the cause and the `Humongous regions: X->Y` line; guide: compare Y with old regions | med | ✅ VERIFIED | S22 "If this number is high compared to the number of old regions" |
| C107 | 869 | With `-XX:G1HeapRegionSize=2m`: no humongous allocations, only `G1 Evacuation Pause` | med | ✅ VERIFIED | Exec: 0 humongous-allocation pauses, all "Pause Young (Normal) (G1 Evacuation Pause)" |
| C108 | 869 | Guide's options: fewer humongous objects, larger regions, larger heap | med | ✅ VERIFIED | S22 (fix 5) |
| C109 | 873 | Array components are separate variables; volatile is a field modifier; `volatile long[]` makes the reference field volatile only | high | ✅ VERIFIED | S4 ch.10 intro; S3 §8.3.1.4 "A field may be declared volatile" |
| C110 | 873 | Java 8 doc: Atomic*Array give volatile access semantics, "not supported for ordinary arrays" | high | ✅ VERIFIED | S15 (quoted) |
| C111 | 873 | Since Java 9 arrayElementVarHandle gives volatile/atomic modes (getVolatile, compareAndSet) | med | ✅ VERIFIED | S16 "Since: 9"; VarHandle access modes (fix 7) |
| C112 | 875–904 | `Counters` program and output (two runs) | high | ✅ VERIFIED | Exec B30: exact match; AtomicLongArray(int) "all elements initially zero"; toString "current values of array" |
| C113 | 904 | incrementAndGet atomically increments one element | med | ✅ VERIFIED | S14 AtomicLongArray.incrementAndGet "Atomically increments" |
| C114 | 908 | Array always mutable; final fixes only the reference | high | ✅ VERIFIED | S6 §15.10.3 "never considered final, even if the array reference expression denoted a final variable" |
| C115 | 908 | Guideline 6-10: arrays easily overlooked; only immutable/unmodifiable values in public static fields | high | ✅ VERIFIED | S26 Guideline 6-10 |
| C116 | 908 | Guideline 6-12: expose a copy via clone()/Arrays.copyOf, not Arrays.asList (two-way modification) | high | ✅ VERIFIED | S26 Guideline 6-12 text "Arrays exposed via public variables or get methods …" |
| C117 | 908 | Guideline 6-3: copy mutable input unless specified to operate on it; TOCTOU | med | ✅ VERIFIED | S26 Guideline 6-3 |
| C118 | 910–950 | `Defensive` program and output | high | ✅ VERIFIED | Exec B32: exact match |
| C119 | 952 | Each copy is an allocation; guidelines show List.of as the alternative | low | ✅ VERIFIED | S26 Guideline 6-10 example `List.of("Fred", "Jim", "Sheila")` (fix 9) |
| C120 | 954 | JCA: collect passwords in char[] not String (String cannot be overwritten); PBEKeySpec takes char[] for that reason | high | ✅ VERIFIED | S25 Using Password-Based Encryption |
| C121 | 954 | Guidelines 2-2/2-3: char arrays cleared after use; reduced effectiveness (objects moved, libraries copy); narrows core-dump/debugging window | high | ✅ VERIFIED | S26 Guideline 2-2 "Clearing data structures has reduced effectiveness …"; 2-3 "narrow the window … core dumps, debugging"; "Libraries may make copies" |
| C122 | 958 | Mistake: `copy = original` copies reference | low | ✅ VERIFIED | S4 §10.2 |
| C123 | 959 | Mistake: clone is shallow; same for objects referenced by Object[] | med | ✅ VERIFIED | S4 §10.7; S11 clone "shallow copy" |
| C124 | 960–961 | Mistakes: a.equals(b) identity; Arrays.equals on 2D compares rows by identity | med | ✅ VERIFIED | S4 §10.7; S11; S9 |
| C125 | 962–963 | Mistakes: asList fixed-size/write-through; asList(int[]) is List<int[]> | med | ✅ VERIFIED | S9 asList; S1 §4.5.1 |
| C126 | 964 | Mistake: enhanced for variable is a copy | low | ✅ VERIFIED | S5 §14.14.2 |
| C127 | 965 | Mistake: binarySearch needs sorted array | low | ✅ VERIFIED | S9 |
| C128 | 966 | Mistake: String[] in Object[] variable rejects other types | med | ✅ VERIFIED | S4 §10.5 |
| C129 | 967 | Mistake: boolean[] 8 bits/element in Oracle's JVM | med | ✅ VERIFIED | S7 §2.3.4 |
| C130 | 968 | Mistake: final int[] not a constant | med | ✅ VERIFIED | S6 §15.10.3; S26 6-10 |
| C131 | 969 | Mistake: volatile int[] — volatile applies to the field; use AtomicIntegerArray or VarHandle | high | ✅ VERIFIED | S3 §8.3.1.4; S15; S16 |
| C132 | 1018–1022 | Further reading links resolve and describe their pages | low | ✅ VERIFIED | Opened S4, S9, S10, S21, S26 (§6 anchor `id="6"` present) |

Interview questions (lines 973–993) and "Check yourself" items are not factual claims; they match the outcomes in the frontmatter.

## Code: README.md

| Block | Lines | Runtime | Command | Result |
|-------|-------|---------|---------|--------|
| B01–B02 | 186–225 | Temurin 17.0.11+9 | `javac Basics.java && java Basics` | ✅ exact match |
| B03 | 235–240 | Temurin 17.0.11+9 | snippet compiled inside a class (E1, E3) | ✅ error texts as quoted |
| B04–B05 | 248–290 | Temurin 17.0.11+9 | `java Bounds` | ✅ exact match |
| B06–B07 | 296–332 | Temurin 17.0.11+9 | `java Loops` | ✅ exact match |
| B08–B09 | 347–380 | Temurin 17.0.11+9 | `java Copying` | ✅ exact match |
| B10–B11 | 388–430 | Temurin 17.0.11+9 | `java Utilities` | ✅ exact match |
| B12 | 447–454 | Mermaid (web/node_modules, headless browser) | `check_mermaid.py` | ✅ renders |
| B13–B14 | 457–503 | Temurin 17.0.11+9 | `java Grid` | ✅ exact match |
| B15–B16 | 513–555 | Temurin 17.0.11+9 | `java Equality` | ✅ exact match |
| B17–B18 | 569–605 | Temurin 17.0.11+9 | `java Sorting` | ✅ exact match |
| B19–B20 | 614–637 | Temurin 17.0.11+9 | `java Covariance` | ✅ exact match |
| B21–B22 | 645–686 | Temurin 17.0.11+9 | `java AsList` | ✅ exact match |
| B23–B24 | 717–758 | Temurin 17.0.11+9 | `java ArrayCost` (3 runs); also `-XX:-UseCompressedOops` | ✅ identical in 3 runs |
| B25 | 774–781 | Temurin 17.0.11+9 | `jcmd <pid> GC.class_histogram` on BalanceCache | ✅ rows copied from the run (snippet) |
| B26–B27 | 795–830 | Temurin 17.0.11+9 | `java -Xmx256m HugeArray` | ✅ exact match |
| B28–B29 | 848–867 | Temurin 17.0.11+9 | `java -Xmx256m -XX:+UseG1GC -Xlog:gc,gc+heap=info Humongous`; also `-XX:G1HeapRegionSize=2m` | ✅ log lines present (snippet; numbers vary) |
| B30–B31 | 875–904 | Temurin 17.0.11+9 | `java Counters` (2 runs) | ✅ exact match |
| B32–B33 | 910–950 | Temurin 17.0.11+9 | `java Defensive` | ✅ exact match |
| (prose) | 639, 832, 767, 838 | Temurin 17.0.11+9 | E4/E5 generics errors; H_* limits; `-Xmx40g -XX:+PrintFlagsFinal`; default `PrintFlagsFinal` | ✅ as quoted |

## Questions: questions.md

Blind solve: a subagent received only stems and options (keys, explanations and metadata stripped) and answered every item with tier-1 sources and JDK 17.0.11 runs before the keys were compared. `check_questions.mjs`: 0 errors (the only warning is the expected one about `status: verified`); it ran all three `output` items. Every option of `print-contents`, `nested-equality`, `array-store`, `aslist-behaviour` and `size-overflow` was compiled or executed separately on JDK 17.

| Q | Blind solve | Key | Distractors | Explanations | Verdict | Note |
|---|-------------|-----|-------------|--------------|---------|------|
| default-values | output | ✅ | n/a | ✅ | ✅ | executed; wording fix 11 |
| off-by-one-loop | c | c ✅ | a ✅ b ✅ d ✅ | ✅ | ✅ | executed |
| copy-or-alias | output | ✅ | n/a | ✅ | ✅ | executed |
| binary-search-miss | -3 | -3 ✅ | n/a | ✅ | ✅ | executed |
| print-contents | b | b ✅ | a ✅ c ✅ d ✅ | ✅ | ✅ | (c) compile error executed; fix 11 |
| explain-copying | open | checklist ✅ | n/a | ✅ | ✅ | |
| nested-equality | c, d | c, d ✅ | a ✅ b ✅ e ✅ | ✅ | ✅ | executed |
| clone-2d | output | ✅ | n/a | ✅ | ✅ | executed |
| array-store | b | b ✅ | a ✅ c ✅ d ✅ | ✅ | ✅ | executed |
| aslist-behaviour | a, b, e | a, b, e ✅ | c ✅ d ✅ | ✅ | ✅ | executed |
| byte-array-key | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | (b) explanation fix 11 |
| explain-array-vs-list | open | checklist ✅ | n/a | ✅ | ✅ | |
| histogram-boxed-ids | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | stem histogram replaced by a measured one (fix 10) |
| humongous-export | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | waste note added (fix 11); advisory: length cue |
| size-overflow | a, b | a, b ✅ | c ✅ d ✅ e ✅ | ✅ | ✅ | (c), (d) executed; (e) compile error executed |
| public-static-array | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | asList write-through executed by blind solve |
| explain-balance-memory | open | checklist ✅ | n/a | ✅ | ✅ | long[1M][1] measured 28,000,128 bytes (28 B/row incl. reference) |

## Translations

### ru: README.ru.md

- Translated from: the uncommitted canonical file (`source_commit: null`; the repository has no commits). Compared against the current README.md.
- Structure: the same headings (8 `##`, 24 `###`), 81 list items, 14 table rows; 180 footnote references in the same order and multiplicity; 89 identical footnote definitions. All 32 non-Mermaid code blocks are byte-identical (generated from the canonical file; comments not translated). Mermaid: node labels translated ("outer array" → "внешний массив", "row" → "строка"), edges identical; renders.
- Sentence-by-sentence back-translation: every sentence FAITHFUL. Checked quantifiers and modality ("can", "may", "usually", "never", "only", "at best"), version scopes (JDK 17, 24, 25, 27, Java 8, Java 9), numbers (Russian thousands separators and decimal commas in prose only; code and output unchanged), and the quoted Java 8 sentence (kept in English with a Russian gloss).
- Terminology: glossary terms used throughout (массив, компонент, тип компонентов, инициализатор массива, выражение создания массива, поверхностная/глубокая копия, зубчатый массив, ковариантность, сжатые указатели (compressed oops), humongous-объект, регион, гистограмма кучи, дамп кучи, защитная копия, параметр переменной арности, упаковка). One TERM inconsistency was fixed before the check: "unmodifiable" was first rendered both «неизменяемый» and «немодифицируемый»; now «немодифицируемый» everywhere, with «неизменяемый» kept for "immutable" (both added to the glossary).

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| 1 | README.ru.md, Arrays.asList and List.of; Arrays or ArrayList | 🔤 TERM (fixed) | "unmodifiable" | first draft «неизменяемый» (= immutable) | now «немодифицируемый» |

### ru: questions.ru.md

- Same 17 ids in the same order, same option letters and ✅/❌ marks, same checklist ids (i1–i5), no `yaml` blocks, all 16 code blocks byte-identical (generated from the canonical file), same footnotes with the same multiplicity. The `numeric` key (-3) and the `output` keys are language-independent. The validator checked the translation against the canonical file: 0 errors.
- Distractors stay exactly as wrong: checked each ❌ option's back-translation, especially `off-by-one-loop` (b), `aslist-behaviour` (c), `histogram-boxed-ids` (b)/(c) ("в лучшем случае", "только свободная ёмкость"), `humongous-export` (b) ("в JDK 17 G1 их никогда не перемещает"), `public-static-array` (c).
- Verdict: all items FAITHFUL.

## Sources consulted

All accessed 2026-10-26. Tier 1.

1. S1 [JLS SE 21 ch. 4: §4.2.2, §4.5.1, §4.7, §4.10.3, §4.12.1, §4.12.5](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html)
2. S2 [JLS SE 21 ch. 5: §5.1.3, §5.1.7](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html)
3. S3 [JLS SE 21 ch. 8: §8.3.1.4, §8.4.1](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html)
4. S4 [JLS SE 21 ch. 10 (all sections)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html)
5. S5 [JLS SE 21 §14.14.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.14.2)
6. S6 [JLS SE 21 ch. 15: §15.10.1–§15.10.4, §15.21.3, §15.26.1](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html)
7. S7 [JVMS SE 21 §2.3.4, §2.7](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html)
8. S8 [JVMS SE 21 §6.5 aastore, newarray](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html)
9. S9 [java.util.Arrays (SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html), compared with the [SE 17 page](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Arrays.html)
10. S10 [System.arraycopy (SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html)
11. S11 [Object (SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html)
12. S12 [Class](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html), [Record](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html), [String](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html), [Integer](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html), [Long](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Long.html), [Math](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html) (SE 21 API)
13. S13 [List](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html), [ArrayList](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html), [Collection](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html), [Comparator](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html), [Objects](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html) (SE 21 API)
14. S14 [java.util.concurrent.atomic (SE 21)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/package-summary.html) and [AtomicLongArray](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicLongArray.html); [SE 17 package page](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/atomic/package-summary.html)
15. S15 [java.util.concurrent.atomic (SE 8)](https://docs.oracle.com/javase/8/docs/api/java/util/concurrent/atomic/package-summary.html)
16. S16 [MethodHandles.arrayElementVarHandle](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/MethodHandles.html) and [VarHandle](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/VarHandle.html) (SE 21 API)
17. S17 [com.sun.management.ThreadMXBean (SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html)
18. S18 [java tool (JDK 17)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html)
19. S19 [jcmd tool (JDK 17)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/jcmd.html)
20. S20 [JVM Guide 17: HotSpot Performance Enhancements (compact strings, compressed oops)](https://docs.oracle.com/en/java/javase/17/vm/java-hotspot-virtual-machine-performance-enhancements.html)
21. S21 [GC Tuning Guide 17: G1](https://docs.oracle.com/en/java/javase/17/gctuning/garbage-first-g1-garbage-collector1.html)
22. S22 [GC Tuning Guide 17: G1 tuning](https://docs.oracle.com/en/java/javase/17/gctuning/garbage-first-garbage-collector-tuning.html)
23. S23 [GC Tuning Guide 25: G1](https://docs.oracle.com/en/java/javase/25/gctuning/garbage-first-g1-garbage-collector1.html)
24. S24 [Troubleshooting Guide 17: Troubleshoot Memory Leaks](https://docs.oracle.com/en/java/javase/17/troubleshoot/troubleshooting-memory-leaks.html)
25. S25 [JCA Reference Guide 17](https://docs.oracle.com/en/java/javase/17/security/java-cryptography-architecture-jca-reference-guide.html)
26. S26 [Secure Coding Guidelines for Java SE, document version 11.0](https://www.oracle.com/java/technologies/javase/seccodeguide.html)
27. S27 [jdk17u `arrayOop.hpp`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/oops/arrayOop.hpp) (raw file fetched)
28. S28 [jdk17u `ArraysSupport.java`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/jdk/internal/util/ArraysSupport.java) (raw file fetched)
29. S29 [JEP 450](https://openjdk.org/jeps/450)
30. S30 [JEP 519](https://openjdk.org/jeps/519)
31. S31 [JEP 534](https://openjdk.org/jeps/534)
