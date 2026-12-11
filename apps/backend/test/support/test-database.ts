import pg from "pg";
import { parse } from "pg-connection-string";

const DEFAULT_TEST_DATABASE_URL =
  "postgres://palindrome:palindrome@localhost:55432/palindrome_test";
const DATABASE_DOES_NOT_EXIST = "3D000";
const TEST_RUN_LOCK_KEY = 20261211;

export function testDatabaseUrl(): string {
  return assertTestDatabase(process.env.TEST_DATABASE_URL ?? DEFAULT_TEST_DATABASE_URL);
}

export function assertTestDatabase(url: string): string {
  const name = parse(url).database ?? "";

  if (!name.endsWith("_test")) {
    throw new Error(
      `Refusing to use database "${name}" for tests: the test database name must end in "_test".`,
    );
  }

  return url;
}

export async function ensureTestDatabase(url: string): Promise<void> {
  const target = new pg.Client({ connectionString: assertTestDatabase(url) });

  try {
    await target.connect();
    return;
  } catch (error) {
    if (!isMissingDatabase(error)) {
      throw error;
    }
  } finally {
    await target.end().catch(() => undefined);
  }

  const adminUrl = new URL(url);
  adminUrl.pathname = "/postgres";
  const admin = new pg.Client({ connectionString: adminUrl.toString() });
  await admin.connect();

  try {
    const name = parse(url).database ?? "";
    await admin.query(`CREATE DATABASE ${admin.escapeIdentifier(name)}`).catch((error: unknown) => {
      if (!isDuplicateDatabase(error)) {
        throw error;
      }
    });
  } finally {
    await admin.end();
  }
}

export async function lockTestRun(
  url: string,
  { key = TEST_RUN_LOCK_KEY, timeoutMs = 60_000, pollMs = 250 } = {},
): Promise<() => Promise<void>> {
  const client = new pg.Client({ connectionString: assertTestDatabase(url) });
  await client.connect();

  const deadline = Date.now() + timeoutMs;
  let announced = false;

  while (!(await tryLock(client, key))) {
    const holder = await lockHolder(client, key);
    if (Date.now() >= deadline) {
      await client.end();
      throw new Error(
        `Another test run (Postgres backend pid ${holder}) has held the test database lock for over ${timeoutMs / 1000}s. ` +
          `If no other run is active, end it with: SELECT pg_terminate_backend(${holder});`,
      );
    }
    if (!announced) {
      console.warn(`Waiting for another test run (Postgres backend pid ${holder}) to finish…`);
      announced = true;
    }
    await new Promise((resolve) => setTimeout(resolve, pollMs));
  }

  return async () => {
    await client.query("SELECT pg_advisory_unlock($1)", [key]);
    await client.end();
  };
}

export async function resetDatabase(pool: pg.Pool): Promise<void> {
  await pool.query("TRUNCATE palindromes");
}

async function tryLock(client: pg.Client, key: number): Promise<boolean> {
  const result = await client.query<{ locked: boolean }>(
    "SELECT pg_try_advisory_lock($1) AS locked",
    [key],
  );
  return result.rows[0].locked;
}

async function lockHolder(client: pg.Client, key: number): Promise<string> {
  const result = await client.query<{ pid: number }>(
    "SELECT pid FROM pg_locks WHERE locktype = 'advisory' AND objid = $1 AND granted",
    [key],
  );
  return result.rows.map((row) => String(row.pid)).join(", ") || "unknown";
}

function isMissingDatabase(error: unknown): boolean {
  return hasCode(error, DATABASE_DOES_NOT_EXIST);
}

function isDuplicateDatabase(error: unknown): boolean {
  return hasCode(error, "42P04");
}

function hasCode(error: unknown, code: string): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === code;
}
