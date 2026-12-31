import { connection } from "next/server";
import PieChart from "@/components/PieChart";
import { readDashboardTotals } from "@/lib/backend/readDashboardTotals";

export default async function DashboardCharts() {
  await connection();
  const totals = await readDashboardTotals();

  if (totals.status === "failed") return <p>Não foi possível carregar os dados</p>;

  return <PieChart title="Distância por atividade" unit="km" items={totals.byActivity} />;
}
