export const CANONICAL_SLEEP_STAGES = ["awake", "light", "deep", "rem"] as const;

export type SleepStage = (typeof CANONICAL_SLEEP_STAGES)[number];

export type StageTotals = Record<SleepStage, number>;

export const EMPTY_STAGE_TOTALS: StageTotals = {
  awake: 0,
  light: 0,
  deep: 0,
  rem: 0,
};

export function createStageTotals(partial: Partial<StageTotals>): StageTotals {
  return {
    awake: partial.awake ?? 0,
    light: partial.light ?? 0,
    deep: partial.deep ?? 0,
    rem: partial.rem ?? 0,
  };
}
