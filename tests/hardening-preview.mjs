/* global document, innerWidth, PerformanceObserver, performance */
import assert from "node:assert/strict";
import process from "node:process";
import { URL } from "node:url";
import { chromium } from "@playwright/test";

const browser = await chromium.launch({ channel: "msedge" });
try {
  const context = await browser.newContext({
    baseURL: "http://127.0.0.1:" + (process.argv[2] ?? "3197"),
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (message) => {
    if (
      message.type() === "error" &&
      /Content Security Policy|Refused to (execute|load|connect)/i.test(
        message.text(),
      )
    )
      errors.push(message.text());
  });
  await page.addInitScript(() => {
    const observations = { lcp: 0, cls: 0 };
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) observations.lcp = entry.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        if (!entry.hadRecentInput) observations.cls += entry.value;
    }).observe({ type: "layout-shift", buffered: true });
    document.addEventListener(
      "DOMContentLoaded",
      () => (document.documentElement.dataset.lab = "ready"),
    );
    Object.defineProperty(document, "labObservations", { value: observations });
  });
  const res = await page.goto("/");
  assert.equal(res.status(), 200);
  const csp = res.headers()["content-security-policy"];
  assert.match(csp, /object-src 'none'/);
  assert.match(csp, /form-action 'self'/);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await document.querySelector("main img").decode();
  });
  await page.waitForFunction(() => document.labObservations.lcp > 0);
  const lab = await page.evaluate(() => ({
    ttfb: Math.round(
      performance.getEntriesByType("navigation")[0].responseStart,
    ),
    lcp: Math.round(document.labObservations.lcp),
    cls: document.labObservations.cls,
    fits: document.documentElement.scrollWidth <= innerWidth,
  }));
  assert.ok(lab.fits);
  await page.getByRole("button", { name: "Final", exact: true }).click();
  await page
    .getByRole("link", { name: "Request a Quote", exact: true })
    .first()
    .click();
  await page.locator("#enquire").waitFor();
  const portal = await context.request.get("/client/dashboard", {
    maxRedirects: 0,
  });
  assert.match(portal.headers()["x-robots-tag"], /noindex/);
  assert.equal(portal.headers()["referrer-policy"], "no-referrer");
  assert.equal(
    new URL(portal.headers().location, "http://localhost").pathname,
    "/login",
  );
  assert.deepEqual(errors, []);
  process.stdout.write(JSON.stringify(lab) + "\n");
} finally {
  await browser.close();
}
