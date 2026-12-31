import type { ReactNode } from "react";

type ChartGridProps = {
  children: ReactNode;
};

export default function ChartGrid({ children }: ChartGridProps) {
  return <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">{children}</div>;
}
