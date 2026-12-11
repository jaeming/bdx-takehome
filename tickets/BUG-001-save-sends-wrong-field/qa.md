# BUG-001-QA: Verify saving from the UI

| Field | Value |
|-------|-------|
| Parent | [BUG-001](ticket.md) |
| Depends on | [BUG-001-DEV](dev.md) Done |
| Status | Blocked |
| Verified at SHA | — |

## Script

| Step | AC | Action | Expected |
|------|----|--------|----------|
| 1 | AC1 | chrome-devtools: type `civic`, click Save, inspect the POST request | body `{"word":"civic"}`, response 201 |
| 2 | AC2 | Read the page | `Saved "civic".` |
| 3 | AC1 | `SELECT word FROM palindromes WHERE word='civic'` | one row |
| 4 | AC3 | `npm run test` and `npm run test:e2e` | green; the new tests are present |
| 5 | — | Console | no errors |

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
