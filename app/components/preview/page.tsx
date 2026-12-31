import Card from "@/components/Card";

export default function ComponentsPreview() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 py-6">
      <h1 className="text-2xl font-semibold">Componentes</h1>
      <p>Dados de exemplo. Não são atividades reais.</p>
      <Card title="Card">
        <p>Use o card para agrupar um conteúdo com o seu título.</p>
      </Card>
    </main>
  );
}
