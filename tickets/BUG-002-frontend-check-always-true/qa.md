# BUG-002-QA: Verify the frontend palindrome check

| Field | Value |
|-------|-------|
| Parent | [BUG-002](ticket.md) |
| Depends on | [BUG-002-DEV](dev.md) Done |
| Status | Blocked |
| Verified at SHA | — |

## Script

| Step | AC | Action | Expected |
|------|----|--------|----------|
| 1 | AC2 | chrome-devtools: type `hello` | "Not a palindrome yet."; Save disabled; screenshot |
| 2 | AC1 | Escape; type `A man, a plan, a canal: Panama` | "Looks like a palindrome."; Save enabled; screenshot |
| 3 | AC3 | Escape; check Save; type `!!!`; check Save | disabled both times |
| 4 | AC4 | For each shared vector, compare the UI verdict with `POST` result | agree |
| 5 | — | Console | no errors |

## Results

| Step | Observed | Evidence |
|------|----------|----------|

## Verdict

Pending.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
