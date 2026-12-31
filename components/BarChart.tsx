"use client";

import { useRef, useState } from "react";
import Card from "@/components/Card";
import ChartTooltip from "@/components/ChartTooltip";
import { barGeometry, type Bar } from "@/lib/charts/barGeometry";
import { chartDataStatus, chartStatusMessages } from "@/lib/charts/chartDataStatus";
import type { ChartItem } from "@/lib/charts/chartItem";
import { formatNumber } from "@/lib/charts/formatNumber";
import { useElementWidth } from "@/lib/charts/useElementWidth";

type BarChartProps = {
  title: string;
  unit: string;
  items: ChartItem[];
  fitsCard?: boolean;
};

const centerOf = (bar: Bar) => bar.x + bar.width / 2;

const clampToUnit = (value: number) => Math.min(1, Math.max(0, value));

function visiblePosition(bar: Bar, scrollBox: HTMLElement | null) {
  if (!scrollBox?.clientWidth) return 0.5;

  return clampToUnit((centerOf(bar) - scrollBox.scrollLeft) / scrollBox.clientWidth);
}

function ValueText({ bar, isUpright }: { bar: Bar; isUpright: boolean }) {
  const x = centerOf(bar);
  const y = bar.y - 6;
  const placement = isUpright
    ? { textAnchor: "start" as const, dy: 4, transform: `rotate(-90 ${x} ${y})` }
    : { textAnchor: "middle" as const };

  return (
    <text
      x={x}
      y={y}
      {...placement}
      className="fill-foreground stroke-card stroke-4 [paint-order:stroke]"
    >
      {formatNumber(bar.item.value)}
    </text>
  );
}

function BarPlot({ title, unit, items, fitsCard = false }: BarChartProps) {
  const scrollBox = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState(0.5);
  const cardWidth = useElementWidth(scrollBox);
  const { width, height, bandWidth, hasUprightValues, plotLeft, plotBottom, ticks, bars } = barGeometry(
    items,
    fitsCard ? cardWidth : undefined,
  );
  const describe = ({ label, value }: ChartItem) => `${label}: ${formatNumber(value)} ${unit}`;
  const activeBar = activeIndex === null ? undefined : bars[activeIndex];

  const activate = (index: number) => {
    setActiveIndex(index);
    setTooltipPosition(visiblePosition(bars[index], scrollBox.current));
  };
  const deactivate = () => setActiveIndex(null);
  const followScroll = () => {
    if (activeBar) setTooltipPosition(visiblePosition(activeBar, scrollBox.current));
  };

  return (
    <>
      <p className="text-sm text-secondary-text">{unit}</p>
      <div className="relative pt-10">
        {activeBar && <ChartTooltip text={describe(activeBar.item)} position={tooltipPosition} />}
        <div ref={scrollBox} onScroll={followScroll} className={fitsCard ? "overflow-x-hidden" : "overflow-x-auto"}>
          <svg role="group" aria-label={title} width={width} height={height} className="text-xs">
            {ticks.map(({ value, y }) => (
              <g key={value}>
                <line x1={plotLeft} x2={width} y1={y} y2={y} className="stroke-card-border" />
                <text x={plotLeft - 8} y={y + 4} textAnchor="end" className="fill-secondary-text">
                  {formatNumber(value)}
                </text>
              </g>
            ))}
            {bars.map((bar, index) => (
              <g
                key={index}
                role="img"
                aria-label={describe(bar.item)}
                tabIndex={0}
                onPointerEnter={() => activate(index)}
                onPointerLeave={deactivate}
                onFocus={() => activate(index)}
                onBlur={deactivate}
              >
                <rect
                  x={plotLeft + index * bandWidth}
                  y={0}
                  width={bandWidth}
                  height={height}
                  fill="transparent"
                />
                <rect
                  data-testid="bar"
                  x={bar.x}
                  y={bar.y}
                  width={bar.width}
                  height={bar.height}
                  className="fill-bar [clip-path:inset(0_round_4px_4px_0_0)]"
                />
                <ValueText bar={bar} isUpright={hasUprightValues} />
                <text
                  x={centerOf(bar)}
                  y={plotBottom + 17}
                  textAnchor="middle"
                  className="fill-secondary-text"
                >
                  {bar.item.label}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>
    </>
  );
}

export default function BarChart({ title, unit, items, fitsCard }: BarChartProps) {
  const status = chartDataStatus(items);

  return (
    <Card title={title}>
      {status === "ready" ? (
        <BarPlot title={title} unit={unit} items={items} fitsCard={fitsCard} />
      ) : (
        <p>{chartStatusMessages[status]}</p>
      )}
    </Card>
  );
}
