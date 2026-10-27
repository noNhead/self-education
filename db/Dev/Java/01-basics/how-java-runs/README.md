---
id: java.basics.how-java-runs
title: "How Java runs: JDK, JVM, class loading and JIT"
lang: en
track: Dev/Java
module: 01-basics
order: 10
level: junior
levels: [junior, middle, senior]
interview_relevance: high
outcomes:
  junior:
    - "Explain what the JDK, the JVM and bytecode are"
    - "Compile and run a program with javac and java"
    - "Explain what “write once, run anywhere” does and does not mean"
  middle:
    - "Explain how the JVM loads, links and initializes a class, and predict when initialization happens"
    - "Explain class loader delegation and find where a class was loaded from"
    - "Diagnose ClassNotFoundException, NoClassDefFoundError and ExceptionInInitializerError"
  senior:
    - "Explain tiered JIT compilation, OSR and deoptimization, and read -XX:+PrintCompilation output"
    - "Diagnose slow warm-up and a full code cache in production"
    - "Choose between CDS, the AOT cache and Native Image to cut startup time, and defend the trade-off"
prerequisites: []
tags: [jvm, jdk, bytecode, javac, class-loading, jit]
applies_to: "Java SE 17+ (examples run on JDK 17 HotSpot; changes in Java 18–25 are noted)"
estimated_minutes: 30
sources:
  - id: jvms-21-ch1
    title: "The Java Virtual Machine Specification, Java SE 21: Chapter 1, Introduction"
    url: https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-1.html
    tier: 1
  - id: jvms-21-ch2
    title: "The Java Virtual Machine Specification, Java SE 21: Chapter 2, The Structure of the JVM"
    url: https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html
    tier: 1
  - id: jvms-21-ch4
    title: "The Java Virtual Machine Specification, Java SE 21: Chapter 4, The class File Format"
    url: https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html
    tier: 1
  - id: jvms-25-ch4
    title: "The Java Virtual Machine Specification, Java SE 25: Chapter 4, The class File Format"
    url: https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-4.html
    tier: 1
  - id: jvms-21-ch5
    title: "The Java Virtual Machine Specification, Java SE 21: Chapter 5, Loading, Linking, and Initializing"
    url: https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html
    tier: 1
  - id: jls-21-ch12
    title: "The Java Language Specification, Java SE 21: Chapter 12, Execution"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html
    tier: 1
  - id: jls-21-ch4
    title: "The Java Language Specification, Java SE 21: Chapter 4, Types, Values, and Variables"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html
    tier: 1
  - id: jls-21-ch15
    title: "The Java Language Specification, Java SE 21: Chapter 15, Expressions"
    url: https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html
    tier: 1
  - id: jdk21-tools
    title: "Java Development Kit Version 21 Tool Specifications (javac, java, javap, jlink, jcmd)"
    url: https://docs.oracle.com/en/java/javase/21/docs/specs/man/index.html
    tier: 1
  - id: jdk21-api
    title: "Java SE 21 API: ClassLoader, ClassNotFoundException, NoClassDefFoundError, ExceptionInInitializerError, UnsupportedClassVersionError"
    url: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ClassLoader.html
    tier: 1
  - id: jdk21-vm-guide
    title: "Java SE 21 HotSpot Virtual Machine Guide: Performance Enhancements; Class Data Sharing"
    url: https://docs.oracle.com/en/java/javase/21/vm/java-hotspot-virtual-machine-performance-enhancements.html
    tier: 1
  - id: hotspot-glossary
    title: "HotSpot Glossary of Terms (OpenJDK)"
    url: https://openjdk.org/groups/hotspot/docs/HotSpotGlossary.html
    tier: 1
  - id: jdk17u-source
    title: "OpenJDK jdk17u HotSpot source: compilationPolicy.hpp, compileTask.cpp, nmethod.hpp, codeCache.cpp, compileBroker.cpp, sweeper.cpp"
    url: https://github.com/openjdk/jdk17u/tree/master/src/hotspot/share
    tier: 1
  - id: jdk-8048190
    title: "JDK-8048190: NoClassDefFoundError omits original ExceptionInInitializerError"
    url: https://bugs.openjdk.org/browse/JDK-8048190
    tier: 1
  - id: javase8-docs
    title: "Java Platform, Standard Edition 8 Documentation (JDK and JRE; Setting the Class Path)"
    url: https://docs.oracle.com/javase/8/docs/index.html
    tier: 1
  - id: jep-330
    title: "JEP 330: Launch Single-File Source-Code Programs"
    url: https://openjdk.org/jeps/330
    tier: 1
  - id: jep-220
    title: "JEP 220: Modular Run-Time Images"
    url: https://openjdk.org/jeps/220
    tier: 1
  - id: jep-350
    title: "JEP 350: Dynamic CDS Archives"
    url: https://openjdk.org/jeps/350
    tier: 1
  - id: jep-400
    title: "JEP 400: UTF-8 by Default"
    url: https://openjdk.org/jeps/400
    tier: 1
  - id: jep-458
    title: "JEP 458: Launch Multi-File Source-Code Programs"
    url: https://openjdk.org/jeps/458
    tier: 1
  - id: jep-483
    title: "JEP 483: Ahead-of-Time Class Loading & Linking"
    url: https://openjdk.org/jeps/483
    tier: 1
  - id: jep-512
    title: "JEP 512: Compact Source Files and Instance Main Methods"
    url: https://openjdk.org/jeps/512
    tier: 1
  - id: jep-514
    title: "JEP 514: Ahead-of-Time Command-Line Ergonomics"
    url: https://openjdk.org/jeps/514
    tier: 1
  - id: jep-515
    title: "JEP 515: Ahead-of-Time Method Profiling"
    url: https://openjdk.org/jeps/515
    tier: 1
  - id: graalvm-native-image
    title: "GraalVM Reference Manual: Native Image"
    url: https://www.graalvm.org/latest/reference-manual/native-image/
    tier: 1
verification:
  status: verified
  checked_at: 2026-10-25
  checked_by: [verify-content]
---

# How Java runs: JDK, JVM, class loading and JIT

> **Why it matters:** every Java program is compiled to bytecode and loaded class by class, and on HotSpot its hot code is compiled again, to machine code, while it runs. A junior needs this to run code and read errors such as `UnsupportedClassVersionError`. A middle developer uses it to fix class loading errors. A senior engineer uses it to explain why a service is slow right after a deploy and to cut its startup time.

## TL;DR

- `javac` compiles `.java` source files into `.class` files; `java` starts a JVM, loads the class you name and calls its `main` method.[^javac][^java]
- A class file holds **bytecode**, the JVM's instruction set, and has a version: 61 for Java 17, 65 for Java 21, 69 for Java 25. A JVM rejects class files newer than it supports.[^jvms-1-2][^jvms21-4-1][^jvms25-4-1][^ucve]
- Before a class is used, the JVM **loads**, **links** (verifies, prepares, resolves) and **initializes** it. Initialization runs the static initializers, on first use of the class, not when it is loaded.[^jvms-5][^jls-12-4-1]
- Class loaders usually ask their parent first. The application class loader finds your classes on the class path, searching the entries in order.[^classloader][^classpath-order]
- HotSpot starts methods in the interpreter, compiles hot ones with C1 and, if they stay hot, with C2 (**tiered compilation**), and can **deoptimize** compiled code when its assumptions break.[^hotspot-tiered][^glossary]
- Startup and warm-up can be cut with CDS archives (on by default), the AOT cache (JDK 24+) or GraalVM Native Image, each at a different cost.[^cds][^jep483][^native-image]

## Junior: compile, run, and what the pieces are

### Two steps: compile, then run

Java code does not run directly. First, the compiler `javac` reads source files and compiles them into class files.[^javac] Then the launcher `java` starts a JVM, loads the class you name and calls its `main()` method.[^java]

The diagram shows that path: `javac` turns the source file `Hello.java` into the class file `Hello.class`, `java` starts a JVM that loads it, and the JVM runs it on your CPU, possibly translating bytecode into machine code along the way (JIT compilation).[^javac][^java][^jvms-2-13]

```mermaid
flowchart LR
  src["Hello.java"] -->|"javac"| cls["Hello.class"]
  cls -->|"java"| jvm["JVM"]
  jvm -->|"runs"| cpu["CPU"]
```

Save this as `Hello.java`:

```java title="Hello.java"
public class Hello {
    public static void main(String[] args) {
        System.out.println("Hello, Java!");
    }
}
```

Compile it, then run it. `javac` writes `Hello.class` next to the source file, and `java` takes the **class name**, not the file name:[^javac-d][^java]

<!-- snippet -->
```bash
javac Hello.java
java Hello
```

Output:

```text
Hello, Java!
```

For a quick experiment you can skip `javac`: since Java 11, `java Hello.java` compiles the file in memory and runs the first top-level class in it (source-file mode).[^jep330][^java-source]

### Bytecode and the JVM

**Bytecode** is the instruction set of the JVM. A class file contains these instructions, a symbol table and other information the JVM needs.[^jvms-1-2] Bytecode is not tied to a processor or an operating system: the same class file runs on any JVM that supports its class file version (more on that below).

`javap -c` disassembles a class file and prints the bytecode of each method.[^javap] For the class above, JDK 17 prints:

<!-- snippet -->
```bash
javap -c Hello
```

Output:

```text
Compiled from "Hello.java"
public class Hello {
  public Hello();
    Code:
       0: aload_0
       1: invokespecial #1                  // Method java/lang/Object."<init>":()V
       4: return

  public static void main(java.lang.String[]);
    Code:
       0: getstatic     #7                  // Field java/lang/System.out:Ljava/io/PrintStream;
       3: ldc           #13                 // String Hello, Java!
       5: invokevirtual #15                 // Method java/io/PrintStream.println:(Ljava/lang/String;)V
       8: return
}
```

Read `main` from top to bottom: get the `System.out` field, load the string constant, call `println`, return. Notice the `Hello()` constructor: you didn't write it, but the compiled class has one.

The JVM Specification describes the JVM as an *abstract* computing machine: it defines the class file format and what each instruction does, not how to build the machine.[^jvms-1-2] Memory layout, the garbage-collection algorithm and whether bytecode is translated into machine code are left to each implementation.[^jvms-2] One option the specification names is translating bytecode into the CPU's own instructions at load time or during execution: **just-in-time (JIT)** code generation.[^jvms-2-13] Oracle's JDK documentation describes its JVM implementation as Java HotSpot technology;[^hotspot-overview] the senior part of this lesson shows how HotSpot does it.

Because the JVM only understands class files, it is not limited to Java: implementors of other languages use it as a delivery vehicle for their languages.[^jvms-1-2]

### JDK, JRE and JVM

Three names describe the pieces, and they nest inside each other:

- The **JVM** runs class files.[^jvms-1-2]
- A **runtime** is a JVM plus the class libraries a program uses. Oracle's Java SE 8 documentation calls this the Java Runtime Environment (**JRE**).[^javase8]
- The **JDK** (Java Development Kit) is a superset: everything in the runtime plus development tools.[^javase8] The JDK 21 tools include `javac` (compiler), `java` (launcher), `javap` (class file disassembler), `jshell` (interactive shell), `jcmd` (diagnostic commands) and `jlink`.[^tools]

The diagram shows how they nest.[^javase8][^tools]

```mermaid
flowchart TB
  subgraph jdk["JDK: develop and run"]
    tools["Tools: javac, javap, jshell, jcmd, jlink, …"]
    subgraph runtime["Runtime: run only (the JRE)"]
      libs["Class libraries"]
      vm["JVM"]
    end
  end
```

To run an application you need only a runtime, not the compiler. `jlink` builds a custom runtime image from just the modules an application needs.[^jlink]

### "Write once, run anywhere" and class file versions

The JVM is the part of the Java platform responsible for its independence from hardware and operating systems.[^jvms-1-2] A class file compiled on Windows runs on Linux or macOS without recompiling. Two limits are worth knowing.

**The runtime must be new enough.** Every class file records its format version, which `javap -v` prints.[^javap] A class compiled by JDK 17:

<!-- snippet -->
```bash
javap -v Hello | grep "major version"
```

Output:

```text
  major version: 61
```

Table 4.1-A of the JVM Specification maps releases to versions: Java SE 17 is 61 and Java SE 21 is 65, and each JVM supports every major version from 45 up to its own.[^jvms21-4-1] A Java SE 25 JVM supports 45 through 69.[^jvms25-4-1] A JVM throws `UnsupportedClassVersionError` for a class file version it does not support.[^ucve] This is what a Java 17 runtime prints for a class compiled by JDK 21:

```text
Error: LinkageError occurred while loading main class Hello
	java.lang.UnsupportedClassVersionError: Hello has been compiled by a more recent version of the Java Runtime (class file version 65.0), this version of the Java Runtime only recognizes class file versions up to 61.0
```

There are two fixes: run on a newer runtime, or compile for the older one with `--release`, which compiles against the rules and API of the given release and generates class files for it.[^javac-release] With JDK 17, `javac --release 11 Hello.java` produces major version 55, the version of Java SE 11.[^jvms21-4-1]

**Some behavior still depends on the platform.** Before Java 18, the default character set of the standard APIs depended on the operating system and the user's locale, so text written on one machine could be corrupted when read on another. Since Java 18 the default is UTF-8.[^jep400]

### Shorter programs in newer Java

- Java 22 extended source-file mode to programs made of several `.java` files.[^jep458] In Java 17 and 21 it compiles only the one file you name.[^java-source]
- Java 25 allows a **compact source file**: a `main` method without a surrounding class, without `static` or `public`. The new `IO` class is in `java.lang`, so it needs no import.[^jep512]

<!-- snippet -->
```java title="Hello.java (Java 25+)"
void main() {
    IO.println("Hello, Java!");
}
```

On existing projects and in interviews you will still see `public static void main(String[] args)`, which works in every version this track covers.[^java]

## Middle: what happens when you run `java Main`

### Loading, linking, initialization

The launcher names the initial class. The JVM creates it, links it, initializes it, and only then calls `public static void main(String[])`.[^jvms-5-2] Every other class goes through the same steps: it is initialized when the program first uses it, and loaded and linked then or earlier. The JVM Specification defines them:[^jvms-5][^jvms-5-4]

- **Loading** finds the binary representation of a class (for example, a class file) and creates the class from it.[^jvms-5]
- **Linking** combines the class into the running JVM. It has three parts:[^jvms-5]
  - **verification** checks that the class file is structurally correct;[^jvms-5-4]
  - **preparation** creates the static fields and sets them to their default values (`0`, `false`, `null`);[^jvms-5-4]
  - **resolution** turns symbolic references from the class's constant pool, such as `java/io/PrintStream.println` in the `javap` output above, into concrete values. It does not have to happen at the same time as verification and preparation.[^jvms-5-4]
- **Initialization** runs the class initialization method `<clinit>`: the static initializers and static field initializers, in the order they appear in the source.[^jls-12-4-2]

The diagram shows the order. Resolution is drawn dashed because a JVM may resolve each reference individually when it is first used, even after the class has been initialized.[^jvms-5-4]

```mermaid
flowchart LR
  load["Loading"] --> verify
  subgraph link["Linking"]
    verify["Verification"] --> prepare["Preparation"]
    prepare -.->|"may be later"| resolve["Resolution"]
  end
  prepare -->|"first use"| init["Initialization"]
```

### When a class is initialized

Initialization of a class consists of executing its static initializers and the initializers of its `static` fields.[^jls-12-4] The Java Language Specification lists exactly when it happens: immediately before the first time

- an instance of the class is created,
- a `static` method declared by the class is invoked,
- a `static` field declared by the class is assigned,
- a `static` field declared by the class is used, **and the field is not a constant variable**.[^jls-12-4-1]

Certain reflective methods in `Class` and `java.lang.reflect` also initialize a class; nothing else does. A class's superclasses are initialized before it.[^jls-12-4-1] A **constant variable** is a `final` variable of primitive type or `String` that is initialized with a constant expression.[^jls-4-12-4]

That exception changes the order of output in this program:

```java title="InitOrder.java"
public class InitOrder {
    static class Config {
        static final String CURRENCY = "EUR";
        static final long STARTED_AT = System.nanoTime();

        static {
            System.out.println("Config initialized");
        }
    }

    public static void main(String[] args) {
        System.out.println("main started");
        System.out.println(Config.CURRENCY);
        long startedAt = Config.STARTED_AT;
        System.out.println("STARTED_AT read");
    }
}
```

Output on JDK 17:

```text
main started
EUR
Config initialized
STARTED_AT read
```

`CURRENCY` is a constant variable (a string literal is a constant expression), so reading it does not initialize `Config`. `STARTED_AT` is `final` too, but a method call such as `System.nanoTime()` is not a constant expression, so reading it is a use that triggers initialization, and the static block runs first.[^jls-12-4-1][^jls-15-29]

At work this explains two things. Static initializers run lazily, at the first real use, so code in them (reading configuration, opening connections) runs at a moment that depends on the order of calls. And a "constant" that is not a constant variable behaves differently from one that is.

### Class loaders and delegation

A **class loader** does the loading. The JVM Specification has two kinds: the bootstrap class loader supplied by the JVM, and user-defined class loaders, which are subclasses of `java.lang.ClassLoader`.[^jvms-5-3] Java SE has three built-in loaders:[^classloader]

- the **bootstrap** class loader, built into the JVM, typically represented as `null`, with no parent;[^classloader]
- the **platform** class loader, responsible for the platform classes: the Java SE APIs, their implementation classes and JDK-specific run-time classes. Some of them are defined by its ancestor, the bootstrap loader;[^classloader]
- the **system** class loader, also called the **application** class loader, which typically defines the classes on the class path and module path. The platform class loader is its parent or an ancestor.[^classloader]

Loaders use a **delegation model**: asked for a class, a loader usually delegates the search to its parent before trying to find the class itself.[^classloader] The diagram shows the chain for the built-in loaders.[^classloader]

```mermaid
flowchart BT
  app["Application class loader: class path, module path"] -->|"delegates to parent"| platform["Platform class loader"]
  platform -->|"delegates to parent"| boot["Bootstrap class loader: built into the JVM"]
```

This program prints the loader of three classes:

```java title="Loaders.java"
public class Loaders {
    public static void main(String[] args) {
        System.out.println(String.class.getClassLoader());
        System.out.println(java.sql.Connection.class.getClassLoader().getName());
        ClassLoader app = Loaders.class.getClassLoader();
        System.out.println(app.getName() + " -> " + app.getParent().getName());
    }
}
```

Output on JDK 17:

```text
null
platform
app -> platform
```

`String` comes from the bootstrap loader (`null`), `java.sql.Connection` from the platform loader, and your own class from the application loader, whose parent is the platform loader.

Writing your own class loaders, isolating applications with them, and the leaks they cause are a topic of their own in stage 09 of this track.

### Where did this class come from?

`-verbose:class` displays information about each loaded class.[^java-verbose] `-Xlog:class+load` logs each loaded class through the JVM's unified logging, with the source it came from.[^java-xlog][^java-appcds] Three lines from running `Loaders` with `-Xlog:class+load` on JDK 17 (path shortened; timestamps differ between runs):

```text
[0.016s][info][class,load] java.lang.String source: shared objects file
[0.041s][info][class,load] Loaders source: file:/C:/…/jdk-l2/
[0.044s][info][class,load] java.sql.Connection source: jrt:/java.sql
```

`file:` is a class path entry, `jrt:/java.sql` names the `java.sql` module in the run-time image,[^jep220] and `shared objects file` is the CDS archive explained in the senior part.

This matters when two JARs contain the same class, for example two versions of one library. The class path is searched in the order you list it, and a class is looked for in the next entry only when it was not found in the previous one,[^classpath-order] so the JAR listed first wins, and `-Xlog:class+load` tells you which one that was.

One more rule catches people: with `java -jar app.jar`, the class named by the `Main-Class` line of the JAR's manifest is started, the JAR is the source of all user classes, and other class path settings are ignored.[^java-jar] `java -cp extra.jar -jar app.jar` does not see `extra.jar`.

### When loading or initialization fails

Three errors look alike in logs and mean different things:

| Error | Thrown when | Usual meaning |
|-------|-------------|---------------|
| `ClassNotFoundException` | code loads a class **by its name as a string**, through `Class.forName`, `ClassLoader.loadClass` or `ClassLoader.findSystemClass`, and no definition is found[^cnfe] | a class named in configuration or code (a driver, a plugin) is not on the class path |
| `NoClassDefFoundError` | the JVM or a class loader loads a class **needed by compiled code** (a method call, `new`) and no definition is found; the class existed when the calling code was compiled[^ncdfe] | the code was compiled against a JAR that is missing at run time, or the class failed to initialize earlier (below) |
| `ExceptionInInitializerError` | an exception is thrown by a static initializer or a static field initializer[^eiie] | a bug or a failed dependency in static setup code |

The last two are linked. If a class's initializer throws an exception, the JVM wraps it in `ExceptionInInitializerError` (unless it is already an `Error`) and marks the class as erroneous. Every later attempt to initialize that class throws `NoClassDefFoundError`.[^jls-12-4-2]

```java title="Rates.java"
import java.math.BigDecimal;
import java.util.Map;

public class Rates {
    static class RatesCache {
        static final Map<String, BigDecimal> RATES = load();

        static Map<String, BigDecimal> load() {
            throw new IllegalStateException("rates service unavailable");
        }
    }

    public static void main(String[] args) {
        for (int attempt = 1; attempt <= 2; attempt++) {
            try {
                System.out.println(RatesCache.RATES.get("EUR"));
            } catch (Throwable e) {
                System.out.println(attempt + ": " + e);
                System.out.println("   cause: " + e.getCause());
            }
        }
    }
}
```

Output on JDK 17.0.11:

```text
1: java.lang.ExceptionInInitializerError
   cause: java.lang.IllegalStateException: rates service unavailable
2: java.lang.NoClassDefFoundError: Could not initialize class Rates$RatesCache
   cause: java.lang.ExceptionInInitializerError: Exception java.lang.IllegalStateException: rates service unavailable [in thread "main"]
```

The class is not retried: once its initialization has failed, every later attempt to initialize it fails, so every read of `RATES` does too. In a service, the logs then fill with `NoClassDefFoundError: Could not initialize class …` long after the real failure. Look for the first `ExceptionInInitializerError` and its cause. Since JDK 18, and in JDK 17 since update 17.0.7, the `NoClassDefFoundError` also carries it as its cause, as the last line shows; older builds omit it.[^jdk-8048190]

## Senior: JIT compilation and startup in production

### Tiered compilation

HotSpot has an **interpreter**, which executes bytecodes one by one, and two JIT compilers: **C1**, a fast, lightly optimizing compiler, and **C2**, a highly optimizing one.[^glossary] With **tiered compilation**, enabled by default, methods are first profiled, then compiled by C1 into code that keeps collecting profiling information, and later compiled by C2 using that profile. `-XX:-TieredCompilation` turns it off.[^hotspot-tiered][^java-jit]

The HotSpot source defines five execution levels:[^compilation-policy]

| Level | Code | Profiling |
|-------|------|-----------|
| 0 | interpreter | yes |
| 1 | C1, full optimization | no |
| 2 | C1 | invocation and back-edge counters only |
| 3 | C1 | full profiling |
| 4 | C2 | uses the profile for optimization |

Normally a method goes 0 → 3 → 4. A trivial method is compiled at level 1 instead of 4, and when the C2 queue is long the policy uses level 2 for a while.[^compilation-policy] A move to the next level is decided by counters of method invocations and loop back-edges compared with thresholds.[^compilation-policy] The diagram shows the usual path, where "hot" means the counters passed their thresholds, and the way back.[^compilation-policy][^glossary]

```mermaid
flowchart LR
  l0["Level 0: interpreter"] -->|"hot"| l3["Level 3: C1, profiling"]
  l3 -->|"still hot"| l4["Level 4: C2"]
  l4 -.->|"deoptimization"| l0
```

What C2 does to the code itself, such as inlining and escape analysis, is covered by the optional stage 09 topic on JIT optimizations.

### Reading `-XX:+PrintCompilation`

`-XX:+PrintCompilation` prints a line every time a method is compiled.[^java-jit] This program calls a small method a million times:

```java title="Hot.java"
public class Hot {
    static long square(long x) {
        return x * x;
    }

    public static void main(String[] args) {
        long sum = 0;
        for (int i = 0; i < 1_000_000; i++) {
            sum += square(i);
        }
        System.out.println(sum);
    }
}
```

One run of `java -XX:+PrintCompilation Hot` on JDK 17, filtered to the lines about `Hot` (times, ids and sometimes the last lines differ between runs):

```text
     38   73       3       Hot::square (4 bytes)
     38   74       4       Hot::square (4 bytes)
     38   73       3       Hot::square (4 bytes)   made not entrant
     39   75 %     3       Hot::main @ 4 (32 bytes)
     40   76       3       Hot::main (32 bytes)
     40   77 %     4       Hot::main @ 4 (32 bytes)
     41   75 %     3       Hot::main @ 4 (32 bytes)   made not entrant
     41   77 %     4       Hot::main @ 4 (32 bytes)   made not entrant
333332833333500000
```

The columns are: a timestamp in milliseconds, the compilation id, flags (`%` marks an OSR compilation), level, method, `@` and the bytecode index for OSR, the method's bytecode size, and an optional message.[^compile-task] Read it as:

- `square` was compiled at level 3, then at level 4, and the level-3 version was **made not entrant**: it stays alive but is no longer entered, and it can be removed once no thread is running it.[^nmethod]
- `main` runs its loop only once, so waiting for the next call would not help. HotSpot compiled the running loop instead, starting at bytecode 4. Switching a running interpreted (or less optimized) frame to compiled code is **on-stack replacement (OSR)**.[^glossary]
- In this run, the last line shows that even level-4 code can be made not entrant. The HotSpot source names one reason, an uncommon trap, which is the deoptimization case below.[^nmethod]

### Deoptimization

C2 compiles for the behavior it has observed. **Deoptimization** converts a compiled frame back into an interpreted (or less optimized) one, and also discards compiled code whose dependencies or other assumptions have been broken; the method is usually recompiled to match the new behavior. The HotSpot glossary's example: the compiler assumes a reference is never `null`, the application later passes `null`, and the method is deoptimized and recompiled with an explicit null check.[^glossary] When C2 code runs into a case it did not compile for and goes back to the interpreter, that is an **uncommon trap**.[^glossary]

In production this looks like a latency spike on a path that was fast: something the compiled code assumed would not happen (the glossary's `null`, for example) happens for the first time, the method runs slower until it is recompiled, and `-XX:+PrintCompilation` shows "made not entrant" for it, followed by a new compilation of the same method.

### Warm-up after a deploy

Put the middle and senior layers together and a freshly started JVM is slow for a reason: it still has to load, link and initialize the classes the program uses, and initialization happens at their first use,[^jvms-5][^jls-12-4-1] and hot code runs in the interpreter or in C1 code until C2 has compiled it.[^hotspot-tiered] So the first requests to a new instance are slower than later ones, which shows up as high latency right after each deploy or scale-out.

Tools to see what is happening in a running JVM:[^jcmd]

- `jcmd <pid> Compiler.queue` prints the methods queued for compilation;[^jcmd]
- `jcmd <pid> Compiler.codecache` prints the code cache layout and bounds;[^jcmd]
- `jcmd <pid> VM.flags` prints the VM flags and their current values.[^jcmd]

What you can do follows from the mechanism. Compilation is triggered by invocation and back-edge counters,[^compilation-policy] so representative requests sent before an instance receives live traffic get the hot paths compiled first. Archives that keep classes already loaded and linked cut the class loading part (next sections). And on JDK 25, the AOT cache can also hold method profiles from a training run, so the JIT compilers can start compiling hot methods right away.[^jep515]

### The code cache

The **code cache** is the memory where the JVM stores generated native code. With tiered compilation it is segmented into a non-method heap (compiler buffers, the interpreter), a heap for profiled, short-lived code, and a heap for fully optimized code.[^hotspot-segmented] Its maximum size is set by `-XX:ReservedCodeCacheSize`; the default is 240 MB, or 48 MB with tiered compilation turned off.[^java-jit]

When it fills up, HotSpot stops compiling and prints a warning. Without a segmented code cache the warning is `CodeCache is full. Compiler has been disabled.`; with one it names the full code heap. The next line suggests the flag that raises the limit.[^code-cache-full] By default the code cache is flushed before the compiler is shut down (`-XX:+UseCodeCacheFlushing`).[^java-jit] On JDK 17 that means compilation is only stopped, and it restarts once flushing frees memory; with flushing turned off, compilation stays disabled.[^code-cache-restart]

Why it hurts: while compilation is stopped, newly hot code is not compiled, so it stays in the interpreter. A large application whose throughput drops some time after start, with this warning in its output, needs a bigger code cache: check usage with `jcmd <pid> Compiler.codecache` and raise `-XX:ReservedCodeCacheSize`.[^jcmd][^java-jit]

### Cutting startup time: CDS, the AOT cache, Native Image

**Class data sharing (CDS)** keeps classes in an archive that loads faster than class files. Part of the archive is mapped read-only and shared between JVM processes on the same host, which also saves memory.[^cds] In most JDK distributions the JVM starts with a default CDS archive that ships with the JDK (usually `lib/server/classes.jsa`, or `bin\server\classes.jsa` on Windows), unless `-Xshare:off` is given.[^java-appcds][^java-xshare] That is the `shared objects file` you saw in the class loading log; with `-Xshare:off` the same JDK 17 run loads `String` from the runtime image instead (timestamps differ between runs):

```text
[0.009s][info][class,load] java.lang.String source: jrt:/java.base
```

**Application CDS** adds your own classes. Since JDK 13, a **dynamic archive** is written when the application exits with `-XX:ArchiveClassesAtExit`, and later runs use it with `-XX:SharedArchiveFile`:[^jep350][^java-appcds]

<!-- snippet -->
```bash
java -XX:ArchiveClassesAtExit=app.jsa -cp app.jar InitOrder
java -XX:SharedArchiveFile=app.jsa -Xlog:class+load -cp app.jar InitOrder
```

With JDK 17, the second run loads the application classes from the archive (timestamps differ between runs):

```text
[0.047s][info][class,load] InitOrder source: shared objects file (top)
[0.047s][info][class,load] InitOrder$Config source: shared objects file (top)
```

Package the classes in a JAR first: when the same classes were loaded from a directory on the class path, JDK 17 did not archive them in this example.

The **AOT cache** (JDK 24, JEP 483) goes further: it stores classes already loaded **and linked**. You record a training run, create the cache, then start production with it:[^jep483]

<!-- snippet -->
```bash
java -XX:AOTMode=record -XX:AOTConfiguration=app.aotconf -cp app.jar com.example.App
java -XX:AOTMode=create -XX:AOTConfiguration=app.aotconf -XX:AOTCache=app.aot -cp app.jar
java -XX:AOTCache=app.aot -cp app.jar com.example.App
```

JDK 25 adds a one-step `-XX:AOTCacheOutput=app.aot` for the training run (JEP 514), and method profiles in the cache (JEP 515).[^jep514][^jep515]

**GraalVM Native Image** compiles the application ahead of time into a native executable. GraalVM's documentation says such an executable starts in milliseconds, uses a fraction of the resources of a JVM, and reaches peak performance without warm-up. It builds under a closed-world assumption: all code that can run must be known at build time, and because the analysis cannot always predict uses of reflection, proxies and JNI, they can need configuration (metadata), and the result is a platform-specific executable rather than portable class files.[^native-image]

How to choose:

| Option | Needs | Saves | Costs |
|--------|-------|-------|-------|
| Default CDS | nothing: on by default[^cds] | loading the classes in the JDK's archive | nothing |
| AppCDS dynamic archive | JDK 13+[^jep350] | loading application classes | a training run in the build, an archive to ship |
| AOT cache | JDK 24+; profiles in JDK 25+[^jep483][^jep515] | loading and linking; with profiles, part of the warm-up | a training run in the build, a cache to ship |
| Native Image | GraalVM[^native-image] | startup, memory and warm-up | closed world: possibly configuration for reflection and proxies; platform-specific builds |

The table suggests an order of trying: default CDS costs nothing, and the archives cost one training run in the build, while Native Image changes how you build and ship and can need reflection metadata. So the first two are cheap to measure before you decide on the third.[^cds][^jep350][^jep483][^native-image]

## Common mistakes and misconceptions

- **"Java is interpreted."** HotSpot interprets a method only until it is hot, then compiles it with C1 and, if it stays hot, with C2.[^hotspot-tiered][^compilation-policy] Java is compiled to bytecode, and the bytecode is compiled to machine code at run time.
- **"The JVM runs Java source code."** It runs class files only. Source-file mode still compiles the source first, in memory.[^jvms-1-2][^java-source]
- **"Write once, run anywhere means any runtime will do."** The runtime must support the class file's version, or it throws `UnsupportedClassVersionError`.[^ucve]
- **"`java Hello` takes a file name."** It takes a class name.[^java] `java Hello.class` fails, and `java Hello.java` uses source-file mode.[^java-source]
- **"A class is initialized when it is loaded."** Initialization happens at the first use from the JLS list, and reading a constant variable is not such a use.[^jls-12-4-1]
- **"`NoClassDefFoundError` always means a missing JAR."** It is also what every later attempt to initialize a class throws after its static initializer failed. Look for the first `ExceptionInInitializerError`.[^jls-12-4-2]
- **"`-cp` adds classes to `java -jar`."** With `-jar`, other class path settings are ignored.[^java-jar]
- **"A method is JIT-compiled once."** Methods move through tiers and can be deoptimized and recompiled.[^compilation-policy][^glossary]
- **"Native Image is a faster JVM."** It is a different deployment model with a closed-world assumption; reflection and proxies can need configuration.[^native-image]

## In interviews

### Junior

- What is the difference between the JDK, the JRE and the JVM?
- Is Java compiled or interpreted?
- What is bytecode, and why does Java compile to it instead of machine code?
- Production logs show `UnsupportedClassVersionError`. What happened, and how do you fix it?

### Middle

- What happens, step by step, between `java Main` and the first line of `main`?
- When exactly does a static initializer run?
- How do class loaders find a class? Why does delegation go to the parent first?
- What is the difference between `ClassNotFoundException` and `NoClassDefFoundError`?
- Two versions of a library are on the class path. Which one is used, and how do you check?

### Senior

- After every deploy, latency is high for the first few minutes. What is going on, and what would you do?
- What is deoptimization, and how would you notice it in production?
- The logs say `CodeCache is full. Compiler has been disabled.` What is the impact, and what do you change?
- A service must start in under a second. Compare CDS, the AOT cache and Native Image for it.

## Check yourself

### Junior

- [ ] I can explain what the JDK, the JRE and the JVM are and how they nest
- [ ] I can compile and run a program with `javac` and `java`, and read the output of `javap -c`
- [ ] I can explain what "write once, run anywhere" promises, and its two limits

### Middle

- [ ] I can describe loading, linking and initialization, and predict when a static initializer runs
- [ ] I can explain the built-in class loaders and delegation, and find where a class was loaded from
- [ ] I can tell `ClassNotFoundException`, `NoClassDefFoundError` and `ExceptionInInitializerError` apart and find the root cause

### Senior

- [ ] I can explain the compilation tiers, OSR and deoptimization, and read `-XX:+PrintCompilation` output
- [ ] I can explain slow warm-up and a full code cache, and the tools and flags that address them
- [ ] I can choose between CDS, the AOT cache and Native Image for a service, and defend the choice

## Further reading

- [The Java Virtual Machine Specification, Chapter 5](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html): loading, linking and initializing, in full.
- [The Java Language Specification, §12.4](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.4): class initialization, with examples.
- [Java HotSpot VM Performance Enhancements](https://docs.oracle.com/en/java/javase/21/vm/java-hotspot-virtual-machine-performance-enhancements.html): tiered compilation and the segmented code cache.
- [JEP 483](https://openjdk.org/jeps/483): the AOT cache and how it compares with CDS.
- [GraalVM Native Image](https://www.graalvm.org/latest/reference-manual/native-image/): what a closed world means for an application.

[^javac]: [JDK 21 Tool Specifications: javac, Description](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#description)
[^javac-d]: [JDK 21 Tool Specifications: javac, `-d` option](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-d)
[^javac-release]: [JDK 21 Tool Specifications: javac, `--release` option](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-release)
[^java]: [JDK 21 Tool Specifications: java, Description](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#description)
[^java-source]: [JDK 21 Tool Specifications: java, Using Source-File Mode](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#using-source-file-mode-to-launch-single-file-source-code-programs)
[^java-jar]: [JDK 21 Tool Specifications: java, Synopsis (`-jar`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#synopsis)
[^java-verbose]: [JDK 21 Tool Specifications: java, Standard Options (`-verbose:class`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#standard-options-for-java)
[^java-xlog]: [JDK 21 Tool Specifications: java, Enable Logging with the JVM Unified Logging Framework](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#enable-logging-with-the-jvm-unified-logging-framework)
[^java-jit]: [JDK 21 Tool Specifications: java, Advanced JIT Compiler Options](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#advanced-jit-compiler-options-for-java)
[^java-xshare]: [JDK 21 Tool Specifications: java, Extra Options (`-Xshare`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#extra-options-for-java)
[^java-appcds]: [JDK 21 Tool Specifications: java, Application Class Data Sharing](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#application-class-data-sharing)
[^javap]: [JDK 21 Tool Specifications: javap](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javap.html)
[^jlink]: [JDK 21 Tool Specifications: jlink](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jlink.html)
[^jcmd]: [JDK 21 Tool Specifications: jcmd, Commands for jcmd](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html)
[^tools]: [Java Development Kit Version 21 Tool Specifications](https://docs.oracle.com/en/java/javase/21/docs/specs/man/index.html)
[^jvms-1-2]: [JVM Specification, Java SE 21, §1.2 The Java Virtual Machine](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-1.html#jvms-1.2)
[^jvms-2]: [JVM Specification, Java SE 21, Chapter 2 (introduction)](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html)
[^jvms-2-13]: [JVM Specification, Java SE 21, §2.13 Public Design, Private Implementation](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html#jvms-2.13)
[^jvms21-4-1]: [JVM Specification, Java SE 21, §4.1 The ClassFile Structure, Table 4.1-A](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html#jvms-4.1)
[^jvms25-4-1]: [JVM Specification, Java SE 25, §4.1 The ClassFile Structure](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-4.html#jvms-4.1)
[^jvms-5]: [JVM Specification, Java SE 21, Chapter 5 Loading, Linking, and Initializing (introduction)](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html)
[^jvms-5-2]: [JVM Specification, Java SE 21, §5.2 Java Virtual Machine Startup](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.2)
[^jvms-5-3]: [JVM Specification, Java SE 21, §5.3 Creation and Loading](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.3)
[^jvms-5-4]: [JVM Specification, Java SE 21, §5.4 Linking](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.4)
[^jls-4-12-4]: [Java Language Specification, Java SE 21, §4.12.4 `final` Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4)
[^jls-15-29]: [Java Language Specification, Java SE 21, §15.29 Constant Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.29)
[^jls-12-4]: [Java Language Specification, Java SE 21, §12.4 Initialization of Classes and Interfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.4)
[^jls-12-4-1]: [Java Language Specification, Java SE 21, §12.4.1 When Initialization Occurs](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.4.1)
[^jls-12-4-2]: [Java Language Specification, Java SE 21, §12.4.2 Detailed Initialization Procedure](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.4.2)
[^classloader]: [ClassLoader (Java SE 21 API): delegation model and run-time built-in class loaders](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ClassLoader.html)
[^classpath-order]: [Setting the Class Path (JDK 8), Specification Order](https://docs.oracle.com/javase/8/docs/technotes/tools/windows/classpath.html)
[^cnfe]: [ClassNotFoundException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ClassNotFoundException.html)
[^jdk-8048190]: [JDK-8048190: NoClassDefFoundError omits original ExceptionInInitializerError (OpenJDK bug tracker; fixed in 18, backported to 17.0.7)](https://bugs.openjdk.org/browse/JDK-8048190)
[^ncdfe]: [NoClassDefFoundError (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/NoClassDefFoundError.html)
[^eiie]: [ExceptionInInitializerError (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ExceptionInInitializerError.html)
[^ucve]: [UnsupportedClassVersionError (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/UnsupportedClassVersionError.html)
[^javase8]: [Java Platform, Standard Edition 8 Documentation](https://docs.oracle.com/javase/8/docs/index.html)
[^hotspot-overview]: [Java SE 21 HotSpot VM Guide: Java Virtual Machine Technology Overview](https://docs.oracle.com/en/java/javase/21/vm/java-virtual-machine-technology-overview.html)
[^hotspot-tiered]: [Java SE 21 HotSpot VM Guide: Performance Enhancements, Tiered Compilation](https://docs.oracle.com/en/java/javase/21/vm/java-hotspot-virtual-machine-performance-enhancements.html)
[^hotspot-segmented]: [Java SE 21 HotSpot VM Guide: Performance Enhancements, Segmented Code Cache](https://docs.oracle.com/en/java/javase/21/vm/java-hotspot-virtual-machine-performance-enhancements.html)
[^glossary]: [HotSpot Glossary of Terms: C1, C2, interpreter, deoptimization, on-stack replacement, uncommon trap](https://openjdk.org/groups/hotspot/docs/HotSpotGlossary.html)
[^compilation-policy]: [OpenJDK jdk17u, `compilationPolicy.hpp`: execution levels and transitions](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/compiler/compilationPolicy.hpp)
[^compile-task]: [OpenJDK jdk17u, `compileTask.cpp`: `CompileTask::print_impl`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/compiler/compileTask.cpp)
[^nmethod]: [OpenJDK jdk17u, `nmethod.hpp`: `make_not_entrant`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/code/nmethod.hpp)
[^code-cache-restart]: [OpenJDK jdk17u, `compileBroker.cpp` (`handle_full_code_cache`) and `sweeper.cpp` (restarting the compiler)](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/sweeper.cpp)
[^code-cache-full]: [OpenJDK jdk17u, `codeCache.cpp`: `CodeCache::report_codemem_full`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/code/codeCache.cpp)
[^cds]: [Java SE 21 HotSpot VM Guide: Class Data Sharing](https://docs.oracle.com/en/java/javase/21/vm/class-data-sharing.html)
[^jep330]: [JEP 330: Launch Single-File Source-Code Programs (JDK 11)](https://openjdk.org/jeps/330)
[^jep220]: [JEP 220: Modular Run-Time Images (JDK 9)](https://openjdk.org/jeps/220)
[^jep350]: [JEP 350: Dynamic CDS Archives (JDK 13)](https://openjdk.org/jeps/350)
[^jep400]: [JEP 400: UTF-8 by Default (JDK 18)](https://openjdk.org/jeps/400)
[^jep458]: [JEP 458: Launch Multi-File Source-Code Programs (JDK 22)](https://openjdk.org/jeps/458)
[^jep483]: [JEP 483: Ahead-of-Time Class Loading & Linking (JDK 24)](https://openjdk.org/jeps/483)
[^jep512]: [JEP 512: Compact Source Files and Instance Main Methods (JDK 25)](https://openjdk.org/jeps/512)
[^jep514]: [JEP 514: Ahead-of-Time Command-Line Ergonomics (JDK 25)](https://openjdk.org/jeps/514)
[^jep515]: [JEP 515: Ahead-of-Time Method Profiling (JDK 25)](https://openjdk.org/jeps/515)
[^native-image]: [GraalVM Reference Manual: Native Image](https://www.graalvm.org/latest/reference-manual/native-image/)
