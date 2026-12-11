# BUG-004-DEV: Reload the list on page 1 after saving

| Field | Value |
|-------|-------|
| Parent | [BUG-004](ticket.md) |
| Status | Not started |
| Base commit | — |
| Fix commit(s) | — |

## Plan

1. Write T1–T3 component tests and the T4 E2E spec; confirm red.
2. In `savePalindrome`, after success: `this.page = 1; await this.loadPalindromes();`. Guard against out-of-order list responses if T4's edge case shows one.
3. Green, ladder, comment audit, commit `fix(frontend): show saved palindrome in list (BUG-004)`.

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
