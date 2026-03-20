import { notFound } from "next/navigation";

import { NightlyHypnogram } from "@/components/nightly-hypnogram";
import { StageDistributionChart } from "@/components/stage-distribution-chart";
import { getAnalysisBySessionId, getSessionById } from "@/server/repositories/session-repository";

export const dynamic = "force-dynamic";

export default async function NightDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSessionById(id);
  const analysis = await getAnalysisBySessionId(id);

  if (!session || !analysis) {
    notFound();
  }

  return (
    <div className="grid">
      <section className="card">
        <h1>Night Detail</h1>
        <p>
          {session.sleepStart.slice(0, 10)} from {session.source}
        </p>
      </section>
      <StageDistributionChart data={analysis.stageTotals} />
      <NightlyHypnogram segments={session.segments} />
    </div>
  );
}
