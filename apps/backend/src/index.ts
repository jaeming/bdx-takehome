import "dotenv/config";
import { loadConfig } from "./config.js";
import { startServer } from "./start.js";

const config = loadConfig(process.env);
const server = await startServer(config);
console.log(`Palindrome API listening on http://${config.host}:${config.port}`);

process.on("SIGINT", () => {
  void shutdown();
});

process.on("SIGTERM", () => {
  void shutdown();
});

async function shutdown(): Promise<void> {
  await server.close();
  process.exit(0);
}
