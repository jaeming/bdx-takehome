# BUG-010-QA: Verify long words wrap

| Field | Value |
|-------|-------|
| Parent | [BUG-010](ticket.md) |
| Depends on | [BUG-010-DEV](dev.md) Done |
| Status | Blocked |
| Verified at SHA | — |

## Script

| Step | AC | Action | Expected |
|------|----|--------|----------|
| 1 | AC1 | chrome-devtools: list containing a 500-char unbroken word; measure `scrollWidth` | equals viewport width |
| 2 | AC1 | `emulate` 375 px viewport; measure again; screenshot | no overflow |
| 3 | AC2 | Inspect the date in that item | visible, right-aligned (column on mobile) |
| 4 | AC3 | Save a long unbroken palindrome | success message wraps |

## Results

| Step | Observed | Evidence |
|------|----------|----------|

## Verdict

Pending.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
