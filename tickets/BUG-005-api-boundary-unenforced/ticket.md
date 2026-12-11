# BUG-005: The API does not enforce its contract at the boundary: hostile input causes 500s and misleading errors

| Field | Value |
|-------|-------|
| Type | Bug |
| Status | Done |
| Severity | Medium |
| Sub-tasks | [BUG-005-DEV](dev.md) · [BUG-005-QA](qa.md) |
| Related | Audit findings #7, #8 (lone surrogates), #14, #15, #18. Depends on TASK-002 (patched Fastify fixes schema-validation bypass advisories). |

## Report (Support)

**Summary:** Request validation is hand-written and partial. Inputs the contract never anticipated reach Postgres and crash the request, wrong types get the wrong message, and invalid query values are silently rewritten.

**Environment:** commit `bcced13`, `curl` against `npm run dev`; backend log captured.

**Steps to reproduce and actual results:**

| Request | Actual | Problem |
|---|---|---|
| POST 6,000-char incompressible palindrome | **500** | log: `index row size 6016 exceeds btree version 4 maximum 2704 for index "palindromes_normalized_word_key"` |
| POST `{"word":"x\u0000x"}` | **500** | Postgres `text` cannot store NUL |
| POST `{"word":"\ud83dk7k\ud83d"}` (lone surrogates) | 201, stored as `�k7k�` | saved text differs from submitted text |
| GET `?page=99999999999999999999` | **500** | offset `1e+21` overflows `bigint` |
| POST `{"word":12321}` | 400 "Word must not be empty." | message is false; the problem is the type |
| POST body `nope` with JSON content type | 400 `{statusCode, code, error:"Bad Request", message}` | not the spec's `ErrorResponse` shape `{error}` |
| GET `?page=2abc` / `?page=1.9` / `?pageSize=1e2` | 200 with page 2 / 1 / pageSize 1 | silently reinterpreted |
| GET `?page=0` / `?pageSize=51` | 200 with page 1 / pageSize 50 | openapi declares `minimum: 1`, `maximum: 50` |

**Expected:** openapi documents only 201/400/409 for POST and 200 for GET; every error body is `{ "error": string }`. Rugged: invalid input is rejected explicitly at the boundary, never crashes, never silently rewritten.

## Acceptance criteria (Product)

- **AC1:** No request body or query string can produce a 500. Each row above gets a 400 with `{ "error": "<accurate message>" }`, except the long input, which gets 400 when over the limit and 201/409 when within it.
- **AC2:** `word` must be a string of 1 to 500 characters that is well-formed Unicode and contains no control characters; violations get specific messages ("Word must be a string.", "Word must be at most 500 characters.", …).
- **AC3:** `page` and `pageSize` must be integer strings matching `^[0-9]+$` within the documented bounds (`page` 1 to 1,000,000; `pageSize` 1 to 50); otherwise 400.
- **AC4:** Every 4xx from the API, including Fastify's own (malformed JSON, unsupported media type, body too large), uses the `{ error }` shape.
- **AC5:** `openapi.yaml` documents `maxLength: 500`, the `page` maximum, and the new GET 400 response.

**Out of scope:** the normalization rule itself (BUG-003).

**Decisions:**
- `[PROPOSED]` **Reject invalid pagination with 400** instead of clamping. *Recommendation:* yes. openapi already declares the bounds, so 400 enforces the contract as written; silent clamping hides client bugs. This adds a 400 response to `GET /palindromes`, a contract change, documented in AC5. → *Ratified:* 2026-12-11, recommendation adopted (Benji: "use best judgment on estimated ROI")
- `[PROPOSED]` **Maximum word length 500 characters**, and the normalized form is also checked against the same limit, since NFKD can expand some characters many times over. *Recommendation:* yes: 500 is generous for any real phrase and keeps the index key far below Postgres's 2,704-byte limit. → *Ratified:* 2026-12-11, recommendation adopted (Benji: "use best judgment on estimated ROI")
- *(Amended 2026-12-11 during Dev: explicit validation instead; Fastify's schema validator coerces `12321` to `"12321"` by default. Evidence in [dev.md](dev.md).)* `[PROPOSED]` **Use Fastify route schemas** (JSON Schema mirroring `openapi.yaml`) plus a `setErrorHandler` that maps validation errors to `{ error }`, rather than extending the hand-written checks. *Recommendation:* yes, it is Fastify's built-in boundary, and the spec and the code then say the same thing in the same language. Semantic checks (well-formed Unicode, palindrome, normalized length) stay in the service. → *Ratified:* 2026-12-11, recommendation adopted (Benji: "use best judgment on estimated ROI")

## Definition of done

- [x] All acceptance criteria verified on the real local stack at a recorded SHA
- [x] New tests failed before the fix for the stated reason, and pass after
- [ ] Red team specifically targets the boundary
- [x] Verification ladder green; comment audit clean
- [x] Blind reviews and red team adjudicated ([REVIEW-bugfixes](../REVIEW-bugfixes.md))
- [x] `openapi.yaml` and README updated
- [x] Ticket index updated

## Audit (Architect)

**Root cause:** `server.ts` registers routes with no schemas; `palindromes.ts:100-111` `getWord` checks only presence and `trim().length`; `:113-116` `parsePositiveInt` uses `parseInt` and falls back silently; no `setErrorHandler`.

**Blast radius:** `server.ts`, `palindromes.ts`, `errors.ts`, `openapi.yaml`, frontend error display (messages change wording).

**Data implications:** existing rows longer than 500 characters remain readable; only new writes are limited.

**Related defects found:** none beyond those merged here.

## Test plan (QA, written before code)

| ID | Layer | Case | Expected |
|----|-------|------|----------|
| T1 | Integration | Every row of the Report table | 400 `{ error }` with an accurate message |
| T2 | Integration | 500-char valid palindrome; 501-char | 201; 400 |
| T3 | Integration | Input whose NFKD form exceeds 500 chars (e.g. repeated `ﷺ`) | 400 |
| T4 | Integration | `page=1`, `page=1000000`, `pageSize=50` | 200 |
| T5 | Integration | `Content-Type: text/plain` body; >1 MB body | 4xx `{ error }` |
| T6 | Contract | Every 4xx response in the suite | body matches `ErrorResponse` |

**Edge cases considered:** `\t` and `\n` inside a phrase (control characters: reject; README says whitespace is ignored, but control characters other than space are not whitespace a user types into this UI); `page=01` (accept as 1); empty query value `page=` (400).

**Existing tests that mislead or hide this bug:** none exist for any 400 path; TASK-004 adds the baseline.

## Log

- 2026-12-11 — Drafted. Long-input 500 reproduced by lead only with incompressible input (a repetitive 3,000-char input succeeds because Postgres compresses the key). Merged the planned separate "loose contract" ticket here: same root cause.
- 2026-12-11 — Ratified by Benji: full scope, judgment on ROI, E2E everything.
- 2026-12-11 — Bug-fix milestone review: reopened and fixed in `78e9129` (strict UTF-8 JSON, bidi controls rejected, error shape for every rejection, mutation tests); see [REVIEW-bugfixes](../REVIEW-bugfixes.md).
- 2026-12-11 — Final regression sweep passed at `07c3c28`. Done.
