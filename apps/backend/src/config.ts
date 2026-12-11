export interface AppConfig {
  port: number;
  host: string;
  databaseUrl: string;
  allowedOrigins: string[];
}

type Environment = Partial<Record<string, string>>;

const DEFAULT_PORT = 3001;
const DEFAULT_HOST = "localhost";
const DEFAULT_ALLOWED_ORIGINS = "http://localhost:3000,http://127.0.0.1:3000";

export function loadConfig(env: Environment): AppConfig {
  const databaseUrl = env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required.");
  }

  return {
    port: parsePort(env.PORT),
    host: env.HOST ?? DEFAULT_HOST,
    databaseUrl,
    allowedOrigins: parseOrigins(env.CORS_ORIGIN ?? DEFAULT_ALLOWED_ORIGINS),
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

function parseOrigins(value: string): string[] {
  const origins = value
    .split(",")
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  if (origins.length === 0) {
    throw new Error("CORS_ORIGIN must list at least one origin.");
  }

  return origins;
}
