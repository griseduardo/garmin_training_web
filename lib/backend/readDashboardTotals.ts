import { get, type IncomingMessage } from "node:http";
import { parseActivities } from "@/lib/backend/parseActivities";
import type { ChartItem } from "@/lib/charts/chartItem";
import { distanceByActivity } from "@/lib/dashboard/distanceByActivity";
import { distanceByMonth } from "@/lib/dashboard/distanceByMonth";

export type DashboardTotals =
  | { status: "loaded"; byActivity: ChartItem[]; byMonth: ChartItem[] }
  | { status: "failed" };

type SettleTotals = (totals: DashboardTotals) => void;

const TIME_LIMIT_MS = 5000;

function failedTotals(reason: string): DashboardTotals {
  console.error(`Could not read the activities: ${reason}`);

  return { status: "failed" };
}

const reasonOf = (error: NodeJS.ErrnoException) => error.code ?? error.name;

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function totalsFrom(body: string, year: number): DashboardTotals {
  const activities = parseActivities(parseJson(body));
  if (activities === null) return failedTotals("invalid activities body");

  return {
    status: "loaded",
    byActivity: distanceByActivity(activities),
    byMonth: distanceByMonth(activities, year),
  };
}

function receiveTotals(response: IncomingMessage, year: number, settle: SettleTotals) {
  if (response.statusCode !== 200) {
    response.resume();
    settle(failedTotals(`HTTP ${response.statusCode}`));
    return;
  }

  let body = "";
  response.setEncoding("utf8");
  response.on("data", (chunk: string) => (body += chunk));
  response.on("end", () => settle(totalsFrom(body, year)));
  response.on("error", (error) => settle(failedTotals(reasonOf(error))));
}

function requestTotals(year: number, resolve: SettleTotals) {
  const request = get(`${process.env.BACKEND_URL}/activities`);
  const timer = setTimeout(() => {
    resolve(failedTotals("time limit"));
    request.destroy();
  }, TIME_LIMIT_MS);
  const settle: SettleTotals = (totals) => {
    clearTimeout(timer);
    resolve(totals);
  };

  request.on("response", (response) => receiveTotals(response, year, settle));
  request.on("error", (error) => settle(failedTotals(reasonOf(error))));
}

export function readDashboardTotals(year: number): Promise<DashboardTotals> {
  return new Promise((resolve) => {
    try {
      requestTotals(year, resolve);
    } catch (error) {
      resolve(failedTotals(reasonOf(error as Error)));
    }
  });
}
