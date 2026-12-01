---
topic: java.oop.interfaces-and-abstract-classes
lang: ru
translation_of: questions.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-28
  checked_by: [verify-content]
---

# Вопросы: интерфейсы и абстрактные классы

> Ответьте на каждый вопрос, прежде чем открывать **Ответ**. Вопросы идут от уровня junior к senior, как и урок.

## `implicit-modifiers` Что добавляет компилятор

Интерфейс объявлен так:

<!-- snippet -->
```java
interface FeeSchedule {
    long MIN_FEE_CENTS = 25;
    long feeCents(long amountCents);
}
```

Какие модификаторы у `MIN_FEE_CENTS` и `feeCents`?

- (a) `MIN_FEE_CENTS` — `public static final`; `feeCents` — `public abstract`.
- (b) У обоих доступ на уровне пакета, как у членов класса, объявленных без модификатора.
- (c) `MIN_FEE_CENTS` — поле экземпляра каждого реализующего объекта; `feeCents` — `public abstract`.
- (d) `MIN_FEE_CENTS` — `public static final`; `feeCents` — `public` и имеет пустое тело по умолчанию.

<details>
<summary>Ответ</summary>

- (a) ✅ Каждое поле, объявленное в интерфейсе, неявно `public`, `static` и `final`,[^jls-9-3] а метод без `private`, `default` или `static` неявно `public` и `abstract`.[^jls-9-4] `javap -p` для такого интерфейса печатает именно эти модификаторы.
- (b) ❌ Правило для классов здесь не действует: члены интерфейса без модификатора доступа неявно `public`.[^jls-9-3][^jls-9-4]
- (c) ❌ У интерфейсов нет переменных экземпляра; это поле — `static`-константа интерфейса.[^jls-9][^jls-9-3]
- (d) ❌ Метод без `default`, `static` или `private` абстрактный и не имеет тела; тело есть только у методов `default`, `static` и `private`.[^jls-9-4][^jls-9-4-3]

</details>

## `missing-public` Реализация без public

<!-- snippet -->
```java
interface PaymentMethod {
    long feeCents(long amountCents);
}

class Card implements PaymentMethod {
    long feeCents(long amountCents) {
        return amountCents * 15 / 1000;
    }
}
```

Что произойдёт при компиляции?

- (a) Код компилируется; у `Card.feeCents` доступ на уровне пакета, и он реализует метод интерфейса для вызывающих из того же пакета.
- (b) Код не компилируется: метод интерфейса неявно `public`, а реализующий метод не должен иметь более слабый доступ.
- (c) Код компилируется, но вызов `feeCents` через переменную `PaymentMethod` во время выполнения бросает `IllegalAccessError`.
- (d) Код не компилируется, потому что `Card` должен быть объявлен `abstract`, когда реализует интерфейс.

<details>
<summary>Ответ</summary>

- (a) ❌ Переопределяющий метод должен предоставлять не меньший доступ, чем переопределяемый, а метод интерфейса — `public`.[^jls-9-4][^jls-8-4-8-3]
- (b) ✅ javac 17 сообщает `feeCents(long) in Card cannot implement feeCents(long) in PaymentMethod` с `attempting to assign weaker access privileges; was public`. Исправление — объявить метод `public`.[^jls-8-4-8-3]
- (c) ❌ Ошибка обнаруживается при компиляции. Такая `IllegalAccessError` возможна только с классами, скомпилированными против разных версий интерфейса.[^jvms-invokeinterface]
- (d) ❌ Класс, реализующий интерфейс, должен быть `abstract`, только если оставляет какой-то абстрактный метод нереализованным.[^jls-8-1-1-1]

</details>

## `what-compiles` Создание объектов абстрактных типов

`Statement` — интерфейс с единственным абстрактным методом `String line()`. `Account` — абстрактный класс, который реализует `Statement` и объявляет абстрактный метод `long monthlyFeeCents()`. `Checking` — неабстрактный подкласс `Account` с конструктором `Checking(String id)`. Какие строки компилируются? Выберите все подходящие варианты.

- (a) `Statement s = new Statement();`
- (b) `Account a = new Account();`
- (c) `Statement s = new Checking("CHK-1");`
- (d) `Statement s = new Statement() { public String line() { return "closed"; } };`

<details>
<summary>Ответ</summary>

- (a) ❌ Экземпляр интерфейса нельзя создать напрямую; javac 17 сообщает `Statement is abstract; cannot be instantiated`.[^jls-9]
- (b) ❌ Создание экземпляра абстрактного класса выражением создания экземпляра класса — ошибка компиляции.[^jls-8-1-1-1]
- (c) ✅ `Checking` — конкретный класс; его объект можно присвоить переменной любого из его супертипов, включая интерфейс, который реализует его суперкласс.[^jls-9][^jls-8-1-1-1]
- (d) ✅ Это объявление анонимного класса, который реализует `Statement`, и создание экземпляра этого класса, а не интерфейса.[^jls-15-9-1]

</details>

## `fee-rules-output` Два правила, одна константа

Что напечатает эта программа?

```java
public class Main {
    interface Fee {
        int BASE = 10;
        int fee(int amount);
    }

    static abstract class Rule implements Fee {
        Rule() { System.out.println("rule " + getClass().getSimpleName()); }
    }

    static class Flat extends Rule {
        public int fee(int amount) { return BASE; }
    }

    static class Percent extends Rule {
        public int fee(int amount) { return BASE + amount / 100; }
    }

    public static void main(String[] args) {
        Fee[] fees = { new Flat(), new Percent() };
        int total = 0;
        for (Fee f : fees) total += f.fee(1_000);
        System.out.println(total);
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
rule Flat
rule Percent
30
```

Создание `Flat` или `Percent` выполняет конструктор абстрактного класса `Rule`,[^jls-8-1-1-1] а `getClass()` возвращает класс объекта времени выполнения, поэтому печатаются имена подклассов.[^object-getclass] В цикле `f.fee(1_000)` выполняет метод класса каждого объекта: `10` для `Flat` и `10 + 10` для `Percent`.[^jls-15-12-4-4] `BASE` — `static`-константа интерфейса,[^jls-9-3] а класс наследует поля своих прямых суперинтерфейсов, поэтому подклассы могут использовать простое имя.[^jls-8-3]

</details>

## `extends-implements` Один суперкласс, несколько интерфейсов

`Account` — класс; `Comparable<SavingsAccount>` и `Serializable` — интерфейсы. Какое объявление компилируется?

- (a) `class SavingsAccount extends Account, Comparable<SavingsAccount>, Serializable { }`
- (b) `class SavingsAccount implements Comparable<SavingsAccount>, Serializable extends Account { }`
- (c) `class SavingsAccount extends Account implements Comparable<SavingsAccount>, Serializable { ... }` (с реализованным `compareTo`)
- (d) `class SavingsAccount implements Account, Comparable<SavingsAccount>, Serializable { ... }`

<details>
<summary>Ответ</summary>

- (a) ❌ Класс может расширять только один класс; интерфейсы перечисляются в предложении `implements`.[^tut-abstract][^jls-8-1-5]
- (b) ❌ Предложение `implements` идёт после предложения `extends`.[^tut-usinginterface]
- (c) ✅ Класс может расширять один класс и реализовывать любое число интерфейсов, перечисленных после `implements` через запятую.[^tut-abstract][^tut-usinginterface]
- (d) ❌ Каждый тип в предложении `implements` должен называть интерфейс, а `Account` — класс.[^jls-8-1-5]

</details>

## `why-list-type` List или ArrayList?

Интервьюер спрашивает: «В методе сервиса вы написали `List<Payment> batch = new ArrayList<>();` и `void settle(List<Payment> batch)`. Почему `List`, а не `ArrayList`?» Какой ответ лучший?

- (a) Вызовы через тип интерфейса в JVM быстрее, чем вызовы через тип класса.
- (b) Тогда код зависит только от того, что обещает `List`: реализацию можно сменить, изменив вызов конструктора, а вызывающие могут передать любой список, например `LinkedList` или результат `List.of`.
- (c) `ArrayList` нельзя использовать как тип параметра, можно только интерфейсы.
- (d) Через переменную `List` методы, которые есть только у `ArrayList`, например `ensureCapacity`, вызываются автоматически, когда нужно.

<details>
<summary>Ответ</summary>

- (a) ❌ HotSpot оптимизирует мономорфные вызовы интерфейсов так же, как виртуальные, а вызов интерфейса, который видит много классов, требует больше работы, чем виртуальный, а не меньше.[^hotspot-icalls]
- (b) ✅ Java Tutorials называют обращение к коллекции через тип её интерфейса настоятельно рекомендуемой практикой: она позволяет сменить реализацию, изменив только конструктор, и не даёт коду зависеть от методов одной реализации.[^tut-set]
- (c) ❌ Тип реализации может быть типом параметра; Java Tutorials разбирают именно этот случай и объясняют, почему он затрудняет смену реализации.[^tut-set]
- (d) ❌ Через переменную `List` можно использовать только члены `List`; `batch.ensureCapacity(10_000)` не компилируется с `cannot find symbol`.[^jls-15-12-1]

</details>

## `default-resolution-output` Какой tag победит?

Что напечатает эта программа?

```java
public class Main {
    static class Account { public String tag() { return "account"; } }
    interface Audited { default String tag() { return "audited"; } }
    interface Fx extends Audited { default String tag() { return "fx"; } }
    interface Card extends Audited { }

    static class FxCard implements Fx, Card { }
    static class Business extends Account implements Fx { }
    static class Joint implements Fx, Card {
        public String tag() { return "joint/" + Fx.super.tag(); }
    }

    public static void main(String[] args) {
        System.out.println(new FxCard().tag());
        System.out.println(new Business().tag());
        System.out.println(new Joint().tag());
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
fx
account
joint/fx
```

- `FxCard` получает `tag()` от `Fx` и от `Audited` (через `Card`). `Fx.tag()` переопределяет `Audited.tag()`, поэтому переопределённый метод игнорируется и побеждает более специфичный интерфейс; порядок в списке `implements` роли не играет.[^jls-8-4-8][^tut-override]
- `Business` наследует конкретный `tag()` своего суперкласса `Account` и поэтому не наследует метод по умолчанию из `Fx`: побеждает иерархия классов.[^jls-8-4-8][^tut-override]
- `Joint` объявляет собственный `tag()`, который вызывает метод по умолчанию своего прямого суперинтерфейса `Fx` через `Fx.super.tag()`.[^jls-15-12-1]

</details>

## `unrelated-defaults` Два интерфейса, одно имя метода

<!-- snippet -->
```java
interface CardPayment { default String label() { return "card"; } }
interface Recurring { default String label() { return "recurring"; } }

class Subscription implements CardPayment, Recurring { }
```

Что произойдёт и как заставить `Subscription` использовать метку карты?

- (a) Код компилируется, и `label()` возвращает `"card"`, потому что `CardPayment` идёт первым в списке `implements`; ничего менять не нужно.
- (b) Код компилируется, но вызов `label()` бросает `IncompatibleClassChangeError`; перехватите ошибку и вызовите вместо этого `CardPayment.label()`.
- (c) Код не компилируется; объявите в `Subscription` метод `public String label() { return CardPayment.super.label(); }`.
- (d) Код не компилируется; объявите `public String label() { return super.label(); }`, который вызывает метод по умолчанию первого интерфейса.

<details>
<summary>Ответ</summary>

- (a) ❌ Порядок списка `implements` роли не играет. Ни один из методов по умолчанию не переопределяет другой, поэтому класс наследует оба, а это ошибка компиляции.[^jls-8-4-8-4]
- (b) ❌ Конфликт обнаруживается при компиляции (javac 17: `class Subscription inherits unrelated defaults for label() from types CardPayment and Recurring`). `IncompatibleClassChangeError` при вызове возникает только с двоичными файлами, скомпилированными до появления одного из методов по умолчанию.[^jls-8-4-8-4][^jls-13-5-7]
- (c) ✅ Класс может разрешить конфликт, объявив собственный метод, а `InterfaceName.super.label()` вызывает метод по умолчанию этого прямого суперинтерфейса.[^jls-8-4-8-4][^jls-15-12-1][^tut-override]
- (d) ❌ Простой `super.label()` ищет в суперклассе, здесь в `Object`, где нет `label()`; до метода по умолчанию суперинтерфейса можно добраться только через `InterfaceName.super`.[^jls-15-12-1]

</details>

## `static-interface-calls` Вызов статического метода интерфейса

<!-- snippet -->
```java
interface FeePolicy {
    long feeCents(long amountCents);
    static FeePolicy flat(long cents) { return amount -> cents; }
}

class Card implements FeePolicy {
    public long feeCents(long amountCents) { return 30; }
}
```

В методе другого класса объявлено `FeePolicy p = new Card();`. Какие из этих вызовов компилируются? Выберите все подходящие варианты.

- (a) `FeePolicy.flat(25)`
- (b) `p.flat(25)`
- (c) `Card.flat(25)`
- (d) `p.feeCents(1_000)`

<details>
<summary>Ответ</summary>

- (a) ✅ Статический метод интерфейса вызывается через имя интерфейса.[^jls-9-4][^jls-15-12-3]
- (b) ❌ Вызов через выражение не должен ссылаться на статический метод, объявленный в интерфейсе; javac 17 сообщает `illegal static interface method call`.[^jls-15-12-3]
- (c) ❌ Класс не наследует статические методы своих суперинтерфейсов, поэтому у `Card` нет члена `flat` (`cannot find symbol`).[^jls-8-4-8]
- (d) ✅ `feeCents` — абстрактный метод экземпляра `FeePolicy`, вызванный через переменную этого типа; выполняется реализация из `Card`.[^jls-15-12-4-4]

</details>

## `choose-abstract-class` Фреймворк для заданий расчёта

Вы проектируете задания расчёта (settlement) для выплат SEPA, по картам и банковскими переводами. Каждое задание должно проверить сумму, вычислить комиссию, перевести сумму за вычетом комиссии и дописать запись в журнал своего задания, всегда в таком порядке; между заданиями различаются только комиссия и перевод, и они не должны входить в публичный API заданий: вызывающие должны видеть только `run`. Новые типы выплат должно быть можно добавлять, не редактируя существующие классы. Какой вариант подходит лучше всего?

- (a) Интерфейс `SettlementJob` с методом по умолчанию `run`, который вызывает абстрактные методы `feeCents` и `transfer`.
- (b) Абстрактный класс `SettlementJob` с `final`-методом `run`, методами `protected abstract` `feeCents` и `transfer` и закрытым полем журнала.
- (c) Интерфейс `SettlementJob` со `static`-методом `run` и `static`-полем журнала.
- (d) Конкретный класс `SettlementJob`, метод `run` которого через `instanceof` выбирает логику комиссии и перевода для каждого типа платежа.

<details>
<summary>Ответ</summary>

- (a) ❌ Метод интерфейса не может быть `final`, поэтому реализации могут переопределить `run` и пропустить проверку; абстрактные методы интерфейса всегда `public`, поэтому шаги войдут в публичный API; а у интерфейса нет переменных экземпляра для журнала каждого задания.[^jls-9-4][^jls-9]
- (b) ✅ `final`-метод нельзя переопределить, поэтому порядок зафиксирован;[^jls-8-4-3-3] у абстрактного класса могут быть `protected`-методы, которые не входят в его публичный API, и поля экземпляра;[^tut-abstract] а каждый подкласс обязан реализовать абстрактные шаги.[^jls-8-4-3-1] Именно такую форму даёт рефакторинг Фаулера *Form Template Method*.[^fowler-tm]
- (c) ❌ Статический метод интерфейса не наследуется и не может быть переопределён, поэтому не может различаться между заданиями, а поле интерфейса — одна константа `public static final`, а не журнал на каждое задание.[^jls-8-4-8][^jls-9-3]
- (d) ❌ Каждый новый тип выплаты означал бы правку `run` в существующем классе, что требования исключают; с абстрактным классом новый тип — это новый подкласс, который реализует абстрактные шаги.[^jls-8-4-3-1]

</details>

## `which-functional` Какие интерфейсы принимают лямбду?

Какие из этих интерфейсов функциональные, то есть `x -> 1` (или `() -> {}`) можно присвоить переменной этого типа? Выберите все подходящие варианты.

<!-- snippet -->
```java
interface A { long fee(long amount); default A doubled() { return x -> 2 * fee(x); } }
interface B { long fee(long amount); boolean equals(Object o); }
interface C { long fee(long amount); String currency(); }
interface D { }
```

- (a) `A`
- (b) `B`
- (c) `C`
- (d) `D`

<details>
<summary>Ответ</summary>

- (a) ✅ У `A` ровно один абстрактный метод; метод по умолчанию имеет реализацию и не учитывается.[^jls-9-8][^functionalinterface-api]
- (b) ✅ У `equals(Object)` сигнатура публичного метода `Object`, поэтому он не учитывается; `fee` — единственный абстрактный метод, как у `Comparator` с его `compare` и `equals`.[^jls-9-8][^functionalinterface-api]
- (c) ❌ Два абстрактных метода: javac 17 сообщает `C is not a functional interface` с `multiple non-overriding abstract methods found in interface C`.[^jls-9-8][^jls-15-27-3]
- (d) ❌ Интерфейс без абстрактных методов (маркерный интерфейс) тоже не функциональный: `no abstract method found in interface D`.[^jls-9-8]

Ни одному из них не нужна `@FunctionalInterface`: компилятор считает функциональным любой интерфейс, подходящий под определение; аннотация лишь заставляет его это проверить.[^jls-9-6-4-9][^functionalinterface-api]

</details>

## `explain-default-methods` Объясните методы по умолчанию

Интервьюер спрашивает: «Что такое методы по умолчанию, зачем их добавили в Java и что происходит, когда класс получает один и тот же метод по умолчанию из двух мест?» Ответьте так, как ответили бы на собеседовании.

<details>
<summary>Ответ</summary>

**Образец ответа:** Метод по умолчанию — это метод экземпляра, объявленный в интерфейсе с модификатором `default` и телом; его использует каждый реализующий класс, который не переопределил его.[^jls-9-4] Java 8 добавила их, чтобы в широко используемые интерфейсы, такие как `Collection` и `List`, можно было добавлять новые методы, например `removeIf`, не ломая существующие реализации; старые двоичные файлы реализаций продолжают связываться.[^jep-126][^collection-removeif][^tut-defaultmethods] Когда класс наследует несколько методов с одинаковой сигнатурой, конкретный метод из его цепочки суперклассов побеждает методы интерфейсов по умолчанию, а метод по умолчанию, переопределённый более специфичным интерфейсом, игнорируется.[^tut-override][^jls-8-4-8] Если остаются два несвязанных метода по умолчанию или метод по умолчанию и абстрактный метод интерфейса, класс не компилируется, пока не переопределит метод; внутри него можно вызвать выбранный метод по умолчанию через `InterfaceName.super.method()`.[^jls-8-4-8-4][^jls-15-12-1] Метод по умолчанию не может реализовать `equals`, `hashCode` или `toString`.[^jls-9-4-1-2]

- [i1] Метод по умолчанию — метод экземпляра интерфейса с телом, используемый, когда класс его не переопределяет
- [i2] Их добавили в Java 8, чтобы развивать существующие интерфейсы (например, `Collection`), не ломая реализации
- [i3] Метод из иерархии классов побеждает метод по умолчанию, а более специфичный интерфейс побеждает тот, который он переопределяет
- [i4] Два несвязанных метода по умолчанию — ошибка компиляции, которую класс разрешает переопределением, при желании вызывая `X.super.m()`
- [i5] Метод по умолчанию не может переопределить публичный метод `Object`, например `toString`

</details>

## `abstract-method-error` Ошибка после обновления SDK

Сервис возвратов обновили до версии 2 общей библиотеки `payments-api`, а адаптер команды `LegacyGateway`, собранный несколько месяцев назад против версии 1, оставили как есть. Сервис запускается, списания работают, но каждый возврат падает с:

```text
java.lang.AbstractMethodError: Receiver class LegacyGateway does not define or inherit an implementation of the resolved method 'abstract java.lang.String refund(long)' of interface PaymentGateway.
```

Что произошло и какое исправление будет окончательным?

- (a) JVM не смогла загрузить `LegacyGateway`, потому что версия его class-файла старее; запустите сервис на более новой JVM.
- (b) Версия 2 добавила в `PaymentGateway` абстрактный метод `refund`. Старый двоичный файл по-прежнему связывается, но вызов не находит реализации; реализуйте `refund` в `LegacyGateway` (или пусть библиотека добавит его как метод по умолчанию).
- (c) `LegacyGateway` объявляет `refund` с доступом на уровне пакета; сделайте его `public`.
- (d) Теперь два интерфейса предоставляют метод по умолчанию `refund`; переопределите его в `LegacyGateway` и вызовите один из них через `X.super.refund(...)`.

<details>
<summary>Ответ</summary>

- (a) ❌ Класс был загружен и используется: списания работают. Добавление абстрактного метода в интерфейс не нарушает связывание с существующими двоичными файлами.[^jls-13-5-4]
- (b) ✅ Это задокументированное следствие добавления абстрактного метода: поиск не находит в классе конкретного метода, и при вызове метода бросается `AbstractMethodError`.[^jls-15-12-4-4][^jvms-invokeinterface] Перекомпиляция `LegacyGateway` против версии 2 не проходит, пока он не реализует `refund`; метод по умолчанию в интерфейсе сохранил бы его работоспособность.[^jls-8-4-3-1][^jls-13-5-7]
- (c) ❌ Непубличный метод был бы выбран и дал бы `IllegalAccessError`, а не `AbstractMethodError`, сообщение которой говорит, что класс не определяет и не наследует реализацию.[^jvms-invokeinterface][^jvms-5-4-5]
- (d) ❌ Конфликтующие методы по умолчанию бросают `IncompatibleClassChangeError`, а в сообщении назван абстрактный метод.[^jls-13-5-7][^jvms-invokeinterface]

</details>

## `wrong-refund-channel` Возврат, который ушёл на кошелёк

Версия 2 `payments-api` добавила в `PaymentGateway` этот метод, и основной сервис теперь его вызывает:

<!-- snippet -->
```java
default String refund(long cents) { return "refund " + cents + " queued"; }
```

У `WalletGateway`, скомпилированного против версии 1 и не изменённого, уже был метод `public String refund(long cents)`, который зачисляет деньги на кошелёк клиента в приложении. После обновления возвраты на карту через `WalletGateway` превращаются в зачисления на кошелёк. Какое объяснение верно?

- (a) JVM выбирает метод по умолчанию, потому что он из более нового class-файла, поэтому код кошелька не может быть причиной; ищите в другом месте.
- (b) Выбор метода находит `WalletGateway.refund(long)` в классе раньше, чем смотрит на методы по умолчанию суперинтерфейсов, поэтому старый метод теперь переопределяет новый метод по умолчанию; перекомпиляция с `-Xlint:all` не предупреждает об этом.
- (c) Вызов бросает `IncompatibleClassChangeError`, которую сервис перехватывает и превращает в зачисление на кошелёк.
- (d) `@Override` на `WalletGateway.refund` сделал бы так, что обновление не скомпилировалось бы, значит, команда убрала аннотацию.

<details>
<summary>Ответ</summary>

- (a) ❌ Сначала выбирается собственный метод класса; методы по умолчанию суперинтерфейсов рассматриваются, только если ни класс, ни его суперклассы не объявляют подходящий метод.[^jvms-5-4-6][^jls-15-12-4-4]
- (b) ✅ У `WalletGateway.refund` те же имя и дескриптор, и он `public`, поэтому может переопределить метод интерфейса и выбирается.[^jvms-5-4-5][^jvms-5-4-6] JLS 13.5.7 сравнивает этот риск с добавлением метода в не-final класс: случайное переопределение может привести к непредсказуемому поведению.[^jls-13-5-7] javac 17 с `-Xlint:all` компилирует его без предупреждений.
- (c) ❌ `IncompatibleClassChangeError` возникает из-за двух конфликтующих методов по умолчанию или класса, который не реализует интерфейс; здесь нет ни того, ни другого.[^jvms-invokeinterface]
- (d) ❌ `@Override` заставляет компилятор сообщать о методе, который *не* переопределяет ничего; на методе, который теперь переопределяет метод по умолчанию, аннотация допустима.[^jls-9-6-4-4] К тому же метод был написан против версии 1, где он ничего не переопределял, поэтому аннотация сломала бы сборку версии 1, а не обновление.

</details>

## `unlocked-removeif` Потокобезопасная обёртка, которая таковой не является

В сервисе журнала проводок со времён Java 7 есть класс `LockedBatch<E> extends AbstractCollection<E>`. Каждый объявленный в нём метод (`add`, `remove`, `size`, `iterator`) — `synchronized`. После перехода на Java 17 разработчик начинает использовать `batch.removeIf(p -> p.isSettled())`, и под нагрузкой сервис иногда бросает `ConcurrentModificationException` изнутри `removeIf`. Какова наиболее вероятная причина?

- (a) `removeIf` — метод по умолчанию `Collection`, который `LockedBatch` не переопределяет; он обходит коллекцию через `iterator()` и удаляет через `Iterator.remove()`, не захватывая блокировку обёртки.
- (b) `synchronized`-методы не работают в классах, расширяющих `AbstractCollection`.
- (c) В Java 17 ради производительности убрали блокировку из `synchronized`-методов классов коллекций.
- (d) `removeIf` — `static`-метод `Collection`, а статические методы игнорируют блокировки экземпляра.

<details>
<summary>Ответ</summary>

- (a) ✅ `Collection.removeIf` — метод по умолчанию (начиная с 1.8), который по спецификации обходит коллекцию через `iterator()` и удаляет через `Iterator.remove()`.[^collection-removeif] Класс, написанный до его появления, не переопределяет его, поэтому метод по умолчанию выполняется без блокировки обёртки, и другие потоки тем временем могут менять коллекцию. Собственная `Collections.synchronizedCollection` в JDK переопределяет `removeIf` и `forEach`, чтобы выполнять их под своей блокировкой.[^jdk17u-collections] Исправление — переопределить `removeIf` (и другие новые методы по умолчанию) в `LockedBatch`.
- (b) ❌ `synchronized`-метод экземпляра захватывает монитор `this` перед выполнением, каким бы ни был суперкласс;[^jls-8-4-3-6] методы, которые объявляет `LockedBatch`, захватывают блокировку. Проблема в методе, который он не объявляет.
- (c) ❌ JLS для Java SE 21 по-прежнему определяет, что `synchronized`-метод захватывает монитор перед выполнением,[^jls-8-4-3-6] а пример из урока показывает, что `Collections.synchronizedCollection` на JDK 17 удерживает свою блокировку внутри `removeIf`.[^jdk17u-collections][^thread-holdslock]
- (d) ❌ `removeIf` — метод экземпляра по умолчанию, вызванный на `batch`; статический метод интерфейса даже нельзя было бы вызвать через объект.[^collection-removeif][^jls-15-12-3]

</details>

## `add-refund-safely` Развитие интерфейса шлюза

Интервьюер спрашивает: «Пять команд реализуют наш интерфейс `PaymentGateway` в своих сервисах и выпускают релизы по своим графикам. Нам нужна операция `refund(long cents)`. Как вы её добавите и что всё ещё может пойти не так?» Ответьте так, как ответили бы на собеседовании.

<details>
<summary>Ответ</summary>

**Образец ответа:** Добавление абстрактного метода сохраняет двоичную совместимость, но каждая старая реализация бросает `AbstractMethodError` при вызове `refund`, и ни одна из них не компилируется против новой версии, пока не реализует метод, поэтому всем пяти командам пришлось бы выпускать релизы одновременно.[^jls-13-5-4][^jls-15-12-4-4] Добавление метода по умолчанию сохраняет связывание и работу старых двоичных файлов; метод по умолчанию может бросать задокументированное исключение, например `UnsupportedOperationException`, пока каждая команда его не переопределит, и его поведение нужно задокументировать.[^jls-13-5-7][^tut-defaultmethods][^collection-removeif] Что всё ещё может пойти не так: реализация, у которой уже есть публичный `refund(long)`, незаметно переопределит метод по умолчанию;[^jvms-5-4-6] реализация с непубличным `refund(long)` приведёт к `IllegalAccessError` при вызове;[^jvms-invokeinterface] а если другой интерфейс, который реализует класс, получит такой же метод по умолчанию, вызов бросит `IncompatibleClassChangeError`.[^jls-13-5-7] Вызывающие должны обрабатывать случай «не поддерживается», а командам нужно сообщить, какие реализации проверить.

- [i1] Абстрактный метод ломает каждую реализацию: `AbstractMethodError` при вызове для старых двоичных файлов, ошибка компиляции при перекомпиляции
- [i2] Метод по умолчанию сохраняет работу старых реализаций, например бросая задокументированное `UnsupportedOperationException`
- [i3] Существующий публичный метод с той же сигнатурой незаметно переопределяет новый метод по умолчанию
- [i4] Существующий непубличный метод с этой сигнатурой приводит к `IllegalAccessError`, а два несвязанных метода по умолчанию — к `IncompatibleClassChangeError`
- [i5] Задокументировать поведение метода по умолчанию и обрабатывать у вызывающих случай, когда шлюз ещё не поддерживает возвраты

</details>

## `megamorphic-interface-call` Дело в интерфейсе?

Профайлер показывает горячий цикл в сервисе оценки фрода, который вызывает `rule.score(txn)` через интерфейс `FraudRule` с четырнадцатью реализациями, и все они используются при каждом запуске. Коллега предлагает заменить интерфейс абстрактным классом, «потому что вызовы интерфейсов медленные». Какая оценка лучшая?

- (a) Коллега прав: каждый `invokeinterface` ищет среди интерфейсов получателя, а каждый `invokevirtual` — прямой вызов.
- (b) Коллега прав, потому что HotSpot не может встраивать методы интерфейсов.
- (c) В основном неверно: мономорфные вызовы интерфейсов оптимизируются так же, как виртуальные. Это место вызова видит четырнадцать классов, поэтому с абстрактным классом оно осталось бы мегаморфным виртуальным вызовом через vtable-заглушку; основная цена — число классов получателя, и что даст изменение, могут показать только бенчмарк и решения JIT о встраивании.
- (d) Разницы нет совсем, потому что HotSpot компилирует любой вызов интерфейса в `invokevirtual`.

<details>
<summary>Ответ</summary>

- (a) ❌ Большинство мест вызова интерфейсов мономорфны и становятся прямым вызовом с дешёвой проверкой класса; поиск по itable — общий, немономорфный случай.[^hotspot-icalls] Виртуальные вызовы тоже используют vtable, когда место вызова не мономорфно.[^hotspot-vcalls]
- (b) ❌ Вики HotSpot говорит, что к вызовам интерфейсов применимы почти те же оптимизации, что и к виртуальным вызовам.[^hotspot-icalls]
- (c) ✅ При многих классах получателя оба вида вызова идут через заглушку диспетчеризации: itable-заглушку для интерфейсов, vtable-заглушку для классов.[^hotspot-icalls][^hotspot-vcalls] Itable-заглушка несколько дороже (вики HotSpot насчитывает шесть обращений к памяти против трёх, потому что она ищет в списке интерфейсов получателя),[^hotspot-icalls][^hotspot-vcalls] так что абстрактный класс может дать небольшой выигрыш, но число классов получателя он не уменьшает, и вызов остаётся мегаморфным. Измеряйте, прежде чем перепроектировать.
- (d) ❌ javac генерирует `invokeinterface` для вызовов через тип интерфейса, и JVM выполняет его именно так.[^jls-15-12-3][^jvms-invokeinterface]

</details>

## `skeletal-list` Представление проводок только для чтения

Задание сверки хранит проводки в `long[]` и должно передать их коду, который ожидает `List<Long>`, не копируя массив. Какие методы нужно реализовать при наследовании от `AbstractList<Long>` для списка только для чтения?

- (a) `get(int)` и `size()`
- (b) `iterator()`, `size()` и `contains(Object)`
- (c) Все методы `List`, потому что `AbstractList` абстрактный
- (d) `get(int)`, `size()`, `equals(Object)` и `hashCode()`, потому что метод по умолчанию не может предоставить `equals` и `hashCode`

<details>
<summary>Ответ</summary>

- (a) ✅ Чтобы реализовать немодифицируемый список, программисту достаточно расширить `AbstractList` и реализовать `get(int)` и `size()`; итераторы и остальные методы построены на них.[^abstractlist-api]
- (b) ❌ В отличие от других абстрактных классов коллекций, `AbstractList` сам реализует итератор поверх `get`; `contains` берётся из `AbstractCollection`.[^abstractlist-api]
- (c) ❌ `AbstractList` — скелетная реализация: он реализует большую часть `List` и оставляет абстрактными только `get` и `size`.[^abstractlist-api]
- (d) ❌ Верно, что метод по умолчанию не может реализовать `equals` или `hashCode`,[^jls-9-4-1-2] но `AbstractList` — класс и уже реализует оба.[^abstractlist-api]

</details>

[^jls-9]: [Java Language Specification, Java SE 21, Chapter 9 Interfaces (introduction)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html)
[^jls-9-3]: [Java Language Specification, Java SE 21, §9.3 Field (Constant) Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.3)
[^jls-9-4]: [Java Language Specification, Java SE 21, §9.4 Method Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.4)
[^jls-9-4-1-2]: [Java Language Specification, Java SE 21, §9.4.1.2 Requirements in Overriding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.4.1.2)
[^jls-9-4-3]: [Java Language Specification, Java SE 21, §9.4.3 Interface Method Body](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.4.3)
[^jls-9-6-4-4]: [Java Language Specification, Java SE 21, §9.6.4.4 `@Override`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6.4.4)
[^jls-9-6-4-9]: [Java Language Specification, Java SE 21, §9.6.4.9 `@FunctionalInterface`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6.4.9)
[^jls-9-8]: [Java Language Specification, Java SE 21, §9.8 Functional Interfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.8)
[^jls-8-1-1-1]: [Java Language Specification, Java SE 21, §8.1.1.1 `abstract` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.1)
[^jls-8-3]: [Java Language Specification, Java SE 21, §8.3 Field Declarations (inheritance of fields)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.3)
[^jls-8-1-5]: [Java Language Specification, Java SE 21, §8.1.5 Superinterfaces](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.5)
[^jls-8-4-3-6]: [Java Language Specification, Java SE 21, §8.4.3.6 `synchronized` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.3.6)
[^jls-8-4-3-1]: [Java Language Specification, Java SE 21, §8.4.3.1 `abstract` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.3.1)
[^jls-8-4-3-3]: [Java Language Specification, Java SE 21, §8.4.3.3 `final` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.3.3)
[^jls-8-4-8]: [Java Language Specification, Java SE 21, §8.4.8 Inheritance, Overriding, and Hiding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8)
[^jls-8-4-8-3]: [Java Language Specification, Java SE 21, §8.4.8.3 Requirements in Overriding and Hiding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.3)
[^jls-8-4-8-4]: [Java Language Specification, Java SE 21, §8.4.8.4 Inheriting Methods with Override-Equivalent Signatures](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.4)
[^jls-13-5-4]: [Java Language Specification, Java SE 21, §13.5.4 Interface Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.5.4)
[^jls-13-5-7]: [Java Language Specification, Java SE 21, §13.5.7 Interface Method Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.5.7)
[^jls-15-9-1]: [Java Language Specification, Java SE 21, §15.9.1 Determining the Class being Instantiated](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.9.1)
[^jls-15-12-1]: [Java Language Specification, Java SE 21, §15.12.1 Compile-Time Step 1: Determine Type to Search](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.1)
[^jls-15-12-3]: [Java Language Specification, Java SE 21, §15.12.3 Compile-Time Step 3: Is the Chosen Method Appropriate?](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.3)
[^jls-15-12-4-4]: [Java Language Specification, Java SE 21, §15.12.4.4 Locate Method to Invoke](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.4)
[^jls-15-27-3]: [Java Language Specification, Java SE 21, §15.27.3 Type of a Lambda Expression](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27.3)
[^jvms-5-4-5]: [Java Virtual Machine Specification, Java SE 21, §5.4.5 Method Overriding](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.4.5)
[^jvms-5-4-6]: [Java Virtual Machine Specification, Java SE 21, §5.4.6 Method Selection](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.4.6)
[^jvms-invokeinterface]: [Java Virtual Machine Specification, Java SE 21, §6.5 `invokeinterface`](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.invokeinterface)
[^object-getclass]: [Object.getClass() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#getClass())
[^collection-removeif]: [Collection.removeIf(Predicate) (Java SE 21 API): Implementation Requirements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#removeIf(java.util.function.Predicate))
[^abstractlist-api]: [AbstractList (Java SE 21 API): class description and method details](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/AbstractList.html)
[^functionalinterface-api]: [FunctionalInterface (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/FunctionalInterface.html)
[^thread-holdslock]: [Thread.holdsLock(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html#holdsLock(java.lang.Object))
[^jdk17u-collections]: [OpenJDK jdk17u, `java/util/Collections.java`: `SynchronizedCollection`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/Collections.java)
[^jep-126]: [JEP 126: Lambda Expressions & Virtual Extension Methods (JDK 8)](https://openjdk.org/jeps/126)
[^hotspot-icalls]: [OpenJDK HotSpot Wiki: InterfaceCalls](https://wiki.openjdk.org/display/HotSpot/InterfaceCalls)
[^hotspot-vcalls]: [OpenJDK HotSpot Wiki: VirtualCalls](https://wiki.openjdk.org/display/HotSpot/VirtualCalls)
[^tut-usinginterface]: [The Java Tutorials: Implementing an Interface (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/usinginterface.html)
[^tut-abstract]: [The Java Tutorials: Abstract Methods and Classes (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/abstract.html)
[^tut-defaultmethods]: [The Java Tutorials: Default Methods (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/defaultmethods.html)
[^tut-override]: [The Java Tutorials: Overriding and Hiding Methods, "Interface Methods" (written for JDK 8)](https://docs.oracle.com/javase/tutorial/java/IandI/override.html)
[^tut-set]: [The Java Tutorials: The Set Interface (written for JDK 8)](https://docs.oracle.com/javase/tutorial/collections/interfaces/set.html)
[^fowler-tm]: [Martin Fowler, Refactoring catalog: Form Template Method](https://refactoring.com/catalog/formTemplateMethod.html)
