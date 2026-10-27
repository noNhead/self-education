---
id: java.oop.inheritance-and-polymorphism
title: "Inheritance and polymorphism"
lang: en
track: Dev/Java
module: 02-oop
order: 30
level: junior
levels: [junior, middle, senior]
interview_relevance: high
optional: false
outcomes:
  junior:
    - "Extend a class, chain constructors with super(...), and override methods with @Override and super.method()"
    - "Use upcasts, downcasts and instanceof without a ClassCastException"
    - "Decide between inheritance and composition for a simple design"
  middle:
    - "Explain how a virtual call is resolved: the signature at compile time, invokevirtual and method selection at run time"
    - "Apply the overriding rules (signature, covariant return types, access, exceptions) and tell overriding from hiding and overloading"
    - "Recognize the fragile base class problem and replace inheritance with composition"
  senior:
    - "Diagnose bugs caused by overridable calls in constructors and by subclasses that break their superclass's contract"
    - "Predict what happens to existing subclasses when a base class changes in a new library version"
    - "Explain how HotSpot devirtualizes calls and why megamorphic call sites are slower"
prerequisites:
  - java.oop.classes-and-objects
  - java.basics.methods
tags: [inheritance, polymorphism, overriding, dynamic-dispatch, casting, composition, binary-compatibility, jit]
applies_to: "Java SE 17+ (examples run on JDK 17 HotSpot; changes up to JDK 25 are noted)"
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
  - id: jls-21-ch9
    title: "The Java Language Specification, Java SE 21: Chapter 9, Interfaces"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html
    tier: 1
  - id: jls-21-ch12
    title: "The Java Language Specification, Java SE 21: Chapter 12, Execution"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html
    tier: 1
  - id: jls-21-ch13
    title: "The Java Language Specification, Java SE 21: Chapter 13, Binary Compatibility"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html
    tier: 1
  - id: jls-21-ch15
    title: "The Java Language Specification, Java SE 21: Chapter 15, Expressions"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html
    tier: 1
  - id: jvms-21-ch2
    title: "The Java Virtual Machine Specification, Java SE 21: Chapter 2, The Structure of the Java Virtual Machine"
    url: https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html
    tier: 1
  - id: jvms-21-ch4
    title: "The Java Virtual Machine Specification, Java SE 21: Chapter 4, The class File Format"
    url: https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html
    tier: 1
  - id: jvms-21-ch5
    title: "The Java Virtual Machine Specification, Java SE 21: Chapter 5, Loading, Linking, and Initializing"
    url: https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html
    tier: 1
  - id: jvms-21-ch6
    title: "The Java Virtual Machine Specification, Java SE 21: Chapter 6, The Java Virtual Machine Instruction Set"
    url: https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html
    tier: 1
  - id: jdk21-api
    title: "Java SE 21 API: Object, String, ClassCastException, AbstractCollection, HashSet, Collections, Objects, Date, Properties, java.sql.Timestamp"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html
    tier: 1
  - id: jdk21-javac
    title: "Java Development Kit Version 21 Tool Specifications: javac"
    url: https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html
    tier: 1
  - id: jep-181
    title: "JEP 181: Nest-Based Access Control"
    url: https://openjdk.org/jeps/181
    tier: 1
  - id: jep-394
    title: "JEP 394: Pattern Matching for instanceof"
    url: https://openjdk.org/jeps/394
    tier: 1
  - id: jep-513
    title: "JEP 513: Flexible Constructor Bodies"
    url: https://openjdk.org/jeps/513
    tier: 1
  - id: hotspot-virtualcalls
    title: "OpenJDK HotSpot Wiki: VirtualCalls"
    url: https://wiki.openjdk.org/display/HotSpot/VirtualCalls
    tier: 1
  - id: hotspot-perftech
    title: "OpenJDK HotSpot Wiki: Performance techniques used in the Hotspot JVM"
    url: https://wiki.openjdk.org/display/HotSpot/PerformanceTechniques
    tier: 1
  - id: hotspot-glossary
    title: "HotSpot Glossary of Terms (OpenJDK)"
    url: https://openjdk.org/groups/hotspot/docs/HotSpotGlossary.html
    tier: 1
  - id: jdk17u-source
    title: "OpenJDK jdk17u source: opto/doCall.cpp, opto/c2_globals.hpp, runtime/globals.hpp, c1/c1_GraphBuilder.cpp"
    url: https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/opto/doCall.cpp
    tier: 1
  - id: java-tutorials-inheritance
    title: "The Java Tutorials (Oracle, written for JDK 8): Interfaces and Inheritance"
    url: https://docs.oracle.com/javase/tutorial/java/IandI/subclasses.html
    tier: 1
  - id: liskov-wing-1994
    title: "Barbara Liskov and Jeannette Wing: A Behavioral Notion of Subtyping, ACM TOPLAS 16(6), 1994"
    url: https://www.cs.cmu.edu/~wing/publications/LiskovWing94.pdf
    tier: 2
  - id: mikhajlov-sekerinski-1998
    title: "Leonid Mikhajlov and Emil Sekerinski: A Study of the Fragile Base Class Problem, ECOOP 1998, LNCS 1445"
    url: https://experts.mcmaster.ca/scholarly-works/1406792
    tier: 2
verification:
  status: verified
  checked_at: 2026-10-27
  checked_by: [verify-content]
---

# Inheritance and polymorphism

> **Why it matters:** every Java class except `Object` has a superclass,[^jls-8-1-4] and frameworks, collections and your own domain models rely on subclasses that override methods. A junior needs `extends`, `super`, overriding and casts to read and write everyday code. A middle developer needs to know how a call finds its method, and why inheriting from a class you do not control can break silently. A senior engineer meets inheritance in incidents: half-built objects, subclasses that break their superclass's contract, `IncompatibleClassChangeError` after a library upgrade, and hot call sites the JIT compiler cannot inline.

## TL;DR

- `class B extends A` makes `B` a subclass of `A`. `B` inherits the accessible, non-`private` members of `A`, but never its constructors. Every class except `Object` has exactly one direct superclass, and it is `Object` when there is no `extends` clause.[^jls-8-1-4][^jls-8-2]
- A constructor always starts by running a superclass constructor, explicitly with `super(...)` or implicitly with `super()`, so object creation runs the constructors all the way up to `Object`.[^jls-8-8-7][^jls-12-5]
- An instance method with the same signature as an inherited one **overrides** it, and the method that runs is chosen at run time from the class of the object (**dynamic dispatch**). `static` methods and fields are **hidden** instead, and chosen from the compile-time type.[^jls-8-4-8-1][^jls-8-4-8-2][^jls-15-12-4-4][^jls-15-11-1]
- An overriding method may return a subtype, must not reduce access, and must not throw checked exceptions the overridden method does not allow; `@Override` makes the compiler check that a method really overrides.[^jls-8-4-8-3][^jls-9-6-4-4]
- An upcast never fails at run time; a downcast is checked at run time and throws `ClassCastException` if the object is of another class, which `instanceof` lets you test first.[^jls-5-1-5][^jls-5-1-6][^jls-15-20-2]
- Inheritance ties a subclass to the implementation of its superclass. In production this shows up as overridable calls in constructors, subclasses that break the superclass's contract, linkage errors after a base class changes, and polymorphic call sites that the JIT compiler cannot inline.[^fbc][^jep513][^jls-13-4-17][^hotspot-perf]

## Junior: extends, super and overriding

### A subclass extends a superclass

The `extends` clause names the **direct superclass** of a class. The superclass relationship is transitive: a superclass of your superclass is also your superclass, and your class is a **subclass** of each of them.[^jls-8-1-4] A class has only one direct superclass, which the Java Tutorials call single inheritance; if you write no `extends` clause, the direct superclass is `Object`.[^tut-subclasses][^jls-8-1-4] A class can also implement any number of interfaces, which is the topic of [Interfaces and abstract classes](../interfaces-and-abstract-classes/).

What a subclass gets:

- **Inherited members.** The members of a class are the members inherited from its direct superclass and superinterfaces plus the members it declares. `private` members are not inherited, and a subclass in another package inherits only the `protected` and `public` ones.[^jls-8-2] Access modifiers themselves are covered in [Encapsulation, packages and access modifiers](../encapsulation-and-packages/).
- **Not constructors.** Constructors, static initializers and instance initializers are not members, so they are never inherited.[^jls-8-2]
- **Private fields still exist.** A `private` field is never inherited,[^jls-8-3] but an object of the subclass still has it: object creation allocates all the instance variables declared in the class and in each of its superclasses.[^jls-12-5] Code in the subclass reaches such a field through methods of the superclass it can access.[^tut-subclasses] (A `private` field can be accessible to a subclass when both are nested in the same top level class, as in the examples below, but it is still not inherited.[^jls-8-3])

### Constructors chain up to Object

If a constructor does not begin with `this(...)` or `super(...)`, it implicitly begins with `super();`, a call of the direct superclass's constructor without arguments.[^jls-8-8-7] That call fails to compile when the superclass has no such constructor:

<!-- snippet -->
```java title="Card.java"
class Account {
    private final String id;

    Account(String id) {
        this.id = id;
    }
}

class CardAccount extends Account {
    private final String cardNumber;

    CardAccount(String id, String cardNumber) {
        this.cardNumber = cardNumber;
    }
}
```

JDK 17's javac reports:

```text
Card.java:12: error: constructor Account in class Account cannot be applied to given types;
    CardAccount(String id, String cardNumber) {
                                              ^
  required: String
  found:    no arguments
  reason: actual and formal argument lists differ in length
1 error
```

The fix is to pass on what the superclass needs: `super(id);` as the first statement. A class with no constructor at all has the same problem, because its default constructor calls `super()` too: it is a compile-time error if the superclass has no accessible constructor without arguments.[^jls-8-8-9] Until JDK 25, `super(...)` must be the first statement of the constructor body.[^jls-8-8-7][^jep513]

Each superclass constructor in turn calls its own superclass constructor, so creating an object runs the constructors from `Object` downwards, and the superclass part of the object is initialized before the subclass's field initializers run.[^jls-12-5] The exact order is in [Classes and objects](../classes-and-objects/).

### Overriding a method

A subclass can declare an instance method with the same signature as an inherited one. That method **overrides** the inherited one.[^jls-8-4-8-1] Here a savings account replaces the monthly fee and extends the description:

```java title="Accounts.java"
public class Accounts {
    static class Account {
        private final String id;
        protected long balanceCents;

        Account(String id, long balanceCents) {
            this.id = id;
            this.balanceCents = balanceCents;
        }

        long monthlyFeeCents() {
            return 500;
        }

        String describe() {
            return id + " balance " + balanceCents;
        }
    }

    static class SavingsAccount extends Account {
        private final int rateBasisPoints;

        SavingsAccount(String id, long balanceCents, int rateBasisPoints) {
            super(id, balanceCents);                  // run Account's constructor first
            this.rateBasisPoints = rateBasisPoints;
        }

        @Override
        long monthlyFeeCents() {
            return 0;                                 // savings accounts are free
        }

        @Override
        String describe() {
            return super.describe() + ", rate " + rateBasisPoints + " bp";
        }
    }

    public static void main(String[] args) {
        Account[] accounts = {
            new Account("CHK-1", 120_000),
            new SavingsAccount("SAV-2", 900_000, 250)
        };
        for (Account a : accounts) {
            System.out.println(a.describe() + ", fee " + a.monthlyFeeCents());
        }
        Object o = accounts[1];
        System.out.println(o.getClass().getSimpleName() + " is an Object: " + (o instanceof Object));
    }
}
```

Output:

```text
CHK-1 balance 120000, fee 500
SAV-2 balance 900000, rate 250 bp, fee 0
SavingsAccount is an Object: true
```

- **Dynamic dispatch.** Both calls in the loop are written against the type `Account`, yet for the second element the methods of `SavingsAccount` run. For an instance method, the method to invoke is looked up at run time, starting from the actual class of the target object.[^jls-15-12-4-4] The Java Tutorials call this **virtual method invocation** and present it as an aspect of **polymorphism**: one variable type, different behaviour depending on the object.[^tut-polymorphism]
- **`super.describe()`** calls the superclass's version from inside the override. For a `super.` call, overriding is not allowed: the method of the superclass is the one invoked.[^jls-15-12-4-4]
- **`private` field `id`.** `SavingsAccount` does not inherit `id`, yet the object has it, and `Account.describe()`, called through `super`, reads it.[^jls-8-3][^jls-12-5]
- **`@Override`** tells the compiler that the method is meant to override. If it does not override or implement a method of a supertype (and is not an override-equivalent of a `public` method of `Object`), compilation fails.[^jls-9-6-4-4] A typo then becomes an error instead of a new method:

<!-- snippet -->
```java title="Fee.java"
class Account {
    long monthlyFeeCents() {
        return 500;
    }
}

class StudentAccount extends Account {
    @Override
    long monthlyFeesCents() {
        return 0;
    }
}
```

```text
Fee.java:8: error: method does not override or implement a method from a supertype
    @Override
    ^
1 error
```

Without `@Override`, this compiles, and student accounts silently keep paying the fee of 500.

### The Object class

`Object` is a superclass of every other class, and all class and array types inherit its methods.[^jls-4-3-2] The ones you meet first are `toString`, `equals`, `hashCode` and `getClass`; `getClass`, `notify`, `notifyAll` and the `wait` methods are `final`, so you cannot override them.[^object-api] Unless a class overrides it, `toString` returns the class name, `@` and the hash code in hexadecimal.[^object-tostring] How to override `equals`, `hashCode` and `toString` correctly is the topic of [equals(), hashCode() and toString()](../equals-hashcode-tostring/).

### Upcasting, downcasting and instanceof

Assigning a subclass object to a variable of a superclass type is a **widening reference conversion** (an "upcast"). It needs no cast and never throws at run time.[^jls-5-1-5] Going the other way is a **narrowing reference conversion** (a "downcast"): it needs a cast, and a run-time test that throws `ClassCastException` if the object is not an instance of the target type.[^jls-5-1-6][^jls-15-16]

```java title="Casts.java"
public class Casts {
    static class Payment {
        final long amountCents;
        Payment(long amountCents) { this.amountCents = amountCents; }
    }

    static class CardPayment extends Payment {
        final String maskedPan;
        CardPayment(long amountCents, String maskedPan) {
            super(amountCents);
            this.maskedPan = maskedPan;
        }
    }

    static class BankTransfer extends Payment {
        final String iban;
        BankTransfer(long amountCents, String iban) {
            super(amountCents);
            this.iban = iban;
        }
    }

    public static void main(String[] args) {
        Payment p = new CardPayment(4_200, "**** 4242");  // upcast: implicit
        System.out.println(p.amountCents);                 // only Payment members visible

        if (p instanceof CardPayment) {
            CardPayment card = (CardPayment) p;            // downcast: checked at run time
            System.out.println(card.maskedPan);
        }
        if (p instanceof CardPayment c && c.amountCents > 1_000) {  // pattern, Java 16+
            System.out.println("large card payment " + c.maskedPan);
        }
        System.out.println(p instanceof BankTransfer);
        Payment none = null;
        System.out.println(none instanceof Payment);

        BankTransfer t = (BankTransfer) p;                 // compiles, fails at run time
    }
}
```

Output with JDK 17:

```text
4200
**** 4242
large card payment **** 4242
false
false
Exception in thread "main" java.lang.ClassCastException: class Casts$CardPayment cannot be cast to class Casts$BankTransfer (Casts$CardPayment and Casts$BankTransfer are in unnamed module of loader 'app')
	at Casts.main(Casts.java:38)
```

- The variable's type decides which members you can use: through `p` you see only what `Payment` declares.[^jls-15-11-1]
- `x instanceof T` is `true` when `x` could be cast to `T` without a `ClassCastException`, and always `false` for `null`.[^jls-15-20-2]
- `p instanceof CardPayment c` is the pattern matching form, final since Java 16: when it is `true`, it also declares `c` and assigns it.[^jep394][^jls-15-20-2] Patterns in depth are in [Pattern matching](../../03-core-apis/pattern-matching/).
- `(BankTransfer) p` compiles because a `Payment` variable could hold a `BankTransfer`; the check happens at run time.[^jls-15-16] A cast between types that can never hold the same object does not compile at all: `(String) amount` for an `Integer amount` gives `error: incompatible types: Integer cannot be converted to String` in javac 17.[^jls-15-16][^jls-15-20-2]

### final classes and methods

A `final` class cannot have subclasses, and a `final` method cannot be overridden or hidden.[^jls-8-1-4][^jls-8-4-3-3] `String` is a `final` class,[^string-api] and javac 17 rejects both attempts:

```text
Money.java:1: error: cannot inherit from final String
class SafeString extends String {
                         ^
1 error
```

```text
Final.java:8: error: post(long) in SneakyLedger cannot override post(long) in Ledger
    void post(long cents) {
         ^
  overridden method is final
1 error
```

The Java Tutorials suggest making a method `final` when its implementation is critical to the consistent state of the object, and say that methods called from constructors should generally be `final`.[^tut-final] Between "anyone may extend" and `final` there is `sealed`, which lists the permitted direct subclasses;[^jls-8-1-1-2] it is covered in [Records, enums and sealed types](../records-enums-sealed/).

### Inheritance or composition?

There are two ways to reuse a class: **inheritance** (`class SavingsAccount extends Account`: a savings account *is an* account) and **composition** (`class Statement { private final Account account; ... }`: a statement *has an* account and calls its methods).

Inheritance is a promise to every caller: any code written for `Account` must also work for a `SavingsAccount`. Liskov and Wing put it as: objects of the subtype ought to behave the same as those of the supertype as far as any program using supertype objects can tell.[^liskov-wing] So before you write `extends`, ask:

- Can every object of the new class be used wherever the superclass is expected, without surprising that code?
- Do you want *all* the public methods of the superclass on your class, forever?
- Does the superclass exist to be extended (documented for it, under your control or designed as a base class)?

If any answer is "no", hold an object of the other class in a field instead. The [Middle](#middle-how-a-call-is-dispatched-and-what-overriding-requires) layer shows what goes wrong otherwise, with a billing example.

## Middle: how a call is dispatched and what overriding requires

### Two decisions: the signature at compile time, the method at run time

A method call is resolved in two steps.

1. **At compile time** javac determines the method to call from the compile-time type of the target and the argument types (overload resolution, covered in [Methods and parameter passing](../../01-basics/methods/)), and the **invocation mode**: `static` for a `static` method, `super` for `super.m()`, `interface` when the type is an interface, and `virtual` otherwise.[^jls-15-12-3]
2. **At run time**, for `virtual` and `interface` calls, a dynamic method lookup starts from the actual class of the target object, searches it and then its superclasses for a method that overrides the one chosen at compile time, and invokes the first one it finds. A `private` method is invoked directly, without lookup.[^jls-15-12-4-4]

The JVM performs step 2 in the `invokevirtual` instruction: it selects a method with respect to the class of the object on the operand stack and the method resolved from the instruction's symbolic reference.[^jvms-invokevirtual] Selection searches that class, then its direct superclass and so on, for a method that can override the resolved one; a resolved `private` method is selected as is.[^jvms-5-4-6] The diagram shows the flow for `a.kind()` where `a` has the type `Account`.[^jls-15-12-3][^jvms-5-4-6]

```mermaid
flowchart TD
  src["Source: a.kind(), a declared as Account"] -->|"javac"| sig["Compile-time choice: Account.kind() signature, mode virtual"]
  sig -->|"emits"| bc["invokevirtual Account.kind"]
  bc -->|"run time"| cls["Take the class of the object in a"]
  cls --> search{"Does this class override kind()?"}
  search -->|"yes"| run["Invoke that method"]
  search -->|"no"| up["Move to the direct superclass"]
  up --> search
```

Fields, `static` methods and `private` methods do not take part in this lookup.[^jls-15-11-1][^jls-15-12-4-4] This program shows all four cases:

```java title="Hiding.java"
public class Hiding {
    static class Account {
        String type = "account";
        static String bank() { return "ACME"; }
        String kind() { return "account"; }
        private String secret() { return "account secret"; }
        String reveal() { return secret(); }
    }

    static class Savings extends Account {
        String type = "savings";                          // hides Account.type
        static String bank() { return "ACME Savings"; }   // hides Account.bank()
        @Override
        String kind() { return "savings"; }               // overrides Account.kind()
        String secret() { return "savings secret"; }      // a new method, not an override
    }

    public static void main(String[] args) {
        Account a = new Savings();
        System.out.println(a.kind());
        System.out.println(a.type);
        System.out.println(((Savings) a).type);
        System.out.println(a.bank());
        System.out.println(a.reveal());
    }
}
```

Output:

```text
savings
account
savings
ACME
account secret
```

`javap -c Hiding.class` shows what javac 17 emitted for `main` (excerpt):

```text
      12: invokevirtual #16                 // Method Hiding$Account.kind:()Ljava/lang/String;
      ...
      22: getfield      #28                 // Field Hiding$Account.type:Ljava/lang/String;
      ...
      32: checkcast     #7                  // class Hiding$Savings
      35: getfield      #32                 // Field Hiding$Savings.type:Ljava/lang/String;
      ...
      46: invokestatic  #33                 // Method Hiding$Account.bank:()Ljava/lang/String;
      ...
      56: invokevirtual #36                 // Method Hiding$Account.reveal:()Ljava/lang/String;
```

- **`a.kind()`** names `Account.kind` in the bytecode, yet runs `Savings.kind`: `invokevirtual` selects by the class of the object.[^jvms-invokevirtual][^jvms-5-4-6]
- **`a.type`** is a `getfield` of `Account.type`. A field access is bound by the compile-time type of the expression, not by the run-time class; a `Savings` object contains two fields named `type`.[^jls-15-11-1] A field with the same name in a subclass **hides** the superclass field, even with a different type.[^jls-8-3] The Java Tutorials do not recommend hiding fields, because it makes code difficult to read.[^tut-hidevariables]
- **`a.bank()`** compiled to `invokestatic Account.bank`: a `static` method is chosen from the compile-time type, so `Savings.bank` **hides** `Account.bank` instead of overriding it.[^jls-8-4-8-2][^jvms-invokestatic] javac's `-Xlint:static` warns about accessing a `static` member through an instance;[^javac-lint] for this line javac 17 reports `static method should be qualified by type name, Account, instead of by an expression`.
- **`a.reveal()`** printed `account secret`. A `private` method is not inherited and cannot be overridden, so `Savings.secret()` is an unrelated method.[^jls-8-4-8-3] javac 17 emitted `invokevirtual` for the private call inside `reveal()` (since JDK 11, nest-based access control allows `invokevirtual` for private methods[^jep181]), and the JVM selects a resolved `private` method itself, without looking at subclasses.[^jvms-5-4-6]
- **`super.describe()`** in `Accounts` above compiles to `invokespecial`, which invokes the method of the superclass directly.[^jvms-invokespecial][^jls-15-12-4-4]

### The overriding rules

An instance method `mC` in class `C` overrides `mA` in class `A` when `C` is a subclass of `A`, the signature of `mC` is a subsignature of that of `mA` (same name and parameter types, or the erasure of them), and `mA` is `public`, `protected`, or package access in the same package.[^jls-8-4-8-1][^jls-8-4-2] On top of that, the compiler checks these rules (javac 17 messages from compiling each violation):

| Rule | What javac 17 reports when you break it |
|------|------------------------------------------|
| The return type is the same for `void` and primitives; for a reference type it may be a subtype (covariant return)[^jls-8-4-5][^jls-8-4-8-3] | `return type int is not compatible with long` |
| Access is not weaker: `public` stays `public`, `protected` becomes `protected` or `public`, package access must not become `private`[^jls-8-4-8-3] | `attempting to assign weaker access privileges; was public` |
| No checked exception that the overridden method's `throws` clause does not allow[^jls-8-4-8-3] | `overridden method does not throw IOException` |
| An instance method cannot override a `static` one, and a `static` method cannot hide an instance one[^jls-8-4-8-1][^jls-8-4-8-2] | `overridden method is static` (instance method in the subclass) or `overriding method is static` (`static` method in the subclass) |
| A `final` method cannot be overridden[^jls-8-4-3-3] | `overridden method is final` |

Two cases look like overriding but are not. A `private` method can be "redeclared" by a subclass with any return type and `throws` clause, because it is not overridden at all.[^jls-8-4-8-3] And a package-access method is overridden only from the same package: a subclass in another package that declares the same method declares a new one.[^jls-8-4-8-1]

**Covariant return types** let an override return a more specific type.[^jls-8-4-5] Here the override also widens access to `public` and drops the checked exception, which are both allowed:[^jls-8-4-8-3]

```java title="Covariant.java"
import java.io.IOException;

public class Covariant {
    static class Quote {
        final long rate;
        Quote(long rate) { this.rate = rate; }
    }

    static class FxQuote extends Quote {
        final String pair;
        FxQuote(long rate, String pair) { super(rate); this.pair = pair; }
    }

    static class QuoteSource {
        Quote latest() throws IOException {
            return new Quote(100);
        }
    }

    static class FxQuoteSource extends QuoteSource {
        @Override
        public FxQuote latest() {                     // wider access, subtype result, no throws
            return new FxQuote(108, "EUR/USD");
        }
    }

    public static void main(String[] args) throws IOException {
        FxQuoteSource fx = new FxQuoteSource();
        FxQuote q = fx.latest();                      // no cast, no IOException to handle
        System.out.println(q.pair + " " + q.rate);
        QuoteSource any = fx;
        System.out.println(any.latest().getClass().getSimpleName());
    }
}
```

Output:

```text
EUR/USD 108
FxQuote
```

In the class file, no two methods may have the same name and descriptor, and a method descriptor includes the return type.[^jvms-4-6][^jvms-4-3-3] So `javap -p 'Covariant$FxQuoteSource.class'` lists two `latest` methods:

```text
class Covariant$FxQuoteSource extends Covariant$QuoteSource {
  Covariant$FxQuoteSource();
  public Covariant$FxQuote latest();
  public Covariant$Quote latest() throws java.io.IOException;
}
```

The second one is a **bridge method** generated by javac (`javap -v` shows its flags `ACC_PUBLIC, ACC_BRIDGE, ACC_SYNTHETIC`): it has the old descriptor, so calls compiled against `QuoteSource.latest()` still find an override, and its code (`javap -c`) is one `invokevirtual` of the new `latest()`.[^jls-15-12-4-5][^jvms-4-6][^jvms-5-4-6]

**Overloading is not overriding.** A method with the same name but different parameter types is an overload, chosen at compile time ([Methods and parameter passing](../../01-basics/methods/)). The JLS gives the classic mistake as the reason `@Override` exists: writing `public boolean equals(Foo that)` instead of `equals(Object that)` overloads `equals`, and code that calls `equals(Object)` still runs the version inherited from `Object`.[^jls-9-6-4-4] The JDK has a real case: `java.sql.Timestamp` declares `equals(Timestamp)`, and its documentation says `equals(Object)` was added later "to fix the incorrect signature".[^timestamp-api]

### How HotSpot implements dispatch: vtables

The JLS notes that the dynamic lookup is often implemented with per-class method dispatch tables.[^jls-15-12-4-4] HotSpot does that; none of the following is required by the specification, but it explains what a virtual call costs.

- Every object header contains a **klass pointer** to the metadata of its class, and for Java objects that metadata contains a C++-style **vtable**.[^glossary-klass]
- A class's vtable has a slot for every virtual method the class or its superclasses respond to. It starts with the slots of the superclass, in the same positions, and a subclass replaces the inherited slots of the methods it overrides.[^hotspot-vcalls]
- When an `invokevirtual` is linked, the method is resolved to a vtable index. A vtable call then needs two loads (the klass pointer from the object, the slot from the vtable) and, in HotSpot, a third to get the method's entry point. A `final` method need not have a vtable slot at all.[^hotspot-vcalls]
- Interface calls use a similar structure, the itable.[^hotspot-vcalls]

In compiled code, call sites typically do not use the vtable-based calling sequence:[^hotspot-vcalls] the [Senior](#senior-inheritance-in-production) layer shows what the JIT compiler does instead.

### The fragile base class problem

A subclass sees more of its superclass than a caller does: overriding a method changes what the superclass's own code does when it calls that method ("self-use"). The JLS example of `Point.move` calling `clear()` shows it: for a `ColoredPoint`, the inherited `move` runs `ColoredPoint.clear`.[^jls-15-12-4-4] The subclass then depends on which of its methods the superclass calls, and when. Here a payments team bills 10 cents for every transfer id stored in a set:

```java title="Billing.java"
import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class Billing {
    // Inheritance: bill 10 cents for every transfer id we store
    static class BilledIdSet extends HashSet<String> {
        long billedCents;

        @Override
        public boolean add(String id) {
            billedCents += 10;
            return super.add(id);
        }

        @Override
        public boolean addAll(Collection<? extends String> ids) {
            billedCents += 10L * ids.size();
            return super.addAll(ids);             // HashSet.addAll calls add() for each id
        }
    }

    // Composition: hold a Set and forward to it
    static class BilledIds {
        private final Set<String> ids = new HashSet<>();
        long billedCents;

        boolean add(String id) {
            billedCents += 10;
            return ids.add(id);
        }

        boolean addAll(Collection<String> more) {
            billedCents += 10L * more.size();
            return ids.addAll(more);              // calls ids.add(), not BilledIds.add()
        }
    }

    public static void main(String[] args) {
        List<String> batch = List.of("T-1", "T-2", "T-3");
        BilledIdSet inherited = new BilledIdSet();
        inherited.addAll(batch);
        BilledIds composed = new BilledIds();
        composed.addAll(batch);
        System.out.println("inheritance: " + inherited.billedCents + " cents");
        System.out.println("composition: " + composed.billedCents + " cents");
    }
}
```

Output:

```text
inheritance: 60 cents
composition: 30 cents
```

Three transfers were billed twice. `HashSet` does not declare `addAll`; it inherits it from `AbstractCollection`,[^hashset-api] whose documented implementation iterates over the collection and adds each element with `add`. The same documentation notes that it throws `UnsupportedOperationException` unless `add` is overridden.[^abstractcollection-addall] So `super.addAll` called the overridden `add` three times, on top of the 30 cents already counted. The subclass is correct only for one particular implementation of its superclass, and a change in that implementation would change the bill again.

Mikhajlov and Sekerinski describe this as the **fragile base class problem**: in systems that use code inheritance for reuse, developers who do not know about the extensions may produce a seemingly acceptable revision of a base class that damages its extensions.[^fbc] The composed `BilledIds` depends only on what `Set.add` and `Set.addAll` do for callers, so `HashSet` can change internally without changing the bill. The JDK uses the same idea: `Collections.unmodifiableCollection` returns a view whose query operations "read through" to the wrapped collection.[^collections-unmodifiable] The diagram shows the two designs.

```mermaid
classDiagram
  class HashSet~String~
  class BilledIdSet {
    +add(String) boolean
    +addAll(Collection) boolean
  }
  class BilledIds {
    -Set~String~ ids
    +add(String) boolean
    +addAll(Collection) boolean
  }
  HashSet~String~ <|-- BilledIdSet : extends
  BilledIds o-- HashSet~String~ : holds and forwards
```

Composition has a cost: `BilledIds` is not a subtype of `Set`, so it cannot be passed where a `Set` is expected.[^jls-5-1-5] If it must be one, it implements `Set<String>` and forwards every method to the wrapped set, still without inheriting any implementation.

## Senior: inheritance in production

### Overridable calls in constructors

A superclass constructor that calls an overridable method runs the subclass's override before the subclass's own fields are initialized: the superclass constructor runs before the subclass's field initializers and constructor body.[^jls-12-5] [Classes and objects](../classes-and-objects/) shows the effect with default values; in production it is often a `NullPointerException` from validation code:

```java title="CrossBorder.java"
import java.util.Set;

public class CrossBorder {
    static class Payment {
        final long amountCents;

        Payment(long amountCents) {
            this.amountCents = amountCents;
            validate();                                   // overridable call
        }

        void validate() {
            if (amountCents <= 0) throw new IllegalArgumentException("amount " + amountCents);
        }
    }

    static class CrossBorderPayment extends Payment {
        private final Set<String> allowed = Set.of("EUR", "USD");
        private final String currency;

        CrossBorderPayment(long amountCents, String currency) {
            super(amountCents);                           // validate() runs inside
            this.currency = currency;
        }

        @Override
        void validate() {
            super.validate();
            if (!allowed.contains(currency)) throw new IllegalArgumentException(currency);
        }
    }

    public static void main(String[] args) {
        new CrossBorderPayment(5_000, "EUR");
    }
}
```

Output on JDK 17:

```text
Exception in thread "main" java.lang.NullPointerException: Cannot invoke "java.util.Set.contains(Object)" because "this.allowed" is null
	at CrossBorder$CrossBorderPayment.validate(CrossBorder.java:29)
	at CrossBorder$Payment.<init>(CrossBorder.java:9)
	at CrossBorder$CrossBorderPayment.<init>(CrossBorder.java:22)
	at CrossBorder.main(CrossBorder.java:34)
```

**How to recognize it.** The stack trace shows a subclass method called from a superclass `<init>` (a constructor) that is itself called from the subclass's `<init>`.[^jvms-2-9-1] The field that is `null` (or zero) is one that the subclass initializes, here `allowed`, even though it is `final` and has an initializer.[^jls-12-5]

**What to do.**

- JEP 513 quotes *Effective Java*, Item 19: "Constructors must not invoke overridable methods".[^jep513] Make such a method `private` or `final`, or the class `final` (`private` methods and the methods of a `final` class behave as if they were `final`[^jls-8-4-3-3]); the Java Tutorials say that methods called from constructors should generally be `final`.[^tut-final]
- JDK 21's javac warns about such constructors with `-Xlint:this-escape`, but only when a subclass could exist outside the module (or package) being compiled.[^javac-this-escape] JDK 17's javac rejects `-Xlint:this-escape` as an invalid flag.[^javac17-lint]
- Since JDK 25, a constructor may contain statements before `super(...)`, so a subclass can assign its own fields (those without initializers) before the superclass constructor runs.[^jep513]

### Subclasses that break the contract

Liskov and Wing's requirement is that any property proved about supertype objects also holds for subtype objects.[^liskov-wing] A subclass that compiles can still violate it, and the code that suffers is code written for the superclass, often far away. The JDK itself has two documented cases:

- **`java.sql.Timestamp extends java.util.Date`.** `Timestamp.equals(Object)` never returns `true` for an object that is not a `Timestamp`, so it is not symmetric with `Date.equals`. Its documentation recommends that code not treat `Timestamp` values generically as `Date` instances, and says that the inheritance "really denotes implementation inheritance, and not type inheritance".[^timestamp-api]
- **`java.util.Properties extends Hashtable`.** Because of the inheritance, `put` and `putAll` can insert keys or values that are not `String`s; their use is strongly discouraged, and `store` fails on such a "compromised" object.[^properties-api]

Here is how the first one turns into a duplicate settlement:

```java title="Settlement.java"
import java.sql.Timestamp;
import java.util.Date;
import java.util.HashSet;
import java.util.Set;

public class Settlement {
    public static void main(String[] args) {
        long millis = 1_700_000_000_000L;
        Date booked = new Date(millis);                 // from the booking service
        Timestamp settled = new Timestamp(millis);      // from a JDBC result set

        System.out.println(booked.equals(settled));
        System.out.println(settled.equals(booked));

        Set<Date> seen = new HashSet<>();
        seen.add(booked);
        System.out.println(seen.contains(settled));     // "already processed?"
    }
}
```

Output:

```text
true
false
false
```

`Date.equals` accepts any `Date` that represents the same millisecond, and a `Timestamp` is a `Date`.[^date-equals] `HashSet.contains(o)` is specified with `Objects.equals(o, e)`, which calls the `equals` of its first argument, here the `Timestamp`.[^hashset-contains][^objects-equals] So the answer to "have we seen this payment?" depends on which object came from the database. Symptoms like this (a duplicate that is not detected, a `contains` that is `false` for an element that "is there", a `put` that adds a second entry) come from the contract of `equals`, which is why the [equals(), hashCode() and toString()](../equals-hashcode-tostring/) lesson treats it in depth. [SOLID](../solid/) covers the Liskov substitution principle as a design rule.

### Changing a base class breaks binaries

A subclass compiled against version 1 of a library is often run against version 2 without being recompiled, for example after a dependency upgrade. JLS chapter 13 lists which changes to a class keep pre-existing binaries working:[^jls-13-4-2-3][^jls-13-4-17][^jls-13-4-16][^jls-13-4-19][^jls-13-4-7][^jls-13-4-12]

| Change in the base class | Effect on a pre-existing subclass or caller binary |
|--------------------------|----------------------------------------------------|
| The class becomes `final` | `IncompatibleClassChangeError` when a subclass binary is loaded[^jls-13-4-2-3] |
| A method becomes `final` | `IncompatibleClassChangeError` if a subclass overrides it[^jls-13-4-17] |
| A method becomes `abstract` | `AbstractMethodError` when it is invoked[^jls-13-4-16] |
| A method changes between `static` and instance | `IncompatibleClassChangeError` when it is used[^jls-13-4-19] |
| A member gets less access | a linkage error when the binary is resolved[^jls-13-4-7] |
| A method is deleted | `NoSuchMethodError` when a reference to it is linked, unless a superclass declares a matching method[^jls-13-4-12] |
| A method is added | does not break compatibility with pre-existing binaries[^jls-13-4-12] |

The JVM detects the first two while it creates the subclass: derivation throws `IncompatibleClassChangeError` if the direct superclass is `final`, or if the class declares an instance method that can override a `final` method of a superclass.[^jvms-5-3-5] To see it, compile a subclass against version 1, then recompile only the library:

<!-- snippet -->
```bash
javac -d out v1/Ledger.java app/AuditLedger.java   # v1: public void post(long cents)
java -cp out AuditLedger
javac -d out v2/Ledger.java                        # v2: public final void post(long cents)
java -cp out AuditLedger                           # AuditLedger was not recompiled
```

```text
audit 500
posted 500
Error: LinkageError occurred while loading main class AuditLedger
	java.lang.IncompatibleClassChangeError: class AuditLedger overrides final method Ledger.post(J)V
```

`AuditLedger` overrides `post` and calls `super.post`. In a service, the same error appears when the subclass is first loaded, which may be at startup or on the first request that needs it.[^jvms-5-3-5] Recompiling `AuditLedger` against version 2 turns it into the compile-time error `overridden method is final`.

The last row needs the most care: nothing fails, but behaviour can change. In version 2, a library's `PaymentProcessor.process` starts calling a new `protected` method:

<!-- snippet -->
```java title="PaymentProcessor.java"
public class PaymentProcessor {                    // v2; v1 printed "processed " + cents
    public void process(long cents) {
        notifyCustomer("processed " + cents);
    }

    protected void notifyCustomer(String text) {   // new in v2
        System.out.println("email to customer: " + text);
    }
}
```

An application subclass written against version 1 already had a `public void notifyCustomer(String)` for its own purposes:

<!-- snippet -->
```java title="FxProcessor.java"
public class FxProcessor extends PaymentProcessor {
    public void notifyCustomer(String text) {      // written against v1
        System.out.println("SMS to FX desk: " + text);
    }

    public static void main(String[] args) {
        new FxProcessor().process(500);
    }
}
```

With version 1, `process` printed `processed 500`. With version 2 and the old `FxProcessor.class`, it printed:

```text
SMS to FX desk: processed 500
```

The library's call is now dispatched to the subclass's method, because selection finds the subclass method that overrides the new one.[^jvms-5-4-6][^jls-15-12-4-4] Recompiling `FxProcessor` with `javac -Xlint:all` against version 2 gave no error and no warning (a `public` method may override a `protected` one[^jls-8-4-8-3]), and the program printed the same line. This is the fragile base class problem in its binary form.[^fbc]

What follows for a library or a shared base class:

- Decide at design time which classes are meant to be extended. A `final` class has no subclasses and a `sealed` class only the permitted ones, so no unknown subclass can depend on how their methods call each other; making a class `final` later is itself a binary-incompatible change.[^jls-8-1-1-2][^jls-13-4-2-3]
- `@Override` on every override turns some of these surprises into compile errors at the next recompilation: for example, a method removed from the base class makes the annotated subclass method an error.[^jls-9-6-4-4]
- `NoSuchMethodError`, `AbstractMethodError` and `IllegalAccessError` are subclasses of `IncompatibleClassChangeError`, which is a `LinkageError`.[^icce-api] The JLS guarantees that dynamic method lookup finds a method to invoke only if all classes have been consistently compiled; otherwise these errors can occur.[^jls-15-12-4-4] After an upgrade, such an error points to binaries compiled against a different version of a class than the one that runs.

### Megamorphic call sites and devirtualization

Virtual calls are everywhere in Java, so HotSpot works hard to avoid them. The HotSpot wiki describes the techniques:[^hotspot-perf]

- **Class hierarchy analysis (CHA).** If the loaded classes allow it, a virtual call is compiled like a direct call. The compiler registers a **dependency** (for example "method `Foo.bar` has no overrides"), and if a class is loaded later that invalidates it, the affected compiled code is deoptimized.[^hotspot-perf][^glossary-dependency]
- **Type profiles.** The interpreter and the tier-one compiler record, for every call site, the receiver classes they saw; HotSpot 17 records 2 by default (`TypeProfileWidth`).[^hotspot-perf][^globals-typeprofile] A call site with a lopsided profile is compiled with a check for the common class (or two), and the call on the fast path is often inlined.[^hotspot-perf]
- **Inline caches.** A call site without strong profile data starts unlinked, becomes monomorphic at the first call, and turns "megamorphic" when a second receiver class appears; megamorphic calls go through vtable or itable stubs.[^hotspot-perf][^hotspot-vcalls]

C2, the optimizing compiler, uses the type profile of a virtual call site if the site saw one class, two classes (bimorphic inlining, `UseBimorphicInlining`), or one class in at least 90% of the calls (`TypeProfileMajorReceiverPercent`); when no such tactic applies, it emits a virtual call.[^c2-docall][^c2-globals] This program runs one call site with one, two or three receiver classes:

```java title="Fees.java"
public class Fees {
    static abstract class FeeRule {
        abstract long fee(long amountCents);
    }
    static final class Flat extends FeeRule {
        long fee(long amountCents) { return 30; }
    }
    static final class Percent extends FeeRule {
        long fee(long amountCents) { return amountCents / 100; }
    }
    static final class Capped extends FeeRule {
        long fee(long amountCents) { return Math.min(amountCents / 50, 500); }
    }

    static long total(FeeRule[] rules, long amountCents) {
        long sum = 0;
        for (FeeRule rule : rules) {
            sum += rule.fee(amountCents);            // the call site
        }
        return sum;
    }

    static FeeRule make(int kind) {
        switch (kind) {
            case 0: return new Flat();
            case 1: return new Percent();
            default: return new Capped();
        }
    }

    public static void main(String[] args) {
        int kinds = args.length > 0 ? Integer.parseInt(args[0]) : 3;
        FeeRule[] rules = new FeeRule[3_000];
        for (int i = 0; i < rules.length; i++) rules[i] = make(i % kinds);
        long result = 0;
        for (int round = 0; round < 20_000; round++) result += total(rules, 10_000);
        System.out.println(kinds + " classes: " + result);
    }
}
```

Output of `java Fees`:

```text
3 classes: 6600000000
```

An excerpt of the inlining decisions for the call site with one and with three classes (JDK 17; indentation removed; the counts vary between runs):

<!-- snippet -->
```bash
java -XX:+UnlockDiagnosticVMOptions -XX:+PrintInlining Fees 1 | grep -E "::fee|TypeProfile"
java -XX:+UnlockDiagnosticVMOptions -XX:+PrintInlining Fees 3 | grep -E "::fee|TypeProfile"
```

```text
# one class at the call site
@ 31   Fees$Flat::fee (4 bytes)   inline (hot)
 \-> TypeProfile (932747/932747 counts) = Fees$Flat

# three classes, a third of the calls each
@ 31   Fees$FeeRule::fee (0 bytes)   virtual call
```

The C1 lines `no static binding`, which also appear, mean that the tier-one compiler could not bind the call statically and did not inline it.[^c1-graphbuilder] Inlining matters beyond saving a call: it widens the code the compiler optimizes at once, and a loop that contains a call is best optimized when the call is inlined.[^hotspot-perf] So a hot path that sees many implementations of one method, such as a pipeline of fee, limit or fraud rules called through one interface or base class, can be slower than the same logic with fewer receiver classes at that call site. Measure before redesigning: `-XX:+PrintInlining` shows the decisions, and a benchmark shows whether they matter ([JIT optimizations](../../09-jvm/jit-optimizations/), [Benchmarking](../../09-jvm/benchmarking/)).

`final` is not a performance switch: the JLS says that `final` on a method does not mean it can be safely inlined at compile time, because a new version may be provided at link time,[^jls-13-4-22] and HotSpot's JIT compiler already treats a virtual call like a direct one when the loaded class hierarchy allows it.[^hotspot-perf]

## Common mistakes and misconceptions

- **"A subclass does not have the superclass's private fields."** It does not inherit them, so it cannot name them, but every subclass object contains them.[^jls-8-3][^jls-12-5]
- **"Constructors are inherited."** They are not members and are never inherited; a subclass declares its own and calls one of the superclass's with `super(...)`.[^jls-8-2][^jls-8-8-7]
- **"`super()` is only called if I write it."** A constructor without `this(...)` or `super(...)` implicitly starts with `super()`, and fails to compile if the superclass has no such constructor.[^jls-8-8-7]
- **"A cast to the superclass calls the superclass's method."** `((Account) this).describe()` still calls the override; only `super.describe()` reaches the overridden method.[^jls-8-4-8-1]
- **"Static methods can be overridden."** They are hidden: the compile-time type decides which one runs.[^jls-8-4-8-2]
- **"Fields are polymorphic like methods."** Field access uses the compile-time type; a subclass field with the same name hides the superclass field.[^jls-15-11-1][^jls-8-3]
- **"`equals(Account other)` overrides `equals`."** It overloads it; `@Override` would have rejected it.[^jls-9-6-4-4]
- **"An override may throw any exception."** It may throw any unchecked exception, but no checked exception that the overridden method's `throws` clause does not allow.[^jls-8-4-8-3][^jls-8-4-6]
- **"A downcast that compiles is safe."** A narrowing reference conversion is checked at run time and can throw `ClassCastException`.[^jls-5-1-6]
- **"`null instanceof Payment` throws."** It is `false`.[^jls-15-20-2]
- **"If it is a subclass, it can be used anywhere the superclass is used."** The compiler checks types, not behaviour; `Timestamp` is a `Date` for the compiler, but its documentation tells you not to treat it as one.[^timestamp-api][^liskov-wing]
- **"Adding a method to a base class is always safe."** It is binary compatible, but an existing subclass method with the same signature starts overriding it.[^jls-13-4-12][^jvms-5-4-6]
- **"Make methods `final` so the JIT can inline them."** HotSpot devirtualizes virtual calls when the loaded class hierarchy permits it, and inlines through type profiles; `final` is a design decision about extension.[^hotspot-perf][^jls-13-4-22]

## In interviews

### Junior

- What does a subclass inherit, and what does it not inherit?
- What does `super(...)` do, and what happens if you do not write it?
- What is the difference between overloading and overriding?
- Why use `@Override`?
- What are upcasting and downcasting? When do you get a `ClassCastException`, and how do you avoid it?
- When would you choose composition over inheritance?

### Middle

- How does the JVM decide which method a virtual call runs? What does `invokevirtual` do?
- Why does `a.type` print the superclass's field while `a.kind()` runs the subclass's method?
- Can a static method be overridden? Can a private one?
- What are the rules for the return type, access and exceptions of an overriding method? What is a covariant return type, and what is a bridge method?
- Explain the fragile base class problem with an example.

### Senior

- A service throws a `NullPointerException` on a `final` field that has an initializer, from a method called by a superclass constructor. Explain and fix it.
- After a dependency upgrade, the service fails at startup with `IncompatibleClassChangeError: class X overrides final method ...`. What happened and what do you do?
- After an upgrade, nothing fails, but customers receive notifications from a code path that should not send them. How could inheritance cause that?
- A deduplication set misses duplicates when some events come from JDBC. What do you suspect?
- A hot loop calls one interface method on a dozen implementations. Why might it be slow, and how would you check?

## Check yourself

### Junior

- [ ] I can write a subclass that calls `super(...)`, overrides methods with `@Override`, and calls `super.method()`
- [ ] I can upcast and downcast, test with `instanceof`, and predict when a cast throws `ClassCastException`
- [ ] I can decide whether a new class should extend another one or hold it in a field

### Middle

- [ ] I can explain the compile-time and run-time steps of a virtual call, and read `invokevirtual`, `invokespecial`, `invokestatic` and `getfield` in `javap` output
- [ ] I can apply the overriding rules, and tell overriding from hiding and overloading
- [ ] I can explain the fragile base class problem and rewrite an inheriting class with composition

### Senior

- [ ] I can recognize an overridable call from a constructor in a stack trace, and fix it
- [ ] I can recognize a subclass that breaks its superclass's contract, and explain the bugs it causes
- [ ] I can predict the effect of a base class change on pre-existing binaries, and explain the resulting `LinkageError`
- [ ] I can explain CHA, type profiles and megamorphic call sites, and check inlining decisions with `-XX:+PrintInlining`

## Further reading

- [The Java Language Specification, §8.4.8](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8): inheritance, overriding and hiding, with examples.
- [The Java Language Specification, §15.12.4](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4): run-time evaluation of method invocations, including dynamic method lookup.
- [The Java Language Specification, Chapter 13](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html): binary compatibility, change by change.
- [OpenJDK HotSpot Wiki: Performance techniques](https://wiki.openjdk.org/display/HotSpot/PerformanceTechniques): CHA, type profiles, inline caches and deoptimization.
- [Liskov and Wing, A Behavioral Notion of Subtyping](https://www.cs.cmu.edu/~wing/publications/LiskovWing94.pdf): the paper that defines behavioural subtyping.

[^jls-4-3-2]: [Java Language Specification, Java SE 21, §4.3.2 The Class Object](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.3.2)
[^jls-5-1-5]: [Java Language Specification, Java SE 21, §5.1.5 Widening Reference Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.5)
[^jls-5-1-6]: [Java Language Specification, Java SE 21, §5.1.6 Narrowing Reference Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.6)
[^jls-8-1-1-2]: [Java Language Specification, Java SE 21, §8.1.1.2 `sealed`, `non-sealed`, and `final` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.2)
[^jls-8-1-4]: [Java Language Specification, Java SE 21, §8.1.4 Superclasses and Subclasses](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.4)
[^jls-8-2]: [Java Language Specification, Java SE 21, §8.2 Class Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.2)
[^jls-8-3]: [Java Language Specification, Java SE 21, §8.3 Field Declarations (hiding and inheritance of fields)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.3)
[^jls-8-4-2]: [Java Language Specification, Java SE 21, §8.4.2 Method Signature](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.2)
[^jls-8-4-3-3]: [Java Language Specification, Java SE 21, §8.4.3.3 `final` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.3.3)
[^jls-8-4-5]: [Java Language Specification, Java SE 21, §8.4.5 Method Result](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.5)
[^jls-8-4-6]: [Java Language Specification, Java SE 21, §8.4.6 Method Throws](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.6)
[^jls-8-4-8-1]: [Java Language Specification, Java SE 21, §8.4.8.1 Overriding (by Instance Methods)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.1)
[^jls-8-4-8-2]: [Java Language Specification, Java SE 21, §8.4.8.2 Hiding (by Class Methods)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.2)
[^jls-8-4-8-3]: [Java Language Specification, Java SE 21, §8.4.8.3 Requirements in Overriding and Hiding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.3)
[^jls-8-8-7]: [Java Language Specification, Java SE 21, §8.8.7 Constructor Body](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.7)
[^jls-8-8-9]: [Java Language Specification, Java SE 21, §8.8.9 Default Constructor](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.9)
[^jls-9-6-4-4]: [Java Language Specification, Java SE 21, §9.6.4.4 `@Override`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6.4.4)
[^jls-12-5]: [Java Language Specification, Java SE 21, §12.5 Creation of New Class Instances](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.5)
[^jls-13-4-2-3]: [Java Language Specification, Java SE 21, §13.4.2.3 `final` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.2.3)
[^jls-13-4-7]: [Java Language Specification, Java SE 21, §13.4.7 Access to Members and Constructors](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.7)
[^jls-13-4-12]: [Java Language Specification, Java SE 21, §13.4.12 Method and Constructor Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.12)
[^jls-13-4-16]: [Java Language Specification, Java SE 21, §13.4.16 `abstract` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.16)
[^jls-13-4-17]: [Java Language Specification, Java SE 21, §13.4.17 `final` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.17)
[^jls-13-4-19]: [Java Language Specification, Java SE 21, §13.4.19 `static` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.19)
[^jls-13-4-22]: [Java Language Specification, Java SE 21, §13.4.22 Method and Constructor Body](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.22)
[^jls-15-11-1]: [Java Language Specification, Java SE 21, §15.11.1 Field Access Using a Primary (Example 15.11.1-1, static binding for field access)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.11.1)
[^jls-15-12-3]: [Java Language Specification, Java SE 21, §15.12.3 Compile-Time Step 3: Is the Chosen Method Appropriate? (invocation mode)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.3)
[^jls-15-12-4-4]: [Java Language Specification, Java SE 21, §15.12.4.4 Locate Method to Invoke](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.4)
[^jls-15-12-4-5]: [Java Language Specification, Java SE 21, §15.12.4.5 Create Frame, Synchronize, Transfer Control (bridge methods)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.5)
[^jls-15-16]: [Java Language Specification, Java SE 21, §15.16 Cast Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.16)
[^jls-15-20-2]: [Java Language Specification, Java SE 21, §15.20.2 The `instanceof` Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.20.2)
[^jvms-2-9-1]: [Java Virtual Machine Specification, Java SE 21, §2.9.1 Instance Initialization Methods](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html#jvms-2.9.1)
[^jvms-4-3-3]: [Java Virtual Machine Specification, Java SE 21, §4.3.3 Method Descriptors](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html#jvms-4.3.3)
[^jvms-4-6]: [Java Virtual Machine Specification, Java SE 21, §4.6 Methods (`ACC_BRIDGE`, unique name and descriptor)](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html#jvms-4.6)
[^jvms-5-3-5]: [Java Virtual Machine Specification, Java SE 21, §5.3.5 Deriving a Class from a class File Representation](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.3.5)
[^jvms-5-4-6]: [Java Virtual Machine Specification, Java SE 21, §5.4.6 Method Selection](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.4.6)
[^jvms-invokevirtual]: [Java Virtual Machine Specification, Java SE 21, §6.5 `invokevirtual`](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.invokevirtual)
[^jvms-invokespecial]: [Java Virtual Machine Specification, Java SE 21, §6.5 `invokespecial`](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.invokespecial)
[^jvms-invokestatic]: [Java Virtual Machine Specification, Java SE 21, §6.5 `invokestatic`](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.invokestatic)
[^object-api]: [Object (Java SE 21 API): class description and method summary](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html)
[^object-tostring]: [Object.toString() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#toString())
[^string-api]: [String (Java SE 21 API): `public final class String`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html)
[^hashset-api]: [HashSet (Java SE 21 API): methods declared in class AbstractCollection](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html)
[^hashset-contains]: [HashSet.contains(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html#contains(java.lang.Object))
[^abstractcollection-addall]: [AbstractCollection.addAll(Collection) (Java SE 21 API): Implementation Requirements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/AbstractCollection.html#addAll(java.util.Collection))
[^collections-unmodifiable]: [Collections.unmodifiableCollection(Collection) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#unmodifiableCollection(java.util.Collection))
[^objects-equals]: [Objects.equals(Object, Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#equals(java.lang.Object,java.lang.Object))
[^date-equals]: [Date.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Date.html#equals(java.lang.Object))
[^timestamp-api]: [java.sql.Timestamp (Java SE 21 API): class description and `equals(Object)`](https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/Timestamp.html)
[^properties-api]: [Properties (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Properties.html)
[^javac-this-escape]: [JDK 21 Tool Specifications: javac, `-Xlint` key `this-escape`](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-Xlint-custom)
[^jep181]: [JEP 181: Nest-Based Access Control (JDK 11)](https://openjdk.org/jeps/181)
[^jep394]: [JEP 394: Pattern Matching for instanceof (JDK 16)](https://openjdk.org/jeps/394)
[^jep513]: [JEP 513: Flexible Constructor Bodies (JDK 25), Motivation and Description](https://openjdk.org/jeps/513)
[^hotspot-vcalls]: [OpenJDK HotSpot Wiki: VirtualCalls](https://wiki.openjdk.org/display/HotSpot/VirtualCalls)
[^hotspot-perf]: [OpenJDK HotSpot Wiki: Performance techniques used in the Hotspot JVM (Methods, Profiling, Deoptimization)](https://wiki.openjdk.org/display/HotSpot/PerformanceTechniques)
[^glossary-klass]: [HotSpot Glossary of Terms: klass pointer](https://openjdk.org/groups/hotspot/docs/HotSpotGlossary.html)
[^glossary-dependency]: [HotSpot Glossary of Terms: dependency, deoptimization](https://openjdk.org/groups/hotspot/docs/HotSpotGlossary.html)
[^globals-typeprofile]: [OpenJDK jdk17u, `runtime/globals.hpp`: `TypeProfileWidth`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/globals.hpp)
[^c2-globals]: [OpenJDK jdk17u, `opto/c2_globals.hpp`: `UseBimorphicInlining`, `TypeProfileMajorReceiverPercent`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/opto/c2_globals.hpp)
[^c2-docall]: [OpenJDK jdk17u, `opto/doCall.cpp`: `Compile::call_generator`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/opto/doCall.cpp)
[^javac-lint]: [JDK 21 Tool Specifications: javac, `-Xlint` key `static`](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-Xlint-custom)
[^javac17-lint]: [JDK 17 Tool Specifications: javac, `-Xlint` keys](https://docs.oracle.com/en/java/javase/17/docs/specs/man/javac.html#option-Xlint-custom)
[^icce-api]: [IncompatibleClassChangeError (Java SE 21 API): class hierarchy and direct known subclasses](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/IncompatibleClassChangeError.html)
[^c1-graphbuilder]: [OpenJDK jdk17u, `c1/c1_GraphBuilder.cpp`: "no static binding"](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/c1/c1_GraphBuilder.cpp)
[^tut-subclasses]: [The Java Tutorials: Inheritance (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/subclasses.html)
[^tut-polymorphism]: [The Java Tutorials: Polymorphism (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/polymorphism.html)
[^tut-hidevariables]: [The Java Tutorials: Hiding Fields (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/hidevariables.html)
[^tut-final]: [The Java Tutorials: Writing Final Classes and Methods (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/final.html)
[^liskov-wing]: [Barbara Liskov and Jeannette Wing, A Behavioral Notion of Subtyping, ACM TOPLAS 16(6), 1994, §1 Introduction and abstract](https://www.cs.cmu.edu/~wing/publications/LiskovWing94.pdf)
[^fbc]: [Leonid Mikhajlov and Emil Sekerinski, A Study of the Fragile Base Class Problem, ECOOP 1998, LNCS 1445 (abstract)](https://experts.mcmaster.ca/scholarly-works/1406792)
