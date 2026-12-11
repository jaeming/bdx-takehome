# TASK-006-QA: Verify CI

| Field | Value |
|-------|-------|
| Parent | [TASK-006](ticket.md) |
| Depends on | [TASK-006-DEV](dev.md) Done |
| Status | Pass |
| Verified at SHA | `07c3c28` |

## Script

| Step | AC | Action | Expected |
|------|----|--------|----------|
| 1 | AC1 | `gh run view` for the `main` run | every step present and green |
| 2 | AC4 | Inspect the red runs from Dev | each failed at the expected step |
| 3 | AC3 | Download the artifact from the E2E red run | report and trace present |
| 4 | AC2 | Read the workflow | Node from `.nvmrc`, npm cache on |
| 5 | AC5 | View README on GitHub | badge shows current status |

## Results

| Step | Observed | Evidence |
|------|----------|----------|
| 1 | Install, Audit, Format, Lint, Typecheck, Build, Unit and integration tests, Install Chromium, End-to-end tests: all success | [48871847872](https://github.com/jaeming/bdx-takehome/actions/runs/48871847872) |
| 2 | unit → "Unit and integration tests"; e2e → "End-to-end tests"; lint → "Lint" | dev.md table |
| 3 | `playwright-report/index.html`, `playwright-report/trace/`, failure screenshot, `trace.zip` | `gh run download` |
| 4 | `node-version-file: .nvmrc`, `cache: npm` | workflow |
| 5 | badge added at the top of the README; status follows the latest `main` run | README |

## Verdict

**Pass** at `2c4d60a`.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
| 2026-12-11 | `2c4d60a` | Initial | Pass |
| 2026-12-11 | `86663b9` | Foundation review fixes landed | Pass: `npm run verify` green; E2E 7/7 beside a running dev stack; CI run 48877386621 green |
| 2026-12-11 | `07c3c28` | Final regression sweep (Phase 7) | Pass: `npm run verify:all` (205 backend, 123 frontend, 32 rule, 32 E2E); [CI](https://github.com/jaeming/bdx-takehome/actions/runs/48888431217) green; live UI/API checks of the review fixes |
