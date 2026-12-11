# TASK-004-DEV: Add the test database and integration tests

| Field | Value |
|-------|-------|
| Parent | [TASK-004](ticket.md) |
| Status | Done |
| Base commit | `50c7a12` |
| Fix commit(s) | `7fd3da8` |

## Plan

1. `TEST_DATABASE_URL` (default `…/palindrome_test`); Vitest `globalSetup` creates the database through the server's `postgres` database if absent, then runs `initializeDatabase`.
2. Guard: refuse unless the database name ends in `_test`.
3. `resetDatabase()` truncates before each test; `fileParallelism: false`.
4. Integration tests via `createApp(new PostgresPalindromeRepository(pool)).inject(…)`.
5. Replace the fake-backed tests; README Tests section.

## Red run (tests before fix)

Not a bug fix: the suite proves current behavior. The guard's red path:

```
$ TEST_DATABASE_URL=postgres://palindrome:palindrome@localhost:55432/palindrome npm run test -w @palindrome/backend
Error: Refusing to use database "palindrome" for tests: the test database name must end in "_test".
dev rows: 18 (unchanged)
```

## Decision: the in-memory fake is deleted

The fake generated UUIDv7s in JavaScript (so the "UUIDv7" test proved the fake), ordered by array position with fabricated timestamps, and enforced uniqueness with its own comparison. Holding it to the real repository's behavior would mean re-implementing Postgres; the integration suite already covers the service through the real repository in milliseconds. With it gone, `uuid` had no remaining importer and was removed (TASK-002 AC2 anticipated this).

## Changes

| File | Change |
|------|--------|
| `apps/backend/test/support/test-database.ts` | `testDatabaseUrl()` with `_test` guard, `ensureTestDatabase()`, `resetDatabase()` |
| `apps/backend/test/support/global-setup.ts` | create database, apply schema |
| `apps/backend/vitest.config.ts` | global setup; files run serially |
| `apps/backend/test/palindromes-api.test.ts` | 13 integration tests (below) |
| `apps/backend/test/palindromes.test.ts` | deleted (fake-backed) |
| `apps/backend/tsconfig.json` | includes `vitest.config.ts` for type-aware lint |
| `apps/backend/package.json`, lockfile | `uuid` removed |
| `README.md` | Tests section |

**Tests:** public 201 shape (exact keys, ISO `createdAt`); id is UUIDv7 *and* `uuid_extract_version(id) = 7` in Postgres; 409 exact duplicate; 409 case-variant duplicate; 400 ×4 (missing, empty, whitespace, non-palindrome) each asserting nothing was saved; GET defaults; newest-first pagination with totals; empty page past the end; seeds idempotent; guard refuses non-`_test`.

**Deliberately not asserted (AC5):** `a b a`/`aba` both saving, `!!!` accepted, `Race car!` rejected. Those are spec violations; BUG-003 adds them red-first.

## Verification ladder

| Rung | Command | Result |
|------|---------|--------|
| Typecheck | `npm run typecheck` | green |
| Lint | `npm run lint` | 0 problems |
| Format | `npm run format:check` | clean |
| Tests | `npm run test` | 17 rule + 13 backend + 5 frontend |
| Build | `npm run build` | green; `dist/` has only `src` output |
| DB isolation | dev row count before/after | 18 / 18 |
| Self-creating test DB | `DROP DATABASE palindrome_test`, rerun | recreated; 15/15 (before the fake's removal) |

## Review adjudication

Adjudicated in [REVIEW-foundation](../REVIEW-foundation.md); this ticket's accepted findings are the rows marked TASK-004.

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Implemented.
