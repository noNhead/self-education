---
id: java.basics.how-java-runs
checked_at: 2026-10-25
checked_by: verify-content (claude-opus-5-5)
result: pass
files:
  - path: README.md
    revision: "uncommitted (repository has no commits yet)"
    status: in-review -> verified
  - path: questions.md
    revision: "uncommitted (repository has no commits yet)"
    status: in-review -> verified
  - path: README.ru.md
    revision: "uncommitted (repository has no commits yet); source_commit: null"
    status: draft -> verified
  - path: questions.ru.md
    revision: "uncommitted (repository has no commits yet); source_commit: null"
    status: draft -> verified
counts:
  claims: 151
  verified: 151
  blocking: 0
  advisories: 7
  code_blocks: 27
  questions: 18
---

# Verification ledger: How Java runs: JDK, JVM, class loading and JIT

## Summary

- Result: **PASS** (Fix mode: the 14 blocking findings of the first pass were fixed and the changed text re-verified in this run)
- Checked: 151 claim rows in README.md; 18 questions (key, every option and every explanation); 27 code blocks (21 in README.md, 6 in questions.md); 2 translations (ru), see "Translations".
- Blocking findings: 0 (14 found and fixed, see below). Advisories: 7.
- No wrong answer key: an independent blind solve (keys hidden) matched all 18 keys. Every runnable block ran on Temurin 17.0.11 after the fixes and its output matched; run- and version-dependent output is now labelled.
- Not checked / residual risk:
  - The Java 25 compact source file snippet and the JDK 24/25 AOT cache commands were not executed: only JDK 17 is installed. They were checked against JEP 512, JEP 483 and JEP 514.
  - "Older builds omit the cause" (README.md:466) rests on JDK-8048190 (title, fix and backport versions); no pre-17.0.7 JDK was available to run it.
  - The `UnsupportedClassVersionError` output was produced by setting a JDK 17 class file's major version to 65, not by compiling with JDK 21.
  - "Classes loaded from a directory were not archived by AppCDS" rests on execution only; no document states the rule. The text scopes it to "this example".

## Blocking findings

None.

## Fixed in this run

First-pass findings and the edits that resolved them. Each changed sentence was re-verified against the evidence in the row; locations are before the fix.

| # | Location | First-pass verdict | Claim (as written) | What is actually true | Evidence | Fix applied |
|---|----------|---------|--------------------|-----------------------|----------|---------------|
| 1 | README.md:133 | ✏️ IMPRECISE | "every Java program is compiled to bytecode, loaded class by class, and compiled again while it runs" | JIT compilation is an implementation option, not part of every run: a JVM may translate bytecode into machine code, and with `-Xint` HotSpot compiles nothing. | [S2 §2.13](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html#jvms-2.13); [S10 `-Xint`](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#extra-options-for-java): "Compilation to native code is disabled" | "…loaded class by class, and, on HotSpot, its hot code is compiled to machine code while it runs." |
| 2 | README.md:187 | ✏️ IMPRECISE | "the same class file runs wherever there is a JVM for it" | It runs only on a JVM that supports its class file version. The text names this limit two sections later, but this sentence states the absolute. | [S3 §4.1](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html#jvms-4.1): an SE N JVM "must support exactly the major versions" in Table 4.1-A | "…the same class file runs on any JVM that supports its class file version (see below)." |
| 3 | README.md:291, README.md:539; questions.md:405, 412, 430, 438, 587, 591 | ✏️ IMPRECISE | "Every other class goes through the same steps when the program first needs it"; "classes are loaded, linked and initialized on first use"; "A new JVM loads classes on first use"; "Other classes are loaded and initialized on first use" | Only initialization is tied to first use (JLS §12.4.1). The JVMS lets an implementation load and link earlier, for example with an eager linkage strategy. | [S5 §5.4](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.4): "allows an implementation flexibility as to when linking activities (and, because of recursion, loading) take place"; [S7 §12.4.1](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.4.1) | README.md:291: "Every other class goes through the same steps: it is initialized when the program first uses it, and loaded and linked then or earlier." README.md:539 and the questions: "a new JVM still has to load, link and initialize the classes the program uses (initialization happens at first use)". |
| 4 | README.md:362 | ✏️ IMPRECISE | "the bootstrap class loader, built into the JVM, represented as `null`" | The API says "typically represented as `null`". | [S15 Run-time Built-in Class Loaders](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ClassLoader.html) | "…typically represented as `null`…" |
| 5 | README.md:455–460, README.md:462 | 🕓 UNSCOPED | Output block "Output on JDK 17" with the line `cause: java.lang.ExceptionInInitializerError: …`; "on JDK 17 the `NoClassDefFoundError` also carries it as its cause" | JDK-8048190 added this cause in JDK 18 (build 11) and was backported to 17.0.7. On JDK 17.0.0–17.0.6 the second `cause:` line prints `null`. The output matches on 17.0.11. | [S33 JDK-8048190](https://bugs.openjdk.org/browse/JDK-8048190): Fix Version 18; backports include 17.0.7; execution on 17.0.11 | "Output on JDK 17.0.11:" and "since JDK 18 (and JDK 17.0.7 and later 17 updates), the `NoClassDefFoundError` also carries it as its cause" |
| 6 | README.md:462, README.md:613 | ✏️ IMPRECISE | "every use of this `RatesCache` class fails"; "It is also what every use of a class throws after its static initializer failed" | Only uses that trigger initialization fail (§12.4.1 list). For example, `RatesCache.class` and reading a constant variable do not. | [S7 §12.4.2 step 5](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.4.2); [S7 §12.4.1](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.4.1) | "every later attempt to initialize it fails, so every read of `RATES` does too"; "…what every later attempt to initialize the class throws…" |
| 7 | README.md:511–529 (and the samples at 403–407, 561–563, 575–578) | ✏️ IMPRECISE | "One run … (times and ids differ between runs)"; "The last line shows that even level-4 code can be made not entrant." | The last line (`77 % 4 Hot::main @ 4 … made not entrant`) appeared in 5 of 6 verification runs on 17.0.11, so the set of lines differs between runs too. The class-loading samples show timestamps without saying that they vary. | Execution: 6 runs of `java -XX:+PrintCompilation Hot`; one run ended after the `71 % 3 … made not entrant` line | "(times, ids and sometimes the last lines differ between runs)"; "In this run, the last line shows…"; add "(timestamps differ between runs)" to the three log samples. |
| 8 | README.md:553, README.md:555; questions.md:505, questions.md:525 | ✏️ IMPRECISE | "When it fills up, HotSpot stops compiling"; "newly hot code is no longer compiled, so it stays in the interpreter"; keyed option (a) "Methods that become hot from now on are not compiled and keep running in the interpreter"; (b) note "the log would not show new compilations" | On JDK 17 with `UseCodeCacheFlushing` (the default), a full code cache only stops compilation, and the sweeper restarts it once it frees memory. Compilation is disabled for good only with flushing off. Because of "from now on", the key of `code-cache-full` is debatable, and the blind solve flagged it too. | [S31 `handle_full_code_cache`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/compiler/compileBroker.cpp): `stop_compilation` if `UseCodeCacheFlushing`, else `disable_compilation_forever()`; [S32 sweeper.cpp](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/sweeper.cpp): "restart compiler" when `freed_memory > 0` | README: "When it fills up, HotSpot stops compiling and prints a warning. On JDK 17, with code cache flushing on (the default), compilation restarts once flushing frees space; with flushing off it stays disabled." and "while compilation is stopped, newly hot code is not compiled…". Option (a): "While compilation is stopped, methods that become hot are not compiled and keep running in the interpreter". Note (b): "With a full code cache HotSpot prints a warning and stops compiling; nothing in the story points to that, and the timing points to the new merchant type." |
| 9 | README.md:593, README.md:616; questions.md:564 | ✏️ IMPRECISE | "so reflection, proxies and JNI need configuration"; "reflection and proxies need configuration"; "reflection needs configuration" | The analysis "cannot always exhaustively predict" these uses, so they can need metadata. Some cases are detected automatically. | [S43 Native Image](https://www.graalvm.org/latest/reference-manual/native-image/): "can determine some cases of dynamic class loading, but it cannot always exhaustively predict all usages of … JNI, Java Reflection" | "…so reflection, proxies and JNI can need configuration (metadata)" |
| 10 | README.md:593 | ✏️ IMPRECISE | "It starts in milliseconds, uses a fraction of the resources of a JVM, and reaches peak performance without warm-up." | These are the vendor's stated benefits, true per its documentation but dependent on the application. They are presented as unattributed fact. | [S43](https://www.graalvm.org/latest/reference-manual/native-image/): "Starts in milliseconds", "Delivers peak performance immediately, with no warmup" | "GraalVM's documentation says such an executable starts in milliseconds, uses a fraction of the resources of a JVM, and reaches peak performance without warm-up." |
| 11 | README.md:604 | 💬 OPINION | "For a payment service … start with what the JDK gives for free, measure, then add an AppCDS archive or an AOT cache to the build." | This is a recommendation with no attribution. | n/a | Present it as following from the table: "Default CDS costs nothing and the archives cost one training run in the build, while Native Image changes the build and can need reflection metadata. So it is cheap to measure the first two before deciding on the third." |
| 12 | README.md:141, README.md:608 | ✏️ IMPRECISE | "compiles hot ones with C1 and then C2"; "HotSpot interprets a method only until it is hot, then compiles it with C1 and C2" | Trivial methods are compiled at level 1 instead of 4, and C2 compiles only methods that stay hot. | [S27 compilationPolicy.hpp](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/compiler/compilationPolicy.hpp): "Normally … 0->3->4"; a trivial method is compiled "at level 1 instead of 4" | "compiles hot ones with C1 and, if they stay hot, with C2" (both places) |
| 13 | README.md:559 | ✏️ IMPRECISE | "a default CDS archive that ships with the JDK (`lib/server/classes.jsa`, or `bin\server\classes.jsa` on Windows)" | The docs say the archive is "usually located" there. | [S10 Using CDS Archives](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#using-cds-archives) | "(usually `lib/server/classes.jsa`, …)" |
| 14 | questions.md:311 | ✏️ IMPRECISE | "The JVM has no notion of library versions" | Over-general: the class path search has no notion of versions, but JARs do carry version metadata, for example in the manifest or in multi-release JARs. | [S22 Specification Order](https://docs.oracle.com/javase/8/docs/technotes/tools/windows/classpath.html); execution | "The class path search has no notion of library versions: it takes the first class with the right name." |

## Advisories

- `README.md:411`, `questions.md` `duplicate-class-on-classpath`: the source for class path search order is the JDK 8 (Windows) page "Setting the Class Path". The JDK 17/21 `java` page does not state the order. The behaviour is confirmed by execution on JDK 17 in both orders. Use a current source if one exists.
- `README.md:224–243`, `questions.md` `explain-jdk-jre-jvm`: JEP 220 (JDK 9) restructured the run-time image so that there is no separate JRE directory inside the JDK. A sentence saying "JRE" is the Java 8-era name would help learners who find no JRE download for newer releases.
- `questions.md` `jar-ignores-classpath`: a `Class-Path` manifest entry is another fix. If you add it, cite the JAR file specification.
- `questions.md` `code-cache-full` stem and `README.md:639`: with the default segmented code cache, the warning names a code heap ("… is full. Compiler has been disabled."). The literal `CodeCache is full.` appears only without segmentation. Consider "the logs say the code cache is full and the compiler has been disabled".
- `questions.md` `slow-after-deploy`: the keyed option (a) is the longest option (length cue).
- `questions.md` `faster-startup-choice`: the item is correct only because the stem says JDK 21. Keep that detail if the stem is edited, because on JDK 24+ option (c) becomes defensible.
- `README.md:421–423`: the "Usual meaning" column states typical causes (judgement). It is fine as labelled; keep it labelled "Usual".

## Claims: README.md

Source keys (S1–S43) are listed under "Sources consulted". All accessed 2026-10-25.

| ID | Line | Claim | Risk | Verdict | Evidence |
|----|------|-------|------|---------|----------|
| C001 | 137 | Every Java program is compiled to bytecode | med | ✅ VERIFIED | S9: javac compiles source "into class files" |
| C002 | 137 | …loaded class by class | low | ✅ VERIFIED | S5 intro |
| C003 | 137 | …and compiled again while it runs (every program) | high | ✅ VERIFIED | S26 "JIT compilers"; S10 `-Xint` — now "on HotSpot its hot code is compiled again" (fix 1) |
| C004 | 141 | `javac` compiles `.java` into `.class`; `java` starts a JVM, loads the named class, calls `main` | low | ✅ VERIFIED | S9 Description; S10 Description: "starting the JVM, loading the specified class, and calling that class's main() method" |
| C005 | 142 | A class file holds bytecode, the JVM's instruction set | low | ✅ VERIFIED | S1 §1.2: "Java Virtual Machine instructions (or bytecodes)" |
| C006 | 142 | Versions 61 (17), 65 (21), 69 (25) | high | ✅ VERIFIED | S3 Table 4.1-A (17→61, 21→65); S4 §4.1: SE 25 supports 45 through 69 |
| C007 | 142 | A JVM rejects class files newer than it supports | high | ✅ VERIFIED | S3 "must support exactly the major versions…"; S19 |
| C008 | 143 | Before use, the JVM loads, links (verifies, prepares, resolves) and initializes a class | med | ✅ VERIFIED | S5 intro, §5.4 |
| C009 | 143 | Initialization runs static initializers on first use, not at load | high | ✅ VERIFIED | S7 §12.4, §12.4.1 |
| C010 | 144 | Class loaders usually ask their parent first | med | ✅ VERIFIED | S15: "will usually delegate … to its parent class loader before attempting to find" |
| C011 | 144 | The application loader finds classes on the class path, searching entries in order | high | ✅ VERIFIED | S15; S22 "Specification Order"; execution (both orders) |
| C012 | 145 | HotSpot starts methods in the interpreter | med | ✅ VERIFIED | S26 "JIT compilers" (interpreter runs methods first); S27 level 0 |
| C013 | 145 | …compiles hot ones with C1 and then C2 | med | ✅ VERIFIED | S27 — now "with C1 and, if they stay hot, with C2" (fix 12) |
| C014 | 145 | …and can deoptimize compiled code when assumptions break | med | ✅ VERIFIED | S26 deoptimization |
| C015 | 146 | CDS on by default; AOT cache JDK 24+; Native Image; costs differ | high | ✅ VERIFIED | S24 "default CDS archive is enabled"; S39 Release 24; S43 |
| C016 | 152 | `javac` reads source files and compiles them into class files | low | ✅ VERIFIED | S9 |
| C017 | 152 | `java` starts a JVM, loads the class, calls `main()` | low | ✅ VERIFIED | S10 Description |
| C018 | 154 | The JVM may translate bytecode into machine code while running (JIT) | med | ✅ VERIFIED | S2 §2.13 |
| C019 | 156–161 | Diagram: Hello.java –javac→ Hello.class –java→ JVM –runs→ CPU | low | ✅ VERIFIED | S9; S10 |
| C020 | 173 | `javac` writes `Hello.class` next to the source file | med | ✅ VERIFIED | S9 `-d`: "puts each class file in the same directory as the source file"; execution |
| C021 | 173 | `java` takes the class name, not the file name | med | ✅ VERIFIED | S10 synopsis `java [options] mainclass`; execution (`java Hello.class` → ClassNotFoundException) |
| C022 | 187 | Since Java 11, `java Hello.java` compiles in memory and runs the first top-level class | high | ✅ VERIFIED | S35 Release 11; S10 source-file mode: "first top-level class found in the source file" |
| C023 | 191 | Bytecode is the instruction set of the JVM | low | ✅ VERIFIED | S1 §1.2 |
| C024 | 191 | A class file contains instructions, a symbol table and other information | low | ✅ VERIFIED | S1 §1.2: "and a symbol table, as well as other ancillary information" |
| C025 | 191 | Bytecode is not tied to a processor or OS | med | ✅ VERIFIED | S1 §1.2 hardware- and OS-independence |
| C026 | 191 | The same class file runs wherever there is a JVM for it | high | ✅ VERIFIED | S3 — now "on any JVM that supports its class file version" (fix 2) |
| C027 | 193 | `javap -c` disassembles a class file and prints each method's bytecode | low | ✅ VERIFIED | S11 Description, `-c` |
| C028 | 202–218 | JDK 17 `javap -c Hello` output | med | ✅ VERIFIED | Execution: exact match (B06) |
| C029 | 220 | Reading of `main`: getstatic, ldc, invokevirtual println, return | low | ✅ VERIFIED | Execution output |
| C030 | 220 | The compiled class has a `Hello()` constructor you did not write | low | ✅ VERIFIED | Execution output |
| C031 | 222 | The JVMS describes the JVM as an abstract computing machine | low | ✅ VERIFIED | S1 §1.2: "an abstract computing machine" |
| C032 | 222 | It defines the class file format and instruction semantics, not how to build the machine | med | ✅ VERIFIED | S1 §1.2 "does not assume any particular implementation technology"; S2 intro |
| C033 | 222 | Memory layout, GC algorithm, translation to machine code are left to the implementation | med | ✅ VERIFIED | S2 intro: "left to the discretion of the implementor" |
| C034 | 222 | JIT is named as an option: load time or during execution | med | ✅ VERIFIED | S2 §2.13 |
| C035 | 222 | Oracle's JDK docs describe its JVM implementation as Java HotSpot technology | low | ✅ VERIFIED | S25: "the main features of the Java HotSpot technology" |
| C036 | 224 | The JVM only understands class files; other languages use it as a delivery vehicle | med | ✅ VERIFIED | S1 §1.2 |
| C037 | 230 | The JVM runs class files | low | ✅ VERIFIED | S1 §1.2 |
| C038 | 231 | A runtime is a JVM plus class libraries; Java SE 8 docs call it the JRE | med | ✅ VERIFIED | S21: "JRE 8 provides the libraries, the Java Virtual Machine (JVM), and other components" |
| C039 | 232 | The JDK is a superset: the runtime plus development tools | med | ✅ VERIFIED | S21: "JDK 8 is a superset of JRE 8 … plus tools such as the compilers and debuggers" |
| C040 | 232 | JDK 21 tools include javac, java, javap, jshell, jcmd, jlink with the stated roles | low | ✅ VERIFIED | S14 tool list |
| C041 | 236–245 | Diagram: JDK ⊃ tools and runtime ⊃ libraries and JVM | low | ✅ VERIFIED | S21; S14 |
| C042 | 247 | Running needs only a runtime, not the compiler | low | ✅ VERIFIED | S21 (JRE "to run … applications") |
| C043 | 247 | `jlink` builds a custom runtime image from the needed modules | med | ✅ VERIFIED | S12: "links a set of modules, along with their transitive dependences, to create a custom runtime image" |
| C044 | 251 | The JVM is responsible for hardware/OS independence | low | ✅ VERIFIED | S1 §1.2 |
| C045 | 251 | A class compiled on Windows runs on Linux/macOS without recompiling | med | ✅ VERIFIED | S1 §1.2 (limits named in the next sentence) |
| C046 | 253 | Every class file records its version; `javap -v` prints it | low | ✅ VERIFIED | S11 `-v`; execution |
| C047 | 262 | JDK 17 compiles to `major version: 61` | med | ✅ VERIFIED | Execution (B09) |
| C048 | 266 | SE 17 = 61, SE 21 = 65; each JVM supports 45 up to its own | high | ✅ VERIFIED | S3 Table 4.1-A "Supported majors" 45 .. N |
| C049 | 266 | A Java SE 25 JVM supports 45 through 69 | high | ✅ VERIFIED | S4 §4.1 |
| C050 | 266 | The JVM throws `UnsupportedClassVersionError` for an unsupported version | med | ✅ VERIFIED | S19 |
| C051 | 268–271 | Exact Java 17 error text for a version-65 class | high | ✅ VERIFIED | Execution: version byte patched to 65, text matches |
| C052 | 273 | `--release` compiles against the given release's rules and API and targets it | med | ✅ VERIFIED | S9 `--release` |
| C053 | 273 | `javac --release 11` on JDK 17 gives major version 55, the SE 11 version | high | ✅ VERIFIED | Execution; S3 (11 → 55) |
| C054 | 275 | Before Java 18 the default charset depended on OS and locale; text could be corrupted between machines | high | ✅ VERIFIED | S37 Motivation: "the operating system, the user's locale, and other factors"; "silently corrupted" |
| C055 | 275 | Since Java 18 the default is UTF-8 | high | ✅ VERIFIED | S37 Release 18, Summary |
| C056 | 279 | Java 22 extended source-file mode to several files | high | ✅ VERIFIED | S38 Release 22, Summary |
| C057 | 279 | In Java 17 and 21 source-file mode compiles only the named file | high | ✅ VERIFIED | S10: "No other source files are found and compiled"; S38 |
| C058 | 280 | Java 25 compact source file: `main` without class, `static`, `public` | high | ✅ VERIFIED | S40 Release 25; "drop the requirements for public and an array parameter" |
| C059 | 280 | `IO` is in `java.lang`, needs no import | med | ✅ VERIFIED | S40: "can be used without an import in any Java program" |
| C060 | 283–287 | Compact source file snippet (`void main` + `IO.println`) | med | ✅ VERIFIED | S40 example (snippet; not executed, see residual risk) |
| C061 | 289 | `public static void main(String[] args)` works in every version covered | low | ✅ VERIFIED | S10 `-jar` text; S40 keeps the classic form |
| C062 | 295 | The JVM creates the initial class, links, initializes, then calls `main` | med | ✅ VERIFIED | S5 §5.2 |
| C063 | 295 | Every other class goes through the steps when the program first needs it | high | ✅ VERIFIED | S5 §5.4; S7 §12.4.1 — now "initialized when first used, loaded and linked then or earlier" (fix 3) |
| C064 | 297 | Loading finds the binary representation and creates the class | low | ✅ VERIFIED | S5 intro |
| C065 | 298 | Linking combines the class into the running JVM | low | ✅ VERIFIED | S5 intro |
| C066 | 299 | Verification checks the class file is structurally correct | low | ✅ VERIFIED | S5 §5.4.1 |
| C067 | 300 | Preparation creates static fields and sets default values | med | ✅ VERIFIED | S5 §5.4.2 |
| C068 | 301 | Resolution turns constant-pool symbolic references into concrete values | med | ✅ VERIFIED | S5 §5.4.3 |
| C069 | 301 | Resolution need not happen at the same time as verification and preparation | med | ✅ VERIFIED | S5 §5.4 |
| C070 | 302 | Initialization runs `<clinit>`: static initializers and static field initializers in source order | high | ✅ VERIFIED | S5 intro; S7 §12.4.2 step 9: "in textual order" |
| C071 | 304 | A JVM may resolve each reference when first used, even after initialization | high | ✅ VERIFIED | S5 §5.4: "lazy" strategy; "may continue … after a class or interface has been initialized" |
| C072 | 306–314 | Diagram: Loading → Verification → Preparation → (Resolution, may be later) → Initialization | med | ✅ VERIFIED | S5 §5.4 |
| C073 | 318 | Initialization executes static initializers and static field initializers | med | ✅ VERIFIED | S7 §12.4 |
| C074 | 320–323 | The four JLS triggers (new instance, static method, static field assigned, static field used and not a constant variable) | high | ✅ VERIFIED | S7 §12.4.1 |
| C075 | 325 | Certain reflective methods in `Class` and `java.lang.reflect` also initialize; nothing else does | high | ✅ VERIFIED | S7 §12.4.1: "will not be initialized under any other circumstance" |
| C076 | 325 | Superclasses are initialized before the class | med | ✅ VERIFIED | S7 §12.4.1; §12.4.2 step 7 |
| C077 | 325 | Constant variable = `final`, primitive or `String`, initialized with a constant expression | high | ✅ VERIFIED | S6 §4.12.4 |
| C078 | 329–356 | `InitOrder` prints `main started / EUR / Config initialized / STARTED_AT read` | high | ✅ VERIFIED | Execution: exact match (B14) |
| C079 | 358 | A string literal is a constant expression; reading `CURRENCY` does not initialize `Config` | high | ✅ VERIFIED | S8 §15.29 (string literals); S7 §12.4.1 |
| C080 | 358 | A method call is not a constant expression; reading `STARTED_AT` triggers initialization | high | ✅ VERIFIED | S8 §15.29 (method invocations not listed); execution |
| C081 | 360 | Static initializers run lazily at first use, so timing depends on call order | med | ✅ VERIFIED | S7 §12.4.1 |
| C082 | 364 | Two kinds of loaders: bootstrap and user-defined (`ClassLoader` subclasses) | med | ✅ VERIFIED | S5 §5.3 |
| C083 | 366 | Bootstrap loader: built in, represented as `null`, no parent | med | ✅ VERIFIED | S15 — now "typically represented as `null`" (fix 4) |
| C084 | 367 | Platform loader: platform classes (SE APIs, implementation, JDK-specific run-time classes); some defined by its ancestor | med | ✅ VERIFIED | S15 |
| C085 | 368 | System/application loader typically defines class path and module path classes; platform loader is parent or ancestor | med | ✅ VERIFIED | S15 |
| C086 | 370 | Delegation model: usually delegates to the parent before searching itself | med | ✅ VERIFIED | S15 |
| C087 | 372–376 | Diagram: application → platform → bootstrap delegation | med | ✅ VERIFIED | S15 |
| C088 | 380–397 | `Loaders` prints `null`, `platform`, `app -> platform` | high | ✅ VERIFIED | Execution: exact match (B17) |
| C089 | 399 | `String`: bootstrap; `java.sql.Connection`: platform; own class: application, parent platform | med | ✅ VERIFIED | Execution |
| C090 | 405 | `-verbose:class` displays information about each loaded class | low | ✅ VERIFIED | S10 Standard Options; execution (shows source) |
| C091 | 405 | `-Xlog:class+load` logs each loaded class with its source | med | ✅ VERIFIED | S10 Xlog and the CDS example "source: shared objects file"; execution |
| C092 | 407–411 | Sample log lines (`shared objects file`, `file:`, `jrt:/java.sql`) | med | ✅ VERIFIED | Execution (timestamps differ, see finding 7) |
| C093 | 413 | `jrt:/java.sql` names a module in the run-time image | med | ✅ VERIFIED | S34 `jrt:/[$MODULE[/$PATH]]` |
| C094 | 415 | The class path is searched in order; the next entry only if not found | high | ✅ VERIFIED | S22 "Specification Order"; execution |
| C095 | 417 | With `-jar`, the `Main-Class` class starts, the JAR is the source of all user classes, other class path settings are ignored | high | ✅ VERIFIED | S10 `-jar`; execution |
| C096 | 425 | `ClassNotFoundException`: loading by string name via `forName`/`loadClass`/`findSystemClass`, no definition | med | ✅ VERIFIED | S16 |
| C097 | 426 | `NoClassDefFoundError`: needed by compiled code (method call, `new`), no definition; existed at compile time | med | ✅ VERIFIED | S17 |
| C098 | 427 | `ExceptionInInitializerError`: exception in a static or static field initializer | med | ✅ VERIFIED | S18 |
| C099 | 429 | Initializer exception is wrapped in EIIE unless an `Error`; class marked erroneous | high | ✅ VERIFIED | S7 §12.4.2 steps 11–12 |
| C100 | 429 | Every later initialization attempt throws `NoClassDefFoundError` | high | ✅ VERIFIED | S7 §12.4.2 step 5 |
| C101 | 431–464 | `Rates` output, including the cause lines | high | ✅ VERIFIED | Execution on 17.0.11 — output now labelled "JDK 17.0.11" (fix 5) |
| C102 | 466 | Every use of the class fails afterwards | med | ✅ VERIFIED | S7 §12.4.2 step 5 — now "every later attempt to initialize it fails" (fix 6) |
| C103 | 466 | On JDK 17 the NCDFE carries the EIIE as its cause | high | ✅ VERIFIED | S33 — now "Since JDK 18, and in JDK 17 since update 17.0.7 … older builds omit it" (fix 5) |
| C104 | 472 | Interpreter executes bytecodes one by one; C1 fast and lightly optimizing; C2 highly optimizing | med | ✅ VERIFIED | S26 |
| C105 | 472 | Tiered compilation: on by default; C1 code collects profiles; `-XX:-TieredCompilation` disables it | high | ✅ VERIFIED | S23 Tiered Compilation; S10 |
| C106 | 474–482 | Five levels 0–4 with the stated compiler and profiling | high | ✅ VERIFIED | S27 level list |
| C107 | 484 | Normally 0 → 3 → 4; trivial methods at level 1; level 2 when the C2 queue is long | high | ✅ VERIFIED | S27 Tier3Delay comment; trivial "at level 1 instead of 4"; "0->2 transition" |
| C108 | 484 | Transitions are decided by invocation and back-edge counters versus thresholds | med | ✅ VERIFIED | S27 predicate with i, b, thresholds |
| C109 | 486–491 | Diagram: level 0 → 3 → 4, deoptimization back | med | ✅ VERIFIED | S27; S26 |
| C110 | 493 | C2 does inlining and escape analysis | med | ✅ VERIFIED | S26 (C2 performs inlining); S10 `-XX:+DoEscapeAnalysis`, `MaxInlineSize` "only applies to the C2 compiler" |
| C111 | 497 | `-XX:+PrintCompilation` prints a line every time a method is compiled | low | ✅ VERIFIED | S10 |
| C112 | 499–527 | `Hot` program and its compilation log | high | ✅ VERIFIED | Execution, 7 runs — now says the last lines can differ and "In this run" (fix 7) |
| C113 | 529 | Columns: timestamp ms, id, flags (`%` OSR), level, method, `@` bci, bytecode size, message | high | ✅ VERIFIED | S28 `CompileTask::print_impl` |
| C114 | 531 | `square`: level 3 → 4; level-3 made not entrant: alive, not entered, removable when no activations | high | ✅ VERIFIED | Execution; S29 `make_not_entrant` comments |
| C115 | 532 | The loop in `main` was compiled at bytecode 4 (OSR) | med | ✅ VERIFIED | Execution; `javap -c Hot`: 4 is the loop condition (`iload_3`); S28 `@ osr_bci` |
| C116 | 532 | OSR switches a running interpreted frame to compiled code | med | ✅ VERIFIED | S26 on-stack replacement |
| C117 | 533 | Level-4 code can be made not entrant; the source names uncommon traps | med | ✅ VERIFIED | S29: "used when an uncommon trap happens" (wording: finding 7) |
| C118 | 537 | C2 compiles for observed behaviour | med | ✅ VERIFIED | S26 uncommon trap: C2 compiles for the common case |
| C119 | 537 | Deoptimization definition, recompilation, and the null-check example | high | ✅ VERIFIED | S26 deoptimization |
| C120 | 537 | Uncommon trap: C2 code goes back to the interpreter | med | ✅ VERIFIED | S26 |
| C121 | 539 | Production symptom: a short slowdown, "made not entrant", then recompilation | med | ✅ VERIFIED | Derived from S26 and S29 |
| C122 | 543 | Classes loaded, linked and initialized on first use | high | ✅ VERIFIED | S5 §5.4; S7 §12.4.1 — reworded (fix 3) |
| C123 | 543 | Hot code runs interpreted or in C1 until C2 compiles it; first requests are slower | med | ✅ VERIFIED | S23 ("compiled code is substantially faster than the interpreter"); S27 |
| C124 | 547–549 | `jcmd` Compiler.queue / Compiler.codecache / VM.flags descriptions | low | ✅ VERIFIED | S13 |
| C125 | 551 | Counters trigger compilation, so representative warm-up traffic compiles hot paths | med | ✅ VERIFIED | S27 (derived) |
| C126 | 551 | On JDK 25 the AOT cache holds method profiles so the JIT can compile at once | high | ✅ VERIFIED | S42 |
| C127 | 555 | Code cache: memory for generated native code; segmented with tiered (non-method, profiled, non-profiled) | med | ✅ VERIFIED | S23 Segmented Code Cache |
| C128 | 555 | `ReservedCodeCacheSize` default 240 MB, 48 MB without tiered | high | ✅ VERIFIED | S10 |
| C129 | 557–559 | When full, HotSpot stops compiling; newly hot code is no longer compiled | high | ✅ VERIFIED | S31; S32 — now scoped: stopped, restarted on JDK 17 when flushing frees memory (fix 8) |
| C130 | 557 | Warning texts (non-segmented / segmented) and the flag suggestion | high | ✅ VERIFIED | S30 `report_codemem_full` |
| C131 | 557 | `UseCodeCacheFlushing` on by default, flushes before compiler shutdown | med | ✅ VERIFIED | S10 |
| C132 | 563 | CDS archive loads faster than class files; shared read-only between processes | med | ✅ VERIFIED | S24 |
| C133 | 563 | Default CDS archive in most distributions, location, `-Xshare:off` | med | ✅ VERIFIED | S10 — now "usually" (fix 13) |
| C134 | 565–567 | `-Xshare:off` makes `String` load from `jrt:/java.base` | med | ✅ VERIFIED | Execution |
| C135 | 569 | Since JDK 13, a dynamic archive is written at exit with `ArchiveClassesAtExit`, used with `SharedArchiveFile` | high | ✅ VERIFIED | S36; S10 dynamic archive commands |
| C136 | 572–582 | AppCDS commands and "shared objects file (top)" output on JDK 17 | med | ✅ VERIFIED | Execution |
| C137 | 584 | From a directory, JDK 17 did not archive the classes in this example | med | ✅ VERIFIED | Execution only (scoped as "in this example") |
| C138 | 586–593 | AOT cache (JDK 24) stores loaded and linked classes; record/create/run commands | high | ✅ VERIFIED | S39 |
| C139 | 595 | JDK 25: one-step `AOTCacheOutput` (JEP 514), profiles (JEP 515) | high | ✅ VERIFIED | S41; S42 |
| C140 | 597 | Native Image compiles ahead of time to a native executable | med | ✅ VERIFIED | S43 |
| C141 | 597 | Starts in ms, fraction of resources, peak without warm-up | med | ✅ VERIFIED | S43 — now attributed to GraalVM's documentation (fix 10) |
| C142 | 597 | Closed world; reflection, proxies, JNI need configuration | high | ✅ VERIFIED | S43 — now "can need configuration (metadata)" (fix 9) |
| C143 | 597 | The result is a platform-specific executable | med | ✅ VERIFIED | S43: "a binary for a specific operating system and architecture" |
| C144 | 603–606 | Decision table rows | med | ✅ VERIFIED | S24, S36, S39, S42, S43 |
| C145 | 608 | Recommended order for a payment service | med | ✅ VERIFIED | Rewritten as a consequence of the cost table: S24, S36, S39, S43 (fix 11) |
| C146 | 612 | "HotSpot interprets until hot, then compiles with C1 and C2" | med | ✅ VERIFIED | S27 — now "with C1 and, if it stays hot, with C2" (fix 12) |
| C147 | 613–615 | Misconceptions on source code, runtime version, `java Hello` | med | ✅ VERIFIED | S1, S10, S19; execution |
| C148 | 616 | Initialization at first use from the JLS list; constant variables do not trigger it | high | ✅ VERIFIED | S7 §12.4.1 |
| C149 | 617 | NCDFE is what every use throws after the initializer failed | med | ✅ VERIFIED | S7 §12.4.2 step 5 — reworded (fix 6) |
| C150 | 618–619 | `-cp` ignored with `-jar`; tiers and deoptimization recompile | med | ✅ VERIFIED | S10; S27; S26 |
| C151 | 620 | Native Image: reflection and proxies need configuration | med | ✅ VERIFIED | S43 — now "can need configuration" (fix 9) |

Lines 626–672 (interview questions, check-yourself items, further-reading blurbs) carry no factual claims, except the JEP 483 blurb "how it compares with CDS" (✅ S39: "builds upon CDS") and the code cache message at 643 (see advisories). Some rows bundle closely related atomic claims checked against the same passage.

## Code: README.md

| Block | Lines | Runtime | Command | Result |
|-------|-------|---------|---------|--------|
| B02–B04 | 165–185 | Temurin 17.0.11 | `javac Hello.java && java Hello` | ✅ `Hello, Java!` |
| (source mode) | 187 | Temurin 17.0.11 | `java Hello.java` | ✅ runs |
| B05–B06 | 196–218 | Temurin 17.0.11 | `javap -c Hello` | ✅ exact match |
| B08–B09 | 256–264 | Temurin 17.0.11 | `javap -v Hello \| grep "major version"` | ✅ `major version: 61` |
| B10 | 268–271 | Temurin 17.0.11 | class with major version set to 65, `java -cp v65 Hello` | ✅ exact text |
| (release) | 273 | Temurin 17.0.11 | `javac --release 11` + `javap -v` | ✅ 55 |
| B11 | 283–287 | n/a (JDK 25) | snippet | ✅ checked against S40, not executed |
| B13–B14 | 329–356 | Temurin 17.0.11 | `java InitOrder` | ✅ exact match |
| B16–B17 | 380–397 | Temurin 17.0.11 | `java Loaders` | ✅ exact match |
| B18 | 407–411 | Temurin 17.0.11 | `java -Xlog:class+load -cp . Loaders` | ✅ same sources (timestamps differ) |
| B19–B20 | 431–464 | Temurin 17.0.11 | `java Rates` | ✅ exact match; labelled "JDK 17.0.11" (fix 5) |
| B22–B23 | 499–527 | Temurin 17.0.11 | `java -XX:+PrintCompilation Hot` (6 runs) | ✅ pattern matches in 7 runs; the text now says the last lines can differ (fix 7) |
| B24 | 565–567 | Temurin 17.0.11 | `java -Xshare:off -Xlog:class+load …` | ✅ `jrt:/java.base` |
| B25–B26 | 572–582 | Temurin 17.0.11 | AppCDS dynamic archive with `app.jar` | ✅ `shared objects file (top)` |
| (dir) | 584 | Temurin 17.0.11 | same with a class directory | ✅ classes loaded from `file:`, not archived |
| B27 | 589–593 | n/a (JDK 24) | snippet | ✅ commands match S39 |

## Questions: questions.md

Blind solve: a subagent with the keys and explanations stripped answered all 18, with sources and runs on JDK 17.0.11.

| Q | Blind solve | Key | Distractors | Explanations | Verdict | Note |
|---|-------------|-----|-------------|--------------|---------|------|
| run-class-name | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | b and d reproduced on 17.0.11 |
| how-it-executes | a, b | a, b ✅ | c ✅ d ✅ | ✅ | ✅ | note on c already covers source-file mode |
| version-65 | 21 | 21 ✅ | n/a | ✅ | ✅ | S3 |
| ucve-in-production | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | S20 for (c) |
| explain-jdk-jre-jvm | open | checklist ✅ | n/a | ✅ | ✅ | advisory: JEP 220 |
| wora-honest-answer | open | checklist ✅ | n/a | ✅ | ✅ | S37 |
| fee-table-init-order | output | ✅ | n/a | ✅ | ✅ | executed, exact |
| which-reads-initialize | b, d, e | b, d, e ✅ | a ✅ c ✅ | ✅ | ✅ | each variant run in a fresh JVM |
| duplicate-class-on-classpath | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | note b reworded (fix 14) |
| jar-ignores-classpath | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | `-cp` after the JAR also fails (executed) |
| could-not-initialize | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | message executed on 17.0.11 |
| explain-startup-steps | open | checklist ✅ | n/a | ✅ | ✅ | i4 and model reworded (fix 3) |
| slow-after-deploy | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | option and note a reworded (fix 3); advisory: length cue |
| read-print-compilation | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | first three lines are stable across runs |
| latency-spike-recompile | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | note b reworded (fix 8) |
| code-cache-full | a, b (flagged a) | a, b ✅ | c ✅ d ✅ | ✅ | ✅ | option a now "While compilation is stopped…"; note cites S32 (fix 8) |
| faster-startup-choice | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | option and note b reworded (fixes 9, 10) |
| explain-warmup | open | checklist ✅ | n/a | ✅ | ✅ | i1 and model reworded (fix 3) |

## Translations

Translation mode, 2026-10-25. Both canonical files were `verified` before the check. The repository has no commits, so `source_commit` is `null` in both translations and they were compared with the current canonical files (README.md and questions.md as verified above). Canonical changed since then: not determinable without history; the canonical files were not edited during the translation.

Method: `extract_units.py` on all four files; a line-by-line structural comparison (same order of headings, paragraphs, list items, table rows and footnote definitions, and the same footnote references on every line); a byte comparison of every code block; a comparison of the Mermaid blocks with labels stripped (same nodes and edges); a sentence-by-sentence back-translation against the canonical text, checking quantifiers, modality, negation, numbers, versions and caveats; a scripted per-line count of scope and modality words (usually/typically, always, only, can/may, negation) against their Russian equivalents, every hit reviewed by hand (all were false positives such as "not entrant"); and `check_questions.mjs`, which compares option keys, ✅/❌ marks, checklist ids and stem code of the translation with the canonical file (0 errors).

### ru: README.ru.md

- Translated from: current README.md (`source_commit: null`). Canonical changed since then: no (see above).
- Structure: 324 units in both files; 443 non-blank body lines in both, matching line by line in kind and footnote references; 27 code blocks in both, the 22 non-Mermaid blocks byte-identical (no code comments were translated); 5 Mermaid diagrams with the same nodes and edges and translated labels, all 5 render (`check_mermaid.py`); 57 footnotes, the same ids and URLs, none undefined or unused.
- Layer headings keep the `Junior:` / `Middle:` / `Senior:` prefixes, and the level groups under "На собеседовании" and "Проверьте себя" stay `### Junior` / `### Middle` / `### Senior`, which the site turns into badges.
- Footnote link texts are kept in English: they are the titles of the English sources.

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| 1 | README.ru.md:434 | ✏️ DRIFT (fixed) | after each deploy or scale-out | после каждого деплоя или масштабирования ("or scaling") | "scaling" also covers vertical scaling; fixed to "горизонтального масштабирования" |
| 2 | README.ru.md:499 | ✏️ DRIFT (fixed) | The table suggests an order of trying | Из таблицы следует порядок ("From the table follows the order") | stronger than "suggests"; fixed to "Таблица подсказывает порядок" |

After the fixes, every sentence back-translates to the canonical meaning: ✅ FAITHFUL. Blocking findings: 0.

### ru: questions.ru.md

- Translated from: current questions.md (`source_commit: null`). Canonical changed since then: no (see above).
- Structure: the same 18 ids in the same order; the same option keys and order, ✅/❌ marks and checklist ids (validator: 0 errors); no `yaml` blocks; 325 non-blank body lines in both (canonical without its `yaml` blocks), matching line by line in kind and footnote references; the 8 code blocks byte-identical; 45 footnotes, the same ids and URLs.
- Every distractor was re-read against its explanation to confirm it is exactly as wrong as in the canonical file, and every keyed option exactly as right; none changed meaning.

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| 1 | questions.ru.md:226 (`duplicate-class-on-classpath` c) | ✏️ DRIFT (fixed, stylistic) | the copy in the later JAR is never looked at | копию в следующем JAR никто даже не смотрит ("nobody even looks at") | colloquial agent; fixed to "копия в следующем JAR вообще не просматривается" |
| 2 | questions.ru.md:253 (`jar-ignores-classpath` d) | ✏️ DRIFT (fixed, stylistic) | from the class path as well as the module path | как из module path, так и из class path | order swapped, emphasis shifted; fixed to "из class path, а также из module path" |

After the fixes: ✅ FAITHFUL. Blocking findings: 0.

### Terminology (ru)

There is no `docs/glossary/ru.md` and no official Russian edition of the JVMS, the JLS or the JDK tool documentation (a search for an official localized source, such as Russian vendor documentation, found none). The translation uses the Russian terms common in Russian-language Java literature, kept consistent within both files, with the English term in parentheses at first use. Proposed glossary entries:

- class file → class-файл (as in `themes.md`); bytecode → байт-код; launcher → лаунчер (as in `themes.md`); runtime → среда выполнения
- loading / linking / initialization → загрузка / связывание / инициализация; verification / preparation / resolution → верификация / подготовка / разрешение
- class loader → загрузчик классов; bootstrap / platform / system (application) class loader → загрузчик классов bootstrap / платформенный / системный (загрузчик приложения); delegation model → модель делегирования
- constant variable → константная переменная; constant expression → константное выражение; static initializer → статический инициализатор
- class path, module path, made not entrant, uncommon trap → kept in English (they are option names or log text)
- tiered compilation → многоуровневая компиляция; deoptimization → деоптимизация; on-stack replacement → замена на стеке (OSR); code cache → кэш кода; warm-up → прогрев; training run → тренировочный запуск
- class data sharing → совместное использование данных классов (CDS); AOT cache → AOT-кэш; closed-world assumption → предположение о замкнутом мире
- logs → журналы; Model answer → Образец ответа; Your answer covered → В вашем ответе было

### Advisories (translations)

- The fintech terms "мерчант" and "фрод" (`latency-spike-recompile`) are industry jargon rather than literary Russian; they match how Russian fintech teams speak, but a glossary decision would make this explicit.
- The canonical advisories above (for example the literal `CodeCache is full.` text in the `code-cache-full` stem and in the senior interview question) apply to the translations too, since they carry the same text.

## Sources consulted

All accessed 2026-10-25. Tier 1 unless noted.

1. S1 [JVMS SE 21 §1.2](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-1.html#jvms-1.2)
2. S2 [JVMS SE 21 Ch. 2 intro and §2.13](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html#jvms-2.13)
3. S3 [JVMS SE 21 §4.1, Table 4.1-A](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html#jvms-4.1)
4. S4 [JVMS SE 25 §4.1](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-4.html#jvms-4.1)
5. S5 [JVMS SE 21 Ch. 5: intro, §5.2, §5.3, §5.4](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html)
6. S6 [JLS SE 21 §4.12.4](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4)
7. S7 [JLS SE 21 §12.4, §12.4.1, §12.4.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.4)
8. S8 [JLS SE 21 §15.29](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.29)
9. S9 [javac (JDK 21)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html)
10. S10 [java (JDK 21)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html)
11. S11 [javap (JDK 21)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javap.html)
12. S12 [jlink (JDK 21)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jlink.html)
13. S13 [jcmd (JDK 21)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html)
14. S14 [JDK 21 Tool Specifications index](https://docs.oracle.com/en/java/javase/21/docs/specs/man/index.html)
15. S15 [ClassLoader (SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ClassLoader.html)
16. S16 [ClassNotFoundException](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ClassNotFoundException.html)
17. S17 [NoClassDefFoundError](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/NoClassDefFoundError.html)
18. S18 [ExceptionInInitializerError](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ExceptionInInitializerError.html)
19. S19 [UnsupportedClassVersionError](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/UnsupportedClassVersionError.html)
20. S20 [OutOfMemoryError](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/OutOfMemoryError.html)
21. S21 [Java SE 8 Documentation index (JDK and JRE)](https://docs.oracle.com/javase/8/docs/index.html)
22. S22 [Setting the Class Path (JDK 8), Specification Order](https://docs.oracle.com/javase/8/docs/technotes/tools/windows/classpath.html)
23. S23 [HotSpot VM Guide (21): Performance Enhancements](https://docs.oracle.com/en/java/javase/21/vm/java-hotspot-virtual-machine-performance-enhancements.html)
24. S24 [HotSpot VM Guide (21): Class Data Sharing](https://docs.oracle.com/en/java/javase/21/vm/class-data-sharing.html)
25. S25 [HotSpot VM Guide (21): JVM Technology Overview](https://docs.oracle.com/en/java/javase/21/vm/java-virtual-machine-technology-overview.html)
26. S26 [HotSpot Glossary of Terms](https://openjdk.org/groups/hotspot/docs/HotSpotGlossary.html)
27. S27 [jdk17u `compilationPolicy.hpp`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/compiler/compilationPolicy.hpp)
28. S28 [jdk17u `compileTask.cpp`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/compiler/compileTask.cpp)
29. S29 [jdk17u `nmethod.hpp`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/code/nmethod.hpp)
30. S30 [jdk17u `codeCache.cpp`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/code/codeCache.cpp)
31. S31 [jdk17u `compileBroker.cpp`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/compiler/compileBroker.cpp)
32. S32 [jdk17u `sweeper.cpp`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/sweeper.cpp)
33. S33 [JDK-8048190 (OpenJDK bug tracker)](https://bugs.openjdk.org/browse/JDK-8048190)
34. S34 [JEP 220](https://openjdk.org/jeps/220)
35. S35 [JEP 330](https://openjdk.org/jeps/330)
36. S36 [JEP 350](https://openjdk.org/jeps/350)
37. S37 [JEP 400](https://openjdk.org/jeps/400)
38. S38 [JEP 458](https://openjdk.org/jeps/458)
39. S39 [JEP 483](https://openjdk.org/jeps/483)
40. S40 [JEP 512](https://openjdk.org/jeps/512)
41. S41 [JEP 514](https://openjdk.org/jeps/514)
42. S42 [JEP 515](https://openjdk.org/jeps/515)
43. S43 [GraalVM Native Image](https://www.graalvm.org/latest/reference-manual/native-image/) (vendor documentation for its own product)
