import { E2E } from "./environment.js";
import { expect, test, type Page } from "./fixtures.js";

const half = "ab".repeat(125);
const LONG_PALINDROME = `${half}${[...half].reverse().join("")}`;

async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}

for (const width of [1280, 375]) {
  test(`a 500-character saved word wraps inside the list at ${width}px`, async ({
    page,
    request,
  }) => {
    expect(LONG_PALINDROME.length).toBe(500);
    const saved = await request.post(`${E2E.apiUrl}/palindromes`, {
      data: { word: LONG_PALINDROME },
    });
    expect(saved.status()).toBe(201);

    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const item = page.getByRole("listitem").first();
    await expect(item).toContainText("abab");

    expect(await horizontalOverflow(page)).toBe(0);
    await expect(item.locator("time")).toBeVisible();
  });
}

test("the success message wraps a long saved word", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/");
  const input = page.getByRole("textbox", { name: "Word or phrase" });
  await input.click();
  await input.evaluate((element, text) => {
    const data = new DataTransfer();
    data.setData("text", text);
    element.dispatchEvent(
      new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }),
    );
  }, LONG_PALINDROME);
  await page.getByRole("button", { name: "Save palindrome" }).click();

  await expect(page.getByText(/^Saved "abab/)).toBeVisible();
  expect(await horizontalOverflow(page)).toBe(0);
});
