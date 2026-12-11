import { E2E } from "./environment.js";
import { expect, test } from "./fixtures.js";

test("a palindrome saved from page 2 appears first on page 1 with the new total", async ({
  page,
  request,
}) => {
  for (const word of ["level", "radar", "refer", "stats"]) {
    expect((await request.post(`${E2E.apiUrl}/palindromes`, { data: { word } })).status()).toBe(
      201,
    );
  }

  await page.goto("/");
  const saved = page.getByRole("region", { name: "Saved palindromes" });
  await expect(saved).toContainText("6 saved total");
  await page.getByRole("button", { name: "Next" }).click();
  await expect(saved).toContainText("Page 2 of 2");

  await page.getByRole("textbox", { name: "Word or phrase" }).click();
  await page.keyboard.type("civic");
  await page.getByRole("button", { name: "Save palindrome" }).click();

  await expect(saved).toContainText("Page 1 of 2");
  await expect(saved).toContainText("7 saved total");
  await expect(saved.getByRole("listitem").first()).toContainText("civic");
});
