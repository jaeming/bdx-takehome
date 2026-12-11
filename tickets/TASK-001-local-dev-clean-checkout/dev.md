# TASK-001-DEV: Make local dev reliable from a clean checkout

| Field | Value |
|-------|-------|
| Parent | [TASK-001](ticket.md) |
| Status | Done |
| Base commit | `be987eb` |
| Fix commit(s) | see `git log --grep TASK-001` |

## Plan

1. `db:up` → `docker compose up -d --wait` so it returns only once the existing healthcheck passes.
2. Pin Node (`.nvmrc`, `engines.node`) and npm (`packageManager`, `engines.npm`), and enforce with `.npmrc` `engine-strict=true`.
3. Inline SVG favicon so page loads produce no 404.
4. README "Getting started": prerequisites, then steps, with what success looks like.
5. Added during Dev: `db:reset` (drop the volume, start fresh, wait healthy). Cheap, and it is the documented way back to a clean database once BUG-003's migration and the test database exist.

## Red run (tests before fix)

Captured during intake at `bcced13`, before any change:

```
$ npm run db:up && docker ps --format '{{.Status}}'
Up Less than a second (health: starting)

chrome-devtools network: reqid=12 GET http://localhost:3000/favicon.ico [404]
console: [error] Failed to load resource: the server responded with a status of 404 (Not Found)

$ npm install   (npm 10.9.8, no engines)
package-lock.json rewritten: 30 libc entries stripped, "peer" flags added (committed by mistake in ebf4162, reverted in 50a0e16)
```

Toolchain investigation: `npx npm@11.6.2 install --package-lock-only` rewrites the lockfile (4 insertions, 53 deletions); `npm@11.21.3` reproduces it byte for byte. Pinned 11.21.3.

## Changes

| File | Change |
|------|--------|
| `package.json` | `packageManager: npm@11.21.3`; `engines` node `>=22.12.0`, npm `>=11.21.3 <12`; `db:up` waits; `db:reset`; `allowScripts` denies `esbuild` and `fsevents` |
| `package-lock.json` | root `engines` mirrored by npm; nothing else |
| `.nvmrc` | `22.24.0` |
| `.npmrc` | `engine-strict=true` |
| `apps/frontend/index.html` | inline SVG favicon |
| `README.md` | Prerequisites, Run it, Database commands |

**Install scripts:** npm 11.21 holds back package install scripts until approved. Two packages ask: `esbuild` (postinstall verifying its binary) and `fsevents` (optional macOS watcher). Both denied; build, all tests, `tsx`, and the Vite dev server work without them (verified below), and denying them removes an install-time code execution path.

## Verification ladder

| Rung | Command | Result |
|------|---------|--------|
| Wrong toolchain refused | Hermes-bundled npm 10.9.8: `npm install` | `EBADENGINE … Required: {"node":">=22.12.0","npm":">=11.21.3 <12"}` |
| Pinned toolchain clean | nvm Node 22.24.0 + npm 11.21.3: `npm install` | lockfile diff is only the mirrored `engines` block |
| Typecheck / build | `npm run build` | green |
| Unit tests | `npm run test` | 2 + 5 passed (pre-existing suites; their honesty is fixed in later tickets) |
| `tsx` without install scripts | `npx tsx -e …` | runs |
| `db:up` waits | `npm run db:down && npm run db:up`, then `docker inspect` | `Container palindrome-postgres Healthy`; `healthy` immediately after |
| Browser | chrome-devtools reload of `http://localhost:3000` | 11 requests, all 200, no favicon request; console: Vite debug + Lit dev-mode warning only |
| Comment audit | grep net over diff | one hit: the `http://www.w3.org/2000/svg` namespace URL inside the favicon data URI, not a comment. Clean. |

## Review adjudication

Deferred to the foundation milestone review (TASK-001 through TASK-007), per the ROI ruling.

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Implemented. Incident during Dev: the first `npm i -g npm@11.21.3` ran against the Hermes-bundled Node that is first on PATH, upgrading Hermes's npm. Reverted to 10.9.8 within minutes, verified, and the project toolchain was installed under nvm only, with explicit paths from then on.
