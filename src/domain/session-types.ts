import type { StageTotals, SleepStage } from "@/domain/sleep-stages";

export type SleepSource = "manual" | "generic" | "garmin" | "samsung";

export type NormalizedSleepSegment = {
  stage: SleepStage;
  start: string;
  end: string;
  sourceLabel?: string;
};

export type NormalizedSleepSessionInput = {
  source: SleepSource;
  sourceSessionId: string | null;
  sleepStart: string;
  sleepEnd: string;
  timezone: string | null;
  notes: string | null;
  stageTotals: StageTotals;
  segments: NormalizedSleepSegment[];
  parserWarnings: string[];
  uploadedFilename: string | null;
  rawMetadata: Record<string, unknown>;
};

export type StoredSleepSession = NormalizedSleepSessionInput & {
  id: string;
  duplicateFingerprint: string;
  createdAt: string;
};
