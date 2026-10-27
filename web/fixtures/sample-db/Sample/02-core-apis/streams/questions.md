---
topic: java-sample.core-apis.streams
lang: en
schema: 1
verification:
  status: draft
  checked_at: null
  checked_by: []
---

# Questions: Streams and lambdas

## `map-vs-flatmap` What is the difference between map() and flatMap() in streams?

<details>
<summary>Answer</summary>

`map` turns each element into exactly one new element. `flatMap` turns each element into a *stream* and joins those streams into one.[^stream]

```java
List<List<Integer>> nested = List.of(List.of(1, 2), List.of(3));
nested.stream().map(List::size).toList();       // [2, 1]
nested.stream().flatMap(List::stream).toList(); // [1, 2, 3]
```

`Stream.toList()` needs Java 16+. On older versions use `collect(Collectors.toList())`.[^tolist]

```yaml
type: open
points: 2
level: middle
bloom: understand
difficulty: 2
```

</details>

[^stream]: [Stream (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html)
[^tolist]: [Stream.toList() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#toList())
