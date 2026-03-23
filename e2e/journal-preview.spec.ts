import { expect, test } from "@playwright/test";

test.describe("Journal Preview", () => {
  test("dashboard loads and shows create button", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Musk Journal")).toBeVisible();
    await expect(
      page.getByRole("link", { name: /new journal/i }),
    ).toBeVisible();
  });

  test("create journal flow completes", async ({ page }) => {
    await page.goto("/journals/new");
    await expect(page.getByText("Create a New Journal")).toBeVisible();

    // Select preset
    await page.getByText("Gratitude Journal").click();
    await page.getByRole("button", { name: "Next" }).click();

    // Name step
    await expect(page.getByLabel("Journal Name")).toBeVisible();
    await page.getByLabel("Journal Name").fill("E2E Test Journal");
    await page.getByRole("button", { name: "Next" }).click();

    // Trim size
    await page.getByRole("button", { name: "Next" }).click();

    // Collection
    await page.getByRole("button", { name: "Create Journal" }).click();

    // Should redirect to editor
    await expect(page).toHaveURL(/\/journals\/e2e-test-journal/);
  });

  test("preview page renders pages", async ({ page }) => {
    // First create a journal
    await page.goto("/journals/new");
    await page.getByText("Gratitude Journal").click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByLabel("Journal Name").fill("Preview Test");
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Create Journal" }).click();

    await expect(page).toHaveURL(/\/journals\/preview-test/);

    // Navigate to preview
    await page.getByRole("link", { name: "Preview All" }).click();
    await expect(page.getByText("Full Preview")).toBeVisible();
    await expect(page.getByText(/\d+ pages/)).toBeVisible();
  });
});
