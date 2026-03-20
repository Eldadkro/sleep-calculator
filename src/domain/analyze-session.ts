import { CANONICAL_SLEEP_STAGES, createStageTotals, type SleepStage } from "@/domain/sleep-stages";

export type AnalyzeSegmentInput = {
  stage: SleepStage;
  minutes: number;
};

export type SessionAnalysisSummary = {
  totalSleepMinutes: number;
  totalWindowMinutes: number;
  stageTotals: Record<SleepStage, number>;
  stagePercentages: Record<SleepStage, number>;
  awakeningCount: number;
  longestUninterruptedSleepBlock: number;
};

export function analyzeSession(segments: AnalyzeSegmentInput[]): SessionAnalysisSummary {
  const stageTotals = createStageTotals({});
  let awakeningCount = 0;
  let longestUninterruptedSleepBlock = 0;
  let currentSleepBlock = 0;

  for (const segment of segments) {
    stageTotals[segment.stage] += segment.minutes;

    if (segment.stage === "awake" && segment.minutes > 0) {
      awakeningCount += 1;
      if (currentSleepBlock > longestUninterruptedSleepBlock) {
        longestUninterruptedSleepBlock = currentSleepBlock;
      }
      currentSleepBlock = 0;
    } else {
      currentSleepBlock += segment.minutes;
    }
  }

  if (currentSleepBlock > longestUninterruptedSleepBlock) {
    longestUninterruptedSleepBlock = currentSleepBlock;
  }

  const totalWindowMinutes = Object.values(stageTotals).reduce((sum, value) => sum + value, 0);
  const totalSleepMinutes = totalWindowMinutes - stageTotals.awake;

  const stagePercentages = CANONICAL_SLEEP_STAGES.reduce(
    (accumulator, stage) => {
      accumulator[stage] = totalSleepMinutes === 0 ? 0 : (stageTotals[stage] / totalSleepMinutes) * 100;
      return accumulator;
    },
    createStageTotals({}),
  );

  return {
    totalSleepMinutes,
    totalWindowMinutes,
    stageTotals,
    stagePercentages,
    awakeningCount,
    longestUninterruptedSleepBlock,
  };
}
