# TASK-003: Lint, format, and enforce the comment ban mechanically

| Field | Value |
|-------|-------|
| Type | Task (DevEx / Conventions) |
| Status | Done |
| Severity | Medium |
| Sub-tasks | [TASK-003-DEV](dev.md) · [TASK-003-QA](qa.md) |
| Related | Tooling choice ratified 2026-12-11: ESLint (typescript-eslint, eslint-plugin-lit) + Prettier. |

## Report (Support)

**Summary:** The repo has no linter or formatter. Conventions exist only by example, and the process rule "no code comments" is enforced only by a grep audit.

**Environment:** commit `bcced13`.

**Steps to reproduce:** look for `eslint.config.*`, `.prettierrc`, or a `lint` script → none exist.

**Expected:** a single `npm run lint` that enforces TypeScript, Lit, formatting, and the comment ban, and fails on violations.

## Acceptance criteria (Product)

- **AC1:** `npm run lint` lints both workspaces with typescript-eslint (type-aware) and eslint-plugin-lit, and `npm run format:check` verifies Prettier formatting; both exit non-zero on violations.
- **AC2:** A local ESLint rule `local/no-comments` reports every comment in `.ts` files except `/// <reference …>` triple-slash directives. It also catches `eslint-disable` and `@ts-*` directives, because those are comments. ESLint's `noInlineConfig` is on, so a file cannot switch the rule off: inline directives are ignored and reported. *(Corrected during Dev: the draft claimed this held "by construction"; the red test proved a file-level `/* eslint-disable */` silences the rule unless `noInlineConfig` is set.)*
- **AC3:** The two existing comments that describe defects (`palindrome-app.ts:40-41` "Candidate task…" and `:121` "Intentional take-home bug…") are removed; that information now lives in BUG-002 and BUG-004. `npm run lint` is green on the result.
- **AC4:** The README gains a Conventions section and lists the lint and format commands.

**Out of scope:** fixing defects the linter reveals beyond formatting and the two comments. Real findings become tickets.

**Decisions:**
- `[PROPOSED]` Remove the two defect-describing comments in this ticket rather than in BUG-002/BUG-004, so lint is green from the moment it lands. *Recommendation:* yes; the tickets now carry the information, and red lint for days teaches everyone to ignore it. → *Ratified:* 2026-12-11, recommendation adopted (Benji: "use best judgment on estimated ROI")

## Definition of done

- [x] All acceptance criteria verified at a recorded SHA
- [x] Rule proven: fixture violations fail lint
- [x] Verification ladder green
- [x] Blind reviews and red team adjudicated ([REVIEW-foundation](../REVIEW-foundation.md))
- [x] README updated
- [x] Ticket index updated

## Audit (Architect)

**Root cause:** no tooling was ever set up.

**Blast radius:** formatting may touch most source files once. That reformat lands as its own commit, separate from the config, so reviewers can skip it.

**Data implications:** none.

**Related defects found:** whatever the type-aware rules surface are triaged into tickets, not fixed here.

## Test plan (QA, written before code)

| ID | Layer | Case | Expected |
|----|-------|------|----------|
| T1 | Lint | Temporary file with `// note`, `/* x */`, `// eslint-disable-next-line`, `// @ts-expect-error` | each reported by `local/no-comments` |
| T2 | Lint | `/// <reference types="vite/client" />` | allowed |
| T3 | Lint | Rule unit tests via ESLint `RuleTester` | pass |
| T4 | Shell | `npm run lint && npm run format:check` on the repo | green |
| T5 | Build | `npm run build && npm run test` | green |

**Edge cases considered:** comments inside template literals (`html\`…\``) are string content, not comments, and must not be flagged; URLs inside strings must not be flagged.

**Existing tests that mislead or hide this bug:** none.

## Log

- 2026-12-11 — Drafted.
- 2026-12-11 — Ratified by Benji: full scope, judgment on ROI, E2E everything.
- 2026-12-11 — AC2 corrected after the red test disproved the "by construction" claim.
- 2026-12-11 — Foundation milestone review adjudicated; fixes verified at `86663b9`. Done.
- 2026-12-11 — Final regression sweep passed at `07c3c28`.
