import { expect, test } from "@playwright/test";

test.describe("Journal PDF Export", () => {
  test("export route returns a PDF", async ({ page, request }) => {
    // First create a journal
    await page.goto("/journals/new");
    await page.getByText("Gratitude Journal").click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByLabel("Journal Name").fill("Export Test");
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Create Journal" }).click();

    await expect(page).toHaveURL(/\/journals\/export-test/);

    // Hit the export route
    const response = await request.get("/journals/export-test/export");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe("application/pdf");

    const body = await response.body();
    expect(body.length).toBeGreaterThan(1000);
  });

  test("print page renders without nav bar", async ({ page }) => {
    // Create journal first
    await page.goto("/journals/new");
    await page.getByText("Gratitude Journal").click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByLabel("Journal Name").fill("Print Test");
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Create Journal" }).click();

    await expect(page).toHaveURL(/\/journals\/print-test/);

    // Navigate to print page directly
    await page.goto("/journals/print-test/print");

    // The nav should NOT be visible (print layout strips it)
    const nav = page.locator("nav");
    await expect(nav).toHaveCount(0);
  });
});
