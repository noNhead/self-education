---
id: java.oop.encapsulation-and-packages
title: "Encapsulation, packages and access modifiers"
lang: en
track: Dev/Java
module: 02-oop
order: 20
level: junior
levels: [junior, middle, senior]
interview_relevance: high
optional: false
outcomes:
  junior:
    - "Explain what encapsulation protects, and keep a class's rules (invariants) with private fields and checked methods"
    - "Choose an access modifier for a class or member from the four access levels"
    - "Organize code into packages, compile and run it, and use imports and static imports"
  middle:
    - "Use package-private classes and members to hide implementation details, and test them from the same package"
    - "Explain how private access works for nested classes and why changing access can break compiled code with IllegalAccessError"
    - "Read and write a module-info.java with requires, exports and opens, and predict what code outside the module can access"
  senior:
    - "Diagnose InaccessibleObjectException and IllegalAccessError caused by strong encapsulation, and choose between upgrading, --add-opens and opens"
    - "Diagnose split packages on the module path"
    - "Design the public surface of a library or service module and defend the trade-offs"
prerequisites:
  - java.oop.classes-and-objects
  - java.basics.methods
tags: [encapsulation, access-modifiers, packages, imports, modules, jpms, reflection]
applies_to: "Java SE 17+ (examples run on JDK 17; changes in Java 18–26 are noted)"
estimated_minutes: 35
sources:
  - id: jls-21-ch6
    title: "The Java Language Specification, Java SE 21: Chapter 6, Names (§6.1 Declarations, §6.6 Access Control)"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html
    tier: 1
  - id: jls-21-ch7
    title: "The Java Language Specification, Java SE 21: Chapter 7, Packages and Modules"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html
    tier: 1
  - id: jls-21-ch8
    title: "The Java Language Specification, Java SE 21: Chapter 8, Classes (§8.1.1, §8.4.8.3, §8.8.9)"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html
    tier: 1
  - id: jls-21-ch9
    title: "The Java Language Specification, Java SE 21: Chapter 9, Interfaces (§9.3, §9.4)"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html
    tier: 1
  - id: jls-21-ch13
    title: "The Java Language Specification, Java SE 21: Chapter 13, Binary Compatibility (§13.4.7)"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html
    tier: 1
  - id: jvms-21-ch5
    title: "The Java Virtual Machine Specification, Java SE 21: Chapter 5, Loading, Linking, and Initializing (§5.3, §5.4.4)"
    url: https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html
    tier: 1
  - id: tutorial-access
    title: "The Java Tutorials: Controlling Access to Members of a Class"
    url: https://docs.oracle.com/javase/tutorial/java/javaOO/accesscontrol.html
    tier: 1
  - id: tutorial-object
    title: "The Java Tutorials: What Is an Object?"
    url: https://docs.oracle.com/javase/tutorial/java/concepts/object.html
    tier: 1
  - id: static-import-guide
    title: "Java SE 8 Documentation: Static Import"
    url: https://docs.oracle.com/javase/8/docs/technotes/guides/language/static-import.html
    tier: 1
  - id: jdk21-tools
    title: "JDK 21 Tool Specifications: javac, java, jdeps"
    url: https://docs.oracle.com/en/java/javase/21/docs/specs/man/index.html
    tier: 1
  - id: jdk21-api
    title: "Java SE 21 API: AccessibleObject, InaccessibleObjectException, IllegalAccessError, Module, ModuleLayer, java.lang.module, ModuleFinder, Collections"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/AccessibleObject.html
    tier: 1
  - id: jep-181
    title: "JEP 181: Nest-Based Access Control"
    url: https://openjdk.org/jeps/181
    tier: 1
  - id: jep-260
    title: "JEP 260: Encapsulate Most Internal APIs"
    url: https://openjdk.org/jeps/260
    tier: 1
  - id: jep-261
    title: "JEP 261: Module System"
    url: https://openjdk.org/jeps/261
    tier: 1
  - id: jep-396
    title: "JEP 396: Strongly Encapsulate JDK Internals by Default"
    url: https://openjdk.org/jeps/396
    tier: 1
  - id: jep-403
    title: "JEP 403: Strongly Encapsulate JDK Internals"
    url: https://openjdk.org/jeps/403
    tier: 1
  - id: jep-500
    title: "JEP 500: Prepare to Make Final Mean Final"
    url: https://openjdk.org/jeps/500
    tier: 1
  - id: jep-511
    title: "JEP 511: Module Import Declarations"
    url: https://openjdk.org/jeps/511
    tier: 1
  - id: javase8-classpath
    title: "Java SE 8 Documentation: Setting the Class Path (Windows)"
    url: https://docs.oracle.com/javase/8/docs/technotes/tools/windows/classpath.html
    tier: 1
  - id: maven-layout
    title: "Apache Maven: Introduction to the Standard Directory Layout"
    url: https://maven.apache.org/guides/introduction/introduction-to-the-standard-directory-layout.html
    tier: 1
  - id: junit-test-classes
    title: "JUnit User Guide: Test Classes and Methods"
    url: https://docs.junit.org/current/writing-tests/test-classes-and-methods.html
    tier: 1
  - id: fowler-tell-dont-ask
    title: "Martin Fowler: TellDontAsk"
    url: https://martinfowler.com/bliki/TellDontAsk.html
    tier: 2
  - id: fowler-anemic
    title: "Martin Fowler: AnemicDomainModel"
    url: https://martinfowler.com/bliki/AnemicDomainModel.html
    tier: 2
verification:
  status: verified
  checked_at: 2026-10-27
  checked_by: [verify-content]
---

# Encapsulation, packages and access modifiers

> **Why it matters:** access modifiers decide which code can break an object's rules, such as "a balance never goes negative". A junior uses them in every class they write and should know the four access levels by heart. A middle developer uses packages to hide implementation details and reads the `IllegalAccessError` that follows a mismatched library upgrade. A senior engineer meets the module system in production as `InaccessibleObjectException` after a JDK upgrade, and decides what a library or service exposes for years.

## TL;DR

- **Encapsulation** means hiding an object's state and letting other code change it only through the object's methods, so the object can reject changes that break its rules.[^tut-object]
- Java has four access levels: `private` (the top-level class), package access (no modifier: the package), `protected` (the package plus subclasses) and `public` (everyone).[^jls-6-6-1][^tut-access]
- A package is a namespace, and `javac` expects its source files in directories that mirror the package name; an `import` only lets you use a short name, and subpackages get no special access to their parent package.[^jls-7-1][^jls-7-5][^javac-arrangement]
- The JVM checks access again when it links code, so a library that makes a member less accessible can break already compiled callers of that member with `IllegalAccessError`.[^jvms-5-4-4][^jls-13-4-7]
- A **module** (`module-info.java`) adds a boundary above packages: `public` types are reachable from other modules only in **exported** packages, and deep reflection only in **opened** ones.[^jls-7-7][^jls-7-7-2]
- Since JDK 17 the JDK's internals, except critical APIs such as `sun.misc.Unsafe`, are strongly encapsulated and `--illegal-access` no longer works; reflection into them fails with `InaccessibleObjectException` unless the package is opened, for example with `--add-opens`.[^jep403][^setaccessible]

## Junior: hiding state and choosing access

### Encapsulation protects the object's rules

The Java Tutorials define it this way: hiding internal state and requiring all interaction to be performed through an object's methods is **data encapsulation**.[^tut-object] Because every change goes through a method, the object stays in control: the tutorial's bicycle with six gears can reject a gear below 1 or above 6.[^tut-object]

In this lesson, a rule that must hold for every object of a class, at all times, is called an **invariant**. For a bank account without an overdraft it is "the balance is never negative". The field is `private`, so after the constructor the only way for other code to change it is `withdraw`, which checks the rule first:

```java title="Bank.java"
class Account {
    private long balanceCents;

    Account(long openingCents) {
        if (openingCents < 0) {
            throw new IllegalArgumentException("opening balance is negative");
        }
        balanceCents = openingCents;
    }

    void withdraw(long cents) {
        if (cents <= 0) {
            throw new IllegalArgumentException("amount must be positive");
        }
        if (cents > balanceCents) {
            throw new IllegalStateException("insufficient funds");
        }
        balanceCents -= cents;
    }

    long balanceCents() {
        return balanceCents;
    }
}

public class Bank {
    public static void main(String[] args) {
        Account account = new Account(10_000);
        account.withdraw(2_500);
        try {
            account.withdraw(9_000);
        } catch (IllegalStateException e) {
            System.out.println("rejected: " + e.getMessage());
        }
        System.out.println(account.balanceCents());
    }
}
```

Output on JDK 17:

```text
rejected: insufficient funds
7500
```

If `Bank.main` tried `account.balanceCents = -500;`, the program would not compile. A `private` member can be used only inside the body of the top-level class that declares it,[^jls-6-6-1] and JDK 17's `javac` reports:

```text
Bank.java:35: error: balanceCents has private access in Account
        account.balanceCents = -500;
               ^
1 error
```

That is the point of encapsulation: other classes cannot skip the check in `withdraw`, so every `Account` in the program keeps its invariant, and to find every place the balance changes you read one class.

### The four access levels

An access modifier on a member (field, method, constructor, nested class) decides which code can use it.[^jls-6-6-1] Writing no modifier is not "public" or "private": it gives **package access**, often called *package-private*.[^jls-6-6-1][^tut-access]

| Modifier | Same class | Same package | Subclass in another package | Any other code |
|----------|:----------:|:------------:|:---------------------------:|:--------------:|
| `public` | ✅ | ✅ | ✅ | ✅ |
| `protected` | ✅ | ✅ | ✅ (see note) | ❌ |
| none (package access) | ✅ | ✅ | ❌ | ❌ |
| `private` | ✅ | ❌ | ❌ | ❌ |

The table is the one in the Java Tutorials, with columns *Class*, *Package*, *Subclass* (declared outside the package) and *World*.[^tut-access] Three details from the Java Language Specification (JLS) make it precise:

- **`private` means the top-level class, not one object.** Access is permitted within the body of the top-level class that encloses the declaration, so one object can read another object's private field of the same class, and nested classes share private members with their enclosing class (see the middle part).[^jls-6-6-1]
- **`protected` includes the whole package.** Outside the package, a subclass can access a `protected` instance field or method only through references of its own type or a subtype; the details belong to the inheritance topic.[^jls-6-6-1][^jls-6-6-2]
- **Package access is not inherited across packages.** A subclass in another package does not inherit a package-access method and cannot call it with `super`.[^jls-6-6-1]

Top-level classes and interfaces have only two choices: `public` or package access. `javac` rejects `private` or `protected` on them with "modifier private not allowed here".[^jls-7-6] Some defaults follow from the rules:

- members of an interface without a modifier are implicitly `public`; interface fields are always implicitly `public static final`, and an interface method may be declared `private`;[^jls-6-6-1][^jls-9-3][^jls-9-4]
- the default constructor the compiler adds has the same access as its class, or package access if the class has no modifier.[^jls-8-8-9]

The Java Tutorials give two rules of thumb: use the most restrictive access level that makes sense, `private` unless you have a good reason not to; and avoid `public` fields except for constants, because they tie you to one implementation.[^tut-access]

### Packages and imports

A **package** groups classes and interfaces and gives them their own namespace, so `com.bank.payments.Payment` and `com.shop.Payment` are different classes.[^jls-7] The package declaration at the top of a source file names its package; a file without one is in an **unnamed package**, which the JLS says exists mainly for small or temporary programs and for the very beginning of development.[^jls-7-3][^jls-7-4-2] Types in an unnamed package cannot be imported.[^jls-7-5-1]

Package names conventionally start with your organization's reversed Internet domain name (`com.example.payments` for `example.com`), and names starting with `java` are reserved for the Java SE Platform.[^jls-6-1]

An **import** declaration lets you refer to a class from another package by its simple name instead of its fully qualified name.[^jls-7-5]

<!-- snippet -->
```java
import java.util.List;   // single-type import: one class
import java.time.*;      // import on demand: every accessible type of java.time, as needed
```

Three facts about imports catch people:

- An import is a shorthand for names only, and only in the file that contains it. It does not grant access: importing a class that is not accessible is a compile-time error.[^jls-7-5][^jls-7-5-1]
- Every file imports `java.lang` implicitly, which is why `String` and `Math` need no import.[^jls-7-3]
- Two single-type imports of the same simple name, such as `java.util.Date` and `java.sql.Date`, are a compile-time error; use the fully qualified name for one of them.[^jls-7-5-1]

### Directory layout and the class path

`javac` expects the directories of source files to mirror the packages: package `com.bank.payments` is the directory `com/bank/payments` (`com\bank\payments` on Windows), and class `PaymentService` in it is the file `PaymentService.java`.[^javac-arrangement] With `javac`, a `public` top-level class must be in a file named after it; JDK 17's `javac` reports `class Account is public, should be declared in a file named Account.java` otherwise. The JLS allows a file-based compiler to enforce this rule.[^jls-7-6]

Here is a small project. `PaymentService` is `public`, and `FeeCalculator` has no modifier, so only code in `com.bank.payments` can use it:

<!-- snippet -->
```java title="src/com/bank/payments/FeeCalculator.java"
package com.bank.payments;

class FeeCalculator {
    long feeCents(long amountCents) {
        return Math.max(30, amountCents / 100);
    }
}
```

<!-- snippet -->
```java title="src/com/bank/payments/PaymentService.java"
package com.bank.payments;

public class PaymentService {
    private final FeeCalculator fees = new FeeCalculator();

    public long totalCents(long amountCents) {
        return amountCents + fees.feeCents(amountCents);
    }
}
```

<!-- snippet -->
```java title="src/com/bank/app/Main.java"
package com.bank.app;

import com.bank.payments.PaymentService;

public class Main {
    public static void main(String[] args) {
        PaymentService payments = new PaymentService();
        System.out.println(payments.totalCents(50_000));
    }
}
```

`javac -d out` writes each class file into a subdirectory of `out` that matches its package.[^javac-d] To run, put the **root** of that tree on the class path and name the main class by its fully qualified name:[^java-cp]

<!-- snippet -->
```bash
javac -d out src/com/bank/payments/*.java src/com/bank/app/Main.java
find out -type f | sort
java -cp out com.bank.app.Main
```

Output on JDK 17:

```text
out/com/bank/app/Main.class
out/com/bank/payments/FeeCalculator.class
out/com/bank/payments/PaymentService.class
50500
```

Two mistakes from this layout you will see in the first week:

- `java -cp out/com/bank/app Main` fails with `NoClassDefFoundError: com/bank/app/Main (wrong name: Main)`: the file was found, but the class inside it is `com.bank.app.Main`, so the class path must point at the root, `out`.
- Using `FeeCalculator` from `com.bank.app` does not compile: `FeeCalculator is not public in com.bank.payments; cannot be accessed from outside package`.[^jls-6-6-1]

### Static imports

A **static import** brings static members (fields, methods, nested types) of a class into scope by their simple names: one member with `import static java.lang.Math.max;`, all of them with `import static java.lang.Math.*;`.[^jls-7-5-3][^jls-7-5-4]

```java title="Retry.java"
import static java.lang.Math.max;
import static java.util.concurrent.TimeUnit.SECONDS;

import java.util.List;

public class Retry {
    public static void main(String[] args) {
        List<Long> delaysMs = List.of(SECONDS.toMillis(2), 50L);
        for (long delay : delaysMs) {
            System.out.println(max(100, delay));
        }
    }
}
```

Output on JDK 17:

```text
2000
100
```

Oracle's guide on static import recommends using it "very sparingly": when you need frequent access to static members of one or two classes. Overused, it hides which class a member comes from, and importing all members of a class is particularly harmful to readability.[^static-import] JUnit's own examples statically import single assertion methods such as `assertEquals`.[^junit-test-classes]

### Getters, setters and behaviour

A `private` field with a public setter that assigns whatever it is given protects nothing: any code can still put any value into it. The protection comes from methods that check the rules while they change the state, like `withdraw` above or the tutorial's gear-changing method that rejects an invalid gear,[^tut-object] instead of `setBalanceCents`.

Martin Fowler's "Tell, Don't Ask" principle says the same: rather than asking an object for data and acting on it, tell the object what to do, and move the behaviour into the object that has the data.[^fowler-tda] He calls objects that are "little more than bags of getters and setters", with the logic elsewhere, an **anemic domain model**, and argues that this is a procedural design.[^fowler-anemic]

A getter can also leak state. Returning an internal mutable list lets callers change it behind the object's back; `Collections.unmodifiableList` returns a read-only view instead, whose modification methods throw `UnsupportedOperationException`:[^unmodifiable-list]

```java title="Statement.java"
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class Statement {
    private final List<String> entries = new ArrayList<>();

    void record(String entry) {
        entries.add(entry);
    }

    List<String> entriesLeaky() {
        return entries;
    }

    List<String> entries() {
        return Collections.unmodifiableList(entries);
    }

    public static void main(String[] args) {
        Statement statement = new Statement();
        statement.record("deposit 100.00");
        statement.entriesLeaky().add("deposit 1000000.00");
        System.out.println(statement.entries().size());
        try {
            statement.entries().add("deposit 5.00");
        } catch (UnsupportedOperationException e) {
            System.out.println("read-only view");
        }
    }
}
```

Output on JDK 17:

```text
2
read-only view
```

The forged entry got in through the leaky getter. The view still "reads through" to the internal list, so later changes made by `Statement` itself are visible in it.[^unmodifiable-list] Copies and fully immutable objects are covered in the "Immutable objects" topic of this stage.

## Middle: packages as a design tool, and how access is checked

### Package-private as a design tool

Access control exists, in the JLS's words, to prevent the users of a package or class from depending on unnecessary details of its implementation.[^jls-6-6] The package is the unit for that: a package exposes a few `public` types and keeps its helpers at package access. In the JLS's own example, the package-access class `PointVec` "is not public and not part of the public interface of the package", while `public` `Point` is.[^jls-6-6-1]

In the project above, `FeeCalculator` can be renamed, split or rewritten without breaking any code outside `com.bank.payments`, because no such code can refer to it.[^jls-6-6-1] Making it `public` "just in case" turns it into part of the package's public interface, which other teams may start to use.[^jls-6-6-1]

Two rules shape how you lay out packages:

- **Subpackages are not nested scopes.** The hierarchical naming of packages has no significance for access: code in `oliver.twist` has no better access to `oliver` than code in any other package.[^jls-7-1] So moving helpers into `com.bank.payments.internal` forces them to become `public`, and then everyone can use them. Without modules, a name like `internal` is only a convention.
- **One package can span several directories.** `javac` accepts several source directories, each structured by package.[^javac-arrangement] This is how tests reach package-private code: Maven keeps tests in `src/test/java` next to `src/main/java`,[^maven-layout] and a test class declared in the same package can use package-private members. The JUnit User Guide recommends leaving out `public` on test classes and methods unless there is a technical reason, and only forbids `private`.[^junit-test-classes]

### `private` and nested classes: nestmates

Because `private` access is granted to the whole body of the top-level class,[^jls-6-6-1] `greaterThan` below reads `other.cents` of another `Money` object, and the nested `Formatter` reads `cents` too. The constructor is `private`, so code outside `Money` can create one only through the factory method:

```java title="Money.java"
public class Money {
    private final long cents;

    private Money(long cents) {
        this.cents = cents;
    }

    static Money ofCents(long cents) {
        return new Money(cents);
    }

    boolean greaterThan(Money other) {
        return cents > other.cents;
    }

    static class Formatter {
        String format(Money m) {
            return m.cents / 100 + "." + String.format("%02d", m.cents % 100);
        }
    }

    public static void main(String[] args) {
        Money a = Money.ofCents(1_050);
        Money b = Money.ofCents(999);
        System.out.println(a.greaterThan(b));
        System.out.println(new Formatter().format(a));
    }
}
```

Output on JDK 17:

```text
true
10.50
```

`Money` and `Money$Formatter` are two class files, yet the JVM lets one read the other's private field. Since Java 11, `javac` compiles a top-level class and its nested classes into one **nest**: the host lists its members in a `NestMembers` attribute, each member names its host in `NestHost`, and the JVM allows private access between classes of the same nest.[^jep181][^jvms-5-4-4] `javap -v` shows the attributes:

<!-- snippet -->
```bash
javap -v Money | grep -A1 NestMembers:
javap -v 'Money$Formatter' | grep NestHost:
```

Output on JDK 17:

```text
NestMembers:
  Money$Formatter
NestHost: class Money
```

Before nests, compilers broadened the access of private members to the package by generating package-private bridge methods, which JEP 181 says subvert encapsulation.[^jep181] You can still see one by compiling the same file for Java 10: with `javac --release 10`, `javap -p Money` lists an extra method `static long access$000(Money)`, with package access; compiled for 17, `Money` has no such method.

### The JVM checks access again at run time

The JLS describes accessibility as a static property, determined at compile time from types and modifiers.[^jls-6-6] The JVM checks it a second time: when it resolves a reference to a class, field or method, it applies access control, and if the target is not accessible it throws `IllegalAccessError`.[^jvms-5-4-4] The two checks disagree when the classes were compiled against different versions of each other.

The JLS warns that changing a member to permit less access "may break compatibility with pre-existing binaries, causing a linkage error", and that this is therefore not recommended for widely distributed classes.[^jls-13-4-7] Here a library makes its method `private` and only the library is recompiled:

```java title="FeeTable.java (version 1)"
public class FeeTable {
    public static long feeCents(long amountCents) {
        return amountCents / 100;
    }
}
```

```java title="Checkout.java"
public class Checkout {
    public static void main(String[] args) {
        System.out.println(FeeTable.feeCents(50_000));
    }
}
```

<!-- snippet -->
```bash
javac -d out FeeTable.java Checkout.java
java -cp out Checkout          # prints 500
# version 2: "public static long feeCents" becomes "private static long feeCents"
javac -d out FeeTable.java     # only the library is recompiled
java -cp out Checkout
```

Output of the last command on JDK 17:

```text
Exception in thread "main" java.lang.IllegalAccessError: class Checkout tried to access private method 'long FeeTable.feeCents(long)' (Checkout and FeeTable are in unnamed module of loader 'app')
	at Checkout.main(Checkout.java:3)
```

The `IllegalAccessError` API documentation says the compiler normally catches this error, and it can only occur at run time if the definition of a class has incompatibly changed.[^illegal-access-error] In a service, that is the situation after a dependency upgrade when another library on the class path was compiled against the old version: everything compiled, and the error appears only when the line runs. Recompiling `Checkout` against version 2 turns it into a compile-time error instead.

The run-time check has one more subtlety. To the JVM, a **run-time package** is the package name *plus* the class loader that defined the class.[^jvms-5-3] Package access requires the same run-time package,[^jvms-5-4-4] so two classes with the same package name, loaded by different class loaders, cannot use each other's package-access members.

Two related rules belong to the inheritance topic: an overriding method must provide at least as much access as the method it overrides,[^jls-8-4-8-3] and `protected` access from another package is limited to code responsible for the object's implementation.[^jls-6-6-2]

### Modules: a boundary above packages

Packages alone cannot express "public to my other packages, hidden from everyone else": a `public` type is accessible from every package, and subpackages get no special access.[^jls-7-1][^jls-6-6-1] Java 9 added **modules**, and a package that its module does not export can be used only by code inside the module (JEP 261).[^jep261][^jls-7] A module is a named set of packages declared in `module-info.java`, with these directives:[^jls-7-7][^jls-7-7-1][^jls-7-7-2]

| Directive | Effect |
|-----------|--------|
| `requires m;` | this module depends on module `m` and reads it |
| `requires transitive m;` | modules that require this module also read `m` |
| `requires static m;` | needed at compile time, optional at run time |
| `exports p;` | other modules can use the `public` and `protected` types of package `p`, and their `public` and `protected` members, at compile time and run time |
| `exports p to m;` | the same, but only for module `m` (a qualified export) |
| `opens p;` | other modules get **deep reflection** on all types and members of `p`, including `private`, at run time only |
| `open module …` | every package is open for deep reflection |
| `uses` / `provides … with` | consume and provide services through `java.util.ServiceLoader` |

Every module except `java.base` itself depends on `java.base`, implicitly if its declaration does not say so.[^jls-7-7-1] The consequence JEP 261 points out: `public` no longer guarantees that an element is accessible everywhere; it also depends on whether its package is exported or opened and whether the module is read by the code trying to use it.[^jep261-compat]

The diagram shows what code in module `com.bank.app`, which requires `com.bank.payments`, can reach in it: the public types of the exported package, and nothing in the package that is not exported.[^jls-7-7][^jls-7-7-2]

```mermaid
flowchart LR
  app["module com.bank.app"] -->|"requires"| mod
  subgraph mod["module com.bank.payments"]
    api["com.bank.payments: exported"]
    internal["com.bank.payments.internal: not exported"]
  end
  app -->|"public types: compile and run"| api
  app -.->|"no access, even to public types"| internal
```

Here is that project, with `FeeRules` now a `public` class in the internal package:

<!-- snippet -->
```java title="src/com.bank.payments/module-info.java"
module com.bank.payments {
    exports com.bank.payments;
}
```

<!-- snippet -->
```java title="src/com.bank.app/module-info.java"
module com.bank.app {
    requires com.bank.payments;
}
```

If `com.bank.app` imports `com.bank.payments.internal.FeeRules`, compiling with `javac -d out --module-source-path src -m com.bank.app,com.bank.payments` on JDK 17 fails:

```text
src\com.bank.app\com\bank\app\Main.java:3: error: package com.bank.payments.internal is not visible
import com.bank.payments.internal.FeeRules;
                        ^
  (package com.bank.payments.internal is declared in module com.bank.payments, which does not export it)
1 error
```

The same source files compiled onto the class path, without the `module-info.java` files, compile and run, because `FeeRules` is `public`. `java --module-path out --describe-module com.bank.payments` prints the module's directives, including `exports com.bank.payments` and `contains com.bank.payments.internal` for the hidden package.[^java-describe-module]

Code on the class path belongs to an **unnamed module**, which reads every module and exports and opens all of its packages.[^jls-7-7-5][^module-class] A JAR without `module-info.class` placed on the module path becomes an **automatic module**, named by the `Automatic-Module-Name` manifest attribute or, failing that, from the file name: `foo-bar-1.2.3-SNAPSHOT.jar` becomes `foo.bar`.[^module-finder]

Java 25 adds `import module M;`, which imports every package that module `M` exports, in any source file, modular or not (JEP 511).[^jep511]

## Senior: strong encapsulation in production

### What changed in JDK 9, 16 and 17

The JDK's own code is split into modules. JEP 403 lists what is internal: all of `sun.*`, most of `com.sun.*`, `jdk.*` and `org.*`, and some non-public classes, methods and fields of `java.*`.[^jep403] Modules give **strong encapsulation**: code outside a module can only access the public and protected elements of the packages the module exports, at compile time and at run time, including through reflection.[^jep403] It was introduced in steps; the timeline shows them.[^jep260][^jep396][^jep403]

```mermaid
timeline
  JDK 9 : internals not visible at compile time (JEP 260) : run time relaxed by default, --illegal-access=permit
  JDK 16 : --illegal-access=deny becomes the default (JEP 396)
  JDK 17 : --illegal-access has no effect (JEP 403) : opening packages needs --add-opens or Add-Opens
```

From JDK 9 through 15, code on the class path could still reach the internals that existed in JDK 8 by reflection, with only a warning on the first access (`--illegal-access=permit`). JDK 16 made `deny` the default, and JDK 17 made the option obsolete: any value only prints a warning.[^jep403] On JDK 17:

```text
OpenJDK 64-Bit Server VM warning: Ignoring option --illegal-access=permit; support was removed in 17.0
```

The exception is a small set of **critical internal APIs** such as `sun.misc.Unsafe`: the `sun.misc` and `sun.reflect` packages are still exported and open, from the `jdk.unsupported` module.[^jep403]

So a service that ran on JDK 11 can fail on JDK 17 without a code change, in a library that relied on internals. JEP 403 lists typical cases, the first being frameworks that call the protected `defineClass` methods of `java.lang.ClassLoader` to define classes at run time.[^jep403]

### Two exceptions, two causes

Strong encapsulation fails in two different ways, and the exception tells you which:

| Exception | Comes from | Typical cause |
|-----------|-----------|---------------|
| `IllegalAccessError` | the JVM, while linking compiled code to a class or member it cannot access[^jvms-5-4-4][^illegal-access-error] | code compiled against a package that is not exported at run time, for example a `sun.*` class compiled with `--add-exports` |
| `InaccessibleObjectException` | `setAccessible(true)` in the reflection API[^setaccessible][^ioe] | deep reflection into a package that is not opened to the caller's module |

This program runs on the class path. It sets a private field of its own nested class by reflection, then asks for `ClassLoader.defineClass`:

```java title="DeepReflection.java"
import java.lang.reflect.Field;
import java.lang.reflect.Method;

public class DeepReflection {
    static class Account {
        private long balanceCents = 7_500;
    }

    public static void main(String[] args) throws Exception {
        Field balance = Account.class.getDeclaredField("balanceCents");
        balance.setAccessible(true);
        Account account = new Account();
        balance.setLong(account, -1);
        System.out.println("own class: " + account.balanceCents);

        Method defineClass = ClassLoader.class.getDeclaredMethod(
                "defineClass", String.class, byte[].class, int.class, int.class);
        System.out.println("trySetAccessible: " + defineClass.trySetAccessible());
        defineClass.setAccessible(true);
        System.out.println("JDK class: opened");
    }
}
```

Output on JDK 17 (the module number after `@` differs between runs; stack trace shortened):

```text
own class: -1
trySetAccessible: false
Exception in thread "main" java.lang.reflect.InaccessibleObjectException: Unable to make protected final java.lang.Class java.lang.ClassLoader.defineClass(java.lang.String,byte[],int,int) throws java.lang.ClassFormatError accessible: module java.base does not "opens java.lang" to unnamed module @63961c42
	at java.base/java.lang.reflect.AccessibleObject.checkCanSetAccessible(AccessibleObject.java:354)
	...
	at DeepReflection.main(DeepReflection.java:19)
```

Read it as three facts:

- **Your own `private` fields are not protected from reflection on the class path.** The API documentation says `setAccessible` always succeeds when the declaring class is in an unnamed or open module (if a security manager is installed, it is asked first),[^setaccessible] so the invariant "balance ≥ 0" was broken in one line. On the class path, access modifiers stop code that uses the class normally, not code that uses deep reflection.
- **`trySetAccessible()` returns `false` instead of throwing.**[^trysetaccessible] A library can use it to take another path when access cannot be enabled.
- **The message names the fix.** `module java.base does not "opens java.lang" to unnamed module` means: open package `java.lang` of module `java.base` to the class path.

With `java --add-opens java.base/java.lang=ALL-UNNAMED DeepReflection` the same program prints `trySetAccessible: true` and `JDK class: opened`.[^java-add-opens][^jep261-break]

### Diagnosing and fixing it

What to do, in the order JEP 403 recommends:[^jep403]

1. **Upgrade the library.** Many maintainers have moved to standard APIs; for `defineClass`, the replacement is `MethodHandles.Lookup::defineClass`, available since JDK 9.[^jep403] Unlike the next steps, this removes the dependency on internals instead of permitting it, if the new version no longer uses them.
2. **Find static uses with `jdeps --jdk-internals`.** It reports class-level dependences on JDK internal APIs and suggests replacements.[^jdeps-internals] For a class that refers to `sun.security.util.SecurityConstants`, JDK 17 prints (excerpt):

   ```text
   Internal.class -> java.base
      Internal                                           -> sun.security.util.SecurityConstants                JDK internal API (java.base)
   ```

   It analyzes the dependences of class files,[^jdeps-internals] and a reflective access, where the class and member names are strings, is not one: run on `DeepReflection.class`, JDK 17's `jdeps --jdk-internals` prints nothing. For those, the stack trace of the `InaccessibleObjectException` shows the code that made the call.
3. **Open exactly what is needed, as a stopgap.** `--add-opens module/package=target` opens one package to one module, or to the class path with `ALL-UNNAMED`; `--add-exports` exports a package for normal access at compile time and run time.[^java-add-opens][^jep261-break] For an application started with `java -jar`, the manifest attributes `Add-Opens` and `Add-Exports` do the same for `ALL-UNNAMED`; they are read only from the main executable JAR.[^jep261-manifest]

<!-- snippet -->
```text
Main-Class: com.bank.app.Main
Add-Opens: java.base/java.lang
```

JEP 261 warns that these options must be used with great care: you gain access to an internal API at your own risk, and if it changes or is removed, your application fails.[^jep261-break] So each `--add-opens` is a dependency on a JDK implementation detail. For an application that needs one because of a library, JEP 403 recommends updating to the latest versions of such components, or urging their maintainers to remove the dependency.[^jep403]

`IllegalAccessError` for a class in a non-exported package has the same shape. JEP 403's own example, run on JDK 17 after compiling it with `--add-exports java.base/sun.security.util=ALL-UNNAMED`:[^jep403]

```text
Exception in thread "main" java.lang.IllegalAccessError: class Internal (in unnamed module @0x2c7b84de) cannot access class sun.security.util.SecurityConstants (in module java.base) because module java.base does not export sun.security.util to unnamed module @0x2c7b84de
```

Running it with the same `--add-exports` flag removes the error, with the same risk as `--add-opens`.[^jep261-break]

### Frameworks in a modular application

The same rules apply to your own named modules. A framework that reads or writes private fields, such as a serializer, needs the package opened to it: JEP 261 lists declaring the module `open`, declaring the package `opens`, or `--add-opens`.[^jep261-compat] In this example, module `com.acme.json` serializes an object of module `com.bank.app` by reading its private fields. Without an `opens` directive, JDK 17 fails with:

```text
Exception in thread "main" java.lang.reflect.InaccessibleObjectException: Unable to make field private final long com.bank.app.Main$Payment.amountCents accessible: module com.bank.app does not "opens com.bank.app" to module com.acme.json
```

A qualified `opens` grants deep reflection to that framework only, and keeps the package closed at compile time:[^jls-7-7-2]

<!-- snippet -->
```java title="src/com.bank.app/module-info.java"
module com.bank.app {
    requires com.acme.json;
    opens com.bank.app to com.acme.json;
}
```

With it, the program prints `{"amountCents":50000}`. A qualified `opens` is much narrower than `open module`, which grants deep reflection on all its packages to every module.[^jls-7-7]

Reflection has limits even when access is granted: `setAccessible` cannot enable writing to `static final` fields, to `final` fields of records or of hidden classes.[^setaccessible] JDK 26 goes further (JEP 500): mutating a `final` field through deep reflection prints a warning by default, unless the application enables it with `--enable-final-field-mutation`, and a future release will throw an exception instead.[^jep500]

### Split packages

A **split package** is one package whose classes come from two modules or JARs. On the class path this is silent: entries are searched in order, and a class is looked for in the next entry only when it was not found in the previous one.[^classpath-order] The module system forbids it: resolution fails if two modules export a package with the same name to a module that reads both.[^module-resolution] In addition, if a package is defined both in a named module and on the class path, the package on the class path is ignored, so the class path can no longer add classes to packages built into the runtime.[^jep261-compat]

In this example, two JARs without `module-info`, `acme-strings-1.0.jar` and `acme-numbers-2.3.jar`, both contain package `com.acme.util`. On the module path they become the automatic modules `acme.strings` and `acme.numbers`.[^module-finder] An application module that requires both does not compile on JDK 17 (one of the four errors):

```text
src\app\module-info.java:1: error: module app reads package com.acme.util from both acme.strings and acme.numbers
```

Starting class path code with both JARs on the module path, `java -p mods --add-modules ALL-MODULE-PATH -cp classes com.bank.app.Main`, fails at startup:

```text
Error occurred during initialization of boot layer
java.lang.module.ResolutionException: Module acme.strings contains package com.acme.util, module acme.numbers exports package com.acme.util to acme.strings
```

The fixes are on the library side (merge the package, or rename it so that each module has its own), or on yours: keep such JARs on the class path, where the same two JARs load and run together in JDK 17.

### Designing the public surface

What you expose is a commitment. Once other teams' compiled code calls a `public` method, making it less accessible can break their binaries,[^jls-13-4-7] and the JLS notes that once a module is released for others to reuse, its author has committed to its name and API.[^jls-7-7-1] The rules in this lesson lead to these decisions:

- **Start closed.** The Java Tutorials recommend the most restrictive access level that makes sense, `private` unless there is a good reason,[^tut-access] and reducing access later is what can break compiled callers.[^jls-13-4-7]
- **Expose behaviour, not fields.** A method such as `withdraw` can keep checking the invariant while its implementation changes; a public field cannot, and a setter that assigns any value does not.[^tut-object][^tut-access]
- **Use the package as the unit of hiding.** One package with a small public API and package-private helpers is enforced by the compiler and by the JVM without modules,[^jls-6-6-1][^jvms-5-4-4] though not against deep reflection on the class path.[^setaccessible]
- **For a library, decide what the module exports.** The JLS calls `requires transitive` and unqualified `exports` directives the primary API of a module.[^jls-7-7] Implementation packages stay unexported, or are exported with `exports … to` only to your own friend modules.[^jls-7-7-2] A library that is not modular yet can still fix its module name with `Automatic-Module-Name`; otherwise the name is derived from the JAR file name,[^module-finder] and the JLS warns that automatic modules' names and exported packages may change when they become explicit modules.[^jls-7-7-1]
- **Open for frameworks, narrowly.** Open the packages your serializer or ORM needs to that module only, instead of `open module`.[^jls-7-7-2]

For a service deployed as one application on the class path, the module system does not separate its packages from each other: they are all in the unnamed module, which exports and opens all of them.[^jls-7-7-5] Inside such a service, the boundaries the compiler and the JVM enforce are the access modifiers, with the package as the unit.[^jls-6-6-1][^jvms-5-4-4]

## Common mistakes and misconceptions

- **"No modifier means private"** (or "means public"). It means package access: every class in the same package, nothing outside it.[^jls-6-6-1]
- **"`protected` is for subclasses only."** It includes every class in the same package, plus subclasses elsewhere.[^jls-6-6-1][^tut-access]
- **"`private` is per object."** It is per top-level class: an object can read another object's private fields of the same class, and nested classes share private members.[^jls-6-6-1]
- **"A subpackage can see its parent package's package-private members."** Packages are not nested for access; `a.b` has no better access to `a` than any other package.[^jls-7-1]
- **"`import` gives access to a class."** It only shortens names in one file; an inaccessible class cannot be imported.[^jls-7-5][^jls-7-5-1]
- **"Private fields with getters and setters are encapsulation."** A setter for every field lets any code put the object into any state; encapsulation needs methods that enforce the rules.[^tut-object][^fowler-anemic]
- **"Access is only checked by the compiler."** The JVM checks it again during linking and throws `IllegalAccessError`, for example after a library made a member less accessible.[^jvms-5-4-4][^jls-13-4-7]
- **"`public` means accessible from everywhere."** Across modules, only in exported packages.[^jep261-compat][^jls-7-7]
- **"`--illegal-access=permit` brings back JDK 8 behaviour on JDK 17."** On JDK 17 the option is ignored with a warning; use `--add-opens` for the specific package, or upgrade the library.[^jep403][^java-obsolete]
- **"`setAccessible(true)` can always break in."** It fails with `InaccessibleObjectException` when the package is not opened to the caller, and it cannot make `static final` fields or record fields writable.[^setaccessible]
- **"`private` keeps data safe from any other code in the JVM."** On the class path, deep reflection can read and write private fields of your classes.[^setaccessible]

## In interviews

### Junior

- What are the four access levels in Java, and what does each allow?
- What is encapsulation, and why is a public field a problem?
- What does a class get when you write no access modifier?
- What does `import` do? Why don't you need to import `String`?
- Can a top-level class be `private`?

### Middle

- Why would you make a class package-private? How do you test it?
- Can an object access a private field of another object of the same class? What about a nested class?
- A service fails with `IllegalAccessError` after a dependency upgrade, although everything compiled. What happened?
- What is the difference between `exports` and `opens`? What is `requires transitive` for?

### Senior

- After moving a service from JDK 11 to JDK 17, startup fails with `InaccessibleObjectException: … module java.base does not "opens java.lang" to unnamed module`. How do you diagnose it, and what do you change?
- Why doesn't `--illegal-access=permit` help any more, and what does `--add-opens` cost you?
- Your team publishes a client library used by twenty services. How do you decide what is `public`, and would you add a `module-info.java`?
- What is a split package, and why does it break on the module path but not on the class path?

## Check yourself

### Junior

- [ ] I can explain what encapsulation protects, and write a class whose invariant no other class can break
- [ ] I can fill in the access table (class, package, subclass, world) from memory and pick a modifier for a member
- [ ] I can lay out packages in directories, compile them with `javac -d`, run them with `java -cp`, and use imports and static imports

### Middle

- [ ] I can design a package with a small public API and package-private helpers, and test the helpers from the same package
- [ ] I can explain nestmates and why a changed access modifier leads to `IllegalAccessError`
- [ ] I can write a `module-info.java` with `requires`, `exports` and `opens`, and say what other modules can access

### Senior

- [ ] I can tell `InaccessibleObjectException` from `IllegalAccessError`, find the cause with the message, the stack trace and `jdeps`, and choose between upgrading, `--add-opens` and `opens`
- [ ] I can recognize a split package error on the module path and name the fixes
- [ ] I can decide and defend what a library or service exposes, and what it opens to frameworks

## Further reading

- [JLS §6.6 Access Control](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.6): the exact rules, with examples for every access level.
- [JLS Chapter 7, Packages and Modules](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html): packages, imports and module declarations.
- [JEP 261: Module System](https://openjdk.org/jeps/261): the module system, its command-line options and its compatibility notes.
- [JEP 403: Strongly Encapsulate JDK Internals](https://openjdk.org/jeps/403): what changed in JDK 17, with the error messages you will see.

[^jls-6-1]: [Java Language Specification, Java SE 21, §6.1 Declarations (unique package names)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.1)
[^jls-6-6]: [Java Language Specification, Java SE 21, §6.6 Access Control](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.6)
[^jls-6-6-1]: [Java Language Specification, Java SE 21, §6.6.1 Determining Accessibility (with Examples 6.6-1 to 6.6-5)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.6.1)
[^jls-6-6-2]: [Java Language Specification, Java SE 21, §6.6.2 Details on protected Access](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.6.2)
[^jls-7]: [Java Language Specification, Java SE 21, Chapter 7 Packages and Modules (introduction)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html)
[^jls-7-1]: [Java Language Specification, Java SE 21, §7.1 Package Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.1)
[^jls-7-3]: [Java Language Specification, Java SE 21, §7.3 Compilation Units](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.3)
[^jls-7-4-2]: [Java Language Specification, Java SE 21, §7.4.2 Unnamed Packages](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.4.2)
[^jls-7-5]: [Java Language Specification, Java SE 21, §7.5 Import Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.5)
[^jls-7-5-1]: [Java Language Specification, Java SE 21, §7.5.1 Single-Type-Import Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.5.1)
[^jls-7-5-3]: [Java Language Specification, Java SE 21, §7.5.3 Single-Static-Import Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.5.3)
[^jls-7-5-4]: [Java Language Specification, Java SE 21, §7.5.4 Static-Import-on-Demand Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.5.4)
[^jls-7-6]: [Java Language Specification, Java SE 21, §7.6 Top Level Class and Interface Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.6)
[^jls-7-7]: [Java Language Specification, Java SE 21, §7.7 Module Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.7)
[^jls-7-7-1]: [Java Language Specification, Java SE 21, §7.7.1 Dependences](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.7.1)
[^jls-7-7-2]: [Java Language Specification, Java SE 21, §7.7.2 Exported and Opened Packages](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.7.2)
[^jls-7-7-5]: [Java Language Specification, Java SE 21, §7.7.5 Unnamed Modules](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.7.5)
[^jls-8-4-8-3]: [Java Language Specification, Java SE 21, §8.4.8.3 Requirements in Overriding and Hiding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.3)
[^jls-8-8-9]: [Java Language Specification, Java SE 21, §8.8.9 Default Constructor](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.9)
[^jls-9-3]: [Java Language Specification, Java SE 21, §9.3 Field (Constant) Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.3)
[^jls-9-4]: [Java Language Specification, Java SE 21, §9.4 Method Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.4)
[^jls-13-4-7]: [Java Language Specification, Java SE 21, §13.4.7 Access to Members and Constructors](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.7)
[^jvms-5-3]: [JVM Specification, Java SE 21, §5.3 Creation and Loading (run-time package)](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.3)
[^jvms-5-4-4]: [JVM Specification, Java SE 21, §5.4.4 Access Control](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.4.4)
[^tut-access]: [The Java Tutorials: Controlling Access to Members of a Class (access table and tips)](https://docs.oracle.com/javase/tutorial/java/javaOO/accesscontrol.html)
[^tut-object]: [The Java Tutorials: What Is an Object? (data encapsulation)](https://docs.oracle.com/javase/tutorial/java/concepts/object.html)
[^static-import]: [Java SE 8 Documentation: Static Import](https://docs.oracle.com/javase/8/docs/technotes/guides/language/static-import.html)
[^javac-arrangement]: [JDK 21 Tool Specifications: javac, Arrangement of Source Code](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#arrangement-of-source-code)
[^javac-d]: [JDK 21 Tool Specifications: javac, `-d` option](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-d)
[^java-cp]: [JDK 21 Tool Specifications: java, Standard Options (`--class-path`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#standard-options-for-java)
[^java-describe-module]: [JDK 21 Tool Specifications: java, Standard Options (`--describe-module`, `--module-path`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#standard-options-for-java)
[^java-add-opens]: [JDK 21 Tool Specifications: java, Extra Options (`--add-opens`, `--add-exports`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#extra-options-for-java)
[^java-obsolete]: [JDK 21 Tool Specifications: java, Obsolete Java Options (`--illegal-access`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#obsolete-java-options)
[^jdeps-internals]: [JDK 21 Tool Specifications: jdeps, Possible Options (`--jdk-internals`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jdeps.html#possible-options)
[^setaccessible]: [AccessibleObject.setAccessible(boolean) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/AccessibleObject.html#setAccessible(boolean))
[^trysetaccessible]: [AccessibleObject.trySetAccessible() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/AccessibleObject.html#trySetAccessible())
[^ioe]: [InaccessibleObjectException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/InaccessibleObjectException.html)
[^illegal-access-error]: [IllegalAccessError (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/IllegalAccessError.html)
[^module-class]: [Module (Java SE 21 API): unnamed modules](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Module.html)
[^module-resolution]: [java.lang.module (Java SE 21 API): Resolution](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/module/package-summary.html#resolution)
[^module-finder]: [ModuleFinder.of (Java SE 21 API): automatic modules](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/module/ModuleFinder.html#of(java.nio.file.Path...))
[^unmodifiable-list]: [Collections.unmodifiableList (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#unmodifiableList(java.util.List))
[^jep181]: [JEP 181: Nest-Based Access Control (JDK 11)](https://openjdk.org/jeps/181)
[^jep260]: [JEP 260: Encapsulate Most Internal APIs (JDK 9)](https://openjdk.org/jeps/260)
[^jep261]: [JEP 261: Module System (JDK 9)](https://openjdk.org/jeps/261)
[^jep261-break]: [JEP 261: Module System, Breaking encapsulation (`--add-exports`, `--add-opens`)](https://openjdk.org/jeps/261)
[^jep261-manifest]: [JEP 261: Module System, Packaging: JAR-file manifest attributes `Add-Exports` and `Add-Opens`](https://openjdk.org/jeps/261)
[^jep261-compat]: [JEP 261: Module System, Risks and Assumptions (compatibility changes)](https://openjdk.org/jeps/261)
[^jep396]: [JEP 396: Strongly Encapsulate JDK Internals by Default (JDK 16)](https://openjdk.org/jeps/396)
[^jep403]: [JEP 403: Strongly Encapsulate JDK Internals (JDK 17)](https://openjdk.org/jeps/403)
[^jep500]: [JEP 500: Prepare to Make Final Mean Final (JDK 26)](https://openjdk.org/jeps/500)
[^jep511]: [JEP 511: Module Import Declarations (JDK 25)](https://openjdk.org/jeps/511)
[^classpath-order]: [Setting the Class Path (JDK 8), Specification Order](https://docs.oracle.com/javase/8/docs/technotes/tools/windows/classpath.html)
[^maven-layout]: [Apache Maven: Introduction to the Standard Directory Layout](https://maven.apache.org/guides/introduction/introduction-to-the-standard-directory-layout.html)
[^junit-test-classes]: [JUnit User Guide: Test Classes and Methods (class and method visibility)](https://docs.junit.org/current/writing-tests/test-classes-and-methods.html)
[^fowler-tda]: [Martin Fowler: TellDontAsk](https://martinfowler.com/bliki/TellDontAsk.html)
[^fowler-anemic]: [Martin Fowler: AnemicDomainModel](https://martinfowler.com/bliki/AnemicDomainModel.html)
