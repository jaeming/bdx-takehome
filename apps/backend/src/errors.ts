export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const FRAMEWORK_ERRORS: Record<string, { status: number; error: string }> = {
  FST_ERR_CTP_INVALID_JSON_BODY: { status: 400, error: "Request body must be valid JSON." },
  FST_ERR_CTP_EMPTY_JSON_BODY: { status: 400, error: "Request body must be valid JSON." },
  FST_ERR_CTP_INVALID_MEDIA_TYPE: { status: 415, error: "Content-Type must be application/json." },
  FST_ERR_CTP_BODY_TOO_LARGE: { status: 413, error: "Request body is too large." },
};

export function fromFrameworkError(error: unknown): unknown {
  const code = errorCode(error);
  const known = FRAMEWORK_ERRORS[code];
  if (known) {
    return new ApiError(known.status, known.error);
  }

  if (code === "ECONNRESET" || (error instanceof Error && error.message === "aborted")) {
    return new ApiError(400, "Request was aborted.");
  }

  const status =
    typeof error === "object" && error !== null && "statusCode" in error
      ? Number(error.statusCode)
      : NaN;
  if (status >= 400 && status < 500) {
    return new ApiError(status, "Bad request.");
  }

  return error;
}

function errorCode(error: unknown): string {
  return typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
    ? error.code
    : "";
}

const DATABASE_UNAVAILABLE_CODES = new Set([
  "ECONNREFUSED",
  "ECONNRESET",
  "ETIMEDOUT",
  "ENOTFOUND",
  "EAI_AGAIN",
  "EHOSTUNREACH",
  "ENETUNREACH",
  "EPIPE",
  "53300",
  "57P01",
  "57P02",
  "57P03",
]);

const DATABASE_TIMEOUT_CODES = new Set(["57014"]);
const DATABASE_TIMEOUT_MESSAGES = [/^Query read timeout/];

const DATABASE_UNAVAILABLE_MESSAGES = [
  /^Connection terminated/,
  /timeout exceeded when trying to connect/,
];

function isDatabaseTimeout(error: unknown): boolean {
  const message = error instanceof Error ? error.message : "";
  return (
    DATABASE_TIMEOUT_CODES.has(errorCode(error)) ||
    DATABASE_TIMEOUT_MESSAGES.some((pattern) => pattern.test(message))
  );
}

export function isDatabaseUnavailable(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }
  const code = errorCode(error);
  const message = error instanceof Error ? error.message : "";
  return (
    DATABASE_UNAVAILABLE_CODES.has(code) ||
    code.startsWith("08") ||
    DATABASE_UNAVAILABLE_MESSAGES.some((pattern) => pattern.test(message))
  );
}

export function getErrorResponse(error: unknown): { status: number; error: string } {
  if (error instanceof ApiError) {
    return { status: error.status, error: error.message };
  }

  if (isDatabaseTimeout(error)) {
    console.error("Database did not respond in time:", error);
    return { status: 503, error: "Database did not respond in time." };
  }

  if (isDatabaseUnavailable(error)) {
    console.error("Database unavailable:", error);
    return { status: 503, error: "Database unavailable." };
  }

  console.error(error);
  return { status: 500, error: "Unexpected server error." };
}
