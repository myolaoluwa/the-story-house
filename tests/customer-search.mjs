/* global document, innerWidth, innerHeight, process */
import { chromium } from "@playwright/test";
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
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const requests = [];
  p.on("request", (r) => requests.push(r.url() + " " + (r.postData() ?? "")));
  const response = await p.request.get("/api/public-search");
  assert.equal(response.status(), 200);
  assert.ok(response.headers()["cache-control"].includes("no-store"));
  const entries = await response.json();
  assert.equal(entries.filter((e) => e.kind === "Service").length, 17);
  assert.equal(entries.filter((e) => e.kind === "Price").length, 16);
  assert.equal(entries.filter((e) => e.kind === "Studio").length, 32);
  assert.ok(
    entries.every((e) =>
      /^\/(services|portfolio|resources|pricing|tools|faq|client\/support|request-a-quote|contact)(\/|#|$)/.test(
        e.href,
      ),
    ),
  );
  await p.goto("/");
  await p.waitForLoadState("networkidle");
  const launch = p.getByRole("button", { name: "Search The Story House" });
  await launch.click();
  const field = p.getByRole("searchbox", {
    name: "Search publishing questions",
  });
  await field.waitFor();
  const first = p.locator(".askResults a").first();
  for (const width of [1440, 390, 320]) {
    await p.setViewportSize({ width, height: width === 320 ? 510 : 820 });
    await field.fill("");
    await p
      .getByRole("button", { name: "How much does editing cost?" })
      .click();
    await first.waitFor();
    assert.match(await first.innerText(), /USD 174.30/);
    assert.ok(
      await p.locator(".askWindow").evaluate((el) => {
        const rect = el.getBoundingClientRect();
        return (
          rect.right <= innerWidth &&
          rect.bottom <= innerHeight &&
          el.scrollWidth <= el.clientWidth
        );
      }),
    );
    await p.screenshot({
      path: "test-results/search-" + width + ".jpg",
      quality: 86,
    });
  }
  await p.setViewportSize({ width: 390, height: 820 });
  const axe = await new AxeBuilder({ page: p })
    .include(".askWindow")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  assert.deepEqual(
    axe.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    [],
  );
  for (const [query, href] of [
    ["Do I need a manuscript?", "/faq#answer-6"],
    ["How much to publish my book?", "/pricing"],
    ["How do I publish on Amazon?", "/services/amazon-kdp"],
    ["I need a ghostwriter", "/services/book-writing"],
    ["Where is my project?", "/client/support"],
    ["Calculate royalties", "/tools/royalty-calculator"],
    ["River of Salt", "/portfolio/river-of-salt"],
    ["Do you guarantee sales?", "/faq#answer-7"],
  ]) {
    await field.fill(query);
    assert.equal(await first.getAttribute("href"), href, query);
  }
  for (const query of [
    "What is your refund deadline?",
    "unpublishedSECRETfoo",
    "How much does translation cost?",
    "Guarantee 5000 sales",
    "Can you edit by tomorrow?",
  ]) {
    await field.fill(query);
    await p.getByText(/couldn’t find a reliable match/).waitFor();
    assert.equal(await p.locator(".askResults a").count(), 0);
  }
  assert.ok(!requests.some((s) => s.includes("unpublishedSECRETfoo")));
  await p.keyboard.press("Escape");
  await field.waitFor({ state: "hidden" });
  assert.ok(await launch.evaluate((el) => document.activeElement === el));
  await p.route("**/api/public-search", (r) =>
    r.fulfill({ status: 503, body: "Unavailable" }),
  );
  await launch.click();
  await p.getByRole("button", { name: "Retry search" }).waitFor();
  await p.unroute("**/api/public-search");
  await p.getByRole("button", { name: "Retry search" }).click();
  await field.fill("cover price");
  await first.click();
  await p.waitForURL("**/pricing#rate-book-cover-design");
  await p.goto("/support");
  await p.getByRole("searchbox").fill("guarantee");
  assert.equal(await p.locator("main .askResults a").count(), 1);
  await p.goto("/login?area=client");
  assert.equal(await launch.count(), 0);
  assert.deepEqual(errors, []);
  process.stdout.write(
    "Customer search passed including source links, unknowns, recovery, privacy and accessibility\n",
  );
} finally {
  await b.close();
}
