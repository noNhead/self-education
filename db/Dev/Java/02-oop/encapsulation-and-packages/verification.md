---
id: java.oop.encapsulation-and-packages
checked_at: 2026-10-27
checked_by: verify-content (claude-opus-5-5)
result: pass
files:
  - path: README.md
    revision: "uncommitted (repository has no commits yet)"
    status: draft -> verified
  - path: questions.md
    revision: "uncommitted (repository has no commits yet)"
    status: draft -> verified
  - path: README.ru.md
    revision: "uncommitted (repository has no commits yet); source_commit: null"
    status: draft -> verified
  - path: questions.ru.md
    revision: "uncommitted (repository has no commits yet); source_commit: null"
    status: draft -> verified
counts:
  claims: 142
  verified: 142
  blocking: 0
  advisories: 6
  code_blocks: 50
  questions: 18
---

# Verification ledger: Encapsulation, packages and access modifiers

## Summary

- Result: **PASS** (Fix mode: the 21 blocking findings of the first pass were fixed and the changed text re-verified in this run).
- Checked: 142 claim rows in README.md (every unit of `extract_units.py`, 322 units, was reviewed; table cells, diagram nodes and edges, code comments and log samples included); 18 questions (key, every option, every explanation); 50 code blocks (36 in README.md, 14 non-yaml blocks in questions.md); 2 translations (ru), see "Translations".
- Blocking findings: 0 (21 found and fixed, listed below). Advisories: 6.
- No wrong answer key: an independent blind solve (a subagent given only the stems and options, keys and explanations stripped) matched all 16 graded keys, with sources and its own JDK 17 runs; its four concerns were fixed (rows 17–21).
- Every runnable block ran on Temurin 17.0.11 and its output matched exactly. Snippets (multi-file projects, module projects, shell sessions) were also run as described, and their outputs match the text.
- Not checked / residual risk:
  - JDK 25 (`import module`, JEP 511) and JDK 26 (JEP 500 final-field mutation warnings) were checked against the JEPs only: only JDK 17 is installed.
  - The JDK 11 warning text in question `jdk17-startup-failure` follows the form given in JEP 261 ("WARNING: An illegal reflective access operation has occurred …"); no JDK 11 was available to print it. The library name in it is fictitious.
  - The class path search order rests on the JDK 8 "Setting the Class Path" page (the JDK 21 `java` page does not state it) plus execution on JDK 17.
  - The `ResolutionException` text names the two modules in an order that can differ between runs (the blind solver got the reverse order); the question now says so.

## Blocking findings

None.

## Fixed in this run

First-pass findings and the edits that resolved them. Locations are before the fix.

| # | Location | First-pass verdict | Claim (as written) | What is actually true | Evidence | Fix applied |
|---|----------|---------|--------------------|-----------------------|----------|---------------|
| 1 | README.md (interface bullet) | 🕓 UNSCOPED / ❓ | "interface methods may be `private` since Java 9" | JLS 21 §9.4 allows `private` interface methods; the "since Java 9" date had no opened source | [S4 §9.4](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.4) | "an interface method may be declared `private`" (date removed) |
| 2 | README.md (packages) | ✏️ IMPRECISE | "The first line of a source file declares the package" | Comments may precede it; the package declaration comes before imports and types | [S2 §7.3](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.3) | "The package declaration at the top of a source file names its package" |
| 3 | README.md (packages) | ❓ UNVERIFIED | "Types in an unnamed package cannot be imported from a named package, so real projects always declare one" | §7.5.1 forbids importing them; the "so real projects always…" part is unsourced | [S2 §7.5.1](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.5.1) | "Types in an unnamed package cannot be imported." |
| 4 | README.md (protected bullet) | ✏️ IMPRECISE | "a subclass can use an inherited `protected` member only through references of its own type" | §6.6.2.1 restricts access to protected **instance** fields and methods by qualifying type | [S1 §6.6.2.1](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.6.2) | "…can access a `protected` instance field or method only through references of its own type or a subtype" |
| 5 | README.md (getters) | ✏️ IMPRECISE | "A private field with a public getter and setter is barely more encapsulated than a public field" | True only for a setter that assigns without checks | [S9](https://docs.oracle.com/javase/tutorial/java/concepts/object.html) (methods can reject invalid values) | "A `private` field with a public setter that assigns whatever it is given protects nothing…" |
| 6 | README.md (nests) | ❓ UNVERIFIED | bridge methods "appear in stack traces of older code" | No source; JEP 181 says bridges broaden private access to the package and subvert encapsulation | [S23](https://openjdk.org/jeps/181) | Removed; sentence now follows JEP 181 |
| 7 | README.md (nests) | 🕓 UNSCOPED | "Since Java 11, classes compiled from one top-level class form a nest" | Only class files compiled for 11+ use nestmates; `--release 10` still generates `access$000` (executed) | [S23](https://openjdk.org/jeps/181); execution | "Since Java 11, `javac` compiles a top-level class and its nested classes into one nest" |
| 8 | README.md (IllegalAccessError) | 💬 OPINION | "In a real service this shows up … when two libraries were compiled against different versions of a third one" | Presented as typical without source | [S16](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/IllegalAccessError.html): "can only occur at run time if the definition of a class has incompatibly changed" | Rewritten around the API doc statement |
| 9 | README.md (strong encapsulation) | ✏️ IMPRECISE | "internal packages (`sun.*`, most of `com.sun.*` and `jdk.*`, and the non-public members of `java.*`)" | JEP 403: all `sun.*`, most `com.sun.*`, `jdk.*`, `org.*`; *some* non-public elements of `java.*` | [S27](https://openjdk.org/jeps/403) Motivation | Wording follows JEP 403 |
| 10 | README.md (DeepReflection facts) | ✏️ IMPRECISE | "`setAccessible` always succeeds when the declaring class is in an unnamed or open module" | The API adds a security manager check | [S14 setAccessible](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/AccessibleObject.html#setAccessible(boolean)) | "(if a security manager is installed, it is asked first)" |
| 11 | README.md (DeepReflection facts) | 💬 OPINION | "Access modifiers protect the design from mistakes; … not a security boundary" | Judgement | n/a | "On the class path, access modifiers stop code that uses the class normally, not code that uses deep reflection." |
| 12 | README.md (fix steps, `--add-opens` comment, design list, service paragraph) | 💬 OPINION | "deserves a comment naming the library…", "Opening later costs nothing", "Prefer `opens p to framework`", "the module system adds little enforcement" | Unattributed recommendations / unsupported claims | [S27](https://openjdk.org/jeps/403), [S8](https://docs.oracle.com/javase/tutorial/java/javaOO/accesscontrol.html), [S5 §13.4.7](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.7), [S2 §7.7](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.7) | Attributed to JEP 403, the Tutorials and the JLS, or restated as facts |
| 13 | README.md (split packages) | ❓ UNVERIFIED | "the class path is searched in order, so the first JAR that has the class wins" | Needed a source | [S30 Specification Order](https://docs.oracle.com/javase/8/docs/technotes/tools/windows/classpath.html); execution | Cited; wording follows the source |
| 14 | README.md (modules) | ✏️ IMPRECISE | "Every module implicitly depends on `java.base`" | `java.base` itself has no dependences; others depend on it, implicitly if not declared | [S2 §7.7.1](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.7.1) | "Every module except `java.base` itself depends on `java.base`, implicitly if its declaration does not say so." |
| 15 | README.md (file names) | ✏️ IMPRECISE | "A `public` top-level class must be in a file named after it" | The JLS lets a file-based host enforce it; it is a `javac` rule, not a language absolute | [S2 §7.6](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.6); execution | "With `javac`, a `public` top-level class must be…" |
| 16 | README.md (TL;DR, invariant, Money) | ✏️ IMPRECISE | "A package is a namespace that mirrors a directory tree"; "breaks already compiled callers"; "the only way to change it is `withdraw`"; "the only way to create a `Money` is the factory method" | Directory layout is a `javac` expectation (§7.2: host-defined); reducing access "may break"; the constructor and the class itself are exceptions | [S2 §7.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.2), [S11](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#arrangement-of-source-code), [S5 §13.4.7](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.7) | Scoped: "`javac` expects…", "can break", "after the constructor … for other code", "code outside `Money`" |
| 17 | questions.md `guard-the-balance` | ✏️ IMPRECISE (blind solve) | stem: "Which change guarantees that no other class can make `balanceCents` negative" | `withdraw(Long.MIN_VALUE)` passed the old check and overflowed (blind solver's run); deep reflection can still bypass `private` | Execution; [S14](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/AccessibleObject.html#setAccessible(boolean)) | Added `cents <= 0` check to the code; stem now "makes sure that other classes can change `balanceCents` only through `withdraw` and its checks"; note on deep reflection in (a) |
| 18 | questions.md `test-package-private` (d) | ✏️ IMPRECISE (blind solve) | note implied a public test class does not work | It works; only the stated reason is false | [S32](https://docs.junit.org/current/writing-tests/test-classes-and-methods.html) | "A `public` test class … would also work, but the reason given is false…" |
| 19 | questions.md `serializer-needs-opens` (d) | ✏️ IMPRECISE (blind solve) | "For a public member, `setAccessible` needs the package to be exported" | The declaring class must be public too | [S14](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/AccessibleObject.html#setAccessible(boolean)); execution | "…needs the class to be public and its package exported…" |
| 20 | questions.md `jdeps-sees-nothing` (a), `split-package-startup` (a) | ✏️ IMPRECISE (blind solve) | incomplete explanation; error message order | `java.util` is exported, so the failure is deep reflection on non-public members; the module order in the message can differ | [S13](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jdeps.html), [S14](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/AccessibleObject.html#setAccessible(boolean)); blind solver's run | Explanations extended |
| 21 | questions.md `jdk17-startup-failure` (c) | ✏️ IMPRECISE | "Exporting grants access to public members only" | §7.7 grants public and protected members; `setAccessible` reaches only protected **static** members via subclassing; protected instance members need an open package | [S2 §7.7](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.7), [S14](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/AccessibleObject.html#setAccessible(boolean)) | "An export does not let `setAccessible` reach a protected instance method in another module…" |

Also fixed in questions.md: `guard-the-balance` (b) now cites JLS §4.12.4 and the exact JDK 17 error; `illegal-access-after-upgrade` (b) and (c) cite `IllegalAccessException` and JEP 261 "Breaking encapsulation"; `wallet-private-access` scoped to "compiled for Java 11 or later"; an unused footnote (`jls-7-7-1`) was removed.

## Advisories

- `README.md` "Why it matters" and "In interviews" contain framing statements about who uses what; they are not cited and are not factual claims about Java.
- `README.md` (split packages): the startup command uses a class directory named `classes`; the verification run used `cpout`. Same command otherwise.
- `questions.md` `guard-the-balance`: option (a) is slightly longer than the others (length cue).
- `questions.md` `design-library-surface` model answer contains design judgement ("interfaces and value types"); acceptable in an open interview item, but it is opinion.
- The access table in `README.md` is adapted from the Java Tutorials, written for JDK 8; the JLS 21 rules (§6.6.1) agree with it, and the module dimension is covered separately.
- `docs/glossary/ru.md`: 26 rows were added for this topic (see "Terminology (ru)").

## Claims: README.md

Source keys (S1–S34) are listed under "Sources consulted". All accessed 2026-10-26/27. Line numbers refer to the final file.

| ID | Line | Claim | Risk | Verdict | Evidence |
|----|------|-------|------|---------|----------|
| C001 | 136 | Encapsulation = hiding state, interaction only through methods, so the object can reject bad changes | low | ✅ VERIFIED | S9: "Hiding internal state and requiring all interaction … through an object's methods is known as data encapsulation" |
| C002 | 137 | Four access levels with the stated scopes | med | ✅ VERIFIED | S1 §6.6.1; S8 table |
| C003 | 138 | A package is a namespace; `javac` expects directories to mirror package names | med | ✅ VERIFIED | S2 ch7 intro ("own set of names"); S11 "Arrangement of Source Code" |
| C004 | 138 | `import` only gives a short name; subpackages get no special access | med | ✅ VERIFIED | S2 §7.5, §7.1 ("no special access relationship") |
| C005 | 139 | The JVM checks access again at linking; reduced access can break compiled callers with `IllegalAccessError` | high | ✅ VERIFIED | S7 §5.4.4; S5 §13.4.7; execution (B18–B21) |
| C006 | 140 | Across modules, public types are reachable only in exported packages; deep reflection only in opened ones | high | ✅ VERIFIED | S2 §7.7, §7.7.2 |
| C007 | 141 | Since JDK 17 internals are strongly encapsulated except critical APIs; `--illegal-access` no longer works; reflection fails with `InaccessibleObjectException` unless opened | high | ✅ VERIFIED | S27 Summary, Description; S14 |
| C008 | 147 | Tutorials' definition of data encapsulation; bicycle with 6 gears can reject <1 or >6 | low | ✅ VERIFIED | S9 |
| C009 | 149 | Definition of invariant (lesson terminology); field private, so after the constructor other code changes it only through `withdraw` | low | ✅ VERIFIED | Definition; S1 §6.6.1 |
| C010 | 151–196 | `Bank.java` prints `rejected: insufficient funds` / `7500` | high | ✅ VERIFIED | Execution B01 (exact) |
| C011 | 198–205 | `account.balanceCents = -500;` does not compile; exact JDK 17 error at line 35 | high | ✅ VERIFIED | S1 §6.6.1 (private: body of top-level class); execution |
| C012 | 207 | Other classes cannot skip the check | low | ✅ VERIFIED | S1 §6.6.1 |
| C013 | 211 | An access modifier on a member decides which code can use it; no modifier = package access ("package-private") | med | ✅ VERIFIED | S1 §6.6.1 ("implicitly has package access"); S8 ("package-private") |
| C014 | 213–218 | Access table (4 rows × 4 columns) | high | ✅ VERIFIED | S8 "Access Levels" table: public YYYY, protected YYYN, no modifier YYNN, private YNNN |
| C015 | 220 | Columns Class / Package / Subclass (outside the package) / World | low | ✅ VERIFIED | S8: "third column indicates whether subclasses … declared outside this package" |
| C016 | 222 | `private`: body of the top-level class; other instances and nested classes share it | high | ✅ VERIFIED | S1 §6.6.1; execution (Money, Wallet) |
| C017 | 223 | `protected` includes the package; outside, instance access only via own type or subtype | high | ✅ VERIFIED | S1 §6.6.1, §6.6.2.1 |
| C018 | 224 | Package-access methods are not inherited by subclasses in another package and cannot be called with `super` | med | ✅ VERIFIED | S1 Example 6.6-4 ("not accessible to or inherited by a subclass declared outside this package"; `super.move` compile-time error) |
| C019 | 226 | Top-level classes: only `public` or package access; javac message "modifier private not allowed here" | med | ✅ VERIFIED | S2 §7.6 ("compile-time error if … protected, private, or static"); execution |
| C020 | 228 | Interface members without modifier implicitly public; fields implicitly public static final; interface methods may be private | med | ✅ VERIFIED | S1 §6.6.1; S4 §9.3, §9.4 |
| C021 | 229 | Default constructor has the class's access, or package access | med | ✅ VERIFIED | S3 §8.8.9 |
| C022 | 231 | Tutorials: most restrictive level, `private` unless good reason; avoid public fields except constants | low | ✅ VERIFIED | S8 "Tips on Choosing an Access Level" |
| C023 | 235 | Package gives its own namespace; `com.bank.payments.Payment` ≠ `com.shop.Payment` | low | ✅ VERIFIED | S2 ch7 intro; §7.1 (different fully qualified names) |
| C024 | 235 | Package declaration at top; no declaration = unnamed package, for small or temporary programs | med | ✅ VERIFIED | S2 §7.3, §7.4.2 |
| C025 | 235 | Unnamed-package types cannot be imported | med | ✅ VERIFIED | S2 §7.5.1 ("must be either a member of a named package…") |
| C026 | 237 | Reversed-domain convention; `java` prefix reserved | med | ✅ VERIFIED | S1 §6.1 |
| C027 | 239–245 | Import lets you use the simple name; single-type vs on-demand (snippet comments) | low | ✅ VERIFIED | S2 §7.5, §7.5.1, §7.5.2 |
| C028 | 249 | Import is a name shorthand only in its file; importing an inaccessible class is an error | med | ✅ VERIFIED | S2 §7.5 (scope "only within the compilation unit"), §7.5.1 |
| C029 | 250 | `java.lang` imported implicitly | low | ✅ VERIFIED | S2 §7.3 |
| C030 | 251 | Two single-type imports with the same simple name = compile error | med | ✅ VERIFIED | S2 §7.5.1; execution ("a type with the same simple name is already defined…") |
| C031 | 255 | `javac` expects directories to mirror packages; `com/bank/payments`, `com\bank\payments` on Windows | low | ✅ VERIFIED | S11 Arrangement of Source Code |
| C032 | 255 | With `javac`, a public class must be in a file named after it; exact message; JLS allows a file-based host to enforce it | med | ✅ VERIFIED | S2 §7.6; execution |
| C033 | 257–295 | The three project files; `FeeCalculator` usable only from its package | med | ✅ VERIFIED | S1 §6.6.1; execution |
| C034 | 297 | `javac -d` writes classes into package subdirectories; run with the root on the class path and the FQN | med | ✅ VERIFIED | S11 `-d`; S12 `--class-path`; execution |
| C035 | 300–313 | Commands and output (three class files, `50500`) | high | ✅ VERIFIED | Execution (exact) |
| C036 | 317 | `java -cp out/com/bank/app Main` → `NoClassDefFoundError … (wrong name: Main)` | high | ✅ VERIFIED | Execution |
| C037 | 318 | Using `FeeCalculator` from `com.bank.app`: exact compile error | high | ✅ VERIFIED | Execution; S1 §6.6.1 |
| C038 | 322 | Static import of one member / all static members (fields, methods, nested types) | med | ✅ VERIFIED | S2 §7.5.3, §7.5.4 |
| C039 | 324–345 | `Retry.java` prints `2000` / `100` | high | ✅ VERIFIED | Execution B10 (exact) |
| C040 | 347 | Oracle guide: "very sparingly"; frequent access to one or two classes; overuse hides origin; importing all members particularly harmful | low | ✅ VERIFIED | S10 |
| C041 | 347 | JUnit examples statically import single assertion methods such as `assertEquals` | low | ✅ VERIFIED | S32 code examples (`import static org.junit.jupiter.api.Assertions.assertEquals;`) |
| C042 | 351 | A setter assigning any value protects nothing; protection comes from checking methods, like the tutorial's gear method | low | ✅ VERIFIED | S9 |
| C043 | 353 | Fowler, Tell Don't Ask: tell, don't ask; move behaviour to the data | low | ✅ VERIFIED | S33 |
| C044 | 353 | Fowler: "little more than bags of getters and setters" = anemic domain model; a procedural design | low | ✅ VERIFIED | S34 |
| C045 | 355 | Returning an internal list lets callers change it; `unmodifiableList` returns a read-only view; modifications throw `UnsupportedOperationException` | med | ✅ VERIFIED | S22; execution |
| C046 | 357–396 | `Statement.java` prints `2` / `read-only view` | high | ✅ VERIFIED | Execution B12 (exact) |
| C047 | 398 | The view "reads through" to the internal list | med | ✅ VERIFIED | S22 ("Query operations … read through") |
| C048 | 404 | JLS purpose of access control; `PointVec` "not public and not part of the public interface" | low | ✅ VERIFIED | S1 §6.6, Example 6.6-1 |
| C049 | 406 | `FeeCalculator` can change without breaking outside code; making it public adds it to the public interface | low | ✅ VERIFIED | S1 §6.6.1, Example 6.6-1 |
| C050 | 410 | Package hierarchy has no significance for access (`oliver.twist`); helpers in `.internal` must be public; without modules a naming convention | high | ✅ VERIFIED | S2 §7.1 |
| C051 | 411 | `javac` accepts several directories each structured by package | med | ✅ VERIFIED | S11 ("split the code into separate directories … aggregate list") |
| C052 | 411 | Maven: tests in `src/test/java`, sources in `src/main/java` | low | ✅ VERIFIED | S31 table |
| C053 | 411 | JUnit recommends omitting `public` unless technical reason; only forbids `private` | low | ✅ VERIFIED | S32 "Class and method visibility" |
| C054 | 415 | `greaterThan` reads `other.cents`; nested `Formatter` reads `cents`; private constructor: outside code uses the factory | med | ✅ VERIFIED | S1 §6.6.1; execution |
| C055 | 417–453 | `Money.java` prints `true` / `10.50` | high | ✅ VERIFIED | Execution B14 (exact) |
| C056 | 455 | Since Java 11 javac compiles a top-level class and its nested classes into a nest; NestMembers / NestHost; JVM allows private access within a nest | high | ✅ VERIFIED | S23; S7 §5.4.4 (nestmate test); execution (javap) |
| C057 | 458–469 | `javap -v` greps and their output | high | ✅ VERIFIED | Execution (content identical; javap prints CRLF on Windows) |
| C058 | 471 | Before nests, compilers generated package-private bridges that broaden private access; JEP 181: they subvert encapsulation | med | ✅ VERIFIED | S23 Motivation |
| C059 | 471 | `--release 10` adds `static long access$000(Money)`; compiled for 17 it is absent | high | ✅ VERIFIED | Execution (`javap -p` both) |
| C060 | 475 | Accessibility is a static, compile-time property; the JVM re-checks at resolution and throws `IllegalAccessError` | high | ✅ VERIFIED | S1 §6.6; S7 §5.4.4 |
| C061 | 477 | JLS quote "may break compatibility with pre-existing binaries, causing a linkage error"; not recommended for widely distributed classes | med | ✅ VERIFIED | S5 §13.4.7 |
| C062 | 479–509 | FeeTable/Checkout: `500`, then exact `IllegalAccessError` after recompiling only the library | high | ✅ VERIFIED | Execution B18–B21 (exact) |
| C063 | 511 | API doc: normally caught by the compiler; only at run time if a class changed incompatibly | med | ✅ VERIFIED | S16 |
| C064 | 511 | Recompiling `Checkout` turns it into a compile-time error | med | ✅ VERIFIED | Execution ("feeCents(long) has private access in FeeTable") |
| C065 | 513 | Run-time package = package name + defining loader; package access requires same run-time package | high | ✅ VERIFIED | S7 §5.3, §5.4.4 |
| C066 | 515 | Overriding must provide at least as much access; protected limited to implementation code | med | ✅ VERIFIED | S3 §8.4.8.3; S1 §6.6.2 |
| C067 | 519 | Packages alone cannot hide public types from other packages; Java 9 modules; unexported packages only usable inside the module | high | ✅ VERIFIED | S2 ch7 intro, §7.1; S25 (Release 9) |
| C068 | 523 | `requires` = dependence, module reads it | med | ✅ VERIFIED | S2 §7.7.1 ("its result specifies the modules that are read") |
| C069 | 524 | `requires transitive` | med | ✅ VERIFIED | S2 §7.7.1 |
| C070 | 525 | `requires static`: mandatory at compile time, optional at run time | med | ✅ VERIFIED | S2 §7.7.1 |
| C071 | 526 | `exports`: public/protected types and members, compile and run time | high | ✅ VERIFIED | S2 §7.7.2 |
| C072 | 527 | `exports p to m`: qualified | med | ✅ VERIFIED | S2 §7.7.2 ("friends") |
| C073 | 528 | `opens`: deep reflection on all types and members, run time only | high | ✅ VERIFIED | S2 §7.7.2 |
| C074 | 529 | `open module`: every package open for deep reflection | med | ✅ VERIFIED | S2 §7.7 |
| C075 | 530 | `uses`/`provides` with `ServiceLoader` | low | ✅ VERIFIED | S2 §7.7.3, §7.7.4 |
| C076 | 532 | Every module except `java.base` depends on `java.base`, implicitly if not declared | med | ✅ VERIFIED | S2 §7.7.1 |
| C077 | 532 | JEP 261: `public` no longer guarantees accessibility everywhere | med | ✅ VERIFIED | S25 Risks and Assumptions |
| C078 | 534–545 | Diagram: requires edge; exported package reachable at compile and run time; non-exported package not, even public types | med | ✅ VERIFIED | S2 §7.7, §7.7.2; execution |
| C079 | 549–561 | The two module declarations | low | ✅ VERIFIED | Execution (compiled) |
| C080 | 563–571 | Exact `javac` error for importing the non-exported package | high | ✅ VERIFIED | Execution |
| C081 | 573 | Same sources on the class path compile and run | med | ✅ VERIFIED | Execution (prints 500) |
| C082 | 573 | `--describe-module` prints `exports com.bank.payments` and `contains com.bank.payments.internal` | med | ✅ VERIFIED | S12; execution |
| C083 | 575 | Class path code is in an unnamed module that reads every module and exports and opens all its packages | high | ✅ VERIFIED | S2 §7.7.5; S18 |
| C084 | 575 | A JAR without `module-info.class` on the module path = automatic module; name from `Automatic-Module-Name` or file name; `foo-bar-1.2.3-SNAPSHOT.jar` → `foo.bar` | high | ✅ VERIFIED | S20 (example verbatim) |
| C085 | 577 | Java 25 `import module M;` imports all exported packages, in any source file | high | ✅ VERIFIED | S29 (Release 25; "does not require the importing code to be in a module") |
| C086 | 583 | JEP 403's list of internal elements | high | ✅ VERIFIED | S27 Motivation |
| C087 | 583 | Strong encapsulation definition, compile and run time, including reflection | high | ✅ VERIFIED | S27 Motivation |
| C088 | 585–590 | Timeline: JDK 9 compile-time encapsulation (JEP 260), relaxed run time default permit; JDK 16 deny default (JEP 396); JDK 17 option without effect, `--add-opens`/`Add-Opens` remain | high | ✅ VERIFIED | S24 Summary; S26 Summary; S27 Description ("permit … default from JDK 9 through JDK 15", "deny … default in JDK 16") |
| C089 | 592 | 9–15: class path reflection into JDK 8 internals with a warning on first access; 16 deny; 17 obsolete, any value only warns | high | ✅ VERIFIED | S27 Description |
| C090 | 594–596 | Exact JDK 17 warning for `--illegal-access=permit` | high | ✅ VERIFIED | Execution |
| C091 | 598 | Critical internal APIs; `sun.misc`/`sun.reflect` exported and open from `jdk.unsupported` | high | ✅ VERIFIED | S27 Description |
| C092 | 600 | JDK 11-era code can fail on 17; first example: frameworks using protected `defineClass` | med | ✅ VERIFIED | S27 Risks and Assumptions |
| C093 | 606–609 | Table: `IllegalAccessError` from the JVM at linking (class or member), typical cause; `InaccessibleObjectException` from `setAccessible` | high | ✅ VERIFIED | S7 §5.4.4; S16; S14; S15; execution (both) |
| C094 | 613–647 | `DeepReflection.java` output on JDK 17 (module number varies; trace shortened) | high | ✅ VERIFIED | Execution B28 (first three lines exact; two runs gave different `@` numbers) |
| C095 | 651 | `setAccessible` always succeeds for unnamed/open modules (security manager first); own private field set to -1 | high | ✅ VERIFIED | S14; execution |
| C096 | 652 | `trySetAccessible()` returns false instead of throwing | med | ✅ VERIFIED | S14 trySetAccessible; execution |
| C097 | 653 | Reading of the message | low | ✅ VERIFIED | S25 `--add-opens` semantics |
| C098 | 655 | With `--add-opens java.base/java.lang=ALL-UNNAMED` it prints `trySetAccessible: true`, `JDK class: opened` | high | ✅ VERIFIED | Execution; S12; S25 |
| C099 | 659 | Order recommended by JEP 403 (update, jdeps, then open) | med | ✅ VERIFIED | S27 Risks ("Use the jdeps tool…", "update to the latest versions"), Description (`--add-opens` still possible) |
| C100 | 661 | Many maintainers migrated; replacement `MethodHandles.Lookup::defineClass` since JDK 9 | med | ✅ VERIFIED | S27 Motivation, Risks |
| C101 | 662 | `jdeps --jdk-internals` finds class-level dependences on JDK internal APIs and suggests replacements | med | ✅ VERIFIED | S13; execution (Suggested Replacement column) |
| C102 | 664–667 | jdeps excerpt for `Internal.class` | high | ✅ VERIFIED | Execution (exact lines) |
| C103 | 669 | jdeps analyzes class-file dependences; prints nothing for `DeepReflection.class` | high | ✅ VERIFIED | S13 Description; execution (no output, exit 0) |
| C104 | 670 | `--add-opens` to one module or `ALL-UNNAMED`; `--add-exports` at compile and run time; `Add-Opens`/`Add-Exports` = `ALL-UNNAMED`, only in the main executable JAR | high | ✅ VERIFIED | S12; S25 "Breaking encapsulation", "Packaging"; execution (`java -jar` works, `java -cp app.jar` fails) |
| C105 | 672–676 | Manifest snippet | med | ✅ VERIFIED | S25; execution (same attribute with `DeepReflection`) |
| C106 | 678 | JEP 261 warning about these options; JEP 403 recommends updating components or urging maintainers | med | ✅ VERIFIED | S25; S27 Secondary risks |
| C107 | 680–684 | JEP 403's example: exact JDK 17 `IllegalAccessError` after compiling with `--add-exports` | high | ✅ VERIFIED | S27 example; execution (exact; JDK 17 javac without the flag: "package sun.security.util is not visible") |
| C108 | 686 | Running with the same flag removes the error | med | ✅ VERIFIED | Execution (prints the permission tuple) |
| C109 | 690 | Frameworks reflecting into private fields need `open` module, `opens`, or `--add-opens` | high | ✅ VERIFIED | S25 Risks and Assumptions |
| C110 | 692–694 | Exact JDK 17 error for the JSON module example | high | ✅ VERIFIED | Execution |
| C111 | 696 | Qualified `opens`: deep reflection for that module only, no compile-time access | high | ✅ VERIFIED | S2 §7.7.2 |
| C112 | 698–706 | `opens com.bank.app to com.acme.json;` → prints `{"amountCents":50000}` | high | ✅ VERIFIED | Execution |
| C113 | 706 | `open module` grants deep reflection on all packages to every module | med | ✅ VERIFIED | S2 §7.7 |
| C114 | 708 | `setAccessible` cannot enable writes to static final, record and hidden-class final fields | high | ✅ VERIFIED | S14 |
| C115 | 708 | JDK 26 (JEP 500): warning by default; `--enable-final-field-mutation`; future release throws | high | ✅ VERIFIED | S28 Summary, Description ("default in JDK 26"; "a future JDK release will, by default, throw exceptions") |
| C116 | 712 | Split package definition; class path searched in order | med | ✅ VERIFIED | S30 Specification Order; execution |
| C117 | 712 | Resolution fails when two modules export the same package to a module that reads both | high | ✅ VERIFIED | S19 Resolution |
| C118 | 712 | Package in a named module and on the class path: class path package ignored | high | ✅ VERIFIED | S25 Risks and Assumptions |
| C119 | 714 | The two JARs become automatic modules `acme.strings` and `acme.numbers` | med | ✅ VERIFIED | S20; execution |
| C120 | 714–718 | `javac` error "module app reads package com.acme.util from both…" (one of four) | high | ✅ VERIFIED | Execution (4 errors) |
| C121 | 720–725 | Startup `ResolutionException` text | high | ✅ VERIFIED | Execution (module order can vary, see residual risk) |
| C122 | 727 | Fixes; the same JARs run together on the class path in JDK 17 | med | ✅ VERIFIED | Execution (`x1`) |
| C123 | 731 | Reducing access can break binaries; JLS: released module's author committed to name and API | med | ✅ VERIFIED | S5 §13.4.7; S2 Example 7.7.1-1 text |
| C124 | 733 | Start closed (attributed to the Tutorials and §13.4.7) | low | ✅ VERIFIED | S8; S5 |
| C125 | 734 | Behaviour vs fields: a checking method can keep the invariant; a public field cannot, an unchecking setter does not | low | ✅ VERIFIED | S9; S8 |
| C126 | 735 | Package as unit of hiding enforced by compiler and JVM, not against deep reflection on the class path | med | ✅ VERIFIED | S1 §6.6.1; S7 §5.4.4; S14 |
| C127 | 736 | JLS: `requires transitive` and unqualified `exports` = primary API; qualified exports for friends | med | ✅ VERIFIED | S2 §7.7, §7.7.2 |
| C128 | 736 | `Automatic-Module-Name` fixes the name; otherwise derived from the file name; JLS warns names/exports may change | med | ✅ VERIFIED | S20; S2 §7.7.1 |
| C129 | 737 | Open packages to the framework module only instead of `open module` | low | ✅ VERIFIED | S2 §7.7, §7.7.2 (follows from C111, C113) |
| C130 | 739 | Class-path service: all packages in the unnamed module, exported and opened; boundaries enforced are access modifiers by package | med | ✅ VERIFIED | S2 §7.7.5; S1 §6.6.1; S7 §5.4.4 |
| C131 | 743 | No modifier = package access | med | ✅ VERIFIED | S1 §6.6.1 |
| C132 | 744 | protected = package + subclasses | med | ✅ VERIFIED | S1 §6.6.1; S8 |
| C133 | 745 | private is per top-level class | med | ✅ VERIFIED | S1 §6.6.1; execution |
| C134 | 746 | Subpackages have no access to the parent | med | ✅ VERIFIED | S2 §7.1; execution (subpackage compile error) |
| C135 | 747 | import does not grant access | med | ✅ VERIFIED | S2 §7.5, §7.5.1 |
| C136 | 748 | Setter for every field is not encapsulation | low | ✅ VERIFIED | S9; S34 |
| C137 | 749 | JVM checks at linking; `IllegalAccessError` after reduced access | high | ✅ VERIFIED | S7 §5.4.4; S5 §13.4.7 |
| C138 | 750 | Across modules, public only in exported packages | high | ✅ VERIFIED | S25; S2 §7.7 |
| C139 | 751 | `--illegal-access=permit` ignored with warning on 17 | high | ✅ VERIFIED | S27; S12 Obsolete Java Options; execution |
| C140 | 752 | `setAccessible` fails without open package; cannot make static final or record fields writable | high | ✅ VERIFIED | S14 |
| C141 | 753 | On the class path deep reflection reads and writes private fields | high | ✅ VERIFIED | S14; execution |
| C142 | 801–804 | Further reading descriptions | low | ✅ VERIFIED | S1, S2, S25, S27 |

## Code: README.md

| Block | Lines | Runtime | Command | Result |
|-------|-------|---------|---------|--------|
| B01–B02 | 151–196 | Temurin 17.0.11 | `javac Bank.java && java Bank` (from the extracted block) | ✅ exact |
| B03 | 200–205 | Temurin 17.0.11 | `Bank.java` with line 35 replaced by `account.balanceCents = -500;` | ✅ exact error |
| B04 | 242–245 | n/a | snippet (import lines) | ✅ checked against S2 §7.5 |
| B05–B09 | 260–313 | Temurin 17.0.11 | the three files under `src/`, `javac -d out …`, `find`, `java -cp out com.bank.app.Main` | ✅ exact; also `java -cp out/com/bank/app Main` and the `FeeCalculator` import (both as quoted) |
| B10–B11 | 324–345 | Temurin 17.0.11 | `java Retry` | ✅ exact |
| B12–B13 | 357–396 | Temurin 17.0.11 | `java Statement` | ✅ exact |
| B14–B15 | 417–453 | Temurin 17.0.11 | `java Money` | ✅ exact |
| B16–B17 | 458–469 | Temurin 17.0.11 | `javap -v` greps | ✅ same text; plus `javac --release 10` + `javap -p` for `access$000` |
| B18–B21 | 479–509 | Temurin 17.0.11 | compile both, run, make `feeCents` private, recompile only `FeeTable`, run | ✅ `500`, then exact `IllegalAccessError` |
| B22 | 536–545 | Mermaid | `check_mermaid.py` | ✅ renders |
| B23–B25 | 550–571 | Temurin 17.0.11 | modules `com.bank.payments` (+ `internal.FeeRules`) and `com.bank.app`, multi-module `javac` | ✅ compiles and prints `50500`; importing `internal.FeeRules` gives the exact error; class path variant prints `500`; `--describe-module` as described |
| B26 | 585–590 | Mermaid | `check_mermaid.py` | ✅ renders |
| B27 | 594–596 | Temurin 17.0.11 | `java --illegal-access=permit DeepReflection` | ✅ exact warning |
| B28–B29 | 613–647 | Temurin 17.0.11 | `java DeepReflection`; with `--add-opens java.base/java.lang=ALL-UNNAMED`; with `--add-exports java.base/java.lang=ALL-UNNAMED` | ✅ exact (the `@` number differs between runs, as the text says); `--add-opens` prints `true`/`opened`; `--add-exports` still fails |
| B30 | 664–667 | Temurin 17.0.11 | `jdeps --jdk-internals Internal.class`; same on `DeepReflection.class` | ✅ excerpt exact; nothing for `DeepReflection` |
| B31 | 673–676 | Temurin 17.0.11 | `Add-Opens: java.base/java.lang` in an executable JAR | ✅ `java -jar` opens it; `java -cp app.jar` does not |
| B32 | 682–684 | Temurin 17.0.11 | `Internal.java` compiled with `--add-exports`, run without and with it | ✅ exact error; with the flag it prints the permission tuple |
| B33–B34 | 692–704 | Temurin 17.0.11 | modules `com.acme.json` (reflective writer) and `com.bank.app` | ✅ exact error without `opens`; `{"amountCents":50000}` with the qualified `opens` |
| B35–B36 | 716–725 | Temurin 17.0.11 | two JARs with `com.acme.util` on `-p`; app module `requires` both; class-path run with `--add-modules ALL-MODULE-PATH` | ✅ javac reports 4 errors incl. the quoted one; startup `ResolutionException` as quoted; both JARs on `-cp` run |

## Questions: questions.md

Blind solve: a subagent with keys and explanations stripped answered all 18, opening JLS/JVMS/API/JEP pages and running JDK 17.0.11 code for 12 of them.

| Q | Blind solve | Key | Distractors | Explanations | Verdict | Note |
|---|-------------|-----|-------------|--------------|---------|------|
| same-package-access | a, b, c | a, b, c ✅ | d ✅ | ✅ | ✅ | javac rejects only `compact()` |
| guard-the-balance | a (flagged "guarantees") | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | fix 17; (b) error message executed |
| default-class-access | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | |
| run-packaged-main | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | all four commands executed; messages as quoted |
| two-dates | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | executed |
| explain-encapsulation | open | checklist ✅ | n/a | ✅ | ✅ | |
| wallet-private-access | `750 0` | `750 0` ✅ | n/a | ✅ | ✅ | validator ran it; scoped to Java 11+ class files |
| subpackage-no-access | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | exact javac message executed |
| illegal-access-after-upgrade | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | S16, S17 for (b) |
| exports-vs-opens | a, c | a, c ✅ | b ✅ d ✅ e ✅ | ✅ | ✅ | every option executed (reflection works without `requires`) |
| test-package-private | a (noted d works) | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | fix 18 |
| explain-exports-opens | open | checklist ✅ | n/a | ✅ | ✅ | |
| jdk17-startup-failure | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | fix 21; (b) and (c) executed |
| jdeps-sees-nothing | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | fix 20 |
| add-opens-in-manifest | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | (c) compiles with a warning; the note does not claim otherwise |
| serializer-needs-opens | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | fix 19; all four executed |
| split-package-startup | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | fix 20 (message order) |
| design-library-surface | open | checklist ✅ | n/a | ✅ | ✅ | |

## Translations

Translation mode, 2026-10-27. Both canonical files were `verified` (this run) before the check. The repository has no commits, so `source_commit` is `null` in both translations and they were compared with the current canonical files. The canonical files were not edited after the translations were synced (the last canonical edit, the invariant sentence in README.md, was applied to README.ru.md at the same time).

Method: `extract_units.py` on all four files; a scripted line-by-line comparison of both pairs (same sequence of headings, paragraphs, list items and table rows, the same footnote references on every line, the same option letters, ✅/❌ marks and checklist ids); code blocks copied programmatically from the canonical file and compared (all non-Mermaid blocks byte-identical; the only differences are the 9 translated Mermaid label lines); `check_mermaid.py` (both diagrams render); `check_questions.mjs` (0 errors); a sentence-by-sentence back-translation, checking quantifiers, modality, negation, versions and caveats.

### ru: README.ru.md

- Translated from: current README.md (`source_commit: null`). Canonical changed since then: no.
- Structure: 573 compared lines in both; 322 units in both; 36 code blocks, 34 byte-identical and 2 Mermaid diagrams with the same nodes and edges; 57 footnotes, same ids and URLs (link texts kept in English, as titles of English sources).
- Layer headings keep `Junior:` / `Middle:` / `Senior:`; level groups under «На собеседовании» and «Проверьте себя» stay `### Junior` / `### Middle` / `### Senior`.

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| — | — | ✅ FAITHFUL | — | — | No drift found. Checked in particular: "can break" → «может сломать»; "usually"-free absolutes match ("always" in the interface bullet → «всегда»; "never" in the invariant → «никогда»); "(if a security manager is installed, it is asked first)" kept; "much narrower" → «гораздо уже»; "if the new version no longer uses them" kept. |

### ru: questions.ru.md

- Translated from: current questions.md (`source_commit: null`). Canonical changed since then: no.
- Structure: the same 18 ids in order; same option keys, ✅/❌ marks and checklist ids (validator: 0 errors); no `yaml` blocks; 14 code blocks byte-identical; 35 footnotes, same ids and URLs.
- Every distractor was re-read against its explanation; none became correct or more wrong in translation.

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| 1 | questions.ru.md `guard-the-balance` stem | ✏️ DRIFT (fixed) | "Which change makes sure that…" | «Какое изменение гарантирует…» ("guarantees") | stronger than the canonical wording after fix 17; fixed to «обеспечит» |

After the fix: ✅ FAITHFUL. Blocking findings: 0.

### Terminology (ru)

Terms follow `docs/glossary/ru.md`. Added in this run (alphabetical, rows only): access modifier → модификатор доступа; automatic module → автоматический модуль; bridge method → метод-мост (bridge method); critical internal API → критически важный внутренний API; deep reflection → глубокая рефлексия; encapsulation → инкапсуляция; exported package → экспортируемый пакет; fully qualified name → полное имя; import declaration → объявление импорта; import on demand → импорт по требованию; invariant → инвариант; nest / nestmate → гнездо / член гнезда; open module → открытый модуль; opened package → открытый пакет; package → пакет; package access → доступ на уровне пакета (package-private); qualified export / opens; run-time package → пакет времени выполнения; single-type import → импорт одного типа; split package → разделённый пакет; static import → статический импорт; strong encapsulation → строгая инкапсуляция; subpackage → подпакет; top-level class → класс верхнего уровня; unnamed module → безымянный модуль; unnamed package → безымянный пакет. `class path`, `module path`, option names and log text stay in English.

### Advisories (translations)

- «Tell, Don't Ask», The Java Tutorials and quoted error messages are kept in English, as names of sources and program output.

## Later edits

- 2026-10-28, link only, no claim changed: README.md and README.ru.md now link the mention of Immutable objects / «Неизменяемые объекты» to `../immutability/` (the topic was written that day). The sentence's content and its footnote are unchanged; the translation still matches the canonical sentence.

## Sources consulted

All opened (downloaded and read) on 2026-10-26/27.

1. S1 [JLS SE 21, Chapter 6 Names (§6.1, §6.6, §6.6.1, §6.6.2)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html), tier 1
2. S2 [JLS SE 21, Chapter 7 Packages and Modules](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html), tier 1
3. S3 [JLS SE 21, Chapter 8 Classes (§8.1.1, §8.4.8.3, §8.8.9)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html), tier 1
4. S4 [JLS SE 21, Chapter 9 Interfaces (§9.3, §9.4)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html), tier 1
5. S5 [JLS SE 21, Chapter 13 Binary Compatibility (§13.4.7)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html), tier 1
6. S6 [JLS SE 21, Chapter 4 (§4.12.4 final Variables)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html), tier 1
7. S7 [JVMS SE 21, Chapter 5 (§5.3, §5.4.4)](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html), tier 1
8. S8 [The Java Tutorials: Controlling Access to Members of a Class](https://docs.oracle.com/javase/tutorial/java/javaOO/accesscontrol.html), tier 1
9. S9 [The Java Tutorials: What Is an Object?](https://docs.oracle.com/javase/tutorial/java/concepts/object.html), tier 1
10. S10 [Java SE 8 Documentation: Static Import](https://docs.oracle.com/javase/8/docs/technotes/guides/language/static-import.html), tier 1
11. S11 [JDK 21 Tool Specifications: javac](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html), tier 1
12. S12 [JDK 21 Tool Specifications: java](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html), tier 1
13. S13 [JDK 21 Tool Specifications: jdeps](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jdeps.html), tier 1
14. S14 [AccessibleObject (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/AccessibleObject.html), tier 1
15. S15 [InaccessibleObjectException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/InaccessibleObjectException.html), tier 1
16. S16 [IllegalAccessError (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/IllegalAccessError.html), tier 1
17. S17 [IllegalAccessException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/IllegalAccessException.html), tier 1
18. S18 [Module (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Module.html), tier 1
19. S19 [java.lang.module package summary (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/module/package-summary.html), tier 1
20. S20 [ModuleFinder (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/module/ModuleFinder.html), tier 1
21. S21 [ModuleLayer (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ModuleLayer.html), tier 1 (consulted; not cited)
22. S22 [Collections (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html), tier 1
23. S23 [JEP 181: Nest-Based Access Control](https://openjdk.org/jeps/181), tier 1
24. S24 [JEP 260: Encapsulate Most Internal APIs](https://openjdk.org/jeps/260), tier 1
25. S25 [JEP 261: Module System](https://openjdk.org/jeps/261), tier 1
26. S26 [JEP 396: Strongly Encapsulate JDK Internals by Default](https://openjdk.org/jeps/396), tier 1
27. S27 [JEP 403: Strongly Encapsulate JDK Internals](https://openjdk.org/jeps/403), tier 1
28. S28 [JEP 500: Prepare to Make Final Mean Final](https://openjdk.org/jeps/500), tier 1
29. S29 [JEP 511: Module Import Declarations](https://openjdk.org/jeps/511), tier 1
30. S30 [Setting the Class Path (JDK 8)](https://docs.oracle.com/javase/8/docs/technotes/tools/windows/classpath.html), tier 1
31. S31 [Apache Maven: Standard Directory Layout](https://maven.apache.org/guides/introduction/introduction-to-the-standard-directory-layout.html), tier 1
32. S32 [JUnit User Guide: Test Classes and Methods](https://docs.junit.org/current/writing-tests/test-classes-and-methods.html), tier 1
33. S33 [Martin Fowler: TellDontAsk](https://martinfowler.com/bliki/TellDontAsk.html), tier 2 (cited only for what Fowler says)
34. S34 [Martin Fowler: AnemicDomainModel](https://martinfowler.com/bliki/AnemicDomainModel.html), tier 2 (cited only for what Fowler says)
