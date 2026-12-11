# BUG-003-DEV: One normalization rule for validation and duplicates

| Field | Value |
|-------|-------|
| Parent | [BUG-003](ticket.md) |
| Status | Not started |
| Base commit | — |
| Fix commit(s) | — |

## Plan

1. Write `spec/palindrome-cases.json` (input, normalized, expected).
2. Write T1 unit tests, T2–T5 integration tests, T6 migration test, T7 E2E; run; confirm each fails for the reason in the ticket.
3. Replace `normalizeForStorage`/`isPalindromeForApi` with `normalizePalindrome` and `isPalindrome` per the ratified rule; use it for seeds.
4. Add `schema_migrations` and migration 1 (recompute, dedupe keep-oldest, drop empty) in one transaction inside `initializeDatabase`.
5. README: state the rule.
6. Green, ladder, comment audit, commit `fix(backend): normalize per spec for validation and duplicates (BUG-003)`.

## Red run (tests before fix)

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
| E2E | `npm run test:e2e` | |
| API | `curl` table from the ticket | |
| DB state | dev database before/after migration | |
| Comment audit | | |

## Review adjudication

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Drafted.
