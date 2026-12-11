# BUG-010-DEV: Wrap long words

| Field | Value |
|-------|-------|
| Parent | [BUG-010](ticket.md) |
| Status | Done |
| Base commit | `b7d7b08` |
| Fix commit(s) | `d0a3c3e` |

## Red run (tests before fix)

```
✘ a 500-character saved word wraps inside the list at 1280px   Expected: 0  Received: 4106   (px of horizontal overflow)
✘ a 500-character saved word wraps inside the list at 375px    Expected: 0  Received: 4805
✘ the success message wraps a long saved word                  Expected: 0  Received: 4805
```

## Changes

| File | Change |
|------|--------|
| `apps/frontend/src/palindrome-app.ts` | `li span` and messages: `min-width: 0; overflow-wrap: anywhere`; `li time`: `flex: none` |
| `e2e/long-words.spec.ts` | new: overflow measured at 1280 and 375 px, date visible, success message |
| `e2e/fixtures.ts` | re-exports the `Page` type for specs |

## Verification ladder

| Rung | Command | Result |
|------|---------|--------|
| Verify | `npm run verify` | green |
| E2E | `npm run test:e2e` | 19/19 |

## Review adjudication

Adjudicated in [REVIEW-bugfixes](../REVIEW-bugfixes.md); this ticket's accepted findings are the rows marked BUG-010. Fixed in `1b3b4d6` (unbreakable graphemes contained; wrap tests assert real wrapping).

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Implemented.
