---
topic: java.basics.operators-and-control-flow
lang: ru
translation_of: questions.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-26
  checked_by: [verify-content]
---

# Вопросы: операторы и управление потоком выполнения

> Ответьте на каждый вопрос, прежде чем открывать **Ответ**. Вопросы идут от junior- до senior-уровня, как и урок.

## `cents-division` Делим сумму в центах

Что напечатает эта программа?

```java
public class Main {
    public static void main(String[] args) {
        int cents = 1999;
        System.out.println(cents / 100);
        System.out.println(cents % 100);
        System.out.println(cents / 100.0);
        System.out.println(-cents / 100);
        System.out.println(cents / 0.0);
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
19
99
19.99
-19
Infinity
```

`1999 / 100` — целочисленное деление, которое округляет к нулю, поэтому результат равен 19, а `%` даёт оставшиеся 99.[^jls-15-17-2][^jls-15-17-3] С `100.0` деление выполняется в `double`.[^jls-5-6] `-1999 / 100` равно -19, а не -20: округление идёт к нулю, а не вниз. Деление ненулевого `double` на ноль не выбрасывает исключение; оно даёт бесконечность.[^jls-15-17-2]

</details>

## `null-safe-condition` Условие, которое переживёт null

`account` может быть `null`. Какое условие никогда не выбрасывает `NullPointerException` и равно `true` только для счёта, который существует и активен?

- (a) `account != null & account.isActive()`
- (b) `account.isActive() && account != null`
- (c) `account != null && account.isActive()`
- (d) `account == null || account.isActive()`

<details>
<summary>Ответ</summary>

- (a) ❌ Для операндов типа `boolean` оператор `&` всегда вычисляет обе части, поэтому `account.isActive()` вызывается, даже когда `account` равен `null`.[^jls-15-22-2][^jls-15-23]
- (b) ❌ Левый операнд вычисляется первым, поэтому `account.isActive()` выполняется до проверки на null.[^jls-15-7-1][^jls-15-23]
- (c) ✅ `&&` вычисляет правый операнд, только когда левый равен `true`, поэтому `isActive()` вызывается только для счёта, не равного null.[^jls-15-23]
- (d) ❌ Оно никогда не выбрасывает исключение, потому что `||` пропускает правый операнд, когда левый равен `true`, но по той же причине оно равно `true`, когда `account` равен `null`.[^jls-15-24]

</details>

## `precedence-output` Приоритет, конкатенация и i++

Что напечатает эта программа?

```java
public class Main {
    public static void main(String[] args) {
        int i = 3;
        int a = i++ + 2 * 3;
        System.out.println(a + " " + i);
        System.out.println("Fee: " + 2 + 3);
        System.out.println(2 + 3 + " EUR");
        System.out.println(1 + 2 * 3 - 4 / 2);
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
9 4
Fee: 23
5 EUR
5
```

- `i++` даёт старое значение 3 и затем делает `i` равным 4; `*` связывает сильнее, чем `+`, поэтому `a` равно 3 + 6 = 9.[^jls-15-14-2][^devjava-operators]
- `+` левоассоциативен. Когда слева `String`, `"Fee: " + 2` — это конкатенация, которая даёт `"Fee: 2"`, а затем `+ 3` дописывает `3`. В `2 + 3 + " EUR"` числа сначала складываются.[^jls-15-18-1]
- `1 + 2 * 3 - 4 / 2` — это `1 + 6 - 2`, то есть 5.[^devjava-operators]

</details>

## `switch-expression-rules` Правила выражений switch

Какие утверждения о выражениях switch в Java 17 верны? Выберите все подходящие.

- (a) С метками `case X ->` выполняется только код справа от совпавшей стрелки
- (b) Выражение switch по enum компилируется без `default`, когда его варианты покрывают все константы enum
- (c) В блоке справа от стрелки `yield` задаёт значение выражения switch
- (d) Выражение switch по `int` компилируется без `default`, когда его варианты — 1, 2 и 3
- (e) `break value;` задаёт значение выражения switch

<details>
<summary>Ответ</summary>

- (a) ✅ У меток-стрелок нет проваливания: если метка совпала, выполняется только выражение, блок или `throw` справа от неё.[^jep-361]
- (b) ✅ Выражение switch должно быть исчерпывающим, а набор вариантов, в котором названы все константы enum, исчерпывающий; `default` тогда разрешён, но не обязателен.[^jls-14-11-1-1][^jls17-15-28-1]
- (c) ✅ `yield` завершает объемлющее выражение switch с этим значением.[^jls-14-21][^jep-361]
- (d) ❌ Для селектора, который не является enum, выражению switch в Java 17 нужна ровно одна метка `default`; три варианта не покрывают все значения `int`.[^jls17-15-28-1]
- (e) ❌ `break` не может выйти из выражения switch. В preview-версии в JDK 12 использовался `break` со значением, и его заменили на `yield`.[^jls-14-15][^jep-361]

</details>

## `events-loop-output` Цикл с break и выражением switch

Что напечатает эта программа?

```java
public class Main {
    enum Kind { PAYMENT, REFUND, STOP }

    public static void main(String[] args) {
        Kind[] events = {Kind.PAYMENT, Kind.REFUND, Kind.PAYMENT, Kind.STOP, Kind.PAYMENT};
        int balance = 0;
        for (Kind k : events) {
            if (k == Kind.STOP) break;
            balance += switch (k) {
                case PAYMENT -> 100;
                case REFUND -> {
                    int fee = 5;
                    yield -30 - fee;
                }
                case STOP -> 0;
            };
        }
        System.out.println(balance);
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
165
```

Цикл видит `PAYMENT` (+100), `REFUND` (блок возвращает через yield -35) и `PAYMENT` (+100), затем `break` завершает цикл на `STOP`, поэтому последний `PAYMENT` так и не обрабатывается: 100 − 35 + 100 = 165.[^jls-14-15][^jls-14-21] Ветка `case STOP` никогда не выполняется, но она всё равно нужна: выражение switch должно покрывать все константы `Kind`.[^jls17-15-28-1]

</details>

## `explain-switch-forms` Оператор switch или выражение switch?

Интервьюер спрашивает: «Чем старый оператор `switch` с метками `case X:` отличается от выражения switch с метками-стрелками?» Ответьте так, как ответили бы на собеседовании, затем сравните с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** В switch с метками `case X:` выполнение начинается с совпавшей метки и продолжается через следующие метки до `break`: это проваливание (fall-through).[^jls17-14-11-3] Метки-стрелки, появившиеся в Java 14, выполняют только код справа от стрелки, без проваливания, и в одной метке можно перечислить несколько констант.[^jep-361] Выражение switch вычисляет значение: стрелка, за которой идёт выражение, или блок, который заканчивается `yield`.[^jep-361][^jls-14-21] При этом два выбора независимы: метки-стрелки работают и в операторах switch, а выражение switch может использовать метки `case X:` вместе с `yield`.[^jep-361] И выражение switch должно быть исчерпывающим: в нём есть `default` либо, для enum, вариант для каждой константы. Старый оператор switch не обязан покрывать все значения, и если ничего не совпало, он ничего не делает.[^jls-14-11-1-1][^jls17-14-11-3]

- [i1] С метками `case X:` выполнение проваливается в следующие метки до `break`
- [i2] Метки-стрелки выполняют только свой код, без проваливания, и могут перечислять несколько констант
- [i3] Выражение switch вычисляет значение, в блоке — с помощью `yield`
- [i4] Выражение switch должно быть исчерпывающим; старый оператор switch без совпадения ничего не делает

</details>

## `postfix-assignment` Что останется в переменной?

Интервьюер пишет это на доске и спрашивает, что будет напечатано:

```java
public class Main {
    public static void main(String[] args) {
        int n = 5;
        n = n++;
        System.out.println(n);
        int m = 2;
        m = m++ * ++m;
        System.out.println(m);
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
5
8
```

Значение `n++` — это значение до увеличения, 5. `n` становится 6, а затем присваивание записывает обратно 5.[^jls-15-14-2] В `m++ * ++m` левый операнд вычисляется первым: он даёт 2 и делает `m` равным 3. Затем `++m` делает `m` равным 4 и даёт 4. Произведение 8 присваивается последним.[^jls-15-7-1][^jls-15-15-1]

</details>

## `compound-assignment-cast` Почему += компилируется?

```java
short count = 1;
count += 1;          // compiles
count = count + 1;   // error: possible lossy conversion from int to short
```

Почему составное присваивание компилируется, а простое — нет?

- (a) Когда пишут `+=`, `count + 1` вычисляется в арифметике `short`, поэтому преобразовывать нечего
- (b) `count += 1` означает `count = (short) (count + 1)`: составное присваивание приводит результат к типу левого операнда
- (c) Для `+=` компилятор сначала проверяет, что результат помещается в `short`, и сообщает об ошибке, если он может не поместиться
- (d) `count + 1` имеет тип `long`, который нельзя присвоить `short`, а `+=` использует арифметику `int`

<details>
<summary>Ответ</summary>

- (a) ❌ Сложение выполняется в `int` в обеих формах: бинарное числовое продвижение превращает операнды `short` в `int`.[^jls-5-6]
- (b) ✅ `E1 op= E2` эквивалентно `E1 = (T) ((E1) op (E2))`, где `T` — тип `E1`, за исключением того, что `E1` вычисляется только один раз. Именно приведение позволяет коду скомпилироваться.[^jls-15-26-2]
- (c) ❌ Ничего не проверяется: приведение молча сужает значение, поэтому `short s = 30_000; s += 30_000;` записывает -5536.[^jls-15-26-2]
- (d) ❌ `count + 1` имеет тип `int`: ни один операнд не имеет тип `long`.[^jls-5-6]

</details>

## `order-total-overflow` Отрицательная сумма заказа

```java
int quantity = 100_000;
int priceCents = 30_000;
long total = quantity * priceCents;
```

Чему равно значение `total`? Ответьте точным числом.

<details>
<summary>Ответ</summary>

**Ответ:** -1294967296.

`quantity * priceCents` перемножает два `int`, поэтому вычисляется в 32 битах. Настоящее произведение, 3 000 000 000, больше, чем `Integer.MAX_VALUE` (2 147 483 647), и результатом становятся его младшие 32 бита: 3 000 000 000 − 4 294 967 296 = −1 294 967 296.[^jls-15-17-1][^jls-4-2-1] Только после этого он расширяется до `long`. `(long) quantity * priceCents` даёт 3000000000.[^jls-4-2-2]

</details>

## `is-odd-negative` Проверка на нечётность

```java
static boolean isOdd(int n) {
    return n % 2 == 1;
}
```

Для каких входных значений `isOdd` возвращает неверный ответ?

- (a) Для отрицательных нечётных чисел, например -3
- (b) Для отрицательных чётных чисел, например -4
- (c) Для нуля
- (d) Для `Integer.MAX_VALUE`

<details>
<summary>Ответ</summary>

- (a) ✅ Результат `%` имеет знак делимого, поэтому `-3 % 2` равно -1, и метод возвращает `false` для нечётного числа. Правильно — `n % 2 != 0` или `Math.floorMod(n, 2) == 1`.[^jls-15-17-3][^math-floormod]
- (b) ❌ `-4 % 2` равно 0, поэтому метод правильно возвращает `false`.[^jls-15-17-3]
- (c) ❌ `0 % 2` равно 0, поэтому метод правильно возвращает `false`.[^jls-15-17-3]
- (d) ❌ `Integer.MAX_VALUE` (2147483647) нечётное и положительное; `%` не переполняется, и `2147483647 % 2` равно 1.[^jls-4-2-1][^jls-15-17-3]

</details>

## `switch-in-loop-output` break внутри switch внутри цикла

Что напечатает эта программа?

```java
public class Main {
    public static void main(String[] args) {
        int points = 0;
        for (String tier : new String[] {"gold", "stop", "silver"}) {
            switch (tier) {
                case "gold":
                    points += 10;
                case "silver":
                    points += 1;
                    break;
                case "stop":
                    break;
            }
        }
        System.out.println(points);
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
12
```

У `"gold"` нет `break`, поэтому выполнение проваливается в case `"silver"`: 10 + 1.[^jls17-14-11-3] Для `"stop"` `break` выходит из `switch`, который является ближайшей целью break, а не из цикла, поэтому цикл продолжается.[^jls-14-15] `"silver"` добавляет ещё 1: 12.

</details>

## `which-are-true` Граничные случаи числовых операторов

Какие из этих выражений равны `true`? Выберите все подходящие.

- (a) `-7 / 2 == -3`
- (b) `Double.NaN == Double.NaN`
- (c) `(1 << 32) == 1`
- (d) `Math.abs(Integer.MIN_VALUE) > 0`
- (e) `Integer.MIN_VALUE / -1 == Integer.MIN_VALUE`

<details>
<summary>Ответ</summary>

- (a) ✅ Целочисленное деление округляет к нулю, поэтому `-7 / 2` равно -3, а не -4.[^jls-15-17-2]
- (b) ❌ Если хотя бы один операнд равен NaN, `==` даёт `false`, даже для самого NaN; проверка на NaN — это `Double.isNaN`.[^jls-15-21-1]
- (c) ✅ Для `int` используются только пять младших битов расстояния сдвига, поэтому сдвиг на 32 — это сдвиг на 0.[^jls-15-19]
- (d) ❌ `Math.abs(Integer.MIN_VALUE)` — это сам `Integer.MIN_VALUE`, то есть отрицательное число.[^math-abs]
- (e) ✅ Это деление переполняется, и результат равен делимому; исключение не выбрасывается.[^jls-15-17-2]

</details>

## `switch-null-selector` NullPointerException в строке со switch

Сервис на JDK 17 пишет в журнал:

```text
java.lang.NullPointerException: Cannot invoke "String.hashCode()" because "<local2>" is null
	at FeeService.limit(FeeService.java:4)
```

Строка 4 — это строка со `switch` в этом методе:

<!-- snippet -->
```java
static int limit(String tier) {
    int limit = 0;
    switch (tier) {
        case "gold": limit = 5_000; break;
        case "silver": limit = 1_000; break;
        default: limit = 100;
    }
    return limit;
}
```

В чём причина и как это правильно исправить?

- (a) `tier` равен `null`: `javac` компилирует switch по `String` в вызов `hashCode()` на скрытой копии селектора. Проверяйте на `null` до switch
- (b) `tier` содержит значение, которое не совпадает ни с одним case. Добавьте `case` для этого значения
- (c) `tier` равен `null`, и метка `default` его не ловит, потому что она не первая. Переместите `default` наверх
- (d) JIT-компилятор удалил переменную `tier`, поэтому JVM сообщает `<local2>`. Запустите с `-Xint`, чтобы увидеть настоящую ошибку

<details>
<summary>Ответ</summary>

- (a) ✅ Селектор, равный `null`, выбрасывает `NullPointerException`.[^jls17-14-11-3] `javac` из JDK 17 копирует селектор в скрытую локальную переменную и вызывает на ней `hashCode()`, поэтому сообщение называет `hashCode()` и `<local2>` (вывод `javap -c` в уроке показывает тот же код). Обработайте `null` до switch; в Java 21+ другой вариант — метка `case null`.[^jep-441]
- (b) ❌ Когда ни один case не совпал, совпадает метка `default`; даже без неё switch просто завершился бы нормально.[^jls17-14-11-1][^jls17-14-11-3]
- (c) ❌ Положение `default` не важно: селектор, равный `null`, выбрасывает исключение до того, как рассматривается какая-либо метка, и даже в Java 21 метка `default` не совпадает с `null`.[^jls17-14-11-3][^jep-441]
- (d) ❌ `<local2>` — не признак оптимизации: имена локальных переменных появляются в сообщении, только если класс скомпилирован с отладочной информацией о локальных переменных (`javac -g`); иначе в нём используются заполнители вроде `<local2>`.[^jep-358][^javac-g]

</details>

## `negative-daily-total` Отрицательный итог расчётов

Ночная задача складывает карточные платежи за день:

<!-- snippet -->
```java
int totalCents = 0;
for (Payment p : payments) {
    totalCents += p.amountCents();   // amountCents() returns int
}
```

Отчёт был правильным несколько месяцев. После рекордного дня продаж он показывает итог `-1594967296`, хотя каждый платёж положителен и ни одного исключения в журнале нет. Что произошло и как это правильно исправить?

- (a) Сумма перешла через `Integer.MAX_VALUE` и молча перескочила через границу диапазона. Суммируйте в `long` и используйте `Math.addExact` там, где переполнение должно останавливать задачу, а не портить итог
- (b) Ошибки округления при сложении с плавающей точкой накопились на большом числе платежей. Суммируйте суммы в `BigDecimal`
- (c) JIT-компилятор переставил сложения в горячем цикле, и это изменило результат. Отключите JIT для этой задачи с помощью `-Xint`
- (d) В список попал возврат с отрицательной суммой. Отфильтруйте отрицательные суммы перед сложением

<details>
<summary>Ответ</summary>

- (a) ✅ Переполнившееся сложение `int` даёт младшие биты настоящей суммы с противоположным знаком, а целочисленные операторы никак не сообщают о переполнении.[^jls-15-18-2][^jls-4-2-2] `long` вмещает до 9223372036854775807, а `Math.addExact` выбрасывает `ArithmeticException` при переполнении.[^jls-4-2-1][^math]
- (b) ❌ Суммы хранятся в центах в `int`, поэтому сложения — это целочисленная арифметика; никакого округления с плавающей точкой здесь нет.[^jls-15-18-2]
- (c) ❌ JLS позволяет реализации переставлять операции, только если доказуемо получается тот же результат, а целочисленное сложение ассоциативно, поэтому порядок не меняет результат.[^jls-15-7-3][^jls-15-18-2]
- (d) ❌ По условию каждый платёж положителен, поэтому фильтровать нечего. Отрицательный итог возникает из-за перехода через `Integer.MAX_VALUE`.[^jls-4-2-1][^jls-15-18-2]

</details>

## `abs-hash-partition` Отрицательный индекс очереди

Маршрутизатор выбирает одну из 12 очередей для каждого ключа платежа:

<!-- snippet -->
```java
int idx = Math.abs(key.hashCode()) % queues.length;
return queues[idx];
```

Он работал для миллионов ключей. Потом один ключ стабильно падает с `ArrayIndexOutOfBoundsException: Index -8 out of bounds for length 12`. В чём причина и как это исправить?

- (a) `hashCode()` ключа равен `Integer.MIN_VALUE`, для которого `Math.abs` возвращает то же отрицательное значение, а `%` сохраняет знак. Используйте `Math.floorMod(key.hashCode(), queues.length)`
- (b) `String.hashCode()` возвращает разные значения при разных запусках JVM, и этот ключ был направлен по хешу из другого запуска. Храните номер очереди вместе с ключом
- (c) `%` возвращает отрицательный результат, когда делитель не является степенью двойки. Сделайте 16 очередей
- (d) `%` переполнился, потому что хеш-код был большим числом. Вычисляйте индекс в арифметике `long`

<details>
<summary>Ответ</summary>

- (a) ✅ `Math.abs(Integer.MIN_VALUE)` равно `Integer.MIN_VALUE`, то есть отрицательно, а результат `%` имеет знак делимого.[^math-abs][^jls-15-17-3] `"polygenelubricants".hashCode()` — как раз такой ключ: на JDK 17 этот код падает именно с таким сообщением. `Math.floorMod` имеет знак делителя, поэтому для 12 очередей результат всегда от 0 до 11.[^math-floormod]
- (b) ❌ `String.hashCode()` определён формулой от символов, поэтому не зависит от запуска; и даже другой хеш после `Math.abs` дал бы неотрицательный индекс, кроме случая `Integer.MIN_VALUE`.[^string-hashcode][^math-abs]
- (c) ❌ Знак `%` зависит от делимого, а не от делителя; при отрицательном делимом результат может быть отрицательным для любого делителя.[^jls-15-17-3]
- (d) ❌ Остаток никогда не переполняется: его модуль всегда меньше модуля делителя.[^jls-15-17-3]

</details>

## `ternary-unboxing-npe` NullPointerException в проверке лимита

Проверка лимита падает в продакшене на JDK 17:

<!-- snippet -->
```java
Integer limit = unlimited ? 0 : dailyLimits.get(currency);   // line 42
```

```text
java.lang.NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.Map.get(Object)" is null
	at LimitService.check(LimitService.java:42)
```

`dailyLimits` — это `Map<String, Integer>`, а `unlimited` равно `false`. В чём причина?

- (a) `dailyLimits` равен `null`, поэтому вызов `get` на нём выбрасывает исключение
- (b) Один операнд — это `int` 0, поэтому условное выражение имеет тип `int`, и `Integer`, который вернул `get`, то есть `null`, распаковывается
- (c) Переменная типа `Integer` не может хранить `null`, поэтому присваивание результата `get` в `limit` выбрасывает исключение
- (d) `Map.get` выбрасывает `NullPointerException`, когда в карте нет записи для ключа

<details>
<summary>Ответ</summary>

- (a) ❌ В сообщении сказано, что `null` было **возвращаемое значение** `Map.get(Object)`, значит, карта существовала и `get` завершился нормально.[^jep-358]
- (b) ✅ Когда один операнд `? :` имеет примитивный тип, а другой — его тип-обёртку, тип выражения — примитивный.[^jls-15-25-2] `Map.get` возвращает `null`, когда соответствия нет, а распаковка `null` выбрасывает `NullPointerException`; `Integer.intValue()` в сообщении — это и есть распаковка.[^map-get][^jls-5-1-8] Решите, что означает отсутствующий лимит, и обработайте это явно, например с помощью `getOrDefault`, если действует значение по умолчанию.[^map-get]
- (c) ❌ `Integer` — ссылочный тип и может хранить `null`; если бы выражение имело тип `Integer`, `limit` просто был бы `null`.[^jls-15-25-2]
- (d) ❌ `Map.get` возвращает `null`, когда в карте нет соответствия для ключа.[^map-get]

</details>

## `enum-new-constant` Новая константа в общем enum

Сервис отчётов на JDK 17 скомпилирован с `enum Status { AUTHORIZED, CAPTURED }`:

<!-- snippet -->
```java
static String label(Status s) {
    return switch (s) {
        case AUTHORIZED -> "on hold";
        case CAPTURED -> "paid";
    };
}

static void count(Status s) {
    switch (s) {
        case AUTHORIZED -> pending++;
        case CAPTURED -> revenue++;
    }
}
```

Затем общая библиотека выпускает `Status` с третьей константой, `REFUNDED`, и сервис запускается с ней без перекомпиляции. Что произойдёт, когда платёж `REFUNDED` пройдёт через `count`, а затем через `label`?

- (a) `count` для него ничего не сделает, а `label` выбросит `IncompatibleClassChangeError`
- (b) Оба метода выбросят `IncompatibleClassChangeError`
- (c) `count` для него ничего не сделает, а `label` вернёт `null`
- (d) JVM откажется загружать класс сервиса при запуске, потому что `Status` изменился

<details>
<summary>Ответ</summary>

- (a) ✅ Оператор switch не обязан быть исчерпывающим, и если ни одна метка не совпала, он завершается нормально.[^jls17-14-11-3] Выражение switch, которое покрывает все константы, получает ветку по умолчанию, добавленную компилятором, и в Java 17 она выбрасывает `IncompatibleClassChangeError`; Java 21 и новее выбрасывают вместо этого `MatchException`.[^jep-361][^jls17-15-28-2][^jep-441]
- (b) ❌ Скрытая ветка по умолчанию есть только у выражения switch. JLS отмечает, что оператор switch молча ничего не делает, когда ни одна метка не подходит.[^jls-14-11-2]
- (c) ❌ Выражение switch никогда не завершается без значения: если ни одна метка не совпала, оно выбрасывает исключение.[^jls17-15-28-2]
- (d) ❌ Добавление константы enum — двоично совместимое изменение, поэтому существующие class-файлы по-прежнему загружаются; упасть может только switch, который встретит новую константу.[^jls-13-4-26]

</details>

## `default-in-enum-switch` Нужен ли default в каждом switch по enum?

На код-ревью коллега добавляет `default -> throw new IllegalStateException("unknown status")` в каждое выражение switch по enum `PaymentStatus` вашей команды, «на всякий случай». Интервьюер спрашивает, согласны ли вы. Ответьте так, как ответили бы на собеседовании senior, затем сравните с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** Для выражений switch по нашему собственному enum — нет. Выражение switch должно быть исчерпывающим, поэтому без `default` компилятор проверяет, что каждая константа обработана, и когда кто-то добавляет константу, каждое выражение switch, которое её пропускает, перестаёт компилироваться.[^jls-14-11-1-1] Защита во время выполнения уже есть: для выражения switch, которое покрывает все константы, компилятор добавляет скрытую ветку по умолчанию, которая выбрасывает исключение, если enum изменился после компиляции, — `IncompatibleClassChangeError` в Java 17 и `MatchException` в Java 21+.[^jep-361][^jls17-15-28-2][^jls-15-28-2] Явный `default` убирает проверку при компиляции: новая константа молча уходит в `default` и обнаруживается только во время выполнения — именно это довод JEP 361.[^jep-361] Его польза — собственное сообщение об ошибке ценой этой проверки. Где `default`, который выбрасывает исключение, действительно помогает, так это в старых операторах switch по enum: они не проверяются и ничего не делают для необработанной константы, поэтому их стоит превратить в выражения switch или дать им выбрасывающий `default`.[^jls-14-11-2]

- [i1] Без `default` компилятор при перекомпиляции сообщает о выражениях switch, в которых пропущена константа
- [i2] Компилятор уже добавляет ветку по умолчанию, которая выбрасывает исключение во время выполнения, если enum изменился (`IncompatibleClassChangeError` в 17, `MatchException` в 21+)
- [i3] Явный `default` скрывает пропущенную константу до выполнения; выигрыш от него — собственное сообщение
- [i4] Старые операторы switch не проверяются и молча ничего не делают, поэтому им нужен выбрасывающий `default` или переписывание в выражения switch

</details>

[^jls-15-7-1]: [Java Language Specification, Java SE 21, §15.7.1 Evaluate Left-Hand Operand First](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.7.1)
[^jls-15-7-3]: [Java Language Specification, Java SE 21, §15.7.3 Evaluation Respects Parentheses and Precedence](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.7.3)
[^jls-15-14-2]: [Java Language Specification, Java SE 21, §15.14.2 Postfix Increment Operator `++`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.14.2)
[^jls-15-15-1]: [Java Language Specification, Java SE 21, §15.15.1 Prefix Increment Operator `++`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.15.1)
[^jls-15-17-1]: [Java Language Specification, Java SE 21, §15.17.1 Multiplication Operator `*`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.1)
[^jls-15-17-2]: [Java Language Specification, Java SE 21, §15.17.2 Division Operator `/`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.2)
[^jls-15-17-3]: [Java Language Specification, Java SE 21, §15.17.3 Remainder Operator `%`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.3)
[^jls-15-18-1]: [Java Language Specification, Java SE 21, §15.18.1 String Concatenation Operator `+`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.1)
[^jls-15-18-2]: [Java Language Specification, Java SE 21, §15.18.2 Additive Operators (`+` and `-`) for Numeric Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.2)
[^jls-15-19]: [Java Language Specification, Java SE 21, §15.19 Shift Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.19)
[^jls-15-21-1]: [Java Language Specification, Java SE 21, §15.21.1 Numerical Equality Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.1)
[^jls-15-22-2]: [Java Language Specification, Java SE 21, §15.22.2 Boolean Logical Operators `&`, `^`, and `|`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.22.2)
[^jls-15-23]: [Java Language Specification, Java SE 21, §15.23 Conditional-And Operator `&&`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.23)
[^jls-15-24]: [Java Language Specification, Java SE 21, §15.24 Conditional-Or Operator `||`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.24)
[^jls-15-25-2]: [Java Language Specification, Java SE 21, §15.25.2 Numeric Conditional Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.25.2)
[^jls-15-26-2]: [Java Language Specification, Java SE 21, §15.26.2 Compound Assignment Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.26.2)
[^jls-15-28-2]: [Java Language Specification, Java SE 21, §15.28.2 Run-Time Evaluation of `switch` Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.28.2)
[^jls17-15-28-1]: [Java Language Specification, Java SE 17, §15.28.1 The Switch Block of a `switch` Expression](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.28.1)
[^jls17-15-28-2]: [Java Language Specification, Java SE 17, §15.28.2 Run-Time Evaluation of `switch` Expressions](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.28.2)
[^jls-14-11-1-1]: [Java Language Specification, Java SE 21, §14.11.1.1 Exhaustive Switch Blocks](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.11.1.1)
[^jls-13-4-26]: [Java Language Specification, Java SE 21, §13.4.26 Evolution of Enum Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.26)
[^jls-14-11-2]: [Java Language Specification, Java SE 21, §14.11.2 The Switch Block of a `switch` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.11.2)
[^jls17-14-11-1]: [Java Language Specification, Java SE 17, §14.11.1 Switch Blocks](https://docs.oracle.com/javase/specs/jls/se17/html/jls-14.html#jls-14.11.1)
[^jls17-14-11-3]: [Java Language Specification, Java SE 17, §14.11.3 Execution of a `switch` Statement](https://docs.oracle.com/javase/specs/jls/se17/html/jls-14.html#jls-14.11.3)
[^jls-14-15]: [Java Language Specification, Java SE 21, §14.15 The `break` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.15)
[^jls-14-21]: [Java Language Specification, Java SE 21, §14.21 The `yield` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.21)
[^jls-4-2-1]: [Java Language Specification, Java SE 21, §4.2.1 Integral Types and Values](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.1)
[^jls-4-2-2]: [Java Language Specification, Java SE 21, §4.2.2 Integer Operations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.2)
[^jls-5-1-8]: [Java Language Specification, Java SE 21, §5.1.8 Unboxing Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.8)
[^jls-5-6]: [Java Language Specification, Java SE 21, §5.6 Numeric Contexts](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.6)
[^devjava-operators]: [dev.java: Using Operators in Your Programs, Operator Precedence](https://dev.java/learn/language/constructs/basics/using-operators/)
[^jep-361]: [JEP 361: Switch Expressions (JDK 14)](https://openjdk.org/jeps/361)
[^jep-441]: [JEP 441: Pattern Matching for switch (JDK 21)](https://openjdk.org/jeps/441)
[^jep-358]: [JEP 358: Helpful NullPointerExceptions (JDK 14)](https://openjdk.org/jeps/358)
[^math]: [Math (Java SE 21 API): class description and the `addExact`, `multiplyExact`, `toIntExact` methods](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html)
[^math-abs]: [Math (Java SE 21 API): `abs(int)`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#abs(int))
[^math-floormod]: [Math (Java SE 21 API): `floorMod(int, int)`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#floorMod(int,int))
[^string-hashcode]: [String (Java SE 21 API): `hashCode()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#hashCode())
[^map-get]: [Map (Java SE 21 API): `get` and `getOrDefault`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#get(java.lang.Object))
[^javac-g]: [JDK 17 Tool Specifications: javac, `-g` option](https://docs.oracle.com/en/java/javase/17/docs/specs/man/javac.html#option-g)
