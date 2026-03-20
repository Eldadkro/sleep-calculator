import { renderToStaticMarkup } from "react-dom/server";

import { TrendChart } from "../../src/components/trend-chart";

it("renders a trend title and date labels", () => {
  const html = renderToStaticMarkup(<TrendChart title="REM Trend" points={[{ date: "2026-03-18", value: 90 }]} />);

  expect(html).toContain("REM Trend");
  expect(html).toContain("2026-03-18");
});
