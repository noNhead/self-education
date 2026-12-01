---
id: java.core-apis.lambdas-and-streams
title: "Lambdas, functional interfaces and streams"
lang: en
track: Dev/Java
module: 03-core-apis
order: 50
level: junior
levels: [junior, middle, senior]
interview_relevance: high
optional: false
outcomes:
  junior:
    - "Write lambdas and method references for the interfaces of java.util.function, and explain target typing and effectively final capture"
    - "Build stream pipelines with filter, map and a terminal operation such as toList, collect or forEach, and explain laziness and single use"
    - "Use Optional as a return value with map, orElse, orElseGet and orElseThrow instead of get()"
  middle:
    - "Aggregate data with Collectors: toMap with a merge function, groupingBy and partitioningBy with downstream collectors, joining"
    - "Use flatMap, reduce, stateful and short-circuiting operations and primitive streams, and explain the rules on side effects, non-interference and statelessness"
    - "Handle checked exceptions in lambdas, and explain how lambdas differ from anonymous classes in this, scope and evaluation"
  senior:
    - "Decide when a parallel stream helps, and explain the common ForkJoinPool, encounter order and why blocking I/O does not belong there"
    - "Explain how javac and the JVM implement lambdas (invokedynamic, LambdaMetafactory), and read stack traces from stream pipelines"
    - "Write correct money aggregations and duplicate checks with streams, using BigDecimal reduction and toMap merge functions"
prerequisites:
  - java.oop.interfaces-and-abstract-classes
  - java.core-apis.collections
  - java.core-apis.generics
tags: [lambdas, method-references, functional-interfaces, streams, collectors, optional, parallel-streams, invokedynamic]
applies_to: "Java SE 17+ (examples run on JDK 17 HotSpot; specification and API references are Java SE 21)"
estimated_minutes: 35
sources:
  - id: jls-21-ch15
    title: "The Java Language Specification, Java SE 21: Chapter 15, Expressions (§15.13 Method Reference Expressions, §15.27 Lambda Expressions)"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html
    tier: 1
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
  - id: jls-21-ch11
    title: "The Java Language Specification, Java SE 21: Chapter 11, Exceptions"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html
    tier: 1
  - id: jvms-21-ch6
    title: "The Java Virtual Machine Specification, Java SE 21: Chapter 6, The Java Virtual Machine Instruction Set (invokedynamic)"
    url: https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html
    tier: 1
  - id: jdk21-function-package
    title: "Java SE 21 API: package java.util.function, Function, Predicate"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/function/package-summary.html
    tier: 1
  - id: jdk21-stream-package
    title: "Java SE 21 API: package java.util.stream (package documentation)"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html
    tier: 1
  - id: jdk21-stream
    title: "Java SE 21 API: Stream, IntStream, LongStream, Collectors"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html
    tier: 1
  - id: jdk21-optional
    title: "Java SE 21 API: Optional"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html
    tier: 1
  - id: jdk21-util
    title: "Java SE 21 API: Comparator, Iterable, Collection, Map, LinkedHashMap, Record, UncheckedIOException, BigDecimal"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html
    tier: 1
  - id: jdk21-concurrent
    title: "Java SE 21 API: ForkJoinPool, CompletableFuture"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ForkJoinPool.html
    tier: 1
  - id: jdk21-lambdametafactory
    title: "Java SE 21 API: LambdaMetafactory"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/LambdaMetafactory.html
    tier: 1
  - id: tutorial-lambdas
    title: "The Java Tutorials: Lambda Expressions, Method References, When to Use Nested Classes, Local Classes, Anonymous Classes, and Lambda Expressions"
    url: https://docs.oracle.com/javase/tutorial/java/javaOO/lambdaexpressions.html
    tier: 1
  - id: tutorial-aggregate
    title: "The Java Tutorials: Aggregate Operations (Pipelines and Streams, Parallelism) and Fork/Join"
    url: https://docs.oracle.com/javase/tutorial/collections/streams/index.html
    tier: 1
  - id: devjava-optionals
    title: "Dev.java (Oracle): Using Optionals"
    url: https://dev.java/learn/api/collections-and-streams/streams/optionals/
    tier: 1
verification:
  status: verified
  checked_at: 2026-12-01
  checked_by: [verify-content]
---

# Lambdas, functional interfaces and streams

> **Why it matters:** lambdas and streams let Java code filter, transform and aggregate collections by describing what to do rather than writing the loop, and the JDK's own APIs take functional interfaces as parameters.[^tut-streams][^func-pkg] A junior writes and reads pipelines every day. A middle developer picks the right collector and knows the rules that keep a pipeline correct. A senior engineer decides whether a parallel stream helps, reads a stack trace that runs through a pipeline, and makes sure money totals and duplicate checks are exact.

## TL;DR

- A **lambda expression** is like a method without a name: parameters and a body. It has no type of its own; its **target type** must be a functional interface, an interface with one abstract method.[^jls-15-27][^jls-15-27-3] A **method reference** (`String::length`) refers to an existing method or constructor; the Java Tutorials describe method references as compact lambdas for methods that already have a name.[^jls-15-13][^tut-methodref]
- A lambda may use local variables of the enclosing code only if they are **final or effectively final**, and `this` inside a lambda means the same as outside it.[^jls-15-27-2]
- A **stream pipeline** is a source, zero or more **intermediate** operations (`filter`, `map`) and one **terminal** operation (`toList`, `collect`, `forEach`). Intermediate operations are lazy: nothing runs until the terminal operation starts, and a stream can be traversed only once.[^stream-ops][^stream-pkg]
- `Collectors.toMap` throws `IllegalStateException` on a duplicate key unless you pass a merge function; `groupingBy` and `partitioningBy` take downstream collectors such as `counting()` and `mapping(…)`.[^collectors-tomap][^collectors-groupingby-downstream]
- Behavioural parameters must not modify the stream source and should be stateless; side effects are discouraged, and some may be skipped altogether.[^non-interference][^statelessness][^side-effects]
- `Optional` is meant mainly as a **return type** for "no result"; prefer `orElseThrow()` over `get()`, and `orElseGet` when the default is expensive.[^optional-api][^optional-get][^devjava-optionals]
- Parallel streams run on the fork/join framework (on JDK 17, in the common `ForkJoinPool` that the whole JVM shares); they are not automatically faster, and they need associative, stateless, non-interfering functions.[^tut-forkjoin][^forkjoinpool][^tut-parallel][^reduction]

## Junior: lambdas, method references and first pipelines

### From an anonymous class to a lambda

To pass behaviour to a method without lambdas, you write an anonymous class; the Java Tutorials show how a lambda expression replaces one with less code.[^tut-lambda] A lambda expression is like a method, with a list of formal parameters and a body, which is an expression or a block.[^jls-15-27] Here are three ways to sort payment IDs by length:

```java title="FirstLambda.java"
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public class FirstLambda {
    public static void main(String[] args) {
        List<String> ids = new ArrayList<>(List.of("TX-300", "TX-1", "TX-20"));

        Comparator<String> byLengthOld = new Comparator<String>() {   // anonymous class
            @Override
            public int compare(String a, String b) {
                return Integer.compare(a.length(), b.length());
            }
        };
        Comparator<String> byLength = (a, b) -> Integer.compare(a.length(), b.length());
        Comparator<String> byLengthRef = Comparator.comparingInt(String::length);

        ids.sort(byLengthOld);
        System.out.println(ids);
        ids.sort(byLength.reversed());
        System.out.println(ids);
        ids.sort(byLengthRef);
        System.out.println(ids);
    }
}
```

Output:

```text
[TX-1, TX-20, TX-300]
[TX-300, TX-20, TX-1]
[TX-1, TX-20, TX-300]
```

The syntax has a few forms, all from JLS §15.27:[^jls-15-27]

| Form | Example | Meaning |
|------|---------|---------|
| No parameters | `() -> 42` | Parentheses are required |
| One inferred-type parameter | `x -> x + 1` | Parentheses are optional |
| Several parameters | `(a, b) -> a + b` | Types inferred |
| Declared types | `(int a, int b) -> a + b` | Mixing declared and inferred types in one list is illegal |
| Block body | `x -> { return x + 1; }` | Needs `return` when a value is expected |

Evaluating a lambda expression only creates an object; the body runs later, when a method of the functional interface is called.[^jls-15-27]

### Target typing: a lambda needs a functional interface

A lambda has no type of its own. It may appear only in an assignment context, an invocation context (a method argument) or a casting context, and its type is the functional interface type it is assigned to, called the **target type**.[^jls-15-27][^jls-15-27-3][^func-pkg] A functional interface has exactly one abstract method; [Interfaces and abstract classes](../../02-oop/interfaces-and-abstract-classes/) explains the definition and `@FunctionalInterface`. So the same text can become two different objects:

```java title="TargetType.java"
import java.util.function.Function;
import java.util.function.Predicate;

public class TargetType {
    public static void main(String[] args) {
        Predicate<String> isBlank = s -> s.isBlank();          // boolean test(String)
        Function<String, Integer> length = s -> s.length();    // Integer apply(String)
        Function<String, Boolean> isBlank2 = s -> s.isBlank(); // same text, other target type

        System.out.println(isBlank.test("  "));
        System.out.println(length.apply("TX-1"));
        System.out.println(isBlank2.apply("TX-1"));
    }
}
```

Output:

```text
true
4
false
```

Without a functional interface as the target, the code does not compile.[^jls-15-27-3] `Object task = () -> System.out.println("run");` gives, with javac 17:

```text
NoTarget.java:3: error: incompatible types: Object is not a functional interface
        Object task = () -> System.out.println("run");
                      ^
```

### Captured variables must be effectively final

A lambda can read local variables and parameters of the method that contains it, but only if they are **final or effectively final**.[^jls-15-27-2] A local variable with an initializer is effectively final if it is never assigned again and never incremented or decremented.[^jls-4-12-4] Fields are not covered by this rule: the restriction applies to local variables, formal parameters and exception parameters.[^jls-15-27-2]

```java title="Capture.java"
import java.util.List;
import java.util.function.Predicate;

public class Capture {
    private int checked = 0;                       // a field, not a local variable

    void run(List<Long> amounts) {
        long limit = 10_000;                       // effectively final: never reassigned
        Predicate<Long> overLimit = amount -> {
            checked++;                             // allowed: this.checked is a field
            return amount > limit;
        };
        for (Long amount : amounts) {
            System.out.println(amount + " over limit: " + overLimit.test(amount));
        }
        System.out.println("checked " + checked);
    }

    public static void main(String[] args) {
        new Capture().run(List.of(500L, 25_000L));
    }
}
```

Output:

```text
500 over limit: false
25000 over limit: true
checked 2
```

If you add `limit = 20_000;` after the lambda, `limit` is no longer effectively final, and javac 17 rejects the lambda:

```text
CaptureError.java:6: error: local variables referenced from a lambda expression must be final or effectively final
        Predicate<Long> overLimit = amount -> amount > limit;
                                                       ^
```

The JLS explains the reason: capturing local variables that keep changing would likely introduce concurrency problems.[^jls-15-27-2] The variable of an enhanced `for` loop is a new variable on each iteration, so a lambda may capture it; the counter `i` of a classic `for` loop is incremented, so it may not.[^jls-15-27-2]

Inside a lambda body, `this` and `super` mean the same as in the surrounding code.[^jls-15-27-2] In `Capture`, `checked++` updates the field of the `Capture` object that called `run`. The Middle layer compares this with anonymous classes.

### Method references: four kinds

When a lambda does nothing but call an existing method, the Java Tutorials suggest referring to that method by name with a method reference. They name four kinds:[^tut-methodref]

| Kind | Syntax | Equivalent lambda |
|------|--------|-------------------|
| Static method | `Integer::parseInt` | `s -> Integer.parseInt(s)` |
| Instance method of a particular object | `audit::add` | `x -> audit.add(x)` |
| Instance method of an arbitrary object of a type | `BigDecimal::add` | `(a, b) -> a.add(b)` |
| Constructor | `BigDecimal::new`, `ArrayList::new` | `s -> new BigDecimal(s)`, `() -> new ArrayList<>()` |

In the third kind, the first parameter of the functional interface becomes the object the method is called on, and the other parameters become its arguments.[^jls-15-13-3] When a method is overloaded, the functional interface's parameter types select the overload.[^jls-15-13]

```java title="MethodRefs.java"
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.function.BinaryOperator;
import java.util.function.Consumer;
import java.util.function.Function;
import java.util.function.Supplier;

public class MethodRefs {
    public static void main(String[] args) {
        Function<String, Integer> parseInt = Integer::parseInt;       // 1. static method
        List<String> audit = new ArrayList<>();
        Consumer<String> record = audit::add;                         // 2. method of a particular object
        BinaryOperator<BigDecimal> add = BigDecimal::add;             // 3. method of an arbitrary object
        Function<String, BigDecimal> parseAmount = BigDecimal::new;   // 4. constructor
        Supplier<List<String>> newList = ArrayList::new;              // 4. constructor, no arguments

        System.out.println(parseInt.apply("42") + 1);
        record.accept("TX-1 approved");
        System.out.println(audit);
        System.out.println(add.apply(parseAmount.apply("10.50"), new BigDecimal("0.25")));
        System.out.println(newList.get().isEmpty());
    }
}
```

Output:

```text
43
[TX-1 approved]
10.75
true
```

The JLS also allows `super::method` and array constructors such as `int[]::new`.[^jls-15-13]

### The functional interfaces of java.util.function

`java.util.function` has general-purpose functional interfaces that the JDK itself uses and that cover common requirements, so you seldom need to declare your own.[^func-pkg] The basic shapes are:[^func-pkg]

| Interface | Method | Shape | Typical use |
|-----------|--------|-------|-------------|
| `Function<T, R>` | `R apply(T t)` | T to R | `map` |
| `Predicate<T>` | `boolean test(T t)` | T to boolean | `filter`, `removeIf` |
| `Consumer<T>` | `void accept(T t)` | T to nothing | `forEach` |
| `Supplier<T>` | `T get()` | nothing to T | `orElseGet`, factories |
| `UnaryOperator<T>` | `T apply(T t)` | extends `Function<T, T>` | `Stream.iterate` |
| `BinaryOperator<T>` | `T apply(T t, T u)` | extends `BiFunction<T, T, T>` | `reduce` |

A `Bi` prefix adds a second parameter (`BiFunction<T, U, R>`). Primitive specializations avoid boxing and follow a naming scheme: `IntPredicate` takes an `int`, `ToLongFunction<T>` returns a `long`, `IntToDoubleFunction` does both.[^func-pkg] The interfaces also have default methods for combining them: `Function.andThen` and `compose`, `Predicate.and`, `or` and `negate`.[^function-api][^predicate-api]

```java title="CoreInterfaces.java"
import java.util.function.BinaryOperator;
import java.util.function.Function;
import java.util.function.IntPredicate;
import java.util.function.Predicate;
import java.util.function.Supplier;
import java.util.function.UnaryOperator;

public class CoreInterfaces {
    public static void main(String[] args) {
        Function<String, String> trim = String::trim;
        Function<String, String> normalize = trim.andThen(String::toUpperCase);
        UnaryOperator<Long> addFee = cents -> cents + 30;
        BinaryOperator<Long> sum = Long::sum;
        Predicate<String> isIban = s -> s.startsWith("DE");
        Predicate<String> isForeign = isIban.negate();
        IntPredicate isEven = n -> n % 2 == 0;                 // int in, no boxing
        Supplier<String> newId = () -> "TX-" + 1001;

        System.out.println(normalize.apply("  eur "));
        System.out.println(addFee.apply(1_000L));
        System.out.println(sum.apply(250L, 750L));
        System.out.println(isForeign.test("FR7630006000011234567890189"));
        System.out.println(isEven.test(7));
        System.out.println(newId.get());
    }
}
```

Output:

```text
EUR
1030
1000
true
false
TX-1001
```

The collection methods from [Collections](../collections/) take these interfaces too: `Collection.removeIf` takes a `Predicate`, `Iterable.forEach` a `Consumer`, `Map.forEach` a `BiConsumer`, `Map.computeIfAbsent` a `Function` and `Map.merge` a `BiFunction`.[^collection-removeif][^iterable-foreach][^map-api] `Iterable.forEach` performs the action in iteration order, if that order is specified.[^iterable-foreach]

### Comparators built from lambdas

`Comparator` is a functional interface with static and default methods that build comparators from key extractors.[^comparator] `Comparator.comparing` takes a `Function<? super T, ? extends U>` that extracts a `Comparable` key; [Generics](../generics/) explains those wildcards. `thenComparing` adds a tie-breaker and `reversed()` reverses the order.[^comparator]

```java title="SortPayments.java"
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public class SortPayments {
    record Payment(String id, String currency, long amountCents) {}

    public static void main(String[] args) {
        List<Payment> payments = new ArrayList<>(List.of(
                new Payment("TX-1", "USD", 900),
                new Payment("TX-2", "EUR", 700),
                new Payment("TX-3", "EUR", 900)));

        payments.sort(Comparator.comparing(Payment::currency)
                .thenComparing(Payment::amountCents, Comparator.reverseOrder()));
        payments.forEach(p -> System.out.println(p));

        payments.sort(Comparator.comparingLong(Payment::amountCents).reversed());
        System.out.println(payments.get(0).id());
    }
}
```

Output:

```text
Payment[id=TX-3, currency=EUR, amountCents=900]
Payment[id=TX-2, currency=EUR, amountCents=700]
Payment[id=TX-1, currency=USD, amountCents=900]
TX-3
```

`comparingLong` takes a `ToLongFunction`, so the key is extracted as a primitive `long`.[^comparator][^func-pkg]

### Streams: source, intermediate operations, terminal operation

A stream is not a data structure: it carries elements from a source, such as a collection, an array or a generator function, through a pipeline of operations, and it does not modify its source.[^stream-pkg] A pipeline has three parts:[^stream-ops][^tut-streams]

1. A **source**: `payments.stream()`, `Stream.of(…)`, `Arrays.stream(array)`.
2. Zero or more **intermediate operations**, such as `filter` and `map`. Each returns a new stream.[^stream-ops]
3. One **terminal operation**, such as `toList()`, `collect(…)`, `forEach(…)`, `count()` or `sum()`, which produces a result or a side effect.[^stream-ops][^stream-api]

The diagram shows the pipeline of the next example: the list is the source, two filters and a map are intermediate operations, and `toList()` is the terminal operation that produces the result.[^stream-ops]

```mermaid
flowchart LR
  src["payments.stream()"] -->|"elements"| f1["filter: EUR"]
  f1 -->|"matching"| f2["filter: over 1000"]
  f2 -->|"matching"| m["map: id"]
  m -->|"ids"| t["toList()"]
  t -->|"returns"| r["List of String"]
```

```java title="FirstPipeline.java"
import java.util.List;

public class FirstPipeline {
    record Payment(String id, String currency, long amountCents) {}

    public static void main(String[] args) {
        List<Payment> payments = List.of(
                new Payment("TX-1", "EUR", 1_500),
                new Payment("TX-2", "USD", 900),
                new Payment("TX-3", "EUR", 25_000));

        List<String> bigEuroIds = payments.stream()           // source
                .filter(p -> p.currency().equals("EUR"))      // intermediate
                .filter(p -> p.amountCents() > 1_000)         // intermediate
                .map(Payment::id)                             // intermediate
                .toList();                                    // terminal
        System.out.println(bigEuroIds);

        long euroTotal = payments.stream()
                .filter(p -> p.currency().equals("EUR"))
                .mapToLong(Payment::amountCents)
                .sum();
        System.out.println(euroTotal);

        payments.stream().map(Payment::id).forEach(System.out::println);
        System.out.println(payments.size());                  // the source is unchanged
    }
}
```

Output:

```text
[TX-1, TX-3]
26500
TX-1
TX-2
TX-3
3
```

`Stream.toList()` (Java 16+) returns an **unmodifiable** list in encounter order; any mutator throws `UnsupportedOperationException`.[^stream-tolist] [Immutable objects](../../02-oop/immutability/) shows why that matters. The Java Tutorials call the operations of a pipeline aggregate operations and point out the difference from a loop: they use **internal iteration**, so your code says *what* to do with the elements and the JDK decides *how* to iterate.[^tut-streams]

### Laziness and single use

Intermediate operations are always lazy: calling `filter` only builds a new stream, and traversal of the source does not begin until the terminal operation runs.[^stream-ops] After the terminal operation, the pipeline is consumed and cannot be used again; a stream implementation may throw `IllegalStateException` when it detects reuse.[^stream-ops][^stream-api]

```java title="Laziness.java"
import java.util.List;
import java.util.stream.Stream;

public class Laziness {
    public static void main(String[] args) {
        Stream<String> pipeline = Stream.of("TX-1", "TX-2", "TX-3")
                .filter(id -> {
                    System.out.println("filter " + id);
                    return !id.equals("TX-2");
                })
                .map(id -> {
                    System.out.println("map " + id);
                    return id.toLowerCase();
                });
        System.out.println("pipeline built");

        List<String> result = pipeline.toList();               // the terminal operation runs it
        System.out.println(result);

        try {
            pipeline.toList();                                 // second use of the same stream
        } catch (IllegalStateException e) {
            System.out.println("IllegalStateException: " + e.getMessage());
        }
    }
}
```

Output on JDK 17:

```text
pipeline built
filter TX-1
map TX-1
filter TX-2
filter TX-3
map TX-3
[tx-1, tx-3]
IllegalStateException: stream has already been operated upon or closed
```

Nothing printed before `toList()`. Then each element went through `filter` and `map` before the next element started: the package documentation describes this as fusing the operations into a single pass over the data.[^stream-ops] To traverse the data again, ask the source for a new stream.[^stream-ops]

### Optional: a result that may be missing

`Optional<T>` is a container that may or may not hold a non-null value.[^optional-api] Its API note says it is primarily intended as a method return type where there is a clear need to represent "no result" and where `null` is likely to cause errors, and that a variable of type `Optional` should never itself be `null`.[^optional-api] Stream operations such as `findFirst()` return one.[^stream-findfirst]

```java title="OptionalBasics.java"
import java.util.List;
import java.util.Optional;

public class OptionalBasics {
    record Account(String id, String ownerEmail) {}

    static final List<Account> ACCOUNTS = List.of(
            new Account("ACC-1", "ann@example.com"),
            new Account("ACC-2", null));

    static Optional<Account> findAccount(String id) {
        return ACCOUNTS.stream().filter(a -> a.id().equals(id)).findFirst();
    }

    public static void main(String[] args) {
        System.out.println(findAccount("ACC-1").map(Account::ownerEmail).orElse("no email"));
        System.out.println(findAccount("ACC-2").map(Account::ownerEmail).orElse("no email"));
        System.out.println(findAccount("ACC-9").isPresent());
        findAccount("ACC-1").ifPresent(a -> System.out.println("found " + a.id()));
        try {
            Account a = findAccount("ACC-9")
                    .orElseThrow(() -> new IllegalArgumentException("unknown account ACC-9"));
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

Output:

```text
ann@example.com
no email
false
found ACC-1
unknown account ACC-9
```

`map` applies a function to the value if one is present, and returns an empty `Optional` if the function returns `null`, which is why `ACC-2` printed "no email".[^optional-map] `orElse` returns the value or the given default, `ifPresent` runs an action only when there is a value, and `orElseThrow(supplier)` throws the exception the supplier creates.[^optional-orelse][^optional-ifpresent][^optional-orelsethrow-supplier]

Use `Optional` the way it was designed:

- Return it from methods that may have no result; never return `null` from a method whose return type is `Optional`.[^optional-api]
- `get()` throws `NoSuchElementException` when the value is absent, and its API note names `orElseThrow()` (Java 10+) as the preferred alternative.[^optional-get][^optional-orelsethrow]
- Oracle's dev.java tutorial lists rules for `Optional`, including "Do not use optional in fields, method parameters, collections, and maps."[^devjava-optionals] A field or parameter of type `Optional` can itself hold `null`, which the API note says an `Optional` variable never should, and the same tutorial reminds you that `Optional` objects are not serializable.[^optional-api][^devjava-optionals]

## Middle: collectors, reduction and the rules behind streams

### Collectors: toMap, groupingBy, partitioningBy

`collect(Collector)` performs a **mutable reduction**: it accumulates elements into a container such as a `List`, `Map` or `StringBuilder`.[^stream-collect][^mutable-reduction] `Collectors` has ready-made collectors, and many take a **downstream** collector that reduces the elements of each group.[^mutable-reduction][^collectors-groupingby-downstream]

| Collector | Result |
|-----------|--------|
| `toList()`, `toSet()`, `toCollection(ArrayList::new)` | A collection; `toList()` gives no guarantee on the type or mutability of the list[^collectors-tolist] |
| `toMap(keyFn, valueFn)` | A map; `IllegalStateException` on a duplicate key[^collectors-tomap] |
| `toMap(keyFn, valueFn, mergeFn)` | A map; values for equal keys are combined by `mergeFn`[^collectors-tomap-merge] |
| `groupingBy(classifier)` | `Map<K, List<T>>`[^collectors-groupingby] |
| `groupingBy(classifier, downstream)` | `Map<K, D>`, each group reduced by `downstream`[^collectors-groupingby-downstream] |
| `partitioningBy(predicate)` | `Map<Boolean, List<T>>` with both keys always present[^collectors-partitioningby] |
| `counting()`, `summingLong(…)`, `mapping(fn, downstream)`, `joining(",")` | Typical downstream collectors[^collectors-counting][^collectors-summinglong][^collectors-mapping][^collectors-joining] |

```java title="CollectorsDemo.java"
import static java.util.stream.Collectors.*;

import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class CollectorsDemo {
    record Payment(String txId, String merchant, long amountCents) {}

    public static void main(String[] args) {
        List<Payment> payments = List.of(
                new Payment("TX-1", "coffee", 450),
                new Payment("TX-2", "books", 1_999),
                new Payment("TX-3", "coffee", 320),
                new Payment("TX-4", "travel", 25_000));

        Map<String, Long> countByMerchant = payments.stream()
                .collect(groupingBy(Payment::merchant, TreeMap::new, counting()));
        Map<String, Long> centsByMerchant = payments.stream()
                .collect(groupingBy(Payment::merchant, TreeMap::new, summingLong(Payment::amountCents)));
        Map<String, String> idsByMerchant = payments.stream()
                .collect(groupingBy(Payment::merchant, TreeMap::new, mapping(Payment::txId, joining(","))));
        Map<Boolean, List<String>> large = payments.stream()
                .collect(partitioningBy(p -> p.amountCents() >= 10_000, mapping(Payment::txId, toList())));

        System.out.println(countByMerchant);
        System.out.println(centsByMerchant);
        System.out.println(idsByMerchant);
        System.out.println("large: " + large.get(true) + ", small: " + large.get(false));
    }
}
```

Output:

```text
{books=1, coffee=2, travel=1}
{books=1999, coffee=770, travel=25000}
{books=TX-2, coffee=TX-1,TX-3, travel=TX-4}
large: [TX-4], small: [TX-1, TX-2, TX-3]
```

`groupingBy` gives no guarantee on the type of the map it returns,[^collectors-groupingby] so the example passes `TreeMap::new` as the map factory to get sorted keys and a predictable printout.[^collectors-groupingby-factory]

`toMap` is where real data bites. A feed of exchange rates that repeats a currency fails at the `collect` call:

```java title="ToMapDemo.java"
import static java.util.stream.Collectors.toMap;

import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class ToMapDemo {
    record Rate(String currency, String rate) {}

    public static void main(String[] args) {
        List<Rate> feed = List.of(
                new Rate("USD", "1.08"),
                new Rate("GBP", "0.85"),
                new Rate("USD", "1.09"));              // the feed repeats a currency

        try {
            Map<String, String> rates = feed.stream()
                    .collect(toMap(Rate::currency, Rate::rate));
            System.out.println(rates);
        } catch (IllegalStateException e) {
            System.out.println("IllegalStateException: " + e.getMessage());
        }

        Map<String, String> latest = feed.stream()
                .collect(toMap(Rate::currency, Rate::rate,
                        (older, newer) -> newer,           // merge function: keep the later one
                        TreeMap::new));                    // map factory: sorted keys
        System.out.println(latest);
    }
}
```

Output on JDK 17:

```text
IllegalStateException: Duplicate key USD (attempted merging values 1.08 and 1.09)
{GBP=0.85, USD=1.09}
```

The two-argument `toMap` throws `IllegalStateException` when mapped keys contain duplicates according to `equals`, and its documentation tells you to use the three-argument form if duplicates are possible.[^collectors-tomap] The merge function decides what a duplicate means: keep the first, keep the last, add them up, or fail with your own message.[^collectors-tomap-merge] Choosing it is a business decision, not a syntax detail.

### Choosing the result container

Three ways to end a pipeline in a list behave differently:

```java title="ToListDemo.java"
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

public class ToListDemo {
    public static void main(String[] args) {
        List<String> ids = Stream.of("TX-1", "TX-2").toList();
        try {
            ids.add("TX-3");
        } catch (UnsupportedOperationException e) {
            System.out.println("toList(): UnsupportedOperationException");
        }
        List<String> mutable = Stream.of("TX-1", "TX-2").collect(Collectors.toCollection(ArrayList::new));
        mutable.add("TX-3");
        System.out.println(mutable);

        System.out.println(Stream.of("TX-1", null).toList());          // null elements are allowed
        try {
            Stream.of("TX-1", null).collect(Collectors.toUnmodifiableList());
        } catch (NullPointerException e) {
            System.out.println("toUnmodifiableList(): NullPointerException");
        }
    }
}
```

Output:

```text
toList(): UnsupportedOperationException
[TX-1, TX-2, TX-3]
[TX-1, null]
toUnmodifiableList(): NullPointerException
```

`Stream.toList()` is unmodifiable; the default implementation in `Stream` is specified as if built by `Collections.unmodifiableList(new ArrayList<>(Arrays.asList(this.toArray())))`, and on JDK 17 it accepted a `null` element, as the output shows.[^stream-tolist] `Collectors.toUnmodifiableList()` (Java 10+) rejects `null` with `NullPointerException`.[^collectors-tounmodifiablelist] `Collectors.toList()` makes no promise about mutability, so code that adds to its result relies on behaviour the API does not guarantee; when you need a mutable list, ask for one with `toCollection(ArrayList::new)`.[^collectors-tolist]

### flatMap and reduce

`flatMap` replaces each element with the contents of a stream produced from it: a one-to-many transformation followed by flattening.[^stream-flatmap] `reduce(identity, accumulator)` combines all elements into one value. The identity must be an identity for the accumulator (`accumulator.apply(identity, t)` equals `t`), and the accumulator must be **associative**.[^stream-reduce] Without an identity, `reduce(accumulator)` returns an `Optional`, empty for an empty stream.[^stream-reduce-optional]

```java title="FlatMapReduce.java"
import java.util.List;
import java.util.Optional;
import java.util.stream.Stream;

public class FlatMapReduce {
    record Order(String id, List<String> skus) {}

    public static void main(String[] args) {
        List<Order> orders = List.of(
                new Order("O-1", List.of("book", "pen")),
                new Order("O-2", List.of()),
                new Order("O-3", List.of("pen", "lamp")));

        List<String> skus = orders.stream()
                .flatMap(o -> o.skus().stream())       // one order -> zero or more SKUs
                .distinct()
                .sorted()
                .toList();
        System.out.println(skus);

        int total = Stream.of(5, 10, 20).reduce(0, Integer::sum);
        Optional<Integer> max = Stream.of(5, 10, 20).reduce(Integer::max);
        Optional<Integer> none = Stream.<Integer>empty().reduce(Integer::max);
        System.out.println(total + " " + max + " " + none);

        System.out.println((0.1 + 0.2) + 0.3);                // grouping changes a double sum
        System.out.println(0.1 + (0.2 + 0.3));
    }
}
```

Output on JDK 17:

```text
[book, lamp, pen]
35 Optional[20] Optional.empty
0.6000000000000001
0.6
```

The `Optional` printout is JDK 17's `toString`; its exact format is unspecified.[^optional-tostring] The last two lines show why associativity matters. Addition of real numbers is associative, but `double` addition rounds, so the grouping changes the result. A parallel reduction groups elements differently from a sequential one, and the documentation of `summingDouble` warns that the sum can vary with the order in which values are added.[^associativity][^collectors-summingdouble] For money, use `long` minor units or `BigDecimal`; the Senior layer shows the `BigDecimal` version.

### Stateful and short-circuiting operations

Intermediate operations are **stateless** (`filter`, `map`: each element is processed on its own) or **stateful** (`distinct`, `sorted`: they may need earlier elements, and sorting needs the whole input before it can emit anything).[^stream-ops] A **short-circuiting** operation may finish without the whole input: `limit` and `takeWhile` as intermediate operations, `findFirst`, `anyMatch` and their relatives as terminal ones. A short-circuiting operation is what lets a pipeline on an infinite stream finish.[^stream-ops][^stream-limit][^stream-anymatch]

```java title="ShortCircuit.java"
import java.util.stream.Stream;

public class ShortCircuit {
    public static void main(String[] args) {
        int firstOver100 = Stream.iterate(1, n -> n * 2)       // infinite: 1, 2, 4, 8, ...
                .peek(n -> System.out.print(n + " "))
                .filter(n -> n > 100)
                .findFirst()
                .orElseThrow();
        System.out.println("-> " + firstOver100);

        boolean anyRefund = Stream.of("PAY", "REFUND", "PAY", "PAY")
                .peek(t -> System.out.print(t + " "))
                .anyMatch(t -> t.equals("REFUND"));
        System.out.println("-> " + anyRefund);

        String first = Stream.of("TX-2", "TX-3", "TX-1")
                .peek(id -> System.out.print("before " + id + "; "))
                .sorted()                                     // stateful: needs every element
                .peek(id -> System.out.print("after " + id + "; "))
                .findFirst()
                .orElseThrow();
        System.out.println("-> " + first);

        System.out.println(Stream.iterate(1, n -> n <= 1_000, n -> n * 10).toList());
    }
}
```

Output on JDK 17:

```text
1 2 4 8 16 32 64 128 -> 128
PAY REFUND -> true
before TX-2; before TX-3; before TX-1; after TX-1; -> TX-1
[1, 10, 100, 1000]
```

`Stream.iterate(seed, f)` is infinite; the three-argument `iterate(seed, hasNext, next)` (Java 9+) stops like a `for` loop.[^stream-iterate] `Stream.generate(supplier)` is infinite and unordered.[^stream-generate] On ordered streams, `sorted` and `distinct` are stable: equal elements keep their encounter order, and `distinct` keeps the first of each duplicate.[^stream-sorted][^stream-distinct]

### Primitive streams and boxing

`IntStream`, `LongStream` and `DoubleStream` are streams of primitive values.[^stream-pkg] A `Stream<Integer>` holds `Integer` objects, and a boxing conversion may need to allocate a new wrapper object.[^jls-5-1-7] The primitive streams add numeric terminal operations: `sum()`, `average()` (an `OptionalDouble`, empty for an empty stream) and `summaryStatistics()`. `boxed()` goes back to a `Stream<Long>` or `Stream<Integer>`.[^longstream-sum][^longstream-average][^longstream-boxed]

```java title="PrimitiveStreams.java"
import java.util.List;
import java.util.LongSummaryStatistics;
import java.util.OptionalDouble;
import java.util.stream.IntStream;

public class PrimitiveStreams {
    record Payment(String id, long amountCents) {}

    public static void main(String[] args) {
        List<Payment> payments = List.of(
                new Payment("TX-1", 450), new Payment("TX-2", 1_999), new Payment("TX-3", 320));

        long sum = payments.stream().mapToLong(Payment::amountCents).sum();
        OptionalDouble avg = payments.stream().mapToLong(Payment::amountCents).average();
        LongSummaryStatistics stats = payments.stream()
                .mapToLong(Payment::amountCents).summaryStatistics();
        System.out.println(sum + " " + avg);
        System.out.println(stats.getMin() + " " + stats.getMax() + " " + stats.getCount());

        System.out.println(IntStream.rangeClosed(1, 5).sum());
        List<Integer> boxed = IntStream.range(0, 3).boxed().toList();   // int -> Integer
        System.out.println(boxed);
        System.out.println(IntStream.empty().average());
    }
}
```

Output on JDK 17:

```text
2769 OptionalDouble[923.0]
320 1999 3
15
[0, 1, 2]
OptionalDouble.empty
```

### Side effects, non-interference and statelessness

The functions you pass to stream operations are called **behavioural parameters**, and the package documentation sets two rules for them:[^non-interference][^statelessness][^stream-api]

- **Non-interference:** they must not modify the stream's source during the pipeline. This applies to all pipelines, not only parallel ones; unless the source is a concurrent collection, modifying it can cause exceptions, incorrect answers or nonconformant behaviour.[^non-interference]
- **Statelessness:** in most cases their result must not depend on state that can change while the pipeline runs; otherwise results may be nondeterministic or incorrect.[^statelessness]

Side effects in behavioural parameters are discouraged in general. Unless stated otherwise, there is no guarantee that they are visible to other threads, that they run in the same thread for the same element, or that they run at all: an implementation may skip operations that cannot affect the result.[^side-effects]

```java title="SideEffects.java"
import java.util.ArrayList;
import java.util.List;

public class SideEffects {
    public static void main(String[] args) {
        List<String> ids = List.of("TX-1", "TX-2", "TX-3");

        long count = ids.stream().peek(id -> System.out.println("peek " + id)).count();
        System.out.println("count = " + count);

        List<String> flagged = new ArrayList<>();
        ids.stream().filter(id -> !id.equals("TX-2")).forEach(flagged::add);  // works, but discouraged
        List<String> flagged2 = ids.stream().filter(id -> !id.equals("TX-2")).toList();
        System.out.println(flagged + " " + flagged2);

        List<String> queue = new ArrayList<>(ids);
        try {
            queue.stream().forEach(id -> queue.add(id + "-retry"));       // modifies the source
        } catch (RuntimeException e) {
            System.out.println(e.getClass().getName());
        }
    }
}
```

Output on JDK 17:

```text
count = 3
[TX-1, TX-3] [TX-1, TX-3]
java.util.ConcurrentModificationException
```

- `peek` printed nothing. The API note of `count()` says an implementation may compute the count directly from the source without running the pipeline, and then intermediate operations are not evaluated.[^stream-count] JDK 17 did exactly that for a `List` source.
- Adding to an outside `ArrayList` from `forEach` works sequentially, but the package documentation uses this very pattern as its example of unnecessary side effects: in parallel, the non-thread-safe `ArrayList` would give incorrect results, and `toList()` or a collector does the job without side effects.[^side-effects]
- Adding to the source from `forEach` broke non-interference, and JDK 17's `ArrayList` reported it with `ConcurrentModificationException`.[^non-interference]

### Checked exceptions in lambdas

A lambda body may throw a checked exception only if the function type it implements declares it in its `throws` clause.[^jls-11-2-3] `Function.apply` declares none,[^function-api] so a method that throws `IOException` cannot be called directly inside `map`. [Exceptions](../exceptions/) shows the compiler errors; the usual fix is to catch the checked exception inside the lambda, or in a small helper, and rethrow it wrapped in an unchecked one. `UncheckedIOException` exists for `IOException`.[^uncheckedioexception]

```java title="CheckedInLambda.java"
import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.List;

public class CheckedInLambda {
    static String readStatement(String accountId) throws IOException {
        if (accountId.startsWith("X")) {
            throw new IOException("statement store unavailable for " + accountId);
        }
        return "statement of " + accountId;
    }

    static String readStatementUnchecked(String accountId) {
        try {
            return readStatement(accountId);
        } catch (IOException e) {
            throw new UncheckedIOException(e);                 // keeps the original as the cause
        }
    }

    public static void main(String[] args) {
        System.out.println(List.of("ACC-1", "ACC-2").stream()
                .map(CheckedInLambda::readStatementUnchecked).toList());
        try {
            List.of("ACC-1", "X-9").stream().map(CheckedInLambda::readStatementUnchecked).toList();
        } catch (UncheckedIOException e) {
            System.out.println("failed: " + e.getCause().getMessage());
        }
    }
}
```

Output:

```text
[statement of ACC-1, statement of ACC-2]
failed: statement store unavailable for X-9
```

The caller of the pipeline catches the unchecked exception and can unwrap the original with `getCause()`. If every element needs a checked operation and the caller must handle the checked exception, a plain loop is often clearer than a stream; that is a judgement call, not a rule.

### Lambdas versus anonymous classes

A lambda is not shorthand for an anonymous class. They differ in four ways that show up in real code:

1. **`this`.** In an anonymous class, `this` is the anonymous object; in a lambda, `this` and `super` mean the same as in the surrounding code.[^jls-15-27-2]
2. **Scope.** A lambda does not introduce a new level of names: declaring a lambda parameter or local variable with the name of a local variable of the enclosing method is a compile-time error, while an anonymous class may shadow it.[^jls-6-4][^tut-lambda-scope] With `long amount = 500;` in scope, `amount -> amount > 0` fails with javac 17's `variable amount is already defined in method main(String[])`.
3. **State.** An anonymous class can declare fields and extra methods; the Java Tutorials recommend a lambda for a single unit of behaviour and an anonymous class when you need fields or additional methods.[^tut-whentouse]
4. **Identity and class files.** The identity of the object a lambda produces is unpredictable, so do not compare lambdas with `==` or synchronize on them.[^jls-15-27-4] javac 17 wrote a class file `FirstLambda$1.class` for the anonymous `Comparator` in the first example and none for the lambda; the Senior layer shows what it generates instead.

Method references have one more difference: in `expression::method`, the expression is evaluated when the method reference is evaluated, and if it is `null`, a `NullPointerException` is thrown right there.[^jls-15-13-3] A lambda that calls the same method reads the variable only when its body runs.

```java title="ThisInLambda.java"
import java.util.function.Supplier;

public class ThisInLambda {
    @Override
    public String toString() {
        return "PaymentService";
    }

    void show() {
        Runnable lambda = () -> System.out.println("lambda: " + this);
        Runnable anonymous = new Runnable() {
            @Override
            public void run() {
                System.out.println("anonymous: " + this.getClass().getName()
                        + ", outer: " + ThisInLambda.this);
            }
        };
        lambda.run();
        anonymous.run();
    }

    public static void main(String[] args) {
        new ThisInLambda().show();

        String merchant = null;
        Supplier<Integer> lambda = () -> merchant.length();   // merchant is read when get() runs
        System.out.println("lambda created");
        try {
            Supplier<Integer> reference = merchant::length;     // merchant is read here
        } catch (NullPointerException e) {
            System.out.println("method reference: NullPointerException at creation");
        }
    }
}
```

Output:

```text
lambda: PaymentService
anonymous: ThisInLambda$1, outer: PaymentService
lambda created
method reference: NullPointerException at creation
```

[Classes and objects](../../02-oop/classes-and-objects/) explains `Outer.this` and why inner and anonymous classes can keep their enclosing object alive.

### Optional pitfalls: orElse versus orElseGet

`orElse(other)` takes a value, and Java evaluates argument expressions before it invokes a method, so the default is computed whether or not the `Optional` is empty. `orElseGet(supplier)` calls the supplier only when no value is present.[^jls-15-12-4-2][^optional-orelse][^optional-orelseget]

```java title="OrElseVsGet.java"
import java.util.Optional;

public class OrElseVsGet {
    static String loadDefaultCurrency() {
        System.out.println("  loading default currency from config");
        return "EUR";
    }

    public static void main(String[] args) {
        Optional<String> currency = Optional.of("USD");

        System.out.println(currency.orElse(loadDefaultCurrency()));           // argument evaluated first
        System.out.println(currency.orElseGet(OrElseVsGet::loadDefaultCurrency)); // supplier not called
        System.out.println(Optional.<String>empty().orElseGet(OrElseVsGet::loadDefaultCurrency));

        try {
            Optional.ofNullable(null).get();
        } catch (RuntimeException e) {
            System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage());
        }
        try {
            Optional.of(null);
        } catch (NullPointerException e) {
            System.out.println("Optional.of(null): NullPointerException");
        }
    }
}
```

Output on JDK 17:

```text
  loading default currency from config
USD
USD
  loading default currency from config
EUR
NoSuchElementException: No value present
Optional.of(null): NullPointerException
```

If the default is a database call or creates an object, `orElse` pays for it every time. `Optional.of` requires a non-null value; `Optional.ofNullable` turns `null` into an empty `Optional`.[^optional-of] `Optional` is a value-based class: do not compare instances with `==` or synchronize on them, and test emptiness with `isEmpty()` or `isPresent()` rather than comparing with `Optional.empty()`.[^optional-api][^optional-empty]

## Senior: streams in production

### Parallel streams and the common pool

Every stream operation can run sequentially or in parallel; JDK streams are sequential unless you ask for parallelism with `parallelStream()` or `parallel()`, and the last `sequential()` or `parallel()` call decides the mode of the whole pipeline.[^stream-parallelism] Under the hood, the Java runtime splits the stream into substreams, processes them in parallel and combines the results,[^tut-parallel] using the fork/join framework.[^tut-forkjoin] The diagram shows a parallel reduction: the source is split, each part is reduced on its own, and the partial results are combined.[^tut-parallel][^reduction]

```mermaid
flowchart TD
  src["Source (spliterator)"] -->|"split"| a["Part 1"]
  src -->|"split"| b["Part 2"]
  a -->|"accumulate"| ra["Partial result 1"]
  b -->|"accumulate"| rb["Partial result 2"]
  ra -->|"combine"| r["Result"]
  rb -->|"combine"| r
```

The fork/join framework has a static **common pool**, used by any fork/join task that is not submitted to a specific pool. Its target parallelism can be set with the system property `java.util.concurrent.ForkJoinPool.common.parallelism`.[^forkjoinpool] On JDK 17, the threads that run a parallel stream are named after the common pool, and the calling thread takes part too:

```java title="ParallelPool.java"
import java.util.List;
import java.util.Set;
import java.util.TreeSet;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ForkJoinPool;
import java.util.stream.IntStream;

public class ParallelPool {
    public static void main(String[] args) {
        System.out.println("common pool parallelism: " + ForkJoinPool.getCommonPoolParallelism());

        Set<String> threads = ConcurrentHashMap.newKeySet();
        List<Integer> doubled = IntStream.range(0, 100_000).parallel()
                .peek(i -> {
                    String name = Thread.currentThread().getName();
                    threads.add(name.startsWith("ForkJoinPool.commonPool-worker-")
                            ? "ForkJoinPool.commonPool-worker-*" : name);
                })
                .map(i -> i * 2)
                .boxed()
                .toList();
        System.out.println("first five: " + doubled.subList(0, 5));   // encounter order kept
        System.out.println("threads: " + new TreeSet<>(threads));
    }
}
```

Output of one run on JDK 17 with `-Djava.util.concurrent.ForkJoinPool.common.parallelism=3` (which threads take part can vary between runs):

```text
common pool parallelism: 3
first five: [0, 2, 4, 6, 8]
threads: [ForkJoinPool.commonPool-worker-*, main]
```

The result list kept the encounter order, even though the elements were processed by several threads: an ordered parallel pipeline must produce the result a sequential one would, except for operations that are explicitly nondeterministic, such as `findAny()` and `forEach`.[^stream-parallelism][^ordering][^stream-foreach]

What this means in production:

- **One pool for the whole JVM.** `CompletableFuture`'s async methods without an explicit executor also run in `ForkJoinPool.commonPool()`, unless its parallelism is below two.[^completablefuture] Work in a parallel stream competes with them for the same threads; [Executors, thread pools and CompletableFuture](../../08-concurrency/executors-and-futures/) covers dedicated executors.
- **No blocking I/O.** A fork/join pool tries to keep enough active threads by adding, suspending or resuming workers, even when tasks wait to join others, but its documentation says no such adjustments are guaranteed in the face of blocked I/O.[^forkjoinpool] A parallel stream that calls a remote service per element holds common-pool threads while it waits; use an executor sized for I/O instead.
- **Not automatically faster.** The Java Tutorials say parallelism is not automatically faster than serial execution, although it can be with enough data and processor cores, and that deciding whether it fits is your job.[^tut-parallel] A source whose spliterator is built from a plain iterator will likely give poor parallel performance, because sizing information is lost and splitting is simplistic.[^stream-sources]
- **Ordering costs.** `limit` on an ordered parallel pipeline must return the *first* n elements and can be expensive; `distinct` must keep the first of each duplicate and acts as a barrier with buffering. Their API notes suggest `unordered()` when order does not matter, or a sequential pipeline.[^stream-limit][^stream-distinct][^ordering]
- **Merging maps.** In parallel, `groupingBy` and `toMap` merge the keys of one map into another, which can be expensive; when encounter order does not matter, `groupingByConcurrent` and `toConcurrentMap` can let all threads insert into one shared concurrent map, which may perform better.[^collectors-groupingby][^collectors-tomap][^concurrent-reduction] [Concurrent collections](../../08-concurrency/concurrent-collections/) covers `ConcurrentHashMap`.

### collect versus reduce with mutable containers

For a parallel `collect`, the stream creates several intermediate containers with the supplier, fills them in isolation and merges them, so even non-thread-safe containers such as `ArrayList` need no extra synchronization.[^stream-collect][^mutable-reduction] `reduce` works differently: its identity value is the starting point of every partial result, and it must stay an identity for the combiner.[^reduction] Passing a mutable container as the identity and adding to it in the accumulator breaks that rule, because all partial reductions would then write into the same object. Values that are combined into new values (`Integer::sum`, `BigDecimal::add`) belong in `reduce`; containers that are filled belong in `collect`.[^reduction][^mutable-reduction]

### Performance: streams versus loops

The JDK documentation does not promise that a stream is faster or slower than a loop. It does document where costs come from:

- Laziness lets the operations be fused into a single pass and lets short-circuiting operations stop early.[^stream-ops]
- `Stream<Integer>` works with boxed objects, and boxing may allocate; `IntStream`, `LongStream` and `DoubleStream` work with primitive values.[^jls-5-1-7][^stream-pkg]
- Under parallel computation, some pipelines with stateful operations may need several passes over the data or buffer significant data.[^stream-ops]
- For the three-argument `reduce`, the documentation says the explicit `map` plus `reduce` form is more readable and should usually be preferred; the combined form is for cases where combining saves significant work.[^reduction]

For anything beyond that, measure your own pipeline with a harness such as JMH; [Microbenchmarks with JMH](../../09-jvm/benchmarking/) explains why timing a loop with `System.nanoTime` misleads.

### Debugging: peek and stack traces

`peek` exists mainly for debugging, to see elements as they flow past a point in the pipeline; when the implementation can skip producing some elements (short-circuiting, or `count()` as shown above), the action is not called for them.[^stream-peek] Do not put business logic in `peek`.

An exception inside a lambda produces a stack trace that runs through the JDK's pipeline classes. Here a payment amount cannot be parsed:

```java title="StackTrace.java"
import java.math.BigDecimal;
import java.util.List;

public class StackTrace {
    record Payment(String id, String amount) {}

    public static void main(String[] args) {
        List<Payment> payments = List.of(new Payment("TX-1", "10.00"), new Payment("TX-2", "ten"));
        payments.stream()
                .map(p -> new BigDecimal(p.amount()))
                .forEach(System.out::println);
    }
}
```

Output on JDK 17:

```text
10.00
Exception in thread "main" java.lang.NumberFormatException: Character t is neither a decimal digit number, decimal point, nor "e" notation exponential mark.
	at java.base/java.math.BigDecimal.<init>(BigDecimal.java:586)
	at java.base/java.math.BigDecimal.<init>(BigDecimal.java:471)
	at java.base/java.math.BigDecimal.<init>(BigDecimal.java:900)
	at StackTrace.lambda$main$0(StackTrace.java:10)
	at java.base/java.util.stream.ReferencePipeline$3$1.accept(ReferencePipeline.java:197)
	at java.base/java.util.AbstractList$RandomAccessSpliterator.forEachRemaining(AbstractList.java:720)
	at java.base/java.util.stream.AbstractPipeline.copyInto(AbstractPipeline.java:509)
	at java.base/java.util.stream.AbstractPipeline.wrapAndCopyInto(AbstractPipeline.java:499)
	at java.base/java.util.stream.ForEachOps$ForEachOp.evaluateSequential(ForEachOps.java:150)
	at java.base/java.util.stream.ForEachOps$ForEachOp$OfRef.evaluateSequential(ForEachOps.java:173)
	at java.base/java.util.stream.AbstractPipeline.evaluate(AbstractPipeline.java:234)
	at java.base/java.util.stream.ReferencePipeline.forEach(ReferencePipeline.java:596)
	at StackTrace.main(StackTrace.java:11)
```

How to read it:

- The frame `StackTrace.lambda$main$0(StackTrace.java:10)` is the lambda body: javac 17 compiled it into a method named `lambda$main$0`, and the line number points at the `map` line.
- The bottom frame, `StackTrace.main(StackTrace.java:11)`, is the line with the terminal operation `forEach`, not the line that created the stream. The work happened when the terminal operation ran, as laziness predicts.[^stream-ops]
- The frames in between belong to JDK implementation classes such as `ReferencePipeline`, which are not part of the documented API, so do not build tooling on their names. The exception does not say which element failed (`TX-2`); if you need that in the logs, catch the exception inside the lambda and rethrow it with the element's ID, keeping the original as the cause, as [Exceptions](../exceptions/) describes for exception chaining.

### How lambdas are implemented: invokedynamic and LambdaMetafactory

The JLS only says that evaluating a lambda produces a reference to an object of a class that implements the functional interface, and it deliberately leaves the details to the implementation.[^jls-15-27-4] Take a minimal class:

```java title="Indy.java"
import java.util.function.Function;

public class Indy {
    public static void main(String[] args) {
        Function<String, Integer> length = s -> s.length();
        System.out.println(length.apply("TX-1"));
    }
}
```

Output:

```text
4
```

Here is what javac 17 generates for it (`javap -c -p Indy`, trimmed to the relevant lines):

```text
  public static void main(java.lang.String[]);
    Code:
       0: invokedynamic #7,  0              // InvokeDynamic #0:apply:()Ljava/util/function/Function;
       5: astore_1

  private static java.lang.Integer lambda$main$0(java.lang.String);
    Code:
       0: aload_0
       1: invokevirtual #30                 // Method java/lang/String.length:()I
       4: invokestatic  #36                 // Method java/lang/Integer.valueOf:(I)Ljava/lang/Integer;
       7: areturn
```

And `javap -v` shows the bootstrap method of that call site:

```text
BootstrapMethods:
  0: #53 REF_invokeStatic java/lang/invoke/LambdaMetafactory.metafactory:(Ljava/lang/invoke/MethodHandles$Lookup;Ljava/lang/String;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodHandle;Ljava/lang/invoke/MethodType;)Ljava/lang/invoke/CallSite;
    Method arguments:
      #60 (Ljava/lang/Object;)Ljava/lang/Object;
      #61 REF_invokeStatic Indy.lambda$main$0:(Ljava/lang/String;)Ljava/lang/Integer;
      #64 (Ljava/lang/String;)Ljava/lang/Integer;
```

So with javac 17:

1. The lambda body became a private static method, `lambda$main$0`, in the same class. No separate class file was written.
2. The lambda expression became an `invokedynamic` instruction, which invokes a dynamically computed call site.[^jvms-indy] To link the call site, its bootstrap method `LambdaMetafactory.metafactory` is called and returns a `CallSite`; linkage may load a new class that implements the interface.[^lmf]
3. Each later execution of the instruction is a **capture**: it calls the call site's target, which may allocate a new function object or return a suitable existing one. Captured variables are passed in as extra arguments at that point.[^lmf]

A lambda that captures nothing has nothing to pass in, so an implementation can hand out the same object every time; one that captures a variable needs an object holding that value. The JLS permits both, and states that the identity of the result is unpredictable.[^jls-15-27-4] On JDK 17:

```java title="LambdaIdentity.java"
import java.util.function.Supplier;

public class LambdaIdentity {
    static Supplier<String> nonCapturing() {
        return () -> "EUR";
    }

    static Supplier<String> capturing(String currency) {
        return () -> currency;                  // captures a parameter
    }

    public static void main(String[] args) {
        System.out.println(nonCapturing() == nonCapturing());
        System.out.println(capturing("EUR") == capturing("EUR"));
    }
}
```

Output on JDK 17:

```text
true
false
```

The non-capturing lambda returned the same object twice, the capturing one a new object per call. This is JDK 17 behaviour, not a guarantee: code must never depend on `==` between lambdas.[^jls-15-27-4][^lmf] For allocation in a hot path, the lesson is to check with a profiler or JMH before rewriting lambdas, since capturing lambdas may allocate on each evaluation.

### Fintech: totals, groups and duplicate transactions

Money totals must be exact. `BigDecimal` arithmetic methods that take no `MathContext` are exact,[^bigdecimal] so `BigDecimal::add` gives the same total in any grouping: it is associative, as `reduce` requires. `add` keeps the larger of the two scales, so `BigDecimal.ZERO` (scale 0) is an identity for amounts with a scale of zero or more, which money amounts have.[^stream-reduce][^bigdecimal-add] `Collectors.reducing(identity, mapper, op)` does the same job as a downstream collector of `groupingBy`.[^collectors-reducing] Rounding and currency rules are the topic of [Numbers and money: BigDecimal and rounding](../bigdecimal-and-money/).

```java title="MoneyReport.java"
import static java.util.stream.Collectors.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class MoneyReport {
    record Payment(String txId, String merchant, BigDecimal amount) {}

    public static void main(String[] args) {
        List<Payment> payments = List.of(
                new Payment("TX-1", "coffee", new BigDecimal("4.50")),
                new Payment("TX-2", "books", new BigDecimal("19.99")),
                new Payment("TX-3", "coffee", new BigDecimal("3.20")),
                new Payment("TX-2", "books", new BigDecimal("19.99")));   // delivered twice

        BigDecimal total = payments.stream()
                .map(Payment::amount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        Map<String, BigDecimal> byMerchant = payments.stream()
                .collect(groupingBy(Payment::merchant, TreeMap::new,
                        reducing(BigDecimal.ZERO, Payment::amount, BigDecimal::add)));
        List<String> duplicateIds = payments.stream()
                .collect(groupingBy(Payment::txId, TreeMap::new, counting()))
                .entrySet().stream()
                .filter(e -> e.getValue() > 1)
                .map(Map.Entry::getKey)
                .toList();

        System.out.println(total + " " + byMerchant + " duplicates: " + duplicateIds);
    }
}
```

Output:

```text
47.68 {books=39.98, coffee=7.70} duplicates: [TX-2]
```

The total includes `TX-2` twice: the report found the duplicate, but the sums are wrong until the batch is deduplicated. An event delivered twice, for example after a retry, produces exactly this. `toMap` with a merge function turns deduplication into an explicit rule: an exact repeat is dropped, a conflicting record with the same ID fails loudly instead of being summed or silently overwritten.[^collectors-tomap-merge]

```java title="DedupPayments.java"
import static java.util.stream.Collectors.toMap;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class DedupPayments {
    record Payment(String txId, BigDecimal amount) {}

    static Payment sameOrFail(Payment first, Payment second) {
        if (!first.equals(second)) {
            throw new IllegalStateException("conflicting payments for " + first.txId());
        }
        return first;                                    // an exact repeat: keep one
    }

    public static void main(String[] args) {
        List<Payment> batch = List.of(
                new Payment("TX-1", new BigDecimal("4.50")),
                new Payment("TX-2", new BigDecimal("19.99")),
                new Payment("TX-2", new BigDecimal("19.99")));
        Map<String, Payment> unique = batch.stream()
                .collect(toMap(Payment::txId, p -> p, DedupPayments::sameOrFail, LinkedHashMap::new));
        System.out.println(unique.keySet());

        List<Payment> conflicting = List.of(batch.get(0), new Payment("TX-1", new BigDecimal("45.00")));
        try {
            conflicting.stream().collect(toMap(Payment::txId, p -> p, DedupPayments::sameOrFail));
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

Output:

```text
[TX-1, TX-2]
conflicting payments for TX-1
```

`LinkedHashMap::new` keeps the batch order of the first occurrences, because a `LinkedHashMap` iterates in the order in which keys were inserted.[^linkedhashmap] A record's `equals` compares its reference components with `Objects.equals`, and `BigDecimal.equals` also compares the scale, so `19.99` and `19.990` count as a conflict here; normalize amounts before comparing if your sources send different scales.[^record-equals][^bigdecimal-equals] A stream sees only one batch, not the history, so it does not replace a uniqueness check in storage, such as a unique constraint on the transaction ID.

## Common mistakes and misconceptions

- **"A lambda is just a shorter anonymous class."** `this` means the enclosing object, a lambda cannot shadow local variables, and the identity of the object is unspecified.[^jls-15-27-2][^jls-6-4][^jls-15-27-4] javac 17 compiles the body into a private method of the enclosing class and links it with `invokedynamic` instead of writing a class file.
- **"`filter` and `map` run when I call them."** Intermediate operations are lazy; nothing runs until a terminal operation starts.[^stream-ops] A pipeline without a terminal operation does nothing.
- **"I can keep a stream in a field and use it twice."** A stream can be operated on once; get a new one from the source.[^stream-api][^stream-ops]
- **"Collecting with `forEach(list::add)` is fine."** It is a side effect the documentation calls unnecessary; it breaks in parallel and `toList()` or a collector does the same job.[^side-effects]
- **"`peek` always runs."** It is for debugging, and may be skipped for elements the implementation does not need, for example under `count()`.[^stream-peek][^stream-count]
- **"`toMap` keeps the last value for a duplicate key."** The two-argument form throws `IllegalStateException`; you choose the policy with a merge function.[^collectors-tomap][^collectors-tomap-merge]
- **"`Collectors.toList()` returns a mutable `ArrayList`."** It promises nothing about type or mutability; `Stream.toList()` is unmodifiable.[^collectors-tolist][^stream-tolist]
- **"`orElse` only evaluates its argument when the `Optional` is empty."** The argument is evaluated before the call; use `orElseGet` for expensive defaults.[^optional-orelse][^optional-orelseget]
- **"`Optional.get()` is how you read an `Optional`."** It throws `NoSuchElementException` when empty; prefer `map`, `orElse…` or `orElseThrow()`.[^optional-get]
- **"A parallel stream is faster."** Not automatically; it shares the common pool, needs enough data, and pays for ordering and merging.[^tut-parallel][^forkjoinpool][^stream-limit]
- **"`reduce` with `double` addition is safe in parallel."** `double` addition is not associative, so the result can depend on grouping; for money use `BigDecimal` or `long` minor units.[^associativity][^collectors-summingdouble]

## In interviews

### Junior

- What is a functional interface? Name four from `java.util.function` and their methods.
- What does "effectively final" mean, and why must captured variables be effectively final?
- What are the four kinds of method references? Rewrite `s -> s.length()` as one.
- What is the difference between intermediate and terminal operations? What happens if a pipeline has no terminal operation?
- Why should a method return `Optional` instead of `null`, and why not call `get()`?

### Middle

- How do you build a `Map` from a list when keys may repeat? What does `toMap` do by default?
- Group payments by merchant and count them, or sum them. Which collectors do you use?
- What is the difference between `map` and `flatMap`? Between `reduce` and `collect`?
- `orElse` or `orElseGet`: when does it matter?
- How do you call a method that throws `IOException` inside `map`?
- What does `this` mean inside a lambda, and inside an anonymous class?
- Why is `forEach` with an external list discouraged? What are non-interference and statelessness?

### Senior

- A service uses `parallelStream()` to call a fraud-scoring API for each payment, and latency of unrelated `CompletableFuture` work rises. What happened, and what do you change?
- When does a parallel stream help, and what makes it slower than the sequential version?
- How are lambdas compiled and linked at run time? Does every lambda evaluation allocate?
- A daily settlement report sums amounts with `mapToDouble(…).sum()` and is off by a cent. What do you change?
- A batch of payment events contains repeated transaction IDs. How do you deduplicate with streams, and what should happen when two records with the same ID disagree?

## Check yourself

### Junior

- [ ] I can write a lambda and a method reference for `Function`, `Predicate`, `Consumer` and `Supplier`, and explain target typing and effectively final capture.
- [ ] I can build a pipeline with `filter`, `map` and `toList()`, `collect` or `forEach`, and explain why nothing runs without a terminal operation and why a stream cannot be reused.
- [ ] I can return an `Optional` from a lookup and consume it with `map`, `orElse`, `orElseGet` and `orElseThrow` instead of `get()`.

### Middle

- [ ] I can aggregate data with `toMap` and a merge function, `groupingBy` and `partitioningBy` with downstream collectors, and `joining`.
- [ ] I can use `flatMap`, `reduce`, `sorted`, `distinct`, short-circuiting operations and primitive streams, and explain non-interference, statelessness and why side effects are discouraged.
- [ ] I can wrap a checked exception thrown in a lambda, and explain how lambdas differ from anonymous classes in `this`, scope and evaluation.

### Senior

- [ ] I can decide whether a parallel stream helps, and explain the common `ForkJoinPool`, encounter order and why blocking I/O does not belong in it.
- [ ] I can explain `invokedynamic` and `LambdaMetafactory` for lambdas, and read a stack trace that runs through a stream pipeline.
- [ ] I can sum money exactly with `BigDecimal` in `reduce` and `groupingBy`, and detect or deduplicate repeated transaction IDs with `toMap` merge functions.

## Further reading

- [JLS §15.27 Lambda Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27) and [§15.13 Method Reference Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.13): the rules, with the specification's own design notes.
- [java.util.stream package documentation](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html): laziness, non-interference, side effects, ordering, reduction and parallelism in one page.
- [Collectors (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html): every built-in collector with examples.
- [The Java Tutorials: Lambda Expressions](https://docs.oracle.com/javase/tutorial/java/javaOO/lambdaexpressions.html) and [Aggregate Operations](https://docs.oracle.com/javase/tutorial/collections/streams/index.html): a gentle walk-through (written for JDK 8).
- [LambdaMetafactory (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/LambdaMetafactory.html): linkage, capture and invocation of lambdas.

[^jls-15-27]: [JLS 21, §15.27 Lambda Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27)
[^jls-15-27-2]: [JLS 21, §15.27.2 Lambda Body](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27.2)
[^jls-15-27-3]: [JLS 21, §15.27.3 Type of a Lambda Expression](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27.3)
[^jls-15-27-4]: [JLS 21, §15.27.4 Run-Time Evaluation of Lambda Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27.4)
[^jls-15-13]: [JLS 21, §15.13 Method Reference Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.13)
[^jls-15-13-3]: [JLS 21, §15.13.3 Run-Time Evaluation of Method References](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.13.3)
[^jls-15-12-4-2]: [JLS 21, §15.12.4.2 Evaluate Arguments](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.2)
[^jls-4-12-4]: [JLS 21, §4.12.4 final Variables (effectively final)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4)
[^jls-5-1-7]: [JLS 21, §5.1.7 Boxing Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.7)
[^jls-6-4]: [JLS 21, §6.4 Shadowing and Obscuring](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.4)
[^jls-11-2-3]: [JLS 21, §11.2.3 Exception Checking](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.2.3)
[^jvms-indy]: [JVMS 21, §6.5 invokedynamic](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.invokedynamic)
[^func-pkg]: [java.util.function package summary (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/function/package-summary.html)
[^function-api]: [Function: apply, compose, andThen (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/function/Function.html)
[^predicate-api]: [Predicate: and, negate, or, not (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/function/Predicate.html)
[^comparator]: [Comparator: comparing, comparingLong, thenComparing, reversed (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html)
[^iterable-foreach]: [Iterable.forEach (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Iterable.html#forEach(java.util.function.Consumer))
[^collection-removeif]: [Collection.removeIf (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#removeIf(java.util.function.Predicate))
[^map-api]: [Map: forEach, computeIfAbsent, merge (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#merge(K,V,java.util.function.BiFunction))
[^stream-pkg]: [java.util.stream package summary (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html)
[^stream-ops]: [java.util.stream, Stream operations and pipelines](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#StreamOps)
[^stream-parallelism]: [java.util.stream, Parallelism](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#Parallelism)
[^non-interference]: [java.util.stream, Non-interference](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#NonInterference)
[^statelessness]: [java.util.stream, Stateless behaviors](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#Statelessness)
[^side-effects]: [java.util.stream, Side-effects](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#SideEffects)
[^ordering]: [java.util.stream, Ordering](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#Ordering)
[^reduction]: [java.util.stream, Reduction operations](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#Reduction)
[^mutable-reduction]: [java.util.stream, Mutable reduction](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#MutableReduction)
[^concurrent-reduction]: [java.util.stream, Reduction, concurrency, and ordering](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#ConcurrentReduction)
[^associativity]: [java.util.stream, Associativity](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#Associativity)
[^stream-sources]: [java.util.stream, Low-level stream construction](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#StreamSources)
[^stream-api]: [Stream, class description (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html)
[^stream-tolist]: [Stream.toList(), since 16 (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#toList())
[^stream-collect]: [Stream.collect(Collector) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#collect(java.util.stream.Collector))
[^stream-foreach]: [Stream.forEach (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#forEach(java.util.function.Consumer))
[^stream-peek]: [Stream.peek (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#peek(java.util.function.Consumer))
[^stream-count]: [Stream.count (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#count())
[^stream-findfirst]: [Stream.findFirst (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#findFirst())
[^stream-anymatch]: [Stream.anyMatch (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#anyMatch(java.util.function.Predicate))
[^stream-flatmap]: [Stream.flatMap (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#flatMap(java.util.function.Function))
[^stream-reduce]: [Stream.reduce(T, BinaryOperator) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#reduce(T,java.util.function.BinaryOperator))
[^stream-reduce-optional]: [Stream.reduce(BinaryOperator) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#reduce(java.util.function.BinaryOperator))
[^stream-sorted]: [Stream.sorted (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#sorted())
[^stream-distinct]: [Stream.distinct (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#distinct())
[^stream-limit]: [Stream.limit (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#limit(long))
[^stream-iterate]: [Stream.iterate, two forms (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#iterate(T,java.util.function.Predicate,java.util.function.UnaryOperator))
[^stream-generate]: [Stream.generate (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#generate(java.util.function.Supplier))
[^longstream-sum]: [LongStream.sum (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/LongStream.html#sum())
[^longstream-average]: [LongStream.average and summaryStatistics (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/LongStream.html#average())
[^longstream-boxed]: [LongStream.boxed (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/LongStream.html#boxed())
[^collectors-tolist]: [Collectors.toList (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#toList())
[^collectors-tounmodifiablelist]: [Collectors.toUnmodifiableList, since 10 (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#toUnmodifiableList())
[^collectors-tomap]: [Collectors.toMap(Function, Function) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#toMap(java.util.function.Function,java.util.function.Function))
[^collectors-tomap-merge]: [Collectors.toMap(Function, Function, BinaryOperator) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#toMap(java.util.function.Function,java.util.function.Function,java.util.function.BinaryOperator))
[^collectors-groupingby]: [Collectors.groupingBy(Function) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#groupingBy(java.util.function.Function))
[^collectors-groupingby-downstream]: [Collectors.groupingBy(Function, Collector) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#groupingBy(java.util.function.Function,java.util.stream.Collector))
[^collectors-groupingby-factory]: [Collectors.groupingBy(Function, Supplier, Collector) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#groupingBy(java.util.function.Function,java.util.function.Supplier,java.util.stream.Collector))
[^collectors-partitioningby]: [Collectors.partitioningBy (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#partitioningBy(java.util.function.Predicate))
[^collectors-counting]: [Collectors.counting (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#counting())
[^collectors-summinglong]: [Collectors.summingLong (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#summingLong(java.util.function.ToLongFunction))
[^collectors-mapping]: [Collectors.mapping (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#mapping(java.util.function.Function,java.util.stream.Collector))
[^collectors-joining]: [Collectors.joining (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#joining(java.lang.CharSequence))
[^collectors-reducing]: [Collectors.reducing(U, Function, BinaryOperator) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#reducing(U,java.util.function.Function,java.util.function.BinaryOperator))
[^collectors-summingdouble]: [Collectors.summingDouble (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#summingDouble(java.util.function.ToDoubleFunction))
[^optional-api]: [Optional, class description and API note (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html)
[^optional-empty]: [Optional.empty (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#empty())
[^optional-of]: [Optional.of and ofNullable (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#of(T))
[^optional-get]: [Optional.get (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#get())
[^optional-map]: [Optional.map (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#map(java.util.function.Function))
[^optional-ifpresent]: [Optional.ifPresent (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#ifPresent(java.util.function.Consumer))
[^optional-orelse]: [Optional.orElse (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#orElse(T))
[^optional-orelseget]: [Optional.orElseGet (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#orElseGet(java.util.function.Supplier))
[^optional-orelsethrow]: [Optional.orElseThrow(), since 10 (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#orElseThrow())
[^optional-orelsethrow-supplier]: [Optional.orElseThrow(Supplier) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#orElseThrow(java.util.function.Supplier))
[^optional-tostring]: [Optional.toString (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#toString())
[^devjava-optionals]: [Dev.java, Using Optionals: "Stating Some Rules to Use Optionals Properly"](https://dev.java/learn/api/collections-and-streams/streams/optionals/)
[^uncheckedioexception]: [UncheckedIOException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/UncheckedIOException.html)
[^forkjoinpool]: [ForkJoinPool, class description: common pool, system properties, blocked I/O (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ForkJoinPool.html)
[^completablefuture]: [CompletableFuture, class description (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CompletableFuture.html)
[^lmf]: [LambdaMetafactory, class description: linkage, capture, invocation (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/LambdaMetafactory.html)
[^bigdecimal]: [BigDecimal, class description: exact arithmetic without a MathContext (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html)
[^bigdecimal-add]: [BigDecimal.add (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#add(java.math.BigDecimal))
[^bigdecimal-equals]: [BigDecimal.equals (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#equals(java.lang.Object))
[^linkedhashmap]: [LinkedHashMap, class description (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html)
[^record-equals]: [Record.equals (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#equals(java.lang.Object))
[^tut-lambda]: [The Java Tutorials, Lambda Expressions: Approach 4 (anonymous class) and Approach 5 (lambda expression)](https://docs.oracle.com/javase/tutorial/java/javaOO/lambdaexpressions.html#approach5)
[^tut-lambda-scope]: [The Java Tutorials, Lambda Expressions: Accessing Local Variables of the Enclosing Scope](https://docs.oracle.com/javase/tutorial/java/javaOO/lambdaexpressions.html#accessing-local-variables)
[^tut-methodref]: [The Java Tutorials, Method References: Kinds of Method References](https://docs.oracle.com/javase/tutorial/java/javaOO/methodreferences.html)
[^tut-whentouse]: [The Java Tutorials, When to Use Nested Classes, Local Classes, Anonymous Classes, and Lambda Expressions](https://docs.oracle.com/javase/tutorial/java/javaOO/whentouse.html)
[^tut-streams]: [The Java Tutorials, Aggregate Operations: Pipelines and Streams; Differences Between Aggregate Operations and Iterators](https://docs.oracle.com/javase/tutorial/collections/streams/index.html#differences)
[^tut-parallel]: [The Java Tutorials, Aggregate Operations: Parallelism](https://docs.oracle.com/javase/tutorial/collections/streams/parallelism.html)
[^tut-forkjoin]: [The Java Tutorials, Concurrency: Fork/Join](https://docs.oracle.com/javase/tutorial/essential/concurrency/forkjoin.html)
