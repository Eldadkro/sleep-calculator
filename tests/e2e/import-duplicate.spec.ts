import { expect, test } from "@playwright/test";

const genericFile = JSON.stringify({
  sleepStart: "2026-03-21T22:00:00Z",
  sleepEnd: "2026-03-22T06:00:00Z",
  segments: [
    { stage: "light", start: "2026-03-21T22:00:00Z", end: "2026-03-22T01:00:00Z" },
    { stage: "deep", start: "2026-03-22T01:00:00Z", end: "2026-03-22T03:00:00Z" },
    { stage: "rem", start: "2026-03-22T03:00:00Z", end: "2026-03-22T05:00:00Z" },
    { stage: "awake", start: "2026-03-22T05:00:00Z", end: "2026-03-22T06:00:00Z" },
  ],
});

if (typeof Bun === "undefined") {
  test("duplicate file imports are rejected and excluded from trends", async ({ page }) => {
    await page.goto("/import");

    await page.getByLabel("filename").fill("generic-sleep.json");
    await page.getByLabel("contents").fill(genericFile);
    await page.getByRole("button", { name: "Import file" }).click();
    await expect(page.getByText("File import accepted.")).toBeVisible();

    await page.getByRole("button", { name: "Import file" }).click();
    await expect(page.getByText("already been imported")).toBeVisible();

    await page.goto("/trends");
    await expect(page.locator("li", { hasText: "2026-03-21" })).toHaveCount(2);
  });
}
