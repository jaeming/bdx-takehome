# TASK-006-DEV: Add the GitHub Actions workflow

| Field | Value |
|-------|-------|
| Parent | [TASK-006](ticket.md) |
| Status | Done |
| Base commit | `300047f` |
| Fix commit(s) | `2c4d60a` (workflow), docs commit (badge) |

## Plan

1. `.github/workflows/ci.yml`: one job on `ubuntu-latest`; `postgres:18-alpine` service with a healthcheck, published on 55432 so the test defaults work unchanged.
2. `actions/setup-node` reads `.nvmrc` with the npm cache; then the pinned npm 11.21.3 (setup-node ships npm 10, which `engine-strict` would refuse).
3. Steps per AC1; Chromium with system deps; Playwright report and traces uploaded on failure.
4. Prove red on throwaway branches, then delete them.
5. README badge.

Action versions are the current majors at time of writing (`checkout@v7`, `setup-node@v7`, `upload-artifact@v7`), checked with `gh api repos/<action>/releases/latest`. `permissions: contents: read` keeps the token minimal.

## Red run (tests before fix)

Three branches, each breaking one rung, pushed together:

| Branch | Change | Result | Failed at | Run |
|--------|--------|--------|-----------|-----|
| `ci-red-unit` | integration assertion expects `"levels"` | failure | Unit and integration tests | [48872145777](https://github.com/jaeming/bdx-takehome/actions/runs/48872145777) |
| `ci-red-e2e` | smoke expects `"3 saved total"` | failure | End-to-end tests; report uploaded (1.7 MB) | [48872149231](https://github.com/jaeming/bdx-takehome/actions/runs/48872149231) |
| `ci-red-lint` | `// sneaky note` in `server.ts` | failure | Lint | [48872154314](https://github.com/jaeming/bdx-takehome/actions/runs/48872154314) |

Branches deleted from origin and locally afterwards.

## Changes

| File | Change |
|------|--------|
| `.github/workflows/ci.yml` | new |
| `README.md` | CI badge |

## Verification ladder

| Rung | Evidence | Result |
|------|----------|--------|
| CI green on main | [48871847872](https://github.com/jaeming/bdx-takehome/actions/runs/48871847872) at `2c4d60a` | every step success; upload skipped |
| CI red proofs | table above | each failed at its target step |
| Artifact | downloaded from the E2E red run | `playwright-report/index.html`, trace viewer, screenshot, `test-results/…/trace.zip` |

## Review adjudication

Adjudicated in [REVIEW-foundation](../REVIEW-foundation.md); this ticket's accepted findings are the rows marked TASK-006.

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Implemented. Green on the first run.
