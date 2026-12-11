# BUG-008-QA: Verify deterministic list order

| Field | Value |
|-------|-------|
| Parent | [BUG-008](ticket.md) |
| Depends on | [BUG-008-DEV](dev.md) Done |
| Status | Pass |
| Verified at SHA | `d72fa32` |

## Results

| Step | AC | Observed | Evidence |
|------|----|----------|----------|
| 1 | AC2 | Integration test with 20 tied rows: every id once, `id DESC`, at page sizes 1, 3, 7 | `npm run test` |
| 2 | AC2 | chrome-devtools: paged the dev list from page 1 to "Page 4 of 4": 18 items seen, 18 unique, total 18 | chrome-devtools |

## Verdict

**Pass** at `d72fa32`.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
| 2026-12-11 | `d72fa32` | Initial | Pass |
