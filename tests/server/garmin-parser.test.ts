import { readFileSync } from "node:fs";

import { parseGarminSleepExport } from "../../src/server/import/garmin-parser";

it("parses a garmin export into canonical stages", async () => {
  const contents = readFileSync("tests/fixtures/garmin-sleep-export.json", "utf8");
  const result = await parseGarminSleepExport(contents);

  expect(result.stageTotals.deep).toBeGreaterThan(0);
  expect(result.source).toBe("garmin");
});
