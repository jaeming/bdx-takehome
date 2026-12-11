import { expect, test } from "./fixtures.js";

test.describe("live palindrome check", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.getByRole("textbox", { name: "Word or phrase" }).click();
  });

  test("a non-palindrome is reported and cannot be saved", async ({ page }) => {
    await page.keyboard.type("hello");

    await expect(page.getByText("Not a palindrome yet.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Save palindrome" })).toBeDisabled();
  });

  test("a palindromic phrase is accepted and can be saved", async ({ page }) => {
    await page.keyboard.type("Never odd or even");

    await expect(page.getByText("Looks like a palindrome.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Save palindrome" })).toBeEnabled();
  });

  test("punctuation alone cannot be saved", async ({ page }) => {
    await page.keyboard.type("!!!");

    await expect(page.getByText("Add at least one letter or digit.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Save palindrome" })).toBeDisabled();
  });

  test("Save starts disabled", async ({ page }) => {
    await expect(page.getByRole("button", { name: "Save palindrome" })).toBeDisabled();
  });
});
