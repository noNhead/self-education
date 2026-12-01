---
id: java.core-apis.collections
lang: ru
title: "Коллекции: List, Set, Map и Queue"
outcomes:
  junior:
    - "Называть основные интерфейсы и реализации коллекций и говорить, что каждая гарантирует насчёт порядка, дубликатов и null"
    - "Использовать списки, множества, отображения и очереди в повседневных задачах и обходить их циклом for-each"
    - "Использовать немодифицируемые коллекции, созданные через List.of, Set.of и Map.of"
  middle:
    - "Выбирать коллекцию по её поведению и задокументированной стоимости операций"
    - "Безопасно обходить и изменять коллекции: fail-fast-итераторы, Iterator.remove, removeIf и ловушка remove(int)"
    - "Использовать API Map (getOrDefault, merge, computeIfAbsent, entrySet) и сортировать с помощью Comparator"
  senior:
    - "Оценивать расход памяти и объём выделений при выборе коллекции и задавать размер HashMap по задокументированному коэффициенту загрузки"
    - "Сохранять корректность порядка обхода, защитных копий и потокобезопасности на границах API и в тестах"
    - "Строить множество для дедупликации, LRU-кэш и очередь повторных попыток из коллекций JDK и отстаивать компромиссы"
translation_of: README.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-30
  checked_by: [verify-content]
---

# Коллекции: List, Set, Map и Queue

> **Почему это важно:** почти каждый метод Java, который работает больше чем с одним значением, принимает или возвращает коллекцию: платежи в пакете, балансы по счетам, повторные попытки, ждущие запуска. Junior-разработчику нужно выбрать список, множество или отображение и пользоваться ими без сюрпризов. Middle-разработчика спрашивают, почему цикл выбросил `ConcurrentModificationException` и какое отображение выбрать. Senior-инженер встречает коллекции в гистограммах кучи, в нестабильных тестах, зависящих от порядка `HashMap`, в кэшах и в состояниях гонки.

## TL;DR

- У фреймворка два семейства: `Collection` (с `List`, `Set` и `Queue`/`Deque`) и `Map`, которое не является `Collection`, но предоставляет представления-коллекции своих ключей, значений и пар.[^coll-overview][^map]
- `List` хранит элементы по индексу и допускает дубликаты; `Set` не содержит двух равных элементов; `Map` хранит не более одного значения на ключ; `Queue` выдаёт элементы со своей головы. Порядок определяет реализация: `HashSet` и `HashMap` не гарантируют никакого, `LinkedHash…` сохраняют порядок вставки, `Tree…` — отсортированный порядок.[^list][^set][^map][^queue][^hashmap][^linkedhashmap][^treemap]
- Javadoc документирует стоимость: `ArrayList.get` выполняется за константное время, `HashMap.get` — за константное время, если хеш-функция хорошо распределяет ключи, `TreeMap.get` — за гарантированное log(n), а `LinkedList` ради индекса проходит по списку.[^arraylist][^hashmap][^treemap][^linkedlist]
- Изменение коллекции, пока её обходит цикл for-each, обычно приводит к `ConcurrentModificationException`, но лишь по принципу «по возможности» (best-effort). Удаляйте через `Iterator.remove` или `removeIf`.[^arraylist-failfast][^iterator-remove][^collection-removeif]
- `List.of`, `Set.of` и `Map.of` создают немодифицируемые коллекции, которые отвергают `null`; порядок обхода `Set.of` и `Map.of` не специфицирован, а на JDK 17 он меняется от одного запуска JVM к другому.[^list-unmodifiable][^set-unmodifiable][^immutablecollections]
- Ни одна из реализаций общего назначения не потокобезопасна: разделяйте их между потоками только с внешней блокировкой, синхронизированной обёрткой или через конкурентную коллекцию.[^coll-overview][^collection][^concurrent]

## Junior: типы коллекций и что они гарантируют

### Карта фреймворка

**Коллекция** (collection) — это объект, который группирует другие объекты, свои **элементы**. `Collection` — корневой интерфейс; прямой реализации у JDK нет, есть только реализации более конкретных интерфейсов, таких как `List` и `Set`.[^collection] `Collection` расширяет `Iterable`, и именно это позволяет коллекции быть целью цикла for-each.[^iterable] `Map` и его подынтерфейсы — второе семейство: это «не настоящие коллекции» (not true collections), но у них есть операции, возвращающие представления-коллекции.[^coll-overview]

Диаграмма показывает основные интерфейсы в том виде, в каком они есть в Java 17. Стрелки идут от подынтерфейса к интерфейсу, который он расширяет; от `Map` к `Collection` стрелки нет.[^coll-overview][^list-17][^deque-17]

```mermaid
classDiagram
  Iterable~E~ <|-- Collection~E~
  Collection~E~ <|-- List~E~
  Collection~E~ <|-- Set~E~
  Collection~E~ <|-- Queue~E~
  Set~E~ <|-- SortedSet~E~
  SortedSet~E~ <|-- NavigableSet~E~
  Queue~E~ <|-- Deque~E~
  Map~K,V~ <|-- SortedMap~K,V~
  SortedMap~K,V~ <|-- NavigableMap~K,V~
```

Java 21 добавляет три интерфейса для коллекций с определённым порядком, `SequencedCollection`, `SequencedSet` и `SequencedMap`, и встраивает их в эту иерархию; что они добавляют, показано в слое middle.[^jep431]

Что обещает каждый интерфейс:

- **`List`**: упорядоченная коллекция с доступом по целочисленному индексу, начиная с 0. Списки, как правило, допускают дубликаты.[^list]
- **`Set`**: нет двух элементов `e1` и `e2`, для которых `e1.equals(e2)`, и не более одного `null`.[^set] `SortedSet` (и его подынтерфейс `NavigableSet`) хранит элементы в полном (total) порядке.[^sortedset]
- **`Queue`**: хранит элементы до их обработки. Очереди обычно, но не обязательно, упорядочивают элементы по принципу «первым пришёл — первым ушёл» (FIFO); каким бы ни был порядок, голова — это элемент, который взяли бы `remove()` или `poll()`.[^queue]
- **`Deque`**: двусторонняя очередь (дек), со вставкой и удалением с обоих концов. Работает и как очередь FIFO, и как стек LIFO.[^deque]
- **`Map`**: отображает ключи на значения. Отображение не может содержать дублирующихся ключей, и каждый ключ отображается не более чем на одно значение.[^map]

Объявляйте переменные и параметры с типом интерфейса (`List<String> ids = new ArrayList<>()`), тогда реализацию можно сменить, изменив только вызов конструктора; The Java Tutorials называют это «настоятельно рекомендуемой практикой программирования» (a strongly recommended programming practice);[^tut-interfaces] почему, объясняет урок [Интерфейсы и абстрактные классы](../../02-oop/interfaces-and-abstract-classes/). `List<String>` — параметризованный тип, а `String` — его аргумент типа: список хранит элементы `String`.[^jls-4-5] Как устроены такие типы, разбирает урок [Generics](../../03-core-apis/generics/).

### Реализации, которыми вы будете пользоваться

Обзор Collections Framework перечисляет реализации общего назначения по структуре данных: хеш-таблица (`HashSet`, `HashMap`), массив переменного размера (`ArrayList`, `ArrayDeque`), сбалансированное дерево (`TreeSet`, `TreeMap`), связный список (`LinkedList`) и хеш-таблица плюс связный список (`LinkedHashSet`, `LinkedHashMap`).[^coll-overview] Вместе с `PriorityQueue` это и есть классы, которые разбирает урок. Что гарантирует каждый:

| Класс | Интерфейсы | Порядок обхода | Дубликаты | `null` |
|-------|-----------|----------------|-----------|--------|
| `ArrayList` | `List` | по индексу | да | разрешён[^arraylist] |
| `LinkedList` | `List`, `Deque` | по индексу | да | разрешён[^linkedlist] |
| `HashSet` | `Set` | не гарантирован, может меняться со временем[^hashset] | нет | один `null`[^hashset] |
| `LinkedHashSet` | `Set` | порядок вставки[^linkedhashset] | нет | разрешён[^linkedhashset] |
| `TreeSet` | `NavigableSet` | отсортированный: естественный порядок или `Comparator`[^treeset] | нет | не при естественном порядке[^treeset-add] |
| `HashMap` | `Map` | не гарантирован, может меняться со временем[^hashmap] | ключи уникальны | ключ `null` и значения `null`[^hashmap] |
| `LinkedHashMap` | `Map` | порядок вставки или порядок доступа[^linkedhashmap] | ключи уникальны | разрешён[^linkedhashmap] |
| `TreeMap` | `NavigableMap` | отсортированный по ключу[^treemap] | ключи уникальны | нет ключа `null` при естественном порядке[^treemap-put] |
| `ArrayDeque` | `Deque` | от головы к хвосту | да[^arraydeque-occurrence] | запрещён[^arraydeque] |
| `PriorityQueue` | `Queue` | голова — наименьший элемент; итератор не следует никакому определённому порядку[^priorityqueue] | да[^priorityqueue-remove] | запрещён[^priorityqueue] |

### Списки

`ArrayList` — реализация `List` на массиве переменного размера, а урок [Массивы](../../01-basics/arrays/) сравнивает его с обычным массивом.[^arraylist] The Java Tutorials говорят, что в большинстве случаев вы будете использовать `ArrayList`, а не `LinkedList`.[^tut-list] Основные операции:

```java title="ListBasics.java"
import java.util.ArrayList;
import java.util.List;

public class ListBasics {
    public static void main(String[] args) {
        List<String> payments = new ArrayList<>();
        payments.add("P-1");
        payments.add("P-2");
        payments.add("P-1");                 // duplicates are allowed
        payments.add(0, "P-0");              // insert at index 0
        System.out.println(payments + " size=" + payments.size());

        System.out.println(payments.get(1));            // by index, from 0
        payments.set(1, "P-1a");                         // replace
        System.out.println(payments.indexOf("P-1") + " " + payments.contains("P-9"));
        payments.remove("P-1");                          // first occurrence
        System.out.println(payments);

        for (String id : payments) {                     // for-each, in list order
            System.out.print(id + ";");
        }
        System.out.println();
    }
}
```

Вывод:

```text
[P-0, P-1, P-2, P-1] size=4
P-1
3 false
[P-0, P-1a, P-2]
P-0;P-1a;P-2;
```

`add(0, …)` сдвигает вправо элемент на этой позиции и все последующие, `set` заменяет элемент, а `remove(Object)` удаляет первый элемент, равный аргументу.[^list-add-index][^list-set][^list-remove-object] `contains` и `indexOf` сравнивают через `equals`,[^collection][^list-indexof] поэтому списку ваших собственных объектов нужен корректный `equals`: см. [equals, hashCode и toString](../../02-oop/equals-hashcode-tostring/).

### Множества

Множество отвечает на вопрос «видел ли я это?» и отбрасывает дубликаты. Три реализации общего назначения различаются прежде всего порядком обхода, а также стоимостью операций:[^tut-set]

```java title="SetBasics.java"
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.TreeSet;

public class SetBasics {
    public static void main(String[] args) {
        List<String> incoming = List.of("USD", "EUR", "USD", "GBP", "EUR");

        Set<String> hash = new HashSet<>(incoming);
        System.out.println(hash.size() + " " + hash.contains("GBP"));
        System.out.println(hash.add("USD") + " " + hash.add("CHF"));   // false: already there

        Set<String> linked = new LinkedHashSet<>(incoming);
        System.out.println(linked);                  // first-insertion order

        Set<String> sorted = new TreeSet<>(incoming);
        System.out.println(sorted);                  // natural (alphabetical) order
    }
}
```

Вывод:

```text
3 true
false true
[USD, EUR, GBP]
[EUR, GBP, USD]
```

`add` возвращает `false`, если элемент уже есть во множестве.[^set-add] Программа не печатает сам `HashSet`: он не гарантирует никакого порядка обхода, поэтому коду нельзя зависеть от того порядка, который он показывает.[^hashset] `LinkedHashSet` обходит элементы в порядке вставки, и повторное добавление уже имеющегося элемента не перемещает его.[^linkedhashset] `TreeSet` сортирует по естественному порядку или по `Comparator`.[^treeset] Множества на основе хешей находят элементы через `hashCode` и `equals`; что происходит, когда они неверны, описано в уроке [equals, hashCode и toString](../../02-oop/equals-hashcode-tostring/).

### Отображения

Отображение (map) хранит значения по ключу: балансы по счёту, курсы по валютной паре.

```java title="MapBasics.java"
import java.util.HashMap;
import java.util.Map;
import java.util.TreeMap;

public class MapBasics {
    public static void main(String[] args) {
        Map<String, Long> balances = new HashMap<>();    // account -> cents
        balances.put("ACC-2", 5_000L);
        balances.put("ACC-1", 12_000L);
        Long old = balances.put("ACC-2", 7_500L);        // same key: value replaced
        System.out.println(old + " " + balances.get("ACC-2") + " " + balances.size());
        System.out.println(balances.get("ACC-9") + " " + balances.containsKey("ACC-9"));

        Map<String, Long> sorted = new TreeMap<>(balances);
        for (Map.Entry<String, Long> e : sorted.entrySet()) {
            System.out.println(e.getKey() + " -> " + e.getValue());
        }
        balances.remove("ACC-1");
        System.out.println(balances);
    }
}
```

Вывод:

```text
5000 7500 2
null false
ACC-1 -> 12000
ACC-2 -> 7500
{ACC-2=7500}
```

`put` с уже существующим ключом заменяет значение и возвращает предыдущее; `get` возвращает `null`, когда пары для этого ключа нет.[^map-put][^map-get] `HashMap` может и отображать ключ на `null`,[^hashmap] поэтому `null` из `get` не различает эти два случая: различает `containsKey`.[^map-get] `Map` обходят через одно из трёх его представлений, `keySet()`, `values()` или `entrySet()`; порядок — это порядок итераторов этих представлений.[^map] `TreeMap` хранит ключи отсортированными, `LinkedHashMap` сохраняет порядок вставки, `HashMap` не обещает никакого порядка.[^treemap][^linkedhashmap][^hashmap] Для ключей-перечислений есть `EnumMap` (слой senior).

### Очереди и стеки

```java title="QueueBasics.java"
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.PriorityQueue;
import java.util.Queue;

public class QueueBasics {
    public static void main(String[] args) {
        Queue<String> fifo = new ArrayDeque<>();
        fifo.offer("first");
        fifo.offer("second");
        System.out.println(fifo.poll() + " " + fifo.peek() + " " + fifo.size());

        Deque<String> stack = new ArrayDeque<>();
        stack.push("a");
        stack.push("b");
        System.out.println(stack.pop() + " " + stack.pop() + " " + stack.poll());

        Queue<Integer> byPriority = new PriorityQueue<>();
        for (int n : new int[] {5, 1, 4, 2, 3}) {
            byPriority.offer(n);
        }
        System.out.println(byPriority);              // internal order, not sorted
        StringBuilder out = new StringBuilder();
        while (!byPriority.isEmpty()) {
            out.append(byPriority.poll()).append(' '); // always the least element
        }
        System.out.println(out.toString().trim());
    }
}
```

Вывод на JDK 17:

```text
first second 1
b a null
[1, 2, 4, 5, 3]
1 2 3 4 5
```

У каждой операции `Queue` две формы: `add`, `remove`, `element` выбрасывают исключение при неудаче, `offer`, `poll`, `peek` возвращают специальное значение (`false` или `null`).[^queue] `poll` на пустом стеке вернул `null`. Используемый как стек, `Deque` кладёт и снимает элементы со своей головы.[^deque] Документация `Deque` говорит, что его следует использовать вместо устаревшего класса `Stack`, а `ArrayDeque`, вероятно, быстрее `Stack` в роли стека и быстрее `LinkedList` в роли очереди.[^deque][^arraydeque] `PriorityQueue` всегда выдаёт сначала свой наименьший элемент, но его итератор, а значит и `toString`, не обязан следовать какому-либо порядку:[^priorityqueue] третья строка показывает внутренний порядок на JDK 17. Урок [Стеки, очереди и кучи](../../04-algorithms/stacks-queues-heaps/) использует эти классы в алгоритмах.

### For-each и фабрики немодифицируемых коллекций

Улучшенный цикл for работает с массивами и с любым `Iterable`; для `Iterable` компилятор превращает его в цикл по `iterator()`.[^jls-14-14-2] Эта деталь объясняет первую ловушку слоя middle.

`List.of`, `Set.of` и `Map.of` (начиная с Java 9) создают небольшие **немодифицируемые** коллекции одним выражением:[^list-unmodifiable][^set-unmodifiable][^map-unmodifiable]

```java title="Factories.java"
import java.util.List;
import java.util.Map;
import java.util.Set;

public class Factories {
    static void attempt(String label, Runnable action) {
        try {
            action.run();
            System.out.println(label + ": ok");
        } catch (RuntimeException e) {
            System.out.println(label + ": " + e.getClass().getSimpleName());
        }
    }

    public static void main(String[] args) {
        List<String> currencies = List.of("EUR", "USD");
        Set<String> blocked = Set.of("XXX", "XTS");
        Map<String, Integer> decimals = Map.of("EUR", 2, "JPY", 0);
        System.out.println(currencies.get(1) + " " + blocked.contains("XTS") + " " + decimals.get("JPY"));

        attempt("List.of add", () -> currencies.add("GBP"));
        attempt("Map.of put", () -> decimals.put("GBP", 2));
        attempt("List.of with null", () -> List.of("EUR", null));
        attempt("Set.of duplicate", () -> Set.of("EUR", "EUR"));
        attempt("Map.of duplicate key", () -> Map.of("EUR", 2, "EUR", 3));
    }
}
```

Вывод:

```text
USD true 0
List.of add: UnsupportedOperationException
Map.of put: UnsupportedOperationException
List.of with null: NullPointerException
Set.of duplicate: IllegalArgumentException
Map.of duplicate key: IllegalArgumentException
```

Правила из документации `List`, `Set` и `Map`:[^list-unmodifiable][^set-unmodifiable][^map-unmodifiable]

- Каждый метод-мутатор выбрасывает `UnsupportedOperationException`.[^list-unmodifiable][^map-unmodifiable]
- Элементы, ключи и значения `null` отвергаются с `NullPointerException`.[^list-unmodifiable][^map-unmodifiable]
- `Set.of` и `Map.of` отвергают дублирующиеся элементы или ключи с `IllegalArgumentException`.[^set-unmodifiable][^map-unmodifiable]
- `List.of` сохраняет порядок своих аргументов; порядок обхода `Set.of` и `Map.of` не специфицирован и может меняться.[^list-unmodifiable][^set-unmodifiable][^map-unmodifiable]

`Map.of` принимает до десяти пар ключ-значение; для большего числа есть `Map.ofEntries`, принимающий пары `Map.entry(k, v)`.[^map-of] Эти коллекции немодифицируемые, а это не то же самое, что неизменяемые: их элементы по-прежнему могут быть изменяемыми объектами. Урок [Неизменяемые объекты](../../02-oop/immutability/) сравнивает их с `List.copyOf` и `Collections.unmodifiableList`.[^collection-unmodifiable]

## Middle: выбор, обход и безопасное изменение

### Что документация обещает о стоимости

Javadoc каждого класса указывает его гарантии производительности. Как классы их обеспечивают (рост массива, хеш-корзины, красно-чёрные деревья), разбирает урок [Как устроены HashMap, ArrayList и TreeMap](../../03-core-apis/collections-internals/).

| Класс | Задокументированная стоимость |
|-------|-------------------------------|
| `ArrayList` | `size`, `isEmpty`, `get`, `set`, `iterator` за константное время; `add` за амортизированное константное время (добавление n элементов занимает O(n)); остальные операции, грубо говоря, за линейное время[^arraylist] |
| `LinkedList` | операции с индексом проходят список от начала или от конца, смотря что ближе[^linkedlist] |
| `HashMap`, `HashSet` | `get`/`put` (`add`, `remove`, `contains`) за константное время, если хеш-функция правильно распределяет элементы по корзинам; обход за время, пропорциональное ёмкости плюс размеру[^hashmap][^hashset] |
| `LinkedHashMap`, `LinkedHashSet` | базовые операции за константное время, вероятно, чуть медленнее, чем у `HashMap`; обход пропорционален только размеру[^linkedhashmap][^linkedhashset] |
| `TreeMap`, `TreeSet` | гарантированное log(n) для `containsKey`, `get`, `put`, `remove` (`add`, `remove`, `contains`)[^treemap][^treeset] |
| `ArrayDeque` | большинство операций за амортизированное константное время; `remove(Object)`, `contains`, `iterator.remove()` и массовые операции за линейное время[^arraydeque] |
| `PriorityQueue` | O(log n) для `offer`, `poll`, `remove()`, `add`; линейное время для `remove(Object)` и `contains`; константное для `peek`, `element`, `size` (примечание о реализации)[^priorityqueue] |

Три следствия, которые всплывают на код-ревью:

- `list.get(i)` в цикле — нормально для `ArrayList` и медленно для `LinkedList`. Сама документация `List` говорит, что обход, как правило, предпочтительнее индексации, если вызывающий код не знает реализацию.[^list]
- `contains` у `ArrayList` выполняется за линейное время,[^arraylist] поэтому проверка принадлежности к большому списку внутри цикла стоит времени, пропорционального произведению двух размеров. Сначала положите проверяемые значения в `HashSet`.
- «Константное время» у коллекций на основе хешей предполагает хороший `hashCode`. Javadoc `HashMap` предупреждает, что множество ключей с одинаковым `hashCode()` — верный способ замедлить любую хеш-таблицу.[^hashmap]

### Выбор коллекции

Блок-схема превращает гарантии в вопросы: ищете ли вы значения по ключу, должны ли элементы быть уникальными и какой порядок вам нужен. Она следует советам The Java Tutorials по реализациям общего назначения и документации классов выше.[^tut-set][^tut-map][^tut-list][^deque][^priorityqueue]

```mermaid
flowchart TD
  start{"Ищете значения по ключу?"} -->|"да"| korder{"Порядок ключей?"}
  korder -->|"не нужен"| hm["HashMap"]
  korder -->|"вставки или доступа"| lhm["LinkedHashMap"]
  korder -->|"отсортированный"| tm["TreeMap"]
  start -->|"нет"| uniq{"Элементы уникальны?"}
  uniq -->|"да"| sorder{"Порядок?"}
  sorder -->|"не нужен"| hs["HashSet"]
  sorder -->|"вставки"| lhs["LinkedHashSet"]
  sorder -->|"отсортированный"| ts["TreeSet"]
  uniq -->|"нет"| access{"Как берутся элементы?"}
  access -->|"по индексу или по порядку"| al["ArrayList"]
  access -->|"с концов"| ad["ArrayDeque"]
  access -->|"наименьший первым"| pq["PriorityQueue"]
```

Для ключей или элементов-перечислений существуют специализированные реализации `EnumMap` и `EnumSet`, вероятно, более быстрые, чем их аналоги на основе хешей (слой senior).[^enummap][^enumset] The Java Tutorials формулируют выбор по умолчанию прямо: «можно смело ставить на то, что большую часть времени вы будете использовать `HashSet`» (It's a fair bet that you'll end up using `HashSet` most of the time); для отображений — `HashMap` для максимальной скорости, когда порядок обхода не важен, `TreeMap` для отсортированных ключей, `LinkedHashMap` для производительности, близкой к `HashMap`, с порядком вставки.[^tut-set][^tut-map]

### Fail-fast-итераторы и ConcurrentModificationException

Итераторы `ArrayList`, `HashMap` и других классов общего назначения — **fail-fast** («быстро отказывающие»): если коллекцию структурно изменили после создания итератора любым способом, кроме собственных методов итератора, итератор выбрасывает `ConcurrentModificationException`.[^arraylist-failfast][^hashmap] Структурное изменение добавляет или удаляет элементы; замена значения элемента таковым не является.[^arraylist] Вопреки названию исключения, хватает одного потока:[^cme]

```java title="Removal.java"
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;

public class Removal {
    public static void main(String[] args) {
        List<String> ids = new ArrayList<>(List.of("ok-1", "bad-1", "ok-2", "bad-2"));
        try {
            for (String id : ids) {
                if (id.startsWith("bad")) ids.remove(id);    // modifies the list directly
            }
        } catch (RuntimeException e) {
            System.out.println("for-each: " + e.getClass().getSimpleName() + " " + ids);
        }

        List<String> three = new ArrayList<>(List.of("ok-1", "bad-1", "bad-2"));
        for (String id : three) {
            if (id.startsWith("bad")) three.remove(id);  // removes the second-to-last element
        }
        System.out.println("no exception, but: " + three);

        List<String> safe = new ArrayList<>(List.of("ok-1", "bad-1", "ok-2", "bad-2"));
        for (Iterator<String> it = safe.iterator(); it.hasNext(); ) {
            if (it.next().startsWith("bad")) it.remove();  // removes through the iterator
        }
        List<String> shorter = new ArrayList<>(List.of("ok-1", "bad-1", "ok-2", "bad-2"));
        shorter.removeIf(id -> id.startsWith("bad"));
        System.out.println(safe + " " + shorter);
    }
}
```

Вывод на JDK 17:

```text
for-each: ConcurrentModificationException [ok-1, ok-2, bad-2]
no exception, but: [ok-1, bad-2]
[ok-1, ok-2] [ok-1, ok-2]
```

Разберём построчно:

- Цикл for-each вызывает `iterator()`, а затем на каждом проходе `hasNext()` и `next()`.[^jls-14-14-2] После `ids.remove("bad-1")` следующий вызов `next()` увидел, что список изменился, и выбросил исключение.[^arraylist-failfast][^arraylist-source]
- Второй цикл удалил предпоследний элемент. В исходном коде JDK 17 `hasNext()` лишь сравнивает курсор с текущим размером, а проверка, выбрасывающая исключение, находится в `next()`;[^arraylist-source] после удаления `hasNext()` вернул `false`, поэтому цикл тихо завершился и так и не посмотрел на `bad-2`. Именно поэтому документация говорит, что fail-fast-поведение «не может быть гарантировано» (cannot be guaranteed): итераторы выбрасывают исключение по принципу best-effort, и было бы ошибкой писать программу, корректность которой зависит от этого исключения. Используйте его только для обнаружения ошибок.[^arraylist-failfast][^cme]
- `Iterator.remove()` удаляет последний элемент, возвращённый `next()`, и может вызываться один раз на каждый вызов `next()`.[^iterator-remove] `removeIf` (Java 8+) удаляет все элементы, удовлетворяющие предикату; его реализация по умолчанию использует `remove` итератора.[^collection-removeif] Для отображения примените те же инструменты к представлению: `map.entrySet().removeIf(…)` удаляет пары, потому что множество пар поддерживает удаление через свой итератор и записывает изменения в отображение.[^map-entryset][^collection-removeif]

Лямбда `id -> id.startsWith("bad")` — это предикат; лямбды и `forEach` разбирает урок [Лямбды и стримы](../../03-core-apis/lambdas-and-streams/).

### Ловушка remove(int) в списках Integer

У `List` два метода `remove`: `remove(int index)` удаляет элемент на позиции, `remove(Object o)` удаляет первый элемент, равный `o`.[^list-remove-int][^list-remove-object] У `List<Integer>` вызов с аргументом `int` выбирает первый:

```java title="RemoveIndex.java"
import java.util.ArrayList;
import java.util.List;

public class RemoveIndex {
    public static void main(String[] args) {
        List<Integer> amounts = new ArrayList<>(List.of(10, 1, 20, 1));
        amounts.remove(1);                     // remove(int index): the element at index 1
        System.out.println(amounts);

        amounts.remove(Integer.valueOf(1));    // remove(Object o): the first element equal to 1
        System.out.println(amounts);
    }
}
```

Вывод:

```text
[10, 20, 1]
[10, 20]
```

Компилятор выбирает между перегрузками по фазам, и первая фаза не допускает упаковку. `remove(int)` применим к аргументу `1` без упаковки, поэтому выбирается он, а `remove(Object)` даже не рассматривается.[^jls-15-12-2] Первый вызов удалил элемент с индексом 1, которым случайно оказалась `1`; со списком `List.of(10, 20, 1)` он удалил бы `20`. Чтобы удалить по значению, передайте `Integer`.

### API Map помимо get и put

Java 8 добавила в `Map` методы по умолчанию, которые заменяют привычную последовательность «get, проверить на `null`, put»:[^map-getordefault][^map-putifabsent][^map-computeifabsent][^map-merge]

| Метод | Что делает |
|-------|------------|
| `getOrDefault(key, d)` | значение, или `d`, если в отображении нет пары для ключа[^map-getordefault] |
| `putIfAbsent(key, v)` | связывает `v` с ключом, только если ключа нет (или он отображён на `null`); возвращает текущее значение или `null`[^map-putifabsent] |
| `computeIfAbsent(key, f)` | если ключа нет (или он отображён на `null`), вычисляет значение функцией `f` и сохраняет его, если оно не `null`; возвращает текущее значение. Идиома из Javadoc для отображения с несколькими значениями на ключ: `map.computeIfAbsent(key, k -> new HashSet<V>()).add(v)`[^map-computeifabsent] |
| `merge(key, v, f)` | сохраняет `v`, если ключа нет (или он отображён на `null`), иначе заменяет значение на `f(old, v)` и удаляет пару, если результат `null`[^map-merge] |

```java title="MapApi.java"
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class MapApi {
    record Payment(String id, String currency, long cents) {}

    public static void main(String[] args) {
        List<Payment> batch = List.of(
                new Payment("P-1", "EUR", 1_000), new Payment("P-2", "USD", 500),
                new Payment("P-3", "EUR", 250), new Payment("P-4", "GBP", 700));

        Map<String, Long> totals = new TreeMap<>();
        Map<String, List<String>> idsByCurrency = new TreeMap<>();
        for (Payment p : batch) {
            totals.merge(p.currency(), p.cents(), Long::sum);           // add or sum up
            idsByCurrency.computeIfAbsent(p.currency(), c -> new ArrayList<>()).add(p.id());
        }
        System.out.println(totals);
        System.out.println(idsByCurrency);
        System.out.println(totals.getOrDefault("CHF", 0L));            // no mapping: the default

        System.out.println(totals.putIfAbsent("EUR", 0L) + " " + totals.putIfAbsent("CHF", 0L));
        for (Map.Entry<String, Long> e : totals.entrySet()) {
            if (e.getKey().equals("USD")) e.setValue(e.getValue() * 2);  // writes through to the map
        }
        System.out.println(totals);
    }
}
```

Вывод:

```text
{EUR=1250, GBP=700, USD=500}
{EUR=[P-1, P-3], GBP=[P-4], USD=[P-2]}
0
1250 null
{CHF=0, EUR=1250, GBP=700, USD=1000}
```

Что стоит знать:

- Обходите `entrySet()`, когда нужны и ключи, и значения: каждая пара несёт и то и другое, а `setValue` на паре из итератора меняет отображение; изменение отображения другими способами во время обхода делает результаты неопределёнными.[^map-entryset]
- `getOrDefault` возвращает значение по умолчанию, только когда **пары нет**. Если `HashMap` отображает ключ на `null`, он возвращает `null`.[^map-getordefault]
- Функция, переданная в `computeIfAbsent` или `merge`, не должна изменять отображение. `HashMap` выбрасывает `ConcurrentModificationException`, по принципу best-effort, если обнаруживает это.[^map-computeifabsent][^hashmap-computeifabsent]
- Реализации по умолчанию не дают никаких гарантий атомарности.[^map-putifabsent] Об отображениях, разделяемых между потоками, — в слое senior.

`record Payment(…)` объявляет небольшой класс данных; его разбирает урок [Records, enums и sealed-типы](../../02-oop/records-enums-sealed/).

### Сортировка с помощью Comparator

`List.sort(c)` сортирует список по `Comparator`, а с `null` — по естественному порядку элементов (`Comparable`). Сортировка устойчива: равные элементы сохраняют свой относительный порядок.[^list-sort] У `Comparator` есть фабричные и комбинирующие методы: `comparing` извлекает ключ сортировки, `thenComparing` разрешает равенство вторым компаратором, `reversed` обращает порядок, а `nullsFirst`/`nullsLast` оборачивают компаратор, чтобы обрабатывать `null`.[^comparator-comparing][^comparator-thencomparing][^comparator-reversed][^comparator-nullsfirst] `TreeSet` и `TreeMap` принимают компаратор в конструкторах.[^treeset][^treemap]

```java title="Sorting.java"
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.TreeSet;

public class Sorting {
    record Payment(String id, String currency, long cents) {}

    public static void main(String[] args) {
        List<Payment> payments = new ArrayList<>(List.of(
                new Payment("P-1", "USD", 500), new Payment("P-2", "EUR", 900),
                new Payment("P-3", "EUR", 500), new Payment("P-4", "USD", 900)));

        payments.sort(Comparator.comparing(Payment::currency)
                .thenComparing(Payment::cents, Comparator.reverseOrder()));
        List<String> order = new ArrayList<>();
        for (Payment p : payments) order.add(p.id());
        System.out.println(order);

        Comparator<Payment> byAmount = Comparator.comparingLong(Payment::cents);
        Set<Payment> largestFirst = new TreeSet<>(byAmount.reversed());
        largestFirst.addAll(payments);
        System.out.println(largestFirst.size() + " of " + payments.size());  // equal amounts collapse

        Set<Payment> fixed = new TreeSet<>(byAmount.reversed().thenComparing(Payment::id));
        fixed.addAll(payments);
        System.out.println(fixed.size() + " of " + payments.size());
    }
}
```

Вывод:

```text
[P-2, P-3, P-4, P-1]
2 of 4
4 of 4
```

Список отсортирован по валюте, затем по сумме от большей к меньшей. `TreeSet` потерял два платежа: отсортированное множество сравнивает элементы только своим компаратором, поэтому два платежа с одинаковой суммой для него «один и тот же элемент», и второй `add` игнорируется.[^treeset] Документация `Comparator` называет такой порядок **несогласованным с equals** (inconsistent with equals) и предупреждает, что отсортированное множество или отображение с таким порядком нарушает общий контракт `Set` или `Map`.[^comparator] Уникальный дополнительный критерий (id) исправляет это. Тот же эффект с ключами `BigDecimal` показан в уроке [equals, hashCode и toString](../../02-oop/equals-hashcode-tostring/).

### null, списки фиксированного размера и другие ограничения

Некоторые реализации ограничивают свои элементы, и нарушение ограничения выбрасывает непроверяемое исключение, обычно `NullPointerException` или `ClassCastException`. Запрос о наличии недопустимого элемента может выбросить исключение или вернуть `false`, в зависимости от реализации.[^collection-restrictions]

```java title="Restrictions.java"
import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class Restrictions {
    static void attempt(String label, Runnable action) {
        try {
            action.run();
            System.out.println(label + ": ok");
        } catch (RuntimeException e) {
            System.out.println(label + ": " + e.getClass().getSimpleName());
        }
    }

    public static void main(String[] args) {
        attempt("HashMap null key", () -> new HashMap<String, Long>().put(null, 1L));
        attempt("TreeMap null key", () -> new TreeMap<String, Long>().put(null, 1L));
        attempt("ArrayDeque null", () -> new ArrayDeque<String>().offer(null));
        attempt("List.of contains(null)", () -> List.of("EUR").contains(null));

        String[] codes = {"EUR", "USD"};
        List<String> fixedSize = Arrays.asList(codes);
        attempt("Arrays.asList set", () -> fixedSize.set(0, "GBP"));
        attempt("Arrays.asList add", () -> fixedSize.add("CHF"));
        System.out.println(codes[0]);                   // the list writes through to the array
    }
}
```

Вывод на JDK 17:

```text
HashMap null key: ok
TreeMap null key: NullPointerException
ArrayDeque null: NullPointerException
List.of contains(null): NullPointerException
Arrays.asList set: ok
Arrays.asList add: UnsupportedOperationException
GBP
```

- `HashMap` допускает ключ `null`; `TreeMap` выбрасывает исключение для ключа `null`, когда использует естественный порядок (или компаратор, не допускающий `null`).[^hashmap][^treemap-put]
- `ArrayDeque` и `PriorityQueue` запрещают `null`; документация `Queue` объясняет, что `null` — это специальное значение, которое `poll` возвращает для пустой очереди.[^arraydeque][^priorityqueue][^queue]
- Списки `List.of` отвергают элементы `null`;[^list-unmodifiable] на JDK 17 исключение выбрасывает даже `contains(null)`, что допускает правило «может выбросить исключение» выше.[^collection-restrictions]
- `Arrays.asList` возвращает список **фиксированного размера**, основанный на массиве: `set` работает и записывает изменение в массив, операции, которые изменили бы размер, выбрасывают `UnsupportedOperationException`.[^arrays-aslist] Урок [Массивы](../../01-basics/arrays/) подробнее показывает этот мост. Чтобы получить список, который может расти, скопируйте его: `new ArrayList<>(Arrays.asList(codes))`.

### Немодифицируемый — не значит неизменяемый: сводка

| Что у вас есть | Можно ли изменить через эту ссылку? | Может ли оно измениться без вашего участия? |
|----------------|-------------------------------------|---------------------------------------------|
| `new ArrayList<>(…)` | да | да |
| `Arrays.asList(array)` | только `set`; размер фиксирован[^arrays-aslist] | да, через массив[^arrays-aslist] |
| `Collections.unmodifiableList(list)` | нет[^collection-unmodview] | да, через `list`: это представление[^collection-unmodview] |
| `List.of(…)`, `List.copyOf(…)` | нет[^list-unmodifiable] | нет; элементы, которые являются изменяемыми объектами, всё ещё могут меняться[^list-unmodifiable] |

**Представление** (view) не хранит собственных элементов и делегирует базовой коллекции: немодифицируемые обёртки, `subList` и `entrySet` — представления,[^collection-view] как и `keySet` и `values` отображения.[^map] Немодифицируемая коллекция не обязательно неизменяема: если её элементы изменяемы, то и коллекция, очевидно, изменяема.[^collection-unmodifiable] Когда что использовать, разбирает урок [Неизменяемые объекты](../../02-oop/immutability/); слой senior ниже применяет это на границах API. `UnsupportedOperationException` от необязательной операции, увиденное со стороны вызывающего кода, обсуждается в уроке [SOLID](../../02-oop/solid/).

### Java 21: упорядоченные коллекции (sequenced collections)

До Java 21 у коллекций с порядком не было общего типа, и первый или последний элемент у каждой получали по-своему: `list.get(list.size() - 1)`, `deque.getLast()`, `sortedSet.last()`, а для последнего элемента `LinkedHashSet` — никак, кроме обхода всего множества.[^jep431] JEP 431 (Java 21) добавил `SequencedCollection`, `SequencedSet` и `SequencedMap`, встроенные как суперинтерфейсы `List`, `Deque`, `SortedSet`, `LinkedHashSet`, `SortedMap` и `LinkedHashMap`.[^jep431] Они объявляют `getFirst`, `getLast`, `addFirst`, `addLast`, `removeFirst`, `removeLast` и `reversed()` — представление в обратном порядке; `SequencedMap` добавляет `firstEntry`, `lastEntry`, `pollFirstEntry`, `pollLastEntry`, `putFirst`, `putLast` и упорядоченные представления ключей, значений и пар.[^sequencedcollection][^sequencedmap] На Java 21 и новее:

<!-- snippet -->
```java
List<String> ids = new ArrayList<>(List.of("P-1", "P-2", "P-3"));
String last = ids.getLast();                   // "P-3"; on Java 17: ids.get(ids.size() - 1)
for (String id : ids.reversed()) { /* P-3, P-2, P-1 */ }

LinkedHashMap<String, Long> recent = new LinkedHashMap<>();
recent.put("P-1", 100L);
recent.put("P-2", 200L);
Map.Entry<String, Long> oldest = recent.firstEntry();   // P-1=100
```

Примеры этого урока работают на Java 17, где у `List` и `LinkedHashMap` этих методов нет.[^list-17] Отсортированные коллекции не умеют явно позиционировать элементы: `TreeSet.addFirst` и `TreeMap.putFirst` выбрасывают `UnsupportedOperationException`.[^jep431][^treeset][^treemap]

## Senior: коллекции в продакшене

### Сколько коллекция стоит по памяти

Коллекции хранят ссылки, поэтому значения `long` и `int` упаковываются в объекты (стоимость самой упаковки см. в уроке [Массивы](../../01-basics/arrays/)). `LinkedList` выделяет узел на каждый элемент, а `ArrayList` этого делать не нужно.[^tut-list][^linkedlist] Эта программа измеряет, сколько байт выделяет текущий поток, чтобы построить каждую коллекцию из миллиона значений `Long`, тем же счётчиком, что и в уроке о массивах:[^threadmxbean]

```java title="Footprint.java"
import java.lang.management.ManagementFactory;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashSet;
import java.util.LinkedList;
import java.util.Locale;
import java.util.function.Supplier;

public class Footprint {
    static final com.sun.management.ThreadMXBean THREADS =
            (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
    static final int N = 1_000_000;
    static Object keep;                                   // keeps each result reachable

    static void measure(String label, Supplier<Object> work) {
        long before = THREADS.getCurrentThreadAllocatedBytes();
        keep = work.get();
        long after = THREADS.getCurrentThreadAllocatedBytes();
        System.out.printf(Locale.ROOT, "%-26s %,12d bytes%n", label, after - before);
    }

    static Object fill(Collection<Long> c) {
        for (int i = 0; i < N; i++) c.add(1_000L + i);    // boxes each long into a Long
        return c;
    }

    public static void main(String[] args) {
        measure("long[]", () -> new long[N]);
        measure("ArrayList<Long> (sized)", () -> fill(new ArrayList<>(N)));
        measure("ArrayList<Long> (grown)", () -> fill(new ArrayList<>()));
        measure("ArrayDeque<Long>", () -> fill(new ArrayDeque<>()));
        measure("LinkedList<Long>", () -> fill(new LinkedList<>()));
        measure("HashSet<Long>", () -> fill(new HashSet<>()));
    }
}
```

Вывод в трёх запусках на JDK 17 с настройками по умолчанию (счётчик даёт приближённое значение, а другие JVM или настройки печатают другие числа):[^threadmxbean]

```text
long[]                        8,000,016 bytes
ArrayList<Long> (sized)      28,001,624 bytes
ArrayList<Long> (grown)      38,586,416 bytes
ArrayDeque<Long>             38,853,408 bytes
LinkedList<Long>             48,000,264 bytes
HashSet<Long>                72,778,112 bytes
```

Счётчик сообщает общий объём памяти, выделенной потоком, поэтому в него входят и массивы, выброшенные по мере роста коллекции.[^threadmxbean] Что показывают числа:

- **Упаковка преобладает.** `ArrayList`, заранее созданный нужного размера, выделил 28 МБ на 8 МБ значений: около 24 байт на объект `Long` плюс 4 байта на ссылку в его массиве — то же соотношение, что урок [Массивы](../../01-basics/arrays/) измерил для `Long[]`.
- **Рост стоит выделений.** `ArrayList`, начавший с пустого, выделил примерно на 10 МБ больше, чем созданный нужного размера: массивы, из которых он вырос, стали мусором. Создание списка с ожидаемым размером или вызов `ensureCapacity` перед добавлением множества элементов «может уменьшить объём постепенных перевыделений» (may reduce the amount of incremental reallocation), как сказано в Javadoc.[^arraylist]
- **Узел на элемент.** `LinkedList` выделил на 20 МБ больше, чем `ArrayList` нужного размера: один объект-узел на элемент вместо одной ячейки в массиве. The Java Tutorials добавляют, что позиционный доступ у него линейный, а постоянный множитель гораздо хуже, и советуют измерить оба варианта, прежде чем выбрать `LinkedList`, поскольку `ArrayList` обычно быстрее.[^tut-list]
- **Хеш-множества стоят на элемент больше всего**: здесь около 73 байт выделено на значение, включая `Long`. `HashSet` основан на экземпляре `HashMap`.[^hashset]

Итак, выбор коллекции проявляется в использовании кучи и в объёме мусора, который создаёт программа. Для больших объёмов числовых данных примитивный массив в несколько раз меньше. `jcmd <pid> GC.class_histogram` выдаёт статистику использования кучи по классам,[^jcmd] а урок [Массивы](../../01-basics/arrays/) показывает, как читать в ней коллекции упакованных значений. Во что обходится мусор, разбирает урок [Сборка мусора](../../09-jvm/garbage-collection/).

### Размер HashMap: начальная ёмкость и коэффициент загрузки

У `HashMap` два параметра, влияющих на производительность. **Ёмкость** (capacity) — число корзин; **коэффициент загрузки** (load factor) — насколько заполненной может стать таблица, прежде чем её перехешируют примерно в удвоенное число корзин. Коэффициент загрузки по умолчанию 0.75, по словам Javadoc, — хороший компромисс между затратами времени и памяти.[^hashmap] Начальная ёмкость по умолчанию — 16.[^hashmap-ctor]

Правило, которое даёт Javadoc: если начальная ёмкость больше максимального числа записей, делённого на коэффициент загрузки, перехеширование никогда не произойдёт.[^hashmap] Для миллиона записей с коэффициентом по умолчанию это больше 1 333 333:

<!-- snippet -->
```java
int expected = 1_000_000;
Map<String, Long> byAccount = new HashMap<>((int) Math.ceil(expected / 0.75));   // Java 17
Map<String, Long> same = HashMap.newHashMap(expected);                           // Java 19+
```

`new HashMap<>(1_000_000)` этому правилу не удовлетворяет: его аргумент — ёмкость, а не ожидаемое число записей. На JDK 17 такое отображение один раз перехешировалось, пока в него добавляли миллион записей (проверено чтением размера его таблицы). В Java 19 появился `HashMap.newHashMap(int numMappings)`, который принимает ожидаемое число пар, и Javadoc `HashMap(int)` в Java 21 советует использовать для этого именно его.[^hashmap-newhashmap][^hashmap-ctor] Не завышайте размер и в другую сторону: обход `HashMap` или `HashSet` занимает время, пропорциональное ёмкости плюс размеру, поэтому Javadoc предостерегает от слишком большой начальной ёмкости (или слишком маленького коэффициента загрузки), если важна производительность обхода. Обход `LinkedHashMap` от ёмкости не зависит.[^hashmap][^linkedhashmap]

### Порядок обхода — не контракт

`HashMap` не даёт никаких гарантий относительно порядка и не гарантирует, что порядок будет оставаться неизменным со временем.[^hashmap] Обе половины видны в одной программе:

```java title="HashOrder.java"
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.TreeMap;

public class HashOrder {
    public static void main(String[] args) {
        Map<Integer, String> hash = new HashMap<>();
        Map<Integer, String> linked = new LinkedHashMap<>();
        Map<Integer, String> tree = new TreeMap<>();
        for (int id : new int[] {3, 17, 1}) {
            hash.put(id, "acc" + id);
            linked.put(id, "acc" + id);
            tree.put(id, "acc" + id);
        }
        System.out.println("HashMap       " + hash.keySet());
        System.out.println("LinkedHashMap " + linked.keySet());
        System.out.println("TreeMap       " + tree.keySet());

        for (int id = 100; id < 110; id++) hash.put(id, "acc" + id);   // the map grows
        for (int id = 100; id < 110; id++) hash.remove(id);
        System.out.println("HashMap later " + hash.keySet());          // same keys, new order
    }
}
```

Вывод на JDK 17:

```text
HashMap       [17, 1, 3]
LinkedHashMap [3, 17, 1]
TreeMap       [1, 3, 17]
HashMap later [1, 3, 17]
```

`HashMap` не напечатал ни порядок вставки, ни отсортированный порядок, а после того как вырос и снова уменьшился до тех же трёх ключей, напечатал другой порядок. Немодифицируемые `Set.of` и `Map.of` идут дальше: их порядок обхода не специфицирован и может меняться,[^set-unmodifiable][^map-unmodifiable] а реализация JDK 17 подмешивает «соль» (salt), выбранную при запуске, чтобы, по словам комментария в исходном коде, «порядок обхода различался между запусками JVM» (iteration order will vary between JVM runs).[^immutablecollections]

```java title="SetOfOrder.java"
import java.util.Set;

public class SetOfOrder {
    public static void main(String[] args) {
        System.out.println(Set.of("EUR", "USD", "GBP", "CHF", "JPY"));
    }
}
```

Два запуска одного и того же class-файла на JDK 17 (порядок от запуска к запуску разный):

```text
[GBP, CHF, JPY, EUR, USD]
[JPY, EUR, USD, GBP, CHF]
```

Что из этого следует для продакшен-кода:

- **Тесты.** Тест, который сравнивает `map.toString()` или первый элемент `HashSet` с фиксированной строкой, проходит, пока не изменятся JDK, данные или ёмкость. Сравнивайте коллекции через `equals`: равенство `Set` и `Map` не зависит от порядка.[^set-equals][^map-equals] Где порядок важен, сначала отсортируйте или постройте `TreeMap` или `LinkedHashMap`.
- **Вывод клиентам.** JSON-ответ, построенный из `HashMap`, может после деплоя перечислять поля или элементы в другом порядке. Если от порядка зависят клиенты или подписи, задавайте его явно с помощью `LinkedHashMap` (порядок вставки) или `TreeMap` (отсортированный).[^linkedhashmap][^treemap]
- **Копия сохраняет порядок того типа, в который вы копируете.** `new LinkedHashMap<>(m)` создаёт копию с тем же порядком, что у `m`, каким бы ни был класс `m`; Javadoc особо отмечает, что это полезно, чтобы возвращать результаты в том порядке, в каком они были переданы.[^linkedhashmap]

### Защитные копии на границах API

Коллекция, переданная в объект или из него, разделяется с вызывающим кодом. Уроки [Неизменяемые объекты](../../02-oop/immutability/) и [Инкапсуляция](../../02-oop/encapsulation-and-packages/) показывают утечки; для коллекций инструменты такие:

<!-- snippet -->
```java
public final class Batch {
    private final List<Payment> payments;

    public Batch(List<Payment> payments) {
        this.payments = List.copyOf(payments);   // later changes to the argument are not reflected
    }

    public List<Payment> payments() {
        return payments;                          // unmodifiable: callers cannot add or remove
    }
}
```

- `List.copyOf`, `Set.copyOf` и `Map.copyOf` возвращают немодифицируемые копии, которые не отражают последующих изменений источника, и выбрасывают `NullPointerException` для элементов `null`, что заодно проверяет входные данные.[^list-copyof]
- Когда аргумент уже является немодифицируемым `List` из `List.of` или `List.copyOf`, `copyOf`, как правило, не создаёт копию, поэтому защитная копия дёшева, если вызывающие и так передают немодифицируемые списки.[^list-copyof]
- `Collections.unmodifiableList(internal)` ничего не копирует, но это представление: вызывающие видят каждое последующее изменение `internal`.[^collection-unmodview] Используйте его, когда нужно именно это, например доступ только для чтения к состоянию, которое владелец продолжает менять.

### EnumMap, EnumSet и отображения специального назначения

Для ключей-перечислений `EnumMap` внутри представлен массивом, хранится в порядке объявления ключей, отвергает ключи `null`, а его базовые операции выполняются за константное время и, вероятно (хотя и не гарантированно), быстрее, чем у `HashMap`.[^enummap] `EnumSet` — это битовый вектор, и его Javadoc представляет его как типобезопасную замену `int`-«битовым флагам».[^enumset] The Java Tutorials идут дальше: «Если вы хотите отобразить перечисление на значение, всегда следует использовать `EnumMap`, а не массив» (If you want to map an enum to a value, you should always use an EnumMap in preference to an array).[^tut-map] Их итераторы слабо согласованные (weakly consistent): они никогда не выбрасывают `ConcurrentModificationException`.[^enummap][^enumset] Почему ключом должна быть сама константа перечисления, а не её `ordinal()`, показывает урок [Records, enums и sealed-типы](../../02-oop/records-enums-sealed/).

Два отображения намеренно нарушают обычные правила:

- **`IdentityHashMap`** сравнивает ключи через `==` вместо `equals`. Его Javadoc говорит, что это не `Map` общего назначения и что он намеренно нарушает контракт `Map`; типичные применения — преобразования графа объектов, такие как сериализация или глубокое копирование, которые не должны сливать различные, но равные объекты.[^identityhashmap]
- **`WeakHashMap`** держит ключи через слабые ссылки: пара удаляется автоматически, когда ключ больше не используется обычным образом. Значения удерживаются сильными ссылками, поэтому значение, ссылающееся на собственный ключ, удерживает пару в живых.[^weakhashmap] The Java Tutorials предлагают его для структур данных «наподобие реестра» (registry-like).[^tut-map]

### Потокобезопасность: ни один из этих классов не потокобезопасен

Каждая реализация общего назначения из этого урока не синхронизирована.[^coll-overview] Их Javadoc повторяет правило: если несколько потоков одновременно обращаются к коллекции и хотя бы один изменяет её структурно, доступ нужно синхронизировать извне.[^arraylist][^hashmap] Документация `Collection` добавляет, что при отсутствии более сильной гарантии от реализации вызов любого метода коллекции, которую изменяет другой поток, имеет неопределённое поведение, в том числе обход уже существующим итератором.[^collection] Поэтому `ConcurrentModificationException` в многопоточном сервисе — симптом, который стоит расследовать, но его отсутствие ничего не доказывает: проверка делается по принципу best-effort.[^cme]

| Вариант | Что вы получаете | На что обратить внимание |
|---------|------------------|--------------------------|
| `Collections.synchronizedList`, `synchronizedMap`, … | потокобезопасное представление; каждый метод захватывает блокировку обёртки[^collections-synchronizedlist][^collections-source] | весь доступ должен идти через обёртку; обход, в том числе стримом, нужно выполнять внутри `synchronized (wrapper) { … }`[^collections-synchronizedlist][^collections-synchronizedmap]; последовательность вызовов вроде `containsKey`, затем `put` не атомарна, потому что каждый вызов берёт блокировку отдельно[^collections-source] |
| коллекции `java.util.concurrent` | `ConcurrentHashMap` обычно предпочтительнее синхронизированного `HashMap`, когда к нему обращается много потоков; `CopyOnWriteArrayList` — когда чтения и обходы значительно превосходят по числу обновления[^concurrent] | итераторы слабо согласованные: они никогда не выбрасывают `ConcurrentModificationException` и могут показывать или не показывать последующие изменения;[^concurrent] `ConcurrentHashMap` отвергает ключи и значения `null`[^concurrenthashmap] |
| без разделения | несинхронизированные коллекции предпочтительнее, когда коллекции не разделяются или доступны только при удержании других блокировок[^concurrent] | сама коллекция это не обеспечивает: это свойство вашего дизайна |

Как устроены конкурентные коллекции и как пользоваться их атомарными операциями, разбирает урок [Конкурентные коллекции и атомики](../../08-concurrency/concurrent-collections/).

### Три паттерна из финтеха

**Множество для дедупликации.** Платёжные события могут быть доставлены больше одного раза. `Set.add` возвращает `false` для элемента, который уже есть, и в этом вся проверка на дубликат:[^set-add]

```java title="Dedup.java"
import java.util.EnumMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

public class Dedup {
    enum Status { PENDING, AUTHORIZED, CAPTURED, FAILED }

    record Event(String paymentId, Status status) {}

    public static void main(String[] args) {
        List<Event> events = List.of(
                new Event("P-1", Status.CAPTURED), new Event("P-2", Status.FAILED),
                new Event("P-1", Status.CAPTURED), new Event("P-3", Status.CAPTURED));

        Set<String> processed = new HashSet<>();
        Map<Status, Integer> counts = new EnumMap<>(Status.class);
        for (Event e : events) {
            if (!processed.add(e.paymentId())) {        // add returns false for a duplicate
                System.out.println("skip duplicate " + e.paymentId());
                continue;
            }
            counts.merge(e.status(), 1, Integer::sum);
        }
        System.out.println(counts);                     // keys in declaration order
    }
}
```

Вывод:

```text
skip duplicate P-1
{CAPTURED=2, FAILED=1}
```

Компромиссы, которые нужно уметь отстоять: множество растёт с каждым увиденным id (около 73 байт на элемент в тесте расхода памяти выше, не считая `String`), оно живёт в куче одной JVM, поэтому после перезапуска оно пустое, а у каждого экземпляра сервиса оно своё, и `HashSet` небезопасно разделять между потоками.[^hashset] Множество в памяти — быстрый первый фильтр; надёжная дедупликация платежей — задача хранилища, как объясняет урок [Идемпотентные API и ключи идемпотентности](../../11-fintech/idempotent-apis/).

**LRU-кэш на `LinkedHashMap`.** `LinkedHashMap`, созданный с `accessOrder = true`, упорядочивает пары от давно использованных к недавно использованным, и его Javadoc называет это «хорошо подходящим для построения LRU-кэшей» (well-suited to building LRU caches). `removeEldestEntry` вызывается из `put` после каждой вставки, и возврат `true` удаляет старейшую пару.[^linkedhashmap][^linkedhashmap-ctor][^linkedhashmap-removeeldest]

```java title="RateCache.java"
import java.util.LinkedHashMap;
import java.util.Map;

public class RateCache {
    static final class LruCache<K, V> extends LinkedHashMap<K, V> {
        private final int maxEntries;

        LruCache(int maxEntries) {
            super(16, 0.75f, true);                 // true: access order, not insertion order
            this.maxEntries = maxEntries;
        }

        @Override
        protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
            return size() > maxEntries;             // called by put after each insertion
        }
    }

    public static void main(String[] args) {
        LruCache<String, String> rates = new LruCache<>(3);
        rates.put("EUR/USD", "1.0841");
        rates.put("GBP/USD", "1.2702");
        rates.put("USD/JPY", "151.32");
        rates.get("EUR/USD");                       // an access moves EUR/USD to the end
        rates.put("USD/CHF", "0.9037");             // a fourth entry evicts the eldest
        System.out.println(rates.keySet());
    }
}
```

Вывод:

```text
[USD/JPY, EUR/USD, USD/CHF]
```

`GBP/USD` вытеснен: после `get` он стал наименее недавно использованным. Подвох для сервиса: в `LinkedHashMap` с порядком доступа даже простой запрос через `get` — это структурное изменение.[^linkedhashmap] Читатели меняют отображение, поэтому кэшу, который несколько потоков только читают, всё равно нужна внешняя синхронизация вокруг каждого вызова, ведь хотя бы один поток изменяет его структурно;[^linkedhashmap] а обход его во время вызовов `get` отказывает по fail-fast. Синхронизированная обёртка делает его корректным ценой одной блокировки на каждый поиск, что документация `java.util.concurrent` описывает как плату худшей масштабируемостью.[^concurrent] Альтернативы — в уроке [Конкурентные коллекции и атомики](../../08-concurrency/concurrent-collections/).

**Очередь повторных попыток на `PriorityQueue`.** Неудачные вызовы платёжной системы повторяются в разное время. Голова `PriorityQueue` — её наименьший элемент, поэтому очередь, упорядоченная по сроку, выдаёт ту повторную попытку, срок которой наступает первым:[^priorityqueue]

```java title="RetryQueue.java"
import java.util.Comparator;
import java.util.PriorityQueue;

public class RetryQueue {
    record Retry(String paymentId, long dueAtMillis, long seq) {}

    public static void main(String[] args) {
        PriorityQueue<Retry> retries = new PriorityQueue<>(
                Comparator.comparingLong(Retry::dueAtMillis)
                          .thenComparingLong(Retry::seq));  // FIFO among equal due times
        long seq = 0;
        retries.add(new Retry("P-7", 3_000, seq++));
        retries.add(new Retry("P-3", 1_000, seq++));
        retries.add(new Retry("P-9", 3_000, seq++));
        retries.add(new Retry("P-5", 2_000, seq++));

        long now = 2_500;
        while (!retries.isEmpty() && retries.peek().dueAtMillis() <= now) {
            System.out.println("retry " + retries.poll().paymentId());
        }
        System.out.println("waiting: " + retries.size() + ", next due at " + retries.peek().dueAtMillis());
    }
}
```

Вывод:

```text
retry P-3
retry P-5
waiting: 2, next due at 3000
```

Решения, которые принимает этот код, и почему:

- **Дополнительный критерий.** Когда несколько элементов одинаково наименьшие, голова — один из них, и равенство разрешается произвольно,[^priorityqueue] поэтому `P-7` и `P-9`, оба со сроком 3 000, вышли бы в неопределённом порядке. Порядковый номер делает обработку одинаковых сроков FIFO.
- **`peek` и `poll`, никогда не обход.** Итератор не обходит очередь в порядке приоритета; если нужен упорядоченный обход, Javadoc предлагает `Arrays.sort(pq.toArray())`.[^priorityqueue]
- **Стоимость.** Добавление и извлечение — O(log n), `peek` — константа, но отмена повторной попытки через `remove(Object)` линейна.[^priorityqueue]
- **Потоки.** К `PriorityQueue` нельзя обращаться одновременно из нескольких потоков, если хоть один из них её изменяет; её Javadoc указывает на `PriorityBlockingQueue`, а `DelayQueue` — блокирующая очередь, в которой элемент, как правило, становится доступен для извлечения, когда истекает его задержка.[^priorityqueue][^delayqueue] Сама политика повторов (backoff, лимиты) разбирается в уроке [Тайм-ауты, повторные попытки и circuit breaker](../../10-distributed/resilience/).

## Частые ошибки и заблуждения

- **«`Map` — это `Collection`».** Это отдельное семейство: `Map` не расширяет `Collection` и вместо этого предоставляет представления-коллекции своих ключей, значений и пар.[^coll-overview][^map]
- **«`HashMap` (или `HashSet`) обходит элементы в порядке вставки» или «в отсортированном порядке для чисел».** Он не даёт никакой гарантии порядка, и порядок может меняться по мере роста отображения. Используйте `LinkedHashMap` или `TreeMap`, когда порядок важен.[^hashmap]
- **«`Set.of` сохраняет порядок, в котором я написал элементы».** Его порядок обхода не специфицирован; на JDK 17 он меняется между запусками JVM.[^set-unmodifiable][^immutablecollections]
- **«`ConcurrentModificationException` означает, что коллекцию изменил другой поток».** Достаточно одного потока, который изменяет коллекцию, пока обходит её.[^cme]
- **«Если `ConcurrentModificationException` не выброшено, с циклом всё в порядке».** Fail-fast-обнаружение работает по принципу best-effort; удаление предпоследнего элемента `ArrayList` в цикле for-each молча пропускает последний.[^arraylist-failfast][^arraylist-source]
- **«`list.remove(1)` удаляет значение 1 из `List<Integer>`».** Он удаляет элемент с индексом 1; для значения используйте `remove(Integer.valueOf(1))`.[^list-remove-int][^jls-15-12-2]
- **«`LinkedList` быстрее при вставках, значит, берём его для изменяющихся списков».** Индексация проходит по списку, каждый элемент стоит узла, а The Java Tutorials говорят, что `ArrayList` обычно быстрее: измерьте оба.[^linkedlist][^tut-list]
- **«`new HashMap<>(n)` резервирует место под n записей».** `n` — это ёмкость, а отображение перехешируется, когда число записей превышает коэффициент загрузки × ёмкость. Используйте ёмкость больше `n / 0.75` или, на Java 19+, `HashMap.newHashMap(n)`.[^hashmap][^hashmap-newhashmap]
- **«`List.of` и `Collections.unmodifiableList` неизменяемы».** Оба немодифицируемые; второй — это представление, показывающее изменения базового списка, и ни один не защищает изменяемые элементы.[^collection-unmodifiable][^collection-unmodview]
- **«`Arrays.asList` возвращает `ArrayList`, в который можно добавлять».** Он возвращает список фиксированного размера, основанный на массиве.[^arrays-aslist]
- **«`TreeSet` с компаратором ищет дубликаты через `equals`».** Он использует компаратор: элементы, которые сравниваются как 0, — один и тот же элемент.[^treeset][^comparator]
- **«`Stack` — тот класс, который нужно использовать для стека».** И документация `Stack`, и документация `Deque` рекомендуют реализации `Deque`, такие как `ArrayDeque`.[^stack][^deque]
- **«`Collections.synchronizedMap` делает мою проверку-и-вставку безопасной».** Каждый вызов синхронизирован сам по себе; последовательность не атомарна, а для обхода нужен блок `synchronized`.[^collections-synchronizedmap][^collections-source]

## На собеседовании

### Junior

- Чем отличаются `List`, `Set` и `Map`? Является ли `Map` коллекцией (`Collection`)?
- `ArrayList` или `LinkedList`: что вы используете по умолчанию и почему?
- Чем отличаются `HashSet`, `LinkedHashSet` и `TreeSet`?
- Что произойдёт, если вызвать `add` у списка, созданного через `List.of`?

### Middle

- Почему удаление элементов в цикле for-each выбрасывает `ConcurrentModificationException`? Как безопасно удалять элементы?
- Какова временная сложность `get` и `contains` у `ArrayList`, `HashMap` и `TreeMap`?
- Что делает `list.remove(1)` у `List<Integer>`?
- Как посчитать количество вхождений или сгруппировать значения в отображении одной строкой на элемент?
- Почему `TreeSet` с компаратором может содержать меньше элементов, чем вы добавили?

### Senior

- Тест, который сравнивает `map.toString()` с фиксированной строкой, начал падать после обновления JDK. Что произошло и как исправить тест?
- Вам нужно отображение примерно на миллион записей на горячем пути. Как задать его размер и во что выбор обойдётся по памяти?
- Спроектируйте LRU-кэш курсов валют в памяти, который читают многие потоки. Что даёт `LinkedHashMap` и где он ломается?
- Разделяемый `HashMap` в сервисе иногда возвращает неверные значения, но никогда не выбрасывает исключений. Что происходит и чем его заменить?
- Как защитить внутренний список агрегата на границе его API и во что обходится каждый вариант?

## Проверьте себя

### Junior

- [ ] Я могу назвать основные интерфейсы и реализации коллекций и сказать, что каждая гарантирует насчёт порядка, дубликатов и `null`
- [ ] Я могу использовать списки, множества, отображения и очереди в повседневных задачах и обходить их циклом for-each
- [ ] Я могу создавать коллекции через `List.of`, `Set.of` и `Map.of` и сказать, какие операции они отвергают

### Middle

- [ ] Я могу выбрать коллекцию по её поведению и задокументированной стоимости операций
- [ ] Я могу объяснить fail-fast-итераторы и безопасно удалять элементы, и я обхожу ловушку `remove(int)`
- [ ] Я могу использовать `getOrDefault`, `merge`, `computeIfAbsent` и `entrySet` и сортировать с `Comparator`, не теряя элементы в `TreeSet`

### Senior

- [ ] Я могу оценить расход памяти и объём выделений при выборе коллекции и задать размер `HashMap` по её коэффициенту загрузки
- [ ] Я могу сохранять корректность порядка обхода, защитных копий и потокобезопасности на границах API и в тестах
- [ ] Я могу построить множество для дедупликации, LRU-кэш и очередь повторных попыток из коллекций JDK и отстоять компромиссы

## Что почитать дальше

- [Collections Framework Overview (Java SE 21)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/doc-files/coll-overview.html): интерфейсы, реализации и термины (unmodifiable, immutable, fixed-size).
- [Интерфейс `Collection`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html): необязательные операции, представления и немодифицируемые коллекции словами самого API.
- [The Java Tutorials: Implementations](https://docs.oracle.com/javase/tutorial/collections/implementations/index.html): как выбирать между реализациями (написано для JDK 8).
- [JEP 431: Sequenced Collections](https://openjdk.org/jeps/431): интерфейсы Java 21 и проблемы, которые они решают.
- [Пакет `java.util.concurrent`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html#concurrent-collections-heading): конкурентные коллекции и их отличие от синхронизированных.

[^coll-overview]: [Collections Framework Overview (Java SE 21): Collection Interfaces and Collection Implementations](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/doc-files/coll-overview.html)
[^collection]: [Collection (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html)
[^collection-restrictions]: [Collection (Java SE 21 API): restrictions on elements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#optional-restrictions)
[^collection-view]: [Collection (Java SE 21 API): View Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#view)
[^collection-unmodifiable]: [Collection (Java SE 21 API): Unmodifiable Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#unmodifiable)
[^collection-unmodview]: [Collection (Java SE 21 API): Unmodifiable View Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#unmodview)
[^collection-removeif]: [Collection.removeIf (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#removeIf(java.util.function.Predicate))
[^iterable]: [Iterable (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Iterable.html)
[^iterator-remove]: [Iterator.remove (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Iterator.html#remove())
[^list]: [List (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html)
[^list-17]: [List (Java SE 17 API): `public interface List<E> extends Collection<E>`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/List.html)
[^deque-17]: [Deque (Java SE 17 API): `public interface Deque<E> extends Queue<E>`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Deque.html)
[^list-unmodifiable]: [List (Java SE 21 API): Unmodifiable Lists](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#unmodifiable)
[^list-copyof]: [List.copyOf (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#copyOf(java.util.Collection))
[^list-add-index]: [List.add(int, E) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#add(int,E))
[^list-set]: [List.set (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#set(int,E))
[^list-indexof]: [List.indexOf (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#indexOf(java.lang.Object))
[^list-remove-int]: [List.remove(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#remove(int))
[^list-remove-object]: [List.remove(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#remove(java.lang.Object))
[^list-sort]: [List.sort (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#sort(java.util.Comparator))
[^set]: [Set (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Set.html)
[^sortedset]: [SortedSet (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/SortedSet.html)
[^set-add]: [Set.add (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Set.html#add(E))
[^set-equals]: [Set.equals (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Set.html#equals(java.lang.Object))
[^set-unmodifiable]: [Set (Java SE 21 API): Unmodifiable Sets](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Set.html#unmodifiable)
[^map]: [Map (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html)
[^map-put]: [Map.put (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#put(K,V))
[^map-get]: [Map.get (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#get(java.lang.Object))
[^map-equals]: [Map.equals (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#equals(java.lang.Object))
[^map-entryset]: [Map.entrySet (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#entrySet())
[^map-unmodifiable]: [Map (Java SE 21 API): Unmodifiable Maps](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#unmodifiable)
[^map-of]: [Map.of and Map.ofEntries (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#ofEntries(java.util.Map.Entry...))
[^map-getordefault]: [Map.getOrDefault (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#getOrDefault(java.lang.Object,V))
[^map-putifabsent]: [Map.putIfAbsent (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#putIfAbsent(K,V))
[^map-computeifabsent]: [Map.computeIfAbsent (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#computeIfAbsent(K,java.util.function.Function))
[^map-merge]: [Map.merge (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#merge(K,V,java.util.function.BiFunction))
[^queue]: [Queue (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Queue.html)
[^deque]: [Deque (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Deque.html)
[^arraylist]: [ArrayList (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html)
[^arraylist-failfast]: [ArrayList (Java SE 21 API): fail-fast iterators](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html#fail-fast)
[^arraylist-source]: [OpenJDK jdk17u, `ArrayList.java`: `Itr.hasNext`, `Itr.next`, `checkForComodification`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ArrayList.java)
[^linkedlist]: [LinkedList (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedList.html)
[^hashset]: [HashSet (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html)
[^linkedhashset]: [LinkedHashSet (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashSet.html)
[^treeset]: [TreeSet (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeSet.html)
[^treeset-add]: [TreeSet.add (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeSet.html#add(E))
[^hashmap]: [HashMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)
[^hashmap-ctor]: [HashMap() and HashMap(int) constructors (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html#%3Cinit%3E(int))
[^hashmap-newhashmap]: [HashMap.newHashMap (Java SE 21 API; since 19)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html#newHashMap(int))
[^hashmap-computeifabsent]: [HashMap.computeIfAbsent (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html#computeIfAbsent(K,java.util.function.Function))
[^linkedhashmap]: [LinkedHashMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html)
[^linkedhashmap-ctor]: [LinkedHashMap(int, float, boolean) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html#%3Cinit%3E(int,float,boolean))
[^linkedhashmap-removeeldest]: [LinkedHashMap.removeEldestEntry (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html#removeEldestEntry(java.util.Map.Entry))
[^treemap]: [TreeMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html)
[^treemap-put]: [TreeMap.put (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html#put(K,V))
[^arraydeque]: [ArrayDeque (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html)
[^arraydeque-occurrence]: [ArrayDeque.removeFirstOccurrence (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html#removeFirstOccurrence(java.lang.Object))
[^priorityqueue]: [PriorityQueue (Java SE 21 API): class description and implementation note](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html)
[^priorityqueue-remove]: [PriorityQueue.remove(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html#remove(java.lang.Object))
[^stack]: [Stack (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Stack.html)
[^enummap]: [EnumMap (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/EnumMap.html)
[^enumset]: [EnumSet (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/EnumSet.html)
[^identityhashmap]: [IdentityHashMap (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/IdentityHashMap.html)
[^weakhashmap]: [WeakHashMap (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/WeakHashMap.html)
[^cme]: [ConcurrentModificationException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ConcurrentModificationException.html)
[^arrays-aslist]: [Arrays.asList (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#asList(T...))
[^collections-synchronizedlist]: [Collections.synchronizedList (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#synchronizedList(java.util.List))
[^collections-synchronizedmap]: [Collections.synchronizedMap (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#synchronizedMap(java.util.Map))
[^collections-source]: [OpenJDK jdk17u, `Collections.java`: `SynchronizedMap`, each method in `synchronized (mutex)`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/Collections.java)
[^comparator]: [Comparator (Java SE 21 API): consistent with equals](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html)
[^comparator-comparing]: [Comparator.comparing (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html#comparing(java.util.function.Function))
[^comparator-thencomparing]: [Comparator.thenComparing (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html#thenComparing(java.util.Comparator))
[^comparator-reversed]: [Comparator.reversed (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html#reversed())
[^comparator-nullsfirst]: [Comparator.nullsFirst (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html#nullsFirst(java.util.Comparator))
[^sequencedcollection]: [SequencedCollection (Java SE 21 API; since 21)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/SequencedCollection.html)
[^sequencedmap]: [SequencedMap (Java SE 21 API; since 21)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/SequencedMap.html)
[^jep431]: [JEP 431: Sequenced Collections (Java 21): Motivation, Description, Retrofitting](https://openjdk.org/jeps/431)
[^immutablecollections]: [OpenJDK jdk17u, `ImmutableCollections.java`: `SALT32L`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ImmutableCollections.java)
[^concurrent]: [Package java.util.concurrent (Java SE 21 API): Concurrent Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html#concurrent-collections-heading)
[^concurrenthashmap]: [ConcurrentHashMap (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html)
[^delayqueue]: [DelayQueue (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/DelayQueue.html)
[^jcmd]: [JDK 21 Tool Specifications: jcmd, `GC.class_histogram`](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html)
[^threadmxbean]: [com.sun.management.ThreadMXBean.getCurrentThreadAllocatedBytes() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html#getCurrentThreadAllocatedBytes())
[^jls-14-14-2]: [Java Language Specification, Java SE 21, §14.14.2 The enhanced for statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.14.2)
[^jls-15-12-2]: [Java Language Specification, Java SE 21, §15.12.2 Compile-Time Step 2: Determine Method Signature](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.2)
[^tut-interfaces]: [The Java Tutorials: The Set Interface](https://docs.oracle.com/javase/tutorial/collections/interfaces/set.html)
[^jls-4-5]: [Java Language Specification, Java SE 21, §4.5 Parameterized Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.5)
[^tut-list]: [The Java Tutorials: List Implementations](https://docs.oracle.com/javase/tutorial/collections/implementations/list.html)
[^tut-set]: [The Java Tutorials: Set Implementations](https://docs.oracle.com/javase/tutorial/collections/implementations/set.html)
[^tut-map]: [The Java Tutorials: Map Implementations](https://docs.oracle.com/javase/tutorial/collections/implementations/map.html)
