import { buildDuplicateFingerprint } from "@/domain/duplicate-fingerprint";
import type { SleepSource, StoredSleepSession } from "@/domain/session-types";
import { DuplicateSessionError, ValidationError } from "@/server/errors";
import { parseGarminSleepExport } from "@/server/import/garmin-parser";
import { parseGenericSleepFile } from "@/server/import/generic-parser";
import { parseSamsungSleepExport } from "@/server/import/samsung-parser";
import {
  createSession,
  findSessionByFingerprint,
  markRejectedImport,
} from "@/server/repositories/session-repository";

function sourceFromFilename(filename: string): SleepSource {
  const lowered = filename.toLowerCase();
  if (lowered.includes("garmin")) {
    return "garmin";
  }
  if (lowered.includes("samsung")) {
    return "samsung";
  }
  return "generic";
}

export async function importFromFile(contents: string, filename: string): Promise<StoredSleepSession> {
  const detectedSource = sourceFromFilename(filename);

  let normalized;
  if (detectedSource === "garmin") {
    normalized = await parseGarminSleepExport(contents);
  } else if (detectedSource === "samsung") {
    normalized = await parseSamsungSleepExport(contents);
  } else {
    normalized = await parseGenericSleepFile(contents, filename);
  }

  const fingerprint = buildDuplicateFingerprint(normalized);
  if (await findSessionByFingerprint(fingerprint)) {
    await markRejectedImport(detectedSource, filename, "rejected_duplicate", { fingerprint });
    throw new DuplicateSessionError();
  }

  return createSession({
    ...normalized,
    uploadedFilename: filename,
  });
}

export function parseImportRequest(body: unknown): { contents: string; filename: string } {
  if (typeof body !== "object" || body === null) {
    throw new ValidationError("Invalid import payload.");
  }

  const data = body as Record<string, unknown>;
  if (typeof data.contents !== "string" || typeof data.filename !== "string") {
    throw new ValidationError("Import payload must include contents and filename.");
  }

  return {
    contents: data.contents,
    filename: data.filename,
  };
}
