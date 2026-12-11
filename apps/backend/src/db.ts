import pg from "pg";
import {
  isPalindrome,
  normalizePalindrome,
  type CreatePalindromeInput,
  type Palindrome,
  type PalindromeRepository,
} from "./palindromes.js";

const { Pool } = pg;
const DEFAULT_PALINDROMES = ["Kayak", "Racecar"];
const MIGRATION_LOCK_KEY = 20261212;

interface Migration {
  version: number;
  up(client: pg.PoolClient): Promise<void>;
}

const MIGRATIONS: Migration[] = [{ version: 1, up: renormalizePalindromes }];

export function createPool(connectionString = process.env.DATABASE_URL): pg.Pool {
  if (!connectionString) {
    throw new Error("DATABASE_URL is required.");
  }

  const pool = new Pool({ connectionString, connectionTimeoutMillis: 2_000 });
  pool.on("error", (error) => {
    console.error("Postgres connection error (the pool will reconnect):", error);
  });
  return pool;
}

export async function initializeDatabase(pool: pg.Pool): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS palindromes (
      id uuid PRIMARY KEY DEFAULT uuidv7(),
      word text NOT NULL,
      normalized_word text NOT NULL UNIQUE,
      created_at timestamptz NOT NULL DEFAULT now()
    );
  `);

  await pool.query(`
    ALTER TABLE palindromes
      ALTER COLUMN id SET DEFAULT uuidv7();
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version integer PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    );
  `);

  await runMigrations(pool);
  await seedDefaultPalindromes(pool);
}

async function runMigrations(pool: pg.Pool): Promise<void> {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock($1)", [MIGRATION_LOCK_KEY]);

    const applied = await client.query<{ version: number }>(
      "SELECT version FROM schema_migrations",
    );
    const appliedVersions = new Set(applied.rows.map((row) => row.version));

    for (const migration of MIGRATIONS) {
      if (!appliedVersions.has(migration.version)) {
        await migration.up(client);
        await client.query("INSERT INTO schema_migrations (version) VALUES ($1)", [
          migration.version,
        ]);
      }
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function renormalizePalindromes(client: pg.PoolClient): Promise<void> {
  const existing = await client.query<{ id: string; word: string }>(
    "SELECT id, word FROM palindromes ORDER BY created_at, id FOR UPDATE",
  );

  const keptIdByKey = new Map<string, string>();
  const removedIds: string[] = [];

  for (const row of existing.rows) {
    const key = normalizePalindrome(row.word);
    if (!isPalindrome(row.word) || keptIdByKey.has(key)) {
      removedIds.push(row.id);
    } else {
      keptIdByKey.set(key, row.id);
    }
  }

  await client.query("DELETE FROM palindromes WHERE id = ANY($1::uuid[])", [removedIds]);
  await client.query("UPDATE palindromes SET normalized_word = id::text");
  for (const [key, id] of keptIdByKey) {
    await client.query("UPDATE palindromes SET normalized_word = $1 WHERE id = $2", [key, id]);
  }

  console.info(
    `Migration 1 (palindrome normalization): re-keyed ${keptIdByKey.size} rows, removed ${removedIds.length}.`,
  );
}

export class PostgresPalindromeRepository implements PalindromeRepository {
  constructor(private readonly pool: pg.Pool) {}

  async insert(input: CreatePalindromeInput): Promise<Palindrome> {
    const result = await this.pool.query<PalindromeRow>(
      `
        INSERT INTO palindromes (word, normalized_word)
        VALUES ($1, $2)
        RETURNING id, word, normalized_word, created_at
      `,
      [input.word, input.normalizedWord],
    );

    return mapRow(result.rows[0]);
  }

  async ping(): Promise<void> {
    await this.pool.query("SELECT 1");
  }

  async list(limit: number, offset: number): Promise<{ items: Palindrome[]; total: number }> {
    const result = await this.pool.query<PalindromeRow & { total_count: string }>(
      `
        SELECT id, word, normalized_word, created_at, count(*) OVER() AS total_count
        FROM palindromes
        ORDER BY created_at DESC, id DESC
        LIMIT $1 OFFSET $2
      `,
      [limit, offset],
    );

    const items = result.rows.map(mapRow);
    const total = result.rows.length > 0 ? Number(result.rows[0].total_count) : await this.count();

    return { items, total };
  }

  private async count(): Promise<number> {
    const result = await this.pool.query<{ count: string }>("SELECT count(*) FROM palindromes");
    return Number(result.rows[0].count);
  }
}

interface PalindromeRow {
  id: string;
  word: string;
  normalized_word: string;
  created_at: Date;
}

function mapRow(row: PalindromeRow): Palindrome {
  return {
    id: row.id,
    word: row.word,
    normalizedWord: row.normalized_word,
    createdAt: row.created_at.toISOString(),
  };
}

async function seedDefaultPalindromes(pool: pg.Pool): Promise<void> {
  for (const word of DEFAULT_PALINDROMES) {
    await pool.query(
      `
        INSERT INTO palindromes (word, normalized_word)
        VALUES ($1, $2)
        ON CONFLICT (normalized_word) DO NOTHING
      `,
      [word, normalizePalindrome(word)],
    );
  }
}
