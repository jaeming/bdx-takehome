import { defineConfig, devices } from "@playwright/test";
import { E2E } from "./e2e/environment.js";

export default defineConfig({
  testDir: "e2e",
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: E2E.frontendUrl,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: "npx tsx ../../e2e/prepare-database.ts && npx tsx src/index.ts",
      cwd: "apps/backend",
      url: `${E2E.apiUrl}/health`,
      reuseExistingServer: false,
      env: {
        PORT: String(E2E.apiPort),
        DATABASE_URL: E2E.databaseUrl,
        CORS_ORIGIN: E2E.frontendUrl,
      },
    },
    {
      command: `npx vite build --outDir dist-e2e --emptyOutDir && npx vite preview --outDir dist-e2e --port ${E2E.frontendPort} --strictPort`,
      cwd: "apps/frontend",
      url: E2E.frontendUrl,
      reuseExistingServer: false,
      env: { VITE_API_URL: E2E.apiUrl, FRONTEND_CACHE_DIR: "node_modules/.vite-e2e" },
    },
  ],
});
