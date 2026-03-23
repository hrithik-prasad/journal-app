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

test.describe("Canvas Keyboard Shortcuts", () => {
  test("Escape deselects all elements", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Escape Deselect Journal");

    await page.getByRole("button", { name: "Add text" }).click();

    const rightSidebar = page.locator("aside").last();
    await expect(
      rightSidebar.locator("p", { hasText: /^Text$/i }),
    ).toBeVisible();

    await page.keyboard.press("Escape");

    await expect(
      rightSidebar.locator("p", { hasText: /^Page$/i }),
    ).toBeVisible();
  });

  test("Cmd+Z undoes last action", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Cmd+Z Undo Journal");

    await page.getByRole("button", { name: "Add text" }).click();
    const rightSidebar = page.locator("aside").last();
    await expect(
      rightSidebar.locator("p", { hasText: /^Text$/i }),
    ).toBeVisible();

    await page.keyboard.press("Meta+z");

    await expect(
      rightSidebar.locator("p", { hasText: /^Page$/i }),
    ).toBeVisible();
  });

  test("Cmd+Shift+Z redoes after undo", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Cmd+Shift+Z Redo Journal");

    await page.getByRole("button", { name: "Add text" }).click();
    await page.keyboard.press("Meta+z");

    const rightSidebar = page.locator("aside").last();
    await expect(
      rightSidebar.locator("p", { hasText: /^Page$/i }),
    ).toBeVisible();

    await page.keyboard.press("Meta+Shift+z");

    await expect(
      rightSidebar.locator("p", { hasText: /^Text$/i }),
    ).toBeVisible();
  });

  test("Cmd+E opens export dialog", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Cmd+E Export Journal");

    await page.keyboard.press("Meta+e");

    await expect(
      page.getByRole("dialog", { name: "Export PDF" }),
    ).toBeVisible();
  });

  test("v key activates select tool", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "V Select Tool Journal");

    await page.getByRole("button", { name: "Add text" }).click();

    await page.keyboard.press("v");

    await expect(page.getByRole("button", { name: "Select" })).toHaveAttribute(
      "data-variant",
      "default",
    );
  });

  test("t key adds text element", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "T Text Tool Journal");

    await page.keyboard.press("t");

    const rightSidebar = page.locator("aside").last();
    await expect(
      rightSidebar.locator("p", { hasText: /^Text$/i }),
    ).toBeVisible();
  });

  test("Cmd+S triggers save", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Cmd+S Save Journal");

    await page.getByRole("button", { name: "Add text" }).click();

    await page.keyboard.press("Meta+s");

    await expect(page.getByText("Saved")).toBeVisible({ timeout: 5000 });
  });

  test("Delete key removes selected element", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Delete Key Journal");

    await page.getByRole("button", { name: "Add text" }).click();

    const rightSidebar = page.locator("aside").last();
    await expect(
      rightSidebar.locator("p", { hasText: /^Text$/i }),
    ).toBeVisible();

    await page.keyboard.press("Delete");

    await expect(
      rightSidebar.locator("p", { hasText: /^Page$/i }),
    ).toBeVisible();
  });

  test("Backspace key removes selected element", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Backspace Key Journal");

    await page.getByRole("button", { name: "Add writing lines" }).click();

    const rightSidebar = page.locator("aside").last();
    await expect(
      rightSidebar.locator("p", { hasText: /^Writing Lines$/i }),
    ).toBeVisible();

    await page.keyboard.press("Backspace");

    await expect(
      rightSidebar.locator("p", { hasText: /^Page$/i }),
    ).toBeVisible();
  });
});
