---
id: java-sample.core-apis.collections
lang: ru
title: Коллекции
translation_of: README.md
source_commit: null
outcomes:
  - "List, Set, Map и Queue"
  - "Контракт equals() / hashCode()"
  - "Сложность основных операций"
verification:
  status: draft
  checked_at: null
  checked_by: []
---

# Коллекции

> **Зачем это нужно:** почти любая программа на Java хранит объекты в коллекциях, поэтому выбрать подходящую и объяснить свой выбор приходится каждый день.

Java Collections Framework в пакете `java.util` даёт готовые структуры данных.[^jcf] Код пишется против **интерфейсов**, например `List`, а *реализация*, например `ArrayList`, выбирается только при создании объекта. Устаревшие синхронизированные классы ~~`Vector`~~ и ~~`Hashtable`~~ оставлены для совместимости; их документация рекомендует вместо них `ArrayList`, `HashMap` или [`java.util.concurrent`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html).[^vector][^hashtable]

## Основные интерфейсы

- **List**: упорядоченная коллекция с доступом по индексу; списки обычно допускают дубликаты.[^list]
- **Set**: коллекция без повторяющихся элементов.[^set]
  - `HashSet`: порядок обхода не гарантируется[^hashset]
  - `TreeSet`: элементы отсортированы[^treeset]
- **Queue**: элементы, ожидающие обработки, обычно, но не обязательно, в порядке FIFO.[^queue]
- **Map**: пары «ключ → значение». Этот интерфейс входит во фреймворк, но *не* расширяет `Collection`.[^map]

```mermaid
flowchart TD
  iterable["Iterable#lt;E#gt;"] --> collection["Collection#lt;E#gt;"]
  collection --> list["List#lt;E#gt;"]
  collection --> set["Set#lt;E#gt;"]
  collection --> queue["Queue#lt;E#gt;"]
  map["Map#lt;K, V#gt; (не Collection)"]
```

## Выбор реализации

Типичная стоимость основных операций, как её указывает документация классов:[^arraylist][^linkedlist][^hashmap][^treemap]

| Класс | Порядок | Поиск | Вставка | null |
|-------|---------|:-----:|:-------:|-----:|
| `ArrayList` | Порядок вставки | O(1) по индексу | O(1) амортизированно в конец | Да |
| `LinkedList` | Порядок вставки | O(n) по индексу | O(1) с любого конца | Да |
| `HashSet` | Нет | O(1) в среднем | O(1) в среднем | Один |
| `TreeSet` | Отсортирован | O(log n) | O(log n) | Нет\* |
| `HashMap` | Нет | O(1) в среднем | O(1) в среднем | Один null-ключ |
| `TreeMap` | По ключу | O(log n) | O(log n) | Без null-ключа\* |

\* При естественном порядке. Собственный `Comparator` может допускать null.

> [!TIP]
> Объявляйте переменные через интерфейс: `List<String> names = new ArrayList<>();` Тогда смена реализации затронет одну строку.

> Практическое правило: начинайте с `ArrayList` и `HashMap`. Меняйте их, только если есть измеренная причина.

<details>
<summary>Почему LinkedList на практике редко выигрывает?</summary>

Доступ по индексу проходит список с одного из концов. Даже в роли очереди, по документации `ArrayDeque`, он, скорее всего, будет быстрее `LinkedList`.[^deque]

</details>

## Подсчёт слов с помощью HashMap

```java title="WordCount.java" showLineNumbers {10}
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class WordCount {
    public static void main(String[] args) {
        List<String> words = List.of("map", "set", "map", "list");
        Map<String, Integer> counts = new HashMap<>();
        for (String word : words) {
            counts.merge(word, 1, Integer::sum);
        }
        System.out.println(counts.get("map")); // 2
    }
}
```

Всю работу делает строка 10: `merge` записывает `1` для нового ключа, а иначе объединяет старое значение с помощью `Integer::sum`.[^merge] Запустите программу командой <kbd>java WordCount.java</kbd>: начиная с Java 11 лаунчер `java` запускает файл с исходным кодом напрямую.[^jep330]

> [!WARNING]
> `List.of(...)` возвращает неизменяемый список: `add` выбрасывает `UnsupportedOperationException`, а элементы null приводят к `NullPointerException`.[^unmodifiable]

### Как HashMap хранит данные и растёт

1. Вычисляется `hashCode()` ключа, и его старшие биты подмешиваются к младшим.[^source]
2. Выбирается корзина: `index = (n - 1) & hash`, где *n* — размер таблицы, всегда степень двойки.[^source]
3. Корзина просматривается; если ключ `equals()` новому, его значение заменяется, иначе запись добавляется.[^treeify]
4. Когда число записей превышает порог, таблица удваивается.[^hashmap]

Таблица растёт, когда $size > capacity \times loadFactor$. Со значениями по умолчанию:[^hashmap]

$$
threshold = 16 \times 0.75 = 12
$$

---

## Проверьте себя

- [ ] Я могу объяснить разницу между List, Set и Map
- [ ] Я знаю, почему `equals()` и `hashCode()` идут вместе
- [ ] Я могу выбрать коллекцию по её сложности

> [!NOTE]
> Официальная документация: [HashMap (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html).

[^jcf]: [Collections Framework Overview (Java SE 21)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/doc-files/coll-overview.html)
[^vector]: [Vector (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Vector.html)
[^hashtable]: [Hashtable (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Hashtable.html)
[^list]: [List (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html)
[^set]: [Set (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Set.html)
[^hashset]: [HashSet (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html)
[^treeset]: [TreeSet (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeSet.html)
[^queue]: [Queue (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Queue.html)
[^map]: [Map (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html)
[^arraylist]: [ArrayList (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html)
[^linkedlist]: [LinkedList (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedList.html)
[^hashmap]: [HashMap (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)
[^treemap]: [TreeMap (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html)
[^deque]: [ArrayDeque (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html)
[^merge]: [Map.merge (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#merge(K,V,java.util.function.BiFunction))
[^jep330]: [JEP 330: Launch Single-File Source-Code Programs](https://openjdk.org/jeps/330)
[^unmodifiable]: [List: Unmodifiable Lists (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#unmodifiable)
[^source]: [OpenJDK source: HashMap.java, `hash()` и `getNode()`](https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^treeify]: Начиная с Java 8 корзина превращается в сбалансированное дерево, когда запись добавляется в корзину, где уже 8 записей (`TREEIFY_THRESHOLD`), а в таблице не меньше 64 корзин (`MIN_TREEIFY_CAPACITY`); таблицы меньшего размера вместо этого увеличиваются. [OpenJDK source: HashMap.java](https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/HashMap.java)
