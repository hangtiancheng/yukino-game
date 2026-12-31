import { expect, test } from "@playwright/test";

test.use({ hasTouch: true, isMobile: true, reducedMotion: "reduce" });

for (const route of ["./", "./fullscreen"]) {
  test(`touch controls stay reachable on ${route} after resizing`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(route);
    await page.getByRole("button", { name: "Start game" }).tap();
    const stage = page.getByRole("application");
    const controls = page.getByRole("group", { name: "Touch controls" });
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [430, 740],
      [768, 1024],
      [1024, 768],
      [915, 550],
      [844, 390],
      [568, 320],
    ] as const) {
      await test.step(`${width} × ${height}`, async () => {
        await page.setViewportSize({ width, height });
        await expect(stage).toBeInViewport({ ratio: 0.99 });
        await expect(controls).toBeInViewport({ ratio: 0.99 });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
      });
    }
    await controls.getByRole("button", { name: "Drop", exact: true }).tap();
    await expect(page.locator("yukino-score")).not.toHaveText("0000000");
    await page.getByRole("button", { name: "Settings" }).tap();
    await expect(page.locator(".cabinet-status")).toContainText("Paused");
    await page.getByRole("button", { name: "Close", exact: true }).tap();
    await page.getByRole("button", { name: "Resume", exact: true }).tap();
    await expect(controls).toBeVisible();
  });
}
