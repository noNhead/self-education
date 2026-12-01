---
topic: java.core-apis.collections
lang: ru
translation_of: questions.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-30
  checked_by: [verify-content]
---

# Вопросы: коллекции

> Ответьте на каждый вопрос, прежде чем открывать **Ответ**. Вопросы идут от уровня junior к senior, как и урок. Программы запускаются на JDK 17.

## `collection-family` Какие интерфейсы являются коллекциями?

Какие из этих интерфейсов расширяют `java.util.Collection`, прямо или косвенно? Выберите все подходящие варианты.

- (a) `List`
- (b) `Map`
- (c) `Deque`
- (d) `SortedMap`
- (e) `NavigableSet`

<details>
<summary>Ответ</summary>

- (a) ✅ `List` расширяет `Collection` (в Java 21 — через `SequencedCollection`).[^list][^coll-overview]
- (b) ❌ `Map` — отдельное семейство: отображения — «не настоящие коллекции» (not true collections), хотя и предоставляют представления-коллекции ключей, значений и пар.[^coll-overview][^map]
- (c) ✅ `Deque` расширяет `Queue`, который расширяет `Collection`.[^deque][^queue]
- (d) ❌ `SortedMap` расширяет `Map`, поэтому тоже не является `Collection`.[^coll-overview]
- (e) ✅ `NavigableSet` расширяет `SortedSet`, который расширяет `Set`, который расширяет `Collection`.[^coll-overview]

</details>

## `dedupe-in-order` Каждая валюта один раз, в порядке появления

Задание читает из файла коды валют с повторами: `USD, EUR, USD, GBP, EUR`. В отчёте каждый код должен быть указан один раз, в порядке его первого появления: `USD, EUR, GBP`. В какую коллекцию вы добавляете коды?

- (a) `HashSet<String>`
- (b) `TreeSet<String>`
- (c) `LinkedHashSet<String>`
- (d) `ArrayList<String>`, добавляя каждый код по мере чтения

<details>
<summary>Ответ</summary>

- (a) ❌ `HashSet` отбрасывает дубликаты, но не даёт никаких гарантий порядка обхода.[^hashset]
- (b) ❌ `TreeSet` отбрасывает дубликаты, но обходит элементы в отсортированном порядке: `EUR, GBP, USD`.[^treeset]
- (c) ✅ `LinkedHashSet` отбрасывает дубликаты и обходит элементы в порядке вставки; добавление уже присутствующего элемента его не перемещает.[^linkedhashset]
- (d) ❌ Список допускает дубликаты, поэтому сохранит все пять кодов.[^list]

</details>

## `deque-output` Дек, используемый с обоих концов

Что напечатает эта программа?

```java
import java.util.ArrayDeque;
import java.util.Deque;

public class Main {
    public static void main(String[] args) {
        Deque<String> d = new ArrayDeque<>();
        d.offer("A");
        d.push("B");
        d.offer("C");
        System.out.println(d.poll());
        System.out.println(d.pop());
        System.out.println(d.peek() + " " + d.size());
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
B
A
C 1
```

`offer` — метод `Queue`, который добавляет в хвост (`offerLast`); `push` — метод стека, который добавляет в голову (`addFirst`). После трёх вызовов дек от головы к хвосту выглядит как `B, A, C`. И `poll`, и `pop` удаляют из головы, а `peek` читает голову, не удаляя её.[^deque]

</details>

## `factory-rules` Что отвергают List.of, Set.of и Map.of

Какие из этих выражений выбрасывают исключение во время выполнения? Выберите все подходящие варианты.

- (a) `List.of("EUR", null)`
- (b) `Set.of("EUR", "EUR")`
- (c) `List.of("EUR", "EUR")`
- (d) `Map.of("EUR", 2).get("USD")`
- (e) `List.of("EUR").set(0, "USD")`

<details>
<summary>Ответ</summary>

- (a) ✅ Немодифицируемые списки не допускают элементов `null`: `NullPointerException`.[^list-unmodifiable]
- (b) ✅ `Set.of` отвергает дублирующиеся элементы при создании с `IllegalArgumentException`.[^set-unmodifiable]
- (c) ❌ Списки допускают дубликаты, и правила `List.of` ничего не говорят против них; выражение возвращает список из двух элементов.[^list][^list-unmodifiable]
- (d) ❌ `get` с ключом, для которого нет пары, возвращает `null`; проблемой для отображения, отвергающего ключи `null`, был бы только ключ `null`.[^map-get][^map-unmodifiable]
- (e) ✅ `set` — метод-мутатор, а каждый мутатор этих списков выбрасывает `UnsupportedOperationException`.[^list-unmodifiable]

</details>

## `explain-list-set-map` List, Set и Map на собеседовании

Интервьюер спрашивает: «Чем отличаются `List`, `Set` и `Map`? Является ли `Map` коллекцией (`Collection`)?» Ответьте так, как ответили бы на собеседовании, затем сверьтесь с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** `List` — упорядоченная коллекция с доступом по индексу; как правило, допускает дубликаты. Обычная реализация — `ArrayList`. `Set` не содержит двух элементов, равных по `equals`, и не более одного `null`; `HashSet` не даёт порядка, `LinkedHashSet` сохраняет порядок вставки, а `TreeSet` — отсортированный порядок. `Map` отображает ключи на значения, не более одного значения на ключ; `HashMap`, `LinkedHashMap` и `TreeMap` следуют тем же правилам порядка, что и множества. `Map` не является `Collection`: это отдельное семейство, но оно предоставляет представления-коллекции `keySet()`, `values()` и `entrySet()`, через которые его и обходят.[^list][^set][^map][^coll-overview][^tut-set][^tut-map]

В вашем ответе было:

- [i1] `List` упорядочен по индексу и допускает дубликаты
- [i2] `Set` не содержит двух равных элементов (по `equals`)
- [i3] `Map` хранит пары ключ-значение с уникальными ключами
- [i4] `Map` не расширяет `Collection`, но предоставляет представления `keySet`, `values` и `entrySet`
- [i5] Реализации различаются порядком: хеш (никакого), linked (вставки), tree (отсортированный)

</details>

## `foreach-remove-output` Удаление внутри цикла for-each

Что напечатает эта программа на JDK 17? Если думаете, что она выбросит исключение, ответьте `ConcurrentModificationException`.

```java
import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<String> ids = new ArrayList<>(List.of("P-1", "P-2", "X-3", "P-4"));
        for (String id : ids) {
            if (id.startsWith("X")) {
                ids.remove(id);
            }
        }
        System.out.println(ids);
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
[P-1, P-2, P-4]
```

Исключения нет, и в этом ловушка. Цикл for-each работает на итераторе списка.[^jls-14-14-2] `X-3` — предпоследний элемент: после его удаления в списке три элемента, а в исходном коде JDK 17 `hasNext()` лишь сравнивает курсор (теперь 3) с размером (теперь 3), поэтому цикл завершается раньше, чем снова выполнится `next()`, где находится проверка изменений.[^arraylist-source] До `P-4` дело не доходит. Удалите любой другой элемент, и `next()` выбросит `ConcurrentModificationException`. Документация говорит, что fail-fast-поведение не может быть гарантировано и должно использоваться только для обнаружения ошибок; удаляйте вместо этого через `Iterator.remove` или `removeIf`.[^arraylist-failfast]

</details>

## `safe-removal` Удаление истёкших блокировок из отображения

`holdUntil` — это `HashMap<String, Long>` из id платежа во время окончания блокировки (hold), а `now` — текущее время. Какие из этих вариантов удаляют все истёкшие блокировки (значение меньше `now`) без риска `ConcurrentModificationException`? Выберите все подходящие варианты.

- (a) `holdUntil.entrySet().removeIf(e -> e.getValue() < now);`
- (b) `for (String id : holdUntil.keySet()) { if (holdUntil.get(id) < now) holdUntil.remove(id); }`
- (c) `for (Iterator<Map.Entry<String, Long>> it = holdUntil.entrySet().iterator(); it.hasNext(); ) { if (it.next().getValue() < now) it.remove(); }`
- (d) `for (String id : new ArrayList<>(holdUntil.keySet())) { if (holdUntil.get(id) < now) holdUntil.remove(id); }`

<details>
<summary>Ответ</summary>

- (a) ✅ Множество пар — это представление, поддерживающее удаление, а `removeIf` удаляет подходящие элементы через `remove` итератора.[^map-entryset][^collection-removeif]
- (b) ❌ Цикл обходит представление множества ключей, а `holdUntil.remove` изменяет отображение напрямую; fail-fast-итератор выбрасывает `ConcurrentModificationException` (или, поскольку проверка выполняется по принципу best-effort, молча ведёт себя неправильно).[^hashmap][^arraylist-failfast]
- (c) ✅ Удаление через собственный `remove` итератора — задокументированное исключение из fail-fast-поведения.[^hashmap][^iterator-remove]
- (d) ✅ Цикл обходит новый `ArrayList` с копией ключей, поэтому изменение отображения не затрагивает обходимый список.[^arraylist-ctor]

</details>

## `remove-int-output` remove у списка Integer

Что напечатает эта программа?

```java
import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Integer> codes = new ArrayList<>(List.of(5, 3, 1));
        codes.remove(1);
        System.out.println(codes);
        codes.remove(Integer.valueOf(5));
        System.out.println(codes);
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
[5, 1]
[1]
```

`codes.remove(1)` вызывает `remove(int index)`: первая фаза разрешения перегрузки не допускает упаковку, а `remove(int)` применим без неё, поэтому удаляется элемент с индексом 1 (то есть `3`).[^jls-15-12-2][^list-remove-int] `remove(Integer.valueOf(5))` передаёт объект, поэтому `remove(Object)` удаляет первый элемент, равный 5.[^list-remove-object]

</details>

## `contains-in-loop` Задание сверки, которое работает часами

Для каждой из 200 000 строк банковской выписки задание сверки проверяет `knownIds.contains(line.paymentId())`, где `knownIds` — `ArrayList<String>` из 500 000 id. Задание выполняется часами. Какое изменение поможет больше всего?

- (a) Скопировать `knownIds` в `HashSet<String>` перед циклом и вызывать `contains` у него
- (b) Заменить `ArrayList` на `LinkedList`, который хранит те же 500 000 id
- (c) Отсортировать `knownIds` через `List.sort` перед циклом, а затем вызывать `contains`, как раньше
- (d) Создать `ArrayList` с начальной ёмкостью 500 000 до его заполнения

<details>
<summary>Ответ</summary>

- (a) ✅ `ArrayList.contains` выполняется за линейное время, поэтому в худшем случае цикл делает около 200 000 × 500 000 сравнений. `HashSet.contains` выполняется за константное время, если хеш-функция правильно распределяет элементы.[^arraylist][^hashset]
- (b) ❌ `LinkedList` по-прежнему ищет элемент за элементом, а The Java Tutorials отмечают, что постоянный множитель у него гораздо хуже, чем у `ArrayList`.[^linkedlist][^tut-list]
- (c) ❌ Сортировка не меняет того, как работает `contains`: он по-прежнему сравнивает элементы один за другим за линейное время.[^arraylist][^list-sort]
- (d) ❌ Ёмкость влияет только на то, как часто растёт внутренний массив при добавлении элементов; на стоимость `contains` она не влияет.[^arraylist]

</details>

## `retry-store` Где хранить повторные попытки, упорядоченные по сроку

Один рабочий поток всё время получает задачи повторных попыток, у каждой есть срок, и у нескольких задач срок может совпадать. В промежутках между поступлениями тот же поток всегда берёт задачу, срок которой наступает первым. Какая коллекция подходит лучше всего?

- (a) `PriorityQueue<Task>` с компаратором по сроку
- (b) `ArrayList<Task>`, который сортируется через `List.sort` после каждого `add`
- (c) `TreeSet<Task>` с компаратором по сроку
- (d) `ArrayDeque<Task>` с добавлением в хвост и извлечением из головы

<details>
<summary>Ответ</summary>

- (a) ✅ Голова `PriorityQueue` — её наименьший элемент по компаратору; `offer` и `poll` выполняются за O(log n), а `peek` — за константное время. Равенство разрешается произвольно, поэтому добавьте в компаратор порядковый номер, если задачи с одинаковым сроком должны выполняться в порядке поступления. Если бы очередь разделяли несколько потоков, Javadoc `PriorityQueue` указывает на потокобезопасную `PriorityBlockingQueue`.[^priorityqueue]
- (b) ❌ Это работает, но за каждым добавлением следует сортировка всего списка, которой приходится просмотреть каждый элемент: гораздо больше работы на задачу, чем O(log n).[^list-sort][^priorityqueue]
- (c) ❌ `TreeSet` считает элементы, которые его компаратор признаёт равными, одним элементом, поэтому вторая задача с тем же сроком молча не добавляется.[^treeset][^comparator]
- (d) ❌ `ArrayDeque`, используемый как очередь, работает по FIFO: задачи выходят в порядке поступления, а не в порядке сроков.[^deque]

</details>

## `map-api-output` merge, getOrDefault и компания

Что напечатает эта программа?

```java
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> fails = new TreeMap<>();
        for (String code : List.of("TIMEOUT", "DECLINED", "TIMEOUT", "TIMEOUT")) {
            fails.merge(code, 1, Integer::sum);
        }
        System.out.println(fails);
        System.out.println(fails.getOrDefault("FRAUD", 0) + " " + fails.get("FRAUD"));
        fails.putIfAbsent("DECLINED", 100);
        fails.computeIfAbsent("FRAUD", k -> 0);
        System.out.println(fails);
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
{DECLINED=1, TIMEOUT=3}
0 null
{DECLINED=1, FRAUD=0, TIMEOUT=3}
```

`merge` сохраняет 1 для нового ключа, а иначе заменяет значение на `Integer.sum(old, 1)`, что и подсчитывает коды.[^map-merge] `getOrDefault` возвращает значение по умолчанию, потому что пары нет, а `get` возвращает `null`; ни один из них пару не добавляет.[^map-getordefault][^map-get] `putIfAbsent` ничего не делает для `DECLINED`, у которого уже есть значение, а `computeIfAbsent` сохраняет вычисленный 0 для отсутствующего `FRAUD`.[^map-putifabsent][^map-computeifabsent] `TreeMap` печатает ключи в отсортированном порядке.[^treemap]

</details>

## `treeset-comparator` На входе 1000 платежей, на выходе 812

На код-ревью вы находите:

```java
Set<Payment> byAmount = new TreeSet<>(Comparator.comparingLong(Payment::cents));
byAmount.addAll(todaysPayments);   // 1,000 distinct payments
report.print(byAmount);            // prints 812 payments
```

`Payment` — это record с компонентами `String id` и `long cents`. Что происходит и как это исправить?

- (a) `TreeSet` определяет дубликаты компаратором, поэтому платежи с одинаковой суммой считаются одним элементом; добавьте дополнительный критерий, например `.thenComparing(Payment::id)`
- (b) `equals` у `Payment` считает платежи с одинаковой суммой равными; переопределите `equals`, чтобы он сравнивал и id
- (c) `TreeSet` пропускает элементы, чей `hashCode` совпадает с `hashCode` элемента, уже находящегося во множестве; дайте `Payment` лучший `hashCode`
- (d) `addAll` прекращает копирование, когда дерево заполняется и требует перебалансировки; добавляйте платежи по одному через `add`

<details>
<summary>Ответ</summary>

- (a) ✅ `TreeSet` выполняет все сравнения элементов своим компаратором, и два элемента, которые компаратор считает равными, с точки зрения множества равны. Порядок, несогласованный с `equals`, заставляет отсортированное множество нарушать контракт `Set`.[^treeset][^comparator]
- (b) ❌ `equals` у record сравнивает все его компоненты, поэтому два платежа с разными id не равны; к тому же `TreeSet` вообще не вызывает `equals`, чтобы найти дубликаты.[^record-equals][^treeset]
- (c) ❌ `TreeSet` не использует `hashCode`; он сравнивает элементы своим компаратором.[^treeset]
- (d) ❌ Такого ограничения нет: `TreeSet` растёт с каждым элементом, а `addAll` добавляет все элементы аргумента.[^treeset]

</details>

## `flaky-order-test` Тест, который падает время от времени

Модульный тест проверяет:

```java
assertEquals("[CAD, EUR, USD]", service.supportedCurrencies().toString());
```

`supportedCurrencies()` возвращает `Set.of("EUR", "USD", "CAD")`. Тест время от времени падает, и на машинах разработчиков, и в CI, всегда на одной и той же сборке JDK 17; повторный запуск иногда проходит. В чём причина и как правильно исправить?

- (a) Порядок `Set.of` не специфицирован и различается между запусками JVM; сравнивайте множества через `equals`
- (b) `toString` сортирует элементы по локали по умолчанию, которая различается между запусками; зафиксируйте локаль в настройке теста
- (c) Другой тест, работающий параллельно, изменяет общее множество; дайте каждому тесту собственную копию множества
- (d) `Set.of` сохраняет порядок аргументов только после того, как JIT скомпилирует его; сначала прогрейте метод

<details>
<summary>Ответ</summary>

- (a) ✅ Порядок обхода множеств `Set.of` не специфицирован и может меняться, а реализация JDK 17 выбирает «соль» (salt) при запуске, чтобы порядок различался между запусками JVM. `Set.equals` от порядка не зависит.[^set-unmodifiable][^immutablecollections][^set-equals]
- (b) ❌ `toString` коллекции перечисляет элементы в том порядке, в каком их возвращает её итератор; он ничего не сортирует, ни по локали, ни как-либо иначе.[^abstractcollection-tostring]
- (c) ❌ Множество, возвращаемое `Set.of`, немодифицируемое: любая попытка изменить его выбрасывает `UnsupportedOperationException`.[^set-unmodifiable]
- (d) ❌ `Set.of` никогда не обещает порядок своих аргументов; его порядок не специфицирован, скомпилирован метод или нет.[^set-unmodifiable]

</details>

## `hashmap-capacity` Отображение, которое никогда не должно перехешироваться

Отображение на Java 17 будет хранить не более 3000 записей и никогда не должно перехешироваться. Про какой вызов конструктора правило из Javadoc `HashMap` гарантирует, что он этому удовлетворяет?

- (a) `new HashMap<>(3000)`
- (b) `new HashMap<>(3000, 1.0f)`
- (c) `new HashMap<>(2250)`
- (d) `new HashMap<>(4001)`

<details>
<summary>Ответ</summary>

- (a) ❌ Аргумент — это ёмкость, а не число записей. Javadoc гарантирует отсутствие перехеширования, только если начальная ёмкость больше максимального числа записей, делённого на коэффициент загрузки: 3000 / 0,75 = 4000, а 3000 не больше.[^hashmap][^hashmap-ctor]
- (b) ❌ С коэффициентом загрузки 1,0 правило требует ёмкость больше 3000 / 1,0 = 3000; ёмкость ровно 3000 ему не удовлетворяет.[^hashmap]
- (c) ❌ 2250 — это 3000, умноженное на коэффициент загрузки; правило делит на него и требует ёмкость больше 4000.[^hashmap]
- (d) ✅ 4001 больше, чем 3000 / 0,75 = 4000 при коэффициенте загрузки по умолчанию 0,75, поэтому правило выполняется. На Java 19 и новее `HashMap.newHashMap(3000)` сразу создаёт отображение нужного размера для 3000 пар.[^hashmap][^hashmap-ctor][^hashmap-newhashmap]

</details>

## `lru-shared-cache` LRU-кэш, который ломается под нагрузкой

Сервис курсов держит LRU-кэш: подкласс `LinkedHashMap`, созданный с `accessOrder = true` и переопределённым `removeEldestEntry`. Пятьдесят потоков обработки запросов вызывают `cache.get(pair)` без какой-либо блокировки, «потому что чтение не меняет отображение»; задание обновления раз в минуту вызывает `put` внутри блока `synchronized`. Под нагрузкой задание метрик, которое обходит `cache.keySet()`, иногда падает с `ConcurrentModificationException`, а некоторые поиски возвращают неверные результаты. В чём причина?

- (a) При порядке доступа `get` перемещает пару, а это структурное изменение; каждый вызов, включая `get`, должен удерживать одну и ту же блокировку
- (b) `removeEldestEntry` вызывается из `get`, поэтому чтения вытесняют пары, пока задание метрик обходит кэш; перенесите вытеснение в задание обновления
- (c) Коэффициент загрузки 0,75 слишком велик для пятидесяти одновременных потоков; создайте отображение с коэффициентом загрузки 0,5
- (d) Итераторы `LinkedHashMap` — слабо согласованные снимки, поэтому задание метрик видит устаревшие пары; сначала скопируйте множество ключей

<details>
<summary>Ответ</summary>

- (a) ✅ Javadoc `LinkedHashMap`: «в `LinkedHashMap` с порядком доступа даже простой запрос через `get` является структурным изменением» (In access-ordered linked hash maps, merely querying the map with `get` is a structural modification), а отображение, которое структурно изменяет любой из нескольких потоков, нужно синхронизировать извне. Fail-fast-итератор задания метрик обнаруживает изменения по принципу best-effort. Исправляет это синхронизированная обёртка или одна общая блокировка; конкурентный кэш — альтернатива, когда одна блокировка становится узким местом.[^linkedhashmap][^concurrent]
- (b) ❌ `removeEldestEntry` вызывается из `put` и `putAll` после вставки новой пары, а не из `get`.[^linkedhashmap-removeeldest]
- (c) ❌ Коэффициент загрузки определяет, насколько заполнится таблица до перехеширования; к потокобезопасности он отношения не имеет.[^hashmap]
- (d) ❌ Итераторы представлений `LinkedHashMap` — fail-fast, а не слабо согласованные; слабо согласованные итераторы есть у конкурентных коллекций.[^linkedhashmap][^concurrent]

</details>

## `size-million-map` Миллион балансов на горячем пути

Интервьюер спрашивает: «Горячий путь хранит около миллиона id счетов, отображённых на балансы, в `HashMap<Long, Long>`. Как вы создадите отображение, во что оно обойдётся по памяти и что вы проверите до и после изменения?» Ответьте так, как ответили бы на собеседовании, затем сверьтесь с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** Я задам размер заранее. `new HashMap<>(1_000_000)` задаёт ёмкость, а не число записей; Javadoc гарантирует отсутствие перехеширования, только если начальная ёмкость больше числа записей, делённого на коэффициент загрузки, поэтому с 0,75 я передам больше 1 333 333 или на Java 19+ вызову `HashMap.newHashMap(1_000_000)`. Сильно завышать размер я не буду, потому что обход занимает время, пропорциональное ёмкости плюс размеру. Память: каждый ключ и каждое значение — упакованный объект `Long`, а каждая пара — объект-запись; на JDK 17 с настройками по умолчанию `Long` занимает около 24 байт, а `HashSet<Long>` из миллиона значений выделил около 73 МБ. Если отображение разделяется между потоками, обычного `HashMap` недостаточно: нужен `ConcurrentHashMap` или блокировка. Я буду измерять, а не гадать: счётчик выделений в тесте и `jcmd <pid> GC.class_histogram` на работающем сервисе.[^hashmap][^hashmap-newhashmap][^hashset][^concurrent][^jcmd][^threadmxbean]

В вашем ответе было:

- [i1] Начальная ёмкость больше n / коэффициент загрузки (здесь около 1 333 334) или `HashMap.newHashMap(n)` на Java 19+, потому что аргумент конструктора — это ёмкость
- [i2] Без завышения размера: обход пропорционален ёмкости плюс размеру
- [i3] Упаковка: ключи и значения — объекты `Long`, плюс объект-запись на каждую пару
- [i4] Измерение счётчиком выделений или гистограммой классов вместо догадок
- [i5] Потокобезопасность: разделяемому отображению нужен `ConcurrentHashMap` или внешняя блокировка

</details>

## `shared-hashmap-race` Потерянные обновления без исключения

Платёжный сервис хранит `Map<String, Status> statusById = new HashMap<>()` в синглтоне. Потоки обработки запросов вызывают у него `put` и `get` одновременно, без блокировок. Нагрузочные тесты ни разу не показали `ConcurrentModificationException`, но в продакшене часть обновлений статусов теряется, а некоторые вызовы `get` возвращают `null` для сохранённых id. Что происходит и что вы измените?

- (a) Несинхронизированное одновременное изменение `HashMap` имеет неопределённый результат, а проверки этого делаются по принципу best-effort; используйте `ConcurrentHashMap`
- (b) `HashMap` потокобезопасен, пока разные потоки пишут разные ключи, значит, какие-то id совпадают; используйте UUID в качестве ключей
- (c) `hashCode` перечисления `Status` меняется от потока к потоку; храните в отображении `status.name()`
- (d) Читатели видят записи в процессе; дайте читателям `Collections.unmodifiableMap(statusById)`, а оригинал оставьте писателям

<details>
<summary>Ответ</summary>

- (a) ✅ Javadoc `HashMap` требует внешней синхронизации, когда несколько потоков обращаются к отображению и хотя бы один изменяет его структурно, а документация `Collection` говорит, что иначе возможно неопределённое поведение. `ConcurrentModificationException` выбрасывается только по принципу best-effort, поэтому его отсутствие ничего не доказывает. Документация `java.util.concurrent` рекомендует `ConcurrentHashMap` вместо синхронизированного `HashMap`, когда к нему обращается много потоков; защита каждого обращения одной блокировкой тоже была бы корректной.[^hashmap][^collection][^cme][^concurrent]
- (b) ❌ Требование действует всегда, когда несколько потоков обращаются к отображению и хотя бы один изменяет его структурно; добавление новых ключей — структурное изменение, какими бы ни были ключи.[^hashmap]
- (c) ❌ Ключи здесь — id типа `String`; значения `Status` хранятся как значения отображения, а их хеш-коды `HashMap` для поиска не использует. Отсутствия синхронизации достаточно, чтобы объяснить симптомы.[^hashmap]
- (d) ❌ Немодифицируемое представление делегирует чтение базовому отображению, поэтому читатели по-прежнему читают отображение, пока писатели его меняют, без всякой синхронизации.[^collection-unmodview]

</details>

## `defensive-copy` Подписанный пакет, который изменился потом

```java
public final class Batch {
    private final List<Payment> payments;

    public Batch(List<Payment> payments) {
        this.payments = Collections.unmodifiableList(payments);
    }

    public List<Payment> payments() { return payments; }
}
```

`Payment` — это record с компонентами типов `String` и `long`. Вызывающий код заполняет `ArrayList`, создаёт `Batch`, вычисляет подпись над `batch.payments()`, а затем продолжает добавлять в тот же `ArrayList` для следующего пакета. Позже проверка подписи первого пакета не проходит. Почему и как это исправить?

- (a) `unmodifiableList` возвращает представление, которое читает список вызывающего кода насквозь, поэтому пакет показывает новые платежи; копируйте аргумент через `List.copyOf` в конструкторе
- (b) `unmodifiableList` копирует список лениво, при первом чтении, которое случилось после того, как вызывающий код добавил платежи; прочитайте список один раз в конструкторе, чтобы вызвать копирование
- (c) Records `Payment` изменяемы, поэтому их содержимое изменилось; сделайте `Payment` финальным классом с приватными полями
- (d) Поле `payments` не объявлено `final`, поэтому его переприсвоили; объявите его `final`

<details>
<summary>Ответ</summary>

- (a) ✅ Немодифицируемое представление делегирует чтение своей базовой коллекции, и изменения базовой коллекции видны через него. `List.copyOf` возвращает немодифицируемый список, который не отражает последующих изменений источника; кроме того, он выбрасывает `NullPointerException`, если аргумент содержит `null`.[^collection-unmodview][^list-copyof]
- (b) ❌ Метод возвращает представление; он никогда не копирует. Чтение в конструкторе ничего не меняет.[^collection-unmodview]
- (c) ❌ Поля record — `private final`, а компоненты `String` и `long` изменить нельзя; изменились не элементы, а список.[^record-fields]
- (d) ❌ Поле уже `final`; `final` запрещает переприсваивание поля, но не изменение списка, на который оно ссылается.[^collection-unmodview]

</details>

[^coll-overview]: [Collections Framework Overview (Java SE 21)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/doc-files/coll-overview.html)
[^collection]: [Collection (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html)
[^collection-unmodview]: [Collection (Java SE 21 API): Unmodifiable View Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#unmodview)
[^collection-removeif]: [Collection.removeIf (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#removeIf(java.util.function.Predicate))
[^abstractcollection-tostring]: [AbstractCollection.toString (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/AbstractCollection.html#toString())
[^iterator-remove]: [Iterator.remove (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Iterator.html#remove())
[^list]: [List (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html)
[^list-unmodifiable]: [List (Java SE 21 API): Unmodifiable Lists](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#unmodifiable)
[^list-copyof]: [List.copyOf (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#copyOf(java.util.Collection))
[^list-remove-int]: [List.remove(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#remove(int))
[^list-remove-object]: [List.remove(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#remove(java.lang.Object))
[^list-sort]: [List.sort (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#sort(java.util.Comparator))
[^set]: [Set (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Set.html)
[^set-equals]: [Set.equals (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Set.html#equals(java.lang.Object))
[^set-unmodifiable]: [Set (Java SE 21 API): Unmodifiable Sets](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Set.html#unmodifiable)
[^map]: [Map (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html)
[^map-get]: [Map.get (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#get(java.lang.Object))
[^map-entryset]: [Map.entrySet (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#entrySet())
[^map-unmodifiable]: [Map (Java SE 21 API): Unmodifiable Maps](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#unmodifiable)
[^map-getordefault]: [Map.getOrDefault (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#getOrDefault(java.lang.Object,V))
[^map-putifabsent]: [Map.putIfAbsent (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#putIfAbsent(K,V))
[^map-computeifabsent]: [Map.computeIfAbsent (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#computeIfAbsent(K,java.util.function.Function))
[^map-merge]: [Map.merge (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#merge(K,V,java.util.function.BiFunction))
[^queue]: [Queue (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Queue.html)
[^deque]: [Deque (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Deque.html)
[^arraylist]: [ArrayList (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html)
[^arraylist-ctor]: [ArrayList(Collection) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html#%3Cinit%3E(java.util.Collection))
[^arraylist-failfast]: [ArrayList (Java SE 21 API): fail-fast iterators](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html#fail-fast)
[^arraylist-source]: [OpenJDK jdk17u, `ArrayList.java`: `Itr.hasNext`, `Itr.next`, `checkForComodification`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ArrayList.java)
[^linkedlist]: [LinkedList (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedList.html)
[^hashset]: [HashSet (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html)
[^linkedhashset]: [LinkedHashSet (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashSet.html)
[^treeset]: [TreeSet (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeSet.html)
[^hashmap]: [HashMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)
[^hashmap-ctor]: [HashMap(int) constructor (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html#%3Cinit%3E(int))
[^hashmap-newhashmap]: [HashMap.newHashMap (Java SE 21 API; since 19)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html#newHashMap(int))
[^linkedhashmap]: [LinkedHashMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html)
[^linkedhashmap-removeeldest]: [LinkedHashMap.removeEldestEntry (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html#removeEldestEntry(java.util.Map.Entry))
[^treemap]: [TreeMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html)
[^priorityqueue]: [PriorityQueue (Java SE 21 API): class description and implementation note](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html)
[^cme]: [ConcurrentModificationException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ConcurrentModificationException.html)
[^comparator]: [Comparator (Java SE 21 API): consistent with equals](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html)
[^record-equals]: [Record.equals (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#equals(java.lang.Object))
[^record-fields]: [Java Language Specification, Java SE 21, §8.10.3 Record Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.3)
[^immutablecollections]: [OpenJDK jdk17u, `ImmutableCollections.java`: `SALT32L`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ImmutableCollections.java)
[^concurrent]: [Package java.util.concurrent (Java SE 21 API): Concurrent Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html#concurrent-collections-heading)
[^jcmd]: [JDK 21 Tool Specifications: jcmd, `GC.class_histogram`](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html)
[^threadmxbean]: [com.sun.management.ThreadMXBean.getCurrentThreadAllocatedBytes() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html#getCurrentThreadAllocatedBytes())
[^jls-14-14-2]: [Java Language Specification, Java SE 21, §14.14.2 The enhanced for statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.14.2)
[^jls-15-12-2]: [Java Language Specification, Java SE 21, §15.12.2 Compile-Time Step 2: Determine Method Signature](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.2)
[^tut-list]: [The Java Tutorials: List Implementations](https://docs.oracle.com/javase/tutorial/collections/implementations/list.html)
[^tut-set]: [The Java Tutorials: Set Implementations](https://docs.oracle.com/javase/tutorial/collections/implementations/set.html)
[^tut-map]: [The Java Tutorials: Map Implementations](https://docs.oracle.com/javase/tutorial/collections/implementations/map.html)
