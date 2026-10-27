---
topic: java.basics.strings
lang: ru
translation_of: questions.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-26
  checked_by: [verify-content]
---

# Вопросы: строки и текст

> Ответьте на каждый вопрос, прежде чем открывать **Ответ**. Вопросы идут от junior- до senior-уровня, как и урок.

## `ignored-result` Статус, который не меняется

Что напечатает эта программа?

```java
import java.util.Locale;

public class Main {
    public static void main(String[] args) {
        String status = " paid ";
        status.strip();
        status.toUpperCase(Locale.ROOT);
        System.out.println("[" + status + "]");
        status = status.strip().toUpperCase(Locale.ROOT);
        System.out.println("[" + status + "]");
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
[ paid ]
[PAID]
```

Строки неизменяемы: `strip()` и `toUpperCase()` возвращают новые строки и оставляют `status` прежней.[^string-class] Первые два вызова выбрасывают свои результаты; только присваивание в предпоследней строке заставляет `status` ссылаться на новую строку.

</details>

## `currency-check-fails` Тест проходит, продакшен — нет

В платёжном сервисе есть такая проверка:

<!-- snippet -->
```java
static boolean isEuro(String currency) {
    return currency == "EUR";
}
```

Модульный тест `isEuro("EUR")` проходит. В продакшене `currency` приходит из разобранного JSON-запроса, отладчик показывает её значение ровно как три символа `EUR`, а `isEuro` возвращает `false`. В чём причина и как это исправить?

- (a) `==` сравнивает ссылки; литерал в тесте — тот же объект из пула, что и литерал в методе, а разобранное значение — другой объект. Используйте `"EUR".equals(currency)`
- (b) Разобранное значение содержит невидимые пробельные символы вокруг кода; вызовите `currency.strip()` перед сравнением через `==`
- (c) Строки, разобранные из JSON, хранятся в UTF-8, а литералы — в UTF-16, поэтому `==` видит разные байты; сначала преобразуйте значение через `getBytes`
- (d) `==` для строк сравнивает только их хеш-коды, а хеш-код разобранной строки вычисляется позже; сначала вызовите `currency.hashCode()`

<details>
<summary>Ответ</summary>

- (a) ✅ `==` истинно, только когда оба операнда ссылаются на один и тот же объект, а разные объекты `String` с одинаковыми символами сравниваются как `false`.[^jls-15-21-3] Литералы интернируются, поэтому тест сравнивает один объект из пула с самим собой; строка, созданная парсером во время выполнения, — новый объект.[^jls-3-10-5] `equals` сравнивает символы, а литерал на первом месте вдобавок справляется с `null`.[^string-equals]
- (b) ❌ Отладчик показывает ровно три символа, а `strip()` вернул бы ещё один новый объект, который `==` всё равно не счёл бы равным литералу.[^string-strip][^jls-15-21-3]
- (c) ❌ Любая `String` — последовательность кодовых единиц UTF-16, из каких бы байтов её ни декодировали; `==` вообще не сравнивает ни байты, ни символы, только ссылки.[^string-class][^jls-15-21-3]
- (d) ❌ `==` для ссылок никогда не вызывает `hashCode`; оно истинно только для одного и того же объекта.[^jls-15-21-3]

</details>

## `split-version` Разбиение строки версии

Что напечатает эта программа?

```java
public class Main {
    public static void main(String[] args) {
        String version = "17.0.11";
        System.out.println(version.split(".").length);
        System.out.println(version.split("\\.").length);
        System.out.println("EUR,USD,,".split(",").length);
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
0
3
2
```

Аргумент `split` — регулярное выражение, а `.` совпадает с любым символом. Каждый символ становится разделителем, все части пусты, а `split` без ограничения отбрасывает пустые строки в конце, поэтому ничего не остаётся. `"\\."` — экранированная точка, и строка разбивается на `17`, `0` и `11`. В последней строке две пустые строки в конце отбрасываются.[^string-split]

</details>

## `concat-order` Числа и null в конкатенации

Что напечатает эта программа?

```java
public class Main {
    public static void main(String[] args) {
        int fee = 2;
        String note = null;
        System.out.println("Fee: " + fee + 3);
        System.out.println(fee + 3 + " EUR");
        System.out.println("Note: " + note);
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
Fee: 23
5 EUR
Note: null
```

`+` группируется слева направо. В первой строке `"Fee: " + fee` уже строка, поэтому `3` дописывается. Во второй строке `fee + 3` — целочисленное сложение, выполненное до появления строки.[^jls-15-18-1] Преобразование в строку превращает ссылку `null` в `"null"`.[^jls-5-1-11]

</details>

## `text-block-letter` Письмо в текстовом блоке

Что напечатает эта программа?

```java
public class Main {
    public static void main(String[] args) {
        String letter = """
            Dear %s,
              your balance is %s.
            """.formatted("Ann", "10.00");
        System.out.print(letter);
        System.out.println(letter.endsWith("\n"));
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
Dear Ann,
  your balance is 10.00.
true
```

Отступ, общий для всех строк, включая строку с закрывающими `"""`, несущественный и удаляется; два дополнительных пробела перед `your` сохраняются. Закрывающий разделитель стоит на отдельной строке, поэтому строка заканчивается переводом строки.[^jls-3-10-6][^string-stripindent] `formatted` подставляет значения вместо `%s`.[^string-formatted]

</details>

## `explain-immutability` Почему String неизменяем?

Интервьюер спрашивает: «Почему `String` в Java неизменяем и чем вы за это платите?» Ответьте так, как ответили бы на собеседовании, затем сверьтесь с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** `String` нельзя изменить после создания; методы вроде `replace` возвращают новую строку. Благодаря этому строки можно безопасно разделять: литералы интернируются в пуле строк, а один и тот же объект может лежать во многих map и полях. Неизменяемые строки можно передавать между потоками без синхронизации, а JLS указывает, что механизмы безопасности языка полагаются на то, что строки по-настоящему неизменяемы. Класс также может кэшировать свой хеш-код, что помогает ключам `HashMap`. Цена в том, что каждое изменение создаёт новый объект, поэтому текст, который собирается шаг за шагом, например в цикле, стоит собирать через `StringBuilder`.[^string-class][^jls-3-10-5][^jls-17-5][^string17-source][^stringbuilder]

В вашем ответе было:

- [i1] Строка никогда не меняется; «изменяющие» методы возвращают новую строку
- [i2] Совместное использование: пул строк и безопасное повторное использование одного объекта
- [i3] Потокобезопасность и безопасность без синхронизации
- [i4] Кэшированный хеш-код
- [i5] Цена: новый объект на каждое изменение, поэтому для пошаговой сборки — `StringBuilder`

</details>

## `pool-which-true` Какие сравнения истинны?

<!-- snippet -->
```java
static final String CCY = "EUR";

public static void main(String[] args) {
    String id = "EUR-1";
    String n = "1";
    final String f = "1";
    // each option is printed here
}
```

Какие из этих строк печатают `true`? Выберите все подходящие.

- (a) `System.out.println(id == (CCY + "-1"));`
- (b) `System.out.println(id == (CCY + "-" + f));`
- (c) `System.out.println(id == (CCY + "-" + n));`
- (d) `System.out.println(id == (CCY + "-" + n).intern());`
- (e) `System.out.println(id == new String("EUR-1"));`

<details>
<summary>Ответ</summary>

- (a) ✅ `CCY` — константная переменная, поэтому `CCY + "-1"` — константное выражение; оно вычисляется при компиляции и интернируется, как литерал `"EUR-1"`.[^jls-15-29][^jls-3-10-5]
- (b) ✅ `f` объявлена `final` и инициализирована литералом, поэтому тоже является константной переменной, и всё выражение — константное.[^jls-15-29]
- (c) ❌ `n` не `final`, поэтому конкатенация выполняется во время выполнения и создаёт новую `String`.[^jls-15-18-1][^jls-3-10-5]
- (d) ✅ `intern()` возвращает строку из пула, равную результату, — это тот объект, на который ссылается `id`.[^string-intern]
- (e) ❌ `new String` создаёт копию, новый объект.[^string-new-string]

</details>

## `javac-concat-bytecode` Что javac генерирует для +?

С `javac` из JDK 17 и параметрами по умолчанию вы компилируете:

<!-- snippet -->
```java
String line = id + ";" + amount + ";" + currency;   // id, currency: String; amount: long
```

Что делает байт-код правой части?

- (a) Делает один вызов `invokedynamic`; его bootstrap-метод в `StringConcatFactory` создаёт код конкатенации во время выполнения, а аргументами передаются только `id`, `amount` и `currency`
- (b) Создаёт `StringBuilder`, пять раз вызывает `append`, а затем `toString`
- (c) Загружает одну строковую константу, которую javac вычислил при компиляции
- (d) Четыре раза вызывает `String.concat`, создавая промежуточную строку на каждом шаге

<details>
<summary>Ответ</summary>

- (a) ✅ Начиная с JDK 9 javac транслирует конкатенацию в вызов `invokedynamic` с bootstrap-методом из `StringConcatFactory`; постоянные части уходят в рецепт, поэтому передаются только значения переменных. `javap -c` на JDK 17 показывает `makeConcatWithConstants`.[^jep280][^concat-factory]
- (b) ❌ Так javac компилировал конкатенацию до JDK 9; именно эту трансляцию заменил JEP 280.[^jep280]
- (c) ❌ При компиляции вычисляются только константные выражения, а `id`, `amount` и `currency` не константные переменные.[^jls-15-29]
- (d) ❌ javac не транслирует `+` в вызовы `String.concat`; в JDK 17 он генерирует один `invokedynamic`.[^jep280]

</details>

## `emoji-length` Какой длины эта строка?

<!-- snippet -->
```java
String s = "Pay " + new String(Character.toChars(0x1F4B3)) + "!";   // U+1F4B3 CREDIT CARD
```

Что возвращает `s.length()`?

<details>
<summary>Ответ</summary>

**Ответ:** 7.

В `"Pay "` 4 значения `char`, в `"!"` — 1. U+1F4B3 лежит выше U+FFFF, поэтому это дополнительный символ, и он занимает два значения `char` — суррогатную пару. `length()` считает кодовые единицы UTF-16: 4 + 2 + 1 = 7, тогда как `codePointCount` вернул бы 6.[^jls-3-1][^string-length][^string-codepointcount]

</details>

## `mojibake-zurich` Два символа вместо одного

В отчёте партнёра город `Zürich` выглядит как `ZÃ¼rich`: `ü` превратился в два символа `Ã¼`, а всё остальное цело. Какое объяснение даёт ровно такой результат?

- (a) Текст был закодирован в UTF-8, где `ü` занимает два байта, а байты были декодированы как ISO-8859-1 или windows-1252, где каждый байт — один символ
- (b) Текст был закодирован в ISO-8859-1 и декодирован как UTF-8, поэтому байт `ü` был заменён
- (c) Компактные строки не могут хранить `ü` в одном байте, поэтому JVM разбила его на два символа
- (d) `substring` разрезал суррогатную пару пополам, и каждая половина стала отдельным символом

<details>
<summary>Ответ</summary>

- (a) ✅ `ü` занимает два байта в UTF-8 и один в ISO-8859-1. При декодировании двух байтов UTF-8 однобайтовой кодировкой каждый байт превращается в отдельный символ, здесь это `Ã` и `¼`.[^jep400][^string-new-bytes]
- (b) ❌ Обратная ошибка даёт другой симптом: одиночный байт `0xFC` не является корректным UTF-8, и `new String(bytes, UTF_8)` заменяет его на U+FFFD — один символ замены.[^string-new-bytes][^charset-decoder]
- (c) ❌ `ü` (U+00FC) — символ Latin-1, который компактные строки хранят в одном байте; к тому же внутреннее хранение никогда не меняет символы, которые содержит строка.[^jep254]
- (d) ❌ `ü` — это U+00FC, одно значение `char`; суррогатные пары бывают только у символов выше U+FFFF.[^jls-3-1]

</details>

## `text-block-closing` Где закрывающий разделитель?

Что напечатает эта программа? (Пробелы заменены точками.)

```java
public class Main {
    public static void main(String[] args) {
        String codes = """
                EUR
              USD
              """;
        System.out.print(codes.replace(' ', '.'));
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
..EUR
USD
```

Удаляемые несущественные пробелы — это наименьший отступ среди непустых строк и строки с закрывающим разделителем: здесь 14 пробелов, у `USD` и у закрывающих `"""`. У `EUR` их 16, поэтому 2 пробела остаются.[^string-stripindent][^jls-3-10-6]

</details>

## `explain-string-pool` Объясните пул строк

Интервьюер спрашивает: «Что такое пул строк? Как строка в него попадает и когда `==` истинно для двух строк?» Ответьте, затем сверьтесь с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** Пул — это набор уникальных экземпляров `String`, который ведёт класс `String`. Каждый строковый литерал и каждое строковое константное выражение интернируются, поэтому один и тот же литерал всегда ссылается на один и тот же объект, даже в разных классах. Константное выражение может использовать `final`-переменные, инициализированные константами, поэтому `PREFIX + "1"` с `final`-переменной `PREFIX` тоже попадает в пул. Строки, вычисленные во время выполнения — конкатенацией с неконстантными значениями, разбором или через `new String`, — новые объекты вне пула, если только не вызвать `intern()`, который возвращает равную строку из пула. Поэтому `==` истинно для двух строк, только когда обе ссылаются на один и тот же объект, например для двух литералов или двух интернированных строк; для сравнения содержимого используется `equals`.[^string-intern][^jls-3-10-5][^jls-15-29][^jls-15-21-3]

В вашем ответе было:

- [i1] Литералы и константные выражения интернируются автоматически
- [i2] Константные выражения включают `final`-переменные, инициализированные константами
- [i3] Строки, созданные во время выполнения, — новые объекты; `intern()` возвращает экземпляр из пула
- [i4] `==` сравнивает ссылки; содержимое сравнивается через `equals`

</details>

## `dedup-what-changes` Включаем дедупликацию строк

Сервис на JDK 17 с G1 держит в куче около 4 миллионов объектов `java.lang.String` и 4 миллиона массивов `byte[]`, если верить `jcmd <pid> GC.class_histogram`. Почти все они — значения полей `status` и `currency`, разобранные из JSON: десяток различных значений, каждое повторяется много раз. Строки живут часами. Вы перезапускаете сервис с `-XX:+UseStringDeduplication`. Какие утверждения верны? Выберите все подходящие.

- (a) После нескольких сборок большинство экземпляров `byte[]` исчезает, потому что равные строки теперь разделяют один массив
- (b) Число экземпляров `java.lang.String` остаётся примерно тем же
- (c) Дедупликация находит только строки, которые сначала были интернированы через `intern()`
- (d) Каждая строка дедуплицируется в момент создания, ещё до того, как парсер её вернёт

<details>
<summary>Ответ</summary>

- (a) ✅ Дедупликация заставляет объекты `String` с равным содержимым указывать на один общий массив, а старые массивы становятся мусором.[^jep192][^java-dedup]
- (b) ✅ Сами объекты `String` она никогда не заменяет, потому что это было бы заметно коду, который полагается на их идентичность; разделяются только массивы.[^jep192]
- (c) ❌ Дедупликация работает с любыми объектами `String`, которые обходит сборщик; изменений кода она не требует. Интернированные строки и без неё уже разделяются.[^jep192][^string-intern]
- (d) ❌ Кандидаты отбираются во время сборок, когда достигают порога возраста (по умолчанию 3) или переносятся в старый регион, а обрабатывает их фоновый поток.[^java-dedup][^jep192]

</details>

## `status-on-one-region` Поиск enum падает в одном регионе

Статусы платежей приходят строками в нижнем регистре и отображаются через `PaymentStatus.valueOf(status.toUpperCase())`. Код работает годами. После развёртывания сервиса на новых хостах в другом регионе только эти хосты пишут в журнал:

```text
java.lang.IllegalArgumentException: No enum constant com.example.PaymentStatus.FAİLED
```

В чём причина?

- (a) `toUpperCase()` использует локаль по умолчанию, которая на новых хостах турецкая, а в ней заглавная форма `i` — это `İ` с точкой, поэтому `"failed"` становится `"FAİLED"`
- (b) Тело JSON на новых хостах декодируется кодировкой платформы, и ASCII-буква `i` портится при декодировании
- (c) `Enum.valueOf` сравнивает имена с помощью правил сортировки (collation) локали по умолчанию, а на новых хостах они другие
- (d) JVM на новых хостах работает без компактных строк, поэтому буква `i` хранится в двух байтах и больше не совпадает

<details>
<summary>Ответ</summary>

- (a) ✅ `toUpperCase()` без аргументов использует локаль по умолчанию, которую JVM берёт из окружения хоста, а турецкое отображение `i` — это `İ` (U+0130). Исправление — `toUpperCase(Locale.ROOT)`.[^string-touppercase-locale][^string-tolowercase][^locale-setdefault][^locale-root]
- (b) ❌ В сообщении все буквы правильные, кроме одной, которую правильно перевели в верхний регистр, но по другим правилам. Неверная кодировка дала бы символы замены или искажённый текст (mojibake), а не заглавную букву конкретной локали.[^string-new-bytes][^jep400]
- (c) ❌ `valueOf` требует, чтобы имя точно совпадало с идентификатором константы enum; локаль он не использует.[^enum-valueof]
- (d) ❌ Внутреннее хранение строки никогда не меняет её символы и результат сравнений.[^jep254][^java-compactstrings]

</details>

## `replacement-chars-in-names` Странные символы в импортированных именах

Ночное задание импортирует имена клиентов из файла партнёра через `new String(bytes, StandardCharsets.UTF_8)`. Имена с умлаутами приходят с U+FFFD (отображается как `�`) вместо умлаута, а в журналах нет ошибок. Партнёр подтверждает, что файл в ISO-8859-1. Какое утверждение верно?

- (a) Конструктор молча заменяет некорректные входные данные на U+FFFD; декодируйте файл через `StandardCharsets.ISO_8859_1`
- (b) Конструктор бросил `MalformedInputException`, и блок `catch` в задании его проглотил; запишите исключение в журнал, чтобы увидеть причину
- (c) Из-за компактных строк JVM хранит имена в Latin-1, поэтому умлауты теряются; запустите её с `-XX:-CompactStrings`
- (d) Запуск JVM с `-Dfile.encoding=UTF-8` заставит конструктор правильно декодировать файл

<details>
<summary>Ответ</summary>

- (a) ✅ `String(byte[], Charset)` всегда заменяет некорректные входные данные и неотображаемые символы строкой замены кодировки, а у декодера замена — U+FFFD, поэтому задание не видит никакой ошибки. Декодирование той кодировкой, в которой файл был записан, это исправляет. Там, где неправильный ввод должен останавливать задание, декодируйте с помощью `CharsetDecoder` той кодировки, которая способна это обнаружить, например UTF-8: его действие по умолчанию — сообщать об ошибках, поэтому `decode` бросает `MalformedInputException`.[^string-new-bytes][^charset-decoder][^charset-decoder-decode]
- (b) ❌ Этот конструктор не бросает исключение на некорректных входных данных; он их заменяет.[^string-new-bytes]
- (c) ❌ В Latin-1 есть умлауты, а компактные строки никогда не меняют символы строки; повреждение произошло при декодировании.[^jep254]
- (d) ❌ Кодировка передаётся явно, поэтому кодировка по умолчанию здесь ни при чём, а байты в ISO-8859-1, а не в UTF-8.[^string-new-bytes][^jep400]

</details>

## `one-byte-per-char` Какие строки компактные?

Какие из этих строк на JDK 17 с настройками по умолчанию хранят один байт на символ? Выберите все подходящие.

- (a) `"EUR"`
- (b) `"Zürich"` (`ü` — это U+00FC)
- (c) `"100 €"` (`€` — это U+20AC)
- (d) `"Москва"` (кириллические буквы)

<details>
<summary>Ответ</summary>

- (a) ✅ Все символы входят в Latin-1, поэтому строка использует один байт на символ.[^jep254][^java-compactstrings]
- (b) ✅ U+00FC входит в ISO-8859-1/Latin-1, поэтому `Zürich` тоже хранится по одному байту на символ.[^jep254]
- (c) ❌ `€` не входит в Latin-1, а один такой символ делает всю строку UTF-16, по два байта на символ.[^java-compactstrings]
- (d) ❌ Кириллические буквы не входят в Latin-1, поэтому строка хранится в UTF-16.[^java-compactstrings]

Эффект виден в гистограмме классов: массивы `byte[]` строк в UTF-16 больше.[^jcmd]

</details>

## `explain-intern-vs-dedup` Миллионы повторяющихся строк

Интервьюер говорит: «Наш сервис держит миллионы строк, но большинство из них — одни и те же несколько кодов статуса и валюты. Вы бы использовали `intern()` или дедупликацию строк и почему?» Ответьте, затем сверьтесь с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** Сначала я бы подтвердил это гистограммой классов: число `String` и `byte[]` исчисляется миллионами. Дедупликация (`-XX:+UseStringDeduplication`; в JDK 17 — с G1, начиная с JDK 18 — и с другими сборщиками) не требует изменений кода: во время сборок она заставляет равные строки разделять один массив, но каждый объект `String` остаётся, и обрабатываются только строки, прожившие достаточно долго. `intern()` возвращает один канонический `String`, поэтому исчезают и повторяющиеся объекты, но его нужно вызывать там, где значения создаются, он стоит поиска в таблице при каждом вызове и окупается только для повторяющихся значений: интернирование уникальных значений, например идентификаторов, только раздувает таблицу строк. Для десятка кодов я бы интернировал их или отображал на enum либо на небольшую map канонических значений прямо в парсере; дедупликация — вариант без изменения кода, когда дубликаты приходят из многих мест. Затем я бы снова измерил гистограммой.[^jcmd][^jep192][^java-dedup][^jdk18-rn][^string-intern]

В вашем ответе было:

- [i1] Сначала измерить гистограммой классов (`jcmd GC.class_histogram`)
- [i2] Дедупликация разделяет только массивы; объекты `String` остаются
- [i3] Дедупликация не требует изменений кода и работает со строками, пережившими сборки
- [i4] `intern()` убирает повторяющиеся объекты, но его нужно вызывать при создании, и он помогает только для повторяющихся значений
- [i5] Решение для этого случая и повторное измерение после него

</details>

[^string-class]: [String (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#class-description)
[^string-equals]: [String.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#equals(java.lang.Object))
[^string-strip]: [String.strip() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#strip())
[^string-split]: [String.split(String, int) and split(String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#split(java.lang.String,int))
[^string-formatted]: [String.formatted(Object...) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#formatted(java.lang.Object...))
[^string-stripindent]: [String.stripIndent() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#stripIndent())
[^string-intern]: [String.intern() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#intern())
[^string-new-string]: [String(String) constructor (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#%3Cinit%3E(java.lang.String))
[^string-length]: [String.length() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#length())
[^string-codepointcount]: [String.codePointCount(int, int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#codePointCount(int,int))
[^string-new-bytes]: [String(byte[], Charset) constructor (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#%3Cinit%3E(byte%5B%5D,java.nio.charset.Charset))
[^string-tolowercase]: [String.toLowerCase() (Java SE 21 API): API Note](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#toLowerCase())
[^string-touppercase-locale]: [String.toUpperCase(Locale) (Java SE 21 API): table of locale-sensitive mappings](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#toUpperCase(java.util.Locale))
[^string17-source]: [OpenJDK jdk17u, `String.java`: fields `value`, `coder`, `hash`, `hashIsZero` and `hashCode()`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/String.java)
[^stringbuilder]: [StringBuilder (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StringBuilder.html)
[^locale-root]: [Locale.ROOT (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Locale.html#ROOT)
[^locale-setdefault]: [Locale.setDefault(Locale) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Locale.html#setDefault(java.util.Locale))
[^enum-valueof]: [Enum.valueOf(Class, String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#valueOf(java.lang.Class,java.lang.String))
[^charset-decoder]: [CharsetDecoder (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/charset/CharsetDecoder.html)
[^charset-decoder-decode]: [CharsetDecoder.decode(ByteBuffer) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/charset/CharsetDecoder.html#decode(java.nio.ByteBuffer))
[^concat-factory]: [StringConcatFactory (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/StringConcatFactory.html)
[^jls-3-1]: [Java Language Specification, Java SE 21, §3.1 Unicode](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.1)
[^jls-3-10-5]: [Java Language Specification, Java SE 21, §3.10.5 String Literals](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.10.5)
[^jls-3-10-6]: [Java Language Specification, Java SE 21, §3.10.6 Text Blocks](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.10.6)
[^jls-5-1-11]: [Java Language Specification, Java SE 21, §5.1.11 String Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.11)
[^jls-15-18-1]: [Java Language Specification, Java SE 21, §15.18.1 String Concatenation Operator +](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.1)
[^jls-15-21-3]: [Java Language Specification, Java SE 21, §15.21.3 Reference Equality Operators == and !=](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.3)
[^jls-15-29]: [Java Language Specification, Java SE 21, §15.29 Constant Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.29)
[^jls-17-5]: [Java Language Specification, Java SE 21, §17.5 final Field Semantics, Example 17.5-2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.5)
[^java-compactstrings]: [JDK 17 Tool Specifications: java, Advanced Runtime Options (`-XX:-CompactStrings`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-runtime-options-for-java)
[^java-dedup]: [JDK 17 Tool Specifications: java, Advanced Garbage Collection Options (`-XX:+UseStringDeduplication`, `-XX:StringDeduplicationAgeThreshold`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-garbage-collection-options-for-java)
[^jcmd]: [JDK 21 Tool Specifications: jcmd, Commands for jcmd (`GC.class_histogram`, `GC.heap_dump`, `VM.stringtable`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html#commands-for-jcmd)
[^jep192]: [JEP 192: String Deduplication in G1 (JDK 8u20)](https://openjdk.org/jeps/192)
[^jep254]: [JEP 254: Compact Strings (JDK 9)](https://openjdk.org/jeps/254)
[^jep280]: [JEP 280: Indify String Concatenation (JDK 9)](https://openjdk.org/jeps/280)
[^jep400]: [JEP 400: UTF-8 by Default (JDK 18)](https://openjdk.org/jeps/400)
[^jdk18-rn]: [JDK 18 Release Notes: ZGC, SerialGC and ParallelGC support string deduplication](https://www.oracle.com/java/technologies/javase/18-relnote-issues.html)
