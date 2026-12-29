import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("shows the home page heading", async ({ page }) => {
  await expect(
    page.getByRole("heading", { level: 1, name: "To get started, edit the page.tsx file." }),
  ).toBeVisible();
});

test("applies Tailwind styles to the home page", async ({ page }) => {
  const main = page.getByRole("main");

  await expect(main).toHaveCSS("display", "flex");
  await expect(main).toHaveCSS("flex-direction", "column");
});
