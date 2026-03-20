import { readFileSync } from "node:fs";

it("documents how to start the app locally", () => {
  const readme = readFileSync("README.md", "utf8");
  expect(readme).toContain("bun install");
  expect(readme).toContain("bun run dev");
});
