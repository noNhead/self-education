---
topic: java.core-apis.lambdas-and-streams
lang: en
schema: 1
verification:
  status: verified
  checked_at: 2026-12-01
  checked_by: [verify-content]
---

# Questions: Lambdas, functional interfaces and streams

> Answer each question before you open **Answer**. The questions go from junior to senior level, like the lesson.

## `effectively-final-capture` Which change breaks the lambda?

This method compiles:

```java
class LimitCheck {
    private int checked;

    void report(List<Long> amounts) {
        long limit = 10_000;
        Predicate<Long> overLimit = a -> {
            checked++;
            return a > limit;
        };
        for (Long amount : amounts) {
            Runnable log = () -> System.out.println(amount + " " + overLimit.test(amount));
            log.run();
        }
    }
}
```

Which single change makes it fail to compile?

- (a) Adding `limit = 20_000;` after the declaration of `overLimit`
- (b) Changing `checked++` to `checked += 2`
- (c) Splitting the declaration into `long limit;` followed by `limit = 10_000;` before the lambda
- (d) Declaring `limit` as `final long limit = 10_000;`

<details>
<summary>Answer</summary>

- (a) ✅ After the assignment `limit` is no longer effectively final, and a lambda may use a local variable of the enclosing method only if it is final or effectively final.[^jls-15-27-2][^jls-4-12-4]
- (b) ❌ `checked` is a field. The rule covers local variables, formal parameters and exception parameters, not fields; `this` in a lambda is the enclosing object, so `checked += 2` updates its field.[^jls-15-27-2]
- (c) ❌ A variable declared without an initializer is still effectively final if it is assigned only once, when it is definitely unassigned, and never incremented; it is also definitely assigned before the lambda. The JLS shows this case as legal.[^jls-4-12-4][^jls-15-27-2] (The `amount` of the enhanced `for` loop is fine too: it is a new variable on each iteration.)
- (d) ❌ A variable that is effectively final can be declared `final` without introducing any compile-time error.[^jls-4-12-4]

```yaml
type: single
answer: a
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [lambdas]
```

</details>

## `method-reference-equivalent` What does the method reference mean?

```java
BinaryOperator<BigDecimal> add = BigDecimal::add;
```

`BigDecimal.add(BigDecimal augend)` is an instance method. Which lambda is equivalent to this method reference?

- (a) `(a, b) -> a.add(b)`
- (b) `b -> BigDecimal.add(b)`
- (c) `(a, b) -> new BigDecimal(a).add(b)`
- (d) `a -> a.add(a)`

<details>
<summary>Answer</summary>

- (a) ✅ This is a reference to an instance method of an arbitrary object of a particular type: the first parameter of the function type is the object the method is called on, and the second becomes the argument.[^jls-15-13-3][^tut-methodref]
- (b) ❌ `add` is not a static method, and a `BinaryOperator` takes two arguments, not one.[^func-pkg][^tut-methodref]
- (c) ❌ A method reference to `add` does not create a new object; `ClassName::new` is the form that refers to a constructor.[^tut-methodref]
- (d) ❌ `BinaryOperator.apply` has two parameters; a one-parameter lambda does not fit its function type.[^func-pkg][^jls-15-27-3]

```yaml
type: single
answer: a
points: 1
level: junior
bloom: understand
difficulty: 1
themes: [method-references, functional-interfaces]
```

</details>

## `predicate-for-filter` Which functional interface?

You are writing a method `List<Payment> select(List<Payment> payments, ??? rule)` that keeps the payments for which `rule` says yes, and you want callers to pass lambdas such as `p -> p.amountCents() > 10_000`. Which interface from `java.util.function` do you put in place of `???` (without the type argument)?

<details>
<summary>Answer</summary>

**Answer:** `Predicate` (here `Predicate<Payment>`): a function from `T` to `boolean`, with the method `test`. It is the type that `Stream.filter` and `Collection.removeIf` take.[^func-pkg][^stream-filter][^collection-removeif] `Function<Payment, Boolean>` would also accept the lambda, but it boxes the result and is not the interface the JDK uses for this shape.

```yaml
type: text
answer: [Predicate, "Predicate<Payment>", "java.util.function.Predicate"]
points: 1
level: junior
bloom: apply
difficulty: 1
themes: [functional-interfaces]
```

</details>

## `lazy-pipeline-output` When does the filter run?

```java
import java.util.List;
import java.util.stream.Stream;

public class Main {
    public static void main(String[] args) {
        Stream<String> ids = Stream.of("A", "B", "C")
                .filter(x -> {
                    System.out.println("check " + x);
                    return !x.equals("B");
                });
        System.out.println("start");
        List<String> kept = ids.toList();
        System.out.println(kept);
    }
}
```

What does this program print?

<details>
<summary>Answer</summary>

**Answer:**

```text
start
check A
check B
check C
[A, C]
```

`filter` is an intermediate operation and is lazy: it only builds a new stream, and traversal of the source starts when the terminal operation `toList()` runs. So `start` comes first.[^stream-ops] `toList()` keeps the encounter order.[^stream-tolist]

```yaml
type: output
answer: |
  start
  check A
  check B
  check C
  [A, C]
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [stream-pipelines]
```

</details>

## `optional-instead-of-get` Reading an Optional

`findAccount(String id)` returns `Optional<Account>`. A reviewer flags this line in a controller:

```java
String email = findAccount(id).get().ownerEmail();
```

An unknown account ID is a client error and should produce a clear exception; the service has its own `UnknownAccountException(String id)`. Which replacement fits best?

- (a) `findAccount(id).orElseThrow(() -> new UnknownAccountException(id)).ownerEmail()`
- (b) `findAccount(id).orElse(null).ownerEmail()`
- (c) `findAccount(id) != null ? findAccount(id).get().ownerEmail() : null`
- (d) `Optional.of(findAccount(id).get()).map(Account::ownerEmail).orElse("")`

<details>
<summary>Answer</summary>

- (a) ✅ `orElseThrow(supplier)` returns the value if present and otherwise throws the exception the supplier creates, so the failure says what went wrong.[^optional-orelsethrow-supplier]
- (b) ❌ `orElse(null)` returns `null` for a missing account, and `.ownerEmail()` then throws `NullPointerException`: the original problem with a less clear error.[^optional-orelse]
- (c) ❌ A method that returns `Optional` should never return `null`, so the check does nothing useful, and `get()` still throws `NoSuchElementException` for an empty `Optional`.[^optional-api][^optional-get]
- (d) ❌ The inner `get()` throws `NoSuchElementException` before `Optional.of` runs; wrapping does not help.[^optional-get]

```yaml
type: single
answer: a
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [optional]
```

</details>

## `explain-stream-pipeline` Explain a stream pipeline

An interviewer asks: "What is a stream pipeline? What is the difference between intermediate and terminal operations, and what happens if you forget the terminal operation or use a stream twice?" Answer as you would in the interview.

<details>
<summary>Answer</summary>

**Model answer:** A stream pipeline has a source (a collection, an array, a generator function), zero or more intermediate operations such as `filter` and `map`, and one terminal operation such as `toList`, `collect`, `forEach` or `sum`.[^stream-ops] Intermediate operations return a new stream and are lazy: they only describe the work, and traversal of the source begins when the terminal operation runs. Without a terminal operation nothing happens.[^stream-ops] The terminal operation produces a result or a side effect, and afterwards the stream is consumed; using it again may throw `IllegalStateException`, so you get a new stream from the source.[^stream-ops][^stream-api] A stream does not store elements and does not modify its source.[^stream-pkg]

- [i1] A pipeline is a source, intermediate operations and one terminal operation
- [i2] Intermediate operations are lazy and return a new stream
- [i3] Nothing runs until the terminal operation starts
- [i4] A stream can be used once; reuse may throw `IllegalStateException`
- [i5] A stream stores no elements and does not modify its source

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: junior
bloom: understand
pool: interview
themes: [stream-pipelines]
```

</details>

## `tomap-duplicate-keys` Exchange rates with a repeated currency

A rates feed sometimes repeats a currency:

```java
record Rate(String currency, String rate) {}

List<Rate> feed = List.of(new Rate("USD", "1.08"), new Rate("GBP", "0.85"), new Rate("USD", "1.09"));
Map<String, String> rates = feed.stream().collect(Collectors.toMap(Rate::currency, Rate::rate));
```

What happens at the `collect` call?

- (a) It throws `IllegalStateException`, because two elements map to the key `USD`
- (b) It returns a map with `USD=1.09`, because later values overwrite earlier ones as in `Map.put`
- (c) It returns a map with `USD=1.08`, because the first value for a key is kept
- (d) It returns a map with `USD=1.08, 1.09`, because values for equal keys are joined

<details>
<summary>Answer</summary>

- (a) ✅ The two-argument `toMap` throws `IllegalStateException` when mapped keys contain duplicates according to `equals`; the three-argument form with a merge function is the documented choice when duplicates are possible.[^collectors-tomap][^collectors-tomap-merge]
- (b) ❌ That would need an explicit merge function such as `(older, newer) -> newer`.[^collectors-tomap-merge]
- (c) ❌ Keeping the first value also needs a merge function, `(first, second) -> first`.[^collectors-tomap-merge]
- (d) ❌ No collector joins values unless you ask for it, for example with a merge function that concatenates strings.[^collectors-tomap-merge]

```yaml
type: single
answer: a
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [collectors]
```

</details>

## `count-per-merchant` Which collector counts per merchant?

`payments` is a `List<Payment>`, and `Payment` has `merchant()` returning a `String`; the methods of `Collectors` are statically imported. You need a `Map<String, Long>` with the number of payments for each merchant. Which expression gives it?

- (a) `payments.stream().collect(groupingBy(Payment::merchant, counting()))`
- (b) `payments.stream().collect(toMap(Payment::merchant, p -> 1L))`
- (c) `payments.stream().collect(groupingBy(Payment::merchant))`
- (d) `payments.stream().collect(partitioningBy(p -> p.merchant() != null, counting()))`

<details>
<summary>Answer</summary>

- (a) ✅ `groupingBy` with a downstream collector reduces each group; `counting()` produces a `Long` count, so the result is `Map<String, Long>`.[^collectors-groupingby-downstream][^collectors-counting]
- (b) ❌ The two-argument `toMap` throws `IllegalStateException` as soon as a merchant has two payments; it would need a merge function such as `Long::sum`.[^collectors-tomap]
- (c) ❌ Without a downstream collector, `groupingBy` gives `Map<String, List<Payment>>`, the payments themselves rather than their count.[^collectors-groupingby]
- (d) ❌ `partitioningBy` splits into two groups keyed by `true` and `false`, not one group per merchant.[^collectors-partitioningby]

```yaml
type: single
answer: a
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [collectors]
```

</details>

## `orelse-evaluation` How often is the default loaded?

```java
import java.util.Optional;

public class Main {
    static int loads = 0;

    static String loadDefault() {
        loads++;
        return "EUR";
    }

    public static void main(String[] args) {
        Optional<String> present = Optional.of("USD");
        Optional<String> empty = Optional.empty();
        System.out.println(present.orElse(loadDefault()) + " " + loads);
        System.out.println(present.orElseGet(Main::loadDefault) + " " + loads);
        System.out.println(empty.orElseGet(Main::loadDefault) + " " + loads);
    }
}
```

What does this program print?

<details>
<summary>Answer</summary>

**Answer:**

```text
USD 1
USD 1
EUR 2
```

`orElse` takes a value, so `loadDefault()` is evaluated before the call even though a value is present. `orElseGet` calls its supplier only when no value is present: not for `present`, once for `empty`.[^optional-orelse][^optional-orelseget]

```yaml
type: output
answer: |
  USD 1
  USD 1
  EUR 2
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [optional]
```

</details>

## `stream-side-effects` Side effects in pipelines

The source of the streams below is an `ArrayList`. Select all statements that are true according to the `java.util.stream` documentation.

- (a) A lambda passed to `forEach` must not add elements to the stream's own source list
- (b) An action passed to `peek` is guaranteed to run once for every element of the source
- (c) `.forEach(results::add)` into an outside `ArrayList` can give incorrect results in a parallel pipeline; `.toList()` does the same job without side effects
- (d) A `forEach` action may update a shared `HashMap` without locking even in a parallel stream, because the stream synchronizes calls to behavioural parameters

<details>
<summary>Answer</summary>

- (a) ✅ Behavioural parameters must not interfere with a non-concurrent source, in all pipelines, not only parallel ones; modifying it can cause exceptions, incorrect answers or nonconformant behaviour.[^non-interference]
- (b) ❌ `peek` is meant for debugging, and when the implementation can skip producing elements, as with short-circuiting operations or `count()`, the action is not called for them.[^stream-peek][^stream-count]
- (c) ✅ The package documentation uses this exact pattern as its example of unnecessary side effects: in parallel, the non-thread-safe `ArrayList` gives incorrect results, and a reduction such as `toList()` replaces it.[^side-effects]
- (d) ❌ The stream does not synchronize for you: for parallel pipelines, `forEach` may run the action at any time in any thread, and if the action accesses shared state, it is responsible for providing the required synchronization. Without it there is a data race.[^stream-foreach][^statelessness]

```yaml
type: multi
answer: [a, c]
scoring: partial
points: 2
level: middle
bloom: understand
difficulty: 3
themes: [stream-side-effects]
```

</details>

## `this-in-lambda` What is `this`?

```java
public class Main {
    @Override
    public String toString() {
        return "outer";
    }

    void run() {
        Runnable lambda = () -> System.out.println("lambda " + this);
        Runnable anonymous = new Runnable() {
            @Override
            public String toString() {
                return "inner";
            }

            @Override
            public void run() {
                System.out.println("anonymous " + this);
            }
        };
        lambda.run();
        anonymous.run();
    }

    public static void main(String[] args) {
        new Main().run();
    }
}
```

What does this program print?

<details>
<summary>Answer</summary>

**Answer:**

```text
lambda outer
anonymous inner
```

In a lambda body, `this` means the same as in the surrounding code, here the `Main` object. In an anonymous class, `this` is the anonymous object itself, whose `toString` returns `inner`.[^jls-15-27-2]

```yaml
type: output
answer: |
  lambda outer
  anonymous inner
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [lambdas, nested-classes]
```

</details>

## `checked-exception-in-map` A checked exception inside map

An interviewer shows you `accountIds.stream().map(id -> statementStore.read(id)).toList()`, where `read` declares `throws IOException`, and says: "This does not compile. Why, and what are your options?" Answer as you would in the interview.

<details>
<summary>Answer</summary>

**Model answer:** A lambda body may throw a checked exception only if the function type it implements declares it.[^jls-11-2-3] `map` takes a `Function`, and `Function.apply` declares no checked exceptions, so the call to `read` inside the lambda does not compile.[^function-api] The usual fix is to catch the `IOException` inside the lambda, or in a small helper method that the lambda or a method reference calls, and rethrow it wrapped in an unchecked exception; for `IOException` the JDK has `UncheckedIOException`, which keeps the original as the cause.[^uncheckedioexception] The caller of the pipeline catches the unchecked exception and can get the original with `getCause()`. If the caller has to handle the checked exception for every element, a plain loop can be clearer than a stream.

- [i1] A lambda may throw a checked exception only if the target function type declares it
- [i2] `Function.apply` declares no checked exceptions
- [i3] Catch inside the lambda or a helper and rethrow wrapped in an unchecked exception such as `UncheckedIOException`
- [i4] Keep the original exception as the cause, and unwrap it with `getCause()` at the caller
- [i5] A plain loop is an alternative when checked handling per element is needed

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: middle
bloom: understand
pool: interview
themes: [checked-exceptions, lambdas]
```

</details>

## `parallel-stream-blocking-io` Fraud scoring in a parallel stream

A payment service scores each payment of a batch with a remote fraud API:

```java
List<Score> scores = batch.parallelStream()
        .map(p -> fraudClient.score(p))   // blocking HTTP call, about 200 ms
        .toList();
```

Since this change, unrelated `CompletableFuture.supplyAsync(...)` tasks in the same service, started without an executor, wait much longer before they start. What is the most likely explanation?

- (a) The parallel stream and the `supplyAsync` tasks share the common `ForkJoinPool`, and the blocking HTTP calls hold its threads
- (b) A parallel stream starts one new operating-system thread per element, and the JVM runs out of threads for other work
- (c) Collecting the results of a parallel stream takes a global lock that blocks every other stream and future until the batch is done
- (d) The parallel stream ran only on the calling request thread, so that thread was blocked for the whole batch

<details>
<summary>Answer</summary>

- (a) ✅ Parallel streams run on the fork/join framework, and on JDK 17 their worker threads are the common pool's (`ForkJoinPool.commonPool-worker-…`, as the lesson's run shows); `CompletableFuture`'s async methods without an explicit executor use `ForkJoinPool.commonPool()` too, unless its parallelism is below two. The pool does not guarantee extra threads to compensate for blocked I/O, so threads waiting on HTTP calls are not available to other tasks.[^tut-forkjoin][^completablefuture][^forkjoinpool] Use an executor sized for I/O for the remote calls.
- (b) ❌ The work is split into substreams processed by pool threads, not one new thread per element; the common pool has a target parallelism level that you can set with a system property.[^tut-parallel][^forkjoinpool]
- (c) ❌ A parallel `collect` fills separate intermediate containers in isolation and merges them, so it needs no extra synchronization, let alone a lock on other pipelines.[^stream-collect][^mutable-reduction]
- (d) ❌ A parallel stream is split into substreams that are processed in parallel by pool threads, not only by the caller; and a blocked request thread alone would not delay tasks that run in the common pool.[^tut-parallel][^completablefuture]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 3
pool: interview
themes: [parallel-streams]
```

</details>

## `settlement-sum-off-by-cent` The settlement total is off by a cent

A daily settlement report computes `payments.stream().mapToDouble(Payment::amount).sum()`, where `amount()` returns a `double` parsed from strings such as `"19.99"`. Finance reports that the total differs from the bank statement by a cent on some days. Which change makes the total exact for any batch?

- (a) Parse amounts into `BigDecimal` and sum with `reduce(BigDecimal.ZERO, BigDecimal::add)`
- (b) Sum the `double` amounts with `collect(Collectors.summingDouble(Payment::amount))`
- (c) Sort the `double` amounts by increasing absolute value before summing them
- (d) Run the pipeline sequentially, so the `double` additions happen in a fixed order

<details>
<summary>Answer</summary>

- (a) ✅ `BigDecimal` arithmetic methods without a `MathContext` are exact, so the sum does not depend on grouping, and `BigDecimal.ZERO` is an identity for amounts with a non-negative scale, as `reduce` requires.[^bigdecimal][^bigdecimal-add][^stream-reduce]
- (b) ❌ `summingDouble` still adds `double` values; its documentation warns that the sum can vary with the order of the values because of accumulated rounding error.[^collectors-summingdouble]
- (c) ❌ The documentation says sorting by increasing magnitude *tends* to give more accurate results; it does not make binary floating-point sums exact.[^collectors-summingdouble]
- (d) ❌ A fixed order makes the result repeatable, not exact: each `double` addition still rounds, as `(0.1 + 0.2) + 0.3` printing `0.6000000000000001` shows.[^associativity]

```yaml
type: single
answer: a
points: 2
level: senior
bloom: evaluate
difficulty: 2
themes: [stream-reduction]
```

</details>

## `dedup-merge-sums` A merge function that hides duplicates

A reconciliation job builds a map of amounts by transaction ID from a batch of payment events:

```java
Map<String, BigDecimal> amountById = events.stream()
        .collect(Collectors.toMap(Event::txId, Event::amount, BigDecimal::add));
```

After a retry, the batch contains the event for `TX-7` (amount `19.99`) twice. What does the job report for `TX-7`, and why is that a problem?

- (a) `39.98`, because the merge function adds the amounts of equal keys
- (b) No result, because `toMap` throws `IllegalStateException` for the repeated `TX-7`
- (c) `19.99`, because `toMap` drops elements equal to an earlier one before merging
- (d) Two entries for `TX-7`, because the two events are different objects

<details>
<summary>Answer</summary>

- (a) ✅ With a merge function, the values of equal keys are combined by it: `BigDecimal::add` adds them. The exception that would have exposed the duplicate is gone, and the report now shows a payment that never happened. A merge function that keeps one exact repeat and throws on a conflicting one states the rule explicitly.[^collectors-tomap-merge]
- (b) ❌ Only the two-argument form throws `IllegalStateException` on duplicate keys; this is the three-argument form.[^collectors-tomap][^collectors-tomap-merge]
- (c) ❌ `toMap` compares keys, not elements, and calls the merge function for every equal key; it does not deduplicate elements.[^collectors-tomap-merge]
- (d) ❌ A `Map` holds at most one value per key, and keys are compared with `equals`.[^collectors-tomap-merge]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 3
themes: [collectors, retries-and-idempotency]
```

</details>

## `lambda-linkage` How lambdas are compiled and linked

Select all statements that are true for an ordinary, non-serializable lambda compiled by javac 17 and run on JDK 17.

- (a) javac compiles the lambda body into a private method of the enclosing class and the lambda expression into an `invokedynamic` instruction
- (b) javac writes a separate `.class` file for every lambda expression, as it does for anonymous classes
- (c) The JLS guarantees that every evaluation of a lambda expression allocates a new object, so `==` between two results is always `false`
- (d) `LambdaMetafactory.metafactory` is used as the bootstrap method that links the call site and may load a new class implementing the functional interface

<details>
<summary>Answer</summary>

- (a) ✅ `javap -c -p` on a javac 17 class shows a `private static` method such as `lambda$main$0` holding the body and an `invokedynamic` instruction where the lambda is evaluated, as the lesson shows. `invokedynamic` invokes a dynamically computed call site.[^jvms-indy]
- (b) ❌ javac 17 wrote `Outer$1.class` for an anonymous class but no class file for a lambda; the implementing class is created at run time during linkage.[^lmf]
- (c) ❌ The JLS says the evaluation either allocates a new instance or references an existing one, so the identity is unpredictable; on JDK 17 a non-capturing lambda returned the same object twice.[^jls-15-27-4]
- (d) ✅ `LambdaMetafactory`'s methods are typically used as bootstrap methods for `invokedynamic` call sites that support lambdas; linkage may load a new class that implements the target interface.[^lmf]

```yaml
type: multi
answer: [a, d]
scoring: partial
points: 2
level: senior
bloom: understand
difficulty: 3
themes: [lambda-implementation]
```

</details>

## `stack-trace-in-pipeline` Reading a pipeline stack trace

A batch job fails with this trace (JDK 17, frames inside `ReferencePipeline` and `AbstractPipeline` shortened to `...`):

```text
Exception in thread "main" java.lang.NumberFormatException: Character t is neither a decimal digit number, decimal point, nor "e" notation exponential mark.
	at java.base/java.math.BigDecimal.<init>(BigDecimal.java:586)
	at java.base/java.math.BigDecimal.<init>(BigDecimal.java:471)
	at java.base/java.math.BigDecimal.<init>(BigDecimal.java:900)
	at Settlement.lambda$load$0(Settlement.java:42)
	at java.base/java.util.stream.ReferencePipeline$3$1.accept(ReferencePipeline.java:197)
	...
	at java.base/java.util.stream.ReferencePipeline.forEach(ReferencePipeline.java:596)
	at Settlement.load(Settlement.java:44)
```

Line 41 of `Settlement.java` is `rows.stream()`, line 42 is `.map(r -> new BigDecimal(r.amount()))` and line 44 is `.forEach(ledger::post);`. Which statement is correct?

- (a) The exception was thrown in the lambda on line 42, while the terminal operation on line 44 was running the pipeline
- (b) The exception was thrown on line 41, when `stream()` read the rows, and the later frames only rethrow it
- (c) The exception was thrown inside `ledger::post`, because `forEach` on line 44 is the last frame of `Settlement`
- (d) The trace cannot be related to source lines, because lambdas are compiled into anonymous classes without line numbers

<details>
<summary>Answer</summary>

- (a) ✅ `lambda$load$0` at line 42 is the lambda body passed to `map`, and it called the `BigDecimal` constructor that threw. The frame for line 44 is there because intermediate operations are lazy: the elements flowed through `map` only when the terminal operation `forEach` ran.[^stream-ops]
- (b) ❌ Creating the stream does not traverse the source; traversal begins when the terminal operation runs, so no frame for line 41 appears.[^stream-ops]
- (c) ❌ The frame directly below the `BigDecimal` constructor is the lambda on line 42, not `post`; line 44 appears as the caller of `forEach`, the operation that drove the pipeline.[^stream-ops]
- (d) ❌ The frame `Settlement.lambda$load$0(Settlement.java:42)` carries the line number of the lambda body; javac 17 compiles lambda bodies into methods of the enclosing class, not into anonymous classes.[^lmf]

```yaml
type: single
answer: a
points: 2
level: senior
bloom: analyze
difficulty: 2
themes: [stack-traces, stream-pipelines]
```

</details>

## `when-parallel-stream` When to use a parallel stream

An interviewer asks: "In a payment service, when would you use a parallel stream, and when would you avoid it? What has to be true of the code inside it?" Answer as you would in the interview.

<details>
<summary>Answer</summary>

**Model answer:** A parallel stream splits the source, processes the parts on the fork/join framework and combines the results; on JDK 17 it runs in the common `ForkJoinPool`, which the whole JVM shares with, for example, `CompletableFuture` async tasks that have no executor.[^tut-parallel][^tut-forkjoin][^completablefuture] It is not automatically faster: it can help for CPU-bound work on enough data with enough cores, and you measure that rather than assume it.[^tut-parallel] Avoid it for blocking I/O, because the pool does not guarantee extra threads for blocked I/O and other users of the pool would wait.[^forkjoinpool] Ordering has costs: `limit` and `distinct` on ordered parallel pipelines buffer, and `groupingBy` merges maps, so use `unordered()` or concurrent collectors when order does not matter.[^stream-limit][^stream-distinct][^collectors-groupingby] The functions must be non-interfering and stateless, and reductions need associative operations, which rules out summing money as `double`.[^non-interference][^statelessness][^associativity]

- [i1] It runs in the shared common `ForkJoinPool`, also used by `CompletableFuture` async tasks without an executor
- [i2] Not automatically faster: CPU-bound work on enough data; measure it
- [i3] No blocking I/O in a parallel stream
- [i4] Ordering costs: `limit`, `distinct`, map merging in `groupingBy`; `unordered()` or concurrent collectors help
- [i5] Functions must be non-interfering, stateless and associative

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: senior
bloom: evaluate
pool: interview
themes: [parallel-streams]
```

</details>

[^jls-15-27-2]: [JLS 21, §15.27.2 Lambda Body](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27.2)
[^jls-15-27-3]: [JLS 21, §15.27.3 Type of a Lambda Expression](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27.3)
[^jls-15-27-4]: [JLS 21, §15.27.4 Run-Time Evaluation of Lambda Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27.4)
[^jls-15-13-3]: [JLS 21, §15.13.3 Run-Time Evaluation of Method References](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.13.3)
[^jls-4-12-4]: [JLS 21, §4.12.4 final Variables (effectively final)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4)
[^jls-11-2-3]: [JLS 21, §11.2.3 Exception Checking](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.2.3)
[^jvms-indy]: [JVMS 21, §6.5 invokedynamic](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.invokedynamic)
[^func-pkg]: [java.util.function package summary (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/function/package-summary.html)
[^function-api]: [Function (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/function/Function.html)
[^collection-removeif]: [Collection.removeIf (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#removeIf(java.util.function.Predicate))
[^stream-pkg]: [java.util.stream package summary (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html)
[^stream-ops]: [java.util.stream, Stream operations and pipelines](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#StreamOps)
[^non-interference]: [java.util.stream, Non-interference](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#NonInterference)
[^statelessness]: [java.util.stream, Stateless behaviors](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#Statelessness)
[^side-effects]: [java.util.stream, Side-effects](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#SideEffects)
[^mutable-reduction]: [java.util.stream, Mutable reduction](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#MutableReduction)
[^associativity]: [java.util.stream, Associativity](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#Associativity)
[^stream-filter]: [Stream.filter (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#filter(java.util.function.Predicate))
[^stream-api]: [Stream, class description (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html)
[^stream-tolist]: [Stream.toList() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#toList())
[^stream-collect]: [Stream.collect(Collector) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#collect(java.util.stream.Collector))
[^stream-foreach]: [Stream.forEach (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#forEach(java.util.function.Consumer))
[^stream-peek]: [Stream.peek (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#peek(java.util.function.Consumer))
[^stream-count]: [Stream.count (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#count())
[^stream-reduce]: [Stream.reduce(T, BinaryOperator) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#reduce(T,java.util.function.BinaryOperator))
[^stream-limit]: [Stream.limit (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#limit(long))
[^stream-distinct]: [Stream.distinct (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#distinct())
[^collectors-tomap]: [Collectors.toMap(Function, Function) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#toMap(java.util.function.Function,java.util.function.Function))
[^collectors-tomap-merge]: [Collectors.toMap(Function, Function, BinaryOperator) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#toMap(java.util.function.Function,java.util.function.Function,java.util.function.BinaryOperator))
[^collectors-groupingby]: [Collectors.groupingBy(Function) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#groupingBy(java.util.function.Function))
[^collectors-groupingby-downstream]: [Collectors.groupingBy(Function, Collector) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#groupingBy(java.util.function.Function,java.util.stream.Collector))
[^collectors-partitioningby]: [Collectors.partitioningBy (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#partitioningBy(java.util.function.Predicate))
[^collectors-counting]: [Collectors.counting (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#counting())
[^collectors-summingdouble]: [Collectors.summingDouble (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#summingDouble(java.util.function.ToDoubleFunction))
[^optional-api]: [Optional, class description and API note (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html)
[^optional-get]: [Optional.get (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#get())
[^optional-orelse]: [Optional.orElse (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#orElse(T))
[^optional-orelseget]: [Optional.orElseGet (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#orElseGet(java.util.function.Supplier))
[^optional-orelsethrow-supplier]: [Optional.orElseThrow(Supplier) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#orElseThrow(java.util.function.Supplier))
[^uncheckedioexception]: [UncheckedIOException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/UncheckedIOException.html)
[^forkjoinpool]: [ForkJoinPool, class description (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ForkJoinPool.html)
[^completablefuture]: [CompletableFuture, class description (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CompletableFuture.html)
[^lmf]: [LambdaMetafactory, class description (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/LambdaMetafactory.html)
[^bigdecimal]: [BigDecimal, class description (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html)
[^bigdecimal-add]: [BigDecimal.add (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#add(java.math.BigDecimal))
[^tut-methodref]: [The Java Tutorials, Method References: Kinds of Method References](https://docs.oracle.com/javase/tutorial/java/javaOO/methodreferences.html)
[^tut-parallel]: [The Java Tutorials, Aggregate Operations: Parallelism](https://docs.oracle.com/javase/tutorial/collections/streams/parallelism.html)
[^tut-forkjoin]: [The Java Tutorials, Concurrency: Fork/Join](https://docs.oracle.com/javase/tutorial/essential/concurrency/forkjoin.html)
