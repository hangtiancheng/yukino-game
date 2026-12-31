import { expect, test } from "@playwright/test";

test.describe("fullscreen route", (): void => {
  test("exposes the game stage as an application region", async ({
    page,
  }): Promise<void> => {
    await page.goto("./fullscreen");
    await expect(
      page.getByRole("application", { name: /yukino game game stage/i }),
    ).toBeVisible();
  });

  test("offers an exit-fullscreen link back to home", async ({
    page,
  }): Promise<void> => {
    await page.goto("./fullscreen");
    const exitLink = page.getByRole("link", {
      name: /exit fullscreen/i,
    });
    await expect(exitLink).toBeVisible();
    await exitLink.click();
    await expect(page).toHaveURL(/\/$/);
    await expect(
      page.getByRole("heading", { level: 1, name: /yukino game/i }),
    ).toBeVisible();
  });
});

test("preserves the active run when switching to fullscreen and back", async ({
  page,
}) => {
  await page.goto("./");
  await page.keyboard.press("Space");
  const score = page.locator("yukino-score");
  await expect(score).not.toHaveText("0000000");
  await page.getByRole("link", { name: "Fullscreen", exact: true }).click();
  await expect(page).toHaveURL(/\/fullscreen$/);
  await expect(score).not.toHaveText("0000000");
  await page.keyboard.press("Space");
  await expect(page.getByRole("application")).toBeFocused();
  await page.getByRole("link", { name: "Exit fullscreen" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(score).not.toHaveText("0000000");
});

test("keeps a fullscreen run paused after the tab becomes visible again", async ({
  page,
}) => {
  await page.goto("./fullscreen");
  await page.getByRole("button", { name: "Start game" }).click();
  await expect(page.getByText("In play", { exact: true })).toBeVisible();

  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  const paused = page.getByRole("heading", { name: "Paused" });
  await expect(paused).toBeVisible();

  await page.evaluate(() => {
    Reflect.deleteProperty(document, "hidden");
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(page.locator(".cabinet")).toHaveAttribute(
    "data-window-active",
    "true",
  );
  await expect(paused).toBeVisible();
  await page.keyboard.press("KeyP");
  await expect(paused).toBeHidden();
});
