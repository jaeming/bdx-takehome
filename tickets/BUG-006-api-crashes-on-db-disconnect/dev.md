# BUG-006-DEV: Survive database restarts

| Field | Value |
|-------|-------|
| Parent | [BUG-006](ticket.md) |
| Status | Not started |
| Base commit | — |
| Fix commit(s) | — |

## Plan

1. Write T1–T3; confirm T1 kills the test process (run it in a child process so the suite survives) and T2/T3 fail.
2. `pool.on("error", log)`; `connectionTimeoutMillis`; map connection-class errors (`ECONNREFUSED`, `57P01`, `57P03`, timeouts) to `ApiError(503)`.
3. `/health` runs `SELECT 1` through the repository with a short timeout.
4. `openapi.yaml`, README.
5. Green, ladder, comment audit, commit `fix(backend): survive database restarts (BUG-006)`.

## Red run (tests before fix)

```
```

## Changes

| File | Change |
|------|--------|

## Verification ladder

| Rung | Command | Result |
|------|---------|--------|
| Typecheck / build | `npm run build` | |
| Lint | `npm run lint` | |
| Unit + integration | `npm run test` | |
| E2E | `npm run test:e2e` | |
| Manual outage | Report steps | |
| Comment audit | | |

## Review adjudication

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Drafted.
