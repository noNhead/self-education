---
id: java.oop.interfaces-and-abstract-classes
title: "Interfaces and abstract classes"
lang: en
track: Dev/Java
module: 02-oop
order: 40
level: junior
levels: [junior, middle, senior]
interview_relevance: high
optional: false
outcomes:
  junior:
    - "Declare an interface, implement it in several classes, and program to the interface type (List rather than ArrayList)"
    - "Declare an abstract class with abstract methods, and explain why neither it nor an interface can be instantiated"
    - "Read the implicit modifiers of interface members and fix the usual compile errors"
  middle:
    - "Use default, static and private interface methods, and resolve default method conflicts (class wins, more specific interface wins, otherwise override and call X.super.m())"
    - "Choose between an interface and an abstract class, and build a template method on an abstract class"
    - "Use JDK interfaces such as Comparable, Comparator and RandomAccess, and tell functional interfaces from marker interfaces"
  senior:
    - "Predict what a change to a published interface does to existing implementations: compile errors, AbstractMethodError, IncompatibleClassChangeError, IllegalAccessError or a silent override"
    - "Design interfaces as seams: ports with several adapters, test doubles, and skeletal implementations such as AbstractList"
    - "Explain how invokeinterface and itables differ from invokevirtual and vtables, and what that means for performance"
prerequisites:
  - java.oop.inheritance-and-polymorphism
  - java.oop.classes-and-objects
tags: [interfaces, abstract-classes, default-methods, functional-interfaces, api-evolution, binary-compatibility, ports-and-adapters, invokeinterface]
applies_to: "Java SE 17+ (examples run on JDK 17 HotSpot; specification references are Java SE 21)"
estimated_minutes: 35
sources:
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
  - id: jls-21-ch13
    title: "The Java Language Specification, Java SE 21: Chapter 13, Binary Compatibility"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html
    tier: 1
  - id: jls-21-ch15
    title: "The Java Language Specification, Java SE 21: Chapter 15, Expressions"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html
    tier: 1
  - id: jls-7-ch9
    title: "The Java Language Specification, Java SE 7: Chapter 9, Interfaces"
    url: https://docs.oracle.com/javase/specs/jls/se7/html/jls-9.html
    tier: 1
  - id: jls-8-ch9
    title: "The Java Language Specification, Java SE 8: Chapter 9, Interfaces"
    url: https://docs.oracle.com/javase/specs/jls/se8/html/jls-9.html
    tier: 1
  - id: jls-9-ch9
    title: "The Java Language Specification, Java SE 9: Chapter 9, Interfaces"
    url: https://docs.oracle.com/javase/specs/jls/se9/html/jls-9.html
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
    title: "Java SE 21 API: Collection, List, AbstractList, Collections, Comparable, Comparator, FunctionalInterface, RandomAccess, Serializable, Thread"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html
    tier: 1
  - id: jdk17u-collections
    title: "OpenJDK jdk17u source: java/util/Collections.java (SynchronizedCollection)"
    url: https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/Collections.java
    tier: 1
  - id: jep-126
    title: "JEP 126: Lambda Expressions & Virtual Extension Methods"
    url: https://openjdk.org/jeps/126
    tier: 1
  - id: jep-213
    title: "JEP 213: Milling Project Coin"
    url: https://openjdk.org/jeps/213
    tier: 1
  - id: hotspot-interfacecalls
    title: "OpenJDK HotSpot Wiki: InterfaceCalls"
    url: https://wiki.openjdk.org/display/HotSpot/InterfaceCalls
    tier: 1
  - id: hotspot-virtualcalls
    title: "OpenJDK HotSpot Wiki: VirtualCalls"
    url: https://wiki.openjdk.org/display/HotSpot/VirtualCalls
    tier: 1
  - id: java-tutorials-iandi
    title: "The Java Tutorials (Oracle, written for JDK 8): Interfaces and Inheritance"
    url: https://docs.oracle.com/javase/tutorial/java/IandI/createinterface.html
    tier: 1
  - id: java-tutorials-set
    title: "The Java Tutorials (Oracle, written for JDK 8): The Set Interface"
    url: https://docs.oracle.com/javase/tutorial/collections/interfaces/set.html
    tier: 1
  - id: fowler-form-template-method
    title: "Martin Fowler: Refactoring catalog, Form Template Method"
    url: https://refactoring.com/catalog/formTemplateMethod.html
    tier: 2
  - id: cockburn-hexagonal
    title: "Alistair Cockburn: Hexagonal Architecture (ports and adapters), 2005"
    url: https://alistair.cockburn.us/hexagonal-architecture/
    tier: 2
verification:
  status: verified
  checked_at: 2026-10-28
  checked_by: [verify-content]
---

# Interfaces and abstract classes

> **Why it matters:** `List`, `Map`, `Comparator` and the other types you use daily are interfaces, and a service that talks to several payment providers can hide each one behind an interface, as the Senior layer shows.[^tut-set][^comparator-api] A junior needs to declare, implement and use interfaces and abstract classes without fighting the compiler. A middle developer needs default methods and their conflict rules, and a reasoned choice between an interface and an abstract class. A senior engineer owns published interfaces: what a new method does to implementations compiled last year, why a default method can run where nobody expected it, and how to use interfaces as seams for adapters and tests.

## TL;DR

- An interface declares methods that classes promise to provide; a class implements it with `implements`. A class has one direct superclass but can implement any number of interfaces, and a variable of an interface type can hold any object whose class implements it.[^tut-abstract][^jls-9]
- In an interface, fields are implicitly `public static final`, and methods are implicitly `public` and, unless they are `default`, `static` or `private`, `abstract`. Interfaces have no instance variables and cannot be instantiated.[^jls-9-3][^jls-9-4][^jls-9]
- An abstract class is a class that is incomplete: it can have fields, constructors and abstract methods, it cannot be instantiated with `new`, and a non-abstract subclass must implement every abstract method.[^jls-8-1-1-1][^jls-8-4-3-1]
- Default methods (Java 8) give interface methods a body. When several are inherited, a method from the class hierarchy wins, then the more specific interface; otherwise the class must override and may call `X.super.m()`.[^tut-override][^jls-8-4-8][^jls-8-4-8-4][^jls-15-12-1]
- Adding an abstract method to a published interface is binary compatible, but old implementations throw `AbstractMethodError` when it is called; a new default method can collide with a method that existing classes already have.[^jls-13-5-4][^jls-15-12-4-4][^jls-13-5-7]
- Calls through an interface type compile to `invokeinterface`. At call sites that see several receiver classes, HotSpot dispatches them through itables, which needs a search of the receiver's interfaces where a vtable call does not; most call sites are monomorphic, and then both kinds of call are optimized alike.[^jls-15-12-3][^hotspot-icalls]

## Junior: contracts and incomplete classes

### An interface is a contract

An interface lists what an object can do without saying how. The JLS says programs use interfaces to give otherwise unrelated classes a common supertype, and that a variable of an interface type can refer to any instance of a class that implements it.[^jls-9] A class implements an interface with an `implements` clause and must then provide every abstract method, or be declared `abstract` itself.[^tut-usinginterface][^jls-8-1-1-1]

```java title="Payments.java"
import java.util.List;

public class Payments {
    interface PaymentMethod {
        long MAX_AMOUNT_CENTS = 1_000_000;          // public static final

        String name();                               // public abstract
        long feeCents(long amountCents);             // public abstract
    }

    static class Card implements PaymentMethod {
        public String name() { return "card"; }
        public long feeCents(long amountCents) { return amountCents * 15 / 1000; }
    }

    static class BankTransfer implements PaymentMethod {
        public String name() { return "bank transfer"; }
        public long feeCents(long amountCents) { return 25; }
    }

    public static void main(String[] args) {
        List<PaymentMethod> methods = List.of(new Card(), new BankTransfer());
        for (PaymentMethod m : methods) {
            System.out.println(m.name() + ": fee " + m.feeCents(20_000));
        }
        System.out.println("limit " + PaymentMethod.MAX_AMOUNT_CENTS);
    }
}
```

Output:

```text
card: fee 300
bank transfer: fee 25
limit 1000000
```

- The loop calls `name()` and `feeCents()` through the type `PaymentMethod`; for each element, the method of the object's class runs, as for any instance method call ([Inheritance and polymorphism](../inheritance-and-polymorphism/)).[^jls-15-12-4-4]
- The implementing methods are `public`. An interface method without an access modifier is implicitly `public`,[^jls-9-4] and an overriding method must not have less access, so leaving out `public` in `Card` is a compile error.[^jls-8-4-8-3]
- `javap -p` shows the modifiers that javac 17 put in the class file for the interface:

```text
Compiled from "Payments.java"
interface Payments$PaymentMethod {
  public static final long MAX_AMOUNT_CENTS;
  public abstract java.lang.String name();
  public abstract long feeCents(long);
}
```

A class does not implement an interface just because it happens to have the right methods: the class or one of its superclasses must be declared to implement it.[^jls-9]

### One superclass, many interfaces

A class can extend only one class, abstract or not, but it can implement any number of interfaces; the Java Tutorials call this *multiple inheritance of type*.[^tut-abstract][^tut-multiple] The `implements` list follows the `extends` clause, separated by commas,[^tut-usinginterface] and an interface can itself extend several interfaces with `extends`.[^jls-9][^jls-9-1-3]

<!-- snippet -->
```java
class SavingsAccount extends Account implements Comparable<SavingsAccount>, java.io.Serializable {
    // ...
}
```

An object of `SavingsAccount` then has several types at once: its class, `Account`, `Comparable<SavingsAccount>` and `Serializable`. A class also implements every interface that its superclasses and its direct superinterfaces implement.[^jls-9][^tut-multiple]

### What an interface can contain

| Member | Rule | Source |
|--------|------|--------|
| Field | Implicitly `public static final`; must have an initializer | [^jls-9-3][^jls-9-3-1] |
| Method without `default`, `static` or `private` | Implicitly `abstract`; body is `;` | [^jls-9-4][^jls-9-4-3] |
| Any method | Implicitly `public` unless declared `private`; never `protected`, package access, `final`, `synchronized` or `native` | [^jls-9-4] |
| `default`, `static`, `private` method | Has a block body (Middle layer) | [^jls-9-4-3] |
| Nested class or interface | Implicitly `public` and `static` | [^jls-9-5] |
| Instance variables, constructors | Not allowed: an interface body declares only fields, methods, classes and interfaces | [^jls-9][^jls-9-1-5] |

An interface cannot be declared `final`; to limit who may implement it, it can be declared `sealed`, which [Records, enums and sealed types](../records-enums-sealed/) covers.[^jls-9]

### Abstract classes

An `abstract` class is a class that is incomplete, or to be considered incomplete. Only an abstract class may declare abstract methods: methods with a signature and no implementation.[^jls-8-1-1-1][^jls-8-4-3-1] Unlike an interface, it is a full class: it can have instance fields and concrete methods with any access modifier,[^tut-abstract] and constructors that run when a subclass object is created.[^jls-8-1-1-1]

```java title="Accounts.java"
public class Accounts {
    interface Statement {
        String id();
        String statementLine();
    }

    static abstract class Account implements Statement {
        private final String id;
        protected long balanceCents;

        protected Account(String id, long balanceCents) {   // runs for every subclass
            this.id = id;
            this.balanceCents = balanceCents;
        }

        public String id() { return id; }                  // implements Statement.id()

        abstract long monthlyFeeCents();                    // each kind decides

        public String statementLine() {                    // shared code
            return id + ": balance " + balanceCents + ", fee " + monthlyFeeCents();
        }
    }

    static class Checking extends Account {
        Checking(String id, long balanceCents) { super(id, balanceCents); }
        long monthlyFeeCents() { return balanceCents >= 100_000 ? 0 : 500; }
    }

    static class Savings extends Account {
        Savings(String id, long balanceCents) { super(id, balanceCents); }
        long monthlyFeeCents() { return 0; }
    }

    public static void main(String[] args) {
        Account[] accounts = { new Checking("CHK-1", 40_000), new Savings("SAV-2", 900_000) };
        for (Account a : accounts) {
            System.out.println(a.statementLine());
        }
        Statement adHoc = new Statement() {                 // an anonymous class
            public String id() { return "TMP-3"; }
            public String statementLine() { return id() + ": closed"; }
        };
        System.out.println(adHoc.statementLine());
    }
}
```

Output:

```text
CHK-1: balance 40000, fee 500
SAV-2: balance 900000, fee 0
TMP-3: closed
```

- **Constructors still run.** Creating a `Checking` runs the constructor of the abstract class `Account` and its field initializers.[^jls-8-1-1-1] A constructor itself can never be `abstract`.[^jls-8-8-3]
- **Every abstract method must be implemented** by a subclass that is not abstract, or that subclass does not compile.[^jls-8-4-3-1]
- **Abstract methods and some modifiers exclude each other.** An abstract method cannot be `private`, `static`, `final`, `native`, `strictfp` or `synchronized`,[^jls-8-4-3] and a class cannot be both `final` and `abstract`, because its implementation could never be completed.[^jls-8-1-1-2]
- **`new Statement() { ... }`** does not instantiate the interface. It declares an anonymous class that implements `Statement` and creates an object of that class.[^jls-15-9-1]

### Neither can be instantiated

You cannot create an object of an interface or an abstract class with `new`: interfaces may not be directly instantiated, and creating an instance of an abstract class with a class instance creation expression is a compile-time error.[^jls-9][^jls-8-1-1-1] A variable of either type holds an object of some concrete class instead.[^jls-9][^jls-8-1-1-1]

These are the errors javac 17 reports for the mistakes juniors make most often:

| You wrote | javac 17 reports |
|-----------|------------------|
| `new PaymentMethod()` for an interface, or `new Account()` for an abstract class | `PaymentMethod is abstract; cannot be instantiated` (or `Account is abstract; ...`) |
| A class that implements `PaymentMethod` but not `feeCents` | `Voucher is not abstract and does not override abstract method feeCents(long) in PaymentMethod` |
| `long feeCents(long amountCents) { ... }` (no `public`) in an implementing class | `feeCents(long) in Card cannot implement feeCents(long) in PaymentMethod` with `attempting to assign weaker access privileges; was public` |
| `PaymentMethod.MAX_AMOUNT_CENTS = 2_000_000;` | `cannot assign a value to final variable MAX_AMOUNT_CENTS` |
| A body on an interface method without `default`, `static` or `private` | `interface abstract methods cannot have body` |
| `long limitCents;` in an interface (no initializer) | `= expected` |
| An `abstract` method in a class not declared `abstract` | `Account is not abstract and does not override abstract method monthlyFeeCents() in Account` |

### Program to the interface

Declare variables, parameters and return types with the interface type, and name the class only where you create the object:

```java title="Totals.java"
import java.util.ArrayList;
import java.util.LinkedList;
import java.util.List;

public class Totals {
    static long total(List<Long> amountsCents) {           // accepts any List
        long sum = 0;
        for (long a : amountsCents) sum += a;
        return sum;
    }

    public static void main(String[] args) {
        List<Long> batch = new ArrayList<>();               // the variable has the interface type
        batch.add(1_500L);
        batch.add(2_500L);
        System.out.println(total(batch));
        System.out.println(total(new LinkedList<>(batch)));
        System.out.println(total(List.of(100L, 200L)));
    }
}
```

Output:

```text
4000
4000
300
```

The Java Tutorials call referring to a collection by its interface type rather than its implementation type "a strongly recommended programming practice": you can change the implementation by changing only the constructor call, and the code cannot depend on methods that only one implementation has.[^tut-set] The compiler enforces the second part: through a `List<Long>` variable, `batch.ensureCapacity(10_000)` fails with `cannot find symbol`, because `ensureCapacity` belongs to `ArrayList`, not to `List`.[^jls-15-12-1] If a method really needs a feature of one class, declare that class as the type; otherwise `total(List<Long>)` serves every caller, while `total(ArrayList<Long>)` would not accept the `LinkedList`.

## Middle: default methods and choosing a design

### Default, static and private methods

Up to and including Java SE 7, every interface method was implicitly abstract.[^jls7-9-4] Java SE 8 added `default` and `static` methods, and Java SE 9 added `private` ones.[^jls8-9-4][^jls9-9-4][^jep-213]

- A **default method** is an instance method with a body, which serves every implementing class that does not override it.[^jls-9-4] It exists so that widely used interfaces can get new methods: JEP 126 introduced them to address "not being able to add methods to widely-used interfaces" such as `Collection` and `List`.[^jep-126] `Collection.removeIf` (since 1.8) is one of them.[^collection-removeif]
- A **static method** belongs to the interface. It is called with the interface name, never through an instance, and is not inherited by implementing classes or subinterfaces.[^jls-9-4][^jls-15-12-3][^jls-8-4-8][^jls-9-4-1] The Java Tutorials suggest it for helper methods specific to the interface.[^tut-defaultmethods]
- A **private method** is a helper for the other methods of the interface; JEP 213 added it to let "non abstract methods of an interface" share code. It is neither inherited nor overridden.[^jep-213][^jls-9-4]

```java title="FeePolicies.java"
public class FeePolicies {
    interface FeePolicy {
        long feeCents(long amountCents);                       // abstract

        static FeePolicy flat(long cents) {                     // static factory
            requireNonNegative(cents);
            return amount -> cents;
        }

        static FeePolicy basisPoints(long bp) {
            requireNonNegative(bp);
            return amount -> amount * bp / 10_000;
        }

        default FeePolicy cappedAt(long maxCents) {             // default: built on feeCents
            requireNonNegative(maxCents);
            return amount -> Math.min(feeCents(amount), maxCents);
        }

        private static void requireNonNegative(long value) {    // private helper, Java 9+
            if (value < 0) throw new IllegalArgumentException("negative: " + value);
        }
    }

    public static void main(String[] args) {
        FeePolicy card = FeePolicy.basisPoints(150).cappedAt(500);
        System.out.println(card.feeCents(20_000));
        System.out.println(card.feeCents(100_000));
        System.out.println(FeePolicy.flat(25).feeCents(100_000));
        FeePolicy.flat(-1);
    }
}
```

Output:

```text
300
500
25
Exception in thread "main" java.lang.IllegalArgumentException: negative: -1
	at FeePolicies$FeePolicy.requireNonNegative(FeePolicies.java:21)
	at FeePolicies$FeePolicy.flat(FeePolicies.java:6)
	at FeePolicies.main(FeePolicies.java:30)
```

`amount -> cents` is a lambda expression: it creates an object of `FeePolicy`, which is possible because `FeePolicy` has exactly one abstract method (see [functional interfaces](#comparable-comparator-and-functional-interfaces) below). With an object `p` of type `FeePolicy`, javac 17 rejects `p.flat(25)` with `illegal static interface method call`, and inside a class `Card implements FeePolicy`, `Card.flat(25)` fails with `cannot find symbol`.[^jls-15-12-3][^jls-8-4-8] A default method cannot be one of `Object`'s methods: `default String toString()` in an interface gives `default method toString in interface Money overrides a member of java.lang.Object`, because every class already inherits an implementation from `Object` and that would always win.[^jls-9-4-1-2]

### When two defaults meet

A class can inherit methods with the same signature from its superclass and several interfaces. The Java Tutorials state the rules as principles: instance methods are preferred over interface default methods, and methods that are already overridden by other candidates are ignored.[^tut-override] In JLS terms, a class does not inherit an interface method when a concrete method it inherits from its superclass has the same signature, or when another inherited interface method overrides it.[^jls-8-4-8] If two default methods, or a default and an abstract interface method, remain, the class does not compile until it declares its own method, which can call a chosen default with `InterfaceName.super.method()`.[^jls-8-4-8-4][^tut-override][^jls-15-12-1] The diagram shows the order of the checks.[^tut-override][^jls-8-4-8][^jls-8-4-8-4]

```mermaid
flowchart TD
  start["Class C inherits method m from several supertypes"] --> own{"Does C declare m?"}
  own -->|"yes"| useOwn["C's own m is used"]
  own -->|"no"| cls{"Is a concrete m inherited from the superclass chain?"}
  cls -->|"yes"| useCls["The class method wins"]
  cls -->|"no"| spec{"Is one default in a subinterface of all the others?"}
  spec -->|"yes"| useSpec["The most specific default wins"]
  spec -->|"no"| err["Compile error: C must override m, and may call X.super.m()"]
```

```java title="Defaults.java"
public class Defaults {
    // Rule 1: a method from the class hierarchy wins over a default
    static class Account { public String label() { return "account"; } }
    interface Taxable { default String label() { return "taxable"; } }
    static class Isa extends Account implements Taxable { }

    // Rule 2: the more specific interface wins
    interface Instrument { default String label() { return "instrument"; } }
    interface Bond extends Instrument { default String label() { return "bond"; } }
    interface Listed extends Instrument { }
    static class Gilt implements Bond, Listed { }

    // Rule 3: otherwise the class must override; X.super.m() picks a default
    interface CardPayment { default String label() { return "card"; } }
    interface Recurring { default String label() { return "recurring"; } }
    static class Subscription implements CardPayment, Recurring {
        @Override
        public String label() {
            return CardPayment.super.label() + " + " + Recurring.super.label();
        }
    }

    public static void main(String[] args) {
        System.out.println(new Isa().label());
        System.out.println(new Gilt().label());
        System.out.println(new Subscription().label());
    }
}
```

Output:

```text
account
bond
card + recurring
```

Without the override in `Subscription`, javac 17 reports:

```text
Clash.java:4: error: types CardPayment and Recurring are incompatible;
class Subscription implements CardPayment, Recurring { }
^
  class Subscription inherits unrelated defaults for label() from types CardPayment and Recurring
1 error
```

- **`X.super.m()`** works only when `X` is a direct superinterface of the class, and only if no other direct supertype is a subinterface of `X`: inside `Gilt`, `Bond.super.label()` is allowed, while `Instrument.super.label()` is not (javac 17: `not an enclosing class: Instrument`).[^jls-15-12-1] javac compiles it to `invokespecial` of the interface method, so no dynamic lookup happens.[^jls-15-12-4-4]
- **A default and an abstract method** with the same signature also conflict: if `Recurring` declared `String label();` without a body, `Subscription` would still have to override `label()`; the JLS explains that a default method may not behave consistently with the abstract method's contract.[^jls-9-4-1-3][^jls-8-4-8-4] javac 17 then reports `Subscription is not abstract and does not override abstract method label() in Recurring`.
- **An abstract class can take a default away.** A subinterface or an abstract class can redeclare an inherited default method as abstract, which forces its subclasses to implement it again.[^tut-defaultmethods][^jls-8-4-3-1]

### Interface or abstract class?

| | Interface | Abstract class |
|---|-----------|----------------|
| Instance fields (state) | none; fields are `public static final` constants[^jls-9][^jls-9-3] | any fields[^tut-abstract] |
| Constructors | none[^jls-9-1-5] | yes, run for every subclass object[^jls-8-1-1-1] |
| Member access | `public`, or `private` for methods[^jls-9-4] | any access modifier[^tut-abstract] |
| How many per class | any number[^tut-abstract] | one superclass[^tut-abstract] |
| Methods with code | `default`, `static`, `private`[^jls-9-4-3] | any concrete method, including `final` and `protected` ones[^jls-8-4-3] |
| Can override `equals`, `hashCode`, `toString` | no, not as a default[^jls-9-4-1-2] | yes |

The Java Tutorials suggest an abstract class when you want to share code among several closely related classes, when the subclasses need many common fields or methods or access modifiers other than `public`, or when you want non-static, non-final fields; and an interface when unrelated classes will implement it (such as `Comparable` and `Cloneable`), when you specify the behaviour of a type without caring who implements it, or when you want multiple inheritance of type.[^tut-abstract] The two are often combined: `HashMap` extends the abstract class `AbstractMap` and implements the `Map`, `Cloneable` and `Serializable` interfaces.[^tut-abstract] The interface is the type that callers use; the abstract class is a convenience for implementers (see [skeletal implementations](#skeletal-implementations) in the Senior layer).

### A template method on an abstract class

An abstract class can fix the order of the steps of an operation in one concrete method and leave some steps to its subclasses. The JLS's own example of an abstract class does this: `Point.move` updates the coordinates and then calls the abstract method `alert()`.[^jls-8-1-1-1] Martin Fowler's refactoring catalog calls the refactoring that produces this shape *Form Template Method*: when subclasses perform similar steps in the same order, give the differing steps methods with the same signature, so that the subclass methods become identical, and move that method up into the superclass.[^fowler-tm]

```java title="Settlement.java"
import java.util.ArrayList;
import java.util.List;

public class Settlement {
    static abstract class SettlementJob {
        private final List<String> log = new ArrayList<>();      // state shared by all jobs

        public final void run(long amountCents) {                 // the template: fixed steps
            if (amountCents <= 0) throw new IllegalArgumentException("amount " + amountCents);
            long fee = feeCents(amountCents);                     // step that varies
            transfer(amountCents - fee);                          // step that varies
            afterTransfer();                                      // optional hook
            log.add(name() + " settled " + (amountCents - fee) + ", fee " + fee);
        }

        protected abstract String name();
        protected abstract long feeCents(long amountCents);
        protected abstract void transfer(long netCents);
        protected void afterTransfer() { }                        // does nothing by default

        List<String> log() { return log; }
    }

    static class SepaJob extends SettlementJob {
        protected String name() { return "SEPA"; }
        protected long feeCents(long amountCents) { return 20; }
        protected void transfer(long netCents) { System.out.println("SEPA credit " + netCents); }
    }

    static class CardJob extends SettlementJob {
        protected String name() { return "card"; }
        protected long feeCents(long amountCents) { return amountCents * 15 / 1000; }
        protected void transfer(long netCents) { System.out.println("card payout " + netCents); }
        @Override protected void afterTransfer() { System.out.println("notify merchant"); }
    }

    public static void main(String[] args) {
        SettlementJob[] jobs = { new SepaJob(), new CardJob() };
        for (SettlementJob job : jobs) {
            job.run(10_000);
            System.out.println(job.log());
        }
    }
}
```

Output:

```text
SEPA credit 9980
[SEPA settled 9980, fee 20]
card payout 9850
notify merchant
[card settled 9850, fee 150]
```

What the abstract class gives you here, and an interface could not:

- **`run` is `final`**, so no subclass can skip the validation or reorder the steps: a `final` method cannot be overridden.[^jls-8-4-3-3] An interface method cannot be `final`.[^jls-9-4]
- **The steps are `protected`**: subclasses implement them, but they are not part of the public API: outside the package, only subclasses can use them.[^jls-6-6-2] Interface methods are `public` or `private`.[^jls-9-4]
- **`log` is an instance field** of every job; an interface has no instance variables.[^jls-9]

The cost is the coupling of inheritance: the subclasses depend on when the superclass calls their methods, which [Inheritance and polymorphism](../inheritance-and-polymorphism/) describes as the fragile base class problem. Calling such methods from the abstract class's constructor has the problems shown in the same lesson.

### Comparable, Comparator and functional interfaces

Two JDK interfaces show most of the ideas of this lesson.

- **`Comparable<T>`** imposes a total ordering on the objects of each class that implements it, called the class's *natural ordering*; such objects can be sorted by `Collections.sort` and `Arrays.sort` and used as keys of sorted maps without a comparator.[^comparable-api] It is implemented by many unrelated classes, which is the Java Tutorials' example of when to use an interface.[^tut-abstract]
- **`Comparator<T>`** is a comparison function. It has one abstract method, `compare`; it also declares `equals`, which does not count because it overrides a public method of `Object`; it has `static` factories such as `comparing` and `comparingLong`, and `default` methods such as `reversed` and `thenComparing`.[^comparator-api][^functionalinterface-api]

```java title="Sorting.java"
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public class Sorting {
    static class Payment implements Comparable<Payment> {
        final String id;
        final String currency;
        final long amountCents;

        Payment(String id, String currency, long amountCents) {
            this.id = id; this.currency = currency; this.amountCents = amountCents;
        }

        @Override
        public int compareTo(Payment other) {              // natural ordering: by id
            return id.compareTo(other.id);
        }

        @Override
        public String toString() { return id + " " + currency + " " + amountCents; }
    }

    public static void main(String[] args) {
        List<Payment> payments = new ArrayList<>(List.of(
            new Payment("P-3", "EUR", 700), new Payment("P-1", "USD", 900),
            new Payment("P-2", "EUR", 900)));

        payments.sort(null);                               // null: use the natural ordering
        System.out.println(payments);

        Comparator<Payment> byAmountDesc =
            Comparator.comparingLong((Payment p) -> p.amountCents)   // static factory
                      .reversed()                                     // default method
                      .thenComparing(p -> p.currency);                // default method
        payments.sort(byAmountDesc);
        System.out.println(payments);
    }
}
```

Output:

```text
[P-1 USD 900, P-2 EUR 900, P-3 EUR 700]
[P-2 EUR 900, P-1 USD 900, P-3 EUR 700]
```

`List.sort(null)` sorts by the elements' natural ordering.[^list-sort] `Comparable<T>` and `Comparator<T>` are generic interfaces; type parameters are the topic of [Generics](../../03-core-apis/generics/).

A **functional interface** is an interface that is not `sealed` and has just one abstract method, apart from the methods of `Object`.[^jls-9-8] Only a functional interface can be the target type of a lambda expression: assigning `amount -> 0` to `PaymentMethod` above fails with `incompatible types: PaymentMethod is not a functional interface`, because it has two abstract methods.[^jls-15-27-3] `@FunctionalInterface` asks the compiler to check this: on an interface that is not functional it is a compile-time error (javac 17: `Unexpected @FunctionalInterface annotation`). The compiler treats an interface that meets the definition as functional with or without the annotation.[^jls-9-6-4-9][^functionalinterface-api] Lambdas, method references and the functional interfaces of `java.util.function` are the topic of [Lambdas, functional interfaces and streams](../../03-core-apis/lambdas-and-streams/).

A **marker interface** has no methods and only says something about the class that implements it. `Serializable` has no methods or fields and serves only to identify the semantics of being serializable;[^serializable-api] `RandomAccess` marks `List` implementations with fast random access, and its documentation encourages generic algorithms to check `instanceof RandomAccess` before choosing an algorithm.[^randomaccess-api] The alternative is an annotation: the JLS describes an annotation as a marker that associates information with a program element but has no effect at run time.[^jls-9-7] A marker interface is a type, so you can test it with `instanceof`, as `RandomAccess` intends, and require it in a parameter type;[^randomaccess-api] an object is not an instance of the annotations on its class.

## Senior: interfaces in production

### Evolving a published interface

An interface in a shared library (a payments SDK, a `common-api` module used by ten services) is a promise to every class that implements it. Those classes are often compiled against an older version and run against a newer one, so source compatibility and binary compatibility are different questions. JLS 13.5 lists the effects of interface changes on pre-existing binaries:[^jls-13-5-2][^jls-13-5-3][^jls-13-5-4][^jls-13-5-7]

| Change to the interface | Recompiling an implementing class | A pre-existing implementation binary |
|-------------------------|-----------------------------------|--------------------------------------|
| Add an abstract method | fails: the class does not implement it[^jls-8-4-3-1] | links fine;[^jls-13-5-4] calling the method throws `AbstractMethodError`[^jls-15-12-4-4][^jvms-invokeinterface] |
| Add a default method | compiles, unless it clashes with a method of the class or another inherited default[^jls-8-4-8-3][^jls-8-4-8-4] | links fine; can throw `IncompatibleClassChangeError` at the call if two unrelated interfaces now have the same default[^jls-13-5-7] |
| Delete a method | compiles; callers of the method no longer do | may cause linkage errors, for example `NoSuchMethodError`[^jls-13-5-4] |
| Make the interface `sealed` | fails for classes that are not permitted[^jls-8-1-5] | `IncompatibleClassChangeError` when a non-permitted implementation is loaded[^jls-13-5-2] |
| Remove a superinterface from the interface | depends on what the class uses | can break pre-existing binaries, for example with a `VerifyError`[^jls-13-5-3] |

Here a shared `PaymentGateway` interface gets a `refund` method. `LegacyGateway` was compiled against version 1; the core service `Refunds` is compiled against version 2:

<!-- snippet -->
```java
public interface PaymentGateway {                    // v1 has only charge()
    String charge(long cents);
    String refund(long cents);                       // v2a: new abstract method
}

public class LegacyGateway implements PaymentGateway {   // compiled against v1
    public String charge(long cents) { return "charged " + cents; }
}

public class Refunds {                                   // compiled against v2
    public static void main(String[] args) {
        PaymentGateway gateway = new LegacyGateway();
        System.out.println(gateway.charge(500));
        System.out.println(gateway.refund(500));
    }
}
```

With version 2a, everything loads and links, and the failure comes at the first call of the new method (JDK 17):

```text
charged 500
Exception in thread "main" java.lang.AbstractMethodError: Receiver class LegacyGateway does not define or inherit an implementation of the resolved method 'abstract java.lang.String refund(long)' of interface PaymentGateway.
	at Refunds.main(Refunds.java:5)
```

Recompiling `LegacyGateway` against version 2a fails with `LegacyGateway is not abstract and does not override abstract method refund(long) in PaymentGateway`, which is why such a change forces every implementer to release in step. Version 2d instead declares `refund` as a default method that throws `UnsupportedOperationException(getClass().getSimpleName() + " cannot refund")`; with the same old `LegacyGateway.class`, the program prints `charged 500` and then fails with `java.lang.UnsupportedOperationException: LegacyGateway cannot refund` thrown from `PaymentGateway.refund`. The failure is now a documented exception of the API rather than a linkage error, and implementers can override the method when they are ready. This is what default methods were designed for: the Java Tutorials say they ensure binary compatibility with code written for older versions of an interface.[^tut-defaultmethods][^jep-126]

### Default methods meet existing code

A new default method runs inside classes whose authors never saw it. JLS 13.5.7 compares the risk with adding a method to a non-final class: an accidental override in an existing class "can lead to unpredictable method behavior".[^jls-13-5-7] Three failure modes, each run on JDK 17 with implementation classes compiled against version 1 and the interface recompiled as version 2 with `default String refund(long cents) { return "refund " + cents + " queued"; }`:

1. **A silent override.** `WalletGateway` already had `public String refund(long)` for its own purpose (crediting a wallet). Its method now overrides the default, because method selection finds the class's method first,[^jvms-5-4-6] and callers of `PaymentGateway.refund` get `wallet credit 500 (no money returned to the card)`. Recompiling `WalletGateway` with `javac -Xlint:all` gives no error and no warning. `@Override` cannot help: it makes the compiler report a method that does not override anything, not one that starts to override something.[^jls-9-6-4-4]
2. **An `IllegalAccessError`.** `AcquirerGateway` had a package-private helper `String refund(long)`. The JVM considers it able to override the public interface method,[^jvms-5-4-5] selects it, and `invokeinterface` throws `IllegalAccessError` because the selected method is neither `public` nor `private`.[^jvms-invokeinterface] On JDK 17 the error has no message: `Exception in thread "main" java.lang.IllegalAccessError` with the first frame in `jdk.internal.misc.Unsafe.throwIllegalAccessError`. Recompiling fails with `attempting to assign weaker access privileges; was public`.[^jls-8-4-8-3]
3. **Conflicting defaults.** A class implements `Reconciles` and `Settles`, and only `Settles` had a default `settle()`. When `Reconciles` gains a default `settle()` too, the old class links, but the call throws `java.lang.IncompatibleClassChangeError: Conflicting default methods: Reconciles.settle Settles.settle` (JDK 17), the case JLS 13.5.7 describes.[^jls-13-5-7][^jls-15-12-4-4]

The JDK's own default methods show a subtler problem: a default implementation knows only the interface, not the invariants of the class it runs in. `Collection.removeIf` (since 1.8) is specified to traverse the collection with its `iterator()` and remove matches with `Iterator.remove()`.[^collection-removeif] A thread-safe wrapper written for Java 7 that locks in every method does not lock in `removeIf`, because it does not have that method; `Collections.synchronizedCollection` returns a JDK class that overrides the default methods `forEach` and `removeIf` to run them under its lock (the source comment says "Override default methods in Collection").[^jdk17u-collections]

```java title="Wrappers.java"
import java.util.AbstractCollection;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.Iterator;
import java.util.List;

public class Wrappers {
    // Written for Java 7: "every method takes the lock"
    static class LockedBatch<E> extends AbstractCollection<E> {
        private final Collection<E> c = new ArrayList<>();
        public synchronized boolean add(E e) { return c.add(e); }
        public synchronized boolean remove(Object o) { return c.remove(o); }
        public synchronized int size() { return c.size(); }
        public synchronized Iterator<E> iterator() { return c.iterator(); }
    }

    public static void main(String[] args) {
        LockedBatch<String> own = new LockedBatch<>();
        own.add("P-1");
        own.add("P-2");
        own.removeIf(id -> {
            System.out.println("own wrapper, lock held: " + Thread.holdsLock(own));
            return id.equals("P-1");
        });

        Collection<String> jdk = Collections.synchronizedCollection(new ArrayList<>(List.of("P-1", "P-2")));
        jdk.removeIf(id -> {
            System.out.println("JDK wrapper, lock held: " + Thread.holdsLock(jdk));
            return id.equals("P-1");
        });
        System.out.println(own + " " + jdk);
    }
}
```

Output:

```text
own wrapper, lock held: false
own wrapper, lock held: false
JDK wrapper, lock held: true
JDK wrapper, lock held: true
[P-2] [P-2]
```

`Thread.holdsLock(obj)` returns `true` only if the current thread holds the monitor lock of `obj`.[^thread-holdslock] The single-threaded result is the same, but in `LockedBatch` the traversal and the removals run without the lock, so another thread can modify the collection in the middle of `removeIf`. What follows for code you own:

- A dependency upgrade that brings new default methods (a new JDK, a new SDK version) runs them in every class that implements, wraps or decorates those interfaces and does not override them. Those are the classes to review, and the place to override a default that must respect the class's invariants, as the JDK's own wrapper does.[^jdk17u-collections]
- When you publish an interface, adding a default method keeps old implementations linking and, unless it collides with them as shown above, working, where adding an abstract one makes them throw `AbstractMethodError` when it is called. Documenting what the default does, as the JDK does under "Implementation Requirements",[^collection-removeif] tells implementers whether they need to override it.
- `AbstractMethodError`, `IncompatibleClassChangeError` and `IllegalAccessError` after an upgrade mean that a class was compiled against another version of an interface than the one that runs; the JLS guarantees that dynamic lookup finds a method only if everything was consistently compiled.[^jls-15-12-4-4]

### Skeletal implementations

An interface with many methods is expensive to implement directly. The JDK pairs such interfaces with abstract classes that implement most of the methods on top of a few: `AbstractList` "provides a skeletal implementation of the `List` interface", and an unmodifiable list needs only `get(int)` and `size()`.[^abstractlist-api]

```java title="LedgerView.java"
import java.util.AbstractList;
import java.util.List;

public class LedgerView extends AbstractList<Long> {
    private final long[] postingsCents;                  // e.g. read from a file, never copied

    LedgerView(long[] postingsCents) { this.postingsCents = postingsCents; }

    @Override public Long get(int index) { return postingsCents[index]; }
    @Override public int size() { return postingsCents.length; }

    public static void main(String[] args) {
        List<Long> view = new LedgerView(new long[] {1_500, -200, 3_000});
        System.out.println(view);                         // toString from AbstractCollection
        System.out.println(view.contains(-200L) + " " + view.indexOf(3_000L));
        System.out.println(view.subList(1, 3));
        System.out.println(view.equals(List.of(1_500L, -200L, 3_000L)));
        view.add(10L);                                    // not overridden
    }
}
```

Output:

```text
[1500, -200, 3000]
true 2
[-200, 3000]
true
Exception in thread "main" java.lang.UnsupportedOperationException
	at java.base/java.util.AbstractList.add(AbstractList.java:153)
	at java.base/java.util.AbstractList.add(AbstractList.java:111)
	at LedgerView.main(LedgerView.java:18)
```

Two methods gave a full `List`: iteration, `contains`, `indexOf`, `subList`, `equals` and `hashCode` come from `AbstractList` and `AbstractCollection`, and `add(E)` calls `add(size(), e)`, which throws `UnsupportedOperationException` unless overridden.[^abstractlist-api] The pattern combines the strengths of both constructs: callers depend on the interface, which any class can implement, and implementers who can extend the abstract class get the code for free. It also does what default methods cannot: `AbstractList` implements `equals` and `hashCode`, which a default method is not allowed to do.[^abstractlist-api][^jls-9-4-1-2] The diagram shows the JDK's version of the pattern.[^abstractlist-api][^tut-abstract]

```mermaid
classDiagram
  class List~E~ {
    <<interface>>
  }
  class AbstractList~E~ {
    <<abstract>>
    +get(int) E*
    +size() int*
  }
  class ArrayList~E~
  class LedgerView
  List~E~ <|.. AbstractList~E~ : implements
  AbstractList~E~ <|-- ArrayList~E~ : extends
  AbstractList~E~ <|-- LedgerView : extends
```

### Interfaces as seams: ports and adapters

In a payment service, the business logic (validation, routing, retries, ledger entries) is the same whichever acquirer or bank API sits behind it. Alistair Cockburn's *ports and adapters* pattern (also called hexagonal architecture) addresses this: the application talks to the outside world through ports, and for each port, technology-specific adapters convert between the application and one technology. Its stated intent is to let an application be driven equally by users, programs, automated tests or batch scripts, and be tested in isolation from its run-time devices and databases.[^cockburn] In Cockburn's own Java example, the port is an interface (`RateRepository`), and the application receives the real or the mock adapter in its constructor.[^cockburn] The same shape for a payment service:

```java title="Checkout.java"
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class Checkout {
    interface PaymentGateway {                                   // the port
        String charge(String accountId, long cents);
    }

    static final class CardAcquirerGateway implements PaymentGateway {   // adapter
        public String charge(String accountId, long cents) { return "card-auth-" + cents; }
    }

    static final class SepaGateway implements PaymentGateway {           // adapter
        public String charge(String accountId, long cents) { return "sepa-dd-" + accountId; }
    }

    static final class FakeGateway implements PaymentGateway {           // test double
        final List<String> calls = new ArrayList<>();
        boolean decline;
        public String charge(String accountId, long cents) {
            calls.add(accountId + ":" + cents);
            if (decline) throw new IllegalStateException("declined");
            return "fake-ref";
        }
    }

    static final class CheckoutService {                         // knows only the port
        private final Map<String, PaymentGateway> gateways;
        CheckoutService(Map<String, PaymentGateway> gateways) { this.gateways = gateways; }

        String pay(String method, String accountId, long cents) {
            PaymentGateway gateway = gateways.get(method);
            if (gateway == null) return "rejected: no gateway for " + method;
            try {
                return "paid, ref " + gateway.charge(accountId, cents);
            } catch (IllegalStateException e) {
                return "failed: " + e.getMessage();
            }
        }
    }

    public static void main(String[] args) {
        CheckoutService prod = new CheckoutService(Map.of(
            "card", new CardAcquirerGateway(), "sepa", new SepaGateway()));
        System.out.println(prod.pay("card", "ACC-1", 4_200));
        System.out.println(prod.pay("sepa", "ACC-2", 9_900));
        System.out.println(prod.pay("crypto", "ACC-3", 100));

        FakeGateway fake = new FakeGateway();                    // what a unit test does
        fake.decline = true;
        CheckoutService underTest = new CheckoutService(Map.of("card", fake));
        System.out.println(underTest.pay("card", "ACC-9", 500) + " " + fake.calls);
    }
}
```

Output:

```text
paid, ref card-auth-4200
paid, ref sepa-dd-ACC-2
rejected: no gateway for crypto
failed: declined [ACC-9:500]
```

- **The seam.** `CheckoutService` receives its gateways in the constructor and names only the interface, so production code and the test choose the implementations without changing it. Cockburn lists an adapter to a "mock" database that sits in memory among the adapters of a database port.[^cockburn] Frameworks automate this wiring ([Spring core: IoC and dependency injection](../../07-spring/spring-core/)), and libraries generate test doubles ([Test doubles with Mockito](../../05-tooling/mockito/)).
- **A port is defined by its purpose.** Cockburn: "A port identifies a purposeful conversation."[^cockburn] `charge(accountId, cents)` states what the service needs; how one provider's HTTP API is called stays inside its adapter. Why small, client-specific interfaces and depending on abstractions pay off is the topic of [Design principles: SOLID](../solid/).
- **An interface pays off where implementations can differ.** The benefit the Java Tutorials give for interface types is changing the implementation without changing the code that uses it.[^tut-set] An interface for a class that will never have a second implementation, adapter or test double adds a type without that benefit.

The diagram shows the dependencies in this example.

```mermaid
classDiagram
  class PaymentGateway {
    <<interface>>
    +charge(String, long) String
  }
  class CheckoutService
  class CardAcquirerGateway
  class SepaGateway
  class FakeGateway
  CheckoutService --> PaymentGateway : calls
  PaymentGateway <|.. CardAcquirerGateway
  PaymentGateway <|.. SepaGateway
  PaymentGateway <|.. FakeGateway
```

### invokeinterface and itables

A call through a variable of an interface type has the *interface* invocation mode, and javac emits `invokeinterface`; through a class type it emits `invokevirtual`.[^jls-15-12-3] `javap -c` on a program that calls `add` and `size` once through `ArrayList<String> array` and once through `List<String> list` shows (excerpt, JDK 17):

```text
      13: invokevirtual #12                 // Method java/util/ArrayList.add:(Ljava/lang/Object;)Z
      20: invokeinterface #18,  2           // InterfaceMethod java/util/List.add:(Ljava/lang/Object;)Z
      30: invokeinterface #27,  1           // InterfaceMethod java/util/List.size:()I
      36: invokevirtual #31                 // Method java/util/ArrayList.size:()I
```

Other forms in this lesson compile differently: `FeePolicy.flat(25)` is an `invokestatic` of an interface method, and `CardPayment.super.label()` is an `invokespecial` of an interface method (javap prints `InterfaceMethod` for both).

What `invokeinterface` does:

- It resolves the interface method, then **selects** the method to run from the class of the object, exactly like `invokevirtual`: first the class and its superclasses, then the maximally specific default methods of its superinterfaces.[^jvms-invokeinterface][^jvms-5-4-6] Selection is where the errors of the previous sections come from: `IncompatibleClassChangeError` if the class does not implement the interface or two defaults conflict, `IllegalAccessError` for a selected method that is neither `public` nor `private`, `AbstractMethodError` if nothing concrete is found.[^jvms-invokeinterface]
- In HotSpot, a linked `invokevirtual` uses a vtable index: a class's vtable starts with the slots of its superclass in the same positions, so two or three loads reach the target.[^hotspot-vcalls] For interfaces there is no such prefix scheme that puts an interface's methods at fixed offsets in every implementing class. For a non-monomorphic interface call, an itable stub walks the list of interfaces in the receiver's class to find the interface, then indexes that interface's itable; the wiki counts six memory references and two non-local jumps.[^hotspot-icalls]
- Most interface call sites are monomorphic, and the same optimizations apply as to virtual calls: a cheap class check and a direct call.[^hotspot-icalls] So program to interfaces without worrying about the call instruction; what matters for speed is how many receiver classes a hot call site sees, as the megamorphic example in [Inheritance and polymorphism](../inheritance-and-polymorphism/) shows. To dig into inlining decisions, see [JIT optimizations](../../09-jvm/jit-optimizations/).

## Common mistakes and misconceptions

- **"An interface is just an abstract class without code."** Since Java 8 interfaces can have `default` and `static` methods, and since Java 9 `private` ones.[^jls8-9-4][^jls9-9-4] What they still cannot have is instance state and constructors.[^jls-9][^jls-9-1-5]
- **"Interface methods are package-private if I write no modifier."** They are implicitly `public`, so an implementing method must be `public` too.[^jls-9-4][^jls-8-4-8-3]
- **"A field in an interface is an instance field of every implementing object."** It is implicitly `public static final`: one constant per interface.[^jls-9-3]
- **"`new Comparator<>() { ... }` instantiates an interface."** It declares an anonymous class that implements the interface and instantiates that class.[^jls-15-9-1]
- **"An abstract class cannot have a constructor."** It can, and the constructor runs whenever a subclass object is created; only constructors themselves cannot be `abstract`.[^jls-8-1-1-1][^jls-8-8-3]
- **"An abstract class must have abstract methods."** A class can be declared `abstract` without any; it then just cannot be instantiated.[^jls-8-1-1-1]
- **"A class that has all the methods of an interface implements it."** Only a class (or a superclass of it) declared with `implements` does.[^jls-9]
- **"Static interface methods are inherited, like static methods of a superclass."** They are not inherited by implementing classes or subinterfaces, and must be called as `Interface.method()`.[^jls-8-4-8][^jls-9-4-1][^jls-15-12-3]
- **"With two defaults, Java picks the first interface in the `implements` list."** The order of the list plays no role: the class method, then the more specific interface wins, and otherwise the code does not compile.[^jls-8-4-8][^jls-8-4-8-4]
- **"A default method can provide `toString` or `equals` for all implementations."** A default method that is override-equivalent with a public `Object` method is a compile-time error.[^jls-9-4-1-2]
- **"Adding a method to an interface breaks every old implementation immediately."** It is binary compatible: old classes still load and link, and fail only when the new method is called on them (`AbstractMethodError`); with a default method they usually keep working, except in the collisions of the next item.[^jls-13-5-4][^jls-15-12-4-4]
- **"Adding a default method is always safe."** An existing method with the same signature silently overrides it, a non-public one causes `IllegalAccessError`, and two unrelated defaults cause `IncompatibleClassChangeError` at the call.[^jls-13-5-7][^jvms-invokeinterface]
- **"`@FunctionalInterface` is what makes an interface usable with lambdas."** Any interface with exactly one abstract method (not counting `Object`'s methods) is functional; the annotation only makes the compiler check it.[^jls-9-8][^jls-9-6-4-9]
- **"Interface calls are slow, so use concrete types on hot paths."** HotSpot handles monomorphic interface calls like virtual ones; the itable search matters only at call sites that see many receiver classes.[^hotspot-icalls]

## In interviews

### Junior

- What is the difference between an interface and an abstract class?
- Can you create an object of an interface? Of an abstract class? What does `new Runnable() { ... }` create?
- What modifiers do interface fields and methods have if you write none?
- How many classes can a class extend, and how many interfaces can it implement?
- Why write `List<String> list = new ArrayList<>()` instead of `ArrayList<String> list = new ArrayList<>()`?

### Middle

- What are default methods, and why were they added in Java 8?
- A class inherits two default methods with the same signature. What happens, and how do you call one of them?
- What are static and private interface methods for? Can you call a static interface method through an object?
- When would you choose an abstract class over an interface? Give an example from the JDK.
- What is a functional interface? Does it need `@FunctionalInterface`?
- What is a marker interface, and what would you use instead today?

### Senior

- You need to add `refund` to a `PaymentGateway` interface that five teams implement. How do you do it without breaking them, and what can still go wrong?
- After upgrading a shared SDK, a service throws `AbstractMethodError: Receiver class X does not define or inherit an implementation of the resolved method ...`. What happened?
- A new default method in a library starts being called on your class, and customers see wrong refunds. How is that possible, and how do you protect yourself?
- How would you structure a service that talks to three payment providers so that it is testable without them?
- Why does the JDK ship `AbstractList` next to `List`? Would default methods have been enough?
- Is an interface call slower than a virtual call in HotSpot? When does it matter?

## Check yourself

### Junior

- [ ] I can declare an interface, implement it in two classes, and write methods that take the interface type
- [ ] I can write an abstract class with a constructor and abstract methods, and explain why `new` fails for it and for an interface
- [ ] I can name the implicit modifiers of interface fields and methods, and fix the compile errors in the table above

### Middle

- [ ] I can write default, static and private interface methods, and predict which method runs when several defaults are inherited
- [ ] I can choose between an interface and an abstract class for a design, and write a template method with `final` and `protected abstract` steps
- [ ] I can use `Comparable` and `Comparator`, and explain what makes an interface functional or a marker

### Senior

- [ ] I can predict the effect of adding, changing or removing an interface method on recompiled and on pre-existing implementations
- [ ] I can review a dependency upgrade for new default methods that collide with or bypass my classes' invariants
- [ ] I can design a port with several adapters and a test double, and use a skeletal implementation where it saves work
- [ ] I can explain `invokeinterface` and itable dispatch, and when interface calls cost more than virtual calls

## Further reading

- [The Java Language Specification, Chapter 9: Interfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html): members, default methods and inheritance rules, with examples.
- [The Java Language Specification, §13.5 Evolution of Interfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.5): which interface changes keep old binaries working.
- [The Java Tutorials: Default Methods](https://docs.oracle.com/javase/tutorial/java/IandI/defaultmethods.html) and [Abstract Methods and Classes](https://docs.oracle.com/javase/tutorial/java/IandI/abstract.html): the design advice quoted in this lesson.
- [OpenJDK HotSpot Wiki: InterfaceCalls](https://wiki.openjdk.org/display/HotSpot/InterfaceCalls): how HotSpot dispatches interface calls.
- [Alistair Cockburn: Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture/): ports and adapters, from the author of the pattern.

[^jls-9]: [Java Language Specification, Java SE 21, Chapter 9 Interfaces (introduction)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html)
[^jls-9-1-3]: [Java Language Specification, Java SE 21, §9.1.3 Superinterfaces and Subinterfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.1.3)
[^jls-9-1-5]: [Java Language Specification, Java SE 21, §9.1.5 Interface Body and Member Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.1.5)
[^jls-9-3]: [Java Language Specification, Java SE 21, §9.3 Field (Constant) Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.3)
[^jls-9-3-1]: [Java Language Specification, Java SE 21, §9.3.1 Initialization of Fields in Interfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.3.1)
[^jls-9-4]: [Java Language Specification, Java SE 21, §9.4 Method Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.4)
[^jls-9-4-1]: [Java Language Specification, Java SE 21, §9.4.1 Inheritance and Overriding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.4.1)
[^jls-9-4-1-2]: [Java Language Specification, Java SE 21, §9.4.1.2 Requirements in Overriding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.4.1.2)
[^jls-9-4-1-3]: [Java Language Specification, Java SE 21, §9.4.1.3 Inheriting Methods with Override-Equivalent Signatures](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.4.1.3)
[^jls-9-4-3]: [Java Language Specification, Java SE 21, §9.4.3 Interface Method Body](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.4.3)
[^jls-9-5]: [Java Language Specification, Java SE 21, §9.5 Member Class and Interface Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.5)
[^jls-9-6-4-9]: [Java Language Specification, Java SE 21, §9.6.4.9 `@FunctionalInterface`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6.4.9)
[^jls-9-6-4-4]: [Java Language Specification, Java SE 21, §9.6.4.4 `@Override`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6.4.4)
[^jls-9-7]: [Java Language Specification, Java SE 21, §9.7 Annotations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.7)
[^jls-9-8]: [Java Language Specification, Java SE 21, §9.8 Functional Interfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.8)
[^jls7-9-4]: [Java Language Specification, Java SE 7, §9.4 Abstract Method Declarations](https://docs.oracle.com/javase/specs/jls/se7/html/jls-9.html#jls-9.4)
[^jls8-9-4]: [Java Language Specification, Java SE 8, §9.4 Method Declarations (`default` and `static` modifiers)](https://docs.oracle.com/javase/specs/jls/se8/html/jls-9.html#jls-9.4)
[^jls9-9-4]: [Java Language Specification, Java SE 9, §9.4 Method Declarations (`private` modifier)](https://docs.oracle.com/javase/specs/jls/se9/html/jls-9.html#jls-9.4)
[^jls-6-6-2]: [Java Language Specification, Java SE 21, §6.6.2 Details on `protected` Access](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.6.2)
[^jls-8-1-1-1]: [Java Language Specification, Java SE 21, §8.1.1.1 `abstract` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.1)
[^jls-8-1-1-2]: [Java Language Specification, Java SE 21, §8.1.1.2 `sealed`, `non-sealed`, and `final` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.2)
[^jls-8-1-5]: [Java Language Specification, Java SE 21, §8.1.5 Superinterfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.5)
[^jls-8-4-3]: [Java Language Specification, Java SE 21, §8.4.3 Method Modifiers](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.3)
[^jls-8-4-3-1]: [Java Language Specification, Java SE 21, §8.4.3.1 `abstract` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.3.1)
[^jls-8-4-3-3]: [Java Language Specification, Java SE 21, §8.4.3.3 `final` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.3.3)
[^jls-8-4-8]: [Java Language Specification, Java SE 21, §8.4.8 Inheritance, Overriding, and Hiding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8)
[^jls-8-4-8-3]: [Java Language Specification, Java SE 21, §8.4.8.3 Requirements in Overriding and Hiding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.3)
[^jls-8-4-8-4]: [Java Language Specification, Java SE 21, §8.4.8.4 Inheriting Methods with Override-Equivalent Signatures](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.4)
[^jls-8-8-3]: [Java Language Specification, Java SE 21, §8.8.3 Constructor Modifiers](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.3)
[^jls-13-5-2]: [Java Language Specification, Java SE 21, §13.5.2 `sealed` and `non-sealed` Interfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.5.2)
[^jls-13-5-3]: [Java Language Specification, Java SE 21, §13.5.3 Superinterfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.5.3)
[^jls-13-5-4]: [Java Language Specification, Java SE 21, §13.5.4 Interface Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.5.4)
[^jls-13-5-7]: [Java Language Specification, Java SE 21, §13.5.7 Interface Method Declarations (Example 13.5.7-1)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.5.7)
[^jls-15-9-1]: [Java Language Specification, Java SE 21, §15.9.1 Determining the Class being Instantiated](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.9.1)
[^jls-15-12-1]: [Java Language Specification, Java SE 21, §15.12.1 Compile-Time Step 1: Determine Type to Search (`TypeName.super`)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.1)
[^jls-15-12-3]: [Java Language Specification, Java SE 21, §15.12.3 Compile-Time Step 3: Is the Chosen Method Appropriate? (static interface methods, invocation mode)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.3)
[^jls-15-12-4-4]: [Java Language Specification, Java SE 21, §15.12.4.4 Locate Method to Invoke](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.4)
[^jls-15-27-3]: [Java Language Specification, Java SE 21, §15.27.3 Type of a Lambda Expression](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27.3)
[^jvms-5-4-5]: [Java Virtual Machine Specification, Java SE 21, §5.4.5 Method Overriding](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.4.5)
[^jvms-5-4-6]: [Java Virtual Machine Specification, Java SE 21, §5.4.6 Method Selection](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.4.6)
[^jvms-invokeinterface]: [Java Virtual Machine Specification, Java SE 21, §6.5 `invokeinterface` (Description, Run-time Exceptions)](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.invokeinterface)
[^collection-removeif]: [Collection.removeIf(Predicate) (Java SE 21 API): Implementation Requirements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#removeIf(java.util.function.Predicate))
[^list-sort]: [List.sort(Comparator) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#sort(java.util.Comparator))
[^abstractlist-api]: [AbstractList (Java SE 21 API): class description and method details](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/AbstractList.html)
[^comparable-api]: [Comparable (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Comparable.html)
[^comparator-api]: [Comparator (Java SE 21 API): class description and method summary](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html)
[^functionalinterface-api]: [FunctionalInterface (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/FunctionalInterface.html)
[^randomaccess-api]: [RandomAccess (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/RandomAccess.html)
[^serializable-api]: [Serializable (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/Serializable.html)
[^thread-holdslock]: [Thread.holdsLock(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html#holdsLock(java.lang.Object))
[^jdk17u-collections]: [OpenJDK jdk17u, `java/util/Collections.java`: `SynchronizedCollection`, "Override default methods in Collection"](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/Collections.java)
[^jep-126]: [JEP 126: Lambda Expressions & Virtual Extension Methods (JDK 8), Description](https://openjdk.org/jeps/126)
[^jep-213]: [JEP 213: Milling Project Coin (JDK 9), private interface methods](https://openjdk.org/jeps/213)
[^hotspot-icalls]: [OpenJDK HotSpot Wiki: InterfaceCalls](https://wiki.openjdk.org/display/HotSpot/InterfaceCalls)
[^hotspot-vcalls]: [OpenJDK HotSpot Wiki: VirtualCalls](https://wiki.openjdk.org/display/HotSpot/VirtualCalls)
[^tut-usinginterface]: [The Java Tutorials: Implementing an Interface (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/usinginterface.html)
[^tut-abstract]: [The Java Tutorials: Abstract Methods and Classes, "Abstract Classes Compared to Interfaces" (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/abstract.html)
[^tut-multiple]: [The Java Tutorials: Multiple Inheritance of State, Implementation, and Type (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/multipleinheritance.html)
[^tut-defaultmethods]: [The Java Tutorials: Default Methods (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/defaultmethods.html)
[^tut-override]: [The Java Tutorials: Overriding and Hiding Methods, "Interface Methods" (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/override.html)
[^tut-set]: [The Java Tutorials: The Set Interface (written for JDK 8)](https://docs.oracle.com/javase/tutorial/collections/interfaces/set.html)
[^fowler-tm]: [Martin Fowler, Refactoring catalog: Form Template Method](https://refactoring.com/catalog/formTemplateMethod.html)
[^cockburn]: [Alistair Cockburn, Hexagonal Architecture (2005)](https://alistair.cockburn.us/hexagonal-architecture/)
