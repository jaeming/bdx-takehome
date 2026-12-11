import { expect, test } from "./fixtures.js";

test("loads the app with the seeded palindromes, newest first", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1, name: "Palindrome Checker" })).toBeVisible();
  const saved = page.getByRole("region", { name: "Saved palindromes" });
  await expect(saved.getByRole("listitem")).toHaveText([/Racecar/, /Kayak/]);
  await expect(saved).toContainText("2 saved total");
  await expect(saved).toContainText("Page 1 of 1");
});
