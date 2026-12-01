---
topic: java.oop.interfaces-and-abstract-classes
lang: en
schema: 1
verification:
  status: verified
  checked_at: 2026-10-28
  checked_by: [verify-content]
---

# Questions: Interfaces and abstract classes

> Answer each question before you open **Answer**. The questions go from junior to senior level, like the lesson.

## `implicit-modifiers` What the compiler adds

An interface is declared like this:

<!-- snippet -->
```java
interface FeeSchedule {
    long MIN_FEE_CENTS = 25;
    long feeCents(long amountCents);
}
```

Which modifiers do `MIN_FEE_CENTS` and `feeCents` have?

- (a) `MIN_FEE_CENTS` is `public static final`; `feeCents` is `public abstract`.
- (b) Both have package access, like members of a class declared without a modifier.
- (c) `MIN_FEE_CENTS` is an instance field of every implementing object; `feeCents` is `public abstract`.
- (d) `MIN_FEE_CENTS` is `public static final`; `feeCents` is `public` and has an empty default body.

<details>
<summary>Answer</summary>

- (a) ✅ Every field declared in an interface is implicitly `public`, `static` and `final`,[^jls-9-3] and a method without `private`, `default` or `static` is implicitly `public` and `abstract`.[^jls-9-4] `javap -p` on such an interface prints exactly these modifiers.
- (b) ❌ The class rule does not apply: interface members without an access modifier are implicitly `public`.[^jls-9-3][^jls-9-4]
- (c) ❌ Interfaces have no instance variables; the field is a `static` constant of the interface.[^jls-9][^jls-9-3]
- (d) ❌ A method without `default`, `static` or `private` is abstract and has no body; only `default`, `static` and `private` methods have one.[^jls-9-4][^jls-9-4-3]

```yaml
type: single
answer: a
points: 1
level: junior
bloom: remember
difficulty: 1
themes: [interfaces]
```

</details>

## `missing-public` An implementation without public

<!-- snippet -->
```java
interface PaymentMethod {
    long feeCents(long amountCents);
}

class Card implements PaymentMethod {
    long feeCents(long amountCents) {
        return amountCents * 15 / 1000;
    }
}
```

What happens when this is compiled?

- (a) It compiles; `Card.feeCents` has package access and implements the interface method for callers in the same package.
- (b) It does not compile: the interface method is implicitly `public`, and an implementing method must not have weaker access.
- (c) It compiles, but calling `feeCents` through a `PaymentMethod` variable throws `IllegalAccessError` at run time.
- (d) It does not compile, because `Card` must be declared `abstract` when it implements an interface.

<details>
<summary>Answer</summary>

- (a) ❌ An overriding method must provide at least as much access as the overridden one, and the interface method is `public`.[^jls-9-4][^jls-8-4-8-3]
- (b) ✅ javac 17 reports `feeCents(long) in Card cannot implement feeCents(long) in PaymentMethod` with `attempting to assign weaker access privileges; was public`. The fix is to declare the method `public`.[^jls-8-4-8-3]
- (c) ❌ The error is found at compile time. An `IllegalAccessError` like this can only happen with classes compiled against different versions of the interface.[^jvms-invokeinterface]
- (d) ❌ A class implementing an interface needs to be `abstract` only if it leaves some abstract method unimplemented.[^jls-8-1-1-1]

```yaml
type: single
answer: b
points: 1
level: junior
bloom: apply
difficulty: 2
themes: [interfaces, access-modifiers]
```

</details>

## `what-compiles` Creating objects of abstract types

`Statement` is an interface with the single abstract method `String line()`. `Account` is an abstract class that implements `Statement` and declares the abstract method `long monthlyFeeCents()`. `Checking` is a non-abstract subclass of `Account` with a constructor `Checking(String id)`. Which lines compile? Select all that apply.

- (a) `Statement s = new Statement();`
- (b) `Account a = new Account();`
- (c) `Statement s = new Checking("CHK-1");`
- (d) `Statement s = new Statement() { public String line() { return "closed"; } };`

<details>
<summary>Answer</summary>

- (a) ❌ An interface may not be directly instantiated; javac 17 reports `Statement is abstract; cannot be instantiated`.[^jls-9]
- (b) ❌ Creating an instance of an abstract class with a class instance creation expression is a compile-time error.[^jls-8-1-1-1]
- (c) ✅ `Checking` is a concrete class; its object can be assigned to a variable of any of its supertypes, including the interface its superclass implements.[^jls-9][^jls-8-1-1-1]
- (d) ✅ This declares an anonymous class that implements `Statement` and instantiates that class, not the interface.[^jls-15-9-1]

```yaml
type: multi
answer: [c, d]
scoring: partial
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [interfaces, abstract-classes]
```

</details>

## `fee-rules-output` Two rules, one constant

What does this program print?

```java
public class Main {
    interface Fee {
        int BASE = 10;
        int fee(int amount);
    }

    static abstract class Rule implements Fee {
        Rule() { System.out.println("rule " + getClass().getSimpleName()); }
    }

    static class Flat extends Rule {
        public int fee(int amount) { return BASE; }
    }

    static class Percent extends Rule {
        public int fee(int amount) { return BASE + amount / 100; }
    }

    public static void main(String[] args) {
        Fee[] fees = { new Flat(), new Percent() };
        int total = 0;
        for (Fee f : fees) total += f.fee(1_000);
        System.out.println(total);
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
rule Flat
rule Percent
30
```

Creating a `Flat` or a `Percent` runs the constructor of the abstract class `Rule`,[^jls-8-1-1-1] and `getClass()` returns the run-time class of the object, so it prints the subclass names.[^object-getclass] In the loop, `f.fee(1_000)` runs the method of each object's class: `10` for `Flat` and `10 + 10` for `Percent`.[^jls-15-12-4-4] `BASE` is a `static` constant of the interface,[^jls-9-3] and a class inherits the fields of its direct superinterfaces, so the subclasses can use the simple name.[^jls-8-3]

```yaml
type: output
answer: |
  rule Flat
  rule Percent
  30
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [abstract-classes, dynamic-dispatch]
```

</details>

## `extends-implements` One superclass, several interfaces

`Account` is a class; `Comparable<SavingsAccount>` and `Serializable` are interfaces. Which declaration compiles?

- (a) `class SavingsAccount extends Account, Comparable<SavingsAccount>, Serializable { }`
- (b) `class SavingsAccount implements Comparable<SavingsAccount>, Serializable extends Account { }`
- (c) `class SavingsAccount extends Account implements Comparable<SavingsAccount>, Serializable { ... }` (with `compareTo` implemented)
- (d) `class SavingsAccount implements Account, Comparable<SavingsAccount>, Serializable { ... }`

<details>
<summary>Answer</summary>

- (a) ❌ A class can extend only one class; interfaces go in the `implements` clause.[^tut-abstract][^jls-8-1-5]
- (b) ❌ The `implements` clause follows the `extends` clause.[^tut-usinginterface]
- (c) ✅ A class can extend one class and implement any number of interfaces, listed after `implements` and separated by commas.[^tut-abstract][^tut-usinginterface]
- (d) ❌ Every type in the `implements` clause must name an interface, and `Account` is a class.[^jls-8-1-5]

```yaml
type: single
answer: c
points: 1
level: junior
bloom: remember
difficulty: 1
themes: [interfaces, inheritance]
```

</details>

## `why-list-type` List or ArrayList?

An interviewer asks: "In a service method you wrote `List<Payment> batch = new ArrayList<>();` and `void settle(List<Payment> batch)`. Why `List` and not `ArrayList`?" Which answer is the best?

- (a) Calls through an interface type are faster in the JVM than calls through a class type.
- (b) The code then depends only on what `List` promises: the implementation can change by changing the constructor call, and callers can pass any list, such as a `LinkedList` or the result of `List.of`.
- (c) `ArrayList` cannot be used as a parameter type, only interfaces can.
- (d) Through a `List` variable, the methods that only `ArrayList` has, such as `ensureCapacity`, are called automatically when needed.

<details>
<summary>Answer</summary>

- (a) ❌ HotSpot optimizes monomorphic interface calls like virtual ones, and an interface call that sees many classes needs more work than a virtual one, not less.[^hotspot-icalls]
- (b) ✅ The Java Tutorials call referring to a collection by its interface type a strongly recommended practice: it lets you change the implementation by changing only the constructor, and keeps the code from depending on methods of one implementation.[^tut-set]
- (c) ❌ An implementation type can be a parameter type; the Java Tutorials discuss exactly that case and why it makes changing the implementation harder.[^tut-set]
- (d) ❌ Through a `List` variable only the members of `List` can be used; `batch.ensureCapacity(10_000)` fails to compile with `cannot find symbol`.[^jls-15-12-1]

```yaml
type: single
answer: b
points: 1
level: junior
bloom: understand
difficulty: 1
pool: interview
themes: [interfaces, api-design]
```

</details>

## `default-resolution-output` Which tag wins?

What does this program print?

```java
public class Main {
    static class Account { public String tag() { return "account"; } }
    interface Audited { default String tag() { return "audited"; } }
    interface Fx extends Audited { default String tag() { return "fx"; } }
    interface Card extends Audited { }

    static class FxCard implements Fx, Card { }
    static class Business extends Account implements Fx { }
    static class Joint implements Fx, Card {
        public String tag() { return "joint/" + Fx.super.tag(); }
    }

    public static void main(String[] args) {
        System.out.println(new FxCard().tag());
        System.out.println(new Business().tag());
        System.out.println(new Joint().tag());
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
fx
account
joint/fx
```

- `FxCard` gets `tag()` from `Fx` and from `Audited` (through `Card`). `Fx.tag()` overrides `Audited.tag()`, so the overridden one is ignored and the more specific interface wins; the order in the `implements` list plays no role.[^jls-8-4-8][^tut-override]
- `Business` inherits the concrete `tag()` of its superclass `Account`, and then does not inherit the default from `Fx`: the class hierarchy wins.[^jls-8-4-8][^tut-override]
- `Joint` declares its own `tag()`, which calls the default of its direct superinterface `Fx` with `Fx.super.tag()`.[^jls-15-12-1]

```yaml
type: output
answer: |
  fx
  account
  joint/fx
points: 2
level: middle
bloom: apply
difficulty: 3
themes: [default-methods, interfaces]
```

</details>

## `unrelated-defaults` Two interfaces, one method name

<!-- snippet -->
```java
interface CardPayment { default String label() { return "card"; } }
interface Recurring { default String label() { return "recurring"; } }

class Subscription implements CardPayment, Recurring { }
```

What happens, and how do you make `Subscription` use the card label?

- (a) It compiles, and `label()` returns `"card"` because `CardPayment` comes first in the `implements` list; nothing needs to change.
- (b) It compiles, but calling `label()` throws `IncompatibleClassChangeError`; catch the error and call `CardPayment.label()` instead.
- (c) It does not compile; declare `public String label() { return CardPayment.super.label(); }` in `Subscription`.
- (d) It does not compile; declare `public String label() { return super.label(); }`, which calls the first interface's default.

<details>
<summary>Answer</summary>

- (a) ❌ The order of the `implements` list plays no role. Neither default overrides the other, so the class inherits both, which is a compile-time error.[^jls-8-4-8-4]
- (b) ❌ The conflict is detected at compile time (javac 17: `class Subscription inherits unrelated defaults for label() from types CardPayment and Recurring`). `IncompatibleClassChangeError` at the call happens only with binaries compiled before one of the defaults existed.[^jls-8-4-8-4][^jls-13-5-7]
- (c) ✅ A class can resolve the conflict by declaring its own method, and `InterfaceName.super.label()` invokes the default of that direct superinterface.[^jls-8-4-8-4][^jls-15-12-1][^tut-override]
- (d) ❌ Plain `super.label()` searches the superclass, here `Object`, which has no `label()`; a default of a superinterface is reached only with `InterfaceName.super`.[^jls-15-12-1]

```yaml
type: single
answer: c
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [default-methods]
```

</details>

## `static-interface-calls` Calling a static interface method

<!-- snippet -->
```java
interface FeePolicy {
    long feeCents(long amountCents);
    static FeePolicy flat(long cents) { return amount -> cents; }
}

class Card implements FeePolicy {
    public long feeCents(long amountCents) { return 30; }
}
```

In a method of another class, `FeePolicy p = new Card();` has been declared. Which of these calls compile? Select all that apply.

- (a) `FeePolicy.flat(25)`
- (b) `p.flat(25)`
- (c) `Card.flat(25)`
- (d) `p.feeCents(1_000)`

<details>
<summary>Answer</summary>

- (a) ✅ A static interface method is invoked with the interface name.[^jls-9-4][^jls-15-12-3]
- (b) ❌ A call through an expression must not refer to a static method declared in an interface; javac 17 reports `illegal static interface method call`.[^jls-15-12-3]
- (c) ❌ A class does not inherit static methods from its superinterfaces, so `Card` has no member `flat` (`cannot find symbol`).[^jls-8-4-8]
- (d) ✅ `feeCents` is an abstract instance method of `FeePolicy`, called through a variable of that type; `Card`'s implementation runs.[^jls-15-12-4-4]

```yaml
type: multi
answer: [a, d]
scoring: partial
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [default-methods, static-methods]
```

</details>

## `choose-abstract-class` A settlement framework

You are designing settlement jobs for SEPA, card and wire payouts. Every job must validate the amount, compute a fee, transfer the net amount and append to a per-job log, always in that order; only the fee and the transfer differ between jobs, and they must not be part of the jobs' public API: callers should see only `run`. New payout types must be addable without editing the existing classes. Which design fits best?

- (a) An interface `SettlementJob` with a default method `run` that calls abstract methods `feeCents` and `transfer`.
- (b) An abstract class `SettlementJob` with a `final` method `run`, `protected abstract` methods `feeCents` and `transfer`, and a private log field.
- (c) An interface `SettlementJob` with a `static` method `run` and a `static` log field.
- (d) A concrete class `SettlementJob` whose `run` uses `instanceof` to pick the fee and transfer logic for each payment type.

<details>
<summary>Answer</summary>

- (a) ❌ An interface method cannot be `final`, so implementations can override `run` and skip validation; abstract interface methods are always `public`, so the steps would be part of the public API; and an interface has no instance variables for a per-job log.[^jls-9-4][^jls-9]
- (b) ✅ A `final` method cannot be overridden, so the order is fixed;[^jls-8-4-3-3] an abstract class can have `protected` methods, which are not part of its public API, and instance fields;[^tut-abstract] and each subclass must implement the abstract steps.[^jls-8-4-3-1] This is the shape Fowler's *Form Template Method* refactoring produces.[^fowler-tm]
- (c) ❌ A `static` interface method is not inherited and cannot be overridden, so it cannot vary per job, and an interface field is a single `public static final` constant, not a log per job.[^jls-8-4-8][^jls-9-3]
- (d) ❌ Every new payout type would mean editing `run` in the existing class, which the requirements rule out; with an abstract class, a new type is a new subclass that implements the abstract steps.[^jls-8-4-3-1]

```yaml
type: single
answer: b
points: 2
level: middle
bloom: evaluate
difficulty: 2
themes: [abstract-classes, api-design]
```

</details>

## `which-functional` Which interfaces accept a lambda?

Which of these interfaces are functional interfaces, so that `x -> 1` (or `() -> {}`) can be assigned to a variable of that type? Select all that apply.

<!-- snippet -->
```java
interface A { long fee(long amount); default A doubled() { return x -> 2 * fee(x); } }
interface B { long fee(long amount); boolean equals(Object o); }
interface C { long fee(long amount); String currency(); }
interface D { }
```

- (a) `A`
- (b) `B`
- (c) `C`
- (d) `D`

<details>
<summary>Answer</summary>

- (a) ✅ `A` has exactly one abstract method; a default method has an implementation and does not count.[^jls-9-8][^functionalinterface-api]
- (b) ✅ `equals(Object)` has the signature of a public method of `Object`, so it does not count; `fee` is the only abstract method, as with `Comparator` and its `compare` and `equals`.[^jls-9-8][^functionalinterface-api]
- (c) ❌ Two abstract methods: javac 17 reports `C is not a functional interface` with `multiple non-overriding abstract methods found in interface C`.[^jls-9-8][^jls-15-27-3]
- (d) ❌ An interface without abstract methods (a marker interface) is not functional either: `no abstract method found in interface D`.[^jls-9-8]

None of them needs `@FunctionalInterface`: the compiler treats any interface that meets the definition as functional; the annotation only makes it check that.[^jls-9-6-4-9][^functionalinterface-api]

```yaml
type: multi
answer: [a, b]
scoring: partial
points: 2
level: middle
bloom: analyze
difficulty: 3
themes: [functional-interfaces]
```

</details>

## `explain-default-methods` Explain default methods

An interviewer asks: "What are default methods, why were they added to Java, and what happens when a class gets the same default method from two places?" Answer as you would in the interview.

<details>
<summary>Answer</summary>

**Model answer:** A default method is an instance method declared in an interface with the `default` modifier and a body; it is used by every implementing class that does not override it.[^jls-9-4] Java 8 added them so that widely used interfaces such as `Collection` and `List` could get new methods, for example `removeIf`, without breaking existing implementations; old implementation binaries keep linking.[^jep-126][^collection-removeif][^tut-defaultmethods] When a class inherits several methods with the same signature, a concrete method from its superclass chain wins over interface defaults, and a default that is overridden by a more specific interface is ignored.[^tut-override][^jls-8-4-8] If two unrelated defaults remain, or a default and an abstract interface method, the class does not compile until it overrides the method; inside, it can call a chosen default with `InterfaceName.super.method()`.[^jls-8-4-8-4][^jls-15-12-1] A default method cannot implement `equals`, `hashCode` or `toString`.[^jls-9-4-1-2]

- [i1] A default method is an interface instance method with a body, used when the class does not override it
- [i2] They were added in Java 8 to evolve existing interfaces (such as `Collection`) without breaking implementations
- [i3] A method from the class hierarchy wins over a default, and a more specific interface wins over the one it overrides
- [i4] Two unrelated defaults are a compile error that the class resolves by overriding, optionally calling `X.super.m()`
- [i5] A default method cannot override a public method of `Object` such as `toString`

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: middle
bloom: understand
pool: interview
themes: [default-methods]
```

</details>

## `abstract-method-error` An error after an SDK upgrade

A refund service was upgraded to version 2 of the shared `payments-api` library, and the team's `LegacyGateway` adapter, built months ago against version 1, was left as it was. The service starts, charges work, but every refund fails with:

```text
java.lang.AbstractMethodError: Receiver class LegacyGateway does not define or inherit an implementation of the resolved method 'abstract java.lang.String refund(long)' of interface PaymentGateway.
```

What happened, and what is the lasting fix?

- (a) The JVM failed to load `LegacyGateway` because its class file version is older; start the service with a newer JVM.
- (b) Version 2 added the abstract method `refund` to `PaymentGateway`. The old binary still links, but the call finds no implementation; implement `refund` in `LegacyGateway` (or have the library add it as a default method).
- (c) `LegacyGateway` declares `refund` as package-private; make it `public`.
- (d) Two interfaces now provide a default `refund`; override it in `LegacyGateway` and call one of them with `X.super.refund(...)`.

<details>
<summary>Answer</summary>

- (a) ❌ The class was loaded and used: charges work. Adding an abstract method to an interface does not break linking with pre-existing binaries.[^jls-13-5-4]
- (b) ✅ This is the documented consequence of adding an abstract method: the lookup finds no concrete method in the class and `AbstractMethodError` is thrown when the method is invoked.[^jls-15-12-4-4][^jvms-invokeinterface] Recompiling `LegacyGateway` against version 2 fails until it implements `refund`; a default method in the interface would have kept it working.[^jls-8-4-3-1][^jls-13-5-7]
- (c) ❌ A non-public method would be selected and give `IllegalAccessError`, not `AbstractMethodError`, whose message says the class does not define or inherit an implementation.[^jvms-invokeinterface][^jvms-5-4-5]
- (d) ❌ Conflicting defaults throw `IncompatibleClassChangeError`, and the message names an abstract method.[^jls-13-5-7][^jvms-invokeinterface]

```yaml
type: single
answer: b
points: 3
level: senior
bloom: analyze
difficulty: 3
pool: interview
themes: [binary-compatibility, interfaces]
```

</details>

## `wrong-refund-channel` A refund that went to the wallet

`payments-api` version 2 added this method to `PaymentGateway`, and the core service now calls it:

<!-- snippet -->
```java
default String refund(long cents) { return "refund " + cents + " queued"; }
```

`WalletGateway`, compiled against version 1 and not changed, already had a method `public String refund(long cents)` that credits the customer's in-app wallet. After the upgrade, card refunds through `WalletGateway` end up as wallet credits. Which explanation is correct?

- (a) The JVM picks the default method because it comes from the newer class file, so the wallet code cannot be the cause; look elsewhere.
- (b) Method selection finds `WalletGateway.refund(long)` in the class before it looks at superinterface defaults, so the old method now overrides the new default; recompiling with `-Xlint:all` does not warn about it.
- (c) The call throws `IncompatibleClassChangeError`, which the service catches and turns into a wallet credit.
- (d) `@Override` on `WalletGateway.refund` would have made the upgrade fail to compile, so the team must have removed the annotation.

<details>
<summary>Answer</summary>

- (a) ❌ The class's own method is selected first; defaults of superinterfaces are considered only if neither the class nor its superclasses declare a matching method.[^jvms-5-4-6][^jls-15-12-4-4]
- (b) ✅ `WalletGateway.refund` has the same name and descriptor and is `public`, so it can override the interface method and is selected.[^jvms-5-4-5][^jvms-5-4-6] JLS 13.5.7 compares this risk with adding a method to a non-final class: an accidental override can lead to unpredictable behaviour.[^jls-13-5-7] javac 17 with `-Xlint:all` compiles it without a warning.
- (c) ❌ `IncompatibleClassChangeError` comes from two conflicting defaults or a class that does not implement the interface, neither of which is the case here.[^jvms-invokeinterface]
- (d) ❌ `@Override` makes the compiler report a method that does *not* override anything; on a method that now overrides the default, it is accepted.[^jls-9-6-4-4] And the method was written against version 1, where it overrode nothing, so the annotation would have broken the version 1 build, not the upgrade.

```yaml
type: single
answer: b
points: 3
level: senior
bloom: analyze
difficulty: 3
themes: [default-methods, binary-compatibility]
```

</details>

## `unlocked-removeif` A thread-safe wrapper that is not

A ledger service has had a class `LockedBatch<E> extends AbstractCollection<E>` since the Java 7 days. Every method it declares (`add`, `remove`, `size`, `iterator`) is `synchronized`. After moving to Java 17, a developer starts using `batch.removeIf(p -> p.isSettled())`, and under load the service sometimes throws `ConcurrentModificationException` from inside `removeIf`. What is the most likely cause?

- (a) `removeIf` is a default method of `Collection` that `LockedBatch` does not override; it traverses with `iterator()` and removes with `Iterator.remove()` without taking the wrapper's lock.
- (b) `synchronized` methods do not work on classes that extend `AbstractCollection`.
- (c) Java 17 removed the lock from `synchronized` methods of collection classes for performance.
- (d) `removeIf` is a `static` method of `Collection`, and static methods ignore the locks of the instance.

<details>
<summary>Answer</summary>

- (a) ✅ `Collection.removeIf` is a default method (since 1.8) specified to traverse with `iterator()` and remove with `Iterator.remove()`.[^collection-removeif] A class written before it existed does not override it, so the default runs without the wrapper's lock, and other threads can change the collection meanwhile. The JDK's own `Collections.synchronizedCollection` overrides `removeIf` and `forEach` to run them under its lock.[^jdk17u-collections] The fix is to override `removeIf` (and the other new defaults) in `LockedBatch`.
- (b) ❌ A `synchronized` instance method acquires the monitor of `this` before it executes, whatever the superclass;[^jls-8-4-3-6] the methods that `LockedBatch` declares are locked. The problem is the method it does not declare.
- (c) ❌ The Java SE 21 JLS still specifies that a `synchronized` method acquires a monitor before it executes,[^jls-8-4-3-6] and the lesson's example shows `Collections.synchronizedCollection` on JDK 17 holding its lock inside `removeIf`.[^jdk17u-collections][^thread-holdslock]
- (d) ❌ `removeIf` is a default instance method, called on `batch`; a static interface method could not even be called through an object.[^collection-removeif][^jls-15-12-3]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 4
themes: [default-methods, api-design]
```

</details>

## `add-refund-safely` Evolving a gateway interface

An interviewer asks: "Five teams implement our `PaymentGateway` interface in their own services and release on their own schedules. We need a `refund(long cents)` operation. How do you add it, and what can still go wrong?" Answer as you would in the interview.

<details>
<summary>Answer</summary>

**Model answer:** Adding it as an abstract method is binary compatible, but every old implementation throws `AbstractMethodError` when `refund` is called, and none of them compiles against the new version until it implements the method, so all five teams would have to release together.[^jls-13-5-4][^jls-15-12-4-4] Adding it as a default method keeps the old binaries linking and working; the default can throw a documented exception such as `UnsupportedOperationException` until each team overrides it, and its behaviour should be documented.[^jls-13-5-7][^tut-defaultmethods][^collection-removeif] What can still go wrong: an implementation that already has a public `refund(long)` silently overrides the default;[^jvms-5-4-6] one with a non-public `refund(long)` causes `IllegalAccessError` at the call;[^jvms-invokeinterface] and if another interface the class implements gets the same default, the call throws `IncompatibleClassChangeError`.[^jls-13-5-7] The callers should handle the "not supported" case, and the teams should be told which implementations to review.

- [i1] An abstract method breaks every implementation: `AbstractMethodError` at the call for old binaries, a compile error on recompilation
- [i2] A default method keeps old implementations working, for example by throwing a documented `UnsupportedOperationException`
- [i3] An existing public method with the same signature silently overrides the new default
- [i4] An existing non-public method with that signature causes `IllegalAccessError`, and two unrelated defaults cause `IncompatibleClassChangeError`
- [i5] Document the default's behaviour and have callers handle the case where a gateway does not support refunds yet

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: senior
bloom: evaluate
pool: interview
themes: [binary-compatibility, default-methods, api-design]
```

</details>

## `megamorphic-interface-call` Is the interface the problem?

A profiler shows a hot loop in a fraud-scoring service that calls `rule.score(txn)` through an interface `FraudRule`, with fourteen implementations, all used in every run. A colleague proposes replacing the interface with an abstract class "because interface calls are slow". What is the best assessment?

- (a) The colleague is right: every `invokeinterface` searches the receiver's interfaces, while every `invokevirtual` is a direct call.
- (b) The colleague is right, because interface methods cannot be inlined by HotSpot.
- (c) Mostly wrong: monomorphic interface calls are optimized like virtual ones. This call site sees fourteen classes, so with an abstract class it would still be a megamorphic virtual call through a vtable stub; the receiver count is the main cost, and only a benchmark and the JIT's inlining decisions can show what the change would gain.
- (d) It makes no difference at all, because HotSpot compiles every interface call to `invokevirtual`.

<details>
<summary>Answer</summary>

- (a) ❌ Most interface call sites are monomorphic and become a direct call with a cheap class check; the itable search is the general, non-monomorphic case.[^hotspot-icalls] Virtual calls also use a vtable when the call site is not monomorphic.[^hotspot-vcalls]
- (b) ❌ The HotSpot wiki says nearly the same optimizations apply to interface calls as to virtual calls.[^hotspot-icalls]
- (c) ✅ With many receiver classes, both kinds of call go through a dispatch stub: an itable stub for interfaces, a vtable stub for classes.[^hotspot-icalls][^hotspot-vcalls] The itable stub is somewhat more expensive (the HotSpot wiki counts six memory references against three, because it searches the receiver's interface list),[^hotspot-icalls][^hotspot-vcalls] so an abstract class might gain a little, but it does not reduce the number of receiver classes, and the call stays megamorphic. Measure before redesigning.
- (d) ❌ javac emits `invokeinterface` for calls through an interface type, and the JVM executes it as such.[^jls-15-12-3][^jvms-invokeinterface]

```yaml
type: single
answer: c
points: 2
level: senior
bloom: evaluate
difficulty: 4
themes: [dynamic-dispatch, interfaces]
```

</details>

## `skeletal-list` A read-only view of postings

A reconciliation job holds ledger postings in a `long[]` and needs to pass them to code that expects a `List<Long>`, without copying the array. With `AbstractList<Long>`, which methods must you implement for a read-only list?

- (a) `get(int)` and `size()`
- (b) `iterator()`, `size()` and `contains(Object)`
- (c) Every method of `List`, because `AbstractList` is abstract
- (d) `get(int)`, `size()`, `equals(Object)` and `hashCode()`, because a default method cannot provide `equals` and `hashCode`

<details>
<summary>Answer</summary>

- (a) ✅ To implement an unmodifiable list, the programmer needs only to extend `AbstractList` and implement `get(int)` and `size()`; the iterators and the other methods are built on them.[^abstractlist-api]
- (b) ❌ Unlike the other abstract collection classes, `AbstractList` implements the iterator itself on top of `get`; `contains` comes from `AbstractCollection`.[^abstractlist-api]
- (c) ❌ `AbstractList` is a skeletal implementation: it implements most of `List` and leaves only `get` and `size` abstract.[^abstractlist-api]
- (d) ❌ It is true that a default method cannot implement `equals` or `hashCode`,[^jls-9-4-1-2] but `AbstractList` is a class and already implements both.[^abstractlist-api]

```yaml
type: single
answer: a
points: 2
level: senior
bloom: apply
difficulty: 2
themes: [abstract-classes, api-design]
```

</details>

[^jls-9]: [Java Language Specification, Java SE 21, Chapter 9 Interfaces (introduction)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html)
[^jls-9-3]: [Java Language Specification, Java SE 21, §9.3 Field (Constant) Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.3)
[^jls-9-4]: [Java Language Specification, Java SE 21, §9.4 Method Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.4)
[^jls-9-4-1-2]: [Java Language Specification, Java SE 21, §9.4.1.2 Requirements in Overriding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.4.1.2)
[^jls-9-4-3]: [Java Language Specification, Java SE 21, §9.4.3 Interface Method Body](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.4.3)
[^jls-9-6-4-4]: [Java Language Specification, Java SE 21, §9.6.4.4 `@Override`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6.4.4)
[^jls-9-6-4-9]: [Java Language Specification, Java SE 21, §9.6.4.9 `@FunctionalInterface`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6.4.9)
[^jls-9-8]: [Java Language Specification, Java SE 21, §9.8 Functional Interfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.8)
[^jls-8-1-1-1]: [Java Language Specification, Java SE 21, §8.1.1.1 `abstract` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.1)
[^jls-8-3]: [Java Language Specification, Java SE 21, §8.3 Field Declarations (inheritance of fields)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.3)
[^jls-8-1-5]: [Java Language Specification, Java SE 21, §8.1.5 Superinterfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.5)
[^jls-8-4-3-6]: [Java Language Specification, Java SE 21, §8.4.3.6 `synchronized` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.3.6)
[^jls-8-4-3-1]: [Java Language Specification, Java SE 21, §8.4.3.1 `abstract` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.3.1)
[^jls-8-4-3-3]: [Java Language Specification, Java SE 21, §8.4.3.3 `final` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.3.3)
[^jls-8-4-8]: [Java Language Specification, Java SE 21, §8.4.8 Inheritance, Overriding, and Hiding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8)
[^jls-8-4-8-3]: [Java Language Specification, Java SE 21, §8.4.8.3 Requirements in Overriding and Hiding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.3)
[^jls-8-4-8-4]: [Java Language Specification, Java SE 21, §8.4.8.4 Inheriting Methods with Override-Equivalent Signatures](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.4)
[^jls-13-5-4]: [Java Language Specification, Java SE 21, §13.5.4 Interface Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.5.4)
[^jls-13-5-7]: [Java Language Specification, Java SE 21, §13.5.7 Interface Method Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.5.7)
[^jls-15-9-1]: [Java Language Specification, Java SE 21, §15.9.1 Determining the Class being Instantiated](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.9.1)
[^jls-15-12-1]: [Java Language Specification, Java SE 21, §15.12.1 Compile-Time Step 1: Determine Type to Search](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.1)
[^jls-15-12-3]: [Java Language Specification, Java SE 21, §15.12.3 Compile-Time Step 3: Is the Chosen Method Appropriate?](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.3)
[^jls-15-12-4-4]: [Java Language Specification, Java SE 21, §15.12.4.4 Locate Method to Invoke](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.4)
[^jls-15-27-3]: [Java Language Specification, Java SE 21, §15.27.3 Type of a Lambda Expression](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27.3)
[^jvms-5-4-5]: [Java Virtual Machine Specification, Java SE 21, §5.4.5 Method Overriding](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.4.5)
[^jvms-5-4-6]: [Java Virtual Machine Specification, Java SE 21, §5.4.6 Method Selection](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.4.6)
[^jvms-invokeinterface]: [Java Virtual Machine Specification, Java SE 21, §6.5 `invokeinterface`](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.invokeinterface)
[^object-getclass]: [Object.getClass() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#getClass())
[^collection-removeif]: [Collection.removeIf(Predicate) (Java SE 21 API): Implementation Requirements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#removeIf(java.util.function.Predicate))
[^abstractlist-api]: [AbstractList (Java SE 21 API): class description and method details](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/AbstractList.html)
[^functionalinterface-api]: [FunctionalInterface (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/FunctionalInterface.html)
[^thread-holdslock]: [Thread.holdsLock(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html#holdsLock(java.lang.Object))
[^jdk17u-collections]: [OpenJDK jdk17u, `java/util/Collections.java`: `SynchronizedCollection`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/Collections.java)
[^jep-126]: [JEP 126: Lambda Expressions & Virtual Extension Methods (JDK 8)](https://openjdk.org/jeps/126)
[^hotspot-icalls]: [OpenJDK HotSpot Wiki: InterfaceCalls](https://wiki.openjdk.org/display/HotSpot/InterfaceCalls)
[^hotspot-vcalls]: [OpenJDK HotSpot Wiki: VirtualCalls](https://wiki.openjdk.org/display/HotSpot/VirtualCalls)
[^tut-usinginterface]: [The Java Tutorials: Implementing an Interface (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/usinginterface.html)
[^tut-abstract]: [The Java Tutorials: Abstract Methods and Classes (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/abstract.html)
[^tut-defaultmethods]: [The Java Tutorials: Default Methods (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/defaultmethods.html)
[^tut-override]: [The Java Tutorials: Overriding and Hiding Methods, "Interface Methods" (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/override.html)
[^tut-set]: [The Java Tutorials: The Set Interface (written for JDK 8)](https://docs.oracle.com/javase/tutorial/collections/interfaces/set.html)
[^fowler-tm]: [Martin Fowler, Refactoring catalog: Form Template Method](https://refactoring.com/catalog/formTemplateMethod.html)
