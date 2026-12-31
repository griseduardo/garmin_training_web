import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { render, screen, within } from "@testing-library/react";
import DashboardCharts from "@/components/DashboardCharts";

jest.mock("next/server", () => ({ connection: async () => undefined }));

const activity = { type_key: "running", start_time_local: "2026-03-10 07:00:00", distance: 1000 };

const lastMinutesOf2026InBrasilia = new Date("2027-01-01T02:30:00Z");

let backend: Server;
let backendAnswer = "";

beforeEach(() => {
  jest.useFakeTimers({
    now: lastMinutesOf2026InBrasilia,
    doNotFake: ["nextTick", "queueMicrotask", "setImmediate", "clearImmediate", "setTimeout", "clearTimeout"],
  });
});

afterEach(() => {
  jest.useRealTimers();
});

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

function expectFailureInBothCards() {
  for (const title of ["Distância por atividade", "Distância por mês"]) {
    expect(cardOf(title).getByText("Não foi possível carregar os dados")).toBeInTheDocument();
  }
  expect(screen.queryByRole("img")).not.toBeInTheDocument();
}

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

  it("leaves out the types with no distance", async () => {
    await renderChartsWith([
      { ...activity, type_key: "strength_training", distance: 0 },
      { ...activity, type_key: "yoga", distance: null },
      { ...activity, type_key: "running", distance: 1000 },
    ]);

    const pieCard = cardOf("Distância por atividade");
    expect(pieCard.getAllByRole("listitem")).toHaveLength(1);
    expect(pieCard.getByRole("listitem")).toHaveTextContent("running100%");
  });

  it("names each type with the key of the backend", async () => {
    await renderChartsWith([{ ...activity, type_key: "trail_running" }]);

    expect(cardOf("Distância por atividade").getByText("trail_running")).toBeInTheDocument();
  });

  it("sums the distance of each month of the year in kilometres", async () => {
    await renderChartsWith([
      { ...activity, start_time_local: "2026-12-31 23:00:00", distance: 4500 },
      { ...activity, start_time_local: "2026-11-20 07:00:00", distance: 3000 },
      { ...activity, start_time_local: "2026-11-02 07:00:00", distance: 2500 },
      { ...activity, start_time_local: "2025-11-02 07:00:00", distance: 9000 },
      { ...activity, start_time_local: "2027-01-01 00:10:00", distance: 8000 },
    ]);

    expect(marksOf("Distância por mês")).toEqual(["Nov: 5,5 km", "Dez: 4,5 km"]);
  });

  it("fills a month without activities with zero", async () => {
    await renderChartsWith([
      { ...activity, start_time_local: "2026-05-10 07:00:00", distance: 2000 },
      { ...activity, start_time_local: "2026-02-10 07:00:00", distance: 1000 },
    ]);

    expect(marksOf("Distância por mês")).toEqual([
      "Fev: 1 km",
      "Mar: 0 km",
      "Abr: 0 km",
      "Mai: 2 km",
    ]);
  });

  it("labels each month with its short name", async () => {
    await renderChartsWith([
      { ...activity, start_time_local: "2026-01-10 07:00:00" },
      { ...activity, start_time_local: "2026-12-10 07:00:00" },
    ]);

    const labels = "Jan Fev Mar Abr Mai Jun Jul Ago Set Out Nov Dez".split(" ");
    for (const label of labels) {
      expect(cardOf("Distância por mês").getByText(label)).toBeInTheDocument();
    }
  });

  it("keeps the month of the local start time at the month limits", async () => {
    await renderChartsWith([
      { ...activity, start_time_local: "2026-01-31 23:59:59", distance: 1000 },
      { ...activity, start_time_local: "2026-02-01 00:00:00", distance: 2000 },
    ]);

    expect(marksOf("Distância por mês")).toEqual(["Jan: 1 km", "Fev: 2 km"]);
  });

  it("counts a missing distance as zero", async () => {
    await renderChartsWith([
      { ...activity, start_time_local: "2026-03-10 07:00:00", distance: 1000 },
      { ...activity, start_time_local: "2026-03-11 07:00:00", distance: null },
      { ...activity, start_time_local: "2026-04-11 07:00:00", distance: null },
    ]);

    expect(marksOf("Distância por atividade")).toEqual(["running: 1 km (100%)"]);
    expect(marksOf("Distância por mês")).toEqual(["Mar: 1 km", "Abr: 0 km"]);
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

    expectFailureInBothCards();
  });

  it("shows the failure notice and no chart when the backend cannot be reached", async () => {
    const reachableAddress = process.env.BACKEND_URL;
    process.env.BACKEND_URL = "http://localhost:1";
    render(await DashboardCharts());
    process.env.BACKEND_URL = reachableAddress;

    expectFailureInBothCards();
  });

  it("shows the failure notice and no chart when the backend address is missing", async () => {
    const reachableAddress = process.env.BACKEND_URL;
    delete process.env.BACKEND_URL;
    render(await DashboardCharts());
    process.env.BACKEND_URL = reachableAddress;

    expectFailureInBothCards();
  });
});
