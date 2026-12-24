import type { Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { DEV_SERVER } from "./server.js";

export async function runBookmarklet(page: Page) {
  const browserName = page.context().browser()?.browserType().name();
  if (browserName === "webkit") {
    // WebKit doesn't have a permission for local-network-access like the others.
    // Read the file from disk and hand the text to the page to run instead.
    await page.evaluate(await readFile("public/dist/main-bundle.js", "utf8"));
  } else {
    await page.addScriptTag({ url: `${DEV_SERVER}/dist/main-bundle.js` });
  }
}
