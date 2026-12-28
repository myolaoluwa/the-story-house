/* global document, innerWidth, process */
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { URL } from "node:url";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const page = await browser.newPage({
    baseURL: "http://127.0.0.1:" + (process.argv[2] ?? 3171),
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(15000);
  async function inspect(name, selector) {
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 980 });
      await page.evaluate(async (selector) => {
        await document.fonts.ready;
        await Promise.all(
          [...document.querySelectorAll(selector + " img")].map((img) => {
            img.loading = "eager";
            return img.decode();
          }),
        );
      }, selector);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name + width,
      );
      if (width !== 320)
        await (name === "shelf" ? page.locator(selector) : page).screenshot({
          path: "test-results/" + name + width + ".jpg",
          quality: 85,
        });
    }
  }
  await page.goto("/#spotlight");
  await page.locator("#spotlight").evaluate((el) => el.scrollIntoView());
  const rail = page.locator(".spotRail");
  assert.equal(await rail.locator("a:visible").count(), 12);
  await inspect("shelf", "#spotlight");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.locator("#spotlight").evaluate((el) => el.scrollIntoView());
  await page.mouse.move(5, 5);
  await page.waitForFunction(
    () => document.querySelector(".spotRail").scrollLeft > 3,
  );
  await rail.hover();
  await rail.dispatchEvent("touchstart");
  await rail.dispatchEvent("touchend");
  const afterTouch = await rail.evaluate((el) => el.scrollLeft);
  await page.waitForFunction(
    (x) => document.querySelector(".spotRail").scrollLeft > x + 4,
    afterTouch,
  );
  assert.equal(await page.locator("#spotlight button").count(), 0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForTimeout(100);
  const before = await rail.evaluate((el) => el.scrollLeft);
  await page.waitForTimeout(300);
  assert.equal(await rail.evaluate((el) => el.scrollLeft), before);
  await page.goto("/portfolio");
  const grid = page.locator("#work .folioGrid a");
  assert.equal(await grid.count(), 24);
  await inspect("folio", ".folioGrid");
  const paths = await grid.evaluateAll((els) => els.map((a) => a.href));
  await page.getByRole("link", { name: "Next", exact: true }).click();
  await page.waitForURL(/page=2/);
  paths.push(...(await grid.evaluateAll((els) => els.map((a) => a.href))));
  assert.equal(new Set(paths).size, 32);
  const services = new Set();
  for (const url of paths) {
    const response = await page.request.get(url);
    assert.equal(response.status(), 200, url);
    const link = (await response.text()).match(
      /href="(\/request-a-quote\?service=[^"]+)"/,
    );
    assert.ok(link, url);
    services.add(link[1]);
  }
  await page.goto("/portfolio");
  await page
    .locator(".folioTools nav a")
    .filter({ hasText: "Illustrations" })
    .click();
  await page.waitForURL(/type=Illustrations/);
  assert.equal(await grid.count(), 3);
  await page.goto("/portfolio");
  await page.locator("select[name=genre]").selectOption("Memoir");
  await page.waitForURL(/genre=Memoir/);
  const input = page.locator("input[name=q]");
  await input.fill("zzzz");
  await input.press("Enter");
  await page.getByText(/No matching projects/).waitFor();
  await page.getByText("Clear filters").click();
  await page.waitForURL(/portfolio#work/);
  await input.fill("River of Salt");
  await input.press("Enter");
  await page.waitForURL(/q=River/);
  assert.equal(await grid.count(), 2);
  await grid.first().focus();
  await page.keyboard.press("Enter");
  await page.waitForURL("**/portfolio/river-of-salt");
  await inspect("work", ".folioPreview");
  await page.getByRole("button", { name: "3D book" }).click();
  await page.locator(".cover3d").waitFor();
  await page.locator(".folioProject nav a").last().click();
  await page.locator(".folioWide img").evaluate((img) => img.decode());
  for (const path of services) {
    const service = new URL(path, page.url()).searchParams.get("service");
    await page.goto(path);
    await page.waitForFunction(
      (s) => document.querySelector("#service")?.value === s,
      service,
    );
  }
  process.stdout.write(
    "Spotlight, layout, filters, 32 projects, cover views and " +
      services.size +
      " service selections passed\n",
  );
} finally {
  await browser.close();
}
