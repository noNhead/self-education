---
topic: java-sample.core-apis.collections
lang: ru
translation_of: questions.md
source_commit: null
verification:
  status: draft
  checked_at: null
  checked_by: []
---

# Вопросы: коллекции

> Ответьте на каждый вопрос, прежде чем открывать **Ответ**.

## `equals-hashcode-contract` Каков контракт между equals() и hashCode()?

<details>
<summary>Ответ</summary>

1. Если `a.equals(b)` истинно, то и `a.hashCode() == b.hashCode()` должно быть истинно.[^object-hashcode]
2. Одинаковые хеш-коды *не* означают, что объекты равны: коллизии допустимы.[^object-hashcode]
3. `hashCode()` должен возвращать одно и то же значение, пока не меняются поля, которые использует `equals()`.[^object-hashcode]

> [!WARNING]
> Если переопределить `equals()` без `hashCode()`, `HashMap` и `HashSet` перестанут работать правильно: равные ключи могут попасть в разные корзины, и поиск их не найдёт.

</details>

## `hashmap-internals` Как HashMap устроен внутри?

<details>
<summary>Ответ</summary>

`HashMap` — это массив **корзин**. В каждой корзине лежат записи, ключи которых попадают в этот индекс.[^hashmap-source]

1. `hashCode()` ключа смешивается с его же старшими битами, чтобы их использовали и маленькие таблицы.
2. Индекс корзины равен `(n - 1) & hash`; размер таблицы *n* всегда степень двойки.
3. Коллизии хранятся в связном списке; переполненная корзина превращается в красно-чёрное дерево.
4. Когда число записей превышает *ёмкость × коэффициент загрузки*, таблица удваивается, а записи перераспределяются.

```java title="HashMap.java (JDK source)"
static final int hash(Object key) {
    int h;
    return (key == null) ? 0 : (h = key.hashCode()) ^ (h >>> 16);
}
```

| Константа | Значение | Смысл |
|-----------|---------:|-------|
| `DEFAULT_INITIAL_CAPACITY` | 16 | Корзин в новой таблице |
| `DEFAULT_LOAD_FACTOR` | 0.75 | Насколько заполнить перед ростом |
| `TREEIFY_THRESHOLD` | 8 | Список → дерево в корзине |
| `UNTREEIFY_THRESHOLD` | 6 | Дерево → список после разделения при росте |
| `MIN_TREEIFY_CAPACITY` | 64 | Меньшие таблицы вместо этого растут |

> [!NOTE]
> `HashMap` не потокобезопасен. Для конкурентного доступа используйте `ConcurrentHashMap`.[^hashmap-api]

</details>

## `arraylist-vs-linkedlist` ArrayList или LinkedList: когда что использовать?

<details>
<summary>Ответ</summary>

- **ArrayList** основан на расширяемом массиве: `get(i)` — O(1), добавление в конец — амортизированно O(1), вставка в середину — O(n), потому что элементы сдвигаются.[^arraylist]
- **LinkedList** — двусвязный список: добавление и удаление с любого конца — O(1), но `get(i)` проходит по списку, поэтому это O(n).[^linkedlist]

По умолчанию берите `ArrayList`. Для очереди или стека `ArrayDeque`, скорее всего, будет быстрее `LinkedList`.[^arraydeque]

</details>

[^object-hashcode]: [Object.hashCode() (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#hashCode())
[^hashmap-source]: [OpenJDK source: HashMap.java](https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/HashMap.java)
[^hashmap-api]: [HashMap (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)
[^arraylist]: [ArrayList (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html)
[^linkedlist]: [LinkedList (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedList.html)
[^arraydeque]: [ArrayDeque (Java SE 21 API)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html)
