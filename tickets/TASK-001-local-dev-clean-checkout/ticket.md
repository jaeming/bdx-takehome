# TASK-001: Local dev runs reliably from a clean checkout

| Field | Value |
|-------|-------|
| Type | Task (DevEx) |
| Status | Draft |
| Severity | High |
| Sub-tasks | [TASK-001-DEV](dev.md) · [TASK-001-QA](qa.md) |
| Related | Blocks every other ticket. Audit findings #13, #22. |

## Report (Support)

**Summary:** Following the README on a fresh machine does not reliably produce a running app, and a correctly running app still logs a console error on every page load.

**Environment:** commit `bcced13`, macOS, Node 22.22.3, npm 10.9.8, Colima + Docker 29.5.2 + Compose 5.8.1.

**Steps to reproduce:**
1. On a machine without Docker, run `npm run db:up` → `docker: command not found`. The README never states that a Docker-compatible runtime is required or how to get one.
2. With Docker available, run `npm run db:up` → the command returns while the container reports `health: starting` (observed: `Up Less than a second (health: starting)`).
3. Running `npm run dev` immediately after can hit Postgres before it accepts connections; `index.ts` awaits `initializeDatabase` with no retry, the backend crashes, and `tsx watch` leaves the API down until a source file changes.
4. Load `http://localhost:3000` → console error `Failed to load resource: 404` for `/favicon.ico`.
5. No `.nvmrc` or `engines` field exists; the required Node version is undocumented. Vite 8 and Vitest 4 require a recent Node.

**Expected:** README "Getting started" produces a working stack, step by step, on a clean machine, and a healthy page load has a clean console.

**Actual:** Missing prerequisite, a startup race, an unpinned toolchain, and a console error on every load.

**Evidence:** `docker ps` immediately after `db:up` showed `(health: starting)`; chrome-devtools network log `reqid=12 GET /favicon.ico [404]`.

## Acceptance criteria (Product)

- **AC1:** Given a clean checkout with a Docker-compatible runtime, when the README steps are followed in order with no pauses, then the API answers `GET /health` with 200 and the frontend loads.
- **AC2:** Given `npm run db:up`, when it returns, then the Postgres container is already healthy.
- **AC3:** The README lists every prerequisite (Node version, a Docker-compatible runtime with Colima and Docker Desktop as named options) and the repo pins the Node version in `.nvmrc` and `engines`.
- **AC4:** Given the stack is running, when the page loads, then the browser console has zero errors and zero 404s.

**Out of scope:** retrying DB connections at runtime (BUG-006); exposure and CORS (TASK-007).

**Decisions:** none pending; container runtime choice (Colima) ratified 2026-12-11 for this machine. The README stays runtime-neutral.

## Definition of done

- [ ] All acceptance criteria verified on the real local stack, in browser, at a recorded SHA
- [ ] Verification ladder green; comment audit clean
- [ ] Blind reviews and red team adjudicated
- [ ] README updated
- [ ] Ticket index updated

## Audit (Architect)

**Root cause:** `package.json:13` runs `docker compose up -d` without `--wait`, although `docker-compose.yml` already defines a healthcheck. `apps/frontend/index.html` declares no icon. No version pin exists anywhere.

**Blast radius:** every developer and every automated run (TASK-004, TASK-005, TASK-006 all start Postgres the same way).

**Data implications:** none.

**Related defects found:** BUG-006 (backend dies on DB disconnect) is a runtime robustness issue, filed separately.

## Test plan (QA, written before code)

| ID | Layer | Case | Expected |
|----|-------|------|----------|
| T1 | Shell | `npm run db:down` then remove the volume, then `npm run db:up` | Returns only when `docker inspect` reports `healthy` |
| T2 | Shell | Fresh volume: `npm run db:up && npm run dev` with no delay | `GET /health` → 200 within 30 s, no crash in logs |
| T3 | Shell | `node -v` against `.nvmrc`; `npm install` with a mismatched Node | `engines` mismatch reported |
| T4 | E2E (agent) | Load `http://localhost:3000` | Console has no errors; no 404 in network log |
| T5 | Docs | Follow README "Getting started" verbatim | Every step works as written |

**Edge cases considered:** existing volume from a previous Postgres major version; port 55432 already in use (documented, not automated).

**Existing tests that mislead or hide this bug:** none; no test covers setup.

## Log

- 2026-12-11 — Drafted from Phase 0 intake.
