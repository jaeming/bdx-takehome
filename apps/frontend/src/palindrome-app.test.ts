import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Palindrome, PalindromePage } from "./api.js";
import type { PalindromeApp } from "./palindrome-app.js";

const apiMocks = vi.hoisted(() => ({
  createPalindrome: vi.fn<(word: string) => Promise<Palindrome>>(),
  listPalindromes: vi.fn<(page: number, pageSize: number) => Promise<PalindromePage>>(),
}));

vi.mock("./api.js", () => apiMocks);

describe("palindrome-app", () => {
  beforeAll(async () => {
    await import("./palindrome-app.js");
    await customElements.whenDefined("palindrome-app");
  });

  beforeEach(() => {
    apiMocks.createPalindrome.mockReset();
    apiMocks.listPalindromes.mockReset();

    apiMocks.listPalindromes.mockResolvedValue({
      items: [],
      page: 1,
      pageSize: 5,
      total: 0,
    });
  });

  afterEach(() => {
    document.body.replaceChildren();
  });

  it("renders saved palindromes from the API", async () => {
    apiMocks.listPalindromes.mockResolvedValue({
      items: [
        {
          id: "palindrome-1",
          word: "level",
          createdAt: "2026-06-24T15:00:00.000Z",
        },
      ],
      page: 1,
      pageSize: 5,
      total: 1,
    });

    const element = await renderApp();

    expect(apiMocks.listPalindromes).toHaveBeenCalledWith(1, 5);
    expect(getText(element)).toContain("level");
    expect(getText(element)).toContain("1 saved total");
  });

  it("adds each typed character to its own box", async () => {
    const element = await renderApp();

    await typeText(element, "Race car!");

    expect(getCharacterBoxes(element)).toHaveLength(9);
    expect(getText(element)).toContain("Looks like a palindrome.");
    expect(getSaveButton(element).disabled).toBe(false);
  });

  it("says a non-palindrome is not one and keeps Save disabled", async () => {
    const element = await renderApp();

    await typeText(element, "hello");

    expect(getFeedback(element).textContent?.trim()).toBe("Not a palindrome yet.");
    expect(getFeedback(element).classList.contains("valid")).toBe(false);
    expect(getSaveButton(element).disabled).toBe(true);
  });

  it("marks a palindromic phrase as valid and enables Save", async () => {
    const element = await renderApp();

    await typeText(element, "A man, a plan, a canal: Panama");

    expect(getFeedback(element).classList.contains("valid")).toBe(true);
    expect(getSaveButton(element).disabled).toBe(false);
  });

  it("keeps Save disabled before anything is typed", async () => {
    const element = await renderApp();

    expect(getSaveButton(element).disabled).toBe(true);
    expect(getFeedback(element).classList.contains("valid")).toBe(false);
  });

  it.each(["!!!", "   "])(
    "asks for a letter or digit when the input %j has none, and keeps Save disabled",
    async (text) => {
      const element = await renderApp();

      await typeText(element, text);

      expect(getFeedback(element).textContent?.trim()).toBe("Add at least one letter or digit.");
      expect(getFeedback(element).classList.contains("valid")).toBe(false);
      expect(getSaveButton(element).disabled).toBe(true);
    },
  );

  it("styles a non-palindrome as invalid, not merely as not valid", async () => {
    const element = await renderApp();

    await typeText(element, "hello");

    expect(getFeedback(element).classList.contains("invalid")).toBe(true);
  });

  it.each([
    ["Race\tcar", "Remove control characters such as tabs."],
    ["stressed\u202edesserts", "Remove bidirectional control characters."],
    ["a".repeat(501), "Use at most 500 characters."],
    ["\ufdfa".repeat(40), "Too long once normalized: use at most 500 letters and digits."],
  ])("refuses %j before the server does, and keeps Save disabled", async (text, message) => {
    const element = await renderApp();

    await setValue(element, text);

    expect(getFeedback(element).textContent?.trim()).toBe(message);
    expect(getFeedback(element).classList.contains("invalid")).toBe(true);
    expect(getSaveButton(element).disabled).toBe(true);
  });

  it("counts length in characters, so 500 astral letters are allowed", async () => {
    const element = await renderApp();

    await setValue(element, "\u{20000}".repeat(500));

    expect(getSaveButton(element).disabled).toBe(false);
  });

  it("does not call the API when Save is clicked for a non-palindrome", async () => {
    const element = await renderApp();

    await typeText(element, "hello");
    getSaveButton(element).click();
    await settle(element);

    expect(apiMocks.createPalindrome).not.toHaveBeenCalled();
  });

  it("shows the field's current value, so deletions in the field remove boxes", async () => {
    const element = await renderApp();

    await typeText(element, "abc");
    await setValue(element, "ab");

    expect(getCharacterBoxes(element).map((box) => box.textContent)).toEqual(["a", "b"]);
  });

  it.each([
    ["a😀a", ["a", "😀", "a"]],
    ["👍🏽", ["👍🏽"]],
    ["e\u0301", ["e\u0301"]],
    ["🇯🇵", ["🇯🇵"]],
  ])("renders %j as one box per user-perceived character", async (text, expected) => {
    const element = await renderApp();

    await setValue(element, text);

    expect(getCharacterBoxes(element).map((box) => box.textContent)).toEqual(expected);
  });

  it("clears the word when Escape is pressed in the field", async () => {
    const element = await renderApp();

    await typeText(element, "level");
    getWordInput(element).dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true, composed: true }),
    );
    await settle(element);

    expect(getCharacterBoxes(element)).toHaveLength(0);
    expect(getWordInput(element).value).toBe("");
  });

  it("exposes a labelled field whose value is the typed text, and announces the verdict", async () => {
    const element = await renderApp();
    const field = getWordInput(element);

    expect(field.getAttribute("aria-label")).toBe("Word or phrase");
    expect(field.value).toBe("");

    await typeText(element, "level");

    expect(field.value).toBe("level");
    expect(getFeedback(element).getAttribute("role")).toBe("status");
  });

  it("saves the typed palindrome value", async () => {
    apiMocks.createPalindrome.mockResolvedValue({
      id: "palindrome-2",
      word: "level",
      createdAt: "2026-06-24T15:00:00.000Z",
    });

    const element = await renderApp();

    await typeText(element, "level");
    getSaveButton(element).click();
    await settle(element);

    expect(apiMocks.createPalindrome).toHaveBeenCalledWith("level");
    expect(getText(element)).toContain('Saved "level".');
  });

  it("reloads page 1 after a successful save so the new palindrome shows", async () => {
    apiMocks.createPalindrome.mockResolvedValue(palindrome("civic"));
    const element = await renderApp();
    apiMocks.listPalindromes.mockResolvedValue(page(1, ["civic"], 1));

    await typeText(element, "civic");
    getSaveButton(element).click();
    await settle(element);

    expect(apiMocks.listPalindromes).toHaveBeenLastCalledWith(1, 5);
    expect(getListedWords(element)).toEqual(["civic"]);
    expect(getText(element)).toContain("1 saved total");
  });

  it("returns to page 1 when saving from a later page", async () => {
    apiMocks.listPalindromes.mockResolvedValue(page(1, ["f", "e", "d", "c", "b"], 6));
    apiMocks.createPalindrome.mockResolvedValue(palindrome("civic"));
    const element = await renderApp();

    apiMocks.listPalindromes.mockResolvedValue(page(2, ["a"], 6));
    getNextButton(element).click();
    await settle(element);
    expect(getText(element)).toContain("Page 2 of 2");

    apiMocks.listPalindromes.mockResolvedValue(page(1, ["civic", "f", "e", "d", "c"], 7));
    await typeText(element, "civic");
    getSaveButton(element).click();
    await settle(element);

    expect(getText(element)).toContain("Page 1 of 2");
    expect(getListedWords(element)[0]).toBe("civic");
    expect(getText(element)).toContain("7 saved total");
  });

  it("leaves the list and page alone when a save is rejected", async () => {
    apiMocks.createPalindrome.mockRejectedValue(new Error("Palindrome has already been saved."));
    const element = await renderApp();
    const callsBefore = apiMocks.listPalindromes.mock.calls.length;

    await typeText(element, "level");
    getSaveButton(element).click();
    await settle(element);

    expect(apiMocks.listPalindromes.mock.calls.length).toBe(callsBefore);
  });

  it("shows the newest list when an older page load finishes after the save's reload", async () => {
    apiMocks.listPalindromes.mockResolvedValue(page(1, ["f", "e", "d", "c", "b"], 6));
    apiMocks.createPalindrome.mockResolvedValue(palindrome("civic"));
    const element = await renderApp();

    const stalePage = deferred<PalindromePage>();
    apiMocks.listPalindromes.mockReturnValueOnce(stalePage.promise);
    getNextButton(element).click();

    apiMocks.listPalindromes.mockResolvedValue(page(1, ["civic", "f", "e", "d", "c"], 7));
    await typeText(element, "civic");
    getSaveButton(element).click();
    await settle(element);

    stalePage.resolve(page(2, ["a"], 6));
    await settle(element);

    expect(getListedWords(element)[0]).toBe("civic");
    expect(getText(element)).toContain("7 saved total");
  });

  it("shows a load failure with Retry instead of claiming the list is empty", async () => {
    apiMocks.listPalindromes.mockRejectedValue(new Error("Database unavailable."));

    const element = await renderApp();

    expect(getText(element)).toContain("Couldn't load saved palindromes.");
    expect(getText(element)).toContain("Database unavailable.");
    expect(getText(element)).not.toContain("No palindromes saved yet.");
    expect(getText(element)).not.toContain("0 saved total");
    expect(getRetryButton(element)).toBeDefined();
  });

  it("loads the list again when Retry is clicked", async () => {
    apiMocks.listPalindromes.mockRejectedValueOnce(new Error("Database unavailable."));
    const element = await renderApp();
    apiMocks.listPalindromes.mockResolvedValue(page(1, ["level"], 1));

    getRetryButton(element).click();
    await settle(element);

    expect(getListedWords(element)).toEqual(["level"]);
    expect(getText(element)).not.toContain("Couldn't load saved palindromes.");
  });

  it("keeps a save error visible when the user changes page", async () => {
    apiMocks.listPalindromes.mockResolvedValue(page(1, ["f", "e", "d", "c", "b"], 6));
    apiMocks.createPalindrome.mockRejectedValue(new Error("Palindrome has already been saved."));
    const element = await renderApp();

    await typeText(element, "level");
    getSaveButton(element).click();
    await settle(element);
    apiMocks.listPalindromes.mockResolvedValue(page(2, ["a"], 6));
    getNextButton(element).click();
    await settle(element);

    expect(getText(element)).toContain("Palindrome has already been saved.");
  });

  it("does not show a zero total before the first load has succeeded", async () => {
    apiMocks.listPalindromes.mockReturnValue(new Promise<PalindromePage>(() => undefined));

    const element = await renderApp();

    expect(getText(element)).toContain("Loading saved palindromes");
    expect(getText(element)).not.toContain("0 saved total");
    expect(getText(element)).not.toContain("Page 1 of 1");
  });

  it("shows a load error when the reload after a successful save fails", async () => {
    apiMocks.listPalindromes.mockResolvedValue(page(1, ["level"], 1));
    apiMocks.createPalindrome.mockResolvedValue(palindrome("civic"));
    const element = await renderApp();
    apiMocks.listPalindromes.mockRejectedValue(new Error("Database unavailable."));

    await typeText(element, "civic");
    getSaveButton(element).click();
    await settle(element);

    expect(getText(element)).toContain("Couldn't load saved palindromes.");
  });

  it("keeps a load error visible when a save then fails", async () => {
    apiMocks.listPalindromes.mockRejectedValue(new Error("Database unavailable."));
    apiMocks.createPalindrome.mockRejectedValue(new Error("Database unavailable."));
    const element = await renderApp();

    await typeText(element, "level");
    getSaveButton(element).click();
    await settle(element);

    expect(getText(element)).toContain("Couldn't load saved palindromes.");
    expect(getText(element)).not.toContain("No palindromes saved yet.");
  });

  it("keeps text typed while a save is in flight", async () => {
    const pendingSave = deferred<Palindrome>();
    apiMocks.createPalindrome.mockReturnValue(pendingSave.promise);
    const element = await renderApp();

    await typeText(element, "civic");
    getSaveButton(element).click();
    await setValue(element, "civic, then my next one");
    pendingSave.resolve(palindrome("civic"));
    await settle(element);

    expect(getWordInput(element).value).toBe("civic, then my next one");
    expect(getText(element)).toContain('Saved "civic".');
  });

  it("clears the field after a save when nothing new was typed", async () => {
    apiMocks.createPalindrome.mockResolvedValue(palindrome("civic"));
    const element = await renderApp();

    await typeText(element, "civic");
    getSaveButton(element).click();
    await settle(element);

    expect(getWordInput(element).value).toBe("");
  });

  it("saves once when Save is clicked twice", async () => {
    const pendingSave = deferred<Palindrome>();
    apiMocks.createPalindrome.mockReturnValue(pendingSave.promise);
    const element = await renderApp();

    await typeText(element, "civic");
    getSaveButton(element).click();
    getSaveButton(element).click();
    pendingSave.resolve(palindrome("civic"));
    await settle(element);

    expect(apiMocks.createPalindrome).toHaveBeenCalledTimes(1);
  });

  it("stays on the current page when a save is rejected", async () => {
    apiMocks.listPalindromes.mockResolvedValue(page(1, ["f", "e", "d", "c", "b"], 6));
    apiMocks.createPalindrome.mockRejectedValue(new Error("Palindrome has already been saved."));
    const element = await renderApp();
    apiMocks.listPalindromes.mockResolvedValue(page(2, ["a"], 6));
    getNextButton(element).click();
    await settle(element);

    await typeText(element, "level");
    getSaveButton(element).click();
    await settle(element);

    expect(getText(element)).toContain("Page 2 of 2");
    expect(getListedWords(element)).toEqual(["a"]);
  });

  it("moves back to the last page when the total shrinks underneath the current page", async () => {
    apiMocks.listPalindromes.mockResolvedValue(page(1, ["f", "e", "d", "c", "b"], 6));
    const element = await renderApp();
    apiMocks.listPalindromes
      .mockResolvedValueOnce(page(2, [], 3))
      .mockResolvedValueOnce(page(1, ["c", "b", "a"], 3));

    getNextButton(element).click();
    await settle(element);
    await settle(element);

    expect(getText(element)).toContain("Page 1 of 1");
    expect(getListedWords(element)).toEqual(["c", "b", "a"]);
  });

  it("announces a successful save in a polite status region", async () => {
    apiMocks.createPalindrome.mockResolvedValue(palindrome("level"));
    const element = await renderApp();

    await typeText(element, "level");
    getSaveButton(element).click();
    await settle(element);

    const message = getShadowRoot(element).querySelector(".message.success");
    expect(message?.getAttribute("role")).toBe("status");
  });

  it("marks characters that have no visible glyph instead of rendering blank boxes", async () => {
    const element = await renderApp();

    await setValue(element, "a\u200bb\u00a0a");

    const boxes = getCharacterBoxes(element);
    expect(boxes.map((box) => box.classList.contains("invisible"))).toEqual([
      false,
      true,
      false,
      true,
      false,
    ]);
    expect(boxes[1].textContent?.trim()).not.toBe("");
  });

  it("dismisses API errors", async () => {
    apiMocks.createPalindrome.mockRejectedValue(new Error("Palindrome has already been saved."));

    const element = await renderApp();

    await typeText(element, "level");
    getSaveButton(element).click();
    await settle(element);

    expect(getText(element)).toContain("Palindrome has already been saved.");

    getDismissErrorButton(element).click();
    await settle(element);

    expect(getText(element)).not.toContain("Palindrome has already been saved.");
  });
});

async function renderApp(): Promise<PalindromeApp> {
  const element = document.createElement("palindrome-app") as PalindromeApp;
  document.body.append(element);
  await settle(element);
  return element;
}

async function typeText(element: PalindromeApp, text: string): Promise<void> {
  let typed = getWordInput(element).value;
  for (const character of text) {
    typed += character;
    await setValue(element, typed);
  }
}

async function setValue(element: PalindromeApp, value: string): Promise<void> {
  const input = getWordInput(element);
  input.value = value;
  input.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
  await settle(element);
}

async function settle(element: PalindromeApp): Promise<void> {
  await element.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 0));
  await element.updateComplete;
}

function getWordInput(element: PalindromeApp): HTMLInputElement {
  const input = getShadowRoot(element).querySelector<HTMLInputElement>("input.word-input");
  return requireElement(input, "Expected the word input field to render.");
}

function getCharacterBoxes(element: PalindromeApp): HTMLElement[] {
  return Array.from(getShadowRoot(element).querySelectorAll<HTMLElement>(".character-box"));
}

function palindrome(word: string): Palindrome {
  return { id: `id-${word}`, word, createdAt: "2026-12-11T00:00:00.000Z" };
}

function page(number: number, words: string[], total: number): PalindromePage {
  return { items: words.map(palindrome), page: number, pageSize: 5, total };
}

function deferred<T>(): { promise: Promise<T>; resolve: (value: T) => void } {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

function getListedWords(element: PalindromeApp): string[] {
  return Array.from(getShadowRoot(element).querySelectorAll("li span")).map(
    (item) => item.textContent ?? "",
  );
}

function getRetryButton(element: PalindromeApp): HTMLButtonElement {
  const button = getShadowRoot(element).querySelector<HTMLButtonElement>("button.retry");
  return requireElement(button, "Expected Retry button to render.");
}

function getNextButton(element: PalindromeApp): HTMLButtonElement {
  const button = Array.from(
    getShadowRoot(element).querySelectorAll<HTMLButtonElement>(".pagination button"),
  ).find((candidate) => candidate.textContent?.trim() === "Next");
  return requireElement(button ?? null, "Expected Next button to render.");
}

function getFeedback(element: PalindromeApp): HTMLElement {
  const feedback = getShadowRoot(element).querySelector<HTMLElement>(".feedback");
  return requireElement(feedback, "Expected palindrome feedback to render.");
}

function getSaveButton(element: PalindromeApp): HTMLButtonElement {
  const button = getShadowRoot(element).querySelector<HTMLButtonElement>("button.primary");
  return requireElement(button, "Expected save button to render.");
}

function getDismissErrorButton(element: PalindromeApp): HTMLButtonElement {
  const button = getShadowRoot(element).querySelector<HTMLButtonElement>(".dismiss-error");
  return requireElement(button, "Expected dismiss error button to render.");
}

function getText(element: PalindromeApp): string {
  return getShadowRoot(element).textContent?.replace(/\s+/g, " ").trim() ?? "";
}

function getShadowRoot(element: PalindromeApp): ShadowRoot {
  return requireElement(element.shadowRoot, "Expected palindrome app to render a shadow root.");
}

function requireElement<T>(value: T | null, message: string): T {
  if (value === null) {
    throw new Error(message);
  }

  return value;
}
