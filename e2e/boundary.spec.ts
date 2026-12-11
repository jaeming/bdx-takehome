import { expect, test } from "./fixtures.js";

test.describe("the API's limits reach the user", () => {
  test.use({ expectedConsoleErrors: [/status of 400/] });

  test("a palindrome longer than 500 characters is refused with the reason", async ({ page }) => {
    const half = "ab".repeat(125);
    const tooLong = `${half}z${[...half].reverse().join("")}`;
    expect(tooLong.length).toBe(501);

    await page.goto("/");
    const input = page.getByRole("textbox", { name: "Word or phrase" });
    await input.click();
    await input.evaluate((element, text) => {
      const data = new DataTransfer();
      data.setData("text", text);
      element.dispatchEvent(
        new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }),
      );
    }, tooLong);

    await page.getByRole("button", { name: "Save palindrome" }).click();

    await expect(page.getByRole("alert")).toContainText("Word must be at most 500 characters.");
  });
});
