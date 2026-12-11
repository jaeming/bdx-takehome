import { E2E } from "./environment.js";
import { expect, test } from "./fixtures.js";

test.describe("a failed list load", () => {
  test.use({ expectedConsoleErrors: [/status of 503/] });

  test("is reported with Retry, and Retry recovers", async ({ page }) => {
    let failNext = true;
    await page.route(`${E2E.apiUrl}/palindromes?*`, async (route) => {
      if (failNext) {
        failNext = false;
        await route.fulfill({
          status: 503,
          contentType: "application/json",
          body: JSON.stringify({ error: "Database unavailable." }),
        });
      } else {
        await route.continue();
      }
    });

    await page.goto("/");
    const saved = page.getByRole("region", { name: "Saved palindromes" });
    await expect(saved).toContainText("Couldn't load saved palindromes.");
    await expect(saved).not.toContainText("No palindromes saved yet.");

    await saved.getByRole("button", { name: "Retry" }).click();

    await expect(saved.getByRole("listitem")).toHaveText([/Racecar/, /Kayak/]);
    await expect(saved).toContainText("2 saved total");
  });
});
