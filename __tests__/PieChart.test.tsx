import { act, fireEvent, render, screen } from "@testing-library/react";
import PieChart from "@/components/PieChart";
import type { ChartItem } from "@/lib/charts/chartItem";

const items = [
  { label: "Corrida", value: 50 },
  { label: "Ciclismo", value: 25 },
  { label: "Natação", value: 25 },
];

const renderChart = (chartItems: ChartItem[]) =>
  render(<PieChart title="Distância por atividade" unit="km" items={chartItems} />);

const itemsWithValues = (values: number[]) =>
  values.map((value, index) => ({ label: `Atividade ${index + 1}`, value }));

const legendTexts = () => screen.getAllByRole("listitem").map((entry) => entry.textContent);

function degreesFromTop(x: number, y: number, center: number) {
  const degrees = (Math.atan2(x - center, center - y) * 180) / Math.PI;

  return (degrees + 360) % 360;
}

function sliceSweep(slice: Element) {
  const [centerX, , startX, startY, , , , largeArc, , endX, endY] = slice
    .getAttribute("d")!
    .match(/-?\d+(\.\d+)?(e-?\d+)?/g)!
    .map(Number);
  const start = degreesFromTop(startX, startY, centerX);
  const end = degreesFromTop(endX, endY, centerX);
  const sweep = (end - start + 360) % 360;

  expect(largeArc).toBe(sweep > 180.001 ? 1 : 0);

  return sweep;
}

const sliceSweeps = () => screen.getAllByTestId("slice").map(sliceSweep);

describe("PieChart", () => {
  it("draws slice angles proportional to the values", () => {
    renderChart(items);

    const [half, firstQuarter, secondQuarter] = sliceSweeps();

    expect(screen.getByRole("heading", { name: "Distância por atividade" })).toBeInTheDocument();
    expect(half).toBeCloseTo(180);
    expect(firstQuarter).toBeCloseTo(90);
    expect(secondQuarter).toBeCloseTo(90);
  });

  it("draws a slice larger than half of the pie", () => {
    renderChart(itemsWithValues([75, 25]));

    const [larger, smaller] = sliceSweeps();

    expect(larger).toBeCloseTo(270);
    expect(smaller).toBeCloseTo(90);
  });

  it("fills the whole pie when one item holds the total and draws no slice for zero", () => {
    renderChart(itemsWithValues([10, 0]));

    const slices = screen.getAllByTestId("slice");

    expect(slices).toHaveLength(1);
    expect(slices[0].tagName).toBe("circle");
    expect(legendTexts()).toEqual(["Atividade 1100%", "Atividade 20%"]);
  });

  it("keeps the proportion for the largest finite values", () => {
    renderChart(itemsWithValues([1e308, 1e308]));

    expect(sliceSweeps()).toEqual([expect.closeTo(180), expect.closeTo(180)]);
  });

  it("shows the label and the percentage of every item in the legend", () => {
    renderChart(itemsWithValues([1, 2]));

    expect(legendTexts()).toEqual(["Atividade 133,3%", "Atividade 266,7%"]);
  });

  it("shows a tiny share as less than the smallest percentage", () => {
    renderChart(itemsWithValues([9999, 1]));

    expect(legendTexts()[1]).toBe("Atividade 2<0,1%");
  });

  it("gives each slice its own color in the palette order", () => {
    renderChart(itemsWithValues([8, 7, 6, 5, 4, 3, 2, 1]));

    const slices = screen.getAllByTestId("slice");

    expect(slices).toHaveLength(8);
    slices.forEach((slice, index) => expect(slice).toHaveClass(`fill-slice-${index + 1}`));
  });

  it("groups the smallest items as Outros beyond eight items", () => {
    renderChart(itemsWithValues([1, 20, 10, 10, 10, 10, 10, 26, 3]));

    expect(screen.getAllByTestId("slice")).toHaveLength(8);
    expect(legendTexts()).toEqual([
      "Atividade 220%",
      "Atividade 310%",
      "Atividade 410%",
      "Atividade 510%",
      "Atividade 610%",
      "Atividade 710%",
      "Atividade 826%",
      "Outros4%",
    ]);
    expect(screen.getByRole("img", { name: "Outros: 4 km (4%)" })).toBeInTheDocument();
  });

  it("groups repeated items beyond eight items", () => {
    const rest = { label: "Descanso", value: 10 };
    renderChart([...itemsWithValues([20, 19, 18, 17, 16, 15]), rest, rest, rest]);

    expect(screen.getAllByTestId("slice")).toHaveLength(8);
    expect(screen.getByRole("img", { name: "Outros: 20 km (14,8%)" })).toBeInTheDocument();
  });

  it.each([{ values: [] }, { values: [0, 0] }])(
    "shows the empty message instead of the slices: $values",
    ({ values }) => {
      renderChart(itemsWithValues(values));

      expect(screen.getByText("Sem dados para exibir")).toBeInTheDocument();
      expect(screen.queryByTestId("slice")).not.toBeInTheDocument();
    },
  );

  it.each([-1, NaN, Infinity])(
    "shows the invalid data message instead of the slices: %s",
    (value) => {
      renderChart([...items, { label: "Caminhada", value }]);

      expect(screen.getByText("Dados do gráfico inválidos")).toBeInTheDocument();
      expect(screen.queryByTestId("slice")).not.toBeInTheDocument();
    },
  );

  it("shows the slice tooltip on hover and on focus", () => {
    renderChart(items);
    const running = screen.getByRole("img", { name: "Corrida: 50 km (50%)" });

    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    fireEvent.pointerEnter(running);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Corrida: 50 km (50%)");
    fireEvent.pointerLeave(running);
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    act(() => running.focus());
    expect(screen.getByRole("tooltip")).toHaveTextContent("Corrida: 50 km (50%)");
    act(() => running.blur());
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it.each([{ values: [60, 40] }, { values: [60, 40, 0] }])(
    "hides the slice tooltip when its slice leaves the chart: $values",
    ({ values }) => {
      const { rerender } = renderChart(items);
      fireEvent.pointerEnter(screen.getByRole("img", { name: "Natação: 25 km (25%)" }));

      rerender(
        <PieChart title="Distância por atividade" unit="km" items={itemsWithValues(values)} />,
      );

      expect(screen.getAllByTestId("slice")).toHaveLength(2);
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    },
  );
});
