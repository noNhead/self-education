---
topic: java.basics.how-java-runs
lang: ru
translation_of: questions.md
source_commit: null
verification:
  status: verified
  checked_at: 2026-10-25
  checked_by: [verify-content]
---

# Вопросы: как выполняется Java

> Ответьте на каждый вопрос, прежде чем открывать **Ответ**. Вопросы идут от junior- до senior-уровня, как и урок.

## `run-class-name` Что передать лаунчеру java?

Вы скомпилировали `Hello.java` в `Hello.class` в текущем каталоге. Какая команда запускает программу?

- (a) `java Hello`
- (b) `java Hello.class`
- (c) `javac Hello`
- (d) `java -run Hello`

<details>
<summary>Ответ</summary>

- (a) ✅ Лаунчер принимает имя класса, загружает его и вызывает его метод `main`.[^java]
- (b) ❌ `Hello.class` — это имя файла, а не имя класса: лаунчер ищет класс, который буквально называется `Hello.class`, и завершается с `ClassNotFoundException`.[^java]
- (c) ❌ `javac` компилирует исходные файлы в class-файлы; программы он не запускает.[^javac]
- (d) ❌ У лаунчера нет опции `-run`; JDK 17 останавливается с сообщением "Unrecognized option: -run".[^java]

</details>

## `how-it-executes` Компилируется или интерпретируется?

Какие утверждения о том, как выполняется Java-программа, верны? Выберите все подходящие.

- (a) `javac` компилирует исходные файлы `.java` в class-файлы, содержащие байт-код
- (b) Спецификация JVM разрешает JVM переводить байт-код в машинный код процессора во время работы программы
- (c) JVM читает исходные файлы `.java` и выполняет их строка за строкой
- (d) Байт-код состоит из машинных инструкций процессора того компьютера, на котором он был скомпилирован

<details>
<summary>Ответ</summary>

- (a) ✅ Это и есть работа `javac`; class-файлы содержат инструкции JVM, которые называются байт-кодом.[^javac][^jvms-1-2]
- (b) ✅ Спецификация называет этот вариант: генерация кода just-in-time (JIT).[^jvms-2-13]
- (c) ❌ JVM ничего не знает о языке Java, только о формате class-файла. Даже `java Hello.java` сначала компилирует исходный код в памяти.[^jvms-1-2][^java-source]
- (d) ❌ Байт-код — это набор инструкций JVM, и именно это делает его независимым от оборудования.[^jvms-1-2]

</details>

## `version-65` Какая среда выполнения может загрузить этот класс?

`javap -v Report` печатает `major version: 65`. Какой самый ранний релиз Java SE, JVM которого может загрузить `Report.class`? Ответьте номером релиза, например `11`.

<details>
<summary>Ответ</summary>

**Ответ:** 21.

Major-версия 65 — это Java SE 21. JVM поддерживает все major-версии от 45 до версии своего собственного релиза, поэтому Java 17 (до 61) отвергает этот класс, а Java 21 и новее его загружают.[^jvms21-4-1]

</details>

## `ucve-in-production` Сервис не запускается после деплоя

После деплоя сервис не запускается и выдаёт:

```text
java.lang.UnsupportedClassVersionError: Report has been compiled by a more recent version of the Java Runtime (class file version 65.0), this version of the Java Runtime only recognizes class file versions up to 61.0
```

Что произошло и что это исправит?

- (a) Код скомпилирован для Java 21, а запускается на Java 17: запустите его на Java 21 или новее либо скомпилируйте с `--release 17`, если он не использует ничего более нового
- (b) `Report.class` повредился во время деплоя: скопируйте файл ещё раз
- (c) JVM не хватило памяти при загрузке класса: дайте сервису больше памяти
- (d) В class path не хватает библиотеки: добавьте её в class path

<details>
<summary>Ответ</summary>

- (a) ✅ JVM выбрасывает эту ошибку, когда версия class-файла новее, чем та, которую она поддерживает; 65 — это Java SE 21, а 61 — Java SE 17. Любой из двух способов приводит версии в соответствие.[^ucve][^jvms21-4-1][^javac-release]
- (b) ❌ Сообщение касается номера версии в файле, который JVM прочитала без проблем; повторное копирование того же файла ничего не меняет.[^ucve]
- (c) ❌ О нехватке памяти сообщает `OutOfMemoryError`; эта ошибка относится именно к неподдерживаемой версии class-файла.[^oome][^ucve]
- (d) ❌ О классе, который не удаётся найти, сообщают `ClassNotFoundException` или `NoClassDefFoundError`; здесь класс найден, но его версия не поддерживается.[^cnfe][^ncdfe][^ucve]

</details>

## `explain-jdk-jre-jvm` Объясните JDK, JRE и JVM

Интервьюер спрашивает: «Чем отличаются JDK, JRE и JVM?» Ответьте так, как ответили бы на собеседовании, затем сравните с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** JVM выполняет байт-код из class-файлов. Среда выполнения, JRE, — это JVM плюс библиотеки классов, которыми пользуются программы: этого достаточно, чтобы запускать приложения. JDK добавляет инструменты разработки, например компилятор `javac`, поэтому в нём есть всё необходимое, чтобы собирать и запускать.[^jvms-1-2][^javase8][^tools]

В вашем ответе было:

- [i1] JVM выполняет байт-код из class-файлов
- [i2] Среда выполнения (JRE) добавляет к JVM библиотеки классов
- [i3] JDK добавляет инструменты разработки, например `javac`
- [i4] Они вложены: JDK содержит среду выполнения, которая содержит JVM

</details>

## `wora-honest-answer` Правда ли «write once, run anywhere»?

Интервьюер спрашивает: «Java обещает *write once, run anywhere* („написано однажды — работает везде“). Это полностью правда?» Ответьте, затем сравните с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** В основном да. Class-файлы содержат байт-код, а не машинный код, и их может выполнить любая JVM, поэтому перекомпилировать под каждую операционную систему не нужно. Но среда выполнения должна поддерживать версию class-файла, иначе она выбрасывает `UnsupportedClassVersionError`; это исправляют более новой средой выполнения или `javac --release`. И часть поведения всё же зависит от платформы: например, до Java 18 кодировка по умолчанию зависела от операционной системы и локали.[^jvms-1-2][^ucve][^javac-release][^jep400]

В вашем ответе было:

- [i1] Байт-код не зависит от оборудования и операционной системы; эту независимость обеспечивает JVM
- [i2] Среда выполнения должна поддерживать версию class-файла, иначе выбрасывается `UnsupportedClassVersionError`
- [i3] Исправление: более новая среда выполнения или компиляция с `--release` для более старой
- [i4] Конкретная зависимость от платформы, например кодировка по умолчанию до Java 18

</details>

## `fee-table-init-order` Когда инициализируется таблица комиссий?

Что напечатает эта программа?

```java
public class Fees {
    static class FeeTable {
        static final int BASE_FEE = 25;
        static final int MAX_FEE = Integer.parseInt("500");

        static {
            System.out.println("FeeTable initialized");
        }
    }

    public static void main(String[] args) {
        System.out.println("start");
        System.out.println(FeeTable.BASE_FEE);
        System.out.println(FeeTable.MAX_FEE);
        System.out.println("end");
    }
}
```

<details>
<summary>Ответ</summary>

**Ответ:**

```text
start
25
FeeTable initialized
500
end
```

`BASE_FEE` — константная переменная: `final`, типа `int`, инициализирована литералом. Её чтение не инициализирует `FeeTable`.[^jls-12-4-1][^jls-4-12-4] `MAX_FEE` тоже `final`, но вызов метода не является константным выражением, поэтому чтение этого поля — использование статического поля, которое запускает инициализацию, и статический блок выполняется непосредственно перед ним.[^jls-15-29][^jls-12-4-1]

</details>

## `which-reads-initialize` Какие чтения инициализируют класс?

<!-- snippet -->
```java
static class Limits {
    static final int MAX = 100;
    static final Integer BOXED = 100;
    static final String CURRENCY = "EUR";
    static final long OPENED_AT = System.currentTimeMillis();
    static int counter = 0;

    static {
        System.out.println("Limits initialized");
    }
}
```

Каждая строка ниже — первая инструкция `main` в новом запуске программы. Какие из них напечатают `Limits initialized`? Выберите все подходящие.

- (a) `int m = Limits.MAX;`
- (b) `Integer b = Limits.BOXED;`
- (c) `String c = Limits.CURRENCY;`
- (d) `long t = Limits.OPENED_AT;`
- (e) `int n = Limits.counter;`

<details>
<summary>Ответ</summary>

- (a) ❌ `MAX` — константная переменная (`final`, `int`, инициализирована литералом), а использование константной переменной не инициализирует класс.[^jls-4-12-4][^jls-12-4-1]
- (b) ✅ `Integer` не является ни примитивным типом, ни `String`, поэтому `BOXED` не константная переменная, хотя она и `final`; её использование инициализирует `Limits`.[^jls-4-12-4][^jls-12-4-1]
- (c) ❌ `final String`, инициализированная строковым литералом, — константная переменная.[^jls-4-12-4][^jls-15-29]
- (d) ✅ Вызов метода не является константным выражением, поэтому `OPENED_AT` не константная переменная.[^jls-15-29][^jls-12-4-1]
- (e) ✅ `counter` не `final`, поэтому это не константная переменная; её использование инициализирует класс.[^jls-4-12-4][^jls-12-4-1]

</details>

## `duplicate-class-on-classpath` Две версии одной библиотеки

И `money-1.2.jar`, и `money-2.0.jar` содержат класс `com.acme.Money`. Сервис запускается в Linux так:

<!-- snippet -->
```bash
java -cp app.jar:money-1.2.jar:money-2.0.jar com.acme.Main
```

Какой класс `Money` использует сервис и как это подтвердить?

- (a) Тот, что в `money-1.2.jar`, потому что элементы class path просматриваются по порядку; `-Xlog:class+load` показывает JAR, из которого он взят
- (b) Тот, что в `money-2.0.jar`, потому что JVM выбирает самую новую версию класса; `javap -v` показывает, какую именно
- (c) Никакой: JVM отказывается запускаться, потому что один и тот же класс встречается в class path дважды
- (d) Это меняется от запуска к запуску, потому что загрузчик классов просматривает все JAR параллельно

<details>
<summary>Ответ</summary>

- (a) ✅ Class path просматривается в том порядке, в каком он указан, и следующий элемент просматривается, только если класс не найден в предыдущем.[^classpath-order] `-Xlog:class+load` записывает в журнал каждый загруженный класс вместе с его источником.[^java-xlog] На JDK 17 строка журнала для такой конфигурации заканчивается на `source: file:/…/money-1.2.jar`.
- (b) ❌ Поиск по class path ничего не знает о версиях библиотек: он берёт первый класс с подходящим именем. `javap` дизассемблирует тот class-файл, на который вы ему укажете; он не говорит, какой из них загрузила работающая JVM.[^classpath-order][^javap]
- (c) ❌ Поиск останавливается на первом совпадении, поэтому копия в следующем JAR вообще не просматривается.[^classpath-order]
- (d) ❌ Порядок определяется class path, поэтому результат при каждом запуске одинаков.[^classpath-order]

</details>

## `jar-ignores-classpath` Драйвер есть в class path, но не находится

Вы запускаете сервис так:

<!-- snippet -->
```bash
java -cp lib/postgresql.jar -jar app.jar
```

При запуске `Class.forName("org.postgresql.Driver")` выбрасывает `ClassNotFoundException`, хотя `lib/postgresql.jar` содержит этот класс. Почему?

- (a) С `-jar` этот JAR — источник всех пользовательских классов, а другие настройки class path игнорируются; вместо этого перечислите оба JAR в `-cp` и укажите главный класс
- (b) `ClassNotFoundException` означает, что статический инициализатор драйвера завершился с ошибкой; найдите её причину в журнале
- (c) Опция `-cp` написана перед `-jar`; если перенести её после `app.jar`, лаунчер начнёт её использовать
- (d) JDBC-драйверы можно загружать только из module path, никогда из class path

<details>
<summary>Ответ</summary>

- (a) ✅ Документация `java` говорит о `-jar` именно это.[^java-jar] Например, `java -cp app.jar:lib/postgresql.jar com.acme.Main` находит оба.
- (b) ❌ `ClassNotFoundException` выбрасывается, когда загрузка класса по имени не находит определения. Статический инициализатор, завершившийся с ошибкой, вместо этого выбрасывает `ExceptionInInitializerError`.[^cnfe][^eiie]
- (c) ❌ С `-jar` настройки class path игнорируются, где бы они ни стояли.[^java-jar]
- (d) ❌ Загрузчик классов приложения определяет классы из class path, а также из module path.[^classloader]

</details>

## `could-not-initialize` Каждый запрос падает с NoClassDefFoundError

В журналах платёжного сервиса при каждом запросе появляется:

```text
java.lang.NoClassDefFoundError: Could not initialize class com.acme.fx.RatesCache
```

JAR, содержащий `RatesCache`, есть в class path, и та же сборка вчера работала. Какова наиболее вероятная причина и где её искать?

- (a) Статическая инициализация `RatesCache` не удалась при его первом использовании; найдите в журналах первую `ExceptionInInitializerError` и её причину
- (b) JAR ночью пропал из class path; верните его, и ошибка исчезнет
- (c) `RatesCache.class` слишком новый для среды выполнения; перекомпилируйте его с `--release`
- (d) JVM повторяет инициализацию при каждом запросе, а сервис курсов всё ещё недоступен; ошибка прекратится, когда он вернётся

<details>
<summary>Ответ</summary>

- (a) ✅ Когда статический инициализатор выбрасывает исключение, JVM оборачивает его в `ExceptionInInitializerError` и помечает класс как ошибочный; с этого момента каждая попытка его инициализировать выбрасывает `NoClassDefFoundError`.[^jls-12-4-2][^eiie] "Could not initialize class" — сообщение, которое JDK 17 использует в этом случае.
- (b) ❌ В вопросе сказано, что JAR на месте; к тому же класс, который не смог инициализироваться, даёт эту ошибку, даже когда его class-файл присутствует.[^jls-12-4-2]
- (c) ❌ Слишком новый class-файл отвергается с `UnsupportedClassVersionError`, а не с `NoClassDefFoundError`.[^ucve]
- (d) ❌ JVM не повторяет попытку: после того как класс помечен как ошибочный, каждая попытка завершается неудачей, пока не будет заменена JVM (или загрузчик классов).[^jls-12-4-2]

</details>

## `explain-startup-steps` От `java Main` до первой строки main

Интервьюер спрашивает: «Что происходит между вводом `java Main` и выполнением первой строки `main`?» Ответьте, затем сравните с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** Лаунчер запускает JVM и называет начальный класс. Загрузчик классов находит его байты, и JVM создаёт класс (загрузка). JVM связывает его: проверяет, что class-файл корректен, подготавливает статические поля со значениями по умолчанию и разрешает символьные ссылки, возможно, позже и лениво. Затем она инициализирует класс, выполняя его статические инициализаторы, и вызывает `main`. Все остальные классы проходят те же шаги; класс инициализируется, когда программа впервые его использует, а загружается и связывается тогда же или раньше, и загрузчик классов приложения делегирует запрос родителю, прежде чем искать в class path.[^jvms-5-2][^jvms-5][^jvms-5-4][^jls-12-4-1][^classloader]

В вашем ответе было:

- [i1] Загрузка: загрузчик классов находит байты класса, и JVM создаёт класс
- [i2] Связывание: верификация, подготовка (статические поля получают значения по умолчанию) и разрешение, которое может произойти позже
- [i3] Инициализация выполняет статические инициализаторы до вызова `main`
- [i4] Другие классы инициализируются при первом использовании (а загружаются и связываются тогда же или раньше) через загрузчики, которые сначала делегируют запрос родителю

</details>

## `slow-after-deploy` Медленно в первые минуты после каждого деплоя

После каждого деплоя задержка p99 платёжного API в первые две-три минуты составляет около 900 мс, затем устанавливается на 40 мс. Журналы GC выглядят нормально. Какое объяснение и какой первый шаг подходят лучше всего?

- (a) Новой JVM ещё нужно загрузить, связать и инициализировать используемые классы, и она выполняет горячий код в интерпретаторе или C1, пока C2 его не скомпилирует; отправляйте прогревочный трафик до того, как экземпляр примет живой трафик, и рассмотрите архив CDS или AOT-кэш
- (b) JIT-компиляторы при запуске компилируют каждый метод и съедают процессор; запустите JVM с `-Xint`, чтобы она вообще ничего не компилировала
- (c) Кэш кода заполняется сразу после запуска; увеличьте `-XX:ReservedCodeCacheSize`, чтобы компиляторам хватало места
- (d) Многоуровневая компиляция замедляет запуск; отключите её с `-XX:-TieredCompilation`, чтобы C2 использовался с первого вызова

<details>
<summary>Ответ</summary>

- (a) ✅ Новой JVM ещё нужно загрузить, связать и инициализировать классы, которые использует программа, инициализируя каждый при первом использовании;[^jls-12-4-1] а при многоуровневой компиляции горячие методы компилируются C1 и только позже C2.[^jvms-5][^hotspot-tiered] Компиляция следует за счётчиками вызовов и циклов, поэтому репрезентативный трафик приводит к тому, что горячие пути компилируются заранее;[^compilation-policy] CDS и AOT-кэш сокращают работу по загрузке классов.[^cds][^jep483]
- (b) ❌ `-Xint` выполняет всё в интерпретаторе и полностью отказывается от производительности JIT.[^java-xint] К тому же JIT компилирует методы, которые становятся горячими, а не каждый метод.[^compilation-policy]
- (c) ❌ О переполненном кэше кода сообщает предупреждение, и компиляция останавливается, из-за чего сервис со временем становился бы медленнее, а не только сразу после запуска.[^code-cache-full] Лимит по умолчанию — 240 МБ.[^java-jit]
- (d) ❌ Многоуровневая компиляция существует для того, чтобы ускорить запуск: код C1 с профилированием работает намного быстрее интерпретатора, пока собирается профиль.[^hotspot-tiered]

</details>

## `read-print-compilation` Как читать журнал компиляции

`java -XX:+PrintCompilation` напечатал эти строки для метода `square` на JDK 17:

```text
     38   73       3       Hot::square (4 bytes)
     38   74       4       Hot::square (4 bytes)
     38   73       3       Hot::square (4 bytes)   made not entrant
```

Какое прочтение верно?

- (a) `square` был скомпилирован C1 с полным профилированием, затем C2, и в код C1 больше не входят
- (b) `square` был скомпилирован три раза, потому что его вызывают из трёх мест программы
- (c) `square` выбросил исключение на уровне 3, поэтому его удалили, и вызвать его больше нельзя
- (d) Уровень 4 — менее оптимизированный запасной вариант, на который JVM переключилась после сбоя кода уровня 3

<details>
<summary>Ответ</summary>

- (a) ✅ Четвёртый столбец — уровень компиляции: 3 — это C1 с полным профилированием, а 4 — C2 с оптимизацией по профилю.[^compile-task][^compilation-policy] Третья строка сообщает, что компиляция 73, код уровня 3, стала made not entrant: этот код продолжает существовать, но в него больше не входят.[^nmethod]
- (b) ❌ Второй столбец — идентификатор компиляции. Компиляций две, 73 и 74; третья строка — изменение состояния компиляции 73.[^compile-task]
- (c) ❌ «Made not entrant» — состояние скомпилированного кода, а не метода: вызовы идут в более новый код уровня 4.[^nmethod]
- (d) ❌ Уровень 4 — это C2, самый оптимизирующий уровень.[^compilation-policy][^glossary]

</details>

## `latency-spike-recompile` Быстрый метод внезапно замедлился

Метод оценки фрода работал быстро несколько дней. Сразу после запуска нового типа мерчанта его задержка ненадолго подскакивает, а затем восстанавливается. `-XX:+PrintCompilation` показывает, что его код уровня 4 стал made not entrant, а затем идут новые компиляции того же метода на уровнях 3 и 4. Что произошло?

- (a) Деоптимизация: предположение, с которым был скомпилирован код C2, перестало выполняться, поэтому метод выполнял менее оптимизированный код, пока его не перекомпилировали
- (b) Кэш кода заполнился, поэтому компилятор был отключён, и метод вернулся в интерпретатор
- (c) Класс был выгружен и затем снова загружен из своего JAR, поэтому все его методы пришлось компилировать заново
- (d) Замена на стеке заменила скомпилированный код метода интерпретируемым, чтобы сэкономить место в кэше кода

<details>
<summary>Ответ</summary>

- (a) ✅ Деоптимизация отбрасывает скомпилированный код, предположения которого нарушены, и метод, как правило, перекомпилируется под новое поведение.[^glossary] В скомпилированный код, ставший made not entrant, больше не входят.[^nmethod]
- (b) ❌ Из-за переполненного кэша кода HotSpot печатает предупреждение и прекращает компиляцию; ничто в описании на это не указывает, а время событий указывает, наоборот, на новый тип мерчанта.[^code-cache-full]
- (c) ❌ Ничто в журнале не указывает на загрузку классов; показать её мог бы инструмент `-Xlog:class+load`.[^java-xlog]
- (d) ❌ Замена на стеке работает в обратную сторону: она переключает выполняющийся интерпретируемый или менее оптимизированный фрейм на скомпилированный код.[^glossary]

</details>

## `code-cache-full` Компилятор отключён

Через несколько часов после запуска большой сервис пишет в журнал `CodeCache is full. Compiler has been disabled.`, и его пропускная способность постепенно падает. Какие утверждения верны? Выберите все подходящие.

- (a) Пока компиляция остановлена, методы, которые становятся горячими, не компилируются и продолжают выполняться в интерпретаторе
- (b) `jcmd <pid> Compiler.codecache` показывает структуру и границы кэша кода, а `-XX:ReservedCodeCacheSize` поднимает его лимит
- (c) Перезапуск с `-XX:-TieredCompilation` даёт кэшу кода больше места
- (d) Сообщение означает, что заполнена куча объектов, поэтому проблему решает увеличение `-Xmx`

<details>
<summary>Ответ</summary>

- (a) ✅ Кэш кода — это место, где JVM хранит сгенерированный машинный код; когда он заполнен, HotSpot прекращает компилировать новый код. На JDK 17 при включённой очистке кэша кода (по умолчанию) компиляция возобновляется, когда очистка освобождает память, поэтому это длится, пока компиляция остаётся остановленной.[^hotspot-segmented][^code-cache-full][^code-cache-restart]
- (b) ✅ Именно это печатает команда `jcmd`, а само предупреждение предлагает увеличить размер.[^jcmd][^java-jit][^code-cache-full]
- (c) ❌ Без многоуровневой компиляции лимит кэша кода по умолчанию падает с 240 МБ до 48 МБ.[^java-jit]
- (d) ❌ Кэш кода хранит скомпилированный машинный код, а не объекты; сообщение касается его, а не кучи.[^hotspot-segmented]

</details>

## `faster-startup-choice` Быстрее запуск без смены стека

Команда запускает сервис с библиотеками, активно использующими рефлексию, на JDK 21. К следующему релизу она хочет, чтобы он запускался быстрее. Менять библиотеки нельзя, и поставлять нужно по-прежнему переносимые JAR. Какой первый шаг лучше всего?

- (a) Создать динамический архив AppCDS в тренировочном запуске с `-XX:ArchiveClassesAtExit` и запускать продакшен с `-XX:SharedArchiveFile`
- (b) Собрать GraalVM Native Image сервиса, который, по словам GraalVM, запускается за миллисекунды и не требует прогрева
- (c) Запускать продакшен с `-XX:AOTCache=app.aot`, который сохраняет классы загруженными и связанными между запусками
- (d) Запускать с `-Xshare:off`, чтобы JVM не тратила время при запуске на отображение общего архива в память

<details>
<summary>Ответ</summary>

- (a) ✅ Динамические архивы CDS есть начиная с JDK 13 и архивируют классы, которые использовало приложение; совместное использование данных классов сокращает время запуска и работает с JAR как они есть.[^jep350][^java-appcds][^cds]
- (b) ❌ Native Image собирается в предположении замкнутого мира, поэтому рефлексии может потребоваться конфигурация, а результат — платформенно-зависимый исполняемый файл, а не переносимые JAR.[^native-image]
- (c) ❌ AOT-кэш появился в JDK 24, поэтому в среде выполнения JDK 21 его нет.[^jep483]
- (d) ❌ `-Xshare:off` отключает совместное использование данных классов, а вместе с ним и выигрыш в скорости запуска от архива по умолчанию.[^java-xshare][^cds]

</details>

## `explain-warmup` Объясните проблему прогрева

Интервьюер спрашивает: «После каждого деплоя задержка высокая в течение первых нескольких минут. Почему и что бы вы сделали?» Ответьте, затем сравните с чек-листом.

<details>
<summary>Ответ</summary>

**Образец ответа:** Новой JVM ещё нужно загрузить, связать и инициализировать классы, которые использует программа (инициализация происходит при первом использовании), и она начинает выполнять методы в интерпретаторе. Горячие методы компилируются C1 с профилированием и позже C2, по счётчикам вызовов и циклов, поэтому первые запросы выполняют медленный код. Я бы подтвердил это с помощью `-XX:+PrintCompilation` или `jcmd Compiler.queue`, отправлял бы репрезентативный прогревочный трафик до того, как экземпляр примет живой трафик, и сократил бы работу по загрузке классов архивом AppCDS или, на JDK 24+, AOT-кэшем, который на JDK 25 может также содержать профили методов из тренировочного запуска. Если запуск должен быть почти мгновенным, вариантом будет GraalVM Native Image ценой замкнутого мира.[^jvms-5][^hotspot-tiered][^compilation-policy][^java-jit][^jcmd][^jep350][^jep483][^jep515][^native-image]

В вашем ответе было:

- [i1] Новой JVM ещё нужно загрузить, связать и инициализировать используемые классы; инициализация происходит при первом использовании
- [i2] Код начинает выполняться в интерпретаторе и попадает в C2, только побыв горячим какое-то время (многоуровневая компиляция)
- [i3] Как подтвердить: `-XX:+PrintCompilation` или `jcmd <pid> Compiler.queue`
- [i4] Прогревочный трафик до того, как экземпляр примет живой трафик
- [i5] Сокращение работы при запуске: AppCDS, AOT-кэш (JDK 24+, профили в JDK 25) или Native Image с его компромиссом

</details>

[^java]: [JDK 21 Tool Specifications: java, Description](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#description)
[^java-source]: [JDK 21 Tool Specifications: java, Using Source-File Mode](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#using-source-file-mode-to-launch-single-file-source-code-programs)
[^java-jar]: [JDK 21 Tool Specifications: java, Synopsis (`-jar`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#synopsis)
[^java-xlog]: [JDK 21 Tool Specifications: java, Enable Logging with the JVM Unified Logging Framework](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#enable-logging-with-the-jvm-unified-logging-framework)
[^java-jit]: [JDK 21 Tool Specifications: java, Advanced JIT Compiler Options](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#advanced-jit-compiler-options-for-java)
[^java-xint]: [JDK 21 Tool Specifications: java, Extra Options (`-Xint`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#extra-options-for-java)
[^java-xshare]: [JDK 21 Tool Specifications: java, Extra Options (`-Xshare`)](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#extra-options-for-java)
[^java-appcds]: [JDK 21 Tool Specifications: java, Application Class Data Sharing](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#application-class-data-sharing)
[^javac]: [JDK 21 Tool Specifications: javac, Description](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#description)
[^javac-release]: [JDK 21 Tool Specifications: javac, `--release` option](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html#option-release)
[^javap]: [JDK 21 Tool Specifications: javap](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javap.html)
[^jcmd]: [JDK 21 Tool Specifications: jcmd, Commands for jcmd](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html)
[^tools]: [Java Development Kit Version 21 Tool Specifications](https://docs.oracle.com/en/java/javase/21/docs/specs/man/index.html)
[^jvms-1-2]: [JVM Specification, Java SE 21, §1.2 The Java Virtual Machine](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-1.html#jvms-1.2)
[^jvms-2-13]: [JVM Specification, Java SE 21, §2.13 Public Design, Private Implementation](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html#jvms-2.13)
[^jvms21-4-1]: [JVM Specification, Java SE 21, §4.1 The ClassFile Structure, Table 4.1-A](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html#jvms-4.1)
[^jvms-5]: [JVM Specification, Java SE 21, Chapter 5 Loading, Linking, and Initializing (introduction)](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html)
[^jvms-5-2]: [JVM Specification, Java SE 21, §5.2 Java Virtual Machine Startup](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.2)
[^jvms-5-4]: [JVM Specification, Java SE 21, §5.4 Linking](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html#jvms-5.4)
[^jls-4-12-4]: [Java Language Specification, Java SE 21, §4.12.4 `final` Variables](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.4)
[^jls-12-4-1]: [Java Language Specification, Java SE 21, §12.4.1 When Initialization Occurs](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.4.1)
[^jls-12-4-2]: [Java Language Specification, Java SE 21, §12.4.2 Detailed Initialization Procedure](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.4.2)
[^jls-15-29]: [Java Language Specification, Java SE 21, §15.29 Constant Expressions](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.29)
[^classloader]: [ClassLoader (Java SE 21 API): delegation model and run-time built-in class loaders](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ClassLoader.html)
[^classpath-order]: [Setting the Class Path (JDK 8), Specification Order](https://docs.oracle.com/javase/8/docs/technotes/tools/windows/classpath.html)
[^ucve]: [UnsupportedClassVersionError (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/UnsupportedClassVersionError.html)
[^oome]: [OutOfMemoryError (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/OutOfMemoryError.html)
[^cnfe]: [ClassNotFoundException (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ClassNotFoundException.html)
[^ncdfe]: [NoClassDefFoundError (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/NoClassDefFoundError.html)
[^eiie]: [ExceptionInInitializerError (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ExceptionInInitializerError.html)
[^javase8]: [Java Platform, Standard Edition 8 Documentation](https://docs.oracle.com/javase/8/docs/index.html)
[^hotspot-tiered]: [Java SE 21 HotSpot VM Guide: Performance Enhancements, Tiered Compilation](https://docs.oracle.com/en/java/javase/21/vm/java-hotspot-virtual-machine-performance-enhancements.html)
[^hotspot-segmented]: [Java SE 21 HotSpot VM Guide: Performance Enhancements, Segmented Code Cache](https://docs.oracle.com/en/java/javase/21/vm/java-hotspot-virtual-machine-performance-enhancements.html)
[^glossary]: [HotSpot Glossary of Terms: C2, deoptimization, on-stack replacement](https://openjdk.org/groups/hotspot/docs/HotSpotGlossary.html)
[^compilation-policy]: [OpenJDK jdk17u, `compilationPolicy.hpp`: execution levels and transitions](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/compiler/compilationPolicy.hpp)
[^compile-task]: [OpenJDK jdk17u, `compileTask.cpp`: `CompileTask::print_impl`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/compiler/compileTask.cpp)
[^nmethod]: [OpenJDK jdk17u, `nmethod.hpp`: `make_not_entrant`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/code/nmethod.hpp)
[^code-cache-restart]: [OpenJDK jdk17u, `compileBroker.cpp` (`handle_full_code_cache`) and `sweeper.cpp` (restarting the compiler)](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/runtime/sweeper.cpp)
[^code-cache-full]: [OpenJDK jdk17u, `codeCache.cpp`: `CodeCache::report_codemem_full`](https://github.com/openjdk/jdk17u/blob/master/src/hotspot/share/code/codeCache.cpp)
[^cds]: [Java SE 21 HotSpot VM Guide: Class Data Sharing](https://docs.oracle.com/en/java/javase/21/vm/class-data-sharing.html)
[^jep350]: [JEP 350: Dynamic CDS Archives (JDK 13)](https://openjdk.org/jeps/350)
[^jep400]: [JEP 400: UTF-8 by Default (JDK 18)](https://openjdk.org/jeps/400)
[^jep483]: [JEP 483: Ahead-of-Time Class Loading & Linking (JDK 24)](https://openjdk.org/jeps/483)
[^jep515]: [JEP 515: Ahead-of-Time Method Profiling (JDK 25)](https://openjdk.org/jeps/515)
[^native-image]: [GraalVM Reference Manual: Native Image](https://www.graalvm.org/latest/reference-manual/native-image/)
