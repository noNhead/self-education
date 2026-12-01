---
topic: java.core-apis.generics
lang: ru
translation_of: questions.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-30
  checked_by: [verify-content]
---

# Вопросы: обобщённые типы (generics)

> Ответьте на каждый вопрос, прежде чем открывать **Ответ**. Вопросы идут от уровня junior к senior, как и урок.

## `raw-list-failure` Где падает сырой список?

Старый построитель отчётов использует сырой список:

```java
List paymentIds = new ArrayList();
paymentIds.add("P-1");
paymentIds.add(42);
for (Object element : paymentIds) {
    String id = (String) element;
    System.out.println(id);
}
```

Что произойдёт, если это скомпилировать и запустить?

- (a) javac отвергнет `paymentIds.add(42)`, потому что список предназначался для строк
- (b) Код скомпилируется с примечанием о непроверяемых операциях, напечатает `P-1`, а затем выбросит `ClassCastException` на приведении
- (c) Код скомпилируется и напечатает `P-1` и `42`, потому что `println` принимает любой объект
- (d) Код скомпилируется, и `add(42)` выбросит `ClassCastException`, потому что 42 — не `String`

<details>
<summary>Ответ</summary>

- (a) ❌ У сырого `List` нет типа элементов, который компилятор мог бы проверить: `add` принимает `Object`, поэтому `42` принимается. Только параметризованный тип вроде `List<String>` превращает это в ошибку компиляции.[^tut-raw][^tut-why]
- (b) ✅ Сырые типы компилируются с непроверяемым предупреждением (по умолчанию — итоговым примечанием). В списке действительно лежит `Integer`, и явное приведение к `String` не проходит, когда цикл до него доходит.[^tut-raw]
- (c) ❌ Значение приводится к `String` до печати, а `Integer` — не `String`.[^tut-why]
- (d) ❌ При вставке тип элемента никто не проверяет: во время выполнения неизвестно, что список предназначался для строк. Сбой происходит позже, на приведении.[^tut-raw][^jls-4-12-2]

</details>

## `diamond-meaning` Что делает ромбовидный оператор?

```java
Map<String, List<String>> paymentsByAccount = new HashMap<>();
```

Что здесь означает пустая пара `<>`?

- (a) Компилятор выводит аргументы типа `<String, List<String>>` из объявленного типа переменной
- (b) Создаётся сырой `HashMap`, а аргументы типа компилятор добавляет во время выполнения
- (c) Создаётся `HashMap<Object, Object>`, который затем преобразуется к объявленному типу
- (d) Это сокращение, которому нужен `var` слева, доступное начиная с Java 10

<details>
<summary>Ответ</summary>

- (a) ✅ С ромбовидным оператором аргументы типа вызова конструктора выводятся из контекста, здесь — из целевого типа `Map<String, List<String>>`. Он существует начиная с Java SE 7.[^tut-types-diamond][^jls-15-9]
- (b) ❌ `new HashMap()` без `<>` был бы сырым типом, с предупреждением о непроверяемом преобразовании. Аргументы типа никогда не добавляются во время выполнения: обобщённые типы проверяются при компиляции и стираются.[^tut-inference][^tut-erasure]
- (c) ❌ `HashMap<Object, Object>` нельзя преобразовать в `Map<String, List<String>>` (обобщённые типы инвариантны); выводятся аргументы `String` и `List<String>`.[^tut-inheritance][^tut-inference]
- (d) ❌ Ромбовидный оператор существует начиная с Java SE 7 и работает с явно типизированной переменной, как здесь; `var` ему не нужен.[^tut-types-diamond]

</details>

## `primitive-type-arguments` Какие объявления компилируются?

Какие из этих объявлений компилируются? Выберите все подходящие варианты.

- (a) `List<int> amounts = new ArrayList<>();`
- (b) `List<Integer> amounts = new ArrayList<>();`
- (c) `Map<String, long[]> balancesByAccount = new HashMap<>();`
- (d) `Optional<double> rate = Optional.empty();`

<details>
<summary>Ответ</summary>

- (a) ❌ Аргумент типа должен быть ссылочным типом или подстановочным типом; `int` — примитивный тип.[^jls-4-5-1][^tut-restrictions-primitives]
- (b) ✅ `Integer` — ссылочный тип, и автоупаковка преобразует значения `int` в `Integer`, когда вы их добавляете.[^tut-restrictions-primitives]
- (c) ✅ `long[]` — тип массива, а типы массивов — ссылочные типы, поэтому он может быть аргументом типа.[^jls-4-3][^jls-4-5-1][^tut-types]
- (d) ❌ То же правило, что в (a): `double` — примитивный тип; `Optional<Double>` скомпилировался бы.[^jls-4-5-1]

</details>

## `explain-why-generics` Зачем обобщённые типы?

Интервьюер спрашивает: «Зачем в Java обобщённые типы? Что вы потеряете, если будете везде использовать сырой `List`?» Ответьте так, как ответили бы на собеседовании, затем сравните с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** Обобщённые типы позволяют классу или методу принимать типы как параметры, поэтому `List<String>` сообщает компилятору, что хранит список. Тогда компилятор проверяет каждый `add` и каждое присваивание, и неверный тип становится ошибкой компиляции, а не `ClassCastException` где-то позже во время выполнения. Чтение не требует приведений. С сырыми типами вы получаете поведение до появления обобщённых типов: всё — `Object`, приводите вручную, а компилятор выдаёт только непроверяемые предупреждения. Кроме того, обобщённый код можно написать один раз для многих типов, как классы коллекций.[^tut-why][^tut-raw]

В вашем ответе было:

- [i1] Параметры типа позволяют классам, интерфейсам и методам работать с типами, которые задаёт пользователь кода
- [i2] Ошибки типов ловятся при компиляции, а не как `ClassCastException` во время выполнения
- [i3] При чтении не нужны явные приведения
- [i4] Сырые типы дают `Object` и только непроверяемые предупреждения; они существуют ради унаследованного кода
- [i5] Одна обобщённая реализация работает для многих типов элементов

</details>

## `invariance-assignments` Какие присваивания компилируются?

```java
List<Integer> fees = new ArrayList<>();
```

Какие из этих присваиваний компилируются? Выберите все подходящие варианты.

- (a) `List<Number> numbers = fees;`
- (b) `List<? extends Number> numbers = fees;`
- (c) `List<?> anything = fees;`
- (d) `List<Object> objects = fees;`
- (e) `Collection<Integer> collection = fees;`

<details>
<summary>Ответ</summary>

- (a) ❌ Обобщённые типы инвариантны: `List<Integer>` не подтип `List<Number>`, хотя `Integer` — подтип `Number`. Иначе через `numbers` можно было бы добавить `Double` в список `Integer`.[^tut-inheritance]
- (b) ✅ `List<? extends Number>` принимает список `Number` или любого его подтипа.[^tut-upper][^tut-subtyping]
- (c) ✅ Для любого конкретного типа `A` тип `List<A>` — подтип `List<?>`.[^tut-unbounded]
- (d) ❌ По той же причине, что в (a): `List<Integer>` и `List<Object>` — несвязанные типы.[^tut-inheritance][^tut-unbounded]
- (e) ✅ Подтипизация через обобщённый класс работает, пока аргумент типа не меняется: `List<Integer>` — подтип `Collection<Integer>`.[^tut-inheritance]

</details>

## `extends-wildcard-operations` Что можно делать с `? extends`?

```java
static void audit(List<? extends Number> amounts) {
    // which statements compile here?
}
```

Какие инструкции компилируются внутри `audit`? Выберите все подходящие варианты.

- (a) `amounts.add(10);`
- (b) `Number first = amounts.get(0);`
- (c) `amounts.add(null);`
- (d) `Integer first = amounts.get(0);`

<details>
<summary>Ответ</summary>

- (a) ❌ Список может оказаться `List<Double>`, поэтому компилятор не может принять `Integer`; javac сообщает `int cannot be converted to CAP#1`, где `CAP#1` — захваченный неизвестный тип.[^tut-guidelines][^jls-5-1-10]
- (b) ✅ Каким бы ни был тип элементов, он подтип `Number`, поэтому читать как `Number` безопасно.[^tut-upper]
- (c) ✅ `null` принадлежит любому ссылочному типу, поэтому это единственное значение, которое можно добавить.[^tut-guidelines]
- (d) ❌ Об элементах известно только, что они `Number`; в списке могут быть `Double`.[^tut-upper]

</details>

## `move-entries-signature` Выберите сигнатуру

Вы пишете утилиту, которая переносит проводки (ledger entries) из одного списка в другой: она читает каждый элемент `from` и добавляет его в `to`. Вызывающему коду нужно переносить `List<CardEntry>` в `List<LedgerEntry>`, где `CardEntry` расширяет `LedgerEntry`, и другие похожие сочетания. Какая сигнатура принимает их все и сохраняет код типобезопасным?

- (a) `static <T> void moveAll(List<T> from, List<T> to)`
- (b) `static <T> void moveAll(List<? super T> from, List<? extends T> to)`
- (c) `static <T> void moveAll(List<? extends T> from, List<? super T> to)`
- (d) `static void moveAll(List<?> from, List<?> to)`

<details>
<summary>Ответ</summary>

- (a) ❌ У обоих списков должен быть ровно один и тот же тип элементов, поэтому `List<CardEntry>` и `List<LedgerEntry>` нельзя передать вместе: ни один `T` не подходит для обоих.[^tut-inheritance]
- (b) ❌ Границы перепутаны: в `List<? extends T>` нельзя было бы добавлять, а из `List<? super T>` можно было бы читать только как `Object`.[^tut-guidelines]
- (c) ✅ `from` производит `T` и получает `extends`; `to` их потребляет и получает `super`. Это правило in/out (PECS), форма `Collections.copy(List<? super T> dest, List<? extends T> src)`.[^tut-guidelines][^collections-copy]
- (d) ❌ Она принимает любые списки, но метод не может добавить прочитанные элементы в `to`: `add` у `List<?>` принимает только `null`, и ничто не связывает два типа элементов.[^tut-unbounded]

</details>

## `erasure-runtime-output` Что стирание оставляет во время выполнения?

Что напечатает эта программа?

```java
import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<String> ids = new ArrayList<>();
        List<Integer> amounts = new ArrayList<>();
        System.out.println(ids.getClass() == amounts.getClass());
        System.out.println(ids.getClass().getSimpleName());
        Object o = amounts;
        System.out.println(o instanceof List<?>);
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
true
ArrayList
true
```

У всех параметризаций обобщённого класса во время выполнения один общий класс, поэтому у обоих списков класс `ArrayList`.[^jls-8-1-2] `List<?>` — материализуемый тип, поэтому `instanceof List<?>` компилируется и даёт true для любого списка; `instanceof List<String>` здесь не скомпилировался бы.[^jls-4-7][^jls-15-20-2]

</details>

## `comparable-super-bound` Зачем `? super T` в границе?

```java
class Payment implements Comparable<Payment> { /* compares by amount */ }
class CardPayment extends Payment { }

static <T extends Comparable<? super T>> T max(List<? extends T> items) { /* … */ }
```

`max(cardPayments)` со списком `List<CardPayment>` компилируется. С границей `<T extends Comparable<T>>` и параметром `List<T>` этот вызов не скомпилировался бы. Почему?

- (a) `CardPayment` наследует `Comparable<Payment>` и не является `Comparable<CardPayment>`; `? super T` принимает тип, сравнимый с одним из своих супертипов
- (b) `Comparable<T>` нельзя использовать как границу, потому что граница должна быть классом, поэтому подстановочный тип обязателен
- (c) `? super T` позволяет `max` сравнивать `CardPayment` с объектами несвязанных типов, например `String`
- (d) Стирание удаляет `Comparable<T>` во время выполнения, а `? super T` сохраняет границу в class-файле

<details>
<summary>Ответ</summary>

- (a) ✅ Унаследованный `compareTo` делает `CardPayment` сравнимым с `Payment`. Для `T extends Comparable<T>` нужно было бы `T = CardPayment` для списка и `T = Payment` для границы; `Comparable<? super T>` требует лишь, чтобы `T` был сравним с самим собой или с супертипом.[^bracha-comparable][^collections-sort]
- (b) ❌ Граница может быть типом интерфейса; `<T extends Comparable<T>>` допустима, просто здесь она слишком строгая.[^jls-4-4][^tut-bounded-methods]
- (c) ❌ `? super T` означает `T` или супертип `T`, например `Payment` или `Object`, а не несвязанный тип вроде `String`.[^tut-lower]
- (d) ❌ Обе границы стираются одинаково, до `Comparable`; подстановочный тип меняет только проверку при компиляции.[^jls-4-6]

</details>

## `erasure-forbidden` Что компилируется в обобщённом классе?

```java
public class Box<T> {
    // which members compile here?
}
```

Какие члены компилируются внутри `Box<T>`? Выберите все подходящие варианты.

- (a) `List<T> items = new ArrayList<>();`
- (b) `T make() { return new T(); }`
- (c) `static T cached;`
- (d) `T first(List<? extends T> list) { return list.get(0); }`
- (e) `boolean holds(Object x) { return x instanceof T; }`

<details>
<summary>Ответ</summary>

- (a) ✅ Переменная типа может быть аргументом типа, а ромбовидный оператор выводит `ArrayList<T>`.[^tut-types][^tut-types-diamond]
- (b) ❌ Нельзя создать экземпляр параметра типа; javac сообщает `unexpected type … found: type parameter T`. Передайте вместо этого `Supplier<T>` или `Class<T>`.[^tut-restrictions-new]
- (c) ❌ Параметр типа класса нельзя использовать в статическом контексте, а объявление статического поля — это он; у всех `Box<…>` один общий класс и одно статическое поле.[^jls-6-5-5-1][^jls-8-1-3][^tut-restrictions-static]
- (d) ✅ Каждый элемент `List<? extends T>` — это `T`, поэтому его можно вернуть как `T`.[^tut-upper]
- (e) ❌ Во время выполнения `T` неизвестен, поэтому приведение нельзя проверить; javac 17 сообщает `Object cannot be safely cast to T`.[^jls-15-20-2][^jls-4-12-2]

</details>

## `explain-erasure-workarounds` Объясните стирание типов

Интервьюер спрашивает: «Что такое стирание типов? Почему в Java нельзя написать `new T()` или `new T[10]` и что делать вместо этого?» Ответьте так, как ответили бы на собеседовании, затем сравните с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** Обобщённые типы проверяет компилятор, а затем стирает их: параметры типа заменяются своими границами (или `Object`), там, где значения извлекаются, вставляются приведения, а где нужно, генерируются методы-мосты. Поэтому `List<String>` и `List<Integer>` во время выполнения — один и тот же класс, и объект не знает своих аргументов типа. Вот почему `new T()` не может работать: выполняющийся код не знает, экземпляр какого класса создавать. Массивы проверяют каждую запись на соответствие типу элементов во время выполнения, поэтому для создания массива нужен материализуемый тип элементов, а `T` или `List<String>` таким не являются. Вместо этого нужную информацию передают явно: `Supplier<T>` или токен `Class<T>` для объектов, `Array.newInstance(type, n)` или `toArray(String[]::new)` для массивов, либо вместо массива используют `List<T>`. Стирание выбрали ради совместимости при миграции с кодом, написанным до появления обобщённых типов.[^tut-erasure][^jls-8-1-2][^tut-restrictions-new][^jls-10-5][^jls-15-10-1][^array-newinstance][^jls-4-7]

В вашем ответе было:

- [i1] Компилятор проверяет типы, затем заменяет параметры типа их границами и вставляет приведения
- [i2] Во время выполнения у всех параметризаций один общий класс; объекты не знают своих аргументов типа
- [i3] `new T()` невозможен, потому что во время выполнения `T` неизвестен
- [i4] Создание обобщённого массива запрещено, потому что массивы проверяют записи во время выполнения и им нужен материализуемый тип элементов
- [i5] Обходные пути: `Supplier<T>` или `Class<T>`, `Array.newInstance`, `toArray(IntFunction)` или `List`
- [i6] Причина стирания: совместимость при миграции с кодом, написанным до появления обобщённых типов

</details>

## `heap-pollution-hunt` ClassCastException без приведения

Сервис отчётов время от времени падает с:

```text
java.lang.ClassCastException: class java.lang.Integer cannot be cast to class java.lang.String
	at com.example.report.DailyReport.render(DailyReport.java:41)
```

Строка 41 — `for (String paymentId : paymentIds) {`, где `paymentIds` — `List<String>`, который заполняют несколько модулей, в том числе старый модуль импорта, написанный с сырыми типами. Какой следующий шаг самый эффективный?

- (a) Обернуть тело цикла в `try`/`catch (ClassCastException e)` и пропускать элементы, на которых происходит сбой
- (b) Создавать общий список через `Collections.checkedList(new ArrayList<>(), String.class)`, чтобы модуль, вставляющий `Integer`, какой бы он ни был, падал при вставке со своей собственной трассировкой стека
- (c) Запустить с выключенным JIT (`-Xint`): `ClassCastException` в строке без приведения указывает на ошибку JIT-компилятора
- (d) Заменить `List<String>` на `List<Object>` и приводить каждый элемент в цикле, чтобы сообщение об ошибке показывало элемент

<details>
<summary>Ответ</summary>

- (a) ❌ Это скрывает симптом и теряет платежи из отчёта; загрязнённый список остаётся загрязнённым, а модуль, который записывает неверные значения, по-прежнему неизвестен.[^jls-4-12-2]
- (b) ✅ Это загрязнение кучи: `List<String>` ссылается на список, в котором лежит `Integer`, а вызвать такое может только непроверяемая операция (например, вызов у сырого типа) или небезопасный псевдоним массива. В падающей строке стоит приведение, которое вставило стирание; ошибка там, где элемент был добавлен. Проверяемое представление падает при вставке, и документация `Collections` рекомендует именно это для отладки.[^jls-4-12-2][^collections-checked]
- (c) ❌ Приведение настоящее: компилятор вставляет `checkcast` там, где `String` извлекается из списка. Выключение JIT ничего не меняет в загрязнённом списке.[^tut-erasure]
- (d) ❌ Тогда приведение упадёт в том же месте по той же причине; ничто не укажет на модуль, который вставил `Integer`.[^jls-4-12-2]

</details>

## `safevarargs-decision` Где @SafeVarargs уместна?

На код-ревью просят добавить `@SafeVarargs` к этим методам. На каких она одновременно разрешена и правдива? Выберите все подходящие варианты.

- (a) `static <T> List<T> listOf(T... items)`, который копирует элементы в новый `ArrayList` и возвращает список
- (b) `static <T> T[] toArray(T... items)`, который возвращает `items`
- (c) `public <T> void addAll(T... items)` в классе без модификатора `final`, который добавляет элементы в поле
- (d) `private <T> void logAll(T... items)`, который печатает каждый элемент

<details>
<summary>Ответ</summary>

- (a) ✅ Тело только читает массив — это безопасное использование, которое описывает JLS; статический метод может нести эту аннотацию.[^jls-9-6-4-7]
- (b) ❌ Разрешена, но ложна: массив выходит наружу. Когда `toArray` вызывается из другого обобщённого метода, массив создаётся там как `Object[]`, и вызывающий код, ожидающий `String[]`, получает `ClassCastException`.[^jls-15-12-4-2]
- (c) ❌ Не разрешена: `@SafeVarargs` — ошибка компиляции на методе с переменной арностью, который не является ни `static`, ни `final`, ни `private`, потому что переопределение могло бы нарушить обещание.[^jls-9-6-4-7]
- (d) ✅ Private-методы экземпляра могут нести её начиная с Java 9, а чтение элементов для печати безопасно.[^jep213][^jls-9-6-4-7]

</details>

## `generic-varargs-output` Где создаётся массив?

Что напечатает эта программа?

```java
public class Main {
    static <T> T[] asArray(T... items) {
        return items;
    }

    static <T> T[] pair(T a, T b) {
        return asArray(a, b);
    }

    public static void main(String[] args) {
        String[] direct = asArray("EUR", "USD");
        System.out.println(direct.getClass().getSimpleName());
        Object[] viaPair = pair("EUR", "USD");
        System.out.println(viaPair.getClass().getSimpleName());
        try {
            String[] codes = pair("EUR", "USD");
            System.out.println(codes.length);
        } catch (ClassCastException e) {
            System.out.println("ClassCastException");
        }
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
String[]
Object[]
ClassCastException
```

Массив для вызова с varargs создаётся в месте вызова, со стиранием типа элементов параметра. В `main` вызов `asArray("EUR", "USD")` создаёт `String[]`. Внутри `pair` `T` стёрт до `Object`, поэтому этот вызов создаёт `Object[]`; javac предупреждает там о «unchecked generic array creation». Присваивание его `String[]` в `main` выполняет вставленное приведение, которое не проходит.[^jls-15-12-4-2][^jls-4-12-2]

</details>

## `bridge-in-stack-trace` Фрейм на строке объявления класса

Пакетная обработка платежей падает с:

```text
java.lang.ClassCastException: class java.lang.String cannot be cast to class com.example.Payment
	at com.example.ByAmount.compare(ByAmount.java:5)
	at com.example.LegacySorter.sort(LegacySorter.java:30)
```

Строка 5 файла `ByAmount.java` — `class ByAmount implements Comparator<Payment> {`; `compare(Payment a, Payment b)` начинается на строке 6. `LegacySorter` хранит компаратор как сырой `Comparator`. Что произошло?

- (a) JIT неправильно скомпилировал `compare`, поэтому номер строки указывает на объявление класса
- (b) В первой строке `compare(Payment, Payment)` ошибка, а javac указал строку перед ней
- (c) `ByAmount` нарушает контракт `Comparator`, и сортировка обнаружила это и выбросила исключение
- (d) Сгенерированный компилятором мост `compare(Object, Object)` не смог привести `String`, переданную через сырой `Comparator`

<details>
<summary>Ответ</summary>

- (a) ❌ Ничто не указывает на JIT: фрейм — настоящий метод, сгенерированный компилятором, а исключение — неудавшееся приведение.[^tut-bridge]
- (b) ❌ В настоящий `compare` вход так и не произошёл; падающий фрейм принадлежит другому методу с тем же именем.[^jls-15-12-4-5]
- (c) ❌ Сортировка, обнаружившая нарушение контракта, может выбросить `IllegalArgumentException`. Это сообщение — ошибка типа: `String` приводилась к `Payment`, что ничего не говорит о порядке.[^list-sort][^jls-15-12-4-5]
- (d) ✅ Из-за реализации `Comparator<Payment>` javac генерирует мост `compare(Object, Object)`, который приводит оба аргумента к `Payment` и вызывает настоящий метод; javac даёт мосту строку объявления класса. Сырая ссылка позволила `String` до него добраться.[^tut-bridge][^jls-15-12-4-5][^method-isbridge]

</details>

## `type-token-for-list` Запросите `List<Payment>`

У HTTP-клиента в вашем коде есть метод `<T> T get(String url, Class<T> type)`, который строит объект результата из JSON. Новый эндпоинт возвращает список платежей, и вызывающему коду нужен `List<Payment>`, элементы которого действительно являются объектами `Payment`. Как правильно передать этот тип?

- (a) `client.get(url, List<Payment>.class)`
- (b) `client.get(url, List.class)`, потому что маппер найдёт тип элементов по JSON
- (c) Добавить перегрузку, принимающую токен супертипа — анонимный подкласс вроде `new TypeRef<List<Payment>>() {}`, — и читать тип через `getGenericSuperclass()`
- (d) `client.get(url, (Class<List<Payment>>) (Class<?>) List.class)`, что сохраняет `Payment` в токене

<details>
<summary>Ответ</summary>

- (a) ❌ Это не компилируется: литерал класса называет класс, а `List<Payment>` классом не является.[^jls-15-8-2]
- (b) ❌ `List.class` — это `Class<List>`: он ничего не говорит о типе элементов, поэтому клиент не может знать, что нужно создавать объекты `Payment`.[^jls-15-8-2][^jls-4-7]
- (c) ✅ Анонимный подкласс объявляет своим суперклассом `TypeRef<List<Payment>>`; это объявление сохраняется в class-файле, и `getGenericSuperclass()` возвращает его с фактическими аргументами типа. Так работает `ParameterizedTypeReference` из Spring.[^jvms-4-7-9][^class-getgenericsuperclass][^spring-ptr]
- (d) ❌ Двойное приведение компилируется с непроверяемым предупреждением, но объект по-прежнему `List.class`: приведение ссылки только проверяет объект во время выполнения и не меняет его, поэтому токен не несёт типа элементов.[^jls-15-16][^jls-15-8-2]

</details>

## `design-typed-ids` Типизированные идентификаторы и обобщённые деньги

В платёжном сервисе у счетов, платежей и возвратов идентификаторы `UUID`, и недавний баг передал идентификатор счёта туда, где ожидался идентификатор платежа. Коллега предлагает `record Id<T>(UUID value)` в виде `Id<Account>`, `Id<Payment>`, а также `Money<C>` с параметром типа для валюты. Интервьюер просит оценить обе идеи. Ответьте, затем сравните с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** `Id<T>` заставляет компилятор отвергать перепутанные аргументы: `Id<Account>` нельзя передать туда, где ожидается `Id<Payment>`. Но защита заканчивается на компиляции. После стирания все `Id<…>` — один и тот же record-класс, а `equals` record-класса сравнивает компоненты, поэтому `Id<Account>` и `Id<Payment>` с одинаковым UUID равны и сталкиваются в множестве или карте `Id<?>`. Если это важно, используйте отдельный record-класс на каждую сущность (`AccountId`, `PaymentId`) ценой большего числа маленьких классов. `Money<C>` подходит плохо: валюта суммы приходит вместе с данными во время выполнения (`Currency.getInstance(code)`), параметр типа может проверить только валюты, известные при компиляции, а стирание всё равно убирает его во время выполнения. Храните валюту в поле и проверяйте её, когда суммы объединяются в одной операции.[^jls-8-1-2][^record-api][^currency-api]

В вашем ответе было:

- [i1] `Id<T>` превращает перепутанные идентификаторы в ошибки компиляции
- [i2] Во время выполнения все `Id<…>` — один класс, поэтому идентификаторы разных сущностей с одинаковым значением равны
- [i3] Отдельные типы идентификаторов для каждой сущности дают различие во время выполнения ценой большего числа классов
- [i4] Валюта — данные времени выполнения, которые параметр типа проверить не может, а стирание его убирает
- [i5] Деньги хранят валюту как значение и проверяют её, когда суммы объединяются в одной операции

</details>

[^tut-why]: [The Java Tutorials: Why Use Generics?](https://docs.oracle.com/javase/tutorial/java/generics/why.html)
[^tut-types]: [The Java Tutorials: Generic Types](https://docs.oracle.com/javase/tutorial/java/generics/types.html)
[^tut-types-diamond]: [The Java Tutorials: Generic Types, The Diamond](https://docs.oracle.com/javase/tutorial/java/generics/types.html#diamond)
[^tut-raw]: [The Java Tutorials: Raw Types](https://docs.oracle.com/javase/tutorial/java/generics/rawTypes.html)
[^tut-bounded-methods]: [The Java Tutorials: Generic Methods and Bounded Type Parameters](https://docs.oracle.com/javase/tutorial/java/generics/boundedTypeParams.html)
[^tut-inheritance]: [The Java Tutorials: Generics, Inheritance, and Subtypes](https://docs.oracle.com/javase/tutorial/java/generics/inheritance.html)
[^tut-inference]: [The Java Tutorials: Type Inference](https://docs.oracle.com/javase/tutorial/java/generics/genTypeInference.html)
[^tut-upper]: [The Java Tutorials: Upper Bounded Wildcards](https://docs.oracle.com/javase/tutorial/java/generics/upperBounded.html)
[^tut-unbounded]: [The Java Tutorials: Unbounded Wildcards](https://docs.oracle.com/javase/tutorial/java/generics/unboundedWildcards.html)
[^tut-lower]: [The Java Tutorials: Lower Bounded Wildcards](https://docs.oracle.com/javase/tutorial/java/generics/lowerBounded.html)
[^tut-subtyping]: [The Java Tutorials: Wildcards and Subtyping](https://docs.oracle.com/javase/tutorial/java/generics/subtyping.html)
[^tut-guidelines]: [The Java Tutorials: Guidelines for Wildcard Use](https://docs.oracle.com/javase/tutorial/java/generics/wildcardGuidelines.html)
[^tut-erasure]: [The Java Tutorials: Type Erasure](https://docs.oracle.com/javase/tutorial/java/generics/erasure.html)
[^tut-bridge]: [The Java Tutorials: Effects of Type Erasure and Bridge Methods](https://docs.oracle.com/javase/tutorial/java/generics/bridgeMethods.html)
[^tut-restrictions-primitives]: [The Java Tutorials: Restrictions on Generics, Cannot Instantiate Generic Types with Primitive Types](https://docs.oracle.com/javase/tutorial/java/generics/restrictions.html#instantiate)
[^tut-restrictions-new]: [The Java Tutorials: Restrictions on Generics, Cannot Create Instances of Type Parameters](https://docs.oracle.com/javase/tutorial/java/generics/restrictions.html#createObjects)
[^tut-restrictions-static]: [The Java Tutorials: Restrictions on Generics, Cannot Declare Static Fields Whose Types are Type Parameters](https://docs.oracle.com/javase/tutorial/java/generics/restrictions.html#createStatic)
[^bracha-comparable]: [Gilad Bracha, Generics in the Java Programming Language, §9 More Fun with Wildcards (TreeSet and Collections.max)](https://www.oracle.com/technetwork/java/javase/generics-tutorial-159168.pdf)
[^jls-4-3]: [Java Language Specification, Java SE 21, §4.3 Reference Types and Values](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.3)
[^jls-15-16]: [Java Language Specification, Java SE 21, §15.16 Cast Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.16)
[^list-sort]: [List.sort (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#sort(java.util.Comparator))
[^jls-4-4]: [Java Language Specification, Java SE 21, §4.4 Type Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.4)
[^jls-4-5-1]: [Java Language Specification, Java SE 21, §4.5.1 Type Arguments of Parameterized Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.5.1)
[^jls-4-6]: [Java Language Specification, Java SE 21, §4.6 Type Erasure](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.6)
[^jls-4-7]: [Java Language Specification, Java SE 21, §4.7 Reifiable Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.7)
[^jls-4-12-2]: [Java Language Specification, Java SE 21, §4.12.2 Variables of Reference Type (heap pollution)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.2)
[^jls-5-1-10]: [Java Language Specification, Java SE 21, §5.1.10 Capture Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.10)
[^jls-6-5-5-1]: [Java Language Specification, Java SE 21, §6.5.5.1 Simple Type Names](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.5.5.1)
[^jls-8-1-2]: [Java Language Specification, Java SE 21, §8.1.2 Generic Classes and Type Parameters](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.2)
[^jls-8-1-3]: [Java Language Specification, Java SE 21, §8.1.3 Inner Classes and Enclosing Instances (static context)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.3)
[^jls-9-6-4-7]: [Java Language Specification, Java SE 21, §9.6.4.7 @SafeVarargs](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6.4.7)
[^jls-10-5]: [Java Language Specification, Java SE 21, §10.5 Array Store Exception](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.5)
[^jls-15-8-2]: [Java Language Specification, Java SE 21, §15.8.2 Class Literals](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.8.2)
[^jls-15-9]: [Java Language Specification, Java SE 21, §15.9 Class Instance Creation Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.9)
[^jls-15-10-1]: [Java Language Specification, Java SE 21, §15.10.1 Array Creation Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.10.1)
[^jls-15-12-4-2]: [Java Language Specification, Java SE 21, §15.12.4.2 Evaluate Arguments](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.2)
[^jls-15-12-4-5]: [Java Language Specification, Java SE 21, §15.12.4.5 Create Frame, Synchronize, Transfer Control (bridge methods)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.5)
[^jls-15-20-2]: [Java Language Specification, Java SE 21, §15.20.2 The instanceof Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.20.2)
[^jvms-4-7-9]: [Java Virtual Machine Specification, Java SE 21, §4.7.9 The Signature Attribute](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html#jvms-4.7.9)
[^collections-copy]: [Collections.copy (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#copy(java.util.List,java.util.List))
[^collections-sort]: [Collections.sort (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#sort(java.util.List))
[^collections-checked]: [Collections.checkedCollection and checkedList (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#checkedCollection(java.util.Collection,java.lang.Class))
[^array-newinstance]: [Array.newInstance (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Array.html#newInstance(java.lang.Class,int))
[^class-getgenericsuperclass]: [Class.getGenericSuperclass (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html#getGenericSuperclass())
[^method-isbridge]: [Method.isBridge (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Method.html#isBridge())
[^record-api]: [Record (Java SE 21 API): equals](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#equals(java.lang.Object))
[^currency-api]: [Currency (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Currency.html)
[^jep213]: [JEP 213: Milling Project Coin (JDK 9): @SafeVarargs on private instance methods](https://openjdk.org/jeps/213)
[^spring-ptr]: [Spring Framework API: ParameterizedTypeReference](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/ParameterizedTypeReference.html)
