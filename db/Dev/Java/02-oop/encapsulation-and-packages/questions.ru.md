---
topic: java.oop.encapsulation-and-packages
lang: ru
translation_of: questions.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-27
  checked_by: [verify-content]
---

# Вопросы: инкапсуляция, пакеты и модификаторы доступа

> Ответьте на каждый вопрос, прежде чем открывать **Ответ**. Вопросы идут от junior- до senior-уровня, как и урок.

## `same-package-access` Что может вызвать класс из того же пакета?

<!-- snippet -->
```java
package com.bank.ledger;

public class Ledger {
    public void post() { }
    protected void reverse() { }
    void rebuildIndex() { }
    private void compact() { }
}
```

Класс `Audit` объявлен в том же пакете `com.bank.ledger` и не является подклассом `Ledger`. Какие методы код в `Audit` может вызвать у объекта `Ledger`? Выберите все подходящие.

- (a) `post()`
- (b) `reverse()`
- (c) `rebuildIndex()`
- (d) `compact()`

<details>
<summary>Ответ</summary>

- (a) ✅ Член класса с `public` доступен любому коду, у которого есть доступ к классу.[^jls-6-6-1]
- (b) ✅ Доступ `protected` включает каждый класс в пакете объявляющего класса, подкласс это или нет; правило о подклассах важно только вне пакета.[^jls-6-6-1][^tut-access]
- (c) ✅ Отсутствие модификатора означает доступ на уровне пакета: его может использовать каждый класс в `com.bank.ledger`. Это не означает `private`.[^jls-6-6-1]
- (d) ❌ Член класса с `private` доступен только внутри тела класса верхнего уровня, который его объявляет, здесь `Ledger`.[^jls-6-6-1]

</details>

## `guard-the-balance` Какое изменение не даст балансу стать отрицательным?

```java
public class Account {
    public long balanceCents;

    public void withdraw(long cents) {
        if (cents <= 0) {
            throw new IllegalArgumentException("amount must be positive");
        }
        if (cents > balanceCents) {
            throw new IllegalStateException("insufficient funds");
        }
        balanceCents -= cents;
    }
}
```

Поддержка нашла счета с отрицательным балансом, хотя `withdraw` проверяет сумму (пополнения в примере опущены). Какое изменение обеспечит, чтобы другие классы могли менять `balanceCents` только через `withdraw` и его проверки, а снятие денег продолжит работать?

- (a) Сделать поле `private`, чтобы его можно было изменить только через методы `Account`, которые проверяют правило
- (b) Сделать поле `final`, чтобы никакой код не мог изменить его после конструктора
- (c) Сделать поле `private` и добавить публичный `setBalanceCents(long)`, который присваивает переданное значение
- (d) Сделать поле `protected`, чтобы его могли менять только подклассы

<details>
<summary>Ответ</summary>

- (a) ✅ Другие классы больше не могут присваивать значение полю; каждое изменение проходит через `withdraw`, который отклоняет овердрафт. Это и есть инкапсуляция: объект контролирует, как меняется его состояние. (Глубокая рефлексия в class path всё ещё может обойти `private`; это тема senior-части урока.)[^jls-6-6-1][^tut-object][^setaccessible]
- (b) ❌ `final`-переменной можно присвоить значение только один раз, поэтому `balanceCents -= cents` в `withdraw` перестаёт компилироваться (JDK 17: `cannot assign a value to final variable balanceCents`), и снятие денег перестаёт работать.[^jls-4-12-4]
- (c) ❌ Сеттер, который присваивает любое значение, снова открывает ту же дыру: любой класс может вызвать `setBalanceCents(-500)`. Защиту дают методы, которые проверяют правило.[^tut-object]
- (d) ❌ `protected` тоже даёт доступ каждому классу того же пакета, а также подклассам в других пакетах, поэтому другой код по-прежнему может записать отрицательное значение.[^jls-6-6-1]

</details>

## `default-class-access` Класс без модификатора

```java
package com.bank.payments;

class FeeCalculator {
}
```

Какой код может использовать `FeeCalculator`?

- (a) Только код в классах пакета `com.bank.payments`
- (b) Код в любом пакете, потому что класс без модификатора — public
- (c) Код в `com.bank.payments` и в его подпакетах, например `com.bank.payments.internal`
- (d) Только код в файле `FeeCalculator.java`

<details>
<summary>Ответ</summary>

- (a) ✅ Класс верхнего уровня, объявленный без модификатора доступа, имеет доступ на уровне пакета: он доступен только изнутри своего пакета.[^jls-6-6-1][^jls-7-6]
- (b) ❌ Только `public` делает класс верхнего уровня доступным из других пакетов; отсутствие модификатора означает доступ на уровне пакета.[^jls-7-6]
- (c) ❌ У подпакетов нет особого доступа к родительскому пакету: `com.bank.payments.internal` — просто ещё один пакет.[^jls-7-1]
- (d) ❌ Доступ определяется пакетом, а не файлом: его может использовать каждый класс `com.bank.payments`, в любом файле.[^jls-6-6-1]

</details>

## `run-packaged-main` Запуск класса из пакета

Вы скомпилировали программу с `javac -d out …`, и класс `com.bank.app.Main` теперь лежит в `out/com/bank/app/Main.class`. Какая команда его запускает?

- (a) `java -cp out com.bank.app.Main`
- (b) `java -cp out/com/bank/app Main`
- (c) `java -cp out Main`
- (d) `java out/com/bank/app/Main.class`

<details>
<summary>Ответ</summary>

- (a) ✅ Class path указывает на корень дерева пакетов, а лаунчер получает полное имя класса; `javac -d` положил class-файл в подкаталог, соответствующий его пакету.[^javac-d][^java-cp]
- (b) ❌ Файл найден, но класс в нём называется `com.bank.app.Main`, поэтому JDK 17 завершается с `NoClassDefFoundError: com/bank/app/Main (wrong name: Main)`.[^javac-arrangement]
- (c) ❌ Имя класса — `com.bank.app.Main`, а не `Main`; с `out` в class path JDK 17 сообщает `ClassNotFoundException: Main`.[^java-cp]
- (d) ❌ Лаунчер принимает имя класса, а не путь к class-файлу; JDK 17 считает аргумент именем класса и завершается с `ClassNotFoundException: out.com.bank.app.Main.class`.[^java-synopsis]

</details>

## `two-dates` Импорт двух классов с одинаковым именем

<!-- snippet -->
```java
import java.sql.Date;
import java.util.Date;
```

Исходный файл начинается с этих двух импортов. Что произойдёт?

- (a) Файл не скомпилируется, потому что два импорта одного типа вводят разные классы с одинаковым простым именем
- (b) Он скомпилируется, и `Date` будет означать `java.util.Date`, импорт, который идёт последним
- (c) Он скомпилируется, и `Date` будет означать `java.sql.Date`, импорт, который идёт первым
- (d) Он скомпилируется, а JVM бросит ошибку во время выполнения, когда код впервые использует `Date`

<details>
<summary>Ответ</summary>

- (a) ✅ По JLS это ошибка компиляции, когда два импорта одного типа в одном файле импортируют разные классы с одинаковым простым именем. Импортируйте один из них, а для другого пишите полное имя.[^jls-7-5-1]
- (b) ❌ Порядок импортов ничего не решает; конфликт — это ошибка.[^jls-7-5-1]
- (c) ❌ То же, что и (b): правила «побеждает первый» для импортов нет.[^jls-7-5-1]
- (d) ❌ Импорт влияет только на то, как имена разрешаются при компиляции, и об этом конфликте сообщает компилятор.[^jls-7-5][^jls-7-5-1]

</details>

## `explain-encapsulation` Объясните инкапсуляцию

Интервьюер спрашивает: «Что такое инкапсуляция и при чём тут модификаторы доступа?» Ответьте так, как ответили бы на собеседовании, затем сверьтесь с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** инкапсуляция означает, что объект скрывает своё состояние, а другой код меняет его только через методы объекта. Тогда объект может соблюдать свои правила: `Account` может отказать в снятии, после которого баланс стал бы отрицательным. Модификаторы доступа — это то, чем Java обеспечивает сокрытие: поля объявляются `private`, а класс открывает методы с проверками. В Java четыре уровня, `private`, доступ на уровне пакета, `protected` и `public`, и обычный совет — самый строгий уровень, который работает. Сеттер для каждого поля — не инкапсуляция, потому что он позволяет любому коду привести объект в любое состояние.[^tut-object][^jls-6-6-1][^tut-access]

В вашем ответе было:

- [i1] Состояние скрыто, и другой код работает через методы объекта
- [i2] Методы соблюдают правила объекта (инварианты), с конкретным примером
- [i3] Модификаторы доступа обеспечивают сокрытие; поля обычно `private`
- [i4] Четыре уровня доступа и выбор самого строгого из работающих
- [i5] Геттеры и сеттеры для каждого поля сами по себе не дают инкапсуляции

</details>

## `wallet-private-access` Private-доступ между объектами

Что напечатает эта программа?

```java
public class Wallet {
    private long cents;

    Wallet(long cents) {
        this.cents = cents;
    }

    void takeAll(Wallet other) {
        cents += other.cents;
        other.cents = 0;
    }

    static class Auditor {
        long peek(Wallet w) {
            return w.cents;
        }
    }

    public static void main(String[] args) {
        Wallet a = new Wallet(500);
        Wallet b = new Wallet(250);
        a.takeAll(b);
        Auditor auditor = new Auditor();
        System.out.println(auditor.peek(a) + " " + auditor.peek(b));
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
750 0
```

Программа компилируется: доступ `private` предоставляется всему телу класса верхнего уровня `Wallet`, поэтому `takeAll` может читать и записывать `other.cents` другого объекта `Wallet`, а вложенный класс `Auditor` может читать `w.cents`.[^jls-6-6-1] При компиляции для Java 11 или новее `Wallet` и `Wallet$Auditor` — члены одного гнезда (nestmates), и JVM разрешает private-доступ между ними без методов-мостов.[^jep181]

</details>

## `subpackage-no-access` Может ли подпакет вызвать package-private метод?

<!-- snippet -->
```java
package com.bank.payments;

public class PaymentService {
    static long feeCents(long amountCents) {
        return amountCents / 100;
    }
}
```

<!-- snippet -->
```java
package com.bank.payments.internal;

import com.bank.payments.PaymentService;

public class FeeAudit {
    long check() {
        return PaymentService.feeCents(50_000);
    }
}
```

Что произойдёт, если скомпилировать оба файла вместе?

- (a) Компиляция завершится ошибкой: у `feeCents` доступ на уровне пакета, а `com.bank.payments.internal` — другой пакет
- (b) Скомпилируется, потому что `com.bank.payments.internal` — подпакет `com.bank.payments`
- (c) Скомпилируется, потому что `FeeAudit` импортирует `PaymentService`
- (d) Скомпилируется, а JVM бросит `IllegalAccessError`, когда выполнится `check()`

<details>
<summary>Ответ</summary>

- (a) ✅ Доступ на уровне пакета ограничен пакетом, который объявляет член класса, и иерархия пакетов не даёт дополнительного доступа. JDK 17 сообщает `feeCents(long) is not public in PaymentService; cannot be accessed from outside package`.[^jls-6-6-1][^jls-7-1]
- (b) ❌ JLS говорит, что иерархическое именование пакетов не имеет значения для доступа: у `com.bank.payments.internal` нет лучшего доступа к `com.bank.payments`, чем у любого другого пакета.[^jls-7-1]
- (c) ❌ Импорт только позволяет файлу использовать простое имя `PaymentService`; доступа к членам класса он не даёт.[^jls-7-5]
- (d) ❌ Компилятор уже отвергает это обращение, потому что доступность определяется при компиляции по типам и модификаторам. `IllegalAccessError` появляется, только когда скомпилированные классы перестают соответствовать друг другу.[^jls-6-6][^illegal-access-error]

</details>

## `illegal-access-after-upgrade` Ошибка после обновления библиотеки

После обновления библиотеки `fees` с 2.3 до 3.0 сборка `checkout-service` по-прежнему проходит, но один тип запросов падает с:

```text
java.lang.IllegalAccessError: class com.shop.Checkout tried to access private method 'long com.fees.FeeTable.feeCents(long)' (com.shop.Checkout and com.fees.FeeTable are in unnamed module of loader 'app')
```

`com.shop.Checkout` берётся из общего JAR `shop-core`, который сервис использует без изменений. Какая причина наиболее вероятна?

- (a) `shop-core` был скомпилирован против `fees` 2.3, где `feeCents` был доступен; `fees` 3.0 сделал его `private`, и проверка доступа JVM при связывании не проходит
- (b) Сервис работает с менеджером безопасности, который запрещает рефлексию; нужно выдать `shop-core` разрешение `ReflectPermission`
- (c) `java.base` не открывает `com.fees` безымянному модулю; сервис нужно запускать с `--add-opens`
- (d) В class path две копии `Checkout`, и JVM загрузила ту, которая не видит `FeeTable`

<details>
<summary>Ответ</summary>

- (a) ✅ JVM проверяет доступ, когда разрешает ссылку, и бросает `IllegalAccessError`, если цель недоступна. JLS предупреждает, что изменение члена класса так, чтобы он разрешал меньший доступ, может таким образом сломать ранее скомпилированные двоичные файлы. Исправление — `shop-core`, собранный против `fees` 3.0 (он покажет ошибку при компиляции), или версия `fees`, которую поддерживает `shop-core`.[^jvms-5-4-4][^jls-13-4-7][^illegal-access-error]
- (b) ❌ Рефлексия здесь не участвует: сообщение вызвано прямым вызовом в скомпилированном коде, это тот случай, который описывает `IllegalAccessError`. Рефлексивное обращение без доступа бросает `IllegalAccessException`, а неудачный `setAccessible` бросает `InaccessibleObjectException`.[^illegal-access-error][^illegal-access-exception][^setaccessible]
- (c) ❌ `com.fees` — не пакет `java.base`, и оба класса находятся в одном безымянном модуле, как сказано в сообщении. `--add-opens` открывает пакет модуля для глубокой рефлексии; он не делает `private`-метод вызываемым из скомпилированного кода.[^jep261-break][^jls-7-7-5]
- (d) ❌ Какую бы копию ни загрузили, `feeCents` в развёрнутом `FeeTable` объявлен `private`, а `private`-метод недоступен из другого класса.[^jvms-5-4-4]

</details>

## `exports-vs-opens` К чему получают доступ другие модули?

<!-- snippet -->
```java
module com.bank.payments {
    exports com.bank.payments.api;
    opens com.bank.payments.model to com.acme.json;
}
```

Модуль также содержит пакет `com.bank.payments.internal`. Модулю `com.bank.app` нужен (`requires`) `com.bank.payments`. Какие утверждения верны? Выберите все подходящие.

- (a) Код в `com.bank.app` может компилироваться против `public`-классов `com.bank.payments.api`
- (b) Код в `com.bank.app` может компилироваться против `public`-классов `com.bank.payments.model`
- (c) Код в модуле `com.acme.json` может вызвать `setAccessible(true)` для `private`-поля класса из `com.bank.payments.model` и прочитать его
- (d) Код в `com.bank.app` может вызвать `setAccessible(true)` для `private`-поля класса из `com.bank.payments.api`
- (e) Код в `com.bank.app` может использовать `public`-классы `com.bank.payments.internal`

<details>
<summary>Ответ</summary>

- (a) ✅ `exports` даёт доступ при компиляции и во время выполнения к public- и protected-типам пакета и их public- и protected-членам.[^jls-7-7-2]
- (b) ❌ `opens` даёт доступ только во время выполнения, а не при компиляции, и этот `opens` квалифицированный: он действует только для `com.acme.json`. JDK 17 сообщает `package com.bank.payments.model is not visible`.[^jls-7-7-2]
- (c) ✅ Открытый пакет даёт глубокую рефлексию для всех своих типов и членов тем модулям, которым он открыт, и `setAccessible` успешен, когда пакет открыт модулю вызывающего кода.[^jls-7-7-2][^setaccessible]
- (d) ❌ Экспортируемый, но не открытый пакет даёт другим модулям рефлексивный доступ только к public- и protected-членам; `setAccessible` для `private`-поля бросает `InaccessibleObjectException`.[^jls-7-7][^setaccessible]
- (e) ❌ Пакет, который не экспортируется, недоступен коду в других модулях, даже его `public`-классы.[^jls-7-7]

</details>

## `test-package-private` Как протестировать package-private класс

`FeeCalculator` — package-private класс в `com.bank.payments` в Maven-проекте. Как написать для него тест на JUnit 5, не расширяя его доступ?

- (a) Положить package-private тестовый класс в пакет `com.bank.payments` в `src/test/java`
- (b) Сделать `FeeCalculator` `public`, потому что тестовый код может использовать только public-классы
- (c) Положить тестовый класс в подпакет `com.bank.payments.test`, который видит родительский пакет
- (d) Объявить тестовый класс в `com.bank.payments`, но `public`, потому что JUnit запускает только public-тестовые классы

<details>
<summary>Ответ</summary>

- (a) ✅ Maven хранит исходники тестов в `src/test/java`, а пакет может быть распределён по нескольким каталогам исходников. Тестовый класс, объявленный в `com.bank.payments`, находится в том же пакете и может использовать package-private члены. JUnit не требует, чтобы тестовые классы были public.[^maven-layout][^javac-arrangement][^jls-6-6-1][^junit-test-classes]
- (b) ❌ Тестовый код — обычный код: в том же пакете он может использовать package-private классы. Если сделать класс public, его доступ расширится для всех вызывающих, а не только для тестов.[^jls-6-6-1]
- (c) ❌ Подпакет — другой пакет без особого доступа к родительскому.[^jls-7-1]
- (d) ❌ `public`-тестовый класс в этом пакете тоже сработал бы, но приведённая причина неверна: руководство JUnit говорит, что тестовые классы и методы не обязаны быть public, только не private, и рекомендует не писать `public`, если нет технической причины.[^junit-test-classes]

</details>

## `explain-exports-opens` Объясните exports и opens

Интервьюер спрашивает: «В чём разница между `exports` и `opens` в `module-info.java` и когда фреймворку нужен `opens`?» Ответьте, затем сверьтесь с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** `exports p` делает public- и protected-типы пакета `p` и их public- и protected-члены доступными другим модулям при компиляции и во время выполнения. Неэкспортируемые пакеты скрыты, даже если их классы `public`. `opens p` даёт глубокую рефлексию во время выполнения для всех типов и членов `p`, включая private, но никакого доступа при компиляции. Фреймворку, который через рефлексию читает или записывает private-поля, например JSON-сериализатору или ORM, нужен открытый ему пакет; иначе `setAccessible` бросает `InaccessibleObjectException`. Обе директивы можно квалифицировать через `to`, например `opens com.bank.app to com.acme.json`, что уже, чем `open module`.[^jls-7-7][^jls-7-7-2][^setaccessible][^jep261-compat]

В вашем ответе было:

- [i1] `exports`: public- и protected-типы и члены, при компиляции и во время выполнения
- [i2] Неэкспортируемый пакет недоступен другим модулям, даже его public-классы
- [i3] `opens`: глубокая рефлексия для всех членов, включая private, только во время выполнения
- [i4] Фреймворкам, которые используют рефлексию для private-членов, нужен `opens`; иначе `InaccessibleObjectException`
- [i5] Квалифицированные формы (`exports … to`, `opens … to`) ограничивают доступ названными модулями

</details>

## `jdk17-startup-failure` Сервис падает после обновления JDK

На JDK 11 платёжный сервис при старте писал в журнал:

```text
WARNING: An illegal reflective access operation has occurred
WARNING: Illegal reflective access by com.acme.proxy.ClassInjector (file:/app/lib/acme-proxy-1.4.jar) to method java.lang.ClassLoader.defineClass(java.lang.String,byte[],int,int)
```

После перехода на JDK 17 он не запускается:

```text
java.lang.reflect.InaccessibleObjectException: Unable to make protected final java.lang.Class java.lang.ClassLoader.defineClass(java.lang.String,byte[],int,int) throws java.lang.ClassFormatError accessible: module java.base does not "opens java.lang" to unnamed module @5e481248
```

Что вы сделаете?

- (a) Обновлю `acme-proxy` до версии, которая больше не использует `ClassLoader.defineClass` через рефлексию; если такой ещё нет, буду запускать с `--add-opens java.base/java.lang=ALL-UNNAMED` как задокументированной временной мерой
- (b) Добавлю `--illegal-access=permit`, который возвращает поведение JDK 11
- (c) Добавлю `--add-exports java.base/java.lang=ALL-UNNAMED`, чтобы class path мог использовать `java.lang`
- (d) Останусь на JDK 11: запустить эту библиотеку на JDK 17 невозможно

<details>
<summary>Ответ</summary>

- (a) ✅ Предупреждение JDK 11 уже показывало недопустимый доступ; JDK 17 строго инкапсулирует внутренности JDK, а фреймворки, которые используют protected-методы `defineClass`, — первый пример кода, который ломается, в JEP 403. JEP 403 рекомендует обновлять такие компоненты (стандартная замена — `MethodHandles.Lookup::defineClass`), а `--add-opens` открывает ровно тот пакет, который назван в сообщении.[^jep403][^java-add-opens]
- (b) ❌ JDK 17 сделал `--illegal-access` устаревшей опцией: любое значение только печатает предупреждение и ни на что не влияет.[^jep403][^java-obsolete]
- (c) ❌ `java.lang` и так экспортируется. Экспорт не позволяет `setAccessible` добраться до protected-метода экземпляра в другом модуле; для этого пакет должен быть открыт, и с этим флагом JDK 17 бросает то же исключение.[^setaccessible][^jls-7-7-2]
- (d) ❌ `--add-opens` или атрибут манифеста `Add-Opens` для `java -jar` по-прежнему открывают отдельные пакеты на JDK 17.[^jep403]

</details>

## `jdeps-sees-nothing` jdeps ничего не находит

Перед обновлением JDK команда запускает `jdeps --jdk-internals` для каждого JAR сервиса, и он не сообщает ни об одном использовании внутренних API JDK. В тестовом запуске на новом JDK сервис всё равно падает с `InaccessibleObjectException: … module java.base does not "opens java.util" to unnamed module`. Почему `jdeps` не нашёл проблему?

- (a) Библиотека добирается до класса JDK через рефлексию, где имена класса и члена — строки, а `jdeps` сообщает о зависимостях, найденных в class-файлах, и рефлексивное обращение к ним не относится
- (b) `jdeps --jdk-internals` анализирует только собственные модули JDK, а не JAR приложения
- (c) `jdeps` сообщает о внутренних API, только когда сервис работает с `--illegal-access=warn`
- (d) Исключение вызвано разделённым пакетом, который `jdeps` не проверяет

<details>
<summary>Ответ</summary>

- (a) ✅ `jdeps` показывает зависимости class-файлов на уровне пакетов или классов; `--jdk-internals` находит зависимости на уровне классов от внутренних API JDK. Вызов `getDeclaredField("…")` — это зависимость от API рефлексии, а не от целевого класса: `jdeps --jdk-internals` из JDK 17 ничего не сообщает о таком коде. Кроме того, `java.util` — экспортируемый пакет, поэтому даже прямое использование его public-классов не является внутренним API; сбой вызван глубокой рефлексией для его не-public членов. Трассировка стека исключения указывает на вызывающий код.[^jdeps-description][^jdeps-internals][^setaccessible]
- (b) ❌ По умолчанию он анализирует все классы, заданные в class path и входных файлах, и именно так его запускают для JAR приложения.[^jdeps-internals]
- (c) ❌ `jdeps` — инструмент статического анализа, он не запускает приложение; `--illegal-access` — опция лаунчера, устаревшая начиная с JDK 17.[^jdeps-description][^java-obsolete]
- (d) ❌ В сообщении сказано, что `java.base` не открывает пакет для class path, а это о глубокой рефлексии, а не о пакете, разделённом между модулями.[^setaccessible][^module-resolution]

</details>

## `add-opens-in-manifest` Менять можно только JAR

Сервис запускается скриптом команды платформы как `java -jar ledger.jar`, и вы можете менять только то, как собирается `ledger.jar`. Библиотеке внутри него нужно, чтобы `java.base/java.lang` был открыт для class path. Что сработает?

- (a) Добавить `Add-Opens: java.base/java.lang` в манифест `ledger.jar`
- (b) Добавить `Add-Opens: java.base/java.lang` в манифест собственного JAR библиотеки, который `ledger.jar` перечисляет в своём атрибуте `Class-Path`
- (c) Добавить `opens java.lang;` в `module-info.java`, скомпилированный в `ledger.jar`
- (d) Добавить `--add-opens java.base/java.lang=ALL-UNNAMED` в атрибут `Main-Class` манифеста

<details>
<summary>Ответ</summary>

- (a) ✅ `Add-Opens` в главной секции манифеста означает то же, что `--add-opens <module>/<package>=ALL-UNNAMED`, и читается из главного исполняемого JAR, переданного `java -jar`.[^jep261-manifest]
- (b) ❌ Эти атрибуты интерпретируются только в главном исполняемом JAR приложения, а не в других JAR.[^jep261-manifest]
- (c) ❌ Директива `opens` для пакета, который объявляет другой модуль, не действует на этот другой модуль, поэтому она не может открыть `java.lang` модуля `java.base`.[^jls-7-7-2]
- (d) ❌ `Main-Class` называет класс с методом `main`, который запускает приложение; опции лаунчера он не принимает.[^java-synopsis]

</details>

## `serializer-needs-opens` JSON-библиотека в модульном сервисе

Модульный сервис, модуль `com.bank.app`, использует JSON-библиотеку, модуль `com.acme.json`, которая читает private-поля через рефлексию. Сериализация платежа падает с:

```text
java.lang.reflect.InaccessibleObjectException: Unable to make field private final long com.bank.app.Main$Payment.amountCents accessible: module com.bank.app does not "opens com.bank.app" to module com.acme.json
```

Какое изменение `module-info.java` модуля `com.bank.app` даёт нужный доступ с наименьшей открытостью?

- (a) `opens com.bank.app to com.acme.json;`
- (b) `exports com.bank.app;`
- (c) Объявить его как `open module com.bank.app`
- (d) Никакое: вместо этого сделать поле `public` и оставить `module-info.java` как есть

<details>
<summary>Ответ</summary>

- (a) ✅ Квалифицированный `opens` даёт глубокую рефлексию для пакета только названному модулю и никому не даёт доступа при компиляции. С ним сериализатор работает.[^jls-7-7-2][^setaccessible]
- (b) ❌ `exports` даёт другим модулям рефлексивный доступ только к public- и protected-членам, поэтому `setAccessible` для private-поля по-прежнему не проходит, а ещё public-типы пакета становятся частью API модуля для всех.[^jls-7-7-2][^setaccessible]
- (c) ❌ Это работает, но открытый модуль даёт глубокую рефлексию для всех своих пакетов каждому модулю: гораздо больше, чем нужно.[^jls-7-7]
- (d) ❌ Для public-члена `setAccessible` требует, чтобы класс был public, а его пакет экспортирован модулю вызывающего кода, поэтому без изменения модуля это по-прежнему не работает (JDK 17, когда `Payment` и поле сделаны public: `does not "exports com.bank.app"`), а поле больше не будет инкапсулировано.[^setaccessible]

</details>

## `split-package-startup` Сбой при старте в module path

Чтобы попробовать систему модулей, команда переносит все JAR из class path в module path. Сервис больше не запускается:

```text
Error occurred during initialization of boot layer
java.lang.module.ResolutionException: Module acme.strings contains package com.acme.util, module acme.numbers exports package com.acme.util to acme.strings
```

У `acme-strings-1.0.jar` и `acme-numbers-2.3.jar` нет `module-info.class`. В чём причина и что это исправит?

- (a) Оба JAR содержат пакет `com.acme.util`, то есть разделённый пакет, который разрешение модулей отвергает; держать их в class path или использовать версии библиотек, где каждый пакет находится в одном JAR
- (b) Два модуля зависят друг от друга циклически; добавить `requires transitive` между ними
- (c) У автоматических модулей нет имён; добавить атрибуты `Automatic-Module-Name` в оба JAR, и ошибка исчезнет
- (d) `acme.numbers` не открывает `com.acme.util`; запускать с `--add-opens acme.numbers/com.acme.util=ALL-UNNAMED`

<details>
<summary>Ответ</summary>

- (a) ✅ Разрешение завершается ошибкой, когда модуль, содержащий пакет `p`, читает другой модуль, который экспортирует ему `p`, а автоматические модули читают все остальные модули. (Какой из двух модулей сообщение назовёт первым, может отличаться.) В class path эти два JAR работают вместе, потому что в class path такой проверки нет.[^module-resolution][^classpath-order]
- (b) ❌ Сообщение говорит об одном пакете в двух модулях, а не о циклической зависимости. К тому же у JAR нет `module-info.class`, поэтому нет объявления модуля, в которое можно было бы добавить директивы `requires`.[^module-resolution][^module-finder]
- (c) ❌ Автоматические модули получают имена, выведенные из имён файлов (`acme.strings`, `acme.numbers`, как в сообщении). Переименование не меняет пакеты, которые в них содержатся.[^module-finder]
- (d) ❌ Открытие пакета даёт глубокую рефлексию; оно не решает проблему двух модулей с одним и тем же пакетом.[^jls-7-7-2][^module-resolution]

</details>

## `design-library-surface` Что открывает ваша библиотека?

Интервьюер спрашивает: «Ваша команда публикует клиентскую платёжную библиотеку, которой пользуются двадцать сервисов. Как вы решаете, что делать `public`, и стали бы вы добавлять `module-info.java`?» Ответьте, затем сверьтесь с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** всё публичное — это обязательство: когда скомпилированный код других сервисов его вызывает, уменьшение доступа позже может сломать их двоичные файлы ошибками связывания вроде `IllegalAccessError`. Поэтому я начинаю с закрытого: классы package-private, а члены private, пока они не понадобятся вызывающему коду вне пакета, небольшой публичный API (интерфейсы и типы-значения) в нескольких пакетах, а вспомогательные классы package-private. Вынос вспомогательных классов в подпакет `internal` заставил бы сделать их public, а без модулей это лишь соглашение об именовании. С `module-info.java` я экспортирую только пакеты API, использую квалифицированный экспорт для наших собственных дружественных модулей и открываю пакеты только тем фреймворкам, которым нужна рефлексия. Если библиотека пока не может стать модульной, я по крайней мере задаю `Automatic-Module-Name`, чтобы имя её модуля не зависело от имени JAR-файла.[^jls-13-4-7][^tut-access][^jls-7-1][^jls-7-7][^jls-7-7-2][^module-finder]

В вашем ответе было:

- [i1] Публичный API — обязательство; уменьшение доступа позже ломает скомпилированный вызывающий код
- [i2] Начинать с самого строгого доступа; классы реализации package-private
- [i3] Подпакеты не дают доступа, поэтому пакеты `internal` без модулей — лишь соглашение
- [i4] С модулями: экспортировать только пакеты API, квалифицированный экспорт для дружественных модулей
- [i5] Открывать пакеты точечно фреймворкам, которым нужна рефлексия
- [i6] `Automatic-Module-Name` как первый шаг для немодульной библиотеки

</details>

[^jls-6-6]: [Java Language Specification, Java SE 21, §6.6 Access Control](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.6)
[^jls-6-6-1]: [Java Language Specification, Java SE 21, §6.6.1 Determining Accessibility](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.6.1)
[^jls-7-1]: [Java Language Specification, Java SE 21, §7.1 Package Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.1)
[^jls-7-5]: [Java Language Specification, Java SE 21, §7.5 Import Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.5)
[^jls-7-5-1]: [Java Language Specification, Java SE 21, §7.5.1 Single-Type-Import Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.5.1)
[^jls-7-6]: [Java Language Specification, Java SE 21, §7.6 Top Level Class and Interface Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.6)
[^jls-7-7]: [Java Language Specification, Java SE 21, §7.7 Module Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.7)
[^jls-7-7-2]: [Java Language Specification, Java SE 21, §7.7.2 Exported and Opened Packages](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.7.2)
[^jls-7-7-5]: [Java Language Specification, Java SE 21, §7.7.5 Unnamed Modules](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.7.5)
[^jls-4-12-4]: [Java Language Specification, Java SE 21, §4.12.4 `final` Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4)
[^jls-13-4-7]: [Java Language Specification, Java SE 21, §13.4.7 Access to Members and Constructors](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.7)
[^jvms-5-4-4]: [JVM Specification, Java SE 21, §5.4.4 Access Control](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.4.4)
[^tut-access]: [The Java Tutorials: Controlling Access to Members of a Class](https://docs.oracle.com/javase/tutorial/java/javaOO/accesscontrol.html)
[^tut-object]: [The Java Tutorials: What Is an Object? (data encapsulation)](https://docs.oracle.com/javase/tutorial/java/concepts/object.html)
[^javac-arrangement]: [JDK 21 Tool Specifications: javac, Arrangement of Source Code](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#arrangement-of-source-code)
[^javac-d]: [JDK 21 Tool Specifications: javac, `-d` option](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-d)
[^java-synopsis]: [JDK 21 Tool Specifications: java, Synopsis and Description](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#synopsis)
[^java-cp]: [JDK 21 Tool Specifications: java, Standard Options (`--class-path`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#standard-options-for-java)
[^java-add-opens]: [JDK 21 Tool Specifications: java, Extra Options (`--add-opens`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#extra-options-for-java)
[^java-obsolete]: [JDK 21 Tool Specifications: java, Obsolete Java Options (`--illegal-access`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#obsolete-java-options)
[^jdeps-description]: [JDK 21 Tool Specifications: jdeps, Description](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jdeps.html#description)
[^jdeps-internals]: [JDK 21 Tool Specifications: jdeps, Possible Options (`--jdk-internals`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jdeps.html#possible-options)
[^setaccessible]: [AccessibleObject.setAccessible(boolean) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/AccessibleObject.html#setAccessible(boolean))
[^illegal-access-error]: [IllegalAccessError (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/IllegalAccessError.html)
[^illegal-access-exception]: [IllegalAccessException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/IllegalAccessException.html)
[^module-resolution]: [java.lang.module (Java SE 21 API): Resolution](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/module/package-summary.html#resolution)
[^module-finder]: [ModuleFinder.of (Java SE 21 API): automatic modules](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/module/ModuleFinder.html#of(java.nio.file.Path...))
[^classpath-order]: [Setting the Class Path (JDK 8), Specification Order](https://docs.oracle.com/javase/8/docs/technotes/tools/windows/classpath.html)
[^jep181]: [JEP 181: Nest-Based Access Control (JDK 11)](https://openjdk.org/jeps/181)
[^jep261-break]: [JEP 261: Module System, Breaking encapsulation (`--add-exports`, `--add-opens`)](https://openjdk.org/jeps/261)
[^jep261-manifest]: [JEP 261: Module System, Packaging: JAR-file manifest attributes `Add-Exports` and `Add-Opens`](https://openjdk.org/jeps/261)
[^jep261-compat]: [JEP 261: Module System, Risks and Assumptions (compatibility changes)](https://openjdk.org/jeps/261)
[^jep403]: [JEP 403: Strongly Encapsulate JDK Internals (JDK 17)](https://openjdk.org/jeps/403)
[^maven-layout]: [Apache Maven: Introduction to the Standard Directory Layout](https://maven.apache.org/guides/introduction/introduction-to-the-standard-directory-layout.html)
[^junit-test-classes]: [JUnit User Guide: Test Classes and Methods (class and method visibility)](https://docs.junit.org/current/writing-tests/test-classes-and-methods.html)
