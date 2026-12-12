# Palindrome Take-Home

## Challenge Solution and Notes

[![CI](https://github.com/jaeming/bdx-takehome/actions/workflows/ci.yml/badge.svg)](https://github.com/jaeming/bdx-takehome/actions/workflows/ci.yml)

This section is the submission: what was wrong, how it was fixed, how AI was used and checked, and how to run and test the result. The brief follows, unchanged, under [The original brief](#the-original-brief).

**Contents**

- [What was wrong, and what changed](#what-was-wrong-and-what-changed)
- [How AI was used](#how-ai-was-used), including [where the AI was wrong](#where-the-ai-was-wrong)
- [The candidate task, item by item](#the-candidate-task-item-by-item)
- [The palindrome rule](#the-palindrome-rule)
- [Running it locally](#running-it-locally)
- [API details](#api-details)
- [Commands](#commands)
- [Tests](#tests)
- [Conventions](#conventions)
- [The original brief](#the-original-brief)

### What was wrong, and what changed

The four defects that broke the expected behavior, each fixed in its own small commit with a test that failed first:

| Ticket                                                             | Defect                                                                                                                       | Fix                                                                                                                   |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| [BUG-001](tickets/BUG-001-save-sends-wrong-field/ticket.md)        | The UI sent `{ "wrong": … }`, so every save failed with 400                                                                  | One field name in `apps/frontend/src/api.ts`                                                                          |
| [BUG-002](tickets/BUG-002-frontend-check-always-true/ticket.md)    | The frontend called every input a palindrome                                                                                 | `apps/frontend/src/palindrome.ts`, the same rule as the backend                                                       |
| [BUG-003](tickets/BUG-003-normalization-ignores-spec/ticket.md)    | The backend ignored neither whitespace nor punctuation: valid phrases rejected, `!!!` accepted, `a b a` and `aba` both saved | [The palindrome rule](#the-palindrome-rule), used for validation and duplicates, with safe re-keying of existing rows |
| [BUG-004](tickets/BUG-004-list-not-refreshed-after-save/ticket.md) | A saved palindrome did not appear in the list                                                                                | Reload page 1 after a save, ignoring stale responses                                                                  |

Beyond the brief, the same intake found defects that a user or operator would hit: the API crashed when Postgres restarted ([BUG-006](tickets/BUG-006-api-crashes-on-db-disconnect/ticket.md)), hostile input caused 500s ([BUG-005](tickets/BUG-005-api-boundary-unenforced/ticket.md)), the word box dropped emoji and was unusable with IME, phones, and screen readers ([BUG-007](tickets/BUG-007-word-entry-drops-input/ticket.md)), load failures were shown as an empty list ([BUG-009](tickets/BUG-009-frontend-error-states/ticket.md)), long words widened the page ([BUG-010](tickets/BUG-010-long-word-overflows-page/ticket.md)), and list order had no tiebreaker ([BUG-008](tickets/BUG-008-list-order-no-tiebreaker/ticket.md)). Foundation work came first so every fix landed on a working toolchain with lint, an isolated test database, browser E2E, and CI ([TASK-001](tickets/TASK-001-local-dev-clean-checkout/ticket.md)–[TASK-007](tickets/TASK-007-localhost-only-exposure/ticket.md)). Each item is its own ticket and its own commits, so the four focused fixes above read on their own in the history.

### How AI was used

The brief asks what was used, how it helped, and how the results were evaluated.

#### What was used

[Claude Code](https://claude.com/claude-code) with Claude Opus 5.5 did the investigation, implementation, tests, and documentation. It drove a real Chrome browser through the chrome-devtools MCP server for QA, and spawned sub-agents for independent review. It worked to a process I defined as a Claude Code skill, [`give-it-the-works`](.claude/skills/give-it-the-works/SKILL.md), committed here so the process can be read and rerun. I set the scope and ratified the toolchain choices (Colima, ESLint with Prettier, Playwright, a separate test database); decisions inside each ticket were made under my standing direction to weigh them by return on investment, and each ticket records what was proposed and what was adopted. Below, "the lead" means the main Claude Code session, as distinct from its review sub-agents.

#### How it helped

It made the full process practical on every change, not only the four required fixes: a ticket with a reproduction and a test plan before any code, tests that fail first, browser QA of every change, and independent review of each milestone. That breadth is what found the defects beyond the brief.

#### How the results were evaluated

Nothing the AI produced was accepted on its own say-so.

- **Ticket before code.** Every defect and every piece of work has a ticket in [`tickets/`](tickets/README.md) (17 in all) with a reproduction, acceptance criteria, a definition of done, a code audit, and a test plan, ratified before implementation. Each ticket has a Dev sub-task and a QA sub-task recording what was done and what was observed.
- **Tests before the fix.** New tests had to fail for the reason the ticket names before the fix was written; guards were mutation-checked (break the code, watch the test fail). The palindrome rule's expected values were checked against an independent Python implementation before any code ran against them.
- **Layered verification.** `npm run verify:all` (format, lint, typecheck, build, 360 unit, integration, and rule tests, 32 browser E2E tests) gates every commit; CI runs the same on every push.
- **Browser QA.** Every change was verified in Chrome against the real local stack, with network, console, and database checks, and each QA record is pinned to a commit SHA. A later code change reopened QA; a final regression sweep re-verified all 17 tickets at the final SHA.
- **Independent review.** Each milestone (foundation, then bug fixes) was reviewed by three blind reviewer agents with different lenses and a red-team agent working in an isolated copy, none of which saw the lead's reasoning. Every finding was reproduced and adjudicated: see [the foundation review](tickets/REVIEW-foundation.md) and [the bug-fix review](tickets/REVIEW-bugfixes.md).

#### Where the AI was wrong

These checks caught real mistakes, and each is recorded rather than hidden:

- The lead implemented the palindrome rule in a different order from the one ratified, then wrote this README to match the code. The bug-fix review caught it: styled capitals could be saved as duplicates, and Korean palindromes were rejected ([review](tickets/REVIEW-bugfixes.md#the-most-important-finding)).
- Two expected values in the first draft of the rule's test cases were wrong; the independent Python check caught both ([BUG-003 Dev](tickets/BUG-003-normalization-ignores-spec/dev.md)).
- An acceptance criterion claimed the comment ban held "by construction"; the failing-first test disproved it, and the fix added `noInlineConfig` ([TASK-003](tickets/TASK-003-lint-format-comment-ban/ticket.md)).
- QA records for BUG-007 and BUG-009 first overstated what had been observed, and were corrected in follow-up commits.
- A commit was made with the E2E suite failing, because the commit gate then excluded E2E. It was amended before it was pushed, and `npm run verify:all`, which runs everything CI runs, became the gate. The data re-key ran on development data before a backup was taken ([review](tickets/REVIEW-bugfixes.md#process-lessons)).

#### Conventions the process enforces

- **No code comments.** Intent and trade-offs live in this README and in tickets, where they are reviewed; lint enforces the rule mechanically ([Conventions](#conventions)).
- **Ownership.** Code, tests, and docs that were touched were left improved, and misleading tests were fixed.

### The candidate task, item by item

1. **Run the app locally:** [Running it locally](#running-it-locally). A clean checkout now runs with the brief's four commands ([TASK-001](tickets/TASK-001-local-dev-clean-checkout/ticket.md)).
2. **Exercise it:** each ticket in [`tickets/`](tickets/README.md) opens with a Report section holding the reproduction, written before any code changed.
3. **Find and fix the issues:** the four defects in the table above.
4. **Implement the validation function:** done, in [`apps/frontend/src/palindrome.ts`](apps/frontend/src/palindrome.ts) rather than `palindrome-app.ts`, so the component and its tests import the same function ([BUG-002](tickets/BUG-002-frontend-check-always-true/ticket.md)).
5. **Ignore whitespace and special characters:** see [The palindrome rule](#the-palindrome-rule), which also defines case, accents, and other scripts.
6. **Tests:** see [Tests](#tests).
7. **Bug, fix, and trade-offs:** each ticket's Audit section holds the root cause, its Dev sub-task the fix and the choices made, and the [foundation](tickets/REVIEW-foundation.md) and [bug-fix](tickets/REVIEW-bugfixes.md) reviews what independent reviewers found and how each finding was decided.

### The palindrome rule

One rule decides both whether input is a palindrome and which saved palindromes are duplicates. To normalize input: apply Unicode compatibility decomposition (NFKD), lowercase, fold Greek final sigma (`ς`) to `σ`, decompose again, remove combining marks, keep only letters and digits (any script), then recompose (NFC). Input is a palindrome when the result is non-empty and reads the same reversed; two inputs are the same palindrome when their results are equal.

- Accent-insensitive by design: `é` matches `e`, so phrases such as "Dábale arroz a la zorra el abad" qualify, and precomposed and decomposed forms of the same text behave identically.
- Case-insensitive including styled letters: decomposing before lowercasing means `ℍannah`, `𝓛𝓮𝓿𝓮𝓵`, and `ΣΟΣ` qualify, and cannot be saved as duplicates of their plain forms.
- Korean syllables stay whole: the final recomposition keeps `토마토` a palindrome instead of reversing its component jamo.
- Emoji and symbols are special characters and are ignored, so `!!!` or `😀` alone are rejected (nothing is left), while `😀a😀` is the palindrome `a`. Compatibility ligatures expand: `ﬁaﬁ` reads `fiafi` and is not a palindrome.
- Trade-off: in scripts where combining marks carry meaning (for example Devanagari vowel signs), comparison uses base letters only.
- The rule is implemented once per app (backend and frontend) and both are tested against the same cases in [`spec/palindrome-cases.json`](spec/palindrome-cases.json), which were also checked against an independent Python implementation.
- Stored keys stay consistent with the rule. The database records the rule version and the Unicode version (from the Node runtime) that produced its keys; when either changes (a rule update, or upgrading Node), startup re-keys every row. Re-keying keeps the oldest of any rows that now collide and deletes the newer ones, deletes rows with no letters or digits, keeps (and logs a warning for) rows that are no longer palindromes, and logs each deletion with its reason. Startup runs under a database lock, so several API processes can start at once.

### Running it locally

#### Prerequisites

- **Node 22 (22.12 or newer within 22) and npm 11.21.3.** The repo pins Node in `.nvmrc` and npm in `packageManager`, and `.npmrc` sets `engine-strict`, so `npm install` refuses to run on a mismatched toolchain instead of silently rewriting `package-lock.json`. With nvm:

  ```sh
  nvm install && nvm use
  npm install --global npm@11.21.3
  ```

- **A Docker-compatible container runtime with Compose**, for Postgres 18. Docker Desktop and Colima both work. With Homebrew and Colima:

  ```sh
  brew install colima docker docker-compose
  colima start
  ```

  Homebrew's `docker-compose` is a CLI plugin. If `docker compose version` fails, add `"cliPluginsExtraDirs": ["/opt/homebrew/lib/docker/cli-plugins"]` to `~/.docker/config.json`.

- **Free ports:** 3000 (frontend), 3001 (API), 55432 (Postgres).

#### Run it

```sh
npm install
npm run db:up
cp .env.example apps/backend/.env
npm run dev
```

`npm run db:up` returns only once Postgres reports healthy, so `npm run dev` can follow immediately. The frontend runs at `http://localhost:3000` and the API at `http://localhost:3001`; `curl localhost:3001/health` returns `{"ok":true}` when the API is up.

`npm install` runs no package install scripts. `esbuild` and `fsevents` are denied in `allowScripts` because both work from their prebuilt platform packages, and `.npmrc` sets `strict-allow-scripts`, so a new dependency with an install script fails the install (locally and in CI) until someone reviews it and adds it to `allowScripts`.

#### Configuration

The backend reads `apps/backend/.env` (copied from `.env.example`). Everything is local-only by default.

| Variable        | Default                                       | Meaning                                                                                                                                                                                                                                      |
| --------------- | --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`  | required                                      | Postgres connection string                                                                                                                                                                                                                   |
| `PORT`          | `3001`                                        | API port (integer 1–65535; anything else fails at startup)                                                                                                                                                                                   |
| `API_HOST`      | `localhost`                                   | Interface the API binds to. The default binds loopback only (`127.0.0.1` and `::1`). A blank value fails at startup rather than binding every interface. Named `API_HOST`, not `HOST`, because some shells export `HOST` as the machine name |
| `CORS_ORIGIN`   | `http://localhost:3000,http://127.0.0.1:3000` | Comma-separated origins allowed to call the API from a browser. Each entry must be an exact origin (scheme, host, optional port; no path, no trailing slash); `*` and `null` are rejected at startup                                         |
| `ALLOWED_HOSTS` | `localhost,127.0.0.1,[::1]`                   | Host names the API answers to. Requests addressed to any other `Host` get 403, which blocks DNS-rebinding attacks that would otherwise reach a loopback API from a malicious web page                                                        |

Postgres is published on `127.0.0.1:55432` only, so it is not reachable from the network despite its development password.

#### Database commands

| Command            | Effect                                                         |
| ------------------ | -------------------------------------------------------------- |
| `npm run db:up`    | Start Postgres and wait until it is healthy                    |
| `npm run db:down`  | Stop Postgres; data is kept                                    |
| `npm run db:reset` | Delete all data and start fresh with only the seed palindromes |

### API details

The brief's [API](#api) section still holds. In full, `POST /palindromes` responds:

- `201`: palindrome saved
- `400`: the body is not valid UTF-8 JSON, or `word` is invalid (not a string, empty, not well-formed Unicode, contains control characters or bidirectional controls such as U+202E that can make a saved word display as a different one, longer than 500 characters, no letters or digits) or is not a palindrome; `error` says which
- `409`: palindrome has already been saved (by [the palindrome rule](#the-palindrome-rule))
- `413`: body larger than 16 KiB; `415`: body is not JSON, or declares a charset other than UTF-8

`GET /palindromes` answers `400` when `page` (1–1,000,000) or `pageSize` (1–50) is not written as an integer in range; values are never silently clamped. Every error response, including unknown routes (`404`), malformed URLs, and requests the HTTP parser rejects (oversized headers `431`), is `{ "error": "<message>" }`, and none echo internals. Pages are ordered newest first (`created_at`, then id), so every row appears exactly once in a stable list. Pagination is offset-based: if someone saves while you page, an item can shift onto the next page and appear twice; keyset pagination would avoid that and was deliberately left out at this scale.

If the database is unreachable, both endpoints answer `503` `{ "error": "Database unavailable." }` within about two seconds; if it is reachable but a query does not finish within three seconds (a stalled connection, a held lock), they answer `503` `{ "error": "Database did not respond in time." }`. The API recovers by itself when the database does. A save that times out has an unknown outcome: the database may still commit it, in which case retrying returns `409`. `GET /health` checks the database too: `200 {"ok":true}` only when it answers, `503` otherwise.

See `openapi.yaml` for the full contract.

### Commands

| Command                                   | What it does                                                        |
| ----------------------------------------- | ------------------------------------------------------------------- |
| `npm run build`                           | Compile the backend to `dist/` and build the frontend bundle        |
| `npm run typecheck`                       | Type-check both apps, including their tests                         |
| `npm run lint`                            | ESLint, type-aware, across the repo                                 |
| `npm run format` / `npm run format:check` | Apply / verify Prettier formatting                                  |
| `npm run test`                            | Lint-rule tests, then each app's test suite                         |
| `npm run test:e2e`                        | Browser end-to-end suite; see [End-to-end tests](#end-to-end-tests) |
| `npm run verify`                          | Format check, lint, typecheck, build, and `test`                    |
| `npm run verify:all`                      | `verify`, then `test:e2e`: everything CI runs; the commit gate      |
| `npm run db:up` / `db:down` / `db:reset`  | See [Database commands](#database-commands)                         |

### Tests

Backend tests are integration tests: they drive the real Fastify app with `inject` against a real Postgres database, so status codes, response shapes, SQL, constraints, and UUIDv7 generation are all exercised together.

- **They never touch your development data.** Tests use `TEST_DATABASE_URL`, defaulting to `postgres://palindrome:palindrome@localhost:55432/palindrome_test` in the same container as the dev database. The suite refuses to start unless the database name, as parsed by the same parser `pg` uses, ends in `_test`, and the test process's `DATABASE_URL` is overridden to that URL, so even code that calls `createPool()` without arguments lands on the test database.
- **The test database creates itself.** Vitest's global setup creates `palindrome_test` if it is missing (connecting to the `postgres` maintenance database only when it has to) and applies the schema, so it works on an existing volume and on a fresh one. Postgres must be running (`npm run db:up`).
- **Each test starts from an empty table**, and test files run one at a time, so results do not depend on order or on earlier runs.
- **Concurrent runs queue instead of colliding.** A run holds a Postgres advisory lock for its duration; a second run prints which Postgres process it is waiting for and fails after 60 seconds with the exact command to clear a stuck lock, rather than hanging.

#### End-to-end tests

`npm run test:e2e` runs the Playwright suite in `e2e/` against the whole stack in headless Chromium. It builds the frontend for production and serves it with `vite preview` on port 3100 (testing what ships, not the dev server), starts its own backend on port 3101, and points it at a separate database, `palindrome_e2e_test`. It runs alongside `npm run dev` without touching dev data or the backend tests' database.

- One-time setup: `npx playwright install chromium`.
- Postgres must be running (`npm run db:up`); the suite creates its database if missing, through the same `_test` guard the backend tests use.
- Every test, including tests that only use the API, starts from the seeded state (`Kayak`, `Racecar`).
- Every test fails on any console error or failed `console.assert` in any page of its browser context, including errors logged just after its last step, unless the test declares them in `expectedConsoleErrors`. [`e2e/harness.spec.ts`](e2e/harness.spec.ts) proves the guard and the reset with tests that are required to fail.
- Specs must import `test` and `expect` from `e2e/fixtures.ts`; ESLint rejects importing them from `@playwright/test` directly, which would skip the reset and the guard.
- `npm run test:e2e:ui` opens Playwright's UI mode to watch or step through tests.
- A failed run keeps a screenshot and a trace under `test-results/`; open a trace with `npx playwright show-trace test-results/<test>/trace.zip`.

### Conventions

- **No code comments.** Intent, trade-offs, and decisions live in this README and in [`tickets/`](tickets/README.md), where they are reviewed. Enforcement is mechanical:
  - The local ESLint rule `local/no-comments` ([`eslint-rules/no-comments.js`](eslint-rules/no-comments.js)) reports every JavaScript/TypeScript comment, including `@ts-ignore`/`@ts-expect-error`/`@ts-nocheck`, and HTML or CSS comments inside Lit `html`, `svg`, and `css` templates (those ship to the browser and can carry tool directives such as `prettier-ignore`). The only exception is a well-formed `/// <reference … />` directive at the top of a file.
  - `noInlineConfig` makes ESLint ignore `eslint-disable` directives, and `npm run lint` passes `--config eslint.config.js`, so neither an inline directive nor a nested `eslint.config.js` can switch rules off.
  - `--max-warnings 0` fails the run on any warning; `.js`, `.jsx`, `.mjs`, `.cjs`, and TypeScript files are all linted.
  - [`eslint-rules/check-html-comments.js`](eslint-rules/check-html-comments.js) rejects comments in `.html` files, which ESLint does not read.
  - [`eslint-rules/config.test.js`](eslint-rules/config.test.js) pins all of the above, so weakening the config fails the tests.
- **Formatting is Prettier's** (`printWidth` 100); there is nothing to discuss in review.
- **Lint is type-aware** (`typescript-eslint` `recommendedTypeChecked`), with `eslint-plugin-lit` for the frontend. One rule is off for frontend source: `@typescript-eslint/unbound-method`, because Lit calls template event listeners such as `@click=${this.savePalindrome}` with `this` bound to the host element, which the rule cannot see.
- **E2E fixtures may take an empty `{}` first parameter.** Playwright reads a fixture's destructured first parameter to find its dependencies, so `no-empty-pattern` allows object patterns as parameters in `e2e/` only.
- **Backend tests are type-checked.** `apps/backend/tsconfig.json` covers `src` and `test` for editors, lint, and `typecheck`; `tsconfig.build.json` compiles only `src` to `dist`.
- **Environment variables used by the frontend are declared** in `apps/frontend/src/vite-env.d.ts`, so `import.meta.env` is typed rather than `any`.
- **CI actions are pinned to commit SHAs**, not tags, because a tag can be moved to new code. Current pins: `actions/checkout` v7.0.1 (`3d3c42e`), `actions/setup-node` v7.2.0 (`8fccf15`), `actions/upload-artifact` v7.0.2 (`cf430e0`). Checkout does not persist the job token, and the job's token is read-only.
- **Commits** follow Conventional Commits and name their ticket, e.g. `fix(frontend): send word field when saving (BUG-001)`. Formatting-only changes are separate commits.

---

## The original brief

This is a small full-stack interview exercise. The app lets a user check whether a word or phrase is a palindrome, save valid palindromes through an API, and browse previously saved palindromes.

There is at least one issue affecting palindrome checking and saved-list behavior. Your task is to reproduce the issue, fix it, and be ready to explain your reasoning.

## Architecture

The project is an npm workspace with two apps:

- `apps/frontend`: Lit + Vite frontend. It renders the one-page UI, character-box input, live palindrome feedback, save action, and paginated saved-palindrome list.
- `apps/backend`: Node.js + Fastify API. It validates and saves palindromes, rejects duplicates, lists saved palindromes, and persists data in Postgres.

Postgres 18 runs locally through Docker Compose. The API contract is documented in `openapi.yaml`.

Docker maps Postgres to host port `55432` to avoid clashing with a locally installed Postgres on `5432`.

## Expected behavior

- The word entry control should display each typed character in its own box and add more boxes as the user types.
- Palindrome checks should return `true` for palindromes and `false` otherwise, ignoring case, whitespace, and special characters.
- Only valid palindromes should be saved.
- Saving a palindrome should show it in the saved-palindromes list immediately.
- Duplicate palindromes should not be created. Duplicate checks should use the same palindrome normalization rules as validation.
- The saved-palindromes list should be paginated.
- Saved palindrome IDs should be UUIDv7 values generated by Postgres.

## Getting started

Install dependencies:

```sh
npm install
```

Start Postgres:

```sh
npm run db:up
```

Copy the example environment file for the backend:

```sh
cp .env.example apps/backend/.env
```

Run both apps:

```sh
npm run dev
```

The frontend runs at `http://localhost:3000` and the backend API runs at `http://localhost:3001`.

## API

### `GET /palindromes`

Returns a paginated list of saved palindromes.

Query parameters:

- `page`: one-based page number, defaults to `1`
- `pageSize`: number of records per page, defaults to `10`

### `POST /palindromes`

Saves a palindrome.

Request body:

```json
{
  "word": "level"
}
```

Responses:

- `201`: palindrome saved
- `400`: submitted value is empty or is not a palindrome
- `409`: palindrome has already been saved

See `openapi.yaml` for the full contract.

## Candidate task

1. Run the app locally.
2. Exercise the palindrome checker, save action, duplicate handling, and pagination.
3. Find and fix the issue or issues that prevent the app from matching the expected behavior.
4. Implement the palindrome validation function in `apps/frontend/src/palindrome-app.ts`. It currently returns `true` for every input.
5. The function must return `true` when the submitted string is a palindrome and `false` otherwise, ignoring whitespace and special characters.
6. Add or update tests where useful.
7. Be ready to describe the bug, the fix, and any tradeoffs you considered.

You may change either the frontend, backend, or both. Prefer a small, focused fix over a broad rewrite.

## AI use

AI use is not mandatory, but it is encouraged. Feel free to use any resources you want to complete this exercise, including AI tools, documentation, search, or other references.

Come prepared to discuss what you used, how it helped, and how you evaluated the results.

## Useful commands

```sh
npm run build
npm run test
npm run db:down
```
