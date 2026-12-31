type ChartTooltipProps = {
  text: string;
  position: number;
};

export default function ChartTooltip({ text, position }: ChartTooltipProps) {
  const offset = `${position * 100}%`;

  return (
    <div
      role="tooltip"
      className="pointer-events-none absolute top-0 z-10 w-max max-w-full rounded-md border border-card-border bg-header px-2 py-1 text-sm break-words text-header-text"
      style={{ left: offset, transform: `translateX(-${offset})` }}
    >
      {text}
    </div>
  );
}
