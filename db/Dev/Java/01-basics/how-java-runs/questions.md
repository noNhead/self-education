---
topic: java.basics.how-java-runs
lang: en
schema: 1
verification:
  status: verified
  checked_at: 2026-10-25
  checked_by: [verify-content]
---

# Questions: How Java runs

> Answer each question before you open **Answer**. The questions go from junior to senior level, like the lesson.

## `run-class-name` What do you pass to the java launcher?

You compiled `Hello.java` into `Hello.class` in the current directory. Which command runs the program?

- (a) `java Hello`
- (b) `java Hello.class`
- (c) `javac Hello`
- (d) `java -run Hello`

<details>
<summary>Answer</summary>

- (a) ✅ The launcher takes the name of a class, loads it and calls its `main` method.[^java]
- (b) ❌ `Hello.class` is a file name, not a class name: the launcher looks for a class literally named `Hello.class` and fails with `ClassNotFoundException`.[^java]
- (c) ❌ `javac` compiles source files into class files; it does not run programs.[^javac]
- (d) ❌ The launcher has no `-run` option; JDK 17 stops with "Unrecognized option: -run".[^java]

```yaml
type: single
answer: a
points: 1
level: junior
bloom: apply
difficulty: 1
themes: [java-launcher]
```

</details>

## `how-it-executes` Compiled or interpreted?

Which statements about how a Java program gets executed are true? Select all that apply.

- (a) `javac` compiles `.java` source files into class files containing bytecode
- (b) The JVM specification allows a JVM to translate bytecode into the CPU's machine code while the program runs
- (c) The JVM reads `.java` source files and executes them line by line
- (d) Bytecode consists of machine instructions for the CPU of the computer that compiled it

<details>
<summary>Answer</summary>

- (a) ✅ That is `javac`'s job; class files hold JVM instructions, called bytecode.[^javac][^jvms-1-2]
- (b) ✅ The specification names this option: just-in-time (JIT) code generation.[^jvms-2-13]
- (c) ❌ The JVM knows nothing of the Java language, only of the class file format. Even `java Hello.java` compiles the source in memory first.[^jvms-1-2][^java-source]
- (d) ❌ Bytecode is the instruction set of the JVM, which is what makes it independent of the hardware.[^jvms-1-2]

```yaml
type: multi
answer: [a, b]
scoring: partial
points: 2
level: junior
bloom: understand
difficulty: 2
themes: [bytecode, jit]
```

</details>

## `version-65` Which runtime can load this class?

`javap -v Report` prints `major version: 65`. What is the lowest Java SE release whose JVM can load `Report.class`? Answer with the release number, for example `11`.

<details>
<summary>Answer</summary>

**Answer:** 21.

Major version 65 is Java SE 21. A JVM supports every major version from 45 up to the one of its own release, so Java 17 (up to 61) rejects the class and Java 21 and later load it.[^jvms21-4-1]

```yaml
type: numeric
answer: 21
points: 2
level: junior
bloom: apply
difficulty: 2
themes: [class-file-version]
```

</details>

## `ucve-in-production` A deployment fails to start

After a deployment, the service fails to start with:

```text
java.lang.UnsupportedClassVersionError: Report has been compiled by a more recent version of the Java Runtime (class file version 65.0), this version of the Java Runtime only recognizes class file versions up to 61.0
```

What happened, and what fixes it?

- (a) The code was compiled for Java 21 and runs on Java 17: run it on Java 21 or newer, or compile it with `--release 17` if it uses nothing newer
- (b) `Report.class` was corrupted during the deployment: copy the file again
- (c) The JVM ran out of memory while loading the class: give the service more memory
- (d) A library is missing from the class path: add it to the class path

<details>
<summary>Answer</summary>

- (a) ✅ The JVM throws this error when a class file's version is newer than it supports; 65 is Java SE 21 and 61 is Java SE 17. Either fix makes the versions match.[^ucve][^jvms21-4-1][^javac-release]
- (b) ❌ The message is about the version number in the file, which the JVM read without trouble; copying the same file again changes nothing.[^ucve]
- (c) ❌ Running out of memory is reported as `OutOfMemoryError`; this error is specifically about an unsupported class file version.[^oome][^ucve]
- (d) ❌ A class that can't be found is reported as `ClassNotFoundException` or `NoClassDefFoundError`; here the class was found, but its version is not supported.[^cnfe][^ncdfe][^ucve]

```yaml
type: single
answer: a
points: 3
level: junior
bloom: analyze
difficulty: 2
themes: [class-file-version]
```

</details>

## `explain-jdk-jre-jvm` Explain the JDK, the JRE and the JVM

An interviewer asks: "What is the difference between the JDK, the JRE and the JVM?" Answer as you would in the interview, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** The JVM executes bytecode from class files. A runtime, the JRE, is a JVM plus the class libraries programs use: enough to run applications. The JDK adds development tools such as the `javac` compiler, so it contains everything needed to build and run.[^jvms-1-2][^javase8][^tools]

Your answer covered:

- [i1] The JVM executes bytecode from class files
- [i2] A runtime (JRE) adds the class libraries to the JVM
- [i3] The JDK adds development tools such as `javac`
- [i4] They nest: the JDK contains a runtime, which contains a JVM

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1}
level: junior
bloom: understand
difficulty: 1
pool: interview
themes: [jdk-jre-jvm]
```

</details>

## `wora-honest-answer` Is "write once, run anywhere" true?

An interviewer asks: "Java promises *write once, run anywhere*. Is that fully true?" Answer, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** Mostly. Class files contain bytecode, not machine code, and any JVM can run them, so you don't recompile for each operating system. But the runtime must support the class file's version, otherwise it throws `UnsupportedClassVersionError`; you fix that with a newer runtime or `javac --release`. And some behaviour still depends on the platform: before Java 18, for example, the default charset depended on the operating system and locale.[^jvms-1-2][^ucve][^javac-release][^jep400]

Your answer covered:

- [i1] Bytecode is independent of the hardware and operating system; the JVM provides that independence
- [i2] The runtime must support the class file version, or `UnsupportedClassVersionError` is thrown
- [i3] The fix: a newer runtime, or compiling with `--release` for the older one
- [i4] A concrete platform dependency, such as the default charset before Java 18

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1}
level: junior
bloom: evaluate
difficulty: 3
pool: interview
themes: [portability, class-file-version]
```

</details>

## `fee-table-init-order` When does the fee table initialize?

What does this program print?

```java
public class Fees {
    static class FeeTable {
        static final int BASE_FEE = 25;
        static final int MAX_FEE = Integer.parseInt("500");

        static {
            System.out.println("FeeTable initialized");
        }
    }

    public static void main(String[] args) {
        System.out.println("start");
        System.out.println(FeeTable.BASE_FEE);
        System.out.println(FeeTable.MAX_FEE);
        System.out.println("end");
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
start
25
FeeTable initialized
500
end
```

`BASE_FEE` is a constant variable: `final`, of type `int`, initialized with a literal. Reading it does not initialize `FeeTable`.[^jls-12-4-1][^jls-4-12-4] `MAX_FEE` is `final` too, but a method call is not a constant expression, so reading it is a use of a static field that triggers initialization, and the static block runs just before.[^jls-15-29][^jls-12-4-1]

```yaml
type: output
answer: |
  start
  25
  FeeTable initialized
  500
  end
points: 2
level: middle
bloom: apply
difficulty: 3
themes: [class-initialization]
```

</details>

## `which-reads-initialize` Which reads initialize the class?

<!-- snippet -->
```java
static class Limits {
    static final int MAX = 100;
    static final Integer BOXED = 100;
    static final String CURRENCY = "EUR";
    static final long OPENED_AT = System.currentTimeMillis();
    static int counter = 0;

    static {
        System.out.println("Limits initialized");
    }
}
```

Each line below is the first statement of `main` in a fresh run of the program. Which of them print `Limits initialized`? Select all that apply.

- (a) `int m = Limits.MAX;`
- (b) `Integer b = Limits.BOXED;`
- (c) `String c = Limits.CURRENCY;`
- (d) `long t = Limits.OPENED_AT;`
- (e) `int n = Limits.counter;`

<details>
<summary>Answer</summary>

- (a) ❌ `MAX` is a constant variable (`final`, `int`, initialized with a literal), and using a constant variable does not initialize the class.[^jls-4-12-4][^jls-12-4-1]
- (b) ✅ `Integer` is neither a primitive type nor `String`, so `BOXED` is not a constant variable even though it is `final`; using it initializes `Limits`.[^jls-4-12-4][^jls-12-4-1]
- (c) ❌ A `final String` initialized with a string literal is a constant variable.[^jls-4-12-4][^jls-15-29]
- (d) ✅ A method call is not a constant expression, so `OPENED_AT` is not a constant variable.[^jls-15-29][^jls-12-4-1]
- (e) ✅ `counter` is not `final`, so it is not a constant variable; using it initializes the class.[^jls-4-12-4][^jls-12-4-1]

```yaml
type: multi
answer: [b, d, e]
scoring: partial
points: 2
level: middle
bloom: apply
difficulty: 3
themes: [class-initialization]
```

</details>

## `duplicate-class-on-classpath` Two versions of one library

Both `money-1.2.jar` and `money-2.0.jar` contain the class `com.acme.Money`. The service starts on Linux with:

<!-- snippet -->
```bash
java -cp app.jar:money-1.2.jar:money-2.0.jar com.acme.Main
```

Which `Money` class does the service use, and how do you confirm it?

- (a) The one in `money-1.2.jar`, because class path entries are searched in order; `-Xlog:class+load` shows the JAR it came from
- (b) The one in `money-2.0.jar`, because the JVM picks the newest version of a class; `javap -v` shows which one
- (c) Neither: the JVM refuses to start because the same class appears twice on the class path
- (d) It changes from run to run, because the class loader searches all JARs in parallel

<details>
<summary>Answer</summary>

- (a) ✅ The class path is searched in the order it is listed, and the next entry is searched only when the class is not found in the previous one.[^classpath-order] `-Xlog:class+load` logs each loaded class with its source.[^java-xlog] On JDK 17 the log line for this setup ends in `source: file:/…/money-1.2.jar`.
- (b) ❌ The class path search has no notion of library versions: it takes the first class with the right name. `javap` disassembles a class file you point it at; it doesn't tell you which one the running JVM loaded.[^classpath-order][^javap]
- (c) ❌ The search stops at the first match, so the copy in the later JAR is never looked at.[^classpath-order]
- (d) ❌ The order is defined by the class path, so the result is the same every run.[^classpath-order]

```yaml
type: single
answer: a
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [class-loading]
```

</details>

## `jar-ignores-classpath` The driver is on the class path, but not found

You start a service with:

<!-- snippet -->
```bash
java -cp lib/postgresql.jar -jar app.jar
```

At startup, `Class.forName("org.postgresql.Driver")` throws `ClassNotFoundException`, although `lib/postgresql.jar` contains that class. Why?

- (a) With `-jar`, the JAR is the source of all user classes and other class path settings are ignored; list both JARs with `-cp` and name the main class instead
- (b) `ClassNotFoundException` means the driver's static initializer failed; look for its cause in the log
- (c) The `-cp` option was written before `-jar`; moving it after `app.jar` makes the launcher use it
- (d) JDBC drivers can only be loaded from the module path, never from the class path

<details>
<summary>Answer</summary>

- (a) ✅ The `java` documentation says exactly this about `-jar`.[^java-jar] For example, `java -cp app.jar:lib/postgresql.jar com.acme.Main` finds both.
- (b) ❌ `ClassNotFoundException` is thrown when loading a class by name finds no definition. A failed static initializer throws `ExceptionInInitializerError` instead.[^cnfe][^eiie]
- (c) ❌ With `-jar`, class path settings are ignored wherever they appear.[^java-jar]
- (d) ❌ The application class loader defines classes from the class path as well as the module path.[^classloader]

```yaml
type: single
answer: a
points: 2
level: middle
bloom: apply
difficulty: 2
themes: [class-loading, java-launcher]
```

</details>

## `could-not-initialize` Every request fails with NoClassDefFoundError

The logs of a payment service show, on every request:

```text
java.lang.NoClassDefFoundError: Could not initialize class com.acme.fx.RatesCache
```

The JAR that contains `RatesCache` is on the class path, and the same build worked yesterday. What is the most likely cause, and where do you look?

- (a) The static initialization of `RatesCache` failed at its first use; find the first `ExceptionInInitializerError` and its cause in the logs
- (b) The JAR disappeared from the class path during the night; put it back and the error goes away
- (c) `RatesCache.class` is too new for the runtime; recompile it with `--release`
- (d) The JVM retries the initialization on each request and the rates service is still down; the error stops once it is back

<details>
<summary>Answer</summary>

- (a) ✅ When a static initializer throws, the JVM wraps the exception in `ExceptionInInitializerError` and marks the class as erroneous; from then on every attempt to initialize it throws `NoClassDefFoundError`.[^jls-12-4-2][^eiie] "Could not initialize class" is the message JDK 17 uses for that case.
- (b) ❌ The question says the JAR is there; and a class that failed to initialize gives this error even though its class file is present.[^jls-12-4-2]
- (c) ❌ A class file that is too new is rejected with `UnsupportedClassVersionError`, not `NoClassDefFoundError`.[^ucve]
- (d) ❌ The JVM does not retry: once the class is marked erroneous, every attempt fails until the JVM (or the class loader) is replaced.[^jls-12-4-2]

```yaml
type: single
answer: a
points: 3
level: middle
bloom: analyze
difficulty: 3
themes: [class-initialization, class-loading]
```

</details>

## `explain-startup-steps` From `java Main` to the first line of main

An interviewer asks: "What happens between typing `java Main` and the first line of `main` running?" Answer, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** The launcher starts a JVM and names the initial class. A class loader finds its bytes and the JVM creates the class (loading). The JVM links it: verifies that the class file is correct, prepares the static fields with default values, and resolves symbolic references, possibly later and lazily. Then it initializes the class, running its static initializers, and calls `main`. Every other class goes through the same steps; it is initialized when the program first uses it, and loaded and linked then or earlier, and the application class loader delegates to its parent before searching the class path.[^jvms-5-2][^jvms-5][^jvms-5-4][^jls-12-4-1][^classloader]

Your answer covered:

- [i1] Loading: a class loader finds the class's bytes and the JVM creates the class
- [i2] Linking: verification, preparation (static fields get default values) and resolution, which may happen later
- [i3] Initialization runs the static initializers before `main` is called
- [i4] Other classes are initialized on first use (and loaded and linked then or earlier), through loaders that delegate to their parent first

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1}
level: middle
bloom: understand
difficulty: 3
pool: interview
themes: [class-loading, class-initialization]
```

</details>

## `slow-after-deploy` Slow for the first minutes after every deploy

After every deploy, the p99 latency of a payments API is about 900 ms for the first two or three minutes, then settles at 40 ms. GC logs look normal. Which explanation and first step fit best?

- (a) A new JVM still has to load, link and initialize the classes it uses, and runs hot code in the interpreter or C1 until C2 has compiled it; send warm-up traffic before the instance takes live traffic, and consider a CDS archive or an AOT cache
- (b) The JIT compilers compile every method at startup and use up the CPU; start the JVM with `-Xint` so it does not compile at all
- (c) The code cache fills up right after start; raise `-XX:ReservedCodeCacheSize` so the compilers have room
- (d) Tiered compilation slows down startup; turn it off with `-XX:-TieredCompilation` so C2 is used from the first call

<details>
<summary>Answer</summary>

- (a) ✅ A new JVM still has to load, link and initialize the classes the program uses, initializing each at its first use;[^jls-12-4-1] and with tiered compilation hot methods are compiled by C1 and only later by C2.[^jvms-5][^hotspot-tiered] Compilation follows invocation and loop counters, so representative traffic gets the hot paths compiled first;[^compilation-policy] CDS and the AOT cache cut the class loading work.[^cds][^jep483]
- (b) ❌ `-Xint` runs everything in the interpreter and gives up the JIT's performance entirely.[^java-xint] And the JIT compiles methods that become hot, not every method.[^compilation-policy]
- (c) ❌ A full code cache is reported with a warning and stops compilation, which would make the service slower over time, not only right after start.[^code-cache-full] The default limit is 240 MB.[^java-jit]
- (d) ❌ Tiered compilation exists to make startup faster: C1 code with profiling runs much faster than the interpreter while the profile is collected.[^hotspot-tiered]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: evaluate
difficulty: 3
themes: [startup-warmup, jit]
```

</details>

## `read-print-compilation` Reading a compilation log

`java -XX:+PrintCompilation` printed these lines for a method `square` on JDK 17:

```text
     38   73       3       Hot::square (4 bytes)
     38   74       4       Hot::square (4 bytes)
     38   73       3       Hot::square (4 bytes)   made not entrant
```

Which reading is correct?

- (a) `square` was compiled by C1 with full profiling, then by C2, and the C1 code is no longer entered
- (b) `square` was compiled three times because it is called from three places in the program
- (c) `square` threw an exception at level 3, so it was removed and can no longer be called
- (d) Level 4 is a less optimized fallback the JVM switched to after the level-3 code failed

<details>
<summary>Answer</summary>

- (a) ✅ The fourth column is the compilation level: 3 is C1 with full profiling and 4 is C2 with profile-guided optimization.[^compile-task][^compilation-policy] The third line reports compilation 73, the level-3 code, being made not entrant: it stays alive but is no longer entered.[^nmethod]
- (b) ❌ The second column is the compilation id. There are two compilations, 73 and 74; the third line is a status change of compilation 73.[^compile-task]
- (c) ❌ "Made not entrant" is a state of compiled code, not of the method: calls go to the newer level-4 code.[^nmethod]
- (d) ❌ Level 4 is C2, the most optimizing level.[^compilation-policy][^glossary]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 3
themes: [jit]
```

</details>

## `latency-spike-recompile` A fast method suddenly slows down

A fraud-scoring method has been fast for days. Right after a new merchant type goes live, its latency jumps for a short time and then recovers. `-XX:+PrintCompilation` shows its level-4 code being made not entrant, followed by new level-3 and level-4 compilations of the same method. What happened?

- (a) Deoptimization: an assumption the C2 code was compiled with stopped holding, so the method ran less optimized code until it was recompiled
- (b) The code cache filled up, so the compiler was disabled and the method fell back to the interpreter
- (c) The class was unloaded and then loaded again from its JAR, so all its methods had to be compiled again
- (d) On-stack replacement swapped the method's compiled code for interpreted code to save code cache space

<details>
<summary>Answer</summary>

- (a) ✅ Deoptimization discards compiled code whose assumptions have been broken, and the method is typically recompiled to match the new behavior.[^glossary] Compiled code made not entrant is no longer entered.[^nmethod]
- (b) ❌ A full code cache makes HotSpot print a warning and stop compiling; nothing in the story points to that, and the timing points to the new merchant type instead.[^code-cache-full]
- (c) ❌ Nothing in the log points to class loading; `-Xlog:class+load` is the tool that would show it.[^java-xlog]
- (d) ❌ On-stack replacement goes the other way: it switches a running interpreted or less optimized frame to compiled code.[^glossary]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: analyze
difficulty: 4
themes: [jit]
```

</details>

## `code-cache-full` The compiler has been disabled

Some hours after start, a large service logs `CodeCache is full. Compiler has been disabled.`, and its throughput slowly drops. Which statements are true? Select all that apply.

- (a) While compilation is stopped, methods that become hot are not compiled and keep running in the interpreter
- (b) `jcmd <pid> Compiler.codecache` shows the code cache layout and bounds, and `-XX:ReservedCodeCacheSize` raises its limit
- (c) Restarting with `-XX:-TieredCompilation` gives the code cache more room
- (d) The message means the object heap is full, so raising `-Xmx` fixes it

<details>
<summary>Answer</summary>

- (a) ✅ The code cache is where the JVM stores generated native code; when it is full, HotSpot stops compiling new code. On JDK 17 with code cache flushing on (the default), compilation restarts once flushing frees memory, so this lasts while compilation stays stopped.[^hotspot-segmented][^code-cache-full][^code-cache-restart]
- (b) ✅ That is what the `jcmd` command prints, and the warning itself suggests raising the size.[^jcmd][^java-jit][^code-cache-full]
- (c) ❌ Without tiered compilation the default code cache limit drops from 240 MB to 48 MB.[^java-jit]
- (d) ❌ The code cache holds compiled native code, not objects; the message is about it, not about the heap.[^hotspot-segmented]

```yaml
type: multi
answer: [a, b]
scoring: partial
points: 3
level: senior
bloom: evaluate
difficulty: 3
themes: [jit]
```

</details>

## `faster-startup-choice` Faster startup without changing the stack

A team runs a service with reflection-heavy libraries on JDK 21. For the next release they want it to start faster. They cannot change libraries and must keep shipping portable JARs. What is the best first step?

- (a) Create an AppCDS dynamic archive in a training run with `-XX:ArchiveClassesAtExit`, and start production with `-XX:SharedArchiveFile`
- (b) Build a GraalVM Native Image of the service, which GraalVM says starts in milliseconds and needs no warm-up
- (c) Start production with `-XX:AOTCache=app.aot`, which keeps classes loaded and linked between runs
- (d) Start with `-Xshare:off`, so the JVM does not spend time mapping a shared archive at startup

<details>
<summary>Answer</summary>

- (a) ✅ Dynamic CDS archives exist since JDK 13 and archive the classes the application used; class data sharing reduces startup time and works with the JARs as they are.[^jep350][^java-appcds][^cds]
- (b) ❌ Native Image builds under a closed-world assumption, so reflection can need configuration, and the result is a platform-specific executable, not portable JARs.[^native-image]
- (c) ❌ The AOT cache arrived in JDK 24, so a JDK 21 runtime does not have it.[^jep483]
- (d) ❌ `-Xshare:off` turns class data sharing off, and with it the startup benefit of the default archive.[^java-xshare][^cds]

```yaml
type: single
answer: a
points: 3
level: senior
bloom: evaluate
difficulty: 3
themes: [startup-warmup]
```

</details>

## `explain-warmup` Explain the warm-up problem

An interviewer asks: "After every deploy, latency is high for the first few minutes. Why, and what would you do?" Answer, then compare with the checklist.

<details>
<summary>Answer</summary>

**Model answer:** A new JVM still has to load, link and initialize the classes the program uses (initialization happens at first use), and it starts methods in the interpreter. Hot methods are compiled by C1 with profiling and later by C2, driven by invocation and loop counters, so the first requests run slow code. I'd confirm it with `-XX:+PrintCompilation` or `jcmd Compiler.queue`, send representative warm-up traffic before the instance takes live traffic, and cut the class loading work with an AppCDS archive, or an AOT cache on JDK 24+, which on JDK 25 can also carry method profiles from a training run. If startup has to be near instant, GraalVM Native Image is an option, at the cost of a closed world.[^jvms-5][^hotspot-tiered][^compilation-policy][^java-jit][^jcmd][^jep350][^jep483][^jep515][^native-image]

Your answer covered:

- [i1] A new JVM still has to load, link and initialize the classes it uses; initialization happens at first use
- [i2] Code starts in the interpreter and reaches C2 only after it has been hot for a while (tiered compilation)
- [i3] How to confirm it: `-XX:+PrintCompilation` or `jcmd <pid> Compiler.queue`
- [i4] Warm-up traffic before the instance takes live traffic
- [i5] Cutting startup work: AppCDS, the AOT cache (JDK 24+, profiles in JDK 25), or Native Image with its trade-off

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1, i5: 1}
level: senior
bloom: evaluate
difficulty: 4
pool: interview
themes: [startup-warmup, jit, class-loading]
```

</details>

[^java]: [JDK 21 Tool Specifications: java, Description](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#description)
[^java-source]: [JDK 21 Tool Specifications: java, Using Source-File Mode](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#using-source-file-mode-to-launch-single-file-source-code-programs)
[^java-jar]: [JDK 21 Tool Specifications: java, Synopsis (`-jar`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#synopsis)
[^java-xlog]: [JDK 21 Tool Specifications: java, Enable Logging with the JVM Unified Logging Framework](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#enable-logging-with-the-jvm-unified-logging-framework)
[^java-jit]: [JDK 21 Tool Specifications: java, Advanced JIT Compiler Options](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#advanced-jit-compiler-options-for-java)
[^java-xint]: [JDK 21 Tool Specifications: java, Extra Options (`-Xint`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#extra-options-for-java)
[^java-xshare]: [JDK 21 Tool Specifications: java, Extra Options (`-Xshare`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#extra-options-for-java)
[^java-appcds]: [JDK 21 Tool Specifications: java, Application Class Data Sharing](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#application-class-data-sharing)
[^javac]: [JDK 21 Tool Specifications: javac, Description](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#description)
[^javac-release]: [JDK 21 Tool Specifications: javac, `--release` option](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-release)
[^javap]: [JDK 21 Tool Specifications: javap](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javap.html)
[^jcmd]: [JDK 21 Tool Specifications: jcmd, Commands for jcmd](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html)
[^tools]: [Java Development Kit Version 21 Tool Specifications](https://docs.oracle.com/en/java/javase/21/docs/specs/man/index.html)
[^jvms-1-2]: [JVM Specification, Java SE 21, §1.2 The Java Virtual Machine](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-1.html#jvms-1.2)
[^jvms-2-13]: [JVM Specification, Java SE 21, §2.13 Public Design, Private Implementation](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html#jvms-2.13)
[^jvms21-4-1]: [JVM Specification, Java SE 21, §4.1 The ClassFile Structure, Table 4.1-A](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html#jvms-4.1)
[^jvms-5]: [JVM Specification, Java SE 21, Chapter 5 Loading, Linking, and Initializing (introduction)](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html)
[^jvms-5-2]: [JVM Specification, Java SE 21, §5.2 Java Virtual Machine Startup](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.2)
[^jvms-5-4]: [JVM Specification, Java SE 21, §5.4 Linking](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.4)
[^jls-4-12-4]: [Java Language Specification, Java SE 21, §4.12.4 `final` Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4)
[^jls-12-4-1]: [Java Language Specification, Java SE 21, §12.4.1 When Initialization Occurs](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.4.1)
[^jls-12-4-2]: [Java Language Specification, Java SE 21, §12.4.2 Detailed Initialization Procedure](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.4.2)
[^jls-15-29]: [Java Language Specification, Java SE 21, §15.29 Constant Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.29)
[^classloader]: [ClassLoader (Java SE 21 API): delegation model and run-time built-in class loaders](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ClassLoader.html)
[^classpath-order]: [Setting the Class Path (JDK 8), Specification Order](https://docs.oracle.com/javase/8/docs/technotes/tools/windows/classpath.html)
[^ucve]: [UnsupportedClassVersionError (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/UnsupportedClassVersionError.html)
[^oome]: [OutOfMemoryError (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/OutOfMemoryError.html)
[^cnfe]: [ClassNotFoundException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ClassNotFoundException.html)
[^ncdfe]: [NoClassDefFoundError (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/NoClassDefFoundError.html)
[^eiie]: [ExceptionInInitializerError (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ExceptionInInitializerError.html)
[^javase8]: [Java Platform, Standard Edition 8 Documentation](https://docs.oracle.com/javase/8/docs/index.html)
[^hotspot-tiered]: [Java SE 21 HotSpot VM Guide: Performance Enhancements, Tiered Compilation](https://docs.oracle.com/en/java/javase/21/vm/java-hotspot-virtual-machine-performance-enhancements.html)
[^hotspot-segmented]: [Java SE 21 HotSpot VM Guide: Performance Enhancements, Segmented Code Cache](https://docs.oracle.com/en/java/javase/21/vm/java-hotspot-virtual-machine-performance-enhancements.html)
[^glossary]: [HotSpot Glossary of Terms: C2, deoptimization, on-stack replacement](https://openjdk.org/groups/hotspot/docs/HotSpotGlossary.html)
[^compilation-policy]: [OpenJDK jdk17u, `compilationPolicy.hpp`: execution levels and transitions](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/compiler/compilationPolicy.hpp)
[^compile-task]: [OpenJDK jdk17u, `compileTask.cpp`: `CompileTask::print_impl`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/compiler/compileTask.cpp)
[^nmethod]: [OpenJDK jdk17u, `nmethod.hpp`: `make_not_entrant`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/code/nmethod.hpp)
[^code-cache-restart]: [OpenJDK jdk17u, `compileBroker.cpp` (`handle_full_code_cache`) and `sweeper.cpp` (restarting the compiler)](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/sweeper.cpp)
[^code-cache-full]: [OpenJDK jdk17u, `codeCache.cpp`: `CodeCache::report_codemem_full`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/code/codeCache.cpp)
[^cds]: [Java SE 21 HotSpot VM Guide: Class Data Sharing](https://docs.oracle.com/en/java/javase/21/vm/class-data-sharing.html)
[^jep350]: [JEP 350: Dynamic CDS Archives (JDK 13)](https://openjdk.org/jeps/350)
[^jep400]: [JEP 400: UTF-8 by Default (JDK 18)](https://openjdk.org/jeps/400)
[^jep483]: [JEP 483: Ahead-of-Time Class Loading & Linking (JDK 24)](https://openjdk.org/jeps/483)
[^jep515]: [JEP 515: Ahead-of-Time Method Profiling (JDK 25)](https://openjdk.org/jeps/515)
[^native-image]: [GraalVM Reference Manual: Native Image](https://www.graalvm.org/latest/reference-manual/native-image/)
