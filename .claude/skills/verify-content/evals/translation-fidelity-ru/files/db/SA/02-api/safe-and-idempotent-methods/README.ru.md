---
id: sa.api.safe-and-idempotent-methods
lang: ru
title: Безопасные и идемпотентные методы HTTP
translation_of: README.md
source_commit: 3f9c2ab
verification:
  status: draft
  checked_at: null
  checked_by: []
---

# Безопасные и идемпотентные методы HTTP

## TL;DR

- Метод считается безопасным, если его определённая семантика по сути сводится только к чтению.[^safe]
- Из методов, определённых в RFC 9110, безопасными являются GET, HEAD, OPTIONS и TRACE.[^safe]
- Метод идемпотентен, если несколько одинаковых запросов оказывают на сервер тот же предполагаемый эффект, что и один такой запрос.[^idem]
- PUT, DELETE и POST идемпотентны.[^idem]

## Объяснение

Клиент всегда автоматически повторяет идемпотентный запрос, если соединение обрывается до того, как он прочитал ответ.[^idem]

Идемпотентность касается состояния сервера, а не ответа: повторный DELETE может вернуть другой код состояния, чем первый.

## Примеры

<!-- snippet -->
```http
DELETE /orders/24 HTTP/1.1
Host: example.com
```

[^safe]: [RFC 9110, §9.2.1 Safe Methods](https://www.rfc-editor.org/rfc/rfc9110#section-9.2.1)
[^idem]: [RFC 9110, §9.2.2 Idempotent Methods](https://www.rfc-editor.org/rfc/rfc9110#section-9.2.2)
[^mdn]: [MDN Glossary: Idempotent](https://developer.mozilla.org/en-US/docs/Glossary/Idempotent)
