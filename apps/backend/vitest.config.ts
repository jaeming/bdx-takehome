import { defineConfig } from "vitest/config";
import { testDatabaseUrl } from "./test/support/test-database.js";

export default defineConfig({
  test: {
    globalSetup: ["test/support/global-setup.ts"],
    fileParallelism: false,
    env: { DATABASE_URL: testDatabaseUrl() },
  },
});
