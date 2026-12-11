import { E2E } from "./environment.js";
import { expect, test } from "./fixtures.js";

test.describe("console guard", () => {
  test("fails a test whose second page logs an error", async ({ context }) => {
    test.fail();
    const second = await context.newPage();
    await second.goto("/");
    await second.evaluate(() => console.error("error on a second page"));
  });

  test("fails a test whose page logs a failed console.assert", async ({ page }) => {
    test.fail();
    await page.goto("/");
    await page.evaluate(() => console.assert(false, "assertion in the page"));
  });

  test("fails a test whose page logs an error just after the last step", async ({ page }) => {
    test.fail();
    await page.goto("/");
    await page.evaluate(() => {
      setTimeout(() => console.error("late error"), 50);
    });
  });

  test("fails a test whose page requests a missing asset", async ({ page }) => {
    test.fail();
    await page.goto("/");
    await page.evaluate(() => {
      const script = document.createElement("script");
      script.src = "/definitely-missing-asset.js";
      document.head.append(script);
    });
  });
});

test.describe.serial("database isolation for API-only tests", () => {
  test("a test that saves through the API", async ({ request }) => {
    const response = await request.post(`${E2E.apiUrl}/palindromes`, { data: { word: "level" } });
    expect(response.status()).toBe(201);
  });

  test("the next test still starts from the seeded state", async ({ request }) => {
    const response = await request.get(`${E2E.apiUrl}/palindromes`);
    expect(await response.json()).toMatchObject({ total: 2 });
  });
});
