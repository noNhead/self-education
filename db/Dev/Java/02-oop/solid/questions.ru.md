---
topic: java.oop.solid
lang: ru
translation_of: questions.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-29
  checked_by: [verify-content]
---

# Вопросы: принципы проектирования SOLID

> Ответьте на каждый вопрос, прежде чем открывать **Ответ**. Вопросы идут от уровня junior к senior, как и урок.

## `name-the-principle` Какая это буква?

Ревьюер пишет: «`RefundService` только возвращает деньги, но принимает весь интерфейс `PaymentProvider` с `charge`, `refund`, `payout` и `settlementReport`. Клиентов не следует заставлять зависеть от методов, которыми они не пользуются». Какой принцип SOLID цитирует ревьюер?

- (a) Принцип единственной ответственности
- (b) Принцип разделения интерфейсов
- (c) Принцип инверсии зависимостей
- (d) Принцип подстановки Лисков

<details>
<summary>Ответ</summary>

- (a) ❌ SRP говорит о том, что у модуля одна причина для изменения, а не о том, какие методы видит клиент.[^martin-srp-ppp]
- (b) ✅ Мартин формулирует ISP так: «Clients should not be forced to depend upon interfaces that they do not use» («Клиентов не следует заставлять зависеть от интерфейсов, которыми они не пользуются»).[^martin-isp]
- (c) ❌ DIP говорит о направлении зависимостей: и модули верхнего уровня, и детали зависят от абстракций. `PaymentProvider` уже абстракция; претензия — к его размеру.[^martin-dip]
- (d) ❌ LSP говорит о том, что подтипы соблюдают контракт супертипа.[^martin-lsp]

</details>

## `heuristics-not-rules` Проверяет ли компилятор SOLID?

Коллега говорит: «Если класс нарушает принцип SOLID, `javac -Xlint:all` об этом предупреждает, так что нам достаточно исправить предупреждения». Какой ответ правильный?

- (a) Верно: `-Xlint` содержит проверку для каждого из пяти принципов, и предупреждение называет принцип, который нарушает класс.
- (b) Проверяется только принцип Лисков: `@Override` заставляет компилятор проверить, что подкласс ведёт себя как его суперкласс.
- (c) Принципы — эвристики проектирования, а не правила языка; компилятор проверяет типы, и дизайн может чисто компилироваться и при этом нарушать все пять.
- (d) Проверяется только принцип инверсии зависимостей: компилятор отвергает `new` для любого класса, реализующего интерфейс, за пределами `main`.

<details>
<summary>Ответ</summary>

- (a) ❌ Мартин описывает принципы как эвристики, «not rules» и «not laws» («не правила» и «не законы»), которые нужно применять с умом; это советы по проектированию, а не то, что проверяет опция компилятора.[^martin-solid-start]
- (b) ❌ `@Override` заставляет компилятор проверить лишь то, что метод что-то переопределяет или реализует;[^jls-9-6-4-4] поведение лежит за пределами проверки типов, которая, по словам Лисков и Винг, охватывает лишь небольшую часть корректности.[^liskov-wing]
- (c) ✅ Принципы — эвристики, которые, по словам Мартина, на практике работают во многих случаях, но нет доказательства, что они работают всегда.[^martin-solid-start] `TermDeposit` из урока компилируется и всё равно нарушает контракт своего суперкласса.[^liskov-wing]
- (d) ❌ Ничто в Java не запрещает создавать объект класса, реализующего интерфейс, где угодно; методы `main` в уроке делают именно это, и Мартин считает это правильным местом.[^martin-di-inversion]

</details>

## `new-fee-type` Новая комиссия без изменения кассы

Это пример уровня junior из урока:

<!-- snippet -->
```java
interface FeePolicy { long feeCents(long amountCents); }

static final class CardFee implements FeePolicy { ... }
static final class FlatFee implements FeePolicy { ... }

static final class Checkout {
    private final FeePolicy fees;
    Checkout(FeePolicy fees) { this.fees = fees; }
    long totalCents(long amountCents) { return amountCents + fees.feeCents(amountCents); }
}
```

Продакт просит новую комиссию: без комиссии для сумм меньше 1 000 центов, иначе 50 центов. Какое изменение следует принципам открытости/закрытости и инверсии зависимостей?

- (a) Добавить ветку `if (amountCents < 1_000)` в `Checkout.totalCents`.
- (b) Написать новый класс, реализующий `FeePolicy`, и передать его экземпляр в конструктор `Checkout`.
- (c) Сделать так, чтобы `FlatFee` расширял `CardFee`, и переопределить `feeCents` с новым правилом.
- (d) Добавить в `Checkout` поле `boolean freeSmallPayments` и второй конструктор, который его задаёт.

<details>
<summary>Ответ</summary>

- (a) ❌ Это изменяет `Checkout` ради нового вида комиссии и помещает правило тарифа в класс, который только складывает итоги; OCP требует вместо этого расширения новым кодом.[^martin-ocp-1996][^martin-srp-ppp]
- (b) ✅ `Checkout` зависит только от абстракции `FeePolicy`, поэтому новая реализация расширяет его поведение без каких-либо изменений в нём, а конкретный класс выбирает тот, кто создаёт `Checkout`.[^martin-ocp-1996][^martin-dip]
- (c) ❌ Это изменяет существующий класс: каждый нынешний пользователь `FlatFee` получил бы новое правило, а `FlatFee` заявлял бы, что он `CardFee`, не ведя себя как он.[^martin-ocp-1996][^martin-lsp]
- (d) ❌ Флаг в `Checkout` — это изменение `Checkout` ради каждого нового правила комиссии, то есть противоположность закрытию его против такого изменения.[^martin-ocp-1996]

</details>

## `explain-solid` Что означает SOLID?

Интервьюер спрашивает: «Что означает SOLID? Дайте по одному предложению на каждую букву». Ответьте так, как ответили бы на собеседовании.

<details>
<summary>Ответ</summary>

**Модельный ответ:** SOLID называет пять принципов проектирования классов, собранных Робертом Мартином.[^martin-ood] Единственная ответственность: у класса должна быть одна причина для изменения, то есть он отвечает перед одной группой людей, которые запрашивают изменения.[^martin-srp-ppp][^martin-srp-2014] Открытость/закрытость: должна быть возможность расширить поведение класса, не изменяя его, обычно путём добавления новой реализации абстракции.[^martin-ocp-1996] Подстановка Лисков: код, использующий базовый тип, должен работать с любым подтипом, не зная об этом.[^martin-lsp] Разделение интерфейсов: клиентов не следует заставлять зависеть от методов, которыми они не пользуются.[^martin-isp] Инверсия зависимостей: высокоуровневая политика и низкоуровневые детали должны обе зависеть от абстракций.[^martin-dip] Мартин называет их эвристиками, а не правилами.[^martin-solid-start]

- [i1] S: одна причина для изменения (одна группа, которая просит изменения)
- [i2] O: расширять поведение добавлением кода, а не изменением существующего
- [i3] L: подтип должен быть пригоден везде, где ожидается его супертип
- [i4] I: клиенты не должны зависеть от методов, которыми не пользуются
- [i5] D: зависеть от абстракций, а не от конкретных низкоуровневых классов
- [i6] Это эвристики, которые применяют с умом, а не правила, проверяемые компилятором

</details>

## `srp-smells` Признаки нескольких ответственностей

Вы проводите ревью платёжного модуля. Какие из этих наблюдений указывают на проблему с единственной ответственностью? Выберите все подходящие варианты.

- (a) Пул-реквест, который меняет текст чека для клиента, правит и расчёт комиссии в том же классе.
- (b) У `PaymentService` конструктор с одиннадцатью параметрами.
- (c) В `CardFeeRules` двенадцать методов, и все они реализуют правила тарифов для карт, которыми владеет финансовая команда.
- (d) Один класс строит SQL для таблицы платежей и при этом форматирует HTML чека.

<details>
<summary>Ответ</summary>

- (a) ✅ Текст чека и правила комиссий запрашивают разные группы (поддержка и финансы); класс, который отвечает перед обеими, имеет больше одной причины для изменения.[^martin-srp-2014]
- (b) ✅ Справочник Spring называет большое число аргументов конструктора плохим запахом кода, который означает, что у класса, вероятно, слишком много ответственностей.[^spring-di]
- (c) ❌ SRP считает причины для изменения, а не методы: двенадцать методов, которые меняются только тогда, когда финансы меняют тарифы для карт, — это одна ответственность. Пример Мартина с `Modem` показывает обратное: четыре метода, две ответственности.[^martin-srp-ppp]
- (d) ✅ Хранение и представление меняются по разным причинам; Мартин: «This is the reason we do not put SQL in JSPs» («Вот почему мы не помещаем SQL в JSP»).[^martin-srp-2014]

</details>

## `ocp-switch` Один и тот же switch в трёх местах

В сервисе комиссий три метода, `feeCents`, `limitCents` и `statementLabel`, и каждый начинается с `switch (payment.method())` по `"CARD"`, `"BANK_TRANSFER"` и `"INSTANT"`. В следующем квартале появится четвёртый способ, `"WALLET"`, и ожидаются ещё. Какое изменение дизайна следует принципу открытости/закрытости в том виде, как его описывает Мартин?

- (a) Добавить `case "WALLET"` в каждый из трёх switch и добавить тест для каждого.
- (b) Ввести интерфейс с `feeCents`, `limitCents` и `statementLabel`, написать по одной реализации на способ оплаты и выбирать реализацию для платежа в одном месте.
- (c) Добавить в каждый switch ветку `default`, которая бросает `IllegalArgumentException`, чтобы пропущенный случай был замечен.
- (d) Перенести три switch в один статический служебный класс, чтобы они были рядом.

<details>
<summary>Ответ</summary>

- (a) ❌ Это именно та схема, которую статья Мартина об OCP описывает как проблему: каждый новый вид означает поиск и изменение каждого switch по коду типа.[^martin-ocp-1996]
- (b) ✅ Сервисы тогда зависят от неизменной абстракции и расширяются новыми реализациями; выбор реализации остаётся в одном месте, как в рефакторинге Фаулера *Replace Type Code with Subclasses*, результат которого сохраняет один `switch` в фабрике.[^martin-ocp-1996][^fowler-rcwp][^fowler-rtcws]
- (c) ❌ `default`, который бросает исключение, сообщает о забытом случае во время выполнения, но каждый новый способ оплаты по-прежнему требует правки всех трёх switch.[^martin-ocp-1996]
- (d) ❌ Перенос switch меняет то, где они находятся, а не то, сколько их приходится править ради каждого нового способа оплаты.[^martin-ocp-1996]

</details>

## `capped-wallet` Что кошелёк с лимитом делает с вызывающим кодом?

```java
public class Main {
    static class Wallet {
        long balance;
        void deposit(long cents) { balance += cents; }
    }

    static class CappedWallet extends Wallet {
        @Override void deposit(long cents) { balance = Math.min(balance + cents, 1_000); }
    }

    static String topUp(Wallet w, long cents) {
        long before = w.balance;
        w.deposit(cents);
        long added = w.balance - before;
        return added == cents ? "ok" : "lost " + (cents - added);
    }

    public static void main(String[] args) {
        System.out.println(topUp(new Wallet(), 700));
        Wallet capped = new CappedWallet();
        System.out.println(topUp(capped, 700));
        System.out.println(topUp(capped, 700));
    }
}
```

Что напечатает эта программа?

<details>
<summary>Ответ</summary>

**Ответ:**

```text
ok
ok
lost 400
```

Первое пополнение кошелька с лимитом поднимает баланс с 0 до 700. Второе довело бы его до 1 400, но `Math.min` оставляет 1 000, так что из 700 центов доходят только 300. `topUp` полагался на постусловие `Wallet.deposit` (баланс растёт ровно на сумму); `CappedWallet` его ослабляет, что запрещает правило постусловия Лисков и Винг. Компилятор этого не видит: сигнатура та же.[^liskov-wing][^martin-lsp]

</details>

## `lsp-precondition` Более строгое переопределение

`Account.withdraw(long cents)` задокументирован как принимающий любую сумму от 1 цента до баланса. Новый подкласс `PremiumAccount` переопределяет его и бросает `IllegalArgumentException` для сумм меньше 100 центов. Код, написанный для `Account`, снимает комиссию в 50 центов. Как это соотносится с принципом подстановки Лисков?

- (a) Всё в порядке: `IllegalArgumentException` непроверяемое (unchecked), поэтому правила переопределения это допускают.
- (b) Это нарушает LSP: переопределение усиливает предусловие, поэтому вызов, корректный для `Account`, не срабатывает для `PremiumAccount`.
- (c) Это нарушает LSP, потому что переопределение усиливает постусловие.
- (d) Всё в порядке: у `PremiumAccount` по-прежнему есть все методы `Account`, поэтому он подтип.

<details>
<summary>Ответ</summary>

- (a) ❌ Компилятор это действительно принимает, потому что при переопределении ограничиваются только проверяемые исключения (checked exceptions),[^jls-8-4-8-3] но LSP — о поведении, а не о том, что компилируется.[^liskov-wing]
- (b) ✅ Правило предусловия Лисков и Винг говорит, что метод подтипа должен быть вызываем как минимум в любом состоянии, которое допускает метод супертипа; правило Мейера, которое цитирует Мартин, допускает в переопределении только более слабое предусловие.[^liskov-wing][^martin-lsp]
- (c) ❌ Более сильное постусловие допустимо: подтип может гарантировать больше. Проблема здесь в том, что метод принимает, а это предусловие.[^liskov-wing][^martin-lsp]
- (d) ❌ Наличие тех же методов — это сигнатурная часть подтипирования; Лисков и Винг требуют сохранять и поведение.[^liskov-wing]

</details>

## `fat-provider` Провайдер, который не умеет возвращать деньги

```java
interface PaymentProvider {
    String charge(String cardToken, long amountCents);
    void refund(String chargeId, long amountCents);
    void payout(String iban, long amountCents);
}
```

`VoucherProvider` реализует `PaymentProvider` и бросает `UnsupportedOperationException` из `refund` и `payout`. `RefundService` принимает `PaymentProvider` и вызывает только `refund`. Его модульному тесту нужна подделка со всеми тремя методами. Какое изменение устраняет причину?

- (a) Разделить интерфейс по клиентам: например, `Charges`, `Refunds` и `Payouts`; `RefundService` принимает `Refunds`, а `VoucherProvider` реализует только `Charges`.
- (b) Оставить интерфейс и превратить `refund` и `payout` в методы по умолчанию, которые бросают `UnsupportedOperationException`.
- (c) Добавить в `PaymentProvider` метод `boolean supportsRefunds()` и проверять его в `RefundService` перед вызовом `refund`.
- (d) Объявить `VoucherProvider` абстрактным, чтобы ему не нужно было реализовывать `refund` и `payout`.

<details>
<summary>Ответ</summary>

- (a) ✅ Тогда каждый клиент зависит только от методов, которыми пользуется, — это ISP; провайдера ваучеров больше нельзя передать туда, где нужны возвраты, а у тестовой подделки один метод.[^martin-isp] Один класс по-прежнему может реализовывать несколько этих интерфейсов.[^jls-8-1-5]
- (b) ❌ Методы по умолчанию убирают шаблонный код, но сохраняют толстый интерфейс: `RefundService` по-прежнему принимает провайдера, который не умеет возвращать деньги, и падает во время выполнения.[^martin-isp]
- (c) ❌ Флаг возможности оставляет каждого клиента зависимым от всего интерфейса и переносит проверку во время выполнения в каждый вызывающий код.[^martin-isp]
- (d) ❌ Экземпляр абстрактного класса создать нельзя, так что провайдера ваучеров вообще не было бы.[^jls-8-1-1-1]

</details>

## `dip-review` Сервис, который сам создаёт свою бухгалтерскую книгу

<!-- snippet -->
```java
final class TransferService {
    private final JdbcLedger ledger = new JdbcLedger(DataSources.production());

    void transfer(String from, String to, long cents) {
        ledger.insertRow("LEDGER_ENTRY", from, -cents);
        ledger.insertRow("LEDGER_ENTRY", to, cents);
    }
}
```

Какое изменение применяет принцип инверсии зависимостей?

- (a) Добавить конструктор `TransferService(JdbcLedger ledger)` и создавать `JdbcLedger` в `main`.
- (b) Объявить рядом с `TransferService` интерфейс `Ledger` с методом `post(String account, long deltaCents)`, принимать его параметром конструктора, сделать так, чтобы `JdbcLedger` его реализовывал, и создавать `JdbcLedger` в `main`.
- (c) Сделать `JdbcLedger` синглтоном со статическим методом `instance()` и вызывать его из `transfer`.
- (d) Выделить интерфейс `JdbcLedgerApi` с `insertRow(String table, String account, long delta)` и внедрять его.

<details>
<summary>Ответ</summary>

- (a) ❌ Это внедрение через конструктор, но политика по-прежнему зависит от конкретного низкоуровневого класса; DIP требует, чтобы обе стороны зависели от абстракции.[^martin-dip][^fowler-injection]
- (b) ✅ Высокоуровневая политика теперь зависит от абстракции, названной в её собственных терминах, деталь реализует эту абстракцию, а конкретный класс упоминается только в `main` — месте, которое для этого предлагает Мартин.[^martin-dip][^martin-di-inversion]
- (c) ❌ Статический синглтон сохраняет жёсткую зависимость от `JdbcLedger`, только прячет её за глобальной переменной.[^martin-dip]
- (d) ❌ Абстракция с именем таблицы в методе повторяет деталь базы данных; вторая часть DIP говорит, что абстракции не должны зависеть от деталей.[^martin-dip]

</details>

## `explain-lsp` Объясните принцип подстановки Лисков

Интервьюер спрашивает: «Объясните принцип подстановки Лисков. При чём здесь предусловия и постусловия? Приведите пример нарушения». Ответьте так, как ответили бы на собеседовании.

<details>
<summary>Ответ</summary>

**Модельный ответ:** Код, написанный для супертипа, должен работать с любым подтипом, не зная, какой именно ему достался; Лисков и Винг определяют подтипирование через поведение, так что каждое свойство, доказуемое для объектов супертипа, выполняется для объектов подтипа.[^liskov-wing] Проверки типов недостаточно: одинаковые сигнатуры не означают одинакового поведения.[^liskov-wing] Для каждого переопределяющего метода предусловие можно только ослабить (он принимает как минимум то, что принимает родитель), постусловие можно только усилить (он гарантирует как минимум то, что гарантирует родитель), и он не может сигнализировать новых исключений.[^liskov-wing][^martin-lsp] Классический пример — `Square extends Rectangle`: установка ширины квадрата меняет и его высоту, поэтому клиент, который задаёт ширину и высоту независимо и проверяет площадь, получает сбой.[^martin-lsp] В бухгалтерской книге `TermDeposit`, чей `withdraw` всегда бросает исключение, ломает код, написанный для `Account`. Исправление — изменить иерархию так, чтобы подтип не заявлял операцию, которую не может выполнить.

- [i1] Подтипом должно быть можно пользоваться через супертип так, чтобы клиент этого не заметил (поведенческое подтипирование)
- [i2] Сигнатур и проверки типов недостаточно; поведение должно сохраняться
- [i3] Предусловие переопределения не может быть сильнее
- [i4] Постусловие переопределения не может быть слабее, и никаких новых исключений
- [i5] Конкретное нарушение, например Square/Rectangle или переопределение, бросающее `UnsupportedOperationException`, и исправление через изменение иерархии

</details>

## `sealed-or-open` Проводки и отчёты

Команде бухгалтерской книги принадлежат шесть видов проводок (дебет, кредит, сторно, комиссия, проценты, корректировка). Виды не менялись два года, но почти каждый месяц команда добавляет новый отчёт или расчёт по всем проводкам. Никто вне команды виды проводок не создаёт. Сервис работает на Java 21. Какой дизайн подходит лучше всего?

- (a) Sealed-интерфейс с одним record на вид и каждый отчёт как метод со `switch` по проводке без ветки `default`.
- (b) Sealed-интерфейс с одним record на вид и каждый отчёт как `switch` с веткой `default`, которая возвращает ноль, чтобы новые виды никогда не ломали сборку.
- (c) Открытый интерфейс `LedgerEntry` с одним абстрактным методом на отчёт, реализованным в каждом классе проводки.
- (d) Поле `String type` в одном классе `LedgerEntry` и цепочки `if`/`else` по нему в каждом отчёте.

<details>
<summary>Ответ</summary>

- (a) ✅ Частое изменение — новая операция, а это один новый метод и никаких изменений типов; редкое изменение, новый вид, заставляет компилятор пометить каждый switch, который его не обрабатывает, потому что switch, покрывающий все разрешённые подтипы, исчерпывающий.[^jls-14-11-1-1][^goetz-dop][^jep-441] В JDK 17 switch с образцами — функциональность в режиме предварительного просмотра (preview); окончательной она стала в Java 21.[^jep-406][^jep-441]
- (b) ❌ JEP 441 называет ветку, совпадающую со всем (match-all), в такой ситуации «pernicious» («вредной»): новый вид обнаружился бы только во время выполнения, здесь — в виде незаметно неверных итогов отчётов.[^jep-441]
- (c) ❌ Это делает редкое изменение дешёвым, а частое — дорогим: каждый новый отчёт добавляет абстрактный метод, который должен реализовать каждый из шести классов.[^jls-8-1-5]
- (d) ❌ Коды типов с цепочками условий — это тот дизайн, который критикует статья Мартина об OCP, и ничто не проверяет, что каждый отчёт обрабатывает каждый вид.[^martin-ocp-1996]

</details>

## `tolist-incident` Чистка кода, которая сломала пакетное задание

Пул-реквест под названием «Use Stream.toList()» заменил `.collect(Collectors.toList())` на `.toList()` в двадцати местах. Он скомпилировался, модульные тесты прошли, и его выкатили. Ночью пакетное задание расчётов (settlement), работающее на JDK 17, падает:

```text
java.lang.UnsupportedOperationException
    at java.base/java.util.ImmutableCollections.uoe(ImmutableCollections.java:142)
    at java.base/java.util.ImmutableCollections$AbstractImmutableCollection.add(ImmutableCollections.java:147)
    at com.example.settlement.FeeLines.appendFee(FeeLines.java:31)
```

Какова наиболее вероятная причина?

- (a) `Stream.toList()` возвращает список, мутаторы которого всегда бросают исключение; `appendFee` добавляет элемент в список, полученный одним из изменённых вызовов, а `Collectors.toList()` тоже никогда не обещал модифицируемый список.
- (b) `Stream.toList()` ленивый, и список вычисляется, только когда к нему обращается `appendFee`, уже после закрытия потока.
- (c) `Stream.toList()` отвергает элементы `null`, а добавляемая комиссия была `null`.
- (d) После выкатки JIT-компилятор встроил `appendFee` по-другому.

<details>
<summary>Ответ</summary>

- (a) ✅ `Stream.toList()` возвращает немодифицируемый список: «calls to any mutator method will always cause `UnsupportedOperationException` to be thrown» («вызовы любого метода-мутатора всегда приводят к выбросу `UnsupportedOperationException`»).[^api-stream] `Collectors.toList()` даёт «no guarantees on the type, mutability, serializability, or thread-safety» («никаких гарантий относительно типа, изменяемости, сериализуемости или потокобезопасности») своего списка,[^api-collectors] так что старый код полагался на неспецифицированное поведение. Тип `List` это допускает, потому что `add` — необязательная операция.[^api-list] Исправление — создавать модифицируемый список там, где он нужен, например с помощью `Collectors.toCollection(ArrayList::new)`.[^api-stream]
- (b) ❌ `toList()` — терминальная операция; когда она возвращает управление, список уже содержит элементы.[^api-stream]
- (c) ❌ Отвергнутый `null` дал бы `NullPointerException`, а трассировка стека показывает, что `add` бросает `UnsupportedOperationException`. Правило о запрете `null` относится к `List.of` и `Collectors.toUnmodifiableList()`.[^api-list][^api-collectors]
- (d) ❌ JIT-компиляция не меняет того, какое исключение бросает метод; трассировка показывает неподдерживаемый `add` у неизменяемой коллекции.[^api-stream]

</details>

## `list-of-lsp` Нарушает ли List.of принцип Лисков?

`List.of(1, 2).add(3)` бросает `UnsupportedOperationException`. Коллега говорит, что это доказывает, что JDK нарушает принцип подстановки Лисков. Какая оценка точна?

- (a) Это явное нарушение; любое переопределение, которое бросает `UnsupportedOperationException`, нарушает LSP, так что JDK допустил ошибку.
- (b) Это не нарушает контракт `List`, потому что `List.add` задокументирован как необязательная операция; JDK выбрал более слабый контракт вместо гораздо большего числа интерфейсов, и цена в том, что вызывающий код не может полагаться на `add`.
- (c) Это не может нарушать LSP, потому что `UnsupportedOperationException` непроверяемое, а LSP касается только проверяемых исключений.
- (d) Это было нарушением до Java 21, где `List` разделили на отдельные модифицируемый и немодифицируемый интерфейсы.

<details>
<summary>Ответ</summary>

- (a) ❌ Нарушает ли выброс исключения LSP, зависит от контракта супертипа; `Collection` определяет, что реализации, которые не поддерживают необязательную операцию, бросают `UnsupportedOperationException`.[^api-collection][^api-list]
- (b) ✅ `List.add` помечен как «(optional operation)» («(необязательная операция)»), а списки `List.of` специфицированы как немодифицируемые.[^api-list] FAQ по дизайну Collections API объясняет выбор: моделирование изменяемости в иерархии типов потребовало бы «twenty or so interfaces and five iterators» («двадцать или около того интерфейсов и пять итераторов»), поэтому проектировщики выбрали очень небольшой набор интерфейсов, которые могут бросать исключение времени выполнения.[^collections-faq]
- (c) ❌ LSP — о поведении, на которое полагаются клиенты, включая любое исключение; правило исключений Лисков и Винг охватывает все исключения, которые сигнализирует метод.[^liskov-wing]
- (d) ❌ Документация `List` в Java 21 по-прежнему описывает `add` как необязательную операцию, а списки `List.of` — как немодифицируемые.[^api-list]

</details>

## `dip-di-ioc` Принцип, техника, контейнер

Какие утверждения верны? Выберите все подходящие варианты.

- (a) Принцип инверсии зависимостей можно применить без какого-либо фреймворка, передавая реализации в конструкторы в `main`.
- (b) Внедрение конкретного `JdbcLedger` через конструктор — это внедрение зависимостей, но политика по-прежнему зависит от низкоуровневой детали.
- (c) Инверсия зависимостей требует IoC-контейнера, потому что только контейнер может создавать объекты, реализующие абстракции.
- (d) Фаулер выбрал название «dependency injection», потому что счёл «inversion of control» слишком общим термином.

<details>
<summary>Ответ</summary>

- (a) ✅ Мартин связывает конкретные классы в `main` и выступает за то, чтобы держать фреймворки на расстоянии вытянутой руки от основной части кода.[^martin-di-inversion]
- (b) ✅ Внедрение — способ передать зависимости; DIP говорит о том, чем они являются: абстракциями, а не деталями.[^fowler-injection][^martin-dip]
- (c) ❌ Контейнер автоматизирует внедрение, но пример `Transfers` из урока и собственные примеры Мартина создают объекты через `new` в `main`.[^martin-di-inversion][^spring-di]
- (d) ✅ Фаулер: «Inversion of Control is too generic a term, and thus people find it confusing» («Inversion of Control — слишком общий термин, и поэтому он людей запутывает»), поэтому он остановился на Dependency Injection.[^fowler-injection]

</details>

## `interface-per-class` Интерфейс для каждого сервиса

Тимлид предлагает правило: «У каждого сервисного класса есть интерфейс (`FeeService` и `FeeServiceImpl`), чтобы мы могли мокать его в тестах». У большинства сервисов одна реализация. Какой ответ лучше всего обоснован?

- (a) Согласиться: Mockito может создавать моки только для интерфейсов, поэтому без этого правила сервисы нельзя заменить тестовыми дублёрами в модульных тестах.
- (b) Согласиться: принцип инверсии зависимостей требует отдельного интерфейса для каждого класса, независимо от того, реализует ли его что-то ещё.
- (c) Не согласиться с общим правилом: Mockito умеет мокать конкретные классы, интерфейс без второй реализации — лишние усилия по синхронизации, а интерфейс можно выделить, когда понадобится вторая реализация или порт.
- (d) Не согласиться: в HotSpot вызовы через интерфейсы намного медленнее вызовов у классов, поэтому у сервисных классов никогда не должно быть интерфейсов.

<details>
<summary>Ответ</summary>

- (a) ❌ Документация Mockito говорит, что можно «mock concrete classes, not just interfaces» («мокать конкретные классы, а не только интерфейсы»), а начиная с Mockito 5 — и final-классы.[^mockito-api]
- (b) ❌ DIP требует, чтобы высокоуровневая политика и детали зависели от абстракций; он не требует интерфейса-двойника для каждого класса, который Фаулер называет лишними усилиями, когда нет нескольких реализаций.[^martin-dip][^fowler-iip]
- (c) ✅ Здесь сочетаются факты: для мокирования интерфейсы не нужны,[^mockito-api] возражение Фаулера против пар «интерфейс + реализация»[^fowler-iip] и Yagni, который применим к предполагаемым функциям, но не к рефакторингам, таким как последующее выделение интерфейса.[^fowler-yagni]
- (d) ❌ HotSpot оптимизирует мономорфные вызовы через интерфейс так же, как виртуальные вызовы ([Интерфейсы и абстрактные классы](../interfaces-and-abstract-classes/)); скорость — не довод против этого правила, а «никогда» ничем не подтверждено.[^hotspot-icalls]

</details>

## `critique-processor` Раскритикуйте платёжный процессор

Интервьюер показывает вам этот класс и спрашивает: «Что бы вы изменили, что оставили бы как есть и почему?»

<!-- snippet -->
```java
public class PaymentProcessor {
    private final DataSource db = DataSources.production();
    private final HttpClient http = HttpClient.newHttpClient();

    public Receipt process(Payment p) {
        long fee = switch (p.method()) {
            case "CARD" -> p.amount() * 150 / 10_000;
            case "BANK_TRANSFER" -> 25;
            default -> throw new IllegalArgumentException(p.method());
        };
        // ... 80 lines: call the acquirer over http, insert rows with JDBC,
        // build an HTML receipt, send an email
        return receipt;
    }
}
```

<details>
<summary>Ответ</summary>

**Модельный ответ:** Класс отвечает перед несколькими группами: тарифы (финансы), интеграция с эквайером, хранение, а также вёрстка чека и e-mail (поддержка); каждая — отдельная причина для изменения, поэтому я разделил бы класс по этим линиям и оставил `process` тонким координатором.[^martin-srp-2014] Он сам создаёт свои `DataSource` и `HttpClient`, поэтому платёжные правила не могут работать без продакшен-инфраструктуры; я дал бы ему параметры конструктора с типами небольших интерфейсов, которыми он владеет, например `Acquirer`, `Ledger` и `ReceiptSender`, и создавал бы настоящие реализации в `main` или поручил бы это контейнеру.[^martin-dip][^martin-di-inversion][^fowler-injection] `switch` по коду типа для комиссии допустим, пока способов оплаты два и он встречается один раз; если новые способы продолжают появляться или тот же switch встречается в других местах, я заменил бы его одной политикой комиссии на способ, выбираемой в одном месте.[^martin-ocp-1996][^fowler-rcwp] Каждый новый интерфейс должен обслуживать одного клиента, а не повторять API одного вендора.[^martin-isp] Я не стал бы добавлять абстракции ради изменений, которых никто не ждёт, и назвал бы цену каждого изменения: больше типов и косвенности.[^fowler-yagni][^fowler-iip]

- [i1] Называет отдельные причины для изменения (тарифы, эквайер, хранение, чеки) и разделяет по ним (SRP)
- [i2] Заменяет жёстко заданные `DataSource` и `HttpClient` внедрёнными абстракциями, которыми владеет политика, со связыванием в `main` или в контейнере (DIP)
- [i3] Оценивает `switch`: допустим, если он один и стабилен, заменяется реализациями, если виды продолжают появляться или он повторяется (OCP, стратегическая закрытость)
- [i4] Делает новые интерфейсы небольшими и подстроенными под их клиентов (ISP)
- [i5] Называет цену и избегает спекулятивных абстракций (Yagni)

</details>

[^martin-ood]: [Robert C. Martin, The Principles of OOD (archived 2015)](https://web.archive.org/web/20151122035331/http://butunclebob.com/ArticleS.UncleBob.PrinciplesOfOod)
[^martin-solid-start]: [Robert C. Martin, Getting a SOLID start (2009, archived)](https://web.archive.org/web/20260921230109/https://sites.google.com/site/unclebobconsultingllc/getting-a-solid-start)
[^martin-srp-ppp]: [Robert C. Martin, SRP: The Single Responsibility Principle (chapter 9 of Agile Software Development: Principles, Patterns, and Practices)](https://web.archive.org/web/20151122035331/http://www.objectmentor.com/resources/articles/srp.pdf)
[^martin-srp-2014]: [Robert C. Martin, The Single Responsibility Principle (Clean Coder Blog, 2014)](https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html)
[^martin-ocp-1996]: [Robert C. Martin, The Open-Closed Principle, "The Shape Abstraction" and "Strategic Closure"](https://web.archive.org/web/20101223150909/http://www.objectmentor.com/resources/articles/ocp.pdf)
[^martin-lsp]: [Robert C. Martin, The Liskov Substitution Principle, "Square and Rectangle" and "Design by Contract"](https://web.archive.org/web/20151122035331/http://www.objectmentor.com/resources/articles/lsp.pdf)
[^liskov-wing]: [Barbara Liskov and Jeannette Wing, A Behavioral Notion of Subtyping, ACM TOPLAS 16(6), 1994: §1 and §5.2](https://www.cs.cmu.edu/~wing/publications/LiskovWing94.pdf)
[^martin-isp]: [Robert C. Martin, The Interface Segregation Principle (1996)](https://web.archive.org/web/20151122035331/http://www.objectmentor.com/resources/articles/isp.pdf)
[^martin-dip]: [Robert C. Martin, The Dependency Inversion Principle](https://web.archive.org/web/2015/http://www.objectmentor.com/resources/articles/dip.pdf)
[^martin-di-inversion]: [Robert C. Martin, Dependency Injection Inversion (2010, archived)](https://web.archive.org/web/20261014122905/https://sites.google.com/site/unclebobconsultingllc/blogs-by-robert-martin/dependency-injection-inversion)
[^fowler-injection]: [Martin Fowler, Inversion of Control Containers and the Dependency Injection pattern (2004)](https://martinfowler.com/articles/injection.html)
[^fowler-yagni]: [Martin Fowler, Yagni (bliki, 2015)](https://martinfowler.com/bliki/Yagni.html)
[^fowler-iip]: [Martin Fowler, InterfaceImplementationPair (bliki, 2005)](https://martinfowler.com/bliki/InterfaceImplementationPair.html)
[^fowler-rcwp]: [Martin Fowler, Refactoring catalog: Replace Conditional with Polymorphism](https://refactoring.com/catalog/replaceConditionalWithPolymorphism.html)
[^fowler-rtcws]: [Martin Fowler, Refactoring catalog: Replace Type Code with Subclasses](https://refactoring.com/catalog/replaceTypeCodeWithSubclasses.html)
[^goetz-dop]: [Brian Goetz, Data Oriented Programming in Java (InfoQ, 2022)](https://www.infoq.com/articles/data-oriented-programming-java/)
[^spring-di]: [Spring Framework Reference: Dependency Injection](https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html)
[^mockito-api]: [Mockito 5 API, class Mockito: §2 and §39](https://javadoc.io/static/org.mockito/mockito-core/5.24.0/org.mockito/org/mockito/Mockito.html)
[^api-collection]: [Collection (Java SE 21 API): class description, "Unmodifiable Collections"](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html)
[^api-list]: [List (Java SE 21 API): "Unmodifiable Lists" and add(E)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html)
[^api-stream]: [Stream.toList() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#toList())
[^api-collectors]: [Collectors.toList() and toUnmodifiableList() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#toList())
[^collections-faq]: [Java Collections API Design FAQ (JDK 8 documentation), question 1](https://docs.oracle.com/javase/8/docs/technotes/guides/collections/designfaq.html)
[^jls-8-1-1-1]: [Java Language Specification, Java SE 21, §8.1.1.1 `abstract` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.1)
[^jls-8-1-5]: [Java Language Specification, Java SE 21, §8.1.5 Superinterfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.5)
[^jls-8-4-8-3]: [Java Language Specification, Java SE 21, §8.4.8.3 Requirements in Overriding and Hiding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.3)
[^jls-9-6-4-4]: [Java Language Specification, Java SE 21, §9.6.4.4 `@Override`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6.4.4)
[^jls-14-11-1-1]: [Java Language Specification, Java SE 21, §14.11.1.1 Exhaustive Switch Blocks](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.11.1.1)
[^jep-406]: [JEP 406: Pattern Matching for switch (Preview), JDK 17](https://openjdk.org/jeps/406)
[^jep-441]: [JEP 441: Pattern Matching for switch (JDK 21)](https://openjdk.org/jeps/441)
[^hotspot-icalls]: [OpenJDK HotSpot Wiki: InterfaceCalls](https://wiki.openjdk.org/display/HotSpot/InterfaceCalls)
