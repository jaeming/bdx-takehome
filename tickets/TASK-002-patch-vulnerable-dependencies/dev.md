# TASK-002-DEV: Patch vulnerable dependencies

| Field | Value |
|-------|-------|
| Parent | [TASK-002](ticket.md) |
| Status | Not started |
| Base commit | — |
| Fix commit(s) | — |

## Plan

1. Record `npm audit` before.
2. `npm audit fix` (no `--force`); bump declared ranges in each `package.json` to the patched floor so a fresh resolve cannot regress.
3. Move `uuid` to backend `devDependencies`.
4. Record `npm audit` after; run build, tests, and the app.

## Red run (tests before fix)

```
```

## Changes

| File | Change |
|------|--------|

## Verification ladder

| Rung | Command | Result |
|------|---------|--------|
| Audit | `npm audit` | |
| Typecheck / build | `npm run build` | |
| Unit tests | `npm run test` | |
| Comment audit | | |

## Review adjudication

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Drafted.
