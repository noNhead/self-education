# Question types

The site can grade six types. Pick the type from what you want the learner to *do*.

| Type | The learner… | Typical Bloom | Graded by |
|------|--------------|---------------|-----------|
| `single` | picks the one correct option | understand → analyze | option key |
| `multi` | picks every correct option | understand → evaluate | set of keys (all-or-nothing or partial) |
| `numeric` | types a number | apply | value ± tolerance |
| `text` | types a short exact answer (identifier, command, keyword) | remember → apply | normalized match against accepted answers |
| `output` | types what a program prints | apply → analyze | exact output, lines compared |
| `open` | answers in their head or on paper, then ticks the ideas their answer covered | understand → create | sum of ticked checklist items, or self-rating |

Prefer the type that makes the learner **produce** the answer (`output`, `numeric`, `text`) when the answer is short and exact. Use choice types when the thinking is in telling similar ideas apart. Use `open` for "explain" and "design" questions, as in a real interview.

## single

One clearly best answer among 3–5 options.

```markdown
## `run-class-name` What do you pass to the java launcher?

You compiled `Hello.java` into `Hello.class` in the current directory. Which command runs the program?

- (a) `java Hello`
- (b) `java Hello.class`
- (c) `javac Hello`
- (d) `java -run Hello.class`

<details>
<summary>Answer</summary>

- (a) ✅ The launcher takes a class name and loads that class.[^java]
- (b) ❌ A file name is not a class name; the JVM looks for a class literally named `Hello.class` and fails.[^java]
- (c) ❌ `javac` compiles source files; it does not run programs.[^javac]
- (d) ❌ The launcher has no `-run` option.[^java]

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
```

Good for: choosing between confusable concepts, "which of these would happen", picking the right tool for a scenario.

## multi

Several correct options; the stem says "Select all that apply". Correct options are neither all nor only one (otherwise use `single`).

```yaml
type: multi
answer: [a, c]
scoring: partial     # optional; default is all-or-nothing
points: 2
```

Partial scoring: `points × max(0, correct picked − wrong picked) / number correct`. Use it when each correct option is an independent piece of knowledge; use all-or-nothing when the options only make sense together.

## numeric

The answer is a number the learner calculates or reads off. State the unit and rounding in the stem.

```yaml
type: numeric
answer: 12
tolerance: 0         # optional; absolute difference accepted
points: 2
```

Good for: thresholds, sizes, counts, class-file versions, complexity of a concrete case ("how many comparisons…").

## text

A short exact answer, one to four words, the same in every language: an identifier, a command, a keyword, an exception name. List every acceptable form; matching ignores case and extra spaces unless `caseSensitive: true`.

```yaml
type: text
answer: [UnsupportedClassVersionError, java.lang.UnsupportedClassVersionError]
points: 1
```

Not for natural-language answers: they can't be matched exactly, and translations would need their own keys. Use a choice question instead.

## output

Predict what a program prints. The stem contains one complete runnable program, the first code block of the stem. `answer` is the exact output; the validator runs the program and compares. Comparison ignores trailing spaces and trailing blank lines.

````markdown
## `string-identity` What does this print?

```java
public class Main {
    public static void main(String[] args) {
        String a = "hi";
        String b = new String("hi");
        System.out.println(a == b);
        System.out.println(a.equals(b));
    }
}
```

<details>
<summary>Answer</summary>

**Answer:**

```text
false
true
```

`==` compares references; `new String` creates a new object. `equals` compares characters.[^jls-15-21]

```yaml
type: output
answer: |
  false
  true
points: 2
level: junior
bloom: apply
themes: [string-equality]
```

</details>
````

Rules: deterministic output only (no hash order, timestamps, thread interleavings), at most about 15 lines of code, and code that runs on the lowest version in the lesson's `applies_to`. Set `run: false` only for code the validator cannot run (for example it needs a newer JDK than the machine has), and then say in the explanation which version the output was checked on.

## open

An interview-style question answered without typing. After revealing the answer, the learner ticks the checklist items their answer covered. Each item is one **idea unit**: a fact or step a complete answer must contain. Research shows idea-unit checklists make self-assessment more accurate than a model paragraph alone (understanding-assessment.md §2).

```markdown
## `explain-jdk-jre-jvm` Explain the JDK, the JRE and the JVM

An interviewer asks: "What is the difference between the JDK, the JRE and the JVM?" Answer as you would in the interview.

<details>
<summary>Answer</summary>

**Model answer:** The JVM runs class files. A runtime (the JRE) is a JVM plus the class libraries … The JDK adds development tools such as the compiler.[^javase8]

- [i1] The JVM executes bytecode from class files
- [i2] A runtime adds the class libraries to the JVM
- [i3] The JDK adds development tools such as `javac`
- [i4] They nest: the JDK contains a runtime, which contains a JVM

```yaml
type: open
checklist: {i1: 1, i2: 1, i3: 1, i4: 1}
level: junior
bloom: understand
pool: interview
themes: [jdk, jvm]
```

</details>
```

Without a `checklist`, set `points`: the learner then rates the whole answer as known (full points) or not (zero). Prefer a checklist: it gives partial credit and shows exactly what was missing.
