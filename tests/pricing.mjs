/* global document,innerWidth,process */
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import sharp from "sharp";
const browser = await chromium.launch({ channel: "msedge" });
const price = (n) =>
  "USD " +
  ((n * 70) / 100).toLocaleString("en-US", { minimumFractionDigits: 2 });
const reference = [997, 1697, 2897];
try {
  const page = await browser.newPage({
    baseURL: "http://127.0.0.1:" + (process.argv[2] ?? 3176),
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(12000);
  for (const path of ["/", "/pricing"]) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    assert.deepEqual(
      await page.locator(".planPrice strong").allTextContents(),
      reference.map(price),
    );
    for (const width of [1440, 960, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 960 });
      const section = page.locator("#pricing");
      if (width === 1440 || width === 390)
        await sharp(await section.screenshot())
          .resize(Math.min(840, width))
          .toFile("test-results/price" + width + ".jpg");
      if (width <= 940) {
        for (const i of [1, 2, 0]) {
          await section.locator("button").nth(i).click();
          assert.equal(
            await section.locator("article:visible strong").innerText(),
            price(reference[i]),
          );
        }
      } else assert.equal(await section.locator("article:visible").count(), 3);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path + width,
      );
    }
  }
  const rates = {
    "book-writing": [997],
    "editing-proofreading": [249, 497],
    "book-cover-design": [249, 497],
    "book-formatting": [249, 497],
    "amazon-kdp": [377],
    ingramspark: [627],
    "audiobook-production": [497],
    "book-marketing": [377, 597],
    "social-media-marketing": [249],
    "book-trailers": [377],
    "author-websites": [497],
    "author-support": [127],
  };
  for (const [slug, values] of Object.entries(rates)) {
    const displayed = await page
      .locator("#rate-" + slug + " .rateLine")
      .allTextContents();
    assert.equal(displayed.length, values.length);
    values.forEach((v, i) => assert.ok(displayed[i].includes(price(v)), slug));
  }
  for (const [i, service] of [
    "amazon-kdp",
    "editing-proofreading",
    "book-marketing",
  ].entries()) {
    await page.goto("/pricing");
    await page.locator(".planTabs button").nth(i).click();
    await page.locator(".planGrid article:visible a").click();
    await page.waitForFunction(
      (s) => document.querySelector("#service")?.value === s,
      service,
    );
    assert.ok((await page.inputValue("#brief")).includes(price(reference[i])));
  }
  process.stdout.write(
    "Three packages, 16 single-service rates, five widths and quote handoffs passed\n",
  );
} finally {
  await browser.close();
}
