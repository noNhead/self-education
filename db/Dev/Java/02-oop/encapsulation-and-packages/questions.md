---
topic: java.oop.encapsulation-and-packages
lang: en
schema: 1
verification:
  status: verified
  checked_at: 2026-10-27
  checked_by: [verify-content]
---

# Questions: Encapsulation, packages and access modifiers

> Answer each question before you open **Answer**. The questions go from junior to senior level, like the lesson.

## `same-package-access` What can a class in the same package call?

<!-- snippet -->
```java
package com.bank.ledger;

public class Ledger {
    public void post() { }
    protected void reverse() { }
    void rebuildIndex() { }
    private void compact() { }
}
```

Class `Audit` is declared in the same package, `com.bank.ledger`, and is not a subclass of `Ledger`. Which methods can code in `Audit` call on a `Ledger` object? Select all that apply.

- (a) `post()`
- (b) `reverse()`
- (c) `rebuildIndex()`
- (d) `compact()`

<details>
<summary>Answer</summary>

- (a) ✅ A `public` member is accessible from any code that can access the class.[^jls-6-6-1]
- (b) ✅ `protected` access includes every class in the package of the declaring class, subclass or not; the subclass rule only matters outside the package.[^jls-6-6-1][^tut-access]
- (c) ✅ No modifier means package access: every class in `com.bank.ledger` can use it. It does not mean `private`.[^jls-6-6-1]
- (d) ❌ A `private` member is accessible only inside the body of the top-level class that declares it, here `Ledger`.[^jls-6-6-1]

```yaml
type: multi
answer: [a, b, c]
scoring: partial
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [access-modifiers]
```

</details>

## `guard-the-balance` Which change keeps the balance from going negative?

```java
public class Account {
    public long balanceCents;

    public void withdraw(long cents) {
        if (cents <= 0) {
            throw new IllegalArgumentException("amount must be positive");
        }
        if (cents > balanceCents) {
            throw new IllegalStateException("insufficient funds");
        }
        balanceCents -= cents;
    }
}
```

Support found accounts with a negative balance, although `withdraw` checks the amount (deposits are left out of the example). Which change makes sure that other classes can change `balanceCents` only through `withdraw` and its checks, while withdrawals still work?

- (a) Make the field `private`, so that it can be changed only through methods of `Account` that check the rule
- (b) Make the field `final`, so that no code can change it after the constructor
- (c) Make the field `private` and add a public `setBalanceCents(long)` that assigns the value it is given
- (d) Make the field `protected`, so that only subclasses can change it

<details>
<summary>Answer</summary>

- (a) ✅ Other classes can no longer assign the field; every change goes through `withdraw`, which rejects an overdraft. That is encapsulation: the object controls how its state changes. (Deep reflection can still bypass `private` on the class path; that is a senior topic in the lesson.)[^jls-6-6-1][^tut-object][^setaccessible]
- (b) ❌ A `final` variable can be assigned only once, so `balanceCents -= cents` in `withdraw` no longer compiles (JDK 17: `cannot assign a value to final variable balanceCents`), and withdrawals stop working.[^jls-4-12-4]
- (c) ❌ A setter that assigns any value reopens the same hole: any class can call `setBalanceCents(-500)`. The protection comes from methods that check the rule.[^tut-object]
- (d) ❌ `protected` also gives access to every class in the same package, and to subclasses elsewhere, so other code can still assign a negative value.[^jls-6-6-1]

```yaml
type: single
answer: a
points: 2
level: junior
bloom: apply
difficulty: 1
themes: [encapsulation, access-modifiers]
```

</details>

## `default-class-access` A class without a modifier

```java
package com.bank.payments;

class FeeCalculator {
}
```

Which code can use `FeeCalculator`?

- (a) Code in classes of the package `com.bank.payments` only
- (b) Code in any package, because a class without a modifier is public
- (c) Code in `com.bank.payments` and in its subpackages, such as `com.bank.payments.internal`
- (d) Only code in the file `FeeCalculator.java`

<details>
<summary>Answer</summary>

- (a) ✅ A top-level class declared without an access modifier has package access: it is accessible only from within its package.[^jls-6-6-1][^jls-7-6]
- (b) ❌ Only `public` makes a top-level class accessible from other packages; no modifier means package access.[^jls-7-6]
- (c) ❌ Subpackages have no special access to their parent package: `com.bank.payments.internal` is just another package.[^jls-7-1]
- (d) ❌ Access is per package, not per file: every class of `com.bank.payments`, in any file, can use it.[^jls-6-6-1]

```yaml
type: single
answer: a
points: 1
level: junior
bloom: understand
difficulty: 1
themes: [access-modifiers, packages-and-imports]
```

</details>

## `run-packaged-main` Running a class in a package

You compiled with `javac -d out …`, and the class `com.bank.app.Main` is now in `out/com/bank/app/Main.class`. Which command runs it?

- (a) `java -cp out com.bank.app.Main`
- (b) `java -cp out/com/bank/app Main`
- (c) `java -cp out Main`
- (d) `java out/com/bank/app/Main.class`

<details>
<summary>Answer</summary>

- (a) ✅ The class path points at the root of the package tree, and the launcher gets the fully qualified class name; `javac -d` put the class file into the subdirectory that matches its package.[^javac-d][^java-cp]
- (b) ❌ The file is found, but the class inside it is `com.bank.app.Main`, so JDK 17 fails with `NoClassDefFoundError: com/bank/app/Main (wrong name: Main)`.[^javac-arrangement]
- (c) ❌ The class's name is `com.bank.app.Main`, not `Main`; with `out` on the class path, JDK 17 reports `ClassNotFoundException: Main`.[^java-cp]
- (d) ❌ The launcher takes a class name, not the path of a class file; JDK 17 treats the argument as a class name and fails with `ClassNotFoundException: out.com.bank.app.Main.class`.[^java-synopsis]

```yaml
type: single
answer: a
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [packages-and-imports]
```

</details>

## `two-dates` Importing two classes with the same name

<!-- snippet -->
```java
import java.sql.Date;
import java.util.Date;
```

A source file starts with these two imports. What happens?

- (a) The file does not compile, because two single-type imports bring in different classes with the same simple name
- (b) It compiles, and `Date` means `java.util.Date`, the import that comes last
- (c) It compiles, and `Date` means `java.sql.Date`, the import that comes first
- (d) It compiles, and the JVM throws an error at run time when the code first uses `Date`

<details>
<summary>Answer</summary>

- (a) ✅ The JLS makes it a compile-time error when two single-type imports in one file import different classes with the same simple name. Import one of them and write the other one's fully qualified name.[^jls-7-5-1]
- (b) ❌ The order of imports does not decide anything; the conflict is an error.[^jls-7-5-1]
- (c) ❌ Same as (b): there is no "first wins" rule for imports.[^jls-7-5-1]
- (d) ❌ Imports only affect how names are resolved at compile time, and this conflict is reported by the compiler.[^jls-7-5][^jls-7-5-1]

```yaml
type: single
answer: a
points: 1
level: junior
bloom: understand
difficulty: 2
themes: [packages-and-imports]
```

</details>

## `explain-encapsulation` Explain encapsulation

An interviewer asks: "What is encapsulation, and what do access modifiers have to do with it?" Answer as you would in the interview, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** Encapsulation means an object hides its state and other code changes it only through the object's methods. Then the object can enforce its rules: an `Account` can refuse a withdrawal that would make the balance negative. Access modifiers are how Java enforces the hiding: fields are `private`, and the class exposes methods with checks. Java has four levels, `private`, package access, `protected` and `public`, and the usual advice is the most restrictive one that works. A setter for every field is not encapsulation, because it lets any code put the object into any state.[^tut-object][^jls-6-6-1][^tut-access]

Your answer covered:

- [i1] The state is hidden, and other code goes through the object's methods
- [i2] Methods enforce the object's rules (invariants), with a concrete example
- [i3] Access modifiers enforce the hiding; fields are usually `private`
- [i4] The four access levels, and choosing the most restrictive one that works
- [i5] Getters and setters for every field do not by themselves give encapsulation

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: junior
bloom: understand
difficulty: 2
pool: interview
themes: [encapsulation, access-modifiers]
```

</details>

## `wallet-private-access` Private access between objects

What does this program print?

```java
public class Wallet {
    private long cents;

    Wallet(long cents) {
        this.cents = cents;
    }

    void takeAll(Wallet other) {
        cents += other.cents;
        other.cents = 0;
    }

    static class Auditor {
        long peek(Wallet w) {
            return w.cents;
        }
    }

    public static void main(String[] args) {
        Wallet a = new Wallet(500);
        Wallet b = new Wallet(250);
        a.takeAll(b);
        Auditor auditor = new Auditor();
        System.out.println(auditor.peek(a) + " " + auditor.peek(b));
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
750 0
```

The program compiles: `private` access is granted to the whole body of the top-level class `Wallet`, so `takeAll` can read and write `other.cents` of another `Wallet` object, and the nested class `Auditor` can read `w.cents`.[^jls-6-6-1] Compiled for Java 11 or later, `Wallet` and `Wallet$Auditor` are nestmates, and the JVM allows private access between them without bridge methods.[^jep181]

```yaml
type: output
answer: |
  750 0
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [access-modifiers, nested-classes]
```

</details>

## `subpackage-no-access` Can a subpackage call a package-private method?

<!-- snippet -->
```java
package com.bank.payments;

public class PaymentService {
    static long feeCents(long amountCents) {
        return amountCents / 100;
    }
}
```

<!-- snippet -->
```java
package com.bank.payments.internal;

import com.bank.payments.PaymentService;

public class FeeAudit {
    long check() {
        return PaymentService.feeCents(50_000);
    }
}
```

What happens when you compile both files together?

- (a) Compilation fails: `feeCents` has package access, and `com.bank.payments.internal` is a different package
- (b) It compiles, because `com.bank.payments.internal` is a subpackage of `com.bank.payments`
- (c) It compiles, because `FeeAudit` imports `PaymentService`
- (d) It compiles, and the JVM throws `IllegalAccessError` when `check()` runs

<details>
<summary>Answer</summary>

- (a) ✅ Package access is limited to the package that declares the member, and the package hierarchy gives no extra access. JDK 17 reports `feeCents(long) is not public in PaymentService; cannot be accessed from outside package`.[^jls-6-6-1][^jls-7-1]
- (b) ❌ The JLS says the hierarchical naming of packages has no significance for access: `com.bank.payments.internal` has no better access to `com.bank.payments` than any other package.[^jls-7-1]
- (c) ❌ An import only lets the file use the simple name `PaymentService`; it grants no access to the class's members.[^jls-7-5]
- (d) ❌ The compiler already rejects the access, because accessibility is determined at compile time from types and modifiers. `IllegalAccessError` appears only when compiled classes no longer match each other.[^jls-6-6][^illegal-access-error]

```yaml
type: single
answer: a
points: 2
level: middle
bloom: understand
difficulty: 2
themes: [packages-and-imports, access-modifiers]
```

</details>

## `illegal-access-after-upgrade` An error after a library upgrade

After the `fees` library was upgraded from 2.3 to 3.0, the build of `checkout-service` still succeeds, but one request type fails with:

```text
java.lang.IllegalAccessError: class com.shop.Checkout tried to access private method 'long com.fees.FeeTable.feeCents(long)' (com.shop.Checkout and com.fees.FeeTable are in unnamed module of loader 'app')
```

`com.shop.Checkout` comes from a shared JAR, `shop-core`, that the service uses unchanged. What is the most likely cause?

- (a) `shop-core` was compiled against `fees` 2.3, where `feeCents` was accessible; `fees` 3.0 made it `private`, and the JVM's access check at link time fails
- (b) The service runs with a security manager that forbids reflection; it has to grant `ReflectPermission` to `shop-core`
- (c) `java.base` does not open `com.fees` to the unnamed module; the service has to start with `--add-opens`
- (d) Two copies of `Checkout` are on the class path, and the JVM loaded the one that cannot see `FeeTable`

<details>
<summary>Answer</summary>

- (a) ✅ The JVM checks access when it resolves a reference and throws `IllegalAccessError` if the target is not accessible. The JLS warns that changing a member to permit less access can break pre-existing binaries this way. The fix is a `shop-core` built against `fees` 3.0 (it will show the error at compile time) or keeping `fees` at a version that `shop-core` supports.[^jvms-5-4-4][^jls-13-4-7][^illegal-access-error]
- (b) ❌ No reflection is involved: the message comes from a direct call in compiled code, the case `IllegalAccessError` describes. A reflective access without permission throws `IllegalAccessException`, and a failed `setAccessible` throws `InaccessibleObjectException`.[^illegal-access-error][^illegal-access-exception][^setaccessible]
- (c) ❌ `com.fees` is not a package of `java.base`, and both classes are in the same unnamed module, as the message says. `--add-opens` opens a module's package for deep reflection; it does not make a `private` method callable from compiled code.[^jep261-break][^jls-7-7-5]
- (d) ❌ Whichever copy is loaded, `feeCents` is `private` in the deployed `FeeTable`, and a `private` method is not accessible from another class.[^jvms-5-4-4]

```yaml
type: single
answer: a
points: 3
level: middle
bloom: analyze
difficulty: 3
themes: [access-modifiers, binary-compatibility]
```

</details>

## `exports-vs-opens` What can other modules access?

<!-- snippet -->
```java
module com.bank.payments {
    exports com.bank.payments.api;
    opens com.bank.payments.model to com.acme.json;
}
```

The module also contains the package `com.bank.payments.internal`. Module `com.bank.app` requires `com.bank.payments`. Which statements are true? Select all that apply.

- (a) Code in `com.bank.app` can compile against the `public` classes of `com.bank.payments.api`
- (b) Code in `com.bank.app` can compile against the `public` classes of `com.bank.payments.model`
- (c) Code in module `com.acme.json` can call `setAccessible(true)` on a `private` field of a class in `com.bank.payments.model` and read it
- (d) Code in `com.bank.app` can call `setAccessible(true)` on a `private` field of a class in `com.bank.payments.api`
- (e) Code in `com.bank.app` can use the `public` classes of `com.bank.payments.internal`

<details>
<summary>Answer</summary>

- (a) ✅ `exports` grants access at compile time and run time to the public and protected types of the package and their public and protected members.[^jls-7-7-2]
- (b) ❌ `opens` grants access at run time only, not at compile time, and this one is qualified: it applies to `com.acme.json` only. JDK 17 reports `package com.bank.payments.model is not visible`.[^jls-7-7-2]
- (c) ✅ An opened package grants deep reflection on all its types and members to the modules it is opened to, and `setAccessible` succeeds when the package is open to the caller's module.[^jls-7-7-2][^setaccessible]
- (d) ❌ An exported package that is not opened gives other modules reflective access only to public and protected members; `setAccessible` on a `private` field throws `InaccessibleObjectException`.[^jls-7-7][^setaccessible]
- (e) ❌ A package that is not exported is not accessible to code in other modules, even its `public` classes.[^jls-7-7]

```yaml
type: multi
answer: [a, c]
scoring: partial
points: 3
level: middle
bloom: apply
difficulty: 3
themes: [java-modules, strong-encapsulation]
```

</details>

## `test-package-private` Testing a package-private class

`FeeCalculator` is a package-private class in `com.bank.payments`, in a Maven project. How do you write a JUnit 5 test for it without widening its access?

- (a) Put a package-private test class in package `com.bank.payments` under `src/test/java`
- (b) Make `FeeCalculator` `public`, because test code can only use public classes
- (c) Put the test class in the subpackage `com.bank.payments.test`, which can see its parent package
- (d) Declare the test class in `com.bank.payments`, but `public`, because JUnit runs only public test classes

<details>
<summary>Answer</summary>

- (a) ✅ Maven keeps test sources in `src/test/java`, and a package can be spread over several source directories. A test class declared in `com.bank.payments` is in the same package and can use package-private members. JUnit does not require test classes to be public.[^maven-layout][^javac-arrangement][^jls-6-6-1][^junit-test-classes]
- (b) ❌ Test code is ordinary code: in the same package it can use package-private classes. Making the class public widens its access for every caller, not only for tests.[^jls-6-6-1]
- (c) ❌ A subpackage is a different package with no special access to its parent.[^jls-7-1]
- (d) ❌ A `public` test class in that package would also work, but the reason given is false: JUnit's guide says test classes and methods are not required to be public, only not private, and recommends leaving out `public` unless there is a technical reason.[^junit-test-classes]

```yaml
type: single
answer: a
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [access-modifiers, packages-and-imports]
```

</details>

## `explain-exports-opens` Explain exports and opens

An interviewer asks: "In `module-info.java`, what is the difference between `exports` and `opens`, and when does a framework need `opens`?" Answer, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** `exports p` makes the public and protected types of package `p`, and their public and protected members, accessible to other modules at compile time and at run time. Packages that are not exported are hidden even if their classes are `public`. `opens p` grants deep reflection at run time to all types and members of `p`, including private ones, but no compile-time access. A framework that reads or writes private fields by reflection, such as a JSON serializer or an ORM, needs the package opened to it; otherwise `setAccessible` throws `InaccessibleObjectException`. Both can be qualified with `to`, for example `opens com.bank.app to com.acme.json`, which is narrower than an `open module`.[^jls-7-7][^jls-7-7-2][^setaccessible][^jep261-compat]

Your answer covered:

- [i1] `exports`: public and protected types and members, at compile time and run time
- [i2] A package that is not exported is inaccessible to other modules, even its public classes
- [i3] `opens`: deep reflection on all members, including private, at run time only
- [i4] Frameworks that use reflection on private members need `opens`; otherwise `InaccessibleObjectException`
- [i5] Qualified forms (`exports … to`, `opens … to`) limit access to named modules

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: middle
bloom: understand
difficulty: 3
pool: interview
themes: [java-modules, strong-encapsulation]
```

</details>

## `jdk17-startup-failure` A service fails after the JDK upgrade

On JDK 11 a payment service logged at startup:

```text
WARNING: An illegal reflective access operation has occurred
WARNING: Illegal reflective access by com.acme.proxy.ClassInjector (file:/app/lib/acme-proxy-1.4.jar) to method java.lang.ClassLoader.defineClass(java.lang.String,byte[],int,int)
```

After the move to JDK 17 it does not start:

```text
java.lang.reflect.InaccessibleObjectException: Unable to make protected final java.lang.Class java.lang.ClassLoader.defineClass(java.lang.String,byte[],int,int) throws java.lang.ClassFormatError accessible: module java.base does not "opens java.lang" to unnamed module @5e481248
```

What do you do?

- (a) Upgrade `acme-proxy` to a version that no longer uses `ClassLoader.defineClass` by reflection; if none exists yet, start with `--add-opens java.base/java.lang=ALL-UNNAMED` as a documented stopgap
- (b) Add `--illegal-access=permit`, which restores the JDK 11 behaviour
- (c) Add `--add-exports java.base/java.lang=ALL-UNNAMED`, so that the class path can use `java.lang`
- (d) Stay on JDK 11: there is no way to run this library on JDK 17

<details>
<summary>Answer</summary>

- (a) ✅ The JDK 11 warning already showed the illegal access; JDK 17 strongly encapsulates the JDK's internals, and frameworks that use the protected `defineClass` methods are JEP 403's first example of code that fails. JEP 403 recommends updating such components (the standard replacement is `MethodHandles.Lookup::defineClass`), and `--add-opens` opens exactly the package the message names.[^jep403][^java-add-opens]
- (b) ❌ JDK 17 made `--illegal-access` obsolete: any value only prints a warning and has no effect.[^jep403][^java-obsolete]
- (c) ❌ `java.lang` is already exported. An export does not let `setAccessible` reach a protected instance method in another module; that needs the package to be opened, and JDK 17 still throws the same exception with this flag.[^setaccessible][^jls-7-7-2]
- (d) ❌ `--add-opens`, or the `Add-Opens` manifest attribute for `java -jar`, still opens specific packages on JDK 17.[^jep403]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: evaluate
difficulty: 3
themes: [strong-encapsulation]
```

</details>

## `jdeps-sees-nothing` jdeps finds nothing

Before a JDK upgrade, a team runs `jdeps --jdk-internals` on every JAR of a service, and it reports no use of JDK internal APIs. In a test run on the new JDK, the service still fails with `InaccessibleObjectException: … module java.base does not "opens java.util" to unnamed module`. Why didn't `jdeps` find the problem?

- (a) The library reaches the JDK class by reflection, with the class and member names as strings, and `jdeps` reports dependences found in class files, which a reflective access is not
- (b) `jdeps --jdk-internals` analyzes only the JDK's own modules, not application JARs
- (c) `jdeps` reports internal APIs only when the service runs with `--illegal-access=warn`
- (d) The exception is caused by a split package, which `jdeps` does not check

<details>
<summary>Answer</summary>

- (a) ✅ `jdeps` shows the package- or class-level dependences of class files; `--jdk-internals` finds class-level dependences on JDK internal APIs. A `getDeclaredField("…")` call is a dependence on the reflection API, not on the target class: JDK 17's `jdeps --jdk-internals` reports nothing for such code. And `java.util` is an exported package, so even a direct use of its public classes is not an internal API; the failure comes from deep reflection on its non-public members. The stack trace of the exception points at the caller.[^jdeps-description][^jdeps-internals][^setaccessible]
- (b) ❌ By default it analyzes all the classes given in the class path and input files, which is how it is run on application JARs.[^jdeps-internals]
- (c) ❌ `jdeps` is a static analysis tool and does not run the application; `--illegal-access` is a launcher option, obsolete since JDK 17.[^jdeps-description][^java-obsolete]
- (d) ❌ The message says `java.base` does not open a package to the class path, which is about deep reflection, not about a package split between modules.[^setaccessible][^module-resolution]

```yaml
type: single
answer: a
points: 2
level: senior
bloom: analyze
difficulty: 3
themes: [strong-encapsulation]
```

</details>

## `add-opens-in-manifest` Only the JAR can change

A service is started by a platform team's script as `java -jar ledger.jar`, and you can change only how `ledger.jar` is built. A library inside it needs `java.base/java.lang` opened to the class path. What works?

- (a) Add `Add-Opens: java.base/java.lang` to the manifest of `ledger.jar`
- (b) Add `Add-Opens: java.base/java.lang` to the manifest of the library's own JAR, which `ledger.jar` lists in its `Class-Path` attribute
- (c) Add `opens java.lang;` to a `module-info.java` compiled into `ledger.jar`
- (d) Add `--add-opens java.base/java.lang=ALL-UNNAMED` to the `Main-Class` attribute of the manifest

<details>
<summary>Answer</summary>

- (a) ✅ `Add-Opens` in the main section of the manifest has the meaning of `--add-opens <module>/<package>=ALL-UNNAMED`, and it is read from the main executable JAR given to `java -jar`.[^jep261-manifest]
- (b) ❌ The attributes are interpreted only in the main executable JAR of the application, not in other JARs.[^jep261-manifest]
- (c) ❌ An `opens` directive for a package that another module declares has no effect on that other module, so it cannot open `java.lang` of `java.base`.[^jls-7-7-2]
- (d) ❌ `Main-Class` names the class with the `main` method that starts the application; it does not take launcher options.[^java-synopsis]

```yaml
type: single
answer: a
points: 2
level: senior
bloom: apply
difficulty: 3
themes: [strong-encapsulation]
```

</details>

## `serializer-needs-opens` A JSON library in a modular service

A modular service, module `com.bank.app`, uses a JSON library, module `com.acme.json`, that reads private fields by reflection. Serializing a payment fails with:

```text
java.lang.reflect.InaccessibleObjectException: Unable to make field private final long com.bank.app.Main$Payment.amountCents accessible: module com.bank.app does not "opens com.bank.app" to module com.acme.json
```

Which change to `module-info.java` of `com.bank.app` grants the needed access with the smallest exposure?

- (a) `opens com.bank.app to com.acme.json;`
- (b) `exports com.bank.app;`
- (c) Declare it `open module com.bank.app`
- (d) None: make the field `public` instead and leave `module-info.java` as it is

<details>
<summary>Answer</summary>

- (a) ✅ A qualified `opens` grants deep reflection on the package to the named module only, and no compile-time access to anyone. With it, the serializer works.[^jls-7-7-2][^setaccessible]
- (b) ❌ `exports` gives other modules reflective access only to public and protected members, so `setAccessible` on the private field still fails, and it also makes the package's public types part of the module's API for everyone.[^jls-7-7-2][^setaccessible]
- (c) ❌ It works, but an open module grants deep reflection on all its packages to every module: far more than needed.[^jls-7-7]
- (d) ❌ For a public member, `setAccessible` needs the class to be public and its package exported to the caller's module, so without a module change it still fails (JDK 17, with `Payment` and the field made public: `does not "exports com.bank.app"`), and the field would no longer be encapsulated.[^setaccessible]

```yaml
type: single
answer: a
points: 2
level: senior
bloom: apply
difficulty: 3
themes: [java-modules, strong-encapsulation]
```

</details>

## `split-package-startup` A startup failure on the module path

To try the module system, a team moves all JARs from the class path to the module path. The service no longer starts:

```text
Error occurred during initialization of boot layer
java.lang.module.ResolutionException: Module acme.strings contains package com.acme.util, module acme.numbers exports package com.acme.util to acme.strings
```

`acme-strings-1.0.jar` and `acme-numbers-2.3.jar` have no `module-info.class`. What is the cause, and what fixes it?

- (a) Both JARs contain the package `com.acme.util`, a split package, which module resolution rejects; keep them on the class path, or use library versions where each package is in one JAR
- (b) The two modules depend on each other in a cycle; add `requires transitive` between them
- (c) Automatic modules have no names; add `Automatic-Module-Name` attributes to both JARs and the error goes away
- (d) `acme.numbers` does not open `com.acme.util`; start with `--add-opens acme.numbers/com.acme.util=ALL-UNNAMED`

<details>
<summary>Answer</summary>

- (a) ✅ Resolution fails when a module containing package `p` reads another module that exports `p` to it, and automatic modules read every other module. (Which of the two modules the message names first can differ.) On the class path the two JARs work together, because the class path has no such check.[^module-resolution][^classpath-order]
- (b) ❌ The message is about one package in two modules, not about a dependency cycle. And the JARs have no `module-info.class`, so there is no module declaration to add `requires` directives to.[^module-resolution][^module-finder]
- (c) ❌ Automatic modules do get names, derived from the file names (`acme.strings`, `acme.numbers`, as in the message). Renaming them does not change the packages they contain.[^module-finder]
- (d) ❌ Opening a package grants deep reflection; it does not resolve two modules that contain the same package.[^jls-7-7-2][^module-resolution]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 4
themes: [java-modules]
```

</details>

## `design-library-surface` What does your library expose?

An interviewer asks: "Your team publishes a payments client library that twenty services use. How do you decide what is `public`, and would you add a `module-info.java`?" Answer, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** Everything public is a commitment: once other services' compiled code calls it, making it less accessible later can break their binaries with linkage errors such as `IllegalAccessError`. So I start closed: classes package-private and members private unless a caller outside the package needs them, a small public API (interfaces and value types) in a few packages, and helpers package-private. Splitting helpers into an `internal` subpackage would force them to be public, and without modules that is only a naming convention. With a `module-info.java` I export only the API packages, use qualified exports for our own friend modules, and open packages only to the frameworks that need reflection. If the library cannot be modular yet, I at least set `Automatic-Module-Name`, so its module name does not depend on the JAR's file name.[^jls-13-4-7][^tut-access][^jls-7-1][^jls-7-7][^jls-7-7-2][^module-finder]

Your answer covered:

- [i1] Public API is a commitment; reducing access later breaks compiled callers
- [i2] Start with the most restrictive access; package-private implementation classes
- [i3] Subpackages give no access, so `internal` packages without modules are only a convention
- [i4] With modules: export only API packages, qualified exports for friends
- [i5] Open packages narrowly to the frameworks that need reflection
- [i6] `Automatic-Module-Name` as a first step for a non-modular library

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1, i6: 1}
level: senior
bloom: create
difficulty: 4
pool: interview
themes: [api-design, java-modules]
```

</details>

[^jls-6-6]: [Java Language Specification, Java SE 21, §6.6 Access Control](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.6)
[^jls-6-6-1]: [Java Language Specification, Java SE 21, §6.6.1 Determining Accessibility](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.6.1)
[^jls-7-1]: [Java Language Specification, Java SE 21, §7.1 Package Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.1)
[^jls-7-5]: [Java Language Specification, Java SE 21, §7.5 Import Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.5)
[^jls-7-5-1]: [Java Language Specification, Java SE 21, §7.5.1 Single-Type-Import Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.5.1)
[^jls-7-6]: [Java Language Specification, Java SE 21, §7.6 Top Level Class and Interface Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.6)
[^jls-7-7]: [Java Language Specification, Java SE 21, §7.7 Module Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.7)
[^jls-7-7-2]: [Java Language Specification, Java SE 21, §7.7.2 Exported and Opened Packages](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.7.2)
[^jls-7-7-5]: [Java Language Specification, Java SE 21, §7.7.5 Unnamed Modules](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.7.5)
[^jls-4-12-4]: [Java Language Specification, Java SE 21, §4.12.4 `final` Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4)
[^jls-13-4-7]: [Java Language Specification, Java SE 21, §13.4.7 Access to Members and Constructors](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.7)
[^jvms-5-4-4]: [JVM Specification, Java SE 21, §5.4.4 Access Control](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.4.4)
[^tut-access]: [The Java Tutorials: Controlling Access to Members of a Class](https://docs.oracle.com/javase/tutorial/java/javaOO/accesscontrol.html)
[^tut-object]: [The Java Tutorials: What Is an Object? (data encapsulation)](https://docs.oracle.com/javase/tutorial/java/concepts/object.html)
[^javac-arrangement]: [JDK 21 Tool Specifications: javac, Arrangement of Source Code](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#arrangement-of-source-code)
[^javac-d]: [JDK 21 Tool Specifications: javac, `-d` option](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-d)
[^java-synopsis]: [JDK 21 Tool Specifications: java, Synopsis and Description](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#synopsis)
[^java-cp]: [JDK 21 Tool Specifications: java, Standard Options (`--class-path`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#standard-options-for-java)
[^java-add-opens]: [JDK 21 Tool Specifications: java, Extra Options (`--add-opens`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#extra-options-for-java)
[^java-obsolete]: [JDK 21 Tool Specifications: java, Obsolete Java Options (`--illegal-access`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#obsolete-java-options)
[^jdeps-description]: [JDK 21 Tool Specifications: jdeps, Description](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jdeps.html#description)
[^jdeps-internals]: [JDK 21 Tool Specifications: jdeps, Possible Options (`--jdk-internals`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jdeps.html#possible-options)
[^setaccessible]: [AccessibleObject.setAccessible(boolean) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/AccessibleObject.html#setAccessible(boolean))
[^illegal-access-error]: [IllegalAccessError (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/IllegalAccessError.html)
[^illegal-access-exception]: [IllegalAccessException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/IllegalAccessException.html)
[^module-resolution]: [java.lang.module (Java SE 21 API): Resolution](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/module/package-summary.html#resolution)
[^module-finder]: [ModuleFinder.of (Java SE 21 API): automatic modules](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/module/ModuleFinder.html#of(java.nio.file.Path...))
[^classpath-order]: [Setting the Class Path (JDK 8), Specification Order](https://docs.oracle.com/javase/8/docs/technotes/tools/windows/classpath.html)
[^jep181]: [JEP 181: Nest-Based Access Control (JDK 11)](https://openjdk.org/jeps/181)
[^jep261-break]: [JEP 261: Module System, Breaking encapsulation (`--add-exports`, `--add-opens`)](https://openjdk.org/jeps/261)
[^jep261-manifest]: [JEP 261: Module System, Packaging: JAR-file manifest attributes `Add-Exports` and `Add-Opens`](https://openjdk.org/jeps/261)
[^jep261-compat]: [JEP 261: Module System, Risks and Assumptions (compatibility changes)](https://openjdk.org/jeps/261)
[^jep403]: [JEP 403: Strongly Encapsulate JDK Internals (JDK 17)](https://openjdk.org/jeps/403)
[^maven-layout]: [Apache Maven: Introduction to the Standard Directory Layout](https://maven.apache.org/guides/introduction/introduction-to-the-standard-directory-layout.html)
[^junit-test-classes]: [JUnit User Guide: Test Classes and Methods (class and method visibility)](https://docs.junit.org/current/writing-tests/test-classes-and-methods.html)
