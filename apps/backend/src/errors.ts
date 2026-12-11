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
  const known =
    typeof error === "object" && error !== null && "code" in error && typeof error.code === "string"
      ? FRAMEWORK_ERRORS[error.code]
      : undefined;
  return known ? new ApiError(known.status, known.error) : error;
}

export function getErrorResponse(error: unknown): { status: number; error: string } {
  if (error instanceof ApiError) {
    return { status: error.status, error: error.message };
  }

  console.error(error);
  return { status: 500, error: "Unexpected server error." };
}
