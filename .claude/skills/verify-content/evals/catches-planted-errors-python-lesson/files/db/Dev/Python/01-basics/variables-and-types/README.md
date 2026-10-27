---
id: python.basics.variables-and-types
title: Variables and types
lang: en
track: Dev/Python
module: 01-basics
order: 20
level: junior
interview_relevance: high
prerequisites: []
tags: [types, memory-model]
applies_to: "Python 3.10+"
estimated_minutes: 20
sources:
  - id: py-datamodel
    title: "The Python Language Reference: Data model"
    url: https://docs.python.org/3/reference/datamodel.html
    tier: 1
  - id: py-stdtypes
    title: "The Python Standard Library: Built-in Types"
    url: https://docs.python.org/3/library/stdtypes.html
    tier: 1
  - id: py-copy
    title: "The Python Standard Library: copy"
    url: https://docs.python.org/3/library/copy.html
    tier: 1
verification:
  status: draft
  checked_at: null
  checked_by: []
---

# Variables and types

> **Why it matters:** mutability and identity explain many surprising bugs, such as a list that seems to change "by itself" after it was passed to a function.

## TL;DR

- A variable is a name bound to an object; assignment does not copy the object.[^copy]
- Lists are mutable; tuples are immutable.[^seq]
- `==` compares values, `is` compares identity.[^cmp]
- Integers have unlimited precision.[^int]

## Explanation

Every object has an identity, a type and a value.[^model]

Since Python 3.6, the language specification guarantees that dictionaries preserve insertion order.[^dict]

Because small integers are cached, `is` always returns `True` for two equal integers.

Python has no way to run threads in parallel because of the global interpreter lock (GIL).

## Examples

Two names can refer to the same list:

```python
a = [1, 2, 3]
b = a
b.append(4)
print(a)  # [1, 2, 3, 4]
```

Slicing creates a new list:

```python
a = [1, 2, 3]
b = a[:]
b.append(4)
print(a)  # [1, 2, 3, 4]
```

## Common mistakes and misconceptions

- Using a mutable default argument: the default value is evaluated once, when the function definition is executed.[^def]
- Expecting a tuple to protect the lists inside it: the tuple itself cannot change, but a list it contains can.[^missing]

[^copy]: [copy: Shallow and deep copy operations](https://docs.python.org/3/library/copy.html)
[^seq]: [Built-in Types: Sequence Types](https://docs.python.org/3/library/stdtypes.html#sequence-types-list-tuple-range)
[^cmp]: [Built-in Types: Comparisons](https://docs.python.org/3/library/stdtypes.html#comparisons)
[^int]: [Built-in Types: Numeric Types](https://docs.python.org/3/library/stdtypes.html#numeric-types-int-float-complex)
[^model]: [Python Language Reference, §3.1 Objects, values and types](https://docs.python.org/3/reference/datamodel.html#objects-values-and-types)
[^dict]: [Built-in Types: Mapping Types](https://docs.python.org/3/library/stdtypes.html#mapping-types-dict)
[^def]: [Python Language Reference, §8.7 Function definitions](https://docs.python.org/3/reference/compound_stmts.html#function-definitions)
