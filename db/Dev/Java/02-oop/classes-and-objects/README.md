---
id: java.oop.classes-and-objects
title: "Classes and objects"
lang: en
track: Dev/Java
module: 02-oop
order: 10
level: junior
levels: [junior, middle, senior]
interview_relevance: high
optional: false
outcomes:
  junior:
    - "Write a class with fields, constructors and methods"
    - "Explain the difference between a class and an object"
    - "Use static members correctly"
  middle:
    - "Predict the order in which field initializers, initializer blocks and constructors run, including this(...) and super(...)"
    - "Choose between static nested, inner, local and anonymous classes, and explain what each one captures"
  senior:
    - "Find memory leaks caused by inner and anonymous classes that keep their enclosing instance reachable"
    - "Explain why publishing this before a constructor finishes breaks objects, final fields included, and construct objects safely"
    - "Explain what an allocation costs on HotSpot and measure it"
prerequisites:
  - java.basics.variables-and-types
  - java.basics.methods
tags: [classes, objects, constructors, static, nested-classes, initialization, memory-leaks]
applies_to: "Java SE 17+ (examples run on JDK 17 HotSpot; changes up to JDK 25 are noted)"
estimated_minutes: 35
sources:
  - id: jls-21-ch4
    title: "The Java Language Specification, Java SE 21: Chapter 4, Types, Values, and Variables"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html
    tier: 1
  - id: jls-21-ch6
    title: "The Java Language Specification, Java SE 21: Chapter 6, Names"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html
    tier: 1
  - id: jls-21-ch8
    title: "The Java Language Specification, Java SE 21: Chapter 8, Classes"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html
    tier: 1
  - id: jls-21-ch12
    title: "The Java Language Specification, Java SE 21: Chapter 12, Execution"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html
    tier: 1
  - id: jls-21-ch13
    title: "The Java Language Specification, Java SE 21: Chapter 13, Binary Compatibility"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html
    tier: 1
  - id: jls-21-ch14
    title: "The Java Language Specification, Java SE 21: Chapter 14, Blocks, Statements, and Patterns"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html
    tier: 1
  - id: jls-21-ch15
    title: "The Java Language Specification, Java SE 21: Chapter 15, Expressions"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html
    tier: 1
  - id: jls-21-ch16
    title: "The Java Language Specification, Java SE 21: Chapter 16, Definite Assignment"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-16.html
    tier: 1
  - id: jls-21-ch17
    title: "The Java Language Specification, Java SE 21: Chapter 17, Threads and Locks"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html
    tier: 1
  - id: jvms-21-ch2
    title: "The Java Virtual Machine Specification, Java SE 21: Chapter 2, The Structure of the Java Virtual Machine"
    url: https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html
    tier: 1
  - id: jdk21-api
    title: "Java SE 21 API: Object, Objects, HashMap, Map, com.sun.management.ThreadMXBean"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html
    tier: 1
  - id: jdk21-tools
    title: "Java Development Kit Version 21 Tool Specifications: java, javac, jcmd"
    url: https://docs.oracle.com/en/java/javase/21/docs/specs/man/index.html
    tier: 1
  - id: jdk17-javac
    title: "Java Development Kit Version 17 Tool Specifications: javac"
    url: https://docs.oracle.com/en/java/javase/17/docs/specs/man/javac.html
    tier: 1
  - id: jdk18-release-notes
    title: "JDK 18 Release Notes: Enclosing Instance Fields Omitted from Inner Classes That Don't Use Them (JDK-8271623)"
    url: https://www.oracle.com/java/technologies/javase/18-relnote-issues.html
    tier: 1
  - id: jdk-8271623
    title: "JDK-8271623: Omit enclosing instance fields from inner classes that don't use it"
    url: https://bugs.openjdk.org/browse/JDK-8271623
    tier: 1
  - id: jdk-8015831
    title: "JDK-8015831: Add lint check for calling overridable methods from a constructor"
    url: https://bugs.openjdk.org/browse/JDK-8015831
    tier: 1
  - id: jep-358
    title: "JEP 358: Helpful NullPointerExceptions"
    url: https://openjdk.org/jeps/358
    tier: 1
  - id: jep-421
    title: "JEP 421: Deprecate Finalization for Removal"
    url: https://openjdk.org/jeps/421
    tier: 1
  - id: jep-513
    title: "JEP 513: Flexible Constructor Bodies"
    url: https://openjdk.org/jeps/513
    tier: 1
  - id: serialization-spec-21
    title: "Java Object Serialization Specification (Java SE 21), Chapter 1: System Architecture"
    url: https://docs.oracle.com/en/java/javase/21/docs/specs/serialization/serial-arch.html
    tier: 1
  - id: jdk21-vm-guide
    title: "Java SE 21 HotSpot Virtual Machine Guide: Java HotSpot Virtual Machine Performance Enhancements (Escape Analysis)"
    url: https://docs.oracle.com/en/java/javase/21/vm/java-hotspot-virtual-machine-performance-enhancements.html
    tier: 1
  - id: jdk21-gc-guide
    title: "Java SE 21 HotSpot Virtual Machine Garbage Collection Tuning Guide: Garbage Collector Implementation"
    url: https://docs.oracle.com/en/java/javase/21/gctuning/garbage-collector-implementation1.html
    tier: 1
  - id: jdk21-troubleshooting
    title: "Java SE 21 Troubleshooting Guide: Troubleshoot Memory Leaks"
    url: https://docs.oracle.com/en/java/javase/21/troubleshoot/troubleshooting-memory-leaks.html
    tier: 1
  - id: hotspot-glossary
    title: "HotSpot Glossary of Terms (OpenJDK)"
    url: https://openjdk.org/groups/hotspot/docs/HotSpotGlossary.html
    tier: 1
verification:
  status: verified
  checked_at: 2026-10-27
  checked_by: [verify-content]
---

# Classes and objects

> **Why it matters:** Java programs are built from classes, and most of the data they work with lives in objects created from them. A junior needs classes, constructors and `static` to write everyday code. A middle developer needs the exact initialization order and the rules of nested classes to debug fields that are unexpectedly `null` or zero. A senior engineer needs to know what objects cost, why an anonymous listener can keep megabytes alive, and why an object that escapes its constructor can be seen half-built by other code.

## TL;DR

- A **class** declares fields, methods and constructors; an **object** is an instance of a class, created by `new`, and every evaluation of `new` creates a fresh object.[^jls-8][^jls-4-3-1][^jls-15-9-4]
- **Instance fields** exist once per object; a **`static` field** exists once per class, however many objects there are. A `static` method has no current object, so it cannot use `this`.[^jls-8-3-1-1][^jls-8-4-3-2]
- Java declares a **default constructor** only when a class declares no constructor at all. `this(...)` calls another constructor of the same class, and it has to be the first statement (until JDK 25 relaxes the rule).[^jls-8-8-9][^jls-8-8-7][^jep513]
- Creating an object runs, in order: fields set to their default values, the superclass constructor, the field initializers and instance initializer blocks in textual order, then the rest of the constructor body.[^jls-12-5]
- An **inner class** (a nested class that is not `static`, including local and anonymous classes) is tied to an enclosing instance. javac stores that reference in a synthetic field (since JDK 18 only when the inner class uses it or is serializable), so a long-lived inner object can keep its outer object reachable.[^jls-8-1-3][^jdk18-outer-this]
- An object whose `this` escapes before its constructor finishes can be seen with default values, even in `final` fields. HotSpot has a fast thread-local allocation path, and its escape analysis can remove some allocations entirely.[^jls-17-5][^glossary-tlab][^hotspot-ea]

## Junior: classes, objects, constructors and static members

### A class describes, an object exists

A class declaration defines a new class and describes how it is implemented.[^jls-8] Its body declares **fields** (the data), **methods** (the code) and **constructors** (which initialize new objects), and also initializers and nested classes, which come later in this lesson.[^jls-8]

An **object** is a class instance or an array.[^jls-4-3-1] You create a class instance with a class instance creation expression, `new ClassName(arguments)`, and its value is a reference to the new object.[^jls-15-9][^jls-15-9-4] Each time `new` is evaluated, a fresh object is created, so one class can have any number of objects, each with its own copy of the instance fields.[^jls-15-9-4][^jls-8-3-1-1]

Here is a small class for a bank account. Read the comments: they name the parts this section explains next.

```java title="Account.java"
public class Account {
    static int created = 0;              // one variable for the whole class

    final String id;                     // one variable per object
    final String currency;
    long balanceCents;

    Account(String id, String currency, long balanceCents) {
        this.id = id;                    // this.id is the field, id is the parameter
        this.currency = currency;
        this.balanceCents = balanceCents;
        created++;
    }

    Account(String id) {
        this(id, "EUR", 0);              // delegate to the other constructor
    }

    void deposit(long cents) {
        balanceCents += cents;
    }

    public static void main(String[] args) {
        Account a = new Account("A-1", "USD", 500);
        Account b = new Account("B-2");
        a.deposit(250);
        System.out.println(a.id + " " + a.currency + " " + a.balanceCents);
        System.out.println(b.id + " " + b.currency + " " + b.balanceCents);
        System.out.println("created: " + Account.created);
    }
}
```

Output:

```text
A-1 USD 750
B-2 EUR 0
created: 2
```

The diagram shows the state at the end: one class with one `created` variable, and two objects, each with its own `id`, `currency` and `balanceCents`.[^jls-8-3-1-1]

```mermaid
flowchart TB
  cls["class Account (static created = 2)"]
  a["object a: id A-1, USD, 750"]
  b["object b: id B-2, EUR, 0"]
  cls -->|"new Account(...)"| a
  cls -->|"new Account(...)"| b
```

`a.deposit(250)` changed `a` only. An instance method is always invoked with respect to an object, which becomes the current object during the call.[^jls-8-4-3-2] Methods themselves (parameters, overloading, return values) are covered in [Methods and parameter passing](../../01-basics/methods/).

### Fields and their default values

When an object is created, every instance field first gets a **default value**: `0` for the numeric types, `false` for `boolean`, `'\u0000'` for `char` and `null` for every reference type.[^jls-4-12-5] So a non-`final` field you never assign is not "garbage" and not a compile error: it is zero, `false` or `null`. Local variables are different: they get no default value, which is covered in [Variables, primitive and reference types](../../01-basics/variables-and-types/).

A field can have an **initializer**, as in `long limit = 1_000;`. For an instance field it runs each time an object is created; for a `static` field it runs once, when the class is initialized.[^jls-8-3-2]

A `final` field can be assigned only once.[^jls-4-12-4] If it has no initializer (a **blank final**, like `id` above), it must be definitely assigned at the end of every constructor, or the class does not compile.[^jls-8-3-1-2] A constructor that starts with `this(...)` counts as assigning it, because the constructor it calls does.[^jls-16-9] A `final` field that holds a reference always refers to the same object, but that object can still change;[^jls-4-12-4] making whole objects unchangeable is the topic of [Immutable objects](../immutability/).

### Constructors

A **constructor** has the same name as its class and looks like a method with no result type.[^jls-8-8] It is not a member of the class: constructors are never inherited, and a method invocation never calls one. Constructors are invoked by `new`, by `this(...)` or `super(...)` in other constructors, and implicitly in a few other cases, such as string concatenation.[^jls-8-8]

**The default constructor.** If a class declares no constructor at all, Java declares one for it. For an ordinary top level class it has no parameters, and its body only calls the superclass constructor with no arguments.[^jls-8-8-9] As soon as you declare any constructor, there is no default one any more:

<!-- snippet -->
```java title="Payment.java"
public class Payment {
    long amountCents;

    Payment(long amountCents) {
        this.amountCents = amountCents;
    }

    public static void main(String[] args) {
        Payment p = new Payment();
    }
}
```

JDK 17's javac rejects it:

```text
Payment.java:9: error: constructor Payment in class Payment cannot be applied to given types;
        Payment p = new Payment();
                    ^
  required: long
  found:    no arguments
  reason: actual and formal argument lists differ in length
1 error
```

If you need `new Payment()` as well, declare a no-argument constructor yourself.

**`this` and shadowing.** Inside a constructor or an instance method, the keyword `this` is a reference to the current object: the object being constructed, or the one the method was called on.[^jls-15-8-3] A parameter with the same name as a field hides the field inside the method, so `this.id = id` means "assign the parameter `id` to the field `id`". Forget `this.` and the assignment does nothing useful:

```java title="Wallet.java"
public class Wallet {
    long balanceCents;

    Wallet(long balanceCents) {
        balanceCents = balanceCents;     // assigns the parameter to itself
    }

    public static void main(String[] args) {
        System.out.println(new Wallet(500).balanceCents);
    }
}
```

Output:

```text
0
```

javac 17, run without options, compiles this without a warning; the field keeps its default value.[^jls-4-12-5] Declaring the field `final` turns the mistake into a compile error, because a blank final must be definitely assigned at the end of every constructor: javac 17 reports `variable balanceCents might not have been initialized`.[^jls-8-3-1-2]

**`this(...)`: one constructor calls another.** `Account(String id)` above does its work by calling `this(id, "EUR", 0)`, an alternate constructor invocation.[^jls-8-8-7-1] In Java 17 to 24 (without preview features) such a call, or a `super(...)` call, can only be the first statement of a constructor body; a constructor that starts with neither implicitly starts with `super()`.[^jls-8-8-7] A cycle of `this(...)` calls is a compile-time error.[^jls-8-8-7] In `Account`, chaining keeps the real initialization in one place, and `Account(String)` only supplies defaults.

**Validate in the constructor.** If a constructor throws an exception, the creation of the object completes abruptly, and `new` returns no reference to it.[^jls-12-5] So a constructor can refuse to create an object in an invalid state. `Objects.requireNonNull(value, message)` is designed for this kind of parameter validation in methods and constructors:[^objects-requirenonnull]

<!-- snippet -->
```java
Account(String id, String currency, long balanceCents) {
    this.id = Objects.requireNonNull(id, "id must not be null");
    this.currency = Objects.requireNonNull(currency, "currency must not be null");
    this.balanceCents = balanceCents;
}
```

### Static members belong to the class

A `static` field has exactly one incarnation, no matter how many instances of the class are created, possibly zero; it is incarnated when the class is initialized.[^jls-8-3-1-1] A field that is not `static` is an **instance variable**: each new object gets its own.[^jls-8-3-1-1] In `Account`, `created` counts all accounts, while `balanceCents` belongs to each account. A `static` field can also be reached through a variable, as in `a.created`, but that is the same single variable: the JLS example shows that `p.origin` and `Point.origin` are one variable.[^jls-8-3-1-1] javac's `-Xlint:static` warns about accessing a `static` member through an instance, so write `Account.created`.[^javac-lint-static]

A `static` method (a class method) is invoked without reference to a particular object. It has no current object, so `this` is not allowed in it, and neither are unqualified references to instance fields or instance methods.[^jls-8-4-3-2]

<!-- snippet -->
```java title="Counter.java"
public class Counter {
    int count;

    static void reset() {
        count = 0;
    }
}
```

javac 17 reports:

```text
Counter.java:5: error: non-static variable count cannot be referenced from a static context
        count = 0;
        ^
1 error
```

Two fixes keep the meaning: make `reset` an instance method, or pass it the object to work on. Making `count` `static` "to make it compile" changes the meaning: there is then one count shared by all counters.[^jls-8-3-1-1] So `static` fits members that do not depend on any particular object, such as a constant or a counter for the whole class.

When a class is initialized, and what runs then, is covered in [How Java runs](../../01-basics/how-java-runs/): its `static` initializers and `static` field initializers run once, in textual order.[^jls-12-4-1][^jls-12-4-2]

### References, null and identity

A variable of a class type holds a **reference** to an object, or the special `null` reference, which refers to no object; many references can point to the same object.[^jls-4-3-1] So `==` on references compares **identity**: it is `true` when both operands refer to the same object or both are `null`.[^jls-15-21-3]

```java title="Identity.java"
public class Identity {
    static class Customer {
        String email;

        Customer(String email) {
            this.email = email;
        }
    }

    public static void main(String[] args) {
        Customer a = new Customer("ann@example.com");
        Customer b = new Customer("ann@example.com");
        Customer c = a;
        System.out.println(a == b);       // two objects with equal data
        System.out.println(a == c);       // two references to one object
        System.out.println(a.equals(b));  // Object.equals is identity, too
        c.email = "ann@example.org";
        System.out.println(a.email);

        Customer missing = null;
        System.out.println(missing.email);
    }
}
```

Compiled with `javac -g Identity.java` and run with JDK 17:

```text
false
true
false
ann@example.org
Exception in thread "main" java.lang.NullPointerException: Cannot read field "email" because "missing" is null
	at Identity.main(Identity.java:21)
```

- `a == b` is `false`: two `new` expressions made two objects, even with equal data.[^jls-15-9-4][^jls-15-21-3]
- `a.equals(b)` is also `false` here, because `Customer` does not override `equals`, and the `equals` of `Object` returns `true` only when both references refer to the same object.[^object-equals] Defining equality by value is the topic of [equals(), hashCode() and toString()](../equals-hashcode-tostring/).
- `c.email = ...` changed the object that `a` refers to: `a` and `c` are two references to one object.[^jls-4-3-1]
- Reading a field through `null` throws `NullPointerException`, and so does calling an instance method on `null`.[^jls-15-11-1][^jls-15-12-4-4]

The detailed message comes from **helpful NullPointerException messages** (JEP 358), which JDK 17 (the run above used no options) and JDK 21 enable by default.[^jep358][^java-npe] The JVM names a local variable only if the class file has a local variable table; without one it prints `"<local4>"` instead of `"missing"`.[^jep358] javac generates local variable information only with `-g`; by default it generates only line numbers and source file information.[^javac-g]

Objects live in the JVM's **heap**, and they are never deallocated explicitly: an object's memory can be reused once the object can no longer be reached from the running program, and the garbage collector reclaims it.[^jvms-2-5-3][^gc-generations] Assigning `null` to a variable only removes that one reference. How the heap and the stack are organized is the topic of [JVM memory](../../09-jvm/memory-areas/).

## Middle: initialization order and nested classes

### The exact order of initialization

The JLS specifies object creation step by step.[^jls-12-5][^jls-15-9-4] When `new C(args)` runs:

1. Memory is allocated for all instance fields of `C` and of its superclasses, and every one of them is set to its default value. If there is not enough memory, an `OutOfMemoryError` is thrown.[^jls-12-5][^jls-15-9-4]
2. The arguments are evaluated, left to right, and the chosen constructor starts.[^jls-15-9-4]
3. If the constructor begins with `this(...)`, that other constructor is processed first, by these same steps, and then the rest of this constructor's body runs.[^jls-12-5]
4. Otherwise the superclass constructor runs first, explicitly (`super(...)`) or implicitly (`super()`), by the same steps, all the way up to `Object`.[^jls-12-5][^jls-8-8-7]
5. Then the **instance initializers** (`{ ... }` blocks in the class body) and the **instance variable initializers** run, in the order in which they appear in the source.[^jls-12-5][^jls-8-6]
6. Finally, the rest of the constructor body runs.[^jls-12-5]

The diagram shows the same steps as a flow.[^jls-12-5][^jls-15-9-4]

```mermaid
flowchart TD
  alloc["Allocate memory, set all fields to default values"] --> args["Evaluate arguments, start the constructor"]
  args --> first{"Starts with this(...)?"}
  first -->|"yes"| other["Process that constructor (same steps)"]
  first -->|"no"| sup["Run the superclass constructor (same steps)"]
  sup --> inits["Field initializers and initializer blocks, in textual order"]
  inits --> rest["Rest of the constructor body"]
  other --> rest
  rest --> done["new returns the reference"]
```

This program prints every step. `Base` stands in for any superclass; superclasses themselves are the topic of [Inheritance and polymorphism](../inheritance-and-polymorphism/).

```java title="InitOrder.java"
public class InitOrder {
    static String log(String step) {
        System.out.println(step);
        return step;
    }

    static class Base {
        String baseField = log("Base: field initializer");

        Base() {
            log("Base: constructor body");
        }
    }

    static class Payment extends Base {
        static String prefix = log("Payment: static field initializer");
        static {
            log("Payment: static initializer block");
        }

        String first = log("Payment: field initializer 1");
        {
            log("Payment: instance initializer block");
        }
        String second = log("Payment: field initializer 2");

        Payment() {
            this("EUR");
            log("Payment(): rest of body");
        }

        Payment(String currency) {
            // implicit super() runs here
            log("Payment(String): body, currency " + currency);
        }
    }

    public static void main(String[] args) {
        log("main: new Payment()");
        new Payment();
        log("main: new Payment(\"USD\")");
        new Payment("USD");
    }
}
```

Output:

```text
main: new Payment()
Payment: static field initializer
Payment: static initializer block
Base: field initializer
Base: constructor body
Payment: field initializer 1
Payment: instance initializer block
Payment: field initializer 2
Payment(String): body, currency EUR
Payment(): rest of body
main: new Payment("USD")
Base: field initializer
Base: constructor body
Payment: field initializer 1
Payment: instance initializer block
Payment: field initializer 2
Payment(String): body, currency USD
```

What the output proves:

- The `static` parts ran once, before the first object, because creating an instance initializes the class; the second `new` did not run them again.[^jls-12-4-1][^jls-8-7]
- The superclass part (`Base`) was complete before any initializer of `Payment` ran.[^jls-12-5]
- Field initializers and the initializer block ran in the order they are written, mixed together: field 1, block, field 2.[^jls-12-5]
- With `this("EUR")`, the initializers ran **once**, inside `Payment(String)`, and only then did the rest of `Payment()` run.[^jls-12-5]

### Seeing it in bytecode

javac compiles each constructor into an **instance initialization method** named `<init>`, and the static initializers into the class initialization method `<clinit>`.[^jvms-2-9-1][^jvms-2-9-2] `javap -c` shows where the initializers went. Excerpt for `InitOrder$Payment` with JDK 17:

<!-- snippet -->
```bash
javap -c 'InitOrder$Payment.class'
```

```text
  InitOrder$Payment();
    Code:
       0: aload_0
       1: ldc           #1                  // String EUR
       3: invokespecial #3                  // Method "<init>":(Ljava/lang/String;)V
       6: ldc           #9                  // String Payment(): rest of body
       ...

  InitOrder$Payment(java.lang.String);
    Code:
       0: aload_0
       1: invokespecial #17                 // Method InitOrder$Base."<init>":()V
       4: aload_0
       5: ldc           #22                 // String Payment: field initializer 1
       ...
```

javac copied the field initializers and the initializer block into `Payment(String)`, right after the call to `Base.<init>`, and left them out of `Payment()`, which only delegates. That is how the language rule "initializers run once, after the superclass constructor" is implemented by this compiler.

### Calling an overridable method from a constructor

During construction, method calls are dispatched as usual: if a superclass constructor calls a method that a subclass overrides, the subclass version runs, even before the new object is completely initialized.[^jls-12-5] That version then sees the subclass fields with their default values:

```java title="Dispatch.java"
public class Dispatch {
    static class Entity {
        Entity() {
            System.out.println("audit: created " + describe());
        }

        String describe() {
            return "entity";
        }
    }

    static class Transfer extends Entity {
        private final long amountCents;
        private final String currency;

        Transfer(long amountCents, String currency) {
            super();                           // Entity() calls describe() now
            this.amountCents = amountCents;
            this.currency = currency;
        }

        @Override
        String describe() {
            return "transfer " + amountCents + " " + currency;
        }
    }

    public static void main(String[] args) {
        Transfer t = new Transfer(2_500, "EUR");
        System.out.println("later: " + t.describe());
    }
}
```

Output:

```text
audit: created transfer 0 null
later: transfer 2500 EUR
```

The audit log recorded a transfer of 0 with a `null` currency, although both fields are `final` and the constructor assigns them. When `Entity()` ran, steps 5 and 6 for `Transfer` had not happened yet.[^jls-12-5][^jls-4-12-5] The [Senior](#senior-object-lifecycle-and-construction-in-production) layer shows the same effect without inheritance, and the tools that catch it.

### Four kinds of nested classes

A **nested class** is declared inside another class or interface. It is a **member class** (declared directly in the class body), a **local class** (declared in a block, such as a method body) or an **anonymous class** (declared and instantiated in one `new` expression).[^jls-8] An **inner class** is a nested class that is not explicitly or implicitly `static`: a non-`static` member class, a local class that is not implicitly `static`, or an anonymous class.[^jls-8-1-3]

| Kind | Declared | Enclosing instance | Has a name |
|------|----------|--------------------|------------|
| `static` nested class | `static class Fee { }` in the class body | none[^jls-8-1-1-4] | yes |
| inner member class | `class Statement { }` in the class body | yes, given at creation: `outer.new Statement()`[^jls-15-9-2] | yes |
| local class | `class Letter { }` inside a method | yes, unless declared in a static context[^jls-15-9-2] | yes, usable only in its block[^jls-14-3][^jls-6-3] |
| anonymous class | `new Runnable() { ... }` | yes, unless created in a static context[^jls-15-9-2] | no: declared and instantiated in one expression[^jls-15-9-5][^jls-14-3] |

Member enum classes, member record classes and member interfaces are implicitly `static`, and so are local enum and record classes, so none of them is an inner class.[^jls-8-1-3][^jls-14-3] Records and enums have their own lesson, [Records, enums and sealed types](../records-enums-sealed/).

All four kinds in one program:

```java title="Bank.java"
public class Bank {
    private final String name = "ACME";

    static class Fee {                       // static nested: no Bank instance
        long cents(long amountCents) {
            return amountCents / 100;
        }
    }

    class Statement {                        // inner: tied to one Bank
        String header() {
            return "Statement from " + name;  // means Bank.this.name
        }
    }

    Runnable letter(String customer) {
        String greeting = "Dear " + customer; // effectively final local
        class Letter implements Runnable {    // local class
            public void run() {
                System.out.println(greeting + ", from " + name);
            }
        }
        return new Letter();
    }

    Runnable notice() {
        return new Runnable() {               // anonymous class
            public void run() {
                System.out.println("Notice from " + Bank.this.name);
            }
        };
    }

    public static void main(String[] args) {
        Bank bank = new Bank();
        System.out.println(new Fee().cents(12_345));
        Bank.Statement statement = bank.new Statement();
        System.out.println(statement.header());
        bank.letter("Ann").run();
        bank.notice().run();
    }
}
```

Output:

```text
123
Statement from ACME
Dear Ann, from ACME
Notice from ACME
```

- `new Fee()` works in `static` `main` because a `static` nested class has no enclosing instance.[^jls-8-1-1-4]
- `bank.new Statement()` names the enclosing instance explicitly. In `main`, a plain `new Statement()` does not compile, because an unqualified creation of an inner member class in a static context is a compile-time error.[^jls-15-9-2] javac 17 reports it as `non-static variable this cannot be referenced from a static context`.
- Inside `Statement`, `name` means the field of the enclosing `Bank`; `Bank.this.name` (a **qualified `this`**) says so explicitly.[^jls-8-1-3][^jls-15-8-4]
- `javac Bank.java` writes one class file per class: `Bank.class`, `Bank$Fee.class`, `Bank$Statement.class`, `Bank$1Letter.class` and `Bank$1.class`. Member classes get `$` and their name; local classes `$`, digits and their name; anonymous classes `$` and digits.[^jls-13-1]

Since Java SE 16, inner classes may also declare `static` members and `static` initializers; before that they could declare only `static` constant variables.[^jls-8-1-3]

### What inner classes capture

An inner class can use two things from its surroundings: local variables and its enclosing instance.

**Local variables.** A local variable, parameter or exception parameter that an inner class uses but does not declare must be `final` or **effectively final**; for a variable declared with an initializer, that means it is never assigned again.[^jls-8-1-3][^jls-4-12-4] `greeting` above qualifies. This does not compile:

<!-- snippet -->
```java title="Capture.java"
public class Capture {
    Runnable counter() {
        int attempts = 0;
        attempts++;
        return new Runnable() {
            public void run() {
                System.out.println(attempts);
            }
        };
    }
}
```

```text
Capture.java:7: error: local variables referenced from an inner class must be final or effectively final
                System.out.println(attempts);
                                   ^
1 error
```

Similar rules apply in lambda bodies.[^jls-8-1-3]

**The enclosing instance.** An instance of an inner class is associated with an **immediately enclosing instance**, determined when the inner object is created.[^jls-8-1-3] The constructor of a non-`private` inner member class even has an implicit first parameter for it.[^jls-8-8-1] javac 17 stores this reference in a synthetic field whose name starts with `this$`.[^jdk18-outer-this] Reflection shows it:

```java title="OuterRef.java"
import java.lang.reflect.Field;

public class OuterRef {
    String bank = "ACME";

    class UsesOuter {
        String name() { return bank; }
    }

    class IgnoresOuter { }

    static class StaticNested { }

    public static void main(String[] args) {
        Class<?>[] classes = {UsesOuter.class, IgnoresOuter.class, StaticNested.class};
        for (Class<?> c : classes) {
            System.out.print(c.getSimpleName() + ":");
            for (Field f : c.getDeclaredFields()) {
                System.out.print(" " + f.getName() + (f.isSynthetic() ? " (synthetic)" : ""));
            }
            System.out.println();
        }
    }
}
```

Output, compiled with JDK 17's javac:

```text
UsesOuter: this$0 (synthetic)
IgnoresOuter: this$0 (synthetic)
StaticNested:
```

Before JDK 18, javac generated this field for **every** inner class, even one that never uses its enclosing instance, like `IgnoresOuter`. Since JDK 18, javac omits it when the inner class does not reference the enclosing instance; subclasses of `java.io.Serializable` are not affected by the change.[^jdk18-outer-this] What decides is the javac that compiled the class, not the JVM that runs it. The Senior layer shows why this field matters in production.

**`this` in anonymous classes and lambdas.** Inside an anonymous class, `this` is the anonymous object; the enclosing object is `Outer.this`.[^jls-15-8-3][^jls-15-8-4] In a lambda body, `this` means the same as in the surrounding code.[^jls-15-8-3] Lambdas are covered in [Lambdas, functional interfaces and streams](../../03-core-apis/lambdas-and-streams/).

**How to choose.** A `static` nested class has no enclosing instance, so it cannot hold an outer object by accident, and it can be created without one.[^jls-8-1-1-4] An inner class is the choice when each nested object needs the state of one outer object; that need is also what it costs, as the Senior layer shows.

## Senior: object lifecycle and construction in production

### What an allocation costs

HotSpot allocates heap space quickly, without synchronization, from a **thread-local allocation buffer (TLAB)**: compiled code has a fast path of a few instructions that tries to bump a high-water mark in the current thread's TLAB.[^glossary-tlab] Beyond that, what an object costs depends on how long it stays alive, as the next paragraph explains.

HotSpot's collectors are generational. They exploit the **weak generational hypothesis**, which states that most objects survive for only a short period of time.[^gc-generations] The vast majority of objects are allocated in the young generation, and most die there; the cost of a young (minor) collection is, to a first order, proportional to the number of **live** objects, so a young generation full of dead objects is collected very quickly.[^gc-generations] An object that stays alive costs more: it is copied between survivor spaces, may be moved to the old generation, and adds to the work of major collections, which usually last much longer than minor ones.[^gc-generations]

The JIT compiler can also remove allocations. **Escape analysis** lets the Java HotSpot Server Compiler analyze the scope of a new object's uses. Allocations of objects that do not escape (*NoEscape*, "scalar replaceable") are eliminated from the generated code; HotSpot does **not** replace a heap allocation with a stack allocation.[^hotspot-ea] Escape analysis is enabled by default and can be turned off with `-XX:-DoEscapeAnalysis`.[^java-ea]

You can measure allocation instead of guessing. `ThreadMXBean.getCurrentThreadAllocatedBytes()` returns an approximation of the heap memory allocated by the current thread:[^thread-alloc]

```java title="Allocation.java"
import java.lang.management.ManagementFactory;

public class Allocation {
    static final class Money {
        final long cents;

        Money(long cents) {
            this.cents = cents;
        }

        Money plus(Money other) {
            return new Money(cents + other.cents);
        }
    }

    static long total(int payments) {
        Money sum = new Money(0);
        for (int i = 0; i < payments; i++) {
            sum = sum.plus(new Money(i));      // two new objects per iteration
        }
        return sum.cents;
    }

    public static void main(String[] args) {
        var threads = (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
        for (int round = 1; round <= 3; round++) {
            long before = threads.getCurrentThreadAllocatedBytes();
            long cents = total(10_000_000);
            long after = threads.getCurrentThreadAllocatedBytes();
            System.out.println("round " + round + ": " + cents + ", allocated "
                    + (after - before) / 1_000_000 + " MB");
        }
    }
}
```

With `java -XX:-DoEscapeAnalysis Allocation`, JDK 17 printed the same numbers in every run:

```text
round 1: 49999995000000, allocated 480 MB
round 2: 49999995000000, allocated 480 MB
round 3: 49999995000000, allocated 480 MB
```

With the default settings, three runs printed between 240 and 246 MB per round, for example:

```text
round 1: 49999995000000, allocated 243 MB
round 2: 49999995000000, allocated 246 MB
round 3: 49999995000000, allocated 240 MB
```

The loop creates 20 million objects per round; without escape analysis that is 480 MB, 24 bytes per `Money` on this JVM. With it, about half of those allocations disappeared from the measurement. The API returns an approximation, and what escape analysis removes depends on the JIT compiler and its settings, so treat these numbers as an illustration of how to measure, not as constants.[^thread-alloc][^hotspot-ea] The point: an allocation you see in the source code may not happen at run time, so measure it instead of guessing, for example with this API or a profiler (stage 09, [JIT optimizations](../../09-jvm/jit-optimizations/) and [Profiling](../../09-jvm/profiling/)).

### Memory leaks through inner classes

A **memory leak** in Java means that an application unintentionally holds references to objects, preventing them from being garbage collected.[^tsg-leaks] An inner object that stores its enclosing instance (the `this$0` field above) keeps that object, and everything it refers to, reachable for as long as the inner object itself is reachable.[^jdk18-outer-this] JDK-8271623 names the typical case: anonymous classes created as listeners that accidentally capture enclosing instance state that is not meant to be long-lived.[^jdk-8271623]

The anonymous `Runnable` below reads `name`, a field of `Report`, so it needs `Report.this` on every JDK version. It is stored in a list held by a `static` field. A `static` field belongs to its class, and a class can be unloaded only when its class loader can be reclaimed by the garbage collector.[^jls-8-3-1-1][^jls-12-7]

```java title="ReminderLeak.java"
import java.lang.reflect.Field;
import java.util.ArrayList;
import java.util.List;

public class ReminderLeak {
    static final List<Runnable> SCHEDULED = new ArrayList<>(); // lives as long as the class

    static class Report {
        final String name;
        final byte[] rows = new byte[50_000_000];             // 50 MB of report data

        Report(String name) {
            this.name = name;
        }

        Runnable reminder() {
            return new Runnable() {                             // anonymous inner class
                public void run() {
                    System.out.println("Send " + name);         // reads Report.this.name
                }
            };
        }
    }

    public static void main(String[] args) throws Exception {
        Report report = new Report("daily-settlement");
        SCHEDULED.add(report.reminder());
        report = null;                                          // "we are done with it"

        Runnable task = SCHEDULED.get(0);
        Field outer = task.getClass().getDeclaredField("this$0");
        outer.setAccessible(true);
        Report kept = (Report) outer.get(task);
        System.out.println(task.getClass().getName() + " keeps " + kept.rows.length + " bytes");
    }
}
```

Output:

```text
ReminderLeak$Report$1 keeps 50000000 bytes
```

`report = null` removed one reference, but the reminder still refers to the report, so its 50 MB array stays reachable for as long as the reminder is scheduled. The diagram shows the chain of references that keeps the array alive, the kind of path to a GC root that leak analysis tools show.[^tsg-leaks][^jdk18-outer-this]

```mermaid
flowchart LR
  root["static SCHEDULED list"] -->|"holds"| task["anonymous Runnable"]
  task -->|"this$0"| report["Report"]
  report -->|"rows"| data["byte array, 50 MB"]
```

**How it looks in production.** The live set (the heap in use after a full collection) grows over time under a stable load, full collections reclaim little, and eventually the service can fail with `OutOfMemoryError: Java heap space`.[^tsg-leaks] The troubleshooting guide uses a **heap histogram** to narrow a leak down quickly and a **heap dump**, which it calls the most important data for troubleshooting memory leaks:[^tsg-leaks]

<!-- snippet -->
```bash
jcmd <pid> GC.class_histogram
jcmd <pid> GC.heap_dump filename=heap.hprof
```

By default `GC.class_histogram` counts only reachable objects.[^jcmd] For a variant of the program above that schedules 200 reminders with a 1 MB report each, an excerpt of the histogram on JDK 17 looked like this:

```text
 num     #instances         #bytes  class name (module)
-------------------------------------------------------
   1:          2889      200135608  [B (java.base@17.0.11)
  ...
  17:           200           4800  LeakService$Report
  31:           200           3200  LeakService$Report$1
```

200 instances of an anonymous class (`$1`) next to 200 reports and 200 MB of byte arrays is the clue; histograms taken a few minutes apart show whether the counts keep growing.[^tsg-leaks] A heap dump, opened in a heap dump analysis tool such as the Eclipse Memory Analyzer Tool (MAT), one of the examples the guide names, then shows which references keep them alive.[^tsg-leaks]

**The fix** is to make the long-lived object hold only what it needs. A `static` nested class has no enclosing instance, so it cannot capture one by accident:[^jls-8-1-1-4]

<!-- snippet -->
```java
static final class Reminder implements Runnable {
    private final String reportName;

    Reminder(String reportName) {
        this.reportName = reportName;
    }

    public void run() {
        System.out.println("Send " + reportName);
    }
}
```

The JDK 18 javac change does not help with this code: the reminder does use its enclosing instance, so the field is generated on every version.[^jdk18-outer-this] And even a `static` nested reminder stays in memory until it is removed from `SCHEDULED`.

### Double-brace initialization and serialization

The "double-brace" idiom creates an **anonymous subclass** with an instance initializer block:[^jls-15-9-5][^jls-8-6]

```java title="Headers.java"
import java.io.ObjectOutputStream;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Map;

public class Headers {
    private final byte[] buffer = new byte[10_000_000];

    Map<String, String> forRequest(String requestId) {
        return new HashMap<>() {{                    // anonymous HashMap subclass
            put("X-Request-Id", requestId);          // instance initializer
        }};
    }

    public static void main(String[] args) throws Exception {
        Map<String, String> headers = new Headers().forRequest("r-42");
        System.out.println(headers + " is a " + headers.getClass().getName());
        try (var out = new ObjectOutputStream(OutputStream.nullOutputStream())) {
            out.writeObject(headers);
        } catch (java.io.NotSerializableException e) {
            System.out.println("NotSerializableException: " + e.getMessage());
        }
    }
}
```

Output:

```text
{X-Request-Id=r-42} is a Headers$1
NotSerializableException: Headers
```

Each such expression declares a new anonymous class, and because it is created in an instance method, its objects have an enclosing instance, here a `Headers` object with a 10 MB buffer.[^jls-15-9-2][^jls-13-1] `HashMap` implements `Serializable`,[^hashmap] and serializable classes keep the `this$` field even when compiled with JDK 18 or later.[^jdk18-outer-this] So the map drags its creator along: into memory for as long as the map lives, and into serialization, where it fails here because `Headers` is not serializable. The Java Object Serialization Specification strongly discourages serializing inner classes, including local and anonymous ones: they hold implicit non-transient references to enclosing instances, and their synthetic fields and names depend on the compiler.[^serialization-inner]

`javap -p 'Headers$1.class'` lists what the anonymous class stores: `final java.lang.String val$requestId;` (the captured parameter) and `final Headers this$0;`. An ordinary `HashMap` filled with `put` calls, or `Map.of(...)` when an unmodifiable map is enough, creates no new class.[^map-unmodifiable]

### Publishing this before the constructor finishes

The JLS considers an object completely initialized when its constructor finishes, and guarantees that a thread that can only see a reference to the object after that point sees the correctly initialized values of its `final` fields. The JLS usage model has two rules: set the `final` fields in the constructor, and do not write a reference to the object being constructed anywhere another thread can see it before the constructor finishes.[^jls-17-5]

Breaking the second rule does not even need a second thread. Here a constructor registers `this` with a feed that immediately calls back:

```java title="RateFeed.java"
import java.util.ArrayList;
import java.util.List;

public class RateFeed {
    interface Listener {
        void onRate(String rate);
    }

    static final List<Listener> LISTENERS = new ArrayList<>();
    static String lastRate = "1.0842";

    static void subscribe(Listener l) {
        LISTENERS.add(l);
        l.onRate(lastRate);                  // replay the last rate to a new subscriber
    }

    static class Quoter implements Listener {
        private final String pair;

        Quoter(String pair) {
            subscribe(this);                 // 'this' escapes here...
            this.pair = pair;                // ...before the final field is set
        }

        public void onRate(String rate) {
            System.out.println(pair + " = " + rate);
        }
    }

    public static void main(String[] args) {
        new Quoter("EUR/USD");
        lastRate = "1.0850";
        for (Listener l : LISTENERS) l.onRate(lastRate);
    }
}
```

Output:

```text
null = 1.0842
EUR/USD = 1.0850
```

The `final` field `pair` was read while it still had its default value, `null`.[^jls-4-12-5] With threads it gets worse: the guarantee for `final` fields covers only threads that see the reference after the constructor has finished, and the JLS itself describes a thread that has seen "an incorrectly published reference" which lets it see the default value of a `final` field.[^jls-17-5] Such a bug can show up as a rare `NullPointerException`, or a zero amount, in an object whose fields are all `final` and assigned in its constructor.

Typical ways `this` escapes:

- registering `this` as a listener or callback, or submitting a task that uses `this` to an executor, from the constructor: both write the reference where other code, possibly another thread, can reach it;[^jls-17-5]
- storing `this` in a `static` field or a shared collection from the constructor (the JLS example of a list in §15.9.4 does exactly this, `head = this`);[^jls-15-9-4]
- calling an overridable method from the constructor, as in `Dispatch` above;[^jls-12-5]
- creating an inner or anonymous object in the constructor and handing it out, since its enclosing instance is the object under construction.[^jls-15-9-2][^jls-8-1-3]

**Construct first, then publish.** Make the constructor only assign fields, and register the finished object from a static factory method:

<!-- snippet -->
```java
static Quoter create(String pair) {
    Quoter quoter = new Quoter(pair);   // the constructor only assigns fields
    subscribe(quoter);                  // published after construction
    return quoter;
}
```

**Tools.** JDK 21's javac has a lint category `this-escape` that warns about constructors that leak `this` before a subclass is fully initialized, for example by calling an overridable method; it warns only when a subclass could exist outside the module (or package) being compiled, so `final` and non-`public` classes get no warning.[^javac-this-escape][^jdk-8015831] It was added in JDK 21; JDK 17's javac rejects `-Xlint:this-escape` as an invalid flag.[^jdk-8015831][^javac17]

**JDK 25.** Flexible constructor bodies (JEP 513) allow statements before `super(...)` or `this(...)`. They must not use the object under construction, with one exception: they can assign fields declared in the same class that have no initializers. So a subclass can set its fields before the superclass constructor runs and calls an overridden method.[^jep513] In `Transfer`, that would mean assigning `amountCents` and `currency` before `super()`.

<!-- snippet -->
```java
Transfer(long amountCents, String currency) {   // JDK 25 and later
    this.amountCents = amountCents;
    this.currency = currency;
    super();
}
```

### Finalizers are not destructors

A finalizer (an override of `Object.finalize`) gives an object a chance to free resources before the garbage collector reclaims its storage, but the JLS does not specify how soon a finalizer runs, or on which thread.[^jls-12-6] JEP 421 deprecated finalization for removal in JDK 18, and as of Java SE 21 the platform specification allows finalization to be disabled.[^jep421][^jls-12-6] As alternatives, JEP 421 names the try-with-resources statement and, for resources too long-lived for it, the cleaner API introduced in Java 9.[^jep421]

## Common mistakes and misconceptions

- **"Every class has a no-argument constructor."** Java declares a default constructor only for a class that declares no constructor at all.[^jls-8-8-9]
- **"`balanceCents = balanceCents;` in a constructor sets the field."** The parameter hides the field; without `this.` the parameter is assigned to itself, and the field keeps its default value.[^jls-15-8-3][^jls-4-12-5]
- **"A `static` method can use the fields of the object it was called through."** A `static` method has no current object: `this` and unqualified instance fields are compile-time errors in it.[^jls-8-4-3-2]
- **"Instance initializer blocks run before the constructor, so before the superclass."** They run after the superclass constructor has finished, together with the field initializers, in textual order.[^jls-12-5]
- **"With `this(...)`, the field initializers run twice."** They run once, in the constructor that does not start with `this(...)`.[^jls-12-5]
- **"A `final` field can never be seen with its default value."** It can, if it is read before the constructor assigns it: from an overridden method called by a superclass constructor, or through a `this` that escaped the constructor.[^jls-12-5][^jls-17-5]
- **"A `static` nested class can have only one instance."** `static` means only that it has no enclosing instance; you can create as many objects of it as you like.[^jls-8-1-1-4]
- **"An inner object is independent of its outer object."** It is associated with an enclosing instance, and when javac stores that reference (always before JDK 18; since then when the inner class uses it or is serializable), the inner object keeps the outer one reachable.[^jls-8-1-3][^jdk18-outer-this]
- **"Escape analysis allocates objects on the stack."** HotSpot eliminates the allocation of scalar-replaceable objects; it does not replace heap allocation with stack allocation.[^hotspot-ea]
- **"Setting a reference to `null` frees the object."** It removes one reference. The object's memory can be reused only once the object can no longer be reached, and the garbage collector decides when to reclaim it.[^gc-generations][^jvms-2-5-3]
- **"`finalize()` is Java's destructor."** Finalizers run at an unspecified time, and finalization is deprecated for removal.[^jls-12-6][^jep421]

## In interviews

### Junior

- What is the difference between a class and an object?
- When does Java create a default constructor? What happens to `new Payment()` after you add `Payment(long amount)`?
- What does `this` mean in a constructor? What does `this(...)` do?
- What is the difference between a `static` field and an instance field? Why can't a `static` method use `this`?
- What does `==` compare for two objects?

### Middle

- In what order do field initializers, instance initializer blocks and constructors run? Where does the superclass constructor fit?
- Why is calling an overridable method from a constructor dangerous?
- What is the difference between a `static` nested class and an inner class? When would you choose each?
- Why must local variables used in an anonymous class be effectively final?

### Senior

- Heap usage of a service grows every day, and a heap histogram shows a growing number of `ReportService$1` objects. What do you suspect, and how do you confirm and fix it?
- An object whose fields are all `final` is sometimes seen with a `null` field by another thread. How can that happen?
- A colleague replaced `new Money(...)` calls in a hot loop with a mutable object pool "to avoid allocations". How would you evaluate that change?
- Why can serializing a map created with double-brace initialization fail, or pull far more data than expected?

## Check yourself

### Junior

- [ ] I can write a class with fields, constructors (including `this(...)`) and methods, and validate arguments in the constructor
- [ ] I can explain the difference between a class and its objects, and what `==` compares for references
- [ ] I can decide whether a field or method should be `static`, and fix a "non-static ... from a static context" error correctly

### Middle

- [ ] I can predict the order of static initializers, field initializers, initializer blocks and constructor bodies for a class with a superclass and `this(...)`
- [ ] I can choose between static nested, inner, local and anonymous classes, and say what each one captures

### Senior

- [ ] I can find a leak caused by an inner or anonymous class with a heap histogram and a heap dump, and fix it
- [ ] I can explain the `final` field guarantee of JLS §17.5, recognize code that publishes `this` early, and restructure it
- [ ] I can explain TLAB allocation, the generational hypothesis and escape analysis, and measure the allocations of a piece of code

## Further reading

- [The Java Language Specification, Chapter 8](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html): classes, fields, constructors, initializers and nested classes.
- [The Java Language Specification, §12.5](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.5): creation of new class instances, with worked examples.
- [The Java Language Specification, §17.5](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.5): `final` field semantics.
- [Java SE 21 Troubleshooting Guide: Troubleshoot Memory Leaks](https://docs.oracle.com/en/java/javase/21/troubleshoot/troubleshooting-memory-leaks.html): histograms, heap dumps and the tools to read them.
- [JEP 513: Flexible Constructor Bodies](https://openjdk.org/jeps/513): what changes in constructors in JDK 25, and why.

[^jls-4-3-1]: [Java Language Specification, Java SE 21, §4.3.1 Objects](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.3.1)
[^jls-4-12-4]: [Java Language Specification, Java SE 21, §4.12.4 `final` Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4)
[^jls-4-12-5]: [Java Language Specification, Java SE 21, §4.12.5 Initial Values of Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.5)
[^jls-8]: [Java Language Specification, Java SE 21, Chapter 8 Classes (introduction)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html)
[^jls-8-1-1-4]: [Java Language Specification, Java SE 21, §8.1.1.4 `static` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.4)
[^jls-8-1-3]: [Java Language Specification, Java SE 21, §8.1.3 Inner Classes and Enclosing Instances](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.3)
[^jls-8-3-1-1]: [Java Language Specification, Java SE 21, §8.3.1.1 `static` Fields](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.3.1.1)
[^jls-8-3-1-2]: [Java Language Specification, Java SE 21, §8.3.1.2 `final` Fields](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.3.1.2)
[^jls-8-3-2]: [Java Language Specification, Java SE 21, §8.3.2 Field Initialization](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.3.2)
[^jls-8-4-3-2]: [Java Language Specification, Java SE 21, §8.4.3.2 `static` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.3.2)
[^jls-8-6]: [Java Language Specification, Java SE 21, §8.6 Instance Initializers](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.6)
[^jls-8-7]: [Java Language Specification, Java SE 21, §8.7 Static Initializers](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.7)
[^jls-8-8]: [Java Language Specification, Java SE 21, §8.8 Constructor Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8)
[^jls-8-8-1]: [Java Language Specification, Java SE 21, §8.8.1 Formal Parameters (of constructors)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.1)
[^jls-8-8-7]: [Java Language Specification, Java SE 21, §8.8.7 Constructor Body](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.7)
[^jls-8-8-7-1]: [Java Language Specification, Java SE 21, §8.8.7.1 Explicit Constructor Invocations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.7.1)
[^jls-8-8-9]: [Java Language Specification, Java SE 21, §8.8.9 Default Constructor](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.9)
[^jls-16-9]: [Java Language Specification, Java SE 21, §16.9 Definite Assignment, Constructors, and Instance Initializers](https://docs.oracle.com/javase/specs/jls/se21/html/jls-16.html#jls-16.9)
[^jls-12-4-1]: [Java Language Specification, Java SE 21, §12.4.1 When Initialization Occurs](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.4.1)
[^jls-12-4-2]: [Java Language Specification, Java SE 21, §12.4.2 Detailed Initialization Procedure](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.4.2)
[^jls-12-5]: [Java Language Specification, Java SE 21, §12.5 Creation of New Class Instances](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.5)
[^jls-12-6]: [Java Language Specification, Java SE 21, §12.6 Finalization of Class Instances](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.6)
[^jls-12-7]: [Java Language Specification, Java SE 21, §12.7 Unloading of Classes and Interfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.7)
[^jls-13-1]: [Java Language Specification, Java SE 21, §13.1 The Form of a Binary (binary names)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.1)
[^jls-14-3]: [Java Language Specification, Java SE 21, §14.3 Local Class and Interface Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.3)
[^jls-15-8-3]: [Java Language Specification, Java SE 21, §15.8.3 `this`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.8.3)
[^jls-15-8-4]: [Java Language Specification, Java SE 21, §15.8.4 Qualified `this`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.8.4)
[^jls-15-9]: [Java Language Specification, Java SE 21, §15.9 Class Instance Creation Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.9)
[^jls-15-9-2]: [Java Language Specification, Java SE 21, §15.9.2 Determining Enclosing Instances](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.9.2)
[^jls-15-9-4]: [Java Language Specification, Java SE 21, §15.9.4 Run-Time Evaluation of Class Instance Creation Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.9.4)
[^jls-15-9-5]: [Java Language Specification, Java SE 21, §15.9.5 Anonymous Class Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.9.5)
[^jls-15-11-1]: [Java Language Specification, Java SE 21, §15.11.1 Field Access Using a Primary](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.11.1)
[^jls-15-12-4-4]: [Java Language Specification, Java SE 21, §15.12.4.4 Locate Method to Invoke](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.4)
[^jls-15-21-3]: [Java Language Specification, Java SE 21, §15.21.3 Reference Equality Operators `==` and `!=`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.3)
[^jls-17-5]: [Java Language Specification, Java SE 21, §17.5 `final` Field Semantics](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.5)
[^jvms-2-5-3]: [Java Virtual Machine Specification, Java SE 21, §2.5.3 Heap](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html#jvms-2.5.3)
[^jvms-2-9-1]: [Java Virtual Machine Specification, Java SE 21, §2.9.1 Instance Initialization Methods](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html#jvms-2.9.1)
[^jvms-2-9-2]: [Java Virtual Machine Specification, Java SE 21, §2.9.2 Class Initialization Methods](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html#jvms-2.9.2)
[^object-equals]: [Object.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#equals(java.lang.Object))
[^objects-requirenonnull]: [Objects.requireNonNull(T, String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#requireNonNull(T,java.lang.String))
[^hashmap]: [HashMap (Java SE 21 API): All Implemented Interfaces](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)
[^map-unmodifiable]: [Map (Java SE 21 API): Unmodifiable Maps](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#unmodifiable)
[^thread-alloc]: [com.sun.management.ThreadMXBean.getCurrentThreadAllocatedBytes() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html#getCurrentThreadAllocatedBytes())
[^java-npe]: [JDK 21 Tool Specifications: java, Advanced Runtime Options (`-XX:+ShowCodeDetailsInExceptionMessages`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#advanced-runtime-options-for-java)
[^java-ea]: [JDK 21 Tool Specifications: java, Advanced JIT Compiler Options (`-XX:+DoEscapeAnalysis`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#advanced-jit-compiler-options-for-java)
[^javac-g]: [JDK 21 Tool Specifications: javac, `-g`](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-g)
[^javac-this-escape]: [JDK 21 Tool Specifications: javac, `-Xlint` keys (`this-escape`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-Xlint-custom)
[^javac17]: [JDK 17 Tool Specifications: javac, `-Xlint` keys](https://docs.oracle.com/en/java/javase/17/docs/specs/man/javac.html#option-Xlint-custom)
[^javac-lint-static]: [JDK 21 Tool Specifications: javac, `-Xlint` keys (`static`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-Xlint-custom)
[^jls-6-3]: [Java Language Specification, Java SE 21, §6.3 Scope of a Declaration](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.3)
[^jcmd]: [JDK 21 Tool Specifications: jcmd, `GC.class_histogram` and `GC.heap_dump`](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html)
[^jdk18-outer-this]: [JDK 18 Release Notes: Enclosing Instance Fields Omitted from Inner Classes That Don't Use Them](https://www.oracle.com/java/technologies/javase/18-relnote-issues.html)
[^jdk-8271623]: [JDK-8271623: Omit enclosing instance fields from inner classes that don't use it (fixed in JDK 18)](https://bugs.openjdk.org/browse/JDK-8271623)
[^jdk-8015831]: [JDK-8015831: Add lint check for calling overridable methods from a constructor (fixed in JDK 21)](https://bugs.openjdk.org/browse/JDK-8015831)
[^jep358]: [JEP 358: Helpful NullPointerExceptions (JDK 14)](https://openjdk.org/jeps/358)
[^jep421]: [JEP 421: Deprecate Finalization for Removal (JDK 18)](https://openjdk.org/jeps/421)
[^jep513]: [JEP 513: Flexible Constructor Bodies (JDK 25)](https://openjdk.org/jeps/513)
[^serialization-inner]: [Java Object Serialization Specification (Java SE 21), §1.10 The Serializable Interface (note on inner classes)](https://docs.oracle.com/en/java/javase/21/docs/specs/serialization/serial-arch.html#the-serializable-interface)
[^hotspot-ea]: [Java SE 21 HotSpot Virtual Machine Guide: Escape Analysis](https://docs.oracle.com/en/java/javase/21/vm/java-hotspot-virtual-machine-performance-enhancements.html)
[^gc-generations]: [Java SE 21 Garbage Collection Tuning Guide: Garbage Collector Implementation (Generational Garbage Collection, Generations)](https://docs.oracle.com/en/java/javase/21/gctuning/garbage-collector-implementation1.html)
[^tsg-leaks]: [Java SE 21 Troubleshooting Guide: Troubleshoot Memory Leaks](https://docs.oracle.com/en/java/javase/21/troubleshoot/troubleshooting-memory-leaks.html)
[^glossary-tlab]: [HotSpot Glossary of Terms: TLAB](https://openjdk.org/groups/hotspot/docs/HotSpotGlossary.html)
