# TASK-004-DEV: Add the test database and integration tests

| Field | Value |
|-------|-------|
| Parent | [TASK-004](ticket.md) |
| Status | Not started |
| Base commit | — |
| Fix commit(s) | — |

## Plan

1. `TEST_DATABASE_URL` (default `postgres://palindrome:palindrome@localhost:55432/palindrome_test`); vitest `globalSetup` connects to the server's `postgres` database, runs `CREATE DATABASE palindrome_test` if absent, then runs `initializeDatabase`.
2. Guard: refuse unless the database name ends in `_test`.
3. Helper `resetDatabase()` (truncate + seed) in `beforeEach`; DB test files run in a single worker.
4. Integration tests via `createApp(new PostgresPalindromeRepository(pool)).inject(...)`.
5. Replace the two misleading assertions; decide whether the fake survives (only if it matches real behavior).
6. README: how tests find their database.

## Red run (tests before fix)

Not a bug fix: record the new suite passing against current behavior, plus T5 guard aborting.

```
```

## Changes

| File | Change |
|------|--------|

## Verification ladder

| Rung | Command | Result |
|------|---------|--------|
| Typecheck / build | `npm run build` | |
| Lint | `npm run lint` | |
| Unit + integration | `npm run test` | |
| DB state | row count in `palindrome` before/after | |
| Comment audit | | |

## Review adjudication

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Drafted.
