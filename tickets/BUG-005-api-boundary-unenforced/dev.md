# BUG-005-DEV: Enforce the contract at the API boundary

| Field | Value |
|-------|-------|
| Parent | [BUG-005](ticket.md) |
| Status | Done |
| Base commit | `a22e78f` |
| Fix commit(s) | `3032a33` |

## Decision amended during Dev: explicit validation, not Fastify route schemas

The ratified plan was Fastify route schemas. Before building on it, the lead checked Fastify's default schema behavior:

```
schema word: {type: "string"}       {"word":12321}  → 200, body {"word":"12321"}
                                     {"word":true}   → 200, body {"word":"true"}
schema page: {type: "integer"}       ?page=1e2       → 200, page 100
```

Fastify's validator coerces types by default, so a schema would have turned the number `12321` into the palindrome `"12321"` and saved it. Making schemas safe needs coercion disabled for the whole app, a mapping from validator keywords to the contract's messages, and, for query strings, a digits pattern plus range checks in code anyway: the same rule in two places. Explicit validation, one function per input, gives exact messages and makes coercion impossible by construction. Framework-level failures (malformed JSON, media type, body size, unknown route) go through one mapper. `openapi.yaml` remains the documented contract, and the integration tests pin the code to it.

## Red run (tests before fix)

```
27 failed | 26 passed (53)
× rejects 'a number' / 'a boolean' / 'null' / 'an array' …     ("Word must not be empty." or 201)
× rejects 'a 501-character word' …                              (201)
× rejects 'a word with a NUL byte' …                            (500)
× rejects 'a word with a tab' …                                 (201)
× rejects 'a word with lone surrogates' …                       (201, stored as U+FFFD)
× rejects 'a word that grows past 500 characters when normalized'
× rejects malformed JSON with the error shape                   (Fastify's own shape)
× rejects a non-JSON content type with 415 …                    (400)
× rejects an oversized body with 413 …                          (Fastify's own shape)
× answers unknown routes with 404 and the error shape
× rejects page = 0, -1, 1.5, 2abc, abc, "", 1e2, 99999999999999999999, 1000001 (silently rewritten, or 500)
× rejects pageSize = 0, 51, 1e2, abc, 5.5

✘ e2e/boundary.spec.ts (pre-fix backend): "Word must be at most 500 characters." never shown
```

The 500-character acceptance test passed before and after (a guard).

## Changes

| File | Change |
|------|--------|
| `apps/backend/src/palindromes.ts` | `getWord`: object with `word`; string; non-blank; well-formed Unicode; ≤ 500 code points; no `\p{Cc}`. Normalized form ≤ 500. `parseBoundedInteger`: digits only, safe integer, within bounds, else 400 naming the parameter and range |
| `apps/backend/src/errors.ts` | `fromFrameworkError` maps Fastify content-type and body errors to `ApiError` with stable messages |
| `apps/backend/src/server.ts` | `bodyLimit` 16 KiB; `text/plain` parser removed (JSON only); error handler; `{ error: "Not found." }` |
| `apps/backend/tsconfig.json`, `tsconfig.json` | `lib` ES2024 (`String.prototype.isWellFormed`); the root config type-checks backend modules imported by E2E |
| `apps/backend/test/palindromes-api.test.ts` | 29 boundary tests |
| `e2e/boundary.spec.ts` | new: 501-character paste shows the API's reason |
| `openapi.yaml` | `maxLength` 500, `page` maximum, GET 400, POST 413/415, fuller 400 description |
| `README.md` | API section |

`openapi.yaml` lint (`@redocly/cli`): no new findings; one baseline warning fixed (GET now has a 4xx). Remaining baseline items are intentional: no security scheme (no auth by design), localhost server URL.

## Verification ladder

| Rung | Command | Result |
|------|---------|--------|
| Verify | `npm run verify` | green (first attempt failed: root tsconfig lacked ES2024; fixed before commit) |
| E2E | `npm run test:e2e` | 15/15 |
| Live API | Report table replayed | see QA |

## Review adjudication

Adjudicated in [REVIEW-bugfixes](../REVIEW-bugfixes.md); this ticket's accepted findings are the rows marked BUG-005. Fixed in `78e9129` (strict UTF-8 JSON, bidi controls rejected, error shape for every rejection, mutation tests).

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Implemented. Schema decision amended with evidence (above).
