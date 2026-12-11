# BUG-008-QA: Verify deterministic list order

| Field | Value |
|-------|-------|
| Parent | [BUG-008](ticket.md) |
| Depends on | [BUG-008-DEV](dev.md) Done |
| Status | Blocked |
| Verified at SHA | — |

## Script

| Step | AC | Action | Expected |
|------|----|--------|----------|
| 1 | AC2 | `npm run test` | T1 green |
| 2 | AC1 | In `palindrome_test`, insert tied rows; `curl` pages with `pageSize=1` | each id once, `id DESC` among ties |
| 3 | — | chrome-devtools: page through the dev list | no repeats |

## Results

| Step | Observed | Evidence |
|------|----------|----------|

## Verdict

Pending.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
