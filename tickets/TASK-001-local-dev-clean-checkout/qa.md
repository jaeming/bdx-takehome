# TASK-001-QA: Verify local dev from a clean checkout

| Field | Value |
|-------|-------|
| Parent | [TASK-001](ticket.md) |
| Depends on | [TASK-001-DEV](dev.md) Done |
| Status | Blocked |
| Verified at SHA | — |

## Stack under test

Fresh clone into a temporary directory, Postgres volume removed, ports 3000, 3001, 55432 free.

## Script

| Step | AC | Action | Expected |
|------|----|--------|----------|
| 1 | AC3 | Read README prerequisites; compare to `.nvmrc` and `engines` | Versions agree and are stated |
| 2 | AC2 | `npm run db:up`, then immediately `docker inspect -f '{{.State.Health.Status}}' palindrome-postgres` | `healthy` |
| 3 | AC1 | `npm run db:up && npm run dev` on a fresh volume, no delay | `/health` → 200; no crash in logs |
| 4 | AC4 | chrome-devtools: load `http://localhost:3000`, list console messages and network requests | 0 console errors, no 404 |
| 5 | AC1 | Follow README "Getting started" verbatim in the fresh clone | Every step works as written |

## Results

### Browser E2E (chrome-devtools MCP)

| Step | Observed | Evidence |
|------|----------|----------|

**Console:**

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
