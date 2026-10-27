---
topic: java-sample.jvm-and-concurrency.sync
lang: en
schema: 1
verification:
  status: draft
  checked_at: null
  checked_by: []
---

# Questions: Synchronization

## `volatile-guarantees` What does the volatile keyword guarantee?

<details>
<summary>Answer</summary>

- **Visibility and ordering**: a write to a volatile field *happens-before* every subsequent read of that field, so a reader sees the write and everything the writer did before it.[^jls-17-4-4][^jls-17-4-5]
- **Not atomicity**: `count++` is a read-modify-write and can still lose updates. Use `AtomicInteger` or a lock.[^atomic]

```yaml
type: open
points: 2
level: senior
bloom: understand
difficulty: 4
```

</details>

[^jls-17-4-4]: [JLS 21, §17.4.4 Synchronization Order](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.4.4)
[^jls-17-4-5]: [JLS 21, §17.4.5 Happens-before Order](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.4.5)
[^atomic]: [java.util.concurrent.atomic (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/package-summary.html)
