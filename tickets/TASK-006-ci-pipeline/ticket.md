# TASK-006: CI runs every verification rung on every push

| Field | Value |
|-------|-------|
| Type | Task (DevEx) |
| Status | Done |
| Severity | Medium |
| Sub-tasks | [TASK-006-DEV](dev.md) · [TASK-006-QA](qa.md) |
| Related | Depends on TASK-001 through TASK-005. CI provider ratified 2026-12-11: GitHub Actions. |

## Report (Support)

**Summary:** Nothing verifies the repo on a clean machine. Every check depends on someone remembering to run it locally.

**Environment:** `github.com/jaeming/bdx-takehome`, no `.github/` folder.

**Expected:** every push and pull request runs the full ladder on a clean runner, and reviewers can see the result next to each commit.

## Acceptance criteria (Product)

- **AC1:** A workflow on push and pull request runs, in order: `npm ci`, `npm audit --audit-level=moderate`, `npm run format:check`, `npm run lint`, `npm run build`, `npm run test` (with a `postgres:18` service container), `npm run test:e2e` (Chromium).
- **AC2:** Node version comes from `.nvmrc`; npm cache is used.
- **AC3:** On E2E failure, the Playwright report and traces upload as an artifact.
- **AC4:** A deliberately failing change turns the run red; reverting it turns it green.
- **AC5:** The README shows a CI status badge.

**Out of scope:** deployment.

**Decisions:** none pending.

## Definition of done

- [x] Green run on `main` at a recorded SHA, linked here ([48871847872](https://github.com/jaeming/bdx-takehome/actions/runs/48871847872))
- [x] Red run proven (AC4), linked here (see dev.md)
- [x] Blind reviews and red team adjudicated ([REVIEW-foundation](../REVIEW-foundation.md))
- [x] README updated
- [x] Ticket index updated

## Audit (Architect)

**Root cause:** never set up.

**Blast radius:** `.github/workflows/ci.yml`, README badge. The test database URL in CI points at the service container; `palindrome_test` is created by TASK-004's global setup.

**Data implications:** none.

**Related defects found:** none.

## Test plan (QA, written before code)

| ID | Layer | Case | Expected |
|----|-------|------|----------|
| T1 | CI | Push to a branch | all steps green |
| T2 | CI | Push a failing unit test on a branch | red at the test step |
| T3 | CI | Push a failing E2E assertion on a branch | red; report artifact present |
| T4 | CI | Introduce a comment in source on a branch | red at lint |

**Edge cases considered:** service container not yet healthy when tests start (use the service healthcheck); Playwright browser download time (cache).

**Existing tests that mislead or hide this bug:** none.

## Log

- 2026-12-11 — Drafted.
- 2026-12-11 — Ratified by Benji: full scope, judgment on ROI, E2E everything.
- 2026-12-11 — Foundation milestone review adjudicated; fixes verified at `86663b9`. Done.
- 2026-12-11 — Final regression sweep passed at `07c3c28`.
