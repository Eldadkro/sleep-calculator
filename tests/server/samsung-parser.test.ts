import { readFileSync } from "node:fs";

import { parseSamsungSleepExport } from "../../src/server/import/samsung-parser";

it("parses a samsung export into canonical stages", async () => {
  const contents = readFileSync("tests/fixtures/samsung-health-sleep.json", "utf8");
  const result = await parseSamsungSleepExport(contents);

  expect(result.stageTotals.light).toBeGreaterThan(0);
  expect(result.source).toBe("samsung");
});
