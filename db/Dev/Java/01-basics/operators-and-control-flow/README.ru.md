---
id: java.basics.operators-and-control-flow
lang: ru
title: "Операторы и управление потоком выполнения"
outcomes:
  junior:
    - "Использовать if, switch, циклы, break и continue"
    - "Предсказывать результат целочисленного деления и порядок операторов по приоритету"
    - "Писать выражения switch"
  middle:
    - "Предсказывать порядок вычисления, числовое продвижение и скрытое приведение типа в составном присваивании"
    - "Объяснять граничные случаи целочисленной арифметики: переполнение, отрицательные остатки, сдвиги и NaN"
    - "Объяснять проваливание, селекторы, равные null, и то, как javac компилирует switch"
  senior:
    - "Диагностировать тихое переполнение и отрицательные номера бакетов по хешу и выбирать проверяемую операцию, которая это предотвращает"
    - "Диагностировать NullPointerException, вызванное скрытой распаковкой"
    - "Решать, как switch по развивающемуся enum обрабатывает неизвестные константы, и обосновывать решение"
translation_of: README.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-26
  checked_by: [verify-content]
---

# Операторы и управление потоком выполнения

> **Почему это важно:** любая строка бизнес-логики собрана из операторов, `if`, `switch` и циклов. На собеседованиях junior проверяют целочисленное деление, `i++` и `switch`; на собеседованиях middle — порядок вычисления, числовое продвижение и переполнение. На уровне senior те же операторы появляются в инцидентах: дневной итог, который становится отрицательным, `NullPointerException` в строке без видимого вызова метода, `switch`, который молча пропускает новый статус платежа.

## TL;DR

- Целочисленное `/` округляет к нулю, а результат `%` имеет знак делимого. Целочисленное деление на ноль выбрасывает `ArithmeticException`; деление на ноль с плавающей точкой даёт бесконечность или NaN.[^jls-15-17-2][^jls-15-17-3]
- Операнды вычисляются слева направо; приоритет и скобки определяют, как группируются операторы. `&&`, `||` и `? :` вычисляют только те операнды, которые им нужны.[^jls-15-7][^jls-15-23][^jls-15-24][^jls-15-25]
- Арифметика `int` и `long` при переполнении перескакивает через границу диапазона без какой-либо ошибки. Методы `Math`, имена которых оканчиваются на `Exact`, вместо этого выбрасывают `ArithmeticException`.[^jls-4-2-2][^math]
- Составное присваивание `x op= y` приводит результат обратно к типу `x`, поэтому оно может молча сузить значение.[^jls-15-26-2]
- Метки-стрелки (`case X ->`) никогда не проваливаются дальше. Выражение switch (Java 14+) вычисляет значение и должно быть исчерпывающим.[^jep-361][^jls17-15-28-1]
- Выражение switch по enum без `default` выбрасывает исключение во время выполнения, если после компиляции в enum появилась новая константа: `IncompatibleClassChangeError` в Java 17, `MatchException` в Java 21+. Оператор switch, который не является расширенным (enhanced) switch, для новой константы просто ничего не делает.[^jls17-15-28-2][^jls-15-28-2][^jls-14-11-2]

## Junior: операторы, ветвления и циклы

### Арифметика и целочисленное деление

Арифметические операторы — это `+`, `-`, `*`, `/` и `%` (остаток). Когда оба операнда целые, выполняется целочисленная арифметика и результат тоже целый: `int`, или `long`, если хотя бы один операнд имеет тип `long`.[^jls-15-17][^jls-5-6] **Целочисленное деление округляет к нулю**: оно отбрасывает дробную часть.[^jls-15-17-2] Когда хотя бы один операнд имеет тип `double` или `float`, другой преобразуется и используется арифметика с плавающей точкой.[^jls-5-6]

```java title="Arithmetic.java"
public class Arithmetic {
    public static void main(String[] args) {
        int totalCents = 1050;
        int people = 4;
        System.out.println(totalCents / people);
        System.out.println(totalCents % people);
        System.out.println(totalCents / 4.0);
        System.out.println(7 / 2 * 2);
        System.out.println(-7 / 2);
        System.out.println(-7 % 2);
    }
}
```

Вывод:

```text
262
2
262.5
6
-3
-1
```

Если разделить 1050 центов на четырёх человек, каждому достанется 262 цента, а `%` даёт оставшиеся 2 цента. `1050 / 4.0` — деление в `double`. `7 / 2 * 2` равно `6`, а не `7`, потому что `7 / 2` уже равно `3`. `-7 / 2` равно `-3`, а не `-4`: округление идёт к нулю. Результат `%` имеет знак левого операнда (делимого), поэтому `-7 % 2` равно `-1`.[^jls-15-17-3]

Деление на ноль зависит от типа. Целочисленное деление или остаток от деления на ноль выбрасывает `ArithmeticException`; деление с плавающей точкой никогда не выбрасывает исключение: ненулевое число, делённое на ноль, даёт бесконечность, а ноль, делённый на ноль, даёт NaN («не число», not a number).[^jls-15-17-2]

```java title="DivideByZero.java"
public class DivideByZero {
    public static void main(String[] args) {
        System.out.println(1.0 / 0);
        System.out.println(0.0 / 0);
        System.out.println(1 / 0);
    }
}
```

Вывод:

```text
Infinity
NaN
Exception in thread "main" java.lang.ArithmeticException: / by zero
	at DivideByZero.main(DivideByZero.java:5)
```

В примерах этого урока суммы хранятся как целое число центов в `int` или `long`. Почему деньги не стоит хранить в `double` и как их округлять — это тема урока [Числа и деньги: BigDecimal](../../03-core-apis/bigdecimal-and-money/).

### Инкремент, декремент и составное присваивание

`i++` (постфиксная форма) и `++i` (префиксная форма) обе прибавляют 1 к переменной. Они различаются значением выражения: постфиксная форма даёт значение **до** увеличения, префиксная — значение **после** него.[^jls-15-14-2][^jls-15-15-1] `i--` и `--i` работают так же для вычитания.

```java title="Increments.java"
public class Increments {
    public static void main(String[] args) {
        int i = 5;
        int a = i++;
        System.out.println(a + " " + i);
        int b = ++i;
        System.out.println(b + " " + i);
        int balance = 100;
        balance -= 30;
        balance *= 2;
        System.out.println(balance);
    }
}
```

Вывод:

```text
5 6
7 7
140
```

**Составное присваивание** (compound assignment), например `+=`, `-=`, `*=`, `/=` или `%=`, объединяет операцию с присваиванием: `balance -= 30` записывает `balance - 30` в `balance`. От записи `balance = balance - 30` есть одно отличие, о нём — в части middle.[^jls-15-26-2]

### Сравнения и логические операторы

Операторы отношения `<`, `<=`, `>`, `>=` и операторы равенства `==` и `!=` дают `boolean`.[^jls-15-21] Для чисел `==` сравнивает значения. Для объектов он сравнивает ссылки: два разных объекта `String` с одинаковыми символами не равны по `==`, а их содержимое сравнивают с помощью `equals`.[^jls-15-21-3] Подробно это разбирается в теме [Строки](../strings/).

Логические операторы — это `!` (не), `&&` (и) и `||` (или). `&&` вычисляет правый операнд, только если левый равен `true`, а `||` — только если левый равен `false`. Это называется **сокращённым вычислением** (short-circuit).[^jls-15-23][^jls-15-24] Для операндов типа `boolean` операторы `&` и `|` дают те же результаты, но всегда вычисляют обе части.[^jls-15-22-2][^jls-15-23][^jls-15-24] Именно благодаря этому различию работает проверка на null:

```java title="ShortCircuit.java"
public class ShortCircuit {
    public static void main(String[] args) {
        String note = null;
        if (note != null && note.isEmpty()) {
            System.out.println("empty note");
        }
        System.out.println("&& skipped the call");
        if (note != null & note.isEmpty()) {
            System.out.println("never printed");
        }
    }
}
```

Вывод на JDK 17:

```text
&& skipped the call
Exception in thread "main" java.lang.NullPointerException: Cannot invoke "String.isEmpty()" because "<local1>" is null
	at ShortCircuit.main(ShortCircuit.java:8)
```

`<local1>` обозначает `note`; почему имени нет, объясняется в части senior.

Условие в `if`, `while` или `do` должно иметь тип `boolean` (или `Boolean`).[^jls-14-9][^jls-14-12][^jls-14-13] Поэтому, если в условии с `int` написать `=` вместо `==`, код не скомпилируется; `javac` сообщает:

<!-- snippet -->
```java
if (count = 0) {
```

```text
IfAssign.java:4: error: incompatible types: int cannot be converted to boolean
        if (count = 0) {
                  ^
```

### Приоритет и ассоциативность

**Приоритет** определяет, как группируется выражение без скобок. Порядок, от высшего к низшему:[^devjava-operators][^jls-15-2]

| Операторы | Вид |
|-----------|------|
| `x++` `x--` | постфиксные |
| `++x` `--x` `+x` `-x` `~` `!` | унарные |
| `*` `/` `%` | мультипликативные |
| `+` `-` | аддитивные |
| `<<` `>>` `>>>` | сдвиги |
| `<` `>` `<=` `>=` `instanceof` | отношения |
| `==` `!=` | равенства |
| `&` | побитовое И |
| `^` | побитовое исключающее ИЛИ |
| `\|` | побитовое включающее ИЛИ |
| `&&` | условное И |
| `\|\|` | условное ИЛИ |
| `? :` | условный (тернарный) |
| `=` `+=` `-=` и остальные присваивания | присваивание |

**Ассоциативность** определяет, как группируются операторы одного приоритета: бинарные операторы группируются слева направо, `a - b - c` означает `(a - b) - c`, а присваивание группируется справа налево.[^devjava-operators] Условный оператор `? :` тоже группируется справа налево.[^jls-15-25]

```java title="Precedence.java"
public class Precedence {
    public static void main(String[] args) {
        System.out.println(2 + 3 * 4);
        System.out.println((2 + 3) * 4);
        System.out.println(10 - 4 - 3);
        System.out.println("Total: " + 2 + 3);
        System.out.println("Total: " + (2 + 3));
        System.out.println(2 + 3 + " items");
        boolean ok = 5 > 3 && 2 + 2 == 4 || false;
        System.out.println(ok);
    }
}
```

Вывод:

```text
14
20
3
Total: 23
Total: 5
5 items
true
```

`+` с операндом типа `String` — это конкатенация строк, и она левоассоциативна, как и числовой `+`. Поэтому `"Total: " + 2 + 3` сначала даёт `"Total: 2"`, а потом `"Total: 23"`, тогда как в `2 + 3 + " items"` сначала выполняется сложение.[^jls-15-18][^jls-15-18-1] В `5 > 3 && 2 + 2 == 4 || false` сначала выполняется арифметика, затем сравнения, затем `&&`, затем `||`. Вычисление следует группировке, которую задают скобки и приоритет.[^jls-15-7-3]

### if, else и условный оператор

Оператор `if` выполняет одну инструкцию или другую, но никогда обе.[^jls-14-9] В цепочке `else if` условия проверяются сверху вниз, и выигрывает первое, равное `true`. **Условный оператор** `condition ? a : b` — это форма-выражение: он вычисляет условие, а затем только один из двух операндов.[^jls-15-25]

```java title="IfElse.java"
public class IfElse {
    static String risk(long amountCents) {
        if (amountCents >= 1_000_000) {
            return "high";
        } else if (amountCents >= 10_000) {
            return "medium";
        } else {
            return "low";
        }
    }

    public static void main(String[] args) {
        System.out.println(risk(5_000) + " " + risk(50_000) + " " + risk(2_000_000));
        long balance = -20;
        String label = balance < 0 ? "overdrawn" : "ok";
        System.out.println(label);
    }
}
```

Вывод:

```text
low medium high
overdrawn
```

### switch: операторы, стрелки и выражения switch

`switch` выбирает ветку по значению своего **выражения-селектора** (selector expression). В Java 17 селектор должен иметь тип `char`, `byte`, `short` или `int`, один из типов-обёрток `Character`, `Byte`, `Short` и `Integer`, `String` или enum.[^jls17-14-11] Java 21 принимает также любой ссылочный тип — для сопоставления с образцом, которому посвящена тема [Сопоставление с образцом](../../03-core-apis/pattern-matching/).[^jls-14-11] Селектор типа `long`, `float`, `double` или `boolean` не компилируется ни в Java 17, ни в Java 21;[^jls17-14-11][^jls-14-11] Java 25 допускает его только как preview-возможность.[^jep-507]

Исходная форма использует метки `case X:`. Выполнение переходит к совпавшей метке и затем выполняет **все** инструкции после неё, проходя через следующие метки, до `break`. Это **проваливание** (fall-through).[^jls17-14-11-3] В Java 14 появились метки `case X ->`: выполняется только код справа от стрелки, проваливания нет. Начиная с Java 14, в одной метке также можно перечислить несколько констант.[^jep-361]

```java title="OldSwitch.java"
public class OldSwitch {
    static String describe(int day) {
        String kind;
        switch (day) {
            case 6:
            case 7:
                kind = "weekend";
                break;
            default:
                kind = "weekday";
        }
        return kind;
    }

    static String describeArrow(int day) {
        String kind;
        switch (day) {
            case 6, 7 -> kind = "weekend";
            default -> kind = "weekday";
        }
        return kind;
    }

    public static void main(String[] args) {
        System.out.println(describe(3) + " " + describe(6));
        System.out.println(describeArrow(3) + " " + describeArrow(7));
    }
}
```

Вывод:

```text
weekday weekend
weekday weekend
```

**Выражение switch** (switch expression, Java 14+) вычисляет значение. Справа от стрелки стоит выражение, блок или `throw`; блок возвращает своё значение с помощью `yield`.[^jep-361][^jls-14-21] Выражение switch должно обработать каждое возможное значение: ему нужна метка `default` либо, для enum, по варианту case на каждую константу — тогда `default` разрешён, но не обязателен.[^jls-14-11-1-1][^jls17-15-28-1]

```java title="Fees.java"
public class Fees {
    enum Channel { CARD, BANK_TRANSFER, WALLET }

    static long feeCents(Channel channel, long amountCents) {
        return switch (channel) {
            case CARD -> amountCents * 2 / 100;
            case BANK_TRANSFER -> 30;
            case WALLET -> {
                long fee = amountCents / 100;
                yield Math.max(fee, 10);
            }
        };
    }

    public static void main(String[] args) {
        for (Channel c : Channel.values()) {
            System.out.println(c + ": " + feeCents(c, 2_500));
        }
    }
}
```

Вывод:

```text
CARD: 50
BANK_TRANSFER: 30
WALLET: 25
```

### Циклы, break и continue

В Java четыре вида циклов:[^jls-14-12][^jls-14-13][^jls-14-14-1][^jls-14-14-2]

- `while (condition)` сначала проверяет условие, поэтому тело может не выполниться ни разу;
- `do { … } while (condition);` сначала выполняет тело и проверяет условие после, поэтому тело выполняется хотя бы один раз;
- базовый цикл `for (init; condition; update)` один раз выполняет код инициализации, а затем многократно — условие, тело и обновление, пока условие не станет `false`;
- улучшенный цикл `for (T x : arrayOrIterable)`, который перебирает все элементы массива или `Iterable`.

Диаграмма показывает разницу между первыми двумя: `while` проверяет условие до тела, `do-while` — после.[^jls-14-12][^jls-14-13]

```mermaid
flowchart LR
  subgraph w["while"]
    wc{"условие?"} -->|"true"| wb["тело"]
    wb --> wc
    wc -->|"false"| wd["после цикла"]
  end
  subgraph d["do-while"]
    db["тело"] --> dc{"условие?"}
    dc -->|"true"| db
    dc -->|"false"| dd["после цикла"]
  end
```

`break` без метки выходит из самого внутреннего `switch`, `while`, `do` или `for`. `continue` без метки завершает текущую итерацию самого внутреннего цикла и начинает следующую.[^jls-14-15][^jls-14-16]

```java title="Loops.java"
public class Loops {
    public static void main(String[] args) {
        long[] amounts = {1200, -50, 300, 0, 99_999};

        long total = 0;
        for (long amount : amounts) {
            if (amount <= 0) {
                continue;
            }
            if (amount > 50_000) {
                System.out.println("needs review: " + amount);
                break;
            }
            total += amount;
        }
        System.out.println("total = " + total);

        int firstRefund = -1;
        for (int i = 0; i < amounts.length; i++) {
            if (amounts[i] < 0) {
                firstRefund = i;
                break;
            }
        }
        System.out.println("first refund at index " + firstRefund);

        int attempt = 0;
        do {
            attempt++;
            System.out.println("attempt " + attempt);
        } while (attempt < 2);

        int retries = 0;
        while (retries > 0) {
            System.out.println("never printed");
        }
    }
}
```

Вывод:

```text
needs review: 99999
total = 1500
first refund at index 1
attempt 1
attempt 2
```

## Middle: порядок вычисления, продвижение типов и границы целочисленной арифметики

### Порядок вычисления и побочные эффекты

JLS гарантирует, что операнды вычисляются так, как будто **слева направо**: левый операнд бинарного оператора полностью вычисляется до любой части правого, и каждый операнд, кроме операндов `&&`, `||` и `? :`, вычисляется до самой операции.[^jls-15-7][^jls-15-7-1][^jls-15-7-2] Для составного присваивания вычисление левого операнда включает сохранение текущего значения переменной.[^jls-15-7-1] Вместе с правилами для `++` это определяет выражения, которые выглядят неоднозначно:

```java title="EvalOrder.java"
public class EvalOrder {
    public static void main(String[] args) {
        int i = 1;
        i = i++;
        System.out.println(i);

        int j = 1;
        int k = j++ + ++j;
        System.out.println(k + " " + j);

        int a = 9;
        a += (a = 3);
        System.out.println(a);
    }
}
```

Вывод:

```text
1
4 3
12
```

- `i = i++`: значение `i++` — старое значение, 1; затем `i` становится 2; затем присваивание записывает 1.[^jls-15-14-2]
- `j++ + ++j`: левый операнд даёт 1 и делает `j` равным 2; правый делает `j` равным 3 и даёт 3; сумма равна 4.[^jls-15-7-1][^jls-15-15-1]
- `a += (a = 3)`: составное присваивание сначала сохраняет значение 9, затем правый операнд присваивает `a` значение 3 и даёт 3, поэтому результат — 12. Это пример из самой JLS.[^jls-15-7-1]

Сама JLS рекомендует, чтобы код не полагался всерьёз на этот порядок, и отмечает, что код обычно понятнее, когда в каждом выражении не больше одного побочного эффекта.[^jls-15-7]

### Числовое продвижение

Перед большинством арифметических операций, сравнений и побитовых операций операнды проходят **числовое продвижение** (numeric promotion): типы-обёртки распаковываются; затем, если хотя бы один операнд имеет тип `double`, оба становятся `double`; иначе, если хотя бы один — `float`, оба становятся `float`; иначе, если хотя бы один — `long`, оба становятся `long`; иначе оба становятся `int`.[^jls-5-6] Поэтому арифметика над `byte`, `short` и `char` выполняется в `int`, а тип результата — продвинутый тип.[^jls-5-6][^jls-15-17] Четыре следствия:

```java title="Promotion.java"
public class Promotion {
    public static void main(String[] args) {
        int units = 50_000;
        int priceCents = 50_000;
        long wrong = units * priceCents;
        long right = (long) units * priceCents;
        System.out.println(wrong);
        System.out.println(right);

        int cents = 10;
        cents *= 1.5;
        System.out.println(cents);

        short s = 30_000;
        s += 30_000;
        System.out.println(s);

        char c = 'A';
        System.out.println(c + 1);
        System.out.println((char) (c + 1));

        System.out.println(true ? 1 : 2.0);
    }
}
```

Вывод:

```text
-1794967296
2500000000
15
-5536
66
B
1.0
```

1. **Тип переменной, куда записывается результат, не важен.** `units * priceCents` перемножает два `int`, поэтому вычисляется в 32 битах и переполняется *до того*, как результат расширяется до `long`.[^jls-4-2-2] Приведение одного операнда к `long` делает всё умножение 64-битным.
2. **Составное присваивание скрывает приведение типа.** `E1 op= E2` означает `E1 = (T) ((E1) op (E2))`, где `T` — тип `E1`.[^jls-15-26-2] Поэтому `cents *= 1.5` компилируется и усекает 15.0 до 15, а `s += 30_000` сужает 60000 до `short`, что даёт -5536. Без скрытого приведения тот же код не компилируется:

   <!-- snippet -->
   ```java
   short count = 1;
   count = count + 1;
   ```

   ```text
   ShortAdd.java:5: error: incompatible types: possible lossy conversion from int to short
           count = count + 1;
                         ^
   ```

3. **`char` — это число.** `c + 1` — это `int` 66, код символа `'B'`; чтобы получить символ, приведите результат обратно к `char`.[^jls-5-6]
4. **Условный оператор тоже продвигает типы.** Когда оба операнда числовые, тип `? :` — их продвинутый тип, поэтому `true ? 1 : 2.0` — это `double` 1.0.[^jls-15-25-2]

### Целочисленная арифметика на границах

`int` хранит значения от -2147483648 до 2147483647, `long` — от -9223372036854775808 до 9223372036854775807.[^jls-4-2-1] Целочисленные операторы никак не сообщают о переполнении:[^jls-4-2-2] переполнившееся сложение или умножение даёт младшие биты математического результата, поэтому знак может смениться.[^jls-15-18-2][^jls-15-17-1]

```java title="IntEdges.java"
public class IntEdges {
    static boolean isOddWrong(int n) { return n % 2 == 1; }
    static boolean isOdd(int n) { return n % 2 != 0; }

    public static void main(String[] args) {
        System.out.println(Integer.MAX_VALUE + 1);
        System.out.println(Integer.MIN_VALUE / -1);
        System.out.println(-3 % 2);
        System.out.println(isOddWrong(-3) + " " + isOdd(-3));
        System.out.println(Math.floorMod(-3, 2));
        System.out.println(1 << 32);
        System.out.println(1L << 32);
        System.out.println(-8 >> 1);
        System.out.println(-8 >>> 28);
        System.out.println(0.0 / 0.0);
        double nan = Double.NaN;
        System.out.println(nan == nan);
        System.out.println(Double.isNaN(nan));
    }
}
```

Вывод:

```text
-2147483648
-2147483648
-1
false true
1
1
4294967296
-4
15
NaN
false
true
```

- `Integer.MAX_VALUE + 1` перескакивает в `Integer.MIN_VALUE`. `Integer.MIN_VALUE / -1` переполняется в само себя, и исключение не выбрасывается.[^jls-15-17-2]
- Поскольку `%` сохраняет знак делимого, `n % 2 == 1` равно `false` для каждого отрицательного нечётного числа; `n % 2 != 0` работает правильно. `Math.floorMod` возвращает результат со знаком делителя, поэтому `Math.floorMod(-3, 2)` равно 1.[^jls-15-17-3][^math-floormod]
- Для `int` сдвиг использует только пять младших битов расстояния (от 0 до 31), поэтому `1 << 32` равно 1; для `long` — шесть битов (от 0 до 63). `>>` заполняет освободившиеся биты знаковым битом, `>>>` — нулями.[^jls-15-19]
- NaN не равно ничему, включая само себя: `x != x` равно `true` только для NaN. Проверяйте его с помощью `Double.isNaN`.[^jls-15-21-1]

Побитовые операторы связывают слабее, чем `==` и `!=`.[^jls-15-22][^devjava-operators] Поэтому `flags & BLOCKED != 0` группируется как `flags & (BLOCKED != 0)`, где смешиваются `int` и `boolean`, и не компилируется; пишите `(flags & BLOCKED) != 0`:[^jls-15-22]

```text
Mask.java:6: error: bad operand types for binary operator '&'
        System.out.println(flags & BLOCKED != 0);
                                 ^
  first type:  int
  second type: boolean
```

Операторы инкремента тоже сужают: `b++` для `byte`, равного 127, записывает -128.[^jls-15-14-2] Поэтому цикл вроде `for (byte x = 0; x < 200; x++)` никогда не заканчивается: для сравнения `x` продвигается до `int` и никогда не может достичь 200. Эта программа ограничивает его 1000 шагами:

```java title="ByteWrap.java"
public class ByteWrap {
    public static void main(String[] args) {
        byte b = 127;
        b++;
        System.out.println(b);
        int steps = 0;
        for (byte x = 0; x < 200; x++) {
            if (++steps > 1_000) {
                System.out.println("still looping, x = " + x);
                break;
            }
        }
    }
}
```

Вывод:

```text
-128
still looping, x = -24
```

### Внутри switch: проваливание, строки и null

В блоке switch с метками `case X:` пропущенный `break` позволяет выполнению продолжиться в следующем case. Для селектора типа `String` значения сравниваются с помощью `String.equals`, поэтому сопоставление чувствительно к регистру. Селектор, равный `null`, выбрасывает `NullPointerException` в Java 17; Java 21 делает то же самое, если в switch нет метки `case null`.[^jls17-14-11-1][^jls17-14-11-3][^jep-441]

```java title="Fallthrough.java"
public class Fallthrough {
    static int limit(String tier) {
        int limit = 0;
        switch (tier) {
            case "gold":
                limit += 5_000;
            case "silver":
                limit += 1_000;
                break;
            default:
                limit = 100;
        }
        return limit;
    }

    public static void main(String[] args) {
        System.out.println(limit("gold"));
        System.out.println(limit("silver"));
        System.out.println(limit("GOLD"));
        System.out.println(limit(null));
    }
}
```

Вывод на JDK 17:

```text
6000
1000
100
Exception in thread "main" java.lang.NullPointerException: Cannot invoke "String.hashCode()" because "<local2>" is null
	at Fallthrough.limit(Fallthrough.java:4)
	at Fallthrough.main(Fallthrough.java:20)
```

`"gold"` проваливается в case `"silver"` и получает 6000. `"GOLD"` не совпадает ни с одним case. `NullPointerException` упоминает `hashCode()` — вызов, которого нет в исходном коде; откуда он берётся, показывает следующий раздел.

`break` внутри `switch` выходит из `switch`, а не из цикла вокруг него, потому что `switch` — ближайшая цель break.[^jls-14-15] Чтобы выйти из внешнего цикла, поставьте на нём **метку** и используйте `break label;` (или `continue label;`). `break` с меткой может указывать на любую объемлющую инструкцию с меткой.[^jls-14-15][^jls-14-16]

```java title="Labeled.java"
public class Labeled {
    public static void main(String[] args) {
        long[][] batches = {{100, 200}, {300, -1, 400}, {500}};
        int checked = 0;
        search:
        for (long[] batch : batches) {
            for (long amount : batch) {
                if (amount < 0) {
                    System.out.println("invalid amount " + amount);
                    break search;
                }
                checked++;
            }
        }
        System.out.println("checked " + checked);
    }
}
```

Вывод:

```text
invalid amount -1
checked 3
```

`break` не может выйти за пределы выражения switch; выражение switch вместо этого возвращает значение с помощью `yield`.[^jls-14-15][^jep-361]

### Как компилируется switch

Switch компилируется с помощью двух инструкций JVM. `tableswitch` используется, когда варианты можно эффективно представить как индексы в таблице адресов перехода. Когда варианты разрежены, вместо неё может использоваться `lookupswitch`: она хранит отсортированные пары «ключ — адрес» и должна искать в них совпадение.[^jvms-3-10] `javap -c` показывает, какую из них выбрал `javac`. Для switch по `String` компилятор `javac` из JDK 17 генерирует больше кода:

```java title="CurrencySwitch.java"
public class CurrencySwitch {
    static int code(String currency) {
        switch (currency) {
            case "EUR": return 978;
            case "USD": return 840;
            default: return 0;
        }
    }
}
```

`javap -c CurrencySwitch` на JDK 17, метод `code`:

```text
  static int code(java.lang.String);
    Code:
       0: aload_0
       1: astore_1
       2: iconst_m1
       3: istore_2
       4: aload_1
       5: invokevirtual #7                  // Method java/lang/String.hashCode:()I
       8: lookupswitch  { // 2
                 69026: 36
                 84326: 50
               default: 61
          }
      36: aload_1
      37: ldc           #13                 // String EUR
      39: invokevirtual #15                 // Method java/lang/String.equals:(Ljava/lang/Object;)Z
      42: ifeq          61
      45: iconst_0
      46: istore_2
      47: goto          61
      50: aload_1
      51: ldc           #19                 // String USD
      53: invokevirtual #15                 // Method java/lang/String.equals:(Ljava/lang/Object;)Z
      56: ifeq          61
      59: iconst_1
      60: istore_2
      61: iload_2
      62: lookupswitch  { // 2
                     0: 88
                     1: 92
               default: 96
          }
      88: sipush        978
      91: ireturn
      92: sipush        840
      95: ireturn
      96: iconst_0
      97: ireturn
}
```

`javac` копирует селектор в скрытую локальную переменную, делает switch по её `hashCode()`, подтверждает совпадение через `equals`, сохраняет номер совпавшего case и делает switch по этому номеру. Поэтому селектор, равный `null`, падает внутри `hashCode()`, на скрытой переменной вроде `<local2>`. В JDK 17 switch по enum компилируется похожим образом: `javac` делает switch по числу, полученному из `ordinal()` константы, поэтому селектор-enum, равный `null`, падает с сообщением `Cannot invoke "….ordinal()"`.

## Senior: когда арифметика и ветвления ломаются в продакшене

### Тихое переполнение в суммах и счётчиках

Ночная задача складывает платежи за день в центах. Каждый платёж положителен, но итог получается отрицательным:

```java title="DailyTotal.java"
public class DailyTotal {
    public static void main(String[] args) {
        int[] paymentsCents = {900_000_000, 900_000_000, 900_000_000};

        int total = 0;
        for (int p : paymentsCents) {
            total += p;
        }
        System.out.println("int total:  " + total);

        long longTotal = 0;
        for (int p : paymentsCents) {
            longTotal += p;
        }
        System.out.println("long total: " + longTotal);

        int checked = 0;
        for (int p : paymentsCents) {
            checked = Math.addExact(checked, p);
        }
    }
}
```

Вывод на JDK 17:

```text
int total:  -1594967296
long total: 2700000000
Exception in thread "main" java.lang.ArithmeticException: integer overflow
	at java.base/java.lang.Math.addExact(Math.java:883)
	at DailyTotal.main(DailyTotal.java:19)
```

Как это распознать: сумма или произведение положительных значений, которое оказывается отрицательным или намного меньше ожидаемого, и значения вблизи границ `int`, -2 147 483 648 и 2 147 483 647.[^jls-4-2-1] В центах эта граница — 21 474 836,47 денежной единицы: сумма в евроцентах в `int` не может превысить примерно 21 миллион евро. В журналах ничто на это не указывает, потому что целочисленное переполнение не вызывает ошибки.[^jls-4-2-2]

Что менять:

- **Выбирайте тип под диапазон.** Документация `Math` называет лучшую практику: выбирать примитивный тип и алгоритм так, чтобы избежать переполнения.[^math] `long` вмещает до 9 223 372 036 854 775 807 минимальных единиц валюты.[^jls-4-2-1] Десятичные суммы и округление разбираются в теме [Числа и деньги](../../03-core-apis/bigdecimal-and-money/).
- **Делайте переполнение громким там, где его никогда не должно быть.** `Math.addExact`, `subtractExact`, `multiplyExact`, `negateExact` и `toIntExact` выбрасывают `ArithmeticException`, когда результат переполняется.[^math] Компромисс здесь явный: пакетная обработка останавливается со стектрейсом, в котором названа операция, вместо того чтобы завершиться с неверным балансом.
- **Следите за преобразованиями.** Расширение результата не помогает (`long x = a * b` с операндами `int`, из части middle), а составное присваивание сужает молча.[^jls-15-26-2] `Math.toIntExact(long)` — проверяемый способ вернуться к `int`.[^math]

### Отрицательные остатки: `Math.abs(hash) % n`

Распределение ключей по партициям, шардам или очередям обработчиков через `Math.abs(key.hashCode()) % n` выглядит безопасным, но для некоторых ключей результат отрицателен, и при использовании в качестве индекса массива он выбрасывает `ArrayIndexOutOfBoundsException`:

```java title="Partition.java"
public class Partition {
    public static void main(String[] args) {
        int partitions = 12;
        String key = "polygenelubricants";
        System.out.println(key.hashCode());
        System.out.println(Math.abs(key.hashCode()) % partitions);
        System.out.println(Math.floorMod(key.hashCode(), partitions));
    }
}
```

Вывод:

```text
-2147483648
-8
4
```

`String.hashCode` вычисляется по символам в арифметике `int`, поэтому он может быть любым `int`, включая `Integer.MIN_VALUE`.[^string-hashcode] `Math.abs(Integer.MIN_VALUE)` — это сам `Integer.MIN_VALUE`, то есть отрицательное число, потому что положительное значение не помещается в `int`.[^math-abs] Затем `%` сохраняет знак.[^jls-15-17-3] Это затрагивает только ключи, хеш которых в точности равен `Integer.MIN_VALUE`, поэтому код может пройти все тесты и всё равно упасть в продакшене на редком ключе. Без `abs` выражение `hash % n` отрицательно для каждого отрицательного хеша. `Math.floorMod(hash, n)` имеет знак делителя, поэтому для положительного `n` всегда лежит в диапазоне от 0 до n−1.[^math-floormod]

### Скрытая распаковка: NullPointerException без видимого вызова

Проверка лимита падает с `NullPointerException` в строке, где ни у одной переменной, которая могла бы быть `null`, не вызывается метод:

```java title="Unboxing.java"
import java.util.Map;

public class Unboxing {
    public static void main(String[] args) {
        Map<String, Integer> dailyLimits = Map.of("EUR", 10_000);
        boolean unlimited = false;
        Integer limit = unlimited ? 0 : dailyLimits.get("USD");
        System.out.println(limit);
    }
}
```

Вывод на JDK 17:

```text
Exception in thread "main" java.lang.NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.Map.get(Object)" is null
	at Unboxing.main(Unboxing.java:7)
```

`Map.get` возвращает `null`, когда соответствия нет.[^map-get] Один операнд `? :` — это `int` 0, а другой — `Integer`, поэтому условное выражение имеет тип `int`.[^jls-15-25-2] Значит, `Integer` распаковывается, а распаковка `null` выбрасывает `NullPointerException`.[^jls-5-1-8] Только после этого результат `int` снова упаковывался бы для присваивания в `Integer limit`.[^jls-5-2] То же самое происходит везде, где значение-обёртку, равное `null`, приходится распаковывать, например в `limit + 1` или `limit > 0`: любой целочисленный оператор может выбросить `NullPointerException` из-за распаковки.[^jls-4-2-2]

Как это диагностировать: начиная с JDK 14 JVM может описать в сообщении, что именно было `null` (JEP 358), а в JDK 17 это включено по умолчанию (`-XX:+ShowCodeDetailsInExceptionMessages`).[^jep-358][^java17-npe] `Integer.intValue()` в сообщении означает распаковку. Сообщение про `String.hashCode()` или `ordinal()` в строке со `switch` означает селектор, равный `null` (часть middle). Имена локальных переменных появляются, только если класс скомпилирован с отладочной информацией о локальных переменных (`javac -g`); иначе сообщение говорит `<local1>` или `<parameter1>`, как в примерах выше.[^jep-358][^javac-g]

Как это исправить: решите, что означает отсутствующее значение, и запишите это в коде явно. Если отсутствующий лимит означает значение по умолчанию, это выражает `Map.getOrDefault(key, defaultValue)`.[^map-get] Если оба операнда `? :` имеют тип `Integer`, результат остаётся `Integer` и может быть `null`, поэтому `null` нужно обработать там, где значение используется.[^jls-15-25-2]

### Исчерпывающие switch и меняющиеся enum

Общая библиотека определяет `Status { AUTHORIZED, CAPTURED }`. Сервис отчётов делает switch по нему двумя способами и скомпилирован с этой версией:

```java title="Report.java"
public class Report {
    static String label(Status s) {
        return switch (s) {
            case AUTHORIZED -> "on hold";
            case CAPTURED -> "paid";
        };
    }

    static void count(Status s) {
        switch (s) {
            case AUTHORIZED -> System.out.println("count as pending");
            case CAPTURED -> System.out.println("count as revenue");
        }
    }

    public static void main(String[] args) {
        for (Status s : Status.values()) {
            count(s);
            System.out.println(label(s));
        }
    }
}
```

Затем библиотека выпускает `Status { AUTHORIZED, CAPTURED, REFUNDED }`, и сервис запускается с новым JAR без перекомпиляции. Добавление константы enum — двоично совместимое изменение, поэтому старые class-файлы по-прежнему загружаются и работают, но switch, который встретит новую константу, может упасть.[^jls-13-4-26] Вывод на JDK 17:

```text
count as pending
on hold
count as revenue
paid
Exception in thread "main" java.lang.IncompatibleClassChangeError
	at Report.label(Report.java:3)
	at Report.main(Report.java:19)
```

Два разных сбоя:

- **Оператор switch ничего не сделал для `REFUNDED`.** Оператор switch по enum с метками-константами не является *расширенным* (enhanced) switch, поэтому он не обязан быть исчерпывающим, и если ни одна метка не совпала, он завершается нормально. JLS называет это «частой причиной трудно обнаруживаемых ошибок» («often the cause of difficult-to-detect bugs»).[^jls-14-11-2][^jls17-14-11-3] Возвраты молча выпали из подсчёта.
- **Выражение switch выбросило исключение.** Выражение switch должно быть исчерпывающим. Когда варианты покрывают все константы enum, компилятор добавляет ветку по умолчанию, которая выбрасывает исключение, если enum изменился между компиляцией и выполнением.[^jep-361] В Java 17 это `IncompatibleClassChangeError`; в Java 21 и новее — `MatchException`.[^jls17-15-28-2][^jls-15-28-2][^jep-441] В `javap -c Report` адрес по умолчанию этого switch создаёт и выбрасывает `java/lang/IncompatibleClassChangeError`.

Перекомпиляция сервиса с новой библиотекой превращает сбой во время выполнения в ошибку компиляции:

```text
Report.java:3: error: the switch expression does not cover all possible input values
        return switch (s) {
               ^
```

Из этого следует выбор дизайна. JEP 361 утверждает, что полагаться на неявную ветку по умолчанию надёжнее: при перекомпиляции компилятор проверяет, что каждая константа обработана, а явный `default` скрыл бы ошибку.[^jep-361] Цена — исключение во время выполнения, когда enum меняется без перекомпиляции, и JEP 441 называет такую ситуацию крайне необычной (highly unusual).[^jep-441] Явный `default -> throw new IllegalStateException(…)` позволяет написать сообщение получше, но лишает проверки при компиляции. Java 17 не проверяет операторы switch по enum на пропущенные константы, поэтому оператор, который должен обработать каждую константу, нужно превратить в выражение switch или дать ему `default`, который выбрасывает исключение, чтобы сбой был заметен.

## Частые ошибки и заблуждения

- **«Целочисленное деление округляет до ближайшего числа».** Оно округляет к нулю: `7 / 2` равно 3, а `-7 / 2` равно -3.[^jls-15-17-2]
- **«`%` — это математический модуль, и он никогда не бывает отрицательным».** Его результат имеет знак делимого: `-3 % 2` равно -1. Чтобы получить результат со знаком делителя, используйте `Math.floorMod`.[^jls-15-17-3][^math-floormod]
- **«`i = i++` увеличивает `i`».** Присваивание записывает обратно старое значение.[^jls-15-14-2]
- **«Для boolean `&` и `&&` — одно и то же».** Результат у них одинаковый, но `&` всегда вычисляет правый операнд, поэтому не защищает проверку на null.[^jls-15-23]
- **«Целочисленное переполнение выбрасывает исключение».** Значение молча перескакивает через границу диапазона: JLS перечисляет исключения, которые может выбросить целочисленный оператор, например `ArithmeticException` при делении или остатке от деления на ноль, и переполнения среди них нет.[^jls-4-2-2]
- **«Деление на ноль всегда выбрасывает исключение».** Только для целых чисел. Деление на ноль с плавающей точкой даёт бесконечность или NaN.[^jls-15-17-2]
- **«`x += y` — это сокращение для `x = x + y`».** Оно ещё и приводит результат к типу `x`, поэтому компилируется там, где длинная форма не компилируется, и может молча сузить значение.[^jls-15-26-2]
- **«`long total = a * b` не может переполниться, ведь `total` имеет тип `long`».** С операндами `int` умножение выполняется в `int`.[^jls-4-2-2]
- **«`break` внутри `switch` выходит из окружающего цикла».** Он выходит из `switch`; для выхода из цикла используйте `break` с меткой.[^jls-14-15]
- **«`Math.abs` никогда не возвращает отрицательное число».** `Math.abs(Integer.MIN_VALUE)` отрицательно.[^math-abs]
- **«switch по enum без `default` обрабатывает каждое значение».** Оператор switch, в котором пропущена константа, для неё молча ничего не делает; выражение switch выбрасывает исключение, если enum изменился после компиляции.[^jls-14-11-2][^jls17-15-28-2]
- **«`x == Double.NaN` проверяет на NaN».** Это всегда `false`; используйте `Double.isNaN(x)`.[^jls-15-21-1]

## На собеседовании

### Junior

- Что дают `7 / 2`, `7 % 2` и `7 / 2.0`? Как получить 3.5?
- Чем `i++` отличается от `++i`?
- Чем `&&` отличается от `&`? Почему это важно для проверки на null?
- Что напечатает `"Total: " + 2 + 3` и почему?
- Чем оператор switch отличается от выражения switch? Что делает `yield`?
- Когда цикл `do-while` ведёт себя иначе, чем `while`? Что делают `break` и `continue`?

### Middle

- Что останется в `i` после `int i = 1; i = i++;` и почему?
- Почему `short s = 1; s += 1;` компилируется, а `s = s + 1;` — нет?
- `long total = quantity * price;` даёт отрицательное число. Почему и как это исправить?
- Как проверить, что `int` нечётное, так, чтобы это работало и для отрицательных чисел?
- Чему равно `1 << 32`?
- Как работает switch по `String` и что происходит, когда строка равна `null`?
- Как выйти сразу из двух вложенных циклов?

### Senior

- Ночной отчёт о расчётах показывает отрицательный итог, хотя каждый платёж в нём положителен. Что произошло и что вы измените?
- `Math.abs(key.hashCode()) % partitions` раз в месяц падает с отрицательным индексом. Почему?
- `NullPointerException` указывает на `Integer limit = unlimited ? 0 : limits.get(currency);`. Объясните.
- В общем enum появилась новая константа. Что происходит со switch по нему в сервисах, которые не перекомпилировали? Добавили бы вы `default` в каждое выражение switch?

## Проверьте себя

### Junior

- [ ] Я умею писать цепочки `if`/`else`, циклы `while`, `do-while`, `for` и улучшенный `for` и пользоваться `break` и `continue`
- [ ] Я умею предсказывать результат целочисленного деления и `%`, а также выражения без скобок
- [ ] Я умею писать выражение switch с метками-стрелками и `yield` и объяснять проваливание в старой форме

### Middle

- [ ] Я умею предсказывать выражения с `++`, составными присваиваниями и смешанными типами и объяснять скрытое приведение в `+=`
- [ ] Я умею объяснять целочисленное переполнение, отрицательные остатки, расстояния сдвига и сравнения с NaN
- [ ] Я умею объяснять проваливание, селекторы типа `String` и `null`, и читать байт-код switch с помощью `javap -c`

### Senior

- [ ] Я умею распознавать тихое переполнение и ошибки вида `Math.abs(hash) % n` и исправлять их с помощью `long`, методов `Exact` и `Math.floorMod`
- [ ] Я умею по сообщению диагностировать `NullPointerException`, вызванное распаковкой
- [ ] Я умею объяснять, что происходит с операторами и выражениями switch, когда меняется enum, и обосновывать решение насчёт `default`

## Что почитать дальше

- [The Java Language Specification, Chapter 15](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html): все операторы с их точными правилами и примерами.
- [The Java Language Specification, §14.11](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.11): оператор switch, включая правила Java 21.
- [JEP 361: Switch Expressions](https://openjdk.org/jeps/361): зачем добавили метки-стрелки, `yield` и требование исчерпываемости.
- [`java.lang.Math`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html): методы `Exact`, `floorDiv` и `floorMod`.
- [JEP 358: Helpful NullPointerExceptions](https://openjdk.org/jeps/358): как JVM строит сообщение о том, что было null.

[^jls-15-2]: [Java Language Specification, Java SE 21, §15.2 Forms of Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.2)
[^jls-15-7]: [Java Language Specification, Java SE 21, §15.7 Evaluation Order](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.7)
[^jls-15-7-1]: [Java Language Specification, Java SE 21, §15.7.1 Evaluate Left-Hand Operand First](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.7.1)
[^jls-15-7-2]: [Java Language Specification, Java SE 21, §15.7.2 Evaluate Operands before Operation](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.7.2)
[^jls-15-7-3]: [Java Language Specification, Java SE 21, §15.7.3 Evaluation Respects Parentheses and Precedence](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.7.3)
[^jls-15-14-2]: [Java Language Specification, Java SE 21, §15.14.2 Postfix Increment Operator `++`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.14.2)
[^jls-15-15-1]: [Java Language Specification, Java SE 21, §15.15.1 Prefix Increment Operator `++`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.15.1)
[^jls-15-17]: [Java Language Specification, Java SE 21, §15.17 Multiplicative Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17)
[^jls-15-17-1]: [Java Language Specification, Java SE 21, §15.17.1 Multiplication Operator `*`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.1)
[^jls-15-17-2]: [Java Language Specification, Java SE 21, §15.17.2 Division Operator `/`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.2)
[^jls-15-17-3]: [Java Language Specification, Java SE 21, §15.17.3 Remainder Operator `%`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.3)
[^jls-15-18]: [Java Language Specification, Java SE 21, §15.18 Additive Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18)
[^jls-15-18-1]: [Java Language Specification, Java SE 21, §15.18.1 String Concatenation Operator `+`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.1)
[^jls-15-18-2]: [Java Language Specification, Java SE 21, §15.18.2 Additive Operators (`+` and `-`) for Numeric Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.2)
[^jls-15-19]: [Java Language Specification, Java SE 21, §15.19 Shift Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.19)
[^jls-15-21]: [Java Language Specification, Java SE 21, §15.21 Equality Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21)
[^jls-15-21-1]: [Java Language Specification, Java SE 21, §15.21.1 Numerical Equality Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.1)
[^jls-15-21-3]: [Java Language Specification, Java SE 21, §15.21.3 Reference Equality Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.3)
[^jls-15-22]: [Java Language Specification, Java SE 21, §15.22 Bitwise and Logical Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.22)
[^jls-15-22-2]: [Java Language Specification, Java SE 21, §15.22.2 Boolean Logical Operators `&`, `^`, and `|`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.22.2)
[^jls-15-23]: [Java Language Specification, Java SE 21, §15.23 Conditional-And Operator `&&`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.23)
[^jls-15-24]: [Java Language Specification, Java SE 21, §15.24 Conditional-Or Operator `||`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.24)
[^jls-15-25]: [Java Language Specification, Java SE 21, §15.25 Conditional Operator `? :`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.25)
[^jls-15-25-2]: [Java Language Specification, Java SE 21, §15.25.2 Numeric Conditional Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.25.2)
[^jls-15-26-2]: [Java Language Specification, Java SE 21, §15.26.2 Compound Assignment Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.26.2)
[^jls-15-28-2]: [Java Language Specification, Java SE 21, §15.28.2 Run-Time Evaluation of `switch` Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.28.2)
[^jls17-15-28-1]: [Java Language Specification, Java SE 17, §15.28.1 The Switch Block of a `switch` Expression](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.28.1)
[^jls17-15-28-2]: [Java Language Specification, Java SE 17, §15.28.2 Run-Time Evaluation of `switch` Expressions](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.28.2)
[^jls-14-9]: [Java Language Specification, Java SE 21, §14.9 The `if` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.9)
[^jls-14-11]: [Java Language Specification, Java SE 21, §14.11 The `switch` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.11)
[^jls-14-11-1-1]: [Java Language Specification, Java SE 21, §14.11.1.1 Exhaustive Switch Blocks](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.11.1.1)
[^jls-14-11-2]: [Java Language Specification, Java SE 21, §14.11.2 The Switch Block of a `switch` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.11.2)
[^jls17-14-11]: [Java Language Specification, Java SE 17, §14.11 The `switch` Statement](https://docs.oracle.com/javase/specs/jls/se17/html/jls-14.html#jls-14.11)
[^jls17-14-11-1]: [Java Language Specification, Java SE 17, §14.11.1 Switch Blocks](https://docs.oracle.com/javase/specs/jls/se17/html/jls-14.html#jls-14.11.1)
[^jls17-14-11-3]: [Java Language Specification, Java SE 17, §14.11.3 Execution of a `switch` Statement](https://docs.oracle.com/javase/specs/jls/se17/html/jls-14.html#jls-14.11.3)
[^jls-14-12]: [Java Language Specification, Java SE 21, §14.12 The `while` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.12)
[^jls-14-13]: [Java Language Specification, Java SE 21, §14.13 The `do` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.13)
[^jls-14-14-1]: [Java Language Specification, Java SE 21, §14.14.1 The basic `for` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.14.1)
[^jls-14-14-2]: [Java Language Specification, Java SE 21, §14.14.2 The enhanced `for` statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.14.2)
[^jls-14-15]: [Java Language Specification, Java SE 21, §14.15 The `break` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.15)
[^jls-14-16]: [Java Language Specification, Java SE 21, §14.16 The `continue` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.16)
[^jls-14-21]: [Java Language Specification, Java SE 21, §14.21 The `yield` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.21)
[^jls-13-4-26]: [Java Language Specification, Java SE 21, §13.4.26 Evolution of Enum Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.26)
[^jls-4-2-1]: [Java Language Specification, Java SE 21, §4.2.1 Integral Types and Values](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.1)
[^jls-4-2-2]: [Java Language Specification, Java SE 21, §4.2.2 Integer Operations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.2)
[^jls-5-1-8]: [Java Language Specification, Java SE 21, §5.1.8 Unboxing Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.8)
[^jls-5-2]: [Java Language Specification, Java SE 21, §5.2 Assignment Contexts](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.2)
[^jls-5-6]: [Java Language Specification, Java SE 21, §5.6 Numeric Contexts](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.6)
[^jvms-3-10]: [JVM Specification, Java SE 21, §3.10 Compiling Switches](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-3.html#jvms-3.10)
[^devjava-operators]: [dev.java: Using Operators in Your Programs, Operator Precedence](https://dev.java/learn/language/constructs/basics/using-operators/)
[^jep-361]: [JEP 361: Switch Expressions (JDK 14)](https://openjdk.org/jeps/361)
[^jep-441]: [JEP 441: Pattern Matching for switch (JDK 21)](https://openjdk.org/jeps/441)
[^jep-358]: [JEP 358: Helpful NullPointerExceptions (JDK 14)](https://openjdk.org/jeps/358)
[^jep-507]: [JEP 507: Primitive Types in Patterns, instanceof, and switch (Third Preview, JDK 25)](https://openjdk.org/jeps/507)
[^math]: [Math (Java SE 21 API): class description and the `addExact`, `multiplyExact`, `toIntExact` methods](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html)
[^math-abs]: [Math (Java SE 21 API): `abs(int)`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#abs(int))
[^math-floormod]: [Math (Java SE 21 API): `floorMod(int, int)`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#floorMod(int,int))
[^string-hashcode]: [String (Java SE 21 API): `hashCode()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#hashCode())
[^map-get]: [Map (Java SE 21 API): `get` and `getOrDefault`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#get(java.lang.Object))
[^java17-npe]: [JDK 17 Tool Specifications: java, Advanced Runtime Options (`-XX:+ShowCodeDetailsInExceptionMessages`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-runtime-options-for-java)
[^javac-g]: [JDK 17 Tool Specifications: javac, `-g` option](https://docs.oracle.com/en/java/javase/17/docs/specs/man/javac.html#option-g)
