# TASK-001-DEV: Make local dev reliable from a clean checkout

| Field | Value |
|-------|-------|
| Parent | [TASK-001](ticket.md) |
| Status | Not started |
| Base commit | — |
| Fix commit(s) | — |

## Plan

1. `db:up` → `docker compose up -d --wait` so it returns only once the existing healthcheck passes.
2. Add `.nvmrc` (Node 22 LTS) and `engines.node` in the root `package.json`, matched to Vite 8 and Vitest 4 requirements. Determine which npm wrote the lockfile (the one that emits `libc`), pin it via `packageManager` and `engines.npm`, and document `corepack` or `npm i -g npm@<version>` in the README.
3. Add an inline SVG favicon in `apps/frontend/index.html` so page loads produce no 404.
4. Rewrite README "Getting started": prerequisites first (Node version, Docker-compatible runtime with Colima and Docker Desktop as options), then the steps, with what success looks like after each.

## Red run (tests before fix)

Shell evidence of the race and the 404 is recorded in the parent ticket; capture `db:up` timing output here before changing it.

```
```

## Changes

| File | Change |
|------|--------|

## Verification ladder

| Rung | Command | Result |
|------|---------|--------|
| Typecheck / build | `npm run build` | |
| Unit tests | `npm run test` | |
| Setup script | T1–T3 | |
| Comment audit | | |

## Review adjudication

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Drafted.
