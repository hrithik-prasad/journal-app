import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

async function createJournalAndNavigateToCanvas(
  page: Page,
  name: string,
): Promise<void> {
  await page.goto("/journals/new");
  await page.getByText("Start from template").click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByText("Gratitude Journal").click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Journal Name").fill(name);
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Create Journal" }).click();
  await expect(page).toHaveURL(/\/journals\/.*\/canvas/, { timeout: 10000 });
}

test.describe("Canvas Elements", () => {
  test("add text element via toolbar", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Text Element Journal");

    await page.getByRole("button", { name: "Add text" }).click();

    const rightSidebar = page.locator("aside").last();
    await expect(
      rightSidebar.locator("p", { hasText: /^Text$/i }),
    ).toBeVisible();
  });

  test("add writing lines element via toolbar", async ({ page }) => {
    await createJournalAndNavigateToCanvas(
      page,
      "Writing Lines Element Journal",
    );

    await page.getByRole("button", { name: "Add writing lines" }).click();

    const rightSidebar = page.locator("aside").last();
    await expect(
      rightSidebar.locator("p", { hasText: /^Writing Lines$/i }),
    ).toBeVisible();
  });

  test("add shape via shapes dropdown", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Shape Element Journal");

    await page.getByRole("button", { name: "Shapes" }).click();
    await page.getByRole("button", { name: "Rectangle" }).click();

    const rightSidebar = page.locator("aside").last();
    await expect(
      rightSidebar.locator("p", { hasText: /^Shape$/i }),
    ).toBeVisible();
  });

  test("shapes dropdown shows all shape options", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Shapes Dropdown Journal");

    await page.getByRole("button", { name: "Shapes" }).click();

    await expect(page.getByRole("button", { name: "Rectangle" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Circle" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Line" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Divider" })).toBeVisible();
  });

  test("properties panel shows page properties when nothing selected", async ({
    page,
  }) => {
    await createJournalAndNavigateToCanvas(page, "Page Props Journal");

    await page.keyboard.press("Escape");

    const rightSidebar = page.locator("aside").last();
    await expect(
      rightSidebar.locator("p", { hasText: /^Page$/i }),
    ).toBeVisible();
  });

  test("undo button is disabled initially", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Undo Initial Journal");

    await expect(page.getByRole("button", { name: "Undo" })).toBeDisabled();
  });

  test("undo button becomes enabled after adding element", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Undo Enable Journal");

    await page.getByRole("button", { name: "Add text" }).click();

    await expect(page.getByRole("button", { name: "Undo" })).not.toBeDisabled();
  });

  test("undo removes added element and enables redo", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Undo Redo Journal");

    await page.getByRole("button", { name: "Add text" }).click();
    const rightSidebar = page.locator("aside").last();
    await expect(
      rightSidebar.locator("p", { hasText: /^Text$/i }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Undo" }).click();

    await expect(
      rightSidebar.locator("p", { hasText: /^Page$/i }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Redo" })).not.toBeDisabled();
  });

  test("redo restores element after undo", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Redo Restore Journal");

    await page.getByRole("button", { name: "Add text" }).click();
    await page.getByRole("button", { name: "Undo" }).click();
    await page.getByRole("button", { name: "Redo" }).click();

    const rightSidebar = page.locator("aside").last();
    await expect(
      rightSidebar.locator("p", { hasText: /^Text$/i }),
    ).toBeVisible();
  });

  test("redo button is disabled initially", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Redo Initial Journal");

    await expect(page.getByRole("button", { name: "Redo" })).toBeDisabled();
  });

  test("canvas element is rendered as HTML canvas", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Canvas Element Journal");

    const canvas = page.locator("canvas").first();
    await expect(canvas).toBeVisible();
    const box = await canvas.boundingBox();
    expect(box?.width).toBeGreaterThan(0);
    expect(box?.height).toBeGreaterThan(0);
  });
});
