import { describe, expect, it } from "vitest";
import { loadConfig } from "../src/config.js";

const DATABASE_URL = "postgres://palindrome:palindrome@localhost:55432/palindrome";

describe("loadConfig", () => {
  it("defaults to loopback-only binding, loopback hosts, and the local frontend origins", () => {
    expect(loadConfig({ DATABASE_URL })).toEqual({
      port: 3001,
      host: "localhost",
      databaseUrl: DATABASE_URL,
      allowedOrigins: ["http://localhost:3000", "http://127.0.0.1:3000"],
      allowedHosts: ["localhost", "127.0.0.1", "[::1]"],
    });
  });

  it("reads a comma-separated origin allowlist, ignoring blanks and spacing", () => {
    const config = loadConfig({
      DATABASE_URL,
      CORS_ORIGIN: " http://localhost:3100 ,, https://app.example ",
    });

    expect(config.allowedOrigins).toEqual(["http://localhost:3100", "https://app.example"]);
  });

  it.each(["*", "null", "http://localhost:3000/", "localhost:3000", "HTTP://LOCALHOST:3000"])(
    "rejects CORS_ORIGIN entry %j, which is not an exact origin",
    (origin) => {
      expect(() => loadConfig({ DATABASE_URL, CORS_ORIGIN: origin })).toThrow(/CORS_ORIGIN/);
    },
  );

  it("rejects an origin allowlist that is empty after trimming", () => {
    expect(() => loadConfig({ DATABASE_URL, CORS_ORIGIN: " , " })).toThrow(/CORS_ORIGIN/);
  });

  it("reads API_HOST and PORT overrides", () => {
    const config = loadConfig({ DATABASE_URL, API_HOST: "0.0.0.0", PORT: "3101" });

    expect([config.host, config.port]).toEqual(["0.0.0.0", 3101]);
  });

  it("ignores the shell's HOST variable, which some shells set to the machine name", () => {
    expect(loadConfig({ DATABASE_URL, HOST: "workstation.lan" }).host).toBe("localhost");
  });

  it.each(["", "   "])(
    "rejects a blank API_HOST (%j) instead of binding every interface",
    (host) => {
      expect(() => loadConfig({ DATABASE_URL, API_HOST: host })).toThrow(/API_HOST/);
    },
  );

  it("reads an ALLOWED_HOSTS list, lowercased", () => {
    const config = loadConfig({ DATABASE_URL, ALLOWED_HOSTS: "localhost, API.example " });

    expect(config.allowedHosts).toEqual(["localhost", "api.example"]);
  });

  it.each(["abc", "0", "65536", "30.5", ""])("rejects PORT=%j", (port) => {
    expect(() => loadConfig({ DATABASE_URL, PORT: port })).toThrow(/PORT/);
  });

  it("requires DATABASE_URL", () => {
    expect(() => loadConfig({})).toThrow(/DATABASE_URL/);
  });
});
