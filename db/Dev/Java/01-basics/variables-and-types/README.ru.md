---
id: java.basics.variables-and-types
lang: ru
title: "Переменные, примитивные и ссылочные типы"
outcomes:
  junior:
    - "Выбирать примитивный тип для значения и знать его диапазон"
    - "Объяснять разницу между примитивом и ссылкой"
    - "Предсказывать целочисленное переполнение и округление чисел с плавающей точкой"
  middle:
    - "Предсказывать результат расширяющих и сужающих преобразований, числового продвижения и составного присваивания"
    - "Объяснять упаковку, кэш классов-обёрток и NullPointerException при распаковке"
    - "Правильно сравнивать числа с плавающей точкой, в том числе NaN и ноль со знаком"
  senior:
    - "Выбирать числовые типы для сумм и идентификаторов, которые выходят за границы сервиса"
    - "Находить в продакшен-коде тихое переполнение и преобразования с потерей и превращать их в явные ошибки"
    - "Оценивать затраты памяти и выделений на упаковку и решать, когда её избегать"
translation_of: README.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-25
  checked_by: [verify-content]
---

# Переменные, примитивные и ссылочные типы

> **Почему это важно:** любое значение в Java-программе — это либо примитив, либо ссылка, и от этого зависит, что копирует присваивание, что сравнивает `==` и что может быть `null`. Junior-разработчику это нужно, чтобы с первого дня писать правильный код. Middle-разработчику нужны правила преобразований и упаковки, чтобы отлаживать неправильные числа и `NullPointerException`. Senior-инженеру — потому что тихое переполнение, потеря точности и накладные расходы на упаковку могут обернуться неверными балансами, упавшими запросами и нехваткой памяти в платёжных системах.

## TL;DR

- Java — статически типизированный язык: у каждой переменной есть тип, известный во время компиляции. Типы бывают **примитивными** (`boolean` и семь числовых типов) или **ссылочными**; значения ссылочных типов — это ссылки на объекты или `null`.[^jls-4][^jls-4-1]
- Присваивание примитива копирует значение; присваивание ссылки копирует ссылку, поэтому две переменные могут ссылаться на один и тот же объект.[^jls-4-3-1]
- Целочисленная арифметика **переполняется тихо**: `Integer.MAX_VALUE + 1` равно `Integer.MIN_VALUE`. `float` и `double` — двоичные числа IEEE 754, поэтому `0.1` хранится неточно.[^jls-4-2-2][^jls-15-18-2][^jls-4-2-3][^bigdecimal-double]
- Расширяющее преобразование может терять точность (`long` в `double`), приведение к меньшему целочисленному типу оставляет только младшие биты, а `+=` содержит скрытое приведение.[^jls-5-1-2][^jls-5-1-3][^jls-15-26-2]
- Упаковка (boxing) превращает примитив в объект класса-обёртки. Гарантированно кэшируются только значения от -128 до 127, поэтому `==` для обёрток ненадёжно, а распаковка `null` выбрасывает `NullPointerException`.[^integer-valueof][^jls-5-1-8]
- В продакшене выбирайте типы по диапазону на границах: методы `Math.*Exact` превращают переполнение в исключение, а целые числа больше 2^53 − 1 не гарантированно переживут путь через JavaScript-клиент или другой JSON-парсер, который использует binary64.[^math-api][^rfc8259-6][^ecma-safe]

## Junior: переменные, восемь примитивных типов и ссылки

### Объявление переменной

Переменная — это место хранения, у которого есть тип. Java **статически типизирована**: у каждой переменной и каждого выражения есть тип, известный во время компиляции, и тип ограничивает значения, которые может хранить переменная, и операции над ними.[^jls-4-12][^jls-4]

```java title="Declare.java"
public class Declare {
    static int transfers;           // a field: starts at 0
    static String lastCurrency;     // a field: starts at null

    public static void main(String[] args) {
        int amountCents = 1_250;    // a local variable with an initializer
        long accountId = 9_000_000_001L;
        double rate = 1.0825;
        boolean active = true;
        char grade = 'A';
        var fee = 35;               // var: the type (int) comes from the initializer
        final int maxRetries = 3;   // final: can be assigned only once

        System.out.println(transfers + " " + lastCurrency);
        System.out.println(amountCents + fee + " " + accountId + " " + rate);
        System.out.println(active + " " + grade + " " + maxRetries);
    }
}
```

Вывод:

```text
0 null
1285 9000000001 1.0825
true A 3
```

Что показывает пример:

- **Поля получают значения по умолчанию**: `0` для числовых типов, `false` для `boolean`, `'\u0000'` для `char` и `null` для ссылочных типов. То же верно для элементов массивов.[^jls-4-12-5]
- **Локальные переменные — нет.** Локальной переменной нужно дать значение до того, как её прочитают, и компилятор проверяет это по правилам определённого присваивания (definite assignment).[^jls-4-12-5][^jls-16] Чтение `int balance;` до присваивания — ошибка компиляции; JDK 17 сообщает `error: variable balance might not have been initialized`.
- **`var`** (начиная с Java 10) объявляет локальную переменную, тип которой выводится из инициализатора. Это работает только для локальных переменных с инициализатором, но не для полей, параметров методов или возвращаемых типов.[^jep286] `var x;` без инициализатора и `var y = null;` — ошибки компиляции.[^jls-14-4][^jls-14-4-1] Переменная по-прежнему статически типизирована: `fee` выше имеет тип `int`.
- **`final`** означает, что переменной можно присвоить значение только один раз.[^jls-4-12-4]

### Восемь примитивных типов

Примитивные типы — это `boolean` и числовые типы: целочисленные `byte`, `short`, `int`, `long` и `char` и типы с плавающей точкой `float` и `double`.[^jls-4]

| Тип | Значения | Диапазон | По умолчанию |
|-----|----------|----------|--------------|
| `byte` | 8-битное целое со знаком | от -128 до 127 | `0` |
| `short` | 16-битное целое со знаком | от -32 768 до 32 767 | `0` |
| `int` | 32-битное целое со знаком | от -2 147 483 648 до 2 147 483 647 | `0` |
| `long` | 64-битное целое со знаком | от -9 223 372 036 854 775 808 до 9 223 372 036 854 775 807 | `0L` |
| `char` | 16-битное целое без знака, кодовая единица UTF-16 | от 0 до 65 535 (от `'\u0000'` до `'\uffff'`) | `'\u0000'` |
| `float` | IEEE 754 binary32 | примерно ±3,4 × 10^38 | `0.0f` |
| `double` | IEEE 754 binary64 | примерно ±1,8 × 10^308 | `0.0d` |
| `boolean` | `true` или `false` | два значения | `false` |

Размеры, диапазоны и форматы: JLS §4.2 и §4.2.1; значения по умолчанию: §4.12.5.[^jls-4-2][^jls-4-2-1][^jls-4-12-5] Наибольшие конечные значения — `Float.MAX_VALUE`, (2 − 2^-23) · 2^127, и `Double.MAX_VALUE`, (2 − 2^-52) · 2^1023.[^float-max][^double-max]

У литералов тоже есть типы:[^jls-3-10-1][^jls-3-10-2]

- Целочисленный литерал имеет тип `int`, если он не заканчивается на `L` (или `l`, которую легко спутать с `1`, поэтому пишите `L`). `3_000_000_000` не компилируется, даже если его присваивают `long`; `3_000_000_000L` компилируется.
- Подчёркивания между цифрами разрешены и нужны только для удобства чтения: `1_250` — это `1250`.
- Литерал, который начинается с `0`, — **восьмеричный**: `010` — это 8. Шестнадцатеричный начинается с `0x`, двоичный — с `0b`.
- Литерал с плавающей точкой имеет тип `double`, если он не заканчивается на `f` или `F`.

Выбор следует из диапазонов: `int` хватает для счётчиков и индексов примерно до 2,1 миллиарда; значению, которое может вырасти больше (идентификатору, сумме в центах, времени в миллисекундах), нужен `long`. `char` хранит одну кодовую единицу UTF-16, а символ выше U+FFFF занимает две,[^jls-3-1] поэтому `char` — не всегда целый символ; текст разбирается в уроке [Строки](../strings/).

### Примитивы хранят значения, ссылки указывают на объекты

Значения ссылочного типа — это **ссылки** на объекты (экземпляр класса или массив) или особая ссылка `null`, которая не указывает ни на какой объект.[^jls-4-3-1] Поэтому два вида переменных ведут себя по-разному, когда их копируют:

```java title="References.java"
public class References {
    static class Account {
        long balanceCents;
    }

    public static void main(String[] args) {
        long a = 100;
        long b = a;                  // copies the value
        b = 200;
        System.out.println(a + " " + b);

        Account first = new Account();
        first.balanceCents = 100;
        Account second = first;      // copies the reference, not the object
        second.balanceCents = 200;
        System.out.println(first.balanceCents + " " + second.balanceCents);
        System.out.println(first == second);

        Account third = new Account();
        third.balanceCents = 200;
        System.out.println(first == third);
    }
}
```

Вывод:

```text
100 200
200 200
true
false
```

Диаграмма показывает состояние в конце: `a` и `b` — отдельные значения, `first` и `second` ссылаются на один объект `Account`, а `third` — на другой. Когда две переменные ссылаются на один объект, изменение через одну видно через другую.[^jls-4-3-1]

```mermaid
flowchart LR
  a["a: 100"]
  b["b: 200"]
  first["first"] -->|"ссылается на"| acc1["Account: balanceCents = 200"]
  second["second"] -->|"ссылается на"| acc1
  third["third"] -->|"ссылается на"| acc2["Account: balanceCents = 200"]
```

Три следствия:

- Для ссылок `==` сравнивает **идентичность**: результат `true`, только если обе ссылаются на один и тот же объект (или обе равны `null`), а не если два объекта содержат одинаковые данные.[^jls-15-21-3] Сравнивать содержимое — задача `equals`, который определяет равенство по значению;[^jls-4-3-2] он разбирается в уроке этапа 02 об `equals()` и `hashCode()`, а строки — в уроке [Строки](../strings/).
- `final`-ссылка всегда ссылается на один и тот же объект, но сам объект по-прежнему может меняться.[^jls-4-12-4] Как сделать объект неизменяемым — тема урока [Неизменяемые объекты](../../02-oop/immutability/).
- `null` может быть только у ссылочных переменных. Примитивная переменная всегда хранит значение своего типа.[^jls-4-12-1][^jls-4-12-2]

Где в памяти живут объекты и локальные переменные (куча, стек) — тема про JVM: см. [Память JVM](../../09-jvm/memory-areas/).

### Переполнение и округление: первое знакомство

```java title="Limits.java"
public class Limits {
    public static void main(String[] args) {
        int max = Integer.MAX_VALUE;
        System.out.println(max);
        System.out.println(max + 1);     // overflow: wraps around
        System.out.println(0.1 + 0.2);   // binary rounding
        double total = 0;
        for (int i = 0; i < 10; i++) {
            total += 0.1;
        }
        System.out.println(total);
    }
}
```

Вывод:

```text
2147483647
-2147483648
0.30000000000000004
0.9999999999999999
```

- Целочисленные операторы никак не сообщают о переполнении. Когда сложение `int` переполняется, результат — это младшие 32 бита точной суммы, поэтому её знак неверен.[^jls-4-2-2][^jls-15-18-2]
- Значения `double` — двоичные дроби. `0.1` нельзя точно представить как `double` (и вообще как двоичную дробь конечной длины),[^bigdecimal-double] поэтому каждая операция округляет до ближайшего представимого значения,[^jls-15-17-1] и маленькие ошибки накапливаются.

Поэтому `double` плохо подходит для денег. Урок этапа 03 [Числа и деньги](../../03-core-apis/bigdecimal-and-money/) разбирает `BigDecimal` и округление.

## Middle: преобразования, продвижение и упаковка

### Расширение и сужение

Java преобразует примитивные типы друг в друга в двух направлениях.[^jls-5-1-2][^jls-5-1-3]

- **Расширяющее** преобразование идёт к типу с бо́льшим диапазоном: `byte` → `short` → `int` → `long` → `float` → `double`, а также `char` → `int`. Оно выполняется неявно при присваивании и никогда не выбрасывает исключений.[^jls-5-1-2][^jls-5-2]
- **Сужающее** преобразование идёт в обратную сторону и обычно требует явного приведения, например `(int) x` (два исключения — ниже). Оно тоже никогда не выбрасывает исключений: информация может теряться молча.[^jls-5-1-3]

Диаграмма показывает расширяющие преобразования. Пунктирные стрелки — те, что могут терять точность: `int` → `float`, `long` → `float` и `long` → `double`.[^jls-5-1-2]

```mermaid
flowchart LR
  byte --> short --> int --> long
  char --> int
  int -.-> float
  long -.-> float
  long -.-> double
  int --> double
  float --> double
```

Программа показывает оба направления:

```java title="Conversions.java"
public class Conversions {
    public static void main(String[] args) {
        int big = 16_777_217;
        float f = big;                          // widening, loses precision
        System.out.println(f);
        long id = 9_007_199_254_740_993L;
        double d = id;                          // widening, loses precision
        System.out.println(d);
        System.out.println((byte) 200);         // keeps the low 8 bits
        System.out.println((int) 3_000_000_000L); // keeps the low 32 bits
        System.out.println((int) 19.99);        // rounds toward zero
        System.out.println((int) -19.99);
        System.out.println((int) 1e20);         // too large: the largest int
        System.out.println((int) Double.NaN);   // NaN becomes 0
    }
}
```

Вывод:

```text
1.6777216E7
9.007199254740992E15
-56
-1294967296
19
-19
2147483647
0
```

Правила, которые стоят за каждой строкой:[^jls-5-1-2][^jls-5-1-3]

- У `float` 24 бита точности, у `double` — 53,[^jls-4-2-3] поэтому не каждое `int` помещается во `float` и не каждое `long` — в `double`. Результат — ближайшее представимое значение, без какого-либо предупреждения.
- Сужение одного целочисленного типа до другого оставляет только младшие биты, поэтому знак и величина могут измениться.
- Сужение значения с плавающей точкой до целого округляет к нулю; слишком большие или слишком маленькие значения становятся наибольшим или наименьшим `int` (или `long`), а NaN становится 0.

### Числовое продвижение и составное присваивание

Перед арифметической операцией операнды **продвигаются** (numeric promotion; обёртки сначала распаковываются): если хотя бы один — `double`, оба становятся `double`; иначе если хотя бы один — `float`, оба становятся `float`; иначе если хотя бы один — `long`, оба становятся `long`; иначе оба становятся `int`.[^jls-5-6] Поэтому `byte + byte` — это `int`:

<!-- snippet -->
```java
byte a = 10, b = 20;
byte sum = a + b;
```

```text
error: incompatible types: possible lossy conversion from int to byte
```

`byte theAnswer = 42;` всё же компилируется благодаря особому правилу: **константное выражение** типа `int` можно сузить при присваивании, если его значение помещается в тип переменной.[^jls-5-2]

Составное присваивание `E1 op= E2` означает `E1 = (T) ((E1) op (E2))`, где `T` — тип `E1`.[^jls-15-26-2] Приведение скрыто, поэтому компилятор не возражает:

```java title="Compound.java"
public class Compound {
    public static void main(String[] args) {
        byte b = 10;
        b += 300;                    // b = (byte) (b + 300)
        System.out.println(b);
        short s = 3;
        s += 4.6;                    // s = (short) (s + 4.6)
        System.out.println(s);
        int total = 0;
        total += 3_000_000_000L;     // compiles; the long is narrowed to int
        System.out.println(total);
    }
}
```

Вывод:

```text
54
7
-1294967296
```

### Переполнение происходит до расширения

Тип арифметического выражения определяется его операндами, а не переменной, которая получает результат.[^jls-4-2-2] Эта строка вычисляет 30 дней в миллисекундах в арифметике `int`, переполняется и только потом расширяет неверный результат до `long`:

```java title="Exact.java"
public class Exact {
    public static void main(String[] args) {
        long wrong = 30 * 24 * 60 * 60 * 1000;   // int arithmetic, then widened
        long right = 30L * 24 * 60 * 60 * 1000;  // long arithmetic from the start
        System.out.println(wrong);
        System.out.println(right);
        try {
            int balance = Integer.MAX_VALUE;
            balance = Math.addExact(balance, 1);
        } catch (ArithmeticException e) {
            System.out.println(e.getMessage());
        }
        try {
            int cents = Math.toIntExact(right);
        } catch (ArithmeticException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

Вывод на JDK 17:

```text
-1702967296
2592000000
integer overflow
integer overflow
```

Умножение группируется слева направо, поэтому если первый операнд сделать `long` (`30L`), каждое умножение станет умножением `long`.[^jls-15-17][^jls-4-2-2] Когда переполнение нельзя пропустить молча, методы `Math`, имена которых заканчиваются на `Exact` (`addExact`, `subtractExact`, `multiplyExact`, `toIntExact` и другие), выбрасывают `ArithmeticException` вместо того, чтобы «заворачивать» значение.[^math-api][^math-exact]

Ещё два граничных случая с целыми числами:

- В дополнительном коде отрицательных значений на одно больше, чем положительных, поэтому `-Integer.MIN_VALUE` и `Integer.MIN_VALUE / -1` оба равны `Integer.MIN_VALUE`, без исключения.[^jls-15-15-4][^jls-15-17-2]
- Целочисленное деление на ноль выбрасывает `ArithmeticException` (`/ by zero`), как и остаток `%` от деления на ноль.[^jls-15-17-2][^jls-15-17-3]

### Особые значения с плавающей точкой

В IEEE 754 есть положительный и отрицательный ноль, положительная и отрицательная бесконечность и NaN (Not-a-Number, «не число») — результат недопустимых операций, например `0.0 / 0.0`.[^jls-4-2-3] Деление с плавающей точкой никогда не выбрасывает исключений: деление ненулевого значения на ноль даёт бесконечность.[^jls-15-17-2]

```java title="FloatSpecials.java"
public class FloatSpecials {
    public static void main(String[] args) {
        System.out.println(1.0 / 0);
        System.out.println(0.0 / 0);
        double nan = Double.NaN;
        System.out.println(nan == nan);
        System.out.println(Double.isNaN(nan));
        System.out.println(Double.valueOf(nan).equals(nan));
        System.out.println(0.0 == -0.0);
        System.out.println(Double.valueOf(0.0).equals(-0.0));
        System.out.println(Double.MIN_VALUE);
    }
}
```

Вывод:

```text
Infinity
NaN
false
true
true
true
false
4.9E-324
```

- `==` возвращает `false`, если хотя бы один операнд — NaN, поэтому `x != x` равно `true` ровно тогда, когда `x` — NaN. Проверяйте с помощью `Double.isNaN`.[^jls-15-21-1]
- `0.0 == -0.0` равно `true`, хотя `1.0 / -0.0` — отрицательная бесконечность.[^jls-4-2-3]
- `Double.equals` и `compareTo` работают не так, как `==`: NaN равно NaN, а `0.0` не равно `-0.0`. Именно поэтому NaN может быть ключом `HashMap`.[^double-equivalence]
- `Double.MIN_VALUE` — наименьшее **положительное** `double` (2^-1074), а не самое отрицательное. Самое отрицательное конечное `double` — `-Double.MAX_VALUE`.[^double-min]

### Упаковка и распаковка

У каждого примитивного типа есть **класс-обёртка**: `Boolean`, `Byte`, `Short`, `Character`, `Integer`, `Long`, `Float` и `Double`. **Упаковка** (boxing) преобразует примитив в его обёртку, а **распаковка** (unboxing) — обратно; компилятор вставляет их там, где нужно, например когда вы передаёте `int` в метод, который принимает `Integer`.[^jls-5-1-7][^jls-5-1-8][^jls-5-3] Для `Integer` javac из JDK 17 компилирует упаковку в вызов `Integer.valueOf(int)`, а распаковку — в `intValue()`, как показывает `javap -c` для программы ниже.

```java title="Boxing.java"
import java.util.HashMap;
import java.util.Map;

public class Boxing {
    public static void main(String[] args) {
        Integer a = 127, b = 127;
        Integer c = 128, d = 128;
        System.out.println(a == b);
        System.out.println(c == d);
        System.out.println(c.equals(d));
        int e = 128;
        System.out.println(c == e);

        Map<String, Integer> limits = new HashMap<>();
        limits.put("EUR", 500);
        try {
            int usd = limits.get("USD");
        } catch (NullPointerException ex) {
            System.out.println(ex.getMessage());
        }
    }
}
```

Вывод на JDK 17:

```text
true
false
true
true
Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.Map.get(Object)" is null
```

Построчно:

- `Integer.valueOf` всегда кэширует значения от -128 до 127 и может кэшировать другие.[^integer-valueof] JLS требует, чтобы упаковка константного выражения из этого диапазона всегда давала один и тот же объект.[^jls-5-1-7] Поэтому `a == b` равно `true`.
- Для 128 ничего не гарантировано. JLS явно запрещает делать какие-либо предположения об идентичности других упакованных значений,[^jls-5-1-7] и здесь `==` сравнивает два разных объекта.[^jls-15-21-3] Сравнивайте обёртки с помощью `equals`.
- `c == e` сравнивает `Integer` с `int`: `Integer` распаковывается, и сравниваются числа, поэтому результат `true`.[^jls-15-21-1]
- `limits.get("USD")` возвращает `null`, а распаковка `null` выбрасывает `NullPointerException`.[^jls-5-1-8] Подробное сообщение дают helpful NullPointerException messages (подробные сообщения NPE), которые включены по умолчанию.[^java-npe]

`Long.valueOf` даёт ту же гарантию для диапазона от -128 до 127.[^long-valueof] Классы-обёртки — value-based классы, а их конструкторы, например `new Integer(5)`, объявлены устаревшими и подлежат удалению, поэтому используйте `valueOf` или автоупаковку.[^integer-api]

## Senior: числовые типы в продакшене

### Выбирайте типы по диапазону на границах

Документация класса `Math` формулирует правило так: лучшая практика — выбирать примитивный тип и алгоритм так, чтобы избежать переполнения, и использовать методы `Exact` там, где переполнение нужно обнаружить.[^math-api] В платежах важнее всего две границы.

**Суммы.** Если суммы хранятся в целых минорных единицах (центах), диапазоны целочисленных типов дают такие пределы:[^jls-4-2-1]

| Тип | Наибольшая сумма в центах |
|-----|---------------------------|
| `int` | 21 474 836,47 |
| `long` | 92 233 720 368 547 758,07 |

Сумма многих платежей может превысить 21 миллион единиц, и тогда сумма в `int` тихо переполнится, обычно в отрицательное число.[^jls-15-18-2] Доли цента, валюты с тремя знаками после запятой и правила округления — территория [`BigDecimal`](../../03-core-apis/bigdecimal-and-money/).

**Идентификаторы в JSON.** Внутри Java `long`-идентификатор точен, но JSON-программы широко используют для чисел IEEE 754 binary64, и RFC 8259 отмечает, что при таком ПО целые числа в диапазоне [-(2^53)+1, 2^53-1] совместимы: такие реализации точно согласуются в их значениях.[^rfc8259-6] Числа JavaScript — это binary64, и каждое целое больше `Number.MAX_SAFE_INTEGER` (2^53 − 1) делит своё значение как минимум с одним другим целым.[^ecma-safe] Эта программа разбирает число так же, как парсер binary64, — с округлением до ближайшего `double`:[^double-valueof]

```java title="JsonIds.java"
public class JsonIds {
    public static void main(String[] args) {
        long paymentId = 9_007_199_254_740_993L;   // 2^53 + 1
        double asBinary64 = Double.parseDouble(Long.toString(paymentId));
        System.out.println(paymentId);
        System.out.println((long) asBinary64);
    }
}
```

Вывод:

```text
9007199254740993
9007199254740992
```

Затем клиент показывает, сохраняет или отправляет обратно идентификатор другого платежа. Строка JSON не преобразуется в число, поэтому идентификаторы, отправленные строками, приходят без изменений.

### Тихое переполнение: как оно прячется и как заставить его падать

Целочисленное переполнение и сужение никогда не выбрасывают исключений,[^jls-4-2-2][^jls-5-1-3] поэтому симптом часто — неверное значение далеко от причины: отрицательный баланс, отрицательный индекс массива, тайм-аут, который уже в прошлом. Типичные источники:

- **Умножение до расширения**, как в `30 * 24 * 60 * 60 * 1000` выше.
- **Составное присваивание** в меньший тип: `int total; total += longAmount;` компилируется и обрезает значение.[^jls-15-26-2] javac из JDK 21 может предупреждать об этом с ключом `-Xlint:lossy-conversions` («possible lossy conversions in compound assignment», возможные преобразования с потерей в составном присваивании).[^javac-lint] javac из JDK 17 не знает этого ключа и останавливается с `error: invalid flag`.
- **`Math.abs` от `Integer.MIN_VALUE`**, который возвращает `Integer.MIN_VALUE` — отрицательное число.[^math-abs] Классический случай — выбор шарда или партиции по хеш-коду:

```java title="Shards.java"
public class Shards {
    static int shardOf(String accountId, int shards) {
        return Math.abs(accountId.hashCode()) % shards;   // bug
    }

    static int safeShardOf(String accountId, int shards) {
        return Math.floorMod(accountId.hashCode(), shards);
    }

    public static void main(String[] args) {
        String id = "polygenelubricants";
        System.out.println(id.hashCode());
        System.out.println(shardOf(id, 10));
        System.out.println(safeShardOf(id, 10));
    }
}
```

Вывод:

```text
-2147483648
-8
2
```

`String.hashCode` задан формулой в арифметике `int`, поэтому у этой строки такой хеш-код на любой JVM.[^string-hashcode] Остаток от деления отрицательного делимого отрицателен или равен нулю,[^jls-15-17-3] поэтому этот ключ получает шард -8, и обращение по такому индексу массива выбрасывает `ArrayIndexOutOfBoundsException`. Так ведёт себя только хеш-код, в точности равный `Integer.MIN_VALUE`, — одно значение из 2^32, поэтому ошибка может пройти все тесты и проявиться в продакшене через несколько месяцев. `Math.floorMod` возвращает результат со знаком делителя, поэтому при положительном числе шардов он никогда не бывает отрицательным.[^math-floormod]

Как сделать переполнение видимым:

- Используйте `Math.addExact`, `multiplyExact` и `toIntExact` там, где переполнение нужно обнаружить,[^math-api] например при обновлении балансов, подсчёте итогов и преобразованиях на границах API. Они выбрасывают `ArithmeticException` в той строке, где происходит переполнение,[^math-exact] а «завёрнутое» значение всплывает где-то в другом месте.
- Когда значение переходит из `long` в `int` (например, количество из базы данных — в размер страницы), используйте `Math.toIntExact` вместо приведения.[^math-exact]
- На JDK 21 добавьте в сборку `-Xlint:lossy-conversions`, чтобы получать сообщения о составных присваиваниях с потерей.[^javac-lint]

### Цена упаковки

Упакованное значение — это объект. При традиционной раскладке заголовка, которая была по умолчанию в 64-битной JVM HotSpot до JDK 26 включительно, у каждого объекта перед полями есть заголовок размером от 96 до 128 бит (от 12 до 16 байт), в зависимости от конфигурации JVM.[^jep450][^jep534] Значение `long` занимает 64 бита;[^jls-4-2] `Long` занимает как минимум заголовок плюс это значение, плюс ссылку на него оттуда, где он хранится. Код, который упаковывает в цикле, выделяет по объекту на каждой итерации:

```java title="BoxingCost.java"
import java.lang.management.ManagementFactory;

public class BoxingCost {
    static final com.sun.management.ThreadMXBean THREADS =
            (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();

    public static void main(String[] args) {
        long before = THREADS.getCurrentThreadAllocatedBytes();
        long primitive = 0;
        for (int i = 0; i < 1_000_000; i++) {
            primitive += i;
        }
        long middle = THREADS.getCurrentThreadAllocatedBytes();
        Long boxed = 0L;
        for (int i = 0; i < 1_000_000; i++) {
            boxed += i;
        }
        long after = THREADS.getCurrentThreadAllocatedBytes();
        System.out.println(primitive + " long: " + (middle - before) / 1024 + " KB");
        System.out.println(boxed + " Long: " + (after - middle) / 1024 + " KB");
    }
}
```

Вывод в трёх запусках на JDK 17 (API возвращает приближённое значение, поэтому другие JVM и настройки могут выводить другие числа):[^thread-alloc]

```text
499999500000 long: 0 KB
499999500000 Long: 23445 KB
```

`boxed += i` распаковывает, складывает и каждый раз упаковывает новый `Long`,[^jls-15-26-2][^jls-5-1-7] что здесь даёт около 24 байт на итерацию, около 24 миллионов байт на миллион сложений, и всё это — короткоживущий мусор. То же относится к коллекциям: `List<Long>` или `Map<Long, Long>` хранит ссылку на отдельный объект для каждого значения, тогда как элементы `long[]` — это переменные типа `long`, которые хранят сами значения.[^jls-4-12-2][^jls-10][^jls-4-12-1] Поэтому на горячем пути или в большой структуре в памяти (кэш балансов, пакет идентификаторов транзакций) примитивы и массивы примитивов экономят и память, и выделения. Измеряйте до и после изменения; темы этапа 09 о [памяти JVM](../../09-jvm/memory-areas/) и профилировании показывают, как это делать.

Новые JDK уменьшают заголовок: компактные заголовки объектов (compact object headers) сокращают его до 64 бит на 64-битных x64 и AArch64. В JDK 24 они экспериментальные (`-XX:+UnlockExperimentalVMOptions -XX:+UseCompactObjectHeaders`), а в JDK 25 стали полноценной (product) функцией, которую включает один `-XX:+UseCompactObjectHeaders`.[^jep450][^jep519] В JDK 27 они стали раскладкой по умолчанию (JEP 534).[^jep534] Упаковка по-прежнему стоит одного заголовка на значение, только меньшего.

### Кэш Integer настраивается

Поскольку гарантирован только диапазон от -128 до 127, код, который сравнивает обёртки с помощью `==`, может проходить тесты и падать в продакшене или вести себя по-разному на двух JVM. В OpenJDK верхнюю границу кэша `Integer` можно поднять с помощью `-XX:AutoBoxCacheMax=<size>`.[^integer-cache-src] На JDK 17:

<!-- snippet -->
```bash
java -XX:AutoBoxCacheMax=1000 Boxing
```

выводит `true` и во второй строке: тот же код — другой результат. Тесты с маленькими идентификаторами (1, 2, 3) ошибку не замечают; в продакшене идентификаторы больше. Больший кэш лишь сдвигает границу. Исправление — `equals` или `Objects.equals`, который также обрабатывает `null` с любой стороны.[^objects-equals]

### long и double между потоками

Модель памяти Java рассматривает одну запись в не-`volatile` `long` или `double` как две отдельные 32-битные записи, поэтому другой поток может увидеть половину одной записи и половину другой. Чтение и запись `volatile`-значений `long` и `double`, а также ссылок всегда атомарны. JLS рекомендует объявлять общие 64-битные значения `volatile` или правильно синхронизировать программу.[^jls-17-7] Сделать безопасными между потоками обновления вроде `balance += amount` — отдельная задача; её разбирают [модель памяти Java](../../08-concurrency/java-memory-model/) и другие темы этапа 08.

### Строгая плавающая точка начиная с Java 17

Начиная с Java 17 операции с плавающей точкой всегда строгие (JEP 306): слегка отличающаяся семантика по умолчанию, появившаяся в Java SE 1.2 из-за набора инструкций x87, исчезла, и модификатор `strictfp` больше не нужен.[^jep306] javac из JDK 17 предупреждает об этом: `[strictfp] as of release 17, all floating-point expressions are evaluated strictly and 'strictfp' is not required`. Ошибки округления вроде `0.1 + 0.2` происходят из самой арифметики IEEE 754,[^jls-4-2-4] поэтому строгость не делает `double` подходящим для денег.

## Частые ошибки и заблуждения

- **«`long total = a * b;` не может переполниться, потому что `total` — это `long`».** Умножение выполняется в типе операндов; с двумя `int` оно сначала переполняется, а расширяется уже потом.[^jls-4-2-2]
- **«Java выбрасывает исключение при переполнении».** Целочисленные операторы никак не сообщают о переполнении; исключение выбрасывают только методы `Math.*Exact`.[^jls-4-2-2][^math-exact]
- **«Расширение никогда ничего не теряет».** `int` → `float`, `long` → `float` и `long` → `double` могут терять точность.[^jls-5-1-2]
- **«`b += x` — то же самое, что `b = b + x`».** Составная форма содержит приведение к типу `b`, поэтому она компилируется там, где длинная форма не компилируется, и молча обрезает значение.[^jls-15-26-2]
- **«`(int) 19.99` округляется до 20».** Приведение округляет к нулю.[^jls-5-1-3]
- **«`Double.MIN_VALUE` — самое отрицательное `double`».** Это наименьшее положительное.[^double-min]
- **«`x == Double.NaN` проверяет на NaN».** Это всегда `false`; используйте `Double.isNaN(x)`.[^jls-15-21-1]
- **«Значения `Integer` можно сравнивать через `==`».** `==` для двух обёрток сравнивает идентичность, а гарантированно кэшируются только значения от -128 до 127, поэтому вне этого диапазона два отдельно упакованных равных значения обычно оказываются разными объектами.[^integer-valueof][^jls-5-1-7]
- **«`Integer` ведёт себя как `int`».** Он может быть `null`, а распаковка `null` выбрасывает `NullPointerException`.[^jls-5-1-8]
- **«`final` делает объект неизменяемым».** Он фиксирует ссылку, а не объект.[^jls-4-12-4]
- **«`Math.abs` никогда не возвращает отрицательное число».** `Math.abs(Integer.MIN_VALUE)` отрицательно.[^math-abs]
- **«`var` делает Java динамически типизированной».** Тип выводится один раз, во время компиляции, из инициализатора.[^jep286][^jls-14-4-1]

## На собеседовании

### Junior

- Какие примитивные типы есть в Java и каковы их размеры?
- Чем примитивный тип отличается от ссылочного?
- Чему равно `Integer.MAX_VALUE + 1` и почему?
- Почему `0.1 + 0.2` не выводит `0.3`?
- Какие значения по умолчанию у полей и у локальных переменных?

### Middle

- Чем `int` отличается от `Integer`? Когда происходит автоупаковка?
- Почему `Integer a = 128, b = 128; a == b` даёт false, а для 127 — true?
- Что окажется в `b` после `byte b = 10; b += 300;` и почему `b = b + 300` не компилируется?
- Как проверить `double` на NaN? Верно ли, что `0.0 == -0.0`?

### Senior

- В отчёте о расчётах дневной итог отрицательный. Что вы подозреваете и как это предотвратить?
- Фронтенд для некоторых платежей показывает неправильный идентификатор. Что произошло?
- `Math.abs(key.hashCode()) % n` раз в месяц выбрасывает `ArrayIndexOutOfBoundsException`. Почему?
- Сервис держит в памяти миллионы записей `Map<Long, Long>`. Во что это обходится и что бы вы изменили?

## Проверьте себя

### Junior

- [ ] Я могу выбрать примитивный тип для значения и назвать диапазоны `int` и `long`
- [ ] Я могу объяснить, что копирует присваивание для примитива и для ссылки и что сравнивает `==`
- [ ] Я могу предсказать целочисленное переполнение и объяснить, почему `0.1 + 0.2` не равно `0.3`

### Middle

- [ ] Я могу предсказать результат расширения, сужения, числового продвижения и составного присваивания
- [ ] Я могу объяснить упаковку, кэш от -128 до 127 и `NullPointerException` при распаковке
- [ ] Я могу правильно сравнивать числа с плавающей точкой, в том числе NaN и `-0.0`

### Senior

- [ ] Я могу выбрать типы для сумм и идентификаторов, которые покидают сервис, в том числе для JSON-клиентов
- [ ] Я могу находить тихое переполнение и преобразования с потерей и превращать их в явные ошибки с помощью `Math.*Exact`, `floorMod` и предупреждений lint
- [ ] Я могу оценить затраты памяти на упаковку и решить, когда вместо неё использовать примитивы

## Что почитать дальше

- [The Java Language Specification, глава 4](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html): типы, значения и переменные, с примерами.
- [The Java Language Specification, глава 5](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html): все преобразования, включая упаковку и числовое продвижение.
- [`java.lang.Math`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html): методы `Exact` и `floorMod`.
- [`java.lang.Double`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html): равенство, эквивалентность и сравнение чисел с плавающей точкой.
- [RFC 8259, §6](https://www.rfc-editor.org/rfc/rfc8259#section-6): какие числа JSON совместимы между реализациями.

[^jls-3-1]: [Java Language Specification, Java SE 21, §3.1 Unicode](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.1)
[^jls-3-10-1]: [Java Language Specification, Java SE 21, §3.10.1 Integer Literals](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.10.1)
[^jls-3-10-2]: [Java Language Specification, Java SE 21, §3.10.2 Floating-Point Literals](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.10.2)
[^jls-4]: [Java Language Specification, Java SE 21, Chapter 4 Types, Values, and Variables (introduction)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html)
[^jls-4-1]: [Java Language Specification, Java SE 21, §4.1 The Kinds of Types and Values](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.1)
[^jls-4-2]: [Java Language Specification, Java SE 21, §4.2 Primitive Types and Values](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2)
[^jls-4-2-1]: [Java Language Specification, Java SE 21, §4.2.1 Integral Types and Values](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.1)
[^jls-4-2-2]: [Java Language Specification, Java SE 21, §4.2.2 Integer Operations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.2)
[^jls-4-2-3]: [Java Language Specification, Java SE 21, §4.2.3 Floating-Point Types and Values](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.3)
[^jls-4-2-4]: [Java Language Specification, Java SE 21, §4.2.4 Floating-Point Operations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.4)
[^jls-4-3-1]: [Java Language Specification, Java SE 21, §4.3.1 Objects](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.3.1)
[^jls-4-3-2]: [Java Language Specification, Java SE 21, §4.3.2 The Class `Object`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.3.2)
[^jls-4-12]: [Java Language Specification, Java SE 21, §4.12 Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12)
[^jls-4-12-1]: [Java Language Specification, Java SE 21, §4.12.1 Variables of Primitive Type](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.1)
[^jls-4-12-2]: [Java Language Specification, Java SE 21, §4.12.2 Variables of Reference Type](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.2)
[^jls-4-12-4]: [Java Language Specification, Java SE 21, §4.12.4 `final` Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4)
[^jls-4-12-5]: [Java Language Specification, Java SE 21, §4.12.5 Initial Values of Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.5)
[^jls-5-1-2]: [Java Language Specification, Java SE 21, §5.1.2 Widening Primitive Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.2)
[^jls-5-1-3]: [Java Language Specification, Java SE 21, §5.1.3 Narrowing Primitive Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.3)
[^jls-5-1-7]: [Java Language Specification, Java SE 21, §5.1.7 Boxing Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.7)
[^jls-5-1-8]: [Java Language Specification, Java SE 21, §5.1.8 Unboxing Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.8)
[^jls-5-2]: [Java Language Specification, Java SE 21, §5.2 Assignment Contexts](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.2)
[^jls-5-3]: [Java Language Specification, Java SE 21, §5.3 Invocation Contexts](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.3)
[^jls-5-6]: [Java Language Specification, Java SE 21, §5.6 Numeric Contexts](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.6)
[^jls-10]: [Java Language Specification, Java SE 21, Chapter 10 Arrays (introduction)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html)
[^jls-14-4]: [Java Language Specification, Java SE 21, §14.4 Local Variable Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.4)
[^jls-14-4-1]: [Java Language Specification, Java SE 21, §14.4.1 Local Variable Declarators and Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.4.1)
[^jls-15-15-4]: [Java Language Specification, Java SE 21, §15.15.4 Unary Minus Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.15.4)
[^jls-15-17]: [Java Language Specification, Java SE 21, §15.17 Multiplicative Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17)
[^jls-15-17-1]: [Java Language Specification, Java SE 21, §15.17.1 Multiplication Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.1)
[^jls-15-17-2]: [Java Language Specification, Java SE 21, §15.17.2 Division Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.2)
[^jls-15-17-3]: [Java Language Specification, Java SE 21, §15.17.3 Remainder Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.3)
[^jls-15-18-2]: [Java Language Specification, Java SE 21, §15.18.2 Additive Operators for Numeric Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.2)
[^jls-15-21-1]: [Java Language Specification, Java SE 21, §15.21.1 Numerical Equality Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.1)
[^jls-15-21-3]: [Java Language Specification, Java SE 21, §15.21.3 Reference Equality Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.3)
[^jls-15-26-2]: [Java Language Specification, Java SE 21, §15.26.2 Compound Assignment Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.26.2)
[^jls-16]: [Java Language Specification, Java SE 21, Chapter 16 Definite Assignment](https://docs.oracle.com/javase/specs/jls/se21/html/jls-16.html)
[^jls-17-7]: [Java Language Specification, Java SE 21, §17.7 Non-Atomic Treatment of `double` and `long`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.7)
[^jep286]: [JEP 286: Local-Variable Type Inference (JDK 10)](https://openjdk.org/jeps/286)
[^jep306]: [JEP 306: Restore Always-Strict Floating-Point Semantics (JDK 17)](https://openjdk.org/jeps/306)
[^jep450]: [JEP 450: Compact Object Headers (Experimental, JDK 24)](https://openjdk.org/jeps/450)
[^jep519]: [JEP 519: Compact Object Headers (JDK 25)](https://openjdk.org/jeps/519)
[^jep534]: [JEP 534: Compact Object Headers by Default (JDK 27)](https://openjdk.org/jeps/534)
[^integer-api]: [Integer (Java SE 21 API): value-based class; deprecated constructors](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html)
[^integer-valueof]: [Integer.valueOf(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#valueOf(int))
[^long-valueof]: [Long.valueOf(long) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Long.html#valueOf(long))
[^integer-cache-src]: [OpenJDK jdk17u, `Integer.java`: `IntegerCache` and `-XX:AutoBoxCacheMax`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/Integer.java)
[^float-max]: [Float.MAX_VALUE (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Float.html#MAX_VALUE)
[^double-max]: [Double.MAX_VALUE (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#MAX_VALUE)
[^double-min]: [Double.MIN_VALUE (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#MIN_VALUE)
[^double-valueof]: [Double.valueOf(String) (Java SE 21 API): round-to-nearest](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#valueOf(java.lang.String))
[^double-equivalence]: [Double (Java SE 21 API): Floating-point Equality, Equivalence, and Comparison](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#equivalenceRelation)
[^math-api]: [Math (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html)
[^math-exact]: [Math.addExact, multiplyExact, toIntExact (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#addExact(int,int))
[^math-abs]: [Math.abs(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#abs(int))
[^math-floormod]: [Math.floorMod(int, int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#floorMod(int,int))
[^objects-equals]: [Objects.equals(Object, Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#equals(java.lang.Object,java.lang.Object))
[^string-hashcode]: [String.hashCode() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#hashCode())
[^bigdecimal-double]: [BigDecimal(double) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#%3Cinit%3E(double))
[^thread-alloc]: [com.sun.management.ThreadMXBean.getCurrentThreadAllocatedBytes() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html#getCurrentThreadAllocatedBytes())
[^java-npe]: [JDK 21 Tool Specifications: java, Advanced Runtime Options (`-XX:+ShowCodeDetailsInExceptionMessages`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#advanced-runtime-options-for-java)
[^javac-lint]: [JDK 21 Tool Specifications: javac, `-Xlint` keys](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-Xlint-custom)
[^ecma-safe]: [ECMAScript 2025 Language Specification, §21.1.2.6 Number.MAX_SAFE_INTEGER](https://tc39.es/ecma262/2025/#sec-number.max_safe_integer)
[^rfc8259-6]: [RFC 8259, §6 Numbers](https://www.rfc-editor.org/rfc/rfc8259#section-6)
