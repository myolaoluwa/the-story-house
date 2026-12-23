import assert from "node:assert/strict";
import process from "node:process";
import { URL } from "node:url";
import { request } from "@playwright/test";

const context = await request.newContext({
  baseURL: "http://127.0.0.1:" + (process.argv[2] ?? "3197"),
});
const id = "4dce8000-532c-4907-8c2b-a890434f800d";
try {
  for (const [path, area] of [
    ["/client/dashboard", "client"],
    ["/client/projects", "client"],
    ["/client/account", "client"],
    ["/client/support", "client"],
    ["/client/invoices/" + id, "client"],
    ["/client/quotes/" + id, "client"],
    ["/client/projects/" + id, "client"],
    ["/staff/projects", "staff"],
    ["/scout/dashboard", "scout"],
  ]) {
    const result = await context.get(path, { maxRedirects: 0 });
    assert.equal(result.status(), 307, path);
    const redirect = new URL(result.headers().location, "http://localhost");
    assert.equal(redirect.pathname, "/login", path);
    assert.equal(redirect.searchParams.get("area"), area, path);
  }
  process.stdout.write("Portal sign-in guards passed\n");
} finally {
  await context.dispose();
}
