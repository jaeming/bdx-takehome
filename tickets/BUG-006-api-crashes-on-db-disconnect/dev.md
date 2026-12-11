# BUG-006-DEV: Survive database restarts

| Field | Value |
|-------|-------|
| Parent | [BUG-006](ticket.md) |
| Status | Done |
| Base commit | `fb18175` |
| Fix commit(s) | `19be1c5` |

## Plan

1. Red tests: an idle pooled connection terminated server-side with `pg_terminate_backend` (the real failure, no mocks); 503 for connection-class errors on both endpoints; 500 still for unexpected errors; `/health` 200 with the database and 503 without.
2. Pool `error` listener that logs; `connectionTimeoutMillis` 2 s so an outage fails fast.
3. Map connection-class errors (`ECONNREFUSED`, `ECONNRESET`, `ETIMEDOUT`, `ENOTFOUND`, `EAI_AGAIN`, SQLSTATE `57P01`–`57P03`, class `08`, and pg's "Connection terminated…" / connect-timeout messages) to 503 "Database unavailable.".
4. `PalindromeRepository.ping()`; `/health` uses it.

## Red run (tests before fix)

```
× keeps the process alive when Postgres terminates an idle pooled connection
  Unhandled Errors: error: terminating connection due to administrator command
× answers 503 when the database is unavailable (ECONNREFUSED / 57P01 / 57P03 / 08006)
× reports 503 when the database does not answer
✓ still answers 500 for unexpected failures   (guard)
✓ reports healthy when the database answers   (guard)
```

The first red is the production crash reproduced inside the test runner: the same unhandled `'error'` event that killed the dev API during intake.

## Changes

| File | Change |
|------|--------|
| `apps/backend/src/db.ts` | pool `error` listener, `connectionTimeoutMillis: 2000`, `ping()` |
| `apps/backend/src/palindromes.ts` | `ping()` on the repository interface |
| `apps/backend/src/errors.ts` | `isDatabaseUnavailable`; 503 mapping |
| `apps/backend/src/server.ts` | `/health` checks the database |
| `apps/backend/test/database-outage.test.ts` | new: 8 tests |
| `apps/backend/test/cors.test.ts` | stub repository gains `ping` |
| `openapi.yaml`, `README.md` | `/health`, 503 behavior |

## Verification ladder

| Rung | Command | Result |
|------|---------|--------|
| Verify | `npm run verify` | green: 156 backend, 74 frontend |
| E2E | `npm run test:e2e` | 15/15 |
| Live outage | see QA | pass |

## Review adjudication

Adjudicated in [REVIEW-bugfixes](../REVIEW-bugfixes.md); this ticket's accepted findings are the rows marked BUG-006. Fixed in `13402f7` (query and statement timeouts, real-pool outage tests, precise classification).

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Implemented.
