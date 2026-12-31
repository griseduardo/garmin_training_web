export type Activity = { typeKey: string; startTimeLocal: string; distance: number | null };

const START_TIME_FORMAT = /^\d{4}-(0[1-9]|1[0-2])-\d{2} \d{2}:\d{2}:\d{2}$/;

const isDistance = (value: unknown): value is number | null =>
  value === null || (typeof value === "number" && Number.isFinite(value) && value >= 0);

function parseActivity(element: unknown): Activity | null {
  if (typeof element !== "object" || element === null) return null;

  const { type_key: typeKey, start_time_local: startTimeLocal, distance } = element as Record<string, unknown>;
  if (typeof typeKey !== "string" || typeKey === "") return null;
  if (typeof startTimeLocal !== "string" || !START_TIME_FORMAT.test(startTimeLocal)) return null;
  if (!isDistance(distance)) return null;

  return { typeKey, startTimeLocal, distance };
}

export function parseActivities(body: unknown): Activity[] | null {
  if (!Array.isArray(body)) return null;

  const activities = body.map(parseActivity).filter((activity) => activity !== null);

  return activities.length === body.length ? activities : null;
}
