---
id: java.oop.solid
title: "Design principles: SOLID"
lang: en
track: Dev/Java
module: 02-oop
order: 80
level: middle
levels: [junior, middle, senior]
interview_relevance: high
optional: false
outcomes:
  junior:
    - "Say what each letter of SOLID stands for, and that the principles are heuristics rather than rules"
    - "Recognize the basic idea of each principle in a small example"
  middle:
    - "Explain each SOLID principle with a before/after example from a payment service"
    - "Spot violations in code review by their smells: several reasons to change, a growing switch on a type code, a subtype that refuses an inherited operation, a fat interface, business logic that creates its own infrastructure"
  senior:
    - "Decide when applying a principle costs more than it saves (speculative abstractions, an interface for every class) and defend the trade-off"
    - "Choose between an open hierarchy and a sealed hierarchy with pattern matching, and explain what each one trades away"
    - "Tell dependency inversion from dependency injection and IoC containers, and use them to make code testable"
prerequisites:
  - java.oop.interfaces-and-abstract-classes
  - java.oop.inheritance-and-polymorphism
tags: [solid, srp, ocp, lsp, isp, dip, dependency-injection, code-review, sealed-types, yagni]
applies_to: "Java SE 17+ (examples run on JDK 17 HotSpot; pattern matching for switch is final since Java 21 and was run on JDK 17 with --enable-preview; API references are Java SE 21)"
estimated_minutes: 35
sources:
  - id: martin-ood
    title: "Robert C. Martin: The Principles of OOD (butunclebob.com, archived 2015)"
    url: https://web.archive.org/web/20151122035331/http://butunclebob.com/ArticleS.UncleBob.PrinciplesOfOod
    tier: 2
  - id: martin-solid-start
    title: "Robert C. Martin: Getting a SOLID start (2009, archived)"
    url: https://web.archive.org/web/20260921230109/https://sites.google.com/site/unclebobconsultingllc/getting-a-solid-start
    tier: 2
  - id: martin-2000
    title: "Robert C. Martin: Design Principles and Design Patterns (2000, Object Mentor, archived)"
    url: https://web.archive.org/web/20110104023122/http://www.objectmentor.com/resources/articles/Principles_and_Patterns.pdf
    tier: 2
  - id: martin-srp-ppp
    title: "Robert C. Martin: SRP: The Single Responsibility Principle, chapter 9 of Agile Software Development: Principles, Patterns, and Practices (Object Mentor excerpt, archived)"
    url: https://web.archive.org/web/20151122035331/http://www.objectmentor.com/resources/articles/srp.pdf
    tier: 2
  - id: martin-srp-2014
    title: "Robert C. Martin: The Single Responsibility Principle (Clean Coder Blog, 2014)"
    url: https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html
    tier: 2
  - id: martin-ocp-1996
    title: "Robert C. Martin: The Open-Closed Principle (The C++ Report, Engineering Notebook column, archived)"
    url: https://web.archive.org/web/20101223150909/http://www.objectmentor.com/resources/articles/ocp.pdf
    tier: 2
  - id: martin-ocp-2013
    title: "Robert C. Martin: An Open and Closed Case (Clean Coder Blog, 2013)"
    url: https://blog.cleancoder.com/uncle-bob/2013/03/08/AnOpenAndClosedCase.html
    tier: 2
  - id: martin-ocp-2014
    title: "Robert C. Martin: The Open Closed Principle (Clean Coder Blog, 2014)"
    url: https://blog.cleancoder.com/uncle-bob/2014/05/12/TheOpenClosedPrinciple.html
    tier: 2
  - id: martin-lsp
    title: "Robert C. Martin: The Liskov Substitution Principle (The C++ Report, Engineering Notebook column, archived)"
    url: https://web.archive.org/web/20151122035331/http://www.objectmentor.com/resources/articles/lsp.pdf
    tier: 2
  - id: liskov-wing-1994
    title: "Barbara Liskov and Jeannette Wing: A Behavioral Notion of Subtyping, ACM TOPLAS 16(6), 1994"
    url: https://www.cs.cmu.edu/~wing/publications/LiskovWing94.pdf
    tier: 2
  - id: martin-isp
    title: "Robert C. Martin: The Interface Segregation Principle (The C++ Report, Engineering Notebook column, 1996, archived)"
    url: https://web.archive.org/web/20151122035331/http://www.objectmentor.com/resources/articles/isp.pdf
    tier: 2
  - id: martin-dip
    title: "Robert C. Martin: The Dependency Inversion Principle (The C++ Report, Engineering Notebook column, archived)"
    url: https://web.archive.org/web/2015/http://www.objectmentor.com/resources/articles/dip.pdf
    tier: 2
  - id: martin-relevance
    title: "Robert C. Martin: Solid Relevance (Clean Coder Blog, 2020)"
    url: https://blog.cleancoder.com/uncle-bob/2020/10/18/Solid-Relevance.html
    tier: 2
  - id: martin-di-inversion
    title: "Robert C. Martin: Dependency Injection Inversion (2010, archived)"
    url: https://web.archive.org/web/20261014122905/https://sites.google.com/site/unclebobconsultingllc/blogs-by-robert-martin/dependency-injection-inversion
    tier: 2
  - id: fowler-injection
    title: "Martin Fowler: Inversion of Control Containers and the Dependency Injection pattern (2004)"
    url: https://martinfowler.com/articles/injection.html
    tier: 2
  - id: fowler-ioc
    title: "Martin Fowler: InversionOfControl (bliki, 2005)"
    url: https://martinfowler.com/bliki/InversionOfControl.html
    tier: 2
  - id: fowler-yagni
    title: "Martin Fowler: Yagni (bliki, 2015)"
    url: https://martinfowler.com/bliki/Yagni.html
    tier: 2
  - id: fowler-iip
    title: "Martin Fowler: InterfaceImplementationPair (bliki, 2005)"
    url: https://martinfowler.com/bliki/InterfaceImplementationPair.html
    tier: 2
  - id: fowler-rcwp
    title: "Martin Fowler, Refactoring catalog: Replace Conditional with Polymorphism"
    url: https://refactoring.com/catalog/replaceConditionalWithPolymorphism.html
    tier: 2
  - id: fowler-rtcws
    title: "Martin Fowler, Refactoring catalog: Replace Type Code with Subclasses"
    url: https://refactoring.com/catalog/replaceTypeCodeWithSubclasses.html
    tier: 2
  - id: goetz-dop
    title: "Brian Goetz: Data Oriented Programming in Java (InfoQ, 2022)"
    url: https://www.infoq.com/articles/data-oriented-programming-java/
    tier: 2
  - id: spring-di
    title: "Spring Framework Reference: Dependency Injection"
    url: https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html
    tier: 1
  - id: mockito-api
    title: "Mockito 5 API documentation: class Mockito"
    url: https://javadoc.io/static/org.mockito/mockito-core/5.24.0/org.mockito/org/mockito/Mockito.html
    tier: 1
  - id: api-collection
    title: "Java SE 21 API: java.util.Collection"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html
    tier: 1
  - id: api-list
    title: "Java SE 21 API: java.util.List"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html
    tier: 1
  - id: api-stream
    title: "Java SE 21 API: java.util.stream.Stream"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html
    tier: 1
  - id: api-collectors
    title: "Java SE 21 API: java.util.stream.Collectors"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html
    tier: 1
  - id: collections-faq
    title: "Java Collections API Design FAQ (JDK 8 documentation)"
    url: https://docs.oracle.com/javase/8/docs/technotes/guides/collections/designfaq.html
    tier: 1
  - id: api-uoe
    title: "Java SE 21 API: java.lang.UnsupportedOperationException"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/UnsupportedOperationException.html
    tier: 1
  - id: jls-21-ch8
    title: "The Java Language Specification, Java SE 21: Chapter 8, Classes"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html
    tier: 1
  - id: jls-21-ch11
    title: "The Java Language Specification, Java SE 21: Chapter 11, Exceptions"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html
    tier: 1
  - id: jls-21-ch9
    title: "The Java Language Specification, Java SE 21: Chapter 9, Interfaces"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html
    tier: 1
  - id: jls-21-ch14
    title: "The Java Language Specification, Java SE 21: Chapter 14, Blocks, Statements, and Patterns"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html
    tier: 1
  - id: jep-409
    title: "JEP 409: Sealed Classes (JDK 17)"
    url: https://openjdk.org/jeps/409
    tier: 1
  - id: jep-406
    title: "JEP 406: Pattern Matching for switch (Preview), JDK 17"
    url: https://openjdk.org/jeps/406
    tier: 1
  - id: jep-441
    title: "JEP 441: Pattern Matching for switch (JDK 21)"
    url: https://openjdk.org/jeps/441
    tier: 1
  - id: jep-12
    title: "JEP 12: Preview Features"
    url: https://openjdk.org/jeps/12
    tier: 1
verification:
  status: verified
  checked_at: 2026-10-29
  checked_by: [verify-content]
---

# Design principles: SOLID

> **Why it matters:** SOLID gives names to design problems that come up in code review: a class that three teams keep editing, a `switch` that grows with every new payment method, a subclass that throws where its parent worked, an interface nobody can implement fully, business logic that builds its own database connection.[^martin-ood][^martin-solid-start] A junior should know the five names and the idea behind each. A middle developer should explain each one with an example and point at violations in a pull request. A senior engineer should know when a principle is worth its cost, how sealed types and pattern matching change the open-closed trade-off, and how dependency inversion relates to dependency injection and Spring.

## TL;DR

- SOLID names five principles of class design that Robert C. Martin collected: Single Responsibility, Open-Closed, Liskov Substitution, Interface Segregation and Dependency Inversion.[^martin-ood] Martin himself calls them heuristics, not rules or laws, to be applied with judgement.[^martin-solid-start]
- **SRP:** a module should have one reason to change; Martin ties the reasons to the people who request changes.[^martin-srp-ppp][^martin-srp-2014] **OCP:** extend behaviour by adding code, not by editing working code; Martin's tool is abstraction, and he says no significant program can be 100% closed.[^martin-ocp-1996]
- **LSP:** a subtype must keep the supertype's contract: accept at least what it accepts (precondition no stronger), guarantee at least what it guarantees (postcondition no weaker), and signal no new exceptions.[^liskov-wing][^martin-lsp] **ISP:** clients should not be forced to depend on methods they do not use.[^martin-isp] **DIP:** high-level policy and low-level details should both depend on abstractions.[^martin-dip]
- The JDK itself trades LSP and ISP against API size: `Collection` marks mutators as optional operations, and `List.of` and `Stream.toList()` return lists whose mutators always throw `UnsupportedOperationException`.[^api-collection][^api-list][^api-stream][^collections-faq]
- A sealed hierarchy with exhaustive `switch` deliberately inverts OCP: adding an operation touches no type, adding a variant breaks every exhaustive switch without a `default`, and the compiler lists them.[^jep-441][^goetz-dop]
- DIP is a principle about the direction of dependencies; dependency injection is a technique for supplying them; an IoC container such as Spring is a framework that does the injection for you.[^martin-dip][^fowler-injection][^fowler-ioc][^spring-di]

## Junior: five names for good design

### What SOLID stands for

Martin lists five principles of class design; the letters spell SOLID. The statements in the table are his one-line versions:[^martin-ood]

| Letter | Principle | Martin's statement |
|--------|-----------|--------------------|
| S | Single Responsibility Principle (SRP) | "A class should have one, and only one, reason to change." |
| O | Open-Closed Principle (OCP) | "You should be able to extend a classes behavior, without modifying it." |
| L | Liskov Substitution Principle (LSP) | "Derived classes must be substitutable for their base classes." |
| I | Interface Segregation Principle (ISP) | "Make fine grained interfaces that are client specific." |
| D | Dependency Inversion Principle (DIP) | "Depend on abstractions, not on concretions." |

They are design advice, not rules of the Java language. Martin writes that the principles "are not rules. They are not laws", that they are heuristics observed to work in many cases with "no proof that they always work", and that applying them by rote is as bad as not applying them at all.[^martin-solid-start] Treat each one as a question to ask about a design, not as a checklist to satisfy.

### One small example that shows the idea

A checkout that needs a fee does not have to know how the fee is computed. It can depend on an interface, and each way of computing the fee becomes a class:

```java title="FeeDemo.java"
public class FeeDemo {
    interface FeePolicy {                                  // the abstraction
        long feeCents(long amountCents);
    }

    static final class CardFee implements FeePolicy {
        public long feeCents(long amountCents) { return amountCents * 15 / 1000; }  // 1.5 %
    }

    static final class FlatFee implements FeePolicy {
        public long feeCents(long amountCents) { return 30; }
    }

    static final class Checkout {                          // knows only FeePolicy
        private final FeePolicy fees;

        Checkout(FeePolicy fees) { this.fees = fees; }

        long totalCents(long amountCents) { return amountCents + fees.feeCents(amountCents); }
    }

    public static void main(String[] args) {
        System.out.println(new Checkout(new CardFee()).totalCents(10_000));
        System.out.println(new Checkout(new FlatFee()).totalCents(10_000));
    }
}
```

Output:

```text
10150
10030
```

In one sentence each, this is what the five principles say about such code:

- **S:** `Checkout` adds up a total and `CardFee` knows the card pricing rule; a change to the pricing rule does not touch `Checkout`.[^martin-srp-ppp]
- **O:** a new kind of fee is a new class that implements `FeePolicy`; `Checkout` stays as it is.[^martin-ocp-1996]
- **L:** every `FeePolicy` must behave as `Checkout` expects a fee policy to behave, for example return a fee rather than throw for a normal amount.[^martin-lsp]
- **I:** `FeePolicy` has the one method `Checkout` needs and nothing else.[^martin-isp]
- **D:** `Checkout` depends on the interface `FeePolicy`, not on `CardFee`; the object it uses is passed into its constructor.[^martin-dip]

Calling `fees.feeCents(...)` through the interface type runs the method of the object's class, which is the dispatch covered in [Inheritance and polymorphism](../inheritance-and-polymorphism/) and [Interfaces and abstract classes](../interfaces-and-abstract-classes/). The Middle layer shows each principle on a design that breaks it first.

## Middle: each principle, before and after

The examples come from one payment service. Each section shows the problem, the fix, and the smell that gives the problem away in a pull request.

### S: one reason to change

Martin's first wording was "There should never be more than one reason for a class to change", and he defines a responsibility as "a reason for change".[^martin-srp-ppp] In 2014 he clarified what a reason is: the people who ask for the change. A module should answer to "a single person, or rather, a single tightly coupled group of people representing a single narrowly defined business function".[^martin-srp-2014] His example is an `Employee` class with `calculatePay`, `reportHours` and `save`: pay rules belong to the CFO's organization, the hours report to the COO's, and storage to the CTO's, so one class answers to three groups.[^martin-srp-2014] He also states it as "Gather together the things that change for the same reasons. Separate those things that change for different reasons."[^martin-srp-2014]

A payment class that mixes three such groups:

<!-- snippet -->
```java
class PaymentService {
    long feeCents(Payment p) { ... }          // pricing rules: finance
    String receipt(Payment p) { ... }         // wording and layout: customer support
    void save(Payment p) { ... }              // SQL and table layout: the platform team
}
```

Martin explains why this hurts: responsibilities in one class become coupled, so a change for one of them "may impair or inhibit the class' ability to meet the others".[^martin-srp-ppp] A receipt wording change ships, and is tested, together with the fee logic. After the split, each class has one owner, and the service only coordinates them:

```java title="Payments.java"
import java.util.ArrayList;
import java.util.List;

public class Payments {
    record Payment(String id, long amountCents) { }

    static final class FeeCalculator {         // changes when finance changes pricing
        long feeCents(Payment p) { return Math.max(30, p.amountCents() * 15 / 1000); }
    }

    static final class ReceiptFormatter {      // changes when support changes the wording
        String format(Payment p, long fee) {
            return "Payment " + p.id() + ": " + p.amountCents() + " + fee " + fee;
        }
    }

    static final class PaymentLog {            // changes when storage changes
        private final List<String> rows = new ArrayList<>();
        void append(Payment p, long fee) { rows.add(p.id() + ";" + p.amountCents() + ";" + fee); }
        List<String> rows() { return List.copyOf(rows); }
    }

    static final class PaymentService {        // coordinates; owns none of the rules
        private final FeeCalculator fees;
        private final ReceiptFormatter receipts;
        private final PaymentLog log;

        PaymentService(FeeCalculator fees, ReceiptFormatter receipts, PaymentLog log) {
            this.fees = fees;
            this.receipts = receipts;
            this.log = log;
        }

        String pay(Payment p) {
            long fee = fees.feeCents(p);
            log.append(p, fee);
            return receipts.format(p, fee);
        }
    }

    public static void main(String[] args) {
        PaymentLog log = new PaymentLog();
        PaymentService service = new PaymentService(new FeeCalculator(), new ReceiptFormatter(), log);
        System.out.println(service.pay(new Payment("p-1", 1_000)));
        System.out.println(service.pay(new Payment("p-2", 50_000)));
        System.out.println(log.rows());
    }
}
```

Output:

```text
Payment p-1: 1000 + fee 30
Payment p-2: 50000 + fee 750
[p-1;1000;30, p-2;50000;750]
```

SRP is not about the number of methods. Martin's own example is a `Modem` interface with four methods (`dial`, `hangup`, `send`, `recv`) that holds two responsibilities, connection management and data communication.[^martin-srp-ppp] A class with ten methods that all change for the same group of people can be fine; a class with three methods for three groups is not.

**Smells in code review:**

- One class mixes SQL, presentation and business rules. Martin: "This is the reason we do not put SQL in JSPs", and business rules "should not know the database schema".[^martin-srp-2014]
- A constructor with many parameters. The Spring reference calls a large number of constructor arguments "a bad code smell", implying that the class likely has too many responsibilities.[^spring-di]
- The pull request for a receipt wording change also edits fee code, or the history of one file shows changes requested by unrelated teams: the file answers to more than one group.[^martin-srp-2014]

### O: extend without modifying

Martin credits the principle to Bertrand Meyer, who formulated it in 1988 in *Object Oriented Software Construction*, and paraphrases it as "Software entities (classes, modules, functions, etc.) should be open for extension, but closed for modification".[^martin-ocp-1996][^martin-ocp-2014] Martin's mechanism is abstraction: a module that depends only on a fixed abstraction is closed for modification, and its behaviour is extended by new implementations of that abstraction.[^martin-ocp-1996]

His counterexample is a function that switches on a type code. To support a new kind, you must modify the function, and in real code "the switch statement ... would be repeated over and over again in various functions all over the application", so a new kind means hunting for every such place.[^martin-ocp-1996] A fee calculation in that style:

<!-- snippet -->
```java
long feeCents(String method, long amountCents) {
    switch (method) {
        case "CARD": return amountCents * 150 / 10_000;
        case "BANK_TRANSFER": return 25;
        default: throw new IllegalArgumentException("unknown method " + method);
    }
}
```

Adding instant payments means editing this method, retesting it, and finding every other `switch (method)` in the code base. Fowler's refactoring catalog names the fix *Replace Conditional with Polymorphism*: each branch becomes a method of a class.[^fowler-rcwp] Here each fee rule becomes an implementation of an interface, and the calculator looks the rule up:

```java title="Fees.java"
import java.util.Map;

public class Fees {
    interface FeePolicy { long feeCents(long amountCents); }

    record PercentFee(int basisPoints) implements FeePolicy {
        public long feeCents(long amountCents) { return amountCents * basisPoints / 10_000; }
    }

    record FlatFee(long cents) implements FeePolicy {
        public long feeCents(long amountCents) { return cents; }
    }

    static final class FeeCalculator {             // no edit needed for a new payment method
        private final Map<String, FeePolicy> policies;

        FeeCalculator(Map<String, FeePolicy> policies) { this.policies = Map.copyOf(policies); }

        long feeCents(String method, long amountCents) {
            FeePolicy policy = policies.get(method);
            if (policy == null) throw new IllegalArgumentException("no fee policy for " + method);
            return policy.feeCents(amountCents);
        }
    }

    public static void main(String[] args) {
        FeeCalculator calc = new FeeCalculator(Map.of(
                "CARD", new PercentFee(150),
                "BANK_TRANSFER", new FlatFee(25),
                "INSTANT", amount -> Math.min(100, amount / 100)));   // added later
        System.out.println(calc.feeCents("CARD", 20_000));
        System.out.println(calc.feeCents("BANK_TRANSFER", 20_000));
        System.out.println(calc.feeCents("INSTANT", 20_000));
    }
}
```

Output:

```text
300
25
100
```

The instant-payment rule arrived as a new entry, here a lambda: `FeePolicy` has a single abstract method, so it is a functional interface.[^jls-9-8] `FeeCalculator` did not change. The decision of which policy belongs to which method still lives in one place, the code that builds the map; Fowler's *Replace Type Code with Subclasses* (also known as *Replace Type Code with State/Strategy*) likewise ends with one `switch` in a factory.[^fowler-rtcws] OCP does not remove that place; it keeps it to one.

Martin is explicit that closure has limits: "no significant program can be 100% closed", because there will always be some kind of change a module is not closed against, so closure "must be strategic": the designer chooses the most probable changes and closes the design against those.[^martin-ocp-1996] In 2013 he repeated that the principle does not mean you never change source code; the aim is that new behaviour mostly arrives as new code.[^martin-ocp-2013]

**Smells in code review:** the same `switch` or `if`/`else if` chain on a type code appears in several methods, and a pull request for a new kind edits all of them.[^martin-ocp-1996] The Senior layer explains when such a switch is the better design.

### L: subtypes keep the contract

Barbara Liskov and Jeannette Wing define subtyping by behaviour: objects of the subtype "ought to behave the same as those of the supertype as far as anyone or any program using supertype objects can tell", and any property provable about supertype objects should hold for subtype objects.[^liskov-wing] Type checking alone does not give this: their example is a stack and a queue, which can both have a `put` and a `get` method, so signature rules allow either as a subtype of the other, while a program written for a stack is unlikely to work with a queue.[^liskov-wing] For each method, their definition requires:[^liskov-wing]

| Rule | Meaning for an overriding method |
|------|----------------------------------|
| Precondition rule | It can be called at least in every state in which the supertype method can be called (the precondition is no stronger). |
| Postcondition rule | Its postcondition implies the supertype method's postcondition (it guarantees no less). |
| Exception rule | It signals no exceptions beyond those of the supertype method, since a caller "should not expect to handle an unknown exception". |
| Constraint (history) rule | It preserves the supertype's history properties, such as "the bag's bound does not change". |

Martin's version is: "Functions that use pointers or references to base classes must be able to use objects of derived classes without knowing it."[^martin-lsp] In 2020 he restated it for interfaces: "A program that uses an interface must not be confused by an implementation of that interface."[^martin-relevance] He connects it to Meyer's design by contract, where an overriding routine "may only replace its precondition by a weaker one, and its postcondition by a stronger one".[^martin-lsp] His classic example is a `Square` that extends `Rectangle`: setting the width of a square also changes its height, so a function that sets the width and height of a `Rectangle` and checks the area fails for a `Square`. His conclusion is that "the validity of a model can only be expressed in terms of its clients": the two classes are consistent on their own, and only the client's reasonable assumption exposes the violation.[^martin-lsp]

The same failure in a ledger: an `Account` documents that `withdraw` succeeds for any amount up to the balance, and a `TermDeposit` subclass refuses all withdrawals.

```java title="Accounts.java"
public class Accounts {
    static class Account {
        protected long balanceCents;

        Account(long balanceCents) { this.balanceCents = balanceCents; }

        /** Requires 0 < amount <= balance; afterwards the balance is lower by exactly amount. */
        void withdraw(long amountCents) {
            if (amountCents <= 0 || amountCents > balanceCents)
                throw new IllegalArgumentException("invalid amount " + amountCents);
            balanceCents -= amountCents;
        }

        long balanceCents() { return balanceCents; }
    }

    static class TermDeposit extends Account {          // money is locked until maturity
        TermDeposit(long balanceCents) { super(balanceCents); }

        @Override void withdraw(long amountCents) {
            throw new UnsupportedOperationException("term deposit is locked");
        }
    }

    static void chargeMonthlyFee(Account account, long feeCents) {  // relies on Account's contract
        if (feeCents <= account.balanceCents()) {
            account.withdraw(feeCents);
        }
    }

    public static void main(String[] args) {
        for (Account a : new Account[] { new Account(10_000), new TermDeposit(10_000) }) {
            try {
                chargeMonthlyFee(a, 500);
                System.out.println(a.getClass().getSimpleName() + ": " + a.balanceCents());
            } catch (RuntimeException e) {
                System.out.println(a.getClass().getSimpleName() + ": " + e);
            }
        }
    }
}
```

Output:

```text
Account: 9500
TermDeposit: java.lang.UnsupportedOperationException: term deposit is locked
```

`chargeMonthlyFee` met `Account`'s precondition and still failed. In Liskov and Wing's terms, `TermDeposit.withdraw` strengthens the precondition (no state allows a call) and signals an exception the supertype's contract does not mention.[^liskov-wing] The compiler accepted it: `UnsupportedOperationException` is a `RuntimeException`, an unchecked exception, and the overriding rules restrict only checked exceptions.[^api-uoe][^jls-11-1-1][^jls-8-4-8-3] A subclass that withdraws a rounded-up amount would break the postcondition ("lower by exactly amount") instead, with the same effect on callers.[^liskov-wing][^martin-lsp]

The fix is to stop claiming that a term deposit can do what it cannot. Give the types what each one really supports, for example `Account` with `balanceCents()` and `Withdrawable extends Account` with `withdraw`, let `TermDeposit` implement only `Account`, and let `chargeMonthlyFee` take a `Withdrawable`. Then the mistake becomes a compile error: javac 17 reports `incompatible types: TermDeposit cannot be converted to Withdrawable`. Splitting the type by what clients use is also the next principle.

**Smells in code review:** an override that throws `UnsupportedOperationException` or does nothing; a client that checks `instanceof` on a subtype before calling a method of the supertype (Martin's paper starts with such a type test); an override that adds a check the parent did not have.[^martin-lsp][^liskov-wing] The inheritance lesson shows two documented JDK cases, `Timestamp` and `Properties` ([Inheritance and polymorphism](../inheritance-and-polymorphism/)).

### I: small, client-specific interfaces

Martin's statement is: "Clients should not be forced to depend upon interfaces that they do not use."[^martin-isp] In 2020 he put it as: "Keep interfaces small so that users don't end up depending on things they don't need."[^martin-relevance] A "fat" interface is one whose methods fall into groups, each serving a different set of clients.[^martin-isp] The cost is coupling: when clients depend on a class with methods they do not use but other clients do, they "will be affected by the changes that those other clients force upon the class".[^martin-isp] Martin also points at the implementers: subclasses that do not need part of a fat interface have to provide empty ("nil") implementations, and he notes that adding such methods to a base class as empty methods violates the LSP.[^martin-isp]

A provider interface shaped by one acquirer's API:

<!-- snippet -->
```java
interface PaymentProvider {
    String charge(String cardToken, long amountCents);
    void refund(String chargeId, long amountCents);
    void payout(String iban, long amountCents);
    byte[] settlementReport(java.time.LocalDate day);
}

class VoucherProvider implements PaymentProvider {     // vouchers cannot be refunded or paid out
    public void refund(String chargeId, long amountCents) { throw new UnsupportedOperationException(); }
    // ...
}
```

A refund service that takes `PaymentProvider` can be handed a `VoucherProvider` and fail at run time, and a test of the refund service needs a fake with four methods. Segregated, each client names only the role it uses:

```java title="Providers.java"
import java.util.ArrayList;
import java.util.List;

public class Providers {
    interface Charges { String charge(String cardToken, long amountCents); }
    interface Refunds { void refund(String chargeId, long amountCents); }

    static final class CardAcquirer implements Charges, Refunds {
        public String charge(String cardToken, long amountCents) { return "ch-" + cardToken; }
        public void refund(String chargeId, long amountCents) {
            System.out.println("acquirer refunds " + amountCents + " on " + chargeId);
        }
    }

    static final class VoucherProvider implements Charges {   // no refunds, nothing to fake
        public String charge(String cardToken, long amountCents) { return "v-" + cardToken; }
    }

    static final class RefundService {                       // sees only what it uses
        private final Refunds refunds;

        RefundService(Refunds refunds) { this.refunds = refunds; }

        void refundInFull(String chargeId, long amountCents) { refunds.refund(chargeId, amountCents); }
    }

    public static void main(String[] args) {
        Charges vouchers = new VoucherProvider();
        System.out.println(vouchers.charge("123", 500));
        new RefundService(new CardAcquirer()).refundInFull("ch-42", 1_500);

        List<String> calls = new ArrayList<>();              // a test double is one lambda
        new RefundService((id, amount) -> calls.add(id + ":" + amount)).refundInFull("ch-43", 700);
        System.out.println(calls);
    }
}
```

Output:

```text
v-123
acquirer refunds 1500 on ch-42
[ch-43:700]
```

One class can still implement several roles (`CardAcquirer` implements both). Martin accepts that some objects need non-cohesive interfaces, and asks only that clients see them through separate, cohesive interfaces.[^martin-isp] In Java a class lists all the interfaces it implements in its `implements` clause, so one class can still provide every role ([Interfaces and abstract classes](../interfaces-and-abstract-classes/)).[^jls-8-1-5] ISP also does not mean one method per interface: Martin's wording is "client specific".[^martin-ood]

**Smells in code review:** an implementation full of `throw new UnsupportedOperationException()` or empty bodies; a test fake that implements a dozen methods to exercise one; a parameter typed as a large interface when the method calls one of its methods.[^martin-isp]

### D: depend on abstractions, wire in main

Martin's full statement has two parts: "High level modules should not depend upon low level modules. Both should depend upon abstractions" and "Abstractions should not depend upon details. Details should depend upon abstractions."[^martin-dip] He calls it an inversion because traditional structured design produces the opposite structure, where high-level modules call and depend on the low-level ones.[^martin-dip] His argument: the high-level modules contain "the important policy decisions and business models of an application", so changes to low-level details should not force them to change, and they are the modules worth reusing.[^martin-dip] In his 2000 paper: "If the OCP states the goal of OO architecture, the DIP states the primary mechanism."[^martin-2000]

In a payment service, the transfer rules are the policy; the database, the message broker and the HTTP client are details. The diagram shows the structure. In the "before" design the policy creates and calls the detail; in the "after" design the policy calls an interface that it owns, the detail implements that interface, and `main` creates the detail and passes it in.[^martin-dip][^martin-di-inversion]

```mermaid
flowchart LR
  subgraph before["Before"]
    s1["TransferService"] -->|"creates and calls"| j1["JdbcLedger"]
  end
  subgraph after["After"]
    s2["TransferService"] -->|"calls"| l2["Ledger (interface)"]
    j2["JdbcLedger"] -->|"implements"| l2
    m2["main"] -->|"creates and passes in"| j2
  end
```

The "before" version has `new JdbcLedger(dataSource)` inside `TransferService`, so every run of the transfer rules, including a unit test, needs a database. The "after" version receives its dependencies in the constructor:

```java title="Transfers.java"
import java.util.ArrayList;
import java.util.List;

public class Transfers {
    // abstractions owned by the policy, named in its terms
    interface Ledger { void post(String account, long deltaCents); }
    interface Notifier { void send(String account, String text); }

    static final class TransferService {                       // high-level policy
        private final Ledger ledger;
        private final Notifier notifier;

        TransferService(Ledger ledger, Notifier notifier) {     // constructor injection
            this.ledger = ledger;
            this.notifier = notifier;
        }

        void transfer(String from, String to, long cents) {
            if (cents <= 0) throw new IllegalArgumentException("amount must be positive");
            ledger.post(from, -cents);
            ledger.post(to, cents);
            notifier.send(from, "sent " + cents);
        }
    }

    static final class InMemoryLedger implements Ledger {       // a detail: depends on Ledger
        final List<String> entries = new ArrayList<>();
        public void post(String account, long deltaCents) { entries.add(account + " " + deltaCents); }
    }

    public static void main(String[] args) {                   // the composition root
        InMemoryLedger ledger = new InMemoryLedger();
        TransferService service = new TransferService(ledger,
                (account, text) -> System.out.println("to " + account + ": " + text));
        service.transfer("A-1", "B-2", 2_500);
        System.out.println(ledger.entries);
    }
}
```

Output:

```text
to A-1: sent 2500
[A-1 -2500, B-2 2500]
```

Three details matter:

- **Someone still says `new`.** Martin's answer to "you've violated DIP by creating concrete instances" is: "you have to mention concrete instances somewhere. main seems like a perfectly good place for that."[^martin-di-inversion] Fowler describes the same role as "a separate object, an assembler", that gives the class an appropriate implementation.[^fowler-injection]
- **No framework is needed.** Passing dependencies through the constructor is what Fowler calls constructor injection, one of three styles of dependency injection he names (constructor, setter and interface injection).[^fowler-injection] He prefers to start with constructor injection because constructors with parameters give "a clear statement of what it means to create a valid object in an obvious place".[^fowler-injection]
- **The interface speaks the policy's language.** `Ledger.post(account, delta)` is what transfers need, not the shape of a JDBC API; the detail adapts to it. DIP's second part says exactly this: abstractions should not depend upon details.[^martin-dip] The interfaces lesson shows the same shape as ports and adapters ([Interfaces and abstract classes](../interfaces-and-abstract-classes/)).

**Smells in code review:** business logic that calls `new` on a database, HTTP or messaging class, or reaches for a static singleton; an interface in the domain package whose methods mirror one vendor's API; a unit test that needs a running database to test a business rule.[^martin-dip][^spring-di]

### A code review checklist

| Principle | What you see in the diff | Question to ask | Typical fix |
|-----------|--------------------------|-----------------|-------------|
| SRP | One class edited for unrelated features; SQL next to formatting next to business rules; a long constructor | Who asks for changes to this class? Is it one group?[^martin-srp-2014][^spring-di] | Split by the group that owns each part; keep a thin coordinator |
| OCP | A new case added to the same `switch` in several places | Which change is likely to come again?[^martin-ocp-1996] | An interface with one implementation per case, selected in one place; or a sealed type (Senior) |
| LSP | An override that throws `UnsupportedOperationException`, does nothing, or adds a check; `instanceof` before a call | Can every caller of the supertype use this subtype without knowing it?[^martin-lsp][^liskov-wing] | Change the hierarchy so the subtype does not claim the operation |
| ISP | Implementations with throwing or empty methods; fakes with many unused methods | Which methods does this client actually call?[^martin-isp] | Split the interface by client; one class may implement several |
| DIP | `new` of infrastructure inside business logic; domain interfaces shaped like a vendor API | Can this policy run with a fake in a unit test?[^martin-dip][^spring-di] | Constructor parameters typed as interfaces the policy owns; wire in `main` or a container |

## Senior: costs, sealed types and dependency injection

### When SOLID costs more than it saves

Every principle on this page adds types: an interface, a second class, a factory. Martin's own guidance limits this. Closure "must be strategic", aimed at the changes the designer judges most probable from experience, since a module cannot be closed against everything.[^martin-ocp-1996] He calls the principles heuristics that "have to be applied with judgement".[^martin-solid-start] Two other experts name the costs of applying them speculatively:

- **Yagni.** Fowler describes "You Aren't Gonna Need It" as a mantra from Extreme Programming, aimed at capabilities built for presumptive features, and lists their costs: the cost of building, the cost of delaying more valuable work, the cost of carrying the extra complexity, and the cost of repair when the guess was wrong.[^fowler-yagni] He also says Yagni "only applies to capabilities built into the software to support a presumptive feature", not to work that makes the code easier to modify, such as refactoring.[^fowler-yagni]
- **An interface for every class.** Fowler calls pairing every class with an interface (`Customer` and `CustomerImpl`) "extra effort to keep everything in sync" when there are no multiple implementations, and notes that it can hide the places where several implementations really exist.[^fowler-iip]

Both arguments point the same way: an abstraction is justified by a change that is expected (Martin's strategic closure), not by one that is merely possible (Fowler's presumptive feature).[^martin-ocp-1996][^fowler-yagni] Extracting an interface later, when the second implementation arrives, is a refactoring, and Fowler says Yagni does not apply to refactoring.[^fowler-yagni] Testability alone does not require an interface either: Mockito can "mock concrete classes, not just interfaces", and since Mockito 5 it can mock final classes by default.[^mockito-api] Fowler's objection is to interfaces without multiple implementations; a port with several adapters, as in [Interfaces and abstract classes](../interfaces-and-abstract-classes/), is the case where an interface has them.[^fowler-iip] For test doubles in practice, see [Test doubles with Mockito](../../05-tooling/mockito/).

Following Martin's strategic closure, an answer to "apply SOLID to this class" starts with the change that is likely to come, and only then names the abstraction that absorbs it.[^martin-ocp-1996]

### Sealed types and pattern matching: OCP on purpose turned around

Martin's OCP treats a `switch` over kinds as the problem, because a new kind forces edits all over the code.[^martin-ocp-1996] Sealed types (final since Java 17) and pattern matching for `switch` (final since Java 21) make a different choice possible.[^jep-409][^jep-441]

A sealed interface lists its permitted subtypes, and JEP 409 states the goal: let the author of a class or interface "control which code is responsible for implementing it", which also gives the compiler what it needs for exhaustive pattern analysis.[^jep-409] A `switch` that covers every permitted direct subtype of a sealed interface is exhaustive and needs no `default`.[^jls-14-11-1-1] On JDK 17 the pattern `switch` below is a preview feature (JEP 406), compiled with `javac --release 17 --enable-preview` and run with `java --enable-preview`; it is final since Java 21.[^jep-406][^jep-12][^jep-441]

```java title="SealedFees.java"
public class SealedFees {
    sealed interface Payment permits Card, BankTransfer { }
    record Card(long amountCents, boolean foreign) implements Payment { }
    record BankTransfer(long amountCents) implements Payment { }

    static long feeCents(Payment p) {                 // one operation, every variant in one place
        return switch (p) {
            case Card c -> c.amountCents() * (c.foreign() ? 300 : 150) / 10_000;
            case BankTransfer b -> 25;
        };
    }

    static String riskCheck(Payment p) {              // a new operation: no type was edited
        return switch (p) {
            case Card c -> c.foreign() ? "3-D Secure" : "none";
            case BankTransfer b -> b.amountCents() > 1_000_000 ? "manual review" : "none";
        };
    }

    public static void main(String[] args) {
        for (Payment p : new Payment[] { new Card(20_000, true), new BankTransfer(2_000_000) }) {
            System.out.println(feeCents(p) + " " + riskCheck(p));
        }
    }
}
```

Output (JDK 17, `--enable-preview`):

```text
600 3-D Secure
25 manual review
```

Now declare `record Wallet(long amountCents) implements Payment` and add `Wallet` to `permits`. javac 17 reports `the switch expression does not cover all possible input values` at both switches. Compare the two designs along the two kinds of change:

| Change | Interface with polymorphic methods (OCP style) | Sealed type with exhaustive switches |
|--------|-----------------------------------------------|--------------------------------------|
| New operation (`riskCheck`) | Add an abstract method to the interface and implement it in every class (or give it a default body) | Add one new method with a `switch`; no type changes |
| New variant (`Wallet`) | Add one class and register it where instances are chosen; no other code changes | Edit every exhaustive `switch` over the type; the compiler lists each one |
| Unknown implementations (plugins, other teams) | Possible: any class that can access a non-sealed interface can implement it | Not possible, except below a permitted subtype declared `non-sealed` |

The rows follow from the language rules: a class that is not `abstract` must implement every abstract method of its superinterfaces, while a sealed hierarchy fixes the subtypes and the exhaustiveness check flags each incomplete switch.[^jls-8-1-5][^jep-409][^jls-14-11-1-1] Brian Goetz describes the gain: without a `default`, "the compiler will remind us which switches need to be extended".[^goetz-dop] That removes the worst part of Martin's complaint, the hunt for every switch, but not the edits. JEP 441 explains why a `default` branch defeats the point: with a match-all clause "we will only discover the new constant value if it shows up at run time".[^jep-441]

So a sealed hierarchy is a deliberate choice of which axis stays open: new operations are cheap, new variants are checked by the compiler, and outsiders cannot add variants unless a permitted subtype is declared `non-sealed`, which reopens its part of the hierarchy.[^jep-409][^goetz-dop] The choice therefore depends on which change you expect. If the kinds belong to your own domain and rarely change (payment outcomes, ledger entry types) while operations on them keep being added, the sealed design makes the frequent change cheap. If new kinds come from other teams or plugins (a provider adapter per acquirer), only an open interface allows them. For a sealed type that is part of a published API, adding a permitted subtype affects every consumer that switches over it, which [Records, enums and sealed types](../records-enums-sealed/) covers in detail.

### LSP and ISP inside the JDK collections

The JDK's own collection interfaces chose a weaker contract over more interfaces, and callers pay for that choice at run time.

`Collection` marks its mutators (`add`, `remove`, `clear`, …) as *optional operations*: an implementation that does not support one "should define the corresponding method to throw `UnsupportedOperationException`".[^api-collection] An *unmodifiable collection* is one whose mutator methods are all specified to throw `UnsupportedOperationException`.[^api-collection] `List.of` and `List.copyOf` create such lists: "Calling any mutator method on the List will always cause `UnsupportedOperationException` to be thrown."[^api-list] So `List.of(1, 2)` is a correct `List` by the letter of the contract, because the contract of `List.add` itself says "(optional operation)".[^api-list]

The Collections API Design FAQ explains why: separate interfaces for modifiable, fixed-size, append-only and immutable collections would have meant "twenty or so interfaces and five iterators" and still would not remove runtime exceptions, so the designers chose "a very small set of core interfaces that can throw a runtime exception".[^collections-faq] Separate interfaces per capability is what ISP would ask for; the designers rejected it because of the number of interfaces it needed, and kept substitution valid by making the operations optional in the supertype's contract.[^collections-faq][^api-collection] The cost moves to the caller: code that receives a `List` cannot assume that `add` works.[^api-list]

```java title="FeeLines.java"
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Stream;

public class FeeLines {
    static void appendFee(List<Long> lines, long feeCents) {   // mutates the List it is given
        lines.add(-feeCents);
    }

    public static void main(String[] args) {
        List<Long> a = new ArrayList<>(List.of(1_000L, 2_000L));
        appendFee(a, 30);
        System.out.println(a);

        List<Long> b = Stream.of(1_000L, 2_000L).toList();       // Java 16+: unmodifiable
        try {
            appendFee(b, 30);
        } catch (UnsupportedOperationException e) {
            System.out.println("appendFee failed: " + e.getClass().getName());
        }
    }
}
```

Output:

```text
[1000, 2000, -30]
appendFee failed: java.lang.UnsupportedOperationException
```

The production version of this bug is a refactoring. `Collectors.toList()` gives "no guarantees on the type, mutability, serializability, or thread-safety" of its list,[^api-collectors] while `Stream.toList()` (since Java 16) returns a list that is specified as unmodifiable.[^api-stream] A clean-up that replaces `.collect(Collectors.toList())` with `.toList()` compiles everywhere; code further down that called `add` on the result relied on behaviour the old API never promised, and now throws `UnsupportedOperationException` at run time. The API documentation of both methods points to `Collectors.toCollection(Supplier)` when the caller needs control over the returned list, for example `toCollection(ArrayList::new)`.[^api-stream][^api-collectors] A method that must change a list it was given can also copy it first (`new ArrayList<>(input)`), as `FeeLines` does for `a`. Unmodifiable views and defensive copies are the topic of [Immutable objects](../immutability/).

### DIP, dependency injection and IoC containers

The three terms are related but name different things:

| Term | What it is | Source |
|------|-----------|--------|
| Dependency inversion (DIP) | A design principle: high-level policy and low-level details both depend on abstractions, and abstractions do not depend on details | Martin[^martin-dip] |
| Dependency injection (DI) | A technique: an object receives its dependencies (constructor, setter or interface injection) instead of creating or looking them up | Fowler[^fowler-injection] |
| Inversion of control (IoC) | The general phenomenon of a framework calling your code ("Don't call us, we'll call you"); a key part of what makes a framework different from a library | Fowler[^fowler-ioc] |
| IoC container | A framework that creates objects and injects their dependencies; in Spring, objects define their dependencies through constructor arguments, factory method arguments or properties, and "the container then injects those dependencies" | Spring reference[^spring-di] |

Fowler chose the name "dependency injection" because "Inversion of Control is too generic a term, and thus people find it confusing".[^fowler-injection] The terms come apart in practice:

- **DI without DIP:** injecting a concrete `JdbcLedger` through a constructor is injection, but the policy still depends on a detail.
- **DIP without a container:** `Transfers.java` above inverts the dependency and wires everything in `main`. Martin argues for keeping frameworks "at arms-length" from the main body of the code, and against `@Inject` annotations and container lookups spread through it.[^martin-di-inversion]
- **A container is a convenience:** Spring advocates constructor injection because it "lets you implement application components as immutable objects and ensures that required dependencies are not `null`".[^spring-di] How Spring finds and creates beans is the topic of [Spring core: IoC and dependency injection](../../07-spring/spring-core/).

**Testability** is a common reason given for dependency injection.[^fowler-injection] The Spring reference says classes "become easier to test, particularly when the dependencies are on interfaces or abstract base classes, which allow for stub or mock implementations to be used in unit tests".[^spring-di] Fowler notes the same motivation, and points out that a service locator gives the same benefit for testing; what matters more is "the principle of separating configuration from use".[^fowler-injection] In `Providers.java` the test double for `Refunds` is a single lambda, because `Refunds` is a functional interface.[^jls-9-8] For writing such tests, see [Unit testing with JUnit 5](../../05-tooling/junit/) and [Test doubles with Mockito](../../05-tooling/mockito/).

### Critiquing a design in an interview

When you are asked to critique a design, one way to structure the answer is to walk through the smells above:

1. **Name the reasons to change** and who owns each (SRP), before proposing any split.[^martin-srp-2014]
2. **Name the change that is likely to come again** (a new provider, a new fee rule) and show the one place that would absorb it (OCP); say which changes you would not prepare for, and why (Yagni).[^martin-ocp-1996][^fowler-yagni]
3. **Check every override against its supertype's contract**: preconditions, postconditions, exceptions (LSP).[^liskov-wing]
4. **Look at each client's view** of the dependencies it receives (ISP), and at **who creates them** (DIP).[^martin-isp][^martin-dip]
5. **State the cost** of each change you propose: more types, indirection, and for sealed types a compile-time check that you trade against openness.[^fowler-iip][^jep-441]

Questions of this kind are in the question bank; [Code review](../../14-senior/code-review/) covers the review process itself, and [Domain-driven design](../../13-design/domain-driven-design/) covers how to draw the boundaries that DIP protects.

## Common mistakes and misconceptions

- **"SOLID are rules every class must follow."** Martin calls them heuristics with "no proof that they always work", to be applied with judgement.[^martin-solid-start]
- **"SRP means a class does one thing, or has one method."** Martin defines a responsibility as a reason to change, and ties reasons to the people who request changes; his `Modem` example has four methods and two responsibilities.[^martin-srp-ppp][^martin-srp-2014]
- **"OCP means you never edit existing code."** Martin writes that no significant program can be 100% closed, that closure must be strategic, and that the principle does not mean never changing source code.[^martin-ocp-1996][^martin-ocp-2013]
- **"If the subclass compiles and overrides with the same signature, LSP holds."** Liskov and Wing's point is that type checking captures only a small part of correctness; the subtype must keep the supertype's behaviour.[^liskov-wing]
- **"A subtype that throws `UnsupportedOperationException` always violates LSP."** It depends on the supertype's contract. `List.add` is documented as an optional operation, so `List.of` lists are legal `List`s; the price is that callers cannot rely on `add`.[^api-list][^api-collection] For a supertype that promises the operation, such as `Account.withdraw` above, it is a violation.[^liskov-wing]
- **"ISP means one method per interface."** Martin's wording is client-specific interfaces, and his complaint is about methods that serve different sets of clients, not about the number of methods; one class may implement several such interfaces.[^martin-ood][^martin-isp]
- **"DIP, dependency injection and Spring are the same thing."** DIP is a principle about dependency direction, DI is a technique, and Spring is a container that performs DI.[^martin-dip][^fowler-injection][^spring-di]
- **"Every class needs an interface so it can be mocked."** Mockito mocks concrete classes, and Fowler calls interface-per-class pairs extra effort when there is one implementation.[^mockito-api][^fowler-iip]
- **"A `default` branch makes a switch over a sealed type safer."** It turns the compile error for a new subtype into a surprise at run time.[^jep-441]

## In interviews

### Junior

- What does each letter of SOLID stand for?
- Are the SOLID principles enforced by the compiler? Are they rules?
- Give an example of depending on an interface instead of a concrete class.

### Middle

- What is a "reason to change" in the Single Responsibility Principle? How do you find the reasons in an existing class?
- A `switch` on the payment method appears in five places. Which principle does that touch, and how would you refactor it?
- Explain the Liskov substitution principle with preconditions and postconditions. Why is `Square extends Rectangle` the classic counterexample?
- What is a fat interface, and what does it cost the implementers and the clients?
- State the dependency inversion principle. Where do the concrete classes get created?
- What would you comment on in a pull request where a domain service creates `new RestTemplate()` and `new JdbcTemplate(...)` inside a method?

### Senior

- Here is a 600-line `PaymentProcessor` with fourteen constructor parameters. Walk me through your review: what do you split, what do you leave, and why?
- When would you choose a sealed interface with pattern matching over an interface with polymorphic methods? What do you give up?
- `List.of(...)` throws on `add`. Is that an LSP violation? Why did the JDK designers accept it?
- After a refactoring from `collect(Collectors.toList())` to `toList()`, a batch job fails with `UnsupportedOperationException`. What happened, and how do you prevent it?
- What is the difference between dependency inversion, dependency injection and an IoC container? Can you have one without the others?
- A team creates an interface for every service class "for testability". What do you think?

## Check yourself

### Junior

- [ ] I can name the five SOLID principles and say in one sentence what each one asks
- [ ] I can explain why the principles are heuristics and not compiler rules
- [ ] I can point at the abstraction and the implementations in a small example like `FeeDemo`

### Middle

- [ ] I can split a class by its reasons to change and explain who owns each part
- [ ] I can replace a repeated `switch` on a type code with implementations of an interface, and say where the selection still lives
- [ ] I can check an override against its supertype's preconditions, postconditions and exceptions
- [ ] I can split a fat interface by client and give the dependent class constructor parameters typed as interfaces it owns
- [ ] I can list the review smells for each principle and the question to ask for each

### Senior

- [ ] I can argue when an abstraction is speculative, and when it pays for itself
- [ ] I can choose between a sealed hierarchy with exhaustive switches and an open interface, and state what each makes cheap and expensive
- [ ] I can explain optional operations in `Collection` as an LSP/ISP trade-off and defend code against unmodifiable lists
- [ ] I can tell DIP, DI and IoC containers apart and design a class that is testable without a framework

## Further reading

- [Robert C. Martin, The Principles of OOD](https://web.archive.org/web/20151122035331/http://butunclebob.com/ArticleS.UncleBob.PrinciplesOfOod): the index of his original articles, with the one-line statements.
- Martin's C++ Report columns, archived Object Mentor PDFs: [OCP](https://web.archive.org/web/20101223150909/http://www.objectmentor.com/resources/articles/ocp.pdf), [LSP](https://web.archive.org/web/20151122035331/http://www.objectmentor.com/resources/articles/lsp.pdf), [ISP](https://web.archive.org/web/20151122035331/http://www.objectmentor.com/resources/articles/isp.pdf) and [DIP](https://web.archive.org/web/2015/http://www.objectmentor.com/resources/articles/dip.pdf): the original arguments; the examples are in C++.
- [Liskov and Wing, A Behavioral Notion of Subtyping](https://www.cs.cmu.edu/~wing/publications/LiskovWing94.pdf): the precise definition behind LSP.
- [Martin Fowler, Inversion of Control Containers and the Dependency Injection pattern](https://martinfowler.com/articles/injection.html): where the name "dependency injection" comes from, and its styles.
- [Java Collections API Design FAQ](https://docs.oracle.com/javase/8/docs/technotes/guides/collections/designfaq.html): why the JDK uses optional operations.
- [JEP 441: Pattern Matching for switch](https://openjdk.org/jeps/441): exhaustiveness and why a match-all clause can hurt.

[^martin-ood]: [Robert C. Martin, The Principles of OOD (archived 2015): the five principles of class design](https://web.archive.org/web/20151122035331/http://butunclebob.com/ArticleS.UncleBob.PrinciplesOfOod)
[^martin-solid-start]: [Robert C. Martin, Getting a SOLID start (2009, archived): "What do I mean by 'Principle'"](https://web.archive.org/web/20260921230109/https://sites.google.com/site/unclebobconsultingllc/getting-a-solid-start)
[^martin-2000]: [Robert C. Martin, Design Principles and Design Patterns (2000), section "The Dependency Inversion Principle (DIP)"](https://web.archive.org/web/20110104023122/http://www.objectmentor.com/resources/articles/Principles_and_Patterns.pdf)
[^martin-srp-ppp]: [Robert C. Martin, SRP: The Single Responsibility Principle (chapter 9 of Agile Software Development: Principles, Patterns, and Practices), sections "SRP" and "What is a Responsibility?"](https://web.archive.org/web/20151122035331/http://www.objectmentor.com/resources/articles/srp.pdf)
[^martin-srp-2014]: [Robert C. Martin, The Single Responsibility Principle (Clean Coder Blog, 8 May 2014)](https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html)
[^martin-ocp-1996]: [Robert C. Martin, The Open-Closed Principle, sections "Description", "The Shape Abstraction" and "Strategic Closure"](https://web.archive.org/web/20101223150909/http://www.objectmentor.com/resources/articles/ocp.pdf)
[^martin-ocp-2013]: [Robert C. Martin, An Open and Closed Case (Clean Coder Blog, 8 March 2013)](https://blog.cleancoder.com/uncle-bob/2013/03/08/AnOpenAndClosedCase.html)
[^martin-ocp-2014]: [Robert C. Martin, The Open Closed Principle (Clean Coder Blog, 12 May 2014)](https://blog.cleancoder.com/uncle-bob/2014/05/12/TheOpenClosedPrinciple.html)
[^martin-lsp]: [Robert C. Martin, The Liskov Substitution Principle, sections "The Liskov Substitution Principle", "Square and Rectangle, a More Subtle Violation", "Validity is not Intrinsic" and "Design by Contract"](https://web.archive.org/web/20151122035331/http://www.objectmentor.com/resources/articles/lsp.pdf)
[^liskov-wing]: [Barbara Liskov and Jeannette Wing, A Behavioral Notion of Subtyping, ACM TOPLAS 16(6), 1994: §1 Introduction, §5.2 and Fig. 4 (definition of the subtype relation)](https://www.cs.cmu.edu/~wing/publications/LiskovWing94.pdf)
[^martin-isp]: [Robert C. Martin, The Interface Segregation Principle (1996), sections "Interface Pollution", "The Interface Segregation Principle (ISP)" and "Conclusion"](https://web.archive.org/web/20151122035331/http://www.objectmentor.com/resources/articles/isp.pdf)
[^martin-dip]: [Robert C. Martin, The Dependency Inversion Principle, sections "Dependency Inversion", "The Dependency Inversion Principle" and "Layering"](https://web.archive.org/web/2015/http://www.objectmentor.com/resources/articles/dip.pdf)
[^martin-relevance]: [Robert C. Martin, Solid Relevance (Clean Coder Blog, 18 October 2020)](https://blog.cleancoder.com/uncle-bob/2020/10/18/Solid-Relevance.html)
[^martin-di-inversion]: [Robert C. Martin, Dependency Injection Inversion (17 January 2010, archived)](https://web.archive.org/web/20261014122905/https://sites.google.com/site/unclebobconsultingllc/blogs-by-robert-martin/dependency-injection-inversion)
[^fowler-injection]: [Martin Fowler, Inversion of Control Containers and the Dependency Injection pattern (2004): "Forms of Dependency Injection", "Constructor versus Setter Injection", "Service Locator vs Dependency Injection"](https://martinfowler.com/articles/injection.html)
[^fowler-ioc]: [Martin Fowler, InversionOfControl (bliki, 2005)](https://martinfowler.com/bliki/InversionOfControl.html)
[^fowler-yagni]: [Martin Fowler, Yagni (bliki, 2015)](https://martinfowler.com/bliki/Yagni.html)
[^fowler-iip]: [Martin Fowler, InterfaceImplementationPair (bliki, 2005)](https://martinfowler.com/bliki/InterfaceImplementationPair.html)
[^fowler-rcwp]: [Martin Fowler, Refactoring catalog: Replace Conditional with Polymorphism](https://refactoring.com/catalog/replaceConditionalWithPolymorphism.html)
[^fowler-rtcws]: [Martin Fowler, Refactoring catalog: Replace Type Code with Subclasses (aliases: Replace Type Code with State/Strategy, Extract Subclass)](https://refactoring.com/catalog/replaceTypeCodeWithSubclasses.html)
[^goetz-dop]: [Brian Goetz, Data Oriented Programming in Java (InfoQ, 20 June 2022)](https://www.infoq.com/articles/data-oriented-programming-java/)
[^spring-di]: [Spring Framework Reference: Dependency Injection, including "Constructor-based or setter-based DI?"](https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html)
[^mockito-api]: [Mockito 5 API, class Mockito: §2 "How about some stubbing?", §0.2 and §39 (mocking final types)](https://javadoc.io/static/org.mockito/mockito-core/5.24.0/org.mockito/org/mockito/Mockito.html)
[^api-collection]: [Collection (Java SE 21 API): class description, "Unmodifiable Collections"](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html)
[^api-list]: [List (Java SE 21 API): "Unmodifiable Lists" and add(E)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html)
[^api-stream]: [Stream.toList() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#toList())
[^api-collectors]: [Collectors.toList() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#toList())
[^collections-faq]: [Java Collections API Design FAQ (JDK 8 documentation), "Core Interfaces - General Questions", question 1](https://docs.oracle.com/javase/8/docs/technotes/guides/collections/designfaq.html)
[^jls-9-8]: [Java Language Specification, Java SE 21, §9.8 Functional Interfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.8)
[^jls-8-1-5]: [Java Language Specification, Java SE 21, §8.1.5 Superinterfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.5)
[^jls-8-4-8-3]: [Java Language Specification, Java SE 21, §8.4.8.3 Requirements in Overriding and Hiding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.3)
[^jls-11-1-1]: [Java Language Specification, Java SE 21, §11.1.1 The Kinds of Exceptions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.1.1)
[^api-uoe]: [UnsupportedOperationException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/UnsupportedOperationException.html)
[^jls-14-11-1-1]: [Java Language Specification, Java SE 21, §14.11.1.1 Exhaustive Switch Blocks](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.11.1.1)
[^jep-409]: [JEP 409: Sealed Classes (JDK 17), Summary, Goals and Motivation](https://openjdk.org/jeps/409)
[^jep-406]: [JEP 406: Pattern Matching for switch (Preview), JDK 17](https://openjdk.org/jeps/406)
[^jep-441]: [JEP 441: Pattern Matching for switch (JDK 21): "Exhaustiveness of switch expressions and statements"](https://openjdk.org/jeps/441)
[^jep-12]: [JEP 12: Preview Features](https://openjdk.org/jeps/12)
