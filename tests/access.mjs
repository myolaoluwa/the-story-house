/* global document,innerWidth */
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import process from "node:process";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const context = await browser.newContext({
    baseURL: "http://localhost:" + (process.argv[2] ?? 3171),
  });
  const page = await context.newPage();
  const failed = [];
  page.on("response", (r) => {
    if (r.request().resourceType() === "stylesheet" && r.status() >= 400)
      failed.push(r.status());
  });
  page.setDefaultTimeout(10000);
  for (const path of [
    "/login?area=client",
    "/client/register",
    "/client/register?mode=recovery",
    "/login?area=staff",
    "/login?area=scout",
    "/login?area=apply",
    "/login?area=admin",
  ]) {
    assert.equal((await page.goto(path)).status(), 200);
    assert.equal(await page.locator(".mast").isVisible(), false);
    assert.ok(await page.locator("main h1").isVisible());
    assert.ok(await page.getByLabel("Email address").isVisible());
    for (const width of [320, 390, 768, 821, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path + width,
      );
    }
    if (path.includes("client")) {
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      assert.deepEqual(
        result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        [],
        path,
      );
    }
  }
  await page.goto("/login?area=client&failed=1");
  if (await page.locator("#accessEmail").isDisabled()) {
    assert.ok(
      await page.getByText(/Sign-in is currently unavailable/).isVisible(),
    );
    assert.ok(await page.locator(".accessSubmit").isDisabled());
  } else {
    assert.ok(await page.getByRole("alert").isVisible());
    await page.getByRole("button", { name: "Show password" }).click();
    assert.equal(
      await page.locator("#accessPassword").getAttribute("type"),
      "text",
    );
    await page.getByRole("button", { name: "Hide password" }).click();
    assert.equal(
      await page.locator("#accessPassword").getAttribute("type"),
      "password",
    );
  }
  await page.getByText("Other account types").click();
  assert.equal(
    await page
      .getByRole("navigation", { name: "Account areas" })
      .getByRole("link")
      .count(),
    4,
  );
  await page.getByText("Forgot password?").click();
  await page.getByRole("heading", { name: "Reset password" }).waitFor();
  await page.getByText("Back to client sign-in").click();
  await page.getByText("Create a client account").click();
  await page
    .getByRole("heading", { name: "Create a client account" })
    .waitFor();
  await page.getByText("Back to website").click();
  await page.locator(".mast").waitFor();
  assert.deepEqual(failed, []);
  process.stdout.write(
    "Account layout, navigation, status and accessibility passed\n",
  );
} finally {
  await browser.close();
}
