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
  await page.goto("/contact");
  await page
    .getByRole("link", { name: "Request a consultation", exact: true })
    .first()
    .click();
  assert.equal(await page.inputValue("#service"), "author-support");
  await page.fill("#brief", "I’d like to discuss the structure of my memoir.");
  await page.fill("#name", "Preview Author");
  await page.fill("#email", "author@example.test");
  await page.getByText("Book details and times that work for you").click();
  await page.getByLabel("Genre or book type").fill("Memoir");
  await page.getByLabel("Approximate word count").fill("52000");
  await page.getByLabel("Target date").fill("2031-08-01");
  await page
    .getByLabel("Preferred days, times and time zone")
    .fill("Tuesday morning, WAT");
  await page.check("[name=consent]");
  const attempts = [];
  await page.route("**/api/enquiries", async (route) => {
    attempts.push(route.request().postDataJSON());
    await route.fulfill(
      attempts.length === 1
        ? { status: 503, json: { error: "Preview intake offline" } }
        : { status: 201, json: { reference: "TEST-FIXTURE", queued: true } },
    );
  });
  const send = page.getByRole("button", { name: "Send consultation request" });
  await send.click();
  await page.getByRole("alert").getByText("Preview intake offline").waitFor();
  assert.equal(
    await page.getByLabel("Genre or book type").inputValue(),
    "Memoir",
  );
  await send.click();
  await page.getByText("Consultation request received").waitFor();
  assert.match(
    await page.getByRole("status").innerText(),
    /only after a time is agreed/,
  );
  assert.deepEqual(attempts[0], attempts[1]);
  assert.equal(attempts[1].intent, "consultation");
  assert.equal(attempts[1].wordCount, "52000");
  assert.equal(attempts[1].availability, "Tuesday morning, WAT");
  await page.goto("/contact/general");
  assert.equal(await page.locator("select").count(), 0);
  await page.fill("#brief", "Do you help authors choose a service?");
  await page.fill("#name", "Preview Author");
  await page.fill("#email", "author@example.test");
  await page.check("[name=consent]");
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await page.getByText("Enquiry received").waitFor();
  assert.equal(attempts[2].intent, "general");
  await page.goto("/resources");
  const links = await page
    .locator(".guide-list h2 a")
    .evaluateAll((items) => items.map((item) => item.href));
  assert.equal(links.length, 3);
  for (const href of links) {
    assert.equal((await page.goto(href)).status(), 200);
    assert.equal(await page.locator(".guide-content h2").count(), 4);
  }
  await page.goto(links[0]);
  await page
    .locator(".studio-end")
    .getByRole("link", { name: "Request a quote" })
    .click();
  await page.waitForFunction(
    () => document.querySelector("#service")?.value === "editing-proofreading",
  );
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of [
      "/contact/consultation",
      "/contact/general",
      "/resources",
      links[0],
    ]) {
      await page.goto(route);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        route + " at " + width,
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
          route,
        );
      }
    }
  }
  process.stdout.write("Phase 15 browser checks passed\n");
} finally {
  await browser.close();
}
