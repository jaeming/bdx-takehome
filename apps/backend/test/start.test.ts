import { afterEach, describe, expect, it } from "vitest";
import { loadConfig } from "../src/config.js";
import { startServer, type RunningServer } from "../src/start.js";
import { testDatabaseUrl } from "./support/test-database.js";

let server: RunningServer | undefined;

afterEach(async () => {
  await server?.close();
  server = undefined;
});

describe("startServer", () => {
  it("listens on loopback addresses only with the default configuration", async () => {
    const defaults = loadConfig({ DATABASE_URL: testDatabaseUrl() });
    server = await startServer({ ...defaults, port: 0 });

    const addresses = server.app
      .addresses()
      .map((address) => (typeof address === "string" ? address : address.address));

    expect(addresses.length).toBeGreaterThan(0);
    for (const address of addresses) {
      expect(["127.0.0.1", "::1"]).toContain(address);
    }
  });
});
