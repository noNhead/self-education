---
topic: java.oop.equals-hashcode-tostring
lang: ru
translation_of: questions.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-28
  checked_by: [verify-content]
---

# Вопросы: equals(), hashCode() и toString()

> Ответьте на каждый вопрос, прежде чем открывать **Ответ**. Вопросы идут от junior- до senior-уровня, как и урок.

## `default-equality-output` Два объекта с одинаковыми данными

Что выведет эта программа?

```java
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class Main {
    static class AccountId {
        final String value;
        AccountId(String value) { this.value = value; }
    }

    public static void main(String[] args) {
        AccountId a = new AccountId("ACC-1");
        AccountId b = new AccountId("ACC-1");
        AccountId c = a;
        System.out.println(a == b);
        System.out.println(a.equals(b));
        System.out.println(a.equals(c));
        Set<AccountId> ids = new HashSet<>(List.of(a, b, c));
        System.out.println(ids.size());
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
false
false
true
2
```

`AccountId` не переопределяет `equals`, поэтому наследует версию из `Object`, которая возвращает `true`, только когда обе ссылки указывают на один и тот же объект: `a` и `b` — два объекта, `a` и `c` — один.[^object-equals] Множество добавляет элемент, только если равного элемента в нём ещё нет, поэтому `c` повторно не добавляется, а `b` добавляется: два элемента.[^hashset-add]

</details>

## `overload-output` equals с типом собственного класса

Что выведет эта программа?

```java
import java.util.HashSet;
import java.util.List;

public class Main {
    static final class Currency {
        final String code;
        Currency(String code) { this.code = code; }

        public boolean equals(Currency other) { return code.equals(other.code); }
        public int hashCode() { return code.hashCode(); }
    }

    public static void main(String[] args) {
        Currency a = new Currency("EUR");
        Currency b = new Currency("EUR");
        Object asObject = b;
        System.out.println(a.equals(b));
        System.out.println(a.equals(asObject));
        System.out.println(new HashSet<>(List.of(a)).contains(b));
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
true
false
false
```

`equals(Currency)` не переопределяет `equals(Object)`; это перегрузка.[^jls-8-4-8-1][^jls-8-4-9] `a.equals(b)` передаёт `Currency`, поэтому компилятор выбирает новый метод. С аргументом типа `Object` он выбирает унаследованный `equals(Object)`, который сравнивает идентичность.[^object-equals] `HashSet.contains` определён через `Objects.equals`, который вызывает `equals(Object)`, поэтому `b` не находится, хотя хеш-коды равны.[^hashset-contains][^objects-equals] `@Override` на этом методе привёл бы к ошибке компиляции.[^jls-9-6-4-4]

</details>

## `override-annotation` Пусть ошибку поймает компилятор

Какая аннотация, написанная на `public boolean equals(Currency other)`, заставляет компилятор отвергнуть метод, потому что тот ничего не переопределяет? Ответьте именем аннотации.

<details>
<summary>Ответ</summary>

**Ответ:** `@Override`.

Метод с аннотацией `@Override` должен переопределять метод супертипа (или быть эквивалентным по переопределению публичному методу `Object`), иначе это ошибка компиляции. JLS приводит `equals(Foo)` как классический пример метода, который должен был переопределять, а на деле перегружает.[^jls-9-6-4-4]

</details>

## `equals-without-hashcode` Забыли hashCode

Класс правильно переопределяет `equals(Object)`, но не переопределяет `hashCode()`. Его экземпляры используются как ключи `HashMap` и как элементы `ArrayList`. Что из этого **может** произойти? Выберите все подходящие варианты.

- (a) `map.get(k2)` возвращает `null`, хотя в map есть ключ `k1`, для которого `k1.equals(k2)`
- (b) `map.put(k2, v)` добавляет вторую запись вместо того, чтобы заменить значение равного ключа `k1`
- (c) Класс не компилируется, потому что `equals` и `hashCode` должны переопределяться вместе
- (d) `list.contains(k2)` возвращает `false`, хотя в списке есть элемент `k1`, для которого `k1.equals(k2)`

<details>
<summary>Ответ</summary>

- (a) ✅ У `k1` и `k2` остаются хеш-коды, основанные на идентичности, которые разные, насколько это практически возможно. `HashMap` сравнивает сохранённый хеш до вызова `equals`, поэтому не находит `k1`.[^object-hashcode][^hashmap-getnode]
- (b) ✅ По той же причине `put` не находит равный ключ и добавляет новую запись.[^hashmap-getnode]
- (c) ❌ Компилятор этого не проверяет. Переопределение `hashCode` — часть контракта в документации («как правило, необходимо»), а не правило языка.[^object-equals]
- (d) ❌ `List.contains` использует только `equals`, поэтому список находит элемент.[^collection-contains]

</details>

## `write-money-equals` Напишите equals, hashCode и toString

Интервьюер даёт вам этот класс и просит сделать так, чтобы два объекта `Money` с одинаковыми суммой и валютой были равны и работали как ключи `HashMap`, а также чтобы класс хорошо выглядел в журналах. Напишите методы (в условии нет конструктора; добавить его можно), затем сравните с чек-листом.

<!-- snippet -->
```java
public final class Money {
    private final long amountMinor;   // 1999 means 19.99
    private final String currency;    // never null
}
```

<details>
<summary>Ответ</summary>

**Образец ответа:**

<!-- snippet -->
```java
@Override
public boolean equals(Object o) {
    if (this == o) return true;
    if (!(o instanceof Money other)) return false;
    return amountMinor == other.amountMinor && currency.equals(other.currency);
}

@Override
public int hashCode() {
    return Objects.hash(amountMinor, currency);
}

@Override
public String toString() {
    return "Money[" + amountMinor + " " + currency + "]";
}
```

Параметр `equals` имеет тип `Object`, а `@Override` заставляет компилятор это проверить.[^jls-9-6-4-4] `instanceof` для `null` равно `false`, поэтому `equals(null)` возвращает `false`.[^jls-15-20-2][^object-equals] `hashCode` использует те же поля, что и `equals`, поэтому у равных объектов равные хеш-коды.[^object-hashcode][^objects-hash] Класс объявлен `final`, поэтому `instanceof` не встретит подкласс, который меняет `equals`.[^jls-8-1-1-2] `toString` даёт краткое, читаемое представление.[^object-tostring]

В вашем ответе было:

- [i1] `equals` принимает `Object` и помечен `@Override`
- [i2] Он возвращает `false` для `null` и для других типов (`instanceof` или `getClass`) и не выбрасывает исключений
- [i3] Он сравнивает каждое поле, определяющее значение: `==` для `long`, `equals` для `String`
- [i4] `hashCode` переопределён и вычисляется из тех же полей
- [i5] `toString` переопределён и выводит сумму и валюту

</details>

## `contract-rules` Что требуют контракты

Что из этого требует документация `Object.equals` и `Object.hashCode`? Выберите все подходящие варианты.

- (a) Для ненулевого `x` вызов `x.equals(null)` возвращает `false`
- (b) Если `x.equals(y)` и `y.equals(z)` равны `true`, то `x.equals(z)` равно `true`
- (c) У двух неравных объектов разные хеш-коды
- (d) `equals` сравнивает каждое поле класса
- (e) У двух равных объектов одинаковый хеш-код

<details>
<summary>Ответ</summary>

- (a) ✅ Это последнее правило контракта `equals`.[^object-equals]
- (b) ✅ Это транзитивность.[^object-equals]
- (c) ❌ Не требуется: у неравных объектов хеш-код может совпадать. Разные хеш-коды лишь могут улучшить производительность хеш-таблиц.[^object-hashcode]
- (d) ❌ Контракт ничего не говорит о том, какие поля сравнивать. Класс выбирает поля, которые определяют его значение, лишь бы результат был отношением эквивалентности.[^object-equals]
- (e) ✅ Это второе правило контракта `hashCode`.[^object-hashcode]

</details>

## `mutable-key-output` Ключ, который меняется

Что выведет эта программа?

```java
import java.util.HashSet;
import java.util.Set;

public class Main {
    static final class Tag {
        String name;
        Tag(String name) { this.name = name; }

        @Override
        public boolean equals(Object o) { return o instanceof Tag t && name.equals(t.name); }
        @Override
        public int hashCode() { return name.hashCode(); }
    }

    public static void main(String[] args) {
        Set<Tag> tags = new HashSet<>();
        Tag vip = new Tag("vip");
        tags.add(vip);
        vip.name = "VIP";
        System.out.println(tags.contains(vip));
        tags.add(vip);
        System.out.println(tags.size());
        System.out.println(tags.contains(new Tag("vip")));
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
false
2
false
```

В `HashMap` из JDK 17, на котором основан `HashSet`, запись была сохранена с хешем `"vip"`. `contains(vip)` вычисляет хеш `"VIP"`, который не совпадает с сохранённым хешем, поэтому множество её не находит, а `add` вставляет тот же объект второй раз.[^hashmap-getnode][^hashmap-node] У нового `Tag("vip")` старый хеш, но `equals` сравнивает его с изменённым объектом, у которого теперь имя `"VIP"`. Документация `Set` оставляет поведение неопределённым, когда элемент меняется таким образом.[^set-api]

</details>

## `asymmetric-subclass-output` Подкласс добавляет поле

Что выведет эта программа?

```java
import java.util.HashSet;
import java.util.List;

public class Main {
    static class Amount {
        final long minor;
        Amount(long minor) { this.minor = minor; }
        @Override
        public boolean equals(Object o) { return o instanceof Amount a && minor == a.minor; }
        @Override
        public int hashCode() { return Long.hashCode(minor); }
    }

    static class Fee extends Amount {
        final String type;
        Fee(long minor, String type) { super(minor); this.type = type; }
        @Override
        public boolean equals(Object o) { return o instanceof Fee f && minor == f.minor && type.equals(f.type); }
    }

    public static void main(String[] args) {
        Amount amount = new Amount(150);
        Fee fee = new Fee(150, "FX");
        System.out.println(new HashSet<Amount>(List.of(fee)).contains(amount));
        System.out.println(new HashSet<Amount>(List.of(amount)).contains(fee));
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
true
false
```

`Fee` наследует `hashCode`, поэтому оба объекта попадают в одну корзину с одинаковым хешем. `HashSet.contains(o)` определён через `Objects.equals(o, e)`, который вызывает `equals` аргумента.[^hashset-contains][^objects-equals] `amount.equals(fee)` равно `true`, потому что `Fee` — это `Amount`; `fee.equals(amount)` равно `false`, потому что `Amount` — не `Fee`. Отношение `equals` не симметрично, поэтому ответ зависит от того, о каком объекте вы спрашиваете.[^object-equals][^odersky]

</details>

## `getclass-or-instanceof` Равенство для класса, который расширяют другие

Вы поддерживаете `Amount` — класс-значение с одним полем `minor`. Другие команды расширяют его, чтобы добавить поведение, например аудит, но никогда не добавляют полей. Им нужно, чтобы `AuditedAmount` на 150 был равен `Amount` на 150, и `equals` должен соблюдать свой контракт. Какая реализация в `Amount` это обеспечивает?

- (a) `instanceof Amount` и сравнение `minor`, причём `equals` и `hashCode` объявлены `final`
- (b) `getClass() == o.getClass()` и сравнение `minor`
- (c) `instanceof Amount` и сравнение `minor`, а каждый подкласс переопределяет `equals`, чтобы проверять ещё и свой тип
- (d) Сравнение результатов `hashCode()`, которые равны для равных сумм

<details>
<summary>Ответ</summary>

- (a) ✅ `AuditedAmount` — это `Amount`, поэтому `instanceof` его принимает, а `final` `equals` подкласс изменить не может, поэтому отношение остаётся симметричным. Лангер и Крефт пишут, что проверка `instanceof` корректна для final-классов или когда `equals` объявлен final в суперклассе.[^langer][^jls-15-20-2]
- (b) ❌ Это соблюдает контракт, но `AuditedAmount` никогда не равен `Amount`, потому что классы разные, а командам нужно как раз обратное.[^langer][^odersky]
- (c) ❌ Подкласс, который добавляет проверку своего типа, ломает симметричность: `amount.equals(audited)` равно `true`, `audited.equals(amount)` равно `false`.[^odersky][^object-equals]
- (d) ❌ У неравных объектов хеш-коды могут совпадать, поэтому равные хеш-коды не доказывают равенство.[^object-hashcode]

</details>

## `bigdecimal-hashset-size` Суммы с разным масштабом

<!-- snippet -->
```java
List<BigDecimal> amounts = List.of(new BigDecimal("2.0"), new BigDecimal("2.00"),
        new BigDecimal("2"), new BigDecimal("2.0"));
Set<BigDecimal> hashed = new HashSet<>(amounts);
```

Сколько элементов содержит `hashed`? Ответьте числом.

<details>
<summary>Ответ</summary>

**Ответ:** 3.

`BigDecimal.equals` считает два значения равными, только если они равны по значению **и** масштабу, поэтому `2.0`, `2.00` и `2` — три разных элемента; второе `2.0` — дубликат.[^bigdecimal-equals] В `TreeSet` из того же списка один элемент, потому что он использует `compareTo`, который не учитывает масштаб.[^bigdecimal-compareto][^treeset] JDK 17 выводит для размеров двух множеств `3 1`.

</details>

## `double-field` Сравнение поля double

У класса `Rate` есть поле `double value`. Какое сравнение должен использовать его `equals`, чтобы две ставки были равны, только когда их значения — одно и то же значение `double`, `equals` был отношением эквивалентности и согласовывался с `hashCode()`, реализованным как `Double.hashCode(value)`?

- (a) `value == other.value`
- (b) `Double.compare(value, other.value) == 0`
- (c) `Math.abs(value - other.value) < 1e-9`
- (d) `Double.hashCode(value) == Double.hashCode(other.value)`

<details>
<summary>Ответ</summary>

- (a) ❌ `==` — не отношение эквивалентности на `double`: `NaN == NaN` равно `false`, а `0.0 == -0.0` равно `true`, хотя у двух нулей разные значения `Double.hashCode`.[^double-equivalence][^double-hashcode]
- (b) ✅ `Double.compare` считает `NaN` равным самому себе, а `-0.0` — меньшим, чем `0.0`, что согласовано с `Double.equals` и `Double.hashCode`. Records сравнивают примитивные компоненты так же.[^double-compare][^double-equivalence][^jls-8-10-3]
- (c) ❌ Допуск не транзитивен: `a` может быть близко к `b`, а `b` близко к `c`, хотя `a` не близко к `c`. Кроме того, значения, равные с таким допуском, могут иметь разные хеш-коды.[^object-equals][^object-hashcode]
- (d) ❌ У разных значений может быть одинаковый хеш-код, поэтому такое сравнение делает равными некоторые ставки с разными значениями, что условие исключает.[^object-hashcode]

</details>

## `explain-hashmap-lookup` Как HashMap использует hashCode и equals

Интервьюер спрашивает: «Как `HashMap.get` использует `hashCode` и `equals`? Что происходит, если класс переопределяет `equals`, но не `hashCode`?» Ответьте так, как ответили бы на собеседовании, затем сравните с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** `get` вызывает `hashCode()` ключа, подмешивает старшие биты и по результату выбирает корзину. В этой корзине он ищет запись, у которой тот же сохранённый хеш и ключ которой — тот же объект или равен искомому ключу по `equals`. Значит, `equals` вызывается только для ключей с тем же хешем. Это корректно благодаря контракту: у равных объектов должны быть равные хеш-коды. Если класс переопределяет `equals`, но не `hashCode`, у двух равных ключей остаются разные идентификационные хеш-коды, поэтому `get` возвращает `null` для равного ключа, `containsKey` равно `false`, а `put` добавляет вторую запись.[^hashmap-getnode][^hashmap-hash][^object-hashcode][^map-api]

В вашем ответе было:

- [i1] `hashCode()` ключа выбирает корзину
- [i2] Внутри корзины записи сопоставляются сначала по сохранённому хешу, затем через `==` или `equals`
- [i3] Это опирается на контракт: у равных объектов должны быть равные хеш-коды
- [i4] Без `hashCode` у равных ключей разные хеш-коды, поэтому `get` их не находит, а `put` их дублирует

</details>

## `dedup-set-grows` Множество для дедупликации, которое продолжает расти

Однопоточный потребитель кладёт каждый входящий `PaymentKey` в `HashSet`, чтобы пропускать дубликаты. После релиза дубликаты проходят: `contains` возвращает `false` для ключей, добавленных несколько секунд назад, а множество продолжает расти. У `PaymentKey` есть `equals` и `hashCode` по `merchantId`, `reference` и `status`, а новый код устанавливает `status` в `"PROCESSED"` после добавления ключа в множество. Какая причина наиболее вероятна?

- (a) Код меняет поле, используемое в `hashCode`, пока ключ находится в множестве, поэтому множество ищет с хешем, отличным от сохранённого
- (b) Сборщик мусора переместил ключи в памяти, и это изменило их хеш-коды
- (c) `HashSet` не потокобезопасен, поэтому параллельные изменения его повредили
- (d) Множество достигло своей ёмкости и отбросило самые старые ключи

<details>
<summary>Ответ</summary>

- (a) ✅ `HashMap`, на котором основан `HashSet`, сохраняет хеш каждой записи при добавлении и сравнивает его до `equals`. После изменения `status` `contains` вычисляет новый хеш и не находит запись; документация `Set` оставляет поведение неопределённым, когда элемент меняется таким образом. Уберите `status` из ключа или стройте ключ из полей, которые никогда не меняются.[^hashset-api][^hashmap-node][^hashmap-getnode][^set-api]
- (b) ❌ `PaymentKey` вычисляет хеш-код из своих полей, поэтому то, где объект находится в памяти, на него не влияет.[^hashmap-hash]
- (c) ❌ В условии сказано, что потребитель однопоточный. Неправильное параллельное использование — реальная проблема, но не эта.[^hashmap-api]
- (d) ❌ У `HashSet` нет фиксированной ёмкости: когда число записей превышает коэффициент загрузки, умноженный на ёмкость, таблица перестраивается примерно с вдвое большим числом корзин, и ни одна запись не отбрасывается.[^hashmap-api]

</details>

## `slow-hashmap` HashMap, которая стала медленной

Кэш `HashMap<FxQuoteKey, Quote>` содержит около миллиона записей. После рефакторинга `FxQuoteKey` поиск стал намного медленнее, хотя результаты по-прежнему правильные. Новый `hashCode` — это `return baseCurrency.hashCode();`, а `equals` сравнивает базовую валюту, валюту котировки и дату валютирования. Чем это объясняется?

- (a) `equals` и `hashCode` используют разные поля, что нарушает контракт и заставляет поиск возвращать неверные результаты
- (b) Очень много ключей теперь имеют одни и те же немногие хеш-коды, поэтому поиск перебирает большие корзины; если включить в `hashCode` все три поля `equals`, распределение восстановится
- (c) `String.hashCode` вычисляется заново при каждом вызове, а это медленно для кодов валют
- (d) Map теперь требует больше памяти, и сборщик мусора замедляет поиск

<details>
<summary>Ответ</summary>

- (a) ❌ `hashCode`, построенный из подмножества полей `equals`, соблюдает контракт: у равных ключей хеш-коды по-прежнему равны. Это допустимо, и результаты правильные, как и сказано в условии.[^object-hashcode]
- (b) ✅ `HashMap` обеспечивает поиск за константное время, только когда хеш-функция распределяет ключи по корзинам; множество ключей с одинаковым `hashCode()` — «a sure way to slow down performance of any hash table» («верный способ замедлить любую хеш-таблицу»).[^hashmap-api]
- (c) ❌ В JDK 17 `String` кэширует свой хеш-код после первого вызова.[^string-hashcode-source]
- (d) ❌ Число записей не изменилось, изменилось только то, как распределены их хеш-коды.[^hashmap-api]

</details>

## `entity-generated-id` equals для сущности с генерируемым идентификатором

У JPA-сущности `Payment` есть только генерируемый базой данных `Long id` (натурального ключа нет). Новые платежи добавляются в `HashSet` до сохранения, и после сохранения множество должно по-прежнему их находить. Какая реализация следует совету руководства пользователя Hibernate для этого случая?

- (a) `equals` сравнивает `id` через `Objects.equals`; `hashCode` возвращает `Objects.hashCode(id)`
- (b) `equals` возвращает `true` для того же объекта, а в остальных случаях сравнивает идентификаторы, только когда `id` не равен `null`; `hashCode` возвращает константу
- (c) `equals` и `hashCode` используют все сохраняемые поля сущности
- (d) `equals` использует `getClass()` и сравнивает `id`; `hashCode` возвращает `Objects.hashCode(id)`

<details>
<summary>Ответ</summary>

- (a) ❌ Идентификатор равен `null`, пока сущность не сохранена, поэтому её хеш-код меняется, пока она находится в множестве, и после этого `contains` возвращает `false`. Кроме того, два новых платежа с идентификаторами `null` равны друг другу.[^hibernate-equals]
- (b) ✅ Это обходной путь из руководства на случай, когда доступен только идентификатор: константный хеш-код, чтобы он не менялся до и после flush, и сравнение идентификаторов только для сущностей, которые не являются transient. Цена — все платежи попадают в одну корзину хеш-таблицы.[^hibernate-equals][^hashmap-api]
- (c) ❌ Сохраняемые поля меняются за время жизни сущности, и это выводит её из своей корзины, как любой изменяемый ключ.[^set-api]
- (d) ❌ Хеш-код по-прежнему меняется при сохранении, поэтому множество теряет платёж так же, как в (a).[^hibernate-equals]

</details>

## `card-numbers-in-logs` Номера карт в журналах

Проверка безопасности нашла полные номера карт (PAN) в журналах приложения платёжного сервиса. Интервьюер спрашивает: «Как они могли туда попасть и что бы вы изменили?» Ответьте так, как ответили бы на собеседовании, затем сравните с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** Вывод объекта в журнал вызывает его `toString` через строковое преобразование, поэтому любая строка журнала, сообщение исключения или отладочный вывод, который печатает объект платежа, печатает то, что возвращает `toString`. Сгенерированный `toString`, например у record, включает каждый компонент, поэтому поле с номером карты оказывается в журналах. OWASP относит данные держателей платёжных карт к данным, которые не следует записывать в журналы напрямую, а следует удалять, маскировать или защищать иначе; запись чувствительной информации в журналы — это CWE-532. Решение — писать `toString` вручную для классов, которые хранят такие данные: выводить идентификатор и замаскированный номер карты, никогда не полный номер и не другие персональные данные, и проверить строки журнала, которые выводят объекты запросов или сущностей.[^jls-5-1-11][^record-tostring][^owasp-exclude][^cwe-532]

В вашем ответе было:

- [i1] Вывод объекта в строке журнала или в сообщении исключения вызывает его `toString`
- [i2] Сгенерированные методы `toString` (records, генераторы) выводят каждое поле, включая чувствительные
- [i3] Данные карт нельзя записывать в журналы напрямую: маскируйте, удаляйте или защищайте их иначе (OWASP, CWE-532)
- [i4] Переопределите `toString` в классах, которые хранят такие данные, чтобы он выводил только идентификатор и замаскированные значения

</details>

## `stackoverflow-on-log` StackOverflowError при записи заказа в журнал

Сервис выбрасывает `StackOverflowError` из строки `log.info("Created " + order)`. В трассировке стека повторяются `Order.toString`, `AbstractCollection.toString` и `Customer.toString`. У `Order` есть поле `customer`, а у `Customer` — поле `List<Order> orders`. Какое исправление лучше всего?

- (a) Сделать так, чтобы одна сторона выводила только идентификатор другой, например `Order.toString` выводит идентификатор клиента вместо самого клиента
- (b) Увеличить размер стека потока через `-Xss`, чтобы `toString` успел завершиться
- (c) Использовать `String.valueOf(order)` вместо конкатенации строк
- (d) Сделать `orders` типа `Set` вместо `List`

<details>
<summary>Ответ</summary>

- (a) ✅ Два метода `toString` вызывают друг друга через коллекцию: `toString` коллекции преобразует каждый элемент через `String.valueOf`, который вызывает его `toString`. Разрыв цикла с одной стороны прекращает рекурсию.[^abstractcollection-tostring][^string-valueof]
- (b) ❌ У рекурсии нет конца, поэтому никакого стека не хватит.[^abstractcollection-tostring]
- (c) ❌ `String.valueOf` вызывает тот же `toString`, что и конкатенация строк.[^string-valueof][^jls-5-1-11]
- (d) ❌ `toString` у `Set` тоже преобразует каждый элемент через `String.valueOf`, поэтому цикл остаётся.[^abstractcollection-tostring]

</details>

## `url-as-key` Медленное множество URL

Диспетчер вебхуков хранит уже вызванные адреса в `HashSet<java.net.URL>`. Под нагрузкой потоки подолгу блокируются внутри `HashSet.add` и `contains`, а два адреса с разными именами хостов, которые разрешаются в одни и те же IP-адреса балансировщика нагрузки, считаются одним. Чем это объясняется и что бы вы изменили?

- (a) `URL.equals` и `URL.hashCode` разрешают имена хостов, что блокирует поток и делает хосты с одинаковыми IP-адресами равными; храните вместо этого `java.net.URI`
- (b) `HashSet` синхронизирован, поэтому потоки ждут блокировку друг друга; используйте вместо него множество на основе `ConcurrentHashMap`
- (c) `URL` не переопределяет `hashCode`, поэтому все URL попадают в одну корзину; оберните их в record
- (d) Множеству слишком часто требуется увеличение; создайте его с большей начальной ёмкостью

<details>
<summary>Ответ</summary>

- (a) ✅ `URL.equals` считает два хоста эквивалентными, если их имена разрешаются в одни и те же IP-адреса, поэтому это блокирующая операция, а `URL.hashCode` блокирующий по той же причине. Документация отмечает, что это несовместимо с виртуальным хостингом в HTTP. `URI.equals` сравнивает компоненты, хосты — как строки.[^url-equals][^uri-equals] Поскольку множество используют несколько потоков, ему также нужно потокобезопасное множество или внешняя синхронизация: обычный `HashSet`, который изменяют несколько потоков, должен синхронизироваться извне.[^hashmap-api][^hashset-api]
- (b) ❌ `HashMap`, на котором основан `HashSet`, не синхронизирован, поэтому ждать нечего.[^hashmap-api][^hashset-api]
- (c) ❌ `URL` переопределяет `hashCode`, который вычисляется из компонентов URL, значимых для сравнения.[^url-equals]
- (d) ❌ Увеличение таблицы не объясняет ни блокировок, ни того, что два разных хоста считаются одним.[^hashmap-api][^url-equals]

</details>

[^object-equals]: [Object.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#equals(java.lang.Object))
[^object-hashcode]: [Object.hashCode() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#hashCode())
[^object-tostring]: [Object.toString() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#toString())
[^objects-equals]: [Objects.equals(Object, Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#equals(java.lang.Object,java.lang.Object))
[^objects-hash]: [Objects.hash(Object...) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Objects.html#hash(java.lang.Object...))
[^collection-contains]: [Collection.contains(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#contains(java.lang.Object))
[^map-api]: [Map (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html)
[^set-api]: [Set (Java SE 21 API): class description (mutable elements)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Set.html)
[^hashmap-api]: [HashMap (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)
[^hashset-api]: [HashSet (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html)
[^hashset-add]: [HashSet.add(E) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html#add(E))
[^hashset-contains]: [HashSet.contains(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashSet.html#contains(java.lang.Object))
[^treeset]: [TreeSet (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeSet.html)
[^abstractcollection-tostring]: [AbstractCollection.toString() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/AbstractCollection.html#toString())
[^double-equivalence]: [Double (Java SE 21 API): Floating-point Equality, Equivalence, and Comparison](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#equivalenceRelation)
[^double-hashcode]: [Double.hashCode() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#hashCode())
[^double-compare]: [Double.compare(double, double) and Double.compareTo(Double) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html#compare(double,double))
[^string-valueof]: [String.valueOf(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#valueOf(java.lang.Object))
[^record-tostring]: [Record.toString() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html#toString())
[^bigdecimal-equals]: [BigDecimal.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#equals(java.lang.Object))
[^bigdecimal-compareto]: [BigDecimal.compareTo(BigDecimal) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html#compareTo(java.math.BigDecimal))
[^url-equals]: [URL.equals(Object) and URL.hashCode() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/URL.html#equals(java.lang.Object))
[^uri-equals]: [URI.equals(Object) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/URI.html#equals(java.lang.Object))
[^jls-5-1-11]: [Java Language Specification, Java SE 21, §5.1.11 String Conversion](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.11)
[^jls-8-1-1-2]: [Java Language Specification, Java SE 21, §8.1.1.2 `sealed`, `non-sealed`, and `final` Classes](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.2)
[^jls-8-4-8-1]: [Java Language Specification, Java SE 21, §8.4.8.1 Overriding (by Instance Methods)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.1)
[^jls-8-4-9]: [Java Language Specification, Java SE 21, §8.4.9 Overloading](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.9)
[^jls-8-10-3]: [Java Language Specification, Java SE 21, §8.10.3 Record Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10.3)
[^jls-9-6-4-4]: [Java Language Specification, Java SE 21, §9.6.4.4 `@Override`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6.4.4)
[^jls-15-20-2]: [Java Language Specification, Java SE 21, §15.20.2 The `instanceof` Operator](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.20.2)
[^hashmap-getnode]: [OpenJDK jdk17u, `java/util/HashMap.java`: `getNode` and `putVal`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hashmap-hash]: [OpenJDK jdk17u, `java/util/HashMap.java`: `hash(Object)`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hashmap-node]: [OpenJDK jdk17u, `java/util/HashMap.java`: `Node` (`final int hash`)](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^string-hashcode-source]: [OpenJDK jdk17u, `java/lang/String.java`: `hashCode()`](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/lang/String.java)
[^hibernate-equals]: [Hibernate ORM 6.6 User Guide, §3.4.7 Implementing equals() and hashCode()](https://docs.hibernate.org/orm/6.6/userguide/html_single/Hibernate_User_Guide.html#mapping-model-pojo-equalshashcode)
[^owasp-exclude]: [OWASP Logging Cheat Sheet, Data to exclude](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html#data-to-exclude)
[^cwe-532]: [CWE-532: Insertion of Sensitive Information into Log File](https://cwe.mitre.org/data/definitions/532.html)
[^odersky]: [Martin Odersky, Lex Spoon and Bill Venners, How to Write an Equality Method in Java (Artima, 2009)](https://www.artima.com/articles/how-to-write-an-equality-method-in-java)
[^langer]: [Angelika Langer and Klaus Kreft, Secrets of equals(), Part 1 (Java Solutions, April 2002)](http://www.angelikalanger.com/Articles/JavaSolutions/SecretsOfEquals/Equals.html)
