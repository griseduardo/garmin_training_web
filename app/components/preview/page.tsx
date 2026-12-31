import BarChart from "@/components/BarChart";
import Card from "@/components/Card";
import ChartGrid from "@/components/ChartGrid";
import PieChart from "@/components/PieChart";

const monthlyDistances = [
  { label: "Jan", value: 82 },
  { label: "Fev", value: 74 },
  { label: "Mar", value: 96 },
  { label: "Abr", value: 110 },
  { label: "Mai", value: 128 },
  { label: "Jun", value: 90 },
  { label: "Jul", value: 65 },
  { label: "Ago", value: 42 },
  { label: "Set", value: 68 },
  { label: "Out", value: 55 },
  { label: "Nov", value: 81 },
  { label: "Dez", value: 63 },
];

const distancesByActivity = [
  { label: "Corrida", value: 458 },
  { label: "Ciclismo", value: 258 },
  { label: "Natação", value: 143 },
  { label: "Caminhada", value: 95 },
];

export default function ComponentsPreview() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 py-6">
      <h1 className="text-2xl font-semibold">Componentes</h1>
      <p>Dados de exemplo. Não são atividades reais.</p>
      <Card title="Card">
        <p>Use o card para agrupar um conteúdo com o seu título.</p>
      </Card>
      <ChartGrid>
        <BarChart title="Distância por mês" unit="km" items={monthlyDistances} />
        <PieChart title="Distância por atividade" unit="km" items={distancesByActivity} />
      </ChartGrid>
    </main>
  );
}
