---
id: java.oop.interfaces-and-abstract-classes
checked_at: 2026-10-28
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
  claims: 128
  verified: 128
  blocking: 0
  advisories: 6
  code_blocks: 41
  questions: 18
---

# Verification ledger: Interfaces and abstract classes

## Summary

- Result: **PASS** (Fix mode: the first-pass findings listed under "Fixed in this run" were fixed and the changed text re-verified).
- Checked: 128 claim rows in README.md; 18 questions (key, every option and every explanation); 29 fenced blocks in README.md (11 runnable Java programs, 2 snippets, 13 output/text blocks, 3 Mermaid diagrams) and 11 non-YAML blocks in questions.md (2 output programs, 6 snippets, 3 text blocks); 2 translations (ru).
- Blocking findings: 0. Advisories: 6.
- Blind solve: an independent subagent solved all 18 questions with the keys and explanations stripped. Its answers matched every key; it flagged two wording problems (`choose-abstract-class`, `megamorphic-interface-call`), both fixed (rows 9 and 10 below).
- Runtime: Temurin 17.0.11+9 (`openjdk version "17.0.11" 2024-04-16`), Windows 10. Every runnable block was compiled and run from `C:\Users\sun49\AppData\Local\Temp\claude\C--Users-sun49-it-self-tutoring\f8c49b47-ddf0-4815-91e4-02439f31f9b5\scratchpad\agents\interfaces-and-abstract-classes\`; all outputs match exactly.
- Not checked / residual risk:
  - Only JDK 17 is installed. The javac messages, `AbstractMethodError`/`IncompatibleClassChangeError`/`IllegalAccessError` texts and the "no `-Xlint:all` warning" claim are labelled "JDK 17" / "javac 17" in the text; newer JDKs may word them differently.
  - The binary-compatibility demonstrations (v1/v2 interface compiled separately) were run as shell sequences in scratch directories; the lesson shows them as a snippet plus outputs, so a reader cannot re-run them from the page alone.
  - HotSpot dispatch details (itable stub, vtable layout) rest on the OpenJDK HotSpot wiki pages, which are not versioned; they describe the design, not JDK 17 specifically. The text attributes the memory-reference counts to "the wiki".

## Blocking findings

None.

## Fixed in this run

| # | Location (before fix) | First-pass verdict | Claim (as written) | What is actually true | Evidence | Fix applied |
|---|----------|---------|--------------------|-----------------------|----------|---------------|
| 1 | README.md:116 | 💬 OPINION / ❓ UNVERIFIED | "collections, `Comparator`, JDBC drivers and every Spring service are built around interfaces, and most fintech services hide each payment provider behind one" | "every" and "most" have no source | n/a | "`List`, `Map`, `Comparator` and the other types you use daily are interfaces, and a service that talks to several payment providers can hide each one behind an interface" (cited) |
| 2 | README.md:125 (TL;DR) | ✏️ IMPRECISE | "HotSpot dispatches them through itables, which needs a search…; most call sites are monomorphic and equally cheap" | The itable search is the non-monomorphic case only | [S14](https://wiki.openjdk.org/display/HotSpot/InterfaceCalls): "in the general (non-monomorphic) case, an assembly-coded stub routine must fetch a list of implemented interfaces" | Scoped to "call sites that see several receiver classes" |
| 3 | README.md:340 | ✏️ IMPRECISE | "Until Java SE 7, every interface method was abstract" | Ambiguous about SE 7 itself | [S5 §9.4](https://docs.oracle.com/javase/specs/jls/se7/html/jls-9.html#jls-9.4): "Every method declaration in the body of an interface is implicitly abstract" | "Up to and including Java SE 7, every interface method was implicitly abstract" |
| 4 | README.md:397 | ✏️ IMPRECISE | "If two default methods (or a default and an abstract method) remain, the class does not compile…" | JLS §8.4.8.4 has an exception when the abstract method comes from a superclass | [S2 §8.4.8.4](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.4) | "…or a default and an abstract interface method…" |
| 5 | README.md:334 | ❓ UNVERIFIED | "`total(ArrayList<Long>)` rejects a `LinkedList` and the list returned by `List.of`" | The API does not state the class returned by `List.of` | n/a | Dropped the `List.of` part |
| 6 | README.md:605 | ✏️ IMPRECISE | annotation "has no effect at run time by itself; tools and frameworks read it"; "an annotation is not a type of the object" | JLS §9.7 says only "has no effect at run time"; the second phrase was loose | [S1 §9.7](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.7) | Quoted the JLS description; "an object is not an instance of the annotations on its class" |
| 7 | README.md:657 | ✏️ IMPRECISE | "Annotating every implementing method with `@Override` does not catch this case, because the method was not meant to override anything" | The reason is what `@Override` checks | [S1 §9.6.4.4](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6.4.4) | "`@Override` cannot help: it makes the compiler report a method that does not override anything, not one that starts to override something" |
| 8 | README.md:777, 846–848 | 💬 OPINION | "should not depend on…"; "a port shaped like one vendor leaks that vendor into every adapter"; "Do not create an interface for every class"; "both rely on the interface being the type of the dependency" (Mockito can mock classes) | Unattributed recommendations; the last one is over-general | [S19](https://alistair.cockburn.us/hexagonal-architecture/) | Rewritten as Cockburn's statements (intent, "A port identifies a purposeful conversation", his `RateRepository` interface example) and as a consequence of the Tutorials' stated benefit; the Mockito clause removed |
| 9 | questions.md `choose-abstract-class` | ✏️ IMPRECISE (blind solve) | "they must not be callable from other packages" | `protected` members are accessible from subclasses in other packages and from the same package | [S1 §6.6.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.6.2) | "they must not be part of the jobs' public API: callers should see only `run`"; option (d) now violates a stated requirement ("addable without editing the existing classes"). README.md:540 reworded the same way |
| 10 | questions.md `megamorphic-interface-call` | ✏️ IMPRECISE (blind solve) | Option (c) "the receiver count is the cost, not the kind of type"; explanation "small next to losing inlining" | The wiki counts 6 memory references for an itable stub vs 3 for a vtable stub; the comparison with inlining had no source | [S14](https://wiki.openjdk.org/display/HotSpot/InterfaceCalls), [S15](https://wiki.openjdk.org/display/HotSpot/VirtualCalls): "3 memory references and two nonlocal jumps" | (c): "the receiver count is the main cost, and only a benchmark and the JIT's inlining decisions can show what the change would gain"; explanation states the 6-vs-3 counts and that the call stays megamorphic |
| 11 | README.md:899 | ✏️ IMPRECISE | "…or, for a default method, keep working" | Contradicted by the collisions in the next item | [S3 §13.5.7](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.5.7) | "with a default method they usually keep working, except in the collisions of the next item" |
| 12 | README.md:712–713 | 💬 OPINION | "review the classes…, and override the defaults…"; "prefer adding a default method…, avoid generic names such as `refund` or `close`" | Unattributed advice | [S11](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/Collections.java) | Rewritten as consequences (which classes run the default; what each kind of addition does); the naming advice removed |
| 13 | questions.md `fee-rules-output` | ❓ UNVERIFIED | "`BASE` is a `static` constant of the interface, inherited by the classes that implement it" (cited only §9.3) | Field inheritance from superinterfaces is §8.3 | [S2 §8.3](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.3): "A class inherits from its direct superclass and direct superinterfaces all the non-private fields" | Added §8.3 and `Object.getClass()` footnotes |

## Advisories

- `README.md:301` "Declare variables, parameters and return types with the interface type…" is an instruction; the next paragraph attributes the practice to the Java Tutorials. Fine as is.
- `README.md:848` the last sentence ("An interface for a class that will never have a second implementation… adds a type without that benefit") is reasoning from the cited Tutorials benefit, not a sourced fact. Keep it phrased as a consequence.
- `README.md:478`, `questions.md` `choose-abstract-class`: the name "template method" is attributed only to Fowler's catalog (tier 2). The GoF book (Gamma et al., 1994) is the original source but was not opened; consider citing it if a freely accessible tier-1/2 excerpt is found.
- `README.md:651`: the v2d `UnsupportedOperationException` run is described in prose rather than shown as an output block; the quoted lines match the run exactly.
- `questions.md` `why-list-type`: the keyed option (b) is the longest option (length cue).
- `README.ru.md`: "подынтерфейс" follows Russian spelling rules (prefix + «и» → «ы»); some Russian Java texts write «подинтерфейс». Recorded in the glossary.

## Claims: README.md

Source keys (S1–S20) are listed under "Sources consulted". All accessed 2026-10-28.

| ID | Line | Claim | Risk | Verdict | Evidence |
|----|------|-------|------|---------|----------|
| C001 | 120 | `List`, `Map`, `Comparator` are interfaces | low | ✅ VERIFIED | S17 (Set tutorial: collection interfaces); S9 `public interface Comparator<T>` |
| C002 | 124 | A class has one direct superclass but can implement any number of interfaces | med | ✅ VERIFIED | S16 abstract.html: "you can extend only one class… whereas you can implement any number of interfaces" |
| C003 | 124 | A variable of an interface type can hold any object whose class implements it | low | ✅ VERIFIED | S1 ch. 9 intro: "may have as its value a reference to any instance of a class which implements" |
| C004 | 125 | Interface fields implicitly `public static final` | low | ✅ VERIFIED | S1 §9.3 |
| C005 | 125 | Methods implicitly `public`; abstract unless default/static/private | low | ✅ VERIFIED | S1 §9.4 |
| C006 | 125 | Interfaces have no instance variables and cannot be instantiated | med | ✅ VERIFIED | S1 ch. 9 intro: "Interfaces have no instance variables… may not be directly instantiated" |
| C007 | 126 | Abstract class: incomplete; fields, constructors, abstract methods; no `new`; non-abstract subclass implements all | med | ✅ VERIFIED | S2 §8.1.1.1, §8.4.3.1 |
| C008 | 127 | Default methods since Java 8 | high | ✅ VERIFIED | S6 §9.4 (SE 8 adds `default`); S5 §9.4 (SE 7 has none) |
| C009 | 127 | Class hierarchy wins, then more specific interface, else override and may call `X.super.m()` | high | ✅ VERIFIED | S16 override.html "Interface Methods"; S2 §8.4.8, §8.4.8.4; S4 §15.12.1 |
| C010 | 128 | Adding an abstract method is binary compatible; old implementations throw `AbstractMethodError` when it is called | high | ✅ VERIFIED | S3 §13.5.4; S4 §15.12.4.4; execution (evo demo) |
| C011 | 128 | A new default can collide with an existing method | med | ✅ VERIFIED | S3 §13.5.7; execution |
| C012 | 129 | Calls through an interface type compile to `invokeinterface` | med | ✅ VERIFIED | S4 §15.12.3 (invocation mode interface); execution (javap, B29) |
| C013 | 129 | Non-monomorphic interface calls search the receiver's interfaces; vtable calls do not; monomorphic sites optimized alike | high | ✅ VERIFIED | S14; S15 (after fix 2) |
| C014 | 135 | JLS: interfaces give unrelated classes a common supertype; interface-typed variable refers to any implementing instance | low | ✅ VERIFIED | S1 ch. 9 intro |
| C015 | 135 | Implementing class must provide every abstract method or be `abstract` | low | ✅ VERIFIED | S2 §8.1.1.1 ("compile-time error if a normal class that is not abstract has an abstract method"); S16 usinginterface.html |
| C016 | 137–174 | `Payments.java` and its output | low | ✅ VERIFIED | Execution B01 |
| C017 | 176 | The method of the object's class runs | low | ✅ VERIFIED | S4 §15.12.4.4 |
| C018 | 177 | Interface methods implicitly `public`; overriding must not reduce access; missing `public` is a compile error | med | ✅ VERIFIED | S1 §9.4; S2 §8.4.8.3; execution (javac error) |
| C019 | 178–187 | `javap -p` output for the interface | low | ✅ VERIFIED | Execution |
| C020 | 189 | Having the methods is not enough; the class or a superclass must be declared to implement | med | ✅ VERIFIED | S1 ch. 9 intro: "It is not sufficient that the class happen to implement all the abstract methods" |
| C021 | 193 | Extend one class, implement any number; Tutorials: "multiple inheritance of type" | low | ✅ VERIFIED | S16 abstract.html; S16 multipleinheritance.html |
| C022 | 193 | `implements` follows `extends`, comma-separated | low | ✅ VERIFIED | S16 usinginterface.html |
| C023 | 193 | An interface can extend several interfaces | low | ✅ VERIFIED | S1 ch. 9 intro ("one or more other interfaces"); §9.1.3 |
| C024 | 196–200 | `SavingsAccount extends Account implements Comparable…, Serializable` snippet | low | ✅ VERIFIED | S2 §8.1.5 grammar; blind-solve compile of the same declaration |
| C025 | 202 | An object has the types of its class and of the interfaces it implements | low | ✅ VERIFIED | S16 multipleinheritance.html: "An object can have multiple types" |
| C026 | 202 | A class implements all interfaces of its superclasses and direct superinterfaces | med | ✅ VERIFIED | S1 ch. 9 intro: "A class necessarily implements all the interfaces that its direct superclasses and direct superinterfaces do" |
| C027 | 208 | Field: implicitly `public static final`, must have an initializer | med | ✅ VERIFIED | S1 §9.3, §9.3.1: "must have a variable initializer" |
| C028 | 209 | Method without default/static/private: implicitly abstract, body `;` | low | ✅ VERIFIED | S1 §9.4, §9.4.3 |
| C029 | 210 | Implicitly public unless private; never protected, package access, final, synchronized, native | high | ✅ VERIFIED | S1 §9.4: "may not be declared with protected or package access, or with the modifiers final, synchronized, or native" |
| C030 | 211 | default/static/private methods have a block body | low | ✅ VERIFIED | S1 §9.4.3 |
| C031 | 212 | Nested classes/interfaces implicitly `public static` | low | ✅ VERIFIED | S1 §9.5 |
| C032 | 213 | No instance variables or constructors; body declares only fields, methods, classes, interfaces | med | ✅ VERIFIED | S1 ch. 9 intro; §9.1.5 grammar |
| C033 | 215 | An interface cannot be `final`; can be `sealed` | low | ✅ VERIFIED | S1 ch. 9 intro: "Unlike a class, an interface cannot be declared final. However, an interface may be declared sealed" |
| C034 | 219 | Abstract class = incomplete or to be considered incomplete; only abstract classes declare abstract methods | med | ✅ VERIFIED | S2 §8.1.1.1; §8.4.3.1 (enum exception not relevant to classes) |
| C035 | 219 | Abstract class: instance fields, concrete methods with any access, constructors that run for subclass objects | low | ✅ VERIFIED | S16 abstract.html; S2 §8.1.1.1 |
| C036 | 221–276 | `Accounts.java` and its output | low | ✅ VERIFIED | Execution B05 |
| C037 | 278 | Subclass creation runs the abstract class's constructor and field initializers | low | ✅ VERIFIED | S2 §8.1.1.1 |
| C038 | 278 | A constructor can never be `abstract` | low | ✅ VERIFIED | S2 §8.8.3 |
| C039 | 279 | Non-abstract subclass must implement every abstract method | low | ✅ VERIFIED | S2 §8.4.3.1 |
| C040 | 280 | Abstract method cannot be private, static, final, native, strictfp, synchronized | high | ✅ VERIFIED | S2 §8.4.3: "abstract also contains any one of the keywords private, static, final, native, strictfp, or synchronized" |
| C041 | 280 | A class cannot be both `final` and `abstract` | low | ✅ VERIFIED | S2 §8.1.1.2 |
| C042 | 281 | `new Statement() {…}` declares an anonymous class implementing the interface | low | ✅ VERIFIED | S4 §15.9.1: "an anonymous direct subclass of Object that implements I is declared" |
| C043 | 285 | Interfaces may not be directly instantiated; `new` on an abstract class is a compile-time error | low | ✅ VERIFIED | S1 ch. 9 intro; S2 §8.1.1.1 |
| C044 | 285 | A variable of either type holds an object of a concrete class | low | ✅ VERIFIED | S1 ch. 9 intro; S2 Example 8.1.1.1-1 |
| C045 | 291–297 | Seven javac 17 error messages | med | ✅ VERIFIED | Execution: each case compiled separately (errs/e1–e8) |
| C046 | 303–332 | `Totals.java` and its output | low | ✅ VERIFIED | Execution B07 |
| C047 | 334 | Tutorials: interface types are "a strongly recommended programming practice"; change implementation via the constructor; no dependency on implementation-only methods | med | ✅ VERIFIED | S17: "This is a strongly recommended programming practice because it gives you the flexibility to change implementations merely by changing the constructor" |
| C048 | 334 | `batch.ensureCapacity(10_000)` through `List<Long>`: `cannot find symbol` | low | ✅ VERIFIED | Execution; S4 §15.12.1 (type to search is the compile-time type) |
| C049 | 334 | `total(ArrayList<Long>)` would not accept the `LinkedList` | low | ✅ VERIFIED | Type rules (LinkedList is not a subclass of ArrayList, S8 class hierarchy); fix 5 |
| C050 | 340 | SE 7: all interface methods implicitly abstract | high | ✅ VERIFIED | S5 §9.4 (fix 3) |
| C051 | 340 | SE 8 added default and static; SE 9 added private | high | ✅ VERIFIED | S6 §9.4 modifiers "public abstract default static strictfp"; S7 §9.4 "public private abstract default static strictfp"; S13 Release 9 |
| C052 | 342 | Default method: instance method with body serving classes that do not override it | low | ✅ VERIFIED | S1 §9.4 |
| C053 | 342 | JEP 126 quote "not being able to add methods to widely-used interfaces", `Collection`, `List` | med | ✅ VERIFIED | S12 Description |
| C054 | 342 | `Collection.removeIf` is a default method since 1.8 | med | ✅ VERIFIED | S8 Collection: "default boolean removeIf… Since: 1.8" |
| C055 | 343 | Static interface method: called by interface name, never through an instance, not inherited by classes or subinterfaces | high | ✅ VERIFIED | S1 §9.4; S4 §15.12.3 ("must not be a static method declared in an interface"); S2 §8.4.8 ("does not inherit private or static methods from its superinterface types"); S1 §9.4.1 |
| C056 | 343 | Tutorials suggest static methods for interface-specific helpers | low | ✅ VERIFIED | S16 defaultmethods.html: "easier for you to organize helper methods" |
| C057 | 344 | JEP 213: private methods let "non abstract methods of an interface" share code; neither inherited nor overridden | med | ✅ VERIFIED | S13; S1 §9.4: "private interface methods, which are neither inherited nor overridden" |
| C058 | 346–391 | `FeePolicies.java` and its output | low | ✅ VERIFIED | Execution B09 |
| C059 | 393 | A lambda needs an interface with exactly one abstract method | med | ✅ VERIFIED | S4 §15.27.3; S1 §9.8 |
| C060 | 393 | `p.flat(25)`: `illegal static interface method call`; `Card.flat(25)`: `cannot find symbol` | med | ✅ VERIFIED | Execution (errs/Call.java); S4 §15.12.3; S2 §8.4.8 |
| C061 | 393 | A default `toString` is an error: message text; reason: classes inherit `Object`'s implementation | med | ✅ VERIFIED | Execution; S1 §9.4.1.2 |
| C062 | 397 | Tutorials' two principles | low | ✅ VERIFIED | S16 override.html: "Instance methods are preferred over interface default methods"; "Methods that are already overridden by other candidates are ignored" |
| C063 | 397 | JLS: no inheritance of an interface method when a superclass concrete method has the (sub)signature or another inherited method overrides it | high | ✅ VERIFIED | S2 §8.4.8 conditions |
| C064 | 397 | Remaining default-default or default-abstract-interface conflicts: compile error until overridden; `InterfaceName.super.method()` | high | ✅ VERIFIED | S2 §8.4.8.4; S4 §15.12.1; S16 (fix 4) |
| C065 | 399–408 | Diagram: own method → class chain → most specific default → compile error | med | ✅ VERIFIED | S16 override.html; S2 §8.4.8, §8.4.8.4 |
| C066 | 410–447 | `Defaults.java` and its output | low | ✅ VERIFIED | Execution B12 |
| C067 | 449–457 | javac 17 "inherits unrelated defaults" message | low | ✅ VERIFIED | Execution (Clash.java) |
| C068 | 459 | `X.super.m()` only for direct superinterfaces with no more specific direct supertype; `Instrument.super.label()` gives `not an enclosing class: Instrument` | high | ✅ VERIFIED | S4 §15.12.1: "compile-time error if I is not a direct superinterface of E, or if there exists some other direct superclass or direct superinterface of E, J, such that J is a subclass or subinterface of I"; execution (G.java) |
| C069 | 459 | Compiled to `invokespecial` of the interface method; no dynamic lookup | med | ✅ VERIFIED | Execution (javap of `Defaults$Subscription`); S4 §15.12.4.4 ("If the invocation mode is super, overriding is not allowed") |
| C070 | 460 | Default + abstract with same signature conflict; JLS rationale about the abstract method's contract; javac message | med | ✅ VERIFIED | S1 §9.4.1.3 discussion; S2 §8.4.8.4; execution (e2/Clash.java) |
| C071 | 461 | A subinterface or abstract class can redeclare a default as abstract | med | ✅ VERIFIED | S16 defaultmethods.html "Redeclare the default method, which makes it abstract"; S2 §8.4.3.1 "An instance method that is not abstract can be overridden by an abstract method"; execution (H.java) |
| C072 | 467–472 | Comparison table (six rows) | med | ✅ VERIFIED | S1 ch. 9 intro, §9.1.5, §9.3, §9.4, §9.4.3, §9.4.1.2; S2 §8.1.1.1, §8.4.3; S16 abstract.html |
| C073 | 474 | Tutorials' decision list (both lists) | med | ✅ VERIFIED | S16 abstract.html "Which should you use, abstract classes or interfaces?" (paraphrased faithfully) |
| C074 | 474 | `HashMap` extends `AbstractMap`, implements `Map`, `Cloneable`, `Serializable` | low | ✅ VERIFIED | S16 abstract.html |
| C075 | 478 | JLS example: `Point.move` calls abstract `alert()` | low | ✅ VERIFIED | S2 Example 8.1.1.1-1 |
| C076 | 478 | Fowler's "Form Template Method" description | med | ✅ VERIFIED | S18: "two methods in subclasses that perform similar steps in the same order"; "Get the steps into methods with the same signature… Then you can pull them up" |
| C077 | 480–533 | `Settlement.java` and its output | low | ✅ VERIFIED | Execution B15 |
| C078 | 539 | A `final` method cannot be overridden; an interface method cannot be `final` | low | ✅ VERIFIED | S2 §8.4.3.3; S1 §9.4 |
| C079 | 540 | `protected` steps: outside the package, only subclasses can use them; interface methods are public or private | med | ✅ VERIFIED | S1 §6.6.2; S1 §9.4 (fix 9) |
| C080 | 541 | An interface has no instance variables | low | ✅ VERIFIED | S1 ch. 9 intro |
| C081 | 543 | Coupling/fragile base class and constructor calls are covered in the inheritance lesson | low | ✅ VERIFIED | Cross-reference checked: `inheritance-and-polymorphism/README.md` sections "The fragile base class problem" and "Overridable calls in constructors" |
| C082 | 549 | `Comparable`: total ordering, natural ordering, `Collections.sort`/`Arrays.sort`, sorted map keys without a comparator | low | ✅ VERIFIED | S8 Comparable class description |
| C083 | 549 | Comparable is the Tutorials' example of an interface implemented by unrelated classes | low | ✅ VERIFIED | S16 abstract.html |
| C084 | 550 | `Comparator`: one abstract method `compare`; `equals` does not count; static `comparing`, `comparingLong`; default `reversed`, `thenComparing` | med | ✅ VERIFIED | S8 Comparator method summary (static/default/abstract tabs); S8 FunctionalInterface: Object methods do not count |
| C085 | 552–598 | `Sorting.java` and its output | low | ✅ VERIFIED | Execution B17 |
| C086 | 601 | `List.sort(null)` uses natural ordering | low | ✅ VERIFIED | S8 List.sort: "If the specified comparator is null then… natural ordering should be used" |
| C087 | 603 | Functional interface definition (not sealed, one abstract method apart from Object's) | high | ✅ VERIFIED | S1 §9.8 |
| C088 | 603 | Only a functional interface can be a lambda's target type; javac message for `PaymentMethod` | med | ✅ VERIFIED | S4 §15.27.3; execution (errs/f2) |
| C089 | 603 | `@FunctionalInterface` on a non-functional interface is an error (javac message); functional with or without annotation | med | ✅ VERIFIED | S1 §9.6.4.9; S8 FunctionalInterface; execution (errs/f1) |
| C090 | 605 | `Serializable` has no methods or fields and identifies serializability semantics | low | ✅ VERIFIED | S8 Serializable |
| C091 | 605 | `RandomAccess` is a marker interface; docs encourage `instanceof` checks | low | ✅ VERIFIED | S8 RandomAccess: "Generic list algorithms are encouraged to check whether the given list is an instanceof this interface" |
| C092 | 605 | JLS: an annotation associates information with a program element but has no effect at run time | low | ✅ VERIFIED | S1 §9.7 (fix 6) |
| C093 | 611 | JLS 13.5 lists effects of interface changes on pre-existing binaries | low | ✅ VERIFIED | S3 §13.5 intro |
| C094 | 615 | Add abstract method: recompile fails; links; call throws `AbstractMethodError` | high | ✅ VERIFIED | S2 §8.4.3.1; S3 §13.5.4; S4 §15.12.4.4; S10 invokeinterface; execution |
| C095 | 616 | Add default: compiles unless it clashes; ICCE at the call for two unrelated defaults | high | ✅ VERIFIED | S2 §8.4.8.3, §8.4.8.4; S3 §13.5.7; execution |
| C096 | 617 | Delete method: may cause linkage errors such as `NoSuchMethodError` | med | ✅ VERIFIED | S3 §13.5.4 and Example 13.5.4-1 |
| C097 | 618 | Make sealed: non-permitted classes fail to compile; ICCE when a non-permitted binary is loaded | high | ✅ VERIFIED | S2 §8.1.5; S3 §13.5.2 |
| C098 | 619 | Removing a superinterface can break binaries, e.g. `VerifyError` | med | ✅ VERIFIED | S3 §13.5.3 |
| C099 | 624–649 | v1/v2a snippet and the `AbstractMethodError` output | high | ✅ VERIFIED | Execution (evo/): exact message on JDK 17 |
| C100 | 651 | Recompile error text; v2d behaviour and `UnsupportedOperationException` text | med | ✅ VERIFIED | Execution (evo/ v2d) |
| C101 | 651 | Tutorials: default methods ensure binary compatibility with older code | low | ✅ VERIFIED | S16 defaultmethods.html |
| C102 | 655 | JLS 13.5.7 compares with adding a method to a non-final class; quote "can lead to unpredictable method behavior" | med | ✅ VERIFIED | S3 §13.5.7 |
| C103 | 657 | Silent override: selection finds the class method first; output text; no `-Xlint:all` warning on javac 17 | high | ✅ VERIFIED | S10 §5.4.6; execution (evo2/, `javac -Xlint:all` → no output) |
| C104 | 657 | `@Override` reports only methods that do not override | low | ✅ VERIFIED | S1 §9.6.4.4 (fix 7) |
| C105 | 658 | Package-private method "can override" the public interface method, is selected, `invokeinterface` throws `IllegalAccessError`; no message on JDK 17; first frame `Unsafe.throwIllegalAccessError`; recompile error | high | ✅ VERIFIED | S10 §5.4.5 (mA public, mC not private); S10 invokeinterface Run-time Exceptions; execution (evo2/) |
| C106 | 659 | Conflicting defaults: links, call throws ICCE with the quoted message | high | ✅ VERIFIED | S3 §13.5.7 Example 13.5.7-1; S4 §15.12.4.4; execution (evo3/) |
| C107 | 661 | `removeIf` default traverses with `iterator()` and removes with `Iterator.remove()` | med | ✅ VERIFIED | S8 Collection.removeIf Implementation Requirements |
| C108 | 661 | `Collections.synchronizedCollection` returns a class that overrides `forEach` and `removeIf` under its lock; comment "Override default methods in Collection" | med | ✅ VERIFIED | S11 lines 2129–2137 |
| C109 | 663–708 | `Wrappers.java` and its output | low | ✅ VERIFIED | Execution B21 |
| C110 | 710 | `Thread.holdsLock` semantics; traversal and removals in `LockedBatch` run without the lock | med | ✅ VERIFIED | S8 Thread.holdsLock; execution (lock held: false) |
| C111 | 712 | Defaults run in classes that do not override them; the JDK wrapper overrides them | low | ✅ VERIFIED | S2 §8.4.8; S11 (fix 12) |
| C112 | 713 | Default keeps old implementations linking (and working unless colliding); abstract → `AbstractMethodError`; JDK documents defaults under "Implementation Requirements" | med | ✅ VERIFIED | S3 §13.5.4, §13.5.7; S8 Collection.removeIf |
| C113 | 714 | Linkage errors after an upgrade mean inconsistent compilation; JLS guarantee | med | ✅ VERIFIED | S4 §15.12.4.4: "provided that all classes and interfaces in the program have been consistently compiled" |
| C114 | 718 | `AbstractList` "provides a skeletal implementation"; unmodifiable list needs only `get` and `size` | low | ✅ VERIFIED | S8 AbstractList class description |
| C115 | 720–754 | `LedgerView.java` and its output | low | ✅ VERIFIED | Execution B23 |
| C116 | 756 | Inherited methods come from `AbstractList`/`AbstractCollection`; `add(E)` calls `add(size(), e)`, which throws UOE unless overridden | med | ✅ VERIFIED | S8 AbstractList: "This implementation calls add(size(), e)"; add(int, E) "always throws an UnsupportedOperationException"; methods declared in AbstractCollection |
| C117 | 756 | `AbstractList` implements `equals`/`hashCode`; defaults may not | low | ✅ VERIFIED | S8 AbstractList method summary; S1 §9.4.1.2 |
| C118 | 758–773 | Diagram: `AbstractList` implements `List`; `ArrayList` and `LedgerView` extend `AbstractList` | low | ✅ VERIFIED | S8 ArrayList: "extends AbstractList<E> implements List<E>…"; B23 |
| C119 | 777 | Cockburn: ports, technology-specific adapters, the stated intent | med | ✅ VERIFIED | S19 "Intent: Allow an application to equally be driven by users, programs, automated test or batch scripts, and to be developed and tested in isolation…" |
| C120 | 777 | Cockburn's Java example: port is an interface `RateRepository`; adapter passed to the application's constructor | med | ✅ VERIFIED | S19 "Stage 3": `public interface RateRepository`; "pass the repository to use (real or mock) into the constructor" |
| C121 | 779–844 | `Checkout.java` and its output | low | ✅ VERIFIED | Execution B26 |
| C122 | 846 | Cockburn lists an in-memory "mock" database adapter for the database port | low | ✅ VERIFIED | S19: "an adapter to a 'mock' database, one that sits in memory" |
| C123 | 847 | Quote "A port identifies a purposeful conversation." | low | ✅ VERIFIED | S19 |
| C124 | 848 | Tutorials' benefit: change the implementation without changing users | low | ✅ VERIFIED | S17 |
| C125 | 870–877 | Interface invocation mode; javap excerpt (`invokevirtual`/`invokeinterface`) | med | ✅ VERIFIED | S4 §15.12.3; execution (Calls.java) |
| C126 | 879 | `FeePolicy.flat` → `invokestatic` InterfaceMethod; `CardPayment.super.label()` → `invokespecial` InterfaceMethod | med | ✅ VERIFIED | Execution (javap of FeePolicies and `Defaults$Subscription`) |
| C127 | 883 | `invokeinterface` resolves, then selects like `invokevirtual` (class, superclasses, maximally specific defaults); ICCE, IAE, AME conditions | high | ✅ VERIFIED | S10 invokeinterface Description and Run-time Exceptions; §5.4.6 |
| C128 | 884–885 | vtable prefix layout, 2–3 loads; no prefix scheme for interfaces; itable stub search; 6 memory references, 2 non-local jumps; most interface calls monomorphic, same optimizations | high | ✅ VERIFIED | S15; S14: "There is no simple prefixing scheme…", "six memory references and two nonlocal jumps", "Nearly the same optimizations apply" |

Misconceptions (README.md:889–902) restate claims C006, C018, C004, C042, C037–C038, C034, C020, C055, C063–C064, C061, C094–C095, C103–C106, C087–C089 and C013 with the same footnotes; each was re-read against those rows. "An abstract class must have abstract methods" (894): S2 §8.1.1.1 ("or to be considered incomplete") and execution (`abstract class NoAbstractMethods { }` compiles). "In interviews" and "Check yourself" contain no factual claims.

## Code: README.md

| Block | Lines | Runtime | Command | Result |
|-------|-------|---------|---------|--------|
| B01 | 137–166 | Temurin 17.0.11 | `javac Payments.java && java Payments` | ✅ matches B02 |
| B03 | 180–187 | Temurin 17.0.11 | `javap -p 'Payments$PaymentMethod.class'` | ✅ exact |
| B04 | 196–200 | n/a | snippet | ✅ grammar checked (S2 §8.1.5) |
| B05 | 221–268 | Temurin 17.0.11 | `java Accounts` | ✅ matches B06 |
| B07 | 303–324 | Temurin 17.0.11 | `java Totals` | ✅ matches B08 |
| B09 | 346–379 | Temurin 17.0.11 | `java FeePolicies` | ✅ matches B10 (stack trace line numbers too) |
| B11 | 399–408 | Mermaid (web/node_modules) | `check_mermaid.py` | ✅ renders |
| B12 | 410–439 | Temurin 17.0.11 | `java Defaults` | ✅ matches B13 |
| B14 | 451–457 | Temurin 17.0.11 | `javac Clash.java` | ✅ exact |
| B15 | 480–525 | Temurin 17.0.11 | `java Settlement` | ✅ matches B16 |
| B17 | 552–592 | Temurin 17.0.11 | `java Sorting` | ✅ matches B18 |
| B19 | 624–641 | Temurin 17.0.11 | snippet; run as separate files v1/v2a/v2d + `javac -d out`, `java -cp out Refunds` | ✅ B20 and the prose outputs at 651 exact |
| B21 | 663–698 | Temurin 17.0.11 | `java Wrappers` | ✅ matches B22 |
| B23 | 720–741 | Temurin 17.0.11 | `java LedgerView` | ✅ matches B24 (stack trace too) |
| B25 | 758–773 | Mermaid | `check_mermaid.py` | ✅ renders |
| B26 | 779–835 | Temurin 17.0.11 | `java Checkout` | ✅ matches B27 |
| B28 | 852–866 | Mermaid | `check_mermaid.py` | ✅ renders |
| B29 | 872–877 | Temurin 17.0.11 | `javap -c Calls.class` (program in scratch `b11/`) | ✅ excerpt exact |
| — | 657–659 | Temurin 17.0.11 | evo2/ (Wallet, Acquirer), evo3/ (Reconciles/Settles) | ✅ quoted outputs exact |

## Code: questions.md

| Block | Question | Runtime | Result |
|-------|----------|---------|--------|
| Q-B06 | `fee-rules-output` | Temurin 17.0.11 (validator and manual run) | ✅ matches key |
| Q-B11 | `default-resolution-output` | Temurin 17.0.11 (validator and manual run) | ✅ matches key |
| snippets | `implicit-modifiers`, `missing-public`, `unrelated-defaults`, `static-interface-calls`, `which-functional`, `wrong-refund-channel` | Temurin 17.0.11 | ✅ compiled in scratch; error messages quoted in the explanations are exact |
| Q-B22 | `abstract-method-error` stem | Temurin 17.0.11 | ✅ message reproduced (evo/) |

## Questions: questions.md

Blind solve by an independent subagent (keys and explanations stripped), then compared with the keys.

| Q | Blind solve | Key | Distractors | Explanations | Verdict | Note |
|---|-------------|-----|-------------|--------------|---------|------|
| implicit-modifiers | a | a ✅ | b ✅ c ✅ d ✅ | ✅ S1 §9.3, §9.4 | ✅ | |
| missing-public | b | b ✅ | a ✅ c ✅ d ✅ | ✅ | ✅ | |
| what-compiles | c, d | [c, d] ✅ | a ✅ b ✅ | ✅ | ✅ | |
| fee-rules-output | exact | ✅ | n/a | ✅ (fix 13) | ✅ | |
| extends-implements | c | c ✅ | a ✅ b ✅ d ✅ | ✅ | ✅ | |
| why-list-type | b | b ✅ | a ✅ c ✅ d ✅ | ✅ | ✅ | length cue (advisory) |
| default-resolution-output | exact | ✅ | n/a | ✅ | ✅ | |
| unrelated-defaults | c | c ✅ | a ✅ b ✅ d ✅ | ✅ | ✅ | |
| static-interface-calls | a, d | [a, d] ✅ | b ✅ c ✅ | ✅ | ✅ | |
| choose-abstract-class | b | b ✅ | a ✅ c ✅ d ✅ | ✅ | ✅ | stem fixed (fix 9) |
| which-functional | a, b | [a, b] ✅ | c ✅ d ✅ | ✅ | ✅ | |
| explain-default-methods | open | checklist ✅ | n/a | ✅ | ✅ | blind answer covered i1–i5 |
| abstract-method-error | b | b ✅ | a ✅ c ✅ d ✅ | ✅ | ✅ | |
| wrong-refund-channel | b | b ✅ | a ✅ c ✅ d ✅ | ✅ | ✅ | (d) explanation sharpened |
| unlocked-removeif | a | a ✅ | b ✅ c ✅ d ✅ | ✅ S2 §8.4.3.6 | ✅ | |
| add-refund-safely | open | checklist ✅ | n/a | ✅ | ✅ | blind answer covered i1–i5 |
| megamorphic-interface-call | c | c ✅ | a ✅ b ✅ d ✅ | ✅ | ✅ | option (c) softened (fix 10) |
| skeletal-list | a | a ✅ | b ✅ c ✅ d ✅ | ✅ | ✅ | |

Validator: `node .claude/skills/write-questions/scripts/check_questions.mjs …/questions.md`: 18 questions, 41 points (junior 8, middle 15, senior 18), 0 errors, 0 warnings. Six questions per level, two interview-pool questions at senior and one each at junior and middle.

## Translations

### ru: README.ru.md

- Translated from: the current uncommitted `README.md` (`source_commit: null`; the repository has no commits). Canonical changed since then: cannot be determined from git; compared with the current file.
- Structure: identical sequence of 315 headings, paragraphs, list items, table rows and footnote definitions; identical footnote references paragraph by paragraph; 28 of 29 fenced blocks byte-identical (code comments kept in English); block 11 (Mermaid flowchart) has translated labels with the same nodes and edges and renders.
- Links: the same 12 links in the same order; same-page anchors adapted to the Russian headings (`#comparable-comparator-и-функциональные-интерфейсы`, `#скелетные-реализации`).
- Sentence-by-sentence back-translation: all FAITHFUL after the fixes below. Quotations from sources (JEP 126, JEP 213, JLS 13.5.7, AbstractList, Cockburn) are kept in English with a Russian rendering in parentheses, which adds no claim.
- Terminology: terms from `docs/glossary/ru.md`; new rows added for abstract class/method, adapter, class instance creation expression, concrete method, default method, functional interface, marker interface, maximally specific, method selection, multiple inheritance of type, port, seam, skeletal implementation, superinterface/subinterface, template method, test double.

| # | Location | Verdict | Canonical | Translation | Note |
|---|----------|---------|-----------|-------------|------|
| 1 | README.ru.md:540 (first draft) | ➕ ADDED | "Interface methods are `public` or `private`." | «бывают только `public` или `private`» | "только" removed |
| 2 | README.ru.md (first draft) | 🔤 TERM | first use of skeletal implementation, test double, method selection | Russian term only | English term added at first use, per glossary rule |

### ru: questions.ru.md

- Same ids, option letters and order, ✅/❌ marks, checklist ids, footnote references and code (296 structural units identical; code blocks byte-identical); no `yaml` blocks. The validator checks the translation against the canonical file: 0 errors.
- Distractors stay exactly as wrong: checked option by option, including the reworded `choose-abstract-class` stem («не должны входить в публичный API заданий: вызывающие должны видеть только `run`») and `megamorphic-interface-call` (c).
- All sentences FAITHFUL.

## Sources consulted

All accessed 2026-10-28.

1. S1 — [JLS SE 21, Chapter 9 Interfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html) (§9 intro, 9.1.3, 9.1.5, 9.3, 9.3.1, 9.4, 9.4.1, 9.4.1.2, 9.4.1.3, 9.4.3, 9.5, 9.6.4.4, 9.6.4.9, 9.7, 9.8) and [Chapter 6](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html) §6.6.2, tier 1
2. S2 — [JLS SE 21, Chapter 8 Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html) (8.1.1.1, 8.1.1.2, 8.1.5, 8.3, 8.4.3, 8.4.3.1, 8.4.3.3, 8.4.3.6, 8.4.8, 8.4.8.1, 8.4.8.3, 8.4.8.4, 8.8.3), tier 1
3. S3 — [JLS SE 21, Chapter 13 Binary Compatibility](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html) (13.5.2–13.5.7), tier 1
4. S4 — [JLS SE 21, Chapter 15 Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html) (15.9.1, 15.12.1, 15.12.3, 15.12.4.4, 15.27.3), tier 1
5. S5 — [JLS SE 7, §9.4](https://docs.oracle.com/javase/specs/jls/se7/html/jls-9.html#jls-9.4), tier 1
6. S6 — [JLS SE 8, §9.4](https://docs.oracle.com/javase/specs/jls/se8/html/jls-9.html#jls-9.4), tier 1
7. S7 — [JLS SE 9, §9.4](https://docs.oracle.com/javase/specs/jls/se9/html/jls-9.html#jls-9.4), tier 1
8. S8 — Java SE 21 API: [Collection](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html), [List](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html), [ArrayList](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html), [AbstractList](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/AbstractList.html), [Comparable](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Comparable.html), [Comparator](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html), [FunctionalInterface](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/FunctionalInterface.html), [RandomAccess](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/RandomAccess.html), [Serializable](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/Serializable.html), [Thread](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html), [Object](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html), tier 1
9. S9 — same as S8 (Comparator), tier 1
10. S10 — [JVMS SE 21, Chapter 5](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html) (5.4.5, 5.4.6) and [Chapter 6, invokeinterface](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.invokeinterface), tier 1
11. S11 — [OpenJDK jdk17u `java/util/Collections.java`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/Collections.java) (raw file, `SynchronizedCollection`), tier 1
12. S12 — [JEP 126](https://openjdk.org/jeps/126), tier 1
13. S13 — [JEP 213](https://openjdk.org/jeps/213), tier 1
14. S14 — [OpenJDK HotSpot Wiki: InterfaceCalls](https://wiki.openjdk.org/display/HotSpot/InterfaceCalls), tier 1
15. S15 — [OpenJDK HotSpot Wiki: VirtualCalls](https://wiki.openjdk.org/display/HotSpot/VirtualCalls), tier 1
16. S16 — The Java Tutorials (JDK 8): [createinterface](https://docs.oracle.com/javase/tutorial/java/IandI/createinterface.html), [usinginterface](https://docs.oracle.com/javase/tutorial/java/IandI/usinginterface.html), [abstract](https://docs.oracle.com/javase/tutorial/java/IandI/abstract.html), [defaultmethods](https://docs.oracle.com/javase/tutorial/java/IandI/defaultmethods.html), [override](https://docs.oracle.com/javase/tutorial/java/IandI/override.html), [multipleinheritance](https://docs.oracle.com/javase/tutorial/java/IandI/multipleinheritance.html), tier 1
17. S17 — [The Java Tutorials: The Set Interface](https://docs.oracle.com/javase/tutorial/collections/interfaces/set.html), tier 1
18. S18 — [Martin Fowler, Refactoring catalog: Form Template Method](https://refactoring.com/catalog/formTemplateMethod.html), tier 2
19. S19 — [Alistair Cockburn, Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture/), tier 2
20. S20 — Execution on Temurin 17.0.11+9 (all runs listed under "Code")
