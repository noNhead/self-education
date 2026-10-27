---
id: java.basics.arrays
lang: ru
title: "Массивы"
outcomes:
  junior:
    - "Создавать, обходить и копировать массивы, объяснять значения по умолчанию и ArrayIndexOutOfBoundsException"
    - "Сортировать, искать, сравнивать и печатать массивы с помощью java.util.Arrays"
  middle:
    - "Объяснять многомерные и зубчатые массивы, поверхностные копии и то, почему equals и hashCode массива сравнивают идентичность"
    - "Предсказывать ArrayStoreException из-за ковариантности массивов и ловушки Arrays.asList"
    - "Выбирать между массивом и List"
  senior:
    - "Оценивать расход памяти на массивы примитивов, массивы ссылок и списки упакованных значений и находить большие массивы в гистограмме кучи"
    - "Диагностировать сбои с массивами в продакшене: огромные или переполненные размеры, humongous-выделения в G1 и небезопасное разделение между потоками"
    - "Защищать внутренние массивы защитными копиями и очищать чувствительные данные после использования"
translation_of: README.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-26
  checked_by: [verify-content]
---

# Массивы

> **Почему это важно:** массивы — самый низкоуровневый контейнер в Java: `main` получает массив, `ArrayList` и `String` хранят свои данные в массиве, как и любой байтовый буфер, пакет сумм или матрица курсов.[^java-tool-main][^arraylist][^compact-strings] Junior-разработчик пользуется ими каждый день, и на собеседовании его спрашивают о границах, копировании и утилитах `Arrays`. Middle-разработчику нужно знать, почему `equals` у массивов сравнивает идентичность, почему `Arrays.asList` отказывается выполнять `add` и когда массив лучше `List`. Senior-инженер встречает массивы в гистограммах кучи, в журналах G1 о humongous-выделениях и в ревью безопасности изменяемого состояния.

## TL;DR

- Массив — это объект с фиксированным числом компонентов одного типа, пронумерованных от 0 до `length - 1`. Длина задаётся при создании и никогда не меняется; компоненты начинаются со значений по умолчанию (`0`, `false`, `null`).[^jls-10][^jls-10-2][^jls-4-12-5]
- Каждое обращение проверяется во время выполнения: неверный индекс выбрасывает `ArrayIndexOutOfBoundsException`, отрицательный размер — `NegativeArraySizeException`.[^jls-10-4][^jls-15-10-2]
- `=` копирует ссылку, а не массив. `clone()`, `Arrays.copyOf` и `System.arraycopy` копируют компоненты, и все они делают **поверхностную** копию: в двумерном массиве строки общие.[^jls-10-7][^arrays-copyof][^system-arraycopy]
- Массивы наследуют `equals`, `hashCode` и `toString` от `Object`, поэтому сравниваются и хешируются по идентичности; используйте `Arrays.equals`, `Arrays.deepEquals`, `Arrays.hashCode` и `Arrays.toString`.[^jls-10-7][^object-equals][^arrays-equals]
- Массивы ковариантны: `String[]` можно присвоить переменной `Object[]`, а запись значения неподходящего типа обнаруживается только во время выполнения, через `ArrayStoreException`. Обобщённые типы (generics), напротив, проверяются во время компиляции.[^jls-4-10-3][^jls-10-5]
- В 64-битной HotSpot JDK 17 с настройками по умолчанию массив — это 16-байтовый заголовок плюс компоненты, `boolean` занимает байт на элемент, а каждая строка двумерного массива — отдельный объект. Большие массивы могут становиться humongous-объектами G1.[^arrayoop][^jvms-2-3-4][^g1-humongous]

## Junior: создание, использование и копирование массивов

### Что такое массив

Массив (array) — это объект, который содержит некоторое число переменных, его **компонентов** (components), все одного типа — **типа компонентов** (component type). Если у массива *n* компонентов, *n* — его **длина**, а компоненты пронумерованы от 0 до *n* − 1. Массив может быть пустым (длина 0). Массивы создаются во время выполнения, и их можно присвоить переменной типа `Object`.[^jls-10]

Из спецификации следуют три факта:

- Переменная типа массива хранит **ссылку** на массив. Объявление `long[] amounts;` создаёт только переменную, а не массив.[^jls-10-2]
- **Длина фиксирована.** После создания массива его длина никогда не меняется. Чтобы получить более длинный массив, нужно создать новый и скопировать данные.[^jls-10-2] Длина доступна как `final`-поле `length`.[^jls-10-3]
- **Компоненты начинаются со значений по умолчанию**, как поля: `0` для числовых типов, `false` для `boolean`, `'\u0000'` для `char` и `null` для ссылочных типов.[^jls-4-12-5]

```java title="Basics.java"
import java.util.Arrays;

public class Basics {
    public static void main(String[] args) {
        long[] amounts = new long[3];              // three components, all 0
        boolean[] flags = new boolean[2];          // false, false
        String[] currencies = new String[2];       // null, null
        int[] limits = {100, 250, 500};            // array initializer

        amounts[0] = 1_250;
        amounts[2] = amounts[0] * 2;
        System.out.println(amounts.length + " " + limits.length);
        System.out.println(Arrays.toString(amounts));
        System.out.println(Arrays.toString(flags) + " " + Arrays.toString(currencies));

        long total = 0;
        for (int i = 0; i < amounts.length; i++) {
            total += amounts[i];
        }
        for (int limit : limits) {                 // enhanced for: read each value
            System.out.print(limit + " ");
        }
        System.out.println("total=" + total);
        System.out.println(limits.toString().startsWith("[I@"));
    }
}
```

Вывод:

```text
3 3
[1250, 0, 2500]
[false, false] [null, null]
100 250 500 total=3750
true
```

- `new long[3]` — это **выражение создания массива** (array creation expression); `{100, 250, 500}` — **инициализатор массива** (array initializer), который создаёт массив длиной в число значений и заполняет его слева направо.[^jls-15-10-1][^jls-10-6]
- `Arrays.toString` печатает элементы в квадратных скобках через `", "`.[^arrays-tostring] Если напечатать сам массив, выйдет что-то вроде `[I@1b6d3586`: массивы наследуют `toString` от `Object`, который возвращает имя класса, `@` и хеш-код в шестнадцатеричном виде, а имя класса у `int[]` — `[I`.[^jls-10-7][^object-tostring][^class-getname] Хеш-часть меняется от запуска к запуску, поэтому программа проверяет только префикс.

### Объявление и инициализация

Обычная форма ставит скобки при типе: `int[] limits`. Форма в стиле C, `int limits[]`, тоже разрешена, и их можно смешивать (`int[] a, b[];` делает `b` типа `int[][]`), но JLS пишет, что не рекомендует такую «смешанную нотацию».[^jls-10-2]

Инициализатор массива сам по себе может стоять только в объявлении. В остальных местах пишут выражение создания массива с инициализатором:[^jls-10-6][^jls-15-10-1]

<!-- snippet -->
```java
int[] limits;
limits = {1, 2, 3};               // compile-time error
limits = new int[] {1, 2, 3};     // fine
limits = new int[3] {1, 2, 3};    // compile-time error: size and values together
```

javac из JDK 17 сообщает о второй строке `illegal start of expression`, а о последней — `array creation with both dimension expression and initialization is illegal`.

### Индексы и границы

Все массивы нумеруются с нуля, и каждое обращение проверяется во время выполнения: индекс меньше 0 или не меньше `length` выбрасывает `ArrayIndexOutOfBoundsException`.[^jls-10-4] Индекс должен быть `int` (`byte`, `short` или `char` продвигаются до `int`); индекс типа `long` — ошибка компиляции.[^jls-10-4] Создание массива отрицательной длины выбрасывает `NegativeArraySizeException`,[^jls-15-10-2] а обращение к массиву через ссылку `null` — `NullPointerException`.[^jls-15-10-4]

```java title="Bounds.java"
public class Bounds {
    static int[] missing;   // a field: null by default

    public static void main(String[] args) {
        int[] fees = {10, 20, 30};
        try {
            for (int i = 0; i <= fees.length; i++) {   // bug: <= instead of <
                System.out.println(fees[i]);
            }
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println(e.getMessage());
        }
        try {
            int size = -1;
            int[] buffer = new int[size];
        } catch (NegativeArraySizeException e) {
            System.out.println("NegativeArraySizeException: " + e.getMessage());
        }
        try {
            System.out.println(missing.length);
        } catch (NullPointerException e) {
            System.out.println(e.getMessage());
        }
        int[] empty = new int[0];
        System.out.println(empty.length);
    }
}
```

Вывод на JDK 17:

```text
10
20
30
Index 3 out of bounds for length 3
NegativeArraySizeException: -1
Cannot read the array length because "Bounds.missing" is null
0
```

`<=` в условии цикла — классическая ошибка на единицу (off-by-one): последний допустимый индекс — `length - 1`. Пустой массив — обычный объект длины 0,[^jls-10] поэтому, если возвращать `new int[0]` вместо `null`, вызывающему коду не нужна проверка на `null`.

### Циклы, varargs и main

Обойти все компоненты можно двумя способами. Обычный цикл `for` знает индекс и может записывать в массив. Улучшенный цикл `for` (enhanced for) на каждой итерации копирует компонент в новую локальную переменную, поэтому присваивание этой переменной не меняет массив.[^jls-14-14-2]

```java title="Loops.java"
import java.util.Arrays;

public class Loops {
    static long sum(long... amounts) {          // varargs: amounts is a long[]
        long total = 0;
        for (long a : amounts) {
            total += a;
        }
        return total;
    }

    public static void main(String[] args) {
        long[] fees = {5, 10, 15};
        for (long fee : fees) {
            fee = 0;                            // changes the loop variable only
        }
        System.out.println(Arrays.toString(fees));
        for (int i = 0; i < fees.length; i++) {
            fees[i] = fees[i] * 2;              // the index form can write
        }
        System.out.println(Arrays.toString(fees));
        System.out.println(sum(1, 2, 3) + " " + sum(fees) + " " + sum());
        System.out.println(args.length);        // no command-line arguments
    }
}
```

Вывод (запуск без аргументов):

```text
[5, 10, 15]
[10, 20, 30]
6 60 0
0
```

- Параметр **переменной арности** (variable arity, varargs) `long... amounts` имеет тип массива, `long[]`. Лишние аргументы вызова сохраняются в новый массив, а можно передать и уже существующий массив.[^jls-8-4-1] Перегрузка и остальное о передаче параметров — в уроке [Методы](../methods/).
- `main` принимает `String[]`: лаунчер `java` передаёт в нём аргументы, которые идут после имени класса.[^java-tool-main]

### Копирование массива

Присваивание копирует **ссылку**: после `int[] alias = original;` обе переменные ссылаются на один и тот же массив.[^jls-10-2] Чтобы скопировать компоненты, используйте одно из этого:

| Метод | Результат |
|-------|-----------|
| `a.clone()` | Новый массив того же типа и длины с теми же значениями компонентов[^jls-10-7] |
| `Arrays.copyOf(a, n)` | Новый массив длины `n`: обрезанный или дополненный значениями по умолчанию (`0`, `false`, `null`)[^arrays-copyof] |
| `Arrays.copyOfRange(a, from, to)` | Новый массив с компонентами от индекса `from` (включительно) до `to` (не включая)[^arrays-copyofrange] |
| `System.arraycopy(src, srcPos, dest, destPos, n)` | Копирует `n` компонентов в **существующий** массив; работает, даже когда `src` и `dest` — один и тот же массив и диапазоны перекрываются[^system-arraycopy] |

```java title="Copying.java"
import java.util.Arrays;

public class Copying {
    public static void main(String[] args) {
        int[] original = {1, 2, 3, 4, 5};
        int[] alias = original;                        // same array
        int[] cloned = original.clone();               // new array, same values
        int[] longer = Arrays.copyOf(original, 7);     // padded with 0
        int[] shorter = Arrays.copyOf(original, 2);    // truncated
        int[] middle = Arrays.copyOfRange(original, 1, 4);

        original[0] = 99;
        System.out.println(alias[0] + " " + cloned[0]);
        System.out.println(Arrays.toString(longer) + " " + Arrays.toString(shorter));
        System.out.println(Arrays.toString(middle));

        int[] queue = {1, 2, 3, 4, 5};
        System.arraycopy(queue, 0, queue, 1, 4);       // shift right by one, overlapping
        System.out.println(Arrays.toString(queue));
        System.out.println((alias == original) + " " + (cloned == original));
    }
}
```

Вывод:

```text
99 1
[1, 2, 3, 4, 5, 0, 0] [1, 2]
[2, 3, 4]
[1, 1, 2, 3, 4]
true false
```

`System.arraycopy` ведёт себя так, будто исходный диапазон сначала скопирован во временный массив, поэтому сдвиг с перекрытием даёт `[1, 1, 2, 3, 4]`, а не `[1, 1, 1, 1, 1]`.[^system-arraycopy] `==` для массивов сравнивает ссылки, как и для любых объектов: клон — другой массив.[^jls-10-7]

### Сортировка, поиск и сравнение с java.util.Arrays

Класс `java.util.Arrays` содержит статические методы для массивов: сортировку, поиск, сравнение, заполнение и преобразование в строки и списки. Его методы выбрасывают `NullPointerException`, если ссылка на массив равна `null`, кроме оговорённых случаев.[^arrays-api]

```java title="Utilities.java"
import java.util.Arrays;

public class Utilities {
    public static void main(String[] args) {
        int[] amounts = {500, 120, 980, 120, 45};
        Arrays.sort(amounts);                           // ascending, in place
        System.out.println(Arrays.toString(amounts));

        System.out.println(Arrays.binarySearch(amounts, 980));   // found: its index
        System.out.println(Arrays.binarySearch(amounts, 300));   // not found: negative

        int[] copy = {45, 120, 120, 500, 980};
        System.out.println(amounts == copy);                     // two different arrays
        System.out.println(amounts.equals(copy));                // still identity
        System.out.println(Arrays.equals(amounts, copy));        // same elements, same order

        int[] retries = new int[4];
        Arrays.fill(retries, 3);
        System.out.println(Arrays.toString(retries));

        String[] codes = {"USD", "eur", "CHF"};
        Arrays.sort(codes);                                      // natural order of String
        System.out.println(Arrays.toString(codes));
        Arrays.sort(codes, String.CASE_INSENSITIVE_ORDER);
        System.out.println(Arrays.toString(codes));
    }
}
```

Вывод:

```text
[45, 120, 120, 500, 980]
4
-4
false
false
true
[3, 3, 3, 3]
[CHF, USD, eur]
[CHF, eur, USD]
```

- `Arrays.sort(int[])` сортирует на месте по возрастанию чисел.[^arrays-sort-int] `Arrays.sort(Object[])` использует естественный порядок элементов,[^arrays-sort-object] который для `String` сравнивает Unicode-значения символов, поэтому `"USD"` идёт раньше `"eur"`.[^string-compareto] Есть перегрузка, которая принимает `Comparator`.[^arrays-sort-comparator]
- `Arrays.binarySearch` требует **отсортированный** массив; на неотсортированном результат не определён. Метод возвращает индекс ключа, если он найден, иначе `-(insertion point) - 1`, что всегда отрицательно. Здесь 300 была бы вставлена по индексу 3, поэтому результат −4. При дубликатах нет гарантии, какой из них будет найден.[^arrays-binarysearch]
- `Arrays.equals` даёт `true`, когда у массивов одинаковая длина и равные элементы в том же порядке (или оба `null`).[^arrays-equals] `amounts.equals(copy)` — это `Object.equals`, который даёт `true` только для того же самого объекта.[^jls-10-7][^object-equals]
- `Arrays.fill` присваивает одно значение каждому элементу.[^arrays-fill]

Как устроены эти алгоритмы и как применять бинарный поиск в задачах с собеседований, разбирается в уроке [Сортировка и бинарный поиск](../../04-algorithms/sorting-and-searching/).

## Middle: как массивы ведут себя как объекты

### Многомерные и зубчатые массивы

В Java нет типа прямоугольной матрицы. `int[][]` — это массив, компоненты которого — ссылки на массивы `int[]`, **строки**.[^jls-10] `new int[2][3]` создаёт внешний массив и две строки по три `int`; это работает как создание внешнего массива, а затем каждой строки в цикле. Строки не обязаны быть одной длины, а `new int[3][]` создаёт только внешний массив, компоненты которого равны `null`.[^jls-15-10-2]

Диаграмма показывает `int[][] matrix = new int[2][3]` после `matrix.clone()`: клон — новый внешний массив, но его компоненты ссылаются на те же две строки.[^jls-10-7]

```mermaid
flowchart LR
  matrix["matrix: int[][]"] --> outer1["внешний массив (длина 2)"]
  copy["copy = matrix.clone()"] --> outer2["новый внешний массив (длина 2)"]
  outer1 -->|"[0]"| row0["строка int[3]"]
  outer1 -->|"[1]"| row1["строка int[3]"]
  outer2 -->|"[0]"| row0
  outer2 -->|"[1]"| row1
```

```java title="Grid.java"
import java.util.Arrays;

public class Grid {
    public static void main(String[] args) {
        int[][] matrix = new int[2][3];                 // 2 rows of 3 ints
        matrix[1][2] = 7;
        System.out.println(Arrays.deepToString(matrix));
        System.out.println(matrix.length + " " + matrix[0].length);

        int[][] jagged = new int[3][];                  // rows not created yet
        System.out.println(Arrays.toString(jagged));
        for (int i = 0; i < jagged.length; i++) {
            jagged[i] = new int[i + 1];                 // rows of different lengths
        }
        System.out.println(Arrays.deepToString(jagged));

        int[][] copy = matrix.clone();                  // shallow: rows are shared
        copy[1][2] = 42;
        System.out.println(matrix[1][2] + " " + (copy[1] == matrix[1]));

        int[][] deep = new int[matrix.length][];
        for (int i = 0; i < matrix.length; i++) {
            deep[i] = matrix[i].clone();                // copy each row
        }
        deep[1][2] = 0;
        System.out.println(matrix[1][2]);

        int[][] shared = new int[3][];
        Arrays.fill(shared, new int[2]);                // ONE row, three references
        shared[0][0] = 5;
        System.out.println(Arrays.deepToString(shared));
    }
}
```

Вывод:

```text
[[0, 0, 0], [0, 0, 7]]
2 3
[null, null, null]
[[0], [0, 0], [0, 0, 0]]
42 true
42
[[5, 0], [5, 0], [5, 0]]
```

- `Arrays.deepToString` печатает вложенные массивы по содержимому;[^arrays-deeptostring] `Arrays.toString` для двумерного массива печатает строки через `Object.toString`, как `[I@…`.[^arrays-tostring-object]
- **Копии поверхностные.** Клон многомерного массива создаёт один новый массив, а подмассивы остаются общими.[^jls-10-7] `Arrays.copyOf` и `System.arraycopy` точно так же копируют ссылки.[^arrays-copyof-ref][^system-arraycopy] Глубокая копия копирует каждую строку, как это делает цикл.
- `Arrays.fill(Object[], value)` записывает одну и ту же ссылку в каждый компонент.[^arrays-fill-object] Заполнение внешнего массива через `new int[2]` создаёт одну строку, и все три компонента ссылаются на неё.

### equals, hashCode и toString у массива

У типа массива есть поле `length`, публичный метод `clone` и все члены, унаследованные от `Object`; `equals`, `hashCode` и `toString` он не переопределяет.[^jls-10-7] Поэтому `Object.equals` считает два массива равными, только если это один и тот же объект,[^object-equals] а хеш-код не зависит от содержимого. Это ломает любую структуру, которая опирается на `equals` и `hashCode`:

```java title="Equality.java"
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class Equality {
    record Signature(byte[] bytes) {}

    public static void main(String[] args) {
        int[][] a = {{1, 2}, {3}};
        int[][] b = {{1, 2}, {3}};
        System.out.println(Arrays.equals(a, b));        // compares rows with equals: identity
        System.out.println(Arrays.deepEquals(a, b));    // compares rows by content

        Map<int[], String> byKey = new HashMap<>();
        byKey.put(new int[] {4, 2}, "found");
        System.out.println(byKey.get(new int[] {4, 2})); // another array: another identity

        Map<List<Integer>, String> byList = new HashMap<>();
        byList.put(List.of(4, 2), "found");
        System.out.println(byList.get(List.of(4, 2)));

        System.out.println(Arrays.hashCode(new int[] {4, 2}) == Arrays.hashCode(new int[] {4, 2}));

        Signature s1 = new Signature(new byte[] {1, 2});
        Signature s2 = new Signature(new byte[] {1, 2});
        System.out.println(s1.equals(s2));              // record equals uses Objects.equals
    }
}
```

Вывод:

```text
false
true
null
found
true
false
```

- `Arrays.equals(Object[], Object[])` сравнивает элементы через `Objects.equals`, поэтому для двумерного массива сравнивает строки по идентичности. `Arrays.deepEquals` сравнивает вложенные массивы по содержимому, на любой глубине.[^arrays-equals-object][^arrays-deepequals]
- Массив — плохой ключ `HashMap` или элемент `HashSet`: другой массив с теми же значениями — другой ключ. Используйте `List` (его `equals` сравнивает элементы) или класс со своими `equals` и `hashCode`. `Arrays.hashCode` вычисляет хеш по содержимому, согласованный с `Arrays.equals`.[^arrays-hashcode]
- Record сравнивает ссылочные компоненты через `Objects.equals`,[^record-equals] а тот вызывает собственный `equals` компонента,[^objects-equals] поэтому record с компонентом-массивом сравнивает этот массив по идентичности. Чтобы такой record сравнивался по содержимому, ему нужны собственные `equals` и `hashCode` на основе `Arrays.equals` и `Arrays.hashCode`. Records разбираются в уроке [Records, enums и sealed-типы](../../02-oop/records-enums-sealed/), а `equals` и `hashCode` в целом — в уроке [equals(), hashCode() и toString()](../../02-oop/equals-hashcode-tostring/).

### Сортировка подробнее

| Метод | Алгоритм (примечание о реализации) | Гарантии |
|-------|------------------------------------|----------|
| `Arrays.sort(int[])` и другие перегрузки для примитивов | Dual-Pivot Quicksort, O(n log n) на всех наборах данных[^arrays-sort-int] | Возрастающий числовой порядок |
| `Arrays.sort(Object[])`, `Arrays.sort(T[], Comparator)` | Устойчивая адаптивная итеративная сортировка слиянием, основанная на TimSort[^arrays-sort-object] | **Устойчивость**: равные элементы не переставляются[^arrays-sort-comparator] |

Документация `Arrays` говорит, что описания алгоритмов — примечания о реализации, а не часть спецификации: другая реализация может использовать другой алгоритм, но `sort(Object[])` обязана быть устойчивой.[^arrays-api] В этой программе видны три следствия:

```java title="Sorting.java"
import java.util.Arrays;
import java.util.Comparator;

public class Sorting {
    record Payment(String id, int priority) {}

    public static void main(String[] args) {
        double[] rates = {1.5, Double.NaN, 0.0, -0.0, -2.0};
        Arrays.sort(rates);                          // total order of Double.compareTo
        System.out.println(Arrays.toString(rates));

        Payment[] queue = {
            new Payment("p1", 2), new Payment("p2", 1),
            new Payment("p3", 2), new Payment("p4", 1)
        };
        Arrays.sort(queue, Comparator.comparingInt(Payment::priority));
        System.out.println(Arrays.stream(queue).map(Payment::id).toList());

        Integer[] deltas = {Integer.MIN_VALUE, 1, -1};
        Arrays.sort(deltas, (x, y) -> x - y);        // bug: x - y overflows
        System.out.println(Arrays.toString(deltas));
        Arrays.sort(deltas, Integer::compare);
        System.out.println(Arrays.toString(deltas));
    }
}
```

Вывод на JDK 17:

```text
[-2.0, -0.0, 0.0, 1.5, NaN]
[p2, p4, p1, p3]
[-1, 1, -2147483648]
[-2147483648, -1, 1]
```

- `Arrays.sort(double[])` использует полный порядок `Double.compareTo`: `-0.0` идёт раньше `0.0`, а NaN — после всех остальных значений.[^arrays-sort-double]
- Сортировка платежей по приоритету оставляет `p2` перед `p4` и `p1` перед `p3`, в том порядке, в каком они были: сортировка объектов устойчива.[^arrays-sort-comparator]
- `(x, y) -> x - y` — сломанный компаратор. `Integer.MIN_VALUE - 1` переполняется в большое положительное число,[^jls-4-2-2] поэтому компаратор утверждает, что `MIN_VALUE` больше 1, а это нарушает требование транзитивности из контракта.[^comparator-compare] Сортировка молча выдаёт неверный порядок. `Integer.compare` сравнивает числа без вычитания.[^integer-compare] Когда сортировка обнаруживает нарушение контракта, она может выбросить `IllegalArgumentException`, но документация помечает это исключение как необязательное.[^arrays-sort-comparator]

### Ковариантность и ArrayStoreException

Типы массивов **ковариантны**: если `S` — подтип `T` (оба ссылочные типы), то `S[]` — подтип `T[]`, а любой тип массива — подтип `Object`, `Cloneable` и `java.io.Serializable`.[^jls-4-10-3] Поэтому `String[]` можно присвоить переменной `Object[]`. Компилятор тогда разрешает записывать любой объект, а JVM проверяет каждую запись в массив ссылок во время выполнения: если тип значения несовместим по присваиванию с фактическим типом компонентов, запись выбрасывает `ArrayStoreException`.[^jls-10-5][^jvms-aastore]

```java title="Covariance.java"
public class Covariance {
    public static void main(String[] args) {
        String[] currencies = {"EUR", "USD"};
        Object[] objects = currencies;          // compiles: String[] is a subtype of Object[]
        System.out.println(objects.getClass().getName());
        try {
            objects[0] = 42;                    // compiles, but the array is a String[]
        } catch (ArrayStoreException e) {
            System.out.println(e);
        }
        objects[1] = "CHF";                     // a String is fine
        System.out.println(currencies[0] + " " + currencies[1]);
    }
}
```

Вывод:

```text
[Ljava.lang.String;
java.lang.ArrayStoreException: java.lang.Integer
EUR CHF
```

Обобщённые типы не ковариантны: `List<Object> objects = new ArrayList<String>();` не компилируется (`incompatible types: List<String> cannot be converted to List<Object>` в javac из JDK 17), поэтому та же ошибка ловится во время компиляции. По этой же причине `new T[10]` и `new List<String>[3]` — ошибки компиляции: проверке записи во время выполнения нужен материализуемый (reifiable) тип компонентов.[^jls-10-5][^jls-15-10-1] Причины и обходные пути — в уроке [Generics](../../03-core-apis/generics/).

### Arrays.asList и List.of

`Arrays.asList` возвращает **список фиксированного размера, опирающийся на массив**: изменения массива видны в списке и наоборот, а методы, которые изменили бы размер, выбрасывают `UnsupportedOperationException`.[^arrays-aslist] `List.of` возвращает **немодифицируемый** (unmodifiable) список: элементы нельзя добавить, удалить или заменить.[^list-unmodifiable]

```java title="AsList.java"
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class AsList {
    public static void main(String[] args) {
        String[] codes = {"EUR", "USD", "GBP"};
        List<String> view = Arrays.asList(codes);      // a view backed by the array
        view.set(0, "CHF");                            // writes through to the array
        codes[1] = "JPY";                              // and the other way round
        System.out.println(view + " " + Arrays.toString(codes));
        try {
            view.add("SEK");                           // would change the size
        } catch (UnsupportedOperationException e) {
            System.out.println("add: " + e.getClass().getSimpleName());
        }

        int[] ids = {7, 8, 9};
        List<int[]> wrapped = Arrays.asList(ids);      // T is int[], not Integer
        System.out.println(wrapped.size());

        List<String> snapshot = List.of(codes);        // unmodifiable, not backed by codes
        codes[2] = "NOK";
        System.out.println(snapshot);

        List<String> growable = new ArrayList<>(Arrays.asList(codes));
        growable.add("SEK");
        System.out.println(growable);
    }
}
```

Вывод:

```text
[CHF, JPY, GBP] [CHF, JPY, GBP]
add: UnsupportedOperationException
1
[CHF, JPY, GBP]
[CHF, JPY, NOK, SEK]
```

- `Arrays.asList(T... a)` — обобщённый метод, а аргумент типа не может быть примитивным типом, поэтому `int[]` становится единственным элементом `List<int[]>`.[^arrays-aslist][^jls-4-5-1] Чтобы получить список чисел, начните с `Integer[]` или упакуйте значения.
- `List.of(array)` использует элементы массива как элементы списка;[^list-of] поскольку список немодифицируемый, последующее изменение массива до него не доходит.[^list-unmodifiable]
- Для списка, который может расти, скопируйте данные в `ArrayList`. Обратное направление — `list.toArray(new String[0])`, который возвращает массив с типом времени выполнения аргумента.[^collection-toarray]

### Массив или ArrayList?

`ArrayList` — реализация `List` на основе изменяемого по размеру массива: он хранит элементы во внутреннем массиве и автоматически его увеличивает.[^arraylist] Таблица сравнивает их:

| | Массив | `ArrayList<E>` |
|--|-------|----------------|
| Размер | Фиксирован при создании[^jls-10-2] | Растёт; добавление элемента стоит амортизированное константное время[^arraylist] |
| Типы элементов | Примитивы или ссылки[^jls-10-1] | Только ссылки, поэтому значения `int` упаковываются в `Integer`[^jls-4-5-1] |
| Проверка записи по типу | Во время выполнения (`ArrayStoreException`)[^jls-10-5] | Во время компиляции (обобщённые типы инвариантны) |
| `equals` / `hashCode` | Идентичность (`Object`)[^jls-10-7] | По элементам, по порядку[^list-equals] |
| Синтаксис | `a[i]`, `a.length` | `get(i)`, `size()` |

Как выбирать, исходя из таблицы:

- Массив подходит для фиксированного числа примитивных значений, особенно когда их много (буфер байтов, пакет сумм `long`): он хранит сами значения, без упаковки.[^jls-10][^jls-4-12-1] Разница в стоимости измеряется в senior-уровне.
- `List` подходит для коллекции, размер которой меняется, для значений, которые передаются между компонентами (у него `equals` по содержимому, его можно сделать немодифицируемым, а тип его элементов проверяет компилятор),[^list-equals][^list-unmodifiable] и для всего, что вы хотите обрабатывать API коллекций и стримов. Тема [Коллекции](../../03-core-apis/collections/) идёт дальше, а [Как устроены HashMap, ArrayList и TreeMap](../../03-core-apis/collections-internals/) показывает, как `ArrayList` увеличивает свой массив.

## Senior: массивы в продакшене

### Сколько массив стоит по памяти

Спецификация JVM не предписывает никакой внутренней структуры объектов.[^jvms-2-7] Дальше речь о HotSpot. Его исходный код описывает раскладку массива так: mark word, указатель на класс (32 бита, если сжат) и 32-битная длина, а за ними компоненты.[^arrayoop] Компоненты занимают размер своего типа, кроме `boolean`: в JVM от Oracle массивы `boolean` — это массивы байтов, 8 бит на элемент.[^jvms-2-3-4] Компоненты-ссылки хранят ссылки, которые при **сжатых указателях** (compressed oops) — 32-битные смещения; сжатые указатели включены по умолчанию для куч меньше 32 ГБ.[^compressed-oops][^java-tool-oops]

Эта программа измеряет, сколько байтов занимает каждое выделение, по счётчику выделений текущего потока:[^thread-alloc]

```java title="ArrayCost.java"
import java.lang.management.ManagementFactory;
import java.util.Locale;

public class ArrayCost {
    static final com.sun.management.ThreadMXBean THREADS =
            (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
    static Object keep;                                  // keeps each result reachable

    static void measure(String label, java.util.function.Supplier<Object> work) {
        long before = THREADS.getCurrentThreadAllocatedBytes();
        keep = work.get();
        long after = THREADS.getCurrentThreadAllocatedBytes();
        System.out.printf(Locale.ROOT, "%-22s %,12d bytes%n", label, after - before);
    }

    public static void main(String[] args) {
        int n = 1_000_000;
        measure("long[1_000_000]", () -> new long[n]);
        measure("Long[1_000_000] (refs)", () -> new Long[n]);
        measure("Long[] filled", () -> {
            Long[] boxed = new Long[n];
            for (int i = 0; i < n; i++) boxed[i] = 1_000L + i;
            return boxed;
        });
        measure("int[1_000_000][2]", () -> new int[n][2]);
        measure("int[2][1_000_000]", () -> new int[2][n]);
        measure("boolean[1_000_000]", () -> new boolean[n]);
    }
}
```

Вывод в трёх запусках на JDK 17 с настройками по умолчанию (счётчик даёт приближённое значение, а другие JVM или настройки печатают другие числа):[^thread-alloc]

```text
long[1_000_000]           8,000,016 bytes
Long[1_000_000] (refs)    4,000,016 bytes
Long[] filled            28,001,000 bytes
int[1_000_000][2]        28,000,016 bytes
int[2][1_000_000]         8,000,056 bytes
boolean[1_000_000]        1,000,016 bytes
```

Что показывают числа:

- **Заголовок здесь — 16 байт**: 8 000 016 = 16 + 1 000 000 × 8. Он платится один раз на массив, поэтому в большом массиве он ничтожен, а в маленьком доминирует: в строке `int[]` из 2 элементов это 16 байт из 24.
- **Упаковка умножает стоимость.** Сам `Long[]` занимает 4 байта на ссылку. При заполнении каждое значение упаковывается в объект `Long` (присваивание `boxed[i] = …` упаковывает `long`[^jls-5-1-7]), и здесь это добавляет около 24 байт на значение: миллион сумм занимает около 28 МБ вместо 8 МБ в `long[]`.
- **Каждая строка — объект.** `new int[1_000_000][2]` создаёт миллион строк по 2 элемента,[^jls-15-10-2] у каждой свой заголовок: 24 байта на строку плюс 4 на ссылку, 28 МБ на 8 МБ данных. Те же данные в виде `int[2][1_000_000]` занимают 8 МБ. Если длинное измерение держать внутри строк или хранить матрицу в плоском `int[]` с индексом `row * cols + col`, заголовков на каждую строку не будет.
- `boolean[]` занимает байт на элемент, как и говорит JVMS о JVM от Oracle.[^jvms-2-3-4]

Тот же запуск с `-XX:-UseCompressedOops` печатает 8 000 016 байт для `Long[]` из ссылок: без сжатых указателей каждый массив ссылок вдвое больше. JDK 17 сам выключает сжатые указатели, когда куча для них слишком велика: с `-Xmx40g` команда `java -XX:+PrintFlagsFinal -version` показывает `UseCompressedOops` равным `false`.[^java-tool-oops] Компактные заголовки объектов (JEP 450, экспериментальные в JDK 24; продуктовая функция в JDK 25 по JEP 519; по умолчанию в JDK 27 по JEP 534) уменьшают заголовок объекта до 64 бит и не меняют кодирование длины массива,[^jep450][^jep519][^jep534] поэтому числа заголовков выше относятся к традиционной раскладке: измеряйте заново на той JDK и с теми настройками, на которых работаете.

### Как найти массивы в гистограмме кучи

Когда растёт память, гистограмма классов — самый быстрый первый взгляд: `jcmd <pid> GC.class_histogram` печатает число экземпляров и байтов по каждому классу для работающей JVM.[^heap-histogram][^jcmd] Массивы появляются под своими именами классов: `[B` — это `byte[]`, `[J` — `long[]`, `[C` — `char[]`, `[Ljava.lang.Object;` — `Object[]`.[^class-getname] Вот верх гистограммы процесса, который держит `long[2_000_000]` и `ArrayList<Long>` с миллионом значений:

<!-- snippet -->
```text
 num     #instances         #bytes  class name (module)
-------------------------------------------------------
   1:       1000000       24000000  java.lang.Long (java.base@17.0.11)
   2:             5       16001104  [J (java.base@17.0.11)
   3:           826        4919544  [Ljava.lang.Object; (java.base@17.0.11)
   4:          2090         112176  [B (java.base@17.0.11)
```

`long[]` с двумя миллионами значений стоит 16 МБ; миллион объектов `Long` за `ArrayList` стоит 24 МБ, плюс `Object[]`, в котором список их держит. Как читать гистограмму:

- **Несколько экземпляров `[J`, `[I` или `[B` с большим числом байтов**: большие буферы или кэши. Гистограмма не говорит, кто их держит; это показывает дамп кучи (`jcmd <pid> GC.heap_dump filename=<file>`), и руководство по устранению неполадок называет дампы кучи самыми важными данными при утечках памяти.[^heap-histogram]
- **Много маленьких массивов**: накладные расходы на объект, например миллионы коротких строк двумерного массива.
- **Большой `[Ljava.lang.Object;` рядом с множеством объектов-обёрток**: упакованные значения в коллекции, как выше.

Снятие гистограммы не бесплатно: документация `jcmd` оценивает её влияние как высокое, в зависимости от размера и содержимого кучи.[^jcmd] Серия гистограмм, снятых с интервалом в несколько минут, может показать тенденцию.[^heap-histogram] Дампы кучи и профилирование — в уроке [Профилирование](../../09-jvm/profiling/).

### Огромные и переполненные размеры

Длина массива — это `int`, поэтому ни в одном массиве нет больше `Integer.MAX_VALUE` компонентов.[^jls-15-10-1] Предел HotSpot немного ниже: запрос около `Integer.MAX_VALUE` завершается `OutOfMemoryError: Requested array size exceeds VM limit`, сколько бы ни было кучи. Поэтому вычисления роста массивов в библиотеке классов OpenJDK используют мягкий максимум `Integer.MAX_VALUE - 8`.[^oom-array-size][^arrayssupport] Кроме того, размеры часто вычисляются, а арифметика `int` переполняется молча:[^jls-4-2-2]

```java title="HugeArray.java"
public class HugeArray {
    public static void main(String[] args) {
        int[] lengths = {Integer.MAX_VALUE, Integer.MAX_VALUE - 2, 100_000_000};
        for (int length : lengths) {
            try {
                long[] buffer = new long[length];
                System.out.println(length + ": allocated " + buffer.length);
            } catch (OutOfMemoryError e) {
                System.out.println(length + ": " + e.getMessage());
            }
        }
        int rows = 50_000, cols = 50_000;           // e.g. sizes read from a request
        try {
            byte[] image = new byte[rows * cols];    // int overflow: a negative size
        } catch (NegativeArraySizeException e) {
            System.out.println("NegativeArraySizeException: " + e.getMessage());
        }
        try {
            byte[] image = new byte[Math.multiplyExact(rows, cols)];
        } catch (ArithmeticException e) {
            System.out.println("ArithmeticException: " + e.getMessage());
        }
    }
}
```

Вывод `java -Xmx256m HugeArray` на JDK 17:

```text
2147483647: Requested array size exceeds VM limit
2147483645: Java heap space
100000000: Java heap space
NegativeArraySizeException: -1794967296
ArithmeticException: integer overflow
```

На JDK 17 `Integer.MAX_VALUE` и `Integer.MAX_VALUE - 1` упираются в предел VM для `long[]`, `int[]`, `byte[]` и `boolean[]`, а `Integer.MAX_VALUE - 2` уже падает только из-за нехватки кучи; фактический предел может зависеть от деталей реализации, например от размера заголовка объекта.[^arrayssupport] Программа перехватывает `OutOfMemoryError` только для того, чтобы напечатать сообщения.

В продакшене размеры обычно приходят из входных данных. Secure Coding Guidelines от Oracle говорят, что коду, который использует недоверенные размеры, длины, измерения или смещения, может понадобиться проверить их перед выделением памяти, а длины недоверенных массивов может понадобиться сверить с максимумом, допустимым для конкретного случая (Guideline 1-1).[^secure-1-1] Поэтому заявленный размер вроде `count=2000000000` сверяют с пределом до создания массива, а арифметику размеров выполняют через `Math.multiplyExact`, который выбрасывает исключение, когда результат переполняет `int`.[^math-multiplyexact]

### Большие массивы и G1: humongous-объекты

G1, сборщик по умолчанию в JDK 17,[^g1-default] делит кучу на регионы. Объект размером в половину региона или больше — **humongous**: он выделяется сразу в старом поколении как последовательность смежных регионов, а остаток его последнего региона нельзя использовать, пока объект не будет освобождён.[^g1-humongous] В JDK 17 размер региона выбирается так, чтобы регионов было примерно 2048, — степень двойки от 1 МБ до 32 МБ.[^g1-ergonomics][^java-tool-region] При куче 4 ГБ это 2 МБ (как показывает `-XX:+PrintFlagsFinal` на машине, где запускались примеры), поэтому любой массив от 1 МБ — humongous.

По руководству по настройке JDK 17, у humongous-выделений три издержки:[^g1-humongous][^g1-fragmentation]

- G1 проверяет порог заполнения кучи (initiating heap occupancy) при каждом humongous-выделении и может сразу запустить параллельный цикл, поэтому паузы наступают раньше.[^g1-humongous]
- Им нужны смежные свободные регионы, поэтому Full GC может случиться до того, как куча заполнится, а в крайних случаях JVM может завершиться с нехваткой памяти, хотя свободной памяти в сумме достаточно.[^g1-fragmentation]
- Humongous-объекты не перемещаются (в JDK 17 — даже при Full GC).[^g1-humongous] Руководство JDK 25 говорит, что они перемещаются только в крайней, очень медленной сборке после того, как первый Full GC не освободил достаточно смежного места.[^g1-humongous-25]

У массивов примитивов есть одно преимущество: G1 пытается освобождать humongous-массивы примитивов досрочно, при любой паузе GC, если на них ссылается немного объектов.[^g1-humongous] Эта программа в цикле выделяет массивы по 800 КБ, которые являются humongous при регионах в 1 МБ, выбранных G1 для кучи 256 МБ:

```java title="Humongous.java"
public class Humongous {
    static long[] last;

    public static void main(String[] args) {
        for (int i = 0; i < 2_000; i++) {
            last = new long[100_000];       // 800,016 bytes: half a 1 MB region or more
        }
        System.out.println(last.length);
    }
}
```

Фрагмент вывода `java -Xmx256m -XX:+UseG1GC -Xlog:gc,gc+heap=info Humongous` на JDK 17 (время и числа меняются от запуска к запуску):

<!-- snippet -->
```text
[0.129s][info][gc,heap] GC(0) Humongous regions: 110->1
[0.129s][info][gc     ] GC(0) Pause Young (Concurrent Start) (G1 Humongous Allocation) 111M->1M(246M) 2.663ms
```

Причина паузы `G1 Humongous Allocation` и строка `Humongous regions: X->Y` — то, что нужно искать в продакшен-журналах GC; руководство по настройке рекомендует сравнивать Y с числом старых регионов.[^g1-fragmentation] Каждый массив в 800 КБ здесь занимает целый регион в 1 МБ. С `-XX:G1HeapRegionSize=2m` те же массивы меньше половины региона, и на той же машине в журнале только `Pause Young (Normal) (G1 Evacuation Pause)`. Руководство по настройке называет варианты: уменьшить число humongous-объектов, увеличить размер региона через `-XX:G1HeapRegionSize` или увеличить кучу.[^g1-fragmentation] В коде первый вариант означает, например, записывать большую выгрузку частями, а не собирать её в одном гигантском `byte[]`. Выбор и настройка сборщика — в уроке [Сборка мусора](../../09-jvm/garbage-collection/).

### Массивы, общие для нескольких потоков

Каждый компонент массива — отдельная переменная,[^jls-10] а `volatile` — модификатор поля.[^jls-8-3-1-4] Поэтому объявление `volatile long[] balances` делает volatile поле, которое хранит ссылку, а не компоненты `balances[i]`. Документация Java 8 говорит об этом прямо: `AtomicIntegerArray`, `AtomicLongArray` и `AtomicReferenceArray` обеспечивают для своих элементов семантику volatile-доступа, «which is not supported for ordinary arrays» («которая не поддерживается для обычных массивов»).[^atomic-8] Начиная с Java 9, `VarHandle` из `MethodHandles.arrayElementVarHandle` даёт доступ к элементам обычного массива в volatile- и атомарных режимах доступа, таких как `getVolatile` и `compareAndSet`.[^arrayelementvarhandle][^varhandle]

```java title="Counters.java"
import java.util.concurrent.atomic.AtomicLongArray;

public class Counters {
    public static void main(String[] args) throws InterruptedException {
        AtomicLongArray perShard = new AtomicLongArray(4);   // like long[4], all 0
        Thread[] workers = new Thread[4];
        for (int t = 0; t < workers.length; t++) {
            workers[t] = new Thread(() -> {
                for (int i = 0; i < 100_000; i++) {
                    perShard.incrementAndGet(i % 4);          // atomic read-modify-write
                }
            });
            workers[t].start();
        }
        for (Thread w : workers) {
            w.join();
        }
        System.out.println(perShard);
    }
}
```

Вывод:

```text
[100000, 100000, 100000, 100000]
```

`incrementAndGet(i)` атомарно увеличивает один элемент,[^atomic-long-array] поэтому ни одно обновление не теряется. Модель памяти, которая за этим стоит, и конкурентные коллекции — в уроках [Модель памяти Java](../../08-concurrency/java-memory-model/) и [Конкурентные коллекции и атомики](../../08-concurrency/concurrent-collections/).

### Изменяемые массивы в API: защитные копии

Массив всегда изменяем, а `final` у поля фиксирует только ссылку.[^jls-15-10-3] Secure Coding Guidelines от Oracle называют массивы изменяемыми значениями, которые легко упустить из виду: в полях `public static final` следует хранить только неизменяемые или немодифицируемые значения (Guideline 6-10),[^secure-6-10] внутренние массивы следует отдавать наружу копией, сделанной через `clone()` или `Arrays.copyOf`, а не через `Arrays.asList`, который допускает изменение в обе стороны (Guideline 6-12).[^secure-6-12] Если метод не предназначен для работы с объектом вызывающего кода, ему следует скопировать изменяемый входной параметр и работать с копией, чтобы вызывающий код не мог изменить значение между проверкой и использованием (Guideline 6-3).[^secure-6-3]

```java title="Defensive.java"
import java.util.Arrays;

public class Defensive {
    static final class Limits {
        public static final long[] DEFAULTS = {1_000, 5_000};   // final reference, mutable array
        private final long[] daily;

        Limits(long[] daily) {
            this.daily = daily.clone();          // copy in: the caller keeps its own array
        }
        long[] daily() {
            return daily.clone();                // copy out: callers can't change ours
        }
    }

    public static void main(String[] args) {
        long[] input = {100, 200};
        Limits limits = new Limits(input);
        input[0] = 999_999;                      // no effect on limits
        limits.daily()[1] = 0;                   // changes only a copy
        System.out.println(Arrays.toString(limits.daily()));

        Limits.DEFAULTS[0] = 0;                  // compiles: any code can do this
        System.out.println(Arrays.toString(Limits.DEFAULTS));

        char[] password = {'s', '3', 'c', 'r', '3', 't'};
        // ... use the password ...
        Arrays.fill(password, '\0');             // overwrite it as soon as it is no longer needed
        System.out.println((int) password[0]);
    }
}
```

Вывод:

```text
[100, 200]
[0, 5000]
0
```

Каждая копия — это выделение памяти. Для значений, которые можно отдать как коллекцию, руководство показывает альтернативу: немодифицируемый список, например из `List.of`.[^secure-6-10]

Строка с `char[] password` — другая сторона изменяемости. JCA Reference Guide рекомендует собирать пароли в массив `char`, а не в `String`, потому что `String` нельзя перезаписать после использования, и `PBEKeySpec` по этой причине принимает `char[]`.[^jca-password] Secure Coding Guidelines добавляют ограничения: обнуление сужает окно, в течение которого данные могут оказаться в дампах ядра или при отладке, но сборщик мусора может перемещать объекты, а библиотеки — делать копии, поэтому оно снижает риск, а не устраняет его.[^secure-2-2][^secure-2-3]

## Частые ошибки и заблуждения

- **«`int[] copy = original;` копирует массив».** Копируется ссылка; обе переменные ссылаются на один массив.[^jls-10-2] Используйте `clone()` или `Arrays.copyOf`.
- **«`clone()` делает глубокую копию».** Клон многомерного массива создаёт один новый массив; строки общие.[^jls-10-7] То же верно для объектов, на которые ссылается `Object[]`.[^object-clone]
- **«`a.equals(b)` сравнивает содержимое двух массивов».** Массивы наследуют `Object.equals`, который сравнивает идентичность; используйте `Arrays.equals`, а для вложенных массивов — `Arrays.deepEquals`.[^jls-10-7][^object-equals][^arrays-deepequals]
- **«`Arrays.equals` работает для двумерных массивов».** Он сравнивает строки через `equals`, то есть по идентичности.[^arrays-equals-object]
- **«`Arrays.asList` возвращает `ArrayList`, в который можно добавлять».** Он возвращает список фиксированного размера, опирающийся на массив; `add` выбрасывает `UnsupportedOperationException`, а записи доходят до массива.[^arrays-aslist]
- **«`Arrays.asList(new int[] {1, 2, 3})` — список из трёх чисел».** Это `List<int[]>` с одним элементом.[^arrays-aslist][^jls-4-5-1]
- **«Улучшенный цикл `for` может изменять массив».** Его переменная — копия каждого компонента.[^jls-14-14-2]
- **«`binarySearch` работает на любом массиве».** Сначала массив нужно отсортировать; иначе результат не определён.[^arrays-binarysearch]
- **«`String[]`, сохранённый в переменной `Object[]`, может хранить любой объект».** Массив по-прежнему `String[]`; запись другого типа выбрасывает `ArrayStoreException`.[^jls-10-5]
- **«Массив `boolean` занимает один бит на элемент».** В JVM от Oracle он занимает 8 бит на элемент.[^jvms-2-3-4]
- **«`final int[] RATES` — константа».** Константна ссылка; компоненты по-прежнему может изменить любой код, у которого есть доступ к массиву.[^jls-15-10-3][^secure-6-10]
- **«`volatile int[]` делает элементы volatile».** `volatile` относится к полю, которое хранит ссылку; для элементов используйте `AtomicIntegerArray` или `VarHandle`.[^jls-8-3-1-4][^atomic-8]

## На собеседовании

### Junior

- Как объявить, создать и инициализировать массив? Какие значения содержит `new int[5]`?
- Что произойдёт при обращении к `a[a.length]`?
- Как скопировать массив? Чем `=` отличается от `clone()`?
- Как отсортировать массив и напечатать его? Почему `System.out.println(array)` печатает `[I@...`?

### Middle

- Почему `a.equals(b)` возвращает `false` для двух массивов с одинаковым содержимым? Что использовать вместо этого?
- Что такое зубчатый массив? Что копирует `matrix.clone()`?
- Что возвращает `Arrays.asList` и почему `add` на нём выбрасывает исключение?
- Что такое ковариантность массивов и почему она ведёт к `ArrayStoreException`? Почему у обобщённых типов нет этой проблемы?
- Когда вы выберете массив вместо `ArrayList`?

### Senior

- Гистограмма кучи показывает 2 ГБ `[B` и 30 миллионов `java.lang.Long`. Что вы посмотрите дальше и что измените?
- Журналы GC полны пауз `G1 Humongous Allocation` после релиза, который добавил выгрузку в CSV. Объясните и исправьте.
- Запрос с `rows=50000&cols=50000` роняет сервис отчётов с `NegativeArraySizeException`. Почему и как код должен с этим обращаться?
- Класс открывает `public static final String[] ALLOWED_CURRENCIES`. В чём риск и как это исправить?

## Проверьте себя

### Junior

- [ ] Я умею создавать массивы через `new` и через инициализаторы, называть их значения по умолчанию и обходить их, не выходя за границы
- [ ] Я умею копировать массивы через `clone()`, `Arrays.copyOf` и `System.arraycopy` и объяснять отличие от присваивания
- [ ] Я умею сортировать, искать бинарным поиском, сравнивать и печатать массивы с помощью `java.util.Arrays`

### Middle

- [ ] Я умею создавать и копировать многомерные и зубчатые массивы и объяснять, почему копии поверхностные
- [ ] Я умею объяснить, почему массивы сравниваются по идентичности в `equals`, `hashCode`, records и хеш-коллекциях
- [ ] Я умею предсказывать `ArrayStoreException` и поведение `Arrays.asList` и `List.of`
- [ ] Я умею выбирать между массивом и `List` для конкретной задачи

### Senior

- [ ] Я умею оценивать память массива примитивов, коллекции упакованных значений и двумерного массива и читать строки массивов в гистограмме классов
- [ ] Я умею диагностировать огромные или переполненные размеры массивов и humongous-выделения G1 и говорить, как их исправить
- [ ] Я умею защищать внутренние массивы защитными копиями и объяснять пределы очистки массивов с чувствительными данными

## Что почитать дальше

- [The Java Language Specification, Chapter 10: Arrays](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html): вся языковая сторона массивов, с примерами.
- [`java.util.Arrays`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html): каждый служебный метод и его точный контракт.
- [`System.arraycopy`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html#arraycopy(java.lang.Object,int,java.lang.Object,int,int)): правила копирования, перекрытие и исключения.
- [G1 Garbage Collector, Humongous Objects (JDK 17)](https://docs.oracle.com/en/java/javase/17/gctuning/garbage-first-g1-garbage-collector1.html#GUID-D74F3CC7-CC9F-45B5-B03D-510AEEAC2DAC): как G1 обращается с большими массивами.
- [Secure Coding Guidelines for Java SE, section 6](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6): изменяемость, защитные копии и публичные статические поля.

[^jls-4-2-2]: [Java Language Specification, Java SE 21, §4.2.2 Integer Operations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.2)
[^jls-4-5-1]: [Java Language Specification, Java SE 21, §4.5.1 Type Arguments of Parameterized Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.5.1)
[^jls-4-10-3]: [Java Language Specification, Java SE 21, §4.10.3 Subtyping among Array Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.10.3)
[^jls-4-12-1]: [Java Language Specification, Java SE 21, §4.12.1 Variables of Primitive Type](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.1)
[^jls-4-12-5]: [Java Language Specification, Java SE 21, §4.12.5 Initial Values of Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.5)
[^jls-8-3-1-4]: [Java Language Specification, Java SE 21, §8.3.1.4 `volatile` Fields](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.3.1.4)
[^jls-8-4-1]: [Java Language Specification, Java SE 21, §8.4.1 Formal Parameters](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.1)
[^jls-10]: [Java Language Specification, Java SE 21, Chapter 10 Arrays (introduction)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html)
[^jls-10-1]: [Java Language Specification, Java SE 21, §10.1 Array Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.1)
[^jls-10-2]: [Java Language Specification, Java SE 21, §10.2 Array Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.2)
[^jls-10-3]: [Java Language Specification, Java SE 21, §10.3 Array Creation](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.3)
[^jls-10-4]: [Java Language Specification, Java SE 21, §10.4 Array Access](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.4)
[^jls-10-5]: [Java Language Specification, Java SE 21, §10.5 Array Store Exception](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.5)
[^jls-10-6]: [Java Language Specification, Java SE 21, §10.6 Array Initializers](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.6)
[^jls-10-7]: [Java Language Specification, Java SE 21, §10.7 Array Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.7)
[^jls-14-14-2]: [Java Language Specification, Java SE 21, §14.14.2 The enhanced `for` statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.14.2)
[^jls-15-10-1]: [Java Language Specification, Java SE 21, §15.10.1 Array Creation Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.10.1)
[^jls-15-10-2]: [Java Language Specification, Java SE 21, §15.10.2 Run-Time Evaluation of Array Creation Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.10.2)
[^jls-15-10-3]: [Java Language Specification, Java SE 21, §15.10.3 Array Access Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.10.3)
[^jls-15-10-4]: [Java Language Specification, Java SE 21, §15.10.4 Run-Time Evaluation of Array Access Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.10.4)
[^jvms-2-3-4]: [Java Virtual Machine Specification, Java SE 21, §2.3.4 The `boolean` Type](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html#jvms-2.3.4)
[^jvms-2-7]: [Java Virtual Machine Specification, Java SE 21, §2.7 Representation of Objects](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html#jvms-2.7)
[^jvms-aastore]: [Java Virtual Machine Specification, Java SE 21, §6.5 `aastore`](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.aastore)
[^arrays-api]: [Arrays (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html)
[^arrays-sort-int]: [Arrays.sort(int[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#sort(int%5B%5D))
[^arrays-sort-double]: [Arrays.sort(double[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#sort(double%5B%5D))
[^arrays-sort-object]: [Arrays.sort(Object[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#sort(java.lang.Object%5B%5D))
[^arrays-sort-comparator]: [Arrays.sort(T[], Comparator) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#sort(T%5B%5D,java.util.Comparator))
[^arrays-binarysearch]: [Arrays.binarySearch(int[], int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#binarySearch(int%5B%5D,int))
[^arrays-equals]: [Arrays.equals(int[], int[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#equals(int%5B%5D,int%5B%5D))
[^arrays-equals-object]: [Arrays.equals(Object[], Object[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#equals(java.lang.Object%5B%5D,java.lang.Object%5B%5D))
[^arrays-deepequals]: [Arrays.deepEquals(Object[], Object[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#deepEquals(java.lang.Object%5B%5D,java.lang.Object%5B%5D))
[^arrays-hashcode]: [Arrays.hashCode(int[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#hashCode(int%5B%5D))
[^arrays-fill]: [Arrays.fill(int[], int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#fill(int%5B%5D,int))
[^arrays-fill-object]: [Arrays.fill(Object[], Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#fill(java.lang.Object%5B%5D,java.lang.Object))
[^arrays-copyof]: [Arrays.copyOf(int[], int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#copyOf(int%5B%5D,int))
[^arrays-copyof-ref]: [Arrays.copyOf(T[], int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#copyOf(T%5B%5D,int))
[^arrays-copyofrange]: [Arrays.copyOfRange(int[], int, int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#copyOfRange(int%5B%5D,int,int))
[^arrays-aslist]: [Arrays.asList(T...) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#asList(T...))
[^arrays-tostring]: [Arrays.toString(int[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#toString(int%5B%5D))
[^arrays-deeptostring]: [Arrays.deepToString(Object[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#deepToString(java.lang.Object%5B%5D))
[^system-arraycopy]: [System.arraycopy (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html#arraycopy(java.lang.Object,int,java.lang.Object,int,int))
[^object-clone]: [Object.clone() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#clone())
[^object-equals]: [Object.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#equals(java.lang.Object))
[^object-tostring]: [Object.toString() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#toString())
[^class-getname]: [Class.getName() (Java SE 21 API): names of array classes](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html#getName())
[^record-equals]: [Record.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#equals(java.lang.Object))
[^objects-equals]: [Objects.equals(Object, Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#equals(java.lang.Object,java.lang.Object))
[^string-compareto]: [String.compareTo(String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#compareTo(java.lang.String))
[^integer-compare]: [Integer.compare(int, int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#compare(int,int))
[^comparator-compare]: [Comparator.compare(T, T) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html#compare(T,T))
[^math-multiplyexact]: [Math.multiplyExact(int, int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#multiplyExact(int,int))
[^arraylist]: [ArrayList (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html)
[^list-unmodifiable]: [List (Java SE 21 API): Unmodifiable Lists](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#unmodifiable)
[^list-of]: [List.of(E...) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#of(E...))
[^list-equals]: [List.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#equals(java.lang.Object))
[^collection-toarray]: [Collection.toArray(T[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#toArray(T%5B%5D))
[^atomic-8]: [java.util.concurrent.atomic package summary (Java SE 8 API)](https://docs.oracle.com/javase/8/docs/api/java/util/concurrent/atomic/package-summary.html)
[^atomic-long-array]: [AtomicLongArray (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicLongArray.html)
[^arrayelementvarhandle]: [MethodHandles.arrayElementVarHandle(Class) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/MethodHandles.html#arrayElementVarHandle(java.lang.Class))
[^varhandle]: [VarHandle (Java SE 21 API): access modes](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/VarHandle.html)
[^thread-alloc]: [com.sun.management.ThreadMXBean.getCurrentThreadAllocatedBytes() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html#getCurrentThreadAllocatedBytes())
[^java-tool-main]: [JDK 17 Tool Specifications: java, Synopsis and Description](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#description)
[^java-tool-oops]: [JDK 17 Tool Specifications: java, Advanced Runtime Options (`-XX:-UseCompressedOops`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-runtime-options-for-java)
[^java-tool-region]: [JDK 17 Tool Specifications: java, Advanced Garbage Collection Options (`-XX:G1HeapRegionSize`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-garbage-collection-options-for-java)
[^jcmd]: [JDK 17 Tool Specifications: jcmd, `GC.class_histogram`](https://docs.oracle.com/en/java/javase/17/docs/specs/man/jcmd.html#commands-for-jcmd)
[^compressed-oops]: [Java Virtual Machine Guide, Release 17: Compressed Ordinary Object Pointer](https://docs.oracle.com/en/java/javase/17/vm/java-hotspot-virtual-machine-performance-enhancements.html#GUID-932AD393-1C8C-4E50-8074-F81AD6FB2444)
[^g1-humongous]: [GC Tuning Guide, Release 17: G1, Humongous Objects](https://docs.oracle.com/en/java/javase/17/gctuning/garbage-first-g1-garbage-collector1.html#GUID-D74F3CC7-CC9F-45B5-B03D-510AEEAC2DAC)
[^g1-ergonomics]: [GC Tuning Guide, Release 17: G1, Ergonomic Defaults for G1 GC](https://docs.oracle.com/en/java/javase/17/gctuning/garbage-first-g1-garbage-collector1.html#GUID-082C967F-2DAC-4B59-8A81-0CEC6EEB9016)
[^g1-fragmentation]: [GC Tuning Guide, Release 17: G1 Tuning, Observing Full Garbage Collections and Humongous Object Fragmentation](https://docs.oracle.com/en/java/javase/17/gctuning/garbage-first-garbage-collector-tuning.html#GUID-2428DA90-B93D-48E6-B336-A849ADF1C552)
[^g1-humongous-25]: [GC Tuning Guide, Release 25: G1, Humongous Objects](https://docs.oracle.com/en/java/javase/25/gctuning/garbage-first-g1-garbage-collector1.html#GUID-D74F3CC7-CC9F-45B5-B03D-510AEEAC2DAC)
[^oom-array-size]: [Troubleshooting Guide, Release 17: The java.lang.OutOfMemoryError Error, "Requested array size exceeds VM limit"](https://docs.oracle.com/en/java/javase/17/troubleshoot/troubleshooting-memory-leaks.html#GUID-19F6D28E-75A1-4480-9879-D0932B2F305B)
[^heap-histogram]: [Troubleshooting Guide, Release 17: Heap Histograms and Heap Dumps](https://docs.oracle.com/en/java/javase/17/troubleshoot/troubleshooting-memory-leaks.html#GUID-93A2C2F1-C22C-4E76-83B8-785D3DD869E9)
[^jca-password]: [JCA Reference Guide, Release 17: Using Password-Based Encryption](https://docs.oracle.com/en/java/javase/17/security/java-cryptography-architecture-jca-reference-guide.html#GUID-C9F76AFB-6B20-45A7-B84F-96756C8A94B4)
[^secure-1-1]: [Secure Coding Guidelines for Java SE, Guideline 1-1 / DOS-1](https://www.oracle.com/java/technologies/javase/seccodeguide.html#1-1)
[^secure-2-2]: [Secure Coding Guidelines for Java SE, Guideline 2-2 / CONFIDENTIAL-2](https://www.oracle.com/java/technologies/javase/seccodeguide.html#2-2)
[^secure-2-3]: [Secure Coding Guidelines for Java SE, Guideline 2-3 / CONFIDENTIAL-3](https://www.oracle.com/java/technologies/javase/seccodeguide.html#2-3)
[^secure-6-3]: [Secure Coding Guidelines for Java SE, Guideline 6-3 / MUTABLE-3](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6-3)
[^secure-6-10]: [Secure Coding Guidelines for Java SE, Guideline 6-10 / MUTABLE-10](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6-10)
[^secure-6-12]: [Secure Coding Guidelines for Java SE, Guideline 6-12 / MUTABLE-12](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6-12)
[^arrayoop]: [OpenJDK jdk17u, `arrayOop.hpp`: layout of array objects](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/oops/arrayOop.hpp)
[^arrayssupport]: [OpenJDK jdk17u, `ArraysSupport.java`: `SOFT_MAX_ARRAY_LENGTH`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/jdk/internal/util/ArraysSupport.java)
[^jep450]: [JEP 450: Compact Object Headers (Experimental, JDK 24)](https://openjdk.org/jeps/450)
[^jep519]: [JEP 519: Compact Object Headers (JDK 25)](https://openjdk.org/jeps/519)
[^jep534]: [JEP 534: Compact Object Headers by Default (JDK 27)](https://openjdk.org/jeps/534)
[^jls-5-1-7]: [Java Language Specification, Java SE 21, §5.1.7 Boxing Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.7)
[^arrays-tostring-object]: [Arrays.toString(Object[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#toString(java.lang.Object%5B%5D))
[^compact-strings]: [Java Virtual Machine Guide, Release 17: Compact Strings](https://docs.oracle.com/en/java/javase/17/vm/java-hotspot-virtual-machine-performance-enhancements.html#GUID-D2E3DC58-D18B-4A6C-8167-4A1DFB4888E4)
[^g1-default]: [GC Tuning Guide, Release 17: Introduction to Garbage-First (G1) Garbage Collector](https://docs.oracle.com/en/java/javase/17/gctuning/garbage-first-g1-garbage-collector1.html#GUID-0394E76A-1A8F-425E-A0D0-B48A3DC82B42)
