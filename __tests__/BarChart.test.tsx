import { act, fireEvent, render, screen } from "@testing-library/react";
import BarChart from "@/components/BarChart";
import type { ChartItem } from "@/lib/charts/chartItem";

const items = [
  { label: "Ago", value: 0 },
  { label: "Set", value: 50 },
  { label: "Out", value: 100 },
];

const renderChart = (chartItems: ChartItem[]) =>
  render(<BarChart title="Distância por mês" unit="km" items={chartItems} />);

const numberAttribute = (element: Element, name: string) => Number(element.getAttribute(name));

const barHeights = () => screen.getAllByTestId("bar").map((bar) => numberAttribute(bar, "height"));

describe("BarChart", () => {
  it("draws one bar per item in the given order", () => {
    renderChart(items);

    const names = screen.getAllByRole("img").map((mark) => mark.getAttribute("aria-label"));
    const positions = screen.getAllByTestId("bar").map((bar) => numberAttribute(bar, "x"));

    expect(screen.getByRole("heading", { name: "Distância por mês" })).toBeInTheDocument();
    expect(names).toEqual(["Ago: 0 km", "Set: 50 km", "Out: 100 km"]);
    expect(positions).toHaveLength(3);
    expect(positions).toEqual([...positions].sort((left, right) => left - right));
  });

  it("draws bar heights proportional to the values from zero", () => {
    renderChart(items);

    const [none, half, full] = barHeights();
    const baselines = screen
      .getAllByTestId("bar")
      .map((bar) => numberAttribute(bar, "y") + numberAttribute(bar, "height"));

    expect(none).toBe(0);
    expect(full).toBeGreaterThan(0);
    expect(half / full).toBeCloseTo(0.5);
    expect(new Set(baselines).size).toBe(1);
  });

  it("keeps the proportion for values close to each other", () => {
    renderChart([
      { label: "Nov", value: 98 },
      { label: "Dez", value: 100 },
    ]);

    const [smaller, larger] = barHeights();

    expect(smaller / larger).toBeCloseTo(0.98);
  });

  it("keeps the proportion for the largest finite values", () => {
    renderChart([
      { label: "Nov", value: 0.75e308 },
      { label: "Dez", value: 1.5e308 },
    ]);

    const [smaller, larger] = barHeights();

    expect(larger).toBeGreaterThan(0);
    expect(smaller / larger).toBeCloseTo(0.5);
  });

  it("shows the label and the value of every bar", () => {
    renderChart([
      { label: "Set", value: 68 },
      { label: "Out", value: 55 },
    ]);

    for (const text of ["Set", "68", "Out", "55"]) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
  });

  it("formats numbers in Brazilian Portuguese with one decimal place", () => {
    renderChart([{ label: "Set", value: 1234.54 }]);

    expect(screen.getByText("1.234,5")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Set: 1.234,5 km" })).toBeInTheDocument();
  });

  it("shows the empty message instead of the bars", () => {
    renderChart([]);

    expect(screen.getByText("Sem dados para exibir")).toBeInTheDocument();
    expect(screen.queryByTestId("bar")).not.toBeInTheDocument();
  });

  it.each([-1, NaN, Infinity])("shows the invalid data message instead of the bars: %s", (value) => {
    renderChart([...items, { label: "Nov", value }]);

    expect(screen.getByText("Dados do gráfico inválidos")).toBeInTheDocument();
    expect(screen.queryByTestId("bar")).not.toBeInTheDocument();
  });

  it("shows the bar tooltip on hover and on focus", () => {
    renderChart(items);
    const september = screen.getByRole("img", { name: "Set: 50 km" });

    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    fireEvent.pointerEnter(september);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Set: 50 km");
    fireEvent.pointerLeave(september);
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    act(() => september.focus());
    expect(screen.getByRole("tooltip")).toHaveTextContent("Set: 50 km");
    act(() => september.blur());
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });
});
