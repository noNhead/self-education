---
id: sa.api.safe-and-idempotent-methods
title: Safe and idempotent HTTP methods
lang: en
track: SA
module: 02-api
order: 20
level: junior
interview_relevance: high
prerequisites: []
tags: [http, api-design]
applies_to: "HTTP semantics as defined in RFC 9110"
estimated_minutes: 10
sources:
  - id: rfc9110
    title: "RFC 9110: HTTP Semantics"
    url: https://www.rfc-editor.org/rfc/rfc9110
    tier: 1
  - id: mdn-idempotent
    title: "MDN Glossary: Idempotent"
    url: https://developer.mozilla.org/en-US/docs/Glossary/Idempotent
    tier: 2
verification:
  status: verified
  checked_at: 2026-10-20
  checked_by: [verify-content]
---

# Safe and idempotent HTTP methods

## TL;DR

- A method is safe if its defined semantics are essentially read-only.[^safe]
- Of the methods defined in RFC 9110, GET, HEAD, OPTIONS and TRACE are safe.[^safe]
- A method is idempotent if multiple identical requests have the same intended effect on the server as a single request.[^idem]
- PUT, DELETE and all safe methods are idempotent.[^idem]

## Explanation

Being safe does not prevent a server from having side effects; it means the client did not request them.[^safe]

A client can automatically retry an idempotent request if the connection fails before it reads the response.[^idem]

Idempotency concerns the state of the server, not the response: a repeated DELETE may return a different status code than the first one.[^mdn]

## Examples

<!-- snippet -->
```http
DELETE /orders/42 HTTP/1.1
Host: example.com
```

[^safe]: [RFC 9110, §9.2.1 Safe Methods](https://www.rfc-editor.org/rfc/rfc9110#section-9.2.1)
[^idem]: [RFC 9110, §9.2.2 Idempotent Methods](https://www.rfc-editor.org/rfc/rfc9110#section-9.2.2)
[^mdn]: [MDN Glossary: Idempotent](https://developer.mozilla.org/en-US/docs/Glossary/Idempotent)
