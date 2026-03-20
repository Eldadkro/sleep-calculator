import { z } from "zod";

import { createStageTotals } from "@/domain/sleep-stages";
import type { NormalizedSleepSessionInput, StoredSleepSession } from "@/domain/session-types";
import { buildStageTotalsFromSegments, ensureValidSleepWindow } from "@/server/import/shared";
import {
  createSession,
  findSessionByFingerprint,
  markRejectedImport,
} from "@/server/repositories/session-repository";
import { buildDuplicateFingerprint } from "@/domain/duplicate-fingerprint";
import { DuplicateSessionError } from "@/server/errors";

const manualImportSchema = z.object({
  sleepStart: z.string().datetime(),
  sleepEnd: z.string().datetime(),
  timezone: z.string().min(1).nullable().optional(),
  notes: z.string().max(500).nullable().optional(),
  stageTotals: z.object({
    awake: z.number().int().min(0),
    light: z.number().int().min(0),
    deep: z.number().int().min(0),
    rem: z.number().int().min(0),
  }),
});

export type ManualImportPayload = z.infer<typeof manualImportSchema>;

function buildSegments(payload: ManualImportPayload): NormalizedSleepSessionInput["segments"] {
  const start = new Date(payload.sleepStart).getTime();
  const totalMinutes =
    payload.stageTotals.awake + payload.stageTotals.light + payload.stageTotals.deep + payload.stageTotals.rem;

  if (totalMinutes === 0) {
    return [];
  }

  const rawStages: Array<[keyof ManualImportPayload["stageTotals"], number]> = [
    ["light", payload.stageTotals.light],
    ["deep", payload.stageTotals.deep],
    ["rem", payload.stageTotals.rem],
    ["awake", payload.stageTotals.awake],
  ];

  let offset = 0;
  return rawStages
    .filter(([, minutes]) => minutes > 0)
    .map(([stage, minutes]) => {
      const segmentStart = new Date(start + offset * 60000).toISOString();
      offset += minutes;
      const segmentEnd = new Date(start + offset * 60000).toISOString();
      return {
        stage,
        start: segmentStart,
        end: segmentEnd,
        sourceLabel: stage,
      };
    });
}

export async function importManualSession(payload: ManualImportPayload): Promise<StoredSleepSession> {
  const parsed = manualImportSchema.parse(payload);
  ensureValidSleepWindow(parsed.sleepStart, parsed.sleepEnd);

  const segments = buildSegments(parsed);
  const stageTotals = segments.length > 0 ? buildStageTotalsFromSegments(segments) : createStageTotals(parsed.stageTotals);

  const normalizedSession: NormalizedSleepSessionInput = {
    source: "manual",
    sourceSessionId: null,
    sleepStart: parsed.sleepStart,
    sleepEnd: parsed.sleepEnd,
    timezone: parsed.timezone ?? null,
    notes: parsed.notes ?? null,
    stageTotals,
    segments,
    parserWarnings: [],
    uploadedFilename: null,
    rawMetadata: { type: "manual" },
  };

  const fingerprint = buildDuplicateFingerprint(normalizedSession);
  const existing = await findSessionByFingerprint(fingerprint);

  if (existing) {
    await markRejectedImport("manual", null, "rejected_duplicate", { fingerprint });
    throw new DuplicateSessionError();
  }

  return createSession(normalizedSession);
}
