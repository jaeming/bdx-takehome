import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PalindromeRepository } from "../src/palindromes.js";
import { createApp } from "../src/server.js";

const unusedRepository: PalindromeRepository = {
  insert: () => Promise.reject(new Error("not used by these tests")),
  list: () => Promise.reject(new Error("not used by these tests")),
  ping: () => Promise.resolve(),
};

let app: FastifyInstance;

beforeAll(async () => {
  app = createApp(unusedRepository, {
    allowedOrigins: ["http://localhost:3000"],
    allowedHosts: ["localhost", "127.0.0.1", "[::1]"],
  });
  await app.ready();
});

afterAll(async () => {
  await app.close();
});

function preflight(origin: string) {
  return app.inject({
    method: "OPTIONS",
    url: "/palindromes",
    headers: {
      origin,
      "access-control-request-method": "POST",
      "access-control-request-headers": "content-type",
    },
  });
}

describe("CORS", () => {
  it("lets the configured frontend send a JSON POST", async () => {
    const response = await preflight("http://localhost:3000");

    expect(response.headers["access-control-allow-origin"]).toBe("http://localhost:3000");
    expect(String(response.headers["access-control-allow-methods"])).toMatch(/\bPOST\b/);
    expect(String(response.headers["access-control-allow-headers"]).toLowerCase()).toMatch(
      /\bcontent-type\b/,
    );
  });

  it("gives no CORS grant to any other origin", async () => {
    const response = await preflight("https://evil.example");

    expect(response.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("gives no CORS grant on simple requests from other origins", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/health",
      headers: { origin: "https://evil.example" },
    });

    expect(response.headers["access-control-allow-origin"]).toBeUndefined();
  });
});

describe("Host header allowlist", () => {
  it.each(["localhost:3001", "127.0.0.1:3001", "[::1]:3001", "LOCALHOST:3001"])(
    "serves requests addressed to %s",
    async (host) => {
      const response = await app.inject({ method: "GET", url: "/health", headers: { host } });

      expect(response.statusCode).toBe(200);
    },
  );

  it.each(["rebind.attacker.example:3001", "192.168.4.21:3001", "localhost.attacker.example"])(
    "refuses requests addressed to %s, blocking DNS rebinding",
    async (host) => {
      const response = await app.inject({ method: "GET", url: "/health", headers: { host } });

      expect(response.statusCode).toBe(403);
      expect(response.json()).toEqual({ error: "Host not allowed." });
    },
  );
});
