---
topic: java.oop.classes-and-objects
lang: en
schema: 1
verification:
  status: verified
  checked_at: 2026-10-27
  checked_by: [verify-content]
---

# Questions: Classes and objects

> Answer each question before you open **Answer**. The questions go from junior to senior level, like the lesson.

## `default-ctor-gone` A constructor was added

Until yesterday, `Payment` had no constructor, and other code created payments with `new Payment()`. Today someone added a single constructor to it:

<!-- snippet -->
```java
public class Payment {
    long amountCents;

    Payment(long amountCents) {
        this.amountCents = amountCents;
    }
}
```

What happens to the existing line `Payment p = new Payment();` when the project is compiled again?

- (a) It no longer compiles: there is no constructor without parameters any more.
- (b) It compiles, and `amountCents` is `0`, because Java still adds a no-argument constructor.
- (c) It compiles, but throws an exception at run time, because the no-argument constructor is missing.
- (d) It compiles and calls `Payment(long)` with the default value `0`.

<details>
<summary>Answer</summary>

- (a) ✅ Java declares a default constructor only if a class contains no constructor declarations. Once `Payment(long)` exists, there is no no-argument constructor, and javac reports that `Payment(long)` cannot be applied to no arguments.[^jls-8-8-9]
- (b) ❌ The default constructor is not added "in addition": it exists only when the class declares no constructor at all.[^jls-8-8-9]
- (c) ❌ The mismatch is found at compile time: the constructor for a class instance creation expression is chosen at compile time.[^jls-15-9-3]
- (d) ❌ Java never fills in missing arguments with default values; default values are for fields and array components, not for constructor parameters.[^jls-4-12-5]

```yaml
type: single
answer: a
points: 1
level: junior
bloom: apply
difficulty: 1
themes: [constructors]
```

</details>

## `shadowed-limit` Two constructors, two limits

What does this program print?

```java
public class Limits {
    long dailyCents;
    long monthlyCents;

    Limits(long dailyCents, long monthlyCents) {
        this.dailyCents = dailyCents;
        monthlyCents = monthlyCents;
    }

    Limits() {
        this(50_000, 500_000);
        dailyCents = dailyCents * 2;
    }

    public static void main(String[] args) {
        Limits a = new Limits(10_000, 90_000);
        Limits b = new Limits();
        System.out.println(a.dailyCents + " " + a.monthlyCents);
        System.out.println(b.dailyCents + " " + b.monthlyCents);
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
10000 0
100000 0
```

In the two-argument constructor, the parameter `monthlyCents` hides the field, so `monthlyCents = monthlyCents` assigns the parameter to itself and the field keeps its default value `0`; `this.dailyCents` names the field explicitly.[^jls-15-8-3][^jls-4-12-5] `Limits()` first runs `Limits(50_000, 500_000)` through `this(...)`, then the rest of its own body. In that body `dailyCents` is not hidden by a parameter, so it is the field, `50_000 * 2 = 100_000`.[^jls-8-8-7-1][^jls-12-5]

```yaml
type: output
answer: |
  10000 0
  100000 0
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [constructors]
```

</details>

## `ticket-counter` One counter, three tickets

What does this program print?

```java
public class Tickets {
    static int issued;
    int number;

    Tickets() {
        issued++;
        number = issued;
    }

    public static void main(String[] args) {
        Tickets a = new Tickets();
        Tickets b = new Tickets();
        Tickets c = new Tickets();
        System.out.println(a.number + " " + b.number + " " + c.number + " " + Tickets.issued);
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
1 2 3 3
```

`issued` is `static`: there is exactly one such variable, however many `Tickets` objects exist, so every constructor call increments the same counter.[^jls-8-3-1-1] `number` is an instance variable: each new object gets its own, which keeps the value of the counter at the time that object was created.[^jls-8-3-1-1] Both start at the default value `0`.[^jls-4-12-5]

```yaml
type: output
answer: |
  1 2 3 3
points: 2
level: junior
bloom: apply
difficulty: 1
themes: [static-fields]
```

</details>

## `static-context-fix` Fixing "non-static variable"

A class keeps a count per object, but this does not compile:

<!-- snippet -->
```java
public class Counter {
    int count;

    static void reset() {
        count = 0;
    }
}
```

```text
Counter.java:5: error: non-static variable count cannot be referenced from a static context
```

Which change fixes the error **and** keeps one count per `Counter` object?

- (a) Declare `count` as `static int count;`
- (b) Remove `static` from `reset`, so that it is called on a particular counter.
- (c) Write `this.count = 0;` inside the `static` method.
- (d) Write `Counter.count = 0;` inside the `static` method.

<details>
<summary>Answer</summary>

- (a) ❌ It compiles, but then there is exactly one `count` for the whole class, shared by all counters, so the per-object meaning is lost.[^jls-8-3-1-1]
- (b) ✅ An instance method is invoked with respect to an object, which becomes its current object, so `count` there is that counter's field.[^jls-8-4-3-2]
- (c) ❌ A `static` method has no current object: `this` is a compile-time error in it.[^jls-8-4-3-2][^jls-15-8-3]
- (d) ❌ `count` is an instance variable: every `Counter` object has its own, and there is no single class-wide copy to assign through the class name. javac 17 reports the same `non-static variable count` error for it.[^jls-8-3-1-1]

```yaml
type: single
answer: b
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [static-methods, static-fields]
```

</details>

## `identity-checks` Same data, same object?

`Customer` is an ordinary class with a constructor that stores an email. Neither `Customer` nor any of its superclasses overrides `equals`.

<!-- snippet -->
```java
Customer a = new Customer("ann@example.com");
Customer b = new Customer("ann@example.com");
Customer c = a;
```

Which of these expressions are `true`? Select all that apply.

- (a) `a == b`
- (b) `a == c`
- (c) `a.equals(b)`
- (d) `a.equals(c)`
- (e) `b != c`

<details>
<summary>Answer</summary>

- (a) ❌ Each `new` creates a fresh object, and `==` on references is `true` only when both refer to the same object, whatever data they hold.[^jls-15-9-4][^jls-15-21-3]
- (b) ✅ `c = a` copies the reference, so both variables refer to the same object.[^jls-4-3-1][^jls-15-21-3]
- (c) ❌ Without an override, `equals` is the one from `Object`, which returns `true` only if both references refer to the same object.[^object-equals]
- (d) ✅ `a` and `c` refer to the same object, so `Object.equals` returns `true`.[^object-equals]
- (e) ✅ `b` and `c` refer to different objects, so `!=` is `true`.[^jls-15-21-3]

```yaml
type: multi
answer: [b, d, e]
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [reference-types, classes-and-objects]
```

</details>

## `explain-class-object` Class, object and static

An interviewer asks: "What is the difference between a class and an object? And what changes when a field or a method is `static`?" Answer as you would in the interview.

<details>
<summary>Answer</summary>

**Model answer:** A class is a declaration: it describes fields, methods and constructors. An object is an instance of a class, created with `new`; each `new` creates a fresh object with its own copy of every instance field, and a variable holds a reference to it. A `static` field exists once per class, however many objects there are, and it is created when the class is initialized. A `static` method is invoked without an object, so it cannot use `this` or the instance fields directly.[^jls-8][^jls-15-9-4][^jls-8-3-1-1][^jls-8-4-3-2]

- [i1] A class declares fields, methods and constructors; an object is an instance of it
- [i2] Every `new` creates a separate object with its own instance fields
- [i3] Variables hold references to objects, so two variables can refer to one object
- [i4] A `static` field exists once per class, shared by all instances
- [i5] A `static` method has no current object, so no `this` and no direct instance fields

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: junior
bloom: understand
pool: interview
themes: [classes-and-objects, static-fields]
```

</details>

## `init-order-block` A block after the constructors

What does this program print?

```java
public class Order {
    static String log(String s) {
        System.out.println(s);
        return s;
    }

    static class Parent {
        Parent() { log("Parent()"); }
    }

    static class Child extends Parent {
        String a = log("field a");

        Child() {
            this(1);
            log("Child()");
        }

        Child(int x) {
            log("Child(int)");
        }

        { log("block"); }
    }

    public static void main(String[] args) {
        new Child();
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
Parent()
field a
block
Child(int)
Child()
```

`Child()` starts with `this(1)`, so `Child(int)` is processed first. It begins with an implicit `super()`, so `Parent()` runs first. Then the instance variable initializers and instance initializers of `Child` run in textual order (`field a`, then the block, even though the block is written after the constructors), then the body of `Child(int)`, and only then the rest of `Child()`. The initializers run once, not once per constructor in the chain.[^jls-12-5][^jls-8-8-7][^jls-8-6]

```yaml
type: output
answer: |
  Parent()
  field a
  block
  Child(int)
  Child()
points: 3
level: middle
bloom: analyze
difficulty: 3
themes: [object-initialization, constructors]
```

</details>

## `override-in-ctor` A fee rule that logs itself

What does this program print?

```java
public class Fees {
    static class FeeRule {
        FeeRule() {
            System.out.println("rule loaded: " + describe());
        }

        String describe() { return "base"; }
    }

    static class PercentFee extends FeeRule {
        int basisPoints = 150;

        @Override
        String describe() { return basisPoints + " bp"; }
    }

    public static void main(String[] args) {
        PercentFee fee = new PercentFee();
        System.out.println("in use: " + fee.describe());
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
rule loaded: 0 bp
in use: 150 bp
```

`PercentFee` has a default constructor that calls `FeeRule()`. During construction, method calls are dispatched as usual, so `describe()` in `FeeRule()` runs the overriding method of `PercentFee`, before the field initializer `basisPoints = 150` has run; the field still has its default value `0`. The later call sees `150`.[^jls-12-5][^jls-8-8-9][^jls-4-12-5]

```yaml
type: output
answer: |
  rule loaded: 0 bp
  in use: 150 bp
points: 2
level: middle
bloom: apply
difficulty: 3
themes: [object-initialization]
```

</details>

## `inner-from-static` Creating an inner object in main

`Statement` is an inner class of `Bank`:

<!-- snippet -->
```java
public class Bank {
    class Statement { }

    public static void main(String[] args) {
        Bank.Statement s = /* ? */;
    }
}
```

Which expression in place of `/* ? */` compiles?

- (a) `new Bank.Statement()`
- (b) `Bank.this.new Statement()`
- (c) `new Bank().new Statement()`
- (d) `new Statement(this)`

<details>
<summary>Answer</summary>

- (a) ❌ Qualifying the class name does not supply an enclosing instance. An unqualified creation of an inner member class in a static context is a compile-time error; javac 17 reports `non-static variable this cannot be referenced from a static context`.[^jls-15-9-2]
- (b) ❌ A qualified `this` is a compile-time error in a static context, and `main` is `static`.[^jls-15-8-4]
- (c) ✅ A qualified class instance creation uses the value of the expression before `.new` as the immediately enclosing instance, here a new `Bank`.[^jls-15-9-2]
- (d) ❌ `this` is not allowed in a static context, and the enclosing instance is not passed as an ordinary argument in source code.[^jls-15-8-3][^jls-15-9-2]

```yaml
type: single
answer: c
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [nested-classes]
```

</details>

## `capture-rules` Which lines compile?

<!-- snippet -->
```java
Runnable task(String paymentId, int maxAttempts) {
    String prefix = "payment ";
    int attempt = 0;
    attempt++;
    final String region;
    region = "eu";
    String status = "NEW";
    Runnable r = new Runnable() {
        public void run() {
            System.out.println(prefix + paymentId);   // (a)
            System.out.println(attempt);              // (b)
            System.out.println(region);               // (c)
            System.out.println(status);               // (d)
            System.out.println(maxAttempts);          // (e)
        }
    };
    status = "SENT";
    return r;
}
```

Which of the marked lines inside the anonymous class are accepted by the compiler? Select all that apply.

- (a) line (a)
- (b) line (b)
- (c) line (c)
- (d) line (d)
- (e) line (e)

<details>
<summary>Answer</summary>

A local variable or parameter that an inner class uses but does not declare must be `final` or effectively final, and it must be definitely assigned before the body of the inner class.[^jls-8-1-3][^jls-4-12-4] javac 17 reports lines (b) and (d) with `local variables referenced from an inner class must be final or effectively final`.

- (a) ✅ `prefix` and the parameter `paymentId` are never assigned after their initialization, so both are effectively final.[^jls-4-12-4]
- (b) ❌ `attempt++` assigns `attempt` again, so it is not effectively final.[^jls-4-12-4]
- (c) ✅ `region` is declared `final` and assigned once, before the anonymous class.[^jls-4-12-4][^jls-8-1-3]
- (d) ❌ `status = "SENT"` after the anonymous class still counts: a variable assigned anywhere after its initialization is not effectively final.[^jls-4-12-4]
- (e) ✅ The parameter `maxAttempts` is never assigned, so it is effectively final.[^jls-4-12-4]

```yaml
type: multi
answer: [a, c, e]
scoring: partial
points: 2
level: middle
bloom: apply
difficulty: 3
themes: [nested-classes]
```

</details>

## `builder-kind` Where to declare a builder

A `Money` class gets a builder. Other classes must be able to write `new Money.Builder().amount(500).currency("EUR").build()` without having a `Money` object first. How should `Builder` be declared?

- (a) As a `static` nested class inside `Money`.
- (b) As an inner member class (`class Builder`, without `static`) inside `Money`.
- (c) As a local class inside a method of `Money`.
- (d) As an anonymous class created in a field initializer of `Money`.

<details>
<summary>Answer</summary>

- (a) ✅ A `static` nested class has no enclosing instance, so `new Money.Builder()` needs no `Money` object.[^jls-8-1-1-4]
- (b) ❌ Creating an inner member class needs an enclosing instance (`someMoney.new Builder()`), which is exactly what callers do not have.[^jls-15-9-2]
- (c) ❌ A local class can be named only inside its block, so other classes cannot write `Money.Builder`.[^jls-6-3][^jls-14-3]
- (d) ❌ An anonymous class has no name that other code could use in `new Money.Builder()`.[^jls-15-9-5][^jls-14-3]

```yaml
type: single
answer: a
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [nested-classes]
```

</details>

## `explain-init-order` What runs when you call new

An interviewer asks: "When you write `new Child()` and `Child` extends `Parent`, what runs, and in what order? What changes if the constructor starts with `this(...)`?" Answer as you would in the interview.

<details>
<summary>Answer</summary>

**Model answer:** If the classes are not yet initialized, their static initializers run first, superclass first. Then memory is allocated for all fields of `Child` and `Parent`, and every field is set to its default value. The arguments are evaluated and the constructor starts. If it begins with `this(...)`, that constructor is processed first. Otherwise the superclass constructor runs first, explicitly or implicitly, all the way up to `Object`. Then the field initializers and instance initializer blocks of `Child` run in textual order, and finally the rest of the constructor body. With a `this(...)` chain the initializers run once. A method that `Child` overrides, called from `Parent()`, sees `Child`'s fields with their default values.[^jls-12-4-1][^jls-12-5][^jls-15-9-4]

- [i1] Class initialization (static initializers) happens before the first instance, superclass first
- [i2] All fields start with default values when memory is allocated
- [i3] The superclass constructor runs before the subclass's field initializers and blocks
- [i4] Field initializers and instance initializer blocks run in textual order, then the rest of the constructor body
- [i5] `this(...)` delegates first, and the initializers still run only once
- [i6] An overridden method called from the superclass constructor sees default values

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1, i6: 1}
level: middle
bloom: understand
pool: interview
themes: [object-initialization, class-initialization]
```

</details>

## `growing-listeners` The screen that never goes away

A payment service creates a `CheckoutSession` per checkout. Its constructor subscribes to a global event bus that lives as long as the application, and nothing ever unsubscribes:

<!-- snippet -->
```java
class CheckoutSession {
    private final byte[] receiptPdf = new byte[2_000_000];
    private final String id;

    CheckoutSession(String sessionId, EventBus bus) {
        this.id = sessionId;
        bus.subscribe(new Listener() {
            public void onEvent(Event e) {
                log.info("session {} got {}", id, e);
            }
        });
    }
}
```

After a few days, the live heap after full collections keeps growing, and `jcmd <pid> GC.class_histogram` shows hundreds of thousands of `CheckoutSession` and `CheckoutSession$1` instances and gigabytes of `[B`. What is the cause?

- (a) Each anonymous listener stores its enclosing `CheckoutSession`, and the bus keeps every listener reachable, so every session and its PDF stay reachable.
- (b) `CheckoutSession` and its listener refer to each other, and the garbage collector cannot reclaim objects that form a reference cycle.
- (c) The young generation is too small, so short-lived sessions are promoted to the old generation and never collected.
- (d) Escape analysis is turned off, so the `byte[]` fields are allocated on the heap instead of the stack.

<details>
<summary>Answer</summary>

- (a) ✅ The listener reads `id`, a field of the session (the constructor parameter is called `sessionId`), so it needs its enclosing instance, and javac stores that reference in the listener on every JDK version.[^jls-8-1-3][^jdk18-outer-this] An application that unintentionally holds references like this is what the troubleshooting guide calls a memory leak; a growing live set and growing instance counts in successive histograms are its symptoms.[^tsg-leaks] The fix is to unsubscribe when the session ends, and to subscribe a `static` nested listener that holds only what it needs.[^jls-8-1-1-4]
- (b) ❌ An object is garbage when it can no longer be reached from any reference of a live object; a cycle that nothing live points to is unreachable and can be collected. Here the bus, which is live, points to the listener.[^gc-generations]
- (c) ❌ Objects in the old generation are collected too, by major collections. The histogram counts only reachable objects by default, so these instances survived because something references them, not because of their generation.[^gc-generations][^jcmd]
- (d) ❌ HotSpot's escape analysis never replaces heap allocation with stack allocation, and an array stored in a field of an object that escapes is not a candidate for elimination.[^hotspot-ea]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 3
pool: interview
themes: [memory-leaks, nested-classes]
```

</details>

## `escaped-quoter` A null currency pair in a final field

A rate service sometimes logs `null = 1.0842`. The `Quoter` class looks like this, and `RateFeed.subscribe` immediately sends the last known rate to a new listener, sometimes on another thread:

<!-- snippet -->
```java
final class Quoter implements Listener {
    private final String pair;

    Quoter(String pair, RateFeed feed) {
        feed.subscribe(this);
        this.pair = pair;
    }

    public void onRate(String rate) {
        log.info(pair + " = " + rate);
    }
}
```

Which change removes the problem?

- (a) Keep the constructor to `this.pair = pair;` only, and subscribe from a static factory method after `new Quoter(pair)` has returned.
- (b) Declare `pair` as `volatile` instead of `final`.
- (c) Leave the code as it is: the class is already `final`, so no subclass can observe it half-built.
- (d) Catch the `NullPointerException` in `onRate` and resend the rate later.

<details>
<summary>Answer</summary>

- (a) ✅ The JLS usage model for `final` fields is to set them in the constructor and not to write a reference to the object anywhere another thread can see it before the constructor finishes; then every thread sees the correctly initialized `final` fields. Publishing from a factory after construction follows it.[^jls-17-5]
- (b) ❌ The reference escapes before `this.pair = pair` executes, so a callback can run before the field is assigned at all, on this thread or another one. `volatile` does not change the order of the statements in the constructor; with `volatile` instead of `final`, the lesson's `RateFeed` still prints `null = 1.0842`.[^jls-4-12-5]
- (c) ❌ The problem here is not a subclass: the constructor itself hands out `this` before assigning the field.[^jls-17-5][^jls-4-12-5]
- (d) ❌ String concatenation converts a `null` reference to `"null"` without throwing, so there is no exception to catch, and the object stays incorrectly published.[^jls-4-3-1][^jls-17-5]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: evaluate
difficulty: 3
themes: [safe-publication]
```

</details>

## `escape-analysis-facts` What escape analysis does on HotSpot

A colleague explains escape analysis in a code review. Which of their statements are true for HotSpot (JDK 17 or 21)? Select all that apply.

- (a) The server compiler can eliminate the allocation of an object that does not escape the compiled code.
- (b) Objects that do not escape are moved from the heap to the stack.
- (c) Escape analysis is enabled by default; `-XX:-DoEscapeAnalysis` turns it off.
- (d) An object stored in a `static` field can still be scalar-replaced if it is small.

<details>
<summary>Answer</summary>

- (a) ✅ After escape analysis, the server compiler eliminates the allocations of scalar-replaceable (*NoEscape*) objects from generated code.[^hotspot-ea]
- (b) ❌ The HotSpot guide says explicitly that it does not replace a heap allocation with a stack allocation; it removes the allocation.[^hotspot-ea]
- (c) ✅ The `java` tool documents `-XX:+DoEscapeAnalysis` as enabled by default and `-XX:-DoEscapeAnalysis` as the way to disable it.[^java-ea]
- (d) ❌ An object stored in a `static` field escapes globally (*GlobalEscape*), whatever its size; only *NoEscape* objects are scalar-replaceable.[^hotspot-ea]

```yaml
type: multi
answer: [a, c]
points: 2
level: senior
bloom: understand
difficulty: 2
themes: [object-allocation]
```

</details>

## `double-brace-cache` A header map that will not serialize

A Spring service builds request headers like this (`merchantId` is a field of `PaymentService`) and puts the map into a distributed cache, which serializes values:

<!-- snippet -->
```java
Map<String, String> headers(String requestId) {
    return new HashMap<>() {{
        put("X-Request-Id", requestId);
        put("X-Merchant", merchantId);
    }};
}
```

Writing to the cache fails with `java.io.NotSerializableException: PaymentService`. Why?

- (a) The double braces declare an anonymous subclass of `HashMap` whose objects keep a reference to the enclosing `PaymentService`, so serializing the map tries to serialize the service.
- (b) `HashMap` does not implement `Serializable`, so any `HashMap` fails to serialize.
- (c) The anonymous class declares no `serialVersionUID`, and a serializable class without one cannot be serialized.
- (d) A map created in an instance method is bound to that instance's thread and cannot be written by another thread.

<details>
<summary>Answer</summary>

- (a) ✅ `new HashMap<>() {{ ... }}` declares an anonymous class whose instance initializer calls `put`. Created in an instance method, its objects have the service as enclosing instance, and the reference is stored even by JDK 18+ javac because the class is serializable (and here it also reads the field `merchantId`). The serialization specification warns that inner class instances hold implicit non-transient references to their enclosing instances, which get serialized too; the service is not serializable.[^jls-15-9-5][^jls-15-9-2][^jdk18-outer-this][^serialization-inner]
- (b) ❌ `HashMap` implements `Serializable`.[^hashmap]
- (c) ❌ If a serializable class does not declare a `serialVersionUID`, the serialization runtime calculates a default one; its absence does not cause `NotSerializableException`.[^serializable]
- (d) ❌ `NotSerializableException` is thrown when an instance is required to implement `Serializable`, and its message is the name of that class: `PaymentService`, not anything about threads.[^not-serializable]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 3
themes: [nested-classes, memory-leaks]
```

</details>

## `explain-object-pool` Pooling Money objects

A colleague proposes a pool of mutable `Money` objects in a payment service "because allocating a new `Money` for every calculation is slow". The objects are small and short-lived today. How do you evaluate the proposal? Answer as you would in a senior interview.

<details>
<summary>Answer</summary>

**Model answer:** First measure: allocation on HotSpot takes a fast path in a thread-local allocation buffer, and the JIT's escape analysis may already remove allocations of objects that do not escape. Short-lived objects are cheap to collect, because a young collection costs roughly in proportion to the live objects, and most objects die young. Pooled objects, in contrast, live long: they are copied between survivor spaces, can be moved to the old generation, and add to the work of major collections. A pool of mutable objects also brings the risks of shared mutable state and of objects that are kept and reused while still in use. So without a measurement (allocation rate per request, GC logs, a profiler) that shows allocation is the bottleneck, I would keep immutable short-lived `Money` objects.[^glossary-tlab][^hotspot-ea][^gc-generations][^thread-alloc]

- [i1] Measure first: allocation rate or bytes per operation, GC logs or a profiler
- [i2] Allocation is a fast thread-local path (TLAB)
- [i3] Escape analysis may already eliminate allocations of non-escaping objects
- [i4] Short-lived objects are cheap to collect: young collections cost in proportion to live objects
- [i5] Pooled objects become long-lived: survivor copying, old generation, major collections
- [i6] A pool of mutable objects adds shared mutable state and reuse-while-in-use bugs

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1, i6: 1}
level: senior
bloom: evaluate
pool: interview
themes: [object-allocation, garbage-collection]
```

</details>

[^jls-4-3-1]: [Java Language Specification, Java SE 21, §4.3.1 Objects](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.3.1)
[^jls-4-12-4]: [Java Language Specification, Java SE 21, §4.12.4 `final` Variables (effectively final)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4)
[^jls-4-12-5]: [Java Language Specification, Java SE 21, §4.12.5 Initial Values of Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.5)
[^jls-6-3]: [Java Language Specification, Java SE 21, §6.3 Scope of a Declaration](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.3)
[^jls-8]: [Java Language Specification, Java SE 21, Chapter 8 Classes (introduction)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html)
[^jls-8-1-1-4]: [Java Language Specification, Java SE 21, §8.1.1.4 `static` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.4)
[^jls-8-1-3]: [Java Language Specification, Java SE 21, §8.1.3 Inner Classes and Enclosing Instances](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.3)
[^jls-8-3-1-1]: [Java Language Specification, Java SE 21, §8.3.1.1 `static` Fields](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.3.1.1)
[^jls-8-4-3-2]: [Java Language Specification, Java SE 21, §8.4.3.2 `static` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.3.2)
[^jls-8-6]: [Java Language Specification, Java SE 21, §8.6 Instance Initializers](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.6)
[^jls-8-8-7]: [Java Language Specification, Java SE 21, §8.8.7 Constructor Body](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.7)
[^jls-8-8-7-1]: [Java Language Specification, Java SE 21, §8.8.7.1 Explicit Constructor Invocations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.7.1)
[^jls-8-8-9]: [Java Language Specification, Java SE 21, §8.8.9 Default Constructor](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.9)
[^jls-12-4-1]: [Java Language Specification, Java SE 21, §12.4.1 When Initialization Occurs](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.4.1)
[^jls-12-5]: [Java Language Specification, Java SE 21, §12.5 Creation of New Class Instances](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.5)
[^jls-14-3]: [Java Language Specification, Java SE 21, §14.3 Local Class and Interface Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.3)
[^jls-15-8-3]: [Java Language Specification, Java SE 21, §15.8.3 `this`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.8.3)
[^jls-15-8-4]: [Java Language Specification, Java SE 21, §15.8.4 Qualified `this`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.8.4)
[^jls-15-9-3]: [Java Language Specification, Java SE 21, §15.9.3 Choosing the Constructor and its Arguments](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.9.3)
[^jls-15-9-2]: [Java Language Specification, Java SE 21, §15.9.2 Determining Enclosing Instances](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.9.2)
[^jls-15-9-4]: [Java Language Specification, Java SE 21, §15.9.4 Run-Time Evaluation of Class Instance Creation Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.9.4)
[^jls-15-9-5]: [Java Language Specification, Java SE 21, §15.9.5 Anonymous Class Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.9.5)
[^jls-15-21-3]: [Java Language Specification, Java SE 21, §15.21.3 Reference Equality Operators `==` and `!=`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.3)
[^jls-17-5]: [Java Language Specification, Java SE 21, §17.5 `final` Field Semantics](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.5)
[^object-equals]: [Object.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#equals(java.lang.Object))
[^hashmap]: [HashMap (Java SE 21 API): All Implemented Interfaces](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)
[^serializable]: [Serializable (Java SE 21 API): serialVersionUID](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/Serializable.html)
[^not-serializable]: [NotSerializableException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/NotSerializableException.html)
[^thread-alloc]: [com.sun.management.ThreadMXBean.getCurrentThreadAllocatedBytes() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html#getCurrentThreadAllocatedBytes())
[^java-ea]: [JDK 21 Tool Specifications: java, Advanced JIT Compiler Options (`-XX:+DoEscapeAnalysis`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#advanced-jit-compiler-options-for-java)
[^jcmd]: [JDK 21 Tool Specifications: jcmd, `GC.class_histogram`](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html)
[^jdk18-outer-this]: [JDK 18 Release Notes: Enclosing Instance Fields Omitted from Inner Classes That Don't Use Them](https://www.oracle.com/java/technologies/javase/18-relnote-issues.html)
[^serialization-inner]: [Java Object Serialization Specification (Java SE 21), §1.10 The Serializable Interface (note on inner classes)](https://docs.oracle.com/en/java/javase/21/docs/specs/serialization/serial-arch.html#the-serializable-interface)
[^hotspot-ea]: [Java SE 21 HotSpot Virtual Machine Guide: Escape Analysis](https://docs.oracle.com/en/java/javase/21/vm/java-hotspot-virtual-machine-performance-enhancements.html)
[^gc-generations]: [Java SE 21 Garbage Collection Tuning Guide: Garbage Collector Implementation (Generational Garbage Collection, Generations)](https://docs.oracle.com/en/java/javase/21/gctuning/garbage-collector-implementation1.html)
[^tsg-leaks]: [Java SE 21 Troubleshooting Guide: Troubleshoot Memory Leaks](https://docs.oracle.com/en/java/javase/21/troubleshoot/troubleshooting-memory-leaks.html)
[^glossary-tlab]: [HotSpot Glossary of Terms: TLAB](https://openjdk.org/groups/hotspot/docs/HotSpotGlossary.html)
