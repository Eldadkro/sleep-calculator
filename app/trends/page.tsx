import { TrendChart } from "@/components/trend-chart";
import { getTrendPoints } from "@/server/query/sleep-query";

export const dynamic = "force-dynamic";

export default async function TrendsPage() {
  const trendPoints = await getTrendPoints();
  const remPoints = trendPoints.map((point) => ({ date: point.date, value: point.rem }));
  const deepPoints = trendPoints.map((point) => ({ date: point.date, value: point.deep }));

  return (
    <div className="grid">
      <section className="card">
        <h1>Sleep Trends</h1>
        <p className="muted">Duplicate sessions are rejected before storage and never affect these trends.</p>
      </section>
      <TrendChart title="REM Trend" points={remPoints} />
      <TrendChart title="Deep Trend" points={deepPoints} />
    </div>
  );
}
