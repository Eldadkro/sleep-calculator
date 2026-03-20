import { createStageTotals } from "@/domain/sleep-stages";
import { getAnalysisBySessionId, listSessions } from "@/server/repositories/session-repository";

export async function getDashboardData() {
  const sessions = await listSessions();

  const latest = sessions[0] ?? null;
  const latestAnalysis = latest ? await getAnalysisBySessionId(latest.id) : null;

  return {
    sessions,
    latestAnalysis,
  };
}

export async function getTrendPoints() {
  const sessions = await listSessions();

  return Promise.all(
    sessions.slice().reverse().map(async (session) => {
      const analysis = await getAnalysisBySessionId(session.id);
      return {
        date: session.sleepStart.slice(0, 10),
        rem: analysis?.stageTotals.rem ?? 0,
        deep: analysis?.stageTotals.deep ?? 0,
        light: analysis?.stageTotals.light ?? 0,
        awake: analysis?.stageTotals.awake ?? 0,
      };
    }),
  );
}

export async function getAverageStageTotals() {
  const sessions = await listSessions();
  if (sessions.length === 0) {
    return createStageTotals({});
  }

  const totals = createStageTotals({});
  for (const session of sessions) {
    totals.awake += session.stageTotals.awake;
    totals.light += session.stageTotals.light;
    totals.deep += session.stageTotals.deep;
    totals.rem += session.stageTotals.rem;
  }

  return {
    awake: Math.round(totals.awake / sessions.length),
    light: Math.round(totals.light / sessions.length),
    deep: Math.round(totals.deep / sessions.length),
    rem: Math.round(totals.rem / sessions.length),
  };
}
