import { randomUUID } from "node:crypto";

import type { AnalysisSummary, ImportRecord as PrismaImportRecord, PrismaClient, SleepSession, SleepSegment } from "@prisma/client";

import { analyzeSession } from "@/domain/analyze-session";
import { buildDuplicateFingerprint } from "@/domain/duplicate-fingerprint";
import type { NormalizedSleepSessionInput, StoredSleepSession } from "@/domain/session-types";
import { getPrismaClient } from "@/server/prisma/client";

export type StoredAnalysisSummary = ReturnType<typeof analyzeSession> & {
  sessionId: string;
};

type ImportRecord = {
  sourceType: string;
  uploadedFile: string | null;
  status: "accepted" | "rejected_duplicate" | "rejected_invalid";
  parserWarnings: string[];
  rawMetadata: Record<string, unknown>;
};

interface SessionRepository {
  resetForTests(): Promise<void>;
  getSessionById(sessionId: string): Promise<StoredSleepSession | null>;
  listSessions(): Promise<StoredSleepSession[]>;
  listImportRecords(): Promise<ImportRecord[]>;
  findSessionByFingerprint(fingerprint: string): Promise<StoredSleepSession | null>;
  createSession(input: NormalizedSleepSessionInput): Promise<StoredSleepSession>;
  markRejectedImport(sourceType: string, filename: string | null, reason: ImportRecord["status"], metadata: Record<string, unknown>): Promise<void>;
  getAnalysisBySessionId(sessionId: string): Promise<StoredAnalysisSummary | null>;
}

declare global {
  var inMemorySessionRepositorySingleton: SessionRepository | undefined;
}

function segmentDurationInMinutes(start: string, end: string): number {
  return Math.max(0, Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000));
}

function buildSummary(input: Pick<NormalizedSleepSessionInput, "segments">) {
  return analyzeSession(
    input.segments.map((segment) => ({
      stage: segment.stage,
      minutes: segmentDurationInMinutes(segment.start, segment.end),
    })),
  );
}

function safeJsonParse<T>(value: string | null): T | null {
  if (value === null) {
    return null;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

function toStoredSession(session: SleepSession & { segments: SleepSegment[]; importRecords: PrismaImportRecord[] }): StoredSleepSession {
  const acceptedImportRecord = session.importRecords[0] ?? null;

  return {
    id: session.id,
    source: session.source as StoredSleepSession["source"],
    sourceSessionId: session.sourceSessionId,
    sleepStart: session.sleepStart.toISOString(),
    sleepEnd: session.sleepEnd.toISOString(),
    timezone: session.timezone,
    notes: session.notes,
    stageTotals: {
      awake: session.segments.reduce((total, segment) => (segment.stage === "awake" ? total + segmentDurationInMinutes(segment.start.toISOString(), segment.end.toISOString()) : total), 0),
      light: session.segments.reduce((total, segment) => (segment.stage === "light" ? total + segmentDurationInMinutes(segment.start.toISOString(), segment.end.toISOString()) : total), 0),
      deep: session.segments.reduce((total, segment) => (segment.stage === "deep" ? total + segmentDurationInMinutes(segment.start.toISOString(), segment.end.toISOString()) : total), 0),
      rem: session.segments.reduce((total, segment) => (segment.stage === "rem" ? total + segmentDurationInMinutes(segment.start.toISOString(), segment.end.toISOString()) : total), 0),
    },
    segments: session.segments.map((segment) => ({
      stage: segment.stage,
      start: segment.start.toISOString(),
      end: segment.end.toISOString(),
      sourceLabel: segment.sourceLabel ?? undefined,
    })),
    parserWarnings: safeJsonParse<string[]>(acceptedImportRecord?.parserWarnings ?? null) ?? [],
    uploadedFilename: acceptedImportRecord?.uploadedFile ?? null,
    rawMetadata: safeJsonParse<Record<string, unknown>>(acceptedImportRecord?.rawMetadata ?? null) ?? {},
    duplicateFingerprint: session.duplicateFingerprint,
    createdAt: session.createdAt.toISOString(),
  };
}

function toStoredAnalysis(analysis: AnalysisSummary): StoredAnalysisSummary {
  return {
    sessionId: analysis.sessionId,
    totalSleepMinutes: analysis.totalSleepMinutes,
    totalWindowMinutes: analysis.totalWindowMinutes,
    stageTotals: {
      awake: analysis.awakeMinutes,
      light: analysis.lightMinutes,
      deep: analysis.deepMinutes,
      rem: analysis.remMinutes,
    },
    stagePercentages: {
      awake: analysis.awakePercentage,
      light: analysis.lightPercentage,
      deep: analysis.deepPercentage,
      rem: analysis.remPercentage,
    },
    awakeningCount: analysis.awakeningCount,
    longestUninterruptedSleepBlock: analysis.longestSleepBlockMinute,
  };
}

function toImportRecord(record: PrismaImportRecord): ImportRecord {
  return {
    sourceType: record.sourceType,
    uploadedFile: record.uploadedFile,
    status: record.status,
    parserWarnings: safeJsonParse<string[]>(record.parserWarnings) ?? [],
    rawMetadata: safeJsonParse<Record<string, unknown>>(record.rawMetadata) ?? {},
  };
}

class InMemorySessionRepository implements SessionRepository {
  private sessions = new Map<string, StoredSleepSession>();

  private analyses = new Map<string, StoredAnalysisSummary>();

  private importRecords: ImportRecord[] = [];

  async resetForTests(): Promise<void> {
    this.sessions.clear();
    this.analyses.clear();
    this.importRecords = [];
  }

  async getSessionById(sessionId: string): Promise<StoredSleepSession | null> {
    return this.sessions.get(sessionId) ?? null;
  }

  async listSessions(): Promise<StoredSleepSession[]> {
    return [...this.sessions.values()].sort((a, b) => b.sleepStart.localeCompare(a.sleepStart));
  }

  async listImportRecords(): Promise<ImportRecord[]> {
    return [...this.importRecords];
  }

  async findSessionByFingerprint(fingerprint: string): Promise<StoredSleepSession | null> {
    for (const session of this.sessions.values()) {
      if (session.duplicateFingerprint === fingerprint) {
        return session;
      }
    }

    return null;
  }

  async createSession(input: NormalizedSleepSessionInput): Promise<StoredSleepSession> {
    const duplicateFingerprint = buildDuplicateFingerprint(input);
    const session: StoredSleepSession = {
      ...input,
      id: randomUUID(),
      duplicateFingerprint,
      createdAt: new Date().toISOString(),
    };

    this.sessions.set(session.id, session);

    const summary = buildSummary(session);
    this.analyses.set(session.id, {
      ...summary,
      sessionId: session.id,
    });

    this.importRecords.push({
      sourceType: session.source,
      uploadedFile: session.uploadedFilename,
      status: "accepted",
      parserWarnings: session.parserWarnings,
      rawMetadata: session.rawMetadata,
    });

    return session;
  }

  async markRejectedImport(sourceType: string, filename: string | null, reason: ImportRecord["status"], metadata: Record<string, unknown>): Promise<void> {
    this.importRecords.push({
      sourceType,
      uploadedFile: filename,
      status: reason,
      parserWarnings: [],
      rawMetadata: metadata,
    });
  }

  async getAnalysisBySessionId(sessionId: string): Promise<StoredAnalysisSummary | null> {
    return this.analyses.get(sessionId) ?? null;
  }
}

class PrismaSessionRepository implements SessionRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async resetForTests(): Promise<void> {
    return;
  }

  async getSessionById(sessionId: string): Promise<StoredSleepSession | null> {
    const session = await this.prisma.sleepSession.findUnique({
      where: { id: sessionId },
      include: {
        segments: true,
        importRecords: {
          where: { status: "accepted" },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    return session ? toStoredSession(session) : null;
  }

  async listSessions(): Promise<StoredSleepSession[]> {
    const sessions = await this.prisma.sleepSession.findMany({
      orderBy: { sleepStart: "desc" },
      include: {
        segments: true,
        importRecords: {
          where: { status: "accepted" },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    return sessions.map((session) => toStoredSession(session));
  }

  async listImportRecords(): Promise<ImportRecord[]> {
    const records = await this.prisma.importRecord.findMany({
      orderBy: { createdAt: "asc" },
    });

    return records.map((record) => toImportRecord(record));
  }

  async findSessionByFingerprint(fingerprint: string): Promise<StoredSleepSession | null> {
    const session = await this.prisma.sleepSession.findUnique({
      where: { duplicateFingerprint: fingerprint },
      include: {
        segments: true,
        importRecords: {
          where: { status: "accepted" },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    return session ? toStoredSession(session) : null;
  }

  async createSession(input: NormalizedSleepSessionInput): Promise<StoredSleepSession> {
    const duplicateFingerprint = buildDuplicateFingerprint(input);
    const summary = buildSummary(input);

    const session = await this.prisma.sleepSession.create({
      data: {
        source: input.source,
        sourceSessionId: input.sourceSessionId,
        sleepStart: new Date(input.sleepStart),
        sleepEnd: new Date(input.sleepEnd),
        timezone: input.timezone,
        notes: input.notes,
        duplicateFingerprint,
        segments: {
          create: input.segments.map((segment) => ({
            stage: segment.stage,
            start: new Date(segment.start),
            end: new Date(segment.end),
            sourceLabel: segment.sourceLabel ?? null,
          })),
        },
        analysisSummary: {
          create: {
            totalSleepMinutes: summary.totalSleepMinutes,
            totalWindowMinutes: summary.totalWindowMinutes,
            awakeMinutes: summary.stageTotals.awake,
            lightMinutes: summary.stageTotals.light,
            deepMinutes: summary.stageTotals.deep,
            remMinutes: summary.stageTotals.rem,
            awakePercentage: summary.stagePercentages.awake,
            lightPercentage: summary.stagePercentages.light,
            deepPercentage: summary.stagePercentages.deep,
            remPercentage: summary.stagePercentages.rem,
            awakeningCount: summary.awakeningCount,
            longestSleepBlockMinute: summary.longestUninterruptedSleepBlock,
          },
        },
        importRecords: {
          create: {
            sourceType: input.source,
            uploadedFile: input.uploadedFilename,
            status: "accepted",
            parserWarnings: JSON.stringify(input.parserWarnings),
            rawMetadata: JSON.stringify(input.rawMetadata),
          },
        },
      },
      include: {
        segments: true,
        importRecords: {
          where: { status: "accepted" },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    return toStoredSession(session);
  }

  async markRejectedImport(sourceType: string, filename: string | null, reason: ImportRecord["status"], metadata: Record<string, unknown>): Promise<void> {
    await this.prisma.importRecord.create({
      data: {
        sourceType,
        uploadedFile: filename,
        status: reason,
        parserWarnings: JSON.stringify([]),
        rawMetadata: JSON.stringify(metadata),
      },
    });
  }

  async getAnalysisBySessionId(sessionId: string): Promise<StoredAnalysisSummary | null> {
    const summary = await this.prisma.analysisSummary.findUnique({
      where: { sessionId },
    });

    return summary ? toStoredAnalysis(summary) : null;
  }
}

function getInMemoryRepository(): SessionRepository {
  if (!globalThis.inMemorySessionRepositorySingleton) {
    globalThis.inMemorySessionRepositorySingleton = new InMemorySessionRepository();
  }

  return globalThis.inMemorySessionRepositorySingleton;
}

const inMemoryRepository = getInMemoryRepository();

function shouldUseInMemoryRepository(): boolean {
  return process.env.NODE_ENV === "test" || process.env.SLEEP_REPOSITORY_DRIVER === "in-memory";
}

function createDefaultRepository(): SessionRepository {
  return shouldUseInMemoryRepository() ? inMemoryRepository : new PrismaSessionRepository(getPrismaClient());
}

let activeRepository: SessionRepository = createDefaultRepository();

export function setSessionRepositoryForTests(repository: SessionRepository): void {
  if (process.env.NODE_ENV === "test") {
    activeRepository = repository;
  }
}

export function resetRepositoryForTests(): void {
  if (process.env.NODE_ENV === "test") {
    activeRepository = inMemoryRepository;
    void inMemoryRepository.resetForTests();
  }
}

export async function getSessionById(sessionId: string): Promise<StoredSleepSession | null> {
  return activeRepository.getSessionById(sessionId);
}

export async function listSessions(): Promise<StoredSleepSession[]> {
  return activeRepository.listSessions();
}

export async function listImportRecords(): Promise<ImportRecord[]> {
  return activeRepository.listImportRecords();
}

export async function findSessionByFingerprint(fingerprint: string): Promise<StoredSleepSession | null> {
  return activeRepository.findSessionByFingerprint(fingerprint);
}

export async function createSession(input: NormalizedSleepSessionInput): Promise<StoredSleepSession> {
  return activeRepository.createSession(input);
}

export async function markRejectedImport(sourceType: string, filename: string | null, reason: ImportRecord["status"], metadata: Record<string, unknown>): Promise<void> {
  return activeRepository.markRejectedImport(sourceType, filename, reason, metadata);
}

export async function getAnalysisBySessionId(sessionId: string): Promise<StoredAnalysisSummary | null> {
  return activeRepository.getAnalysisBySessionId(sessionId);
}
