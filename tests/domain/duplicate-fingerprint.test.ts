import { buildDuplicateFingerprint } from "../../src/domain/duplicate-fingerprint";

it("builds the same fingerprint for equivalent normalized sessions", () => {
  const a = buildDuplicateFingerprint({
    source: "manual",
    sleepStart: "2026-03-18T22:00:00Z",
    sleepEnd: "2026-03-19T06:00:00Z",
    stageTotals: { awake: 20, light: 220, deep: 120, rem: 120 },
    sourceSessionId: null,
  });

  const b = buildDuplicateFingerprint({
    source: "manual",
    sleepStart: "2026-03-18T22:00:00Z",
    sleepEnd: "2026-03-19T06:00:00Z",
    stageTotals: { awake: 20, light: 220, deep: 120, rem: 120 },
    sourceSessionId: null,
  });

  expect(a).toBe(b);
});

it("changes fingerprint when source differs", () => {
  const manual = buildDuplicateFingerprint({
    source: "manual",
    sleepStart: "2026-03-18T22:00:00Z",
    sleepEnd: "2026-03-19T06:00:00Z",
    stageTotals: { awake: 20, light: 220, deep: 120, rem: 120 },
    sourceSessionId: null,
  });

  const generic = buildDuplicateFingerprint({
    source: "generic",
    sleepStart: "2026-03-18T22:00:00Z",
    sleepEnd: "2026-03-19T06:00:00Z",
    stageTotals: { awake: 20, light: 220, deep: 120, rem: 120 },
    sourceSessionId: null,
  });

  expect(manual).not.toBe(generic);
});
