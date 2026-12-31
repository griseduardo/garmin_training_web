"use client";

import { useState } from "react";
import Card from "@/components/Card";
import ChartTooltip from "@/components/ChartTooltip";
import { chartDataStatus, chartStatusMessages } from "@/lib/charts/chartDataStatus";
import type { ChartItem } from "@/lib/charts/chartItem";
import { formatNumber } from "@/lib/charts/formatNumber";
import { formatShare } from "@/lib/charts/formatShare";
import { pieGeometry, type Slice } from "@/lib/charts/pieGeometry";

type PieChartProps = {
  title: string;
  unit: string;
  items: ChartItem[];
};

const DIAMETER = 160;
const RADIUS = DIAMETER / 2;
const WHOLE_PIE_SHARE = 0.9999;

const sliceColors = [
  { shape: "fill-slice-1", swatch: "bg-slice-1" },
  { shape: "fill-slice-2", swatch: "bg-slice-2" },
  { shape: "fill-slice-3", swatch: "bg-slice-3" },
  { shape: "fill-slice-4", swatch: "bg-slice-4" },
  { shape: "fill-slice-5", swatch: "bg-slice-5" },
  { shape: "fill-slice-6", swatch: "bg-slice-6" },
  { shape: "fill-slice-7", swatch: "bg-slice-7" },
  { shape: "fill-slice-8", swatch: "bg-slice-8" },
];

const pointAt = (angle: number) =>
  `${RADIUS + RADIUS * Math.sin(angle)} ${RADIUS - RADIUS * Math.cos(angle)}`;

function slicePath({ startAngle, endAngle, share }: Slice) {
  const largeArcFlag = share > 0.5 ? 1 : 0;

  return `M ${RADIUS} ${RADIUS} L ${pointAt(startAngle)} A ${RADIUS} ${RADIUS} 0 ${largeArcFlag} 1 ${pointAt(endAngle)} Z`;
}

function SliceShape({ slice }: { slice: Slice }) {
  const color = sliceColors[slice.colorIndex].shape;

  if (slice.share > WHOLE_PIE_SHARE) {
    return <circle data-testid="slice" cx={RADIUS} cy={RADIUS} r={RADIUS} className={color} />;
  }

  return <path data-testid="slice" d={slicePath(slice)} className={`${color} stroke-card`} />;
}

function PiePlot({ title, unit, items }: PieChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const slices = pieGeometry(items);
  const activeSlice = activeIndex === null ? undefined : slices[activeIndex];
  const isActiveSliceDrawn = activeSlice !== undefined && activeSlice.share > 0;
  const describe = ({ item, share }: Slice) =>
    `${item.label}: ${formatNumber(item.value)} ${unit} (${formatShare(share)})`;
  const deactivate = () => setActiveIndex(null);

  return (
    <div className="relative flex flex-wrap items-center gap-6 pt-10">
      {isActiveSliceDrawn && <ChartTooltip text={describe(activeSlice)} position={0.5} />}
      <svg role="group" aria-label={title} width={DIAMETER} height={DIAMETER} className="shrink-0 overflow-visible">
        {slices.map(
          (slice, index) =>
            slice.share > 0 && (
              <g
                key={index}
                role="img"
                aria-label={describe(slice)}
                tabIndex={0}
                onPointerEnter={() => setActiveIndex(index)}
                onPointerLeave={deactivate}
                onFocus={() => setActiveIndex(index)}
                onBlur={deactivate}
              >
                <SliceShape slice={slice} />
              </g>
            ),
        )}
      </svg>
      <ul className="min-w-40 flex-1 space-y-2 text-sm">
        {slices.map(({ item, share, colorIndex }, index) => (
          <li key={index} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`size-3 shrink-0 rounded-xs ${sliceColors[colorIndex].swatch}`}
            />
            <span className="min-w-0 flex-1 text-secondary-text wrap-anywhere">{item.label}</span>
            <span>{formatShare(share)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function pieDataStatus(items: ChartItem[]) {
  const status = chartDataStatus(items);

  return status === "ready" && items.every(({ value }) => value === 0) ? "empty" : status;
}

export default function PieChart({ title, unit, items }: PieChartProps) {
  const status = pieDataStatus(items);

  return (
    <Card title={title}>
      {status === "ready" ? (
        <PiePlot title={title} unit={unit} items={items} />
      ) : (
        <p>{chartStatusMessages[status]}</p>
      )}
    </Card>
  );
}
