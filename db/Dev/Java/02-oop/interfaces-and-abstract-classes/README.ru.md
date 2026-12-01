---
id: java.oop.interfaces-and-abstract-classes
lang: ru
title: "Интерфейсы и абстрактные классы"
outcomes:
  junior:
    - "Объявлять интерфейс, реализовывать его в нескольких классах и программировать на уровне типа интерфейса (List, а не ArrayList)"
    - "Объявлять абстрактный класс с абстрактными методами и объяснять, почему нельзя создать экземпляр ни его, ни интерфейса"
    - "Понимать неявные модификаторы членов интерфейса и исправлять типичные ошибки компиляции"
  middle:
    - "Использовать методы интерфейса default, static и private и разрешать конфликты методов по умолчанию (побеждает класс, побеждает более специфичный интерфейс, иначе переопределить и вызвать X.super.m())"
    - "Выбирать между интерфейсом и абстрактным классом и строить шаблонный метод на абстрактном классе"
    - "Использовать интерфейсы JDK, такие как Comparable, Comparator и RandomAccess, и отличать функциональные интерфейсы от маркерных"
  senior:
    - "Предсказывать, что изменение опубликованного интерфейса сделает с существующими реализациями: ошибки компиляции, AbstractMethodError, IncompatibleClassChangeError, IllegalAccessError или незаметное переопределение"
    - "Проектировать интерфейсы как швы: порты с несколькими адаптерами, тестовые дублёры и скелетные реализации вроде AbstractList"
    - "Объяснять, чем invokeinterface и itable отличаются от invokevirtual и vtable и что это значит для производительности"
translation_of: README.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-28
  checked_by: [verify-content]
---

# Интерфейсы и абстрактные классы

> **Почему это важно:** `List`, `Map`, `Comparator` и другие типы, которыми вы пользуетесь каждый день, — интерфейсы, а сервис, который работает с несколькими платёжными провайдерами, может спрятать каждого из них за интерфейсом, как показывает слой Senior.[^tut-set][^comparator-api] Junior-разработчику нужно объявлять, реализовывать и использовать интерфейсы и абстрактные классы, не воюя с компилятором. Middle-разработчику нужны методы по умолчанию (default methods) и правила их конфликтов, а также обоснованный выбор между интерфейсом и абстрактным классом. Senior-инженер отвечает за опубликованные интерфейсы: что новый метод сделает с реализациями, скомпилированными год назад, почему метод по умолчанию может выполниться там, где этого никто не ждал, и как использовать интерфейсы как швы (seams) для адаптеров и тестов.

## TL;DR

- Интерфейс объявляет методы, которые классы обещают предоставить; класс реализует его через `implements`. У класса один прямой суперкласс, но он может реализовывать любое число интерфейсов, а переменная типа интерфейса может хранить любой объект, класс которого его реализует.[^tut-abstract][^jls-9]
- В интерфейсе поля неявно `public static final`, а методы неявно `public` и, если они не `default`, `static` или `private`, — `abstract`. У интерфейсов нет переменных экземпляра, и создать их экземпляр нельзя.[^jls-9-3][^jls-9-4][^jls-9]
- Абстрактный класс — это незавершённый класс: у него могут быть поля, конструкторы и абстрактные методы, его экземпляр нельзя создать через `new`, а неабстрактный подкласс должен реализовать каждый абстрактный метод.[^jls-8-1-1-1][^jls-8-4-3-1]
- Методы по умолчанию (Java 8) дают методам интерфейса тело. Когда унаследовано несколько таких методов, побеждает метод из иерархии классов, затем более специфичный интерфейс; иначе класс должен переопределить метод и может вызвать `X.super.m()`.[^tut-override][^jls-8-4-8][^jls-8-4-8-4][^jls-15-12-1]
- Добавление абстрактного метода в опубликованный интерфейс сохраняет двоичную совместимость, но старые реализации бросают `AbstractMethodError` при его вызове; новый метод по умолчанию может столкнуться с методом, который уже есть у существующих классов.[^jls-13-5-4][^jls-15-12-4-4][^jls-13-5-7]
- Вызовы через тип интерфейса компилируются в `invokeinterface`. В местах вызова, которые видят несколько классов получателя, HotSpot диспетчеризует их через itable, что требует поиска среди интерфейсов получателя, тогда как вызову через vtable это не нужно; большинство мест вызова мономорфны, и тогда оба вида вызова оптимизируются одинаково.[^jls-15-12-3][^hotspot-icalls]

## Junior: контракты и незавершённые классы

### Интерфейс — это контракт

Интерфейс перечисляет, что объект умеет делать, не говоря как. JLS говорит, что программы используют интерфейсы, чтобы дать общий супертип классам, которые иначе не связаны, и что переменная типа интерфейса может ссылаться на любой экземпляр класса, который его реализует.[^jls-9] Класс реализует интерфейс с помощью предложения `implements` и тогда должен предоставить каждый абстрактный метод либо сам быть объявлен `abstract`.[^tut-usinginterface][^jls-8-1-1-1]

```java title="Payments.java"
import java.util.List;

public class Payments {
    interface PaymentMethod {
        long MAX_AMOUNT_CENTS = 1_000_000;          // public static final

        String name();                               // public abstract
        long feeCents(long amountCents);             // public abstract
    }

    static class Card implements PaymentMethod {
        public String name() { return "card"; }
        public long feeCents(long amountCents) { return amountCents * 15 / 1000; }
    }

    static class BankTransfer implements PaymentMethod {
        public String name() { return "bank transfer"; }
        public long feeCents(long amountCents) { return 25; }
    }

    public static void main(String[] args) {
        List<PaymentMethod> methods = List.of(new Card(), new BankTransfer());
        for (PaymentMethod m : methods) {
            System.out.println(m.name() + ": fee " + m.feeCents(20_000));
        }
        System.out.println("limit " + PaymentMethod.MAX_AMOUNT_CENTS);
    }
}
```

Вывод:

```text
card: fee 300
bank transfer: fee 25
limit 1000000
```

- Цикл вызывает `name()` и `feeCents()` через тип `PaymentMethod`; для каждого элемента выполняется метод класса объекта, как при любом вызове метода экземпляра ([Наследование и полиморфизм](../inheritance-and-polymorphism/)).[^jls-15-12-4-4]
- Реализующие методы — `public`. Метод интерфейса без модификатора доступа неявно `public`,[^jls-9-4] а переопределяющий метод не должен иметь меньший доступ, поэтому пропущенный `public` в `Card` — ошибка компиляции.[^jls-8-4-8-3]
- `javap -p` показывает модификаторы, которые javac 17 записал в class-файл интерфейса:

```text
Compiled from "Payments.java"
interface Payments$PaymentMethod {
  public static final long MAX_AMOUNT_CENTS;
  public abstract java.lang.String name();
  public abstract long feeCents(long);
}
```

Класс не реализует интерфейс только потому, что у него случайно есть нужные методы: сам класс или один из его суперклассов должен быть объявлен как реализующий его.[^jls-9]

### Один суперкласс, много интерфейсов

Класс может расширять только один класс, абстрактный или нет, но может реализовывать любое число интерфейсов; Java Tutorials называют это *множественным наследованием типа* (multiple inheritance of type).[^tut-abstract][^tut-multiple] Список `implements` идёт после предложения `extends`, элементы разделяются запятыми,[^tut-usinginterface] а интерфейс сам может расширять несколько интерфейсов через `extends`.[^jls-9][^jls-9-1-3]

<!-- snippet -->
```java
class SavingsAccount extends Account implements Comparable<SavingsAccount>, java.io.Serializable {
    // ...
}
```

Тогда у объекта `SavingsAccount` сразу несколько типов: его класс, `Account`, `Comparable<SavingsAccount>` и `Serializable`. Класс также реализует все интерфейсы, которые реализуют его суперклассы и его прямые суперинтерфейсы.[^jls-9][^tut-multiple]

### Что может содержать интерфейс

| Член | Правило | Источник |
|------|---------|----------|
| Поле | Неявно `public static final`; обязательно должно иметь инициализатор | [^jls-9-3][^jls-9-3-1] |
| Метод без `default`, `static` или `private` | Неявно `abstract`; тело — `;` | [^jls-9-4][^jls-9-4-3] |
| Любой метод | Неявно `public`, если не объявлен `private`; никогда не `protected`, не с доступом на уровне пакета, не `final`, `synchronized` или `native` | [^jls-9-4] |
| Метод `default`, `static`, `private` | Имеет тело-блок (слой Middle) | [^jls-9-4-3] |
| Вложенный класс или интерфейс | Неявно `public` и `static` | [^jls-9-5] |
| Переменные экземпляра, конструкторы | Запрещены: тело интерфейса объявляет только поля, методы, классы и интерфейсы | [^jls-9][^jls-9-1-5] |

Интерфейс нельзя объявить `final`; чтобы ограничить круг тех, кто может его реализовать, его можно объявить `sealed` — это разбирается в уроке [Records, enums и sealed-типы](../records-enums-sealed/).[^jls-9]

### Абстрактные классы

Класс `abstract` — это класс, который незавершён или должен считаться незавершённым. Только абстрактный класс может объявлять абстрактные методы: методы с сигнатурой, но без реализации.[^jls-8-1-1-1][^jls-8-4-3-1] В отличие от интерфейса, это полноценный класс: у него могут быть поля экземпляра и конкретные методы с любым модификатором доступа,[^tut-abstract] а также конструкторы, которые выполняются при создании объекта подкласса.[^jls-8-1-1-1]

```java title="Accounts.java"
public class Accounts {
    interface Statement {
        String id();
        String statementLine();
    }

    static abstract class Account implements Statement {
        private final String id;
        protected long balanceCents;

        protected Account(String id, long balanceCents) {   // runs for every subclass
            this.id = id;
            this.balanceCents = balanceCents;
        }

        public String id() { return id; }                  // implements Statement.id()

        abstract long monthlyFeeCents();                    // each kind decides

        public String statementLine() {                    // shared code
            return id + ": balance " + balanceCents + ", fee " + monthlyFeeCents();
        }
    }

    static class Checking extends Account {
        Checking(String id, long balanceCents) { super(id, balanceCents); }
        long monthlyFeeCents() { return balanceCents >= 100_000 ? 0 : 500; }
    }

    static class Savings extends Account {
        Savings(String id, long balanceCents) { super(id, balanceCents); }
        long monthlyFeeCents() { return 0; }
    }

    public static void main(String[] args) {
        Account[] accounts = { new Checking("CHK-1", 40_000), new Savings("SAV-2", 900_000) };
        for (Account a : accounts) {
            System.out.println(a.statementLine());
        }
        Statement adHoc = new Statement() {                 // an anonymous class
            public String id() { return "TMP-3"; }
            public String statementLine() { return id() + ": closed"; }
        };
        System.out.println(adHoc.statementLine());
    }
}
```

Вывод:

```text
CHK-1: balance 40000, fee 500
SAV-2: balance 900000, fee 0
TMP-3: closed
```

- **Конструкторы всё равно выполняются.** Создание `Checking` выполняет конструктор абстрактного класса `Account` и инициализаторы его полей.[^jls-8-1-1-1] Сам конструктор никогда не может быть `abstract`.[^jls-8-8-3]
- **Каждый абстрактный метод должен быть реализован** неабстрактным подклассом, иначе этот подкласс не компилируется.[^jls-8-4-3-1]
- **Абстрактные методы и некоторые модификаторы исключают друг друга.** Абстрактный метод не может быть `private`, `static`, `final`, `native`, `strictfp` или `synchronized`,[^jls-8-4-3] а класс не может быть одновременно `final` и `abstract`, потому что его реализацию никогда нельзя было бы завершить.[^jls-8-1-1-2]
- **`new Statement() { ... }`** не создаёт экземпляр интерфейса. Это объявление анонимного класса, который реализует `Statement`, и создание объекта этого класса.[^jls-15-9-1]

### Экземпляр нельзя создать ни у того, ни у другого

Объект интерфейса или абстрактного класса нельзя создать через `new`: экземпляр интерфейса нельзя создать напрямую, а создание экземпляра абстрактного класса выражением создания экземпляра класса — ошибка компиляции.[^jls-9][^jls-8-1-1-1] Вместо этого переменная любого из этих типов хранит объект какого-то конкретного класса.[^jls-9][^jls-8-1-1-1]

Вот ошибки, которые javac 17 выдаёт на самые частые ошибки junior-разработчиков:

| Вы написали | javac 17 сообщает |
|-------------|-------------------|
| `new PaymentMethod()` для интерфейса или `new Account()` для абстрактного класса | `PaymentMethod is abstract; cannot be instantiated` (или `Account is abstract; ...`) |
| Класс, который реализует `PaymentMethod`, но не `feeCents` | `Voucher is not abstract and does not override abstract method feeCents(long) in PaymentMethod` |
| `long feeCents(long amountCents) { ... }` (без `public`) в реализующем классе | `feeCents(long) in Card cannot implement feeCents(long) in PaymentMethod` с `attempting to assign weaker access privileges; was public` |
| `PaymentMethod.MAX_AMOUNT_CENTS = 2_000_000;` | `cannot assign a value to final variable MAX_AMOUNT_CENTS` |
| Тело у метода интерфейса без `default`, `static` или `private` | `interface abstract methods cannot have body` |
| `long limitCents;` в интерфейсе (без инициализатора) | `= expected` |
| Метод `abstract` в классе, не объявленном `abstract` | `Account is not abstract and does not override abstract method monthlyFeeCents() in Account` |

### Программируйте на уровне интерфейса

Объявляйте переменные, параметры и типы возвращаемых значений с типом интерфейса, а класс называйте только там, где создаёте объект:

```java title="Totals.java"
import java.util.ArrayList;
import java.util.LinkedList;
import java.util.List;

public class Totals {
    static long total(List<Long> amountsCents) {           // accepts any List
        long sum = 0;
        for (long a : amountsCents) sum += a;
        return sum;
    }

    public static void main(String[] args) {
        List<Long> batch = new ArrayList<>();               // the variable has the interface type
        batch.add(1_500L);
        batch.add(2_500L);
        System.out.println(total(batch));
        System.out.println(total(new LinkedList<>(batch)));
        System.out.println(total(List.of(100L, 200L)));
    }
}
```

Вывод:

```text
4000
4000
300
```

Java Tutorials называют обращение к коллекции через тип её интерфейса, а не тип реализации, «настоятельно рекомендуемой практикой программирования»: реализацию можно сменить, изменив только вызов конструктора, а код не может зависеть от методов, которые есть только у одной реализации.[^tut-set] Вторую часть обеспечивает компилятор: через переменную `List<Long>` вызов `batch.ensureCapacity(10_000)` не компилируется с `cannot find symbol`, потому что `ensureCapacity` принадлежит `ArrayList`, а не `List`.[^jls-15-12-1] Если методу действительно нужна возможность одного класса, объявите этот класс в качестве типа; иначе `total(List<Long>)` подходит любому вызывающему коду, а `total(ArrayList<Long>)` не принял бы `LinkedList`.

## Middle: методы по умолчанию и выбор архитектуры

### Методы default, static и private

Вплоть до Java SE 7 включительно каждый метод интерфейса был неявно абстрактным.[^jls7-9-4] Java SE 8 добавила методы `default` и `static`, а Java SE 9 — `private`.[^jls8-9-4][^jls9-9-4][^jep-213]

- **Метод по умолчанию** (default method) — это метод экземпляра с телом, который обслуживает каждый реализующий класс, не переопределивший его.[^jls-9-4] Он существует для того, чтобы в широко используемые интерфейсы можно было добавлять новые методы: JEP 126 ввёл их, чтобы снять ограничение «not being able to add methods to widely-used interfaces» («невозможность добавлять методы в широко используемые интерфейсы»), такие как `Collection` и `List`.[^jep-126] `Collection.removeIf` (начиная с 1.8) — один из них.[^collection-removeif]
- **Статический метод** принадлежит интерфейсу. Он вызывается через имя интерфейса, никогда через экземпляр, и не наследуется ни реализующими классами, ни подынтерфейсами.[^jls-9-4][^jls-15-12-3][^jls-8-4-8][^jls-9-4-1] Java Tutorials предлагают использовать его для вспомогательных методов, относящихся к интерфейсу.[^tut-defaultmethods]
- **Private-метод** — помощник для других методов интерфейса; JEP 213 добавил его, чтобы «non abstract methods of an interface» («неабстрактные методы интерфейса») могли разделять код. Он не наследуется и не переопределяется.[^jep-213][^jls-9-4]

```java title="FeePolicies.java"
public class FeePolicies {
    interface FeePolicy {
        long feeCents(long amountCents);                       // abstract

        static FeePolicy flat(long cents) {                     // static factory
            requireNonNegative(cents);
            return amount -> cents;
        }

        static FeePolicy basisPoints(long bp) {
            requireNonNegative(bp);
            return amount -> amount * bp / 10_000;
        }

        default FeePolicy cappedAt(long maxCents) {             // default: built on feeCents
            requireNonNegative(maxCents);
            return amount -> Math.min(feeCents(amount), maxCents);
        }

        private static void requireNonNegative(long value) {    // private helper, Java 9+
            if (value < 0) throw new IllegalArgumentException("negative: " + value);
        }
    }

    public static void main(String[] args) {
        FeePolicy card = FeePolicy.basisPoints(150).cappedAt(500);
        System.out.println(card.feeCents(20_000));
        System.out.println(card.feeCents(100_000));
        System.out.println(FeePolicy.flat(25).feeCents(100_000));
        FeePolicy.flat(-1);
    }
}
```

Вывод:

```text
300
500
25
Exception in thread "main" java.lang.IllegalArgumentException: negative: -1
	at FeePolicies$FeePolicy.requireNonNegative(FeePolicies.java:21)
	at FeePolicies$FeePolicy.flat(FeePolicies.java:6)
	at FeePolicies.main(FeePolicies.java:30)
```

`amount -> cents` — лямбда-выражение: оно создаёт объект `FeePolicy`, и это возможно, потому что у `FeePolicy` ровно один абстрактный метод (см. [функциональные интерфейсы](#comparable-comparator-и-функциональные-интерфейсы) ниже). Для объекта `p` типа `FeePolicy` javac 17 отвергает `p.flat(25)` с `illegal static interface method call`, а внутри класса `Card implements FeePolicy` вызов `Card.flat(25)` не компилируется с `cannot find symbol`.[^jls-15-12-3][^jls-8-4-8] Метод по умолчанию не может быть одним из методов `Object`: `default String toString()` в интерфейсе даёт `default method toString in interface Money overrides a member of java.lang.Object`, потому что каждый класс уже наследует реализацию от `Object`, и она всегда побеждала бы.[^jls-9-4-1-2]

### Когда встречаются два метода по умолчанию

Класс может унаследовать методы с одинаковой сигнатурой от своего суперкласса и нескольких интерфейсов. Java Tutorials формулируют правила как принципы: методы экземпляра предпочитаются методам интерфейса по умолчанию, а методы, уже переопределённые другими кандидатами, игнорируются.[^tut-override] В терминах JLS класс не наследует метод интерфейса, если конкретный метод, унаследованный им от суперкласса, имеет ту же сигнатуру или если его переопределяет другой унаследованный метод интерфейса.[^jls-8-4-8] Если остаются два метода по умолчанию или метод по умолчанию и абстрактный метод интерфейса, класс не компилируется, пока не объявит собственный метод, который может вызвать выбранный метод по умолчанию через `InterfaceName.super.method()`.[^jls-8-4-8-4][^tut-override][^jls-15-12-1] Диаграмма показывает порядок проверок.[^tut-override][^jls-8-4-8][^jls-8-4-8-4]

```mermaid
flowchart TD
  start["Класс C наследует метод m от нескольких супертипов"] --> own{"Объявляет ли C метод m?"}
  own -->|"да"| useOwn["Используется собственный m класса C"]
  own -->|"нет"| cls{"Унаследован ли конкретный m по цепочке суперклассов?"}
  cls -->|"да"| useCls["Побеждает метод класса"]
  cls -->|"нет"| spec{"Лежит ли один из default-методов в подынтерфейсе всех остальных?"}
  spec -->|"да"| useSpec["Побеждает самый специфичный default-метод"]
  spec -->|"нет"| err["Ошибка компиляции: C должен переопределить m и может вызвать X.super.m()"]
```

```java title="Defaults.java"
public class Defaults {
    // Rule 1: a method from the class hierarchy wins over a default
    static class Account { public String label() { return "account"; } }
    interface Taxable { default String label() { return "taxable"; } }
    static class Isa extends Account implements Taxable { }

    // Rule 2: the more specific interface wins
    interface Instrument { default String label() { return "instrument"; } }
    interface Bond extends Instrument { default String label() { return "bond"; } }
    interface Listed extends Instrument { }
    static class Gilt implements Bond, Listed { }

    // Rule 3: otherwise the class must override; X.super.m() picks a default
    interface CardPayment { default String label() { return "card"; } }
    interface Recurring { default String label() { return "recurring"; } }
    static class Subscription implements CardPayment, Recurring {
        @Override
        public String label() {
            return CardPayment.super.label() + " + " + Recurring.super.label();
        }
    }

    public static void main(String[] args) {
        System.out.println(new Isa().label());
        System.out.println(new Gilt().label());
        System.out.println(new Subscription().label());
    }
}
```

Вывод:

```text
account
bond
card + recurring
```

Без переопределения в `Subscription` javac 17 сообщает:

```text
Clash.java:4: error: types CardPayment and Recurring are incompatible;
class Subscription implements CardPayment, Recurring { }
^
  class Subscription inherits unrelated defaults for label() from types CardPayment and Recurring
1 error
```

- **`X.super.m()`** работает, только если `X` — прямой суперинтерфейс класса и никакой другой прямой супертип не является подынтерфейсом `X`: внутри `Gilt` вызов `Bond.super.label()` разрешён, а `Instrument.super.label()` — нет (javac 17: `not an enclosing class: Instrument`).[^jls-15-12-1] javac компилирует его в `invokespecial` метода интерфейса, поэтому динамический поиск не выполняется.[^jls-15-12-4-4]
- **Метод по умолчанию и абстрактный метод** с одинаковой сигнатурой тоже конфликтуют: если бы `Recurring` объявлял `String label();` без тела, `Subscription` всё равно пришлось бы переопределить `label()`; JLS объясняет, что метод по умолчанию может вести себя несогласованно с контрактом абстрактного метода.[^jls-9-4-1-3][^jls-8-4-8-4] javac 17 тогда сообщает `Subscription is not abstract and does not override abstract method label() in Recurring`.
- **Абстрактный класс может отнять метод по умолчанию.** Подынтерфейс или абстрактный класс может повторно объявить унаследованный метод по умолчанию абстрактным, и тогда его подклассы обязаны снова его реализовать.[^tut-defaultmethods][^jls-8-4-3-1]

### Интерфейс или абстрактный класс?

| | Интерфейс | Абстрактный класс |
|---|-----------|-------------------|
| Поля экземпляра (состояние) | нет; поля — константы `public static final`[^jls-9][^jls-9-3] | любые поля[^tut-abstract] |
| Конструкторы | нет[^jls-9-1-5] | есть, выполняются для каждого объекта подкласса[^jls-8-1-1-1] |
| Доступ к членам | `public` или `private` для методов[^jls-9-4] | любой модификатор доступа[^tut-abstract] |
| Сколько на класс | любое число[^tut-abstract] | один суперкласс[^tut-abstract] |
| Методы с кодом | `default`, `static`, `private`[^jls-9-4-3] | любой конкретный метод, включая `final` и `protected`[^jls-8-4-3] |
| Может переопределить `equals`, `hashCode`, `toString` | нет, не как метод по умолчанию[^jls-9-4-1-2] | да |

Java Tutorials предлагают абстрактный класс, когда вы хотите разделить код между несколькими тесно связанными классами, когда подклассам нужно много общих полей или методов или модификаторы доступа, отличные от `public`, или когда нужны нестатические и не-final поля; и интерфейс — когда его будут реализовывать несвязанные классы (как `Comparable` и `Cloneable`), когда вы задаёте поведение типа, не заботясь о том, кто его реализует, или когда нужно множественное наследование типа.[^tut-abstract] Их часто сочетают: `HashMap` расширяет абстрактный класс `AbstractMap` и реализует интерфейсы `Map`, `Cloneable` и `Serializable`.[^tut-abstract] Интерфейс — это тип, которым пользуются вызывающие; абстрактный класс — удобство для тех, кто реализует (см. [скелетные реализации](#скелетные-реализации) в слое Senior).

### Шаблонный метод на абстрактном классе

Абстрактный класс может зафиксировать порядок шагов операции в одном конкретном методе и оставить некоторые шаги подклассам. Так делает собственный пример абстрактного класса из JLS: `Point.move` обновляет координаты и затем вызывает абстрактный метод `alert()`.[^jls-8-1-1-1] Каталог рефакторингов Мартина Фаулера называет рефакторинг, который приводит к такой форме, *Form Template Method* («формирование шаблонного метода»): когда подклассы выполняют похожие шаги в одном и том же порядке, различающимся шагам дают методы с одинаковой сигнатурой, так что методы подклассов становятся одинаковыми, и этот метод переносят в суперкласс.[^fowler-tm]

```java title="Settlement.java"
import java.util.ArrayList;
import java.util.List;

public class Settlement {
    static abstract class SettlementJob {
        private final List<String> log = new ArrayList<>();      // state shared by all jobs

        public final void run(long amountCents) {                 // the template: fixed steps
            if (amountCents <= 0) throw new IllegalArgumentException("amount " + amountCents);
            long fee = feeCents(amountCents);                     // step that varies
            transfer(amountCents - fee);                          // step that varies
            afterTransfer();                                      // optional hook
            log.add(name() + " settled " + (amountCents - fee) + ", fee " + fee);
        }

        protected abstract String name();
        protected abstract long feeCents(long amountCents);
        protected abstract void transfer(long netCents);
        protected void afterTransfer() { }                        // does nothing by default

        List<String> log() { return log; }
    }

    static class SepaJob extends SettlementJob {
        protected String name() { return "SEPA"; }
        protected long feeCents(long amountCents) { return 20; }
        protected void transfer(long netCents) { System.out.println("SEPA credit " + netCents); }
    }

    static class CardJob extends SettlementJob {
        protected String name() { return "card"; }
        protected long feeCents(long amountCents) { return amountCents * 15 / 1000; }
        protected void transfer(long netCents) { System.out.println("card payout " + netCents); }
        @Override protected void afterTransfer() { System.out.println("notify merchant"); }
    }

    public static void main(String[] args) {
        SettlementJob[] jobs = { new SepaJob(), new CardJob() };
        for (SettlementJob job : jobs) {
            job.run(10_000);
            System.out.println(job.log());
        }
    }
}
```

Вывод:

```text
SEPA credit 9980
[SEPA settled 9980, fee 20]
card payout 9850
notify merchant
[card settled 9850, fee 150]
```

Что здесь даёт абстрактный класс и чего не мог бы дать интерфейс:

- **`run` объявлен `final`**, поэтому ни один подкласс не может пропустить проверку или переставить шаги: `final`-метод нельзя переопределить.[^jls-8-4-3-3] Метод интерфейса не может быть `final`.[^jls-9-4]
- **Шаги объявлены `protected`**: подклассы их реализуют, но они не входят в публичный API: вне пакета ими могут пользоваться только подклассы.[^jls-6-6-2] Методы интерфейса бывают `public` или `private`.[^jls-9-4]
- **`log` — поле экземпляра** каждого задания; у интерфейса нет переменных экземпляра.[^jls-9]

Цена — связанность наследования: подклассы зависят от того, когда суперкласс вызывает их методы, что урок [Наследование и полиморфизм](../inheritance-and-polymorphism/) описывает как проблему хрупкого базового класса. Вызов таких методов из конструктора абстрактного класса приводит к проблемам, показанным в том же уроке.

### Comparable, Comparator и функциональные интерфейсы

Два интерфейса JDK показывают большую часть идей этого урока.

- **`Comparable<T>`** задаёт полный порядок на объектах каждого реализующего его класса, называемый *естественным порядком* (natural ordering) класса; такие объекты можно сортировать через `Collections.sort` и `Arrays.sort` и использовать как ключи сортированных отображений без компаратора.[^comparable-api] Его реализуют многие несвязанные классы, и это пример из Java Tutorials того, когда стоит использовать интерфейс.[^tut-abstract]
- **`Comparator<T>`** — функция сравнения. У него один абстрактный метод, `compare`; он также объявляет `equals`, который не учитывается, потому что переопределяет публичный метод `Object`; у него есть `static`-фабрики, такие как `comparing` и `comparingLong`, и методы `default`, такие как `reversed` и `thenComparing`.[^comparator-api][^functionalinterface-api]

```java title="Sorting.java"
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public class Sorting {
    static class Payment implements Comparable<Payment> {
        final String id;
        final String currency;
        final long amountCents;

        Payment(String id, String currency, long amountCents) {
            this.id = id; this.currency = currency; this.amountCents = amountCents;
        }

        @Override
        public int compareTo(Payment other) {              // natural ordering: by id
            return id.compareTo(other.id);
        }

        @Override
        public String toString() { return id + " " + currency + " " + amountCents; }
    }

    public static void main(String[] args) {
        List<Payment> payments = new ArrayList<>(List.of(
            new Payment("P-3", "EUR", 700), new Payment("P-1", "USD", 900),
            new Payment("P-2", "EUR", 900)));

        payments.sort(null);                               // null: use the natural ordering
        System.out.println(payments);

        Comparator<Payment> byAmountDesc =
            Comparator.comparingLong((Payment p) -> p.amountCents)   // static factory
                      .reversed()                                     // default method
                      .thenComparing(p -> p.currency);                // default method
        payments.sort(byAmountDesc);
        System.out.println(payments);
    }
}
```

Вывод:

```text
[P-1 USD 900, P-2 EUR 900, P-3 EUR 700]
[P-2 EUR 900, P-1 USD 900, P-3 EUR 700]
```

`List.sort(null)` сортирует по естественному порядку элементов.[^list-sort] `Comparable<T>` и `Comparator<T>` — обобщённые (generic) интерфейсы; параметры типов — тема урока [Generics](../../03-core-apis/generics/).

**Функциональный интерфейс** (functional interface) — это интерфейс, который не объявлен `sealed` и имеет ровно один абстрактный метод, не считая методов `Object`.[^jls-9-8] Только функциональный интерфейс может быть целевым типом лямбда-выражения: присваивание `amount -> 0` переменной типа `PaymentMethod` из примера выше не компилируется с `incompatible types: PaymentMethod is not a functional interface`, потому что у него два абстрактных метода.[^jls-15-27-3] `@FunctionalInterface` просит компилятор это проверить: на интерфейсе, который не является функциональным, это ошибка компиляции (javac 17: `Unexpected @FunctionalInterface annotation`). Компилятор считает функциональным любой интерфейс, подходящий под определение, с аннотацией или без неё.[^jls-9-6-4-9][^functionalinterface-api] Лямбды, ссылки на методы и функциональные интерфейсы `java.util.function` — тема урока [Лямбды, функциональные интерфейсы и стримы](../../03-core-apis/lambdas-and-streams/).

**Маркерный интерфейс** (marker interface) не имеет методов и лишь сообщает что-то о реализующем его классе. У `Serializable` нет ни методов, ни полей, и он служит только для обозначения семантики сериализуемости;[^serializable-api] `RandomAccess` помечает реализации `List` с быстрым произвольным доступом, и его документация рекомендует обобщённым алгоритмам проверять `instanceof RandomAccess` перед выбором алгоритма.[^randomaccess-api] Альтернатива — аннотация: JLS описывает аннотацию как маркер, который связывает информацию с элементом программы, но не влияет на выполнение программы.[^jls-9-7] Маркерный интерфейс — это тип, поэтому его можно проверить через `instanceof`, как и задумано для `RandomAccess`, и потребовать в типе параметра;[^randomaccess-api] объект не является экземпляром аннотаций своего класса.

## Senior: интерфейсы в продакшене

### Развитие опубликованного интерфейса

Интерфейс в общей библиотеке (платёжный SDK, модуль `common-api`, которым пользуются десять сервисов) — это обещание каждому классу, который его реализует. Такие классы часто скомпилированы против более старой версии, а выполняются с более новой, поэтому совместимость исходного кода и двоичная совместимость — разные вопросы. JLS 13.5 перечисляет, как изменения интерфейса влияют на существующие двоичные файлы:[^jls-13-5-2][^jls-13-5-3][^jls-13-5-4][^jls-13-5-7]

| Изменение интерфейса | Перекомпиляция реализующего класса | Существующий двоичный файл реализации |
|----------------------|------------------------------------|---------------------------------------|
| Добавить абстрактный метод | не проходит: класс его не реализует[^jls-8-4-3-1] | связывается нормально;[^jls-13-5-4] вызов метода бросает `AbstractMethodError`[^jls-15-12-4-4][^jvms-invokeinterface] |
| Добавить метод по умолчанию | проходит, если он не сталкивается с методом класса или другим унаследованным методом по умолчанию[^jls-8-4-8-3][^jls-8-4-8-4] | связывается нормально; может бросить `IncompatibleClassChangeError` при вызове, если у двух несвязанных интерфейсов теперь один и тот же метод по умолчанию[^jls-13-5-7] |
| Удалить метод | проходит; не компилируется код, который вызывает этот метод | может привести к ошибкам связывания, например `NoSuchMethodError`[^jls-13-5-4] |
| Сделать интерфейс `sealed` | не проходит для классов, которые не разрешены[^jls-8-1-5] | `IncompatibleClassChangeError` при загрузке неразрешённой реализации[^jls-13-5-2] |
| Убрать суперинтерфейс у интерфейса | зависит от того, что использует класс | может сломать существующие двоичные файлы, например с `VerifyError`[^jls-13-5-3] |

Здесь общий интерфейс `PaymentGateway` получает метод `refund`. `LegacyGateway` был скомпилирован против версии 1; основной сервис `Refunds` компилируется против версии 2:

<!-- snippet -->
```java
public interface PaymentGateway {                    // v1 has only charge()
    String charge(long cents);
    String refund(long cents);                       // v2a: new abstract method
}

public class LegacyGateway implements PaymentGateway {   // compiled against v1
    public String charge(long cents) { return "charged " + cents; }
}

public class Refunds {                                   // compiled against v2
    public static void main(String[] args) {
        PaymentGateway gateway = new LegacyGateway();
        System.out.println(gateway.charge(500));
        System.out.println(gateway.refund(500));
    }
}
```

С версией 2a всё загружается и связывается, а сбой происходит при первом вызове нового метода (JDK 17):

```text
charged 500
Exception in thread "main" java.lang.AbstractMethodError: Receiver class LegacyGateway does not define or inherit an implementation of the resolved method 'abstract java.lang.String refund(long)' of interface PaymentGateway.
	at Refunds.main(Refunds.java:5)
```

Перекомпиляция `LegacyGateway` против версии 2a не проходит с `LegacyGateway is not abstract and does not override abstract method refund(long) in PaymentGateway`, поэтому такое изменение заставляет всех, кто реализует интерфейс, выпускать релизы синхронно. Версия 2d вместо этого объявляет `refund` методом по умолчанию, который бросает `UnsupportedOperationException(getClass().getSimpleName() + " cannot refund")`; с тем же старым `LegacyGateway.class` программа печатает `charged 500`, а затем падает с `java.lang.UnsupportedOperationException: LegacyGateway cannot refund`, брошенным из `PaymentGateway.refund`. Теперь сбой — это задокументированное исключение API, а не ошибка связывания, и реализующие могут переопределить метод, когда будут готовы. Именно для этого и созданы методы по умолчанию: Java Tutorials говорят, что они обеспечивают двоичную совместимость с кодом, написанным для более старых версий интерфейса.[^tut-defaultmethods][^jep-126]

### Методы по умолчанию встречают существующий код

Новый метод по умолчанию выполняется внутри классов, авторы которых его никогда не видели. JLS 13.5.7 сравнивает этот риск с добавлением метода в не-final класс: случайное переопределение в существующем классе «can lead to unpredictable method behavior» («может привести к непредсказуемому поведению метода»).[^jls-13-5-7] Три вида сбоев, каждый запущен на JDK 17 с классами реализаций, скомпилированными против версии 1, и интерфейсом, перекомпилированным как версия 2 с `default String refund(long cents) { return "refund " + cents + " queued"; }`:

1. **Незаметное переопределение.** У `WalletGateway` уже был `public String refund(long)` для собственных целей (зачисление на кошелёк). Теперь его метод переопределяет метод по умолчанию, потому что выбор метода (method selection) сначала находит метод класса,[^jvms-5-4-6] и вызывающие `PaymentGateway.refund` получают `wallet credit 500 (no money returned to the card)`. Перекомпиляция `WalletGateway` с `javac -Xlint:all` не даёт ни ошибки, ни предупреждения. `@Override` здесь не поможет: он заставляет компилятор сообщать о методе, который ничего не переопределяет, а не о методе, который начинает что-то переопределять.[^jls-9-6-4-4]
2. **`IllegalAccessError`.** У `AcquirerGateway` был вспомогательный метод с доступом на уровне пакета `String refund(long)`. JVM считает, что он может переопределить публичный метод интерфейса,[^jvms-5-4-5] выбирает его, и `invokeinterface` бросает `IllegalAccessError`, потому что выбранный метод не является ни `public`, ни `private`.[^jvms-invokeinterface] На JDK 17 у ошибки нет сообщения: `Exception in thread "main" java.lang.IllegalAccessError` с первым фреймом в `jdk.internal.misc.Unsafe.throwIllegalAccessError`. Перекомпиляция не проходит с `attempting to assign weaker access privileges; was public`.[^jls-8-4-8-3]
3. **Конфликтующие методы по умолчанию.** Класс реализует `Reconciles` и `Settles`, и только у `Settles` был метод по умолчанию `settle()`. Когда `Reconciles` тоже получает метод по умолчанию `settle()`, старый класс связывается, но вызов бросает `java.lang.IncompatibleClassChangeError: Conflicting default methods: Reconciles.settle Settles.settle` (JDK 17) — это случай, описанный в JLS 13.5.7.[^jls-13-5-7][^jls-15-12-4-4]

Собственные методы по умолчанию JDK показывают более тонкую проблему: реализация по умолчанию знает только интерфейс, но не инварианты класса, в котором выполняется. `Collection.removeIf` (начиная с 1.8) по спецификации обходит коллекцию её `iterator()` и удаляет совпавшие элементы через `Iterator.remove()`.[^collection-removeif] Потокобезопасная обёртка, написанная для Java 7 и захватывающая блокировку в каждом методе, не захватывает её в `removeIf`, потому что у неё нет этого метода; `Collections.synchronizedCollection` возвращает класс JDK, который переопределяет методы по умолчанию `forEach` и `removeIf`, чтобы выполнять их под своей блокировкой (комментарий в исходниках гласит «Override default methods in Collection»).[^jdk17u-collections]

```java title="Wrappers.java"
import java.util.AbstractCollection;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.Iterator;
import java.util.List;

public class Wrappers {
    // Written for Java 7: "every method takes the lock"
    static class LockedBatch<E> extends AbstractCollection<E> {
        private final Collection<E> c = new ArrayList<>();
        public synchronized boolean add(E e) { return c.add(e); }
        public synchronized boolean remove(Object o) { return c.remove(o); }
        public synchronized int size() { return c.size(); }
        public synchronized Iterator<E> iterator() { return c.iterator(); }
    }

    public static void main(String[] args) {
        LockedBatch<String> own = new LockedBatch<>();
        own.add("P-1");
        own.add("P-2");
        own.removeIf(id -> {
            System.out.println("own wrapper, lock held: " + Thread.holdsLock(own));
            return id.equals("P-1");
        });

        Collection<String> jdk = Collections.synchronizedCollection(new ArrayList<>(List.of("P-1", "P-2")));
        jdk.removeIf(id -> {
            System.out.println("JDK wrapper, lock held: " + Thread.holdsLock(jdk));
            return id.equals("P-1");
        });
        System.out.println(own + " " + jdk);
    }
}
```

Вывод:

```text
own wrapper, lock held: false
own wrapper, lock held: false
JDK wrapper, lock held: true
JDK wrapper, lock held: true
[P-2] [P-2]
```

`Thread.holdsLock(obj)` возвращает `true`, только если текущий поток удерживает блокировку монитора `obj`.[^thread-holdslock] В однопоточном запуске результат тот же, но в `LockedBatch` обход и удаления выполняются без блокировки, так что другой поток может изменить коллекцию посреди `removeIf`. Что из этого следует для вашего кода:

- Обновление зависимости, которое приносит новые методы по умолчанию (новый JDK, новая версия SDK), выполняет их в каждом классе, который реализует, оборачивает или декорирует эти интерфейсы и не переопределяет их. Именно эти классы нужно проверить, и именно в них нужно переопределить метод по умолчанию, который обязан соблюдать инварианты класса, как это делает собственная обёртка JDK.[^jdk17u-collections]
- Когда вы публикуете интерфейс, добавление метода по умолчанию сохраняет связывание старых реализаций и, если он не сталкивается с ними, как показано выше, их работу, тогда как добавление абстрактного метода заставляет их бросать `AbstractMethodError` при его вызове. Документирование того, что делает метод по умолчанию, как это делает JDK в разделе «Implementation Requirements»,[^collection-removeif] говорит реализующим, нужно ли его переопределять.
- `AbstractMethodError`, `IncompatibleClassChangeError` и `IllegalAccessError` после обновления означают, что класс был скомпилирован против другой версии интерфейса, чем та, что выполняется; JLS гарантирует, что динамический поиск найдёт метод, только если всё было скомпилировано согласованно.[^jls-15-12-4-4]

### Скелетные реализации

Интерфейс со множеством методов дорого реализовывать напрямую. JDK сопровождает такие интерфейсы абстрактными классами, которые реализуют большинство методов на основе нескольких: `AbstractList` «provides a skeletal implementation of the `List` interface» («предоставляет скелетную реализацию (skeletal implementation) интерфейса `List`»), и немодифицируемому списку нужны только `get(int)` и `size()`.[^abstractlist-api]

```java title="LedgerView.java"
import java.util.AbstractList;
import java.util.List;

public class LedgerView extends AbstractList<Long> {
    private final long[] postingsCents;                  // e.g. read from a file, never copied

    LedgerView(long[] postingsCents) { this.postingsCents = postingsCents; }

    @Override public Long get(int index) { return postingsCents[index]; }
    @Override public int size() { return postingsCents.length; }

    public static void main(String[] args) {
        List<Long> view = new LedgerView(new long[] {1_500, -200, 3_000});
        System.out.println(view);                         // toString from AbstractCollection
        System.out.println(view.contains(-200L) + " " + view.indexOf(3_000L));
        System.out.println(view.subList(1, 3));
        System.out.println(view.equals(List.of(1_500L, -200L, 3_000L)));
        view.add(10L);                                    // not overridden
    }
}
```

Вывод:

```text
[1500, -200, 3000]
true 2
[-200, 3000]
true
Exception in thread "main" java.lang.UnsupportedOperationException
	at java.base/java.util.AbstractList.add(AbstractList.java:153)
	at java.base/java.util.AbstractList.add(AbstractList.java:111)
	at LedgerView.main(LedgerView.java:18)
```

Два метода дали полноценный `List`: обход, `contains`, `indexOf`, `subList`, `equals` и `hashCode` берутся из `AbstractList` и `AbstractCollection`, а `add(E)` вызывает `add(size(), e)`, который бросает `UnsupportedOperationException`, если его не переопределить.[^abstractlist-api] Этот шаблон сочетает сильные стороны обеих конструкций: вызывающие зависят от интерфейса, который может реализовать любой класс, а реализующие, которые могут расширить абстрактный класс, получают код даром. Он также делает то, чего не могут методы по умолчанию: `AbstractList` реализует `equals` и `hashCode`, а методу по умолчанию это запрещено.[^abstractlist-api][^jls-9-4-1-2] Диаграмма показывает вариант этого шаблона в JDK.[^abstractlist-api][^tut-abstract]

```mermaid
classDiagram
  class List~E~ {
    <<interface>>
  }
  class AbstractList~E~ {
    <<abstract>>
    +get(int) E*
    +size() int*
  }
  class ArrayList~E~
  class LedgerView
  List~E~ <|.. AbstractList~E~ : implements
  AbstractList~E~ <|-- ArrayList~E~ : extends
  AbstractList~E~ <|-- LedgerView : extends
```

### Интерфейсы как швы: порты и адаптеры

В платёжном сервисе бизнес-логика (проверки, маршрутизация, повторы, проводки) одна и та же, какой бы эквайер или API банка ни стоял за ней. Шаблон *порты и адаптеры* (ports and adapters) Алистера Кокберна, называемый также гексагональной архитектурой, решает эту задачу: приложение общается с внешним миром через порты, и для каждого порта адаптеры, специфичные для технологии, выполняют преобразование между приложением и одной технологией. Заявленная цель шаблона — позволить приложению одинаково управляться пользователями, программами, автоматическими тестами или пакетными скриптами и тестироваться в изоляции от устройств и баз данных, с которыми оно будет работать.[^cockburn] В собственном Java-примере Кокберна порт — это интерфейс (`RateRepository`), а приложение получает настоящий или mock-адаптер в своём конструкторе.[^cockburn] Та же форма для платёжного сервиса:

```java title="Checkout.java"
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class Checkout {
    interface PaymentGateway {                                   // the port
        String charge(String accountId, long cents);
    }

    static final class CardAcquirerGateway implements PaymentGateway {   // adapter
        public String charge(String accountId, long cents) { return "card-auth-" + cents; }
    }

    static final class SepaGateway implements PaymentGateway {           // adapter
        public String charge(String accountId, long cents) { return "sepa-dd-" + accountId; }
    }

    static final class FakeGateway implements PaymentGateway {           // test double
        final List<String> calls = new ArrayList<>();
        boolean decline;
        public String charge(String accountId, long cents) {
            calls.add(accountId + ":" + cents);
            if (decline) throw new IllegalStateException("declined");
            return "fake-ref";
        }
    }

    static final class CheckoutService {                         // knows only the port
        private final Map<String, PaymentGateway> gateways;
        CheckoutService(Map<String, PaymentGateway> gateways) { this.gateways = gateways; }

        String pay(String method, String accountId, long cents) {
            PaymentGateway gateway = gateways.get(method);
            if (gateway == null) return "rejected: no gateway for " + method;
            try {
                return "paid, ref " + gateway.charge(accountId, cents);
            } catch (IllegalStateException e) {
                return "failed: " + e.getMessage();
            }
        }
    }

    public static void main(String[] args) {
        CheckoutService prod = new CheckoutService(Map.of(
            "card", new CardAcquirerGateway(), "sepa", new SepaGateway()));
        System.out.println(prod.pay("card", "ACC-1", 4_200));
        System.out.println(prod.pay("sepa", "ACC-2", 9_900));
        System.out.println(prod.pay("crypto", "ACC-3", 100));

        FakeGateway fake = new FakeGateway();                    // what a unit test does
        fake.decline = true;
        CheckoutService underTest = new CheckoutService(Map.of("card", fake));
        System.out.println(underTest.pay("card", "ACC-9", 500) + " " + fake.calls);
    }
}
```

Вывод:

```text
paid, ref card-auth-4200
paid, ref sepa-dd-ACC-2
rejected: no gateway for crypto
failed: declined [ACC-9:500]
```

- **Шов.** `CheckoutService` получает свои шлюзы в конструкторе и называет только интерфейс, поэтому продакшен-код и тест выбирают реализации, не меняя его. Кокберн называет адаптер к «mock»-базе данных, которая находится в памяти, среди адаптеров порта базы данных.[^cockburn] Фреймворки автоматизируют это связывание ([Spring core: IoC и внедрение зависимостей](../../07-spring/spring-core/)), а библиотеки генерируют тестовые дублёры (test doubles; [Тестовые дублёры с Mockito](../../05-tooling/mockito/)).
- **Порт определяется своей целью.** Кокберн: «A port identifies a purposeful conversation» («Порт обозначает целенаправленный разговор»).[^cockburn] `charge(accountId, cents)` говорит, что нужно сервису; то, как вызывается HTTP API конкретного провайдера, остаётся внутри его адаптера. Почему окупаются небольшие интерфейсы, рассчитанные на клиента, и зависимость от абстракций, — тема урока [Принципы проектирования: SOLID](../solid/).
- **Интерфейс окупается там, где реализации могут различаться.** Преимущество, которое Java Tutorials называют для типов-интерфейсов, — смена реализации без изменения кода, который её использует.[^tut-set] Интерфейс для класса, у которого никогда не будет второй реализации, адаптера или тестового дублёра, добавляет тип без этого преимущества.

Диаграмма показывает зависимости в этом примере.

```mermaid
classDiagram
  class PaymentGateway {
    <<interface>>
    +charge(String, long) String
  }
  class CheckoutService
  class CardAcquirerGateway
  class SepaGateway
  class FakeGateway
  CheckoutService --> PaymentGateway : calls
  PaymentGateway <|.. CardAcquirerGateway
  PaymentGateway <|.. SepaGateway
  PaymentGateway <|.. FakeGateway
```

### invokeinterface и itable

Вызов через переменную типа интерфейса имеет режим вызова *interface*, и javac генерирует `invokeinterface`; через тип класса — `invokevirtual`.[^jls-15-12-3] `javap -c` для программы, которая вызывает `add` и `size` один раз через `ArrayList<String> array` и один раз через `List<String> list`, показывает (фрагмент, JDK 17):

```text
      13: invokevirtual #12                 // Method java/util/ArrayList.add:(Ljava/lang/Object;)Z
      20: invokeinterface #18,  2           // InterfaceMethod java/util/List.add:(Ljava/lang/Object;)Z
      30: invokeinterface #27,  1           // InterfaceMethod java/util/List.size:()I
      36: invokevirtual #31                 // Method java/util/ArrayList.size:()I
```

Другие формы из этого урока компилируются иначе: `FeePolicy.flat(25)` — это `invokestatic` метода интерфейса, а `CardPayment.super.label()` — `invokespecial` метода интерфейса (javap для обоих печатает `InterfaceMethod`).

Что делает `invokeinterface`:

- Он разрешает метод интерфейса, а затем **выбирает** метод для выполнения по классу объекта, точно так же, как `invokevirtual`: сначала класс и его суперклассы, затем максимально специфичные методы по умолчанию его суперинтерфейсов.[^jvms-invokeinterface][^jvms-5-4-6] Именно при выборе возникают ошибки из предыдущих разделов: `IncompatibleClassChangeError`, если класс не реализует интерфейс или конфликтуют два метода по умолчанию, `IllegalAccessError` для выбранного метода, который не является ни `public`, ни `private`, `AbstractMethodError`, если ничего конкретного не найдено.[^jvms-invokeinterface]
- В HotSpot связанный `invokevirtual` использует индекс в vtable: vtable класса начинается со слотов его суперкласса на тех же позициях, поэтому до цели доходят за две-три загрузки.[^hotspot-vcalls] Для интерфейсов нет такой схемы префиксов, которая размещала бы методы интерфейса по фиксированным смещениям в каждом реализующем классе. Для немономорфного вызова интерфейса itable-заглушка (itable stub) проходит по списку интерфейсов в классе получателя, чтобы найти нужный интерфейс, а затем обращается по индексу к itable этого интерфейса; вики насчитывает шесть обращений к памяти и два нелокальных перехода.[^hotspot-icalls]
- Большинство мест вызова интерфейсов мономорфны, и к ним применяются те же оптимизации, что и к виртуальным вызовам: дешёвая проверка класса и прямой вызов.[^hotspot-icalls] Поэтому программируйте на уровне интерфейсов, не беспокоясь об инструкции вызова; для скорости важно, сколько классов получателя видит горячее место вызова, как показывает мегаморфный пример в уроке [Наследование и полиморфизм](../inheritance-and-polymorphism/). Чтобы разобраться в решениях о встраивании, см. [JIT-оптимизации](../../09-jvm/jit-optimizations/).

## Частые ошибки и заблуждения

- **«Интерфейс — это просто абстрактный класс без кода».** Начиная с Java 8 у интерфейсов могут быть методы `default` и `static`, а начиная с Java 9 — `private`.[^jls8-9-4][^jls9-9-4] Чего у них по-прежнему быть не может — это состояния экземпляра и конструкторов.[^jls-9][^jls-9-1-5]
- **«Методы интерфейса имеют доступ на уровне пакета, если не написать модификатор».** Они неявно `public`, поэтому реализующий метод тоже должен быть `public`.[^jls-9-4][^jls-8-4-8-3]
- **«Поле в интерфейсе — это поле экземпляра каждого реализующего объекта».** Оно неявно `public static final`: одна константа на интерфейс.[^jls-9-3]
- **«`new Comparator<>() { ... }` создаёт экземпляр интерфейса».** Это объявление анонимного класса, который реализует интерфейс, и создание экземпляра этого класса.[^jls-15-9-1]
- **«У абстрактного класса не может быть конструктора».** Может, и конструктор выполняется при каждом создании объекта подкласса; не могут быть `abstract` только сами конструкторы.[^jls-8-1-1-1][^jls-8-8-3]
- **«У абстрактного класса обязательно есть абстрактные методы».** Класс можно объявить `abstract` и без них; тогда просто нельзя создать его экземпляр.[^jls-8-1-1-1]
- **«Класс, у которого есть все методы интерфейса, реализует его».** Реализует только класс (или его суперкласс), объявленный с `implements`.[^jls-9]
- **«Статические методы интерфейса наследуются, как статические методы суперкласса».** Они не наследуются ни реализующими классами, ни подынтерфейсами и должны вызываться как `Interface.method()`.[^jls-8-4-8][^jls-9-4-1][^jls-15-12-3]
- **«При двух методах по умолчанию Java выбирает первый интерфейс из списка `implements`».** Порядок списка не играет роли: побеждает метод класса, затем более специфичный интерфейс, а иначе код не компилируется.[^jls-8-4-8][^jls-8-4-8-4]
- **«Метод по умолчанию может дать `toString` или `equals` всем реализациям».** Метод по умолчанию, эквивалентный по переопределению (override-equivalent) публичному методу `Object`, — ошибка компиляции.[^jls-9-4-1-2]
- **«Добавление метода в интерфейс сразу ломает все старые реализации».** Оно сохраняет двоичную совместимость: старые классы по-прежнему загружаются и связываются и падают, только когда на них вызывают новый метод (`AbstractMethodError`); с методом по умолчанию они обычно продолжают работать, кроме столкновений из следующего пункта.[^jls-13-5-4][^jls-15-12-4-4]
- **«Добавлять метод по умолчанию всегда безопасно».** Существующий метод с той же сигнатурой незаметно переопределяет его, непубличный приводит к `IllegalAccessError`, а два несвязанных метода по умолчанию — к `IncompatibleClassChangeError` при вызове.[^jls-13-5-7][^jvms-invokeinterface]
- **«Интерфейс можно использовать с лямбдами благодаря `@FunctionalInterface`».** Функциональным является любой интерфейс ровно с одним абстрактным методом (не считая методов `Object`); аннотация лишь заставляет компилятор это проверить.[^jls-9-8][^jls-9-6-4-9]
- **«Вызовы интерфейсов медленные, поэтому на горячих путях используйте конкретные типы».** HotSpot обрабатывает мономорфные вызовы интерфейсов так же, как виртуальные; поиск по itable важен только в местах вызова, которые видят много классов получателя.[^hotspot-icalls]

## На собеседовании

### Junior

- Чем интерфейс отличается от абстрактного класса?
- Можно ли создать объект интерфейса? Абстрактного класса? Что создаёт `new Runnable() { ... }`?
- Какие модификаторы у полей и методов интерфейса, если не написать никаких?
- Сколько классов может расширять класс и сколько интерфейсов он может реализовывать?
- Зачем писать `List<String> list = new ArrayList<>()` вместо `ArrayList<String> list = new ArrayList<>()`?

### Middle

- Что такое методы по умолчанию и зачем их добавили в Java 8?
- Класс наследует два метода по умолчанию с одинаковой сигнатурой. Что произойдёт и как вызвать один из них?
- Для чего нужны статические и private-методы интерфейса? Можно ли вызвать статический метод интерфейса через объект?
- Когда вы выберете абстрактный класс, а не интерфейс? Приведите пример из JDK.
- Что такое функциональный интерфейс? Нужна ли ему `@FunctionalInterface`?
- Что такое маркерный интерфейс и что бы вы использовали вместо него сегодня?

### Senior

- Нужно добавить `refund` в интерфейс `PaymentGateway`, который реализуют пять команд. Как сделать это, ничего у них не сломав, и что всё ещё может пойти не так?
- После обновления общего SDK сервис бросает `AbstractMethodError: Receiver class X does not define or inherit an implementation of the resolved method ...`. Что произошло?
- Новый метод по умолчанию в библиотеке начинает вызываться на вашем классе, и клиенты видят неверные возвраты. Как это возможно и как от этого защититься?
- Как бы вы устроили сервис, работающий с тремя платёжными провайдерами, чтобы его можно было тестировать без них?
- Зачем JDK поставляет `AbstractList` рядом с `List`? Хватило бы методов по умолчанию?
- Медленнее ли вызов интерфейса, чем виртуальный вызов, в HotSpot? Когда это важно?

## Проверьте себя

### Junior

- [ ] Я могу объявить интерфейс, реализовать его в двух классах и написать методы, принимающие тип интерфейса
- [ ] Я могу написать абстрактный класс с конструктором и абстрактными методами и объяснить, почему `new` не работает для него и для интерфейса
- [ ] Я могу назвать неявные модификаторы полей и методов интерфейса и исправить ошибки компиляции из таблицы выше

### Middle

- [ ] Я могу написать методы интерфейса default, static и private и предсказать, какой метод выполнится, когда унаследовано несколько методов по умолчанию
- [ ] Я могу выбрать между интерфейсом и абстрактным классом для проекта и написать шаблонный метод с шагами `final` и `protected abstract`
- [ ] Я могу использовать `Comparable` и `Comparator` и объяснить, что делает интерфейс функциональным или маркерным

### Senior

- [ ] Я могу предсказать, как добавление, изменение или удаление метода интерфейса скажется на перекомпилированных и на существующих реализациях
- [ ] Я могу проверить обновление зависимости на новые методы по умолчанию, которые сталкиваются с инвариантами моих классов или обходят их
- [ ] Я могу спроектировать порт с несколькими адаптерами и тестовым дублёром и использовать скелетную реализацию там, где она экономит работу
- [ ] Я могу объяснить `invokeinterface` и диспетчеризацию через itable и когда вызовы интерфейсов стоят дороже виртуальных

## Что почитать дальше

- [The Java Language Specification, Chapter 9: Interfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html): члены, методы по умолчанию и правила наследования, с примерами.
- [The Java Language Specification, §13.5 Evolution of Interfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.5): какие изменения интерфейса сохраняют работоспособность старых двоичных файлов.
- [The Java Tutorials: Default Methods](https://docs.oracle.com/javase/tutorial/java/IandI/defaultmethods.html) и [Abstract Methods and Classes](https://docs.oracle.com/javase/tutorial/java/IandI/abstract.html): советы по проектированию, процитированные в этом уроке.
- [OpenJDK HotSpot Wiki: InterfaceCalls](https://wiki.openjdk.org/display/HotSpot/InterfaceCalls): как HotSpot диспетчеризует вызовы интерфейсов.
- [Alistair Cockburn: Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture/): порты и адаптеры от автора шаблона.

[^jls-9]: [Java Language Specification, Java SE 21, Chapter 9 Interfaces (introduction)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html)
[^jls-9-1-3]: [Java Language Specification, Java SE 21, §9.1.3 Superinterfaces and Subinterfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.1.3)
[^jls-9-1-5]: [Java Language Specification, Java SE 21, §9.1.5 Interface Body and Member Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.1.5)
[^jls-9-3]: [Java Language Specification, Java SE 21, §9.3 Field (Constant) Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.3)
[^jls-9-3-1]: [Java Language Specification, Java SE 21, §9.3.1 Initialization of Fields in Interfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.3.1)
[^jls-9-4]: [Java Language Specification, Java SE 21, §9.4 Method Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.4)
[^jls-9-4-1]: [Java Language Specification, Java SE 21, §9.4.1 Inheritance and Overriding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.4.1)
[^jls-9-4-1-2]: [Java Language Specification, Java SE 21, §9.4.1.2 Requirements in Overriding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.4.1.2)
[^jls-9-4-1-3]: [Java Language Specification, Java SE 21, §9.4.1.3 Inheriting Methods with Override-Equivalent Signatures](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.4.1.3)
[^jls-9-4-3]: [Java Language Specification, Java SE 21, §9.4.3 Interface Method Body](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.4.3)
[^jls-9-5]: [Java Language Specification, Java SE 21, §9.5 Member Class and Interface Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.5)
[^jls-9-6-4-9]: [Java Language Specification, Java SE 21, §9.6.4.9 `@FunctionalInterface`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6.4.9)
[^jls-9-6-4-4]: [Java Language Specification, Java SE 21, §9.6.4.4 `@Override`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6.4.4)
[^jls-9-7]: [Java Language Specification, Java SE 21, §9.7 Annotations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.7)
[^jls-9-8]: [Java Language Specification, Java SE 21, §9.8 Functional Interfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.8)
[^jls7-9-4]: [Java Language Specification, Java SE 7, §9.4 Abstract Method Declarations](https://docs.oracle.com/javase/specs/jls/se7/html/jls-9.html#jls-9.4)
[^jls8-9-4]: [Java Language Specification, Java SE 8, §9.4 Method Declarations (`default` and `static` modifiers)](https://docs.oracle.com/javase/specs/jls/se8/html/jls-9.html#jls-9.4)
[^jls9-9-4]: [Java Language Specification, Java SE 9, §9.4 Method Declarations (`private` modifier)](https://docs.oracle.com/javase/specs/jls/se9/html/jls-9.html#jls-9.4)
[^jls-6-6-2]: [Java Language Specification, Java SE 21, §6.6.2 Details on `protected` Access](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.6.2)
[^jls-8-1-1-1]: [Java Language Specification, Java SE 21, §8.1.1.1 `abstract` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.1)
[^jls-8-1-1-2]: [Java Language Specification, Java SE 21, §8.1.1.2 `sealed`, `non-sealed`, and `final` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.2)
[^jls-8-1-5]: [Java Language Specification, Java SE 21, §8.1.5 Superinterfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.5)
[^jls-8-4-3]: [Java Language Specification, Java SE 21, §8.4.3 Method Modifiers](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.3)
[^jls-8-4-3-1]: [Java Language Specification, Java SE 21, §8.4.3.1 `abstract` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.3.1)
[^jls-8-4-3-3]: [Java Language Specification, Java SE 21, §8.4.3.3 `final` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.3.3)
[^jls-8-4-8]: [Java Language Specification, Java SE 21, §8.4.8 Inheritance, Overriding, and Hiding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8)
[^jls-8-4-8-3]: [Java Language Specification, Java SE 21, §8.4.8.3 Requirements in Overriding and Hiding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.3)
[^jls-8-4-8-4]: [Java Language Specification, Java SE 21, §8.4.8.4 Inheriting Methods with Override-Equivalent Signatures](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.4)
[^jls-8-8-3]: [Java Language Specification, Java SE 21, §8.8.3 Constructor Modifiers](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.3)
[^jls-13-5-2]: [Java Language Specification, Java SE 21, §13.5.2 `sealed` and `non-sealed` Interfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.5.2)
[^jls-13-5-3]: [Java Language Specification, Java SE 21, §13.5.3 Superinterfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.5.3)
[^jls-13-5-4]: [Java Language Specification, Java SE 21, §13.5.4 Interface Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.5.4)
[^jls-13-5-7]: [Java Language Specification, Java SE 21, §13.5.7 Interface Method Declarations (Example 13.5.7-1)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.5.7)
[^jls-15-9-1]: [Java Language Specification, Java SE 21, §15.9.1 Determining the Class being Instantiated](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.9.1)
[^jls-15-12-1]: [Java Language Specification, Java SE 21, §15.12.1 Compile-Time Step 1: Determine Type to Search (`TypeName.super`)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.1)
[^jls-15-12-3]: [Java Language Specification, Java SE 21, §15.12.3 Compile-Time Step 3: Is the Chosen Method Appropriate? (static interface methods, invocation mode)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.3)
[^jls-15-12-4-4]: [Java Language Specification, Java SE 21, §15.12.4.4 Locate Method to Invoke](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.4)
[^jls-15-27-3]: [Java Language Specification, Java SE 21, §15.27.3 Type of a Lambda Expression](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27.3)
[^jvms-5-4-5]: [Java Virtual Machine Specification, Java SE 21, §5.4.5 Method Overriding](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.4.5)
[^jvms-5-4-6]: [Java Virtual Machine Specification, Java SE 21, §5.4.6 Method Selection](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.4.6)
[^jvms-invokeinterface]: [Java Virtual Machine Specification, Java SE 21, §6.5 `invokeinterface` (Description, Run-time Exceptions)](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.invokeinterface)
[^collection-removeif]: [Collection.removeIf(Predicate) (Java SE 21 API): Implementation Requirements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#removeIf(java.util.function.Predicate))
[^list-sort]: [List.sort(Comparator) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#sort(java.util.Comparator))
[^abstractlist-api]: [AbstractList (Java SE 21 API): class description and method details](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/AbstractList.html)
[^comparable-api]: [Comparable (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Comparable.html)
[^comparator-api]: [Comparator (Java SE 21 API): class description and method summary](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html)
[^functionalinterface-api]: [FunctionalInterface (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/FunctionalInterface.html)
[^randomaccess-api]: [RandomAccess (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/RandomAccess.html)
[^serializable-api]: [Serializable (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/Serializable.html)
[^thread-holdslock]: [Thread.holdsLock(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html#holdsLock(java.lang.Object))
[^jdk17u-collections]: [OpenJDK jdk17u, `java/util/Collections.java`: `SynchronizedCollection`, "Override default methods in Collection"](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/Collections.java)
[^jep-126]: [JEP 126: Lambda Expressions & Virtual Extension Methods (JDK 8), Description](https://openjdk.org/jeps/126)
[^jep-213]: [JEP 213: Milling Project Coin (JDK 9), private interface methods](https://openjdk.org/jeps/213)
[^hotspot-icalls]: [OpenJDK HotSpot Wiki: InterfaceCalls](https://wiki.openjdk.org/display/HotSpot/InterfaceCalls)
[^hotspot-vcalls]: [OpenJDK HotSpot Wiki: VirtualCalls](https://wiki.openjdk.org/display/HotSpot/VirtualCalls)
[^tut-usinginterface]: [The Java Tutorials: Implementing an Interface (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/usinginterface.html)
[^tut-abstract]: [The Java Tutorials: Abstract Methods and Classes, "Abstract Classes Compared to Interfaces" (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/abstract.html)
[^tut-multiple]: [The Java Tutorials: Multiple Inheritance of State, Implementation, and Type (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/multipleinheritance.html)
[^tut-defaultmethods]: [The Java Tutorials: Default Methods (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/defaultmethods.html)
[^tut-override]: [The Java Tutorials: Overriding and Hiding Methods, "Interface Methods" (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/override.html)
[^tut-set]: [The Java Tutorials: The Set Interface (written for JDK 8)](https://docs.oracle.com/javase/tutorial/collections/interfaces/set.html)
[^fowler-tm]: [Martin Fowler, Refactoring catalog: Form Template Method](https://refactoring.com/catalog/formTemplateMethod.html)
[^cockburn]: [Alistair Cockburn, Hexagonal Architecture (2005)](https://alistair.cockburn.us/hexagonal-architecture/)
