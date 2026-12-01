---
id: java.core-apis.lambdas-and-streams
lang: ru
title: "Лямбды, функциональные интерфейсы и стримы"
outcomes:
  junior:
    - "Писать лямбды и ссылки на методы для интерфейсов java.util.function и объяснять целевую типизацию и захват фактически финальных переменных"
    - "Строить конвейеры стримов из filter, map и терминальной операции вроде toList, collect или forEach и объяснять ленивость и однократное использование"
    - "Использовать Optional как возвращаемое значение с map, orElse, orElseGet и orElseThrow вместо get()"
  middle:
    - "Агрегировать данные коллекторами: toMap с функцией слияния, groupingBy и partitioningBy с нижестоящими коллекторами, joining"
    - "Применять flatMap, reduce, операции с состоянием и короткозамыкающие операции, примитивные стримы и объяснять правила о побочных эффектах, невмешательстве и отсутствии состояния"
    - "Обрабатывать проверяемые исключения в лямбдах и объяснять, чем лямбды отличаются от анонимных классов по this, области видимости и моменту вычисления"
  senior:
    - "Решать, когда параллельный стрим помогает, и объяснять общий ForkJoinPool, порядок следования и почему блокирующему вводу-выводу там не место"
    - "Объяснять, как javac и JVM реализуют лямбды (invokedynamic, LambdaMetafactory), и читать трассировки стека из конвейеров стримов"
    - "Писать корректные денежные агрегаты и проверки на дубликаты со стримами, используя редукцию BigDecimal и функции слияния toMap"
translation_of: README.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-12-01
  checked_by: [verify-content]
---

# Лямбды, функциональные интерфейсы и стримы

> **Зачем это нужно:** лямбды и стримы позволяют коду на Java фильтровать, преобразовывать и агрегировать коллекции, описывая, что сделать, а не записывая цикл, а собственные API JDK принимают функциональные интерфейсы как параметры.[^tut-streams][^func-pkg] Junior пишет и читает конвейеры каждый день. Middle выбирает нужный коллектор и знает правила, которые сохраняют конвейер корректным. Senior решает, поможет ли параллельный стрим, читает трассировку стека, проходящую через конвейер, и следит, чтобы денежные итоги и проверки на дубликаты были точными.

## TL;DR

- **Лямбда-выражение** (lambda expression) похоже на метод без имени: параметры и тело. Собственного типа у него нет; его **целевой тип** (target type) должен быть функциональным интерфейсом, то есть интерфейсом с одним абстрактным методом.[^jls-15-27][^jls-15-27-3] **Ссылка на метод** (method reference, `String::length`) ссылается на существующий метод или конструктор; Java Tutorials описывают ссылки на методы как компактные лямбды для методов, у которых уже есть имя.[^jls-15-13][^tut-methodref]
- Лямбда может использовать локальные переменные окружающего кода, только если они **final или фактически финальные** (effectively final), а `this` внутри лямбды означает то же, что и снаружи.[^jls-15-27-2]
- **Конвейер стрима** (stream pipeline) — это источник, ноль или больше **промежуточных** операций (`filter`, `map`) и одна **терминальная** операция (`toList`, `collect`, `forEach`). Промежуточные операции ленивы: ничего не выполняется, пока не начнётся терминальная операция, и стрим можно пройти только один раз.[^stream-ops][^stream-pkg]
- `Collectors.toMap` бросает `IllegalStateException` на повторяющемся ключе, если не передать функцию слияния (merge function); `groupingBy` и `partitioningBy` принимают нижестоящие коллекторы (downstream collector), например `counting()` и `mapping(…)`.[^collectors-tomap][^collectors-groupingby-downstream]
- Поведенческие параметры (behavioral parameter) не должны изменять источник стрима, и им следует быть без состояния; побочные эффекты не рекомендуются, а некоторые из них могут вообще не выполниться.[^non-interference][^statelessness][^side-effects]
- `Optional` предназначен в первую очередь как **возвращаемый тип** для «нет результата»; вместо `get()` предпочитайте `orElseThrow()`, а когда значение по умолчанию дорогое, используйте `orElseGet`.[^optional-api][^optional-get][^devjava-optionals]
- Параллельные стримы работают на фреймворке fork/join (в JDK 17 — в общем `ForkJoinPool`, который совместно использует вся JVM); они не становятся быстрее автоматически и требуют ассоциативных функций без состояния, не вмешивающихся в источник.[^tut-forkjoin][^forkjoinpool][^tut-parallel][^reduction]

## Junior: лямбды, ссылки на методы и первые конвейеры

### От анонимного класса к лямбде

Чтобы передать поведение в метод без лямбд, пишут анонимный класс; Java Tutorials показывают, как лямбда-выражение заменяет его меньшим объёмом кода.[^tut-lambda] Лямбда-выражение похоже на метод: у него есть список формальных параметров и тело, которое является выражением или блоком.[^jls-15-27] Вот три способа отсортировать идентификаторы платежей по длине:

```java title="FirstLambda.java"
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public class FirstLambda {
    public static void main(String[] args) {
        List<String> ids = new ArrayList<>(List.of("TX-300", "TX-1", "TX-20"));

        Comparator<String> byLengthOld = new Comparator<String>() {   // anonymous class
            @Override
            public int compare(String a, String b) {
                return Integer.compare(a.length(), b.length());
            }
        };
        Comparator<String> byLength = (a, b) -> Integer.compare(a.length(), b.length());
        Comparator<String> byLengthRef = Comparator.comparingInt(String::length);

        ids.sort(byLengthOld);
        System.out.println(ids);
        ids.sort(byLength.reversed());
        System.out.println(ids);
        ids.sort(byLengthRef);
        System.out.println(ids);
    }
}
```

Вывод:

```text
[TX-1, TX-20, TX-300]
[TX-300, TX-20, TX-1]
[TX-1, TX-20, TX-300]
```

У синтаксиса есть несколько форм, все из JLS §15.27:[^jls-15-27]

| Форма | Пример | Значение |
|-------|--------|----------|
| Без параметров | `() -> 42` | Скобки обязательны |
| Один параметр с выводимым типом | `x -> x + 1` | Скобки необязательны |
| Несколько параметров | `(a, b) -> a + b` | Типы выводятся |
| Объявленные типы | `(int a, int b) -> a + b` | Смешивать объявленные и выводимые типы в одном списке нельзя |
| Тело-блок | `x -> { return x + 1; }` | Нужен `return`, когда ожидается значение |

Вычисление лямбда-выражения только создаёт объект; тело выполняется позже, когда вызывают метод функционального интерфейса.[^jls-15-27]

### Целевая типизация: лямбде нужен функциональный интерфейс

У лямбды нет собственного типа. Она может стоять только в контексте присваивания, в контексте вызова (как аргумент метода) или в контексте приведения типа, а её тип — это тип функционального интерфейса, которому её присваивают, он называется **целевым типом**.[^jls-15-27][^jls-15-27-3][^func-pkg] У функционального интерфейса ровно один абстрактный метод; определение и `@FunctionalInterface` разбирает урок [Интерфейсы и абстрактные классы](../../02-oop/interfaces-and-abstract-classes/). Поэтому один и тот же текст может стать двумя разными объектами:

```java title="TargetType.java"
import java.util.function.Function;
import java.util.function.Predicate;

public class TargetType {
    public static void main(String[] args) {
        Predicate<String> isBlank = s -> s.isBlank();          // boolean test(String)
        Function<String, Integer> length = s -> s.length();    // Integer apply(String)
        Function<String, Boolean> isBlank2 = s -> s.isBlank(); // same text, other target type

        System.out.println(isBlank.test("  "));
        System.out.println(length.apply("TX-1"));
        System.out.println(isBlank2.apply("TX-1"));
    }
}
```

Вывод:

```text
true
4
false
```

Без функционального интерфейса в качестве цели код не компилируется.[^jls-15-27-3] `Object task = () -> System.out.println("run");` даёт с javac 17:

```text
NoTarget.java:3: error: incompatible types: Object is not a functional interface
        Object task = () -> System.out.println("run");
                      ^
```

### Захваченные переменные должны быть фактически финальными

Лямбда может читать локальные переменные и параметры метода, в котором она находится, но только если они **final или фактически финальные**.[^jls-15-27-2] Локальная переменная с инициализатором фактически финальна, если ей больше ничего не присваивают и её не увеличивают и не уменьшают операторами инкремента и декремента.[^jls-4-12-4] На поля это правило не распространяется: ограничение касается локальных переменных, формальных параметров и параметров исключений.[^jls-15-27-2]

```java title="Capture.java"
import java.util.List;
import java.util.function.Predicate;

public class Capture {
    private int checked = 0;                       // a field, not a local variable

    void run(List<Long> amounts) {
        long limit = 10_000;                       // effectively final: never reassigned
        Predicate<Long> overLimit = amount -> {
            checked++;                             // allowed: this.checked is a field
            return amount > limit;
        };
        for (Long amount : amounts) {
            System.out.println(amount + " over limit: " + overLimit.test(amount));
        }
        System.out.println("checked " + checked);
    }

    public static void main(String[] args) {
        new Capture().run(List.of(500L, 25_000L));
    }
}
```

Вывод:

```text
500 over limit: false
25000 over limit: true
checked 2
```

Если добавить `limit = 20_000;` после лямбды, `limit` перестаёт быть фактически финальной, и javac 17 отклоняет лямбду:

```text
CaptureError.java:6: error: local variables referenced from a lambda expression must be final or effectively final
        Predicate<Long> overLimit = amount -> amount > limit;
                                                       ^
```

JLS объясняет причину: захват локальных переменных, которые продолжают меняться, скорее всего привёл бы к проблемам конкурентности.[^jls-15-27-2] Переменная расширенного цикла `for` — новая переменная на каждой итерации, поэтому лямбда может её захватить; счётчик `i` классического цикла `for` увеличивается, поэтому захватить его нельзя.[^jls-15-27-2]

Внутри тела лямбды `this` и `super` означают то же, что и в окружающем коде.[^jls-15-27-2] В `Capture` выражение `checked++` изменяет поле того объекта `Capture`, который вызвал `run`. Слой Middle сравнивает это с анонимными классами.

### Ссылки на методы: четыре вида

Когда лямбда только вызывает уже существующий метод, Java Tutorials советуют сослаться на этот метод по имени с помощью ссылки на метод. Они называют четыре вида:[^tut-methodref]

| Вид | Синтаксис | Эквивалентная лямбда |
|-----|-----------|----------------------|
| Статический метод | `Integer::parseInt` | `s -> Integer.parseInt(s)` |
| Метод экземпляра конкретного объекта | `audit::add` | `x -> audit.add(x)` |
| Метод экземпляра произвольного объекта данного типа | `BigDecimal::add` | `(a, b) -> a.add(b)` |
| Конструктор | `BigDecimal::new`, `ArrayList::new` | `s -> new BigDecimal(s)`, `() -> new ArrayList<>()` |

В третьем виде первый параметр функционального интерфейса становится объектом, у которого вызывается метод, а остальные параметры — его аргументами.[^jls-15-13-3] Когда метод перегружен, нужную перегрузку выбирают типы параметров функционального интерфейса.[^jls-15-13]

```java title="MethodRefs.java"
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.function.BinaryOperator;
import java.util.function.Consumer;
import java.util.function.Function;
import java.util.function.Supplier;

public class MethodRefs {
    public static void main(String[] args) {
        Function<String, Integer> parseInt = Integer::parseInt;       // 1. static method
        List<String> audit = new ArrayList<>();
        Consumer<String> record = audit::add;                         // 2. method of a particular object
        BinaryOperator<BigDecimal> add = BigDecimal::add;             // 3. method of an arbitrary object
        Function<String, BigDecimal> parseAmount = BigDecimal::new;   // 4. constructor
        Supplier<List<String>> newList = ArrayList::new;              // 4. constructor, no arguments

        System.out.println(parseInt.apply("42") + 1);
        record.accept("TX-1 approved");
        System.out.println(audit);
        System.out.println(add.apply(parseAmount.apply("10.50"), new BigDecimal("0.25")));
        System.out.println(newList.get().isEmpty());
    }
}
```

Вывод:

```text
43
[TX-1 approved]
10.75
true
```

JLS также допускает `super::method` и конструкторы массивов, например `int[]::new`.[^jls-15-13]

### Функциональные интерфейсы java.util.function

В `java.util.function` есть функциональные интерфейсы общего назначения, которые использует сам JDK и которых хватает для типичных задач, поэтому объявлять свои приходится редко.[^func-pkg] Основные формы:[^func-pkg]

| Интерфейс | Метод | Форма | Где обычно встречается |
|-----------|-------|-------|------------------------|
| `Function<T, R>` | `R apply(T t)` | из T в R | `map` |
| `Predicate<T>` | `boolean test(T t)` | из T в boolean | `filter`, `removeIf` |
| `Consumer<T>` | `void accept(T t)` | из T в ничто | `forEach` |
| `Supplier<T>` | `T get()` | из ничего в T | `orElseGet`, фабрики |
| `UnaryOperator<T>` | `T apply(T t)` | расширяет `Function<T, T>` | `Stream.iterate` |
| `BinaryOperator<T>` | `T apply(T t, T u)` | расширяет `BiFunction<T, T, T>` | `reduce` |

Префикс `Bi` добавляет второй параметр (`BiFunction<T, U, R>`). Примитивные специализации избегают упаковки и следуют схеме именования: `IntPredicate` принимает `int`, `ToLongFunction<T>` возвращает `long`, `IntToDoubleFunction` делает и то и другое.[^func-pkg] У интерфейсов есть и методы по умолчанию для их комбинирования: `Function.andThen` и `compose`, `Predicate.and`, `or` и `negate`.[^function-api][^predicate-api]

```java title="CoreInterfaces.java"
import java.util.function.BinaryOperator;
import java.util.function.Function;
import java.util.function.IntPredicate;
import java.util.function.Predicate;
import java.util.function.Supplier;
import java.util.function.UnaryOperator;

public class CoreInterfaces {
    public static void main(String[] args) {
        Function<String, String> trim = String::trim;
        Function<String, String> normalize = trim.andThen(String::toUpperCase);
        UnaryOperator<Long> addFee = cents -> cents + 30;
        BinaryOperator<Long> sum = Long::sum;
        Predicate<String> isIban = s -> s.startsWith("DE");
        Predicate<String> isForeign = isIban.negate();
        IntPredicate isEven = n -> n % 2 == 0;                 // int in, no boxing
        Supplier<String> newId = () -> "TX-" + 1001;

        System.out.println(normalize.apply("  eur "));
        System.out.println(addFee.apply(1_000L));
        System.out.println(sum.apply(250L, 750L));
        System.out.println(isForeign.test("FR7630006000011234567890189"));
        System.out.println(isEven.test(7));
        System.out.println(newId.get());
    }
}
```

Вывод:

```text
EUR
1030
1000
true
false
TX-1001
```

Методы коллекций из урока [Коллекции: List, Set, Map и Queue](../collections/) тоже принимают эти интерфейсы: `Collection.removeIf` принимает `Predicate`, `Iterable.forEach` — `Consumer`, `Map.forEach` — `BiConsumer`, `Map.computeIfAbsent` — `Function`, а `Map.merge` — `BiFunction`.[^collection-removeif][^iterable-foreach][^map-api] `Iterable.forEach` выполняет действие в порядке итерации, если этот порядок задан.[^iterable-foreach]

### Компараторы из лямбд

`Comparator` — функциональный интерфейс, со статическими методами и методами по умолчанию, которые строят компараторы из функций извлечения ключа.[^comparator] `Comparator.comparing` принимает `Function<? super T, ? extends U>`, извлекающую ключ типа `Comparable`; эти wildcard-типы объясняет урок [Обобщённые типы (generics)](../generics/). `thenComparing` добавляет сравнение для равных элементов, а `reversed()` меняет порядок на обратный.[^comparator]

```java title="SortPayments.java"
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public class SortPayments {
    record Payment(String id, String currency, long amountCents) {}

    public static void main(String[] args) {
        List<Payment> payments = new ArrayList<>(List.of(
                new Payment("TX-1", "USD", 900),
                new Payment("TX-2", "EUR", 700),
                new Payment("TX-3", "EUR", 900)));

        payments.sort(Comparator.comparing(Payment::currency)
                .thenComparing(Payment::amountCents, Comparator.reverseOrder()));
        payments.forEach(p -> System.out.println(p));

        payments.sort(Comparator.comparingLong(Payment::amountCents).reversed());
        System.out.println(payments.get(0).id());
    }
}
```

Вывод:

```text
Payment[id=TX-3, currency=EUR, amountCents=900]
Payment[id=TX-2, currency=EUR, amountCents=700]
Payment[id=TX-1, currency=USD, amountCents=900]
TX-3
```

`comparingLong` принимает `ToLongFunction`, поэтому ключ извлекается как примитивный `long`.[^comparator][^func-pkg]

### Стримы: источник, промежуточные операции, терминальная операция

Стрим (stream) — не структура данных: он переносит элементы из источника, например коллекции, массива или функции-генератора, через конвейер операций и не изменяет свой источник.[^stream-pkg] У конвейера три части:[^stream-ops][^tut-streams]

1. **Источник**: `payments.stream()`, `Stream.of(…)`, `Arrays.stream(array)`.
2. Ноль или больше **промежуточных операций** (intermediate operation), например `filter` и `map`. Каждая возвращает новый стрим.[^stream-ops]
3. Одна **терминальная операция** (terminal operation), например `toList()`, `collect(…)`, `forEach(…)`, `count()` или `sum()`, которая даёт результат или побочный эффект.[^stream-ops][^stream-api]

Диаграмма показывает конвейер из следующего примера: список — источник, два фильтра и `map` — промежуточные операции, а `toList()` — терминальная операция, которая выдаёт результат.[^stream-ops]

```mermaid
flowchart LR
  src["payments.stream()"] -->|"элементы"| f1["filter: EUR"]
  f1 -->|"подходящие"| f2["filter: больше 1000"]
  f2 -->|"подходящие"| m["map: id"]
  m -->|"идентификаторы"| t["toList()"]
  t -->|"возвращает"| r["список String"]
```

```java title="FirstPipeline.java"
import java.util.List;

public class FirstPipeline {
    record Payment(String id, String currency, long amountCents) {}

    public static void main(String[] args) {
        List<Payment> payments = List.of(
                new Payment("TX-1", "EUR", 1_500),
                new Payment("TX-2", "USD", 900),
                new Payment("TX-3", "EUR", 25_000));

        List<String> bigEuroIds = payments.stream()           // source
                .filter(p -> p.currency().equals("EUR"))      // intermediate
                .filter(p -> p.amountCents() > 1_000)         // intermediate
                .map(Payment::id)                             // intermediate
                .toList();                                    // terminal
        System.out.println(bigEuroIds);

        long euroTotal = payments.stream()
                .filter(p -> p.currency().equals("EUR"))
                .mapToLong(Payment::amountCents)
                .sum();
        System.out.println(euroTotal);

        payments.stream().map(Payment::id).forEach(System.out::println);
        System.out.println(payments.size());                  // the source is unchanged
    }
}
```

Вывод:

```text
[TX-1, TX-3]
26500
TX-1
TX-2
TX-3
3
```

`Stream.toList()` (Java 16+) возвращает **немодифицируемый** список в порядке следования (encounter order); любой метод-мутатор бросает `UnsupportedOperationException`.[^stream-tolist] Почему это важно, показывает урок [Неизменяемые объекты](../../02-oop/immutability/). Java Tutorials называют операции конвейера агрегатными операциями и отмечают отличие от цикла: они используют **внутреннюю итерацию**, поэтому ваш код говорит, *что* сделать с элементами, а JDK решает, *как* их перебирать.[^tut-streams]

### Ленивость и однократное использование

Промежуточные операции всегда ленивы: вызов `filter` лишь строит новый стрим, а обход источника не начинается, пока не выполнится терминальная операция.[^stream-ops] После терминальной операции конвейер считается израсходованным и больше не может использоваться; реализация стрима может бросить `IllegalStateException`, если обнаружит повторное использование.[^stream-ops][^stream-api]

```java title="Laziness.java"
import java.util.List;
import java.util.stream.Stream;

public class Laziness {
    public static void main(String[] args) {
        Stream<String> pipeline = Stream.of("TX-1", "TX-2", "TX-3")
                .filter(id -> {
                    System.out.println("filter " + id);
                    return !id.equals("TX-2");
                })
                .map(id -> {
                    System.out.println("map " + id);
                    return id.toLowerCase();
                });
        System.out.println("pipeline built");

        List<String> result = pipeline.toList();               // the terminal operation runs it
        System.out.println(result);

        try {
            pipeline.toList();                                 // second use of the same stream
        } catch (IllegalStateException e) {
            System.out.println("IllegalStateException: " + e.getMessage());
        }
    }
}
```

Вывод в JDK 17:

```text
pipeline built
filter TX-1
map TX-1
filter TX-2
filter TX-3
map TX-3
[tx-1, tx-3]
IllegalStateException: stream has already been operated upon or closed
```

До `toList()` ничего не было напечатано. Затем каждый элемент прошёл через `filter` и `map` до того, как начался следующий: документация пакета описывает это как слияние операций в один проход по данным.[^stream-ops] Чтобы пройти данные ещё раз, получите у источника новый стрим.[^stream-ops]

### Optional: результат, которого может не быть

`Optional<T>` — контейнер, который может содержать значение, отличное от `null`, а может и не содержать.[^optional-api] В его API note сказано, что он предназначен в первую очередь для использования как возвращаемый тип метода там, где явно нужно представить «нет результата» и где `null` скорее всего приведёт к ошибкам, и что переменная типа `Optional` сама никогда не должна быть `null`.[^optional-api] Такой объект возвращают операции стримов, например `findFirst()`.[^stream-findfirst]

```java title="OptionalBasics.java"
import java.util.List;
import java.util.Optional;

public class OptionalBasics {
    record Account(String id, String ownerEmail) {}

    static final List<Account> ACCOUNTS = List.of(
            new Account("ACC-1", "ann@example.com"),
            new Account("ACC-2", null));

    static Optional<Account> findAccount(String id) {
        return ACCOUNTS.stream().filter(a -> a.id().equals(id)).findFirst();
    }

    public static void main(String[] args) {
        System.out.println(findAccount("ACC-1").map(Account::ownerEmail).orElse("no email"));
        System.out.println(findAccount("ACC-2").map(Account::ownerEmail).orElse("no email"));
        System.out.println(findAccount("ACC-9").isPresent());
        findAccount("ACC-1").ifPresent(a -> System.out.println("found " + a.id()));
        try {
            Account a = findAccount("ACC-9")
                    .orElseThrow(() -> new IllegalArgumentException("unknown account ACC-9"));
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

Вывод:

```text
ann@example.com
no email
false
found ACC-1
unknown account ACC-9
```

`map` применяет функцию к значению, если оно есть, и возвращает пустой `Optional`, если функция вернула `null`; поэтому для `ACC-2` напечатано «no email».[^optional-map] `orElse` возвращает значение или заданное значение по умолчанию, `ifPresent` выполняет действие, только когда значение есть, а `orElseThrow(supplier)` бросает исключение, которое создаёт поставщик.[^optional-orelse][^optional-ifpresent][^optional-orelsethrow-supplier]

Используйте `Optional` так, как он задуман:

- Возвращайте его из методов, у которых может не быть результата; никогда не возвращайте `null` из метода с возвращаемым типом `Optional`.[^optional-api]
- `get()` бросает `NoSuchElementException`, когда значения нет, и в его API note предпочтительной альтернативой названа `orElseThrow()` (Java 10+).[^optional-get][^optional-orelsethrow]
- Учебник Oracle на dev.java перечисляет правила для `Optional`, среди них: «Do not use optional in fields, method parameters, collections, and maps» («Не используйте optional в полях, параметрах методов, коллекциях и map»).[^devjava-optionals] Поле или параметр типа `Optional` сами могут содержать `null`, чего, согласно API note, у переменной типа `Optional` быть не должно, а тот же учебник напоминает, что объекты `Optional` не сериализуемы.[^optional-api][^devjava-optionals]

## Middle: коллекторы, редукция и правила, на которых держатся стримы

### Коллекторы: toMap, groupingBy, partitioningBy

`collect(Collector)` выполняет **изменяемую редукцию** (mutable reduction): накапливает элементы в контейнер, например `List`, `Map` или `StringBuilder`.[^stream-collect][^mutable-reduction] В `Collectors` есть готовые коллекторы, и многие из них принимают **нижестоящий** коллектор, который сводит элементы каждой группы.[^mutable-reduction][^collectors-groupingby-downstream]

| Коллектор | Результат |
|-----------|-----------|
| `toList()`, `toSet()`, `toCollection(ArrayList::new)` | Коллекция; `toList()` не даёт гарантий насчёт типа или изменяемости списка[^collectors-tolist] |
| `toMap(keyFn, valueFn)` | Map; `IllegalStateException` на повторяющемся ключе[^collectors-tomap] |
| `toMap(keyFn, valueFn, mergeFn)` | Map; значения для равных ключей объединяет `mergeFn`[^collectors-tomap-merge] |
| `groupingBy(classifier)` | `Map<K, List<T>>`[^collectors-groupingby] |
| `groupingBy(classifier, downstream)` | `Map<K, D>`, каждая группа сведена коллектором `downstream`[^collectors-groupingby-downstream] |
| `partitioningBy(predicate)` | `Map<Boolean, List<T>>`, в которой всегда есть оба ключа[^collectors-partitioningby] |
| `counting()`, `summingLong(…)`, `mapping(fn, downstream)`, `joining(",")` | Типичные нижестоящие коллекторы[^collectors-counting][^collectors-summinglong][^collectors-mapping][^collectors-joining] |

```java title="CollectorsDemo.java"
import static java.util.stream.Collectors.*;

import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class CollectorsDemo {
    record Payment(String txId, String merchant, long amountCents) {}

    public static void main(String[] args) {
        List<Payment> payments = List.of(
                new Payment("TX-1", "coffee", 450),
                new Payment("TX-2", "books", 1_999),
                new Payment("TX-3", "coffee", 320),
                new Payment("TX-4", "travel", 25_000));

        Map<String, Long> countByMerchant = payments.stream()
                .collect(groupingBy(Payment::merchant, TreeMap::new, counting()));
        Map<String, Long> centsByMerchant = payments.stream()
                .collect(groupingBy(Payment::merchant, TreeMap::new, summingLong(Payment::amountCents)));
        Map<String, String> idsByMerchant = payments.stream()
                .collect(groupingBy(Payment::merchant, TreeMap::new, mapping(Payment::txId, joining(","))));
        Map<Boolean, List<String>> large = payments.stream()
                .collect(partitioningBy(p -> p.amountCents() >= 10_000, mapping(Payment::txId, toList())));

        System.out.println(countByMerchant);
        System.out.println(centsByMerchant);
        System.out.println(idsByMerchant);
        System.out.println("large: " + large.get(true) + ", small: " + large.get(false));
    }
}
```

Вывод:

```text
{books=1, coffee=2, travel=1}
{books=1999, coffee=770, travel=25000}
{books=TX-2, coffee=TX-1,TX-3, travel=TX-4}
large: [TX-4], small: [TX-1, TX-2, TX-3]
```

`groupingBy` не даёт гарантий насчёт типа возвращаемой map,[^collectors-groupingby] поэтому пример передаёт `TreeMap::new` как фабрику map, чтобы получить отсортированные ключи и предсказуемый вывод.[^collectors-groupingby-factory]

На `toMap` реальные данные и подводят. Лента (фид) курсов валют, в которой валюта повторяется, падает на вызове `collect`:

```java title="ToMapDemo.java"
import static java.util.stream.Collectors.toMap;

import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class ToMapDemo {
    record Rate(String currency, String rate) {}

    public static void main(String[] args) {
        List<Rate> feed = List.of(
                new Rate("USD", "1.08"),
                new Rate("GBP", "0.85"),
                new Rate("USD", "1.09"));              // the feed repeats a currency

        try {
            Map<String, String> rates = feed.stream()
                    .collect(toMap(Rate::currency, Rate::rate));
            System.out.println(rates);
        } catch (IllegalStateException e) {
            System.out.println("IllegalStateException: " + e.getMessage());
        }

        Map<String, String> latest = feed.stream()
                .collect(toMap(Rate::currency, Rate::rate,
                        (older, newer) -> newer,           // merge function: keep the later one
                        TreeMap::new));                    // map factory: sorted keys
        System.out.println(latest);
    }
}
```

Вывод в JDK 17:

```text
IllegalStateException: Duplicate key USD (attempted merging values 1.08 and 1.09)
{GBP=0.85, USD=1.09}
```

`toMap` с двумя аргументами бросает `IllegalStateException`, когда среди полученных ключей есть дубликаты по `equals`, и его документация советует использовать форму с тремя аргументами, если дубликаты возможны.[^collectors-tomap] Функция слияния решает, что означает дубликат: оставить первое значение, оставить последнее, сложить их или упасть с собственным сообщением.[^collectors-tomap-merge] Выбор этой функции — бизнес-решение, а не деталь синтаксиса.

### Выбор контейнера для результата

Три способа завершить конвейер списком ведут себя по-разному:

```java title="ToListDemo.java"
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

public class ToListDemo {
    public static void main(String[] args) {
        List<String> ids = Stream.of("TX-1", "TX-2").toList();
        try {
            ids.add("TX-3");
        } catch (UnsupportedOperationException e) {
            System.out.println("toList(): UnsupportedOperationException");
        }
        List<String> mutable = Stream.of("TX-1", "TX-2").collect(Collectors.toCollection(ArrayList::new));
        mutable.add("TX-3");
        System.out.println(mutable);

        System.out.println(Stream.of("TX-1", null).toList());          // null elements are allowed
        try {
            Stream.of("TX-1", null).collect(Collectors.toUnmodifiableList());
        } catch (NullPointerException e) {
            System.out.println("toUnmodifiableList(): NullPointerException");
        }
    }
}
```

Вывод:

```text
toList(): UnsupportedOperationException
[TX-1, TX-2, TX-3]
[TX-1, null]
toUnmodifiableList(): NullPointerException
```

`Stream.toList()` немодифицируем; реализация по умолчанию в `Stream` описана как построенная словно `Collections.unmodifiableList(new ArrayList<>(Arrays.asList(this.toArray())))`, и в JDK 17 она приняла элемент `null`, как показывает вывод.[^stream-tolist] `Collectors.toUnmodifiableList()` (Java 10+) отвергает `null` с `NullPointerException`.[^collectors-tounmodifiablelist] `Collectors.toList()` ничего не обещает насчёт изменяемости, поэтому код, который добавляет элементы в его результат, полагается на поведение, которое API не гарантирует; когда нужен изменяемый список, запросите его явно через `toCollection(ArrayList::new)`.[^collectors-tolist]

### flatMap и reduce

`flatMap` заменяет каждый элемент содержимым стрима, полученного из него: преобразование «один ко многим» с последующим «сплющиванием».[^stream-flatmap] `reduce(identity, accumulator)` сводит все элементы к одному значению. Нейтральный элемент (identity) должен быть нейтральным для аккумулятора (`accumulator.apply(identity, t)` равно `t`), а аккумулятор должен быть **ассоциативным**.[^stream-reduce] Без нейтрального элемента `reduce(accumulator)` возвращает `Optional`, пустой для пустого стрима.[^stream-reduce-optional]

```java title="FlatMapReduce.java"
import java.util.List;
import java.util.Optional;
import java.util.stream.Stream;

public class FlatMapReduce {
    record Order(String id, List<String> skus) {}

    public static void main(String[] args) {
        List<Order> orders = List.of(
                new Order("O-1", List.of("book", "pen")),
                new Order("O-2", List.of()),
                new Order("O-3", List.of("pen", "lamp")));

        List<String> skus = orders.stream()
                .flatMap(o -> o.skus().stream())       // one order -> zero or more SKUs
                .distinct()
                .sorted()
                .toList();
        System.out.println(skus);

        int total = Stream.of(5, 10, 20).reduce(0, Integer::sum);
        Optional<Integer> max = Stream.of(5, 10, 20).reduce(Integer::max);
        Optional<Integer> none = Stream.<Integer>empty().reduce(Integer::max);
        System.out.println(total + " " + max + " " + none);

        System.out.println((0.1 + 0.2) + 0.3);                // grouping changes a double sum
        System.out.println(0.1 + (0.2 + 0.3));
    }
}
```

Вывод в JDK 17:

```text
[book, lamp, pen]
35 Optional[20] Optional.empty
0.6000000000000001
0.6
```

Строковое представление `Optional` — это `toString` из JDK 17; его точный формат не специфицирован.[^optional-tostring] Последние две строки показывают, почему важна ассоциативность. Сложение вещественных чисел ассоциативно, но сложение `double` округляет, поэтому группировка меняет результат. Параллельная редукция группирует элементы иначе, чем последовательная, а документация `summingDouble` предупреждает, что сумма может зависеть от порядка, в котором складываются значения.[^associativity][^collectors-summingdouble] Для денег используйте `long` в минимальных единицах или `BigDecimal`; слой Senior показывает вариант с `BigDecimal`.

### Операции с состоянием и короткозамыкающие операции

Промежуточные операции бывают **без состояния** (stateless; `filter`, `map`: каждый элемент обрабатывается сам по себе) и **с состоянием** (stateful; `distinct`, `sorted`: им могут понадобиться предыдущие элементы, а сортировке нужен весь вход, прежде чем она сможет что-то выдать).[^stream-ops] **Короткозамыкающая** операция (short-circuiting) может завершиться, не обработав весь вход: `limit` и `takeWhile` среди промежуточных, `findFirst`, `anyMatch` и родственные им среди терминальных. Именно короткозамыкающая операция позволяет конвейеру над бесконечным стримом завершиться.[^stream-ops][^stream-limit][^stream-anymatch]

```java title="ShortCircuit.java"
import java.util.stream.Stream;

public class ShortCircuit {
    public static void main(String[] args) {
        int firstOver100 = Stream.iterate(1, n -> n * 2)       // infinite: 1, 2, 4, 8, ...
                .peek(n -> System.out.print(n + " "))
                .filter(n -> n > 100)
                .findFirst()
                .orElseThrow();
        System.out.println("-> " + firstOver100);

        boolean anyRefund = Stream.of("PAY", "REFUND", "PAY", "PAY")
                .peek(t -> System.out.print(t + " "))
                .anyMatch(t -> t.equals("REFUND"));
        System.out.println("-> " + anyRefund);

        String first = Stream.of("TX-2", "TX-3", "TX-1")
                .peek(id -> System.out.print("before " + id + "; "))
                .sorted()                                     // stateful: needs every element
                .peek(id -> System.out.print("after " + id + "; "))
                .findFirst()
                .orElseThrow();
        System.out.println("-> " + first);

        System.out.println(Stream.iterate(1, n -> n <= 1_000, n -> n * 10).toList());
    }
}
```

Вывод в JDK 17:

```text
1 2 4 8 16 32 64 128 -> 128
PAY REFUND -> true
before TX-2; before TX-3; before TX-1; after TX-1; -> TX-1
[1, 10, 100, 1000]
```

`Stream.iterate(seed, f)` бесконечен; `iterate(seed, hasNext, next)` с тремя аргументами (Java 9+) останавливается, как цикл `for`.[^stream-iterate] `Stream.generate(supplier)` бесконечен и неупорядочен.[^stream-generate] На упорядоченных стримах `sorted` и `distinct` устойчивы: равные элементы сохраняют порядок следования, а `distinct` оставляет первый из каждой группы дубликатов.[^stream-sorted][^stream-distinct]

### Примитивные стримы и упаковка

`IntStream`, `LongStream` и `DoubleStream` — стримы примитивных значений.[^stream-pkg] `Stream<Integer>` хранит объекты `Integer`, а при упаковке может понадобиться создать новый объект-обёртку.[^jls-5-1-7] Примитивные стримы добавляют числовые терминальные операции: `sum()`, `average()` (`OptionalDouble`, пустой для пустого стрима) и `summaryStatistics()`. `boxed()` возвращает обратно к `Stream<Long>` или `Stream<Integer>`.[^longstream-sum][^longstream-average][^longstream-boxed]

```java title="PrimitiveStreams.java"
import java.util.List;
import java.util.LongSummaryStatistics;
import java.util.OptionalDouble;
import java.util.stream.IntStream;

public class PrimitiveStreams {
    record Payment(String id, long amountCents) {}

    public static void main(String[] args) {
        List<Payment> payments = List.of(
                new Payment("TX-1", 450), new Payment("TX-2", 1_999), new Payment("TX-3", 320));

        long sum = payments.stream().mapToLong(Payment::amountCents).sum();
        OptionalDouble avg = payments.stream().mapToLong(Payment::amountCents).average();
        LongSummaryStatistics stats = payments.stream()
                .mapToLong(Payment::amountCents).summaryStatistics();
        System.out.println(sum + " " + avg);
        System.out.println(stats.getMin() + " " + stats.getMax() + " " + stats.getCount());

        System.out.println(IntStream.rangeClosed(1, 5).sum());
        List<Integer> boxed = IntStream.range(0, 3).boxed().toList();   // int -> Integer
        System.out.println(boxed);
        System.out.println(IntStream.empty().average());
    }
}
```

Вывод в JDK 17:

```text
2769 OptionalDouble[923.0]
320 1999 3
15
[0, 1, 2]
OptionalDouble.empty
```

### Побочные эффекты, невмешательство и отсутствие состояния

Функции, которые передают в операции стримов, называются **поведенческими параметрами**, и документация пакета задаёт для них два правила:[^non-interference][^statelessness][^stream-api]

- **Невмешательство** (non-interference): они не должны изменять источник стрима во время работы конвейера. Это относится ко всем конвейерам, а не только к параллельным; если источник не конкурентная коллекция, его изменение может привести к исключениям, неверным ответам или поведению, не соответствующему спецификации.[^non-interference]
- **Отсутствие состояния** (statelessness): в большинстве случаев их результат не должен зависеть от состояния, которое может меняться во время работы конвейера; иначе результаты могут быть недетерминированными или неверными.[^statelessness]

Побочные эффекты в поведенческих параметрах в целом не рекомендуются. Если явно не сказано иное, нет никаких гарантий, что они видны другим потокам, что для одного элемента они выполняются в одном потоке и что они вообще выполняются: реализация может пропустить операции, которые не могут повлиять на результат.[^side-effects]

```java title="SideEffects.java"
import java.util.ArrayList;
import java.util.List;

public class SideEffects {
    public static void main(String[] args) {
        List<String> ids = List.of("TX-1", "TX-2", "TX-3");

        long count = ids.stream().peek(id -> System.out.println("peek " + id)).count();
        System.out.println("count = " + count);

        List<String> flagged = new ArrayList<>();
        ids.stream().filter(id -> !id.equals("TX-2")).forEach(flagged::add);  // works, but discouraged
        List<String> flagged2 = ids.stream().filter(id -> !id.equals("TX-2")).toList();
        System.out.println(flagged + " " + flagged2);

        List<String> queue = new ArrayList<>(ids);
        try {
            queue.stream().forEach(id -> queue.add(id + "-retry"));       // modifies the source
        } catch (RuntimeException e) {
            System.out.println(e.getClass().getName());
        }
    }
}
```

Вывод в JDK 17:

```text
count = 3
[TX-1, TX-3] [TX-1, TX-3]
java.util.ConcurrentModificationException
```

- `peek` ничего не напечатал. В API note метода `count()` сказано, что реализация может вычислить количество прямо по источнику, не выполняя конвейер, и тогда промежуточные операции не вычисляются.[^stream-count] JDK 17 так и поступил для источника `List`.
- Добавление во внешний `ArrayList` из `forEach` в последовательном стриме работает, но документация пакета использует именно этот шаблон как пример ненужных побочных эффектов: при параллельном выполнении непотокобезопасный `ArrayList` дал бы неверные результаты, а `toList()` или коллектор делают ту же работу без побочных эффектов.[^side-effects]
- Добавление в источник из `forEach` нарушило невмешательство, и `ArrayList` в JDK 17 сообщил об этом через `ConcurrentModificationException`.[^non-interference]

### Проверяемые исключения в лямбдах

Тело лямбды может бросать проверяемое исключение, только если тип функции, который она реализует, объявляет его в своём `throws`.[^jls-11-2-3] `Function.apply` не объявляет ни одного,[^function-api] поэтому метод, бросающий `IOException`, нельзя вызвать напрямую внутри `map`. Ошибки компилятора показывает урок [Исключения и обработка ошибок](../exceptions/); обычное решение — перехватить проверяемое исключение внутри лямбды или в небольшом вспомогательном методе и пробросить его дальше, обернув в непроверяемое. Для `IOException` существует `UncheckedIOException`.[^uncheckedioexception]

```java title="CheckedInLambda.java"
import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.List;

public class CheckedInLambda {
    static String readStatement(String accountId) throws IOException {
        if (accountId.startsWith("X")) {
            throw new IOException("statement store unavailable for " + accountId);
        }
        return "statement of " + accountId;
    }

    static String readStatementUnchecked(String accountId) {
        try {
            return readStatement(accountId);
        } catch (IOException e) {
            throw new UncheckedIOException(e);                 // keeps the original as the cause
        }
    }

    public static void main(String[] args) {
        System.out.println(List.of("ACC-1", "ACC-2").stream()
                .map(CheckedInLambda::readStatementUnchecked).toList());
        try {
            List.of("ACC-1", "X-9").stream().map(CheckedInLambda::readStatementUnchecked).toList();
        } catch (UncheckedIOException e) {
            System.out.println("failed: " + e.getCause().getMessage());
        }
    }
}
```

Вывод:

```text
[statement of ACC-1, statement of ACC-2]
failed: statement store unavailable for X-9
```

Код, вызывающий конвейер, перехватывает непроверяемое исключение и может достать исходное через `getCause()`. Если проверяемая операция нужна для каждого элемента и вызывающий код должен обработать проверяемое исключение, обычный цикл часто понятнее стрима; это вопрос суждения, а не правило.

### Лямбды и анонимные классы

Лямбда — не сокращённая запись анонимного класса. Они различаются в четырёх отношениях, которые проявляются в реальном коде:

1. **`this`.** В анонимном классе `this` — это анонимный объект; в лямбде `this` и `super` означают то же, что и в окружающем коде.[^jls-15-27-2]
2. **Область видимости.** Лямбда не вводит новый уровень имён: объявить параметр лямбды или локальную переменную с именем локальной переменной объемлющего метода — ошибка компиляции, а анонимный класс может такую переменную затенить.[^jls-6-4][^tut-lambda-scope] Если в области видимости есть `long amount = 500;`, то `amount -> amount > 0` даёт в javac 17 ошибку `variable amount is already defined in method main(String[])`.
3. **Состояние.** Анонимный класс может объявлять поля и дополнительные методы; Java Tutorials рекомендуют лямбду для одной единицы поведения, а анонимный класс — когда нужны поля или дополнительные методы.[^tut-whentouse]
4. **Идентичность и class-файлы.** Идентичность объекта, который даёт лямбда, непредсказуема, поэтому не сравнивайте лямбды через `==` и не синхронизируйтесь на них.[^jls-15-27-4] javac 17 записал class-файл `FirstLambda$1.class` для анонимного `Comparator` из первого примера и ни одного — для лямбды; что он генерирует вместо этого, показывает слой Senior.

У ссылок на методы есть ещё одно отличие: в `expression::method` выражение вычисляется в момент вычисления ссылки на метод, и если оно равно `null`, `NullPointerException` бросается сразу же.[^jls-15-13-3] Лямбда, которая вызывает тот же метод, читает переменную, только когда выполняется её тело.

```java title="ThisInLambda.java"
import java.util.function.Supplier;

public class ThisInLambda {
    @Override
    public String toString() {
        return "PaymentService";
    }

    void show() {
        Runnable lambda = () -> System.out.println("lambda: " + this);
        Runnable anonymous = new Runnable() {
            @Override
            public void run() {
                System.out.println("anonymous: " + this.getClass().getName()
                        + ", outer: " + ThisInLambda.this);
            }
        };
        lambda.run();
        anonymous.run();
    }

    public static void main(String[] args) {
        new ThisInLambda().show();

        String merchant = null;
        Supplier<Integer> lambda = () -> merchant.length();   // merchant is read when get() runs
        System.out.println("lambda created");
        try {
            Supplier<Integer> reference = merchant::length;     // merchant is read here
        } catch (NullPointerException e) {
            System.out.println("method reference: NullPointerException at creation");
        }
    }
}
```

Вывод:

```text
lambda: PaymentService
anonymous: ThisInLambda$1, outer: PaymentService
lambda created
method reference: NullPointerException at creation
```

Урок [Классы и объекты](../../02-oop/classes-and-objects/) объясняет `Outer.this` и то, почему внутренние и анонимные классы могут удерживать свой объемлющий объект в памяти.

### Ловушки Optional: orElse и orElseGet

`orElse(other)` принимает значение, а Java вычисляет выражения аргументов до вызова метода, поэтому значение по умолчанию вычисляется независимо от того, пуст `Optional` или нет. `orElseGet(supplier)` вызывает поставщика, только когда значения нет.[^jls-15-12-4-2][^optional-orelse][^optional-orelseget]

```java title="OrElseVsGet.java"
import java.util.Optional;

public class OrElseVsGet {
    static String loadDefaultCurrency() {
        System.out.println("  loading default currency from config");
        return "EUR";
    }

    public static void main(String[] args) {
        Optional<String> currency = Optional.of("USD");

        System.out.println(currency.orElse(loadDefaultCurrency()));           // argument evaluated first
        System.out.println(currency.orElseGet(OrElseVsGet::loadDefaultCurrency)); // supplier not called
        System.out.println(Optional.<String>empty().orElseGet(OrElseVsGet::loadDefaultCurrency));

        try {
            Optional.ofNullable(null).get();
        } catch (RuntimeException e) {
            System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage());
        }
        try {
            Optional.of(null);
        } catch (NullPointerException e) {
            System.out.println("Optional.of(null): NullPointerException");
        }
    }
}
```

Вывод в JDK 17:

```text
  loading default currency from config
USD
USD
  loading default currency from config
EUR
NoSuchElementException: No value present
Optional.of(null): NullPointerException
```

Если значение по умолчанию — это запрос к базе данных или создание объекта, `orElse` платит за него каждый раз. `Optional.of` требует значения, отличного от `null`; `Optional.ofNullable` превращает `null` в пустой `Optional`.[^optional-of] `Optional` — класс, основанный на значениях (value-based): не сравнивайте экземпляры через `==` и не синхронизируйтесь на них, а пустоту проверяйте через `isEmpty()` или `isPresent()`, а не сравнением с `Optional.empty()`.[^optional-api][^optional-empty]

## Senior: стримы в продакшене

### Параллельные стримы и общий пул

Любая операция стрима может выполняться последовательно или параллельно; стримы JDK последовательны, если не запросить параллельность через `parallelStream()` или `parallel()`, а последний вызов `sequential()` или `parallel()` определяет режим всего конвейера.[^stream-parallelism] Внутри среда выполнения Java делит стрим на подстримы, обрабатывает их параллельно и объединяет результаты,[^tut-parallel] используя фреймворк fork/join.[^tut-forkjoin] Диаграмма показывает параллельную редукцию: источник делится, каждая часть сводится отдельно, а частичные результаты объединяются.[^tut-parallel][^reduction]

```mermaid
flowchart TD
  src["Источник (spliterator)"] -->|"делится"| a["Часть 1"]
  src -->|"делится"| b["Часть 2"]
  a -->|"накопление"| ra["Частичный результат 1"]
  b -->|"накопление"| rb["Частичный результат 2"]
  ra -->|"объединение"| r["Результат"]
  rb -->|"объединение"| r
```

У фреймворка fork/join есть статический **общий пул** (common pool), который используют все задачи fork/join, не отправленные в конкретный пул. Его целевой уровень параллельности задаётся системным свойством `java.util.concurrent.ForkJoinPool.common.parallelism`.[^forkjoinpool] В JDK 17 потоки, выполняющие параллельный стрим, названы по имени общего пула, и вызывающий поток тоже участвует в работе:

```java title="ParallelPool.java"
import java.util.List;
import java.util.Set;
import java.util.TreeSet;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ForkJoinPool;
import java.util.stream.IntStream;

public class ParallelPool {
    public static void main(String[] args) {
        System.out.println("common pool parallelism: " + ForkJoinPool.getCommonPoolParallelism());

        Set<String> threads = ConcurrentHashMap.newKeySet();
        List<Integer> doubled = IntStream.range(0, 100_000).parallel()
                .peek(i -> {
                    String name = Thread.currentThread().getName();
                    threads.add(name.startsWith("ForkJoinPool.commonPool-worker-")
                            ? "ForkJoinPool.commonPool-worker-*" : name);
                })
                .map(i -> i * 2)
                .boxed()
                .toList();
        System.out.println("first five: " + doubled.subList(0, 5));   // encounter order kept
        System.out.println("threads: " + new TreeSet<>(threads));
    }
}
```

Вывод одного запуска в JDK 17 с `-Djava.util.concurrent.ForkJoinPool.common.parallelism=3` (какие потоки участвуют, может меняться от запуска к запуску):

```text
common pool parallelism: 3
first five: [0, 2, 4, 6, 8]
threads: [ForkJoinPool.commonPool-worker-*, main]
```

Список результатов сохранил порядок следования, хотя элементы обрабатывали несколько потоков: упорядоченный параллельный конвейер должен дать тот же результат, что и последовательный, кроме операций, явно объявленных недетерминированными, например `findAny()` и `forEach`.[^stream-parallelism][^ordering][^stream-foreach]

Что это значит в продакшене:

- **Один пул на всю JVM.** Асинхронные методы `CompletableFuture` без явного исполнителя тоже выполняются в `ForkJoinPool.commonPool()`, если только его параллельность не ниже двух.[^completablefuture] Работа в параллельном стриме конкурирует с ними за одни и те же потоки; выделенные исполнители разбирает урок [Исполнители, пулы потоков и CompletableFuture](../../08-concurrency/executors-and-futures/).
- **Никакого блокирующего ввода-вывода.** Пул fork/join старается поддерживать достаточно активных потоков, добавляя, приостанавливая или возобновляя рабочие потоки, даже когда задачи ждут присоединения других, но его документация говорит, что при заблокированном вводе-выводе такие корректировки не гарантируются.[^forkjoinpool] Параллельный стрим, который для каждого элемента вызывает удалённый сервис, удерживает потоки общего пула, пока ждёт; используйте вместо этого исполнитель, рассчитанный на ввод-вывод.
- **Не быстрее автоматически.** Java Tutorials говорят, что параллельность не делает выполнение автоматически быстрее последовательного, хотя может ускорить его при достаточном объёме данных и числе ядер, и что решать, подходит ли она, — ваша задача.[^tut-parallel] Источник, чей spliterator построен из обычного итератора, скорее всего даст плохую параллельную производительность, потому что информация о размере теряется, а разбиение примитивно.[^stream-sources]
- **Цена порядка.** `limit` на упорядоченном параллельном конвейере должен вернуть *первые* n элементов и может стоить дорого; `distinct` должен оставлять первый из каждой группы дубликатов и действует как барьер с буферизацией. Их API notes предлагают `unordered()`, когда порядок не важен, или последовательный конвейер.[^stream-limit][^stream-distinct][^ordering]
- **Слияние map.** Параллельно `groupingBy` и `toMap` сливают ключи одной map в другую, что может быть дорого; когда порядок следования не важен, `groupingByConcurrent` и `toConcurrentMap` могут позволить всем потокам вставлять в одну общую конкурентную map, что может работать быстрее.[^collectors-groupingby][^collectors-tomap][^concurrent-reduction] `ConcurrentHashMap` разбирает урок [Конкурентные коллекции и атомики](../../08-concurrency/concurrent-collections/).

### collect и reduce с изменяемыми контейнерами

При параллельном `collect` стрим создаёт поставщиком несколько промежуточных контейнеров, заполняет их изолированно и сливает, поэтому даже непотокобезопасным контейнерам вроде `ArrayList` дополнительная синхронизация не нужна.[^stream-collect][^mutable-reduction] `reduce` работает иначе: его нейтральный элемент — отправная точка каждого частичного результата, и он должен оставаться нейтральным для функции объединения.[^reduction] Если передать изменяемый контейнер как нейтральный элемент и добавлять в него в аккумуляторе, это правило нарушается, потому что все частичные редукции будут писать в один и тот же объект. Значениям, которые объединяются в новые значения (`Integer::sum`, `BigDecimal::add`), место в `reduce`; контейнерам, которые заполняются, — в `collect`.[^reduction][^mutable-reduction]

### Производительность: стримы и циклы

Документация JDK не обещает, что стрим быстрее или медленнее цикла. Зато она описывает, откуда берутся затраты:

- Ленивость позволяет слить операции в один проход и даёт короткозамыкающим операциям остановиться раньше.[^stream-ops]
- `Stream<Integer>` работает с упакованными объектами, а упаковка может создавать объекты; `IntStream`, `LongStream` и `DoubleStream` работают с примитивными значениями.[^jls-5-1-7][^stream-pkg]
- При параллельных вычислениях некоторым конвейерам с операциями с состоянием может понадобиться несколько проходов по данным или буферизация значительного объёма данных.[^stream-ops]
- Про `reduce` с тремя аргументами документация говорит, что явная форма `map` плюс `reduce` читается лучше и обычно предпочтительнее; объединённая форма нужна для случаев, когда объединение экономит значительную работу.[^reduction]

Всё, что сверх этого, измеряйте на собственном конвейере с помощью инструмента вроде JMH; почему замер цикла через `System.nanoTime` вводит в заблуждение, объясняет урок [Микробенчмарки с JMH](../../09-jvm/benchmarking/).

### Отладка: peek и трассировки стека

`peek` существует в основном для отладки, чтобы видеть элементы, проходящие через точку конвейера; когда реализация может не производить часть элементов (короткое замыкание или `count()`, как показано выше), действие для них не вызывается.[^stream-peek] Не помещайте бизнес-логику в `peek`.

Исключение внутри лямбды даёт трассировку стека, проходящую через классы конвейера JDK. Здесь сумму платежа не удаётся разобрать:

```java title="StackTrace.java"
import java.math.BigDecimal;
import java.util.List;

public class StackTrace {
    record Payment(String id, String amount) {}

    public static void main(String[] args) {
        List<Payment> payments = List.of(new Payment("TX-1", "10.00"), new Payment("TX-2", "ten"));
        payments.stream()
                .map(p -> new BigDecimal(p.amount()))
                .forEach(System.out::println);
    }
}
```

Вывод в JDK 17:

```text
10.00
Exception in thread "main" java.lang.NumberFormatException: Character t is neither a decimal digit number, decimal point, nor "e" notation exponential mark.
	at java.base/java.math.BigDecimal.<init>(BigDecimal.java:586)
	at java.base/java.math.BigDecimal.<init>(BigDecimal.java:471)
	at java.base/java.math.BigDecimal.<init>(BigDecimal.java:900)
	at StackTrace.lambda$main$0(StackTrace.java:10)
	at java.base/java.util.stream.ReferencePipeline$3$1.accept(ReferencePipeline.java:197)
	at java.base/java.util.AbstractList$RandomAccessSpliterator.forEachRemaining(AbstractList.java:720)
	at java.base/java.util.stream.AbstractPipeline.copyInto(AbstractPipeline.java:509)
	at java.base/java.util.stream.AbstractPipeline.wrapAndCopyInto(AbstractPipeline.java:499)
	at java.base/java.util.stream.ForEachOps$ForEachOp.evaluateSequential(ForEachOps.java:150)
	at java.base/java.util.stream.ForEachOps$ForEachOp$OfRef.evaluateSequential(ForEachOps.java:173)
	at java.base/java.util.stream.AbstractPipeline.evaluate(AbstractPipeline.java:234)
	at java.base/java.util.stream.ReferencePipeline.forEach(ReferencePipeline.java:596)
	at StackTrace.main(StackTrace.java:11)
```

Как её читать:

- Фрейм `StackTrace.lambda$main$0(StackTrace.java:10)` — это тело лямбды: javac 17 скомпилировал его в метод с именем `lambda$main$0`, а номер строки указывает на строку с `map`.
- Нижний фрейм, `StackTrace.main(StackTrace.java:11)`, — это строка с терминальной операцией `forEach`, а не строка, где создан стрим. Работа выполнялась, когда шла терминальная операция, как и предсказывает ленивость.[^stream-ops]
- Фреймы между ними принадлежат классам реализации JDK, например `ReferencePipeline`, которые не входят в документированный API, поэтому не стройте инструменты на их именах. Исключение не говорит, на каком элементе произошёл сбой (`TX-2`); если это нужно в логах, перехватите исключение внутри лямбды и пробросьте его дальше с идентификатором элемента, сохранив исходное как причину, как описывает урок [Исключения и обработка ошибок](../exceptions/) для цепочек исключений.

### Как реализованы лямбды: invokedynamic и LambdaMetafactory

JLS говорит лишь, что вычисление лямбды даёт ссылку на объект класса, реализующего функциональный интерфейс, и намеренно оставляет детали на усмотрение реализации.[^jls-15-27-4] Возьмём минимальный класс:

```java title="Indy.java"
import java.util.function.Function;

public class Indy {
    public static void main(String[] args) {
        Function<String, Integer> length = s -> s.length();
        System.out.println(length.apply("TX-1"));
    }
}
```

Вывод:

```text
4
```

Вот что генерирует для него javac 17 (`javap -c -p Indy`, сокращено до нужных строк):

```text
  public static void main(java.lang.String[]);
    Code:
       0: invokedynamic #7,  0              // InvokeDynamic #0:apply:()Ljava/util/function/Function;
       5: astore_1

  private static java.lang.Integer lambda$main$0(java.lang.String);
    Code:
       0: aload_0
       1: invokevirtual #30                 // Method java/lang/String.length:()I
       4: invokestatic  #36                 // Method java/lang/Integer.valueOf:(I)Ljava/lang/Integer;
       7: areturn
```

А `javap -v` показывает bootstrap-метод этого места вызова:

```text
BootstrapMethods:
  0: #53 REF_invokeStatic java/lang/invoke/LambdaMetafactory.metafactory:(Ljava/lang/invoke/MethodHandles$Lookup;Ljava/lang/String;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodHandle;Ljava/lang/invoke/MethodType;)Ljava/lang/invoke/CallSite;
    Method arguments:
      #60 (Ljava/lang/Object;)Ljava/lang/Object;
      #61 REF_invokeStatic Indy.lambda$main$0:(Ljava/lang/String;)Ljava/lang/Integer;
      #64 (Ljava/lang/String;)Ljava/lang/Integer;
```

Итак, с javac 17:

1. Тело лямбды стало приватным статическим методом `lambda$main$0` в том же классе. Отдельный class-файл не записан.
2. Лямбда-выражение стало инструкцией `invokedynamic`, которая вызывает динамически вычисляемое место вызова (call site).[^jvms-indy] Чтобы связать место вызова, вызывается его bootstrap-метод `LambdaMetafactory.metafactory`, который возвращает `CallSite`; при связывании может загрузиться новый класс, реализующий интерфейс.[^lmf]
3. Каждое последующее выполнение инструкции — это **захват** (capture): вызов цели (target) места вызова, который может создать новый функциональный объект или вернуть подходящий существующий. Захваченные переменные передаются в этот момент как дополнительные аргументы.[^lmf]

Лямбде, которая ничего не захватывает, нечего передавать, поэтому реализация может каждый раз выдавать один и тот же объект; лямбде, которая захватывает переменную, нужен объект, хранящий это значение. JLS разрешает оба варианта и утверждает, что идентичность результата непредсказуема.[^jls-15-27-4] В JDK 17:

```java title="LambdaIdentity.java"
import java.util.function.Supplier;

public class LambdaIdentity {
    static Supplier<String> nonCapturing() {
        return () -> "EUR";
    }

    static Supplier<String> capturing(String currency) {
        return () -> currency;                  // captures a parameter
    }

    public static void main(String[] args) {
        System.out.println(nonCapturing() == nonCapturing());
        System.out.println(capturing("EUR") == capturing("EUR"));
    }
}
```

Вывод в JDK 17:

```text
true
false
```

Незахватывающая лямбда дважды вернула один и тот же объект, захватывающая — новый объект на каждый вызов. Это поведение JDK 17, а не гарантия: код никогда не должен зависеть от `==` между лямбдами.[^jls-15-27-4][^lmf] Что касается выделения памяти на горячем пути, вывод такой: прежде чем переписывать лямбды, проверьте профилировщиком или JMH, ведь захватывающие лямбды могут выделять память при каждом вычислении.

### Финтех: итоги, группы и повторяющиеся транзакции

Денежные итоги должны быть точными. Арифметические методы `BigDecimal`, не принимающие `MathContext`, точны,[^bigdecimal] поэтому `BigDecimal::add` даёт один и тот же итог при любой группировке: он ассоциативен, как и требует `reduce`. `add` сохраняет больший из двух масштабов, поэтому `BigDecimal.ZERO` (масштаб 0) — нейтральный элемент для сумм с масштабом ноль или больше, а у денежных сумм он именно такой.[^stream-reduce][^bigdecimal-add] `Collectors.reducing(identity, mapper, op)` делает ту же работу как нижестоящий коллектор `groupingBy`.[^collectors-reducing] Правила округления и валют — тема урока [Числа и деньги: BigDecimal и округление](../bigdecimal-and-money/).

```java title="MoneyReport.java"
import static java.util.stream.Collectors.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class MoneyReport {
    record Payment(String txId, String merchant, BigDecimal amount) {}

    public static void main(String[] args) {
        List<Payment> payments = List.of(
                new Payment("TX-1", "coffee", new BigDecimal("4.50")),
                new Payment("TX-2", "books", new BigDecimal("19.99")),
                new Payment("TX-3", "coffee", new BigDecimal("3.20")),
                new Payment("TX-2", "books", new BigDecimal("19.99")));   // delivered twice

        BigDecimal total = payments.stream()
                .map(Payment::amount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        Map<String, BigDecimal> byMerchant = payments.stream()
                .collect(groupingBy(Payment::merchant, TreeMap::new,
                        reducing(BigDecimal.ZERO, Payment::amount, BigDecimal::add)));
        List<String> duplicateIds = payments.stream()
                .collect(groupingBy(Payment::txId, TreeMap::new, counting()))
                .entrySet().stream()
                .filter(e -> e.getValue() > 1)
                .map(Map.Entry::getKey)
                .toList();

        System.out.println(total + " " + byMerchant + " duplicates: " + duplicateIds);
    }
}
```

Вывод:

```text
47.68 {books=39.98, coffee=7.70} duplicates: [TX-2]
```

Итог включает `TX-2` дважды: отчёт нашёл дубликат, но суммы неверны, пока пакет не очищен от дубликатов. Событие, доставленное дважды, например после повторной попытки, даёт ровно такую картину. `toMap` с функцией слияния превращает дедупликацию в явное правило: точный повтор отбрасывается, а конфликтующая запись с тем же идентификатором приводит к явной ошибке, вместо того чтобы молча сложиться или перезаписать прежнюю.[^collectors-tomap-merge]

```java title="DedupPayments.java"
import static java.util.stream.Collectors.toMap;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class DedupPayments {
    record Payment(String txId, BigDecimal amount) {}

    static Payment sameOrFail(Payment first, Payment second) {
        if (!first.equals(second)) {
            throw new IllegalStateException("conflicting payments for " + first.txId());
        }
        return first;                                    // an exact repeat: keep one
    }

    public static void main(String[] args) {
        List<Payment> batch = List.of(
                new Payment("TX-1", new BigDecimal("4.50")),
                new Payment("TX-2", new BigDecimal("19.99")),
                new Payment("TX-2", new BigDecimal("19.99")));
        Map<String, Payment> unique = batch.stream()
                .collect(toMap(Payment::txId, p -> p, DedupPayments::sameOrFail, LinkedHashMap::new));
        System.out.println(unique.keySet());

        List<Payment> conflicting = List.of(batch.get(0), new Payment("TX-1", new BigDecimal("45.00")));
        try {
            conflicting.stream().collect(toMap(Payment::txId, p -> p, DedupPayments::sameOrFail));
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

Вывод:

```text
[TX-1, TX-2]
conflicting payments for TX-1
```

`LinkedHashMap::new` сохраняет порядок первых вхождений из пакета, потому что `LinkedHashMap` перебирает ключи в порядке их вставки.[^linkedhashmap] `equals` у record сравнивает ссылочные компоненты через `Objects.equals`, а `BigDecimal.equals` сравнивает ещё и масштаб, поэтому `19.99` и `19.990` здесь считаются конфликтом; нормализуйте суммы перед сравнением, если источники присылают разные масштабы.[^record-equals][^bigdecimal-equals] Стрим видит только один пакет, а не историю, поэтому он не заменяет проверку уникальности в хранилище, например ограничение уникальности на идентификатор транзакции.

## Типичные ошибки и заблуждения

- **«Лямбда — это просто короткий анонимный класс».** `this` означает объемлющий объект, лямбда не может затенять локальные переменные, а идентичность объекта не специфицирована.[^jls-15-27-2][^jls-6-4][^jls-15-27-4] javac 17 компилирует тело в приватный метод объемлющего класса и связывает его через `invokedynamic`, а не записывает class-файл.
- **«`filter` и `map` выполняются, когда я их вызываю».** Промежуточные операции ленивы; ничего не выполняется, пока не начнётся терминальная операция.[^stream-ops] Конвейер без терминальной операции ничего не делает.
- **«Стрим можно сохранить в поле и использовать дважды».** Со стримом можно работать один раз; получите новый у источника.[^stream-api][^stream-ops]
- **«Собирать через `forEach(list::add)` нормально».** Это побочный эффект, который документация называет ненужным; он ломается при параллельном выполнении, а `toList()` или коллектор делают ту же работу.[^side-effects]
- **«`peek` выполняется всегда».** Он предназначен для отладки и может быть пропущен для элементов, которые реализации не нужны, например при `count()`.[^stream-peek][^stream-count]
- **«`toMap` оставляет последнее значение для повторяющегося ключа».** Форма с двумя аргументами бросает `IllegalStateException`; политику выбираете вы, через функцию слияния.[^collectors-tomap][^collectors-tomap-merge]
- **«`Collectors.toList()` возвращает изменяемый `ArrayList`».** Он ничего не обещает насчёт типа или изменяемости; `Stream.toList()` немодифицируем.[^collectors-tolist][^stream-tolist]
- **«`orElse` вычисляет аргумент, только когда `Optional` пуст».** Аргумент вычисляется до вызова; для дорогих значений по умолчанию используйте `orElseGet`.[^optional-orelse][^optional-orelseget]
- **«`Optional.get()` — это способ прочитать `Optional`».** Он бросает `NoSuchElementException`, когда значения нет; предпочитайте `map`, `orElse…` или `orElseThrow()`.[^optional-get]
- **«Параллельный стрим быстрее».** Не автоматически; он использует общий пул совместно с другими задачами, требует достаточного объёма данных и платит за порядок и слияние.[^tut-parallel][^forkjoinpool][^stream-limit]
- **«`reduce` со сложением `double` безопасен при параллельном выполнении».** Сложение `double` не ассоциативно, поэтому результат может зависеть от группировки; для денег используйте `BigDecimal` или `long` в минимальных единицах.[^associativity][^collectors-summingdouble]

## На собеседовании

### Junior

- Что такое функциональный интерфейс? Назовите четыре интерфейса из `java.util.function` и их методы.
- Что значит «фактически финальная», и почему захваченные переменные должны быть фактически финальными?
- Какие есть четыре вида ссылок на методы? Перепишите `s -> s.length()` в виде ссылки на метод.
- Чем промежуточные операции отличаются от терминальных? Что произойдёт, если в конвейере нет терминальной операции?
- Почему метод должен возвращать `Optional`, а не `null`, и почему не стоит вызывать `get()`?

### Middle

- Как построить `Map` из списка, если ключи могут повторяться? Что `toMap` делает по умолчанию?
- Сгруппируйте платежи по продавцу и посчитайте их количество или сумму. Какие коллекторы вы используете?
- Чем `map` отличается от `flatMap`? А `reduce` от `collect`?
- `orElse` или `orElseGet`: когда это важно?
- Как вызвать внутри `map` метод, бросающий `IOException`?
- Что означает `this` внутри лямбды и внутри анонимного класса?
- Почему `forEach` с внешним списком не рекомендуется? Что такое невмешательство и отсутствие состояния?

### Senior

- Сервис использует `parallelStream()`, чтобы для каждого платежа вызвать API оценки мошенничества, и растёт задержка у не связанных с этим задач `CompletableFuture`. Что произошло и что вы поменяете?
- Когда параллельный стрим помогает, и что делает его медленнее последовательной версии?
- Как лямбды компилируются и связываются во время выполнения? Выделяет ли каждое вычисление лямбды память?
- Ежедневный отчёт по расчётам суммирует суммы через `mapToDouble(…).sum()` и расходится на цент. Что вы измените?
- В пакете платёжных событий повторяются идентификаторы транзакций. Как убрать дубликаты стримами, и что должно происходить, когда две записи с одним идентификатором не совпадают?

## Проверь себя

### Junior

- [ ] Я могу написать лямбду и ссылку на метод для `Function`, `Predicate`, `Consumer` и `Supplier` и объяснить целевую типизацию и захват фактически финальных переменных.
- [ ] Я могу построить конвейер из `filter`, `map` и `toList()`, `collect` или `forEach` и объяснить, почему без терминальной операции ничего не выполняется и почему стрим нельзя использовать повторно.
- [ ] Я могу вернуть `Optional` из поиска и обработать его через `map`, `orElse`, `orElseGet` и `orElseThrow` вместо `get()`.

### Middle

- [ ] Я могу агрегировать данные через `toMap` с функцией слияния, `groupingBy` и `partitioningBy` с нижестоящими коллекторами и `joining`.
- [ ] Я могу применять `flatMap`, `reduce`, `sorted`, `distinct`, короткозамыкающие операции и примитивные стримы и объяснить невмешательство, отсутствие состояния и почему побочные эффекты не рекомендуются.
- [ ] Я могу обернуть проверяемое исключение, брошенное в лямбде, и объяснить, чем лямбды отличаются от анонимных классов по `this`, области видимости и моменту вычисления.

### Senior

- [ ] Я могу решить, поможет ли параллельный стрим, и объяснить общий `ForkJoinPool`, порядок следования и почему блокирующему вводу-выводу там не место.
- [ ] Я могу объяснить `invokedynamic` и `LambdaMetafactory` для лямбд и прочитать трассировку стека, проходящую через конвейер стрима.
- [ ] Я могу точно суммировать деньги с `BigDecimal` в `reduce` и `groupingBy` и находить или убирать повторяющиеся идентификаторы транзакций с помощью функций слияния `toMap`.

## Что почитать дальше

- [JLS §15.27 Lambda Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27) и [§15.13 Method Reference Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.13): правила вместе с собственными заметками спецификации о дизайне.
- [Документация пакета java.util.stream](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html): ленивость, невмешательство, побочные эффекты, порядок, редукция и параллельность на одной странице.
- [Collectors (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html): все встроенные коллекторы с примерами.
- [The Java Tutorials: Lambda Expressions](https://docs.oracle.com/javase/tutorial/java/javaOO/lambdaexpressions.html) и [Aggregate Operations](https://docs.oracle.com/javase/tutorial/collections/streams/index.html): неторопливое введение (написано для JDK 8).
- [LambdaMetafactory (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/LambdaMetafactory.html): связывание, захват и вызов лямбд.

[^jls-15-27]: [JLS 21, §15.27 Lambda Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27)
[^jls-15-27-2]: [JLS 21, §15.27.2 Lambda Body](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27.2)
[^jls-15-27-3]: [JLS 21, §15.27.3 Type of a Lambda Expression](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27.3)
[^jls-15-27-4]: [JLS 21, §15.27.4 Run-Time Evaluation of Lambda Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27.4)
[^jls-15-13]: [JLS 21, §15.13 Method Reference Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.13)
[^jls-15-13-3]: [JLS 21, §15.13.3 Run-Time Evaluation of Method References](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.13.3)
[^jls-15-12-4-2]: [JLS 21, §15.12.4.2 Evaluate Arguments](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.2)
[^jls-4-12-4]: [JLS 21, §4.12.4 final Variables (effectively final)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4)
[^jls-5-1-7]: [JLS 21, §5.1.7 Boxing Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.7)
[^jls-6-4]: [JLS 21, §6.4 Shadowing and Obscuring](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.4)
[^jls-11-2-3]: [JLS 21, §11.2.3 Exception Checking](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.2.3)
[^jvms-indy]: [JVMS 21, §6.5 invokedynamic](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.invokedynamic)
[^func-pkg]: [java.util.function package summary (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/function/package-summary.html)
[^function-api]: [Function: apply, compose, andThen (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/function/Function.html)
[^predicate-api]: [Predicate: and, negate, or, not (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/function/Predicate.html)
[^comparator]: [Comparator: comparing, comparingLong, thenComparing, reversed (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html)
[^iterable-foreach]: [Iterable.forEach (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Iterable.html#forEach(java.util.function.Consumer))
[^collection-removeif]: [Collection.removeIf (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#removeIf(java.util.function.Predicate))
[^map-api]: [Map: forEach, computeIfAbsent, merge (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html#merge(K,V,java.util.function.BiFunction))
[^stream-pkg]: [java.util.stream package summary (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html)
[^stream-ops]: [java.util.stream, Stream operations and pipelines](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#StreamOps)
[^stream-parallelism]: [java.util.stream, Parallelism](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#Parallelism)
[^non-interference]: [java.util.stream, Non-interference](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#NonInterference)
[^statelessness]: [java.util.stream, Stateless behaviors](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#Statelessness)
[^side-effects]: [java.util.stream, Side-effects](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#SideEffects)
[^ordering]: [java.util.stream, Ordering](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#Ordering)
[^reduction]: [java.util.stream, Reduction operations](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#Reduction)
[^mutable-reduction]: [java.util.stream, Mutable reduction](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#MutableReduction)
[^concurrent-reduction]: [java.util.stream, Reduction, concurrency, and ordering](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#ConcurrentReduction)
[^associativity]: [java.util.stream, Associativity](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#Associativity)
[^stream-sources]: [java.util.stream, Low-level stream construction](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#StreamSources)
[^stream-api]: [Stream, class description (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html)
[^stream-tolist]: [Stream.toList(), since 16 (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#toList())
[^stream-collect]: [Stream.collect(Collector) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#collect(java.util.stream.Collector))
[^stream-foreach]: [Stream.forEach (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#forEach(java.util.function.Consumer))
[^stream-peek]: [Stream.peek (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#peek(java.util.function.Consumer))
[^stream-count]: [Stream.count (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#count())
[^stream-findfirst]: [Stream.findFirst (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#findFirst())
[^stream-anymatch]: [Stream.anyMatch (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#anyMatch(java.util.function.Predicate))
[^stream-flatmap]: [Stream.flatMap (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#flatMap(java.util.function.Function))
[^stream-reduce]: [Stream.reduce(T, BinaryOperator) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#reduce(T,java.util.function.BinaryOperator))
[^stream-reduce-optional]: [Stream.reduce(BinaryOperator) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#reduce(java.util.function.BinaryOperator))
[^stream-sorted]: [Stream.sorted (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#sorted())
[^stream-distinct]: [Stream.distinct (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#distinct())
[^stream-limit]: [Stream.limit (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#limit(long))
[^stream-iterate]: [Stream.iterate, two forms (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#iterate(T,java.util.function.Predicate,java.util.function.UnaryOperator))
[^stream-generate]: [Stream.generate (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#generate(java.util.function.Supplier))
[^longstream-sum]: [LongStream.sum (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/LongStream.html#sum())
[^longstream-average]: [LongStream.average and summaryStatistics (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/LongStream.html#average())
[^longstream-boxed]: [LongStream.boxed (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/LongStream.html#boxed())
[^collectors-tolist]: [Collectors.toList (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#toList())
[^collectors-tounmodifiablelist]: [Collectors.toUnmodifiableList, since 10 (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#toUnmodifiableList())
[^collectors-tomap]: [Collectors.toMap(Function, Function) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#toMap(java.util.function.Function,java.util.function.Function))
[^collectors-tomap-merge]: [Collectors.toMap(Function, Function, BinaryOperator) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#toMap(java.util.function.Function,java.util.function.Function,java.util.function.BinaryOperator))
[^collectors-groupingby]: [Collectors.groupingBy(Function) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#groupingBy(java.util.function.Function))
[^collectors-groupingby-downstream]: [Collectors.groupingBy(Function, Collector) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#groupingBy(java.util.function.Function,java.util.stream.Collector))
[^collectors-groupingby-factory]: [Collectors.groupingBy(Function, Supplier, Collector) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#groupingBy(java.util.function.Function,java.util.function.Supplier,java.util.stream.Collector))
[^collectors-partitioningby]: [Collectors.partitioningBy (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#partitioningBy(java.util.function.Predicate))
[^collectors-counting]: [Collectors.counting (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#counting())
[^collectors-summinglong]: [Collectors.summingLong (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#summingLong(java.util.function.ToLongFunction))
[^collectors-mapping]: [Collectors.mapping (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#mapping(java.util.function.Function,java.util.stream.Collector))
[^collectors-joining]: [Collectors.joining (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#joining(java.lang.CharSequence))
[^collectors-reducing]: [Collectors.reducing(U, Function, BinaryOperator) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#reducing(U,java.util.function.Function,java.util.function.BinaryOperator))
[^collectors-summingdouble]: [Collectors.summingDouble (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#summingDouble(java.util.function.ToDoubleFunction))
[^optional-api]: [Optional, class description and API note (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html)
[^optional-empty]: [Optional.empty (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#empty())
[^optional-of]: [Optional.of and ofNullable (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#of(T))
[^optional-get]: [Optional.get (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#get())
[^optional-map]: [Optional.map (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#map(java.util.function.Function))
[^optional-ifpresent]: [Optional.ifPresent (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#ifPresent(java.util.function.Consumer))
[^optional-orelse]: [Optional.orElse (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#orElse(T))
[^optional-orelseget]: [Optional.orElseGet (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#orElseGet(java.util.function.Supplier))
[^optional-orelsethrow]: [Optional.orElseThrow(), since 10 (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#orElseThrow())
[^optional-orelsethrow-supplier]: [Optional.orElseThrow(Supplier) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#orElseThrow(java.util.function.Supplier))
[^optional-tostring]: [Optional.toString (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#toString())
[^devjava-optionals]: [Dev.java, Using Optionals: "Stating Some Rules to Use Optionals Properly"](https://dev.java/learn/api/collections-and-streams/streams/optionals/)
[^uncheckedioexception]: [UncheckedIOException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/UncheckedIOException.html)
[^forkjoinpool]: [ForkJoinPool, class description: common pool, system properties, blocked I/O (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ForkJoinPool.html)
[^completablefuture]: [CompletableFuture, class description (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CompletableFuture.html)
[^lmf]: [LambdaMetafactory, class description: linkage, capture, invocation (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/LambdaMetafactory.html)
[^bigdecimal]: [BigDecimal, class description: exact arithmetic without a MathContext (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html)
[^bigdecimal-add]: [BigDecimal.add (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#add(java.math.BigDecimal))
[^bigdecimal-equals]: [BigDecimal.equals (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#equals(java.lang.Object))
[^linkedhashmap]: [LinkedHashMap, class description (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html)
[^record-equals]: [Record.equals (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#equals(java.lang.Object))
[^tut-lambda]: [The Java Tutorials, Lambda Expressions: Approach 4 (anonymous class) and Approach 5 (lambda expression)](https://docs.oracle.com/javase/tutorial/java/javaOO/lambdaexpressions.html#approach5)
[^tut-lambda-scope]: [The Java Tutorials, Lambda Expressions: Accessing Local Variables of the Enclosing Scope](https://docs.oracle.com/javase/tutorial/java/javaOO/lambdaexpressions.html#accessing-local-variables)
[^tut-methodref]: [The Java Tutorials, Method References: Kinds of Method References](https://docs.oracle.com/javase/tutorial/java/javaOO/methodreferences.html)
[^tut-whentouse]: [The Java Tutorials, When to Use Nested Classes, Local Classes, Anonymous Classes, and Lambda Expressions](https://docs.oracle.com/javase/tutorial/java/javaOO/whentouse.html)
[^tut-streams]: [The Java Tutorials, Aggregate Operations: Pipelines and Streams; Differences Between Aggregate Operations and Iterators](https://docs.oracle.com/javase/tutorial/collections/streams/index.html#differences)
[^tut-parallel]: [The Java Tutorials, Aggregate Operations: Parallelism](https://docs.oracle.com/javase/tutorial/collections/streams/parallelism.html)
[^tut-forkjoin]: [The Java Tutorials, Concurrency: Fork/Join](https://docs.oracle.com/javase/tutorial/essential/concurrency/forkjoin.html)
