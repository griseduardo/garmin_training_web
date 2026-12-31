import { expect, test } from "@playwright/test";
import { detailedActivities, privateTexts, setBackendScenario } from "./support/backendScenario";
import { stubBackendURL } from "./support/servers";

test("shows the distance of each activity type read from the backend", async ({ page, request }) => {
  await setBackendScenario(request, { body: detailedActivities });
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Distância por atividade" })).toBeVisible();
  await expect(page.getByRole("img", { name: "running: 7,5 km (75%)" })).toBeVisible();
  await expect(page.getByRole("img", { name: "cycling: 2,5 km (25%)" })).toBeVisible();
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
