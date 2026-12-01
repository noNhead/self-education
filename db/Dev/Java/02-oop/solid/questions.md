---
topic: java.oop.solid
lang: en
schema: 1
verification:
  status: verified
  checked_at: 2026-10-29
  checked_by: [verify-content]
---

# Questions: Design principles: SOLID

> Answer each question before you open **Answer**. The questions go from junior to senior level, like the lesson.

## `name-the-principle` Which letter is it?

A code reviewer writes: "`RefundService` only refunds, but it takes the whole `PaymentProvider` interface with `charge`, `refund`, `payout` and `settlementReport`. Clients should not be forced to depend on methods they do not use." Which SOLID principle is the reviewer quoting?

- (a) The Single Responsibility Principle
- (b) The Interface Segregation Principle
- (c) The Dependency Inversion Principle
- (d) The Liskov Substitution Principle

<details>
<summary>Answer</summary>

- (a) ❌ SRP is about a module having one reason to change, not about which methods a client sees.[^martin-srp-ppp]
- (b) ✅ Martin states ISP as "Clients should not be forced to depend upon interfaces that they do not use."[^martin-isp]
- (c) ❌ DIP is about the direction of dependencies: high-level modules and details both depend on abstractions. `PaymentProvider` is already an abstraction; the complaint is its size.[^martin-dip]
- (d) ❌ LSP is about subtypes keeping the supertype's contract.[^martin-lsp]

```yaml
type: single
answer: b
points: 1
level: junior
bloom: remember
difficulty: 1
themes: [interface-segregation]
```

</details>

## `heuristics-not-rules` Does the compiler enforce SOLID?

A teammate says: "If a class breaks a SOLID principle, `javac -Xlint:all` warns about it, so we only need to fix the warnings." What is the correct reply?

- (a) Right: `-Xlint` includes a check for each of the five principles, and a warning names the principle that the class breaks.
- (b) Only the Liskov principle is enforced: `@Override` makes the compiler check that a subclass behaves like its superclass.
- (c) The principles are design heuristics, not language rules; the compiler checks types, and a design can compile cleanly and still break all five.
- (d) Only the Dependency Inversion Principle is enforced: the compiler rejects `new` on any class that implements an interface, outside of `main`.

<details>
<summary>Answer</summary>

- (a) ❌ Martin describes the principles as heuristics, "not rules" and "not laws", to be applied with judgement; they are design advice, not something a compiler option checks.[^martin-solid-start]
- (b) ❌ `@Override` only makes the compiler check that the method overrides or implements something;[^jls-9-6-4-4] behaviour is beyond type checking, which Liskov and Wing say captures only a small part of correctness.[^liskov-wing]
- (c) ✅ The principles are heuristics that Martin says have been observed to work in many cases, with no proof that they always work.[^martin-solid-start] The lesson's `TermDeposit` compiles and still breaks its superclass's contract.[^liskov-wing]
- (d) ❌ Nothing in Java forbids creating an object of a class that implements an interface, anywhere; the lesson's `main` methods do exactly that, which Martin considers the right place for it.[^martin-di-inversion]

```yaml
type: single
answer: c
points: 1
level: junior
bloom: understand
difficulty: 1
themes: [design-trade-offs]
```

</details>

## `new-fee-type` Adding a fee without touching the checkout

This is the junior example from the lesson:

<!-- snippet -->
```java
interface FeePolicy { long feeCents(long amountCents); }

static final class CardFee implements FeePolicy { ... }
static final class FlatFee implements FeePolicy { ... }

static final class Checkout {
    private final FeePolicy fees;
    Checkout(FeePolicy fees) { this.fees = fees; }
    long totalCents(long amountCents) { return amountCents + fees.feeCents(amountCents); }
}
```

Product asks for a new fee: no fee for amounts below 1,000 cents, otherwise 50 cents. Which change follows the open-closed and dependency inversion principles?

- (a) Add an `if (amountCents < 1_000)` branch to `Checkout.totalCents`.
- (b) Write a new class that implements `FeePolicy` and pass an instance of it to the `Checkout` constructor.
- (c) Make `FlatFee` extend `CardFee` and override `feeCents` with the new rule.
- (d) Add a `boolean freeSmallPayments` field to `Checkout` and a second constructor that sets it.

<details>
<summary>Answer</summary>

- (a) ❌ That modifies `Checkout` for a new kind of fee and puts a pricing rule into the class that only adds up totals; OCP asks for extension by new code instead.[^martin-ocp-1996][^martin-srp-ppp]
- (b) ✅ `Checkout` depends only on the abstraction `FeePolicy`, so a new implementation extends its behaviour without any change to it, and the concrete class is chosen by whoever creates the `Checkout`.[^martin-ocp-1996][^martin-dip]
- (c) ❌ This modifies an existing class: every current user of `FlatFee` would get the new rule, and `FlatFee` would claim to be a `CardFee` without behaving like one.[^martin-ocp-1996][^martin-lsp]
- (d) ❌ A flag in `Checkout` is a modification of `Checkout` for every new fee rule, the opposite of closing it against that change.[^martin-ocp-1996]

```yaml
type: single
answer: b
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [open-closed, dependency-inversion]
```

</details>

## `explain-solid` What does SOLID stand for?

An interviewer asks: "What does SOLID stand for? Give me one sentence for each letter." Answer as you would in the interview.

<details>
<summary>Answer</summary>

**Model answer:** SOLID names five principles of class design collected by Robert C. Martin.[^martin-ood] Single Responsibility: a class should have one reason to change, meaning it answers to one group of people who request changes.[^martin-srp-ppp][^martin-srp-2014] Open-Closed: you should be able to extend a class's behaviour without modifying it, usually by adding a new implementation of an abstraction.[^martin-ocp-1996] Liskov Substitution: code that uses a base type must work with any subtype without knowing it.[^martin-lsp] Interface Segregation: clients should not be forced to depend on methods they do not use.[^martin-isp] Dependency Inversion: high-level policy and low-level details should both depend on abstractions.[^martin-dip] Martin calls them heuristics, not rules.[^martin-solid-start]

- [i1] S: one reason to change (one group that asks for changes)
- [i2] O: extend behaviour by adding code, not by modifying existing code
- [i3] L: a subtype must be usable wherever its supertype is expected
- [i4] I: clients should not depend on methods they do not use
- [i5] D: depend on abstractions, not on concrete low-level classes
- [i6] They are heuristics applied with judgement, not compiler-checked rules

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1, i6: 1}
level: junior
bloom: remember
difficulty: 1
pool: interview
themes: [single-responsibility, open-closed, liskov-substitution]
```

</details>

## `srp-smells` Signs of more than one responsibility

You review a payment module. Which of these observations point to a Single Responsibility problem? Select all that apply.

- (a) The pull request that changes the wording of the customer receipt also edits the fee calculation in the same class.
- (b) `PaymentService` has a constructor with eleven parameters.
- (c) `CardFeeRules` has twelve methods, and all of them implement the card pricing rules that the finance team owns.
- (d) One class builds the SQL for the payments table and also formats the HTML of the receipt.

<details>
<summary>Answer</summary>

- (a) ✅ The receipt wording and the fee rules are requested by different groups (support and finance); a class that answers to both has more than one reason to change.[^martin-srp-2014]
- (b) ✅ The Spring reference calls a large number of constructor arguments a bad code smell, implying that the class likely has too many responsibilities.[^spring-di]
- (c) ❌ SRP counts reasons to change, not methods: twelve methods that change only when finance changes card pricing are one responsibility. Martin's `Modem` example shows the reverse: four methods, two responsibilities.[^martin-srp-ppp]
- (d) ✅ Storage and presentation change for different reasons; Martin: "This is the reason we do not put SQL in JSPs."[^martin-srp-2014]

```yaml
type: multi
answer: [a, b, d]
scoring: partial
points: 3
level: middle
bloom: analyze
difficulty: 2
themes: [single-responsibility]
```

</details>

## `ocp-switch` The same switch in three places

A fee service has three methods, `feeCents`, `limitCents` and `statementLabel`, and each one starts with `switch (payment.method())` over `"CARD"`, `"BANK_TRANSFER"` and `"INSTANT"`. A fourth method, `"WALLET"`, is coming next quarter, and more are expected. Which design change follows the open-closed principle as Martin describes it?

- (a) Add `case "WALLET"` to each of the three switches, and add a test for each.
- (b) Introduce an interface with `feeCents`, `limitCents` and `statementLabel`, write one implementation per payment method, and choose the implementation for a payment in one place.
- (c) Add a `default` branch that throws `IllegalArgumentException` to each switch, so a missing case is reported.
- (d) Move the three switches into one static utility class so that they are next to each other.

<details>
<summary>Answer</summary>

- (a) ❌ This is the pattern Martin's OCP paper describes as the problem: every new kind means finding and modifying every switch over the type code.[^martin-ocp-1996]
- (b) ✅ The services then depend on a fixed abstraction and are extended by new implementations; the choice of implementation stays in one place, as in Fowler's *Replace Type Code with Subclasses*, whose result keeps a single `switch` in a factory.[^martin-ocp-1996][^fowler-rcwp][^fowler-rtcws]
- (c) ❌ A `default` that throws reports a forgotten case at run time, but each new method still requires editing all three switches.[^martin-ocp-1996]
- (d) ❌ Moving the switches changes where they are, not how many must be edited for each new payment method.[^martin-ocp-1996]

```yaml
type: single
answer: b
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [open-closed]
```

</details>

## `capped-wallet` What does a capped wallet do to its callers?

```java
public class Main {
    static class Wallet {
        long balance;
        void deposit(long cents) { balance += cents; }
    }

    static class CappedWallet extends Wallet {
        @Override void deposit(long cents) { balance = Math.min(balance + cents, 1_000); }
    }

    static String topUp(Wallet w, long cents) {
        long before = w.balance;
        w.deposit(cents);
        long added = w.balance - before;
        return added == cents ? "ok" : "lost " + (cents - added);
    }

    public static void main(String[] args) {
        System.out.println(topUp(new Wallet(), 700));
        Wallet capped = new CappedWallet();
        System.out.println(topUp(capped, 700));
        System.out.println(topUp(capped, 700));
    }
}
```

What does this program print?

<details>
<summary>Answer</summary>

**Answer:**

```text
ok
ok
lost 400
```

The first deposit into the capped wallet raises the balance from 0 to 700. The second would reach 1,400, but `Math.min` keeps it at 1,000, so only 300 of the 700 cents arrive. `topUp` relied on `Wallet.deposit`'s postcondition (the balance grows by exactly the amount); `CappedWallet` weakens it, which Liskov and Wing's postcondition rule forbids. The compiler cannot see this: the signature is the same.[^liskov-wing][^martin-lsp]

```yaml
type: output
answer: |
  ok
  ok
  lost 400
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [liskov-substitution]
```

</details>

## `lsp-precondition` A stricter override

`Account.withdraw(long cents)` is documented to accept any amount from 1 cent up to the balance. A new subclass `PremiumAccount` overrides it and throws `IllegalArgumentException` for amounts below 100 cents. Code written for `Account` withdraws a 50-cent fee. How does this relate to the Liskov substitution principle?

- (a) It is fine: `IllegalArgumentException` is unchecked, so the overriding rules allow it.
- (b) It breaks LSP: the override strengthens the precondition, so a call that is valid for `Account` fails for `PremiumAccount`.
- (c) It breaks LSP because the override strengthens the postcondition.
- (d) It is fine: `PremiumAccount` still has every method of `Account`, so it is a subtype.

<details>
<summary>Answer</summary>

- (a) ❌ The compiler does accept it, because only checked exceptions are restricted when overriding,[^jls-8-4-8-3] but LSP is about behaviour, not about what compiles.[^liskov-wing]
- (b) ✅ Liskov and Wing's precondition rule says the subtype method must be callable at least in every state the supertype method allows; Meyer's rule, quoted by Martin, allows only a weaker precondition in an override.[^liskov-wing][^martin-lsp]
- (c) ❌ A stronger postcondition is allowed: the subtype may guarantee more. The problem here is what the method accepts, which is the precondition.[^liskov-wing][^martin-lsp]
- (d) ❌ Having the same methods is the signature part of subtyping; Liskov and Wing require the behaviour to be preserved as well.[^liskov-wing]

```yaml
type: single
answer: b
points: 2
level: middle
bloom: analyze
difficulty: 2
themes: [liskov-substitution]
```

</details>

## `fat-provider` A provider that cannot refund

```java
interface PaymentProvider {
    String charge(String cardToken, long amountCents);
    void refund(String chargeId, long amountCents);
    void payout(String iban, long amountCents);
}
```

`VoucherProvider` implements `PaymentProvider` and throws `UnsupportedOperationException` from `refund` and `payout`. `RefundService` takes a `PaymentProvider` and calls only `refund`. Its unit test needs a fake with all three methods. Which change addresses the cause?

- (a) Split the interface by client: for example `Charges`, `Refunds` and `Payouts`; `RefundService` takes `Refunds`, and `VoucherProvider` implements only `Charges`.
- (b) Keep the interface and turn `refund` and `payout` into default methods that throw `UnsupportedOperationException`.
- (c) Add `boolean supportsRefunds()` to `PaymentProvider` and check it in `RefundService` before calling `refund`.
- (d) Declare `VoucherProvider` abstract so that it does not have to implement `refund` and `payout`.

<details>
<summary>Answer</summary>

- (a) ✅ Each client then depends only on the methods it uses, which is ISP; a voucher provider can no longer be passed where refunds are needed, and the test fake has one method.[^martin-isp] One class can still implement several of the interfaces.[^jls-8-1-5]
- (b) ❌ Default methods remove the boilerplate but keep the fat interface: `RefundService` still accepts a provider that cannot refund, and fails at run time.[^martin-isp]
- (c) ❌ A capability flag keeps every client depending on the whole interface and moves the check to run time in every caller.[^martin-isp]
- (d) ❌ An abstract class cannot be instantiated, so there would be no voucher provider to use at all.[^jls-8-1-1-1]

```yaml
type: single
answer: a
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [interface-segregation]
```

</details>

## `dip-review` A service that builds its own ledger

<!-- snippet -->
```java
final class TransferService {
    private final JdbcLedger ledger = new JdbcLedger(DataSources.production());

    void transfer(String from, String to, long cents) {
        ledger.insertRow("LEDGER_ENTRY", from, -cents);
        ledger.insertRow("LEDGER_ENTRY", to, cents);
    }
}
```

Which change applies the dependency inversion principle?

- (a) Add a constructor `TransferService(JdbcLedger ledger)` and create the `JdbcLedger` in `main`.
- (b) Declare an interface `Ledger` with `post(String account, long deltaCents)` next to `TransferService`, take it as a constructor parameter, let `JdbcLedger` implement it, and create the `JdbcLedger` in `main`.
- (c) Make `JdbcLedger` a singleton with a static `instance()` method and call it from `transfer`.
- (d) Extract an interface `JdbcLedgerApi` with `insertRow(String table, String account, long delta)` and inject it.

<details>
<summary>Answer</summary>

- (a) ❌ This is constructor injection, but the policy still depends on a concrete low-level class; DIP asks that both depend on an abstraction.[^martin-dip][^fowler-injection]
- (b) ✅ The high-level policy now depends on an abstraction named in its own terms, the detail implements it, and the concrete class is mentioned only in `main`, the place Martin suggests for it.[^martin-dip][^martin-di-inversion]
- (c) ❌ A static singleton keeps the hard dependency on `JdbcLedger`, only hidden behind a global.[^martin-dip]
- (d) ❌ An abstraction with a table name in its method mirrors the database detail; DIP's second part says abstractions should not depend upon details.[^martin-dip]

```yaml
type: single
answer: b
points: 3
level: middle
bloom: analyze
difficulty: 3
themes: [dependency-inversion, dependency-injection]
```

</details>

## `explain-lsp` Explain the Liskov substitution principle

An interviewer asks: "Explain the Liskov substitution principle. What do preconditions and postconditions have to do with it? Give an example of a violation." Answer as you would in the interview.

<details>
<summary>Answer</summary>

**Model answer:** Code written against a supertype must work with any subtype without knowing which one it got; Liskov and Wing define subtyping by behaviour, so that every property provable about supertype objects holds for subtype objects.[^liskov-wing] Type checking is not enough: same signatures do not mean same behaviour.[^liskov-wing] For each overriding method, the precondition may only be weakened (it accepts at least what the parent accepts), the postcondition may only be strengthened (it guarantees at least what the parent guarantees), and it may not signal new exceptions.[^liskov-wing][^martin-lsp] The classic example is `Square extends Rectangle`: setting a square's width also changes its height, so a client that sets width and height independently and checks the area fails.[^martin-lsp] In a ledger, a `TermDeposit` whose `withdraw` always throws breaks code written for `Account`. The fix is to change the hierarchy so the subtype does not claim an operation it cannot perform.

- [i1] A subtype must be usable through the supertype without the client noticing (behavioural subtyping)
- [i2] Signatures and type checking are not enough; behaviour must be preserved
- [i3] The precondition of an override may not be stronger
- [i4] The postcondition of an override may not be weaker, and no new exceptions
- [i5] A concrete violation, such as Square/Rectangle or an override that throws `UnsupportedOperationException`, and the fix of changing the hierarchy

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: middle
bloom: understand
difficulty: 2
pool: interview
themes: [liskov-substitution]
```

</details>

## `sealed-or-open` Ledger entries and reports

A ledger team owns six kinds of ledger entry (debit, credit, reversal, fee, interest, adjustment). The kinds have not changed for two years, but the team adds a new report or calculation over all entries almost every month. Nobody outside the team creates entry kinds. The service runs on Java 21. Which design fits best?

- (a) A sealed interface with one record per kind, and each report as a method with a `switch` over the entry that has no `default` branch.
- (b) A sealed interface with one record per kind, and each report as a `switch` with a `default` branch that returns zero, so new kinds never break the build.
- (c) An open interface `LedgerEntry` with one abstract method per report, implemented by each entry class.
- (d) A `String type` field on one `LedgerEntry` class and `if`/`else` chains on it in every report.

<details>
<summary>Answer</summary>

- (a) ✅ The frequent change is a new operation, which is one new method and no change to any type; the rare change, a new kind, makes the compiler flag every switch that does not handle it, because a switch covering all permitted subtypes is exhaustive.[^jls-14-11-1-1][^goetz-dop][^jep-441] On JDK 17 the pattern switch is a preview feature; it is final since Java 21.[^jep-406][^jep-441]
- (b) ❌ JEP 441 calls a match-all clause in this situation "pernicious": a new kind would be discovered only at run time, here as silently wrong report totals.[^jep-441]
- (c) ❌ This makes the rare change cheap and the frequent one expensive: every new report adds an abstract method that each of the six classes must implement.[^jls-8-1-5]
- (d) ❌ Type codes with conditional chains are the design Martin's OCP paper criticizes, and nothing checks that every report handles every kind.[^martin-ocp-1996]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: evaluate
difficulty: 3
themes: [sealed-types, open-closed, design-trade-offs]
```

</details>

## `tolist-incident` A clean-up that broke a batch job

A pull request titled "Use Stream.toList()" replaced `.collect(Collectors.toList())` with `.toList()` in twenty places. It compiled, the unit tests passed, and it was deployed. That night the settlement batch, running on JDK 17, fails:

```text
java.lang.UnsupportedOperationException
    at java.base/java.util.ImmutableCollections.uoe(ImmutableCollections.java:142)
    at java.base/java.util.ImmutableCollections$AbstractImmutableCollection.add(ImmutableCollections.java:147)
    at com.example.settlement.FeeLines.appendFee(FeeLines.java:31)
```

What is the most likely cause?

- (a) `Stream.toList()` returns a list whose mutators always throw; `appendFee` adds to a list that came from one of the changed calls, and `Collectors.toList()` never promised a modifiable list either.
- (b) `Stream.toList()` is lazy, and the list is evaluated only when `appendFee` touches it, after the stream was closed.
- (c) `Stream.toList()` rejects `null` elements, and the fee being added was `null`.
- (d) The JIT compiler inlined `appendFee` differently after the deployment.

<details>
<summary>Answer</summary>

- (a) ✅ `Stream.toList()` returns an unmodifiable list: "calls to any mutator method will always cause `UnsupportedOperationException` to be thrown".[^api-stream] `Collectors.toList()` gives "no guarantees on the type, mutability, serializability, or thread-safety" of its list,[^api-collectors] so the old code relied on unspecified behaviour. The `List` type allows this, because `add` is an optional operation.[^api-list] The fix is to create a modifiable list where it is needed, for example with `Collectors.toCollection(ArrayList::new)`.[^api-stream]
- (b) ❌ `toList()` is a terminal operation; the list holds the elements when it returns.[^api-stream]
- (c) ❌ A rejected `null` would be a `NullPointerException`, and the stack trace shows `add` throwing `UnsupportedOperationException`. The disallowed-`null` rule belongs to `List.of` and `Collectors.toUnmodifiableList()`.[^api-list][^api-collectors]
- (d) ❌ JIT compilation does not change which exception a method throws; the trace shows an unsupported `add` on an immutable collection.[^api-stream]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 3
themes: [unmodifiable-collections, liskov-substitution]
```

</details>

## `list-of-lsp` Is List.of an LSP violation?

`List.of(1, 2).add(3)` throws `UnsupportedOperationException`. A colleague says this proves the JDK violates the Liskov substitution principle. Which assessment is accurate?

- (a) It is a clear violation; any override that throws `UnsupportedOperationException` breaks LSP, so the JDK made a mistake.
- (b) It does not violate the `List` contract, because `List.add` is documented as an optional operation; the JDK chose a weaker contract over many more interfaces, and the cost is that callers cannot rely on `add`.
- (c) It cannot violate LSP, because `UnsupportedOperationException` is unchecked and LSP only concerns checked exceptions.
- (d) It was a violation until Java 21, which split `List` into separate modifiable and unmodifiable interfaces.

<details>
<summary>Answer</summary>

- (a) ❌ Whether throwing violates LSP depends on the supertype's contract; `Collection` specifies that implementations that do not support an optional operation throw `UnsupportedOperationException`.[^api-collection][^api-list]
- (b) ✅ `List.add` is marked "(optional operation)", and `List.of` lists are specified as unmodifiable.[^api-list] The Collections API Design FAQ explains the choice: modelling modifiability in the type hierarchy would need "twenty or so interfaces and five iterators", so the designers chose a very small set of interfaces that can throw a runtime exception.[^collections-faq]
- (c) ❌ LSP is about behaviour that clients rely on, including any exception; Liskov and Wing's exception rule covers all exceptions a method signals.[^liskov-wing]
- (d) ❌ The Java 21 `List` documentation still describes `add` as an optional operation and `List.of` lists as unmodifiable.[^api-list]

```yaml
type: single
answer: b
points: 2
level: senior
bloom: evaluate
difficulty: 3
themes: [liskov-substitution, unmodifiable-collections, api-design]
```

</details>

## `dip-di-ioc` Principle, technique, container

Which statements are true? Select all that apply.

- (a) You can apply the dependency inversion principle without any framework, by passing implementations to constructors in `main`.
- (b) Injecting a concrete `JdbcLedger` through a constructor is dependency injection, but the policy still depends on a low-level detail.
- (c) Dependency inversion requires an IoC container, because only a container can create the objects that implement the abstractions.
- (d) Fowler chose the name "dependency injection" because he found "inversion of control" too generic a term.

<details>
<summary>Answer</summary>

- (a) ✅ Martin wires concrete classes in `main` and argues for keeping frameworks at arm's length from the main body of the code.[^martin-di-inversion]
- (b) ✅ Injection is a way of supplying dependencies; DIP is about what they are: abstractions, not details.[^fowler-injection][^martin-dip]
- (c) ❌ A container automates the injection, but the lesson's `Transfers` example and Martin's own examples create the objects with `new` in `main`.[^martin-di-inversion][^spring-di]
- (d) ✅ Fowler: "Inversion of Control is too generic a term, and thus people find it confusing", so he settled on Dependency Injection.[^fowler-injection]

```yaml
type: multi
answer: [a, b, d]
scoring: partial
points: 2
level: senior
bloom: understand
difficulty: 2
themes: [dependency-injection, dependency-inversion]
```

</details>

## `interface-per-class` An interface for every service

A team lead proposes a rule: "Every service class gets an interface (`FeeService` and `FeeServiceImpl`), so that we can mock it in tests." Most services have one implementation. What is the best-supported response?

- (a) Agree: Mockito can create mocks only for interfaces, so without the rule the services cannot be replaced by test doubles in unit tests.
- (b) Agree: the dependency inversion principle requires a separate interface for every class, whether or not anything else implements it.
- (c) Disagree with the blanket rule: Mockito can mock concrete classes, an interface without a second implementation is extra effort to keep in sync, and an interface can be extracted when a second implementation or a port is needed.
- (d) Disagree: calls through interfaces are much slower than calls on classes in HotSpot, so service classes should never have interfaces.

<details>
<summary>Answer</summary>

- (a) ❌ Mockito's documentation says you "can mock concrete classes, not just interfaces", and since Mockito 5 final classes too.[^mockito-api]
- (b) ❌ DIP asks that high-level policy and details depend on abstractions; it does not ask for a twin interface for every class, which Fowler calls extra effort when there are no multiple implementations.[^martin-dip][^fowler-iip]
- (c) ✅ This combines the facts: mocking does not need interfaces,[^mockito-api] Fowler's objection to interface-implementation pairs,[^fowler-iip] and Yagni, which applies to presumptive features but not to refactorings such as extracting an interface later.[^fowler-yagni]
- (d) ❌ HotSpot optimizes monomorphic interface calls like virtual calls ([Interfaces and abstract classes](../interfaces-and-abstract-classes/)); speed is not the argument against the rule, and "never" is not supported.[^hotspot-icalls]

```yaml
type: single
answer: c
points: 2
level: senior
bloom: evaluate
difficulty: 2
themes: [design-trade-offs, interfaces]
```

</details>

## `critique-processor` Critique a payment processor

An interviewer shows you this class and asks: "What would you change, what would you leave as it is, and why?"

<!-- snippet -->
```java
public class PaymentProcessor {
    private final DataSource db = DataSources.production();
    private final HttpClient http = HttpClient.newHttpClient();

    public Receipt process(Payment p) {
        long fee = switch (p.method()) {
            case "CARD" -> p.amount() * 150 / 10_000;
            case "BANK_TRANSFER" -> 25;
            default -> throw new IllegalArgumentException(p.method());
        };
        // ... 80 lines: call the acquirer over http, insert rows with JDBC,
        // build an HTML receipt, send an email
        return receipt;
    }
}
```

<details>
<summary>Answer</summary>

**Model answer:** The class answers to several groups: pricing (finance), the acquirer integration, storage, and receipt layout and e-mail (support); each is a separate reason to change, so I would split along those lines and keep `process` as a thin coordinator.[^martin-srp-2014] It creates its own `DataSource` and `HttpClient`, so the payment rules cannot run without production infrastructure; I would give it constructor parameters typed as small interfaces it owns, such as `Acquirer`, `Ledger` and `ReceiptSender`, and create the real implementations in `main` or let a container do it.[^martin-dip][^martin-di-inversion][^fowler-injection] The fee `switch` on a type code is fine while there are two methods and it appears once; if new methods keep coming, or the same switch appears in other places, I would replace it with one fee policy per method, selected in one place.[^martin-ocp-1996][^fowler-rcwp] The new interfaces should each serve one client, not mirror one vendor's API.[^martin-isp] I would not add abstractions for changes nobody expects, and I would say what each change costs: more types and indirection.[^fowler-yagni][^fowler-iip]

- [i1] Names the separate reasons to change (pricing, acquirer, storage, receipts) and splits by them (SRP)
- [i2] Replaces the hard-coded `DataSource` and `HttpClient` with injected abstractions owned by the policy, wired in `main` or a container (DIP)
- [i3] Judges the `switch`: acceptable if it is single and stable, replaced by implementations if kinds keep coming or it repeats (OCP, strategic closure)
- [i4] Keeps the new interfaces small and shaped by their clients (ISP)
- [i5] States the costs and avoids speculative abstractions (Yagni)

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: senior
bloom: evaluate
difficulty: 3
pool: interview
themes: [single-responsibility, dependency-inversion, design-trade-offs]
```

</details>

[^martin-ood]: [Robert C. Martin, The Principles of OOD (archived 2015)](https://web.archive.org/web/20151122035331/http://butunclebob.com/ArticleS.UncleBob.PrinciplesOfOod)
[^martin-solid-start]: [Robert C. Martin, Getting a SOLID start (2009, archived)](https://web.archive.org/web/20260921230109/https://sites.google.com/site/unclebobconsultingllc/getting-a-solid-start)
[^martin-srp-ppp]: [Robert C. Martin, SRP: The Single Responsibility Principle (chapter 9 of Agile Software Development: Principles, Patterns, and Practices)](https://web.archive.org/web/20151122035331/http://www.objectmentor.com/resources/articles/srp.pdf)
[^martin-srp-2014]: [Robert C. Martin, The Single Responsibility Principle (Clean Coder Blog, 2014)](https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html)
[^martin-ocp-1996]: [Robert C. Martin, The Open-Closed Principle, "The Shape Abstraction" and "Strategic Closure"](https://web.archive.org/web/20101223150909/http://www.objectmentor.com/resources/articles/ocp.pdf)
[^martin-lsp]: [Robert C. Martin, The Liskov Substitution Principle, "Square and Rectangle" and "Design by Contract"](https://web.archive.org/web/20151122035331/http://www.objectmentor.com/resources/articles/lsp.pdf)
[^liskov-wing]: [Barbara Liskov and Jeannette Wing, A Behavioral Notion of Subtyping, ACM TOPLAS 16(6), 1994: §1 and §5.2](https://www.cs.cmu.edu/~wing/publications/LiskovWing94.pdf)
[^martin-isp]: [Robert C. Martin, The Interface Segregation Principle (1996)](https://web.archive.org/web/20151122035331/http://www.objectmentor.com/resources/articles/isp.pdf)
[^martin-dip]: [Robert C. Martin, The Dependency Inversion Principle](https://web.archive.org/web/2015/http://www.objectmentor.com/resources/articles/dip.pdf)
[^martin-di-inversion]: [Robert C. Martin, Dependency Injection Inversion (2010, archived)](https://web.archive.org/web/20261014122905/https://sites.google.com/site/unclebobconsultingllc/blogs-by-robert-martin/dependency-injection-inversion)
[^fowler-injection]: [Martin Fowler, Inversion of Control Containers and the Dependency Injection pattern (2004)](https://martinfowler.com/articles/injection.html)
[^fowler-yagni]: [Martin Fowler, Yagni (bliki, 2015)](https://martinfowler.com/bliki/Yagni.html)
[^fowler-iip]: [Martin Fowler, InterfaceImplementationPair (bliki, 2005)](https://martinfowler.com/bliki/InterfaceImplementationPair.html)
[^fowler-rcwp]: [Martin Fowler, Refactoring catalog: Replace Conditional with Polymorphism](https://refactoring.com/catalog/replaceConditionalWithPolymorphism.html)
[^fowler-rtcws]: [Martin Fowler, Refactoring catalog: Replace Type Code with Subclasses](https://refactoring.com/catalog/replaceTypeCodeWithSubclasses.html)
[^goetz-dop]: [Brian Goetz, Data Oriented Programming in Java (InfoQ, 2022)](https://www.infoq.com/articles/data-oriented-programming-java/)
[^spring-di]: [Spring Framework Reference: Dependency Injection](https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html)
[^mockito-api]: [Mockito 5 API, class Mockito: §2 and §39](https://javadoc.io/static/org.mockito/mockito-core/5.24.0/org.mockito/org/mockito/Mockito.html)
[^api-collection]: [Collection (Java SE 21 API): class description, "Unmodifiable Collections"](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html)
[^api-list]: [List (Java SE 21 API): "Unmodifiable Lists" and add(E)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html)
[^api-stream]: [Stream.toList() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#toList())
[^api-collectors]: [Collectors.toList() and toUnmodifiableList() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#toList())
[^collections-faq]: [Java Collections API Design FAQ (JDK 8 documentation), question 1](https://docs.oracle.com/javase/8/docs/technotes/guides/collections/designfaq.html)
[^jls-8-1-1-1]: [Java Language Specification, Java SE 21, §8.1.1.1 `abstract` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.1)
[^jls-8-1-5]: [Java Language Specification, Java SE 21, §8.1.5 Superinterfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.5)
[^jls-8-4-8-3]: [Java Language Specification, Java SE 21, §8.4.8.3 Requirements in Overriding and Hiding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.3)
[^jls-9-6-4-4]: [Java Language Specification, Java SE 21, §9.6.4.4 `@Override`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6.4.4)
[^jls-14-11-1-1]: [Java Language Specification, Java SE 21, §14.11.1.1 Exhaustive Switch Blocks](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.11.1.1)
[^jep-406]: [JEP 406: Pattern Matching for switch (Preview), JDK 17](https://openjdk.org/jeps/406)
[^jep-441]: [JEP 441: Pattern Matching for switch (JDK 21)](https://openjdk.org/jeps/441)
[^hotspot-icalls]: [OpenJDK HotSpot Wiki: InterfaceCalls](https://wiki.openjdk.org/display/HotSpot/InterfaceCalls)
