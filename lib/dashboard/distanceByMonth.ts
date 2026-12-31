import type { Activity } from "@/lib/backend/parseActivities";
import type { ChartItem } from "@/lib/charts/chartItem";
import { kilometresFrom } from "@/lib/dashboard/kilometres";

const monthNames = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

const yearOf = ({ startTimeLocal }: Activity) => Number(startTimeLocal.slice(0, 4));

const monthIndexOf = ({ startTimeLocal }: Activity) => Number(startTimeLocal.slice(5, 7)) - 1;

export function distanceByMonth(activities: Activity[], year: number): ChartItem[] {
  const metresByMonth = new Map<number, number>();
  for (const activity of activities.filter((candidate) => yearOf(candidate) === year)) {
    const month = monthIndexOf(activity);
    metresByMonth.set(month, (metresByMonth.get(month) ?? 0) + (activity.distance ?? 0));
  }

  const firstMonth = Math.min(...metresByMonth.keys());
  const lastMonth = Math.max(...metresByMonth.keys());

  return monthNames
    .map((label, month) => ({
      label,
      value: kilometresFrom(metresByMonth.get(month) ?? 0),
    }))
    .slice(firstMonth, lastMonth + 1);
}
