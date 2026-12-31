import { expect, test } from "@playwright/test";
import { detailedActivities, privateTexts, setBackendScenario } from "../support/backendScenario";

const DEBUG_MESSAGES_WAIT_MS = 2000;

test("keeps the activity fields out of the development messages", async ({ page, request }) => {
  const messages: string[] = [];
  const receivedBodies: Promise<string>[] = [];
  page.on("websocket", (socket) =>
    socket.on("framereceived", ({ payload }) => messages.push(payload.toString())),
  );
  page.on("response", (response) => {
    if (response.request().resourceType() !== "script") {
      receivedBodies.push(response.text().catch(() => ""));
    }
  });
  await setBackendScenario(request, { body: detailedActivities });

  await page.goto("/");
  await expect(page.getByRole("img", { name: /^running/ })).toBeVisible();
  await page.waitForTimeout(DEBUG_MESSAGES_WAIT_MS);

  const received = [...messages, ...(await Promise.all(receivedBodies))].join("\n");
  expect(messages.length).toBeGreaterThan(0);
  expect(received).toContain("running");
  for (const text of privateTexts) expect(received).not.toContain(text);
});
