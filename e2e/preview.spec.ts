import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/components/preview");
});

test("warns that the preview data is a sample", async ({ page }) => {
  const notice = page.getByText("Dados de exemplo. Não são atividades reais.", { exact: true });
  const firstComponent = page.getByRole("main").getByRole("heading", { level: 2 }).first();

  await expect(notice).toBeVisible();

  const noticeBox = await notice.boundingBox();
  const componentBox = await firstComponent.boundingBox();
  expect(noticeBox!.y + noticeBox!.height).toBeLessThan(componentBox!.y);
});

test("keeps the bar tooltip inside its card on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const chart = page.getByRole("group", { name: "Distância por mês" });
  const card = page.locator("section").filter({ has: chart });

  for (const name of ["Jan: 82 km", "Dez: 63 km"]) {
    await chart.getByRole("img", { name }).hover();
    const tooltip = page.getByRole("tooltip");
    await expect(tooltip).toHaveText(name);

    const cardBox = await card.boundingBox();
    const tooltipBox = await tooltip.boundingBox();
    expect(tooltipBox!.x).toBeGreaterThanOrEqual(cardBox!.x);
    expect(tooltipBox!.x + tooltipBox!.width).toBeLessThanOrEqual(cardBox!.x + cardBox!.width);
  }
});

test("shows the five components in the preview", async ({ page }) => {
  const response = await page.goto("/components/preview");

  expect(response?.status()).toBe(200);
  await expect(page.getByRole("banner")).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Card" })).toBeVisible();
  await expect(page.getByRole("group", { name: "Distância por mês" })).toBeVisible();
  await expect(page.getByRole("group", { name: "Distância por atividade" })).toBeVisible();
  await expect(page.getByRole("contentinfo")).toBeVisible();
});

test("keeps the page within a mobile window and scrolls the wide chart inside its card", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });

  for (const address of ["/", "/unknown-address", "/components/preview"]) {
    await page.goto(address);
    const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(pageWidth).toBeLessThanOrEqual(375);
  }

  const december = page.getByRole("img", { name: "Dez: 63 km" });
  await expect(december).not.toBeInViewport();
  await december.scrollIntoViewIfNeeded();
  await expect(december).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => window.scrollX)).toBe(0);
});

test("stacks the charts on mobile and places them side by side on desktop", async ({ page }) => {
  const cardOf = (title: string) =>
    page.locator("section").filter({ has: page.getByRole("heading", { name: title, exact: true }) });
  const boxesOfCards = async () => ({
    card: (await cardOf("Card").boundingBox())!,
    bars: (await cardOf("Distância por mês").boundingBox())!,
    pie: (await cardOf("Distância por atividade").boundingBox())!,
  });

  await page.setViewportSize({ width: 375, height: 812 });
  const mobile = await boxesOfCards();
  expect(mobile.bars.x).toBe(mobile.card.x);
  expect(mobile.pie.x).toBe(mobile.card.x);
  expect(mobile.bars.y).toBeGreaterThanOrEqual(mobile.card.y + mobile.card.height);
  expect(mobile.pie.y).toBeGreaterThanOrEqual(mobile.bars.y + mobile.bars.height);

  await page.setViewportSize({ width: 1280, height: 800 });
  const desktop = await boxesOfCards();
  expect(desktop.pie.y).toBe(desktop.bars.y);
  expect(desktop.pie.x).toBeGreaterThanOrEqual(desktop.bars.x + desktop.bars.width);
});

const themes = [
  {
    colorScheme: "light",
    header: "rgb(30, 64, 175)",
    footer: "rgb(239, 246, 255)",
    card: "rgb(255, 255, 255)",
    cardBorder: "rgb(191, 219, 254)",
    cardTitle: "rgb(30, 58, 138)",
    mainText: "rgb(23, 32, 51)",
    secondaryText: "rgb(82, 96, 119)",
    bar: "rgb(37, 99, 235)",
    slices: ["rgb(37, 125, 224)", "rgb(244, 114, 48)", "rgb(0, 184, 148)", "rgb(242, 166, 0)"],
  },
  {
    colorScheme: "dark",
    header: "rgb(23, 37, 84)",
    footer: "rgb(15, 26, 48)",
    card: "rgb(17, 28, 51)",
    cardBorder: "rgb(30, 58, 138)",
    cardTitle: "rgb(191, 219, 254)",
    mainText: "rgb(226, 232, 240)",
    secondaryText: "rgb(163, 177, 201)",
    bar: "rgb(59, 130, 246)",
    slices: ["rgb(51, 140, 237)", "rgb(231, 102, 36)", "rgb(0, 168, 136)", "rgb(210, 142, 5)"],
  },
] as const;

for (const theme of themes) {
  test(`uses the design colors in the ${theme.colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme.colorScheme });
    const title = page.getByRole("heading", { level: 2, name: "Card" });
    const card = page.locator("section").filter({ has: title });

    await expect(page.getByRole("banner")).toHaveCSS("background-color", theme.header);
    await expect(page.getByRole("contentinfo")).toHaveCSS("background-color", theme.footer);
    await expect(card).toHaveCSS("background-color", theme.card);
    await expect(card).toHaveCSS("border-top-color", theme.cardBorder);
    await expect(card).toHaveCSS("color", theme.mainText);
    await expect(title).toHaveCSS("color", theme.cardTitle);
    await expect(page.getByText("km", { exact: true })).toHaveCSS("color", theme.secondaryText);
    await expect(page.getByTestId("bar").first()).toHaveCSS("fill", theme.bar);

    for (const [index, color] of theme.slices.entries()) {
      await expect(page.getByTestId("slice").nth(index)).toHaveCSS("fill", color);
    }
  });
}
