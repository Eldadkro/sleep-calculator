import { expect, test } from "@playwright/test";

if (typeof Bun === "undefined") {
  test("blocks the same manually entered night twice", async ({ page }) => {
    await page.goto("/import");

    await page.getByLabel("sleep start").fill("2026-03-18T22:00:00Z");
    await page.getByLabel("sleep end").fill("2026-03-19T06:00:00Z");
    await page.getByLabel("awake").fill("20");
    await page.getByLabel("light").fill("220");
    await page.getByLabel("deep").fill("120");
    await page.getByLabel("rem").fill("120");

    await page.getByRole("button", { name: "Import manual session" }).click();
    await expect(page.getByText("Manual entry imported.")).toBeVisible();

    await page.getByRole("button", { name: "Import manual session" }).click();
    await expect(page.getByText("already been imported")).toBeVisible();
  });
}
