import { Suspense } from "react";
import DashboardCharts from "@/components/DashboardCharts";
import DashboardNotice from "@/components/DashboardNotice";

export default function Dashboard() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 py-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <Suspense fallback={<DashboardNotice message="Carregando dados…" />}>
        <DashboardCharts />
      </Suspense>
    </main>
  );
}
