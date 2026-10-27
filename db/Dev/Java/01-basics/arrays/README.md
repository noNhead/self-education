---
id: java.basics.arrays
title: "Arrays"
lang: en
track: Dev/Java
module: 01-basics
order: 50
level: junior
levels: [junior, middle, senior]
interview_relevance: high
optional: false
outcomes:
  junior:
    - "Create, iterate and copy arrays, and explain default values and ArrayIndexOutOfBoundsException"
    - "Sort, search, compare and print arrays with java.util.Arrays"
  middle:
    - "Explain multi-dimensional and jagged arrays, shallow copies and why equals and hashCode of an array compare identity"
    - "Predict ArrayStoreException from array covariance and the pitfalls of Arrays.asList"
    - "Choose between an array and a List"
  senior:
    - "Estimate the memory cost of primitive arrays, reference arrays and boxed lists, and find large arrays in a heap histogram"
    - "Diagnose array failures in production: huge or overflowing sizes, G1 humongous allocations and unsafe sharing between threads"
    - "Protect internal arrays with defensive copies and clear sensitive data after use"
prerequisites:
  - java.basics.variables-and-types
  - java.basics.operators-and-control-flow
tags: [arrays, java-util-arrays, copying, covariance, memory]
applies_to: "Java SE 17+ (examples run on JDK 17 HotSpot, 64-bit, default settings; changes in later JDKs are noted)"
estimated_minutes: 35
sources:
  - id: jls-21-ch4
    title: "The Java Language Specification, Java SE 21: Chapter 4, Types, Values, and Variables"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html
    tier: 1
  - id: jls-21-ch5
    title: "The Java Language Specification, Java SE 21: Chapter 5, Conversions and Contexts"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html
    tier: 1
  - id: jls-21-ch8
    title: "The Java Language Specification, Java SE 21: Chapter 8, Classes"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html
    tier: 1
  - id: jls-21-ch10
    title: "The Java Language Specification, Java SE 21: Chapter 10, Arrays"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html
    tier: 1
  - id: jls-21-ch14
    title: "The Java Language Specification, Java SE 21: Chapter 14, Blocks, Statements, and Patterns"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html
    tier: 1
  - id: jls-21-ch15
    title: "The Java Language Specification, Java SE 21: Chapter 15, Expressions"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html
    tier: 1
  - id: jvms-21-ch2
    title: "The Java Virtual Machine Specification, Java SE 21: Chapter 2, The Structure of the Java Virtual Machine"
    url: https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html
    tier: 1
  - id: jvms-21-ch6
    title: "The Java Virtual Machine Specification, Java SE 21: Chapter 6, The Java Virtual Machine Instruction Set"
    url: https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html
    tier: 1
  - id: jdk21-api-arrays
    title: "Java SE 21 API: java.util.Arrays"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html
    tier: 1
  - id: jdk21-api-system
    title: "Java SE 21 API: java.lang.System"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html
    tier: 1
  - id: jdk21-api-object
    title: "Java SE 21 API: java.lang.Object"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html
    tier: 1
  - id: jdk21-api-lang
    title: "Java SE 21 API: Class, Record, String, Integer, Math (java.lang)"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/package-summary.html
    tier: 1
  - id: jdk21-api-collections
    title: "Java SE 21 API: List, ArrayList, Collection, Comparator, Objects (java.util)"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/package-summary.html
    tier: 1
  - id: jdk21-api-atomic
    title: "Java SE 21 API: java.util.concurrent.atomic"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/package-summary.html
    tier: 1
  - id: jdk8-api-atomic
    title: "Java SE 8 API: java.util.concurrent.atomic"
    url: https://docs.oracle.com/javase/8/docs/api/java/util/concurrent/atomic/package-summary.html
    tier: 1
  - id: jdk21-api-methodhandles
    title: "Java SE 21 API: MethodHandles.arrayElementVarHandle"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/MethodHandles.html
    tier: 1
  - id: jdk21-api-threadmxbean
    title: "Java SE 21 API: com.sun.management.ThreadMXBean"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html
    tier: 1
  - id: jdk17-java-tool
    title: "JDK 17 Tool Specifications: java"
    url: https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html
    tier: 1
  - id: jdk17-jcmd-tool
    title: "JDK 17 Tool Specifications: jcmd"
    url: https://docs.oracle.com/en/java/javase/17/docs/specs/man/jcmd.html
    tier: 1
  - id: jdk17-vm-guide
    title: "Java Virtual Machine Guide, Release 17: Java HotSpot Virtual Machine Performance Enhancements"
    url: https://docs.oracle.com/en/java/javase/17/vm/java-hotspot-virtual-machine-performance-enhancements.html
    tier: 1
  - id: jdk17-gc-g1
    title: "HotSpot Virtual Machine Garbage Collection Tuning Guide, Release 17: Garbage-First (G1) Garbage Collector"
    url: https://docs.oracle.com/en/java/javase/17/gctuning/garbage-first-g1-garbage-collector1.html
    tier: 1
  - id: jdk17-gc-g1-tuning
    title: "HotSpot Virtual Machine Garbage Collection Tuning Guide, Release 17: Garbage-First Garbage Collector Tuning"
    url: https://docs.oracle.com/en/java/javase/17/gctuning/garbage-first-garbage-collector-tuning.html
    tier: 1
  - id: jdk25-gc-g1
    title: "HotSpot Virtual Machine Garbage Collection Tuning Guide, Release 25: Garbage-First (G1) Garbage Collector"
    url: https://docs.oracle.com/en/java/javase/25/gctuning/garbage-first-g1-garbage-collector1.html
    tier: 1
  - id: jdk17-troubleshooting
    title: "Java Platform, Standard Edition Troubleshooting Guide, Release 17: Troubleshoot Memory Leaks"
    url: https://docs.oracle.com/en/java/javase/17/troubleshoot/troubleshooting-memory-leaks.html
    tier: 1
  - id: jdk17-jca
    title: "Java Security Developer's Guide, Release 17: Java Cryptography Architecture (JCA) Reference Guide"
    url: https://docs.oracle.com/en/java/javase/17/security/java-cryptography-architecture-jca-reference-guide.html
    tier: 1
  - id: secure-coding
    title: "Secure Coding Guidelines for Java SE (Oracle), document version 11.0"
    url: https://www.oracle.com/java/technologies/javase/seccodeguide.html
    tier: 1
  - id: jdk17u-arrayoop
    title: "OpenJDK jdk17u source: src/hotspot/share/oops/arrayOop.hpp"
    url: https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/oops/arrayOop.hpp
    tier: 1
  - id: jdk17u-arrayssupport
    title: "OpenJDK jdk17u source: jdk/internal/util/ArraysSupport.java"
    url: https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/jdk/internal/util/ArraysSupport.java
    tier: 1
  - id: jep-450
    title: "JEP 450: Compact Object Headers (Experimental)"
    url: https://openjdk.org/jeps/450
    tier: 1
  - id: jep-519
    title: "JEP 519: Compact Object Headers"
    url: https://openjdk.org/jeps/519
    tier: 1
  - id: jep-534
    title: "JEP 534: Compact Object Headers by Default"
    url: https://openjdk.org/jeps/534
    tier: 1
verification:
  status: verified
  checked_at: 2026-10-26
  checked_by: [verify-content]
---

# Arrays

> **Why it matters:** arrays are the lowest-level container in Java: `main` receives one, `ArrayList` and `String` keep their data in one, and so does every byte buffer, batch of amounts or matrix of rates.[^java-tool-main][^arraylist][^compact-strings] A junior uses them daily and is asked about bounds, copying and `Arrays` utilities in interviews. A middle developer needs to know why `equals` on arrays compares identity, why `Arrays.asList` refuses `add`, and when an array beats a `List`. A senior engineer meets arrays in heap histograms, in G1 logs about humongous allocations and in security reviews of mutable state.

## TL;DR

- An array is an object with a fixed number of components of one type, indexed from 0 to `length - 1`. Its length is set when it is created and never changes; components start with default values (`0`, `false`, `null`).[^jls-10][^jls-10-2][^jls-4-12-5]
- Every access is checked at run time: a bad index throws `ArrayIndexOutOfBoundsException`, a negative size `NegativeArraySizeException`.[^jls-10-4][^jls-15-10-2]
- `=` copies the reference, not the array. `clone()`, `Arrays.copyOf` and `System.arraycopy` copy components, and all of them are **shallow**: in a 2D array the rows are shared.[^jls-10-7][^arrays-copyof][^system-arraycopy]
- Arrays inherit `equals`, `hashCode` and `toString` from `Object`, so they compare and hash by identity; use `Arrays.equals`, `Arrays.deepEquals`, `Arrays.hashCode` and `Arrays.toString`.[^jls-10-7][^object-equals][^arrays-equals]
- Arrays are covariant: a `String[]` can be assigned to an `Object[]`, and storing a wrong type is caught only at run time with `ArrayStoreException`. Generics are checked at compile time instead.[^jls-4-10-3][^jls-10-5]
- On 64-bit HotSpot JDK 17 with default settings, an array is a 16-byte header plus its components, `boolean` takes a byte per element, and each row of a 2D array is a separate object. Large arrays can become G1 humongous objects.[^arrayoop][^jvms-2-3-4][^g1-humongous]

## Junior: creating, using and copying arrays

### What an array is

An array is an object that contains a number of variables, its **components**, all of the same type, the **component type**. If an array has *n* components, *n* is its **length**, and the components are numbered from 0 to *n* − 1. An array may be empty (length 0). Arrays are created at run time and can be assigned to a variable of type `Object`.[^jls-10]

Three facts follow from the specification:

- A variable of an array type holds a **reference** to an array. Declaring `long[] amounts;` creates only the variable, not an array.[^jls-10-2]
- **The length is fixed.** Once an array is created, its length never changes. To get a longer array, you create a new one and copy.[^jls-10-2] The length is available as the `final` field `length`.[^jls-10-3]
- **Components start with default values**, like fields: `0` for numeric types, `false` for `boolean`, `'\u0000'` for `char` and `null` for reference types.[^jls-4-12-5]

```java title="Basics.java"
import java.util.Arrays;

public class Basics {
    public static void main(String[] args) {
        long[] amounts = new long[3];              // three components, all 0
        boolean[] flags = new boolean[2];          // false, false
        String[] currencies = new String[2];       // null, null
        int[] limits = {100, 250, 500};            // array initializer

        amounts[0] = 1_250;
        amounts[2] = amounts[0] * 2;
        System.out.println(amounts.length + " " + limits.length);
        System.out.println(Arrays.toString(amounts));
        System.out.println(Arrays.toString(flags) + " " + Arrays.toString(currencies));

        long total = 0;
        for (int i = 0; i < amounts.length; i++) {
            total += amounts[i];
        }
        for (int limit : limits) {                 // enhanced for: read each value
            System.out.print(limit + " ");
        }
        System.out.println("total=" + total);
        System.out.println(limits.toString().startsWith("[I@"));
    }
}
```

Output:

```text
3 3
[1250, 0, 2500]
[false, false] [null, null]
100 250 500 total=3750
true
```

- `new long[3]` is an **array creation expression**; `{100, 250, 500}` is an **array initializer**, which creates an array whose length is the number of values and fills it from left to right.[^jls-15-10-1][^jls-10-6]
- `Arrays.toString` prints the elements in square brackets, separated by `", "`.[^arrays-tostring] Printing the array itself prints something like `[I@1b6d3586`: arrays inherit `toString` from `Object`, which returns the class name, `@` and the hash code in hexadecimal, and the class name of an `int[]` is `[I`.[^jls-10-7][^object-tostring][^class-getname] The hash part differs from run to run, which is why the program only checks the prefix.

### Declaring and initializing

The usual form puts the brackets on the type: `int[] limits`. The C-style form `int limits[]` is also allowed, and the two can be mixed (`int[] a, b[];` makes `b` an `int[][]`), but the JLS says it does not recommend this "mixed notation".[^jls-10-2]

An array initializer on its own may appear only in a declaration. Elsewhere, write an array creation expression with an initializer:[^jls-10-6][^jls-15-10-1]

<!-- snippet -->
```java
int[] limits;
limits = {1, 2, 3};               // compile-time error
limits = new int[] {1, 2, 3};     // fine
limits = new int[3] {1, 2, 3};    // compile-time error: size and values together
```

JDK 17's javac reports the second line as `illegal start of expression` and the last one as `array creation with both dimension expression and initialization is illegal`.

### Indexes and bounds

All arrays are 0-origin, and every access is checked at run time: an index below 0 or at least `length` throws `ArrayIndexOutOfBoundsException`.[^jls-10-4] An index must be an `int` (a `byte`, `short` or `char` is promoted to `int`); a `long` index is a compile-time error.[^jls-10-4] Creating an array with a negative length throws `NegativeArraySizeException`,[^jls-15-10-2] and accessing an array through a `null` reference throws `NullPointerException`.[^jls-15-10-4]

```java title="Bounds.java"
public class Bounds {
    static int[] missing;   // a field: null by default

    public static void main(String[] args) {
        int[] fees = {10, 20, 30};
        try {
            for (int i = 0; i <= fees.length; i++) {   // bug: <= instead of <
                System.out.println(fees[i]);
            }
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println(e.getMessage());
        }
        try {
            int size = -1;
            int[] buffer = new int[size];
        } catch (NegativeArraySizeException e) {
            System.out.println("NegativeArraySizeException: " + e.getMessage());
        }
        try {
            System.out.println(missing.length);
        } catch (NullPointerException e) {
            System.out.println(e.getMessage());
        }
        int[] empty = new int[0];
        System.out.println(empty.length);
    }
}
```

Output on JDK 17:

```text
10
20
30
Index 3 out of bounds for length 3
NegativeArraySizeException: -1
Cannot read the array length because "Bounds.missing" is null
0
```

The `<=` in the loop condition is the classic off-by-one error: the last valid index is `length - 1`. An empty array is a normal object with length 0,[^jls-10] so returning `new int[0]` instead of `null` spares callers a `null` check.

### Loops, varargs and main

There are two ways to visit every component. The basic `for` loop has the index and can write to the array. The enhanced `for` loop copies each component into a new local variable on every iteration, so assigning to that variable does not change the array.[^jls-14-14-2]

```java title="Loops.java"
import java.util.Arrays;

public class Loops {
    static long sum(long... amounts) {          // varargs: amounts is a long[]
        long total = 0;
        for (long a : amounts) {
            total += a;
        }
        return total;
    }

    public static void main(String[] args) {
        long[] fees = {5, 10, 15};
        for (long fee : fees) {
            fee = 0;                            // changes the loop variable only
        }
        System.out.println(Arrays.toString(fees));
        for (int i = 0; i < fees.length; i++) {
            fees[i] = fees[i] * 2;              // the index form can write
        }
        System.out.println(Arrays.toString(fees));
        System.out.println(sum(1, 2, 3) + " " + sum(fees) + " " + sum());
        System.out.println(args.length);        // no command-line arguments
    }
}
```

Output (run without arguments):

```text
[5, 10, 15]
[10, 20, 30]
6 60 0
0
```

- A **variable arity** parameter `long... amounts` has an array type, `long[]`. The extra arguments of a call are stored in a new array, and you can also pass an existing array.[^jls-8-4-1] Overloading and the rest of parameter passing are in [Methods](../methods/).
- `main` takes a `String[]`: the `java` launcher passes the arguments that follow the class name in it.[^java-tool-main]

### Copying an array

Assignment copies the **reference**: after `int[] alias = original;` both variables refer to the same array.[^jls-10-2] To copy the components, use one of these:

| Method | Result |
|--------|--------|
| `a.clone()` | A new array of the same type and length with the same component values[^jls-10-7] |
| `Arrays.copyOf(a, n)` | A new array of length `n`: truncated, or padded with default values (`0`, `false`, `null`)[^arrays-copyof] |
| `Arrays.copyOfRange(a, from, to)` | A new array with the components from index `from` (inclusive) to `to` (exclusive)[^arrays-copyofrange] |
| `System.arraycopy(src, srcPos, dest, destPos, n)` | Copies `n` components into an **existing** array; works even when `src` and `dest` are the same array and the ranges overlap[^system-arraycopy] |

```java title="Copying.java"
import java.util.Arrays;

public class Copying {
    public static void main(String[] args) {
        int[] original = {1, 2, 3, 4, 5};
        int[] alias = original;                        // same array
        int[] cloned = original.clone();               // new array, same values
        int[] longer = Arrays.copyOf(original, 7);     // padded with 0
        int[] shorter = Arrays.copyOf(original, 2);    // truncated
        int[] middle = Arrays.copyOfRange(original, 1, 4);

        original[0] = 99;
        System.out.println(alias[0] + " " + cloned[0]);
        System.out.println(Arrays.toString(longer) + " " + Arrays.toString(shorter));
        System.out.println(Arrays.toString(middle));

        int[] queue = {1, 2, 3, 4, 5};
        System.arraycopy(queue, 0, queue, 1, 4);       // shift right by one, overlapping
        System.out.println(Arrays.toString(queue));
        System.out.println((alias == original) + " " + (cloned == original));
    }
}
```

Output:

```text
99 1
[1, 2, 3, 4, 5, 0, 0] [1, 2]
[2, 3, 4]
[1, 1, 2, 3, 4]
true false
```

`System.arraycopy` behaves as if the source range were first copied to a temporary array, which is why the overlapping shift gives `[1, 1, 2, 3, 4]` and not `[1, 1, 1, 1, 1]`.[^system-arraycopy] `==` on arrays compares references, like on any objects: the clone is a different array.[^jls-10-7]

### Sorting, searching and comparing with java.util.Arrays

The class `java.util.Arrays` holds static methods for arrays: sorting, searching, comparing, filling and converting to strings and lists. Its methods throw `NullPointerException` if the array reference is `null`, except where noted.[^arrays-api]

```java title="Utilities.java"
import java.util.Arrays;

public class Utilities {
    public static void main(String[] args) {
        int[] amounts = {500, 120, 980, 120, 45};
        Arrays.sort(amounts);                           // ascending, in place
        System.out.println(Arrays.toString(amounts));

        System.out.println(Arrays.binarySearch(amounts, 980));   // found: its index
        System.out.println(Arrays.binarySearch(amounts, 300));   // not found: negative

        int[] copy = {45, 120, 120, 500, 980};
        System.out.println(amounts == copy);                     // two different arrays
        System.out.println(amounts.equals(copy));                // still identity
        System.out.println(Arrays.equals(amounts, copy));        // same elements, same order

        int[] retries = new int[4];
        Arrays.fill(retries, 3);
        System.out.println(Arrays.toString(retries));

        String[] codes = {"USD", "eur", "CHF"};
        Arrays.sort(codes);                                      // natural order of String
        System.out.println(Arrays.toString(codes));
        Arrays.sort(codes, String.CASE_INSENSITIVE_ORDER);
        System.out.println(Arrays.toString(codes));
    }
}
```

Output:

```text
[45, 120, 120, 500, 980]
4
-4
false
false
true
[3, 3, 3, 3]
[CHF, USD, eur]
[CHF, eur, USD]
```

- `Arrays.sort(int[])` sorts in place into ascending numerical order.[^arrays-sort-int] `Arrays.sort(Object[])` uses the natural ordering of the elements,[^arrays-sort-object] which for `String` compares the Unicode values of the characters, so `"USD"` comes before `"eur"`.[^string-compareto] An overload takes a `Comparator`.[^arrays-sort-comparator]
- `Arrays.binarySearch` requires a **sorted** array; on an unsorted one the result is undefined. It returns the index of the key if found, otherwise `-(insertion point) - 1`, which is always negative. Here 300 would be inserted at index 3, so the result is −4. With duplicates, there is no guarantee which one is found.[^arrays-binarysearch]
- `Arrays.equals` is `true` when both arrays have the same length and equal elements in the same order (or both are `null`).[^arrays-equals] `amounts.equals(copy)` is `Object.equals`, which is `true` only for the same object.[^jls-10-7][^object-equals]
- `Arrays.fill` assigns one value to every element.[^arrays-fill]

How these algorithms work and how to use binary search in interview problems is the subject of [Sorting and binary search](../../04-algorithms/sorting-and-searching/).

## Middle: how arrays behave as objects

### Multi-dimensional and jagged arrays

Java has no rectangular matrix type. An `int[][]` is an array whose components are references to `int[]` arrays, the **rows**.[^jls-10] `new int[2][3]` creates the outer array and two rows of three `int`s; it behaves like creating the outer array and then each row in a loop. Rows don't have to have the same length, and `new int[3][]` creates only the outer array, whose components are `null`.[^jls-15-10-2]

The diagram shows `int[][] matrix = new int[2][3]` after `matrix.clone()`: the clone is a new outer array, but its components refer to the same two rows.[^jls-10-7]

```mermaid
flowchart LR
  matrix["matrix: int[][]"] --> outer1["outer array (length 2)"]
  copy["copy = matrix.clone()"] --> outer2["new outer array (length 2)"]
  outer1 -->|"[0]"| row0["row int[3]"]
  outer1 -->|"[1]"| row1["row int[3]"]
  outer2 -->|"[0]"| row0
  outer2 -->|"[1]"| row1
```

```java title="Grid.java"
import java.util.Arrays;

public class Grid {
    public static void main(String[] args) {
        int[][] matrix = new int[2][3];                 // 2 rows of 3 ints
        matrix[1][2] = 7;
        System.out.println(Arrays.deepToString(matrix));
        System.out.println(matrix.length + " " + matrix[0].length);

        int[][] jagged = new int[3][];                  // rows not created yet
        System.out.println(Arrays.toString(jagged));
        for (int i = 0; i < jagged.length; i++) {
            jagged[i] = new int[i + 1];                 // rows of different lengths
        }
        System.out.println(Arrays.deepToString(jagged));

        int[][] copy = matrix.clone();                  // shallow: rows are shared
        copy[1][2] = 42;
        System.out.println(matrix[1][2] + " " + (copy[1] == matrix[1]));

        int[][] deep = new int[matrix.length][];
        for (int i = 0; i < matrix.length; i++) {
            deep[i] = matrix[i].clone();                // copy each row
        }
        deep[1][2] = 0;
        System.out.println(matrix[1][2]);

        int[][] shared = new int[3][];
        Arrays.fill(shared, new int[2]);                // ONE row, three references
        shared[0][0] = 5;
        System.out.println(Arrays.deepToString(shared));
    }
}
```

Output:

```text
[[0, 0, 0], [0, 0, 7]]
2 3
[null, null, null]
[[0], [0, 0], [0, 0, 0]]
42 true
42
[[5, 0], [5, 0], [5, 0]]
```

- `Arrays.deepToString` prints nested arrays by content;[^arrays-deeptostring] `Arrays.toString` on a 2D array prints the rows with `Object.toString`, as `[I@…`.[^arrays-tostring-object]
- **Copies are shallow.** A clone of a multidimensional array creates a single new array, and the subarrays are shared.[^jls-10-7] `Arrays.copyOf` and `System.arraycopy` copy references the same way.[^arrays-copyof-ref][^system-arraycopy] A deep copy copies each row, as the loop does.
- `Arrays.fill(Object[], value)` stores the same reference in every component.[^arrays-fill-object] Filling the outer array with `new int[2]` creates one row and makes all three components refer to it.

### equals, hashCode and toString of an array

An array type has the `length` field, a public `clone` method and all the members inherited from `Object`; it does not override `equals`, `hashCode` or `toString`.[^jls-10-7] So `Object.equals` makes two arrays equal only if they are the same object,[^object-equals] and the hash code is not based on the content. That breaks every structure that relies on `equals` and `hashCode`:

```java title="Equality.java"
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class Equality {
    record Signature(byte[] bytes) {}

    public static void main(String[] args) {
        int[][] a = {{1, 2}, {3}};
        int[][] b = {{1, 2}, {3}};
        System.out.println(Arrays.equals(a, b));        // compares rows with equals: identity
        System.out.println(Arrays.deepEquals(a, b));    // compares rows by content

        Map<int[], String> byKey = new HashMap<>();
        byKey.put(new int[] {4, 2}, "found");
        System.out.println(byKey.get(new int[] {4, 2})); // another array: another identity

        Map<List<Integer>, String> byList = new HashMap<>();
        byList.put(List.of(4, 2), "found");
        System.out.println(byList.get(List.of(4, 2)));

        System.out.println(Arrays.hashCode(new int[] {4, 2}) == Arrays.hashCode(new int[] {4, 2}));

        Signature s1 = new Signature(new byte[] {1, 2});
        Signature s2 = new Signature(new byte[] {1, 2});
        System.out.println(s1.equals(s2));              // record equals uses Objects.equals
    }
}
```

Output:

```text
false
true
null
found
true
false
```

- `Arrays.equals(Object[], Object[])` compares elements with `Objects.equals`, so for a 2D array it compares the rows by identity. `Arrays.deepEquals` compares nested arrays by content, at any depth.[^arrays-equals-object][^arrays-deepequals]
- An array is a poor `HashMap` key or `HashSet` element: a different array with the same values is a different key. Use a `List` (whose `equals` compares elements) or a class with its own `equals` and `hashCode`. `Arrays.hashCode` computes a hash from the content, consistent with `Arrays.equals`.[^arrays-hashcode]
- A record compares reference components with `Objects.equals`,[^record-equals] which calls the component's own `equals`,[^objects-equals] so a record with an array component compares that array by identity. To compare such a record by content, it needs its own `equals` and `hashCode` built on `Arrays.equals` and `Arrays.hashCode`. Records are covered in [Records, enums and sealed types](../../02-oop/records-enums-sealed/), and `equals` and `hashCode` in general in [equals(), hashCode() and toString()](../../02-oop/equals-hashcode-tostring/).

### Sorting in more detail

| Method | Algorithm (implementation note) | Guarantees |
|--------|---------------------------------|------------|
| `Arrays.sort(int[])` and the other primitive overloads | Dual-Pivot Quicksort, O(n log n) on all data sets[^arrays-sort-int] | Ascending numerical order |
| `Arrays.sort(Object[])`, `Arrays.sort(T[], Comparator)` | A stable, adaptive, iterative mergesort adapted from TimSort[^arrays-sort-object] | **Stable**: equal elements are not reordered[^arrays-sort-comparator] |

The `Arrays` documentation says the algorithm descriptions are implementation notes, not part of the specification: another implementation may use a different algorithm, but `sort(Object[])` has to be stable.[^arrays-api] Three consequences are visible in this program:

```java title="Sorting.java"
import java.util.Arrays;
import java.util.Comparator;

public class Sorting {
    record Payment(String id, int priority) {}

    public static void main(String[] args) {
        double[] rates = {1.5, Double.NaN, 0.0, -0.0, -2.0};
        Arrays.sort(rates);                          // total order of Double.compareTo
        System.out.println(Arrays.toString(rates));

        Payment[] queue = {
            new Payment("p1", 2), new Payment("p2", 1),
            new Payment("p3", 2), new Payment("p4", 1)
        };
        Arrays.sort(queue, Comparator.comparingInt(Payment::priority));
        System.out.println(Arrays.stream(queue).map(Payment::id).toList());

        Integer[] deltas = {Integer.MIN_VALUE, 1, -1};
        Arrays.sort(deltas, (x, y) -> x - y);        // bug: x - y overflows
        System.out.println(Arrays.toString(deltas));
        Arrays.sort(deltas, Integer::compare);
        System.out.println(Arrays.toString(deltas));
    }
}
```

Output on JDK 17:

```text
[-2.0, -0.0, 0.0, 1.5, NaN]
[p2, p4, p1, p3]
[-1, 1, -2147483648]
[-2147483648, -1, 1]
```

- `Arrays.sort(double[])` uses the total order of `Double.compareTo`: `-0.0` sorts before `0.0`, and NaN after every other value.[^arrays-sort-double]
- Sorting the payments by priority keeps `p2` before `p4` and `p1` before `p3`, the order they had: the object sort is stable.[^arrays-sort-comparator]
- `(x, y) -> x - y` is a broken comparator. `Integer.MIN_VALUE - 1` overflows to a large positive number,[^jls-4-2-2] so it claims that `MIN_VALUE` is greater than 1, which breaks the contract's transitivity requirement.[^comparator-compare] The sort silently produces a wrong order. `Integer.compare` compares numerically without subtraction.[^integer-compare] When a sort detects a contract violation it may throw `IllegalArgumentException`, but the documentation marks that exception as optional.[^arrays-sort-comparator]

### Covariance and ArrayStoreException

Array types are **covariant**: if `S` is a subtype of `T` (both reference types), then `S[]` is a subtype of `T[]`, and every array type is a subtype of `Object`, `Cloneable` and `java.io.Serializable`.[^jls-4-10-3] So a `String[]` can be assigned to an `Object[]` variable. The compiler then allows storing any object, and the JVM checks every store into a reference array at run time: if the value's type is not assignment-compatible with the actual component type, the store throws `ArrayStoreException`.[^jls-10-5][^jvms-aastore]

```java title="Covariance.java"
public class Covariance {
    public static void main(String[] args) {
        String[] currencies = {"EUR", "USD"};
        Object[] objects = currencies;          // compiles: String[] is a subtype of Object[]
        System.out.println(objects.getClass().getName());
        try {
            objects[0] = 42;                    // compiles, but the array is a String[]
        } catch (ArrayStoreException e) {
            System.out.println(e);
        }
        objects[1] = "CHF";                     // a String is fine
        System.out.println(currencies[0] + " " + currencies[1]);
    }
}
```

Output:

```text
[Ljava.lang.String;
java.lang.ArrayStoreException: java.lang.Integer
EUR CHF
```

Generic types are not covariant: `List<Object> objects = new ArrayList<String>();` does not compile (`incompatible types: List<String> cannot be converted to List<Object>` with JDK 17's javac), so the same mistake is caught at compile time. This is also why `new T[10]` and `new List<String>[3]` are compile-time errors: the run-time store check needs a reifiable component type.[^jls-10-5][^jls-15-10-1] The reasons and the workarounds are in [Generics](../../03-core-apis/generics/).

### Arrays.asList and List.of

`Arrays.asList` returns a **fixed-size list backed by the array**: changes to the array show up in the list and the other way round, and methods that would change the size throw `UnsupportedOperationException`.[^arrays-aslist] `List.of` returns an **unmodifiable** list: elements cannot be added, removed or replaced.[^list-unmodifiable]

```java title="AsList.java"
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class AsList {
    public static void main(String[] args) {
        String[] codes = {"EUR", "USD", "GBP"};
        List<String> view = Arrays.asList(codes);      // a view backed by the array
        view.set(0, "CHF");                            // writes through to the array
        codes[1] = "JPY";                              // and the other way round
        System.out.println(view + " " + Arrays.toString(codes));
        try {
            view.add("SEK");                           // would change the size
        } catch (UnsupportedOperationException e) {
            System.out.println("add: " + e.getClass().getSimpleName());
        }

        int[] ids = {7, 8, 9};
        List<int[]> wrapped = Arrays.asList(ids);      // T is int[], not Integer
        System.out.println(wrapped.size());

        List<String> snapshot = List.of(codes);        // unmodifiable, not backed by codes
        codes[2] = "NOK";
        System.out.println(snapshot);

        List<String> growable = new ArrayList<>(Arrays.asList(codes));
        growable.add("SEK");
        System.out.println(growable);
    }
}
```

Output:

```text
[CHF, JPY, GBP] [CHF, JPY, GBP]
add: UnsupportedOperationException
1
[CHF, JPY, GBP]
[CHF, JPY, NOK, SEK]
```

- `Arrays.asList(T... a)` is generic, and a type argument cannot be a primitive type, so an `int[]` becomes the single element of a `List<int[]>`.[^arrays-aslist][^jls-4-5-1] To get a list of numbers, start from an `Integer[]` or box the values.
- `List.of(array)` uses the array's elements as the list's elements;[^list-of] because the list is unmodifiable, a later change to the array does not reach it.[^list-unmodifiable]
- For a list you can grow, copy into an `ArrayList`. The other direction is `list.toArray(new String[0])`, which returns an array with the runtime type of the argument.[^collection-toarray]

### Arrays or ArrayList?

`ArrayList` is a resizable-array implementation of `List`: it keeps the elements in an internal array and grows it automatically.[^arraylist] The table compares the two:

| | Array | `ArrayList<E>` |
|--|-------|----------------|
| Size | Fixed at creation[^jls-10-2] | Grows; adding an element has constant amortized time cost[^arraylist] |
| Element types | Primitives or references[^jls-10-1] | References only, so `int` values are boxed to `Integer`[^jls-4-5-1] |
| Type check of stores | At run time (`ArrayStoreException`)[^jls-10-5] | At compile time (generics are invariant) |
| `equals` / `hashCode` | Identity (`Object`)[^jls-10-7] | By elements, in order[^list-equals] |
| Syntax | `a[i]`, `a.length` | `get(i)`, `size()` |

How to decide, following from the table:

- An array fits a fixed number of primitive values, especially many of them (a buffer of bytes, a batch of `long` amounts): it holds the values themselves, without boxing.[^jls-10][^jls-4-12-1] The cost difference is measured in the senior layer.
- A `List` fits a collection whose size changes, values passed between components (it has content-based `equals`, can be made unmodifiable, and its element type is checked by the compiler)[^list-equals][^list-unmodifiable], and anything you want to process with the collections and streams APIs. The [Collections](../../03-core-apis/collections/) topic goes further, and [How HashMap, ArrayList and TreeMap work](../../03-core-apis/collections-internals/) shows how `ArrayList` grows its array.

## Senior: arrays in production

### What an array costs in memory

The JVM specification does not mandate any internal structure for objects.[^jvms-2-7] What follows is HotSpot. Its source describes the layout of an array as a mark word, a class pointer (32 bits when compressed) and a 32-bit length, followed by the components.[^arrayoop] Components take the size of their type, except `boolean`: in Oracle's JVM, `boolean` arrays are byte arrays, 8 bits per element.[^jvms-2-3-4] Reference components hold references, which with **compressed oops** are 32-bit offsets; compressed oops are on by default for heaps below 32 GB.[^compressed-oops][^java-tool-oops]

This program measures how many bytes each allocation takes, using the allocation counter of the current thread:[^thread-alloc]

```java title="ArrayCost.java"
import java.lang.management.ManagementFactory;
import java.util.Locale;

public class ArrayCost {
    static final com.sun.management.ThreadMXBean THREADS =
            (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
    static Object keep;                                  // keeps each result reachable

    static void measure(String label, java.util.function.Supplier<Object> work) {
        long before = THREADS.getCurrentThreadAllocatedBytes();
        keep = work.get();
        long after = THREADS.getCurrentThreadAllocatedBytes();
        System.out.printf(Locale.ROOT, "%-22s %,12d bytes%n", label, after - before);
    }

    public static void main(String[] args) {
        int n = 1_000_000;
        measure("long[1_000_000]", () -> new long[n]);
        measure("Long[1_000_000] (refs)", () -> new Long[n]);
        measure("Long[] filled", () -> {
            Long[] boxed = new Long[n];
            for (int i = 0; i < n; i++) boxed[i] = 1_000L + i;
            return boxed;
        });
        measure("int[1_000_000][2]", () -> new int[n][2]);
        measure("int[2][1_000_000]", () -> new int[2][n]);
        measure("boolean[1_000_000]", () -> new boolean[n]);
    }
}
```

Output in three runs on JDK 17 with default settings (the counter is an approximation, and other JVMs or settings print other numbers):[^thread-alloc]

```text
long[1_000_000]           8,000,016 bytes
Long[1_000_000] (refs)    4,000,016 bytes
Long[] filled            28,001,000 bytes
int[1_000_000][2]        28,000,016 bytes
int[2][1_000_000]         8,000,056 bytes
boolean[1_000_000]        1,000,016 bytes
```

What the numbers show:

- **The header is 16 bytes** here: 8,000,016 = 16 + 1,000,000 × 8. It is paid once per array, so it is negligible in a big array and dominates a small one: in a 2-element `int[]` row it is 16 of 24 bytes.
- **Boxing multiplies the cost.** The `Long[]` itself takes 4 bytes per reference. Filling it boxes each value into a `Long` object (the `boxed[i] = …` assignment boxes the `long`[^jls-5-1-7]), and here that adds about 24 bytes per value: a million amounts take about 28 MB instead of 8 MB as a `long[]`.
- **Each row is an object.** `new int[1_000_000][2]` creates a million 2-element rows,[^jls-15-10-2] each with its own header: 24 bytes per row plus 4 per reference, 28 MB for 8 MB of data. The same data as `int[2][1_000_000]` takes 8 MB. Keeping the long dimension inside the rows, or storing the matrix in a flat `int[]` with the index `row * cols + col`, avoids the per-row headers.
- `boolean[]` takes a byte per element, as the JVMS says for Oracle's JVM.[^jvms-2-3-4]

The same run with `-XX:-UseCompressedOops` prints 8,000,016 bytes for the `Long[]` of references: without compressed oops, every reference array doubles in size. JDK 17 switches compressed oops off by itself when the heap is too large for them: with `-Xmx40g`, `java -XX:+PrintFlagsFinal -version` shows `UseCompressedOops` as `false`.[^java-tool-oops] Compact object headers (JEP 450, experimental in JDK 24; a product feature in JDK 25 by JEP 519; the default in JDK 27 by JEP 534) shrink the object header to 64 bits and leave the encoding of the array length unchanged,[^jep450][^jep519][^jep534] so the header numbers above apply to the traditional layout: measure again on the JDK and settings you run.

### Finding arrays in a heap histogram

When memory grows, a class histogram is the quickest first look: `jcmd <pid> GC.class_histogram` prints the number of instances and bytes per class for a running JVM.[^heap-histogram][^jcmd] Arrays appear under their class names: `[B` is `byte[]`, `[J` is `long[]`, `[C` is `char[]`, `[Ljava.lang.Object;` is `Object[]`.[^class-getname] This is the top of the histogram of a process that holds a `long[2_000_000]` and an `ArrayList<Long>` with a million values:

<!-- snippet -->
```text
 num     #instances         #bytes  class name (module)
-------------------------------------------------------
   1:       1000000       24000000  java.lang.Long (java.base@17.0.11)
   2:             5       16001104  [J (java.base@17.0.11)
   3:           826        4919544  [Ljava.lang.Object; (java.base@17.0.11)
   4:          2090         112176  [B (java.base@17.0.11)
```

The `long[]` with two million values costs 16 MB; the million `Long` objects behind the `ArrayList` cost 24 MB, plus the `Object[]` the list keeps them in. Reading a histogram:

- **A few instances of `[J`, `[I` or `[B` with many bytes**: large buffers or caches. The histogram does not say who holds them; a heap dump (`jcmd <pid> GC.heap_dump filename=<file>`) does, and the troubleshooting guide calls heap dumps the most important data for memory leaks.[^heap-histogram]
- **Many small arrays**: per-object overhead, for example millions of short rows of a 2D array.
- **A big `[Ljava.lang.Object;` next to many wrapper objects**: boxed values in a collection, as above.

Taking a histogram has a cost: the `jcmd` documentation rates its impact as high, depending on heap size and content.[^jcmd] A sequence of histograms taken a few minutes apart can show a trend.[^heap-histogram] Heap dumps and profiling are in [Profiling](../../09-jvm/profiling/).

### Huge and overflowing sizes

An array length is an `int`, so no array has more than `Integer.MAX_VALUE` components.[^jls-15-10-1] HotSpot's limit is slightly lower: a request near `Integer.MAX_VALUE` fails with `OutOfMemoryError: Requested array size exceeds VM limit` however much heap there is. For that reason, the array growth computations in the OpenJDK class library use a soft maximum of `Integer.MAX_VALUE - 8`.[^oom-array-size][^arrayssupport] Sizes are also often computed, and `int` arithmetic overflows silently:[^jls-4-2-2]

```java title="HugeArray.java"
public class HugeArray {
    public static void main(String[] args) {
        int[] lengths = {Integer.MAX_VALUE, Integer.MAX_VALUE - 2, 100_000_000};
        for (int length : lengths) {
            try {
                long[] buffer = new long[length];
                System.out.println(length + ": allocated " + buffer.length);
            } catch (OutOfMemoryError e) {
                System.out.println(length + ": " + e.getMessage());
            }
        }
        int rows = 50_000, cols = 50_000;           // e.g. sizes read from a request
        try {
            byte[] image = new byte[rows * cols];    // int overflow: a negative size
        } catch (NegativeArraySizeException e) {
            System.out.println("NegativeArraySizeException: " + e.getMessage());
        }
        try {
            byte[] image = new byte[Math.multiplyExact(rows, cols)];
        } catch (ArithmeticException e) {
            System.out.println("ArithmeticException: " + e.getMessage());
        }
    }
}
```

Output with `java -Xmx256m HugeArray` on JDK 17:

```text
2147483647: Requested array size exceeds VM limit
2147483645: Java heap space
100000000: Java heap space
NegativeArraySizeException: -1794967296
ArithmeticException: integer overflow
```

On JDK 17, `Integer.MAX_VALUE` and `Integer.MAX_VALUE - 1` hit the VM limit for `long[]`, `int[]`, `byte[]` and `boolean[]`, and `Integer.MAX_VALUE - 2` already fails only for lack of heap; the actual limit can depend on implementation details such as the object header size.[^arrayssupport] The program catches `OutOfMemoryError` only to print the messages.

In production the sizes usually come from input. Oracle's Secure Coding Guidelines say that code using untrusted sizes, lengths, dimensions or offsets may need to check them before allocating, and that untrusted arrays may need their lengths checked against a maximum allowed for the use case (Guideline 1-1).[^secure-1-1] So a declared size such as `count=2000000000` is checked against a limit before the array is created, and size arithmetic uses `Math.multiplyExact`, which throws when the result overflows an `int`.[^math-multiplyexact]

### Large arrays and G1: humongous objects

G1, the default collector in JDK 17,[^g1-default] divides the heap into regions. An object of half a region or more is **humongous**: it is allocated directly in the old generation as a sequence of contiguous regions, and the rest of its last region cannot be used until the object is reclaimed.[^g1-humongous] On JDK 17 the region size is chosen to give roughly 2048 regions, as a power of two from 1 MB to 32 MB.[^g1-ergonomics][^java-tool-region] With a 4 GB heap that is 2 MB (as `-XX:+PrintFlagsFinal` shows on the machine used here), so every array of 1 MB or more is humongous.

Humongous allocations have three costs, according to the JDK 17 tuning guide:[^g1-humongous][^g1-fragmentation]

- G1 checks the initiating heap occupancy at every humongous allocation and may start a concurrent cycle immediately, so pauses come early.[^g1-humongous]
- They need contiguous free regions, so a Full GC can happen before the heap is full, and in extreme cases the JVM can exit with an out-of-memory error although free memory exists in total.[^g1-fragmentation]
- Humongous objects are not moved (on JDK 17, not even by a Full GC).[^g1-humongous] The JDK 25 guide says they move only in a last-resort, very slow collection after a first Full GC failed to free enough contiguous space.[^g1-humongous-25]

Primitive arrays have one advantage: G1 tries to reclaim humongous primitive arrays eagerly at any GC pause if few objects refer to them.[^g1-humongous] This program allocates 800 KB arrays in a loop, which are humongous with the 1 MB regions G1 picks for a 256 MB heap:

```java title="Humongous.java"
public class Humongous {
    static long[] last;

    public static void main(String[] args) {
        for (int i = 0; i < 2_000; i++) {
            last = new long[100_000];       // 800,016 bytes: half a 1 MB region or more
        }
        System.out.println(last.length);
    }
}
```

An excerpt of `java -Xmx256m -XX:+UseG1GC -Xlog:gc,gc+heap=info Humongous` on JDK 17 (times and counts differ between runs):

<!-- snippet -->
```text
[0.129s][info][gc,heap] GC(0) Humongous regions: 110->1
[0.129s][info][gc     ] GC(0) Pause Young (Concurrent Start) (G1 Humongous Allocation) 111M->1M(246M) 2.663ms
```

The pause cause `G1 Humongous Allocation` and the line `Humongous regions: X->Y` are what to look for in production GC logs; the tuning guide recommends comparing Y with the number of old regions.[^g1-fragmentation] Each 800 KB array here occupies a whole 1 MB region. With `-XX:G1HeapRegionSize=2m` the same arrays are below half a region, and on the same machine the log shows only `Pause Young (Normal) (G1 Evacuation Pause)`. The tuning guide names the options: decrease the number of humongous objects, increase the region size with `-XX:G1HeapRegionSize`, or increase the heap.[^g1-fragmentation] In code, the first option means for example writing a large export in chunks instead of building it in one giant `byte[]`. Collector choice and tuning are in [Garbage collection](../../09-jvm/garbage-collection/).

### Arrays shared between threads

Each component of an array is a separate variable,[^jls-10] while `volatile` is a modifier of a field.[^jls-8-3-1-4] Declaring `volatile long[] balances` therefore makes the field that holds the reference volatile, not the components `balances[i]`. The Java 8 documentation states it directly: `AtomicIntegerArray`, `AtomicLongArray` and `AtomicReferenceArray` provide volatile access semantics for their elements, "which is not supported for ordinary arrays".[^atomic-8] Since Java 9, a `VarHandle` from `MethodHandles.arrayElementVarHandle` gives access to the elements of an ordinary array with volatile and atomic access modes such as `getVolatile` and `compareAndSet`.[^arrayelementvarhandle][^varhandle]

```java title="Counters.java"
import java.util.concurrent.atomic.AtomicLongArray;

public class Counters {
    public static void main(String[] args) throws InterruptedException {
        AtomicLongArray perShard = new AtomicLongArray(4);   // like long[4], all 0
        Thread[] workers = new Thread[4];
        for (int t = 0; t < workers.length; t++) {
            workers[t] = new Thread(() -> {
                for (int i = 0; i < 100_000; i++) {
                    perShard.incrementAndGet(i % 4);          // atomic read-modify-write
                }
            });
            workers[t].start();
        }
        for (Thread w : workers) {
            w.join();
        }
        System.out.println(perShard);
    }
}
```

Output:

```text
[100000, 100000, 100000, 100000]
```

`incrementAndGet(i)` increments one element atomically,[^atomic-long-array] so no update is lost. The memory model behind this, and the concurrent collections, are in [the Java Memory Model](../../08-concurrency/java-memory-model/) and [Concurrent collections and atomics](../../08-concurrency/concurrent-collections/).

### Mutable arrays in an API: defensive copies

An array is always mutable, and `final` on the field only fixes the reference.[^jls-15-10-3] Oracle's Secure Coding Guidelines name arrays as easily overlooked mutable values: only immutable or unmodifiable values should be stored in `public static final` fields (Guideline 6-10),[^secure-6-10] internal arrays should be exposed as a copy made with `clone()` or `Arrays.copyOf`, and not through `Arrays.asList`, which allows two-way modification (Guideline 6-12).[^secure-6-12] Unless a method is meant to work on the caller's object, it should copy a mutable input and work on the copy, so the caller cannot change the value between a check and its use (Guideline 6-3).[^secure-6-3]

```java title="Defensive.java"
import java.util.Arrays;

public class Defensive {
    static final class Limits {
        public static final long[] DEFAULTS = {1_000, 5_000};   // final reference, mutable array
        private final long[] daily;

        Limits(long[] daily) {
            this.daily = daily.clone();          // copy in: the caller keeps its own array
        }
        long[] daily() {
            return daily.clone();                // copy out: callers can't change ours
        }
    }

    public static void main(String[] args) {
        long[] input = {100, 200};
        Limits limits = new Limits(input);
        input[0] = 999_999;                      // no effect on limits
        limits.daily()[1] = 0;                   // changes only a copy
        System.out.println(Arrays.toString(limits.daily()));

        Limits.DEFAULTS[0] = 0;                  // compiles: any code can do this
        System.out.println(Arrays.toString(Limits.DEFAULTS));

        char[] password = {'s', '3', 'c', 'r', '3', 't'};
        // ... use the password ...
        Arrays.fill(password, '\0');             // overwrite it as soon as it is no longer needed
        System.out.println((int) password[0]);
    }
}
```

Output:

```text
[100, 200]
[0, 5000]
0
```

Each copy is an allocation. For values that can be exposed as a collection, the guidelines show the alternative: an unmodifiable list such as one from `List.of`.[^secure-6-10]

The `char[] password` line is the other side of mutability. The JCA Reference Guide recommends collecting passwords in a `char` array rather than a `String`, because a `String` cannot be overwritten after use, and `PBEKeySpec` takes a `char[]` for that reason.[^jca-password] The Secure Coding Guidelines add the limits: zeroing narrows the window in which the data can appear in core dumps or debugging, but the garbage collector can move objects and libraries can make copies, so it reduces the risk rather than removing it.[^secure-2-2][^secure-2-3]

## Common mistakes and misconceptions

- **"`int[] copy = original;` copies the array."** It copies the reference; both variables refer to one array.[^jls-10-2] Use `clone()` or `Arrays.copyOf`.
- **"`clone()` makes a deep copy."** A clone of a multidimensional array creates a single new array; the rows are shared.[^jls-10-7] The same holds for the objects referenced by an `Object[]`.[^object-clone]
- **"`a.equals(b)` compares the contents of two arrays."** Arrays inherit `Object.equals`, which compares identity; use `Arrays.equals`, or `Arrays.deepEquals` for nested arrays.[^jls-10-7][^object-equals][^arrays-deepequals]
- **"`Arrays.equals` works for 2D arrays."** It compares the rows with `equals`, that is by identity.[^arrays-equals-object]
- **"`Arrays.asList` returns an `ArrayList` I can add to."** It returns a fixed-size list backed by the array; `add` throws `UnsupportedOperationException`, and writes go through to the array.[^arrays-aslist]
- **"`Arrays.asList(new int[] {1, 2, 3})` is a list of three numbers."** It is a `List<int[]>` with one element.[^arrays-aslist][^jls-4-5-1]
- **"The enhanced `for` loop can modify the array."** Its variable is a copy of each component.[^jls-14-14-2]
- **"`binarySearch` works on any array."** The array must be sorted first; otherwise the result is undefined.[^arrays-binarysearch]
- **"A `String[]` stored in an `Object[]` variable can hold any object."** The array is still a `String[]`; storing another type throws `ArrayStoreException`.[^jls-10-5]
- **"An array of `boolean` takes one bit per element."** In Oracle's JVM it takes 8 bits per element.[^jvms-2-3-4]
- **"`final int[] RATES` is a constant."** The reference is constant; the components can still be changed by any code that can reach the array.[^jls-15-10-3][^secure-6-10]
- **"`volatile int[]` makes the elements volatile."** `volatile` applies to the field holding the reference; use `AtomicIntegerArray` or a `VarHandle` for the elements.[^jls-8-3-1-4][^atomic-8]

## In interviews

### Junior

- How do you declare, create and initialize an array? What values does `new int[5]` contain?
- What happens when you access `a[a.length]`?
- How do you copy an array? What is the difference between `=` and `clone()`?
- How do you sort an array and print it? Why does `System.out.println(array)` print `[I@...`?

### Middle

- Why does `a.equals(b)` return `false` for two arrays with the same contents? What do you use instead?
- What is a jagged array? What does `matrix.clone()` copy?
- What does `Arrays.asList` return, and why does `add` on it throw?
- What is array covariance, and why does it lead to `ArrayStoreException`? Why don't generics have this problem?
- When would you use an array instead of an `ArrayList`?

### Senior

- A heap histogram shows 2 GB of `[B` and 30 million `java.lang.Long`. What do you look at next, and what would you change?
- GC logs are full of `G1 Humongous Allocation` pauses after a release that added CSV export. Explain and fix.
- A request with `rows=50000&cols=50000` crashes a report service with `NegativeArraySizeException`. Why, and how should the code handle it?
- A class exposes `public static final String[] ALLOWED_CURRENCIES`. What is the risk, and how would you fix it?

## Check yourself

### Junior

- [ ] I can create arrays with `new` and with initializers, state their default values and iterate over them without going out of bounds
- [ ] I can copy arrays with `clone()`, `Arrays.copyOf` and `System.arraycopy`, and explain the difference from assignment
- [ ] I can sort, binary-search, compare and print arrays with `java.util.Arrays`

### Middle

- [ ] I can build and copy multi-dimensional and jagged arrays and explain why copies are shallow
- [ ] I can explain why arrays compare by identity in `equals`, `hashCode`, records and hash-based collections
- [ ] I can predict `ArrayStoreException` and the behaviour of `Arrays.asList` and `List.of`
- [ ] I can choose between an array and a `List` for a given task

### Senior

- [ ] I can estimate the memory of a primitive array, a boxed collection and a 2D array, and read array rows in a class histogram
- [ ] I can diagnose huge or overflowing array sizes and G1 humongous allocations, and say how to fix them
- [ ] I can protect internal arrays with defensive copies and explain the limits of clearing sensitive arrays

## Further reading

- [The Java Language Specification, Chapter 10: Arrays](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html): the whole language side of arrays, with examples.
- [`java.util.Arrays`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html): every utility method and its exact contract.
- [`System.arraycopy`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html#arraycopy(java.lang.Object,int,java.lang.Object,int,int)): copying rules, overlap and exceptions.
- [G1 Garbage Collector, Humongous Objects (JDK 17)](https://docs.oracle.com/en/java/javase/17/gctuning/garbage-first-g1-garbage-collector1.html#GUID-D74F3CC7-CC9F-45B5-B03D-510AEEAC2DAC): how G1 handles large arrays.
- [Secure Coding Guidelines for Java SE, section 6](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6): mutability, defensive copies and public static fields.

[^jls-4-2-2]: [Java Language Specification, Java SE 21, §4.2.2 Integer Operations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.2)
[^jls-4-5-1]: [Java Language Specification, Java SE 21, §4.5.1 Type Arguments of Parameterized Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.5.1)
[^jls-4-10-3]: [Java Language Specification, Java SE 21, §4.10.3 Subtyping among Array Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.10.3)
[^jls-4-12-1]: [Java Language Specification, Java SE 21, §4.12.1 Variables of Primitive Type](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.1)
[^jls-4-12-5]: [Java Language Specification, Java SE 21, §4.12.5 Initial Values of Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.5)
[^jls-8-3-1-4]: [Java Language Specification, Java SE 21, §8.3.1.4 `volatile` Fields](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.3.1.4)
[^jls-8-4-1]: [Java Language Specification, Java SE 21, §8.4.1 Formal Parameters](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.1)
[^jls-10]: [Java Language Specification, Java SE 21, Chapter 10 Arrays (introduction)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html)
[^jls-10-1]: [Java Language Specification, Java SE 21, §10.1 Array Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.1)
[^jls-10-2]: [Java Language Specification, Java SE 21, §10.2 Array Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.2)
[^jls-10-3]: [Java Language Specification, Java SE 21, §10.3 Array Creation](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.3)
[^jls-10-4]: [Java Language Specification, Java SE 21, §10.4 Array Access](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.4)
[^jls-10-5]: [Java Language Specification, Java SE 21, §10.5 Array Store Exception](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.5)
[^jls-10-6]: [Java Language Specification, Java SE 21, §10.6 Array Initializers](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.6)
[^jls-10-7]: [Java Language Specification, Java SE 21, §10.7 Array Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.7)
[^jls-14-14-2]: [Java Language Specification, Java SE 21, §14.14.2 The enhanced `for` statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.14.2)
[^jls-15-10-1]: [Java Language Specification, Java SE 21, §15.10.1 Array Creation Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.10.1)
[^jls-15-10-2]: [Java Language Specification, Java SE 21, §15.10.2 Run-Time Evaluation of Array Creation Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.10.2)
[^jls-15-10-3]: [Java Language Specification, Java SE 21, §15.10.3 Array Access Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.10.3)
[^jls-15-10-4]: [Java Language Specification, Java SE 21, §15.10.4 Run-Time Evaluation of Array Access Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.10.4)
[^jvms-2-3-4]: [Java Virtual Machine Specification, Java SE 21, §2.3.4 The `boolean` Type](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html#jvms-2.3.4)
[^jvms-2-7]: [Java Virtual Machine Specification, Java SE 21, §2.7 Representation of Objects](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html#jvms-2.7)
[^jvms-aastore]: [Java Virtual Machine Specification, Java SE 21, §6.5 `aastore`](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.aastore)
[^arrays-api]: [Arrays (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html)
[^arrays-sort-int]: [Arrays.sort(int[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#sort(int%5B%5D))
[^arrays-sort-double]: [Arrays.sort(double[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#sort(double%5B%5D))
[^arrays-sort-object]: [Arrays.sort(Object[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#sort(java.lang.Object%5B%5D))
[^arrays-sort-comparator]: [Arrays.sort(T[], Comparator) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#sort(T%5B%5D,java.util.Comparator))
[^arrays-binarysearch]: [Arrays.binarySearch(int[], int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#binarySearch(int%5B%5D,int))
[^arrays-equals]: [Arrays.equals(int[], int[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#equals(int%5B%5D,int%5B%5D))
[^arrays-equals-object]: [Arrays.equals(Object[], Object[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#equals(java.lang.Object%5B%5D,java.lang.Object%5B%5D))
[^arrays-deepequals]: [Arrays.deepEquals(Object[], Object[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#deepEquals(java.lang.Object%5B%5D,java.lang.Object%5B%5D))
[^arrays-hashcode]: [Arrays.hashCode(int[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#hashCode(int%5B%5D))
[^arrays-fill]: [Arrays.fill(int[], int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#fill(int%5B%5D,int))
[^arrays-fill-object]: [Arrays.fill(Object[], Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#fill(java.lang.Object%5B%5D,java.lang.Object))
[^arrays-copyof]: [Arrays.copyOf(int[], int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#copyOf(int%5B%5D,int))
[^arrays-copyof-ref]: [Arrays.copyOf(T[], int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#copyOf(T%5B%5D,int))
[^arrays-copyofrange]: [Arrays.copyOfRange(int[], int, int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#copyOfRange(int%5B%5D,int,int))
[^arrays-aslist]: [Arrays.asList(T...) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#asList(T...))
[^arrays-tostring]: [Arrays.toString(int[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#toString(int%5B%5D))
[^arrays-deeptostring]: [Arrays.deepToString(Object[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#deepToString(java.lang.Object%5B%5D))
[^system-arraycopy]: [System.arraycopy (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html#arraycopy(java.lang.Object,int,java.lang.Object,int,int))
[^object-clone]: [Object.clone() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#clone())
[^object-equals]: [Object.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#equals(java.lang.Object))
[^object-tostring]: [Object.toString() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#toString())
[^class-getname]: [Class.getName() (Java SE 21 API): names of array classes](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html#getName())
[^record-equals]: [Record.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#equals(java.lang.Object))
[^objects-equals]: [Objects.equals(Object, Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#equals(java.lang.Object,java.lang.Object))
[^string-compareto]: [String.compareTo(String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#compareTo(java.lang.String))
[^integer-compare]: [Integer.compare(int, int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#compare(int,int))
[^comparator-compare]: [Comparator.compare(T, T) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html#compare(T,T))
[^math-multiplyexact]: [Math.multiplyExact(int, int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#multiplyExact(int,int))
[^arraylist]: [ArrayList (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html)
[^list-unmodifiable]: [List (Java SE 21 API): Unmodifiable Lists](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#unmodifiable)
[^list-of]: [List.of(E...) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#of(E...))
[^list-equals]: [List.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#equals(java.lang.Object))
[^collection-toarray]: [Collection.toArray(T[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#toArray(T%5B%5D))
[^atomic-8]: [java.util.concurrent.atomic package summary (Java SE 8 API)](https://docs.oracle.com/javase/8/docs/api/java/util/concurrent/atomic/package-summary.html)
[^atomic-long-array]: [AtomicLongArray (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicLongArray.html)
[^arrayelementvarhandle]: [MethodHandles.arrayElementVarHandle(Class) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/MethodHandles.html#arrayElementVarHandle(java.lang.Class))
[^varhandle]: [VarHandle (Java SE 21 API): access modes](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/VarHandle.html)
[^thread-alloc]: [com.sun.management.ThreadMXBean.getCurrentThreadAllocatedBytes() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html#getCurrentThreadAllocatedBytes())
[^java-tool-main]: [JDK 17 Tool Specifications: java, Synopsis and Description](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#description)
[^java-tool-oops]: [JDK 17 Tool Specifications: java, Advanced Runtime Options (`-XX:-UseCompressedOops`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-runtime-options-for-java)
[^java-tool-region]: [JDK 17 Tool Specifications: java, Advanced Garbage Collection Options (`-XX:G1HeapRegionSize`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-garbage-collection-options-for-java)
[^jcmd]: [JDK 17 Tool Specifications: jcmd, `GC.class_histogram`](https://docs.oracle.com/en/java/javase/17/docs/specs/man/jcmd.html#commands-for-jcmd)
[^compressed-oops]: [Java Virtual Machine Guide, Release 17: Compressed Ordinary Object Pointer](https://docs.oracle.com/en/java/javase/17/vm/java-hotspot-virtual-machine-performance-enhancements.html#GUID-932AD393-1C8C-4E50-8074-F81AD6FB2444)
[^g1-humongous]: [GC Tuning Guide, Release 17: G1, Humongous Objects](https://docs.oracle.com/en/java/javase/17/gctuning/garbage-first-g1-garbage-collector1.html#GUID-D74F3CC7-CC9F-45B5-B03D-510AEEAC2DAC)
[^g1-ergonomics]: [GC Tuning Guide, Release 17: G1, Ergonomic Defaults for G1 GC](https://docs.oracle.com/en/java/javase/17/gctuning/garbage-first-g1-garbage-collector1.html#GUID-082C967F-2DAC-4B59-8A81-0CEC6EEB9016)
[^g1-fragmentation]: [GC Tuning Guide, Release 17: G1 Tuning, Observing Full Garbage Collections and Humongous Object Fragmentation](https://docs.oracle.com/en/java/javase/17/gctuning/garbage-first-garbage-collector-tuning.html#GUID-2428DA90-B93D-48E6-B336-A849ADF1C552)
[^g1-humongous-25]: [GC Tuning Guide, Release 25: G1, Humongous Objects](https://docs.oracle.com/en/java/javase/25/gctuning/garbage-first-g1-garbage-collector1.html#GUID-D74F3CC7-CC9F-45B5-B03D-510AEEAC2DAC)
[^oom-array-size]: [Troubleshooting Guide, Release 17: The java.lang.OutOfMemoryError Error, "Requested array size exceeds VM limit"](https://docs.oracle.com/en/java/javase/17/troubleshoot/troubleshooting-memory-leaks.html#GUID-19F6D28E-75A1-4480-9879-D0932B2F305B)
[^heap-histogram]: [Troubleshooting Guide, Release 17: Heap Histograms and Heap Dumps](https://docs.oracle.com/en/java/javase/17/troubleshoot/troubleshooting-memory-leaks.html#GUID-93A2C2F1-C22C-4E76-83B8-785D3DD869E9)
[^jca-password]: [JCA Reference Guide, Release 17: Using Password-Based Encryption](https://docs.oracle.com/en/java/javase/17/security/java-cryptography-architecture-jca-reference-guide.html#GUID-C9F76AFB-6B20-45A7-B84F-96756C8A94B4)
[^secure-1-1]: [Secure Coding Guidelines for Java SE, Guideline 1-1 / DOS-1](https://www.oracle.com/java/technologies/javase/seccodeguide.html#1-1)
[^secure-2-2]: [Secure Coding Guidelines for Java SE, Guideline 2-2 / CONFIDENTIAL-2](https://www.oracle.com/java/technologies/javase/seccodeguide.html#2-2)
[^secure-2-3]: [Secure Coding Guidelines for Java SE, Guideline 2-3 / CONFIDENTIAL-3](https://www.oracle.com/java/technologies/javase/seccodeguide.html#2-3)
[^secure-6-3]: [Secure Coding Guidelines for Java SE, Guideline 6-3 / MUTABLE-3](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6-3)
[^secure-6-10]: [Secure Coding Guidelines for Java SE, Guideline 6-10 / MUTABLE-10](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6-10)
[^secure-6-12]: [Secure Coding Guidelines for Java SE, Guideline 6-12 / MUTABLE-12](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6-12)
[^arrayoop]: [OpenJDK jdk17u, `arrayOop.hpp`: layout of array objects](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/oops/arrayOop.hpp)
[^arrayssupport]: [OpenJDK jdk17u, `ArraysSupport.java`: `SOFT_MAX_ARRAY_LENGTH`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/jdk/internal/util/ArraysSupport.java)
[^jep450]: [JEP 450: Compact Object Headers (Experimental, JDK 24)](https://openjdk.org/jeps/450)
[^jep519]: [JEP 519: Compact Object Headers (JDK 25)](https://openjdk.org/jeps/519)
[^jep534]: [JEP 534: Compact Object Headers by Default (JDK 27)](https://openjdk.org/jeps/534)
[^jls-5-1-7]: [Java Language Specification, Java SE 21, §5.1.7 Boxing Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.7)
[^arrays-tostring-object]: [Arrays.toString(Object[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#toString(java.lang.Object%5B%5D))
[^compact-strings]: [Java Virtual Machine Guide, Release 17: Compact Strings](https://docs.oracle.com/en/java/javase/17/vm/java-hotspot-virtual-machine-performance-enhancements.html#GUID-D2E3DC58-D18B-4A6C-8167-4A1DFB4888E4)
[^g1-default]: [GC Tuning Guide, Release 17: Introduction to Garbage-First (G1) Garbage Collector](https://docs.oracle.com/en/java/javase/17/gctuning/garbage-first-g1-garbage-collector1.html#GUID-0394E76A-1A8F-425E-A0D0-B48A3DC82B42)
