import type { FastifyInstance } from "fastify";
import net from "node:net";
import type pg from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createPool, initializeDatabase, PostgresPalindromeRepository } from "../src/db.js";
import type { PalindromePage, PublicPalindrome } from "../src/palindromes.js";
import { createApp } from "../src/server.js";
import { resetDatabase, testDatabaseUrl } from "./support/test-database.js";

const UUID_V7 = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

let pool: pg.Pool;
let app: FastifyInstance;

beforeAll(async () => {
  pool = createPool(testDatabaseUrl());
  app = createApp(new PostgresPalindromeRepository(pool), {
    allowedOrigins: ["http://localhost:3000"],
    allowedHosts: ["localhost"],
  });
  await app.ready();
});

afterAll(async () => {
  await app.close();
  await pool.end();
});

beforeEach(async () => {
  await resetDatabase(pool);
});

function save(body: unknown) {
  return app.inject({ method: "POST", url: "/palindromes", payload: body as object });
}

function list(query = "") {
  return app.inject({ method: "GET", url: `/palindromes${query}` });
}

async function rowCount(): Promise<number> {
  const result = await pool.query<{ count: string }>("SELECT count(*) FROM palindromes");
  return Number(result.rows[0].count);
}

describe("POST /palindromes", () => {
  it("saves a palindrome and returns only the public fields", async () => {
    const response = await save({ word: "level" });

    expect(response.statusCode).toBe(201);
    const body = response.json<PublicPalindrome>();
    expect(Object.keys(body).sort()).toEqual(["createdAt", "id", "word"]);
    expect(body.word).toBe("level");
    expect(new Date(body.createdAt).toISOString()).toBe(body.createdAt);
  });

  it("returns an id that Postgres generated as a UUIDv7", async () => {
    const body = (await save({ word: "level" })).json<PublicPalindrome>();

    expect(body.id).toMatch(UUID_V7);
    const stored = await pool.query<{ version: number; word: string }>(
      "SELECT uuid_extract_version(id) AS version, word FROM palindromes WHERE id = $1",
      [body.id],
    );
    expect(stored.rows).toEqual([{ version: 7, word: "level" }]);
  });

  it("generates ids in Postgres through a uuidv7() column default", async () => {
    const result = await pool.query<{ definition: string }>(
      `SELECT pg_get_expr(d.adbin, d.adrelid) AS definition
         FROM pg_attrdef d
         JOIN pg_attribute a ON a.attrelid = d.adrelid AND a.attnum = d.adnum
        WHERE d.adrelid = 'palindromes'::regclass AND a.attname = 'id'`,
    );

    expect(result.rows).toEqual([{ definition: "uuidv7()" }]);
  });

  it("rejects an exact duplicate with 409", async () => {
    await save({ word: "level" });

    const response = await save({ word: "level" });

    expect(response.statusCode).toBe(409);
    expect(response.json()).toEqual({ error: "Palindrome has already been saved." });
    expect(await rowCount()).toBe(1);
  });

  it("rejects a duplicate that differs only in case with 409", async () => {
    await save({ word: "level" });

    const response = await save({ word: "LEVEL" });

    expect(response.statusCode).toBe(409);
    expect(await rowCount()).toBe(1);
  });

  it.each([
    { name: "missing word", body: {}, error: "Request body must include a word." },
    { name: "empty word", body: { word: "" }, error: "Word must not be empty." },
    { name: "whitespace-only word", body: { word: "   " }, error: "Word must not be empty." },
    { name: "non-palindrome", body: { word: "hello" }, error: "Word must be a palindrome." },
  ])("rejects a $name with 400 and saves nothing", async ({ body, error }) => {
    const response = await save(body);

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({ error });
    expect(await rowCount()).toBe(0);
  });
});

describe("POST /palindromes: normalization (README: ignore case, whitespace, and special characters)", () => {
  it.each([
    "Race car!",
    "A man, a plan, a canal: Panama",
    "Was it a car or a cat I saw?",
    "Dábale arroz a la zorra el abad",
  ])("accepts the palindromic phrase %j", async (word) => {
    const response = await save({ word });

    expect(response.statusCode).toBe(201);
    expect(response.json<PublicPalindrome>().word).toBe(word);
  });

  it.each(["!!!", "?!?", "😀"])("rejects %j, which has no letters or digits", async (word) => {
    const response = await save({ word });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({ error: "Word must contain at least one letter or digit." });
    expect(await rowCount()).toBe(0);
  });

  it.each([
    ["a b a", "aba"],
    ["Race car!", "racecar"],
    ["\u00e9y\u00e9", "e\u0301ye\u0301"],
    ["level", "Le-Vel"],
  ])("treats %j and %j as the same palindrome", async (first, second) => {
    expect((await save({ word: first })).statusCode).toBe(201);

    const duplicate = await save({ word: second });

    expect(duplicate.statusCode).toBe(409);
    expect(await rowCount()).toBe(1);
  });
});

describe("GET /palindromes", () => {
  it("defaults to page 1 with 10 items per page", async () => {
    const response = await list();

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ items: [], page: 1, pageSize: 10, total: 0 });
  });

  it("returns newest first, paginated, with the total across pages", async () => {
    for (const word of ["level", "radar", "civic"]) {
      await save({ word });
    }

    const first = (await list("?page=1&pageSize=2")).json<PalindromePage>();
    const second = (await list("?page=2&pageSize=2")).json<PalindromePage>();

    expect(first.items.map((item) => item.word)).toEqual(["civic", "radar"]);
    expect(second.items.map((item) => item.word)).toEqual(["level"]);
    expect([first.total, second.total]).toEqual([3, 3]);
    expect([second.page, second.pageSize]).toEqual([2, 2]);
  });

  it("returns an empty page with the real total past the last page", async () => {
    await save({ word: "level" });

    const page = (await list("?page=5&pageSize=2")).json<PalindromePage>();

    expect(page).toEqual({ items: [], page: 5, pageSize: 2, total: 1 });
  });
});

describe("initializeDatabase", () => {
  it("seeds the default palindromes exactly once, however often it runs", async () => {
    await initializeDatabase(pool);
    await initializeDatabase(pool);

    const rows = await pool.query<{ word: string }>("SELECT word FROM palindromes ORDER BY word");
    expect(rows.rows.map((row) => row.word)).toEqual(["Kayak", "Racecar"]);
  });
});

function longPalindrome(length: number): string {
  const half = Array.from({ length: Math.floor(length / 2) }, (_, i) =>
    String.fromCharCode(97 + ((i * 7) % 26)),
  ).join("");
  const middle = length % 2 === 1 ? "z" : "";
  return half + middle + [...half].reverse().join("");
}

describe("API boundary: request bodies", () => {
  it.each([
    { name: "a number", body: { word: 12321 }, error: "Word must be a string." },
    { name: "a boolean", body: { word: true }, error: "Word must be a string." },
    { name: "null", body: { word: null }, error: "Word must be a string." },
    { name: "an array", body: { word: ["level"] }, error: "Word must be a string." },
    {
      name: "a 501-character word",
      body: { word: longPalindrome(501) },
      error: "Word must be at most 500 characters.",
    },
    {
      name: "a word with a NUL byte",
      body: { word: "x\u0000x" },
      error: "Word must not contain control characters.",
    },
    {
      name: "a word with a tab",
      body: { word: "a\tb\ta" },
      error: "Word must not contain control characters.",
    },
    {
      name: "a word with lone surrogates",
      body: { word: "\ud83dk7k\ud83d" },
      error: "Word must be valid Unicode text.",
    },
    {
      name: "a word that grows past 500 characters when normalized",
      body: { word: "ﷺ".repeat(40) },
      error: "Word must be at most 500 characters once normalized.",
    },
  ])("rejects $name with an accurate 400 and saves nothing", async ({ body, error }) => {
    const response = await save(body);

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({ error });
    expect(await rowCount()).toBe(0);
  });

  it("accepts a 500-character palindrome", async () => {
    const response = await save({ word: longPalindrome(500) });

    expect(response.statusCode).toBe(201);
  });

  it("rejects malformed JSON with the error shape", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/palindromes",
      headers: { "content-type": "application/json" },
      payload: "nope",
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({ error: "Request body must be valid JSON." });
  });

  it("rejects a non-JSON content type with 415 and the error shape", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/palindromes",
      headers: { "content-type": "text/plain" },
      payload: "level",
    });

    expect(response.statusCode).toBe(415);
    expect(response.json()).toEqual({ error: "Content-Type must be application/json." });
  });

  it("rejects an oversized body with 413 and the error shape", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/palindromes",
      headers: { "content-type": "application/json" },
      payload: JSON.stringify({ word: "a".repeat(20_000) }),
    });

    expect(response.statusCode).toBe(413);
    expect(response.json()).toEqual({ error: "Request body is too large." });
  });

  it("answers unknown routes with 404 and the error shape", async () => {
    const response = await app.inject({ method: "GET", url: "/nope" });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toEqual({ error: "Not found." });
  });
});

describe("API boundary: pagination", () => {
  it.each(["0", "-1", "1.5", "2abc", "abc", "", "1e2", "99999999999999999999", "1000001"])(
    "rejects page=%j with 400",
    async (value) => {
      const response = await list(`?page=${encodeURIComponent(value)}`);

      expect(response.statusCode).toBe(400);
      expect(response.json()).toEqual({ error: "page must be an integer from 1 to 1000000." });
    },
  );

  it.each(["0", "51", "1e2", "abc", "5.5"])("rejects pageSize=%j with 400", async (value) => {
    const response = await list(`?pageSize=${encodeURIComponent(value)}`);

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({ error: "pageSize must be an integer from 1 to 50." });
  });

  it("accepts the documented bounds and leading zeros", async () => {
    for (const query of ["?page=1000000", "?pageSize=50", "?page=01&pageSize=1"]) {
      expect((await list(query)).statusCode).toBe(200);
    }
  });
});

describe("GET /palindromes: deterministic order", () => {
  it("pages through rows with identical created_at exactly once each, newest id first", async () => {
    const words = Array.from({ length: 20 }, (_, i) => `tie${String(i).padStart(2, "0")}eit`);
    await pool.query("BEGIN");
    for (const word of words) {
      await pool.query("INSERT INTO palindromes (word, normalized_word) VALUES ($1, $2)", [
        word,
        word,
      ]);
    }
    await pool.query("COMMIT");
    const expected = (
      await pool.query<{ id: string }>("SELECT id FROM palindromes ORDER BY id DESC")
    ).rows.map((row) => row.id);
    const distinctTimestamps = await pool.query<{ count: string }>(
      "SELECT count(DISTINCT created_at) FROM palindromes",
    );
    expect(distinctTimestamps.rows[0].count).toBe("1");

    for (const pageSize of [1, 3, 7]) {
      const seen: string[] = [];
      for (let page = 1; seen.length < words.length; page += 1) {
        const body = (await list(`?page=${page}&pageSize=${pageSize}`)).json<PalindromePage>();
        seen.push(...body.items.map((item) => item.id));
        if (body.items.length === 0) {
          break;
        }
      }
      expect(seen).toEqual(expected);
    }
  });
});

describe("API boundary: review findings", () => {
  it.each([null, [], "level", 42])("rejects the non-object JSON body %j with 400", async (body) => {
    const response = await app.inject({
      method: "POST",
      url: "/palindromes",
      headers: { "content-type": "application/json" },
      payload: JSON.stringify(body),
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({ error: "Request body must include a word." });
  });

  it.each(["a\u007fa", "b\u0085b"])("rejects the control character in %j", async (word) => {
    const response = await save({ word });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({ error: "Word must not contain control characters." });
  });

  it.each(["stressed‮desserts", "a⁦b⁩a", "a‏a"])(
    "rejects the bidirectional control character in %j, which can make the list display a different word",
    async (word) => {
      const response = await save({ word });

      expect(response.statusCode).toBe(400);
      expect(response.json()).toEqual({
        error: "Word must not contain bidirectional control characters.",
      });
      expect(await rowCount()).toBe(0);
    },
  );

  it("rejects bytes that are not valid UTF-8 instead of saving a replacement character", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/palindromes",
      headers: { "content-type": "application/json" },
      payload: Buffer.from('{"word":"a\xffa"}', "latin1"),
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({ error: "Request body must be UTF-8 encoded JSON." });
    expect(await rowCount()).toBe(0);
  });

  it("rejects a JSON body declared in another charset", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/palindromes",
      headers: { "content-type": "application/json; charset=utf-16" },
      payload: JSON.stringify({ word: "level" }),
    });

    expect(response.statusCode).toBe(415);
    expect(response.json()).toEqual({ error: "Request body must be UTF-8 encoded JSON." });
  });

  it("stores the word with surrounding whitespace trimmed", async () => {
    const response = await save({ word: "  noon  " });

    expect(response.json<PublicPalindrome>().word).toBe("noon");
  });

  it("counts length in characters, not UTF-16 units", async () => {
    const word = "\u{20000}".repeat(500);
    expect(word.length).toBe(1000);

    const response = await save({ word });

    expect(response.statusCode).toBe(201);
  });

  it("answers a malformed URL with 400 and the error shape, without echoing internals", async () => {
    const response = await app.inject({ method: "GET", url: "/palindromes/%" });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({ error: "Bad request." });
  });
});

describe("API boundary: errors raised before a request is parsed", () => {
  let listening: FastifyInstance;
  let port: number;

  beforeAll(async () => {
    listening = createApp(new PostgresPalindromeRepository(pool), {
      allowedOrigins: ["http://localhost:3000"],
      allowedHosts: ["localhost"],
    });
    const address = await listening.listen({ port: 0, host: "127.0.0.1" });
    port = Number(new URL(address).port);
  });

  afterAll(async () => {
    await listening.close();
  });

  function rawRequest(request: string): Promise<{ status: number; body: string }> {
    return new Promise((resolve, reject) => {
      const socket = net.connect(port, "127.0.0.1", () => socket.end(request));
      let data = "";
      socket.on("data", (chunk) => (data += chunk.toString()));
      socket.on("error", reject);
      socket.on("close", () => {
        const [head, body = ""] = data.split("\r\n\r\n");
        resolve({ status: Number(head.split(" ")[1]), body });
      });
    });
  }

  it("answers an oversized header block with the error shape", async () => {
    const response = await rawRequest(
      `GET /health HTTP/1.1\r\nHost: localhost\r\nX-Big: ${"a".repeat(20_000)}\r\n\r\n`,
    );

    expect(response.status).toBe(431);
    expect(JSON.parse(response.body)).toEqual({ error: "Request header fields too large." });
  });

  it("answers an unparseable request with the error shape", async () => {
    const response = await rawRequest("FOO /health HTTP/1.1\r\nHost: localhost\r\n\r\n");

    expect(response.status).toBe(400);
    expect(JSON.parse(response.body)).toEqual({ error: "Bad request." });
  });
});

describe("GET /palindromes: created_at decides the order", () => {
  it("lists by created_at even when ids sort the other way (overlapping transactions)", async () => {
    await pool.query(
      `INSERT INTO palindromes (word, normalized_word, created_at)
       VALUES ('first', 'first', '2026-01-02T00:00:00Z')`,
    );
    await pool.query(
      `INSERT INTO palindromes (word, normalized_word, created_at)
       VALUES ('second', 'second', '2026-01-01T00:00:00Z')`,
    );

    const body = (await list()).json<PalindromePage>();

    expect(body.items.map((item) => item.word)).toEqual(["first", "second"]);
  });
});
