# BUG-004-DEV: Reload the list on page 1 after saving

| Field | Value |
|-------|-------|
| Parent | [BUG-004](ticket.md) |
| Status | Done |
| Base commit | `6aa6bce` |
| Fix commit(s) | `d62804c` |

## Plan

1. Red tests: reload after save (T1), return to page 1 from page 2 (T2), no reload on a rejected save (T3), and the ticket's race edge case (a page load that resolves after the save's reload); E2E from page 2 with six seeded rows (T4).
2. On success: `page = 1`, reload.
3. Ignore any list response that is not from the latest load, so a stale page cannot overwrite the fresh list.

## Red run (tests before fix)

```
× reloads page 1 after a successful save …            expected [] to deeply equal [ 'civic' ]
× returns to page 1 when saving from a later page     expected '…' to contain 'Page 1 of 2'
× shows the newest list when an older page load finishes after the save's reload   expected 'a' to be 'civic'
✓ leaves the list and page alone when a save is rejected   (current behavior already correct; kept as a guard)

✘ e2e/list-refresh.spec.ts: "7 saved total" not found after saving from page 2
```

## Mutation check

With the stale-load guard replaced by an always-true condition (the naive fix: reload, no guard), only the race test fails: `× shows the newest list when an older page load finishes after the save's reload`. The test proves the guard, not just the reload.

## Changes

| File | Change |
|------|--------|
| `apps/frontend/src/palindrome-app.ts` | after a successful save: page 1 and reload; `latestLoad` counter so only the latest list request updates state, error, or loading |
| `apps/frontend/src/palindrome-app.test.ts` | four tests above; helpers for pages, deferred promises, listed words, Next |
| `e2e/list-refresh.spec.ts` | new: save from page 2 → page 1, item first, total 7 |

## Verification ladder

| Rung | Command | Result |
|------|---------|--------|
| Verify | `npm run verify` | green: 119 backend, 74 frontend |
| E2E | `npm run test:e2e` | 14/14 |
| Browser | chrome-devtools | see QA |

## Review adjudication

Adjudicated in [REVIEW-bugfixes](../REVIEW-bugfixes.md); this ticket's accepted findings are the rows marked BUG-004. Fixed in `7ec5184` (text typed during a save kept; page clamped; double-submit and failed-save tests).

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Implemented.
