import type { Activity } from "@/lib/backend/parseActivities";
import type { ChartItem } from "@/lib/charts/chartItem";

const METRES_PER_KILOMETRE = 1000;

export function distanceByActivity(activities: Activity[]): ChartItem[] {
  const metresByType = new Map<string, number>();
  for (const { typeKey, distance } of activities) {
    metresByType.set(typeKey, (metresByType.get(typeKey) ?? 0) + (distance ?? 0));
  }

  return [...metresByType]
    .map(([label, metres]) => ({ label, value: metres / METRES_PER_KILOMETRE }))
    .sort((left, right) => right.value - left.value || left.label.localeCompare(right.label));
}
