import { expect, test } from "./fixtures.js";

test.describe("the API's limits are enforced in the UI too", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.getByRole("textbox", { name: "Word or phrase" }).click();
  });

  test("a palindrome longer than 500 characters cannot be saved, and says why", async ({
    page,
  }) => {
    const half = "ab".repeat(125);
    const tooLong = `${half}z${[...half].reverse().join("")}`;
    expect(tooLong.length).toBe(501);

    await page.keyboard.insertText(tooLong);

    await expect(page.getByRole("status")).toContainText("Use at most 500 characters.");
    await expect(page.getByRole("button", { name: "Save palindrome" })).toBeDisabled();
  });

  test("a tab cannot be saved, and says why", async ({ page }) => {
    await page.keyboard.insertText("Race\tcar");

    await expect(page.getByRole("status")).toContainText("Remove control characters such as tabs.");
    await expect(page.getByRole("button", { name: "Save palindrome" })).toBeDisabled();
  });
});
