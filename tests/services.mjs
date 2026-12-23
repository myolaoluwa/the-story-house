/* global document, innerWidth */
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import process from "node:process";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const context = await browser.newContext({
    baseURL: "http://127.0.0.1:" + (process.argv[2] ?? "3197"),
    viewport: { width: 390, height: 900 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.goto("/services");
  const services = await page
    .locator("main .service-list a")
    .evaluateAll((links) => links.map((link) => link.href));
  assert.equal(services.length, 17);
  for (const href of services) {
    assert.equal((await page.goto(href)).status(), 200);
    assert.ok(
      await page
        .getByRole("heading", { name: "What we can scope" })
        .isVisible(),
    );
  }
  await page.goto("/");
  await page.getByRole("link", { name: "My manuscript is ready" }).click();
  await page.getByRole("link", { name: "Ask about this service" }).click();
  await page.waitForFunction(
    () => document.querySelector("#stage")?.value === "My manuscript is ready",
  );
  await page.goto("/services/finder");
  await page.locator("[name=stage]").selectOption("I am writing my book");
  await page.locator("[name=genre]").selectOption("Memoir");
  await page.locator("[name=goal]").selectOption("unsure");
  await page.getByRole("button", { name: "Find a service" }).click();
  await page
    .getByRole("heading", { name: "Book writing & ghostwriting" })
    .waitFor();
  await page.getByText(/passages you want to preserve/).waitFor();
  await page
    .locator("#recommendation")
    .getByRole("link", { name: "Request a quote" })
    .click();
  await page.waitForFunction(
    () =>
      document.querySelector("#service")?.value === "book-writing" &&
      document.querySelector("#stage")?.value === "I am writing my book",
  );
  await page.goto("/pricing");
  assert.equal(await page.locator(".comparison-row").count(), 17);
  await page
    .getByRole("link", { name: "Request a quote for Amazon KDP support" })
    .click();
  await page.waitForFunction(
    () => document.querySelector("#service")?.value === "amazon-kdp",
  );
  await page.goto("/portfolio");
  assert.equal(await page.locator(".work-link").count(), 3);
  await page.getByRole("link", { name: "Cover design", exact: true }).click();
  await page.waitForURL("**/portfolio?category=*");
  assert.equal(await page.locator(".work-link").count(), 1);
  await page.getByRole("link", { name: "Beyond the Headland" }).click();
  await page.getByRole("link", { name: "Request similar work" }).click();
  await page.waitForFunction(
    () => document.querySelector("#service")?.value === "book-cover-design",
  );
  await page.goto("/portfolio/lighthouse-line-edit");
  await page.getByRole("button", { name: "Final", exact: true }).click();
  assert.match(
    await page.locator("blockquote").innerText(),
    /^My father lit the lamp at dusk/,
  );
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of [
      "/services/finder",
      "/services/editing-proofreading",
      "/pricing",
      "/portfolio",
      "/portfolio/headland-interior",
    ]) {
      await page.goto(path);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path + " at " + width,
      );
      if (width === 390) {
        const result = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();
        assert.deepEqual(
          result.violations.map((v) => ({
            id: v.id,
            nodes: v.nodes.map((n) => n.target),
          })),
          [],
          path,
        );
      }
    }
  }
  assert.equal((await page.goto("/portfolio/unknown-sample")).status(), 404);
  process.stdout.write("Phase 14 browser checks passed\n");
} finally {
  await browser.close();
}
