---
id: java.core-apis.generics
title: "Generics"
lang: en
track: Dev/Java
module: 03-core-apis
order: 20
level: middle
levels: [junior, middle, senior]
interview_relevance: high
optional: false
outcomes:
  junior:
    - "Explain what generics give you over raw types and casts, and use parameterized types such as List<String> with the diamond"
    - "Explain why a type argument must be a reference type and what boxing does there"
  middle:
    - "Write generic classes, interfaces and methods, including bounded type parameters such as T extends Comparable<? super T>"
    - "Use bounded wildcards: choose between ?, ? extends and ? super for a parameter, and explain why List<Integer> is not a List<Number>"
    - "Explain type erasure and its consequences, and work around them with Class<T> tokens, Array.newInstance and suppliers"
  senior:
    - "Diagnose heap pollution behind a ClassCastException far from its cause, and decide when @SafeVarargs is safe"
    - "Explain bridge methods and recognise them in javap output and stack traces"
    - "Design generic APIs (wildcards in parameters, type tokens, recursive bounds, typed IDs) and defend the trade-offs"
prerequisites:
  - java.basics.arrays
  - java.oop.inheritance-and-polymorphism
  - java.oop.interfaces-and-abstract-classes
tags: [generics, wildcards, type-erasure, type-inference, heap-pollution, bridge-methods, api-design]
applies_to: "Java SE 17+ (examples run on JDK 17 HotSpot; specification references are Java SE 21)"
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
  - id: jls-21-ch6
    title: "The Java Language Specification, Java SE 21: Chapter 6, Names"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html
    tier: 1
  - id: jls-21-ch8
    title: "The Java Language Specification, Java SE 21: Chapter 8, Classes"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html
    tier: 1
  - id: jls-21-ch9
    title: "The Java Language Specification, Java SE 21: Chapter 9, Interfaces"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html
    tier: 1
  - id: jls-21-ch10
    title: "The Java Language Specification, Java SE 21: Chapter 10, Arrays"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html
    tier: 1
  - id: jls-21-ch15
    title: "The Java Language Specification, Java SE 21: Chapter 15, Expressions"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html
    tier: 1
  - id: jls-21-ch18
    title: "The Java Language Specification, Java SE 21: Chapter 18, Type Inference"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-18.html
    tier: 1
  - id: jvms-21-ch4
    title: "The Java Virtual Machine Specification, Java SE 21: Chapter 4, The class File Format"
    url: https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html
    tier: 1
  - id: java-tutorial-generics
    title: "The Java Tutorials: Generics (Updated) lesson"
    url: https://docs.oracle.com/javase/tutorial/java/generics/index.html
    tier: 1
  - id: bracha-generics-tutorial
    title: "Gilad Bracha, Generics in the Java Programming Language (Sun Microsystems tutorial, 2004)"
    url: https://www.oracle.com/technetwork/java/javase/generics-tutorial-159168.pdf
    tier: 1
  - id: jdk21-api
    title: "Java SE 21 API: Collections, Collection, List, Comparator, Comparable, Array, Class, Method, Enum, EnumMap, Record, SafeVarargs, Currency"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html
    tier: 1
  - id: jdk21-javac
    title: "JDK 21 Tool Specifications: javac"
    url: https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html
    tier: 1
  - id: jdk21-javap
    title: "JDK 21 Tool Specifications: javap"
    url: https://docs.oracle.com/en/java/javase/21/docs/specs/man/javap.html
    tier: 1
  - id: jep-213
    title: "JEP 213: Milling Project Coin"
    url: https://openjdk.org/jeps/213
    tier: 1
  - id: jep-394
    title: "JEP 394: Pattern Matching for instanceof"
    url: https://openjdk.org/jeps/394
    tier: 1
  - id: spring-parameterizedtypereference
    title: "Spring Framework API: ParameterizedTypeReference"
    url: https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/ParameterizedTypeReference.html
    tier: 1
  - id: infoworld-javaone-2009
    title: "Dustin Marx, 2009 JavaOne: Still Effective Java (InfoWorld, 2009), a report on Joshua Bloch's talk"
    url: https://www.infoworld.com/article/2165019/2009-javaone-still-effective-java.html
    tier: 2
verification:
  status: verified
  checked_at: 2026-10-30
  checked_by: [verify-content]
---

# Generics

> **Why it matters:** the collection interfaces, `Optional` and `Comparator` are generic types, so you use generics whenever you use these APIs.[^collection-addall][^optional-api][^comparator-comparing] A junior needs them to use the standard library without casts. A middle developer writes generic methods and picks the right wildcard. A senior engineer explains why a `ClassCastException` is thrown in a line that has no cast, and designs APIs that are hard to misuse.

## TL;DR

- A generic class, interface or method declares **type parameters** (`List<E>`); code that uses it supplies **type arguments** (`List<String>`), and the compiler checks the types instead of you casting.[^tut-why][^tut-types]
- Type arguments are reference types or wildcards, never primitives: `List<int>` does not compile, `List<Integer>` with autoboxing does.[^jls-4-5-1][^tut-restrictions-primitives]
- Generic types are **invariant**: `List<Integer>` is not a `List<Number>`. Wildcards relax that: read from `? extends T`, write into `? super T`, as in `Collections.copy(List<? super T> dest, List<? extends T> src)`.[^tut-inheritance][^tut-guidelines][^collections-copy]
- Generics are implemented by **type erasure**: the compiler checks types, then replaces type variables by their bounds and inserts casts, so all parameterizations share one class at run time.[^tut-erasure][^jls-8-1-2]
- Erasure explains the restrictions: no `new T()`, no `new T[n]`, no `instanceof List<String>` on an `Object`, no static field of type `T`, no two overloads with the same erasure, no generic exception classes.[^tut-restrictions]
- **Heap pollution** (a `List<String>` holding an `Integer`) is possible only after an unchecked warning or an unsafe array alias, and the `ClassCastException` comes later, at a read.[^jls-4-12-2]

## Junior: type parameters instead of casts

This topic is first expected at middle level, so this layer is short: what you need to read and use generic code.

### What generics fix

Without generics, a collection gives you `Object`s, and every read needs a cast.[^tut-raw][^tut-why] Nothing stops the wrong type going in, and the mistake shows up only when the cast runs. The Java Tutorials name the benefits of generics as stronger type checks at compile time and the elimination of casts.[^tut-why] Here is the old style, with a **raw type** (a generic type used without type arguments):[^tut-raw]

```java title="RawList.java"
import java.util.ArrayList;
import java.util.List;

public class RawList {
    public static void main(String[] args) {
        List paymentIds = new ArrayList();     // raw type: a list of Object
        paymentIds.add("P-1");
        paymentIds.add(42);                    // compiles: anything goes in
        for (Object element : paymentIds) {
            String id = (String) element;      // the cast fails for 42
            System.out.println(id);
        }
    }
}
```

javac 17 compiles it with a note (`RawList.java uses unchecked or unsafe operations`), and the program fails at run time:

```text
P-1
Exception in thread "main" java.lang.ClassCastException: class java.lang.Integer cannot be cast to class java.lang.String (java.lang.Integer and java.lang.String are in module java.base of loader 'bootstrap')
	at RawList.main(RawList.java:10)
```

With a type argument, the same mistake is a compile-time error, and the read needs no cast:

<!-- snippet -->
```java
List<String> paymentIds = new ArrayList<>();
paymentIds.add("P-1");
paymentIds.add(42);                // error: incompatible types: int cannot be converted to String
String first = paymentIds.get(0);  // no cast
```

### Reading the angle brackets

`List<E>` is a **generic type**: `E` is its **type parameter**. `List<String>` is a **parameterized type**, and `String` is the **type argument**.[^tut-types] By convention, type parameters are single upper-case letters: `E` for element, `K` and `V` for key and value, `T` for type.[^tut-types] A type can have several parameters, as in `Map<String, List<String>>`.

Since Java SE 7, you can leave out the type arguments of a constructor call when the compiler can infer them from the context. The empty pair `<>` is informally called the **diamond**:[^tut-types-diamond]

<!-- snippet -->
```java
Map<String, List<String>> paymentsByAccount = new HashMap<>();   // HashMap<String, List<String>>
```

Without the diamond, `new HashMap()` is a raw type, and the assignment gives an unchecked conversion warning.[^tut-inference]

### Only reference types as type arguments

A type argument is a reference type or a wildcard; a primitive type cannot be one, so `List<int>` is illegal.[^jls-4-5-1] Use the wrapper class instead, and autoboxing converts between `int` and `Integer` for you:[^tut-restrictions-primitives]

```java title="Boxing.java"
import java.util.ArrayList;
import java.util.List;

public class Boxing {
    public static void main(String[] args) {
        List<Integer> amounts = new ArrayList<>();
        amounts.add(1250);                     // int 1250 is boxed to an Integer
        amounts.add(800);
        int total = 0;
        for (int amount : amounts) {           // each Integer is unboxed to int
            total += amount;
        }
        System.out.println(total);
    }
}
```

Output:

```text
2050
```

Boxing has traps of its own; they are covered in [Variables, primitive and reference types](../../01-basics/variables-and-types/). Choosing a collection is the topic of [Collections](../collections/); this lesson uses collections only as examples.

## Middle: writing generic code, wildcards and erasure

### Generic classes, interfaces and methods

A class is generic if it declares type parameters; they follow the class name in angle brackets.[^jls-8-1-2] Interfaces work the same way: `Comparable<T>` and `Comparator<T>`, met in [Interfaces and abstract classes](../../02-oop/interfaces-and-abstract-classes/), are generic interfaces.[^comparable-api] A method is generic if it declares its own type parameters; they go before the return type.[^jls-8-4-4][^tut-methods] A record can be generic too:

```java title="Pages.java"
import java.util.List;
import java.util.Optional;

public class Pages {
    record Page<T>(List<T> items, int number) {
        Optional<T> first() {
            return items.isEmpty() ? Optional.empty() : Optional.of(items.get(0));
        }
    }

    static <T> Page<T> pageOf(List<T> all, int number, int size) {
        int from = Math.min(number * size, all.size());
        int to = Math.min(from + size, all.size());
        return new Page<>(all.subList(from, to), number);
    }

    public static void main(String[] args) {
        Page<String> page = pageOf(List.of("P-1", "P-2", "P-3"), 1, 2);
        String first = page.first().orElse("none");    // no cast
        System.out.println(page + " first=" + first);
        Page<Integer> empty = Pages.<Integer>pageOf(List.of(), 0, 10);
        System.out.println(empty.first().isPresent());
    }
}
```

Output:

```text
Page[items=[P-3], number=1] first=P-3
false
```

`Page<T>` is a generic class; `pageOf` is a generic method with its own `T`. Inside the class, `T` is used like any type, and each use of `Page<String>` gets `String` in place of `T`.[^jls-4-5]

### Type inference

You rarely write type arguments for a generic method call: the compiler infers them from the arguments and, where it can, from the type the result is assigned to (the **target type**).[^jls-8-4-4][^tut-inference] `pageOf(List.of("P-1", …), 1, 2)` infers `T = String` from the argument. `Pages.<Integer>pageOf(List.of(), 0, 10)` passes the type argument explicitly (a **type witness**); here the target type `Page<Integer>` would have been enough too. Since Java SE 8, a method argument is also a target type, so `processStringList(Collections.emptyList())` compiles without a witness.[^tut-inference-target]

Inference picks the most specific type that works for all arguments. For `static <T> T pick(T a1, T a2)`, the call `pick("d", new ArrayList<String>())` infers `Serializable`, a supertype of both.[^tut-inference] The full algorithm (reduction, incorporation, resolution of bounds on inference variables) is chapter 18 of the JLS.[^jls-18]

### Bounded type parameters

A type parameter with no bound has the bound `Object`.[^jls-4-4] A bound restricts the type arguments and lets the code call the bound's methods: with `<T extends Comparable<T>>` you can call `compareTo`, which you cannot on a plain `T`.[^tut-bounded][^tut-bounded-methods] `extends` here means "extends or implements".[^tut-bounded]

`T extends Comparable<T>` is often too strict. A class that inherits `compareTo` from its superclass is comparable to the superclass, not to itself, so the bound fails:[^bracha-comparable]

```java title="Bounds.java"
import java.util.List;

public class Bounds {
    static class Payment implements Comparable<Payment> {
        final long cents;
        Payment(long cents) { this.cents = cents; }
        public int compareTo(Payment other) { return Long.compare(cents, other.cents); }
        public String toString() { return getClass().getSimpleName() + "(" + cents + ")"; }
    }

    static class CardPayment extends Payment {          // Comparable<Payment>, not <CardPayment>
        CardPayment(long cents) { super(cents); }
    }

    static <T extends Comparable<? super T>> T max(List<? extends T> items) {
        T best = items.get(0);
        for (T item : items) {
            if (item.compareTo(best) > 0) best = item;
        }
        return best;
    }

    public static void main(String[] args) {
        List<CardPayment> cards = List.of(new CardPayment(500), new CardPayment(1200));
        CardPayment top = max(cards);
        System.out.println(top);
    }
}
```

Output:

```text
CardPayment(1200)
```

With `static <T extends Comparable<T>> T max(List<T> items)` instead, the call `max(cards)` does not compile. javac 17 reports `inference variable T has incompatible equality constraints Payment,CardPayment`: `T` would have to be `CardPayment` for the list and `Payment` for the bound. Bracha's generics tutorial draws the general rule: for an API meant to work with arbitrary comparable types, you want `Comparable<? super T>`.[^bracha-comparable] The JDK does this: `Collections.sort` is declared `<T extends Comparable<? super T>> void sort(List<T> list)`.[^collections-sort]

A type parameter can have **several bounds**, `<T extends A & B & C>`: it is a subtype of all of them, and a class bound, if any, must come first.[^tut-bounded][^jls-4-4] The first bound also decides the erasure (below).[^jls-4-4] That is why `Collections.max` is declared `<T extends Object & Comparable<? super T>> T max(Collection<? extends T> coll)`: the extra `Object` makes the erased method return `Object`, as it did before generics, so old class files that call it keep working.[^collections-max][^bracha-max]

### Invariance: `List<Integer>` is not a `List<Number>`

`Integer` is a subtype of `Number`, but `List<Integer>` is not a subtype of `List<Number>`; for two different concrete type arguments the parameterized types are unrelated.[^tut-inheritance][^tut-subtyping] If the assignment were allowed, you could add a `Double` through the `List<Number>` view to a list that must hold only `Integer`s. javac 17 rejects it:

<!-- snippet -->
```java
List<Integer> fees = new ArrayList<>();
List<Number> numbers = fees;   // error: incompatible types: List<Integer> cannot be converted to List<Number>
```

Arrays behave the other way: `Integer[]` is a subtype of `Number[]` (arrays are **covariant**), and the same mistake is caught only at run time, by an `ArrayStoreException`, as [Arrays](../../01-basics/arrays/) shows.[^jls-4-10-3][^jls-10-5] Subtyping still works through the generic class itself: `ArrayList<String>` is a subtype of `List<String>`, which is a subtype of `Collection<String>`, as long as the type argument stays the same.[^tut-inheritance]

### Wildcards: `?`, `? extends` and `? super`

A **wildcard** `?` stands for an unknown type, and it can have an upper bound (`? extends B`) or a lower bound (`? super B`), but not both.[^jls-4-5-1][^tut-lower] Each form makes a parameter accept more argument types and allows different operations:[^tut-upper][^tut-lower][^tut-unbounded]

| Parameter type | Accepts lists of | You can read elements as | You can add |
|----------------|------------------|--------------------------|-------------|
| `List<Number>` | `Number` only | `Number` | `Number` and its subtypes |
| `List<? extends Number>` | `Number`, `Integer`, `Double`, … | `Number` | only `null` |
| `List<? super Integer>` | `Integer`, `Number`, `Object` | `Object` | `Integer` |
| `List<?>` | any type | `Object` | only `null` |

```java title="Wildcards.java"
import java.util.ArrayList;
import java.util.List;

public class Wildcards {
    static double sum(List<? extends Number> amounts) {    // reads Numbers
        double total = 0;
        for (Number n : amounts) total += n.doubleValue();
        return total;
    }

    static void addFees(List<? super Integer> sink) {       // writes Integers
        sink.add(25);
        sink.add(40);
    }

    static int count(List<?> anything) {                     // needs no element type
        return anything.size();
    }

    public static void main(String[] args) {
        List<Integer> fees = new ArrayList<>(List.of(10));
        List<Double> rates = List.of(1.5, 2.5);
        List<Number> numbers = new ArrayList<>();
        addFees(fees);
        addFees(numbers);
        System.out.println(sum(fees) + " " + sum(rates) + " " + sum(numbers));
        System.out.println(count(fees) + count(List.of("EUR", "USD")));
    }
}
```

Output:

```text
75.0 4.0 65.0
5
```

The compiler enforces the table. Through `List<? extends Number> readable = fees`, `readable.add(1)` is rejected (`incompatible types: int cannot be converted to CAP#1`), because the list might be a `List<Double>`. Through a `List<? super Integer>`, `get` returns `Object`, so `Integer back = writable.get(0)` is rejected too. `CAP#1` in these messages is the **capture** of the wildcard, a fresh type variable that stands for "the one unknown type of this list"; the senior part comes back to it.[^jls-5-1-10][^tut-capture]

Wildcards create the subtyping that plain type arguments lack. The diagram shows, for `Integer` and `Number`, which list types are subtypes of which (an arrow points from a subtype to its supertype); `List<?>` is a supertype of every list type, and `List<Integer>` and `List<Number>` themselves are not connected.[^tut-subtyping][^jls-4-5-1][^jls-4-10-2]

```mermaid
flowchart BT
  li["List#lt;Integer#gt;"] --> lei["List#lt;? extends Integer#gt;"]
  lei --> len["List#lt;? extends Number#gt;"]
  ln["List#lt;Number#gt;"] --> len
  ln --> lsn["List#lt;? super Number#gt;"]
  lsn --> lsi["List#lt;? super Integer#gt;"]
  li --> lsi
  len --> any["List#lt;?#gt;"]
  lsi --> any
```

A wildcard is not a type you can create: `new ArrayList<?>()` is not allowed, and a wildcard is not used as the type argument of a generic method call or of a supertype.[^jls-15-9][^tut-wildcards]

### The in/out rule (PECS)

Which wildcard should a parameter have? The Java Tutorials give guidelines based on what the parameter does:[^tut-guidelines]

- an **"in"** parameter, which supplies data to the method, gets an upper bounded wildcard (`extends`);
- an **"out"** parameter, which receives data from the method, gets a lower bounded wildcard (`super`);
- an "in" parameter that is used only through `Object` methods gets an unbounded wildcard (`?`);
- a parameter used for both in and out gets no wildcard.

Joshua Bloch's *Effective Java* calls the same rule **PECS**, "producer `extends`, consumer `super`".[^pecs] `Collections.copy` follows it: `<T> void copy(List<? super T> dest, List<? extends T> src)`. The source produces `T`s and the destination consumes them.[^collections-copy]

```java title="CopyDemo.java"
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class CopyDemo {
    public static void main(String[] args) {
        List<Integer> source = List.of(100, 250);                  // produces Integers
        List<Number> target = new ArrayList<>(List.of(0, 0, 0.5)); // consumes them
        Collections.copy(target, source);
        System.out.println(target);
    }
}
```

Output:

```text
[100, 250, 0.5]
```

With `copy(List<T> dest, List<T> src)`, this call would not compile, because no single `T` is both `Integer` and `Number`. The JDK applies the rule throughout: `Collection<E>.addAll(Collection<? extends E> c)` reads from its argument, `List<E>.sort(Comparator<? super E> c)` passes elements to the comparator, and `Comparator.comparing` takes a `Function<? super T, ? extends U>`, which consumes a `T` and produces a `U`.[^collection-addall][^list-sort][^comparator-comparing] The functional interfaces are the topic of [Lambdas, functional interfaces and streams](../lambdas-and-streams/).

The guidelines do not apply to return types: the Java Tutorials say a wildcard return type should be avoided, because it forces the callers to deal with wildcards.[^tut-guidelines]

### Raw types and unchecked warnings

A raw type is the name of a generic type used without type arguments, such as `List`.[^jls-4-8] Raw types exist for compatibility with code written before generics: many API classes, such as the collection classes, were not generic before JDK 5.0.[^tut-raw] The JLS allows them only as a concession to that legacy code, strongly discourages them in new code, and says a future version of the language may disallow them.[^jls-4-8]

When the compiler cannot prove an operation type-safe, it reports an **unchecked warning**: for example, calling `add` on a raw `List`, or assigning a raw type to a parameterized one (an **unchecked conversion**).[^jls-4-8][^jls-5-1-9] By default javac prints only a summary note; `-Xlint:unchecked` shows each warning, and `-Xlint:rawtypes` also warns about the use of raw types.[^tut-raw][^javac-xlint] For `RawList.java` above:

```text
RawList.java:7: warning: [unchecked] unchecked call to add(E) as a member of the raw type List
        paymentIds.add("P-1");
                      ^
  where E is a type-variable:
    E extends Object declared in interface List
```

`@SuppressWarnings("unchecked")` hides such warnings.[^tut-raw] An unchecked warning means the compiler could not check something; it does not mean the code is wrong, but the senior part shows what goes wrong when it is.

### Type erasure

Generics are a compile-time feature. To implement them, the compiler applies **type erasure**: it replaces each type parameter by its bound, or by `Object` if it has none, inserts casts where needed to keep the code type-safe, and generates bridge methods (senior part) to keep polymorphism working.[^tut-erasure] The JLS defines the erasure `|T|` of a type: a parameterized type `G<T1,…,Tn>` erases to `G`, a type variable to the erasure of its leftmost bound, and `T[]` to `|T|[]`.[^jls-4-6]

The diagram shows what happens to `List<String>` on its way to the JVM.[^tut-erasure][^jls-8-1-2]

```mermaid
flowchart LR
  src["Source: List#lt;String#gt;"] -->|"javac checks types"| erased["Erased: List, plus casts"]
  erased -->|"compiles to"| cls["Class file: one List type"]
  cls -->|"runs as"| jvm["JVM: one class for every List#lt;…#gt;"]
```

So every parameterization of a generic class shares one class at run time,[^jls-8-1-2] and the cast you no longer write is still there, in the bytecode:

```java title="Erasure.java"
import java.util.ArrayList;
import java.util.List;

public class Erasure {
    static String first(List<String> ids) {
        return ids.get(0);
    }

    public static void main(String[] args) {
        List<String> ids = new ArrayList<>(List.of("P-1"));
        List<Integer> amounts = new ArrayList<>();
        System.out.println(ids.getClass() == amounts.getClass());
        System.out.println(ids.getClass().getName());
        System.out.println(first(ids));
    }
}
```

Output:

```text
true
java.util.ArrayList
P-1
```

`javap -c Erasure` on JDK 17 shows the bytecode of `first`: `List.get` returns `Object`, and the compiler added a `checkcast` to `String`:[^javap-tool]

```text
  static java.lang.String first(java.util.List<java.lang.String>);
    Code:
       0: aload_0
       1: iconst_0
       2: invokeinterface #7,  2            // InterfaceMethod java/util/List.get:(I)Ljava/lang/Object;
       7: checkcast     #13                 // class java/lang/String
      10: areturn
```

A bounded type variable erases to its first bound. `javap -s` prints both the generic declaration and the erased method descriptor of `Bounds.max` from above: `T` became `Comparable`, and `List<? extends T>` became `List`:[^jls-4-6][^tut-erasure-types]

```text
  static <T extends java.lang.Comparable<? super T>> T max(java.util.List<? extends T>);
    descriptor: (Ljava/util/List;)Ljava/lang/Comparable;
```

Why erasure? The JLS calls the decision not to make all generic types available at run time one of the most crucial and controversial in the language. Its main motivation was **migration compatibility**: existing code and libraries could adopt generics independently of each other, with no need for a second, generic copy of the collection library.[^jls-4-7]

### What erasure forbids, and the workarounds

javac 17 rejects each numbered line of this class:

<!-- snippet -->
```java title="Restrictions.java"
import java.util.List;
import java.util.Set;

public class Restrictions<T> {
    private static T defaultValue;                      // 1

    T create() { return new T(); }                      // 2

    T[] newArray() { return new T[10]; }                // 3

    List<String>[] lists() { return new List<String>[3]; }   // 4

    boolean isStrings(Object o) { return o instanceof List<String>; }   // 5

    void print(Set<String> ids) { }                     // 6
    void print(Set<Integer> amounts) { }

    static class Failure<E> extends Exception { }       // 7
}
```

| # | javac 17 says | Why | Workaround |
|---|---------------|-----|------------|
| 1 | `non-static type variable T cannot be referenced from a static context` | A class's type parameter cannot be used in a static context, which includes a static field declaration.[^jls-6-5-5-1][^jls-8-1-3] There is one static field for all parameterizations, which share one class.[^tut-restrictions-static] | Make it an instance field, or a generic static method. |
| 2 | `unexpected type` … `required: class` `found: type parameter T` | You cannot create an instance of a type parameter;[^tut-restrictions-new] type variables are not reified, so the running code does not know what `T` is.[^jls-4-12-2] | Pass a `Supplier<T>` (for example `Payment::new`) or a `Class<T>`. |
| 3 | `generic array creation` | An array creation expression must name a reifiable element type (below), because the JVM checks every store into an array against its element type.[^jls-15-10-1][^jls-10-5] | `Array.newInstance(type, n)` with a `Class<T>`, `collection.toArray(String[]::new)`, or a `List<T>` instead of an array. |
| 4 | `generic array creation` | Same rule: `List<String>` is not reifiable.[^jls-15-10-1] | `List<List<String>>`; or `new List<?>[3]`, which is allowed.[^jls-15-10-1] |
| 5 | `Object cannot be safely cast to List<String>` | `instanceof` needs a cast that is checked at run time, and the run time cannot tell a `List<String>` from a `List<Integer>`.[^jls-15-20-2][^tut-restrictions-cast] | `o instanceof List<?>`, then check the elements. |
| 6 | `name clash: print(Set<Integer>) and print(Set<String>) have the same erasure` | Methods with the same name in one class must have different erasures; both erase to `print(Set)`.[^jls-8-4-8-3][^tut-restrictions-overload] | Give them different names. |
| 7 | `a generic class may not extend java.lang.Throwable` | The JVM's catch mechanism works only with non-generic classes.[^jls-8-1-2] A `catch (T e)` is also an error, but `throws T` is allowed.[^tut-restrictions-catch] | Put the data in fields of a non-generic exception (see [Exceptions](../exceptions/)). |

Line 5 is not a ban on generic types in `instanceof` as such. The rule is that the expression must be cast to the type without an unchecked warning.[^jls-15-20-2] So `o instanceof List<?>` compiles, and so does `instanceof ArrayList<String>` on a variable whose static type is `List<String>`, because then the type argument is already known.[^jls-15-20-2][^tut-restrictions-cast]

The workarounds in code:

```java title="Workarounds.java"
import java.lang.reflect.Array;
import java.util.ArrayList;
import java.util.List;
import java.util.function.Supplier;

public class Workarounds {
    @SuppressWarnings("unchecked")      // safe: the array's component type is `type`
    static <T> T[] newArray(Class<T> type, int length) {
        return (T[]) Array.newInstance(type, length);
    }

    static <T> List<T> filled(Supplier<? extends T> factory, int count) {
        List<T> items = new ArrayList<>();
        for (int i = 0; i < count; i++) items.add(factory.get());   // instead of new T()
        return items;
    }

    public static void main(String[] args) {
        String[] codes = newArray(String.class, 2);
        System.out.println(codes.getClass().getSimpleName() + " " + codes.length);
        List<StringBuilder> buffers = filled(StringBuilder::new, 3);
        System.out.println(buffers.size());
        String[] fromList = List.of("EUR", "USD").toArray(String[]::new);
        System.out.println(fromList.getClass().getSimpleName());
        Object o = List.of("EUR");
        if (o instanceof List<?> list) System.out.println("a list of " + list.size());
    }
}
```

Output:

```text
String[] 2
3
String[]
a list of 1
```

- `Array.newInstance(Class<?> componentType, int length)` creates an array with the given component type at run time, so `newArray(String.class, 2)` really is a `String[]`.[^array-newinstance] The cast to `T[]` is unchecked, so it needs `@SuppressWarnings`; it is safe because the array was created with the right component type.
- A `Supplier` creates the objects that `new T()` cannot. The parameter is `Supplier<? extends T>` by the in/out rule: it produces `T`s.[^tut-guidelines]
- `Collection.toArray(IntFunction<T[]> generator)` (Java 11+) creates an array of a particular run-time type.[^collection-toarray]
- The last line uses a type pattern, final since Java 16;[^jep394] pattern matching is the topic of [Pattern matching](../pattern-matching/).

Bracha's generics tutorial calls a `Class<T>` object used this way a **run-time type token**.[^bracha-tokens] The type of `String.class` is `Class<String>`, so the token carries the type argument to the method.[^jls-15-8-2] The JDK has such parameters too, for example `EnumMap(Class<K> keyType)`.[^enummap]

## Senior: generics in production code

### Heap pollution: a ClassCastException far from the bug

**Heap pollution** is the situation where a variable of a parameterized type refers to an object that is not of that type, for example a `List<String>` that holds an `Integer`. The JLS says it can only occur if the program performed an operation that gives a compile-time unchecked warning, or aliased an array of a non-reifiable element type through a variable of a raw or non-generic supertype (such as `Object[]`).[^jls-4-12-2] The run time cannot detect it, because objects carry no information about the type arguments used to create them.[^jls-4-12-2]

The operations in that list include calls on raw types and unchecked casts,[^jls-4-12-2] so old code with raw types is a typical source. It looks like this:

```java title="HeapPollution.java"
import java.util.ArrayList;
import java.util.List;

public class HeapPollution {
    static void legacyImport(List target) {     // old code with a raw type
        target.add(42);                         // unchecked warning; no run-time check
    }

    public static void main(String[] args) {
        List<String> ids = new ArrayList<>();
        ids.add("P-1");
        legacyImport(ids);                      // ids now holds an Integer
        System.out.println(ids.size());
        for (String id : ids) {                 // the inserted cast fails here
            System.out.println(id);
        }
    }
}
```

Output:

```text
2
P-1
Exception in thread "main" java.lang.ClassCastException: class java.lang.Integer cannot be cast to class java.lang.String (java.lang.Integer and java.lang.String are in module java.base of loader 'bootstrap')
	at HeapPollution.main(HeapPollution.java:14)
```

The stack trace points at line 14, the loop header, where there is no cast in the source: it is the `checkcast` that erasure inserted. `legacyImport`, the method that put the `Integer` in, is not in the stack trace at all, and in a service the bad element may have been added hours earlier, by another request. How to find and prevent it:

- **Read the warnings.** Compile with `-Xlint:unchecked` (and `-Xlint:rawtypes`), and `-Werror` makes javac stop when a warning occurs.[^javac-xlint][^javac-werror] By the JLS rule above, the source of the pollution is an operation that gave an unchecked warning, or an unsafe array alias, so the warnings point at the candidates.[^jls-4-12-2]
- **Fail at the insertion.** `Collections.checkedList(list, String.class)` returns a view that throws `ClassCastException` as soon as an element of the wrong type is inserted. Its documentation recommends exactly this for debugging: wrap the collection temporarily, run again, and the program fails where the wrong element goes in.[^collections-checked] With `List<String> ids = Collections.checkedList(new ArrayList<>(), String.class);` in the program above, JDK 17 fails inside `legacyImport`:

```text
Exception in thread "main" java.lang.ClassCastException: Attempt to insert class java.lang.Integer element into collection with element type class java.lang.String
	at java.base/java.util.Collections$CheckedCollection.typeCheck(Collections.java:3135)
	at java.base/java.util.Collections$CheckedCollection.add(Collections.java:3183)
	at CheckedView.legacyImport(CheckedView.java:7)
	at CheckedView.main(CheckedView.java:13)
```

A checked view also protects a collection you pass to code you do not control.[^collections-checked]

### Generic varargs and @SafeVarargs

A varargs parameter is an array. For a call to `m(T... items)`, the compiler creates the array, and because an array creation needs a reifiable element type, it creates an array of the erasure, `Object[]` for an unbounded `T`, and converts it unchecked to `T[]`. The JLS requires an unchecked warning there, which javac reports as an "unchecked generic array creation".[^jls-15-12-4-2] The declaration of such a method also gets a warning, because a varargs parameter of a non-reifiable element type can cause heap pollution.[^jls-9-6-4-7][^tut-nonreifiable]

`@SafeVarargs` on the method is the author's promise that the body handles the array safely; it removes the warnings at the declaration and at every call site.[^jls-9-6-4-7][^safevarargs-api] It is allowed only where the method cannot be overridden: on constructors and on `static`, `final` or `private` methods (private instance methods since Java 9).[^jls-9-6-4-7][^jep213] The JDK uses it, for example on `List.of(E... elements)`.[^list-of]

When is the promise true? The JLS's canonical example is a method that only reads the array and adds its elements to a collection.[^jls-9-6-4-7] Storing into the array is unsafe, and so is letting the array escape: a caller that receives it may expect a `T[]` that is in fact an `Object[]`:

```java title="Varargs.java"
import java.util.ArrayList;
import java.util.List;

public class Varargs {
    @SafeVarargs                                    // only reads the array: safe
    static <T> List<T> listOf(T... items) {
        List<T> result = new ArrayList<>();
        for (T item : items) result.add(item);
        return result;
    }

    static <T> T[] asArray(T... items) {            // lets the array escape: unsafe
        return items;
    }

    static <T> T[] pair(T a, T b) {
        return asArray(a, b);                       // the array is created here, as Object[]
    }

    public static void main(String[] args) {
        System.out.println(listOf("EUR", "USD"));
        String[] codes = asArray("EUR", "USD");     // created by this call site: String[]
        System.out.println(codes.getClass().getSimpleName());
        String[] both = pair("EUR", "USD");         // ClassCastException
    }
}
```

javac 17 with `-Xlint:unchecked` warns at `asArray` (`Possible heap pollution from parameterized vararg type T`) and inside `pair` (`unchecked generic array creation for varargs parameter of type T[]`). The run:

```text
[EUR, USD]
String[]
Exception in thread "main" java.lang.ClassCastException: class [Ljava.lang.Object; cannot be cast to class [Ljava.lang.String; ([Ljava.lang.Object; and [Ljava.lang.String; are in module java.base of loader 'bootstrap')
	at Varargs.main(Varargs.java:24)
```

Called directly with strings, `asArray` gets a `String[]` built at the call site. Called through the generic `pair`, the array is built inside `pair`, where `T` is erased, so it is an `Object[]`, and the cast inserted in `main` fails. Annotating `asArray` with `@SafeVarargs` would hide both warnings and keep the failure. The JLS's own example of a body that must not be annotated assigns the array to an `Object[]` variable and stores a `List<Integer>` into it.[^jls-4-12-2]

### Bridge methods

When a class extends a parameterized class or implements a parameterized interface, the erased signatures may no longer match. `ByAmount implements Comparator<Long>` declares `compare(Long, Long)`, but the erased interface method is `compare(Object, Object)`. To keep the override working, the compiler generates a synthetic **bridge method** with the erased signature that casts its arguments and calls the real method.[^tut-bridge][^jls-15-12-4-5] [Inheritance and polymorphism](../../02-oop/inheritance-and-polymorphism/) shows the other case that needs bridges, covariant return types.

```java title="Bridge.java"
import java.lang.reflect.Method;
import java.util.Arrays;
import java.util.Comparator;

public class Bridge {
    static class ByAmount implements Comparator<Long> {
        public int compare(Long a, Long b) {
            return Long.compare(a, b);
        }
    }

    public static void main(String[] args) {
        Arrays.stream(ByAmount.class.getDeclaredMethods())
                .map(m -> m + " bridge=" + m.isBridge())
                .sorted()
                .forEach(System.out::println);
        Comparator raw = new ByAmount();
        raw.compare("EUR", 1L);                     // the bridge method's cast fails
    }
}
```

Output:

```text
public int Bridge$ByAmount.compare(java.lang.Long,java.lang.Long) bridge=false
public int Bridge$ByAmount.compare(java.lang.Object,java.lang.Object) bridge=true
Exception in thread "main" java.lang.ClassCastException: class java.lang.String cannot be cast to class java.lang.Long (java.lang.String and java.lang.Long are in module java.base of loader 'bootstrap')
	at Bridge$ByAmount.compare(Bridge.java:6)
	at Bridge.main(Bridge.java:18)
```

`Method.isBridge()` tells the two apart.[^method-isbridge] In the class file the bridge has the flags `ACC_BRIDGE` and `ACC_SYNTHETIC` (`javap -v` prints `flags: (0x1041) ACC_PUBLIC, ACC_BRIDGE, ACC_SYNTHETIC`),[^jvms-4-6] and `javap -p -c 'Bridge$ByAmount'` shows its code (`-p` shows all members, `-c` the bytecode):[^javap-tool]

```text
  public int compare(java.lang.Object, java.lang.Object);
    Code:
       0: aload_0
       1: aload_1
       2: checkcast     #8                  // class java/lang/Long
       5: aload_2
       6: checkcast     #8                  // class java/lang/Long
       9: invokevirtual #17                 // Method compare:(Ljava/lang/Long;Ljava/lang/Long;)I
      12: ireturn
```

This is the behaviour JLS §15.12.4.5 requires: when the erasure of the invoked method differs from that of the compile-time declaration and an argument has the wrong type, a `ClassCastException` is thrown before the method body runs, and the JLS notes that implementations can do this with bridge methods.[^jls-15-12-4-5] Two things to recognise in a stack trace:

- The frame `Bridge$ByAmount.compare(Bridge.java:6)` points at the line of the **class declaration**, not at a line of `compare`: javac 17 gave the bridge that line number (`javap -l` shows `line 6: 0` in its line number table). That frame is the bridge.
- The real `compare` has no frame: the cast in the bridge failed before it was entered. A caller passed the wrong type through a raw or unchecked reference, the same root cause as heap pollution.

### What survives erasure at run time

A type is **reifiable** if it is completely available at run time: a non-generic class or interface type, a raw type, a primitive type, a parameterized type whose type arguments are all unbounded wildcards (`List<?>`), an array of a reifiable type, or a nested type made only of reifiable parts.[^jls-4-7] Objects do not know their type arguments, but declarations do. A Java compiler must emit a `Signature` attribute for every class, interface, constructor, method, field and record component whose declaration uses type variables or parameterized types. Signatures support reflection, debugging and compiling against class files; Oracle's JVM does not check them when it loads classes, and reflection methods such as `Class.getGenericSuperclass()` read them.[^jvms-4-7-9] `javap -v Bounds` shows the one for `max`: `Signature: #68 // <T::Ljava/lang/Comparable<-TT;>;>(Ljava/util/List<+TT;>;)TT;`.

A **super type token** uses this: an anonymous subclass records the type argument in its superclass declaration, where `getGenericSuperclass()` can read it.[^class-getgenericsuperclass][^spring-ptr]

```java title="TypeTokens.java"
import java.lang.reflect.ParameterizedType;
import java.lang.reflect.Type;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class TypeTokens {
    abstract static class TypeRef<T> {
        final Type type;

        TypeRef() {
            ParameterizedType superType = (ParameterizedType) getClass().getGenericSuperclass();
            type = superType.getActualTypeArguments()[0];
        }
    }

    public static void main(String[] args) {
        TypeRef<List<String>> ref = new TypeRef<List<String>>() {};  // an anonymous subclass
        System.out.println(ref.type);
        List<String> ids = new ArrayList<>();
        System.out.println(Arrays.toString(ids.getClass().getTypeParameters()));
    }
}
```

Output:

```text
java.util.List<java.lang.String>
[E]
```

The token knows `List<String>`; the list object itself only knows that its class has a type parameter named `E`.[^class-getgenericsuperclass][^class-gettypeparameters] This matters wherever a library creates objects from data, for example a JSON mapper or an HTTP client reading a `List<Payment>`. A `Class` object cannot describe that type: a class literal names a class, so `List.class` is a `Class<List>` and `List<Payment>.class` does not exist.[^jls-15-8-2] Spring's `ParameterizedTypeReference` is such a token: its documentation says to create an anonymous subclass to capture the generic type and keep it at run time.[^spring-ptr]

### Designing generic APIs

Rules that follow from the mechanisms above, with their sources:

- **Wildcards in parameters help the callers.** `addAll(Collection<? extends E>)` accepts a `List<Integer>` for a `Collection<Number>`; `Collection<E>` would be "unnecessarily restrictive".[^jls-4-5-1] Use the in/out rule.[^tut-guidelines]
- **A type parameter used only once is a wildcard.** If `T` appears in one parameter and expresses no dependency between parameters, the return type or the throws clause, the JLS calls a generic method "bad style" and prefers a wildcard: `void printAll(Collection<?> items)`, not `<T> void printAll(Collection<T> items)`.[^jls-4-5-1]
- **No wildcards in return types.** Callers would have to deal with them.[^tut-guidelines]
- **`Comparable<? super T>` and `Comparator<? super T>`**, so that subclasses that inherit an ordering work.[^bracha-comparable][^list-sort]
- **Keep erasures distinct.** Overloads that differ only in type arguments do not compile (`print(Set<String>)` and `print(Set<Integer>)` above), and a class cannot implement two parameterizations of one interface, such as `Comparable<Payment>` and `Comparable<Refund>`.[^jls-8-4-8-3]

**Wildcard capture and helper methods.** A method that takes `List<?>` cannot put an element it read back into the list: `list.set(i, list.get(j))` fails with `Object cannot be converted to CAP#1`, because the compiler only knows the element is an `Object`. A private generic helper fixes it: when `List<?>` is passed to `<T> swapHelper(List<T>)`, inference sets `T` to the capture variable.[^tut-capture][^jls-5-1-10] The JLS explains `Collections.reverse(List<?>)` with the same helper pattern.[^jls-5-1-10] The public signature stays simple, with `?`, and the helper is an implementation detail:

```java title="Capture.java"
import java.util.ArrayList;
import java.util.List;

public class Capture {
    static void swap(List<?> list, int i, int j) {
        swapHelper(list, i, j);             // T is inferred as the captured type
    }

    private static <T> void swapHelper(List<T> list, int i, int j) {
        T tmp = list.get(i);
        list.set(i, list.get(j));
        list.set(j, tmp);
    }

    public static void main(String[] args) {
        List<String> ids = new ArrayList<>(List.of("P-1", "P-2", "P-3"));
        swap(ids, 0, 2);
        System.out.println(ids);
    }
}
```

Output:

```text
[P-3, P-2, P-1]
```

A helper cannot fix code that is really unsafe: the Java Tutorials' example swaps the first elements of two `List<? extends Number>` lists, which could put an `Integer` into a `List<Double>`; there the compile error is correct.[^tut-capture]

**A type-safe map of different types.** A `Map<Class<?>, Object>` with generic `put` and `get` methods keyed by `Class<T>` stores values of different types and returns each with its own type, without unchecked casts, because `Class.cast` checks at run time and throws `ClassCastException` for a value of the wrong type.[^class-cast] For example, a request context:

```java title="RequestContext.java"
import java.util.HashMap;
import java.util.Map;

public class RequestContext {
    private final Map<Class<?>, Object> values = new HashMap<>();

    <T> void put(Class<T> key, T value) {
        values.put(key, key.cast(value));       // also rejects wrong values from raw callers
    }

    <T> T get(Class<T> key) {
        return key.cast(values.get(key));       // a checked cast: no unchecked warning
    }

    public static void main(String[] args) {
        RequestContext ctx = new RequestContext();
        ctx.put(String.class, "req-42");
        ctx.put(Integer.class, 3);
        String requestId = ctx.get(String.class);
        int attempt = ctx.get(Integer.class);
        System.out.println(requestId + " attempt " + attempt);
    }
}
```

Output:

```text
req-42 attempt 3
```

Its limit is the class literal again: there is no key for `List<String>`, only for `List`.[^jls-15-8-2]

**Recursive bounds.** `java.lang.Enum` is declared `Enum<E extends Enum<E>>`, and every enum class `E` has the direct superclass `Enum<E>`.[^enum-api][^jls-8-9] So `compareTo(E o)` accepts only constants of the same enum: `Status.NEW.compareTo(Channel.CARD)` does not compile (`incompatible types: Channel cannot be converted to Status`).[^enum-api] The same trick gives a builder hierarchy whose methods return the subclass type, so calls chain without casts:

```java title="Builders.java"
public class Builders {
    abstract static class PaymentBuilder<B extends PaymentBuilder<B>> {
        long cents;

        B amount(long cents) {
            this.cents = cents;
            return self();                  // the subclass type, not PaymentBuilder
        }

        abstract B self();
    }

    static final class CardPaymentBuilder extends PaymentBuilder<CardPaymentBuilder> {
        String last4;

        CardPaymentBuilder card(String last4) {
            this.last4 = last4;
            return this;
        }

        CardPaymentBuilder self() { return this; }

        String build() { return "card *" + last4 + " " + cents; }
    }

    public static void main(String[] args) {
        String payment = new CardPaymentBuilder().amount(1250).card("4242").build();
        System.out.println(payment);
    }
}
```

Output:

```text
card *4242 1250
```

`amount` is declared in the base class but returns `CardPaymentBuilder`, so `.card(…)` can follow it. The cost is a harder signature to read, and the bound does not stop a subclass from passing another builder type as `B`; it only makes the correct use type-check.

### Generics in a fintech codebase

**Typed IDs.** Payment code passes many IDs of the same Java type (a `UUID`, a `long`), and swapping two arguments compiles. A type parameter that appears in no field, only in the type, makes the compiler tell them apart:

```java title="TypedIds.java"
import java.util.HashSet;
import java.util.List;
import java.util.UUID;

public class TypedIds {
    record Id<T>(UUID value) { }

    static final class Account { }
    static final class Payment { }

    static String refund(Id<Payment> payment, Id<Account> account) {
        return "refund " + payment.value() + " to " + account.value();
    }

    public static void main(String[] args) {
        UUID uuid = UUID.fromString("00000000-0000-0000-0000-000000000007");
        Id<Account> account = new Id<>(uuid);
        Id<Payment> payment = new Id<>(uuid);
        System.out.println(refund(payment, account));
        // refund(account, payment);                  // does not compile
        System.out.println(account.equals(payment));  // true: one class at run time
        System.out.println(new HashSet<Id<?>>(List.of(account, payment)).size());
    }
}
```

Output:

```text
refund 00000000-0000-0000-0000-000000000007 to 00000000-0000-0000-0000-000000000007
true
1
```

With the arguments swapped, javac 17 reports `incompatible types: Id<Account> cannot be converted to Id<Payment>`. The protection is compile-time only: all parameterizations share one class at run time,[^jls-8-1-2] and a record's `equals` compares its components,[^record-api] so an `Id<Account>` and an `Id<Payment>` with the same value are equal, and a set or map of `Id<?>` keeps only one of them. If IDs of different entities must also differ at run time, a separate record per entity (`AccountId`, `PaymentId`) does that, at the cost of one small class per entity. Which to choose is a design decision, not a rule.

**Money is usually not generic.** A type parameter pays off when the same code works for many types.[^tut-why] A currency, though, is a value that arrives with the data: `java.util.Currency` instances are identified by ISO 4217 codes and obtained with `getInstance`, at run time.[^currency-api] A `Money<EUR>` type would check only the currencies known when the code was compiled, and erasure would remove even that at run time. So a design that keeps the currency as a field and checks it when two amounts are combined fits better; how to do that with `BigDecimal` is the topic of [Numbers and money](../bigdecimal-and-money/). Again a judgement, based on where the information lives: in types, or in data.

**Where generics earn their keep** in such code, as a rule of thumb (a judgement, not a standard): repositories and result types (`Repository<T, ID>`, `Page<T>`), typed IDs, and library-style utilities. Signs of overuse are type parameters that nobody varies, recursive bounds in application code, and wildcards in return types, which the Java Tutorials advise against.[^tut-guidelines]

## Common mistakes and misconceptions

- **"`List<Integer>` is a `List<Number>` because `Integer` is a `Number`."** Generic types are invariant; use `List<? extends Number>` for a parameter that reads numbers.[^tut-inheritance][^tut-upper]
- **"`List<Object>` and `List<?>` are the same."** You can add any object to a `List<Object>`, but only `null` to a `List<?>`; and a `List<String>` is a `List<?>` but not a `List<Object>`.[^tut-unbounded]
- **"`List<? extends T>` is read-only."** Not strictly: you can add `null`, call `clear`, remove through an iterator, and write back elements through a capture helper.[^tut-guidelines]
- **"The raw type `List` is the same as `List<Object>`."** A raw type turns off generic type checking for that variable, with unchecked warnings; `List<Object>` is fully checked.[^jls-4-8][^tut-raw]
- **"Generics don't exist at run time, so they give no safety."** The checks happen at compile time, and the compiler inserts casts; the run time cannot detect heap pollution, which is why the unchecked warnings matter.[^tut-erasure][^jls-4-12-2]
- **"All generic information is erased."** Objects don't know their type arguments, but class, field and method declarations keep them in `Signature` attributes for reflection.[^jvms-4-7-9]
- **"`@SafeVarargs` makes a varargs method safe."** It is a promise by the author, and it only suppresses warnings. A method that stores into the array or lets it escape is still unsafe.[^jls-9-6-4-7][^safevarargs-api]
- **"`instanceof` never works with generic types."** It works when the cast is checked: `o instanceof List<?>` always, and `instanceof ArrayList<String>` on a `List<String>` variable.[^jls-15-20-2]
- **"A `ClassCastException` comes from a cast I wrote."** With generics, it often comes from a cast the compiler inserted, or from a bridge method, at a line with no cast in the source.[^tut-erasure][^tut-bridge]

## In interviews

### Junior

- Why use `List<String>` instead of a raw `List`?
- What is the diamond operator?
- Why can't you write `List<int>`?

### Middle

- Is `List<Integer>` a subtype of `List<Number>`? Why not, and how are arrays different?
- When do you use `? extends`, `? super` and `?`? Explain PECS with `Collections.copy`.
- What is type erasure? Why can't you write `new T()` or `new T[10]`, and what do you do instead?
- Why is `Collections.max` declared with `T extends Object & Comparable<? super T>`?

### Senior

- A `ClassCastException` is thrown in a `for` loop over a `List<String>`, a line without a cast. How do you find the cause?
- When is it safe to put `@SafeVarargs` on a method?
- A stack trace shows `compare` twice, once at the line of the class declaration. What is that frame?
- How would you keep the type `List<Payment>` available at run time for a JSON mapper?
- Would you make `Money` generic over its currency? What about IDs?

## Check yourself

### Junior

- [ ] I can explain what generics give over raw types and casts, and use parameterized types with the diamond
- [ ] I can explain why type arguments are reference types and what autoboxing does with `List<Integer>`

### Middle

- [ ] I can write a generic class and a generic method, with a bound such as `T extends Comparable<? super T>`
- [ ] I can choose `?`, `? extends` or `? super` for a parameter and explain why `List<Integer>` is not a `List<Number>`
- [ ] I can explain type erasure, list what it forbids, and use `Class<T>`, `Array.newInstance` and a `Supplier` to work around it

### Senior

- [ ] I can trace a `ClassCastException` to heap pollution and use `-Xlint` and `Collections.checkedList` to find the cause
- [ ] I can explain bridge methods and recognise them in `javap` output and stack traces
- [ ] I can design a generic API with wildcards in parameters, type tokens, recursive bounds or typed IDs, and defend the trade-offs

## Further reading

- [The Java Tutorials: Generics](https://docs.oracle.com/javase/tutorial/java/generics/index.html): the whole topic, step by step, with exercises (written for JDK 8).
- [JLS §4.5–4.8](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.5): parameterized types, wildcards, erasure, reifiable and raw types.
- [JLS §4.12.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.2) and [§9.6.4.7](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6.4.7): heap pollution and `@SafeVarargs`.
- [Gilad Bracha, Generics in the Java Programming Language](https://www.oracle.com/technetwork/java/javase/generics-tutorial-159168.pdf): the original tutorial, including how the JDK's own signatures were designed.

[^tut-why]: [The Java Tutorials: Why Use Generics?](https://docs.oracle.com/javase/tutorial/java/generics/why.html)
[^tut-types]: [The Java Tutorials: Generic Types](https://docs.oracle.com/javase/tutorial/java/generics/types.html)
[^tut-types-diamond]: [The Java Tutorials: Generic Types, The Diamond](https://docs.oracle.com/javase/tutorial/java/generics/types.html#diamond)
[^tut-raw]: [The Java Tutorials: Raw Types](https://docs.oracle.com/javase/tutorial/java/generics/rawTypes.html)
[^tut-methods]: [The Java Tutorials: Generic Methods](https://docs.oracle.com/javase/tutorial/java/generics/methods.html)
[^tut-bounded]: [The Java Tutorials: Bounded Type Parameters](https://docs.oracle.com/javase/tutorial/java/generics/bounded.html)
[^tut-bounded-methods]: [The Java Tutorials: Generic Methods and Bounded Type Parameters](https://docs.oracle.com/javase/tutorial/java/generics/boundedTypeParams.html)
[^tut-inheritance]: [The Java Tutorials: Generics, Inheritance, and Subtypes](https://docs.oracle.com/javase/tutorial/java/generics/inheritance.html)
[^tut-inference]: [The Java Tutorials: Type Inference](https://docs.oracle.com/javase/tutorial/java/generics/genTypeInference.html)
[^tut-inference-target]: [The Java Tutorials: Type Inference, Target Types](https://docs.oracle.com/javase/tutorial/java/generics/genTypeInference.html#target_types)
[^tut-wildcards]: [The Java Tutorials: Wildcards](https://docs.oracle.com/javase/tutorial/java/generics/wildcards.html)
[^tut-upper]: [The Java Tutorials: Upper Bounded Wildcards](https://docs.oracle.com/javase/tutorial/java/generics/upperBounded.html)
[^tut-unbounded]: [The Java Tutorials: Unbounded Wildcards](https://docs.oracle.com/javase/tutorial/java/generics/unboundedWildcards.html)
[^tut-lower]: [The Java Tutorials: Lower Bounded Wildcards](https://docs.oracle.com/javase/tutorial/java/generics/lowerBounded.html)
[^tut-subtyping]: [The Java Tutorials: Wildcards and Subtyping](https://docs.oracle.com/javase/tutorial/java/generics/subtyping.html)
[^tut-capture]: [The Java Tutorials: Wildcard Capture and Helper Methods](https://docs.oracle.com/javase/tutorial/java/generics/capture.html)
[^tut-guidelines]: [The Java Tutorials: Guidelines for Wildcard Use](https://docs.oracle.com/javase/tutorial/java/generics/wildcardGuidelines.html)
[^tut-erasure]: [The Java Tutorials: Type Erasure](https://docs.oracle.com/javase/tutorial/java/generics/erasure.html)
[^tut-erasure-types]: [The Java Tutorials: Erasure of Generic Types](https://docs.oracle.com/javase/tutorial/java/generics/genTypes.html)
[^tut-bridge]: [The Java Tutorials: Effects of Type Erasure and Bridge Methods](https://docs.oracle.com/javase/tutorial/java/generics/bridgeMethods.html)
[^tut-nonreifiable]: [The Java Tutorials: Non-Reifiable Types, Heap Pollution](https://docs.oracle.com/javase/tutorial/java/generics/nonReifiableVarargsType.html#heap_pollution)
[^tut-restrictions]: [The Java Tutorials: Restrictions on Generics](https://docs.oracle.com/javase/tutorial/java/generics/restrictions.html)
[^tut-restrictions-primitives]: [The Java Tutorials: Restrictions on Generics, Cannot Instantiate Generic Types with Primitive Types](https://docs.oracle.com/javase/tutorial/java/generics/restrictions.html#instantiate)
[^tut-restrictions-new]: [The Java Tutorials: Restrictions on Generics, Cannot Create Instances of Type Parameters](https://docs.oracle.com/javase/tutorial/java/generics/restrictions.html#createObjects)
[^tut-restrictions-static]: [The Java Tutorials: Restrictions on Generics, Cannot Declare Static Fields Whose Types are Type Parameters](https://docs.oracle.com/javase/tutorial/java/generics/restrictions.html#createStatic)
[^tut-restrictions-cast]: [The Java Tutorials: Restrictions on Generics, Cannot Use Casts or instanceof with Parameterized Types](https://docs.oracle.com/javase/tutorial/java/generics/restrictions.html#cannotCast)
[^tut-restrictions-catch]: [The Java Tutorials: Restrictions on Generics, Cannot Create, Catch, or Throw Objects of Parameterized Types](https://docs.oracle.com/javase/tutorial/java/generics/restrictions.html#cannotCatch)
[^tut-restrictions-overload]: [The Java Tutorials: Restrictions on Generics, Cannot Overload a Method Where the Formal Parameter Types of Each Overload Erase to the Same Raw Type](https://docs.oracle.com/javase/tutorial/java/generics/restrictions.html#cannotOverload)
[^bracha-comparable]: [Gilad Bracha, Generics in the Java Programming Language, §9 More Fun with Wildcards (TreeSet and Collections.max)](https://www.oracle.com/technetwork/java/javase/generics-tutorial-159168.pdf)
[^bracha-max]: [Gilad Bracha, Generics in the Java Programming Language, §10 Converting Legacy Code to Use Generics](https://www.oracle.com/technetwork/java/javase/generics-tutorial-159168.pdf)
[^bracha-tokens]: [Gilad Bracha, Generics in the Java Programming Language, §7.3 Arrays and §8 Class Literals as Run-time Type Tokens](https://www.oracle.com/technetwork/java/javase/generics-tutorial-159168.pdf)
[^pecs]: [Dustin Marx, 2009 JavaOne: Still Effective Java (InfoWorld), on the PECS acronym Bloch introduced in the second edition of Effective Java](https://www.infoworld.com/article/2165019/2009-javaone-still-effective-java.html)
[^jls-4-4]: [Java Language Specification, Java SE 21, §4.4 Type Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.4)
[^jls-4-5]: [Java Language Specification, Java SE 21, §4.5 Parameterized Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.5)
[^jls-4-5-1]: [Java Language Specification, Java SE 21, §4.5.1 Type Arguments of Parameterized Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.5.1)
[^jls-4-6]: [Java Language Specification, Java SE 21, §4.6 Type Erasure](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.6)
[^jls-4-7]: [Java Language Specification, Java SE 21, §4.7 Reifiable Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.7)
[^jls-4-8]: [Java Language Specification, Java SE 21, §4.8 Raw Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.8)
[^jls-4-10-2]: [Java Language Specification, Java SE 21, §4.10.2 Subtyping among Class and Interface Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.10.2)
[^jls-4-12-2]: [Java Language Specification, Java SE 21, §4.12.2 Variables of Reference Type (heap pollution)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.2)
[^jls-5-1-9]: [Java Language Specification, Java SE 21, §5.1.9 Unchecked Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.9)
[^jls-5-1-10]: [Java Language Specification, Java SE 21, §5.1.10 Capture Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.10)
[^jls-6-5-5-1]: [Java Language Specification, Java SE 21, §6.5.5.1 Simple Type Names](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.5.5.1)
[^jls-8-1-2]: [Java Language Specification, Java SE 21, §8.1.2 Generic Classes and Type Parameters](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.2)
[^jls-8-1-3]: [Java Language Specification, Java SE 21, §8.1.3 Inner Classes and Enclosing Instances (static context)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.3)
[^jls-8-4-4]: [Java Language Specification, Java SE 21, §8.4.4 Generic Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.4)
[^jls-8-4-8-3]: [Java Language Specification, Java SE 21, §8.4.8.3 Requirements in Overriding and Hiding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.3)
[^jls-8-9]: [Java Language Specification, Java SE 21, §8.9 Enum Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.9)
[^jls-9-6-4-7]: [Java Language Specification, Java SE 21, §9.6.4.7 @SafeVarargs](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6.4.7)
[^jls-10-5]: [Java Language Specification, Java SE 21, §10.5 Array Store Exception](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.5)
[^jls-15-8-2]: [Java Language Specification, Java SE 21, §15.8.2 Class Literals](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.8.2)
[^jls-15-9]: [Java Language Specification, Java SE 21, §15.9 Class Instance Creation Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.9)
[^jls-15-10-1]: [Java Language Specification, Java SE 21, §15.10.1 Array Creation Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.10.1)
[^jls-15-12-4-2]: [Java Language Specification, Java SE 21, §15.12.4.2 Evaluate Arguments](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.2)
[^jls-15-12-4-5]: [Java Language Specification, Java SE 21, §15.12.4.5 Create Frame, Synchronize, Transfer Control (bridge methods)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.5)
[^jls-15-20-2]: [Java Language Specification, Java SE 21, §15.20.2 The instanceof Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.20.2)
[^jls-18]: [Java Language Specification, Java SE 21, Chapter 18 Type Inference (introduction)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-18.html)
[^jvms-4-6]: [Java Virtual Machine Specification, Java SE 21, §4.6 Methods (`ACC_BRIDGE`)](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html#jvms-4.6)
[^jvms-4-7-9]: [Java Virtual Machine Specification, Java SE 21, §4.7.9 The Signature Attribute](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html#jvms-4.7.9)
[^javap-tool]: [JDK 21 Tool Specifications: javap](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javap.html)
[^javac-xlint]: [JDK 21 Tool Specifications: javac, `-Xlint` keys (`rawtypes`, `unchecked`, `varargs`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-Xlint-custom)
[^javac-werror]: [JDK 21 Tool Specifications: javac, `-Werror`](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-Werror)
[^collections-copy]: [Collections.copy (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#copy(java.util.List,java.util.List))
[^collections-max]: [Collections.max (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#max(java.util.Collection))
[^collections-sort]: [Collections.sort (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#sort(java.util.List))
[^collections-checked]: [Collections.checkedCollection and checkedList (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#checkedCollection(java.util.Collection,java.lang.Class))
[^collection-addall]: [Collection.addAll (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#addAll(java.util.Collection))
[^collection-toarray]: [Collection.toArray(IntFunction) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#toArray(java.util.function.IntFunction))
[^list-sort]: [List.sort (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#sort(java.util.Comparator))
[^list-of]: [List.of(E...) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#of(E...))
[^comparator-comparing]: [Comparator.comparing (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html#comparing(java.util.function.Function))
[^optional-api]: [Optional (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html)
[^comparable-api]: [Comparable (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Comparable.html)
[^array-newinstance]: [Array.newInstance (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Array.html#newInstance(java.lang.Class,int))
[^class-cast]: [Class.cast (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html#cast(java.lang.Object))
[^class-getgenericsuperclass]: [Class.getGenericSuperclass (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html#getGenericSuperclass())
[^class-gettypeparameters]: [Class.getTypeParameters (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html#getTypeParameters())
[^method-isbridge]: [Method.isBridge (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Method.html#isBridge())
[^enum-api]: [Enum (Java SE 21 API): class declaration and compareTo](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#compareTo(E))
[^enummap]: [EnumMap(Class) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/EnumMap.html#%3Cinit%3E(java.lang.Class))
[^safevarargs-api]: [SafeVarargs (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/SafeVarargs.html)
[^currency-api]: [Currency (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Currency.html)
[^jep213]: [JEP 213: Milling Project Coin (JDK 9): @SafeVarargs on private instance methods](https://openjdk.org/jeps/213)
[^jep394]: [JEP 394: Pattern Matching for instanceof (JDK 16)](https://openjdk.org/jeps/394)
[^jls-4-10-3]: [Java Language Specification, Java SE 21, §4.10.3 Subtyping among Array Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.10.3)
[^record-api]: [Record (Java SE 21 API): equals](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#equals(java.lang.Object))
[^spring-ptr]: [Spring Framework API: ParameterizedTypeReference](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/ParameterizedTypeReference.html)
