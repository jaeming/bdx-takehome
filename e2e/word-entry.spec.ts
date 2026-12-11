import { expect, test, type Page } from "./fixtures.js";

function boxes(page: Page) {
  return page.locator(".character-box");
}

test.describe("word entry", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.getByRole("textbox", { name: "Word or phrase" }).click();
  });

  test("typed emoji get one box each instead of being dropped", async ({ page }) => {
    await page.keyboard.type("a😀a");

    await expect(boxes(page)).toHaveText(["a", "😀", "a"]);
  });

  test("text composed by an input method (IME) appears", async ({ page }) => {
    await page.keyboard.insertText("日本");

    await expect(boxes(page)).toHaveText(["日", "本"]);
  });

  test("accented letters appear, one box per character", async ({ page }) => {
    await page.keyboard.insertText("ñé");

    await expect(boxes(page)).toHaveCount(2);
  });

  test("Backspace removes a whole emoji", async ({ page }) => {
    await page.keyboard.type("a😀");
    await page.keyboard.press("Backspace");

    await expect(boxes(page)).toHaveText(["a"]);
  });

  test("Escape clears the word", async ({ page }) => {
    await page.keyboard.type("level");
    await page.keyboard.press("Escape");

    await expect(boxes(page)).toHaveCount(0);
    await expect(page.getByText("Enter a word or phrase to begin.")).toBeVisible();
  });

  test("inserted (pasted) text is appended at the end", async ({ page }) => {
    await page.keyboard.type("ab");
    await page.keyboard.insertText("😀ba");

    await expect(boxes(page)).toHaveText(["a", "b", "😀", "b", "a"]);
  });

  test("clicking an earlier box does not move where new text goes", async ({ page }) => {
    await page.keyboard.type("race");
    await boxes(page).first().click({ force: true });
    await page
      .getByRole("textbox", { name: "Word or phrase" })
      .click({ position: { x: 20, y: 30 } });
    await page.keyboard.insertText("car");

    await expect(boxes(page)).toHaveText(["r", "a", "c", "e", "c", "a", "r"]);
  });

  test("returning to the field with the keyboard does not select and replace the word", async ({
    page,
  }) => {
    await page.keyboard.type("race");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.type("car");

    await expect(boxes(page)).toHaveText(["r", "a", "c", "e", "c", "a", "r"]);
  });

  test("arrow keys do not move where new text goes", async ({ page }) => {
    await page.keyboard.type("race");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("Home");
    await page.keyboard.type("car");

    await expect(boxes(page)).toHaveText(["r", "a", "c", "e", "c", "a", "r"]);
  });

  test("assistive technology sees the typed text as the field's value", async ({ page }) => {
    const field = page.getByRole("textbox", { name: "Word or phrase" });
    await expect(field).toHaveValue("");

    await page.keyboard.type("Never odd or even");

    await expect(field).toHaveValue("Never odd or even");
    await expect(page.getByRole("status")).toContainText("Looks like a palindrome.");
  });
});

test.describe("word entry on a touch phone", () => {
  test.use({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });

  test("tapping the field focuses a real text input and typing works", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("textbox", { name: "Word or phrase" }).tap();

    const focused = await page.evaluate(() => {
      const host = document.querySelector("palindrome-app");
      const active = host?.shadowRoot?.activeElement;
      return active ? `${active.tagName}:${(active as HTMLInputElement).type}` : "none";
    });
    expect(focused).toBe("INPUT:text");

    await page.keyboard.insertText("noon");
    await expect(boxes(page)).toHaveText(["n", "o", "o", "n"]);
  });
});
