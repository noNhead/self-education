---
id: java.core-apis.generics
lang: ru
title: "Обобщённые типы (generics)"
outcomes:
  junior:
    - "Объяснять, что дают обобщённые типы по сравнению с сырыми типами и приведениями, и пользоваться параметризованными типами вроде List<String> с ромбовидным оператором"
    - "Объяснять, почему аргумент типа должен быть ссылочным типом и что при этом делает упаковка"
  middle:
    - "Писать обобщённые классы, интерфейсы и методы, в том числе с ограниченными параметрами типа вроде T extends Comparable<? super T>"
    - "Пользоваться ограниченными подстановочными типами: выбирать между ?, ? extends и ? super для параметра и объяснять, почему List<Integer> не является List<Number>"
    - "Объяснять стирание типов и его последствия и обходить их с помощью токенов Class<T>, Array.newInstance и поставщиков (Supplier)"
  senior:
    - "Диагностировать загрязнение кучи за ClassCastException, далёким от своей причины, и решать, когда @SafeVarargs безопасна"
    - "Объяснять методы-мосты и узнавать их в выводе javap и трассировках стека"
    - "Проектировать обобщённые API (подстановочные типы в параметрах, токены типов, рекурсивные границы, типизированные идентификаторы) и отстаивать компромиссы"
translation_of: README.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-30
  checked_by: [verify-content]
---

# Обобщённые типы (generics)

> **Почему это важно:** интерфейсы коллекций, `Optional` и `Comparator` — обобщённые типы, поэтому вы пользуетесь обобщёнными типами всякий раз, когда пользуетесь этими API.[^collection-addall][^optional-api][^comparator-comparing] Junior-разработчику они нужны, чтобы пользоваться стандартной библиотекой без приведений типов. Middle-разработчик пишет обобщённые методы и выбирает правильный подстановочный тип. Senior-инженер объясняет, почему `ClassCastException` выбрасывается в строке, где нет приведения, и проектирует API, которые трудно использовать неправильно.

## TL;DR

- Обобщённый (generic) класс, интерфейс или метод объявляет **параметры типа** (`List<E>`); код, который им пользуется, передаёт **аргументы типа** (`List<String>`), и типы проверяет компилятор, а не ваши приведения.[^tut-why][^tut-types]
- Аргументы типа — ссылочные типы или подстановочные типы, но никогда не примитивные: `List<int>` не компилируется, а `List<Integer>` с автоупаковкой компилируется.[^jls-4-5-1][^tut-restrictions-primitives]
- Обобщённые типы **инвариантны**: `List<Integer>` не является `List<Number>`. Подстановочные типы ослабляют это правило: читайте из `? extends T`, записывайте в `? super T`, как в `Collections.copy(List<? super T> dest, List<? extends T> src)`.[^tut-inheritance][^tut-guidelines][^collections-copy]
- Обобщённые типы реализованы через **стирание типов**: компилятор проверяет типы, затем заменяет переменные типа их границами и вставляет приведения, поэтому во время выполнения у всех параметризаций один общий класс.[^tut-erasure][^jls-8-1-2]
- Стирание объясняет ограничения: нельзя `new T()`, нельзя `new T[n]`, нельзя `instanceof List<String>` для `Object`, нельзя статическое поле типа `T`, нельзя две перегрузки с одинаковым стиранием, нельзя обобщённые классы исключений.[^tut-restrictions]
- **Загрязнение кучи** (heap pollution: `List<String>`, в котором лежит `Integer`) возможно только после непроверяемого предупреждения или небезопасного псевдонима массива, а `ClassCastException` возникает позже, при чтении.[^jls-4-12-2]

## Junior: параметры типа вместо приведений

Эту тему впервые ждут на уровне middle, поэтому этот слой короткий: то, что нужно, чтобы читать обобщённый код и пользоваться им.

### Что исправляют обобщённые типы

Без обобщённых типов коллекция отдаёт вам `Object`, и каждое чтение требует приведения.[^tut-raw][^tut-why] Ничто не мешает положить туда значение не того типа, и ошибка проявляется только тогда, когда выполняется приведение. Java Tutorials называют преимуществами обобщённых типов более строгую проверку типов во время компиляции и отказ от приведений.[^tut-why] Вот старый стиль, с **сырым типом** (raw type, обобщённый тип без аргументов типа):[^tut-raw]

```java title="RawList.java"
import java.util.ArrayList;
import java.util.List;

public class RawList {
    public static void main(String[] args) {
        List paymentIds = new ArrayList();     // raw type: a list of Object
        paymentIds.add("P-1");
        paymentIds.add(42);                    // compiles: anything goes in
        for (Object element : paymentIds) {
            String id = (String) element;      // the cast fails for 42
            System.out.println(id);
        }
    }
}
```

javac 17 компилирует это с примечанием (`RawList.java uses unchecked or unsafe operations`), а программа падает во время выполнения:

```text
P-1
Exception in thread "main" java.lang.ClassCastException: class java.lang.Integer cannot be cast to class java.lang.String (java.lang.Integer and java.lang.String are in module java.base of loader 'bootstrap')
	at RawList.main(RawList.java:10)
```

С аргументом типа та же ошибка становится ошибкой компиляции, а чтение не требует приведения:

<!-- snippet -->
```java
List<String> paymentIds = new ArrayList<>();
paymentIds.add("P-1");
paymentIds.add(42);                // error: incompatible types: int cannot be converted to String
String first = paymentIds.get(0);  // no cast
```

### Как читать угловые скобки

`List<E>` — **обобщённый тип**: `E` — его **параметр типа** (type parameter). `List<String>` — **параметризованный тип** (parameterized type), а `String` — **аргумент типа** (type argument).[^tut-types] По соглашению параметры типа — одна заглавная буква: `E` для элемента (element), `K` и `V` для ключа и значения (key, value), `T` для типа (type).[^tut-types] У типа может быть несколько параметров, как в `Map<String, List<String>>`.

Начиная с Java SE 7 аргументы типа в вызове конструктора можно опустить, если компилятор может вывести их из контекста. Пустую пару `<>` неформально называют **ромбовидным оператором** (diamond):[^tut-types-diamond]

<!-- snippet -->
```java
Map<String, List<String>> paymentsByAccount = new HashMap<>();   // HashMap<String, List<String>>
```

Без ромбовидного оператора `new HashMap()` — сырой тип, и присваивание даёт предупреждение о непроверяемом преобразовании (unchecked conversion).[^tut-inference]

### Аргументы типа — только ссылочные типы

Аргумент типа — ссылочный тип или подстановочный тип; примитивный тип им быть не может, поэтому `List<int>` недопустим.[^jls-4-5-1] Используйте вместо него класс-обёртку, и автоупаковка сама преобразует `int` в `Integer` и обратно:[^tut-restrictions-primitives]

```java title="Boxing.java"
import java.util.ArrayList;
import java.util.List;

public class Boxing {
    public static void main(String[] args) {
        List<Integer> amounts = new ArrayList<>();
        amounts.add(1250);                     // int 1250 is boxed to an Integer
        amounts.add(800);
        int total = 0;
        for (int amount : amounts) {           // each Integer is unboxed to int
            total += amount;
        }
        System.out.println(total);
    }
}
```

Вывод:

```text
2050
```

У упаковки есть свои ловушки; они разобраны в уроке [Переменные, примитивные и ссылочные типы](../../01-basics/variables-and-types/). Выбор коллекции — тема урока [Коллекции](../collections/); в этом уроке коллекции служат только примерами.

## Middle: обобщённый код, подстановочные типы и стирание

### Обобщённые классы, интерфейсы и методы

Класс обобщённый, если он объявляет параметры типа; они идут после имени класса в угловых скобках.[^jls-8-1-2] С интерфейсами то же самое: `Comparable<T>` и `Comparator<T>`, знакомые по уроку [Интерфейсы и абстрактные классы](../../02-oop/interfaces-and-abstract-classes/), — обобщённые интерфейсы.[^comparable-api] Метод обобщённый, если он объявляет собственные параметры типа; они стоят перед типом возвращаемого значения.[^jls-8-4-4][^tut-methods] Record-класс (record) тоже может быть обобщённым:

```java title="Pages.java"
import java.util.List;
import java.util.Optional;

public class Pages {
    record Page<T>(List<T> items, int number) {
        Optional<T> first() {
            return items.isEmpty() ? Optional.empty() : Optional.of(items.get(0));
        }
    }

    static <T> Page<T> pageOf(List<T> all, int number, int size) {
        int from = Math.min(number * size, all.size());
        int to = Math.min(from + size, all.size());
        return new Page<>(all.subList(from, to), number);
    }

    public static void main(String[] args) {
        Page<String> page = pageOf(List.of("P-1", "P-2", "P-3"), 1, 2);
        String first = page.first().orElse("none");    // no cast
        System.out.println(page + " first=" + first);
        Page<Integer> empty = Pages.<Integer>pageOf(List.of(), 0, 10);
        System.out.println(empty.first().isPresent());
    }
}
```

Вывод:

```text
Page[items=[P-3], number=1] first=P-3
false
```

`Page<T>` — обобщённый класс; `pageOf` — обобщённый метод со своим `T`. Внутри класса `T` используется как любой другой тип, и в каждом использовании `Page<String>` на месте `T` оказывается `String`.[^jls-4-5]

### Выведение типов

Аргументы типа для вызова обобщённого метода пишут редко: компилятор выводит их из аргументов и, где может, из типа, которому присваивается результат (**целевой тип**, target type).[^jls-8-4-4][^tut-inference] `pageOf(List.of("P-1", …), 1, 2)` выводит `T = String` из аргумента. `Pages.<Integer>pageOf(List.of(), 0, 10)` передаёт аргумент типа явно (**явный аргумент типа**, type witness); здесь хватило бы и целевого типа `Page<Integer>`. Начиная с Java SE 8 аргумент метода тоже служит целевым типом, поэтому `processStringList(Collections.emptyList())` компилируется без явного аргумента типа.[^tut-inference-target]

Выведение выбирает наиболее конкретный тип, который подходит для всех аргументов. Для `static <T> T pick(T a1, T a2)` вызов `pick("d", new ArrayList<String>())` выводит `Serializable` — супертип обоих.[^tut-inference] Полный алгоритм (редукция, инкорпорация, разрешение границ переменных выведения) описан в главе 18 JLS.[^jls-18]

### Ограниченные параметры типа

У параметра типа без границы граница — `Object`.[^jls-4-4] Граница ограничивает аргументы типа и позволяет коду вызывать методы границы: с `<T extends Comparable<T>>` можно вызвать `compareTo`, а у простого `T` — нельзя.[^tut-bounded][^tut-bounded-methods] `extends` здесь означает «расширяет или реализует».[^tut-bounded]

`T extends Comparable<T>` часто слишком строго. Класс, который наследует `compareTo` от суперкласса, сравним с суперклассом, а не с самим собой, поэтому граница не выполняется:[^bracha-comparable]

```java title="Bounds.java"
import java.util.List;

public class Bounds {
    static class Payment implements Comparable<Payment> {
        final long cents;
        Payment(long cents) { this.cents = cents; }
        public int compareTo(Payment other) { return Long.compare(cents, other.cents); }
        public String toString() { return getClass().getSimpleName() + "(" + cents + ")"; }
    }

    static class CardPayment extends Payment {          // Comparable<Payment>, not <CardPayment>
        CardPayment(long cents) { super(cents); }
    }

    static <T extends Comparable<? super T>> T max(List<? extends T> items) {
        T best = items.get(0);
        for (T item : items) {
            if (item.compareTo(best) > 0) best = item;
        }
        return best;
    }

    public static void main(String[] args) {
        List<CardPayment> cards = List.of(new CardPayment(500), new CardPayment(1200));
        CardPayment top = max(cards);
        System.out.println(top);
    }
}
```

Вывод:

```text
CardPayment(1200)
```

Если вместо этого объявить `static <T extends Comparable<T>> T max(List<T> items)`, вызов `max(cards)` не компилируется. javac 17 сообщает `inference variable T has incompatible equality constraints Payment,CardPayment`: `T` пришлось бы быть `CardPayment` для списка и `Payment` для границы. Учебник Брахи (Bracha) по обобщённым типам выводит общее правило: для API, который должен работать с произвольными сравнимыми типами, нужен `Comparable<? super T>`.[^bracha-comparable] Так сделано в JDK: `Collections.sort` объявлен как `<T extends Comparable<? super T>> void sort(List<T> list)`.[^collections-sort]

У параметра типа может быть **несколько границ**, `<T extends A & B & C>`: он подтип каждой из них, а граница-класс, если есть, должна стоять первой.[^tut-bounded][^jls-4-4] Первая граница определяет и стирание (ниже).[^jls-4-4] Поэтому `Collections.max` объявлен как `<T extends Object & Comparable<? super T>> T max(Collection<? extends T> coll)`: лишний `Object` делает так, что стёртый метод возвращает `Object`, как до появления обобщённых типов, и старые class-файлы, которые его вызывают, продолжают работать.[^collections-max][^bracha-max]

### Инвариантность: `List<Integer>` не является `List<Number>`

`Integer` — подтип `Number`, но `List<Integer>` не подтип `List<Number>`; при двух разных конкретных аргументах типа параметризованные типы не связаны.[^tut-inheritance][^tut-subtyping] Если бы такое присваивание было разрешено, через представление `List<Number>` можно было бы добавить `Double` в список, который должен хранить только `Integer`. javac 17 его отвергает:

<!-- snippet -->
```java
List<Integer> fees = new ArrayList<>();
List<Number> numbers = fees;   // error: incompatible types: List<Integer> cannot be converted to List<Number>
```

Массивы ведут себя наоборот: `Integer[]` — подтип `Number[]` (массивы **ковариантны**), и та же ошибка ловится только во время выполнения, исключением `ArrayStoreException`, как показано в уроке [Массивы](../../01-basics/arrays/).[^jls-4-10-3][^jls-10-5] Подтипизация через сам обобщённый класс по-прежнему работает: `ArrayList<String>` — подтип `List<String>`, который подтип `Collection<String>`, пока аргумент типа не меняется.[^tut-inheritance]

### Подстановочные типы: `?`, `? extends` и `? super`

**Подстановочный тип** (wildcard) `?` обозначает неизвестный тип, и у него может быть верхняя граница (`? extends B`) или нижняя граница (`? super B`), но не обе сразу.[^jls-4-5-1][^tut-lower] Каждая форма позволяет параметру принимать больше типов аргументов и разрешает разные операции:[^tut-upper][^tut-lower][^tut-unbounded]

| Тип параметра | Принимает списки элементов типа | Читать элементы можно как | Добавлять можно |
|---------------|---------------------------------|---------------------------|-----------------|
| `List<Number>` | только `Number` | `Number` | `Number` и его подтипы |
| `List<? extends Number>` | `Number`, `Integer`, `Double`, … | `Number` | только `null` |
| `List<? super Integer>` | `Integer`, `Number`, `Object` | `Object` | `Integer` |
| `List<?>` | любого | `Object` | только `null` |

```java title="Wildcards.java"
import java.util.ArrayList;
import java.util.List;

public class Wildcards {
    static double sum(List<? extends Number> amounts) {    // reads Numbers
        double total = 0;
        for (Number n : amounts) total += n.doubleValue();
        return total;
    }

    static void addFees(List<? super Integer> sink) {       // writes Integers
        sink.add(25);
        sink.add(40);
    }

    static int count(List<?> anything) {                     // needs no element type
        return anything.size();
    }

    public static void main(String[] args) {
        List<Integer> fees = new ArrayList<>(List.of(10));
        List<Double> rates = List.of(1.5, 2.5);
        List<Number> numbers = new ArrayList<>();
        addFees(fees);
        addFees(numbers);
        System.out.println(sum(fees) + " " + sum(rates) + " " + sum(numbers));
        System.out.println(count(fees) + count(List.of("EUR", "USD")));
    }
}
```

Вывод:

```text
75.0 4.0 65.0
5
```

Компилятор следит за этой таблицей. Через `List<? extends Number> readable = fees` вызов `readable.add(1)` отвергается (`incompatible types: int cannot be converted to CAP#1`), потому что список может оказаться `List<Double>`. Через `List<? super Integer>` метод `get` возвращает `Object`, поэтому `Integer back = writable.get(0)` тоже отвергается. `CAP#1` в этих сообщениях — **захват** (capture) подстановочного типа, новая переменная типа, которая обозначает «тот единственный неизвестный тип этого списка»; к нему вернётся часть senior.[^jls-5-1-10][^tut-capture]

Подстановочные типы создают подтипизацию, которой нет у обычных аргументов типа. Диаграмма показывает для `Integer` и `Number`, какие типы списков являются подтипами каких (стрелка идёт от подтипа к супертипу); `List<?>` — супертип любого типа списка, а сами `List<Integer>` и `List<Number>` не связаны.[^tut-subtyping][^jls-4-5-1][^jls-4-10-2]

```mermaid
flowchart BT
  li["List#lt;Integer#gt;"] --> lei["List#lt;? extends Integer#gt;"]
  lei --> len["List#lt;? extends Number#gt;"]
  ln["List#lt;Number#gt;"] --> len
  ln --> lsn["List#lt;? super Number#gt;"]
  lsn --> lsi["List#lt;? super Integer#gt;"]
  li --> lsi
  len --> any["List#lt;?#gt;"]
  lsi --> any
```

Подстановочный тип — не тот тип, объект которого можно создать: `new ArrayList<?>()` не допускается, и подстановочный тип не используется как аргумент типа в вызове обобщённого метода или в супертипе.[^jls-15-9][^tut-wildcards]

### Правило in/out (PECS)

Какой подстановочный тип нужен параметру? Java Tutorials дают рекомендации в зависимости от того, что делает параметр:[^tut-guidelines]

- параметр **«in»**, который поставляет данные методу, получает подстановочный тип с верхней границей (`extends`);
- параметр **«out»**, который получает данные от метода, получает подстановочный тип с нижней границей (`super`);
- параметр «in», который используется только через методы `Object`, получает неограниченный подстановочный тип (`?`);
- параметр, который используется и для in, и для out, подстановочного типа не получает.

Книга Джошуа Блоха (Joshua Bloch) *Effective Java* называет то же правило **PECS**: «producer `extends`, consumer `super`» (производитель — `extends`, потребитель — `super`).[^pecs] `Collections.copy` ему следует: `<T> void copy(List<? super T> dest, List<? extends T> src)`. Источник производит `T`, а приёмник их потребляет.[^collections-copy]

```java title="CopyDemo.java"
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class CopyDemo {
    public static void main(String[] args) {
        List<Integer> source = List.of(100, 250);                  // produces Integers
        List<Number> target = new ArrayList<>(List.of(0, 0, 0.5)); // consumes them
        Collections.copy(target, source);
        System.out.println(target);
    }
}
```

Вывод:

```text
[100, 250, 0.5]
```

С `copy(List<T> dest, List<T> src)` этот вызов не скомпилировался бы, потому что ни один `T` не может быть одновременно `Integer` и `Number`. JDK применяет это правило повсюду: `Collection<E>.addAll(Collection<? extends E> c)` читает из своего аргумента, `List<E>.sort(Comparator<? super E> c)` передаёт элементы компаратору, а `Comparator.comparing` принимает `Function<? super T, ? extends U>`, которая потребляет `T` и производит `U`.[^collection-addall][^list-sort][^comparator-comparing] Функциональные интерфейсы — тема урока [Лямбды, функциональные интерфейсы и стримы](../lambdas-and-streams/).

Эти рекомендации не относятся к типам возвращаемого значения: Java Tutorials советуют избегать подстановочного типа возвращаемого значения, потому что он заставляет вызывающий код иметь дело с подстановочными типами.[^tut-guidelines]

### Сырые типы и непроверяемые предупреждения

Сырой тип — это имя обобщённого типа без аргументов типа, например `List`.[^jls-4-8] Сырые типы существуют ради совместимости с кодом, написанным до появления обобщённых типов: многие классы API, например классы коллекций, не были обобщёнными до JDK 5.0.[^tut-raw] JLS допускает их только как уступку этому унаследованному коду, настоятельно не рекомендует их в новом коде и говорит, что будущая версия языка может их запретить.[^jls-4-8]

Когда компилятор не может доказать, что операция типобезопасна, он выдаёт **непроверяемое предупреждение** (unchecked warning): например, при вызове `add` у сырого `List` или при присваивании сырого типа параметризованному (**непроверяемое преобразование**, unchecked conversion).[^jls-4-8][^jls-5-1-9] По умолчанию javac печатает только итоговое примечание; `-Xlint:unchecked` показывает каждое предупреждение, а `-Xlint:rawtypes` ещё и предупреждает об использовании сырых типов.[^tut-raw][^javac-xlint] Для `RawList.java` выше:

```text
RawList.java:7: warning: [unchecked] unchecked call to add(E) as a member of the raw type List
        paymentIds.add("P-1");
                      ^
  where E is a type-variable:
    E extends Object declared in interface List
```

`@SuppressWarnings("unchecked")` скрывает такие предупреждения.[^tut-raw] Непроверяемое предупреждение означает, что компилятор не смог что-то проверить; оно не означает, что код неверен, но часть senior показывает, что идёт не так, когда он неверен.

### Стирание типов

Обобщённые типы — механизм времени компиляции. Чтобы реализовать их, компилятор применяет **стирание типов** (type erasure): заменяет каждый параметр типа его границей или `Object`, если границы нет, вставляет приведения там, где они нужны для типобезопасности, и генерирует методы-мосты (часть senior), чтобы полиморфизм продолжал работать.[^tut-erasure] JLS определяет стирание `|T|` типа: параметризованный тип `G<T1,…,Tn>` стирается до `G`, переменная типа — до стирания своей самой левой границы, а `T[]` — до `|T|[]`.[^jls-4-6]

Диаграмма показывает, что происходит с `List<String>` на пути к JVM.[^tut-erasure][^jls-8-1-2]

```mermaid
flowchart LR
  src["Исходный код: List#lt;String#gt;"] -->|"javac проверяет типы"| erased["После стирания: List и приведения"]
  erased -->|"компилируется в"| cls["Class-файл: один тип List"]
  cls -->|"выполняется как"| jvm["JVM: один класс для всех List#lt;…#gt;"]
```

Поэтому у всех параметризаций обобщённого класса во время выполнения один общий класс,[^jls-8-1-2] а приведение, которое вы больше не пишете, никуда не делось — оно в байт-коде:

```java title="Erasure.java"
import java.util.ArrayList;
import java.util.List;

public class Erasure {
    static String first(List<String> ids) {
        return ids.get(0);
    }

    public static void main(String[] args) {
        List<String> ids = new ArrayList<>(List.of("P-1"));
        List<Integer> amounts = new ArrayList<>();
        System.out.println(ids.getClass() == amounts.getClass());
        System.out.println(ids.getClass().getName());
        System.out.println(first(ids));
    }
}
```

Вывод:

```text
true
java.util.ArrayList
P-1
```

`javap -c Erasure` в JDK 17 показывает байт-код `first`: `List.get` возвращает `Object`, и компилятор добавил `checkcast` к `String`:[^javap-tool]

```text
  static java.lang.String first(java.util.List<java.lang.String>);
    Code:
       0: aload_0
       1: iconst_0
       2: invokeinterface #7,  2            // InterfaceMethod java/util/List.get:(I)Ljava/lang/Object;
       7: checkcast     #13                 // class java/lang/String
      10: areturn
```

Ограниченная переменная типа стирается до своей первой границы. `javap -s` печатает и обобщённое объявление, и стёртый дескриптор метода `Bounds.max` из примера выше: `T` стал `Comparable`, а `List<? extends T>` — `List`:[^jls-4-6][^tut-erasure-types]

```text
  static <T extends java.lang.Comparable<? super T>> T max(java.util.List<? extends T>);
    descriptor: (Ljava/util/List;)Ljava/lang/Comparable;
```

Почему стирание? JLS называет решение не делать все обобщённые типы доступными во время выполнения одним из самых важных и спорных в языке. Главной причиной была **совместимость при миграции** (migration compatibility): существующий код и библиотеки могли переходить на обобщённые типы независимо друг от друга, без второй, обобщённой копии библиотеки коллекций.[^jls-4-7]

### Что запрещает стирание, и как это обойти

javac 17 отвергает каждую пронумерованную строку этого класса:

<!-- snippet -->
```java title="Restrictions.java"
import java.util.List;
import java.util.Set;

public class Restrictions<T> {
    private static T defaultValue;                      // 1

    T create() { return new T(); }                      // 2

    T[] newArray() { return new T[10]; }                // 3

    List<String>[] lists() { return new List<String>[3]; }   // 4

    boolean isStrings(Object o) { return o instanceof List<String>; }   // 5

    void print(Set<String> ids) { }                     // 6
    void print(Set<Integer> amounts) { }

    static class Failure<E> extends Exception { }       // 7
}
```

| # | Сообщение javac 17 | Почему | Обходной путь |
|---|--------------------|--------|---------------|
| 1 | `non-static type variable T cannot be referenced from a static context` | Параметр типа класса нельзя использовать в статическом контексте, а объявление статического поля к нему относится.[^jls-6-5-5-1][^jls-8-1-3] Статическое поле одно на все параметризации, у которых один общий класс.[^tut-restrictions-static] | Сделать поле полем экземпляра или использовать обобщённый статический метод. |
| 2 | `unexpected type` … `required: class` `found: type parameter T` | Нельзя создать экземпляр параметра типа;[^tut-restrictions-new] переменные типа не материализуются, поэтому выполняющийся код не знает, что такое `T`.[^jls-4-12-2] | Передать `Supplier<T>` (например, `Payment::new`) или `Class<T>`. |
| 3 | `generic array creation` | Выражение создания массива должно называть материализуемый тип элементов (ниже), потому что JVM проверяет каждую запись в массив на соответствие типу его элементов.[^jls-15-10-1][^jls-10-5] | `Array.newInstance(type, n)` с `Class<T>`, `collection.toArray(String[]::new)` или `List<T>` вместо массива. |
| 4 | `generic array creation` | То же правило: `List<String>` не материализуемый тип.[^jls-15-10-1] | `List<List<String>>`; или `new List<?>[3]`, что разрешено.[^jls-15-10-1] |
| 5 | `Object cannot be safely cast to List<String>` | `instanceof` требует приведения, которое проверяется во время выполнения, а во время выполнения `List<String>` не отличить от `List<Integer>`.[^jls-15-20-2][^tut-restrictions-cast] | `o instanceof List<?>`, затем проверить элементы. |
| 6 | `name clash: print(Set<Integer>) and print(Set<String>) have the same erasure` | Методы с одинаковым именем в одном классе должны иметь разные стирания; оба стираются до `print(Set)`.[^jls-8-4-8-3][^tut-restrictions-overload] | Дать им разные имена. |
| 7 | `a generic class may not extend java.lang.Throwable` | Механизм перехвата исключений JVM работает только с необобщёнными классами.[^jls-8-1-2] `catch (T e)` — тоже ошибка, а `throws T` разрешено.[^tut-restrictions-catch] | Хранить данные в полях необобщённого исключения (см. [Исключения](../exceptions/)). |

Строка 5 не запрещает обобщённые типы в `instanceof` как таковые. Правило в том, что выражение должно приводиться к типу без непроверяемого предупреждения.[^jls-15-20-2] Поэтому `o instanceof List<?>` компилируется, как и `instanceof ArrayList<String>` для переменной со статическим типом `List<String>`, потому что тогда аргумент типа уже известен.[^jls-15-20-2][^tut-restrictions-cast]

Обходные пути в коде:

```java title="Workarounds.java"
import java.lang.reflect.Array;
import java.util.ArrayList;
import java.util.List;
import java.util.function.Supplier;

public class Workarounds {
    @SuppressWarnings("unchecked")      // safe: the array's component type is `type`
    static <T> T[] newArray(Class<T> type, int length) {
        return (T[]) Array.newInstance(type, length);
    }

    static <T> List<T> filled(Supplier<? extends T> factory, int count) {
        List<T> items = new ArrayList<>();
        for (int i = 0; i < count; i++) items.add(factory.get());   // instead of new T()
        return items;
    }

    public static void main(String[] args) {
        String[] codes = newArray(String.class, 2);
        System.out.println(codes.getClass().getSimpleName() + " " + codes.length);
        List<StringBuilder> buffers = filled(StringBuilder::new, 3);
        System.out.println(buffers.size());
        String[] fromList = List.of("EUR", "USD").toArray(String[]::new);
        System.out.println(fromList.getClass().getSimpleName());
        Object o = List.of("EUR");
        if (o instanceof List<?> list) System.out.println("a list of " + list.size());
    }
}
```

Вывод:

```text
String[] 2
3
String[]
a list of 1
```

- `Array.newInstance(Class<?> componentType, int length)` создаёт массив с заданным типом компонентов во время выполнения, поэтому `newArray(String.class, 2)` действительно `String[]`.[^array-newinstance] Приведение к `T[]` непроверяемое, поэтому нужна `@SuppressWarnings`; оно безопасно, потому что массив создан с правильным типом компонентов.
- `Supplier` создаёт объекты, которые не может создать `new T()`. Параметр имеет тип `Supplier<? extends T>` по правилу in/out: он производит `T`.[^tut-guidelines]
- `Collection.toArray(IntFunction<T[]> generator)` (Java 11+) создаёт массив нужного типа времени выполнения.[^collection-toarray]
- В последней строке используется образец типа (type pattern), окончательный начиная с Java 16;[^jep394] сопоставление с образцом — тема урока [Сопоставление с образцом](../pattern-matching/).

Учебник Брахи по обобщённым типам называет объект `Class<T>`, используемый таким образом, **токеном типа времени выполнения** (run-time type token).[^bracha-tokens] Тип `String.class` — `Class<String>`, поэтому токен передаёт аргумент типа в метод.[^jls-15-8-2] Такие параметры есть и в JDK, например `EnumMap(Class<K> keyType)`.[^enummap]

## Senior: обобщённые типы в продакшен-коде

### Загрязнение кучи: ClassCastException вдали от ошибки

**Загрязнение кучи** (heap pollution) — ситуация, когда переменная параметризованного типа ссылается на объект, который не относится к этому типу, например `List<String>`, в котором лежит `Integer`. JLS говорит, что оно может возникнуть, только если программа выполнила операцию, дающую непроверяемое предупреждение при компиляции, или создала псевдоним массива с нематериализуемым типом элементов через переменную сырого или необобщённого супертипа (например, `Object[]`).[^jls-4-12-2] Во время выполнения его не обнаружить, потому что объекты не несут информации об аргументах типа, с которыми они созданы.[^jls-4-12-2]

Операции из этого списка включают вызовы у сырых типов и непроверяемые приведения,[^jls-4-12-2] поэтому старый код с сырыми типами — типичный источник. Выглядит это так:

```java title="HeapPollution.java"
import java.util.ArrayList;
import java.util.List;

public class HeapPollution {
    static void legacyImport(List target) {     // old code with a raw type
        target.add(42);                         // unchecked warning; no run-time check
    }

    public static void main(String[] args) {
        List<String> ids = new ArrayList<>();
        ids.add("P-1");
        legacyImport(ids);                      // ids now holds an Integer
        System.out.println(ids.size());
        for (String id : ids) {                 // the inserted cast fails here
            System.out.println(id);
        }
    }
}
```

Вывод:

```text
2
P-1
Exception in thread "main" java.lang.ClassCastException: class java.lang.Integer cannot be cast to class java.lang.String (java.lang.Integer and java.lang.String are in module java.base of loader 'bootstrap')
	at HeapPollution.main(HeapPollution.java:14)
```

Трассировка стека указывает на строку 14, заголовок цикла, где в исходном коде нет приведения: это `checkcast`, который вставило стирание. `legacyImport`, метода, положившего туда `Integer`, в трассировке нет вовсе, а в сервисе плохой элемент мог быть добавлен часами раньше, другим запросом. Как найти и предотвратить:

- **Читайте предупреждения.** Компилируйте с `-Xlint:unchecked` (и `-Xlint:rawtypes`), а `-Werror` заставляет javac остановиться, когда возникает предупреждение.[^javac-xlint][^javac-werror] По правилу JLS выше источник загрязнения — операция, которая дала непроверяемое предупреждение, или небезопасный псевдоним массива, поэтому предупреждения указывают на кандидатов.[^jls-4-12-2]
- **Падайте при вставке.** `Collections.checkedList(list, String.class)` возвращает представление, которое выбрасывает `ClassCastException`, как только вставляется элемент не того типа. Его документация рекомендует именно это для отладки: временно оберните коллекцию, запустите снова, и программа упадёт там, где вставляется неверный элемент.[^collections-checked] С `List<String> ids = Collections.checkedList(new ArrayList<>(), String.class);` в программе выше JDK 17 падает внутри `legacyImport`:

```text
Exception in thread "main" java.lang.ClassCastException: Attempt to insert class java.lang.Integer element into collection with element type class java.lang.String
	at java.base/java.util.Collections$CheckedCollection.typeCheck(Collections.java:3135)
	at java.base/java.util.Collections$CheckedCollection.add(Collections.java:3183)
	at CheckedView.legacyImport(CheckedView.java:7)
	at CheckedView.main(CheckedView.java:13)
```

Проверяемое представление также защищает коллекцию, которую вы передаёте коду, который не контролируете.[^collections-checked]

### Обобщённые varargs и @SafeVarargs

Параметр varargs — это массив. Для вызова `m(T... items)` массив создаёт компилятор, и поскольку для создания массива нужен материализуемый тип элементов, он создаёт массив стирания, `Object[]` для неограниченного `T`, и непроверяемо преобразует его в `T[]`. JLS требует в этом месте непроверяемого предупреждения, которое javac выдаёт как «unchecked generic array creation».[^jls-15-12-4-2] Объявление такого метода тоже получает предупреждение, потому что параметр varargs с нематериализуемым типом элементов может вызвать загрязнение кучи.[^jls-9-6-4-7][^tut-nonreifiable]

`@SafeVarargs` на методе — обещание автора, что тело обращается с массивом безопасно; она убирает предупреждения у объявления и во всех местах вызова.[^jls-9-6-4-7][^safevarargs-api] Она разрешена только там, где метод нельзя переопределить: на конструкторах и на методах `static`, `final` или `private` (на private-методах экземпляра — начиная с Java 9).[^jls-9-6-4-7][^jep213] JDK её использует, например, на `List.of(E... elements)`.[^list-of]

Когда обещание правдиво? Канонический пример JLS — метод, который только читает массив и добавляет его элементы в коллекцию.[^jls-9-6-4-7] Запись в массив небезопасна, как и выпуск массива наружу: вызывающий код, получивший его, может ожидать `T[]`, который на самом деле `Object[]`:

```java title="Varargs.java"
import java.util.ArrayList;
import java.util.List;

public class Varargs {
    @SafeVarargs                                    // only reads the array: safe
    static <T> List<T> listOf(T... items) {
        List<T> result = new ArrayList<>();
        for (T item : items) result.add(item);
        return result;
    }

    static <T> T[] asArray(T... items) {            // lets the array escape: unsafe
        return items;
    }

    static <T> T[] pair(T a, T b) {
        return asArray(a, b);                       // the array is created here, as Object[]
    }

    public static void main(String[] args) {
        System.out.println(listOf("EUR", "USD"));
        String[] codes = asArray("EUR", "USD");     // created by this call site: String[]
        System.out.println(codes.getClass().getSimpleName());
        String[] both = pair("EUR", "USD");         // ClassCastException
    }
}
```

javac 17 с `-Xlint:unchecked` предупреждает у `asArray` (`Possible heap pollution from parameterized vararg type T`) и внутри `pair` (`unchecked generic array creation for varargs parameter of type T[]`). Запуск:

```text
[EUR, USD]
String[]
Exception in thread "main" java.lang.ClassCastException: class [Ljava.lang.Object; cannot be cast to class [Ljava.lang.String; ([Ljava.lang.Object; and [Ljava.lang.String; are in module java.base of loader 'bootstrap')
	at Varargs.main(Varargs.java:24)
```

При прямом вызове со строками `asArray` получает `String[]`, созданный в месте вызова. При вызове через обобщённый `pair` массив создаётся внутри `pair`, где `T` стёрт, поэтому это `Object[]`, и приведение, вставленное в `main`, не проходит. Аннотация `@SafeVarargs` на `asArray` скрыла бы оба предупреждения и оставила бы сбой. Собственный пример JLS тела, которое нельзя аннотировать, присваивает массив переменной `Object[]` и записывает в него `List<Integer>`.[^jls-4-12-2]

### Методы-мосты

Когда класс расширяет параметризованный класс или реализует параметризованный интерфейс, стёртые сигнатуры могут перестать совпадать. `ByAmount implements Comparator<Long>` объявляет `compare(Long, Long)`, а стёртый метод интерфейса — `compare(Object, Object)`. Чтобы переопределение работало, компилятор генерирует синтетический **метод-мост** (bridge method) со стёртой сигнатурой, который приводит аргументы и вызывает настоящий метод.[^tut-bridge][^jls-15-12-4-5] Урок [Наследование и полиморфизм](../../02-oop/inheritance-and-polymorphism/) показывает другой случай, где нужны мосты, — ковариантные типы возвращаемого значения.

```java title="Bridge.java"
import java.lang.reflect.Method;
import java.util.Arrays;
import java.util.Comparator;

public class Bridge {
    static class ByAmount implements Comparator<Long> {
        public int compare(Long a, Long b) {
            return Long.compare(a, b);
        }
    }

    public static void main(String[] args) {
        Arrays.stream(ByAmount.class.getDeclaredMethods())
                .map(m -> m + " bridge=" + m.isBridge())
                .sorted()
                .forEach(System.out::println);
        Comparator raw = new ByAmount();
        raw.compare("EUR", 1L);                     // the bridge method's cast fails
    }
}
```

Вывод:

```text
public int Bridge$ByAmount.compare(java.lang.Long,java.lang.Long) bridge=false
public int Bridge$ByAmount.compare(java.lang.Object,java.lang.Object) bridge=true
Exception in thread "main" java.lang.ClassCastException: class java.lang.String cannot be cast to class java.lang.Long (java.lang.String and java.lang.Long are in module java.base of loader 'bootstrap')
	at Bridge$ByAmount.compare(Bridge.java:6)
	at Bridge.main(Bridge.java:18)
```

`Method.isBridge()` различает эти два метода.[^method-isbridge] В class-файле у моста флаги `ACC_BRIDGE` и `ACC_SYNTHETIC` (`javap -v` печатает `flags: (0x1041) ACC_PUBLIC, ACC_BRIDGE, ACC_SYNTHETIC`),[^jvms-4-6] а `javap -p -c 'Bridge$ByAmount'` показывает его код (`-p` показывает все члены, `-c` — байт-код):[^javap-tool]

```text
  public int compare(java.lang.Object, java.lang.Object);
    Code:
       0: aload_0
       1: aload_1
       2: checkcast     #8                  // class java/lang/Long
       5: aload_2
       6: checkcast     #8                  // class java/lang/Long
       9: invokevirtual #17                 // Method compare:(Ljava/lang/Long;Ljava/lang/Long;)I
      12: ireturn
```

Это поведение, которого требует JLS §15.12.4.5: когда стирание вызываемого метода отличается от стирания объявления времени компиляции и у аргумента неверный тип, `ClassCastException` выбрасывается до выполнения тела метода, и JLS отмечает, что реализации могут делать это с помощью методов-мостов.[^jls-15-12-4-5] Две вещи, которые надо узнавать в трассировке стека:

- Фрейм `Bridge$ByAmount.compare(Bridge.java:6)` указывает на строку **объявления класса**, а не на строку `compare`: javac 17 дал мосту этот номер строки (`javap -l` показывает `line 6: 0` в его таблице номеров строк). Этот фрейм и есть мост.
- У настоящего `compare` фрейма нет: приведение в мосте не прошло ещё до входа в него. Вызывающий код передал значение неверного типа через сырую или непроверяемую ссылку — та же первопричина, что и у загрязнения кучи.

### Что переживает стирание во время выполнения

Тип **материализуемый** (reifiable), если он полностью доступен во время выполнения: необобщённый тип класса или интерфейса, сырой тип, примитивный тип, параметризованный тип, все аргументы типа которого — неограниченные подстановочные типы (`List<?>`), массив материализуемого типа или вложенный тип, составленный только из материализуемых частей.[^jls-4-7] Объекты не знают своих аргументов типа, но объявления знают. Компилятор Java обязан записать атрибут `Signature` для каждого класса, интерфейса, конструктора, метода, поля и компонента record, в объявлении которого используются переменные типа или параметризованные типы. Сигнатуры служат рефлексии, отладке и компиляции по class-файлам; JVM от Oracle не проверяет их при загрузке классов, а читают их методы рефлексии, такие как `Class.getGenericSuperclass()`.[^jvms-4-7-9] `javap -v Bounds` показывает такую сигнатуру для `max`: `Signature: #68 // <T::Ljava/lang/Comparable<-TT;>;>(Ljava/util/List<+TT;>;)TT;`.

**Токен супертипа** (super type token) пользуется этим: анонимный подкласс записывает аргумент типа в объявлении своего суперкласса, где его может прочитать `getGenericSuperclass()`.[^class-getgenericsuperclass][^spring-ptr]

```java title="TypeTokens.java"
import java.lang.reflect.ParameterizedType;
import java.lang.reflect.Type;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class TypeTokens {
    abstract static class TypeRef<T> {
        final Type type;

        TypeRef() {
            ParameterizedType superType = (ParameterizedType) getClass().getGenericSuperclass();
            type = superType.getActualTypeArguments()[0];
        }
    }

    public static void main(String[] args) {
        TypeRef<List<String>> ref = new TypeRef<List<String>>() {};  // an anonymous subclass
        System.out.println(ref.type);
        List<String> ids = new ArrayList<>();
        System.out.println(Arrays.toString(ids.getClass().getTypeParameters()));
    }
}
```

Вывод:

```text
java.util.List<java.lang.String>
[E]
```

Токен знает `List<String>`; сам объект списка знает только, что у его класса есть параметр типа с именем `E`.[^class-getgenericsuperclass][^class-gettypeparameters] Это важно везде, где библиотека создаёт объекты из данных, например JSON-маппер или HTTP-клиент, читающий `List<Payment>`. Объект `Class` не может описать этот тип: литерал класса называет класс, поэтому `List.class` — это `Class<List>`, а `List<Payment>.class` не существует.[^jls-15-8-2] `ParameterizedTypeReference` из Spring — такой токен: его документация говорит создать анонимный подкласс, чтобы захватить обобщённый тип и сохранить его во время выполнения.[^spring-ptr]

### Проектирование обобщённых API

Правила, которые следуют из описанных выше механизмов, с источниками:

- **Подстановочные типы в параметрах помогают вызывающему коду.** `addAll(Collection<? extends E>)` принимает `List<Integer>` для `Collection<Number>`; `Collection<E>` была бы «излишне ограничительной» (unnecessarily restrictive).[^jls-4-5-1] Применяйте правило in/out.[^tut-guidelines]
- **Параметр типа, использованный один раз, — это подстановочный тип.** Если `T` встречается в одном параметре и не выражает зависимости между параметрами, типом возвращаемого значения или предложением throws, JLS называет обобщённый метод «плохим стилем» (bad style) и предпочитает подстановочный тип: `void printAll(Collection<?> items)`, а не `<T> void printAll(Collection<T> items)`.[^jls-4-5-1]
- **Никаких подстановочных типов в типах возвращаемого значения.** Вызывающему коду пришлось бы с ними разбираться.[^tut-guidelines]
- **`Comparable<? super T>` и `Comparator<? super T>`**, чтобы работали подклассы, унаследовавшие порядок.[^bracha-comparable][^list-sort]
- **Следите, чтобы стирания различались.** Перегрузки, которые различаются только аргументами типа, не компилируются (`print(Set<String>)` и `print(Set<Integer>)` выше), а класс не может реализовать две параметризации одного интерфейса, например `Comparable<Payment>` и `Comparable<Refund>`.[^jls-8-4-8-3]

**Захват подстановочного типа и вспомогательные методы.** Метод, принимающий `List<?>`, не может положить обратно в список прочитанный из него элемент: `list.set(i, list.get(j))` падает с `Object cannot be converted to CAP#1`, потому что компилятор знает только, что элемент — `Object`. Исправляет это приватный обобщённый вспомогательный метод: когда `List<?>` передаётся в `<T> swapHelper(List<T>)`, выведение подставляет в `T` переменную захвата.[^tut-capture][^jls-5-1-10] JLS объясняет `Collections.reverse(List<?>)` тем же приёмом со вспомогательным методом.[^jls-5-1-10] Публичная сигнатура остаётся простой, с `?`, а вспомогательный метод — деталь реализации:

```java title="Capture.java"
import java.util.ArrayList;
import java.util.List;

public class Capture {
    static void swap(List<?> list, int i, int j) {
        swapHelper(list, i, j);             // T is inferred as the captured type
    }

    private static <T> void swapHelper(List<T> list, int i, int j) {
        T tmp = list.get(i);
        list.set(i, list.get(j));
        list.set(j, tmp);
    }

    public static void main(String[] args) {
        List<String> ids = new ArrayList<>(List.of("P-1", "P-2", "P-3"));
        swap(ids, 0, 2);
        System.out.println(ids);
    }
}
```

Вывод:

```text
[P-3, P-2, P-1]
```

Вспомогательный метод не исправит действительно небезопасный код: пример из Java Tutorials меняет местами первые элементы двух списков `List<? extends Number>`, что могло бы положить `Integer` в `List<Double>`; там ошибка компиляции правильна.[^tut-capture]

**Типобезопасная карта значений разных типов.** `Map<Class<?>, Object>` с обобщёнными методами `put` и `get` с ключами `Class<T>` хранит значения разных типов и возвращает каждое с его собственным типом, без непроверяемых приведений, потому что `Class.cast` проверяет во время выполнения и выбрасывает `ClassCastException` для значения не того типа.[^class-cast] Например, контекст запроса:

```java title="RequestContext.java"
import java.util.HashMap;
import java.util.Map;

public class RequestContext {
    private final Map<Class<?>, Object> values = new HashMap<>();

    <T> void put(Class<T> key, T value) {
        values.put(key, key.cast(value));       // also rejects wrong values from raw callers
    }

    <T> T get(Class<T> key) {
        return key.cast(values.get(key));       // a checked cast: no unchecked warning
    }

    public static void main(String[] args) {
        RequestContext ctx = new RequestContext();
        ctx.put(String.class, "req-42");
        ctx.put(Integer.class, 3);
        String requestId = ctx.get(String.class);
        int attempt = ctx.get(Integer.class);
        System.out.println(requestId + " attempt " + attempt);
    }
}
```

Вывод:

```text
req-42 attempt 3
```

Её ограничение — снова литерал класса: ключа для `List<String>` нет, есть только для `List`.[^jls-15-8-2]

**Рекурсивные границы.** `java.lang.Enum` объявлен как `Enum<E extends Enum<E>>`, и у каждого класса перечисления `E` прямой суперкласс — `Enum<E>`.[^enum-api][^jls-8-9] Поэтому `compareTo(E o)` принимает только константы того же перечисления: `Status.NEW.compareTo(Channel.CARD)` не компилируется (`incompatible types: Channel cannot be converted to Status`).[^enum-api] Тот же приём даёт иерархию строителей (builder), методы которой возвращают тип подкласса, так что вызовы выстраиваются в цепочку без приведений:

```java title="Builders.java"
public class Builders {
    abstract static class PaymentBuilder<B extends PaymentBuilder<B>> {
        long cents;

        B amount(long cents) {
            this.cents = cents;
            return self();                  // the subclass type, not PaymentBuilder
        }

        abstract B self();
    }

    static final class CardPaymentBuilder extends PaymentBuilder<CardPaymentBuilder> {
        String last4;

        CardPaymentBuilder card(String last4) {
            this.last4 = last4;
            return this;
        }

        CardPaymentBuilder self() { return this; }

        String build() { return "card *" + last4 + " " + cents; }
    }

    public static void main(String[] args) {
        String payment = new CardPaymentBuilder().amount(1250).card("4242").build();
        System.out.println(payment);
    }
}
```

Вывод:

```text
card *4242 1250
```

`amount` объявлен в базовом классе, но возвращает `CardPaymentBuilder`, поэтому за ним может идти `.card(…)`. Цена — сигнатура, которую труднее читать, и граница не мешает подклассу передать в качестве `B` другой тип строителя; она только позволяет правильному использованию пройти проверку типов.

### Обобщённые типы в финтех-коде

**Типизированные идентификаторы.** Платёжный код передаёт много идентификаторов одного и того же Java-типа (`UUID`, `long`), и перестановка двух аргументов компилируется. Параметр типа, который не встречается ни в одном поле, а только в типе, позволяет компилятору их различать:

```java title="TypedIds.java"
import java.util.HashSet;
import java.util.List;
import java.util.UUID;

public class TypedIds {
    record Id<T>(UUID value) { }

    static final class Account { }
    static final class Payment { }

    static String refund(Id<Payment> payment, Id<Account> account) {
        return "refund " + payment.value() + " to " + account.value();
    }

    public static void main(String[] args) {
        UUID uuid = UUID.fromString("00000000-0000-0000-0000-000000000007");
        Id<Account> account = new Id<>(uuid);
        Id<Payment> payment = new Id<>(uuid);
        System.out.println(refund(payment, account));
        // refund(account, payment);                  // does not compile
        System.out.println(account.equals(payment));  // true: one class at run time
        System.out.println(new HashSet<Id<?>>(List.of(account, payment)).size());
    }
}
```

Вывод:

```text
refund 00000000-0000-0000-0000-000000000007 to 00000000-0000-0000-0000-000000000007
true
1
```

Если поменять аргументы местами, javac 17 сообщает `incompatible types: Id<Account> cannot be converted to Id<Payment>`. Защита действует только во время компиляции: во время выполнения у всех параметризаций один общий класс,[^jls-8-1-2] а `equals` record-класса сравнивает его компоненты,[^record-api] поэтому `Id<Account>` и `Id<Payment>` с одинаковым значением равны, и множество или карта `Id<?>` сохранит только один из них. Если идентификаторы разных сущностей должны различаться и во время выполнения, это даёт отдельный record-класс на каждую сущность (`AccountId`, `PaymentId`) ценой одного маленького класса на сущность. Что выбрать — проектное решение, а не правило.

**Деньги обычно не делают обобщёнными.** Параметр типа окупается, когда один и тот же код работает для многих типов.[^tut-why] Валюта же — значение, которое приходит вместе с данными: экземпляры `java.util.Currency` идентифицируются кодами ISO 4217 и получаются через `getInstance` во время выполнения.[^currency-api] Тип `Money<EUR>` проверял бы только валюты, известные на момент компиляции кода, а стирание убрало бы во время выполнения даже это. Поэтому лучше подходит дизайн, в котором валюта хранится в поле и проверяется, когда две суммы объединяются в одной операции; как это сделать с `BigDecimal` — тема урока [Числа и деньги](../bigdecimal-and-money/). Это снова суждение, основанное на том, где живёт информация: в типах или в данных.

**Где обобщённые типы оправдывают себя** в таком коде, по эмпирическому правилу (это суждение, а не стандарт): репозитории и типы результатов (`Repository<T, ID>`, `Page<T>`), типизированные идентификаторы и утилиты библиотечного вида. Признаки злоупотребления — параметры типа, которые никто не меняет, рекурсивные границы в прикладном коде и подстановочные типы в типах возвращаемого значения, от которых Java Tutorials предостерегают.[^tut-guidelines]

## Частые ошибки и заблуждения

- **«`List<Integer>` — это `List<Number>`, потому что `Integer` — это `Number`».** Обобщённые типы инвариантны; для параметра, который читает числа, используйте `List<? extends Number>`.[^tut-inheritance][^tut-upper]
- **«`List<Object>` и `List<?>` — одно и то же».** В `List<Object>` можно добавить любой объект, а в `List<?>` — только `null`; и `List<String>` является `List<?>`, но не `List<Object>`.[^tut-unbounded]
- **«`List<? extends T>` доступен только для чтения».** Не строго: можно добавить `null`, вызвать `clear`, удалить элемент через итератор и записать обратно элементы через вспомогательный метод с захватом.[^tut-guidelines]
- **«Сырой тип `List` — то же самое, что `List<Object>`».** Сырой тип отключает обобщённую проверку типов для этой переменной, с непроверяемыми предупреждениями; `List<Object>` проверяется полностью.[^jls-4-8][^tut-raw]
- **«Обобщённых типов нет во время выполнения, значит, они не дают безопасности».** Проверки выполняются во время компиляции, и компилятор вставляет приведения; загрязнение кучи во время выполнения не обнаружить, поэтому непроверяемые предупреждения и важны.[^tut-erasure][^jls-4-12-2]
- **«Вся обобщённая информация стирается».** Объекты не знают своих аргументов типа, но объявления классов, полей и методов хранят их в атрибутах `Signature` для рефлексии.[^jvms-4-7-9]
- **«`@SafeVarargs` делает метод с varargs безопасным».** Это обещание автора, и она только подавляет предупреждения. Метод, который записывает в массив или выпускает его наружу, остаётся небезопасным.[^jls-9-6-4-7][^safevarargs-api]
- **«`instanceof` никогда не работает с обобщёнными типами».** Работает, когда приведение проверяемое: `o instanceof List<?>` всегда, а `instanceof ArrayList<String>` — для переменной `List<String>`.[^jls-15-20-2]
- **«`ClassCastException` возникает из-за приведения, которое написал я».** С обобщёнными типами он часто возникает из-за приведения, вставленного компилятором, или из метода-моста, в строке, где в исходном коде нет приведения.[^tut-erasure][^tut-bridge]

## На собеседовании

### Junior

- Зачем использовать `List<String>` вместо сырого `List`?
- Что такое ромбовидный оператор (diamond)?
- Почему нельзя написать `List<int>`?

### Middle

- Является ли `List<Integer>` подтипом `List<Number>`? Почему нет и чем отличаются массивы?
- Когда используют `? extends`, `? super` и `?`? Объясните PECS на примере `Collections.copy`.
- Что такое стирание типов? Почему нельзя написать `new T()` или `new T[10]` и что делать вместо этого?
- Почему `Collections.max` объявлен с `T extends Object & Comparable<? super T>`?

### Senior

- `ClassCastException` выбрасывается в цикле `for` по `List<String>`, в строке без приведения. Как найти причину?
- Когда безопасно ставить на метод `@SafeVarargs`?
- В трассировке стека `compare` встречается дважды, один раз на строке объявления класса. Что это за фрейм?
- Как сохранить тип `List<Payment>` доступным во время выполнения для JSON-маппера?
- Сделали бы вы `Money` обобщённым по валюте? А идентификаторы?

## Проверьте себя

### Junior

- [ ] Я могу объяснить, что дают обобщённые типы по сравнению с сырыми типами и приведениями, и пользоваться параметризованными типами с ромбовидным оператором
- [ ] Я могу объяснить, почему аргументы типа — ссылочные типы и что делает автоупаковка с `List<Integer>`

### Middle

- [ ] Я могу написать обобщённый класс и обобщённый метод с границей вроде `T extends Comparable<? super T>`
- [ ] Я могу выбрать `?`, `? extends` или `? super` для параметра и объяснить, почему `List<Integer>` не является `List<Number>`
- [ ] Я могу объяснить стирание типов, перечислить, что оно запрещает, и обойти это с помощью `Class<T>`, `Array.newInstance` и `Supplier`

### Senior

- [ ] Я могу проследить `ClassCastException` до загрязнения кучи и найти причину с помощью `-Xlint` и `Collections.checkedList`
- [ ] Я могу объяснить методы-мосты и узнать их в выводе `javap` и в трассировках стека
- [ ] Я могу спроектировать обобщённый API с подстановочными типами в параметрах, токенами типов, рекурсивными границами или типизированными идентификаторами и отстоять компромиссы

## Что почитать дальше

- [The Java Tutorials: Generics](https://docs.oracle.com/javase/tutorial/java/generics/index.html): вся тема шаг за шагом, с упражнениями (написано для JDK 8).
- [JLS §4.5–4.8](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.5): параметризованные типы, подстановочные типы, стирание, материализуемые и сырые типы.
- [JLS §4.12.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.2) и [§9.6.4.7](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6.4.7): загрязнение кучи и `@SafeVarargs`.
- [Gilad Bracha, Generics in the Java Programming Language](https://www.oracle.com/technetwork/java/javase/generics-tutorial-159168.pdf): исходный учебник, в том числе о том, как проектировались сигнатуры самого JDK.

[^tut-why]: [The Java Tutorials: Why Use Generics?](https://docs.oracle.com/javase/tutorial/java/generics/why.html)
[^tut-types]: [The Java Tutorials: Generic Types](https://docs.oracle.com/javase/tutorial/java/generics/types.html)
[^tut-types-diamond]: [The Java Tutorials: Generic Types, The Diamond](https://docs.oracle.com/javase/tutorial/java/generics/types.html#diamond)
[^tut-raw]: [The Java Tutorials: Raw Types](https://docs.oracle.com/javase/tutorial/java/generics/rawTypes.html)
[^tut-methods]: [The Java Tutorials: Generic Methods](https://docs.oracle.com/javase/tutorial/java/generics/methods.html)
[^tut-bounded]: [The Java Tutorials: Bounded Type Parameters](https://docs.oracle.com/javase/tutorial/java/generics/bounded.html)
[^tut-bounded-methods]: [The Java Tutorials: Generic Methods and Bounded Type Parameters](https://docs.oracle.com/javase/tutorial/java/generics/boundedTypeParams.html)
[^tut-inheritance]: [The Java Tutorials: Generics, Inheritance, and Subtypes](https://docs.oracle.com/javase/tutorial/java/generics/inheritance.html)
[^tut-inference]: [The Java Tutorials: Type Inference](https://docs.oracle.com/javase/tutorial/java/generics/genTypeInference.html)
[^tut-inference-target]: [The Java Tutorials: Type Inference, Target Types](https://docs.oracle.com/javase/tutorial/java/generics/genTypeInference.html#target_types)
[^tut-wildcards]: [The Java Tutorials: Wildcards](https://docs.oracle.com/javase/tutorial/java/generics/wildcards.html)
[^tut-upper]: [The Java Tutorials: Upper Bounded Wildcards](https://docs.oracle.com/javase/tutorial/java/generics/upperBounded.html)
[^tut-unbounded]: [The Java Tutorials: Unbounded Wildcards](https://docs.oracle.com/javase/tutorial/java/generics/unboundedWildcards.html)
[^tut-lower]: [The Java Tutorials: Lower Bounded Wildcards](https://docs.oracle.com/javase/tutorial/java/generics/lowerBounded.html)
[^tut-subtyping]: [The Java Tutorials: Wildcards and Subtyping](https://docs.oracle.com/javase/tutorial/java/generics/subtyping.html)
[^tut-capture]: [The Java Tutorials: Wildcard Capture and Helper Methods](https://docs.oracle.com/javase/tutorial/java/generics/capture.html)
[^tut-guidelines]: [The Java Tutorials: Guidelines for Wildcard Use](https://docs.oracle.com/javase/tutorial/java/generics/wildcardGuidelines.html)
[^tut-erasure]: [The Java Tutorials: Type Erasure](https://docs.oracle.com/javase/tutorial/java/generics/erasure.html)
[^tut-erasure-types]: [The Java Tutorials: Erasure of Generic Types](https://docs.oracle.com/javase/tutorial/java/generics/genTypes.html)
[^tut-bridge]: [The Java Tutorials: Effects of Type Erasure and Bridge Methods](https://docs.oracle.com/javase/tutorial/java/generics/bridgeMethods.html)
[^tut-nonreifiable]: [The Java Tutorials: Non-Reifiable Types, Heap Pollution](https://docs.oracle.com/javase/tutorial/java/generics/nonReifiableVarargsType.html#heap_pollution)
[^tut-restrictions]: [The Java Tutorials: Restrictions on Generics](https://docs.oracle.com/javase/tutorial/java/generics/restrictions.html)
[^tut-restrictions-primitives]: [The Java Tutorials: Restrictions on Generics, Cannot Instantiate Generic Types with Primitive Types](https://docs.oracle.com/javase/tutorial/java/generics/restrictions.html#instantiate)
[^tut-restrictions-new]: [The Java Tutorials: Restrictions on Generics, Cannot Create Instances of Type Parameters](https://docs.oracle.com/javase/tutorial/java/generics/restrictions.html#createObjects)
[^tut-restrictions-static]: [The Java Tutorials: Restrictions on Generics, Cannot Declare Static Fields Whose Types are Type Parameters](https://docs.oracle.com/javase/tutorial/java/generics/restrictions.html#createStatic)
[^tut-restrictions-cast]: [The Java Tutorials: Restrictions on Generics, Cannot Use Casts or instanceof with Parameterized Types](https://docs.oracle.com/javase/tutorial/java/generics/restrictions.html#cannotCast)
[^tut-restrictions-catch]: [The Java Tutorials: Restrictions on Generics, Cannot Create, Catch, or Throw Objects of Parameterized Types](https://docs.oracle.com/javase/tutorial/java/generics/restrictions.html#cannotCatch)
[^tut-restrictions-overload]: [The Java Tutorials: Restrictions on Generics, Cannot Overload a Method Where the Formal Parameter Types of Each Overload Erase to the Same Raw Type](https://docs.oracle.com/javase/tutorial/java/generics/restrictions.html#cannotOverload)
[^bracha-comparable]: [Gilad Bracha, Generics in the Java Programming Language, §9 More Fun with Wildcards (TreeSet and Collections.max)](https://www.oracle.com/technetwork/java/javase/generics-tutorial-159168.pdf)
[^bracha-max]: [Gilad Bracha, Generics in the Java Programming Language, §10 Converting Legacy Code to Use Generics](https://www.oracle.com/technetwork/java/javase/generics-tutorial-159168.pdf)
[^bracha-tokens]: [Gilad Bracha, Generics in the Java Programming Language, §7.3 Arrays and §8 Class Literals as Run-time Type Tokens](https://www.oracle.com/technetwork/java/javase/generics-tutorial-159168.pdf)
[^pecs]: [Dustin Marx, 2009 JavaOne: Still Effective Java (InfoWorld), on the PECS acronym Bloch introduced in the second edition of Effective Java](https://www.infoworld.com/article/2165019/2009-javaone-still-effective-java.html)
[^jls-4-4]: [Java Language Specification, Java SE 21, §4.4 Type Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.4)
[^jls-4-5]: [Java Language Specification, Java SE 21, §4.5 Parameterized Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.5)
[^jls-4-5-1]: [Java Language Specification, Java SE 21, §4.5.1 Type Arguments of Parameterized Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.5.1)
[^jls-4-6]: [Java Language Specification, Java SE 21, §4.6 Type Erasure](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.6)
[^jls-4-7]: [Java Language Specification, Java SE 21, §4.7 Reifiable Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.7)
[^jls-4-8]: [Java Language Specification, Java SE 21, §4.8 Raw Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.8)
[^jls-4-10-2]: [Java Language Specification, Java SE 21, §4.10.2 Subtyping among Class and Interface Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.10.2)
[^jls-4-12-2]: [Java Language Specification, Java SE 21, §4.12.2 Variables of Reference Type (heap pollution)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.2)
[^jls-5-1-9]: [Java Language Specification, Java SE 21, §5.1.9 Unchecked Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.9)
[^jls-5-1-10]: [Java Language Specification, Java SE 21, §5.1.10 Capture Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.10)
[^jls-6-5-5-1]: [Java Language Specification, Java SE 21, §6.5.5.1 Simple Type Names](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.5.5.1)
[^jls-8-1-2]: [Java Language Specification, Java SE 21, §8.1.2 Generic Classes and Type Parameters](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.2)
[^jls-8-1-3]: [Java Language Specification, Java SE 21, §8.1.3 Inner Classes and Enclosing Instances (static context)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.3)
[^jls-8-4-4]: [Java Language Specification, Java SE 21, §8.4.4 Generic Methods](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.4)
[^jls-8-4-8-3]: [Java Language Specification, Java SE 21, §8.4.8.3 Requirements in Overriding and Hiding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.3)
[^jls-8-9]: [Java Language Specification, Java SE 21, §8.9 Enum Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.9)
[^jls-9-6-4-7]: [Java Language Specification, Java SE 21, §9.6.4.7 @SafeVarargs](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6.4.7)
[^jls-10-5]: [Java Language Specification, Java SE 21, §10.5 Array Store Exception](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.5)
[^jls-15-8-2]: [Java Language Specification, Java SE 21, §15.8.2 Class Literals](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.8.2)
[^jls-15-9]: [Java Language Specification, Java SE 21, §15.9 Class Instance Creation Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.9)
[^jls-15-10-1]: [Java Language Specification, Java SE 21, §15.10.1 Array Creation Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.10.1)
[^jls-15-12-4-2]: [Java Language Specification, Java SE 21, §15.12.4.2 Evaluate Arguments](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.2)
[^jls-15-12-4-5]: [Java Language Specification, Java SE 21, §15.12.4.5 Create Frame, Synchronize, Transfer Control (bridge methods)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.5)
[^jls-15-20-2]: [Java Language Specification, Java SE 21, §15.20.2 The instanceof Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.20.2)
[^jls-18]: [Java Language Specification, Java SE 21, Chapter 18 Type Inference (introduction)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-18.html)
[^jvms-4-6]: [Java Virtual Machine Specification, Java SE 21, §4.6 Methods (`ACC_BRIDGE`)](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html#jvms-4.6)
[^jvms-4-7-9]: [Java Virtual Machine Specification, Java SE 21, §4.7.9 The Signature Attribute](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html#jvms-4.7.9)
[^javap-tool]: [JDK 21 Tool Specifications: javap](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javap.html)
[^javac-xlint]: [JDK 21 Tool Specifications: javac, `-Xlint` keys (`rawtypes`, `unchecked`, `varargs`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-Xlint-custom)
[^javac-werror]: [JDK 21 Tool Specifications: javac, `-Werror`](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-Werror)
[^collections-copy]: [Collections.copy (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#copy(java.util.List,java.util.List))
[^collections-max]: [Collections.max (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#max(java.util.Collection))
[^collections-sort]: [Collections.sort (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#sort(java.util.List))
[^collections-checked]: [Collections.checkedCollection and checkedList (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#checkedCollection(java.util.Collection,java.lang.Class))
[^collection-addall]: [Collection.addAll (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#addAll(java.util.Collection))
[^collection-toarray]: [Collection.toArray(IntFunction) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#toArray(java.util.function.IntFunction))
[^list-sort]: [List.sort (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#sort(java.util.Comparator))
[^list-of]: [List.of(E...) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#of(E...))
[^comparator-comparing]: [Comparator.comparing (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html#comparing(java.util.function.Function))
[^optional-api]: [Optional (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html)
[^comparable-api]: [Comparable (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Comparable.html)
[^array-newinstance]: [Array.newInstance (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Array.html#newInstance(java.lang.Class,int))
[^class-cast]: [Class.cast (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html#cast(java.lang.Object))
[^class-getgenericsuperclass]: [Class.getGenericSuperclass (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html#getGenericSuperclass())
[^class-gettypeparameters]: [Class.getTypeParameters (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html#getTypeParameters())
[^method-isbridge]: [Method.isBridge (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Method.html#isBridge())
[^enum-api]: [Enum (Java SE 21 API): class declaration and compareTo](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html#compareTo(E))
[^enummap]: [EnumMap(Class) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/EnumMap.html#%3Cinit%3E(java.lang.Class))
[^safevarargs-api]: [SafeVarargs (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/SafeVarargs.html)
[^currency-api]: [Currency (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Currency.html)
[^jep213]: [JEP 213: Milling Project Coin (JDK 9): @SafeVarargs on private instance methods](https://openjdk.org/jeps/213)
[^jep394]: [JEP 394: Pattern Matching for instanceof (JDK 16)](https://openjdk.org/jeps/394)
[^jls-4-10-3]: [Java Language Specification, Java SE 21, §4.10.3 Subtyping among Array Types](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.10.3)
[^record-api]: [Record (Java SE 21 API): equals](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#equals(java.lang.Object))
[^spring-ptr]: [Spring Framework API: ParameterizedTypeReference](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/ParameterizedTypeReference.html)
