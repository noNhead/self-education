---
topic: java.core-apis.exceptions
lang: ru
translation_of: questions.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-29
  checked_by: [verify-content]
---

# Вопросы: исключения и обработка ошибок

> Ответьте на каждый вопрос, прежде чем открывать **Ответ**. Вопросы идут от уровня junior к senior, как и урок.

## `which-are-checked` Какие исключения проверяемые?

Какие из этих классов исключений **проверяемые**, то есть метод, который может их выбросить, должен перехватить их или объявить в своём `throws`? Выберите все подходящие варианты.

- (a) `java.io.IOException`
- (b) `java.lang.NumberFormatException`
- (c) `java.net.ConnectException`
- (d) `java.lang.OutOfMemoryError`
- (e) `java.lang.Exception`

<details>
<summary>Ответ</summary>

- (a) ✅ `IOException` наследует `Exception`, но не `RuntimeException`, поэтому оно проверяемое.[^jls-11-1-1][^exception-api]
- (b) ❌ `NumberFormatException` наследует `IllegalArgumentException`, который является `RuntimeException`, поэтому оно непроверяемое.[^nfe-api][^jls-11-1-1]
- (c) ✅ `ConnectException` — это `IOException` (через `SocketException`), а подклассы проверяемых классов, которые не являются `RuntimeException`, тоже проверяемые.[^connectexception][^jls-11-1-1]
- (d) ❌ `OutOfMemoryError` — это `Error`; ошибки непроверяемые.[^oome-api][^jls-11-1-1]
- (e) ✅ Проверяемые классы исключений — это `Throwable` и все его подклассы, кроме `RuntimeException`, `Error` и их подклассов; сам `Exception` проверяемый.[^jls-11-1-1]

</details>

## `finally-order` Что напечатает программа?

```java
public class Main {
    static int parse(String s) {
        try {
            System.out.println("try " + s);
            return Integer.parseInt(s);
        } catch (NumberFormatException e) {
            System.out.println("catch");
            return -1;
        } finally {
            System.out.println("finally");
        }
    }

    public static void main(String[] args) {
        System.out.println(parse("7"));
        System.out.println(parse("x"));
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
try 7
finally
7
try x
catch
finally
-1
```

Блок `finally` выполняется, когда управление выходит из блока `try`, в том числе через `return`: до того как управление вернётся вызывающему коду, выполняются блоки `finally` объемлющих операторов `try`.[^tut-finally][^jls-14-17] Поэтому `finally` печатается раньше, чем `main` печатает возвращённое значение. Для `"x"` `Integer.parseInt` выбрасывает `NumberFormatException`,[^integer-parseint] блок `catch` печатает строку и возвращает `-1`, а `finally` выполняется до того, как это значение дойдёт до вызывающего кода.[^jls-14-20-2]

</details>

## `unreported-exception` Почему это не компилируется?

<!-- snippet -->
```java
class InsufficientFundsException extends Exception {
    InsufficientFundsException(String message) { super(message); }
}

class Account {
    long balanceCents;

    void withdraw(long amountCents) {
        if (amountCents > balanceCents) {
            throw new InsufficientFundsException("balance too low");
        }
        balanceCents -= amountCents;
    }
}
```

javac сообщает `unreported exception InsufficientFundsException; must be caught or declared to be thrown`. Какое изменение исправляет ошибку и при этом позволяет вызывающему `withdraw` коду узнать о сбое?

- (a) Заменить `throw` на `throws`: `throws new InsufficientFundsException("balance too low");`
- (b) Добавить `throws InsufficientFundsException` в объявление `withdraw`.
- (c) Обернуть оператор `throw` в `try { ... } catch (InsufficientFundsException e) { }`.
- (d) Добавить `throws InsufficientFundsException` в конструктор `InsufficientFundsException`.

<details>
<summary>Ответ</summary>

- (a) ❌ `throws` — не оператор; его место в объявлении метода или конструктора, а оператор, который выбрасывает объект, — `throw`.[^jls-14-18][^jls-8-4-6]
- (b) ✅ `InsufficientFundsException` наследует `Exception`, поэтому оно проверяемое, и метод, тело которого может его выбросить, должен объявить его в своём `throws` (или перехватить).[^jls-11-1-1][^jls-11-2-3] Вызывающий код тогда, в свою очередь, должен обработать или объявить его.
- (c) ❌ Это компилируется, но исключение перехватывается прямо там, где выброшено, и игнорируется, так что вызывающий код так и не узнаёт, что списание не удалось, а баланс всё равно уменьшается.[^google-style]
- (d) ❌ Конструктор ничего не выбрасывает; ошибка компиляции относится к телу метода, которое выбрасывает исключение.[^jls-11-2-3]

</details>

## `read-stack-trace` Куда смотреть в первую очередь?

Пакетный импорт падает с такой трассировкой:

```text
Exception in thread "main" java.lang.NumberFormatException: For input string: "15.00"
	at java.base/java.lang.NumberFormatException.forInputString(NumberFormatException.java:67)
	at java.base/java.lang.Integer.parseInt(Integer.java:668)
	at java.base/java.lang.Integer.parseInt(Integer.java:786)
	at Import.parseCents(Import.java:3)
	at Import.importLine(Import.java:8)
	at Import.main(Import.java:13)
```

Какое место вы откроете первым, чтобы исправить баг?

- (a) `NumberFormatException.java:67`, потому что это первый фрейм и исключение было создано там.
- (b) `Import.java:3`, самый верхний фрейм собственного кода приложения, где оно вызвало `Integer.parseInt`.
- (c) `Import.java:13`, потому что последняя строка трассировки стека показывает, где было выброшено исключение.
- (d) `Integer.java:786`, потому что баг в методе JDK, который отверг входные данные.

<details>
<summary>Ответ</summary>

- (a) ❌ Верхние фреймы находятся внутри JDK (`java.base/` — имя модуля); исправлять нужно не код JDK, который строит исключение.[^stacktraceelement-tostring]
- (b) ✅ Фреймы перечисляются от вершины стека, последнего вызванного метода, вниз до первого.[^throwable-getstacktrace] Первый фрейм вашего собственного кода — то место, где ваш код передал `"15.00"` в `Integer.parseInt`, который выбрасывает `NumberFormatException` для строки, не являющейся разбираемым целым числом.[^integer-parseint] Отсюда фреймы ниже показывают, откуда пришло значение.
- (c) ❌ Последний фрейм — дно стека, первый вызванный метод (`main`), а не место, где было выброшено исключение.[^throwable-getstacktrace]
- (d) ❌ `Integer.parseInt` ведёт себя так, как задокументировано: `"15.00"` — не разбираемое целое число.[^integer-parseint]

</details>

## `twr-resource-type` Что делает класс ресурсом?

Вы написали этот класс и хотите использовать его как `try (PaymentFileWriter w = new PaymentFileWriter()) { ... }`:

<!-- snippet -->
```java
class PaymentFileWriter {
    public void close() {
        System.out.println("closed");
    }
}
```

Оператор try-with-resources не компилируется. Какое наименьшее изменение заставит его скомпилироваться и вызывать `close()` в конце оператора?

- (a) Объявить `class PaymentFileWriter implements AutoCloseable`.
- (b) Объявить `close()` как `public void close() throws Exception` — сигнатуру, которую ищет try-with-resources.
- (c) Объявить класс `final`, чтобы компилятор знал, какой `close()` будет выполнен.
- (d) Переименовать `close()` в `dispose()` — метод, который вызывает try-with-resources.

<details>
<summary>Ответ</summary>

- (a) ✅ Тип ресурса должен быть подтипом `AutoCloseable`, и тогда оператор автоматически вызывает его `close()`.[^jls-14-20-3][^tut-twr] `Closeable` тоже подошёл бы, потому что он наследует `AutoCloseable`.[^tut-twr] Без этого javac 17 сообщает `incompatible types: try-with-resources not applicable to variable type`.
- (b) ❌ Метода с правильным именем и сигнатурой недостаточно: компилятор проверяет тип, а не методы.[^jls-14-20-3] Объявление `throws Exception` к тому же заставило бы вызывающий код обрабатывать `Exception`.
- (c) ❌ `final` ничего не меняет в правиле: класс по-прежнему не реализует `AutoCloseable`.[^jls-14-20-3]
- (d) ❌ Оператор вызывает `close()`, метод `AutoCloseable`.[^autocloseable]

</details>

## `explain-checked-unchecked` Проверяемые и непроверяемые исключения

Интервьюер спрашивает: «В чём разница между проверяемыми и непроверяемыми исключениями? Когда это важно для компилятора и как безопасно закрыть файл?» Ответьте так, как ответили бы на собеседовании.

<details>
<summary>Ответ</summary>

**Образец ответа:** Все исключения — это `Throwable`. `RuntimeException`, `Error` и их подклассы непроверяемые; все остальные классы исключений, такие как `IOException` и сам `Exception`, проверяемые.[^jls-11-1-1] Для проверяемого исключения компилятор требует, чтобы метод или конструктор, который может его выбросить, либо перехватывал его, либо объявлял в своём `throws`; непроверяемым не нужно ни то ни другое.[^jls-11-2-3][^jls-8-4-6] JLS объясняет причину: объявление исключений времени выполнения не помогло бы существенно в установлении корректности, а ошибки могут возникнуть почти где угодно, и восстановиться после них трудно или невозможно.[^jls-11-2] Правило The Java Tutorials — делать исключение проверяемым, если можно разумно ожидать, что вызывающий код восстановится после него, и непроверяемым в противном случае.[^tut-controversy] Файл или любой другой `AutoCloseable` безопасно закрывается с помощью try-with-resources, который закрывает его в конце оператора, даже если блок выбрасывает исключение.[^tut-twr]

- [i1] Непроверяемые: `RuntimeException`, `Error` и их подклассы; проверяемые: все остальные классы исключений
- [i2] Компилятор требует перехватывать проверяемые исключения или объявлять их через `throws`
- [i3] Пример каждого, например `IOException` (проверяемое) и `NullPointerException` или `IllegalArgumentException` (непроверяемые)
- [i4] Правило: проверяемое, когда вызывающий код может восстановиться, непроверяемое для ошибок программирования
- [i5] try-with-resources закрывает ресурс `AutoCloseable`, даже когда блок выбрасывает исключение

</details>

## `suppressed-output` Два ресурса не закрываются

```java
public class Main {
    static class Res implements AutoCloseable {
        private final String name;
        Res(String name) { this.name = name; System.out.println("open " + name); }
        public void close() {
            System.out.println("close " + name);
            throw new IllegalStateException(name);
        }
    }

    public static void main(String[] args) {
        try (Res a = new Res("a"); Res b = new Res("b")) {
            throw new RuntimeException("body");
        } catch (RuntimeException e) {
            System.out.println(e.getMessage() + " " + e.getSuppressed().length);
        }
    }
}
```

Что напечатает эта программа?

<details>
<summary>Ответ</summary>

**Ответ:**

```text
open a
open b
close b
close a
body 2
```

Ресурсы инициализируются слева направо и закрываются в обратном порядке; исключение из одного `close` не мешает закрыть остальные.[^jls-14-20-3] Блок `catch` выполняется только после того, как оба ресурса закрыты.[^jls-14-20-3-2] Распространяется исключение из блока `try`, а два исключения из `close` добавляются к нему как подавленные, поэтому `getSuppressed()` возвращает два исключения.[^tut-twr][^throwable-addsuppressed] `catch (RuntimeException e)` подошёл бы и для `IllegalStateException`, но до него доходит исключение тела.

</details>

## `return-in-finally` Расчёт, который никогда не падает

<!-- snippet -->
```java
static String settle(String batchId) {
    try {
        ledger.write(batchId);          // throws IllegalStateException("ledger down")
        return "SETTLED";
    } finally {
        metrics.increment("settle");
        return "SETTLED";
    }
}
```

`ledger.write` выбрасывает `IllegalStateException("ledger down")`, а `metrics.increment` завершается нормально. Что увидит код, вызвавший `settle`?

- (a) `IllegalStateException`, потому что исключение всегда побеждает `return`.
- (b) `IllegalStateException`, к которому `return` из блока `finally` добавлен как подавленный.
- (c) Возвращаемое значение `"SETTLED"`; исключение отброшено, и вызывающий код его так и не увидит.
- (d) Ошибку компиляции, потому что блок `finally` не может содержать оператор `return`.

<details>
<summary>Ответ</summary>

- (a) ❌ Когда блок `finally` завершается внезапно, здесь через `return`, оператор `try` завершается внезапно по этой причине, а исключение, выброшенное в блоке `try`, отбрасывается.[^jls-14-20-2]
- (b) ❌ Подавление — то, что делает try-with-resources (или явные вызовы `addSuppressed`); обычный `finally` ничего не прикрепляет, а `return` — не исключение.[^throwable-addsuppressed][^jls-14-20-2]
- (c) ✅ JLS говорит, что выброс исключения «отбрасывается и забывается», когда блок `finally` завершается внезапно по другой причине; метод нормально возвращает вызывающему коду `"SETTLED"`, и вызывающий код так и не видит исключения.[^jls-14-20-2][^jls-14-17] javac компилирует это без предупреждения, если не включён `-Xlint:finally`.
- (d) ❌ Это компилируется; `return` в `finally` разрешён, именно поэтому такая ошибка и возможна.[^jls-14-17]

</details>

## `catch-clauses-compile` Какие операторы try компилируются?

`parse(String)` объявлен как `static int parse(String s)` без `throws` и вызывает `Integer.parseInt`. `read()` объявлен как `static String read() throws IOException`. Какие из этих вариантов компилируются? Выберите все подходящие варианты.

- (a) `try { read(); } catch (IOException e) { } catch (FileNotFoundException e) { }`
- (b) `try { parse("1"); } catch (IOException e) { }`
- (c) `try { parse("1"); } catch (Exception e) { }`
- (d) `try { read(); } catch (FileNotFoundException e) { } catch (IOException e) { }`
- (e) `try { parse("1"); } catch (NumberFormatException | IllegalArgumentException e) { }`

<details>
<summary>Ответ</summary>

- (a) ❌ `FileNotFoundException` — подкласс `IOException`, а блок `catch`, который уже покрыт предыдущим блоком, — ошибка компиляции: `exception FileNotFoundException has already been caught`.[^jls-11-2-3]
- (b) ❌ `IOException` проверяемое, и блок `try` не может его выбросить: `exception IOException is never thrown in body of corresponding try statement`.[^jls-11-2-3]
- (c) ✅ Правило о проверяемых исключениях, которые блок `try` не может выбросить, не распространяется на `Exception` и его суперклассы, поэтому `catch (Exception e)` компилируется вокруг любого кода.[^jls-11-2-3]
- (d) ✅ Более конкретный класс идёт первым, поэтому каждый блок может перехватить что-то, чего не перехватывают предыдущие.[^jls-11-2-3]
- (e) ❌ `NumberFormatException` — подкласс `IllegalArgumentException`, а альтернативы multi-catch не могут быть подтипами друг друга.[^jls-14-20][^nfe-api]

</details>

## `precise-rethrow` Что должен объявить transfer?

<!-- snippet -->
```java
static void debit(String account, long cents)
        throws InsufficientFundsException, AccountFrozenException { /* ... */ }

static void transfer(String account, long cents) /* throws ??? */ {
    try {
        debit(account, cents);
    } catch (Exception e) {
        rollback();          // throws nothing
        throw e;
    }
}
```

Оба исключения напрямую наследуют `Exception`. Какой самый узкий `throws` позволит `transfer` скомпилироваться на Java 17?

- (a) `throws Exception`, потому что тип `e` — `Exception`.
- (b) `throws InsufficientFundsException, AccountFrozenException`
- (c) Никакого `throws`, потому что исключение уже перехвачено.
- (d) `throws RuntimeException`, потому что повторно выброшенное исключение становится непроверяемым.

<details>
<summary>Ответ</summary>

- (a) ❌ Это компилируется, но это не самый узкий вариант. Начиная с Java SE 7 компилятор точнее анализирует повторно выбрасываемые исключения.[^java7-rethrow]
- (b) ✅ `e` фактически финальная, поэтому `throw e` может выбросить только те проверяемые исключения, которые может выбросить блок `try` и может перехватить этот блок: два исключения, объявленные `debit`.[^jls-11-2-2] Если бы `e` присваивали значение в блоке `catch`, анализ больше не применялся бы и потребовался бы `throws Exception`.[^java7-rethrow]
- (c) ❌ `throw e` выбрасывает исключение снова; проверяемые исключения, которые он может выбросить, должны быть объявлены.[^jls-11-2-3]
- (d) ❌ Повторный выброс не меняет класс исключения; проверяемые исключения остаются проверяемыми.[^jls-11-1-1][^jls-11-2-2]

</details>

## `wrap-at-boundary` Трансляция исключений между слоями

Интервьюер спрашивает: «Ваш репозиторий выбрасывает `SQLException`. Должен ли сервис пропускать его дальше к своим вызывающим? Если нет, что вы делаете вместо этого и что нельзя потерять?» Ответьте так, как ответили бы на собеседовании.

<details>
<summary>Ответ</summary>

**Образец ответа:** Обычно нет. Документация `Throwable` называет плохим дизайном позволять throwable нижнего слоя распространяться наружу: он не связан с абстракцией верхнего слоя и, если проверяемый, привязывает API верхнего слоя к его реализации.[^throwable] Сервис перехватывает `SQLException` и выбрасывает собственное исключение, например `PaymentStoreException`, с исходным в качестве причины: `throw new PaymentStoreException("cannot store payment " + id, e)`.[^throwable][^tut-chained] Причина сохраняет исходное сообщение и фреймы; трассировка стека печатает её под `Caused by:`, а `... n more` отмечает фреймы, общие с объемлющим исключением.[^throwable-printstacktrace] Оборачивание без причины теряет исходный сбой. Новый класс исключения следует соглашению о конструкторах, включая конструкторы, принимающие причину.[^throwable]

- [i1] Исключение нижнего слоя не должно протекать через API верхнего слоя
- [i2] Перехватить его и выбросить исключение, соответствующее абстракции верхнего слоя
- [i3] Передать исходное исключение как причину, чтобы оно появилось под `Caused by:` в трассировке
- [i4] Без причины исходное сообщение и фреймы стека теряются
- [i5] Собственные классы исключений предоставляют конструкторы, принимающие причину

</details>

## `timeout-retry` Эквайер не ответил вовремя

Ваш сервис вызывает эквайера, чтобы авторизовать платёж по карте. HTTP-клиент выбрасывает `java.net.SocketTimeoutException: Read timed out` после того, как запрос был отправлен. Клиент ждёт. Что должен сделать сервис?

- (a) Немедленно повторить ту же авторизацию несколько раз, потому что тайм-аут означает, что эквайер не обработал запрос.
- (b) Сообщить клиенту, что платёж отклонён, потому что эквайер не одобрил его вовремя.
- (c) Считать исход неизвестным: повторять только с тем же ключом идемпотентности или запросить статус.
- (d) Выбросить `IllegalArgumentException`, потому что запрос наверняка был некорректным, раз эквайер не ответил.

<details>
<summary>Ответ</summary>

- (a) ❌ `SocketTimeoutException` сигнализирует о тайм-ауте при чтении из сокета,[^sockettimeoutexception] а это ничего не говорит о том, обработал ли эквайер запрос. Amazon Builders' Library считает API с побочными эффектами небезопасными для повтора, если они не обеспечивают идемпотентность.[^aws-retries]
- (b) ❌ Отказ — это ответ эквайера; тайм-аут — отсутствие ответа. Сказать клиенту «отклонено», когда деньги с карты могли быть списаны, неверно в обе стороны.[^stripe-errors]
- (c) ✅ С ключом идемпотентности запрос можно повторить после ошибки соединения, не выполнив операцию дважды;[^stripe-idempotency] без него сервис должен выяснить, что произошло, прежде чем списывать снова.[^aws-retries]
- (d) ❌ `IllegalArgumentException` означает, что методу передан недопустимый аргумент;[^iae-api] ничто не указывает на то, что запрос был некорректным, а клиентские ошибки — как раз те, которые не следует повторять.[^aws-retries]

</details>

## `npe-without-trace` NullPointerException, в которых ничего нет

Сервис работает два дня. В его логе ошибок теперь тысячи таких строк, без сообщения и без строк `at`:

```text
java.lang.NullPointerException
```

Код логирования вызывает `log.error("payment failed", e)`, который для других исключений печатает полные трассировки стека. Какое объяснение наиболее вероятно и что поможет?

- (a) NPE создаются через `new NullPointerException()`, у которого нет сообщения; найдите это место в коде.
- (b) JIT теперь выбрасывает заранее созданный NPE без сообщения и трассировки; найдите самые ранние случаи или запустите с `-XX:-OmitStackTraceInFastThrow`.
- (c) Полезные сообщения NullPointerException отключились после обновления JDK; добавьте `-XX:+ShowCodeDetailsInExceptionMessages`, чтобы вернуть трассировки стека.
- (d) NPE выбрасываются в рабочих потоках, а JVM записывает трассировки стека только для исключений, выброшенных в главном потоке.

<details>
<summary>Ответ</summary>

- (a) ❌ У `new NullPointerException()` нет сообщения, но конструктор `Throwable()` вызывает `fillInStackTrace()`, поэтому исключение записывает стек, и в логе были бы строки `at`.[^throwable-ctor]
- (b) ✅ Для неявных исключений, которые часто выбрасываются в скомпилированном коде, компилятор C2 в HotSpot может использовать заранее созданный экземпляр с очищенным сообщением и без трассировки стека; этим управляет `OmitStackTraceInFastThrow`, включённая по умолчанию.[^jdk17u-graphkit][^jdk17u-globals] API NPE допускает такие объекты.[^npe-api] Случаи до компиляции метода ещё имеют полные трассировки.
- (c) ❌ Эта опция управляет только сообщением о null, и в JDK 17 она включена по умолчанию; фреймов стека она не создаёт.[^java17-npe]
- (d) ❌ Throwable содержит снимок стека выполнения своего потока, какой бы это ни был поток.[^throwable] Рабочие потоки получают трассировки стека так же, как любой другой поток.

</details>

## `light-exception` Исключения без трассировки стека для отказов

Отказы случаются часто, и команда предлагает, чтобы `PaymentDeclinedException` вызывал защищённый конструктор `super(message, null, false, false)` класса `Exception`, то есть с отключённым подавлением и незаписываемой трассировкой стека. Какое утверждение о результате верно?

- (a) Создание исключения больше не заполняет трассировку стека, а `getStackTrace()` возвращает пустой массив, так что залогированный отказ не показывает фреймов.
- (b) Исключение становится непроверяемым, потому что компилятор проверяет только исключения с трассировкой стека.
- (c) JVM создаёт исключение один раз и использует тот же экземпляр для каждого `throw`, так что его сообщение общее.
- (d) Сообщение тоже отбрасывается, потому что детальное сообщение хранится в трассировке стека.

<details>
<summary>Ответ</summary>

- (a) ✅ При незаписываемой трассировке стека конструктор не вызывает `fillInStackTrace()`, а `getStackTrace()` возвращает массив нулевой длины.[^throwable-ctor4] Компромисс касается диагностики: такой отказ не может сказать, где он был выброшен. Документация называет случаем, когда такие неизменяемые throwable уместны, исключения, которые многократно перехватывают и выбрасывают заново, например при передаче управления между двумя подсистемами.[^throwable-ctor4]
- (b) ❌ Проверяемое ли исключение, зависит только от иерархии его классов: оно наследует `Exception`, а не `RuntimeException`, поэтому остаётся проверяемым.[^jls-11-1-1]
- (c) ❌ Конструктор лишь отключает трассировку стека и подавление; каждый `new` по-прежнему создаёт новый объект со своим сообщением.[^throwable-ctor4]
- (d) ❌ Детальное сообщение — отдельная часть throwable, наряду со снимком стека, подавленными исключениями и причиной; конструктор принимает его первым аргументом.[^throwable][^throwable-ctor4]

</details>

## `swallowed-interrupt` Сервис, который не останавливался

Платёжный воркер повторяет неудавшиеся вызовы с помощью этого метода. Во время деплоев старый экземпляр ещё минутами продолжает повторять после вызова `executor.shutdownNow()`, который обычно прерывает рабочие потоки.[^executor-shutdownnow]

<!-- snippet -->
```java
static void backOff(long millis) {
    try {
        Thread.sleep(millis);
    } catch (InterruptedException e) {
        log.warn("sleep interrupted", e);
    }
}
```

Какое исправление лучше всего?

- (a) Перехватывать `Exception` вместо `InterruptedException`, чтобы логировался любой сбой `sleep`.
- (b) Вызвать `Thread.currentThread().interrupt()` в блоке `catch` и дать циклу повторов остановиться, когда поток прерван.
- (c) Вызвать `Thread.interrupted()` в блоке `catch`, чтобы прерывание наверняка было зарегистрировано.
- (d) Убрать оператор `try` и дать `InterruptedException` распространиться как непроверяемому исключению.

<details>
<summary>Ответ</summary>

- (a) ❌ Прерывание всё равно потерялось бы: перехват большего числа исключений ничего не меняет в сброшенном статусе.[^thread-sleep]
- (b) ✅ `Thread.sleep` сбрасывает статус прерывания, когда выбрасывает `InterruptedException`,[^thread-sleep] поэтому цикл выше никогда не увидит запроса на остановку. Метод, который не может выбросить его дальше, должен прервать себя снова с помощью `Thread.currentThread().interrupt()`.[^thread-primitive-deprecation]
- (c) ❌ `Thread.interrupted()` проверяет и сбрасывает статус прерывания; он его не устанавливает.[^thread-interrupted]
- (d) ❌ `InterruptedException` — проверяемое исключение (оно наследует `Exception`), поэтому `backOff` тогда пришлось бы его объявить; непроверяемым оно не становится.[^interruptedexception-api][^jls-11-2-3]

</details>

## `checked-rollback` Отказ, который фиксирует транзакцию

В сервисе на Spring с настройками по умолчанию метод с `@Transactional` сначала записывает в журнал проводок запись, резервирующую средства, а затем вызывает эквайера. При отказе он выбрасывает `PaymentDeclinedException`, который наследует `Exception`. После отказа резервирование остаётся в базе данных. Почему?

- (a) Spring никогда не откатывает транзакцию, когда метод выбрасывает исключение, которое объявлено в его `throws`.
- (b) В конфигурации по умолчанию Spring откатывает только для `RuntimeException` и `Error`; проверяемое исключение приводит к фиксации, если правило отката, например `rollbackFor`, не говорит иного.
- (c) `@Transactional` не действует на методы, которые объявляют проверяемые исключения, поэтому метод выполнялся без транзакции.
- (d) Исключения, выброшенные после первой записи в базу, не могут повлиять на транзакцию, потому что запись уже зафиксирована.

<details>
<summary>Ответ</summary>

- (a) ❌ Критерий — не то, объявлено ли исключение, а его класс, и правила отката можно настроить и для проверяемых исключений.[^spring-rollback]
- (b) ✅ Документация Spring: по умолчанию транзакция помечается для отката только при непроверяемых исключениях (и `Error`), а проверяемые исключения, выброшенные из транзакционного метода, не приводят к откату, если этого не требуют правила отката.[^spring-rollback] Правила отката разобраны в уроке [Транзакции в Spring](../../07-spring/spring-transactions/).
- (c) ❌ Документация говорит о проверяемых исключениях, «выброшенных из транзакционного метода», и о правилах отката для них, так что такие методы выполняются в транзакции.[^spring-rollback]
- (d) ❌ В транзакции запись не фиксируется, пока не зафиксирована транзакция; здесь она фиксируется из-за правила по умолчанию.[^spring-rollback]

</details>

## `log-and-rethrow-review` Один сбой, три алерта

Код-ревью находит такой шаблон в шлюзе, сервисе и контроллере платёжного API: каждый перехватывает `RuntimeException`, вызывает с ним `log.error(...)` и выбрасывает его дальше (контроллер вместо этого превращает его в HTTP 503). Дежурные инженеры жалуются, что один сбой эквайера даёт три записи об ошибке на каждый запрос. Какие изменения решают проблему, не теряя информации? Выберите все подходящие варианты.

- (a) Убрать блоки «залогировать и выбросить дальше» из шлюза и сервиса и логировать исключение один раз, вместе с цепочкой причин, в контроллере, где оно обрабатывается.
- (b) В шлюзе заменить `log.error(...); throw e;` на `throw new AcquirerUnavailableException("acquirer down", e);`, убрать блок «залогировать и выбросить дальше» из сервиса и оставить единственный вызов логирования в контроллере.
- (c) Заменить повторные выбросы на `catch (RuntimeException e) { }` в шлюзе и сервисе, чтобы логировал только контроллер.
- (d) Оставить три вызова логирования, но логировать только `e.getMessage()` вместо всего исключения, чтобы записи были короче.

<details>
<summary>Ответ</summary>

- (a) ✅ Трассировка стека исключения уже содержит каждый метод, через который оно прошло,[^throwable-getstacktrace] поэтому промежуточные записи ничего не добавляют; логирование там, где исключение обрабатывается, даёт одну запись на сбой.
- (b) ✅ Трансляция на границе слоя с исходным исключением в качестве причины сохраняет низкоуровневые подробности в цепочке и даёт вызывающему коду исключение, соответствующее абстракции шлюза;[^throwable] без блока в сервисе логирует только контроллер.
- (c) ❌ Пустой блок `catch` глотает сбой: контроллер никогда его не увидит, и запрос будет выглядеть успешным. Google Java Style Guide говорит, что очень редко бывает правильно ничего не делать в ответ на перехваченное исключение.[^google-style]
- (d) ❌ Записей на сбой всё равно было бы три, а отказ от логирования самого исключения теряет его класс, причину и трассировку стека.[^throwable-printstacktrace]

</details>

## `design-payment-errors` Спроектируйте модель ошибок платёжного эндпоинта

Интервьюер спрашивает: «Спроектируйте обработку ошибок эндпоинта `POST /payments`, который авторизует карту через внешнего эквайера. Какие бывают виды сбоев, как каждый из них представлен в Java, какие повторяются и что логируется и возвращается?» Ответьте так, как ответили бы на собеседовании.

<details>
<summary>Ответ</summary>

**Образец ответа:** Разделите сбои по тому, кто может на них отреагировать. Доменные исходы, такие как отказ, — это ответы, которые должен увидеть клиент и которые не повторяют тем же запросом; это проверяемое исключение с данными (идентификатор платежа, причина) или значение-результат. Stripe, например, сообщает об ошибках карт и некорректных запросах как об ошибках 4xx, а о собственных проблемах — отдельно.[^stripe-errors][^aws-retries] Некорректные запросы отклоняются ошибками валидации или `IllegalArgumentException`.[^iae-api] Технические сбои перехватываются в адаптере эквайера и транслируются в непроверяемое исключение собственного типа сервиса с исходным исключением в качестве причины.[^throwable] Можно ли такой сбой повторить, зависит от того, мог ли запрос дойти: отказ в соединении означает, что ничего не было отправлено, тайм-аут чтения оставляет исход неизвестным, а запрос с побочными эффектами безопасно повторять только с ключом идемпотентности; Amazon Builders' Library также рекомендует задержку со случайным разбросом и повторы на одном уровне.[^connectexception][^sockettimeoutexception][^aws-retries][^stripe-idempotency] Баги и `Error` не повторяются.[^tut-controversy][^error-api] Каждый сбой логируется один раз, вместе с цепочкой причин, там, где он обрабатывается; ничего не глотается.[^google-style] Клиент получает общий ответ без внутренних подробностей, и ни одно сообщение или запись в логе не содержит данных карты.[^owasp-error-handling][^owasp-logging][^cwe-209]

- [i1] Доменные исходы (отказы) отделены от технических сбоев, багов и ошибок JVM
- [i2] Низкоуровневые исключения транслируются в адаптере в собственное исключение сервиса с сохранением причины
- [i3] Повторы только для сбоев, которые могут пройти позже, и только с идемпотентностью для запросов с побочными эффектами; тайм-аут чтения означает неизвестный исход
- [i4] Логировать один раз там, где исключение обрабатывается; никогда его не глотать
- [i5] Никаких данных карт или внутренних подробностей в сообщениях, логах и ответах

</details>

[^jls-11-1-1]: [Java Language Specification, Java SE 21, §11.1.1 The Kinds of Exceptions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.1.1)
[^jls-11-2]: [Java Language Specification, Java SE 21, §11.2 Compile-Time Checking of Exceptions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.2)
[^jls-11-2-2]: [Java Language Specification, Java SE 21, §11.2.2 Exception Analysis of Statements](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.2.2)
[^jls-11-2-3]: [Java Language Specification, Java SE 21, §11.2.3 Exception Checking](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html#jls-11.2.3)
[^jls-14-17]: [Java Language Specification, Java SE 21, §14.17 The `return` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.17)
[^jls-14-18]: [Java Language Specification, Java SE 21, §14.18 The `throw` Statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.18)
[^jls-14-20]: [Java Language Specification, Java SE 21, §14.20 The `try` statement](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20)
[^jls-14-20-2]: [Java Language Specification, Java SE 21, §14.20.2 Execution of `try`-`finally` and `try`-`catch`-`finally`](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20.2)
[^jls-14-20-3]: [Java Language Specification, Java SE 21, §14.20.3 `try`-with-resources](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20.3)
[^jls-14-20-3-2]: [Java Language Specification, Java SE 21, §14.20.3.2 Extended `try`-with-resources](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.20.3.2)
[^jls-8-4-6]: [Java Language Specification, Java SE 21, §8.4.6 Method Throws](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.6)
[^throwable]: [Throwable (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html)
[^throwable-ctor4]: [Throwable (Java SE 21 API): `Throwable(String, Throwable, boolean, boolean)`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#%3Cinit%3E(java.lang.String,java.lang.Throwable,boolean,boolean))
[^throwable-ctor]: [Throwable (Java SE 21 API): `Throwable()` and `fillInStackTrace()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#%3Cinit%3E())
[^throwable-addsuppressed]: [Throwable (Java SE 21 API): `addSuppressed(Throwable)` and `getSuppressed()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#addSuppressed(java.lang.Throwable))
[^throwable-printstacktrace]: [Throwable (Java SE 21 API): `printStackTrace()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#printStackTrace())
[^throwable-getstacktrace]: [Throwable (Java SE 21 API): `getStackTrace()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#getStackTrace())
[^exception-api]: [Exception (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Exception.html)
[^error-api]: [Error (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Error.html)
[^oome-api]: [OutOfMemoryError (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/OutOfMemoryError.html)
[^npe-api]: [NullPointerException (Java SE 21 API): class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/NullPointerException.html)
[^iae-api]: [IllegalArgumentException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/IllegalArgumentException.html)
[^nfe-api]: [NumberFormatException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/NumberFormatException.html)
[^integer-parseint]: [Integer.parseInt(String) (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#parseInt(java.lang.String))
[^autocloseable]: [AutoCloseable (Java SE 21 API): interface description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/AutoCloseable.html)
[^connectexception]: [ConnectException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/ConnectException.html)
[^sockettimeoutexception]: [SocketTimeoutException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/SocketTimeoutException.html)
[^interruptedexception-api]: [InterruptedException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/InterruptedException.html)
[^thread-sleep]: [Thread.sleep(long) (Java SE 21 API): Throws](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html#sleep(long))
[^executor-shutdownnow]: [ExecutorService.shutdownNow() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ExecutorService.html#shutdownNow())
[^thread-interrupted]: [Thread.interrupted() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html#interrupted())
[^stacktraceelement-tostring]: [StackTraceElement.toString() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StackTraceElement.html#toString())
[^thread-primitive-deprecation]: [Java SE 21: Java Thread Primitive Deprecation, "How do I stop a thread that waits for long periods"](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/doc-files/threadPrimitiveDeprecation.html)
[^java7-rethrow]: [Java SE 7 technotes: Catching Multiple Exception Types and Rethrowing Exceptions with Improved Type Checking](https://docs.oracle.com/javase/7/docs/technotes/guides/language/catch-multiple.html)
[^java17-npe]: [JDK 17 Tool Specifications: java, Advanced Runtime Options (`-XX:+ShowCodeDetailsInExceptionMessages`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-runtime-options-for-java)
[^jdk17u-globals]: [OpenJDK jdk17u, `globals.hpp`: `OmitStackTraceInFastThrow`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/globals.hpp)
[^jdk17u-graphkit]: [OpenJDK jdk17u, `graphKit.cpp`: `GraphKit::builtin_throw`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/opto/graphKit.cpp)
[^tut-finally]: [The Java Tutorials: The finally Block (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/exceptions/finally.html)
[^tut-twr]: [The Java Tutorials: The try-with-resources Statement (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/exceptions/tryResourceClose.html)
[^tut-chained]: [The Java Tutorials: Chained Exceptions (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/exceptions/chained.html)
[^tut-controversy]: [The Java Tutorials: Unchecked Exceptions, The Controversy (written for JDK 8)](https://docs.oracle.com/javase/tutorial/essential/exceptions/runtime.html)
[^spring-rollback]: [Spring Framework Reference: Rolling Back a Declarative Transaction](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/rolling-back.html)
[^stripe-errors]: [Stripe API Reference: Errors](https://docs.stripe.com/api/errors)
[^stripe-idempotency]: [Stripe API Reference: Idempotent requests](https://docs.stripe.com/api/idempotent_requests)
[^aws-retries]: [Amazon Builders' Library: Timeouts, retries, and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter)
[^google-style]: [Google Java Style Guide, §6.2 Caught exceptions: not ignored](https://google.github.io/styleguide/javaguide.html#s6.2-caught-exceptions)
[^owasp-logging]: [OWASP Logging Cheat Sheet, "Data to exclude"](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
[^owasp-error-handling]: [OWASP Error Handling Cheat Sheet, Objective](https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html)
[^cwe-209]: [MITRE CWE-209: Generation of Error Message Containing Sensitive Information](https://cwe.mitre.org/data/definitions/209.html)
