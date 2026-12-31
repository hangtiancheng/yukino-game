import { expect, test } from "@playwright/test";

test.describe("home route", () => {
  test("renders the Yukino Game heading and keyboard hints", async ({
    page,
  }) => {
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
    await settings.click();
    await expect(page.getByRole("dialog", { name: "Settings" })).toBeVisible();
    await expect(settings).toHaveAttribute("aria-expanded", "true");
    const name = page.getByRole("textbox", { name: "Player name" });
    await expect(name).toHaveValue("Stacker");
    await name.fill("Yukino Pilot");
    await name.press("Tab");
    await page.reload();
    await settings.click();
    await expect(name).toHaveValue("Yukino Pilot");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Settings" })).toBeHidden();
    await expect(settings).toHaveAttribute("aria-expanded", "false");
    await expect(settings).toBeFocused();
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

  test("Space activates the start button without dropping a piece", async ({
    page,
  }) => {
    await page.goto("./");
    const start = page.getByRole("button", { name: "Start game" });
    await start.press("Space");
    await expect(page.getByRole("application")).toBeFocused();
    await expect(page.getByText("In play", { exact: true })).toBeVisible();
    await expect(page.locator("yukino-score")).toHaveText("0000000");
    await expect(page.locator(".ghost-cell")).toHaveCount(4);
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

  test("pauses and freezes a run when the window loses focus", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.clock.install();
    await page.goto("./");
    const cabinet = page.locator(".cabinet");
    const stage = page.getByRole("application");
    const paused = page.getByRole("heading", { name: "Paused" });
    const time = page
      .locator(".hud-item")
      .filter({ hasText: "Time" })
      .locator("strong");
    await expect(cabinet).toHaveAttribute("data-window-active", "true");
    await expect(stage).toBeFocused();
    const focusedBorder = await cabinet.evaluate(
      (element) => getComputedStyle(element).borderTopColor,
    );
    await page.keyboard.press("Space");
    await expect(page.locator("yukino-score")).not.toHaveText("0000000");
    await page.keyboard.down("ArrowDown");
    await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    await expect(cabinet).toHaveAttribute("data-window-active", "false");
    await expect(cabinet).not.toHaveCSS("border-top-color", focusedBorder);
    await expect(paused).toBeVisible();
    const elapsed = await time.innerText();
    const cells = () =>
      stage
        .locator(".board-cell")
        .evaluateAll((nodes) =>
          nodes.map((node) => node.getAttribute("style")),
        );
    const frozenCells = await cells();

    await page.clock.runFor(1500);
    await expect(time).toHaveText(elapsed);
    expect(await cells()).toEqual(frozenCells);
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await expect(cabinet).toHaveAttribute("data-window-active", "true");
    await expect(cabinet).toHaveCSS("border-top-color", focusedBorder);
    await expect(paused).toBeVisible();
    await page.keyboard.up("ArrowDown");
    await page.getByRole("button", { name: "Resume", exact: true }).click();
    await expect(paused).toBeHidden();
    await page.clock.runFor(1500);
    await expect(time).not.toHaveText(elapsed);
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
