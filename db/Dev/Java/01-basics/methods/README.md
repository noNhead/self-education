---
id: java.basics.methods
title: "Methods and parameter passing"
lang: en
track: Dev/Java
module: 01-basics
order: 60
level: junior
levels: [junior, middle, senior]
interview_relevance: high
optional: false
outcomes:
  junior:
    - "Write methods with parameters and return values, and choose between static and instance methods"
    - "Explain why Java passes arguments by value, including object references"
    - "Use overloading and varargs"
  middle:
    - "Predict which overloaded method the compiler chooses: widening, boxing, varargs and the most specific method"
    - "Explain what a call does at run time: argument evaluation, frames, local variables and invoke instructions"
    - "Explain recursion, the call stack and StackOverflowError"
  senior:
    - "Spot overload traps in APIs and evolve an overloaded API without surprising its callers"
    - "Diagnose a StackOverflowError in production and choose between changing the code and a larger thread stack"
    - "Explain how the size of a method affects JIT compilation and inlining"
prerequisites:
  - java.basics.variables-and-types
tags: [methods, parameters, pass-by-value, overloading, varargs, recursion, call-stack]
applies_to: "Java SE 17+ (examples run on JDK 17 HotSpot; virtual threads, JDK 21, are noted)"
estimated_minutes: 35
sources:
  - id: jls-17-ch4
    title: "The Java Language Specification, Java SE 17: Chapter 4, Types, Values, and Variables"
    url: https://docs.oracle.com/javase/specs/jls/se17/html/jls-4.html
    tier: 1
  - id: jls-17-ch5
    title: "The Java Language Specification, Java SE 17: Chapter 5, Conversions and Contexts"
    url: https://docs.oracle.com/javase/specs/jls/se17/html/jls-5.html
    tier: 1
  - id: jls-17-ch8
    title: "The Java Language Specification, Java SE 17: Chapter 8, Classes (§8.4 Method Declarations)"
    url: https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html
    tier: 1
  - id: jls-17-ch9
    title: "The Java Language Specification, Java SE 17: Chapter 9, Interfaces (§9.6.4.7 @SafeVarargs)"
    url: https://docs.oracle.com/javase/specs/jls/se17/html/jls-9.html
    tier: 1
  - id: jls-17-ch13
    title: "The Java Language Specification, Java SE 17: Chapter 13, Binary Compatibility"
    url: https://docs.oracle.com/javase/specs/jls/se17/html/jls-13.html
    tier: 1
  - id: jls-17-ch14
    title: "The Java Language Specification, Java SE 17: Chapter 14, Blocks, Statements, and Patterns"
    url: https://docs.oracle.com/javase/specs/jls/se17/html/jls-14.html
    tier: 1
  - id: jls-17-ch15
    title: "The Java Language Specification, Java SE 17: Chapter 15, Expressions (§15.12 Method Invocation Expressions)"
    url: https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html
    tier: 1
  - id: jvms-17-ch2
    title: "The Java Virtual Machine Specification, Java SE 17: Chapter 2, The Structure of the Java Virtual Machine"
    url: https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html
    tier: 1
  - id: jvms-17-ch4
    title: "The Java Virtual Machine Specification, Java SE 17: Chapter 4, The class File Format"
    url: https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-4.html
    tier: 1
  - id: java-tutorial
    title: "The Java Tutorials: Defining Methods; Passing Information to a Method or a Constructor"
    url: https://docs.oracle.com/javase/tutorial/java/javaOO/arguments.html
    tier: 1
  - id: jdk17-tools
    title: "Java Development Kit Version 17 Tool Specifications: java, javap, jcmd"
    url: https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html
    tier: 1
  - id: jdk17-api
    title: "Java SE 17 API: StackOverflowError, VirtualMachineError, Thread, Throwable, List, Collection, Long, String, Arrays, EnumSet"
    url: https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/StackOverflowError.html
    tier: 1
  - id: jep-270
    title: "JEP 270: Reserved Stack Areas for Critical Sections"
    url: https://openjdk.org/jeps/270
    tier: 1
  - id: jep-444
    title: "JEP 444: Virtual Threads"
    url: https://openjdk.org/jeps/444
    tier: 1
  - id: jdk17u-source
    title: "OpenJDK jdk17u HotSpot source: compiler_globals.hpp, compilationPolicy.cpp, globals.hpp, c2_globals.hpp, bytecodeInfo.cpp, c1_GraphBuilder.cpp"
    url: https://github.com/openjdk/jdk17u/tree/master/src/hotspot/share
    tier: 1
  - id: cwe-674
    title: "CWE-674: Uncontrolled Recursion"
    url: https://cwe.mitre.org/data/definitions/674.html
    tier: 1
verification:
  status: verified
  checked_at: 2026-10-26
  checked_by: [verify-content]
---

# Methods and parameter passing

> **Why it matters:** every line of Java you write runs inside a method. A junior needs to declare and call methods and to know what a method can and cannot change in its caller. A middle developer predicts which overload the compiler picks and reads a stack trace. A senior engineer recognises overload traps in APIs, diagnoses a `StackOverflowError` in production and knows why a huge method can stay slow.

## TL;DR

- A method has a result type (or `void`), a name, parameters and a body. Execution must not reach the end of a method with a return type: it leaves through `return value;` or an exception. A `void` method can use a bare `return;`.[^jls-8-4-5][^jls-8-4-7][^jls-14-17]
- A `static` method is called without an object; an instance method is always called on an object, which is `this` inside it.[^jls-8-4-3-2]
- Java passes every argument **by value**: the parameter is a new variable initialized with a copy of the argument's value. For an object, that value is a reference, so the method can change the object but not the caller's variable.[^jls-8-4-1][^jls-4-3-1][^tut-args]
- The compiler chooses among overloads at compile time from the arguments' static types, in three phases: first without boxing and varargs, then with boxing, then with varargs; then it picks the most specific method or reports an ambiguity.[^jls-8-4-9][^jls-15-12-2]
- Every call pushes a frame on the thread's stack; when the stack is too small for the next frame, the JVM throws `StackOverflowError`. Its size is set for the JVM's threads with `-Xss`, or for one thread through the `Thread` constructor.[^jvms-2-5-2][^jvms-2-6][^java-xss][^thread-stacksize]
- HotSpot does not JIT-compile methods larger than 8000 bytes of bytecode by default, and its size limits for inlining are 35 bytes of bytecode, or 325 for frequently called callees in C2 on x86 and x64.[^huge-method][^java-jit-inline]

## Junior: declaring, calling and passing arguments

### Declaring and calling a method

A method declares executable code that can be invoked, passing values as arguments.[^jls-8-4] Its declaration has modifiers (such as `static`), a result (a return type, or `void` when it returns no value), a name, a list of parameters in parentheses, and a body.[^jls-8-4][^jls-8-4-5]

```java title="Fees.java"
public class Fees {
    static long feeCents(long amountCents, int basisPoints) {
        return amountCents * basisPoints / 10_000;
    }

    static void printReceipt(String payee, long amountCents) {
        if (amountCents <= 0) {
            System.out.println("nothing to pay");
            return;
        }
        long fee = feeCents(amountCents, 150);
        System.out.println(payee + ": " + amountCents + " + fee " + fee);
    }

    public static void main(String[] args) {
        printReceipt("ACME", 20_000);
        printReceipt("ACME", 0);
        System.out.println(feeCents(999, 150));
    }
}
```

Output:

```text
ACME: 20000 + fee 300
nothing to pay
14
```

`feeCents` returns a `long`. `return` hands control back to the caller, and with an expression its value becomes the value of the call.[^jls-14-17] A method with a return type must not be able to "fall off the end" of its body: if execution can reach the end, the code does not compile, so the method leaves through `return` with a value or by throwing an exception.[^jls-8-4-7] `printReceipt` is `void`: it may use `return;` without a value to stop early, and `return` with a value is a compile-time error there.[^jls-14-17]

### Parameters and arguments

**Parameters** are the variables in the declaration (`amountCents`, `basisPoints`); **arguments** are the values you pass in a call (`999`, `150`). The arguments must match the parameters in type and order.[^tut-args]

- Each call creates new parameter variables, initialized with the argument values; they cease to exist when the method body finishes.[^jls-4-12-3]
- Two parameters of one method cannot have the same name.[^jls-8-4-1]
- A parameter declared `final` cannot be assigned in the body.[^jls-8-4-1]
- Arguments are evaluated from left to right, each one fully before the next.[^jls-15-7-4]

### Static and instance methods

A method declared `static` is a **class method**: it is called without reference to any object, and `this` cannot be used inside it. A method without `static` is an **instance method**: it is always called on an object, which `this` refers to while the method runs.[^jls-8-4-3-2]

```java title="Account.java"
public class Account {
    private long balanceCents;

    void deposit(long amountCents) {
        balanceCents += amountCents;
    }

    long balance() {
        return balanceCents;
    }

    static Account withBalance(long cents) {
        Account account = new Account();
        account.deposit(cents);
        return account;
    }

    public static void main(String[] args) {
        Account a = withBalance(500);
        Account b = withBalance(100);
        a.deposit(250);
        System.out.println(a.balance() + " " + b.balance());
    }
}
```

Output:

```text
750 100
```

`deposit` and `balance` work on the state of one particular account, so they are instance methods: `a.deposit(250)` changes `a` and not `b`. `withBalance` needs no existing account, so it is `static` and called by its name (or as `Account.withBalance`). A method that does not use `this`, `super` or the instance fields and instance methods of its class can usually be declared `static`.[^jls-8-4-3-2] Objects, fields and constructors are the topic of [Classes and objects](../../02-oop/classes-and-objects/).

### Java passes arguments by value

When a method is invoked, the values of the argument expressions initialize newly created parameter variables.[^jls-8-4-1] So a method works on **copies of the values**, never on the caller's variables. The Java Tutorials state it for both kinds of types: primitive arguments are passed by value, and reference arguments are *also* passed by value.[^tut-args]

The value of a variable of a reference type is a reference, a pointer to an object (or `null`).[^jls-4-3-1] Copying it gives the method a second reference **to the same object**. If two variables refer to the same object, a change made through one of them is visible through the other.[^jls-4-3-1-state]

```java title="PassByValue.java"
public class PassByValue {
    static class Account {
        long balance;
        Account(long balance) { this.balance = balance; }
    }

    static void addBonus(long balance) {
        balance += 100;
    }

    static void addBonus(Account account) {
        account.balance += 100;
    }

    static void replace(Account account) {
        account = new Account(0);
        account.balance = 999;
    }

    public static void main(String[] args) {
        long cash = 500;
        addBonus(cash);
        Account acct = new Account(500);
        addBonus(acct);
        replace(acct);
        System.out.println(cash + " " + acct.balance);
    }
}
```

Output:

```text
500 600
```

Three calls, three results:

- `addBonus(cash)` adds 100 to its own copy of the `long`; `cash` stays 500.
- `addBonus(acct)` gets a copy of the reference and changes the object both references point to: the balance becomes 600.
- `replace(acct)` assigns a new object to its parameter. That changes only the parameter, so `acct` still refers to the first account, and the new account with 999 is lost when the method returns.[^tut-args]

The diagram shows the moment just before `replace` returns: `acct` in `main` and the parameter `account` were copies of one reference, and the assignment pointed only the parameter at a new object.[^jls-8-4-1][^jls-4-3-1]

```mermaid
flowchart LR
  acct["acct, a variable in main"] -->|"refers to"| first["Account, balance 600"]
  param["account, the parameter of replace"] -.->|"referred to before the assignment"| first
  param -->|"refers to after the assignment"| second["new Account, balance 999"]
```

The classic interview test of this rule is a `swap` method. It cannot work in Java, because it swaps only its own copies:[^jls-8-4-1]

```java title="Swap.java"
public class Swap {
    static void swap(String a, String b) {
        String tmp = a;
        a = b;
        b = tmp;
        System.out.println("inside:  " + a + " " + b);
    }

    public static void main(String[] args) {
        String from = "ACC-1";
        String to = "ACC-2";
        swap(from, to);
        System.out.println("outside: " + from + " " + to);
    }
}
```

Output:

```text
inside:  ACC-2 ACC-1
outside: ACC-1 ACC-2
```

A method can return a value and change the state of mutable objects it receives (fields, array elements), but never which object or value the caller's variables hold.[^jls-8-4-1][^tut-args]

### Overloading

Two methods of a class with the same name but different parameter types **overload** the name.[^jls-8-4-9] The **signature** of a method is its name and its parameter types; the return type is not part of it, so two methods that differ only in the return type cannot be declared in one class.[^jls-8-4-2][^tut-methods]

```java title="Money.java"
public class Money {
    static String format(long cents) {
        return format(cents, "EUR");
    }

    static String format(long cents, String currency) {
        return cents / 100 + "." + String.format("%02d", cents % 100) + " " + currency;
    }

    static String format(double amount) {
        return "approx. " + amount;
    }

    public static void main(String[] args) {
        System.out.println(format(1999));
        System.out.println(format(1999, "USD"));
        System.out.println(format(19.99));
    }
}
```

Output:

```text
19.99 EUR
19.99 USD
approx. 19.99
```

The compiler picks the method from the number and the compile-time types of the arguments.[^jls-8-4-9] Here the short overload fills in a default and delegates to the full one. The Java Tutorials advise using overloading sparingly, because it can make code much less readable;[^tut-methods] the middle part of this lesson shows how the choice is made when several overloads fit.

### Varargs

The last parameter of a method can be a **variable arity parameter** (varargs), written with an ellipsis: `long... amounts`. Only one is allowed, and only in the last position. Inside the method its type is an array (`long[]`).[^jls-8-4-1]

```java title="Total.java"
public class Total {
    static long total(long... amounts) {
        long sum = 0;
        for (long amount : amounts) {
            sum += amount;
        }
        return sum;
    }

    public static void main(String[] args) {
        System.out.println(total());
        System.out.println(total(100, 250, 50));
        long[] batch = {10, 20};
        System.out.println(total(batch));
    }
}
```

Output:

```text
0
400
30
```

The caller can pass any number of arguments, including none, and the compiler puts them into a new array; or the caller can pass an array directly.[^jls-15-12-4-2][^tut-args] The Java Tutorials name the printing methods, such as `System.out.printf(String format, Object... args)`, as where you will most commonly see varargs.[^tut-args]

### Recursion and the call stack

A method that calls itself is **recursive**. It needs a **base case** that returns without calling itself again; otherwise it keeps calling itself until the stack runs out:

```java title="Recursion.java"
public class Recursion {
    static long factorial(int n) {
        if (n <= 1) {
            return 1;              // base case: stops the recursion
        }
        return n * factorial(n - 1);
    }

    static long broken(int n) {
        return n * broken(n - 1);  // no base case
    }

    public static void main(String[] args) {
        System.out.println(factorial(5));
        try {
            broken(5);
        } catch (StackOverflowError e) {
            System.out.println("caught " + e.getClass().getName());
        }
    }
}
```

Output:

```text
120
caught java.lang.StackOverflowError
```

Why an error and not an endless loop: each thread has its own **stack**, and every method call creates a new **frame** on it, which holds that call's local variables and partial results. The frame is destroyed when the call completes, normally or by an exception.[^jvms-2-5-2][^jvms-2-6] `broken` keeps adding frames, and when the computation needs a larger stack than is permitted, the JVM throws `StackOverflowError`,[^jvms-2-5-2] which the API describes as thrown "because an application recurses too deeply".[^soe] Catching it here only keeps the demo short; the senior part explains why production code should not.

A stack trace is a snapshot of that stack. Its first line after the message is the top of the stack, the last method invoked; the last line is the first one.[^throwable-trace]

```java title="CallStack.java"
public class CallStack {
    static void validate(long amountCents) {
        if (amountCents <= 0) {
            throw new IllegalArgumentException("amount must be positive");
        }
    }

    static void pay(String payee, long amountCents) {
        validate(amountCents);
        System.out.println("paid " + payee);
    }

    public static void main(String[] args) {
        pay("ACME", 100);
        pay("ACME", -5);
    }
}
```

Output (the program ends with the uncaught exception):

```text
paid ACME
Exception in thread "main" java.lang.IllegalArgumentException: amount must be positive
	at CallStack.validate(CallStack.java:4)
	at CallStack.pay(CallStack.java:9)
	at CallStack.main(CallStack.java:15)
```

The diagram shows the stack at the moment of the `throw`: three frames, with the current one, `validate`, on top, and each frame waiting for the one above it to complete.[^jvms-2-6][^throwable-trace]

```mermaid
flowchart TB
  v["validate(-5): current frame"] -->|"called by"| p["pay(ACME, -5)"]
  p -->|"called by"| m["main(args)"]
```

## Middle: how the compiler picks a method and what a call does

### Overload resolution in three phases

To choose the method for a call, the compiler looks for applicable methods at compile time, in three phases kept for compatibility with code written before Java SE 5.0:[^jls-15-12-2]

1. **Strict invocation:** no boxing or unboxing and no varargs. Only identity conversions and widening (primitive `int → long`, reference `String → Object`) are allowed.[^jls-15-12-2][^jls-5-3]
2. **Loose invocation:** boxing and unboxing are allowed too, but still no varargs.[^jls-15-12-2][^jls-5-3]
3. **Variable arity invocation:** varargs together with boxing and unboxing.[^jls-15-12-2]

A later phase runs only if the earlier one found no applicable method, so a method is never chosen through varargs if a fixed-arity method fits.[^jls-15-12-2] Within the phase that found candidates, the compiler chooses the **most specific** method; if there is none, the call is ambiguous, a compile-time error.[^jls-15-12-2][^jls-15-12-2-5] The diagram shows that order.[^jls-15-12-2][^jls-15-12-2-5]

```mermaid
flowchart TD
  p1["Phase 1: strict, widening only"] -->|"none applicable"| p2["Phase 2: loose, adds boxing"]
  p2 -->|"none applicable"| p3["Phase 3: varargs"]
  p1 -->|"found"| ms["Choose the most specific method"]
  p2 -->|"found"| ms
  p3 -->|"found"| ms
  ms -->|"no single most specific"| amb["Compile-time error: ambiguous"]
```

```java title="Resolution.java"
public class Resolution {
    static String a(long x)     { return "a(long)"; }
    static String a(Integer x)  { return "a(Integer)"; }

    static String b(Object x)   { return "b(Object)"; }
    static String b(int... x)   { return "b(int...)"; }

    static String c(long... x)  { return "c(long...)"; }

    static String d(Object x)   { return "d(Object)"; }
    static String d(String x)   { return "d(String)"; }

    public static void main(String[] args) {
        int n = 7;
        System.out.println(a(n));     // phase 1: widening int -> long
        System.out.println(b(n));     // phase 2: boxing int -> Integer -> Object
        System.out.println(c(n));     // phase 3: varargs
        System.out.println(d(null));  // most specific: String <: Object
        Object o = "EUR";
        System.out.println(d(o));     // static type Object
    }
}
```

Output:

```text
a(long)
b(Object)
c(long...)
d(String)
d(Object)
```

- `a(n)`: widening `int → long` is allowed in phase 1, boxing to `Integer` is not, so **widening beats boxing**.[^jls-15-12-2][^jls-5-3]
- `b(n)`: phase 1 finds nothing: `int` is not an `Object` without boxing, and in phase 1 `b(int...)` is treated as `b(int[])`, which an `int` is not. Phase 2 boxes `7` to `Integer`, which widens to `Object`. Varargs is never reached.[^jls-5-3][^jls-15-12-2]
- `c(n)`: only phase 3 can apply `long...` to one `int`.[^jls-15-12-2]
- `d(null)`: `null` fits both; `String` is a subtype of `Object`, so `d(String)` is more specific.[^jls-15-12-2-5] Primitive types have a subtype order too (`int <: long <: float <: double`), which is why `format(1999)` in `Money.java` chose `format(long)` over `format(double)`.[^jls-4-10-1][^jls-15-12-2-5]
- `d(o)`: the compiler uses only the compile-time type `Object`; the object being a `String` at run time does not matter.[^jls-8-4-9]

### Ambiguity and other compile-time errors

When two candidates are each better for a different argument, neither is most specific:[^jls-15-12-2-5]

<!-- snippet -->
```java
static void transfer(Integer amount, long fee) { }
static void transfer(long amount, Integer fee) { }
// ...
transfer(100, 2);
```

JDK 17 `javac` reports:

```text
Ambiguous.java:6: error: reference to transfer is ambiguous
        transfer(100, 2);
        ^
  both method transfer(Integer,long) in Ambiguous and method transfer(long,Integer) in Ambiguous match
```

The same happens with `log(null)` when `log(String)` and `log(Integer)` exist, because neither type is a subtype of the other.[^jls-15-12-2-5]

Two more rules surprise people:

- **No narrowing of constants in calls.** `byte b = 3;` compiles, because an assignment narrows an integer constant that fits. For a method `setRetries(byte retries)`, the call `setRetries(3)` does not: invocation contexts do not include that narrowing, and `javac` reports `incompatible types: possible lossy conversion from int to byte`.[^jls-5-3]
- **Generic parameter types do not make overloads.** Methods with the same name in one class must have different erasures,[^jls-8-4-8-3] so `save(List<String>)` and `save(List<Long>)` cannot both be declared: `javac` reports `name clash: save(List<Long>) and save(List<String>) have the same erasure`.

### Overloading is decided at compile time

The compile-time types of the arguments decide which signature is called; for an instance method, the code that runs for that signature is then found at run time by dynamic method lookup.[^jls-8-4-9] So overloading (choice by argument types, at compile time) and overriding (choice by the object's class, at run time) are two different mechanisms. Overriding and dynamic dispatch are covered in [Inheritance and polymorphism](../../02-oop/inheritance-and-polymorphism/).

The compiled call records the full descriptor of the chosen method, its signature plus return type, which is what the JVM uses at run time.[^jls-15-12-2] The senior part shows a production consequence.

### Varargs edge cases

A varargs call is compiled as if the extra arguments were written as `new T[] { … }`, except when exactly one argument is given in the varargs position and it is assignable to `T[]`: then it is passed as the array itself.[^jls-15-12-4-2] That rule explains `null`:

```java title="VarargsEdges.java"
public class VarargsEdges {
    static String count(String... ids) {
        return ids == null ? "ids is null" : ids.length + " ids";
    }

    public static void main(String[] args) {
        System.out.println(count());
        System.out.println(count("A", "B"));
        System.out.println(count(new String[] {"A", "B", "C"}));
        System.out.println(count((String) null));
        System.out.println(count((String[]) null));
    }
}
```

Output:

```text
0 ids
2 ids
3 ids
1 ids
ids is null
```

`(String) null` is one element, wrapped in a new array; `(String[]) null` is the array itself, so the method receives `null` and must handle it.[^jls-15-12-4-2] For an uncast `count(null)`, JDK 17 `javac` passes `null` as the array and warns `non-varargs call of varargs method with inexact argument type for last parameter`.

Two more facts about varargs:

- Adding a varargs overload can change existing calls. The JLS's own example: declaring `m(Object...)` next to `m(Object)` means `m(null)` no longer calls `m(Object)`, because in phase 1 the varargs method is treated as `m(Object[])`, which is more specific.[^jls-15-12-2]
- With a generic element type (`T...`, `List<String>...`), the compiler warns about possible **heap pollution**. `@SafeVarargs` is the method author's assertion that the method body handles the array safely, and it suppresses these warnings at the declaration and at the calls.[^jls-8-4-1][^jls-9-6-4-7]

### What a call does at run time

At run time a call has five steps: compute the target reference (for an instance method), evaluate the arguments, check accessibility, locate the method to run, then create a new **activation frame** and transfer control.[^jls-15-12-4] The frame holds the target reference and the argument values, which become the method's parameter variables and `this`.[^jls-15-12-4-5]

The JVM Specification describes the frame concretely. Each frame has an array of **local variables** and an **operand stack**, whose sizes are computed at compile time and stored with the method's code.[^jvms-2-6] Parameters are passed in local variables: for a static method they start at local variable 0; for an instance method, local variable 0 holds `this` and the parameters start at 1. A `long` or `double` takes two local variables.[^jvms-2-6-1] The caller pushes the arguments on its operand stack, and the result comes back on it.[^jvms-2-6-2]

```java title="Calls.java"
public class Calls {
    private long balance;

    static long fee(long amount, int bps) {
        return amount * bps / 10_000;
    }

    void deposit(long amount) {
        balance += amount;
    }

    public static void main(String[] args) {
        Calls account = new Calls();
        account.deposit(fee(20_000, 150));
        System.out.println(account.balance);
    }
}
```

It prints `300`. `javap -c -p Calls` disassembles the bytecode of every method, private ones included;[^javap] the JDK 17 output, shortened to the three methods:

```text
  static long fee(long, int);
    Code:
       0: lload_0
       1: iload_2
       2: i2l
       3: lmul
       4: ldc2_w        #7                  // long 10000l
       7: ldiv
       8: lreturn

  void deposit(long);
    Code:
       0: aload_0
       1: dup
       2: getfield      #9                  // Field balance:J
       5: lload_1
       6: ladd
       7: putfield      #9                  // Field balance:J
      10: return

  public static void main(java.lang.String[]);
    Code:
       0: new           #10                 // class Calls
       3: dup
       4: invokespecial #15                 // Method "<init>":()V
       7: astore_1
       8: aload_1
       9: ldc2_w        #16                 // long 20000l
      12: sipush        150
      15: invokestatic  #18                 // Method fee:(JI)J
      18: invokevirtual #22                 // Method deposit:(J)V
      21: getstatic     #26                 // Field java/lang/System.out:Ljava/io/PrintStream;
      24: aload_1
      25: getfield      #9                  // Field balance:J
      28: invokevirtual #32                 // Method java/io/PrintStream.println:(J)V
      31: return
```

Read it with the rules above:

- In the static `fee`, `amount` is in locals 0–1 (`lload_0`) and `bps` in local 2 (`iload_2`).
- In the instance method `deposit`, local 0 is `this` (`aload_0`) and `amount` is in locals 1–2 (`lload_1`).
- `main` pushes the target `account` and the two arguments, then calls `fee` with `invokestatic` and `deposit` with `invokevirtual`, the instruction that dispatches on the object's run-time class.[^jvms-2-11-8] `(JI)J` is the method descriptor: parameters `long, int`, result `long`.

A static method called through a variable does not use the object at all. The variable is evaluated and its value is discarded, so it is not even checked for `null`:[^jls-15-12-4-1] with `static String currency()` in class `Pricing`, `Pricing p = null; p.currency()` returns `"EUR"` on JDK 17 without an exception. `javac -Xlint:static` warns about such calls; write `Pricing.currency()` instead.

### How deep recursion can go

How many frames fit on the stack is not a fixed number. The JVM Specification lets stacks have a fixed size or grow dynamically, and lets implementations let the user control the size;[^jvms-2-5-2] the size of a frame depends on the implementation.[^jvms-2-6] On HotSpot the thread stack size is set with `-Xss` (more in the senior part).[^java-xss]

Rewriting a method in tail-recursive form did not help on HotSpot 17 in this test: the recursive call is the last thing the method does, and it still overflows.

```java title="TailCall.java"
public class TailCall {
    static long sumTo(long n, long acc) {
        if (n == 0) {
            return acc;
        }
        return sumTo(n - 1, acc + n);   // a tail call: nothing left to do after it
    }

    public static void main(String[] args) {
        System.out.println(sumTo(1_000, 0));
        try {
            System.out.println(sumTo(10_000_000, 0));
        } catch (StackOverflowError e) {
            System.out.println("10 million: " + e);
        }
    }
}
```

Output on JDK 17 (also with `-Xss64m`):

```text
500500
10 million: java.lang.StackOverflowError
```

So in Java, recursion fits problems whose depth is small and bounded, as in a balanced tree; when the depth grows with the input, a loop avoids the limit.

## Senior: methods in production

### Overload traps in widely used APIs

Overload resolution looks only at static types and prefers widening to boxing,[^jls-15-12-2] and that explains the surprises in this program:

```java title="ApiSurprises.java"
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Set;

public class ApiSurprises {
    public static void main(String[] args) {
        List<Integer> retryCodes = new ArrayList<>(List.of(500, 1, 503));
        retryCodes.remove(1);                    // remove(int index)
        System.out.println(retryCodes);
        retryCodes.remove(Integer.valueOf(500)); // remove(Object o)
        System.out.println(retryCodes);

        Set<Long> blockedIds = Set.of(42L);
        int id = 42;
        System.out.println(blockedIds.contains(id));        // boxed to Integer
        System.out.println(blockedIds.contains((long) id)); // boxed to Long

        int[] amounts = {100, 200};
        System.out.println(Arrays.asList(amounts).size());  // List<int[]>
    }
}
```

Output:

```text
[500, 503]
[503]
false
true
1
```

- `List` has `remove(int index)` and `remove(Object o)`.[^list-remove] For `remove(1)`, `remove(int)` applies in phase 1, so the element at **index** 1 goes, not the value 1.
- `contains` takes an `Object`, so `contains(id)` compiles: `id` is boxed to an `Integer`. `contains` compares with `equals`,[^collection-contains] and `Long.equals` is `true` only for a `Long` argument,[^long-equals] so the answer is `false` for a blocked id. `javac` compiles it without a warning, and the block-list check silently lets the id through.
- `Arrays.asList(T... a)` returns a `List<T>`,[^arrays-aslist] and type arguments are reference types, never `int`.[^jls-4-5-1] An array is an object,[^jls-4-3-1] so `T` is `int[]` and the list has one element: the array.

`String.valueOf` has the overloads `valueOf(Object)`, which returns `"null"` for `null`, and `valueOf(char[])`.[^string-valueof] For `String.valueOf(null)`, both apply and `char[]` is more specific than `Object`, so the compiler picks `valueOf(char[])`;[^jls-15-12-2-5] on JDK 17 it throws:

```text
Exception in thread "main" java.lang.NullPointerException: Cannot read the array length because "value" is null
```

The same happens when the argument is a variable of type `char[]` that holds `null`. Each trap is removed by making the intended type explicit at the call (`(long) id`, `Integer.valueOf(500)`, `(Object) null`). In your own APIs, overloads whose parameter types are related by boxing or subtyping set the same trap; different names (`removeAt`, `removeValue`) do not.

### Evolving an overloaded API

Adding an overload to a library is binary compatible, but it can change behaviour at the next **recompilation** of a caller. The JLS explains why: the signature for each call was determined when the caller was compiled, so existing binaries keep calling the old method even if the new one is more specific, and no overload resolution happens at run time.[^jls-13-4-23]

<!-- snippet -->
```java
// Audit v1: public static String record(Object event) { return "record(Object)"; }
// Audit v2 adds:  public static String record(String event) { return "record(String)"; }
// Client: System.out.println(Audit.record("payment accepted"));
```

On JDK 17, compiling `Client` against v1 and then running it against v1, against v2, and again after recompiling it against v2:

```text
record(Object)
record(Object)
record(String)
```

The same client calls a different method after a routine rebuild, with no change to its own code. A new overload can also break the next build with an ambiguity error that old binaries never see.[^jls-13-4-23] So for a widely used API, a new overload whose parameter types are related to an existing one (by subtyping, boxing or varargs) is a behaviour change for callers at their next build; a method with a new name is not.

### StackOverflowError in production

Uncontrolled recursion is a catalogued weakness, CWE-674: the program does not control the amount of recursion and consumes excessive resources, such as the program stack.[^cwe-674] In a service it can take shapes such as:

- **Depth driven by input:** recursion over nested data from a request (JSON, XML, a tree of categories, a chain of linked records). The input decides whether a thread overflows.
- **Accidental cycles:** `toString`, `equals` or `hashCode` that follow references both ways, for example a customer that prints its orders and orders that print their customer (see [equals, hashCode and toString](../../02-oop/equals-hashcode-tostring/)).

```java title="Cycle.java"
import java.util.ArrayList;
import java.util.List;

public class Cycle {
    static class Customer {
        final List<Order> orders = new ArrayList<>();
        public String toString() { return "Customer" + orders; }
    }

    static class Order {
        Customer customer;
        public String toString() { return "Order(" + customer + ")"; }
    }

    public static void main(String[] args) {
        Customer customer = new Customer();
        Order order = new Order();
        order.customer = customer;
        customer.orders.add(order);
        try {
            System.out.println(customer);
        } catch (StackOverflowError e) {
            StackTraceElement[] trace = e.getStackTrace();
            boolean hasMain = false;
            for (StackTraceElement frame : trace) {
                hasMain |= frame.getMethodName().equals("main");
            }
            System.out.println(e + ", " + trace.length + " frames, main in trace: " + hasMain);
        }
    }
}
```

Output on JDK 17:

```text
java.lang.StackOverflowError, 1024 frames, main in trace: false
```

**The trace is cut.** HotSpot records at most `MaxJavaStackTraceDepth` frames per exception, 1024 by default (0 means all).[^max-trace-depth] The 1024 frames are the top of the stack: the repeating cycle, here `Customer.toString` and `Order.toString` with the concatenation helpers between them. The frame that started it (`main` here, a controller or consumer in a service) is not in the log. To find the cause, look for the methods that repeat in the trace; to see the entry point, reproduce with `-XX:MaxJavaStackTraceDepth=0`, which in this program gives a trace of about 5,000 frames that includes `main`. For a thread that is deep in recursion right now, `jcmd <pid> Thread.print` prints every thread with its stack trace.[^jcmd]

**Do not catch it and carry on.** `StackOverflowError` is a `VirtualMachineError`, the class for a JVM that "is broken or has run out of resources necessary for it to continue operating".[^vme] JEP 270 explains the concrete danger: the error can be thrown in the middle of a sequence of modifications, leaving a data structure in an inconsistent state; HotSpot checks the stack size when a method is invoked, so a method that has started changing shared state can fail when it calls the next method. JEP 270 (JDK 9) reserves stack space only for critical sections in privileged JDK code that are annotated for it, such as in `ReentrantLock`, and explicitly does not aim to protect other code.[^jep270] After a `StackOverflowError` in application code, the safe assumptions are that the request failed and that any state it was changing may be corrupt.

**Fix the code, then size the stack.** The causes above are fixed in code: cap the nesting depth you accept from input, break reference cycles in `toString`/`equals`/`hashCode`, or turn deep recursion into a loop (next section). A larger stack only moves the limit, so it fits work whose depth is legitimately large and known.

### Thread stack size: -Xss and per-thread stacks

`-Xss` sets the thread stack size; the default is 1024 KB on Linux/x64 and macOS and depends on virtual memory on Windows.[^java-xss] `-XX:ThreadStackSize` is a similar option that takes the size in kilobytes.[^java-threadstacksize] It is one setting for the JVM's threads, not for one thread: in one test on JDK 17, a new `Thread` created without a stack size recursed about 9,500 frames deep with `-Xss512k` and about 101,000 with `-Xss4m`. Raising it for one deep call path therefore raises the stack of the other threads too.

For one thread that needs a deep stack, `Thread` has a constructor with a `stackSize` parameter, "the approximate number of bytes of address space" for its stack. Its documentation is explicit about the trade-off and its limits: on some platforms a higher value allows deeper recursion before `StackOverflowError`, a lower value may allow more threads before `OutOfMemoryError`, the JVM may treat the value as a suggestion, round it, or ignore it, and the effect is highly platform dependent.[^thread-stacksize]

```java title="Depth.java"
public class Depth {
    static int depth;

    static void dive() {
        depth++;
        dive();
    }

    static int measure(long stackSizeBytes) throws InterruptedException {
        depth = 0;
        Thread worker = new Thread(null, () -> {
            try {
                dive();
            } catch (StackOverflowError e) {
                // depth now holds the number of frames that fitted
            }
        }, "worker", stackSizeBytes);
        worker.start();
        worker.join();
        return depth;
    }

    public static void main(String[] args) throws InterruptedException {
        System.out.println("512 KB: " + measure(512 * 1024));
        System.out.println("8 MB:   " + measure(8 * 1024 * 1024));
    }
}
```

One run on JDK 17, Windows x64:

```text
512 KB: 10074
8 MB:   208518
```

The numbers change from run to run (another run gave 10437 and 208490, a third 10331 and 521314), and with `-Xint`, which runs everything in the interpreter,[^java-xint] one run reached only 5412 and 94786. Because the depth differs between runs and between interpreted and compiled code, a depth limit measured in a test is an estimate, not a guarantee.

**Virtual threads** (final in JDK 21) keep their stacks in the garbage-collected heap as stack chunk objects that grow and shrink, up to the configured platform thread stack size. JEP 444 notes a limitation: G1 does not support humongous stack chunks, so a virtual thread whose stack reaches half the G1 region size, which can be as small as 512 KB, might get a `StackOverflowError`.[^jep444]

### Turning recursion into a loop

Recursion over a tree or a chain can be rewritten as a loop with an explicit stack, a `Deque`. The `Deque` is an object, allocated on the heap like every object,[^jvms-2-5-3] so the depth is limited by heap memory instead of the thread stack:

```java title="Iterative.java"
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;

public class Iterative {
    record Node(long amount, List<Node> children) {}

    static long sumRecursive(Node node) {
        long sum = node.amount();
        for (Node child : node.children()) {
            sum += sumRecursive(child);
        }
        return sum;
    }

    static long sumIterative(Node root) {
        long sum = 0;
        Deque<Node> pending = new ArrayDeque<>();
        pending.push(root);
        while (!pending.isEmpty()) {
            Node node = pending.pop();
            sum += node.amount();
            node.children().forEach(pending::push);
        }
        return sum;
    }

    public static void main(String[] args) {
        Node root = new Node(1, new ArrayList<>());
        Node last = root;
        for (int i = 0; i < 1_000_000; i++) {
            Node next = new Node(1, new ArrayList<>());
            last.children().add(next);
            last = next;
        }
        System.out.println(sumIterative(root));
        try {
            System.out.println(sumRecursive(root));
        } catch (StackOverflowError e) {
            System.out.println("recursive: " + e);
        }
    }
}
```

Output on JDK 17 with the default stack:

```text
1000001
recursive: java.lang.StackOverflowError
```

The iterative version visits a million nested nodes; the recursive one overflows on the same data. Stacks, queues and their uses are covered in [Stacks, queues and heaps](../../04-algorithms/stacks-queues-heaps/).

### Method size and the JIT

How you split code into methods affects how HotSpot compiles it. The details belong to [JIT optimizations](../../09-jvm/jit-optimizations/); the facts that matter when you write methods:

- **Small methods are inlined.** Inlining is on by default "to increase performance" (`-XX:+Inline`).[^java-jit-inline] C2 inlines a callee of up to 35 bytes of bytecode (`MaxInlineSize`), and a frequently called one up to `FreqInlineSize`, whose default depends on the platform: 325 bytes on x86 and x64 in JDK 17.[^java-jit-inline][^c2-inline] C1 has its own limit of 35 bytes.[^java-jit-inline] C2 inlines at most 15 levels of nested calls (`MaxInlineLevel`).[^c2-inline] So a getter or a short helper called from hot code is usually inlined into its caller.
- **You can see the decisions.** `-XX:+PrintInlining` is a diagnostic option, unlocked with `-XX:+UnlockDiagnosticVMOptions`.[^java-diag][^print-inlining] For a hot method calling a 10-byte and a 402-byte method, JDK 17 printed lines such as:

  ```text
  @ 1   Inline::small (10 bytes)   inline (hot)
  @ 5   Inline::medium (402 bytes)   callee is too large
  @ 5   Inline::medium (402 bytes)   hot method too big
  ```

  "callee is too large" comes from C1 and "hot method too big" from C2, each rejecting a callee above its size limit.[^c1-inline][^c2-inline]
- **Huge methods are not compiled at all.** With the default `-XX:+DontCompileHugeMethods`, HotSpot does not compile methods larger than `HugeMethodLimit`, 8000 bytes of bytecode.[^huge-method] A generated method of 9002 bytes, called 20,000 times on JDK 17, produced no `-XX:+PrintCompilation` line at all; with `-XX:-DontCompileHugeMethods` it was compiled at levels 3 and 4. Code generators (parsers, rule engines, mappers) and hand-written "god methods" can stay in the interpreter for the life of the process, which looks like one endpoint that never gets fast.
- **Hard limits of the class file.** A method's bytecode must be shorter than 65536 bytes,[^jvms-4-7-3] and its parameters may take at most 255 slots, where `this` takes one and each `long` or `double` takes two.[^jvms-4-3-3] JDK 17 `javac` rejects code over these limits with `code too large` and `too many parameters`; a static method with 255 `int` parameters compiles, an instance method with the same parameters does not.
- **Varargs allocate.** A call that passes separate arguments to a varargs parameter is evaluated as if it created a new array, `new T[] { … }`.[^jls-15-12-4-2] `EnumSet.of`, for example, has fixed-arity overloads for one to five elements and documents its varargs version as likely to run slower than them.[^enumset-of]

## Common mistakes and misconceptions

- **"Java passes objects by reference."** It passes references by value: the method gets a copy of the reference. It can change the object, but assigning to the parameter never changes the caller's variable.[^jls-8-4-1][^tut-args]
- **"A swap method can exchange two of the caller's variables."** It exchanges only its own copies.[^jls-8-4-1]
- **"`count++` on an `Integer` parameter changes the caller's counter."** `count++` unboxes, adds 1, boxes and stores the new value in the parameter variable, which is the method's own copy.[^jls-15-14-2][^jls-8-4-1] A change to an array element or an object field, by contrast, is visible to the caller.[^jls-4-3-1-state]
- **"Methods can be overloaded by return type."** The return type is not part of the signature.[^jls-8-4-2][^tut-methods]
- **"The overload is chosen from the object's type at run time."** It is chosen at compile time from the static types of the arguments; only overriding uses the run-time class.[^jls-8-4-9]
- **"Boxing comes before widening."** Phase 1 allows widening but not boxing, so `m(long)` beats `m(Integer)` for an `int`.[^jls-15-12-2]
- **"`setRetries(3)` works for a `byte` parameter, like `byte b = 3`."** Invocation contexts do not narrow constants.[^jls-5-3]
- **"A varargs parameter never receives `null`."** `m((String[]) null)` passes `null` as the array.[^jls-15-12-4-2]
- **"Catching `StackOverflowError` makes the code safe."** The error can interrupt a method halfway through changing state; JEP 270 protects only annotated critical sections in privileged JDK code.[^jep270]
- **"The stack trace shows where the recursion started."** HotSpot keeps 1024 frames by default, the top of the stack.[^max-trace-depth]
- **"Many small methods are slow."** HotSpot inlines small and hot callees; very large methods are the problem, because they are not inlined or not compiled at all.[^java-jit-inline][^huge-method]

## In interviews

### Junior

- Is Java pass-by-value or pass-by-reference? Prove it with an example.
- What is the difference between a static method and an instance method? When would you make a method static?
- What is method overloading? Can two methods differ only in their return type?
- What is varargs, and what type does the parameter have inside the method?
- What causes a `StackOverflowError`?

### Middle

- Given `m(long)`, `m(Integer)` and `m(int...)`, which one does `m(5)` call, and why?
- What happens with `m(null)` when there are `m(String)` and `m(Object)`? And `m(String)` and `m(Integer)`?
- What is the difference between overloading and overriding, in terms of when the decision is made?
- What does the JVM do when a method is called? Where do the arguments and `this` go?
- Does rewriting a recursive method in tail-recursive form avoid `StackOverflowError` on HotSpot?

### Senior

- `list.remove(1)` on a `List<Integer>` removed the wrong element, and `set.contains(id)` on a `Set<Long>` returns `false` for an id that is in the set. Explain both and how you would prevent this class of bug.
- You add an overload to a shared library. What can change for existing clients, and when?
- A service logs `StackOverflowError` with 1024 repeated frames. How do you find the cause, and what do you change?
- Would you raise `-Xss` to fix a `StackOverflowError`? What does it cost, and what are the alternatives?
- One endpoint built on generated code stays slow however long the service runs. What would you check?

## Check yourself

### Junior

- [ ] I can declare methods with parameters and a return value, use `return` and `void`, and decide whether a method should be static
- [ ] I can explain, with an example, why a method can change an object but not the caller's variable
- [ ] I can write overloaded methods and a varargs method and call them

### Middle

- [ ] I can predict which overload the compiler chooses, and recognise an ambiguous call
- [ ] I can explain what happens at run time when a method is called, and read the locals and invoke instructions in `javap -c` output
- [ ] I can explain the call stack, frames and `StackOverflowError`, and when recursion is a poor choice in Java

### Senior

- [ ] I can find overload traps in API calls and design overloads that do not surprise callers
- [ ] I can diagnose a `StackOverflowError` from a truncated trace, and choose between fixing the code and a larger stack
- [ ] I can explain why huge methods are slow on HotSpot and how inlining limits relate to method size

## Further reading

- [JLS §15.12, Method Invocation Expressions](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.12): overload resolution and run-time evaluation of a call, in full.
- [JLS §8.4, Method Declarations](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4): parameters, signatures, static methods and overloading.
- [JVMS §2.5.2 and §2.6](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.6): stacks and frames.
- [JLS §13.4.23](https://docs.oracle.com/javase/specs/jls/se17/html/jls-13.html#jls-13.4.23): what adding an overload means for existing binaries.
- [JEP 270](https://openjdk.org/jeps/270): why a `StackOverflowError` can corrupt state.

[^jls-4-3-1]: [Java Language Specification, Java SE 17, §4.3.1 Objects](https://docs.oracle.com/javase/specs/jls/se17/html/jls-4.html#jls-4.3.1)
[^jls-4-5-1]: [Java Language Specification, Java SE 17, §4.5.1 Type Arguments of Parameterized Types](https://docs.oracle.com/javase/specs/jls/se17/html/jls-4.html#jls-4.5.1)
[^jls-4-3-1-state]: [Java Language Specification, Java SE 17, §4.3.1 Objects (two variables referring to the same object)](https://docs.oracle.com/javase/specs/jls/se17/html/jls-4.html#jls-4.3.1-300)
[^jls-4-10-1]: [Java Language Specification, Java SE 17, §4.10.1 Subtyping among Primitive Types](https://docs.oracle.com/javase/specs/jls/se17/html/jls-4.html#jls-4.10.1)
[^jls-4-12-3]: [Java Language Specification, Java SE 17, §4.12.3 Kinds of Variables (method parameters)](https://docs.oracle.com/javase/specs/jls/se17/html/jls-4.html#jls-4.12.3)
[^jls-5-3]: [Java Language Specification, Java SE 17, §5.3 Invocation Contexts](https://docs.oracle.com/javase/specs/jls/se17/html/jls-5.html#jls-5.3)
[^jls-8-4]: [Java Language Specification, Java SE 17, §8.4 Method Declarations](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4)
[^jls-8-4-1]: [Java Language Specification, Java SE 17, §8.4.1 Formal Parameters](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4.1)
[^jls-8-4-2]: [Java Language Specification, Java SE 17, §8.4.2 Method Signature](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4.2)
[^jls-8-4-3-2]: [Java Language Specification, Java SE 17, §8.4.3.2 static Methods](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4.3.2)
[^jls-8-4-5]: [Java Language Specification, Java SE 17, §8.4.5 Method Result](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4.5)
[^jls-8-4-7]: [Java Language Specification, Java SE 17, §8.4.7 Method Body](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4.7)
[^jls-8-4-8-3]: [Java Language Specification, Java SE 17, §8.4.8.3 Requirements in Overriding and Hiding (same erasure)](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4.8.3)
[^jls-8-4-9]: [Java Language Specification, Java SE 17, §8.4.9 Overloading](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4.9)
[^jls-9-6-4-7]: [Java Language Specification, Java SE 17, §9.6.4.7 @SafeVarargs](https://docs.oracle.com/javase/specs/jls/se17/html/jls-9.html#jls-9.6.4.7)
[^jls-13-4-23]: [Java Language Specification, Java SE 17, §13.4.23 Method and Constructor Overloading](https://docs.oracle.com/javase/specs/jls/se17/html/jls-13.html#jls-13.4.23)
[^jls-14-17]: [Java Language Specification, Java SE 17, §14.17 The return Statement](https://docs.oracle.com/javase/specs/jls/se17/html/jls-14.html#jls-14.17)
[^jls-15-7-4]: [Java Language Specification, Java SE 17, §15.7.4 Argument Lists are Evaluated Left-to-Right](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.7.4)
[^jls-15-12-2]: [Java Language Specification, Java SE 17, §15.12.2 Compile-Time Step 2: Determine Method Signature](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.12.2)
[^jls-15-12-2-5]: [Java Language Specification, Java SE 17, §15.12.2.5 Choosing the Most Specific Method](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.12.2.5)
[^jls-15-12-4]: [Java Language Specification, Java SE 17, §15.12.4 Run-Time Evaluation of Method Invocation](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.12.4)
[^jls-15-12-4-1]: [Java Language Specification, Java SE 17, §15.12.4.1 Compute Target Reference (If Necessary)](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.12.4.1)
[^jls-15-12-4-2]: [Java Language Specification, Java SE 17, §15.12.4.2 Evaluate Arguments](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.12.4.2)
[^jls-15-12-4-5]: [Java Language Specification, Java SE 17, §15.12.4.5 Create Frame, Synchronize, Transfer Control](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.12.4.5)
[^jls-15-14-2]: [Java Language Specification, Java SE 17, §15.14.2 Postfix Increment Operator ++](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.14.2)
[^jvms-2-5-2]: [JVM Specification, Java SE 17, §2.5.2 Java Virtual Machine Stacks](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.5.2)
[^jvms-2-5-3]: [JVM Specification, Java SE 17, §2.5.3 Heap](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.5.3)
[^jvms-2-6]: [JVM Specification, Java SE 17, §2.6 Frames](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.6)
[^jvms-2-6-1]: [JVM Specification, Java SE 17, §2.6.1 Local Variables](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.6.1)
[^jvms-2-6-2]: [JVM Specification, Java SE 17, §2.6.2 Operand Stacks](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.6.2)
[^jvms-2-11-8]: [JVM Specification, Java SE 17, §2.11.8 Method Invocation and Return Instructions](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.11.8)
[^jvms-4-3-3]: [JVM Specification, Java SE 17, §4.3.3 Method Descriptors](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-4.html#jvms-4.3.3)
[^jvms-4-7-3]: [JVM Specification, Java SE 17, §4.7.3 The Code Attribute (`code_length`)](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-4.html#jvms-4.7.3)
[^tut-args]: [The Java Tutorials: Passing Information to a Method or a Constructor](https://docs.oracle.com/javase/tutorial/java/javaOO/arguments.html)
[^tut-methods]: [The Java Tutorials: Defining Methods (Overloading Methods)](https://docs.oracle.com/javase/tutorial/java/javaOO/methods.html)
[^java-xss]: [JDK 17 Tool Specifications: java, Extra Options (`-Xss`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#extra-options-for-java)
[^java-xint]: [JDK 17 Tool Specifications: java, Extra Options (`-Xint`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#extra-options-for-java)
[^java-threadstacksize]: [JDK 17 Tool Specifications: java, Advanced Runtime Options (`-XX:ThreadStackSize`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-runtime-options-for-java)
[^java-diag]: [JDK 17 Tool Specifications: java, Advanced Options (`-XX:+UnlockDiagnosticVMOptions`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-options-for-java)
[^java-jit-inline]: [JDK 17 Tool Specifications: java, Advanced JIT Compiler Options (`-XX:+Inline`, `MaxInlineSize`, `FreqInlineSize`, `C1MaxInlineSize`, `-XX:+PrintCompilation`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-jit-compiler-options-for-java)
[^javap]: [JDK 17 Tool Specifications: javap (`-c`, `-p`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/javap.html)
[^jcmd]: [JDK 17 Tool Specifications: jcmd, Commands for jcmd (`Thread.print`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/jcmd.html#commands-for-jcmd)
[^soe]: [StackOverflowError (Java SE 17 API)](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/StackOverflowError.html)
[^vme]: [VirtualMachineError (Java SE 17 API)](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/VirtualMachineError.html)
[^thread-stacksize]: [Thread (Java SE 17 API): `Thread(ThreadGroup, Runnable, String, long stackSize)`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Thread.html#%3Cinit%3E(java.lang.ThreadGroup,java.lang.Runnable,java.lang.String,long))
[^throwable-trace]: [Throwable (Java SE 17 API): `getStackTrace()`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Throwable.html#getStackTrace())
[^list-remove]: [List (Java SE 17 API): `remove(int)` and `remove(Object)`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/List.html#remove(int))
[^collection-contains]: [Collection (Java SE 17 API): `contains(Object)`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Collection.html#contains(java.lang.Object))
[^long-equals]: [Long (Java SE 17 API): `equals(Object)`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Long.html#equals(java.lang.Object))
[^string-valueof]: [String (Java SE 17 API): `valueOf(Object)` and `valueOf(char[])`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/String.html#valueOf(java.lang.Object))
[^arrays-aslist]: [Arrays (Java SE 17 API): `asList(T...)`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Arrays.html#asList(T...))
[^enumset-of]: [EnumSet (Java SE 17 API): `of(E, E...)`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/EnumSet.html)
[^jep270]: [JEP 270: Reserved Stack Areas for Critical Sections (JDK 9), Motivation, Non-Goals and Description](https://openjdk.org/jeps/270)
[^jep444]: [JEP 444: Virtual Threads (JDK 21), Memory use and interaction with garbage collection](https://openjdk.org/jeps/444)
[^huge-method]: [OpenJDK jdk17u, `compiler_globals.hpp` (`DontCompileHugeMethods`, `HugeMethodLimit`) and `compilationPolicy.cpp` (`CompilationPolicy::can_be_compiled`)](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/compiler/compiler_globals.hpp)
[^max-trace-depth]: [OpenJDK jdk17u, `globals.hpp`: `MaxJavaStackTraceDepth`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/globals.hpp)
[^print-inlining]: [OpenJDK jdk17u, `globals.hpp`: `PrintInlining` (diagnostic)](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/globals.hpp)
[^c2-inline]: [OpenJDK jdk17u, `c2_globals.hpp` (`MaxInlineLevel`), `c2_globals_x86.hpp` (`FreqInlineSize`) and `bytecodeInfo.cpp` (`InlineTree::should_inline`)](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/opto/bytecodeInfo.cpp)
[^c1-inline]: [OpenJDK jdk17u, `c1_GraphBuilder.cpp`: `GraphBuilder::try_inline_full`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/c1/c1_GraphBuilder.cpp)
[^cwe-674]: [CWE-674: Uncontrolled Recursion (MITRE)](https://cwe.mitre.org/data/definitions/674.html)
