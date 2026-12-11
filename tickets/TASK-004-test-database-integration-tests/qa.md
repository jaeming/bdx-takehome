# TASK-004-QA: Verify test isolation and integration tests

| Field | Value |
|-------|-------|
| Parent | [TASK-004](ticket.md) |
| Depends on | [TASK-004-DEV](dev.md) Done |
| Status | Pass |
| Verified at SHA | `07c3c28` |

## Script

| Step | AC | Action | Expected |
|------|----|--------|----------|
| 1 | AC2 | Count rows in `palindrome`; run `npm run test`; count again | unchanged |
| 2 | AC1 | Drop `palindrome_test`; run `npm run test` | recreated; green |
| 3 | AC2 | Point `TEST_DATABASE_URL` at `palindrome`; run | aborts with a clear message |
| 4 | AC3 | Read the UUIDv7 test | id from the API response, version from Postgres |
| 5 | AC4 | Review test list against AC4 | every case present |
| 6 | AC5 | Search tests for assertions that bless spec violations | none |

## Results

| Step | Observed | Evidence |
|------|----------|----------|
| 1 | 18 → 18 | shell |
| 2 | `DROP DATABASE`; next run recreated `palindrome_test`; tests green | shell |
| 3 | `Error: Refusing to use database "palindrome" for tests: the test database name must end in "_test".`; dev rows still 18 | shell |
| 4 | asserts the response id matches the v7 pattern and `SELECT uuid_extract_version(id)` returns 7 for that id | `palindromes-api.test.ts` |
| 5 | 201 shape, UUIDv7, 409 exact and case-variant, 400 ×4, defaults, pagination and order, past-the-end page | test file |
| 6 | none; the suite has no assertion on whitespace, punctuation, or Unicode handling | test file |

No application code changed in this ticket, so there is nothing new to verify in the browser; the app was last browser-verified at `50c7a12` and the next browser check (TASK-005) runs against this SHA's descendants.

## Verdict

**Pass** at `7fd3da8`.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
| 2026-12-11 | `7fd3da8` | Initial | Pass |
| 2026-12-11 | `86663b9` | Foundation review fixes landed | Pass: `npm run verify` green; E2E 7/7 beside a running dev stack; CI run 48877386621 green |
| 2026-12-11 | `07c3c28` | Final regression sweep (Phase 7) | Pass: `npm run verify:all` (205 backend, 123 frontend, 32 rule, 32 E2E); [CI](https://github.com/jaeming/bdx-takehome/actions/runs/48888431217) green; live UI/API checks of the review fixes |
