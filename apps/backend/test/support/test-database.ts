import pg from "pg";

const DEFAULT_TEST_DATABASE_URL =
  "postgres://palindrome:palindrome@localhost:55432/palindrome_test";

export function testDatabaseUrl(): string {
  const url = process.env.TEST_DATABASE_URL ?? DEFAULT_TEST_DATABASE_URL;
  const name = databaseName(url);

  if (!name.endsWith("_test")) {
    throw new Error(
      `Refusing to use database "${name}" for tests: the test database name must end in "_test".`,
    );
  }

  return url;
}

export async function ensureTestDatabase(): Promise<void> {
  const url = new URL(testDatabaseUrl());
  const name = databaseName(url.toString());
  url.pathname = "/postgres";

  const admin = new pg.Client({ connectionString: url.toString() });
  await admin.connect();

  try {
    const existing = await admin.query("SELECT 1 FROM pg_database WHERE datname = $1", [name]);
    if (existing.rowCount === 0) {
      await admin.query(`CREATE DATABASE ${admin.escapeIdentifier(name)}`);
    }
  } finally {
    await admin.end();
  }
}

export async function resetDatabase(pool: pg.Pool): Promise<void> {
  await pool.query("TRUNCATE palindromes");
}

function databaseName(url: string): string {
  return decodeURIComponent(new URL(url).pathname.replace(/^\//, ""));
}
