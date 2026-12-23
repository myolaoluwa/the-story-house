/* global document, innerWidth, console */
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const page = await browser.newPage({ baseURL: "http://127.0.0.1:3197" });
  for (const width of [320, 390, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    for (const route of [
      "/books",
      "/authors",
      "/blog",
      "/testimonials",
      "/books/submit",
      "/authors/submit",
      "/testimonials/submit",
    ]) {
      const response = await page.goto(route);
      assert.equal(response.status(), 200, route);
      assert.ok(
        await page
          .locator("meta[name=robots]")
          .first()
          .getAttribute("content")
          .then((x) => x.includes("noindex")),
      );
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        route + width,
      );
      if (route.endsWith("submit"))
        assert.equal(await page.locator("form").getAttribute("method"), "post");
      if (route.endsWith("submit"))
        assert.ok(await page.locator("form button").isDisabled());
    }
  }
  for (const path of [
    "/books/missing",
    "/authors/missing",
    "/resources/missing",
    "/blog/missing",
    "/testimonials/missing",
  ])
    assert.equal((await page.goto(path)).status(), 404, path);
  await page.goto("/admin");
  assert.match(page.url(), /login/);
  await page.goto("/request-a-quote?service=book-writing");
  await page.waitForFunction(
    () => document.querySelector("#service").value === "book-writing",
  );
  assert.equal(await page.locator("form").getAttribute("method"), "post");
  await page.fill("#name", "Preview Test");
  await page.fill("#email", "preview@example.test");
  await page.selectOption("#stage", { index: 1 });
  await page.fill("#brief", "A labelled preview enquiry");
  await page.check("[name=consent]");
  let attempts = 0,
    payload;
  await page.route("**/api/enquiries", (route) => {
    attempts++;
    payload = route.request().postDataJSON();
    return route.fulfill({ status: 503, json: { error: "Preview offline" } });
  });
  await page.click("form button");
  await page.getByText("Preview offline").waitFor({ timeout: 5000 });
  assert.equal(payload.consent, true);
  const key = payload.idempotencyKey;
  await page.click("form button");
  await page.waitForLoadState("networkidle");
  assert.equal(attempts, 2);
  assert.equal(payload.idempotencyKey, key);
  console.log(
    "Preview passed: layouts, noindex, unavailable forms, missing records, admin redirect, quote payload and failed request retry",
  );
} finally {
  await browser.close();
}
