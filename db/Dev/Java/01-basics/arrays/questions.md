---
topic: java.basics.arrays
lang: en
schema: 1
verification:
  status: verified
  checked_at: 2026-10-26
  checked_by: [verify-content]
---

# Questions: Arrays

> Answer each question before you open **Answer**. The questions go from junior to senior level, like the lesson. Code runs on JDK 17.

## `default-values` Default values and length

What does this program print?

```java
public class Defaults {
    static int[] counts = new int[3];

    public static void main(String[] args) {
        String[] names = new String[2];
        boolean[] flags = new boolean[2];
        double[] rates = new double[1];
        counts[counts.length - 1] += 5;
        System.out.println(counts[0] + " " + counts[2] + " " + counts.length);
        System.out.println(names[1] + " " + flags[0] + " " + rates[0]);
        System.out.println(names.length + flags.length);
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
0 5 3
null false 0.0
4
```

Every array component starts with the default value of its type: `0` for `int`, `null` for `String`, `false` for `boolean`, `0.0` for `double`. This holds for every array, also one created inside a method; only local variables themselves must be assigned before use.[^jls-4-12-5] The last valid index is `length - 1`, so `counts[2]` is the component that became 5.[^jls-10-4] `names.length + flags.length` adds two `int` lengths: 2 + 2 = 4.[^jls-10-7]

```yaml
type: output
answer: |
  0 5 3
  null false 0.0
  4
points: 2
level: junior
bloom: apply
difficulty: 1
themes: [arrays]
```

</details>

## `off-by-one-loop` A loop that starts at 1

<!-- snippet -->
```java
int[] fees = {5, 10, 15};
int sum = 0;
for (int i = 1; i <= fees.length; i++) {
    sum += fees[i];
}
System.out.println(sum);
```

What happens when this code runs?

- (a) It prints `30`
- (b) It prints `25`
- (c) It throws `ArrayIndexOutOfBoundsException` when `i` is 3, and nothing is printed
- (d) It does not compile, because the loop condition compares `i` with `fees.length`

<details>
<summary>Answer</summary>

- (a) ❌ The loop skips index 0 (the 5) and then goes one step too far; it never completes normally.[^jls-10-4]
- (b) ❌ `sum` is 25 after `i = 2`, but the loop continues with `i = 3`, and that access throws before `println` is reached.[^jls-15-10-4]
- (c) ✅ Valid indexes are 0 to 2. Every access is checked at run time, and index 3 throws `ArrayIndexOutOfBoundsException` (on JDK 17: `Index 3 out of bounds for length 3`).[^jls-10-4] The fix is `for (int i = 0; i < fees.length; i++)`.
- (d) ❌ `fees.length` is an ordinary `int` field, so comparing it with `i` compiles; bounds are checked when the program runs, not by the compiler.[^jls-10-7][^jls-10-4]

```yaml
type: single
answer: c
points: 2
level: junior
bloom: apply
difficulty: 1
themes: [arrays, loops]
```

</details>

## `copy-or-alias` Three ways to "copy"

What does this program print?

```java
import java.util.Arrays;

public class Copies {
    public static void main(String[] args) {
        int[] limits = {100, 200, 300};
        int[] same = limits;
        int[] copy = limits.clone();
        int[] bigger = Arrays.copyOf(limits, 5);
        limits[0] = 1;
        same[1] = 2;
        copy[2] = 3;
        System.out.println(Arrays.toString(limits));
        System.out.println(Arrays.toString(copy));
        System.out.println(Arrays.toString(bigger));
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
[1, 2, 300]
[100, 200, 3]
[100, 200, 300, 0, 0]
```

`same = limits` copies the reference, so `same[1] = 2` changes the one array both names refer to.[^jls-10-2] `clone()` creates a new array with the same values, so later changes on either side don't affect the other.[^jls-10-7] `Arrays.copyOf(limits, 5)` creates a new array of length 5, padded with zeros, from the values at the time of the call.[^arrays-copyof]

```yaml
type: output
answer: |
  [1, 2, 300]
  [100, 200, 3]
  [100, 200, 300, 0, 0]
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [array-copying]
```

</details>

## `binary-search-miss` A key that is not there

<!-- snippet -->
```java
int[] thresholds = {10, 20, 30, 40};
int result = Arrays.binarySearch(thresholds, 25);
```

What is `result`? Answer with the number.

<details>
<summary>Answer</summary>

**Answer:** -3.

The array is sorted, as `binarySearch` requires. 25 is not in it, so the method returns `-(insertion point) - 1`. The insertion point is the index of the first element greater than the key: 30, at index 2. So the result is −2 − 1 = −3. A negative result always means "not found".[^arrays-binarysearch]

```yaml
type: numeric
answer: -3
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [arrays-utility]
```

</details>

## `print-contents` Printing an array

`int[] ids = {3, 1, 2};` Which line prints `[3, 1, 2]`?

- (a) `System.out.println(ids);`
- (b) `System.out.println(Arrays.toString(ids));`
- (c) `System.out.println(Arrays.deepToString(ids));`
- (d) `System.out.println(ids.toString());`

<details>
<summary>Answer</summary>

- (a) ❌ This prints `ids.toString()`, which arrays inherit from `Object`: the class name `[I`, `@` and the hash code in hexadecimal, such as `[I@1b6d3586`.[^jls-10-7][^object-tostring][^class-getname]
- (b) ✅ `Arrays.toString(int[])` lists the elements in square brackets, separated by `", "`.[^arrays-tostring]
- (c) ❌ `deepToString` takes an `Object[]`, and an `int[]` is not an `Object[]` (its supertypes are `Object`, `Cloneable` and `java.io.Serializable`), so this line does not compile on JDK 17: `int[] cannot be converted to Object[]`.[^arrays-deeptostring][^jls-4-10-3]
- (d) ❌ Same as (a): `Object.toString`, not the contents.[^object-tostring]

```yaml
type: single
answer: b
points: 1
level: junior
bloom: apply
difficulty: 2
themes: [arrays-utility]
```

</details>

## `explain-copying` How do you copy an array?

An interviewer asks: "How do you copy an array in Java? What is the difference between `b = a`, `a.clone()`, `Arrays.copyOf` and `System.arraycopy`?" Answer as you would in the interview, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** `b = a` does not copy anything: an array variable holds a reference, so both names refer to the same array, and a change through one is visible through the other. `a.clone()` creates a new array of the same type and length with the same component values. `Arrays.copyOf(a, n)` creates a new array of length `n`, truncating the original or padding it with default values, which is how you "grow" an array; `copyOfRange` copies a part. `System.arraycopy` copies a range into an array that already exists, and works even when source and destination are the same array and the ranges overlap. All of them are shallow: for an array of references or a 2D array, the referenced objects and the rows are shared, not copied.[^jls-10-2][^jls-10-7][^arrays-copyof][^arrays-copyofrange][^system-arraycopy]

Your answer covered:

- [i1] `b = a` copies the reference, so both variables refer to one array
- [i2] `clone()` creates a new array of the same type and length with the same values
- [i3] `Arrays.copyOf` creates a new array of a chosen length, truncated or padded with default values
- [i4] `System.arraycopy` copies a range into an existing array, including overlapping ranges in the same array
- [i5] All of them are shallow: referenced objects and rows of a 2D array are shared

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: junior
bloom: understand
difficulty: 2
pool: interview
themes: [array-copying]
```

</details>

## `nested-equality` Comparing 2D arrays

<!-- snippet -->
```java
int[][] a = {{1, 2}, {3}};
int[][] b = {{1, 2}, {3}};
```

Which expressions are `true`? Select all that apply.

- (a) `a.equals(b)`
- (b) `Arrays.equals(a, b)`
- (c) `Arrays.deepEquals(a, b)`
- (d) `Arrays.equals(a[0], b[0])`
- (e) `a[1] == b[1]`

<details>
<summary>Answer</summary>

- (a) ❌ Arrays don't override `equals`; `Object.equals` is `true` only for the same object, and `a` and `b` are two arrays.[^jls-10-7][^object-equals]
- (b) ❌ `Arrays.equals(Object[], Object[])` compares the elements with `Objects.equals`, that is with the rows' own `equals`, which is identity again: the rows of `a` and `b` are different arrays.[^arrays-equals-object][^objects-equals]
- (c) ✅ `deepEquals` compares nested arrays by content, at any depth.[^arrays-deepequals]
- (d) ✅ `a[0]` and `b[0]` are `int[]`, so this is `Arrays.equals(int[], int[])`: same length, same elements in the same order.[^arrays-equals]
- (e) ❌ Each array initializer creates new arrays, including the nested `{3}`, so `a[1]` and `b[1]` are different objects, and `==` compares references.[^jls-10-6][^jls-15-21-3]

```yaml
type: multi
answer: [c, d]
scoring: partial
points: 2
level: middle
bloom: apply
difficulty: 3
themes: [arrays-utility, reference-types]
```

</details>

## `clone-2d` Cloning a grid

What does this program print?

```java
import java.util.Arrays;

public class Rows {
    public static void main(String[] args) {
        int[][] grid = {{1, 2}, {3, 4}};
        int[][] copy = grid.clone();
        copy[0][0] = 9;
        copy[1] = new int[] {7, 7};
        System.out.println(Arrays.deepToString(grid));
        System.out.println(Arrays.deepToString(copy));
        System.out.println(grid[0] == copy[0]);
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
[[9, 2], [3, 4]]
[[9, 2], [7, 7]]
true
```

A clone of a multidimensional array creates only a new outer array; the rows are shared.[^jls-10-7] So `copy[0][0] = 9` writes into the row that `grid[0]` also refers to, and `grid[0] == copy[0]` is `true`. `copy[1] = new int[] {7, 7}` replaces a component of the new outer array only, so `grid[1]` still refers to `{3, 4}`. `deepToString` prints the rows' contents.[^arrays-deeptostring]

```yaml
type: output
answer: |
  [[9, 2], [3, 4]]
  [[9, 2], [7, 7]]
  true
points: 3
level: middle
bloom: analyze
difficulty: 3
themes: [array-copying]
```

</details>

## `array-store` An Integer array behind an Object[]

<!-- snippet -->
```java
Object[] values = new Integer[2];
values[0] = 1;
values[1] = "2";
```

What happens?

- (a) It does not compile: a `String` cannot be stored in an array of `Integer`
- (b) It compiles; the third line throws `ArrayStoreException` at run time
- (c) It compiles; the third line throws `ClassCastException` at run time
- (d) It compiles and runs; `values[1]` holds `"2"`, because the variable's type is `Object[]`

<details>
<summary>Answer</summary>

- (a) ❌ The compiler checks against the variable's type, `Object[]`, and a `String` is an `Object`. `Integer[]` can be assigned to `Object[]` because array types are covariant.[^jls-4-10-3][^jls-10-2]
- (b) ✅ Every store into an array of a reference type is checked at run time against the array's actual component type, `Integer`. A `String` is not assignment-compatible with it, so the store throws `ArrayStoreException` (`java.lang.ArrayStoreException: java.lang.String` on JDK 17).[^jls-10-5][^jvms-aastore] `values[0] = 1` works: `1` is boxed to an `Integer`.
- (c) ❌ The exception for a wrong store into an array is `ArrayStoreException`; no cast is involved.[^jls-10-5]
- (d) ❌ The array object is still an `Integer[]`; the variable's type does not change the object.[^jls-10-5]

```yaml
type: single
answer: b
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [array-covariance]
```

</details>

## `aslist-behaviour` What Arrays.asList returns

<!-- snippet -->
```java
String[] codes = {"EUR", "USD"};
List<String> list = Arrays.asList(codes);
```

Which statements are true? Select all that apply.

- (a) `list.add("GBP")` throws `UnsupportedOperationException`
- (b) After `list.set(0, "CHF")`, `codes[0]` is `"CHF"`
- (c) After `codes[1] = "JPY"`, `list.get(1)` is still `"USD"`, because `asList` copied the array
- (d) `Arrays.asList(new int[] {1, 2}).size()` is `2`
- (e) `new ArrayList<>(list)` is a list that can grow

<details>
<summary>Answer</summary>

- (a) ✅ The list has a fixed size; methods that would change the size throw `UnsupportedOperationException`.[^arrays-aslist]
- (b) ✅ The list is backed by the array: changes through the list are visible in the array.[^arrays-aslist]
- (c) ❌ Nothing is copied; changes to the array are visible in the list too, so `list.get(1)` is `"JPY"`.[^arrays-aslist]
- (d) ❌ `asList` is generic, and a type argument cannot be a primitive type, so `T` is `int[]`: the result is a `List<int[]>` with one element.[^arrays-aslist][^jls-4-5-1]
- (e) ✅ The `ArrayList` copy constructor makes an independent, resizable list.[^arraylist]

```yaml
type: multi
answer: [a, b, e]
scoring: partial
points: 2
level: middle
bloom: understand
difficulty: 3
themes: [arrays-utility, collections]
```

</details>

## `byte-array-key` A cache that never hits

A service caches accounts by the SHA-256 digest of a card token:

<!-- snippet -->
```java
Map<byte[], Account> byDigest = new HashMap<>();
byDigest.put(sha256(token), account);
// later, for the same token:
Account cached = byDigest.get(sha256(token));
```

`sha256` returns a new `byte[]` with the same 32 bytes for the same token, yet `cached` is always `null`. Why?

- (a) Arrays inherit `equals` and `hashCode` from `Object`, so another array with the same bytes is a different key
- (b) `byte` is signed, so the same digest gets a different hash code each time it is computed
- (c) `HashMap` compares array keys with `Arrays.equals`, but only for arrays of `int`
- (d) `byte[]` cannot be a type argument, so the map silently converts the key to `Object`

<details>
<summary>Answer</summary>

- (a) ✅ An array type does not override `equals` or `hashCode`; `Object.equals` is `true` only for the same object, so the lookup with a new array finds nothing.[^jls-10-7][^object-equals] Use a key with content-based `equals` and `hashCode`, for example a `String` or a small class built on `Arrays.equals` and `Arrays.hashCode`.[^arrays-hashcode]
- (b) ❌ Signed bytes change nothing here. Even with equal hash codes, `HashMap` also needs `equals` to be `true` for the keys, and for two different arrays `Object.equals` is `false`.[^jls-10-7][^object-equals]
- (c) ❌ No array type overrides `equals`, whatever its component type; `Arrays.equals` is used only if you call it.[^jls-10-7]
- (d) ❌ `byte[]` is a reference type, so it is a valid type argument, and the code compiles as written.[^jls-4-5-1][^jls-10]

```yaml
type: single
answer: a
points: 2
level: middle
bloom: analyze
difficulty: 2
themes: [arrays, reference-types]
```

</details>

## `explain-array-vs-list` Array or ArrayList?

An interviewer asks: "When would you use an array, and when an `ArrayList`?" Answer as you would in the interview, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** An array has a fixed length set at creation; an `ArrayList` is a resizable array that grows automatically, with amortized constant-time `add`. An array can hold primitives directly, while a `List` holds references, so `int` values are boxed to `Integer`, which costs an object per value. Arrays are covariant and check stores at run time (`ArrayStoreException`), while generics are invariant and checked by the compiler. Arrays use identity `equals` and `hashCode`; a `List` compares its elements in order. So I use an array for a fixed number of primitive values, large numeric data and low-level buffers, and a `List` for collections whose size changes, for values passed between components, and when I want the collections and streams APIs.[^jls-10-2][^arraylist][^jls-4-5-1][^jls-10-5][^jls-10-7][^list-equals]

Your answer covered:

- [i1] An array has a fixed length; an `ArrayList` grows, with amortized constant-time `add`
- [i2] Arrays hold primitives directly; a `List` needs boxed values
- [i3] Arrays are covariant and checked at run time; generics are invariant and checked at compile time
- [i4] Arrays compare by identity; a `List` compares its elements
- [i5] A justified choice: arrays for fixed-size or large primitive data, `List` for changing size and APIs

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: middle
bloom: evaluate
difficulty: 3
pool: interview
themes: [arrays, collections]
```

</details>

## `histogram-boxed-ids` 40 million IDs in a heap histogram

A reconciliation service on JDK 17 (64-bit, default settings, 8 GB heap) keeps 40 million transaction IDs in a `List<Long>`. `jcmd <pid> GC.class_histogram` starts like this:

```text
 num     #instances         #bytes  class name (module)
-------------------------------------------------------
   1:      40000000      960000000  java.lang.Long (java.base@17.0.11)
   2:           826      186967112  [Ljava.lang.Object; (java.base@17.0.11)
```

Which change reduces the memory for the IDs the most, while keeping every ID?

- (a) Store the IDs in a `long[]` of the right size
- (b) Call `trimToSize()` on the `ArrayList`
- (c) Store the IDs in a `Long[]` of the right size
- (d) Raise `-Xmx` to 16 GB

<details>
<summary>Answer</summary>

- (a) ✅ A `long[]` holds the values themselves: 8 bytes per ID plus one 16-byte header on this JVM, about 320 MB instead of about 1.15 GB.[^jls-10][^jls-4-12-1] The histogram shows where the 1.15 GB goes: 24 bytes per `Long` object, plus the `Object[]` of references that the `ArrayList` keeps them in.[^class-getname][^arraylist]
- (b) ❌ `trimToSize` shrinks the capacity of the internal array to the list's size;[^arraylist-trim] at best it removes spare slots from the 187 MB of `Object[]`, while the 960 MB of `Long` objects stay.
- (c) ❌ A `Long[]` still holds a reference per ID, and each reference points to a separate `Long` object.[^jls-10][^jls-5-1-7] It saves only the list's spare capacity.
- (d) ❌ A larger heap gives the same data more room; it does not make the data smaller.

```yaml
type: single
answer: a
points: 2
level: senior
bloom: evaluate
difficulty: 3
themes: [memory-footprint, boxing]
```

</details>

## `humongous-export` Pauses after a CSV export release

After a release that builds each CSV export in memory as a `byte[]` of about 3 MB, a service on JDK 17 with G1 and a 4 GB heap (2 MB regions) logs many lines like these:

```text
[gc,heap] GC(812) Humongous regions: 410->12
[gc     ] GC(812) Pause Young (Concurrent Start) (G1 Humongous Allocation) 2950M->1210M(4096M) 9.871ms
```

What is the most likely explanation?

- (a) Each export buffer is at least half a region, so it is a humongous object: allocated directly in the old generation as contiguous regions, and its allocation can start a concurrent cycle early
- (b) The export buffers are copied between survivor regions at every young collection, and this copying makes the pauses frequent
- (c) The buffers are too large for compressed oops, so the JVM turned compressed oops off and the heap filled up
- (d) Arrays larger than 1 MB are allocated outside the Java heap, and G1 pauses to free that native memory

<details>
<summary>Answer</summary>

- (a) ✅ An object of half a region or more is humongous; it is allocated in the old generation as a sequence of contiguous regions, and G1 checks the initiating heap occupancy at every humongous allocation and may start a concurrent cycle immediately. The `G1 Humongous Allocation` cause and the `Humongous regions` count are the signs. A 3 MB array also occupies two whole 2 MB regions, and the rest of the last one stays unused until the array is reclaimed.[^g1-humongous][^g1-fragmentation] Fixes: build the export in chunks or stream it, increase `-XX:G1HeapRegionSize`, or increase the heap.[^g1-fragmentation]
- (b) ❌ Humongous objects are not in the young generation and are never moved by G1 on JDK 17.[^g1-humongous]
- (c) ❌ Compressed oops depend on the heap size, not on the size of objects: they are 32-bit offsets used for heaps of up to about 32 GB.[^compressed-oops][^java-tool-oops]
- (d) ❌ Arrays are allocated from the garbage-collected heap, whatever their size.[^jvms-newarray][^g1-humongous]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 3
themes: [garbage-collection, arrays]
```

</details>

## `size-overflow` A negative array size from a request

A report endpoint allocates `new byte[rows * cols]`, where `rows` and `cols` are `int` values from the request. A request with `rows=50000&cols=50000` fails with:

```text
java.lang.NegativeArraySizeException: -1794967296
```

Which changes are correct? Select all that apply.

- (a) Check `rows` and `cols` against maximums for the use case before allocating
- (b) Compute the size with `Math.multiplyExact(rows, cols)`, so an overflow throws `ArithmeticException`
- (c) Compute the size as `(int) ((long) rows * cols)`
- (d) Catch `NegativeArraySizeException` and retry with `new byte[Math.abs(rows * cols)]`
- (e) Allocate `new byte[(long) rows * cols]`, so the size cannot overflow

<details>
<summary>Answer</summary>

- (a) ✅ Oracle's Secure Coding Guidelines say that untrusted sizes and dimensions may need checking before an allocation (Guideline 1-1). A 2.5 GB byte array is far beyond any sensible report.[^secure-1-1]
- (b) ✅ `multiplyExact` throws when the result overflows an `int`, instead of wrapping to a negative number.[^math-multiplyexact]
- (c) ❌ The multiplication is now done in `long`, but the cast back to `int` keeps the low 32 bits: it gives −1794967296 again.[^jls-5-1-3]
- (d) ❌ The overflowed product is already wrong; its absolute value, 1,794,967,296, is a different and still huge size.[^jls-4-2-2]
- (e) ❌ Array dimensions must be `int` after promotion; a `long` dimension is a compile-time error (`possible lossy conversion from long to int` with JDK 17's javac).[^jls-15-10-1]

```yaml
type: multi
answer: [a, b]
scoring: partial
points: 3
level: senior
bloom: evaluate
difficulty: 3
themes: [arrays, integer-overflow]
```

</details>

## `public-static-array` A public array of currencies

A security review flags this line in a shared payments library:

<!-- snippet -->
```java
public static final String[] ALLOWED_CURRENCIES = {"EUR", "USD", "GBP"};
```

What is the risk, and which fix addresses it?

- (a) Any code can replace elements, such as `ALLOWED_CURRENCIES[0] = "XXX"`, because `final` fixes only the reference; expose an unmodifiable `List.of(...)` or return a copy from a method
- (b) The array is constant because the field is `final`; the review is wrong, and nothing needs to change
- (c) The risk is real, and wrapping the field as `Arrays.asList(ALLOWED_CURRENCIES)` makes it read-only
- (d) `String` objects are immutable, so the array cannot change; only the naming convention is wrong

<details>
<summary>Answer</summary>

- (a) ✅ An array component is never `final`, even when the array is reached through a `final` variable.[^jls-15-10-3] The Secure Coding Guidelines name arrays as easily overlooked mutable values in `public static final` fields and recommend unmodifiable values such as `List.of(...)` there, or exposing a copy made with `clone()` or `Arrays.copyOf`.[^secure-6-10][^secure-6-12]
- (b) ❌ `final` stops the field from being assigned another array; the components can still be assigned.[^jls-15-10-3]
- (c) ❌ `Arrays.asList` returns a list backed by the array: `set` writes through, so it allows two-way modification.[^arrays-aslist][^secure-6-12]
- (d) ❌ The strings can't change, but the array's components can be made to refer to other strings.[^jls-15-10-3]

```yaml
type: single
answer: a
points: 2
level: senior
bloom: evaluate
difficulty: 2
themes: [defensive-copying, arrays]
```

</details>

## `explain-balance-memory` 50 million balances in memory

An interviewer asks: "A risk service keeps 50 million account balances in memory, on JDK 17, 64-bit, default settings, with a heap below 32 GB. Compare a `long[]`, a `Long[]` or `ArrayList<Long>`, and a `long[][]` with a one-element row per account. What would you choose, and how would you check your estimate?" Answer, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** A `long[]` holds the values themselves: 8 bytes each plus one 16-byte header, about 400 MB. A `Long[]` or `ArrayList<Long>` holds a 4-byte compressed reference per balance plus a separate `Long` object of about 24 bytes, about 1.4 GB, and an `ArrayList` adds spare capacity and copies while it grows. A `long[][]` with one-element rows is just as bad: every row is its own array with a header, 24 bytes per row plus the 4-byte reference, again about 1.4 GB. So I'd choose a `long[]` (or several, indexed by account number). A 400 MB array is a G1 humongous object, allocated as contiguous old-generation regions; chunks smaller than half a region are not humongous, at the cost of one more index calculation. I'd confirm with measurements: a class histogram (`[J` against `java.lang.Long`) or the allocation counters, because the exact sizes depend on the JVM and its settings, such as compressed oops and compact object headers.[^jls-10][^arrayoop][^compressed-oops][^jls-15-10-2][^g1-humongous][^heap-histogram][^jep519]

Your answer covered:

- [i1] `long[]`: 8 bytes per balance plus one header, about 400 MB
- [i2] `Long[]` / `ArrayList<Long>`: a reference plus a separate `Long` object per value, about 1.4 GB
- [i3] `long[][]` with tiny rows: a header per row, so as costly as boxing
- [i4] A huge single array is a G1 humongous object; chunks below half a region avoid that
- [i5] Confirm with a class histogram or allocation measurements, because sizes depend on JVM settings

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: senior
bloom: evaluate
difficulty: 4
pool: interview
themes: [memory-footprint, garbage-collection]
```

</details>

[^jls-4-2-2]: [Java Language Specification, Java SE 21, §4.2.2 Integer Operations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.2)
[^jls-4-5-1]: [Java Language Specification, Java SE 21, §4.5.1 Type Arguments of Parameterized Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.5.1)
[^jls-4-10-3]: [Java Language Specification, Java SE 21, §4.10.3 Subtyping among Array Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.10.3)
[^jls-4-12-1]: [Java Language Specification, Java SE 21, §4.12.1 Variables of Primitive Type](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.1)
[^jls-4-12-5]: [Java Language Specification, Java SE 21, §4.12.5 Initial Values of Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.5)
[^jls-5-1-3]: [Java Language Specification, Java SE 21, §5.1.3 Narrowing Primitive Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.3)
[^jls-5-1-7]: [Java Language Specification, Java SE 21, §5.1.7 Boxing Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.7)
[^jls-10]: [Java Language Specification, Java SE 21, Chapter 10 Arrays (introduction)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html)
[^jls-10-2]: [Java Language Specification, Java SE 21, §10.2 Array Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.2)
[^jls-10-4]: [Java Language Specification, Java SE 21, §10.4 Array Access](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.4)
[^jls-10-5]: [Java Language Specification, Java SE 21, §10.5 Array Store Exception](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.5)
[^jls-10-6]: [Java Language Specification, Java SE 21, §10.6 Array Initializers](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.6)
[^jls-10-7]: [Java Language Specification, Java SE 21, §10.7 Array Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.7)
[^jls-15-10-1]: [Java Language Specification, Java SE 21, §15.10.1 Array Creation Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.10.1)
[^jls-15-10-2]: [Java Language Specification, Java SE 21, §15.10.2 Run-Time Evaluation of Array Creation Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.10.2)
[^jls-15-10-3]: [Java Language Specification, Java SE 21, §15.10.3 Array Access Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.10.3)
[^jls-15-10-4]: [Java Language Specification, Java SE 21, §15.10.4 Run-Time Evaluation of Array Access Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.10.4)
[^jls-15-21-3]: [Java Language Specification, Java SE 21, §15.21.3 Reference Equality Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.3)
[^jvms-aastore]: [Java Virtual Machine Specification, Java SE 21, §6.5 `aastore`](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.aastore)
[^jvms-newarray]: [Java Virtual Machine Specification, Java SE 21, §6.5 `newarray`](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.newarray)
[^arrays-binarysearch]: [Arrays.binarySearch(int[], int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#binarySearch(int%5B%5D,int))
[^arrays-equals]: [Arrays.equals(int[], int[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#equals(int%5B%5D,int%5B%5D))
[^arrays-equals-object]: [Arrays.equals(Object[], Object[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#equals(java.lang.Object%5B%5D,java.lang.Object%5B%5D))
[^arrays-deepequals]: [Arrays.deepEquals(Object[], Object[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#deepEquals(java.lang.Object%5B%5D,java.lang.Object%5B%5D))
[^arrays-hashcode]: [Arrays.hashCode(int[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#hashCode(int%5B%5D))
[^arrays-copyof]: [Arrays.copyOf(int[], int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#copyOf(int%5B%5D,int))
[^arrays-copyofrange]: [Arrays.copyOfRange(int[], int, int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#copyOfRange(int%5B%5D,int,int))
[^arrays-aslist]: [Arrays.asList(T...) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#asList(T...))
[^arrays-tostring]: [Arrays.toString(int[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#toString(int%5B%5D))
[^arrays-deeptostring]: [Arrays.deepToString(Object[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#deepToString(java.lang.Object%5B%5D))
[^system-arraycopy]: [System.arraycopy (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html#arraycopy(java.lang.Object,int,java.lang.Object,int,int))
[^object-equals]: [Object.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#equals(java.lang.Object))
[^object-tostring]: [Object.toString() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#toString())
[^objects-equals]: [Objects.equals(Object, Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#equals(java.lang.Object,java.lang.Object))
[^class-getname]: [Class.getName() (Java SE 21 API): names of array classes](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html#getName())
[^math-multiplyexact]: [Math.multiplyExact(int, int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#multiplyExact(int,int))
[^arraylist]: [ArrayList (Java SE 21 API): class description and constructors](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html)
[^arraylist-trim]: [ArrayList.trimToSize() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html#trimToSize())
[^list-equals]: [List.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#equals(java.lang.Object))
[^compressed-oops]: [Java Virtual Machine Guide, Release 17: Compressed Ordinary Object Pointer](https://docs.oracle.com/en/java/javase/17/vm/java-hotspot-virtual-machine-performance-enhancements.html#GUID-932AD393-1C8C-4E50-8074-F81AD6FB2444)
[^java-tool-oops]: [JDK 17 Tool Specifications: java, Advanced Runtime Options (`-XX:-UseCompressedOops`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-runtime-options-for-java)
[^g1-humongous]: [GC Tuning Guide, Release 17: G1, Humongous Objects](https://docs.oracle.com/en/java/javase/17/gctuning/garbage-first-g1-garbage-collector1.html#GUID-D74F3CC7-CC9F-45B5-B03D-510AEEAC2DAC)
[^g1-fragmentation]: [GC Tuning Guide, Release 17: G1 Tuning, Observing Full Garbage Collections and Humongous Object Fragmentation](https://docs.oracle.com/en/java/javase/17/gctuning/garbage-first-garbage-collector-tuning.html#GUID-2428DA90-B93D-48E6-B336-A849ADF1C552)
[^heap-histogram]: [Troubleshooting Guide, Release 17: Heap Histograms](https://docs.oracle.com/en/java/javase/17/troubleshoot/troubleshooting-memory-leaks.html#GUID-93A2C2F1-C22C-4E76-83B8-785D3DD869E9)
[^secure-1-1]: [Secure Coding Guidelines for Java SE, Guideline 1-1 / DOS-1](https://www.oracle.com/java/technologies/javase/seccodeguide.html#1-1)
[^secure-6-10]: [Secure Coding Guidelines for Java SE, Guideline 6-10 / MUTABLE-10](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6-10)
[^secure-6-12]: [Secure Coding Guidelines for Java SE, Guideline 6-12 / MUTABLE-12](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6-12)
[^arrayoop]: [OpenJDK jdk17u, `arrayOop.hpp`: layout of array objects](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/oops/arrayOop.hpp)
[^jep519]: [JEP 519: Compact Object Headers (JDK 25)](https://openjdk.org/jeps/519)
