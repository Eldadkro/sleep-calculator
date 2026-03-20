import { renderToStaticMarkup } from "react-dom/server";

import { StageDistributionChart } from "../../src/components/stage-distribution-chart";

it("shows each canonical sleep stage in the legend", () => {
  const html = renderToStaticMarkup(<StageDistributionChart data={{ awake: 20, light: 220, deep: 120, rem: 120 }} />);

  expect(html).toContain("REM");
  expect(html).toContain("Deep");
});
