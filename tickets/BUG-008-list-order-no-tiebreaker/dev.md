# BUG-008-DEV: Add the ordering tiebreaker

| Field | Value |
|-------|-------|
| Parent | [BUG-008](ticket.md) |
| Status | Done |
| Base commit | `69ebcce` |
| Fix commit(s) | `d72fa32` |

## Red run (tests before fix)

The test inserts 20 rows in one transaction (asserting they share a single `created_at`), then pages through with `pageSize` 1, 3, and 7, expecting every id exactly once in `id DESC` order. The ticket warned such a test might pass by luck; it failed on all three runs:

```
Tests 1 failed | 53 skipped   (run 1, 2, 3)
AssertionError: expected [ …(20) ] to deeply equal [ …(20) ]
-   "01a2670b-4143-7fe3-8d99-1b039d93d863",
-   "01a2670b-4143-77a8-879c-ee7735e9e313", …
```

## Changes

| File | Change |
|------|--------|
| `apps/backend/src/db.ts` | `ORDER BY created_at DESC, id DESC` (UUIDv7 is time-ordered, so the tiebreaker agrees with insertion order) |
| `apps/backend/test/palindromes-api.test.ts` | tied-timestamp paging test |

## Verification ladder

| Rung | Command | Result |
|------|---------|--------|
| Target test | three runs | 3/3 pass |
| Verify | `npm run verify` | green |
| E2E | `npm run test:e2e` | 19/19 |

## Review adjudication

Adjudicated in [REVIEW-bugfixes](../REVIEW-bugfixes.md); this ticket's accepted findings are the rows marked BUG-008. Fixed in `07c3c28` (created_at-decides test; offset-paging limitation documented).

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Implemented.
