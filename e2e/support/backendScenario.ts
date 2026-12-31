import type { APIRequestContext } from "@playwright/test";
import { stubBackendURL } from "./servers";

type Scenario = { status?: number; body?: unknown; delayMs?: number };

const detailedActivity = {
  activity_id: 21000000001,
  activity_name: "Volta no parque secreto",
  description: "Descrição particular",
  start_time_local: "2025-08-31 07:01:18",
  distance: 7512.25,
  duration: 3120.4,
  elevation_gain: 85.5,
  elevation_loss: 83.5,
  average_speed: 3.209,
  max_speed: 4.125,
  calories: 712.5,
  average_hr: 148.75,
  max_hr: 171.25,
  is_pr: false,
  type_id: 1,
  type_key: "running",
  parent_type_id: 17,
  activity_type_id: 2,
};

export const detailedActivities = [
  detailedActivity,
  { ...detailedActivity, activity_id: 21000000002, type_key: "cycling", distance: 2504.08 },
];

const brasiliaYear = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Sao_Paulo",
  year: "numeric",
}).format(new Date());

export const activitiesInEveryMonth = Array.from({ length: 12 }, (_, index) => ({
  ...detailedActivity,
  activity_id: 22000000001 + index,
  start_time_local: `${brasiliaYear}-${String(index + 1).padStart(2, "0")}-10 07:00:00`,
  distance: 100_500 + index * 1000,
}));

export const privateTexts = [
  "Volta no parque secreto",
  "Descrição particular",
  "2025-08-31 07:01:18",
  "148.75",
  "171.25",
  "average_hr",
  "21000000001",
  "localhost:4001",
];

export const setBackendScenario = (
  request: APIRequestContext,
  { status = 200, body = [], delayMs = 0 }: Scenario,
) => request.put(`${stubBackendURL}/scenario`, { data: { status, body, delayMs } });
