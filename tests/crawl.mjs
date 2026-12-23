/* global document,innerWidth */
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import { URL } from "node:url";
import process from "node:process";
import { log } from "node:console";
const browser = await chromium.launch({ channel: "msedge" });
const baseURL = "http://127.0.0.1:"+(process.argv[2]??"3197");
try {
  const context = await browser.newContext({
    baseURL,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const paths = new Set([
    "/",
    "/request-a-quote",
    "/services",
    "/login",
    "/authors",
    "/books",
    "/faq",
    "/pricing",
    "/about",
    "/contact",
    "/how-it-works",
    "/portfolio",
    "/blog",
    "/testimonials",
  ]);
  const issues = new Set();
  for (const path of paths) {
    const res = await page.goto(path);
    assert.equal(res.status(), 200, path);
    assert.ok(
      (
        await page.locator("meta[name=robots]").first().getAttribute("content")
      ).includes("noindex"),
      path,
    );
    for (const href of await page
      .locator("a[href]")
      .evaluateAll((links) => links.map((a) => a.href))) {
      const url = new URL(href);
      if (
        url.origin === baseURL &&
        !/^\/(client|admin|staff|scout|api)\//.test(url.pathname)
      )
        paths.add(url.pathname);
    }
    if (
      path.startsWith("/services/") &&
      path !== "/services/editing-proofreading"
    )
      continue;
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      if (
        !(await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ))
      )
        issues.add(path + " overflow " + width);
    }
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    for (const v of result.violations)
      issues.add(
        path +
          " " +
          v.id +
          " " +
          v.nodes
            .slice(0, 3)
            .map((n) => n.target.join(" "))
            .join(","),
      );
  }
  const redirect = await context.request.get("/home", { maxRedirects: 0 });
  assert.equal(redirect.status(), 308);
  assert.equal(new URL(redirect.headers().location, baseURL).pathname, "/");
  log("Crawled", paths.size, "routes", Array.from(issues));
  assert.equal(issues.size, 0);
} finally {
  await browser.close();
}
