---
topic: java.basics.arrays
lang: ru
translation_of: questions.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-26
  checked_by: [verify-content]
---

# Вопросы: массивы

> Ответьте на каждый вопрос, прежде чем открывать **Ответ**. Вопросы идут от junior- до senior-уровня, как и урок. Код выполняется на JDK 17.

## `default-values` Значения по умолчанию и длина

Что выведет эта программа?

```java
public class Defaults {
    static int[] counts = new int[3];

    public static void main(String[] args) {
        String[] names = new String[2];
        boolean[] flags = new boolean[2];
        double[] rates = new double[1];
        counts[counts.length - 1] += 5;
        System.out.println(counts[0] + " " + counts[2] + " " + counts.length);
        System.out.println(names[1] + " " + flags[0] + " " + rates[0]);
        System.out.println(names.length + flags.length);
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
0 5 3
null false 0.0
4
```

Каждый компонент массива начинается со значения по умолчанию своего типа: `0` для `int`, `null` для `String`, `false` для `boolean`, `0.0` для `double`. Это верно для любого массива, в том числе созданного внутри метода; значение до использования нужно присвоить только самим локальным переменным.[^jls-4-12-5] Последний допустимый индекс — `length - 1`, поэтому `counts[2]` — тот компонент, который стал равен 5.[^jls-10-4] `names.length + flags.length` складывает две длины типа `int`: 2 + 2 = 4.[^jls-10-7]

</details>

## `off-by-one-loop` Цикл, который начинается с 1

<!-- snippet -->
```java
int[] fees = {5, 10, 15};
int sum = 0;
for (int i = 1; i <= fees.length; i++) {
    sum += fees[i];
}
System.out.println(sum);
```

Что произойдёт при выполнении этого кода?

- (a) Он напечатает `30`
- (b) Он напечатает `25`
- (c) Он выбросит `ArrayIndexOutOfBoundsException`, когда `i` станет 3, и ничего не напечатает
- (d) Он не скомпилируется, потому что условие цикла сравнивает `i` с `fees.length`

<details>
<summary>Ответ</summary>

- (a) ❌ Цикл пропускает индекс 0 (число 5), а затем заходит на шаг дальше; он никогда не завершается нормально.[^jls-10-4]
- (b) ❌ После `i = 2` `sum` равна 25, но цикл продолжается с `i = 3`, и это обращение выбрасывает исключение до того, как дело дойдёт до `println`.[^jls-15-10-4]
- (c) ✅ Допустимые индексы — от 0 до 2. Каждое обращение проверяется во время выполнения, и индекс 3 выбрасывает `ArrayIndexOutOfBoundsException` (на JDK 17: `Index 3 out of bounds for length 3`).[^jls-10-4] Исправление — `for (int i = 0; i < fees.length; i++)`.
- (d) ❌ `fees.length` — обычное поле типа `int`, поэтому сравнение с `i` компилируется; границы проверяются при выполнении программы, а не компилятором.[^jls-10-7][^jls-10-4]

</details>

## `copy-or-alias` Три способа «скопировать»

Что выведет эта программа?

```java
import java.util.Arrays;

public class Copies {
    public static void main(String[] args) {
        int[] limits = {100, 200, 300};
        int[] same = limits;
        int[] copy = limits.clone();
        int[] bigger = Arrays.copyOf(limits, 5);
        limits[0] = 1;
        same[1] = 2;
        copy[2] = 3;
        System.out.println(Arrays.toString(limits));
        System.out.println(Arrays.toString(copy));
        System.out.println(Arrays.toString(bigger));
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
[1, 2, 300]
[100, 200, 3]
[100, 200, 300, 0, 0]
```

`same = limits` копирует ссылку, поэтому `same[1] = 2` меняет тот единственный массив, на который ссылаются оба имени.[^jls-10-2] `clone()` создаёт новый массив с теми же значениями, поэтому последующие изменения с одной стороны не затрагивают другую.[^jls-10-7] `Arrays.copyOf(limits, 5)` создаёт новый массив длины 5, дополненный нулями, из значений на момент вызова.[^arrays-copyof]

</details>

## `binary-search-miss` Ключ, которого нет

<!-- snippet -->
```java
int[] thresholds = {10, 20, 30, 40};
int result = Arrays.binarySearch(thresholds, 25);
```

Чему равен `result`? Ответьте числом.

<details>
<summary>Ответ</summary>

**Ответ:** -3.

Массив отсортирован, как того требует `binarySearch`. Числа 25 в нём нет, поэтому метод возвращает `-(insertion point) - 1`. Точка вставки (insertion point) — индекс первого элемента, большего ключа: 30, по индексу 2. Значит, результат равен −2 − 1 = −3. Отрицательный результат всегда означает «не найдено».[^arrays-binarysearch]

</details>

## `print-contents` Печать массива

`int[] ids = {3, 1, 2};` Какая строка напечатает `[3, 1, 2]`?

- (a) `System.out.println(ids);`
- (b) `System.out.println(Arrays.toString(ids));`
- (c) `System.out.println(Arrays.deepToString(ids));`
- (d) `System.out.println(ids.toString());`

<details>
<summary>Ответ</summary>

- (a) ❌ Это печатает `ids.toString()`, который массивы наследуют от `Object`: имя класса `[I`, `@` и хеш-код в шестнадцатеричном виде, например `[I@1b6d3586`.[^jls-10-7][^object-tostring][^class-getname]
- (b) ✅ `Arrays.toString(int[])` перечисляет элементы в квадратных скобках через `", "`.[^arrays-tostring]
- (c) ❌ `deepToString` принимает `Object[]`, а `int[]` — не `Object[]` (его супертипы — `Object`, `Cloneable` и `java.io.Serializable`), поэтому эта строка не компилируется на JDK 17: `int[] cannot be converted to Object[]`.[^arrays-deeptostring][^jls-4-10-3]
- (d) ❌ То же, что (a): `Object.toString`, а не содержимое.[^object-tostring]

</details>

## `explain-copying` Как скопировать массив?

Интервьюер спрашивает: «Как скопировать массив в Java? Чем отличаются `b = a`, `a.clone()`, `Arrays.copyOf` и `System.arraycopy`?» Ответьте так, как ответили бы на собеседовании, затем сверьтесь с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** `b = a` ничего не копирует: переменная-массив хранит ссылку, поэтому оба имени ссылаются на один и тот же массив, и изменение через одно видно через другое. `a.clone()` создаёт новый массив того же типа и длины с теми же значениями компонентов. `Arrays.copyOf(a, n)` создаёт новый массив длины `n`, обрезая исходный или дополняя его значениями по умолчанию, — так массив «увеличивают»; `copyOfRange` копирует часть. `System.arraycopy` копирует диапазон в уже существующий массив и работает, даже когда источник и приёмник — один и тот же массив, а диапазоны перекрываются. Все они делают поверхностную копию: в массиве ссылок или двумерном массиве объекты, на которые есть ссылки, и строки остаются общими, а не копируются.[^jls-10-2][^jls-10-7][^arrays-copyof][^arrays-copyofrange][^system-arraycopy]

В вашем ответе было:

- [i1] `b = a` копирует ссылку, поэтому обе переменные ссылаются на один массив
- [i2] `clone()` создаёт новый массив того же типа и длины с теми же значениями
- [i3] `Arrays.copyOf` создаёт новый массив выбранной длины, обрезанный или дополненный значениями по умолчанию
- [i4] `System.arraycopy` копирует диапазон в существующий массив, в том числе с перекрытием внутри одного массива
- [i5] Все они делают поверхностную копию: объекты, на которые есть ссылки, и строки двумерного массива общие

</details>

## `nested-equality` Сравнение двумерных массивов

<!-- snippet -->
```java
int[][] a = {{1, 2}, {3}};
int[][] b = {{1, 2}, {3}};
```

Какие выражения равны `true`? Выберите все подходящие.

- (a) `a.equals(b)`
- (b) `Arrays.equals(a, b)`
- (c) `Arrays.deepEquals(a, b)`
- (d) `Arrays.equals(a[0], b[0])`
- (e) `a[1] == b[1]`

<details>
<summary>Ответ</summary>

- (a) ❌ Массивы не переопределяют `equals`; `Object.equals` даёт `true` только для того же самого объекта, а `a` и `b` — два разных массива.[^jls-10-7][^object-equals]
- (b) ❌ `Arrays.equals(Object[], Object[])` сравнивает элементы через `Objects.equals`, то есть собственным `equals` строк, а это снова идентичность: строки `a` и `b` — разные массивы.[^arrays-equals-object][^objects-equals]
- (c) ✅ `deepEquals` сравнивает вложенные массивы по содержимому, на любой глубине.[^arrays-deepequals]
- (d) ✅ `a[0]` и `b[0]` — это `int[]`, так что это `Arrays.equals(int[], int[])`: одинаковая длина, одинаковые элементы в том же порядке.[^arrays-equals]
- (e) ❌ Каждый инициализатор массива создаёт новые массивы, в том числе вложенный `{3}`, поэтому `a[1]` и `b[1]` — разные объекты, а `==` сравнивает ссылки.[^jls-10-6][^jls-15-21-3]

</details>

## `clone-2d` Клонирование сетки

Что выведет эта программа?

```java
import java.util.Arrays;

public class Rows {
    public static void main(String[] args) {
        int[][] grid = {{1, 2}, {3, 4}};
        int[][] copy = grid.clone();
        copy[0][0] = 9;
        copy[1] = new int[] {7, 7};
        System.out.println(Arrays.deepToString(grid));
        System.out.println(Arrays.deepToString(copy));
        System.out.println(grid[0] == copy[0]);
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
[[9, 2], [3, 4]]
[[9, 2], [7, 7]]
true
```

Клон многомерного массива создаёт только новый внешний массив; строки общие.[^jls-10-7] Поэтому `copy[0][0] = 9` записывает в ту строку, на которую ссылается и `grid[0]`, и `grid[0] == copy[0]` равно `true`. `copy[1] = new int[] {7, 7}` заменяет компонент только нового внешнего массива, поэтому `grid[1]` по-прежнему ссылается на `{3, 4}`. `deepToString` печатает содержимое строк.[^arrays-deeptostring]

</details>

## `array-store` Массив Integer за Object[]

<!-- snippet -->
```java
Object[] values = new Integer[2];
values[0] = 1;
values[1] = "2";
```

Что произойдёт?

- (a) Код не скомпилируется: `String` нельзя сохранить в массив `Integer`
- (b) Код скомпилируется; третья строка выбросит `ArrayStoreException` во время выполнения
- (c) Код скомпилируется; третья строка выбросит `ClassCastException` во время выполнения
- (d) Код скомпилируется и выполнится; в `values[1]` окажется `"2"`, потому что тип переменной — `Object[]`

<details>
<summary>Ответ</summary>

- (a) ❌ Компилятор проверяет по типу переменной, `Object[]`, а `String` — это `Object`. `Integer[]` можно присвоить `Object[]`, потому что типы массивов ковариантны.[^jls-4-10-3][^jls-10-2]
- (b) ✅ Каждая запись в массив ссылочного типа проверяется во время выполнения по фактическому типу компонентов массива, `Integer`. `String` с ним несовместим по присваиванию, поэтому запись выбрасывает `ArrayStoreException` (`java.lang.ArrayStoreException: java.lang.String` на JDK 17).[^jls-10-5][^jvms-aastore] `values[0] = 1` работает: `1` упаковывается в `Integer`.
- (c) ❌ При неверной записи в массив выбрасывается `ArrayStoreException`; никакого приведения типа здесь нет.[^jls-10-5]
- (d) ❌ Объект массива по-прежнему `Integer[]`; тип переменной не меняет объект.[^jls-10-5]

</details>

## `aslist-behaviour` Что возвращает Arrays.asList

<!-- snippet -->
```java
String[] codes = {"EUR", "USD"};
List<String> list = Arrays.asList(codes);
```

Какие утверждения верны? Выберите все подходящие.

- (a) `list.add("GBP")` выбрасывает `UnsupportedOperationException`
- (b) После `list.set(0, "CHF")` `codes[0]` равен `"CHF"`
- (c) После `codes[1] = "JPY"` `list.get(1)` по-прежнему равен `"USD"`, потому что `asList` скопировал массив
- (d) `Arrays.asList(new int[] {1, 2}).size()` равен `2`
- (e) `new ArrayList<>(list)` — список, который может расти

<details>
<summary>Ответ</summary>

- (a) ✅ Размер списка фиксирован; методы, которые изменили бы размер, выбрасывают `UnsupportedOperationException`.[^arrays-aslist]
- (b) ✅ Список опирается на массив: изменения через список видны в массиве.[^arrays-aslist]
- (c) ❌ Ничего не копируется; изменения массива тоже видны в списке, поэтому `list.get(1)` равен `"JPY"`.[^arrays-aslist]
- (d) ❌ `asList` — обобщённый метод, а аргумент типа не может быть примитивным типом, поэтому `T` — это `int[]`: результат — `List<int[]>` с одним элементом.[^arrays-aslist][^jls-4-5-1]
- (e) ✅ Копирующий конструктор `ArrayList` создаёт независимый список изменяемого размера.[^arraylist]

</details>

## `byte-array-key` Кэш, в который никогда не попадаешь

Сервис кэширует счета по дайджесту SHA-256 токена карты:

<!-- snippet -->
```java
Map<byte[], Account> byDigest = new HashMap<>();
byDigest.put(sha256(token), account);
// later, for the same token:
Account cached = byDigest.get(sha256(token));
```

Для одного и того же токена `sha256` возвращает новый `byte[]` с теми же 32 байтами, но `cached` всегда `null`. Почему?

- (a) Массивы наследуют `equals` и `hashCode` от `Object`, поэтому другой массив с теми же байтами — другой ключ
- (b) `byte` знаковый, поэтому один и тот же дайджест при каждом вычислении получает другой хеш-код
- (c) `HashMap` сравнивает ключи-массивы через `Arrays.equals`, но только для массивов `int`
- (d) `byte[]` не может быть аргументом типа, поэтому карта молча превращает ключ в `Object`

<details>
<summary>Ответ</summary>

- (a) ✅ Тип массива не переопределяет ни `equals`, ни `hashCode`; `Object.equals` даёт `true` только для того же самого объекта, поэтому поиск с новым массивом ничего не находит.[^jls-10-7][^object-equals] Используйте ключ с `equals` и `hashCode` по содержимому, например `String` или небольшой класс на основе `Arrays.equals` и `Arrays.hashCode`.[^arrays-hashcode]
- (b) ❌ Знаковость байтов здесь ничего не меняет. Даже при равных хеш-кодах `HashMap` нужно ещё, чтобы `equals` для ключей давал `true`, а для двух разных массивов `Object.equals` даёт `false`.[^jls-10-7][^object-equals]
- (c) ❌ Ни один тип массива не переопределяет `equals`, каким бы ни был тип его компонентов; `Arrays.equals` используется, только если вызвать его явно.[^jls-10-7]
- (d) ❌ `byte[]` — ссылочный тип, поэтому он может быть аргументом типа, и код компилируется в таком виде.[^jls-4-5-1][^jls-10]

</details>

## `explain-array-vs-list` Массив или ArrayList?

Интервьюер спрашивает: «Когда вы используете массив, а когда — `ArrayList`?» Ответьте так, как ответили бы на собеседовании, затем сверьтесь с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** У массива фиксированная длина, заданная при создании; `ArrayList` — массив изменяемого размера, который растёт автоматически, с амортизированным константным временем `add`. Массив может хранить примитивы напрямую, а `List` хранит ссылки, поэтому значения `int` упаковываются в `Integer`, и это стоит по объекту на значение. Массивы ковариантны и проверяют запись во время выполнения (`ArrayStoreException`), а обобщённые типы инвариантны и проверяются компилятором. У массивов `equals` и `hashCode` по идентичности; `List` сравнивает свои элементы по порядку. Поэтому массив я использую для фиксированного числа примитивных значений, больших числовых данных и низкоуровневых буферов, а `List` — для коллекций, размер которых меняется, для значений, которые передаются между компонентами, и когда нужны API коллекций и стримов.[^jls-10-2][^arraylist][^jls-4-5-1][^jls-10-5][^jls-10-7][^list-equals]

В вашем ответе было:

- [i1] У массива фиксированная длина; `ArrayList` растёт, с амортизированным константным временем `add`
- [i2] Массивы хранят примитивы напрямую; `List` нужны упакованные значения
- [i3] Массивы ковариантны и проверяются во время выполнения; обобщённые типы инвариантны и проверяются при компиляции
- [i4] Массивы сравниваются по идентичности; `List` сравнивает свои элементы
- [i5] Обоснованный выбор: массивы — для данных фиксированного размера или больших объёмов примитивов, `List` — для меняющегося размера и API

</details>

## `histogram-boxed-ids` 40 миллионов ID в гистограмме кучи

Сервис сверки на JDK 17 (64 бита, настройки по умолчанию, куча 8 ГБ) хранит 40 миллионов идентификаторов транзакций в `List<Long>`. `jcmd <pid> GC.class_histogram` начинается так:

```text
 num     #instances         #bytes  class name (module)
-------------------------------------------------------
   1:      40000000      960000000  java.lang.Long (java.base@17.0.11)
   2:           826      186967112  [Ljava.lang.Object; (java.base@17.0.11)
```

Какое изменение сильнее всего уменьшит память под ID, сохранив все ID?

- (a) Хранить ID в `long[]` нужного размера
- (b) Вызвать `trimToSize()` у `ArrayList`
- (c) Хранить ID в `Long[]` нужного размера
- (d) Поднять `-Xmx` до 16 ГБ

<details>
<summary>Ответ</summary>

- (a) ✅ `long[]` хранит сами значения: 8 байт на ID плюс один 16-байтовый заголовок в этой JVM, около 320 МБ вместо примерно 1,15 ГБ.[^jls-10][^jls-4-12-1] Гистограмма показывает, куда уходят 1,15 ГБ: 24 байта на каждый объект `Long` плюс `Object[]` ссылок, в котором их держит `ArrayList`.[^class-getname][^arraylist]
- (b) ❌ `trimToSize` уменьшает ёмкость внутреннего массива до размера списка;[^arraylist-trim] в лучшем случае он уберёт свободные ячейки из 187 МБ `Object[]`, а 960 МБ объектов `Long` останутся.
- (c) ❌ `Long[]` по-прежнему хранит ссылку на каждый ID, и каждая ссылка указывает на отдельный объект `Long`.[^jls-10][^jls-5-1-7] Экономится только свободная ёмкость списка.
- (d) ❌ Большая куча даёт тем же данным больше места; меньше они от этого не становятся.

</details>

## `humongous-export` Паузы после релиза выгрузки в CSV

После релиза, который собирает каждую выгрузку CSV в памяти как `byte[]` размером около 3 МБ, сервис на JDK 17 с G1 и кучей 4 ГБ (регионы по 2 МБ) пишет в журнал много таких строк:

```text
[gc,heap] GC(812) Humongous regions: 410->12
[gc     ] GC(812) Pause Young (Concurrent Start) (G1 Humongous Allocation) 2950M->1210M(4096M) 9.871ms
```

Какое объяснение наиболее вероятно?

- (a) Каждый буфер выгрузки занимает не меньше половины региона, поэтому он humongous-объект: выделяется сразу в старом поколении как смежные регионы, а его выделение может раньше времени запустить параллельный цикл
- (b) Буферы выгрузки копируются между survivor-регионами при каждой молодой сборке, и из-за этого копирования паузы частые
- (c) Буферы слишком велики для сжатых указателей, поэтому JVM выключила сжатые указатели, и куча заполнилась
- (d) Массивы больше 1 МБ выделяются вне кучи Java, и G1 делает паузы, чтобы освободить эту нативную память

<details>
<summary>Ответ</summary>

- (a) ✅ Объект размером в половину региона или больше — humongous; он выделяется в старом поколении как последовательность смежных регионов, а G1 при каждом humongous-выделении проверяет порог заполнения кучи и может сразу запустить параллельный цикл. Признаки — причина `G1 Humongous Allocation` и счётчик `Humongous regions`. Массив в 3 МБ к тому же занимает два целых региона по 2 МБ, и остаток последнего не используется, пока массив не будет освобождён.[^g1-humongous][^g1-fragmentation] Исправления: собирать выгрузку частями или передавать её потоком, увеличить `-XX:G1HeapRegionSize` или увеличить кучу.[^g1-fragmentation]
- (b) ❌ Humongous-объекты не находятся в молодом поколении, и в JDK 17 G1 их никогда не перемещает.[^g1-humongous]
- (c) ❌ Сжатые указатели зависят от размера кучи, а не от размера объектов: это 32-битные смещения, которые используются для куч примерно до 32 ГБ.[^compressed-oops][^java-tool-oops]
- (d) ❌ Массивы выделяются из кучи со сборкой мусора, какого бы размера они ни были.[^jvms-newarray][^g1-humongous]

</details>

## `size-overflow` Отрицательный размер массива из запроса

Эндпоинт отчётов выделяет `new byte[rows * cols]`, где `rows` и `cols` — значения `int` из запроса. Запрос с `rows=50000&cols=50000` завершается так:

```text
java.lang.NegativeArraySizeException: -1794967296
```

Какие изменения правильны? Выберите все подходящие.

- (a) Проверять `rows` и `cols` по максимумам для конкретного случая до выделения памяти
- (b) Вычислять размер через `Math.multiplyExact(rows, cols)`, чтобы переполнение выбрасывало `ArithmeticException`
- (c) Вычислять размер как `(int) ((long) rows * cols)`
- (d) Перехватывать `NegativeArraySizeException` и повторять с `new byte[Math.abs(rows * cols)]`
- (e) Выделять `new byte[(long) rows * cols]`, чтобы размер не мог переполниться

<details>
<summary>Ответ</summary>

- (a) ✅ Secure Coding Guidelines от Oracle говорят, что недоверенные размеры и измерения может понадобиться проверять перед выделением памяти (Guideline 1-1). Байтовый массив в 2,5 ГБ далеко за пределами любого разумного отчёта.[^secure-1-1]
- (b) ✅ `multiplyExact` выбрасывает исключение, когда результат переполняет `int`, вместо того чтобы завернуться в отрицательное число.[^math-multiplyexact]
- (c) ❌ Умножение теперь выполняется в `long`, но приведение обратно к `int` оставляет младшие 32 бита: снова получается −1794967296.[^jls-5-1-3]
- (d) ❌ Переполненное произведение уже неверно; его модуль, 1 794 967 296, — другой и всё ещё огромный размер.[^jls-4-2-2]
- (e) ❌ Размерности массива после продвижения должны быть `int`; размерность типа `long` — ошибка компиляции (`possible lossy conversion from long to int` в javac из JDK 17).[^jls-15-10-1]

</details>

## `public-static-array` Публичный массив валют

Ревью безопасности помечает эту строку в общей платёжной библиотеке:

<!-- snippet -->
```java
public static final String[] ALLOWED_CURRENCIES = {"EUR", "USD", "GBP"};
```

В чём риск и какое исправление его устраняет?

- (a) Любой код может заменить элементы, например `ALLOWED_CURRENCIES[0] = "XXX"`, потому что `final` фиксирует только ссылку; отдавайте немодифицируемый `List.of(...)` или возвращайте копию из метода
- (b) Массив константен, потому что поле `final`; ревью ошибается, и ничего менять не нужно
- (c) Риск реален, и обёртка поля в `Arrays.asList(ALLOWED_CURRENCIES)` делает его доступным только для чтения
- (d) Объекты `String` неизменяемы, поэтому массив не может измениться; неправильно только соглашение об именовании

<details>
<summary>Ответ</summary>

- (a) ✅ Компонент массива никогда не считается `final`, даже если массив получен через `final`-переменную.[^jls-15-10-3] Secure Coding Guidelines называют массивы изменяемыми значениями, которые легко упустить в полях `public static final`, и рекомендуют хранить там немодифицируемые значения, такие как `List.of(...)`, или отдавать копию, сделанную через `clone()` или `Arrays.copyOf`.[^secure-6-10][^secure-6-12]
- (b) ❌ `final` не даёт присвоить полю другой массив; компонентам по-прежнему можно присваивать значения.[^jls-15-10-3]
- (c) ❌ `Arrays.asList` возвращает список, опирающийся на массив: `set` доходит до массива, то есть изменение возможно в обе стороны.[^arrays-aslist][^secure-6-12]
- (d) ❌ Строки измениться не могут, но компоненты массива можно заставить ссылаться на другие строки.[^jls-15-10-3]

</details>

## `explain-balance-memory` 50 миллионов балансов в памяти

Интервьюер спрашивает: «Риск-сервис держит в памяти 50 миллионов балансов счетов, на JDK 17, 64 бита, настройки по умолчанию, куча меньше 32 ГБ. Сравните `long[]`, `Long[]` или `ArrayList<Long>` и `long[][]` с одноэлементной строкой на каждый счёт. Что вы выберете и как проверите свою оценку?» Ответьте, затем сверьтесь с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** `long[]` хранит сами значения: по 8 байт плюс один 16-байтовый заголовок, около 400 МБ. `Long[]` или `ArrayList<Long>` хранит 4-байтовую сжатую ссылку на каждый баланс плюс отдельный объект `Long` примерно в 24 байта, около 1,4 ГБ, а `ArrayList` добавляет свободную ёмкость и копирования по мере роста. `long[][]` с одноэлементными строками так же плох: каждая строка — отдельный массив с заголовком, 24 байта на строку плюс 4-байтовая ссылка, снова около 1,4 ГБ. Поэтому я выберу `long[]` (или несколько, с индексом по номеру счёта). Массив в 400 МБ — humongous-объект G1, который выделяется как смежные регионы старого поколения; куски меньше половины региона humongous не являются, ценой ещё одного вычисления индекса. Проверю измерениями: гистограммой классов (`[J` против `java.lang.Long`) или счётчиками выделений, потому что точные размеры зависят от JVM и её настроек, например сжатых указателей и компактных заголовков объектов.[^jls-10][^arrayoop][^compressed-oops][^jls-15-10-2][^g1-humongous][^heap-histogram][^jep519]

В вашем ответе было:

- [i1] `long[]`: 8 байт на баланс плюс один заголовок, около 400 МБ
- [i2] `Long[]` / `ArrayList<Long>`: ссылка плюс отдельный объект `Long` на каждое значение, около 1,4 ГБ
- [i3] `long[][]` с крошечными строками: заголовок на каждую строку, поэтому так же дорого, как упаковка
- [i4] Один огромный массив — humongous-объект G1; куски меньше половины региона этого избегают
- [i5] Проверка гистограммой классов или измерениями выделений, потому что размеры зависят от настроек JVM

</details>

[^jls-4-2-2]: [Java Language Specification, Java SE 21, §4.2.2 Integer Operations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.2)
[^jls-4-5-1]: [Java Language Specification, Java SE 21, §4.5.1 Type Arguments of Parameterized Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.5.1)
[^jls-4-10-3]: [Java Language Specification, Java SE 21, §4.10.3 Subtyping among Array Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.10.3)
[^jls-4-12-1]: [Java Language Specification, Java SE 21, §4.12.1 Variables of Primitive Type](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.1)
[^jls-4-12-5]: [Java Language Specification, Java SE 21, §4.12.5 Initial Values of Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.5)
[^jls-5-1-3]: [Java Language Specification, Java SE 21, §5.1.3 Narrowing Primitive Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.3)
[^jls-5-1-7]: [Java Language Specification, Java SE 21, §5.1.7 Boxing Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.7)
[^jls-10]: [Java Language Specification, Java SE 21, Chapter 10 Arrays (introduction)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html)
[^jls-10-2]: [Java Language Specification, Java SE 21, §10.2 Array Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.2)
[^jls-10-4]: [Java Language Specification, Java SE 21, §10.4 Array Access](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.4)
[^jls-10-5]: [Java Language Specification, Java SE 21, §10.5 Array Store Exception](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.5)
[^jls-10-6]: [Java Language Specification, Java SE 21, §10.6 Array Initializers](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.6)
[^jls-10-7]: [Java Language Specification, Java SE 21, §10.7 Array Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.7)
[^jls-15-10-1]: [Java Language Specification, Java SE 21, §15.10.1 Array Creation Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.10.1)
[^jls-15-10-2]: [Java Language Specification, Java SE 21, §15.10.2 Run-Time Evaluation of Array Creation Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.10.2)
[^jls-15-10-3]: [Java Language Specification, Java SE 21, §15.10.3 Array Access Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.10.3)
[^jls-15-10-4]: [Java Language Specification, Java SE 21, §15.10.4 Run-Time Evaluation of Array Access Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.10.4)
[^jls-15-21-3]: [Java Language Specification, Java SE 21, §15.21.3 Reference Equality Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.3)
[^jvms-aastore]: [Java Virtual Machine Specification, Java SE 21, §6.5 `aastore`](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.aastore)
[^jvms-newarray]: [Java Virtual Machine Specification, Java SE 21, §6.5 `newarray`](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.newarray)
[^arrays-binarysearch]: [Arrays.binarySearch(int[], int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#binarySearch(int%5B%5D,int))
[^arrays-equals]: [Arrays.equals(int[], int[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#equals(int%5B%5D,int%5B%5D))
[^arrays-equals-object]: [Arrays.equals(Object[], Object[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#equals(java.lang.Object%5B%5D,java.lang.Object%5B%5D))
[^arrays-deepequals]: [Arrays.deepEquals(Object[], Object[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#deepEquals(java.lang.Object%5B%5D,java.lang.Object%5B%5D))
[^arrays-hashcode]: [Arrays.hashCode(int[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#hashCode(int%5B%5D))
[^arrays-copyof]: [Arrays.copyOf(int[], int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#copyOf(int%5B%5D,int))
[^arrays-copyofrange]: [Arrays.copyOfRange(int[], int, int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#copyOfRange(int%5B%5D,int,int))
[^arrays-aslist]: [Arrays.asList(T...) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#asList(T...))
[^arrays-tostring]: [Arrays.toString(int[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#toString(int%5B%5D))
[^arrays-deeptostring]: [Arrays.deepToString(Object[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#deepToString(java.lang.Object%5B%5D))
[^system-arraycopy]: [System.arraycopy (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html#arraycopy(java.lang.Object,int,java.lang.Object,int,int))
[^object-equals]: [Object.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#equals(java.lang.Object))
[^object-tostring]: [Object.toString() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#toString())
[^objects-equals]: [Objects.equals(Object, Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#equals(java.lang.Object,java.lang.Object))
[^class-getname]: [Class.getName() (Java SE 21 API): names of array classes](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html#getName())
[^math-multiplyexact]: [Math.multiplyExact(int, int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#multiplyExact(int,int))
[^arraylist]: [ArrayList (Java SE 21 API): class description and constructors](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html)
[^arraylist-trim]: [ArrayList.trimToSize() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html#trimToSize())
[^list-equals]: [List.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#equals(java.lang.Object))
[^compressed-oops]: [Java Virtual Machine Guide, Release 17: Compressed Ordinary Object Pointer](https://docs.oracle.com/en/java/javase/17/vm/java-hotspot-virtual-machine-performance-enhancements.html#GUID-932AD393-1C8C-4E50-8074-F81AD6FB2444)
[^java-tool-oops]: [JDK 17 Tool Specifications: java, Advanced Runtime Options (`-XX:-UseCompressedOops`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-runtime-options-for-java)
[^g1-humongous]: [GC Tuning Guide, Release 17: G1, Humongous Objects](https://docs.oracle.com/en/java/javase/17/gctuning/garbage-first-g1-garbage-collector1.html#GUID-D74F3CC7-CC9F-45B5-B03D-510AEEAC2DAC)
[^g1-fragmentation]: [GC Tuning Guide, Release 17: G1 Tuning, Observing Full Garbage Collections and Humongous Object Fragmentation](https://docs.oracle.com/en/java/javase/17/gctuning/garbage-first-garbage-collector-tuning.html#GUID-2428DA90-B93D-48E6-B336-A849ADF1C552)
[^heap-histogram]: [Troubleshooting Guide, Release 17: Heap Histograms](https://docs.oracle.com/en/java/javase/17/troubleshoot/troubleshooting-memory-leaks.html#GUID-93A2C2F1-C22C-4E76-83B8-785D3DD869E9)
[^secure-1-1]: [Secure Coding Guidelines for Java SE, Guideline 1-1 / DOS-1](https://www.oracle.com/java/technologies/javase/seccodeguide.html#1-1)
[^secure-6-10]: [Secure Coding Guidelines for Java SE, Guideline 6-10 / MUTABLE-10](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6-10)
[^secure-6-12]: [Secure Coding Guidelines for Java SE, Guideline 6-12 / MUTABLE-12](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6-12)
[^arrayoop]: [OpenJDK jdk17u, `arrayOop.hpp`: layout of array objects](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/oops/arrayOop.hpp)
[^jep519]: [JEP 519: Compact Object Headers (JDK 25)](https://openjdk.org/jeps/519)
