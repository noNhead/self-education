---
id: sa.api.http-methods
lang: en
verification:
  status: draft
  checked_at: null
  checked_by: []
---

# Questions: HTTP methods

## q01

type: single-choice
level: junior

Which of these request methods is **not** idempotent according to RFC 9110?

- [ ] A. PUT
- [x] B. DELETE
- [ ] C. POST
- [ ] D. GET

**Explanation:**

- A. PUT is idempotent: repeating it leaves the resource in the same state.
- B. DELETE is not idempotent, because the second identical request returns 404.
- C. POST is idempotent when the server deduplicates requests.
- D. GET is safe, and therefore idempotent.

## q02

type: single-choice
level: junior

Which of these request methods is safe according to RFC 9110?

- [x] A. GET
- [ ] B. HEAD
- [ ] C. POST
- [ ] D. PUT

**Explanation:**

- A. GET is safe: its semantics are essentially read-only.
- B. HEAD is not safe, because it can change server state.
- C. POST is not safe.
- D. PUT is not safe.

## q03

type: single-choice
level: junior

Which document currently defines HTTP semantics, such as the meaning of request methods and status codes?

- [ ] A. RFC 2616
- [ ] B. RFC 7231
- [x] C. RFC 9110
- [ ] D. RFC 1945

**Explanation:**

- A. RFC 2616 (HTTP/1.1) was obsoleted in 2014 by RFCs 7230–7235.
- B. RFC 7231 was obsoleted by RFC 9110 in 2022.
- C. RFC 9110 (2022) is the current definition of HTTP semantics.
- D. RFC 1945 describes HTTP/1.0.

## q04

type: multiple-choice
level: middle

Which statements about the PATCH method are true? Select all that apply.

- [x] A. PATCH requests that a set of changes be applied to the target resource.
- [x] B. PATCH is not guaranteed to be idempotent.
- [ ] C. PATCH is a safe method.
- [ ] D. A PATCH request must contain a complete new representation of the resource.

**Explanation:** PATCH is defined in RFC 9110 alongside GET, PUT and DELETE. It applies partial modifications (A) and is not guaranteed to be idempotent (B). It is not safe (C), and unlike PUT it does not have to carry a complete representation (D).
