/* global document,window */
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import process from "node:process";
import { log } from "node:console";
const b = await chromium.launch({ channel: "msedge" });
try {
  const p = await b.newPage({
    baseURL: "http://127.0.0.1:" + (process.argv[2] ?? 3161),
    viewport: { width: 390, height: 850 },
  });
  p.setDefaultTimeout(15000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (msg) => {
    if (msg.type() === "error") log(msg.text().slice(0, 150));
  });
  const go = async (slug) => {
    const res = await p.goto("/tools/" + slug);
    assert.equal(res.status(), 200);
    await p.waitForLoadState("networkidle");
  };
  const button = p.locator(".toolForm .action");
  const get = async () => {
    const [file] = await Promise.all([
      p.waitForEvent("download"),
      button.click(),
    ]);
    return file.path();
  };
  await p.goto("/");
  await p.locator("#film video").evaluate(async (v) => {
    await v.play();
    v.pause();
    if (v.duration < 11) throw Error("Short film");
  });
  await p
    .locator("#service-planner")
    .getByRole("button", { name: "Launch" })
    .click();
  assert.match(
    await p.locator(".scopePanel a").getAttribute("href"),
    /book-marketing/,
  );
  await p.goto("/support");
  await p.getByRole("searchbox").fill("guarantee");
  assert.equal(await p.locator("main .askResults a").count(), 1);
  await p.goto("/services/book-writing");
  await p.fill("#reply", "author@example.test");
  await p.getByRole("button", { name: "Continue", exact: true }).click();
  assert.equal(await p.inputValue("#service"), "book-writing");
  await go("word-count");
  await p.fill("textarea", "Hello, world!");
  await button.click();
  await p.getByText(/2 words/).waitFor();
  await go("title-generator");
  await p.fill("textarea", "Blue river");
  await button.click();
  await p.getByText(/Beyond Blue river/).waitFor();
  log("Model interface", await p.evaluate(() => "LanguageModel" in window));
  if (!(await p.evaluate(() => "LanguageModel" in window))) {
    await p.getByRole("button", { name: "Get AI suggestions" }).click();
    await p.getByText(/unavailable in this browser/).waitFor();
  }
  await go("royalty-calculator");
  for (const [i, v] of ["10", "60", "2"].entries())
    await p.locator(".toolForm input").nth(i).fill(v);
  await button.click();
  await p.getByText(/4.00/).waitFor();
  for (const [slug, value] of [
    ["isbn-barcode-generator", "9780306406157"],
    ["qr-code-generator", "https://example.test/"],
    ["mockup-generator", "public/study-0.webp"],
  ]) {
    await go(slug);
    if (slug === "mockup-generator") await p.setInputFiles("input", value);
    else await p.fill("input", value);
    await button.click();
    await p.getByText("Save PNG").waitFor();
    assert.ok(
      await p.evaluate(() => document.documentElement.scrollWidth <= 390),
      slug,
    );
  }
  await go("ebook-designer");
  await p.fill("[name=title]", "Example & Test");
  await p.fill("[name=author]", "Studio");
  await p.fill("textarea", "Chapter One\nAt the shore.\nChapter Two\nThe end.");
  const book = await get();
  await go("epub-validator");
  await p.setInputFiles("input", book);
  await button.click();
  await p.getByText(/2 reading-order/).waitFor();
  await go("epub-to-pdf");
  await p.setInputFiles("input", book);
  const proof = await get();
  await go("pdf-to-word");
  await p.setInputFiles("input", proof);
  const doc = await get();
  await go("manuscript-readiness-checker");
  await p.setInputFiles("input", doc);
  await p.waitForFunction(() =>
    document.querySelector("textarea").value.includes("shore"),
  );
  assert.deepEqual(errors, []);
  log(
    "Film, draft checks, templates, calculator, graphics and EPUB → PDF → DOCX → text passed",
  );
} finally {
  await b.close();
}
