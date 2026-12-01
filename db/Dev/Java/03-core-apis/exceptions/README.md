---
id: java.core-apis.exceptions
title: "Exceptions and error handling"
lang: en
track: Dev/Java
module: 03-core-apis
order: 10
level: junior
levels: [junior, middle, senior]
interview_relevance: high
optional: false
outcomes:
  junior:
    - "Explain the Throwable hierarchy and the difference between checked and unchecked exceptions"
    - "Throw, catch and declare exceptions with try, catch, finally, multi-catch and throws, and read a stack trace"
    - "Use try-with-resources to close resources"
  middle:
    - "Predict what try-with-resources and finally do when several exceptions occur: close order, suppressed exceptions, return or throw in finally"
    - "Wrap exceptions at layer boundaries and design custom exception classes"
    - "Apply the compiler's rules: catch order, unreachable catch clauses, throws clauses of overriding methods, precise rethrow"
  senior:
    - "Design error handling for a payment service: domain errors and technical failures, retries, translation at boundaries, logging once, no card data in messages"
    - "Diagnose exceptions without stack traces and explain what creating an exception costs"
    - "Handle InterruptedException and fatal errors correctly, and defend a position in the checked exceptions debate"
prerequisites:
  - java.basics.methods
  - java.oop.inheritance-and-polymorphism
  - java.oop.interfaces-and-abstract-classes
tags: [exceptions, checked-exceptions, try-with-resources, error-handling, stack-traces, exception-chaining, retries]
applies_to: "Java SE 17+ (examples run on JDK 17 HotSpot; specification references are Java SE 21)"
estimated_minutes: 35
sources:
  - id: jls-21-ch11
    title: "The Java Language Specification, Java SE 21: Chapter 11, Exceptions"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html
    tier: 1
  - id: jls-21-ch14
    title: "The Java Language Specification, Java SE 21: Chapter 14, Blocks, Statements, and Patterns"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html
    tier: 1
  - id: jls-21-ch8
    title: "The Java Language Specification, Java SE 21: Chapter 8, Classes"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html
    tier: 1
  - id: jls-21-ch13
    title: "The Java Language Specification, Java SE 21: Chapter 13, Binary Compatibility"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html
    tier: 1
  - id: jdk21-api-lang
    title: "Java SE 21 API: Throwable, Exception, RuntimeException, Error, VirtualMachineError, OutOfMemoryError, NullPointerException, IllegalArgumentException, IllegalStateException, NumberFormatException, ArithmeticException, ArrayIndexOutOfBoundsException, Integer, AutoCloseable, InterruptedException, Thread, ThreadGroup, StackTraceElement, System"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html
    tier: 1
  - id: jdk21-api-io-net
    title: "Java SE 21 API: Closeable, UncheckedIOException, Files, ConnectException, SocketTimeoutException, Function, Stream"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/Closeable.html
    tier: 1
  - id: java7-catch-multiple
    title: "Java SE 7 technotes: Catching Multiple Exception Types and Rethrowing Exceptions with Improved Type Checking"
    url: https://docs.oracle.com/javase/7/docs/technotes/guides/language/catch-multiple.html
    tier: 1
  - id: java-tutorials-exceptions
    title: "The Java Tutorials (Oracle, written for JDK 8): Exceptions"
    url: https://docs.oracle.com/javase/tutorial/essential/exceptions/index.html
    tier: 1
  - id: jep-358
    title: "JEP 358: Helpful NullPointerExceptions"
    url: https://openjdk.org/jeps/358
    tier: 1
  - id: jdk-8233014
    title: "JDK-8233014: Enable ShowCodeDetailsInExceptionMessages by default"
    url: https://bugs.openjdk.org/browse/JDK-8233014
    tier: 1
  - id: jep-213
    title: "JEP 213: Milling Project Coin"
    url: https://openjdk.org/jeps/213
    tier: 1
  - id: java17-tool
    title: "JDK 17 Tool Specifications: The java Command"
    url: https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html
    tier: 1
  - id: jdk17u-globals
    title: "OpenJDK jdk17u source: src/hotspot/share/runtime/globals.hpp"
    url: https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/globals.hpp
    tier: 1
  - id: jdk17u-graphkit
    title: "OpenJDK jdk17u source: src/hotspot/share/opto/graphKit.cpp (GraphKit::builtin_throw)"
    url: https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/opto/graphKit.cpp
    tier: 1
  - id: thread-primitive-deprecation
    title: "Java SE 21: Java Thread Primitive Deprecation"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/doc-files/threadPrimitiveDeprecation.html
    tier: 1
  - id: spring-rollback
    title: "Spring Framework Reference: Rolling Back a Declarative Transaction"
    url: https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/rolling-back.html
    tier: 1
  - id: kotlin-exceptions
    title: "Kotlin documentation: Exceptions"
    url: https://kotlinlang.org/docs/exceptions.html
    tier: 1
  - id: stripe-errors
    title: "Stripe API Reference: Errors"
    url: https://docs.stripe.com/api/errors
    tier: 1
  - id: stripe-idempotency
    title: "Stripe API Reference: Idempotent requests"
    url: https://docs.stripe.com/api/idempotent_requests
    tier: 1
  - id: owasp-logging
    title: "OWASP Cheat Sheet Series: Logging Cheat Sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
    tier: 1
  - id: owasp-error-handling
    title: "OWASP Cheat Sheet Series: Error Handling Cheat Sheet"
    url: https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html
    tier: 1
  - id: cwe-209
    title: "MITRE CWE-209: Generation of Error Message Containing Sensitive Information"
    url: https://cwe.mitre.org/data/definitions/209.html
    tier: 1
  - id: aws-retries
    title: "Amazon Builders' Library: Timeouts, retries, and backoff with jitter (2019)"
    url: https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter
    tier: 2
  - id: google-java-style
    title: "Google Java Style Guide, §6.2 Caught exceptions: not ignored"
    url: https://google.github.io/styleguide/javaguide.html#s6.2-caught-exceptions
    tier: 2
  - id: hejlsberg-checked
    title: "Bill Venners with Bruce Eckel: The Trouble with Checked Exceptions, a conversation with Anders Hejlsberg (Artima, 2003)"
    url: https://www.artima.com/articles/the-trouble-with-checked-exceptions
    tier: 2
verification:
  status: verified
  checked_at: 2026-10-29
  checked_by: [verify-content]
---

# Exceptions and error handling

> **Why it matters:** every Java API you call can fail, and the way failures travel through your code decides whether a payment service tells a customer "card declined", retries a timeout safely, or charges a card twice and logs nothing useful. A junior needs to throw, catch and declare exceptions and read a stack trace. A middle developer predicts what `finally` and try-with-resources do when several things fail, and wraps exceptions at layer boundaries. A senior engineer designs the error model of a service: which failures are retried, where they are translated and logged, what goes into a message, and what to do with `InterruptedException` and `OutOfMemoryError`.

## TL;DR

- Every exception is an object of `Throwable` or a subclass. `Error` and `RuntimeException` (and their subclasses) are *unchecked*; every other exception class is *checked*, and the compiler requires a method to catch it or declare it in its `throws` clause.[^jls-11-1-1][^jls-11-2]
- `throw` throws an exception object; `throws` in a method header lists the checked exceptions the method can throw. The first matching `catch` clause on the call stack handles the exception; `finally` runs whether the `try` block completed normally or not.[^jls-14-18][^jls-8-4-6][^jls-11-3][^tut-finally]
- try-with-resources closes every resource that implements `AutoCloseable`, in reverse order, before any `catch` or `finally` of the same statement runs; an exception from `close` is added as *suppressed* to the one already in flight.[^jls-14-20-3][^tut-twr]
- A `return` or `throw` in a `finally` block discards the exception that was propagating. Wrapping an exception with a cause (`new X(message, cause)`) keeps the original in the stack trace under `Caused by:`.[^jls-14-20-2][^throwable]
- In a service, domain outcomes (a declined card) and technical failures (a timeout) need different handling: only failures that may succeed later are worth retrying, and the Amazon Builders' Library considers a request with side effects safe to retry only if it is idempotent. OWASP lists payment card data among the data to keep out of logs.[^stripe-errors][^aws-retries][^owasp-logging]
- Creating an exception records the stack, and HotSpot may throw hot implicit exceptions without any stack trace or message. A caught `InterruptedException` should restore the thread's interrupt status.[^throwable-ctor][^jdk17u-graphkit][^thread-primitive-deprecation]

## Junior: throwing, catching and declaring

### What an exception is

When a program violates a rule of the language, such as calling a method on `null`, the JVM signals the error to the program as an *exception*: control jumps from the point where it occurred to a point the programmer can choose. The exception is *thrown* where it occurred and *caught* where control arrives.[^jls-11] The Java Tutorials describe the search: the runtime looks through the call stack, starting with the method where the error occurred and going back through its callers, for an *exception handler* that can handle the type of the exception.[^tut-definition] The call stack is the one from [Methods and parameter passing](../../01-basics/methods/).

```java title="ParseAmounts.java"
public class ParseAmounts {
    static int parseCents(String input) {
        return Integer.parseInt(input.trim());
    }

    public static void main(String[] args) {
        String[] inputs = {"1500", "15.00", null};
        for (String input : inputs) {
            try {
                int cents = parseCents(input);
                System.out.println("parsed " + cents);
            } catch (NumberFormatException e) {
                System.out.println("rejected: " + e.getMessage());
            } finally {
                System.out.println("done with " + input);
            }
        }
        System.out.println("all inputs processed");
    }
}
```

Output (standard output and standard error together):

```text
parsed 1500
done with 1500
rejected: For input string: "15.00"
done with 15.00
done with null
Exception in thread "main" java.lang.NullPointerException: Cannot invoke "String.trim()" because "<parameter1>" is null
	at ParseAmounts.parseCents(ParseAmounts.java:3)
	at ParseAmounts.main(ParseAmounts.java:10)
```

- **`try`** marks the code whose exceptions you want to handle. A `try` statement needs at least one `catch` clause or a `finally` clause, unless it is a try-with-resources statement.[^jls-14-20]
- **`catch (NumberFormatException e)`** handles an exception whose class is `NumberFormatException` or a subclass of it.[^jls-11-3] `Integer.parseInt` throws `NumberFormatException` if the string does not contain a parsable integer.[^integer-parseint] After the handler, the loop goes on with the next input.
- **`finally`** runs when the `try` block exits, also when an exception occurs.[^tut-finally] For `null`, `input.trim()` throws a `NullPointerException`, which this `catch` does not handle; the `finally` block still runs, and then the exception propagates out of `main`.[^jls-14-20-2]
- **Uncaught means the thread ends.** If no `catch` clause on the stack can handle an exception, the thread is terminated after all `finally` clauses have run.[^jls-11-3] Without a handler installed, the thread's name and the stack trace are printed to standard error,[^threadgroup-uncaught] and `all inputs processed` is never printed.

### The Throwable hierarchy

Only objects of class `Throwable` or one of its subclasses can be thrown, and only those classes can be the type of a `catch` parameter.[^throwable] The JLS divides them by what a program is expected to do about them:[^jls-11-1-1]

- **`Exception`** is the superclass of the exceptions from which ordinary programs may wish to recover.
- **`RuntimeException`**, a direct subclass of `Exception`, is the superclass of exceptions that may be thrown for many reasons during expression evaluation, but from which recovery may still be possible.
- **`Error`** is the superclass of the exceptions from which ordinary programs are not ordinarily expected to recover. Its API documentation says it indicates "serious problems that a reasonable application should not try to catch".[^error-api]

The *unchecked* exception classes are `RuntimeException`, `Error` and their subclasses; all other exception classes, including `Throwable` and `Exception` themselves, are *checked*.[^jls-11-1-1] The diagram shows the classes this lesson uses and which kind each one is.[^jls-11-1-1][^vme-api][^iae-api][^nfe-api][^ise-api][^connectexception]

```mermaid
classDiagram
  class Throwable {
    <<checked>>
  }
  class Exception {
    <<checked>>
  }
  class IOException {
    <<checked>>
  }
  class RuntimeException {
    <<unchecked>>
  }
  class Error {
    <<unchecked>>
  }
  Throwable <|-- Exception
  Throwable <|-- Error
  Exception <|-- IOException
  Exception <|-- RuntimeException
  RuntimeException <|-- IllegalArgumentException
  IllegalArgumentException <|-- NumberFormatException
  RuntimeException <|-- IllegalStateException
  RuntimeException <|-- NullPointerException
  Error <|-- VirtualMachineError
  VirtualMachineError <|-- OutOfMemoryError
  VirtualMachineError <|-- StackOverflowError
```

The Java Tutorials name three kinds with examples: a *checked exception* is a condition a well-written application should anticipate and recover from, such as a file that does not exist; an *error* is external to the application, which usually cannot anticipate or recover from it; a *runtime exception* is internal to the application and usually indicates a bug, such as passing `null` where an object is required.[^tut-catchorspecify]

### Checked exceptions: catch or declare

For a checked exception, the compiler checks that the method either catches it or declares it: a compile-time error occurs if a method body can throw a checked exception class that is not a subclass of a class in the method's `throws` clause.[^jls-11-2-3][^jls-8-4-6] The Java Tutorials call this the *Catch or Specify Requirement*.[^tut-catchorspecify] A class that extends `Exception` but not `RuntimeException` is checked, so this rule applies to your own exception classes too:

```java title="Withdraw.java"
public class Withdraw {
    static class InsufficientFundsException extends Exception {
        InsufficientFundsException(String message) {
            super(message);
        }
    }

    static long withdraw(long balanceCents, long amountCents) throws InsufficientFundsException {
        if (amountCents <= 0) {
            throw new IllegalArgumentException("amount must be positive: " + amountCents);
        }
        if (amountCents > balanceCents) {
            throw new InsufficientFundsException("balance " + balanceCents + " < " + amountCents);
        }
        return balanceCents - amountCents;
    }

    public static void main(String[] args) {
        try {
            System.out.println("left " + withdraw(10_000, 2_500));
            System.out.println("left " + withdraw(10_000, 25_000));
            System.out.println("not printed");
        } catch (InsufficientFundsException e) {
            System.out.println("declined: " + e.getMessage());
        }
        try {
            withdraw(10_000, -5);
        } catch (InsufficientFundsException e) {
            System.out.println("declined");
        }
    }
}
```

Output:

```text
left 7500
declined: balance 10000 < 25000
Exception in thread "main" java.lang.IllegalArgumentException: amount must be positive: -5
	at Withdraw.withdraw(Withdraw.java:10)
	at Withdraw.main(Withdraw.java:27)
```

- **`throw` and `throws` are different things.** `throw new InsufficientFundsException(...)` is a statement that throws an object; its expression must be assignable to `Throwable`.[^jls-14-18] `throws InsufficientFundsException` in the method header declares that the method can throw that checked exception.[^jls-8-4-6]
- **The compiler enforces it at the call site.** Calling `withdraw(10_000, -5)` outside a `try` that catches `InsufficientFundsException`, in a `main` without a `throws` clause, fails with javac 17: `unreported exception InsufficientFundsException; must be caught or declared to be thrown`.
- **Unchecked exceptions need no declaration.** `IllegalArgumentException` is a `RuntimeException`, so `withdraw` throws it without declaring it,[^runtimeexception-api] and the second `catch` does not handle it: it is not an `InsufficientFundsException`. Mentioning unchecked exceptions in a `throws` clause is permitted, but not required.[^jls-8-4-6]
- **The rest of the `try` block is skipped.** `not printed` never appears: the code that caused an exception is never resumed.[^jls-11-3]

The JLS explains why the two kinds differ. Requiring declarations lets the compiler ensure that code for handling such conditions exists.[^jls-8-4-6] Run-time exceptions are exempt because, in the designers' judgment, declaring them "would not aid significantly in establishing the correctness of programs", and errors are exempt because they can occur at many points and recovery from them is difficult or impossible.[^jls-11-2]

### Multi-catch

Since Java SE 7 one `catch` clause can handle several exception types, separated by `|`.[^tut-catch]

```java title="SplitBill.java"
public class SplitBill {
    static int shareCents(String totalCents, String people) {
        return Integer.parseInt(totalCents) / Integer.parseInt(people);
    }

    public static void main(String[] args) {
        String[][] bills = {{"9000", "3"}, {"9000", "0"}, {"90.00", "3"}};
        for (String[] bill : bills) {
            try {
                System.out.println("share " + shareCents(bill[0], bill[1]));
            } catch (NumberFormatException | ArithmeticException e) {
                System.out.println("rejected " + bill[0] + " / " + bill[1] + ": " + e);
            }
        }
    }
}
```

Output:

```text
share 3000
rejected 9000 / 0: java.lang.ArithmeticException: / by zero
rejected 90.00 / 3: java.lang.NumberFormatException: For input string: "90.00"
```

Printing an exception calls its `toString()`: the class name, `": "` and the message.[^throwable-tostring] Two rules come with multi-catch. The parameter `e` is implicitly `final`, so `e = null;` fails with `multi-catch parameter e may not be assigned`.[^jls-14-20][^tut-catch] And no alternative may be a subtype of another: `catch (NumberFormatException | IllegalArgumentException e)` fails with `Alternatives in a multi-catch statement cannot be related by subclassing`, because `NumberFormatException` extends `IllegalArgumentException`.[^jls-14-20][^nfe-api]

### Reading a stack trace

A stack trace lists the stack frames at the moment the exception was created, with the top of the stack, the last method invoked, first.[^throwable-getstacktrace] The first line is the exception's `toString()`.[^throwable-printstacktrace] When the exception comes from a JDK method, the first frames belong to the JDK:

```java title="Import.java"
public class Import {
    static int parseCents(String field) {
        return Integer.parseInt(field);
    }

    static int importLine(String line) {
        String[] fields = line.split(";");
        return parseCents(fields[1]);
    }

    public static void main(String[] args) {
        System.out.println(importLine("P-1;1500"));
        System.out.println(importLine("P-2;15.00"));
    }
}
```

Output:

```text
1500
Exception in thread "main" java.lang.NumberFormatException: For input string: "15.00"
	at java.base/java.lang.NumberFormatException.forInputString(NumberFormatException.java:67)
	at java.base/java.lang.Integer.parseInt(Integer.java:668)
	at java.base/java.lang.Integer.parseInt(Integer.java:786)
	at Import.parseCents(Import.java:3)
	at Import.importLine(Import.java:8)
	at Import.main(Import.java:13)
```

Read it in this order:

1. **The first line**: which exception, and its message. Here the input `15.00` is the problem.
2. **The first frame of your own code**, `Import.parseCents(Import.java:3)`: the line where your code called into the failing API. `java.base/` in front of a frame is the name of the module the class belongs to; classes on the class path have no prefix.[^stacktraceelement-tostring]
3. **The frames below it**: who called that method, down to `main`, the first method invoked.[^throwable-getstacktrace] `importLine` passed `fields[1]` from line 8, so the data came from the second field of the line read in `main` at line 13.

Wrapped exceptions add `Caused by:` sections, shown in the Middle layer. How deep a trace can be, and why a `StackOverflowError` trace shows only the top of the stack, is in [Methods and parameter passing](../../01-basics/methods/); reading traces in production logs is the topic of [Debugging and logging](../../05-tooling/debugging-and-logging/).

### Runtime exceptions you will see every day

The JDK throws these unchecked exceptions, and their definitions fit the same situations in your own code:

```java title="CommonExceptions.java"
public class CommonExceptions {
    static class Payment {
        private final long amountCents;
        private boolean authorized;

        Payment(long amountCents) {
            if (amountCents <= 0) {
                throw new IllegalArgumentException("amountCents must be > 0, was " + amountCents);
            }
            this.amountCents = amountCents;
        }

        void authorize() { authorized = true; }

        void capture() {
            if (!authorized) {
                throw new IllegalStateException("capture before authorize");
            }
            System.out.println("captured " + amountCents);
        }
    }

    static Payment lastPayment;   // never assigned, so null

    public static void main(String[] args) {
        try { new Payment(-5); } catch (IllegalArgumentException e) { System.out.println(e); }
        try { new Payment(500).capture(); } catch (IllegalStateException e) { System.out.println(e); }
        try { Integer.parseInt("5,00"); } catch (NumberFormatException e) { System.out.println(e); }
        try { lastPayment.capture(); } catch (NullPointerException e) { System.out.println(e); }
    }
}
```

Output:

```text
java.lang.IllegalArgumentException: amountCents must be > 0, was -5
java.lang.IllegalStateException: capture before authorize
java.lang.NumberFormatException: For input string: "5,00"
java.lang.NullPointerException: Cannot invoke "CommonExceptions$Payment.capture()" because "CommonExceptions.lastPayment" is null
```

| Exception | Means | Source |
|-----------|-------|--------|
| `IllegalArgumentException` | A method was passed an illegal or inappropriate argument | [^iae-api] |
| `IllegalStateException` | A method was invoked at an illegal or inappropriate time: the object is not in a state for this operation | [^ise-api] |
| `NumberFormatException` | A string could not be converted to a number; a subclass of `IllegalArgumentException` | [^nfe-api] |
| `NullPointerException` | `null` was used where an object is required: calling a method or reading a field of `null`, taking the length of `null` as an array, throwing `null` | [^npe-api] |
| `ArithmeticException` | An exceptional arithmetic condition, such as integer division by zero in `SplitBill` above ([Operators and control flow](../../01-basics/operators-and-control-flow/)) | [^arithmeticexception-api] |
| `ArrayIndexOutOfBoundsException` | An array was accessed with an index that is negative or not less than its size ([Arrays](../../01-basics/arrays/)) | [^aioobe-api] |

The `NullPointerException` message says exactly what was `null`. These *helpful NullPointerException* messages came with JEP 358 in JDK 14, behind the option `-XX:+ShowCodeDetailsInExceptionMessages`, which JDK 15 turned on by default; in JDK 17 it is enabled by default.[^jep-358][^jdk-8233014][^java17-npe] Names of local variables and parameters appear only if the class was compiled with `javac -g`; otherwise the message says `<parameter1>` or `<local1>`, as in `ParseAmounts` above.[^jep-358] The NullPointerException API itself says applications should throw it "to indicate other illegal uses of the `null` object".[^npe-api]

### try-with-resources: closing things

A *resource* is an object that must be closed after the program is finished with it: a file, a database connection, a lock. A try-with-resources statement declares resources in parentheses after `try` and closes each of them at the end of the statement. Any object that implements `java.lang.AutoCloseable`, including every `java.io.Closeable`, can be a resource.[^tut-twr] `AutoCloseable` is an interface with the single method `close()` ([Interfaces and abstract classes](../../02-oop/interfaces-and-abstract-classes/)).[^autocloseable]

```java title="Statements.java"
public class Statements {
    static class LedgerFile implements AutoCloseable {
        private final String name;

        LedgerFile(String name) {
            this.name = name;
            System.out.println("open " + name);
        }

        void append(String entry) {
            if (entry.isEmpty()) {
                throw new IllegalArgumentException("empty entry");
            }
            System.out.println(name + " << " + entry);
        }

        @Override
        public void close() {
            System.out.println("close " + name);
        }
    }

    public static void main(String[] args) {
        try (LedgerFile file = new LedgerFile("2026-10.ledger")) {
            file.append("P-1 +1500");
        }
        try (LedgerFile file = new LedgerFile("2026-11.ledger")) {
            file.append("");
        } catch (IllegalArgumentException e) {
            System.out.println("caught " + e.getMessage());
        }
    }
}
```

Output:

```text
open 2026-10.ledger
2026-10.ledger << P-1 +1500
close 2026-10.ledger
open 2026-11.ledger
close 2026-11.ledger
caught empty entry
```

The resource is closed whether the block completes normally or throws, and the `catch` clause runs only after the resource has been closed.[^tut-twr] The Java Tutorials advise using try-with-resources instead of a `finally` block when closing a file or otherwise recovering resources.[^tut-finally] The first statement has no `catch` and no `finally`, which only a try-with-resources statement may omit.[^jls-14-20] Real I/O classes and `IOException` are the topic of [Files and I/O](../files-and-io/).

## Middle: what happens when several things fail

### try-with-resources in depth

JLS §14.20.3 fixes the behaviour exactly:[^jls-14-20-3]

- Resources are initialized from left to right. If an initializer throws, the resources initialized so far are closed.
- Resources are closed in the reverse order of initialization, and only those that were initialized to a non-null value.
- An exception from closing one resource does not stop the others from being closed. Such an exception is *suppressed* if an exception was already thrown by an initializer, the `try` block or the closing of another resource.
- In a statement with `catch` or `finally` clauses, all resources have been closed, or an attempt has been made, before those clauses run.[^jls-14-20-3-2][^tut-twr]

The diagram shows the order for a statement with two resources, a `catch` and a `finally`.[^jls-14-20-3][^jls-14-20-3-2]

```mermaid
flowchart TD
  init["Initialize A, then B"] --> body["Run the try block"]
  body -->|"completes or throws"| closeB["Close B"]
  closeB --> closeA["Close A"]
  closeA -->|"close exceptions suppressed into the primary one"| handle["catch clause, if one matches"]
  handle --> fin["finally block"]
```

```java title="CloseOrder.java"
public class CloseOrder {
    static class Resource implements AutoCloseable {
        private final String name;
        private final boolean failOnClose;

        Resource(String name, boolean failOnClose) {
            this.name = name;
            this.failOnClose = failOnClose;
            System.out.println("open " + name);
        }

        @Override
        public void close() {
            System.out.println("close " + name);
            if (failOnClose) {
                throw new IllegalStateException("close failed: " + name);
            }
        }
    }

    public static void main(String[] args) {
        try (Resource connection = new Resource("connection", true);
             Resource statement = new Resource("statement", true)) {
            System.out.println("body");
            throw new IllegalArgumentException("insert failed");
        } catch (IllegalArgumentException e) {
            System.out.println("caught " + e.getMessage());
            for (Throwable suppressed : e.getSuppressed()) {
                System.out.println("  suppressed: " + suppressed.getMessage());
            }
        } finally {
            System.out.println("finally");
        }
    }
}
```

Output:

```text
open connection
open statement
body
close statement
close connection
caught insert failed
  suppressed: close failed: statement
  suppressed: close failed: connection
finally
```

The exception from the `try` block is the one that propagates; the two `close` exceptions are attached to it and returned by `getSuppressed()`.[^tut-twr][^throwable-addsuppressed] `Throwable.addSuppressed` documents why this differs from a cause: a cause is an exception that led to another one, while here two independent exceptions occur in sibling blocks and only one can propagate.[^throwable-addsuppressed] An uncaught exception prints its suppressed exceptions indented under its own frames:[^throwable-printstacktrace]

<!-- snippet -->
```text
Exception in thread "main" java.lang.IllegalArgumentException: insert failed
	at Uncaught.main(Uncaught.java:13)
	Suppressed: java.lang.IllegalStateException: close failed: connection
		at Uncaught$Resource.close(Uncaught.java:7)
		at Uncaught.main(Uncaught.java:12)
```

What the compiler generates is spelled out in the JLS as a translation. For one resource it is equivalent to this sketch, where `primary` is a hidden variable:[^jls-14-20-3-1]

<!-- snippet -->
```java
final Resource r = new Resource(...);
Throwable primary = null;
try {
    // the try block
} catch (Throwable t) {
    primary = t;
    throw t;
} finally {
    if (r != null) {
        if (primary != null) {
            try {
                r.close();
            } catch (Throwable closeFailure) {
                primary.addSuppressed(closeFailure);
            }
        } else {
            r.close();
        }
    }
}
```

So when the block completes normally and `close()` throws, the `close` exception itself propagates. Because `close()` is called implicitly, its checked exceptions count as exceptions of the statement: with a resource whose `close()` is declared `throws Exception`, javac 17 reports `unreported exception Exception; must be caught or declared to be thrown` with the note `exception thrown from implicit call to close() on resource variable 'r'`. `AutoCloseable.close` is declared `throws Exception`, but its documentation strongly encourages implementations to declare more specific exceptions, or none if closing cannot fail, as `Resource.close()` does above.[^autocloseable-close] An overriding method may declare fewer checked exceptions than the method it overrides, which is what makes this possible.[^jls-8-4-8-3]

Two more rules from the same section of the JLS and from JEP 213:

- **Since Java 9, an existing variable can be a resource**, if it is `final` or effectively final: `try (lock) { ... }`. Java SE 7 required a new variable for each resource; JEP 213 added this refinement in JDK 9.[^jep-213][^jls-14-20-3] With a variable that is assigned twice, javac 17 reports `variable lock used as a try-with-resources resource neither final nor effectively final`.
- **A `null` resource is not closed**, so a factory method that returns `null` when there is nothing to release does not cause a `NullPointerException`.[^jls-14-20-3]

```java title="ExistingResource.java"
public class ExistingResource {
    static class Lock implements AutoCloseable {
        @Override
        public void close() {
            System.out.println("unlock");
        }
    }

    static Lock tryLock(boolean available) {
        return available ? new Lock() : null;
    }

    public static void main(String[] args) {
        Lock lock = tryLock(true);
        try (lock) {                                // Java 9+: an existing variable
            System.out.println("work under the lock");
        }
        try (Lock none = tryLock(false)) {         // null: close() is not called
            System.out.println("no lock: " + (none == null));
        }
    }
}
```

Output:

```text
work under the lock
unlock
no lock: true
```

`Closeable.close()` and `AutoCloseable.close()` also differ in a way that matters when you write a resource: `Closeable.close` must have no effect if the stream is already closed, while `AutoCloseable.close` is not required to be idempotent, though implementers are strongly encouraged to make it so. Both ask implementations that can fail to release the underlying resources and mark themselves closed before throwing.[^closeable-close][^autocloseable-close]

### finally pitfalls

A `finally` block that completes abruptly, for example with `return` or `throw`, decides how the whole `try` statement completes: if the `try` block threw an exception and the `finally` block completes abruptly for another reason, the exception "is discarded and forgotten".[^jls-14-20-2] This is how errors disappear from production logs:

```java title="FinallyPitfalls.java"
public class FinallyPitfalls {
    static String returnInFinally() {
        try {
            throw new IllegalStateException("ledger write failed");
        } finally {
            return "OK";                  // the exception is discarded
        }
    }

    static void throwInFinally() {
        try {
            throw new IllegalStateException("ledger write failed");
        } finally {
            throw new IllegalArgumentException("unlock failed");   // replaces it
        }
    }

    static long balanceAfterFinally() {
        long balance = 100;
        try {
            return balance;               // the value 100 is already chosen
        } finally {
            balance = 0;                  // changes the variable, not the result
        }
    }

    public static void main(String[] args) {
        System.out.println(returnInFinally());
        try {
            throwInFinally();
        } catch (RuntimeException e) {
            System.out.println(e + ", suppressed " + e.getSuppressed().length);
        }
        System.out.println(balanceAfterFinally());
    }
}
```

Output:

```text
OK
java.lang.IllegalArgumentException: unlock failed, suppressed 0
100
```

- **`return` in `finally`** turns a failed ledger write into `"OK"`. Nothing is printed or logged.
- **`throw` in `finally`** replaces the original exception. Unlike try-with-resources, a plain `finally` does not add anything as suppressed: `getSuppressed()` is empty, and `ledger write failed` is lost.[^jls-14-20-2] The Java Tutorials show the same loss with a `finally` block that calls `close()` after a failed read.[^tut-twr]
- **A `finally` block cannot change a returned value** that was already computed: `return balance` evaluates the expression to the value `100` and then completes abruptly with that value; the `finally` block changes only the variable.[^jls-14-17] It could still replace the value with a `return` of its own, because abrupt completion of a `finally` clause can disrupt the transfer of control started by `return`.[^jls-14-17]

javac 17 compiles this file without any warning by default. With `-Xlint:finally` it reports `warning: [finally] finally clause cannot complete normally` for both of the first two methods.

The `finally` block may not run at all if the JVM exits while the `try` or `catch` code runs.[^tut-finally] `System.exit` neither returns nor throws, so it never completes normally or abruptly and a `finally` around it does not run.[^system-exit]

### Exception chaining: wrapping at layer boundaries

The `Throwable` documentation describes the main use of a *cause*: a class built on top of a lower layer, whose operation fails because the lower layer failed. Letting the lower layer's exception propagate is called bad design there, because it is unrelated to the abstraction of the upper layer and, if checked, ties the upper layer's API to its implementation; throwing a wrapped exception, an exception that contains a cause, avoids both.[^throwable] The cause is set through a constructor that takes it, or once through `initCause`.[^throwable][^throwable-initcause]

```java title="Chaining.java"
import java.sql.SQLException;

public class Chaining {
    static class PaymentStoreException extends RuntimeException {
        PaymentStoreException(String message, Throwable cause) {
            super(message, cause);
        }
    }

    static class JdbcPaymentRepository {                    // lower layer
        void insert(String paymentId) throws SQLException {
            throw new SQLException("Connection to db-1:5432 refused");
        }
    }

    static class PaymentService {                           // upper layer
        private final JdbcPaymentRepository repository = new JdbcPaymentRepository();

        void record(String paymentId) {
            try {
                repository.insert(paymentId);
            } catch (SQLException e) {
                throw new PaymentStoreException("cannot store payment " + paymentId, e);
            }
        }
    }

    public static void main(String[] args) {
        new PaymentService().record("P-42");
    }
}
```

Output:

```text
Exception in thread "main" Chaining$PaymentStoreException: cannot store payment P-42
	at Chaining$PaymentService.record(Chaining.java:23)
	at Chaining.main(Chaining.java:29)
Caused by: java.sql.SQLException: Connection to db-1:5432 refused
	at Chaining$JdbcPaymentRepository.insert(Chaining.java:12)
	at Chaining$PaymentService.record(Chaining.java:21)
	... 1 more
```

- **`Caused by:`** starts the trace of the cause. `... 1 more` means the remaining frame is the same as the bottom frame of the enclosing exception's trace (`main`), which is left out to shorten the output.[^throwable-printstacktrace]
- **The root cause is at the bottom.** In a long chain, the last `Caused by:` is the original failure; the first line says what the upper layer was doing.
- **Wrapping without the cause** (`new PaymentStoreException("cannot store payment " + paymentId)` with no `e`) compiles and loses the `SQLException` with its message and frames. `RuntimeException(Throwable cause)` and `RuntimeException(String, Throwable)` exist since Java 1.4.[^runtimeexception-api]

### Custom exception classes

The Java Tutorials suggest writing your own exception class if you need a type the Java platform does not have, if it would help users to tell your exceptions from those of other vendors, if your code throws several related exceptions, or if your package should be self-contained.[^tut-creating] They also recommend ending the class name with `Exception`.[^tut-creating] What goes into one:

- **Constructors.** By convention a throwable class has a no-argument constructor and one with a message, and a class whose exceptions are likely to have a cause adds one with a cause and one with a message and a cause, delegating to the `Throwable` constructors that take a cause.[^throwable]
- **Data, not just text.** Fields such as `paymentId` and a decline reason let a caller react to *why* something failed without parsing `getMessage()`. The Senior layer's `PaymentDeclinedException` has such fields.
- **A superclass that says checked or unchecked.** The Java Tutorials' guideline: "If a client can reasonably be expected to recover from an exception, make it a checked exception. If a client cannot do anything to recover from the exception, make it an unchecked exception."[^tut-controversy] They warn that making all your exceptions inherit from `RuntimeException` only to avoid the compiler's checks "sidesteps the intent" of the catch-or-specify requirement.[^tut-controversy] `Error` subclasses are for serious problems such as those that prevent the JVM from running.[^tut-creating]
- **No type parameters.** A generic class cannot extend `Throwable`, directly or indirectly, because the JVM's catch mechanism works only with non-generic classes.[^jls-8-1-2] Generics in general are the topic of [Generics](../generics/).

### The compiler's rules for catch clauses

The compiler rejects `catch` clauses that can never run. javac 17 reports these errors:[^jls-11-2-3][^jls-14-20]

| You wrote | javac 17 reports | Rule |
|-----------|------------------|------|
| `catch (IOException e)` before `catch (FileNotFoundException e)` | `exception FileNotFoundException has already been caught` | A `catch` clause must not follow one that catches the same class or a superclass |
| `catch (Exception e)` before `catch (NumberFormatException e)` | `exception NumberFormatException has already been caught` | The same rule, for unchecked classes too |
| `catch (IOException e)` for a `try` block that cannot throw it | `exception IOException is never thrown in body of corresponding try statement` | A checked exception class must be throwable by the `try` block |
| `catch (InterruptedException e)` around `System.out.println` | `exception InterruptedException is never thrown in body of corresponding try statement` | The same rule |
| `catch (NumberFormatException \| IllegalArgumentException e)` | `Alternatives in a multi-catch statement cannot be related by subclassing` | No alternative may be a subtype of another |

`catch (Exception e)`, `catch (Throwable t)` and `catch (RuntimeException e)` compile around any code: the rule about checked exceptions that cannot be thrown excludes `Exception` and its superclasses, and it does not apply to unchecked classes.[^jls-11-2-3] That is why a broad `catch (Exception e)` can hide a bug: the Java Tutorials note that handlers that are too general can catch exceptions the programmer did not anticipate.[^tut-advantages]

### Overriding and the throws clause

An overriding method, including one that implements an interface method, may not declare more checked exceptions than the method it overrides: each checked exception in its `throws` clause must be the same class as, or a subclass of, one in the overridden method's clause.[^jls-8-4-8-3] It may declare fewer, or none, and it may throw any unchecked exception. The reason: a caller that holds a reference of the supertype only knows the supertype's contract.[^jls-8-4-8-3] The compile errors are in [Inheritance and polymorphism](../../02-oop/inheritance-and-polymorphism/).

### Precise rethrow

Since Java SE 7, the compiler analyses rethrown exceptions more precisely, which lets a method declare more specific exception types.[^java7-rethrow] It tracks which checked exceptions a rethrown `catch` parameter can actually hold. If the parameter is `final` or effectively final, `throw e` can throw only the checked exception classes that the `try` block can throw, that the clause can catch, and that no earlier `catch` clause of the same `try` statement catches.[^jls-11-2-2]

```java title="Rethrow.java"
public class Rethrow {
    static class InsufficientFundsException extends Exception {
        InsufficientFundsException(String message) { super(message); }
    }

    static class AccountFrozenException extends Exception {
        AccountFrozenException(String message) { super(message); }
    }

    static void debit(String account, long cents) throws InsufficientFundsException, AccountFrozenException {
        if (account.startsWith("FROZEN")) throw new AccountFrozenException(account);
        if (cents > 10_000) throw new InsufficientFundsException(account + " needs " + cents);
        System.out.println("debited " + account);
    }

    static void transfer(String from, long cents) throws InsufficientFundsException, AccountFrozenException {
        try {
            debit(from, cents);
        } catch (Exception e) {                  // catches both, and any RuntimeException
            System.out.println("rolling back: " + e);
            throw e;                             // precise rethrow: no "throws Exception" needed
        }
    }

    public static void main(String[] args) {
        String[] accounts = {"ACC-1", "FROZEN-2"};
        for (String account : accounts) {
            try {
                transfer(account, 500);
            } catch (InsufficientFundsException | AccountFrozenException e) {
                System.out.println("rejected: " + e.getMessage());
            }
        }
    }
}
```

Output:

```text
debited ACC-1
rolling back: Rethrow$AccountFrozenException: FROZEN-2
rejected: FROZEN-2
```

`transfer` declares only the two exceptions that `debit` can throw, although it rethrows a variable of type `Exception`. If the `catch` block assigns to `e` before `throw e`, the parameter is no longer effectively final, the precise analysis does not apply, and javac 17 reports `unreported exception Exception; must be caught or declared to be thrown`.[^jls-11-2-2][^java7-rethrow]

### Checked exceptions and lambdas

A lambda body may throw a checked exception only if the function type it implements declares it.[^jls-11-2-3] `Stream.map` takes a `Function`, and `Function.apply` declares no checked exceptions,[^stream-map][^function-api] so `files.stream().map(file -> Files.readString(file))` fails to compile, because `Files.readString` throws `IOException`:[^files-readstring]

```text
Lambdas.java:11: error: unreported exception IOException; must be caught or declared to be thrown
                .map(file -> Files.readString(file))
                                             ^
```

With a method reference, `.map(Files::readString)`, javac 17 reports `incompatible thrown types IOException in functional expression`. The usual workaround is to catch the checked exception inside the lambda and wrap it in an unchecked one; the JDK has `UncheckedIOException` for `IOException`, and `Files.list` itself wraps I/O errors that happen after it has returned in one.[^uncheckedioexception][^files-list] Lambdas and streams are the topic of [Lambdas, functional interfaces and streams](../lambdas-and-streams/).

## Senior: error handling in a payment service

### Domain errors, invalid requests and technical failures

Payment APIs separate failures by who can act on them. Stripe's API, for example, reports `card_error` for a card that cannot be charged ("the most common type of error you should expect to handle"), `invalid_request_error` for invalid parameters, and `api_error` for other problems such as a temporary problem with its servers, which it calls extremely uncommon.[^stripe-errors] A service you write faces the same kinds of failure, plus its own bugs and the JVM's errors:

| Kind | Example | Who can act | Retry the same request? | Java form, by the guidelines above |
|------|---------|-------------|-------------------------|-------------------------------------|
| Domain outcome | Card declined, insufficient funds | The customer or the calling service | No: Stripe reports a declined card as a 4xx error,[^stripe-errors] and client errors should not be retried with the same request[^aws-retries] | A checked exception with data, or a result value |
| Invalid request | Amount ≤ 0, unknown currency | The caller's code | No: client errors should not be retried with the same request[^aws-retries] | `IllegalArgumentException` or a validation error |
| Technical failure | Timeout, connection refused, HTTP 503 from the acquirer | Possibly time: it may be transient | Only if it may succeed later and the operation is idempotent[^aws-retries] | An unchecked exception that wraps the cause |
| Bug | `NullPointerException`, `IllegalStateException` from a wrong call order | Developers | No | Unchecked; fix the code[^tut-controversy] |
| JVM failure | `OutOfMemoryError`, `StackOverflowError` | Operators | No | `Error`; see below[^error-api] |

The column "Java form" follows the Java Tutorials' guideline quoted in the Middle layer.[^tut-controversy] A decline is also not rare: Stripe calls card errors the most common errors to handle,[^stripe-errors] while the JLS describes declared checked exceptions as documenting "rare and otherwise truly exceptional conditions".[^jls-8-4-6] That is why many designs return a decline as a value, for example one of several record types of a sealed interface ([Records, enums and sealed types](../../02-oop/records-enums-sealed/)), and keep exceptions for failures. Either way, the caller must be able to tell a decline from a technical failure, because only the second may be worth retrying.

### Translating at the adapter boundary

The adapter that talks to the acquirer is the place where low-level exceptions meet the payment domain. Here it turns responses and I/O exceptions into the two kinds of failure the rest of the service understands:

```java title="Checkout.java"
import java.io.IOException;
import java.net.ConnectException;
import java.net.SocketTimeoutException;

public class Checkout {
    // A domain outcome the caller can act on: checked, carries data, not just text
    static class PaymentDeclinedException extends Exception {
        final String paymentId;
        final String reason;

        PaymentDeclinedException(String paymentId, String reason) {
            super("payment " + paymentId + " declined: " + reason);
            this.paymentId = paymentId;
            this.reason = reason;
        }
    }

    // A technical failure, translated at the adapter boundary: unchecked, keeps the cause
    static class AcquirerUnavailableException extends RuntimeException {
        final boolean requestMayHaveArrived;

        AcquirerUnavailableException(String message, Throwable cause, boolean requestMayHaveArrived) {
            super(message, cause);
            this.requestMayHaveArrived = requestMayHaveArrived;
        }
    }

    static class AcquirerClient {                                 // stands in for an HTTP client
        String authorize(String paymentId, String pan, long cents) throws IOException {
            if (cents == 1_300) throw new SocketTimeoutException("Read timed out");
            if (cents == 1_400) throw new ConnectException("Connection refused");
            return cents > 50_000 ? "DECLINED insufficient_funds" : "APPROVED A-" + paymentId;
        }
    }

    static class AcquirerGateway {                                // the adapter
        private final AcquirerClient client = new AcquirerClient();

        String authorize(String paymentId, String pan, long cents) throws PaymentDeclinedException {
            String response;
            try {
                response = client.authorize(paymentId, pan, cents);
            } catch (ConnectException e) {                        // no connection: nothing was sent
                throw new AcquirerUnavailableException("acquirer unreachable, payment " + paymentId, e, false);
            } catch (IOException e) {                             // e.g. a read timeout: unknown outcome
                throw new AcquirerUnavailableException("acquirer I/O failure, payment " + paymentId, e, true);
            }
            if (response.startsWith("DECLINED ")) {
                throw new PaymentDeclinedException(paymentId, response.substring(9));
            }
            return response.substring(9);
        }
    }

    public static void main(String[] args) {
        AcquirerGateway gateway = new AcquirerGateway();
        long[] amounts = {2_500, 90_000, 1_300, 1_400};
        for (int i = 0; i < amounts.length; i++) {
            String id = "P-" + (i + 1);
            try {
                String authCode = gateway.authorize(id, "4111111111111111", amounts[i]);
                System.out.println(id + " approved, auth code " + authCode);
            } catch (PaymentDeclinedException e) {
                System.out.println(id + " declined, reason " + e.reason);
            } catch (AcquirerUnavailableException e) {
                System.out.println(e.getMessage() + "; may have arrived: " + e.requestMayHaveArrived
                        + "; cause: " + e.getCause());
            }
        }
    }
}
```

Output:

```text
P-1 approved, auth code A-P-1
P-2 declined, reason insufficient_funds
acquirer I/O failure, payment P-3; may have arrived: true; cause: java.net.SocketTimeoutException: Read timed out
acquirer unreachable, payment P-4; may have arrived: false; cause: java.net.ConnectException: Connection refused
```

The decisions in this adapter:

- **Catch order follows the class hierarchy.** `ConnectException` is an `IOException` (through `SocketException`), so it must come first; the reverse order does not compile.[^connectexception][^jls-11-2-3]
- **A timeout is not a failure of the payment.** `ConnectException` signals an error while attempting to connect, typically a refused connection,[^connectexception] so no request reached the acquirer. `SocketTimeoutException` signals a timeout on a socket read,[^sockettimeoutexception] which can happen after the acquirer has received the request and processed it. The flag tells the caller which case it has; every other `IOException` is treated as "may have arrived", the conservative choice.
- **Retrying depends on that flag and on idempotency.** The Amazon Builders' Library article on retries says that APIs with side effects "aren't safe to retry unless they provide idempotency", recommends backoff with jitter, and calls retrying at a single point in the stack Amazon's best practice, so that retries at several layers do not multiply.[^aws-retries] Stripe's idempotency keys exist for this: if a connection error occurs, a request with the same key can be repeated without performing the operation twice.[^stripe-idempotency] Retry policies are the topic of [Resilience](../../10-distributed/resilience/), and idempotency keys of [Idempotent APIs](../../11-fintech/idempotent-apis/).
- **The cause is kept, the API type is not leaked.** Callers of `AcquirerGateway` see `AcquirerUnavailableException`, not the HTTP client's exceptions, as the `Throwable` documentation recommends for layered designs, and the original exception is still there for the logs.[^throwable]
- **The card number never enters a message.** `authorize` receives the card number (`pan`), but the messages contain only the payment id. Exception messages end up in logs and sometimes in responses, and the OWASP Logging Cheat Sheet lists "Bank account or payment card holder data" among the data to exclude from logs.[^owasp-logging]

The diagram shows where each exception is created, translated and handled in such a service.

```mermaid
flowchart LR
  http["HTTP client throws IOException"] -->|"caught and wrapped by"| adapter["AcquirerGateway throws AcquirerUnavailableException"]
  adapter -->|"propagates through"| service["PaymentService: no catch"]
  service -->|"reaches"| boundary["Controller or consumer: logs once, builds the response"]
```

Mapping these exceptions to HTTP status codes and an error response format happens at the web boundary, which is the topic of [Spring MVC](../../07-spring/spring-mvc/) and [API contracts](../../07-spring/api-contracts/). The OWASP Error Handling Cheat Sheet's goal for unexpected errors is a generic response to the client, with the details logged on the server.[^owasp-error-handling] MITRE CWE-209 lists error messages that include sensitive information about the environment, users or associated data as a weakness, and advises that messages contain only the minimal details useful to their intended audience.[^cwe-209] Exception messages are written for developers and logs: a `NullPointerException` message, for example, contains code details, and the HotSpot source describes `-XX:-ShowCodeDetailsInExceptionMessages` as a way "to improve privacy".[^jdk17u-globals][^jep-358]

### Never swallow, log once

An empty `catch` block turns a failure into silence. The Google Java Style Guide says "It is very rarely correct to do nothing in response to a caught exception"; the typical responses it names are to log it or, if it is considered impossible, rethrow it as an `AssertionError`, and an empty block needs a comment that explains why.[^google-style] The opposite mistake is logging at every layer and rethrowing:

```java title="LogAndRethrow.java"
public class LogAndRethrow {
    static void log(String layer, Exception e) {
        System.out.println("ERROR [" + layer + "] " + e);
    }

    static void callAcquirer() {
        throw new IllegalStateException("acquirer returned HTTP 503 for payment P-7");
    }

    static void gateway() {
        try { callAcquirer(); } catch (RuntimeException e) { log("gateway", e); throw e; }
    }

    static void service() {
        try { gateway(); } catch (RuntimeException e) { log("service", e); throw e; }
    }

    public static void main(String[] args) {
        try {
            service();
        } catch (RuntimeException e) {               // the boundary: answer the request
            log("controller", e);
        }
    }
}
```

Output:

```text
ERROR [gateway] java.lang.IllegalStateException: acquirer returned HTTP 503 for payment P-7
ERROR [service] java.lang.IllegalStateException: acquirer returned HTTP 503 for payment P-7
ERROR [controller] java.lang.IllegalStateException: acquirer returned HTTP 503 for payment P-7
```

One failure produced three error entries, and an alert that counts errors counts it three times. The `catch` blocks of `gateway` and `service` add no information: the exception's stack trace already contains the frames of every method it passed through.[^throwable-getstacktrace] If the exception is logged, with its full chain, only where it is handled (the boundary that answers the request or drops the message), each failure produces one entry. How to log exceptions, with which levels and context, is the topic of [Debugging and logging](../../05-tooling/debugging-and-logging/).

One more place where the kind of exception changes behaviour: in its default configuration, Spring rolls back a transaction only for unchecked exceptions (`RuntimeException` and `Error`); a checked exception thrown from a transactional method does not cause a rollback unless a rollback rule says so.[^spring-rollback] A checked `PaymentDeclinedException` thrown after a ledger update in the same transaction therefore commits that update by default. Rollback rules are covered in [Spring transactions](../../07-spring/spring-transactions/).

### What an exception costs, and exceptions without stack traces

Creating a throwable calls `fillInStackTrace()`, which records the current state of the thread's stack frames in the object.[^throwable-ctor] The deeper the stack, the more frames are recorded. `Throwable` has a protected constructor that turns this off, `Throwable(String message, Throwable cause, boolean enableSuppression, boolean writableStackTrace)`, and `RuntimeException` has the same protected constructor for its subclasses.[^throwable-ctor4][^runtimeexception-api]

```java title="StackCost.java"
public class StackCost {
    static class LightException extends RuntimeException {
        LightException(String message) {
            super(message, null, false, false);    // no suppression, no stack trace
        }
    }

    static Throwable createAtDepth(int depth, boolean light) {
        if (depth > 0) {
            return createAtDepth(depth - 1, light);
        }
        return light ? new LightException("light") : new RuntimeException("regular");
    }

    public static void main(String[] args) {
        for (int depth : new int[] {10, 500}) {
            Throwable regular = createAtDepth(depth, false);
            Throwable light = createAtDepth(depth, true);
            System.out.println("depth " + depth + ": regular " + regular.getStackTrace().length
                    + " frames, light " + light.getStackTrace().length + " frames");
        }
        Throwable light = new LightException("light");
        light.addSuppressed(new RuntimeException("ignored"));
        System.out.println("light suppressed: " + light.getSuppressed().length);
    }
}
```

Output:

```text
depth 10: regular 12 frames, light 0 frames
depth 500: regular 502 frames, light 0 frames
light suppressed: 0
```

With `writableStackTrace` set to `false`, `getStackTrace()` returns a zero-length array, and with suppression disabled, `addSuppressed` has no effect.[^throwable-ctor4] The documentation says the other constructors treat suppression as enabled and the stack trace as writable, that disabling suppression should happen only in exceptional circumstances, and names one case where such immutable throwables are appropriate: an exception object that is repeatedly caught and rethrown, "such as to implement control flow between two sub-systems".[^throwable-ctor4] The price is the diagnostic: an exception without frames cannot tell you where it came from. To know whether the stack walk matters for a given service, measure it ([Benchmarking](../../09-jvm/benchmarking/)) rather than assume.

The JVM itself sometimes throws exceptions without a stack trace. When HotSpot's C2 compiler compiles code in which an implicit exception (a `NullPointerException` from a null check, an `ArithmeticException` from division by zero, an `ArrayIndexOutOfBoundsException`, an `ArrayStoreException` or a `ClassCastException`) is thrown often, it can throw a preallocated instance instead, with its detail message cleared and no stack trace. This is controlled by `-XX:+OmitStackTraceInFastThrow`, which is on by default, described as "Omit backtraces for some 'hot' exceptions in optimized code".[^jdk17u-graphkit][^jdk17u-globals] The `NullPointerException` API allows it: such objects "may be constructed by the virtual machine as if suppression were disabled and/or the stack trace was not writable".[^npe-api]

```java title="FastThrow.java"
public class FastThrow {
    static int length(String currency) {
        return currency.length();
    }

    public static void main(String[] args) {
        boolean firstPrinted = false;
        for (int i = 0; i < 1_000_000; i++) {
            try {
                length(null);
            } catch (NullPointerException e) {
                if (!firstPrinted) {
                    System.out.println("first: " + e.getMessage() + ", frames " + e.getStackTrace().length);
                    firstPrinted = true;
                } else if (e.getStackTrace().length == 0) {
                    System.out.println("later: " + e.getMessage() + ", frames " + e.getStackTrace().length);
                    return;
                }
            }
        }
        System.out.println("every exception had a stack trace");
    }
}
```

Output on JDK 17 HotSpot with default options (on this machine the change came after roughly 5,600 iterations, a number that varies from run to run):

```text
first: Cannot invoke "String.length()" because "<parameter1>" is null, frames 2
later: null, frames 0
```

With `java -XX:-OmitStackTraceInFastThrow FastThrow`, every exception keeps its message and frames, and the program prints `first: ...` and `every exception had a stack trace`. In production this shows up as a log full of `java.lang.NullPointerException` lines with no message and no `at` lines. The early occurrences of the same failure, from before the method was compiled, still have full traces, so search the logs back to the first one; or restart with `-XX:-OmitStackTraceInFastThrow` while you investigate, accepting that every such exception then pays for its stack trace again.

### InterruptedException: restore the flag

`InterruptedException` is thrown when a thread is waiting, sleeping or otherwise occupied and is interrupted, before or during the activity.[^interruptedexception-api] When `Thread.sleep` throws it, the thread's interrupted status is cleared.[^thread-sleep] Code that catches it and cannot rethrow it, because its own method does not declare it, should "reinterrupt itself" with `Thread.currentThread().interrupt()`, so that code further up still sees the request to stop.[^thread-primitive-deprecation] A retry loop is a typical place where this goes wrong:

```java title="Interrupts.java"
public class Interrupts {
    static boolean backOff(long millis) {             // false: stop retrying
        try {
            Thread.sleep(millis);
            return true;
        } catch (InterruptedException e) {
            System.out.println("in catch, interrupted: " + Thread.currentThread().isInterrupted());
            Thread.currentThread().interrupt();       // restore the flag for the caller
            return false;
        }
    }

    public static void main(String[] args) {
        Thread.currentThread().interrupt();           // e.g. the executor is shutting down
        boolean retry = backOff(1_000);
        System.out.println("retry: " + retry);
        System.out.println("after restore, interrupted: " + Thread.currentThread().isInterrupted());
    }
}
```

Output:

```text
in catch, interrupted: false
retry: false
after restore, interrupted: true
```

A `catch (InterruptedException e) {}` or a `catch (Exception e)` that logs and goes on retrying loses the interrupt, and a service that is shutting down keeps working on requests it was told to abandon. For the same reason `AutoCloseable.close` implementations are strongly advised not to throw `InterruptedException`: if it were suppressed, runtime misbehaviour would be likely.[^autocloseable-close] Interruption in general is covered in [Threads](../../08-concurrency/threads/).

### Errors you should not catch

`Error` indicates serious problems that a reasonable application should not try to catch.[^error-api] `VirtualMachineError` and its subclasses `OutOfMemoryError` and `StackOverflowError` mean that the JVM is broken or has run out of resources necessary for it to continue operating.[^vme-api] Why catching `StackOverflowError` can leave data structures inconsistent is shown in [Methods and parameter passing](../../01-basics/methods/). What follows for a service:

- **`catch (Throwable t)` and `catch (Error e)` in request handlers catch `OutOfMemoryError` too**, and the next request then runs in a JVM that has run out of resources it needs to continue operating.[^vme-api] A request-level handler that catches `Exception` lets errors propagate, because `Error` is not a subclass of `Exception`.[^jls-11-1-1]
- **`OutOfMemoryError` may come without a stack trace**: its objects may be constructed as if the stack trace was not writable.[^oome-api] The useful evidence is a heap dump: `-XX:+HeapDumpOnOutOfMemoryError` writes one when the error is thrown (off by default), and `-XX:OnOutOfMemoryError` runs a command when it is first thrown.[^java17-tool] HotSpot also has `-XX:+ExitOnOutOfMemoryError`, which makes the JVM exit on the first out-of-memory error thrown by the JVM, and `-XX:+CrashOnOutOfMemoryError`, which makes it abort with an error log and a core dump; both are off by default.[^jdk17u-globals] Memory problems are the topic of [Memory areas](../../09-jvm/memory-areas/).
- **The JLS does not forbid catching errors**: it says sophisticated programs may wish to catch and attempt to recover from some of them.[^jls-11-2] Such code has to assume what the `VirtualMachineError` documentation says, that the JVM may be broken.[^vme-api]

### The checked exceptions debate

Interviewers ask for an opinion here, so know whose opinion is whose:

- **The Java language designers**: declaring checked exceptions lets the compiler ensure that handling code exists, and declaring run-time exceptions "would simply be an irritation to programmers".[^jls-8-4-6][^jls-11-2] The Java Tutorials add the recover-or-not guideline quoted above.[^tut-controversy]
- **Anders Hejlsberg**, lead architect of C#, in a 2003 interview, named two problems with checked exceptions: versionability ("Adding a new exception to a throws clause in a new version breaks client code") and scalability in large systems, where declaring exceptions "just balloons out of control". He also observed that in many cases callers are not going to handle these exceptions at all and rely on a bottom-level handler around their message loop.[^hejlsberg]
- **Kotlin** treats all exceptions as unchecked and provides `@Throws` for interoperability with Java.[^kotlin-exceptions]
- **The JDK itself** added `UncheckedIOException` ("Wraps an `IOException` with an unchecked exception") in Java 8, and stream-returning methods such as `Files.list` throw it for I/O errors that happen after they have returned.[^uncheckedioexception][^files-list]

The versionability point is about source compatibility: changes to a `throws` clause do not break compatibility with pre-existing binaries, because these clauses are checked only at compile time,[^jls-13-4-21] but callers that are recompiled against a method that now declares a new checked exception stop compiling until they catch or declare it.[^jls-11-2-3] One position you can defend in an interview (an opinion, not a rule): checked exceptions fit failures that the immediate caller can and should handle; unchecked exceptions fit failures that only a boundary far up the stack can handle; and whichever a codebase chooses, the rules above (keep the cause, translate at boundaries, never swallow, log once) matter more than the choice.

## Common mistakes and misconceptions

- **"Exceptions that extend `Exception` are unchecked if I don't declare them."** Every subclass of `Exception` that is not a `RuntimeException` is checked, whether you like it or not; the compiler requires it to be caught or declared.[^jls-11-1-1][^jls-11-2-3]
- **"`throw` and `throws` are the same keyword in two places."** `throw` is a statement that throws an object; `throws` is part of a method or constructor declaration that lists checked exceptions.[^jls-14-18][^jls-8-4-6]
- **"`catch (Exception e)` catches everything."** It does not catch `Error`s such as `OutOfMemoryError` or `StackOverflowError`, which are not `Exception`s; and where it does catch, it also catches bugs nobody planned to handle.[^jls-11-1-1][^tut-advantages]
- **"`finally` always runs."** It runs when the `try` block exits, but not if the JVM exits first, as with `System.exit`.[^tut-finally][^system-exit]
- **"A `return` in `finally` is harmless."** It discards any exception that was propagating, silently.[^jls-14-20-2]
- **"An exception in `close()` replaces the exception from the try block."** In try-with-resources, the try block's exception propagates and the `close` exception is suppressed into it; only a hand-written `finally` loses the original.[^jls-14-20-3][^tut-twr]
- **"In try-with-resources, the catch block runs before the resource is closed."** All resources are closed before `catch` and `finally` run.[^jls-14-20-3-2]
- **"Resources are closed in the order they were opened."** In reverse order.[^jls-14-20-3]
- **"Wrapping an exception loses the original stack trace."** Only if you leave out the cause; with it, the trace prints `Caused by:` with the original frames.[^throwable][^throwable-printstacktrace]
- **"An overriding method can declare any exceptions it needs."** It may not declare checked exceptions that the overridden method does not allow; unchecked ones are always allowed.[^jls-8-4-8-3]
- **"Order of `catch` clauses does not matter."** A clause after one that catches a superclass is a compile error, because it could never run.[^jls-11-2-3]
- **"Every exception has a stack trace."** HotSpot can throw hot implicit exceptions without one, and a throwable created with `writableStackTrace = false` has none.[^jdk17u-graphkit][^throwable-ctor4]
- **"Catching `InterruptedException` and continuing is fine."** Its status is cleared when it is thrown; without `Thread.currentThread().interrupt()`, the request to stop is lost.[^thread-sleep][^thread-primitive-deprecation]
- **"Any failed payment call can be retried."** A read timeout may hide a request that was processed, and the Amazon Builders' Library considers requests with side effects safe to retry only when they provide idempotency.[^aws-retries][^sockettimeoutexception]

## In interviews

### Junior

- What is the difference between checked and unchecked exceptions? Give an example of each.
- What is the difference between `throw` and `throws`?
- What are `Error`, `Exception` and `RuntimeException`, and how are they related?
- Does `finally` always run? When does it not?
- What does try-with-resources do, and which objects can you use in it?
- Read this stack trace: where did the exception happen, and which line of our code caused it?

### Middle

- An exception is thrown in a try-with-resources block, and `close()` throws too. Which one does the caller get, and where is the other?
- What happens if a `finally` block contains `return`?
- Why would you wrap an exception, and what do you lose if you wrap it without the cause?
- When do you create your own exception class, and should it be checked or unchecked?
- Can an overriding method throw a checked exception that the overridden method does not declare? Why not?
- Why does `catch (IOException e)` fail to compile around code that cannot throw it, while `catch (Exception e)` compiles?
- Why can't you call a method that throws `IOException` inside `stream.map(...)`?

### Senior

- Design the error handling of a payment authorization endpoint: which failures exist, which are retried, what does the client see, and what is logged?
- A call to the acquirer timed out. Do you retry? What do you need to retry safely?
- Production logs show thousands of `java.lang.NullPointerException` lines with no message and no stack trace. What is happening, and how do you find the cause?
- Your team logs every exception in every layer before rethrowing. What problems does this cause?
- What do you do when you catch `InterruptedException` in code that cannot rethrow it?
- Should a service catch `OutOfMemoryError`? What would you configure instead?
- Checked exceptions: good or bad? Defend your position.

## Check yourself

### Junior

- [ ] I can draw the `Throwable` hierarchy and say which classes are checked
- [ ] I can write a method that throws and declares a checked exception, and call it with try/catch/finally and multi-catch
- [ ] I can read a stack trace and find the first line of my own code in it
- [ ] I can close a resource with try-with-resources

### Middle

- [ ] I can predict the output when the try block and several `close()` calls throw, and find the suppressed exceptions
- [ ] I can explain what `return` and `throw` in `finally` do to an exception in flight
- [ ] I can wrap an exception at a layer boundary with its cause and read the resulting `Caused by:` trace
- [ ] I can explain the compile errors for catch order, unreachable catch clauses, multi-catch and overriding, and use precise rethrow

### Senior

- [ ] I can classify the failures of a service into domain errors, invalid requests, technical failures, bugs and JVM errors, and say which are retried and how
- [ ] I can design where exceptions are translated, handled and logged, and keep card data out of messages
- [ ] I can diagnose exceptions without stack traces and explain the cost of capturing one
- [ ] I can handle `InterruptedException` and `Error`s correctly and argue both sides of the checked exceptions debate

## Further reading

- [The Java Language Specification, Chapter 11: Exceptions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html): the kinds of exceptions, compile-time checking and run-time handling.
- [JLS §14.20, The try statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20): `catch`, `finally` and try-with-resources, with the exact translation.
- [Throwable (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html): causes, suppressed exceptions and stack trace formats.
- [The Java Tutorials: Exceptions](https://docs.oracle.com/javase/tutorial/essential/exceptions/index.html): the whole trail, including "Unchecked Exceptions: The Controversy".
- [JEP 358: Helpful NullPointerExceptions](https://openjdk.org/jeps/358): how the JVM computes the null-detail message.
- [Amazon Builders' Library: Timeouts, retries, and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter): when retries help and when they hurt.

[^jls-11]: [Java Language Specification, Java SE 21, Chapter 11 Exceptions (introduction)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html)
[^jls-11-1-1]: [Java Language Specification, Java SE 21, §11.1.1 The Kinds of Exceptions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.1.1)
[^jls-11-2]: [Java Language Specification, Java SE 21, §11.2 Compile-Time Checking of Exceptions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.2)
[^jls-11-2-2]: [Java Language Specification, Java SE 21, §11.2.2 Exception Analysis of Statements](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.2.2)
[^jls-11-2-3]: [Java Language Specification, Java SE 21, §11.2.3 Exception Checking](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.2.3)
[^jls-11-3]: [Java Language Specification, Java SE 21, §11.3 Run-Time Handling of an Exception](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.3)
[^jls-14-17]: [Java Language Specification, Java SE 21, §14.17 The `return` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.17)
[^jls-14-18]: [Java Language Specification, Java SE 21, §14.18 The `throw` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.18)
[^jls-14-20]: [Java Language Specification, Java SE 21, §14.20 The `try` statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20)
[^jls-14-20-2]: [Java Language Specification, Java SE 21, §14.20.2 Execution of `try`-`finally` and `try`-`catch`-`finally`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20.2)
[^jls-14-20-3]: [Java Language Specification, Java SE 21, §14.20.3 `try`-with-resources](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20.3)
[^jls-14-20-3-1]: [Java Language Specification, Java SE 21, §14.20.3.1 Basic `try`-with-resources](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20.3.1)
[^jls-14-20-3-2]: [Java Language Specification, Java SE 21, §14.20.3.2 Extended `try`-with-resources](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20.3.2)
[^jls-8-1-2]: [Java Language Specification, Java SE 21, §8.1.2 Generic Classes and Type Parameters](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.2)
[^jls-8-4-6]: [Java Language Specification, Java SE 21, §8.4.6 Method Throws](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.6)
[^jls-8-4-8-3]: [Java Language Specification, Java SE 21, §8.4.8.3 Requirements in Overriding and Hiding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.3)
[^jls-13-4-21]: [Java Language Specification, Java SE 21, §13.4.21 Method and Constructor Throws](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.21)
[^throwable]: [Throwable (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html)
[^throwable-ctor]: [Throwable (Java SE 21 API): `Throwable()` and `fillInStackTrace()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#%3Cinit%3E())
[^throwable-ctor4]: [Throwable (Java SE 21 API): `Throwable(String, Throwable, boolean, boolean)`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#%3Cinit%3E(java.lang.String,java.lang.Throwable,boolean,boolean))
[^throwable-addsuppressed]: [Throwable (Java SE 21 API): `addSuppressed(Throwable)` and `getSuppressed()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#addSuppressed(java.lang.Throwable))
[^throwable-printstacktrace]: [Throwable (Java SE 21 API): `printStackTrace()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#printStackTrace())
[^throwable-getstacktrace]: [Throwable (Java SE 21 API): `getStackTrace()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#getStackTrace())
[^throwable-initcause]: [Throwable (Java SE 21 API): `initCause(Throwable)`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#initCause(java.lang.Throwable))
[^throwable-tostring]: [Throwable (Java SE 21 API): `toString()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#toString())
[^runtimeexception-api]: [RuntimeException (Java SE 21 API): class description and constructors](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/RuntimeException.html)
[^error-api]: [Error (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Error.html)
[^vme-api]: [VirtualMachineError (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/VirtualMachineError.html)
[^oome-api]: [OutOfMemoryError (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/OutOfMemoryError.html)
[^npe-api]: [NullPointerException (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/NullPointerException.html)
[^iae-api]: [IllegalArgumentException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/IllegalArgumentException.html)
[^ise-api]: [IllegalStateException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/IllegalStateException.html)
[^nfe-api]: [NumberFormatException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/NumberFormatException.html)
[^arithmeticexception-api]: [ArithmeticException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ArithmeticException.html)
[^aioobe-api]: [ArrayIndexOutOfBoundsException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ArrayIndexOutOfBoundsException.html)
[^integer-parseint]: [Integer.parseInt(String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#parseInt(java.lang.String))
[^autocloseable]: [AutoCloseable (Java SE 21 API): interface description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/AutoCloseable.html)
[^autocloseable-close]: [AutoCloseable.close() (Java SE 21 API): API Note](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/AutoCloseable.html#close())
[^closeable-close]: [Closeable.close() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/Closeable.html#close())
[^uncheckedioexception]: [UncheckedIOException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/UncheckedIOException.html)
[^files-readstring]: [Files.readString(Path) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/Files.html#readString(java.nio.file.Path))
[^files-list]: [Files.list(Path) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/Files.html#list(java.nio.file.Path))
[^stream-map]: [Stream.map(Function) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#map(java.util.function.Function))
[^function-api]: [Function (Java SE 21 API): `apply(T)`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/function/Function.html#apply(T))
[^connectexception]: [ConnectException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/ConnectException.html)
[^sockettimeoutexception]: [SocketTimeoutException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/SocketTimeoutException.html)
[^interruptedexception-api]: [InterruptedException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/InterruptedException.html)
[^thread-sleep]: [Thread.sleep(long) (Java SE 21 API): Throws](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html#sleep(long))
[^threadgroup-uncaught]: [ThreadGroup.uncaughtException(Thread, Throwable) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ThreadGroup.html#uncaughtException(java.lang.Thread,java.lang.Throwable))
[^stacktraceelement-tostring]: [StackTraceElement.toString() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StackTraceElement.html#toString())
[^system-exit]: [System.exit(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html#exit(int))
[^thread-primitive-deprecation]: [Java SE 21: Java Thread Primitive Deprecation, "How do I stop a thread that waits for long periods"](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/doc-files/threadPrimitiveDeprecation.html)
[^tut-definition]: [The Java Tutorials: What Is an Exception? (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/exceptions/definition.html)
[^tut-catchorspecify]: [The Java Tutorials: The Catch or Specify Requirement (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/exceptions/catchOrDeclare.html)
[^tut-catch]: [The Java Tutorials: The catch Blocks, "Catching More Than One Type of Exception" (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/exceptions/catch.html)
[^tut-finally]: [The Java Tutorials: The finally Block (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/exceptions/finally.html)
[^tut-twr]: [The Java Tutorials: The try-with-resources Statement (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/exceptions/tryResourceClose.html)
[^tut-creating]: [The Java Tutorials: Creating Exception Classes (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/exceptions/creating.html)
[^tut-controversy]: [The Java Tutorials: Unchecked Exceptions, The Controversy (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/exceptions/runtime.html)
[^tut-advantages]: [The Java Tutorials: Advantages of Exceptions, "Grouping and Differentiating Error Types" (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/exceptions/advantages.html)
[^jep-358]: [JEP 358: Helpful NullPointerExceptions (JDK 14)](https://openjdk.org/jeps/358)
[^jdk-8233014]: [JDK-8233014: Enable ShowCodeDetailsInExceptionMessages by default (fixed in JDK 15)](https://bugs.openjdk.org/browse/JDK-8233014)
[^java17-npe]: [JDK 17 Tool Specifications: java, Advanced Runtime Options (`-XX:+ShowCodeDetailsInExceptionMessages`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-runtime-options-for-java)
[^java17-tool]: [JDK 17 Tool Specifications: java, Advanced Serviceability Options (`-XX:+HeapDumpOnOutOfMemoryError`) and Advanced Runtime Options (`-XX:OnOutOfMemoryError`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-serviceability-options-for-java)
[^java7-rethrow]: [Java SE 7 technotes: Catching Multiple Exception Types and Rethrowing Exceptions with Improved Type Checking](https://docs.oracle.com/javase/7/docs/technotes/guides/language/catch-multiple.html)
[^jep-213]: [JEP 213: Milling Project Coin (JDK 9), effectively-final variables as try-with-resources resources](https://openjdk.org/jeps/213)
[^jdk17u-globals]: [OpenJDK jdk17u, `globals.hpp`: `OmitStackTraceInFastThrow`, `ShowCodeDetailsInExceptionMessages`, `ExitOnOutOfMemoryError`, `CrashOnOutOfMemoryError`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/globals.hpp)
[^jdk17u-graphkit]: [OpenJDK jdk17u, `graphKit.cpp`: `GraphKit::builtin_throw` (preallocated exceptions for hot throws)](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/opto/graphKit.cpp)
[^spring-rollback]: [Spring Framework Reference: Rolling Back a Declarative Transaction](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/rolling-back.html)
[^kotlin-exceptions]: [Kotlin documentation: Exceptions, "Kotlin treats all exceptions as unchecked"](https://kotlinlang.org/docs/exceptions.html)
[^stripe-errors]: [Stripe API Reference: Errors (error types)](https://docs.stripe.com/api/errors)
[^stripe-idempotency]: [Stripe API Reference: Idempotent requests](https://docs.stripe.com/api/idempotent_requests)
[^owasp-logging]: [OWASP Logging Cheat Sheet, "Data to exclude"](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
[^owasp-error-handling]: [OWASP Error Handling Cheat Sheet, Objective](https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html)
[^cwe-209]: [MITRE CWE-209: Generation of Error Message Containing Sensitive Information](https://cwe.mitre.org/data/definitions/209.html)
[^aws-retries]: [Amazon Builders' Library: Timeouts, retries, and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter)
[^google-style]: [Google Java Style Guide, §6.2 Caught exceptions: not ignored](https://google.github.io/styleguide/javaguide.html#s6.2-caught-exceptions)
[^hejlsberg]: [Bill Venners with Bruce Eckel: The Trouble with Checked Exceptions, a conversation with Anders Hejlsberg, Part II (Artima, 2003)](https://www.artima.com/articles/the-trouble-with-checked-exceptions)
