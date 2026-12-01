---
topic: java.oop.immutability
lang: ru
translation_of: questions.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-28
  checked_by: [verify-content]
---

# Вопросы: Неизменяемые объекты

> Ответьте на каждый вопрос, прежде чем открывать **Ответ**. Вопросы идут от junior- до senior-уровня, как и урок.

## `final-list-output` final-список и строка

Что выведет эта программа?

```java
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public class Main {
    public static void main(String[] args) {
        final List<String> tags = new ArrayList<>(List.of("fx"));
        String code = "usd";
        tags.add("card");
        code.toUpperCase(Locale.ROOT);
        String upper = code.toUpperCase(Locale.ROOT);
        System.out.println(tags);
        System.out.println(code + " " + upper);
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
[fx, card]
usd USD
```

`final` означает лишь, что `tags` всегда ссылается на один и тот же список; состояние этого списка по-прежнему можно изменять операциями над ним, поэтому `add` работает.[^jls-4-12-4] `String` нельзя изменить после создания, поэтому `toUpperCase` возвращает новую строку: результат первого вызова выброшен, и `code` по-прежнему ссылается на `"usd"`.[^string-class]

</details>

## `discarded-result-output` Результаты BigDecimal и LocalDate

Что выведет эта программа?

```java
import java.math.BigDecimal;
import java.time.LocalDate;

public class Main {
    public static void main(String[] args) {
        BigDecimal price = new BigDecimal("10.00");
        price.add(new BigDecimal("2.50"));
        System.out.println(price);
        LocalDate due = LocalDate.of(2026, 1, 31);
        due.plusDays(1);
        LocalDate next = due.plusDays(1);
        System.out.println(due + " " + next);
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
10.00
2026-01-31 2026-02-01
```

`BigDecimal` неизменяем, поэтому `add` возвращает новый объект, и результат первого вызова теряется.[^bigdecimal-class] `LocalDate` тоже неизменяем: `plusDays` возвращает копию с добавленными днями, а дата, на которую ссылается `due`, не меняется.[^localdate-class][^localdate-plusdays] Результат хранит только `next`.

</details>

## `which-are-immutable` Неизменяемые классы в JDK

Какие из этих классов JDK неизменяемы? Выберите все подходящие варианты.

- (a) `String`
- (b) `StringBuilder`
- (c) `BigDecimal`
- (d) `java.util.Date`
- (e) `java.time.LocalDate`
- (f) `ArrayList`

<details>
<summary>Ответ</summary>

- (a) ✅ Строки — константы: их значения нельзя изменить после создания.[^string-class]
- (b) ❌ `StringBuilder` документирован как «изменяемая последовательность символов»; он нужен для текста, который вы собираете шаг за шагом.[^stringbuilder]
- (c) ✅ `BigDecimal` документирован как «неизменяемые десятичные числа со знаком и произвольной точностью»; даже `setScale` возвращает новый объект. (Класс не `final`, поэтому коду, который не может доверять вызывающим, приходится помнить о подклассах.)[^bigdecimal-class][^bigdecimal-setscale][^sec-6-3]
- (d) ❌ `Date.setTime` меняет момент времени, который представляет объект `Date`, поэтому `Date` может измениться после создания.[^date-settime]
- (e) ✅ `LocalDate` неизменяем и потокобезопасен, как и все классы пакета `java.time`.[^localdate-class][^time-package]
- (f) ❌ `ArrayList` — реализация `List` на основе массива переменного размера, которая реализует все необязательные операции списка, такие как `add` и `remove`.[^arraylist]

</details>

## `explain-immutability` Что такое неизменяемый объект?

Интервьюер спрашивает: «Что такое неизменяемый объект и зачем делать класс неизменяемым?» Ответьте так, как ответили бы на собеседовании.

<details>
<summary>Ответ</summary>

**Образец ответа:** Неизменяемый объект — это объект, состояние которого не может измениться после того, как он создан.[^tut-immutable] Примеры — `String`, `BigDecimal` и `LocalDate`: методы, которые как будто их меняют, возвращают новые объекты.[^string-class][^bigdecimal-class][^localdate-plusdays] Это не то же самое, что `final`-переменная, которая всегда ссылается на один и тот же объект, хотя сам объект может меняться.[^jls-4-12-4] Неизменяемые объекты можно свободно разделять: никто не изменит их у вас за спиной, поэтому нет ошибок алиасинга,[^fowler-vo] они остаются корректными ключами map,[^map-mutable-keys] и их нельзя испортить взаимным влиянием потоков или увидеть в несогласованном состоянии, поэтому их безопасно разделять между потоками.[^tut-immutable]

- [i1] Состояние не может измениться после создания; «изменяющие» методы возвращают новые объекты
- [i2] `final`-переменная — не то же самое: она фиксирует ссылку, а не объект
- [i3] Безопасно разделять и иметь несколько ссылок, безопасно использовать как ключи map
- [i4] Безопасно разделять между потоками без синхронизации самого объекта

</details>

## `view-copy-output` Представление, две копии и изменяемый элемент

Что выведет эта программа?

```java
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<String> source = new ArrayList<>(List.of("a"));
        List<String> view = Collections.unmodifiableList(source);
        List<String> copy = List.copyOf(source);
        List<String> copyOfView = List.copyOf(view);
        source.add("b");
        System.out.println(view.size() + " " + copy.size() + " " + copyOfView.size());

        List<StringBuilder> notes = List.of(new StringBuilder("x"));
        notes.get(0).append("y");
        System.out.println(notes);
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
2 1 1
[xy]
```

`Collections.unmodifiableList` возвращает представление, операции запроса которого читают насквозь `source`, поэтому оно видит добавленный элемент.[^collections-unmodifiablelist] `List.copyOf` возвращает немодифицируемый список, в котором не отражаются последующие изменения коллекции, из которой он скопирован; это верно и для копии представления, снятой, когда в представлении был один элемент.[^list-copyof] У немодифицируемого списка всё равно могут быть изменяемые элементы, поэтому `StringBuilder` внутри `List.of` меняется.[^list-unmodifiable][^collection-unmodifiable]

</details>

## `fix-leaky-constructor` Какое изменение делает класс неизменяемым?

<!-- snippet -->
```java
public final class CardLimits {
    private final List<Long> dailyLimits;

    public CardLimits(List<Long> dailyLimits) {
        this.dailyLimits = dailyLimits;
    }

    public List<Long> dailyLimits() {
        return Collections.unmodifiableList(dailyLimits);
    }
}
```

Тест показывает, что вызывающий код, который меняет `ArrayList`, переданный в конструктор, меняет и лимиты объекта `CardLimits`. Какое одно изменение делает `CardLimits` неизменяемым?

- (a) В геттере возвращать `new ArrayList<>(dailyLimits)` вместо представления
- (b) В конструкторе присваивать полю `List.copyOf(dailyLimits)`
- (c) В конструкторе присваивать полю `Collections.unmodifiableList(dailyLimits)`
- (d) Объявить параметр конструктора `final`

<details>
<summary>Ответ</summary>

- (a) ❌ Копирование на выходе не помогает: поле по-прежнему — список вызывающего кода, который тот продолжает менять. Правило из учебника — никогда не хранить ссылки на внешние изменяемые объекты, переданные в конструктор.[^tut-strategy]
- (b) ✅ `List.copyOf` сохраняет немодифицируемую копию, в которой не отражаются последующие изменения списка вызывающего кода. Элементы `Long` неизменяемы, поэтому копии достаточно, а существующий геттер теперь оборачивает список, который никто не может изменить. Меняется одно поведение: список с элементом `null` теперь отклоняется с `NullPointerException`.[^list-copyof][^collection-views]
- (c) ❌ Представление читает насквозь свой исходный список, поэтому изменения вызывающего кода по-прежнему видны через него.[^collections-unmodifiablelist][^collection-views]
- (d) ❌ `final`-параметр нельзя переприсвоить внутри конструктора, но список, на который он ссылается, по-прежнему может меняться.[^jls-4-12-4]

</details>

## `record-list-output` Record с компонентом-списком

Что выведет эта программа?

```java
import java.util.ArrayList;
import java.util.List;

public class Main {
    record Basket(String id, List<String> items) {}

    public static void main(String[] args) {
        List<String> items = new ArrayList<>(List.of("x"));
        Basket first = new Basket("b1", items);
        Basket second = new Basket("b1", new ArrayList<>(items));
        System.out.println(first.equals(second));
        items.add("y");
        System.out.println(first.items() + " " + first.equals(second));
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
true
[x, y] false
```

Record неизменяем поверхностно: его поля-компоненты `final`, но `first` хранит тот самый список, который вызывающий код продолжает менять.[^record-class][^jls-8-10-3] `equals` у record сравнивает компонент `List` через `List.equals`, поэтому две корзины, которые были равны, перестают быть равными, когда один из списков меняется.[^jls-8-10-3] Компактный конструктор с `items = List.copyOf(items);` предотвратил бы оба эффекта.[^jls-8-10-4-2][^list-copyof]

</details>

## `copy-then-validate` Сначала копировать или сначала проверять?

Конструктор сохраняет список сумм переводов и должен отклонять любую сумму выше лимита. Коллега пишет его так:

<!-- snippet -->
```java
TransferBatch(List<BigDecimal> amounts) {
    for (BigDecimal a : amounts) {
        if (a.compareTo(LIMIT) > 0) throw new IllegalArgumentException("over limit");
    }
    this.amounts = List.copyOf(amounts);
}
```

Что в нём не так, если что-то не так?

- (a) Ничего: поле хранит немодифицируемую копию, поэтому порядок проверки и копирования не важен
- (b) Проверка выполняется над списком вызывающего кода, который может измениться между проверкой и копированием; сначала скопируйте, потом проверьте копию
- (c) `List.copyOf` нужно вызвать до цикла, потому что это единственный способ отклонить суммы `null`
- (d) Конструктор должен ещё раз проверить список вызывающего кода после копирования, чтобы проверка выполнялась над обоими списками

<details>
<summary>Ответ</summary>

- (a) ❌ Копия немодифицируема, но сделана после проверки, из списка, который всё ещё контролирует вызывающий код. То, что проверили, не обязательно совпадает с тем, что сохранили.[^sec-6-3]
- (b) ✅ Изменяемые входные данные могут измениться во время вызова конструктора, что допускает несогласованность time-of-check, time-of-use; рекомендации требуют проверять входные данные после любого защитного копирования.[^sec-6-3][^sec-5-1]
- (c) ❌ `List.copyOf` действительно отклоняет элементы `null` с `NullPointerException`, но порядок важен не поэтому, а явная проверка тоже могла бы отклонить `null`.[^list-copyof]
- (d) ❌ Повторная проверка списка вызывающего кода ничего не доказывает о копии: вызывающий код может изменить свой список между копированием и второй проверкой или между первой проверкой и копированием. Проверять безопасно только саму копию.[^sec-6-3]

</details>

## `when-cache-hash` Когда можно кэшировать hashCode?

Класс вычисляет свой хеш-код при первом вызове `hashCode()` и сохраняет его в поле `private int hash`, как это делает `String`. В каком из этих классов это корректно?

- (a) В классе, поля которого, используемые `equals` и `hashCode`, являются `final` и ссылаются на неизменяемые объекты
- (b) В классе, поля которого `private` и читаются только через геттеры, с методом `rename`, который меняет одно из них
- (c) В классе, поля которого можно менять, но поле кэша `hash` объявлено `volatile`
- (d) В классе, объявленном `final`, у полей которого есть публичные сеттеры

<details>
<summary>Ответ</summary>

- (a) ✅ Значения, от которых зависит кэшированный хеш-код, никогда не могут измениться, поэтому кэшированное значение остаётся равным тому, что вычислила бы формула сейчас. `String` кэширует свой хеш-код при том же условии: вычисление выводится из неизменяемого состояния.[^string-hash-source]
- (b) ❌ После `rename` метод `equals` использует новое значение, а `hashCode` возвращает кэшированное старое, поэтому у равных объектов могут быть разные хеш-коды, что нарушает контракт `hashCode`.[^object-hashcode]
- (c) ❌ `volatile` делает записи в кэш видимыми другим потокам, но после изменения поля кэшированное значение всё равно устаревшее.[^concurrent-memory][^object-hashcode]
- (d) ❌ `final` у класса только запрещает подклассы; сеттеры по-прежнему меняют поля, из которых вычислен хеш-код.[^jls-8-1-1-2][^object-hashcode]

</details>

## `copyof-null` Какое исключение?

Что бросает `List.copyOf(Arrays.asList("EUR", null))`? Укажите простое имя класса исключения.

<details>
<summary>Ответ</summary>

**Ответ:** `NullPointerException`

`List.copyOf` требует коллекцию без элементов `null` и бросает `NullPointerException`, если они в ней есть; `List.of` ведёт себя так же.[^list-copyof][^list-unmodifiable] `Collections.unmodifiableList` принял бы такой список, потому что он его только оборачивает.[^collections-unmodifiablelist]

</details>

## `design-immutable-class` Сделайте этот класс неизменяемым

Интервьюер показывает этот класс и просит: «Сделайте его неизменяемым. Расскажите о каждом изменении и о том, зачем оно».

<!-- snippet -->
```java
public class PaymentOrder {
    public String iban;
    public BigDecimal amount;
    public List<String> approvers;
    public Date createdAt;

    public PaymentOrder(String iban, BigDecimal amount, List<String> approvers, Date createdAt) {
        this.iban = iban;
        this.amount = amount;
        this.approvers = approvers;
        this.createdAt = createdAt;
    }

    public void setAmount(BigDecimal amount) { this.amount = amount; }
}
```

<details>
<summary>Ответ</summary>

**Образец ответа:** Сделайте класс `final` (или дайте ему приватный конструктор и статические фабрики), чтобы ни один подкласс не мог переопределить методы или добавить состояние.[^tut-strategy][^sec-6-1] Сделайте каждое поле `private final`, добавьте геттеры и замените `setAmount` методом with, например `withAmount`, который возвращает новый `PaymentOrder`.[^tut-strategy][^time-package] Полям `String` и `BigDecimal` копии не нужны, потому что эти объекты неизменяемы.[^string-class][^bigdecimal-class] Скопируйте список согласующих через `List.copyOf` в конструкторе; копия немодифицируема, поэтому геттер может её возвращать.[^list-copyof][^list-unmodifiable] `Date` изменяем: храните вместо него `Instant` или копируйте `Date` в конструкторе и в геттере.[^date-settime][^instant-class][^sec-6-2][^sec-6-3] Проверяйте данные после копирования и не давайте `this` утечь из конструктора.[^sec-5-1][^jls-17-5]

- [i1] `final`-класс (или приватный конструктор и фабрики), поля `private final`
- [i2] Никаких сеттеров: метод with, который возвращает новый объект
- [i3] Скопировать список в конструкторе (`List.copyOf`) и возвращать немодифицируемый список, а не список вызывающего кода
- [i4] Заменить `Date` на `Instant` или копировать `Date` на входе и на выходе
- [i5] Проверять после копирования; никакой утечки `this` из конструктора

</details>

## `final-field-race` Что гарантированно увидит читатель?

<!-- snippet -->
```java
class Quote {
    final BigDecimal bid;
    BigDecimal ask;                       // not final
    Quote(BigDecimal bid, BigDecimal ask) { this.bid = bid; this.ask = ask; }
}

static Quote last;                        // not volatile, no locks

// thread A: last = new Quote(new BigDecimal("1.0840"), new BigDecimal("1.0842"));
// thread B: Quote q = last; if (q != null) price(q.bid, q.ask);
```

Поток B читает `last` и видит новый объект `Quote`. Что, согласно спецификации языка Java, гарантированно увидит поток B?

- (a) `bid` — это `BigDecimal` со значением 1.0840; `ask` может всё ещё быть `null`
- (b) оба значения, потому что конструктор завершился до присваивания `last`
- (c) ни одно из значений, потому что без `volatile` ни одно поле объекта не гарантировано
- (d) оба значения, потому что `BigDecimal` неизменяем

<details>
<summary>Ответ</summary>

- (a) ✅ Потоку, который видит ссылку на объект только после завершения его конструктора, гарантированно видны правильно инициализированные значения его `final`-полей, а также состояние объектов, на которые они ссылаются, на тот момент; пример в JLS показывает, что не-`final` поле всё ещё может быть видно со значением по умолчанию.[^jls-17-5]
- (b) ❌ Порядок программы в потоке A не создаёт связи happens-before с потоком B; именно поэтому в примере JLS сказано, что не-`final` поле «может показать 0».[^jls-17-5][^concurrent-memory]
- (c) ❌ Гарантия для `final`-полей действует, даже когда ссылка передаётся между потоками через гонку данных.[^jls-17-5]
- (d) ❌ То, что `BigDecimal` неизменяем, ничего не говорит о поле `ask` класса `Quote`, которое не `final`; объект `Quote` не неизменяем.[^jls-17-5][^tut-strategy]

</details>

## `escaping-this` Поле null в «неизменяемом» объекте

В сервисе комиссий есть этот класс. Потоки расчёта цен перебирают `ALL` без блокировок. Примерно раз в день поток расчёта бросает `NullPointerException`, потому что `currency` равно `null` у `FeeSchedule`, найденного в `ALL`.

<!-- snippet -->
```java
public final class FeeSchedule {
    static final List<FeeSchedule> ALL = new ArrayList<>();
    private final Currency currency;
    private final BigDecimal rate;

    public FeeSchedule(Currency currency, BigDecimal rate) {
        this.currency = currency;
        this.rate = rate;
        ALL.add(this);                       // the last statement
    }
}
```

В чём причина?

- (a) `this` публикуется до завершения конструктора, поэтому гарантия для `final`-полей не распространяется на потоки, которые находят объект в `ALL`, хотя поля были присвоены раньше
- (b) `final`-поля гарантированы только для объектов, опубликованных через `volatile`-поле
- (c) `BigDecimal` — не `final`-класс, поэтому на поля `FeeSchedule` правила для `final`-полей не распространяются
- (d) JIT всегда переносит записи `final`-полей на момент после возврата из конструктора

<details>
<summary>Ответ</summary>

- (a) ✅ Модель использования `final`-полей: задавать их в конструкторе и не записывать ссылку на создаваемый объект туда, где другой поток может увидеть её до завершения конструктора; гарантия действует только для потоков, которые видят ссылку после того, как объект полностью инициализирован.[^jls-17-5] Мэнсон и Гётц называют регистрацию `this` из конструктора неправильным конструированием.[^jsr133-faq] Вместо этого публикуйте объект из статической фабрики после создания, через потокобезопасную коллекцию.[^concurrent-memory] Это исправляет и вторую ошибку: `ALL` — обычный `ArrayList`, который изменяют, пока другие потоки его перебирают, а `ArrayList` не синхронизирован.[^arraylist]
- (b) ❌ Гарантия действует, даже когда ссылка передаётся через гонку данных, при условии что объект сначала был полностью создан.[^jls-17-5]
- (c) ❌ Гарантия касается `final`-полей `FeeSchedule`, каков бы ни был их тип; к тому же `null` виден в поле `currency` типа `Currency`.[^jls-17-5]
- (d) ❌ JLS описывает это не так: она говорит, что гарантированно увидит читатель, когда соблюдается модель использования, а здесь она не соблюдается, поэтому читатель может увидеть значение по умолчанию.[^jls-17-5]

</details>

## `ledger-date-leak` Время проводки, которое сдвинулось

Сверка обнаружила, что время проведения некоторых проводок изменилось уже после проведения. Класс проводки:

<!-- snippet -->
```java
public final class LedgerEntry {
    private final String id;
    private final Date bookedAt;

    public LedgerEntry(String id, Date bookedAt) { this.id = id; this.bookedAt = bookedAt; }
    public Date bookedAt() { return bookedAt; }
}
```

Задача формирования отчёта вызывает `entry.bookedAt().setTime(...)`, чтобы округлить время до часа. Какое изменение делает `LedgerEntry` неизменяемым?

- (a) Возвращать из геттера `(Date) bookedAt.clone()`
- (b) Хранить `Instant` вместо `Date` (или копировать `Date` в конструкторе и в геттере)
- (c) Сделать метод задачи отчёта `synchronized`
- (d) Обернуть `Date` в конструкторе через `Collections.unmodifiableCollection(List.of(bookedAt))`

<details>
<summary>Ответ</summary>

- (a) ❌ Это останавливает задачу отчёта, но конструктор по-прежнему хранит `Date` вызывающего кода, который тот может изменить; рекомендации требуют копировать и изменяемые входные, и выходные значения.[^sec-6-2][^sec-6-3]
- (b) ✅ `Instant` неизменяем и потокобезопасен, поэтому ничего копировать не нужно. Если тип должен остаться `Date`, копируйте его на входе и на выходе; недоверенные входные данные копируйте через `new Date(date.getTime())`, потому что `clone` можно переопределить.[^instant-class][^sec-6-2][^sec-6-3]
- (c) ❌ Блокировка упорядочивает вызовы, но не останавливает их: `setTime` по-прежнему меняет `Date` проводки.[^date-settime]
- (d) ❌ Немодифицируемая коллекция не делает свои элементы неизменяемыми; `Date` внутри по-прежнему можно изменить через `setTime`.[^collection-unmodifiable][^date-settime]

</details>

## `when-immutability-costs` Снимок или изменяемое состояние?

У торгового сервиса две части:

1. Таблица валютных курсов: 200 курсов, поток фида заменяет её раз в секунду, читают её 64 потока запросов. Запрос должен использовать курсы, которые все пришли из одного обновления.
2. Книга заявок: миллион заявок, которые один поток сопоставления (matching) меняет 50 000 раз в секунду. Другим потокам раз в минуту нужна копия книги для отчёта.

Какой дизайн подходит обеим частям?

- (a) Обе части как неизменяемые снимки: каждое обновление создаёт новую копию всей таблицы или книги через `Map.copyOf` и публикует её через `volatile`-поле
- (b) Таблица курсов как неизменяемый снимок за `volatile`-полем; книга заявок как изменяемая структура, которую использует только поток сопоставления и которая раз в минуту отдаёт копию
- (c) Таблица курсов как `ConcurrentHashMap`, обновляемая по одному курсу; книга заявок как неизменяемый снимок на каждое обновление
- (d) Обе части как обычные `HashMap` без синхронизации, потому что у каждой части только один поток-писатель

<details>
<summary>Ответ</summary>

- (a) ❌ Правильно для таблицы курсов, но `Map.copyOf` от меняющейся map строит новую немодифицируемую map со всеми её записями, в которой не отражаются последующие изменения: миллион записей, копируемых 50 000 раз в секунду, — затраты, которые не нужны ни одному читателю, ведь читателям копия нужна раз в минуту.[^map-copyof]
- (b) ✅ Таблица курсов маленькая и часто читается: одно чтение `volatile` даёт согласованный снимок, а `final`-поля каждого нового снимка видны правильно.[^jls-17-5][^concurrent-memory] Книга заявок остаётся изменяемой, но её трогает только один поток, поэтому ей не нужна синхронизация; копию, которую она отдаёт раз в минуту, нужно публиковать безопасно, например через конкурентную коллекцию или `Future`.[^concurrent-memory]
- (c) ❌ Обновление курсов по одному позволяет читателю увидеть часть курсов из нового обновления, а часть из старого, что запрещено требованием; а полная копия на каждое изменение книги заявок имеет цену, описанную в (a).[^tut-syncrgb][^map-copyof]
- (d) ❌ Одного писателя недостаточно: запись гарантированно видна другому потоку, только если она происходит-до чтения, а `HashMap`, который один поток структурно изменяет, пока другие к нему обращаются, нужно синхронизировать извне.[^concurrent-memory][^hashmap-api]

</details>

## `design-money` Спроектируйте тип Money

Интервьюер спрашивает: «Спроектируйте тип `Money` для платёжного сервиса. Как выглядит класс и почему?» Ответьте так, как ответили бы на собеседовании.

<details>
<summary>Ответ</summary>

**Образец ответа:** `Money` — объект-значение, поэтому он должен быть неизменяемым.[^fowler-vo] `final`-класс с приватным конструктором и статической фабрикой `of(amount, currencyCode)`, который хранит сумму `BigDecimal` и `Currency`, оба в полях `private final`; `BigDecimal` неизменяем, а для каждой валюты существует один экземпляр `Currency`.[^tut-strategy][^bigdecimal-class][^currency-class] Фабрика нормализует сумму до числа знаков дробной части валюты через `setScale(currency.getDefaultFractionDigits())`, который бросает `ArithmeticException` вместо молчаливого округления.[^currency-class][^bigdecimal-setscale-int] Операции, такие как `plus`, проверяют, что валюты совпадают, и возвращают новый `Money`.[^tut-strategy] `equals` и `hashCode` используют сумму и валюту; поскольку масштаб нормализован, `BigDecimal.equals`, который сравнивает и масштаб, даёт ожидаемый ответ.[^bigdecimal-equals] Результат можно разделять между потоками и использовать как ключ map.[^jls-17-5][^map-mutable-keys]

- [i1] `final`-класс (или приватный конструктор и фабрика), поля `private final` типа `BigDecimal` и `Currency`
- [i2] Масштаб нормализуется до числа знаков дробной части валюты, а потерянные цифры отклоняются, а не молча округляются
- [i3] Операции возвращают новые объекты и проверяют, что валюты совпадают
- [i4] `equals` и `hashCode` по сумме и валюте, корректные благодаря нормализованному масштабу
- [i5] Безопасно разделять между потоками и использовать как ключ map

</details>

## `publish-snapshot` Как сделать новый снимок видимым

Сервис конфигурации строит новую неизменяемую `RoutingTable` (все поля `final`, `this` никогда не утекает) и хочет, чтобы её использовали потоки запросов. Какие из этих способов гарантируют, что код, получающий таблицу через описанный механизм, видит новую ссылку и полностью построенную таблицу? Выберите все подходящие варианты.

- (a) Писатель сохраняет её в `volatile`-поле, а потоки запросов читают это поле
- (b) Писатель кладёт её в `ConcurrentHashMap`, а потоки запросов получают её из map
- (c) Писатель сохраняет её в обычное `static`-поле; потоки запросов читают поле, потому что `final`-поля делают ссылку видимой
- (d) Писатель сохраняет её в обычное поле внутри блока `synchronized`; потоки запросов читают поле без блокировки
- (e) Писатель передаёт задачи, которые используют таблицу, в `ExecutorService`; задачи выполняются в потоках исполнителя

<details>
<summary>Ответ</summary>

- (a) ✅ Запись в `volatile`-поле происходит-до каждого последующего чтения этого поля.[^concurrent-memory]
- (b) ✅ Действия в потоке до помещения объекта в конкурентную коллекцию происходят-до действий после доступа к нему из коллекции в другом потоке.[^concurrent-memory]
- (c) ❌ `final`-поля гарантируют то, что поток видит, когда ссылка у него уже есть: читатель, который увидел новую таблицу, видит её полностью построенной. Но они не гарантируют, что он вообще увидит новую ссылку; для этого обычно всё равно нужна синхронизация.[^jsr133-faq][^jls-17-5]
- (d) ❌ Монитор создаёт связь happens-before только между освобождением и последующим захватом того же монитора; читатель, который не захватывает блокировку, связи не получает, поэтому, как и в (c), ничто не гарантирует, что он увидит новую ссылку.[^concurrent-memory][^jsr133-faq]
- (e) ✅ Действия в потоке до передачи задачи в `Executor` происходят-до начала выполнения задачи.[^concurrent-memory]

</details>

[^jls-4-12-4]: [Java Language Specification, Java SE 21, §4.12.4 `final` Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4)
[^jls-8-1-1-2]: [Java Language Specification, Java SE 21, §8.1.1.2 `sealed`, `non-sealed`, and `final` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.2)
[^jls-8-10-3]: [Java Language Specification, Java SE 21, §8.10.3 Record Members (component fields, accessor methods, `equals`)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.3)
[^jls-8-10-4-2]: [Java Language Specification, Java SE 21, §8.10.4.2 Compact Canonical Constructors](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.4.2)
[^jls-17-5]: [Java Language Specification, Java SE 21, §17.5 `final` Field Semantics](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.5)
[^tut-immutable]: [The Java Tutorials: Immutable Objects (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/concurrency/immutable.html)
[^tut-strategy]: [The Java Tutorials: A Strategy for Defining Immutable Objects (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/concurrency/imstrat.html)
[^tut-syncrgb]: [The Java Tutorials: A Synchronized Class Example (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/concurrency/syncrgb.html)
[^sec-5-1]: [Secure Coding Guidelines for Java SE, Guideline 5-1 / INPUT-1: Validate inputs](https://www.oracle.com/java/technologies/javase/seccodeguide.html#5)
[^sec-6-1]: [Secure Coding Guidelines for Java SE, Guideline 6-1 / MUTABLE-1: Prefer immutability for value types](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6)
[^sec-6-2]: [Secure Coding Guidelines for Java SE, Guideline 6-2 / MUTABLE-2: Create copies of mutable output values](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6)
[^sec-6-3]: [Secure Coding Guidelines for Java SE, Guideline 6-3 / MUTABLE-3: Create safe copies of mutable and subclassable input values](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6)
[^string-class]: [String (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html)
[^stringbuilder]: [StringBuilder (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StringBuilder.html)
[^record-class]: [Record (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html)
[^object-hashcode]: [Object.hashCode() (Java SE 21 API): the general contract](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#hashCode())
[^arraylist]: [ArrayList (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html)
[^collection-unmodifiable]: [Collection (Java SE 21 API): Unmodifiable Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#unmodifiable)
[^collection-views]: [Collection (Java SE 21 API): Unmodifiable View Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#unmodview)
[^collections-unmodifiablelist]: [Collections.unmodifiableList(List) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#unmodifiableList(java.util.List))
[^list-unmodifiable]: [List (Java SE 21 API): Unmodifiable Lists](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#unmodifiable)
[^list-copyof]: [List.copyOf(Collection) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#copyOf(java.util.Collection))
[^map-mutable-keys]: [Map (Java SE 21 API): class description (mutable objects as keys)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html)
[^bigdecimal-class]: [BigDecimal (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html)
[^bigdecimal-setscale]: [BigDecimal.setScale(int, RoundingMode) (Java SE 21 API): API Note](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#setScale(int,java.math.RoundingMode))
[^bigdecimal-setscale-int]: [BigDecimal.setScale(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#setScale(int))
[^bigdecimal-equals]: [BigDecimal.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#equals(java.lang.Object))
[^currency-class]: [Currency (Java SE 21 API): class description and getDefaultFractionDigits()](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Currency.html)
[^date-settime]: [Date.setTime(long) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Date.html#setTime(long))
[^time-package]: [java.time package summary (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/package-summary.html)
[^localdate-class]: [LocalDate (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/LocalDate.html)
[^localdate-plusdays]: [LocalDate.plusDays(long) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/LocalDate.html#plusDays(long))
[^instant-class]: [Instant (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/Instant.html)
[^concurrent-memory]: [java.util.concurrent (Java SE 21 API): Memory Consistency Properties](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html#MemoryVisibility)
[^string-hash-source]: [OpenJDK jdk17u, `java/lang/String.java`: `hashCode()` and its comment](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/String.java)
[^map-copyof]: [Map.copyOf(Map) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#copyOf(java.util.Map))
[^hashmap-api]: [HashMap (Java SE 21 API): class description (concurrent access must be synchronized externally)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)
[^jsr133-faq]: [Jeremy Manson and Brian Goetz, JSR 133 (Java Memory Model) FAQ (2004): "How do final fields work under the new JMM?"](https://www.cs.umd.edu/~pugh/java/memoryModel/jsr-133-faq.html#finalRight)
[^fowler-vo]: [Martin Fowler, ValueObject (bliki)](https://martinfowler.com/bliki/ValueObject.html)
