import { test as base, expect } from "@playwright/test";
import pg from "pg";
import { initializeDatabase } from "../apps/backend/src/db.js";
import { assertTestDatabase, resetDatabase } from "../apps/backend/test/support/test-database.js";
import { E2E } from "./environment.js";

const CONSOLE_FAILURE_TYPES = new Set(["error", "assert"]);
const SETTLE_MS = 250;

interface TestFixtures {
  expectedConsoleErrors: RegExp[];
  freshDatabase: void;
  consoleGuard: void;
}

interface WorkerFixtures {
  database: pg.Pool;
}

export const test = base.extend<TestFixtures, WorkerFixtures>({
  database: [
    async ({}, use) => {
      const pool = new pg.Pool({ connectionString: assertTestDatabase(E2E.databaseUrl) });
      await use(pool);
      await pool.end();
    },
    { scope: "worker" },
  ],

  expectedConsoleErrors: [[], { option: true }],

  freshDatabase: [
    async ({ database }, use) => {
      await resetDatabase(database);
      await initializeDatabase(database);
      await use();
    },
    { auto: true },
  ],

  consoleGuard: [
    async ({ context, expectedConsoleErrors }, use) => {
      const consoleErrors: string[] = [];
      context.on("console", (message) => {
        if (CONSOLE_FAILURE_TYPES.has(message.type())) {
          consoleErrors.push(message.text());
        }
      });
      context.on("weberror", (webError) => consoleErrors.push(webError.error().message));

      await use();

      for (const page of context.pages()) {
        await page.waitForLoadState("networkidle");
      }
      await new Promise((resolve) => setTimeout(resolve, SETTLE_MS));

      const unexpected = consoleErrors.filter(
        (text) => !expectedConsoleErrors.some((pattern) => pattern.test(text)),
      );
      expect(unexpected, "unexpected console errors").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
export type { Page } from "@playwright/test";
