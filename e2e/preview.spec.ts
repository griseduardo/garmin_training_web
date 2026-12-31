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
