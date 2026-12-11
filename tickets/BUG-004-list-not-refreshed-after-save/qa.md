# BUG-004-QA: Verify the list updates after saving

| Field | Value |
|-------|-------|
| Parent | [BUG-004](ticket.md) |
| Depends on | [BUG-004-DEV](dev.md) Done |
| Status | Blocked |
| Verified at SHA | — |

## Script

| Step | AC | Action | Expected |
|------|----|--------|----------|
| 1 | AC1 | chrome-devtools: on page 1, save a new palindrome | appears first; total +1; screenshot |
| 2 | AC1 | Go to page 2; save another | returns to page 1; it appears first |
| 3 | AC2 | Save a duplicate | 409 shown; list and page unchanged |
| 4 | — | Network | one POST then one GET page 1 per successful save |
| 5 | — | Console | no errors |

## Results

| Step | Observed | Evidence |
|------|----------|----------|

## Verdict

Pending.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
