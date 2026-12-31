import type { ChartItem } from "@/lib/charts/chartItem";
import { formatNumber } from "@/lib/charts/formatNumber";

export type Bar = { item: ChartItem; x: number; y: number; width: number; height: number };

export type BarGeometry = {
  width: number;
  height: number;
  bandWidth: number;
  plotLeft: number;
  plotBottom: number;
  ticks: { value: number; y: number }[];
  bars: Bar[];
};

const PLOT_HEIGHT = 160;
const PLOT_TOP = 20;
const PLOT_BOTTOM = PLOT_TOP + PLOT_HEIGHT;
const LABEL_ROW_HEIGHT = 24;
const BAR_WIDTH = 24;
const MINIMUM_BAND_WIDTH = 40;
const CHARACTER_WIDTH = 7;
const TEXT_SPACING = 12;

const estimatedTextWidth = (text: string) => text.length * CHARACTER_WIDTH + TEXT_SPACING;

function axisMaximum(values: number[]) {
  const largest = Math.max(1, ...values);
  const powerOfTen = 10 ** Math.floor(Math.log10(largest));
  const roundMaximum = [1, 2, 5, 10]
    .map((multiple) => multiple * powerOfTen)
    .find((candidate) => candidate >= largest);

  return Math.min(roundMaximum ?? largest, Number.MAX_VALUE);
}

export function barGeometry(items: ChartItem[]): BarGeometry {
  const maximum = axisMaximum(items.map(({ value }) => value));
  const heightOf = (value: number) => (value / maximum) * PLOT_HEIGHT;
  const tickValues = [0, maximum / 2, maximum];
  const plotLeft = Math.max(...tickValues.map((value) => estimatedTextWidth(formatNumber(value))));
  const bandWidth = Math.max(
    MINIMUM_BAND_WIDTH,
    ...items.flatMap(({ label, value }) => [
      estimatedTextWidth(label),
      estimatedTextWidth(formatNumber(value)),
    ]),
  );

  return {
    width: plotLeft + items.length * bandWidth,
    height: PLOT_BOTTOM + LABEL_ROW_HEIGHT,
    bandWidth,
    plotLeft,
    plotBottom: PLOT_BOTTOM,
    ticks: tickValues.map((value) => ({ value, y: PLOT_BOTTOM - heightOf(value) })),
    bars: items.map((item, index) => ({
      item,
      x: plotLeft + index * bandWidth + (bandWidth - BAR_WIDTH) / 2,
      y: PLOT_BOTTOM - heightOf(item.value),
      width: BAR_WIDTH,
      height: heightOf(item.value),
    })),
  };
}
