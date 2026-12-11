import { describe, expect, it } from "vitest";
import { loadConfig } from "../src/config.js";

const DATABASE_URL = "postgres://palindrome:palindrome@localhost:55432/palindrome";

describe("loadConfig", () => {
  it("defaults to loopback-only binding and the local frontend origins", () => {
    expect(loadConfig({ DATABASE_URL })).toEqual({
      port: 3001,
      host: "localhost",
      databaseUrl: DATABASE_URL,
      allowedOrigins: ["http://localhost:3000", "http://127.0.0.1:3000"],
    });
  });

  it("reads a comma-separated origin allowlist, ignoring blanks and spacing", () => {
    const config = loadConfig({
      DATABASE_URL,
      CORS_ORIGIN: " http://localhost:3100 ,, https://app.example ",
    });

    expect(config.allowedOrigins).toEqual(["http://localhost:3100", "https://app.example"]);
  });

  it("reads host and port overrides", () => {
    const config = loadConfig({ DATABASE_URL, HOST: "0.0.0.0", PORT: "3101" });

    expect([config.host, config.port]).toEqual(["0.0.0.0", 3101]);
  });

  it.each(["abc", "0", "65536", "30.5", ""])("rejects PORT=%j", (port) => {
    expect(() => loadConfig({ DATABASE_URL, PORT: port })).toThrow(/PORT/);
  });

  it("requires DATABASE_URL", () => {
    expect(() => loadConfig({})).toThrow(/DATABASE_URL/);
  });

  it("rejects an origin allowlist that is empty after trimming", () => {
    expect(() => loadConfig({ DATABASE_URL, CORS_ORIGIN: " , " })).toThrow(/CORS_ORIGIN/);
  });
});
