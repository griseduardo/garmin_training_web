import type { ChartItem } from "@/lib/charts/chartItem";

export type ChartDataStatus = "ready" | "empty" | "invalid";

export const chartStatusMessages = {
  empty: "Sem dados para exibir",
  invalid: "Dados do gráfico inválidos",
};

const isValidValue = (value: number) => Number.isFinite(value) && value >= 0;

export function chartDataStatus(items: ChartItem[]): ChartDataStatus {
  if (!items.every(({ value }) => isValidValue(value))) return "invalid";

  return items.length === 0 ? "empty" : "ready";
}
