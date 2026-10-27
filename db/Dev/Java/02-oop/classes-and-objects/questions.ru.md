---
topic: java.oop.classes-and-objects
lang: ru
translation_of: questions.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-27
  checked_by: [verify-content]
---

# Вопросы: классы и объекты

> Ответьте на каждый вопрос, прежде чем открывать **Ответ**. Вопросы идут от junior- до senior-уровня, как и урок.

## `default-ctor-gone` Добавили конструктор

До вчерашнего дня у `Payment` не было конструктора, и другой код создавал платежи через `new Payment()`. Сегодня кто-то добавил в класс один конструктор:

<!-- snippet -->
```java
public class Payment {
    long amountCents;

    Payment(long amountCents) {
        this.amountCents = amountCents;
    }
}
```

Что произойдёт с уже существующей строкой `Payment p = new Payment();`, когда проект снова скомпилируют?

- (a) Она перестанет компилироваться: конструктора без параметров больше нет.
- (b) Она скомпилируется, и `amountCents` будет `0`, потому что Java всё равно добавляет конструктор без аргументов.
- (c) Она скомпилируется, но во время выполнения выбросит исключение, потому что конструктора без аргументов нет.
- (d) Она скомпилируется и вызовет `Payment(long)` со значением по умолчанию `0`.

<details>
<summary>Ответ</summary>

- (a) ✅ Java объявляет конструктор по умолчанию, только если в классе нет ни одного объявления конструктора. Как только появился `Payment(long)`, конструктора без аргументов нет, и javac сообщает, что `Payment(long)` нельзя применить без аргументов.[^jls-8-8-9]
- (b) ❌ Конструктор по умолчанию не добавляется «в дополнение»: он существует, только когда в классе не объявлено ни одного конструктора.[^jls-8-8-9]
- (c) ❌ Несоответствие обнаруживается при компиляции: конструктор для выражения создания экземпляра класса выбирается во время компиляции.[^jls-15-9-3]
- (d) ❌ Java никогда не подставляет значения по умолчанию вместо недостающих аргументов; значения по умолчанию бывают у полей и компонентов массивов, а не у параметров конструктора.[^jls-4-12-5]

</details>

## `shadowed-limit` Два конструктора, два лимита

Что выведет эта программа?

```java
public class Limits {
    long dailyCents;
    long monthlyCents;

    Limits(long dailyCents, long monthlyCents) {
        this.dailyCents = dailyCents;
        monthlyCents = monthlyCents;
    }

    Limits() {
        this(50_000, 500_000);
        dailyCents = dailyCents * 2;
    }

    public static void main(String[] args) {
        Limits a = new Limits(10_000, 90_000);
        Limits b = new Limits();
        System.out.println(a.dailyCents + " " + a.monthlyCents);
        System.out.println(b.dailyCents + " " + b.monthlyCents);
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
10000 0
100000 0
```

В конструкторе с двумя аргументами параметр `monthlyCents` скрывает поле, поэтому `monthlyCents = monthlyCents` присваивает параметр самому себе, а поле сохраняет значение по умолчанию `0`; `this.dailyCents` явно называет поле.[^jls-15-8-3][^jls-4-12-5] `Limits()` сначала выполняет `Limits(50_000, 500_000)` через `this(...)`, затем остаток своего тела. В этом теле `dailyCents` не скрыто параметром, значит, это поле: `50_000 * 2 = 100_000`.[^jls-8-8-7-1][^jls-12-5]

</details>

## `ticket-counter` Один счётчик, три билета

Что выведет эта программа?

```java
public class Tickets {
    static int issued;
    int number;

    Tickets() {
        issued++;
        number = issued;
    }

    public static void main(String[] args) {
        Tickets a = new Tickets();
        Tickets b = new Tickets();
        Tickets c = new Tickets();
        System.out.println(a.number + " " + b.number + " " + c.number + " " + Tickets.issued);
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
1 2 3 3
```

`issued` — `static`-поле: такая переменная ровно одна, сколько бы ни было объектов `Tickets`, поэтому каждый вызов конструктора увеличивает один и тот же счётчик.[^jls-8-3-1-1] `number` — переменная экземпляра: каждый новый объект получает свою, и она хранит значение счётчика на момент создания этого объекта.[^jls-8-3-1-1] Обе начинаются со значения по умолчанию `0`.[^jls-4-12-5]

</details>

## `static-context-fix` Исправляем «non-static variable»

Класс хранит счётчик для каждого объекта, но это не компилируется:

<!-- snippet -->
```java
public class Counter {
    int count;

    static void reset() {
        count = 0;
    }
}
```

```text
Counter.java:5: error: non-static variable count cannot be referenced from a static context
```

Какое изменение устраняет ошибку **и** сохраняет по одному счётчику на каждый объект `Counter`?

- (a) Объявить `count` как `static int count;`
- (b) Убрать `static` у `reset`, чтобы его вызывали у конкретного счётчика.
- (c) Написать `this.count = 0;` внутри `static`-метода.
- (d) Написать `Counter.count = 0;` внутри `static`-метода.

<details>
<summary>Ответ</summary>

- (a) ❌ Это скомпилируется, но тогда `count` будет ровно один на весь класс, общий для всех счётчиков, и смысл «по одному на объект» пропадёт.[^jls-8-3-1-1]
- (b) ✅ Метод экземпляра вызывается относительно объекта, который становится его текущим объектом, поэтому `count` в нём — поле именно этого счётчика.[^jls-8-4-3-2]
- (c) ❌ У `static`-метода нет текущего объекта: `this` в нём — ошибка компиляции.[^jls-8-4-3-2][^jls-15-8-3]
- (d) ❌ `count` — переменная экземпляра: у каждого объекта `Counter` своя, и общей для класса копии, которую можно присвоить через имя класса, нет. javac 17 сообщает для этого варианта ту же ошибку `non-static variable count`.[^jls-8-3-1-1]

</details>

## `identity-checks` Те же данные или тот же объект?

`Customer` — обычный класс с конструктором, который сохраняет email. Ни `Customer`, ни один из его суперклассов не переопределяет `equals`.

<!-- snippet -->
```java
Customer a = new Customer("ann@example.com");
Customer b = new Customer("ann@example.com");
Customer c = a;
```

Какие из этих выражений равны `true`? Выберите все подходящие варианты.

- (a) `a == b`
- (b) `a == c`
- (c) `a.equals(b)`
- (d) `a.equals(c)`
- (e) `b != c`

<details>
<summary>Ответ</summary>

- (a) ❌ Каждый `new` создаёт новый объект, а `==` для ссылок равно `true`, только когда обе ссылаются на один и тот же объект, какие бы данные в них ни были.[^jls-15-9-4][^jls-15-21-3]
- (b) ✅ `c = a` копирует ссылку, поэтому обе переменные ссылаются на один и тот же объект.[^jls-4-3-1][^jls-15-21-3]
- (c) ❌ Без переопределения `equals` — это метод из `Object`, который возвращает `true`, только если обе ссылки указывают на один и тот же объект.[^object-equals]
- (d) ✅ `a` и `c` ссылаются на один и тот же объект, поэтому `Object.equals` возвращает `true`.[^object-equals]
- (e) ✅ `b` и `c` ссылаются на разные объекты, поэтому `!=` равно `true`.[^jls-15-21-3]

</details>

## `explain-class-object` Класс, объект и static

Интервьюер спрашивает: «Чем класс отличается от объекта? И что меняется, когда поле или метод объявлены `static`?» Ответьте так, как ответили бы на собеседовании.

<details>
<summary>Ответ</summary>

**Образец ответа:** Класс — это объявление: он описывает поля, методы и конструкторы. Объект — это экземпляр класса, созданный через `new`; каждый `new` создаёт новый объект со своей копией каждого поля экземпляра, а переменная хранит ссылку на него. `static`-поле существует одно на класс, сколько бы ни было объектов, и создаётся при инициализации класса. `static`-метод вызывается без объекта, поэтому не может использовать `this` или напрямую поля экземпляра.[^jls-8][^jls-15-9-4][^jls-8-3-1-1][^jls-8-4-3-2]

- [i1] Класс объявляет поля, методы и конструкторы; объект — его экземпляр
- [i2] Каждый `new` создаёт отдельный объект со своими полями экземпляра
- [i3] Переменные хранят ссылки на объекты, поэтому две переменные могут ссылаться на один объект
- [i4] `static`-поле существует одно на класс и общее для всех экземпляров
- [i5] У `static`-метода нет текущего объекта, поэтому нет `this` и прямого доступа к полям экземпляра

</details>

## `init-order-block` Блок после конструкторов

Что выведет эта программа?

```java
public class Order {
    static String log(String s) {
        System.out.println(s);
        return s;
    }

    static class Parent {
        Parent() { log("Parent()"); }
    }

    static class Child extends Parent {
        String a = log("field a");

        Child() {
            this(1);
            log("Child()");
        }

        Child(int x) {
            log("Child(int)");
        }

        { log("block"); }
    }

    public static void main(String[] args) {
        new Child();
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
Parent()
field a
block
Child(int)
Child()
```

`Child()` начинается с `this(1)`, поэтому сначала обрабатывается `Child(int)`. Он начинается с неявного `super()`, поэтому первым выполняется `Parent()`. Затем выполняются инициализаторы полей и инициализаторы экземпляра `Child` в порядке текста (`field a`, затем блок, хотя блок записан после конструкторов), затем тело `Child(int)`, и только потом остаток `Child()`. Инициализаторы выполняются один раз, а не по разу на каждый конструктор цепочки.[^jls-12-5][^jls-8-8-7][^jls-8-6]

</details>

## `override-in-ctor` Правило комиссии, которое себя логирует

Что выведет эта программа?

```java
public class Fees {
    static class FeeRule {
        FeeRule() {
            System.out.println("rule loaded: " + describe());
        }

        String describe() { return "base"; }
    }

    static class PercentFee extends FeeRule {
        int basisPoints = 150;

        @Override
        String describe() { return basisPoints + " bp"; }
    }

    public static void main(String[] args) {
        PercentFee fee = new PercentFee();
        System.out.println("in use: " + fee.describe());
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
rule loaded: 0 bp
in use: 150 bp
```

У `PercentFee` есть конструктор по умолчанию, который вызывает `FeeRule()`. Во время создания объекта вызовы методов диспетчеризуются как обычно, поэтому `describe()` в `FeeRule()` выполняет переопределяющий метод `PercentFee` до того, как выполнился инициализатор поля `basisPoints = 150`; у поля ещё значение по умолчанию `0`. Более поздний вызов видит `150`.[^jls-12-5][^jls-8-8-9][^jls-4-12-5]

</details>

## `inner-from-static` Создаём внутренний объект в main

`Statement` — внутренний класс `Bank`:

<!-- snippet -->
```java
public class Bank {
    class Statement { }

    public static void main(String[] args) {
        Bank.Statement s = /* ? */;
    }
}
```

Какое выражение на месте `/* ? */` компилируется?

- (a) `new Bank.Statement()`
- (b) `Bank.this.new Statement()`
- (c) `new Bank().new Statement()`
- (d) `new Statement(this)`

<details>
<summary>Ответ</summary>

- (a) ❌ Квалифицированное имя класса не даёт объемлющего экземпляра. Неквалифицированное создание внутреннего класса-члена в статическом контексте — ошибка компиляции; javac 17 сообщает `non-static variable this cannot be referenced from a static context`.[^jls-15-9-2]
- (b) ❌ Квалифицированный `this` — ошибка компиляции в статическом контексте, а `main` — `static`-метод.[^jls-15-8-4]
- (c) ✅ Квалифицированное создание экземпляра класса использует значение выражения перед `.new` как непосредственно объемлющий экземпляр, здесь — новый `Bank`.[^jls-15-9-2]
- (d) ❌ `this` в статическом контексте запрещён, а объемлющий экземпляр в исходном коде не передаётся как обычный аргумент.[^jls-15-8-3][^jls-15-9-2]

</details>

## `capture-rules` Какие строки компилируются?

<!-- snippet -->
```java
Runnable task(String paymentId, int maxAttempts) {
    String prefix = "payment ";
    int attempt = 0;
    attempt++;
    final String region;
    region = "eu";
    String status = "NEW";
    Runnable r = new Runnable() {
        public void run() {
            System.out.println(prefix + paymentId);   // (a)
            System.out.println(attempt);              // (b)
            System.out.println(region);               // (c)
            System.out.println(status);               // (d)
            System.out.println(maxAttempts);          // (e)
        }
    };
    status = "SENT";
    return r;
}
```

Какие из отмеченных строк внутри анонимного класса принимает компилятор? Выберите все подходящие варианты.

- (a) строка (a)
- (b) строка (b)
- (c) строка (c)
- (d) строка (d)
- (e) строка (e)

<details>
<summary>Ответ</summary>

Локальная переменная или параметр, которые внутренний класс использует, но не объявляет, должны быть `final` или фактически финальными, и до тела внутреннего класса они должны быть определённо присвоены.[^jls-8-1-3][^jls-4-12-4] javac 17 сообщает о строках (b) и (d): `local variables referenced from an inner class must be final or effectively final`.

- (a) ✅ `prefix` и параметру `paymentId` никогда не присваивают значение после инициализации, поэтому обе фактически финальны.[^jls-4-12-4]
- (b) ❌ `attempt++` снова присваивает значение `attempt`, поэтому она не фактически финальная.[^jls-4-12-4]
- (c) ✅ `region` объявлена `final` и присвоена один раз, до анонимного класса.[^jls-4-12-4][^jls-8-1-3]
- (d) ❌ `status = "SENT"` после анонимного класса тоже считается: переменная, которой где-либо после инициализации присваивают значение, не фактически финальная.[^jls-4-12-4]
- (e) ✅ Параметру `maxAttempts` никогда не присваивают значение, поэтому он фактически финальный.[^jls-4-12-4]

</details>

## `builder-kind` Где объявить builder

У класса `Money` появляется builder. Другие классы должны иметь возможность написать `new Money.Builder().amount(500).currency("EUR").build()`, не имея перед этим объекта `Money`. Как объявить `Builder`?

- (a) Как статический вложенный класс внутри `Money`.
- (b) Как внутренний класс-член (`class Builder`, без `static`) внутри `Money`.
- (c) Как локальный класс внутри метода `Money`.
- (d) Как анонимный класс, созданный в инициализаторе поля `Money`.

<details>
<summary>Ответ</summary>

- (a) ✅ У статического вложенного класса нет объемлющего экземпляра, поэтому для `new Money.Builder()` объект `Money` не нужен.[^jls-8-1-1-4]
- (b) ❌ Для создания внутреннего класса-члена нужен объемлющий экземпляр (`someMoney.new Builder()`), а его-то у вызывающего кода и нет.[^jls-15-9-2]
- (c) ❌ Локальный класс можно назвать по имени только внутри его блока, поэтому другие классы не смогут написать `Money.Builder`.[^jls-6-3][^jls-14-3]
- (d) ❌ У анонимного класса нет имени, которое другой код мог бы использовать в `new Money.Builder()`.[^jls-15-9-5][^jls-14-3]

</details>

## `explain-init-order` Что выполняется при вызове new

Интервьюер спрашивает: «Когда вы пишете `new Child()`, а `Child` наследует `Parent`, что выполняется и в каком порядке? Что меняется, если конструктор начинается с `this(...)`?» Ответьте так, как ответили бы на собеседовании.

<details>
<summary>Ответ</summary>

**Образец ответа:** Если классы ещё не инициализированы, сначала выполняются их статические инициализаторы, начиная с суперкласса. Затем выделяется память под все поля `Child` и `Parent`, и каждое поле получает значение по умолчанию. Вычисляются аргументы, и начинает работу конструктор. Если он начинается с `this(...)`, сначала обрабатывается тот конструктор. Иначе сначала выполняется конструктор суперкласса, явно или неявно, вплоть до `Object`. Затем в порядке текста выполняются инициализаторы полей и блоки инициализации экземпляра `Child`, и наконец остаток тела конструктора. При цепочке `this(...)` инициализаторы выполняются один раз. Метод, переопределённый в `Child` и вызванный из `Parent()`, видит поля `Child` со значениями по умолчанию.[^jls-12-4-1][^jls-12-5][^jls-15-9-4]

- [i1] Инициализация класса (статические инициализаторы) происходит до первого экземпляра, начиная с суперкласса
- [i2] При выделении памяти все поля получают значения по умолчанию
- [i3] Конструктор суперкласса выполняется до инициализаторов полей и блоков подкласса
- [i4] Инициализаторы полей и блоки инициализации экземпляра выполняются в порядке текста, затем остаток тела конструктора
- [i5] `this(...)` сначала делегирует, а инициализаторы всё равно выполняются только один раз
- [i6] Переопределённый метод, вызванный из конструктора суперкласса, видит значения по умолчанию

</details>

## `growing-listeners` Сессия, которая никуда не уходит

Платёжный сервис создаёт `CheckoutSession` на каждое оформление заказа. Её конструктор подписывается на глобальную шину событий, которая живёт столько же, сколько приложение, и никто никогда не отписывается:

<!-- snippet -->
```java
class CheckoutSession {
    private final byte[] receiptPdf = new byte[2_000_000];
    private final String id;

    CheckoutSession(String sessionId, EventBus bus) {
        this.id = sessionId;
        bus.subscribe(new Listener() {
            public void onEvent(Event e) {
                log.info("session {} got {}", id, e);
            }
        });
    }
}
```

Через несколько дней объём живой кучи после полных сборок продолжает расти, а `jcmd <pid> GC.class_histogram` показывает сотни тысяч экземпляров `CheckoutSession` и `CheckoutSession$1` и гигабайты `[B`. В чём причина?

- (a) Каждый анонимный слушатель хранит свою объемлющую `CheckoutSession`, а шина держит достижимыми всех слушателей, поэтому все сессии вместе с их PDF остаются достижимыми.
- (b) `CheckoutSession` и её слушатель ссылаются друг на друга, а сборщик мусора не может освободить объекты, которые образуют цикл ссылок.
- (c) Молодое поколение слишком маленькое, поэтому короткоживущие сессии попадают в старое поколение и никогда не собираются.
- (d) Escape-анализ выключен, поэтому поля `byte[]` выделяются в куче, а не на стеке.

<details>
<summary>Ответ</summary>

- (a) ✅ Слушатель читает `id` — поле сессии (параметр конструктора называется `sessionId`), поэтому ему нужен объемлющий экземпляр, и javac хранит эту ссылку в слушателе в любой версии JDK.[^jls-8-1-3][^jdk18-outer-this] Приложение, которое непреднамеренно удерживает такие ссылки, руководство по устранению неполадок называет утечкой памяти; растущий живой набор и растущие счётчики экземпляров в последовательных гистограммах — её симптомы.[^tsg-leaks] Исправление — отписываться, когда сессия заканчивается, и подписывать статический вложенный слушатель, который хранит только то, что ему нужно.[^jls-8-1-1-4]
- (b) ❌ Объект становится мусором, когда до него больше нельзя добраться ни по одной ссылке из живого объекта; цикл, на который не указывает ничего живого, недостижим и может быть собран. Здесь на слушателя указывает шина, а она жива.[^gc-generations]
- (c) ❌ Объекты в старом поколении тоже собираются — полными сборками. Гистограмма по умолчанию учитывает только достижимые объекты, поэтому эти экземпляры пережили сборки потому, что на них что-то ссылается, а не из-за своего поколения.[^gc-generations][^jcmd]
- (d) ❌ Escape-анализ HotSpot никогда не заменяет выделение в куче выделением на стеке, а массив, сохранённый в поле ускользнувшего объекта, не является кандидатом на устранение выделения.[^hotspot-ea]

</details>

## `escaped-quoter` null вместо валютной пары в final-поле

Сервис курсов иногда пишет в лог `null = 1.0842`. Класс `Quoter` выглядит так, а `RateFeed.subscribe` сразу отправляет новому слушателю последний известный курс, иногда в другом потоке:

<!-- snippet -->
```java
final class Quoter implements Listener {
    private final String pair;

    Quoter(String pair, RateFeed feed) {
        feed.subscribe(this);
        this.pair = pair;
    }

    public void onRate(String rate) {
        log.info(pair + " = " + rate);
    }
}
```

Какое изменение устраняет проблему?

- (a) Оставить в конструкторе только `this.pair = pair;` и подписываться из статического фабричного метода после того, как `new Quoter(pair)` вернул управление.
- (b) Объявить `pair` как `volatile` вместо `final`.
- (c) Оставить код как есть: класс уже `final`, поэтому никакой подкласс не может увидеть его недостроенным.
- (d) Перехватывать `NullPointerException` в `onRate` и повторно отправлять курс позже.

<details>
<summary>Ответ</summary>

- (a) ✅ Модель использования `final`-полей в JLS — присваивать их в конструкторе и не записывать ссылку на объект туда, где её может увидеть другой поток, до завершения конструктора; тогда каждый поток видит правильно инициализированные `final`-поля. Публикация из фабрики после создания объекта этой модели следует.[^jls-17-5]
- (b) ❌ Ссылка ускользает до того, как выполняется `this.pair = pair`, поэтому callback может сработать до того, как поле вообще будет присвоено, в этом потоке или в другом. `volatile` не меняет порядок инструкций в конструкторе; с `volatile` вместо `final` `RateFeed` из урока по-прежнему печатает `null = 1.0842`.[^jls-4-12-5]
- (c) ❌ Проблема здесь не в подклассе: сам конструктор выдаёт `this` наружу до того, как присвоит поле.[^jls-17-5][^jls-4-12-5]
- (d) ❌ Конкатенация строк превращает ссылку `null` в `"null"` без исключения, поэтому перехватывать нечего, а объект так и остаётся некорректно опубликованным.[^jls-4-3-1][^jls-17-5]

</details>

## `escape-analysis-facts` Что делает escape-анализ в HotSpot

Коллега объясняет escape-анализ на код-ревью. Какие из его утверждений верны для HotSpot (JDK 17 или 21)? Выберите все подходящие варианты.

- (a) Серверный компилятор может устранить выделение памяти под объект, который не ускользает из скомпилированного кода.
- (b) Объекты, которые не ускользают, переносятся из кучи на стек.
- (c) Escape-анализ включён по умолчанию; `-XX:-DoEscapeAnalysis` его выключает.
- (d) Объект, сохранённый в `static`-поле, всё равно может быть скалярно заменён, если он маленький.

<details>
<summary>Ответ</summary>

- (a) ✅ После escape-анализа серверный компилятор удаляет из сгенерированного кода выделения скалярно заменяемых (*NoEscape*) объектов.[^hotspot-ea]
- (b) ❌ В руководстве HotSpot прямо сказано, что он не заменяет выделение в куче выделением на стеке; он убирает выделение.[^hotspot-ea]
- (c) ✅ В документации инструмента `java` флаг `-XX:+DoEscapeAnalysis` описан как включённый по умолчанию, а `-XX:-DoEscapeAnalysis` — как способ его выключить.[^java-ea]
- (d) ❌ Объект, сохранённый в `static`-поле, ускользает глобально (*GlobalEscape*), каким бы ни был его размер; скалярно заменяемыми бывают только объекты *NoEscape*.[^hotspot-ea]

</details>

## `double-brace-cache` Map заголовков, которая не сериализуется

Spring-сервис строит заголовки запроса так (`merchantId` — поле `PaymentService`) и кладёт map в распределённый кэш, который сериализует значения:

<!-- snippet -->
```java
Map<String, String> headers(String requestId) {
    return new HashMap<>() {{
        put("X-Request-Id", requestId);
        put("X-Merchant", merchantId);
    }};
}
```

Запись в кэш падает с `java.io.NotSerializableException: PaymentService`. Почему?

- (a) Двойные фигурные скобки объявляют анонимный подкласс `HashMap`, объекты которого хранят ссылку на объемлющий `PaymentService`, поэтому при сериализации map сериализация пытается записать и сервис.
- (b) `HashMap` не реализует `Serializable`, поэтому любой `HashMap` не сериализуется.
- (c) В анонимном классе не объявлен `serialVersionUID`, а сериализуемый класс без него сериализовать нельзя.
- (d) Map, созданная в методе экземпляра, привязана к потоку этого экземпляра, и другой поток не может её записать.

<details>
<summary>Ответ</summary>

- (a) ✅ `new HashMap<>() {{ ... }}` объявляет анонимный класс, инициализатор экземпляра которого вызывает `put`. Поскольку он создаётся в методе экземпляра, объемлющим экземпляром его объектов становится сервис, и javac из JDK 18+ всё равно хранит эту ссылку, потому что класс сериализуемый (а здесь он ещё и читает поле `merchantId`). Спецификация сериализации предупреждает, что экземпляры внутренних классов держат неявные не-transient ссылки на свои объемлющие экземпляры, которые тоже сериализуются; а сервис не сериализуем.[^jls-15-9-5][^jls-15-9-2][^jdk18-outer-this][^serialization-inner]
- (b) ❌ `HashMap` реализует `Serializable`.[^hashmap]
- (c) ❌ Если сериализуемый класс не объявляет `serialVersionUID`, среда сериализации вычисляет значение по умолчанию; его отсутствие не вызывает `NotSerializableException`.[^serializable]
- (d) ❌ `NotSerializableException` выбрасывается, когда экземпляр должен реализовывать `Serializable`, и сообщение — это имя этого класса: `PaymentService`, а не что-то о потоках.[^not-serializable]

</details>

## `explain-object-pool` Пул объектов Money

Коллега предлагает пул изменяемых объектов `Money` в платёжном сервисе, «потому что создавать новый `Money` на каждое вычисление медленно». Сегодня эти объекты маленькие и короткоживущие. Как вы оцените предложение? Ответьте так, как ответили бы на собеседовании на senior-позицию.

<details>
<summary>Ответ</summary>

**Образец ответа:** Сначала измерить: выделение памяти в HotSpot идёт по быстрому пути в локальном буфере выделения потока, а escape-анализ JIT-компилятора, возможно, уже убирает выделения объектов, которые не ускользают. Короткоживущие объекты дёшево собирать, потому что сборка молодого поколения стоит примерно пропорционально числу живых объектов, а большинство объектов умирает молодыми. Объекты из пула, наоборот, живут долго: их копируют между survivor-областями, их могут переместить в старое поколение, и они добавляют работы полным сборкам. Пул изменяемых объектов ещё и приносит риски общего изменяемого состояния и объектов, которые берут для повторного использования, пока они ещё заняты. Поэтому без измерения (скорость выделения на запрос, журналы GC, профилировщик), которое показывает, что узкое место — именно выделения, я бы оставил неизменяемые короткоживущие объекты `Money`.[^glossary-tlab][^hotspot-ea][^gc-generations][^thread-alloc]

- [i1] Сначала измерить: скорость выделения или байты на операцию, журналы GC или профилировщик
- [i2] Выделение памяти — быстрый путь в буфере потока (TLAB)
- [i3] Escape-анализ, возможно, уже убирает выделения объектов, которые не ускользают
- [i4] Короткоживущие объекты дёшево собирать: сборки молодого поколения стоят пропорционально живым объектам
- [i5] Объекты пула становятся долгоживущими: копирование между survivor-областями, старое поколение, полные сборки
- [i6] Пул изменяемых объектов добавляет общее изменяемое состояние и ошибки повторного использования ещё занятых объектов

</details>

[^jls-4-3-1]: [Java Language Specification, Java SE 21, §4.3.1 Objects](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.3.1)
[^jls-4-12-4]: [Java Language Specification, Java SE 21, §4.12.4 `final` Variables (effectively final)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4)
[^jls-4-12-5]: [Java Language Specification, Java SE 21, §4.12.5 Initial Values of Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.5)
[^jls-6-3]: [Java Language Specification, Java SE 21, §6.3 Scope of a Declaration](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.3)
[^jls-8]: [Java Language Specification, Java SE 21, Chapter 8 Classes (introduction)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html)
[^jls-8-1-1-4]: [Java Language Specification, Java SE 21, §8.1.1.4 `static` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.4)
[^jls-8-1-3]: [Java Language Specification, Java SE 21, §8.1.3 Inner Classes and Enclosing Instances](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.3)
[^jls-8-3-1-1]: [Java Language Specification, Java SE 21, §8.3.1.1 `static` Fields](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.3.1.1)
[^jls-8-4-3-2]: [Java Language Specification, Java SE 21, §8.4.3.2 `static` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.3.2)
[^jls-8-6]: [Java Language Specification, Java SE 21, §8.6 Instance Initializers](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.6)
[^jls-8-8-7]: [Java Language Specification, Java SE 21, §8.8.7 Constructor Body](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.7)
[^jls-8-8-7-1]: [Java Language Specification, Java SE 21, §8.8.7.1 Explicit Constructor Invocations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.7.1)
[^jls-8-8-9]: [Java Language Specification, Java SE 21, §8.8.9 Default Constructor](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.9)
[^jls-12-4-1]: [Java Language Specification, Java SE 21, §12.4.1 When Initialization Occurs](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.4.1)
[^jls-12-5]: [Java Language Specification, Java SE 21, §12.5 Creation of New Class Instances](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.5)
[^jls-14-3]: [Java Language Specification, Java SE 21, §14.3 Local Class and Interface Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.3)
[^jls-15-8-3]: [Java Language Specification, Java SE 21, §15.8.3 `this`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.8.3)
[^jls-15-8-4]: [Java Language Specification, Java SE 21, §15.8.4 Qualified `this`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.8.4)
[^jls-15-9-3]: [Java Language Specification, Java SE 21, §15.9.3 Choosing the Constructor and its Arguments](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.9.3)
[^jls-15-9-2]: [Java Language Specification, Java SE 21, §15.9.2 Determining Enclosing Instances](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.9.2)
[^jls-15-9-4]: [Java Language Specification, Java SE 21, §15.9.4 Run-Time Evaluation of Class Instance Creation Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.9.4)
[^jls-15-9-5]: [Java Language Specification, Java SE 21, §15.9.5 Anonymous Class Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.9.5)
[^jls-15-21-3]: [Java Language Specification, Java SE 21, §15.21.3 Reference Equality Operators `==` and `!=`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.3)
[^jls-17-5]: [Java Language Specification, Java SE 21, §17.5 `final` Field Semantics](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.5)
[^object-equals]: [Object.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#equals(java.lang.Object))
[^hashmap]: [HashMap (Java SE 21 API): All Implemented Interfaces](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)
[^serializable]: [Serializable (Java SE 21 API): serialVersionUID](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/Serializable.html)
[^not-serializable]: [NotSerializableException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/NotSerializableException.html)
[^thread-alloc]: [com.sun.management.ThreadMXBean.getCurrentThreadAllocatedBytes() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html#getCurrentThreadAllocatedBytes())
[^java-ea]: [JDK 21 Tool Specifications: java, Advanced JIT Compiler Options (`-XX:+DoEscapeAnalysis`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#advanced-jit-compiler-options-for-java)
[^jcmd]: [JDK 21 Tool Specifications: jcmd, `GC.class_histogram`](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html)
[^jdk18-outer-this]: [JDK 18 Release Notes: Enclosing Instance Fields Omitted from Inner Classes That Don't Use Them](https://www.oracle.com/java/technologies/javase/18-relnote-issues.html)
[^serialization-inner]: [Java Object Serialization Specification (Java SE 21), §1.10 The Serializable Interface (note on inner classes)](https://docs.oracle.com/en/java/javase/21/docs/specs/serialization/serial-arch.html#the-serializable-interface)
[^hotspot-ea]: [Java SE 21 HotSpot Virtual Machine Guide: Escape Analysis](https://docs.oracle.com/en/java/javase/21/vm/java-hotspot-virtual-machine-performance-enhancements.html)
[^gc-generations]: [Java SE 21 Garbage Collection Tuning Guide: Garbage Collector Implementation (Generational Garbage Collection, Generations)](https://docs.oracle.com/en/java/javase/21/gctuning/garbage-collector-implementation1.html)
[^tsg-leaks]: [Java SE 21 Troubleshooting Guide: Troubleshoot Memory Leaks](https://docs.oracle.com/en/java/javase/21/troubleshoot/troubleshooting-memory-leaks.html)
[^glossary-tlab]: [HotSpot Glossary of Terms: TLAB](https://openjdk.org/groups/hotspot/docs/HotSpotGlossary.html)

