---
topic: java.core-apis.exceptions
lang: en
schema: 1
verification:
  status: verified
  checked_at: 2026-10-29
  checked_by: [verify-content]
---

# Questions: Exceptions and error handling

> Answer each question before you open **Answer**. The questions go from junior to senior level, like the lesson.

## `which-are-checked` Which exceptions are checked?

Which of these exception classes are **checked**, so that a method that can throw them must catch them or declare them in its `throws` clause? Select all that apply.

- (a) `java.io.IOException`
- (b) `java.lang.NumberFormatException`
- (c) `java.net.ConnectException`
- (d) `java.lang.OutOfMemoryError`
- (e) `java.lang.Exception`

<details>
<summary>Answer</summary>

- (a) ✅ `IOException` extends `Exception` and not `RuntimeException`, so it is checked.[^jls-11-1-1][^exception-api]
- (b) ❌ `NumberFormatException` extends `IllegalArgumentException`, a `RuntimeException`, so it is unchecked.[^nfe-api][^jls-11-1-1]
- (c) ✅ `ConnectException` is an `IOException` (through `SocketException`), and subclasses of checked classes that are not `RuntimeException`s are checked too.[^connectexception][^jls-11-1-1]
- (d) ❌ `OutOfMemoryError` is an `Error`; errors are unchecked.[^oome-api][^jls-11-1-1]
- (e) ✅ The checked exception classes are `Throwable` and all its subclasses other than `RuntimeException`, `Error` and their subclasses; `Exception` itself is checked.[^jls-11-1-1]

```yaml
type: multi
answer: [a, c, e]
scoring: partial
points: 2
level: junior
bloom: understand
difficulty: 2
themes: [checked-exceptions]
```

</details>

## `finally-order` What does this print?

```java
public class Main {
    static int parse(String s) {
        try {
            System.out.println("try " + s);
            return Integer.parseInt(s);
        } catch (NumberFormatException e) {
            System.out.println("catch");
            return -1;
        } finally {
            System.out.println("finally");
        }
    }

    public static void main(String[] args) {
        System.out.println(parse("7"));
        System.out.println(parse("x"));
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
try 7
finally
7
try x
catch
finally
-1
```

The `finally` block runs when the `try` block exits, also when it exits with `return`: before control goes back to the caller, the `finally` clauses of the enclosing `try` statements run.[^tut-finally][^jls-14-17] So `finally` is printed before `main` prints the returned value. For `"x"`, `Integer.parseInt` throws `NumberFormatException`,[^integer-parseint] the `catch` block prints and returns `-1`, and `finally` runs before that value reaches the caller.[^jls-14-20-2]

```yaml
type: output
answer: |
  try 7
  finally
  7
  try x
  catch
  finally
  -1
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [exception-handling]
```

</details>

## `unreported-exception` Why does this not compile?

<!-- snippet -->
```java
class InsufficientFundsException extends Exception {
    InsufficientFundsException(String message) { super(message); }
}

class Account {
    long balanceCents;

    void withdraw(long amountCents) {
        if (amountCents > balanceCents) {
            throw new InsufficientFundsException("balance too low");
        }
        balanceCents -= amountCents;
    }
}
```

javac reports `unreported exception InsufficientFundsException; must be caught or declared to be thrown`. Which change fixes the error and still lets callers of `withdraw` see the failure?

- (a) Replace `throw` with `throws`: `throws new InsufficientFundsException("balance too low");`
- (b) Add `throws InsufficientFundsException` to the declaration of `withdraw`.
- (c) Wrap the `throw` statement in `try { ... } catch (InsufficientFundsException e) { }`.
- (d) Add `throws InsufficientFundsException` to the constructor of `InsufficientFundsException`.

<details>
<summary>Answer</summary>

- (a) ❌ `throws` is not a statement; it belongs in a method or constructor declaration, and `throw` is the statement that throws an object.[^jls-14-18][^jls-8-4-6]
- (b) ✅ `InsufficientFundsException` extends `Exception`, so it is checked, and a method whose body can throw it must declare it in its `throws` clause (or catch it).[^jls-11-1-1][^jls-11-2-3] Callers must then handle or declare it in turn.
- (c) ❌ It compiles, but the exception is caught right where it is thrown and ignored, so the caller never learns that the withdrawal failed, and the balance is reduced anyway.[^google-style]
- (d) ❌ The constructor does not throw anything; the compile error is about the method body that throws the exception.[^jls-11-2-3]

```yaml
type: single
answer: b
points: 1
level: junior
bloom: apply
difficulty: 1
themes: [checked-exceptions]
```

</details>

## `read-stack-trace` Where do you look first?

A batch import fails with this trace:

```text
Exception in thread "main" java.lang.NumberFormatException: For input string: "15.00"
	at java.base/java.lang.NumberFormatException.forInputString(NumberFormatException.java:67)
	at java.base/java.lang.Integer.parseInt(Integer.java:668)
	at java.base/java.lang.Integer.parseInt(Integer.java:786)
	at Import.parseCents(Import.java:3)
	at Import.importLine(Import.java:8)
	at Import.main(Import.java:13)
```

Which location do you open first to fix the bug?

- (a) `NumberFormatException.java:67`, because it is the first frame and the exception was created there.
- (b) `Import.java:3`, the topmost frame of the application's own code, where it called `Integer.parseInt`.
- (c) `Import.java:13`, because the last line of a stack trace shows where the exception was thrown.
- (d) `Integer.java:786`, because the bug is in the JDK method that rejected the input.

<details>
<summary>Answer</summary>

- (a) ❌ The top frames are inside the JDK (`java.base/` is the module name); the JDK code that builds the exception is not what needs fixing.[^stacktraceelement-tostring]
- (b) ✅ Frames are listed from the top of the stack, the last method invoked, down to the first.[^throwable-getstacktrace] The first frame of your own code is where your code passed `"15.00"` to `Integer.parseInt`, which throws `NumberFormatException` for a string that is not a parsable integer.[^integer-parseint] From there, the frames below show where the value came from.
- (c) ❌ The last frame is the bottom of the stack, the first method invoked (`main`), not the place where the exception was thrown.[^throwable-getstacktrace]
- (d) ❌ `Integer.parseInt` behaves as documented: `"15.00"` is not a parsable integer.[^integer-parseint]

```yaml
type: single
answer: b
points: 1
level: junior
bloom: apply
difficulty: 1
themes: [stack-traces]
```

</details>

## `twr-resource-type` What makes a class a resource?

You wrote this class and want to use it as `try (PaymentFileWriter w = new PaymentFileWriter()) { ... }`:

<!-- snippet -->
```java
class PaymentFileWriter {
    public void close() {
        System.out.println("closed");
    }
}
```

The try-with-resources statement does not compile. What is the smallest change that makes it compile and call `close()` at the end of the statement?

- (a) Declare `class PaymentFileWriter implements AutoCloseable`.
- (b) Declare `close()` as `public void close() throws Exception`, the signature try-with-resources looks for.
- (c) Declare the class `final`, so that the compiler knows which `close()` will run.
- (d) Rename `close()` to `dispose()`, the method name try-with-resources calls.

<details>
<summary>Answer</summary>

- (a) ✅ The type of a resource must be a subtype of `AutoCloseable`, and the statement then calls its `close()` automatically.[^jls-14-20-3][^tut-twr] `Closeable` would also work, because it extends `AutoCloseable`.[^tut-twr] Without it, javac 17 reports `incompatible types: try-with-resources not applicable to variable type`.
- (b) ❌ A method that merely has the right name and signature is not enough: the compiler checks the type, not the methods.[^jls-14-20-3] Declaring `throws Exception` would also force the caller to handle `Exception`.
- (c) ❌ `final` changes nothing about the rule: the class still does not implement `AutoCloseable`.[^jls-14-20-3]
- (d) ❌ The statement calls `close()`, the method of `AutoCloseable`.[^autocloseable]

```yaml
type: single
answer: a
points: 1
level: junior
bloom: apply
difficulty: 1
themes: [try-with-resources]
```

</details>

## `explain-checked-unchecked` Checked and unchecked exceptions

An interviewer asks: "What is the difference between checked and unchecked exceptions? When does the compiler care, and how do you close a file safely?" Answer as you would in the interview.

<details>
<summary>Answer</summary>

**Model answer:** All exceptions are `Throwable`s. `RuntimeException`, `Error` and their subclasses are unchecked; all other exception classes, such as `IOException` and `Exception` itself, are checked.[^jls-11-1-1] For a checked exception the compiler requires that a method or constructor that can throw it either catches it or declares it in its `throws` clause; unchecked exceptions need neither.[^jls-11-2-3][^jls-8-4-6] The JLS gives the reason: declaring run-time exceptions would not significantly help establish correctness, and errors can occur almost anywhere and are hard or impossible to recover from.[^jls-11-2] The Java Tutorials' guideline is to make an exception checked if the caller can reasonably be expected to recover from it, and unchecked otherwise.[^tut-controversy] A file, or any other `AutoCloseable`, is closed safely with try-with-resources, which closes it at the end of the statement even if the block throws.[^tut-twr]

- [i1] Unchecked: `RuntimeException`, `Error` and their subclasses; checked: all other exception classes
- [i2] The compiler requires checked exceptions to be caught or declared with `throws`
- [i3] An example of each, such as `IOException` (checked) and `NullPointerException` or `IllegalArgumentException` (unchecked)
- [i4] The guideline: checked when the caller can recover, unchecked for programming errors
- [i5] try-with-resources closes an `AutoCloseable` resource even when the block throws

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: junior
bloom: understand
pool: interview
themes: [checked-exceptions, try-with-resources]
```

</details>

## `suppressed-output` Two resources fail to close

```java
public class Main {
    static class Res implements AutoCloseable {
        private final String name;
        Res(String name) { this.name = name; System.out.println("open " + name); }
        public void close() {
            System.out.println("close " + name);
            throw new IllegalStateException(name);
        }
    }

    public static void main(String[] args) {
        try (Res a = new Res("a"); Res b = new Res("b")) {
            throw new RuntimeException("body");
        } catch (RuntimeException e) {
            System.out.println(e.getMessage() + " " + e.getSuppressed().length);
        }
    }
}
```

What does this print?

<details>
<summary>Answer</summary>

**Answer:**

```text
open a
open b
close b
close a
body 2
```

Resources are initialized from left to right and closed in the reverse order; an exception from one `close` does not stop the others from being closed.[^jls-14-20-3] The `catch` clause runs only after both resources have been closed.[^jls-14-20-3-2] The exception from the `try` block is the one that propagates, and the two `close` exceptions are added to it as suppressed exceptions, so `getSuppressed()` returns two of them.[^tut-twr][^throwable-addsuppressed] The `catch (RuntimeException e)` would also match an `IllegalStateException`, but the exception that reaches it is the body's.

```yaml
type: output
answer: |
  open a
  open b
  close b
  close a
  body 2
points: 2
level: middle
bloom: apply
difficulty: 3
themes: [try-with-resources]
```

</details>

## `return-in-finally` The settlement that never fails

<!-- snippet -->
```java
static String settle(String batchId) {
    try {
        ledger.write(batchId);          // throws IllegalStateException("ledger down")
        return "SETTLED";
    } finally {
        metrics.increment("settle");
        return "SETTLED";
    }
}
```

`ledger.write` throws `IllegalStateException("ledger down")`, and `metrics.increment` completes normally. What does the caller of `settle` observe?

- (a) The `IllegalStateException`, because an exception always wins over a `return`.
- (b) The `IllegalStateException`, with the `return` of the `finally` block added to it as suppressed.
- (c) The return value `"SETTLED"`; the exception is discarded and the caller never sees it.
- (d) A compile error, because a `finally` block may not contain a `return` statement.

<details>
<summary>Answer</summary>

- (a) ❌ When the `finally` block completes abruptly, here with `return`, the `try` statement completes abruptly for that reason, and the exception thrown in the `try` block is discarded.[^jls-14-20-2]
- (b) ❌ Suppression is something try-with-resources (or explicit `addSuppressed` calls) does; a plain `finally` does not attach anything, and a `return` is not an exception.[^throwable-addsuppressed][^jls-14-20-2]
- (c) ✅ The JLS says the throw of the exception "is discarded and forgotten" when the `finally` block completes abruptly for another reason; the method returns normally to the caller with `"SETTLED"`, and the caller never sees the exception.[^jls-14-20-2][^jls-14-17] javac compiles this without a warning unless `-Xlint:finally` is enabled.
- (d) ❌ It compiles; `return` in `finally` is legal, which is what makes this mistake possible.[^jls-14-17]

```yaml
type: single
answer: c
points: 2
level: middle
bloom: analyze
difficulty: 2
themes: [exception-handling]
```

</details>

## `catch-clauses-compile` Which try statements compile?

`parse(String)` is declared `static int parse(String s)` without a `throws` clause and calls `Integer.parseInt`. `read()` is declared `static String read() throws IOException`. Which of these compile? Select all that apply.

- (a) `try { read(); } catch (IOException e) { } catch (FileNotFoundException e) { }`
- (b) `try { parse("1"); } catch (IOException e) { }`
- (c) `try { parse("1"); } catch (Exception e) { }`
- (d) `try { read(); } catch (FileNotFoundException e) { } catch (IOException e) { }`
- (e) `try { parse("1"); } catch (NumberFormatException | IllegalArgumentException e) { }`

<details>
<summary>Answer</summary>

- (a) ❌ `FileNotFoundException` is a subclass of `IOException`, and a `catch` clause that a preceding clause already covers is a compile-time error: `exception FileNotFoundException has already been caught`.[^jls-11-2-3]
- (b) ❌ `IOException` is checked and the `try` block cannot throw it: `exception IOException is never thrown in body of corresponding try statement`.[^jls-11-2-3]
- (c) ✅ The rule about checked exceptions that the `try` block cannot throw does not apply to `Exception` and its superclasses, so `catch (Exception e)` compiles around any code.[^jls-11-2-3]
- (d) ✅ The more specific class comes first, so each clause can catch something the earlier ones do not.[^jls-11-2-3]
- (e) ❌ `NumberFormatException` is a subclass of `IllegalArgumentException`, and the alternatives of a multi-catch must not be subtypes of each other.[^jls-14-20][^nfe-api]

```yaml
type: multi
answer: [c, d]
scoring: partial
points: 3
level: middle
bloom: analyze
difficulty: 3
themes: [exception-handling, checked-exceptions]
```

</details>

## `precise-rethrow` What must transfer declare?

<!-- snippet -->
```java
static void debit(String account, long cents)
        throws InsufficientFundsException, AccountFrozenException { /* ... */ }

static void transfer(String account, long cents) /* throws ??? */ {
    try {
        debit(account, cents);
    } catch (Exception e) {
        rollback();          // throws nothing
        throw e;
    }
}
```

Both exceptions extend `Exception` directly. What is the narrowest `throws` clause that lets `transfer` compile on Java 17?

- (a) `throws Exception`, because the type of `e` is `Exception`.
- (b) `throws InsufficientFundsException, AccountFrozenException`
- (c) No `throws` clause, because the exception was already caught.
- (d) `throws RuntimeException`, because a rethrown exception becomes unchecked.

<details>
<summary>Answer</summary>

- (a) ❌ It compiles, but it is not the narrowest. Since Java SE 7 the compiler analyses rethrown exceptions more precisely.[^java7-rethrow]
- (b) ✅ `e` is effectively final, so `throw e` can throw only the checked exceptions that the `try` block can throw and the clause can catch: the two declared by `debit`.[^jls-11-2-2] If `e` were assigned in the `catch` block, the analysis would no longer apply and `throws Exception` would be required.[^java7-rethrow]
- (c) ❌ `throw e` throws again; the checked exceptions it can throw must be declared.[^jls-11-2-3]
- (d) ❌ Rethrowing does not change the class of an exception; checked exceptions stay checked.[^jls-11-1-1][^jls-11-2-2]

```yaml
type: single
answer: b
points: 2
level: middle
bloom: apply
difficulty: 3
themes: [checked-exceptions]
```

</details>

## `wrap-at-boundary` Translating exceptions between layers

An interviewer asks: "Your repository throws `SQLException`. Should the service let it propagate to its callers? If not, what do you do instead, and what must you not lose?" Answer as you would in the interview.

<details>
<summary>Answer</summary>

**Model answer:** Usually not. The `Throwable` documentation calls it bad design to let a lower layer's throwable propagate outward: it is unrelated to the upper layer's abstraction and, if checked, ties the upper layer's API to its implementation.[^throwable] The service catches the `SQLException` and throws its own exception, for example `PaymentStoreException`, with the original as its cause: `throw new PaymentStoreException("cannot store payment " + id, e)`.[^throwable][^tut-chained] The cause keeps the original message and frames; the stack trace prints it under `Caused by:`, and `... n more` marks the frames it shares with the enclosing exception.[^throwable-printstacktrace] Wrapping without the cause loses the original failure. The new exception class follows the constructor convention, including constructors that take a cause.[^throwable]

- [i1] The lower layer's exception should not leak through the upper layer's API
- [i2] Catch it and throw an exception of the upper layer's abstraction
- [i3] Pass the original as the cause, so it appears under `Caused by:` in the trace
- [i4] Without the cause, the original message and stack frames are lost
- [i5] Custom exception classes provide constructors that take a cause

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: middle
bloom: understand
pool: interview
themes: [exception-chaining]
```

</details>

## `timeout-retry` The acquirer timed out

Your service calls the acquirer to authorize a card payment. The HTTP client throws `java.net.SocketTimeoutException: Read timed out` after the request was sent. The customer is waiting. What should the service do?

- (a) Retry the same authorization immediately, a few times, because a timeout means the acquirer never processed the request.
- (b) Report the payment as declined to the customer, because the acquirer did not approve it in time.
- (c) Treat the outcome as unknown: retry only with the same idempotency key, or query the status.
- (d) Throw `IllegalArgumentException`, because the request must have been invalid if the acquirer did not answer.

<details>
<summary>Answer</summary>

- (a) ❌ A `SocketTimeoutException` signals a timeout on a socket read,[^sockettimeoutexception] which says nothing about whether the acquirer processed the request. The Amazon Builders' Library considers APIs with side effects unsafe to retry unless they provide idempotency.[^aws-retries]
- (b) ❌ A decline is an answer from the acquirer; a timeout is the absence of one. Telling the customer "declined" while the card may have been charged is wrong both ways.[^stripe-errors]
- (c) ✅ With an idempotency key, a request can be repeated after a connection error without performing the operation twice;[^stripe-idempotency] without one, the service must find out what happened before charging again.[^aws-retries]
- (d) ❌ `IllegalArgumentException` means a method was passed an illegal argument;[^iae-api] nothing indicates that the request was invalid, and client errors are exactly the ones that should not be retried.[^aws-retries]

```yaml
type: single
answer: c
points: 3
level: senior
bloom: evaluate
difficulty: 3
themes: [retries-and-idempotency, error-handling-design]
```

</details>

## `npe-without-trace` NullPointerExceptions with nothing in them

A service has run for two days. Its error log now contains thousands of lines like this, with no message and no `at` lines:

```text
java.lang.NullPointerException
```

The logging code calls `log.error("payment failed", e)`, which prints full stack traces for other exceptions. What is the most likely explanation, and what helps?

- (a) The NPEs are created with `new NullPointerException()`, which has no message; search the code for it.
- (b) The JIT now throws a preallocated NPE without message or trace; find the earliest occurrences, or run with `-XX:-OmitStackTraceInFastThrow`.
- (c) Helpful NullPointerException messages were disabled by the JDK upgrade; add `-XX:+ShowCodeDetailsInExceptionMessages` to get the stack traces back.
- (d) The NPEs are thrown in worker threads, and the JVM records stack traces only for exceptions thrown in the main thread.

<details>
<summary>Answer</summary>

- (a) ❌ `new NullPointerException()` has no message, but the `Throwable()` constructor calls `fillInStackTrace()`, so the exception records the stack and the log would show `at` lines.[^throwable-ctor]
- (b) ✅ For implicit exceptions thrown often in compiled code, HotSpot's C2 compiler can use a preallocated instance with its message cleared and no stack trace, controlled by `OmitStackTraceInFastThrow`, which is on by default.[^jdk17u-graphkit][^jdk17u-globals] The NPE API allows such objects.[^npe-api] The occurrences from before the method was compiled still have full traces.
- (c) ❌ That option controls only the null-detail message, and it is enabled by default in JDK 17; it does not create stack frames.[^java17-npe]
- (d) ❌ A throwable contains a snapshot of the execution stack of its own thread, whichever thread that is.[^throwable] Worker threads get stack traces like any other thread.

```yaml
type: single
answer: b
points: 3
level: senior
bloom: analyze
difficulty: 4
themes: [stack-traces, jit]
```

</details>

## `light-exception` Exceptions without stack traces for declines

Declines are frequent, and a team proposes that `PaymentDeclinedException` call the protected constructor `super(message, null, false, false)` of `Exception`, that is, with suppression disabled and a stack trace that is not writable. Which statement about the effect is correct?

- (a) Creating the exception no longer fills in the stack trace, and `getStackTrace()` returns an empty array, so a logged decline shows no frames.
- (b) The exception becomes unchecked, because only exceptions with a stack trace are checked by the compiler.
- (c) The JVM creates the exception once and reuses the same instance for every `throw`, so its message is shared.
- (d) The message is discarded as well, because the detail message is stored in the stack trace.

<details>
<summary>Answer</summary>

- (a) ✅ With a non-writable stack trace, the constructor does not call `fillInStackTrace()`, and `getStackTrace()` returns a zero-length array.[^throwable-ctor4] The trade-off is diagnostic: such a decline cannot say where it was thrown. The documentation names repeatedly caught and rethrown exceptions, such as control flow between two sub-systems, as a case where such immutable throwables are appropriate.[^throwable-ctor4]
- (b) ❌ Whether an exception is checked depends only on its class hierarchy: it extends `Exception` and not `RuntimeException`, so it stays checked.[^jls-11-1-1]
- (c) ❌ The constructor only switches off stack trace and suppression; every `new` still creates a new object with its own message.[^throwable-ctor4]
- (d) ❌ The detail message is a separate part of a throwable, next to the stack snapshot, the suppressed exceptions and the cause; the constructor takes it as its first argument.[^throwable][^throwable-ctor4]

```yaml
type: single
answer: a
points: 2
level: senior
bloom: evaluate
difficulty: 3
themes: [stack-traces, error-handling-design]
```

</details>

## `swallowed-interrupt` The service that would not stop

A payment worker retries failed calls with this helper. During deployments, the old instance keeps retrying for minutes after `executor.shutdownNow()` was called, which typically interrupts the worker threads.[^executor-shutdownnow]

<!-- snippet -->
```java
static void backOff(long millis) {
    try {
        Thread.sleep(millis);
    } catch (InterruptedException e) {
        log.warn("sleep interrupted", e);
    }
}
```

What is the best fix?

- (a) Catch `Exception` instead of `InterruptedException`, so that every failure of `sleep` is logged.
- (b) Call `Thread.currentThread().interrupt()` in the `catch` block and let the retry loop stop when the thread is interrupted.
- (c) Call `Thread.interrupted()` in the `catch` block to make sure the interrupt is registered.
- (d) Remove the `try` statement and let `InterruptedException` propagate as an unchecked exception.

<details>
<summary>Answer</summary>

- (a) ❌ The interrupt would still be lost: catching more exceptions changes nothing about the cleared status.[^thread-sleep]
- (b) ✅ `Thread.sleep` clears the interrupted status when it throws `InterruptedException`,[^thread-sleep] so the loop above can never see the request to stop. A method that cannot rethrow it should reinterrupt itself with `Thread.currentThread().interrupt()`.[^thread-primitive-deprecation]
- (c) ❌ `Thread.interrupted()` tests and clears the interrupted status; it does not set it.[^thread-interrupted]
- (d) ❌ `InterruptedException` is a checked exception (it extends `Exception`), so `backOff` would then have to declare it; it does not become unchecked.[^interruptedexception-api][^jls-11-2-3]

```yaml
type: single
answer: b
points: 2
level: senior
bloom: apply
difficulty: 3
themes: [thread-interruption]
```

</details>

## `checked-rollback` A decline that commits

In a Spring service with default settings, a `@Transactional` method first writes a ledger entry that reserves funds and then calls the acquirer. On a decline it throws `PaymentDeclinedException`, which extends `Exception`. After a decline, the reservation is still in the database. Why?

- (a) Spring never rolls back a transaction when the method throws an exception that it declares in its `throws` clause.
- (b) In its default configuration Spring rolls back only for `RuntimeException` and `Error`; a checked exception commits unless a rollback rule such as `rollbackFor` says otherwise.
- (c) `@Transactional` has no effect on methods that declare checked exceptions, so the method ran without a transaction.
- (d) Exceptions thrown after the first database write cannot affect the transaction, because the write has already been committed.

<details>
<summary>Answer</summary>

- (a) ❌ Being declared is not the criterion; the exception's class is, and rollback rules can be configured for checked exceptions too.[^spring-rollback]
- (b) ✅ Spring's documentation: by default it marks a transaction for rollback only for unchecked exceptions (and `Error`s), and checked exceptions thrown from a transactional method do not result in a rollback unless rollback rules say so.[^spring-rollback] Rollback rules are covered in [Spring transactions](../../07-spring/spring-transactions/).
- (c) ❌ The documentation speaks of checked exceptions "thrown from a transactional method" and of rollback rules for them, so such methods do run in a transaction.[^spring-rollback]
- (d) ❌ In a transaction the write is not committed until the transaction commits; here it commits because of the default rule.[^spring-rollback]

```yaml
type: single
answer: b
points: 2
level: senior
bloom: analyze
difficulty: 3
themes: [checked-exceptions, error-handling-design]
```

</details>

## `log-and-rethrow-review` One failure, three alerts

A code review finds this pattern in the gateway, the service and the controller of a payment API: each catches `RuntimeException`, calls `log.error(...)` with it and rethrows it (the controller turns it into an HTTP 503 instead). On-call engineers complain that one acquirer outage produces three error entries per request. Which changes address the problem without losing information? Select all that apply.

- (a) Remove the log-and-rethrow blocks from the gateway and the service, and log the exception once, with its cause chain, at the controller where it is handled.
- (b) In the gateway, replace `log.error(...); throw e;` with `throw new AcquirerUnavailableException("acquirer down", e);`, remove the log-and-rethrow block from the service, and keep the controller's single log call.
- (c) Replace the rethrows with `catch (RuntimeException e) { }` in the gateway and the service, so that only the controller logs.
- (d) Keep the three log calls but log only `e.getMessage()` instead of the whole exception, to make the entries shorter.

<details>
<summary>Answer</summary>

- (a) ✅ The exception's stack trace already contains every method it passed through,[^throwable-getstacktrace] so the intermediate entries add nothing; logging where it is handled gives one entry per failure.
- (b) ✅ Translating at a layer boundary with the original as the cause keeps the low-level details in the chain and gives callers an exception of the gateway's abstraction;[^throwable] with the service's block gone, only the controller logs.
- (c) ❌ An empty `catch` block swallows the failure: the controller would never see it and the request would look successful. The Google Java Style Guide says it is very rarely correct to do nothing in response to a caught exception.[^google-style]
- (d) ❌ There would still be three entries per failure, and dropping the exception loses its class, cause and stack trace.[^throwable-printstacktrace]

```yaml
type: multi
answer: [a, b]
scoring: partial
points: 2
level: senior
bloom: evaluate
difficulty: 3
themes: [error-handling-design, exception-chaining]
```

</details>

## `design-payment-errors` Design the error model of a payment endpoint

An interviewer asks: "Design the error handling of a `POST /payments` endpoint that authorizes a card through an external acquirer. Which kinds of failure exist, how is each represented in Java, which are retried, and what is logged and returned?" Answer as you would in the interview.

<details>
<summary>Answer</summary>

**Model answer:** Separate the failures by who can act on them. Domain outcomes such as a decline are answers the customer must see and that are not retried with the same request; they are a checked exception with data (payment id, reason) or a result value. Stripe, for example, reports card errors and invalid requests as 4xx errors and its own problems separately.[^stripe-errors][^aws-retries] Invalid requests are rejected with validation errors or `IllegalArgumentException`.[^iae-api] Technical failures are caught in the acquirer adapter and translated into an unchecked exception of the service's own type, with the original as the cause.[^throwable] Whether one may be retried depends on whether the request may have arrived: a refused connection sent nothing, a read timeout leaves the outcome unknown, and a request with side effects is safe to repeat only with an idempotency key; the Amazon Builders' Library also recommends backoff with jitter and retrying at a single layer.[^connectexception][^sockettimeoutexception][^aws-retries][^stripe-idempotency] Bugs and `Error`s are not retried.[^tut-controversy][^error-api] Each failure is logged once, with its cause chain, where it is handled; nothing is swallowed.[^google-style] The client gets a generic response without internals, and no message or log entry contains card data.[^owasp-error-handling][^owasp-logging][^cwe-209]

- [i1] Domain outcomes (declines) are separated from technical failures, bugs and JVM errors
- [i2] Low-level exceptions are translated at the adapter into the service's own exception, keeping the cause
- [i3] Retries only for failures that may succeed later, and only with idempotency for requests with side effects; a read timeout means an unknown outcome
- [i4] Log once where the exception is handled; never swallow it
- [i5] No card data or internal details in messages, logs or responses

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: senior
bloom: create
pool: interview
themes: [error-handling-design, retries-and-idempotency]
```

</details>

[^jls-11-1-1]: [Java Language Specification, Java SE 21, §11.1.1 The Kinds of Exceptions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.1.1)
[^jls-11-2]: [Java Language Specification, Java SE 21, §11.2 Compile-Time Checking of Exceptions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.2)
[^jls-11-2-2]: [Java Language Specification, Java SE 21, §11.2.2 Exception Analysis of Statements](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.2.2)
[^jls-11-2-3]: [Java Language Specification, Java SE 21, §11.2.3 Exception Checking](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.2.3)
[^jls-14-17]: [Java Language Specification, Java SE 21, §14.17 The `return` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.17)
[^jls-14-18]: [Java Language Specification, Java SE 21, §14.18 The `throw` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.18)
[^jls-14-20]: [Java Language Specification, Java SE 21, §14.20 The `try` statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20)
[^jls-14-20-2]: [Java Language Specification, Java SE 21, §14.20.2 Execution of `try`-`finally` and `try`-`catch`-`finally`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20.2)
[^jls-14-20-3]: [Java Language Specification, Java SE 21, §14.20.3 `try`-with-resources](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20.3)
[^jls-14-20-3-2]: [Java Language Specification, Java SE 21, §14.20.3.2 Extended `try`-with-resources](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20.3.2)
[^jls-8-4-6]: [Java Language Specification, Java SE 21, §8.4.6 Method Throws](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.6)
[^throwable]: [Throwable (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html)
[^throwable-ctor4]: [Throwable (Java SE 21 API): `Throwable(String, Throwable, boolean, boolean)`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#%3Cinit%3E(java.lang.String,java.lang.Throwable,boolean,boolean))
[^throwable-ctor]: [Throwable (Java SE 21 API): `Throwable()` and `fillInStackTrace()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#%3Cinit%3E())
[^throwable-addsuppressed]: [Throwable (Java SE 21 API): `addSuppressed(Throwable)` and `getSuppressed()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#addSuppressed(java.lang.Throwable))
[^throwable-printstacktrace]: [Throwable (Java SE 21 API): `printStackTrace()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#printStackTrace())
[^throwable-getstacktrace]: [Throwable (Java SE 21 API): `getStackTrace()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#getStackTrace())
[^exception-api]: [Exception (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Exception.html)
[^error-api]: [Error (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Error.html)
[^oome-api]: [OutOfMemoryError (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/OutOfMemoryError.html)
[^npe-api]: [NullPointerException (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/NullPointerException.html)
[^iae-api]: [IllegalArgumentException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/IllegalArgumentException.html)
[^nfe-api]: [NumberFormatException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/NumberFormatException.html)
[^integer-parseint]: [Integer.parseInt(String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#parseInt(java.lang.String))
[^autocloseable]: [AutoCloseable (Java SE 21 API): interface description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/AutoCloseable.html)
[^connectexception]: [ConnectException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/ConnectException.html)
[^sockettimeoutexception]: [SocketTimeoutException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/SocketTimeoutException.html)
[^interruptedexception-api]: [InterruptedException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/InterruptedException.html)
[^thread-sleep]: [Thread.sleep(long) (Java SE 21 API): Throws](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html#sleep(long))
[^executor-shutdownnow]: [ExecutorService.shutdownNow() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ExecutorService.html#shutdownNow())
[^thread-interrupted]: [Thread.interrupted() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html#interrupted())
[^stacktraceelement-tostring]: [StackTraceElement.toString() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StackTraceElement.html#toString())
[^thread-primitive-deprecation]: [Java SE 21: Java Thread Primitive Deprecation, "How do I stop a thread that waits for long periods"](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/doc-files/threadPrimitiveDeprecation.html)
[^java7-rethrow]: [Java SE 7 technotes: Catching Multiple Exception Types and Rethrowing Exceptions with Improved Type Checking](https://docs.oracle.com/javase/7/docs/technotes/guides/language/catch-multiple.html)
[^java17-npe]: [JDK 17 Tool Specifications: java, Advanced Runtime Options (`-XX:+ShowCodeDetailsInExceptionMessages`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-runtime-options-for-java)
[^jdk17u-globals]: [OpenJDK jdk17u, `globals.hpp`: `OmitStackTraceInFastThrow`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/globals.hpp)
[^jdk17u-graphkit]: [OpenJDK jdk17u, `graphKit.cpp`: `GraphKit::builtin_throw`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/opto/graphKit.cpp)
[^tut-finally]: [The Java Tutorials: The finally Block (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/exceptions/finally.html)
[^tut-twr]: [The Java Tutorials: The try-with-resources Statement (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/exceptions/tryResourceClose.html)
[^tut-chained]: [The Java Tutorials: Chained Exceptions (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/exceptions/chained.html)
[^tut-controversy]: [The Java Tutorials: Unchecked Exceptions, The Controversy (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/exceptions/runtime.html)
[^spring-rollback]: [Spring Framework Reference: Rolling Back a Declarative Transaction](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/rolling-back.html)
[^stripe-errors]: [Stripe API Reference: Errors](https://docs.stripe.com/api/errors)
[^stripe-idempotency]: [Stripe API Reference: Idempotent requests](https://docs.stripe.com/api/idempotent_requests)
[^aws-retries]: [Amazon Builders' Library: Timeouts, retries, and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter)
[^google-style]: [Google Java Style Guide, §6.2 Caught exceptions: not ignored](https://google.github.io/styleguide/javaguide.html#s6.2-caught-exceptions)
[^owasp-logging]: [OWASP Logging Cheat Sheet, "Data to exclude"](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
[^owasp-error-handling]: [OWASP Error Handling Cheat Sheet, Objective](https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html)
[^cwe-209]: [MITRE CWE-209: Generation of Error Message Containing Sensitive Information](https://cwe.mitre.org/data/definitions/209.html)
