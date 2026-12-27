/* global document, getComputedStyle */
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import process from "node:process";
const browser = await chromium.launch({ channel: "msedge" });
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({
      viewport: { width, height: 930 },
      reducedMotion: "no-preference",
    });
    page.setDefaultTimeout(12000);
    await page.goto("http://localhost:" + process.argv[2] + "/");
    const hero = page.locator(".heroFilm video");
    await page.waitForFunction(
      () => document.querySelector(".heroFilm video").currentTime > 0.15,
    );
    assert.ok(
      await hero.evaluate(
        (v) => v.muted && v.loop && v.playsInline && v.duration === 10,
      ),
    );
    assert.equal(
      await page
        .locator(".filmToggle, .heroFilm button, .heroFilm video[controls]")
        .count(),
      0,
    );
    const endings = page.locator(".heroWords span");
    assert.equal(await endings.count(), 2);
    await endings.evaluateAll((nodes) => {
      for (const node of nodes) node.getAnimations()[0].pause();
    });
    for (const time of [0, 3600, 3800, 4000, 4200, 4400, 7200, 7600, 7800]) {
      const opacity = await endings.evaluateAll(
        (nodes, time) =>
          nodes.map((node) => {
            node.getAnimations()[0].currentTime = time;
            return Number(getComputedStyle(node).opacity);
          }),
        time,
      );
      assert.ok(opacity[0] === 0 || opacity[1] === 0);
      if (time === 0 || time === 4000) assert.equal(opacity[time / 4000], 1);
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForFunction(
      () => document.querySelector(".heroFilm video").paused,
    );
    assert.equal(await endings.last().isVisible(), false);
    await page.fill("#reply", "author@example.test");
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    assert.equal(await page.inputValue("#email"), "author@example.test");
    await page.reload();
    await page.waitForLoadState("networkidle");
    assert.ok(await hero.evaluate((v) => v.paused && !v.currentSrc));
    await page.close();
  }
} finally {
  await browser.close();
}
