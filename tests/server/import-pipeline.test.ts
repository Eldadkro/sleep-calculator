import { importManualSession } from "../../src/server/import/manual-import";
import { importFromFile } from "../../src/server/import/import-file";
import { getTrendPoints } from "../../src/server/query/sleep-query";
import { resetRepositoryForTests } from "../../src/server/repositories/session-repository";

const genericJson = JSON.stringify({
  sleepStart: "2026-03-18T22:00:00Z",
  sleepEnd: "2026-03-19T06:00:00Z",
  segments: [
    { stage: "light", start: "2026-03-18T22:00:00Z", end: "2026-03-19T01:00:00Z" },
    { stage: "deep", start: "2026-03-19T01:00:00Z", end: "2026-03-19T03:00:00Z" },
    { stage: "rem", start: "2026-03-19T03:00:00Z", end: "2026-03-19T05:00:00Z" },
    { stage: "awake", start: "2026-03-19T05:00:00Z", end: "2026-03-19T06:00:00Z" },
  ],
});

it("allows equivalent sessions from different sources", async () => {
  resetRepositoryForTests();
  await importManualSession({
    sleepStart: "2026-03-18T22:00:00Z",
    sleepEnd: "2026-03-19T06:00:00Z",
    stageTotals: { awake: 60, light: 180, deep: 120, rem: 120 },
    notes: null,
    timezone: null,
  });

  const imported = await importFromFile(genericJson, "generic-sleep.json");
  expect(imported.source).toBe("generic");
});

it("keeps trends free of blocked duplicate imports", async () => {
  resetRepositoryForTests();
  await importFromFile(genericJson, "generic-sleep.json");
  await expect(importFromFile(genericJson, "generic-sleep.json")).rejects.toThrow("already been imported");

  const points = await getTrendPoints();
  expect(points).toHaveLength(1);
});
