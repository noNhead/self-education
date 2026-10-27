---
id: java.oop.classes-and-objects
lang: ru
title: "Классы и объекты"
outcomes:
  junior:
    - "Писать класс с полями, конструкторами и методами"
    - "Объяснять разницу между классом и объектом"
    - "Правильно использовать статические члены"
  middle:
    - "Предсказывать порядок, в котором выполняются инициализаторы полей, блоки инициализации и конструкторы, включая this(...) и super(...)"
    - "Выбирать между статическим вложенным, внутренним, локальным и анонимным классом и объяснять, что захватывает каждый из них"
  senior:
    - "Находить утечки памяти из-за внутренних и анонимных классов, которые держат объемлющий экземпляр достижимым"
    - "Объяснять, почему публикация this до завершения конструктора ломает объекты, включая final-поля, и создавать объекты безопасно"
    - "Объяснять, сколько стоит выделение памяти под объект в HotSpot, и измерять его"
translation_of: README.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-27
  checked_by: [verify-content]
---

# Классы и объекты

> **Почему это важно:** Java-программы строятся из классов, и большая часть данных, с которыми они работают, хранится в объектах этих классов. Junior-разработчику классы, конструкторы и `static` нужны, чтобы писать повседневный код. Middle-разработчику нужны точный порядок инициализации и правила вложенных классов, чтобы отлаживать поля, которые неожиданно оказываются `null` или нулём. Senior-инженеру нужно знать, сколько стоят объекты, почему анонимный слушатель может удерживать в памяти мегабайты и почему объект, ссылка на который ускользнула из конструктора, другой код может увидеть недостроенным.

## TL;DR

- **Класс** объявляет поля, методы и конструкторы; **объект** — это экземпляр класса, созданный через `new`, и каждое вычисление `new` создаёт новый объект.[^jls-8][^jls-4-3-1][^jls-15-9-4]
- **Поля экземпляра** существуют по одному на объект; **`static`-поле** существует одно на класс, сколько бы ни было объектов. У `static`-метода нет текущего объекта, поэтому в нём нельзя использовать `this`.[^jls-8-3-1-1][^jls-8-4-3-2]
- **Конструктор по умолчанию** Java объявляет только тогда, когда в классе не объявлено ни одного конструктора. `this(...)` вызывает другой конструктор того же класса и должен быть первой инструкцией (до JDK 25, который ослабляет это правило).[^jls-8-8-9][^jls-8-8-7][^jep513]
- При создании объекта выполняется по порядку: поля получают значения по умолчанию, затем работает конструктор суперкласса, затем инициализаторы полей и блоки инициализации экземпляра в порядке их записи в тексте, затем остаток тела конструктора.[^jls-12-5]
- **Внутренний класс** (вложенный класс, не являющийся `static`, в том числе локальные и анонимные классы) связан с объемлющим экземпляром. javac хранит эту ссылку в синтетическом поле (начиная с JDK 18 — только если внутренний класс её использует или является сериализуемым), поэтому долгоживущий внутренний объект может держать свой внешний объект достижимым.[^jls-8-1-3][^jdk18-outer-this]
- Объект, ссылка `this` на который ускользнула до завершения конструктора, могут увидеть со значениями по умолчанию, даже в `final`-полях. В HotSpot есть быстрый путь выделения памяти в буфере потока, а его escape-анализ может полностью убрать некоторые выделения.[^jls-17-5][^glossary-tlab][^hotspot-ea]

## Junior: классы, объекты, конструкторы и статические члены

### Класс описывает, объект существует

Объявление класса определяет новый класс и описывает, как он реализован.[^jls-8] В его теле объявляются **поля** (данные), **методы** (код) и **конструкторы** (они инициализируют новые объекты), а также инициализаторы и вложенные классы, о которых речь пойдёт дальше в этом уроке.[^jls-8]

**Объект** — это экземпляр класса или массив.[^jls-4-3-1] Экземпляр класса создаётся выражением создания экземпляра класса (class instance creation expression) `new ИмяКласса(аргументы)`, и значение этого выражения — ссылка на новый объект.[^jls-15-9][^jls-15-9-4] Каждый раз, когда вычисляется `new`, создаётся новый объект, поэтому у одного класса может быть сколько угодно объектов, и у каждого своя копия полей экземпляра.[^jls-15-9-4][^jls-8-3-1-1]

Вот небольшой класс банковского счёта. Прочитайте комментарии: они называют части, которые этот раздел объясняет дальше.

```java title="Account.java"
public class Account {
    static int created = 0;              // one variable for the whole class

    final String id;                     // one variable per object
    final String currency;
    long balanceCents;

    Account(String id, String currency, long balanceCents) {
        this.id = id;                    // this.id is the field, id is the parameter
        this.currency = currency;
        this.balanceCents = balanceCents;
        created++;
    }

    Account(String id) {
        this(id, "EUR", 0);              // delegate to the other constructor
    }

    void deposit(long cents) {
        balanceCents += cents;
    }

    public static void main(String[] args) {
        Account a = new Account("A-1", "USD", 500);
        Account b = new Account("B-2");
        a.deposit(250);
        System.out.println(a.id + " " + a.currency + " " + a.balanceCents);
        System.out.println(b.id + " " + b.currency + " " + b.balanceCents);
        System.out.println("created: " + Account.created);
    }
}
```

Вывод:

```text
A-1 USD 750
B-2 EUR 0
created: 2
```

Диаграмма показывает состояние в конце: один класс с одной переменной `created` и два объекта, у каждого свои `id`, `currency` и `balanceCents`.[^jls-8-3-1-1]

```mermaid
flowchart TB
  cls["класс Account (static created = 2)"]
  a["объект a: id A-1, USD, 750"]
  b["объект b: id B-2, EUR, 0"]
  cls -->|"new Account(...)"| a
  cls -->|"new Account(...)"| b
```

`a.deposit(250)` изменил только `a`. Метод экземпляра (instance method) всегда вызывается относительно объекта, который на время вызова становится текущим объектом.[^jls-8-4-3-2] Сами методы (параметры, перегрузка, возвращаемые значения) разобраны в уроке [Методы и передача параметров](../../01-basics/methods/).

### Поля и их значения по умолчанию

Когда объект создаётся, каждое поле экземпляра сначала получает **значение по умолчанию** (default value): `0` для числовых типов, `false` для `boolean`, `'\u0000'` для `char` и `null` для любого ссылочного типа.[^jls-4-12-5] Поэтому не-`final` поле, которому вы ничего не присвоили, — это не «мусор» и не ошибка компиляции: оно равно нулю, `false` или `null`. С локальными переменными иначе: значения по умолчанию у них нет, об этом урок [Переменные, примитивные и ссылочные типы](../../01-basics/variables-and-types/).

У поля может быть **инициализатор** (initializer), например `long limit = 1_000;`. Для поля экземпляра он выполняется каждый раз при создании объекта, для `static`-поля — один раз, когда инициализируется класс.[^jls-8-3-2]

`final`-полю можно присвоить значение только один раз.[^jls-4-12-4] Если у него нет инициализатора (**пустая final-переменная** (blank final), как `id` выше), оно должно быть определённо присвоено к концу каждого конструктора, иначе класс не скомпилируется.[^jls-8-3-1-2] Конструктор, который начинается с `this(...)`, считается присвоившим его, потому что это делает вызываемый им конструктор.[^jls-16-9] `final`-поле со ссылкой всегда ссылается на один и тот же объект, но сам объект по-прежнему может меняться;[^jls-4-12-4] как сделать неизменяемым весь объект, рассказывает урок [Неизменяемые объекты](../immutability/).

### Конструкторы

**Конструктор** называется так же, как его класс, и выглядит как метод без типа результата.[^jls-8-8] Он не является членом класса: конструкторы никогда не наследуются, и вызов метода никогда не вызывает конструктор. Конструкторы вызываются через `new`, через `this(...)` или `super(...)` в других конструкторах и неявно ещё в нескольких случаях, например при конкатенации строк.[^jls-8-8]

**Конструктор по умолчанию** (default constructor). Если в классе не объявлено ни одного конструктора, Java объявляет его сама. Для обычного класса верхнего уровня у него нет параметров, а его тело только вызывает конструктор суперкласса без аргументов.[^jls-8-8-9] Как только вы объявляете любой конструктор, конструктора по умолчанию больше нет:

<!-- snippet -->
```java title="Payment.java"
public class Payment {
    long amountCents;

    Payment(long amountCents) {
        this.amountCents = amountCents;
    }

    public static void main(String[] args) {
        Payment p = new Payment();
    }
}
```

javac из JDK 17 его отвергает:

```text
Payment.java:9: error: constructor Payment in class Payment cannot be applied to given types;
        Payment p = new Payment();
                    ^
  required: long
  found:    no arguments
  reason: actual and formal argument lists differ in length
1 error
```

Если `new Payment()` тоже нужен, объявите конструктор без параметров сами.

**`this` и сокрытие.** Внутри конструктора или метода экземпляра ключевое слово `this` — это ссылка на текущий объект: на создаваемый объект или на тот, у которого вызван метод.[^jls-15-8-3] Параметр с тем же именем, что и поле, скрывает поле внутри метода, поэтому `this.id = id` означает «присвоить параметр `id` полю `id`». Забудьте `this.` — и присваивание не сделает ничего полезного:

```java title="Wallet.java"
public class Wallet {
    long balanceCents;

    Wallet(long balanceCents) {
        balanceCents = balanceCents;     // assigns the parameter to itself
    }

    public static void main(String[] args) {
        System.out.println(new Wallet(500).balanceCents);
    }
}
```

Вывод:

```text
0
```

javac 17, запущенный без опций, компилирует это без предупреждения; поле сохраняет значение по умолчанию.[^jls-4-12-5] Если объявить поле `final`, ошибка станет ошибкой компиляции, потому что пустая final-переменная должна быть определённо присвоена к концу каждого конструктора: javac 17 сообщает `variable balanceCents might not have been initialized`.[^jls-8-3-1-2]

**`this(...)`: один конструктор вызывает другой.** `Account(String id)` выше делает свою работу, вызывая `this(id, "EUR", 0)` — вызов альтернативного конструктора (alternate constructor invocation).[^jls-8-8-7-1] В Java с 17 по 24 (без preview-возможностей) такой вызов или вызов `super(...)` может быть только первой инструкцией тела конструктора; конструктор, который не начинается ни с того, ни с другого, неявно начинается с `super()`.[^jls-8-8-7] Цикл вызовов `this(...)` — ошибка компиляции.[^jls-8-8-7] В `Account` цепочка конструкторов держит настоящую инициализацию в одном месте, а `Account(String)` только подставляет значения по умолчанию.

**Проверяйте аргументы в конструкторе.** Если конструктор выбрасывает исключение, создание объекта завершается аварийно (completes abruptly), и `new` не возвращает ссылку на него.[^jls-12-5] Так конструктор может отказаться создавать объект в некорректном состоянии. `Objects.requireNonNull(value, message)` предназначен именно для такой проверки параметров в методах и конструкторах:[^objects-requirenonnull]

<!-- snippet -->
```java
Account(String id, String currency, long balanceCents) {
    this.id = Objects.requireNonNull(id, "id must not be null");
    this.currency = Objects.requireNonNull(currency, "currency must not be null");
    this.balanceCents = balanceCents;
}
```

### Статические члены принадлежат классу

У `static`-поля ровно один экземпляр переменной, сколько бы экземпляров класса ни было создано, возможно ни одного; эта переменная создаётся, когда инициализируется класс.[^jls-8-3-1-1] Поле без `static` — это **переменная экземпляра** (instance variable): каждый новый объект получает свою.[^jls-8-3-1-1] В `Account` поле `created` считает все счета, а `balanceCents` принадлежит каждому счёту. До `static`-поля можно добраться и через переменную, как в `a.created`, но это та же единственная переменная: пример из JLS показывает, что `p.origin` и `Point.origin` — одна переменная.[^jls-8-3-1-1] `-Xlint:static` в javac предупреждает об обращении к `static`-члену через экземпляр, поэтому пишите `Account.created`.[^javac-lint-static]

`static`-метод (метод класса) вызывается без привязки к конкретному объекту. У него нет текущего объекта, поэтому `this` в нём запрещён, как и неквалифицированные обращения к полям и методам экземпляра.[^jls-8-4-3-2]

<!-- snippet -->
```java title="Counter.java"
public class Counter {
    int count;

    static void reset() {
        count = 0;
    }
}
```

javac 17 сообщает:

```text
Counter.java:5: error: non-static variable count cannot be referenced from a static context
        count = 0;
        ^
1 error
```

Смысл сохраняют два исправления: сделать `reset` методом экземпляра или передать ему объект, с которым нужно работать. Если сделать `count` статическим, «чтобы скомпилировалось», смысл изменится: тогда будет один счётчик на все объекты `Counter`.[^jls-8-3-1-1] Поэтому `static` подходит для членов, которые не зависят ни от какого конкретного объекта, например для константы или счётчика на весь класс.

Когда инициализируется класс и что при этом выполняется, рассказано в уроке [Как работает Java](../../01-basics/how-java-runs/): его статические инициализаторы и инициализаторы `static`-полей выполняются один раз, в порядке их записи в тексте.[^jls-12-4-1][^jls-12-4-2]

### Ссылки, null и идентичность

Переменная типа класса хранит **ссылку** на объект или специальную ссылку `null`, которая не указывает ни на какой объект; на один объект может указывать много ссылок.[^jls-4-3-1] Поэтому `==` на ссылках сравнивает **идентичность**: результат `true`, когда оба операнда ссылаются на один и тот же объект или оба равны `null`.[^jls-15-21-3]

```java title="Identity.java"
public class Identity {
    static class Customer {
        String email;

        Customer(String email) {
            this.email = email;
        }
    }

    public static void main(String[] args) {
        Customer a = new Customer("ann@example.com");
        Customer b = new Customer("ann@example.com");
        Customer c = a;
        System.out.println(a == b);       // two objects with equal data
        System.out.println(a == c);       // two references to one object
        System.out.println(a.equals(b));  // Object.equals is identity, too
        c.email = "ann@example.org";
        System.out.println(a.email);

        Customer missing = null;
        System.out.println(missing.email);
    }
}
```

Скомпилировано через `javac -g Identity.java` и запущено на JDK 17:

```text
false
true
false
ann@example.org
Exception in thread "main" java.lang.NullPointerException: Cannot read field "email" because "missing" is null
	at Identity.main(Identity.java:21)
```

- `a == b` равно `false`: два выражения `new` создали два объекта, хотя данные у них одинаковые.[^jls-15-9-4][^jls-15-21-3]
- `a.equals(b)` здесь тоже `false`, потому что `Customer` не переопределяет `equals`, а `equals` из `Object` возвращает `true`, только когда обе ссылки указывают на один и тот же объект.[^object-equals] Как определить равенство по значению, рассказывает урок [equals(), hashCode() и toString()](../equals-hashcode-tostring/).
- `c.email = ...` изменило объект, на который ссылается `a`: `a` и `c` — две ссылки на один объект.[^jls-4-3-1]
- Чтение поля через `null` выбрасывает `NullPointerException`, как и вызов метода экземпляра у `null`.[^jls-15-11-1][^jls-15-12-4-4]

Подробное сообщение дают **helpful NullPointerException messages** (подробные сообщения NPE, JEP 358), которые JDK 17 (запуск выше был без опций) и JDK 21 включают по умолчанию.[^jep358][^java-npe] JVM называет локальную переменную по имени, только если в class-файле есть таблица локальных переменных; без неё вместо `"missing"` печатается `"<local4>"`.[^jep358] javac генерирует информацию о локальных переменных только с `-g`; по умолчанию он генерирует лишь номера строк и информацию об исходном файле.[^javac-g]

Объекты живут в **куче** JVM, и их никогда не освобождают явно: память объекта может быть использована повторно, когда до объекта больше нельзя добраться из работающей программы, и её освобождает сборщик мусора.[^jvms-2-5-3][^gc-generations] Присваивание `null` переменной убирает только эту одну ссылку. Как устроены куча и стек, рассказывает урок [Память JVM](../../09-jvm/memory-areas/).

## Middle: порядок инициализации и вложенные классы

### Точный порядок инициализации

JLS описывает создание объекта по шагам.[^jls-12-5][^jls-15-9-4] Когда выполняется `new C(args)`:

1. Выделяется память под все поля экземпляра `C` и его суперклассов, и каждое из них получает значение по умолчанию. Если памяти не хватает, выбрасывается `OutOfMemoryError`.[^jls-12-5][^jls-15-9-4]
2. Вычисляются аргументы, слева направо, и начинает работу выбранный конструктор.[^jls-15-9-4]
3. Если конструктор начинается с `this(...)`, сначала по тем же шагам обрабатывается тот, другой конструктор, а затем выполняется остаток тела этого конструктора.[^jls-12-5]
4. Иначе сначала выполняется конструктор суперкласса, явно (`super(...)`) или неявно (`super()`), по тем же шагам, вплоть до `Object`.[^jls-12-5][^jls-8-8-7]
5. Затем выполняются **инициализаторы экземпляра** (instance initializers, блоки `{ ... }` в теле класса) и **инициализаторы полей** (instance variable initializers) — в том порядке, в котором они записаны в исходном коде.[^jls-12-5][^jls-8-6]
6. Наконец, выполняется остаток тела конструктора.[^jls-12-5]

Диаграмма показывает те же шаги в виде схемы.[^jls-12-5][^jls-15-9-4]

```mermaid
flowchart TD
  alloc["Выделить память, все поля получают значения по умолчанию"] --> args["Вычислить аргументы, начать конструктор"]
  args --> first{"Начинается с this(...)?"}
  first -->|"да"| other["Обработать тот конструктор (те же шаги)"]
  first -->|"нет"| sup["Выполнить конструктор суперкласса (те же шаги)"]
  sup --> inits["Инициализаторы полей и блоки инициализации, в порядке текста"]
  inits --> rest["Остаток тела конструктора"]
  other --> rest
  rest --> done["new возвращает ссылку"]
```

Эта программа печатает каждый шаг. `Base` здесь играет роль любого суперкласса; сами суперклассы — тема урока [Наследование и полиморфизм](../inheritance-and-polymorphism/).

```java title="InitOrder.java"
public class InitOrder {
    static String log(String step) {
        System.out.println(step);
        return step;
    }

    static class Base {
        String baseField = log("Base: field initializer");

        Base() {
            log("Base: constructor body");
        }
    }

    static class Payment extends Base {
        static String prefix = log("Payment: static field initializer");
        static {
            log("Payment: static initializer block");
        }

        String first = log("Payment: field initializer 1");
        {
            log("Payment: instance initializer block");
        }
        String second = log("Payment: field initializer 2");

        Payment() {
            this("EUR");
            log("Payment(): rest of body");
        }

        Payment(String currency) {
            // implicit super() runs here
            log("Payment(String): body, currency " + currency);
        }
    }

    public static void main(String[] args) {
        log("main: new Payment()");
        new Payment();
        log("main: new Payment(\"USD\")");
        new Payment("USD");
    }
}
```

Вывод:

```text
main: new Payment()
Payment: static field initializer
Payment: static initializer block
Base: field initializer
Base: constructor body
Payment: field initializer 1
Payment: instance initializer block
Payment: field initializer 2
Payment(String): body, currency EUR
Payment(): rest of body
main: new Payment("USD")
Base: field initializer
Base: constructor body
Payment: field initializer 1
Payment: instance initializer block
Payment: field initializer 2
Payment(String): body, currency USD
```

Что доказывает этот вывод:

- `static`-части выполнились один раз, до первого объекта, потому что создание экземпляра инициализирует класс; второй `new` их не повторил.[^jls-12-4-1][^jls-8-7]
- Часть суперкласса (`Base`) была завершена до того, как выполнился любой инициализатор `Payment`.[^jls-12-5]
- Инициализаторы полей и блок инициализации выполнились в порядке записи, вперемешку: поле 1, блок, поле 2.[^jls-12-5]
- С `this("EUR")` инициализаторы выполнились **один раз**, внутри `Payment(String)`, и только потом выполнился остаток `Payment()`.[^jls-12-5]

### Как это выглядит в байт-коде

javac компилирует каждый конструктор в **метод инициализации экземпляра** (instance initialization method) с именем `<init>`, а статические инициализаторы — в метод инициализации класса `<clinit>`.[^jvms-2-9-1][^jvms-2-9-2] `javap -c` показывает, куда попали инициализаторы. Фрагмент для `InitOrder$Payment` на JDK 17:

<!-- snippet -->
```bash
javap -c 'InitOrder$Payment.class'
```

```text
  InitOrder$Payment();
    Code:
       0: aload_0
       1: ldc           #1                  // String EUR
       3: invokespecial #3                  // Method "<init>":(Ljava/lang/String;)V
       6: ldc           #9                  // String Payment(): rest of body
       ...

  InitOrder$Payment(java.lang.String);
    Code:
       0: aload_0
       1: invokespecial #17                 // Method InitOrder$Base."<init>":()V
       4: aload_0
       5: ldc           #22                 // String Payment: field initializer 1
       ...
```

javac скопировал инициализаторы полей и блок инициализации в `Payment(String)`, сразу после вызова `Base.<init>`, и не включил их в `Payment()`, который только делегирует. Так этот компилятор реализует правило языка «инициализаторы выполняются один раз, после конструктора суперкласса».

### Вызов переопределяемого метода из конструктора

Во время создания объекта вызовы методов диспетчеризуются как обычно: если конструктор суперкласса вызывает метод, который переопределён в подклассе, выполняется версия подкласса, даже до того, как новый объект полностью инициализирован.[^jls-12-5] Эта версия видит поля подкласса со значениями по умолчанию:

```java title="Dispatch.java"
public class Dispatch {
    static class Entity {
        Entity() {
            System.out.println("audit: created " + describe());
        }

        String describe() {
            return "entity";
        }
    }

    static class Transfer extends Entity {
        private final long amountCents;
        private final String currency;

        Transfer(long amountCents, String currency) {
            super();                           // Entity() calls describe() now
            this.amountCents = amountCents;
            this.currency = currency;
        }

        @Override
        String describe() {
            return "transfer " + amountCents + " " + currency;
        }
    }

    public static void main(String[] args) {
        Transfer t = new Transfer(2_500, "EUR");
        System.out.println("later: " + t.describe());
    }
}
```

Вывод:

```text
audit: created transfer 0 null
later: transfer 2500 EUR
```

Журнал аудита записал перевод на 0 с валютой `null`, хотя оба поля `final` и конструктор их присваивает. Когда выполнялся `Entity()`, шаги 5 и 6 для `Transfer` ещё не произошли.[^jls-12-5][^jls-4-12-5] Уровень [Senior](#senior-жизненный-цикл-объектов-и-их-создание-в-продакшене) показывает тот же эффект без наследования и инструменты, которые его ловят.

### Четыре вида вложенных классов

**Вложенный класс** (nested class) объявляется внутри другого класса или интерфейса. Это **класс-член** (member class, объявлен прямо в теле класса), **локальный класс** (local class, объявлен в блоке, например в теле метода) или **анонимный класс** (anonymous class, объявлен и создан в одном выражении `new`).[^jls-8] **Внутренний класс** (inner class) — это вложенный класс, который ни явно, ни неявно не является `static`: класс-член без `static`, локальный класс, который неявно не является `static`, или анонимный класс.[^jls-8-1-3]

| Вид | Где объявлен | Объемлющий экземпляр | Есть ли имя |
|-----|--------------|----------------------|-------------|
| статический вложенный класс | `static class Fee { }` в теле класса | нет[^jls-8-1-1-4] | да |
| внутренний класс-член | `class Statement { }` в теле класса | есть, задаётся при создании: `outer.new Statement()`[^jls-15-9-2] | да |
| локальный класс | `class Letter { }` внутри метода | есть, если не объявлен в статическом контексте[^jls-15-9-2] | да, доступно только в своём блоке[^jls-14-3][^jls-6-3] |
| анонимный класс | `new Runnable() { ... }` | есть, если создан не в статическом контексте[^jls-15-9-2] | нет: объявлен и создан в одном выражении[^jls-15-9-5][^jls-14-3] |

Классы-члены enum и record и интерфейсы-члены неявно `static`, как и локальные enum- и record-классы, поэтому ни один из них не является внутренним классом.[^jls-8-1-3][^jls-14-3] У записей и перечислений есть свой урок: [Записи, перечисления и запечатанные типы](../records-enums-sealed/).

Все четыре вида в одной программе:

```java title="Bank.java"
public class Bank {
    private final String name = "ACME";

    static class Fee {                       // static nested: no Bank instance
        long cents(long amountCents) {
            return amountCents / 100;
        }
    }

    class Statement {                        // inner: tied to one Bank
        String header() {
            return "Statement from " + name;  // means Bank.this.name
        }
    }

    Runnable letter(String customer) {
        String greeting = "Dear " + customer; // effectively final local
        class Letter implements Runnable {    // local class
            public void run() {
                System.out.println(greeting + ", from " + name);
            }
        }
        return new Letter();
    }

    Runnable notice() {
        return new Runnable() {               // anonymous class
            public void run() {
                System.out.println("Notice from " + Bank.this.name);
            }
        };
    }

    public static void main(String[] args) {
        Bank bank = new Bank();
        System.out.println(new Fee().cents(12_345));
        Bank.Statement statement = bank.new Statement();
        System.out.println(statement.header());
        bank.letter("Ann").run();
        bank.notice().run();
    }
}
```

Вывод:

```text
123
Statement from ACME
Dear Ann, from ACME
Notice from ACME
```

- `new Fee()` работает в `static`-методе `main`, потому что у статического вложенного класса нет объемлющего экземпляра.[^jls-8-1-1-4]
- `bank.new Statement()` явно указывает объемлющий экземпляр (enclosing instance). В `main` простое `new Statement()` не компилируется, потому что неквалифицированное создание внутреннего класса-члена в статическом контексте (static context) — ошибка компиляции.[^jls-15-9-2] javac 17 сообщает о ней как `non-static variable this cannot be referenced from a static context`.
- Внутри `Statement` имя `name` означает поле объемлющего `Bank`; `Bank.this.name` (**квалифицированный `this`**, qualified this) говорит это явно.[^jls-8-1-3][^jls-15-8-4]
- `javac Bank.java` записывает по одному class-файлу на класс: `Bank.class`, `Bank$Fee.class`, `Bank$Statement.class`, `Bank$1Letter.class` и `Bank$1.class`. Классы-члены получают `$` и своё имя; локальные классы — `$`, цифры и своё имя; анонимные классы — `$` и цифры.[^jls-13-1]

Начиная с Java SE 16, внутренние классы могут объявлять и `static`-члены, и статические инициализаторы; раньше они могли объявлять только `static`-константные переменные.[^jls-8-1-3]

### Что захватывают внутренние классы

Внутренний класс может использовать из своего окружения две вещи: локальные переменные и свой объемлющий экземпляр.

**Локальные переменные.** Локальная переменная, параметр или параметр исключения, которые внутренний класс использует, но не объявляет, должны быть `final` или **фактически финальными** (effectively final); для переменной, объявленной с инициализатором, это значит, что ей больше никогда не присваивают значение.[^jls-8-1-3][^jls-4-12-4] `greeting` выше этому условию удовлетворяет. А это не компилируется:

<!-- snippet -->
```java title="Capture.java"
public class Capture {
    Runnable counter() {
        int attempts = 0;
        attempts++;
        return new Runnable() {
            public void run() {
                System.out.println(attempts);
            }
        };
    }
}
```

```text
Capture.java:7: error: local variables referenced from an inner class must be final or effectively final
                System.out.println(attempts);
                                   ^
1 error
```

Похожие правила действуют в телах лямбда-выражений.[^jls-8-1-3]

**Объемлющий экземпляр.** Экземпляр внутреннего класса связан с **непосредственно объемлющим экземпляром** (immediately enclosing instance), который определяется в момент создания внутреннего объекта.[^jls-8-1-3] У конструктора внутреннего класса-члена, не являющегося `private`, для него даже есть неявный первый параметр.[^jls-8-8-1] javac 17 хранит эту ссылку в синтетическом поле (synthetic field), имя которого начинается с `this$`.[^jdk18-outer-this] Рефлексия это показывает:

```java title="OuterRef.java"
import java.lang.reflect.Field;

public class OuterRef {
    String bank = "ACME";

    class UsesOuter {
        String name() { return bank; }
    }

    class IgnoresOuter { }

    static class StaticNested { }

    public static void main(String[] args) {
        Class<?>[] classes = {UsesOuter.class, IgnoresOuter.class, StaticNested.class};
        for (Class<?> c : classes) {
            System.out.print(c.getSimpleName() + ":");
            for (Field f : c.getDeclaredFields()) {
                System.out.print(" " + f.getName() + (f.isSynthetic() ? " (synthetic)" : ""));
            }
            System.out.println();
        }
    }
}
```

Вывод при компиляции javac из JDK 17:

```text
UsesOuter: this$0 (synthetic)
IgnoresOuter: this$0 (synthetic)
StaticNested:
```

До JDK 18 javac генерировал это поле для **каждого** внутреннего класса, даже для такого, который никогда не использует свой объемлющий экземпляр, как `IgnoresOuter`. Начиная с JDK 18, javac его не генерирует, если внутренний класс не обращается к объемлющему экземпляру; подклассов `java.io.Serializable` это изменение не касается.[^jdk18-outer-this] Решает javac, который скомпилировал класс, а не JVM, которая его выполняет. Уровень Senior показывает, почему это поле важно в продакшене.

**`this` в анонимных классах и лямбдах.** Внутри анонимного класса `this` — это анонимный объект; объемлющий объект — это `Outer.this`.[^jls-15-8-3][^jls-15-8-4] В теле лямбды `this` означает то же, что и в окружающем коде.[^jls-15-8-3] Лямбды разобраны в уроке [Лямбды, функциональные интерфейсы и стримы](../../03-core-apis/lambdas-and-streams/).

**Как выбирать.** У статического вложенного класса нет объемлющего экземпляра, поэтому он не может случайно удерживать внешний объект, и его можно создать без такого объекта.[^jls-8-1-1-4] Внутренний класс выбирают, когда каждому вложенному объекту нужно состояние одного внешнего объекта; эта потребность и есть его цена, как показывает уровень Senior.

## Senior: жизненный цикл объектов и их создание в продакшене

### Сколько стоит выделение памяти

HotSpot выделяет место в куче быстро и без синхронизации — из **локального буфера выделения потока** (thread-local allocation buffer, TLAB): у скомпилированного кода есть быстрый путь из нескольких инструкций, который пытается сдвинуть верхнюю отметку (high-water mark) в TLAB текущего потока.[^glossary-tlab] Сверх этого стоимость объекта зависит от того, как долго он остаётся живым, как объясняет следующий абзац.

Сборщики мусора HotSpot работают по поколениям. Они опираются на **слабую гипотезу о поколениях** (weak generational hypothesis), которая гласит, что большинство объектов живут лишь короткое время.[^gc-generations] Подавляющее большинство объектов выделяется в **молодом поколении** (young generation), и большинство там же и умирает; стоимость сборки молодого поколения (minor collection) в первом приближении пропорциональна числу **живых** объектов, поэтому молодое поколение, полное мёртвых объектов, собирается очень быстро.[^gc-generations] Объект, который остаётся живым, обходится дороже: его копируют между survivor-областями, его могут переместить в **старое поколение** (old generation), и он добавляет работы полным сборкам (major collections), которые обычно длятся гораздо дольше, чем сборки молодого поколения.[^gc-generations]

JIT-компилятор может и вовсе убирать выделения. **Escape-анализ** (escape analysis) позволяет серверному компилятору Java HotSpot (Java HotSpot Server Compiler) проанализировать область использования нового объекта. Выделения объектов, которые не ускользают (*NoEscape*, «скалярно заменяемые»), удаляются из сгенерированного кода; HotSpot **не** заменяет выделение в куче выделением на стеке.[^hotspot-ea] Escape-анализ включён по умолчанию, и его можно выключить через `-XX:-DoEscapeAnalysis`.[^java-ea]

Выделения можно измерять, а не угадывать. `ThreadMXBean.getCurrentThreadAllocatedBytes()` возвращает приблизительный объём памяти в куче, выделенной текущим потоком:[^thread-alloc]

```java title="Allocation.java"
import java.lang.management.ManagementFactory;

public class Allocation {
    static final class Money {
        final long cents;

        Money(long cents) {
            this.cents = cents;
        }

        Money plus(Money other) {
            return new Money(cents + other.cents);
        }
    }

    static long total(int payments) {
        Money sum = new Money(0);
        for (int i = 0; i < payments; i++) {
            sum = sum.plus(new Money(i));      // two new objects per iteration
        }
        return sum.cents;
    }

    public static void main(String[] args) {
        var threads = (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
        for (int round = 1; round <= 3; round++) {
            long before = threads.getCurrentThreadAllocatedBytes();
            long cents = total(10_000_000);
            long after = threads.getCurrentThreadAllocatedBytes();
            System.out.println("round " + round + ": " + cents + ", allocated "
                    + (after - before) / 1_000_000 + " MB");
        }
    }
}
```

С `java -XX:-DoEscapeAnalysis Allocation` JDK 17 печатал одни и те же числа при каждом запуске:

```text
round 1: 49999995000000, allocated 480 MB
round 2: 49999995000000, allocated 480 MB
round 3: 49999995000000, allocated 480 MB
```

С настройками по умолчанию три запуска напечатали от 240 до 246 МБ за раунд, например:

```text
round 1: 49999995000000, allocated 243 MB
round 2: 49999995000000, allocated 246 MB
round 3: 49999995000000, allocated 240 MB
```

Цикл создаёт 20 миллионов объектов за раунд; без escape-анализа это 480 МБ, 24 байта на один `Money` на этой JVM. С ним примерно половина этих выделений исчезла из измерения. API возвращает приближённое значение, а то, что убирает escape-анализ, зависит от JIT-компилятора и его настроек, поэтому считайте эти числа иллюстрацией того, как измерять, а не константами.[^thread-alloc][^hotspot-ea] Суть: выделение, которое вы видите в исходном коде, может не происходить во время выполнения, поэтому измеряйте, а не угадывайте, например этим API или профилировщиком (этап 09, [JIT-оптимизации](../../09-jvm/jit-optimizations/) и [Профилирование](../../09-jvm/profiling/)).

### Утечки памяти через внутренние классы

**Утечка памяти** (memory leak) в Java означает, что приложение непреднамеренно удерживает ссылки на объекты и не даёт сборщику мусора их собрать.[^tsg-leaks] Внутренний объект, который хранит свой объемлющий экземпляр (поле `this$0` выше), держит этот объект и всё, на что тот ссылается, достижимым, пока достижим сам внутренний объект.[^jdk18-outer-this] JDK-8271623 называет типичный случай: анонимные классы, созданные как слушатели, которые случайно захватывают состояние объемлющего экземпляра, не предназначенное для долгой жизни.[^jdk-8271623]

Анонимный `Runnable` ниже читает `name`, поле `Report`, поэтому ему нужен `Report.this` в любой версии JDK. Он хранится в списке, на который ссылается `static`-поле. `static`-поле принадлежит своему классу, а класс может быть выгружен, только когда сборщик мусора может освободить его загрузчик классов.[^jls-8-3-1-1][^jls-12-7]

```java title="ReminderLeak.java"
import java.lang.reflect.Field;
import java.util.ArrayList;
import java.util.List;

public class ReminderLeak {
    static final List<Runnable> SCHEDULED = new ArrayList<>(); // lives as long as the class

    static class Report {
        final String name;
        final byte[] rows = new byte[50_000_000];             // 50 MB of report data

        Report(String name) {
            this.name = name;
        }

        Runnable reminder() {
            return new Runnable() {                             // anonymous inner class
                public void run() {
                    System.out.println("Send " + name);         // reads Report.this.name
                }
            };
        }
    }

    public static void main(String[] args) throws Exception {
        Report report = new Report("daily-settlement");
        SCHEDULED.add(report.reminder());
        report = null;                                          // "we are done with it"

        Runnable task = SCHEDULED.get(0);
        Field outer = task.getClass().getDeclaredField("this$0");
        outer.setAccessible(true);
        Report kept = (Report) outer.get(task);
        System.out.println(task.getClass().getName() + " keeps " + kept.rows.length + " bytes");
    }
}
```

Вывод:

```text
ReminderLeak$Report$1 keeps 50000000 bytes
```

`report = null` убрало одну ссылку, но напоминание по-прежнему ссылается на отчёт, поэтому его массив на 50 МБ остаётся достижимым, пока напоминание стоит в расписании. Диаграмма показывает цепочку ссылок, которая удерживает массив, — такой путь к корню сборки мусора (GC root) показывают инструменты анализа утечек.[^tsg-leaks][^jdk18-outer-this]

```mermaid
flowchart LR
  root["static-список SCHEDULED"] -->|"хранит"| task["анонимный Runnable"]
  task -->|"this$0"| report["Report"]
  report -->|"rows"| data["массив байтов, 50 МБ"]
```

**Как это выглядит в продакшене.** **Живой набор** (live set, куча, занятая после полной сборки) растёт со временем при стабильной нагрузке, полные сборки освобождают мало, и в итоге сервис может упасть с `OutOfMemoryError: Java heap space`.[^tsg-leaks] Руководство по устранению неполадок использует **гистограмму кучи**, чтобы быстро сузить поиск утечки, и **дамп кучи**, который оно называет самыми важными данными для поиска утечек памяти:[^tsg-leaks]

<!-- snippet -->
```bash
jcmd <pid> GC.class_histogram
jcmd <pid> GC.heap_dump filename=heap.hprof
```

По умолчанию `GC.class_histogram` учитывает только достижимые объекты.[^jcmd] Для варианта программы выше, который ставит в расписание 200 напоминаний с отчётом на 1 МБ каждое, фрагмент гистограммы на JDK 17 выглядел так:

```text
 num     #instances         #bytes  class name (module)
-------------------------------------------------------
   1:          2889      200135608  [B (java.base@17.0.11)
  ...
  17:           200           4800  LeakService$Report
  31:           200           3200  LeakService$Report$1
```

200 экземпляров анонимного класса (`$1`) рядом с 200 отчётами и 200 МБ массивов байтов — это и есть подсказка; гистограммы, снятые с интервалом в несколько минут, показывают, продолжают ли расти счётчики.[^tsg-leaks] Затем дамп кучи, открытый в инструменте анализа дампов, например в Eclipse Memory Analyzer Tool (MAT), одном из примеров, которые называет руководство, показывает, какие ссылки удерживают эти объекты.[^tsg-leaks]

**Исправление** — сделать так, чтобы долгоживущий объект держал только то, что ему нужно. У статического вложенного класса нет объемлющего экземпляра, поэтому он не может случайно его захватить:[^jls-8-1-1-4]

<!-- snippet -->
```java
static final class Reminder implements Runnable {
    private final String reportName;

    Reminder(String reportName) {
        this.reportName = reportName;
    }

    public void run() {
        System.out.println("Send " + reportName);
    }
}
```

Изменение javac в JDK 18 этому коду не помогает: напоминание действительно использует свой объемлющий экземпляр, поэтому поле генерируется в любой версии.[^jdk18-outer-this] И даже статическое вложенное напоминание остаётся в памяти, пока его не удалят из `SCHEDULED`.

### Инициализация двойными фигурными скобками и сериализация

Идиома «двойных фигурных скобок» (double-brace initialization) создаёт **анонимный подкласс** с блоком инициализации экземпляра:[^jls-15-9-5][^jls-8-6]

```java title="Headers.java"
import java.io.ObjectOutputStream;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Map;

public class Headers {
    private final byte[] buffer = new byte[10_000_000];

    Map<String, String> forRequest(String requestId) {
        return new HashMap<>() {{                    // anonymous HashMap subclass
            put("X-Request-Id", requestId);          // instance initializer
        }};
    }

    public static void main(String[] args) throws Exception {
        Map<String, String> headers = new Headers().forRequest("r-42");
        System.out.println(headers + " is a " + headers.getClass().getName());
        try (var out = new ObjectOutputStream(OutputStream.nullOutputStream())) {
            out.writeObject(headers);
        } catch (java.io.NotSerializableException e) {
            System.out.println("NotSerializableException: " + e.getMessage());
        }
    }
}
```

Вывод:

```text
{X-Request-Id=r-42} is a Headers$1
NotSerializableException: Headers
```

Каждое такое выражение объявляет новый анонимный класс, и, поскольку оно выполняется в методе экземпляра, у его объектов есть объемлющий экземпляр — здесь объект `Headers` с буфером на 10 МБ.[^jls-15-9-2][^jls-13-1] `HashMap` реализует `Serializable`,[^hashmap] а сериализуемые классы сохраняют поле `this$`, даже если скомпилированы JDK 18 или новее.[^jdk18-outer-this] Поэтому map тянет за собой своего создателя: в памяти, пока живёт map, и в сериализацию, где здесь всё падает, потому что `Headers` не сериализуем. Спецификация сериализации объектов Java (Java Object Serialization Specification) настоятельно не рекомендует сериализовать внутренние классы, в том числе локальные и анонимные: они держат неявные не-transient ссылки на объемлющие экземпляры, а их синтетические поля и имена зависят от компилятора.[^serialization-inner]

`javap -p 'Headers$1.class'` показывает, что хранит анонимный класс: `final java.lang.String val$requestId;` (захваченный параметр) и `final Headers this$0;`. Обычный `HashMap`, заполненный вызовами `put`, или `Map.of(...)`, когда достаточно немодифицируемой map, не создают нового класса.[^map-unmodifiable]

### Публикация this до завершения конструктора

JLS считает объект полностью инициализированным, когда его конструктор завершился, и гарантирует, что поток, который может увидеть ссылку на объект только после этого момента, видит правильно инициализированные значения его `final`-полей. В модели использования из JLS два правила: присваивайте `final`-поля в конструкторе и не записывайте ссылку на создаваемый объект туда, где её может увидеть другой поток, до завершения конструктора.[^jls-17-5]

Чтобы нарушить второе правило, даже не нужен второй поток. Здесь конструктор регистрирует `this` в ленте курсов, которая сразу вызывает его обратно:

```java title="RateFeed.java"
import java.util.ArrayList;
import java.util.List;

public class RateFeed {
    interface Listener {
        void onRate(String rate);
    }

    static final List<Listener> LISTENERS = new ArrayList<>();
    static String lastRate = "1.0842";

    static void subscribe(Listener l) {
        LISTENERS.add(l);
        l.onRate(lastRate);                  // replay the last rate to a new subscriber
    }

    static class Quoter implements Listener {
        private final String pair;

        Quoter(String pair) {
            subscribe(this);                 // 'this' escapes here...
            this.pair = pair;                // ...before the final field is set
        }

        public void onRate(String rate) {
            System.out.println(pair + " = " + rate);
        }
    }

    public static void main(String[] args) {
        new Quoter("EUR/USD");
        lastRate = "1.0850";
        for (Listener l : LISTENERS) l.onRate(lastRate);
    }
}
```

Вывод:

```text
null = 1.0842
EUR/USD = 1.0850
```

`final`-поле `pair` было прочитано, пока у него ещё было значение по умолчанию, `null`.[^jls-4-12-5] С потоками всё хуже: гарантия для `final`-полей распространяется только на потоки, которые видят ссылку после завершения конструктора, и JLS сама описывает поток, увидевший «an incorrectly published reference» (некорректно опубликованную ссылку), которая позволяет ему увидеть значение `final`-поля по умолчанию.[^jls-17-5] Такая ошибка может проявиться как редкий `NullPointerException` или нулевая сумма в объекте, все поля которого `final` и присваиваются в его конструкторе.

Типичные пути, которыми ускользает `this`:

- регистрация `this` как слушателя или callback или отправка в executor задачи, которая использует `this`, из конструктора: и то и другое записывает ссылку туда, где до неё может добраться другой код, возможно другой поток;[^jls-17-5]
- сохранение `this` в `static`-поле или общую коллекцию из конструктора (пример списка из JLS в §15.9.4 делает именно это, `head = this`);[^jls-15-9-4]
- вызов переопределяемого метода из конструктора, как в `Dispatch` выше;[^jls-12-5]
- создание внутреннего или анонимного объекта в конструкторе и передача его наружу, потому что его объемлющий экземпляр — это создаваемый объект.[^jls-15-9-2][^jls-8-1-3]

**Сначала создайте, потом публикуйте.** Пусть конструктор только присваивает поля, а готовый объект регистрирует статический фабричный метод:

<!-- snippet -->
```java
static Quoter create(String pair) {
    Quoter quoter = new Quoter(pair);   // the constructor only assigns fields
    subscribe(quoter);                  // published after construction
    return quoter;
}
```

**Инструменты.** В javac из JDK 21 есть категория lint `this-escape`, которая предупреждает о конструкторах, выпускающих `this` до полной инициализации подкласса, например через вызов переопределяемого метода; она предупреждает, только если подкласс может существовать за пределами компилируемого модуля (или пакета), поэтому для `final`- и не-`public`-классов предупреждений нет.[^javac-this-escape][^jdk-8015831] Её добавили в JDK 21; javac из JDK 17 отвергает `-Xlint:this-escape` как недопустимый флаг.[^jdk-8015831][^javac17]

**JDK 25.** Гибкие тела конструкторов (flexible constructor bodies, JEP 513) разрешают инструкции до `super(...)` или `this(...)`. Они не должны использовать создаваемый объект, с одним исключением: они могут присваивать поля, объявленные в том же классе и не имеющие инициализаторов. Поэтому подкласс может задать свои поля до того, как выполнится конструктор суперкласса и вызовет переопределённый метод.[^jep513] В `Transfer` это означало бы присвоить `amountCents` и `currency` до `super()`.

<!-- snippet -->
```java
Transfer(long amountCents, String currency) {   // JDK 25 and later
    this.amountCents = amountCents;
    this.currency = currency;
    super();
}
```

### Финализаторы — не деструкторы

**Финализатор** (finalizer, переопределение `Object.finalize`) даёт объекту возможность освободить ресурсы до того, как сборщик мусора освободит его память, но JLS не определяет, как скоро выполнится финализатор и в каком потоке.[^jls-12-6] JEP 421 объявил финализацию устаревшей и подлежащей удалению в JDK 18, а начиная с Java SE 21 спецификация платформы разрешает отключать финализацию.[^jep421][^jls-12-6] В качестве альтернатив JEP 421 называет инструкцию try-with-resources и, для ресурсов, которые живут слишком долго для неё, cleaner API, появившийся в Java 9.[^jep421]

## Частые ошибки и заблуждения

- **«У каждого класса есть конструктор без аргументов».** Java объявляет конструктор по умолчанию только для класса, в котором не объявлено ни одного конструктора.[^jls-8-8-9]
- **«`balanceCents = balanceCents;` в конструкторе задаёт поле».** Параметр скрывает поле; без `this.` параметр присваивается сам себе, а поле сохраняет значение по умолчанию.[^jls-15-8-3][^jls-4-12-5]
- **«`static`-метод может использовать поля объекта, через который его вызвали».** У `static`-метода нет текущего объекта: `this` и неквалифицированные поля экземпляра в нём — ошибки компиляции.[^jls-8-4-3-2]
- **«Блоки инициализации экземпляра выполняются до конструктора, а значит, и до суперкласса».** Они выполняются после того, как отработал конструктор суперкласса, вместе с инициализаторами полей, в порядке текста.[^jls-12-5]
- **«С `this(...)` инициализаторы полей выполняются дважды».** Они выполняются один раз, в конструкторе, который не начинается с `this(...)`.[^jls-12-5]
- **«`final`-поле никогда нельзя увидеть со значением по умолчанию».** Можно, если прочитать его до того, как конструктор его присвоит: из переопределённого метода, который вызвал конструктор суперкласса, или через `this`, ускользнувший из конструктора.[^jls-12-5][^jls-17-5]
- **«У статического вложенного класса может быть только один экземпляр».** `static` означает лишь, что у него нет объемлющего экземпляра; объектов этого класса можно создать сколько угодно.[^jls-8-1-1-4]
- **«Внутренний объект не зависит от своего внешнего объекта».** Он связан с объемлющим экземпляром, и когда javac хранит эту ссылку (до JDK 18 всегда; с тех пор — когда внутренний класс её использует или является сериализуемым), внутренний объект держит внешний достижимым.[^jls-8-1-3][^jdk18-outer-this]
- **«Escape-анализ размещает объекты на стеке».** HotSpot убирает выделение скалярно заменяемых объектов; выделение в куче он не заменяет выделением на стеке.[^hotspot-ea]
- **«Присвоить ссылке `null` — значит освободить объект».** Это убирает одну ссылку. Память объекта может быть использована повторно только тогда, когда до объекта больше нельзя добраться, а когда её освободить, решает сборщик мусора.[^gc-generations][^jvms-2-5-3]
- **«`finalize()` — это деструктор Java».** Финализаторы выполняются в неопределённый момент, а финализация объявлена устаревшей и подлежащей удалению.[^jls-12-6][^jep421]

## На собеседовании

### Junior

- Чем класс отличается от объекта?
- Когда Java создаёт конструктор по умолчанию? Что станет с `new Payment()` после того, как вы добавите `Payment(long amount)`?
- Что означает `this` в конструкторе? Что делает `this(...)`?
- Чем `static`-поле отличается от поля экземпляра? Почему `static`-метод не может использовать `this`?
- Что сравнивает `==` для двух объектов?

### Middle

- В каком порядке выполняются инициализаторы полей, блоки инициализации экземпляра и конструкторы? Где здесь конструктор суперкласса?
- Чем опасен вызов переопределяемого метода из конструктора?
- Чем статический вложенный класс отличается от внутреннего? Когда вы выберете каждый из них?
- Почему локальные переменные, которые используются в анонимном классе, должны быть фактически финальными?

### Senior

- Занятая сервисом куча растёт каждый день, а гистограмма кучи показывает растущее число объектов `ReportService$1`. Что вы подозреваете и как это подтвердить и исправить?
- Другой поток иногда видит поле `null` в объекте, все поля которого `final`. Как такое возможно?
- Коллега заменил вызовы `new Money(...)` в горячем цикле пулом изменяемых объектов, «чтобы избежать выделений». Как вы оцените это изменение?
- Почему сериализация map, созданной инициализацией двойными фигурными скобками, может падать или тянуть гораздо больше данных, чем ожидается?

## Проверьте себя

### Junior

- [ ] Я могу написать класс с полями, конструкторами (включая `this(...)`) и методами и проверить аргументы в конструкторе
- [ ] Я могу объяснить разницу между классом и его объектами и что сравнивает `==` для ссылок
- [ ] Я могу решить, должно ли поле или метод быть `static`, и правильно исправить ошибку «non-static ... from a static context»

### Middle

- [ ] Я могу предсказать порядок статических инициализаторов, инициализаторов полей, блоков инициализации и тел конструкторов для класса с суперклассом и `this(...)`
- [ ] Я могу выбрать между статическим вложенным, внутренним, локальным и анонимным классом и сказать, что захватывает каждый из них

### Senior

- [ ] Я могу найти утечку из-за внутреннего или анонимного класса по гистограмме и дампу кучи и исправить её
- [ ] Я могу объяснить гарантию для `final`-полей из JLS §17.5, распознать код, который публикует `this` слишком рано, и переделать его
- [ ] Я могу объяснить выделение памяти в TLAB, гипотезу о поколениях и escape-анализ и измерить выделения памяти в куске кода

## Что почитать дальше

- [The Java Language Specification, Chapter 8](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html): классы, поля, конструкторы, инициализаторы и вложенные классы.
- [The Java Language Specification, §12.5](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.5): создание новых экземпляров классов, с разобранными примерами.
- [The Java Language Specification, §17.5](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.5): семантика `final`-полей.
- [Java SE 21 Troubleshooting Guide: Troubleshoot Memory Leaks](https://docs.oracle.com/en/java/javase/21/troubleshoot/troubleshooting-memory-leaks.html): гистограммы, дампы кучи и инструменты для их чтения.
- [JEP 513: Flexible Constructor Bodies](https://openjdk.org/jeps/513): что меняется в конструкторах в JDK 25 и почему.

[^jls-4-3-1]: [Java Language Specification, Java SE 21, §4.3.1 Objects](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.3.1)
[^jls-4-12-4]: [Java Language Specification, Java SE 21, §4.12.4 `final` Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4)
[^jls-4-12-5]: [Java Language Specification, Java SE 21, §4.12.5 Initial Values of Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.5)
[^jls-8]: [Java Language Specification, Java SE 21, Chapter 8 Classes (introduction)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html)
[^jls-8-1-1-4]: [Java Language Specification, Java SE 21, §8.1.1.4 `static` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.4)
[^jls-8-1-3]: [Java Language Specification, Java SE 21, §8.1.3 Inner Classes and Enclosing Instances](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.3)
[^jls-8-3-1-1]: [Java Language Specification, Java SE 21, §8.3.1.1 `static` Fields](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.3.1.1)
[^jls-8-3-1-2]: [Java Language Specification, Java SE 21, §8.3.1.2 `final` Fields](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.3.1.2)
[^jls-8-3-2]: [Java Language Specification, Java SE 21, §8.3.2 Field Initialization](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.3.2)
[^jls-8-4-3-2]: [Java Language Specification, Java SE 21, §8.4.3.2 `static` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.3.2)
[^jls-8-6]: [Java Language Specification, Java SE 21, §8.6 Instance Initializers](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.6)
[^jls-8-7]: [Java Language Specification, Java SE 21, §8.7 Static Initializers](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.7)
[^jls-8-8]: [Java Language Specification, Java SE 21, §8.8 Constructor Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8)
[^jls-8-8-1]: [Java Language Specification, Java SE 21, §8.8.1 Formal Parameters (of constructors)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.1)
[^jls-8-8-7]: [Java Language Specification, Java SE 21, §8.8.7 Constructor Body](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.7)
[^jls-8-8-7-1]: [Java Language Specification, Java SE 21, §8.8.7.1 Explicit Constructor Invocations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.7.1)
[^jls-8-8-9]: [Java Language Specification, Java SE 21, §8.8.9 Default Constructor](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.9)
[^jls-16-9]: [Java Language Specification, Java SE 21, §16.9 Definite Assignment, Constructors, and Instance Initializers](https://docs.oracle.com/javase/specs/jls/se21/html/jls-16.html#jls-16.9)
[^jls-12-4-1]: [Java Language Specification, Java SE 21, §12.4.1 When Initialization Occurs](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.4.1)
[^jls-12-4-2]: [Java Language Specification, Java SE 21, §12.4.2 Detailed Initialization Procedure](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.4.2)
[^jls-12-5]: [Java Language Specification, Java SE 21, §12.5 Creation of New Class Instances](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.5)
[^jls-12-6]: [Java Language Specification, Java SE 21, §12.6 Finalization of Class Instances](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.6)
[^jls-12-7]: [Java Language Specification, Java SE 21, §12.7 Unloading of Classes and Interfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.7)
[^jls-13-1]: [Java Language Specification, Java SE 21, §13.1 The Form of a Binary (binary names)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.1)
[^jls-14-3]: [Java Language Specification, Java SE 21, §14.3 Local Class and Interface Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.3)
[^jls-15-8-3]: [Java Language Specification, Java SE 21, §15.8.3 `this`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.8.3)
[^jls-15-8-4]: [Java Language Specification, Java SE 21, §15.8.4 Qualified `this`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.8.4)
[^jls-15-9]: [Java Language Specification, Java SE 21, §15.9 Class Instance Creation Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.9)
[^jls-15-9-2]: [Java Language Specification, Java SE 21, §15.9.2 Determining Enclosing Instances](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.9.2)
[^jls-15-9-4]: [Java Language Specification, Java SE 21, §15.9.4 Run-Time Evaluation of Class Instance Creation Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.9.4)
[^jls-15-9-5]: [Java Language Specification, Java SE 21, §15.9.5 Anonymous Class Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.9.5)
[^jls-15-11-1]: [Java Language Specification, Java SE 21, §15.11.1 Field Access Using a Primary](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.11.1)
[^jls-15-12-4-4]: [Java Language Specification, Java SE 21, §15.12.4.4 Locate Method to Invoke](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.4)
[^jls-15-21-3]: [Java Language Specification, Java SE 21, §15.21.3 Reference Equality Operators `==` and `!=`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.21.3)
[^jls-17-5]: [Java Language Specification, Java SE 21, §17.5 `final` Field Semantics](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.5)
[^jvms-2-5-3]: [Java Virtual Machine Specification, Java SE 21, §2.5.3 Heap](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html#jvms-2.5.3)
[^jvms-2-9-1]: [Java Virtual Machine Specification, Java SE 21, §2.9.1 Instance Initialization Methods](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html#jvms-2.9.1)
[^jvms-2-9-2]: [Java Virtual Machine Specification, Java SE 21, §2.9.2 Class Initialization Methods](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html#jvms-2.9.2)
[^object-equals]: [Object.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#equals(java.lang.Object))
[^objects-requirenonnull]: [Objects.requireNonNull(T, String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#requireNonNull(T,java.lang.String))
[^hashmap]: [HashMap (Java SE 21 API): All Implemented Interfaces](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)
[^map-unmodifiable]: [Map (Java SE 21 API): Unmodifiable Maps](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#unmodifiable)
[^thread-alloc]: [com.sun.management.ThreadMXBean.getCurrentThreadAllocatedBytes() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html#getCurrentThreadAllocatedBytes())
[^java-npe]: [JDK 21 Tool Specifications: java, Advanced Runtime Options (`-XX:+ShowCodeDetailsInExceptionMessages`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#advanced-runtime-options-for-java)
[^java-ea]: [JDK 21 Tool Specifications: java, Advanced JIT Compiler Options (`-XX:+DoEscapeAnalysis`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#advanced-jit-compiler-options-for-java)
[^javac-g]: [JDK 21 Tool Specifications: javac, `-g`](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-g)
[^javac-this-escape]: [JDK 21 Tool Specifications: javac, `-Xlint` keys (`this-escape`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-Xlint-custom)
[^javac17]: [JDK 17 Tool Specifications: javac, `-Xlint` keys](https://docs.oracle.com/en/java/javase/17/docs/specs/man/javac.html#option-Xlint-custom)
[^javac-lint-static]: [JDK 21 Tool Specifications: javac, `-Xlint` keys (`static`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-Xlint-custom)
[^jls-6-3]: [Java Language Specification, Java SE 21, §6.3 Scope of a Declaration](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.3)
[^jcmd]: [JDK 21 Tool Specifications: jcmd, `GC.class_histogram` and `GC.heap_dump`](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html)
[^jdk18-outer-this]: [JDK 18 Release Notes: Enclosing Instance Fields Omitted from Inner Classes That Don't Use Them](https://www.oracle.com/java/technologies/javase/18-relnote-issues.html)
[^jdk-8271623]: [JDK-8271623: Omit enclosing instance fields from inner classes that don't use it (fixed in JDK 18)](https://bugs.openjdk.org/browse/JDK-8271623)
[^jdk-8015831]: [JDK-8015831: Add lint check for calling overridable methods from a constructor (fixed in JDK 21)](https://bugs.openjdk.org/browse/JDK-8015831)
[^jep358]: [JEP 358: Helpful NullPointerExceptions (JDK 14)](https://openjdk.org/jeps/358)
[^jep421]: [JEP 421: Deprecate Finalization for Removal (JDK 18)](https://openjdk.org/jeps/421)
[^jep513]: [JEP 513: Flexible Constructor Bodies (JDK 25)](https://openjdk.org/jeps/513)
[^serialization-inner]: [Java Object Serialization Specification (Java SE 21), §1.10 The Serializable Interface (note on inner classes)](https://docs.oracle.com/en/java/javase/21/docs/specs/serialization/serial-arch.html#the-serializable-interface)
[^hotspot-ea]: [Java SE 21 HotSpot Virtual Machine Guide: Escape Analysis](https://docs.oracle.com/en/java/javase/21/vm/java-hotspot-virtual-machine-performance-enhancements.html)
[^gc-generations]: [Java SE 21 Garbage Collection Tuning Guide: Garbage Collector Implementation (Generational Garbage Collection, Generations)](https://docs.oracle.com/en/java/javase/21/gctuning/garbage-collector-implementation1.html)
[^tsg-leaks]: [Java SE 21 Troubleshooting Guide: Troubleshoot Memory Leaks](https://docs.oracle.com/en/java/javase/21/troubleshoot/troubleshooting-memory-leaks.html)
[^glossary-tlab]: [HotSpot Glossary of Terms: TLAB](https://openjdk.org/groups/hotspot/docs/HotSpotGlossary.html)
