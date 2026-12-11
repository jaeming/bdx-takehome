import { E2E } from "./environment.js";
import { expect, test, type Page } from "./fixtures.js";

const half = "ab".repeat(125);
const LONG_PALINDROME = `${half}${[...half].reverse().join("")}`;
const ONE_GIANT_GRAPHEME = "ᄀ".repeat(300);

async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}

async function saveThroughApi(page: Page, word: string): Promise<void> {
  const response = await page.request.post(`${E2E.apiUrl}/palindromes`, { data: { word } });
  expect(response.status()).toBe(201);
}

for (const width of [1686, 375]) {
  test(`a 500-character saved word wraps onto several lines at ${width}px`, async ({ page }) => {
    expect(LONG_PALINDROME.length).toBe(500);
    await saveThroughApi(page, LONG_PALINDROME);

    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const item = page.getByRole("listitem").first();
    await expect(item).toContainText("abab");

    const word = item.locator("span");
    const metrics = await word.evaluate((element) => ({
      overflowing: element.scrollWidth > element.clientWidth,
      height: element.getBoundingClientRect().height,
      fontSize: parseFloat(getComputedStyle(element).fontSize),
    }));
    expect(metrics.overflowing).toBe(false);
    expect(metrics.height).toBeGreaterThan(metrics.fontSize * 3);
    expect(await horizontalOverflow(page)).toBe(0);
    await expect(item.locator("time")).toBeVisible();
  });
}

test("the success message wraps a long saved word", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/");
  await page.getByRole("textbox", { name: "Word or phrase" }).click();
  await page.keyboard.insertText(LONG_PALINDROME);
  await page.getByRole("button", { name: "Save palindrome" }).click();

  await expect(page.getByText(/^Saved "abab/)).toBeVisible();
  expect(await horizontalOverflow(page)).toBe(0);
});

test("a single unbreakable character sequence cannot widen the page", async ({ page }) => {
  await saveThroughApi(page, ONE_GIANT_GRAPHEME);
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/");
  await expect(page.getByRole("listitem").first()).toContainText("ᄀ");

  await page.getByRole("textbox", { name: "Word or phrase" }).click();
  await page.keyboard.insertText(ONE_GIANT_GRAPHEME);
  await expect(page.locator(".character-box")).toHaveCount(1);

  expect(await horizontalOverflow(page)).toBe(0);
});
