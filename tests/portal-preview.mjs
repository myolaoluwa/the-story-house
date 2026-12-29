import assert from "node:assert/strict";
import process from "node:process";
import { URL } from "node:url";
import { request } from "@playwright/test";

const context = await request.newContext({
  baseURL: "http://127.0.0.1:" + (process.argv[2] ?? "3197"),
});
try {
  for (const path of ["/login?area=client", "/client-login", "/client-dashboard"]) {
    const result = await context.get(path, { maxRedirects: 0 });
    assert.ok([307, 308].includes(result.status()), path);
    assert.equal(
      new URL(result.headers().location, "http://localhost").pathname,
      "/contact/general",
      path,
    );
  }
  for (const [path, area] of [
    ["/staff/projects", "staff"],
    ["/scout/dashboard", "scout"],
  ]) {
    const result = await context.get(path, { maxRedirects: 0 });
    assert.equal(result.status(), 307, path);
    const location = new URL(result.headers().location, "http://localhost");
    assert.equal(location.pathname, "/login", path);
    assert.equal(location.searchParams.get("area"), area, path);
  }
  process.stdout.write("Client sign-in removed and team guards passed\n");
} finally {
  await context.dispose();
}
