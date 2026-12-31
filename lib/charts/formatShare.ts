import { formatNumber } from "@/lib/charts/formatNumber";

const SMALLEST_SHOWN_PERCENTAGE = 0.05;

export function formatShare(share: number) {
  const percentage = share * 100;
  if (percentage > 0 && percentage < SMALLEST_SHOWN_PERCENTAGE) return "<0,1%";

  return `${formatNumber(percentage)}%`;
}
