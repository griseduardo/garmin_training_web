import type { Activity } from "@/lib/backend/parseActivities";
import type { ChartItem } from "@/lib/charts/chartItem";
import { kilometresFrom } from "@/lib/dashboard/kilometres";

export function distanceByActivity(activities: Activity[]): ChartItem[] {
  const metresByType = new Map<string, number>();
  for (const { typeKey, distance } of activities) {
    metresByType.set(typeKey, (metresByType.get(typeKey) ?? 0) + (distance ?? 0));
  }

  return [...metresByType]
    .filter(([, metres]) => metres > 0)
    .map(([label, metres]) => ({ label, value: kilometresFrom(metres) }))
    .sort((left, right) => right.value - left.value || left.label.localeCompare(right.label));
}
