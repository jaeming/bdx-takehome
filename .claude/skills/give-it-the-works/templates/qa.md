# BUG-000-QA: Verify BUG-000 end to end

| Field | Value |
|-------|-------|
| Parent | [BUG-000](ticket.md) |
| Depends on | [BUG-000-DEV](dev.md) Done |
| Status | Blocked / In QA / Pass / Fail |
| Verified at SHA | — |

## Stack under test

How the stack was started, URLs, database state before the run.

## Script

Repeatable steps that cover every acceptance criterion. The final regression sweep re-runs this script.

| Step | AC | Action | Expected |
|------|----|--------|----------|
| 1 | AC1 | … | … |

## Results

### Browser E2E (chrome-devtools MCP)

| Step | Observed | Evidence |
|------|----------|----------|
| 1 | … | `evidence/…png`, network request id |

**Console:** clean / errors listed.

### API

```
```

### DB state

```
```

## Verdict

**Pass / Fail** at `SHA`. Findings, if any, sent back to Dev.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
| | | Initial | |
