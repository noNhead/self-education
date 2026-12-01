---
topic: java.core-apis.collections-internals
lang: ru
translation_of: questions.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-12-01
  checked_by: [verify-content]
---

# Вопросы: как устроены HashMap, ArrayList и TreeMap

> Ответьте на каждый вопрос, прежде чем открывать **Ответ**. Вопросы идут от уровня junior к senior, как и урок. Программы запускаются на JDK 17; если ответ зависит от реализации OpenJDK, а не от спецификации Java SE, пояснение говорит об этом.

## `arraylist-get-index` Почему get(i) у ArrayList быстрый

`ArrayList.get(i)` выполняется за константное время при любом размере списка. Почему?

- (a) Список хранит элементы во внутреннем массиве, и `get(i)` читает ячейку `i` напрямую.
- (b) Список идёт от первого элемента, но останавливается рано, потому что элементы хранятся в порядке индексов.
- (c) Список хранит хеш-таблицу из индекса в элемент и ищет индекс в ней.
- (d) Список ищет среди своих отсортированных элементов двоичным поиском.

<details>
<summary>Ответ</summary>

- (a) ✅ `ArrayList` — реализация на массиве изменяемого размера: элементы лежат в `elementData`, а чтение одной ячейки массива не зависит от его длины.[^al-api][^al-src]
- (b) ❌ Проход от одного из концов — это то, что делает `LinkedList` для операций по индексу; он занимает время, пропорциональное расстоянию, а не константное.[^linkedlist]
- (c) ❌ Внутри `ArrayList` нет хеш-таблицы, только `Object[]` и размер.[^al-src]
- (d) ❌ Список не хранится отсортированным, а двоичный поиск занял бы log(n) шагов, а не константное время.[^al-api]

</details>

## `hashmap-get-compares` Какие ключи сравнивает HashMap.get?

`HashMap` хранит 100 000 записей с хорошо распределёнными хеш-кодами. Вы вызываете `get(key)`. Какие из имеющихся ключей сравниваются с `key`?

- (a) Все ключи отображения по очереди, пока один не окажется равным.
- (b) Только ключи в корзине, выбранной по хеш-коду `key`, а среди них — только с тем же сохранённым хешем.
- (c) Ключи на одном пути от корня дерева, отсортированного по `compareTo`.
- (d) Только недавно вставленные ключи, которые `HashMap` держит в начале.

<details>
<summary>Ответ</summary>

- (a) ❌ Так работает `contains` у списка. Хеш-таблица этого избегает: поэтому `get` выполняется за константное время, когда хеш-функция распределяет ключи по корзинам.[^hm-api]
- (b) ✅ `getNode` вычисляет корзину по перемешанному хешу и сравнивает ключ через `==` или `equals` только для узлов этой корзины, у которых сохранённый хеш равен.[^hm-src-getnode]
- (c) ❌ Это описание `TreeMap` или отдельной переполненной корзины `HashMap`, превращённой в дерево; при хорошо распределённых хеш-кодах корзины — короткие списки.[^tm-src][^hm-src-notes]
- (d) ❌ `HashMap` не хранит порядок по давности; новый узел добавляется в конец цепочки своей корзины.[^hm-src-putval]

</details>

## `treemap-comparisons` Сколько сравнений в TreeMap?

`TreeMap<Long, String>` хранит 1 000 000 ключей. Примерно сколько раз вызывается `compareTo` за один `get`?

- (a) Ровно 1
- (b) Несколько десятков
- (c) Около 500 000
- (d) Около 1 000 000

<details>
<summary>Ответ</summary>

- (a) ❌ Одно сравнение потребовало бы прямого доступа по ключу, который даёт хеш-таблица (и даже она вызывает `equals`, а не `compareTo`). Дереву нужно идти от корня.[^tm-src]
- (b) ✅ `TreeMap` — красно-чёрное дерево с гарантированным log(n) для `get`: поиск идёт по одному пути от корня, сравнивая один раз на уровне. log₂(1 000 000) — около 20, а запуск из урока на JDK 17 насчитал 37 сравнений для последнего из миллиона ключей.[^tm-api][^tm-src]
- (c) ❌ Около n/2 сравнений — это в среднем линейный поиск в неотсортированном списке.[^al-api]
- (d) ❌ Это означало бы сравнение с каждым ключом; дерево на каждом шаге отбрасывает целое поддерево.[^tm-src]

</details>

## `explain-three-structures` Что внутри ArrayList, HashMap и TreeMap?

Интервьюер спрашивает: «Какая структура данных стоит за `ArrayList`, `HashMap` и `TreeMap` и сколько стоит `get` в каждом?» Ответьте так, как ответили бы на собеседовании.

<details>
<summary>Ответ</summary>

**Образец ответа:** `ArrayList` — массив изменяемого размера: `get(i)` читает одну ячейку, поэтому работает за константное время. `HashMap` — массив корзин: хеш-код ключа выбирает корзину, и через `equals` сравниваются только записи этой корзины, поэтому `get` работает за константное время, если хеш-коды хорошо распределены. `TreeMap` — красно-чёрное дерево, отсортированное по `compareTo` или компаратору: `get` проходит один путь от корня, поэтому гарантирован log(n), а взамен ключи хранятся отсортированными.[^al-api][^hm-api][^tm-api]

- [i1] `ArrayList` основан на массиве, и `get(i)` выполняется за константное время
- [i2] `HashMap` — массив корзин, выбираемых по хеш-коду ключа; `get` сравнивает только внутри одной корзины
- [i3] `HashMap.get` работает за константное время, только если хеш-коды хорошо распределены
- [i4] `TreeMap` — сбалансированное (красно-чёрное) дерево, упорядоченное по `compareTo` или компаратору, с `get` за log(n)

</details>

## `bucket-of-100` Какая корзина?

У `HashMap<Integer, String>` сейчас таблица из 64 корзин. В какую корзину (индекс от 0) реализация OpenJDK 17 положит ключ `Integer.valueOf(100)`?

<details>
<summary>Ответ</summary>

**Ответ:** 36

`Integer.hashCode()` — это значение `int`, 100.[^integer-hashcode] `HashMap.hash` применяет XOR со старшими 16 битами, `100 >>> 16` равно 0, поэтому перемешанный хеш по-прежнему 100. Индекс — `(64 - 1) & 100`: 100 в двоичной записи — `1100100`, а его младшие шесть бит `100100` — это 36.[^hm-src-hash][^hm-src-getnode]

</details>

## `first-resize` Когда новый HashMap растёт?

Вы создаёте `new HashMap<String, Long>()` и кладёте в него различные ключи по одному. Какой по счёту `put` (считая с 1) заставляет реализацию OpenJDK 17 удвоить таблицу с 16 до 32 корзин?

<details>
<summary>Ответ</summary>

**Ответ:** 13

Начальная ёмкость по умолчанию в Javadoc — 16, коэффициент загрузки по умолчанию — 0,75, а таблица перехешируется, когда число записей **превышает** коэффициент загрузки × ёмкость.[^hm-api-ctor][^hm-api] 16 × 0,75 = 12, и `putVal` увеличивает таблицу, когда `++size > threshold`: 13-я запись делает размер равным 13, что больше 12. 12-я — нет. Замена значения у существующего ключа не считается, потому что размер не меняется.[^hm-src-putval][^hm-src-resize]

</details>

## `ninth-collision` Девятый совпадающий ключ в маленькой таблице

У `HashMap` таблица из 16 корзин и 8 записей, у всех один и тот же хеш-код, поэтому они делят одну корзину. Вы кладёте 9-й ключ с тем же хеш-кодом. Что делает OpenJDK 17?

- (a) Превращает корзину в красно-чёрное дерево, потому что в ней теперь больше 8 узлов.
- (b) Удваивает таблицу до 32 корзин и оставляет корзину связным списком.
- (c) Ничего особенного: корзина просто растёт, а таблица вырастет, когда в отображении будет 13 записей.
- (d) Выбрасывает исключение, потому что корзина может хранить не более 8 записей.

<details>
<summary>Ответ</summary>

- (a) ❌ Для преобразования в дерево нужна ещё и таблица не меньше чем из `MIN_TREEIFY_CAPACITY` (64) корзин. Если она меньше, `treeifyBin` вместо этого увеличивает таблицу.[^hm-src-treeify]
- (b) ✅ Добавление в корзину, где уже 8 узлов, вызывает `treeifyBin`; если таблица короче 64, он вызывает `resize()`, который удваивает таблицу. Ключи с равными хеш-кодами остаются вместе, поэтому корзина по-прежнему список, теперь из 9 узлов. Запуск `Treeify` из урока показывает, как таблица растёт 16 → 32 → 64, прежде чем корзина превращается в `TreeNode` на 11-м ключе.[^hm-src-treeify][^hm-src-resize]
- (c) ❌ Порог по коэффициенту загрузки (12 для 16 корзин) — не единственный повод: длинная корзина вызывает увеличение таблицы, пока таблица маленькая.[^hm-src-putval][^hm-src-treeify]
- (d) ❌ У корзины нет максимального размера; длинные корзины становятся медленнее, а не недопустимыми.[^hm-src-notes]

</details>

## `arraylist-capacity-16` Ёмкость после 16 добавлений

В OpenJDK 17 вы создаёте `new ArrayList<String>()` и 16 раз вызываете `add`. Какова после этого длина его внутреннего массива?

<details>
<summary>Ответ</summary>

**Ответ:** 22

Конструктор без аргументов начинает с общего пустого массива и выделяет 10 ячеек при первом `add`. Когда массив заполнен, `grow` запрашивает у `ArraysSupport.newLength` старую длину плюс её половину: 11-й `add` увеличивает 10 до 15, а 16-й — 15 до 15 + 7 = 22.[^al-src][^arrayssupport-src] Это деталь реализации: Javadoc определяет только, что добавление имеет константную амортизированную стоимость.[^al-api]

</details>

## `remove-front-loop` Медленное опустошение списка

Пакетная задача обрабатывает список работ так:

<!-- snippet -->
```java
List<String> pending = loadPending();   // an ArrayList with 200,000 payment ids
while (!pending.isEmpty()) {
    process(pending.remove(0));
}
```

Это занимает гораздо больше времени, чем обработка тех же идентификаторов циклом for-each. В чём главная причина?

- (a) Каждый `remove(0)` сдвигает все оставшиеся элементы на одну ячейку влево, поэтому цикл в сумме перемещает около n²/2 элементов.
- (b) `ArrayList` после каждого удаления выделяет меньший массив, и копирования накапливаются.
- (c) `remove(0)` ищет в списке элемент, равный `0`, прежде чем удалить его.
- (d) Каждый вызов проверяет конкурентное изменение, просматривая список, что занимает линейное время.

<details>
<summary>Ответ</summary>

- (a) ✅ `remove(int)` сдвигает последующие элементы влево через `System.arraycopy`: n − 1 перемещений, затем n − 2 и так далее.[^al-api-remove][^al-src] Чтение списка по порядку или удаление с конца избегает сдвигов; для очереди `ArrayDeque` удаляет из головы за константное время.[^arraydeque]
- (b) ❌ Массив никогда не уменьшается при удалении; ёмкость уменьшает только `trimToSize`.[^al-src]
- (c) ❌ У `List<String>` вызов `remove(0)` — это `remove(int index)`: он удаляет по позиции, без поиска.[^al-api-remove]
- (d) ❌ Fail-fast-проверка сравнивает счётчик изменений; она не просматривает список.[^al-src]

</details>

## `predict-map-orders` Три отображения, один набор ключей

Что печатает эта программа на JDK 17?

```java
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.TreeMap;

public class Main {
    public static void main(String[] args) {
        Map<Integer, String> hash = new HashMap<>();
        Map<Integer, String> linked = new LinkedHashMap<>();
        Map<Integer, String> tree = new TreeMap<>();
        for (int id : new int[] {5, 34, 18, 2}) {
            hash.put(id, "a");
            linked.put(id, "a");
            tree.put(id, "a");
        }
        System.out.println(hash.keySet());
        System.out.println(linked.keySet());
        System.out.println(tree.keySet());
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
[34, 18, 2, 5]
[5, 34, 18, 2]
[2, 5, 18, 34]
```

- `HashMap`: в таблице 16 корзин. `Integer.hashCode()` — это значение, поэтому 34, 18 и 2 попадают в корзину 2 (их младшие четыре бита — `0010`), а 5 — в корзину 5. Итератор проходит корзины от 0 вверх, а внутри корзины 2 цепочка идёт в порядке вставки: 34, 18, 2.[^integer-hashcode][^hm-src-putval][^hm-src-iterator] Этот порядок — деталь OpenJDK; спецификация не гарантирует никакого порядка.[^hm-api]
- `LinkedHashMap`: порядок вставки, гарантирован.[^lhm-api]
- `TreeMap`: отсортирован по естественному порядку, гарантирован.[^tm-api]

</details>

## `linked-reinsert` Повторная вставка и удаление в LinkedHashMap

Что печатает эта программа?

```java
import java.util.LinkedHashMap;
import java.util.Map;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> limits = new LinkedHashMap<>();
        limits.put("EUR", 1);
        limits.put("USD", 2);
        limits.put("GBP", 3);
        limits.put("EUR", 10);
        limits.remove("USD");
        limits.put("USD", 20);
        System.out.println(limits);
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
{EUR=10, GBP=3, USD=20}
```

В `LinkedHashMap` с порядком вставки повторная вставка `EUR` через `put` заменяет значение и сохраняет место: порядок «не меняется, если ключ вставляется повторно» («is not affected if a key is re-inserted»).[^lhm-api] Удаление `USD` отсоединяет его запись; следующий `put("USD", …)` — новая вставка, поэтому запись присоединяется к хвосту.[^lhm-src]

</details>

## `explain-hashmap` Как работает HashMap?

Интервьюер спрашивает: «Как работает `HashMap`? Что происходит при `put` и `get`, при коллизии и когда отображение заполняется?» Ответьте так, как ответили бы на собеседовании.

<details>
<summary>Ответ</summary>

**Образец ответа:** `HashMap` — массив корзин, длина которого — степень двойки. `put` и `get` вызывают `hashCode()` ключа, примешивают старшие биты к младшим и берут `(n - 1) & hash` как индекс корзины. В корзине узел совпадает, если его сохранённый хеш равен и ключ — тот же объект или `equals` возвращает true; `put` заменяет значение этого узла или добавляет новый узел. Ключи, хеши которых выбирают одну корзину, сталкиваются (коллизия) и образуют связный список. Начиная с Java 8, добавление ключа в корзину, где уже 8 узлов, превращает её в красно-чёрное дерево, если в таблице не меньше 64 корзин (иначе таблица увеличивается), что ограничивает худший случай O(log n) для ключей `Comparable`. Когда размер превышает ёмкость × коэффициент загрузки (по умолчанию 0,75), таблица удваивается, и каждый узел либо остаётся на своём индексе, либо сдвигается вверх на старую ёмкость.[^hm-api][^hm-src-hash][^hm-src-getnode][^hm-src-putval][^hm-src-resize][^hm-src-treeify][^jep180]

- [i1] Массив (таблица) корзин, индексируемый перемешанным хеш-кодом, `(n - 1) & hash`
- [i2] Внутри корзины ключ находится сравнением сохранённого хеша, затем `==` или `equals`
- [i3] Сталкивающиеся ключи делят корзину как связный список; начиная с Java 8 длинная корзина становится красно-чёрным деревом (ключ добавлен в корзину из 8 узлов, таблица не меньше 64)
- [i4] Когда размер превышает ёмкость × коэффициент загрузки (по умолчанию 0,75), таблица удваивается и записи перераспределяются
- [i5] Длина таблицы — степень двойки, поэтому индекс — дешёвая битовая маска, а при увеличении таблицы каждый узел переходит на старый индекс или на старый индекс + старая ёмкость

</details>

## `treenode-histogram` Тысячи TreeNode в гистограмме кучи

Сервис ценообразования с каждой неделей работает медленнее по мере роста его отображения инструментов в памяти. Профили процессора показывают время в `HashMap.getNode` и `HashMap$TreeNode.find`. Гистограмма кучи (`jcmd <pid> GC.class_histogram`) показывает около 400 000 экземпляров `java.util.HashMap$TreeNode`. Какова наиболее вероятная причина?

- (a) Многие ключи отображения делят несколько хеш-кодов, поэтому они скапливаются в нескольких корзинах, превращённых в деревья.
- (b) Отображение создано без начальной ёмкости, поэтому JDK превращает его в деревья по мере роста.
- (c) Вместо `HashMap` использован `TreeMap`, и его записи видны как `HashMap$TreeNode`.
- (d) Отображение — `LinkedHashMap` с порядком доступа, который хранит записи как узлы дерева.

<details>
<summary>Ответ</summary>

- (a) ✅ Корзины становятся деревьями, только когда одна корзина достигает 8 узлов; при хорошо распределённых хеш-кодах корзины-деревья редки, поэтому сотни тысяч `TreeNode` означают сильные коллизии, обычно — `hashCode`, который игнорирует большую часть полей ключа. Тогда поиск идёт по деревьям (или просматривает их, если ключи не `Comparable`), что совпадает с профилем.[^hm-src-notes][^hm-src-treeify][^hm-src-treenode]
- (b) ❌ Рост без начальной ёмкости стоит увеличений таблицы, но увеличение распределяет записи по большему числу корзин; оно не создаёт корзин-деревьев.[^hm-src-resize][^hm-src-treeify]
- (c) ❌ `TreeMap` хранит свои пары как объекты `TreeMap$Entry` — это другой класс.[^tm-src]
- (d) ❌ Порядок доступа хранится в ссылках `before`/`after` у `LinkedHashMap.Entry`; к корзинам-деревьям он отношения не имеет.[^lhm-src]

</details>

## `fix-colliding-key` Исправить совпадающий ключ

Индекс счетов использует этот класс ключа, и поиск стал медленным:

<!-- snippet -->
```java
final class AccountKey {
    final String bankCode;      // about 40 distinct values
    final String accountNumber; // unique per bank
    @Override public boolean equals(Object o) {
        return o instanceof AccountKey k
                && k.bankCode.equals(bankCode) && k.accountNumber.equals(accountNumber);
    }
    @Override public int hashCode() { return bankCode.hashCode(); }
}
```

Какие изменения, каждое само по себе, вернут поиск от просмотра большой части корзины примерно к O(1) или O(log n)? Выберите все подходящие варианты.

- (a) Вычислять `hashCode` и из `bankCode`, и из `accountNumber`, например через `Objects.hash(bankCode, accountNumber)`.
- (b) Заменить класс на `record AccountKey(String bankCode, String accountNumber)` и убрать написанные вручную методы.
- (c) Создавать отображение с в десять раз большей начальной ёмкостью.
- (d) Сделать так, чтобы `AccountKey` реализовал `Comparable<AccountKey>`, упорядочивая по коду банка, а затем по номеру счёта.
- (e) Создавать отображение с коэффициентом загрузки 0,25 вместо 0,75.

<details>
<summary>Ответ</summary>

- (a) ✅ Тогда хеш-код зависит от каждого поля, которое сравнивает `equals`, поэтому разные счета получают разные хеш-коды и распределяются по корзинам.[^object-hashcode][^hm-api]
- (b) ✅ Неявно предоставляемый `hashCode` у record-класса получается объединением хешей каждого компонента, поэтому теперь вклад вносит и `accountNumber`; точный алгоритм не определён, но он должен объединять каждый компонент. Его `equals` сравнивает все компоненты.[^record-hashcode]
- (c) ❌ Ключи с одинаковым хеш-кодом всегда выбирают одну и ту же корзину при любой длине таблицы. Больше корзин их не разделит.[^hm-src-getnode]
- (d) ✅ Javadoc говорит, что когда ключи `Comparable`, `HashMap` может использовать порядок сравнения, чтобы разрешать ничьи. В OpenJDK 17 переполненные корзины — корзины-деревья, и ключи с равными хешами класса `C implements Comparable<C>` упорядочены по `compareTo`, что даёт поиск за O(log n) внутри корзины. Это смягчает плохой хеш (поведение реализации, а не определённая граница), а не исправляет его.[^hm-api][^hm-src-notes][^hm-src-treenode]
- (e) ❌ Меньший коэффициент загрузки означает только больше корзин при том же числе записей; совпадающие ключи по-прежнему делят одну корзину.[^hm-api][^hm-src-getnode]

</details>

## `presize-broke-snapshot` Snapshot-тест сломался после исправления производительности

Сервис строит JSON-объект из `HashMap<String, Object>` примерно с 20 полями. Коллега заменил `new HashMap<>()` на `new HashMap<>(256)`, чтобы избежать увеличений таблицы. Значения полей не изменились, но snapshot-тест, сравнивающий текст JSON, теперь падает, потому что поля выводятся в другом порядке. Что произошло?

- (a) Порядок обхода `HashMap` следует раскладке по корзинам, и при большем числе корзин те же ключи попадают в другие корзины.
- (b) Большая начальная ёмкость меняет `hashCode()` ключей `String`.
- (c) `HashMap` с заданным размером обходится в порядке вставки, а `HashMap` по умолчанию сортирует ключи.
- (d) Библиотека JSON читает отображение с заданным размером другим сериализатором, который сортирует ключи.

<details>
<summary>Ответ</summary>

- (a) ✅ Индекс корзины — `(n - 1) & hash`, поэтому он зависит от длины таблицы, а итератор проходит таблицу корзина за корзиной. Спецификация вообще не гарантирует порядка. Исправьте тест, чтобы он сравнивал разобранные JSON-объекты, или стройте ответ из `LinkedHashMap` или `TreeMap`, если порядок важен клиентам.[^hm-src-getnode][^hm-src-iterator][^hm-api][^lhm-api]
- (b) ❌ `String.hashCode` задан формулой по символам; он не зависит ни от какого отображения.[^string-hashcode]
- (c) ❌ Ни один `HashMap` не сохраняет порядок вставки и не сортирует ключи, с заданным размером или без; для этого есть `LinkedHashMap` и `TreeMap`.[^hm-api][^lhm-api][^tm-api]
- (d) ❌ Класс и содержимое отображения те же; изменилась только длина его внутренней таблицы, а она невидима для сериализатора, кроме как через порядок обхода.[^hm-src-iterator]

</details>

## `index-memory` Память индекса счетов

Вы планируете индекс из 3 000 000 счетов в `HashMap`, созданном как `new HashMap<>(4_000_001)`. На вашей JVM `HashMap$Node` занимает 32 байта, а каждая ячейка таблицы — 4-байтовая ссылка. Сколько памяти занимают собственные структуры отображения (узлы и таблица, без ключей и значений), в миллионах байт? Округлите до одного знака после запятой.

<details>
<summary>Ответ</summary>

**Ответ:** 112.8 (принимается от 111.8 до 113.8)

OpenJDK округляет запрошенную ёмкость вверх до степени двойки: 4 000 001 становится 2²² = 4 194 304 корзинами.[^hm-src-table] Это больше, чем 3 000 000 / 0,75 = 4 000 000, поэтому при загрузке отображение не увеличивается.[^hm-api] Таблица: 4 194 304 × 4 = 16 777 216 байт. Узлы: 3 000 000 × 32 = 96 000 000 байт. Итого: около 112,8 миллиона байт, около 37,6 байта на запись, без учёта объектов ключей и значений. Урок измерил 32 байта на узел на JDK 17 с настройками по умолчанию; в других конфигурациях JVM числа другие.

</details>

## `spec-or-implementation` Гарантия или деталь реализации?

Интервьюер спрашивает: «На что из этого может полагаться продакшен-код? `ArrayList` растёт на 50%. `HashMap` обходится в порядке корзин. `TreeMap.get` — O(log n). `LinkedHashMap` обходится в порядке вставки. Длинная корзина превращается в красно-чёрное дерево после 8 записей». Ответьте так, как ответили бы на собеседовании, с обоснованием для каждого пункта.

<details>
<summary>Ответ</summary>

**Образец ответа:** Контракт — только то, что определяет API Java SE. `TreeMap` гарантирует log(n) для `get`, `put`, `containsKey` и `remove`, а `LinkedHashMap` определяет порядок вставки (или порядок доступа): код может полагаться на то и другое. Остальное — поведение OpenJDK 17: Javadoc `ArrayList` оставляет политику роста неопределённой сверх амортизированного константного `add`; `HashMap` не даёт гарантий порядка, и его порядок меняется с ёмкостью, увеличениями таблицы и версиями JDK, как это сделал JEP 180 в Java 8; пороги преобразования в дерево — константы в исходном коде, а Javadoc говорит лишь, что порядок сравнения «может» использоваться для разрешения ничьих. Код и тесты, зависящие от этих деталей, ломаются, когда меняются данные, ёмкость или JDK.[^al-api][^hm-api][^tm-api][^lhm-api][^jep180][^hm-src-treeify]

- [i1] Стоимость log(n) у `TreeMap` и порядок вставки у `LinkedHashMap` определены спецификацией, поэтому код может на них полагаться
- [i2] Рост `ArrayList` на 50% — деталь реализации; определён только амортизированный константный `add`
- [i3] Порядок обхода `HashMap` не определён и меняется с ёмкостью, увеличениями таблицы или JDK (JEP 180 его изменил)
- [i4] Порог корзины-дерева (`TREEIFY_THRESHOLD` = 8, при таблице не меньше 64) — константа OpenJDK, а не часть API
- [i5] Тесты и вывод API не должны зависеть от деталей реализации: используйте упорядоченные структуры или сравнивайте через `equals`

</details>

## `flooding-defence` Hash flooding на границе сервиса

Аудит безопасности спрашивает, насколько публичная конечная точка, которая разбирает поля формы в `HashMap<String, String>`, уязвима к hash flooding на JDK 17. Какое утверждение верно?

- (a) Она неуязвима: начиная с Java 8, `HashMap` рандомизирует хеш-коды `String` для каждого запуска JVM, поэтому атакующие не могут предсказать коллизии.
- (b) Совпадающие ключи `String` по-прежнему делят одну корзину, но корзина становится деревом, упорядоченным по `compareTo`, поэтому каждый поиск стоит O(log n) вместо просмотра; ограничивать число параметров в запросе всё равно стоит.
- (c) Она полностью уязвима: каждый поиск в переполненной корзине просматривает все совпадающие ключи, как до Java 8.
- (d) Она неуязвима, если отображение создано с достаточно большой начальной ёмкостью.

<details>
<summary>Ответ</summary>

- (a) ❌ `String.hashCode` задан фиксированной формулой, именно поэтому коллизии вроде `"Aa"` / `"BB"` предсказуемы; JEP 180 убрал прежний механизм альтернативного хеширования строк, а не добавил рандомизацию.[^string-hashcode][^jep180]
- (b) ✅ `String` реализует `Comparable<String>`, поэтому корзина-дерево упорядочивает совпадающие строки по `compareTo` и удерживает худший случай на O(log n); эту защиту для ключей `Comparable` добавил JEP 180. Каждый поиск и вставка по-прежнему стоят прохода по дереву со сравнениями строк, поэтому серверы ещё и ограничивают число параметров, как это делает `maxParameterCount` в Tomcat.[^jep180][^hm-src-notes][^tomcat]
- (c) ❌ Такая ситуация описана в бюллетене 2011 года, до корзин-деревьев; для ключей `Comparable`, таких как `String`, поиск больше не просматривает корзину.[^ocert][^jep180]
- (d) ❌ Ключи с одинаковым хеш-кодом делят корзину при любой длине таблицы.[^hm-src-getnode]

</details>

[^al-api]: [ArrayList (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html)
[^al-api-remove]: [ArrayList.remove(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html#remove(int))
[^al-src]: [OpenJDK jdk17u, `ArrayList.java`: `elementData`, the constructors, `grow`, `fastRemove`, `trimToSize`, the iterator's `checkForComodification`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ArrayList.java)
[^arrayssupport-src]: [OpenJDK jdk17u, `ArraysSupport.java`: `newLength`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/jdk/internal/util/ArraysSupport.java)
[^linkedlist]: [LinkedList (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedList.html)
[^arraydeque]: [ArrayDeque (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html)
[^hm-api]: [HashMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)
[^hm-api-ctor]: [HashMap() constructor (Java SE 21 API): default initial capacity (16) and load factor (0.75)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html#%3Cinit%3E())
[^hm-src-notes]: [OpenJDK jdk17u, `HashMap.java`: "Implementation notes" comment](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-hash]: [OpenJDK jdk17u, `HashMap.java`: `hash(Object)`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-table]: [OpenJDK jdk17u, `HashMap.java`: field `table`, `tableSizeFor`, the `HashMap(int, float)` constructor](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-getnode]: [OpenJDK jdk17u, `HashMap.java`: `getNode(Object)`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-putval]: [OpenJDK jdk17u, `HashMap.java`: `putVal`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-resize]: [OpenJDK jdk17u, `HashMap.java`: `resize()`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-treeify]: [OpenJDK jdk17u, `HashMap.java`: `TREEIFY_THRESHOLD`, `MIN_TREEIFY_CAPACITY`, `treeifyBin`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-treenode]: [OpenJDK jdk17u, `HashMap.java`: `TreeNode.find`, `tieBreakOrder`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-iterator]: [OpenJDK jdk17u, `HashMap.java`: `HashIterator`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^lhm-api]: [LinkedHashMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html)
[^lhm-src]: [OpenJDK jdk17u, `LinkedHashMap.java`: class `Entry` (`before`, `after`), `linkNodeLast`, `afterNodeRemoval`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/LinkedHashMap.java)
[^tm-api]: [TreeMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html)
[^tm-src]: [OpenJDK jdk17u, `TreeMap.java`: class `Entry`, `getEntry`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/TreeMap.java)
[^integer-hashcode]: [Integer.hashCode (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#hashCode())
[^string-hashcode]: [String.hashCode (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#hashCode())
[^object-hashcode]: [Object.hashCode (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#hashCode())
[^record-hashcode]: [Record.hashCode and Record.equals (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#hashCode())
[^jep180]: [JEP 180: Handle Frequent HashMap Collisions with Balanced Trees (Java 8)](https://openjdk.org/jeps/180)
[^ocert]: [oCERT-2011-003: multiple implementations denial-of-service via hash algorithm collision](https://ocert.org/advisories/ocert-2011-003.html)
[^tomcat]: [Apache Tomcat 10.1 Configuration Reference: The HTTP Connector, `maxParameterCount`](https://tomcat.apache.org/tomcat-10.1-doc/config/http.html)
