import {URL} from "node:url";
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const page = await browser.newPage({
    baseURL: "http://127.0.0.1:3197",
    viewport: { width: 390, height: 844 },
  });
  for (const area of ["staff", "scout"]) {
    await page.goto("/" + area + "/dashboard?lead=" + randomUUID());
    assert.equal(new URL(page.url()).searchParams.get("area"), area);
    assert.equal(await page.locator("article").count(), 0);
  }
  await page.goto("/team/apply");
  assert.match(page.url(), /login.*apply/);
  assert.equal((await page.goto("/r/invalid")).status(), 404);
  const code = randomUUID();
  await page.goto("/r/" + code);
  await page.getByText("Use this time only").click();
  await page.waitForURL("**/request-a-quote?ref=*");
  await page.locator("[name=ref]").waitFor();
  assert.equal(await page.inputValue("[name=ref]"), code);
  assert.equal(
    (await page.context().cookies()).some((c) => c.name === "story-referrals"),
    false,
  );
  const request = page.request;
  const intake = await request.post("/api/enquiries", {
    data: {
      name: "Test Scout",
      email: "test@example.test",
      service: "book-writing",
      brief: "Test unavailable database",
      consent: true,
      stage: "Draft",
      idempotencyKey: randomUUID(),
      ref: code,
    },
  });
  assert.equal(intake.status(), 503);
  await page.goto("/r/" + code);
  await page.getByText("Remember referrals").click();
  await page
    .getByRole("alert")
    .filter({ hasText: "could not be saved" })
    .waitFor();
  const exportResult = await request.post("/team/export", {
    form: { area: "staff" },
    maxRedirects: 0,
  });
  assert.equal(exportResult.status(), 403);
} finally {
  await browser.close();
}
