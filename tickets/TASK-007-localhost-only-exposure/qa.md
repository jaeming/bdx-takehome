# TASK-007-QA: Verify localhost-only exposure

| Field | Value |
|-------|-------|
| Parent | [TASK-007](ticket.md) |
| Depends on | [TASK-007-DEV](dev.md) Done |
| Status | Pass |
| Verified at SHA | `07c3c28` |

## Script

| Step | AC | Action | Expected |
|------|----|--------|----------|
| 1 | AC1 | `curl` preflight from `https://evil.example` | no allow-origin header |
| 2 | AC1 | `curl` preflight from `http://localhost:3000` | allowed |
| 3 | AC2 | `lsof -nP -iTCP:3001 -sTCP:LISTEN`; request via LAN IP | loopback only; LAN refused |
| 4 | AC3 | `docker port palindrome-postgres`; `nc` via LAN IP | `127.0.0.1:55432` only; LAN refused |
| 5 | AC4 | chrome-devtools: load 3000, list renders, console clean | works |
| 6 | AC4 | `npm run test:e2e` | green |
| 7 | AC5 | `.env.example`, README | documented |

## Results

| Step | Observed | Evidence |
|------|----------|----------|
| 1 | `(no allow-origin)` | shell |
| 2 | `access-control-allow-origin: http://localhost:3000`; also `http://127.0.0.1:3000` | shell |
| 3 | `node 127.0.0.1:3001`, `node [::1]:3001`; `http://192.168.4.21:3001/health` refused | shell |
| 4 | `5432/tcp -> 127.0.0.1:55432`; `192.168.4.21:55432` refused | shell |
| 5 | `GET http://localhost:3001/palindromes?page=1&pageSize=5` 200 from origin 3000; console: Lit dev-mode warning only | chrome-devtools |
| 6 | `1 passed (3.7s)` | shell |
| 7 | both present | files |

## Verdict

**Pass** at `7702072`.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
| 2026-12-11 | `7702072` | Initial | Pass |
| 2026-12-11 | `86663b9` | Foundation review fixes landed | Pass: `npm run verify` green; E2E 7/7 beside a running dev stack; CI run 48877386621 green |
| 2026-12-11 | `07c3c28` | Final regression sweep (Phase 7) | Pass: `npm run verify:all` (205 backend, 123 frontend, 32 rule, 32 E2E); [CI](https://github.com/jaeming/bdx-takehome/actions/runs/48888431217) green; live UI/API checks of the review fixes |
