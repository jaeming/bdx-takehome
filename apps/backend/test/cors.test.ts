import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PalindromeRepository } from "../src/palindromes.js";
import { createApp } from "../src/server.js";

const unusedRepository: PalindromeRepository = {
  insert: () => Promise.reject(new Error("not used by CORS tests")),
  list: () => Promise.reject(new Error("not used by CORS tests")),
};

let app: FastifyInstance;

beforeAll(async () => {
  app = createApp(unusedRepository, { allowedOrigins: ["http://localhost:3000"] });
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
  it("allows a cross-origin POST preflight from the configured frontend", async () => {
    const response = await preflight("http://localhost:3000");

    expect(response.headers["access-control-allow-origin"]).toBe("http://localhost:3000");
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
