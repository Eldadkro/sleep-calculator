import { analyzeSession } from "../../src/domain/analyze-session";

it("computes stage percentages and total sleep", () => {
  const summary = analyzeSession([
    { stage: "light", minutes: 240 },
    { stage: "deep", minutes: 120 },
    { stage: "rem", minutes: 90 },
    { stage: "awake", minutes: 30 },
  ]);

  expect(summary.totalSleepMinutes).toBe(450);
  expect(summary.stagePercentages.deep).toBeCloseTo(26.67, 1);
  expect(summary.awakeningCount).toBe(1);
  expect(summary.longestUninterruptedSleepBlock).toBe(450);
});
