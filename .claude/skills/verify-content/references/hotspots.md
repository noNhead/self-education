# Error-prone areas

Use this in step 3 to rate risk: claims touching these areas get the full counterexample hunt. These notes show **where to look harder**. They are not evidence: verify every point against a source before relying on it in a verdict.

## Everywhere

- **Version drift.** Behaviour changed in a release and the text describes the old one, or the new one without saying since when.
- **Spec vs implementation.** "The language guarantees" vs "the reference implementation happens to".
- **Defaults.** Default values of flags, configs and settings change between versions.
- **Complexity.** Big-O claims without saying average vs worst case, or amortized.
- **Enumerations.** "There are N types of X": different sources use different taxonomies.
- **Terminology.** One term with different meanings in different sources (for example "unit" in testing). Attribute the definition.
- **Popularity and market claims** ("most popular", "industry standard"): they need a dated source, or should be removed.
- **History and attribution** ("introduced in", "invented by", years, quotes).

## Dev/Python

- Language guarantee vs CPython detail: small-integer caching and string interning (`is` on equal values), `id()` as a memory address, when `__del__` runs.
- Dict insertion order: guaranteed by the language since 3.7; a CPython implementation detail in 3.6.
- The GIL: free-threaded builds exist since 3.13 (PEP 703). Even with the GIL, threads help with I/O-bound work, and some C extensions release the GIL.
- Default argument values are evaluated once, when the function is defined.
- Shallow vs deep copies: slicing, `list()`, `copy.copy` share nested objects; `copy.deepcopy` does not.
- `//` floors toward negative infinity; `round()` rounds half to even.

## Dev/JavaScript

- The browser event loop is defined in the HTML standard (Node.js documents its own). "Macrotask" is informal: the standard says "task".
- `==` coercion rules are intricate: run every specific case.
- `let`/`const` bindings are created at scope entry but are in the temporal dead zone until initialized. "`let` is not hoisted" is a common inaccuracy.
- `number` is an IEEE 754 double; `Number.MAX_SAFE_INTEGER` is 2^53 − 1; `BigInt` is a separate type.
- Browser vs Node.js differences: check MDN compatibility data before writing "supported".

## Dev/TypeScript

- Types are erased: there are no runtime type checks. Some constructs do emit JavaScript (non-const enums, parameter properties, decorators).
- Typing is structural, not nominal.
- Much behaviour depends on `tsconfig` flags (`strict`, `strictNullChecks`, `noUncheckedIndexedAccess`): claims must state the flags.
- `any` turns checking off; `unknown` requires narrowing before use.

## Dev/Java

- Java passes everything by value, including object references.
- `==` vs `equals`. Boxed `Integer` caching for −128..127 is required by the JLS (§5.1.7); outside that range, identity is implementation-dependent.
- Feature versions: preview releases differ from final ones. Check the JEP status (records, sealed classes, virtual threads, pattern matching for `switch`).
- GC defaults and behaviour vary by JDK version and vendor.

## Dev/Go

- Map iteration order is unspecified, and the runtime deliberately varies it.
- Since Go 1.22, `for` loop variables are per-iteration; older advice about closures capturing loop variables is outdated.
- An interface holding a nil pointer is not a nil interface (Go FAQ).
- Slices share backing arrays; `append` may or may not reallocate.

## Dev/Rust

- Safe Rust does not prevent memory leaks: `std::mem::forget`, `Box::leak` and `Rc` cycles are all safe.
- `unsafe` does not turn off the borrow checker; it allows a specific set of extra operations.
- Safe Rust prevents data races, not race conditions in general (logic races, deadlocks).
- Behaviour can depend on the edition (2015, 2018, 2021, 2024).

## DevOps

- Containers share the host kernel; they are not VMs. (Docker Desktop on macOS/Windows runs them inside a VM.)
- Dockerfile `CMD` vs `ENTRYPOINT`, and shell form vs exec form.
- Kubernetes probes: a failing liveness probe restarts the container; a failing readiness probe removes the Pod from Service endpoints. Check the feature state and removed API versions for the Kubernetes version.
- GNU vs BSD/macOS command flags differ (for example `sed -i`).
- Terraform and OpenTofu have diverged since the 2023 licence change.

## IS

- HTTPS encrypts path, query and headers, but not the destination IP; the hostname is usually visible through SNI unless Encrypted Client Hello is used, and DNS can reveal it too.
- Hashing ≠ encryption ≠ encoding (Base64 is encoding).
- Password storage: slow, salted password-hashing functions. Parameter recommendations change: cite the current OWASP Password Storage Cheat Sheet or NIST SP 800-63B.
- OWASP Top 10 categories and numbering change between editions.
- Never execute exploit payloads; verify them through documentation and CWE entries.

## QA

- ISTQB wording of terms and principles differs between syllabus versions: cite the version.
- Verification vs validation, and severity vs priority: cite the definition's source.
- Boundary value analysis comes in 2-value and 3-value variants: say which one.

## BA / SA

- REST is an architectural style (Fielding, 2000), not a protocol or standard. Method semantics come from RFC 9110, not from REST.
- PUT and DELETE are idempotent and POST is not; PATCH is not necessarily idempotent (RFC 5789).
- UML and BPMN semantics (aggregation vs composition, gateway types): check the OMG specification, not drawing-tool tutorials.
- User story vs use case vs requirement: definitions differ by source, so attribute them.
- BABOK knowledge areas and technique names: cite the edition.

## PM / PO

- The 2020 Scrum Guide uses "Developers" (not "Development Team"), introduced the Product Goal, and does not prescribe user stories, story points, velocity or "Sprint 0".
- PMBOK editions differ fundamentally (the 6th is organized around process groups and knowledge areas, the 7th around principles and performance domains): cite the edition.
- "Agile = Scrum" and similar conflations.
- Industry statistics (for example project failure rates) are often uncited or misquoted: trace them to the primary report or drop them.

## DA

- SQL `NULL` uses three-valued logic: `NULL = NULL` is unknown, not true. `COUNT(col)` skips NULLs; `COUNT(*)` does not. NULL ordering defaults differ between DBMSs.
- SQL dialects differ: name the DBMS.
- A p-value is not the probability that the null hypothesis is true (ASA statement, 2016).
- Correlation is not causation; the mean is misleading for skewed data.
- pandas behaviour (copy semantics, dtype defaults) changes between versions: state the version.
