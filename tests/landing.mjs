/* global document, innerWidth, process */
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const page = await browser.newPage({
    baseURL: "http://127.0.0.1:" + process.argv[2],
    reducedMotion: "reduce",
  });
  await page.goto("/");
  page.setDefaultTimeout(7000);
  for (const width of [1440, 390, 320, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 930 });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await document.querySelector("main img").decode();
    });
    await page.screenshot({
      path: "test-results/home-" + width + ".png",
      fullPage: true,
      caret: "initial",
    });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      String(width),
    );
    if (width === 390 || width === 1440) {
      await page.getByRole("button", { name: "Original", exact: true }).focus();
      await page.keyboard.press("Enter");
      assert.match(
        await page.locator("#our-work blockquote").innerText(),
        /Every night/,
      );
      await page.getByRole("button", { name: "Final", exact: true }).click();
      assert.match(
        await page.locator("#our-work blockquote").innerText(),
        /^My father lit the lamp at dusk/,
      );
      await page.getByRole("button", { name: "Editor’s marks" }).click();
      await page.getByText("Can I enquire with just an idea?").focus();
      await page.keyboard.press("Enter");
      assert.ok(await page.getByText(/A few sentences will do/).isVisible());
      await page.locator(".opening a[href='#enquire']").click();
      await page.waitForURL("**/#enquire");
      const mast = await page.locator(".mast").boundingBox();
      const field = await page.locator("#service").boundingBox();
      assert.ok(mast.y === 0 && field.y > mast.height && field.y < 930);
      await page.locator(".topQuote").click();
      await page.selectOption("#service", { label: "I’m not sure yet" });
      await page.selectOption("#stage", { label: "I need guidance" });
      await page.fill("#brief", "Preview test for an author");
      await page.fill("#name", "Preview Author");
      await page.fill("#email", "test@example.test");
      await page.check("[name=consent]");
      await page.route("**/api/enquiries", (route) =>
        route.fulfill({ status: 503, json: { error: "Preview offline" } }),
      );
      await page.getByRole("button", { name: "Send enquiry" }).click();
      await page.getByText("Preview offline").waitFor();
      assert.equal(
        await page.inputValue("#brief"),
        "Preview test for an author",
      );
      await page.goto("/");
      await page.reload();
    }
    if (width === 390) {
      await page.getByLabel("Open navigation").click();
      await page.getByRole("button", { name: "Services" }).click();
      await page.keyboard.press("Escape");
      await page.keyboard.press("Escape");
      assert.ok(await page.getByLabel("Open navigation").isVisible());
    }
  }
  await page
    .locator("summary")
    .filter({ hasText: "Editing & proofreading" })
    .click();
  assert.ok(await page.getByText(/Choose a developmental/).isVisible());
  await page.getByRole("link", { name: "My manuscript is ready" }).click();
  await page.getByText("Ask about this service").click();
  await page.waitForFunction(
    () =>
      document.querySelector("#service")?.value === "editing-proofreading" &&
      document.querySelector("#stage")?.value === "My manuscript is ready",
  );
} finally {
  await browser.close();
}
