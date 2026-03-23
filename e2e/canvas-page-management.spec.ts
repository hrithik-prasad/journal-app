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

test.describe("Canvas Page Management", () => {
  test("add blank page via sidebar button", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Add Page Journal");

    const statusBar = page.locator(".h-8.border-t");
    const initialText = await statusBar.getByText(/\d+ pages/).textContent();
    const initialCount = Number.parseInt(
      initialText?.match(/(\d+)/)?.[1] ?? "0",
      10,
    );

    await page.getByRole("button", { name: "Add Page" }).click();

    const updatedText = await statusBar
      .getByText(/\d+ pages/)
      .textContent({ timeout: 5000 });
    const updatedCount = Number.parseInt(
      updatedText?.match(/(\d+)/)?.[1] ?? "0",
      10,
    );

    expect(updatedCount).toBeGreaterThan(initialCount);
  });

  test("new page appears in sidebar after adding", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Sidebar Add Page Journal");

    const sidebar = page.locator("aside").first();
    const initialCount = await sidebar.locator("li").count();

    await page.getByRole("button", { name: "Add Page" }).click();

    await expect(sidebar.locator("li")).toHaveCount(initialCount + 1, {
      timeout: 5000,
    });
  });

  test("switch between pages changes active indicator", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Switch Pages Journal");

    const sidebar = page.locator("aside").first();
    const pages = sidebar.locator("li");
    const count = await pages.count();

    if (count < 2) {
      await page.getByRole("button", { name: "Add Page" }).click();
      await expect(sidebar.locator("li")).toHaveCount(count + 1, {
        timeout: 5000,
      });
    }

    const firstPageBtn = sidebar
      .locator("li")
      .first()
      .locator("button")
      .first();
    const secondPageBtn = sidebar
      .locator("li")
      .nth(1)
      .locator("button")
      .first();

    await firstPageBtn.click();
    await expect(firstPageBtn).toHaveClass(/ring-primary/);

    await secondPageBtn.click();
    await expect(secondPageBtn).toHaveClass(/ring-primary/);
    await expect(firstPageBtn).not.toHaveClass(/ring-primary/);
  });

  test("first page is active by default", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Default Active Page Journal");

    const sidebar = page.locator("aside").first();
    const firstPageBtn = sidebar
      .locator("li")
      .first()
      .locator("button")
      .first();

    await expect(firstPageBtn).toHaveClass(/ring-primary/);
  });

  test("delete page with confirmation reduces page count", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Delete Page Journal");

    await page.getByRole("button", { name: "Add Page" }).click();
    const sidebar = page.locator("aside").first();
    await expect(sidebar.locator("li")).toHaveCount(
      await sidebar.locator("li").count(),
      { timeout: 5000 },
    );

    const countBefore = await sidebar.locator("li").count();

    const secondPage = sidebar.locator("li").nth(1);
    await secondPage.locator("button").first().click({ button: "right" });

    await expect(page.getByRole("button", { name: "Delete" })).toBeVisible();

    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Delete" }).click();

    await expect(sidebar.locator("li")).toHaveCount(countBefore - 1, {
      timeout: 5000,
    });
  });

  test("context menu appears on right-click", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Context Menu Journal");

    const sidebar = page.locator("aside").first();
    const firstPage = sidebar.locator("li").first();

    await firstPage.locator("button").first().click({ button: "right" });

    await expect(page.getByRole("button", { name: "Duplicate" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Delete" })).toBeVisible();
  });

  test("duplicate page increases page count", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Duplicate Page Journal");

    const sidebar = page.locator("aside").first();
    const countBefore = await sidebar.locator("li").count();

    const firstPage = sidebar.locator("li").first();
    await firstPage.locator("button").first().click({ button: "right" });
    await page.getByRole("button", { name: "Duplicate" }).click();

    await expect(sidebar.locator("li")).toHaveCount(countBefore + 1, {
      timeout: 5000,
    });
  });

  test("sidebar shows Pages header with count badge", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Pages Header Journal");

    const sidebar = page.locator("aside").first();
    await expect(sidebar.getByText("Pages")).toBeVisible();
    await expect(sidebar.locator(".rounded-full")).toBeVisible();
  });
});
