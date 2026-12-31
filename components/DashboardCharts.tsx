import { connection } from "next/server";
import BarChart from "@/components/BarChart";
import ChartGrid from "@/components/ChartGrid";
import DashboardNotice from "@/components/DashboardNotice";
import PieChart from "@/components/PieChart";
import { readDashboardTotals } from "@/lib/backend/readDashboardTotals";
import { chartTitles } from "@/lib/dashboard/chartTitles";
import { currentYear } from "@/lib/dashboard/currentYear";

export default async function DashboardCharts() {
  await connection();
  const totals = await readDashboardTotals(currentYear(new Date()));

  if (totals.status === "failed") {
    return <DashboardNotice message="Não foi possível carregar os dados" />;
  }

  return (
    <ChartGrid>
      <PieChart title={chartTitles.byActivity} unit="km" items={totals.byActivity} />
      <BarChart title={chartTitles.byMonth} unit="km" items={totals.byMonth} fitsCard />
    </ChartGrid>
  );
}
