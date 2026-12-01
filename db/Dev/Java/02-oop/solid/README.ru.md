---
id: java.oop.solid
lang: ru
title: "Принципы проектирования: SOLID"
outcomes:
  junior:
    - "Называть, что означает каждая буква SOLID, и понимать, что принципы — эвристики, а не правила"
    - "Узнавать основную идею каждого принципа в небольшом примере"
  middle:
    - "Объяснять каждый принцип SOLID на примере «до и после» из платёжного сервиса"
    - "Находить нарушения на ревью кода по их запахам: несколько причин для изменения, растущий switch по коду типа, подтип, который отказывается от унаследованной операции, «толстый» интерфейс, бизнес-логика, которая сама создаёт свою инфраструктуру"
  senior:
    - "Решать, когда применение принципа стоит дороже, чем экономит (спекулятивные абстракции, интерфейс для каждого класса), и защищать этот компромисс"
    - "Выбирать между открытой иерархией и sealed-иерархией с сопоставлением с образцом и объяснять, от чего отказывается каждый вариант"
    - "Отличать инверсию зависимостей от внедрения зависимостей и IoC-контейнеров и использовать их, чтобы код можно было тестировать"
translation_of: README.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-29
  checked_by: [verify-content]
---

# Принципы проектирования: SOLID

> **Почему это важно:** SOLID даёт имена проблемам проектирования, которые всплывают на ревью кода: класс, который правят три команды; `switch`, который растёт с каждым новым способом оплаты; подкласс, который бросает исключение там, где родитель работал; интерфейс, который никто не может реализовать полностью; бизнес-логика, которая сама создаёт себе подключение к базе данных.[^martin-ood][^martin-solid-start] Junior-разработчику нужно знать пять названий и идею каждого. Middle-разработчику нужно объяснить каждый принцип на примере и указать на нарушения в пул-реквесте. Senior-инженеру нужно знать, когда принцип окупает свою цену, как sealed-типы и сопоставление с образцом меняют компромисс открытости/закрытости и как инверсия зависимостей связана с внедрением зависимостей и Spring.

## TL;DR

- SOLID называет пять принципов проектирования классов, которые собрал Роберт Мартин (Robert C. Martin): единственной ответственности (Single Responsibility), открытости/закрытости (Open-Closed), подстановки Лисков (Liskov Substitution), разделения интерфейсов (Interface Segregation) и инверсии зависимостей (Dependency Inversion).[^martin-ood] Сам Мартин называет их эвристиками, а не правилами или законами; применять их нужно с умом.[^martin-solid-start]
- **SRP:** у модуля должна быть одна причина для изменения; Мартин связывает причины с людьми, которые запрашивают изменения.[^martin-srp-ppp][^martin-srp-2014] **OCP:** расширяйте поведение, добавляя код, а не правя работающий; инструмент Мартина — абстракция, и он говорит, что ни одна значимая программа не может быть закрыта на 100%.[^martin-ocp-1996]
- **LSP:** подтип должен соблюдать контракт супертипа: принимать как минимум то, что принимает он (предусловие не сильнее), гарантировать как минимум то, что гарантирует он (постусловие не слабее), и не сигнализировать новых исключений.[^liskov-wing][^martin-lsp] **ISP:** клиентов не следует заставлять зависеть от методов, которыми они не пользуются.[^martin-isp] **DIP:** высокоуровневая политика и низкоуровневые детали должны обе зависеть от абстракций.[^martin-dip]
- Сам JDK разменивает LSP и ISP на размер API: `Collection` помечает методы-мутаторы как необязательные операции, а `List.of` и `Stream.toList()` возвращают списки, мутаторы которых всегда бросают `UnsupportedOperationException`.[^api-collection][^api-list][^api-stream][^collections-faq]
- Sealed-иерархия с исчерпывающим `switch` намеренно переворачивает OCP: добавление операции не затрагивает ни одного типа, добавление варианта ломает каждый исчерпывающий switch без `default`, и компилятор перечисляет их.[^jep-441][^goetz-dop]
- DIP — принцип о направлении зависимостей; внедрение зависимостей — техника их передачи; IoC-контейнер, например Spring, — фреймворк, который выполняет внедрение за вас.[^martin-dip][^fowler-injection][^fowler-ioc][^spring-di]

## Junior: пять имён для хорошего дизайна

### Что означает SOLID

Мартин перечисляет пять принципов проектирования классов; их первые буквы складываются в SOLID. Формулировки в таблице — его однострочные версии:[^martin-ood]

| Буква | Принцип | Формулировка Мартина |
|-------|---------|----------------------|
| S | Принцип единственной ответственности (Single Responsibility Principle, SRP) | «A class should have one, and only one, reason to change» («У класса должна быть одна и только одна причина для изменения») |
| O | Принцип открытости/закрытости (Open-Closed Principle, OCP) | «You should be able to extend a classes behavior, without modifying it» («Должна быть возможность расширить поведение класса, не изменяя его») |
| L | Принцип подстановки Лисков (Liskov Substitution Principle, LSP) | «Derived classes must be substitutable for their base classes» («Производные классы должны быть подставляемы вместо своих базовых классов») |
| I | Принцип разделения интерфейсов (Interface Segregation Principle, ISP) | «Make fine grained interfaces that are client specific» («Делайте мелкие интерфейсы, рассчитанные на конкретного клиента») |
| D | Принцип инверсии зависимостей (Dependency Inversion Principle, DIP) | «Depend on abstractions, not on concretions» («Зависьте от абстракций, а не от конкретных классов») |

Это советы по проектированию, а не правила языка Java. Мартин пишет, что принципы «are not rules. They are not laws» («не правила. Не законы»), что это эвристики, которые на практике работают во многих случаях, но «no proof that they always work» («нет доказательства, что они работают всегда»), и что применять их механически так же плохо, как не применять вовсе.[^martin-solid-start] Относитесь к каждому как к вопросу, который стоит задать о дизайне, а не как к пункту чек-листа.

### Один небольшой пример, который показывает идею

Кассе (checkout), которой нужна комиссия, не обязательно знать, как эта комиссия вычисляется. Она может зависеть от интерфейса, а каждый способ вычисления комиссии становится классом:

```java title="FeeDemo.java"
public class FeeDemo {
    interface FeePolicy {                                  // the abstraction
        long feeCents(long amountCents);
    }

    static final class CardFee implements FeePolicy {
        public long feeCents(long amountCents) { return amountCents * 15 / 1000; }  // 1.5 %
    }

    static final class FlatFee implements FeePolicy {
        public long feeCents(long amountCents) { return 30; }
    }

    static final class Checkout {                          // knows only FeePolicy
        private final FeePolicy fees;

        Checkout(FeePolicy fees) { this.fees = fees; }

        long totalCents(long amountCents) { return amountCents + fees.feeCents(amountCents); }
    }

    public static void main(String[] args) {
        System.out.println(new Checkout(new CardFee()).totalCents(10_000));
        System.out.println(new Checkout(new FlatFee()).totalCents(10_000));
    }
}
```

Вывод:

```text
10150
10030
```

По одному предложению на принцип — вот что пять принципов говорят о таком коде:

- **S:** `Checkout` складывает итоговую сумму, а `CardFee` знает правило тарифа для карт; изменение правила тарифа не затрагивает `Checkout`.[^martin-srp-ppp]
- **O:** новый вид комиссии — это новый класс, реализующий `FeePolicy`; `Checkout` остаётся как есть.[^martin-ocp-1996]
- **L:** каждая `FeePolicy` должна вести себя так, как `Checkout` ожидает от политики комиссий, например возвращать комиссию, а не бросать исключение для обычной суммы.[^martin-lsp]
- **I:** у `FeePolicy` есть один метод, который нужен `Checkout`, и ничего больше.[^martin-isp]
- **D:** `Checkout` зависит от интерфейса `FeePolicy`, а не от `CardFee`; объект, которым он пользуется, передаётся в его конструктор.[^martin-dip]

Вызов `fees.feeCents(...)` через тип интерфейса выполняет метод класса объекта — это диспетчеризация, которую разбирают уроки [Наследование и полиморфизм](../inheritance-and-polymorphism/) и [Интерфейсы и абстрактные классы](../interfaces-and-abstract-classes/). Слой Middle показывает каждый принцип на дизайне, который сначала его нарушает.

## Middle: каждый принцип до и после

Примеры взяты из одного платёжного сервиса. Каждый раздел показывает проблему, исправление и запах кода (code smell), по которому проблему видно в пул-реквесте.

### S: одна причина для изменения

Первая формулировка Мартина — «There should never be more than one reason for a class to change» («У класса никогда не должно быть больше одной причины для изменения»), а ответственность он определяет как «a reason for change» («причина для изменения»).[^martin-srp-ppp] В 2014 году он уточнил, что такое причина: это люди, которые просят изменение. Модуль должен отвечать перед «a single person, or rather, a single tightly coupled group of people representing a single narrowly defined business function» («одним человеком, а точнее одной тесно связанной группой людей, представляющей одну узко определённую бизнес-функцию»).[^martin-srp-2014] Его пример — класс `Employee` с методами `calculatePay`, `reportHours` и `save`: правила расчёта зарплаты относятся к подразделению финансового директора (CFO), отчёт по часам — к подразделению операционного директора (COO), хранение — к подразделению технического директора (CTO), так что один класс отвечает перед тремя группами.[^martin-srp-2014] Он формулирует принцип и так: «Gather together the things that change for the same reasons. Separate those things that change for different reasons» («Собирайте вместе то, что меняется по одним и тем же причинам. Разделяйте то, что меняется по разным причинам»).[^martin-srp-2014]

Платёжный класс, который смешивает три такие группы:

<!-- snippet -->
```java
class PaymentService {
    long feeCents(Payment p) { ... }          // pricing rules: finance
    String receipt(Payment p) { ... }         // wording and layout: customer support
    void save(Payment p) { ... }              // SQL and table layout: the platform team
}
```

Мартин объясняет, почему это вредно: ответственности в одном классе становятся связанными, поэтому изменение ради одной из них «may impair or inhibit the class' ability to meet the others» («может ухудшить или затруднить способность класса выполнять остальные»).[^martin-srp-ppp] Изменение текста чека уходит в релиз и тестируется вместе с логикой комиссий. После разделения у каждого класса один владелец, а сервис только координирует их:

```java title="Payments.java"
import java.util.ArrayList;
import java.util.List;

public class Payments {
    record Payment(String id, long amountCents) { }

    static final class FeeCalculator {         // changes when finance changes pricing
        long feeCents(Payment p) { return Math.max(30, p.amountCents() * 15 / 1000); }
    }

    static final class ReceiptFormatter {      // changes when support changes the wording
        String format(Payment p, long fee) {
            return "Payment " + p.id() + ": " + p.amountCents() + " + fee " + fee;
        }
    }

    static final class PaymentLog {            // changes when storage changes
        private final List<String> rows = new ArrayList<>();
        void append(Payment p, long fee) { rows.add(p.id() + ";" + p.amountCents() + ";" + fee); }
        List<String> rows() { return List.copyOf(rows); }
    }

    static final class PaymentService {        // coordinates; owns none of the rules
        private final FeeCalculator fees;
        private final ReceiptFormatter receipts;
        private final PaymentLog log;

        PaymentService(FeeCalculator fees, ReceiptFormatter receipts, PaymentLog log) {
            this.fees = fees;
            this.receipts = receipts;
            this.log = log;
        }

        String pay(Payment p) {
            long fee = fees.feeCents(p);
            log.append(p, fee);
            return receipts.format(p, fee);
        }
    }

    public static void main(String[] args) {
        PaymentLog log = new PaymentLog();
        PaymentService service = new PaymentService(new FeeCalculator(), new ReceiptFormatter(), log);
        System.out.println(service.pay(new Payment("p-1", 1_000)));
        System.out.println(service.pay(new Payment("p-2", 50_000)));
        System.out.println(log.rows());
    }
}
```

Вывод:

```text
Payment p-1: 1000 + fee 30
Payment p-2: 50000 + fee 750
[p-1;1000;30, p-2;50000;750]
```

SRP — не о количестве методов. Собственный пример Мартина — интерфейс `Modem` с четырьмя методами (`dial`, `hangup`, `send`, `recv`), в котором две ответственности: управление соединением и передача данных.[^martin-srp-ppp] Класс с десятью методами, которые все меняются ради одной группы людей, может быть в порядке; класс с тремя методами для трёх групп — нет.

**Запахи на ревью кода:**

- Один класс смешивает SQL, представление и бизнес-правила. Мартин: «This is the reason we do not put SQL in JSPs» («Вот почему мы не помещаем SQL в JSP»), а бизнес-правила «should not know the database schema» («не должны знать схему базы данных»).[^martin-srp-2014]
- Конструктор с большим числом параметров. Справочник Spring называет большое число аргументов конструктора «a bad code smell» («плохим запахом кода»), который означает, что у класса, вероятно, слишком много ответственностей.[^spring-di]
- Пул-реквест, меняющий текст чека, правит и код комиссий, или история одного файла показывает изменения, которые просили не связанные между собой команды: файл отвечает перед более чем одной группой.[^martin-srp-2014]

### O: расширять, не изменяя

Мартин приписывает принцип Бертрану Мейеру (Bertrand Meyer), который сформулировал его в 1988 году в книге *Object Oriented Software Construction*, и пересказывает его так: «Software entities (classes, modules, functions, etc.) should be open for extension, but closed for modification» («Программные сущности (классы, модули, функции и т. д.) должны быть открыты для расширения, но закрыты для изменения»).[^martin-ocp-1996][^martin-ocp-2014] Механизм Мартина — абстракция: модуль, который зависит только от неизменной абстракции, закрыт для изменения, а его поведение расширяется новыми реализациями этой абстракции.[^martin-ocp-1996]

Его контрпример — функция, которая делает `switch` по коду типа (type code). Чтобы поддержать новый вид, функцию приходится менять, а в реальном коде «the switch statement ... would be repeated over and over again in various functions all over the application» («оператор switch ... повторялся бы снова и снова в разных функциях по всему приложению»), так что новый вид означает поиск каждого такого места.[^martin-ocp-1996] Расчёт комиссии в таком стиле:

<!-- snippet -->
```java
long feeCents(String method, long amountCents) {
    switch (method) {
        case "CARD": return amountCents * 150 / 10_000;
        case "BANK_TRANSFER": return 25;
        default: throw new IllegalArgumentException("unknown method " + method);
    }
}
```

Добавление мгновенных платежей означает правку этого метода, его повторное тестирование и поиск всех остальных `switch (method)` в кодовой базе. Каталог рефакторингов Фаулера называет исправление *Replace Conditional with Polymorphism* («замена условного оператора полиморфизмом»): каждая ветка становится методом класса.[^fowler-rcwp] Здесь каждое правило комиссии становится реализацией интерфейса, а калькулятор находит нужное правило:

```java title="Fees.java"
import java.util.Map;

public class Fees {
    interface FeePolicy { long feeCents(long amountCents); }

    record PercentFee(int basisPoints) implements FeePolicy {
        public long feeCents(long amountCents) { return amountCents * basisPoints / 10_000; }
    }

    record FlatFee(long cents) implements FeePolicy {
        public long feeCents(long amountCents) { return cents; }
    }

    static final class FeeCalculator {             // no edit needed for a new payment method
        private final Map<String, FeePolicy> policies;

        FeeCalculator(Map<String, FeePolicy> policies) { this.policies = Map.copyOf(policies); }

        long feeCents(String method, long amountCents) {
            FeePolicy policy = policies.get(method);
            if (policy == null) throw new IllegalArgumentException("no fee policy for " + method);
            return policy.feeCents(amountCents);
        }
    }

    public static void main(String[] args) {
        FeeCalculator calc = new FeeCalculator(Map.of(
                "CARD", new PercentFee(150),
                "BANK_TRANSFER", new FlatFee(25),
                "INSTANT", amount -> Math.min(100, amount / 100)));   // added later
        System.out.println(calc.feeCents("CARD", 20_000));
        System.out.println(calc.feeCents("BANK_TRANSFER", 20_000));
        System.out.println(calc.feeCents("INSTANT", 20_000));
    }
}
```

Вывод:

```text
300
25
100
```

Правило для мгновенных платежей пришло как новая запись, здесь — лямбда: у `FeePolicy` один абстрактный метод, поэтому это функциональный интерфейс.[^jls-9-8] `FeeCalculator` не изменился. Решение о том, какая политика относится к какому способу оплаты, по-прежнему живёт в одном месте — в коде, который строит отображение; рефакторинг Фаулера *Replace Type Code with Subclasses* (он же *Replace Type Code with State/Strategy*) тоже заканчивается одним `switch` в фабрике.[^fowler-rtcws] OCP не убирает это место; он оставляет его единственным.

Мартин прямо говорит, что у закрытости есть пределы: «no significant program can be 100% closed» («ни одна значимая программа не может быть закрыта на 100%»), потому что всегда найдётся вид изменения, против которого модуль не закрыт, поэтому закрытость «must be strategic» («должна быть стратегической»): проектировщик выбирает наиболее вероятные изменения и закрывает дизайн против них.[^martin-ocp-1996] В 2013 году он повторил, что принцип не означает, что исходный код никогда не меняют; цель в том, чтобы новое поведение в основном приходило в виде нового кода.[^martin-ocp-2013]

**Запахи на ревью кода:** один и тот же `switch` или цепочка `if`/`else if` по коду типа встречается в нескольких методах, и пул-реквест для нового вида правит их все.[^martin-ocp-1996] Слой Senior объясняет, когда такой switch — лучший дизайн.

### L: подтипы соблюдают контракт

Барбара Лисков (Barbara Liskov) и Жаннетт Винг (Jeannette Wing) определяют подтипирование через поведение: объекты подтипа «ought to behave the same as those of the supertype as far as anyone or any program using supertype objects can tell» («должны вести себя так же, как объекты супертипа, насколько это может определить кто угодно или любая программа, использующая объекты супертипа»), и любое свойство, доказуемое для объектов супертипа, должно выполняться для объектов подтипа.[^liskov-wing] Одна лишь проверка типов этого не даёт: их пример — стек и очередь, у которых могут быть методы `put` и `get`, так что правила сигнатур допускают любой из них в качестве подтипа другого, а программа, написанная для стека, вряд ли будет правильно работать с очередью.[^liskov-wing] Для каждого метода их определение требует:[^liskov-wing]

| Правило | Что оно значит для переопределяющего метода |
|---------|---------------------------------------------|
| Правило предусловия | Метод можно вызвать как минимум в любом состоянии, в котором можно вызвать метод супертипа (предусловие не сильнее). |
| Правило постусловия | Его постусловие влечёт постусловие метода супертипа (он гарантирует не меньше). |
| Правило исключений | Он не сигнализирует исключений сверх тех, что у метода супертипа, поскольку вызывающий код «should not expect to handle an unknown exception» («не должен ожидать, что придётся обрабатывать неизвестное исключение»). |
| Правило ограничений (истории) | Он сохраняет свойства истории (history properties) супертипа, например «the bag's bound does not change» («граница мешка не меняется»). |

Версия Мартина: «Functions that use pointers or references to base classes must be able to use objects of derived classes without knowing it» («Функции, которые используют указатели или ссылки на базовые классы, должны иметь возможность использовать объекты производных классов, не зная об этом»).[^martin-lsp] В 2020 году он переформулировал её для интерфейсов: «A program that uses an interface must not be confused by an implementation of that interface» («Программу, которая использует интерфейс, не должна сбивать с толку реализация этого интерфейса»).[^martin-relevance] Он связывает принцип с проектированием по контракту (design by contract) Мейера, где переопределяющая процедура «may only replace its precondition by a weaker one, and its postcondition by a stronger one» («может заменить своё предусловие только более слабым, а постусловие — только более сильным»).[^martin-lsp] Его классический пример — `Square`, расширяющий `Rectangle`: установка ширины квадрата меняет и его высоту, поэтому функция, которая задаёт ширину и высоту `Rectangle` и проверяет площадь, не срабатывает для `Square`. Его вывод: «the validity of a model can only be expressed in terms of its clients» («корректность модели можно выразить только в терминах её клиентов»): оба класса сами по себе непротиворечивы, и нарушение выявляет только разумное допущение клиента.[^martin-lsp]

Тот же сбой в бухгалтерской книге (ledger): `Account` документирует, что `withdraw` выполняется для любой суммы вплоть до баланса, а подкласс `TermDeposit` отказывает в любом снятии.

```java title="Accounts.java"
public class Accounts {
    static class Account {
        protected long balanceCents;

        Account(long balanceCents) { this.balanceCents = balanceCents; }

        /** Requires 0 < amount <= balance; afterwards the balance is lower by exactly amount. */
        void withdraw(long amountCents) {
            if (amountCents <= 0 || amountCents > balanceCents)
                throw new IllegalArgumentException("invalid amount " + amountCents);
            balanceCents -= amountCents;
        }

        long balanceCents() { return balanceCents; }
    }

    static class TermDeposit extends Account {          // money is locked until maturity
        TermDeposit(long balanceCents) { super(balanceCents); }

        @Override void withdraw(long amountCents) {
            throw new UnsupportedOperationException("term deposit is locked");
        }
    }

    static void chargeMonthlyFee(Account account, long feeCents) {  // relies on Account's contract
        if (feeCents <= account.balanceCents()) {
            account.withdraw(feeCents);
        }
    }

    public static void main(String[] args) {
        for (Account a : new Account[] { new Account(10_000), new TermDeposit(10_000) }) {
            try {
                chargeMonthlyFee(a, 500);
                System.out.println(a.getClass().getSimpleName() + ": " + a.balanceCents());
            } catch (RuntimeException e) {
                System.out.println(a.getClass().getSimpleName() + ": " + e);
            }
        }
    }
}
```

Вывод:

```text
Account: 9500
TermDeposit: java.lang.UnsupportedOperationException: term deposit is locked
```

`chargeMonthlyFee` выполнил предусловие `Account` и всё равно получил сбой. В терминах Лисков и Винг `TermDeposit.withdraw` усиливает предусловие (вызов не допустим ни в одном состоянии) и сигнализирует исключение, о котором контракт супертипа не упоминает.[^liskov-wing] Компилятор это принял: `UnsupportedOperationException` — это `RuntimeException`, непроверяемое исключение (unchecked exception), а правила переопределения ограничивают только проверяемые исключения (checked exceptions).[^api-uoe][^jls-11-1-1][^jls-8-4-8-3] Подкласс, который снимает сумму, округлённую вверх, нарушил бы вместо этого постусловие («меньше ровно на сумму»), с тем же эффектом для вызывающего кода.[^liskov-wing][^martin-lsp]

Исправление — перестать утверждать, что срочный вклад умеет то, чего он не умеет. Дайте типам то, что каждый из них действительно поддерживает: например, `Account` с `balanceCents()` и `Withdrawable extends Account` с `withdraw`; пусть `TermDeposit` реализует только `Account`, а `chargeMonthlyFee` принимает `Withdrawable`. Тогда ошибка становится ошибкой компиляции: javac 17 сообщает `incompatible types: TermDeposit cannot be converted to Withdrawable`. Разделение типа по тому, чем пользуются клиенты, — это уже следующий принцип.

**Запахи на ревью кода:** переопределение, которое бросает `UnsupportedOperationException` или ничего не делает; клиент, который проверяет `instanceof` на подтип перед вызовом метода супертипа (статья Мартина начинается с такой проверки типа); переопределение, которое добавляет проверку, которой не было у родителя.[^martin-lsp][^liskov-wing] Урок о наследовании показывает два задокументированных случая из JDK, `Timestamp` и `Properties` ([Наследование и полиморфизм](../inheritance-and-polymorphism/)).

### I: небольшие интерфейсы для конкретных клиентов

Формулировка Мартина: «Clients should not be forced to depend upon interfaces that they do not use» («Клиентов не следует заставлять зависеть от интерфейсов, которыми они не пользуются»).[^martin-isp] В 2020 году он выразил это так: «Keep interfaces small so that users don't end up depending on things they don't need» («Держите интерфейсы маленькими, чтобы пользователи не оказывались зависимыми от того, что им не нужно»).[^martin-relevance] «Толстый» интерфейс (fat interface) — это интерфейс, методы которого распадаются на группы, каждая из которых обслуживает свой набор клиентов.[^martin-isp] Цена — связанность: когда клиенты зависят от класса с методами, которыми они не пользуются, а другие клиенты пользуются, они «will be affected by the changes that those other clients force upon the class» («будут затронуты изменениями, которые эти другие клиенты навязывают классу»).[^martin-isp] Мартин указывает и на реализующие классы: подклассы, которым не нужна часть толстого интерфейса, вынуждены давать пустые («nil») реализации, и он отмечает, что добавление таких методов в базовый класс в виде пустых методов нарушает LSP.[^martin-isp]

Интерфейс провайдера, сложившийся под API одного эквайера:

<!-- snippet -->
```java
interface PaymentProvider {
    String charge(String cardToken, long amountCents);
    void refund(String chargeId, long amountCents);
    void payout(String iban, long amountCents);
    byte[] settlementReport(java.time.LocalDate day);
}

class VoucherProvider implements PaymentProvider {     // vouchers cannot be refunded or paid out
    public void refund(String chargeId, long amountCents) { throw new UnsupportedOperationException(); }
    // ...
}
```

Сервису возвратов, который принимает `PaymentProvider`, можно передать `VoucherProvider`, и он упадёт во время выполнения, а тесту сервиса возвратов нужна подделка с четырьмя методами. После разделения каждый клиент называет только ту роль, которой пользуется:

```java title="Providers.java"
import java.util.ArrayList;
import java.util.List;

public class Providers {
    interface Charges { String charge(String cardToken, long amountCents); }
    interface Refunds { void refund(String chargeId, long amountCents); }

    static final class CardAcquirer implements Charges, Refunds {
        public String charge(String cardToken, long amountCents) { return "ch-" + cardToken; }
        public void refund(String chargeId, long amountCents) {
            System.out.println("acquirer refunds " + amountCents + " on " + chargeId);
        }
    }

    static final class VoucherProvider implements Charges {   // no refunds, nothing to fake
        public String charge(String cardToken, long amountCents) { return "v-" + cardToken; }
    }

    static final class RefundService {                       // sees only what it uses
        private final Refunds refunds;

        RefundService(Refunds refunds) { this.refunds = refunds; }

        void refundInFull(String chargeId, long amountCents) { refunds.refund(chargeId, amountCents); }
    }

    public static void main(String[] args) {
        Charges vouchers = new VoucherProvider();
        System.out.println(vouchers.charge("123", 500));
        new RefundService(new CardAcquirer()).refundInFull("ch-42", 1_500);

        List<String> calls = new ArrayList<>();              // a test double is one lambda
        new RefundService((id, amount) -> calls.add(id + ":" + amount)).refundInFull("ch-43", 700);
        System.out.println(calls);
    }
}
```

Вывод:

```text
v-123
acquirer refunds 1500 on ch-42
[ch-43:700]
```

Один класс по-прежнему может реализовывать несколько ролей (`CardAcquirer` реализует обе). Мартин допускает, что некоторым объектам нужны несвязные интерфейсы, и просит только, чтобы клиенты видели их через отдельные связные интерфейсы.[^martin-isp] В Java класс перечисляет все реализуемые им интерфейсы в предложении `implements`, поэтому один класс по-прежнему может предоставлять каждую роль ([Интерфейсы и абстрактные классы](../interfaces-and-abstract-classes/)).[^jls-8-1-5] ISP также не означает «один метод на интерфейс»: Мартин говорит «client specific» («для конкретного клиента»).[^martin-ood]

**Запахи на ревью кода:** реализация, полная `throw new UnsupportedOperationException()` или пустых тел; тестовая подделка, которая реализует дюжину методов, чтобы проверить один; параметр, объявленный большим интерфейсом, когда метод вызывает один из его методов.[^martin-isp]

### D: зависеть от абстракций, связывать в main

Полная формулировка Мартина состоит из двух частей: «High level modules should not depend upon low level modules. Both should depend upon abstractions» («Модули верхнего уровня не должны зависеть от модулей нижнего уровня. И те и другие должны зависеть от абстракций») и «Abstractions should not depend upon details. Details should depend upon abstractions» («Абстракции не должны зависеть от деталей. Детали должны зависеть от абстракций»).[^martin-dip] Он называет это инверсией, потому что традиционное структурное проектирование даёт обратную структуру, где модули верхнего уровня вызывают модули нижнего уровня и зависят от них.[^martin-dip] Его аргумент: модули верхнего уровня содержат «the important policy decisions and business models of an application» («важные решения о политике (policy) и бизнес-модели приложения»), поэтому изменения низкоуровневых деталей не должны заставлять их меняться, и именно их стоит переиспользовать.[^martin-dip] В статье 2000 года: «If the OCP states the goal of OO architecture, the DIP states the primary mechanism» («Если OCP формулирует цель ОО-архитектуры, то DIP формулирует её основной механизм»).[^martin-2000]

В платёжном сервисе правила переводов — это политика; база данных, брокер сообщений и HTTP-клиент — детали. Диаграмма показывает структуру. В дизайне «до» политика создаёт деталь и вызывает её; в дизайне «после» политика вызывает интерфейс, которым она владеет, деталь реализует этот интерфейс, а `main` создаёт деталь и передаёт её внутрь.[^martin-dip][^martin-di-inversion]

```mermaid
flowchart LR
  subgraph before["До"]
    s1["TransferService"] -->|"создаёт и вызывает"| j1["JdbcLedger"]
  end
  subgraph after["После"]
    s2["TransferService"] -->|"вызывает"| l2["Ledger (интерфейс)"]
    j2["JdbcLedger"] -->|"реализует"| l2
    m2["main"] -->|"создаёт и передаёт"| j2
  end
```

В версии «до» внутри `TransferService` стоит `new JdbcLedger(dataSource)`, поэтому каждый запуск правил перевода, включая модульный тест, требует базы данных. Версия «после» получает свои зависимости в конструкторе:

```java title="Transfers.java"
import java.util.ArrayList;
import java.util.List;

public class Transfers {
    // abstractions owned by the policy, named in its terms
    interface Ledger { void post(String account, long deltaCents); }
    interface Notifier { void send(String account, String text); }

    static final class TransferService {                       // high-level policy
        private final Ledger ledger;
        private final Notifier notifier;

        TransferService(Ledger ledger, Notifier notifier) {     // constructor injection
            this.ledger = ledger;
            this.notifier = notifier;
        }

        void transfer(String from, String to, long cents) {
            if (cents <= 0) throw new IllegalArgumentException("amount must be positive");
            ledger.post(from, -cents);
            ledger.post(to, cents);
            notifier.send(from, "sent " + cents);
        }
    }

    static final class InMemoryLedger implements Ledger {       // a detail: depends on Ledger
        final List<String> entries = new ArrayList<>();
        public void post(String account, long deltaCents) { entries.add(account + " " + deltaCents); }
    }

    public static void main(String[] args) {                   // the composition root
        InMemoryLedger ledger = new InMemoryLedger();
        TransferService service = new TransferService(ledger,
                (account, text) -> System.out.println("to " + account + ": " + text));
        service.transfer("A-1", "B-2", 2_500);
        System.out.println(ledger.entries);
    }
}
```

Вывод:

```text
to A-1: sent 2500
[A-1 -2500, B-2 2500]
```

Важны три детали:

- **Кто-то всё равно пишет `new`.** На упрёк «you've violated DIP by creating concrete instances» («вы нарушили DIP, создавая конкретные экземпляры») Мартин отвечает: «you have to mention concrete instances somewhere. main seems like a perfectly good place for that» («конкретные экземпляры где-то упомянуть всё равно придётся. main кажется для этого вполне подходящим местом»).[^martin-di-inversion] Фаулер описывает ту же роль как «a separate object, an assembler» («отдельный объект, сборщик»), который передаёт классу подходящую реализацию.[^fowler-injection]
- **Фреймворк не нужен.** Передача зависимостей через конструктор — это то, что Фаулер называет внедрением через конструктор (constructor injection), одним из трёх названных им стилей внедрения зависимостей (через конструктор, через сеттер и через интерфейс).[^fowler-injection] Он предпочитает начинать с внедрения через конструктор, потому что конструкторы с параметрами дают «a clear statement of what it means to create a valid object in an obvious place» («ясное утверждение о том, что значит создать корректный объект, в очевидном месте»).[^fowler-injection]
- **Интерфейс говорит на языке политики.** `Ledger.post(account, delta)` — это то, что нужно переводам, а не форма JDBC API; деталь подстраивается под него. Именно это говорит вторая часть DIP: абстракции не должны зависеть от деталей.[^martin-dip] Урок об интерфейсах показывает ту же форму как порты и адаптеры ([Интерфейсы и абстрактные классы](../interfaces-and-abstract-classes/)).

**Запахи на ревью кода:** бизнес-логика, которая вызывает `new` для класса базы данных, HTTP или обмена сообщениями или обращается к статическому синглтону; интерфейс в доменном пакете, методы которого повторяют API одного вендора; модульный тест, которому для проверки бизнес-правила нужна работающая база данных.[^martin-dip][^spring-di]

### Чек-лист для ревью кода

| Принцип | Что видно в диффе | Какой вопрос задать | Типичное исправление |
|---------|-------------------|---------------------|----------------------|
| SRP | Один класс правится ради несвязанных функций; SQL рядом с форматированием рядом с бизнес-правилами; длинный конструктор | Кто просит изменения этого класса? Это одна группа?[^martin-srp-2014][^spring-di] | Разделить по группе, которой принадлежит каждая часть; оставить тонкий координатор |
| OCP | Новый `case` добавляется в один и тот же `switch` в нескольких местах | Какое изменение, скорее всего, повторится?[^martin-ocp-1996] | Интерфейс с одной реализацией на каждый случай, выбираемой в одном месте; или sealed-тип (Senior) |
| LSP | Переопределение, которое бросает `UnsupportedOperationException`, ничего не делает или добавляет проверку; `instanceof` перед вызовом | Может ли каждый клиент супертипа использовать этот подтип, не зная о нём?[^martin-lsp][^liskov-wing] | Изменить иерархию так, чтобы подтип не заявлял эту операцию |
| ISP | Реализации с бросающими или пустыми методами; подделки со множеством неиспользуемых методов | Какие методы этот клиент на самом деле вызывает?[^martin-isp] | Разделить интерфейс по клиентам; один класс может реализовывать несколько |
| DIP | `new` инфраструктуры внутри бизнес-логики; доменные интерфейсы в форме API вендора | Может ли эта политика работать с подделкой в модульном тесте?[^martin-dip][^spring-di] | Параметры конструктора с типами интерфейсов, которыми владеет политика; связывание в `main` или в контейнере |

## Senior: цена, sealed-типы и внедрение зависимостей

### Когда SOLID стоит дороже, чем экономит

Каждый принцип на этой странице добавляет типы: интерфейс, второй класс, фабрику. Собственные рекомендации Мартина это ограничивают. Закрытость «must be strategic» («должна быть стратегической»), направлена на изменения, которые проектировщик по опыту считает наиболее вероятными, поскольку модуль нельзя закрыть против всего.[^martin-ocp-1996] Он называет принципы эвристиками, которые «have to be applied with judgement» («нужно применять с умом»).[^martin-solid-start] Два других эксперта называют цену их спекулятивного применения:

- **Yagni.** Фаулер описывает «You Aren't Gonna Need It» («Вам это не понадобится») как мантру из экстремального программирования (Extreme Programming), направленную против возможностей, построенных для предполагаемых функций (presumptive features), и перечисляет их цену: стоимость создания, стоимость задержки более ценной работы, стоимость поддержки лишней сложности и стоимость исправления, когда догадка оказалась неверной.[^fowler-yagni] Он также говорит, что Yagni «only applies to capabilities built into the software to support a presumptive feature» («применим только к возможностям, встроенным в программу ради предполагаемой функции»), а не к работе, которая облегчает изменение кода, например к рефакторингу.[^fowler-yagni]
- **Интерфейс для каждого класса.** Фаулер называет создание пары «интерфейс + класс» для каждого класса (`Customer` и `CustomerImpl`) «extra effort to keep everything in sync» («лишними усилиями, чтобы держать всё синхронизированным»), когда нет нескольких реализаций, и отмечает, что такая практика может скрывать места, где несколько реализаций действительно есть.[^fowler-iip]

Оба аргумента указывают в одну сторону: абстракцию оправдывает ожидаемое изменение (стратегическая закрытость Мартина), а не просто возможное (предполагаемая функция Фаулера).[^martin-ocp-1996][^fowler-yagni] Выделение интерфейса позже, когда появится вторая реализация, — это рефакторинг, а Фаулер говорит, что Yagni к рефакторингу не применим.[^fowler-yagni] Тестируемость сама по себе тоже не требует интерфейса: Mockito умеет «mock concrete classes, not just interfaces» («мокать конкретные классы, а не только интерфейсы»), а начиная с Mockito 5 по умолчанию может мокать и final-классы.[^mockito-api] Возражение Фаулера касается интерфейсов без нескольких реализаций; порт с несколькими адаптерами, как в уроке [Интерфейсы и абстрактные классы](../interfaces-and-abstract-classes/), — это как раз случай, когда они есть.[^fowler-iip] О тестовых дублёрах на практике см. [Тестовые дублёры с Mockito](../../05-tooling/mockito/).

Следуя стратегической закрытости Мартина, ответ на просьбу «примените SOLID к этому классу» начинается с изменения, которое, скорее всего, придёт, и только потом называет абстракцию, которая его поглотит.[^martin-ocp-1996]

### Sealed-типы и сопоставление с образцом: OCP, намеренно перевёрнутый

OCP Мартина считает `switch` по видам проблемой, потому что новый вид заставляет править код по всему приложению.[^martin-ocp-1996] Sealed-типы (окончательно с Java 17) и сопоставление с образцом для `switch` (окончательно с Java 21) делают возможным другой выбор.[^jep-409][^jep-441]

Sealed-интерфейс перечисляет свои разрешённые подтипы, и JEP 409 формулирует цель: позволить автору класса или интерфейса «control which code is responsible for implementing it» («контролировать, какой код отвечает за его реализацию»), что заодно даёт компилятору то, что нужно для исчерпывающего анализа образцов.[^jep-409] `switch`, который покрывает каждый разрешённый прямой подтип sealed-интерфейса, исчерпывающий и не нуждается в `default`.[^jls-14-11-1-1] В JDK 17 приведённый ниже `switch` с образцами — функциональность в режиме предварительного просмотра (preview, JEP 406): его компилируют командой `javac --release 17 --enable-preview` и запускают командой `java --enable-preview`; окончательной она стала в Java 21.[^jep-406][^jep-12][^jep-441]

```java title="SealedFees.java"
public class SealedFees {
    sealed interface Payment permits Card, BankTransfer { }
    record Card(long amountCents, boolean foreign) implements Payment { }
    record BankTransfer(long amountCents) implements Payment { }

    static long feeCents(Payment p) {                 // one operation, every variant in one place
        return switch (p) {
            case Card c -> c.amountCents() * (c.foreign() ? 300 : 150) / 10_000;
            case BankTransfer b -> 25;
        };
    }

    static String riskCheck(Payment p) {              // a new operation: no type was edited
        return switch (p) {
            case Card c -> c.foreign() ? "3-D Secure" : "none";
            case BankTransfer b -> b.amountCents() > 1_000_000 ? "manual review" : "none";
        };
    }

    public static void main(String[] args) {
        for (Payment p : new Payment[] { new Card(20_000, true), new BankTransfer(2_000_000) }) {
            System.out.println(feeCents(p) + " " + riskCheck(p));
        }
    }
}
```

Вывод (JDK 17, `--enable-preview`):

```text
600 3-D Secure
25 manual review
```

Теперь объявите `record Wallet(long amountCents) implements Payment` и добавьте `Wallet` в `permits`. javac 17 сообщает `the switch expression does not cover all possible input values` для обоих switch. Сравните два дизайна по двум видам изменений:

| Изменение | Интерфейс с полиморфными методами (в стиле OCP) | Sealed-тип с исчерпывающими switch |
|-----------|-------------------------------------------------|------------------------------------|
| Новая операция (`riskCheck`) | Добавить абстрактный метод в интерфейс и реализовать его в каждом классе (или дать ему тело по умолчанию) | Добавить один новый метод со `switch`; типы не меняются |
| Новый вариант (`Wallet`) | Добавить один класс и зарегистрировать его там, где выбираются экземпляры; остальной код не меняется | Править каждый исчерпывающий `switch` по этому типу; компилятор перечисляет каждый |
| Неизвестные реализации (плагины, другие команды) | Возможны: любой класс, которому доступен не-sealed интерфейс, может его реализовать | Невозможны, кроме как ниже разрешённого подтипа, объявленного `non-sealed` |

Строки следуют из правил языка: класс, не объявленный `abstract`, должен реализовать каждый абстрактный метод своих суперинтерфейсов, а sealed-иерархия фиксирует подтипы, и проверка исчерпываемости помечает каждый неполный switch.[^jls-8-1-5][^jep-409][^jls-14-11-1-1] Брайан Гётц (Brian Goetz) описывает выигрыш: без `default` «the compiler will remind us which switches need to be extended» («компилятор напомнит нам, какие switch нужно расширить»).[^goetz-dop] Это убирает худшую часть претензии Мартина — поиск каждого switch, — но не сами правки. JEP 441 объясняет, почему ветка `default` сводит смысл на нет: с веткой, совпадающей со всем (match-all) «we will only discover the new constant value if it shows up at run time» («мы обнаружим новое значение константы, только если оно появится во время выполнения»).[^jep-441]

Итак, sealed-иерархия — это сознательный выбор того, какая ось остаётся открытой: новые операции дёшевы, новые варианты проверяет компилятор, а посторонние не могут добавлять варианты, если только разрешённый подтип не объявлен `non-sealed`, что снова открывает его часть иерархии.[^jep-409][^goetz-dop] Поэтому выбор зависит от того, какое изменение вы ожидаете. Если виды принадлежат вашему собственному домену и меняются редко (результаты платежей, типы проводок), а операции над ними всё время добавляются, sealed-дизайн делает частое изменение дешёвым. Если новые виды приходят от других команд или из плагинов (адаптер провайдера на каждого эквайера), их позволяет только открытый интерфейс. Для sealed-типа, который входит в опубликованный API, добавление разрешённого подтипа затрагивает каждого потребителя, делающего по нему switch; подробно это разбирает урок [Records, enums и sealed-типы](../records-enums-sealed/).

### LSP и ISP внутри коллекций JDK

Собственные интерфейсы коллекций JDK выбрали более слабый контракт вместо большего числа интерфейсов, и вызывающий код расплачивается за этот выбор во время выполнения.

`Collection` помечает свои мутаторы (`add`, `remove`, `clear`, …) как *необязательные операции* (optional operations): реализация, которая не поддерживает какую-то из них, «should define the corresponding method to throw `UnsupportedOperationException`» («должна определить соответствующий метод так, чтобы он бросал `UnsupportedOperationException`»).[^api-collection] *Немодифицируемая коллекция* (unmodifiable collection) — это коллекция, у которой все методы-мутаторы специфицированы как бросающие `UnsupportedOperationException`.[^api-collection] `List.of` и `List.copyOf` создают такие списки: «Calling any mutator method on the List will always cause `UnsupportedOperationException` to be thrown» («Вызов любого метода-мутатора у List всегда приводит к выбросу `UnsupportedOperationException`»).[^api-list] Поэтому `List.of(1, 2)` — корректный `List` по букве контракта, ведь в контракте самого `List.add` сказано «(optional operation)» («(необязательная операция)»).[^api-list]

FAQ по дизайну Collections API объясняет почему: отдельные интерфейсы для модифицируемых коллекций, коллекций фиксированного размера, коллекций только для добавления и неизменяемых коллекций означали бы «twenty or so interfaces and five iterators» («двадцать или около того интерфейсов и пять итераторов») и всё равно не устранили бы исключения времени выполнения, поэтому проектировщики выбрали «a very small set of core interfaces that can throw a runtime exception» («очень небольшой набор основных интерфейсов, которые могут бросать исключение времени выполнения»).[^collections-faq] Отдельные интерфейсы на каждую возможность — это то, чего потребовал бы ISP; проектировщики отвергли этот вариант из-за числа интерфейсов, которое он требовал, и сохранили корректность подстановки, сделав операции необязательными в контракте супертипа.[^collections-faq][^api-collection] Цена переходит к вызывающему коду: код, который получает `List`, не может предполагать, что `add` работает.[^api-list]

```java title="FeeLines.java"
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Stream;

public class FeeLines {
    static void appendFee(List<Long> lines, long feeCents) {   // mutates the List it is given
        lines.add(-feeCents);
    }

    public static void main(String[] args) {
        List<Long> a = new ArrayList<>(List.of(1_000L, 2_000L));
        appendFee(a, 30);
        System.out.println(a);

        List<Long> b = Stream.of(1_000L, 2_000L).toList();       // Java 16+: unmodifiable
        try {
            appendFee(b, 30);
        } catch (UnsupportedOperationException e) {
            System.out.println("appendFee failed: " + e.getClass().getName());
        }
    }
}
```

Вывод:

```text
[1000, 2000, -30]
appendFee failed: java.lang.UnsupportedOperationException
```

В продакшене эта ошибка выглядит как рефакторинг. `Collectors.toList()` даёт «no guarantees on the type, mutability, serializability, or thread-safety» («никаких гарантий относительно типа, изменяемости, сериализуемости или потокобезопасности») своего списка,[^api-collectors] тогда как `Stream.toList()` (начиная с Java 16) возвращает список, специфицированный как немодифицируемый.[^api-stream] Чистка кода, которая заменяет `.collect(Collectors.toList())` на `.toList()`, компилируется везде; код дальше по цепочке, который вызывал `add` у результата, полагался на поведение, которое старый API никогда не обещал, и теперь бросает `UnsupportedOperationException` во время выполнения. Документация API обоих методов отсылает к `Collectors.toCollection(Supplier)`, когда вызывающему коду нужен контроль над возвращаемым списком, например `toCollection(ArrayList::new)`.[^api-stream][^api-collectors] Метод, которому нужно изменить переданный ему список, может также сначала его скопировать (`new ArrayList<>(input)`), как `FeeLines` делает для `a`. Немодифицируемые представления и защитные копии — тема урока [Неизменяемые объекты](../immutability/).

### DIP, внедрение зависимостей и IoC-контейнеры

Эти три термина связаны, но называют разные вещи:

| Термин | Что это | Источник |
|--------|---------|----------|
| Инверсия зависимостей (DIP) | Принцип проектирования: высокоуровневая политика и низкоуровневые детали обе зависят от абстракций, а абстракции не зависят от деталей | Мартин[^martin-dip] |
| Внедрение зависимостей (dependency injection, DI) | Техника: объект получает свои зависимости (через конструктор, сеттер или интерфейс), а не создаёт и не ищет их сам | Фаулер[^fowler-injection] |
| Инверсия управления (inversion of control, IoC) | Общее явление, когда фреймворк вызывает ваш код («Don't call us, we'll call you» — «Не звоните нам, мы вам позвоним»); ключевая часть того, что отличает фреймворк от библиотеки | Фаулер[^fowler-ioc] |
| IoC-контейнер | Фреймворк, который создаёт объекты и внедряет их зависимости; в Spring объекты определяют свои зависимости через аргументы конструктора, аргументы фабричного метода или свойства, и «the container then injects those dependencies» («затем контейнер внедряет эти зависимости») | Справочник Spring[^spring-di] |

Фаулер выбрал название «dependency injection», потому что «Inversion of Control is too generic a term, and thus people find it confusing» («Inversion of Control — слишком общий термин, и поэтому он людей запутывает»).[^fowler-injection] На практике эти понятия расходятся:

- **DI без DIP:** внедрение конкретного `JdbcLedger` через конструктор — это внедрение, но политика по-прежнему зависит от детали.
- **DIP без контейнера:** `Transfers.java` выше инвертирует зависимость и связывает всё в `main`. Мартин выступает за то, чтобы держать фреймворки «at arms-length» («на расстоянии вытянутой руки») от основной части кода, и против аннотаций `@Inject` и обращений к контейнеру, разбросанных по нему.[^martin-di-inversion]
- **Контейнер — это удобство:** Spring рекомендует внедрение через конструктор, потому что оно «lets you implement application components as immutable objects and ensures that required dependencies are not `null`» («позволяет реализовывать компоненты приложения как неизменяемые объекты и гарантирует, что обязательные зависимости не равны `null`»).[^spring-di] Как Spring находит и создаёт бины, разбирает урок [Spring core: IoC и внедрение зависимостей](../../07-spring/spring-core/).

**Тестируемость** — частая причина, которую называют в пользу внедрения зависимостей.[^fowler-injection] Справочник Spring говорит, что классы «become easier to test, particularly when the dependencies are on interfaces or abstract base classes, which allow for stub or mock implementations to be used in unit tests» («становится легче тестировать, особенно когда зависимости — это интерфейсы или абстрактные базовые классы, что позволяет использовать в модульных тестах реализации-заглушки (stub) или моки (mock)»).[^spring-di] Фаулер отмечает ту же мотивацию и указывает, что локатор служб (service locator) даёт для тестирования ту же выгоду; важнее «the principle of separating configuration from use» («принцип отделения конфигурации от использования»).[^fowler-injection] В `Providers.java` тестовый дублёр для `Refunds` — одна лямбда, потому что `Refunds` — функциональный интерфейс.[^jls-9-8] О том, как писать такие тесты, см. [Модульное тестирование с JUnit 5](../../05-tooling/junit/) и [Тестовые дублёры с Mockito](../../05-tooling/mockito/).

### Критика дизайна на собеседовании

Когда вас просят раскритиковать дизайн, ответ можно выстроить, пройдя по запахам выше:

1. **Назовите причины для изменения** и владельца каждой (SRP), прежде чем предлагать какое-либо разделение.[^martin-srp-2014]
2. **Назовите изменение, которое, скорее всего, повторится** (новый провайдер, новое правило комиссии), и покажите одно место, которое его поглотит (OCP); скажите, к каким изменениям вы готовиться не стали бы и почему (Yagni).[^martin-ocp-1996][^fowler-yagni]
3. **Сверьте каждое переопределение с контрактом его супертипа**: предусловия, постусловия, исключения (LSP).[^liskov-wing]
4. **Посмотрите, как каждый клиент видит** получаемые им зависимости (ISP), и **кто их создаёт** (DIP).[^martin-isp][^martin-dip]
5. **Назовите цену** каждого предлагаемого изменения: больше типов, косвенность, а для sealed-типов — проверка во время компиляции, которую вы получаете ценой открытости.[^fowler-iip][^jep-441]

Вопросы такого рода есть в банке вопросов; [Ревью кода](../../14-senior/code-review/) разбирает сам процесс ревью, а [Предметно-ориентированное проектирование (DDD)](../../13-design/domain-driven-design/) — то, как проводить границы, которые защищает DIP.

## Частые ошибки и заблуждения

- **«SOLID — правила, которым должен следовать каждый класс».** Мартин называет их эвристиками, для которых «no proof that they always work» («нет доказательства, что они работают всегда»), и которые нужно применять с умом.[^martin-solid-start]
- **«SRP значит, что класс делает одну вещь или имеет один метод».** Мартин определяет ответственность как причину для изменения и связывает причины с людьми, которые запрашивают изменения; в его примере `Modem` четыре метода и две ответственности.[^martin-srp-ppp][^martin-srp-2014]
- **«OCP значит, что существующий код никогда не правят».** Мартин пишет, что ни одна значимая программа не может быть закрыта на 100%, что закрытость должна быть стратегической и что принцип не означает, что исходный код никогда не меняют.[^martin-ocp-1996][^martin-ocp-2013]
- **«Если подкласс компилируется и переопределяет метод с той же сигнатурой, LSP соблюдён».** Мысль Лисков и Винг в том, что проверка типов охватывает лишь небольшую часть корректности; подтип должен сохранять поведение супертипа.[^liskov-wing]
- **«Подтип, который бросает `UnsupportedOperationException`, всегда нарушает LSP».** Это зависит от контракта супертипа. `List.add` задокументирован как необязательная операция, поэтому списки `List.of` — законные `List`; цена в том, что вызывающий код не может полагаться на `add`.[^api-list][^api-collection] Для супертипа, который обещает операцию, как `Account.withdraw` выше, это нарушение.[^liskov-wing]
- **«ISP значит один метод на интерфейс».** Мартин говорит об интерфейсах для конкретных клиентов, и его претензия — к методам, которые обслуживают разные наборы клиентов, а не к числу методов; один класс может реализовывать несколько таких интерфейсов.[^martin-ood][^martin-isp]
- **«DIP, внедрение зависимостей и Spring — одно и то же».** DIP — принцип о направлении зависимостей, DI — техника, а Spring — контейнер, который выполняет DI.[^martin-dip][^fowler-injection][^spring-di]
- **«Каждому классу нужен интерфейс, чтобы его можно было замокать».** Mockito мокает конкретные классы, а Фаулер называет пары «интерфейс + класс» лишними усилиями, когда реализация одна.[^mockito-api][^fowler-iip]
- **«Ветка `default` делает switch по sealed-типу надёжнее».** Она превращает ошибку компиляции для нового подтипа в сюрприз во время выполнения.[^jep-441]

## На собеседовании

### Junior

- Что означает каждая буква SOLID?
- Проверяет ли соблюдение принципов SOLID компилятор? Это правила?
- Приведите пример зависимости от интерфейса вместо конкретного класса.

### Middle

- Что такое «причина для изменения» в принципе единственной ответственности? Как найти причины в существующем классе?
- `switch` по способу оплаты встречается в пяти местах. Какой принцип это затрагивает и как бы вы это отрефакторили?
- Объясните принцип подстановки Лисков через предусловия и постусловия. Почему `Square extends Rectangle` — классический контрпример?
- Что такое «толстый» интерфейс и чего он стоит реализующим классам и клиентам?
- Сформулируйте принцип инверсии зависимостей. Где создаются конкретные классы?
- Что бы вы написали в комментарии к пул-реквесту, где доменный сервис создаёт `new RestTemplate()` и `new JdbcTemplate(...)` внутри метода?

### Senior

- Вот `PaymentProcessor` на 600 строк с четырнадцатью параметрами конструктора. Проведите меня по своему ревью: что вы разделите, что оставите и почему?
- Когда вы выберете sealed-интерфейс с сопоставлением с образцом, а не интерфейс с полиморфными методами? От чего вы отказываетесь?
- `List.of(...)` бросает исключение при `add`. Это нарушение LSP? Почему проектировщики JDK на это пошли?
- После рефакторинга с `collect(Collectors.toList())` на `toList()` пакетное задание падает с `UnsupportedOperationException`. Что произошло и как это предотвратить?
- Чем отличаются инверсия зависимостей, внедрение зависимостей и IoC-контейнер? Может ли одно существовать без других?
- Команда создаёт интерфейс для каждого сервисного класса «ради тестируемости». Что вы об этом думаете?

## Проверьте себя

### Junior

- [ ] Я могу назвать пять принципов SOLID и одним предложением сказать, чего требует каждый
- [ ] Я могу объяснить, почему принципы — эвристики, а не правила компилятора
- [ ] Я могу указать абстракцию и реализации в небольшом примере вроде `FeeDemo`

### Middle

- [ ] Я могу разделить класс по его причинам для изменения и объяснить, кто владеет каждой частью
- [ ] Я могу заменить повторяющийся `switch` по коду типа реализациями интерфейса и сказать, где по-прежнему находится выбор
- [ ] Я могу сверить переопределение с предусловиями, постусловиями и исключениями его супертипа
- [ ] Я могу разделить «толстый» интерфейс по клиентам и дать зависимому классу параметры конструктора с типами интерфейсов, которыми он владеет
- [ ] Я могу перечислить запахи для ревью по каждому принципу и вопрос, который нужно задать для каждого

### Senior

- [ ] Я могу аргументировать, когда абстракция спекулятивна, а когда она окупается
- [ ] Я могу выбрать между sealed-иерархией с исчерпывающими switch и открытым интерфейсом и сказать, что каждый вариант делает дешёвым, а что дорогим
- [ ] Я могу объяснить необязательные операции в `Collection` как компромисс между LSP и ISP и защитить код от немодифицируемых списков
- [ ] Я могу различать DIP, DI и IoC-контейнеры и спроектировать класс, который можно тестировать без фреймворка

## Что почитать дальше

- [Robert C. Martin, The Principles of OOD](https://web.archive.org/web/20151122035331/http://butunclebob.com/ArticleS.UncleBob.PrinciplesOfOod): указатель его оригинальных статей с однострочными формулировками.
- Колонки Мартина в The C++ Report, архивные PDF Object Mentor: [OCP](https://web.archive.org/web/20101223150909/http://www.objectmentor.com/resources/articles/ocp.pdf), [LSP](https://web.archive.org/web/20151122035331/http://www.objectmentor.com/resources/articles/lsp.pdf), [ISP](https://web.archive.org/web/20151122035331/http://www.objectmentor.com/resources/articles/isp.pdf) и [DIP](https://web.archive.org/web/2015/http://www.objectmentor.com/resources/articles/dip.pdf): исходные рассуждения; примеры в них на C++.
- [Liskov and Wing, A Behavioral Notion of Subtyping](https://www.cs.cmu.edu/~wing/publications/LiskovWing94.pdf): точное определение, на котором стоит LSP.
- [Martin Fowler, Inversion of Control Containers and the Dependency Injection pattern](https://martinfowler.com/articles/injection.html): откуда взялось название «dependency injection» и какие у него бывают стили.
- [Java Collections API Design FAQ](https://docs.oracle.com/javase/8/docs/technotes/guides/collections/designfaq.html): почему в JDK есть необязательные операции.
- [JEP 441: Pattern Matching for switch](https://openjdk.org/jeps/441): исчерпываемость и почему ветка, совпадающая со всем (match-all), может навредить.

[^martin-ood]: [Robert C. Martin, The Principles of OOD (archived 2015): the five principles of class design](https://web.archive.org/web/20151122035331/http://butunclebob.com/ArticleS.UncleBob.PrinciplesOfOod)
[^martin-solid-start]: [Robert C. Martin, Getting a SOLID start (2009, archived): "What do I mean by 'Principle'"](https://web.archive.org/web/20260921230109/https://sites.google.com/site/unclebobconsultingllc/getting-a-solid-start)
[^martin-2000]: [Robert C. Martin, Design Principles and Design Patterns (2000), section "The Dependency Inversion Principle (DIP)"](https://web.archive.org/web/20110104023122/http://www.objectmentor.com/resources/articles/Principles_and_Patterns.pdf)
[^martin-srp-ppp]: [Robert C. Martin, SRP: The Single Responsibility Principle (chapter 9 of Agile Software Development: Principles, Patterns, and Practices), sections "SRP" and "What is a Responsibility?"](https://web.archive.org/web/20151122035331/http://www.objectmentor.com/resources/articles/srp.pdf)
[^martin-srp-2014]: [Robert C. Martin, The Single Responsibility Principle (Clean Coder Blog, 8 May 2014)](https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html)
[^martin-ocp-1996]: [Robert C. Martin, The Open-Closed Principle, sections "Description", "The Shape Abstraction" and "Strategic Closure"](https://web.archive.org/web/20101223150909/http://www.objectmentor.com/resources/articles/ocp.pdf)
[^martin-ocp-2013]: [Robert C. Martin, An Open and Closed Case (Clean Coder Blog, 8 March 2013)](https://blog.cleancoder.com/uncle-bob/2013/03/08/AnOpenAndClosedCase.html)
[^martin-ocp-2014]: [Robert C. Martin, The Open Closed Principle (Clean Coder Blog, 12 May 2014)](https://blog.cleancoder.com/uncle-bob/2014/05/12/TheOpenClosedPrinciple.html)
[^martin-lsp]: [Robert C. Martin, The Liskov Substitution Principle, sections "The Liskov Substitution Principle", "Square and Rectangle, a More Subtle Violation", "Validity is not Intrinsic" and "Design by Contract"](https://web.archive.org/web/20151122035331/http://www.objectmentor.com/resources/articles/lsp.pdf)
[^liskov-wing]: [Barbara Liskov and Jeannette Wing, A Behavioral Notion of Subtyping, ACM TOPLAS 16(6), 1994: §1 Introduction, §5.2 and Fig. 4 (definition of the subtype relation)](https://www.cs.cmu.edu/~wing/publications/LiskovWing94.pdf)
[^martin-isp]: [Robert C. Martin, The Interface Segregation Principle (1996), sections "Interface Pollution", "The Interface Segregation Principle (ISP)" and "Conclusion"](https://web.archive.org/web/20151122035331/http://www.objectmentor.com/resources/articles/isp.pdf)
[^martin-dip]: [Robert C. Martin, The Dependency Inversion Principle, sections "Dependency Inversion", "The Dependency Inversion Principle" and "Layering"](https://web.archive.org/web/2015/http://www.objectmentor.com/resources/articles/dip.pdf)
[^martin-relevance]: [Robert C. Martin, Solid Relevance (Clean Coder Blog, 18 October 2020)](https://blog.cleancoder.com/uncle-bob/2020/10/18/Solid-Relevance.html)
[^martin-di-inversion]: [Robert C. Martin, Dependency Injection Inversion (17 January 2010, archived)](https://web.archive.org/web/20261014122905/https://sites.google.com/site/unclebobconsultingllc/blogs-by-robert-martin/dependency-injection-inversion)
[^fowler-injection]: [Martin Fowler, Inversion of Control Containers and the Dependency Injection pattern (2004): "Forms of Dependency Injection", "Constructor versus Setter Injection", "Service Locator vs Dependency Injection"](https://martinfowler.com/articles/injection.html)
[^fowler-ioc]: [Martin Fowler, InversionOfControl (bliki, 2005)](https://martinfowler.com/bliki/InversionOfControl.html)
[^fowler-yagni]: [Martin Fowler, Yagni (bliki, 2015)](https://martinfowler.com/bliki/Yagni.html)
[^fowler-iip]: [Martin Fowler, InterfaceImplementationPair (bliki, 2005)](https://martinfowler.com/bliki/InterfaceImplementationPair.html)
[^fowler-rcwp]: [Martin Fowler, Refactoring catalog: Replace Conditional with Polymorphism](https://refactoring.com/catalog/replaceConditionalWithPolymorphism.html)
[^fowler-rtcws]: [Martin Fowler, Refactoring catalog: Replace Type Code with Subclasses (aliases: Replace Type Code with State/Strategy, Extract Subclass)](https://refactoring.com/catalog/replaceTypeCodeWithSubclasses.html)
[^goetz-dop]: [Brian Goetz, Data Oriented Programming in Java (InfoQ, 20 June 2022)](https://www.infoq.com/articles/data-oriented-programming-java/)
[^spring-di]: [Spring Framework Reference: Dependency Injection, including "Constructor-based or setter-based DI?"](https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html)
[^mockito-api]: [Mockito 5 API, class Mockito: §2 "How about some stubbing?", §0.2 and §39 (mocking final types)](https://javadoc.io/static/org.mockito/mockito-core/5.24.0/org.mockito/org/mockito/Mockito.html)
[^api-collection]: [Collection (Java SE 21 API): class description, "Unmodifiable Collections"](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html)
[^api-list]: [List (Java SE 21 API): "Unmodifiable Lists" and add(E)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html)
[^api-stream]: [Stream.toList() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#toList())
[^api-collectors]: [Collectors.toList() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#toList())
[^collections-faq]: [Java Collections API Design FAQ (JDK 8 documentation), "Core Interfaces - General Questions", question 1](https://docs.oracle.com/javase/8/docs/technotes/guides/collections/designfaq.html)
[^jls-9-8]: [Java Language Specification, Java SE 21, §9.8 Functional Interfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.8)
[^jls-8-1-5]: [Java Language Specification, Java SE 21, §8.1.5 Superinterfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.5)
[^jls-8-4-8-3]: [Java Language Specification, Java SE 21, §8.4.8.3 Requirements in Overriding and Hiding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.3)
[^jls-11-1-1]: [Java Language Specification, Java SE 21, §11.1.1 The Kinds of Exceptions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.1.1)
[^api-uoe]: [UnsupportedOperationException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/UnsupportedOperationException.html)
[^jls-14-11-1-1]: [Java Language Specification, Java SE 21, §14.11.1.1 Exhaustive Switch Blocks](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.11.1.1)
[^jep-409]: [JEP 409: Sealed Classes (JDK 17), Summary, Goals and Motivation](https://openjdk.org/jeps/409)
[^jep-406]: [JEP 406: Pattern Matching for switch (Preview), JDK 17](https://openjdk.org/jeps/406)
[^jep-441]: [JEP 441: Pattern Matching for switch (JDK 21): "Exhaustiveness of switch expressions and statements"](https://openjdk.org/jeps/441)
[^jep-12]: [JEP 12: Preview Features](https://openjdk.org/jeps/12)
