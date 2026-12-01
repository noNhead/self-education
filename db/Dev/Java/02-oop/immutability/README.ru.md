---
id: java.oop.immutability
lang: ru
title: "Неизменяемые объекты"
outcomes:
  junior:
    - "Объяснять, что такое неизменяемый объект и чем он отличается от final-переменной"
    - "Правильно использовать неизменяемые типы JDK, такие как String, BigDecimal и LocalDate, сохраняя результат каждой операции"
  middle:
    - "Проектировать неизменяемый класс: без сеттеров, с private final полями, без подклассов, с защитными копиями на входе и на выходе"
    - "Выбирать между немодифицируемым представлением, немодифицируемой копией и List.of и делать неизменяемым record со списком в компоненте"
  senior:
    - "Объяснять, почему неизменяемые объекты безопасно разделять между потоками (JLS 17.5) и что всё ещё требуется для их публикации"
    - "Проектировать объекты-значения, такие как Money и проводки, находить утечки изменяемости и взвешивать стоимость выделения памяти и копирования"
translation_of: README.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-28
  checked_by: [verify-content]
---

# Неизменяемые объекты

> **Почему это важно:** неизменяемые объекты можно разделять, кэшировать, использовать как ключи map и передавать между потоками, и никто не изменит их у вас за спиной. Junior использует `String`, `BigDecimal` и `LocalDate`, не теряя результатов. Middle проектирует неизменяемые классы и отличает представление только для чтения от копии. Senior объясняет гарантию потокобезопасности из спецификации языка Java и строит типы для денег и проводок, которые не могут незаметно измениться.

## TL;DR

- Объект неизменяем (immutable), если его состояние не может измениться после того, как он создан. `String`, `BigDecimal` и классы `java.time` неизменяемы: их «изменяющие» методы возвращают новые объекты.[^tut-immutable][^string-class][^bigdecimal-class][^time-package]
- `final` у переменной или поля фиксирует ссылку, а не объект: объект, на который она ссылается, по-прежнему может меняться.[^jls-4-12-4]
- Рецепт: никаких сеттеров, все поля `private final`, никакого переопределения (`final`-класс или приватный конструктор с фабричными методами) и никаких общих ссылок на изменяемые объекты: копируйте их на входе и на выходе.[^tut-strategy][^sec-6-1]
- `Collections.unmodifiableList` — это **представление (view)** только для чтения, в котором по-прежнему видны изменения исходного списка; `List.copyOf` и `List.of` создают **немодифицируемые списки**, которые не меняются. Ни то ни другое не делает неизменяемыми изменяемые элементы.[^collection-views][^list-unmodifiable][^list-copyof]
- Record неизменяем лишь **поверхностно**: компонент типа `List` — это всё тот же список вызывающего кода, если компактный конструктор его не копирует.[^record-class][^jls-8-10-4-2]
- Потокобезопасность неизменяемым объектам дают `final`-поля: поток, который видит ссылку только после завершения конструктора, видит правильные значения final-полей, даже через гонку данных, при условии что `this` не утёк из конструктора.[^jls-17-5]

## Junior: что значит «неизменяемый»

### Объект, который никогда не меняется

Объект **неизменяем**, если его состояние не может измениться после того, как он создан.[^tut-immutable] Вы пользуетесь таким объектом с первой программы: документация `String` говорит, что строки — константы и их значения нельзя изменить после создания.[^string-class] Метод, который как будто меняет строку, например `toUpperCase`, возвращает новую строку; [урок о строках](../../01-basics/strings/) показал ошибку, когда этот результат выбрасывают.

То же верно для других типов JDK, которые вы используете для денег и времени:

- `BigDecimal` описан как «неизменяемые десятичные числа со знаком и произвольной точностью».[^bigdecimal-class] Даже `setScale` ничего не устанавливает: его документация отмечает, что поскольку объекты `BigDecimal` неизменяемы, метод возвращает объект с новым масштабом, а не изменяет исходный.[^bigdecimal-setscale]
- Все классы пакета `java.time`, такие как `LocalDate` и `Instant`, неизменяемы и потокобезопасны.[^time-package] `plusDays` возвращает копию даты с добавленными днями.[^localdate-plusdays]

### final-переменная и неизменяемый объект

`final` и «неизменяемый» — разные вещи. `final`-переменная после присваивания всегда хранит одно и то же значение. Если это значение — ссылка, переменная всегда ссылается на один и тот же объект, но состояние объекта по-прежнему может изменяться операциями над ним.[^jls-4-12-4] [Урок о переменных](../../01-basics/variables-and-types/) и [урок о классах](../classes-and-objects/) показали это для `final`-переменных и полей; эта программа ставит обе идеи рядом:

```java title="FinalIsNotImmutable.java"
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public class FinalIsNotImmutable {
    public static void main(String[] args) {
        final List<String> approvers = new ArrayList<>();
        approvers.add("ann");                  // the object changes; the reference does not
        System.out.println(approvers);
        // approvers = new ArrayList<>();      // compile-time error: approvers is final

        String currency = "eur";
        String upper = currency.toUpperCase(Locale.ROOT); // a new String; the old one is unchanged
        System.out.println(currency + " " + upper);

        BigDecimal balance = new BigDecimal("100.00");
        balance.add(new BigDecimal("5.00"));   // result thrown away
        System.out.println(balance);
        balance = balance.add(new BigDecimal("5.00"));
        System.out.println(balance);
    }
}
```

Вывод:

```text
[ann]
eur EUR
100.00
105.00
```

`final`-список изменился, потому что `ArrayList` изменяем. Не-`final` переменной `balance` присвоили новый `BigDecimal`, но ни один объект `BigDecimal` не изменился. Неизменяемость — свойство **объекта**; `final` — свойство **переменной**.[^jls-4-12-4]

### Почему это важно

Две ссылки на один изменяемый объект — ловушка. Мартин Фаулер называет это **ошибкой алиасинга (aliasing bug)**: вы меняете дату в одном месте, и это имеет последствия, которых вы не ожидали. Его правило, чтобы её избежать: объекты-значения должны быть неизменяемыми; чтобы изменить значение, создайте новый объект.[^fowler-vo] `java.util.Date` изменяем (`setTime` меняет момент времени, который представляет объект), а `LocalDate` — нет:[^date-settime][^localdate-class]

```java title="Aliasing.java"
import java.time.LocalDate;
import java.util.Calendar;
import java.util.Date;
import java.util.GregorianCalendar;

public class Aliasing {
    public static void main(String[] args) {
        Date dueDate = new GregorianCalendar(2026, Calendar.NOVEMBER, 2).getTime();
        Date reminder = dueDate;                     // two references, one object
        reminder.setTime(reminder.getTime() - 86_400_000L);  // "one day earlier"
        System.out.println(dueDate.equals(reminder)); // the due date moved too

        LocalDate due = LocalDate.of(2026, 11, 2);
        LocalDate remind = due.minusDays(1);         // a new object
        System.out.println(due + " " + remind);
    }
}
```

Вывод:

```text
true
2026-11-02 2026-11-01
```

Что даёт неизменяемость:

- **Безопасное разделение.** Поскольку строки неизменяемы, их можно разделять.[^string-class] Любой неизменяемый объект можно сохранить в поле, передать в метод или положить в кэш без копирования.
- **Корректные ключи map.** Ключ, который меняется, пока лежит в `HashMap`, теряется, и документация `Map` предупреждает об изменяемых ключах.[^map-mutable-keys] [Урок об equals](../equals-hashcode-tostring/) показал потерянную запись; неизменяемый ключ измениться не может.
- **Потокобезопасность.** Неизменяемые объекты нельзя испортить взаимным влиянием потоков или увидеть в несогласованном состоянии.[^tut-immutable] Senior-часть объясняет, какая гарантия за этим стоит.

## Middle: проектирование неизменяемых классов

### Рецепт

The Java Tutorials дают простую стратегию создания неизменяемых объектов; Secure Coding Guidelines от Oracle говорят то же самое для типов-значений (Guideline 6-1, «Prefer immutability for value types» — «Предпочитайте неизменяемость для типов-значений»):[^tut-strategy][^sec-6-1]

| Правило | Зачем |
|---------|-------|
| Никаких сеттеров: никаких методов, которые изменяют поля или объекты, на которые ссылаются поля[^tut-strategy] | состояние задаётся один раз, в конструкторе |
| Все поля `private` и `final`[^tut-strategy][^sec-6-1] | никто снаружи не может их переприсвоить, а `final` даёт гарантию потокобезопасности (senior-часть)[^jls-17-5] |
| Никакого переопределения: `final`-класс или приватный конструктор со статическими фабричными методами[^tut-strategy] | подкласс мог бы добавить изменяемое состояние или переопределить методы; рекомендации говорят, что у неизменяемых классов не должно быть подклассов[^sec-6-1] |
| Никаких общих ссылок на изменяемые объекты: копируйте изменяемые аргументы конструктора и возвращайте копии вместо внутренних изменяемых объектов[^tut-strategy] | иначе вызывающий код, который передал объект, или любой, кто получил его из геттера, может изменить ваше состояние |
| Не давайте `this` утечь из конструктора[^jls-17-5] | другой поток мог бы увидеть объект до того, как заданы его поля (senior-часть) |

Учебник добавляет, что не каждый класс, документированный как неизменяемый, следует этим правилам; другие стратегии «требуют сложного анализа и не для начинающих».[^tut-strategy] `String` — один из таких классов (senior-часть).

### Утечка, которую `final` не останавливает

Этот класс следует первым трём правилам и всё равно изменяем:

```java title="LeakyOrder.java"
import java.util.ArrayList;
import java.util.List;

public class LeakyOrder {
    static final class PaymentOrder {               // final class, final fields, no setters...
        private final String iban;
        private final List<String> approvers;

        PaymentOrder(String iban, List<String> approvers) {
            this.iban = iban;
            this.approvers = approvers;             // ...but stores the caller's list
        }
        String iban() { return iban; }
        List<String> approvers() { return approvers; }   // ...and hands out its own list
    }

    public static void main(String[] args) {
        List<String> names = new ArrayList<>(List.of("ann", "bob"));
        PaymentOrder order = new PaymentOrder("DE89370400440532013000", names);
        names.clear();                              // the caller still holds the list
        System.out.println(order.approvers());
        order.approvers().add("mallory");           // any reader can change it
        System.out.println(order.approvers());
    }
}
```

Вывод:

```text
[]
[mallory]
```

Поле `final`, но список, на который оно ссылается, общий с вызывающим кодом и с каждым читателем. Secure Coding Guidelines называют обе дыры: копируйте изменяемые выходные значения, если намерение не в том, чтобы разделять состояние (Guideline 6-2), и создавайте безопасные копии изменяемых входных значений (Guideline 6-3).[^sec-6-2][^sec-6-3]

### Неизменяемый класс шаг за шагом

```java title="PaymentOrder.java"
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

public final class PaymentOrder {
    private final String iban;
    private final BigDecimal amount;                  // BigDecimal is immutable
    private final List<String> approvers;             // an unmodifiable copy

    public PaymentOrder(String iban, BigDecimal amount, List<String> approvers) {
        this.iban = Objects.requireNonNull(iban);
        this.amount = Objects.requireNonNull(amount);
        this.approvers = List.copyOf(approvers);      // copy in, then validate the copy
        if (this.approvers.isEmpty()) throw new IllegalArgumentException("no approvers");
    }

    public List<String> approvers() { return approvers; }  // safe: cannot be modified
    public BigDecimal amount() { return amount; }

    public PaymentOrder withAmount(BigDecimal newAmount) {  // a "wither"
        return new PaymentOrder(iban, newAmount, approvers);
    }

    public static void main(String[] args) {
        List<String> names = new ArrayList<>(List.of("ann", "bob"));
        PaymentOrder order = new PaymentOrder("DE89370400440532013000", new BigDecimal("250.00"), names);
        names.clear();
        System.out.println(order.approvers());
        try {
            order.approvers().add("mallory");
        } catch (UnsupportedOperationException e) {
            System.out.println("approvers are read-only");
        }
        PaymentOrder bigger = order.withAmount(new BigDecimal("300.00"));
        System.out.println(order.amount() + " -> " + bigger.amount());
    }
}
```

Вывод:

```text
[ann, bob]
approvers are read-only
250.00 -> 300.00
```

1. **`final class`, поля `private final`, никаких сеттеров**: первые три правила.[^tut-strategy]
2. **Копия на входе.** `List.copyOf` возвращает немодифицируемый список с элементами переданной коллекции; последующие изменения этой коллекции в нём не отражаются.[^list-copyof] Полям `String` и `BigDecimal` копия не нужна, потому что эти объекты не могут измениться.[^string-class][^bigdecimal-class]
3. **Проверяйте копию, а не аргумент.** Рекомендации требуют проверять входные данные после любого защитного копирования.[^sec-5-1] Вызывающий код, который сохранил оригинал, мог бы изменить его между вашей проверкой и использованием — это проблема time-of-check, time-of-use (TOCTOU).[^sec-6-3]
4. **Копия на выходе — или она не нужна.** Геттер возвращает внутренний список как есть, потому что список из `List.copyOf` бросает `UnsupportedOperationException` при любом изменении.[^list-unmodifiable] Поле с изменяемым объектом, например `Date` или массивом, нужно копировать при каждом возврате (senior-часть).[^sec-6-2]
5. **Методы with (withers) вместо сеттеров.** `withAmount` возвращает новый объект и оставляет исходный без изменений. `java.time` использует то же соглашение: его документация называет префикс `with` «неизменяемым эквивалентом сеттера», а методы `plus` возвращают копию.[^time-package][^localdate-plusdays]

Насколько глубокой должна быть копия, зависит от элементов. Создание `ArrayList` из коллекции даёт поверхностную копию: копия и оригинал разделяют одни и те же объекты-элементы. С неизменяемыми элементами, такими как `String`, этого достаточно; с изменяемыми элементами, такими как `Date`, нужна глубокая копия — по одному новому элементу на каждый старый.[^sec-6-3]

### Немодифицируемое представление, немодифицируемая копия, немодифицируемый список

[Урок об инкапсуляции](../encapsulation-and-packages/) использовал `Collections.unmodifiableList`, чтобы вызывающий код не мог изменить список. Этот метод возвращает **представление**: операции запроса «читают насквозь» (read through) переданный вами список, а попытки изменить представление бросают `UnsupportedOperationException`.[^collections-unmodifiablelist] Документация `Collection` объясняет следствие: изменения исходной коллекции по-прежнему возможны и видны через представление, поэтому представление не обязательно неизменяемо.[^collection-views] Диаграмма показывает, на что ссылается каждый список:[^collections-unmodifiablelist][^list-copyof][^sec-6-3]

```mermaid
flowchart LR
  view["немодифицируемое представление"] -->|"читает насквозь"| src["исходный ArrayList"]
  copy["результат List.copyOf"] -.->|"однажды скопирован из"| src
  src -->|"ссылается на"| el["объекты-элементы"]
  copy -->|"ссылается на"| el
```

```java title="ViewVsCopy.java"
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

public class ViewVsCopy {
    public static void main(String[] args) {
        List<String> source = new ArrayList<>(List.of("EUR", "USD"));
        List<String> view = Collections.unmodifiableList(source);
        List<String> copy = List.copyOf(source);
        source.add("GBP");                                   // change the backing list
        System.out.println("view: " + view + ", copy: " + copy);

        List<String> results = new ArrayList<>();
        for (List<String> list : List.of(view, copy, List.of("CHF"))) {
            try {
                list.add("JPY");
                results.add("added");
            } catch (UnsupportedOperationException e) {
                results.add("UOE");
            }
        }
        System.out.println(results);

        try {
            List.copyOf(Arrays.asList("EUR", null));
        } catch (NullPointerException e) {
            System.out.println("List.copyOf rejects null elements");
        }

        List<StringBuilder> notes = List.of(new StringBuilder("draft"));
        notes.get(0).append(" (edited)");                    // an element is still mutable
        System.out.println(notes);
    }
}
```

Вывод:

```text
view: [EUR, USD, GBP], copy: [EUR, USD]
[UOE, UOE, UOE]
List.copyOf rejects null elements
[draft (edited)]
```

| | `Collections.unmodifiableList(list)` | `List.copyOf(coll)` (Java 10+) | `List.of(...)` (Java 9+) |
|---|---|---|---|
| Что это | представление `list`[^collections-unmodifiablelist] | немодифицируемый список с элементами `coll`[^list-copyof] | немодифицируемый список с переданными элементами[^list-unmodifiable] |
| Последующие изменения источника | видны[^collection-views] | не отражаются[^list-copyof] | источника нет |
| Изменяющие методы | бросают `UnsupportedOperationException`[^collections-unmodifiablelist] | бросают `UnsupportedOperationException`[^list-unmodifiable] | бросают `UnsupportedOperationException`[^list-unmodifiable] |
| Элементы `null` | то, что содержит источник | `NullPointerException`[^list-copyof] | `NullPointerException`[^list-unmodifiable] |
| Для чего | доступ только для чтения к состоянию, которое владелец продолжает менять[^collection-views] | поля неизменяемых классов, снимки[^tut-strategy][^list-copyof] | константы и литералы[^sec-6-12] |

Три момента, которые проверяют на собеседованиях:

- Документация JDK для всех трёх говорит **unmodifiable** (немодифицируемый), а не «immutable». Немодифицируемая коллекция не обязательно неизменяема: если её элементы изменяемы, изменяема и вся коллекция, как показывает `StringBuilder` выше. Если все элементы неизменяемы, её можно считать фактически неизменяемой.[^collection-unmodifiable][^list-unmodifiable]
- Представление можно считать фактически неизменяемым, если неизменяема его исходная коллекция или если единственная ссылка на исходную коллекцию — через представление.[^collection-views] Поэтому `Collections.unmodifiableList(new ArrayList<>(input))`, представление поверх приватной копии, до которой больше никто не доберётся, тоже подходит для неизменяемого класса, когда элементы неизменяемы.
- Стримы: `Stream.toList()` (Java 16+) возвращает немодифицируемый список, а `Collectors.toList()` не даёт никаких гарантий насчёт типа или изменяемости списка.[^stream-tolist][^collectors-tolist]

`Map.of`, `Map.copyOf`, `Set.of`, `Set.copyOf` и `Collections.unmodifiableMap` устроены так же; [Коллекции](../../03-core-apis/collections/) разбирают сами типы коллекций.[^sec-6-12]

### Неизменяемость и хеширование

Изменяемый ключ, который меняется, пока лежит в `HashMap`, делает поведение map неопределённым.[^map-mutable-keys] [Урок об equals](../equals-hashcode-tostring/) показал, как теряется запись. У неизменяемого ключа поля, которые используют `equals` и `hashCode`, никогда не меняются, поэтому хеш-код, сохранённый вместе с записью, остаётся правильным.

Неизменяемость позволяет и **кэшировать** хеш-код, как это делает `String` в JDK 17: первый вызов `hashCode()` запоминает результат в поле.[^string-hash-source] Изменяемый класс, который делает то же самое, после изменения возвращает устаревший хеш-код:

```java title="StaleHash.java"
import java.util.HashSet;
import java.util.Objects;
import java.util.Set;

public class StaleHash {
    static final class AccountRef {                  // mutable, and it caches its hash code
        String number;
        private int hash;                            // 0 means "not computed yet"
        AccountRef(String number) { this.number = number; }

        @Override
        public boolean equals(Object o) {
            return o instanceof AccountRef other && number.equals(other.number);
        }
        @Override
        public int hashCode() {
            if (hash == 0) hash = Objects.hash(number);
            return hash;                             // stale once number changes
        }
    }

    public static void main(String[] args) {
        AccountRef a = new AccountRef("40817-001");
        Set<AccountRef> blocked = new HashSet<>(Set.of(new AccountRef("40817-002")));
        a.hashCode();                                // the cache is filled
        a.number = "40817-002";                      // now equal to the blocked account
        System.out.println(a.equals(new AccountRef("40817-002")));
        System.out.println(a.hashCode() == new AccountRef("40817-002").hashCode());
        System.out.println(blocked.contains(a));
    }
}
```

Вывод:

```text
true
false
false
```

Два объекта равны, но их хеш-коды различаются, что нарушает контракт `hashCode`: у равных объектов должны быть равные хеш-коды.[^object-hashcode] `HashSet` основан на `HashMap`, поиск в котором сравнивает сохранённый хеш до вызова `equals`, поэтому заблокированный счёт не находится.[^hashset-api][^hashmap-getnode] Кэшированный хеш-код корректен, только если каждое поле, из которого он вычислен, никогда не может измениться.

### Records: поверхностно неизменяемые носители данных

Record объявляет свои компоненты в заголовке; [Records, enums и sealed-типы](../records-enums-sealed/) разбирают синтаксис. Для каждого компонента у record есть поле, которое `private` и `final`, и метод доступа (accessor), который, если вы не объявили его сами, возвращает значение этого поля.[^jls-8-10-3] Документация `Record` называет record-класс «поверхностно неизменяемым (shallowly immutable), прозрачным носителем фиксированного набора значений».[^record-class] **Поверхностно**: поля нельзя переприсвоить, но объекты, на которые они ссылаются, по-прежнему могут меняться.

**Компактный канонический конструктор** опускает список параметров; его тело проверяет или нормализует параметры, а после его завершения поля присваиваются из параметров.[^jls-8-10-4-2][^jep395] Поэтому присваивание `List.copyOf(...)` параметру сохраняет копию:

```java title="RecordCopies.java"
import java.util.ArrayList;
import java.util.List;

public class RecordCopies {
    record Batch(String id, List<String> paymentIds) {}            // shallowly immutable

    record SafeBatch(String id, List<String> paymentIds) {
        SafeBatch {                                                 // compact canonical constructor
            paymentIds = List.copyOf(paymentIds);                   // assigns the parameter
        }
    }

    public static void main(String[] args) {
        List<String> ids = new ArrayList<>(List.of("p1", "p2"));
        Batch batch = new Batch("b-1", ids);
        SafeBatch safe = new SafeBatch("b-1", ids);
        ids.add("p3");
        batch.paymentIds().remove("p1");
        System.out.println(batch);
        System.out.println(safe);
        System.out.println(safe.paymentIds() == safe.paymentIds());
    }
}
```

Вывод:

```text
Batch[id=b-1, paymentIds=[p2, p3]]
SafeBatch[id=b-1, paymentIds=[p1, p2]]
true
```

`Batch` изменился дважды: через список вызывающего кода и через свой собственный метод доступа. `SafeBatch` хранит немодифицируемую копию, поэтому его метод доступа может возвращать само поле, без копии на каждый вызов. Тело компактного конструктора не может присваивать поля напрямую; внутри него имя компонента обозначает параметр.[^jls-8-10-4-2]

## Senior: потокобезопасность, объекты-значения и стоимость

### Почему неизменяемые объекты потокобезопасны: семантика final-полей

Гарантия записана в спецификации языка Java, §17.5. `final`-поля позволяют программистам реализовывать потокобезопасные неизменяемые объекты без синхронизации, и такой объект все потоки видят неизменяемым, «даже если для передачи ссылок на неизменяемый объект между потоками используется гонка данных».[^jls-17-5] Правила:

- Объект считается **полностью инициализированным**, когда завершается его конструктор. Потоку, который может увидеть ссылку на объект только после этого, гарантированно видны правильно инициализированные значения его `final`-полей.[^jls-17-5]
- Ему также видны объекты и массивы, на которые ссылаются эти `final`-поля, «как минимум в таком же актуальном состоянии, как сами final-поля».[^jls-17-5] Значит, содержимое копии `List.copyOf`, сохранённой в `final`-поле, тоже видно — таким, каким оно было в конце конструктора.[^jsr133-faq]
- Момент, когда гарантия фиксируется, спецификация называет **заморозкой (freeze)**: она происходит, когда завершается конструктор, который записывает поле; если один конструктор вызывает другой, задающий поле, заморозка происходит в конце вызванного конструктора.[^jls-17-5-1]
- У не-`final` полей такой гарантии нет: в примере из JLS читатель гарантированно видит `3` в `final`-поле `x` и может увидеть `0` в не-`final` поле `y`.[^jls-17-5]

Условие — это **модель использования**: задавайте `final`-поля в конструкторе и «не записывайте ссылку на создаваемый объект туда, где другой поток может увидеть её до завершения конструктора объекта».[^jls-17-5] Мэнсон и Гётц называют это правильным конструированием: не присваивайте `this` статическому полю и не регистрируйте его как слушателя в конструкторе; делайте это после завершения конструктора.[^jsr133-faq] [Урок о классах](../classes-and-objects/) показал, как `final`-поле читается как `null` после утечки `this`. Если «неизменяемый» объект изредка виден с `null` или нулём в поле, которое его конструктор всегда задаёт, ищите утечку `this`. [Модель памяти Java](../../08-concurrency/java-memory-model/) разбирает §17.5 подробно.

### Для публикации всё равно нужно отношение happens-before

`final`-поля гарантируют то, что поток видит, **когда ссылка у него уже есть**. Саму ссылку они видимой не делают. Мэнсон и Гётц: после того как поток создал неизменяемый объект, обычно всё равно нужна синхронизация, чтобы другие потоки его увидели.[^jsr133-faq] Документация `java.util.concurrent` перечисляет связи, которые это обеспечивают: запись в `volatile`-поле происходит-до (happens-before) каждого последующего чтения этого поля; помещение объекта в конкурентную коллекцию происходит-до доступа к нему или его удаления в другом потоке; передача задачи в `Executor` происходит-до начала её выполнения; и так далее.[^concurrent-memory]

Эти две вещи можно совместить: читатели читают одну `volatile`-ссылку на неизменяемый снимок, а писатель заменяет снимок целиком:

```java title="RateSnapshot.java"
import java.math.BigDecimal;

public class RateSnapshot {
    // Immutable: both rates are read together from one object, so they always match.
    record Quote(String pair, BigDecimal bid, BigDecimal ask) {
        Quote {
            if (bid.compareTo(ask) > 0) throw new IllegalArgumentException("bid > ask");
        }
    }

    static volatile Quote current = new Quote("EUR/USD", new BigDecimal("1.0840"), new BigDecimal("1.0842"));

    public static void main(String[] args) throws InterruptedException {
        Thread pricer = new Thread(() -> {
            for (int i = 1; i < 100_000; i++) {
                BigDecimal bid = new BigDecimal("1.0840").add(BigDecimal.valueOf(i % 50, 4));
                current = new Quote("EUR/USD", bid, bid.add(new BigDecimal("0.0002")));  // publish
            }
        });
        pricer.start();
        long inconsistent = 0;
        while (pricer.isAlive()) {
            Quote q = current;                       // one read: a consistent snapshot
            if (q.bid().compareTo(q.ask()) > 0) inconsistent++;
        }
        pricer.join();
        System.out.println("inconsistent quotes seen: " + inconsistent);
        System.out.println("last: " + current);
    }
}
```

Вывод на JDK 17:

```text
inconsistent quotes seen: 0
last: Quote[pair=EUR/USD, bid=1.0889, ask=1.0891]
```

Читатель не может увидеть bid от одного обновления и ask от другого: он читает одну ссылку, а `final`-поля этого объекта проверены в его конструкторе и никогда не меняются.[^jls-17-5] Запись в `volatile` делает каждую новую котировку видимой читателю.[^concurrent-memory] The Java Tutorials показывают обратный случай на изменяемом синхронизированном классе цвета: если другой поток изменит объект между двумя вызовами геттеров у читателя, два значения не совпадут, если только читатель не объединит оба вызова в одном блоке `synchronized`; учебник отмечает, что такая несогласованность возможна только для изменяемых объектов.[^tut-syncrgb] Проектированию целых сервисов таким способом посвящён урок [Проектирование потокобезопасных сервисов](../../08-concurrency/thread-safe-design/).

### Ленивое кэширование внутри неизменяемого класса

`String` неизменяем, но у него есть не-`final` поля: `hash` кэширует хеш-код, а `hashIsZero` отмечает хеш-код, равный 0. Исходный код JDK 17 объясняет, почему это безопасно без синхронизации: эти поля «подвержены безобидной гонке данных (benign data race)»; для данной строки записывается только одно из двух полей, а вычисление идемпотентно и «выводится из неизменяемого состояния».[^string-hash-source] Поток, который видит значение по умолчанию, вычисляет тот же хеш ещё раз. Это и есть тот «сложный анализ», о котором предупреждает учебник.[^tut-strategy] Лениво кэшируемое значение в вашем собственном классе может опираться на те же рассуждения только при тех же условиях: оно вычисляется из полей, которые никогда не меняются, каждый вычисляющий его поток получает тот же результат, а поле кэша имеет тип `int` или ссылочный тип. Не-`volatile` поле `long` или `double` не подходит: JLS §17.7 считает одну запись в него двумя отдельными записями, по одной на каждую 32-битную половину, поэтому другой поток может увидеть половину одного значения и половину другого.[^jls-17-7]

### Утечки изменяемости: массивы, Date и типы, допускающие подклассы

Самая частая утечка — геттер, который возвращает изменяемый внутренний объект. Secure Coding Guidelines используют `java.util.Date` как пример в Guideline 6-2 (копировать изменяемые выходные значения) и 6-3 (копировать изменяемые входные значения, «java.util.Date is mutable»).[^sec-6-2][^sec-6-3] Массивы всегда изменяемы, а `final` у поля фиксирует только ссылку.[^jls-4-12-4] `clone()` массива создаёт один новый массив: клон многомерного массива разделяет его подмассивы.[^jls-10-7] [Урок о массивах](../../01-basics/arrays/) показал защитные копии массивов.

```java title="LeakyEntry.java"
import java.time.Instant;
import java.util.Arrays;
import java.util.Date;

public class LeakyEntry {
    static final class Entry {                       // looks immutable: final class, final fields
        private final Date bookedAt;
        private final byte[] signature;
        Entry(Date bookedAt, byte[] signature) { this.bookedAt = bookedAt; this.signature = signature; }
        Date bookedAt() { return bookedAt; }
        byte[] signature() { return signature; }
    }

    record SafeEntry(Instant bookedAt, byte[] signature) {
        SafeEntry { signature = signature.clone(); }          // copy in
        @Override public byte[] signature() { return signature.clone(); }  // copy out
    }

    public static void main(String[] args) {
        Entry e = new Entry(new Date(0), new byte[] {1, 2, 3});
        e.bookedAt().setTime(86_400_000L);           // moved by one day through a getter
        e.signature()[0] = 9;
        System.out.println(e.bookedAt().getTime() + " " + Arrays.toString(e.signature()));

        SafeEntry s = new SafeEntry(Instant.EPOCH, new byte[] {1, 2, 3});
        s.signature()[0] = 9;                        // changes only a copy
        System.out.println(s.bookedAt() + " " + Arrays.toString(s.signature()));
    }
}
```

Вывод:

```text
86400000 [9, 2, 3]
1970-01-01T00:00:00Z [1, 2, 3]
```

- **Заменяйте изменяемые типы неизменяемыми**, где это возможно: `Instant` вместо `Date`.[^instant-class] [Дата и время](../../03-core-apis/date-and-time/) разбирает `java.time`.
- **Компоненту-массиву в record** нужна копия в компактном конструкторе и явно объявленный метод доступа, который возвращает копию; явный метод доступа должен быть `public` и иметь тип компонента.[^jls-8-10-3] `equals` у record сравнивает компонент-массив методом `equals` массива, который массивы наследуют от `Object`, поэтому он сравнивает идентичность, а не содержимое.[^jls-8-10-3][^jls-10-7]
- **Не копируйте недоверенные входные данные через `clone()`, если у типа могут быть подклассы.** `Date.clone()` можно переопределить, поэтому рекомендации копируют недоверенные даты через `new Date(date.getTime())`.[^sec-6-3] То же правило отмечает, что некоторые типы допускают подклассы, хотя выглядят неизменяемыми; `BigDecimal`, например, объявлен как `public class`, а не `final`.[^sec-6-3][^bigdecimal-class] Код, который не должен доверять вызывающим, не может считать, что аргумент `BigDecimal` ведёт себя как настоящий `BigDecimal`.

Два механизма полностью обходят конструктор:

- **Десериализация** создаёт экземпляр без вызова какого-либо конструктора класса, поэтому копии и проверки в нём не выполняются; Guideline 8-3 просит сделать так, чтобы десериализация вела себя как создание объекта.[^sec-8-3] Records — исключение: при десериализации вызывается их канонический конструктор.[^record-class]
- **Глубокая рефлексия** может изменять `final`-поля: `Field.set` получает право записи в нестатическое `final`-поле после успешного `setAccessible(true)`, если только объявляющий класс не record и не скрытый (hidden) класс.[^field-set] JLS §17.5.3 говорит, что единственный шаблон с разумной семантикой — обновить поля сразу после создания, до того как объект станет виден другим потокам.[^jls-17-5-3]

```java title="FinalByReflection.java"
import java.lang.reflect.Field;

public class FinalByReflection {
    static final class Limit {
        private final long cents;
        Limit(long cents) { this.cents = cents; }
        long cents() { return cents; }
    }

    record LimitRecord(long cents) {}

    public static void main(String[] args) throws Exception {
        Limit limit = new Limit(500_00);
        Field f = Limit.class.getDeclaredField("cents");
        f.setAccessible(true);
        f.setLong(limit, 1_000_000_00);                // deep reflection rewrites a final field
        System.out.println(limit.cents());

        LimitRecord rec = new LimitRecord(500_00);
        Field rf = LimitRecord.class.getDeclaredField("cents");
        rf.setAccessible(true);
        try {
            rf.setLong(rec, 1_000_000_00);
        } catch (IllegalAccessException e) {
            System.out.println("record field: IllegalAccessException");
        }
    }
}
```

Вывод на JDK 17:

```text
100000000
record field: IllegalAccessException
```

Это меняется: JEP 500, вошедший в JDK 26, по умолчанию выдаёт предупреждение во время выполнения, когда глубокая рефлексия изменяет `final`-поле, а будущий выпуск будет вместо этого бросать исключения, если изменение final-полей не разрешено в командной строке.[^jep500] Для библиотек сериализации остаётся поддерживаемый путь.[^jep500]

### Объекты-значения в финтехе: Money и журнал проводок

Фаулер называет деньги хорошим примером объектов-значений (value objects) — объектов, равенство которых основано на их значениях, а не на идентичности, — и рекомендует делать их неизменяемыми.[^fowler-vo] Тип `Money`, собранный из частей этого урока:

```java title="Money.java"
import java.math.BigDecimal;
import java.util.Currency;
import java.util.Objects;

public final class Money {
    private final BigDecimal amount;
    private final Currency currency;

    private Money(BigDecimal amount, Currency currency) {
        this.amount = amount;
        this.currency = currency;
    }

    public static Money of(String amount, String currencyCode) {
        Currency currency = Currency.getInstance(currencyCode);
        // setScale(n) without a rounding mode throws if digits would be lost
        BigDecimal scaled = new BigDecimal(amount).setScale(currency.getDefaultFractionDigits());
        return new Money(scaled, currency);
    }

    public Money plus(Money other) {
        if (!currency.equals(other.currency)) throw new IllegalArgumentException("currency mismatch");
        return new Money(amount.add(other.amount), currency);   // a new object
    }

    public Money negate() { return new Money(amount.negate(), currency); }

    @Override public boolean equals(Object o) {
        return o instanceof Money m && amount.equals(m.amount) && currency.equals(m.currency);
    }
    @Override public int hashCode() { return Objects.hash(amount, currency); }
    @Override public String toString() { return amount + " " + currency; }

    public static void main(String[] args) {
        Money fee = Money.of("2.5", "EUR");
        Money total = Money.of("100", "EUR").plus(fee);
        System.out.println(fee + " | " + total + " | " + Money.of("1500", "JPY"));
        System.out.println(Money.of("2.50", "EUR").equals(fee));
        try {
            Money.of("0.001", "EUR");
        } catch (ArithmeticException e) {
            System.out.println("rejected: " + e.getMessage());
        }
    }
}
```

Вывод:

```text
2.50 EUR | 102.50 EUR | 1500 JPY
true
rejected: Rounding necessary
```

- **Приватный конструктор и статическая фабрика** (`of`) — альтернатива `final`-классу из учебника; здесь у класса есть и то и другое.[^tut-strategy] Фабрика — единственное место, где проверяются и нормализуются значения.
- **Нормализованный масштаб.** `getDefaultFractionDigits` возвращает число знаков дробной части валюты, совпадающее с minor unit по ISO 4217 (2 для EUR, 0 для JPY в выводе).[^currency-class] `setScale(int)` бросает `ArithmeticException`, если значение нельзя представить в этом масштабе без округления.[^bigdecimal-setscale-int] Поскольку у каждого `Money` масштаб его валюты, `BigDecimal.equals`, который сравнивает и масштаб, работает правильно; [урок об equals](../equals-hashcode-tostring/) показал, что `2.0` и `2.00` не равны.[^bigdecimal-equals]
- **Неизменяемые части.** `BigDecimal` неизменяем.[^bigdecimal-class] У `Currency` нет публичного конструктора: для каждой валюты существует не более одного экземпляра `Currency`, который получают через `getInstance`.[^currency-class] Правила округления и денежная арифметика — в уроке [Числа и деньги: BigDecimal и округление](../../03-core-apis/bigdecimal-and-money/).

**Проводка (ledger entry)** — запись о проведённом изменении, а проведённое изменение не должно редактироваться. Учётные шаблоны Фаулера обсуждают именно это: проводки могут быть неизменяемыми всегда или изменяемыми только до момента проведения. Когда проводки неизменяемы, ошибку исправляют **сторнированием (reversal adjustment)**: противоположная проводка отменяет ошибочную, и добавляется новая правильная проводка.[^fowler-entry][^fowler-reversal]

```java title="Ledger.java"
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Currency;
import java.util.List;
import java.util.Objects;

public class Ledger {
    record Entry(String id, String account, BigDecimal amount, Currency currency,
                 Instant bookedAt, String reverses) {          // reverses: null or an entry id
        Entry {
            Objects.requireNonNull(id);
            amount = amount.setScale(currency.getDefaultFractionDigits());
        }
        Entry reversal(String newId, Instant at) {             // a correction is a new entry
            return new Entry(newId, account, amount.negate(), currency, at, id);
        }
    }

    public static void main(String[] args) {
        Currency eur = Currency.getInstance("EUR");
        List<Entry> journal = new ArrayList<>();               // append-only
        Entry wrong = new Entry("e1", "acc-7", new BigDecimal("120"), eur,
                Instant.parse("2026-10-01T09:00:00Z"), null);
        journal.add(wrong);
        journal.add(wrong.reversal("e2", Instant.parse("2026-10-02T10:00:00Z")));
        journal.add(new Entry("e3", "acc-7", new BigDecimal("102"), eur,
                Instant.parse("2026-10-02T10:00:00Z"), null));
        BigDecimal balance = BigDecimal.ZERO;
        for (Entry e : journal) {
            balance = balance.add(e.amount());
            System.out.println(e.id() + " " + e.amount() + " reverses=" + e.reverses());
        }
        System.out.println("balance " + balance + " " + eur);
    }
}
```

Вывод:

```text
e1 120.00 reverses=null
e2 -120.00 reverses=e1
e3 102.00 reverses=null
balance 102.00 EUR
```

Ошибочная проводка остаётся в журнале, поэтому сохраняется история того, что и когда было проведено. Фаулер называет цену: после исправления вместо одной проводки остаются три, и тому, кто хочет посмотреть проводки, обычно нужен запрос, который отфильтровывает сторнирующие пары.[^fowler-reversal]

### Строители для объектов с большим числом полей

Для класса с большим числом полей, часть из которых необязательна, Guideline 6-1 отмечает, что создание неизменяемых объектов можно упростить, предоставив строители (builders).[^sec-6-1] JDK делает так и сам: `HttpRequest` создаётся через `HttpRequest.Builder`, а его метод `build` возвращает запрос, когда заданы все обязательные параметры.[^httprequest] Строитель изменяем и живёт только пока объект собирается; `TransferRequest`, который он строит, неизменяем:

```java title="TransferRequest.java"
import java.math.BigDecimal;
import java.util.Objects;

public final class TransferRequest {
    private final String fromIban, toIban, reference;
    private final BigDecimal amount;
    private final boolean instant;

    private TransferRequest(Builder b) {                 // only the builder can call it
        this.fromIban = Objects.requireNonNull(b.fromIban, "fromIban");
        this.toIban = Objects.requireNonNull(b.toIban, "toIban");
        this.amount = Objects.requireNonNull(b.amount, "amount");
        this.reference = b.reference;                     // optional
        this.instant = b.instant;                         // optional, default false
        if (amount.signum() <= 0) throw new IllegalArgumentException("amount must be positive");
    }

    public static Builder builder() { return new Builder(); }

    public static final class Builder {                  // mutable, used by one thread, then thrown away
        private String fromIban, toIban, reference;
        private BigDecimal amount;
        private boolean instant;
        public Builder from(String iban) { this.fromIban = iban; return this; }
        public Builder to(String iban) { this.toIban = iban; return this; }
        public Builder amount(String value) { this.amount = new BigDecimal(value); return this; }
        public Builder reference(String text) { this.reference = text; return this; }
        public Builder instant(boolean value) { this.instant = value; return this; }
        public TransferRequest build() { return new TransferRequest(this); }
    }

    @Override public String toString() {
        return "Transfer[" + amount + " " + fromIban + " -> " + toIban + ", instant=" + instant
                + ", ref=" + reference + "]";
    }

    public static void main(String[] args) {
        TransferRequest t = TransferRequest.builder()
                .from("DE89370400440532013000").to("FR1420041010050500013M02606")
                .amount("75.00").instant(true).build();
        System.out.println(t);
        try {
            TransferRequest.builder().from("DE89370400440532013000").amount("5").build();
        } catch (NullPointerException e) {
            System.out.println("not built: " + e.getMessage());
        }
    }
}
```

Вывод:

```text
Transfer[75.00 DE89370400440532013000 -> FR1420041010050500013M02606, instant=true, ref=null]
not built: toIban
```

Конструктор один раз читает поля строителя и проверяет их, поэтому строитель, изменённый позже, не может повлиять на построенный объект. `Objects.requireNonNull(obj, message)` бросает `NullPointerException` с этим сообщением.[^objects-requirenonnull]

### Сколько стоит неизменяемость и когда за неё платить

Каждое «изменение» выделяет память под новый объект, а каждая защитная копия выделяет память и копирует. The Java Tutorials признают это опасение и утверждают, что влияние создания объектов часто переоценивают и что его могут компенсировать меньшие накладные расходы на сборку мусора и отсутствие кода, защищающего изменяемые объекты от порчи.[^tut-immutable] (Учебник написан для JDK 8.) Некоторые затраты меньше, чем кажется:

```java title="CopyCost.java"
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class CopyCost {
    public static void main(String[] args) {
        List<String> unmodifiable = List.of("p1", "p2", "p3");
        List<String> mutable = new ArrayList<>(unmodifiable);
        List<String> view = Collections.unmodifiableList(mutable);
        System.out.println(List.copyOf(unmodifiable) == unmodifiable);  // no copy made
        System.out.println(List.copyOf(mutable) == mutable);
        System.out.println(List.copyOf(view) == view);                  // a view is copied
    }
}
```

Вывод на JDK 17:

```text
true
false
false
```

Документация `List.copyOf` говорит, что для немодифицируемого `List` он «как правило, не создаёт копию»; в JDK 17 он возвращает сам список, когда это один из списков, созданных `List.of` или `List.copyOf`.[^list-copyof][^immutablecollections-source] Поэтому `withAmount` в `PaymentOrder` не копирует список согласующих заново. В JDK 17 представление копируется всегда, потому что оно не относится к этим спискам, а его исходный список может измениться.[^immutablecollections-source][^collection-views]

Как решать:

| Ситуация | Цена неизменяемости | Типичный выбор |
|----------|---------------------|----------------|
| Небольшие значения: деньги, идентификаторы, даты, котировки, запросы | один небольшой объект на изменение | неизменяемые объекты-значения[^fowler-vo][^sec-6-1] |
| Состояние, которое читают многие потоки и редко заменяют (конфигурация, таблицы курсов) | новый снимок на каждое обновление | неизменяемый снимок за `volatile`-ссылкой (`RateSnapshot` выше)[^jls-17-5][^concurrent-memory] |
| Значение, которое собирается за много шагов | по копии на шаг, если каждый шаг создаёт новый объект | изменяемый строитель (`StringBuilder` для строк[^stringbuilder], `Builder` для объектов), затем один неизменяемый результат |
| Большая коллекция, которая обновляется тысячи раз в секунду | `List.copyOf` копирует каждый элемент при каждом обновлении[^immutablecollections-source] | изменяемая структура, ограниченная одним потоком или защищённая блокировкой, которая публикует неизменяемые снимки только тогда, когда они нужны читателям ([проектирование потокобезопасных сервисов](../../08-concurrency/thread-safe-design/)) |

### Классы, основанные на значениях: не полагайтесь на идентичность

Многие неизменяемые типы JDK — **классы, основанные на значениях (value-based)**: `Integer`, `LocalDate`, списки из `List.of` и `List.copyOf` и другие.[^valuebased][^list-unmodifiable] Класс, основанный на значениях, является `final`, объявляет только `final`-поля экземпляра, не объявляет доступных конструкторов (или объявил их устаревшими), а его фабрики могут возвращать один и тот же экземпляр для равных значений. Программам не следует использовать идентичность равных экземпляров: никакого `==`, никакого `synchronized`, никаких идентификационных хеш-кодов.[^valuebased] Синхронизация на таком экземпляре настоятельно не рекомендуется, потому что вы не можете гарантировать исключительное владение его монитором.[^valuebased] Начиная с JDK 16 `javac` по умолчанию предупреждает о `synchronized` на классе, основанном на значениях (категория lint `synchronization`), а HotSpot может записывать такую синхронизацию в журнал или считать её фатальной ошибкой с помощью `-XX:DiagnoseSyncOnValueBasedClasses`.[^jep390]

## Частые ошибки и заблуждения

- **«`final` делает объект неизменяемым».** Он делает так, что переменная всегда ссылается на один и тот же объект; состояние объекта по-прежнему может меняться.[^jls-4-12-4]
- **«Класс, у которого все поля `final`, неизменяем».** Нет, если поле ссылается на изменяемый объект, который сохранил вызывающий код или который отдаёт геттер (`LeakyOrder`).[^tut-strategy][^sec-6-2]
- **«`Collections.unmodifiableList` даёт мне неизменяемую копию».** Он даёт представление; изменения исходного списка в нём видны.[^collections-unmodifiablelist][^collection-views]
- **«`List.of` и `List.copyOf` делают элементы неизменяемыми».** Они делают немодифицируемым список; изменяемые элементы по-прежнему могут меняться.[^list-unmodifiable][^collection-unmodifiable]
- **«Records неизменяемы».** Они неизменяемы поверхностно: копируйте изменяемые компоненты в компактном конструкторе.[^record-class][^jls-8-10-4-2]
- **«Сначала проверить аргумент, потом скопировать».** Сначала скопируйте, потом проверьте копию; иначе вызывающий код может изменить значение между проверкой и использованием.[^sec-5-1][^sec-6-3]
- **«Неизменяемым объектам вообще не нужна синхронизация».** Самому объекту она не нужна, но другой поток всё равно должен получить ссылку через связь happens-before, например через `volatile`-поле или конкурентную коллекцию, чтобы наверняка её увидеть.[^jsr133-faq][^concurrent-memory]
- **«`final`-поля никогда не видны со значениями по умолчанию».** Видны, если `this` утёк из конструктора.[^jls-17-5][^jsr133-faq]
- **«Неизменяемость всегда слишком медленная».** Копии немодифицируемых списков часто пропускаются, а цена обычно — один небольшой объект на изменение; измерьте, прежде чем заменять объект-значение изменяемым.[^list-copyof][^tut-immutable]

## На собеседовании

### Junior

- Что такое неизменяемый объект? Приведите примеры из JDK.
- Чем `final`-переменная отличается от неизменяемого объекта?
- Почему `balance.add(fee);` оставляет `balance` без изменений?
- Почему `String` неизменяем и что это даёт?

### Middle

- Как сделать класс неизменяемым? Пройдитесь по каждому правилу и объясните, зачем оно нужно.
- Что такое защитная копия? Когда копировать на входе, а когда на выходе?
- Чем отличаются `Collections.unmodifiableList`, `List.copyOf` и `List.of`?
- Неизменяем ли record? Как сделать неизменяемым record с компонентом типа `List`?
- Почему неизменяемый класс может кэшировать свой хеш-код, а изменяемый — нет?

### Senior

- Почему неизменяемые объекты потокобезопасны? Что именно гарантирует JLS §17.5 и при каком условии?
- Неизменяемый `Quote` в продакшене иногда виден с валютой `null`. Что вы будете искать?
- Нужны ли всё равно `volatile` или блокировка, чтобы разделить неизменяемый объект между потоками?
- Спроектируйте тип `Money`. Почему `BigDecimal` и `Currency` и как сохранить корректность `equals`?
- Проводку провели с неверной суммой. Вы её обновите? Что вместо этого делает неизменяемый дизайн?
- Когда неизменяемость обходится слишком дорого и что использовать вместо неё?

## Проверьте себя

### Junior

- [ ] Я могу объяснить, что такое неизменяемый объект и почему `final` у переменной не делает объект неизменяемым
- [ ] Я могу пользоваться `String`, `BigDecimal` и `LocalDate`, не теряя результат операции

### Middle

- [ ] Я могу написать неизменяемый класс с защитными копиями на входе и на выходе и проверять данные после копирования
- [ ] Я могу выбрать между немодифицируемым представлением, `List.copyOf` и `List.of` и сказать, что делает каждый из них, когда меняется источник или элемент
- [ ] Я могу сделать неизменяемым record с изменяемым компонентом с помощью компактного конструктора

### Senior

- [ ] Я могу объяснить гарантию final-полей из JLS §17.5, её условие и то, что всё ещё требуется для публикации
- [ ] Я могу спроектировать `Money` и проводку как объекты-значения и найти утечки изменяемости через геттеры, массивы и `Date`
- [ ] Я могу оценить, когда копирование и выделение памяти обходятся слишком дорого, и выбрать альтернативу

## Что почитать дальше

- [The Java Tutorials: A Strategy for Defining Immutable Objects](https://docs.oracle.com/javase/tutorial/essential/concurrency/imstrat.html): рецепт с разобранным примером
- [Secure Coding Guidelines for Java SE, раздел 6: Mutability](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6): защитные копии, немодифицируемые коллекции, типы, допускающие подклассы
- [JLS §17.5 final Field Semantics](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.5): гарантия потокобезопасности неизменяемых объектов
- [JSR 133 (Java Memory Model) FAQ](https://www.cs.umd.edu/~pugh/java/memoryModel/jsr-133-faq.html#finalRight): как работают final-поля, от Джереми Мэнсона и Брайана Гётца
- [`Collection` (Java SE 21 API): Unmodifiable Collections и Unmodifiable View Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#unmodifiable): точные термины
- [Martin Fowler: ValueObject](https://martinfowler.com/bliki/ValueObject.html): объекты-значения и ошибки алиасинга

[^tut-immutable]: [The Java Tutorials: Immutable Objects (Concurrency lesson; written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/concurrency/immutable.html)
[^tut-syncrgb]: [The Java Tutorials: A Synchronized Class Example (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/concurrency/syncrgb.html)
[^tut-strategy]: [The Java Tutorials: A Strategy for Defining Immutable Objects (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/concurrency/imstrat.html)
[^sec-5-1]: [Secure Coding Guidelines for Java SE, Guideline 5-1 / INPUT-1: Validate inputs ("input validation must occur after any defensive copying")](https://www.oracle.com/java/technologies/javase/seccodeguide.html#5)
[^sec-6-1]: [Secure Coding Guidelines for Java SE, Guideline 6-1 / MUTABLE-1: Prefer immutability for value types](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6)
[^sec-6-2]: [Secure Coding Guidelines for Java SE, Guideline 6-2 / MUTABLE-2: Create copies of mutable output values](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6)
[^sec-6-3]: [Secure Coding Guidelines for Java SE, Guideline 6-3 / MUTABLE-3: Create safe copies of mutable and subclassable input values](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6)
[^sec-6-12]: [Secure Coding Guidelines for Java SE, Guideline 6-12 / MUTABLE-12: Do not expose modifiable collections](https://www.oracle.com/java/technologies/javase/seccodeguide.html#6)
[^sec-8-3]: [Secure Coding Guidelines for Java SE, Guideline 8-3 / SERIAL-3: View deserialization the same as object construction](https://www.oracle.com/java/technologies/javase/seccodeguide.html#8)
[^jls-4-12-4]: [Java Language Specification, Java SE 21, §4.12.4 `final` Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4)
[^jls-8-10-3]: [Java Language Specification, Java SE 21, §8.10.3 Record Members (component fields, accessor methods, `equals`)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.3)
[^jls-8-10-4-2]: [Java Language Specification, Java SE 21, §8.10.4.2 Compact Canonical Constructors](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.4.2)
[^jls-10-7]: [Java Language Specification, Java SE 21, §10.7 Array Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.7)
[^jls-17-5]: [Java Language Specification, Java SE 21, §17.5 `final` Field Semantics](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.5)
[^jls-17-5-1]: [Java Language Specification, Java SE 21, §17.5.1 Semantics of `final` Fields (freeze)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.5.1)
[^jls-17-7]: [Java Language Specification, Java SE 21, §17.7 Non-Atomic Treatment of `double` and `long`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.7)
[^jls-17-5-3]: [Java Language Specification, Java SE 21, §17.5.3 Subsequent Modification of `final` Fields](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.5.3)
[^string-class]: [String (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html)
[^stringbuilder]: [StringBuilder (Java SE 21 API): "A mutable sequence of characters"](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StringBuilder.html)
[^record-class]: [Record (Java SE 21 API): class description (shallowly immutable; serializable records)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html)
[^valuebased]: [Value-based Classes (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/doc-files/ValueBased.html)
[^field-set]: [Field.set(Object, Object) (Java SE 21 API): write access to `final` fields](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Field.html#set(java.lang.Object,java.lang.Object))
[^hashset-api]: [HashSet (Java SE 21 API): class description, "backed by a hash table (actually a HashMap instance)"](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html)
[^object-hashcode]: [Object.hashCode() (Java SE 21 API): the general contract](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#hashCode())
[^collection-unmodifiable]: [Collection (Java SE 21 API): Unmodifiable Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#unmodifiable)
[^collection-views]: [Collection (Java SE 21 API): Unmodifiable View Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#unmodview)
[^collections-unmodifiablelist]: [Collections.unmodifiableList(List) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#unmodifiableList(java.util.List))
[^list-unmodifiable]: [List (Java SE 21 API): Unmodifiable Lists](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#unmodifiable)
[^list-copyof]: [List.copyOf(Collection) (Java SE 21 API), since 10](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#copyOf(java.util.Collection))
[^map-mutable-keys]: [Map (Java SE 21 API): class description (mutable objects as keys)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html)
[^stream-tolist]: [Stream.toList() (Java SE 21 API), since 16](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#toList())
[^collectors-tolist]: [Collectors.toList() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#toList())
[^bigdecimal-class]: [BigDecimal (Java SE 21 API): class description and declaration](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html)
[^bigdecimal-setscale]: [BigDecimal.setScale(int, RoundingMode) (Java SE 21 API): API Note](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#setScale(int,java.math.RoundingMode))
[^bigdecimal-setscale-int]: [BigDecimal.setScale(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#setScale(int))
[^bigdecimal-equals]: [BigDecimal.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#equals(java.lang.Object))
[^currency-class]: [Currency (Java SE 21 API): class description, getInstance(String), getDefaultFractionDigits(), toString()](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Currency.html)
[^date-settime]: [Date.setTime(long) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Date.html#setTime(long))
[^time-package]: [java.time package summary (Java SE 21 API): immutability and method prefixes](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/package-summary.html)
[^localdate-class]: [LocalDate (Java SE 21 API): class description (immutable and thread-safe; value-based)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/LocalDate.html)
[^localdate-plusdays]: [LocalDate.plusDays(long) and minusDays(long) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/LocalDate.html#plusDays(long))
[^instant-class]: [Instant (Java SE 21 API): class description (immutable and thread-safe)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/Instant.html)
[^objects-requirenonnull]: [Objects.requireNonNull(T, String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#requireNonNull(T,java.lang.String))
[^concurrent-memory]: [java.util.concurrent (Java SE 21 API): Memory Consistency Properties](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html#MemoryVisibility)
[^httprequest]: [HttpRequest (Java SE 21 API, module java.net.http): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.net.http/java/net/http/HttpRequest.html)
[^jep390]: [JEP 390: Warnings for Value-Based Classes (JDK 16), Description](https://openjdk.org/jeps/390)
[^jep395]: [JEP 395: Records (JDK 16), Description: compact canonical constructors](https://openjdk.org/jeps/395)
[^jep500]: [JEP 500: Prepare to Make Final Mean Final (JDK 26), Summary and Description](https://openjdk.org/jeps/500)
[^string-hash-source]: [OpenJDK jdk17u, `java/lang/String.java`: fields `hash` and `hashIsZero`, `hashCode()`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/String.java)
[^hashmap-getnode]: [OpenJDK jdk17u, `java/util/HashMap.java`: `getNode`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^immutablecollections-source]: [OpenJDK jdk17u, `java/util/ImmutableCollections.java`: `listCopy`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/ImmutableCollections.java)
[^jsr133-faq]: [Jeremy Manson and Brian Goetz, JSR 133 (Java Memory Model) FAQ (2004): "How do final fields work under the new JMM?"](https://www.cs.umd.edu/~pugh/java/memoryModel/jsr-133-faq.html#finalRight)
[^fowler-vo]: [Martin Fowler, ValueObject (bliki)](https://martinfowler.com/bliki/ValueObject.html)
[^fowler-entry]: [Martin Fowler, Accounting Entry (Patterns for Accounting)](https://martinfowler.com/eaaDev/AccountingEntry.html)
[^fowler-reversal]: [Martin Fowler, Reversal Adjustment (Patterns for Accounting)](https://martinfowler.com/eaaDev/ReversalAdjustment.html)
