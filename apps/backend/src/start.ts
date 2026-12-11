import type { FastifyInstance } from "fastify";
import type { AppConfig } from "./config.js";
import { createPool, initializeDatabase, PostgresPalindromeRepository } from "./db.js";
import { createApp } from "./server.js";

export interface RunningServer {
  app: FastifyInstance;
  close(): Promise<void>;
}

export async function startServer(config: AppConfig): Promise<RunningServer> {
  const pool = createPool(config.databaseUrl);

  try {
    await initializeDatabase(pool);
  } catch (error) {
    await pool.end();
    throw error;
  }

  const app = createApp(new PostgresPalindromeRepository(pool), {
    allowedOrigins: config.allowedOrigins,
    allowedHosts: config.allowedHosts,
  });

  await app.listen({ port: config.port, host: config.host });

  return {
    app,
    async close() {
      await app.close();
      await pool.end();
    },
  };
}
