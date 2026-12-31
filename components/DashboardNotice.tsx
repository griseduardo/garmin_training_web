import Card from "@/components/Card";
import ChartGrid from "@/components/ChartGrid";
import { chartTitles } from "@/lib/dashboard/chartTitles";

type DashboardNoticeProps = {
  message: string;
};

export default function DashboardNotice({ message }: DashboardNoticeProps) {
  return (
    <ChartGrid>
      {Object.values(chartTitles).map((title) => (
        <Card key={title} title={title}>
          <p>{message}</p>
        </Card>
      ))}
    </ChartGrid>
  );
}
