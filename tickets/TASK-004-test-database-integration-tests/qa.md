# TASK-004-QA: Verify test isolation and integration tests

| Field | Value |
|-------|-------|
| Parent | [TASK-004](ticket.md) |
| Depends on | [TASK-004-DEV](dev.md) Done |
| Status | Blocked |
| Verified at SHA | — |

## Script

| Step | AC | Action | Expected |
|------|----|--------|----------|
| 1 | AC2 | `SELECT count(*) FROM palindromes` in `palindrome`; run `npm run test`; count again | unchanged |
| 2 | AC1 | Drop `palindrome_test`; run `npm run test` | database recreated; green |
| 3 | AC2 | Point `TEST_DATABASE_URL` at `palindrome`; run | aborts with a clear message |
| 4 | AC3 | Read T1 assertion path | id comes from the API response |
| 5 | AC4 | Review test list against AC4 | every case present |
| 6 | AC5 | Search tests for assertions that bless spec violations | none |

## Results

| Step | Observed | Evidence |
|------|----------|----------|

### DB state

```
```

## Verdict

Pending.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
