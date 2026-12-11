export interface Palindrome {
  id: string;
  word: string;
  createdAt: string;
}

export interface PalindromePage {
  items: Palindrome[];
  page: number;
  pageSize: number;
  total: number;
}

const API_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:3001").replace(/\/$/, "");

export async function listPalindromes(page: number, pageSize: number): Promise<PalindromePage> {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });

  return request<PalindromePage>(`/palindromes?${params}`);
}

export async function createPalindrome(word: string): Promise<Palindrome> {
  return request<Palindrome>("/palindromes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ word }),
  });
}

const REQUEST_TIMEOUT_MS = 10_000;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...init, signal: controller.signal });
  } catch {
    throw new Error(
      controller.signal.aborted
        ? "The server did not respond in time."
        : "Couldn't reach the server.",
    );
  } finally {
    clearTimeout(timer);
  }

  const body = await readJson(response);

  if (!response.ok) {
    throw new Error(getResponseError(body) ?? `Request failed (${response.status}).`);
  }

  if (body === undefined) {
    throw new Error(`Unexpected response from the server (${response.status}).`);
  }

  return body as T;
}

async function readJson(response: Response): Promise<unknown> {
  if (!response.headers.get("Content-Type")?.includes("application/json")) {
    return undefined;
  }

  try {
    return (await response.json()) as unknown;
  } catch {
    return undefined;
  }
}

function getResponseError(body: unknown): string | undefined {
  if (
    typeof body === "object" &&
    body !== null &&
    "error" in body &&
    typeof body.error === "string"
  ) {
    return body.error;
  }

  return undefined;
}
