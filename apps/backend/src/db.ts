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
const INITIALIZATION_LOCK_KEY = 20261212;
const NORMALIZATION_RULE_VERSION = 2;

export const NORMALIZATION_FINGERPRINT = `rule-${NORMALIZATION_RULE_VERSION}/unicode-${process.versions.unicode}`;

export function createPool(connectionString = process.env.DATABASE_URL): pg.Pool {
  if (!connectionString) {
    throw new Error("DATABASE_URL is required.");
  }

  const pool = new Pool({
    connectionString,
    connectionTimeoutMillis: 2_000,
    query_timeout: 3_000,
    statement_timeout: 3_000,
  });
  pool.on("error", (error) => {
    console.error("Postgres connection error (the pool will reconnect):", error);
  });
  return pool;
}

export async function initializeDatabase(pool: pg.Pool): Promise<void> {
  const client = new pg.Client({ connectionString: pool.options.connectionString });
  await client.connect();

  try {
    await client.query("SELECT pg_advisory_lock($1)", [INITIALIZATION_LOCK_KEY]);
    try {
      await createSchema(client);
      await rekeyIfRuleChanged(client);
      await seedDefaultPalindromes(client);
    } finally {
      await client.query("SELECT pg_advisory_unlock($1)", [INITIALIZATION_LOCK_KEY]);
    }
  } finally {
    await client.end();
  }
}

async function createSchema(client: pg.Client): Promise<void> {
  await client.query(`
    CREATE TABLE IF NOT EXISTS palindromes (
      id uuid PRIMARY KEY DEFAULT uuidv7(),
      word text NOT NULL,
      normalized_word text NOT NULL UNIQUE,
      created_at timestamptz NOT NULL DEFAULT now()
    );
  `);

  await client.query(`
    ALTER TABLE palindromes
      ALTER COLUMN id SET DEFAULT uuidv7();
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS app_settings (
      key text PRIMARY KEY,
      value text NOT NULL
    );
  `);

  await client.query("DROP TABLE IF EXISTS schema_migrations");
}

async function rekeyIfRuleChanged(client: pg.Client): Promise<void> {
  await client.query("BEGIN");

  try {
    const stored = await client.query<{ value: string }>(
      "SELECT value FROM app_settings WHERE key = 'normalization_fingerprint'",
    );

    if (stored.rows[0]?.value !== NORMALIZATION_FINGERPRINT) {
      await rekeyPalindromes(client, stored.rows[0]?.value);
      await client.query(
        `INSERT INTO app_settings (key, value) VALUES ('normalization_fingerprint', $1)
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
        [NORMALIZATION_FINGERPRINT],
      );
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
}

async function rekeyPalindromes(client: pg.Client, previous: string | undefined): Promise<void> {
  await client.query("LOCK TABLE palindromes IN SHARE ROW EXCLUSIVE MODE");
  const existing = await client.query<{ id: string; word: string }>(
    "SELECT id, word FROM palindromes ORDER BY created_at, id",
  );

  const kept = new Map<string, { id: string; word: string }>();
  const removed: { id: string; word: string; reason: string }[] = [];
  const noLongerPalindromes: string[] = [];

  for (const row of existing.rows) {
    const key = normalizePalindrome(row.word);
    const earlier = kept.get(key);
    if (key.length === 0) {
      removed.push({ ...row, reason: "no letters or digits" });
    } else if (earlier) {
      removed.push({ ...row, reason: `duplicate of "${earlier.word}"` });
    } else {
      kept.set(key, row);
      if (!isPalindrome(row.word)) {
        noLongerPalindromes.push(row.word);
      }
    }
  }

  const keptIds = [...kept.values()].map((row) => row.id);
  await client.query("DELETE FROM palindromes WHERE id = ANY($1::uuid[])", [
    removed.map((row) => row.id),
  ]);
  await client.query(
    "UPDATE palindromes SET normalized_word = id::text WHERE id = ANY($1::uuid[])",
    [keptIds],
  );
  for (const [key, row] of kept) {
    await client.query("UPDATE palindromes SET normalized_word = $1 WHERE id = $2", [key, row.id]);
  }

  console.info(
    `Re-keyed ${kept.size} palindromes for ${NORMALIZATION_FINGERPRINT} (was ${previous ?? "unrecorded"}); removed ${removed.length}.`,
  );
  for (const row of removed) {
    console.info(`  removed "${row.word}": ${row.reason}`);
  }
  for (const word of noLongerPalindromes) {
    console.warn(`  kept "${word}": not a palindrome under the current rule`);
  }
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

async function seedDefaultPalindromes(client: pg.Client): Promise<void> {
  for (const word of DEFAULT_PALINDROMES) {
    await client.query(
      `
        INSERT INTO palindromes (word, normalized_word)
        VALUES ($1, $2)
        ON CONFLICT (normalized_word) DO NOTHING
      `,
      [word, normalizePalindrome(word)],
    );
  }
}
