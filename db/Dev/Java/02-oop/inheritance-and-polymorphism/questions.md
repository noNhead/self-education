---
topic: java.oop.inheritance-and-polymorphism
lang: en
schema: 1
verification:
  status: verified
  checked_at: 2026-10-27
  checked_by: [verify-content]
---

# Questions: Inheritance and polymorphism

> Answer each question before you open **Answer**. The questions go from junior to senior level, like the lesson.

## `missing-super-call` A card account without super(...)

`Account` has a single constructor, `Account(String id)`. A colleague adds a subclass:

<!-- snippet -->
```java
class CardAccount extends Account {
    private final String cardNumber;

    CardAccount(String id, String cardNumber) {
        this.cardNumber = cardNumber;
    }
}
```

What happens when this is compiled?

- (a) It compiles, and the `id` of every card account is `null`.
- (b) It does not compile: the constructor implicitly calls `super()`, and `Account` has no constructor without arguments.
- (c) It compiles, but `new CardAccount(...)` throws an exception at run time, because `Account` was never initialized.
- (d) It compiles, because Java generates `Account()` automatically when a subclass needs it.

<details>
<summary>Answer</summary>

- (a) ❌ The superclass constructor is not skipped: a constructor that does not start with `this(...)` or `super(...)` implicitly starts with `super()`, and that call must compile.[^jls-8-8-7]
- (b) ✅ The constructor body implicitly begins with `super();`, a call of a superclass constructor without arguments.[^jls-8-8-7] `Account` declares a constructor, so it has no default constructor,[^jls-8-8-9] and javac 17 reports `constructor Account in class Account cannot be applied to given types`. The fix is `super(id);` as the first statement.
- (c) ❌ The problem is found at compile time; there is no way to create a `CardAccount` without running an `Account` constructor.[^jls-8-8-7][^jls-12-5]
- (d) ❌ A default constructor is declared only for a class that declares no constructors at all, and never because a subclass needs it.[^jls-8-8-9]

```yaml
type: single
answer: b
points: 1
level: junior
bloom: apply
difficulty: 1
themes: [inheritance, constructors]
```

</details>

## `fee-labels` Three accounts, three labels

What does this program print?

```java
public class Fees {
    static class Account {
        long fee() { return 500; }
        String label() { return "account:" + fee(); }
    }

    static class Premium extends Account {
        @Override long fee() { return 0; }
    }

    static class Business extends Account {
        @Override long fee() { return super.fee() * 2; }
        @Override String label() { return "business/" + super.label(); }
    }

    public static void main(String[] args) {
        Account[] all = {new Account(), new Premium(), new Business()};
        for (Account a : all) System.out.println(a.label());
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
account:500
account:0
business/account:1000
```

`label()` inside `Account` calls `fee()`, and that call is dispatched on the run-time class of the object, so a `Premium` object gets `0`.[^jls-15-12-4-4] For a `Business` object, `super.label()` runs `Account.label()` (a `super` call is not dispatched), but the `fee()` call inside it is an ordinary virtual call on the same object and runs `Business.fee()`, which returns `500 * 2`.[^jls-15-12-4-4]

```yaml
type: output
answer: |
  account:500
  account:0
  business/account:1000
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [overriding, dynamic-dispatch]
```

</details>

## `override-annotation` What @Override changes

A subclass of `Account` declares `long monthlyFeesCents()`, but `Account` declares `long monthlyFeeCents()` (no "s" after "Fee"). What is the difference between declaring the subclass method with `@Override` and without it?

- (a) With `@Override` the code does not compile; without it, it compiles and the subclass simply has a new method, so callers of `monthlyFeeCents()` still get the superclass's fee.
- (b) There is none: `@Override` is documentation only, and both versions override `monthlyFeeCents()`.
- (c) With `@Override` the JVM checks at run time that the method overrides, and throws an error at the first call; without it, nothing is checked.
- (d) Without `@Override` the code does not compile, because a method that resembles an inherited one must be marked.

<details>
<summary>Answer</summary>

- (a) ✅ A method annotated with `@Override` that does not override a method of a supertype (and is not override-equivalent to a `public` method of `Object`) is a compile-time error.[^jls-9-6-4-4] Without the annotation, `monthlyFeesCents()` has a different name, so it overrides nothing and is a new method.[^jls-8-4-8-1]
- (b) ❌ Overriding requires the same signature, which includes the name; `@Override` makes the compiler check exactly that.[^jls-8-4-2][^jls-9-6-4-4]
- (c) ❌ The check is done by the compiler, not by the JVM at run time.[^jls-9-6-4-4]
- (d) ❌ `@Override` is optional; a method with a new name is legal without it.[^jls-9-6-4-4]

```yaml
type: single
answer: a
points: 1
level: junior
bloom: understand
difficulty: 1
themes: [overriding]
```

</details>

## `cast-and-instanceof` Three payments, three casts

What does this program print?

```java
public class Casting {
    static class Payment { }
    static class CardPayment extends Payment { }
    static class Refund extends Payment { }

    public static void main(String[] args) {
        Payment[] items = {new CardPayment(), new Refund(), null};
        for (Payment p : items) {
            System.out.print(p instanceof CardPayment);
            try {
                CardPayment c = (CardPayment) p;
                System.out.println(" cast ok");
            } catch (ClassCastException e) {
                System.out.println(" " + e.getClass().getSimpleName());
            }
        }
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
true cast ok
false ClassCastException
false cast ok
```

A downcast is checked at run time: a `Refund` is not a `CardPayment`, so the cast throws `ClassCastException`.[^jls-5-1-6][^jls-15-16] `instanceof` is `false` for `null`,[^jls-15-20-2] but casting `null` is allowed: the run-time check of a narrowing reference conversion lets a `null` value through.[^jls-5-1-6-3] So `c` is `null` on the third line, and the program would fail later when it uses `c`.

```yaml
type: output
answer: |
  true cast ok
  false ClassCastException
  false cast ok
points: 2
level: junior
bloom: apply
difficulty: 3
themes: [reference-casts]
```

</details>

## `queue-design` A transfer queue built on ArrayDeque

A team needs a `TransferQueue` that accepts transfers with `submit(Transfer)` and hands them out with `next()`, strictly first in, first out. A colleague writes `class TransferQueue extends ArrayDeque<Transfer>` and adds the two methods. Which review comment is right?

- (a) Fine: inheritance reuses `ArrayDeque` with the least code, and callers will only use `submit` and `next`.
- (b) Fine, as long as the class is declared `final`, which keeps callers from using the inherited methods.
- (c) Hold an `ArrayDeque<Transfer>` in a private field and forward to it: a subclass would also expose `addFirst`, `removeLast` and the rest.
- (d) Use composition only if `ArrayDeque` is `final`; otherwise inheritance is the normal choice.

<details>
<summary>Answer</summary>

- (a) ❌ A subclass inherits all the accessible members of its superclass, so every caller can also call the inherited `public` methods; nothing restricts them to `submit` and `next`.[^jls-8-2]
- (b) ❌ `final` prevents subclasses of `TransferQueue`; it does not remove the methods it inherits.[^jls-8-1-1-2][^jls-8-2]
- (c) ✅ With composition the class exposes only the methods it declares and depends only on what `ArrayDeque` does for callers.[^jls-8-2] As a subclass, `TransferQueue` would inherit every public method of `ArrayDeque`, such as `addFirst` or `removeLast`, which break first in, first out, and every `TransferQueue` would be usable as an `ArrayDeque`, a promise the class cannot keep.[^jls-8-2][^liskov-wing]
- (d) ❌ If `ArrayDeque` were `final`, inheritance would not even compile; whether a class *can* be extended does not decide whether it *should* be.[^jls-8-1-4]

```yaml
type: single
answer: c
points: 2
level: junior
bloom: evaluate
difficulty: 2
themes: [composition, inheritance]
```

</details>

## `explain-overriding` Overloading, overriding and hiding

An interviewer asks: "What is the difference between overloading and overriding? And what happens if a subclass declares a static method with the same signature as a static method of its superclass?" Answer as you would in the interview.

<details>
<summary>Answer</summary>

**Model answer:** Overloading means several methods with the same name and different parameter types; the compiler picks one from the compile-time types of the arguments.[^jls-8-4-9] Overriding means a subclass declares an instance method with the same signature as an inherited one; which of them runs is decided at run time by the class of the object.[^jls-8-4-8-1][^jls-15-12-4-4] An override may return a subtype, must not reduce access and must not throw new checked exceptions, and `@Override` makes the compiler verify that it overrides.[^jls-8-4-8-3][^jls-9-6-4-4] A `static` method with the same signature does not override: it hides the superclass method, and the compile-time type decides which one is called.[^jls-8-4-8-2]

- [i1] Overloading: same name, different parameters, chosen at compile time from the argument types
- [i2] Overriding: same signature in a subclass, chosen at run time from the object's class
- [i3] Rules for an override: compatible (possibly covariant) return type, no weaker access, no new checked exceptions
- [i4] `@Override` lets the compiler catch a method that does not actually override
- [i5] A `static` method with the same signature hides the superclass method; the compile-time type decides

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: junior
bloom: understand
pool: interview
themes: [overriding, overloading, member-hiding]
```

</details>

## `hidden-members` Gold limits

What does this program print?

```java
public class Limits {
    static class Base {
        String name = "base";
        static String tier() { return "standard"; }
        long limit() { return 1_000; }
        String describe() { return name + "/" + tier() + "/" + limit(); }
    }

    static class Gold extends Base {
        String name = "gold";
        static String tier() { return "gold"; }
        @Override long limit() { return 5_000; }
    }

    public static void main(String[] args) {
        Base b = new Gold();
        System.out.println(b.describe());
        System.out.println(b.name + " " + ((Gold) b).name);
        System.out.println(b.tier() + " " + Gold.tier());
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
base/standard/5000
base gold
standard gold
```

Only `limit()` is overridden, so only it is chosen by the run-time class (`Gold`).[^jls-15-12-4-4] Inside `Base.describe()`, `name` is `Base`'s field and `tier()` is `Base`'s static method: a field access is bound by the compile-time type, and a `static` method is hidden, not overridden.[^jls-15-11-1][^jls-8-4-8-2] `b.name` uses the type of `b` (`Base`), and the cast to `Gold` selects the other field; a `Gold` object has both.[^jls-15-11-1][^jls-8-3] `b.tier()` is decided by the compile-time type `Base`.[^jls-8-4-8-2]

```yaml
type: output
answer: |
  base/standard/5000
  base gold
  standard gold
points: 3
level: middle
bloom: analyze
difficulty: 3
themes: [member-hiding, dynamic-dispatch]
```

</details>

## `cast-this-to-super` Reaching the overridden method with a cast

```java
public class Gold {
    static class Account {
        String describe() { return "account"; }
    }
    static class GoldAccount extends Account {
        @Override
        String describe() { return "gold " + ((Account) this).describe(); }
    }
    public static void main(String[] args) {
        System.out.println(new GoldAccount().describe());
    }
}
```

What happens when you run it?

- (a) It prints `gold account`: the cast makes the call use `Account`'s method.
- (b) It throws `StackOverflowError`: the cast changes only the compile-time type, and the call is still dispatched to `GoldAccount.describe()`, which calls itself.
- (c) It does not compile, because `this` cannot be cast to a superclass type.
- (d) It throws `ClassCastException`, because a `GoldAccount` cannot be viewed as an `Account` inside its own method.

<details>
<summary>Answer</summary>

- (a) ❌ The JLS says it directly: a qualified name or a cast to a superclass type is not effective in attempting to access an overridden method; only `super.describe()` is.[^jls-8-4-8-1]
- (b) ✅ The call `((Account) this).describe()` is a virtual call whose target object is still a `GoldAccount`, so dynamic lookup finds `GoldAccount.describe()` again.[^jls-15-12-4-4] Each call recurses until the stack is exhausted; JDK 17 throws `java.lang.StackOverflowError` at `Gold$GoldAccount.describe`.
- (c) ❌ The cast is an upcast, which is always allowed.[^jls-5-1-5]
- (d) ❌ A widening reference conversion never throws at run time.[^jls-5-1-5]

```yaml
type: single
answer: b
points: 2
level: middle
bloom: analyze
difficulty: 3
themes: [overriding, dynamic-dispatch]
```

</details>

## `which-overrides-compile` Overriding a rate source

```java
import java.io.FileNotFoundException;
import java.io.IOException;

class RateSource {
    protected Number rate(String pair) throws IOException {
        return 1;
    }
}
```

A subclass `Sub extends RateSource`, in the same file (so with the same imports), declares one of the methods below, annotated with `@Override` and with the body `return 2L;`. Which declarations compile? Select all that apply.

- (a) `public Long rate(String pair)`
- (b) `protected Number rate(String pair) throws FileNotFoundException`
- (c) `Number rate(String pair)`
- (d) `protected Number rate(String pair) throws Exception`
- (e) `protected Number rate(String pair) throws IllegalStateException`
- (f) `protected Object rate(String pair)`

<details>
<summary>Answer</summary>

- (a) ✅ `public` gives more access than `protected`, `Long` is a subtype of `Number` (a covariant return type), and an override may declare fewer checked exceptions.[^jls-8-4-8-3][^jls-8-4-5]
- (b) ✅ `FileNotFoundException` is a subclass of `IOException`, so it is allowed by the overridden method's `throws` clause.[^jls-8-4-8-3]
- (c) ❌ Package access is weaker than `protected`; javac 17 reports `attempting to assign weaker access privileges; was protected`.[^jls-8-4-8-3]
- (d) ❌ `Exception` is a checked exception that is not `IOException` or a subclass of it; javac 17 reports `overridden method does not throw Exception`.[^jls-8-4-8-3]
- (e) ✅ `IllegalStateException` is unchecked, and the rule restricts only checked exceptions.[^jls-8-4-8-3][^jls-8-4-6]
- (f) ❌ `Object` is not a subtype of `Number`, so the method is not return-type-substitutable; javac 17 reports `return type Object is not compatible with Number`.[^jls-8-4-5][^jls-8-4-8-3]

```yaml
type: multi
answer: [a, b, e]
scoring: partial
points: 3
level: middle
bloom: apply
difficulty: 3
themes: [overriding]
```

</details>

## `super-call-instruction` The bytecode of super.describe()

`SavingsAccount.describe()` contains the call `super.describe()`. Which JVM instruction does javac 17 emit for that call? Type the instruction name.

<details>
<summary>Answer</summary>

**Answer:** `invokespecial`

A `super.` call has the invocation mode `super`, and overriding is not allowed for it: the superclass's method is invoked.[^jls-15-12-3][^jls-15-12-4-4] javac 17 compiles it to `invokespecial`, which invokes a method of the current class's superclass directly instead of selecting one by the object's class (`javap -c` shows `invokespecial ... // Method Accounts$Account.describe:()Ljava/lang/String;`).[^jvms-invokespecial] An ordinary call on the same object would be `invokevirtual`.[^jvms-invokevirtual]

```yaml
type: text
answer: [invokespecial]
points: 1
level: middle
bloom: remember
difficulty: 2
themes: [dynamic-dispatch, bytecode]
```

</details>

## `counting-set` How many adds were counted?

```java
import java.util.HashSet;
import java.util.List;

public class Counting {
    static class CountingSet extends HashSet<String> {
        int added;

        @Override
        public boolean add(String id) {
            added++;
            return super.add(id);
        }
    }

    public static void main(String[] args) {
        CountingSet ids = new CountingSet();
        ids.addAll(List.of("T-1", "T-2", "T-2"));
        System.out.println(ids.added);
    }
}
```

The class overrides only `add`, and the program calls only `addAll`. What number does it print?

<details>
<summary>Answer</summary>

**Answer:** `3`

`HashSet` inherits `addAll` from `AbstractCollection`,[^hashset-api] whose documented implementation iterates over the collection and adds each element with `add`.[^abstractcollection-addall] Each of the three calls is dispatched to the overridden `add`, including the one for the duplicate `"T-2"`, which the set then does not store again.[^jls-15-12-4-4] The count depends on how the superclass's `addAll` is implemented: the fragile base class problem in miniature.[^fbc]

```yaml
type: numeric
answer: 3
points: 2
level: middle
bloom: apply
difficulty: 3
themes: [composition, overriding]
```

</details>

## `explain-virtual-call` How a virtual call finds its method

An interviewer asks: "`Account a = new SavingsAccount(); a.monthlyFee();` How does Java decide which `monthlyFee` runs, from the source code down to the JVM?" Answer as you would in the interview.

<details>
<summary>Answer</summary>

**Model answer:** At compile time, javac looks for `monthlyFee` in the compile-time type `Account`, chooses the method signature (overload resolution) and the invocation mode, here virtual.[^jls-15-12-3] It emits `invokevirtual` with a symbolic reference to `Account.monthlyFee`.[^jvms-invokevirtual] At run time, the JVM selects the method with respect to the class of the actual object: it looks for an overriding declaration in `SavingsAccount`, then in its superclasses, and invokes the first one found.[^jvms-5-4-6][^jls-15-12-4-4] `static` methods, `private` methods, `super.` calls and field accesses do not use this lookup.[^jls-15-12-4-4][^jls-15-11-1] HotSpot implements the lookup with a per-class vtable, where a subclass replaces the slots of the methods it overrides, and the JIT compiler often avoids it by using class hierarchy analysis and type profiles.[^hotspot-vcalls][^hotspot-perf]

- [i1] javac chooses the signature from the compile-time type (overloads are resolved here)
- [i2] The bytecode is `invokevirtual` with a reference to `Account.monthlyFee`
- [i3] At run time the method is selected from the object's class, searching upwards through the superclasses
- [i4] Static, private and `super.` calls and field accesses are not dispatched this way
- [i5] HotSpot uses vtables, and the JIT can devirtualize or inline the call

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: middle
bloom: understand
pool: interview
themes: [dynamic-dispatch, bytecode]
```

</details>

## `limit-npe` A NullPointerException inside BigDecimal

A new transfer type fails on every request:

```text
Exception in thread "main" java.lang.NullPointerException: Cannot read field "scale" because "val" is null
	at java.base/java.math.BigDecimal.compareTo(BigDecimal.java:3124)
	at com.bank.LimitedTransfer.validate(LimitedTransfer.java:15)
	at com.bank.Transfer.<init>(Transfer.java:10)
	at com.bank.LimitedTransfer.<init>(LimitedTransfer.java:9)
	at com.bank.LimitedTransfer.main(LimitedTransfer.java:19)
```

<!-- snippet -->
```java
public class LimitedTransfer extends Transfer {
    private final BigDecimal dailyLimit = new BigDecimal("10000.00");

    public LimitedTransfer(BigDecimal amount) {
        super(amount);
    }

    @Override
    protected void validate() {
        super.validate();
        if (amount.compareTo(dailyLimit) > 0) throw new IllegalArgumentException("over limit");
    }
}
```

`Transfer`'s constructor assigns `amount` and then calls `validate()`. What is the cause?

- (a) `Transfer`'s constructor calls the overridable `validate()`, which runs `LimitedTransfer.validate()` before `LimitedTransfer`'s field initializers, so `dailyLimit` is still `null`.
- (b) Another thread saw the `LimitedTransfer` object before its constructor finished, so it read `dailyLimit` before the write became visible.
- (c) The JIT compiler reordered the initializer of the `final` field `dailyLimit` after the constructor, which the memory model allows for `final` fields.
- (d) `amount` was `null`, because the request contained no amount.

<details>
<summary>Answer</summary>

- (a) ✅ The superclass constructor runs before the subclass's instance variable initializers, and a method call in it is dispatched to the override as usual.[^jls-12-5] The stack trace shows exactly that: `LimitedTransfer.validate` called from `Transfer.<init>`, which is called from `LimitedTransfer.<init>`. `compareTo(dailyLimit)` received `null`, the default value of the field. Fixes: do not call overridable methods from constructors (make `validate` `private` or `final`, or validate in a factory method), as JEP 513 quotes *Effective Java*.[^jep513]
- (b) ❌ The whole failure happens in one thread, inside the constructor chain shown in the stack trace; no other thread is involved.[^jls-12-5]
- (c) ❌ The field initializer is not reordered: by the JLS creation steps, it simply has not run yet when the superclass constructor executes.[^jls-12-5]
- (d) ❌ The top frame is inside `BigDecimal.compareTo`, called from `LimitedTransfer.validate`, and the message names its parameter `val`: the `null` is the argument `dailyLimit`, not the receiver `amount`. A `null` receiver would fail at the call itself, with a helpful message naming the receiver (such as `because "this.amount" is null`).[^jep358]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 3
pool: interview
themes: [object-initialization, overriding]
```

</details>

## `final-after-upgrade` IncompatibleClassChangeError after a library upgrade

After the version of a ledger library was bumped from 3.4 to 3.5, the service no longer starts:

```text
java.lang.IncompatibleClassChangeError: class com.bank.AuditLedger overrides final method com.lib.Ledger.post(J)V
```

`AuditLedger` is your class; it extends `com.lib.Ledger` and overrides `post(long)`. It is in a module that was not rebuilt. What happened?

- (a) In 3.5, `Ledger.post(long)` is declared `final`. `AuditLedger` was compiled against 3.4, and the JVM refuses to load a class that overrides a `final` method of a superclass.
- (b) `AuditLedger` was compiled with a newer javac than the JVM that runs it, so the JVM cannot read its class file.
- (c) The JIT compiler inlined `Ledger.post` because it became `final`, and the override can no longer be reached.
- (d) In 3.5, `Ledger.post(long)` became `private`, so `AuditLedger` can no longer override it.

<details>
<summary>Answer</summary>

- (a) ✅ Making a non-`final` instance method `final` can break pre-existing binaries that override it: running them gives `IncompatibleClassChangeError`.[^jls-13-4-17] The JVM checks this while deriving the class: if a class declares an instance method that can override a `final` method of a superclass, derivation throws `IncompatibleClassChangeError`.[^jvms-5-3-5] Recompiling `AuditLedger` against 3.5 makes it a compile-time error (`overridden method is final`), and you then decide whether to stop overriding or to stay on 3.4.[^jls-8-4-3-3]
- (b) ❌ A class file whose version the JVM does not support gives `UnsupportedClassVersionError`, not a message about a `final` method.[^ucve-api]
- (c) ❌ The error is a linkage error thrown while the class is loaded, before any of its code runs; JIT compilation does not change which methods override which.[^jvms-5-3-5][^jls-13-4-22]
- (d) ❌ A `private` method cannot be overridden, so a subclass method with the same signature would be a new, unrelated method; nothing would report it as overriding a `final` method.[^jls-8-4-8-3][^jvms-5-4-6]

```yaml
type: single
answer: a
points: 2
level: senior
bloom: analyze
difficulty: 3
themes: [binary-compatibility, overriding]
```

</details>

## `sms-after-upgrade` Notifications from nowhere

Your `FxProcessor extends PaymentProcessor` (from a payments library) has had a method `public void notifyCustomer(String text)` for years; it sends an SMS to the FX desk, and only your own code called it. After a library upgrade, with no change in your code, the FX desk receives an SMS for every processed payment. The library's release notes say: "`process()` now calls the new extension point `protected void notifyCustomer(String text)`". What explains it?

- (a) Your method has the same signature as the new superclass method, so it overrides it, and the library's `process()` call is dispatched to your method.
- (b) Overload resolution now happens at run time and picks your `public` method as the more accessible overload.
- (c) Because `FxProcessor` was not recompiled, the JVM keeps running the old `process()` from the previous library version, which called your method.
- (d) The JVM treats any method without `@Override` that matches a superclass method as a separate method, so the library calls both its own and yours.

<details>
<summary>Answer</summary>

- (a) ✅ Adding a method to a class does not break pre-existing binaries,[^jls-13-4-12] but method selection for the library's call starts from the object's class and finds your method, which can override the new one: a `public` method may override a `protected` one.[^jvms-5-4-6][^jls-8-4-8-3] Recompiling would not even warn. The fragile base class problem: a seemingly acceptable revision of a base class damaged its extension.[^fbc]
- (b) ❌ Overloads are chosen at compile time, and both methods have the same signature, so this is overriding, not overloading.[^jls-15-12-3][^jls-8-4-8-1]
- (c) ❌ Your class refers to `process()` symbolically; the code that runs is the `process()` of the library version on the class path, the new one.[^jvms-invokevirtual]
- (d) ❌ `@Override` does not change whether a method overrides; it only makes the compiler check it. Only the selected method runs.[^jls-9-6-4-4][^jvms-5-4-6]

```yaml
type: single
answer: a
points: 2
level: senior
bloom: analyze
difficulty: 4
themes: [binary-compatibility, dynamic-dispatch, composition]
```

</details>

## `jdbc-dedup` Duplicate settlements

A settlement job keeps a `Set<Date>` (a `HashSet`) of booking times it has processed and skips an event if `seen.contains(eventTime)` is `true`. Booking times come from a service as `java.util.Date`; since a recent change, some event times come from a JDBC query as `java.sql.Timestamp` values for the same instants (whole milliseconds, no extra nanoseconds). No code modifies the `Date` objects after they are added. Duplicates are now processed twice. What is the cause, and what is the fix?

- (a) `HashSet` compares elements by identity; use a `TreeSet` instead.
- (b) `Timestamp.hashCode()` includes the nanoseconds, so a `Timestamp` lands in a different bucket than the equal `Date`; override `hashCode` in a subclass.
- (c) `Timestamp.equals(Object)` returns `false` for any object that is not a `Timestamp`, and `contains` calls the `equals` of its argument; convert both kinds of value to one type, for example `Instant` via `toInstant()`, before storing and looking them up.
- (d) A `Date` added to a `HashSet` loses its milliseconds; store `getTime()` as a `long` to keep them.

<details>
<summary>Answer</summary>

- (a) ❌ `HashSet.contains(o)` is specified with `Objects.equals(o, e)`, not identity.[^hashset-contains]
- (b) ❌ The documentation of `Timestamp` says that its `hashCode` uses the `Date` implementation and does not include the nanoseconds.[^timestamp-api]
- (c) ✅ `Objects.equals(o, e)` calls the `equals` of its first argument, here the `Timestamp`,[^objects-equals][^hashset-contains] and `Timestamp.equals(Object)` never returns `true` for an object that is not a `Timestamp`; the documentation calls it not symmetric with `Date.equals` and says the inheritance denotes implementation inheritance, not type inheritance.[^timestamp-api] Both `Timestamp` and `Date` have `toInstant()`, so converting both gives values of one type.[^timestamp-api][^date-toinstant]
- (d) ❌ `Date` keeps its value to the millisecond, and `Date.equals` compares to the millisecond.[^date-equals]

```yaml
type: single
answer: c
points: 3
level: senior
bloom: evaluate
difficulty: 4
themes: [liskov-substitution, inheritance]
```

</details>

## `virtual-call-rules` A fee pipeline that is not inlined

A pricing service runs every payment through a loop `for (FeeRule rule : rules) total += rule.apply(payment);`. In production, twelve different `FeeRule` subclasses pass through that call site in roughly equal numbers. All twelve classes are already `final`. `-XX:+UnlockDiagnosticVMOptions -XX:+PrintInlining` shows for the call site: `com.bank.FeeRule::apply (0 bytes)   virtual call`. Which statement is correct?

- (a) Making `FeeRule.apply` abstract would let C2 inline the call through class hierarchy analysis.
- (b) "virtual call" means that the method runs in the interpreter and was never compiled.
- (c) Turning `FeeRule` into an interface would make the call monomorphic.
- (d) C2 did not inline the call: the site's profile shows more than two receiver classes and none dominant, so each call is a vtable dispatch.

<details>
<summary>Answer</summary>

- (a) ❌ Class hierarchy analysis can treat a call like a direct one only if the loaded hierarchy allows it, for example a single implementation; with twelve loaded subclasses that override `apply`, it cannot.[^hotspot-perf]
- (b) ❌ The line comes from C2 compiling the caller: `virtual call` is what C2 prints when it emits a virtual call instead of inlining.[^c2-docall]
- (c) ❌ Monomorphic means one receiver class at the call site; an interface does not reduce the twelve classes, and megamorphic interface calls use itable stubs.[^hotspot-perf][^hotspot-vcalls]
- (d) ✅ C2 uses the type profile for one receiver class, two (bimorphic inlining) or a major receiver of at least 90%; otherwise it emits a virtual call,[^c2-docall][^c2-globals] and megamorphic calls go through vtable or itable stubs.[^hotspot-perf] `final` on the subclasses does not help, because the target still varies per call; the lesson's `Fees` example has `final` subclasses and shows the same `virtual call`. Only fewer receiver classes at that call site, or a different design, changes it; inlining widens the code the compiler can optimize, so a benchmark should confirm that the change matters.[^hotspot-perf]

```yaml
type: single
answer: d
points: 3
level: senior
bloom: evaluate
difficulty: 4
themes: [jit, inlining, dynamic-dispatch]
```

</details>

[^jls-5-1-5]: [Java Language Specification, Java SE 21, §5.1.5 Widening Reference Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.5)
[^jls-5-1-6]: [Java Language Specification, Java SE 21, §5.1.6 Narrowing Reference Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.6)
[^jls-5-1-6-3]: [Java Language Specification, Java SE 21, §5.1.6.3 Narrowing Reference Conversions at Run Time](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.6.3)
[^jls-8-1-1-2]: [Java Language Specification, Java SE 21, §8.1.1.2 `sealed`, `non-sealed`, and `final` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.2)
[^jls-8-1-4]: [Java Language Specification, Java SE 21, §8.1.4 Superclasses and Subclasses](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.4)
[^jls-8-2]: [Java Language Specification, Java SE 21, §8.2 Class Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.2)
[^jls-8-3]: [Java Language Specification, Java SE 21, §8.3 Field Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.3)
[^jls-8-4-2]: [Java Language Specification, Java SE 21, §8.4.2 Method Signature](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.2)
[^jls-8-4-3-3]: [Java Language Specification, Java SE 21, §8.4.3.3 `final` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.3.3)
[^jls-8-4-5]: [Java Language Specification, Java SE 21, §8.4.5 Method Result](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.5)
[^jls-8-4-6]: [Java Language Specification, Java SE 21, §8.4.6 Method Throws](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.6)
[^jls-8-4-8-1]: [Java Language Specification, Java SE 21, §8.4.8.1 Overriding (by Instance Methods)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.1)
[^jls-8-4-8-2]: [Java Language Specification, Java SE 21, §8.4.8.2 Hiding (by Class Methods)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.2)
[^jls-8-4-8-3]: [Java Language Specification, Java SE 21, §8.4.8.3 Requirements in Overriding and Hiding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.3)
[^jls-8-4-9]: [Java Language Specification, Java SE 21, §8.4.9 Overloading](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.9)
[^jls-8-8-7]: [Java Language Specification, Java SE 21, §8.8.7 Constructor Body](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.7)
[^jls-8-8-9]: [Java Language Specification, Java SE 21, §8.8.9 Default Constructor](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.9)
[^jls-9-6-4-4]: [Java Language Specification, Java SE 21, §9.6.4.4 `@Override`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6.4.4)
[^jls-12-5]: [Java Language Specification, Java SE 21, §12.5 Creation of New Class Instances](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.5)
[^jls-13-4-12]: [Java Language Specification, Java SE 21, §13.4.12 Method and Constructor Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.12)
[^jls-13-4-17]: [Java Language Specification, Java SE 21, §13.4.17 `final` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.17)
[^jls-13-4-22]: [Java Language Specification, Java SE 21, §13.4.22 Method and Constructor Body](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.22)
[^jls-15-11-1]: [Java Language Specification, Java SE 21, §15.11.1 Field Access Using a Primary](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.11.1)
[^jls-15-12-3]: [Java Language Specification, Java SE 21, §15.12.3 Compile-Time Step 3 (invocation mode)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.3)
[^jls-15-12-4-4]: [Java Language Specification, Java SE 21, §15.12.4.4 Locate Method to Invoke](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.4)
[^jls-15-16]: [Java Language Specification, Java SE 21, §15.16 Cast Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.16)
[^jls-15-20-2]: [Java Language Specification, Java SE 21, §15.20.2 The `instanceof` Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.20.2)
[^jvms-5-3-5]: [Java Virtual Machine Specification, Java SE 21, §5.3.5 Deriving a Class from a class File Representation](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.3.5)
[^jvms-5-4-6]: [Java Virtual Machine Specification, Java SE 21, §5.4.6 Method Selection](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.4.6)
[^jvms-invokevirtual]: [Java Virtual Machine Specification, Java SE 21, §6.5 `invokevirtual`](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.invokevirtual)
[^jvms-invokespecial]: [Java Virtual Machine Specification, Java SE 21, §6.5 `invokespecial`](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.invokespecial)
[^hashset-api]: [HashSet (Java SE 21 API): methods declared in class AbstractCollection](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html)
[^hashset-contains]: [HashSet.contains(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html#contains(java.lang.Object))
[^abstractcollection-addall]: [AbstractCollection.addAll(Collection) (Java SE 21 API): Implementation Requirements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/AbstractCollection.html#addAll(java.util.Collection))
[^objects-equals]: [Objects.equals(Object, Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#equals(java.lang.Object,java.lang.Object))
[^date-equals]: [Date.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Date.html#equals(java.lang.Object))
[^date-toinstant]: [Date.toInstant() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Date.html#toInstant())
[^timestamp-api]: [java.sql.Timestamp (Java SE 21 API): class description, `equals(Object)`, `toInstant()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/Timestamp.html)
[^ucve-api]: [UnsupportedClassVersionError (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/UnsupportedClassVersionError.html)
[^jep358]: [JEP 358: Helpful NullPointerExceptions](https://openjdk.org/jeps/358)
[^jep513]: [JEP 513: Flexible Constructor Bodies (JDK 25), Motivation](https://openjdk.org/jeps/513)
[^hotspot-vcalls]: [OpenJDK HotSpot Wiki: VirtualCalls](https://wiki.openjdk.org/display/HotSpot/VirtualCalls)
[^hotspot-perf]: [OpenJDK HotSpot Wiki: Performance techniques used in the Hotspot JVM](https://wiki.openjdk.org/display/HotSpot/PerformanceTechniques)
[^c2-globals]: [OpenJDK jdk17u, `opto/c2_globals.hpp`: `UseBimorphicInlining`, `TypeProfileMajorReceiverPercent`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/opto/c2_globals.hpp)
[^c2-docall]: [OpenJDK jdk17u, `opto/doCall.cpp`: `Compile::call_generator`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/opto/doCall.cpp)
[^liskov-wing]: [Barbara Liskov and Jeannette Wing, A Behavioral Notion of Subtyping, ACM TOPLAS 16(6), 1994](https://www.cs.cmu.edu/~wing/publications/LiskovWing94.pdf)
[^fbc]: [Leonid Mikhajlov and Emil Sekerinski, A Study of the Fragile Base Class Problem, ECOOP 1998 (abstract)](https://experts.mcmaster.ca/scholarly-works/1406792)
