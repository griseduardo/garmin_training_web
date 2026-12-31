import type { ChartItem } from "@/lib/charts/chartItem";

export type Slice = {
  item: ChartItem;
  share: number;
  startAngle: number;
  endAngle: number;
  colorIndex: number;
};

const MAXIMUM_SLICES = 8;
const FULL_TURN = 2 * Math.PI;

const sumOf = (values: number[]) => values.reduce((total, value) => total + value, 0);

function groupSmallestItems(items: ChartItem[]): ChartItem[] {
  if (items.length <= MAXIMUM_SLICES) return items;

  const largestItems = new Set(
    [...items].sort((left, right) => right.value - left.value).slice(0, MAXIMUM_SLICES - 1),
  );
  const otherValues = items.filter((item) => !largestItems.has(item)).map(({ value }) => value);

  return [
    ...items.filter((item) => largestItems.has(item)),
    { label: "Outros", value: Math.min(sumOf(otherValues), Number.MAX_VALUE) },
  ];
}

function sharesOf(values: number[]) {
  const largest = Math.max(...values);
  const scaledValues = values.map((value) => value / largest);
  const scaledTotal = sumOf(scaledValues);

  return scaledValues.map((value) => value / scaledTotal);
}

export function pieGeometry(items: ChartItem[]): Slice[] {
  const groupedItems = groupSmallestItems(items);
  const shares = sharesOf(groupedItems.map(({ value }) => value));

  return groupedItems.map((item, index) => {
    const startAngle = sumOf(shares.slice(0, index)) * FULL_TURN;

    return {
      item,
      share: shares[index],
      startAngle,
      endAngle: startAngle + shares[index] * FULL_TURN,
      colorIndex: index,
    };
  });
}
