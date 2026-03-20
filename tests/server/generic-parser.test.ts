import { readFileSync } from "node:fs";

import { parseGenericSleepFile } from "../../src/server/import/generic-parser";

it("parses generic json sleep segments", async () => {
  const contents = readFileSync("tests/fixtures/generic-sleep.json", "utf8");
  const result = await parseGenericSleepFile(contents, "generic-sleep.json");

  expect(result.stageTotals.rem).toBeGreaterThan(0);
  expect(result.source).toBe("generic");
});

it("parses generic csv sleep segments", async () => {
  const contents = readFileSync("tests/fixtures/generic-sleep.csv", "utf8");
  const result = await parseGenericSleepFile(contents, "generic-sleep.csv");

  expect(result.stageTotals.deep).toBeGreaterThan(0);
});
