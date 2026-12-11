import type { FastifyInstance } from "fastify";
import pg from "pg";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createPool, PostgresPalindromeRepository } from "../src/db.js";
import type { PalindromeRepository } from "../src/palindromes.js";
import { createApp } from "../src/server.js";
import { testDatabaseUrl } from "./support/test-database.js";

const appOptions = { allowedOrigins: ["http://localhost:3000"], allowedHosts: ["localhost"] };

function connectionError(code: string): Error {
  return Object.assign(new Error(`simulated ${code}`), { code });
}

function failingRepository(error: Error): PalindromeRepository {
  return {
    insert: () => Promise.reject(error),
    list: () => Promise.reject(error),
    ping: () => Promise.reject(error),
  };
}

let app: FastifyInstance | undefined;

afterEach(async () => {
  await app?.close();
  app = undefined;
  vi.restoreAllMocks();
});

describe("database outage", () => {
  it("keeps the process alive when Postgres terminates an idle pooled connection", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const pool = createPool(testDatabaseUrl());
    const idle = await pool.connect();
    const pid = (await idle.query<{ pid: number }>("SELECT pg_backend_pid() AS pid")).rows[0].pid;
    idle.release();

    const admin = new pg.Client({ connectionString: testDatabaseUrl() });
    await admin.connect();
    await admin.query("SELECT pg_terminate_backend($1)", [pid]);
    await admin.end();
    await new Promise((resolve) => setTimeout(resolve, 200));

    expect(consoleError).toHaveBeenCalledWith(
      "Postgres connection error (the pool will reconnect):",
      expect.any(Error),
    );
    const result = await pool.query<{ ok: number }>("SELECT 1 AS ok");
    expect(result.rows[0].ok).toBe(1);
    await pool.end();
  });

  it.each(["ECONNREFUSED", "57P01", "57P03", "08006"])(
    "answers 503 when the database is unavailable (%s)",
    async (code) => {
      app = createApp(failingRepository(connectionError(code)), appOptions);

      const list = await app.inject({ method: "GET", url: "/palindromes" });
      const save = await app.inject({
        method: "POST",
        url: "/palindromes",
        payload: { word: "level" },
      });

      for (const response of [list, save]) {
        expect(response.statusCode).toBe(503);
        expect(response.json()).toEqual({ error: "Database unavailable." });
      }
    },
  );

  it("still answers 500 for unexpected failures", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    app = createApp(failingRepository(new Error("boom")), appOptions);

    const response = await app.inject({ method: "GET", url: "/palindromes" });

    expect(response.statusCode).toBe(500);
    expect(response.json()).toEqual({ error: "Unexpected server error." });
  });
});

describe("GET /health", () => {
  it("reports healthy when the database answers", async () => {
    const pool = createPool(testDatabaseUrl());
    app = createApp(new PostgresPalindromeRepository(pool), appOptions);

    const response = await app.inject({ method: "GET", url: "/health" });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ ok: true });
    await app.close();
    app = undefined;
    await pool.end();
  });

  it("reports 503 when the database does not answer", async () => {
    app = createApp(failingRepository(connectionError("ECONNREFUSED")), appOptions);

    const response = await app.inject({ method: "GET", url: "/health" });

    expect(response.statusCode).toBe(503);
    expect(response.json()).toEqual({ error: "Database unavailable." });
  });
});
