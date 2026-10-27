---
id: java.oop.inheritance-and-polymorphism
lang: ru
title: "Наследование и полиморфизм"
outcomes:
  junior:
    - "Расширять класс, связывать конструкторы через super(...) и переопределять методы с @Override и super.method()"
    - "Использовать восходящее и нисходящее приведение и instanceof без ClassCastException"
    - "Выбирать между наследованием и композицией для простого проекта"
  middle:
    - "Объяснять, как разрешается виртуальный вызов: сигнатура во время компиляции, invokevirtual и выбор метода во время выполнения"
    - "Применять правила переопределения (сигнатура, ковариантные типы возвращаемого значения, доступ, исключения) и отличать переопределение от сокрытия и перегрузки"
    - "Распознавать проблему хрупкого базового класса и заменять наследование композицией"
  senior:
    - "Диагностировать ошибки, вызванные переопределяемыми вызовами в конструкторах и подклассами, которые нарушают контракт суперкласса"
    - "Предсказывать, что произойдёт с существующими подклассами, когда базовый класс меняется в новой версии библиотеки"
    - "Объяснять, как HotSpot девиртуализирует вызовы и почему мегаморфные места вызова медленнее"
translation_of: README.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-27
  checked_by: [verify-content]
---

# Наследование и полиморфизм

> **Почему это важно:** у каждого класса Java, кроме `Object`, есть суперкласс,[^jls-8-1-4] а фреймворки, коллекции и ваши собственные доменные модели опираются на подклассы, которые переопределяют методы. Junior-разработчику `extends`, `super`, переопределение и приведения типов нужны, чтобы читать и писать повседневный код. Middle-разработчику нужно знать, как вызов находит свой метод и почему наследование от класса, который вы не контролируете, может незаметно сломаться. Senior-инженер встречает наследование в инцидентах: недостроенные объекты, подклассы, нарушающие контракт суперкласса, `IncompatibleClassChangeError` после обновления библиотеки и горячие места вызова, которые JIT-компилятор не может встроить.

## TL;DR

- `class B extends A` делает `B` подклассом `A`. `B` наследует доступные не-`private` члены `A`, но никогда не наследует его конструкторы. У каждого класса, кроме `Object`, ровно один прямой суперкласс, и если `extends` не написан, это `Object`.[^jls-8-1-4][^jls-8-2]
- Конструктор всегда начинается с выполнения конструктора суперкласса: явно через `super(...)` или неявно через `super()`, поэтому при создании объекта конструкторы выполняются по цепочке вплоть до `Object`.[^jls-8-8-7][^jls-12-5]
- Метод экземпляра с той же сигнатурой, что и унаследованный, **переопределяет** (override) его, и метод, который выполнится, выбирается во время выполнения по классу объекта (**динамическая диспетчеризация**, dynamic dispatch). `static`-методы и поля вместо этого **скрываются** (hiding) и выбираются по типу времени компиляции.[^jls-8-4-8-1][^jls-8-4-8-2][^jls-15-12-4-4][^jls-15-11-1]
- Переопределяющий метод может возвращать подтип, не должен сужать доступ и не должен бросать проверяемые исключения, которые не разрешает переопределяемый метод; `@Override` заставляет компилятор проверить, что метод действительно переопределяет.[^jls-8-4-8-3][^jls-9-6-4-4]
- Восходящее приведение (upcast) никогда не падает во время выполнения; нисходящее (downcast) проверяется во время выполнения и бросает `ClassCastException`, если объект другого класса, а `instanceof` позволяет проверить это заранее.[^jls-5-1-5][^jls-5-1-6][^jls-15-20-2]
- Наследование привязывает подкласс к реализации суперкласса. В продакшене это проявляется как переопределяемые вызовы в конструкторах, подклассы, нарушающие контракт суперкласса, ошибки связывания после изменения базового класса и полиморфные места вызова, которые JIT-компилятор не может встроить.[^fbc][^jep513][^jls-13-4-17][^hotspot-perf]

## Junior: extends, super и переопределение

### Подкласс расширяет суперкласс

Предложение `extends` называет **прямой суперкласс** класса. Отношение «суперкласс» транзитивно: суперкласс вашего суперкласса — тоже ваш суперкласс, а ваш класс — **подкласс** каждого из них.[^jls-8-1-4] У класса только один прямой суперкласс; Java Tutorials называют это одиночным наследованием (single inheritance). Если `extends` не написан, прямой суперкласс — `Object`.[^tut-subclasses][^jls-8-1-4] Кроме того, класс может реализовывать любое число интерфейсов — это тема урока [Интерфейсы и абстрактные классы](../interfaces-and-abstract-classes/).

Что получает подкласс:

- **Унаследованные члены.** Члены класса — это члены, унаследованные от прямого суперкласса и суперинтерфейсов, плюс члены, которые он объявляет сам. `private`-члены не наследуются, а подкласс из другого пакета наследует только `protected` и `public`.[^jls-8-2] Сами модификаторы доступа разобраны в уроке [Инкапсуляция, пакеты и модификаторы доступа](../encapsulation-and-packages/).
- **Не конструкторы.** Конструкторы, статические инициализаторы и инициализаторы экземпляра не являются членами, поэтому никогда не наследуются.[^jls-8-2]
- **Private-поля всё равно существуют.** `private`-поле никогда не наследуется,[^jls-8-3] но у объекта подкласса оно всё равно есть: при создании объекта выделяется память под все переменные экземпляра, объявленные в классе и в каждом из его суперклассов.[^jls-12-5] Код подкласса добирается до такого поля через доступные ему методы суперкласса.[^tut-subclasses] (`private`-поле может быть доступно подклассу, если оба вложены в один и тот же класс верхнего уровня, как в примерах ниже, но и тогда оно не наследуется.[^jls-8-3])

### Конструкторы выполняются по цепочке до Object

Если конструктор не начинается с `this(...)` или `super(...)`, он неявно начинается с `super();` — вызова конструктора прямого суперкласса без аргументов.[^jls-8-8-7] Такой вызов не компилируется, если у суперкласса нет такого конструктора:

<!-- snippet -->
```java title="Card.java"
class Account {
    private final String id;

    Account(String id) {
        this.id = id;
    }
}

class CardAccount extends Account {
    private final String cardNumber;

    CardAccount(String id, String cardNumber) {
        this.cardNumber = cardNumber;
    }
}
```

javac из JDK 17 сообщает:

```text
Card.java:12: error: constructor Account in class Account cannot be applied to given types;
    CardAccount(String id, String cardNumber) {
                                              ^
  required: String
  found:    no arguments
  reason: actual and formal argument lists differ in length
1 error
```

Исправление — передать то, что нужно суперклассу: `super(id);` первой инструкцией. У класса без единого конструктора та же проблема, потому что его конструктор по умолчанию тоже вызывает `super()`: если у суперкласса нет доступного конструктора без аргументов, это ошибка компиляции.[^jls-8-8-9] До JDK 25 `super(...)` должен быть первой инструкцией тела конструктора.[^jls-8-8-7][^jep513]

Каждый конструктор суперкласса, в свою очередь, вызывает конструктор своего суперкласса, поэтому при создании объекта конструкторы выполняются от `Object` вниз, и часть объекта, относящаяся к суперклассу, инициализируется раньше, чем выполняются инициализаторы полей подкласса.[^jls-12-5] Точный порядок разобран в уроке [Классы и объекты](../classes-and-objects/).

### Переопределение метода

Подкласс может объявить метод экземпляра с той же сигнатурой, что и унаследованный. Такой метод **переопределяет** унаследованный.[^jls-8-4-8-1] Здесь сберегательный счёт заменяет ежемесячную комиссию и дополняет описание:

```java title="Accounts.java"
public class Accounts {
    static class Account {
        private final String id;
        protected long balanceCents;

        Account(String id, long balanceCents) {
            this.id = id;
            this.balanceCents = balanceCents;
        }

        long monthlyFeeCents() {
            return 500;
        }

        String describe() {
            return id + " balance " + balanceCents;
        }
    }

    static class SavingsAccount extends Account {
        private final int rateBasisPoints;

        SavingsAccount(String id, long balanceCents, int rateBasisPoints) {
            super(id, balanceCents);                  // run Account's constructor first
            this.rateBasisPoints = rateBasisPoints;
        }

        @Override
        long monthlyFeeCents() {
            return 0;                                 // savings accounts are free
        }

        @Override
        String describe() {
            return super.describe() + ", rate " + rateBasisPoints + " bp";
        }
    }

    public static void main(String[] args) {
        Account[] accounts = {
            new Account("CHK-1", 120_000),
            new SavingsAccount("SAV-2", 900_000, 250)
        };
        for (Account a : accounts) {
            System.out.println(a.describe() + ", fee " + a.monthlyFeeCents());
        }
        Object o = accounts[1];
        System.out.println(o.getClass().getSimpleName() + " is an Object: " + (o instanceof Object));
    }
}
```

Вывод:

```text
CHK-1 balance 120000, fee 500
SAV-2 balance 900000, rate 250 bp, fee 0
SavingsAccount is an Object: true
```

- **Динамическая диспетчеризация.** Оба вызова в цикле записаны через тип `Account`, но для второго элемента выполняются методы `SavingsAccount`. Для метода экземпляра метод, который нужно вызвать, ищется во время выполнения, начиная с фактического класса целевого объекта.[^jls-15-12-4-4] Java Tutorials называют это **вызовом виртуального метода** (virtual method invocation) и представляют как одну из сторон **полиморфизма**: один тип переменной, разное поведение в зависимости от объекта.[^tut-polymorphism]
- **`super.describe()`** вызывает версию суперкласса изнутри переопределения. Для вызова через `super.` переопределение не применяется: вызывается метод суперкласса.[^jls-15-12-4-4]
- **`private`-поле `id`.** `SavingsAccount` не наследует `id`, но у объекта оно есть, и `Account.describe()`, вызванный через `super`, его читает.[^jls-8-3][^jls-12-5]
- **`@Override`** говорит компилятору, что метод должен переопределять. Если он не переопределяет и не реализует метод супертипа (и не эквивалентен по переопределению `public`-методу `Object`), компиляция завершается ошибкой.[^jls-9-6-4-4] Опечатка тогда становится ошибкой, а не новым методом:

<!-- snippet -->
```java title="Fee.java"
class Account {
    long monthlyFeeCents() {
        return 500;
    }
}

class StudentAccount extends Account {
    @Override
    long monthlyFeesCents() {
        return 0;
    }
}
```

```text
Fee.java:8: error: method does not override or implement a method from a supertype
    @Override
    ^
1 error
```

Без `@Override` этот код компилируется, и студенческие счета молча продолжают платить комиссию 500.

### Класс Object

`Object` — суперкласс любого другого класса, и все классы и типы массивов наследуют его методы.[^jls-4-3-2] Первыми вы встретите `toString`, `equals`, `hashCode` и `getClass`; `getClass`, `notify`, `notifyAll` и методы `wait` объявлены `final`, поэтому переопределить их нельзя.[^object-api] Если класс не переопределяет `toString`, он возвращает имя класса, `@` и хеш-код в шестнадцатеричной записи.[^object-tostring] Как правильно переопределять `equals`, `hashCode` и `toString`, разобрано в уроке [equals(), hashCode() и toString()](../equals-hashcode-tostring/).

### Восходящее и нисходящее приведение и instanceof

Присваивание объекта подкласса переменной типа суперкласса — это **расширяющее преобразование ссылки** (widening reference conversion, «восходящее приведение», upcast). Оно не требует приведения и никогда не бросает исключений во время выполнения.[^jls-5-1-5] Обратное направление — **сужающее преобразование ссылки** (narrowing reference conversion, «нисходящее приведение», downcast): ему нужно явное приведение и проверка во время выполнения, которая бросает `ClassCastException`, если объект не является экземпляром целевого типа.[^jls-5-1-6][^jls-15-16]

```java title="Casts.java"
public class Casts {
    static class Payment {
        final long amountCents;
        Payment(long amountCents) { this.amountCents = amountCents; }
    }

    static class CardPayment extends Payment {
        final String maskedPan;
        CardPayment(long amountCents, String maskedPan) {
            super(amountCents);
            this.maskedPan = maskedPan;
        }
    }

    static class BankTransfer extends Payment {
        final String iban;
        BankTransfer(long amountCents, String iban) {
            super(amountCents);
            this.iban = iban;
        }
    }

    public static void main(String[] args) {
        Payment p = new CardPayment(4_200, "**** 4242");  // upcast: implicit
        System.out.println(p.amountCents);                 // only Payment members visible

        if (p instanceof CardPayment) {
            CardPayment card = (CardPayment) p;            // downcast: checked at run time
            System.out.println(card.maskedPan);
        }
        if (p instanceof CardPayment c && c.amountCents > 1_000) {  // pattern, Java 16+
            System.out.println("large card payment " + c.maskedPan);
        }
        System.out.println(p instanceof BankTransfer);
        Payment none = null;
        System.out.println(none instanceof Payment);

        BankTransfer t = (BankTransfer) p;                 // compiles, fails at run time
    }
}
```

Вывод на JDK 17:

```text
4200
**** 4242
large card payment **** 4242
false
false
Exception in thread "main" java.lang.ClassCastException: class Casts$CardPayment cannot be cast to class Casts$BankTransfer (Casts$CardPayment and Casts$BankTransfer are in unnamed module of loader 'app')
	at Casts.main(Casts.java:38)
```

- Тип переменной определяет, какими членами можно пользоваться: через `p` видно только то, что объявляет `Payment`.[^jls-15-11-1]
- `x instanceof T` равно `true`, если `x` можно привести к `T` без `ClassCastException`, и всегда `false` для `null`.[^jls-15-20-2]
- `p instanceof CardPayment c` — форма сопоставления с образцом (pattern matching), окончательная начиная с Java 16: когда результат `true`, она ещё и объявляет `c` и присваивает ей значение.[^jep394][^jls-15-20-2] Образцы подробно разобраны в уроке [Сопоставление с образцом](../../03-core-apis/pattern-matching/).
- `(BankTransfer) p` компилируется, потому что переменная типа `Payment` может содержать `BankTransfer`; проверка происходит во время выполнения.[^jls-15-16] Приведение между типами, которые никогда не могут содержать один и тот же объект, вообще не компилируется: `(String) amount` для `Integer amount` даёт в javac 17 `error: incompatible types: Integer cannot be converted to String`.[^jls-15-16][^jls-15-20-2]

### final-классы и final-методы

У `final`-класса не может быть подклассов, а `final`-метод нельзя переопределить или скрыть.[^jls-8-1-4][^jls-8-4-3-3] `String` — `final`-класс,[^string-api] и javac 17 отвергает обе попытки:

```text
Money.java:1: error: cannot inherit from final String
class SafeString extends String {
                         ^
1 error
```

```text
Final.java:8: error: post(long) in SneakyLedger cannot override post(long) in Ledger
    void post(long cents) {
         ^
  overridden method is final
1 error
```

Java Tutorials советуют делать метод `final`, если его реализация критична для согласованного состояния объекта, и говорят, что методы, вызываемые из конструкторов, как правило, следует объявлять `final`.[^tut-final] Между «расширять может кто угодно» и `final` есть `sealed`, который перечисляет разрешённые прямые подклассы;[^jls-8-1-1-2] он разобран в уроке [Records, перечисления и запечатанные типы](../records-enums-sealed/).

### Наследование или композиция?

Есть два способа повторно использовать класс: **наследование** (`class SavingsAccount extends Account`: сберегательный счёт *является* счётом) и **композиция** (`class Statement { private final Account account; ... }`: выписка *содержит* счёт и вызывает его методы).

Наследование — это обещание каждому вызывающему: любой код, написанный для `Account`, должен работать и с `SavingsAccount`. Лисков и Винг формулируют это так: объекты подтипа должны вести себя так же, как объекты супертипа, насколько это может определить любая программа, использующая объекты супертипа.[^liskov-wing] Поэтому прежде чем писать `extends`, спросите себя:

- Можно ли каждый объект нового класса использовать везде, где ожидается суперкласс, не удивляя этот код?
- Нужны ли вашему классу *все* публичные методы суперкласса, причём навсегда?
- Существует ли суперкласс для того, чтобы его расширяли (задокументирован для этого, под вашим контролем или спроектирован как базовый класс)?

Если хоть один ответ «нет», храните объект другого класса в поле. Уровень [Middle](#middle-как-вызов-находит-метод-и-что-требует-переопределение) показывает, что иначе идёт не так, на примере биллинга.

## Middle: как вызов находит метод и что требует переопределение

### Два решения: сигнатура во время компиляции, метод во время выполнения

Вызов метода разрешается в два шага.

1. **Во время компиляции** javac определяет вызываемый метод по типу времени компиляции цели и типам аргументов (разрешение перегрузки, см. урок [Методы и передача параметров](../../01-basics/methods/)), а также **режим вызова** (invocation mode): `static` для `static`-метода, `super` для `super.m()`, `interface`, если тип — интерфейс, и `virtual` в остальных случаях.[^jls-15-12-3]
2. **Во время выполнения** для вызовов `virtual` и `interface` динамический поиск метода начинается с фактического класса целевого объекта, просматривает его, затем его суперклассы в поисках метода, переопределяющего выбранный при компиляции, и вызывает первый найденный. `private`-метод вызывается напрямую, без поиска.[^jls-15-12-4-4]

Шаг 2 JVM выполняет в инструкции `invokevirtual`: она выбирает метод по классу объекта на стеке операндов и по методу, разрешённому из символьной ссылки инструкции.[^jvms-invokevirtual] Выбор просматривает этот класс, затем его прямой суперкласс и так далее в поисках метода, который может переопределить разрешённый; разрешённый `private`-метод выбирается как есть.[^jvms-5-4-6] Диаграмма показывает этот поток для `a.kind()`, где `a` имеет тип `Account`.[^jls-15-12-3][^jvms-5-4-6]

```mermaid
flowchart TD
  src["Исходный код: a.kind(), a объявлена как Account"] -->|"javac"| sig["Выбор при компиляции: сигнатура Account.kind(), режим virtual"]
  sig -->|"генерирует"| bc["invokevirtual Account.kind"]
  bc -->|"во время выполнения"| cls["Берём класс объекта в a"]
  cls --> search{"Переопределяет ли этот класс kind()?"}
  search -->|"да"| run["Вызываем этот метод"]
  search -->|"нет"| up["Переходим к прямому суперклассу"]
  up --> search
```

Поля, `static`-методы и `private`-методы в этом поиске не участвуют.[^jls-15-11-1][^jls-15-12-4-4] Эта программа показывает все четыре случая:

```java title="Hiding.java"
public class Hiding {
    static class Account {
        String type = "account";
        static String bank() { return "ACME"; }
        String kind() { return "account"; }
        private String secret() { return "account secret"; }
        String reveal() { return secret(); }
    }

    static class Savings extends Account {
        String type = "savings";                          // hides Account.type
        static String bank() { return "ACME Savings"; }   // hides Account.bank()
        @Override
        String kind() { return "savings"; }               // overrides Account.kind()
        String secret() { return "savings secret"; }      // a new method, not an override
    }

    public static void main(String[] args) {
        Account a = new Savings();
        System.out.println(a.kind());
        System.out.println(a.type);
        System.out.println(((Savings) a).type);
        System.out.println(a.bank());
        System.out.println(a.reveal());
    }
}
```

Вывод:

```text
savings
account
savings
ACME
account secret
```

`javap -c Hiding.class` показывает, что javac 17 сгенерировал для `main` (фрагмент):

```text
      12: invokevirtual #16                 // Method Hiding$Account.kind:()Ljava/lang/String;
      ...
      22: getfield      #28                 // Field Hiding$Account.type:Ljava/lang/String;
      ...
      32: checkcast     #7                  // class Hiding$Savings
      35: getfield      #32                 // Field Hiding$Savings.type:Ljava/lang/String;
      ...
      46: invokestatic  #33                 // Method Hiding$Account.bank:()Ljava/lang/String;
      ...
      56: invokevirtual #36                 // Method Hiding$Account.reveal:()Ljava/lang/String;
```

- **`a.kind()`** в байт-коде ссылается на `Account.kind`, но выполняется `Savings.kind`: `invokevirtual` выбирает метод по классу объекта.[^jvms-invokevirtual][^jvms-5-4-6]
- **`a.type`** — это `getfield` поля `Account.type`. Доступ к полю привязывается к типу выражения во время компиляции, а не к классу во время выполнения; в объекте `Savings` два поля с именем `type`.[^jls-15-11-1] Поле подкласса с тем же именем **скрывает** поле суперкласса, даже если у него другой тип.[^jls-8-3] Java Tutorials не рекомендуют скрывать поля, потому что это затрудняет чтение кода.[^tut-hidevariables]
- **`a.bank()`** скомпилирован в `invokestatic Account.bank`: `static`-метод выбирается по типу времени компиляции, поэтому `Savings.bank` **скрывает** `Account.bank`, а не переопределяет его.[^jls-8-4-8-2][^jvms-invokestatic] Ключ `-Xlint:static` в javac предупреждает об обращении к `static`-члену через экземпляр;[^javac-lint] для этой строки javac 17 сообщает `static method should be qualified by type name, Account, instead of by an expression`.
- **`a.reveal()`** напечатал `account secret`. `private`-метод не наследуется и не может быть переопределён, поэтому `Savings.secret()` — не связанный с ним метод.[^jls-8-4-8-3] Для private-вызова внутри `reveal()` javac 17 сгенерировал `invokevirtual` (начиная с JDK 11 контроль доступа на основе гнёзд (nest-based access control) разрешает `invokevirtual` для private-методов[^jep181]), а JVM выбирает разрешённый `private`-метод сам по себе, не глядя на подклассы.[^jvms-5-4-6]
- **`super.describe()`** в `Accounts` выше компилируется в `invokespecial`, которая вызывает метод суперкласса напрямую.[^jvms-invokespecial][^jls-15-12-4-4]

### Правила переопределения

Метод экземпляра `mC` в классе `C` переопределяет `mA` в классе `A`, если `C` — подкласс `A`, сигнатура `mC` является подсигнатурой сигнатуры `mA` (то же имя и те же типы параметров или их стирание), а `mA` объявлен `public`, `protected` или с доступом на уровне пакета в том же пакете.[^jls-8-4-8-1][^jls-8-4-2] Сверх этого компилятор проверяет следующие правила (сообщения javac 17 получены компиляцией каждого нарушения):

| Правило | Что сообщает javac 17, если его нарушить |
|---------|------------------------------------------|
| Для `void` и примитивов тип возвращаемого значения совпадает; для ссылочного типа он может быть подтипом (ковариантный возврат)[^jls-8-4-5][^jls-8-4-8-3] | `return type int is not compatible with long` |
| Доступ не слабее: `public` остаётся `public`, `protected` становится `protected` или `public`, доступ на уровне пакета не должен стать `private`[^jls-8-4-8-3] | `attempting to assign weaker access privileges; was public` |
| Нет проверяемых исключений, которых не допускает `throws` переопределяемого метода[^jls-8-4-8-3] | `overridden method does not throw IOException` |
| Метод экземпляра не может переопределить `static`-метод, а `static`-метод не может скрыть метод экземпляра[^jls-8-4-8-1][^jls-8-4-8-2] | `overridden method is static` (метод экземпляра в подклассе) или `overriding method is static` (`static`-метод в подклассе) |
| `final`-метод нельзя переопределить[^jls-8-4-3-3] | `overridden method is final` |

Два случая похожи на переопределение, но им не являются. `private`-метод подкласс может «переобъявить» с любым типом возвращаемого значения и любым `throws`, потому что он вообще не переопределяется.[^jls-8-4-8-3] А метод с доступом на уровне пакета переопределяется только из того же пакета: подкласс из другого пакета, объявивший такой же метод, объявляет новый.[^jls-8-4-8-1]

**Ковариантные типы возвращаемого значения** позволяют переопределению возвращать более конкретный тип.[^jls-8-4-5] Здесь переопределение ещё и расширяет доступ до `public` и убирает проверяемое исключение — и то и другое разрешено:[^jls-8-4-8-3]

```java title="Covariant.java"
import java.io.IOException;

public class Covariant {
    static class Quote {
        final long rate;
        Quote(long rate) { this.rate = rate; }
    }

    static class FxQuote extends Quote {
        final String pair;
        FxQuote(long rate, String pair) { super(rate); this.pair = pair; }
    }

    static class QuoteSource {
        Quote latest() throws IOException {
            return new Quote(100);
        }
    }

    static class FxQuoteSource extends QuoteSource {
        @Override
        public FxQuote latest() {                     // wider access, subtype result, no throws
            return new FxQuote(108, "EUR/USD");
        }
    }

    public static void main(String[] args) throws IOException {
        FxQuoteSource fx = new FxQuoteSource();
        FxQuote q = fx.latest();                      // no cast, no IOException to handle
        System.out.println(q.pair + " " + q.rate);
        QuoteSource any = fx;
        System.out.println(any.latest().getClass().getSimpleName());
    }
}
```

Вывод:

```text
EUR/USD 108
FxQuote
```

В class-файле не может быть двух методов с одинаковыми именем и дескриптором, а дескриптор метода включает тип возвращаемого значения.[^jvms-4-6][^jvms-4-3-3] Поэтому `javap -p 'Covariant$FxQuoteSource.class'` показывает два метода `latest`:

```text
class Covariant$FxQuoteSource extends Covariant$QuoteSource {
  Covariant$FxQuoteSource();
  public Covariant$FxQuote latest();
  public Covariant$Quote latest() throws java.io.IOException;
}
```

Второй — **метод-мост** (bridge method), сгенерированный javac (`javap -v` показывает его флаги `ACC_PUBLIC, ACC_BRIDGE, ACC_SYNTHETIC`): у него старый дескриптор, поэтому вызовы, скомпилированные против `QuoteSource.latest()`, по-прежнему находят переопределение, а его код (`javap -c`) — один `invokevirtual` нового `latest()`.[^jls-15-12-4-5][^jvms-4-6][^jvms-5-4-6]

**Перегрузка — не переопределение.** Метод с тем же именем, но другими типами параметров — это перегрузка, которая выбирается во время компиляции ([Методы и передача параметров](../../01-basics/methods/)). JLS приводит классическую ошибку как причину появления `@Override`: если написать `public boolean equals(Foo that)` вместо `equals(Object that)`, получится перегрузка `equals`, и код, вызывающий `equals(Object)`, по-прежнему выполняет версию, унаследованную от `Object`.[^jls-9-6-4-4] В JDK есть реальный случай: `java.sql.Timestamp` объявляет `equals(Timestamp)`, а его документация говорит, что `equals(Object)` добавили позже, «to fix the incorrect signature» («чтобы исправить неверную сигнатуру»).[^timestamp-api]

### Как HotSpot реализует диспетчеризацию: vtable

JLS отмечает, что динамический поиск часто реализуют с помощью таблиц диспетчеризации методов для каждого класса.[^jls-15-12-4-4] HotSpot так и делает; ничего из перечисленного ниже спецификация не требует, но это объясняет, сколько стоит виртуальный вызов.

- Заголовок каждого объекта содержит **указатель на klass** (klass pointer) — метаданные его класса, и для объектов Java эти метаданные содержат **vtable** в стиле C++ (таблицу виртуальных методов).[^glossary-klass]
- В vtable класса есть слот для каждого виртуального метода, на который отвечает класс или его суперклассы. Она начинается со слотов суперкласса в тех же позициях, а подкласс заменяет унаследованные слоты методов, которые он переопределяет.[^hotspot-vcalls]
- Когда `invokevirtual` связывается, метод разрешается в индекс vtable. Вызов через vtable требует двух загрузок (указателя на klass из объекта и слота из vtable), а в HotSpot ещё и третьей — чтобы получить точку входа метода. Для `final`-метода слот в vtable может вообще не выделяться.[^hotspot-vcalls]
- Вызовы интерфейсных методов используют похожую структуру — itable.[^hotspot-vcalls]

В скомпилированном коде места вызова, как правило, не используют последовательность вызова через vtable:[^hotspot-vcalls] уровень [Senior](#senior-наследование-в-продакшене) показывает, что вместо этого делает JIT-компилятор.

### Проблема хрупкого базового класса

Подкласс видит в суперклассе больше, чем вызывающий код: переопределение метода меняет то, что делает собственный код суперкласса, когда вызывает этот метод («самоиспользование», self-use). Это показывает пример из JLS, где `Point.move` вызывает `clear()`: для `ColoredPoint` унаследованный `move` выполняет `ColoredPoint.clear`.[^jls-15-12-4-4] В результате подкласс зависит от того, какие из его методов вызывает суперкласс и когда. Здесь команда платежей берёт 10 центов за каждый идентификатор перевода, сохранённый в множестве:

```java title="Billing.java"
import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class Billing {
    // Inheritance: bill 10 cents for every transfer id we store
    static class BilledIdSet extends HashSet<String> {
        long billedCents;

        @Override
        public boolean add(String id) {
            billedCents += 10;
            return super.add(id);
        }

        @Override
        public boolean addAll(Collection<? extends String> ids) {
            billedCents += 10L * ids.size();
            return super.addAll(ids);             // HashSet.addAll calls add() for each id
        }
    }

    // Composition: hold a Set and forward to it
    static class BilledIds {
        private final Set<String> ids = new HashSet<>();
        long billedCents;

        boolean add(String id) {
            billedCents += 10;
            return ids.add(id);
        }

        boolean addAll(Collection<String> more) {
            billedCents += 10L * more.size();
            return ids.addAll(more);              // calls ids.add(), not BilledIds.add()
        }
    }

    public static void main(String[] args) {
        List<String> batch = List.of("T-1", "T-2", "T-3");
        BilledIdSet inherited = new BilledIdSet();
        inherited.addAll(batch);
        BilledIds composed = new BilledIds();
        composed.addAll(batch);
        System.out.println("inheritance: " + inherited.billedCents + " cents");
        System.out.println("composition: " + composed.billedCents + " cents");
    }
}
```

Вывод:

```text
inheritance: 60 cents
composition: 30 cents
```

Три перевода оплачены дважды. `HashSet` не объявляет `addAll`, а наследует его от `AbstractCollection`,[^hashset-api] чья документированная реализация обходит коллекцию и добавляет каждый элемент через `add`. В той же документации сказано, что она бросает `UnsupportedOperationException`, если `add` не переопределён.[^abstractcollection-addall] Поэтому `super.addAll` трижды вызвал переопределённый `add` — сверх уже насчитанных 30 центов. Подкласс корректен только для одной конкретной реализации суперкласса, и изменение этой реализации снова изменило бы счёт.

Михайлов и Секеринский описывают это как **проблему хрупкого базового класса** (fragile base class problem): в системах, где наследование кода служит для повторного использования, разработчики, не знающие о расширениях, могут выпустить на вид допустимую новую версию базового класса, которая повредит её расширения.[^fbc] Композиция `BilledIds` зависит только от того, что `Set.add` и `Set.addAll` делают для вызывающего кода, поэтому `HashSet` может меняться внутри, не меняя счёт. В JDK используется та же идея: `Collections.unmodifiableCollection` возвращает представление, операции чтения которого «read through» (проходят насквозь) к обёрнутой коллекции.[^collections-unmodifiable] Диаграмма показывает оба варианта.

```mermaid
classDiagram
  class HashSet~String~
  class BilledIdSet {
    +add(String) boolean
    +addAll(Collection) boolean
  }
  class BilledIds {
    -Set~String~ ids
    +add(String) boolean
    +addAll(Collection) boolean
  }
  HashSet~String~ <|-- BilledIdSet : наследует
  BilledIds o-- HashSet~String~ : хранит и делегирует
```

У композиции есть цена: `BilledIds` не подтип `Set`, поэтому его нельзя передать туда, где ожидается `Set`.[^jls-5-1-5] Если он должен им быть, он реализует `Set<String>` и делегирует каждый метод обёрнутому множеству, по-прежнему не наследуя никакой реализации.

## Senior: наследование в продакшене

### Переопределяемые вызовы в конструкторах

Конструктор суперкласса, вызывающий переопределяемый метод, запускает переопределение из подкласса раньше, чем инициализируются собственные поля подкласса: конструктор суперкласса выполняется до инициализаторов полей и тела конструктора подкласса.[^jls-12-5] Урок [Классы и объекты](../classes-and-objects/) показывает этот эффект на значениях по умолчанию; в продакшене это часто `NullPointerException` в коде валидации:

```java title="CrossBorder.java"
import java.util.Set;

public class CrossBorder {
    static class Payment {
        final long amountCents;

        Payment(long amountCents) {
            this.amountCents = amountCents;
            validate();                                   // overridable call
        }

        void validate() {
            if (amountCents <= 0) throw new IllegalArgumentException("amount " + amountCents);
        }
    }

    static class CrossBorderPayment extends Payment {
        private final Set<String> allowed = Set.of("EUR", "USD");
        private final String currency;

        CrossBorderPayment(long amountCents, String currency) {
            super(amountCents);                           // validate() runs inside
            this.currency = currency;
        }

        @Override
        void validate() {
            super.validate();
            if (!allowed.contains(currency)) throw new IllegalArgumentException(currency);
        }
    }

    public static void main(String[] args) {
        new CrossBorderPayment(5_000, "EUR");
    }
}
```

Вывод на JDK 17:

```text
Exception in thread "main" java.lang.NullPointerException: Cannot invoke "java.util.Set.contains(Object)" because "this.allowed" is null
	at CrossBorder$CrossBorderPayment.validate(CrossBorder.java:29)
	at CrossBorder$Payment.<init>(CrossBorder.java:9)
	at CrossBorder$CrossBorderPayment.<init>(CrossBorder.java:22)
	at CrossBorder.main(CrossBorder.java:34)
```

**Как это распознать.** В трассировке стека метод подкласса вызывается из `<init>` (конструктора) суперкласса, который сам вызван из `<init>` подкласса.[^jvms-2-9-1] Поле, которое равно `null` (или нулю), инициализирует подкласс — здесь это `allowed`, хотя оно `final` и у него есть инициализатор.[^jls-12-5]

**Что делать.**

- JEP 513 цитирует *Effective Java*, Item 19: «Constructors must not invoke overridable methods» («конструкторы не должны вызывать переопределяемые методы»).[^jep513] Сделайте такой метод `private` или `final` либо сделайте класс `final` (`private`-методы и методы `final`-класса ведут себя так, как если бы были `final`[^jls-8-4-3-3]); Java Tutorials говорят, что методы, вызываемые из конструкторов, как правило, следует объявлять `final`.[^tut-final]
- javac из JDK 21 предупреждает о таких конструкторах с ключом `-Xlint:this-escape`, но только если подкласс может существовать вне компилируемого модуля (или пакета).[^javac-this-escape] javac из JDK 17 отвергает `-Xlint:this-escape` как недопустимый флаг.[^javac17-lint]
- Начиная с JDK 25 в конструкторе могут быть инструкции до `super(...)`, поэтому подкласс может присвоить свои поля (без инициализаторов) до того, как выполнится конструктор суперкласса.[^jep513]

### Подклассы, нарушающие контракт

Требование Лисков и Винг: любое свойство, доказанное для объектов супертипа, выполняется и для объектов подтипа.[^liskov-wing] Подкласс, который компилируется, всё равно может его нарушать, и страдает код, написанный для суперкласса, часто далеко от подкласса. В самом JDK есть два задокументированных случая:

- **`java.sql.Timestamp extends java.util.Date`.** `Timestamp.equals(Object)` никогда не возвращает `true` для объекта, который не является `Timestamp`, поэтому он не симметричен с `Date.equals`. Документация рекомендует не рассматривать значения `Timestamp` обобщённо как экземпляры `Date` и говорит, что это наследование «really denotes implementation inheritance, and not type inheritance» («на самом деле означает наследование реализации, а не наследование типа»).[^timestamp-api]
- **`java.util.Properties extends Hashtable`.** Из-за наследования `put` и `putAll` позволяют вставить ключи или значения, которые не являются `String`; использовать их настоятельно не рекомендуется, а `store` на таком «скомпрометированном» объекте завершается ошибкой.[^properties-api]

Вот как первый случай превращается в повторный расчёт:

```java title="Settlement.java"
import java.sql.Timestamp;
import java.util.Date;
import java.util.HashSet;
import java.util.Set;

public class Settlement {
    public static void main(String[] args) {
        long millis = 1_700_000_000_000L;
        Date booked = new Date(millis);                 // from the booking service
        Timestamp settled = new Timestamp(millis);      // from a JDBC result set

        System.out.println(booked.equals(settled));
        System.out.println(settled.equals(booked));

        Set<Date> seen = new HashSet<>();
        seen.add(booked);
        System.out.println(seen.contains(settled));     // "already processed?"
    }
}
```

Вывод:

```text
true
false
false
```

`Date.equals` принимает любой `Date`, который представляет ту же миллисекунду, а `Timestamp` — это `Date`.[^date-equals] `HashSet.contains(o)` определён через `Objects.equals(o, e)`, который вызывает `equals` своего первого аргумента — здесь `Timestamp`.[^hashset-contains][^objects-equals] Поэтому ответ на вопрос «видели ли мы уже этот платёж?» зависит от того, какой объект пришёл из базы данных. Такие симптомы (не обнаруженный дубликат, `contains`, возвращающий `false` для элемента, который «там есть», `put`, добавляющий вторую запись) происходят из контракта `equals`, поэтому урок [equals(), hashCode() и toString()](../equals-hashcode-tostring/) разбирает его подробно. Урок [SOLID](../solid/) рассматривает принцип подстановки Лисков как правило проектирования.

### Изменение базового класса ломает двоичные файлы

Подкласс, скомпилированный против версии 1 библиотеки, часто запускают с версией 2 без перекомпиляции, например после обновления зависимости. Глава 13 JLS перечисляет, какие изменения класса сохраняют работоспособность уже существующих двоичных файлов:[^jls-13-4-2-3][^jls-13-4-17][^jls-13-4-16][^jls-13-4-19][^jls-13-4-7][^jls-13-4-12]

| Изменение в базовом классе | Влияние на существующий двоичный файл подкласса или вызывающего кода |
|----------------------------|-----------------------------------------------------------------------|
| Класс становится `final` | `IncompatibleClassChangeError` при загрузке двоичного файла подкласса[^jls-13-4-2-3] |
| Метод становится `final` | `IncompatibleClassChangeError`, если подкласс его переопределяет[^jls-13-4-17] |
| Метод становится `abstract` | `AbstractMethodError` при его вызове[^jls-13-4-16] |
| Метод меняется между `static` и методом экземпляра | `IncompatibleClassChangeError` при его использовании[^jls-13-4-19] |
| Член получает более узкий доступ | ошибка связывания при разрешении двоичного файла[^jls-13-4-7] |
| Метод удалён | `NoSuchMethodError` при связывании ссылки на него, если в суперклассе не объявлен подходящий метод[^jls-13-4-12] |
| Метод добавлен | совместимость с существующими двоичными файлами не нарушается[^jls-13-4-12] |

Первые два случая JVM обнаруживает, когда создаёт подкласс: при выводе класса (derivation) бросается `IncompatibleClassChangeError`, если прямой суперкласс — `final` или если класс объявляет метод экземпляра, который может переопределить `final`-метод суперкласса.[^jvms-5-3-5] Чтобы увидеть это, скомпилируйте подкласс против версии 1, а затем перекомпилируйте только библиотеку:

<!-- snippet -->
```bash
javac -d out v1/Ledger.java app/AuditLedger.java   # v1: public void post(long cents)
java -cp out AuditLedger
javac -d out v2/Ledger.java                        # v2: public final void post(long cents)
java -cp out AuditLedger                           # AuditLedger was not recompiled
```

```text
audit 500
posted 500
Error: LinkageError occurred while loading main class AuditLedger
	java.lang.IncompatibleClassChangeError: class AuditLedger overrides final method Ledger.post(J)V
```

`AuditLedger` переопределяет `post` и вызывает `super.post`. В сервисе та же ошибка появляется при первой загрузке подкласса — это может быть старт или первый запрос, которому он нужен.[^jvms-5-3-5] Если перекомпилировать `AuditLedger` против версии 2, получится ошибка компиляции `overridden method is final`.

Последняя строка таблицы требует наибольшего внимания: ничего не падает, но поведение может измениться. В версии 2 метод `PaymentProcessor.process` из библиотеки начинает вызывать новый `protected`-метод:

<!-- snippet -->
```java title="PaymentProcessor.java"
public class PaymentProcessor {                    // v2; v1 printed "processed " + cents
    public void process(long cents) {
        notifyCustomer("processed " + cents);
    }

    protected void notifyCustomer(String text) {   // new in v2
        System.out.println("email to customer: " + text);
    }
}
```

У подкласса приложения, написанного против версии 1, уже был `public void notifyCustomer(String)` для собственных нужд:

<!-- snippet -->
```java title="FxProcessor.java"
public class FxProcessor extends PaymentProcessor {
    public void notifyCustomer(String text) {      // written against v1
        System.out.println("SMS to FX desk: " + text);
    }

    public static void main(String[] args) {
        new FxProcessor().process(500);
    }
}
```

С версией 1 `process` печатал `processed 500`. С версией 2 и старым `FxProcessor.class` он напечатал:

```text
SMS to FX desk: processed 500
```

Вызов из библиотеки теперь диспетчеризуется в метод подкласса, потому что выбор метода находит метод подкласса, переопределяющий новый.[^jvms-5-4-6][^jls-15-12-4-4] Перекомпиляция `FxProcessor` с `javac -Xlint:all` против версии 2 не дала ни ошибки, ни предупреждения (`public`-метод может переопределять `protected`-метод[^jls-8-4-8-3]), и программа напечатала ту же строку. Это проблема хрупкого базового класса в её двоичной форме.[^fbc]

Что из этого следует для библиотеки или общего базового класса:

- Решайте при проектировании, какие классы предназначены для расширения. У `final`-класса нет подклассов, а у `sealed`-класса — только разрешённые, поэтому никакой неизвестный подкласс не может зависеть от того, как их методы вызывают друг друга; сделать класс `final` позже — само по себе двоично несовместимое изменение.[^jls-8-1-1-2][^jls-13-4-2-3]
- `@Override` на каждом переопределении превращает часть таких сюрпризов в ошибки компиляции при следующей перекомпиляции: например, если метод удалён из базового класса, аннотированный метод подкласса становится ошибкой.[^jls-9-6-4-4]
- `NoSuchMethodError`, `AbstractMethodError` и `IllegalAccessError` — подклассы `IncompatibleClassChangeError`, который является `LinkageError`.[^icce-api] JLS гарантирует, что динамический поиск метода найдёт метод для вызова, только если все классы скомпилированы согласованно; иначе возможны эти ошибки.[^jls-15-12-4-4] После обновления такая ошибка указывает на двоичные файлы, скомпилированные против другой версии класса, чем та, что выполняется.

### Мегаморфные места вызова и девиртуализация

Виртуальные вызовы в Java повсюду, поэтому HotSpot прилагает много усилий, чтобы их избежать. Вики HotSpot описывает эти приёмы:[^hotspot-perf]

- **Анализ иерархии классов** (class hierarchy analysis, CHA). Если загруженные классы это позволяют, виртуальный вызов компилируется как прямой. Компилятор регистрирует **зависимость** (dependency; например, «у метода `Foo.bar` нет переопределений»), и если позже загружается класс, который её нарушает, затронутый скомпилированный код деоптимизируется.[^hotspot-perf][^glossary-dependency]
- **Профили типов** (type profiles). Интерпретатор и компилятор первого уровня записывают для каждого места вызова классы получателей, которые они видели; HotSpot 17 по умолчанию записывает 2 (`TypeProfileWidth`).[^hotspot-perf][^globals-typeprofile] Место вызова с перекошенным профилем компилируется с проверкой на частый класс (или два), и вызов на быстром пути часто встраивается.[^hotspot-perf]
- **Встроенные кэши** (inline caches). Место вызова без надёжных данных профиля начинается несвязанным, становится мономорфным при первом вызове и становится «мегаморфным», когда появляется второй класс получателя; мегаморфные вызовы идут через заглушки vtable или itable.[^hotspot-perf][^hotspot-vcalls]

C2, оптимизирующий компилятор, использует профиль типов виртуального места вызова, если оно видело один класс, два класса (биморфное встраивание, `UseBimorphicInlining`) или один класс не меньше чем в 90% вызовов (`TypeProfileMajorReceiverPercent`); если ни один из этих приёмов не подходит, он генерирует виртуальный вызов.[^c2-docall][^c2-globals] Эта программа выполняет одно место вызова с одним, двумя или тремя классами получателя:

```java title="Fees.java"
public class Fees {
    static abstract class FeeRule {
        abstract long fee(long amountCents);
    }
    static final class Flat extends FeeRule {
        long fee(long amountCents) { return 30; }
    }
    static final class Percent extends FeeRule {
        long fee(long amountCents) { return amountCents / 100; }
    }
    static final class Capped extends FeeRule {
        long fee(long amountCents) { return Math.min(amountCents / 50, 500); }
    }

    static long total(FeeRule[] rules, long amountCents) {
        long sum = 0;
        for (FeeRule rule : rules) {
            sum += rule.fee(amountCents);            // the call site
        }
        return sum;
    }

    static FeeRule make(int kind) {
        switch (kind) {
            case 0: return new Flat();
            case 1: return new Percent();
            default: return new Capped();
        }
    }

    public static void main(String[] args) {
        int kinds = args.length > 0 ? Integer.parseInt(args[0]) : 3;
        FeeRule[] rules = new FeeRule[3_000];
        for (int i = 0; i < rules.length; i++) rules[i] = make(i % kinds);
        long result = 0;
        for (int round = 0; round < 20_000; round++) result += total(rules, 10_000);
        System.out.println(kinds + " classes: " + result);
    }
}
```

Вывод `java Fees`:

```text
3 classes: 6600000000
```

Фрагмент решений о встраивании для этого места вызова с одним и с тремя классами (JDK 17; отступы убраны; счётчики меняются от запуска к запуску):

<!-- snippet -->
```bash
java -XX:+UnlockDiagnosticVMOptions -XX:+PrintInlining Fees 1 | grep -E "::fee|TypeProfile"
java -XX:+UnlockDiagnosticVMOptions -XX:+PrintInlining Fees 3 | grep -E "::fee|TypeProfile"
```

```text
# one class at the call site
@ 31   Fees$Flat::fee (4 bytes)   inline (hot)
 \-> TypeProfile (932747/932747 counts) = Fees$Flat

# three classes, a third of the calls each
@ 31   Fees$FeeRule::fee (0 bytes)   virtual call
```

Строки C1 `no static binding`, которые тоже появляются, означают, что компилятор первого уровня не смог связать вызов статически и не встроил его.[^c1-graphbuilder] Встраивание важно не только экономией вызова: оно расширяет участок кода, который компилятор оптимизирует целиком, а цикл, содержащий вызов, лучше всего оптимизируется, когда вызов встроен.[^hotspot-perf] Поэтому горячий путь, который видит много реализаций одного метода, например конвейер правил комиссий, лимитов или антифрода, вызываемых через один интерфейс или базовый класс, может работать медленнее, чем та же логика с меньшим числом классов получателя в этом месте вызова. Измеряйте, прежде чем перепроектировать: `-XX:+PrintInlining` показывает решения, а бенчмарк — важны ли они ([JIT-оптимизации](../../09-jvm/jit-optimizations/), [Бенчмаркинг](../../09-jvm/benchmarking/)).

`final` — не переключатель производительности: JLS говорит, что `final` у метода не означает, что его можно безопасно встроить во время компиляции, потому что на этапе связывания может появиться новая версия,[^jls-13-4-22] а JIT-компилятор HotSpot и так обращается с виртуальным вызовом как с прямым, когда загруженная иерархия классов это позволяет.[^hotspot-perf]

## Частые ошибки и заблуждения

- **«У подкласса нет private-полей суперкласса».** Он их не наследует, поэтому не может обращаться к ним по имени, но каждый объект подкласса их содержит.[^jls-8-3][^jls-12-5]
- **«Конструкторы наследуются».** Они не являются членами и никогда не наследуются; подкласс объявляет свои и вызывает один из конструкторов суперкласса через `super(...)`.[^jls-8-2][^jls-8-8-7]
- **«`super()` вызывается, только если я его напишу».** Конструктор без `this(...)` или `super(...)` неявно начинается с `super()` и не компилируется, если у суперкласса нет такого конструктора.[^jls-8-8-7]
- **«Приведение к суперклассу вызывает метод суперкласса».** `((Account) this).describe()` всё равно вызывает переопределение; до переопределённого метода добирается только `super.describe()`.[^jls-8-4-8-1]
- **«Статические методы можно переопределить».** Они скрываются: какой из них выполнится, решает тип времени компиляции.[^jls-8-4-8-2]
- **«Поля полиморфны, как методы».** Доступ к полю использует тип времени компиляции; поле подкласса с тем же именем скрывает поле суперкласса.[^jls-15-11-1][^jls-8-3]
- **«`equals(Account other)` переопределяет `equals`».** Он его перегружает; `@Override` бы его отверг.[^jls-9-6-4-4]
- **«Переопределение может бросать любые исключения».** Оно может бросать любые непроверяемые исключения, но никакие проверяемые, которых не допускает `throws` переопределяемого метода.[^jls-8-4-8-3][^jls-8-4-6]
- **«Нисходящее приведение, которое компилируется, безопасно».** Сужающее преобразование ссылки проверяется во время выполнения и может бросить `ClassCastException`.[^jls-5-1-6]
- **«`null instanceof Payment` бросает исключение».** Результат — `false`.[^jls-15-20-2]
- **«Если это подкласс, его можно использовать везде, где используется суперкласс».** Компилятор проверяет типы, а не поведение; для компилятора `Timestamp` — это `Date`, но его документация говорит не рассматривать его как `Date`.[^timestamp-api][^liskov-wing]
- **«Добавить метод в базовый класс всегда безопасно».** Это двоично совместимо, но существующий метод подкласса с той же сигнатурой начинает его переопределять.[^jls-13-4-12][^jvms-5-4-6]
- **«Делайте методы `final`, чтобы JIT мог их встроить».** HotSpot девиртуализирует виртуальные вызовы, когда загруженная иерархия классов это позволяет, и встраивает их по профилям типов; `final` — это проектное решение о расширяемости.[^hotspot-perf][^jls-13-4-22]

## На собеседовании

### Junior

- Что наследует подкласс, а что не наследует?
- Что делает `super(...)` и что происходит, если его не написать?
- Чем перегрузка отличается от переопределения?
- Зачем нужен `@Override`?
- Что такое восходящее и нисходящее приведение? Когда возникает `ClassCastException` и как его избежать?
- Когда вы выберете композицию вместо наследования?

### Middle

- Как JVM решает, какой метод выполнит виртуальный вызов? Что делает `invokevirtual`?
- Почему `a.type` печатает поле суперкласса, а `a.kind()` выполняет метод подкласса?
- Можно ли переопределить статический метод? А private-метод?
- Какие правила действуют для типа возвращаемого значения, доступа и исключений переопределяющего метода? Что такое ковариантный тип возвращаемого значения и что такое метод-мост?
- Объясните проблему хрупкого базового класса на примере.

### Senior

- Сервис бросает `NullPointerException` на `final`-поле с инициализатором из метода, вызванного конструктором суперкласса. Объясните и исправьте.
- После обновления зависимости сервис падает при старте с `IncompatibleClassChangeError: class X overrides final method ...`. Что произошло и что вы сделаете?
- После обновления ничего не падает, но клиенты получают уведомления из кода, который не должен их отправлять. Как к этому могло привести наследование?
- Множество для дедупликации пропускает дубликаты, когда часть событий приходит из JDBC. Что вы заподозрите?
- Горячий цикл вызывает один интерфейсный метод на дюжине реализаций. Почему он может быть медленным и как вы это проверите?

## Проверьте себя

### Junior

- [ ] Я умею написать подкласс, который вызывает `super(...)`, переопределяет методы с `@Override` и вызывает `super.method()`
- [ ] Я умею выполнять восходящее и нисходящее приведение, проверять через `instanceof` и предсказывать, когда приведение бросит `ClassCastException`
- [ ] Я умею решить, должен ли новый класс расширять другой или хранить его в поле

### Middle

- [ ] Я умею объяснить шаги виртуального вызова во время компиляции и во время выполнения и читать `invokevirtual`, `invokespecial`, `invokestatic` и `getfield` в выводе `javap`
- [ ] Я умею применять правила переопределения и отличать переопределение от сокрытия и перегрузки
- [ ] Я умею объяснить проблему хрупкого базового класса и переписать наследующий класс через композицию

### Senior

- [ ] Я умею распознать переопределяемый вызов из конструктора в трассировке стека и исправить его
- [ ] Я умею распознать подкласс, нарушающий контракт суперкласса, и объяснить, к каким ошибкам он приводит
- [ ] Я умею предсказать последствия изменения базового класса для существующих двоичных файлов и объяснить возникающий `LinkageError`
- [ ] Я умею объяснить CHA, профили типов и мегаморфные места вызова и проверить решения о встраивании с помощью `-XX:+PrintInlining`

## Что почитать дальше

- [The Java Language Specification, §8.4.8](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8): наследование, переопределение и сокрытие, с примерами.
- [The Java Language Specification, §15.12.4](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4): вычисление вызовов методов во время выполнения, включая динамический поиск метода.
- [The Java Language Specification, Chapter 13](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html): двоичная совместимость, изменение за изменением.
- [OpenJDK HotSpot Wiki: Performance techniques](https://wiki.openjdk.org/display/HotSpot/PerformanceTechniques): CHA, профили типов, встроенные кэши и деоптимизация.
- [Liskov and Wing, A Behavioral Notion of Subtyping](https://www.cs.cmu.edu/~wing/publications/LiskovWing94.pdf): статья, которая определяет поведенческое подтипирование.

[^jls-4-3-2]: [Java Language Specification, Java SE 21, §4.3.2 The Class Object](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.3.2)
[^jls-5-1-5]: [Java Language Specification, Java SE 21, §5.1.5 Widening Reference Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.5)
[^jls-5-1-6]: [Java Language Specification, Java SE 21, §5.1.6 Narrowing Reference Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.6)
[^jls-8-1-1-2]: [Java Language Specification, Java SE 21, §8.1.1.2 `sealed`, `non-sealed`, and `final` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.2)
[^jls-8-1-4]: [Java Language Specification, Java SE 21, §8.1.4 Superclasses and Subclasses](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.4)
[^jls-8-2]: [Java Language Specification, Java SE 21, §8.2 Class Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.2)
[^jls-8-3]: [Java Language Specification, Java SE 21, §8.3 Field Declarations (hiding and inheritance of fields)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.3)
[^jls-8-4-2]: [Java Language Specification, Java SE 21, §8.4.2 Method Signature](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.2)
[^jls-8-4-3-3]: [Java Language Specification, Java SE 21, §8.4.3.3 `final` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.3.3)
[^jls-8-4-5]: [Java Language Specification, Java SE 21, §8.4.5 Method Result](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.5)
[^jls-8-4-6]: [Java Language Specification, Java SE 21, §8.4.6 Method Throws](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.6)
[^jls-8-4-8-1]: [Java Language Specification, Java SE 21, §8.4.8.1 Overriding (by Instance Methods)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.1)
[^jls-8-4-8-2]: [Java Language Specification, Java SE 21, §8.4.8.2 Hiding (by Class Methods)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.2)
[^jls-8-4-8-3]: [Java Language Specification, Java SE 21, §8.4.8.3 Requirements in Overriding and Hiding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.3)
[^jls-8-8-7]: [Java Language Specification, Java SE 21, §8.8.7 Constructor Body](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.7)
[^jls-8-8-9]: [Java Language Specification, Java SE 21, §8.8.9 Default Constructor](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.9)
[^jls-9-6-4-4]: [Java Language Specification, Java SE 21, §9.6.4.4 `@Override`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6.4.4)
[^jls-12-5]: [Java Language Specification, Java SE 21, §12.5 Creation of New Class Instances](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.5)
[^jls-13-4-2-3]: [Java Language Specification, Java SE 21, §13.4.2.3 `final` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.2.3)
[^jls-13-4-7]: [Java Language Specification, Java SE 21, §13.4.7 Access to Members and Constructors](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.7)
[^jls-13-4-12]: [Java Language Specification, Java SE 21, §13.4.12 Method and Constructor Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.12)
[^jls-13-4-16]: [Java Language Specification, Java SE 21, §13.4.16 `abstract` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.16)
[^jls-13-4-17]: [Java Language Specification, Java SE 21, §13.4.17 `final` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.17)
[^jls-13-4-19]: [Java Language Specification, Java SE 21, §13.4.19 `static` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.19)
[^jls-13-4-22]: [Java Language Specification, Java SE 21, §13.4.22 Method and Constructor Body](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.22)
[^jls-15-11-1]: [Java Language Specification, Java SE 21, §15.11.1 Field Access Using a Primary (Example 15.11.1-1, static binding for field access)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.11.1)
[^jls-15-12-3]: [Java Language Specification, Java SE 21, §15.12.3 Compile-Time Step 3: Is the Chosen Method Appropriate? (invocation mode)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.3)
[^jls-15-12-4-4]: [Java Language Specification, Java SE 21, §15.12.4.4 Locate Method to Invoke](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.4)
[^jls-15-12-4-5]: [Java Language Specification, Java SE 21, §15.12.4.5 Create Frame, Synchronize, Transfer Control (bridge methods)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.5)
[^jls-15-16]: [Java Language Specification, Java SE 21, §15.16 Cast Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.16)
[^jls-15-20-2]: [Java Language Specification, Java SE 21, §15.20.2 The `instanceof` Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.20.2)
[^jvms-2-9-1]: [Java Virtual Machine Specification, Java SE 21, §2.9.1 Instance Initialization Methods](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html#jvms-2.9.1)
[^jvms-4-3-3]: [Java Virtual Machine Specification, Java SE 21, §4.3.3 Method Descriptors](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html#jvms-4.3.3)
[^jvms-4-6]: [Java Virtual Machine Specification, Java SE 21, §4.6 Methods (`ACC_BRIDGE`, unique name and descriptor)](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html#jvms-4.6)
[^jvms-5-3-5]: [Java Virtual Machine Specification, Java SE 21, §5.3.5 Deriving a Class from a class File Representation](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.3.5)
[^jvms-5-4-6]: [Java Virtual Machine Specification, Java SE 21, §5.4.6 Method Selection](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.4.6)
[^jvms-invokevirtual]: [Java Virtual Machine Specification, Java SE 21, §6.5 `invokevirtual`](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.invokevirtual)
[^jvms-invokespecial]: [Java Virtual Machine Specification, Java SE 21, §6.5 `invokespecial`](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.invokespecial)
[^jvms-invokestatic]: [Java Virtual Machine Specification, Java SE 21, §6.5 `invokestatic`](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.invokestatic)
[^object-api]: [Object (Java SE 21 API): class description and method summary](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html)
[^object-tostring]: [Object.toString() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#toString())
[^string-api]: [String (Java SE 21 API): `public final class String`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html)
[^hashset-api]: [HashSet (Java SE 21 API): methods declared in class AbstractCollection](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html)
[^hashset-contains]: [HashSet.contains(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html#contains(java.lang.Object))
[^abstractcollection-addall]: [AbstractCollection.addAll(Collection) (Java SE 21 API): Implementation Requirements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/AbstractCollection.html#addAll(java.util.Collection))
[^collections-unmodifiable]: [Collections.unmodifiableCollection(Collection) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#unmodifiableCollection(java.util.Collection))
[^objects-equals]: [Objects.equals(Object, Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#equals(java.lang.Object,java.lang.Object))
[^date-equals]: [Date.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Date.html#equals(java.lang.Object))
[^timestamp-api]: [java.sql.Timestamp (Java SE 21 API): class description and `equals(Object)`](https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/Timestamp.html)
[^properties-api]: [Properties (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Properties.html)
[^javac-this-escape]: [JDK 21 Tool Specifications: javac, `-Xlint` key `this-escape`](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-Xlint-custom)
[^jep181]: [JEP 181: Nest-Based Access Control (JDK 11)](https://openjdk.org/jeps/181)
[^jep394]: [JEP 394: Pattern Matching for instanceof (JDK 16)](https://openjdk.org/jeps/394)
[^jep513]: [JEP 513: Flexible Constructor Bodies (JDK 25), Motivation and Description](https://openjdk.org/jeps/513)
[^hotspot-vcalls]: [OpenJDK HotSpot Wiki: VirtualCalls](https://wiki.openjdk.org/display/HotSpot/VirtualCalls)
[^hotspot-perf]: [OpenJDK HotSpot Wiki: Performance techniques used in the Hotspot JVM (Methods, Profiling, Deoptimization)](https://wiki.openjdk.org/display/HotSpot/PerformanceTechniques)
[^glossary-klass]: [HotSpot Glossary of Terms: klass pointer](https://openjdk.org/groups/hotspot/docs/HotSpotGlossary.html)
[^glossary-dependency]: [HotSpot Glossary of Terms: dependency, deoptimization](https://openjdk.org/groups/hotspot/docs/HotSpotGlossary.html)
[^globals-typeprofile]: [OpenJDK jdk17u, `runtime/globals.hpp`: `TypeProfileWidth`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/globals.hpp)
[^c2-globals]: [OpenJDK jdk17u, `opto/c2_globals.hpp`: `UseBimorphicInlining`, `TypeProfileMajorReceiverPercent`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/opto/c2_globals.hpp)
[^c2-docall]: [OpenJDK jdk17u, `opto/doCall.cpp`: `Compile::call_generator`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/opto/doCall.cpp)
[^javac-lint]: [JDK 21 Tool Specifications: javac, `-Xlint` key `static`](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-Xlint-custom)
[^javac17-lint]: [JDK 17 Tool Specifications: javac, `-Xlint` keys](https://docs.oracle.com/en/java/javase/17/docs/specs/man/javac.html#option-Xlint-custom)
[^icce-api]: [IncompatibleClassChangeError (Java SE 21 API): class hierarchy and direct known subclasses](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/IncompatibleClassChangeError.html)
[^c1-graphbuilder]: [OpenJDK jdk17u, `c1/c1_GraphBuilder.cpp`: "no static binding"](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/c1/c1_GraphBuilder.cpp)
[^tut-subclasses]: [The Java Tutorials: Inheritance (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/subclasses.html)
[^tut-polymorphism]: [The Java Tutorials: Polymorphism (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/polymorphism.html)
[^tut-hidevariables]: [The Java Tutorials: Hiding Fields (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/hidevariables.html)
[^tut-final]: [The Java Tutorials: Writing Final Classes and Methods (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/final.html)
[^liskov-wing]: [Barbara Liskov and Jeannette Wing, A Behavioral Notion of Subtyping, ACM TOPLAS 16(6), 1994, §1 Introduction and abstract](https://www.cs.cmu.edu/~wing/publications/LiskovWing94.pdf)
[^fbc]: [Leonid Mikhajlov and Emil Sekerinski, A Study of the Fragile Base Class Problem, ECOOP 1998, LNCS 1445 (abstract)](https://experts.mcmaster.ca/scholarly-works/1406792)
