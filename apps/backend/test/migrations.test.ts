import type pg from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createPool, initializeDatabase } from "../src/db.js";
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
  await pool.query("DELETE FROM schema_migrations");
});

async function insertLegacyRow(word: string, legacyKey: string, createdAt: string): Promise<void> {
  await pool.query(
    "INSERT INTO palindromes (word, normalized_word, created_at) VALUES ($1, $2, $3)",
    [word, legacyKey, createdAt],
  );
}

async function rows(): Promise<{ word: string; normalized_word: string }[]> {
  const result = await pool.query<{ word: string; normalized_word: string }>(
    "SELECT word, normalized_word FROM palindromes ORDER BY created_at, id",
  );
  return result.rows;
}

describe("normalization migration", () => {
  it("re-keys legacy rows, keeps the oldest of each duplicate, and drops rows with no letters or digits", async () => {
    await insertLegacyRow("Kayak", "kayak", "2026-01-01T00:00:00Z");
    await insertLegacyRow("a b a", "a b a", "2026-01-02T00:00:00Z");
    await insertLegacyRow("aba", "aba", "2026-01-03T00:00:00Z");
    await insertLegacyRow("!!!", "!!!", "2026-01-04T00:00:00Z");
    await insertLegacyRow("Level", "level", "2026-01-05T00:00:00Z");
    await insertLegacyRow("le vel!", "le vel!", "2026-01-06T00:00:00Z");

    await initializeDatabase(pool);

    expect(await rows()).toEqual([
      { word: "Kayak", normalized_word: "kayak" },
      { word: "a b a", normalized_word: "aba" },
      { word: "Level", normalized_word: "level" },
      { word: "Racecar", normalized_word: "racecar" },
    ]);
  });

  it("runs once: a second startup leaves the data alone", async () => {
    await initializeDatabase(pool);
    await insertLegacyRow("x y x", "x y x", "2026-01-01T00:00:00Z");

    await initializeDatabase(pool);

    const legacy = (await rows()).find((row) => row.word === "x y x");
    expect(legacy).toEqual({ word: "x y x", normalized_word: "x y x" });
  });

  it("records the migration as applied", async () => {
    await initializeDatabase(pool);

    const applied = await pool.query<{ version: number }>(
      "SELECT version FROM schema_migrations ORDER BY version",
    );
    expect(applied.rows).toEqual([{ version: 1 }]);
  });
});
