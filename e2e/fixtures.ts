import { test as base, expect } from "@playwright/test";
import pg from "pg";
import { initializeDatabase } from "../apps/backend/src/db.js";
import { resetDatabase } from "../apps/backend/test/support/test-database.js";
import { E2E } from "./environment.js";

interface TestFixtures {
  expectedConsoleErrors: RegExp[];
}

interface WorkerFixtures {
  database: pg.Pool;
}

export const test = base.extend<TestFixtures, WorkerFixtures>({
  database: [
    async ({}, use) => {
      const pool = new pg.Pool({ connectionString: E2E.databaseUrl });
      await use(pool);
      await pool.end();
    },
    { scope: "worker" },
  ],

  expectedConsoleErrors: [[], { option: true }],

  page: async ({ page, database, expectedConsoleErrors }, use) => {
    await resetDatabase(database);
    await initializeDatabase(database);

    const consoleErrors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") {
        consoleErrors.push(message.text());
      }
    });
    page.on("pageerror", (error) => consoleErrors.push(error.message));

    await use(page);

    const unexpected = consoleErrors.filter(
      (text) => !expectedConsoleErrors.some((pattern) => pattern.test(text)),
    );
    expect(unexpected, "unexpected console errors").toEqual([]);
  },
});

export { expect };
