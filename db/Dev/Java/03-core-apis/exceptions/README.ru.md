---
id: java.core-apis.exceptions
lang: ru
title: "Исключения и обработка ошибок"
outcomes:
  junior:
    - "Объяснять иерархию Throwable и разницу между проверяемыми и непроверяемыми исключениями"
    - "Выбрасывать, перехватывать и объявлять исключения с помощью try, catch, finally, multi-catch и throws, читать трассировку стека"
    - "Закрывать ресурсы с помощью try-with-resources"
  middle:
    - "Предсказывать, что делают try-with-resources и finally, когда возникает несколько исключений: порядок закрытия, подавленные исключения, return или throw в finally"
    - "Оборачивать исключения на границах слоёв и проектировать собственные классы исключений"
    - "Применять правила компилятора: порядок catch, недостижимые блоки catch, throws переопределяющих методов, точный повторный выброс"
  senior:
    - "Проектировать обработку ошибок платёжного сервиса: доменные ошибки и технические сбои, повторные попытки, трансляция на границах, логирование один раз, никаких данных карт в сообщениях"
    - "Диагностировать исключения без трассировки стека и объяснять, во что обходится создание исключения"
    - "Правильно обрабатывать InterruptedException и фатальные ошибки и отстаивать позицию в споре о проверяемых исключениях"
translation_of: README.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-29
  checked_by: [verify-content]
---

# Исключения и обработка ошибок

> **Почему это важно:** любой Java API, который вы вызываете, может завершиться ошибкой, и то, как сбои проходят через ваш код, решает, скажет ли платёжный сервис клиенту «карта отклонена», безопасно ли повторит запрос после тайм-аута или спишет деньги с карты дважды и не залогирует ничего полезного. Junior-разработчику нужно выбрасывать, перехватывать и объявлять исключения и читать трассировку стека. Middle-разработчик предсказывает, что делают `finally` и try-with-resources, когда сбоит сразу несколько вещей, и оборачивает исключения на границах слоёв. Senior-инженер проектирует модель ошибок сервиса: какие сбои повторяются, где они транслируются и логируются, что попадает в сообщение и что делать с `InterruptedException` и `OutOfMemoryError`.

## TL;DR

- Каждое исключение — объект класса `Throwable` или его подкласса. `Error` и `RuntimeException` (и их подклассы) — *непроверяемые* (unchecked); все остальные классы исключений — *проверяемые* (checked), и компилятор требует, чтобы метод перехватил такое исключение или объявил его в своём `throws`.[^jls-11-1-1][^jls-11-2]
- `throw` выбрасывает объект исключения; `throws` в заголовке метода перечисляет проверяемые исключения, которые метод может выбросить. Исключение обрабатывает первый подходящий блок `catch` в стеке вызовов; `finally` выполняется независимо от того, завершился блок `try` нормально или нет.[^jls-14-18][^jls-8-4-6][^jls-11-3][^tut-finally]
- try-with-resources закрывает каждый ресурс, реализующий `AutoCloseable`, в обратном порядке, прежде чем выполнится любой `catch` или `finally` того же оператора; исключение из `close` добавляется как *подавленное* (suppressed) к уже летящему исключению.[^jls-14-20-3][^tut-twr]
- `return` или `throw` в блоке `finally` отбрасывает исключение, которое распространялось. Если обернуть исключение с причиной (`new X(message, cause)`), исходное исключение сохранится в трассировке стека под `Caused by:`.[^jls-14-20-2][^throwable]
- В сервисе доменные исходы (отклонённая карта) и технические сбои (тайм-аут) требуют разной обработки: повторять имеет смысл только сбои, которые могут пройти позже, а Amazon Builders' Library считает запрос с побочными эффектами безопасным для повтора, только если он идемпотентен. OWASP относит данные платёжных карт к данным, которые не должны попадать в логи.[^stripe-errors][^aws-retries][^owasp-logging]
- Создание исключения записывает стек, а HotSpot может выбрасывать «горячие» неявные исключения вообще без трассировки стека и сообщения. Перехваченное `InterruptedException` должно восстанавливать статус прерывания потока.[^throwable-ctor][^jdk17u-graphkit][^thread-primitive-deprecation]

## Junior: выбросить, перехватить и объявить

### Что такое исключение

Когда программа нарушает правило языка, например вызывает метод у `null`, JVM сообщает программе об ошибке в виде *исключения*: управление переходит из точки, где оно возникло, в точку, которую может выбрать программист. Говорят, что исключение *выброшено* там, где оно возникло, и *перехвачено* там, куда пришло управление.[^jls-11] The Java Tutorials описывают поиск: среда выполнения просматривает стек вызовов, начиная с метода, где произошла ошибка, и двигаясь назад по вызывающим его методам, в поисках *обработчика исключения* (exception handler), который может обработать тип этого исключения.[^tut-definition] Это тот самый стек вызовов из урока [Методы и передача параметров](../../01-basics/methods/).

```java title="ParseAmounts.java"
public class ParseAmounts {
    static int parseCents(String input) {
        return Integer.parseInt(input.trim());
    }

    public static void main(String[] args) {
        String[] inputs = {"1500", "15.00", null};
        for (String input : inputs) {
            try {
                int cents = parseCents(input);
                System.out.println("parsed " + cents);
            } catch (NumberFormatException e) {
                System.out.println("rejected: " + e.getMessage());
            } finally {
                System.out.println("done with " + input);
            }
        }
        System.out.println("all inputs processed");
    }
}
```

Вывод (стандартный вывод и стандартный поток ошибок вместе):

```text
parsed 1500
done with 1500
rejected: For input string: "15.00"
done with 15.00
done with null
Exception in thread "main" java.lang.NullPointerException: Cannot invoke "String.trim()" because "<parameter1>" is null
	at ParseAmounts.parseCents(ParseAmounts.java:3)
	at ParseAmounts.main(ParseAmounts.java:10)
```

- **`try`** отмечает код, исключения которого вы хотите обработать. Оператор `try` должен иметь хотя бы один блок `catch` или блок `finally`, если только это не оператор try-with-resources.[^jls-14-20]
- **`catch (NumberFormatException e)`** обрабатывает исключение, класс которого — `NumberFormatException` или его подкласс.[^jls-11-3] `Integer.parseInt` выбрасывает `NumberFormatException`, если строка не содержит разбираемого целого числа.[^integer-parseint] После обработчика цикл переходит к следующему входному значению.
- **`finally`** выполняется, когда управление выходит из блока `try`, в том числе когда возникло исключение.[^tut-finally] Для `null` вызов `input.trim()` выбрасывает `NullPointerException`, который этот `catch` не обрабатывает; блок `finally` всё равно выполняется, а затем исключение распространяется за пределы `main`.[^jls-14-20-2]
- **Неперехваченное исключение завершает поток.** Если ни один блок `catch` в стеке не может обработать исключение, поток завершается после выполнения всех блоков `finally`.[^jls-11-3] Если обработчик не установлен, имя потока и трассировка стека печатаются в стандартный поток ошибок,[^threadgroup-uncaught] а строка `all inputs processed` так и не печатается.

### Иерархия Throwable

Выбросить можно только объекты класса `Throwable` или одного из его подклассов, и только эти классы могут быть типом параметра `catch`.[^throwable] JLS делит их по тому, что программа должна с ними делать:[^jls-11-1-1]

- **`Exception`** — суперкласс исключений, после которых обычные программы могут захотеть восстановиться.
- **`RuntimeException`**, прямой подкласс `Exception`, — суперкласс исключений, которые могут выбрасываться по многим причинам при вычислении выражений, но после которых восстановление всё ещё возможно.
- **`Error`** — суперкласс исключений, после которых от обычных программ, как правило, не ожидают восстановления. Его документация API говорит, что он обозначает «серьёзные проблемы, которые разумное приложение не должно пытаться перехватывать».[^error-api]

*Непроверяемые* классы исключений — это `RuntimeException`, `Error` и их подклассы; все остальные классы исключений, включая сами `Throwable` и `Exception`, — *проверяемые*.[^jls-11-1-1] Диаграмма показывает классы, которые использует этот урок, и вид каждого из них.[^jls-11-1-1][^vme-api][^iae-api][^nfe-api][^ise-api][^connectexception]

```mermaid
classDiagram
  class Throwable {
    <<checked>>
  }
  class Exception {
    <<checked>>
  }
  class IOException {
    <<checked>>
  }
  class RuntimeException {
    <<unchecked>>
  }
  class Error {
    <<unchecked>>
  }
  Throwable <|-- Exception
  Throwable <|-- Error
  Exception <|-- IOException
  Exception <|-- RuntimeException
  RuntimeException <|-- IllegalArgumentException
  IllegalArgumentException <|-- NumberFormatException
  RuntimeException <|-- IllegalStateException
  RuntimeException <|-- NullPointerException
  Error <|-- VirtualMachineError
  VirtualMachineError <|-- OutOfMemoryError
  VirtualMachineError <|-- StackOverflowError
```

The Java Tutorials называют три вида с примерами: *проверяемое исключение* — условие, которое хорошо написанное приложение должно предвидеть и после которого должно восстанавливаться, например несуществующий файл; *ошибка* (error) внешняя по отношению к приложению, и обычно оно не может её предвидеть или восстановиться после неё; *исключение времени выполнения* (runtime exception) — внутреннее для приложения и обычно указывает на баг, например передачу `null` туда, где требуется объект.[^tut-catchorspecify]

### Проверяемые исключения: перехватить или объявить

Для проверяемого исключения компилятор проверяет, что метод либо перехватывает его, либо объявляет: ошибка компиляции возникает, если тело метода может выбросить проверяемый класс исключения, который не является подклассом ни одного класса из `throws` этого метода.[^jls-11-2-3][^jls-8-4-6] The Java Tutorials называют это *требованием «перехвати или объяви»* (Catch or Specify Requirement).[^tut-catchorspecify] Класс, который наследует `Exception`, но не `RuntimeException`, — проверяемый, поэтому правило действует и для ваших собственных классов исключений:

```java title="Withdraw.java"
public class Withdraw {
    static class InsufficientFundsException extends Exception {
        InsufficientFundsException(String message) {
            super(message);
        }
    }

    static long withdraw(long balanceCents, long amountCents) throws InsufficientFundsException {
        if (amountCents <= 0) {
            throw new IllegalArgumentException("amount must be positive: " + amountCents);
        }
        if (amountCents > balanceCents) {
            throw new InsufficientFundsException("balance " + balanceCents + " < " + amountCents);
        }
        return balanceCents - amountCents;
    }

    public static void main(String[] args) {
        try {
            System.out.println("left " + withdraw(10_000, 2_500));
            System.out.println("left " + withdraw(10_000, 25_000));
            System.out.println("not printed");
        } catch (InsufficientFundsException e) {
            System.out.println("declined: " + e.getMessage());
        }
        try {
            withdraw(10_000, -5);
        } catch (InsufficientFundsException e) {
            System.out.println("declined");
        }
    }
}
```

Вывод:

```text
left 7500
declined: balance 10000 < 25000
Exception in thread "main" java.lang.IllegalArgumentException: amount must be positive: -5
	at Withdraw.withdraw(Withdraw.java:10)
	at Withdraw.main(Withdraw.java:27)
```

- **`throw` и `throws` — разные вещи.** `throw new InsufficientFundsException(...)` — оператор, который выбрасывает объект; его выражение должно быть присваиваемым к `Throwable`.[^jls-14-18] `throws InsufficientFundsException` в заголовке метода объявляет, что метод может выбросить это проверяемое исключение.[^jls-8-4-6]
- **Компилятор проверяет это в месте вызова.** Вызов `withdraw(10_000, -5)` вне `try`, перехватывающего `InsufficientFundsException`, в `main` без `throws` не компилируется, javac 17 сообщает: `unreported exception InsufficientFundsException; must be caught or declared to be thrown`.
- **Непроверяемые исключения объявлять не нужно.** `IllegalArgumentException` — это `RuntimeException`, поэтому `withdraw` выбрасывает его, не объявляя,[^runtimeexception-api] а второй `catch` его не обрабатывает: это не `InsufficientFundsException`. Упоминать непроверяемые исключения в `throws` разрешено, но не обязательно.[^jls-8-4-6]
- **Остаток блока `try` пропускается.** `not printed` так и не появляется: код, вызвавший исключение, никогда не возобновляется.[^jls-11-3]

JLS объясняет, почему два вида различаются. Требование объявлять позволяет компилятору убедиться, что код обработки таких условий существует.[^jls-8-4-6] Исключения времени выполнения освобождены от проверки, потому что, по мнению разработчиков языка, их объявление «не помогло бы существенно в установлении корректности программ», а ошибки освобождены, потому что могут возникнуть во многих местах и восстановление после них трудно или невозможно.[^jls-11-2]

### Multi-catch

Начиная с Java SE 7 один блок `catch` может обрабатывать несколько типов исключений, разделённых `|`.[^tut-catch]

```java title="SplitBill.java"
public class SplitBill {
    static int shareCents(String totalCents, String people) {
        return Integer.parseInt(totalCents) / Integer.parseInt(people);
    }

    public static void main(String[] args) {
        String[][] bills = {{"9000", "3"}, {"9000", "0"}, {"90.00", "3"}};
        for (String[] bill : bills) {
            try {
                System.out.println("share " + shareCents(bill[0], bill[1]));
            } catch (NumberFormatException | ArithmeticException e) {
                System.out.println("rejected " + bill[0] + " / " + bill[1] + ": " + e);
            }
        }
    }
}
```

Вывод:

```text
share 3000
rejected 9000 / 0: java.lang.ArithmeticException: / by zero
rejected 90.00 / 3: java.lang.NumberFormatException: For input string: "90.00"
```

При печати исключения вызывается его `toString()`: имя класса, `": "` и сообщение.[^throwable-tostring] С multi-catch связаны два правила. Параметр `e` неявно `final`, поэтому `e = null;` не компилируется с ошибкой `multi-catch parameter e may not be assigned`.[^jls-14-20][^tut-catch] И ни одна альтернатива не может быть подтипом другой: `catch (NumberFormatException | IllegalArgumentException e)` не компилируется с ошибкой `Alternatives in a multi-catch statement cannot be related by subclassing`, потому что `NumberFormatException` наследует `IllegalArgumentException`.[^jls-14-20][^nfe-api]

### Как читать трассировку стека

Трассировка стека перечисляет фреймы стека на момент создания исключения, начиная с вершины стека, то есть с последнего вызванного метода.[^throwable-getstacktrace] Первая строка — результат `toString()` исключения.[^throwable-printstacktrace] Когда исключение приходит из метода JDK, первые фреймы принадлежат JDK:

```java title="Import.java"
public class Import {
    static int parseCents(String field) {
        return Integer.parseInt(field);
    }

    static int importLine(String line) {
        String[] fields = line.split(";");
        return parseCents(fields[1]);
    }

    public static void main(String[] args) {
        System.out.println(importLine("P-1;1500"));
        System.out.println(importLine("P-2;15.00"));
    }
}
```

Вывод:

```text
1500
Exception in thread "main" java.lang.NumberFormatException: For input string: "15.00"
	at java.base/java.lang.NumberFormatException.forInputString(NumberFormatException.java:67)
	at java.base/java.lang.Integer.parseInt(Integer.java:668)
	at java.base/java.lang.Integer.parseInt(Integer.java:786)
	at Import.parseCents(Import.java:3)
	at Import.importLine(Import.java:8)
	at Import.main(Import.java:13)
```

Читайте её в таком порядке:

1. **Первая строка**: какое исключение и с каким сообщением. Здесь проблема во входной строке `15.00`.
2. **Первый фрейм вашего собственного кода**, `Import.parseCents(Import.java:3)`: строка, где ваш код вызвал упавший API. `java.base/` перед фреймом — имя модуля, к которому принадлежит класс; у классов из class path префикса нет.[^stacktraceelement-tostring]
3. **Фреймы под ним**: кто вызвал этот метод, вплоть до `main`, первого вызванного метода.[^throwable-getstacktrace] `importLine` передал `fields[1]` в строке 8, значит, данные пришли из второго поля строки, прочитанной в `main` в строке 13.

Обёрнутые исключения добавляют разделы `Caused by:`, они показаны в слое Middle. Насколько глубокой может быть трассировка и почему трассировка `StackOverflowError` показывает только вершину стека, разобрано в уроке [Методы и передача параметров](../../01-basics/methods/); чтение трассировок в логах продакшена — тема урока [Отладка и логирование](../../05-tooling/debugging-and-logging/).

### Исключения времени выполнения, которые вы будете видеть каждый день

JDK выбрасывает эти непроверяемые исключения, и их определения подходят для тех же ситуаций в вашем собственном коде:

```java title="CommonExceptions.java"
public class CommonExceptions {
    static class Payment {
        private final long amountCents;
        private boolean authorized;

        Payment(long amountCents) {
            if (amountCents <= 0) {
                throw new IllegalArgumentException("amountCents must be > 0, was " + amountCents);
            }
            this.amountCents = amountCents;
        }

        void authorize() { authorized = true; }

        void capture() {
            if (!authorized) {
                throw new IllegalStateException("capture before authorize");
            }
            System.out.println("captured " + amountCents);
        }
    }

    static Payment lastPayment;   // never assigned, so null

    public static void main(String[] args) {
        try { new Payment(-5); } catch (IllegalArgumentException e) { System.out.println(e); }
        try { new Payment(500).capture(); } catch (IllegalStateException e) { System.out.println(e); }
        try { Integer.parseInt("5,00"); } catch (NumberFormatException e) { System.out.println(e); }
        try { lastPayment.capture(); } catch (NullPointerException e) { System.out.println(e); }
    }
}
```

Вывод:

```text
java.lang.IllegalArgumentException: amountCents must be > 0, was -5
java.lang.IllegalStateException: capture before authorize
java.lang.NumberFormatException: For input string: "5,00"
java.lang.NullPointerException: Cannot invoke "CommonExceptions$Payment.capture()" because "CommonExceptions.lastPayment" is null
```

| Исключение | Означает | Источник |
|-----------|-------|--------|
| `IllegalArgumentException` | Методу передан недопустимый или неподходящий аргумент | [^iae-api] |
| `IllegalStateException` | Метод вызван в недопустимый или неподходящий момент: объект не в том состоянии для этой операции | [^ise-api] |
| `NumberFormatException` | Строку не удалось преобразовать в число; подкласс `IllegalArgumentException` | [^nfe-api] |
| `NullPointerException` | `null` использован там, где требуется объект: вызов метода или чтение поля у `null`, взятие длины `null` как массива, выброс `null` | [^npe-api] |
| `ArithmeticException` | Исключительная арифметическая ситуация, например целочисленное деление на ноль в `SplitBill` выше ([Операторы и управление потоком выполнения](../../01-basics/operators-and-control-flow/)) | [^arithmeticexception-api] |
| `ArrayIndexOutOfBoundsException` | Обращение к массиву по индексу, который отрицателен или не меньше его размера ([Массивы](../../01-basics/arrays/)) | [^aioobe-api] |

Сообщение `NullPointerException` точно говорит, что было `null`. Эти *полезные сообщения NullPointerException* (helpful NullPointerExceptions) появились в JEP 358 в JDK 14 за опцией `-XX:+ShowCodeDetailsInExceptionMessages`, которую JDK 15 включил по умолчанию; в JDK 17 она включена по умолчанию.[^jep-358][^jdk-8233014][^java17-npe] Имена локальных переменных и параметров появляются, только если класс скомпилирован с `javac -g`; иначе сообщение говорит `<parameter1>` или `<local1>`, как в `ParseAmounts` выше.[^jep-358] Сам API `NullPointerException` говорит, что приложения должны выбрасывать его, «чтобы обозначить другие недопустимые использования объекта `null`».[^npe-api]

### try-with-resources: закрываем ресурсы

*Ресурс* — объект, который нужно закрыть, когда программа закончила с ним работать: файл, соединение с базой данных, блокировка. Оператор try-with-resources объявляет ресурсы в скобках после `try` и закрывает каждый из них в конце оператора. Ресурсом может быть любой объект, реализующий `java.lang.AutoCloseable`, в том числе любой `java.io.Closeable`.[^tut-twr] `AutoCloseable` — интерфейс с единственным методом `close()` ([Интерфейсы и абстрактные классы](../../02-oop/interfaces-and-abstract-classes/)).[^autocloseable]

```java title="Statements.java"
public class Statements {
    static class LedgerFile implements AutoCloseable {
        private final String name;

        LedgerFile(String name) {
            this.name = name;
            System.out.println("open " + name);
        }

        void append(String entry) {
            if (entry.isEmpty()) {
                throw new IllegalArgumentException("empty entry");
            }
            System.out.println(name + " << " + entry);
        }

        @Override
        public void close() {
            System.out.println("close " + name);
        }
    }

    public static void main(String[] args) {
        try (LedgerFile file = new LedgerFile("2026-10.ledger")) {
            file.append("P-1 +1500");
        }
        try (LedgerFile file = new LedgerFile("2026-11.ledger")) {
            file.append("");
        } catch (IllegalArgumentException e) {
            System.out.println("caught " + e.getMessage());
        }
    }
}
```

Вывод:

```text
open 2026-10.ledger
2026-10.ledger << P-1 +1500
close 2026-10.ledger
open 2026-11.ledger
close 2026-11.ledger
caught empty entry
```

Ресурс закрывается и тогда, когда блок завершается нормально, и тогда, когда он выбрасывает исключение, а блок `catch` выполняется только после закрытия ресурса.[^tut-twr] The Java Tutorials советуют использовать try-with-resources вместо блока `finally`, когда закрывается файл или иначе освобождаются ресурсы.[^tut-finally] У первого оператора нет ни `catch`, ни `finally`, что разрешено только оператору try-with-resources.[^jls-14-20] Настоящие классы ввода-вывода и `IOException` — тема урока [Файлы и ввод-вывод](../files-and-io/).

## Middle: что происходит, когда сбоит несколько вещей

### try-with-resources в деталях

JLS §14.20.3 точно задаёт поведение:[^jls-14-20-3]

- Ресурсы инициализируются слева направо. Если инициализатор выбрасывает исключение, уже инициализированные ресурсы закрываются.
- Ресурсы закрываются в порядке, обратном инициализации, и только те, что были инициализированы значением, отличным от null.
- Исключение при закрытии одного ресурса не мешает закрыть остальные. Такое исключение становится *подавленным* (suppressed), если исключение уже было выброшено инициализатором, блоком `try` или закрытием другого ресурса.
- В операторе с блоками `catch` или `finally` все ресурсы закрыты (или была попытка их закрыть) до того, как выполнятся эти блоки.[^jls-14-20-3-2][^tut-twr]

Диаграмма показывает порядок для оператора с двумя ресурсами, блоком `catch` и блоком `finally`.[^jls-14-20-3][^jls-14-20-3-2]

```mermaid
flowchart TD
  init["Инициализировать A, затем B"] --> body["Выполнить блок try"]
  body -->|"завершается или выбрасывает"| closeB["Закрыть B"]
  closeB --> closeA["Закрыть A"]
  closeA -->|"исключения close подавляются в основное"| handle["Блок catch, если подходит"]
  handle --> fin["Блок finally"]
```

```java title="CloseOrder.java"
public class CloseOrder {
    static class Resource implements AutoCloseable {
        private final String name;
        private final boolean failOnClose;

        Resource(String name, boolean failOnClose) {
            this.name = name;
            this.failOnClose = failOnClose;
            System.out.println("open " + name);
        }

        @Override
        public void close() {
            System.out.println("close " + name);
            if (failOnClose) {
                throw new IllegalStateException("close failed: " + name);
            }
        }
    }

    public static void main(String[] args) {
        try (Resource connection = new Resource("connection", true);
             Resource statement = new Resource("statement", true)) {
            System.out.println("body");
            throw new IllegalArgumentException("insert failed");
        } catch (IllegalArgumentException e) {
            System.out.println("caught " + e.getMessage());
            for (Throwable suppressed : e.getSuppressed()) {
                System.out.println("  suppressed: " + suppressed.getMessage());
            }
        } finally {
            System.out.println("finally");
        }
    }
}
```

Вывод:

```text
open connection
open statement
body
close statement
close connection
caught insert failed
  suppressed: close failed: statement
  suppressed: close failed: connection
finally
```

Распространяется исключение из блока `try`; два исключения из `close` прикрепляются к нему и возвращаются методом `getSuppressed()`.[^tut-twr][^throwable-addsuppressed] Документация `Throwable.addSuppressed` объясняет, чем это отличается от причины (cause): причина — исключение, которое привело к другому, а здесь два независимых исключения возникают в соседних блоках, и распространиться может только одно.[^throwable-addsuppressed] Неперехваченное исключение печатает свои подавленные исключения с отступом под собственными фреймами:[^throwable-printstacktrace]

<!-- snippet -->
```text
Exception in thread "main" java.lang.IllegalArgumentException: insert failed
	at Uncaught.main(Uncaught.java:13)
	Suppressed: java.lang.IllegalStateException: close failed: connection
		at Uncaught$Resource.close(Uncaught.java:7)
		at Uncaught.main(Uncaught.java:12)
```

Что генерирует компилятор, JLS описывает в виде трансляции. Для одного ресурса она эквивалентна такому наброску, где `primary` — скрытая переменная:[^jls-14-20-3-1]

<!-- snippet -->
```java
final Resource r = new Resource(...);
Throwable primary = null;
try {
    // the try block
} catch (Throwable t) {
    primary = t;
    throw t;
} finally {
    if (r != null) {
        if (primary != null) {
            try {
                r.close();
            } catch (Throwable closeFailure) {
                primary.addSuppressed(closeFailure);
            }
        } else {
            r.close();
        }
    }
}
```

Поэтому, когда блок завершается нормально, а `close()` выбрасывает исключение, распространяется само исключение из `close`. Поскольку `close()` вызывается неявно, его проверяемые исключения считаются исключениями оператора: для ресурса, у которого `close()` объявлен как `throws Exception`, javac 17 сообщает `unreported exception Exception; must be caught or declared to be thrown` с пояснением `exception thrown from implicit call to close() on resource variable 'r'`. `AutoCloseable.close` объявлен с `throws Exception`, но его документация настоятельно рекомендует реализациям объявлять более конкретные исключения или не объявлять никаких, если закрытие не может завершиться неудачей, как делает `Resource.close()` выше.[^autocloseable-close] Переопределяющий метод может объявлять меньше проверяемых исключений, чем переопределяемый, именно это и делает такое возможным.[^jls-8-4-8-3]

Ещё два правила из того же раздела JLS и из JEP 213:

- **Начиная с Java 9 ресурсом может быть существующая переменная**, если она `final` или фактически финальная (effectively final): `try (lock) { ... }`. Java SE 7 требовал новой переменной для каждого ресурса; JEP 213 добавил это уточнение в JDK 9.[^jep-213][^jls-14-20-3] Для переменной, которой присваивают дважды, javac 17 сообщает `variable lock used as a try-with-resources resource neither final nor effectively final`.
- **Ресурс, равный `null`, не закрывается**, поэтому фабричный метод, который возвращает `null`, когда освобождать нечего, не приводит к `NullPointerException`.[^jls-14-20-3]

```java title="ExistingResource.java"
public class ExistingResource {
    static class Lock implements AutoCloseable {
        @Override
        public void close() {
            System.out.println("unlock");
        }
    }

    static Lock tryLock(boolean available) {
        return available ? new Lock() : null;
    }

    public static void main(String[] args) {
        Lock lock = tryLock(true);
        try (lock) {                                // Java 9+: an existing variable
            System.out.println("work under the lock");
        }
        try (Lock none = tryLock(false)) {         // null: close() is not called
            System.out.println("no lock: " + (none == null));
        }
    }
}
```

Вывод:

```text
work under the lock
unlock
no lock: true
```

`Closeable.close()` и `AutoCloseable.close()` различаются ещё и тем, что важно при написании своего ресурса: `Closeable.close` не должен иметь эффекта, если поток уже закрыт, а `AutoCloseable.close` не обязан быть идемпотентным, хотя реализациям настоятельно рекомендуется сделать его таким. Оба просят реализации, закрытие которых может завершиться неудачей, освободить нижележащие ресурсы и пометить себя закрытыми до того, как выбросить исключение.[^closeable-close][^autocloseable-close]

### Ловушки finally

Блок `finally`, который завершается внезапно (abruptly), например через `return` или `throw`, определяет, как завершится весь оператор `try`: если блок `try` выбросил исключение, а блок `finally` завершился внезапно по другой причине, исключение «отбрасывается и забывается».[^jls-14-20-2] Так ошибки исчезают из логов продакшена:

```java title="FinallyPitfalls.java"
public class FinallyPitfalls {
    static String returnInFinally() {
        try {
            throw new IllegalStateException("ledger write failed");
        } finally {
            return "OK";                  // the exception is discarded
        }
    }

    static void throwInFinally() {
        try {
            throw new IllegalStateException("ledger write failed");
        } finally {
            throw new IllegalArgumentException("unlock failed");   // replaces it
        }
    }

    static long balanceAfterFinally() {
        long balance = 100;
        try {
            return balance;               // the value 100 is already chosen
        } finally {
            balance = 0;                  // changes the variable, not the result
        }
    }

    public static void main(String[] args) {
        System.out.println(returnInFinally());
        try {
            throwInFinally();
        } catch (RuntimeException e) {
            System.out.println(e + ", suppressed " + e.getSuppressed().length);
        }
        System.out.println(balanceAfterFinally());
    }
}
```

Вывод:

```text
OK
java.lang.IllegalArgumentException: unlock failed, suppressed 0
100
```

- **`return` в `finally`** превращает неудавшуюся запись в журнал проводок в `"OK"`. Ничего не печатается и не логируется.
- **`throw` в `finally`** заменяет исходное исключение. В отличие от try-with-resources, обычный `finally` ничего не добавляет как подавленное: `getSuppressed()` пуст, а `ledger write failed` потеряно.[^jls-14-20-2] The Java Tutorials показывают ту же потерю на блоке `finally`, который вызывает `close()` после неудачного чтения.[^tut-twr]
- **Блок `finally` не может изменить уже вычисленное возвращаемое значение**: `return balance` вычисляет выражение в значение `100` и затем завершается внезапно с этим значением; блок `finally` меняет только переменную.[^jls-14-17] Он всё же мог бы заменить значение собственным `return`, потому что внезапное завершение блока `finally` может нарушить передачу управления, начатую `return`.[^jls-14-17]

По умолчанию javac 17 компилирует этот файл без единого предупреждения. С `-Xlint:finally` он сообщает `warning: [finally] finally clause cannot complete normally` для обоих первых методов.

Блок `finally` может вообще не выполниться, если JVM завершается, пока выполняется код `try` или `catch`.[^tut-finally] `System.exit` не возвращает управление и не выбрасывает исключение, то есть никогда не завершается ни нормально, ни внезапно, и `finally` вокруг него не выполняется.[^system-exit]

### Цепочки исключений: оборачивание на границах слоёв

Документация `Throwable` описывает основное применение *причины* (cause): класс построен поверх нижнего слоя, и его операция не удаётся, потому что не удалось что-то в нижнем слое. Позволить исключению нижнего слоя распространиться наружу там названо плохим дизайном: оно не связано с абстракцией верхнего слоя и, если оно проверяемое, привязывает API верхнего слоя к его реализации; выброс обёрнутого исключения, то есть исключения, содержащего причину, позволяет избежать обеих проблем.[^throwable] Причину задают через конструктор, который её принимает, или один раз через `initCause`.[^throwable][^throwable-initcause]

```java title="Chaining.java"
import java.sql.SQLException;

public class Chaining {
    static class PaymentStoreException extends RuntimeException {
        PaymentStoreException(String message, Throwable cause) {
            super(message, cause);
        }
    }

    static class JdbcPaymentRepository {                    // lower layer
        void insert(String paymentId) throws SQLException {
            throw new SQLException("Connection to db-1:5432 refused");
        }
    }

    static class PaymentService {                           // upper layer
        private final JdbcPaymentRepository repository = new JdbcPaymentRepository();

        void record(String paymentId) {
            try {
                repository.insert(paymentId);
            } catch (SQLException e) {
                throw new PaymentStoreException("cannot store payment " + paymentId, e);
            }
        }
    }

    public static void main(String[] args) {
        new PaymentService().record("P-42");
    }
}
```

Вывод:

```text
Exception in thread "main" Chaining$PaymentStoreException: cannot store payment P-42
	at Chaining$PaymentService.record(Chaining.java:23)
	at Chaining.main(Chaining.java:29)
Caused by: java.sql.SQLException: Connection to db-1:5432 refused
	at Chaining$JdbcPaymentRepository.insert(Chaining.java:12)
	at Chaining$PaymentService.record(Chaining.java:21)
	... 1 more
```

- **`Caused by:`** начинает трассировку причины. `... 1 more` означает, что оставшийся фрейм совпадает с нижним фреймом трассировки объемлющего исключения (`main`) и опущен, чтобы сократить вывод.[^throwable-printstacktrace]
- **Первопричина — внизу.** В длинной цепочке последний `Caused by:` — исходный сбой; первая строка говорит, что делал верхний слой.
- **Оборачивание без причины** (`new PaymentStoreException("cannot store payment " + paymentId)` без `e`) компилируется и теряет `SQLException` вместе с его сообщением и фреймами. `RuntimeException(Throwable cause)` и `RuntimeException(String, Throwable)` существуют с Java 1.4.[^runtimeexception-api]

### Собственные классы исключений

The Java Tutorials предлагают писать собственный класс исключения, если вам нужен тип, которого нет в платформе Java, если пользователям поможет отличать ваши исключения от исключений других поставщиков, если ваш код выбрасывает несколько связанных исключений или если ваш пакет должен быть самодостаточным.[^tut-creating] Они также рекомендуют заканчивать имя класса на `Exception`.[^tut-creating] Что в него входит:

- **Конструкторы.** По соглашению у класса throwable есть конструктор без аргументов и конструктор с сообщением, а класс, у исключений которого, скорее всего, будет причина, добавляет конструктор с причиной и конструктор с сообщением и причиной, делегирующие конструкторам `Throwable`, которые принимают причину.[^throwable]
- **Данные, а не только текст.** Поля вроде `paymentId` и причины отказа позволяют вызывающему коду реагировать на то, *почему* произошёл сбой, не разбирая `getMessage()`. У `PaymentDeclinedException` из слоя Senior такие поля есть.
- **Суперкласс, который говорит, проверяемое оно или нет.** Правило The Java Tutorials: «Если можно разумно ожидать, что клиент восстановится после исключения, сделайте его проверяемым. Если клиент ничего не может сделать для восстановления, сделайте его непроверяемым».[^tut-controversy] Они предупреждают, что наследовать все свои исключения от `RuntimeException` только ради того, чтобы обойти проверки компилятора, значит обходить смысл требования «перехвати или объяви».[^tut-controversy] Подклассы `Error` предназначены для серьёзных проблем, например таких, которые мешают работе JVM.[^tut-creating]
- **Без параметров типа.** Обобщённый класс не может наследовать `Throwable`, ни прямо, ни косвенно, потому что механизм catch в JVM работает только с необобщёнными классами.[^jls-8-1-2] Обобщения в целом — тема урока [Generics](../generics/).

### Правила компилятора для блоков catch

Компилятор отвергает блоки `catch`, которые никогда не смогут выполниться. javac 17 сообщает такие ошибки:[^jls-11-2-3][^jls-14-20]

| Вы написали | javac 17 сообщает | Правило |
|-----------|------------------|------|
| `catch (IOException e)` перед `catch (FileNotFoundException e)` | `exception FileNotFoundException has already been caught` | Блок `catch` не может идти после блока, который перехватывает тот же класс или суперкласс |
| `catch (Exception e)` перед `catch (NumberFormatException e)` | `exception NumberFormatException has already been caught` | То же правило, и для непроверяемых классов тоже |
| `catch (IOException e)` для блока `try`, который не может его выбросить | `exception IOException is never thrown in body of corresponding try statement` | Проверяемый класс исключения должен быть выбрасываемым блоком `try` |
| `catch (InterruptedException e)` вокруг `System.out.println` | `exception InterruptedException is never thrown in body of corresponding try statement` | То же правило |
| `catch (NumberFormatException \| IllegalArgumentException e)` | `Alternatives in a multi-catch statement cannot be related by subclassing` | Ни одна альтернатива не может быть подтипом другой |

`catch (Exception e)`, `catch (Throwable t)` и `catch (RuntimeException e)` компилируются вокруг любого кода: правило о проверяемых исключениях, которые не могут быть выброшены, не распространяется на `Exception` и его суперклассы и не применяется к непроверяемым классам.[^jls-11-2-3] Поэтому широкий `catch (Exception e)` может скрыть баг: The Java Tutorials отмечают, что слишком общие обработчики могут перехватывать исключения, которых программист не предвидел.[^tut-advantages]

### Переопределение и throws

Переопределяющий метод, в том числе реализующий метод интерфейса, не может объявлять больше проверяемых исключений, чем переопределяемый: каждое проверяемое исключение в его `throws` должно быть тем же классом, что одно из исключений в `throws` переопределяемого метода, или его подклассом.[^jls-8-4-8-3] Он может объявлять меньше исключений или ни одного и может выбрасывать любое непроверяемое исключение. Причина: вызывающий код, который держит ссылку типа супертипа, знает только контракт супертипа.[^jls-8-4-8-3] Ошибки компиляции разобраны в уроке [Наследование и полиморфизм](../../02-oop/inheritance-and-polymorphism/).

### Точный повторный выброс

Начиная с Java SE 7 компилятор точнее анализирует повторно выбрасываемые исключения, что позволяет методу объявлять более конкретные типы исключений.[^java7-rethrow] Он отслеживает, какие проверяемые исключения на самом деле может содержать повторно выбрасываемый параметр `catch`. Если параметр `final` или фактически финальный, `throw e` может выбросить только те проверяемые классы исключений, которые может выбросить блок `try`, которые может перехватить этот блок `catch` и которые не перехватывает ни один более ранний блок `catch` того же оператора `try`.[^jls-11-2-2]

```java title="Rethrow.java"
public class Rethrow {
    static class InsufficientFundsException extends Exception {
        InsufficientFundsException(String message) { super(message); }
    }

    static class AccountFrozenException extends Exception {
        AccountFrozenException(String message) { super(message); }
    }

    static void debit(String account, long cents) throws InsufficientFundsException, AccountFrozenException {
        if (account.startsWith("FROZEN")) throw new AccountFrozenException(account);
        if (cents > 10_000) throw new InsufficientFundsException(account + " needs " + cents);
        System.out.println("debited " + account);
    }

    static void transfer(String from, long cents) throws InsufficientFundsException, AccountFrozenException {
        try {
            debit(from, cents);
        } catch (Exception e) {                  // catches both, and any RuntimeException
            System.out.println("rolling back: " + e);
            throw e;                             // precise rethrow: no "throws Exception" needed
        }
    }

    public static void main(String[] args) {
        String[] accounts = {"ACC-1", "FROZEN-2"};
        for (String account : accounts) {
            try {
                transfer(account, 500);
            } catch (InsufficientFundsException | AccountFrozenException e) {
                System.out.println("rejected: " + e.getMessage());
            }
        }
    }
}
```

Вывод:

```text
debited ACC-1
rolling back: Rethrow$AccountFrozenException: FROZEN-2
rejected: FROZEN-2
```

`transfer` объявляет только два исключения, которые может выбросить `debit`, хотя повторно выбрасывает переменную типа `Exception`. Если блок `catch` присваивает что-то `e` до `throw e`, параметр перестаёт быть фактически финальным, точный анализ не применяется, и javac 17 сообщает `unreported exception Exception; must be caught or declared to be thrown`.[^jls-11-2-2][^java7-rethrow]

### Проверяемые исключения и лямбды

Тело лямбды может выбрасывать проверяемое исключение, только если его объявляет функциональный тип, который она реализует.[^jls-11-2-3] `Stream.map` принимает `Function`, а `Function.apply` не объявляет проверяемых исключений,[^stream-map][^function-api] поэтому `files.stream().map(file -> Files.readString(file))` не компилируется, ведь `Files.readString` выбрасывает `IOException`:[^files-readstring]

```text
Lambdas.java:11: error: unreported exception IOException; must be caught or declared to be thrown
                .map(file -> Files.readString(file))
                                             ^
```

Со ссылкой на метод, `.map(Files::readString)`, javac 17 сообщает `incompatible thrown types IOException in functional expression`. Обычный обходной путь — перехватить проверяемое исключение внутри лямбды и обернуть его в непроверяемое; для `IOException` в JDK есть `UncheckedIOException`, и сам `Files.list` оборачивает в него ошибки ввода-вывода, которые происходят после того, как он вернул результат.[^uncheckedioexception][^files-list] Лямбды и стримы — тема урока [Лямбды, функциональные интерфейсы и стримы](../lambdas-and-streams/).

## Senior: обработка ошибок в платёжном сервисе

### Доменные ошибки, некорректные запросы и технические сбои

Платёжные API разделяют сбои по тому, кто может на них отреагировать. API Stripe, например, сообщает `card_error` для карты, с которой нельзя списать деньги («самый частый тип ошибок, который вам стоит ожидать и обрабатывать»), `invalid_request_error` для некорректных параметров и `api_error` для прочих проблем, например временной проблемы с его серверами, которую он называет крайне редкой.[^stripe-errors] Сервис, который пишете вы, сталкивается с теми же видами сбоев, плюс со своими багами и ошибками JVM:

| Вид | Пример | Кто может отреагировать | Повторять тот же запрос? | Форма в Java по правилам выше |
|------|---------|-------------|-------------------------|-------------------------------------|
| Доменный исход | Карта отклонена, недостаточно средств | Клиент или вызывающий сервис | Нет: Stripe сообщает об отклонённой карте как об ошибке 4xx,[^stripe-errors] а клиентские ошибки не следует повторять тем же запросом[^aws-retries] | Проверяемое исключение с данными или значение-результат |
| Некорректный запрос | Сумма ≤ 0, неизвестная валюта | Код вызывающей стороны | Нет: клиентские ошибки не следует повторять тем же запросом[^aws-retries] | `IllegalArgumentException` или ошибка валидации |
| Технический сбой | Тайм-аут, отказ в соединении, HTTP 503 от эквайера | Возможно, время: сбой может быть временным | Только если он может пройти позже и операция идемпотентна[^aws-retries] | Непроверяемое исключение, оборачивающее причину |
| Баг | `NullPointerException`, `IllegalStateException` из-за неверного порядка вызовов | Разработчики | Нет | Непроверяемое; исправить код[^tut-controversy] |
| Сбой JVM | `OutOfMemoryError`, `StackOverflowError` | Эксплуатация | Нет | `Error`; см. ниже[^error-api] |

Колонка «Форма в Java» следует правилу The Java Tutorials, процитированному в слое Middle.[^tut-controversy] К тому же отказ по карте — не редкость: Stripe называет ошибки карт самыми частыми ошибками, которые нужно обрабатывать,[^stripe-errors] тогда как JLS описывает объявленные проверяемые исключения как документирование «редких и в остальном действительно исключительных условий».[^jls-8-4-6] Поэтому многие проекты возвращают отказ как значение, например как один из нескольких record-типов sealed-интерфейса ([Records, enums и sealed-типы](../../02-oop/records-enums-sealed/)), а исключения оставляют для сбоев. В любом случае вызывающий код должен уметь отличить отказ от технического сбоя, потому что повторять имеет смысл только второе.

### Трансляция на границе адаптера

Адаптер, который общается с эквайером, — то место, где низкоуровневые исключения встречаются с платёжным доменом. Здесь он превращает ответы и исключения ввода-вывода в два вида сбоев, которые понимает остальной сервис:

```java title="Checkout.java"
import java.io.IOException;
import java.net.ConnectException;
import java.net.SocketTimeoutException;

public class Checkout {
    // A domain outcome the caller can act on: checked, carries data, not just text
    static class PaymentDeclinedException extends Exception {
        final String paymentId;
        final String reason;

        PaymentDeclinedException(String paymentId, String reason) {
            super("payment " + paymentId + " declined: " + reason);
            this.paymentId = paymentId;
            this.reason = reason;
        }
    }

    // A technical failure, translated at the adapter boundary: unchecked, keeps the cause
    static class AcquirerUnavailableException extends RuntimeException {
        final boolean requestMayHaveArrived;

        AcquirerUnavailableException(String message, Throwable cause, boolean requestMayHaveArrived) {
            super(message, cause);
            this.requestMayHaveArrived = requestMayHaveArrived;
        }
    }

    static class AcquirerClient {                                 // stands in for an HTTP client
        String authorize(String paymentId, String pan, long cents) throws IOException {
            if (cents == 1_300) throw new SocketTimeoutException("Read timed out");
            if (cents == 1_400) throw new ConnectException("Connection refused");
            return cents > 50_000 ? "DECLINED insufficient_funds" : "APPROVED A-" + paymentId;
        }
    }

    static class AcquirerGateway {                                // the adapter
        private final AcquirerClient client = new AcquirerClient();

        String authorize(String paymentId, String pan, long cents) throws PaymentDeclinedException {
            String response;
            try {
                response = client.authorize(paymentId, pan, cents);
            } catch (ConnectException e) {                        // no connection: nothing was sent
                throw new AcquirerUnavailableException("acquirer unreachable, payment " + paymentId, e, false);
            } catch (IOException e) {                             // e.g. a read timeout: unknown outcome
                throw new AcquirerUnavailableException("acquirer I/O failure, payment " + paymentId, e, true);
            }
            if (response.startsWith("DECLINED ")) {
                throw new PaymentDeclinedException(paymentId, response.substring(9));
            }
            return response.substring(9);
        }
    }

    public static void main(String[] args) {
        AcquirerGateway gateway = new AcquirerGateway();
        long[] amounts = {2_500, 90_000, 1_300, 1_400};
        for (int i = 0; i < amounts.length; i++) {
            String id = "P-" + (i + 1);
            try {
                String authCode = gateway.authorize(id, "4111111111111111", amounts[i]);
                System.out.println(id + " approved, auth code " + authCode);
            } catch (PaymentDeclinedException e) {
                System.out.println(id + " declined, reason " + e.reason);
            } catch (AcquirerUnavailableException e) {
                System.out.println(e.getMessage() + "; may have arrived: " + e.requestMayHaveArrived
                        + "; cause: " + e.getCause());
            }
        }
    }
}
```

Вывод:

```text
P-1 approved, auth code A-P-1
P-2 declined, reason insufficient_funds
acquirer I/O failure, payment P-3; may have arrived: true; cause: java.net.SocketTimeoutException: Read timed out
acquirer unreachable, payment P-4; may have arrived: false; cause: java.net.ConnectException: Connection refused
```

Решения в этом адаптере:

- **Порядок catch следует иерархии классов.** `ConnectException` — это `IOException` (через `SocketException`), поэтому он должен идти первым; обратный порядок не компилируется.[^connectexception][^jls-11-2-3]
- **Тайм-аут — не сбой платежа.** `ConnectException` сигнализирует об ошибке при попытке установить соединение, обычно об отказе в соединении,[^connectexception] значит, ни один запрос не дошёл до эквайера. `SocketTimeoutException` сигнализирует о тайм-ауте при чтении из сокета,[^sockettimeoutexception] а он может случиться уже после того, как эквайер получил запрос и обработал его. Флаг сообщает вызывающему коду, какой это случай; любое другое `IOException` считается «мог дойти» — это осторожный выбор.
- **Повтор зависит от этого флага и от идемпотентности.** Статья Amazon Builders' Library о повторных попытках говорит, что API с побочными эффектами «небезопасно повторять, если они не обеспечивают идемпотентность», рекомендует задержку между попытками со случайным разбросом (backoff with jitter) и называет лучшей практикой Amazon повтор в одной точке стека, чтобы повторы на нескольких уровнях не перемножались.[^aws-retries] Для этого и существуют ключи идемпотентности Stripe: если произошла ошибка соединения, запрос с тем же ключом можно повторить, не выполнив операцию дважды.[^stripe-idempotency] Политики повторов — тема урока [Отказоустойчивость](../../10-distributed/resilience/), ключи идемпотентности — урока [Идемпотентные API](../../11-fintech/idempotent-apis/).
- **Причина сохраняется, тип API не протекает.** Вызывающие `AcquirerGateway` видят `AcquirerUnavailableException`, а не исключения HTTP-клиента, как рекомендует документация `Throwable` для многослойных архитектур, а исходное исключение остаётся доступным для логов.[^throwable]
- **Номер карты никогда не попадает в сообщение.** `authorize` получает номер карты (`pan`), но сообщения содержат только идентификатор платежа. Сообщения исключений попадают в логи, а иногда и в ответы, а OWASP Logging Cheat Sheet относит «данные банковского счёта или держателя платёжной карты» к данным, которые не следует включать в логи.[^owasp-logging]

Диаграмма показывает, где в таком сервисе каждое исключение создаётся, транслируется и обрабатывается.

```mermaid
flowchart LR
  http["HTTP-клиент выбрасывает IOException"] -->|"перехватывает и оборачивает"| adapter["AcquirerGateway выбрасывает AcquirerUnavailableException"]
  adapter -->|"распространяется через"| service["PaymentService: без catch"]
  service -->|"доходит до"| boundary["Контроллер или консьюмер: логирует один раз, формирует ответ"]
```

Сопоставление этих исключений с кодами состояния HTTP и форматом ответа об ошибке происходит на веб-границе, это тема уроков [Spring MVC](../../07-spring/spring-mvc/) и [Контракты API](../../07-spring/api-contracts/). Цель OWASP Error Handling Cheat Sheet для непредвиденных ошибок — общий ответ клиенту, а подробности логируются на сервере.[^owasp-error-handling] MITRE CWE-209 считает слабостью сообщения об ошибках, которые содержат конфиденциальную информацию об окружении, пользователях или связанных данных, и советует, чтобы сообщения содержали только минимум подробностей, полезных их адресату.[^cwe-209] Сообщения исключений пишутся для разработчиков и логов: сообщение `NullPointerException`, например, содержит подробности кода, а исходный код HotSpot описывает `-XX:-ShowCodeDetailsInExceptionMessages` как способ «улучшить приватность».[^jdk17u-globals][^jep-358]

### Никогда не глотайте, логируйте один раз

Пустой блок `catch` превращает сбой в тишину. Google Java Style Guide говорит: «Очень редко бывает правильно ничего не делать в ответ на перехваченное исключение»; типичные реакции, которые он называет, — залогировать его или, если оно считается невозможным, выбросить заново как `AssertionError`, а пустой блок требует комментария с объяснением.[^google-style] Противоположная ошибка — логировать в каждом слое и выбрасывать дальше:

```java title="LogAndRethrow.java"
public class LogAndRethrow {
    static void log(String layer, Exception e) {
        System.out.println("ERROR [" + layer + "] " + e);
    }

    static void callAcquirer() {
        throw new IllegalStateException("acquirer returned HTTP 503 for payment P-7");
    }

    static void gateway() {
        try { callAcquirer(); } catch (RuntimeException e) { log("gateway", e); throw e; }
    }

    static void service() {
        try { gateway(); } catch (RuntimeException e) { log("service", e); throw e; }
    }

    public static void main(String[] args) {
        try {
            service();
        } catch (RuntimeException e) {               // the boundary: answer the request
            log("controller", e);
        }
    }
}
```

Вывод:

```text
ERROR [gateway] java.lang.IllegalStateException: acquirer returned HTTP 503 for payment P-7
ERROR [service] java.lang.IllegalStateException: acquirer returned HTTP 503 for payment P-7
ERROR [controller] java.lang.IllegalStateException: acquirer returned HTTP 503 for payment P-7
```

Один сбой дал три записи об ошибке, и алерт, который считает ошибки, посчитает его трижды. Блоки `catch` в `gateway` и `service` не добавляют информации: трассировка стека исключения уже содержит фреймы каждого метода, через который оно прошло.[^throwable-getstacktrace] Если логировать исключение вместе со всей цепочкой причин только там, где оно обрабатывается (на границе, которая отвечает на запрос или отбрасывает сообщение), каждый сбой даёт одну запись. Как логировать исключения, с какими уровнями и контекстом, — тема урока [Отладка и логирование](../../05-tooling/debugging-and-logging/).

Ещё одно место, где вид исключения меняет поведение: в конфигурации по умолчанию Spring откатывает транзакцию только для непроверяемых исключений (`RuntimeException` и `Error`); проверяемое исключение, выброшенное из транзакционного метода, не вызывает отката, если этого не требует правило отката.[^spring-rollback] Поэтому проверяемое `PaymentDeclinedException`, выброшенное после обновления журнала проводок в той же транзакции, по умолчанию фиксирует это обновление. Правила отката разобраны в уроке [Транзакции в Spring](../../07-spring/spring-transactions/).

### Во что обходится исключение, и исключения без трассировки стека

Создание throwable вызывает `fillInStackTrace()`, который записывает в объект текущее состояние фреймов стека потока.[^throwable-ctor] Чем глубже стек, тем больше фреймов записывается. У `Throwable` есть защищённый конструктор, который это отключает, `Throwable(String message, Throwable cause, boolean enableSuppression, boolean writableStackTrace)`, и у `RuntimeException` есть такой же защищённый конструктор для его подклассов.[^throwable-ctor4][^runtimeexception-api]

```java title="StackCost.java"
public class StackCost {
    static class LightException extends RuntimeException {
        LightException(String message) {
            super(message, null, false, false);    // no suppression, no stack trace
        }
    }

    static Throwable createAtDepth(int depth, boolean light) {
        if (depth > 0) {
            return createAtDepth(depth - 1, light);
        }
        return light ? new LightException("light") : new RuntimeException("regular");
    }

    public static void main(String[] args) {
        for (int depth : new int[] {10, 500}) {
            Throwable regular = createAtDepth(depth, false);
            Throwable light = createAtDepth(depth, true);
            System.out.println("depth " + depth + ": regular " + regular.getStackTrace().length
                    + " frames, light " + light.getStackTrace().length + " frames");
        }
        Throwable light = new LightException("light");
        light.addSuppressed(new RuntimeException("ignored"));
        System.out.println("light suppressed: " + light.getSuppressed().length);
    }
}
```

Вывод:

```text
depth 10: regular 12 frames, light 0 frames
depth 500: regular 502 frames, light 0 frames
light suppressed: 0
```

Если `writableStackTrace` равен `false`, `getStackTrace()` возвращает массив нулевой длины, а при отключённом подавлении `addSuppressed` не имеет эффекта.[^throwable-ctor4] Документация говорит, что остальные конструкторы считают подавление включённым, а трассировку стека записываемой, что отключать подавление следует только в исключительных обстоятельствах, и называет один случай, когда такие неизменяемые throwable уместны: объект исключения, который многократно перехватывают и выбрасывают заново, «например, чтобы реализовать передачу управления между двумя подсистемами».[^throwable-ctor4] Цена — диагностика: исключение без фреймов не может сказать, откуда оно пришло. Чтобы узнать, важен ли обход стека для конкретного сервиса, измеряйте ([Бенчмаркинг](../../09-jvm/benchmarking/)), а не предполагайте.

JVM и сама иногда выбрасывает исключения без трассировки стека. Когда компилятор C2 в HotSpot компилирует код, в котором часто выбрасывается неявное исключение (`NullPointerException` из проверки на null, `ArithmeticException` из деления на ноль, `ArrayIndexOutOfBoundsException`, `ArrayStoreException` или `ClassCastException`), он может выбрасывать вместо него заранее созданный экземпляр с очищенным сообщением и без трассировки стека. Этим управляет опция `-XX:+OmitStackTraceInFastThrow`, включённая по умолчанию и описанная как «Omit backtraces for some 'hot' exceptions in optimized code».[^jdk17u-graphkit][^jdk17u-globals] API `NullPointerException` это допускает: такие объекты «могут создаваться виртуальной машиной так, как если бы подавление было отключено и/или трассировка стека была незаписываемой».[^npe-api]

```java title="FastThrow.java"
public class FastThrow {
    static int length(String currency) {
        return currency.length();
    }

    public static void main(String[] args) {
        boolean firstPrinted = false;
        for (int i = 0; i < 1_000_000; i++) {
            try {
                length(null);
            } catch (NullPointerException e) {
                if (!firstPrinted) {
                    System.out.println("first: " + e.getMessage() + ", frames " + e.getStackTrace().length);
                    firstPrinted = true;
                } else if (e.getStackTrace().length == 0) {
                    System.out.println("later: " + e.getMessage() + ", frames " + e.getStackTrace().length);
                    return;
                }
            }
        }
        System.out.println("every exception had a stack trace");
    }
}
```

Вывод на JDK 17 HotSpot с опциями по умолчанию (на этой машине перемена наступила примерно через 5 600 итераций; это число меняется от запуска к запуску):

```text
first: Cannot invoke "String.length()" because "<parameter1>" is null, frames 2
later: null, frames 0
```

С `java -XX:-OmitStackTraceInFastThrow FastThrow` каждое исключение сохраняет сообщение и фреймы, и программа печатает `first: ...` и `every exception had a stack trace`. В продакшене это выглядит как лог, полный строк `java.lang.NullPointerException` без сообщения и без строк `at`. Ранние случаи того же сбоя, до компиляции метода, ещё имеют полные трассировки, поэтому ищите в логах назад до первого из них; или перезапустите с `-XX:-OmitStackTraceInFastThrow` на время расследования, смирившись с тем, что каждое такое исключение снова платит за свою трассировку стека.

### InterruptedException: восстановите флаг

`InterruptedException` выбрасывается, когда поток ждёт, спит или иначе занят и его прерывают до или во время этого действия.[^interruptedexception-api] Когда его выбрасывает `Thread.sleep`, статус прерывания (interrupted status) потока сбрасывается.[^thread-sleep] Код, который его перехватывает и не может выбросить дальше, потому что его собственный метод его не объявляет, должен «прервать себя снова» с помощью `Thread.currentThread().interrupt()`, чтобы код выше по стеку всё ещё видел запрос на остановку.[^thread-primitive-deprecation] Цикл повторных попыток — типичное место, где здесь ошибаются:

```java title="Interrupts.java"
public class Interrupts {
    static boolean backOff(long millis) {             // false: stop retrying
        try {
            Thread.sleep(millis);
            return true;
        } catch (InterruptedException e) {
            System.out.println("in catch, interrupted: " + Thread.currentThread().isInterrupted());
            Thread.currentThread().interrupt();       // restore the flag for the caller
            return false;
        }
    }

    public static void main(String[] args) {
        Thread.currentThread().interrupt();           // e.g. the executor is shutting down
        boolean retry = backOff(1_000);
        System.out.println("retry: " + retry);
        System.out.println("after restore, interrupted: " + Thread.currentThread().isInterrupted());
    }
}
```

Вывод:

```text
in catch, interrupted: false
retry: false
after restore, interrupted: true
```

`catch (InterruptedException e) {}` или `catch (Exception e)`, который логирует и продолжает повторять, теряет прерывание, и сервис, который останавливается, продолжает работать над запросами, от которых ему велели отказаться. По той же причине реализациям `AutoCloseable.close` настоятельно советуют не выбрасывать `InterruptedException`: если бы оно было подавлено, вероятны сбои во время выполнения.[^autocloseable-close] Прерывание в целом разобрано в уроке [Потоки](../../08-concurrency/threads/).

### Ошибки, которые не нужно перехватывать

`Error` обозначает серьёзные проблемы, которые разумное приложение не должно пытаться перехватывать.[^error-api] `VirtualMachineError` и его подклассы `OutOfMemoryError` и `StackOverflowError` означают, что JVM сломана или исчерпала ресурсы, необходимые для продолжения работы.[^vme-api] Почему перехват `StackOverflowError` может оставить структуры данных в несогласованном состоянии, показано в уроке [Методы и передача параметров](../../01-basics/methods/). Что из этого следует для сервиса:

- **`catch (Throwable t)` и `catch (Error e)` в обработчиках запросов перехватывают и `OutOfMemoryError`**, и следующий запрос выполняется в JVM, которая исчерпала ресурсы, нужные ей для продолжения работы.[^vme-api] Обработчик уровня запроса, который перехватывает `Exception`, пропускает ошибки дальше, потому что `Error` не подкласс `Exception`.[^jls-11-1-1]
- **`OutOfMemoryError` может прийти без трассировки стека**: его объекты могут создаваться так, как если бы трассировка стека была незаписываемой.[^oome-api] Полезное свидетельство — дамп кучи: `-XX:+HeapDumpOnOutOfMemoryError` записывает его, когда выбрасывается ошибка (по умолчанию выключено), а `-XX:OnOutOfMemoryError` выполняет команду, когда она выбрасывается впервые.[^java17-tool] В HotSpot есть также `-XX:+ExitOnOutOfMemoryError`, который заставляет JVM завершиться при первой ошибке нехватки памяти, выброшенной JVM, и `-XX:+CrashOnOutOfMemoryError`, который заставляет её аварийно остановиться с журналом ошибок и дампом ядра; оба выключены по умолчанию.[^jdk17u-globals] Проблемы с памятью — тема урока [Память JVM](../../09-jvm/memory-areas/).
- **JLS не запрещает перехватывать ошибки**: он говорит, что сложные программы могут захотеть перехватить некоторые из них и попытаться восстановиться.[^jls-11-2] Такой код должен исходить из того, что говорит документация `VirtualMachineError`: JVM может быть сломана.[^vme-api]

### Спор о проверяемых исключениях

Здесь на собеседовании спрашивают мнение, поэтому знайте, чьё мнение чьё:

- **Разработчики языка Java**: объявление проверяемых исключений позволяет компилятору убедиться, что код обработки существует, а объявление исключений времени выполнения «было бы просто раздражителем для программистов».[^jls-8-4-6][^jls-11-2] The Java Tutorials добавляют процитированное выше правило «может восстановиться или нет».[^tut-controversy]
- **Андерс Хейлсберг** (Anders Hejlsberg), ведущий архитектор C#, в интервью 2003 года назвал две проблемы проверяемых исключений: версионируемость («Добавление нового исключения в throws в новой версии ломает клиентский код») и масштабируемость в больших системах, где объявление исключений «просто выходит из-под контроля». Он также заметил, что во многих случаях вызывающий код вообще не собирается обрабатывать эти исключения и полагается на обработчик нижнего уровня вокруг своего цикла сообщений.[^hejlsberg]
- **Kotlin** считает все исключения непроверяемыми и предоставляет `@Throws` для взаимодействия с Java.[^kotlin-exceptions]
- **Сам JDK** добавил `UncheckedIOException` («Оборачивает `IOException` в непроверяемое исключение») в Java 8, и методы, возвращающие стримы, такие как `Files.list`, выбрасывают его при ошибках ввода-вывода, которые происходят после того, как они вернули результат.[^uncheckedioexception][^files-list]

Довод о версионируемости касается совместимости на уровне исходного кода: изменения в `throws` не нарушают совместимость с уже существующими двоичными файлами, потому что эти объявления проверяются только при компиляции,[^jls-13-4-21] но вызывающий код, который перекомпилируют против метода, объявившего новое проверяемое исключение, перестаёт компилироваться, пока не перехватит или не объявит его.[^jls-11-2-3] Одна позиция, которую можно отстаивать на собеседовании (это мнение, а не правило): проверяемые исключения подходят для сбоев, которые непосредственный вызывающий код может и должен обработать; непроверяемые — для сбоев, которые может обработать только граница далеко вверху по стеку; и какой бы выбор ни сделала кодовая база, правила выше (сохранять причину, транслировать на границах, никогда не глотать, логировать один раз) важнее самого выбора.

## Частые ошибки и заблуждения

- **«Исключения, наследующие `Exception`, непроверяемые, если я их не объявляю».** Любой подкласс `Exception`, который не является `RuntimeException`, — проверяемый, нравится вам это или нет; компилятор требует его перехватить или объявить.[^jls-11-1-1][^jls-11-2-3]
- **«`throw` и `throws` — одно ключевое слово в двух местах».** `throw` — оператор, который выбрасывает объект; `throws` — часть объявления метода или конструктора, перечисляющая проверяемые исключения.[^jls-14-18][^jls-8-4-6]
- **«`catch (Exception e)` перехватывает всё».** Он не перехватывает `Error`, такие как `OutOfMemoryError` или `StackOverflowError`, потому что они не `Exception`; а там, где перехватывает, он перехватывает и баги, обрабатывать которые никто не планировал.[^jls-11-1-1][^tut-advantages]
- **«`finally` выполняется всегда».** Он выполняется, когда управление выходит из блока `try`, но не тогда, когда JVM завершается раньше, как при `System.exit`.[^tut-finally][^system-exit]
- **«`return` в `finally` безвреден».** Он молча отбрасывает любое исключение, которое распространялось.[^jls-14-20-2]
- **«Исключение в `close()` заменяет исключение из блока try».** В try-with-resources распространяется исключение блока try, а исключение `close` подавляется в него; исходное исключение теряет только написанный вручную `finally`.[^jls-14-20-3][^tut-twr]
- **«В try-with-resources блок catch выполняется до закрытия ресурса».** Все ресурсы закрываются до выполнения `catch` и `finally`.[^jls-14-20-3-2]
- **«Ресурсы закрываются в том порядке, в котором открывались».** В обратном порядке.[^jls-14-20-3]
- **«Оборачивание исключения теряет исходную трассировку стека».** Только если не передать причину; с ней трассировка печатает `Caused by:` с исходными фреймами.[^throwable][^throwable-printstacktrace]
- **«Переопределяющий метод может объявлять любые нужные ему исключения».** Он не может объявлять проверяемые исключения, которых не допускает переопределяемый метод; непроверяемые разрешены всегда.[^jls-8-4-8-3]
- **«Порядок блоков `catch` не важен».** Блок после блока, перехватывающего суперкласс, — ошибка компиляции, потому что он никогда не смог бы выполниться.[^jls-11-2-3]
- **«У каждого исключения есть трассировка стека».** HotSpot может выбрасывать «горячие» неявные исключения без неё, и у throwable, созданного с `writableStackTrace = false`, её нет.[^jdk17u-graphkit][^throwable-ctor4]
- **«Перехватить `InterruptedException` и продолжить — нормально».** Когда оно выбрасывается, статус прерывания сбрасывается; без `Thread.currentThread().interrupt()` запрос на остановку теряется.[^thread-sleep][^thread-primitive-deprecation]
- **«Любой неудавшийся платёжный вызов можно повторить».** За тайм-аутом чтения может скрываться обработанный запрос, а Amazon Builders' Library считает запросы с побочными эффектами безопасными для повтора, только когда они обеспечивают идемпотентность.[^aws-retries][^sockettimeoutexception]

## На собеседовании

### Junior

- В чём разница между проверяемыми и непроверяемыми исключениями? Приведите пример каждого.
- В чём разница между `throw` и `throws`?
- Что такое `Error`, `Exception` и `RuntimeException` и как они связаны?
- Всегда ли выполняется `finally`? Когда нет?
- Что делает try-with-resources и какие объекты в нём можно использовать?
- Прочитайте эту трассировку стека: где произошло исключение и какая строка нашего кода к нему привела?

### Middle

- В блоке try-with-resources выброшено исключение, и `close()` тоже выбрасывает. Какое из них получит вызывающий код и где второе?
- Что произойдёт, если блок `finally` содержит `return`?
- Зачем оборачивать исключение и что вы теряете, если обернёте его без причины?
- Когда создавать собственный класс исключения и должно ли оно быть проверяемым или непроверяемым?
- Может ли переопределяющий метод выбрасывать проверяемое исключение, которое не объявляет переопределяемый метод? Почему нет?
- Почему `catch (IOException e)` не компилируется вокруг кода, который не может его выбросить, а `catch (Exception e)` компилируется?
- Почему нельзя вызвать метод, выбрасывающий `IOException`, внутри `stream.map(...)`?

### Senior

- Спроектируйте обработку ошибок эндпоинта авторизации платежа: какие бывают сбои, какие из них повторяются, что видит клиент и что логируется?
- Вызов эквайера завершился по тайм-ауту. Повторите ли вы его? Что нужно, чтобы повторить безопасно?
- В логах продакшена тысячи строк `java.lang.NullPointerException` без сообщения и без трассировки стека. Что происходит и как найти причину?
- Ваша команда логирует каждое исключение в каждом слое, прежде чем выбросить его дальше. Какие проблемы это создаёт?
- Что вы делаете, когда перехватываете `InterruptedException` в коде, который не может выбросить его дальше?
- Должен ли сервис перехватывать `OutOfMemoryError`? Что вы настроили бы вместо этого?
- Проверяемые исключения: хорошо это или плохо? Отстаивайте свою позицию.

## Проверьте себя

### Junior

- [ ] Я могу нарисовать иерархию `Throwable` и сказать, какие классы проверяемые
- [ ] Я могу написать метод, который выбрасывает и объявляет проверяемое исключение, и вызвать его с try/catch/finally и multi-catch
- [ ] Я могу прочитать трассировку стека и найти в ней первую строку своего кода
- [ ] Я могу закрыть ресурс с помощью try-with-resources

### Middle

- [ ] Я могу предсказать вывод, когда выбрасывают и блок try, и несколько вызовов `close()`, и найти подавленные исключения
- [ ] Я могу объяснить, что `return` и `throw` в `finally` делают с летящим исключением
- [ ] Я могу обернуть исключение на границе слоя вместе с причиной и прочитать получившуюся трассировку с `Caused by:`
- [ ] Я могу объяснить ошибки компиляции для порядка catch, недостижимых блоков catch, multi-catch и переопределения и использовать точный повторный выброс

### Senior

- [ ] Я могу разделить сбои сервиса на доменные ошибки, некорректные запросы, технические сбои, баги и ошибки JVM и сказать, какие из них повторяются и как
- [ ] Я могу спроектировать, где исключения транслируются, обрабатываются и логируются, и не допустить данных карт в сообщениях
- [ ] Я могу диагностировать исключения без трассировки стека и объяснить, во что обходится её запись
- [ ] Я могу правильно обрабатывать `InterruptedException` и `Error` и аргументировать обе стороны спора о проверяемых исключениях

## Что почитать дальше

- [The Java Language Specification, Chapter 11: Exceptions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html): виды исключений, проверка при компиляции и обработка во время выполнения.
- [JLS §14.20, The try statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20): `catch`, `finally` и try-with-resources с точной трансляцией.
- [Throwable (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html): причины, подавленные исключения и форматы трассировки стека.
- [The Java Tutorials: Exceptions](https://docs.oracle.com/javase/tutorial/essential/exceptions/index.html): весь раздел, включая «Unchecked Exceptions: The Controversy».
- [JEP 358: Helpful NullPointerExceptions](https://openjdk.org/jeps/358): как JVM вычисляет сообщение о null.
- [Amazon Builders' Library: Timeouts, retries, and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter): когда повторы помогают и когда вредят.

[^jls-11]: [Java Language Specification, Java SE 21, Chapter 11 Exceptions (introduction)](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html)
[^jls-11-1-1]: [Java Language Specification, Java SE 21, §11.1.1 The Kinds of Exceptions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.1.1)
[^jls-11-2]: [Java Language Specification, Java SE 21, §11.2 Compile-Time Checking of Exceptions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.2)
[^jls-11-2-2]: [Java Language Specification, Java SE 21, §11.2.2 Exception Analysis of Statements](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.2.2)
[^jls-11-2-3]: [Java Language Specification, Java SE 21, §11.2.3 Exception Checking](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.2.3)
[^jls-11-3]: [Java Language Specification, Java SE 21, §11.3 Run-Time Handling of an Exception](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.3)
[^jls-14-17]: [Java Language Specification, Java SE 21, §14.17 The `return` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.17)
[^jls-14-18]: [Java Language Specification, Java SE 21, §14.18 The `throw` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.18)
[^jls-14-20]: [Java Language Specification, Java SE 21, §14.20 The `try` statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20)
[^jls-14-20-2]: [Java Language Specification, Java SE 21, §14.20.2 Execution of `try`-`finally` and `try`-`catch`-`finally`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20.2)
[^jls-14-20-3]: [Java Language Specification, Java SE 21, §14.20.3 `try`-with-resources](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20.3)
[^jls-14-20-3-1]: [Java Language Specification, Java SE 21, §14.20.3.1 Basic `try`-with-resources](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20.3.1)
[^jls-14-20-3-2]: [Java Language Specification, Java SE 21, §14.20.3.2 Extended `try`-with-resources](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20.3.2)
[^jls-8-1-2]: [Java Language Specification, Java SE 21, §8.1.2 Generic Classes and Type Parameters](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.2)
[^jls-8-4-6]: [Java Language Specification, Java SE 21, §8.4.6 Method Throws](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.6)
[^jls-8-4-8-3]: [Java Language Specification, Java SE 21, §8.4.8.3 Requirements in Overriding and Hiding](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.3)
[^jls-13-4-21]: [Java Language Specification, Java SE 21, §13.4.21 Method and Constructor Throws](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.21)
[^throwable]: [Throwable (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html)
[^throwable-ctor]: [Throwable (Java SE 21 API): `Throwable()` and `fillInStackTrace()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#%3Cinit%3E())
[^throwable-ctor4]: [Throwable (Java SE 21 API): `Throwable(String, Throwable, boolean, boolean)`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#%3Cinit%3E(java.lang.String,java.lang.Throwable,boolean,boolean))
[^throwable-addsuppressed]: [Throwable (Java SE 21 API): `addSuppressed(Throwable)` and `getSuppressed()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#addSuppressed(java.lang.Throwable))
[^throwable-printstacktrace]: [Throwable (Java SE 21 API): `printStackTrace()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#printStackTrace())
[^throwable-getstacktrace]: [Throwable (Java SE 21 API): `getStackTrace()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#getStackTrace())
[^throwable-initcause]: [Throwable (Java SE 21 API): `initCause(Throwable)`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#initCause(java.lang.Throwable))
[^throwable-tostring]: [Throwable (Java SE 21 API): `toString()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#toString())
[^runtimeexception-api]: [RuntimeException (Java SE 21 API): class description and constructors](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/RuntimeException.html)
[^error-api]: [Error (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Error.html)
[^vme-api]: [VirtualMachineError (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/VirtualMachineError.html)
[^oome-api]: [OutOfMemoryError (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/OutOfMemoryError.html)
[^npe-api]: [NullPointerException (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/NullPointerException.html)
[^iae-api]: [IllegalArgumentException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/IllegalArgumentException.html)
[^ise-api]: [IllegalStateException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/IllegalStateException.html)
[^nfe-api]: [NumberFormatException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/NumberFormatException.html)
[^arithmeticexception-api]: [ArithmeticException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ArithmeticException.html)
[^aioobe-api]: [ArrayIndexOutOfBoundsException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ArrayIndexOutOfBoundsException.html)
[^integer-parseint]: [Integer.parseInt(String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#parseInt(java.lang.String))
[^autocloseable]: [AutoCloseable (Java SE 21 API): interface description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/AutoCloseable.html)
[^autocloseable-close]: [AutoCloseable.close() (Java SE 21 API): API Note](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/AutoCloseable.html#close())
[^closeable-close]: [Closeable.close() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/Closeable.html#close())
[^uncheckedioexception]: [UncheckedIOException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/UncheckedIOException.html)
[^files-readstring]: [Files.readString(Path) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/Files.html#readString(java.nio.file.Path))
[^files-list]: [Files.list(Path) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/Files.html#list(java.nio.file.Path))
[^stream-map]: [Stream.map(Function) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#map(java.util.function.Function))
[^function-api]: [Function (Java SE 21 API): `apply(T)`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/function/Function.html#apply(T))
[^connectexception]: [ConnectException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/ConnectException.html)
[^sockettimeoutexception]: [SocketTimeoutException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/SocketTimeoutException.html)
[^interruptedexception-api]: [InterruptedException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/InterruptedException.html)
[^thread-sleep]: [Thread.sleep(long) (Java SE 21 API): Throws](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html#sleep(long))
[^threadgroup-uncaught]: [ThreadGroup.uncaughtException(Thread, Throwable) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ThreadGroup.html#uncaughtException(java.lang.Thread,java.lang.Throwable))
[^stacktraceelement-tostring]: [StackTraceElement.toString() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StackTraceElement.html#toString())
[^system-exit]: [System.exit(int) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html#exit(int))
[^thread-primitive-deprecation]: [Java SE 21: Java Thread Primitive Deprecation, "How do I stop a thread that waits for long periods"](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/doc-files/threadPrimitiveDeprecation.html)
[^tut-definition]: [The Java Tutorials: What Is an Exception? (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/exceptions/definition.html)
[^tut-catchorspecify]: [The Java Tutorials: The Catch or Specify Requirement (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/exceptions/catchOrDeclare.html)
[^tut-catch]: [The Java Tutorials: The catch Blocks, "Catching More Than One Type of Exception" (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/exceptions/catch.html)
[^tut-finally]: [The Java Tutorials: The finally Block (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/exceptions/finally.html)
[^tut-twr]: [The Java Tutorials: The try-with-resources Statement (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/exceptions/tryResourceClose.html)
[^tut-creating]: [The Java Tutorials: Creating Exception Classes (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/exceptions/creating.html)
[^tut-controversy]: [The Java Tutorials: Unchecked Exceptions, The Controversy (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/exceptions/runtime.html)
[^tut-advantages]: [The Java Tutorials: Advantages of Exceptions, "Grouping and Differentiating Error Types" (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/exceptions/advantages.html)
[^jep-358]: [JEP 358: Helpful NullPointerExceptions (JDK 14)](https://openjdk.org/jeps/358)
[^jdk-8233014]: [JDK-8233014: Enable ShowCodeDetailsInExceptionMessages by default (fixed in JDK 15)](https://bugs.openjdk.org/browse/JDK-8233014)
[^java17-npe]: [JDK 17 Tool Specifications: java, Advanced Runtime Options (`-XX:+ShowCodeDetailsInExceptionMessages`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-runtime-options-for-java)
[^java17-tool]: [JDK 17 Tool Specifications: java, Advanced Serviceability Options (`-XX:+HeapDumpOnOutOfMemoryError`) and Advanced Runtime Options (`-XX:OnOutOfMemoryError`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-serviceability-options-for-java)
[^java7-rethrow]: [Java SE 7 technotes: Catching Multiple Exception Types and Rethrowing Exceptions with Improved Type Checking](https://docs.oracle.com/javase/7/docs/technotes/guides/language/catch-multiple.html)
[^jep-213]: [JEP 213: Milling Project Coin (JDK 9), effectively-final variables as try-with-resources resources](https://openjdk.org/jeps/213)
[^jdk17u-globals]: [OpenJDK jdk17u, `globals.hpp`: `OmitStackTraceInFastThrow`, `ShowCodeDetailsInExceptionMessages`, `ExitOnOutOfMemoryError`, `CrashOnOutOfMemoryError`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/globals.hpp)
[^jdk17u-graphkit]: [OpenJDK jdk17u, `graphKit.cpp`: `GraphKit::builtin_throw` (preallocated exceptions for hot throws)](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/opto/graphKit.cpp)
[^spring-rollback]: [Spring Framework Reference: Rolling Back a Declarative Transaction](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/rolling-back.html)
[^kotlin-exceptions]: [Kotlin documentation: Exceptions, "Kotlin treats all exceptions as unchecked"](https://kotlinlang.org/docs/exceptions.html)
[^stripe-errors]: [Stripe API Reference: Errors (error types)](https://docs.stripe.com/api/errors)
[^stripe-idempotency]: [Stripe API Reference: Idempotent requests](https://docs.stripe.com/api/idempotent_requests)
[^owasp-logging]: [OWASP Logging Cheat Sheet, "Data to exclude"](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
[^owasp-error-handling]: [OWASP Error Handling Cheat Sheet, Objective](https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html)
[^cwe-209]: [MITRE CWE-209: Generation of Error Message Containing Sensitive Information](https://cwe.mitre.org/data/definitions/209.html)
[^aws-retries]: [Amazon Builders' Library: Timeouts, retries, and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter)
[^google-style]: [Google Java Style Guide, §6.2 Caught exceptions: not ignored](https://google.github.io/styleguide/javaguide.html#s6.2-caught-exceptions)
[^hejlsberg]: [Bill Venners with Bruce Eckel: The Trouble with Checked Exceptions, a conversation with Anders Hejlsberg, Part II (Artima, 2003)](https://www.artima.com/articles/the-trouble-with-checked-exceptions)
