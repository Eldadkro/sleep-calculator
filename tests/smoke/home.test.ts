import { renderToStaticMarkup } from "react-dom/server";

import HomePage from "../../app/page";

it("shows the sleep dashboard heading", async () => {
  const html = renderToStaticMarkup(await HomePage());
  expect(html).toContain("Sleep Distribution");
});
