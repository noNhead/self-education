---
topic: java.oop.inheritance-and-polymorphism
lang: ru
translation_of: questions.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-27
  checked_by: [verify-content]
---

# Вопросы: наследование и полиморфизм

> Отвечайте на каждый вопрос, прежде чем открыть **Ответ**. Вопросы идут от уровня junior к senior, как и урок.

## `missing-super-call` Карточный счёт без super(...)

У `Account` единственный конструктор, `Account(String id)`. Коллега добавляет подкласс:

<!-- snippet -->
```java
class CardAccount extends Account {
    private final String cardNumber;

    CardAccount(String id, String cardNumber) {
        this.cardNumber = cardNumber;
    }
}
```

Что произойдёт при компиляции?

- (a) Код скомпилируется, и `id` у каждого карточного счёта будет `null`.
- (b) Код не скомпилируется: конструктор неявно вызывает `super()`, а у `Account` нет конструктора без аргументов.
- (c) Код скомпилируется, но `new CardAccount(...)` бросит исключение во время выполнения, потому что `Account` так и не был инициализирован.
- (d) Код скомпилируется, потому что Java автоматически сгенерирует `Account()`, когда он нужен подклассу.

<details>
<summary>Ответ</summary>

- (a) ❌ Конструктор суперкласса не пропускается: конструктор, который не начинается с `this(...)` или `super(...)`, неявно начинается с `super()`, и этот вызов должен компилироваться.[^jls-8-8-7]
- (b) ✅ Тело конструктора неявно начинается с `super();` — вызова конструктора суперкласса без аргументов.[^jls-8-8-7] В `Account` объявлен конструктор, поэтому конструктора по умолчанию у него нет,[^jls-8-8-9] и javac 17 сообщает `constructor Account in class Account cannot be applied to given types`. Исправление — `super(id);` первой инструкцией.
- (c) ❌ Проблема обнаруживается при компиляции; создать `CardAccount`, не выполнив конструктор `Account`, невозможно.[^jls-8-8-7][^jls-12-5]
- (d) ❌ Конструктор по умолчанию объявляется только для класса, в котором вообще нет объявлений конструкторов, и никогда — потому что он нужен подклассу.[^jls-8-8-9]

</details>

## `fee-labels` Три счёта, три подписи

Что напечатает эта программа?

```java
public class Fees {
    static class Account {
        long fee() { return 500; }
        String label() { return "account:" + fee(); }
    }

    static class Premium extends Account {
        @Override long fee() { return 0; }
    }

    static class Business extends Account {
        @Override long fee() { return super.fee() * 2; }
        @Override String label() { return "business/" + super.label(); }
    }

    public static void main(String[] args) {
        Account[] all = {new Account(), new Premium(), new Business()};
        for (Account a : all) System.out.println(a.label());
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
account:500
account:0
business/account:1000
```

`label()` внутри `Account` вызывает `fee()`, и этот вызов диспетчеризуется по классу объекта во время выполнения, поэтому объект `Premium` получает `0`.[^jls-15-12-4-4] Для объекта `Business` `super.label()` выполняет `Account.label()` (вызов через `super` не диспетчеризуется), но вызов `fee()` внутри него — обычный виртуальный вызов на том же объекте, и выполняется `Business.fee()`, который возвращает `500 * 2`.[^jls-15-12-4-4]

</details>

## `override-annotation` Что меняет @Override

Подкласс `Account` объявляет `long monthlyFeesCents()`, а `Account` объявляет `long monthlyFeeCents()` (без «s» после «Fee»). Чем отличается объявление метода подкласса с `@Override` от объявления без неё?

- (a) С `@Override` код не компилируется; без неё он компилируется, и у подкласса просто появляется новый метод, поэтому вызывающие `monthlyFeeCents()` по-прежнему получают комиссию суперкласса.
- (b) Ничем: `@Override` — только документация, и обе версии переопределяют `monthlyFeeCents()`.
- (c) С `@Override` JVM во время выполнения проверяет, что метод переопределяет, и бросает ошибку при первом вызове; без неё ничего не проверяется.
- (d) Без `@Override` код не компилируется, потому что метод, похожий на унаследованный, должен быть помечен.

<details>
<summary>Ответ</summary>

- (a) ✅ Метод с аннотацией `@Override`, который не переопределяет метод супертипа (и не эквивалентен по переопределению `public`-методу `Object`), — ошибка компиляции.[^jls-9-6-4-4] Без аннотации у `monthlyFeesCents()` другое имя, поэтому он ничего не переопределяет и является новым методом.[^jls-8-4-8-1]
- (b) ❌ Для переопределения нужна та же сигнатура, а она включает имя; `@Override` заставляет компилятор проверить именно это.[^jls-8-4-2][^jls-9-6-4-4]
- (c) ❌ Проверку выполняет компилятор, а не JVM во время выполнения.[^jls-9-6-4-4]
- (d) ❌ `@Override` необязательна; метод с новым именем допустим и без неё.[^jls-9-6-4-4]

</details>

## `cast-and-instanceof` Три платежа, три приведения

Что напечатает эта программа?

```java
public class Casting {
    static class Payment { }
    static class CardPayment extends Payment { }
    static class Refund extends Payment { }

    public static void main(String[] args) {
        Payment[] items = {new CardPayment(), new Refund(), null};
        for (Payment p : items) {
            System.out.print(p instanceof CardPayment);
            try {
                CardPayment c = (CardPayment) p;
                System.out.println(" cast ok");
            } catch (ClassCastException e) {
                System.out.println(" " + e.getClass().getSimpleName());
            }
        }
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
true cast ok
false ClassCastException
false cast ok
```

Нисходящее приведение проверяется во время выполнения: `Refund` не является `CardPayment`, поэтому приведение бросает `ClassCastException`.[^jls-5-1-6][^jls-15-16] `instanceof` для `null` даёт `false`,[^jls-15-20-2] но приводить `null` разрешено: проверка сужающего преобразования ссылки во время выполнения пропускает значение `null`.[^jls-5-1-6-3] Поэтому в третьей строке `c` равно `null`, и программа упала бы позже, когда использовала бы `c`.

</details>

## `queue-design` Очередь переводов на базе ArrayDeque

Команде нужна `TransferQueue`, которая принимает переводы через `submit(Transfer)` и выдаёт их через `next()`, строго в порядке «первым пришёл — первым ушёл». Коллега пишет `class TransferQueue extends ArrayDeque<Transfer>` и добавляет два метода. Какой комментарий на ревью верен?

- (a) Всё хорошо: наследование переиспользует `ArrayDeque` с минимумом кода, а вызывающие будут пользоваться только `submit` и `next`.
- (b) Всё хорошо, если объявить класс `final`, — это не даст вызывающим пользоваться унаследованными методами.
- (c) Храните `ArrayDeque<Transfer>` в private-поле и делегируйте ему: подкласс открыл бы ещё и `addFirst`, `removeLast` и всё остальное.
- (d) Используйте композицию, только если `ArrayDeque` объявлен `final`; иначе обычный выбор — наследование.

<details>
<summary>Ответ</summary>

- (a) ❌ Подкласс наследует все доступные члены суперкласса, поэтому любой вызывающий может вызвать и унаследованные `public`-методы; ничто не ограничивает его методами `submit` и `next`.[^jls-8-2]
- (b) ❌ `final` запрещает подклассы `TransferQueue`; он не убирает унаследованные методы.[^jls-8-1-1-2][^jls-8-2]
- (c) ✅ При композиции класс открывает только объявленные им методы и зависит только от того, что `ArrayDeque` делает для вызывающего кода.[^jls-8-2] Как подкласс, `TransferQueue` унаследовал бы все публичные методы `ArrayDeque`, например `addFirst` или `removeLast`, которые нарушают порядок «первым пришёл — первым ушёл», и каждую `TransferQueue` можно было бы использовать как `ArrayDeque` — обещание, которое класс выполнить не может.[^jls-8-2][^liskov-wing]
- (d) ❌ Если бы `ArrayDeque` был `final`, наследование даже не скомпилировалось бы; то, *можно* ли расширить класс, не решает, *нужно* ли.[^jls-8-1-4]

</details>

## `explain-overriding` Перегрузка, переопределение и сокрытие

Интервьюер спрашивает: «Чем перегрузка отличается от переопределения? И что будет, если подкласс объявит статический метод с той же сигнатурой, что и статический метод суперкласса?» Ответьте так, как ответили бы на собеседовании.

<details>
<summary>Ответ</summary>

**Образец ответа:** Перегрузка — это несколько методов с одним именем и разными типами параметров; компилятор выбирает один из них по типам аргументов во время компиляции.[^jls-8-4-9] Переопределение — это когда подкласс объявляет метод экземпляра с той же сигнатурой, что и унаследованный; какой из них выполнится, решается во время выполнения по классу объекта.[^jls-8-4-8-1][^jls-15-12-4-4] Переопределение может возвращать подтип, не должно сужать доступ и не должно бросать новые проверяемые исключения, а `@Override` заставляет компилятор проверить, что метод действительно переопределяет.[^jls-8-4-8-3][^jls-9-6-4-4] `static`-метод с той же сигнатурой не переопределяет: он скрывает метод суперкласса, и какой из них вызвать, решает тип времени компиляции.[^jls-8-4-8-2]

- [i1] Перегрузка: то же имя, другие параметры, выбор во время компиляции по типам аргументов
- [i2] Переопределение: та же сигнатура в подклассе, выбор во время выполнения по классу объекта
- [i3] Правила для переопределения: совместимый (возможно, ковариантный) тип возвращаемого значения, не более слабый доступ, никаких новых проверяемых исключений
- [i4] `@Override` позволяет компилятору поймать метод, который на самом деле не переопределяет
- [i5] `static`-метод с той же сигнатурой скрывает метод суперкласса; решает тип времени компиляции

</details>

## `hidden-members` Лимиты Gold

Что напечатает эта программа?

```java
public class Limits {
    static class Base {
        String name = "base";
        static String tier() { return "standard"; }
        long limit() { return 1_000; }
        String describe() { return name + "/" + tier() + "/" + limit(); }
    }

    static class Gold extends Base {
        String name = "gold";
        static String tier() { return "gold"; }
        @Override long limit() { return 5_000; }
    }

    public static void main(String[] args) {
        Base b = new Gold();
        System.out.println(b.describe());
        System.out.println(b.name + " " + ((Gold) b).name);
        System.out.println(b.tier() + " " + Gold.tier());
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
base/standard/5000
base gold
standard gold
```

Переопределён только `limit()`, поэтому только он выбирается по классу во время выполнения (`Gold`).[^jls-15-12-4-4] Внутри `Base.describe()` `name` — это поле `Base`, а `tier()` — статический метод `Base`: доступ к полю привязывается к типу времени компиляции, а `static`-метод скрывается, а не переопределяется.[^jls-15-11-1][^jls-8-4-8-2] `b.name` использует тип `b` (`Base`), а приведение к `Gold` выбирает другое поле; в объекте `Gold` есть оба.[^jls-15-11-1][^jls-8-3] `b.tier()` определяется типом времени компиляции `Base`.[^jls-8-4-8-2]

</details>

## `cast-this-to-super` Добраться до переопределённого метода через приведение

```java
public class Gold {
    static class Account {
        String describe() { return "account"; }
    }
    static class GoldAccount extends Account {
        @Override
        String describe() { return "gold " + ((Account) this).describe(); }
    }
    public static void main(String[] args) {
        System.out.println(new GoldAccount().describe());
    }
}
```

Что произойдёт при запуске?

- (a) Программа напечатает `gold account`: приведение заставляет вызов использовать метод `Account`.
- (b) Программа бросит `StackOverflowError`: приведение меняет только тип времени компиляции, а вызов по-прежнему диспетчеризуется в `GoldAccount.describe()`, который вызывает сам себя.
- (c) Программа не скомпилируется, потому что `this` нельзя привести к типу суперкласса.
- (d) Программа бросит `ClassCastException`, потому что внутри собственного метода `GoldAccount` нельзя рассматривать как `Account`.

<details>
<summary>Ответ</summary>

- (a) ❌ JLS говорит прямо: квалифицированное имя или приведение к типу суперкласса не помогают обратиться к переопределённому методу; это делает только `super.describe()`.[^jls-8-4-8-1]
- (b) ✅ Вызов `((Account) this).describe()` — виртуальный вызов, целевой объект которого по-прежнему `GoldAccount`, поэтому динамический поиск снова находит `GoldAccount.describe()`.[^jls-15-12-4-4] Каждый вызов рекурсивно повторяется, пока не кончится стек; JDK 17 бросает `java.lang.StackOverflowError` в `Gold$GoldAccount.describe`.
- (c) ❌ Это восходящее приведение, оно разрешено всегда.[^jls-5-1-5]
- (d) ❌ Расширяющее преобразование ссылки никогда не бросает исключений во время выполнения.[^jls-5-1-5]

</details>

## `which-overrides-compile` Переопределяем источник курсов

```java
import java.io.FileNotFoundException;
import java.io.IOException;

class RateSource {
    protected Number rate(String pair) throws IOException {
        return 1;
    }
}
```

Подкласс `Sub extends RateSource` в том же файле (то есть с теми же импортами) объявляет один из методов ниже с аннотацией `@Override` и телом `return 2L;`. Какие объявления компилируются? Выберите все подходящие.

- (a) `public Long rate(String pair)`
- (b) `protected Number rate(String pair) throws FileNotFoundException`
- (c) `Number rate(String pair)`
- (d) `protected Number rate(String pair) throws Exception`
- (e) `protected Number rate(String pair) throws IllegalStateException`
- (f) `protected Object rate(String pair)`

<details>
<summary>Ответ</summary>

- (a) ✅ `public` даёт больше доступа, чем `protected`, `Long` — подтип `Number` (ковариантный тип возвращаемого значения), а переопределение может объявлять меньше проверяемых исключений.[^jls-8-4-8-3][^jls-8-4-5]
- (b) ✅ `FileNotFoundException` — подкласс `IOException`, поэтому его допускает `throws` переопределяемого метода.[^jls-8-4-8-3]
- (c) ❌ Доступ на уровне пакета слабее, чем `protected`; javac 17 сообщает `attempting to assign weaker access privileges; was protected`.[^jls-8-4-8-3]
- (d) ❌ `Exception` — проверяемое исключение, которое не является `IOException` или его подклассом; javac 17 сообщает `overridden method does not throw Exception`.[^jls-8-4-8-3]
- (e) ✅ `IllegalStateException` непроверяемое, а правило ограничивает только проверяемые исключения.[^jls-8-4-8-3][^jls-8-4-6]
- (f) ❌ `Object` не является подтипом `Number`, поэтому метод не подходит по типу возвращаемого значения; javac 17 сообщает `return type Object is not compatible with Number`.[^jls-8-4-5][^jls-8-4-8-3]

</details>

## `super-call-instruction` Байт-код super.describe()

`SavingsAccount.describe()` содержит вызов `super.describe()`. Какую инструкцию JVM генерирует для этого вызова javac 17? Введите имя инструкции.

<details>
<summary>Ответ</summary>

**Ответ:** `invokespecial`

У вызова через `super.` режим вызова `super`, и переопределение для него не применяется: вызывается метод суперкласса.[^jls-15-12-3][^jls-15-12-4-4] javac 17 компилирует его в `invokespecial`, которая вызывает метод суперкласса текущего класса напрямую, а не выбирает метод по классу объекта (`javap -c` показывает `invokespecial ... // Method Accounts$Account.describe:()Ljava/lang/String;`).[^jvms-invokespecial] Обычный вызов на том же объекте был бы `invokevirtual`.[^jvms-invokevirtual]

</details>

## `counting-set` Сколько добавлений посчитано?

```java
import java.util.HashSet;
import java.util.List;

public class Counting {
    static class CountingSet extends HashSet<String> {
        int added;

        @Override
        public boolean add(String id) {
            added++;
            return super.add(id);
        }
    }

    public static void main(String[] args) {
        CountingSet ids = new CountingSet();
        ids.addAll(List.of("T-1", "T-2", "T-2"));
        System.out.println(ids.added);
    }
}
```

Класс переопределяет только `add`, а программа вызывает только `addAll`. Какое число она напечатает?

<details>
<summary>Ответ</summary>

**Ответ:** `3`

`HashSet` наследует `addAll` от `AbstractCollection`,[^hashset-api] чья документированная реализация обходит коллекцию и добавляет каждый элемент через `add`.[^abstractcollection-addall] Каждый из трёх вызовов диспетчеризуется в переопределённый `add`, включая вызов для дубликата `"T-2"`, который множество повторно не сохраняет.[^jls-15-12-4-4] Счётчик зависит от того, как реализован `addAll` суперкласса: это проблема хрупкого базового класса в миниатюре.[^fbc]

</details>

## `explain-virtual-call` Как виртуальный вызов находит свой метод

Интервьюер спрашивает: «`Account a = new SavingsAccount(); a.monthlyFee();` Как Java решает, какой `monthlyFee` выполнится, — от исходного кода до JVM?» Ответьте так, как ответили бы на собеседовании.

<details>
<summary>Ответ</summary>

**Образец ответа:** Во время компиляции javac ищет `monthlyFee` в типе времени компиляции `Account`, выбирает сигнатуру метода (разрешение перегрузки) и режим вызова, здесь virtual.[^jls-15-12-3] Он генерирует `invokevirtual` с символьной ссылкой на `Account.monthlyFee`.[^jvms-invokevirtual] Во время выполнения JVM выбирает метод по классу фактического объекта: ищет переопределяющее объявление в `SavingsAccount`, затем в его суперклассах и вызывает первое найденное.[^jvms-5-4-6][^jls-15-12-4-4] `static`-методы, `private`-методы, вызовы через `super.` и доступ к полям этот поиск не используют.[^jls-15-12-4-4][^jls-15-11-1] HotSpot реализует поиск с помощью vtable каждого класса, где подкласс заменяет слоты переопределённых методов, а JIT-компилятор часто обходится без неё благодаря анализу иерархии классов и профилям типов.[^hotspot-vcalls][^hotspot-perf]

- [i1] javac выбирает сигнатуру по типу времени компиляции (здесь разрешается перегрузка)
- [i2] В байт-коде `invokevirtual` со ссылкой на `Account.monthlyFee`
- [i3] Во время выполнения метод выбирается по классу объекта с поиском вверх по суперклассам
- [i4] Статические и private-вызовы, вызовы через `super.` и доступ к полям так не диспетчеризуются
- [i5] HotSpot использует vtable, а JIT может девиртуализировать или встроить вызов

</details>

## `limit-npe` NullPointerException внутри BigDecimal

Новый тип перевода падает на каждом запросе:

```text
Exception in thread "main" java.lang.NullPointerException: Cannot read field "scale" because "val" is null
	at java.base/java.math.BigDecimal.compareTo(BigDecimal.java:3124)
	at com.bank.LimitedTransfer.validate(LimitedTransfer.java:15)
	at com.bank.Transfer.<init>(Transfer.java:10)
	at com.bank.LimitedTransfer.<init>(LimitedTransfer.java:9)
	at com.bank.LimitedTransfer.main(LimitedTransfer.java:19)
```

<!-- snippet -->
```java
public class LimitedTransfer extends Transfer {
    private final BigDecimal dailyLimit = new BigDecimal("10000.00");

    public LimitedTransfer(BigDecimal amount) {
        super(amount);
    }

    @Override
    protected void validate() {
        super.validate();
        if (amount.compareTo(dailyLimit) > 0) throw new IllegalArgumentException("over limit");
    }
}
```

Конструктор `Transfer` присваивает `amount`, а затем вызывает `validate()`. В чём причина?

- (a) Конструктор `Transfer` вызывает переопределяемый `validate()`, который выполняет `LimitedTransfer.validate()` раньше инициализаторов полей `LimitedTransfer`, поэтому `dailyLimit` ещё `null`.
- (b) Другой поток увидел объект `LimitedTransfer` до завершения его конструктора, поэтому прочитал `dailyLimit` до того, как запись стала видна.
- (c) JIT-компилятор переставил инициализатор `final`-поля `dailyLimit` после конструктора, что модель памяти разрешает для `final`-полей.
- (d) `amount` был `null`, потому что в запросе не было суммы.

<details>
<summary>Ответ</summary>

- (a) ✅ Конструктор суперкласса выполняется раньше инициализаторов переменных экземпляра подкласса, а вызов метода в нём, как обычно, диспетчеризуется в переопределение.[^jls-12-5] Трассировка стека показывает именно это: `LimitedTransfer.validate` вызван из `Transfer.<init>`, который вызван из `LimitedTransfer.<init>`. `compareTo(dailyLimit)` получил `null` — значение поля по умолчанию. Исправление: не вызывать переопределяемые методы из конструкторов (сделать `validate` `private` или `final` либо проверять в фабричном методе), как JEP 513 цитирует *Effective Java*.[^jep513]
- (b) ❌ Весь сбой происходит в одном потоке, внутри цепочки конструкторов из трассировки стека; другой поток здесь не участвует.[^jls-12-5]
- (c) ❌ Инициализатор поля не переставлен: по шагам создания объекта из JLS он просто ещё не выполнен, когда работает конструктор суперкласса.[^jls-12-5]
- (d) ❌ Верхний фрейм находится внутри `BigDecimal.compareTo`, вызванного из `LimitedTransfer.validate`, и сообщение называет его параметр `val`: `null` — это аргумент `dailyLimit`, а не получатель `amount`. `null`-получатель привёл бы к сбою на самом вызове, с подробным сообщением, называющим получателя (например, `because "this.amount" is null`).[^jep358]

</details>

## `final-after-upgrade` IncompatibleClassChangeError после обновления библиотеки

После того как версию библиотеки бухгалтерской книги подняли с 3.4 до 3.5, сервис перестал запускаться:

```text
java.lang.IncompatibleClassChangeError: class com.bank.AuditLedger overrides final method com.lib.Ledger.post(J)V
```

`AuditLedger` — ваш класс; он расширяет `com.lib.Ledger` и переопределяет `post(long)`. Он находится в модуле, который не пересобирали. Что произошло?

- (a) В 3.5 `Ledger.post(long)` объявлен `final`. `AuditLedger` скомпилирован против 3.4, и JVM отказывается загружать класс, который переопределяет `final`-метод суперкласса.
- (b) `AuditLedger` скомпилирован более новым javac, чем JVM, на которой он запускается, поэтому JVM не может прочитать его class-файл.
- (c) JIT-компилятор встроил `Ledger.post`, потому что он стал `final`, и до переопределения больше нельзя добраться.
- (d) В 3.5 `Ledger.post(long)` стал `private`, поэтому `AuditLedger` больше не может его переопределять.

<details>
<summary>Ответ</summary>

- (a) ✅ Если не-`final` метод экземпляра сделать `final`, это может сломать существующие двоичные файлы, которые его переопределяют: при их запуске возникает `IncompatibleClassChangeError`.[^jls-13-4-17] JVM проверяет это при выводе класса: если класс объявляет метод экземпляра, который может переопределить `final`-метод суперкласса, бросается `IncompatibleClassChangeError`.[^jvms-5-3-5] Перекомпиляция `AuditLedger` против 3.5 превращает это в ошибку компиляции (`overridden method is final`), и тогда вы решаете, перестать переопределять метод или остаться на 3.4.[^jls-8-4-3-3]
- (b) ❌ Class-файл, версию которого JVM не поддерживает, даёт `UnsupportedClassVersionError`, а не сообщение о `final`-методе.[^ucve-api]
- (c) ❌ Это ошибка связывания, которая бросается при загрузке класса, до выполнения любого его кода; JIT-компиляция не меняет того, какие методы что переопределяют.[^jvms-5-3-5][^jls-13-4-22]
- (d) ❌ `private`-метод нельзя переопределить, поэтому метод подкласса с той же сигнатурой был бы новым, не связанным методом; ничто не сообщило бы о нём как о переопределяющем `final`-метод.[^jls-8-4-8-3][^jvms-5-4-6]

</details>

## `sms-after-upgrade` Уведомления ниоткуда

У вашего `FxProcessor extends PaymentProcessor` (из платёжной библиотеки) уже много лет есть метод `public void notifyCustomer(String text)`; он отправляет SMS на FX-деск, и вызывал его только ваш собственный код. После обновления библиотеки, без изменений в вашем коде, FX-деск получает SMS на каждый обработанный платёж. В примечаниях к выпуску библиотеки сказано: «`process()` now calls the new extension point `protected void notifyCustomer(String text)`» («`process()` теперь вызывает новую точку расширения `protected void notifyCustomer(String text)`»). Чем это объясняется?

- (a) У вашего метода та же сигнатура, что и у нового метода суперкласса, поэтому он его переопределяет, и вызов из `process()` библиотеки диспетчеризуется в ваш метод.
- (b) Разрешение перегрузки теперь происходит во время выполнения и выбирает ваш `public`-метод как более доступную перегрузку.
- (c) Поскольку `FxProcessor` не перекомпилировали, JVM продолжает выполнять старый `process()` из предыдущей версии библиотеки, который вызывал ваш метод.
- (d) JVM считает любой метод без `@Override`, совпадающий с методом суперкласса, отдельным методом, поэтому библиотека вызывает и свой, и ваш.

<details>
<summary>Ответ</summary>

- (a) ✅ Добавление метода в класс не ломает существующие двоичные файлы,[^jls-13-4-12] но выбор метода для вызова из библиотеки начинается с класса объекта и находит ваш метод, который может переопределить новый: `public`-метод может переопределять `protected`-метод.[^jvms-5-4-6][^jls-8-4-8-3] Перекомпиляция даже не дала бы предупреждения. Проблема хрупкого базового класса: на вид допустимая новая версия базового класса повредила его расширение.[^fbc]
- (b) ❌ Перегрузки выбираются во время компиляции, а у обоих методов одна и та же сигнатура, так что это переопределение, а не перегрузка.[^jls-15-12-3][^jls-8-4-8-1]
- (c) ❌ Ваш класс ссылается на `process()` символьно; выполняется `process()` той версии библиотеки, которая находится в class path, то есть новой.[^jvms-invokevirtual]
- (d) ❌ `@Override` не меняет того, переопределяет ли метод; она лишь заставляет компилятор это проверить. Выполняется только выбранный метод.[^jls-9-6-4-4][^jvms-5-4-6]

</details>

## `jdbc-dedup` Повторные расчёты

Задание расчётов хранит `Set<Date>` (`HashSet`) обработанных времён бронирования и пропускает событие, если `seen.contains(eventTime)` равно `true`. Времена бронирования приходят из сервиса как `java.util.Date`; после недавнего изменения часть времён событий приходит из JDBC-запроса как значения `java.sql.Timestamp` для тех же моментов (целые миллисекунды, без дополнительных наносекунд). Никакой код не изменяет объекты `Date` после добавления. Теперь дубликаты обрабатываются дважды. В чём причина и как исправить?

- (a) `HashSet` сравнивает элементы по идентичности; используйте вместо него `TreeSet`.
- (b) `Timestamp.hashCode()` учитывает наносекунды, поэтому `Timestamp` попадает в другую корзину, чем равный ему `Date`; переопределите `hashCode` в подклассе.
- (c) `Timestamp.equals(Object)` возвращает `false` для любого объекта, который не является `Timestamp`, а `contains` вызывает `equals` своего аргумента; приводите оба вида значений к одному типу, например к `Instant` через `toInstant()`, перед сохранением и поиском.
- (d) `Date`, добавленный в `HashSet`, теряет миллисекунды; храните `getTime()` как `long`, чтобы их сохранить.

<details>
<summary>Ответ</summary>

- (a) ❌ `HashSet.contains(o)` определён через `Objects.equals(o, e)`, а не через идентичность.[^hashset-contains]
- (b) ❌ Документация `Timestamp` говорит, что его `hashCode` использует реализацию `Date` и не учитывает наносекунды.[^timestamp-api]
- (c) ✅ `Objects.equals(o, e)` вызывает `equals` своего первого аргумента, здесь `Timestamp`,[^objects-equals][^hashset-contains] а `Timestamp.equals(Object)` никогда не возвращает `true` для объекта, который не является `Timestamp`; документация называет его несимметричным относительно `Date.equals` и говорит, что это наследование означает наследование реализации, а не наследование типа.[^timestamp-api] И у `Timestamp`, и у `Date` есть `toInstant()`, поэтому преобразование обоих даёт значения одного типа.[^timestamp-api][^date-toinstant]
- (d) ❌ `Date` хранит значение с точностью до миллисекунды, и `Date.equals` сравнивает с точностью до миллисекунды.[^date-equals]

</details>

## `virtual-call-rules` Конвейер комиссий, который не встраивается

Сервис ценообразования пропускает каждый платёж через цикл `for (FeeRule rule : rules) total += rule.apply(payment);`. В продакшене через это место вызова проходят двенадцать разных подклассов `FeeRule` примерно в равных долях. Все двенадцать классов уже `final`. `-XX:+UnlockDiagnosticVMOptions -XX:+PrintInlining` показывает для этого места вызова: `com.bank.FeeRule::apply (0 bytes)   virtual call`. Какое утверждение верно?

- (a) Если сделать `FeeRule.apply` абстрактным, C2 сможет встроить вызов благодаря анализу иерархии классов.
- (b) «virtual call» означает, что метод выполняется в интерпретаторе и так и не был скомпилирован.
- (c) Если превратить `FeeRule` в интерфейс, вызов станет мономорфным.
- (d) C2 не встроил вызов: профиль места вызова показывает больше двух классов получателя и ни одного преобладающего, поэтому каждый вызов — диспетчеризация через vtable.

<details>
<summary>Ответ</summary>

- (a) ❌ Анализ иерархии классов может обращаться с вызовом как с прямым, только если это позволяет загруженная иерархия, например при единственной реализации; при двенадцати загруженных подклассах, переопределяющих `apply`, это невозможно.[^hotspot-perf]
- (b) ❌ Эту строку печатает C2, компилируя вызывающий метод: `virtual call` C2 печатает, когда генерирует виртуальный вызов вместо встраивания.[^c2-docall]
- (c) ❌ Мономорфный означает один класс получателя в месте вызова; интерфейс не уменьшает число классов с двенадцати, а мегаморфные интерфейсные вызовы используют заглушки itable.[^hotspot-perf][^hotspot-vcalls]
- (d) ✅ C2 использует профиль типов при одном классе получателя, двух (биморфное встраивание) или основном получателе не меньше 90%; иначе он генерирует виртуальный вызов,[^c2-docall][^c2-globals] а мегаморфные вызовы идут через заглушки vtable или itable.[^hotspot-perf] `final` у подклассов не помогает, потому что цель всё равно меняется от вызова к вызову; в примере `Fees` из урока подклассы `final`, и там тот же `virtual call`. Изменить это может только меньшее число классов получателя в этом месте вызова или другой дизайн; встраивание расширяет участок кода, который компилятор может оптимизировать, поэтому бенчмарк должен подтвердить, что изменение имеет значение.[^hotspot-perf]

</details>

[^jls-5-1-5]: [Java Language Specification, Java SE 21, §5.1.5 Widening Reference Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.5)
[^jls-5-1-6]: [Java Language Specification, Java SE 21, §5.1.6 Narrowing Reference Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.6)
[^jls-5-1-6-3]: [Java Language Specification, Java SE 21, §5.1.6.3 Narrowing Reference Conversions at Run Time](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.6.3)
[^jls-8-1-1-2]: [Java Language Specification, Java SE 21, §8.1.1.2 `sealed`, `non-sealed`, and `final` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.2)
[^jls-8-1-4]: [Java Language Specification, Java SE 21, §8.1.4 Superclasses and Subclasses](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.4)
[^jls-8-2]: [Java Language Specification, Java SE 21, §8.2 Class Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.2)
[^jls-8-3]: [Java Language Specification, Java SE 21, §8.3 Field Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.3)
[^jls-8-4-2]: [Java Language Specification, Java SE 21, §8.4.2 Method Signature](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.2)
[^jls-8-4-3-3]: [Java Language Specification, Java SE 21, §8.4.3.3 `final` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.3.3)
[^jls-8-4-5]: [Java Language Specification, Java SE 21, §8.4.5 Method Result](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.5)
[^jls-8-4-6]: [Java Language Specification, Java SE 21, §8.4.6 Method Throws](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.6)
[^jls-8-4-8-1]: [Java Language Specification, Java SE 21, §8.4.8.1 Overriding (by Instance Methods)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.1)
[^jls-8-4-8-2]: [Java Language Specification, Java SE 21, §8.4.8.2 Hiding (by Class Methods)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.2)
[^jls-8-4-8-3]: [Java Language Specification, Java SE 21, §8.4.8.3 Requirements in Overriding and Hiding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.3)
[^jls-8-4-9]: [Java Language Specification, Java SE 21, §8.4.9 Overloading](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.9)
[^jls-8-8-7]: [Java Language Specification, Java SE 21, §8.8.7 Constructor Body](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.7)
[^jls-8-8-9]: [Java Language Specification, Java SE 21, §8.8.9 Default Constructor](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.9)
[^jls-9-6-4-4]: [Java Language Specification, Java SE 21, §9.6.4.4 `@Override`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6.4.4)
[^jls-12-5]: [Java Language Specification, Java SE 21, §12.5 Creation of New Class Instances](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.5)
[^jls-13-4-12]: [Java Language Specification, Java SE 21, §13.4.12 Method and Constructor Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.12)
[^jls-13-4-17]: [Java Language Specification, Java SE 21, §13.4.17 `final` Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.17)
[^jls-13-4-22]: [Java Language Specification, Java SE 21, §13.4.22 Method and Constructor Body](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.22)
[^jls-15-11-1]: [Java Language Specification, Java SE 21, §15.11.1 Field Access Using a Primary](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.11.1)
[^jls-15-12-3]: [Java Language Specification, Java SE 21, §15.12.3 Compile-Time Step 3 (invocation mode)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.3)
[^jls-15-12-4-4]: [Java Language Specification, Java SE 21, §15.12.4.4 Locate Method to Invoke](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.4)
[^jls-15-16]: [Java Language Specification, Java SE 21, §15.16 Cast Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.16)
[^jls-15-20-2]: [Java Language Specification, Java SE 21, §15.20.2 The `instanceof` Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.20.2)
[^jvms-5-3-5]: [Java Virtual Machine Specification, Java SE 21, §5.3.5 Deriving a Class from a class File Representation](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.3.5)
[^jvms-5-4-6]: [Java Virtual Machine Specification, Java SE 21, §5.4.6 Method Selection](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.4.6)
[^jvms-invokevirtual]: [Java Virtual Machine Specification, Java SE 21, §6.5 `invokevirtual`](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.invokevirtual)
[^jvms-invokespecial]: [Java Virtual Machine Specification, Java SE 21, §6.5 `invokespecial`](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.invokespecial)
[^hashset-api]: [HashSet (Java SE 21 API): methods declared in class AbstractCollection](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html)
[^hashset-contains]: [HashSet.contains(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html#contains(java.lang.Object))
[^abstractcollection-addall]: [AbstractCollection.addAll(Collection) (Java SE 21 API): Implementation Requirements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/AbstractCollection.html#addAll(java.util.Collection))
[^objects-equals]: [Objects.equals(Object, Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#equals(java.lang.Object,java.lang.Object))
[^date-equals]: [Date.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Date.html#equals(java.lang.Object))
[^date-toinstant]: [Date.toInstant() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Date.html#toInstant())
[^timestamp-api]: [java.sql.Timestamp (Java SE 21 API): class description, `equals(Object)`, `toInstant()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/java/sql/Timestamp.html)
[^ucve-api]: [UnsupportedClassVersionError (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/UnsupportedClassVersionError.html)
[^jep358]: [JEP 358: Helpful NullPointerExceptions](https://openjdk.org/jeps/358)
[^jep513]: [JEP 513: Flexible Constructor Bodies (JDK 25), Motivation](https://openjdk.org/jeps/513)
[^hotspot-vcalls]: [OpenJDK HotSpot Wiki: VirtualCalls](https://wiki.openjdk.org/display/HotSpot/VirtualCalls)
[^hotspot-perf]: [OpenJDK HotSpot Wiki: Performance techniques used in the Hotspot JVM](https://wiki.openjdk.org/display/HotSpot/PerformanceTechniques)
[^c2-globals]: [OpenJDK jdk17u, `opto/c2_globals.hpp`: `UseBimorphicInlining`, `TypeProfileMajorReceiverPercent`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/opto/c2_globals.hpp)
[^c2-docall]: [OpenJDK jdk17u, `opto/doCall.cpp`: `Compile::call_generator`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/opto/doCall.cpp)
[^liskov-wing]: [Barbara Liskov and Jeannette Wing, A Behavioral Notion of Subtyping, ACM TOPLAS 16(6), 1994](https://www.cs.cmu.edu/~wing/publications/LiskovWing94.pdf)
[^fbc]: [Leonid Mikhajlov and Emil Sekerinski, A Study of the Fragile Base Class Problem, ECOOP 1998 (abstract)](https://experts.mcmaster.ca/scholarly-works/1406792)
