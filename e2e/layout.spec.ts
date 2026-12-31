import { expect, test } from "@playwright/test";

const unknownAddress = "/unknown-address";

test("shows the header and the footer on every page", async ({ page }) => {
  for (const address of ["/", "/components/preview", unknownAddress]) {
    await page.goto(address);

    const header = page.getByRole("banner");
    const footer = page.getByRole("contentinfo");
    await expect(header).toBeVisible();
    await expect(footer).toBeVisible();

    const headerBox = await header.boundingBox();
    const footerBox = await footer.boundingBox();
    const documentHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    expect(headerBox?.y).toBe(0);
    expect(footerBox!.y + footerBox!.height).toBeCloseTo(documentHeight, 0);
  }
});

test("opens the home page from the app name", async ({ page }) => {
  await page.goto(unknownAddress);
  await page.getByRole("link", { name: "Garmin Training" }).click();

  await expect(page).toHaveURL("/");
});

test("opens the dashboard from the Dashboard link", async ({ page }) => {
  await page.goto(unknownAddress);
  await page.getByRole("link", { name: "Dashboard" }).click();

  await expect(page).toHaveURL("/");
});

test("underlines the Dashboard link only on the dashboard", async ({ page }) => {
  const dashboardLink = page.getByRole("link", { name: "Dashboard" });

  await page.goto("/");
  await expect(dashboardLink).toHaveCSS("border-bottom-color", "rgb(255, 255, 255)");

  await page.goto(unknownAddress);
  await expect(dashboardLink).toHaveCSS("border-bottom-color", "rgba(0, 0, 0, 0)");
});

test("shows the app name in the browser tab", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("Garmin Training");
});

test("declares Brazilian Portuguese as the page language", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.getByRole("navigation", { name: "Navegação principal" })).toBeVisible();
});

const themes = [
  {
    name: "uses the light colors by default",
    colorScheme: "light",
    page: "rgb(245, 248, 253)",
    header: "rgb(30, 64, 175)",
    footer: "rgb(239, 246, 255)",
    footerText: "rgb(30, 58, 138)",
  },
  {
    name: "follows the dark system preference",
    colorScheme: "dark",
    page: "rgb(11, 18, 32)",
    header: "rgb(23, 37, 84)",
    footer: "rgb(15, 26, 48)",
    footerText: "rgb(191, 219, 254)",
  },
] as const;

for (const theme of themes) {
  test(theme.name, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme.colorScheme });
    await page.goto("/");

    const footer = page.getByRole("contentinfo");
    await expect(page.locator("body")).toHaveCSS("background-color", theme.page);
    await expect(page.getByRole("banner")).toHaveCSS("background-color", theme.header);
    await expect(page.getByRole("banner")).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(footer).toHaveCSS("background-color", theme.footer);
    await expect(footer).toHaveCSS("color", theme.footerText);
  });
}
