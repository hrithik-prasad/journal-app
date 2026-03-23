import { expect, test } from "@playwright/test";

test.describe("Canvas Creation Flows", () => {
  test("start from template creates journal with canvas data", async ({
    page,
  }) => {
    await page.goto("/journals/new");
    await page.getByText("Start from template").click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByText("Gratitude Journal").click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByLabel("Journal Name").fill("Template Canvas Journal");
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Create Journal" }).click();

    await expect(page).toHaveURL(
      /\/journals\/template-canvas-journal\/canvas/,
      { timeout: 10000 },
    );

    const sidebar = page.locator("aside").first();
    await expect(sidebar.locator("li").first()).toBeVisible();

    const canvas = page.locator("canvas").first();
    await expect(canvas).toBeVisible();
    const box = await canvas.boundingBox();
    expect(box?.width).toBeGreaterThan(0);
    expect(box?.height).toBeGreaterThan(0);
  });

  test("start blank creates journal with empty canvas", async ({ page }) => {
    await page.goto("/journals/new");
    await page.getByText("Start blank").click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByLabel("Journal Name").fill("Blank Canvas Journal");
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Create Journal" }).click();

    await expect(page).toHaveURL(/\/journals\/blank-canvas-journal\/canvas/, {
      timeout: 10000,
    });

    await expect(page.getByText(/1 pages/)).toBeVisible();
  });

  test("start blank flow skips preset step", async ({ page }) => {
    await page.goto("/journals/new");
    await page.getByText("Start blank").click();
    await page.getByRole("button", { name: "Next" }).click();

    await expect(page.getByLabel("Journal Name")).toBeVisible();
    await expect(page.getByText("Choose a Preset")).not.toBeVisible();
  });

  test("start from template flow shows preset step", async ({ page }) => {
    await page.goto("/journals/new");
    await page.getByText("Start from template").click();
    await page.getByRole("button", { name: "Next" }).click();

    await expect(page.getByText("Choose a Preset")).toBeVisible();
  });

  test("preset selection pre-fills journal name", async ({ page }) => {
    await page.goto("/journals/new");
    await page.getByText("Start from template").click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByText("Gratitude Journal").click();
    await page.getByRole("button", { name: "Next" }).click();

    const nameInput = page.getByLabel("Journal Name");
    const value = await nameInput.inputValue();
    expect(value.length).toBeGreaterThan(0);
  });

  test("old editor route redirects to canvas", async ({ page }) => {
    await page.goto("/journals/new");
    await page.getByText("Start from template").click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByText("Gratitude Journal").click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByLabel("Journal Name").fill("Redirect Old Route Journal");
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Create Journal" }).click();
    await expect(page).toHaveURL(/\/journals\/.*\/canvas/, {
      timeout: 10000,
    });

    const currentUrl = page.url();
    const slug = currentUrl.match(/\/journals\/([^/]+)\/canvas/)?.[1];
    expect(slug).toBeTruthy();

    await page.goto(`/journals/${slug}`);

    await expect(page).toHaveURL(`/journals/${slug}/canvas`, {
      timeout: 10000,
    });
  });

  test("design editor route redirects to canvas", async ({ page }) => {
    await page.goto("/journals/new");
    await page.getByText("Start from template").click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByText("Gratitude Journal").click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByLabel("Journal Name").fill("Redirect Design Route Journal");
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Create Journal" }).click();
    await expect(page).toHaveURL(/\/journals\/.*\/canvas/, {
      timeout: 10000,
    });

    const currentUrl = page.url();
    const slug = currentUrl.match(/\/journals\/([^/]+)\/canvas/)?.[1];
    expect(slug).toBeTruthy();

    await page.goto(`/journals/${slug}/design`);

    await expect(page).toHaveURL(`/journals/${slug}/canvas`, {
      timeout: 10000,
    });
  });

  test("wizard shows all steps in sequence", async ({ page }) => {
    await page.goto("/journals/new");

    await expect(page.getByText("How would you like to start?")).toBeVisible();

    await page.getByText("Start from template").click();
    await page.getByRole("button", { name: "Next" }).click();

    await expect(page.getByText("Choose a Preset")).toBeVisible();

    await page.getByText("Gratitude Journal").click();
    await page.getByRole("button", { name: "Next" }).click();

    await expect(page.getByText("Name Your Journal")).toBeVisible();

    await page.getByLabel("Journal Name").fill("Step Sequence Journal");
    await page.getByRole("button", { name: "Next" }).click();

    await expect(page.getByText("Choose Trim Size")).toBeVisible();

    await page.getByRole("button", { name: "Next" }).click();

    await expect(page.getByText("Choose Color Collection")).toBeVisible();
  });

  test("wizard Back button works from details step", async ({ page }) => {
    await page.goto("/journals/new");
    await page.getByText("Start from template").click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByText("Gratitude Journal").click();
    await page.getByRole("button", { name: "Next" }).click();

    await expect(page.getByText("Name Your Journal")).toBeVisible();

    await page.getByRole("button", { name: "Back" }).click();

    await expect(page.getByText("Choose a Preset")).toBeVisible();
  });
});
