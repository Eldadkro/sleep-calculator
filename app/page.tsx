import Link from "next/link";

import { StageDistributionChart } from "@/components/stage-distribution-chart";
import { SummaryCards } from "@/components/summary-cards";
import { createStageTotals } from "@/domain/sleep-stages";
import { getDashboardData } from "@/server/query/sleep-query";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { sessions, latestAnalysis } = await getDashboardData();

  const averageSleepMinutes =
    sessions.length === 0
      ? 0
      : Math.round(
          sessions.reduce((sum, session) => sum + session.stageTotals.light + session.stageTotals.deep + session.stageTotals.rem, 0) /
            sessions.length,
        );

  const averageDeepMinutes =
    sessions.length === 0 ? 0 : Math.round(sessions.reduce((sum, session) => sum + session.stageTotals.deep, 0) / sessions.length);

  return (
    <div className="grid">
      <section className="card">
        <h1>Sleep Distribution</h1>
        <p className="muted">Import Garmin, Samsung, manual, or generic data into one normalized timeline.</p>
      </section>

      <SummaryCards
        totalSessions={sessions.length}
        averageSleepMinutes={averageSleepMinutes}
        averageDeepMinutes={averageDeepMinutes}
      />

      <StageDistributionChart data={latestAnalysis?.stageTotals ?? createStageTotals({})} />

      <section className="card">
        <h2>Recent Nights</h2>
        {sessions.length === 0 ? (
          <p className="muted">No nights imported yet.</p>
        ) : (
          <ul>
            {sessions.map((session) => (
              <li key={session.id}>
                <Link href={`/nights/${session.id}`}>{session.sleepStart.slice(0, 10)}</Link> ({session.source})
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
