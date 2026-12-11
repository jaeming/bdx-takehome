export interface AppConfig {
  port: number;
  host: string;
  databaseUrl: string;
  allowedOrigins: string[];
  allowedHosts: string[];
}

type Environment = Partial<Record<string, string>>;

const DEFAULT_PORT = 3001;
const DEFAULT_HOST = "localhost";
const DEFAULT_ALLOWED_ORIGINS = "http://localhost:3000,http://127.0.0.1:3000";
const DEFAULT_ALLOWED_HOSTS = "localhost,127.0.0.1,[::1]";

export function loadConfig(env: Environment): AppConfig {
  const databaseUrl = env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required.");
  }

  return {
    port: parsePort(env.PORT),
    host: parseHost(env.API_HOST),
    databaseUrl,
    allowedOrigins: parseOrigins(env.CORS_ORIGIN ?? DEFAULT_ALLOWED_ORIGINS),
    allowedHosts: parseList(env.ALLOWED_HOSTS ?? DEFAULT_ALLOWED_HOSTS, "ALLOWED_HOSTS").map(
      (host) => host.toLowerCase(),
    ),
  };
}

function parsePort(value: string | undefined): number {
  if (value === undefined) {
    return DEFAULT_PORT;
  }

  const port = /^\d+$/.test(value) ? Number(value) : Number.NaN;
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`PORT must be an integer from 1 to 65535, got "${value}".`);
  }

  return port;
}

function parseHost(value: string | undefined): string {
  if (value === undefined) {
    return DEFAULT_HOST;
  }

  const host = value.trim();
  if (host.length === 0) {
    throw new Error(
      "API_HOST is set but blank. Remove it to bind to localhost, or name an interface explicitly.",
    );
  }

  return host;
}

function parseOrigins(value: string): string[] {
  const origins = parseList(value, "CORS_ORIGIN");

  for (const origin of origins) {
    if (exactOrigin(origin) !== origin) {
      throw new Error(
        `CORS_ORIGIN entries must be exact origins such as "http://localhost:3000", got "${origin}".`,
      );
    }
  }

  return origins;
}

function exactOrigin(value: string): string | undefined {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.origin : undefined;
  } catch {
    return undefined;
  }
}

function parseList(value: string, name: string): string[] {
  const entries = value
    .split(",")
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);

  if (entries.length === 0) {
    throw new Error(`${name} must list at least one entry.`);
  }

  return entries;
}
