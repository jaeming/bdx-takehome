# BUG-001-QA: Verify saving from the UI

| Field | Value |
|-------|-------|
| Parent | [BUG-001](ticket.md) |
| Depends on | [BUG-001-DEV](dev.md) Done |
| Status | Pass |
| Verified at SHA | `07c3c28` |

## Script

| Step | AC | Action | Expected |
|------|----|--------|----------|
| 1 | AC1 | chrome-devtools: type a palindrome, click Save, inspect the POST | body `{"word":"…"}`, response 201 |
| 2 | AC2 | Read the page | `Saved "…".` |
| 3 | AC1 | Query the dev database | one row |
| 4 | AC3 | `npm run test` and `npm run test:e2e` | green; the new tests are present |
| 5 | — | Console | no errors |

## Results

| Step | Observed | Evidence |
|------|----------|----------|
| 1 | typed `rotor`; `OPTIONS /palindromes` 204, `POST /palindromes` 201; request body `{"word":"rotor"}`; response `{"id":"01a266f9-dc06-7e6f-…","word":"rotor","createdAt":"2026-12-11T21:19:40.550Z"}` with `access-control-allow-origin: http://localhost:3000` | chrome-devtools network |
| 2 | `Saved "rotor".` | snapshot |
| 3 | `rotor`, `uuid_extract_version` = 7 | psql |
| 4 | verify green; E2E 8/8 | shell |
| 5 | no errors | chrome-devtools console |

Observed but out of scope: the list still showed 19 total without `rotor` (BUG-004), and Save stayed enabled for any input (BUG-002).

## Verdict

**Pass** at `3b6e5e5`.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
| 2026-12-11 | `3b6e5e5` | Initial | Pass |
| 2026-12-11 | `07c3c28` | Final regression sweep (Phase 7) | Pass: `npm run verify:all` (205 backend, 123 frontend, 32 rule, 32 E2E); [CI](https://github.com/jaeming/bdx-takehome/actions/runs/48888431217) green; live UI/API checks of the review fixes |
