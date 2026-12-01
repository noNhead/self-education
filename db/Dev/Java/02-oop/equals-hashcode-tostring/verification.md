---
id: java.oop.equals-hashcode-tostring
checked_at: 2026-10-28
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
    revision: "uncommitted (repository has no commits yet); source_commit: null"
    status: draft -> verified
  - path: questions.ru.md
    revision: "uncommitted (repository has no commits yet); source_commit: null"
    status: draft -> verified
counts:
  claims: 101
  verified: 101
  blocking: 0
  advisories: 5
  code_blocks: 28
  questions: 18
---

# Verification ledger: equals(), hashCode() and toString()

## Summary

- Result: **PASS** (Fix mode: the 10 blocking findings of the first pass were fixed, and the changed text was re-verified in this run).
- Checked: 101 claim rows in README.md (a row may group closely related atomic claims from one sentence or table); 18 questions (key, every option and every explanation); 28 code blocks (17 in README.md, of them 2 snippets compiled separately; 11 in questions.md, of them 3 snippets); the Mermaid diagram; 2 translations (ru).
- Blind solve: an independent subagent saw only the stems and options (keys and explanations stripped), solved all 18 questions with sources, and ran the 4 output programs and the `BigDecimal` snippet on JDK 17.0.11. All 18 answers matched the keys. It flagged one ambiguous item (`double-field`, fixed) and some explanation gaps (fixed, see below).
- Blocking findings: 0 (10 found and fixed). Advisories: 5.
- Runtime: Temurin 17.0.11 (`openjdk version "17.0.11" 2024-04-16`) on Windows, default settings.
- Not checked / residual risk:
  - The 48 bytes per `Objects.hash` call depend on HotSpot 17 defaults (for example compressed oops, and the JIT not removing the allocation in this program). The text scopes the number to "this run". No other JDK or vendor was measured.
  - `Objects.toIdentityString` (JDK 19+) was checked against the JDK 21 API only and not executed; only JDK 17 is installed.
  - Hibernate behaviour comes from the Hibernate ORM 6.6 User Guide; no Hibernate code was run. `EntityInSet` reproduces the mechanism in plain Java.
  - The two tier-2 sources (Odersky, Spoon and Venners 2009; Langer and Kreft 2002) carry only the getClass/instanceof trade-off, where they agree with each other and with execution.

## Blocking findings

None.

## Fixed in this run

First-pass findings and the edits that resolved them. Each changed sentence was re-verified against the evidence in its row.

| # | Location | First-pass verdict | Claim (as written) | What is actually true | Evidence | Fix applied |
|---|----------|---------|--------------------|-----------------------|----------|---------------|
| 1 | README.md:136 | ❌ WRONG | "`contains` of every collection" calls `equals` | `TreeSet` compares with `compareTo`, and `IdentityHashMap` uses `==`. | [S10](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeSet.html); [S12](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/IdentityHashMap.html) | "`contains` of collections such as `ArrayList` and `HashSet`" |
| 2 | README.md:117, 138 | ✏️ IMPRECISE | "every log line that prints an object calls `toString`" | An absolute without a source; a logger can format an object in other ways. | n/a | "log lines usually print objects through `toString`"; table: "log lines that print objects" |
| 3 | README.md:243 | ✏️ IMPRECISE | `Objects.equals` "returns `true` when both are `null` and otherwise calls `x.equals(y)`" | When only `x` is `null`, it returns `false` without calling `equals`. | [S3 equals](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#equals(java.lang.Object,java.lang.Object)) | "…`true` when both are `null`, `false` when only `x` is, and otherwise calls `x.equals(y)`" |
| 4 | README.md:374 | ✏️ IMPRECISE | the non-null rule is broken by "casting `o` without an `instanceof` check" | Casting `null` succeeds; the failure is reading its fields (`NullPointerException`). | [S27 §15.20.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.20.2) | "reading the fields of `o` without a null check, which throws `NullPointerException` instead of returning `false`" |
| 5 | README.md:665 | ❓ UNVERIFIED | the `ThreadMXBean` allocation counter used for the measurement had no source | `getThreadAllocatedBytes` returns an approximation of the heap memory a thread has allocated. | [S22](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html#getThreadAllocatedBytes(long)) | sentence rewritten with the `threadmxbean` footnote; source added to the frontmatter |
| 6 | questions.md `double-field` | ✏️ IMPRECISE (ambiguous item) | stem: "so that `equals` is an equivalence relation and agrees with `hashCode()`" | Option (d), equal hash codes, also meets both literal criteria (blind-solve flag). | blind solve; [S1 hashCode](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#hashCode()) | stem adds "two rates are equal only when their values are the same `double` value"; note (d) updated |
| 7 | questions.md `getclass-or-instanceof` (b) | ❌ WRONG | "…because the classes differ, which is exactly what the teams need" | The teams need the opposite: equality across the subclass. | the stem | "…because the classes differ, and the teams need the opposite" |
| 8 | questions.md `mutable-key-output` | 🕓 UNSCOPED | the output explained as if the behaviour were specified | `Set` leaves it unspecified; the output is the behaviour of JDK 17's `HashMap`. | [S6](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Set.html); [S29](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java) | "On JDK 17's `HashMap`, which backs `HashSet`, …" |
| 9 | questions.md `url-as-key` (a) | ✏️ IMPRECISE | the key's explanation presented (a) as the whole fix | Several threads share the set; a plain `HashSet` must then be synchronized externally. | [S9](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html) | sentence on thread safety added |
| 10 | questions.md `write-money-equals` | ✏️ IMPRECISE | the stem's class has blank `final` fields and no constructor | As written it does not compile; it is marked as a snippet, but a learner who adds a constructor must not lose points. | javac | stem: "the stem leaves out the constructor; adding one is fine" |

## Advisories

- `README.md` `Money.java` (about 40 lines) and `HashCycle.java` are longer than the skill's "about 25 lines" guideline; both are kept whole because they run as written.
- `README.md` Hibernate links: `docs.jboss.org` now redirects to `docs.hibernate.org`, so the links point to the new host. Re-check the anchors at the next review.
- `README.md` cites OWASP for what not to log; PCI DSS (registration-walled) is deliberately not cited. Add it only with a freely accessible backing source.
- `questions.md` `slow-hashmap`: the keyed option (b) is the longest option (length cue).
- `README.md` "Choosing what equality means": the table synthesizes the cited sections; keep each cell traceable to them when editing.

## Claims: README.md

Source keys (S1–S39) are listed under "Sources consulted". All accessed 2026-10-28. EXEC means executed on Temurin 17.0.11 with the output compared exactly. Line numbers are approximate (start of the paragraph or table).

| ID | Line | Claim | Risk | Verdict | Evidence |
|----|------|-------|------|---------|----------|
| C001 | 121 | Object.equals is identity; Object.hashCode distinct as far as reasonably practical; toString = class@hex hash | high | ✅ VERIFIED | S1 equals Impl. Req.: "returns true if and only if x and y refer to the same object"; hashCode Impl. Req.; toString Impl. Req. `getClass().getName() + '@' + Integer.toHexString(hashCode())` |
| C002 | 122 | equals(MyType) is an overload collections never call; @Override makes it a compile-time error | high | ✅ VERIFIED | S25 §9.6.4.4 (classic `equals(Foo)` example); S4 contains via Objects.equals; execution on Temurin 17.0.11 |
| C003 | 123 | equals must be reflexive, symmetric, transitive, consistent, false for null; equal objects equal hash codes; override hashCode with equals | high | ✅ VERIFIED | S1 equals list and API Note "generally necessary to override the hashCode method"; hashCode contract item 2 |
| C004 | 124 | HashMap compares hash codes before equals; missing/changing hashCode → get null, put second entry | high | ✅ VERIFIED | S29 getNode `first.hash == hash && ((k = first.key) == key \|\| (key != null && key.equals(k)))`; S5; execution on Temurin 17.0.11 (NoHashCode, MutableKey) |
| C005 | 125 | Sorted collections use compareTo; BigDecimal 10.0/10.00 two elements in HashSet, one in TreeSet | high | ✅ VERIFIED | S14 class description; S10; S19 equals; execution on Temurin 17.0.11 (ScaleAndOrder) |
| C006 | 126 | hashCode quality decides HashMap speed; generated ids break entity equality; toString can leak card data or recurse | med | ✅ VERIFIED | S8 "assuming the hash function disperses..."; S35 §3.4.7; S36 Data to exclude; execution on Temurin 17.0.11 (HashCycle) |
| C007 | 132 | Every class inherits equals/hashCode/toString from Object | low | ✅ VERIFIED | S1 class description: "Every class has Object as a superclass" |
| C008 | 136 | contains of collections such as ArrayList and HashSet, HashMap keys and Objects.equals call equals | med | ✅ VERIFIED | S4 contains: `Objects.equals(o, e)`; S5 containsKey; S3 equals |
| C009 | 137 | hashCode is used by hash tables such as HashMap; HashSet is backed by a HashMap | low | ✅ VERIFIED | S1 hashCode "for the benefit of hash tables such as those provided by HashMap"; S9 "actually a HashMap instance" |
| C010 | 138 | toString is called by string concatenation and String.valueOf | med | ✅ VERIFIED | S23 §5.1.11 "as if by an invocation of the toString method"; S27 §15.18.1; S16 valueOf(Object) |
| C011 | 170 | The hex part of the default toString is the hash code and may differ between runs | med | ✅ VERIFIED | S1 hashCode "need not remain consistent from one execution ... to another"; execution: javac+java printed `@7bb58ca3`, source-file mode printed `@c540f5a` |
| C012 | 178 | The set keeps both objects with equal data under Object.equals | low | ✅ VERIFIED | S9 add; execution on Temurin 17.0.11 |
| C013 | 240 | Only equals(Object) overrides the inherited method | high | ✅ VERIFIED | S24 §8.4.8.1 subsignature requirement |
| C014 | 241 | this == o shortcut: an object is always equal to itself | low | ✅ VERIFIED | S1 reflexive |
| C015 | 242 | instanceof is false for null; the pattern declares a typed variable; standard since Java 16 | high | ✅ VERIFIED | S27 §15.20.2 "If the value ... is the null reference, then the result is false"; S28 Release 16, Closed / Delivered |
| C016 | 243 | Objects.equals: true if both null, false if only x is null, otherwise x.equals(y) | med | ✅ VERIFIED | S3 equals(Object,Object) |
| C017 | 243 | requireNonNull checks that a reference is not null (constructor validation) | low | ✅ VERIFIED | S3 requireNonNull(T) |
| C018 | 244 | Objects.hash computes a hash from a sequence of values; documented for hashCode of multi-field objects | low | ✅ VERIFIED | S3 hash(Object...) |
| C019 | 245 | toString should be concise, informative, easy to read; recommended that subclasses override it | low | ✅ VERIFIED | S1 toString API Note |
| C020 | 245 | "Charged " + a calls toString through string conversion | med | ✅ VERIFIED | S23 §5.1.11; S27 §15.18.1 |
| C021 | 246 | A final class has no subclasses, so its equals cannot be overridden | low | ✅ VERIFIED | S24 §8.1.1.2 "the methods of a final class are never overridden" |
| C022 | 248 | Records generate equals, hashCode and toString from their components | med | ✅ VERIFIED | S24 §8.10.3 implicitly declared equals/hashCode/toString |
| C023 | 279 | equals(Iban) is an overload, not an override | high | ✅ VERIFIED | S24 §8.4.8.1, §8.4.9; execution on Temurin 17.0.11 |
| C024 | 279 | Collections and Objects.equals call equals(Object), the identity check | med | ✅ VERIFIED | S4 contains; S3 equals; S1; execution on Temurin 17.0.11 (WrongSignature: true/false/false/false) |
| C025 | 281 | The JLS uses this exact mistake to motivate @Override | low | ✅ VERIFIED | S25 §9.6.4.4 (equals(Foo) example) |
| C026 | 306 | javac 17 error text for @Override on equals(Iban) | med | ✅ VERIFIED | execution: `javac Iban.java` on 17.0.11, output pasted verbatim |
| C027 | 321 | Object doc: generally necessary to override hashCode whenever equals is overridden | low | ✅ VERIFIED | S1 equals API Note |
| C028 | 358 | HashMap misses an equal key without hashCode; List finds it; found only if identity hashes happened to be equal | high | ✅ VERIFIED | S29 getNode; S4 contains; S1 hashCode Impl. Req.; execution on Temurin 17.0.11 (NoHashCode) |
| C029 | 368 | equals contract table: the five properties | high | ✅ VERIFIED | S1 equals |
| C030 | 370 | NaN compared with == breaks reflexivity | high | ✅ VERIFIED | S15 Floating-point Equality, Equivalence, and Comparison |
| C031 | 372 | Transitivity is broken by a subclass that compares differently with superclass objects | med | ✅ VERIFIED | S38 pitfall 4 (ColoredPoint: the symmetric fix is "no longer transitive") |
| C032 | 373 | URL.equals depends on host name resolution (network lookup) | high | ✅ VERIFIED | S20 equals |
| C033 | 374 | Reading fields of null throws NPE; instanceof is false for null | low | ✅ VERIFIED | S27 §15.20.2 |
| C034 | 376 | Equivalence classes; members substitutable at least for some purposes | low | ✅ VERIFIED | S1 equals |
| C035 | 382 | hashCode contract: three rules | high | ✅ VERIFIED | S1 hashCode |
| C036 | 388 | hashCode may use only fields used by equals; return 42 is legal but slow | med | ✅ VERIFIED | S1 hashCode rule 2 (logical consequence); S8 "many keys with the same hashCode()" |
| C037 | 392 | Collection interfaces are specified with equals; implementations may compare hash codes first | high | ✅ VERIFIED | S5, S4: "Implementations are free to implement optimizations ... by first comparing the hash codes" |
| C038 | 395 | HashMap.hash is h ^ (h >>> 16); index (n-1) & hash; an entry matches on stored hash and == or equals | high | ✅ VERIFIED | S29 hash(), getNode, putVal; S8 capacity = number of buckets |
| C039 | 398 | Diagram: lookup path hashCode → spread → bucket → hash check → ==/equals → value or null | med | ✅ VERIFIED | S29 getNode (every node and edge checked against the loop) |
| C040 | 414 | HashSet stores its elements as HashMap keys | low | ✅ VERIFIED | S9 |
| C041 | 414 | The stored hash is computed once, when the entry is added | med | ✅ VERIFIED | S29 `Node` has `final int hash`, set in the constructor; resize reuses `e.hash` |
| C042 | 418 | Symptom table, four rows | high | ✅ VERIFIED | S29; S9 contains; S3 equals; execution on Temurin 17.0.11 (NoHashCode, MutableKey, FloatFields) |
| C043 | 427 | Map: great care with mutable keys; behaviour not specified; Set says the same | high | ✅ VERIFIED | S5, S6 class descriptions |
| C044 | 461 | MutableKey output and explanation | high | ✅ VERIFIED | execution on Temurin 17.0.11: `null`, `null`, `2`, `700 1`; S29 getNode |
| C045 | 476 | Money is final, so instanceof is true only for a Money | low | ✅ VERIFIED | S24 §8.1.1.2; S27 §15.20.2 |
| C046 | 516 | Symmetry demo true/false/false; the hashCode contract is broken too | high | ✅ VERIFIED | execution on Temurin 17.0.11; S1 |
| C047 | 522 | Odersky et al.: same failure with points; fixing symmetry breaks transitivity | med | ✅ VERIFIED | S38 |
| C048 | 526 | Langer: instanceof correct only for final classes or a final equals | med | ✅ VERIFIED | S39 (quoted) |
| C049 | 526 | List.equals is defined across implementations | low | ✅ VERIFIED | S7 equals (quoted) |
| C050 | 526 | Records are implicitly final | low | ✅ VERIFIED | S24 §8.10 "A record class is implicitly final" |
| C051 | 527 | getClass always complies with the contract; a subclass instance never equals a superclass instance | med | ✅ VERIFIED | S39 "always comply to the equals() contract", "do not allow comparison of sub- with superclass objects"; S38 getClass drawback |
| C052 | 560 | GetClassEquals output false false / false | med | ✅ VERIFIED | execution on Temurin 17.0.11 |
| C053 | 566 | canEqual as a third option | low | ✅ VERIFIED | S38 |
| C054 | 570 | == on doubles is not an equivalence relation: NaN and ±0.0 | high | ✅ VERIFIED | S15 Floating-point Equality section |
| C055 | 570 | Double.equals/compare: NaN equal to itself, -0.0 differs from 0.0; Double.hashCode from the same bits | high | ✅ VERIFIED | S15 equals, compareTo, hashCode |
| C056 | 570 | Records compare primitive components with the wrapper's compare | med | ✅ VERIFIED | S24 §8.10.3; S18 |
| C057 | 602 | FloatFields output; the set finds unknown only through ==; Rate(-0.0) not found | high | ✅ VERIFIED | execution on Temurin 17.0.11; S29 getNode `(k = first.key) == key` |
| C058 | 608 | Double.compare == 0 is consistent with Double.hashCode | med | ✅ VERIFIED | S15 compareTo "consistent with equals"; hashCode via doubleToLongBits |
| C059 | 610 | BigDecimal equals compares value and scale; compareTo value only; hashCode depends on scale | high | ✅ VERIFIED | S19 equals, compareTo, hashCode API Note |
| C060 | 610 | setScale(int, RoundingMode) exists for normalizing the scale | low | ✅ VERIFIED | S19 |
| C061 | 614 | Arrays inherit equals and hashCode from Object | high | ✅ VERIFIED | S26 §10.7 |
| C062 | 614 | Arrays.equals and Arrays.hashCode are consistent | med | ✅ VERIFIED | S13 hashCode(Object[]) |
| C063 | 614 | List.equals compares elements in order; List.hashCode is computed from elements | low | ✅ VERIFIED | S7 |
| C064 | 616 | Objects.equals is null-safe; Objects.hashCode(null) is 0 | low | ✅ VERIFIED | S3 |
| C065 | 622 | TreeSet compares with compareTo/compare; elements comparing as 0 are the same element | high | ✅ VERIFIED | S10 |
| C066 | 622 | Comparable: definition of consistent with equals; strongly recommended, not required; second add returns false; BigDecimal example | high | ✅ VERIFIED | S14 |
| C067 | 649 | ScaleAndOrder output; stripTrailingZeros turns 10.00 into 1E+1 | med | ✅ VERIFIED | execution on Temurin 17.0.11; S19 stripTrailingZeros |
| C068 | 655 | A Comparator by amount only merges distinct payments in a TreeSet | med | ✅ VERIFIED | S10 |
| C069 | 663 | HashMap constant time assumes dispersion; same-hashCode keys are slow; Comparable keys may break ties | high | ✅ VERIFIED | S8 (quoted) |
| C070 | 663 | Spreading high bits: hashes varying only above the mask always collide in small tables | med | ✅ VERIFIED | S29 hash() comment |
| C071 | 665 | Objects.hash is varargs and creates an Object[]; the long is boxed into a Long | high | ✅ VERIFIED | S27 §15.12.4.2; S23 §5.1.7 |
| C072 | 665 | getThreadAllocatedBytes returns an approximation of the heap memory allocated by a thread | low | ✅ VERIFIED | S22 |
| C073 | 692 | HashCost output 48 / 0 / true on 17.0.11; the same with 10 million iterations | high | ✅ VERIFIED | execution on Temurin 17.0.11 (3 source-mode runs, 2 javac runs incl. -Xint, a 10M-iteration variant: all 48 and 0) |
| C074 | 700 | The hand formula differs by 961; equal-hash relation identical | med | ✅ VERIFIED | S7 hashCode formula starting at 1; S13 hashCode(Object[]) equals asList hashCode; execution prints `true` |
| C075 | 704 | String caches its hash in a field; hashIsZero records a hash of 0 | high | ✅ VERIFIED | S30 fields `hash`, `hashIsZero`, hashCode() |
| C076 | 710 | identityHashCode returns Object's hashCode value whether or not it is overridden | low | ✅ VERIFIED | S17 |
| C077 | 710 | Objects.toIdentityString since 19, calls no overridable methods | med | ✅ VERIFIED | S3 toIdentityString (Since 19, Implementation Note) |
| C078 | 711 | IdentityHashMap uses ==, intentionally violates the Map contract; serialization and deep copying | med | ✅ VERIFIED | S12 |
| C079 | 733 | Identity demo output | low | ✅ VERIFIED | execution on Temurin 17.0.11 |
| C080 | 740 | The identity hash is kept in the mark word, the first word of the object header | med | ✅ VERIFIED | S34 mark word; S33 bit layout |
| C081 | 740 | JDK 17: generated on first request and installed in the header; default hashCode=5 xor-shift with per-thread state; experimental flag | high | ✅ VERIFIED | S31 get_next_hash, FastHashCode; S32 `product(intx, hashCode, 5, EXPERIMENTAL, ...)` |
| C082 | 746 | Hibernate guide: "a surprisingly tricky discussion" | low | ✅ VERIFIED | S35 §3.4.7 |
| C083 | 748 | Within a session a row is one Java object; two sessions load two objects | high | ✅ VERIFIED | S35 §3.4.7 Examples 136–139 |
| C084 | 749 | Outside a session, especially in collections, consider implementing equals/hashCode | med | ✅ VERIFIED | S35 §3.4.7 |
| C085 | 750 | Naive generated-id equals breaks sets: id null until persisted; contains returns false | high | ✅ VERIFIED | S35 §3.4.7 Example 142 |
| C086 | 751 | Natural id is best; with only an id: constant hashCode, compare ids only for non-transient entities | high | ✅ VERIFIED | S35 §3.4.7 (end of section) |
| C087 | 783 | EntityInSet prints false 1 / false; the fixed version prints true 2 / true | med | ✅ VERIFIED | execution on Temurin 17.0.11 (both versions) |
| C088 | 805 | JPA: entity class must not be final; Hibernate proxies need a non-final class or an interface with getters/setters; guide examples use instanceof | med | ✅ VERIFIED | S35 §3.4.1, §3.4.2, Examples 141 and 144 |
| C089 | 813 | OWASP: data not to record directly includes tokens, passwords, sensitive personal data, payment card holder data | high | ✅ VERIFIED | S36 Data to exclude |
| C090 | 813 | CWE-532: the product writes sensitive information to a log file | low | ✅ VERIFIED | S37 Description |
| C091 | 813 | A record's toString contains the names and values of all components | low | ✅ VERIFIED | S18 toString Impl. Req.; S24 §8.10.3 |
| C092 | 844 | SafeToString output | low | ✅ VERIFIED | execution on Temurin 17.0.11 |
| C093 | 848 | A collection's toString uses String.valueOf per element; List.hashCode is computed from elements | med | ✅ VERIFIED | S11; S7 |
| C094 | 848 | The methods lesson shows the toString cycle and how to read the StackOverflowError | low | ✅ VERIFIED | db/Dev/Java/01-basics/methods/README.md (Cycle.java section) |
| C095 | 891 | HashCycle output (hashCode frames of Customer, Order, ArrayList, Arrays) | med | ✅ VERIFIED | execution on Temurin 17.0.11 (3 runs, identical) |
| C096 | 897 | FetchMode.SELECT: an uninitialized lazy collection is fetched with a secondary SELECT on first access | med | ✅ VERIFIED | S35 §12.10 |
| C097 | 897 | Lazy associations must be initialized before access, else LazyInitializationException; fetch before closing the persistence context | med | ✅ VERIFIED | S35 §29.6.1 |
| C098 | 899 | URL.equals resolves hosts, is blocking and inconsistent with virtual hosting; URL.hashCode is blocking | high | ✅ VERIFIED | S20 equals, hashCode |
| C099 | 899 | URI.equals compares components, hosts without regard to case; satisfies the Object.equals contract | med | ✅ VERIFIED | S21 equals |
| C100 | 908 | Choosing table (value, entity, identity) | med | ✅ VERIFIED | derived from the cited rows; identity row: S35 "generally what you want in ordinary Java programming" |
| C101 | 916 | Misconceptions list, eight items | high | ✅ VERIFIED | each item re-checked against its footnotes: S24, S25, S1, S9, S31, S34, S5, S29, S19, S39, S38, S36, S37 |

## Code: README.md

| Block | Program | Runtime | Result |
|-------|---------|---------|--------|
| B01 | DefaultEquality | Temurin 17.0.11 | ✅ matches with `javac` + `java`; the hex part is labelled run-dependent (source-file mode printed another value) |
| B03 | Money | Temurin 17.0.11 | ✅ |
| B05 | WrongSignature | Temurin 17.0.11 | ✅ |
| B07 | Iban (snippet) | javac 17.0.11 | ✅ compile error text matches |
| B09 | NoHashCode | Temurin 17.0.11 | ✅ (3 runs) |
| B11 | Mermaid lookup diagram | check_mermaid.py | ✅ renders |
| B12 | MutableKey | Temurin 17.0.11 | ✅ |
| B14 | Symmetry | Temurin 17.0.11 | ✅ |
| B16 | GetClassEquals | Temurin 17.0.11 | ✅ |
| B18 | FloatFields | Temurin 17.0.11 | ✅ |
| B20 | ScaleAndOrder | Temurin 17.0.11 | ✅ |
| B22 | HashCost | Temurin 17.0.11 | ✅ (5 runs; also with `-Xint` and with 10 million iterations) |
| B24 | Identity | Temurin 17.0.11 | ✅ |
| B26 | EntityInSet | Temurin 17.0.11 | ✅ |
| B28 | fixed `Payment` methods (snippet) | Temurin 17.0.11 | ✅ compiled inside EntityInSet; prints `true 2` and `true`, as the text says |
| B29 | SafeToString | Temurin 17.0.11 | ✅ |
| B31 | HashCycle | Temurin 17.0.11 | ✅ (3 runs, identical) |

The text blocks between the code blocks are the claimed outputs; each was compared exactly with the run.

## Questions: questions.md

| Q | Blind solve | Key | Distractors | Explanations | Verdict | Note |
|---|-------------|-----|-------------|--------------|---------|------|
| default-equality-output | output (ran) | ✅ | n/a | ✅ | ✅ | |
| overload-output | output (ran) | ✅ | n/a | ✅ | ✅ | |
| override-annotation | `Override` | ✅ | n/a | ✅ | ✅ | accepted forms include `Override`, `@Override` and the qualified names; matching ignores case |
| equals-without-hashcode | a, b | ✅ | c ✅ d ✅ | ✅ | ✅ | "can happen" covers the near-certain but not guaranteed identity-hash case |
| write-money-equals | idea units | n/a | n/a | ✅ | ✅ | checklist accepts `instanceof` or `getClass`; constructor note added (fix 10) |
| contract-rules | a, b, e | ✅ | c ✅ d ✅ | ✅ | ✅ | |
| mutable-key-output | output (ran) | ✅ | n/a | ✅ | ✅ | explanation scoped to JDK 17 (fix 8) |
| asymmetric-subclass-output | output (ran) | ✅ | n/a | ✅ | ✅ | |
| getclass-or-instanceof | a | ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | (b) wording fixed (fix 7) |
| bigdecimal-hashset-size | 3 | ✅ | n/a | ✅ | ✅ | sizes `3 1` executed |
| double-field | b | ✅ | a ✅ c ✅ d ✅ | ✅ | ✅ | stem fixed (fix 6) |
| explain-hashmap-lookup | idea units | n/a | n/a | ✅ | ✅ | checklist requires no implementation detail beyond the source |
| dedup-set-grows | a | ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | |
| slow-hashmap | b | ✅ | a ✅ c ✅ d ✅ | ✅ | ✅ | length cue (advisory) |
| entity-generated-id | b | ✅ | a ✅ c ✅ d ✅ | ✅ | ✅ | |
| card-numbers-in-logs | idea units | n/a | n/a | ✅ | ✅ | |
| stackoverflow-on-log | a | ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | |
| url-as-key | a | ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | thread-safety sentence added (fix 9) |

`check_questions.mjs` ran the output questions: 0 errors, 0 warnings; 18 questions, 48 points (junior 12, middle 18, senior 18), interview pool on every level.

## Translations

### ru: README.ru.md

- Translated from: the current canonical file (`source_commit: null`: the repository has no commits). Canonical changed since then: no.
- Structure: 31 headings in both files; identical sequence of footnote references and identical relative links (both diffed); 32 fenced blocks, of which the 31 code and output blocks are byte-identical (copied from the canonical file) and the Mermaid diagram has translated labels with the same nodes and edges (renders). Footnote definitions are copied unchanged, as in the other Russian lessons.
- Sentence-by-sentence back-translation: quantifiers and scope ("usually", "as far as is reasonably practical", "may", "only", "since Java 16", "since JDK 19", "on JDK 17", "in this run") preserved. Quotations from English sources stay in English with a Russian rendering in parentheses.
- Terms: `docs/glossary/ru.md`; 20 entries added for this topic (bucket, business key, consistent with equals, entity, equivalence relation, hash code, hash table, identity hash code, lazy loading, load factor, mark word, natural id, natural ordering, pattern matching, persistence context, proxy, scale, string conversion, transient, value class).

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| 1 | README.ru.md, cycles fix | ✏️ DRIFT (fixed) | "only the owning side, if any, looks at the collection" | draft: «если она вообще это делает» ("if it does at all") | now «если она есть» |
| 2 | README.ru.md, NoHashCode | 🔤 TERM (fixed) | "two identity hash codes" | draft: «хеш-кода идентичности» | glossary term «идентификационный хеш-код (identity hash code)» at first use |
| 3 | README.ru.md, Hibernate rules | 🔤 TERM (fixed) | "entities that are not transient" | draft: «не являются transient» | glossary form «transient-сущность (новая, ещё не сохранённая)» |

No open finding remains.

### ru: questions.ru.md

- Same 18 ids, option letters and order, ✅/❌ marks, checklist ids and footnote references as the canonical file (diffed); code blocks byte-identical; no `yaml` blocks. `check_questions.mjs` checks the translation next to the canonical file: 0 errors.
- Distractors keep exactly their degree of wrongness; the fixed canonical items (fixes 6–10) are translated in their fixed form.

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| 1 | `explain-hashmap-lookup` model answer | 🔤 TERM (fixed) | "identity hash codes" | draft: «хеш-коды идентичности» | now «идентификационные хеш-коды» |

No open finding remains.

## Sources consulted

1. **S1** [Java SE 21 API: java.lang.Object](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html), tier 1, accessed 2026-10-28
2. **S2** [Java SE 17 API: java.lang.Object (equals, hashCode, toString wording identical to SE 21)](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Object.html), tier 1, accessed 2026-10-28
3. **S3** [Java SE 21 API: java.util.Objects](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html), tier 1, accessed 2026-10-28
4. **S4** [Java SE 21 API: java.util.Collection](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html), tier 1, accessed 2026-10-28
5. **S5** [Java SE 21 API: java.util.Map](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html), tier 1, accessed 2026-10-28
6. **S6** [Java SE 21 API: java.util.Set](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Set.html), tier 1, accessed 2026-10-28
7. **S7** [Java SE 21 API: java.util.List](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html), tier 1, accessed 2026-10-28
8. **S8** [Java SE 21 API: java.util.HashMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html), tier 1, accessed 2026-10-28
9. **S9** [Java SE 21 API: java.util.HashSet](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html), tier 1, accessed 2026-10-28
10. **S10** [Java SE 21 API: java.util.TreeSet](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeSet.html), tier 1, accessed 2026-10-28
11. **S11** [Java SE 21 API: java.util.AbstractCollection](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/AbstractCollection.html), tier 1, accessed 2026-10-28
12. **S12** [Java SE 21 API: java.util.IdentityHashMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/IdentityHashMap.html), tier 1, accessed 2026-10-28
13. **S13** [Java SE 21 API: java.util.Arrays](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html), tier 1, accessed 2026-10-28
14. **S14** [Java SE 21 API: java.lang.Comparable](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Comparable.html), tier 1, accessed 2026-10-28
15. **S15** [Java SE 21 API: java.lang.Double](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html), tier 1, accessed 2026-10-28
16. **S16** [Java SE 21 API: java.lang.String](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html), tier 1, accessed 2026-10-28
17. **S17** [Java SE 21 API: java.lang.System](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html), tier 1, accessed 2026-10-28
18. **S18** [Java SE 21 API: java.lang.Record](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html), tier 1, accessed 2026-10-28
19. **S19** [Java SE 21 API: java.math.BigDecimal](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html), tier 1, accessed 2026-10-28
20. **S20** [Java SE 21 API: java.net.URL](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/URL.html), tier 1, accessed 2026-10-28
21. **S21** [Java SE 21 API: java.net.URI](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/URI.html), tier 1, accessed 2026-10-28
22. **S22** [JDK 21 API, module jdk.management: com.sun.management.ThreadMXBean](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html), tier 1, accessed 2026-10-28
23. **S23** [JLS SE 21, chapter 5 (§5.1.7, §5.1.11)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html), tier 1, accessed 2026-10-28
24. **S24** [JLS SE 21, chapter 8 (§8.1.1.2, §8.4.8.1, §8.4.9, §8.10, §8.10.3)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html), tier 1, accessed 2026-10-28
25. **S25** [JLS SE 21, chapter 9 (§9.6.4.4)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html), tier 1, accessed 2026-10-28
26. **S26** [JLS SE 21, chapter 10 (§10.7)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html), tier 1, accessed 2026-10-28
27. **S27** [JLS SE 21, chapter 15 (§15.12.4.2, §15.18.1, §15.20.2)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html), tier 1, accessed 2026-10-28
28. **S28** [JEP 394: Pattern Matching for instanceof (Closed / Delivered, Release 16)](https://openjdk.org/jeps/394), tier 1, accessed 2026-10-28
29. **S29** [OpenJDK jdk17u: java/util/HashMap.java](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java), tier 1, accessed 2026-10-28
30. **S30** [OpenJDK jdk17u: java/lang/String.java](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/String.java), tier 1, accessed 2026-10-28
31. **S31** [OpenJDK jdk17u: hotspot runtime/synchronizer.cpp](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/synchronizer.cpp), tier 1, accessed 2026-10-28
32. **S32** [OpenJDK jdk17u: hotspot runtime/globals.hpp](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/globals.hpp), tier 1, accessed 2026-10-28
33. **S33** [OpenJDK jdk17u: hotspot oops/markWord.hpp (supporting)](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/oops/markWord.hpp), tier 1, accessed 2026-10-28
34. **S34** [HotSpot Glossary of Terms](https://openjdk.org/groups/hotspot/docs/HotSpotGlossary.html), tier 1, accessed 2026-10-28
35. **S35** [Hibernate ORM 6.6 User Guide (docs.jboss.org redirects to docs.hibernate.org)](https://docs.hibernate.org/orm/6.6/userguide/html_single/Hibernate_User_Guide.html), tier 1, accessed 2026-10-28
36. **S36** [OWASP Cheat Sheet Series: Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html), tier 1, accessed 2026-10-28
37. **S37** [CWE-532: Insertion of Sensitive Information into Log File (CWE 4.20)](https://cwe.mitre.org/data/definitions/532.html), tier 1, accessed 2026-10-28
38. **S38** [Martin Odersky, Lex Spoon, Bill Venners: How to Write an Equality Method in Java (Artima, 2009)](https://www.artima.com/articles/how-to-write-an-equality-method-in-java), tier 2, accessed 2026-10-28
39. **S39** [Angelika Langer, Klaus Kreft: Secrets of equals(), Part 1 (Java Solutions, April 2002)](http://www.angelikalanger.com/Articles/JavaSolutions/SecretsOfEquals/Equals.html), tier 2, accessed 2026-10-28
