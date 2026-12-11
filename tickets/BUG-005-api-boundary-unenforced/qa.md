# BUG-005-QA: Verify the API boundary

| Field | Value |
|-------|-------|
| Parent | [BUG-005](ticket.md) |
| Depends on | [BUG-005-DEV](dev.md) Done |
| Status | Blocked |
| Verified at SHA | — |

## Script

| Step | AC | Action | Expected |
|------|----|--------|----------|
| 1 | AC1–AC3 | Replay every row of the ticket's Report table with `curl` | 400 `{ error }`, accurate messages |
| 2 | AC1 | `grep` backend log for unhandled errors during step 1 | none |
| 3 | AC4 | Malformed JSON, `text/plain`, 2 MB body | `{ error }` shape |
| 4 | AC5 | Read `openapi.yaml` | limits and GET 400 documented |
| 5 | — | chrome-devtools: save a valid palindrome, then a 501-char paste | 201; then the 400 message shown in the UI |
| 6 | — | Console | only the expected 400 network entry |

## Results

| Step | Observed | Evidence |
|------|----------|----------|

### API

```
```

## Verdict

Pending.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
