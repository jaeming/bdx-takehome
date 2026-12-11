import { createPool, initializeDatabase } from "../../src/db.js";
import { ensureTestDatabase, lockTestRun, testDatabaseUrl } from "./test-database.js";

export default async function setup(): Promise<() => Promise<void>> {
  const url = testDatabaseUrl();
  await ensureTestDatabase(url);
  const unlock = await lockTestRun(url);

  const pool = createPool(url);
  try {
    await initializeDatabase(pool);
  } finally {
    await pool.end();
  }

  return unlock;
}
