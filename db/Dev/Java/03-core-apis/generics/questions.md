---
topic: java.core-apis.generics
lang: en
schema: 1
verification:
  status: verified
  checked_at: 2026-10-30
  checked_by: [verify-content]
---

# Questions: Generics

> Answer each question before you open **Answer**. The questions go from junior to senior level, like the lesson.

## `raw-list-failure` Where does the raw list fail?

A legacy report builder uses a raw list:

```java
List paymentIds = new ArrayList();
paymentIds.add("P-1");
paymentIds.add(42);
for (Object element : paymentIds) {
    String id = (String) element;
    System.out.println(id);
}
```

What happens when you compile and run it?

- (a) javac rejects `paymentIds.add(42)`, because the list was meant for strings
- (b) It compiles with an unchecked note, prints `P-1`, then throws `ClassCastException` at the cast
- (c) It compiles and prints `P-1` and `42`, because `println` accepts any object
- (d) It compiles, and `add(42)` throws `ClassCastException` because 42 is not a `String`

<details>
<summary>Answer</summary>

- (a) ❌ A raw `List` has no element type for the compiler to check: `add` takes an `Object`, so `42` is accepted. Only a parameterized type such as `List<String>` turns this into a compile-time error.[^tut-raw][^tut-why]
- (b) ✅ Raw types compile with an unchecked warning (by default a summary note). The list really holds an `Integer`, and the explicit cast to `String` fails when the loop reaches it.[^tut-raw]
- (c) ❌ The value is cast to `String` before it is printed, and an `Integer` is not a `String`.[^tut-why]
- (d) ❌ Nothing checks the element type at insertion: the run time does not know the list was meant for strings. The failure comes later, at the cast.[^tut-raw][^jls-4-12-2]

```yaml
type: single
answer: b
points: 2
level: junior
bloom: apply
difficulty: 1
themes: [raw-types, reference-casts]
```

</details>

## `diamond-meaning` What does the diamond do?

```java
Map<String, List<String>> paymentsByAccount = new HashMap<>();
```

What does the empty `<>` mean here?

- (a) The compiler infers the type arguments `<String, List<String>>` from the declared type of the variable
- (b) It creates a raw `HashMap`, and the compiler adds the type arguments at run time
- (c) It creates a `HashMap<Object, Object>`, which is then converted to the declared type
- (d) It is shorthand that needs `var` on the left-hand side, available since Java 10

<details>
<summary>Answer</summary>

- (a) ✅ With the diamond, the type arguments of the constructor call are inferred from the context, here the target type `Map<String, List<String>>`. It exists since Java SE 7.[^tut-types-diamond][^jls-15-9]
- (b) ❌ `new HashMap()` without `<>` would be the raw type, with an unchecked conversion warning. Type arguments are never added at run time: generics are checked at compile time and erased.[^tut-inference][^tut-erasure]
- (c) ❌ `HashMap<Object, Object>` is not convertible to `Map<String, List<String>>` (generic types are invariant); the inferred arguments are `String` and `List<String>`.[^tut-inheritance][^tut-inference]
- (d) ❌ The diamond exists since Java SE 7 and works with an explicitly typed variable, as here; it does not need `var`.[^tut-types-diamond]

```yaml
type: single
answer: a
points: 1
level: junior
bloom: understand
difficulty: 1
themes: [generic-types]
```

</details>

## `primitive-type-arguments` Which declarations compile?

Which of these declarations compile? Select all that apply.

- (a) `List<int> amounts = new ArrayList<>();`
- (b) `List<Integer> amounts = new ArrayList<>();`
- (c) `Map<String, long[]> balancesByAccount = new HashMap<>();`
- (d) `Optional<double> rate = Optional.empty();`

<details>
<summary>Answer</summary>

- (a) ❌ A type argument must be a reference type or a wildcard; `int` is a primitive type.[^jls-4-5-1][^tut-restrictions-primitives]
- (b) ✅ `Integer` is a reference type, and autoboxing converts `int` values to `Integer` when you add them.[^tut-restrictions-primitives]
- (c) ✅ `long[]` is an array type, and array types are reference types, so it can be a type argument.[^jls-4-3][^jls-4-5-1][^tut-types]
- (d) ❌ Same rule as (a): `double` is primitive; `Optional<Double>` would compile.[^jls-4-5-1]

```yaml
type: multi
answer: [b, c]
scoring: partial
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [generic-types, boxing]
```

</details>

## `explain-why-generics` Why generics?

An interviewer asks: "Why does Java have generics? What would you lose if you used raw `List` everywhere?" Answer as you would in the interview, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** Generics let a class or method take types as parameters, so `List<String>` tells the compiler what the list holds. The compiler then checks every `add` and every assignment, and a wrong type is a compile-time error instead of a `ClassCastException` at some later point at run time. Reads need no casts. With raw types you get the pre-generics behaviour: everything is an `Object`, you cast by hand, and the compiler only gives unchecked warnings. Generic code can also be written once for many types, like the collection classes.[^tut-why][^tut-raw]

Your answer covered:

- [i1] Type parameters let classes, interfaces and methods work with types given by the user of the code
- [i2] Type errors are caught at compile time instead of as a `ClassCastException` at run time
- [i3] No explicit casts when reading
- [i4] Raw types give `Object`s and only unchecked warnings; they exist for legacy code
- [i5] One generic implementation works for many element types

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: junior
bloom: understand
difficulty: 1
pool: interview
themes: [generic-types, raw-types]
```

</details>

## `invariance-assignments` Which assignments compile?

```java
List<Integer> fees = new ArrayList<>();
```

Which of these assignments compile? Select all that apply.

- (a) `List<Number> numbers = fees;`
- (b) `List<? extends Number> numbers = fees;`
- (c) `List<?> anything = fees;`
- (d) `List<Object> objects = fees;`
- (e) `Collection<Integer> collection = fees;`

<details>
<summary>Answer</summary>

- (a) ❌ Generic types are invariant: `List<Integer>` is not a subtype of `List<Number>`, although `Integer` is a subtype of `Number`. Otherwise you could add a `Double` to the list of `Integer`s through `numbers`.[^tut-inheritance]
- (b) ✅ `List<? extends Number>` accepts a list of `Number` or any of its subtypes.[^tut-upper][^tut-subtyping]
- (c) ✅ For any concrete type `A`, `List<A>` is a subtype of `List<?>`.[^tut-unbounded]
- (d) ❌ Same reason as (a): `List<Integer>` and `List<Object>` are unrelated types.[^tut-inheritance][^tut-unbounded]
- (e) ✅ Subtyping through the generic class works as long as the type argument stays the same: `List<Integer>` is a subtype of `Collection<Integer>`.[^tut-inheritance]

```yaml
type: multi
answer: [b, c, e]
scoring: partial
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [wildcards]
```

</details>

## `extends-wildcard-operations` What can you do with `? extends`?

```java
static void audit(List<? extends Number> amounts) {
    // which statements compile here?
}
```

Which statements compile inside `audit`? Select all that apply.

- (a) `amounts.add(10);`
- (b) `Number first = amounts.get(0);`
- (c) `amounts.add(null);`
- (d) `Integer first = amounts.get(0);`

<details>
<summary>Answer</summary>

- (a) ❌ The list could be a `List<Double>`, so the compiler cannot accept an `Integer`; javac reports `int cannot be converted to CAP#1`, the captured unknown type.[^tut-guidelines][^jls-5-1-10]
- (b) ✅ Whatever the element type is, it is a subtype of `Number`, so reading as `Number` is safe.[^tut-upper]
- (c) ✅ `null` belongs to every reference type, so it is the one value you can add.[^tut-guidelines]
- (d) ❌ The elements are only known to be `Number`s; the list could hold `Double`s.[^tut-upper]

```yaml
type: multi
answer: [b, c]
scoring: partial
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [wildcards]
```

</details>

## `move-entries-signature` Pick the signature

You write a utility that moves ledger entries from one list to another: it reads every element of `from` and adds it to `to`. Callers need to move a `List<CardEntry>` into a `List<LedgerEntry>`, where `CardEntry` extends `LedgerEntry`, and other similar combinations. Which signature accepts all of them and keeps the code type-safe?

- (a) `static <T> void moveAll(List<T> from, List<T> to)`
- (b) `static <T> void moveAll(List<? super T> from, List<? extends T> to)`
- (c) `static <T> void moveAll(List<? extends T> from, List<? super T> to)`
- (d) `static void moveAll(List<?> from, List<?> to)`

<details>
<summary>Answer</summary>

- (a) ❌ Both lists must have exactly the same element type, so `List<CardEntry>` and `List<LedgerEntry>` cannot be passed together: no single `T` is both.[^tut-inheritance]
- (b) ❌ The bounds are reversed: you could not add to a `List<? extends T>`, and you could read from a `List<? super T>` only as `Object`.[^tut-guidelines]
- (c) ✅ `from` produces `T`s and gets `extends`; `to` consumes them and gets `super`. This is the in/out rule (PECS), the shape of `Collections.copy(List<? super T> dest, List<? extends T> src)`.[^tut-guidelines][^collections-copy]
- (d) ❌ It accepts any lists, but the method cannot add the elements it read to `to`: `add` on a `List<?>` accepts only `null`, and nothing ties the two element types together.[^tut-unbounded]

```yaml
type: single
answer: c
points: 2
level: middle
bloom: apply
difficulty: 3
themes: [wildcards, api-design]
```

</details>

## `erasure-runtime-output` What does erasure leave at run time?

What does this program print?

```java
import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<String> ids = new ArrayList<>();
        List<Integer> amounts = new ArrayList<>();
        System.out.println(ids.getClass() == amounts.getClass());
        System.out.println(ids.getClass().getSimpleName());
        Object o = amounts;
        System.out.println(o instanceof List<?>);
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
true
ArrayList
true
```

All parameterizations of a generic class share one class at run time, so both lists have the class `ArrayList`.[^jls-8-1-2] `List<?>` is reifiable, so `instanceof List<?>` compiles and is true for any list; `instanceof List<String>` would not compile here.[^jls-4-7][^jls-15-20-2]

```yaml
type: output
answer: |
  true
  ArrayList
  true
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [type-erasure]
```

</details>

## `comparable-super-bound` Why `? super T` in the bound?

```java
class Payment implements Comparable<Payment> { /* compares by amount */ }
class CardPayment extends Payment { }

static <T extends Comparable<? super T>> T max(List<? extends T> items) { /* … */ }
```

`max(cardPayments)` with a `List<CardPayment>` compiles. With the bound `<T extends Comparable<T>>` and the parameter `List<T>`, it would not. Why?

- (a) `CardPayment` inherits `Comparable<Payment>` and is not a `Comparable<CardPayment>`; `? super T` accepts a type comparable to one of its supertypes
- (b) `Comparable<T>` cannot be used as a bound, because a bound must be a class, so the wildcard is required
- (c) `? super T` lets `max` compare a `CardPayment` with objects of unrelated types, such as `String`
- (d) Erasure removes `Comparable<T>` at run time, and `? super T` keeps the bound in the class file

<details>
<summary>Answer</summary>

- (a) ✅ The inherited `compareTo` makes `CardPayment` comparable to `Payment`. `T extends Comparable<T>` would need `T = CardPayment` for the list and `T = Payment` for the bound; `Comparable<? super T>` only needs `T` to be comparable to itself or a supertype.[^bracha-comparable][^collections-sort]
- (b) ❌ A bound can be an interface type; `<T extends Comparable<T>>` is legal, it is only too strict here.[^jls-4-4][^tut-bounded-methods]
- (c) ❌ `? super T` means `T` or a supertype of `T`, such as `Payment` or `Object`, not an unrelated type such as `String`.[^tut-lower]
- (d) ❌ Both bounds erase the same way, to `Comparable`; the wildcard changes compile-time checking only.[^jls-4-6]

```yaml
type: single
answer: a
points: 2
level: middle
bloom: analyze
difficulty: 3
themes: [generic-types, wildcards]
```

</details>

## `erasure-forbidden` What compiles in a generic class?

```java
public class Box<T> {
    // which members compile here?
}
```

Which members compile inside `Box<T>`? Select all that apply.

- (a) `List<T> items = new ArrayList<>();`
- (b) `T make() { return new T(); }`
- (c) `static T cached;`
- (d) `T first(List<? extends T> list) { return list.get(0); }`
- (e) `boolean holds(Object x) { return x instanceof T; }`

<details>
<summary>Answer</summary>

- (a) ✅ A type variable can be a type argument, and the diamond infers `ArrayList<T>`.[^tut-types][^tut-types-diamond]
- (b) ❌ You cannot create an instance of a type parameter; javac reports `unexpected type … found: type parameter T`. Pass a `Supplier<T>` or a `Class<T>` instead.[^tut-restrictions-new]
- (c) ❌ A class's type parameter cannot be used in a static context, and a static field declaration is one; all `Box<…>` share one class and one static field.[^jls-6-5-5-1][^jls-8-1-3][^tut-restrictions-static]
- (d) ✅ Every element of a `List<? extends T>` is a `T`, so it can be returned as `T`.[^tut-upper]
- (e) ❌ The run time does not know `T`, so the cast cannot be checked; javac 17 reports `Object cannot be safely cast to T`.[^jls-15-20-2][^jls-4-12-2]

```yaml
type: multi
answer: [a, d]
scoring: partial
points: 3
level: middle
bloom: analyze
difficulty: 3
themes: [type-erasure, generic-types]
```

</details>

## `explain-erasure-workarounds` Explain type erasure

An interviewer asks: "What is type erasure? Why can't you write `new T()` or `new T[10]` in Java, and what do you do instead?" Answer as you would in the interview, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** Generics are checked by the compiler and then erased: type parameters are replaced by their bounds (or `Object`), casts are inserted where values come out, and bridge methods are generated where needed. So `List<String>` and `List<Integer>` are the same class at run time, and an object does not know its type arguments. That is why `new T()` cannot work: the running code does not know which class to instantiate. Arrays check every store against their element type at run time, so an array creation needs a reifiable element type, and `T` or `List<String>` is not one. Instead you pass the information in: a `Supplier<T>` or a `Class<T>` token for objects, `Array.newInstance(type, n)` or `toArray(String[]::new)` for arrays, or you use a `List<T>` instead of an array. Erasure was chosen for migration compatibility with code written before generics.[^tut-erasure][^jls-8-1-2][^tut-restrictions-new][^jls-10-5][^jls-15-10-1][^array-newinstance][^jls-4-7]

Your answer covered:

- [i1] The compiler checks the types, then replaces type parameters by their bounds and inserts casts
- [i2] At run time all parameterizations share one class; objects do not know their type arguments
- [i3] `new T()` is impossible because the run time does not know `T`
- [i4] Generic array creation is forbidden because arrays check stores at run time and need a reifiable element type
- [i5] Workarounds: `Supplier<T>` or `Class<T>`, `Array.newInstance`, `toArray(IntFunction)`, or a `List`
- [i6] The reason for erasure: migration compatibility with pre-generics code

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1, i6: 1}
level: middle
bloom: understand
difficulty: 3
pool: interview
themes: [type-erasure]
```

</details>

## `heap-pollution-hunt` A ClassCastException without a cast

A reporting service fails now and then with:

```text
java.lang.ClassCastException: class java.lang.Integer cannot be cast to class java.lang.String
	at com.example.report.DailyReport.render(DailyReport.java:41)
```

Line 41 is `for (String paymentId : paymentIds) {`, where `paymentIds` is a `List<String>` that several modules fill, among them an old import module written with raw types. What is the most effective next step?

- (a) Wrap the loop body in `try`/`catch (ClassCastException e)` and skip the elements that fail
- (b) Create the shared list with `Collections.checkedList(new ArrayList<>(), String.class)`, so whichever module inserts an `Integer` fails at the insertion with its own stack trace
- (c) Run with the JIT turned off (`-Xint`): a `ClassCastException` on a line with no cast points at a JIT compiler bug
- (d) Replace `List<String>` with `List<Object>` and cast each element in the loop, so the error message shows the element

<details>
<summary>Answer</summary>

- (a) ❌ That hides the symptom and loses payments from the report; the polluted list stays polluted, and the module that writes wrong values is still unknown.[^jls-4-12-2]
- (b) ✅ This is heap pollution: a `List<String>` refers to a list with an `Integer` in it, which only an unchecked operation (such as a call on a raw type) or an unsafe array alias can cause. The failing line has the cast that erasure inserted; the bug is where the element was added. A checked view fails at the insertion, and the `Collections` documentation recommends exactly this for debugging.[^jls-4-12-2][^collections-checked]
- (c) ❌ The cast is real: the compiler inserts a `checkcast` where a `String` comes out of the list. Turning off the JIT changes nothing about the polluted list.[^tut-erasure]
- (d) ❌ The cast then fails in the same place for the same reason; nothing points at the module that inserted the `Integer`.[^jls-4-12-2]

```yaml
type: single
answer: b
points: 3
level: senior
bloom: analyze
difficulty: 3
themes: [heap-pollution, raw-types]
```

</details>

## `safevarargs-decision` Where is @SafeVarargs right?

A code review asks to add `@SafeVarargs` to these methods. On which ones is it both allowed and true? Select all that apply.

- (a) `static <T> List<T> listOf(T... items)` that copies the elements into a new `ArrayList` and returns the list
- (b) `static <T> T[] toArray(T... items)` that returns `items`
- (c) `public <T> void addAll(T... items)` in a non-final class, which adds the elements to a field
- (d) `private <T> void logAll(T... items)` that prints each element

<details>
<summary>Answer</summary>

- (a) ✅ The body only reads the array, which is the safe use the JLS describes; a static method may carry the annotation.[^jls-9-6-4-7]
- (b) ❌ Allowed, but false: the array escapes. When `toArray` is called from another generic method, the array is created there as `Object[]`, and a caller expecting `String[]` gets a `ClassCastException`.[^jls-15-12-4-2]
- (c) ❌ Not allowed: `@SafeVarargs` is a compile-time error on a variable arity method that is neither `static`, `final` nor `private`, because an override could break the promise.[^jls-9-6-4-7]
- (d) ✅ Private instance methods may carry it since Java 9, and reading the elements to print them is safe.[^jep213][^jls-9-6-4-7]

```yaml
type: multi
answer: [a, d]
scoring: partial
points: 3
level: senior
bloom: evaluate
difficulty: 3
themes: [heap-pollution, varargs]
```

</details>

## `generic-varargs-output` Where is the array created?

What does this program print?

```java
public class Main {
    static <T> T[] asArray(T... items) {
        return items;
    }

    static <T> T[] pair(T a, T b) {
        return asArray(a, b);
    }

    public static void main(String[] args) {
        String[] direct = asArray("EUR", "USD");
        System.out.println(direct.getClass().getSimpleName());
        Object[] viaPair = pair("EUR", "USD");
        System.out.println(viaPair.getClass().getSimpleName());
        try {
            String[] codes = pair("EUR", "USD");
            System.out.println(codes.length);
        } catch (ClassCastException e) {
            System.out.println("ClassCastException");
        }
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
String[]
Object[]
ClassCastException
```

The array for a varargs call is created at the call site, with the erasure of the parameter's element type. In `main`, `asArray("EUR", "USD")` creates a `String[]`. Inside `pair`, `T` is erased to `Object`, so that call creates an `Object[]`; javac warns about an "unchecked generic array creation" there. Assigning it to `String[]` in `main` runs the inserted cast, which fails.[^jls-15-12-4-2][^jls-4-12-2]

```yaml
type: output
answer: |
  String[]
  Object[]
  ClassCastException
points: 3
level: senior
bloom: analyze
difficulty: 4
themes: [heap-pollution, varargs]
```

</details>

## `bridge-in-stack-trace` A frame at the class declaration

A payment batch fails with:

```text
java.lang.ClassCastException: class java.lang.String cannot be cast to class com.example.Payment
	at com.example.ByAmount.compare(ByAmount.java:5)
	at com.example.LegacySorter.sort(LegacySorter.java:30)
```

Line 5 of `ByAmount.java` is `class ByAmount implements Comparator<Payment> {`; `compare(Payment a, Payment b)` starts on line 6. `LegacySorter` holds the comparator as a raw `Comparator`. What happened?

- (a) The JIT compiled `compare` wrongly, so the line number points at the class declaration
- (b) `compare(Payment, Payment)` has a bug in its first line, and javac reported the line before it
- (c) `ByAmount` violates the `Comparator` contract, and the sort detected it and threw the exception
- (d) The compiler-generated bridge `compare(Object, Object)` failed to cast a `String` passed through the raw `Comparator`

<details>
<summary>Answer</summary>

- (a) ❌ Nothing points at the JIT: the frame is a real, compiler-generated method, and the exception is a failed cast.[^tut-bridge]
- (b) ❌ The real `compare` was never entered; the failing frame belongs to another method with the same name.[^jls-15-12-4-5]
- (c) ❌ A sort that detects a contract violation may throw `IllegalArgumentException`. This message is a type error: a `String` was cast to `Payment`, which says nothing about the ordering.[^list-sort][^jls-15-12-4-5]
- (d) ✅ Implementing `Comparator<Payment>` makes javac generate a bridge `compare(Object, Object)` that casts both arguments to `Payment` and calls the real method; javac gives the bridge the line of the class declaration. A raw reference let a `String` reach it.[^tut-bridge][^jls-15-12-4-5][^method-isbridge]

```yaml
type: single
answer: d
points: 3
level: senior
bloom: analyze
difficulty: 3
themes: [bridge-methods, stack-traces]
```

</details>

## `type-token-for-list` Ask for a `List<Payment>`

An HTTP client in your codebase has `<T> T get(String url, Class<T> type)`, which builds the result object from JSON. A new endpoint returns a list of payments, and the caller needs a `List<Payment>` whose elements really are `Payment` objects. What is the right way to pass that type?

- (a) `client.get(url, List<Payment>.class)`
- (b) `client.get(url, List.class)`, because the mapper finds the element type from the JSON
- (c) Add an overload that takes a super type token, an anonymous subclass such as `new TypeRef<List<Payment>>() {}`, and read the type with `getGenericSuperclass()`
- (d) `client.get(url, (Class<List<Payment>>) (Class<?>) List.class)`, which keeps `Payment` in the token

<details>
<summary>Answer</summary>

- (a) ❌ It does not compile: a class literal names a class, and `List<Payment>` is not one.[^jls-15-8-2]
- (b) ❌ `List.class` is a `Class<List>`: it says nothing about the element type, so the client cannot know it should create `Payment` objects.[^jls-15-8-2][^jls-4-7]
- (c) ✅ The anonymous subclass declares `TypeRef<List<Payment>>` as its superclass; that declaration is kept in the class file, and `getGenericSuperclass()` returns it with its actual type arguments. Spring's `ParameterizedTypeReference` works this way.[^jvms-4-7-9][^class-getgenericsuperclass][^spring-ptr]
- (d) ❌ The double cast compiles with an unchecked warning, but the object is still `List.class`: a cast of a reference only checks the object at run time, it does not change it, so the token carries no element type.[^jls-15-16][^jls-15-8-2]

```yaml
type: single
answer: c
points: 3
level: senior
bloom: evaluate
difficulty: 4
themes: [type-tokens, type-erasure]
```

</details>

## `design-typed-ids` Typed IDs and generic money

In a payment service, accounts, payments and refunds all have `UUID` IDs, and a recent bug passed an account ID where a payment ID was expected. A colleague proposes `record Id<T>(UUID value)` used as `Id<Account>`, `Id<Payment>`, and also `Money<C>` with a currency type parameter. An interviewer asks you to evaluate both ideas. Answer, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** `Id<T>` makes the compiler reject swapped arguments: `Id<Account>` cannot be passed where `Id<Payment>` is expected. But the protection ends at compile time. After erasure every `Id<…>` is the same record class, and a record's `equals` compares components, so an `Id<Account>` and an `Id<Payment>` with the same UUID are equal and collide in a set or map of `Id<?>`. If that matters, use one record per entity (`AccountId`, `PaymentId`), at the cost of more small classes. `Money<C>` is a poor fit: the currency of an amount comes with the data at run time (`Currency.getInstance(code)`), a type parameter can only check currencies known at compile time, and erasure removes it at run time anyway. Keep the currency as a field and check it when amounts are combined.[^jls-8-1-2][^record-api][^currency-api]

Your answer covered:

- [i1] `Id<T>` turns swapped IDs into compile-time errors
- [i2] At run time all `Id<…>` are one class, so IDs of different entities with the same value are equal
- [i3] Separate ID types per entity give run-time distinction, at the cost of more classes
- [i4] A currency is run-time data, which a type parameter cannot check, and erasure removes it
- [i5] Money keeps the currency as a value and checks it when amounts are combined

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: senior
bloom: evaluate
difficulty: 4
pool: interview
themes: [api-design, type-erasure]
```

</details>

[^tut-why]: [The Java Tutorials: Why Use Generics?](https://docs.oracle.com/javase/tutorial/java/generics/why.html)
[^tut-types]: [The Java Tutorials: Generic Types](https://docs.oracle.com/javase/tutorial/java/generics/types.html)
[^tut-types-diamond]: [The Java Tutorials: Generic Types, The Diamond](https://docs.oracle.com/javase/tutorial/java/generics/types.html#diamond)
[^tut-raw]: [The Java Tutorials: Raw Types](https://docs.oracle.com/javase/tutorial/java/generics/rawTypes.html)
[^tut-bounded-methods]: [The Java Tutorials: Generic Methods and Bounded Type Parameters](https://docs.oracle.com/javase/tutorial/java/generics/boundedTypeParams.html)
[^tut-inheritance]: [The Java Tutorials: Generics, Inheritance, and Subtypes](https://docs.oracle.com/javase/tutorial/java/generics/inheritance.html)
[^tut-inference]: [The Java Tutorials: Type Inference](https://docs.oracle.com/javase/tutorial/java/generics/genTypeInference.html)
[^tut-upper]: [The Java Tutorials: Upper Bounded Wildcards](https://docs.oracle.com/javase/tutorial/java/generics/upperBounded.html)
[^tut-unbounded]: [The Java Tutorials: Unbounded Wildcards](https://docs.oracle.com/javase/tutorial/java/generics/unboundedWildcards.html)
[^tut-lower]: [The Java Tutorials: Lower Bounded Wildcards](https://docs.oracle.com/javase/tutorial/java/generics/lowerBounded.html)
[^tut-subtyping]: [The Java Tutorials: Wildcards and Subtyping](https://docs.oracle.com/javase/tutorial/java/generics/subtyping.html)
[^tut-guidelines]: [The Java Tutorials: Guidelines for Wildcard Use](https://docs.oracle.com/javase/tutorial/java/generics/wildcardGuidelines.html)
[^tut-erasure]: [The Java Tutorials: Type Erasure](https://docs.oracle.com/javase/tutorial/java/generics/erasure.html)
[^tut-bridge]: [The Java Tutorials: Effects of Type Erasure and Bridge Methods](https://docs.oracle.com/javase/tutorial/java/generics/bridgeMethods.html)
[^tut-restrictions-primitives]: [The Java Tutorials: Restrictions on Generics, Cannot Instantiate Generic Types with Primitive Types](https://docs.oracle.com/javase/tutorial/java/generics/restrictions.html#instantiate)
[^tut-restrictions-new]: [The Java Tutorials: Restrictions on Generics, Cannot Create Instances of Type Parameters](https://docs.oracle.com/javase/tutorial/java/generics/restrictions.html#createObjects)
[^tut-restrictions-static]: [The Java Tutorials: Restrictions on Generics, Cannot Declare Static Fields Whose Types are Type Parameters](https://docs.oracle.com/javase/tutorial/java/generics/restrictions.html#createStatic)
[^bracha-comparable]: [Gilad Bracha, Generics in the Java Programming Language, §9 More Fun with Wildcards (TreeSet and Collections.max)](https://www.oracle.com/technetwork/java/javase/generics-tutorial-159168.pdf)
[^jls-4-3]: [Java Language Specification, Java SE 21, §4.3 Reference Types and Values](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.3)
[^jls-15-16]: [Java Language Specification, Java SE 21, §15.16 Cast Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.16)
[^list-sort]: [List.sort (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#sort(java.util.Comparator))
[^jls-4-4]: [Java Language Specification, Java SE 21, §4.4 Type Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.4)
[^jls-4-5-1]: [Java Language Specification, Java SE 21, §4.5.1 Type Arguments of Parameterized Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.5.1)
[^jls-4-6]: [Java Language Specification, Java SE 21, §4.6 Type Erasure](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.6)
[^jls-4-7]: [Java Language Specification, Java SE 21, §4.7 Reifiable Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.7)
[^jls-4-12-2]: [Java Language Specification, Java SE 21, §4.12.2 Variables of Reference Type (heap pollution)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.2)
[^jls-5-1-10]: [Java Language Specification, Java SE 21, §5.1.10 Capture Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.10)
[^jls-6-5-5-1]: [Java Language Specification, Java SE 21, §6.5.5.1 Simple Type Names](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.5.5.1)
[^jls-8-1-2]: [Java Language Specification, Java SE 21, §8.1.2 Generic Classes and Type Parameters](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.2)
[^jls-8-1-3]: [Java Language Specification, Java SE 21, §8.1.3 Inner Classes and Enclosing Instances (static context)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.3)
[^jls-9-6-4-7]: [Java Language Specification, Java SE 21, §9.6.4.7 @SafeVarargs](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6.4.7)
[^jls-10-5]: [Java Language Specification, Java SE 21, §10.5 Array Store Exception](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.5)
[^jls-15-8-2]: [Java Language Specification, Java SE 21, §15.8.2 Class Literals](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.8.2)
[^jls-15-9]: [Java Language Specification, Java SE 21, §15.9 Class Instance Creation Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.9)
[^jls-15-10-1]: [Java Language Specification, Java SE 21, §15.10.1 Array Creation Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.10.1)
[^jls-15-12-4-2]: [Java Language Specification, Java SE 21, §15.12.4.2 Evaluate Arguments](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.2)
[^jls-15-12-4-5]: [Java Language Specification, Java SE 21, §15.12.4.5 Create Frame, Synchronize, Transfer Control (bridge methods)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.5)
[^jls-15-20-2]: [Java Language Specification, Java SE 21, §15.20.2 The instanceof Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.20.2)
[^jvms-4-7-9]: [Java Virtual Machine Specification, Java SE 21, §4.7.9 The Signature Attribute](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html#jvms-4.7.9)
[^collections-copy]: [Collections.copy (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#copy(java.util.List,java.util.List))
[^collections-sort]: [Collections.sort (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#sort(java.util.List))
[^collections-checked]: [Collections.checkedCollection and checkedList (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#checkedCollection(java.util.Collection,java.lang.Class))
[^array-newinstance]: [Array.newInstance (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Array.html#newInstance(java.lang.Class,int))
[^class-getgenericsuperclass]: [Class.getGenericSuperclass (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html#getGenericSuperclass())
[^method-isbridge]: [Method.isBridge (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Method.html#isBridge())
[^record-api]: [Record (Java SE 21 API): equals](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#equals(java.lang.Object))
[^currency-api]: [Currency (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Currency.html)
[^jep213]: [JEP 213: Milling Project Coin (JDK 9): @SafeVarargs on private instance methods](https://openjdk.org/jeps/213)
[^spring-ptr]: [Spring Framework API: ParameterizedTypeReference](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/ParameterizedTypeReference.html)
