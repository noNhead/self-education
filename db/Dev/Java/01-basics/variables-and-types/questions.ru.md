---
topic: java.basics.variables-and-types
lang: ru
translation_of: questions.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-25
  checked_by: [verify-content]
---

# Вопросы: переменные, примитивные и ссылочные типы

> Ответьте на каждый вопрос, прежде чем открывать **Ответ**. Вопросы идут от junior- до senior-уровня, как и урок.

## `type-for-amount` Тип для сумм в центах

Платёжный сервис хранит суммы в целых центах. Один перевод может достигать 50 000 000,00 EUR, то есть 5 000 000 000 центов, и каждый цент должен быть точным. Какой примитивный тип должен быть у поля суммы?

- (a) `long`
- (b) `int`
- (c) `float`
- (d) `short`

<details>
<summary>Ответ</summary>

- (a) ✅ `long` хранит целые числа до 9 223 372 036 854 775 807, поэтому 5 000 000 000 помещается точно.[^jls-4-2-1]
- (b) ❌ Наибольшее `int` — 2 147 483 647, это меньше 5 000 000 000; значение не поместится, а суммы будут тихо переполняться.[^jls-4-2-1][^jls-4-2-2]
- (c) ❌ У `float` всего 24 бита точности, поэтому выше 2^24 (16 777 216) не каждое целое число центов можно представить.[^jls-4-2-3][^jls-5-1-2]
- (d) ❌ `short` доходит только до 32 767.[^jls-4-2-1]

</details>

## `wallet-aliasing` Две переменные, один кошелёк

Что выведет эта программа?

```java
public class Wallets {
    static class Wallet {
        long cents;
    }

    public static void main(String[] args) {
        final Wallet main = new Wallet();
        Wallet backup = main;
        long limit = 100;
        long copy = limit;
        backup.cents = 500;
        copy = 300;
        main.cents += 1;
        System.out.println(main.cents + " " + backup.cents);
        System.out.println(limit + " " + copy);
        System.out.println(main == backup);
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
501 501
100 300
true
```

`backup = main` копирует ссылку, поэтому обе переменные ссылаются на один и тот же объект `Wallet`, и изменение через любую из них видно через другую.[^jls-4-3-1] `copy = limit` копирует значение, поэтому изменение `copy` не затрагивает `limit`.[^jls-4-3-1] `final` не даёт снова присвоить `main`, но поля объекта по-прежнему могут меняться.[^jls-4-12-4] `==` для ссылок даёт `true`, потому что обе ссылаются на один и тот же объект.[^jls-15-21-3]

</details>

## `max-plus-two` За пределами наибольшего int

<!-- snippet -->
```java
int x = Integer.MAX_VALUE;
x = x + 2;
System.out.println(x);
```

Что выведет последняя строка? Ответьте числом.

<details>
<summary>Ответ</summary>

**Ответ:** -2147483647.

`Integer.MAX_VALUE` — это 2 147 483 647. Точная сумма, 2 147 483 649, не помещается в `int`, а результат переполненного сложения — это младшие 32 бита точной суммы: 2 147 483 649 − 2^32 = −2 147 483 647. Исключение не выбрасывается.[^jls-4-2-1][^jls-4-2-2][^jls-15-18-2]

</details>

## `literals-compile` Какие объявления компилируются?

Какие из этих объявлений локальных переменных компилируются? Выберите все подходящие.

- (a) `long fee = 3_000_000_000;`
- (b) `long fee = 3_000_000_000L;`
- (c) `float rate = 1.5;`
- (d) `byte flags = 100;`
- (e) `int code = 010;`

<details>
<summary>Ответ</summary>

- (a) ❌ Без `L` литерал имеет тип `int`, а 3 000 000 000 слишком велико для литерала `int`; javac сообщает «integer number too large». Тип переменной роли не играет.[^jls-3-10-1]
- (b) ✅ С суффиксом `L` литерал имеет тип `long`; подчёркивания между цифрами разрешены.[^jls-3-10-1]
- (c) ❌ `1.5` — литерал типа `double`, а `double` в `float` — сужающее преобразование, которое присваивание не выполняет неявно; пишите `1.5f`.[^jls-3-10-2][^jls-5-2]
- (d) ✅ `100` — константное выражение типа `int`, значение которого помещается в `byte`, поэтому присваивание может его сузить.[^jls-5-2]
- (e) ✅ Компилируется, но ведущий `0` делает литерал восьмеричным, поэтому `code` равно 8, а не 10.[^jls-3-10-1]

</details>

## `locals-compile` Локальные переменные, var и final

Каждый фрагмент — тело метода. Какие из них компилируются? Выберите все подходящие.

- (a) `int total; System.out.println(total);`
- (b) `var fee = 35; fee = "35";`
- (c) `var rate = 1.5; rate = rate * 2;`
- (d) `final int retries = 3; retries = 4;`

<details>
<summary>Ответ</summary>

- (a) ❌ Локальная переменная не получает значения по умолчанию; ей должно быть определённо присвоено значение до чтения, поэтому javac сообщает «variable total might not have been initialized».[^jls-4-12-5][^jls-16]
- (b) ❌ `var` выводит тип один раз, из инициализатора: `fee` имеет тип `int`, и присвоить ему `String` нельзя.[^jls-14-4-1][^jep286]
- (c) ✅ `rate` имеет тип `double`, и `rate * 2` — тоже `double`.[^jls-14-4-1][^jls-5-6]
- (d) ❌ `final`-переменной можно присвоить значение только один раз.[^jls-4-12-4]

</details>

## `explain-primitive-reference` Примитив или ссылка?

Интервьюер спрашивает: «Чем примитивный тип отличается от ссылочного в Java?» Ответьте так, как ответили бы на собеседовании, затем сравните с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** В Java восемь примитивных типов: `boolean` и числовые типы `byte`, `short`, `int`, `long`, `char`, `float` и `double`. Переменная примитивного типа хранит само значение. Всё остальное — ссылочные типы: классы, интерфейсы и массивы. Ссылочная переменная хранит ссылку на объект или `null`. Присваивание копирует то, что хранит переменная, поэтому после `b = a` две ссылочные переменные указывают на один объект, и изменение через одну видно через другую. `==` сравнивает значения для примитивов и идентичность для ссылок; содержимое сравнивают через `equals`. Поля получают значения по умолчанию (`0`, `false`, `null`), а локальным переменным нужно присвоить значение до использования.[^jls-4][^jls-4-12-1][^jls-4-12-2][^jls-4-3-1][^jls-15-21-3][^jls-4-12-5]

В вашем ответе было:

- [i1] Восемь примитивных типов, а ссылочные типы — это классы, интерфейсы и массивы
- [i2] Примитивная переменная хранит значение; ссылочная хранит ссылку на объект или `null`
- [i3] Присваивание копирует ссылку, поэтому две переменные могут разделять один объект
- [i4] `==` сравнивает идентичность для ссылок; `equals` сравнивает содержимое
- [i5] У полей есть значения по умолчанию; локальным переменным нужно присвоить значение до использования

</details>

## `cast-results` Приведения и составное присваивание

Что выведет эта программа?

```java
public class Casts {
    public static void main(String[] args) {
        byte b = 120;
        b += 10;
        System.out.println(b);
        System.out.println((int) -7.9);
        System.out.println((short) 70_000);
        System.out.println((int) 1e10);
        float f = 16_777_217;
        System.out.println(f);
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
-126
-7
4464
2147483647
1.6777216E7
```

- `b += 10` означает `b = (byte) (b + 10)`: 130 не помещается в `byte`, и если оставить его младшие 8 бит, получится 130 − 256 = −126.[^jls-15-26-2][^jls-5-1-3]
- Приведение `double` к `int` округляет к нулю, поэтому −7,9 становится −7.[^jls-5-1-3]
- `(short) 70_000` оставляет младшие 16 бит: 70 000 − 65 536 = 4 464.[^jls-5-1-3]
- `1e10` слишком велико для `int`, поэтому приведение даёт наибольшее `int`.[^jls-5-1-3]
- `int` во `float` — расширяющее преобразование, но у `float` 24 бита точности, поэтому 16 777 217 (2^24 + 1) округляется до 16 777 216.[^jls-5-1-2][^jls-4-2-3]

</details>

## `micros-per-hour` Микросекунды в часе

Эта строка должна вычислять число микросекунд в часе, 3 600 000 000:

<!-- snippet -->
```java
long micros = 1000 * 1000 * 3600;
```

Вместо этого получается −694967296. Какие замены дают 3 600 000 000? Выберите все подходящие.

- (a) `long micros = 1000L * 1000 * 3600;`
- (b) `long micros = (long) (1000 * 1000 * 3600);`
- (c) `long micros = 1000 * 1000 * 3600L;`
- (d) `double micros = 1000 * 1000 * 3600;`

<details>
<summary>Ответ</summary>

- (a) ✅ Если первый операнд — `long`, первое умножение выполняется в 64 битах, и следующее тоже, потому что его левый операнд теперь `long`.[^jls-4-2-2]
- (b) ❌ Приведение применяется к результату умножения `int`, которое уже переполнилось; расширение неверного значения оставляет его неверным.[^jls-4-2-2][^jls-15-17-1]
- (c) ✅ `1000 * 1000` — это 1 000 000, что помещается в `int`; затем `1,000,000 * 3600L` — умножение `long`.[^jls-4-2-2]
- (d) ❌ Правая часть по-прежнему вычисляется в арифметике `int`; переполненный результат затем расширяется до `double`.[^jls-4-2-2][^jls-5-1-2]

</details>

## `wrapper-identity` Что гарантировано для упакованных значений?

<!-- snippet -->
```java
Integer a = 100, b = 100;
Integer c = 1000, d = 1000;
```

Какие выражения гарантированно равны `true` в любой реализации Java SE? Выберите все подходящие.

- (a) `a == b`
- (b) `c == d`
- (c) `c.equals(d)`
- (d) `c == 1000`

<details>
<summary>Ответ</summary>

- (a) ✅ Упаковка константного выражения со значением от -128 до 127 всегда даёт один и тот же объект, поэтому `==` даёт `true`.[^jls-5-1-7]
- (b) ❌ Для других значений JLS запрещает какие-либо предположения об идентичности упакованных значений. На JDK 17 с настройками по умолчанию это `false`; с `-XX:AutoBoxCacheMax=1000` — `true`.[^jls-5-1-7][^integer-cache-src]
- (c) ✅ `equals` сравнивает значения `int`, которые хранят объекты.[^integer-equals]
- (d) ✅ Один из операндов — `int`, поэтому `Integer` распаковывается, и сравниваются числа.[^jls-15-21-1]

</details>

## `limit-npe` NullPointerException, хотя null не видно

Сервис читает дневные лимиты так:

<!-- snippet -->
```java
Map<String, Integer> dailyLimits = loadLimits();
int limit = dailyLimits.get(currency);
```

Для `currency = "CHF"` вторая строка выбрасывает:

```text
java.lang.NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.Map.get(Object)" is null
```

Что произошло?

- (a) В map нет записи для `"CHF"` (или она отображает его в `null`), поэтому `get` вернул `null`, а распаковка `null` в `int` выбрасывает `NullPointerException`
- (b) Сам `dailyLimits` равен `null`, поэтому вызов `get` у него выбрасывает исключение
- (c) Лимит для `"CHF"` больше 127, поэтому `Integer` не может преобразовать его обратно в `int`
- (d) `Integer` нельзя присвоить `int` без явного приведения, поэтому JVM отвергает присваивание во время выполнения

<details>
<summary>Ответ</summary>

- (a) ✅ Распаковка `Integer` вызывает `intValue()`, а распаковка ссылки `null` выбрасывает `NullPointerException`; сообщение называет `Map.get` источником `null`.[^jls-5-1-8][^java-npe] Проверяйте отсутствие записи до распаковки.
- (b) ❌ Сообщение говорит, что `null` — это возвращаемое значение `Map.get`, значит, `get` был вызван у существующей map.[^java-npe]
- (c) ❌ Диапазон от -128 до 127 касается того, какие упакованные объекты кэшируются; распаковка работает для любого значения `int`.[^integer-valueof][^jls-5-1-8]
- (d) ❌ Контекст присваивания допускает распаковку, поэтому код компилируется без приведения.[^jls-5-2]

</details>

## `float-specials` NaN, нули и бесконечность

`x` имеет тип `double`. Какие утверждения верны? Выберите все подходящие.

- (a) `x == Double.NaN` равно `true` ровно тогда, когда `x` — NaN
- (b) `Double.isNaN(x)` равно `true` ровно тогда, когда `x` — NaN
- (c) `0.0 == -0.0` равно `true`
- (d) `Double.MIN_VALUE` — самое отрицательное конечное `double`
- (e) `1.0 / 0` выбрасывает `ArithmeticException`

<details>
<summary>Ответ</summary>

- (a) ❌ `==` даёт `false`, если хотя бы один операнд — NaN, поэтому здесь `false`, даже когда `x` — NaN.[^jls-15-21-1]
- (b) ✅ Это и есть проверка на NaN; `x != x` тоже работает.[^jls-15-21-1]
- (c) ✅ Положительный и отрицательный ноль равны при сравнении через `==`, хотя `Double.equals` их различает.[^jls-4-2-3][^double-equivalence]
- (d) ❌ `Double.MIN_VALUE` — наименьшее **положительное** `double`, 2^-1074; самое отрицательное конечное `double` — `-Double.MAX_VALUE`.[^double-min]
- (e) ❌ `0` продвигается до `double`, а деление с плавающей точкой на ноль даёт положительную бесконечность без исключения. Исключение выбрасывает только целочисленное деление на ноль.[^jls-5-6][^jls-15-17-2]

</details>

## `explain-int-integer` int и Integer

Интервьюер спрашивает: «Чем `int` отличается от `Integer`? Что может пойти не так, если их смешивать?» Ответьте, затем сравните с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** `int` — примитивный тип: переменная хранит число и не может быть `null`. `Integer` — его класс-обёртка: ссылка на объект, которая может быть `null`. Компилятор преобразует их друг в друга автоматически (упаковка и распаковка); для `Integer` упаковка компилируется в `Integer.valueOf`. Три вещи идут не так. Распаковка `null`, например результата `Map.get` для отсутствующего ключа, выбрасывает `NullPointerException`. `==` для двух `Integer` сравнивает идентичность, а гарантированно кэшируются только значения от -128 до 127, поэтому `==` работает в тестах с маленькими числами и ломается на больших; используйте `equals`. И каждое упакованное значение — отдельный объект, поэтому упаковка в циклах и больших коллекциях стоит памяти и выделений.[^jls-4-12-1][^jls-5-1-7][^jls-5-1-8][^integer-valueof][^jls-15-21-3][^jep450]

В вашем ответе было:

- [i1] `int` хранит значение и не может быть `null`; `Integer` — ссылка на объект и может быть `null`
- [i2] Компилятор упаковывает и распаковывает автоматически (`Integer.valueOf`, `intValue`)
- [i3] Распаковка `null` выбрасывает `NullPointerException`
- [i4] `==` для обёрток сравнивает идентичность; гарантированно кэшируются только значения от -128 до 127; используйте `equals`
- [i5] Упакованные значения — объекты, а это стоит памяти и выделений

</details>

## `negative-settlement` Отрицательный дневной итог

Задание расчёта (settlement) складывает карточные платежи за день:

<!-- snippet -->
```java
int totalCents = 0;
for (Payment p : payments) {
    totalCents += p.amountCents();   // amountCents() returns int
}
```

Оно работало год. В первый день большой распродажи отчёт показывает отрицательный итог, хотя каждый платёж положительный. Какова наиболее вероятная причина и правильное исправление?

- (a) Сумма превысила 2 147 483 647 центов, и `int` тихо переполнился; накапливайте в `long` с `Math.addExact`, чтобы будущее переполнение выбросило исключение, а не испортило итог
- (b) `int` потерял точность на больших значениях, как это бывает с типами с плавающей точкой; накапливайте в `double`
- (c) Java выбросила бы исключение при переполнении, значит, был обработан платёж с отрицательной суммой; добавьте шаг проверки
- (d) JIT-компилятор переставил сложения под нагрузкой; объявите `totalCents` как `volatile`

<details>
<summary>Ответ</summary>

- (a) ✅ Наибольшее `int` — 2 147 483 647, около 21,5 миллиона в денежных единицах, а целочисленное сложение переполняется без всякой ошибки, обычно в отрицательное число.[^jls-4-2-1][^jls-15-18-2] В `long` места хватает, а `Math.addExact` выбросит `ArithmeticException`, если переполнится даже он.[^math-exact]
- (b) ❌ Арифметика `int` точна, пока не переполнится; `double` добавил бы ошибки округления, поскольку суммы вроде 0,1 нельзя точно представить в двоичном виде.[^jls-4-2-2][^bigdecimal-double]
- (c) ❌ Целочисленные операторы никак не сообщают о переполнении, поэтому отрицательный итог не требует отрицательного платежа.[^jls-4-2-2]
- (d) ❌ Цикл выполняется в одном потоке, поэтому никакой другой поток ему не мешает, а `volatile` не меняет диапазон `int`: 2 147 483 647 по-прежнему наибольшее значение.[^jls-4-2-1]

</details>

## `json-payment-id` Веб-приложение показывает не тот идентификатор платежа

Java-сервис возвращает платежи в JSON, а идентификаторы типа `long` записывает как числа JSON. Поддержка сообщает, что веб-приложение показывает платёж `9007199254740992`, тогда как строка в базе данных и журнал сервиса говорят `9007199254740993`. Меньшие идентификаторы отображаются правильно. В чём причина и как это исправить?

- (a) Браузер разбирает числа JSON как значения IEEE 754 binary64, которые не могут хранить каждое целое больше 2^53 − 1; отправляйте идентификатор строкой JSON
- (b) Java-`long` переполнился при генерации идентификатора; переведите столбец и поле на `BigInteger`
- (c) JSON-библиотека округляет каждый `long` до `int` перед записью; настройте её на запись 64-битных чисел
- (d) База данных хранила идентификатор как `double`; поменяйте тип столбца на целочисленный

<details>
<summary>Ответ</summary>

- (a) ✅ Числа JavaScript — это binary64, и каждое целое больше `Number.MAX_SAFE_INTEGER` (2^53 − 1) делит своё значение с другим целым; 9007199254740993 становится 9007199254740992. RFC 8259 отмечает, что при таком ПО совместимы целые числа в диапазоне [-(2^53)+1, 2^53-1]. Строка не преобразуется в число.[^ecma-safe][^rfc8259-6]
- (b) ❌ 9007199254740993 намного меньше наибольшего `long`, 9 223 372 036 854 775 807, а журнал сервиса показывает правильное значение.[^jls-4-2-1]
- (c) ❌ `int` вообще не может хранить значение около 9 × 10^15, поэтому значение отличалось бы радикально, а не на единицу.[^jls-4-2-1][^jls-5-1-3]
- (d) ❌ В строке базы данных и в журнале сервиса значение правильное, значит, изменение происходит после сервиса.

</details>

## `shard-index` Сбой раз в сто лет

Маршрутизатор выбирает для счёта один из 10 шардов базы данных:

<!-- snippet -->
```java
int index = Math.abs(accountId.hashCode()) % 10;
return shards[index];
```

Для очень небольшого числа счетов он выбрасывает `ArrayIndexOutOfBoundsException: Index -8 out of bounds for length 10`. Почему и как это исправить?

- (a) Для хеш-кода `Integer.MIN_VALUE` `Math.abs` возвращает `Integer.MIN_VALUE`, а его остаток от деления на 10 равен −8; используйте `Math.floorMod(accountId.hashCode(), 10)`
- (b) `String.hashCode` при каждом запуске JVM возвращает случайное значение, поэтому индекс меняется между запусками; храните номер шарда вместе со счётом
- (c) Оператор `%` выбрасывает исключение для отрицательных чисел, и оно сообщается как ошибка индекса; используйте `/`
- (d) Два потока одновременно пишут в `index`, поэтому иногда там значение из другого вызова; сделайте метод `synchronized`

<details>
<summary>Ответ</summary>

- (a) ✅ `Math.abs(Integer.MIN_VALUE)` равно `Integer.MIN_VALUE`, а это отрицательное число.[^math-abs] Остаток от деления отрицательного делимого отрицателен или равен нулю, здесь −8.[^jls-15-17-3] `Math.floorMod` возвращает результат со знаком делителя, поэтому при 10 шардах он от 0 до 9.[^math-floormod]
- (b) ❌ `String.hashCode` задан формулой над символами, поэтому он одинаков при каждом запуске и на любой JVM.[^string-hashcode]
- (c) ❌ `%` работает с отрицательными операндами; исключение он выбрасывает, только когда делитель равен нулю.[^jls-15-17-3]
- (d) ❌ `index` — локальная переменная, которая создаётся заново при каждом выполнении метода, поэтому вызовы её не разделяют; и для этого ключа значение неверно при каждом вызове.[^jls-4-12-3]

</details>

## `boxing-memory` Кэш балансов

Сервис на JDK 21 держит в памяти 20 миллионов балансов счетов в `Map<Long, Long>` и тратит много времени на сборку мусора. Какие утверждения верны для его 64-битной JVM HotSpot с раскладкой заголовков объектов по умолчанию? Выберите все подходящие.

- (a) Каждый ключ и каждое значение `Long` — отдельный объект со своим заголовком: от 12 до 16 байт перед 8 байтами значения, в зависимости от конфигурации JVM
- (b) Код вроде `Long total = 0L; for (...) total += amount;` может выделять новый `Long` на каждой итерации
- (c) Запуск JVM с большим `-XX:AutoBoxCacheMax` устраняет затраты на каждую запись, потому что тогда каждое упакованное значение берётся из кэша
- (d) `HashMap` хранит значения `Long` прямо в своей таблице, как `long[]` хранит свои элементы, поэтому упаковка там ничего дополнительно не стоит

<details>
<summary>Ответ</summary>

- (a) ✅ Упаковка создаёт объект-обёртку, а при традиционной раскладке заголовка, которая по умолчанию до JDK 26 включительно, заголовки объектов в 64-битной JVM HotSpot занимают от 96 до 128 бит, в зависимости от конфигурации; значение `long` — 64 бита. (Компактные 64-битные заголовки включаются по выбору в JDK 24 и 25 и используются по умолчанию начиная с JDK 27.)[^jls-5-1-7][^jep450][^jep534][^jls-4-2]
- (b) ✅ `total += amount` распаковывает, складывает и снова упаковывает результат; вне кэшируемого диапазона `Long.valueOf` создаёт новый объект. На JDK 17 миллион таких сложений выделил около 24 МБ.[^jls-15-26-2][^jls-5-1-7][^long-valueof]
- (c) ❌ `-XX:AutoBoxCacheMax` задаёт размер кэша `Integer`, а не кэша `Long`, и балансы разбросаны по гораздо большему диапазону, чем любой кэш.[^integer-cache-src][^long-valueof]
- (d) ❌ Переменная типа `Long` хранит ссылку на объект, а не само число; `long[]` хранит значения.[^jls-4-12-2][^jls-4-3-1]

</details>

## `explain-numeric-safety` Числа, которым можно доверять в платёжном сервисе

Интервьюер спрашивает: «От каких числовых ошибок вы защищаетесь в платёжном сервисе и как?» Ответьте, затем сравните с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** Во-первых, переполнение: целочисленная арифметика Java тихо «заворачивается», поэтому суммы и итоги хранятся в `long` (или в `BigDecimal`, когда важны доли минорной единицы), а там, где неверное число хуже упавшего запроса, я использую `Math.addExact`, `multiplyExact` и `toIntExact`. Я слежу за арифметикой `int`, которая переполняется до расширения, например `a * b`, присвоенное `long`, и за составными присваиваниями, которые молча сужают значение; в JDK 21 о них сообщает `-Xlint:lossy-conversions`. Во-вторых, `double` не используется для денег, потому что значения вроде 0,1 в двоичном виде неточны. В-третьих, граничные случаи: `Math.abs(Integer.MIN_VALUE)` отрицательно, поэтому маршрутизация по хешу использует `Math.floorMod`. В-четвёртых, упаковка: обёртки сравниваются через `equals`, никогда через `==`, а распаковка `null` — это `NullPointerException`. В-пятых, границы: идентификаторы больше 2^53 − 1 отправляются JSON-клиентам строками.[^jls-4-2-2][^math-exact][^jls-15-26-2][^javac-lint][^bigdecimal-double][^math-abs][^math-floormod][^jls-5-1-7][^jls-5-1-8][^rfc8259-6]

В вашем ответе было:

- [i1] Целочисленное переполнение происходит тихо; суммы и итоги — в `long` или `BigDecimal`, с `Math.*Exact` там, где переполнение нужно поймать
- [i2] Переполнение до расширения и составное присваивание с потерей, и способ их находить (ревью кода, `-Xlint:lossy-conversions`)
- [i3] Никакого `double` для денег из-за двоичного округления
- [i4] `Math.abs(Integer.MIN_VALUE)` и `Math.floorMod` для маршрутизации по хешу
- [i5] Обёртки: `equals` вместо `==` и `null` при распаковке
- [i6] Идентификаторы больше 2^53 − 1 — строками в JSON

</details>

[^jls-3-10-1]: [Java Language Specification, Java SE 21, §3.10.1 Integer Literals](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.10.1)
[^jls-3-10-2]: [Java Language Specification, Java SE 21, §3.10.2 Floating-Point Literals](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.10.2)
[^jls-4]: [Java Language Specification, Java SE 21, Chapter 4 Types, Values, and Variables (introduction)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html)
[^jls-4-2]: [Java Language Specification, Java SE 21, §4.2 Primitive Types and Values](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2)
[^jls-4-2-1]: [Java Language Specification, Java SE 21, §4.2.1 Integral Types and Values](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.1)
[^jls-4-2-2]: [Java Language Specification, Java SE 21, §4.2.2 Integer Operations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.2)
[^jls-4-2-3]: [Java Language Specification, Java SE 21, §4.2.3 Floating-Point Types and Values](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.2.3)
[^jls-4-3-1]: [Java Language Specification, Java SE 21, §4.3.1 Objects](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.3.1)
[^jls-4-12-1]: [Java Language Specification, Java SE 21, §4.12.1 Variables of Primitive Type](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.1)
[^jls-4-12-2]: [Java Language Specification, Java SE 21, §4.12.2 Variables of Reference Type](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.2)
[^jls-4-12-3]: [Java Language Specification, Java SE 21, §4.12.3 Kinds of Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.3)
[^jls-4-12-4]: [Java Language Specification, Java SE 21, §4.12.4 `final` Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4)
[^jls-4-12-5]: [Java Language Specification, Java SE 21, §4.12.5 Initial Values of Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.5)
[^jls-5-1-2]: [Java Language Specification, Java SE 21, §5.1.2 Widening Primitive Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.2)
[^jls-5-1-3]: [Java Language Specification, Java SE 21, §5.1.3 Narrowing Primitive Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.3)
[^jls-5-1-7]: [Java Language Specification, Java SE 21, §5.1.7 Boxing Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.7)
[^jls-5-1-8]: [Java Language Specification, Java SE 21, §5.1.8 Unboxing Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.8)
[^jls-5-2]: [Java Language Specification, Java SE 21, §5.2 Assignment Contexts](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.2)
[^jls-5-6]: [Java Language Specification, Java SE 21, §5.6 Numeric Contexts](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.6)
[^jls-14-4-1]: [Java Language Specification, Java SE 21, §14.4.1 Local Variable Declarators and Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.4.1)
[^jls-15-17-1]: [Java Language Specification, Java SE 21, §15.17.1 Multiplication Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.1)
[^jls-15-17-2]: [Java Language Specification, Java SE 21, §15.17.2 Division Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.2)
[^jls-15-17-3]: [Java Language Specification, Java SE 21, §15.17.3 Remainder Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.3)
[^jls-15-18-2]: [Java Language Specification, Java SE 21, §15.18.2 Additive Operators for Numeric Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.2)
[^jls-15-21-1]: [Java Language Specification, Java SE 21, §15.21.1 Numerical Equality Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.1)
[^jls-15-21-3]: [Java Language Specification, Java SE 21, §15.21.3 Reference Equality Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.3)
[^jls-15-26-2]: [Java Language Specification, Java SE 21, §15.26.2 Compound Assignment Operators](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.26.2)
[^jls-16]: [Java Language Specification, Java SE 21, Chapter 16 Definite Assignment](https://docs.oracle.com/javase/specs/jls/se21/html/jls-16.html)
[^jep286]: [JEP 286: Local-Variable Type Inference (JDK 10)](https://openjdk.org/jeps/286)
[^jep450]: [JEP 450: Compact Object Headers (Experimental, JDK 24)](https://openjdk.org/jeps/450)
[^jep534]: [JEP 534: Compact Object Headers by Default (JDK 27)](https://openjdk.org/jeps/534)
[^integer-valueof]: [Integer.valueOf(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#valueOf(int))
[^integer-equals]: [Integer.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#equals(java.lang.Object))
[^long-valueof]: [Long.valueOf(long) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Long.html#valueOf(long))
[^integer-cache-src]: [OpenJDK jdk17u, `Integer.java`: `IntegerCache` and `-XX:AutoBoxCacheMax`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/Integer.java)
[^double-min]: [Double.MIN_VALUE (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#MIN_VALUE)
[^double-equivalence]: [Double (Java SE 21 API): Floating-point Equality, Equivalence, and Comparison](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#equivalenceRelation)
[^math-exact]: [Math.addExact, multiplyExact, toIntExact (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#addExact(int,int))
[^math-abs]: [Math.abs(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#abs(int))
[^math-floormod]: [Math.floorMod(int, int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#floorMod(int,int))
[^string-hashcode]: [String.hashCode() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#hashCode())
[^bigdecimal-double]: [BigDecimal(double) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#%3Cinit%3E(double))
[^java-npe]: [JDK 21 Tool Specifications: java, Advanced Runtime Options (`-XX:+ShowCodeDetailsInExceptionMessages`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#advanced-runtime-options-for-java)
[^javac-lint]: [JDK 21 Tool Specifications: javac, `-Xlint` keys](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-Xlint-custom)
[^ecma-safe]: [ECMAScript 2025 Language Specification, §21.1.2.6 Number.MAX_SAFE_INTEGER](https://tc39.es/ecma262/2025/#sec-number.max_safe_integer)
[^rfc8259-6]: [RFC 8259, §6 Numbers](https://www.rfc-editor.org/rfc/rfc8259#section-6)
