# BUG-001-DEV: Send the `word` field

| Field | Value |
|-------|-------|
| Parent | [BUG-001](ticket.md) |
| Status | Done |
| Base commit | `9ffff5e` |
| Fix commit(s) | `3b6e5e5` |

## Plan

1. `apps/frontend/src/api.test.ts` (T1, T2) with only `fetch` stubbed, so the real request construction runs.
2. `e2e/save.spec.ts` (T3, T4): type, save, assert the request body, the 201, the message, and the database row.
3. Change `{ wrong: word }` to `{ word }`.

## Red run (tests before fix)

```
FAIL src/api.test.ts > createPalindrome > POSTs the word as {"word": …} JSON, as the API contract requires
  AssertionError: expected { wrong: 'level' } to deeply equal { word: 'level' }
FAIL src/api.test.ts > createPalindrome > escapes quotes and backslashes in the word

✘ e2e/save.spec.ts › saves a typed palindrome through the real API
  expect(request.postDataJSON()).toEqual({ word: "civic" })   - Expected  + Received
```

## Changes

| File | Change |
|------|--------|
| `apps/frontend/src/api.ts` | `JSON.stringify({ word })` |
| `apps/frontend/src/api.test.ts` | new: request method, URL, content type, exact JSON body, escaping, 201 result, 409 message, list query string |
| `e2e/save.spec.ts` | new: real-browser save, request body, 201, message, database row |

Type-aware lint rejected the first draft of the test helpers (`String()` on `RequestInfo`/`BodyInit` can yield `[object Object]`); they narrow the types instead.

## Verification ladder

| Rung | Command | Result |
|------|---------|--------|
| Verify | `npm run verify` | green: 32 rule, 51 backend, 10 frontend tests |
| E2E | `npm run test:e2e` | 8/8 |
| Browser | chrome-devtools on the dev stack | see QA |

## Review adjudication

Adjudicated in [REVIEW-bugfixes](../REVIEW-bugfixes.md); this ticket's accepted findings are the rows marked BUG-001.

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Implemented.
