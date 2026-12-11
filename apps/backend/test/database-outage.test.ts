import type { FastifyInstance } from "fastify";
import net from "node:net";
import pg from "pg";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createPool, PostgresPalindromeRepository } from "../src/db.js";
import { fromFrameworkError } from "../src/errors.js";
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

describe("database outage against a real pool", () => {
  const servers: net.Server[] = [];
  const pools: pg.Pool[] = [];

  afterEach(async () => {
    await Promise.all(pools.splice(0).map((each) => each.end().catch(() => undefined)));
    await Promise.all(
      servers.splice(0).map((server) => new Promise((resolve) => server.close(resolve))),
    );
  });

  function listen(server: net.Server): Promise<number> {
    servers.push(server);
    return new Promise((resolve) => {
      server.listen(0, "127.0.0.1", () => resolve((server.address() as net.AddressInfo).port));
    });
  }

  function poolFor(url: string): pg.Pool {
    const pool = createPool(url);
    pools.push(pool);
    return pool;
  }

  async function timed<T>(work: () => Promise<T>): Promise<{ result: T; ms: number }> {
    const started = Date.now();
    const result = await work();
    return { result, ms: Date.now() - started };
  }

  it("answers 503 within about two seconds when the database accepts but never speaks", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const sockets: net.Socket[] = [];
    const port = await listen(net.createServer((socket) => sockets.push(socket)));
    const url = new URL(testDatabaseUrl());
    url.port = String(port);
    app = createApp(new PostgresPalindromeRepository(poolFor(url.toString())), appOptions);

    const { result, ms } = await timed(() => app!.inject({ method: "GET", url: "/palindromes" }));

    sockets.forEach((socket) => socket.destroy());
    expect(result.statusCode).toBe(503);
    expect(ms).toBeLessThan(2_600);
  });

  it("answers 503 instead of hanging when an established connection stops responding", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const target = new URL(testDatabaseUrl());
    let frozen = false;
    const port = await listen(
      net.createServer((client) => {
        const upstream = net.connect(Number(target.port), target.hostname);
        client.on("data", (chunk) => {
          if (!frozen) upstream.write(chunk);
        });
        upstream.on("data", (chunk) => {
          if (!frozen) client.write(chunk);
        });
        client.on("close", () => upstream.destroy());
        upstream.on("close", () => client.destroy());
        client.on("error", () => upstream.destroy());
        upstream.on("error", () => client.destroy());
      }),
    );
    const proxied = new URL(testDatabaseUrl());
    proxied.hostname = "127.0.0.1";
    proxied.port = String(port);
    const pool = poolFor(proxied.toString());
    app = createApp(new PostgresPalindromeRepository(pool), appOptions);
    expect((await app.inject({ method: "GET", url: "/health" })).statusCode).toBe(200);

    frozen = true;
    const [health, listing] = await Promise.all([
      timed(() => app!.inject({ method: "GET", url: "/health" })),
      timed(() => app!.inject({ method: "GET", url: "/palindromes" })),
    ]);

    for (const { result, ms } of [health, listing]) {
      expect(result.statusCode).toBe(503);
      expect(ms).toBeLessThan(4_000);
    }
  }, 10_000);

  it("answers 503 when a query waits on a lock past the timeout, while /health stays healthy", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const pool = poolFor(testDatabaseUrl());
    app = createApp(new PostgresPalindromeRepository(pool), appOptions);
    const locker = new pg.Client({ connectionString: testDatabaseUrl() });
    await locker.connect();
    await locker.query("BEGIN");
    await locker.query("LOCK TABLE palindromes IN ACCESS EXCLUSIVE MODE");

    try {
      const listing = await timed(() => app!.inject({ method: "GET", url: "/palindromes" }));
      const health = await app.inject({ method: "GET", url: "/health" });

      expect(listing.result.statusCode).toBe(503);
      expect(listing.result.json()).toEqual({ error: "Database did not respond in time." });
      expect(listing.ms).toBeLessThan(4_000);
      expect(health.statusCode).toBe(200);
    } finally {
      await locker.query("ROLLBACK");
      await locker.end();
    }
  });
});

describe("error classification", () => {
  it.each(["53300", "EHOSTUNREACH", "ENETUNREACH", "EPIPE"])(
    "treats %s as the database being unavailable",
    async (code) => {
      vi.spyOn(console, "error").mockImplementation(() => undefined);
      app = createApp(failingRepository(connectionError(code)), appOptions);

      const response = await app.inject({ method: "GET", url: "/palindromes" });

      expect(response.statusCode).toBe(503);
    },
  );

  it("does not report a client that hangs up mid-request as a database outage", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);

    const mapped = fromFrameworkError(Object.assign(new Error("aborted"), { code: "ECONNRESET" }));

    expect(mapped).toMatchObject({ status: 400 });
    expect(consoleError).not.toHaveBeenCalledWith("Database unavailable:", expect.anything());
  });
});
