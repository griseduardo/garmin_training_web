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
