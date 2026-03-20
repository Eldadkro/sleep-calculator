import { z } from "zod";

import type { NormalizedSleepSessionInput } from "@/domain/session-types";
import { buildStageTotalsFromSegments, ensureValidSleepWindow, stageFromLabel } from "@/server/import/shared";

const garminStageMap = {
  awake: "awake",
  light: "light",
  deep: "deep",
  rem: "rem",
} as const;

const garminSchema = z.object({
  sleepSummaryId: z.string(),
  startTimeGmt: z.string().datetime(),
  endTimeGmt: z.string().datetime(),
  timezone: z.string().nullable().optional(),
  sleepLevels: z.array(
    z.object({
      levelName: z.string(),
      startTimeGmt: z.string().datetime(),
      endTimeGmt: z.string().datetime(),
    }),
  ),
});

export async function parseGarminSleepExport(contents: string): Promise<NormalizedSleepSessionInput> {
  const parsed = garminSchema.parse(JSON.parse(contents));
  ensureValidSleepWindow(parsed.startTimeGmt, parsed.endTimeGmt);

  const segments = parsed.sleepLevels.map((segment) => ({
    stage: stageFromLabel(segment.levelName, garminStageMap),
    start: segment.startTimeGmt,
    end: segment.endTimeGmt,
    sourceLabel: segment.levelName,
  }));

  return {
    source: "garmin",
    sourceSessionId: parsed.sleepSummaryId,
    sleepStart: parsed.startTimeGmt,
    sleepEnd: parsed.endTimeGmt,
    timezone: parsed.timezone ?? null,
    notes: null,
    stageTotals: buildStageTotalsFromSegments(segments),
    segments,
    parserWarnings: [],
    uploadedFilename: "garmin-sleep-export.json",
    rawMetadata: { schema: "garmin" },
  };
}
