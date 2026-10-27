---
topic: java-sample.language-fundamentals.syntax
lang: en
schema: 1
verification:
  status: draft
  checked_at: null
  checked_by: []
---

# Questions: Syntax and data types

## `equals-vs-identity` What is the difference between == and equals()?

<details>
<summary>Answer</summary>

- `==` compares values for primitives. For objects it checks that both references point to the **same object**.[^jls-15-21]
- `equals()` compares **logical equality** as the class defines it. The default in `Object` is the same as `==`; `String`, `Integer` and records override it.[^object-equals]

```java
String a = new String("java");
String b = new String("java");
a == b;        // false: two different objects
a.equals(b);   // true: same characters
```

```yaml
type: open
points: 2
level: junior
bloom: understand
difficulty: 1
```

</details>

[^jls-15-21]: [JLS 21, §15.21 Equality Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21)
[^object-equals]: [Object.equals (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#equals(java.lang.Object))
