import { expect, test } from "@playwright/test";

test.describe("home route", () => {
  test("renders the Yukino Game hero and keyboard hints", async ({ page }) => {
    await page.goto("./");
    await expect(
      page.getByRole("heading", { level: 1, name: /yukino game/i }),
    ).toBeVisible();
    await expect(
      page
        .getByRole("region", { name: "Keyboard controls" })
        .getByText("Space"),
    ).toBeVisible();
  });

  test("reopens settings and persists the player name", async ({ page }) => {
    await page.goto("./");
    await expect(
      page.getByRole("heading", { name: "Top scores" }),
    ).toBeVisible();
    const settings = page.getByRole("button", { name: "Settings" });
    const trigger = page.locator("wa-button.settings-tool");
    await settings.click();
    await expect(page.getByRole("dialog", { name: "Settings" })).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    const name = page.getByRole("textbox", { name: "Player name" });
    await expect(name).toHaveValue("Stacker");
    await name.fill("Yukino Pilot");
    await name.press("Tab");
    await page.reload();
    await settings.click();
    await expect(name).toHaveValue("Yukino Pilot");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Settings" })).toBeHidden();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await settings.click();
    await expect(name).toBeVisible();
    const dialog = page.getByRole("dialog", { name: "Settings" });
    await dialog.getByRole("button", { name: "Close", exact: true }).click();
    await expect(dialog).toBeHidden();
  });

  test("lets players switch to hell difficulty", async ({ page }) => {
    await page.goto("./");
    await page.getByRole("button", { name: "Settings" }).click();
    const hell = page.getByRole("radio", { name: /^Hell/i });
    await hell.click();
    await expect(hell).toBeChecked();
    await expect(page.locator(".difficulty-badge")).toHaveText("Hell");
  });

  test("hard dropping raises the score and pause can be resumed", async ({
    page,
  }) => {
    await page.goto("./");
    const score = page.locator("yukino-score");
    await expect(score).toHaveText("0000000");
    await page.keyboard.press("Space");
    await expect(score).not.toHaveText("0000000");
    await page.keyboard.press("KeyP");
    await expect(page.getByRole("heading", { name: "Paused" })).toBeVisible();
    await page.getByRole("button", { name: "Resume", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Paused" })).toBeHidden();
  });

  test("follows the system theme and persists explicit appearance and audio settings", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("./");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.getByRole("button", { name: "Settings" }).click();
    await expect(page.getByRole("dialog", { name: "Settings" })).toBeVisible();
    await expect(page.getByRole("radio", { name: "System" })).toBeChecked();
    await page.getByRole("radio", { name: "Light", exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    const music = page.getByRole("switch", { name: "Music" });
    await music.press("Space");
    await expect(music).not.toBeChecked();
    await expect(
      page.getByRole("switch", { name: "Sound effects" }),
    ).toBeChecked();

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.getByRole("button", { name: "Settings" }).click();
    await expect(music).not.toBeChecked();
    await page.getByRole("radio", { name: "System" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });
});
