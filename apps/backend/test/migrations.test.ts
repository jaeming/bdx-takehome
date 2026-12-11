import pg from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createPool, initializeDatabase, NORMALIZATION_FINGERPRINT } from "../src/db.js";
import { resetDatabase, testDatabaseUrl } from "./support/test-database.js";

let pool: pg.Pool;

beforeAll(async () => {
  pool = createPool(testDatabaseUrl());
  await initializeDatabase(pool);
});

afterAll(async () => {
  await initializeDatabase(pool);
  await pool.end();
});

beforeEach(async () => {
  await resetDatabase(pool);
  await pool.query("DELETE FROM app_settings WHERE key = 'normalization_fingerprint'");
});

async function insertLegacyRow(word: string, storedKey: string, createdAt: string): Promise<void> {
  await pool.query(
    "INSERT INTO palindromes (word, normalized_word, created_at) VALUES ($1, $2, $3)",
    [word, storedKey, createdAt],
  );
}

async function rows(): Promise<{ word: string; normalized_word: string }[]> {
  const result = await pool.query<{ word: string; normalized_word: string }>(
    "SELECT word, normalized_word FROM palindromes ORDER BY created_at, id",
  );
  return result.rows;
}

async function storedFingerprint(): Promise<string | undefined> {
  const result = await pool.query<{ value: string }>(
    "SELECT value FROM app_settings WHERE key = 'normalization_fingerprint'",
  );
  return result.rows[0]?.value;
}

describe("re-keying stored palindromes", () => {
  it("re-keys rows, keeps the oldest of each duplicate, and drops only rows with no letters or digits", async () => {
    await insertLegacyRow("Kayak", "kayak", "2026-01-01T00:00:00Z");
    await insertLegacyRow("a b a", "a b a", "2026-01-02T00:00:00Z");
    await insertLegacyRow("aba", "aba", "2026-01-03T00:00:00Z");
    await insertLegacyRow("!!!", "!!!", "2026-01-04T00:00:00Z");
    await insertLegacyRow("𝐀𝐁𝐀", "𝐀𝐁𝐀", "2026-01-05T00:00:00Z");
    await insertLegacyRow("ﬁxﬁ", "ﬁxﬁ", "2026-01-06T00:00:00Z");
    await insertLegacyRow("토마토", "토마토", "2026-01-07T00:00:00Z");

    await initializeDatabase(pool);

    expect(await rows()).toEqual([
      { word: "Kayak", normalized_word: "kayak" },
      { word: "a b a", normalized_word: "aba" },
      { word: "ﬁxﬁ", normalized_word: "fixfi" },
      { word: "토마토", normalized_word: "토마토" },
      { word: "Racecar", normalized_word: "racecar" },
    ]);
  });

  it("logs every removed row with its reason, and every kept row that no longer passes", async () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => undefined);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    await insertLegacyRow("a b a", "a b a", "2026-01-01T00:00:00Z");
    await insertLegacyRow("aba", "aba", "2026-01-02T00:00:00Z");
    await insertLegacyRow("!!!", "!!!", "2026-01-03T00:00:00Z");
    await insertLegacyRow("ﬁxﬁ", "ﬁxﬁ", "2026-01-04T00:00:00Z");

    await initializeDatabase(pool);

    const logged = [...info.mock.calls, ...warn.mock.calls].map((call) => String(call[0]));
    expect(logged).toContainEqual(expect.stringMatching(/removed "aba": duplicate of "a b a"/));
    expect(logged).toContainEqual(expect.stringMatching(/removed "!!!": no letters or digits/));
    expect(logged).toContainEqual(expect.stringMatching(/kept "ﬁxﬁ": not a palindrome/));
    info.mockRestore();
    warn.mockRestore();
  });

  it("records the fingerprint of the rule and Unicode version it used", async () => {
    await initializeDatabase(pool);

    expect(await storedFingerprint()).toBe(NORMALIZATION_FINGERPRINT);
    expect(NORMALIZATION_FINGERPRINT).toContain(process.versions.unicode);
  });

  it("does nothing on startup when the fingerprint already matches", async () => {
    await initializeDatabase(pool);
    await insertLegacyRow("x y x", "x y x", "2026-01-01T00:00:00Z");

    await initializeDatabase(pool);

    expect((await rows()).find((row) => row.word === "x y x")).toEqual({
      word: "x y x",
      normalized_word: "x y x",
    });
  });

  it("re-keys again when the fingerprint changes (new rule or new Unicode version)", async () => {
    await initializeDatabase(pool);
    await insertLegacyRow("x y x", "x y x", "2026-01-01T00:00:00Z");
    await pool.query(
      "UPDATE app_settings SET value = 'rule-1/unicode-16.0' WHERE key = 'normalization_fingerprint'",
    );

    await initializeDatabase(pool);

    expect((await rows()).find((row) => row.word === "x y x")).toEqual({
      word: "x y x",
      normalized_word: "xyx",
    });
    expect(await storedFingerprint()).toBe(NORMALIZATION_FINGERPRINT);
  });
});

describe("concurrent startup", () => {
  const databaseName = "palindrome_concurrency_test";
  const adminUrl = new URL(testDatabaseUrl());
  adminUrl.pathname = "/postgres";
  const freshUrl = new URL(testDatabaseUrl());
  freshUrl.pathname = `/${databaseName}`;

  async function admin(sql: string): Promise<void> {
    const client = new pg.Client({ connectionString: adminUrl.toString() });
    await client.connect();
    try {
      await client.query(sql);
    } finally {
      await client.end();
    }
  }

  it("lets four processes initialize the same fresh database at once", async () => {
    await admin(`DROP DATABASE IF EXISTS ${databaseName}`);
    await admin(`CREATE DATABASE ${databaseName}`);
    const pools = Array.from({ length: 4 }, () => createPool(freshUrl.toString()));

    try {
      const results = await Promise.allSettled(pools.map((each) => initializeDatabase(each)));
      expect(results.map((result) => result.status)).toEqual([
        "fulfilled",
        "fulfilled",
        "fulfilled",
        "fulfilled",
      ]);
      const seeded = await pools[0].query<{ count: string }>("SELECT count(*) FROM palindromes");
      expect(seeded.rows[0].count).toBe("2");
    } finally {
      await Promise.all(pools.map((each) => each.end()));
      await admin(`DROP DATABASE IF EXISTS ${databaseName}`);
    }
  });
});
