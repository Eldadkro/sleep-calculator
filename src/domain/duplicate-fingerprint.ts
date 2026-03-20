import type { NormalizedSleepSessionInput } from "@/domain/session-types";

function normalizeIso(value: string): string {
  return new Date(value).toISOString();
}

export function buildDuplicateFingerprint(session: Pick<NormalizedSleepSessionInput, "source" | "sourceSessionId" | "sleepStart" | "sleepEnd" | "stageTotals">): string {
  const parts = [
    session.source,
    session.sourceSessionId ?? "",
    normalizeIso(session.sleepStart),
    normalizeIso(session.sleepEnd),
    String(session.stageTotals.awake),
    String(session.stageTotals.light),
    String(session.stageTotals.deep),
    String(session.stageTotals.rem),
  ];

  return parts.join("|");
}
