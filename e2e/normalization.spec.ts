import { expect, test } from "./fixtures.js";

test.describe("duplicates use the palindrome normalization rule", () => {
  test.use({ expectedConsoleErrors: [/status of 409/] });

  test("a phrase and its bare letters are the same palindrome", async ({ page, database }) => {
    await page.goto("/");
    const input = page.getByRole("textbox", { name: "Word or phrase" });
    const save = page.getByRole("button", { name: "Save palindrome" });

    await input.click();
    await page.keyboard.type("Was it a car or a cat I saw?");
    await save.click();
    await expect(page.getByText('Saved "Was it a car or a cat I saw?".')).toBeVisible();

    await input.click();
    await page.keyboard.type("wasitacaroracatisaw");
    await save.click();
    await expect(page.getByRole("alert")).toContainText("Palindrome has already been saved.");

    const rows = await database.query<{ normalized_word: string }>(
      "SELECT normalized_word FROM palindromes WHERE normalized_word = 'wasitacaroracatisaw'",
    );
    expect(rows.rowCount).toBe(1);
  });
});
