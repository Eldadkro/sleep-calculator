import { z } from "zod";

import { createStageTotals, type SleepStage } from "@/domain/sleep-stages";
import type { NormalizedSleepSegment } from "@/domain/session-types";
import { ValidationError } from "@/server/errors";

const isoDateSchema = z.string().datetime();

export function assertIsoDate(value: string, fieldName: string): string {
  const parsed = isoDateSchema.safeParse(value);
  if (!parsed.success) {
    throw new ValidationError(`${fieldName} must be an ISO datetime.`);
  }
  return parsed.data;
}

export function stageFromLabel(rawLabel: string, mapping: Record<string, SleepStage>): SleepStage {
  const label = rawLabel.trim().toLowerCase();
  const stage = mapping[label];

  if (!stage) {
    throw new ValidationError(`Unknown stage label: ${rawLabel}`);
  }

  return stage;
}

export function ensureValidSleepWindow(start: string, end: string): void {
  if (new Date(start).getTime() >= new Date(end).getTime()) {
    throw new ValidationError("sleepEnd must be after sleepStart.");
  }
}

export function buildStageTotalsFromSegments(segments: NormalizedSleepSegment[]) {
  const totals = createStageTotals({});

  for (const segment of segments) {
    const minutes = Math.round((new Date(segment.end).getTime() - new Date(segment.start).getTime()) / 60000);
    if (minutes < 0) {
      throw new ValidationError("Segment end must be after start.");
    }

    totals[segment.stage] += minutes;
  }

  return totals;
}
