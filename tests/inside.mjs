/* global document,innerWidth,process */
import { chromium } from "@playwright/test";
/* global getComputedStyle */
/* global window */
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "msedge" });
try {
  const context = await b.newContext({
    baseURL: "http://localhost:" + (process.argv[2] ?? 3176),
    reducedMotion: "reduce",
  });
  const p = await context.newPage();
  p.setDefaultTimeout(15000);
  const urls = new Set();
  for (const page of [1, 2]) {
    await p.goto("/portfolio?page=" + page);
    for (const link of await p
      .locator(".folioGrid a,.work-link")
      .evaluateAll((nodes) => nodes.map((a) => a.pathname)))
      urls.add(link);
  }
  assert.equal(urls.size, 35);
  for (const path of urls) {
    const res = await p.request.get(path);
    assert.equal(res.status(), 200, path);
    const html = await res.text();
    assert.ok(
      html.includes('href="#look-inside"') &&
        html.includes('id="look-inside"') &&
        (html.includes('class="leafText"') ||
          html.includes("sourceLeaf")),
      path,
    );
  }
  for (const [width, slug] of [
    [1440, "the-man-i-was-never-supposed-to-love"],
    [390, "master-the-martini"],
    [1440, "river-of-salt"],
    [768, "game-plan-pages"],
    [390, "clockwork"],
    [320, "lighthouse-line-edit"],
  ]) {
    await p.setViewportSize({ width, height: 960 });
    await p.goto("/portfolio/" + slug);
    await p.locator(".lookLink").click();
    await p.waitForURL("**#look-inside");
    const main = p.locator(".insideBook>.readingView");
    const stage = main.locator(".bookStage");
    await stage.locator(".readerSpread .leaf").first().waitFor();
    assert.equal(await stage.locator(".readerSpread .leaf").count(), 2);
    const dimensions = await stage.boundingBox();
    assert.ok(Math.abs(dimensions.width / dimensions.height - 1.27253) < 0.01);
    if (width === 1440) assert.ok(Math.abs(dimensions.width - 710) < 2);
    await p.evaluate(() => document.fonts.ready);
    await main.locator(".readerSpread img").evaluateAll((images) =>
      Promise.all(images.map((img) => img.decode())),
    );
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await p
      .locator("#look-inside")
      .screenshot({ path: "test-results/inside-" + width + ".jpg" });
    const prev = main.getByRole("button", { name: "Previous spread" }),
      next = main.getByRole("button", { name: "Next spread" }),
      counter = main.locator(".readingBar output");
    const total = Number((await counter.textContent()).split(" of ")[1]);
    async function waitForSpread(number) {
      await p.waitForFunction(
        (n) => document.querySelector(".insideBook>.readingView .readingBar output")
          ?.textContent?.includes("Spread " + n + " of "),
        number,
      );
    }
    assert.ok(await prev.isDisabled());
    if (slug === "the-man-i-was-never-supposed-to-love") {
      const box = await stage.boundingBox();
      await stage.click({ position: { x: box.width * 0.75, y: box.height / 2 } });
      await waitForSpread(2);
      assert.ok(await prev.isEnabled());
      await stage.hover();
      const scrollBefore = await p.evaluate(() => window.scrollY);
      await p.mouse.wheel(0, 420);
      await waitForSpread(3);
      assert.equal(await p.evaluate(() => window.scrollY), scrollBefore);
      await prev.click();
      await waitForSpread(2);
      await prev.click();
      await waitForSpread(1);
      assert.ok(await prev.isDisabled());
    }
    if (width === 390) {
      await stage.dispatchEvent("touchstart", {
        touches: [{ identifier: 1, clientX: 290, clientY: 146 }],
      });
      await stage.dispatchEvent("touchend", {
        changedTouches: [{ identifier: 1, clientX: 44, clientY: 148 }],
      });
      await waitForSpread(2);
      assert.ok(await prev.isEnabled());
      await prev.click();
      await waitForSpread(1);
    }
    await stage.press("ArrowRight");
    await waitForSpread(2);
    assert.ok(await prev.isEnabled());
    for (let number = 3; number <= total; number++) {
      await next.click();
      await waitForSpread(number);
    }
    assert.ok(await next.isDisabled());
    await p.getByRole("button", { name: "Expand reader" }).click();
    const dialog = p.locator(".insideBook dialog[open]");
    await dialog.waitFor();
    await p.keyboard.press("ArrowLeft");
    await waitForSpread(total - 1);
    assert.ok(
      await dialog.getByRole("button", { name: "Next spread" }).isEnabled(),
    );
    await p.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert.ok(
      await p
        .locator(".insideHeading button")
        .evaluate((el) => document.activeElement === el),
    );
    if (width === 390) {
      const axe = await new AxeBuilder({ page: p })
        .include("#look-inside")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      assert.deepEqual(
        axe.violations.map((v) => v.id),
        [],
      );
    }
  }
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await p.setViewportSize({ width: 1440, height: 960 });
  await p.goto("/portfolio/the-man-i-was-never-supposed-to-love");
  const animated = p.locator(".insideBook>.readingView .bookStage");
  const frame = await animated.boundingBox();
  await animated.click({ position: { x: frame.width * 0.8, y: frame.height / 2 } });
  const sheet = animated.locator(".turnSheet");
  await sheet.waitFor();
  assert.equal(await sheet.locator(".turnFace").count(), 2);
  assert.equal(
    await sheet.evaluate((el) => getComputedStyle(el).animationName),
    "book-turn-forward",
  );
  await p.waitForFunction(() =>
    document.querySelector(".insideBook>.readingView .readingBar output")
      ?.textContent?.includes("Spread 2 of 5"),
  );
  assert.equal(await animated.locator(".turnSheet").count(), 0);
  process.stdout.write(
    "35 reader links, page boundaries, keyboard, expanded view, responsive widths and accessibility passed\n",
  );
} finally {
  await b.close();
}
