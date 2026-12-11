# TASK-003-DEV: Add lint, format, and the no-comments rule

| Field | Value |
|-------|-------|
| Parent | [TASK-003](ticket.md) |
| Status | Done |
| Base commit | `a88ad89` |
| Fix commit(s) | `fc3d748` (tooling, rule, lint fixes), `787ab8a` (Prettier only), docs commit |

## Plan

1. RuleTester spec for `local/no-comments` first, then the rule.
2. Flat config: `@eslint/js` recommended, typescript-eslint `recommendedTypeChecked` with `projectService`, `eslint-plugin-lit` for the frontend, `eslint-config-prettier`; `noInlineConfig`.
3. Prettier (`printWidth` 100, matching the existing code), `.prettierignore` (lockfile, tickets, build output, and `.claude/` so the process skill stays byte-identical to its canonical copy).
4. Scripts `lint`, `format`, `format:check`, `typecheck`; root `test` also runs the rule tests.
5. Fix what lint finds; reformat in its own commit; README Conventions.

## Red run (tests before fix)

Before the rule existed:

```
$ node --test "eslint-rules/*.test.js"
Error [ERR_MODULE_NOT_FOUND]: Cannot find module '…/eslint-rules/no-comments.js'
# pass 0  # fail 1
```

First implementation, without `noInlineConfig`: 16/17. The red case was the point of the test:

```
not ok 6 - /* eslint-disable */\nconst a = 1;
  Should have 1 error but had 0: []
```

A file-level `/* eslint-disable */` turned the comment rule off for the whole file, so the ticket's "impossible by construction" claim was false. With `linterOptions.noInlineConfig: true` in both the RuleTester and the real config, directives are ignored and ESLint warns that they "have no effect"; the rule reports them as comments. 17/17.

## Lint findings on first run, and dispositions

| Finding | Disposition |
|---------|-------------|
| `local/no-comments` at `palindrome-app.ts:40-41, :121` | The two defect-describing comments; removed per AC3 (their content lives in BUG-002 and BUG-004) |
| `no-unsafe-*` ×3, `api.ts:14` | Real: `import.meta.env.VITE_API_URL` was `any`. Declared in `vite-env.d.ts` |
| `unbound-method` ×4, Lit `@click=${this.…}` bindings | False positive: Lit binds listeners to the host. Rule off for frontend source; documented in README Conventions |
| `require-await` ×2, test fake | Methods made non-async returning promises; behavior unchanged |
| `no-unnecessary-type-assertion` ×2, `palindromes.ts` | Assertions removed; `in` narrowing already types them |
| `require-await` ×2, `server.ts` `/` and `/health` | Handlers made synchronous; Fastify sends a sync handler's return value. Verified identical responses with `curl` |

Also found while wiring type-aware lint: the backend tests were never type-checked (the backend tsconfig covered `src` only, and vitest does not type-check). Split into `tsconfig.json` (src + test, `noEmit`) and `tsconfig.build.json` (src → dist). `npm run typecheck` now covers both apps' tests; `dist/` still contains only `src` output.

## Changes

| File | Change |
|------|--------|
| `eslint.config.js`, `eslint-rules/no-comments.js`, `eslint-rules/no-comments.test.js` | new |
| `.prettierrc.json`, `.prettierignore` | new |
| `package.json` | scripts `typecheck`, `lint`, `format`, `format:check`; `test` runs rule tests; lint devDependencies |
| `apps/backend/tsconfig.json`, `apps/backend/tsconfig.build.json` | split as above; backend `build` uses the build config |
| `apps/*/package.json` | `typecheck` scripts |
| `apps/frontend/src/vite-env.d.ts` | `ImportMetaEnv` declares `VITE_API_URL` |
| `apps/frontend/src/palindrome-app.ts` | two defect comments removed |
| `apps/backend/src/palindromes.ts`, `server.ts`, `test/palindromes.test.ts` | lint fixes above |
| 6 files | Prettier formatting only (`787ab8a`, +37 −22) |
| `README.md` | Useful commands table; Conventions section |

## Verification ladder

| Rung | Command | Result |
|------|---------|--------|
| Rule tests | `node --test "eslint-rules/*.test.js"` | 17/17 |
| Lint | `npm run lint` | 0 problems |
| Format | `npm run format:check` | all files use Prettier style |
| Typecheck | `npm run typecheck` | green, now including backend tests |
| Build | `npm run build` | green; `dist/` contains only `src` output |
| Unit tests | `npm run test` | 17 rule + 2 backend + 5 frontend passed |
| API unchanged | `curl /`, `/health`, a 400 case | identical bodies and status codes |
| Comment audit | `npm run lint` is now the audit | clean |

## Review adjudication

Adjudicated in [REVIEW-foundation](../REVIEW-foundation.md); this ticket's accepted findings are the rows marked TASK-003.

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Implemented.
