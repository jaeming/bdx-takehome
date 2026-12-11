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

  test("assistive technology sees the typed text as the field's value", async ({ page }) => {
    const field = page.getByRole("textbox", { name: "Word or phrase" });
    await expect(field).toHaveValue("");

    await page.keyboard.type("Never odd or even");

    await expect(field).toHaveValue("Never odd or even");
    await expect(page.getByRole("status")).toContainText("Looks like a palindrome.");
  });
});
