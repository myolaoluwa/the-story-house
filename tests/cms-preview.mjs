import assert from "node:assert/strict";
import process from "node:process";
import { chromium } from "@playwright/test";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const context = await browser.newContext({
    baseURL: "http://127.0.0.1:" + (process.argv[2] ?? "3197"),
  });
  const page = await context.newPage();
  for (const path of [
    "/admin/copy",
    "/admin/copy/preview/00000000-0000-4000-8000-000000000000",
  ]) {
    const response = await context.request.get(path, { maxRedirects: 0 });
    assert.equal(response.status(), 307, path);
    assert.match(response.headers().location, /\/login/);
  }
  for (const [path, title] of [
    ["/", "From manuscript to publication."],
    ["/pricing", "What does it cost to publish your book?"],
    ["/services/editing-proofreading", "Editing & proofreading"],
    ["/portfolio", "Portfolio"],
    ["/resources", "Guides for authors"],
    ["/privacy-policy", "Privacy policy"],
  ]) {
    assert.equal((await page.goto(path)).status(), 200, path);
    const heading = await page.locator("main h1").evaluate((el) => {
      const heading = el.cloneNode(true);
      heading
        .querySelectorAll("[aria-hidden=true]")
        .forEach((node) => node.remove());
      return heading.textContent;
    });
    assert.equal(heading.replace(/\s+/g, " ").trim(), title);
  }
  process.stdout.write("CMS preview access and default copy checks passed\n");
} finally {
  await browser.close();
}
