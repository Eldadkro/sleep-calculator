import { importManualSession } from "../../src/server/import/manual-import";

it("blocks the same manually entered night twice", async () => {
  const payload = {
    sleepStart: "2026-03-18T22:00:00Z",
    sleepEnd: "2026-03-19T06:00:00Z",
    stageTotals: { awake: 20, light: 220, deep: 120, rem: 120 },
    notes: null,
    timezone: null,
  };

  await importManualSession(payload);

  await expect(importManualSession(payload)).rejects.toThrow("already been imported");
});
