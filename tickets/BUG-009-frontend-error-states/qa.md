# BUG-009-QA: Verify error states

| Field | Value |
|-------|-------|
| Parent | [BUG-009](ticket.md) |
| Depends on | [BUG-009-DEV](dev.md) Done |
| Status | Pass |
| Verified at SHA | `07c3c28` |

## Results

| Step | AC | Observed | Evidence |
|------|----|----------|----------|
| 1 | AC1 | Real outage: `docker stop palindrome-postgres`, reload. List card: alert "Couldn't load saved palindromes. Database unavailable." with a Retry button; no total, no page count, no "No palindromes saved yet."; Previous and Next disabled. Console: the expected 503 | [`evidence/database-down-load-error.png`](evidence/database-down-load-error.png), snapshot |
| 2 | AC1 | `docker start`, healthy, click Retry: alert gone, "18 saved total", 5 items, "Page 1 of 4"; no API restart | chrome-devtools |
| 3 | AC2 | Save error persists across a page change | component test `keeps a save error visible when the user changes page` (the E2E spec covers load failure and Retry only) |
| 4 | AC3–AC4 | HTML 502 → `Request failed (502).`; network failure → "Couldn't reach the server." | `api.test.ts` |

## Verdict

**Pass** at `e12411a`. Also completes BUG-006 QA step 5.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
| 2026-12-11 | `e12411a` | Initial | Pass |
| 2026-12-11 | `07c3c28` | Final regression sweep (Phase 7) | Pass: `npm run verify:all` (205 backend, 123 frontend, 32 rule, 32 E2E); [CI](https://github.com/jaeming/bdx-takehome/actions/runs/48888431217) green; live UI/API checks of the review fixes |
