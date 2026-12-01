---
topic: java.oop.records-enums-sealed
lang: ru
translation_of: questions.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-28
  checked_by: [verify-content]
---

# Вопросы: records, enums и sealed-типы

> Ответьте на каждый вопрос, прежде чем открывать **Ответ**. Вопросы идут от уровня junior к senior, как и урок.

## `record-members` Что даёт объявление record

Коллега объявляет:

<!-- snippet -->
```java
public record Money(long minorUnits, String currency) { }
```

Какое утверждение о `Money` верно?

- (a) У него есть методы доступа `getMinorUnits()` и `getCurrency()`, конструктор без аргументов и сеттеры для обоих компонентов.
- (b) У него есть методы доступа `minorUnits()` и `currency()`, конструктор `Money(long, String)`, а также `equals`, `hashCode` и `toString` по обоим компонентам.
- (c) У него есть методы доступа `minorUnits()` и `currency()`, но `equals` сравнивает ссылки, если record его не переопределит.
- (d) У него есть публичные поля `minorUnits` и `currency`, которые вызывающий код читает напрямую, и конструктор `Money(long, String)`.

<details>
<summary>Ответ</summary>

- (a) ❌ Методы доступа носят имя компонента, без префикса `get`, а поля компонентов `final`, так что сеттеров нет. Конструктора по умолчанию (без аргументов) record не получает; он получает канонический конструктор с компонентами в качестве параметров.[^jls-8-10-3][^jls-8-10-4]
- (b) ✅ Для каждого компонента компилятор объявляет `private final`-поле и `public`-метод доступа с именем компонента; канонический конструктор принимает компоненты в порядке заголовка; `equals`, `hashCode` и `toString` выводятся из всех компонентов.[^jls-8-10-1][^jls-8-10-3][^jls-8-10-4]
- (c) ❌ Неявно объявленный `equals` возвращает true, когда аргумент — тот же record-класс и все компоненты равны.[^jls-8-10-3][^record-equals]
- (d) ❌ Поля компонентов `private`; вызывающий код использует методы доступа.[^jls-8-10-3]

</details>

## `compact-normalize-output` Компактный конструктор, который нормализует

Что выведет эта программа?

```java
import java.util.Locale;

public class Main {
    record Iban(String value) {
        Iban {
            value = value.replace(" ", "").toUpperCase(Locale.ROOT);
        }
    }

    public static void main(String[] args) {
        Iban a = new Iban("de89 3704 0044 0532 0130 00");
        Iban b = new Iban("DE89370400440532013000");
        System.out.println(a);
        System.out.println(a.equals(b) + " " + (a.hashCode() == b.hashCode()));
        System.out.println(a.value().length());
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
Iban[value=DE89370400440532013000]
true true
22
```

Компактный конструктор переприсваивает свой неявный параметр `value`; после тела поле присваивается из этого параметра, поэтому оба record хранят одну и ту же нормализованную строку.[^jls-8-10-4-2] Сгенерированный `equals` сравнивает компоненты через `String.equals`, а у равных record равные хеш-коды.[^jls-8-10-3][^record-hashcode] `toString` показывает имя класса, а также имя и значение компонента.[^jls-8-10-3]

</details>

## `enum-api-output` values(), ordinal() и valueOf()

Что выведет эта программа?

```java
public class Main {
    enum Status { NEW, AUTHORIZED, CAPTURED, REFUNDED }

    public static void main(String[] args) {
        Status s = Status.valueOf("CAPTURED");
        System.out.println(s.ordinal() + " " + s.name());
        System.out.println(Status.values().length + " " + Status.values()[1]);
        System.out.println(s.compareTo(Status.REFUNDED) < 0);
        try {
            Status.valueOf("Captured");
            System.out.println("found");
        } catch (IllegalArgumentException e) {
            System.out.println("not found");
        }
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
2 CAPTURED
4 AUTHORIZED
true
not found
```

Порядковые номера считаются с 0 в порядке объявления, поэтому у `CAPTURED` номер 2.[^enum-ordinal] `values()` возвращает четыре константы в порядке объявления.[^jls-8-9-3] `compareTo` упорядочивает константы по объявлению, и `CAPTURED` идёт раньше `REFUNDED`.[^enum-compareto] `valueOf` нужно точное имя: `"Captured"` не совпадает с `CAPTURED`, поэтому он бросает `IllegalArgumentException`.[^enum-valueof]

</details>

## `enum-members-compile` Поля и конструкторы в перечислении

<!-- snippet -->
```java
enum Currency {
    EUR(2), JPY(0);
    private final int digits;
    /* constructor goes here */
}
```

Что из этого компилируется? Считайте, что каждый вариант пробуют отдельно, а остальной код не меняется. Выберите все подходящие варианты.

- (a) `Currency(int digits) { this.digits = digits; }` в качестве конструктора
- (b) `public Currency(int digits) { this.digits = digits; }` в качестве конструктора
- (c) Конструктор из (a), а в другом классе: `Currency c = new Currency(2);`
- (d) Конструктор из (a), метод `int digits() { return digits; }`, а в другом классе: `if (c == Currency.EUR) { ... }`

<details>
<summary>Ответ</summary>

- (a) ✅ Конструктор перечисления без модификатора доступа является `private`; аргументы после каждой константы передаются ему.[^jls-8-9-2][^jls-8-9-1]
- (b) ❌ Конструктор перечисления не может быть `public` или `protected`; javac 17 сообщает `modifier public not allowed here`.[^jls-8-9-2]
- (c) ❌ Явное создание экземпляра enum-класса — ошибка компиляции (javac 17: `enum types may not be instantiated`); константы — единственные экземпляры.[^jls-8-9]
- (d) ✅ Тело перечисления может объявлять методы, как обычный класс, а `==` — допустимый способ сравнивать константы перечисления, потому что каждая константа — единственный экземпляр.[^jls-8-9-2][^jls-8-9-1]

</details>

## `sealed-subclasses-compile` Разрешённые подклассы

Всё это вложено в один класс:

<!-- snippet -->
```java
sealed interface PaymentMethod permits Card, BankTransfer, Wallet { }
```

Какие объявления компилируются? Считайте, что каждое пробуют вместе с корректными объявлениями остальных разрешённых типов. Выберите все подходящие варианты.

- (a) `record Card(String last4) implements PaymentMethod { }`
- (b) `static class BankTransfer implements PaymentMethod { }`
- (c) `static non-sealed class Wallet implements PaymentMethod { }`
- (d) `static final class Voucher implements PaymentMethod { }`
- (e) `enum Wallet implements PaymentMethod { APPLE_PAY, GOOGLE_PAY }`

<details>
<summary>Ответ</summary>

- (a) ✅ Record неявно `final`, поэтому может реализовать sealed-интерфейс без модификатора.[^jls-8-1-1-2][^jls-8-10]
- (b) ❌ Класс с запечатанным прямым суперинтерфейсом должен быть объявлен `final`, `sealed` или `non-sealed`; javac 17 сообщает `sealed, non-sealed or final modifiers expected`.[^jls-8-1-1-2]
- (c) ✅ `non-sealed` снова открывает эту ветвь иерархии для любого подкласса.[^jls-8-1-1-2]
- (d) ❌ `Voucher` не указан в `permits`; javac 17 сообщает `class is not allowed to extend sealed class: PaymentMethod (as it is not listed in its permits clause)`.[^jls-8-1-5]
- (e) ✅ Enum-класс неявно `final` или неявно `sealed`, поэтому может реализовать sealed-интерфейс.[^jls-8-1-1-2][^jls-8-9]

</details>

## `explain-three-features` Records, enums и sealed-типы

Интервьюер спрашивает: «Что такое records, enums и sealed-типы в Java и когда вы используете каждый из них?» Ответьте так, как ответили бы на собеседовании.

<details>
<summary>Ответ</summary>

**Образец ответа:** Record — это класс для простых данных: его заголовок перечисляет компоненты, а компилятор выводит `private final`-поля, методы доступа, канонический конструктор и `equals`, `hashCode` и `toString`; компактный конструктор проверяет или нормализует ввод. Перечисление — это класс с фиксированным набором экземпляров, своих констант, у которых могут быть поля, конструктор и методы. Sealed-класс или sealed-интерфейс перечисляет свои разрешённые прямые подклассы, и каждый из них должен быть `final`, `sealed` или `non-sealed`. Перечисление я бы использовал для фиксированного списка, например статусов платежа или валют, record — для значений вроде `Money` или DTO, а sealed-интерфейс из record — когда есть фиксированный набор разновидностей с разными данными, например результаты «одобрено», «отклонено» или «ожидает»; тогда `switch` по нему может быть исчерпывающим без `default`.[^jls-8-10][^jls-8-10-3][^jls-8-10-4-2][^jls-8-9][^jls-8-1-1-2][^jls-14-11-1-1][^jep-409]

- [i1] Заголовок record задаёт его состояние; компилятор генерирует поля, методы доступа, канонический конструктор, `equals`, `hashCode` и `toString`
- [i2] Компактный конструктор проверяет или нормализует компоненты
- [i3] У перечисления фиксированный набор экземпляров, у которых могут быть поля, конструктор и методы
- [i4] Sealed-тип перечисляет свои разрешённые подклассы в `permits`, и каждый из них `final`, `sealed` или `non-sealed`
- [i5] Перечисление — для фиксированного списка значений, sealed-интерфейс из record — для фиксированного набора разновидностей с разными данными, с исчерпывающими switch

</details>

## `array-component-output` Record с массивом

Что выведет эта программа?

```java
import java.util.Arrays;

public class Main {
    record Batch(String id, long[] amounts) { }

    public static void main(String[] args) {
        long[] amounts = { 100, 200 };
        Batch a = new Batch("B-1", amounts);
        Batch b = new Batch("B-1", new long[] { 100, 200 });
        System.out.println(a.equals(b));
        amounts[0] = 999;
        System.out.println(a.amounts()[0]);
        System.out.println(Arrays.equals(a.amounts(), b.amounts()));
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
false
999
false
```

Сгенерированный `equals` сравнивает ссылочный компонент его собственным `equals`, а массив наследует `Object.equals`, который сравнивает идентичность, поэтому два пакета с одинаковыми суммами не равны.[^jls-8-10-3] Неявный конструктор сохраняет полученную ссылку, а метод доступа возвращает поле, поэтому изменение `amounts` в вызывающем коде видно через `a.amounts()`.[^jls-8-10-3][^jls-8-10-4] Record лишь поверхностно неизменяем.[^record-api]

</details>

## `fix-shallow-list` Record, строки которого меняются

`record Order(String id, List<String> lines) { }` проверяется при создании: строки заказа не должны быть пустыми. Вызывающий код собирает список в `ArrayList`, создаёт `Order`, а часть кода потом продолжает добавлять элементы в свой список; в результате заказы меняются после проверки. Какое изменение `Order` это предотвращает?

- (a) Компактный конструктор с `lines = List.copyOf(lines);` после проверки.
- (b) Компактный конструктор с `lines = Collections.unmodifiableList(lines);` после проверки.
- (c) Объявить компонент в заголовке как `final List<String> lines`.
- (d) Явный метод доступа `public List<String> lines() { return new ArrayList<>(lines); }`.

<details>
<summary>Ответ</summary>

- (a) ✅ `List.copyOf` возвращает немодифицируемый список, который не отражает последующих изменений оригинала, поэтому record больше не делит список с вызывающим кодом.[^list-copyof][^list-unmodifiable] Компактный конструктор присваивает поле из переприсвоенного параметра.[^jls-8-10-4-2]
- (b) ❌ `unmodifiableList` возвращает *представление*, чтение из которого идёт к исходному списку, поэтому последующие вызовы `add` в вызывающем коде всё равно видны.[^collections-unmodifiablelist]
- (c) ❌ Поле компонента и так `final`; `final` запрещает переприсваивать поле, а не менять список, на который оно ссылается.[^jls-8-10-3][^record-api]
- (d) ❌ Это защищает record от читателей, но поле по-прежнему ссылается на `ArrayList` вызывающего кода, поэтому его изменения всё равно доходят до record.[^jls-8-10-4]

</details>

## `constant-body-output` Константы с телами

Что выведет эта программа?

```java
public class Main {
    enum Fee {
        FLAT { long of(long amount) { return 25; } },
        PERCENT { long of(long amount) { return amount / 100; } },
        NONE;

        long of(long amount) { return 0; }
    }

    public static void main(String[] args) {
        System.out.println(Fee.FLAT.of(5_000) + " " + Fee.PERCENT.of(5_000) + " " + Fee.NONE.of(5_000));
        System.out.println(Fee.FLAT.getClass() == Fee.class);
        System.out.println(Fee.NONE.getClass() == Fee.class);
        System.out.println(Fee.FLAT.getDeclaringClass() == Fee.class);
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
25 50 0
false
true
true
```

Тело класса константы объявляет анонимный подкласс enum-класса, и его методы переопределяют собственный метод `of` перечисления; у `NONE` тела нет, и он использует метод перечисления.[^jls-8-9-1] Поэтому `FLAT.getClass()` — это анонимный подкласс, а не `Fee`, тогда как `NONE.getClass()` — это `Fee`. `getDeclaringClass()` возвращает enum-класс для каждой константы.[^enum-getdeclaringclass]

</details>

## `enum-static-registry` Регистрация констант в таблице

<!-- snippet -->
```java
import java.util.HashMap;
import java.util.Map;

enum Currency {
    EUR("978"), USD("840");

    private static final Map<String, Currency> BY_CODE = new HashMap<>();
    private final String numericCode;

    Currency(String numericCode) {
        this.numericCode = numericCode;
        BY_CODE.put(numericCode, this);
    }
}
```

Что произойдёт?

- (a) Код не скомпилируется: конструктор перечисления не должен обращаться к статическому полю перечисления, которое не является константной переменной.
- (b) Код скомпилируется, а инициализация перечисления бросит `NullPointerException`, потому что `BY_CODE` ещё `null`, когда выполняются конструкторы.
- (c) Код скомпилируется и будет работать: после инициализации класса таблица содержит обе валюты.
- (d) Код скомпилируется, но таблица окажется пустой, потому что `BY_CODE` инициализируется заново после того, как конструкторы отработали.

<details>
<summary>Ответ</summary>

- (a) ✅ JLS делает это ошибкой компиляции; javac 17 сообщает `illegal reference to static field from initializer`. Заполняйте таблицу в блоке `static` после констант.[^jls-8-9-2]
- (b) ❌ Так было бы без этого правила: константы создаются раньше, чем инициализируются остальные статические поля, и JLS приводит именно такой код как пример `NullPointerException`, который правило предотвращает.[^jls-8-9-2][^jls-8-9-3]
- (c) ❌ Константы инициализируются раньше `BY_CODE`, поэтому конструктор не может пользоваться таблицей; компилятор отвергает этот код.[^jls-8-9-2][^jls-8-9-3]
- (d) ❌ До этого дело не доходит: код не компилируется.[^jls-8-9-2]

</details>

## `model-gateway-response` Моделирование ответа шлюза

Интервьюер спрашивает: «Платёжный шлюз отвечает одним из трёх способов: одобрено, с кодом авторизации и суммой; отклонено, с кодом причины; или ожидает, с URL перенаправления для 3-D Secure. Компилятор должен указать на каждое место, обрабатывающее ответ, когда добавится четвёртая разновидность. Как бы вы это смоделировали?»

- (a) Sealed-интерфейс `PaymentResult permits Approved, Declined, Pending` с record для каждой разновидности, который обрабатывают выражения `switch` без `default`.
- (b) Перечисление `PaymentResult { APPROVED, DECLINED, PENDING }` с полями `authCode`, `reasonCode` и `redirectUrl`, которые задаются для каждого платежа.
- (c) Публичный интерфейс `PaymentResult` с тремя реализующими классами, который обрабатывают проверки `instanceof` и последний `else`, бросающий исключение.
- (d) Абстрактный класс `PaymentResult` с конструктором уровня пакета и тремя подклассами в том же пакете, который обрабатывают выражения `switch` без `default`.

<details>
<summary>Ответ</summary>

- (a) ✅ Каждая разновидность несёт свои данные в record, а sealed-интерфейс фиксирует набор разновидностей, поэтому switch, охватывающий все разрешённые подтипы, является исчерпывающим и перестаёт компилироваться, когда добавляют четвёртую.[^jep-409][^jls-14-11-1-1][^jep-441]
- (b) ❌ Switch по перечислению проверялся бы на исчерпывающий охват, но константа перечисления — один экземпляр на всю программу, поэтому она не может хранить данные одного платежа; JEP 409 описывает перечисления как модель фиксированного числа экземпляров, а не разновидностей значений.[^jls-8-9][^jep-409][^jls-14-11-1-1]
- (c) ❌ Открытый интерфейс может реализовать любой класс, и компилятор не может проверить, что проверки `instanceof` охватывают все случаи; JEP 409 показывает, что о пропущенной проверке не сообщается никакой ошибки.[^jep-409]
- (d) ❌ Конструктор уровня пакета ограничивает подклассы, но не делает класс запечатанным, поэтому switch по нему не может быть исчерпывающим без `default`; JEP 409 называет такой подход «бесполезным, когда цель — моделировать альтернативы».[^jep-409][^jls-14-11-1-1]

</details>

## `unlisted-subclass-error` Плагин, скомпилированный со старым интерфейсом

Библиотека в версии 2 сделала свой публичный интерфейс `PaymentResult` запечатанным, с `permits Approved, Declined`. JAR плагина, скомпилированный с версией 1, когда интерфейс был открытым, содержит `public final class Refunded implements PaymentResult`. Сервис работает с библиотекой версии 2 и старым плагином. Какую ошибку бросит JVM при загрузке `Refunded`? Введите имя класса ошибки.

<details>
<summary>Ответ</summary>

**Ответ:** `IncompatibleClassChangeError`

У class-файла sealed-интерфейса есть атрибут `PermittedSubclasses`. Когда JVM выводит класс, у суперинтерфейса которого есть этот атрибут, а сам класс в нём не перечислен, вывод класса бросает `IncompatibleClassChangeError`; JDK 17 сообщает `class Refunded cannot implement sealed interface PaymentResult`.[^jvms-5-3-5][^jvms-4-7-31] JLS предупреждает, что запечатывание свободно расширяемого интерфейса так действует на уже существующие подклассы.[^jls-13-5-2]

</details>

## `renamed-constant` Платежи, которые больше не загружаются

Платёжный сервис отображает `PaymentStatus` через `@Enumerated(EnumType.STRING)`. Во вчерашнем релизе константу `CAPTURED` переименовали в `SETTLED`. С тех пор загрузка старых платежей падает с ошибкой:

```text
java.lang.IllegalArgumentException: No enum constant com.acme.payments.PaymentStatus.CAPTURED
```

В чём причина и как правильно исправить?

- (a) В столбце хранится `name()`, а константы с таким именем больше нет. Перенесите сохранённые значения вместе с переименованием (или оставьте старое имя), а с этого момента отображайте стабильный код, например поле `@EnumeratedValue`.
- (b) `EnumType.STRING` ненадёжен. Переключите отображение на `EnumType.ORDINAL`, который не зависит от имён, и существующие строки снова загрузятся.
- (c) Провайдер персистентности закэшировал enum-класс из прошлого релиза. Перезапустите все экземпляры, чтобы загрузился новый класс.
- (d) Переопределите `toString()` в `PaymentStatus`, чтобы `SETTLED` возвращал `"CAPTURED"`; тогда провайдер снова найдёт старое значение.

<details>
<summary>Ответ</summary>

- (a) ✅ При `STRING` каждое значение хранится как имя константы, поэтому переименование константы оставляет сохранённые строки без пары, и `valueOf` бросает `IllegalArgumentException` для старого имени.[^jpa-enumerated][^enum-valueof] `@EnumeratedValue` (появилась в Jakarta Persistence 3.2; для отображения `STRING` поле должно иметь тип `String`) отображает вместо этого `final`-поле перечисления, а в более ранних версиях то же может сделать конвертер атрибута.[^jpa-enumeratedvalue][^jpa31-converter]
- (b) ❌ В существующем столбце хранятся строки, а порядковые номера незаметно ломаются при любой вставке или перестановке констант.[^jpa-enumerated][^enum-ordinal][^jls-13-4-26]
- (c) ❌ Ошибка идёт от данных, а не от устаревшего класса: в новом классе действительно нет константы с именем `CAPTURED`.[^enum-valueof]
- (d) ❌ Отображение `STRING` использует `name` константы, а `name()` объявлен `final` и возвращает объявленное имя; `toString` здесь ни при чём.[^jpa-enumerated][^enum-name]

</details>

## `ordinal-default-mapping` Константа, вставленная в середину

У JPA-сущности есть поле `private PaymentStatus status;` без аннотации `@Enumerated` и без конвертера. Перечисление — `PaymentStatus { PENDING, AUTHORIZED, CAPTURED, DECLINED }`. Релиз вставляет `REVIEW` после `PENDING`. Что случится со строками, записанными до релиза?

- (a) Они загрузятся без ошибок, но строки, которые были `AUTHORIZED`, теперь читаются как `REVIEW`, `CAPTURED` — как `AUTHORIZED`, а `DECLINED` — как `CAPTURED`; смысл сохранят только строки `PENDING`.
- (b) Приложение упадёт при запуске, потому что провайдер персистентности обнаружит, что перечисление изменилось.
- (c) Ничего не изменится: без `@Enumerated` провайдер хранит имя константы.
- (d) Каждая строка, сохранённое значение которой больше 0, бросит при загрузке `IllegalArgumentException`.

<details>
<summary>Ответ</summary>

- (a) ✅ Без `@Enumerated` (и без поля `@EnumeratedValue`) отображение — `ORDINAL`, поэтому в столбце хранятся позиции; после вставки позиции 1, 2 и 3 принадлежат `REVIEW`, `AUTHORIZED` и `CAPTURED`.[^jpa-enumerated][^enum-ordinal] Вставка или перестановка констант сохраняет двоичную совместимость, поэтому ничего не падает.[^jls-13-4-26]
- (b) ❌ Спецификация определяет отображение в порядковые номера, а не проверку изменений перечисления.[^jpa-enumerated]
- (c) ❌ По умолчанию используется `ORDINAL`, а не `STRING`.[^jpa-enumerated]
- (d) ❌ Все сохранённые значения от 0 до 3 по-прежнему допустимые позиции в новом перечислении, поэтому каждое отображается в какую-то константу; именно поэтому ошибка незаметна.[^enum-ordinal]

</details>

## `turkish-pod` Фильтр по статусу, который падает на одном сервере

Эндпоинт разбирает `?status=pending` через `PaymentStatus.valueOf(param.toUpperCase())`. На трёх серверах из четырёх это работает. На четвёртом каждый запрос со `status=pending` падает с ошибкой:

```text
java.lang.IllegalArgumentException: No enum constant com.acme.payments.PaymentStatus.PENDİNG
```

Клиент отправляет ровно ASCII-текст `pending`. В чём причина?

- (a) Локаль по умолчанию на четвёртом сервере — турецкая, где `toUpperCase()` превращает `i` в `İ`; коду следует использовать `toUpperCase(Locale.ROOT)`.
- (b) На четвёртом сервере старая JDK, в которой `valueOf` чувствителен к регистру; обновление JDK это исправит.
- (c) Запрос приходит туда с турецким символом; эндпоинт должен отклонять не-ASCII ввод.
- (d) На этом сервере enum-класс загружен другим загрузчиком классов, поэтому у его констант другие имена.

<details>
<summary>Ответ</summary>

- (a) ✅ `toUpperCase()` без аргумента использует локаль по умолчанию, и его Javadoc предупреждает, что в турецкой локали `i` становится `İ` (U+0130); для строк, не зависящих от локали, он рекомендует `toUpperCase(Locale.ROOT)`.[^string-touppercase] Тогда `valueOf` получает `"PENDİNG"`, которое не совпадает ни с одной константой.[^enum-valueof]
- (b) ❌ `valueOf` всегда требует точное имя константы; к тому же код сначала переводит ввод в верхний регистр, так что дело не в регистре.[^enum-valueof]
- (c) ❌ В условии сказано, что клиент отправляет чистый ASCII; `İ` получается на сервере при переводе регистра.[^string-touppercase]
- (d) ❌ Имена констант берутся из объявления перечисления, а не из загрузчика классов.[^enum-name]

</details>

## `new-permitted-subtype` Новая разновидность результата в общей библиотеке

Версия 2.0 общей библиотеки `payments-api` добавляет `PartiallyApproved` в `sealed interface PaymentResult permits Approved, Declined, Pending`. Библиотеку используют пять сервисов на Java 21; в каждом есть выражения `switch` по `PaymentResult`, которые охватывают три старые разновидности и не имеют `default`. Выберите все верные утверждения.

- (a) Class-файлы сервисов, скомпилированные с 1.x, по-прежнему загружаются и связываются, когда работают с 2.0.
- (b) Сервис, перекомпилированный с 2.0, не компилируется в каждом из этих switch, пока не обработает `PartiallyApproved`.
- (c) Сервис, который не перекомпилировали, бросает `MatchException`, когда один из этих switch встречает значение `PartiallyApproved`.
- (d) JVM отказывается загружать класс сервиса, switch которого не охватывает `PartiallyApproved`.
- (e) Если добавить `default -> ...` в каждый switch, компилятор сохранит проверку для разновидностей, добавленных в следующих версиях.

<details>
<summary>Ответ</summary>

- (a) ✅ Добавление класса или интерфейса в разрешённые подклассы sealed-интерфейса не нарушает совместимость с уже существующими двоичными файлами.[^jls-13-5-2]
- (b) ✅ После изменения ветки больше не охватывают все разрешённые подтипы, поэтому switch не является исчерпывающим и не компилируется.[^jls-14-11-1-1]
- (c) ✅ Когда ни одна метка switch не подходит к значению, отличному от null, выражение switch бросает `MatchException`; JLS называет такое изменение «несовместимым при миграции».[^jls-15-28-2][^jls-13-4-2-1]
- (d) ❌ JVM не обязана проверять исчерпывающий охват при связывании class-файла, содержащего исчерпывающий switch.[^jls-13-4-2-1]
- (e) ❌ Ветка match-all делает исчерпывающим любой switch, поэтому новая разновидность обнаруживается только во время выполнения; JEP 441 говорит, что такая ветка «рискует замести ошибки исчерпывающего охвата под ковёр».[^jep-441]

</details>

## `tampered-limit` Подделанный сериализованный лимит

Сервис читает объекты `TransferLimit` из очереди через Java-сериализацию. Проверка безопасности спрашивает, что произойдёт, если кто-то запишет в очередь поток с `maxMinor = -1`. Есть две версии класса; обе отклоняют отрицательные значения в конструкторе:

<!-- snippet -->
```java
// version 1
final class TransferLimit implements Serializable {
    private final long maxMinor;
    TransferLimit(long maxMinor) {
        if (maxMinor < 0) throw new IllegalArgumentException("negative limit");
        this.maxMinor = maxMinor;
    }
}

// version 2
record TransferLimit(long maxMinor) implements Serializable {
    TransferLimit {
        if (maxMinor < 0) throw new IllegalArgumentException("negative limit");
    }
}
```

Какое утверждение верно?

- (a) Версия 1 десериализует объект с `maxMinor == -1`; версия 2 бросает `InvalidObjectException`, потому что record создаётся через свой канонический конструктор.
- (b) Обе версии отклоняют поток, потому что десериализация вызывает конструктор каждого сериализуемого класса.
- (c) Обе версии принимают поток, потому что десериализация никогда не выполняет конструкторы.
- (d) Версия 1 отклоняет поток, а версия 2 принимает, потому что record не определяет `readObject`.

<details>
<summary>Ответ</summary>

- (a) ✅ Для обычного сериализуемого класса при десериализации «инициализаторы полей и конструкторы не выполняются»; поле получает значение из потока. Record десериализуется вызовом его канонического конструктора со значениями из потока, а исключение из конструктора превращается в `InvalidObjectException`. Пример `Wire` из урока показывает оба результата на JDK 17.[^serial-input][^serial-record]
- (b) ❌ Для обычного класса выполняется только конструктор без аргументов первого несериализуемого суперкласса, а не конструктор самого класса.[^serial-input]
- (c) ❌ Record — исключение: их канонический конструктор выполняется.[^serial-record]
- (d) ❌ Методы `readObject` у record всё равно игнорируются; выполняется канонический конструктор.[^serial-record]

Record закрывают одну эту дыру, но не общий риск: Secure Coding Guidelines от Oracle говорят, что десериализация недоверенных данных «опасна по своей сути, и её следует избегать».[^secure-coding]

</details>

## `records-and-jpa` Record рядом с JPA-сущностями

Интервьюер спрашивает: «Сделали бы вы свои JPA-сущности record? Где место record в Spring-сервисе, который использует JPA?» Ответьте так, как ответили бы на собеседовании.

<details>
<summary>Ответ</summary>

**Образец ответа:** Нет. Jakarta Persistence 3.2 прямо говорит, что record не может быть назначен сущностью, и правила для сущностей исключают record и в более старых версиях: класс сущности не должен быть `final`, его персистентные поля не должны быть `final`, и ему нужен `public`- или `protected`-конструктор без аргументов, а record объявлен `final`, имеет `final`-поля компонентов и не получает неявного конструктора без аргументов. Кроме того, у сущностей есть идентичность, которая сохраняется при изменении их полей, а record равны, когда равны их компоненты. Record подходят для данных вокруг сущности: DTO запросов и ответов, проекций запросов, объектов-значений, а начиная с Jakarta Persistence 3.2 ещё и для встраиваемых классов и составных первичных ключей. На что обратить внимание: сгенерированный `toString` печатает каждый компонент, поэтому для чувствительных полей нужен свой `toString`; а изменение компонентов record меняет его конструктор и методы доступа, что ломает код, скомпилированный со старой формой.[^jpa32-entity][^jpa31-entity][^jls-8-10][^jls-8-10-3][^jpa32-embeddable][^jpa32-pk][^jls-13-4-27]

- [i1] Record не могут быть сущностями: Jakarta Persistence 3.2 прямо это запрещает
- [i2] Правила для сущностей (класс и поля не `final`, конструктор без аргументов) противоречат тому, что такое record
- [i3] У сущностей есть идентичность, переживающая изменения полей; record равны по значению
- [i4] Record подходят для DTO, проекций, объектов-значений и (с версии 3.2) встраиваемых классов и составных ключей
- [i5] Предосторожности: `toString` печатает каждый компонент; изменение компонентов ломает скомпилированных клиентов

</details>

[^jls-8-1-1-2]: [Java Language Specification, Java SE 21, §8.1.1.2 `sealed`, `non-sealed`, and `final` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.2)
[^jls-8-1-5]: [Java Language Specification, Java SE 21, §8.1.5 Superinterfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.5)
[^jls-8-9]: [Java Language Specification, Java SE 21, §8.9 Enum Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.9)
[^jls-8-9-1]: [Java Language Specification, Java SE 21, §8.9.1 Enum Constants](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.9.1)
[^jls-8-9-2]: [Java Language Specification, Java SE 21, §8.9.2 Enum Body Declarations (Example 8.9.2-2)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.9.2)
[^jls-8-9-3]: [Java Language Specification, Java SE 21, §8.9.3 Enum Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.9.3)
[^jls-8-10]: [Java Language Specification, Java SE 21, §8.10 Record Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10)
[^jls-8-10-1]: [Java Language Specification, Java SE 21, §8.10.1 Record Components](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.1)
[^jls-8-10-3]: [Java Language Specification, Java SE 21, §8.10.3 Record Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.3)
[^jls-8-10-4]: [Java Language Specification, Java SE 21, §8.10.4 Record Constructor Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.4)
[^jls-8-10-4-2]: [Java Language Specification, Java SE 21, §8.10.4.2 Compact Canonical Constructors](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.4.2)
[^jls-13-4-2-1]: [Java Language Specification, Java SE 21, §13.4.2.1 `sealed` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.2.1)
[^jls-13-4-26]: [Java Language Specification, Java SE 21, §13.4.26 Evolution of Enum Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.26)
[^jls-13-4-27]: [Java Language Specification, Java SE 21, §13.4.27 Evolution of Record Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.27)
[^jls-13-5-2]: [Java Language Specification, Java SE 21, §13.5.2 `sealed` and `non-sealed` Interfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.5.2)
[^jls-14-11-1-1]: [Java Language Specification, Java SE 21, §14.11.1.1 Exhaustive Switch Blocks](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.11.1.1)
[^jls-15-28-2]: [Java Language Specification, Java SE 21, §15.28.2 Run-Time Evaluation of `switch` Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.28.2)
[^jvms-4-7-31]: [Java Virtual Machine Specification, Java SE 21, §4.7.31 The `PermittedSubclasses` Attribute](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html#jvms-4.7.31)
[^jvms-5-3-5]: [Java Virtual Machine Specification, Java SE 21, §5.3.5 Deriving a Class from a `class` File Representation](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.3.5)
[^enum-name]: [Enum.name() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#name())
[^enum-ordinal]: [Enum.ordinal() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#ordinal())
[^enum-compareto]: [Enum.compareTo(E) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#compareTo(E))
[^enum-getdeclaringclass]: [Enum.getDeclaringClass() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#getDeclaringClass())
[^enum-valueof]: [Enum.valueOf(Class, String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#valueOf(java.lang.Class,java.lang.String))
[^record-api]: [Record (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html)
[^record-equals]: [Record.equals(Object) (Java SE 21 API): Implementation Requirements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#equals(java.lang.Object))
[^record-hashcode]: [Record.hashCode() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#hashCode())
[^list-unmodifiable]: [List (Java SE 21 API): Unmodifiable Lists](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#unmodifiable)
[^list-copyof]: [List.copyOf(Collection) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#copyOf(java.util.Collection))
[^collections-unmodifiablelist]: [Collections.unmodifiableList(List) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#unmodifiableList(java.util.List))
[^string-touppercase]: [String.toUpperCase() (Java SE 21 API): API Note](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#toUpperCase())
[^serial-record]: [Java Object Serialization Specification, §1.13 Serialization of Records](https://docs.oracle.com/en/java/javase/21/docs/specs/serialization/serial-arch.html#serialization-of-records)
[^serial-input]: [Java Object Serialization Specification, §3.1 The ObjectInputStream Class (`readObject`, step 12)](https://docs.oracle.com/en/java/javase/21/docs/specs/serialization/input.html#the-objectinputstream-class)
[^secure-coding]: [Oracle, Secure Coding Guidelines for Java SE, Section 8 Serialization and Deserialization](https://www.oracle.com/java/technologies/javase/seccodeguide.html#8)
[^jep-409]: [JEP 409: Sealed Classes (JDK 17), Motivation and "Sealed classes and pattern matching"](https://openjdk.org/jeps/409)
[^jep-441]: [JEP 441: Pattern Matching for switch (JDK 21), "Exhaustiveness in practice"](https://openjdk.org/jeps/441)
[^jpa32-entity]: [Jakarta Persistence 3.2, §2.1 The Entity Class](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html#a18)
[^jpa31-entity]: [Jakarta Persistence 3.1, §2.1 The Entity Class](https://jakarta.ee/specifications/persistence/3.1/jakarta-persistence-spec-3.1.html#a18)
[^jpa32-pk]: [Jakarta Persistence 3.2, §2.4.1 Composite Primary Keys](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html#composite-primary-keys)
[^jpa32-embeddable]: [Jakarta Persistence 3.2, §2.7 Embeddable Classes](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html#a487)
[^jpa31-converter]: [Jakarta Persistence 3.1, §3.8 Type Conversion of Basic Attributes](https://jakarta.ee/specifications/persistence/3.1/jakarta-persistence-spec-3.1.html#a2999)
[^jpa-enumerated]: [Jakarta Persistence 3.2, §11.1.18 Enumerated Annotation](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html#a14719)
[^jpa-enumeratedvalue]: [Jakarta Persistence 3.2, §11.1.19 EnumeratedValue Annotation](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html#a14720)
