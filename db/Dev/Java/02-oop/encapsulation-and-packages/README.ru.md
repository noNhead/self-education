---
id: java.oop.encapsulation-and-packages
lang: ru
title: "Инкапсуляция, пакеты и модификаторы доступа"
outcomes:
  junior:
    - "Объяснять, что защищает инкапсуляция, и сохранять правила класса (инварианты) с помощью private-полей и методов с проверками"
    - "Выбирать модификатор доступа для класса или члена класса из четырёх уровней доступа"
    - "Раскладывать код по пакетам, компилировать и запускать его, использовать импорт и статический импорт"
  middle:
    - "Использовать package-private классы и члены, чтобы скрывать детали реализации, и тестировать их из того же пакета"
    - "Объяснять, как работает доступ private для вложенных классов и почему изменение доступа может сломать скомпилированный код с IllegalAccessError"
    - "Читать и писать module-info.java с requires, exports и opens и предсказывать, к чему получит доступ код вне модуля"
  senior:
    - "Диагностировать InaccessibleObjectException и IllegalAccessError, вызванные строгой инкапсуляцией, и выбирать между обновлением, --add-opens и opens"
    - "Диагностировать разделённые пакеты (split packages) в module path"
    - "Проектировать публичную поверхность библиотеки или модуля сервиса и обосновывать компромиссы"
translation_of: README.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-27
  checked_by: [verify-content]
---

# Инкапсуляция, пакеты и модификаторы доступа

> **Почему это важно:** модификаторы доступа решают, какой код может нарушить правила объекта, например «баланс никогда не становится отрицательным». Junior-разработчик использует их в каждом своём классе и должен знать четыре уровня доступа назубок. Middle-разработчик с помощью пакетов скрывает детали реализации и разбирает `IllegalAccessError`, который появляется после несогласованного обновления библиотеки. Senior-инженер встречает систему модулей в продакшене как `InaccessibleObjectException` после обновления JDK и решает, что библиотека или сервис будут открывать наружу на годы вперёд.

## TL;DR

- **Инкапсуляция** (encapsulation) — это сокрытие состояния объекта: другой код может изменить его только через методы объекта, поэтому объект может отклонить изменения, нарушающие его правила.[^tut-object]
- В Java четыре уровня доступа: `private` (класс верхнего уровня), доступ на уровне пакета (без модификатора: пакет), `protected` (пакет плюс подклассы) и `public` (все).[^jls-6-6-1][^tut-access]
- Пакет — это пространство имён, и `javac` ожидает, что его исходные файлы лежат в каталогах, повторяющих имя пакета; `import` только позволяет использовать короткое имя, а подпакеты не получают особого доступа к родительскому пакету.[^jls-7-1][^jls-7-5][^javac-arrangement]
- JVM проверяет доступ ещё раз при связывании кода, поэтому библиотека, сделавшая член класса менее доступным, может сломать уже скомпилированный вызывающий этот член код с `IllegalAccessError`.[^jvms-5-4-4][^jls-13-4-7]
- **Модуль** (`module-info.java`) добавляет границу над пакетами: `public`-типы доступны из других модулей только в **экспортируемых** пакетах, а глубокая рефлексия — только в **открытых**.[^jls-7-7][^jls-7-7-2]
- Начиная с JDK 17 внутренности JDK, кроме критически важных API вроде `sun.misc.Unsafe`, строго инкапсулированы, а `--illegal-access` больше не работает; рефлексия в них завершается `InaccessibleObjectException`, если пакет не открыт, например с помощью `--add-opens`.[^jep403][^setaccessible]

## Junior: как скрыть состояние и выбрать доступ

### Инкапсуляция защищает правила объекта

The Java Tutorials дают такое определение: сокрытие внутреннего состояния и требование, чтобы всё взаимодействие шло через методы объекта, называется **инкапсуляцией данных** (data encapsulation).[^tut-object] Поскольку каждое изменение проходит через метод, объект сохраняет контроль: велосипед из учебника, у которого шесть передач, может отклонить передачу меньше 1 или больше 6.[^tut-object]

В этом уроке правило, которое должно выполняться для каждого объекта класса в любой момент, называется **инвариантом** (invariant). Для банковского счёта без овердрафта это «баланс никогда не бывает отрицательным». Поле объявлено `private`, поэтому после конструктора другой код может изменить его только через `withdraw`, который сначала проверяет правило:

```java title="Bank.java"
class Account {
    private long balanceCents;

    Account(long openingCents) {
        if (openingCents < 0) {
            throw new IllegalArgumentException("opening balance is negative");
        }
        balanceCents = openingCents;
    }

    void withdraw(long cents) {
        if (cents <= 0) {
            throw new IllegalArgumentException("amount must be positive");
        }
        if (cents > balanceCents) {
            throw new IllegalStateException("insufficient funds");
        }
        balanceCents -= cents;
    }

    long balanceCents() {
        return balanceCents;
    }
}

public class Bank {
    public static void main(String[] args) {
        Account account = new Account(10_000);
        account.withdraw(2_500);
        try {
            account.withdraw(9_000);
        } catch (IllegalStateException e) {
            System.out.println("rejected: " + e.getMessage());
        }
        System.out.println(account.balanceCents());
    }
}
```

Вывод на JDK 17:

```text
rejected: insufficient funds
7500
```

Если бы `Bank.main` попытался выполнить `account.balanceCents = -500;`, программа не скомпилировалась бы. Член класса с `private` можно использовать только внутри тела класса верхнего уровня, в котором он объявлен,[^jls-6-6-1] и `javac` из JDK 17 сообщает:

```text
Bank.java:35: error: balanceCents has private access in Account
        account.balanceCents = -500;
               ^
1 error
```

В этом смысл инкапсуляции: другие классы не могут обойти проверку в `withdraw`, поэтому каждый `Account` в программе сохраняет свой инвариант, а чтобы найти все места, где меняется баланс, достаточно прочитать один класс.

### Четыре уровня доступа

Модификатор доступа (access modifier) у члена класса (поля, метода, конструктора, вложенного класса) решает, какой код может его использовать.[^jls-6-6-1] Отсутствие модификатора не означает ни «public», ни «private»: оно даёт **доступ на уровне пакета** (package access), который часто называют *package-private*.[^jls-6-6-1][^tut-access]

| Модификатор | Тот же класс | Тот же пакет | Подкласс в другом пакете | Любой другой код |
|----------|:----------:|:------------:|:---------------------------:|:--------------:|
| `public` | ✅ | ✅ | ✅ | ✅ |
| `protected` | ✅ | ✅ | ✅ (см. примечание) | ❌ |
| нет (доступ на уровне пакета) | ✅ | ✅ | ❌ | ❌ |
| `private` | ✅ | ❌ | ❌ | ❌ |

Это таблица из The Java Tutorials со столбцами *Class*, *Package*, *Subclass* (объявленный вне пакета) и *World*.[^tut-access] Три детали из спецификации языка Java (JLS) делают её точной:

- **`private` означает класс верхнего уровня, а не один объект.** Доступ разрешён внутри тела класса верхнего уровня, который содержит объявление, поэтому один объект может читать private-поле другого объекта того же класса, а вложенные классы разделяют private-члены со своим объемлющим классом (см. часть Middle).[^jls-6-6-1]
- **`protected` включает весь пакет.** Вне пакета подкласс может обращаться к `protected`-полю или методу экземпляра только через ссылки своего типа или его подтипа; подробности относятся к теме о наследовании.[^jls-6-6-1][^jls-6-6-2]
- **Доступ на уровне пакета не наследуется за пределы пакета.** Подкласс в другом пакете не наследует метод с доступом на уровне пакета и не может вызвать его через `super`.[^jls-6-6-1]

У классов и интерфейсов верхнего уровня только два варианта: `public` или доступ на уровне пакета. `javac` отвергает для них `private` или `protected` с сообщением «modifier private not allowed here».[^jls-7-6] Из правил следуют некоторые значения по умолчанию:

- члены интерфейса без модификатора неявно `public`; поля интерфейса всегда неявно `public static final`, а метод интерфейса может быть объявлен `private`;[^jls-6-6-1][^jls-9-3][^jls-9-4]
- конструктор по умолчанию, который добавляет компилятор, имеет тот же доступ, что и его класс, или доступ на уровне пакета, если у класса нет модификатора.[^jls-8-8-9]

The Java Tutorials дают два практических правила: используйте самый строгий уровень доступа, который имеет смысл, то есть `private`, если нет веской причины поступить иначе; и избегайте `public`-полей, кроме констант, потому что они привязывают вас к одной реализации.[^tut-access]

### Пакеты и импорт

**Пакет** (package) объединяет классы и интерфейсы и даёт им собственное пространство имён, поэтому `com.bank.payments.Payment` и `com.shop.Payment` — разные классы.[^jls-7] Объявление пакета в начале исходного файла называет его пакет; файл без такого объявления находится в **безымянном пакете** (unnamed package), который, по словам JLS, существует в основном для небольших или временных программ и для самого начала разработки.[^jls-7-3][^jls-7-4-2] Типы из безымянного пакета нельзя импортировать.[^jls-7-5-1]

По соглашению имена пакетов начинаются с перевёрнутого интернет-домена вашей организации (`com.example.payments` для `example.com`), а имена, начинающиеся с `java`, зарезервированы для платформы Java SE.[^jls-6-1]

**Объявление импорта** (import declaration) позволяет обращаться к классу из другого пакета по простому имени вместо полного имени (fully qualified name).[^jls-7-5]

<!-- snippet -->
```java
import java.util.List;   // single-type import: one class
import java.time.*;      // import on demand: every accessible type of java.time, as needed
```

Три факта об импорте часто становятся неожиданностью:

- Импорт — это сокращение только для имён и только в том файле, где он записан. Он не даёт доступа: импорт недоступного класса — ошибка компиляции.[^jls-7-5][^jls-7-5-1]
- Каждый файл неявно импортирует `java.lang`, поэтому `String` и `Math` не нужно импортировать.[^jls-7-3]
- Два импорта одного типа (single-type import) с одинаковым простым именем, например `java.util.Date` и `java.sql.Date`, — ошибка компиляции; для одного из них используйте полное имя.[^jls-7-5-1]

### Структура каталогов и class path

`javac` ожидает, что каталоги исходных файлов повторяют пакеты: пакет `com.bank.payments` — это каталог `com/bank/payments` (`com\bank\payments` в Windows), а класс `PaymentService` в нём — файл `PaymentService.java`.[^javac-arrangement] С `javac` класс верхнего уровня с `public` должен находиться в файле с его именем; иначе `javac` из JDK 17 сообщает `class Account is public, should be declared in a file named Account.java`. JLS разрешает компилятору, работающему с файлами, требовать соблюдения этого правила.[^jls-7-6]

Вот небольшой проект. `PaymentService` объявлен `public`, а у `FeeCalculator` нет модификатора, поэтому использовать его может только код из `com.bank.payments`:

<!-- snippet -->
```java title="src/com/bank/payments/FeeCalculator.java"
package com.bank.payments;

class FeeCalculator {
    long feeCents(long amountCents) {
        return Math.max(30, amountCents / 100);
    }
}
```

<!-- snippet -->
```java title="src/com/bank/payments/PaymentService.java"
package com.bank.payments;

public class PaymentService {
    private final FeeCalculator fees = new FeeCalculator();

    public long totalCents(long amountCents) {
        return amountCents + fees.feeCents(amountCents);
    }
}
```

<!-- snippet -->
```java title="src/com/bank/app/Main.java"
package com.bank.app;

import com.bank.payments.PaymentService;

public class Main {
    public static void main(String[] args) {
        PaymentService payments = new PaymentService();
        System.out.println(payments.totalCents(50_000));
    }
}
```

`javac -d out` записывает каждый class-файл в подкаталог `out`, соответствующий его пакету.[^javac-d] Чтобы запустить программу, укажите в class path **корень** этого дерева и назовите главный класс его полным именем:[^java-cp]

<!-- snippet -->
```bash
javac -d out src/com/bank/payments/*.java src/com/bank/app/Main.java
find out -type f | sort
java -cp out com.bank.app.Main
```

Вывод на JDK 17:

```text
out/com/bank/app/Main.class
out/com/bank/payments/FeeCalculator.class
out/com/bank/payments/PaymentService.class
50500
```

Две ошибки с такой структурой, которые вы увидите в первую же неделю:

- `java -cp out/com/bank/app Main` завершается `NoClassDefFoundError: com/bank/app/Main (wrong name: Main)`: файл найден, но класс в нём называется `com.bank.app.Main`, поэтому class path должен указывать на корень, `out`.
- Использование `FeeCalculator` из `com.bank.app` не компилируется: `FeeCalculator is not public in com.bank.payments; cannot be accessed from outside package`.[^jls-6-6-1]

### Статический импорт

**Статический импорт** (static import) делает статические члены класса (поля, методы, вложенные типы) доступными по простым именам: один член — через `import static java.lang.Math.max;`, все — через `import static java.lang.Math.*;`.[^jls-7-5-3][^jls-7-5-4]

```java title="Retry.java"
import static java.lang.Math.max;
import static java.util.concurrent.TimeUnit.SECONDS;

import java.util.List;

public class Retry {
    public static void main(String[] args) {
        List<Long> delaysMs = List.of(SECONDS.toMillis(2), 50L);
        for (long delay : delaysMs) {
            System.out.println(max(100, delay));
        }
    }
}
```

Вывод на JDK 17:

```text
2000
100
```

Руководство Oracle по статическому импорту рекомендует использовать его «очень умеренно» (very sparingly): когда нужен частый доступ к статическим членам одного или двух классов. При злоупотреблении непонятно, из какого класса взят член, а импорт всех членов класса особенно вредит читаемости.[^static-import] В собственных примерах JUnit статически импортируются отдельные методы проверок, например `assertEquals`.[^junit-test-classes]

### Геттеры, сеттеры и поведение

`private`-поле с публичным сеттером, который присваивает любое переданное значение, ничего не защищает: любой код по-прежнему может записать в него любое значение. Защиту дают методы, которые проверяют правила, когда меняют состояние, как `withdraw` выше или метод смены передачи из учебника, отклоняющий недопустимую передачу,[^tut-object] а не `setBalanceCents`.

Принцип «Tell, Don't Ask» Мартина Фаулера говорит о том же: вместо того чтобы спрашивать у объекта данные и действовать на их основе, скажите объекту, что сделать, и перенесите поведение в объект, у которого есть данные.[^fowler-tda] Объекты, которые представляют собой «немногим больше, чем набор геттеров и сеттеров», а логика находится в другом месте, он называет **анемичной моделью предметной области** (anemic domain model) и утверждает, что это процедурный дизайн.[^fowler-anemic]

Геттер может и выпустить состояние наружу. Если вернуть внутренний изменяемый список, вызывающий код сможет менять его за спиной объекта; `Collections.unmodifiableList` вместо этого возвращает представление только для чтения, методы изменения которого бросают `UnsupportedOperationException`:[^unmodifiable-list]

```java title="Statement.java"
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class Statement {
    private final List<String> entries = new ArrayList<>();

    void record(String entry) {
        entries.add(entry);
    }

    List<String> entriesLeaky() {
        return entries;
    }

    List<String> entries() {
        return Collections.unmodifiableList(entries);
    }

    public static void main(String[] args) {
        Statement statement = new Statement();
        statement.record("deposit 100.00");
        statement.entriesLeaky().add("deposit 1000000.00");
        System.out.println(statement.entries().size());
        try {
            statement.entries().add("deposit 5.00");
        } catch (UnsupportedOperationException e) {
            System.out.println("read-only view");
        }
    }
}
```

Вывод на JDK 17:

```text
2
read-only view
```

Поддельная запись попала внутрь через «дырявый» геттер. Представление по-прежнему «читает насквозь» (read through) внутренний список, поэтому последующие изменения, сделанные самим `Statement`, в нём видны.[^unmodifiable-list] Копии и полностью неизменяемые объекты разбираются в уроке [Неизменяемые объекты](../immutability/).

## Middle: пакеты как инструмент проектирования и как проверяется доступ

### Package-private как инструмент проектирования

Контроль доступа существует, говоря словами JLS, чтобы пользователи пакета или класса не зависели от ненужных деталей его реализации.[^jls-6-6] Единица такого сокрытия — пакет: пакет открывает несколько `public`-типов, а вспомогательные классы держит на уровне доступа пакета. В собственном примере JLS класс с доступом на уровне пакета `PointVec` «не public и не входит в публичный интерфейс пакета», а класс `Point` с `public` входит.[^jls-6-6-1]

В проекте выше `FeeCalculator` можно переименовать, разделить или переписать, не сломав никакой код вне `com.bank.payments`, потому что такой код не может на него сослаться.[^jls-6-6-1] Если сделать его `public` «на всякий случай», он станет частью публичного интерфейса пакета, которым могут начать пользоваться другие команды.[^jls-6-6-1]

Два правила определяют, как раскладывать пакеты:

- **Подпакеты — не вложенные области видимости.** Иерархическое именование пакетов не имеет значения для доступа: у кода в `oliver.twist` нет лучшего доступа к `oliver`, чем у кода в любом другом пакете.[^jls-7-1] Поэтому перенос вспомогательных классов в `com.bank.payments.internal` вынуждает сделать их `public`, и тогда их может использовать кто угодно. Без модулей имя вроде `internal` — всего лишь соглашение.
- **Один пакет может занимать несколько каталогов.** `javac` принимает несколько каталогов исходников, каждый из которых устроен по пакетам.[^javac-arrangement] Так тесты добираются до package-private кода: Maven хранит тесты в `src/test/java` рядом с `src/main/java`,[^maven-layout] а тестовый класс, объявленный в том же пакете, может использовать package-private члены. Руководство пользователя JUnit рекомендует не писать `public` у тестовых классов и методов, если нет технической причины, и запрещает только `private`.[^junit-test-classes]

### `private` и вложенные классы: nestmates

Поскольку доступ `private` предоставляется всему телу класса верхнего уровня,[^jls-6-6-1] метод `greaterThan` ниже читает `other.cents` другого объекта `Money`, и вложенный `Formatter` тоже читает `cents`. Конструктор объявлен `private`, поэтому код вне `Money` может создать объект только через фабричный метод:

```java title="Money.java"
public class Money {
    private final long cents;

    private Money(long cents) {
        this.cents = cents;
    }

    static Money ofCents(long cents) {
        return new Money(cents);
    }

    boolean greaterThan(Money other) {
        return cents > other.cents;
    }

    static class Formatter {
        String format(Money m) {
            return m.cents / 100 + "." + String.format("%02d", m.cents % 100);
        }
    }

    public static void main(String[] args) {
        Money a = Money.ofCents(1_050);
        Money b = Money.ofCents(999);
        System.out.println(a.greaterThan(b));
        System.out.println(new Formatter().format(a));
    }
}
```

Вывод на JDK 17:

```text
true
10.50
```

`Money` и `Money$Formatter` — два class-файла, и всё же JVM позволяет одному читать private-поле другого. Начиная с Java 11 `javac` компилирует класс верхнего уровня и его вложенные классы в одно **гнездо** (nest): хозяин гнезда перечисляет его членов в атрибуте `NestMembers`, каждый член называет своего хозяина в `NestHost`, а JVM разрешает private-доступ между классами одного гнезда.[^jep181][^jvms-5-4-4] `javap -v` показывает эти атрибуты:

<!-- snippet -->
```bash
javap -v Money | grep -A1 NestMembers:
javap -v 'Money$Formatter' | grep NestHost:
```

Вывод на JDK 17:

```text
NestMembers:
  Money$Formatter
NestHost: class Money
```

До появления гнёзд компиляторы расширяли доступ к private-членам до уровня пакета, генерируя package-private методы-мосты (bridge methods), которые, по словам JEP 181, подрывают инкапсуляцию.[^jep181] Такой метод можно увидеть и сейчас, если скомпилировать тот же файл для Java 10: с `javac --release 10` команда `javap -p Money` показывает дополнительный метод `static long access$000(Money)` с доступом на уровне пакета; при компиляции для 17 такого метода в `Money` нет.

### JVM проверяет доступ ещё раз во время выполнения

JLS описывает доступность как статическое свойство, которое определяется во время компиляции по типам и модификаторам.[^jls-6-6] JVM проверяет её второй раз: когда она разрешает ссылку на класс, поле или метод, она применяет контроль доступа и, если цель недоступна, бросает `IllegalAccessError`.[^jvms-5-4-4] Две проверки расходятся, когда классы были скомпилированы против разных версий друг друга.

JLS предупреждает, что изменение члена класса так, чтобы он разрешал меньший доступ, «может нарушить совместимость с ранее скомпилированными двоичными файлами, вызвав ошибку связывания», и поэтому не рекомендуется для широко распространяемых классов.[^jls-13-4-7] Здесь библиотека делает свой метод `private`, и перекомпилируется только библиотека:

```java title="FeeTable.java (version 1)"
public class FeeTable {
    public static long feeCents(long amountCents) {
        return amountCents / 100;
    }
}
```

```java title="Checkout.java"
public class Checkout {
    public static void main(String[] args) {
        System.out.println(FeeTable.feeCents(50_000));
    }
}
```

<!-- snippet -->
```bash
javac -d out FeeTable.java Checkout.java
java -cp out Checkout          # prints 500
# version 2: "public static long feeCents" becomes "private static long feeCents"
javac -d out FeeTable.java     # only the library is recompiled
java -cp out Checkout
```

Вывод последней команды на JDK 17:

```text
Exception in thread "main" java.lang.IllegalAccessError: class Checkout tried to access private method 'long FeeTable.feeCents(long)' (Checkout and FeeTable are in unnamed module of loader 'app')
	at Checkout.main(Checkout.java:3)
```

В документации API `IllegalAccessError` сказано, что обычно эту ошибку ловит компилятор и что во время выполнения она может возникнуть, только если определение класса изменилось несовместимым образом.[^illegal-access-error] В сервисе это ситуация после обновления зависимости, когда другая библиотека в class path была скомпилирована против старой версии: всё скомпилировалось, а ошибка появляется только тогда, когда выполняется эта строка. Перекомпиляция `Checkout` против версии 2 превращает её в ошибку компиляции.

У проверки во время выполнения есть ещё одна тонкость. Для JVM **пакет времени выполнения** (run-time package) — это имя пакета *плюс* загрузчик классов, определивший класс.[^jvms-5-3] Доступ на уровне пакета требует одного и того же пакета времени выполнения,[^jvms-5-4-4] поэтому два класса с одинаковым именем пакета, загруженные разными загрузчиками классов, не могут использовать члены друг друга с доступом на уровне пакета.

Два связанных правила относятся к теме о наследовании: переопределяющий метод должен давать не меньший доступ, чем метод, который он переопределяет,[^jls-8-4-8-3] а доступ `protected` из другого пакета ограничен кодом, отвечающим за реализацию объекта.[^jls-6-6-2]

### Модули: граница над пакетами

Одними пакетами нельзя выразить «public для моих других пакетов, скрыто от всех остальных»: `public`-тип доступен из любого пакета, а подпакеты не получают особого доступа.[^jls-7-1][^jls-6-6-1] В Java 9 появились **модули**, и пакет, который его модуль не экспортирует, может использовать только код внутри модуля (JEP 261).[^jep261][^jls-7] Модуль — это именованный набор пакетов, объявленный в `module-info.java`, с такими директивами:[^jls-7-7][^jls-7-7-1][^jls-7-7-2]

| Директива | Действие |
|-----------|--------|
| `requires m;` | этот модуль зависит от модуля `m` и читает его |
| `requires transitive m;` | модули, которым нужен этот модуль, тоже читают `m` |
| `requires static m;` | нужен при компиляции, необязателен во время выполнения |
| `exports p;` | другие модули могут использовать `public`- и `protected`-типы пакета `p` и их `public`- и `protected`-члены при компиляции и во время выполнения |
| `exports p to m;` | то же самое, но только для модуля `m` (квалифицированный экспорт) |
| `opens p;` | другие модули получают **глубокую рефлексию** (deep reflection) для всех типов и членов `p`, включая `private`, только во время выполнения |
| `open module …` | каждый пакет открыт для глубокой рефлексии |
| `uses` / `provides … with` | потреблять и предоставлять сервисы через `java.util.ServiceLoader` |

Каждый модуль, кроме самого `java.base`, зависит от `java.base`, неявно, если его объявление этого не указывает.[^jls-7-7-1] Следствие, на которое указывает JEP 261: `public` больше не гарантирует, что элемент доступен везде; это зависит ещё и от того, экспортирован или открыт его пакет и читает ли модуль код, который пытается его использовать.[^jep261-compat]

Диаграмма показывает, до чего в модуле `com.bank.payments` может дотянуться код модуля `com.bank.app`, которому нужен `com.bank.payments`: до публичных типов экспортируемого пакета и ни до чего в пакете, который не экспортируется.[^jls-7-7][^jls-7-7-2]

```mermaid
flowchart LR
  app["модуль com.bank.app"] -->|"requires"| mod
  subgraph mod["модуль com.bank.payments"]
    api["com.bank.payments: экспортируется"]
    internal["com.bank.payments.internal: не экспортируется"]
  end
  app -->|"public-типы: компиляция и запуск"| api
  app -.->|"нет доступа, даже к public-типам"| internal
```

Вот этот проект, где `FeeRules` теперь `public`-класс во внутреннем пакете:

<!-- snippet -->
```java title="src/com.bank.payments/module-info.java"
module com.bank.payments {
    exports com.bank.payments;
}
```

<!-- snippet -->
```java title="src/com.bank.app/module-info.java"
module com.bank.app {
    requires com.bank.payments;
}
```

Если `com.bank.app` импортирует `com.bank.payments.internal.FeeRules`, компиляция командой `javac -d out --module-source-path src -m com.bank.app,com.bank.payments` на JDK 17 завершается ошибкой:

```text
src\com.bank.app\com\bank\app\Main.java:3: error: package com.bank.payments.internal is not visible
import com.bank.payments.internal.FeeRules;
                        ^
  (package com.bank.payments.internal is declared in module com.bank.payments, which does not export it)
1 error
```

Те же исходные файлы, скомпилированные в class path без файлов `module-info.java`, компилируются и запускаются, потому что `FeeRules` объявлен `public`. `java --module-path out --describe-module com.bank.payments` печатает директивы модуля, в том числе `exports com.bank.payments` и `contains com.bank.payments.internal` для скрытого пакета.[^java-describe-module]

Код из class path относится к **безымянному модулю** (unnamed module), который читает все модули, а все свои пакеты экспортирует и открывает.[^jls-7-7-5][^module-class] JAR без `module-info.class`, помещённый в module path, становится **автоматическим модулем** (automatic module), имя которого задаётся атрибутом манифеста `Automatic-Module-Name`, а если его нет, выводится из имени файла: `foo-bar-1.2.3-SNAPSHOT.jar` становится `foo.bar`.[^module-finder]

В Java 25 появилось `import module M;`, которое импортирует все пакеты, экспортируемые модулем `M`, в любом исходном файле, модульном или нет (JEP 511).[^jep511]

## Senior: строгая инкапсуляция в продакшене

### Что изменилось в JDK 9, 16 и 17

Собственный код JDK разделён на модули. JEP 403 перечисляет, что считается внутренним: весь `sun.*`, большая часть `com.sun.*`, `jdk.*` и `org.*`, а также некоторые не-public классы, методы и поля `java.*`.[^jep403] Модули дают **строгую инкапсуляцию** (strong encapsulation): код вне модуля может обращаться только к public- и protected-элементам пакетов, которые модуль экспортирует, при компиляции и во время выполнения, в том числе через рефлексию.[^jep403] Её вводили по шагам; временная шкала показывает их.[^jep260][^jep396][^jep403]

```mermaid
timeline
  JDK 9 : внутренности недоступны при компиляции (JEP 260) : во время выполнения по умолчанию ослаблено, --illegal-access=permit
  JDK 16 : --illegal-access=deny становится значением по умолчанию (JEP 396)
  JDK 17 : --illegal-access не действует (JEP 403) : для открытия пакетов нужны --add-opens или Add-Opens
```

С JDK 9 по 15 код из class path ещё мог добираться через рефлексию до внутренностей, которые существовали в JDK 8, получая лишь предупреждение при первом обращении (`--illegal-access=permit`). JDK 16 сделал `deny` значением по умолчанию, а JDK 17 сделал опцию устаревшей (obsolete): любое её значение только печатает предупреждение.[^jep403] На JDK 17:

```text
OpenJDK 64-Bit Server VM warning: Ignoring option --illegal-access=permit; support was removed in 17.0
```

Исключение — небольшой набор **критически важных внутренних API** (critical internal APIs), таких как `sun.misc.Unsafe`: пакеты `sun.misc` и `sun.reflect` по-прежнему экспортируются и открыты, из модуля `jdk.unsupported`.[^jep403]

Поэтому сервис, который работал на JDK 11, может упасть на JDK 17 без изменения кода — в библиотеке, которая полагалась на внутренности. JEP 403 перечисляет типичные случаи, и первый из них — фреймворки, которые вызывают protected-методы `defineClass` класса `java.lang.ClassLoader`, чтобы определять классы во время выполнения.[^jep403]

### Два исключения — две причины

Строгая инкапсуляция ломается двумя разными способами, и исключение говорит, каким:

| Исключение | Откуда берётся | Типичная причина |
|-----------|-----------|---------------|
| `IllegalAccessError` | от JVM при связывании скомпилированного кода с классом или членом, к которому у неё нет доступа[^jvms-5-4-4][^illegal-access-error] | код скомпилирован против пакета, который не экспортируется во время выполнения, например против класса `sun.*` с `--add-exports` |
| `InaccessibleObjectException` | от `setAccessible(true)` в API рефлексии[^setaccessible][^ioe] | глубокая рефлексия в пакет, который не открыт модулю вызывающего кода |

Эта программа запускается из class path. Она через рефлексию записывает private-поле своего вложенного класса, а затем запрашивает `ClassLoader.defineClass`:

```java title="DeepReflection.java"
import java.lang.reflect.Field;
import java.lang.reflect.Method;

public class DeepReflection {
    static class Account {
        private long balanceCents = 7_500;
    }

    public static void main(String[] args) throws Exception {
        Field balance = Account.class.getDeclaredField("balanceCents");
        balance.setAccessible(true);
        Account account = new Account();
        balance.setLong(account, -1);
        System.out.println("own class: " + account.balanceCents);

        Method defineClass = ClassLoader.class.getDeclaredMethod(
                "defineClass", String.class, byte[].class, int.class, int.class);
        System.out.println("trySetAccessible: " + defineClass.trySetAccessible());
        defineClass.setAccessible(true);
        System.out.println("JDK class: opened");
    }
}
```

Вывод на JDK 17 (номер модуля после `@` меняется от запуска к запуску; трассировка стека сокращена):

```text
own class: -1
trySetAccessible: false
Exception in thread "main" java.lang.reflect.InaccessibleObjectException: Unable to make protected final java.lang.Class java.lang.ClassLoader.defineClass(java.lang.String,byte[],int,int) throws java.lang.ClassFormatError accessible: module java.base does not "opens java.lang" to unnamed module @63961c42
	at java.base/java.lang.reflect.AccessibleObject.checkCanSetAccessible(AccessibleObject.java:354)
	...
	at DeepReflection.main(DeepReflection.java:19)
```

Здесь три факта:

- **Ваши собственные `private`-поля не защищены от рефлексии в class path.** В документации API сказано, что `setAccessible` всегда успешен, когда объявляющий класс находится в безымянном или открытом модуле (если установлен менеджер безопасности, сначала спрашивают его),[^setaccessible] поэтому инвариант «баланс ≥ 0» был нарушен одной строкой. В class path модификаторы доступа останавливают код, который использует класс обычным образом, но не код, который использует глубокую рефлексию.
- **`trySetAccessible()` возвращает `false` вместо исключения.**[^trysetaccessible] Библиотека может использовать это, чтобы пойти другим путём, когда доступ включить нельзя.
- **Сообщение называет решение.** `module java.base does not "opens java.lang" to unnamed module` означает: откройте пакет `java.lang` модуля `java.base` для class path.

С `java --add-opens java.base/java.lang=ALL-UNNAMED DeepReflection` та же программа печатает `trySetAccessible: true` и `JDK class: opened`.[^java-add-opens][^jep261-break]

### Диагностика и исправление

Что делать, в порядке, который рекомендует JEP 403:[^jep403]

1. **Обновите библиотеку.** Многие мейнтейнеры перешли на стандартные API; для `defineClass` замена — `MethodHandles.Lookup::defineClass`, доступный с JDK 9.[^jep403] В отличие от следующих шагов, это убирает зависимость от внутренностей, а не разрешает её, если новая версия их больше не использует.
2. **Найдите статические использования с помощью `jdeps --jdk-internals`.** Он сообщает о зависимостях на уровне классов от внутренних API JDK и предлагает замены.[^jdeps-internals] Для класса, который ссылается на `sun.security.util.SecurityConstants`, JDK 17 печатает (фрагмент):

   ```text
   Internal.class -> java.base
      Internal                                           -> sun.security.util.SecurityConstants                JDK internal API (java.base)
   ```

   Он анализирует зависимости class-файлов,[^jdeps-internals] а рефлексивное обращение, где имена класса и члена — строки, к ним не относится: для `DeepReflection.class` команда `jdeps --jdk-internals` из JDK 17 ничего не печатает. Для таких случаев трассировка стека `InaccessibleObjectException` показывает код, который сделал вызов.
3. **Откройте ровно то, что нужно, как временную меру.** `--add-opens module/package=target` открывает один пакет одному модулю или class path с `ALL-UNNAMED`; `--add-exports` экспортирует пакет для обычного доступа при компиляции и во время выполнения.[^java-add-opens][^jep261-break] Для приложения, запускаемого через `java -jar`, атрибуты манифеста `Add-Opens` и `Add-Exports` делают то же самое для `ALL-UNNAMED`; они читаются только из главного исполняемого JAR.[^jep261-manifest]

<!-- snippet -->
```text
Main-Class: com.bank.app.Main
Add-Opens: java.base/java.lang
```

JEP 261 предупреждает, что эти опции нужно использовать с большой осторожностью: вы получаете доступ к внутреннему API на свой страх и риск, и если он изменится или будет удалён, ваше приложение сломается.[^jep261-break] Поэтому каждый `--add-opens` — это зависимость от детали реализации JDK. Для приложения, которому он нужен из-за библиотеки, JEP 403 рекомендует обновиться до последних версий таких компонентов или убедить их мейнтейнеров убрать эту зависимость.[^jep403]

`IllegalAccessError` для класса в неэкспортируемом пакете выглядит так же. Собственный пример JEP 403, запущенный на JDK 17 после компиляции с `--add-exports java.base/sun.security.util=ALL-UNNAMED`:[^jep403]

```text
Exception in thread "main" java.lang.IllegalAccessError: class Internal (in unnamed module @0x2c7b84de) cannot access class sun.security.util.SecurityConstants (in module java.base) because module java.base does not export sun.security.util to unnamed module @0x2c7b84de
```

Запуск с тем же флагом `--add-exports` убирает ошибку, с тем же риском, что и `--add-opens`.[^jep261-break]

### Фреймворки в модульном приложении

Те же правила действуют и для ваших собственных именованных модулей. Фреймворку, который читает или записывает private-поля, например сериализатору, нужен открытый ему пакет: JEP 261 называет объявление модуля `open`, объявление пакета через `opens` или `--add-opens`.[^jep261-compat] В этом примере модуль `com.acme.json` сериализует объект модуля `com.bank.app`, читая его private-поля. Без директивы `opens` JDK 17 завершается так:

```text
Exception in thread "main" java.lang.reflect.InaccessibleObjectException: Unable to make field private final long com.bank.app.Main$Payment.amountCents accessible: module com.bank.app does not "opens com.bank.app" to module com.acme.json
```

Квалифицированный `opens` даёт глубокую рефлексию только этому фреймворку и оставляет пакет закрытым при компиляции:[^jls-7-7-2]

<!-- snippet -->
```java title="src/com.bank.app/module-info.java"
module com.bank.app {
    requires com.acme.json;
    opens com.bank.app to com.acme.json;
}
```

С ним программа печатает `{"amountCents":50000}`. Квалифицированный `opens` гораздо уже, чем `open module`, который даёт глубокую рефлексию для всех своих пакетов каждому модулю.[^jls-7-7]

У рефлексии есть пределы, даже когда доступ предоставлен: `setAccessible` не может разрешить запись в поля `static final`, в `final`-поля записей (records) или скрытых классов (hidden classes).[^setaccessible] JDK 26 идёт дальше (JEP 500): изменение `final`-поля через глубокую рефлексию по умолчанию печатает предупреждение, если приложение не разрешило его с помощью `--enable-final-field-mutation`, а в будущем выпуске вместо этого будет бросаться исключение.[^jep500]

### Разделённые пакеты

**Разделённый пакет** (split package) — это пакет, классы которого берутся из двух модулей или JAR. В class path это проходит молча: элементы просматриваются по порядку, и класс ищется в следующем элементе, только если он не найден в предыдущем.[^classpath-order] Система модулей это запрещает: разрешение (resolution) завершается ошибкой, если два модуля экспортируют пакет с одним и тем же именем модулю, который читает оба.[^module-resolution] Кроме того, если пакет определён и в именованном модуле, и в class path, пакет из class path игнорируется, поэтому class path больше не может добавлять классы в пакеты, встроенные в среду выполнения.[^jep261-compat]

В этом примере два JAR без `module-info`, `acme-strings-1.0.jar` и `acme-numbers-2.3.jar`, оба содержат пакет `com.acme.util`. В module path они становятся автоматическими модулями `acme.strings` и `acme.numbers`.[^module-finder] Модуль приложения, которому нужны оба, на JDK 17 не компилируется (одна из четырёх ошибок):

```text
src\app\module-info.java:1: error: module app reads package com.acme.util from both acme.strings and acme.numbers
```

Запуск кода из class path с обоими JAR в module path, `java -p mods --add-modules ALL-MODULE-PATH -cp classes com.bank.app.Main`, падает при старте:

```text
Error occurred during initialization of boot layer
java.lang.module.ResolutionException: Module acme.strings contains package com.acme.util, module acme.numbers exports package com.acme.util to acme.strings
```

Исправления — на стороне библиотеки (объединить пакет или переименовать его, чтобы у каждого модуля был свой) или на вашей: держать такие JAR в class path, где те же два JAR в JDK 17 загружаются и работают вместе.

### Проектирование публичной поверхности

То, что вы открываете наружу, — это обязательство. Когда скомпилированный код других команд вызывает `public`-метод, уменьшение его доступа может сломать их двоичные файлы,[^jls-13-4-7] а JLS отмечает, что, когда модуль выпущен для повторного использования другими, его автор берёт на себя обязательство по его имени и API.[^jls-7-7-1] Правила из этого урока приводят к таким решениям:

- **Начинайте с закрытого.** The Java Tutorials рекомендуют самый строгий уровень доступа, который имеет смысл, то есть `private`, если нет веской причины,[^tut-access] а именно уменьшение доступа позже может сломать скомпилированный вызывающий код.[^jls-13-4-7]
- **Открывайте поведение, а не поля.** Метод вроде `withdraw` может продолжать проверять инвариант, пока меняется его реализация; публичное поле не может, а сеттер, который присваивает любое значение, этого не делает.[^tut-object][^tut-access]
- **Используйте пакет как единицу сокрытия.** Один пакет с небольшим публичным API и package-private вспомогательными классами защищают компилятор и JVM и без модулей,[^jls-6-6-1][^jvms-5-4-4] хотя и не от глубокой рефлексии в class path.[^setaccessible]
- **Для библиотеки решите, что экспортирует модуль.** JLS называет директивы `requires transitive` и неквалифицированные `exports` основным API модуля.[^jls-7-7] Пакеты реализации остаются неэкспортируемыми или экспортируются через `exports … to` только вашим собственным дружественным модулям.[^jls-7-7-2] Библиотека, которая ещё не стала модульной, всё равно может зафиксировать имя своего модуля с помощью `Automatic-Module-Name`; иначе имя выводится из имени JAR-файла,[^module-finder] а JLS предупреждает, что имена и экспортируемые пакеты автоматических модулей могут измениться, когда они станут явными модулями.[^jls-7-7-1]
- **Открывайте для фреймворков точечно.** Открывайте пакеты, которые нужны вашему сериализатору или ORM, только этому модулю, а не через `open module`.[^jls-7-7-2]

Для сервиса, развёрнутого как одно приложение в class path, система модулей не отделяет его пакеты друг от друга: все они находятся в безымянном модуле, который экспортирует и открывает их все.[^jls-7-7-5] Внутри такого сервиса границы, которые обеспечивают компилятор и JVM, — это модификаторы доступа, а единица — пакет.[^jls-6-6-1][^jvms-5-4-4]

## Частые ошибки и заблуждения

- **«Без модификатора — значит private»** (или «значит public»). Это доступ на уровне пакета: каждый класс того же пакета, ничего вне его.[^jls-6-6-1]
- **«`protected` — только для подклассов».** Он включает каждый класс того же пакета плюс подклассы в других местах.[^jls-6-6-1][^tut-access]
- **«`private` действует на уровне объекта».** Он действует на уровне класса верхнего уровня: объект может читать private-поля другого объекта того же класса, а вложенные классы разделяют private-члены.[^jls-6-6-1]
- **«Подпакет видит package-private члены родительского пакета».** Пакеты не вложены друг в друга с точки зрения доступа; у `a.b` нет лучшего доступа к `a`, чем у любого другого пакета.[^jls-7-1]
- **«`import` даёт доступ к классу».** Он только сокращает имена в одном файле; недоступный класс нельзя импортировать.[^jls-7-5][^jls-7-5-1]
- **«Private-поля с геттерами и сеттерами — это инкапсуляция».** Сеттер для каждого поля позволяет любому коду привести объект в любое состояние; инкапсуляции нужны методы, которые соблюдают правила.[^tut-object][^fowler-anemic]
- **«Доступ проверяет только компилятор».** JVM проверяет его ещё раз при связывании и бросает `IllegalAccessError`, например после того, как библиотека сделала член класса менее доступным.[^jvms-5-4-4][^jls-13-4-7]
- **«`public` означает доступ отовсюду».** Между модулями — только в экспортируемых пакетах.[^jep261-compat][^jls-7-7]
- **«`--illegal-access=permit` возвращает поведение JDK 8 на JDK 17».** На JDK 17 опция игнорируется с предупреждением; используйте `--add-opens` для конкретного пакета или обновите библиотеку.[^jep403][^java-obsolete]
- **«`setAccessible(true)` всегда может пробиться внутрь».** Он завершается `InaccessibleObjectException`, когда пакет не открыт вызывающему коду, и не может сделать записываемыми поля `static final` или поля записей.[^setaccessible]
- **«`private` защищает данные от любого другого кода в JVM».** В class path глубокая рефлексия может читать и записывать private-поля ваших классов.[^setaccessible]

## На собеседовании

### Junior

- Какие четыре уровня доступа есть в Java и что разрешает каждый?
- Что такое инкапсуляция и чем плохо публичное поле?
- Какой доступ получает класс, если не написать модификатор доступа?
- Что делает `import`? Почему не нужно импортировать `String`?
- Может ли класс верхнего уровня быть `private`?

### Middle

- Зачем делать класс package-private? Как его тестировать?
- Может ли объект обратиться к private-полю другого объекта того же класса? А вложенный класс?
- Сервис падает с `IllegalAccessError` после обновления зависимости, хотя всё скомпилировалось. Что произошло?
- Чем отличаются `exports` и `opens`? Для чего нужен `requires transitive`?

### Senior

- После переноса сервиса с JDK 11 на JDK 17 старт падает с `InaccessibleObjectException: … module java.base does not "opens java.lang" to unnamed module`. Как вы это диагностируете и что измените?
- Почему `--illegal-access=permit` больше не помогает и чего вам стоит `--add-opens`?
- Ваша команда публикует клиентскую библиотеку, которой пользуются двадцать сервисов. Как вы решаете, что делать `public`, и стали бы вы добавлять `module-info.java`?
- Что такое разделённый пакет и почему он ломается в module path, но не в class path?

## Проверьте себя

### Junior

- [ ] Я могу объяснить, что защищает инкапсуляция, и написать класс, инвариант которого не может нарушить ни один другой класс
- [ ] Я могу по памяти заполнить таблицу доступа (класс, пакет, подкласс, все) и выбрать модификатор для члена класса
- [ ] Я могу разложить пакеты по каталогам, скомпилировать их с `javac -d`, запустить с `java -cp` и использовать импорт и статический импорт

### Middle

- [ ] Я могу спроектировать пакет с небольшим публичным API и package-private вспомогательными классами и протестировать их из того же пакета
- [ ] Я могу объяснить nestmates и почему изменённый модификатор доступа приводит к `IllegalAccessError`
- [ ] Я могу написать `module-info.java` с `requires`, `exports` и `opens` и сказать, к чему получат доступ другие модули

### Senior

- [ ] Я могу отличить `InaccessibleObjectException` от `IllegalAccessError`, найти причину по сообщению, трассировке стека и `jdeps` и выбрать между обновлением, `--add-opens` и `opens`
- [ ] Я могу распознать ошибку разделённого пакета в module path и назвать способы исправления
- [ ] Я могу решить и обосновать, что библиотека или сервис открывают наружу и что они открывают фреймворкам

## Что почитать дальше

- [JLS §6.6 Access Control](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.6): точные правила с примерами для каждого уровня доступа.
- [JLS Chapter 7, Packages and Modules](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html): пакеты, импорт и объявления модулей.
- [JEP 261: Module System](https://openjdk.org/jeps/261): система модулей, её опции командной строки и замечания о совместимости.
- [JEP 403: Strongly Encapsulate JDK Internals](https://openjdk.org/jeps/403): что изменилось в JDK 17, с сообщениями об ошибках, которые вы увидите.

[^jls-6-1]: [Java Language Specification, Java SE 21, §6.1 Declarations (unique package names)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.1)
[^jls-6-6]: [Java Language Specification, Java SE 21, §6.6 Access Control](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.6)
[^jls-6-6-1]: [Java Language Specification, Java SE 21, §6.6.1 Determining Accessibility (with Examples 6.6-1 to 6.6-5)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.6.1)
[^jls-6-6-2]: [Java Language Specification, Java SE 21, §6.6.2 Details on protected Access](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.6.2)
[^jls-7]: [Java Language Specification, Java SE 21, Chapter 7 Packages and Modules (introduction)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html)
[^jls-7-1]: [Java Language Specification, Java SE 21, §7.1 Package Members](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.1)
[^jls-7-3]: [Java Language Specification, Java SE 21, §7.3 Compilation Units](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.3)
[^jls-7-4-2]: [Java Language Specification, Java SE 21, §7.4.2 Unnamed Packages](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.4.2)
[^jls-7-5]: [Java Language Specification, Java SE 21, §7.5 Import Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.5)
[^jls-7-5-1]: [Java Language Specification, Java SE 21, §7.5.1 Single-Type-Import Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.5.1)
[^jls-7-5-3]: [Java Language Specification, Java SE 21, §7.5.3 Single-Static-Import Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.5.3)
[^jls-7-5-4]: [Java Language Specification, Java SE 21, §7.5.4 Static-Import-on-Demand Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.5.4)
[^jls-7-6]: [Java Language Specification, Java SE 21, §7.6 Top Level Class and Interface Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.6)
[^jls-7-7]: [Java Language Specification, Java SE 21, §7.7 Module Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.7)
[^jls-7-7-1]: [Java Language Specification, Java SE 21, §7.7.1 Dependences](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.7.1)
[^jls-7-7-2]: [Java Language Specification, Java SE 21, §7.7.2 Exported and Opened Packages](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.7.2)
[^jls-7-7-5]: [Java Language Specification, Java SE 21, §7.7.5 Unnamed Modules](https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html#jls-7.7.5)
[^jls-8-4-8-3]: [Java Language Specification, Java SE 21, §8.4.8.3 Requirements in Overriding and Hiding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.3)
[^jls-8-8-9]: [Java Language Specification, Java SE 21, §8.8.9 Default Constructor](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.8.9)
[^jls-9-3]: [Java Language Specification, Java SE 21, §9.3 Field (Constant) Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.3)
[^jls-9-4]: [Java Language Specification, Java SE 21, §9.4 Method Declarations](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.4)
[^jls-13-4-7]: [Java Language Specification, Java SE 21, §13.4.7 Access to Members and Constructors](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.7)
[^jvms-5-3]: [JVM Specification, Java SE 21, §5.3 Creation and Loading (run-time package)](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.3)
[^jvms-5-4-4]: [JVM Specification, Java SE 21, §5.4.4 Access Control](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.4.4)
[^tut-access]: [The Java Tutorials: Controlling Access to Members of a Class (access table and tips)](https://docs.oracle.com/javase/tutorial/java/javaOO/accesscontrol.html)
[^tut-object]: [The Java Tutorials: What Is an Object? (data encapsulation)](https://docs.oracle.com/javase/tutorial/java/concepts/object.html)
[^static-import]: [Java SE 8 Documentation: Static Import](https://docs.oracle.com/javase/8/docs/technotes/guides/language/static-import.html)
[^javac-arrangement]: [JDK 21 Tool Specifications: javac, Arrangement of Source Code](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#arrangement-of-source-code)
[^javac-d]: [JDK 21 Tool Specifications: javac, `-d` option](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-d)
[^java-cp]: [JDK 21 Tool Specifications: java, Standard Options (`--class-path`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#standard-options-for-java)
[^java-describe-module]: [JDK 21 Tool Specifications: java, Standard Options (`--describe-module`, `--module-path`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#standard-options-for-java)
[^java-add-opens]: [JDK 21 Tool Specifications: java, Extra Options (`--add-opens`, `--add-exports`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#extra-options-for-java)
[^java-obsolete]: [JDK 21 Tool Specifications: java, Obsolete Java Options (`--illegal-access`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#obsolete-java-options)
[^jdeps-internals]: [JDK 21 Tool Specifications: jdeps, Possible Options (`--jdk-internals`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jdeps.html#possible-options)
[^setaccessible]: [AccessibleObject.setAccessible(boolean) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/AccessibleObject.html#setAccessible(boolean))
[^trysetaccessible]: [AccessibleObject.trySetAccessible() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/AccessibleObject.html#trySetAccessible())
[^ioe]: [InaccessibleObjectException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/InaccessibleObjectException.html)
[^illegal-access-error]: [IllegalAccessError (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/IllegalAccessError.html)
[^module-class]: [Module (Java SE 21 API): unnamed modules](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Module.html)
[^module-resolution]: [java.lang.module (Java SE 21 API): Resolution](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/module/package-summary.html#resolution)
[^module-finder]: [ModuleFinder.of (Java SE 21 API): automatic modules](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/module/ModuleFinder.html#of(java.nio.file.Path...))
[^unmodifiable-list]: [Collections.unmodifiableList (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#unmodifiableList(java.util.List))
[^jep181]: [JEP 181: Nest-Based Access Control (JDK 11)](https://openjdk.org/jeps/181)
[^jep260]: [JEP 260: Encapsulate Most Internal APIs (JDK 9)](https://openjdk.org/jeps/260)
[^jep261]: [JEP 261: Module System (JDK 9)](https://openjdk.org/jeps/261)
[^jep261-break]: [JEP 261: Module System, Breaking encapsulation (`--add-exports`, `--add-opens`)](https://openjdk.org/jeps/261)
[^jep261-manifest]: [JEP 261: Module System, Packaging: JAR-file manifest attributes `Add-Exports` and `Add-Opens`](https://openjdk.org/jeps/261)
[^jep261-compat]: [JEP 261: Module System, Risks and Assumptions (compatibility changes)](https://openjdk.org/jeps/261)
[^jep396]: [JEP 396: Strongly Encapsulate JDK Internals by Default (JDK 16)](https://openjdk.org/jeps/396)
[^jep403]: [JEP 403: Strongly Encapsulate JDK Internals (JDK 17)](https://openjdk.org/jeps/403)
[^jep500]: [JEP 500: Prepare to Make Final Mean Final (JDK 26)](https://openjdk.org/jeps/500)
[^jep511]: [JEP 511: Module Import Declarations (JDK 25)](https://openjdk.org/jeps/511)
[^classpath-order]: [Setting the Class Path (JDK 8), Specification Order](https://docs.oracle.com/javase/8/docs/technotes/tools/windows/classpath.html)
[^maven-layout]: [Apache Maven: Introduction to the Standard Directory Layout](https://maven.apache.org/guides/introduction/introduction-to-the-standard-directory-layout.html)
[^junit-test-classes]: [JUnit User Guide: Test Classes and Methods (class and method visibility)](https://docs.junit.org/current/writing-tests/test-classes-and-methods.html)
[^fowler-tda]: [Martin Fowler: TellDontAsk](https://martinfowler.com/bliki/TellDontAsk.html)
[^fowler-anemic]: [Martin Fowler: AnemicDomainModel](https://martinfowler.com/bliki/AnemicDomainModel.html)
