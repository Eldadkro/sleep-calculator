import Papa from "papaparse";
import { z } from "zod";

import type { NormalizedSleepSessionInput } from "@/domain/session-types";
import { createStageTotals } from "@/domain/sleep-stages";
import {
  assertIsoDate,
  buildStageTotalsFromSegments,
  ensureValidSleepWindow,
  stageFromLabel,
} from "@/server/import/shared";
import { ValidationError } from "@/server/errors";

const genericStageMap = {
  awake: "awake",
  light: "light",
  deep: "deep",
  rem: "rem",
} as const;

const jsonSchema = z.object({
  sleepStart: z.string().datetime(),
  sleepEnd: z.string().datetime(),
  sourceSessionId: z.string().nullable().optional(),
  timezone: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  segments: z
    .array(
      z.object({
        stage: z.string(),
        start: z.string().datetime(),
        end: z.string().datetime(),
      }),
    )
    .optional(),
  stageTotals: z
    .object({
      awake: z.number().int().min(0),
      light: z.number().int().min(0),
      deep: z.number().int().min(0),
      rem: z.number().int().min(0),
    })
    .optional(),
});

function parseGenericJson(contents: string, filename: string): NormalizedSleepSessionInput {
  const parsed = jsonSchema.parse(JSON.parse(contents));
  ensureValidSleepWindow(parsed.sleepStart, parsed.sleepEnd);

  const segments = (parsed.segments ?? []).map((segment) => ({
    stage: stageFromLabel(segment.stage, genericStageMap),
    start: assertIsoDate(segment.start, "segment.start"),
    end: assertIsoDate(segment.end, "segment.end"),
    sourceLabel: segment.stage,
  }));

  const stageTotals =
    segments.length > 0 ? buildStageTotalsFromSegments(segments) : createStageTotals(parsed.stageTotals ?? {});

  return {
    source: "generic",
    sourceSessionId: parsed.sourceSessionId ?? null,
    sleepStart: parsed.sleepStart,
    sleepEnd: parsed.sleepEnd,
    timezone: parsed.timezone ?? null,
    notes: parsed.notes ?? null,
    stageTotals,
    segments,
    parserWarnings: segments.length === 0 ? ["No segment timestamps provided; hypnogram disabled."] : [],
    uploadedFilename: filename,
    rawMetadata: { schema: "generic-json" },
  };
}

function parseGenericCsv(contents: string, filename: string): NormalizedSleepSessionInput {
  const result = Papa.parse<Record<string, string>>(contents, {
    header: true,
    skipEmptyLines: true,
  });

  if (result.errors.length > 0) {
    throw new ValidationError(`CSV parse failed: ${result.errors[0]?.message ?? "unknown"}`);
  }

  if (result.data.length === 0) {
    throw new ValidationError("CSV file is empty.");
  }

  const first = result.data[0];
  const hasSegments = first.stage && first.start && first.end;
  const hasTotals = first.sleepStart && first.sleepEnd && first.awake;

  if (!hasSegments && !hasTotals) {
    throw new ValidationError("CSV must provide segment columns or stage total columns.");
  }

  if (hasSegments) {
    const segments = result.data.map((row) => ({
      stage: stageFromLabel(row.stage ?? "", genericStageMap),
      start: assertIsoDate(row.start ?? "", "start"),
      end: assertIsoDate(row.end ?? "", "end"),
      sourceLabel: row.stage,
    }));

    const sleepStart = segments[0]?.start;
    const sleepEnd = segments[segments.length - 1]?.end;
    if (!sleepStart || !sleepEnd) {
      throw new ValidationError("CSV segments missing sleep window.");
    }

    ensureValidSleepWindow(sleepStart, sleepEnd);

    return {
      source: "generic",
      sourceSessionId: null,
      sleepStart,
      sleepEnd,
      timezone: null,
      notes: null,
      stageTotals: buildStageTotalsFromSegments(segments),
      segments,
      parserWarnings: [],
      uploadedFilename: filename,
      rawMetadata: { schema: "generic-csv-segments" },
    };
  }

  const sleepStart = assertIsoDate(first.sleepStart ?? "", "sleepStart");
  const sleepEnd = assertIsoDate(first.sleepEnd ?? "", "sleepEnd");
  ensureValidSleepWindow(sleepStart, sleepEnd);

  return {
    source: "generic",
    sourceSessionId: first.sourceSessionId ?? null,
    sleepStart,
    sleepEnd,
    timezone: first.timezone ?? null,
    notes: first.notes ?? null,
    stageTotals: createStageTotals({
      awake: Number(first.awake ?? 0),
      light: Number(first.light ?? 0),
      deep: Number(first.deep ?? 0),
      rem: Number(first.rem ?? 0),
    }),
    segments: [],
    parserWarnings: ["No segment timestamps provided; hypnogram disabled."],
    uploadedFilename: filename,
    rawMetadata: { schema: "generic-csv-totals" },
  };
}

export async function parseGenericSleepFile(contents: string, filename: string): Promise<NormalizedSleepSessionInput> {
  if (filename.toLowerCase().endsWith(".json")) {
    return parseGenericJson(contents, filename);
  }

  if (filename.toLowerCase().endsWith(".csv")) {
    return parseGenericCsv(contents, filename);
  }

  throw new ValidationError("Unsupported generic file type. Use JSON or CSV.");
}
