---
id: java.oop.records-enums-sealed
lang: ru
title: "Records, enums и sealed-типы"
outcomes:
  junior:
    - "Моделировать данные с помощью record: объявлять компоненты, пользоваться сгенерированными методами доступа, конструктором, equals, hashCode и toString и проверять входные данные в компактном конструкторе"
    - "Использовать перечисления с полями, конструкторами и методами вместе с values(), valueOf(), name(), ordinal() и switch"
    - "Ограничивать иерархию с помощью sealed и permits и выбирать final, sealed или non-sealed для каждого разрешённого подкласса"
  middle:
    - "Объяснять ограничения record и защищать record с компонентами-массивами или коллекциями от ловушки поверхностной неизменяемости"
    - "Использовать тела классов констант, перечисления, реализующие интерфейсы, синглтоны на перечислениях и EnumMap/EnumSet и объяснять, почему код не должен зависеть от ordinal()"
    - "Моделировать закрытый набор вариантов предметной области как sealed-интерфейс из record с исчерпывающими switch и объяснять, как javac и JVM обеспечивают запечатанность"
  senior:
    - "Выбирать, как хранить и разбирать значения перечислений (имя, порядковый номер или стабильный код), чтобы переименования, перестановки и недоверенный ввод не портили данные"
    - "Предсказывать, что добавление разрешённого подтипа или константы перечисления сделает с кодом, который делает по ним switch, и проектировать публичные sealed-иерархии с учётом этого"
    - "Решать, где уместны record (DTO, объекты-значения, встраиваемые классы, но не JPA-сущности), и объяснять, как сериализация обращается с record и перечислениями"
translation_of: README.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-28
  checked_by: [verify-content]
---

# Records, enums и sealed-типы

> **Почему это важно:** статусы платежей, валюты, денежные суммы и результаты «одобрено, отклонено или ожидает» — повседневные данные финтех-бэкенда, и в Java есть три возможности языка, созданные для них: перечисления для фиксированного набора экземпляров, record для простых данных и sealed-типы для фиксированного набора разновидностей.[^jls-8-9][^jls-8-10][^jep-409] Junior-разработчику нужно уметь объявлять и использовать все три. Middle-разработчику нужны их ограничения и ловушки: поверхностная неизменяемость, `ordinal()`, исчерпывающие switch. Senior-инженер решает, как хранить и разбирать значения перечислений, что добавление константы или подтипа сделает с кодом других команд и где место record рядом с JPA-сущностями и сериализацией.

## TL;DR

- **Record** — это ограниченная разновидность класса для «простого агрегата значений». По его заголовку компилятор выводит для каждого компонента `private final`-поле и публичный метод доступа, канонический конструктор, а также `equals`, `hashCode` и `toString` по всем компонентам. Record неявно `final` и не может объявлять поля экземпляра.[^jls-8-10][^jls-8-10-1][^jls-8-10-2][^jls-8-10-3]
- **Компактный конструктор** (`Money { ... }`) проверяет или нормализует параметры; поля присваиваются после его тела. Record лишь *поверхностно* неизменяемы: компонент-массив или компонент-список всё ещё может измениться, если конструктор его не копирует.[^jls-8-10-4-2][^record-api]
- **Перечисление** (enum) задаёт фиксированный набор именованных экземпляров. У него могут быть поля, конструкторы (всегда `private`), методы и тела классов констант, и оно получает `values()` и `valueOf(String)`; константы можно сравнивать через `==`.[^jls-8-9][^jls-8-9-1][^jls-8-9-2][^jls-8-9-3]
- **Sealed**-класс или интерфейс перечисляет свои разрешённые прямые подклассы в `permits`; каждый из них должен быть `final`, `sealed` или `non-sealed`. Конструкции `switch`, которая охватывает все разрешённые подтипы, не нужен `default` (сопоставление с образцом в `switch` окончательно вошло в язык в Java 21).[^jls-8-1-1-2][^jls-8-1-6][^jls-14-11-1-1][^jep-441]
- `ordinal()` — это позиция, а не идентификатор: сохранённые порядковые номера ломаются, когда константы переставляют или вставляют новые, а сохранённые имена — когда константу переименовывают. Jakarta Persistence отображает перечисления по порядковому номеру, если не указано иное.[^enum-ordinal][^jls-13-4-26][^jpa-enumerated]
- Добавление константы перечисления или разрешённого подтипа сохраняет двоичную совместимость, но исчерпывающие switch, скомпилированные со старой версией, падают во время выполнения, встретив новое значение, и не компилируются после перекомпиляции. Record не могут быть JPA-сущностями; при десериализации record создаётся через свой канонический конструктор, поэтому его проверки выполняются.[^jls-13-4-26][^jls-13-5-2][^jpa32-entity][^serial-record]

## Junior: три особых вида классов

### Record: классы для простых данных

Объявление record называет класс и перечисляет в заголовке его **компоненты record** (record components); JLS называет record-класс «ограниченной разновидностью класса, которая определяет простой агрегат значений».[^jls-8-10] JEP 395 сделал record окончательной частью языка в JDK 16 и описывает их как «прозрачные носители неизменяемых данных».[^jep-395]

```java title="Payments.java"
public class Payments {
    enum Currency { EUR, USD, JPY }

    record Money(long minorUnits, Currency currency) { }

    public static void main(String[] args) {
        Money a = new Money(1050, Currency.EUR);           // 10.50 EUR in cents
        Money b = new Money(1050, Currency.EUR);
        System.out.println(a);                              // toString()
        System.out.println(a.minorUnits() + " " + a.currency());   // accessors
        System.out.println(a.equals(b) + " " + (a == b));
        System.out.println(a.hashCode() == b.hashCode());
        System.out.println(a.equals(new Money(1050, Currency.USD)));
    }
}
```

Вывод:

```text
Money[minorUnits=1050, currency=EUR]
1050 EUR
true false
true
false
```

Однострочное объявление даёт `Money` всё, что нужно написанному вручную классу-значению:

- **Поле компонента и метод доступа для каждого компонента.** Каждый компонент становится `private final`-полем и `public`-методом с именем компонента и без параметров. Метод доступа называется `minorUnits()`, а не `getMinorUnits()`.[^jls-8-10-1][^jls-8-10-3]
- **Канонический конструктор** с компонентами в качестве параметров, в порядке заголовка, который присваивает каждое поле. Конструктора по умолчанию без аргументов record не получает.[^jls-8-10-4]
- **`equals`, `hashCode` и `toString` по всем компонентам.** `equals` истинен только для экземпляра того же record-класса, все компоненты которого равны; ссылочные компоненты сравниваются их собственным `equals` (два `null` считаются равными), примитивные — методом `compare` класса-обёртки. `toString` содержит имя класса, а также имя и значение каждого компонента.[^jls-8-10-3][^record-equals] Зачем нужны эти три метода, разбирает урок [equals(), hashCode() и toString()](../equals-hashcode-tostring/).

`javap -p` на скомпилированном record (JDK 17) показывает эти члены. Класс наследует `java.lang.Record` и является `final`, и `equals`, `hashCode` и `toString` тоже `final`:[^jls-8-10][^jls-8-10-3]

```text
Compiled from "Payments.java"
final class Payments$Money extends java.lang.Record {
  private final long minorUnits;
  private final Payments$Currency currency;
  Payments$Money(long, Payments$Currency);
  public final java.lang.String toString();
  public final int hashCode();
  public final boolean equals(java.lang.Object);
  public long minorUnits();
  public Payments$Currency currency();
}
```

Канонический конструктор здесь имеет доступ на уровне пакета, потому что у самого record нет модификатора доступа: неявно объявленный канонический конструктор получает модификатор доступа record или доступ на уровне пакета, если у record его нет.[^jls-8-10-4] Record, вложенный в класс, как `Money`, неявно `static`,[^jls-8-10] как объяснял урок [Классы и объекты](../classes-and-objects/) про вложенные классы.

> [!NOTE]
> Суммы в этих примерах — это `long`-количества минимальных единиц (центов), чтобы код был короче. Как реальные системы представляют деньги и округление, разбирает урок [Числа и деньги: BigDecimal и округление](../../03-core-apis/bigdecimal-and-money/).

### Проверка record: компактный конструктор

Record без проверок принимает что угодно: `new Money(1050, null)` компилируется и выполняется. Чтобы отклонять плохие входные данные, объявите **компактный канонический конструктор** (compact canonical constructor): имя record и тело, без списка параметров. Его параметры неявны и носят имена компонентов; после того как тело завершится нормально, каждое поле присваивается из своего параметра.[^jls-8-10-4-2] Тело может переприсвоить параметр, чтобы нормализовать его, но не должно само присваивать поля и не должно содержать `return`.[^jls-8-10-4-2] JEP 395 говорит, что компактная форма позволяет разработчикам «сосредоточиться на проверке и нормализации параметров».[^jep-395]

```java title="Transfers.java"
import java.util.Locale;
import java.util.Objects;

public class Transfers {
    record AccountId(String value) {
        AccountId {                                         // compact canonical constructor
            Objects.requireNonNull(value, "value");
            value = value.strip().toUpperCase(Locale.ROOT); // normalizes the parameter
            if (!value.startsWith("ACC-")) {
                throw new IllegalArgumentException("bad account id: " + value);
            }
        }                                                   // this.value = value; runs here
    }

    record Transfer(AccountId from, AccountId to, long amountMinor) {
        Transfer {
            Objects.requireNonNull(from, "from");
            Objects.requireNonNull(to, "to");
            if (amountMinor <= 0) {
                throw new IllegalArgumentException("amount must be positive: " + amountMinor);
            }
            if (from.equals(to)) {
                throw new IllegalArgumentException("same account: " + from.value());
            }
        }
    }

    public static void main(String[] args) {
        System.out.println(new AccountId("  acc-17 "));
        String[][] attempts = { {"ACC-1", "ACC-2", "500"}, {"ACC-1", "acc-1", "500"},
                                {"ACC-1", "ACC-2", "0"}, {"ACC-1", "CARD-9", "500"} };
        for (String[] a : attempts) {
            try {
                Transfer t = new Transfer(new AccountId(a[0]), new AccountId(a[1]), Long.parseLong(a[2]));
                System.out.println("ok: " + t);
            } catch (IllegalArgumentException e) {
                System.out.println("rejected: " + e.getMessage());
            }
        }
    }
}
```

Вывод:

```text
AccountId[value=ACC-17]
ok: Transfer[from=AccountId[value=ACC-1], to=AccountId[value=ACC-2], amountMinor=500]
rejected: same account: ACC-1
rejected: amount must be positive: 0
rejected: bad account id: CARD-9
```

- **Нормализация видна в `equals`.** `"acc-1"` становится `"ACC-1"` до присваивания поля, поэтому два идентификатора счёта равны и перевод отклоняется. `Locale.ROOT` делает перевод регистра независимым от локали сервера ([Строки и текст](../../01-basics/strings/)).[^jls-8-10-4-2][^string-touppercase]
- **`Objects.requireNonNull(value, "value")`** бросает для `null` исключение `NullPointerException` с этим сообщением.[^objects-requirenonnull]
- **Эта проверка выполняется при любом способе создания record.** У record-класса всегда есть канонический конструктор, а любой другой конструктор должен начинаться с вызова другого конструктора этого record, так что в итоге вызывается канонический (слой Middle).[^jls-8-10-4]

Javadoc класса `Record` называет главные причины объявлять канонический конструктор или метод доступа явно: проверка аргументов конструктора, защитные копии изменяемых компонентов и нормализация групп компонентов.[^record-api]

### Перечисления: фиксированный набор экземпляров

Объявление перечисления задаёт enum-класс — «ограниченную разновидность класса, которая определяет небольшой набор именованных экземпляров класса».[^jls-8-9] Каждая **константа перечисления** (enum constant) — это один экземпляр, доступный как неявно объявленное поле `public static final`; других экземпляров нет, и `new` для enum-класса — ошибка компиляции.[^jls-8-9][^jls-8-9-3]

```java title="Statuses.java"
public class Statuses {
    enum PaymentStatus { PENDING, AUTHORIZED, CAPTURED, DECLINED }

    static boolean isFinal(PaymentStatus s) {
        return switch (s) {                      // covers every constant: no default needed
            case CAPTURED, DECLINED -> true;
            case PENDING, AUTHORIZED -> false;
        };
    }

    public static void main(String[] args) {
        for (PaymentStatus s : PaymentStatus.values()) {
            System.out.println(s.ordinal() + " " + s.name() + " final=" + isFinal(s));
        }
        PaymentStatus parsed = PaymentStatus.valueOf("CAPTURED");
        System.out.println(parsed == PaymentStatus.CAPTURED);
        System.out.println(PaymentStatus.PENDING.compareTo(PaymentStatus.CAPTURED) < 0);
        try {
            PaymentStatus.valueOf("captured");
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

Вывод:

```text
0 PENDING final=false
1 AUTHORIZED final=false
2 CAPTURED final=true
3 DECLINED final=true
true
true
No enum constant Statuses.PaymentStatus.captured
```

| Член | Что делает | Источник |
|------|------------|----------|
| `values()` | Неявный статический метод; возвращает массив всех констант в порядке объявления | [^jls-8-9-3] |
| `valueOf(String)` | Неявный статический метод; возвращает константу ровно с этим именем, иначе бросает `IllegalArgumentException` | [^jls-8-9-3][^enum-valueof] |
| `name()` | Имя константы ровно так, как оно объявлено; `final` | [^enum-name] |
| `toString()` | По умолчанию имя, но перечисление может переопределить его более понятной формой | [^enum-tostring] |
| `ordinal()` | Позиция в объявлении, начиная с 0 | [^enum-ordinal] |
| `compareTo` | Упорядочивает константы по порядку объявления | [^enum-compareto] |
| `equals` | `final`, сравнивает идентичность, поэтому для констант перечисления `==` равнозначен | [^jls-8-9-1] |

`valueOf` строг: имя должно в точности совпадать с константой, включая регистр, а лишние пробельные символы не допускаются.[^enum-valueof] Выражение switch, в котором есть `case` для каждой константы, является исчерпывающим и без `default`;[^jls-14-11-1-1] что происходит с такими switch, когда в перечислении позже появляется новая константа, показано в уроке [Операторы и управление потоком](../../01-basics/operators-and-control-flow/) и в слое Senior.

### Перечисления с полями, конструкторами и методами

Тело перечисления может объявлять поля, методы и конструкторы, как обычный класс.[^jls-8-9-2] Аргументы после имени константы передаются конструктору, когда константа создаётся во время инициализации класса.[^jls-8-9-1] Конструктор перечисления не может быть `public` или `protected`, а конструктор без модификатора доступа является `private`.[^jls-8-9-2]

```java title="Prices.java"
import java.util.Objects;

public class Prices {
    enum Currency {
        EUR("978", 2), USD("840", 2), JPY("392", 0);   // each constant calls the constructor

        private final String numericCode;
        private final int fractionDigits;

        Currency(String numericCode, int fractionDigits) {   // implicitly private
            this.numericCode = numericCode;
            this.fractionDigits = fractionDigits;
        }

        String numericCode() { return numericCode; }
        int fractionDigits() { return fractionDigits; }

        long minorUnitsPerMajor() {
            long factor = 1;
            for (int i = 0; i < fractionDigits; i++) factor *= 10;
            return factor;
        }
    }

    record Price(long minorUnits, Currency currency) {
        Price {
            Objects.requireNonNull(currency, "currency");
            if (minorUnits < 0) throw new IllegalArgumentException("negative price");
        }

        String format() {                                    // an ordinary instance method
            long f = currency.minorUnitsPerMajor();
            String major = String.valueOf(minorUnits / f);
            if (f == 1) return major + " " + currency;
            String minor = String.valueOf(f + minorUnits % f).substring(1);
            return major + "." + minor + " " + currency;
        }
    }

    public static void main(String[] args) {
        System.out.println(new Price(1050, Currency.EUR).format());
        System.out.println(new Price(1050, Currency.JPY).format());
        for (Currency c : Currency.values()) {
            java.util.Currency jdk = java.util.Currency.getInstance(c.name());
            System.out.println(c + " " + c.numericCode() + "/" + c.fractionDigits()
                + " JDK: " + jdk.getNumericCodeAsString() + "/" + jdk.getDefaultFractionDigits());
        }
    }
}
```

Вывод:

```text
10.50 EUR
1050 JPY
EUR 978/2 JDK: 978/2
USD 840/2 JDK: 840/2
JPY 392/0 JDK: 392/0
```

Числовые коды и количество знаков минимальных единиц совпадают с тем, что для тех же валют сообщает `java.util.Currency` из JDK, который определяет валюты по их кодам ISO 4217, — это проверяют последние три строки.[^currency-api] Каждая константа хранит свои данные в `final`-полях, а метод вроде `minorUnitsPerMajor()` работает с этими данными, поэтому код, которому нужно знать, «сколько знаков после запятой у JPY», спрашивает константу, а не пишет `switch`. JLS показывает тот же приём на перечислении `Coin`, константы которого передают конструктору своё значение в центах.[^jls-8-9-2] Record вроде `Price` тоже может объявлять обычные методы экземпляра.[^jls-8-10-3]

### Sealed-классы и интерфейсы

По умолчанию любой класс может расширить класс, не объявленный `final`, и реализовать доступный интерфейс; `final` не допускает подклассов вообще.[^jls-8-1-1-2] Уроки [Наследование и полиморфизм](../inheritance-and-polymorphism/) и [Интерфейсы и абстрактные классы](../interfaces-and-abstract-classes/) оставили этому уроку третий вариант: sealed-класс или sealed-интерфейс (запечатанный) перечисляет свои разрешённые прямые подклассы в предложении `permits`, и никакой другой класс не может его расширить или реализовать.[^jls-8-1-1-2][^jls-8-1-6][^jls-9-1-1-4][^jls-9-1-4] Sealed-классы окончательно вошли в язык (перестали быть preview) в JDK 17.[^jep-409]

Каждый разрешённый подкласс должен указать, как продолжается запечатывание, ровно одним из трёх модификаторов:[^jls-8-1-1-2][^jep-409]

| Модификатор | Значение |
|-------------|----------|
| `final` | Подклассов нет. Record неявно `final`, а перечисления неявно `final` или `sealed`, поэтому и те и другие могут реализовать sealed-интерфейс без модификатора.[^jls-8-1-1-2] |
| `sealed` | Имеет собственный список `permits`.[^jep-409] |
| `non-sealed` | Снова открыт: его может расширить любой класс.[^jls-8-1-1-2] |

```java title="Accounts.java"
public class Accounts {
    sealed interface Account permits Checking, Savings, Business { }

    record Checking(String id) implements Account { }            // a record is implicitly final

    static sealed class Savings implements Account permits FixedTerm { }
    static final class FixedTerm extends Savings { }

    static non-sealed class Business implements Account { }     // open again
    static class Corporate extends Business { }                  // allowed: Business is non-sealed

    public static void main(String[] args) {
        Account[] accounts = { new Checking("CHK-1"), new FixedTerm(), new Corporate() };
        for (Account a : accounts) {
            System.out.println(a.getClass().getSimpleName() + " is an Account: " + (a instanceof Account));
        }
        System.out.println(Account.class.isSealed() + " " + Business.class.isSealed());
    }
}
```

Вывод:

```text
Checking is an Account: true
FixedTerm is an Account: true
Corporate is an Account: true
true false
```

Диаграмма показывает иерархию из этого примера: `Account` разрешает ровно три прямых подтипа, `Savings` — один, а `Business` открыт для любого подкласса.

```mermaid
classDiagram
  class Account {
    <<sealed interface>>
  }
  class Checking {
    <<record>>
  }
  class Savings {
    <<sealed>>
  }
  class FixedTerm {
    <<final>>
  }
  class Business {
    <<non-sealed>>
  }
  class Corporate
  Account <|.. Checking
  Account <|.. Savings
  Account <|.. Business
  Savings <|-- FixedTerm
  Business <|-- Corporate
```

`Class.isSealed()` сообщает, запечатан ли класс или интерфейс, поэтому для `non-sealed`-класса `Business` он возвращает `false`.[^class-issealed] Правила проверяет компилятор; вот сообщения javac 17:

| Что вы написали | Что сообщает javac 17 |
|-----------------|-----------------------|
| `final class Crypto implements Account`, хотя `Account` не перечисляет `Crypto` | `class is not allowed to extend sealed class: Account (as it is not listed in its permits clause)` |
| Разрешённый подкласс без `final`, `sealed` или `non-sealed` | `sealed, non-sealed or final modifiers expected` |
| `non-sealed` у класса без запечатанного супертипа | `non-sealed modifier not allowed here` |
| `permits` у класса, который не объявлен `sealed` | `invalid permits clause` с `(class must be sealed)` |
| Класс в `permits`, который не расширяет и не реализует запечатанный тип | `invalid permits clause` с `(subclass Checking must extend sealed class)` |

Каждой строке соответствует ошибка компиляции в JLS.[^jls-8-1-4][^jls-8-1-5][^jls-8-1-1-2][^jls-8-1-6][^jls-9-1-4]

### Sealed-типы и switch

Sealed-интерфейс, подтипы которого — record, моделирует «одну из этих разновидностей, у каждой свои данные». Начиная с Java 21, `switch` может проверять тип значения, а switch, охватывающий все разрешённые подтипы, является исчерпывающим, поэтому `default` ему не нужен.[^jls-14-11-1-1][^jep-441] В JDK 17 такой `switch` — функциональность в режиме предварительного просмотра (preview, JEP 406): компилируйте его командой `javac --release 17 --enable-preview`, а запускайте через `java --enable-preview`.[^jep-406][^jep-12]

```java title="Checkout.java"
public class Checkout {
    sealed interface PaymentResult permits Approved, Declined, Pending { }
    record Approved(String authCode, long amountMinor) implements PaymentResult { }
    record Declined(String reason) implements PaymentResult { }
    record Pending(String redirectUrl) implements PaymentResult { }

    static String message(PaymentResult result) {
        return switch (result) {                 // exhaustive: no default
            case Approved a -> "paid " + a.amountMinor() + ", auth " + a.authCode();
            case Declined d -> "declined: " + d.reason();
            case Pending p -> "confirm at " + p.redirectUrl();
        };
    }

    public static void main(String[] args) {
        PaymentResult[] results = { new Approved("A-7731", 4_200),
            new Declined("insufficient funds"), new Pending("https://bank.example/3ds") };
        for (PaymentResult r : results) {
            System.out.println(message(r));
        }
    }
}
```

Вывод (JDK 17, `--enable-preview`):

```text
paid 4200, auth A-7731
declined: insufficient funds
confirm at https://bank.example/3ds
```

Удалите строку `case Pending`, и программа перестанет компилироваться: javac сообщит `the switch expression does not cover all possible input values`. В этом и смысл сочетания: когда в `permits` добавляют новую разновидность результата, компилятор перечисляет все switch, которые её ещё не обрабатывают.[^jls-14-11-1-1][^jep-441] Образцы типа (type patterns), образцы record (`case Approved(var code, var amount)`) и охранные условия — тема урока [Сопоставление с образцом](../../03-core-apis/pattern-matching/).

## Middle: ограничения, ловушки и механизм

### Чего не может record

JEP 395 объясняет ограничения одной целью дизайна: состояние record задаёт только заголовок, а его API выводится из этого состояния.[^jep-395] javac 17 сообщает такие ошибки:

| Что вы написали | Что сообщает javac 17 | Правило |
|-----------------|-----------------------|---------|
| `record R(long amount) { private long fee; }` | `field declaration must be static` с `(consider replacing field with record component)` | Никаких полей экземпляра, кроме компонентов[^jls-8-10-2] |
| `record R(long amount) extends Object { }` | `'{' expected` | Нет предложения `extends`; суперкласс всегда `Record`[^jls-8-10] |
| `class S extends R` | `cannot inherit from final R` | Record неявно `final`[^jls-8-10] |
| `abstract record R(...)` | `modifier abstract not allowed here` | Нельзя `abstract`, `sealed` и `non-sealed`[^jls-8-10] |
| `R { this.amount = Math.abs(amount); }` | `cannot assign a value to final variable amount` | Компактный конструктор не должен присваивать поля компонентов[^jls-8-10-4-2] |
| `{ System.out.println("init"); }` в теле | `instance initializers not allowed in records` | Нет инициализаторов экземпляра[^jls-8-10-2] |
| `record R(long hashCode)` | `illegal record component name hashCode` | Компоненты не могут называться `clone`, `finalize`, `getClass`, `hashCode`, `notify`, `notifyAll`, `toString` или `wait`[^jls-8-10-1] |
| `long amount() { return amount; }` | `invalid accessor method in record R` с `(accessor method must be public)` | Явный метод доступа должен быть `public`[^jls-8-10-3] |
| `R(long amount) { ... }` в `record R(long amount, String currency)` | `constructor is not canonical, so its first statement must invoke another constructor of class R` | Другие конструкторы должны начинаться с `this(...)`[^jls-8-10-4] |
| `private R { }` в `public record R` | `invalid canonical constructor in record R` с `(attempting to assign stronger access privileges; was public)` | Канонический конструктор должен давать не меньше доступа, чем record[^jls-8-10-4] |
| Record-член, читающий поле объемлющего объекта | `non-static variable limit cannot be referenced from a static context` | Вложенные record неявно `static`[^jls-8-10] |

Если не считать этих правил и запрета на `native`-методы, record ведёт себя как обычный класс: он может реализовывать интерфейсы, объявлять статические поля и методы, другие конструкторы и методы экземпляра, быть обобщённым и объявляться локально внутри метода.[^jep-395][^jls-8-10-2][^jls-8-10-3] Record также может наследовать методы по умолчанию от своих интерфейсов.[^jls-8-10-3]

```java title="Ledger.java"
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Objects;

public class Ledger {
    enum Currency { EUR, USD }

    record Money(long minorUnits, Currency currency) implements Comparable<Money> {
        static final Money ZERO_EUR = new Money(0, Currency.EUR);     // static fields are allowed

        Money {
            Objects.requireNonNull(currency, "currency");
        }

        Money(long minorUnits) {                                      // non-canonical: must call this(...)
            this(minorUnits, Currency.EUR);
        }

        static Money eur(long minorUnits) { return new Money(minorUnits); }

        Money plus(Money other) {                                     // returns a new record
            if (other.currency != currency) {
                throw new IllegalArgumentException(currency + " + " + other.currency);
            }
            return new Money(minorUnits + other.minorUnits, currency);
        }

        @Override
        public int compareTo(Money other) {
            if (other.currency != currency) throw new IllegalArgumentException("different currencies");
            return Long.compare(minorUnits, other.minorUnits);
        }
    }

    public static void main(String[] args) {
        List<Money> postings = new ArrayList<>(List.of(Money.eur(700), Money.eur(-250), Money.eur(1_000)));
        Money total = Money.ZERO_EUR;
        for (Money m : postings) total = total.plus(m);
        Collections.sort(postings);
        System.out.println(total + " " + postings);
        System.out.println(Money.eur(5).equals(new Money(5, Currency.EUR)));
        try {
            total.plus(new Money(1, Currency.USD));
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

Вывод:

```text
Money[minorUnits=1450, currency=EUR] [Money[minorUnits=-250, currency=EUR], Money[minorUnits=700, currency=EUR], Money[minorUnits=1000, currency=EUR]]
true
EUR + USD
```

`plus` не меняет `this`: поля компонентов `final`, поэтому операция возвращает новый record.[^jls-8-10-3] Явный метод доступа, `equals` или `hashCode` допустимы, но должны сохранять один инвариант: копия record, полученная через его методы доступа и канонический конструктор, `new R(r.c1(), ..., r.cn())`, должна быть равна оригиналу. Поэтому JLS называет метод доступа, который незаметно подправляет значение, «плохим стилем», а компилятор проверить это не может.[^jls-8-10-3][^record-api]

### Поверхностная неизменяемость: массивы и коллекции в record

Javadoc класса `Record` называет record «поверхностно неизменяемым, прозрачным носителем»: поля нельзя переприсвоить, но объект, на который ссылается поле, всё ещё может измениться.[^record-api] Если компонент — массив или изменяемый список, это ломает гарантии, которых люди ждут от record:

```java title="Batches.java"
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class Batches {
    record Batch(String id, long[] amounts, List<String> payees) { }

    public static void main(String[] args) {
        long[] amounts = { 500, 700 };
        List<String> payees = new ArrayList<>(List.of("ACC-1", "ACC-2"));
        Batch batch = new Batch("B-1", amounts, payees);

        amounts[0] = 9_999;                      // the caller still holds the array...
        payees.add("ACC-666");                   // ...and the list
        batch.amounts()[1] = 0;                  // the accessor hands out the same array

        System.out.println(Arrays.toString(batch.amounts()) + " " + batch.payees());
        Batch same = new Batch("B-1", new long[] { 9_999, 0 }, List.of("ACC-1", "ACC-2", "ACC-666"));
        System.out.println(batch.equals(same));  // arrays are compared by identity
        System.out.println(batch.payees().equals(same.payees()));
    }
}
```

Вывод:

```text
[9999, 0] [ACC-1, ACC-2, ACC-666]
false
true
```

- **Record хранит ссылки.** Неявный конструктор присваивает параметр полю, а неявный метод доступа возвращает поле,[^jls-8-10-3][^jls-8-10-4] поэтому вызывающий код и каждый, кто читает `amounts()`, делят с record один и тот же массив.
- **Массивы ломают сгенерированный `equals`.** Он сравнивает ссылочные компоненты их методом `equals`,[^jls-8-10-3] а массив наследует `equals` от `Object`, который сравнивает идентичность ([Массивы](../../01-basics/arrays/)).[^jls-10-7] Два пакета с одинаковыми суммами не равны, и сгенерированные `hashCode` и `toString` тоже не используют содержимое.
- **`List` сравнивается по содержимому, но всё равно общий.** Список изменили через ссылку вызывающего кода уже после того, как record был создан.

Исправление — копировать в конструкторе, а для массивов ещё и при выдаче из метода доступа, как советует Javadoc класса `Record` («выполнять защитное копирование изменяемых компонентов»); компоненту-массиву нужны также собственные `equals`, `hashCode` и `toString`:[^record-api]

```java title="SafeBatches.java"
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class SafeBatches {
    record Batch(String id, long[] amounts, List<String> payees) {
        Batch {
            amounts = amounts.clone();           // copy in
            payees = List.copyOf(payees);        // unmodifiable copy; rejects null elements
        }

        @Override
        public long[] amounts() { return amounts.clone(); }   // copy out

        @Override
        public boolean equals(Object o) {
            return o instanceof Batch b && id.equals(b.id)
                && Arrays.equals(amounts, b.amounts) && payees.equals(b.payees);
        }

        @Override
        public int hashCode() {
            return 31 * (31 * id.hashCode() + Arrays.hashCode(amounts)) + payees.hashCode();
        }

        @Override
        public String toString() {
            return "Batch[id=" + id + ", amounts=" + Arrays.toString(amounts) + ", payees=" + payees + "]";
        }
    }

    public static void main(String[] args) {
        long[] amounts = { 500, 700 };
        List<String> payees = new ArrayList<>(List.of("ACC-1", "ACC-2"));
        Batch batch = new Batch("B-1", amounts, payees);
        amounts[0] = 9_999;
        payees.add("ACC-666");
        batch.amounts()[1] = 0;
        System.out.println(batch);
        System.out.println(batch.equals(new Batch("B-1", new long[] { 500, 700 }, List.of("ACC-1", "ACC-2"))));
        try {
            batch.payees().add("ACC-666");
        } catch (UnsupportedOperationException e) {
            System.out.println("payees cannot be changed");
        }
    }
}
```

Вывод:

```text
Batch[id=B-1, amounts=[500, 700], payees=[ACC-1, ACC-2]]
true
payees cannot be changed
```

`List.copyOf` возвращает немодифицируемый список, который не отражает последующих изменений оригинала; его изменяющие методы бросают `UnsupportedOperationException`, а элементы `null` он отклоняет с `NullPointerException`.[^list-copyof][^list-unmodifiable] Но копирует он только список: если бы сами элементы были изменяемыми, они всё ещё могли бы меняться.[^list-unmodifiable] Как сделать неизменяемым весь граф объектов и когда копии оправдывают свою цену, разбирает урок [Неизменяемые объекты](../immutability/). Часто самое простое исправление — другой тип компонента: `List<Long>`, скопированный через `List.copyOf`, вместо `long[]`.

### Как record устроены в class-файле

Record — это обычный class-файл с дополнительными метаданными. JVMS определяет атрибут `Record`, который помечает класс как record-класс и перечисляет его компоненты,[^jvms-4-7-30] — именно его читают через рефлексию `Class.isRecord()` и `Class.getRecordComponents()`.[^class-isrecord][^class-getrecordcomponents] `javap -v` для `Ledger$Money` (JDK 17) показывает его:

```text
Record:
  long minorUnits;
    descriptor: J

  Ledger$Currency currency;
```

Сгенерированные `toString`, `hashCode` и `equals` — не циклы, написанные javac. `javap -c` показывает, что каждый из них — одна инструкция `invokedynamic` (фрагмент):

```text
  public final java.lang.String toString();
       1: invokedynamic #56,  0             // InvokeDynamic #1:toString:(LLedger$Money;)Ljava/lang/String;
  public final int hashCode();
       1: invokedynamic #60,  0             // InvokeDynamic #1:hashCode:(LLedger$Money;)I
  public final boolean equals(java.lang.Object);
       2: invokedynamic #63,  0             // InvokeDynamic #1:equals:(LLedger$Money;Ljava/lang/Object;)Z
```

Её bootstrap-метод — `java/lang/runtime/ObjectMethods.bootstrap`, а аргументы — record-класс, имена компонентов `minorUnits;currency` и геттеры полей. `ObjectMethods` — набор bootstrap-методов JDK для «реализаций, управляемых состоянием» (state-driven implementations) этих трёх методов, которые компиляторы могут использовать для record-классов.[^objectmethods] Javadoc класса `Record` оставляет точные алгоритмы сгенерированных методов неспецифицированными и подлежащими изменению, поэтому код не должен зависеть от конкретного значения хеша или формата `toString`.[^record-equals][^record-hashcode][^record-tostring]

### Тела классов констант и перечисления, реализующие интерфейсы

У константы перечисления может быть собственное тело класса. Тело объявляет анонимный класс, который является прямым подклассом enum-класса и объявлен `final`. Перечисление, объявляющее `abstract`-метод, должно дать каждой константе тело, которое его реализует.[^jls-8-9-1][^jls-8-9-2] Перечисление может также реализовывать интерфейсы, как любой класс.[^jls-8-9]

```java title="Fees.java"
public class Fees {
    interface FeePolicy {
        long feeMinor(long amountMinor);
    }

    enum CardNetwork implements FeePolicy {
        VISA {
            public long feeMinor(long amountMinor) { return amountMinor * 15 / 1000; }
        },
        MASTERCARD {
            public long feeMinor(long amountMinor) { return amountMinor * 14 / 1000 + 5; }
        },
        LOCAL_DEBIT;                                    // no body: uses the enum's own method

        public long feeMinor(long amountMinor) { return 10; }   // default for constants without a body
    }

    enum Rounding {
        DOWN { long apply(long tenths) { return Math.floorDiv(tenths, 10); } },
        UP   { long apply(long tenths) { return Math.floorDiv(tenths + 9, 10); } };

        abstract long apply(long tenths);               // every constant must implement it
    }

    public static void main(String[] args) {
        for (CardNetwork n : CardNetwork.values()) {
            FeePolicy policy = n;
            System.out.println(n + " fee " + policy.feeMinor(20_000));
        }
        System.out.println(Rounding.UP.apply(41) + " " + Rounding.DOWN.apply(41));
        System.out.println(CardNetwork.VISA.getClass() + " / " + CardNetwork.VISA.getDeclaringClass());
        System.out.println(CardNetwork.LOCAL_DEBIT.getClass());
    }
}
```

Вывод:

```text
VISA fee 300
MASTERCARD fee 285
LOCAL_DEBIT fee 10
5 4
class Fees$CardNetwork$1 / class Fees$CardNetwork
class Fees$CardNetwork
```

- **Абстрактный метод не даёт забыть реализацию.** Если у новой константы `Rounding` нет тела, перечисление не компилируется. По той же причине JLS называет этот приём «гораздо более безопасным, чем оператор switch».[^jls-8-9-2][^jls-8-9-3]
- **`getClass()` у константы с телом — не тип перечисления.** `VISA.getClass()` — это анонимный подкласс `Fees$CardNetwork$1`; `getDeclaringClass()` возвращает enum-класс для каждой константы, и две константы принадлежат одному типу перечисления ровно тогда, когда их `getDeclaringClass()` совпадают.[^enum-getdeclaringclass] Поэтому `constant.getClass() == CardNetwork.class` даёт `false` для `VISA` и `true` для `LOCAL_DEBIT`, а сравнение `getDeclaringClass()` работает для любой константы.
- **Перечисление с телами констант неявно `sealed`.** Enum-класс неявно `final`, если ни у одной константы нет тела; иначе он неявно `sealed`, и его разрешённые подклассы — анонимные классы констант.[^jls-8-9] `javap -v Fees$CardNetwork.class` в JDK 17 показывает атрибут `PermittedSubclasses` со списком `Fees$CardNetwork$1` и `Fees$CardNetwork$2`.

### Синглтоны на перечислениях, поиск и порядок инициализации

У enum-класса нет экземпляров, кроме его констант. Помимо ошибки компиляции для `new`, JLS называет ещё три гарантии: `Enum.clone` объявлен `final` и никогда не клонирует, создание экземпляров через рефлексию запрещено, а сериализация никогда не создаёт дубликатов.[^jls-8-9] Поэтому перечисление с одной константой — синглтон, который нельзя продублировать ни рефлексией, ни десериализацией:

```java title="Singleton.java"
import java.lang.reflect.Constructor;
import java.util.concurrent.atomic.AtomicLong;

public class Singleton {
    enum PaymentIdGenerator {
        INSTANCE;

        private final AtomicLong next = new AtomicLong(1);

        String nextId() { return "PAY-" + next.getAndIncrement(); }
    }

    public static void main(String[] args) throws Exception {
        System.out.println(PaymentIdGenerator.INSTANCE.nextId());
        System.out.println(PaymentIdGenerator.valueOf("INSTANCE").nextId());

        Constructor<?> c = PaymentIdGenerator.class.getDeclaredConstructors()[0];
        c.setAccessible(true);
        try {
            c.newInstance("SECOND", 1);
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

Вывод:

```text
PAY-1
PAY-2
Cannot reflectively create enum objects
```

`Constructor.newInstance` бросает `IllegalArgumentException`, если конструктор принадлежит enum-классу.[^constructor-newinstance]

Чтобы находить константу не по имени, а, например, по числовому коду ISO, нужна таблица поиска. Очевидное место для её заполнения — конструктор — недоступно: конструктор перечисления не должен обращаться к статическому полю перечисления, если это не константная переменная, потому что константы создаются раньше, чем инициализируются остальные статические поля.[^jls-8-9-2][^jls-8-9-3] На `BY_CODE.put(numericCode, this)` в конструкторе javac 17 сообщает `illegal reference to static field from initializer`. Заполнение таблицы в статическом инициализаторе работает, потому что статическая инициализация идёт сверху вниз, а константы идут первыми:[^jls-8-9-2]

```java title="Codes.java"
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

public class Codes {
    enum Currency {
        EUR("978"), USD("840"), JPY("392");

        private static final Map<String, Currency> BY_CODE = new HashMap<>();
        static {                                         // runs after all constants exist
            for (Currency c : values()) BY_CODE.put(c.numericCode, c);
        }

        private final String numericCode;

        Currency(String numericCode) { this.numericCode = numericCode; }

        static Optional<Currency> fromNumericCode(String code) {
            return Optional.ofNullable(BY_CODE.get(code));
        }
    }

    public static void main(String[] args) {
        System.out.println(Currency.fromNumericCode("392"));
        System.out.println(Currency.fromNumericCode("999"));
    }
}
```

Вывод:

```text
Optional[JPY]
Optional.empty
```

`values()` возвращает массив, а массив может изменить тот, кто его получил.[^jls-8-9-3] В JDK 17 `javap -c` показывает, что javac компилирует `values()` в `clone()` закрытого массива `$VALUES`, поэтому каждый вызов создаёт новый массив:

```text
  public static Fees$CardNetwork[] values();
    Code:
       0: getstatic     #13                 // Field $VALUES:[LFees$CardNetwork;
       3: invokevirtual #17                 // Method "[LFees$CardNetwork;".clone:()Ljava/lang/Object;
```

### ordinal(), EnumMap и EnumSet

`ordinal()` возвращает позицию константы в объявлении. Его Javadoc говорит, что большинству программистов этот метод «не понадобится»; он «предназначен для сложных структур данных на основе перечислений, таких как `EnumSet` и `EnumMap`».[^enum-ordinal] Позиция меняется всякий раз, когда кто-то вставляет или переставляет константы, а перестановка разрешена: она не нарушает двоичную совместимость.[^jls-13-4-26]

```java title="Ordinals.java"
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;

public class Ordinals {
    enum StatusV1 { PENDING, AUTHORIZED, CAPTURED }
    enum StatusV2 { PENDING, REVIEW, AUTHORIZED, CAPTURED }   // release 2 inserts REVIEW

    public static void main(String[] args) {
        int storedOrdinal = StatusV1.AUTHORIZED.ordinal();     // written by release 1
        String storedName = StatusV1.AUTHORIZED.name();
        System.out.println("stored: " + storedOrdinal + " / " + storedName);
        System.out.println("release 2 reads ordinal: " + StatusV2.values()[storedOrdinal]);
        System.out.println("release 2 reads name:    " + StatusV2.valueOf(storedName));

        Map<StatusV2, Integer> counts = new EnumMap<>(StatusV2.class);
        for (StatusV2 s : List.of(StatusV2.CAPTURED, StatusV2.PENDING, StatusV2.CAPTURED)) {
            counts.merge(s, 1, Integer::sum);
        }
        EnumSet<StatusV2> open = EnumSet.range(StatusV2.PENDING, StatusV2.AUTHORIZED);
        System.out.println(counts + " " + open);
    }
}
```

Вывод:

```text
stored: 1 / AUTHORIZED
release 2 reads ordinal: REVIEW
release 2 reads name:    AUTHORIZED
{PENDING=1, CAPTURED=2} [PENDING, REVIEW, AUTHORIZED]
```

Два перечисления изображают одно перечисление в двух релизах. Платёж, сохранённый релизом 1 как порядковый номер `1`, релиз 2 читает как `REVIEW`: никакого исключения, просто неверные данные. Сохранённое имя по-прежнему находит `AUTHORIZED`. То же касается всего, что использует порядковые номера как идентификаторы: столбцов в базе данных, индексов массивов, которые живут дольше одной версии, сообщений.

Внутри одной работающей программы порядковые номера не меняются, и Javadoc метода `ordinal()` называет две коллекции, построенные на этом.[^enum-ordinal] `EnumMap` — отображение для ключей одного типа перечисления, внутри представленное массивом и упорядоченное по порядку объявления; `EnumSet` — множество констант одного типа перечисления, представленное битовым вектором, которое его Javadoc предлагает как типобезопасную замену `int`-«битовых флагов».[^enummap][^enumset] Javadoc класса `Enum` указывает на них для ключей-перечислений и множеств перечислений.[^enum-api] Как выбрать отображение или множество, разбирает урок [Коллекции](../../03-core-apis/collections/).

### Sealed-иерархии для закрытого набора вариантов

JLS описывает назначение `sealed`: явный и исчерпывающий контроль над прямыми подклассами «полезен, когда иерархия классов используется для моделирования разновидностей значений в предметной области, а не как механизм наследования и повторного использования кода».[^jls-8-1-1-2] JEP 409 противопоставляет два инструмента: перечисление моделирует класс с «фиксированным числом экземпляров», sealed-иерархия — «фиксированный набор разновидностей значений».[^jep-409] Если следовать этому различию:

| Что использовать | Когда | Пример |
|------------------|-------|--------|
| Перечисление | Значения — фиксированный список, и каждое значение — один экземпляр с одинаковыми полями | `PaymentStatus`, `Currency`, `CardNetwork` |
| Sealed-интерфейс из record | Каждый вариант несёт свои данные, и экземпляров каждого много | `PaymentResult = Approved(authCode, amount) \| Declined(reason) \| Pending(redirectUrl)` |
| Открытый интерфейс или класс | Другие команды или плагины должны иметь возможность добавлять реализации | порт `PaymentGateway` с адаптером на каждого провайдера ([Интерфейсы и абстрактные классы](../interfaces-and-abstract-classes/)) |

JEP 409 отмечает, что сочетание record и sealed-типов иногда называют алгебраическими типами данных: record — это типы-произведения, sealed-классы — типы-суммы.[^jep-409]

Немного механики, которая важна в реальном коде:

- **Где могут находиться разрешённые подклассы.** В именованном модуле — в том же модуле, что и sealed-класс; в безымянном модуле (обычный class path) — в том же пакете.[^jls-8-1-6][^jls-9-1-4] Если sealed-класс и его подклассы находятся в одном исходном файле, `permits` можно опустить, и javac выведет список сам; анонимные и локальные классы никогда не могут быть разрешёнными подклассами.[^jls-8-1-6][^jep-409]
- **JVM тоже обеспечивает запечатанность.** У sealed-класса или интерфейса нет флага `ACC_SEALED`; его class-файл несёт атрибут `PermittedSubclasses`.[^jvms-4-7-31][^jep-409] Когда JVM загружает класс, у суперкласса или суперинтерфейса которого есть этот атрибут, класс должен быть в нём перечислен, находиться в том же модуле времени выполнения и, если он не `public`, в том же пакете времени выполнения, иначе загрузка бросает `IncompatibleClassChangeError`.[^jvms-5-3-5]
- **Рефлексия** видит список через `Class.getPermittedSubclasses()`, порядок элементов которого не специфицирован.[^class-getpermittedsubclasses]

Класс, скомпилированный, когда `PaymentResult` был открытым интерфейсом, не загружается, после того как `PaymentResult` запечатан без него (JDK 17, классы скомпилированы раздельно; первая строка трассировки стека):

```text
Exception in thread "main" java.lang.IncompatibleClassChangeError: class Refunded cannot implement sealed interface PaymentResult
```

JLS говорит то же: если свободно расширяемый класс или интерфейс сделать sealed, то при загрузке уже существующего подкласса, который не разрешён, бросается `IncompatibleClassChangeError`, и «такое изменение не рекомендуется для широко распространяемых классов».[^jls-13-4-2-1][^jls-13-5-2]

## Senior: records, enums и sealed-типы в продакшене

### Хранение перечислений: порядковый номер, имя или стабильный код

Перечисление, которое попадает в базу данных, сообщение или файл, хранится в каком-то виде: как порядковый номер, как имя или как выбранный вами код. Каждый вариант ломается от своего изменения.

| Что хранится | Ломается, когда | Как проявляется |
|--------------|-----------------|-----------------|
| `ordinal()` | Константу вставляют перед другими, переставляют или удаляют | Незаметно: старые строки читаются как другая константа (пример `Ordinals`) |
| `name()` | Константу переименовывают или удаляют | Громко: `valueOf` бросает `IllegalArgumentException` для старого имени[^enum-valueof] |
| Явное поле с кодом | Меняют код константы | Только если вы его меняете; Java-имя и порядок можно менять свободно |

Вставка или перестановка констант не ломает старые *двоичные файлы*, а удаление константы JLS называет «не рекомендуемым для широко распространяемых enum-классов».[^jls-13-4-26] Ни одно из этих правил не защищает сохранённые *данные*. Javadoc метода `name()` говорит, что он предназначен для ситуаций, «где корректность зависит от получения точного имени, которое не будет меняться от релиза к релизу»;[^enum-name] если хранить имена, каждое переименование становится миграцией данных ([Миграции базы данных](../../06-databases/migrations/)).

**Jakarta Persistence по умолчанию использует порядковые номера.** У аннотации `@Enumerated` значение `value` по умолчанию — `EnumType.ORDINAL`, и поле без `@Enumerated` и без конвертера тоже отображается как `ORDINAL` (версия 3.2 добавляет исключение для перечислений с полем `@EnumeratedValue`).[^jpa-enumerated] С `@Enumerated(EnumType.STRING)` провайдер хранит `name()`.[^jpa-enumerated] Для кода, который переживает переименования, Jakarta Persistence 3.2 добавляет `@EnumeratedValue`: она помечает `final`-поле перечисления как источник значения столбца, которое должно быть разным для каждой константы и не `null`.[^jpa-enumeratedvalue] В более ранних версиях, например 3.1, то же отображение вручную делает конвертер атрибута (attribute converter).[^jpa31-converter]

```java title="StoredStatus.java"
import java.util.Optional;

public class StoredStatus {
    enum PaymentStatus {
        PENDING("P"), AUTHORIZED("A"), SETTLED("C");     // CAPTURED was renamed; its code stayed "C"

        private final String code;

        PaymentStatus(String code) { this.code = code; }

        String code() { return code; }

        static Optional<PaymentStatus> fromCode(String code) {
            for (PaymentStatus s : values()) {
                if (s.code.equals(code)) return Optional.of(s);
            }
            return Optional.empty();
        }
    }

    public static void main(String[] args) {
        String[][] rows = { {"CAPTURED", "C"}, {"PENDING", "P"}, {"REFUNDED", "R"} };  // name, code
        for (String[] row : rows) {
            String byName;
            try {
                byName = PaymentStatus.valueOf(row[0]).toString();
            } catch (IllegalArgumentException e) {
                byName = "IllegalArgumentException";
            }
            System.out.println(row[0] + ": by name " + byName + ", by code " + PaymentStatus.fromCode(row[1]));
        }
    }
}
```

Вывод:

```text
CAPTURED: by name IllegalArgumentException, by code Optional[SETTLED]
PENDING: by name PENDING, by code Optional[PENDING]
REFUNDED: by name IllegalArgumentException, by code Optional.empty
```

Переименованная константа по-прежнему находится по коду. Последняя строка — статус, записанный более новым релизом, — показывает другой вопрос, на который нужно ответить: что делает читатель со значением, которого не знает. `valueOf` не оставляет выбора; `Optional.empty()` позволяет вызывающему коду решить, отклонить ли строку, отложить её на разбор или отобразить в явную константу `UNKNOWN`.

Java-сериализация делает этот выбор за вас: константа перечисления сериализуется только своим именем и десериализуется через `Enum.valueOf`; значения полей не записываются, а процесс нельзя настроить (`readObject`, `readResolve` и `serialVersionUID`, объявленные в перечислениях, игнорируются).[^serial-enum] Поэтому переименованную константу нельзя прочитать из старых сериализованных данных.

### Разбор перечислений из недоверенного ввода

`valueOf` — парсер с острыми углами, если строка приходит из запроса, CSV-файла или API партнёра:

```java title="Parse.java"
import java.util.Locale;
import java.util.Optional;

public class Parse {
    enum PaymentStatus { PENDING, AUTHORIZED, CAPTURED }

    static String naive(String input) {
        try {
            return "ok " + PaymentStatus.valueOf(input.toUpperCase());   // default locale
        } catch (RuntimeException e) {
            return e.getClass().getSimpleName() + ": " + e.getMessage();
        }
    }

    static Optional<PaymentStatus> parse(String input) {
        if (input == null) return Optional.empty();
        String key = input.strip().toUpperCase(Locale.ROOT);
        for (PaymentStatus s : PaymentStatus.values()) {
            if (s.name().equals(key)) return Optional.of(s);
        }
        return Optional.empty();
    }

    public static void main(String[] args) {
        System.out.println(naive("captured"));
        System.out.println(naive("captured "));
        Locale.setDefault(Locale.forLanguageTag("tr-TR"));          // a server with a Turkish locale
        System.out.println(naive("pending"));
        System.out.println(parse("pending") + " " + parse(" Captured ") + " " + parse("refunded"));
    }
}
```

Вывод (запуск с `-Dfile.encoding=UTF-8 -Dsun.stdout.encoding=UTF-8`, чтобы консоль показала `İ`):

```text
ok CAPTURED
IllegalArgumentException: No enum constant Parse.PaymentStatus.CAPTURED 
IllegalArgumentException: No enum constant Parse.PaymentStatus.PENDİNG
Optional[PENDING] Optional[CAPTURED] Optional.empty
```

- **Непроверяемое исключение на плохой ввод.** `valueOf` бросает `IllegalArgumentException` для неизвестного имени и `NullPointerException` для `null`.[^enum-valueof] Код, который его не перехватывает, превращает опечатку клиента в неожиданное исключение вместо ошибки валидации.
- **Без обрезки пробелов.** Лишние пробельные символы не допускаются, поэтому `"captured "` не подходит.[^enum-valueof]
- **Перевод регистра зависит от локали.** `toUpperCase()` без аргумента использует локаль по умолчанию, а в турецкой локали заглавная форма `i` — `İ` (U+0130), поэтому `"pending"` превращается в `"PENDİNG"` и ни с чем не совпадает. Javadoc рекомендует для строк, не зависящих от локали, `toUpperCase(Locale.ROOT)`.[^string-touppercase] Ошибка проявляется только там, где в локали по умолчанию есть такие правила регистра, в этом примере в турецкой, поэтому она может пройти все тесты на ноутбуке разработчика ([Строки и текст](../../01-basics/strings/)).
- **Ввод попадает в сообщение.** Сообщение исключения содержит отклонённый ввод, поэтому код, который его логирует или возвращает клиенту, повторяет недоверенный текст.

`parse` сводит все четыре случая к одному решению для вызывающего кода: нормализовать с `Locale.ROOT`, сравнить с известными именами (или кодами) и вернуть пустой результат для всего остального.

### Развитие перечислений и sealed-иерархий

И перечисление, и sealed-иерархия — закрытые списки, поэтому код, который делает по ним switch, может быть исчерпывающим. Внутри одной кодовой базы это полезно, а как только список становится частью опубликованного API, это вопрос совместимости.

Что JLS говорит о расширении списка:

- **Добавление константы или разрешённого подтипа сохраняет двоичную совместимость.** Старые class-файлы по-прежнему загружаются и связываются.[^jls-13-4-26][^jls-13-4-2-1][^jls-13-5-2]
- **Исчерпывающие switch, скомпилированные раньше, падают, встретив новое значение.** JLS называет это «несовместимым при миграции» изменением: ни одна метка не подходит, и в Java 21 switch бросает `MatchException`.[^jls-13-4-2-1][^jls-15-28-2] Для выражений switch по перечислению Java 17 вместо этого бросает `IncompatibleClassChangeError`; JEP 441 заменил его на `MatchException` в Java 21.[^jls17-15-28-2][^jep-441] Запуск на JDK 17 показан в уроке [Операторы и управление потоком](../../01-basics/operators-and-control-flow/).
- **Перекомпиляция превращает ошибку времени выполнения в ошибку компиляции** в каждом switch без ветки, совпадающей со всем (match-all), как в примере `Checkout`.[^jls-14-11-1-1]
- **Удаление разрешённого подтипа** приводит к тому, что удалённый класс не загружается с `IncompatibleClassChangeError`, а удаление константы перечисления удаляет её поле `public static`.[^jls-13-4-2-1][^jls-13-4-26]

<!-- snippet -->
```java
// payments-api 1.x, published to five consuming services
public sealed interface PaymentResult permits Approved, Declined, Pending { }

// payments-api 2.0 adds a kind of result
public sealed interface PaymentResult permits Approved, Declined, Pending, PartiallyApproved { }

// a consumer compiled against 1.x, running with 2.0:
String text = switch (result) {
    case Approved a -> "paid";
    case Declined d -> "declined";
    case Pending p -> "pending";
};  // a PartiallyApproved result: MatchException on Java 21; recompiling against 2.0: compile error
```

Хорошо это или плохо, зависит от того, кому принадлежит switch:

- **Внутри одного сервиса или одной команды** ошибка компиляции — именно то, что нужно. JEP 441 доказывает, что исчерпывающий switch без ветки match-all лучше, чем с ней: с такой веткой «мы обнаружим новое значение константы, только если оно появится во время выполнения», а без неё «мы узнаем об этом изменении при следующей перекомпиляции класса, содержащего switch».[^jep-441]
- **В опубликованном API** добавление разрешённого подтипа сохраняет двоичную совместимость, но затрагивает каждого потребителя, который делает исчерпывающий switch: его сборка ломается, пока он не обработает новый подтип, а его не пересобранные двоичные файлы могут бросить `MatchException`.[^jls-13-5-2][^jls-14-11-1-1] Для таких потребителей изменение действует как ломающее, поэтому требует такого же объявления и согласования. Потребитель, который добавляет `default`, чтобы остаться совместимым, отказывается от проверки компилятором, ради которой и вводился sealed-тип.[^jep-441]
- **Запасной выход.** Разрешённый подтип, который сам объявлен `non-sealed`, может позже получить подклассы; JEP 409 указывает, что switch, проверяющий его, «остаётся исчерпывающим», ведь каждый экземпляр подкласса является и экземпляром этого подтипа.[^jep-409] API может разрешить `Approved | Declined | Pending | Other`, где `Other` — `non-sealed`-интерфейс, и добавлять новые разновидности под `Other`; потребители тогда обрабатывают `Other` обобщённо.

То же рассуждение относится к сообщениям, например в JSON: перечисление или sealed-тип в коде производителя не мешает старому потребителю получить значение, которого он не знает. Читатель, который отображает неизвестные значения в явный случай «неизвестно», как `fromCode` выше, продолжает работать; тот, что вызывает `valueOf`, падает ([Контракты API: OpenAPI и версионирование](../../07-spring/api-contracts/)).

### Record, DTO и JPA-сущности

Record задуманы для простых агрегатов данных, чей API выводится из их состояния,[^jep-395] что в сервисе означает DTO запросов и ответов, проекции запросов, объекты-значения вроде `Money`, ключи и события. JPA-сущностями они не бывают:

- **Jakarta Persistence 3.2 прямо запрещает это**: «перечисление, record или интерфейс не может быть назначен сущностью».[^jpa32-entity]
- **Правила для сущностей исключают record и в более старых версиях.** Класс сущности должен иметь `public`- или `protected`-конструктор без аргументов и не должен быть `final`, а его персистентные переменные экземпляра не должны быть `final` (3.1 и 3.2).[^jpa31-entity][^jpa32-entity] Record объявлен `final`, его поля компонентов `final`, и неявного конструктора без аргументов он не получает: его канонический конструктор принимает компоненты.[^jls-8-10][^jls-8-10-3][^jls-8-10-4]
- **Record могут быть встраиваемыми классами (embeddable) и составными ключами начиная с Jakarta Persistence 3.2**: встраиваемый класс «может быть любым типом Java record», как и класс первичного ключа, причём без конструктора без аргументов.[^jpa32-embeddable][^jpa32-pk][^jpa32-history]

Глубинное различие — идентичность: сущность остаётся той же сущностью, пока меняются её поля, поэтому уроку [equals(), hashCode() и toString()](../equals-hashcode-tostring/) понадобились особые правила для сущностей; record равен любому record с теми же компонентами.[^jls-8-10-3] Сервис может держать сущность для таблицы и record для того, что входит и выходит, с отображением между ними ([JPA и Hibernate](../../06-databases/jpa-and-hibernate/)).

Три предосторожности для record, которые покидают сервис:

- **Сгенерированный `toString` печатает каждый компонент** по имени.[^jls-8-10-3] Record, который хранит номер карты или токен доступа, записывает его в каждую строку журнала, где печатается record; переопределите `toString`, как показано в уроке [equals(), hashCode() и toString()](../equals-hashcode-tostring/).
- **Не храните и не разбирайте то, что не специфицировано.** Формат `toString` «не следует разбирать», а сгенерированный хеш-код «не обязан оставаться одинаковым от одного запуска приложения к другому».[^record-tostring][^record-hashcode] Для всего, что хранится или передаётся, используйте явные форматы (JSON, код).
- **Изменение компонентов — ломающее изменение.** Добавление, удаление, переименование или перестановка компонентов меняет канонический конструктор и методы доступа, и JLS говорит, что такие изменения «могут нарушить совместимость с уже существующими двоичными файлами».[^jls-13-4-27] Record в общей библиотеке — часть её API.

### Сериализация record

Java-сериализация обращается с record иначе, чем с обычными классами, и это различие — свойство безопасности. Обычный `Serializable`-объект десериализуется без вызова его конструктора: поля восстанавливаются из потока, и «инициализаторы полей и конструкторы не выполняются».[^serial-input] Secure Coding Guidelines от Oracle делают из этого вывод: десериализация создаёт экземпляр «без вызова какого-либо конструктора этого класса», поэтому её следует проектировать так, чтобы она вела себя как обычное создание объекта.[^secure-coding] Record десериализуется так: читаются значения компонентов, а затем с ними вызывается его **канонический конструктор**; если конструктор бросает исключение, десериализация бросает `InvalidObjectException` с этим исключением в качестве причины.[^serial-record][^serial-input][^jls-8-10]

Программа сериализует лимит в 123 456 789 центов, меняет эти 8 байт в потоке на −1 (подделанное сообщение) и читает его обратно: один раз для обычного класса и один раз для record с той же проверкой:

```java title="Wire.java"
import java.io.*;
import java.nio.ByteBuffer;

public class Wire {
    record Limit(long maxMinor) implements Serializable {
        Limit {
            if (maxMinor < 0) throw new IllegalArgumentException("negative limit: " + maxMinor);
        }
    }

    static final class LimitClass implements Serializable {        // same check, ordinary class
        private final long maxMinor;
        LimitClass(long maxMinor) {
            if (maxMinor < 0) throw new IllegalArgumentException("negative limit: " + maxMinor);
            this.maxMinor = maxMinor;
        }
        public String toString() { return "LimitClass[maxMinor=" + maxMinor + "]"; }
    }

    // Serializes obj and replaces the 8 bytes of the long 123456789 with -1: a tampered message.
    static byte[] tampered(Object obj) throws IOException {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        try (ObjectOutputStream out = new ObjectOutputStream(bytes)) { out.writeObject(obj); }
        byte[] b = bytes.toByteArray();
        for (int i = 0; i + 8 <= b.length; i++) {
            if (ByteBuffer.wrap(b, i, 8).getLong() == 123_456_789L) {
                ByteBuffer.wrap(b, i, 8).putLong(-1L);
            }
        }
        return b;
    }

    static void read(byte[] b) {
        try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(b))) {
            System.out.println("read " + in.readObject());
        } catch (Exception e) {
            System.out.println(e.getClass().getName() + ": " + e.getMessage());
        }
    }

    public static void main(String[] args) throws IOException {
        read(tampered(new LimitClass(123_456_789L)));
        read(tampered(new Limit(123_456_789L)));
    }
}
```

Вывод:

```text
read LimitClass[maxMinor=-1]
java.io.InvalidObjectException: negative limit: -1
```

Обычный класс принял состояние, которое его конструктор запрещает; record — нет. Остальные правила для record следуют из того же замысла:[^serial-record][^jep-395]

- `writeObject`, `readObject`, `readObjectNoData`, `writeExternal` и `readExternal`, объявленные в record, игнорируются; `writeReplace` и `readResolve` по-прежнему работают.[^serial-record]
- Сериализованная форма — это значения компонентов, которые при чтении сопоставляются с компонентами по имени; компоненты, которых нет в потоке, получают значение по умолчанию для своего типа, а поля потока, не совпавшие ни с одним компонентом, отбрасываются.[^serial-input]
- `serialVersionUID` у record равен `0L`, если не объявлен, и совпадение значений `serialVersionUID` не требуется.[^serial-record]
- Цикл, в котором record ссылается на себя через свои компоненты, не сохраняется, потому что компоненты читаются до того, как record существует.[^serial-record]

Так что record может получить новый компонент, не ломая старые потоки (новый компонент придёт как `0`, `false` или `null`, а компактный конструктор решит, допустимо ли это), тогда как переименование компонента незаметно теряет его старые значения. Record не делают Java-сериализацию безопасной в целом: Secure Coding Guidelines от Oracle говорят, что «десериализация недоверенных данных опасна по своей сути, и её следует избегать».[^secure-coding] Где это важно в платёжной системе, разбирает урок [Безопасность и соответствие требованиям](../../11-fintech/security-and-compliance/).

## Частые ошибки и заблуждения

- **«Record неизменяем».** Он *поверхностно* неизменяем: его поля `final`, но массив или изменяемая коллекция в компоненте всё ещё могут меняться. Копируйте их в компактном конструкторе (а массивы — ещё и в методе доступа).[^record-api][^jls-8-10-3]
- **«У record есть геттеры вроде `getAmount()`».** Метод доступа носит имя компонента: `amount()`.[^jls-8-10-3]
- **«В компактном конструкторе я присваиваю `this.amount = amount`».** Это ошибка компиляции; поля присваиваются автоматически после тела, из (возможно, переприсвоенных) параметров.[^jls-8-10-4-2]
- **«Record с компонентом-массивом сравнивает массивы по содержимому».** Сгенерированный `equals` вызывает `equals` массива, который сравнивает идентичность.[^jls-8-10-3]
- **«У record не может быть методов, статических полей или интерфейсов».** Всё это у него может быть; у него не может быть полей экземпляра сверх компонентов, предложения `extends` и инициализаторов экземпляра.[^jep-395][^jls-8-10-2]
- **«Константы перечисления надо сравнивать через `equals`».** `Enum.equals` объявлен `final` и сравнивает идентичность, поэтому JLS разрешает использовать вместо него `==`.[^jls-8-9-1]
- **«`valueOf` игнорирует регистр и пробелы».** Ему нужно точное имя константы, иначе он бросает `IllegalArgumentException`, а для `null` — `NullPointerException`.[^enum-valueof]
- **«`ordinal()` — стабильный идентификатор для базы данных».** Это позиция: вставка или перестановка констант меняет её без всякой ошибки.[^enum-ordinal][^jls-13-4-26]
- **«`toString()` перечисления всегда возвращает его имя».** Это только поведение по умолчанию; если нужно объявленное имя, используйте `name()`.[^enum-name][^enum-tostring]
- **«`getClass()` константы перечисления — это enum-класс».** Не для константы с телом класса; enum-класс возвращает `getDeclaringClass()`.[^enum-getdeclaringclass]
- **«`sealed` — это просто управление доступом».** Sealed-тип может быть `public` и использоваться где угодно; `sealed` ограничивает только то, кто его расширяет или реализует, и позволяет компилятору проверять switch на исчерпывающий охват.[^jep-409][^jls-14-11-1-1]
- **«Разрешённые подклассы могут находиться где угодно».** Они должны быть в том же модуле, а если код в безымянном модуле — в том же пакете.[^jls-8-1-6]
- **«Разрешённому подклассу не нужен модификатор».** Каждый разрешённый подкласс должен быть `final`, `sealed` или `non-sealed`; record и перечисления неявно `final` (или `sealed`).[^jls-8-1-1-2]
- **«Ветка `default` делает switch по sealed-типу безопаснее».** Она скрывает ошибку компиляции, которая указала бы на необработанный новый подтип; JEP 441 называет ветку match-all в такой ситуации «вредной» (pernicious).[^jep-441]
- **«Добавление разрешённого подкласса ломает старые class-файлы».** Двоичная совместимость сохраняется; только исчерпывающие switch падают во время выполнения, встретив новый подтип.[^jls-13-4-2-1]
- **«Record может быть JPA-сущностью, если добавить аннотации».** Jakarta Persistence 3.2 запрещает record в роли сущностей, а правила для сущностей (класс и поля не `final`, конструктор без аргументов) исключают их в любом случае.[^jpa32-entity][^jpa31-entity]
- **«Десериализация обходит конструктор record, как и у других классов».** Record десериализуются через канонический конструктор, поэтому его проверки выполняются.[^serial-record]

## На собеседовании

### Junior

- Что генерирует компилятор для `record Money(long amount, String currency)`?
- Как проверить компоненты record? Что такое компактный конструктор?
- Что возвращают `values()`, `valueOf()`, `name()` и `ordinal()`? Что сделает `valueOf("captured")` для константы `CAPTURED`?
- Могут ли у перечисления быть поля, конструктор и методы? Может ли его конструктор быть `public`?
- Что означают `sealed`, `permits`, `final` и `non-sealed`? Почему разрешённый подкласс обязан иметь один из этих модификаторов?

### Middle

- У record есть компонент `List` или `byte[]`. Неизменяем ли такой record? Что бы вы изменили?
- Чего не может быть у record из того, что может быть у обычного класса? Может ли record реализовать интерфейс или расширить класс?
- Когда вы используете перечисление, а когда sealed-интерфейс из record? Приведите пример из платежей.
- Почему не стоит хранить `ordinal()`? Для чего нужны `EnumMap` и `EnumSet`?
- Как реализовать синглтон через перечисление и почему его труднее сломать, чем класс с закрытым конструктором?
- Как `switch` по sealed-интерфейсу становится исчерпывающим и что произойдёт, если добавить `default`?

### Senior

- В релизе константу перечисления `CAPTURED` переименовали в `SETTLED`, и с тех пор часть платежей не загружается из базы данных. Что произошло и как хранить перечисления, чтобы это не повторилось?
- Перечисление статусов отображается через JPA без `@Enumerated`. Кто-то вставляет новую константу в середину. Что случится с существующими строками?
- Ваша команда публикует библиотеку с `sealed interface PaymentResult`. Продукту нужна новая разновидность результата. Что это сделает с пятью сервисами, которые её используют, и как бы вы это выпустили?
- Использовали бы вы record как JPA-сущности? Как DTO? Как встраиваемые классы? Почему?
- Чем Java-сериализация record отличается от сериализации обычного класса и почему это важно для проверок?

## Проверьте себя

### Junior

- [ ] Я могу объявить record, пользоваться его методами доступа и сказать, какие члены генерирует компилятор
- [ ] Я могу написать компактный конструктор, который отклоняет или нормализует плохой ввод
- [ ] Я могу объявить перечисление с полями, конструктором и методами и пользоваться `values()`, `valueOf()`, `name()`, `ordinal()` и `switch` по нему
- [ ] Я могу объявить sealed-интерфейс или sealed-класс с `permits` и дать каждому разрешённому подклассу правильный модификатор

### Middle

- [ ] Я могу перечислить, что record не может объявлять, и исправить типичные ошибки компиляции
- [ ] Я могу защитить record с компонентами-массивами или коллекциями копиями в конструкторе и методе доступа
- [ ] Я могу использовать тела классов констант, перечисления, реализующие интерфейсы, синглтон на перечислении и `EnumMap`/`EnumSet`
- [ ] Я могу объяснить, почему `ordinal()` нельзя использовать как сохраняемый идентификатор
- [ ] Я могу смоделировать варианты как sealed-интерфейс из record, написать исчерпывающий `switch` и объяснить, как JVM обеспечивает `permits`

### Senior

- [ ] Я могу выбрать между порядковым номером, именем и явным кодом для хранения перечисления и соответственно настроить JPA
- [ ] Я могу разбирать перечисления из недоверенного ввода без утечки исключений и ошибок локали
- [ ] Я могу предсказать, что добавление константы перечисления или разрешённого подтипа сделает с перекомпилированными и со старыми потребителями, и спланировать релиз
- [ ] Я могу объяснить, где место record рядом с JPA-сущностями и чем сериализация record отличается от обычной

## Что почитать дальше

- [The Java Language Specification, §8.9 Enum Classes and §8.10 Record Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.9): полные правила с примерами.
- [JEP 395: Records](https://openjdk.org/jeps/395) и [JEP 409: Sealed Classes](https://openjdk.org/jeps/409): обоснование дизайна обеих возможностей.
- [JEP 441: Pattern Matching for switch](https://openjdk.org/jeps/441): исчерпывающий охват, sealed-типы и почему ветка match-all может навредить.
- [The Java Language Specification, Chapter 13: Binary Compatibility](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.2): что изменения sealed-классов, перечислений и record делают со старыми двоичными файлами.
- [Java Object Serialization Specification, §1.12–1.13](https://docs.oracle.com/en/java/javase/21/docs/specs/serialization/serial-arch.html#serialization-of-enum-constants): как сериализуются перечисления и record.

[^jls-8-1-1-2]: [Java Language Specification, Java SE 21, §8.1.1.2 `sealed`, `non-sealed`, and `final` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.2)
[^jls-8-1-4]: [Java Language Specification, Java SE 21, §8.1.4 Superclasses and Subclasses](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.4)
[^jls-8-1-5]: [Java Language Specification, Java SE 21, §8.1.5 Superinterfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.5)
[^jls-8-1-6]: [Java Language Specification, Java SE 21, §8.1.6 Permitted Direct Subclasses](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.6)
[^jls-8-9]: [Java Language Specification, Java SE 21, §8.9 Enum Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.9)
[^jls-8-9-1]: [Java Language Specification, Java SE 21, §8.9.1 Enum Constants](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.9.1)
[^jls-8-9-2]: [Java Language Specification, Java SE 21, §8.9.2 Enum Body Declarations (with Examples 8.9.2-1 and 8.9.2-2)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.9.2)
[^jls-8-9-3]: [Java Language Specification, Java SE 21, §8.9.3 Enum Members (with Example 8.9.3-3)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.9.3)
[^jls-8-10]: [Java Language Specification, Java SE 21, §8.10 Record Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10)
[^jls-8-10-1]: [Java Language Specification, Java SE 21, §8.10.1 Record Components](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.1)
[^jls-8-10-2]: [Java Language Specification, Java SE 21, §8.10.2 Record Body Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.2)
[^jls-8-10-3]: [Java Language Specification, Java SE 21, §8.10.3 Record Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.3)
[^jls-8-10-4]: [Java Language Specification, Java SE 21, §8.10.4 Record Constructor Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.4)
[^jls-8-10-4-2]: [Java Language Specification, Java SE 21, §8.10.4.2 Compact Canonical Constructors](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.4.2)
[^jls-9-1-1-4]: [Java Language Specification, Java SE 21, §9.1.1.4 `sealed` and `non-sealed` Interfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.1.1.4)
[^jls-9-1-4]: [Java Language Specification, Java SE 21, §9.1.4 Permitted Direct Subclasses and Subinterfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.1.4)
[^jls-13-4-2-1]: [Java Language Specification, Java SE 21, §13.4.2.1 `sealed` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.2.1)
[^jls-13-4-26]: [Java Language Specification, Java SE 21, §13.4.26 Evolution of Enum Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.26)
[^jls-13-4-27]: [Java Language Specification, Java SE 21, §13.4.27 Evolution of Record Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.27)
[^jls-13-5-2]: [Java Language Specification, Java SE 21, §13.5.2 `sealed` and `non-sealed` Interfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.5.2)
[^jls-14-11-1-1]: [Java Language Specification, Java SE 21, §14.11.1.1 Exhaustive Switch Blocks](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.11.1.1)
[^jls-15-28-2]: [Java Language Specification, Java SE 21, §15.28.2 Run-Time Evaluation of `switch` Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.28.2)
[^jls-10-7]: [Java Language Specification, Java SE 21, §10.7 Array Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.7)
[^jvms-4-7-30]: [Java Virtual Machine Specification, Java SE 21, §4.7.30 The `Record` Attribute](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html#jvms-4.7.30)
[^jvms-4-7-31]: [Java Virtual Machine Specification, Java SE 21, §4.7.31 The `PermittedSubclasses` Attribute](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html#jvms-4.7.31)
[^jvms-5-3-5]: [Java Virtual Machine Specification, Java SE 21, §5.3.5 Deriving a Class from a `class` File Representation](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.3.5)
[^enum-api]: [Enum (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html)
[^enum-name]: [Enum.name() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#name())
[^enum-tostring]: [Enum.toString() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#toString())
[^enum-ordinal]: [Enum.ordinal() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#ordinal())
[^enum-compareto]: [Enum.compareTo(E) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#compareTo(E))
[^enum-getdeclaringclass]: [Enum.getDeclaringClass() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#getDeclaringClass())
[^enum-valueof]: [Enum.valueOf(Class, String) (Java SE 21 API): the name must match exactly; Throws](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#valueOf(java.lang.Class,java.lang.String))
[^record-api]: [Record (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html)
[^record-equals]: [Record.equals(Object) (Java SE 21 API): Implementation Requirements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#equals(java.lang.Object))
[^record-hashcode]: [Record.hashCode() (Java SE 21 API): Implementation Requirements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#hashCode())
[^record-tostring]: [Record.toString() (Java SE 21 API): Implementation Requirements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#toString())
[^class-isrecord]: [Class.isRecord() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html#isRecord())
[^class-getrecordcomponents]: [Class.getRecordComponents() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html#getRecordComponents())
[^class-issealed]: [Class.isSealed() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html#isSealed())
[^class-getpermittedsubclasses]: [Class.getPermittedSubclasses() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html#getPermittedSubclasses())
[^constructor-newinstance]: [Constructor.newInstance(Object...) (Java SE 21 API): Throws](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Constructor.html#newInstance(java.lang.Object...))
[^objectmethods]: [ObjectMethods (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/runtime/ObjectMethods.html)
[^objects-requirenonnull]: [Objects.requireNonNull(T, String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#requireNonNull(T,java.lang.String))
[^enummap]: [EnumMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/EnumMap.html)
[^enumset]: [EnumSet (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/EnumSet.html)
[^list-unmodifiable]: [List (Java SE 21 API): Unmodifiable Lists](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#unmodifiable)
[^list-copyof]: [List.copyOf(Collection) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#copyOf(java.util.Collection))
[^currency-api]: [java.util.Currency (Java SE 21 API): class description, getDefaultFractionDigits(), getNumericCodeAsString()](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Currency.html)
[^string-touppercase]: [String.toUpperCase() (Java SE 21 API): API Note](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#toUpperCase())
[^serial-enum]: [Java Object Serialization Specification, §1.12 Serialization of Enum Constants](https://docs.oracle.com/en/java/javase/21/docs/specs/serialization/serial-arch.html#serialization-of-enum-constants)
[^serial-record]: [Java Object Serialization Specification, §1.13 Serialization of Records](https://docs.oracle.com/en/java/javase/21/docs/specs/serialization/serial-arch.html#serialization-of-records)
[^serial-input]: [Java Object Serialization Specification, §3.1 The ObjectInputStream Class (`readObject`, step 12)](https://docs.oracle.com/en/java/javase/21/docs/specs/serialization/input.html#the-objectinputstream-class)
[^jep-395]: [JEP 395: Records (JDK 16)](https://openjdk.org/jeps/395)
[^jls17-15-28-2]: [Java Language Specification, Java SE 17, §15.28.2 Run-Time Evaluation of `switch` Expressions](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.28.2)
[^secure-coding]: [Oracle, Secure Coding Guidelines for Java SE, Section 8 Serialization and Deserialization (note and Guideline 8-3)](https://www.oracle.com/java/technologies/javase/seccodeguide.html#8)
[^jep-409]: [JEP 409: Sealed Classes (JDK 17)](https://openjdk.org/jeps/409)
[^jep-406]: [JEP 406: Pattern Matching for switch (Preview), JDK 17](https://openjdk.org/jeps/406)
[^jep-441]: [JEP 441: Pattern Matching for switch (JDK 21): "Exhaustiveness in practice", "Errors"](https://openjdk.org/jeps/441)
[^jep-12]: [JEP 12: Preview Features](https://openjdk.org/jeps/12)
[^jpa32-entity]: [Jakarta Persistence 3.2, §2.1 The Entity Class](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html#a18)
[^jpa31-entity]: [Jakarta Persistence 3.1, §2.1 The Entity Class](https://jakarta.ee/specifications/persistence/3.1/jakarta-persistence-spec-3.1.html#a18)
[^jpa32-pk]: [Jakarta Persistence 3.2, §2.4.1 Composite Primary Keys](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html#composite-primary-keys)
[^jpa32-embeddable]: [Jakarta Persistence 3.2, §2.7 Embeddable Classes](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html#a487)
[^jpa31-converter]: [Jakarta Persistence 3.1, §3.8 Type Conversion of Basic Attributes](https://jakarta.ee/specifications/persistence/3.1/jakarta-persistence-spec-3.1.html#a2999)
[^jpa-enumerated]: [Jakarta Persistence 3.2, §11.1.18 Enumerated Annotation](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html#a14719)
[^jpa-enumeratedvalue]: [Jakarta Persistence 3.2, §11.1.19 EnumeratedValue Annotation](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html#a14720)
[^jpa32-history]: [Jakarta Persistence 3.2, Appendix A.1 (revision history: "Added support for Java record types as embeddable classes")](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2.html#jakarta-persistence-3-2)
