import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { render, screen, within } from "@testing-library/react";
import DashboardCharts from "@/components/DashboardCharts";

jest.mock("next/server", () => ({ connection: async () => undefined }));

const activity = { type_key: "running", start_time_local: "2026-03-10 07:00:00", distance: 1000 };

let backend: Server;
let backendAnswer = "";

beforeAll(async () => {
  backend = createServer((_, response) => response.end(backendAnswer));
  await new Promise<void>((resolve) => backend.listen(0, resolve));
  process.env.BACKEND_URL = `http://localhost:${(backend.address() as AddressInfo).port}`;
  jest.spyOn(console, "error").mockImplementation(() => undefined);
});

afterAll(() => {
  delete process.env.BACKEND_URL;
  jest.restoreAllMocks();
  backend.closeAllConnections();
  backend.close();
});

async function renderChartsWith(body: unknown) {
  backendAnswer = JSON.stringify(body);
  render(await DashboardCharts());
}

const cardOf = (title: string) =>
  within(screen.getByRole("heading", { name: title }).closest("section")!);

const marksOf = (title: string) =>
  cardOf(title)
    .getAllByRole("img")
    .map((mark) => mark.getAttribute("aria-label"));

describe("DashboardCharts", () => {
  it("sums the distance of each type in kilometres from the largest", async () => {
    await renderChartsWith([
      { ...activity, type_key: "cycling", distance: 2500 },
      { ...activity, type_key: "running", distance: 5000 },
      { ...activity, type_key: "running", distance: 2500 },
    ]);

    expect(marksOf("Distância por atividade")).toEqual([
      "running: 7,5 km (75%)",
      "cycling: 2,5 km (25%)",
    ]);
  });

  it("names each type with the key of the backend", async () => {
    await renderChartsWith([{ ...activity, type_key: "trail_running" }]);

    expect(cardOf("Distância por atividade").getByText("trail_running")).toBeInTheDocument();
  });

  it.each([
    { problem: "a body that is not a list", body: { error: "unexpected" } },
    { problem: "an element that is not an activity", body: [activity, null] },
    { problem: "an empty type", body: [activity, { ...activity, type_key: "" }] },
    { problem: "no start time", body: [activity, { ...activity, start_time_local: null }] },
    { problem: "an impossible month", body: [{ ...activity, start_time_local: "2026-13-01 07:00:00" }] },
    { problem: "a distance in text", body: [activity, { ...activity, distance: "1000" }] },
    { problem: "a negative distance", body: [activity, { ...activity, distance: -1 }] },
  ])("shows the failure notice and no chart for $problem", async ({ body }) => {
    await renderChartsWith(body);

    expect(screen.getAllByText("Não foi possível carregar os dados").length).toBeGreaterThan(0);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
