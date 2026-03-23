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

test.describe("Canvas Editor", () => {
  test("canvas editor loads with three-panel layout", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Layout Test Journal");

    await expect(page.getByRole("button", { name: "Undo" })).toBeVisible();
    await expect(page.locator("aside").first()).toBeVisible();
    await expect(page.locator("aside").last()).toBeVisible();
    await expect(page.locator(".h-8.border-t")).toBeVisible();
    await expect(page.getByText("Canvas Editor")).toBeVisible();
  });

  test("journal name shown in title bar", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Name Display Journal");

    await expect(page.getByText("Name Display Journal")).toBeVisible();
  });

  test("Canvas Editor text visible in title bar", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Title Bar Journal");

    await expect(page.getByText("Canvas Editor")).toBeVisible();
  });

  test("canvas shows correct trim size label in status bar", async ({
    page,
  }) => {
    await createJournalAndNavigateToCanvas(page, "Trim Size Journal");

    await expect(page.getByText("Standard 6x9")).toBeVisible();
  });

  test("status bar shows page count", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Page Count Journal");

    await expect(page.getByText(/\d+ pages/)).toBeVisible();
  });

  test("page list shows all journal pages", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Page List Journal");

    const sidebar = page.locator("aside").first();
    await expect(sidebar.locator("li").first()).toBeVisible();
  });

  test("clicking different pages changes active state", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Page Switch Journal");

    const sidebar = page.locator("aside").first();
    const pages = sidebar.locator("li");
    const count = await pages.count();

    if (count > 1) {
      await pages.nth(1).click();
      await expect(pages.nth(1).locator("button").first()).toHaveClass(
        /ring-primary/,
      );
    }
  });

  test("zoom controls work", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Zoom Controls Journal");

    const zoomDisplay = page
      .locator(".flex.items-center.gap-1.bg-muted span")
      .first();
    const initialZoom = await zoomDisplay.textContent();

    await page.getByRole("button", { name: "Zoom in" }).first().click();
    const increasedZoom = await zoomDisplay.textContent();
    expect(increasedZoom).not.toBe(initialZoom);

    await page.getByRole("button", { name: "Zoom out" }).first().click();
    const decreasedZoom = await zoomDisplay.textContent();
    expect(decreasedZoom).toBe(initialZoom);
  });

  test("zoom does not go below 50%", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Zoom Min Journal");

    const zoomOutBtn = page.getByRole("button", { name: "Zoom out" }).first();
    for (let i = 0; i < 10; i++) {
      await zoomOutBtn.click();
    }

    const zoomDisplay = page
      .locator(".flex.items-center.gap-1.bg-muted span")
      .first();
    const zoomText = await zoomDisplay.textContent();
    const zoomValue = Number.parseInt(zoomText ?? "0", 10);
    expect(zoomValue).toBeGreaterThanOrEqual(50);
  });

  test("zoom does not go above 150%", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Zoom Max Journal");

    const zoomInBtn = page.getByRole("button", { name: "Zoom in" }).first();
    for (let i = 0; i < 10; i++) {
      await zoomInBtn.click();
    }

    const zoomDisplay = page
      .locator(".flex.items-center.gap-1.bg-muted span")
      .first();
    const zoomText = await zoomDisplay.textContent();
    const zoomValue = Number.parseInt(zoomText ?? "200", 10);
    expect(zoomValue).toBeLessThanOrEqual(150);
  });

  test("toolbar shows all tool buttons", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Toolbar Buttons Journal");

    await expect(page.getByRole("button", { name: "Undo" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Redo" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Select" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Add text" })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Add writing lines" }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Shapes" })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Export PDF" }),
    ).toBeVisible();
  });

  test("save status shows Saved initially", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Save Status Journal");

    await expect(page.getByText("Saved")).toBeVisible();
  });
});
