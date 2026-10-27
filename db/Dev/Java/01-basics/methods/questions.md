---
topic: java.basics.methods
lang: en
schema: 1
verification:
  status: verified
  checked_at: 2026-10-26
  checked_by: [verify-content]
---

# Questions: Methods and parameter passing

> Answer each question before you open **Answer**. The questions go from junior to senior level, like the lesson.

## `topup-wallet` A top-up that half works

What does this program print?

```java
public class Main {
    static class Wallet {
        long cents;
    }

    static void topUp(Wallet wallet, long cents) {
        wallet.cents += cents;
        cents = 0;
        wallet = new Wallet();
        wallet.cents = -1;
    }

    public static void main(String[] args) {
        Wallet w = new Wallet();
        long amount = 300;
        topUp(w, amount);
        System.out.println(w.cents + " " + amount);
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
300 300
```

The parameters are new variables initialized with copies of the arguments.[^jls-8-4-1] `wallet` is a copy of the reference in `w`, so `wallet.cents += cents` changes the object `w` refers to.[^jls-4-3-1-state] `cents = 0` changes only the method's copy of `amount`, and `wallet = new Wallet()` points only the parameter at a new object, so the `-1` goes to an object the caller never sees.[^tut-args]

```yaml
type: output
answer: |
  300 300
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [pass-by-value, reference-types]
```

</details>

## `retry-counter` A retry counter that does not count

What does this program print?

```java
public class Main {
    static void retry(Integer attempts, StringBuilder log) {
        attempts++;
        log.append("retry ");
        log = new StringBuilder("lost");
    }

    public static void main(String[] args) {
        Integer attempts = 1;
        StringBuilder log = new StringBuilder();
        retry(attempts, log);
        retry(attempts, log);
        System.out.println(attempts + " [" + log + "]");
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
1 [retry retry ]
```

`attempts++` unboxes the `Integer`, adds 1, boxes the sum and stores it in the parameter variable `attempts`, which is the method's own copy; the caller's variable still refers to `1`.[^jls-15-14-2][^jls-8-4-1] `log.append` changes the `StringBuilder` object that both references point to, so both calls are visible.[^jls-4-3-1-state] Assigning a new `StringBuilder` to the parameter changes nothing for the caller.[^tut-args]

```yaml
type: output
answer: |
  1 [retry retry ]
points: 2
level: junior
bloom: apply
difficulty: 3
themes: [pass-by-value, boxing]
```

</details>

## `static-cart` A static method that does not compile

This class does not compile:

<!-- snippet -->
```java
public class Cart {
    private long totalCents;

    static void add(long cents) {
        totalCents += cents;
    }
}
```

`javac` reports `non-static variable totalCents cannot be referenced from a static context`. Every cart must keep its own total. Which change fixes the error and keeps that behaviour?

- (a) Remove `static` from `add`, and call it on a cart: `cart.add(500)`
- (b) Declare `totalCents` as `static`, so the static method can use it
- (c) Write `this.totalCents += cents;` inside the static method
- (d) Declare `totalCents` as `final`, so it can be read from a static context

<details>
<summary>Answer</summary>

- (a) ✅ An instance method is invoked on an object, which `this` refers to while it runs, so it can update that cart's field.[^jls-8-4-3-2]
- (b) ❌ It compiles, but a static field belongs to the class: all carts would share one total, which breaks the requirement.[^jls-8-4-3-2]
- (c) ❌ `this` is prohibited in a static method, which is invoked without reference to any object.[^jls-8-4-3-2]
- (d) ❌ `final` does not make the field static: it is still an instance field, and a static method has no current object whose field it could use.[^jls-8-4-3-2]

```yaml
type: single
answer: a
points: 2
level: junior
bloom: apply
difficulty: 1
themes: [static-methods]
```

</details>

## `overload-by-return` Two parse methods

A developer adds both methods to one class:

<!-- snippet -->
```java
static int parseAmount(String s)  { return Integer.parseInt(s); }
static long parseAmount(String s) { return Long.parseLong(s); }
```

What happens?

- (a) The class compiles, and the compiler chooses by the type of the variable the result is assigned to
- (b) The class does not compile: the methods have the same signature, because the return type is not part of it
- (c) The class compiles, and `parseAmount("5")` is reported as ambiguous only where it is called
- (d) The class compiles, and the JVM chooses the method at run time from the size of the parsed value

<details>
<summary>Answer</summary>

- (a) ❌ The signature is the name and the parameter types; the result does not distinguish methods, and only argument expressions influence the choice of a method.[^jls-8-4-2][^jls-15-12-2]
- (b) ✅ Both have the signature `parseAmount(String)`, and declaring two methods with override-equivalent signatures in a class is a compile-time error.[^jls-8-4-2][^tut-methods] JDK 17 reports `method parseAmount(String) is already defined`.
- (c) ❌ The error is in the declarations themselves, before any call is compiled.[^jls-8-4-2]
- (d) ❌ The method is chosen at compile time, and these two cannot both exist.[^jls-8-4-9][^jls-8-4-2]

```yaml
type: single
answer: b
points: 1
level: junior
bloom: understand
difficulty: 1
themes: [overloading, method-declaration]
```

</details>

## `varargs-calls` Calls to a varargs method

Given `static long total(long... amounts)`, which calls compile? Select all that apply.

- (a) `total()`
- (b) `total(1, 2)`
- (c) `total(new long[] {1, 2})`
- (d) `total(new int[] {1, 2})`
- (e) `total(1L, 2)`

<details>
<summary>Answer</summary>

- (a) ✅ A varargs method can be called with no arguments; the method receives an empty array.[^tut-args][^jls-15-12-4-2]
- (b) ✅ Each `int` widens to `long` and the arguments are passed in a new `long[]`.[^jls-15-12-4-2][^jls-5-3]
- (c) ✅ An argument assignable to `long[]` in the varargs position is passed as the array itself.[^jls-15-12-4-2]
- (d) ❌ An `int[]` is not a `long[]`, and it cannot be one element of a `long...` either; JDK 17 reports `method total in class … cannot be applied to given types`.[^jls-5-3]
- (e) ✅ `1L` and `2` (widened to `long`) become the elements of the array.[^jls-15-12-4-2]

```yaml
type: multi
answer: [a, b, c, e]
scoring: partial
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [varargs]
```

</details>

## `explain-pass-by-value` Is Java pass-by-value?

An interviewer asks: "Is Java pass-by-value or pass-by-reference? Show me with an example." Answer as you would in the interview, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** Java is always pass-by-value. When a method is called, each parameter is a new variable initialized with a copy of the argument's value. For a primitive, that is the number itself, so changing the parameter does not change the caller's variable. For an object, the value is a reference, so the method gets a copy of the reference to the same object: it can change the object's fields, and the caller sees that, but assigning a new object to the parameter changes only the copy. That is why a `swap(a, b)` method cannot swap the caller's variables.[^jls-8-4-1][^jls-4-3-1][^tut-args]

Your answer covered:

- [i1] Parameters are new variables initialized with copies of the argument values
- [i2] For a reference type, the copied value is a reference to the same object
- [i3] Changes to the object's state through the parameter are visible to the caller
- [i4] Assigning to the parameter (a new object or value) never affects the caller's variable
- [i5] An example: `swap`, or a method that reassigns its parameter

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: junior
bloom: understand
difficulty: 2
pool: interview
themes: [pass-by-value]
```

</details>

## `overload-phases` Which overload runs?

What does this program print?

```java
public class Main {
    static String f(long x)    { return "long"; }
    static String f(Integer x) { return "Integer"; }
    static String f(Object x)  { return "Object"; }
    static String f(int... x)  { return "int..."; }

    public static void main(String[] args) {
        int i = 1;
        Integer boxed = 2;
        short s = 3;
        System.out.println(f(i));
        System.out.println(f(boxed));
        System.out.println(f(s));
        System.out.println(f());
        System.out.println(f(i, i));
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
long
Integer
long
int...
int...
```

Phase 1 allows widening but no boxing and no varargs.[^jls-15-12-2][^jls-5-3] For `f(i)` only `f(long)` applies in phase 1, so widening wins over boxing. For `f(boxed)`, both `f(Integer)` and `f(Object)` apply in phase 1, by identity and by widening reference conversion, and `Integer` is more specific than `Object`.[^jls-15-12-2-5] `short` widens to `long` in phase 1 as well. `f()` and `f(i, i)` match no fixed-arity method, so only phase 3, variable arity invocation, finds `f(int...)`.[^jls-15-12-2]

```yaml
type: output
answer: |
  long
  Integer
  long
  int...
  int...
points: 3
level: middle
bloom: apply
difficulty: 3
themes: [overloading, boxing]
```

</details>

## `pay-overloads` A more specific-looking overload

```java
public class Main {
    static String pay(long amount, Object meta)    { return "pay(long, Object)"; }
    static String pay(Integer amount, String meta) { return "pay(Integer, String)"; }

    public static void main(String[] args) {
        System.out.println(pay(5, "card"));
    }
}
```

What happens when you compile and run it?

- (a) It prints `pay(long, Object)`
- (b) It prints `pay(Integer, String)`, because `String` is more specific than `Object`
- (c) It does not compile: the call is ambiguous
- (d) It compiles, and the choice depends on the run-time class of `"card"`

<details>
<summary>Answer</summary>

- (a) ✅ In phase 1, `pay(long, Object)` applies through widening of both arguments (`int → long`, `String → Object`). `pay(Integer, String)` needs boxing, which only phase 2 allows, and phase 2 never runs because phase 1 found a method.[^jls-15-12-2][^jls-5-3]
- (b) ❌ Specificity is compared only between methods applicable in the same phase; `pay(Integer, String)` is not applicable in phase 1.[^jls-15-12-2][^jls-15-12-2-5]
- (c) ❌ Ambiguity arises among several methods applicable in the phase that found candidates; here phase 1 found exactly one.[^jls-15-12-2]
- (d) ❌ Overloads are chosen at compile time from the compile-time types of the arguments.[^jls-8-4-9]

```yaml
type: single
answer: a
points: 2
level: middle
bloom: analyze
difficulty: 4
themes: [overloading, boxing]
```

</details>

## `static-type-overload` Overloads and static types

What does this program print?

```java
public class Main {
    static String describe(Object o)       { return "Object"; }
    static String describe(CharSequence c) { return "CharSequence"; }
    static String describe(String s)       { return "String"; }

    public static void main(String[] args) {
        Object o = "EUR";
        CharSequence cs = "EUR";
        System.out.println(describe(o));
        System.out.println(describe(cs));
        System.out.println(describe("EUR"));
        System.out.println(describe(null));
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
Object
CharSequence
String
String
```

The compile-time type of each argument decides; that every variable holds a `String` at run time does not matter.[^jls-8-4-9] For `null`, all three methods apply, and `String` is a subtype of `CharSequence`, which is a subtype of `Object`, so `describe(String)` is the most specific.[^jls-15-12-2-5]

```yaml
type: output
answer: |
  Object
  CharSequence
  String
  String
points: 2
level: middle
bloom: apply
difficulty: 3
themes: [overloading]
```

</details>

## `local-slot` Where does the parameter go?

In this class, which local variable index holds the parameter `fee` when `deposit` runs?

<!-- snippet -->
```java
public class Acc {
    private long balance;

    void deposit(long amount, int fee) {
        balance += amount - fee;
    }
}
```

Type the index as a number.

<details>
<summary>Answer</summary>

**Answer:** `3`

`deposit` is an instance method, so local variable 0 holds `this`, and the parameters follow from index 1. A `long` occupies two local variables, so `amount` takes 1 and 2, and `fee` is in 3.[^jvms-2-6-1] `javap -c` on JDK 17 shows `lload_1` for `amount` and `iload_3` for `fee`.[^javap]

```yaml
type: numeric
answer: 3
points: 2
level: middle
bloom: apply
difficulty: 3
themes: [call-stack, bytecode]
```

</details>

## `frames-true` Frames and the stack

Which statements are true for Java code on JDK 17? Options (a), (b), (c) and (e) use the JVM Specification's model of frames and stacks. Select all that apply.

- (a) Each invocation of a method gets its own frame, with its own local variables
- (b) A frame is destroyed when its invocation completes, whether it returns or throws
- (c) Frames are shared between threads that run the same method
- (d) A tail-recursive method never throws `StackOverflowError`, because the JIT turns tail calls into loops
- (e) When a thread running Java code needs a larger JVM stack than is permitted, the JVM throws `StackOverflowError`

<details>
<summary>Answer</summary>

- (a) ✅ A new frame is created each time a method is invoked, and each frame has its own array of local variables.[^jvms-2-6]
- (b) ✅ A frame is destroyed when its method invocation completes, normally or abruptly.[^jvms-2-6]
- (c) ❌ Each thread has a private stack, and a frame created by a thread cannot be referenced by any other thread.[^jvms-2-5-2][^jvms-2-6]
- (d) ❌ On JDK 17 a tail-recursive `sumTo(n - 1, acc + n)` still overflows at a depth of ten million, even with `-Xss64m`, as the lesson's `TailCall` example shows.
- (e) ✅ That is the condition the JVM Specification defines for `StackOverflowError`.[^jvms-2-5-2]

```yaml
type: multi
answer: [a, b, e]
scoring: partial
points: 2
level: middle
bloom: understand
difficulty: 2
themes: [call-stack, recursion]
```

</details>

## `explain-overload-resolution` How does the compiler choose an overload?

An interviewer asks: "A class has several overloads of one method. How does the compiler decide which one a call uses, and how is that different from overriding?" Answer as you would in the interview, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** The choice is made at compile time from the number and the compile-time types of the arguments. The compiler searches in three phases. Phase 1 allows only identity and widening conversions, no boxing and no varargs. If nothing applies, phase 2 also allows boxing and unboxing. Only then does phase 3 allow varargs. Among the methods found in a phase, it picks the most specific one, whose parameter types are subtypes of the others'; if there is none, the call is ambiguous and does not compile. The chosen descriptor is stored in the bytecode. Overriding is different: which class's implementation of that signature runs is decided at run time, from the object's class.[^jls-15-12-2][^jls-15-12-2-5][^jls-8-4-9]

Your answer covered:

- [i1] Decided at compile time from the arguments' compile-time types
- [i2] Phase 1: widening only, no boxing or varargs
- [i3] Phase 2 adds boxing and unboxing; phase 3 adds varargs
- [i4] The most specific method wins; no single most specific method means a compile-time ambiguity error
- [i5] Overriding is resolved at run time from the object's class

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: middle
bloom: understand
difficulty: 3
pool: interview
themes: [overloading]
```

</details>

## `blocked-ids` The block list that lets everyone through

A payment service keeps blocked customer ids in a `Set<Long>`:

<!-- snippet -->
```java
Set<Long> blockedIds = new HashSet<>(loadBlockedIds());   // contains 42L
int customerId = request.customerId();     // 42
if (blockedIds.contains(customerId)) {
    reject();
}
```

The code compiles without warnings, but customer 42 is never rejected. Why?

- (a) `customerId` is boxed to an `Integer`, and `Long.equals` returns `true` only for a `Long`, so the set never finds it
- (b) `contains` compares with `==`, and only boxed values from -128 to 127 are cached, so larger ids fail
- (c) `Set.contains` unboxes the argument and compares hash codes, which differ between `int` and `long`
- (d) The JIT optimizes the `if` away because the set is immutable

<details>
<summary>Answer</summary>

- (a) ✅ `contains` takes an `Object`, so the `int` is boxed to `Integer` (phase 2). `contains` uses `equals`, and `Long.equals` is `true` only if the argument is a `Long` with the same value.[^collection-contains][^long-equals][^jls-15-12-2] Passing `(long) customerId` boxes to `Long`, as the lesson's `ApiSurprises` example shows.
- (b) ❌ `contains` is specified with `Objects.equals`, not `==`.[^collection-contains]
- (c) ❌ `contains` takes an `Object`: nothing is unboxed, and the comparison is defined by `equals`.[^collection-contains]
- (d) ❌ The result follows from the boxing the compiler chose and from the `equals` contract, not from an optimization; on JDK 17 the same check returns `false` with `-Xint`, where nothing is compiled.[^jls-15-12-2][^java-xint]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 3
themes: [overloading, boxing, collections]
```

</details>

## `soe-trace` A StackOverflowError in the logs

After a release, a service's logs show `java.lang.StackOverflowError` for some requests. The stack trace has exactly 1024 frames (`at …` lines), all alternating between `Customer.toString` and `Order.toString` (with string concatenation helpers in between); no controller or framework frame appears. The JVM runs with default flags. What is the right reading and next step?

- (a) The two methods call each other in a cycle; the trace is cut at the default `MaxJavaStackTraceDepth` of 1024 frames, so the entry point is missing. Break the cycle in `toString`, and reproduce with `-XX:MaxJavaStackTraceDepth=0` if you need the entry point
- (b) The requests need a deeper stack than 1 MB; raise `-Xss` to 64 MB in production so the recursion can finish
- (c) Catch `StackOverflowError` in the controller and return the response without the description, because the JVM recovers fully after the error
- (d) The JIT stopped inlining `toString` after 1024 nested calls; raise `-XX:MaxInlineLevel` so the calls are inlined instead of using the stack

<details>
<summary>Answer</summary>

- (a) ✅ HotSpot keeps at most `MaxJavaStackTraceDepth` frames per exception, 1024 by default, and they are the top of the stack, so only the repeating part shows.[^max-trace-depth][^throwable-trace] Two `toString` methods that print each other recurse without end, which the lesson's `Cycle` example reproduces.
- (b) ❌ A reference cycle recurses forever: in the `Cycle` example even a full trace of about 5,000 frames is only where the stack ran out. A larger stack only moves the limit and raises the stack of the service's other threads too.[^java-xss]
- (c) ❌ `StackOverflowError` is a `VirtualMachineError`, and it can interrupt a method halfway through changing state; JEP 270 protects only annotated critical sections in privileged JDK code.[^vme][^jep270]
- (d) ❌ `MaxInlineLevel` limits how many nested calls C2 inlines into one compiled method (15 by default); it does not create stack space for an endless cycle.[^c2-inline]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 3
pool: interview
themes: [recursion, call-stack]
```

</details>

## `deep-tree` A legitimately deep tree

A service on JDK 21 with 400 platform threads imports category trees from partners. Some trees are legitimately 200,000 levels deep, and the recursive traversal throws `StackOverflowError` on them. Which change removes the dependency on the thread's stack size without changing the stack size of the other 399 threads?

- (a) Rewrite the traversal as a loop with an explicit `ArrayDeque` of pending nodes
- (b) Start the JVM with `-Xss256m`
- (c) Run each traversal in a virtual thread, whose stack lives in the heap and has no depth limit
- (d) Catch `StackOverflowError` and retry the traversal once, after the JIT has compiled the method

<details>
<summary>Answer</summary>

- (a) ✅ The pending nodes are kept in an object on the heap instead of in frames, so the depth is limited by heap memory, not by the thread stack; the lesson's `Iterative` example walks a million nested nodes this way.[^jvms-2-5-3]
- (b) ❌ `-Xss` sets the thread stack size for the JVM's threads, not for one thread, so all 400 threads get the larger stack.[^java-xss]
- (c) ❌ Virtual thread stacks are in the heap, but they grow only up to the configured platform thread stack size, and on G1 a stack reaching half a region can already throw `StackOverflowError`.[^jep444]
- (d) ❌ A retry may reach a somewhat different depth (the lesson's `Depth` runs differ between runs), but the limit stays, and continuing after the error is unsafe.[^jep270]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: evaluate
difficulty: 3
themes: [recursion, call-stack]
```

</details>

## `new-overload` A new overload in a shared library

A shared audit library has `public static String record(Object event)`. Version 2 adds `public static String record(String event)` and keeps the old method. A billing service that calls `Audit.record("payment accepted")` is **not** recompiled; the operations team only replaces the library JAR with version 2 and restarts the service. Which method does the call use?

- (a) `record(Object)`, until the billing service is recompiled against version 2; after that, `record(String)`
- (b) `record(String)` immediately, because the JVM picks the most specific overload when it links the call
- (c) Neither: the call fails with `NoSuchMethodError`, because the class changed
- (d) It depends on the run-time class of the argument, checked on every call

<details>
<summary>Answer</summary>

- (a) ✅ The signature of each call was determined when the caller was compiled, and no overload resolution happens at run time, so existing binaries keep calling `record(Object)`; recompiling the caller selects the more specific `record(String)`.[^jls-13-4-23] The lesson's `Audit` example shows exactly this on JDK 17.
- (b) ❌ Newly added methods are not used by existing binaries, even if they are applicable and more specific.[^jls-13-4-23]
- (c) ❌ `record(Object)` still exists, and adding overloads does not break compatibility with pre-existing binaries.[^jls-13-4-23]
- (d) ❌ Overloads are chosen at compile time from compile-time types; only overriding uses the run-time class.[^jls-8-4-9]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 3
pool: interview
themes: [overloading, binary-compatibility]
```

</details>

## `huge-mapper` An endpoint that never warms up

One endpoint of a service stays slow however long the service runs; all others are fast after warm-up. The endpoint calls a generated mapping method of about 12,000 bytes of bytecode. With `-XX:+PrintCompilation` (default flags otherwise), the method never appears in the output, while its callers do. What is the most likely cause?

- (a) With the default `-XX:+DontCompileHugeMethods`, HotSpot does not compile methods larger than 8000 bytes of bytecode, so the method stays in the interpreter
- (b) The code cache is full, so the JIT compilers have stopped compiling new methods
- (c) The method is larger than `MaxInlineSize` (35 bytes), and methods that cannot be inlined are never compiled
- (d) Generated code is always run with `-Xint`, which disables compilation for that class

<details>
<summary>Answer</summary>

- (a) ✅ `DontCompileHugeMethods` is on by default, `HugeMethodLimit` is 8000, and `can_be_compiled` returns `false` for larger methods.[^huge-method] The lesson's 9002-byte example never appeared in `-XX:+PrintCompilation` until `-XX:-DontCompileHugeMethods` was given. The fix is to split the method (or change the generator).
- (b) ❌ When the code cache fills up, HotSpot prints a warning that it is full and the compiler has been disabled, and compilation stops for all new methods; here the callers are still being compiled.[^code-cache-full]
- (c) ❌ `MaxInlineSize` limits which callees are inlined into a caller; a method that is too large to inline is still compiled on its own.[^java-jit-inline][^c2-inline]
- (d) ❌ `-Xint` is a JVM-wide option that disables compilation of all bytecode, not a per-class mode.[^java-xint]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 4
themes: [jit, inlining]
```

</details>

## `merge-helpers` Merging small methods for speed

In a code review for a hot payment-scoring path, a colleague proposes to merge twenty small private helper methods (each 10 to 30 bytes of bytecode) into one method of about 900 bytes, "to avoid the call overhead". The service runs on HotSpot JDK 17 with default flags. What does HotSpot's behaviour say about the proposal?

- (a) The helpers are small enough to be inlined into their compiled callers, so their calls usually disappear anyway; the merged 900-byte method is above `FreqInlineSize` (325 bytes on x64), so C2 will not inline it into its own callers
- (b) Every call creates a frame even in compiled code, so merging removes twenty frames per request and is clearly faster
- (c) C2 inlines only one level of nested calls, so the helpers must be merged by hand to be optimized
- (d) Methods larger than 325 bytes are never JIT-compiled, so the merged method would run in the interpreter

<details>
<summary>Answer</summary>

- (a) ✅ Inlining is on by default; C2 inlines callees up to `MaxInlineSize` (35 bytes) and frequently called ones up to `FreqInlineSize` (325 on JDK 17 for x64), and rejects larger hot callees as "hot method too big".[^java-jit-inline][^c2-inline]
- (b) ❌ Small callees are candidates for inlining into the compiled caller, which removes the call; the lesson's `-XX:+PrintInlining` output shows a 10-byte method reported as `inline (hot)`.[^java-jit-inline]
- (c) ❌ `MaxInlineLevel` is 15 nested calls by default; `MaxRecursiveInlineLevel`, which is 1, applies only to recursive calls.[^c2-inline]
- (d) ❌ `FreqInlineSize` limits inlining, not compilation. Only methods above `HugeMethodLimit`, 8000 bytes, are not compiled by default.[^huge-method]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: evaluate
difficulty: 4
themes: [inlining, jit]
```

</details>

[^jls-4-3-1]: [Java Language Specification, Java SE 17, §4.3.1 Objects](https://docs.oracle.com/javase/specs/jls/se17/html/jls-4.html#jls-4.3.1)
[^jls-4-3-1-state]: [Java Language Specification, Java SE 17, §4.3.1 Objects (two variables referring to the same object)](https://docs.oracle.com/javase/specs/jls/se17/html/jls-4.html#jls-4.3.1-300)
[^jls-5-3]: [Java Language Specification, Java SE 17, §5.3 Invocation Contexts](https://docs.oracle.com/javase/specs/jls/se17/html/jls-5.html#jls-5.3)
[^jls-8-4-1]: [Java Language Specification, Java SE 17, §8.4.1 Formal Parameters](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4.1)
[^jls-8-4-2]: [Java Language Specification, Java SE 17, §8.4.2 Method Signature](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4.2)
[^jls-8-4-3-2]: [Java Language Specification, Java SE 17, §8.4.3.2 static Methods](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4.3.2)
[^jls-8-4-9]: [Java Language Specification, Java SE 17, §8.4.9 Overloading](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4.9)
[^jls-13-4-23]: [Java Language Specification, Java SE 17, §13.4.23 Method and Constructor Overloading](https://docs.oracle.com/javase/specs/jls/se17/html/jls-13.html#jls-13.4.23)
[^jls-15-12-2]: [Java Language Specification, Java SE 17, §15.12.2 Compile-Time Step 2: Determine Method Signature](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.12.2)
[^jls-15-12-2-5]: [Java Language Specification, Java SE 17, §15.12.2.5 Choosing the Most Specific Method](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.12.2.5)
[^jls-15-12-4-2]: [Java Language Specification, Java SE 17, §15.12.4.2 Evaluate Arguments](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.12.4.2)
[^jls-15-14-2]: [Java Language Specification, Java SE 17, §15.14.2 Postfix Increment Operator ++](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.14.2)
[^jvms-2-5-2]: [JVM Specification, Java SE 17, §2.5.2 Java Virtual Machine Stacks](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.5.2)
[^jvms-2-5-3]: [JVM Specification, Java SE 17, §2.5.3 Heap](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.5.3)
[^jvms-2-6]: [JVM Specification, Java SE 17, §2.6 Frames](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.6)
[^jvms-2-6-1]: [JVM Specification, Java SE 17, §2.6.1 Local Variables](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.6.1)
[^tut-args]: [The Java Tutorials: Passing Information to a Method or a Constructor](https://docs.oracle.com/javase/tutorial/java/javaOO/arguments.html)
[^tut-methods]: [The Java Tutorials: Defining Methods (Overloading Methods)](https://docs.oracle.com/javase/tutorial/java/javaOO/methods.html)
[^javap]: [JDK 17 Tool Specifications: javap (`-c`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/javap.html)
[^java-xss]: [JDK 17 Tool Specifications: java, Extra Options (`-Xss`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#extra-options-for-java)
[^java-xint]: [JDK 17 Tool Specifications: java, Extra Options (`-Xint`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#extra-options-for-java)
[^java-jit-inline]: [JDK 17 Tool Specifications: java, Advanced JIT Compiler Options (`MaxInlineSize`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-jit-compiler-options-for-java)
[^vme]: [VirtualMachineError (Java SE 17 API)](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/VirtualMachineError.html)
[^throwable-trace]: [Throwable (Java SE 17 API): `getStackTrace()`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Throwable.html#getStackTrace())
[^list-remove]: [List (Java SE 17 API): `remove(int)` and `remove(Object)`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/List.html#remove(int))
[^collection-contains]: [Collection (Java SE 17 API): `contains(Object)`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Collection.html#contains(java.lang.Object))
[^long-equals]: [Long (Java SE 17 API): `equals(Object)`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Long.html#equals(java.lang.Object))
[^jep270]: [JEP 270: Reserved Stack Areas for Critical Sections (JDK 9)](https://openjdk.org/jeps/270)
[^jep444]: [JEP 444: Virtual Threads (JDK 21), Memory use and interaction with garbage collection](https://openjdk.org/jeps/444)
[^huge-method]: [OpenJDK jdk17u, `compiler_globals.hpp` (`DontCompileHugeMethods`, `HugeMethodLimit`) and `compilationPolicy.cpp` (`CompilationPolicy::can_be_compiled`)](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/compiler/compiler_globals.hpp)
[^max-trace-depth]: [OpenJDK jdk17u, `globals.hpp`: `MaxJavaStackTraceDepth`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/globals.hpp)
[^c2-inline]: [OpenJDK jdk17u, `c2_globals.hpp` (`MaxInlineLevel`, `MaxRecursiveInlineLevel`), `c2_globals_x86.hpp` (`FreqInlineSize`) and `bytecodeInfo.cpp` (`InlineTree::should_inline`)](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/opto/bytecodeInfo.cpp)
[^code-cache-full]: [OpenJDK jdk17u, `codeCache.cpp`: `CodeCache::report_codemem_full`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/code/codeCache.cpp)
