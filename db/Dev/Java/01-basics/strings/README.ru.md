---
id: java.basics.strings
lang: ru
title: "Строки и текст"
outcomes:
  junior:
    - "Объяснять, почему String неизменяем и что такое пул строк"
    - "Правильно сравнивать строки"
    - "Собирать строки с помощью StringBuilder и текстовых блоков"
  middle:
    - "Предсказывать, когда == истинно для двух строк, с учётом константных выражений и intern()"
    - "Объяснять, как javac компилирует +, и когда StringBuilder действительно что-то меняет"
    - "Правильно работать с Unicode и кодировками: char и кодовая точка, явная кодировка при работе с байтами"
  senior:
    - "Оценивать, сколько памяти стоят строки, и читать гистограмму кучи"
    - "Выбирать между intern() и дедупликацией строк для повторяющихся строк"
    - "Диагностировать ошибки локали и кодировки, которые проявляются только на некоторых серверах"
translation_of: README.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-26
  checked_by: [verify-content]
---

# Строки и текст

> **Почему это важно:** номера счетов, коды валют, тела JSON-запросов и строки журналов — всё это строки, поэтому ошибки со строками доходят до каждого слоя сервиса. Junior-разработчику нужно с первого дня правильно сравнивать и собирать строки. Middle-разработчику нужно знать, что на самом деле делают `==`, `+` и `char`, чтобы разбираться в странных сравнениях и испорченном тексте. Senior-инженер встречает строки среди самых крупных позиций гистограммы кучи и в виде ошибок, которые проявляются только на серверах с другой локалью или кодировкой.

## TL;DR

- `String` — неизменяемая последовательность кодовых единиц UTF-16: ни один метод её не меняет, а методы вроде `strip()` или `replace()` возвращают новую строку.[^string-class][^jls-3-1]
- Содержимое сравнивайте через `equals`. `==` сравнивает ссылки: оно истинно только для одного и того же объекта, например для двух литералов, которые JVM разделяет через пул строк.[^jls-15-21-3][^jls-3-10-5]
- Собирайте текст через `+`, когда частей немного, через `StringBuilder` в циклах, через `String.format` или `formatted` для шаблонов и через текстовые блоки (Java 15) для многострочного текста.[^jls-15-18-1][^stringbuilder][^string-formatted][^jep378]
- `length()` считает значения `char`, а не символы: символ выше U+FFFF, например эмодзи U+1F4B3, занимает два. Преобразование между строками и байтами всегда использует кодировку, поэтому указывайте её явно.[^string-length][^character-unicode][^string-new-bytes]
- Начиная с Java 9 строка, в которой только символы Latin-1, хранит один байт на символ (компактные строки). Кроме того, G1 умеет дедуплицировать массивы равных строк.[^jep254][^java-dedup]
- Преобразование регистра и `String.format` используют локаль по умолчанию, если вы не передали свою, поэтому `toUpperCase()` и `"%.2f"` могут давать разные результаты на разных серверах.[^string-tolowercase][^string-format]

## Junior: работа со `String`

### Строка никогда не меняется

`String` представляет последовательность символов, и каждый строковый литерал, например `"EUR"`, является экземпляром класса `String`.[^string-class] Документация API формулирует главное правило одной строкой: строки постоянны, их значения нельзя изменить после создания.[^string-class]

Поэтому метод, который как будто меняет строку, возвращает новую, а исходная остаётся прежней. Забыть использовать результат — классическая ошибка:

```java title="Immutable.java"
import java.util.Locale;

public class Immutable {
    public static void main(String[] args) {
        String iban = " de89 3704 0044 0532 0130 00 ";
        iban.strip();                              // result thrown away
        System.out.println("[" + iban + "]");

        String normalized = iban.strip().replace(" ", "").toUpperCase(Locale.ROOT);
        System.out.println("[" + normalized + "]");
        System.out.println(normalized.length());
    }
}
```

Вывод:

```text
[ de89 3704 0044 0532 0130 00 ]
[DE89370400440532013000]
22
```

`Locale.ROOT` делает преобразование регистра независимым от языковых настроек сервера; в senior-части показано, что ломается без него.[^locale-root]

Неизменяемость даёт три вещи, на которые вы опираетесь каждый день:

- **Совместное использование.** Поскольку объекты `String` неизменяемы, их можно разделять.[^string-class] Один и тот же объект можно положить в map, передать в метод и хранить в поле, и никто не изменит его у вас за спиной.
- **Потокобезопасность.** Строку можно передавать между потоками без синхронизации. Спецификация языка Java (JLS) берёт `String` в качестве примера: механизмы безопасности языка зависят от того, что строки воспринимаются как по-настоящему неизменяемые, даже кодом, который передаёт их между потоками с гонкой данных.[^jls-17-5]
- **Кэшированный хеш-код.** `String.hashCode()` — это формула по символам,[^string-hashcode] и в JDK 17 класс `String` кэширует результат в поле после первого вызова, поэтому хеш-код строки, используемой как ключ `HashMap`, вычисляется только один раз.[^string17-source]

Для текста, который действительно нужно менять шаг за шагом, есть изменяемый класс `StringBuilder` (ниже).[^stringbuilder]

### Повседневные методы

Позиции в строке считаются с 0. Самые используемые методы:[^string-class]

| Метод | Возвращает |
|--------|---------|
| `length()` | количество значений `char` (кодовых единиц UTF-16) в строке[^string-length] |
| `charAt(i)` | `char` по индексу `i`, от `0` до `length() - 1`[^string-charat] |
| `substring(begin, end)` | часть от `begin` (включительно) до `end` (не включительно), поэтому её длина равна `end - begin`[^string-substring] |
| `indexOf(x)`, `lastIndexOf(x)` | индекс первого или последнего вхождения либо `-1`, если вхождений нет[^string-indexof] |
| `startsWith(p)`, `endsWith(s)`, `contains(s)` | `true` или `false`[^string-class] |
| `isEmpty()`, `isBlank()` | `true`, если длина равна 0; `true`, если строка пуста или состоит только из пробельных символов (Java 11)[^string-isblank] |
| `strip()`, `trim()` | строку без начальных и конечных пробельных символов (`strip`, Java 11) или без символов до U+0020 включительно (`trim`)[^string-strip][^string-trim] |
| `replace(target, replacement)` | строку, в которой заменено каждое вхождение буквального текста[^string-replace] |
| `replaceAll(regex, replacement)`, `split(regex)` | строку, в которой заменено каждое совпадение; части между совпадениями. В обоих случаях первый аргумент — **регулярное выражение**[^string-replaceall][^string-split] |
| `String.join(delimiter, parts…)`, `repeat(n)` | части, соединённые разделителем; строку, повторённую `n` раз (Java 11)[^string-join][^string-repeat] |

```java title="Basics.java"
public class Basics {
    public static void main(String[] args) {
        String ref = "PAY-2024-000123";
        System.out.println(ref.length());            // 15
        System.out.println(ref.charAt(0));           // P
        System.out.println(ref.substring(4, 8));     // 2024
        System.out.println(ref.substring(9));        // 000123
        System.out.println(ref.indexOf('-'));        // 3
        System.out.println(ref.lastIndexOf('-'));    // 8
        System.out.println(ref.indexOf("EUR"));      // -1
        System.out.println(ref.startsWith("PAY-"));  // true
        System.out.println(ref.contains("2024"));    // true
        System.out.println("   ".isEmpty() + " " + "   ".isBlank());  // false true
        System.out.println(String.join("|", "EUR", "USD", "GBP"));   // EUR|USD|GBP
        System.out.println("=".repeat(5));           // =====
    }
}
```

Два семейства методов удивляют людей. `split` и `replaceAll` принимают регулярное выражение, в котором `.` означает «любой символ». А `split` без ограничения (limit) отбрасывает пустые строки в конце, тогда как отрицательное ограничение их сохраняет:[^string-split][^string-replaceall]

```java title="Split.java"
import java.util.Arrays;

public class Split {
    public static void main(String[] args) {
        System.out.println(Arrays.toString("10.50".split(".")));
        System.out.println(Arrays.toString("10.50".split("\\.")));
        System.out.println(Arrays.toString("EUR;USD;;".split(";")));
        System.out.println(Arrays.toString("EUR;USD;;".split(";", -1)));
        System.out.println("[" + "1.000.000".replace(".", "") + "]");
        System.out.println("[" + "1.000.000".replaceAll(".", "") + "]");
    }
}
```

Вывод:

```text
[]
[10, 50]
[EUR, USD]
[EUR, USD, , ]
[1000000]
[]
```

`"10.50".split(".")` совпадает с каждым символом, поэтому каждая часть пуста, а пустые части в конце удаляются: ничего не остаётся. Экранируйте точку (`"\\."`) или используйте `replace`, который понимает свой аргумент буквально.[^string-split][^string-replace]

`strip()` и `trim()` тоже различаются. `trim()` удаляет символы до U+0020, пробела ASCII, включительно; `strip()` удаляет пробельные символы в смысле `Character.isWhitespace`, куда входят пробелы Unicode, например U+2003 EM SPACE, но не неразрывные пробелы, например U+00A0.[^string-trim][^string-strip][^character-iswhitespace]

```java title="Strip.java"
public class Strip {
    public static void main(String[] args) {
        String emSpace = "\u2003100.00\u2003";   // EM SPACE around the amount
        String noBreak = "\u00A0100.00";            // NO-BREAK SPACE before the amount
        System.out.println(emSpace.trim().length());     // 8
        System.out.println(emSpace.strip().length());    // 6
        System.out.println(noBreak.strip().length());    // 7
        System.out.println(noBreak.replace('\u00A0', ' ').strip()); // 100.00
    }
}
```

### Сравнение строк

`==` для двух ссылок истинно, только когда обе ссылаются на один и тот же объект. Для строк JLS говорит это прямо: результат ложен для разных объектов `String`, даже если они содержат одинаковые символы, а содержимое сравнивается через `s.equals(t)`.[^jls-15-21-3] `equals` возвращает `true`, когда аргумент — это `String` с той же последовательностью символов.[^string-equals]

```java title="Compare.java"
import java.util.Objects;

public class Compare {
    public static void main(String[] args) {
        String code = "EUR";
        String sameLiteral = "EUR";
        String fromRequest = new String("EUR");          // a new object, as parsed input would be
        String built = "EU" + fromRequest.substring(2);  // computed at run time

        System.out.println(code == sameLiteral);         // true
        System.out.println(code == fromRequest);         // false
        System.out.println(code.equals(fromRequest));    // true
        System.out.println(code == built);               // false
        System.out.println(code.equals(built));          // true
        System.out.println("eur".equalsIgnoreCase(code));  // true
        System.out.println("EUR".compareTo("USD"));      // -16
        System.out.println("Zurich".compareTo("amsterdam") < 0);  // true

        String missing = null;
        System.out.println("EUR".equals(missing));       // false
        System.out.println(Objects.equals(missing, null));  // true
    }
}
```

Что делает каждое сравнение:

- `equalsIgnoreCase` сравнивает кодовую точку за кодовой точкой без учёта регистра. Локаль он не учитывает.[^string-equalsic]
- `compareTo` упорядочивает строки по числовым значениям их `char` и возвращает разность в первой позиции, где они различаются: `'E' - 'U'` равно `-16`.[^string-compareto] Это не алфавитный порядок в человеческом смысле: у `'Z'` значение 90, а у `'a'` — 97, поэтому `"Zurich"` идёт раньше `"amsterdam"`. Для упорядочивания с учётом языка API указывает на `java.text.Collator`.[^string-class]
- Вызов метода у `null` бросает `NullPointerException`,[^jls-15-12-4-4] поэтому ставьте литерал первым (`"EUR".equals(input)` даёт `false` для `null`) или используйте `Objects.equals(a, b)`, который возвращает `true`, когда оба аргумента равны `null`.[^string-equals][^objects-equals]

### Литералы и пул строк

Почему `code == sameLiteral` выше даёт `true`? Строковый литерал всегда ссылается на один и тот же экземпляр `String`: литералы и, шире, строки, являющиеся значениями константных выражений, **интернируются**, чтобы разделять уникальные экземпляры.[^jls-3-10-5] Разделяемые экземпляры хранятся в пуле, который ведёт класс `String`.[^string-intern] Диаграмма показывает три переменные из примера: два литерала указывают на один объект из пула, а `new String("EUR")` создаёт ещё один объект с теми же символами.[^jls-3-10-5][^string-new-string]

```mermaid
flowchart LR
  code["code"] --> pooled["String #quot;EUR#quot; в пуле"]
  same["sameLiteral"] --> pooled
  req["fromRequest"] --> fresh["новый объект String #quot;EUR#quot;"]
```

Вот почему `==` для строк может пройти тест, написанный с литералами, и затем отказать в продакшене, где строки приходят из запроса, файла или базы данных. Строки, вычисленные во время выполнения, — новые объекты.[^jls-3-10-5] Используйте `equals`.

### Сборка строк

`+` с операндом типа `String` — это конкатенация строк. Другой операнд преобразуется в строку: `null` становится `"null"`, а объект — результатом своего `toString()`.[^jls-15-18-1][^jls-5-1-11] `+` группируется слева направо, поэтому, как только левая часть стала строкой, следующие за ней числа дописываются, а не складываются (порядок вычисления разобран в уроке [Операторы и управление потоком](../operators-and-control-flow/)).[^jls-15-18-1]

Для строки, которая собирается в цикле, используйте `StringBuilder`: изменяемую последовательность символов, чей `append` дописывает в конец, не создавая каждый раз новую строку.[^stringbuilder] Он не безопасен для использования несколькими потоками; его синхронизированный двойник — `StringBuffer`, который документация рекомендует только там, где синхронизация нужна.[^stringbuilder] Для списка значений с разделителем короче `String.join`.[^string-join]

Для текста с подстановками `String.format` принимает строку формата и аргументы, а `formatted` (Java 15) делает то же самое, вызываясь у самой строки формата.[^string-format][^string-formatted]

```java title="Build.java"
import java.util.List;
import java.util.Locale;

public class Build {
    public static void main(String[] args) {
        int retries = 3;
        System.out.println("Retries: " + retries + 1);    // Retries: 31
        System.out.println("Retries: " + (retries + 1));  // Retries: 4
        System.out.println("Payer: " + null);             // Payer: null

        List<String> ids = List.of("p1", "p2", "p3");
        StringBuilder sb = new StringBuilder();
        for (String id : ids) {
            if (sb.length() > 0) {
                sb.append(", ");
            }
            sb.append(id);
        }
        System.out.println(sb);                           // p1, p2, p3
        System.out.println(String.join(", ", ids));       // p1, p2, p3

        System.out.println(String.format(Locale.ROOT, "%-5s|%9.2f|%06d", "EUR", 1234.5, 42));
        System.out.println("%s paid %d invoices".formatted("Ann", 2));
    }
}
```

Вывод:

```text
Retries: 31
Retries: 4
Payer: null
p1, p2, p3
p1, p2, p3
EUR  |  1234.50|000042
Ann paid 2 invoices
```

`%-5s` выравнивает текст по левому краю в поле из 5 символов, `%9.2f` печатает число в поле из 9 символов с 2 знаками в дробной части, а `%06d` дополняет целое число нулями до 6 цифр.[^formatter] Правильное форматирование денег (`BigDecimal`, округление, валюты) — тема урока этапа 03 о числах и деньгах.

### Текстовые блоки

**Текстовый блок** (окончательная функция начиная с Java 15) — это многострочный строковый литерал: он начинается с `"""` и перевода строки и заканчивается `"""`.[^jep378][^jls-3-10-6] Переводы строк и двойные кавычки можно писать в нём напрямую (экранировать нужно только три кавычки подряд), а отступ, который лишь выравнивает текст по вашему коду (несущественные пробелы, incidental white space), удаляется.[^jls-3-10-6] `\` в конце строки соединяет её со следующей.[^jls-3-10-7]

```java title="TextBlock.java"
public class TextBlock {
    public static void main(String[] args) {
        String json = """
            {
              "account": "%s",
              "amount": "%s"
            }
            """.formatted("ACC-1", "10.00");
        System.out.print(json);

        String sql = """
            SELECT id, amount \
            FROM payments \
            WHERE status = 'NEW'""";
        System.out.println(sql);
    }
}
```

Вывод:

```text
{
  "account": "ACC-1",
  "amount": "10.00"
}
SELECT id, amount FROM payments WHERE status = 'NEW'
```

Текстовый блок — обычная `String`, интернированная, как литерал.[^jls-3-10-6] Собственных подстановок у него нет; используйте `formatted`, как выше. String Templates, которые добавили бы встроенные выражения, были preview-функцией в JDK 21 и JDK 22, а затем были отозваны, поэтому в JDK 23 их нет.[^jep430][^jep465][^jdk23-rn]

## Middle: что происходит внутри

### Когда `==` истинно: константные выражения и `intern()`

Правило пула точное. Строки, являющиеся значениями **константных выражений**, интернируются, а строки, вычисленные конкатенацией во время выполнения, создаются заново и поэтому различны.[^jls-3-10-5] Константное выражение строится из литералов, имён **константных переменных** и фиксированного списка операторов, например `+`, без вызовов методов.[^jls-15-29] Константная переменная — это `final`-переменная примитивного типа или типа `String`, инициализированная константным выражением.[^jls-4-12-4] `intern()` возвращает строку из пула, равную той, у которой метод вызван, и добавляет эту строку в пул, если равной там ещё нет, поэтому `s.intern() == t.intern()` истинно ровно тогда, когда `s.equals(t)`.[^string-intern]

```java title="Pool.java"
public class Pool {
    static final String PREFIX = "ACC-";

    public static void main(String[] args) {
        String id = "ACC-1";
        String suffix = "1";
        final String finalSuffix = "1";

        System.out.println(id == ("ACC-" + "1"));            // true
        System.out.println(id == (PREFIX + "1"));            // true
        System.out.println(id == (PREFIX + finalSuffix));    // true
        System.out.println(id == (PREFIX + suffix));         // false
        System.out.println(id == (PREFIX + suffix).intern()); // true
        System.out.println(id == new String("ACC-1"));       // false
    }
}
```

- `"ACC-" + "1"` вычисляется компилятором и рассматривается как литерал `"ACC-1"`.[^jls-3-10-5]
- `PREFIX` и `finalSuffix` — константные переменные, поэтому выражения с ними тоже константные.[^jls-4-12-4][^jls-15-29]
- `suffix` не `final`, поэтому `PREFIX + suffix` вычисляется во время выполнения и создаёт новый объект.[^jls-15-18-1]
- `intern()` возвращает `"ACC-1"` из пула — тот объект, на который ссылается `id`.[^string-intern]
- `new String(…)` всегда создаёт копию; API называет этот конструктор ненужным, если только явная копия не требуется.[^string-new-string]

Ничто из этого не делает `==` хорошим способом сравнивать текст: прошло ли значение через пул, зависит от того, откуда оно взялось. Правило важно для чтения кода и для вопросов на собеседовании, а у `intern()` есть применение в продакшене, о котором говорится в senior-части.

### Что javac делает с `+`

JLS оставляет реализацию `+` компилятору, а документация `String` говорит, что javac может использовать `StringBuffer`, `StringBuilder` или `java.lang.invoke.StringConcatFactory` в зависимости от версии JDK.[^string-class] Начиная с JDK 9 (JEP 280) javac компилирует конкатенацию в один вызов `invokedynamic`, чей bootstrap-метод в `StringConcatFactory` создаёт код конкатенации во время выполнения.[^jep280][^concat-factory]

```java title="Concat.java"
public class Concat {
    static String describe(String account, long cents) {
        return account + ": " + cents + " cents";
    }

    public static void main(String[] args) {
        System.out.println(describe("ACC-1", 1050));
    }
}
```

`javap -c Concat` на JDK 17 не показывает `StringBuilder` в `describe`:

<!-- snippet -->
```bash
javac Concat.java
javap -c Concat
```

Вывод (метод `describe`):

```text
  static java.lang.String describe(java.lang.String, long);
    Code:
       0: aload_0
       1: lload_1
       2: invokedynamic #7,  0              // InvokeDynamic #0:makeConcatWithConstants:(Ljava/lang/String;J)Ljava/lang/String;
       7: areturn
```

Передаются только две переменные; постоянные части `": "` и `" cents"` передаются bootstrap-методу как рецепт, а `long` передаётся без упаковки.[^jep280] JEP 280 сообщает, что его оптимизированные стратегии работают так же быстро или быстрее, чем цепочки `StringBuilder`, которые javac генерировал раньше, поэтому одно выражение с `+` не нужно переписывать вручную, сколько бы в нём ни было частей.[^jep280]

### Конкатенация в цикле

С циклом всё иначе. Каждое `s += x` — отдельная конкатенация, результат которой — заново созданная `String`,[^jls-15-18-1] и новая строка содержит все символы, накопленные к этому моменту. За `n` итераций это около n²/2 символов в сумме. `StringBuilder` держит один буфер и увеличивает его, только когда он переполняется.[^stringbuilder] Эта программа измеряет, сколько байт выделяет текущий поток при каждом из двух способов собрать строку из 20 000 символов:[^thread-alloc]

```java title="LoopConcat.java"
import java.lang.management.ManagementFactory;

public class LoopConcat {
    static final com.sun.management.ThreadMXBean THREADS =
            (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();

    public static void main(String[] args) {
        int n = 20_000;

        long before = THREADS.getCurrentThreadAllocatedBytes();
        String s = "";
        for (int i = 0; i < n; i++) {
            s += "x";
        }
        long middle = THREADS.getCurrentThreadAllocatedBytes();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            sb.append("x");
        }
        String t = sb.toString();
        long after = THREADS.getCurrentThreadAllocatedBytes();

        System.out.println(s.equals(t));
        System.out.println("+=            " + (middle - before) / 1024 + " KB");
        System.out.println("StringBuilder " + (after - middle) / 1024 + " KB");
    }
}
```

Вывод одного запуска на JDK 17.0.11 (числа могут немного отличаться в разных сборках JDK):

```text
true
+=            196198 KB
StringBuilder 92 KB
```

Около 190 МБ мусора против менее чем 0,1 МБ при одном и том же результате: 20 000² / 2 — это 200 миллионов байт, что совпадает. Вдвое больше итераций означает вчетверо больше копирования.

### Правила текстовых блоков

Строка, которую представляет текстовый блок, вычисляется в три шага: окончания строк приводятся к LF (`\n`), несущественные пробелы удаляются, как будто вызовом `String.stripIndent()`, и затем интерпретируются escape-последовательности.[^jls-3-10-6] Три следствия:

- Удаляемый отступ равен наименьшему отступу среди непустых строк **и строки с закрывающими `"""`**. Сдвиньте закрывающий разделитель влево, чтобы сохранить отступ в строке.[^string-stripindent]
- Пробельные символы в конце каждой строки удаляются.[^string-stripindent] Чтобы сохранить пробел в конце строки, напишите escape-последовательность `\s`, которая интерпретируется только после удаления.[^jls-3-10-7][^jls-3-10-6]
- Строка содержит переводы строк `\n`, даже если исходный файл был сохранён с окончаниями строк Windows CRLF.[^jls-3-10-6]

```java title="Indent.java"
public class Indent {
    public static void main(String[] args) {
        String closingLeft = """
              EUR
              USD
            """;
        String closingRight = """
              EUR
              USD
              """;
        String keepSpace = """
            EUR\s
            USD""";
        System.out.print(closingLeft.replace(' ', '.'));
        System.out.print(closingRight.replace(' ', '.'));
        System.out.println(keepSpace.replace(' ', '.'));
        System.out.println(closingLeft.contains("\r"));
    }
}
```

Вывод (пробелы показаны точками):

```text
..EUR
..USD
EUR
USD
EUR.
USD
false
```

### `char` — это не символ: UTF-16 и кодовые точки

Кодовые точки Unicode лежат в диапазоне от U+0000 до U+10FFFF, а в `char` 16 бит. Java представляет текст в UTF-16: символы выше U+FFFF (дополнительные символы) хранятся как **суррогатная пара** из двух значений `char` — старшего суррогата, за которым следует младший.[^jls-3-1] `String` — именно такая последовательность UTF-16, и её индексы считают кодовые единицы `char`, поэтому дополнительный символ занимает две позиции.[^string-class]

```java title="Unicode.java"
import java.nio.charset.StandardCharsets;

public class Unicode {
    public static void main(String[] args) {
        String label = "Card \uD83D\uDCB3";      // "Card " + U+1F4B3 CREDIT CARD
        System.out.println(label.length());                            // 7
        System.out.println(label.codePointCount(0, label.length()));   // 6
        System.out.println(Integer.toHexString(label.codePointAt(5))); // 1f4b3
        System.out.println(Character.charCount(label.codePointAt(5))); // 2

        String cut = label.substring(0, 6);     // ends with half of the pair
        System.out.println(Character.isHighSurrogate(cut.charAt(5)));  // true
        byte[] utf8 = cut.getBytes(StandardCharsets.UTF_8);
        System.out.println((char) utf8[utf8.length - 1]);              // ?
    }
}
```

`length()` равно 7, а `codePointCount` насчитывает 6 кодовых точек.[^string-length][^string-codepointcount] `substring(0, 6)` разрезает пару пополам, и одиночный суррогат невозможно закодировать: `getBytes` заменяет его значением замены, принятым в кодировке, здесь `?`.[^string-getbytes] Имя или описание платежа, обрезанное таким образом, может попасть в другую систему с `?` на конце. Чтобы работать с символами, а не с кодовыми единицами, используйте методы для кодовых точек: `codePoints()` возвращает поток кодовых точек, объединяя суррогатные пары, тогда как `chars()` возвращает «сырые» значения `char`.[^string-codepoints][^string-chars] `StringBuilder.reverse()` тоже не разрывает суррогатные пары.[^stringbuilder-reverse]

Даже кодовая точка — не всегда то, что пользователь видит как один символ. Буква с диакритикой может быть одной кодовой точкой или буквой, за которой следует комбинируемый знак, и `equals` считает их разными. Документация `java.text.Normalizer` говорит, что при поиске или сравнении текста обе формы нужно считать эквивалентными; `Normalizer.normalize` приводит текст к стандартной составной или разложенной форме, поэтому нормализуйте обе стороны перед сравнением.[^normalizer]

```java title="Normalize.java"
import java.text.Normalizer;

public class Normalize {
    public static void main(String[] args) {
        String composed = "Jos\u00E9";      // e with acute as one code point
        String decomposed = "Jose\u0301";   // e + COMBINING ACUTE ACCENT
        System.out.println(composed.length() + " " + decomposed.length());  // 4 5
        System.out.println(composed.equals(decomposed));                     // false
        String nfc = Normalizer.normalize(decomposed, Normalizer.Form.NFC);
        System.out.println(nfc.equals(composed));                            // true
    }
}
```

### Строки и байты: кодировки

Строка содержит символы; файлы, сокеты и базы данных содержат байты. **Кодировка** (charset) отображает одно в другое, и один и тот же текст имеет разные байты в разных кодировках.[^jep400] `getBytes(charset)` кодирует строку в байты, а `new String(bytes, charset)` декодирует байты в строку.[^string-getbytes][^string-new-bytes] Декодирование другой кодировкой, чем та, что использовалась при кодировании, не приводит к ошибке в `new String`; получается неправильный текст:

```java title="Charsets.java"
import java.nio.charset.StandardCharsets;

public class Charsets {
    public static void main(String[] args) {
        String city = "Z\u00FCrich";                    // Zurich with u-umlaut
        byte[] utf8 = city.getBytes(StandardCharsets.UTF_8);
        byte[] latin1 = city.getBytes(StandardCharsets.ISO_8859_1);
        System.out.println(city.length() + " " + utf8.length + " " + latin1.length);  // 6 7 6

        String wrong = new String(utf8, StandardCharsets.ISO_8859_1);
        System.out.println(wrong.length() + " " + wrong.equals(city));  // 7 false
        String right = new String(utf8, StandardCharsets.UTF_8);
        System.out.println(right.equals(city));                         // true
    }
}
```

`ü` занимает два байта в UTF-8 и один в ISO-8859-1, поэтому при декодировании байтов UTF-8 как ISO-8859-1 он превращается в два неправильных символа.

Методы без аргумента-кодировки, `getBytes()` и `new String(bytes)`, используют **кодировку по умолчанию**.[^string-getbytes-default] В JDK 17 и раньше она выбирается при запуске по операционной системе, локали пользователя и другим факторам (в Windows — кодовая страница, например windows-1252); начиная с JDK 18 это UTF-8 (JEP 400).[^jep400][^charset-default] Текст, записанный одной JVM и прочитанный другой с иной кодировкой по умолчанию, может быть незаметно испорчен, поэтому передавайте `StandardCharsets.UTF_8` (или ту кодировку, которую использует другая сторона) явно.[^jep400] Потоки чтения и записи и файлы разобраны в уроке этапа 03 о файлах и вводе-выводе.

## Senior: строки в продакшене

### Сколько строка стоит по памяти

В JDK 17 у объекта `String` есть поле `byte[] value` с символами, поле `byte coder`, которое говорит, как они закодированы (`LATIN1` или `UTF16`), и два поля, кэширующие хеш-код.[^string17-source] Это **компактные строки** (compact strings, JEP 254, JDK 9): строка, все символы которой входят в ISO-8859-1/Latin-1, хранит один байт на символ, любая другая строка хранит два байта на символ в UTF-16.[^jep254] Один символ, которому нужно больше одного байта, например `€` или кириллическая буква, заставляет всю строку использовать два байта на символ.[^java-compactstrings] `-XX:-CompactStrings` выключает эту функцию, и тогда все строки хранятся в UTF-16.[^java-compactstrings]

Диаграмма показывает, из чего складывается стоимость одной строки в списке: ссылка, объект `String` и массив, на который он указывает.[^string17-source][^jep254]

```mermaid
flowchart LR
  list["Элемент списка: ссылка"] --> str["Объект String: заголовок, value, coder, hash, hashIsZero"]
  str -->|"value"| arr["Массив byte: заголовок + 1 байт на char (LATIN1) или 2 (UTF16)"]
```

Чтобы увидеть реальные числа, держите в памяти миллион 11-символьных идентификаторов счетов и снимите гистограмму классов командой `jcmd <pid> GC.class_histogram`, которая печатает число экземпляров и байт для каждого класса.[^jcmd]

```java title="Ids.java"
import java.util.ArrayList;
import java.util.List;

public class Ids {
    public static void main(String[] args) throws InterruptedException {
        List<String> ids = new ArrayList<>();
        for (int i = 0; i < 1_000_000; i++) {
            ids.add("ACC-" + (1_000_000 + i));   // 11 Latin-1 characters each
        }
        System.out.println("ready, pid " + ProcessHandle.current().pid());
        Thread.sleep(30_000);                    // time to run jcmd
        System.out.println(ids.size());
    }
}
```

Верх гистограммы на JDK 17.0.11 с настройками по умолчанию (64 бита, G1, сжатые ссылки):

```text
 num     #instances         #bytes  class name (module)
-------------------------------------------------------
   1:       1002653       32132752  [B (java.base@17.0.11)
   2:       1002567       24061608  java.lang.String (java.base@17.0.11)
   3:          1081        4930592  [Ljava.lang.Object; (java.base@17.0.11)
```

`[B` — это `byte[]`. Каждый идентификатор стоит около 24 байт на объект `String` и 32 байт на его массив: 56 байт на 11 символов. Тот же запуск с `-XX:-CompactStrings`:

```text
   1:       1002656       40184328  [B (java.base@17.0.11)
   2:       1002570       24061680  java.lang.String (java.base@17.0.11)
```

Массивы вырастают с 32 до 40 байт каждый. Точные размеры зависят от JVM и её настроек: JEP 192 оценивает накладные расходы объекта `String` в 24–32 байта в зависимости от платформы и конфигурации.[^jep192] Измеряйте на своей JVM, а не переносите эти числа.

В реальном сервисе `[B` и `java.lang.String` в верхней части гистограммы — это нормально; измерения, приведённые в JEP 192, показали, что строки занимают около четверти живых данных кучи крупных приложений.[^jep192] Гистограмма — только первый взгляд; чтобы найти, *какой* код удерживает строки, снимите дамп кучи (`jcmd <pid> GC.heap_dump`), он разобран в уроке этапа 09 о профилировании.[^jcmd]

### Повторяющиеся строки: `intern()` или дедупликация

Сервисы часто держат много равных строк: один и тот же код валюты, статус или страну в каждой записи, разобранной из JSON или прочитанной из базы данных. JEP 192 сообщает, что около половины строк в измеренных приложениях были дубликатами.[^jep192] Есть два способа перестать платить за каждую копию.

**`intern()`** возвращает один канонический экземпляр из таблицы строк JVM, поэтому все равные строки становятся одним объектом.[^string-intern] В JDK 7 интернированные строки переехали из постоянного поколения (permanent generation) в основную часть кучи Java, поэтому активное использование `intern()` видно по использованию кучи.[^jdk7-rn] `jcmd <pid> VM.stringtable` печатает статистику этой таблицы.[^jcmd] Интернирование окупается только для повторяющихся значений. Если программа `Ids` выше сохраняет вместо этого `("ACC-" + …).intern()`, гистограмма на JDK 17.0.11 показывает тот же миллион строк и массивов, что и раньше, потому что все идентификаторы различны, а таблица строк разрастается, чтобы их вместить:

```text
StringTable statistics:
Number of buckets       :    262144 =   2097152 bytes, each 8
Number of entries       :   1002240 =  16035840 bytes, each 16
```

**Дедупликацию строк** выполняет сборщик мусора: он находит объекты `String` с равным содержимым и заставляет их разделять один массив. Он заменяет только массив, а не объект `String`, потому что замена объектов была бы заметна коду, который полагается на их идентичность.[^jep192] По умолчанию она выключена и включается флагом `-XX:+UseStringDeduplication`; документация `java` для JDK 17 говорит, что она требует G1, а JDK 18 добавил её в сборщики Serial, Parallel и Z.[^java-dedup][^jdk18-rn] Строка становится кандидатом, когда достигает возраста — числа пережитых ею сборок, — заданного `-XX:StringDeduplicationAgeThreshold` (по умолчанию 3), или когда её переносят в старый регион раньше этого возраста.[^java-dedup]

`Dedup.java` создаёт миллион равных, но разных строк `"EUR"`, как это сделал бы парсер, и запускает несколько сборок:

```java title="Dedup.java"
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

public class Dedup {
    public static void main(String[] args) throws InterruptedException {
        byte[] wire = "EUR".getBytes(StandardCharsets.US_ASCII);
        List<String> currencies = new ArrayList<>();
        for (int i = 0; i < 1_000_000; i++) {
            currencies.add(new String(wire, StandardCharsets.US_ASCII)); // equal, but distinct
        }
        for (int i = 0; i < 5; i++) {
            System.gc();
            Thread.sleep(500);
        }
        System.out.println("ready, pid " + ProcessHandle.current().pid());
        Thread.sleep(20_000);
        System.out.println(currencies.size());
    }
}
```

Гистограммы на JDK 17.0.11 с G1. Без дедупликации:

```text
   1:       1002606       24130824  [B (java.base@17.0.11)
   2:       1002520       24060480  java.lang.String (java.base@17.0.11)
```

С `-XX:+UseStringDeduplication`:

```text
   1:       1002520       24060480  java.lang.String (java.base@17.0.11)
   2:          1030        4929160  [Ljava.lang.Object; (java.base@17.0.11)
   3:          2581         129856  [B (java.base@17.0.11)
```

Массивов не стало, но миллион объектов `String` остался, потому что дедупликация никогда их не объединяет.[^jep192] `intern()` в том месте, где значение разбирается, оставил бы один объект `String`.[^string-intern]

Как выбрать:

| | `intern()` | Дедупликация строк |
|---|------------|-----------------------|
| Изменение кода | да, в каждом месте, где создаются строки | нет, флаг JVM[^java-dedup] |
| Что разделяется | весь объект `String`[^string-intern] | только массив[^jep192] |
| Когда | сразу, при каждом вызове | в фоне, после того как строка пережила несколько сборок[^java-dedup][^jep192] |
| Подходит для | значений из небольшого повторяющегося набора | любых дубликатов, которые живут достаточно долго |
| Цена | поиск в таблице при каждом вызове; интернирование различных значений только раздувает таблицу (выше)[^string-intern][^jcmd] | работа для GC и фонового потока[^jep192] |

Из таблицы: дедупликация не требует изменений кода, но оставляет каждый объект `String` на месте, а `intern()` убирает и повторяющиеся объекты, но его нужно вызывать там, где значения создаются, и он окупается только для небольшого набора повторяющихся значений, например кодов валют. В любом случае гистограмма классов до и после показывает, что удалось сэкономить.[^jcmd]

### Ошибки локали, которые проявляются только на некоторых серверах

`toLowerCase()` и `toUpperCase()` без аргументов используют правила локали по умолчанию, которую JVM берёт из окружения хоста при запуске.[^string-tolowercase][^locale-setdefault] Документация предупреждает, что это даёт неожиданные результаты для строк, которые должны быть независимы от локали, например идентификаторов и ключей протоколов: в турецкой локали `"TITLE".toLowerCase()` возвращает `"tıtle"` с `ı` без точки, а заглавная форма `i` — это `İ` с точкой.[^string-tolowercase][^string-touppercase-locale] `String.format` без локали использует локаль по умолчанию для категории `FORMAT`, и форматирование чисел использует десятичный разделитель этой локали (и её разделитель групп разрядов с флагом `,`).[^string-format][^formatter-l10n]

Программа сама задаёт локаль по умолчанию, чтобы вывод был воспроизводимым; на сервере она берётся из окружения:[^locale-setdefault]

```java title="Locales.java"
import java.util.Locale;

public class Locales {
    enum Status { NEW, PAID, FAILED }

    public static void main(String[] args) {
        Locale.setDefault(Locale.forLanguageTag("tr-TR"));   // as on a server set up for Turkey
        String fromApi = "paid";
        System.out.println(fromApi.toUpperCase().equals("PAID"));             // false
        System.out.println(fromApi.toUpperCase(Locale.ROOT).equals("PAID"));  // true
        try {
            Status.valueOf(fromApi.toUpperCase());
        } catch (IllegalArgumentException e) {
            System.out.println("no such status");
        }
        System.out.println(Status.valueOf(fromApi.toUpperCase(Locale.ROOT)));  // PAID

        Locale.setDefault(Locale.GERMANY);
        System.out.println(String.format("%.2f", 1234.5));               // 1234,50
        System.out.println(String.format(Locale.ROOT, "%.2f", 1234.5));  // 1234.50
    }
}
```

Вывод:

```text
false
true
no such status
PAID
1234,50
1234.50
```

Тесты проходят на машинах с английской локалью, а сервис бросает `IllegalArgumentException` на хосте или в образе контейнера с турецкой локалью или записывает `1234,50` в файл, читатель которого ожидает `1234.50`. Исправление: передавайте `Locale.ROOT` при преобразовании регистра идентификаторов, ключей и кодов и явную локаль в каждый `format`, вывод которого будет читать программа. `equalsIgnoreCase` от локали не зависит.[^locale-root][^string-equalsic]

### Плохие байты заменяются молча

`new String(bytes, charset)` всегда заменяет некорректные входные данные и неотображаемые символы строкой замены кодировки,[^string-new-bytes] которая для декодеров по умолчанию равна `"\uFFFD"`.[^charset-decoder] Поэтому файл от партнёра, который на самом деле в ISO-8859-1, прочитанный как UTF-8, даёт строки с U+FFFD внутри, и ни одно исключение об этом не сообщает. Когда неправильный ввод должен останавливать обработку, декодируйте с помощью `CharsetDecoder` той кодировки, которая способна это обнаружить, например UTF-8: действие декодера по умолчанию для некорректных входных данных — сообщить о них, и тогда `decode` бросает `MalformedInputException`.[^charset-decoder][^charset-decoder-decode]

```java title="Decode.java"
import java.nio.ByteBuffer;
import java.nio.charset.CharacterCodingException;
import java.nio.charset.StandardCharsets;

public class Decode {
    public static void main(String[] args) {
        byte[] latin1 = {'Z', (byte) 0xFC, 'r', 'i', 'c', 'h'};   // "Zurich" with u-umlaut, in ISO-8859-1

        String lenient = new String(latin1, StandardCharsets.UTF_8);
        System.out.println(lenient.length() + " " + Integer.toHexString(lenient.charAt(1)));  // 6 fffd

        try {
            StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(latin1));
        } catch (CharacterCodingException e) {
            System.out.println(e);
        }
    }
}
```

Вывод:

```text
6 fffd
java.nio.charset.MalformedInputException: Input length = 1
```

То же касается обновления JDK. Код, который полагается на кодировку по умолчанию, чтобы читать файлы в кодовой странице Windows, например windows-31j, работает на JDK 17 в Windows, где эта кодовая страница используется по умолчанию, и ломается на JDK 18+, где по умолчанию UTF-8. JEP 400 перечисляет исправления: передавать кодировку явно или, если код пока нельзя изменить, запускать JVM с `-Dfile.encoding=COMPAT`, чтобы вернуть прежнее поведение.[^jep400] Перед обновлением JEP 400 рекомендует проверить приложение на текущем JDK с `-Dfile.encoding=UTF-8`.[^jep400]

### Секреты в строках

Раз `String` нельзя изменить, её нельзя и перезаписать или обнулить после использования. Поэтому JCA Reference Guide называет `String` непригодной для паролей и других чувствительных с точки зрения безопасности данных и говорит собирать и хранить их в массиве `char`; именно поэтому `PBEKeySpec` принимает пароль как `char[]`.[^jca-pbe] Код, получающий секрет как `char[]`, может очистить его вызовом `Arrays.fill(password, '\0')`, когда секрет больше не нужен. То же касается номеров карт и других секретов, хранящихся в строках: строка остаётся в памяти, пока сборщик мусора её не освободит, и, пока на неё есть ссылка, она входит в любой дамп кучи.[^jcmd] Сами правила работы с данными карт разобраны в уроке этапа 11 о безопасности и соответствии требованиям.

## Частые ошибки и заблуждения

- **«`s.toUpperCase()` меняет `s`».** Строки неизменяемы; метод возвращает новую строку, которую нужно присвоить.[^string-class]
- **«`==` работает для строк, мой тест прошёл».** Оно сравнивает ссылки. Литералы и константные выражения интернируются, поэтому сравниваются как равные; строки из входных данных или вычисленные во время выполнения — новые объекты.[^jls-15-21-3][^jls-3-10-5]
- **«С `final`-переменной конкатенация всё равно выполняется во время выполнения».** `final`-переменная типа `String`, инициализированная константным выражением, — это константная переменная, поэтому `PREFIX + "1"` — константное выражение, и оно интернируется.[^jls-4-12-4][^jls-15-29][^jls-3-10-5]
- **«`split(".")` разбивает по точкам».** Аргумент — регулярное выражение, а `.` совпадает с любым символом.[^string-split]
- **«Всегда заменяйте `+` на `StringBuilder`».** Одно выражение с `+` начиная с JDK 9 компилируется в один вызов `invokedynamic`;[^jep280] `StringBuilder` важен в циклах, где каждое `+=` создаёт новую строку.[^jls-15-18-1]
- **«`length()` — это число символов».** Это число кодовых единиц UTF-16; дополнительный символ, например эмодзи U+1F4B3, считается за два.[^string-length][^string-class]
- **«`compareTo` сортирует по алфавиту».** Он сравнивает значения `char`, поэтому `"Zurich"` идёт раньше `"amsterdam"`; для порядка с учётом языка используйте `Collator`.[^string-compareto][^string-class]
- **«`strip()` удаляет любые пробелы».** Он удаляет то, что принимает `Character.isWhitespace`, а это исключает неразрывные пробелы, например U+00A0.[^string-strip][^character-iswhitespace]
- **«Java хранит строки в UTF-16, по два байта на символ».** Начиная с JDK 9 строка, в которой только символы Latin-1, использует один байт на символ.[^jep254]
- **«`-Dfile.encoding=...` задаёт кодировку на любом JDK».** До JDK 18 установка этого свойства в командной строке никогда не поддерживалась; начиная с JDK 18 поддерживаются значения `COMPAT` и `UTF-8`.[^jep400]
- **«`intern()` экономит память».** Только для повторяющихся значений; интернирование различных значений добавляет записи в таблицу и не убирает ни одного объекта.[^string-intern][^jcmd]
- **«В Java есть строковые шаблоны».** Они были preview-функцией в JDK 21 и 22 и были отозваны в JDK 23.[^jep430][^jdk23-rn]

## На собеседовании

### Junior

- Почему `String` неизменяем? Что это даёт?
- Чем отличаются `==` и `equals` для строк? Когда `==` может вернуть `true`?
- Что такое пул строк?
- Когда вы используете `StringBuilder` вместо `+`? Чем отличаются `StringBuilder` и `StringBuffer`?
- Чему равно `"1" + 2 + 3` и почему?

### Middle

- Сколько объектов создаёт `new String("abc")`?
- Истинно ли `a + b == "ab"`, когда `a` и `b` — `final`-строки? А когда нет?
- Как javac компилирует конкатенацию строк в современной Java?
- Сколько значений `char` занимает эмодзи U+1F4B3 в строке Java? Что из-за этого ломается?
- Сервис получает `Z?rich` или `ZÃ¼rich` вместо `Zürich`. Что произошло?

### Senior

- Верх гистограммы кучи сервиса занимают `byte[]` и `String`. Как понять, проблема ли это, и что можно сделать?
- `intern()` или `-XX:+UseStringDeduplication`: что бы вы использовали для миллионов повторяющихся кодов статуса и почему?
- Поиск статуса через `Status.valueOf(s.toUpperCase())` падает только на одном хосте. Как вы будете это расследовать?
- Почему пароль не следует хранить в `String`?

## Проверьте себя

### Junior

- [ ] Я могу объяснить, почему `String` неизменяем, что это даёт и что такое пул строк
- [ ] Я могу сравнивать строки через `equals`, `equalsIgnoreCase` и `compareTo`, безопасно относительно `null`, и объяснить, почему `==` здесь неверно
- [ ] Я могу собирать строки через `+`, `StringBuilder`, `String.join`, `formatted` и текстовые блоки

### Middle

- [ ] Я могу предсказать, истинно ли `==` для двух строк, с учётом константных выражений и `intern()`
- [ ] Я могу объяснить, как javac компилирует `+` и почему в цикле нужен `StringBuilder`
- [ ] Я могу отличить `char` от кодовой точки и всегда указываю кодировку при преобразовании между строками и байтами

### Senior

- [ ] Я могу оценить расход памяти на строки, объяснить компактные строки и прочитать гистограмму классов
- [ ] Я могу выбрать между `intern()` и дедупликацией строк и обосновать выбор
- [ ] Я могу диагностировать ошибки локали и кодировки и исправлять их с помощью `Locale.ROOT`, явных локалей и явных кодировок

## Что почитать дальше

- [String (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html): все методы с их точными правилами.
- [JLS §3.10.5–3.10.6](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.10.5): строковые литералы, текстовые блоки и интернирование.
- [JEP 280](https://openjdk.org/jeps/280): как и почему `+` стал вызовом `invokedynamic`.
- [JEP 254](https://openjdk.org/jeps/254) и [JEP 192](https://openjdk.org/jeps/192): компактные строки и дедупликация строк.
- [JEP 400](https://openjdk.org/jeps/400): кодировка по умолчанию, её история и советы по миграции.

[^string-class]: [String (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#class-description)
[^string-length]: [String.length() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#length())
[^string-charat]: [String.charAt(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#charAt(int))
[^string-substring]: [String.substring(int, int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#substring(int,int))
[^string-indexof]: [String.indexOf(int) and lastIndexOf(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#indexOf(int))
[^string-isblank]: [String.isEmpty() and isBlank() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#isBlank())
[^string-strip]: [String.strip() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#strip())
[^string-trim]: [String.trim() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#trim())
[^string-replace]: [String.replace(CharSequence, CharSequence) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#replace(java.lang.CharSequence,java.lang.CharSequence))
[^string-replaceall]: [String.replaceAll(String, String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#replaceAll(java.lang.String,java.lang.String))
[^string-split]: [String.split(String, int) and split(String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#split(java.lang.String,int))
[^string-join]: [String.join(CharSequence, CharSequence...) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#join(java.lang.CharSequence,java.lang.CharSequence...))
[^string-repeat]: [String.repeat(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#repeat(int))
[^string-equals]: [String.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#equals(java.lang.Object))
[^string-equalsic]: [String.equalsIgnoreCase(String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#equalsIgnoreCase(java.lang.String))
[^string-compareto]: [String.compareTo(String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#compareTo(java.lang.String))
[^string-intern]: [String.intern() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#intern())
[^string-new-string]: [String(String) constructor (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#%3Cinit%3E(java.lang.String))
[^string-hashcode]: [String.hashCode() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#hashCode())
[^string-format]: [String.format(String, Object...) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#format(java.lang.String,java.lang.Object...))
[^string-formatted]: [String.formatted(Object...) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#formatted(java.lang.Object...))
[^string-stripindent]: [String.stripIndent() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#stripIndent())
[^string-codepointcount]: [String.codePointCount(int, int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#codePointCount(int,int))
[^string-codepoints]: [String.codePoints() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#codePoints())
[^string-chars]: [String.chars() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#chars())
[^string-tolowercase]: [String.toLowerCase() (Java SE 21 API): API Note](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#toLowerCase())
[^string-touppercase-locale]: [String.toUpperCase(Locale) (Java SE 21 API): table of locale-sensitive mappings](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#toUpperCase(java.util.Locale))
[^string-getbytes]: [String.getBytes(Charset) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#getBytes(java.nio.charset.Charset))
[^string-getbytes-default]: [String.getBytes() and String(byte[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#getBytes())
[^string-new-bytes]: [String(byte[], Charset) constructor (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#%3Cinit%3E(byte%5B%5D,java.nio.charset.Charset))
[^stringbuilder]: [StringBuilder (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StringBuilder.html)
[^stringbuilder-reverse]: [StringBuilder.reverse() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StringBuilder.html#reverse())
[^character-unicode]: [Character (Java SE 21 API): Unicode Character Representations](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Character.html#unicode)
[^character-iswhitespace]: [Character.isWhitespace(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Character.html#isWhitespace(int))
[^objects-equals]: [Objects.equals(Object, Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#equals(java.lang.Object,java.lang.Object))
[^locale-root]: [Locale.ROOT (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Locale.html#ROOT)
[^locale-setdefault]: [Locale.setDefault(Locale) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Locale.html#setDefault(java.util.Locale))
[^formatter]: [Formatter (Java SE 21 API): Format String Syntax](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Formatter.html#syntax)
[^formatter-l10n]: [Formatter (Java SE 21 API): Number Localization Algorithm](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Formatter.html#L10nAlgorithm)
[^normalizer]: [Normalizer (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/text/Normalizer.html)
[^charset-default]: [Charset.defaultCharset() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/charset/Charset.html#defaultCharset())
[^charset-decoder]: [CharsetDecoder (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/charset/CharsetDecoder.html)
[^charset-decoder-decode]: [CharsetDecoder.decode(ByteBuffer) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/charset/CharsetDecoder.html#decode(java.nio.ByteBuffer))
[^concat-factory]: [StringConcatFactory (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/StringConcatFactory.html)
[^thread-alloc]: [com.sun.management.ThreadMXBean.getCurrentThreadAllocatedBytes() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html#getCurrentThreadAllocatedBytes())
[^jls-3-1]: [Java Language Specification, Java SE 21, §3.1 Unicode](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.1)
[^jls-3-10-5]: [Java Language Specification, Java SE 21, §3.10.5 String Literals (with Example 3.10.5-1)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.10.5)
[^jls-3-10-6]: [Java Language Specification, Java SE 21, §3.10.6 Text Blocks](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.10.6)
[^jls-3-10-7]: [Java Language Specification, Java SE 21, §3.10.7 Escape Sequences](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.10.7)
[^jls-4-12-4]: [Java Language Specification, Java SE 21, §4.12.4 `final` Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4)
[^jls-5-1-11]: [Java Language Specification, Java SE 21, §5.1.11 String Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.11)
[^jls-15-12-4-4]: [Java Language Specification, Java SE 21, §15.12.4.4 Locate Method to Invoke](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.4)
[^jls-15-18-1]: [Java Language Specification, Java SE 21, §15.18.1 String Concatenation Operator +](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.1)
[^jls-15-21-3]: [Java Language Specification, Java SE 21, §15.21.3 Reference Equality Operators == and !=](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.3)
[^jls-15-29]: [Java Language Specification, Java SE 21, §15.29 Constant Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.29)
[^jls-17-5]: [Java Language Specification, Java SE 21, §17.5 final Field Semantics, Example 17.5-2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.5)
[^java-compactstrings]: [JDK 17 Tool Specifications: java, Advanced Runtime Options (`-XX:-CompactStrings`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-runtime-options-for-java)
[^java-dedup]: [JDK 17 Tool Specifications: java, Advanced Garbage Collection Options (`-XX:+UseStringDeduplication`, `-XX:StringDeduplicationAgeThreshold`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-garbage-collection-options-for-java)
[^jcmd]: [JDK 21 Tool Specifications: jcmd, Commands for jcmd (`GC.class_histogram`, `GC.heap_dump`, `VM.stringtable`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html#commands-for-jcmd)
[^string17-source]: [OpenJDK jdk17u, `String.java`: fields `value`, `coder`, `hash`, `hashIsZero` and `hashCode()`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/String.java)
[^jca-pbe]: [JCA Reference Guide (Java SE 21): Using Password-Based Encryption](https://docs.oracle.com/en/java/javase/21/security/java-cryptography-architecture-jca-reference-guide.html)
[^jep192]: [JEP 192: String Deduplication in G1 (JDK 8u20)](https://openjdk.org/jeps/192)
[^jep254]: [JEP 254: Compact Strings (JDK 9)](https://openjdk.org/jeps/254)
[^jep280]: [JEP 280: Indify String Concatenation (JDK 9)](https://openjdk.org/jeps/280)
[^jep378]: [JEP 378: Text Blocks (JDK 15)](https://openjdk.org/jeps/378)
[^jep400]: [JEP 400: UTF-8 by Default (JDK 18)](https://openjdk.org/jeps/400)
[^jep430]: [JEP 430: String Templates (Preview) (JDK 21)](https://openjdk.org/jeps/430)
[^jep465]: [JEP 465: String Templates (Third Preview), status Closed / Withdrawn; its History section names JEP 459 in JDK 22](https://openjdk.org/jeps/465)
[^jdk7-rn]: [Java SE 7 Release Notes: Features and Enhancements, RFE 6693236 (interned strings in the main Java heap)](https://www.oracle.com/java/technologies/javase/jdk7-relnotes.html)
[^jdk18-rn]: [JDK 18 Release Notes: ZGC, SerialGC and ParallelGC support string deduplication](https://www.oracle.com/java/technologies/javase/18-relnote-issues.html)
[^jdk23-rn]: [JDK 23 Release Notes: String Templates withdrawn](https://www.oracle.com/java/technologies/javase/23-relnote-issues.html)
