---
id: java.basics.methods
lang: ru
title: "Методы и передача параметров"
outcomes:
  junior:
    - "Писать методы с параметрами и возвращаемым значением и выбирать между статическими методами и методами экземпляра"
    - "Объяснять, почему Java передаёт аргументы по значению, в том числе ссылки на объекты"
    - "Пользоваться перегрузкой и varargs"
  middle:
    - "Предсказывать, какой перегруженный метод выберет компилятор: расширение, упаковка, varargs и наиболее специфичный метод"
    - "Объяснять, что делает вызов во время выполнения: вычисление аргументов, фреймы, локальные переменные и инструкции вызова"
    - "Объяснять рекурсию, стек вызовов и StackOverflowError"
  senior:
    - "Замечать ловушки перегрузки в API и развивать перегруженный API, не удивляя тех, кто его вызывает"
    - "Диагностировать StackOverflowError в продакшене и выбирать между изменением кода и большим стеком потока"
    - "Объяснять, как размер метода влияет на JIT-компиляцию и встраивание"
translation_of: README.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-26
  checked_by: [verify-content]
---

# Методы и передача параметров

> **Почему это важно:** каждая строка кода на Java выполняется внутри метода. Junior-разработчику нужно объявлять и вызывать методы и знать, что метод может и чего не может изменить у вызывающего кода. Middle-разработчик предсказывает, какую перегрузку выберет компилятор, и читает трассировку стека. Senior-инженер узнаёт ловушки перегрузки в API, диагностирует `StackOverflowError` в продакшене и знает, почему огромный метод может так и остаться медленным.

## TL;DR

- У метода есть тип результата (или `void`), имя, параметры и тело. Выполнение не должно доходить до конца метода с типом возвращаемого значения: он завершается через `return value;` или исключение. Метод `void` может использовать `return;` без значения.[^jls-8-4-5][^jls-8-4-7][^jls-14-17]
- Статический (`static`) метод вызывается без объекта; метод экземпляра всегда вызывается для объекта, который внутри него доступен как `this`.[^jls-8-4-3-2]
- Java передаёт каждый аргумент **по значению**: параметр — это новая переменная, инициализированная копией значения аргумента. Для объекта это значение — ссылка, поэтому метод может изменить объект, но не переменную вызывающего кода.[^jls-8-4-1][^jls-4-3-1][^tut-args]
- Компилятор выбирает среди перегрузок во время компиляции по статическим типам аргументов, в три фазы: сначала без упаковки и varargs, затем с упаковкой, затем с varargs; после этого он выбирает наиболее специфичный метод или сообщает о неоднозначности.[^jls-8-4-9][^jls-15-12-2]
- Каждый вызов кладёт фрейм на стек потока; когда стек слишком мал для следующего фрейма, JVM выбрасывает `StackOverflowError`. Его размер задаётся для потоков JVM через `-Xss` или для одного потока через конструктор `Thread`.[^jvms-2-5-2][^jvms-2-6][^java-xss][^thread-stacksize]
- HotSpot по умолчанию не JIT-компилирует методы больше 8000 байт байт-кода а его пределы размера для встраивания — 35 байт байт-кода, или 325 для часто вызываемых методов в C2 на x86 и x64.[^huge-method][^java-jit-inline]

## Junior: объявление, вызов и передача аргументов

### Объявление и вызов метода

Метод объявляет исполняемый код, который можно вызвать, передав ему значения в качестве аргументов.[^jls-8-4] В его объявлении есть модификаторы (например, `static`), результат (тип возвращаемого значения или `void`, если метод не возвращает значение), имя, список параметров в скобках и тело.[^jls-8-4][^jls-8-4-5]

```java title="Fees.java"
public class Fees {
    static long feeCents(long amountCents, int basisPoints) {
        return amountCents * basisPoints / 10_000;
    }

    static void printReceipt(String payee, long amountCents) {
        if (amountCents <= 0) {
            System.out.println("nothing to pay");
            return;
        }
        long fee = feeCents(amountCents, 150);
        System.out.println(payee + ": " + amountCents + " + fee " + fee);
    }

    public static void main(String[] args) {
        printReceipt("ACME", 20_000);
        printReceipt("ACME", 0);
        System.out.println(feeCents(999, 150));
    }
}
```

Вывод:

```text
ACME: 20000 + fee 300
nothing to pay
14
```

`feeCents` возвращает `long`. `return` возвращает управление вызывающему коду, а если у него есть выражение, его значение становится значением вызова.[^jls-14-17] Метод с типом возвращаемого значения не должен иметь возможности «вывалиться» за конец своего тела: если выполнение может дойти до конца, код не компилируется, поэтому метод завершается через `return` со значением или выбрасыванием исключения.[^jls-8-4-7] `printReceipt` объявлен как `void`: он может использовать `return;` без значения, чтобы закончить работу раньше, а `return` со значением в нём — ошибка компиляции.[^jls-14-17]

### Параметры и аргументы

**Параметры** (parameters) — это переменные в объявлении (`amountCents`, `basisPoints`); **аргументы** (arguments) — это значения, которые вы передаёте при вызове (`999`, `150`). Аргументы должны соответствовать параметрам по типу и порядку.[^tut-args]

- Каждый вызов создаёт новые переменные-параметры, инициализированные значениями аргументов; они перестают существовать, когда тело метода завершается.[^jls-4-12-3]
- У двух параметров одного метода не может быть одинакового имени.[^jls-8-4-1]
- Параметру, объявленному как `final`, нельзя присвоить значение в теле метода.[^jls-8-4-1]
- Аргументы вычисляются слева направо, каждый полностью до следующего.[^jls-15-7-4]

### Статические методы и методы экземпляра

Метод, объявленный как `static`, — это **метод класса** (class method): он вызывается без ссылки на какой-либо объект, и `this` внутри него использовать нельзя. Метод без `static` — это **метод экземпляра** (instance method): он всегда вызывается для объекта, на который ссылается `this`, пока метод выполняется.[^jls-8-4-3-2]

```java title="Account.java"
public class Account {
    private long balanceCents;

    void deposit(long amountCents) {
        balanceCents += amountCents;
    }

    long balance() {
        return balanceCents;
    }

    static Account withBalance(long cents) {
        Account account = new Account();
        account.deposit(cents);
        return account;
    }

    public static void main(String[] args) {
        Account a = withBalance(500);
        Account b = withBalance(100);
        a.deposit(250);
        System.out.println(a.balance() + " " + b.balance());
    }
}
```

Вывод:

```text
750 100
```

`deposit` и `balance` работают с состоянием одного конкретного счёта, поэтому это методы экземпляра: `a.deposit(250)` меняет `a`, а не `b`. `withBalance` не нужен существующий счёт, поэтому он `static` и вызывается по имени (или как `Account.withBalance`). Метод, который не использует `this`, `super`, а также поля и методы экземпляра своего класса, обычно можно объявить `static`.[^jls-8-4-3-2] Объекты, поля и конструкторы — тема урока [Классы и объекты](../../02-oop/classes-and-objects/).

### Java передаёт аргументы по значению

Когда метод вызывается, значения выражений-аргументов инициализируют только что созданные переменные-параметры.[^jls-8-4-1] Поэтому метод работает с **копиями значений**, а не с переменными вызывающего кода. The Java Tutorials говорят это для обоих видов типов: аргументы примитивных типов передаются по значению, и аргументы ссылочных типов *тоже* передаются по значению.[^tut-args]

Значение переменной ссылочного типа — это ссылка, указатель на объект (или `null`).[^jls-4-3-1] Её копирование даёт методу вторую ссылку **на тот же объект**. Если две переменные ссылаются на один объект, изменение, сделанное через одну из них, видно через другую.[^jls-4-3-1-state]

```java title="PassByValue.java"
public class PassByValue {
    static class Account {
        long balance;
        Account(long balance) { this.balance = balance; }
    }

    static void addBonus(long balance) {
        balance += 100;
    }

    static void addBonus(Account account) {
        account.balance += 100;
    }

    static void replace(Account account) {
        account = new Account(0);
        account.balance = 999;
    }

    public static void main(String[] args) {
        long cash = 500;
        addBonus(cash);
        Account acct = new Account(500);
        addBonus(acct);
        replace(acct);
        System.out.println(cash + " " + acct.balance);
    }
}
```

Вывод:

```text
500 600
```

Три вызова, три результата:

- `addBonus(cash)` прибавляет 100 к собственной копии `long`; `cash` остаётся 500.
- `addBonus(acct)` получает копию ссылки и меняет объект, на который указывают обе ссылки: баланс становится 600.
- `replace(acct)` присваивает своему параметру новый объект. Это меняет только параметр, поэтому `acct` по-прежнему ссылается на первый счёт, а новый счёт с 999 теряется, когда метод возвращает управление.[^tut-args]

Диаграмма показывает момент прямо перед возвратом из `replace`: `acct` в `main` и параметр `account` были копиями одной ссылки, а присваивание направило на новый объект только параметр.[^jls-8-4-1][^jls-4-3-1]

```mermaid
flowchart LR
  acct["acct, переменная в main"] -->|"ссылается на"| first["Account, баланс 600"]
  param["account, параметр replace"] -.->|"ссылался до присваивания"| first
  param -->|"ссылается после присваивания"| second["новый Account, баланс 999"]
```

Классическая проверка этого правила на собеседовании — метод `swap`. В Java он не может работать, потому что меняет местами только собственные копии:[^jls-8-4-1]

```java title="Swap.java"
public class Swap {
    static void swap(String a, String b) {
        String tmp = a;
        a = b;
        b = tmp;
        System.out.println("inside:  " + a + " " + b);
    }

    public static void main(String[] args) {
        String from = "ACC-1";
        String to = "ACC-2";
        swap(from, to);
        System.out.println("outside: " + from + " " + to);
    }
}
```

Вывод:

```text
inside:  ACC-2 ACC-1
outside: ACC-1 ACC-2
```

Метод может вернуть значение и изменить состояние полученных изменяемых объектов (поля, элементы массива), но никогда не меняет, какой объект или какое значение хранят переменные вызывающего кода.[^jls-8-4-1][^tut-args]

### Перегрузка

Два метода класса с одинаковым именем, но разными типами параметров **перегружают** (overload) это имя.[^jls-8-4-9] **Сигнатура** (signature) метода — это его имя и типы параметров; тип возвращаемого значения в неё не входит, поэтому два метода, различающиеся только типом возвращаемого значения, нельзя объявить в одном классе.[^jls-8-4-2][^tut-methods]

```java title="Money.java"
public class Money {
    static String format(long cents) {
        return format(cents, "EUR");
    }

    static String format(long cents, String currency) {
        return cents / 100 + "." + String.format("%02d", cents % 100) + " " + currency;
    }

    static String format(double amount) {
        return "approx. " + amount;
    }

    public static void main(String[] args) {
        System.out.println(format(1999));
        System.out.println(format(1999, "USD"));
        System.out.println(format(19.99));
    }
}
```

Вывод:

```text
19.99 EUR
19.99 USD
approx. 19.99
```

Компилятор выбирает метод по количеству аргументов и их типам во время компиляции.[^jls-8-4-9] Здесь короткая перегрузка подставляет значение по умолчанию и делегирует полной. The Java Tutorials советуют пользоваться перегрузкой умеренно, потому что она может сделать код гораздо менее читаемым;[^tut-methods] средняя часть урока показывает, как делается выбор, когда подходят несколько перегрузок.

### Varargs

Последний параметр метода может быть **параметром переменной арности** (variable arity parameter, varargs), который записывается с многоточием: `long... amounts`. Допустим только один такой параметр и только на последнем месте. Внутри метода его тип — массив (`long[]`).[^jls-8-4-1]

```java title="Total.java"
public class Total {
    static long total(long... amounts) {
        long sum = 0;
        for (long amount : amounts) {
            sum += amount;
        }
        return sum;
    }

    public static void main(String[] args) {
        System.out.println(total());
        System.out.println(total(100, 250, 50));
        long[] batch = {10, 20};
        System.out.println(total(batch));
    }
}
```

Вывод:

```text
0
400
30
```

Вызывающий код может передать любое количество аргументов, в том числе ни одного, и компилятор сложит их в новый массив; или вызывающий код может передать массив напрямую.[^jls-15-12-4-2][^tut-args] The Java Tutorials называют методы печати, например `System.out.printf(String format, Object... args)`, тем местом, где varargs встречаются чаще всего.[^tut-args]

### Рекурсия и стек вызовов

Метод, который вызывает сам себя, называется **рекурсивным**. Ему нужен **базовый случай** (base case), который возвращает результат, не вызывая метод снова; иначе метод вызывает себя, пока не кончится стек:

```java title="Recursion.java"
public class Recursion {
    static long factorial(int n) {
        if (n <= 1) {
            return 1;              // base case: stops the recursion
        }
        return n * factorial(n - 1);
    }

    static long broken(int n) {
        return n * broken(n - 1);  // no base case
    }

    public static void main(String[] args) {
        System.out.println(factorial(5));
        try {
            broken(5);
        } catch (StackOverflowError e) {
            System.out.println("caught " + e.getClass().getName());
        }
    }
}
```

Вывод:

```text
120
caught java.lang.StackOverflowError
```

Почему ошибка, а не бесконечный цикл: у каждого потока есть собственный **стек**, и каждый вызов метода создаёт на нём новый **фрейм** (frame), который хранит локальные переменные и промежуточные результаты этого вызова. Фрейм уничтожается, когда вызов завершается, нормально или исключением.[^jvms-2-5-2][^jvms-2-6] `broken` продолжает добавлять фреймы, и когда вычислению нужен стек больше разрешённого, JVM выбрасывает `StackOverflowError`,[^jvms-2-5-2] который документация API описывает как выбрасываемый, «because an application recurses too deeply» («потому что приложение слишком глубоко уходит в рекурсию»).[^soe] Перехват здесь нужен только для краткости примера; в части для senior объясняется, почему продакшен-коду так делать не следует.

Трассировка стека — это снимок этого стека. Её первая строка после сообщения — вершина стека, последний вызванный метод; последняя строка — первый.[^throwable-trace]

```java title="CallStack.java"
public class CallStack {
    static void validate(long amountCents) {
        if (amountCents <= 0) {
            throw new IllegalArgumentException("amount must be positive");
        }
    }

    static void pay(String payee, long amountCents) {
        validate(amountCents);
        System.out.println("paid " + payee);
    }

    public static void main(String[] args) {
        pay("ACME", 100);
        pay("ACME", -5);
    }
}
```

Вывод (программа завершается с неперехваченным исключением):

```text
paid ACME
Exception in thread "main" java.lang.IllegalArgumentException: amount must be positive
	at CallStack.validate(CallStack.java:4)
	at CallStack.pay(CallStack.java:9)
	at CallStack.main(CallStack.java:15)
```

Диаграмма показывает стек в момент `throw`: три фрейма, текущий, `validate`, наверху, и каждый фрейм ждёт завершения того, что над ним.[^jvms-2-6][^throwable-trace]

```mermaid
flowchart TB
  v["validate(-5): текущий фрейм"] -->|"вызван из"| p["pay(ACME, -5)"]
  p -->|"вызван из"| m["main(args)"]
```

## Middle: как компилятор выбирает метод и что делает вызов

### Разрешение перегрузки в три фазы

Чтобы выбрать метод для вызова, компилятор ищет применимые методы во время компиляции в три фазы, сохранённые для совместимости с кодом, написанным до Java SE 5.0:[^jls-15-12-2]

1. **Строгий вызов** (strict invocation): без упаковки и распаковки и без varargs. Разрешены только тождественные преобразования и расширение (примитивное `int → long`, ссылочное `String → Object`).[^jls-15-12-2][^jls-5-3]
2. **Нестрогий вызов** (loose invocation): разрешены также упаковка и распаковка, но всё ещё без varargs.[^jls-15-12-2][^jls-5-3]
3. **Вызов с переменной арностью** (variable arity invocation): varargs вместе с упаковкой и распаковкой.[^jls-15-12-2]

Следующая фаза выполняется, только если предыдущая не нашла ни одного применимого метода, поэтому метод никогда не выбирается через varargs, если подходит метод с фиксированной арностью.[^jls-15-12-2] Среди кандидатов той фазы, которая их нашла, компилятор выбирает **наиболее специфичный** (most specific) метод; если такого нет, вызов неоднозначен, и это ошибка компиляции.[^jls-15-12-2][^jls-15-12-2-5] Диаграмма показывает этот порядок.[^jls-15-12-2][^jls-15-12-2-5]

```mermaid
flowchart TD
  p1["Фаза 1: строгая, только расширение"] -->|"нет применимых"| p2["Фаза 2: нестрогая, добавляется упаковка"]
  p2 -->|"нет применимых"| p3["Фаза 3: varargs"]
  p1 -->|"найдены"| ms["Выбрать наиболее специфичный метод"]
  p2 -->|"найдены"| ms
  p3 -->|"найдены"| ms
  ms -->|"нет единственного наиболее специфичного"| amb["Ошибка компиляции: неоднозначность"]
```

```java title="Resolution.java"
public class Resolution {
    static String a(long x)     { return "a(long)"; }
    static String a(Integer x)  { return "a(Integer)"; }

    static String b(Object x)   { return "b(Object)"; }
    static String b(int... x)   { return "b(int...)"; }

    static String c(long... x)  { return "c(long...)"; }

    static String d(Object x)   { return "d(Object)"; }
    static String d(String x)   { return "d(String)"; }

    public static void main(String[] args) {
        int n = 7;
        System.out.println(a(n));     // phase 1: widening int -> long
        System.out.println(b(n));     // phase 2: boxing int -> Integer -> Object
        System.out.println(c(n));     // phase 3: varargs
        System.out.println(d(null));  // most specific: String <: Object
        Object o = "EUR";
        System.out.println(d(o));     // static type Object
    }
}
```

Вывод:

```text
a(long)
b(Object)
c(long...)
d(String)
d(Object)
```

- `a(n)`: расширение `int → long` разрешено в фазе 1, упаковка в `Integer` — нет, поэтому **расширение побеждает упаковку**.[^jls-15-12-2][^jls-5-3]
- `b(n)`: фаза 1 ничего не находит: `int` не является `Object` без упаковки, а в фазе 1 `b(int...)` рассматривается как `b(int[])`, а `int` — не `int[]`. Фаза 2 упаковывает `7` в `Integer`, который расширяется до `Object`. До varargs дело не доходит.[^jls-5-3][^jls-15-12-2]
- `c(n)`: только фаза 3 может применить `long...` к одному `int`.[^jls-15-12-2]
- `d(null)`: `null` подходит к обоим; `String` — подтип `Object`, поэтому `d(String)` более специфичен.[^jls-15-12-2-5] У примитивных типов тоже есть порядок подтипов (`int <: long <: float <: double`), поэтому `format(1999)` в `Money.java` выбрал `format(long)`, а не `format(double)`.[^jls-4-10-1][^jls-15-12-2-5]
- `d(o)`: компилятор использует только тип времени компиляции `Object`; то, что во время выполнения объект — `String`, значения не имеет.[^jls-8-4-9]

### Неоднозначность и другие ошибки компиляции

Когда каждый из двух кандидатов лучше для своего аргумента, ни один не является наиболее специфичным:[^jls-15-12-2-5]

<!-- snippet -->
```java
static void transfer(Integer amount, long fee) { }
static void transfer(long amount, Integer fee) { }
// ...
transfer(100, 2);
```

`javac` из JDK 17 сообщает:

```text
Ambiguous.java:6: error: reference to transfer is ambiguous
        transfer(100, 2);
        ^
  both method transfer(Integer,long) in Ambiguous and method transfer(long,Integer) in Ambiguous match
```

То же происходит с `log(null)`, когда есть `log(String)` и `log(Integer)`, потому что ни один из этих типов не является подтипом другого.[^jls-15-12-2-5]

Ещё два правила удивляют многих:

- **Никакого сужения констант при вызове.** `byte b = 3;` компилируется, потому что присваивание сужает целочисленную константу, которая помещается в тип. Для метода `setRetries(byte retries)` вызов `setRetries(3)` не компилируется: контексты вызова не включают такое сужение, и `javac` сообщает `incompatible types: possible lossy conversion from int to byte`.[^jls-5-3]
- **Обобщённые типы параметров не создают перегрузок.** У методов с одинаковым именем в одном классе должны быть разные стирания,[^jls-8-4-8-3] поэтому `save(List<String>)` и `save(List<Long>)` нельзя объявить вместе: `javac` сообщает `name clash: save(List<Long>) and save(List<String>) have the same erasure`.

### Перегрузка решается во время компиляции

Типы аргументов во время компиляции решают, какая сигнатура вызывается; для метода экземпляра код, который выполнится для этой сигнатуры, затем находится во время выполнения динамическим поиском метода (dynamic method lookup).[^jls-8-4-9] Поэтому перегрузка (выбор по типам аргументов, во время компиляции) и переопределение (выбор по классу объекта, во время выполнения) — два разных механизма. Переопределение и динамическая диспетчеризация разбираются в уроке [Наследование и полиморфизм](../../02-oop/inheritance-and-polymorphism/).

Скомпилированный вызов записывает полный дескриптор выбранного метода, его сигнатуру плюс тип возвращаемого значения, и именно его JVM использует во время выполнения.[^jls-15-12-2] В части для senior показано, к чему это приводит в продакшене.

### Пограничные случаи varargs

Вызов с varargs компилируется так, как если бы лишние аргументы были записаны как `new T[] { … }`, кроме случая, когда на позиции varargs ровно один аргумент и его можно присвоить `T[]`: тогда он передаётся как сам массив.[^jls-15-12-4-2] Это правило объясняет `null`:

```java title="VarargsEdges.java"
public class VarargsEdges {
    static String count(String... ids) {
        return ids == null ? "ids is null" : ids.length + " ids";
    }

    public static void main(String[] args) {
        System.out.println(count());
        System.out.println(count("A", "B"));
        System.out.println(count(new String[] {"A", "B", "C"}));
        System.out.println(count((String) null));
        System.out.println(count((String[]) null));
    }
}
```

Вывод:

```text
0 ids
2 ids
3 ids
1 ids
ids is null
```

`(String) null` — это один элемент, завёрнутый в новый массив; `(String[]) null` — это сам массив, поэтому метод получает `null` и должен его обработать.[^jls-15-12-4-2] Для `count(null)` без приведения `javac` из JDK 17 передаёт `null` как массив и выдаёт предупреждение `non-varargs call of varargs method with inexact argument type for last parameter`.

Ещё два факта о varargs:

- Добавление перегрузки с varargs может изменить существующие вызовы. Собственный пример JLS: если рядом с `m(Object)` объявить `m(Object...)`, то `m(null)` больше не вызывает `m(Object)`, потому что в фазе 1 метод с varargs рассматривается как `m(Object[])`, а он более специфичен.[^jls-15-12-2]
- С обобщённым типом элементов (`T...`, `List<String>...`) компилятор предупреждает о возможном **загрязнении кучи** (heap pollution). `@SafeVarargs` — это утверждение автора метода, что тело метода безопасно обращается с массивом, и аннотация подавляет эти предупреждения и в объявлении, и в вызовах.[^jls-8-4-1][^jls-9-6-4-7]

### Что делает вызов во время выполнения

Во время выполнения вызов состоит из пяти шагов: вычислить целевую ссылку (для метода экземпляра), вычислить аргументы, проверить доступность, найти метод для выполнения, затем создать новый **фрейм активации** (activation frame) и передать управление.[^jls-15-12-4] Фрейм содержит целевую ссылку и значения аргументов, которые становятся переменными-параметрами метода и `this`.[^jls-15-12-4-5]

Спецификация JVM описывает фрейм конкретно. У каждого фрейма есть массив **локальных переменных** и **стек операндов** (operand stack), размеры которых вычисляются во время компиляции и хранятся вместе с кодом метода.[^jvms-2-6] Параметры передаются в локальных переменных: у статического метода они начинаются с локальной переменной 0; у метода экземпляра локальная переменная 0 содержит `this`, а параметры начинаются с 1. `long` или `double` занимает две локальные переменные.[^jvms-2-6-1] Вызывающий метод кладёт аргументы на свой стек операндов, и результат возвращается на него же.[^jvms-2-6-2]

```java title="Calls.java"
public class Calls {
    private long balance;

    static long fee(long amount, int bps) {
        return amount * bps / 10_000;
    }

    void deposit(long amount) {
        balance += amount;
    }

    public static void main(String[] args) {
        Calls account = new Calls();
        account.deposit(fee(20_000, 150));
        System.out.println(account.balance);
    }
}
```

Программа печатает `300`. `javap -c -p Calls` дизассемблирует байт-код каждого метода, включая приватные;[^javap] вывод JDK 17, сокращённый до трёх методов:

```text
  static long fee(long, int);
    Code:
       0: lload_0
       1: iload_2
       2: i2l
       3: lmul
       4: ldc2_w        #7                  // long 10000l
       7: ldiv
       8: lreturn

  void deposit(long);
    Code:
       0: aload_0
       1: dup
       2: getfield      #9                  // Field balance:J
       5: lload_1
       6: ladd
       7: putfield      #9                  // Field balance:J
      10: return

  public static void main(java.lang.String[]);
    Code:
       0: new           #10                 // class Calls
       3: dup
       4: invokespecial #15                 // Method "<init>":()V
       7: astore_1
       8: aload_1
       9: ldc2_w        #16                 // long 20000l
      12: sipush        150
      15: invokestatic  #18                 // Method fee:(JI)J
      18: invokevirtual #22                 // Method deposit:(J)V
      21: getstatic     #26                 // Field java/lang/System.out:Ljava/io/PrintStream;
      24: aload_1
      25: getfield      #9                  // Field balance:J
      28: invokevirtual #32                 // Method java/io/PrintStream.println:(J)V
      31: return
```

Прочитайте его по правилам выше:

- В статическом `fee` параметр `amount` находится в локальных переменных 0–1 (`lload_0`), а `bps` — в локальной переменной 2 (`iload_2`).
- В методе экземпляра `deposit` локальная переменная 0 — это `this` (`aload_0`), а `amount` находится в локальных переменных 1–2 (`lload_1`).
- `main` кладёт на стек целевой объект `account` и два аргумента, затем вызывает `fee` инструкцией `invokestatic`, а `deposit` — инструкцией `invokevirtual`, которая выполняет диспетчеризацию по классу объекта во время выполнения.[^jvms-2-11-8] `(JI)J` — это дескриптор метода: параметры `long, int`, результат `long`.

Статический метод, вызванный через переменную, вообще не использует объект. Переменная вычисляется, а её значение отбрасывается, поэтому она даже не проверяется на `null`:[^jls-15-12-4-1] если в классе `Pricing` есть `static String currency()`, то `Pricing p = null; p.currency()` на JDK 17 возвращает `"EUR"` без исключения. `javac -Xlint:static` предупреждает о таких вызовах; пишите `Pricing.currency()`.

### Насколько глубокой может быть рекурсия

Сколько фреймов помещается на стек — не фиксированное число. Спецификация JVM разрешает стекам иметь фиксированный размер или расти динамически и позволяет реализациям давать пользователю управлять размером;[^jvms-2-5-2] размер фрейма зависит от реализации.[^jvms-2-6] В HotSpot размер стека потока задаётся через `-Xss` (подробнее в части для senior).[^java-xss]

Переписывание метода в хвостово-рекурсивную форму не помогло на HotSpot 17 в этом тесте: рекурсивный вызов — последнее, что делает метод, и стек всё равно переполняется.

```java title="TailCall.java"
public class TailCall {
    static long sumTo(long n, long acc) {
        if (n == 0) {
            return acc;
        }
        return sumTo(n - 1, acc + n);   // a tail call: nothing left to do after it
    }

    public static void main(String[] args) {
        System.out.println(sumTo(1_000, 0));
        try {
            System.out.println(sumTo(10_000_000, 0));
        } catch (StackOverflowError e) {
            System.out.println("10 million: " + e);
        }
    }
}
```

Вывод на JDK 17 (и с `-Xss64m` тоже):

```text
500500
10 million: java.lang.StackOverflowError
```

Поэтому в Java рекурсия подходит для задач с небольшой и ограниченной глубиной, как в сбалансированном дереве; когда глубина растёт вместе с входными данными, цикл позволяет обойти это ограничение.

## Senior: методы в продакшене

### Ловушки перегрузки в широко используемых API

Разрешение перегрузки смотрит только на статические типы и предпочитает расширение упаковке,[^jls-15-12-2] и это объясняет сюрпризы в этой программе:

```java title="ApiSurprises.java"
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Set;

public class ApiSurprises {
    public static void main(String[] args) {
        List<Integer> retryCodes = new ArrayList<>(List.of(500, 1, 503));
        retryCodes.remove(1);                    // remove(int index)
        System.out.println(retryCodes);
        retryCodes.remove(Integer.valueOf(500)); // remove(Object o)
        System.out.println(retryCodes);

        Set<Long> blockedIds = Set.of(42L);
        int id = 42;
        System.out.println(blockedIds.contains(id));        // boxed to Integer
        System.out.println(blockedIds.contains((long) id)); // boxed to Long

        int[] amounts = {100, 200};
        System.out.println(Arrays.asList(amounts).size());  // List<int[]>
    }
}
```

Вывод:

```text
[500, 503]
[503]
false
true
1
```

- У `List` есть `remove(int index)` и `remove(Object o)`.[^list-remove] Для `remove(1)` метод `remove(int)` применим в фазе 1, поэтому удаляется элемент с **индексом** 1, а не значение 1.
- `contains` принимает `Object`, поэтому `contains(id)` компилируется: `id` упаковывается в `Integer`. `contains` сравнивает через `equals`,[^collection-contains] а `Long.equals` возвращает `true` только для аргумента типа `Long`,[^long-equals] поэтому для заблокированного id ответ — `false`. `javac` компилирует это без предупреждения, и проверка по списку блокировок молча пропускает id.
- `Arrays.asList(T... a)` возвращает `List<T>`,[^arrays-aslist] а аргументы типа — ссылочные типы, никогда не `int`.[^jls-4-5-1] Массив — это объект,[^jls-4-3-1] поэтому `T` — это `int[]`, и в списке один элемент: сам массив.

У `String.valueOf` есть перегрузки `valueOf(Object)`, которая возвращает `"null"` для `null`, и `valueOf(char[])`.[^string-valueof] Для `String.valueOf(null)` подходят обе, а `char[]` более специфичен, чем `Object`, поэтому компилятор выбирает `valueOf(char[])`;[^jls-15-12-2-5] на JDK 17 это выбрасывает:

```text
Exception in thread "main" java.lang.NullPointerException: Cannot read the array length because "value" is null
```

То же происходит, когда аргумент — переменная типа `char[]`, в которой `null`. Каждая ловушка устраняется, если сделать нужный тип явным в месте вызова (`(long) id`, `Integer.valueOf(500)`, `(Object) null`). В ваших собственных API перегрузки, типы параметров которых связаны упаковкой или отношением подтипов, ставят ту же ловушку; разные имена (`removeAt`, `removeValue`) — нет.

### Развитие перегруженного API

Добавление перегрузки в библиотеку сохраняет двоичную совместимость, но может изменить поведение при следующей **перекомпиляции** вызывающего кода. JLS объясняет почему: сигнатура каждого вызова была определена, когда вызывающий код компилировался, поэтому существующие двоичные файлы продолжают вызывать старый метод, даже если новый более специфичен, а во время выполнения разрешение перегрузки не происходит.[^jls-13-4-23]

<!-- snippet -->
```java
// Audit v1: public static String record(Object event) { return "record(Object)"; }
// Audit v2 adds:  public static String record(String event) { return "record(String)"; }
// Client: System.out.println(Audit.record("payment accepted"));
```

На JDK 17: `Client` компилируется с v1, затем запускается с v1, с v2 и ещё раз после перекомпиляции с v2:

```text
record(Object)
record(Object)
record(String)
```

Тот же клиент вызывает другой метод после обычной пересборки, без каких-либо изменений в собственном коде. Новая перегрузка может также сломать следующую сборку ошибкой неоднозначности, которую старые двоичные файлы никогда не увидят.[^jls-13-4-23] Поэтому для широко используемого API новая перегрузка, типы параметров которой связаны с существующей (отношением подтипов, упаковкой или varargs), — это изменение поведения для вызывающего кода при его следующей сборке; метод с новым именем — нет.

### StackOverflowError в продакшене

Неконтролируемая рекурсия — каталогизированная слабость, CWE-674: программа не контролирует объём рекурсии и потребляет чрезмерные ресурсы, например программный стек.[^cwe-674] В сервисе она может принимать такие формы:

- **Глубина, которую задают входные данные:** рекурсия по вложенным данным из запроса (JSON, XML, дерево категорий, цепочка связанных записей). Входные данные решают, переполнится ли стек потока.
- **Случайные циклы:** `toString`, `equals` или `hashCode`, которые проходят по ссылкам в обе стороны, например клиент печатает свои заказы, а заказы печатают своего клиента (см. [equals, hashCode и toString](../../02-oop/equals-hashcode-tostring/)).

```java title="Cycle.java"
import java.util.ArrayList;
import java.util.List;

public class Cycle {
    static class Customer {
        final List<Order> orders = new ArrayList<>();
        public String toString() { return "Customer" + orders; }
    }

    static class Order {
        Customer customer;
        public String toString() { return "Order(" + customer + ")"; }
    }

    public static void main(String[] args) {
        Customer customer = new Customer();
        Order order = new Order();
        order.customer = customer;
        customer.orders.add(order);
        try {
            System.out.println(customer);
        } catch (StackOverflowError e) {
            StackTraceElement[] trace = e.getStackTrace();
            boolean hasMain = false;
            for (StackTraceElement frame : trace) {
                hasMain |= frame.getMethodName().equals("main");
            }
            System.out.println(e + ", " + trace.length + " frames, main in trace: " + hasMain);
        }
    }
}
```

Вывод на JDK 17:

```text
java.lang.StackOverflowError, 1024 frames, main in trace: false
```

**Трассировка обрезана.** HotSpot записывает не более `MaxJavaStackTraceDepth` фреймов на исключение, по умолчанию 1024 (0 означает все).[^max-trace-depth] Эти 1024 фрейма — вершина стека: повторяющийся цикл, здесь `Customer.toString` и `Order.toString` со вспомогательными методами конкатенации между ними. Фрейма, с которого всё началось (здесь `main`, в сервисе — контроллер или consumer), в журнале нет. Чтобы найти причину, ищите методы, которые повторяются в трассировке; чтобы увидеть точку входа, воспроизведите ошибку с `-XX:MaxJavaStackTraceDepth=0`, что в этой программе даёт трассировку примерно из 5000 фреймов, включающую `main`. Для потока, который прямо сейчас глубоко в рекурсии, `jcmd <pid> Thread.print` печатает все потоки с их трассировками стека.[^jcmd]

**Не перехватывайте её, чтобы продолжить работу.** `StackOverflowError` — это `VirtualMachineError`, класс для ситуации, когда JVM «is broken or has run out of resources necessary for it to continue operating» («сломана или исчерпала ресурсы, необходимые для продолжения работы»).[^vme] JEP 270 объясняет конкретную опасность: ошибка может быть выброшена посреди последовательности изменений и оставить структуру данных в несогласованном состоянии; HotSpot проверяет размер стека при вызове метода, поэтому метод, который уже начал менять общее состояние, может упасть, когда вызывает следующий метод. JEP 270 (JDK 9) резервирует место на стеке только для критических секций в привилегированном коде JDK, помеченных для этого аннотацией, например в `ReentrantLock`, и явно не ставит цель защитить другой код.[^jep270] После `StackOverflowError` в коде приложения безопасно исходить из того, что запрос не выполнен и что любое состояние, которое он менял, может быть повреждено.

**Сначала исправьте код, потом подбирайте размер стека.** Перечисленные причины исправляются в коде: ограничьте глубину вложенности, которую вы принимаете на входе, разорвите циклы ссылок в `toString`/`equals`/`hashCode` или превратите глубокую рекурсию в цикл (следующий раздел). Больший стек лишь сдвигает предел, поэтому он подходит для работы, глубина которой законно велика и известна.

### Размер стека потока: -Xss и стеки отдельных потоков

`-Xss` задаёт размер стека потока; по умолчанию это 1024 КБ на Linux/x64 и macOS, а на Windows значение зависит от виртуальной памяти.[^java-xss] `-XX:ThreadStackSize` — похожая опция, которая принимает размер в килобайтах.[^java-threadstacksize] Это одна настройка для потоков JVM, а не для одного потока: в одном тесте на JDK 17 новый `Thread`, созданный без указания размера стека, уходил в рекурсию примерно на 9500 фреймов с `-Xss512k` и примерно на 101 000 с `-Xss4m`. Поэтому, увеличив её ради одного глубокого пути вызовов, вы увеличиваете стек и остальных потоков.

Для одного потока, которому нужен глубокий стек, у `Thread` есть конструктор с параметром `stackSize`, «the approximate number of bytes of address space» («приблизительное число байт адресного пространства») для его стека. Документация прямо говорит о компромиссе и ограничениях: на некоторых платформах большее значение позволяет уйти в рекурсию глубже до `StackOverflowError`, меньшее значение может позволить существовать большему числу потоков до `OutOfMemoryError`, JVM может считать значение лишь пожеланием, округлить его или проигнорировать, а эффект сильно зависит от платформы.[^thread-stacksize]

```java title="Depth.java"
public class Depth {
    static int depth;

    static void dive() {
        depth++;
        dive();
    }

    static int measure(long stackSizeBytes) throws InterruptedException {
        depth = 0;
        Thread worker = new Thread(null, () -> {
            try {
                dive();
            } catch (StackOverflowError e) {
                // depth now holds the number of frames that fitted
            }
        }, "worker", stackSizeBytes);
        worker.start();
        worker.join();
        return depth;
    }

    public static void main(String[] args) throws InterruptedException {
        System.out.println("512 KB: " + measure(512 * 1024));
        System.out.println("8 MB:   " + measure(8 * 1024 * 1024));
    }
}
```

Один запуск на JDK 17, Windows x64:

```text
512 KB: 10074
8 MB:   208518
```

Числа меняются от запуска к запуску (другой запуск дал 10437 и 208490, третий — 10331 и 521314), а с `-Xint`, при котором всё выполняется в интерпретаторе,[^java-xint] один запуск достиг только 5412 и 94786. Поскольку глубина различается между запусками и между интерпретируемым и скомпилированным кодом, предел глубины, измеренный в тесте, — это оценка, а не гарантия.

**Виртуальные потоки** (окончательно в JDK 21) хранят свои стеки в куче, управляемой сборщиком мусора, в виде объектов stack chunk, которые растут и уменьшаются, вплоть до заданного размера стека платформенного потока. JEP 444 отмечает ограничение: G1 не поддерживает humongous-объекты stack chunk, поэтому виртуальный поток, стек которого достигает половины размера региона G1, а он может быть всего 512 КБ, может получить `StackOverflowError`.[^jep444]

### Превращение рекурсии в цикл

Рекурсию по дереву или цепочке можно переписать в цикл с явным стеком, `Deque`. `Deque` — это объект, который, как и любой объект, размещается в куче,[^jvms-2-5-3] поэтому глубину ограничивает память кучи, а не стек потока:

```java title="Iterative.java"
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;

public class Iterative {
    record Node(long amount, List<Node> children) {}

    static long sumRecursive(Node node) {
        long sum = node.amount();
        for (Node child : node.children()) {
            sum += sumRecursive(child);
        }
        return sum;
    }

    static long sumIterative(Node root) {
        long sum = 0;
        Deque<Node> pending = new ArrayDeque<>();
        pending.push(root);
        while (!pending.isEmpty()) {
            Node node = pending.pop();
            sum += node.amount();
            node.children().forEach(pending::push);
        }
        return sum;
    }

    public static void main(String[] args) {
        Node root = new Node(1, new ArrayList<>());
        Node last = root;
        for (int i = 0; i < 1_000_000; i++) {
            Node next = new Node(1, new ArrayList<>());
            last.children().add(next);
            last = next;
        }
        System.out.println(sumIterative(root));
        try {
            System.out.println(sumRecursive(root));
        } catch (StackOverflowError e) {
            System.out.println("recursive: " + e);
        }
    }
}
```

Вывод на JDK 17 со стеком по умолчанию:

```text
1000001
recursive: java.lang.StackOverflowError
```

Итеративная версия обходит миллион вложенных узлов; рекурсивная переполняет стек на тех же данных. Стеки, очереди и их применение разбираются в уроке [Стеки, очереди и кучи](../../04-algorithms/stacks-queues-heaps/).

### Размер метода и JIT

То, как вы разбиваете код на методы, влияет на то, как HotSpot его компилирует. Подробности относятся к уроку [JIT-оптимизации](../../09-jvm/jit-optimizations/); факты, которые важны, когда вы пишете методы:

- **Небольшие методы встраиваются.** Встраивание (inlining) включено по умолчанию «to increase performance» («для повышения производительности», `-XX:+Inline`).[^java-jit-inline] C2 встраивает вызываемый метод размером до 35 байт байт-кода (`MaxInlineSize`), а часто вызываемый — до `FreqInlineSize`, значение по умолчанию которого зависит от платформы: 325 байт на x86 и x64 в JDK 17.[^java-jit-inline][^c2-inline] У C1 свой предел в 35 байт.[^java-jit-inline] C2 встраивает не более 15 уровней вложенных вызовов (`MaxInlineLevel`).[^c2-inline] Поэтому геттер или короткий вспомогательный метод, вызываемый из горячего кода, обычно встраивается в вызывающий метод.
- **Решения можно увидеть.** `-XX:+PrintInlining` — диагностическая опция, которая включается вместе с `-XX:+UnlockDiagnosticVMOptions`.[^java-diag][^print-inlining] Для горячего метода, вызывающего методы размером 10 и 402 байта, JDK 17 напечатал такие строки:

  ```text
  @ 1   Inline::small (10 bytes)   inline (hot)
  @ 5   Inline::medium (402 bytes)   callee is too large
  @ 5   Inline::medium (402 bytes)   hot method too big
  ```

  «callee is too large» выводит C1, а «hot method too big» — C2; каждый из них отклоняет вызываемый метод, размер которого больше его предела.[^c1-inline][^c2-inline]
- **Огромные методы вообще не компилируются.** С `-XX:+DontCompileHugeMethods`, который включён по умолчанию, HotSpot не компилирует методы больше `HugeMethodLimit`, 8000 байт байт-кода.[^huge-method] Сгенерированный метод размером 9002 байта, вызванный 20 000 раз на JDK 17, не дал ни одной строки в `-XX:+PrintCompilation`; с `-XX:-DontCompileHugeMethods` он был скомпилирован на уровнях 3 и 4. Генераторы кода (парсеры, движки правил, мапперы) и написанные вручную «god-методы» могут оставаться в интерпретаторе всё время жизни процесса, и это выглядит как один эндпоинт, который так и не становится быстрым.
- **Жёсткие ограничения class-файла.** Байт-код метода должен быть короче 65536 байт,[^jvms-4-7-3] а его параметры могут занимать не более 255 слотов, где `this` занимает один, а каждый `long` или `double` — два.[^jvms-4-3-3] `javac` из JDK 17 отклоняет код сверх этих пределов с ошибками `code too large` и `too many parameters`; статический метод с 255 параметрами `int` компилируется, метод экземпляра с теми же параметрами — нет.
- **Varargs выделяют память.** Вызов, который передаёт параметру varargs отдельные аргументы, вычисляется так, как если бы он создавал новый массив, `new T[] { … }`.[^jls-15-12-4-2] Например, у `EnumSet.of` есть перегрузки с фиксированной арностью для одного–пяти элементов, а про его версию с varargs документация говорит, что она, скорее всего, работает медленнее них.[^enumset-of]

## Частые ошибки и заблуждения

- **«Java передаёт объекты по ссылке».** Она передаёт ссылки по значению: метод получает копию ссылки. Он может изменить объект, но присваивание параметру никогда не меняет переменную вызывающего кода.[^jls-8-4-1][^tut-args]
- **«Метод swap может поменять местами две переменные вызывающего кода».** Он меняет местами только собственные копии.[^jls-8-4-1]
- **«`count++` над параметром типа `Integer` меняет счётчик вызывающего кода».** `count++` распаковывает значение, прибавляет 1, упаковывает и сохраняет новое значение в переменную-параметр, которая является собственной копией метода.[^jls-15-14-2][^jls-8-4-1] А вот изменение элемента массива или поля объекта видно вызывающему коду.[^jls-4-3-1-state]
- **«Методы можно перегружать по типу возвращаемого значения».** Тип возвращаемого значения не входит в сигнатуру.[^jls-8-4-2][^tut-methods]
- **«Перегрузка выбирается во время выполнения по типу объекта».** Она выбирается во время компиляции по статическим типам аргументов; класс объекта во время выполнения использует только переопределение.[^jls-8-4-9]
- **«Упаковка идёт раньше расширения».** Фаза 1 разрешает расширение, но не упаковку, поэтому для `int` метод `m(long)` побеждает `m(Integer)`.[^jls-15-12-2]
- **«`setRetries(3)` работает для параметра `byte`, как `byte b = 3`».** Контексты вызова не сужают константы.[^jls-5-3]
- **«Параметр varargs никогда не получает `null`».** `m((String[]) null)` передаёт `null` в качестве массива.[^jls-15-12-4-2]
- **«Перехват `StackOverflowError` делает код безопасным».** Ошибка может прервать метод на середине изменения состояния; JEP 270 защищает только помеченные аннотацией критические секции в привилегированном коде JDK.[^jep270]
- **«Трассировка стека показывает, где началась рекурсия».** HotSpot по умолчанию сохраняет 1024 фрейма — вершину стека.[^max-trace-depth]
- **«Много маленьких методов — это медленно».** HotSpot встраивает небольшие и горячие вызываемые методы; проблема — очень большие методы, потому что они не встраиваются или вообще не компилируются.[^java-jit-inline][^huge-method]

## На собеседовании

### Junior

- Java передаёт параметры по значению или по ссылке? Докажите на примере.
- Чем статический метод отличается от метода экземпляра? Когда вы сделаете метод статическим?
- Что такое перегрузка методов? Могут ли два метода различаться только типом возвращаемого значения?
- Что такое varargs и какой тип у такого параметра внутри метода?
- Что вызывает `StackOverflowError`?

### Middle

- Есть `m(long)`, `m(Integer)` и `m(int...)`. Какой из них вызовет `m(5)` и почему?
- Что произойдёт с `m(null)`, если есть `m(String)` и `m(Object)`? А если `m(String)` и `m(Integer)`?
- Чем перегрузка отличается от переопределения с точки зрения того, когда принимается решение?
- Что делает JVM при вызове метода? Куда попадают аргументы и `this`?
- Помогает ли переписывание рекурсивного метода в хвостово-рекурсивную форму избежать `StackOverflowError` на HotSpot?

### Senior

- `list.remove(1)` на `List<Integer>` удалил не тот элемент, а `set.contains(id)` на `Set<Long>` возвращает `false` для id, который есть в множестве. Объясните оба случая и как вы предотвратите этот класс ошибок.
- Вы добавляете перегрузку в общую библиотеку. Что может измениться для существующих клиентов и когда?
- Сервис пишет в журнал `StackOverflowError` с 1024 повторяющимися фреймами. Как вы найдёте причину и что измените?
- Стали бы вы увеличивать `-Xss`, чтобы исправить `StackOverflowError`? Чего это стоит и какие есть альтернативы?
- Один эндпоинт, построенный на сгенерированном коде, остаётся медленным, сколько бы сервис ни работал. Что вы проверите?

## Проверьте себя

### Junior

- [ ] Я могу объявлять методы с параметрами и возвращаемым значением, использовать `return` и `void` и решать, должен ли метод быть статическим
- [ ] Я могу объяснить на примере, почему метод может изменить объект, но не переменную вызывающего кода
- [ ] Я могу писать перегруженные методы и метод с varargs и вызывать их

### Middle

- [ ] Я могу предсказать, какую перегрузку выберет компилятор, и распознать неоднозначный вызов
- [ ] Я могу объяснить, что происходит во время выполнения при вызове метода, и прочитать локальные переменные и инструкции вызова в выводе `javap -c`
- [ ] Я могу объяснить стек вызовов, фреймы и `StackOverflowError` и когда рекурсия в Java — плохой выбор

### Senior

- [ ] Я могу находить ловушки перегрузки в вызовах API и проектировать перегрузки, которые не удивляют вызывающий код
- [ ] Я могу диагностировать `StackOverflowError` по обрезанной трассировке и выбрать между исправлением кода и большим стеком
- [ ] Я могу объяснить, почему огромные методы медленные в HotSpot и как пределы встраивания связаны с размером метода

## Что почитать дальше

- [JLS §15.12, Method Invocation Expressions](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.12): разрешение перегрузки и выполнение вызова во время работы программы, полностью.
- [JLS §8.4, Method Declarations](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4): параметры, сигнатуры, статические методы и перегрузка.
- [JVMS §2.5.2 и §2.6](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.6): стеки и фреймы.
- [JLS §13.4.23](https://docs.oracle.com/javase/specs/jls/se17/html/jls-13.html#jls-13.4.23): что добавление перегрузки означает для существующих двоичных файлов.
- [JEP 270](https://openjdk.org/jeps/270): почему `StackOverflowError` может повредить состояние.

[^jls-4-3-1]: [Java Language Specification, Java SE 17, §4.3.1 Objects](https://docs.oracle.com/javase/specs/jls/se17/html/jls-4.html#jls-4.3.1)
[^jls-4-5-1]: [Java Language Specification, Java SE 17, §4.5.1 Type Arguments of Parameterized Types](https://docs.oracle.com/javase/specs/jls/se17/html/jls-4.html#jls-4.5.1)
[^jls-4-3-1-state]: [Java Language Specification, Java SE 17, §4.3.1 Objects (two variables referring to the same object)](https://docs.oracle.com/javase/specs/jls/se17/html/jls-4.html#jls-4.3.1-300)
[^jls-4-10-1]: [Java Language Specification, Java SE 17, §4.10.1 Subtyping among Primitive Types](https://docs.oracle.com/javase/specs/jls/se17/html/jls-4.html#jls-4.10.1)
[^jls-4-12-3]: [Java Language Specification, Java SE 17, §4.12.3 Kinds of Variables (method parameters)](https://docs.oracle.com/javase/specs/jls/se17/html/jls-4.html#jls-4.12.3)
[^jls-5-3]: [Java Language Specification, Java SE 17, §5.3 Invocation Contexts](https://docs.oracle.com/javase/specs/jls/se17/html/jls-5.html#jls-5.3)
[^jls-8-4]: [Java Language Specification, Java SE 17, §8.4 Method Declarations](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4)
[^jls-8-4-1]: [Java Language Specification, Java SE 17, §8.4.1 Formal Parameters](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4.1)
[^jls-8-4-2]: [Java Language Specification, Java SE 17, §8.4.2 Method Signature](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4.2)
[^jls-8-4-3-2]: [Java Language Specification, Java SE 17, §8.4.3.2 static Methods](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4.3.2)
[^jls-8-4-5]: [Java Language Specification, Java SE 17, §8.4.5 Method Result](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4.5)
[^jls-8-4-7]: [Java Language Specification, Java SE 17, §8.4.7 Method Body](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4.7)
[^jls-8-4-8-3]: [Java Language Specification, Java SE 17, §8.4.8.3 Requirements in Overriding and Hiding (same erasure)](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4.8.3)
[^jls-8-4-9]: [Java Language Specification, Java SE 17, §8.4.9 Overloading](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4.9)
[^jls-9-6-4-7]: [Java Language Specification, Java SE 17, §9.6.4.7 @SafeVarargs](https://docs.oracle.com/javase/specs/jls/se17/html/jls-9.html#jls-9.6.4.7)
[^jls-13-4-23]: [Java Language Specification, Java SE 17, §13.4.23 Method and Constructor Overloading](https://docs.oracle.com/javase/specs/jls/se17/html/jls-13.html#jls-13.4.23)
[^jls-14-17]: [Java Language Specification, Java SE 17, §14.17 The return Statement](https://docs.oracle.com/javase/specs/jls/se17/html/jls-14.html#jls-14.17)
[^jls-15-7-4]: [Java Language Specification, Java SE 17, §15.7.4 Argument Lists are Evaluated Left-to-Right](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.7.4)
[^jls-15-12-2]: [Java Language Specification, Java SE 17, §15.12.2 Compile-Time Step 2: Determine Method Signature](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.12.2)
[^jls-15-12-2-5]: [Java Language Specification, Java SE 17, §15.12.2.5 Choosing the Most Specific Method](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.12.2.5)
[^jls-15-12-4]: [Java Language Specification, Java SE 17, §15.12.4 Run-Time Evaluation of Method Invocation](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.12.4)
[^jls-15-12-4-1]: [Java Language Specification, Java SE 17, §15.12.4.1 Compute Target Reference (If Necessary)](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.12.4.1)
[^jls-15-12-4-2]: [Java Language Specification, Java SE 17, §15.12.4.2 Evaluate Arguments](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.12.4.2)
[^jls-15-12-4-5]: [Java Language Specification, Java SE 17, §15.12.4.5 Create Frame, Synchronize, Transfer Control](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.12.4.5)
[^jls-15-14-2]: [Java Language Specification, Java SE 17, §15.14.2 Postfix Increment Operator ++](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.14.2)
[^jvms-2-5-2]: [JVM Specification, Java SE 17, §2.5.2 Java Virtual Machine Stacks](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.5.2)
[^jvms-2-5-3]: [JVM Specification, Java SE 17, §2.5.3 Heap](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.5.3)
[^jvms-2-6]: [JVM Specification, Java SE 17, §2.6 Frames](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.6)
[^jvms-2-6-1]: [JVM Specification, Java SE 17, §2.6.1 Local Variables](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.6.1)
[^jvms-2-6-2]: [JVM Specification, Java SE 17, §2.6.2 Operand Stacks](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.6.2)
[^jvms-2-11-8]: [JVM Specification, Java SE 17, §2.11.8 Method Invocation and Return Instructions](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.11.8)
[^jvms-4-3-3]: [JVM Specification, Java SE 17, §4.3.3 Method Descriptors](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-4.html#jvms-4.3.3)
[^jvms-4-7-3]: [JVM Specification, Java SE 17, §4.7.3 The Code Attribute (`code_length`)](https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-4.html#jvms-4.7.3)
[^tut-args]: [The Java Tutorials: Passing Information to a Method or a Constructor](https://docs.oracle.com/javase/tutorial/java/javaOO/arguments.html)
[^tut-methods]: [The Java Tutorials: Defining Methods (Overloading Methods)](https://docs.oracle.com/javase/tutorial/java/javaOO/methods.html)
[^java-xss]: [JDK 17 Tool Specifications: java, Extra Options (`-Xss`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#extra-options-for-java)
[^java-xint]: [JDK 17 Tool Specifications: java, Extra Options (`-Xint`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#extra-options-for-java)
[^java-threadstacksize]: [JDK 17 Tool Specifications: java, Advanced Runtime Options (`-XX:ThreadStackSize`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-runtime-options-for-java)
[^java-diag]: [JDK 17 Tool Specifications: java, Advanced Options (`-XX:+UnlockDiagnosticVMOptions`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-options-for-java)
[^java-jit-inline]: [JDK 17 Tool Specifications: java, Advanced JIT Compiler Options (`-XX:+Inline`, `MaxInlineSize`, `FreqInlineSize`, `C1MaxInlineSize`, `-XX:+PrintCompilation`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/java.html#advanced-jit-compiler-options-for-java)
[^javap]: [JDK 17 Tool Specifications: javap (`-c`, `-p`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/javap.html)
[^jcmd]: [JDK 17 Tool Specifications: jcmd, Commands for jcmd (`Thread.print`)](https://docs.oracle.com/en/java/javase/17/docs/specs/man/jcmd.html#commands-for-jcmd)
[^soe]: [StackOverflowError (Java SE 17 API)](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/StackOverflowError.html)
[^vme]: [VirtualMachineError (Java SE 17 API)](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/VirtualMachineError.html)
[^thread-stacksize]: [Thread (Java SE 17 API): `Thread(ThreadGroup, Runnable, String, long stackSize)`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Thread.html#%3Cinit%3E(java.lang.ThreadGroup,java.lang.Runnable,java.lang.String,long))
[^throwable-trace]: [Throwable (Java SE 17 API): `getStackTrace()`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Throwable.html#getStackTrace())
[^list-remove]: [List (Java SE 17 API): `remove(int)` and `remove(Object)`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/List.html#remove(int))
[^collection-contains]: [Collection (Java SE 17 API): `contains(Object)`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Collection.html#contains(java.lang.Object))
[^long-equals]: [Long (Java SE 17 API): `equals(Object)`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Long.html#equals(java.lang.Object))
[^string-valueof]: [String (Java SE 17 API): `valueOf(Object)` and `valueOf(char[])`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/String.html#valueOf(java.lang.Object))
[^arrays-aslist]: [Arrays (Java SE 17 API): `asList(T...)`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Arrays.html#asList(T...))
[^enumset-of]: [EnumSet (Java SE 17 API): `of(E, E...)`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/EnumSet.html)
[^jep270]: [JEP 270: Reserved Stack Areas for Critical Sections (JDK 9), Motivation, Non-Goals and Description](https://openjdk.org/jeps/270)
[^jep444]: [JEP 444: Virtual Threads (JDK 21), Memory use and interaction with garbage collection](https://openjdk.org/jeps/444)
[^huge-method]: [OpenJDK jdk17u, `compiler_globals.hpp` (`DontCompileHugeMethods`, `HugeMethodLimit`) and `compilationPolicy.cpp` (`CompilationPolicy::can_be_compiled`)](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/compiler/compiler_globals.hpp)
[^max-trace-depth]: [OpenJDK jdk17u, `globals.hpp`: `MaxJavaStackTraceDepth`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/globals.hpp)
[^print-inlining]: [OpenJDK jdk17u, `globals.hpp`: `PrintInlining` (diagnostic)](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/globals.hpp)
[^c2-inline]: [OpenJDK jdk17u, `c2_globals.hpp` (`MaxInlineLevel`), `c2_globals_x86.hpp` (`FreqInlineSize`) and `bytecodeInfo.cpp` (`InlineTree::should_inline`)](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/opto/bytecodeInfo.cpp)
[^c1-inline]: [OpenJDK jdk17u, `c1_GraphBuilder.cpp`: `GraphBuilder::try_inline_full`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/c1/c1_GraphBuilder.cpp)
[^cwe-674]: [CWE-674: Uncontrolled Recursion (MITRE)](https://cwe.mitre.org/data/definitions/674.html)
