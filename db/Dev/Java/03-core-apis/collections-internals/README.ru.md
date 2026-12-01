---
id: java.core-apis.collections-internals
lang: ru
title: "Как устроены HashMap, ArrayList и TreeMap"
outcomes:
  junior:
    - "Объяснять, почему получение по индексу в ArrayList и по ключу в HashMap или TreeMap не просматривает все элементы"
  middle:
    - "Объяснять, как HashMap хранит и находит записи: перемешивание хеша, корзины, увеличение таблицы и корзины-деревья"
    - "Объяснять, как растёт ArrayList и сколько стоят добавление и удаление элементов"
    - "Предсказывать порядок обхода HashMap, HashSet, LinkedHashMap, TreeMap и Set.of и говорить, какой порядок гарантирован"
  senior:
    - "Отличать задокументированные гарантии от деталей реализации OpenJDK и не делать код и тесты зависимыми от этих деталей"
    - "Диагностировать HashMap, замедленный совпадающими хеш-кодами, и исправлять ключ или входные данные"
    - "Оценивать память большого индекса в памяти и заранее задавать размер его отображения или списка"
translation_of: README.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-12-01
  checked_by: [verify-content]
---

# Как устроены HashMap, ArrayList и TreeMap

> **Почему это важно:** вопрос «Как работает `HashMap`?» звучит на собеседованиях по Java на любом уровне, а ответ на него объясняет реальное поведение: почему поиск быстрый, почему меняется порядок отображения, почему список, растущий по одному элементу, создаёт мусор. Senior-инженер встречает те же внутренности в продакшене: сервис замедляется из-за совпадающих ключей, куча заполнена записями отображений, тест сломался после обновления JDK.

## TL;DR

- `ArrayList` хранит элементы в массиве и увеличивает его, когда он заполнен; в OpenJDK 17 новый массив примерно в 1,5 раза больше старого, поэтому `add` в конец стоит амортизированное константное время, а `add` или `remove` в середине сдвигает каждый элемент после индекса.[^al-api][^al-src-grow][^arrayssupport-src]
- `HashMap` — это массив корзин. `hashCode()` ключа перемешивается (`h ^ (h >>> 16)`) и маскируется длиной таблицы минус один (длина всегда степень двойки), чтобы выбрать корзину; с помощью `equals` сравниваются только записи в этой корзине.[^hm-src-hash][^hm-src-table][^hm-src-getnode]
- Когда число записей превышает ёмкость × коэффициент загрузки (по умолчанию 0,75), таблица удваивается, и каждая корзина делится на две. Ключ, добавленный в корзину, где уже 8 записей, превращает корзину в красно-чёрное дерево, если в таблице не меньше 64 корзин.[^hm-api][^hm-src-resize][^hm-src-treeify]
- `TreeMap` — красно-чёрное дерево, упорядоченное по `compareTo` или `Comparator`, с гарантированным log(n) для `get`, `put`, `containsKey` и `remove`; `LinkedHashMap` — это `HashMap` плюс двусвязный список, который задаёт порядок обхода.[^tm-api][^lhm-api]
- Гарантирована только часть порядков: у `TreeMap` (отсортированный) и `LinkedHashMap` (порядок вставки или доступа) — да; `HashMap` и `HashSet` следуют раскладке по корзинам, которая меняется с ёмкостью и версией JDK; порядок `Set.of` и `Map.of` на JDK 17 меняется от одного запуска JVM к другому.[^hm-api][^jep180][^set-unmodifiable][^ic-src]
- Корзины-деревья удерживают переполненную корзину на O(log n), только когда ключи `Comparable`; при плохом `hashCode` и несравнимых ключах поиск по-прежнему просматривает корзину. Признак этого — гистограмма кучи, полная объектов `HashMap$TreeNode`.[^hm-src-notes][^jep180][^jcmd]

## Junior: что внутри ArrayList, HashMap и TreeMap

Урок [Коллекции: List, Set, Map и Queue](../../03-core-apis/collections/) перечисляет, что гарантирует каждый класс и сколько стоят его операции. Этот урок показывает структуры данных, благодаря которым эти оценки верны. Junior-разработчику нужны три картинки ниже; middle-уровень разбирает их подробно.

- **`ArrayList`** — массив изменяемого размера: он хранит элементы во внутреннем массиве и помнит, сколько ячеек занято.[^al-api][^al-src-grow] `get(i)` читает ячейку `i` напрямую, поэтому работает за константное время.[^al-api] Сам массив устроен так же, как в уроке [Массивы](../../01-basics/arrays/).
- **`HashMap`** — хеш-таблица: массив **корзин** (buckets). `hashCode()` ключа определяет, в какую корзину попадёт запись, и `get` смотрит только в эту корзину, поэтому стоимость не растёт с размером отображения, пока хеш-коды хорошо распределены.[^hm-api][^hm-src-getnode] Поэтому ключам нужны корректные `hashCode` и `equals`: см. [equals(), hashCode() и toString()](../../02-oop/equals-hashcode-tostring/).
- **`TreeMap`** — красно-чёрное дерево: сбалансированное двоичное дерево поиска, отсортированное по ключу. Каждое сравнение направляет поиск влево или вправо, поэтому поиск проходит один путь от корня и стоит log(n).[^tm-api][^tm-src]

Работу можно посчитать. Эта программа ищет один и тот же счёт в списке, хеш-отображении и древовидном отображении из миллиона счетов и считает, сколько раз вызываются `equals` или `compareTo` ключа:

```java title="CountWork.java"
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class CountWork {
    static long equalsCalls, compareCalls;

    record AccountId(long number) implements Comparable<AccountId> {
        @Override public boolean equals(Object o) {
            equalsCalls++;
            return o instanceof AccountId other && other.number == number;
        }
        @Override public int hashCode() { return Long.hashCode(number); }
        @Override public int compareTo(AccountId o) {
            compareCalls++;
            return Long.compare(number, o.number);
        }
    }

    public static void main(String[] args) {
        int n = 1_000_000;
        List<AccountId> list = new ArrayList<>();
        Map<AccountId, String> hash = new HashMap<>();
        Map<AccountId, String> tree = new TreeMap<>();
        for (long i = 0; i < n; i++) {
            list.add(new AccountId(i));
            hash.put(new AccountId(i), "owner" + i);
            tree.put(new AccountId(i), "owner" + i);
        }
        AccountId wanted = new AccountId(n - 1);           // the last account
        equalsCalls = 0;
        list.contains(wanted);
        System.out.println("ArrayList.contains: " + equalsCalls + " equals calls");
        equalsCalls = 0;
        hash.get(wanted);
        System.out.println("HashMap.get:        " + equalsCalls + " equals call");
        compareCalls = 0;
        tree.get(wanted);
        System.out.println("TreeMap.get:        " + compareCalls + " compareTo calls");
    }
}
```

Вывод на JDK 17:

```text
ArrayList.contains: 1000000 equals calls
HashMap.get:        1 equals call
TreeMap.get:        37 compareTo calls
```

`contains` у списка сравнивает элемент с каждым элементом, пока не найдёт совпадение, — это и есть линейное время, которое указано в Javadoc.[^al-api] `HashMap` сразу пошёл в одну корзину и вызвал `equals` один раз. `TreeMap` прошёл один путь от корня дерева: 37 сравнений для миллиона ключей, потому что его задокументированная стоимость растёт как log(n), а не как n.[^tm-api] Это вся картина для junior-уровня: массив с доступом по позиции, массив корзин с доступом по хешу и отсортированное дерево.

## Middle: как три класса устроены внутри

Всё в этом слое описывает исходный код OpenJDK 17. Javadoc обещает меньше, и senior-слой разделяет одно и другое. Для частей, показанных здесь (хеш-функция, `putVal`, `resize`, `treeifyBin`, `ArrayList.grow` и `ArraysSupport.newLength`), исходный код OpenJDK 21 такой же.[^jdk21u]

### HashMap: таблица узлов

`HashMap` хранит три вещи: `table`, массив объектов `Node`; `size`, число пар; и `threshold`, размер, при котором таблица растёт (ёмкость × коэффициент загрузки).[^hm-src-table] Каждый `Node` хранит хеш ключа, ключ, значение и ссылку `next` на следующий узел в той же корзине.[^hm-src-node] Таблица «инициализируется при первом использовании» («initialized on first use»), и «длина выделенной таблицы всегда степень двойки» («when allocated, length is always a power of two»).[^hm-src-table]

Диаграмма показывает таблицу из 16 корзин с ключами 2, 33, 17 и 1: в корзине 1 цепочка из трёх узлов, в корзине 2 один узел, а корзина со многими совпадающими ключами вместо цепочки хранит дерево объектов `TreeNode`.[^hm-src-table][^hm-src-notes]

```mermaid
flowchart LR
  table["table: Node[16]"] -->|"ячейка 0"| e0["null"]
  table -->|"ячейка 1"| n33["Node 33"]
  n33 -->|"next"| n17["Node 17"]
  n17 -->|"next"| n1["Node 1"]
  table -->|"ячейка 2"| n2["Node 2"]
  table -->|"ячейка 7"| root["TreeNode (корень красно-чёрного дерева)"]
  root -->|"left"| tl["TreeNode"]
  root -->|"right"| tr["TreeNode"]
```

### Выбор корзины: перемешивание хеша и таблица длиной в степень двойки

`HashMap` не использует `hashCode()` напрямую. Его метод `hash` применяет XOR старших 16 бит к младшим 16, а ключ `null` получает хеш 0:[^hm-src-hash]

<!-- snippet -->
```java
static final int hash(Object key) {            // OpenJDK 17, java.util.HashMap
    int h;
    return (key == null) ? 0 : (h = key.hashCode()) ^ (h >>> 16);
}
```

Индекс корзины — `(n - 1) & hash`, где `n` — длина таблицы.[^hm-src-getnode] Поскольку `n` — степень двойки, `n - 1` — маска младших бит (15 в двоичной записи `1111`), поэтому индекс — это младшие биты хеша, и для его вычисления нужно одно AND вместо деления. Цена маски в том, что учитываются только младшие биты: комментарий в исходном коде объясняет, что хеши, различающиеся только битами выше маски, «всегда будут давать коллизии» («will always collide»), и что XOR со сдвинутыми старшими битами — «самый дешёвый из возможных способов» («the cheapest possible way») уменьшить такие потери и дать старшим битам влиять на индекс.[^hm-src-hash] Эта программа вычисляет корзину для трёх идентификаторов счетов в новом отображении из 16 корзин:

```java title="BucketIndex.java"
public class BucketIndex {
    public static void main(String[] args) {
        int buckets = 16;                                    // a new HashMap's table length
        for (String account : new String[] {"ACC-1", "ACC-2", "ACC-10"}) {
            int h = account.hashCode();
            int spread = h ^ (h >>> 16);                     // mixes the high bits in
            int index = (buckets - 1) & spread;              // the low 4 bits of spread
            System.out.println(account + " hashCode=" + h + " bucket=" + index);
        }
    }
}
```

Вывод:

```text
ACC-1 hashCode=62090693 bucket=6
ACC-2 hashCode=62090694 bucket=5
ACC-10 hashCode=1924811531 bucket=1
```

`String.hashCode` задан формулой `s[0]*31^(n-1) + … + s[n-1]` в арифметике `int`, поэтому эти числа одинаковы на любой JVM.[^string-hashcode] Урок [equals(), hashCode() и toString()](../../02-oop/equals-hashcode-tostring/) показывает остальную часть пути поиска: `get` идёт в корзину, пропускает узлы с другим сохранённым хешем и сравнивает ключ через `==` или `equals`.[^hm-src-getnode] Если первый узел корзины — `TreeNode`, поиск продолжается в дереве, а не по цепочке.[^hm-src-getnode]

### put, коллизии и цепочки

Блок-схема показывает, что делает `put` в `putVal`, включая два момента, когда отображение меняет форму: увеличение таблицы и преобразование корзины в дерево.[^hm-src-putval][^hm-src-treeify]

```mermaid
flowchart TD
  put["put(key, value)"] --> empty{"таблица выделена?"}
  empty -->|"нет"| first["resize(): выделить таблицу"]
  first --> slot{"корзина пуста?"}
  empty -->|"да"| slot
  slot -->|"да"| newnode["записать новый Node в ячейку"]
  slot -->|"нет"| same{"есть узел с тем же ключом?"}
  same -->|"да"| replace["заменить значение, вернуть старое"]
  same -->|"нет"| append["добавить новый узел в конец цепочки (или вставить в дерево)"]
  append --> long{"в цепочке было 8 узлов?"}
  long -->|"да"| treeify["treeifyBin()"]
  long -->|"нет"| grow{"++size #gt; threshold?"}
  treeify --> grow
  newnode --> grow
  grow -->|"да"| resize["resize(): удвоить таблицу"]
```

Важные детали:

- Новый узел добавляется в **конец** цепочки корзины, поэтому внутри одной корзины цепочка сохраняет порядок вставки.[^hm-src-putval]
- Замена значения у существующего ключа не меняет `size` и никогда не вызывает увеличение таблицы.[^hm-src-putval]
- Проверка на увеличение — `++size > threshold`: при настройках по умолчанию (16 корзин, коэффициент загрузки 0,75, порог 12) 13-я запись удваивает таблицу.[^hm-src-putval][^hm-src-resize]

### Увеличение таблицы: удвоение и разделение корзин

Javadoc говорит, что когда число записей превышает коэффициент загрузки × ёмкость, таблица перехешируется примерно в удвоенное число корзин.[^hm-api] Исходный код удваивает её точно: `resize()` выделяет новый массив вдвое большей длины и переносит каждый узел.[^hm-src-resize] Длина таблицы — внутренняя деталь, но её можно прочитать через рефлексию. На JDK 17 для этого нужен `--add-opens`, потому что `java.base` не открывает пакет `java.util` вашему коду (см. [Инкапсуляция, пакеты и модификаторы доступа](../../02-oop/encapsulation-and-packages/)):

```java title="Buckets.java"
import java.lang.reflect.Field;
import java.util.HashMap;
import java.util.Map;

// Run with: java --add-opens java.base/java.util=ALL-UNNAMED Buckets.java
public class Buckets {
    static int tableLength(HashMap<?, ?> map) throws Exception {
        Field f = HashMap.class.getDeclaredField("table");   // internal field, OpenJDK only
        f.setAccessible(true);
        Object[] table = (Object[]) f.get(map);
        return table == null ? 0 : table.length;
    }

    public static void main(String[] args) throws Exception {
        HashMap<Integer, String> map = new HashMap<>();
        System.out.println("new HashMap(): table length " + tableLength(map));
        for (int i = 1; i <= 25; i++) {
            int before = tableLength(map);
            map.put(i, "v" + i);
            int after = tableLength(map);
            if (after != before) {
                System.out.println("put #" + i + ": table " + before + " -> " + after);
            }
        }
        HashMap<Integer, String> sized = new HashMap<>(100);
        sized.put(1, "v1");
        System.out.println("new HashMap(100): table length " + tableLength(sized));
    }
}
```

Вывод на JDK 17:

```text
new HashMap(): table length 0
put #1: table 0 -> 16
put #13: table 16 -> 32
put #25: table 32 -> 64
new HashMap(100): table length 128
```

У нового отображения таблицы нет вовсе; первый `put` выделяет 16 корзин.[^hm-src-table][^hm-src-resize] Таблица удвоилась на 13-й и 25-й записи, когда `size` превысил 12 (16 × 0,75), а затем 24 (32 × 0,75).[^hm-src-resize] Запрошенная ёмкость 100 стала 128: конструктор округляет её вверх до ближайшей степени двойки (`tableSizeFor`).[^hm-src-table]

Удвоение таблицы длиной в степень двойки добавляет к маске один бит, поэтому каждый узел либо остаётся на своём индексе `j`, либо переезжает на `j + oldCapacity` — в зависимости от этого одного бита своего хеша (`hash & oldCap`). `resize()` за один проход делит каждую цепочку на список «lo» и список «hi» и, как сказано в его комментарии, сохраняет их порядок.[^hm-src-resize] `hashCode()` повторно не вызывается: узел хранит свой хеш.[^hm-src-node] Здесь ключи 33, 17 и 1 делят корзину 1 из 16, а после увеличения до 32 корзин ключ 17 переезжает в корзину 17:

```java title="ResizeOrder.java"
import java.util.HashMap;
import java.util.Map;

public class ResizeOrder {
    static int bucket(Object key, int tableLength) {
        int h = key.hashCode();
        return (tableLength - 1) & (h ^ (h >>> 16));        // what HashMap computes
    }

    public static void main(String[] args) {
        Map<Integer, String> map = new HashMap<>();          // 16 buckets
        for (int id : new int[] {33, 17, 1}) map.put(id, "acc" + id);
        System.out.println("16 buckets: " + map.keySet() + "  buckets "
                + bucket(33, 16) + " " + bucket(17, 16) + " " + bucket(1, 16));

        for (int id = 100; id < 110; id++) map.put(id, "tmp"); // 13 entries > 12: resize
        for (int id = 100; id < 110; id++) map.remove(id);
        System.out.println("32 buckets: " + map.keySet() + "  buckets "
                + bucket(33, 32) + " " + bucket(17, 32) + " " + bucket(1, 32));
    }
}
```

Вывод на JDK 17:

```text
16 buckets: [33, 17, 1]  buckets 1 1 1
32 buckets: [33, 1, 17]  buckets 1 17 1
```

`Integer.hashCode()` — это само значение `int`, поэтому корзина небольшого `Integer` — это его значение, замаскированное длиной таблицы.[^integer-hashcode] Те же три ключа теперь обходятся в другом порядке, потому что итератор проходит таблицу от ячейки 0 вверх и идёт по каждой цепочке.[^hm-src-iterator] Удаление временных ключей не уменьшило таблицу: `resize()` только выделяет первую таблицу или удваивает её, поэтому отображение, которое когда-то было большим, сохраняет большую таблицу.[^hm-src-resize]

Увеличение таблицы обходит каждый узел, поэтому Javadoc рекомендует создавать отображение, которое будет хранить много пар, с достаточно большой ёмкостью.[^hm-api] Урок [Коллекции: List, Set, Map и Queue](../../03-core-apis/collections/) показывает, как вычислить эту ёмкость из коэффициента загрузки.

### Корзины-деревья: когда длинная корзина становится красно-чёрным деревом

Начиная с Java 8 (JEP 180), корзина со многими записями может перейти от связного списка к сбалансированному дереву, что улучшает худший случай для корзины «с O(n) до O(log n)».[^jep180] Этим управляют три константы в исходном коде OpenJDK 17:[^hm-src-treeify]

| Константа | Значение | Смысл |
|-----------|----------|-------|
| `TREEIFY_THRESHOLD` | 8 | корзина превращается в дерево, когда элемент добавляется в корзину, где уже не меньше стольких узлов[^hm-src-treeify] |
| `MIN_TREEIFY_CAPACITY` | 64 | наименьшая таблица, в которой могут быть корзины-деревья; при меньшей таблица вместо этого увеличивается[^hm-src-treeify] |
| `UNTREEIFY_THRESHOLD` | 6 | корзина-дерево, у которой после разделения при увеличении таблицы осталось не больше стольких узлов, снова становится списком[^hm-src-treeify][^hm-src-treenode] |

Эта программа кладёт в одно отображение ключи, которые все возвращают один и тот же хеш-код, и после каждого `put` печатает длину таблицы и класс первого узла общей корзины:

```java title="Treeify.java"
import java.lang.reflect.Field;
import java.util.HashMap;

// Run with: java --add-opens java.base/java.util=ALL-UNNAMED Treeify.java
public class Treeify {
    record Iban(String value) implements Comparable<Iban> {
        @Override public int hashCode() { return 42; }        // every key collides
        @Override public int compareTo(Iban o) { return value.compareTo(o.value); }
    }

    static String describe(HashMap<?, ?> map) throws Exception {
        Field f = HashMap.class.getDeclaredField("table");
        f.setAccessible(true);
        Object[] table = (Object[]) f.get(map);
        Object first = table[42 & (table.length - 1)];         // the bucket all keys share
        return "table " + table.length + ", bucket holds " + first.getClass().getSimpleName();
    }

    public static void main(String[] args) throws Exception {
        HashMap<Iban, Long> balances = new HashMap<>();
        for (int i = 1; i <= 12; i++) {
            balances.put(new Iban("DE" + i), 100L * i);
            System.out.println("size " + i + ": " + describe(balances));
        }
    }
}
```

Вывод на JDK 17:

```text
size 1: table 16, bucket holds Node
size 2: table 16, bucket holds Node
size 3: table 16, bucket holds Node
size 4: table 16, bucket holds Node
size 5: table 16, bucket holds Node
size 6: table 16, bucket holds Node
size 7: table 16, bucket holds Node
size 8: table 16, bucket holds Node
size 9: table 32, bucket holds Node
size 10: table 64, bucket holds Node
size 11: table 64, bucket holds TreeNode
size 12: table 64, bucket holds TreeNode
```

Добавление 9-го ключа в корзину из 8 узлов вызвало `treeifyBin`, но в таблице было меньше 64 корзин, поэтому вместо этого она удвоила таблицу; 10-й ключ сделал то же самое. 11-й застал таблицу из 64 корзин и превратил корзину в дерево из `TreeNode`.[^hm-src-treeify] Ни одно из этих увеличений не было вызвано коэффициентом загрузки: в отображении ни разу не было больше записей, чем его порог (12 для 16 корзин).[^hm-src-putval][^hm-src-resize]

От того, как дерево упорядочивает узлы, зависит, насколько оно помогает:

- Корзины-деревья упорядочены сначала по хешу. При равных хешах, если ключи одного класса `C`, который `implements Comparable<C>`, решает `compareTo`; именно это даёт O(log n) в худшем случае, «когда ключи либо имеют разные хеши, либо упорядочиваемы» («when keys either have distinct hashes or are orderable»).[^hm-src-notes]
- При равных хешах и несравнимых ключах вставка разрешает ничьи по имени класса и `System.identityHashCode`; это сохраняет согласованность дерева, но не может направлять поиск: поиску может понадобиться обойти оба поддерева.[^hm-src-treenode] Senior-слой измеряет разницу.
- `TreeNode` примерно вдвое больше обычных узлов, поэтому они используются только для длинных корзин. Корзина-дерево снова становится списком, когда после увеличения таблицы в ней остаётся 6 узлов или меньше или когда удаления делают дерево слишком маленьким («где-то между 2 и 6 узлами, в зависимости от структуры дерева»).[^hm-src-notes][^hm-src-treenode]
- При хорошо распределённых хеш-кодах корзины-деревья редки: исходный код оценивает для случайных хеш-кодов и коэффициента загрузки по умолчанию вероятность того, что в корзине 8 узлов, в 0,00000006.[^hm-src-notes]

Дерево внутри корзины — это красно-чёрное дерево того же вида, что и в `TreeMap`; комментарий говорит, что корзины «устроены аналогично корзинам в java.util.TreeMap» («structured similarly to those in java.util.TreeMap»).[^hm-src-notes] Как красно-чёрные деревья сохраняют баланс, разобрано в уроке [Деревья и графы](../../04-algorithms/trees-and-graphs/).

### HashSet и LinkedHashSet — это отображения внутри

`HashSet` основан на экземпляре `HashMap`.[^hs-api] В OpenJDK 17 каждый элемент — это ключ, все значения — один и тот же объект-заглушка `PRESENT`, а `add(e)` — это `map.put(e, PRESENT) == null`.[^hs-src] Всё сказанное выше — корзины, увеличение таблицы и корзины-деревья — без изменений относится и к `HashSet`. `LinkedHashSet` — реализация на хеш-таблице и связном списке;[^lhs-api] в OpenJDK 17 она вызывает package-private конструктор `HashSet`, который создаёт `LinkedHashMap`.[^hs-src]

### LinkedHashMap: хеш-таблица плюс двусвязный список

`LinkedHashMap` отличается от `HashMap` тем, что поддерживает двусвязный список, проходящий через все его записи, и этот список задаёт порядок обхода.[^lhm-api] В OpenJDK 17 его `Entry` расширяет `HashMap.Node` ссылками `before` и `after`, а отображение хранит `head` (самую старую запись) и `tail` (самую новую).[^lhm-src] Новая запись присоединяется к хвосту. Если включён порядок доступа, `afterNodeAccess` переносит запись, к которой обратились, в хвост.[^lhm-src]

```java title="LinkedOrder.java"
import java.util.LinkedHashMap;
import java.util.Map;

public class LinkedOrder {
    static void touch(Map<String, Long> m) {
        m.put("EUR", 1L);
        m.put("USD", 2L);
        m.put("GBP", 3L);
        m.put("EUR", 4L);                                    // re-insert an existing key
        m.get("USD");                                        // read a key
    }

    public static void main(String[] args) {
        Map<String, Long> insertion = new LinkedHashMap<>();
        Map<String, Long> access = new LinkedHashMap<>(16, 0.75f, true);
        touch(insertion);
        touch(access);
        System.out.println("insertion order: " + insertion);
        System.out.println("access order:    " + access);
    }
}
```

Вывод:

```text
insertion order: {EUR=4, USD=2, GBP=3}
access order:    {GBP=3, EUR=4, USD=2}
```

- В порядке вставки повторная вставка `EUR` через `put` изменила значение, но не позицию: Javadoc утверждает, что порядок не меняется, если ключ вставляется повторно.[^lhm-api]
- В порядке доступа и `put`, и `get` считаются обращениями, поэтому `EUR`, а затем `USD` переместились в конец.[^lhm-api] Урок [Коллекции: List, Set, Map и Queue](../../03-core-apis/collections/) строит на этом LRU-кэш.
- Обход `LinkedHashMap` идёт по списку, поэтому занимает время, пропорциональное размеру, независимо от ёмкости, а обход `HashMap` посещает каждую корзину.[^lhm-api][^hm-src-iterator] Цена — две дополнительные ссылки на запись и базовые операции, которые, вероятно, лишь немного медленнее, чем у `HashMap`.[^lhm-api][^lhm-src]

### TreeMap: красно-чёрное дерево

`TreeMap` — реализация `NavigableMap` на основе красно-чёрного дерева, отсортированная по естественному порядку ключей или по `Comparator`, переданному при создании, с гарантированным временем log(n) для `containsKey`, `get`, `put` и `remove`; её алгоритмы — адаптации алгоритмов из книги Кормена, Лейзерсона и Ривеста *Introduction to Algorithms*.[^tm-api] В OpenJDK 17 каждый `Entry` хранит ключ, значение, ссылки `left`, `right` и `parent` и цвет; `getEntry` начинает с корня и идёт влево или вправо по результату `compareTo` (или `compare`), пока тот не вернёт 0; после вставки `fixAfterInsertion` перекрашивает и поворачивает узлы, чтобы дерево оставалось сбалансированным.[^tm-src]

Из принципа «сравнивать, а не хешировать» следуют два вывода:

- `TreeMap` находит ключи с помощью `compareTo` (или компаратора), а не `hashCode` и `equals`. Два ключа, которые при сравнении дают 0, для него один и тот же ключ, поэтому порядок должен быть согласован с `equals`, чтобы отображение соблюдало контракт `Map`.[^tm-api] Урок [Коллекции: List, Set, Map и Queue](../../03-core-apis/collections/) показывает, как так теряет элементы `TreeSet`, а [equals(), hashCode() и toString()](../../02-oop/equals-hashcode-tostring/) — то же с ключами `BigDecimal`.
- При естественном порядке `get(null)` выбрасывает `NullPointerException`: `getEntry` проверяет ключ через `Objects.requireNonNull` до сравнения.[^tm-src]

У `TreeMap` нет таблицы, которую нужно увеличивать, и он выделяет один `Entry` на каждую пару;[^tm-src] senior-слой измеряет, сколько это стоит.

### ArrayList: массив, который растёт на половину

`ArrayList` хранит элементы в `elementData`, массиве `Object[]`, и `size`; ёмкость — это длина этого массива.[^al-src-grow] Javadoc обещает только, что ёмкость не меньше размера и растёт автоматически: «Детали политики роста не определены, кроме того, что добавление элемента имеет константную амортизированную стоимость» («The details of the growth policy are not specified beyond the fact that adding an element has constant amortized time cost»).[^al-api] В OpenJDK 17 эта политика находится в `grow`:[^al-src-grow][^arrayssupport-src]

<!-- snippet -->
```java
// OpenJDK 17, java.util.ArrayList
private Object[] grow(int minCapacity) {
    int oldCapacity = elementData.length;
    if (oldCapacity > 0 || elementData != DEFAULTCAPACITY_EMPTY_ELEMENTDATA) {
        int newCapacity = ArraysSupport.newLength(oldCapacity,
                minCapacity - oldCapacity, /* minimum growth */
                oldCapacity >> 1           /* preferred growth */);
        return elementData = Arrays.copyOf(elementData, newCapacity);
    } else {
        return elementData = new Object[Math.max(DEFAULT_CAPACITY, minCapacity)];
    }
}
```

`ArraysSupport.newLength` возвращает старую длину плюс большую из двух величин роста, поэтому заполненный список растёт на половину своей ёмкости (`oldCapacity >> 1`) и на большую величину, когда одному вызову нужно больше места. Результат ограничивается мягким максимумом `Integer.MAX_VALUE - 8`, если только минимальный рост не требует большего.[^arrayssupport-src] `Arrays.copyOf` выделяет новый массив и копирует в него элементы. Список, созданный через `new ArrayList<>()`, начинается с общего пустого массива и выделяет 10 ячеек при первом `add`, хотя Javadoc описывает его как «пустой список с начальной ёмкостью десять» («an empty list with an initial capacity of ten»).[^al-src-grow][^al-api-ctor]

Эта программа записывает ёмкость, пока добавляет миллион элементов, и считает, сколько элементов скопировали увеличения массива:

```java title="Growth.java"
import java.lang.reflect.Field;
import java.util.ArrayList;

// Run with: java --add-opens java.base/java.util=ALL-UNNAMED Growth.java
public class Growth {
    static final Field DATA;
    static {
        try {
            DATA = ArrayList.class.getDeclaredField("elementData");  // internal field, OpenJDK only
            DATA.setAccessible(true);
        } catch (ReflectiveOperationException e) {
            throw new ExceptionInInitializerError(e);
        }
    }

    static int capacity(ArrayList<?> list) throws IllegalAccessException {
        return ((Object[]) DATA.get(list)).length;
    }

    public static void main(String[] args) throws Exception {
        ArrayList<Long> amounts = new ArrayList<>();
        StringBuilder steps = new StringBuilder("capacity: " + capacity(amounts));
        long copied = 0;
        int grows = 0;
        for (int i = 0; i < 1_000_000; i++) {
            int before = capacity(amounts);
            amounts.add((long) i);
            int after = capacity(amounts);
            if (after != before) {
                grows++;
                copied += before;                           // grow() copies the old array
                if (grows <= 8) steps.append(" -> ").append(after);
            }
        }
        System.out.println(steps + " -> ...");
        System.out.println("1,000,000 adds: " + grows + " grows, " + copied
                + " element copies, final capacity " + capacity(amounts));
        amounts.trimToSize();
        System.out.println("after trimToSize: capacity " + capacity(amounts));
    }
}
```

Вывод на JDK 17:

```text
capacity: 0 -> 10 -> 15 -> 22 -> 33 -> 49 -> 73 -> 109 -> 163 -> ...
1,000,000 adds: 30 grows, 2430972 element copies, final capacity 1215487
after trimToSize: capacity 1000000
```

Что она показывает:

- **Амортизированное константное время.** Миллион добавлений вызвал 30 увеличений, которые в сумме скопировали около 2,4 миллиона элементов, примерно 2,4 копии на добавленный элемент. Каждое увеличение дорогое, но по мере роста списка они становятся реже — это и значит «амортизированное константное время»: добавление n элементов занимает O(n) времени.[^al-api]
- **Запас.** После последнего увеличения в массиве было 1 215 487 ячеек на 1 000 000 элементов. `trimToSize()` копирует элементы в массив ровно из `size` ячеек.[^al-src-grow][^al-api-trim]
- **Задание размера.** `new ArrayList<>(n)` сразу выделяет `n` ячеек, а `ensureCapacity(n)` перед массовой загрузкой увеличивает массив хотя бы до `n`; Javadoc говорит, что это «может уменьшить объём постепенных перевыделений» («may reduce the amount of incremental reallocation»).[^al-api][^al-src-grow]

Добавление в конец — дешёвый случай. `add(index, e)` сдвигает элемент на этой позиции и все элементы после него на одну ячейку вправо, а `remove(index)` сдвигает следующие элементы влево; оба — это `System.arraycopy` элементов после индекса.[^al-api-add][^al-api-remove][^al-src-grow] Поэтому вставка или удаление на позиции 0 в списке из n элементов перемещает n элементов, а удаление элементов по одному из начала большого списка перемещает в сумме около n²/2 элементов. Удаление последнего элемента ничего не перемещает. Когда цикл должен удалить много элементов, `removeIf` делает это за один проход; в OpenJDK 17 он уплотняет массив одним проходом вместо одного `arraycopy` на каждый удалённый элемент.[^al-src-grow]

### Как предсказать порядок обхода

Зная структуры, можно предсказать каждый порядок и сказать, какие предсказания гарантированы:

| Класс | Порядок обхода | Гарантирован? |
|-------|----------------|---------------|
| `TreeMap`, `TreeSet` | отсортированный по `compareTo` или компаратору | да[^tm-api] |
| `LinkedHashMap`, `LinkedHashSet` | порядок вставки (или порядок доступа у `LinkedHashMap` с порядком доступа) | да[^lhm-api][^lhs-api] |
| `HashMap`, `HashSet` | корзина за корзиной от ячейки 0, каждая цепочка в том порядке, в каком были связаны её узлы | нет: деталь реализации OpenJDK, которая меняется с ёмкостью, увеличениями таблицы и версией JDK[^hm-api][^hm-src-iterator][^jep180] |
| `Set.of` (три и более элементов), `Map.of` (две и более пары) | от ячейки, выбранной при запуске JVM, в направлении, выбранном при запуске | нет: не определён, а на JDK 17 разный при каждом запуске JVM[^set-unmodifiable][^map-unmodifiable][^ic-src] |

```java title="PredictOrder.java"
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;

public class PredictOrder {
    public static void main(String[] args) {
        List<Integer> ids = List.of(2, 33, 17, 1);            // insertion order
        Map<Integer, String> hash = new HashMap<>();
        Map<Integer, String> linked = new LinkedHashMap<>();
        Map<Integer, String> tree = new TreeMap<>();
        for (int id : ids) {
            hash.put(id, "acc" + id);
            linked.put(id, "acc" + id);
            tree.put(id, "acc" + id);
        }
        System.out.println("HashMap       " + hash.keySet());
        System.out.println("HashSet       " + new HashSet<>(ids));
        System.out.println("LinkedHashMap " + linked.keySet());
        System.out.println("TreeMap       " + tree.keySet());

        Map<Integer, String> presized = new HashMap<>(64);   // same keys, more buckets
        for (int id : ids) presized.put(id, "acc" + id);
        System.out.println("HashMap(64)   " + presized.keySet());
    }
}
```

Вывод на JDK 17:

```text
HashMap       [33, 17, 1, 2]
HashSet       [33, 17, 1, 2]
LinkedHashMap [2, 33, 17, 1]
TreeMap       [1, 2, 17, 33]
HashMap(64)   [1, 2, 17, 33]
```

Выведите это из структур: при 16 корзинах 33, 17 и 1 попадают в корзину 1 и образуют цепочку в порядке вставки, а 2 — в корзину 2, поэтому `HashMap` печатает `[33, 17, 1, 2]`.[^integer-hashcode][^hm-src-putval][^hm-src-iterator] `HashSet` хранит те же ключи в таблице того же вида.[^hs-src] При 64 корзинах у каждого ключа своя корзина, равная его значению, и отображение случайно печатает ключи отсортированными. Это совпадение для небольших ключей `Integer`, а не свойство `HashMap`: в меньшей таблице те же ключи напечатались в другом порядке.

`Set.of` с тремя и более элементами хранит их в массиве вдвое длиннее числа элементов, на позиции, вычисленной из `hashCode()`. Его итератор начинает с индекса, вычисленного из «соли» (salt), выбранной при запуске JVM, и проходит массив вперёд или назад в зависимости от соли; комментарий в исходном коде говорит, что соль меняется, чтобы «порядок обхода различался между запусками JVM» («iteration order will vary between JVM runs»). `Map.of` с двумя и более парами использует ту же соль для своего итератора.[^ic-src] Урок [Коллекции: List, Set, Map и Queue](../../03-core-apis/collections/) показывает два запуска, печатающих разный порядок.

## Senior: внутреннее устройство в продакшене

### Гарантия или деталь реализации?

На собеседованиях и в код-ревью смешивают два вида утверждений: что определяет API Java SE и что делает OpenJDK. Контрактом является только первый вид; второй может меняться между релизами, как показывает JEP 180 ниже.

| Тема | Определено API Java SE | Деталь реализации OpenJDK 17 |
|------|------------------------|------------------------------|
| Рост `ArrayList` | ёмкость ≥ размера; `add` за амортизированное константное время; политика «не определена» сверх этого[^al-api] | растёт на половину: 10, 15, 22, 33, …[^al-src-grow][^arrayssupport-src] |
| Ёмкость `HashMap` | начальная ёмкость по умолчанию 16 и коэффициент загрузки 0,75; таблица перехешируется примерно в удвоенное число корзин, когда записей больше, чем коэффициент загрузки × ёмкость[^hm-api][^hm-api-ctor] | длина таблицы всегда степень двойки; запрошенная ёмкость округляется вверх[^hm-src-table] |
| Порядок `HashMap` | никаких гарантий; может меняться со временем[^hm-api] | порядок корзин, цепочки в порядке вставки[^hm-src-iterator] |
| Совпадающие ключи | «может использовать порядок сравнения ключей, чтобы разрешать ничьи», когда ключи `Comparable`[^hm-api] | корзины-деревья при 8 узлах и 64 корзинах, обратно в списки при 6[^hm-src-treeify] |
| Порядок `Set.of` | не определён и может меняться[^set-unmodifiable] | с солью, разный при каждом запуске JVM[^ic-src] |
| `TreeMap` | красно-чёрное дерево; гарантированный log(n) для `containsKey`, `get`, `put`, `remove`[^tm-api] | повороты и перекрашивание в `fixAfterInsertion` и `fixAfterDeletion`[^tm-src] |

Реализация уже менялась под существующим кодом. JEP 180, вошедший в Java 8, ввёл корзины-деревья в `HashMap` и `LinkedHashMap`, заявил, что «будут изменены только реализации» («only the implementations will be changed»), и предупредил, что это «вероятно, приведёт к изменению порядка обхода класса HashMap» («will likely result in a change to the iteration order of the HashMap class»), что спецификация допускала; порядок `LinkedHashMap` сохранили, а `Hashtable` намеренно не тронули, потому что часть унаследованного кода зависит от его порядка обхода.[^jep180]

Сами хеш-коды не всегда стабильны между запусками. Контракт `Object.hashCode` говорит, что значение «не обязано оставаться одинаковым от одного выполнения приложения к другому» («need not remain consistent from one execution of an application to another»), и `Record.hashCode` говорит то же самое, даже когда хеш-коды компонентов стабильны.[^object-hashcode][^record-hashcode] `Enum.hashCode` в OpenJDK 17 возвращает `super.hashCode()`, хеш-код, унаследованный от `Object`.[^enum-src] Поэтому у `HashMap` с ключами-константами enum (лучше `EnumMap`, см. [Коллекции: List, Set, Map и Queue](../../03-core-apis/collections/)) или с объектами, унаследовавшими `Object.hashCode`, нет причин обходиться в одинаковом порядке в двух запусках. `String.hashCode` задан формулой, поэтому ключи `String` стабильны между запусками, а их коллизии — предсказуемы.[^string-hashcode]

### Hash flooding: совпадающие ключи как атака

В 2003 году Кросби и Уоллах описали атаки типа «отказ в обслуживании» с малым трафиком, которые используют разрыв между средним и худшим случаем структур данных: при тщательно подобранном входе и двоичные деревья, и хеш-таблицы «могут выродиться в связные списки» («can degenerate to linked lists»).[^crosby] В декабре 2011 года бюллетень oCERT 2011-003 сообщил о той же атаке на хеш-таблицы в Java, PHP, Python, Ruby и других, особенно опасной для веб-серверов: множество параметров POST с совпадающими именами может загрузить процессор на 100% на срок до нескольких часов при малых затратах атакующего. В нём Java указана как уязвимая во всех версиях, вместе с Tomcat, Jetty и GlassFish, и отмечено, что условие возникает из-за предсказуемых коллизий в хеш-функциях языков.[^ocert]

Предсказуемые коллизии для `String` построить легко: у `"Aa"` и `"BB"` одинаковый хеш-код, поэтому любая строка из таких двухсимвольных блоков совпадает по хешу с любой другой строкой из того же числа блоков. Эта программа строит 16 384 таких ключа, кладёт их в `HashMap`, как сделал бы наивный разборщик запросов, и запрашивает у JVM гистограмму классов живой кучи (те же данные, что `jcmd <pid> GC.class_histogram`, полученные через MBean `DiagnosticCommand`):[^jcmd][^dcmd]

```java title="Flood.java"
import java.lang.management.ManagementFactory;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import javax.management.ObjectName;

public class Flood {
    public static void main(String[] args) throws Exception {
        List<String> keys = new ArrayList<>(List.of(""));
        for (int block = 0; block < 14; block++) {           // 2^14 strings of 28 chars
            List<String> longer = new ArrayList<>();
            for (String k : keys) { longer.add(k + "Aa"); longer.add(k + "BB"); }
            keys = longer;
        }
        HashSet<Integer> hashes = new HashSet<>();
        for (String k : keys) hashes.add(k.hashCode());
        System.out.println(keys.size() + " keys, " + hashes.size() + " distinct hashCode");

        Map<String, String> params = new HashMap<>();
        for (String k : keys) params.put(k, "x");             // what a naive form parser does

        String histogram = (String) ManagementFactory.getPlatformMBeanServer().invoke(
                new ObjectName("com.sun.management:type=DiagnosticCommand"),
                "gcClassHistogram", new Object[] {null}, new String[] {String[].class.getName()});
        for (String line : histogram.split("\n")) {
            String[] f = line.trim().split("\\s+");          // rank, instances, bytes, class
            if (line.contains("HashMap$TreeNode")) {
                System.out.println("HashMap$TreeNode: " + f[1] + " instances, " + f[2] + " bytes");
            }
        }
    }
}
```

Вывод на JDK 17:

```text
16384 keys, 1 distinct hashCode
HashMap$TreeNode: 16384 instances, 917504 bytes
```

Все 16 384 ключа имеют один хеш-код и поэтому лежат в одной корзине, которую OpenJDK 17 превратил в дерево из 16 384 `TreeNode`, по 56 байт каждый в этом запуске. Поскольку `String` реализует `Comparable<String>`, дерево упорядочено по `compareTo`, и поиск стоит O(log n) сравнений строк вместо просмотра всей корзины: это защита, которую JEP 180 добавил для «любого типа ключа, реализующего Comparable» («any key type that implements Comparable»).[^jep180][^hm-src-notes] Она ограничивает ущерб, но не устраняет его. Каждый поиск и каждая вставка по-прежнему сравнивают 28-символьные строки на пути из 14 или более уровней (log₂ 16 384 = 14). Эшелонированная защита — ограничить, сколько ключей могут создать недоверенные входные данные: например, HTTP-коннектор Tomcat игнорирует параметры запроса сверх `maxParameterCount`.[^tomcat]

### Плохой hashCode в продакшене

Класс ключа, чей `hashCode` использует слишком мало информации, даёт тот же эффект без всякого атакующего: хеш только по валюте ключа платежа, только по коду банка ключа счёта или константа. Отображение по-прежнему возвращает правильные результаты, но каждый поиск попадает в одну из нескольких огромных корзин.[^hm-api] Насколько всё плохо, зависит от того, `Comparable` ли ключи.[^hm-src-notes] Эта программа кладёт в `HashMap` 10 000 ключей с одним хеш-кодом и считает вызовы `equals` и `compareTo` при поиске:

```java title="Collisions.java"
import java.util.HashMap;
import java.util.Map;

public class Collisions {
    static long calls;                                        // equals + compareTo calls

    static class PlainKey {                                   // one hash code, not Comparable
        final String id;
        PlainKey(String id) { this.id = id; }
        @Override public int hashCode() { return 7; }
        @Override public boolean equals(Object o) {
            calls++;
            return o instanceof PlainKey k && k.id.equals(id);
        }
    }

    static final class SortableKey extends PlainKey implements Comparable<SortableKey> {
        SortableKey(String id) { super(id); }
        @Override public int compareTo(SortableKey o) { calls++; return id.compareTo(o.id); }
    }

    public static void main(String[] args) {
        int n = 10_000;
        for (boolean sortable : new boolean[] {false, true}) {
            Map<PlainKey, Long> map = new HashMap<>();
            for (int i = 0; i < n; i++) {
                String id = "TX" + (100_000 + i);
                map.put(sortable ? new SortableKey(id) : new PlainKey(id), 1L);
            }
            calls = 0;
            for (int i = 0; i < n; i++) {                     // look up with new, equal keys
                String id = "TX" + (100_000 + i);
                map.get(sortable ? new SortableKey(id) : new PlainKey(id));
            }
            System.out.println((sortable ? "Comparable keys: " : "plain keys:      ")
                    + calls / n + " calls per get");
        }
    }
}
```

Вывод на JDK 17 (три запуска, каждый раз одинаковый вывод):

```text
plain keys:      5001 calls per get
Comparable keys: 25 calls per get
```

В обоих отображениях есть корзина-дерево. С простыми ключами по дереву нельзя искать по ключу, поэтому поиск в среднем сравнивал половину из 10 000 ключей: хеш-отображение, которое ведёт себя как список. С ключами `Comparable` поиск занимал около 25 вызовов — по одному `equals` и одному `compareTo` на каждом уровне дерева.[^hm-src-treenode][^hm-src-notes] Комментарий в исходном коде прямо говорит о случае несравнимых ключей: деревья тогда «могут тратить примерно вдвое больше времени и памяти» («may waste about a factor of two in time and space») по сравнению с отсутствием мер предосторожности, и с этой ценой мирятся, потому что такие сценарии и так медленные.[^hm-src-notes]

Как это проявляется и как это подтвердить:

- **Симптомы.** Задержка, растущая вместе с размером одного отображения, и время процессора в `HashMap.getNode`, `HashMap$TreeNode.find` и `equals` вашего ключа в профилировщике: это методы, через которые проходит поиск.[^hm-src-getnode][^hm-src-treenode] Отображение возвращает правильные результаты, поэтому ошибка в лог не попадает.
- **Гистограмма кучи.** `jcmd <pid> GC.class_histogram` перечисляет живые экземпляры по классам (недостижимые объекты не учитываются, если не передать `-all`).[^jcmd] При хорошо распределённых хеш-кодах корзины-деревья редки,[^hm-src-notes] поэтому тысячи экземпляров `java.util.HashMap$TreeNode`, как в `Flood` выше, указывают на совпадающие ключи. Гистограмма не говорит, какому отображению они принадлежат; это показывает дамп кучи. Оба инструмента разобраны в уроке [Профилирование](../../09-jvm/profiling/).
- **Тест на ключ.** Посчитайте число различных хеш-кодов на реалистичной выборке ключей: для 10 000 различных ключей ожидается около 10 000. Несколько штук означает, что `hashCode` игнорирует большую часть полей, которые использует `equals`. Контракт `hashCode` не требует различных значений для неравных объектов, но отмечает, что они «могут улучшить производительность хеш-таблиц» («may improve the performance of hash tables»).[^object-hashcode]
- **Исправление.** Вычисляйте `hashCode` из всех полей, которые сравнивает `equals`, или сделайте ключ record-классом, чей сгенерированный `hashCode` объединяет хеши всех компонентов.[^record-hashcode] Как это сделать, показывает урок [equals(), hashCode() и toString()](../../02-oop/equals-hashcode-tostring/). Реализация `Comparable<C>` в классе ключа — полезная вторая линия защиты, потому что она позволяет корзинам-деревьям работать.[^hm-src-notes]

### Сколько запись отображения стоит по памяти

Каждая пара в `HashMap` — отдельный объект-узел, а таблица — дополнительный массив ссылок. Эта программа измеряет живые байты классов отображений по гистограмме классов до и после заполнения отображения миллионом пар; ключи и значения `Long` существуют ещё до первой гистограммы, поэтому учитываются только собственные структуры отображения:[^jcmd][^dcmd]

```java title="EntryCost.java"
import java.lang.management.ManagementFactory;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;
import java.util.function.Supplier;
import javax.management.ObjectName;

public class EntryCost {
    static final int N = 1_000_000;
    static final Long[] KEYS = new Long[N];                    // created before measuring
    static Object keep;

    // Live instances and bytes of the map classes, from a GC.class_histogram
    static List<String[]> histogram() throws Exception {
        String text = (String) ManagementFactory.getPlatformMBeanServer().invoke(
                new ObjectName("com.sun.management:type=DiagnosticCommand"),
                "gcClassHistogram", new Object[] {null}, new String[] {String[].class.getName()});
        List<String[]> rows = new ArrayList<>();
        for (String line : text.split("\n")) {
            String[] f = line.trim().split("\\s+");            // rank, instances, bytes, class
            if (f.length >= 4 && f[3].matches(".*java\\.util\\.(HashMap|LinkedHashMap|TreeMap)\\b.*")) {
                String name = f[3].startsWith("[L") ? f[3].substring(2, f[3].length() - 1) + "[]" : f[3];
                rows.add(new String[] {name.replace("java.util.", ""), f[1], f[2]});
            }
        }
        return rows;
    }

    static long[] find(List<String[]> rows, String name) {
        for (String[] r : rows) if (r[0].equals(name)) return new long[] {Long.parseLong(r[1]), Long.parseLong(r[2])};
        return new long[2];
    }

    static void measure(String label, Supplier<Map<Long, Long>> factory) throws Exception {
        List<String[]> before = histogram();
        Map<Long, Long> map = factory.get();
        for (Long k : KEYS) map.put(k, k);                     // the key is also the value
        keep = map;
        long total = 0;
        StringBuilder parts = new StringBuilder();
        for (String[] row : histogram()) {
            long[] old = find(before, row[0]);
            long count = Long.parseLong(row[1]) - old[0], bytes = Long.parseLong(row[2]) - old[1];
            if (bytes < 1_000) continue;                       // the map object itself
            total += bytes;
            parts.append(String.format(Locale.ROOT, "%n    %,9d x %,9d bytes  %s", count, bytes / count, row[0]));
        }
        System.out.printf(Locale.ROOT, "%s: %.1f bytes per entry%s%n", label, total / (double) N, parts);
        keep = null;
    }

    public static void main(String[] args) throws Exception {
        for (int i = 0; i < N; i++) KEYS[i] = 1_000_000L + i;
        measure("HashMap", HashMap::new);
        measure("LinkedHashMap", LinkedHashMap::new);
        measure("TreeMap", TreeMap::new);
    }
}
```

Вывод на JDK 17 в трёх запусках (64-битный HotSpot, настройки по умолчанию: G1, сжатые ссылки, максимальная куча по умолчанию около 3,8 ГиБ; при других размерах кучи и других JVM числа другие):

```text
HashMap: 40.4 bytes per entry
    1,000,000 x        32 bytes  HashMap$Node
            1 x 8,388,624 bytes  HashMap$Node[]
LinkedHashMap: 48.4 bytes per entry
    1,000,000 x        40 bytes  LinkedHashMap$Entry
            1 x 8,388,624 bytes  HashMap$Node[]
TreeMap: 40.0 bytes per entry
    1,000,000 x        40 bytes  TreeMap$Entry
```

Что говорят числа, измеренные в этой конфигурации:

- Узел `HashMap` занял 32 байта, а таблица из 2 097 152 ячеек (первая степень двойки, у которой 0,75 больше миллиона)[^hm-src-resize] добавила около 8,4 байта на запись. Записи `LinkedHashMap` несут две дополнительные ссылки и заняли 40 байт. У `TreeMap` нет таблицы, но его запись хранит три ссылки и цвет и тоже заняла 40 байт. Размер объекта зависит от его заголовка и от того, сжаты ли ссылки; это объясняет урок [Память JVM](../../09-jvm/memory-areas/).
- Это собственные затраты отображения. Ключи и значения добавляются сверху: `Long` — отдельный объект, и урок [Массивы](../../01-basics/arrays/) измерил около 24 байт на упакованное значение.
- `TreeNode` корзины-дерева занял 56 байт в запуске `Flood`, что согласуется с комментарием в исходном коде о том, что узлы дерева примерно вдвое больше обычных.[^hm-src-notes]

### Два случая из финтеха: индекс счетов и отображение для сверки

**Индекс счетов в памяти.** Платёжный сервис держит `Map<AccountId, Account>` на 5 миллионов счетов, чтобы авторизовать платежи без обращения к базе данных.

- Задайте размер один раз: при коэффициенте загрузки по умолчанию ёмкость больше 5 000 000 / 0,75 означает, что при загрузке не будет ни одного перехеширования, а OpenJDK округлит её вверх до 2^23 = 8 388 608 корзин.[^hm-api][^hm-src-table] Без задания размера отображение удвоило бы таблицу около 19 раз на пути от 16 корзин, и каждое удвоение переносит каждый узел.[^hm-src-resize]
- Оцените память по измерению выше: около 40 байт структуры `HashMap` на запись — это примерно 200 МБ ещё до учёта первого ключа или объекта `Account`. Если памяти мало, в план ёмкости нужно закладывать именно это число, а не только объекты `Account`.
- Сделайте `AccountId` record-классом или дайте ему `hashCode` по всем полям, чтобы индекс не мог выродиться в несколько корзин-деревьев. Если индекс читают и обновляют несколько потоков, `HashMap` — неподходящий класс: урок [Конкурентные коллекции и атомики](../../08-concurrency/concurrent-collections/) разбирает `ConcurrentHashMap`, который тоже использует корзины-деревья.[^jep180]

**Отображение для пакетной сверки.** Задача конца дня сопоставляет 2 миллиона строк банковской выписки с записями главной книги по номеру транзакции: она загружает одну сторону в `HashMap<String, LedgerEntry>`, затем для каждой строки выписки вызывает `remove(reference)`; то, что осталось в отображении в конце, не сопоставлено.

- `remove` опустошает корзины, но никогда не уменьшает таблицу, потому что `resize()` только увеличивает её.[^hm-src-resize] Если задача сохраняет отображение для дальнейшего использования, копирование остатка в новое отображение освобождает большую таблицу.
- Номера транзакций приходят из внешней системы. Если атакующий или ошибка может сделать многие из них совпадающими по хешу, ключи `String` защищены корзинами-деревьями (они `Comparable`), а собственный класс ключа, не реализующий `Comparable`, — нет.[^hm-src-notes]
- Отчёт не должен перечислять несопоставленные записи в порядке `HashMap`: этот порядок зависит от ёмкости, которая зависит от того, сколько записей было загружено. Отсортируйте остаток или соберите его в `TreeMap` перед записью отчёта.[^hm-api][^tm-api]

То же рассуждение относится к большим спискам: `ArrayList` из 10 миллионов элементов, который растёт по одному элементу, на время копирования в `grow` одновременно держит и старый массив, и новый, в 1,5 раза больший.[^al-src-grow] `new ArrayList<>(expectedSize)` избегает и копий, и этого пика.

### Ошибки порядка после увеличения таблицы, задания размера или обновления JDK

Урок [Коллекции: List, Set, Map и Queue](../../03-core-apis/collections/) показывает симптомы: тесты, сравнивающие `toString()` с фиксированной строкой, и JSON-ответы, у которых порядок полей меняется после деплоя. Механизм выше объясняет причины, и это не только обновления JDK:

- **Задание размера.** В `PredictOrder` те же четыре ключа напечатались как `[33, 17, 1, 2]` в отображении по умолчанию и как `[1, 2, 17, 33]` в `new HashMap<>(64)`. Исправление производительности, добавившее начальную ёмкость, может изменить порядок вывода API.
- **Объём данных.** Увеличение таблицы переносит узлы между корзинами (`ResizeOrder`), поэтому порядок тех же ключей зависит от того, сколько других ключей прошло через отображение, а в продакшене это не так, как в тесте.
- **JDK и тип ключа.** JEP 180 изменил порядок `HashMap` в Java 8;[^jep180] порядок `Set.of` и `Map.of` на JDK 17 меняется при каждом запуске;[^ic-src] ключи с хеш-кодами на основе идентичности, например константы enum, могут хешироваться по-разному при каждом запуске.[^object-hashcode][^enum-src]

Какой бы ни была причина, решение одно: если от порядка что-то зависит, используйте структуру, которая его определяет (`LinkedHashMap`, `TreeMap` или сортировку перед выводом), а в тестах сравнивайте коллекции через `equals`.

## Частые ошибки и заблуждения

- **«`HashMap.get` всегда O(1)».** Он работает за константное время, только если хеш-функция правильно распределяет ключи по корзинам.[^hm-api] При совпадающих хеш-кодах поиск стоит O(log n) для ключей `Comparable` и может просматривать всю корзину для других (`Collisions`).[^hm-src-notes]
- **«Корзины-деревья в Java 8 сделали плохие хеш-коды безвредными».** Они помогают, только когда совпадающие ключи имеют разные хеши или являются `Comparable`; для остальных ключей исходный код допускает примерно вдвое большую стоимость, чем без мер предосторожности.[^hm-src-notes] Исправьте `hashCode`.
- **«Корзина становится деревом, как только в ней 8 записей».** Преобразование происходит, когда ключ добавляется в корзину, где уже 8 узлов, и только если в таблице не меньше 64 корзин; в меньшей таблице `treeifyBin` вместо этого удваивает таблицу (`Treeify`).[^hm-src-treeify]
- **«У `new HashMap<>(100)` 100 корзин».** OpenJDK округляет ёмкость вверх до степени двойки, здесь до 128, и выделяет таблицу только при первом `put`.[^hm-src-table]
- **«`ArrayList` удваивает ёмкость».** Это вообще не определено, а OpenJDK 17 увеличивает её на половину: 10, 15, 22, 33.[^al-api][^al-src-grow] Код должен полагаться только на амортизированное константное время.
- **«Удаление из `HashMap` освобождает его память».** Оно освобождает узлы, но таблица никогда не уменьшается.[^hm-src-resize]
- **«Мой `HashMap` обходится в отсортированном порядке».** Небольшие ключи `Integer` в достаточно большой таблице получают каждый корзину, равную своему значению, и случайно печатаются отсортированными (`PredictOrder`); другие ключи или меньшая таблица дают другой порядок.[^integer-hashcode][^hm-api]
- **«Порядок обхода `HashMap` случайный».** Он не определён, но в OpenJDK детерминирован: корзина за корзиной, цепочки в том порядке, в каком были связаны их узлы. Он меняется, когда меняются ёмкость, данные или JDK, поэтому тесты, которые от него зависят, проходят месяцами, а потом падают.[^hm-src-iterator][^jep180]
- **«`TreeMap` использует `hashCode` и `equals`, как `HashMap`».** Он использует только `compareTo` или компаратор, поэтому ключи, которые при сравнении дают 0, — один и тот же ключ.[^tm-api][^tm-src]
- **«`LinkedHashMap` хранит записи в том порядке, в каком я последний раз их `put`».** Повторная вставка существующего ключа не перемещает его в порядке вставки; только отображение с порядком доступа перемещает записи при `put` и `get`.[^lhm-api]

## На собеседовании

### Junior

- Почему `get(i)` быстрый у `ArrayList` и медленный у `LinkedList`?
- Что такое корзина в `HashMap`? Зачем ключам `hashCode` и `equals`?
- Почему `TreeMap.get` медленнее, чем `HashMap.get`, и когда вы всё же выберете `TreeMap`?

### Middle

- Как работает `HashMap`? Пройдите по шагам `put` и `get`.
- Что происходит при коллизии? Что изменилось в Java 8?
- Почему ёмкость `HashMap` — степень двойки, и зачем он применяет XOR старших бит хеша к младшим?
- Когда `HashMap` увеличивает таблицу и что происходит с записями?
- Как растёт `ArrayList` и сколько стоит `add` в конец и в середину?
- В каком порядке этот `HashMap` (или `HashSet`, `LinkedHashMap`, `TreeMap`) напечатает ключи, и на какой из этих порядков можно полагаться?

### Senior

- Задержка сервиса растёт вместе с размером отображения в памяти, а профилировщик показывает `HashMap$TreeNode.find`. Что происходит, как это подтвердить и как исправить?
- Что такое hash flooding? Как `HashMap` ограничивает его влияние и что ещё вы сделаете на границе сервиса?
- Оцените кучу, нужную для индекса из 5 миллионов счетов в `HashMap`, и скажите, как вы зададите его размер.
- Snapshot-тест JSON-ответа сломался после того, как коллега добавил начальную ёмкость в `HashMap`. Объясните почему и как сделать порядок вывода стабильным.
- Какие факты о `HashMap` и `ArrayList` гарантированы спецификацией, а какие являются деталями OpenJDK?

## Проверьте себя

### Junior

- [ ] Я могу объяснить, почему получение по индексу в `ArrayList` и по ключу в `HashMap` или `TreeMap` не просматривает все элементы

### Middle

- [ ] Я могу объяснить, как `HashMap` хранит и находит записи: перемешивание хеша, корзины, увеличение таблицы и корзины-деревья
- [ ] Я могу объяснить, как растёт `ArrayList` и сколько стоят добавление и удаление элементов
- [ ] Я могу предсказать порядок обхода `HashMap`, `HashSet`, `LinkedHashMap`, `TreeMap` и `Set.of` и сказать, какой порядок гарантирован

### Senior

- [ ] Я могу отличить задокументированные гарантии от деталей реализации OpenJDK и не делать код и тесты зависимыми от этих деталей
- [ ] Я могу диагностировать `HashMap`, замедленный совпадающими хеш-кодами, и исправить ключ или входные данные
- [ ] Я могу оценить память большого индекса в памяти и заранее задать размер его отображения или списка

## Что почитать дальше

- [`HashMap.java` в OpenJDK 17](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java): комментарий «Implementation notes» в начале класса словами авторов объясняет корзины-деревья, пороги и перемешивание хеша.
- [JEP 180: Handle Frequent HashMap Collisions with Balanced Trees](https://openjdk.org/jeps/180): зачем добавили корзины-деревья и что это изменило.
- [`ArrayList.java`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ArrayList.java) и [`ArraysSupport.java`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/jdk/internal/util/ArraysSupport.java): политика роста.
- [`TreeMap` (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html) и [`LinkedHashMap` (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html): что гарантировано насчёт порядка и стоимости.
- [Crosby and Wallach, Denial of Service via Algorithmic Complexity Attacks (2003)](https://www.usenix.org/conference/12th-usenix-security-symposium/denial-service-algorithmic-complexity-attacks): исходная статья о hash flooding.

[^hm-api]: [HashMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)
[^hm-api-ctor]: [HashMap() constructor (Java SE 21 API): default initial capacity (16) and load factor (0.75)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html#%3Cinit%3E())
[^hm-src-notes]: [OpenJDK jdk17u, `HashMap.java`: "Implementation notes" comment](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-hash]: [OpenJDK jdk17u, `HashMap.java`: `hash(Object)` and its comment](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-table]: [OpenJDK jdk17u, `HashMap.java`: fields `table`, `size`, `threshold`; `tableSizeFor`; the `HashMap(int, float)` constructor](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-node]: [OpenJDK jdk17u, `HashMap.java`: class `Node` (fields `hash`, `key`, `value`, `next`)](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-getnode]: [OpenJDK jdk17u, `HashMap.java`: `getNode(Object)`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-putval]: [OpenJDK jdk17u, `HashMap.java`: `putVal`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-resize]: [OpenJDK jdk17u, `HashMap.java`: `resize()`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-treeify]: [OpenJDK jdk17u, `HashMap.java`: `TREEIFY_THRESHOLD`, `UNTREEIFY_THRESHOLD`, `MIN_TREEIFY_CAPACITY`, `treeifyBin`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-treenode]: [OpenJDK jdk17u, `HashMap.java`: `TreeNode.find`, `tieBreakOrder`, `removeTreeNode`, `split`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hm-src-iterator]: [OpenJDK jdk17u, `HashMap.java`: `HashIterator`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^jdk21u]: [OpenJDK jdk21u: `HashMap.java`](https://github.com/openjdk/jdk21u/blob/master/src/java.base/share/classes/java/util/HashMap.java), [`ArrayList.java`](https://github.com/openjdk/jdk21u/blob/master/src/java.base/share/classes/java/util/ArrayList.java), [`ArraysSupport.java`](https://github.com/openjdk/jdk21u/blob/master/src/java.base/share/classes/jdk/internal/util/ArraysSupport.java)
[^hs-api]: [HashSet (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html)
[^hs-src]: [OpenJDK jdk17u, `HashSet.java`: field `map`, `PRESENT`, `add`, the package-private `HashSet(int, float, boolean)` constructor](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashSet.java)
[^lhs-api]: [LinkedHashSet (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashSet.html)
[^lhm-api]: [LinkedHashMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html)
[^lhm-src]: [OpenJDK jdk17u, `LinkedHashMap.java`: class `Entry`, fields `head`, `tail`, `accessOrder`; `linkNodeLast`, `afterNodeAccess`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/LinkedHashMap.java)
[^tm-api]: [TreeMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html)
[^tm-src]: [OpenJDK jdk17u, `TreeMap.java`: class `Entry`, `getEntry`, `fixAfterInsertion`, `fixAfterDeletion`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/TreeMap.java)
[^al-api]: [ArrayList (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html)
[^al-api-ctor]: [ArrayList() constructor (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html#%3Cinit%3E())
[^al-api-trim]: [ArrayList.trimToSize (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html#trimToSize())
[^al-api-add]: [ArrayList.add(int, E) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html#add(int,E))
[^al-api-remove]: [ArrayList.remove(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html#remove(int))
[^al-src-grow]: [OpenJDK jdk17u, `ArrayList.java`: `elementData`, `DEFAULT_CAPACITY`, the constructors, `grow`, `add`, `add(int, E)`, `fastRemove`, `removeIf`, `ensureCapacity`, `trimToSize`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ArrayList.java)
[^arrayssupport-src]: [OpenJDK jdk17u, `ArraysSupport.java`: `newLength`, `hugeLength`, `SOFT_MAX_ARRAY_LENGTH`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/jdk/internal/util/ArraysSupport.java)
[^set-unmodifiable]: [Set (Java SE 21 API): Unmodifiable Sets](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Set.html#unmodifiable)
[^map-unmodifiable]: [Map (Java SE 21 API): Unmodifiable Maps](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#unmodifiable)
[^ic-src]: [OpenJDK jdk17u, `ImmutableCollections.java`: `SALT32L`, `REVERSE`, `EXPAND_FACTOR`, `SetN.probe`, `SetNIterator`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ImmutableCollections.java)
[^object-hashcode]: [Object.hashCode (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#hashCode())
[^record-hashcode]: [Record.hashCode (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#hashCode())
[^string-hashcode]: [String.hashCode (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#hashCode())
[^integer-hashcode]: [Integer.hashCode (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#hashCode())
[^enum-src]: [OpenJDK jdk17u, `Enum.java`: `hashCode()` returns `super.hashCode()`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/Enum.java)
[^jep180]: [JEP 180: Handle Frequent HashMap Collisions with Balanced Trees (delivered in Java 8): Motivation, Description, Risks and Assumptions](https://openjdk.org/jeps/180)
[^jcmd]: [JDK 21 Tool Specifications: jcmd, `GC.class_histogram`](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html)
[^dcmd]: [com.sun.management.DiagnosticCommandMBean (Java SE 21 API): operation names](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/DiagnosticCommandMBean.html)
[^crosby]: [Crosby and Wallach, "Denial of Service via Algorithmic Complexity Attacks", 12th USENIX Security Symposium, 2003: abstract](https://www.usenix.org/conference/12th-usenix-security-symposium/denial-service-algorithmic-complexity-attacks)
[^ocert]: [oCERT-2011-003: multiple implementations denial-of-service via hash algorithm collision](https://ocert.org/advisories/ocert-2011-003.html)
[^tomcat]: [Apache Tomcat 10.1 Configuration Reference: The HTTP Connector, `maxParameterCount`](https://tomcat.apache.org/tomcat-10.1-doc/config/http.html)
