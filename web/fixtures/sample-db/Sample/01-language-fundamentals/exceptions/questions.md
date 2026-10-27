---
topic: java-sample.language-fundamentals.exceptions
lang: en
schema: 1
verification:
  status: draft
  checked_at: null
  checked_by: []
---

# Questions: Exceptions

## `checked-vs-unchecked` What is the difference between checked and unchecked exceptions?

<details>
<summary>Answer</summary>

- **Checked**: subclasses of `Exception` except `RuntimeException` and its subclasses. The compiler forces you to catch them or declare them with `throws`. Example: `IOException`.[^jls-11-1-1]
- **Unchecked**: `RuntimeException`, `Error` and their subclasses. The compiler does not enforce handling them. Examples: `NullPointerException`, `IllegalArgumentException`.[^jls-11-1-1]

```yaml
type: open
points: 2
level: junior
bloom: understand
difficulty: 1
```

</details>

[^jls-11-1-1]: [JLS 21, §11.1.1 The Kinds of Exceptions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.1.1)
