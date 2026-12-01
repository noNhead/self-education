---
id: java.oop.inheritance-and-polymorphism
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
    revision: "uncommitted (repository has no commits yet)"
    status: draft -> verified
  - path: questions.ru.md
    revision: "uncommitted (repository has no commits yet)"
    status: draft -> verified
counts:
  claims: 112
  verified: 112
  blocking: 0
  advisories: 7
  code_blocks: 33
  questions: 17
---

# Verification ledger: Inheritance and polymorphism

## Summary

- Result: **PASS** (Fix mode: the findings below were fixed during the run and the changed text re-verified).
- Checked: 112 claim rows in README.md (some rows bundle atomic claims checked against one passage); 17 questions (key, every option, every explanation); 33 code blocks in README.md (8 runnable Java programs, 6 snippets, 2 Mermaid diagrams, 17 output/tool blocks); 13 non-YAML code blocks in questions.md (5 programs executed: fee-labels, cast-and-instanceof, hidden-members, cast-this-to-super, counting-set; the RateSource stem compiled in 6 variants; the `limit-npe` trace and snippet and the `final-after-upgrade` error reproduced; output keys in answers checked by the validator); 2 translations.
- Blocking findings: 0 (6 found and fixed, see below). Advisories: 7.
- Blind solve: a subagent received only the stems and options (keys, explanations and metadata stripped), answered all 17 items with JLS/JVMS/API sources and JDK 17.0.11 runs, and matched every key. Its two stem flags (`which-overrides-compile` imports, `jdbc-dedup` sub-millisecond nanos) are fixed (fixes 5 and 6).
- Every runnable block was executed on Temurin 17.0.11+9 after the last edit and matched exactly. Compile-error blocks were compiled with javac 17.0.11 and the messages matched byte for byte. The binary-compatibility runs (`Ledger` v1/v2, `PaymentProcessor` v1/v2) were executed with separate compilation.
- `check_mermaid.py`: 2/2 diagrams render in README.md and README.ru.md. `check_questions.mjs`: 0 errors, 0 warnings. `extract_units.py`: 0 undefined and 0 unused footnotes in all four files.
- Not checked / residual risk:
  - Only JDK 17 is installed. JDK 21 (`-Xlint:this-escape`) and JDK 25 (JEP 513) statements rest on the JDK 21 javac page and JEP 513, not on execution; JDK 17's rejection of `-Xlint:this-escape` was executed.
  - HotSpot internals (vtables, inline caches, CHA dependencies) rest on the OpenJDK HotSpot wiki pages and jdk17u source; the wiki pages are older design notes. The lesson labels them as an implementation detail, and the observable part (`-XX:+PrintInlining` output) was executed.
  - Liskov and Wing (ACM TOPLAS 1994) and Mikhajlov and Sekerinski (ECOOP 1998) are tier-2 peer-reviewed papers; they are used only for attributed definitions, each backed by tier-1 JDK documentation of the concrete cases (`Timestamp`, `Properties`, `AbstractCollection.addAll`).

## Blocking findings

None.

## Fixed in this run

| # | Location (before fix) | First-pass verdict | Claim (as written) | What is actually true | Evidence | Fix applied |
|---|----------|---------|--------------------|-----------------------|----------|---------------|
| 1 | README.md Why it matters | ❌ WRONG | "every Java class extends another one" | `Object` has no direct superclass | [JLS §8.1.4](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.4) | "every Java class except `Object` has a superclass" |
| 2 | README.md Junior, Accounts bullets | ✏️ IMPRECISE | "`SavingsAccount` cannot name `id`"; "reaches such a field only through methods of the superclass" | A `private` field is never inherited, but it can be accessible to a subclass nested in the same top level class (as in the example) | [JLS §8.3](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.3) | "does not inherit `id`, yet the object has it"; parenthesis on nested classes added |
| 3 | README.md fragile base class | ✏️ IMPRECISE | "Mikhajlov and Sekerinski named this the fragile base class problem" | Their abstract studies the problem; it does not claim they coined the term | [McMaster record, abstract](https://experts.mcmaster.ca/scholarly-works/1406792) | "describe this as" |
| 4 | README.md Senior, constructors | 💬 OPINION | "Make such a method private or final, or the class final; the Java Tutorials give the same advice" | The Tutorials only say methods called from constructors should generally be final | [Tutorials: final](https://docs.oracle.com/javase/tutorial/java/IandI/final.html), [JLS §8.4.3.3](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.3.3) | Attributed exactly; JLS §8.4.3.3 added for private / final-class methods |
| 5 | questions.md `which-overrides-compile` stem | ✏️ IMPRECISE | Imports shown only above `RateSource` | (b) compiles only if `Sub` sees the `FileNotFoundException` import (blind-solve flag) | execution | "in the same file (so with the same imports)" |
| 6 | questions.md `jdbc-dedup` stem | ✏️ IMPRECISE | "with the same millisecond" | A `Timestamp` with sub-millisecond nanos and the same `getTime()` converts to a different `Instant`, so fix (c) would not dedupe it (blind-solve flag, executed) | [Timestamp API](https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/Timestamp.html) | "values for the same instants (whole milliseconds, no extra nanoseconds)" |

## Advisories

- `README.md` §Megamorphic: the `-XX:+PrintInlining` excerpt is filtered and its indentation removed; receiver counts vary between runs (stated in the text). C1 and C2 lines interleave with other compiler output in the raw log.
- `README.md` §Two decisions: the `javap -c` output is an excerpt (marked with `...`); the shown lines are verbatim from JDK 17.
- `README.md` §final classes: the two javac error outputs are shown without their (trivial) sources `Money.java` and `Final.java`; both were compiled, and the error text quotes the offending lines.
- `README.md` uses the Java Tutorials (written for JDK 8) only for attributed advice and terminology ("virtual method invocation", single inheritance); every rule is also cited to the JLS.
- `README.md` §Megamorphic: `Fees.java` (~45 lines) exceeds the ~25-line guideline; kept because the inlining output needs a reproducible program.
- `questions.md` `queue-design` and `virtual-call-rules`: after shortening, option lengths are similar; `limit-npe` (a) is still slightly longer than the distractors (minor length cue).
- `questions.md` `super-call-instruction` (text): accepted answer `invokespecial`; matching is case-insensitive by default.

## Claims: README.md

Source keys are listed under "Sources consulted". All accessed 2026-10-27. "Exec" = executed on Temurin 17.0.11+9.

| ID | Section | Claim | Risk | Verdict | Evidence |
|----|---------|-------|------|---------|----------|
| C001 | Why | Every class except Object has a superclass | low | ✅ VERIFIED | S3 §8.1.4 "Object ... primordial class and has no direct superclass type"; other classes default to Object |
| C002 | TL;DR | `extends` makes a subclass; inherits accessible non-private members; never constructors; one direct superclass; Object when no extends | med | ✅ VERIFIED | S3 §8.1.4, §8.2 "Constructors ... are not members and therefore are not inherited" |
| C003 | TL;DR | Constructor always starts with a superclass constructor (explicit or implicit), chaining to Object | med | ✅ VERIFIED | S3 §8.8.7 "implicitly begins with ... super();"; S5 §12.5 |
| C004 | TL;DR | Override chosen at run time by object's class; static methods and fields hidden, chosen by compile-time type | high | ✅ VERIFIED | S3 §8.4.8.1, §8.4.8.2 (example "Goodnight, Dick"); S7 §15.12.4.4; §15.11.1 Example 15.11.1-1 |
| C005 | TL;DR | Covariant return; no weaker access; no new checked exceptions; @Override checked by compiler | high | ✅ VERIFIED | S3 §8.4.8.3; S4 §9.6.4.4 |
| C006 | TL;DR | Upcast never fails at run time; downcast checked, CCE; instanceof tests first | med | ✅ VERIFIED | S2 §5.1.5 "never throw an exception at run time"; §5.1.6; S7 §15.20.2 |
| C007 | TL;DR | Production consequences (ctor calls, contracts, linkage errors, megamorphic sites) | med | ✅ VERIFIED | S26 abstract; S16 JEP 513 motivation; S6 §13.4.17; S19 Methods |
| C008 | Junior | `extends` names the direct superclass; transitive superclass relation; subclass of each | low | ✅ VERIFIED | S3 §8.1.4 |
| C009 | Junior | One direct superclass ("single inheritance"); Object if no extends | low | ✅ VERIFIED | S24 subclasses "one and only one direct superclass (single inheritance)"; S3 §8.1.4 |
| C010 | Junior | Members = inherited + declared; private not inherited; other package inherits only protected/public | med | ✅ VERIFIED | S3 §8.2 |
| C011 | Junior | Constructors, static and instance initializers are not members, not inherited | low | ✅ VERIFIED | S3 §8.2 |
| C012 | Junior | Private field never inherited, but the object has it (allocation of all superclass instance variables) | med | ✅ VERIFIED | S3 §8.3 "a private field is never inherited"; S5 §12.5 step "all the instance variables declared in each superclass" |
| C013 | Junior | Subclass reaches private fields through accessible superclass methods; private field accessible when nested in same class, still not inherited | med | ✅ VERIFIED | S24 "Private Members in a Superclass"; S3 §8.3 "might be accessible to a subclass - for example, if both classes are members of the same class" |
| C014 | Junior | Implicit `super();` when no explicit invocation | med | ✅ VERIFIED | S3 §8.8.7 |
| C015 | Junior | CardAccount javac 17 error text | — | ✅ VERIFIED | Exec (byte-identical) |
| C016 | Junior | Default constructor of class whose superclass lacks accessible no-arg ctor: compile-time error | med | ✅ VERIFIED | S3 §8.8.9 "It is a compile-time error if a default constructor is implicitly declared but the superclass does not have an accessible constructor that takes no arguments" |
| C017 | Junior | Until JDK 25, super(...) must be first statement | high | ✅ VERIFIED | S3 §8.8.7 grammar (Java SE 21); S16 JEP 513 Release 25 |
| C018 | Junior | Constructors run from Object downwards; superclass part initialized before subclass field initializers | med | ✅ VERIFIED | S5 §12.5 steps 3–4 |
| C019 | Junior | Same-signature instance method overrides | low | ✅ VERIFIED | S3 §8.4.8.1 |
| C020 | Junior | Accounts output | — | ✅ VERIFIED | Exec B03 |
| C021 | Junior | Lookup at run time starts from actual class of target | high | ✅ VERIFIED | S7 §15.12.4.4 "starts from class R, the actual run-time class of the target object" |
| C022 | Junior | Tutorials: "virtual method invocation", aspect of polymorphism | low | ✅ VERIFIED | S24 polymorphism "This behavior is referred to as virtual method invocation" |
| C023 | Junior | `super.` call: overriding not allowed | med | ✅ VERIFIED | S7 §15.12.4.4 "If the invocation mode is super, overriding is not allowed" |
| C024 | Junior | `id` not inherited, object has it, read by Account.describe via super | low | ✅ VERIFIED | S3 §8.3; S5 §12.5; Exec B03 |
| C025 | Junior | @Override: compile error unless overrides or override-equivalent to public Object method | high | ✅ VERIFIED | S4 §9.6.4.4 (third condition is for records, not relevant to classes here) |
| C026 | Junior | Fee.java javac 17 error text; without @Override it compiles | — | ✅ VERIFIED | Exec (both variants) |
| C027 | Junior | Object superclass of all classes; class and array types inherit its methods | low | ✅ VERIFIED | S1 §4.3.2 |
| C028 | Junior | getClass, notify, notifyAll, wait are final | med | ✅ VERIFIED | S10 Object method summary "public final" |
| C029 | Junior | Default toString = class name + '@' + hex hash code | low | ✅ VERIFIED | S10 Object.toString "getClass().getName() + '@' + Integer.toHexString(hashCode())" |
| C030 | Junior | Upcast = widening reference conversion, no cast, never throws | med | ✅ VERIFIED | S2 §5.1.5 |
| C031 | Junior | Downcast = narrowing reference conversion, run-time test, CCE | med | ✅ VERIFIED | S2 §5.1.6; S7 §15.16 "A ClassCastException is thrown if a cast is found at run time to be impermissible" |
| C032 | Junior | Casts output incl. CCE message (JDK 17) | — | ✅ VERIFIED | Exec B07 |
| C033 | Junior | Variable's type decides visible members | low | ✅ VERIFIED | S7 §15.11.1 (member field in type T) |
| C034 | Junior | instanceof true iff castable without CCE; false for null | med | ✅ VERIFIED | S7 §15.20.2 |
| C035 | Junior | Pattern `instanceof CardPayment c`, final since Java 16 | high | ✅ VERIFIED | S14 JEP 394 "Release 16", Status Delivered; S7 §15.20.2 |
| C036 | Junior | `(BankTransfer) p` compiles, checked at run time; inconvertible cast compile error with javac 17 message | med | ✅ VERIFIED | S7 §15.16; Exec e8 "incompatible types: Integer cannot be converted to String" |
| C037 | Junior | final class no subclasses; final method not overridden or hidden | med | ✅ VERIFIED | S3 §8.1.4 "compile-time error if the ClassType names a class that is final"; §8.4.3.3 |
| C038 | Junior | String is final; both javac 17 messages | — | ✅ VERIFIED | S10 String "public final class String"; Exec e5, e6 |
| C039 | Junior | Tutorials: final when critical to consistent state; ctor-called methods generally final | low | ✅ VERIFIED | S24 final.html |
| C040 | Junior | sealed lists permitted direct subclasses | med | ✅ VERIFIED | S3 §8.1.1.2 |
| C041 | Junior | Liskov and Wing: subtype objects behave like supertype objects as far as any program can tell | med | ✅ VERIFIED | S25 §1 Introduction (paraphrase) |
| C042 | Junior | Composition checklist (questions, not claims) | — | ✅ VERIFIED | Non-factual guidance derived from C041 |
| C043 | Middle | Compile time: method and invocation mode (static/super/interface/virtual) | high | ✅ VERIFIED | S7 §15.12.3 invocation mode list |
| C044 | Middle | Run time: dynamic lookup from actual class upwards; private invoked directly | high | ✅ VERIFIED | S7 §15.12.4.4 |
| C045 | Middle | invokevirtual selects w.r.t. class of objectref and resolved method | high | ✅ VERIFIED | S9 §6.5 invokevirtual "Let C be the class of objectref. A method is selected with respect to C and the resolved method" |
| C046 | Middle | Selection searches class then superclasses; private resolved method selected | high | ✅ VERIFIED | S8 §5.4.6 |
| C047 | Middle | Diagram nodes/edges (javac choice, invokevirtual, search loop) | med | ✅ VERIFIED | S7 §15.12.3; S8 §5.4.6 |
| C048 | Middle | Fields, static and private methods not in the lookup | med | ✅ VERIFIED | S7 §15.11.1, §15.12.4.4 |
| C049 | Middle | Hiding output; javap excerpt | — | ✅ VERIFIED | Exec B12; `javap -c` (verbatim lines) |
| C050 | Middle | `a.kind()` names Account.kind, runs Savings.kind | high | ✅ VERIFIED | S9 invokevirtual; S8 §5.4.6; Exec |
| C051 | Middle | Field access bound by compile-time type; object contains two fields | high | ✅ VERIFIED | S7 Example 15.11.1-1 "Objects of class T contain two fields named x" |
| C052 | Middle | Field with same name hides, even with a different type | med | ✅ VERIFIED | S3 §8.3 "the two fields need not have the same type" |
| C053 | Middle | Tutorials do not recommend hiding fields | low | ✅ VERIFIED | S24 hidevariables "we don't recommend hiding fields as it makes code difficult to read" |
| C054 | Middle | Static method chosen by compile-time type; hides; invokestatic | high | ✅ VERIFIED | S3 §8.4.8.2; S9 invokestatic; Exec javap |
| C055 | Middle | `-Xlint:static` warns about static member through instance; javac 17 message | med | ✅ VERIFIED | S11 javac 21 "static: Warns about the accessing a static member using an instance"; Exec |
| C056 | Middle | Private method not inherited / not overridden; Savings.secret unrelated | high | ✅ VERIFIED | S3 §8.4.8.3 "a private method cannot be overridden or hidden"; Exec |
| C057 | Middle | javac 17 emits invokevirtual for private; since JDK 11 (JEP 181) | high | ✅ VERIFIED | Exec `javap -c Hiding$Account` ("invokevirtual #19 // Method secret"); S13 JEP 181 Release 11, "invokevirtual for private non-interface, nestmate instance methods" |
| C058 | Middle | super.describe() compiles to invokespecial, invokes superclass method directly | med | ✅ VERIFIED | Exec `javap -c Accounts$SavingsAccount`; S9 invokespecial (C = direct superclass) |
| C059 | Middle | Overriding definition (subclass, subsignature, public/protected/package same package) | high | ✅ VERIFIED | S3 §8.4.8.1, §8.4.2 |
| C060 | Middle | Table: return type rules + javac message "return type int is not compatible with long" | high | ✅ VERIFIED | S3 §8.4.5, §8.4.8.3; Exec e9 |
| C061 | Middle | Table: access rules + "attempting to assign weaker access privileges; was public" | high | ✅ VERIFIED | S3 §8.4.8.3; Exec e3 |
| C062 | Middle | Table: checked exceptions + "overridden method does not throw IOException" | high | ✅ VERIFIED | S3 §8.4.8.3; Exec e4 |
| C063 | Middle | Table: instance cannot override static / static cannot hide instance + both messages | high | ✅ VERIFIED | S3 §8.4.8.1, §8.4.8.2; Exec e10 ("overridden method is static"), e7 ("overriding method is static") |
| C064 | Middle | Table: final not overridable + message | med | ✅ VERIFIED | S3 §8.4.3.3; Exec e6 |
| C065 | Middle | Private "redeclared" with any return type / throws | med | ✅ VERIFIED | S3 §8.4.8.3 note on private methods |
| C066 | Middle | Package-access method overridden only from same package | high | ✅ VERIFIED | S3 §8.4.8.1 access conditions |
| C067 | Middle | Covariant return; widening access and dropping checked exception allowed | med | ✅ VERIFIED | S3 §8.4.5, §8.4.8.3 |
| C068 | Middle | Covariant output | — | ✅ VERIFIED | Exec B15 |
| C069 | Middle | No two methods with same name and descriptor; descriptor includes return type | med | ✅ VERIFIED | S9b JVMS §4.6 "No two methods in one class file may have the same name and descriptor"; §4.3.3 |
| C070 | Middle | javap -p lists two `latest`; bridge flags ACC_BRIDGE, ACC_SYNTHETIC; bridge body invokevirtual of new method | med | ✅ VERIFIED | Exec `javap -p`, `javap -v`, `javap -c`; S7 §15.12.4.5 bridge methods; S9b §4.6 ACC_BRIDGE |
| C071 | Middle | Overloading equals(Foo) classic mistake | med | ✅ VERIFIED | S4 §9.6.4.4 |
| C072 | Middle | Timestamp.equals(Object) added "to fix the incorrect signature" of equals(Timestamp) | med | ✅ VERIFIED | S12 Timestamp.equals(Object) |
| C073 | Middle | JLS: lookup often implemented with per-class dispatch tables | low | ✅ VERIFIED | S7 §15.12.4.4 closing note |
| C074 | Middle | Klass pointer in header; klass contains C++-style vtable | med | ✅ VERIFIED | S21 glossary "klass pointer" |
| C075 | Middle | vtable slots; prefix shared with superclass; overriding replaces inherited slots | med | ✅ VERIFIED | S20 VirtualCalls |
| C076 | Middle | Linked invokevirtual → vtable index; two indirections plus third for entry point; final method need not have slot | med | ✅ VERIFIED | S20 VirtualCalls |
| C077 | Middle | Interface calls use itable | low | ✅ VERIFIED | S20 "the itable (which is similar to the vtable)"; S19 "vtable and itable stubs" |
| C078 | Middle | Compiled call sites typically do not use vtable sequence | med | ✅ VERIFIED | S20 "Call sites in compiled code typically do not use the vtable-based calling sequence" |
| C079 | Middle | Self-use: JLS Point.move calls ColoredPoint.clear | med | ✅ VERIFIED | S7 Example 15.12.4.4-1 |
| C080 | Middle | Billing output 60 / 30 | — | ✅ VERIFIED | Exec B18 |
| C081 | Middle | HashSet inherits addAll from AbstractCollection; implSpec iterates and calls add; UOE unless add overridden | high | ✅ VERIFIED | S10 HashSet "Methods declared in class AbstractCollection: addAll"; AbstractCollection.addAll Implementation Requirements |
| C082 | Middle | Fragile base class problem definition (attributed) | med | ✅ VERIFIED | S26 abstract "may produce a seemingly acceptable revision of a base class which may damage its extensions" |
| C083 | Middle | Collections.unmodifiableCollection view reads through | low | ✅ VERIFIED | S10 Collections "Query operations on the returned collection "read through"" |
| C084 | Middle | Class diagram (extends vs holds and forwards) | low | ✅ VERIFIED | Matches B18 code |
| C085 | Middle | BilledIds not a subtype of Set, cannot be passed as Set | low | ✅ VERIFIED | S2 §5.1.5 (widening needs subtype) |
| C086 | Senior | Superclass ctor runs override before subclass fields initialized | high | ✅ VERIFIED | S5 §12.5 (and Example 12.5-2) |
| C087 | Senior | CrossBorder NPE output | — | ✅ VERIFIED | Exec B21 |
| C088 | Senior | `<init>` is the constructor in stack traces | low | ✅ VERIFIED | S8b JVMS §2.9.1 instance initialization method `<init>` |
| C089 | Senior | Final field with initializer read as null | med | ✅ VERIFIED | S5 §12.5; Exec |
| C090 | Senior | JEP 513 quotes Effective Java Item 19 | med | ✅ VERIFIED | S16 "Item 19 of Effective Java advises that "Constructors must not invoke overridable methods"" |
| C091 | Senior | private and final-class methods behave as final; Tutorials advice | low | ✅ VERIFIED | S3 §8.4.3.3; S24 final.html |
| C092 | Senior | JDK 21 javac this-escape lint, only if subclass could exist outside module/package | high | ✅ VERIFIED | S11 javac 21 `-Xlint` this-escape description |
| C093 | Senior | JDK 17 javac rejects -Xlint:this-escape | high | ✅ VERIFIED | Exec "error: invalid flag: -Xlint:this-escape"; S11b javac 17 key list has no this-escape |
| C094 | Senior | JDK 25: statements before super(...); assign own fields without initializers | high | ✅ VERIFIED | S16 "may use simple assignment statements to fields declared in the same class, provided that ... do not have initializers" |
| C095 | Senior | Liskov and Wing: properties proved about supertype hold for subtype | med | ✅ VERIFIED | S25 abstract |
| C096 | Senior | Timestamp: equals never true for non-Timestamp; not symmetric; recommend not to treat as Date; "implementation inheritance, and not type inheritance" | high | ✅ VERIFIED | S12 Timestamp class description |
| C097 | Senior | Properties: put/putAll strongly discouraged; store fails on compromised object | med | ✅ VERIFIED | S10 Properties class description |
| C098 | Senior | Settlement output true/false/false | — | ✅ VERIFIED | Exec B23 |
| C099 | Senior | Date.equals same millisecond; HashSet.contains via Objects.equals(o, e); first argument's equals | high | ✅ VERIFIED | S10 Date.equals; HashSet.contains; Objects.equals |
| C100 | Senior | Binary compatibility table (7 rows) | high | ✅ VERIFIED | S6 §13.4.2.3, §13.4.17, §13.4.16, §13.4.19, §13.4.7, §13.4.12 |
| C101 | Senior | Derivation throws ICCE for final superclass / overriding final method | high | ✅ VERIFIED | S8 §5.3.5 |
| C102 | Senior | Ledger v1/v2 commands and output | — | ✅ VERIFIED | Exec (separate compilation; Windows run with the same single-directory class path) |
| C103 | Senior | Recompiling AuditLedger gives "overridden method is final" | med | ✅ VERIFIED | Exec e6 (same rule) |
| C104 | Senior | FxProcessor v1 "processed 500", v2 "SMS to FX desk: processed 500"; recompile with -Xlint:all: no warning, same output | high | ✅ VERIFIED | Exec s3b |
| C105 | Senior | Public may override protected; selection finds subclass method | med | ✅ VERIFIED | S3 §8.4.8.3; S8 §5.4.6 |
| C106 | Senior | final/sealed: no unknown subclasses; making a class final later is incompatible | med | ✅ VERIFIED | S3 §8.1.1.2; S6 §13.4.2.3 |
| C107 | Senior | @Override turns a removed base method into a compile error | med | ✅ VERIFIED | S4 §9.6.4.4 |
| C108 | Senior | NoSuchMethodError, AbstractMethodError, IllegalAccessError extend ICCE extends LinkageError; lookup guaranteed only if consistently compiled | med | ✅ VERIFIED | S10 IncompatibleClassChangeError hierarchy; S7 §15.12.4.4 "provided that all classes ... have been consistently compiled" |
| C109 | Senior | CHA, dependencies, deopt on class load; profiles (2–3 types); lopsided profile optimistic check; inline caches mono→mega; vtable/itable stubs | high | ✅ VERIFIED | S19 PerformanceTechniques (Profiling, Deoptimization, Methods); S21 glossary "dependency" |
| C110 | Senior | TypeProfileWidth default 2; UseBimorphicInlining; TypeProfileMajorReceiverPercent 90; C2 "virtual call" fallback | high | ✅ VERIFIED | S22 globals.hpp, c2_globals.hpp, doCall.cpp (jdk17u) |
| C111 | Senior | Fees output and PrintInlining excerpt; C1 "no static binding" meaning | — | ✅ VERIFIED | Exec B30 and PrintInlining runs (Fees 1 / Fees 3); S22 c1_GraphBuilder.cpp |
| C112 | Senior / Misconceptions | Inlining widens horizon; final does not mean safe compile-time inlining; JIT devirtualizes when hierarchy allows; misconception list restates C010–C109 | med | ✅ VERIFIED | S19 Methods/Loops; S6 §13.4.22; plus the rows cited for each misconception |

## Code: README.md

| Block | Lines | Runtime | Command | Result |
|-------|-------|---------|---------|--------|
| B01–B02 | Card.java + javac output | javac 17.0.11 | `javac Card.java` | ✅ error text identical (snippet) |
| B03–B04 | Accounts.java | Temurin 17.0.11 | `javac` + `java Accounts` | ✅ output matches |
| B05–B06 | Fee.java + javac output | javac 17.0.11 | `javac Fee.java` | ✅ error text identical (snippet) |
| B07–B08 | Casts.java | Temurin 17.0.11 | `java Casts` | ✅ output and CCE trace match |
| B09–B10 | javac outputs (String, final method) | javac 17.0.11 | compiled `Money.java`, `Final.java` | ✅ identical |
| B11 | Mermaid flowchart | check_mermaid.py | — | ✅ renders |
| B12–B14 | Hiding.java, output, javap excerpt | Temurin 17.0.11 | `java Hiding`, `javap -c` | ✅ output matches; javap lines verbatim |
| B15–B17 | Covariant.java, output, javap -p | Temurin 17.0.11 | `java Covariant`, `javap -p` | ✅ match |
| B18–B19 | Billing.java | Temurin 17.0.11 | `java Billing` | ✅ match |
| B20 | Mermaid classDiagram | check_mermaid.py | — | ✅ renders |
| B21–B22 | CrossBorder.java | Temurin 17.0.11 | `java CrossBorder` | ✅ NPE text and trace match |
| B23–B24 | Settlement.java | Temurin 17.0.11 | `java Settlement` | ✅ match |
| B25–B26 | Ledger v1/v2 bash + output | Temurin 17.0.11 | as shown | ✅ match (snippet executed) |
| B27–B29 | PaymentProcessor v2, FxProcessor, output | Temurin 17.0.11 | separate compilation | ✅ match (snippets executed) |
| B30–B31 | Fees.java | Temurin 17.0.11 | `java Fees` | ✅ `3 classes: 6600000000` |
| B32–B33 | PrintInlining commands + excerpt | Temurin 17.0.11 | as shown | ✅ lines present (counts vary, stated) |

## Questions: questions.md

| Q | Blind solve | Key | Distractors | Explanations | Verdict | Note |
|---|-------------|-----|-------------|--------------|---------|------|
| missing-super-call | b | b ✅ | a c d ✅ | ✅ | ✅ | |
| fee-labels | output | ✅ exec | — | ✅ | ✅ | |
| override-annotation | a | a ✅ | b c d ✅ | ✅ | ✅ | |
| cast-and-instanceof | output | ✅ exec | — | ✅ | ✅ | null cast: JLS §5.1.6.3 |
| queue-design | c | c ✅ | a b d ✅ | ✅ | ✅ | |
| explain-overriding | open | checklist ✅ | — | ✅ | ✅ | |
| hidden-members | output | ✅ exec | — | ✅ | ✅ | |
| cast-this-to-super | b | b ✅ | a c d ✅ | ✅ | ✅ | SOE executed |
| which-overrides-compile | a,b,e | [a,b,e] ✅ | c d f ✅ (compiled) | ✅ | ✅ | stem fixed (fix 5) |
| super-call-instruction | invokespecial | ✅ | — | ✅ | ✅ | javap |
| counting-set | 3 | 3 ✅ | — | ✅ | ✅ | executed |
| explain-virtual-call | open | checklist ✅ | — | ✅ | ✅ | |
| limit-npe | a | a ✅ | b c d ✅ | ✅ | ✅ | trace reproduced exactly |
| final-after-upgrade | a | a ✅ | b c d ✅ | ✅ | ✅ | ICCE message reproduced |
| sms-after-upgrade | a | a ✅ | b c d ✅ | ✅ | ✅ | reproduced |
| jdbc-dedup | c | c ✅ | a b d ✅ | ✅ | ✅ | stem fixed (fix 6) |
| virtual-call-rules | d | d ✅ | a b c ✅ | ✅ | ✅ | interface variant also "virtual call" (blind solver) |

## Translations

### ru: README.ru.md

- Translated from: `null` (the repository has no commits yet); compared with the current canonical README.md after its last edit. Canonical changed since then: no.
- Structure: identical counts of headings (32), list items (84), table rows (16), numbered items (2), snippet markers (6) and code blocks (33). Every footnote is referenced the same number of times as in README.md (scripted comparison: no differences); footnote definitions are identical.
- Code: the 31 non-Mermaid blocks were copied programmatically from README.md and are byte-identical (comments kept in English). The 2 Mermaid diagrams have translated labels with the same nodes and edges; both render (`check_mermaid.py`).
- Sentence-by-sentence back-translation: scope words checked (only, never, always, can, usually, "as a rule" for "generally", "at least 90%", "by default 2"), modality, negation, versions (JDK 11, 16, 17, 21, 25) and numbers. English quotations from sources (Timestamp, JEP 513, `read through`, Liskov and Wing) are kept in English or paraphrased with the English term in parentheses.
- Terminology: follows docs/glossary/ru.md; 24 new rows added there (call site, dynamic dispatch, hiding, upcast/downcast, fragile base class problem, inline cache, type profile, vtable, etc.).

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| — | whole file | ✅ FAITHFUL | — | — | No drift, additions or omissions found |

### ru: questions.ru.md

- Translated from: `null`; compared with the current canonical questions.md (after fixes 5 and 6). Same 17 ids in the same order, same option letters and order, same ✅/❌ marks (12/30), same checklist ids (i1–i5 in both open items), 13 code blocks byte-identical, no `yaml` blocks. Footnote references identical in number per footnote. `check_questions.mjs` on the canonical file (which also checks translations): 0 errors, 0 warnings.
- Distractors checked to stay exactly as wrong as in English (for example `queue-design` (b) "final ... не убирает унаследованные методы", `virtual-call-rules` (c) "мономорфный").

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| — | whole file | ✅ FAITHFUL | — | — | No drift, additions or omissions found |


## Later edits

- 2026-10-28, wording only, no claim changed: README.ru.md now names the records lesson «Records, enums и sealed-типы», its Russian title (was «Records, перечисления и запечатанные типы»).

## Sources consulted

All accessed 2026-10-27.

1. S1 [JLS SE 21 ch. 4](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html), tier 1
2. S2 [JLS SE 21 ch. 5](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html), tier 1
3. S3 [JLS SE 21 ch. 8](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html), tier 1
4. S4 [JLS SE 21 ch. 9](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html), tier 1
5. S5 [JLS SE 21 ch. 12](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html), tier 1
6. S6 [JLS SE 21 ch. 13](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html), tier 1
7. S7 [JLS SE 21 ch. 15](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html), tier 1
8. S8 [JVMS SE 21 ch. 5](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html); S8b [ch. 2](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html), tier 1
9. S9 [JVMS SE 21 ch. 6](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html); S9b [ch. 4](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html), tier 1
10. S10 Java SE 21 API: [Object](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html), String, ClassCastException, IncompatibleClassChangeError, UnsupportedClassVersionError, AbstractCollection, HashSet, Collections, Objects, Date, Properties, tier 1
11. S11 [javac, JDK 21](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html); S11b [javac, JDK 17](https://docs.oracle.com/en/java/javase/17/docs/specs/man/javac.html), tier 1
12. S12 [java.sql.Timestamp, Java SE 21 API](https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/Timestamp.html), tier 1
13. S13 [JEP 181](https://openjdk.org/jeps/181), tier 1
14. S14 [JEP 394](https://openjdk.org/jeps/394), tier 1
15. S15 [JEP 358](https://openjdk.org/jeps/358), tier 1
16. S16 [JEP 513](https://openjdk.org/jeps/513), tier 1
17. S19 [HotSpot wiki: PerformanceTechniques](https://wiki.openjdk.org/display/HotSpot/PerformanceTechniques), tier 1
18. S20 [HotSpot wiki: VirtualCalls](https://wiki.openjdk.org/display/HotSpot/VirtualCalls), tier 1
19. S21 [HotSpot Glossary](https://openjdk.org/groups/hotspot/docs/HotSpotGlossary.html), tier 1
20. S22 jdk17u source: [doCall.cpp](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/opto/doCall.cpp), c2_globals.hpp, globals.hpp, c1_GraphBuilder.cpp, tier 1
21. S24 The Java Tutorials (JDK 8): [Inheritance](https://docs.oracle.com/javase/tutorial/java/IandI/subclasses.html), Polymorphism, Hiding Fields, Writing Final Classes and Methods, tier 1 (attributed advice only)
22. S25 [Liskov and Wing 1994](https://www.cs.cmu.edu/~wing/publications/LiskovWing94.pdf), tier 2
23. S26 [Mikhajlov and Sekerinski 1998, abstract](https://experts.mcmaster.ca/scholarly-works/1406792), tier 2
