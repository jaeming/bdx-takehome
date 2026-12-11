# BUG-003-QA: Verify normalization, duplicates, and migration

| Field | Value |
|-------|-------|
| Parent | [BUG-003](ticket.md) |
| Depends on | [BUG-003-DEV](dev.md) Done |
| Status | Pass |
| Verified at SHA | `07c3c28` |

## Stack under test

Dev database as left by intake and earlier QA (20 rows including `a b a`, `aba`, `!!!`, `?!?`, `!a!`, `😀a😀`, `q r q`, `qrq`), backed up with `pg_dump --data-only --table=palindromes` before the backend reloaded on the new code.

## Results

| Step | AC | Observed | Evidence |
|------|----|----------|----------|
| 1 | AC5 | Backend log: `Migration 1 (palindrome normalization): re-keyed 15 rows, removed 5.` Prediction written before the run: keep 15; remove `aba` (dup of `a b a`), `!!!`, `?!?` (empty), `😀a😀` (dup of `!a!`), `qrq` (dup of `q r q`). Matched exactly | dev log |
| 2 | AC5 | Keys now `kayak racecar level aba a ete civic qrq exe eye k7k jjj refer rotor …`; `word` values unchanged (AC6) | psql |
| 3 | AC5 | `schema_migrations` = version 1; later reloads did not rerun it | psql, dev log |
| 4 | AC2–AC3 | `curl`: `Race car!` 409, `racecar` 409, `a b a` 409, `!!!` 400 "Word must contain at least one letter or digit.", `A man, a plan, a canal: Panama` 201 | shell |
| 5 | AC3 | chrome-devtools: typed `Race car!`, Save → 409 alert "Palindrome has already been saved."; typed `Step on no pets!`, Save → 201 `Saved "Step on no pets!".` Console: only the expected 409 resource error | chrome-devtools |
| 6 | AC4 | backend runs all 27 shared cases (54 tests) green; frontend side lands in BUG-002 | verify |

## Verdict

**Pass** at `913bb09`.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
| 2026-12-11 | `913bb09` | Initial | Pass |
| 2026-12-11 | `07c3c28` | Final regression sweep (Phase 7) | Pass: `npm run verify:all` (205 backend, 123 frontend, 32 rule, 32 E2E); [CI](https://github.com/jaeming/bdx-takehome/actions/runs/48888431217) green; live UI/API checks of the review fixes |
