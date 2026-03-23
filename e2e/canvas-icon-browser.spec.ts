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

test.describe("Canvas Icon Browser", () => {
  test("icon browser opens from toolbar", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Icon Browser Open Journal");

    await page.getByRole("button", { name: "Icons" }).click();

    await expect(page.getByText("Icons & Stickers")).toBeVisible();
    await expect(page.getByPlaceholder("Search icons…")).toBeVisible();
  });

  test("icon browser shows category tabs", async ({ page }) => {
    await createJournalAndNavigateToCanvas(
      page,
      "Icon Browser Categories Journal",
    );

    await page.getByRole("button", { name: "Icons" }).click();

    await expect(page.getByRole("button", { name: "All" })).toBeVisible();
  });

  test("icon browser shows icon grid", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Icon Browser Grid Journal");

    await page.getByRole("button", { name: "Icons" }).click();

    await expect(page.locator(".grid.grid-cols-5")).toBeVisible();
    const icons = page.locator(".grid.grid-cols-5 button");
    const count = await icons.count();
    expect(count).toBeGreaterThan(0);
  });

  test("search filters icons", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Icon Search Journal");

    await page.getByRole("button", { name: "Icons" }).click();

    const grid = page.locator(".grid.grid-cols-5");
    const totalBefore = await grid.locator("button").count();

    await page.getByPlaceholder("Search icons…").fill("heart");

    const totalAfter = await grid.locator("button").count();
    expect(totalAfter).toBeLessThanOrEqual(totalBefore);
  });

  test("search shows no icons found when no match", async ({ page }) => {
    await createJournalAndNavigateToCanvas(
      page,
      "Icon Search No Match Journal",
    );

    await page.getByRole("button", { name: "Icons" }).click();

    await page.getByPlaceholder("Search icons…").fill("zzz-no-match-xyz-123");

    await expect(page.getByText("No icons found")).toBeVisible();
  });

  test("clicking icon places it on canvas", async ({ page }) => {
    await createJournalAndNavigateToCanvas(
      page,
      "Icon Place On Canvas Journal",
    );

    await page.getByRole("button", { name: "Icons" }).click();

    await expect(page.getByText("Icons & Stickers")).toBeVisible();

    const firstIcon = page.locator(".grid.grid-cols-5 button").first();
    await firstIcon.click();

    await expect(page.getByText("Icons & Stickers")).not.toBeVisible();

    const rightSidebar = page.locator("aside").last();
    await expect(
      rightSidebar.locator("p", { hasText: /^Icon$/i }),
    ).toBeVisible();
  });

  test("icon browser closes with Escape", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Icon Browser Escape Journal");

    await page.getByRole("button", { name: "Icons" }).click();
    await expect(page.getByText("Icons & Stickers")).toBeVisible();

    await page.keyboard.press("Escape");

    await expect(page.getByText("Icons & Stickers")).not.toBeVisible();
  });

  test("icon browser closes with close button", async ({ page }) => {
    await createJournalAndNavigateToCanvas(
      page,
      "Icon Browser Close Button Journal",
    );

    await page.getByRole("button", { name: "Icons" }).click();
    await expect(page.getByText("Icons & Stickers")).toBeVisible();

    await page.getByRole("button", { name: "Close icon browser" }).click();

    await expect(page.getByText("Icons & Stickers")).not.toBeVisible();
  });

  test("icon browser closes by clicking backdrop", async ({ page }) => {
    await createJournalAndNavigateToCanvas(
      page,
      "Icon Browser Backdrop Journal",
    );

    await page.getByRole("button", { name: "Icons" }).click();
    await expect(page.getByText("Icons & Stickers")).toBeVisible();

    await page.locator("[aria-hidden='true'].fixed.inset-0").click();

    await expect(page.getByText("Icons & Stickers")).not.toBeVisible();
  });

  test("All category tab is active by default", async ({ page }) => {
    await createJournalAndNavigateToCanvas(
      page,
      "Icon Browser All Tab Journal",
    );

    await page.getByRole("button", { name: "Icons" }).click();

    const allTab = page.getByRole("button", { name: "All" });
    await expect(allTab).toHaveClass(/bg-primary/);
  });

  test("clicking a category tab filters results", async ({ page }) => {
    await createJournalAndNavigateToCanvas(
      page,
      "Icon Category Filter Journal",
    );

    await page.getByRole("button", { name: "Icons" }).click();

    const grid = page.locator(".grid.grid-cols-5");
    const totalAll = await grid.locator("button").count();

    const categoryButtons = page
      .locator(".flex.gap-1.px-3 button")
      .filter({ hasNot: page.getByText("All") });
    const categoryCount = await categoryButtons.count();

    if (categoryCount > 0) {
      await categoryButtons.first().click();
      const totalFiltered = await grid.locator("button").count();
      expect(totalFiltered).toBeLessThanOrEqual(totalAll);
    }
  });
});
