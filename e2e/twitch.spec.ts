import { expect, test, type Page } from "@playwright/test";
import { runBookmarklet } from "./run-bookmarklet";

const twitchLiveTests = ({ name, url }: { name: string; url: string }) => {
  test.describe(name, () => {
    test("should have downloaded a file", async ({ page }) => {
      // Start listening first (no await here)
      const downloadPromise = page.waitForEvent("download");
      await page.goto(url);
      // Run the bookmarklet
      await runBookmarklet(page);
      const download = await downloadPromise;
      expect(download.suggestedFilename()).toMatch(/\.m3u8$/i);
    });
  });
};

const twitchVodTests = ({ name, url }: { name: string; url: string }) => {
  test.describe(name, () => {
    // Run tests in order, and skip the rest if one fails
    test.describe.configure({ mode: "serial" });

    let page: Page;
    test.beforeAll(async ({ browser }) => {
      page = await browser.newPage();
      await page.goto(url);
    });

    test.afterAll(async () => {
      await page.close();
    });

    test("should show the popup window", async () => {
      // Make sure the element isn't there yet
      const popup = page.locator("#dsc_popup");
      await expect(popup).toHaveCount(0);
      // Run the bookmarklet
      await runBookmarklet(page);
      // Playwright keeps retrying until it appears or times out
      await expect(popup).toBeVisible();
    });

    test("should contain at least one download element", async () => {
      const items = page.locator("#dsc_popup ul li");
      // "Multiple" means at least two. This waits until the second one shows up
      await expect(items.nth(1)).toBeVisible();
    });

    test('should have downloaded a file"', async () => {
      const items = page.locator("#dsc_popup ul li");
      // Start listening first (no await here)
      const downloadPromise = page.waitForEvent("download");
      await items.first().click();
      const download = await downloadPromise;
      expect(download.suggestedFilename()).toMatch(/\.m3u8$/i);
    });
  });
};

test.describe("Twitch live", () => {
  [
    {
      // This is the channel with the highest viewer count in the "Always On" category
      // https://www.twitch.tv/directory/category/always-on?sort=VIEWER_COUNT
      name: "Always live channel",
      url: "https://www.twitch.tv/theburntpeanut_247",
      expectedFileName: "theburntpeanut_247.m3u8",
    },
  ].forEach(twitchLiveTests);
});

test.describe("Twitch VOD", () => {
  [
    {
      // Old vods use different format segment.
      // See twitch.js for more info.
      name: "Bob Ross Anniversary video (legacy formats)",
      url: "https://www.twitch.tv/videos/100285305",
    },
    {
      name: "Bob Ross Anniversary video (modern formats)",
      url: "https://www.twitch.tv/videos/2374922078",
    },
  ].forEach(twitchVodTests);
});
