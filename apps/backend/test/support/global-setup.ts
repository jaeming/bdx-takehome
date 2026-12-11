import { createPool, initializeDatabase } from "../../src/db.js";
import { ensureTestDatabase, testDatabaseUrl } from "./test-database.js";

export default async function setup(): Promise<void> {
  await ensureTestDatabase();

  const pool = createPool(testDatabaseUrl());
  try {
    await initializeDatabase(pool);
  } finally {
    await pool.end();
  }
}
