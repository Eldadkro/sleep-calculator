import { z } from "zod";

import type { NormalizedSleepSessionInput } from "@/domain/session-types";
import { buildStageTotalsFromSegments, ensureValidSleepWindow, stageFromLabel } from "@/server/import/shared";

const samsungStageMap = {
  awake: "awake",
  light: "light",
  deep: "deep",
  rem: "rem",
} as const;

const samsungSchema = z.object({
  uuid: z.string(),
  start_time: z.string().datetime(),
  end_time: z.string().datetime(),
  timezone: z.string().nullable().optional(),
  stages: z.array(
    z.object({
      stage: z.string(),
      start_time: z.string().datetime(),
      end_time: z.string().datetime(),
    }),
  ),
});

export async function parseSamsungSleepExport(contents: string): Promise<NormalizedSleepSessionInput> {
  const parsed = samsungSchema.parse(JSON.parse(contents));
  ensureValidSleepWindow(parsed.start_time, parsed.end_time);

  const segments = parsed.stages.map((segment) => ({
    stage: stageFromLabel(segment.stage, samsungStageMap),
    start: segment.start_time,
    end: segment.end_time,
    sourceLabel: segment.stage,
  }));

  return {
    source: "samsung",
    sourceSessionId: parsed.uuid,
    sleepStart: parsed.start_time,
    sleepEnd: parsed.end_time,
    timezone: parsed.timezone ?? null,
    notes: null,
    stageTotals: buildStageTotalsFromSegments(segments),
    segments,
    parserWarnings: [],
    uploadedFilename: "samsung-health-sleep.json",
    rawMetadata: { schema: "samsung" },
  };
}
