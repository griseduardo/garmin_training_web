import type { ChartItem } from "@/lib/charts/chartItem";
import { formatNumber } from "@/lib/charts/formatNumber";

export type Bar = { item: ChartItem; x: number; y: number; width: number; height: number };

export type BarGeometry = {
  width: number;
  height: number;
  bandWidth: number;
  hasUprightValues: boolean;
  plotLeft: number;
  plotBottom: number;
  ticks: { value: number; y: number }[];
  bars: Bar[];
};

const PLOT_HEIGHT = 160;
const PLOT_TOP = 20;
const LABEL_ROW_HEIGHT = 24;
const BAR_WIDTH = 24;
const LARGEST_BAR_SHARE = 0.7;
const MINIMUM_BAND_WIDTH = 40;
const CHARACTER_WIDTH = 7;
const TEXT_SPACING = 12;
const VALUE_OUTLINE_WIDTH = 4;

const textLength = (text: string) => text.length * CHARACTER_WIDTH;

const estimatedTextWidth = (text: string) => textLength(text) + TEXT_SPACING;

function axisMaximum(values: number[]) {
  const largest = Math.max(1, ...values);
  const powerOfTen = 10 ** Math.floor(Math.log10(largest));
  const roundMaximum = [1, 2, 5, 10]
    .map((multiple) => multiple * powerOfTen)
    .find((candidate) => candidate >= largest);

  return Math.min(roundMaximum ?? largest, Number.MAX_VALUE);
}

export function barGeometry(items: ChartItem[], availableWidth = Infinity): BarGeometry {
  const maximum = axisMaximum(items.map(({ value }) => value));
  const heightOf = (value: number) => (value / maximum) * PLOT_HEIGHT;
  const tickValues = [0, maximum / 2, maximum];
  const plotLeft = Math.max(...tickValues.map((value) => estimatedTextWidth(formatNumber(value))));
  const naturalBandWidth = Math.max(
    MINIMUM_BAND_WIDTH,
    ...items.flatMap(({ label, value }) => [
      estimatedTextWidth(label),
      estimatedTextWidth(formatNumber(value)),
    ]),
  );
  const bandWidth = Math.min(naturalBandWidth, (availableWidth - plotLeft) / items.length);
  const barWidth = Math.min(BAR_WIDTH, bandWidth * LARGEST_BAR_SHARE);
  const longestValue = Math.max(...items.map(({ value }) => textLength(formatNumber(value))));
  const hasUprightValues = longestValue + VALUE_OUTLINE_WIDTH > bandWidth;
  const plotBottom = PLOT_HEIGHT + (hasUprightValues ? longestValue + TEXT_SPACING : PLOT_TOP);

  return {
    width: plotLeft + items.length * bandWidth,
    height: plotBottom + LABEL_ROW_HEIGHT,
    bandWidth,
    hasUprightValues,
    plotLeft,
    plotBottom,
    ticks: tickValues.map((value) => ({ value, y: plotBottom - heightOf(value) })),
    bars: items.map((item, index) => ({
      item,
      x: plotLeft + index * bandWidth + (bandWidth - barWidth) / 2,
      y: plotBottom - heightOf(item.value),
      width: barWidth,
      height: heightOf(item.value),
    })),
  };
}
