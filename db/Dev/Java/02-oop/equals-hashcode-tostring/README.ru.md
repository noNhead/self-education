---
id: java.oop.equals-hashcode-tostring
lang: ru
title: "equals(), hashCode() и toString()"
outcomes:
  junior:
    - "Объяснять, для чего нужны equals, hashCode и toString и что делают версии, унаследованные от Object"
    - "Реализовывать equals, hashCode и toString для класса-значения с правильной сигнатурой и @Override"
  middle:
    - "Формулировать контракты equals и hashCode и объяснять, что ломается в HashMap или HashSet при их нарушении"
    - "Выбирать между getClass() и instanceof в equals и правильно обрабатывать изменяемые поля, поля с плавающей точкой, BigDecimal и массивы"
  senior:
    - "Диагностировать ошибки в продакшене, вызванные равенством: потерянные записи в map, пропущенные дубликаты, медленные хеш-таблицы"
    - "Проектировать равенство для JPA-сущностей и писать методы toString, которые безопасно выводить в журналы"
translation_of: README.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-28
  checked_by: [verify-content]
---

# equals(), hashCode() и toString()

> **Почему это важно:** каждый ключ `HashMap`, каждый элемент `HashSet` и каждый вызов `List.contains` зависят от `equals` и `hashCode`, а строки журнала обычно выводят объекты через `toString`. Junior пишет эти методы для классов-значений. Middle объясняет, почему map «потеряла» запись. Senior проектирует равенство для сущностей базы данных и не пускает номера карт в журналы.

## TL;DR

- Версии, унаследованные от `Object`: `equals` — это идентичность (`x == y`), `hashCode` возвращает для разных объектов разные целые числа, насколько это практически возможно, а `toString` возвращает имя класса, `@` и хеш-код в шестнадцатеричной записи.[^object-equals][^object-hashcode][^object-tostring]
- Переопределяйте `equals(Object)`, а не `equals(MyType)`: второй — это перегрузка, которую коллекции никогда не вызывают. `@Override` превращает эту ошибку в ошибку компиляции.[^jls-9-6-4-4]
- `equals` должен быть рефлексивным, симметричным, транзитивным, согласованным и возвращать `false` для `null`. У равных объектов должны быть равные хеш-коды, поэтому, переопределяя `equals`, всегда переопределяйте и `hashCode`.[^object-equals][^object-hashcode]
- `HashMap` сравнивает хеш-коды до того, как вызвать `equals`. Отсутствующий или меняющийся `hashCode` приводит к тому, что `get` возвращает `null` для ключа, который «там есть», а `put` добавляет вторую запись.[^map-api][^hashmap-getnode]
- Сортированные коллекции сравнивают через `compareTo`, а не через `equals`: значения `BigDecimal` `10.0` и `10.00` — это два элемента `HashSet` и один элемент `TreeSet`.[^comparable][^bigdecimal-equals][^treeset]
- В продакшене качество `hashCode` определяет скорость `HashMap`, генерируемые идентификаторы ломают равенство сущностей, а `toString` может выдать номера карт в журналы или уйти в рекурсию до `StackOverflowError`.[^hashmap-api][^hibernate-equals][^owasp-exclude]

## Junior: равенство по значению для своих классов

### Для чего нужны эти три метода

Каждый класс наследует `equals`, `hashCode` и `toString` от `Object`, как показал [урок о наследовании](../inheritance-and-polymorphism/).[^object-class] Библиотечный код вызывает их на ваших объектах:

| Метод | Кто вызывает | Версия, унаследованная от `Object` |
|--------|-----------|-------------------------------|
| `equals(Object)` | `contains` коллекций, например `ArrayList` и `HashSet`, ключи `HashMap`, `Objects.equals`[^collection-contains][^map-api][^objects-equals] | `true`, только когда обе ссылки указывают на один и тот же объект (`x == y`)[^object-equals] |
| `hashCode()` | хеш-таблицы, например `HashMap` (и `HashSet`, который основан на `HashMap`)[^object-hashcode][^hashset-api] | разные целые числа для разных объектов, «насколько это практически возможно»[^object-hashcode] |
| `toString()` | конкатенация строк и `String.valueOf`, а значит, и строки журнала, которые выводят объекты[^jls-5-1-11][^string-valueof] | имя класса, `@` и хеш-код в шестнадцатеричной записи[^object-tostring] |

Вот что делают унаследованные версии для класса, который представляет денежную сумму:

```java title="DefaultEquality.java"
import java.util.HashSet;
import java.util.Set;

public class DefaultEquality {
    static class Money {
        final long amountMinor;   // 1999 means 19.99
        final String currency;

        Money(long amountMinor, String currency) {
            this.amountMinor = amountMinor;
            this.currency = currency;
        }
    }

    public static void main(String[] args) {
        Money a = new Money(1999, "EUR");
        Money b = new Money(1999, "EUR");
        System.out.println(a.equals(b));
        Set<Money> seen = new HashSet<>();
        seen.add(a);
        seen.add(b);
        System.out.println(seen.size());
        System.out.println(a);
    }
}
```

Вывод на JDK 17 (шестнадцатеричная часть — это хеш-код, который в другом запуске не обязан быть таким же[^object-hashcode]):

```text
false
2
DefaultEquality$Money@7bb58ca3
```

`a` и `b` означают одно и то же, 19.99 EUR, но для `Object.equals` это два разных объекта, поэтому множество хранит оба.[^object-equals][^hashset-add] Такой класс — это **значение**: важны его данные, а не то, какой объект их хранит. Чтобы равенство следовало за данными, класс переопределяет `equals` и `hashCode` (и `toString`, чтобы он выводил что-то полезное).

### Как написать equals, hashCode и toString

Вот полный класс-значение:

```java title="Money.java"
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

public final class Money {
    private final long amountMinor;   // 1999 means 19.99
    private final String currency;    // ISO 4217 code, never null

    public Money(long amountMinor, String currency) {
        this.amountMinor = amountMinor;
        this.currency = Objects.requireNonNull(currency);
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;                        // same object
        if (!(o instanceof Money other)) return false;     // null or another type
        return amountMinor == other.amountMinor
                && currency.equals(other.currency);        // the fields that define the value
    }

    @Override
    public int hashCode() {
        return Objects.hash(amountMinor, currency);        // the same fields as equals
    }

    @Override
    public String toString() {
        return "Money[" + amountMinor + " " + currency + "]";
    }

    public static void main(String[] args) {
        Money a = new Money(1999, "EUR");
        Money b = new Money(1999, "EUR");
        System.out.println(a.equals(b) + " " + (a.hashCode() == b.hashCode()));
        Map<Money, String> fees = new HashMap<>();
        fees.put(a, "card fee");
        System.out.println(fees.get(b));
        System.out.println("Charged " + a);
        System.out.println(a.equals(null) + " " + a.equals("EUR"));
    }
}
```

Вывод:

```text
true true
card fee
Charged Money[1999 EUR]
false false
```

По шагам:

1. **Тип параметра — `Object`.** Унаследованный метод переопределяет только `equals(Object)` (следующий раздел).[^jls-8-4-8-1]
2. **`this == o`** — это короткий путь: объект всегда равен самому себе, а проверка ничего не стоит.[^object-equals]
3. **`o instanceof Money other`** равно `false`, когда `o` равно `null`, поэтому `equals(null)` возвращает `false` без отдельной проверки на `null`, как требует контракт. Если `o` — это `Money`, шаблон ещё и объявляет `other` с нужным типом, поэтому приведение не нужно. Сопоставление с образцом (pattern matching) для `instanceof` входит в стандарт с Java 16.[^jls-15-20-2][^jep394]
4. **Сравнивайте поля, которые определяют значение:** примитивы через `==` (кроме `float` и `double`, см. часть Middle), ссылки через `equals`. Для поля, которое может быть `null`, используйте `Objects.equals(x, y)`: он возвращает `true`, когда оба равны `null`, `false`, когда `null` только `x`, а иначе вызывает `x.equals(y)`.[^objects-equals] Здесь `currency` не может быть `null`, потому что конструктор проверяет его через `Objects.requireNonNull`.[^objects-requirenonnull]
5. **`hashCode` использует те же поля.** `Objects.hash(...)` вычисляет хеш-код по списку значений, и его документация предлагает его для реализации `hashCode` у объектов с несколькими полями.[^objects-hash] Поскольку у равных объектов `Money` равные поля, они получают равные хеш-коды.
6. **`toString`** должен давать «краткое, но информативное представление, которое легко читать человеку», и документация `Object` рекомендует переопределять его в каждом классе.[^object-tostring] `"Charged " + a` вызывает его через строковое преобразование (string conversion).[^jls-5-1-11]
7. **`final class`:** никто не может создать подкласс `Money`, поэтому никто не может переопределить его `equals`.[^jls-8-1-1-2] Почему это важно, объясняется в части Middle.

Record генерирует все три метода из своих компонентов; их разбирает урок [Records, enums и sealed-типы](../records-enums-sealed/).[^jls-8-10-3]

### Неправильная сигнатура: equals(MyType)

Частая ошибка — объявить `equals` с типом собственного класса в качестве параметра:

```java title="WrongSignature.java"
import java.util.List;
import java.util.Objects;

public class WrongSignature {
    static final class Iban {
        final String value;
        Iban(String value) { this.value = value; }

        public boolean equals(Iban other) {               // overloads, does not override
            return other != null && value.equals(other.value);
        }
        @Override
        public int hashCode() { return value.hashCode(); }
    }

    public static void main(String[] args) {
        Iban a = new Iban("DE89370400440532013000");
        Iban b = new Iban("DE89370400440532013000");
        Object asObject = b;
        System.out.println(a.equals(b));                   // equals(Iban) is chosen
        System.out.println(a.equals(asObject));            // equals(Object) from Object
        System.out.println(List.of(a).contains(b));        // collections call equals(Object)
        System.out.println(Objects.equals(a, b));
    }
}
```

Вывод:

```text
true
false
false
false
```

У `equals(Iban)` другой тип параметра, чем у `equals(Object)`, поэтому он его не переопределяет; теперь у класса два метода `equals` — это **перегрузка**.[^jls-8-4-8-1][^jls-8-4-9] Компилятор выбирает между перегрузками по типам аргументов во время компиляции, как объяснял [урок о наследовании](../inheritance-and-polymorphism/). `a.equals(b)` передаёт `Iban` и получает новый метод. Коллекции и `Objects.equals` держат аргумент как `Object`, поэтому вызывают `equals(Object)` — по-прежнему проверку идентичности из `Object`.[^collection-contains][^objects-equals][^object-equals]

Спецификация языка Java использует именно эту ошибку, чтобы объяснить, зачем нужен `@Override`.[^jls-9-6-4-4] С аннотацией компилятор отвергает метод, потому что тот ничего не переопределяет:

<!-- snippet -->
```java title="Iban.java"
public final class Iban {
    final String value;
    Iban(String value) { this.value = value; }

    @Override
    public boolean equals(Iban other) {
        return other != null && value.equals(other.value);
    }
}
```

`javac Iban.java` на JDK 17:

```text
Iban.java:5: error: method does not override or implement a method from a supertype
    @Override
    ^
1 error
```

Пишите `@Override` на каждом `equals`, `hashCode` и `toString`.

### Переопределяете equals — переопределяйте hashCode

Документация `Object` говорит об этом прямо: всякий раз, когда переопределяется `equals`, как правило, необходимо переопределить и `hashCode`, потому что у равных объектов должны быть равные хеш-коды.[^object-equals] Этот класс об этом забыл:

```java title="NoHashCode.java"
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class NoHashCode {
    static final class Iban {
        final String value;
        Iban(String value) { this.value = value; }

        @Override
        public boolean equals(Object o) {
            return o instanceof Iban other && value.equals(other.value);
        }
        // no hashCode(): the identity-based one from Object is inherited
    }

    public static void main(String[] args) {
        Map<Iban, String> owners = new HashMap<>();
        owners.put(new Iban("DE89370400440532013000"), "Ann");
        Iban lookup = new Iban("DE89370400440532013000");
        System.out.println(owners.get(lookup));
        System.out.println(owners.containsKey(lookup));
        System.out.println(List.copyOf(owners.keySet()).contains(lookup));
        owners.put(lookup, "Ann");
        System.out.println(owners.size());
    }
}
```

Вывод:

```text
null
false
true
2
```

Два ключа равны, но у каждого свой хеш-код, основанный на идентичности. `HashMap` сначала сравнивает хеш-коды (как именно, показывает часть Middle), поэтому не находит ключ, а `put` добавляет вторую запись. `List` его находит, потому что `List.contains` использует только `equals`.[^collection-contains][^hashmap-getnode] Map могла бы найти ключ, только если бы два идентификационных хеш-кода (identity hash code) случайно совпали, а `Object` делает их разными, насколько это практически возможно.[^object-hashcode]

## Middle: контракты и что ломается без них

### Контракт equals

Документация `Object.equals` требует **отношения эквивалентности** на ненулевых ссылках:[^object-equals]

| Свойство | Правило | Типичный способ его нарушить |
|----------|------|---------------------------|
| Рефлексивность | `x.equals(x)` равно `true`[^object-equals] | сравнение поля `double`, содержащего `NaN`, через `==` (ниже)[^double-equivalence] |
| Симметричность | `x.equals(y)` равно `true` ровно тогда, когда `y.equals(x)` равно `true`[^object-equals] | подкласс, который добавляет поле в `equals` (ниже); `Timestamp` и `Date` ([урок о наследовании](../inheritance-and-polymorphism/)) |
| Транзитивность | из `x.equals(y)` и `y.equals(z)` следует `x.equals(z)`[^object-equals] | подкласс, который «чинит» симметричность, сравнивая себя с объектами суперкласса по-другому[^odersky] |
| Согласованность | повторные вызовы возвращают тот же результат, пока поля, используемые в `equals`, не меняются[^object-equals] | `equals`, который зависит от сетевого запроса, как `URL.equals` (часть Senior)[^url-equals] |
| Сравнение с `null` | `x.equals(null)` равно `false`[^object-equals] | чтение полей `o` без проверки на `null`, которое выбрасывает `NullPointerException` вместо того, чтобы вернуть `false`; `instanceof` для `null` равно `false`[^jls-15-20-2] |

Документация добавляет, для чего нужно отношение эквивалентности: оно разбивает объекты на классы, члены которых взаимозаменяемы, по крайней мере для некоторых целей.[^object-equals]

### Контракт hashCode

У `Object.hashCode` три правила:[^object-hashcode]

1. Пока информация, используемая в `equals`, не меняется, повторные вызовы на одном объекте в одном запуске возвращают одно и то же целое число. В разных запусках значения могут быть разными.[^object-hashcode]
2. Если два объекта равны по `equals`, их хеш-коды равны.[^object-hashcode]
3. У неравных объектов хеш-коды **могут** совпадать. Разные хеш-коды для неравных объектов лишь могут улучшить производительность хеш-таблиц.[^object-hashcode]

Два следствия. `hashCode` может использовать только поля, которые использует и `equals`: поле, которое `equals` игнорирует, может дать двум равным объектам разные хеш-коды.[^object-hashcode] А `return 42;` — допустимый `hashCode`, просто медленный (часть Senior).[^object-hashcode][^hashmap-api]

### Как HashMap использует hashCode и equals

Интерфейсы коллекций определены через `equals`: `containsKey(key)` истинно, если в map есть ключ `k`, для которого `key.equals(k)` (или оба равны `null`). Документация добавляет, что реализации могут не вызывать `equals`, например сначала сравнив хеш-коды, потому что контракт `hashCode` гарантирует, что объекты с неравными хеш-кодами не могут быть равны.[^map-api][^collection-api] `HashMap` так и делает. В исходном коде `HashMap.getNode` в JDK 17:[^hashmap-getnode][^hashmap-hash]

- результат `hashCode()` ключа смешивается с его же старшими 16 битами (`h ^ (h >>> 16)`);[^hashmap-hash]
- результат выбирает **корзину (bucket)** — индекс в таблице: `(n - 1) & hash`, где `n` — длина таблицы, то есть число корзин;[^hashmap-api]
- каждая запись в корзине хранит хеш своего ключа; запись подходит, когда её сохранённый хеш равен искомому хешу **и** её ключ — тот же объект (`==`) или `equals` возвращает `true`.[^hashmap-getnode][^hashmap-node]

Диаграмма показывает путь поиска.[^hashmap-getnode]

```mermaid
flowchart TD
  key["get(key)"] -->|"вызывает"| hc["key.hashCode()"]
  hc -->|"смешивает старшие биты"| spread["hash = h ^ (h #gt;#gt;#gt; 16)"]
  spread -->|"выбирает"| bucket["корзина (n - 1) & hash"]
  bucket --> entry{"следующая запись: тот же хеш?"}
  entry -->|"нет"| more{"есть ещё записи?"}
  entry -->|"да"| eq{"тот же объект или equals?"}
  eq -->|"да"| found["вернуть значение"]
  eq -->|"нет"| more
  more -->|"да"| entry
  more -->|"нет"| none["вернуть null"]
```

`HashSet` хранит свои элементы как ключи `HashMap`, поэтому ведёт себя так же.[^hashset-api] Как растут корзины и как длинная корзина превращается в дерево, разобрано в уроке [Как устроены HashMap, ArrayList и TreeMap](../../03-core-apis/collections-internals/). Для этого урока достаточно двух фактов: ключ ищется только среди записей с тем же сохранённым хешем, а сохранённый хеш вычисляется один раз, когда запись добавляется.[^hashmap-node]

Каждое нарушение контракта превращается в симптом, который можно предсказать:

| Нарушение | Что делает `HashMap` | Симптом |
|-----------|---------------------|---------|
| `equals` переопределён, `hashCode` нет | у равных ключей разные хеш-коды, поэтому сохранённый хеш не совпадает[^hashmap-getnode] | `get` возвращает `null`, `containsKey` равно `false`, `put` добавляет вторую запись (`NoHashCode` выше) |
| Поле, используемое в `equals`/`hashCode`, меняется, пока объект является ключом | запись хранит старый хеш[^hashmap-node] | запись больше нельзя найти ни по старому значению, ни по новому; `put` добавляет вторую запись (`MutableKey` ниже) |
| `equals` не рефлексивен | проверка `==` по-прежнему находит тот же самый объект[^hashmap-getnode] | равная копия не находится (`FloatFields` ниже) |
| `equals` не симметричен | `HashSet.contains(o)` определён через `Objects.equals(o, e)`, который вызывает `o.equals(e)`[^hashset-contains][^objects-equals] | ответ зависит от того, какой объект передан аргументом |

### Изменяемые поля в ключах

Документация `Map` предупреждает: «great care must be exercised if mutable objects are used as map keys» («следует проявлять большую осторожность, если изменяемые объекты используются как ключи map»). Если ключ меняется так, что это влияет на `equals`, пока он находится в map, поведение map не определено. `Set` говорит то же самое об элементах.[^map-api][^set-api] Эта программа нормализует адрес электронной почты, который уже является ключом:

```java title="MutableKey.java"
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

public class MutableKey {
    static final class Customer {
        String email;                                   // mutable, and part of equals
        Customer(String email) { this.email = email; }

        @Override
        public boolean equals(Object o) {
            return o instanceof Customer other && Objects.equals(email, other.email);
        }
        @Override
        public int hashCode() { return Objects.hashCode(email); }
    }

    public static void main(String[] args) {
        Map<Customer, Integer> limits = new HashMap<>();
        Customer ann = new Customer("Ann@Example.com");
        limits.put(ann, 500);
        ann.email = "ann@example.com";                  // "normalized" while it is a key
        System.out.println(limits.get(ann));
        System.out.println(limits.get(new Customer("Ann@Example.com")));
        limits.put(ann, 700);
        System.out.println(limits.size());
        System.out.println(limits.remove(ann) + " " + limits.size());
    }
}
```

Вывод на JDK 17:

```text
null
null
2
700 1
```

Запись для 500 по-прежнему лежит в корзине для хеша `"Ann@Example.com"`. Поиск по изменённому объекту вычисляет новый хеш и ищет в другом месте; поиск по новому объекту со старым адресом находит корзину и сохранённый хеш, но `equals` не проходит, потому что `ann.email` изменился.[^hashmap-getnode] `put` добавляет вторую запись, а `remove(ann)` удаляет только её: старая запись остаётся в map, недоступная по ключу.

Решение — строить ключи из полей, которые не меняются: нормализуйте адрес до того, как объект станет ключом, или удалите запись, измените объект и положите его обратно. Урок [Неизменяемые объекты](../immutability/) показывает, как сделать неизменяемыми целые классы.

### getClass() или instanceof

`Money` объявлен `final`, поэтому подклассов у него нет, и его проверка `instanceof` истинна только для `Money`.[^jls-8-1-1-2][^jls-15-20-2] У класса, который можно расширять, появляется проблема, когда подкласс добавляет поле в `equals`:

```java title="Symmetry.java"
import java.util.Objects;

public class Symmetry {
    static class Amount {                                   // not final
        final long minor;
        Amount(long minor) { this.minor = minor; }

        @Override
        public boolean equals(Object o) {
            return o instanceof Amount other && minor == other.minor;
        }
        @Override
        public int hashCode() { return Long.hashCode(minor); }
    }

    static class Fee extends Amount {                       // adds a field to equals
        final String type;
        Fee(long minor, String type) { super(minor); this.type = type; }

        @Override
        public boolean equals(Object o) {
            return o instanceof Fee other && minor == other.minor && type.equals(other.type);
        }
        @Override
        public int hashCode() { return Objects.hash(minor, type); }
    }

    public static void main(String[] args) {
        Amount amount = new Amount(150);
        Fee fee = new Fee(150, "FX");
        System.out.println(amount.equals(fee));
        System.out.println(fee.equals(amount));
        System.out.println(amount.hashCode() == fee.hashCode());
    }
}
```

Вывод:

```text
true
false
false
```

`Fee` — это `Amount`, поэтому `amount.equals(fee)` равно `true`; `Amount` — не `Fee`, поэтому `fee.equals(amount)` равно `false`. Симметричность нарушена, а вместе с ней и контракт `hashCode`: `amount` и `fee` равны по `amount.equals`, но их хеш-коды различаются.[^object-equals][^object-hashcode] Одерски, Спун и Веннерс показывают тот же сбой на точках и цветных точках и показывают, что если `Fee.equals` начнёт принимать простые суммы, симметричность восстановится, но сломается транзитивность.[^odersky]

Есть два согласованных выхода, и у каждого своя цена:

- **`instanceof` с `final`-классом или с `final equals`.** Лангер и Крефт пишут, что проверка `instanceof` «is correct only for final classes or if at least method equals() is final in a superclass» («корректна только для final-классов или если хотя бы метод equals() объявлен final в суперклассе»).[^langer] Она также позволяет равенство между разными реализациями интерфейса: `List.equals` истинно для любого другого списка с теми же элементами в том же порядке, что «ensures that the equals method works properly across different implementations of the List interface» («гарантирует, что метод equals правильно работает для разных реализаций интерфейса List»).[^list-equals] Records неявно `final`, поэтому их сгенерированный `equals` безопасен по той же причине.[^jls-8-10]
- **`getClass() != o.getClass()`.** Равными могут быть только объекты ровно одного класса, что всегда удовлетворяет контракту.[^langer] Цена: экземпляр подкласса никогда не равен экземпляру своего суперкласса, даже если подкласс не добавляет состояния.[^odersky][^langer]

```java title="GetClassEquals.java"
public class GetClassEquals {
    static class Amount {
        final long minor;
        Amount(long minor) { this.minor = minor; }

        @Override
        public boolean equals(Object o) {
            if (o == null || getClass() != o.getClass()) return false;  // exact class only
            return minor == ((Amount) o).minor;
        }
        @Override
        public int hashCode() { return Long.hashCode(minor); }
    }

    static class AuditedAmount extends Amount {       // adds behaviour, no new state
        AuditedAmount(long minor) { super(minor); }
    }

    public static void main(String[] args) {
        Amount plain = new Amount(150);
        Amount audited = new AuditedAmount(150);
        System.out.println(plain.equals(audited) + " " + audited.equals(plain));
        System.out.println(java.util.Set.of(plain).contains(audited));
    }
}
```

Вывод:

```text
false false
false
```

Код, написанный для `Amount`, теперь считает `AuditedAmount` на 150 другой суммой — это то нарушение подстановки, о котором предупреждал [урок о наследовании](../inheritance-and-polymorphism/). Одерски, Спун и Веннерс описывают третий вариант — метод `canEqual`, который позволяет каждому подклассу решать, могут ли его экземпляры быть равны экземплярам суперкласса.[^odersky] Для классов-значений простое правило — то, которому следует `Money`: сделайте класс `final` (или record) и используйте `instanceof`.

### Поля, требующие внимания

**`float` и `double`.** `==` на значениях с плавающей точкой — не отношение эквивалентности: `NaN == NaN` равно `false`, а `0.0 == -0.0` равно `true`, хотя два нуля ведут себя по-разному в некоторых операциях.[^double-equivalence] `Double.equals` и `Double.compare`, напротив, считают `NaN` равным самому себе, а `-0.0` — отличным от `0.0`, и `Double.hashCode` вычисляется из того же битового представления, поэтому они согласованы друг с другом.[^double-equivalence][^double-equals][^double-hashcode] По этой причине классы-записи сравнивают примитивные компоненты через `compare` класса-обёртки.[^jls-8-10-3] `equals`, который использует `==`, не рефлексивен для `NaN`, а для двух нулей нарушает контракт `hashCode`:

```java title="FloatFields.java"
import java.util.HashSet;
import java.util.Set;

public class FloatFields {
    static final class Rate {
        final double value;
        Rate(double value) { this.value = value; }

        @Override
        public boolean equals(Object o) {
            return o instanceof Rate other && value == other.value;   // wrong: uses ==
        }
        @Override
        public int hashCode() { return Double.hashCode(value); }
    }

    public static void main(String[] args) {
        Rate unknown = new Rate(Double.NaN);
        System.out.println(unknown.equals(unknown));                   // not reflexive
        Set<Rate> rates = new HashSet<>(Set.of(unknown, new Rate(0.0)));
        System.out.println(rates.contains(unknown));                   // found through ==
        System.out.println(rates.contains(new Rate(Double.NaN)));
        Rate negativeZero = new Rate(-0.0);
        System.out.println(negativeZero.equals(new Rate(0.0)) + " " + rates.contains(negativeZero));
        System.out.println(Double.compare(Double.NaN, Double.NaN) + " " + Double.compare(0.0, -0.0));
    }
}
```

Вывод:

```text
false
true
false
true false
0 1
```

Множество находит сам `unknown` только потому, что `HashMap` проверяет `==` до `equals`; внешне равный `Rate(NaN)` не находится.[^hashmap-getnode] `Rate(-0.0)` равен `Rate(0.0)`, но их хеш-коды различаются, поэтому множество его не находит. Сравнивайте через `Double.compare(value, other.value) == 0`: это согласовано с `Double.hashCode`.[^double-compare][^double-equivalence]

**`BigDecimal`.** `equals` сравнивает значение **и масштаб (scale)**: `2.0` не равно `2.00`. `compareTo` сравнивает только числовое значение, а `hashCode` тоже зависит от масштаба.[^bigdecimal-equals][^bigdecimal-compareto][^bigdecimal-hashcode] Что это делает с множествами, показывает следующий раздел. Для денежного поля нормализуйте масштаб в конструкторе (например, через `setScale` до числа знаков после запятой у валюты[^bigdecimal-setscale]), чтобы `equals` сравнивал сопоставимые значения; подробности — в уроке [Числа и деньги: BigDecimal и округление](../../03-core-apis/bigdecimal-and-money/).

**Массивы.** Массивы наследуют `equals` и `hashCode` от `Object`, поэтому сравниваются по идентичности.[^jls-10-7] Сравнивайте поля-массивы через `Arrays.equals` и вычисляйте их хеш через `Arrays.hashCode` — они согласованы друг с другом;[^arrays-equals][^arrays-hashcode] подробности — в [уроке о массивах](../../01-basics/arrays/). **Коллекциям** ничего особенного не нужно: `List.equals` сравнивает элементы по порядку, а `List.hashCode` вычисляется из элементов, поэтому `Objects.equals` и `Objects.hash` работают с полями-списками.[^list-equals][^list-hashcode]

**Поля, которые могут быть `null`.** `Objects.equals` обрабатывает `null` с любой стороны, а `Objects.hashCode(null)` равно 0.[^objects-equals][^objects-hashcode]

### Порядок, согласованный с equals

`TreeSet` и `TreeMap` не вызывают `equals`: они сравнивают через `compareTo` (или `Comparator`), и два элемента, сравнение которых даёт 0, для них — один и тот же элемент.[^treeset] Документация `Comparable` называет порядок **согласованным с equals**, когда `compareTo` возвращает 0 ровно для тех пар, которые принимает `equals`. Она настоятельно рекомендует (но не требует) согласованность, потому что сортированное множество с несогласованным порядком нарушает контракт `Set`: добавление `b` после эквивалентного ему `a` возвращает `false`. Её пример класса из ядра, чей естественный порядок не согласован с equals, — `BigDecimal`.[^comparable]

```java title="ScaleAndOrder.java"
import java.math.BigDecimal;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.TreeSet;

public class ScaleAndOrder {
    public static void main(String[] args) {
        BigDecimal fromApi = new BigDecimal("10.0");
        BigDecimal fromDb = new BigDecimal("10.00");
        System.out.println(fromApi.equals(fromDb) + " " + fromApi.compareTo(fromDb));

        List<BigDecimal> amounts = List.of(fromApi, fromDb);
        Set<BigDecimal> hashed = new HashSet<>(amounts);
        Set<BigDecimal> sorted = new TreeSet<>(amounts);
        System.out.println(hashed.size() + " " + sorted.size());
        System.out.println(hashed.contains(new BigDecimal("10")) + " "
                + sorted.contains(new BigDecimal("10")));
        System.out.println(fromDb.stripTrailingZeros().equals(fromApi.stripTrailingZeros()));
    }
}
```

Вывод:

```text
false 0
2 1
false true
true
```

Одни и те же две суммы — это два элемента `HashSet` и один элемент `TreeSet`, и на вопрос «есть ли 10 в множестве?» ответы разные. `stripTrailingZeros` даёт численно равным значениям одинаковое представление (`10.00` становится `1E+1`).[^bigdecimal-strip] То же относится и к вашему собственному `Comparator`: если он сравнивает платежи только по сумме, `TreeSet` будет считать два разных платежа с одной суммой одним.[^treeset]

## Senior: равенство в продакшене

### Качество хеша и стоимость hashCode

`HashMap` обеспечивает `get` и `put` за константное время, только «assuming the hash function disperses the elements properly among the buckets» («если хеш-функция правильно распределяет элементы по корзинам»). Её документация называет множество ключей с одинаковым `hashCode()` «a sure way to slow down performance of any hash table» («верный способ замедлить любую хеш-таблицу»); когда такие ключи `Comparable`, `HashMap` может использовать их порядок, чтобы различать их.[^hashmap-api] Поэтому `return 42;` или `hashCode` ключей платежей, построенный только из кода валюты, оставляет map корректной, но заставляет каждый поиск среди этих ключей перебирать одну корзину. Кроме того, `HashMap` подмешивает старшие биты каждого хеша в младшие, потому что индекс корзины использует только младшие биты; комментарий в её исходном коде объясняет, что хеши, различающиеся только старшими битами, иначе всегда сталкивались бы в небольших таблицах.[^hashmap-hash]

На горячих путях важна **стоимость вычисления** хеш-кода. `Objects.hash(amountMinor, currency)` — это вызов с переменным числом аргументов (varargs), поэтому каждый вызов создаёт `Object[]`, а `long` упаковывается в `Long`.[^jls-15-12-4-2][^jls-5-1-7] Эта программа измеряет выделение памяти через `getThreadAllocatedBytes` из специфичного для JDK `com.sun.management.ThreadMXBean`, который возвращает приблизительный объём памяти в куче, выделенной потоком:[^threadmxbean]

```java title="HashCost.java"
import java.lang.management.ManagementFactory;
import java.util.Objects;

public class HashCost {
    static long amountMinor = 1999;
    static String currency = "EUR";

    static int withObjectsHash() { return Objects.hash(amountMinor, currency); }
    static int byHand() { return 31 * Long.hashCode(amountMinor) + currency.hashCode(); }

    public static void main(String[] args) {
        var threads = (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
        long id = Thread.currentThread().getId();
        int sink = 0;
        long before = threads.getThreadAllocatedBytes(id);
        for (int i = 0; i < 1_000; i++) sink += withObjectsHash();
        long middle = threads.getThreadAllocatedBytes(id);
        for (int i = 0; i < 1_000; i++) sink += byHand();
        long after = threads.getThreadAllocatedBytes(id);
        System.out.println("Objects.hash: " + (middle - before) / 1_000 + " bytes per call");
        System.out.println("by hand:      " + (after - middle) / 1_000 + " bytes per call");
        System.out.println(withObjectsHash() == byHand() + 31 * 31);
    }
}
```

Вывод на JDK 17.0.11 (64-битный HotSpot, настройки по умолчанию):

```text
Objects.hash: 48 bytes per call
by hand:      0 bytes per call
true
```

В этом запуске результат был тем же, когда каждый цикл выполнялся 10 миллионов раз. Формула, написанная вручную, ничего не выделяет. Она отличается от `Objects.hash` только константой 31 × 31 (961), потому что `Objects.hash` хеширует значения как `List`, чей хеш начинается с 1, поэтому у двух ключей хеш-коды равны по одной формуле ровно тогда, когда они равны по другой.[^objects-hash][^arrays-hashcode][^list-hashcode] В большинстве кода `Objects.hash` вполне подходит. Когда профилировщик показывает, что класс ключа хешируется миллионы раз в секунду, формула, написанная вручную, убирает это выделение памяти.

Неизменяемый класс может пойти дальше и **кэшировать** свой хеш-код. В JDK 17 `String` сохраняет свой хеш-код в поле при первом вызове `hashCode()`, а второе поле отмечает хеш-код, равный 0, поэтому формула выполняется для строки один раз.[^string-hashcode-source] Это работает, только когда поля, используемые в `hashCode`, никогда не меняются; см. [Неизменяемые объекты](../immutability/).

### Идентичность: когда нужен объект, а не значение

Иногда нужно знать, указывают ли две ссылки на один и тот же объект, даже для класса, который переопределяет `equals`:

- `System.identityHashCode(x)` возвращает хеш-код, который вернул бы `Object.hashCode()`, независимо от того, переопределяет ли класс `hashCode`.[^system-identityhashcode] Начиная с JDK 19, `Objects.toIdentityString(x)` строит строку `Class@hex` из `Object.toString`, не вызывая ни одного переопределяемого метода объекта.[^objects-toidentitystring]
- `IdentityHashMap` сравнивает ключи через `==`. Её документация говорит, что она «intentionally violates Map's general contract» («намеренно нарушает общий контракт Map») и предназначена для редких случаев, таких как сериализация или глубокое копирование, где таблица уже обработанных объектов не должна считать разные объекты равными.[^identityhashmap]

```java title="Identity.java"
import java.util.HashMap;
import java.util.IdentityHashMap;
import java.util.Map;

public class Identity {
    public static void main(String[] args) {
        String a = new String("EUR");
        String b = new String("EUR");
        System.out.println(a.equals(b) + " " + (a == b));

        Map<String, Integer> byValue = new HashMap<>();
        Map<String, Integer> byIdentity = new IdentityHashMap<>();
        for (String s : new String[] {a, b}) {
            byValue.merge(s, 1, Integer::sum);
            byIdentity.merge(s, 1, Integer::sum);
        }
        System.out.println(byValue + " " + byIdentity.size());
    }
}
```

Вывод:

```text
true false
{EUR=2} 2
```

Откуда берётся идентификационный хеш-код? В HotSpot он хранится в **mark word** — первом слове заголовка каждого объекта.[^glossary-markword] В JDK 17 он генерируется при первом запросе и затем записывается в заголовок, а алгоритм по умолчанию (`-XX:hashCode=5`, экспериментальный флаг) — это генератор псевдослучайных чисел xor-shift с состоянием для каждого потока, а не адрес объекта.[^synchronizer-hash][^globals-hashcode]

### Сущности: равенство в JPA и Hibernate

Сущность представляет строку базы данных, и её поля меняются за время её жизни. Руководство пользователя Hibernate ORM 6.6 называет равенство сущностей «a surprisingly tricky discussion» («на удивление непростым вопросом»). Его тезисы:[^hibernate-equals]

- Внутри одной сессии Hibernate гарантирует, что строка представлена одним Java-объектом, поэтому унаследованный `equals`, основанный на идентичности, там работает. Две сессии загружают для одной строки два разных объекта.[^hibernate-equals]
- Если вы используете сущности вне сессии, особенно в коллекциях, руководство говорит, что стоит рассмотреть реализацию `equals` и `hashCode`.[^hibernate-equals]
- «Наивный» подход — `equals` и `hashCode` на основе **генерируемого идентификатора** — ломается на множествах: идентификатор равен `null`, пока сущность не сохранена, поэтому её хеш-код меняется, пока она находится в `Set`, и после этого `contains` возвращает `false`.[^hibernate-equals]
- Руководство называет лучшей основой натуральный идентификатор (natural id) или бизнес-ключ (в его примере это ISBN). Если доступен только генерируемый идентификатор, `hashCode` должен возвращать константу, чтобы он не менялся при flush, а `equals` должен сравнивать идентификаторы только у сущностей, которые не являются transient-сущностями (новыми, ещё не сохранёнными).[^hibernate-equals]

Чтобы воспроизвести сбой, база данных не нужна:

```java title="EntityInSet.java"
import java.util.HashSet;
import java.util.Objects;
import java.util.Set;

public class EntityInSet {
    static class Payment {                         // stands in for a JPA entity
        Long id;                                   // generated by the database on persist
        Payment() {}

        @Override
        public boolean equals(Object o) {
            return o instanceof Payment other && Objects.equals(id, other.id);
        }
        @Override
        public int hashCode() { return Objects.hashCode(id); }
    }

    public static void main(String[] args) {
        Set<Payment> batch = new HashSet<>();
        Payment first = new Payment(), second = new Payment();
        batch.add(first);
        System.out.println(batch.add(second) + " " + batch.size());   // null ids are "equal"
        first.id = 42L;                                                // what persist does
        System.out.println(batch.contains(first));
    }
}
```

Вывод:

```text
false 1
false
```

Два новых платежа равны, потому что у обоих идентификатор `null`, поэтому второй молча отбрасывается; затем «сохранение» первого меняет его хеш-код, и множество его теряет. Версия, которая следует двум правилам руководства:

<!-- snippet -->
```java
@Override
public boolean equals(Object o) {
    if (this == o) return true;
    return o instanceof Payment other && id != null && id.equals(other.id);   // transient: identity only
}

@Override
public int hashCode() {
    return Payment.class.hashCode();   // a constant: unchanged when the id is assigned
}
```

С этими двумя методами в классе `Payment` выше `EntityInSet` выводит на JDK 17 `true 2` и `true`: оба новых платежа сохраняются в множестве, а сохранённый в базе по-прежнему находится. У константного хеш-кода цена из предыдущего раздела: все объекты `Payment` в хеш-таблице попадают в одну корзину — медленный случай для большой таблицы. Ещё два ограничения идут со стороны сущностей: требования JPA к переносимым классам сущностей запрещают `final`, а прокси Hibernate для ленивой загрузки нужен не-final класс сущности (или интерфейс, который объявляет все её геттеры и сеттеры), поэтому рецепт `final class` из `Money` недоступен; в примерах руководства используется `instanceof`.[^hibernate-final][^hibernate-equals] Урок [JPA и Hibernate](../../06-databases/jpa-and-hibernate/) подробнее разбирает сессии и прокси.

### toString в продакшене

Вывод `toString` попадает в журналы, сообщения исключений и инструменты мониторинга, поэтому это код продакшена.

**Чувствительные данные.** OWASP Logging Cheat Sheet перечисляет данные, которые обычно не следует записывать в журналы напрямую, а следует удалять, маскировать, очищать, хешировать или шифровать, в том числе токены доступа, пароли, чувствительные персональные данные и «bank account or payment card holder data» («данные банковских счетов и держателей платёжных карт»).[^owasp-exclude] Запись чувствительной информации в файл журнала — это каталогизированная уязвимость, CWE-532.[^cwe-532] Сгенерированный `toString` выводит каждое поле: например, `toString` record содержит имена и значения всех его компонентов.[^record-tostring] Для класса, который хранит номер карты, пишите `toString` вручную:

```java title="SafeToString.java"
public class SafeToString {
    static final class CardPayment {
        private final String paymentId;
        private final String pan;            // full card number: must not reach the logs
        private final String holderName;     // personal data
        private final long amountMinor;

        CardPayment(String paymentId, String pan, String holderName, long amountMinor) {
            this.paymentId = paymentId;
            this.pan = pan;
            this.holderName = holderName;
            this.amountMinor = amountMinor;
        }

        @Override
        public String toString() {           // what an engineer needs to find the record
            return "CardPayment[id=" + paymentId
                    + ", card=****" + pan.substring(pan.length() - 4)
                    + ", amountMinor=" + amountMinor + "]";
        }
    }

    public static void main(String[] args) {
        var p = new CardPayment("pay_81f3", "4111111111111111", "Ann Smith", 1999);
        System.out.println("Payment declined: " + p);
    }
}
```

Вывод:

```text
Payment declined: CardPayment[id=pay_81f3, card=****1111, amountMinor=1999]
```

**Циклы.** `toString` коллекции преобразует каждый элемент через `String.valueOf`, а `List.hashCode` вычисляется из хеш-кодов элементов, поэтому вызов на объекте переходит в каждый объект, который хранят его поля-коллекции.[^abstractcollection-tostring][^list-hashcode] Когда два класса ссылаются друг на друга и оба включают другую сторону, вызов никогда не заканчивается. [Урок о методах](../../01-basics/methods/) показывает это для `toString` (клиент выводит свои заказы, заказы выводят своего клиента) и объясняет, как читать получившийся `StackOverflowError`. То же происходит с `hashCode`, здесь — когда клиента добавляют в `HashSet`:

```java title="HashCycle.java"
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;

public class HashCycle {
    static class Customer {
        final String email;
        final List<Order> orders = new ArrayList<>();
        Customer(String email) { this.email = email; }
        @Override
        public int hashCode() { return Objects.hash(email, orders); }      // follows orders
    }

    static class Order {
        final String number;
        final Customer customer;
        Order(String number, Customer customer) { this.number = number; this.customer = customer; }
        @Override
        public int hashCode() { return Objects.hash(number, customer); }   // follows customer
    }

    public static void main(String[] args) {
        Customer ann = new Customer("ann@example.com");
        ann.orders.add(new Order("A-1", ann));
        try {
            new HashSet<>().add(ann);
        } catch (StackOverflowError e) {
            var classes = new java.util.TreeSet<String>();
            for (StackTraceElement f : e.getStackTrace()) {
                if (f.getMethodName().equals("hashCode")) classes.add(f.getClassName());
            }
            System.out.println(e.getClass().getSimpleName() + ": hashCode of " + classes);
        }
    }
}
```

Вывод на JDK 17:

```text
StackOverflowError: hashCode of [HashCycle$Customer, HashCycle$Order, java.util.ArrayList, java.util.Arrays]
```

Решение — разорвать цикл с одной стороны: `equals`, `hashCode` и `toString` заказа используют идентификатор клиента (или не включают клиента вовсе), и на коллекцию смотрит только сторона-владелец, если она есть.

**Ленивая загрузка.** С `FetchMode.SELECT` Hibernate загружает неинициализированную ленивую коллекцию дополнительным `SELECT` при первом обращении к ней. Ленивая ассоциация должна быть инициализирована до обращения к ней, иначе Hibernate выбрасывает `LazyInitializationException`; руководство советует загружать нужные ассоциации до закрытия контекста персистентности.[^hibernate-fetch-select][^hibernate-lazy] Поэтому `toString`, `equals` или `hashCode` сущности, которые касаются ленивой ассоциации, превращают запись в журнал в запрос к базе данных или в исключение. Ограничивайте их идентификатором и простыми столбцами.

**Дорогое или нестабильное равенство.** `java.net.URL.equals` считает два хоста эквивалентными, если их имена разрешаются в одни и те же IP-адреса, поэтому это блокирующая операция, требующая разрешения имён, а документация отмечает, что такое поведение «is known to be inconsistent with virtual hosting in HTTP» («заведомо несовместимо с виртуальным хостингом в HTTP»); `URL.hashCode` блокирующий по той же причине.[^url-equals] Поэтому `HashSet<URL>` может выполнять DNS-запросы, а его ответы зависят от того, во что разрешаются имена хостов в момент вызова, — это нарушение правила согласованности в продакшене. `java.net.URI.equals` сравнивает компоненты URI, хосты — как строки без учёта регистра, и его документация говорит, что он удовлетворяет общему контракту `Object.equals`.[^uri-equals] Для ключей используйте `URI`.

### Что должно означать равенство

Если свести разделы вместе:

| Вид класса | `equals` и `hashCode` | `toString` |
|---------------|-------------------------|------------|
| Значение (`Money`, `Iban`) | все поля, определяющие значение; `final`-класс с `instanceof` или record | значение, если в нём нет чувствительных данных |
| Сущность (строка `Payment`) | натуральный ключ или идентификатор с константным `hashCode`; без ленивых ассоциаций[^hibernate-equals] | идентификатор и несколько простых столбцов, с маскированием, где нужно[^owasp-exclude] |
| Объект с идентичностью (сервис, соединение, сессия) | не переопределять: унаследованная идентичность — то, что обычно нужно обычному Java-коду[^hibernate-equals] | унаследованный или имя |

## Частые ошибки и заблуждения

- **«`equals(Money other)` переопределяет `equals`».** Он его перегружает; коллекции по-прежнему вызывают унаследованный `equals(Object)`. `@Override` заставляет компилятор поймать это.[^jls-8-4-9][^jls-9-6-4-4]
- **«`hashCode` важен, только если я использую `HashMap`».** Он существует для хеш-таблиц вообще, включая `HashSet`, который основан на `HashMap`. `equals` без соответствующего `hashCode` ломает их все.[^object-hashcode][^hashset-api]
- **«Равные хеш-коды означают равные объекты».** У неравных объектов хеш-код может совпадать; гарантировано только обратное: у равных объектов равные хеш-коды.[^object-hashcode]
- **«`hashCode` по умолчанию — это адрес в памяти».** В HotSpot 17 идентификационный хеш-код по умолчанию — псевдослучайное число, которое генерируется при первом запросе и хранится в заголовке объекта.[^synchronizer-hash][^glossary-markword]
- **«Менять ключ после `put` безопасно, map хранит ссылку на него».** Запись остаётся в корзине своего старого хеша; поведение map не определено, и на практике запись теряется.[^map-api][^hashmap-getnode]
- **«Два `BigDecimal` с одинаковым значением равны».** `equals` сравнивает и масштаб: `10.0` и `10.00` не равны, хотя `compareTo` возвращает 0.[^bigdecimal-equals][^bigdecimal-compareto]
- **«`getClass()` в `equals` всегда безопаснее, чем `instanceof`».** Он всегда удовлетворяет контракту, но объект подкласса никогда не равен объекту суперкласса, и это ломает код, который подставляет одно вместо другого.[^langer][^odersky]
- **«`toString` нужен только для отладки».** Его вывод попадает в журналы и сообщения исключений, где не должно быть номеров карт и персональных данных.[^owasp-exclude][^cwe-532]

## На собеседовании

### Junior

- Что делает `equals` класса `Object`? Что сравнивает `==`?
- Зачем переопределять `hashCode`, когда переопределяете `equals`? Что пойдёт не так, если этого не сделать?
- Что не так с `public boolean equals(Money other)`? Чем помогает `@Override`?
- Напишите `equals` и `hashCode` для класса с суммой и валютой.
- Что выводит `toString` по умолчанию и что должен выводить хороший?

### Middle

- Сформулируйте контракт `equals` и контракт `hashCode`.
- Как `HashMap.get` использует `hashCode` и `equals`?
- Вы изменили поле объекта, который является ключом в `HashMap`. Что происходит с `get`, `put` и `remove`?
- `getClass()` или `instanceof` в `equals`: каковы компромиссы?
- Почему `new BigDecimal("1.0")` и `new BigDecimal("1.00")` — один элемент в `TreeSet` и два в `HashSet`?
- Как сравнивать поля `double` в `equals`?

### Senior

- `HashSet` для дедупликации платежей продолжает расти, а `contains` возвращает `false` для добавленных платежей. Как вы найдёте причину?
- `HashMap` с миллионом ключей стала медленной после того, как появился новый класс ключа. Что вы проверите?
- Как бы вы реализовали `equals` и `hashCode` для JPA-сущности с генерируемым идентификатором? Какие есть варианты и чего они стоят?
- Проверка безопасности нашла номера карт в журналах. Откуда они могли взяться и как это предотвратить?
- Сервис выбрасывает `StackOverflowError`, когда записывает заказ в журнал. Что произошло?
- Является ли `Objects.hash` проблемой производительности? Когда стоит написать `hashCode` вручную или кэшировать его?

## Проверьте себя

### Junior

- [ ] Я могу объяснить, для чего нужны `equals`, `hashCode` и `toString` и что делают версии, унаследованные от `Object`
- [ ] Я могу написать `equals(Object)`, `hashCode` и `toString` для класса-значения с `@Override` и объяснить, почему `equals(MyType)` — это ошибка

### Middle

- [ ] Я могу сформулировать контракты `equals` и `hashCode` и предсказать, что делают `HashMap` и `HashSet`, когда нарушено каждое правило
- [ ] Я могу выбрать между `getClass()` и `instanceof` и правильно сравнивать поля `double`, `BigDecimal`, массивы и изменяемые поля
- [ ] Я могу объяснить, почему сортированное множество и хеш-множество могут расходиться в оценке одних и тех же элементов

### Senior

- [ ] Я могу по симптомам диагностировать потерянную запись в map, пропущенный дубликат или медленную хеш-таблицу
- [ ] Я могу спроектировать `equals` и `hashCode` для JPA-сущности и обосновать компромисс
- [ ] Я могу написать `toString`, который безопасно выводить в журнал: без чувствительных данных, без циклов, без ленивой загрузки

## Что почитать дальше

- [`Object` (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html): контракты `equals`, `hashCode` и `toString`
- [`Comparable` (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Comparable.html): что значит «согласован с equals»
- [`Double` (Java SE 21 API), Floating-point Equality, Equivalence, and Comparison](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#equivalenceRelation): почему `==` — не отношение эквивалентности
- [Odersky, Spoon и Venners: How to Write an Equality Method in Java](https://www.artima.com/articles/how-to-write-an-equality-method-in-java): четыре частые ловушки и подход с `canEqual`
- [Hibernate ORM 6.6 User Guide, Implementing equals() and hashCode()](https://docs.hibernate.org/orm/6.6/userguide/html_single/Hibernate_User_Guide.html#mapping-model-pojo-equalshashcode): равенство сущностей и варианты его реализации
- [OWASP Logging Cheat Sheet, Data to exclude](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html#data-to-exclude): что не должно попадать в журналы

[^object-equals]: [Object.equals(Object) (Java SE 21 API): the contract, API Note and Implementation Requirements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#equals(java.lang.Object))
[^object-hashcode]: [Object.hashCode() (Java SE 21 API): the general contract and Implementation Requirements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#hashCode())
[^object-tostring]: [Object.toString() (Java SE 21 API): API Note and Implementation Requirements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#toString())
[^object-class]: [Object (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html)
[^objects-equals]: [Objects.equals(Object, Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#equals(java.lang.Object,java.lang.Object))
[^objects-hashcode]: [Objects.hashCode(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#hashCode(java.lang.Object))
[^objects-hash]: [Objects.hash(Object...) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#hash(java.lang.Object...))
[^objects-requirenonnull]: [Objects.requireNonNull(T) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#requireNonNull(T))
[^objects-toidentitystring]: [Objects.toIdentityString(Object) (Java SE 21 API), since 19](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#toIdentityString(java.lang.Object))
[^collection-api]: [Collection (Java SE 21 API): class description, methods defined in terms of `equals`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html)
[^collection-contains]: [Collection.contains(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#contains(java.lang.Object))
[^map-api]: [Map (Java SE 21 API): class description (mutable keys; methods defined in terms of `equals`)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html)
[^set-api]: [Set (Java SE 21 API): class description (mutable elements)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Set.html)
[^list-equals]: [List.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#equals(java.lang.Object))
[^list-hashcode]: [List.hashCode() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#hashCode())
[^hashmap-api]: [HashMap (Java SE 21 API): class description (buckets, capacity, keys with the same `hashCode()`)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)
[^hashset-api]: [HashSet (Java SE 21 API): class description, "backed by a hash table (actually a HashMap instance)"](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html)
[^hashset-add]: [HashSet.add(E) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html#add(E))
[^hashset-contains]: [HashSet.contains(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html#contains(java.lang.Object))
[^treeset]: [TreeSet (Java SE 21 API): class description, ordering consistent with equals](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeSet.html)
[^abstractcollection-tostring]: [AbstractCollection.toString() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/AbstractCollection.html#toString())
[^identityhashmap]: [IdentityHashMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/IdentityHashMap.html)
[^arrays-equals]: [Arrays.equals(long[], long[]) and the other `equals` overloads (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#equals(long%5B%5D,long%5B%5D))
[^arrays-hashcode]: [Arrays.hashCode(Object[]) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#hashCode(java.lang.Object%5B%5D))
[^comparable]: [Comparable (Java SE 21 API): class description, consistent with equals](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Comparable.html)
[^double-equivalence]: [Double (Java SE 21 API): Floating-point Equality, Equivalence, and Comparison](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#equivalenceRelation)
[^double-equals]: [Double.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#equals(java.lang.Object))
[^double-hashcode]: [Double.hashCode() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#hashCode())
[^double-compare]: [Double.compare(double, double) and Double.compareTo(Double) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#compare(double,double))
[^string-valueof]: [String.valueOf(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#valueOf(java.lang.Object))
[^system-identityhashcode]: [System.identityHashCode(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html#identityHashCode(java.lang.Object))
[^record-tostring]: [Record.toString() (Java SE 21 API): Implementation Requirements](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#toString())
[^bigdecimal-equals]: [BigDecimal.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#equals(java.lang.Object))
[^bigdecimal-compareto]: [BigDecimal.compareTo(BigDecimal) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#compareTo(java.math.BigDecimal))
[^bigdecimal-hashcode]: [BigDecimal.hashCode() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#hashCode())
[^bigdecimal-setscale]: [BigDecimal.setScale(int, RoundingMode) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#setScale(int,java.math.RoundingMode))
[^bigdecimal-strip]: [BigDecimal.stripTrailingZeros() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#stripTrailingZeros())
[^threadmxbean]: [com.sun.management.ThreadMXBean.getThreadAllocatedBytes(long) (JDK 21, module jdk.management)](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.management/com/sun/management/ThreadMXBean.html#getThreadAllocatedBytes(long))
[^url-equals]: [URL.equals(Object) and URL.hashCode() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/URL.html#equals(java.lang.Object))
[^uri-equals]: [URI.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/URI.html#equals(java.lang.Object))
[^jls-5-1-7]: [Java Language Specification, Java SE 21, §5.1.7 Boxing Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.7)
[^jls-5-1-11]: [Java Language Specification, Java SE 21, §5.1.11 String Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.11)
[^jls-8-1-1-2]: [Java Language Specification, Java SE 21, §8.1.1.2 `sealed`, `non-sealed`, and `final` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.2)
[^jls-8-4-8-1]: [Java Language Specification, Java SE 21, §8.4.8.1 Overriding (by Instance Methods)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.1)
[^jls-8-4-9]: [Java Language Specification, Java SE 21, §8.4.9 Overloading](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.9)
[^jls-8-10]: [Java Language Specification, Java SE 21, §8.10 Record Classes ("A record class is implicitly final")](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10)
[^jls-8-10-3]: [Java Language Specification, Java SE 21, §8.10.3 Record Members (implicitly declared `equals`, `hashCode`, `toString`)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.3)
[^jls-9-6-4-4]: [Java Language Specification, Java SE 21, §9.6.4.4 `@Override`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6.4.4)
[^jls-10-7]: [Java Language Specification, Java SE 21, §10.7 Array Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html#jls-10.7)
[^jls-15-12-4-2]: [Java Language Specification, Java SE 21, §15.12.4.2 Evaluate Arguments (variable arity)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.2)
[^jls-15-20-2]: [Java Language Specification, Java SE 21, §15.20.2 The `instanceof` Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.20.2)
[^jep394]: [JEP 394: Pattern Matching for instanceof (JDK 16), Description](https://openjdk.org/jeps/394)
[^hashmap-getnode]: [OpenJDK jdk17u, `java/util/HashMap.java`: `getNode` and `putVal`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hashmap-hash]: [OpenJDK jdk17u, `java/util/HashMap.java`: `hash(Object)` and its comment](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hashmap-node]: [OpenJDK jdk17u, `java/util/HashMap.java`: `Node` (`final int hash`)](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^string-hashcode-source]: [OpenJDK jdk17u, `java/lang/String.java`: fields `hash` and `hashIsZero`, `hashCode()`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/String.java)
[^synchronizer-hash]: [OpenJDK jdk17u, `runtime/synchronizer.cpp`: `get_next_hash` and `ObjectSynchronizer::FastHashCode`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/synchronizer.cpp)
[^globals-hashcode]: [OpenJDK jdk17u, `runtime/globals.hpp`: `hashCode` (default 5, `EXPERIMENTAL`)](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/globals.hpp)
[^glossary-markword]: [HotSpot Glossary of Terms: mark word](https://openjdk.org/groups/hotspot/docs/HotSpotGlossary.html)
[^hibernate-equals]: [Hibernate ORM 6.6 User Guide, §3.4.7 Implementing equals() and hashCode()](https://docs.hibernate.org/orm/6.6/userguide/html_single/Hibernate_User_Guide.html#mapping-model-pojo-equalshashcode)
[^hibernate-final]: [Hibernate ORM 6.6 User Guide, §3.4.1 and §3.4.2 Prefer non-final classes](https://docs.hibernate.org/orm/6.6/userguide/html_single/Hibernate_User_Guide.html#entity-pojo-final)
[^hibernate-fetch-select]: [Hibernate ORM 6.6 User Guide, §12.10 FetchMode.SELECT](https://docs.hibernate.org/orm/6.6/userguide/html_single/Hibernate_User_Guide.html#fetching-strategies-fetch-mode-select-mapping-example)
[^hibernate-lazy]: [Hibernate ORM 6.6 User Guide, §29.6.1 Fetching associations](https://docs.hibernate.org/orm/6.6/userguide/html_single/Hibernate_User_Guide.html#best-practices-fetching-associations)
[^owasp-exclude]: [OWASP Logging Cheat Sheet, Data to exclude](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html#data-to-exclude)
[^cwe-532]: [CWE-532: Insertion of Sensitive Information into Log File, Description](https://cwe.mitre.org/data/definitions/532.html)
[^odersky]: [Martin Odersky, Lex Spoon and Bill Venners, How to Write an Equality Method in Java (Artima, 2009): pitfalls 1–4 and `canEqual`](https://www.artima.com/articles/how-to-write-an-equality-method-in-java)
[^langer]: [Angelika Langer and Klaus Kreft, Secrets of equals(), Part 1 (Java Solutions, April 2002)](http://www.angelikalanger.com/Articles/JavaSolutions/SecretsOfEquals/Equals.html)
