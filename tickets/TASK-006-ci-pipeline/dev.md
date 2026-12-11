# TASK-006-DEV: Add the GitHub Actions workflow

| Field | Value |
|-------|-------|
| Parent | [TASK-006](ticket.md) |
| Status | Not started |
| Base commit | — |
| Fix commit(s) | — |

## Plan

1. `.github/workflows/ci.yml`: one job, `ubuntu-latest`, `postgres:18-alpine` service on 5432 with healthcheck, `actions/setup-node` reading `.nvmrc` with npm cache.
2. Steps per AC1; `npx playwright install --with-deps chromium`; upload `playwright-report/` on failure.
3. Prove red on a throwaway branch (T2–T4), then delete the branch.
4. README badge.

## Red run (tests before fix)

Links to the red runs from T2–T4.

```
```

## Changes

| File | Change |
|------|--------|

## Verification ladder

| Rung | Command | Result |
|------|---------|--------|
| CI green on main | run link | |
| CI red proofs | run links | |

## Review adjudication

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Drafted.
