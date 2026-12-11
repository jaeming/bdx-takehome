# BUG-003-QA: Verify normalization, duplicates, and migration

| Field | Value |
|-------|-------|
| Parent | [BUG-003](ticket.md) |
| Depends on | [BUG-003-DEV](dev.md) Done |
| Status | Blocked |
| Verified at SHA | — |

## Stack under test

Dev database as it stands after intake (contains `a b a`, `aba`, `!!!`, `?!?`, `!a!`, etc.), backed up with `pg_dump` first.

## Script

| Step | AC | Action | Expected |
|------|----|--------|----------|
| 1 | AC5 | Restart the backend on the fixed code; inspect logs | migration ran once; counts logged |
| 2 | AC5 | `SELECT word, normalized_word FROM palindromes ORDER BY created_at` | keys recomputed; collisions and empties removed per decision |
| 3 | AC5 | Restart again | migration does not rerun |
| 4 | AC2–AC3 | Re-run every `curl` row from the ticket's table | expected column holds |
| 5 | AC3 | chrome-devtools: save `Race car!`, then `racecar` | saved; then "already been saved" |
| 6 | AC4 | `npm run test` | shared vectors green on the backend |
| 7 | — | Console | no errors |

## Results

| Step | Observed | Evidence |
|------|----------|----------|

### API

```
```

### DB state

```
```

## Verdict

Pending.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
