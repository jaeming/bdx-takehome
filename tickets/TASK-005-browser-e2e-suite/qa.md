# TASK-005-QA: Verify the E2E harness

| Field | Value |
|-------|-------|
| Parent | [TASK-005](ticket.md) |
| Depends on | [TASK-005-DEV](dev.md) Done |
| Status | Pass |
| Verified at SHA | `f50c1f0` |

## Script

| Step | AC | Action | Expected |
|------|----|--------|----------|
| 1 | AC1 | With `npm run dev` running, `npm run test:e2e` | green; no port conflict |
| 2 | AC2 | Run again immediately | green |
| 3 | AC1 | Count rows in `palindrome` before and after | unchanged |
| 4 | AC4 | Break one assertion locally; run; check artifacts | red with screenshot and trace; revert |
| 5 | AC5 | Follow README E2E section | accurate |
| 6 | AC3 | chrome-devtools: open `http://localhost:3100` with the E2E servers running | same page the spec asserts |

## Results

| Step | Observed | Evidence |
|------|----------|----------|
| 1 | `1 passed (3.1s)` with dev servers on 3000/3001 | shell |
| 2 | `1 passed (3.0s)`, `1 passed (3.3s)` | shell |
| 3 | 18 → 18; dev `/health` 200 | shell |
| 4 | red; `test-failed-1.png`, `trace.zip`, `error-context.md` written; reverted, diff empty | dev.md |
| 5 | commands, one-time browser install, isolation, console guard, traces all documented | README |
| 6 | E2E servers started by hand with the config's env; page on 3100 called `GET http://localhost:3101/palindromes?page=1&pageSize=5` → 200; region shows "2 saved total", "Page 1 of 1", `Racecar`, `Kayak`; both pager buttons disabled | chrome-devtools snapshot and network log |

## Verdict

**Pass** at `f50c1f0`.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
| 2026-12-11 | `f50c1f0` | Initial | Pass |
