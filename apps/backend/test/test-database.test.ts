import { afterEach, describe, expect, it } from "vitest";
import { createPool } from "../src/db.js";
import { assertTestDatabase, lockTestRun, testDatabaseUrl } from "./support/test-database.js";

describe("assertTestDatabase", () => {
  it.each([
    "postgres://palindrome:palindrome@localhost:55432/palindrome",
    "postgres://palindrome:palindrome@localhost:55432/",
    "socket:/var/run/postgresql/x_test?db=palindrome",
    "postgres://palindrome:palindrome@localhost:55432/palindrome?options=-c%20search_path%3Dx_test",
  ])("refuses %s, whose database is not a _test database", (url) => {
    expect(() => assertTestDatabase(url)).toThrow(/must end in "_test"/);
  });

  it("accepts a database whose name ends in _test", () => {
    const url = "postgres://palindrome:palindrome@localhost:55432/palindrome_test";

    expect(assertTestDatabase(url)).toBe(url);
  });
});

describe("testDatabaseUrl", () => {
  const original = process.env.TEST_DATABASE_URL;

  afterEach(() => {
    if (original === undefined) {
      delete process.env.TEST_DATABASE_URL;
    } else {
      process.env.TEST_DATABASE_URL = original;
    }
  });

  it("refuses a TEST_DATABASE_URL whose database is not a _test database", () => {
    process.env.TEST_DATABASE_URL = "postgres://palindrome:palindrome@localhost:55432/palindrome";

    expect(() => testDatabaseUrl()).toThrow(/must end in "_test"/);
  });
});

describe("test process environment", () => {
  it("points DATABASE_URL at the test database, so an unguarded createPool() cannot reach dev data", async () => {
    const pool = createPool();
    try {
      const result = await pool.query<{ name: string }>("SELECT current_database() AS name");
      expect(result.rows[0].name).toMatch(/_test$/);
    } finally {
      await pool.end();
    }
  });
});

describe("lockTestRun", () => {
  const key = 4242;

  it("makes a second run wait, then fail with the holder's pid instead of hanging", async () => {
    const release = await lockTestRun(testDatabaseUrl(), { key });
    try {
      await expect(
        lockTestRun(testDatabaseUrl(), { key, timeoutMs: 300, pollMs: 50 }),
      ).rejects.toThrow(/held the test database lock .*pg_terminate_backend\(\d+\)/);
    } finally {
      await release();
    }

    const releaseAgain = await lockTestRun(testDatabaseUrl(), { key, timeoutMs: 300 });
    await releaseAgain();
  });
});
