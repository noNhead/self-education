---
id: java.oop.solid
checked_at: 2026-10-29
checked_by: verify-content (claude-opus-5-5)
result: pass
files:
  - path: README.md
    revision: "uncommitted changes on e4c9c00 (stub committed; lesson body new)"
    status: draft -> verified
  - path: questions.md
    revision: "uncommitted (new file) on e4c9c00"
    status: draft -> verified
  - path: README.ru.md
    revision: "uncommitted (new file) on e4c9c00"
    status: draft -> verified
  - path: questions.ru.md
    revision: "uncommitted (new file) on e4c9c00"
    status: draft -> verified
counts:
  claims: 109
  verified: 109
  blocking: 0
  advisories: 5
  code_blocks: 20
  questions: 17
---

# Verification ledger: Design principles: SOLID

## Summary

- Result: **PASS**
- Checked: 109 claims in `README.md` (question explanations are checked per item in the Questions table), 20 code blocks in the lesson (8 runnable, all executed; 3 snippets; 8 output blocks; 1 Mermaid diagram), 2 extra compile checks, 17 questions (1 `output` item executed by the validator), 2 translations.
- Blocking findings: 0 (after Fix mode; 14 findings fixed during the run, listed below). Advisories: 5.
- Not checked / residual risk: Martin's *Clean Architecture* (2017) could not be opened (paywalled; the O'Reilly preview returned 403), so the lesson does not attribute the "actor" wording of SRP to Martin; it uses his freely available 2014 formulation ("a single tightly coupled group of people…") instead. Bertrand Meyer's *Object-Oriented Software Construction* was not opened; Meyer's role is stated only as Martin reports it (1996 column, 2014 post). Several Martin sources are Wayback Machine copies of Object Mentor and Google Sites pages; they were fetched with `curl` and read as text (PDFs via `pdftotext`).

## Blocking findings

None open. Findings raised and fixed during this run (Fix mode), each re-verified:

| # | Location | Verdict | Claim (as first written) | What is actually true | Evidence | Fix applied |
|---|----------|---------|--------------------------|-----------------------|----------|-------------|
| 1 | README.md Junior | ❓ UNVERIFIED | "the compiler checks none of them" | No source states this absence; Martin calls them not rules or laws | S02 | Rewritten as "design advice, not rules of the Java language", attributed to Martin |
| 2 | README.md Middle LSP | ❓ UNVERIFIED | "an overriding method may throw any unchecked exception" (no citation) | JLS §8.4.8.3 restricts only checked exceptions; UOE extends RuntimeException; §11.1.1 defines unchecked | S30, S31, S27 | Citations added; wording made precise |
| 3 | README.md Middle ISP | ✏️ IMPRECISE | "classes … have to provide empty implementations, which he notes leads to LSP violations" | Martin says nil implementations are forced on derivatives, and that adding the methods to the base class as nil virtual functions violates LSP | S11 | Reworded to match |
| 4 | README.md Middle ISP | 💬 OPINION | "so the split costs nothing at the implementation side" | Not supported | S30 (§8.1.5) | Replaced with the JLS fact that a class lists all implemented interfaces |
| 5 | README.md Senior | 💬 OPINION | "a practical order: write the direct code; when the second variant arrives…" | Unattributed recommendation | S06, S17 | Rewritten as a synthesis of Martin's strategic closure and Fowler's Yagni, both cited |
| 6 | README.md Senior | 💬 OPINION | "An interface still pays off when … crosses a module or team boundary" | Unattributed | S18 | Replaced with Fowler's own scope (interfaces without multiple implementations) |
| 7 | README.md Senior | ❓ UNVERIFIED | "the trade-off is a frequent senior interview topic" | No source | — | Removed |
| 8 | README.md Senior table | ✏️ IMPRECISE | "New operation: add a method to the interface and edit every implementation" | A default method is also possible | S30 (§8.1.5) | "(or give it a default body)" added |
| 9 | README.md Senior table/text | 🕓 UNSCOPED | "outsiders cannot add variants at all"; "only the permitted subtypes exist" | A `non-sealed` permitted subtype "reverts to being open for extension by unknown subclasses" | S33 | Scoped with the `non-sealed` exception |
| 10 | README.md Senior table, TL;DR | ✏️ IMPRECISE | "Add one class; no existing code changes"; "breaks every switch" | The class must still be registered where instances are chosen; only exhaustive switches without `default` break | S20, S35 | Both reworded |
| 11 | README.md Senior | 💬 OPINION | "Two defences follow from the contracts: … should …" | Unattributed advice | S25, S26 | Replaced with the API docs' pointer to `Collectors.toCollection(Supplier)` and a "can copy" statement |
| 12 | README.md Senior | ❓ UNVERIFIED | "Testability is the most common practical reason given"; "the cheapest test seam there is" | Fowler: "A common reason people give…"; superlative unsupported | S14 | "a common reason"; superlative removed, replaced with the JLS §9.8 fact |
| 13 | README.md Senior | ✏️ IMPRECISE | "Fowler describes Yagni as an Extreme Programming practice" | Fowler: "a mantra from ExtremeProgramming" | S17 | Wording aligned |
| 14 | questions.md `tolist-incident` | ▶️ CODE-FAIL risk | Stack trace written before it was produced | Trace must come from a run | JDK 17.0.11 run | Trace reproduced on JDK 17.0.11 (lines 142/147 match); stem now says "running on JDK 17" |

## Advisories

- `questions.md`: the keyed option was the longest in several items (`heuristics-not-rules`, `interface-per-class`, and to a lesser degree `ocp-switch`, `fat-provider`, `tolist-incident`, `list-of-lsp`). Distractors in the first two were lengthened; the others remain somewhat longer (cue risk, not ambiguity).
- `questions.md` `srp-smells` (b): the blind solver hesitated on whether "eleven constructor parameters" *points to* an SRP problem; the key (✅) rests on the Spring reference's wording ("bad code smell, implying that the class likely has too many responsibilities"). Not ambiguous in the keyed direction, but the item tests a smell, not a proof.
- `README.md`: several Martin sources (S01–S05, S07–S13) are archived copies; if the Wayback Machine becomes unavailable, the footnotes lose their target. Martin's blog posts on blog.cleancoder.com (S06, S08, S09, S12) are live.
- `README.md` Junior table: Martin's one-line statements are quoted verbatim, including his "a classes behavior" typo.
- `README.md` mentions Spring's constructor-injection advice; the Spring reference is the current (unversioned) page.

## Claims: README.md

Sources are listed at the end (S01…S38). Excerpts are short; "≈" marks a paraphrase.

| ID | Section | Claim | Risk | Verdict | Evidence |
|----|---------|-------|------|---------|----------|
| C001 | Why it matters | The principles give names to design problems (cubby-holes for good/bad code feelings) | low | ✅ VERIFIED | S02: "They give a name to a concept so that you can talk and reason about that concept" |
| C002 | TL;DR, Junior | SOLID = five principles of class design collected by Martin: SRP, OCP, LSP, ISP, DIP | med | ✅ VERIFIED | S01: "The first five principles are principles of class design" (list) |
| C003 | TL;DR, Junior | Martin calls them heuristics, not rules or laws; to be applied with judgement | med | ✅ VERIFIED | S02: "The SOLID principles are not rules. They are not laws."; "These principles are heuristics"; "Principles have to be applied with judgement" |
| C004 | Junior | "no proof that they always work"; rote application as bad as none | med | ✅ VERIFIED | S02: "no proof that they always work"; "If they are applied by rote it is just as bad as if they are not applied at all" |
| C005 | Junior table | Five one-line statements quoted | high | ✅ VERIFIED | S01 (verbatim, including "a classes behavior") |
| C006 | TL;DR | SRP: one reason to change; reasons tied to people | med | ✅ VERIFIED | S04 "THERE SHOULD NEVER BE MORE THAN ONE REASON…"; S06 "This principle is about people." |
| C007 | TL;DR, Middle OCP | No significant program can be 100% closed; closure must be strategic | med | ✅ VERIFIED | S07 "Strategic Closure": "no significant program can be 100% closed"; "it must be strategic" |
| C008 | TL;DR, Middle LSP | Precondition no stronger, postcondition no weaker, no new exceptions | high | ✅ VERIFIED | S10 Fig. 4 and §5.2.2 (pre-condition rule, post-condition rule, exception rule); S09 Meyer's rule |
| C009 | TL;DR, Middle ISP | Clients should not be forced to depend on what they do not use | med | ✅ VERIFIED | S11: "CLIENTS SHOULD NOT BE FORCED TO DEPEND UPON INTERFACES THAT THEY DO NOT USE." |
| C010 | TL;DR, Middle DIP | High-level and low-level both depend on abstractions | med | ✅ VERIFIED | S12 statement A and B |
| C011 | TL;DR, Senior | `Collection` marks mutators optional; `List.of`, `Stream.toList()` mutators always throw UOE | high | ✅ VERIFIED | S22 "Such methods are marked 'optional operation'"; S23 Unmodifiable Lists "will always cause UnsupportedOperationException"; S25 toList() |
| C012 | TL;DR, Senior | Sealed + exhaustive switch: new op touches no type; new variant breaks exhaustive switches without default; compiler lists them | high | ✅ VERIFIED | S35 exhaustiveness; S20 "the compiler will remind us which switches need to be extended"; compile run (2 errors) |
| C013 | TL;DR, Senior | DIP principle / DI technique / container framework | med | ✅ VERIFIED | S12; S14 (three styles of DI); S15; S21 "The container then injects those dependencies" |
| C014 | Junior | FeeDemo output 10150 / 10030 | — | ✅ VERIFIED | B01 run |
| C015 | Junior bullets | S/O/L/I/D one-liners applied to FeeDemo | low | ✅ VERIFIED | S04, S07, S09, S11, S12 (definitions applied to the shown code) |
| C016 | Junior | Calls through the interface type run the object's class method (link to dispatch lessons) | low | ✅ VERIFIED | B01 output; linked verified lessons |
| C017 | Middle SRP | First wording "There should never be more than one reason…"; responsibility = "a reason for change" | high | ✅ VERIFIED | S04 (verbatim) |
| C018 | Middle SRP | 2014: module answers to "a single person, or rather, a single tightly coupled group…" | high | ✅ VERIFIED | S06 (verbatim) |
| C019 | Middle SRP | Employee with calculatePay, reportHours, save; CFO/COO/CTO | med | ✅ VERIFIED | S06 |
| C020 | Middle SRP | "Gather together the things that change for the same reasons…" | med | ✅ VERIFIED | S06 (verbatim) |
| C021 | Middle SRP | Coupled responsibilities: "may impair or inhibit the class' ability to meet the others" | med | ✅ VERIFIED | S04 (verbatim) |
| C022 | Middle SRP | Payments output | — | ✅ VERIFIED | B04 run |
| C023 | Middle SRP | `Modem` interface: dial, hangup, send, recv; two responsibilities | med | ✅ VERIFIED | S04 Listing 9-1 and text |
| C024 | Middle SRP smells | "This is the reason we do not put SQL in JSPs"; business rules "should not know the database schema" | med | ✅ VERIFIED | S06 (verbatim) |
| C025 | Middle SRP smells | Spring: many constructor arguments "a bad code smell", class likely has too many responsibilities | med | ✅ VERIFIED | S21 "a large number of constructor arguments is a bad code smell, implying that the class likely has too many responsibilities" |
| C026 | Middle SRP smells | Changes requested by unrelated teams → more than one group | low | ✅ VERIFIED | S06 (definition applied) |
| C027 | Middle OCP | Credited to Meyer, 1988, *Object Oriented Software Construction*; Martin's paraphrase quoted | high | ✅ VERIFIED | S07 "Bertrand Meyer… as long ago as 1988 when he coined…", "To paraphrase him"; footnote "Object Oriented Software Construction… 1988"; S09 "In 1988… Meyer" |
| C028 | Middle OCP | Mechanism is abstraction; module depending on fixed abstraction closed, extended by new derivatives | med | ✅ VERIFIED | S07 "Abstraction is the Key" |
| C029 | Middle OCP | Type-code switch must be modified; "repeated over and over again… all over the application"; hunting for every place | med | ✅ VERIFIED | S07 Listing 1 discussion (quoted with ellipsis) |
| C030 | Middle OCP | Fowler: Replace Conditional with Polymorphism; each branch becomes a method of a class | med | ✅ VERIFIED | S19 sketch (switch → per-class `plumage` getters) |
| C031 | Middle OCP | Fees output 300 / 25 / 100 | — | ✅ VERIFIED | B07 run |
| C032 | Middle OCP | `FeePolicy` has one abstract method → functional interface | med | ✅ VERIFIED | S29 §9.8 "an interface that is not declared sealed and has just one abstract method" (FeePolicy is not sealed) |
| C033 | Middle OCP | Replace Type Code with Subclasses, alias Replace Type Code with State/Strategy; ends with one switch in a factory | med | ✅ VERIFIED | S20b: aliases "Replace Type Code with State/Strategy, Extract Subclass"; "after" sketch has one `switch` in `createEmployee` |
| C034 | Middle OCP | Always some change a module is not closed against; designer chooses most probable changes | med | ✅ VERIFIED | S07 "there will always be some kind of change against which it is not closed"; "most probable changes" |
| C035 | Middle OCP | 2013: principle does not mean never changing source; new behaviour mostly as new code | med | ✅ VERIFIED | S08 (≈ "doesn't mean you never change source code"; add behaviour mostly through new code) |
| C036 | Middle LSP | Liskov–Wing: subtype objects "ought to behave the same…as far as anyone or any program…can tell" | high | ✅ VERIFIED | S10 §1 (verbatim) |
| C037 | Middle LSP | Any property provable about supertype objects should hold for subtype objects | high | ✅ VERIFIED | S10 abstract; "Subtype Requirement" |
| C038 | Middle LSP | Stack/queue with put/get; signature rules allow either as subtype; program for stack unlikely to work with queue | med | ✅ VERIFIED | S10 §1 (≈ "stacks and queues might both have a put method… a get method… unlikely to work correctly") |
| C039 | Middle LSP table | Precondition rule meaning | high | ✅ VERIFIED | S10 §5.2.2 "can be called at least in any state required by the supertype" |
| C040 | Middle LSP table | Postcondition rule meaning | high | ✅ VERIFIED | S10 "the subtype method's post-condition can be stronger…"; Fig. 4 implication |
| C041 | Middle LSP table | Exception rule; caller "should not expect to handle an unknown exception" | high | ✅ VERIFIED | S10 (verbatim) |
| C042 | Middle LSP table | Constraint/history rule; "the bag's bound does not change" | high | ✅ VERIFIED | S10 §2 and Fig. 4 (verbatim example) |
| C043 | Middle LSP | Martin's LSP statement quoted | med | ✅ VERIFIED | S09 (verbatim, upper case in source) |
| C044 | Middle LSP | 2020: "A program that uses an interface must not be confused by an implementation of that interface." | med | ✅ VERIFIED | S13 (verbatim) |
| C045 | Middle LSP | Meyer's rule quoted via Martin | high | ✅ VERIFIED | S09 "…you may only replace its precondition by a weaker one, and its postcondition by a stronger one" |
| C046 | Middle LSP | Square/Rectangle: setting width changes height; function setting both and checking area fails | med | ✅ VERIFIED | S09 "Square and Rectangle, a More Subtle Violation" (function g with assertion) |
| C047 | Middle LSP | "the validity of a model can only be expressed in terms of its clients" | med | ✅ VERIFIED | S09 "Validity is not Intrinsic" (verbatim) |
| C048 | Middle LSP | Accounts output | — | ✅ VERIFIED | B09 run |
| C049 | Middle LSP | TermDeposit strengthens precondition and signals an exception not in the contract | med | ✅ VERIFIED | S10 pre-condition and exception rules applied to the documented contract |
| C050 | Middle LSP | UOE is a RuntimeException; unchecked; overriding rules restrict only checked exceptions | high | ✅ VERIFIED | S27 "extends RuntimeException"; S31 "The unchecked exception classes are the run-time exception classes…"; S30 §8.4.8.3 "may not be declared to throw more checked exceptions" |
| C051 | Middle LSP | Rounded-up withdrawal would break the postcondition | low | ✅ VERIFIED | S10 post-condition rule; S09 |
| C052 | Middle LSP | javac 17 reports `incompatible types: TermDeposit cannot be converted to Withdrawable` | high | ✅ VERIFIED | Compile run X01 (JDK 17.0.11) |
| C053 | Middle LSP smells | Martin's paper starts with a type test (RTTI) | low | ✅ VERIFIED | S09 "A Simple Example of a Violation of LSP": `typeid` |
| C054 | Middle LSP | Inheritance lesson shows Timestamp and Properties | low | ✅ VERIFIED | `../inheritance-and-polymorphism/README.md` Senior section (verified lesson) |
| C055 | Middle ISP | 2020: "Keep interfaces small so that users don't end up depending on things they don't need." | med | ✅ VERIFIED | S13 (verbatim) |
| C056 | Middle ISP | Fat interface = methods in groups, each serving different clients | med | ✅ VERIFIED | S11 "the interfaces of the class can be broken up into groups… Each group serves a different set of clients" |
| C057 | Middle ISP | Clients "will be affected by the changes that those other clients force upon the class" | med | ✅ VERIFIED | S11 (verbatim) |
| C058 | Middle ISP | Nil implementations forced; adding as nil virtual functions violates LSP | med | ✅ VERIFIED | S11 "will have to provide nil implementations"; "such a practice violates the Liskov Substitution Principle" |
| C059 | Middle ISP | Providers output | — | ✅ VERIFIED | B12 run |
| C060 | Middle ISP | Martin accepts non-cohesive objects; clients see cohesive interfaces | med | ✅ VERIFIED | S11 "The ISP acknowledges that there are objects that require non-cohesive interfaces…" |
| C061 | Middle ISP | A class lists all implemented interfaces in `implements` | low | ✅ VERIFIED | S30 §8.1.5 "The optional implements clause… specifies the direct superinterface types" |
| C062 | Middle ISP | Martin's wording "client specific" | low | ✅ VERIFIED | S01 |
| C063 | Middle DIP | Two-part DIP statement quoted | high | ✅ VERIFIED | S12 (verbatim, upper case in source) |
| C064 | Middle DIP | "Inversion" because structured design makes high-level depend on low-level | med | ✅ VERIFIED | S12 "more traditional software development methods, such as Structured Analysis and Design, tend to create…" |
| C065 | Middle DIP | High-level modules contain "the important policy decisions and business models"; should not be forced to change; worth reusing | med | ✅ VERIFIED | S12 (verbatim and paraphrase) |
| C066 | Middle DIP | 2000: "If the OCP states the goal of OO architecture, the DIP states the primary mechanism." | med | ✅ VERIFIED | S03 (verbatim) |
| C067 | Middle DIP diagram | Before: policy creates and calls detail; after: policy calls owned interface, detail implements, main creates and passes | med | ✅ VERIFIED | S12 Figures 2–4; S16 main as the place to create concretes; Mermaid render OK |
| C068 | Middle DIP | Transfers output | — | ✅ VERIFIED | B15 run |
| C069 | Middle DIP | Martin: "you have to mention concrete instances somewhere. main seems like a perfectly good place for that." (reply to "you've violated DIP by creating concrete instances") | high | ✅ VERIFIED | S16 (verbatim) |
| C070 | Middle DIP | Fowler: "a separate object, an assembler" | med | ✅ VERIFIED | S14 (verbatim) |
| C071 | Middle DIP | Three styles of DI: constructor, setter, interface injection | med | ✅ VERIFIED | S14 "three main styles of dependency injection" |
| C072 | Middle DIP | Fowler prefers to start with constructor injection; "a clear statement of what it means to create a valid object in an obvious place" | med | ✅ VERIFIED | S14 "my preference is to start with constructor injection"; quote verbatim |
| C073 | Middle DIP | Abstractions should not depend upon details (applied to `Ledger.post`) | low | ✅ VERIFIED | S12 part B |
| C074 | Middle DIP smells | Smells derived from DIP and Spring testability statement | low | ✅ VERIFIED | S12; S21 |
| C075 | Middle checklist table | Each row restates the cited sections above | low | ✅ VERIFIED | S06, S21, S07, S09, S10, S11, S12 |
| C076 | Senior | Closure "must be strategic", most probable changes from experience | med | ✅ VERIFIED | S07 "This takes a certain amount of prescience derived from experience" |
| C077 | Senior | "have to be applied with judgement" | med | ✅ VERIFIED | S02 (verbatim) |
| C078 | Senior Yagni | Yagni = "You Aren't Gonna Need It", mantra from Extreme Programming; four costs | high | ✅ VERIFIED | S17 "a mantra from ExtremeProgramming"; cost of build, delay, carry, repair |
| C079 | Senior Yagni | "only applies to capabilities built into the software to support a presumptive feature"; not to refactoring | high | ✅ VERIFIED | S17 (verbatim); "expending effort on refactoring isn't a violation of yagni" |
| C080 | Senior | Fowler: interface-implementation pairs "extra effort to keep everything in sync"; can hide real multiple implementations | med | ✅ VERIFIED | S18 (verbatim; ≈ hiding) |
| C081 | Senior | Mockito "mock concrete classes, not just interfaces"; final classes by default since Mockito 5 | high | ✅ VERIFIED | S28 §2 comment; §39 "Since 5.0.0, this feature is enabled by default"; §0.2 inline mock maker default |
| C082 | Senior | Synthesis: abstraction justified by expected change (Martin) not merely possible (Fowler) | low | ✅ VERIFIED | S07, S17 (attributed synthesis) |
| C083 | Senior sealed | Sealed final since 17; pattern switch final since 21 | high | ✅ VERIFIED | S33 Release 17 "finalize Sealed Classes in JDK 17"; S35 Release 21 |
| C084 | Senior sealed | JEP 409 goal "control which code is responsible for implementing it"; foundation for exhaustive analysis | high | ✅ VERIFIED | S33 Goals (verbatim) |
| C085 | Senior sealed | Switch covering every permitted direct subtype is exhaustive, no default needed | high | ✅ VERIFIED | S32 §14.11.1.1 (sealed case rule); S34 |
| C086 | Senior sealed | JDK 17: preview (JEP 406), `javac --release 17 --enable-preview`, `java --enable-preview` | high | ✅ VERIFIED | S34 "a preview language feature in JDK 17"; S36 flags; run B17 |
| C087 | Senior sealed | SealedFees output 600 3-D Secure / 25 manual review | — | ✅ VERIFIED | B17 run (JDK 17, preview) |
| C088 | Senior sealed | Adding Wallet: javac 17 reports `the switch expression does not cover all possible input values` at both switches | high | ✅ VERIFIED | Compile run X02 (2 errors, lines 8 and 15) |
| C089 | Senior sealed table | Non-abstract class must implement every abstract superinterface method (or default body) | med | ✅ VERIFIED | S30 §8.1.5 "Unless the class being declared is abstract, all the abstract member methods… must be implemented" |
| C090 | Senior sealed table | Non-sealed permitted subtype reopens its part of the hierarchy | high | ✅ VERIFIED | S33 "reverts to being open for extension by unknown subclasses" |
| C091 | Senior sealed | Goetz: "the compiler will remind us which switches need to be extended" | med | ✅ VERIFIED | S20 (verbatim) |
| C092 | Senior sealed | JEP 441: with a match-all clause "we will only discover the new constant value if it shows up at run time" | high | ✅ VERIFIED | S35 (verbatim) |
| C093 | Senior collections | Optional operation: "should define the corresponding method to throw UnsupportedOperationException"; add/remove/clear marked optional | high | ✅ VERIFIED | S22 (verbatim); method summaries "(optional operation)" for add, remove, clear |
| C094 | Senior collections | Unmodifiable collection = all mutators specified to throw UOE | high | ✅ VERIFIED | S22 "Unmodifiable Collections" |
| C095 | Senior collections | `List.of`/`List.copyOf` unmodifiable; quote "Calling any mutator method…"; `List.add` "(optional operation)" | high | ✅ VERIFIED | S23 (verbatim) |
| C096 | Senior collections | FAQ: "twenty or so interfaces and five iterators"; still runtime exceptions; "a very small set of core interfaces that can throw a runtime exception" | high | ✅ VERIFIED | S24 (verbatim) |
| C097 | Senior collections | FeeLines output | — | ✅ VERIFIED | B19 run |
| C098 | Senior collections | `Collectors.toList()` "no guarantees on the type, mutability, serializability, or thread-safety" | high | ✅ VERIFIED | S26 (verbatim) |
| C099 | Senior collections | `Stream.toList()` since 16, unmodifiable | high | ✅ VERIFIED | S25 "Since: 16"; "The returned List is unmodifiable" |
| C100 | Senior collections | Both docs point to `Collectors.toCollection(Supplier)` for more control | med | ✅ VERIFIED | S25 API Note; S26 toList description |
| C101 | Senior DI table | IoC: framework calls your code, "Don't call us, we'll call you", what makes a framework different from a library | med | ✅ VERIFIED | S15 |
| C102 | Senior DI table | Spring: dependencies via constructor args, factory method args or properties; "the container then injects those dependencies" | med | ✅ VERIFIED | S21 (verbatim) |
| C103 | Senior DI | Fowler: "Inversion of Control is too generic a term, and thus people find it confusing" | high | ✅ VERIFIED | S14 (verbatim) |
| C104 | Senior DI | Martin: frameworks "at arms-length"; against `@Inject` and lookups spread through the code | med | ✅ VERIFIED | S16 "I want to keep frameworks nicely decoupled and at arms-length…"; "I don't want to have @Inject attributes everywhere" |
| C105 | Senior DI | Spring advocates constructor injection: immutable components, required dependencies not null | med | ✅ VERIFIED | S21 (verbatim) |
| C106 | Senior DI | Fowler: testing a common reason; same for service locator; "the principle of separating configuration from use" | med | ✅ VERIFIED | S14 "A common reason people give…"; "there is really no difference here…"; quote verbatim |
| C107 | Senior DI | Spring: classes "become easier to test, particularly when…" | med | ✅ VERIFIED | S21 (verbatim) |
| C108 | Senior interview | Five-step critique structure, each step tied to cited principles | low | ✅ VERIFIED | S06, S07, S17, S10, S11, S12, S18, S35 |
| C109 | Misconceptions | Nine items restate claims verified above | med | ✅ VERIFIED | C003, C023, C007/C035, C038, C093/C095, C056/C060, C013, C080/C081, C092 |

## Code: README.md

Runtime: Temurin OpenJDK 17.0.11+9 (HotSpot), Windows 10. Each block was extracted with `extract_units.py --code-dir`, copied to `<ClassName>.java`, compiled and run; output compared byte-for-byte (CR stripped) with the following `Output:` block.

| Block | Lines | Runtime | Command | Result |
|-------|-------|---------|---------|--------|
| B01 | FeeDemo.java | JDK 17.0.11 | `javac FeeDemo.java && java FeeDemo` | ✅ output matches B02 |
| B03 | SRP "before" | n/a | snippet | ✅ no API claims beyond prose |
| B04 | Payments.java | JDK 17.0.11 | `javac Payments.java && java Payments` | ✅ output matches B05 |
| B06 | OCP "before" | n/a | snippet | ✅ plain `switch` statement |
| B07 | Fees.java | JDK 17.0.11 | `javac Fees.java && java Fees` | ✅ output matches B08 |
| B09 | Accounts.java | JDK 17.0.11 | `javac Accounts.java && java Accounts` | ✅ output matches B10 |
| B11 | ISP "before" | n/a | snippet | ✅ `java.time.LocalDate` exists; UOE checked (S27) |
| B12 | Providers.java | JDK 17.0.11 | `javac Providers.java && java Providers` | ✅ output matches B13 |
| B14 | Mermaid | Chrome via `check_mermaid.py` | render | ✅ renders (flowchart-v2) |
| B15 | Transfers.java | JDK 17.0.11 | `javac Transfers.java && java Transfers` | ✅ output matches B16 |
| B17 | SealedFees.java | JDK 17.0.11 | `javac --release 17 --enable-preview SealedFees.java && java --enable-preview SealedFees` | ✅ output matches B18 |
| B19 | FeeLines.java | JDK 17.0.11 | `javac FeeLines.java && java FeeLines` | ✅ output matches B20 |
| X01 | prose (LSP fix) | JDK 17.0.11 | `javac Fix.java` (Withdrawable variant) | ✅ error text matches |
| X02 | prose (Wallet) | JDK 17.0.11 | `javac --release 17 --enable-preview` with `Wallet` added | ✅ two errors, text matches |

## Questions: questions.md

Validator: `node .claude/skills/write-questions/scripts/check_questions.mjs` → 17 questions, 46 points (junior 10, middle 19, senior 17), 0 errors, 0 warnings; it executed `capped-wallet` and matched the key. Blind solve: a separate agent received only stems and options (keys, explanations and footnotes stripped), opened sources (Martin's blog, Fowler, Java SE 21 API, JEP 441, Mockito javadoc, Collections FAQ) and ran code on JDK 17.0.11.

| Q | Blind solve | Key | Distractors | Explanations | Verdict | Note |
|---|-------------|-----|-------------|--------------|---------|------|
| name-the-principle | b | b ✅ | a ✅ c ✅ d ✅ | ✅ S11 | ✅ | |
| heuristics-not-rules | c | c ✅ | a ✅ b ✅ d ✅ | ✅ S02, S37 (§9.6.4.4), S10 | ✅ | Solver doubted "heuristics" attribution; S02 says "These principles are heuristics". Distractors lengthened (cue) |
| new-fee-type | b | b ✅ | a ✅ c ✅ d ✅ | ✅ S07, S12 | ✅ | |
| explain-solid | open | checklist ✅ | — | ✅ | ✅ | |
| srp-smells | a, d (b defensible) | a, b, d ✅ | c ✅ | ✅ S06, S21, S04 | ✅ | Advisory: (b) is a smell per S21, keyed ✅ |
| ocp-switch | b | b ✅ | a ✅ c ✅ d ✅ | ✅ S07, S19, S20b | ✅ | Explanations cite the 1996 column, which does discuss switch |
| capped-wallet | ok / ok / lost 400 | same ✅ | — | ✅ S10 | ✅ | Executed by validator and solver |
| lsp-precondition | b | b ✅ | a ✅ c ✅ d ✅ | ✅ S30, S10, S09 | ✅ | |
| fat-provider | a | a ✅ | b ✅ c ✅ d ✅ | ✅ S11, S30 (§8.1.1.1 "compile-time error if a normal class… has an abstract method"; instantiation forbidden) | ✅ | |
| dip-review | b | b ✅ | a ✅ c ✅ d ✅ | ✅ S12, S14, S16 | ✅ | |
| explain-lsp | open | checklist ✅ | — | ✅ S10, S09 | ✅ | |
| sealed-or-open | a | a ✅ | b ✅ c ✅ d ✅ | ✅ S32, S20, S35, S34 | ✅ | Solver flagged Java 21; stem now says "The service runs on Java 21" |
| tolist-incident | a | a ✅ | b ✅ c ✅ d ✅ | ✅ S25, S26, S23 | ✅ | Trace reproduced on JDK 17.0.11; solver confirmed `Stream.toList()` accepts null, so (c) is false |
| list-of-lsp | b | b ✅ | a ✅ c ✅ d ✅ | ✅ S22, S23, S24, S10 | ✅ | |
| dip-di-ioc | a, b, d | a, b, d ✅ | c ✅ | ✅ S16, S14, S12, S21 | ✅ | |
| interface-per-class | c | c ✅ | a ✅ b ✅ d ✅ | ✅ S28, S18, S17, S38 ("Nearly the same optimizations apply to interface calls as to virtual calls") | ✅ | Distractors lengthened (cue) |
| critique-processor | open | checklist ✅ | — | ✅ | ✅ | |

## Translations

### ru: README.ru.md

- Translated from: the current canonical `README.md` (uncommitted; `source_commit: null`, because the canonical text has no commit yet). Canonical changed since then: no.
- Structure: 28 headings, identical list and table unit counts per section, 38 footnotes with the same ids and URLs, 20 code blocks. All Java and output blocks are byte-identical to the canonical file (built by copying the canonical blocks); the Mermaid block differs only in translated labels and renders.
- Sentence-by-sentence back-translation: FAITHFUL after the fixes below. Quotations from sources are kept in English with a Russian rendering in parentheses (Junior table, Martin, Liskov and Wing, Fowler, Spring, JEP texts) or translated in «…» where the canonical paraphrases. Scope words checked: "usually", "likely", "can", "only", "always", "never", "every", "100%", versions (Java 16, 17, 21, Mockito 5), numbers.
- Terminology follows `docs/glossary/ru.md` (принцип подстановки Лисков, исчерпывающий, сопоставление с образцом, тестовый дублёр, немодифицируемый, проводка, ветка, совпадающая со всем (match-all), проверяемое/непроверяемое исключение, функциональность в режиме предварительного просмотра). New rows added to the glossary: behavioural subtyping, code smell, cohesive (interface), constructor injection, dependency injection, dependency inversion principle, design by contract, fat interface, interface segregation principle, inversion of control, IoC container, open-closed principle, optional operation, postcondition, precondition, service locator, single responsibility principle, type code.

| # | Location | Verdict | Canonical | Translation (first draft) | Note |
|---|----------|---------|-----------|---------------------------|------|
| 1 | TL;DR bullet 4 | ✏️ DRIFT | "The JDK itself trades LSP and ISP against API size" | «…делает явно» ("does explicitly") | Fixed: «Сам JDK разменивает LSP и ISP на размер API» |
| 2 | Senior collections | ➕ ADDED | "The production version of this bug is a refactoring." | «обычно появляется после рефакторинга» ("usually appears") | Fixed: «выглядит как рефакторинг» |
| 3 | TL;DR bullet 1 | ✏️ DRIFT | "to be applied with judgement" | «и требует применять их с умом» ("and demands") | Fixed: «; применять их нужно с умом» |
| 4 | Middle DIP | 🔤 TERM | "policy decisions" | «политические решения» ("political decisions") | Fixed: «решения о политике (policy)» |
| 5 | Senior sealed, Further reading | 🔤 TERM | "match-all clause" | «универсальная ветка» | Fixed to glossary term «ветка, совпадающая со всем (match-all)» |
| 6 | Middle LSP | 🔤 TERM (advisory) | "unchecked exception", "checked exceptions" | no English at first use | Fixed: English term added in parentheses at first use, per glossary rule |

### ru: questions.ru.md

- Same 17 ids, same option letters and order, same ✅/❌ marks, same checklist ids (i1…i6), no `yaml` blocks; the 7 code and output blocks are byte-identical to the canonical file. The validator checks the translation against the canonical file: 0 errors, 0 warnings.
- Distractors were checked to stay exactly as wrong as in English (for example `heuristics-not-rules` (d) keeps "anywhere"/«где угодно»; `sealed-or-open` stem keeps "runs on Java 21"; `srp-smells` (b) keeps "likely"/«вероятно»).
- Fixes: "match-all clause" aligned with the glossary in `sealed-or-open` (b); "unchecked"/"checked exceptions" given English terms at first use in `lsp-precondition`.
- Verdict: all items FAITHFUL.

## Sources consulted

All accessed 2026-10-29.

1. S01 [Robert C. Martin, The Principles of OOD (archived 2015)](https://web.archive.org/web/20151122035331/http://butunclebob.com/ArticleS.UncleBob.PrinciplesOfOod), tier 2
2. S02 [Robert C. Martin, Getting a SOLID start (2009, archived)](https://web.archive.org/web/20260921230109/https://sites.google.com/site/unclebobconsultingllc/getting-a-solid-start), tier 2
3. S03 [Robert C. Martin, Design Principles and Design Patterns (2000)](https://web.archive.org/web/20110104023122/http://www.objectmentor.com/resources/articles/Principles_and_Patterns.pdf), tier 2
4. S04 [Robert C. Martin, SRP chapter of Agile Software Development: PPP](https://web.archive.org/web/20151122035331/http://www.objectmentor.com/resources/articles/srp.pdf), tier 2
6. S06 [Robert C. Martin, The Single Responsibility Principle (2014)](https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html), tier 2
7. S07 [Robert C. Martin, The Open-Closed Principle (C++ Report column)](https://web.archive.org/web/20101223150909/http://www.objectmentor.com/resources/articles/ocp.pdf), tier 2
8. S08 [Robert C. Martin, An Open and Closed Case (2013)](https://blog.cleancoder.com/uncle-bob/2013/03/08/AnOpenAndClosedCase.html), tier 2
9. S09 [Robert C. Martin, The Liskov Substitution Principle (C++ Report column)](https://web.archive.org/web/20151122035331/http://www.objectmentor.com/resources/articles/lsp.pdf), tier 2; also [The Open Closed Principle (2014)](https://blog.cleancoder.com/uncle-bob/2014/05/12/TheOpenClosedPrinciple.html) for C027
10. S10 [Liskov and Wing, A Behavioral Notion of Subtyping (1994)](https://www.cs.cmu.edu/~wing/publications/LiskovWing94.pdf), tier 2 (read via `pdftotext`)
11. S11 [Robert C. Martin, The Interface Segregation Principle (1996)](https://web.archive.org/web/20151122035331/http://www.objectmentor.com/resources/articles/isp.pdf), tier 2
12. S12 [Robert C. Martin, The Dependency Inversion Principle](https://web.archive.org/web/2015/http://www.objectmentor.com/resources/articles/dip.pdf), tier 2
13. S13 [Robert C. Martin, Solid Relevance (2020)](https://blog.cleancoder.com/uncle-bob/2020/10/18/Solid-Relevance.html), tier 2
14. S14 [Martin Fowler, Inversion of Control Containers and the Dependency Injection pattern (2004)](https://martinfowler.com/articles/injection.html), tier 2
15. S15 [Martin Fowler, InversionOfControl (2005)](https://martinfowler.com/bliki/InversionOfControl.html), tier 2
16. S16 [Robert C. Martin, Dependency Injection Inversion (2010, archived)](https://web.archive.org/web/20261014122905/https://sites.google.com/site/unclebobconsultingllc/blogs-by-robert-martin/dependency-injection-inversion), tier 2
17. S17 [Martin Fowler, Yagni (2015)](https://martinfowler.com/bliki/Yagni.html), tier 2
18. S18 [Martin Fowler, InterfaceImplementationPair (2005)](https://martinfowler.com/bliki/InterfaceImplementationPair.html), tier 2
19. S19 [Fowler, Replace Conditional with Polymorphism](https://refactoring.com/catalog/replaceConditionalWithPolymorphism.html), tier 2; S20b [Replace Type Code with Subclasses](https://refactoring.com/catalog/replaceTypeCodeWithSubclasses.html), tier 2
20. S20 [Brian Goetz, Data Oriented Programming in Java (2022)](https://www.infoq.com/articles/data-oriented-programming-java/), tier 2
21. S21 [Spring Framework Reference: Dependency Injection](https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html), tier 1
22. S22 [Collection (Java SE 21)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html), tier 1
23. S23 [List (Java SE 21)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html), tier 1
24. S24 [Java Collections API Design FAQ (JDK 8)](https://docs.oracle.com/javase/8/docs/technotes/guides/collections/designfaq.html), tier 1
25. S25 [Stream (Java SE 21)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html), tier 1
26. S26 [Collectors (Java SE 21)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html), tier 1
27. S27 [UnsupportedOperationException (Java SE 21)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/UnsupportedOperationException.html), tier 1
28. S28 [Mockito 5.24.0 API: Mockito](https://javadoc.io/static/org.mockito/mockito-core/5.24.0/org.mockito/org/mockito/Mockito.html), tier 1
29. S29 [JLS 21, Chapter 9 (§9.6.4.4, §9.8)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html), tier 1
30. S30 [JLS 21, Chapter 8 (§8.1.1.1, §8.1.5, §8.4.8.3)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html), tier 1
31. S31 [JLS 21, Chapter 11 (§11.1.1)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html), tier 1
32. S32 [JLS 21, Chapter 14 (§14.11.1.1)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html), tier 1
33. S33 [JEP 409: Sealed Classes](https://openjdk.org/jeps/409), tier 1
34. S34 [JEP 406: Pattern Matching for switch (Preview)](https://openjdk.org/jeps/406), tier 1
35. S35 [JEP 441: Pattern Matching for switch](https://openjdk.org/jeps/441), tier 1
36. S36 [JEP 12: Preview Features](https://openjdk.org/jeps/12), tier 1
37. S37 = S29 §9.6.4.4 (`@Override`)
38. S38 [OpenJDK HotSpot Wiki: InterfaceCalls](https://wiki.openjdk.org/display/HotSpot/InterfaceCalls), tier 2 (questions only)
