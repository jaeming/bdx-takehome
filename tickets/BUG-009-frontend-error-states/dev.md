# BUG-009-DEV: Truthful error states

| Field | Value |
|-------|-------|
| Parent | [BUG-009](ticket.md) |
| Status | Done |
| Base commit | `937d487` |
| Fix commit(s) | `e12411a` |

## Plan

1. Red tests: `api.ts` (HTML 502, network failure, non-JSON success); component (load failure shows an error with Retry, not the empty state or a zero total; Retry recovers; a save error survives a page change); E2E (a routed 503, then Retry).
2. `api.ts`: catch network failures; parse JSON only when the response says it is JSON; status-bearing fallbacks.
3. Component: `saveError` and `loadError` are separate; the list card shows a load error with Retry and hides the total and page count; paging is disabled while the load error stands; a load error clears only when a load succeeds.

## Red run (tests before fix)

```
× reports the status when an error response is not JSON (e.g. a proxy's HTML 502)
× says the server could not be reached when the network request fails
× rejects a successful response that is not JSON
× shows a load failure with Retry instead of claiming the list is empty
  Received: "… Save palindrome Database unavailable. × Saved palindromes 0 saved total Page 1 of 1 No palindromes saved yet. …"
× loads the list again when Retry is clicked
× keeps a save error visible when the user changes page

✘ e2e/error-states.spec.ts: "Couldn't load saved palindromes." not found
```

The component red shows the bug exactly: the load failure appears in the checker card while the list claims "0 saved total … No palindromes saved yet."

## Changes

| File | Change |
|------|--------|
| `apps/frontend/src/api.ts` | `request` catches network errors ("Couldn't reach the server."); `readJson` only for JSON content; errors fall back to `Request failed (<status>).`; non-JSON success is rejected |
| `apps/frontend/src/palindrome-app.ts` | `saveError` / `loadError`; load-error block with Retry in the list card; total and page count hidden and paging disabled while it stands |
| `apps/frontend/src/api.test.ts`, `palindrome-app.test.ts` | six tests above |
| `e2e/error-states.spec.ts` | new |

## Verification ladder

| Rung | Command | Result |
|------|---------|--------|
| Verify | `npm run verify` | green: 156 backend, 80 frontend |
| E2E | `npm run test:e2e` | 16/16 |
| Browser with the database stopped | see QA | pass |

## Review adjudication

Adjudicated in [REVIEW-bugfixes](../REVIEW-bugfixes.md); this ticket's accepted findings are the rows marked BUG-009. Fixed in `89524f8` (request timeout, no zero totals before the first load, mutation tests).

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Implemented.
