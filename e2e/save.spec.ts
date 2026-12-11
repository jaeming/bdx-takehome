import { expect, test } from "./fixtures.js";

test("saves a typed palindrome through the real API", async ({ page, database }) => {
  await page.goto("/");

  const input = page.getByRole("textbox", { name: "Word or phrase" });
  await input.click();
  await page.keyboard.type("civic");

  const saveRequest = page.waitForRequest(
    (request) => request.method() === "POST" && request.url().endsWith("/palindromes"),
  );
  await page.getByRole("button", { name: "Save palindrome" }).click();
  const request = await saveRequest;
  const response = await request.response();

  expect(request.postDataJSON()).toEqual({ word: "civic" });
  expect(response?.status()).toBe(201);
  await expect(page.getByText('Saved "civic".')).toBeVisible();

  const rows = await database.query<{ word: string }>(
    "SELECT word FROM palindromes WHERE word = 'civic'",
  );
  expect(rows.rows).toEqual([{ word: "civic" }]);
});
