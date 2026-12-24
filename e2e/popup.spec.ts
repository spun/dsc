import { expect, test } from "@playwright/test";
import { runBookmarklet } from "./run-bookmarklet.js";

test("popup has its styles applied", async ({ page }) => {
  await page.goto("https://www.twitch.tv/videos/100285305");
  await runBookmarklet(page);
  // Use position value set by our popup.css
  await expect(page.locator("#dsc_popup")).toHaveCSS("position", "fixed");
});
