import { expect, test, type Page } from "@playwright/test";
import {
  activitiesInEveryMonth,
  detailedActivities,
  privateTexts,
  setBackendScenario,
} from "./support/backendScenario";
import { stubBackendURL } from "./support/servers";

test("shows the distance of each activity type read from the backend", async ({ page, request }) => {
  await setBackendScenario(request, { body: detailedActivities });
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Distância por atividade" })).toBeVisible();
  await expect(page.getByRole("img", { name: "running: 7,5 km (75%)" })).toBeVisible();
  await expect(page.getByRole("img", { name: "cycling: 2,5 km (25%)" })).toBeVisible();
});

const insideLargestSlice = { x: 120, y: 100 };

test("shows the percentage in the legend and the kilometres in the tooltip", async ({ page, request }) => {
  await setBackendScenario(request, { body: detailedActivities });
  await page.goto("/");

  await page.getByRole("img", { name: /^running/ }).hover({ position: insideLargestSlice });
  await expect(page.getByRole("tooltip")).toHaveText("running: 7,5 km (75%)");
  await expect(page.getByRole("main").getByRole("listitem")).toHaveText(["running75%", "cycling25%"]);
});

test("shows the dashboard heading and the two chart cards", async ({ page, request }) => {
  await setBackendScenario(request, { body: detailedActivities });
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2 })).toHaveText([
    "Distância por atividade",
    "Distância por mês",
  ]);
  await expect(page.getByText("To get started")).toHaveCount(0);
});

test("keeps the pie when the current year has no activities", async ({ page, request }) => {
  await setBackendScenario(request, { body: detailedActivities });
  await page.goto("/");

  const cards = page.getByRole("main").locator("section");
  await expect(cards.filter({ hasText: "Distância por atividade" }).getByRole("img")).toHaveCount(2);
  await expect(cards.filter({ hasText: "Distância por mês" })).toContainText("Sem dados para exibir");
});

test("stacks the dashboard cards on mobile and places them side by side on desktop", async ({
  page,
  request,
}) => {
  await setBackendScenario(request, { body: activitiesInEveryMonth });
  await page.goto("/");
  await expect(page.getByRole("group", { name: "Distância por mês" })).toBeVisible();
  const cards = page.getByRole("main").locator("section:visible");
  await expect(cards).toHaveCount(2);
  const [activityCard, monthCard] = await cards.all();

  await page.setViewportSize({ width: 375, height: 800 });
  const [mobileActivity, mobileMonth] = [await activityCard.boundingBox(), await monthCard.boundingBox()];
  const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(mobileMonth!.x).toBe(mobileActivity!.x);
  expect(mobileMonth!.y).toBeGreaterThanOrEqual(mobileActivity!.y + mobileActivity!.height);
  expect(documentWidth).toBe(375);

  await page.setViewportSize({ width: 1280, height: 800 });
  const [desktopActivity, desktopMonth] = [await activityCard.boundingBox(), await monthCard.boundingBox()];
  expect(desktopMonth!.y).toBe(desktopActivity!.y);
  expect(desktopMonth!.x).toBeGreaterThanOrEqual(desktopActivity!.x + desktopActivity!.width);
});

for (const width of [375, 768, 1024, 1280]) {
  test(`fits the twelve months in the card without scrolling at ${width} px`, async ({ page, request }) => {
    await page.setViewportSize({ width, height: 800 });
    await setBackendScenario(request, { body: activitiesInEveryMonth });
    await page.goto("/");

    const chart = page.getByRole("group", { name: "Distância por mês" });
    const scrollBox = chart.locator("..");
    const overflow = () => scrollBox.evaluate((box) => box.scrollWidth - box.clientWidth);
    await expect.poll(overflow).toBe(0);

    const values = chart.getByText(/^1\d\d,5$/);
    await expect(values).toHaveCount(12);
    const boxes = await Promise.all((await values.all()).map((value) => value.boundingBox()));
    boxes.slice(1).forEach((box, index) => {
      expect(box!.x).toBeGreaterThanOrEqual(boxes[index]!.x + boxes[index]!.width);
    });
  });
}

const chartNames = ["Distância por atividade", "Distância por mês"];

async function expectMessageInBothCards(page: Page, message: string) {
  const cards = page.getByRole("main").locator("section:visible");
  await expect(cards).toHaveText(
    chartNames.map((name) => `${name}${message}`),
    { timeout: 8000 },
  );
  await expect(page.getByRole("main").getByRole("img")).toHaveCount(0);
}

test("shows the loading message while the backend answers", async ({ page, request }) => {
  await setBackendScenario(request, { body: detailedActivities, delayMs: 2000 });
  await page.goto("/", { waitUntil: "commit" });

  await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible();
  await expectMessageInBothCards(page, "Carregando dados…");
  await expect(page.getByRole("img", { name: /^running/ })).toBeVisible();
  await expect(page.getByText("Carregando dados…")).toHaveCount(0);
});

test("shows the empty message when there are no activities", async ({ page, request }) => {
  await setBackendScenario(request, { body: [] });
  await page.goto("/");

  await expectMessageInBothCards(page, "Sem dados para exibir");
});

const backendFailures = [
  { name: "with an error status", scenario: { status: 500, body: detailedActivities } },
  { name: "with a body that is not a list", scenario: { body: { error: "unexpected" } } },
  { name: "by taking longer than five seconds", scenario: { body: detailedActivities, delayMs: 6000 } },
];

for (const { name, scenario } of backendFailures) {
  test(`shows the failure notice when the backend fails ${name}`, async ({ page, request }) => {
    await setBackendScenario(request, scenario);
    await page.goto("/", { waitUntil: "commit" });

    await expectMessageInBothCards(page, "Não foi possível carregar os dados");
  });
}

test("shows the current activities on every opening", async ({ page, request }) => {
  const [activity] = detailedActivities;
  const setDistance = (distance: number) =>
    setBackendScenario(request, { body: [{ ...activity, distance }] });

  await setDistance(1000);
  await page.goto("/");
  await expect(page.getByRole("img", { name: "running: 1 km (100%)" })).toBeVisible();

  await setDistance(2000);
  await page.reload();
  await expect(page.getByRole("img", { name: "running: 2 km (100%)" })).toBeVisible();

  await page.goto("/components/preview");
  await setDistance(3000);
  await page.getByRole("link", { name: "Garmin Training" }).click();
  await expect(page.getByRole("img", { name: "running: 3 km (100%)" })).toBeVisible();
});

test("sends only the chart totals to the browser", async ({ page, request }) => {
  const receivedBodies: Promise<string>[] = [];
  page.on("response", (response) => receivedBodies.push(response.text().catch(() => "")));
  await setBackendScenario(request, { body: detailedActivities });

  await page.goto("/");
  await expect(page.getByRole("img", { name: /^running/ })).toBeVisible();
  await page.goto("/components/preview");
  await page.getByRole("link", { name: "Garmin Training" }).click();
  await expect(page.getByRole("img", { name: /^running/ })).toBeVisible();

  const received = (await Promise.all(receivedBodies)).join("\n");
  expect(received).toContain("running");
  for (const text of privateTexts) expect(received).not.toContain(text);
});

test("calls the backend only to list the activities", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Distância por atividade" })).toBeVisible();

  const backendRequests: { method: string; path: string }[] = await (
    await request.get(`${stubBackendURL}/requests`)
  ).json();
  const distinctRequests = new Set(backendRequests.map(({ method, path }) => `${method} ${path}`));

  expect([...distinctRequests]).toEqual(["GET /activities"]);
});
