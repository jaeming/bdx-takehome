import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createPalindrome, listPalindromes } from "./api.js";

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function requestOf(call: number): { url: string; init: RequestInit } {
  const [input, init] = fetchMock.mock.calls[call];
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  return { url, init: init ?? {} };
}

function jsonBodyOf(init: RequestInit): unknown {
  if (typeof init.body !== "string") {
    throw new Error("Expected the request body to be a JSON string.");
  }
  return JSON.parse(init.body);
}

describe("createPalindrome", () => {
  it('POSTs the word as {"word": …} JSON, as the API contract requires', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(201, { id: "id-1", word: "level", createdAt: "2026-12-11T00:00:00.000Z" }),
    );

    await createPalindrome("level");

    const { url, init } = requestOf(0);
    expect(url).toMatch(/\/palindromes$/);
    expect(init.method).toBe("POST");
    expect(new Headers(init.headers).get("Content-Type")).toBe("application/json");
    expect(jsonBodyOf(init)).toEqual({ word: "level" });
  });

  it("escapes quotes and backslashes in the word", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(201, { id: "id-1", word: 'a"\\a', createdAt: "2026-12-11T00:00:00.000Z" }),
    );

    await createPalindrome('a"\\a');

    expect(jsonBodyOf(requestOf(0).init)).toEqual({ word: 'a"\\a' });
  });

  it("returns the saved palindrome from a 201", async () => {
    const saved = { id: "id-1", word: "level", createdAt: "2026-12-11T00:00:00.000Z" };
    fetchMock.mockResolvedValue(jsonResponse(201, saved));

    await expect(createPalindrome("level")).resolves.toEqual(saved);
  });

  it("rejects with the API's error message on a 409", async () => {
    fetchMock.mockResolvedValue(jsonResponse(409, { error: "Palindrome has already been saved." }));

    await expect(createPalindrome("level")).rejects.toThrow("Palindrome has already been saved.");
  });
});

describe("request failures", () => {
  it("gives up with a clear message when the server never answers", async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementation(
      (_input, init) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () =>
            reject(new DOMException("The operation was aborted.", "AbortError")),
          );
        }),
    );

    const pending = expect(listPalindromes(1, 5)).rejects.toThrow(
      "The server did not respond in time.",
    );
    await vi.advanceTimersByTimeAsync(10_000);
    await pending;
    vi.useRealTimers();
  });

  it("reports the status when an error response is not JSON (e.g. a proxy's HTML 502)", async () => {
    fetchMock.mockResolvedValue(
      new Response("<html>Bad Gateway</html>", {
        status: 502,
        headers: { "Content-Type": "text/html" },
      }),
    );

    await expect(listPalindromes(1, 5)).rejects.toThrow("Request failed (502).");
  });

  it("says the server could not be reached when the network request fails", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(listPalindromes(1, 5)).rejects.toThrow("Couldn't reach the server.");
  });

  it("rejects a successful response that is not JSON", async () => {
    fetchMock.mockResolvedValue(new Response("", { status: 204 }));

    await expect(listPalindromes(1, 5)).rejects.toThrow(
      "Unexpected response from the server (204).",
    );
  });
});

describe("listPalindromes", () => {
  it("GETs the requested page and page size", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { items: [], page: 2, pageSize: 5, total: 0 }));

    await listPalindromes(2, 5);

    const { url, init } = requestOf(0);
    expect(url).toMatch(/\/palindromes\?page=2&pageSize=5$/);
    expect(init.method ?? "GET").toBe("GET");
  });
});
