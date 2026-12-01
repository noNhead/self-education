---
topic: java.core-apis.lambdas-and-streams
lang: ru
translation_of: questions.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-12-01
  checked_by: [verify-content]
---

# Вопросы: лямбды, функциональные интерфейсы и стримы

> Ответьте на каждый вопрос, прежде чем открывать **Ответ**. Вопросы идут от уровня junior к уровню senior, как и урок.

## `effectively-final-capture` Какое изменение ломает лямбду?

Этот метод компилируется:

```java
class LimitCheck {
    private int checked;

    void report(List<Long> amounts) {
        long limit = 10_000;
        Predicate<Long> overLimit = a -> {
            checked++;
            return a > limit;
        };
        for (Long amount : amounts) {
            Runnable log = () -> System.out.println(amount + " " + overLimit.test(amount));
            log.run();
        }
    }
}
```

Какое одно изменение приведёт к ошибке компиляции?

- (a) Добавить `limit = 20_000;` после объявления `overLimit`
- (b) Заменить `checked++` на `checked += 2`
- (c) Разделить объявление на `long limit;` и следующее за ним `limit = 10_000;` перед лямбдой
- (d) Объявить `limit` как `final long limit = 10_000;`

<details>
<summary>Ответ</summary>

- (a) ✅ После присваивания `limit` перестаёт быть фактически финальной, а лямбда может использовать локальную переменную объемлющего метода, только если та final или фактически финальная.[^jls-15-27-2][^jls-4-12-4]
- (b) ❌ `checked` — поле. Правило касается локальных переменных, формальных параметров и параметров исключений, но не полей; `this` в лямбде — это объемлющий объект, поэтому `checked += 2` изменяет его поле.[^jls-15-27-2]
- (c) ❌ Переменная, объявленная без инициализатора, остаётся фактически финальной, если ей присваивают значение только один раз, когда она определённо не присвоена, и никогда не увеличивают; к тому же до лямбды она определённо присвоена. JLS приводит этот случай как допустимый.[^jls-4-12-4][^jls-15-27-2] (С переменной `amount` расширенного цикла `for` тоже всё в порядке: это новая переменная на каждой итерации.)
- (d) ❌ Фактически финальную переменную можно объявить `final`, и это не вызовет никаких ошибок компиляции.[^jls-4-12-4]

</details>

## `method-reference-equivalent` Что означает ссылка на метод?

```java
BinaryOperator<BigDecimal> add = BigDecimal::add;
```

`BigDecimal.add(BigDecimal augend)` — метод экземпляра. Какая лямбда эквивалентна этой ссылке на метод?

- (a) `(a, b) -> a.add(b)`
- (b) `b -> BigDecimal.add(b)`
- (c) `(a, b) -> new BigDecimal(a).add(b)`
- (d) `a -> a.add(a)`

<details>
<summary>Ответ</summary>

- (a) ✅ Это ссылка на метод экземпляра произвольного объекта данного типа: первый параметр типа функции — объект, у которого вызывается метод, а второй становится аргументом.[^jls-15-13-3][^tut-methodref]
- (b) ❌ `add` — не статический метод, а `BinaryOperator` принимает два аргумента, а не один.[^func-pkg][^tut-methodref]
- (c) ❌ Ссылка на метод `add` не создаёт новый объект; на конструктор ссылается форма `ClassName::new`.[^tut-methodref]
- (d) ❌ У `BinaryOperator.apply` два параметра; лямбда с одним параметром не подходит к его типу функции.[^func-pkg][^jls-15-27-3]

</details>

## `predicate-for-filter` Какой функциональный интерфейс?

Вы пишете метод `List<Payment> select(List<Payment> payments, ??? rule)`, который оставляет платежи, для которых `rule` отвечает «да», и хотите, чтобы вызывающий код передавал лямбды вроде `p -> p.amountCents() > 10_000`. Какой интерфейс из `java.util.function` вы поставите вместо `???` (без аргумента типа)?

<details>
<summary>Ответ</summary>

**Ответ:** `Predicate` (здесь `Predicate<Payment>`): функция из `T` в `boolean` с методом `test`. Именно этот тип принимают `Stream.filter` и `Collection.removeIf`.[^func-pkg][^stream-filter][^collection-removeif] `Function<Payment, Boolean>` тоже приняла бы эту лямбду, но она упаковывает результат и не является интерфейсом, который JDK использует для такой формы.

</details>

## `lazy-pipeline-output` Когда выполняется фильтр?

```java
import java.util.List;
import java.util.stream.Stream;

public class Main {
    public static void main(String[] args) {
        Stream<String> ids = Stream.of("A", "B", "C")
                .filter(x -> {
                    System.out.println("check " + x);
                    return !x.equals("B");
                });
        System.out.println("start");
        List<String> kept = ids.toList();
        System.out.println(kept);
    }
}
```

Что напечатает эта программа?

<details>
<summary>Ответ</summary>

**Ответ:**

```text
start
check A
check B
check C
[A, C]
```

`filter` — промежуточная операция, и она ленива: она только строит новый стрим, а обход источника начинается, когда выполняется терминальная операция `toList()`. Поэтому первым идёт `start`.[^stream-ops] `toList()` сохраняет порядок следования.[^stream-tolist]

</details>

## `optional-instead-of-get` Чтение Optional

`findAccount(String id)` возвращает `Optional<Account>`. Ревьюер отмечает эту строку в контроллере:

```java
String email = findAccount(id).get().ownerEmail();
```

Неизвестный идентификатор счёта — ошибка клиента, и она должна приводить к понятному исключению; у сервиса есть собственное `UnknownAccountException(String id)`. Какая замена подходит лучше всего?

- (a) `findAccount(id).orElseThrow(() -> new UnknownAccountException(id)).ownerEmail()`
- (b) `findAccount(id).orElse(null).ownerEmail()`
- (c) `findAccount(id) != null ? findAccount(id).get().ownerEmail() : null`
- (d) `Optional.of(findAccount(id).get()).map(Account::ownerEmail).orElse("")`

<details>
<summary>Ответ</summary>

- (a) ✅ `orElseThrow(supplier)` возвращает значение, если оно есть, а иначе бросает исключение, которое создаёт поставщик, поэтому ошибка говорит, что пошло не так.[^optional-orelsethrow-supplier]
- (b) ❌ `orElse(null)` возвращает `null` для отсутствующего счёта, и затем `.ownerEmail()` бросает `NullPointerException`: исходная проблема с менее понятной ошибкой.[^optional-orelse]
- (c) ❌ Метод, возвращающий `Optional`, никогда не должен возвращать `null`, поэтому проверка ничего полезного не делает, а `get()` всё равно бросает `NoSuchElementException` для пустого `Optional`.[^optional-api][^optional-get]
- (d) ❌ Внутренний `get()` бросает `NoSuchElementException` ещё до того, как выполнится `Optional.of`; обёртка не помогает.[^optional-get]

</details>

## `explain-stream-pipeline` Объясните конвейер стрима

Интервьюер спрашивает: «Что такое конвейер стрима? Чем промежуточные операции отличаются от терминальных и что произойдёт, если забыть терминальную операцию или использовать стрим дважды?» Ответьте так, как ответили бы на собеседовании.

<details>
<summary>Ответ</summary>

**Образец ответа:** У конвейера стрима есть источник (коллекция, массив, функция-генератор), ноль или больше промежуточных операций, например `filter` и `map`, и одна терминальная операция, например `toList`, `collect`, `forEach` или `sum`.[^stream-ops] Промежуточные операции возвращают новый стрим и ленивы: они лишь описывают работу, а обход источника начинается, когда выполняется терминальная операция. Без терминальной операции ничего не происходит.[^stream-ops] Терминальная операция даёт результат или побочный эффект, после чего стрим израсходован; повторное использование может бросить `IllegalStateException`, поэтому новый стрим получают у источника.[^stream-ops][^stream-api] Стрим не хранит элементы и не изменяет свой источник.[^stream-pkg]

- [i1] Конвейер — это источник, промежуточные операции и одна терминальная операция
- [i2] Промежуточные операции ленивы и возвращают новый стрим
- [i3] Ничего не выполняется, пока не начнётся терминальная операция
- [i4] Стрим можно использовать один раз; повторное использование может бросить `IllegalStateException`
- [i5] Стрим не хранит элементы и не изменяет свой источник

</details>

## `tomap-duplicate-keys` Курсы валют с повторяющейся валютой

В ленте (фиде) курсов валют иногда повторяется валюта:

```java
record Rate(String currency, String rate) {}

List<Rate> feed = List.of(new Rate("USD", "1.08"), new Rate("GBP", "0.85"), new Rate("USD", "1.09"));
Map<String, String> rates = feed.stream().collect(Collectors.toMap(Rate::currency, Rate::rate));
```

Что произойдёт при вызове `collect`?

- (a) Будет брошено `IllegalStateException`, потому что два элемента дают ключ `USD`
- (b) Вернётся map с `USD=1.09`, потому что более поздние значения перезаписывают ранние, как в `Map.put`
- (c) Вернётся map с `USD=1.08`, потому что сохраняется первое значение для ключа
- (d) Вернётся map с `USD=1.08, 1.09`, потому что значения для равных ключей склеиваются

<details>
<summary>Ответ</summary>

- (a) ✅ `toMap` с двумя аргументами бросает `IllegalStateException`, когда среди полученных ключей есть дубликаты по `equals`; документированный выбор на случай возможных дубликатов — форма с тремя аргументами и функцией слияния.[^collectors-tomap][^collectors-tomap-merge]
- (b) ❌ Для этого нужна явная функция слияния, например `(older, newer) -> newer`.[^collectors-tomap-merge]
- (c) ❌ Чтобы сохранить первое значение, тоже нужна функция слияния, `(first, second) -> first`.[^collectors-tomap-merge]
- (d) ❌ Ни один коллектор не склеивает значения, если вы этого не попросите, например функцией слияния, которая соединяет строки.[^collectors-tomap-merge]

</details>

## `count-per-merchant` Какой коллектор считает платежи по продавцам?

`payments` — это `List<Payment>`, у `Payment` есть метод `merchant()`, возвращающий `String`; методы `Collectors` импортированы статически. Нужна `Map<String, Long>` с количеством платежей каждого продавца. Какое выражение её даёт?

- (a) `payments.stream().collect(groupingBy(Payment::merchant, counting()))`
- (b) `payments.stream().collect(toMap(Payment::merchant, p -> 1L))`
- (c) `payments.stream().collect(groupingBy(Payment::merchant))`
- (d) `payments.stream().collect(partitioningBy(p -> p.merchant() != null, counting()))`

<details>
<summary>Ответ</summary>

- (a) ✅ `groupingBy` с нижестоящим коллектором сводит каждую группу; `counting()` даёт количество типа `Long`, поэтому результат — `Map<String, Long>`.[^collectors-groupingby-downstream][^collectors-counting]
- (b) ❌ `toMap` с двумя аргументами бросает `IllegalStateException`, как только у продавца окажется два платежа; ему нужна функция слияния, например `Long::sum`.[^collectors-tomap]
- (c) ❌ Без нижестоящего коллектора `groupingBy` даёт `Map<String, List<Payment>>`, то есть сами платежи, а не их количество.[^collectors-groupingby]
- (d) ❌ `partitioningBy` делит на две группы с ключами `true` и `false`, а не на группу для каждого продавца.[^collectors-partitioningby]

</details>

## `orelse-evaluation` Сколько раз загружается значение по умолчанию?

```java
import java.util.Optional;

public class Main {
    static int loads = 0;

    static String loadDefault() {
        loads++;
        return "EUR";
    }

    public static void main(String[] args) {
        Optional<String> present = Optional.of("USD");
        Optional<String> empty = Optional.empty();
        System.out.println(present.orElse(loadDefault()) + " " + loads);
        System.out.println(present.orElseGet(Main::loadDefault) + " " + loads);
        System.out.println(empty.orElseGet(Main::loadDefault) + " " + loads);
    }
}
```

Что напечатает эта программа?

<details>
<summary>Ответ</summary>

**Ответ:**

```text
USD 1
USD 1
EUR 2
```

`orElse` принимает значение, поэтому `loadDefault()` вычисляется до вызова, хотя значение есть. `orElseGet` вызывает поставщика, только когда значения нет: ни разу для `present` и один раз для `empty`.[^optional-orelse][^optional-orelseget]

</details>

## `stream-side-effects` Побочные эффекты в конвейерах

Источник стримов ниже — `ArrayList`. Выберите все утверждения, которые верны согласно документации `java.util.stream`.

- (a) Лямбда, переданная в `forEach`, не должна добавлять элементы в список, который является источником этого же стрима
- (b) Действие, переданное в `peek`, гарантированно выполняется по одному разу для каждого элемента источника
- (c) `.forEach(results::add)` во внешний `ArrayList` может дать неверный результат в параллельном конвейере; `.toList()` делает ту же работу без побочных эффектов
- (d) Действие `forEach` может обновлять общую `HashMap` без блокировок даже в параллельном стриме, потому что стрим синхронизирует вызовы поведенческих параметров

<details>
<summary>Ответ</summary>

- (a) ✅ Поведенческие параметры не должны вмешиваться в неконкурентный источник во всех конвейерах, а не только в параллельных; его изменение может привести к исключениям, неверным ответам или поведению, не соответствующему спецификации.[^non-interference]
- (b) ❌ `peek` предназначен для отладки, и когда реализация может не производить часть элементов, как при короткозамыкающих операциях или `count()`, действие для них не вызывается.[^stream-peek][^stream-count]
- (c) ✅ Документация пакета использует ровно этот шаблон как пример ненужных побочных эффектов: при параллельном выполнении непотокобезопасный `ArrayList` даёт неверные результаты, а редукция вроде `toList()` его заменяет.[^side-effects]
- (d) ❌ Стрим не синхронизирует за вас: в параллельных конвейерах `forEach` может выполнить действие в любое время в любом потоке, и если действие обращается к общему состоянию, оно само отвечает за необходимую синхронизацию. Без неё возникает гонка данных.[^stream-foreach][^statelessness]

</details>

## `this-in-lambda` Что такое `this`?

```java
public class Main {
    @Override
    public String toString() {
        return "outer";
    }

    void run() {
        Runnable lambda = () -> System.out.println("lambda " + this);
        Runnable anonymous = new Runnable() {
            @Override
            public String toString() {
                return "inner";
            }

            @Override
            public void run() {
                System.out.println("anonymous " + this);
            }
        };
        lambda.run();
        anonymous.run();
    }

    public static void main(String[] args) {
        new Main().run();
    }
}
```

Что напечатает эта программа?

<details>
<summary>Ответ</summary>

**Ответ:**

```text
lambda outer
anonymous inner
```

В теле лямбды `this` означает то же, что и в окружающем коде, здесь — объект `Main`. В анонимном классе `this` — это сам анонимный объект, чей `toString` возвращает `inner`.[^jls-15-27-2]

</details>

## `checked-exception-in-map` Проверяемое исключение внутри map

Интервьюер показывает `accountIds.stream().map(id -> statementStore.read(id)).toList()`, где `read` объявляет `throws IOException`, и говорит: «Это не компилируется. Почему и какие у вас варианты?» Ответьте так, как ответили бы на собеседовании.

<details>
<summary>Ответ</summary>

**Образец ответа:** Тело лямбды может бросать проверяемое исключение, только если тип функции, который она реализует, его объявляет.[^jls-11-2-3] `map` принимает `Function`, а `Function.apply` не объявляет проверяемых исключений, поэтому вызов `read` внутри лямбды не компилируется.[^function-api] Обычное решение — перехватить `IOException` внутри лямбды или в небольшом вспомогательном методе, который вызывает лямбда или ссылка на метод, и пробросить его, обернув в непроверяемое исключение; для `IOException` в JDK есть `UncheckedIOException`, которое сохраняет исходное исключение как причину.[^uncheckedioexception] Код, вызывающий конвейер, перехватывает непроверяемое исключение и может получить исходное через `getCause()`. Если вызывающий код должен обрабатывать проверяемое исключение для каждого элемента, обычный цикл может оказаться понятнее стрима.

- [i1] Лямбда может бросать проверяемое исключение, только если его объявляет целевой тип функции
- [i2] `Function.apply` не объявляет проверяемых исключений
- [i3] Перехватить внутри лямбды или вспомогательного метода и пробросить, обернув в непроверяемое исключение вроде `UncheckedIOException`
- [i4] Сохранить исходное исключение как причину и извлечь его через `getCause()` в вызывающем коде
- [i5] Обычный цикл — альтернатива, когда для каждого элемента нужна обработка проверяемого исключения

</details>

## `parallel-stream-blocking-io` Антифрод-скоринг в параллельном стриме

Платёжный сервис оценивает каждый платёж пакета через удалённый API антифрода:

```java
List<Score> scores = batch.parallelStream()
        .map(p -> fraudClient.score(p))   // blocking HTTP call, about 200 ms
        .toList();
```

После этого изменения не связанные с ним задачи `CompletableFuture.supplyAsync(...)` в том же сервисе, запущенные без исполнителя, гораздо дольше ждут старта. Какое объяснение наиболее вероятно?

- (a) Параллельный стрим и задачи `supplyAsync` делят общий `ForkJoinPool`, а блокирующие HTTP-вызовы удерживают его потоки
- (b) Параллельный стрим запускает новый поток операционной системы на каждый элемент, и JVM не хватает потоков для другой работы
- (c) Сбор результатов параллельного стрима захватывает глобальную блокировку, которая блокирует все остальные стримы и future, пока пакет не обработан
- (d) Параллельный стрим выполнялся только в вызывающем потоке запроса, поэтому этот поток был заблокирован на всё время пакета

<details>
<summary>Ответ</summary>

- (a) ✅ Параллельные стримы работают на фреймворке fork/join, и в JDK 17 их рабочие потоки принадлежат общему пулу (`ForkJoinPool.commonPool-worker-…`, как показывает запуск в уроке); асинхронные методы `CompletableFuture` без явного исполнителя тоже используют `ForkJoinPool.commonPool()`, если только его параллельность не ниже двух. Пул не гарантирует дополнительных потоков взамен заблокированных на вводе-выводе, поэтому потоки, ждущие HTTP-вызовов, недоступны другим задачам.[^tut-forkjoin][^completablefuture][^forkjoinpool] Для удалённых вызовов используйте исполнитель, рассчитанный на ввод-вывод.
- (b) ❌ Работа делится на подстримы, которые обрабатываются потоками пула, а не по новому потоку на каждый элемент; у общего пула есть целевой уровень параллельности, который задаётся системным свойством.[^tut-parallel][^forkjoinpool]
- (c) ❌ Параллельный `collect` изолированно заполняет отдельные промежуточные контейнеры и сливает их, поэтому ему не нужна дополнительная синхронизация, не говоря уже о блокировке других конвейеров.[^stream-collect][^mutable-reduction]
- (d) ❌ Параллельный стрим делится на подстримы, которые параллельно обрабатываются потоками пула, а не только вызывающим потоком; к тому же один заблокированный поток запроса не задержал бы задачи, выполняемые в общем пуле.[^tut-parallel][^completablefuture]

</details>

## `settlement-sum-off-by-cent` Итог расчётов расходится на цент

Ежедневный отчёт по расчётам вычисляет `payments.stream().mapToDouble(Payment::amount).sum()`, где `amount()` возвращает `double`, полученный разбором строк вроде `"19.99"`. Финансовый отдел сообщает, что в некоторые дни итог расходится с банковской выпиской на цент. Какое изменение делает итог точным для любого пакета?

- (a) Разбирать суммы в `BigDecimal` и суммировать через `reduce(BigDecimal.ZERO, BigDecimal::add)`
- (b) Суммировать суммы типа `double` через `collect(Collectors.summingDouble(Payment::amount))`
- (c) Отсортировать суммы типа `double` по возрастанию абсолютного значения перед суммированием
- (d) Выполнять конвейер последовательно, чтобы сложения `double` шли в фиксированном порядке

<details>
<summary>Ответ</summary>

- (a) ✅ Арифметические методы `BigDecimal` без `MathContext` точны, поэтому сумма не зависит от группировки, а `BigDecimal.ZERO` — нейтральный элемент для сумм с неотрицательным масштабом, как и требует `reduce`.[^bigdecimal][^bigdecimal-add][^stream-reduce]
- (b) ❌ `summingDouble` по-прежнему складывает значения `double`; его документация предупреждает, что сумма может зависеть от порядка значений из-за накопленной ошибки округления.[^collectors-summingdouble]
- (c) ❌ Документация говорит, что сортировка по возрастанию абсолютной величины *как правило* даёт более точный результат; она не делает суммы двоичных чисел с плавающей точкой точными.[^collectors-summingdouble]
- (d) ❌ Фиксированный порядок делает результат воспроизводимым, но не точным: каждое сложение `double` всё равно округляет, что показывает `(0.1 + 0.2) + 0.3`, печатающее `0.6000000000000001`.[^associativity]

</details>

## `dedup-merge-sums` Функция слияния, которая прячет дубликаты

Задача сверки строит map сумм по идентификатору транзакции из пакета платёжных событий:

```java
Map<String, BigDecimal> amountById = events.stream()
        .collect(Collectors.toMap(Event::txId, Event::amount, BigDecimal::add));
```

После повторной попытки в пакете дважды оказалось событие для `TX-7` (сумма `19.99`). Что задача покажет для `TX-7` и почему это проблема?

- (a) `39.98`, потому что функция слияния складывает суммы равных ключей
- (b) Ничего, потому что `toMap` бросает `IllegalStateException` из-за повторного `TX-7`
- (c) `19.99`, потому что `toMap` отбрасывает элементы, равные более раннему, до слияния
- (d) Две записи для `TX-7`, потому что два события — разные объекты

<details>
<summary>Ответ</summary>

- (a) ✅ С функцией слияния значения равных ключей объединяет она: `BigDecimal::add` их складывает. Исключения, которое выявило бы дубликат, больше нет, и отчёт теперь показывает платёж, которого не было. Функция слияния, которая оставляет один точный повтор и бросает исключение на конфликтующем, формулирует правило явно.[^collectors-tomap-merge]
- (b) ❌ `IllegalStateException` на повторяющихся ключах бросает только форма с двумя аргументами; здесь форма с тремя.[^collectors-tomap][^collectors-tomap-merge]
- (c) ❌ `toMap` сравнивает ключи, а не элементы, и вызывает функцию слияния для каждого равного ключа; элементы он не дедуплицирует.[^collectors-tomap-merge]
- (d) ❌ `Map` хранит не больше одного значения на ключ, а ключи сравниваются через `equals`.[^collectors-tomap-merge]

</details>

## `lambda-linkage` Как лямбды компилируются и связываются

Выберите все утверждения, которые верны для обычной, не сериализуемой лямбды, скомпилированной javac 17 и запущенной в JDK 17.

- (a) javac компилирует тело лямбды в приватный метод объемлющего класса, а лямбда-выражение — в инструкцию `invokedynamic`
- (b) javac записывает отдельный файл `.class` для каждого лямбда-выражения, как делает это для анонимных классов
- (c) JLS гарантирует, что каждое вычисление лямбда-выражения создаёт новый объект, поэтому `==` между двумя результатами всегда `false`
- (d) `LambdaMetafactory.metafactory` используется как bootstrap-метод, который связывает место вызова и может загрузить новый класс, реализующий функциональный интерфейс

<details>
<summary>Ответ</summary>

- (a) ✅ `javap -c -p` для класса, скомпилированного javac 17, показывает `private static` метод вроде `lambda$main$0` с телом и инструкцию `invokedynamic` там, где вычисляется лямбда, как показано в уроке. `invokedynamic` вызывает динамически вычисляемое место вызова.[^jvms-indy]
- (b) ❌ javac 17 записал `Outer$1.class` для анонимного класса, но не записал ни одного class-файла для лямбды; реализующий класс создаётся во время выполнения при связывании.[^lmf]
- (c) ❌ JLS говорит, что вычисление либо создаёт новый экземпляр, либо ссылается на существующий, поэтому идентичность непредсказуема; в JDK 17 незахватывающая лямбда дважды вернула один и тот же объект.[^jls-15-27-4]
- (d) ✅ Методы `LambdaMetafactory` обычно используются как bootstrap-методы мест вызова `invokedynamic`, которые поддерживают лямбды; при связывании может загрузиться новый класс, реализующий целевой интерфейс.[^lmf]

</details>

## `stack-trace-in-pipeline` Чтение трассировки стека из конвейера

Пакетная задача падает с такой трассировкой (JDK 17, фреймы внутри `ReferencePipeline` и `AbstractPipeline` сокращены до `...`):

```text
Exception in thread "main" java.lang.NumberFormatException: Character t is neither a decimal digit number, decimal point, nor "e" notation exponential mark.
	at java.base/java.math.BigDecimal.<init>(BigDecimal.java:586)
	at java.base/java.math.BigDecimal.<init>(BigDecimal.java:471)
	at java.base/java.math.BigDecimal.<init>(BigDecimal.java:900)
	at Settlement.lambda$load$0(Settlement.java:42)
	at java.base/java.util.stream.ReferencePipeline$3$1.accept(ReferencePipeline.java:197)
	...
	at java.base/java.util.stream.ReferencePipeline.forEach(ReferencePipeline.java:596)
	at Settlement.load(Settlement.java:44)
```

Строка 41 файла `Settlement.java` — `rows.stream()`, строка 42 — `.map(r -> new BigDecimal(r.amount()))`, строка 44 — `.forEach(ledger::post);`. Какое утверждение верно?

- (a) Исключение брошено в лямбде на строке 42, пока терминальная операция на строке 44 выполняла конвейер
- (b) Исключение брошено на строке 41, когда `stream()` читал строки, а последующие фреймы лишь пробрасывают его
- (c) Исключение брошено внутри `ledger::post`, потому что `forEach` на строке 44 — последний фрейм `Settlement`
- (d) Трассировку нельзя сопоставить со строками исходного кода, потому что лямбды компилируются в анонимные классы без номеров строк

<details>
<summary>Ответ</summary>

- (a) ✅ `lambda$load$0` на строке 42 — это тело лямбды, переданной в `map`, и оно вызвало конструктор `BigDecimal`, который бросил исключение. Фрейм строки 44 присутствует потому, что промежуточные операции ленивы: элементы прошли через `map` только тогда, когда выполнялась терминальная операция `forEach`.[^stream-ops]
- (b) ❌ Создание стрима не обходит источник; обход начинается, когда выполняется терминальная операция, поэтому фрейма для строки 41 нет.[^stream-ops]
- (c) ❌ Фрейм непосредственно под конструктором `BigDecimal` — это лямбда на строке 42, а не `post`; строка 44 появляется как место вызова `forEach`, операции, которая вела конвейер.[^stream-ops]
- (d) ❌ Фрейм `Settlement.lambda$load$0(Settlement.java:42)` содержит номер строки тела лямбды; javac 17 компилирует тела лямбд в методы объемлющего класса, а не в анонимные классы.[^lmf]

</details>

## `when-parallel-stream` Когда использовать параллельный стрим

Интервьюер спрашивает: «Когда в платёжном сервисе вы бы использовали параллельный стрим, а когда избегали бы его? Каким должен быть код внутри него?» Ответьте так, как ответили бы на собеседовании.

<details>
<summary>Ответ</summary>

**Образец ответа:** Параллельный стрим делит источник, обрабатывает части на фреймворке fork/join и объединяет результаты; в JDK 17 он работает в общем `ForkJoinPool`, который вся JVM делит, например, с асинхронными задачами `CompletableFuture` без исполнителя.[^tut-parallel][^tut-forkjoin][^completablefuture] Он не становится быстрее автоматически: он может помочь для работы, нагружающей процессор, на достаточном объёме данных и при достаточном числе ядер, и это измеряют, а не предполагают.[^tut-parallel] Избегайте его для блокирующего ввода-вывода, потому что пул не гарантирует дополнительных потоков при заблокированном вводе-выводе, и другие пользователи пула будут ждать.[^forkjoinpool] У порядка есть цена: `limit` и `distinct` на упорядоченных параллельных конвейерах буферизуют данные, а `groupingBy` сливает map, поэтому используйте `unordered()` или конкурентные коллекторы, когда порядок не важен.[^stream-limit][^stream-distinct][^collectors-groupingby] Функции должны не вмешиваться в источник и не иметь состояния, а редукциям нужны ассоциативные операции, что исключает суммирование денег в `double`.[^non-interference][^statelessness][^associativity]

- [i1] Он работает в общем `ForkJoinPool`, который используют и асинхронные задачи `CompletableFuture` без исполнителя
- [i2] Не быстрее автоматически: работа, нагружающая процессор, на достаточном объёме данных; измеряйте
- [i3] Никакого блокирующего ввода-вывода в параллельном стриме
- [i4] Цена порядка: `limit`, `distinct`, слияние map в `groupingBy`; помогают `unordered()` или конкурентные коллекторы
- [i5] Функции должны не вмешиваться в источник, не иметь состояния и быть ассоциативными

</details>

[^jls-15-27-2]: [JLS 21, §15.27.2 Lambda Body](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27.2)
[^jls-15-27-3]: [JLS 21, §15.27.3 Type of a Lambda Expression](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27.3)
[^jls-15-27-4]: [JLS 21, §15.27.4 Run-Time Evaluation of Lambda Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27.4)
[^jls-15-13-3]: [JLS 21, §15.13.3 Run-Time Evaluation of Method References](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.13.3)
[^jls-4-12-4]: [JLS 21, §4.12.4 final Variables (effectively final)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4)
[^jls-11-2-3]: [JLS 21, §11.2.3 Exception Checking](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.2.3)
[^jvms-indy]: [JVMS 21, §6.5 invokedynamic](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.invokedynamic)
[^func-pkg]: [java.util.function package summary (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/function/package-summary.html)
[^function-api]: [Function (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/function/Function.html)
[^collection-removeif]: [Collection.removeIf (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#removeIf(java.util.function.Predicate))
[^stream-pkg]: [java.util.stream package summary (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html)
[^stream-ops]: [java.util.stream, Stream operations and pipelines](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#StreamOps)
[^non-interference]: [java.util.stream, Non-interference](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#NonInterference)
[^statelessness]: [java.util.stream, Stateless behaviors](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#Statelessness)
[^side-effects]: [java.util.stream, Side-effects](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#SideEffects)
[^mutable-reduction]: [java.util.stream, Mutable reduction](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#MutableReduction)
[^associativity]: [java.util.stream, Associativity](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html#Associativity)
[^stream-filter]: [Stream.filter (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#filter(java.util.function.Predicate))
[^stream-api]: [Stream, class description (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html)
[^stream-tolist]: [Stream.toList() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#toList())
[^stream-collect]: [Stream.collect(Collector) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#collect(java.util.stream.Collector))
[^stream-foreach]: [Stream.forEach (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#forEach(java.util.function.Consumer))
[^stream-peek]: [Stream.peek (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#peek(java.util.function.Consumer))
[^stream-count]: [Stream.count (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#count())
[^stream-reduce]: [Stream.reduce(T, BinaryOperator) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#reduce(T,java.util.function.BinaryOperator))
[^stream-limit]: [Stream.limit (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#limit(long))
[^stream-distinct]: [Stream.distinct (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#distinct())
[^collectors-tomap]: [Collectors.toMap(Function, Function) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#toMap(java.util.function.Function,java.util.function.Function))
[^collectors-tomap-merge]: [Collectors.toMap(Function, Function, BinaryOperator) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#toMap(java.util.function.Function,java.util.function.Function,java.util.function.BinaryOperator))
[^collectors-groupingby]: [Collectors.groupingBy(Function) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#groupingBy(java.util.function.Function))
[^collectors-groupingby-downstream]: [Collectors.groupingBy(Function, Collector) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#groupingBy(java.util.function.Function,java.util.stream.Collector))
[^collectors-partitioningby]: [Collectors.partitioningBy (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#partitioningBy(java.util.function.Predicate))
[^collectors-counting]: [Collectors.counting (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#counting())
[^collectors-summingdouble]: [Collectors.summingDouble (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html#summingDouble(java.util.function.ToDoubleFunction))
[^optional-api]: [Optional, class description and API note (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html)
[^optional-get]: [Optional.get (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#get())
[^optional-orelse]: [Optional.orElse (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#orElse(T))
[^optional-orelseget]: [Optional.orElseGet (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#orElseGet(java.util.function.Supplier))
[^optional-orelsethrow-supplier]: [Optional.orElseThrow(Supplier) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html#orElseThrow(java.util.function.Supplier))
[^uncheckedioexception]: [UncheckedIOException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/UncheckedIOException.html)
[^forkjoinpool]: [ForkJoinPool, class description (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ForkJoinPool.html)
[^completablefuture]: [CompletableFuture, class description (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CompletableFuture.html)
[^lmf]: [LambdaMetafactory, class description (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/LambdaMetafactory.html)
[^bigdecimal]: [BigDecimal, class description (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html)
[^bigdecimal-add]: [BigDecimal.add (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#add(java.math.BigDecimal))
[^tut-methodref]: [The Java Tutorials, Method References: Kinds of Method References](https://docs.oracle.com/javase/tutorial/java/javaOO/methodreferences.html)
[^tut-parallel]: [The Java Tutorials, Aggregate Operations: Parallelism](https://docs.oracle.com/javase/tutorial/collections/streams/parallelism.html)
[^tut-forkjoin]: [The Java Tutorials, Concurrency: Fork/Join](https://docs.oracle.com/javase/tutorial/essential/concurrency/forkjoin.html)
