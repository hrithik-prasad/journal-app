import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

async function createJournalAndNavigateToCanvas(
  page: Page,
  name: string,
): Promise<string> {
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

  const url = page.url();
  const slug = url.match(/\/journals\/([^/]+)\/canvas/)?.[1] ?? "";
  return slug;
}

test.describe("Canvas PDF Export", () => {
  test("export dialog opens from toolbar", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Export Dialog Journal");

    await page.getByRole("button", { name: "Export PDF" }).click();

    await expect(
      page.getByRole("dialog", { name: "Export PDF" }),
    ).toBeVisible();
  });

  test("export dialog shows journal name", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Export Name Display Journal");

    await page.getByRole("button", { name: "Export PDF" }).click();

    await expect(
      page.getByRole("dialog").getByText("Export Name Display Journal"),
    ).toBeVisible();
  });

  test("export dialog shows page count", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Export Page Count Journal");

    await page.getByRole("button", { name: "Export PDF" }).click();

    await expect(
      page.getByRole("dialog").locator("span", { hasText: /^\d+$/ }).first(),
    ).toBeVisible();
  });

  test("export dialog shows trim size", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Export Trim Size Journal");

    await page.getByRole("button", { name: "Export PDF" }).click();

    await expect(
      page.getByRole("dialog").getByText("Standard 6x9"),
    ).toBeVisible();
  });

  test("export dialog shows dimensions", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Export Dimensions Journal");

    await page.getByRole("button", { name: "Export PDF" }).click();

    await expect(
      page.getByRole("dialog").getByText("Dimensions"),
    ).toBeVisible();
  });

  test("export dialog opens with Cmd+E", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Export Shortcut Journal");

    await page.keyboard.press("Meta+e");

    await expect(
      page.getByRole("dialog", { name: "Export PDF" }),
    ).toBeVisible();
  });

  test("export dialog can be dismissed", async ({ page }) => {
    await createJournalAndNavigateToCanvas(page, "Export Dismiss Journal");

    await page.getByRole("button", { name: "Export PDF" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();

    await page.getByRole("button", { name: "Close" }).click();

    await expect(page.getByRole("dialog")).not.toBeVisible();
  });

  test("export produces downloadable PDF", async ({ page, request }) => {
    const slug = await createJournalAndNavigateToCanvas(
      page,
      "Export PDF Download Journal",
    );

    const response = await request.get(`/journals/${slug}/export`);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe("application/pdf");

    const body = await response.body();
    expect(body.length).toBeGreaterThan(1000);
  });

  test("export dialog has Export PDF action button", async ({ page }) => {
    await createJournalAndNavigateToCanvas(
      page,
      "Export Action Button Journal",
    );

    await page.getByRole("button", { name: "Export PDF" }).click();

    const dialog = page.getByRole("dialog");
    await expect(
      dialog.getByRole("button", { name: "Export PDF" }),
    ).toBeVisible();
  });
});
