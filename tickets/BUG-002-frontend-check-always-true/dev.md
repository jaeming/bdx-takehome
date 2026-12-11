# BUG-002-DEV: Implement the frontend palindrome check

| Field | Value |
|-------|-------|
| Parent | [BUG-002](ticket.md) |
| Status | Not started |
| Base commit | — |
| Fix commit(s) | — |

## Plan

1. Write T1 against the shared vectors and T2–T4 component tests; run; confirm negatives fail because the stub returns `true`.
2. Write `e2e/palindrome-check.spec.ts` (T5); confirm red.
3. Implement `isPalindrome` per the ratified rule (BUG-003 decision) as a pure exported function, used by the getter.
4. Green, ladder, comment audit, commit `fix(frontend): implement palindrome check (BUG-002)`.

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
| Comment audit | | |

## Review adjudication

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Drafted.
