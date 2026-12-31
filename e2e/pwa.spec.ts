import { expect, test } from "@playwright/test";

test("can start a run offline after the service worker activates", async ({
  page,
  context,
}) => {
  await page.goto("./");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  const response = await page.reload();
  expect(response?.fromServiceWorker()).toBe(true);
  await page.getByRole("button", { name: "Start game" }).click();
  await expect(page.getByText("In play", { exact: true })).toBeVisible();
});
