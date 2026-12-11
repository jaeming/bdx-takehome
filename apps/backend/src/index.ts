import "dotenv/config";
import { loadConfig } from "./config.js";
import { createPool, initializeDatabase, PostgresPalindromeRepository } from "./db.js";
import { createApp } from "./server.js";

const config = loadConfig(process.env);
const pool = createPool(config.databaseUrl);

await initializeDatabase(pool);

const app = createApp(new PostgresPalindromeRepository(pool), {
  allowedOrigins: config.allowedOrigins,
});

await app.listen({ port: config.port, host: config.host });
console.log(`Palindrome API listening on http://${config.host}:${config.port}`);

process.on("SIGINT", () => {
  void shutdown();
});

process.on("SIGTERM", () => {
  void shutdown();
});

async function shutdown(): Promise<void> {
  await app.close();
  await pool.end();
  process.exit(0);
}
