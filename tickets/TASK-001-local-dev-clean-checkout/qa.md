# TASK-001-QA: Verify local dev from a clean checkout

| Field | Value |
|-------|-------|
| Parent | [TASK-001](ticket.md) |
| Depends on | [TASK-001-DEV](dev.md) Done |
| Status | Pass |
| Verified at SHA | `07c3c28` |

## Stack under test

`git clone` of `4b5a1c5` into a scratch directory, under its own Compose project (so a brand-new, empty Postgres volume), with one untracked override renaming the container to avoid colliding with the paused dev container. Toolchain: Node 22.24.0, npm 11.21.3 (nvm). Dev stack paused; its data verified intact afterwards (18 rows).

## Script

| Step | AC | Action | Expected |
|------|----|--------|----------|
| 1 | AC3 | Read README prerequisites; compare to `.nvmrc` and `engines` | Versions agree and are stated |
| 2 | AC3 | `npm install` in the fresh clone | succeeds; `package-lock.json` unchanged |
| 3 | AC2 | `npm run db:up` on a fresh volume, then `docker inspect` | `healthy` on return |
| 4 | AC1 | `npm run dev` immediately, poll `/health` | 200 within 30 s; no crash in logs |
| 5 | AC4 | chrome-devtools: load `http://localhost:3000`, list console errors and warnings | 0 errors, no 404 |
| 6 | AC3 | Wrong npm (10.9.8): `npm install` | refused with `EBADENGINE` |

## Results

| Step | Observed | Evidence |
|------|----------|----------|
| 1 | README states Node ≥ 22.12 and npm 11.21.3; `.nvmrc` 22.24.0; `engines` and `packageManager` agree | `README.md` Prerequisites |
| 2 | install succeeded; `git status` showed only the QA override file | lockfile untouched |
| 3 | `Container palindrome-postgres-qa Healthy`, 5.8 s, on a volume that did not exist before | shell log |
| 4 | `/health` 200 after 3 s; `GET /palindromes` returned seeds `Racecar`, `Kayak`; `dev.log` had no errors | shell log |
| 5 | console: one warning, Lit dev mode (expected in dev); no errors; no favicon request | [`evidence/fresh-clone-clean-load.png`](evidence/fresh-clone-clean-load.png) |
| 6 | `npm error code EBADENGINE … Required: {"node":">=22.12.0","npm":">=11.21.3 <12"}` | dev.md ladder |

## Verdict

**Pass** at `4b5a1c5`. All four acceptance criteria hold on a clean checkout.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
| 2026-12-11 | `4b5a1c5` | Initial | Pass |
| 2026-12-11 | `86663b9` | Foundation review fixes landed | Pass: `npm run verify` green; E2E 7/7 beside a running dev stack; CI run 48877386621 green |
| 2026-12-11 | `07c3c28` | Final regression sweep (Phase 7) | Pass: `npm run verify:all` (205 backend, 123 frontend, 32 rule, 32 E2E); [CI](https://github.com/jaeming/bdx-takehome/actions/runs/48888431217) green; live UI/API checks of the review fixes |
