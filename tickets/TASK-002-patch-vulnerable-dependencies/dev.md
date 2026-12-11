# TASK-002-DEV: Patch vulnerable dependencies

| Field | Value |
|-------|-------|
| Parent | [TASK-002](ticket.md) |
| Status | Done |
| Base commit | `57ca441` |
| Fix commit(s) | `ffbd0e1` |

## Plan

1. Record `npm audit` before.
2. `npm audit fix` (no `--force`); raise declared ranges to the patched floor so a fresh resolve cannot regress.
3. Move `uuid` to backend `devDependencies`.
4. Record `npm audit` after; run build, tests, and the app.

## Red run (tests before fix)

```
$ npm audit            (at 57ca441)
13 vulnerabilities (2 moderate, 10 high, 1 critical)
```

After `npm audit fix`, one remained:

```
happy-dom  <=21.0.3   Severity: high
  GHSA-834v-8h66-3h79  unsanitized import alias leads to host code execution
  GHSA-c8p4-j97h-3vg8  SSRF via iframe and link stylesheet
fix available via `npm audit fix --force` → happy-dom@21.0.4 (major)
```

A major bump is the only fix, so it is in scope per the ticket. happy-dom is the frontend test DOM only; the frontend suite passing on 21.x is the compatibility check.

## Changes

| File | Change |
|------|--------|
| `apps/backend/package.json` | `fastify ^5.12.9`; `vitest ^4.1.12`; `uuid` moved to devDependencies (`^14.0.3`) |
| `apps/frontend/package.json` | `happy-dom ^21.0.4`, `vite ^8.4.2`, `vitest ^4.1.12` |
| `package.json` | `concurrently ^10.1.0` (pulls patched `shell-quote` 1.12.0) |
| `package-lock.json` | resolved accordingly |

## Verification ladder

| Rung | Command | Result |
|------|---------|--------|
| Audit | `npm audit` | `found 0 vulnerabilities` |
| Clean install | `rm -rf node_modules && npm ci` | succeeds, 0 vulnerabilities, no install scripts pending review |
| Typecheck / build | `npm run build` | green |
| Unit tests | `npm run test` | 2 + 5 passed (happy-dom 21 compatible) |
| API behavior unchanged | intake `curl` battery after restart on new Fastify | identical status codes and bodies to baseline, including the known bugs |
| Browser | reload on new Vite | renders; console: Lit dev-mode warning only |
| Comment audit | no source files changed | n/a |

## Review adjudication

Adjudicated in [REVIEW-foundation](../REVIEW-foundation.md); this ticket's accepted findings are the rows marked TASK-002.

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Implemented. Browser check surfaced an unrelated layout bug from intake data, filed as BUG-010.
