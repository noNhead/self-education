---
topic: java.basics.methods
lang: ru
translation_of: questions.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-26
  checked_by: [verify-content]
---

# Вопросы: методы и передача параметров

> Ответьте на каждый вопрос, прежде чем открывать **Ответ**. Вопросы идут от junior- до senior-уровня, как и урок.

## `topup-wallet` Пополнение, которое работает наполовину

Что напечатает эта программа?

```java
public class Main {
    static class Wallet {
        long cents;
    }

    static void topUp(Wallet wallet, long cents) {
        wallet.cents += cents;
        cents = 0;
        wallet = new Wallet();
        wallet.cents = -1;
    }

    public static void main(String[] args) {
        Wallet w = new Wallet();
        long amount = 300;
        topUp(w, amount);
        System.out.println(w.cents + " " + amount);
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
300 300
```

Параметры — это новые переменные, инициализированные копиями аргументов.[^jls-8-4-1] `wallet` — копия ссылки из `w`, поэтому `wallet.cents += cents` меняет объект, на который ссылается `w`.[^jls-4-3-1-state] `cents = 0` меняет только копию `amount`, принадлежащую методу, а `wallet = new Wallet()` направляет на новый объект только параметр, поэтому `-1` попадает в объект, которого вызывающий код никогда не увидит.[^tut-args]

</details>

## `retry-counter` Счётчик повторов, который не считает

Что напечатает эта программа?

```java
public class Main {
    static void retry(Integer attempts, StringBuilder log) {
        attempts++;
        log.append("retry ");
        log = new StringBuilder("lost");
    }

    public static void main(String[] args) {
        Integer attempts = 1;
        StringBuilder log = new StringBuilder();
        retry(attempts, log);
        retry(attempts, log);
        System.out.println(attempts + " [" + log + "]");
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
1 [retry retry ]
```

`attempts++` распаковывает `Integer`, прибавляет 1, упаковывает сумму и сохраняет её в переменную-параметр `attempts`, которая является собственной копией метода; переменная вызывающего кода по-прежнему ссылается на `1`.[^jls-15-14-2][^jls-8-4-1] `log.append` меняет объект `StringBuilder`, на который указывают обе ссылки, поэтому видны оба вызова.[^jls-4-3-1-state] Присваивание параметру нового `StringBuilder` ничего не меняет для вызывающего кода.[^tut-args]

</details>

## `static-cart` Статический метод, который не компилируется

Этот класс не компилируется:

<!-- snippet -->
```java
public class Cart {
    private long totalCents;

    static void add(long cents) {
        totalCents += cents;
    }
}
```

`javac` сообщает `non-static variable totalCents cannot be referenced from a static context`. Каждая корзина должна хранить свою собственную сумму. Какое изменение исправляет ошибку и сохраняет это поведение?

- (a) Убрать `static` у `add` и вызывать его для корзины: `cart.add(500)`
- (b) Объявить `totalCents` как `static`, чтобы статический метод мог его использовать
- (c) Написать `this.totalCents += cents;` внутри статического метода
- (d) Объявить `totalCents` как `final`, чтобы его можно было читать из статического контекста

<details>
<summary>Ответ</summary>

- (a) ✅ Метод экземпляра вызывается для объекта, на который ссылается `this`, пока метод выполняется, поэтому он может обновить поле этой корзины.[^jls-8-4-3-2]
- (b) ❌ Это компилируется, но статическое поле принадлежит классу: все корзины делили бы одну сумму, а это нарушает требование.[^jls-8-4-3-2]
- (c) ❌ `this` запрещено в статическом методе, который вызывается без ссылки на какой-либо объект.[^jls-8-4-3-2]
- (d) ❌ `final` не делает поле статическим: это по-прежнему поле экземпляра, а у статического метода нет текущего объекта, поле которого он мог бы использовать.[^jls-8-4-3-2]

</details>

## `overload-by-return` Два метода parse

Разработчик добавляет в один класс оба метода:

<!-- snippet -->
```java
static int parseAmount(String s)  { return Integer.parseInt(s); }
static long parseAmount(String s) { return Long.parseLong(s); }
```

Что произойдёт?

- (a) Класс компилируется, и компилятор выбирает метод по типу переменной, которой присваивается результат
- (b) Класс не компилируется: у методов одинаковая сигнатура, потому что тип возвращаемого значения в неё не входит
- (c) Класс компилируется, а `parseAmount("5")` объявляется неоднозначным только там, где его вызывают
- (d) Класс компилируется, и JVM выбирает метод во время выполнения по размеру разобранного значения

<details>
<summary>Ответ</summary>

- (a) ❌ Сигнатура — это имя и типы параметров; результат не различает методы, и на выбор метода влияют только выражения-аргументы.[^jls-8-4-2][^jls-15-12-2]
- (b) ✅ У обоих сигнатура `parseAmount(String)`, а объявить в классе два метода с override-эквивалентными сигнатурами — ошибка компиляции.[^jls-8-4-2][^tut-methods] JDK 17 сообщает `method parseAmount(String) is already defined`.
- (c) ❌ Ошибка — в самих объявлениях, ещё до того, как компилируется какой-либо вызов.[^jls-8-4-2]
- (d) ❌ Метод выбирается во время компиляции, а эти два метода вообще не могут существовать вместе.[^jls-8-4-9][^jls-8-4-2]

</details>

## `varargs-calls` Вызовы метода с varargs

Дан `static long total(long... amounts)`. Какие вызовы компилируются? Выберите все подходящие варианты.

- (a) `total()`
- (b) `total(1, 2)`
- (c) `total(new long[] {1, 2})`
- (d) `total(new int[] {1, 2})`
- (e) `total(1L, 2)`

<details>
<summary>Ответ</summary>

- (a) ✅ Метод с varargs можно вызвать без аргументов; метод получает пустой массив.[^tut-args][^jls-15-12-4-2]
- (b) ✅ Каждый `int` расширяется до `long`, и аргументы передаются в новом `long[]`.[^jls-15-12-4-2][^jls-5-3]
- (c) ✅ Аргумент на позиции varargs, который можно присвоить `long[]`, передаётся как сам массив.[^jls-15-12-4-2]
- (d) ❌ `int[]` — не `long[]`, и он не может быть и одним элементом `long...`; JDK 17 сообщает `method total in class … cannot be applied to given types`.[^jls-5-3]
- (e) ✅ `1L` и `2` (расширенное до `long`) становятся элементами массива.[^jls-15-12-4-2]

</details>

## `explain-pass-by-value` Передаёт ли Java по значению?

Интервьюер спрашивает: «Java передаёт параметры по значению или по ссылке? Покажите на примере». Ответьте так, как ответили бы на собеседовании, затем сверьтесь с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** Java всегда передаёт по значению. При вызове метода каждый параметр — это новая переменная, инициализированная копией значения аргумента. Для примитива это само число, поэтому изменение параметра не меняет переменную вызывающего кода. Для объекта значение — это ссылка, поэтому метод получает копию ссылки на тот же объект: он может изменить поля объекта, и вызывающий код это увидит, но присваивание параметру нового объекта меняет только копию. Поэтому метод `swap(a, b)` не может поменять местами переменные вызывающего кода.[^jls-8-4-1][^jls-4-3-1][^tut-args]

В вашем ответе было:

- [i1] Параметры — новые переменные, инициализированные копиями значений аргументов
- [i2] Для ссылочного типа копируемое значение — ссылка на тот же объект
- [i3] Изменения состояния объекта через параметр видны вызывающему коду
- [i4] Присваивание параметру (нового объекта или значения) никогда не влияет на переменную вызывающего кода
- [i5] Пример: `swap` или метод, который переприсваивает свой параметр

</details>

## `overload-phases` Какая перегрузка выполнится?

Что напечатает эта программа?

```java
public class Main {
    static String f(long x)    { return "long"; }
    static String f(Integer x) { return "Integer"; }
    static String f(Object x)  { return "Object"; }
    static String f(int... x)  { return "int..."; }

    public static void main(String[] args) {
        int i = 1;
        Integer boxed = 2;
        short s = 3;
        System.out.println(f(i));
        System.out.println(f(boxed));
        System.out.println(f(s));
        System.out.println(f());
        System.out.println(f(i, i));
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
long
Integer
long
int...
int...
```

Фаза 1 разрешает расширение, но не упаковку и не varargs.[^jls-15-12-2][^jls-5-3] Для `f(i)` в фазе 1 применим только `f(long)`, поэтому расширение побеждает упаковку. Для `f(boxed)` в фазе 1 применимы и `f(Integer)`, и `f(Object)` — через тождественное преобразование и через расширяющее ссылочное преобразование, а `Integer` более специфичен, чем `Object`.[^jls-15-12-2-5] `short` тоже расширяется до `long` в фазе 1. `f()` и `f(i, i)` не подходят ни к одному методу с фиксированной арностью, поэтому `f(int...)` находит только фаза 3, вызов с переменной арностью.[^jls-15-12-2]

</details>

## `pay-overloads` Перегрузка, которая выглядит более специфичной

```java
public class Main {
    static String pay(long amount, Object meta)    { return "pay(long, Object)"; }
    static String pay(Integer amount, String meta) { return "pay(Integer, String)"; }

    public static void main(String[] args) {
        System.out.println(pay(5, "card"));
    }
}
```

Что произойдёт при компиляции и запуске?

- (a) Программа напечатает `pay(long, Object)`
- (b) Программа напечатает `pay(Integer, String)`, потому что `String` более специфичен, чем `Object`
- (c) Программа не компилируется: вызов неоднозначен
- (d) Программа компилируется, а выбор зависит от класса `"card"` во время выполнения

<details>
<summary>Ответ</summary>

- (a) ✅ В фазе 1 `pay(long, Object)` применим через расширение обоих аргументов (`int → long`, `String → Object`). `pay(Integer, String)` требует упаковки, которую разрешает только фаза 2, а фаза 2 так и не выполняется, потому что фаза 1 нашла метод.[^jls-15-12-2][^jls-5-3]
- (b) ❌ Специфичность сравнивается только между методами, применимыми в одной и той же фазе; `pay(Integer, String)` не применим в фазе 1.[^jls-15-12-2][^jls-15-12-2-5]
- (c) ❌ Неоднозначность возникает среди нескольких методов, применимых в фазе, которая нашла кандидатов; здесь фаза 1 нашла ровно один.[^jls-15-12-2]
- (d) ❌ Перегрузки выбираются во время компиляции по типам аргументов во время компиляции.[^jls-8-4-9]

</details>

## `static-type-overload` Перегрузки и статические типы

Что напечатает эта программа?

```java
public class Main {
    static String describe(Object o)       { return "Object"; }
    static String describe(CharSequence c) { return "CharSequence"; }
    static String describe(String s)       { return "String"; }

    public static void main(String[] args) {
        Object o = "EUR";
        CharSequence cs = "EUR";
        System.out.println(describe(o));
        System.out.println(describe(cs));
        System.out.println(describe("EUR"));
        System.out.println(describe(null));
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
Object
CharSequence
String
String
```

Решает тип каждого аргумента во время компиляции; то, что во время выполнения в каждой переменной лежит `String`, значения не имеет.[^jls-8-4-9] Для `null` применимы все три метода, а `String` — подтип `CharSequence`, который является подтипом `Object`, поэтому наиболее специфичен `describe(String)`.[^jls-15-12-2-5]

</details>

## `local-slot` Куда попадает параметр?

Какой индекс локальной переменной хранит параметр `fee`, когда выполняется `deposit` в этом классе?

<!-- snippet -->
```java
public class Acc {
    private long balance;

    void deposit(long amount, int fee) {
        balance += amount - fee;
    }
}
```

Введите индекс числом.

<details>
<summary>Ответ</summary>

**Ответ:** `3`

`deposit` — метод экземпляра, поэтому локальная переменная 0 хранит `this`, а параметры идут начиная с индекса 1. `long` занимает две локальные переменные, поэтому `amount` занимает 1 и 2, а `fee` находится в 3.[^jvms-2-6-1] `javap -c` на JDK 17 показывает `lload_1` для `amount` и `iload_3` для `fee`.[^javap]

</details>

## `frames-true` Фреймы и стек

Какие утверждения верны для Java-кода на JDK 17? Варианты (a), (b), (c) и (e) используют модель фреймов и стеков из спецификации JVM. Выберите все подходящие варианты.

- (a) Каждый вызов метода получает собственный фрейм с собственными локальными переменными
- (b) Фрейм уничтожается, когда его вызов завершается, — возвращает ли метод значение или выбрасывает исключение
- (c) Потоки, выполняющие один и тот же метод, используют общие фреймы
- (d) Хвостово-рекурсивный метод никогда не выбрасывает `StackOverflowError`, потому что JIT превращает хвостовые вызовы в циклы
- (e) Когда потоку, выполняющему Java-код, нужен стек JVM больше разрешённого, JVM выбрасывает `StackOverflowError`

<details>
<summary>Ответ</summary>

- (a) ✅ Новый фрейм создаётся при каждом вызове метода, и у каждого фрейма свой массив локальных переменных.[^jvms-2-6]
- (b) ✅ Фрейм уничтожается, когда вызов его метода завершается, нормально или аварийно.[^jvms-2-6]
- (c) ❌ У каждого потока собственный стек, а на фрейм, созданный потоком, не может ссылаться никакой другой поток.[^jvms-2-5-2][^jvms-2-6]
- (d) ❌ На JDK 17 хвостово-рекурсивный `sumTo(n - 1, acc + n)` всё равно переполняет стек на глубине десять миллионов, даже с `-Xss64m`, как показывает пример `TailCall` из урока.
- (e) ✅ Именно это условие спецификация JVM определяет для `StackOverflowError`.[^jvms-2-5-2]

</details>

## `explain-overload-resolution` Как компилятор выбирает перегрузку?

Интервьюер спрашивает: «В классе несколько перегрузок одного метода. Как компилятор решает, какую из них использует вызов, и чем это отличается от переопределения?» Ответьте так, как ответили бы на собеседовании, затем сверьтесь с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** Выбор делается во время компиляции по количеству аргументов и их типам во время компиляции. Компилятор ищет в три фазы. Фаза 1 разрешает только тождественные и расширяющие преобразования, без упаковки и без varargs. Если ничего не подходит, фаза 2 разрешает также упаковку и распаковку. Только после этого фаза 3 разрешает varargs. Среди методов, найденных в фазе, выбирается наиболее специфичный — тот, типы параметров которого являются подтипами типов параметров остальных; если такого нет, вызов неоднозначен и не компилируется. Дескриптор выбранного метода записывается в байт-код. Переопределение устроено иначе: реализация из какого класса выполнится для этой сигнатуры, решается во время выполнения по классу объекта.[^jls-15-12-2][^jls-15-12-2-5][^jls-8-4-9]

В вашем ответе было:

- [i1] Решение принимается во время компиляции по типам аргументов во время компиляции
- [i2] Фаза 1: только расширение, без упаковки и varargs
- [i3] Фаза 2 добавляет упаковку и распаковку; фаза 3 добавляет varargs
- [i4] Побеждает наиболее специфичный метод; если единственного наиболее специфичного нет, это ошибка компиляции из-за неоднозначности
- [i5] Переопределение разрешается во время выполнения по классу объекта

</details>

## `blocked-ids` Список блокировок, который всех пропускает

Платёжный сервис хранит идентификаторы заблокированных клиентов в `Set<Long>`:

<!-- snippet -->
```java
Set<Long> blockedIds = new HashSet<>(loadBlockedIds());   // contains 42L
int customerId = request.customerId();     // 42
if (blockedIds.contains(customerId)) {
    reject();
}
```

Код компилируется без предупреждений, но клиент 42 никогда не отклоняется. Почему?

- (a) `customerId` упаковывается в `Integer`, а `Long.equals` возвращает `true` только для `Long`, поэтому множество его никогда не находит
- (b) `contains` сравнивает через `==`, а кэшируются только упакованные значения от -128 до 127, поэтому большие id не находятся
- (c) `Set.contains` распаковывает аргумент и сравнивает хеш-коды, которые у `int` и `long` различаются
- (d) JIT убирает `if` при оптимизации, потому что множество неизменяемое

<details>
<summary>Ответ</summary>

- (a) ✅ `contains` принимает `Object`, поэтому `int` упаковывается в `Integer` (фаза 2). `contains` использует `equals`, а `Long.equals` возвращает `true`, только если аргумент — `Long` с тем же значением.[^collection-contains][^long-equals][^jls-15-12-2] Передача `(long) customerId` упаковывает значение в `Long`, как показывает пример `ApiSurprises` из урока.
- (b) ❌ `contains` определён через `Objects.equals`, а не через `==`.[^collection-contains]
- (c) ❌ `contains` принимает `Object`: ничего не распаковывается, а сравнение определяется через `equals`.[^collection-contains]
- (d) ❌ Результат следует из упаковки, которую выбрал компилятор, и из контракта `equals`, а не из оптимизации; на JDK 17 та же проверка возвращает `false` и с `-Xint`, когда ничего не компилируется.[^jls-15-12-2][^java-xint]

</details>

## `soe-trace` StackOverflowError в журналах

После релиза в журналах сервиса для некоторых запросов появляется `java.lang.StackOverflowError`. В трассировке стека ровно 1024 фрейма (строки `at …`), и все они чередуют `Customer.toString` и `Order.toString` (со вспомогательными методами конкатенации строк между ними); ни одного фрейма контроллера или фреймворка нет. JVM работает с флагами по умолчанию. Как правильно это прочитать и что сделать дальше?

- (a) Два метода вызывают друг друга по кругу; трассировка обрезана по умолчанию значением `MaxJavaStackTraceDepth`, 1024 фрейма, поэтому точки входа нет. Разорвите цикл в `toString`, а если нужна точка входа, воспроизведите ошибку с `-XX:MaxJavaStackTraceDepth=0`
- (b) Запросам нужен стек глубже 1 МБ; увеличьте `-Xss` в продакшене до 64 МБ, чтобы рекурсия успела завершиться
- (c) Перехватите `StackOverflowError` в контроллере и верните ответ без описания, потому что после этой ошибки JVM полностью восстанавливается
- (d) JIT перестал встраивать `toString` после 1024 вложенных вызовов; увеличьте `-XX:MaxInlineLevel`, чтобы вызовы встраивались, а не использовали стек

<details>
<summary>Ответ</summary>

- (a) ✅ HotSpot сохраняет не более `MaxJavaStackTraceDepth` фреймов на исключение, по умолчанию 1024, и это вершина стека, поэтому видна только повторяющаяся часть.[^max-trace-depth][^throwable-trace] Два метода `toString`, которые печатают друг друга, уходят в бесконечную рекурсию, что воспроизводит пример `Cycle` из урока.
- (b) ❌ Цикл ссылок рекурсивен бесконечно: в примере `Cycle` даже полная трассировка примерно из 5000 фреймов — лишь место, где закончился стек. Больший стек только сдвигает предел и увеличивает стек и остальных потоков сервиса.[^java-xss]
- (c) ❌ `StackOverflowError` — это `VirtualMachineError`, и он может прервать метод на середине изменения состояния; JEP 270 защищает только помеченные аннотацией критические секции в привилегированном коде JDK.[^vme][^jep270]
- (d) ❌ `MaxInlineLevel` ограничивает, сколько вложенных вызовов C2 встраивает в один скомпилированный метод (по умолчанию 15); места на стеке для бесконечного цикла он не создаёт.[^c2-inline]

</details>

## `deep-tree` Законно глубокое дерево

Сервис на JDK 21 с 400 платформенными потоками импортирует деревья категорий от партнёров. Некоторые деревья законно имеют глубину 200 000 уровней, и рекурсивный обход выбрасывает на них `StackOverflowError`. Какое изменение убирает зависимость от размера стека потока, не меняя размер стека остальных 399 потоков?

- (a) Переписать обход в цикл с явным `ArrayDeque` ожидающих узлов
- (b) Запускать JVM с `-Xss256m`
- (c) Выполнять каждый обход в виртуальном потоке, стек которого лежит в куче и не имеет ограничения глубины
- (d) Перехватить `StackOverflowError` и повторить обход один раз, после того как JIT скомпилирует метод

<details>
<summary>Ответ</summary>

- (a) ✅ Ожидающие узлы хранятся в объекте в куче, а не во фреймах, поэтому глубину ограничивает память кучи, а не стек потока; пример `Iterative` из урока так обходит миллион вложенных узлов.[^jvms-2-5-3]
- (b) ❌ `-Xss` задаёт размер стека для потоков JVM, а не для одного потока, поэтому больший стек получат все 400 потоков.[^java-xss]
- (c) ❌ Стеки виртуальных потоков лежат в куче, но растут только до заданного размера стека платформенного потока, а в G1 стек, достигший половины региона, уже может вызвать `StackOverflowError`.[^jep444]
- (d) ❌ Повтор может дойти до несколько иной глубины (запуски `Depth` в уроке различаются между собой), но предел остаётся, а продолжать работу после этой ошибки небезопасно.[^jep270]

</details>

## `new-overload` Новая перегрузка в общей библиотеке

В общей библиотеке аудита есть `public static String record(Object event)`. Версия 2 добавляет `public static String record(String event)` и сохраняет старый метод. Биллинговый сервис, который вызывает `Audit.record("payment accepted")`, **не** перекомпилируется; команда эксплуатации только заменяет JAR библиотеки на версию 2 и перезапускает сервис. Какой метод использует вызов?

- (a) `record(Object)`, пока биллинговый сервис не перекомпилируют с версией 2; после этого — `record(String)`
- (b) Сразу `record(String)`, потому что JVM выбирает наиболее специфичную перегрузку при связывании вызова
- (c) Никакой: вызов падает с `NoSuchMethodError`, потому что класс изменился
- (d) Это зависит от класса аргумента во время выполнения, который проверяется при каждом вызове

<details>
<summary>Ответ</summary>

- (a) ✅ Сигнатура каждого вызова была определена при компиляции вызывающего кода, а во время выполнения разрешение перегрузки не происходит, поэтому существующие двоичные файлы продолжают вызывать `record(Object)`; перекомпиляция вызывающего кода выбирает более специфичный `record(String)`.[^jls-13-4-23] Пример `Audit` из урока показывает ровно это на JDK 17.
- (b) ❌ Существующие двоичные файлы не используют новые методы, даже если они применимы и более специфичны.[^jls-13-4-23]
- (c) ❌ `record(Object)` по-прежнему существует, а добавление перегрузок не нарушает совместимость с уже существующими двоичными файлами.[^jls-13-4-23]
- (d) ❌ Перегрузки выбираются во время компиляции по типам во время компиляции; класс во время выполнения использует только переопределение.[^jls-8-4-9]

</details>

## `huge-mapper` Эндпоинт, который никогда не прогревается

Один эндпоинт сервиса остаётся медленным, сколько бы сервис ни работал; все остальные после прогрева быстрые. Эндпоинт вызывает сгенерированный метод маппинга размером около 12 000 байт байт-кода. С `-XX:+PrintCompilation` (в остальном флаги по умолчанию) этот метод ни разу не появляется в выводе, а методы, которые его вызывают, появляются. Какая причина наиболее вероятна?

- (a) С `-XX:+DontCompileHugeMethods`, который включён по умолчанию, HotSpot не компилирует методы больше 8000 байт байт-кода, поэтому метод остаётся в интерпретаторе
- (b) Кэш кода заполнен, поэтому JIT-компиляторы перестали компилировать новые методы
- (c) Метод больше `MaxInlineSize` (35 байт), а методы, которые нельзя встроить, никогда не компилируются
- (d) Сгенерированный код всегда выполняется с `-Xint`, что отключает компиляцию для этого класса

<details>
<summary>Ответ</summary>

- (a) ✅ `DontCompileHugeMethods` включён по умолчанию, `HugeMethodLimit` равен 8000, и `can_be_compiled` возвращает `false` для более крупных методов.[^huge-method] Пример из урока размером 9002 байта не появлялся в `-XX:+PrintCompilation`, пока не был указан `-XX:-DontCompileHugeMethods`. Исправление — разбить метод (или изменить генератор).
- (b) ❌ Когда кэш кода заполняется, HotSpot печатает предупреждение, что он заполнен и компилятор отключён, и компиляция останавливается для всех новых методов; здесь вызывающие методы по-прежнему компилируются.[^code-cache-full]
- (c) ❌ `MaxInlineSize` ограничивает, какие вызываемые методы встраиваются в вызывающий; метод, слишком большой для встраивания, всё равно компилируется сам по себе.[^java-jit-inline][^c2-inline]
- (d) ❌ `-Xint` — опция для всей JVM, которая отключает компиляцию всего байт-кода, а не режим для отдельного класса.[^java-xint]

</details>

## `merge-helpers` Объединить маленькие методы ради скорости

На ревью кода для горячего пути скоринга платежей коллега предлагает объединить двадцать маленьких приватных вспомогательных методов (каждый от 10 до 30 байт байт-кода) в один метод размером около 900 байт, «чтобы избежать накладных расходов на вызов». Сервис работает на HotSpot JDK 17 с флагами по умолчанию. Что говорит о предложении поведение HotSpot?

- (a) Вспомогательные методы достаточно малы, чтобы встраиваться в скомпилированные вызывающие методы, поэтому их вызовы обычно и так исчезают; объединённый метод в 900 байт больше `FreqInlineSize` (325 байт на x64), поэтому C2 не встроит его в его собственные вызывающие методы
- (b) Каждый вызов создаёт фрейм даже в скомпилированном коде, поэтому объединение убирает двадцать фреймов на запрос и однозначно быстрее
- (c) C2 встраивает только один уровень вложенных вызовов, поэтому вспомогательные методы нужно объединить вручную, чтобы они оптимизировались
- (d) Методы больше 325 байт никогда не JIT-компилируются, поэтому объединённый метод выполнялся бы в интерпретаторе

<details>
<summary>Ответ</summary>

- (a) ✅ Встраивание включено по умолчанию; C2 встраивает вызываемые методы размером до `MaxInlineSize` (35 байт), а часто вызываемые — до `FreqInlineSize` (325 на JDK 17 для x64) и отклоняет более крупные горячие вызываемые методы с сообщением «hot method too big».[^java-jit-inline][^c2-inline]
- (b) ❌ Небольшие вызываемые методы — кандидаты на встраивание в скомпилированный вызывающий метод, которое убирает вызов; вывод `-XX:+PrintInlining` в уроке показывает 10-байтовый метод с пометкой `inline (hot)`.[^java-jit-inline]
- (c) ❌ `MaxInlineLevel` по умолчанию — 15 вложенных вызовов; `MaxRecursiveInlineLevel`, равный 1, относится только к рекурсивным вызовам.[^c2-inline]
- (d) ❌ `FreqInlineSize` ограничивает встраивание, а не компиляцию. По умолчанию не компилируются только методы больше `HugeMethodLimit`, 8000 байт.[^huge-method]

</details>

[^jls-4-3-1]: [Java Language Specification, Java SE 17, §4.3.1 Objects](https://docs.oracle.com/javase/specs/jls/se17/html/jls-4.html#jls-4.3.1)
[^jls-4-3-1-state]: [Java Language Specification, Java SE 17, §4.3.1 Objects (two variables referring to the same object)](https://docs.oracle.com/javase/specs/jls/se17/html/jls-4.html#jls-4.3.1-300)
[^jls-5-3]: [Java Language Specification, Java SE 17, §5.3 Invocation Contexts](https://docs.oracle.com/javase/specs/jls/se17/html/jls-5.html#jls-5.3)
[^jls-8-4-1]: [Java Language Specification, Java SE 17, §8.4.1 Formal Parameters](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4.1)
[^jls-8-4-2]: [Java Language Specification, Java SE 17, §8.4.2 Method Signature](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4.2)
[^jls-8-4-3-2]: [Java Language Specification, Java SE 17, §8.4.3.2 static Methods](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4.3.2)
[^jls-8-4-9]: [Java Language Specification, Java SE 17, §8.4.9 Overloading](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4.9)
[^jls-13-4-23]: [Java Language Specification, Java SE 17, §13.4.23 Method and Constructor Overloading](https://docs.oracle.com/javase/specs/jls/se17/html/jls-13.html#jls-13.4.23)
[^jls-15-12-2]: [Java Language Specification, Java SE 17, §15.12.2 Compile-Time Step 2: Determine Method Signature](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.12.2)
[^jls-15-12-2-5]: [Java Language Specification, Java SE 17, §15.12.2.5 Choosing the Most Specific Method](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.12.2.5)
[^jls-15-12-4-2]: [Java Language Specification, Java SE 17, §15.12.4.2 Evaluate Arguments](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.12.4.2)
[^jls-15-14-2]: [Java Language Specification, Java SE 17, §15.14.2 Postfix Increment Operator ++](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.14.2)
[^jvms-2-5-2]: [JVM Specification, Java SE 17, §2.5.2 Java Virtual Machine Stacks](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.5.2)
[^jvms-2-5-3]: [JVM Specification, Java SE 17, §2.5.3 Heap](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.5.3)
[^jvms-2-6]: [JVM Specification, Java SE 17, §2.6 Frames](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.6)
[^jvms-2-6-1]: [JVM Specification, Java SE 17, §2.6.1 Local Variables](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.6.1)
[^tut-args]: [The Java Tutorials: Passing Information to a Method or a Constructor](https://docs.oracle.com/javase/tutorial/java/javaOO/arguments.html)
[^tut-methods]: [The Java Tutorials: Defining Methods (Overloading Methods)](https://docs.oracle.com/javase/tutorial/java/javaOO/methods.html)
[^javap]: [JDK 17 Tool Specifications: javap (`-c`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/javap.html)
[^java-xss]: [JDK 17 Tool Specifications: java, Extra Options (`-Xss`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#extra-options-for-java)
[^java-xint]: [JDK 17 Tool Specifications: java, Extra Options (`-Xint`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#extra-options-for-java)
[^java-jit-inline]: [JDK 17 Tool Specifications: java, Advanced JIT Compiler Options (`MaxInlineSize`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-jit-compiler-options-for-java)
[^vme]: [VirtualMachineError (Java SE 17 API)](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/VirtualMachineError.html)
[^throwable-trace]: [Throwable (Java SE 17 API): `getStackTrace()`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Throwable.html#getStackTrace())
[^list-remove]: [List (Java SE 17 API): `remove(int)` and `remove(Object)`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/List.html#remove(int))
[^collection-contains]: [Collection (Java SE 17 API): `contains(Object)`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Collection.html#contains(java.lang.Object))
[^long-equals]: [Long (Java SE 17 API): `equals(Object)`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Long.html#equals(java.lang.Object))
[^jep270]: [JEP 270: Reserved Stack Areas for Critical Sections (JDK 9)](https://openjdk.org/jeps/270)
[^jep444]: [JEP 444: Virtual Threads (JDK 21), Memory use and interaction with garbage collection](https://openjdk.org/jeps/444)
[^huge-method]: [OpenJDK jdk17u, `compiler_globals.hpp` (`DontCompileHugeMethods`, `HugeMethodLimit`) and `compilationPolicy.cpp` (`CompilationPolicy::can_be_compiled`)](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/compiler/compiler_globals.hpp)
[^max-trace-depth]: [OpenJDK jdk17u, `globals.hpp`: `MaxJavaStackTraceDepth`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/globals.hpp)
[^c2-inline]: [OpenJDK jdk17u, `c2_globals.hpp` (`MaxInlineLevel`, `MaxRecursiveInlineLevel`), `c2_globals_x86.hpp` (`FreqInlineSize`) and `bytecodeInfo.cpp` (`InlineTree::should_inline`)](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/opto/bytecodeInfo.cpp)
[^code-cache-full]: [OpenJDK jdk17u, `codeCache.cpp`: `CodeCache::report_codemem_full`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/code/codeCache.cpp)
