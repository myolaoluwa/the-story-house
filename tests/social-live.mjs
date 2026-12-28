import { request } from "@playwright/test";
import assert from "node:assert/strict";
import process from "node:process";
import { readFileSync, readdirSync } from "node:fs";
const baseURL = process.argv[2];
assert.match(baseURL, /^https:\/\/[^/]+$/);
const client = await request.newContext({ baseURL });
try {
  for (const path of [
    "/",
    "/services/book-cover-design",
    "/portfolio",
    "/portfolio/river-of-salt",
    "/pricing",
    "/tools/royalty-calculator",
    "/resources",
    "/request-a-quote",
  ]) {
    const response = await client.get(path, {
      headers: {
        "User-Agent":
          path === "/pricing" ? "Twitterbot/1.0" : "facebookexternalhit/1.1",
      },
    });
    assert.equal(response.status(), 200, path);
    const head = (await response.text()).split("</head>")[0];
    const tag = (name) =>
      head.match(
        new RegExp('<meta (?:property|name)="' + name + '" content="([^"]+)"'),
      )?.[1];
    assert.equal(tag("og:site_name"), "The Story House", path);
    assert.equal(
      tag("og:url")?.replace(/\/$/, ""),
      (baseURL + path).replace(/\/$/, ""),
    );
    assert.equal(tag("twitter:card"), "summary_large_image");
    assert.equal(tag("og:image"), baseURL + "/share/author-services.jpg");
    assert.equal(tag("twitter:image"), tag("og:image"));
    assert.equal(tag("og:image:width"), "1200");
    assert.equal(tag("og:image:height"), "630");
    assert.ok(tag("og:image:alt") && tag("og:title") && tag("og:description"));
    if (path === "/")
      assert.match(tag("og:description"), /book|manuscript|publish/i);
    process.stdout.write(path + " " + tag("og:title") + "\n");
  }
  const names = readdirSync("public/share").filter((f) => f.endsWith(".jpg"));
  for (let i = 0; i < names.length; i += 5)
    await Promise.all(
      names.slice(i, i + 5).map(async (name) => {
        const image = await client.get("/share/" + name);
        assert.equal(image.status(), 200);
        assert.match(image.headers()["content-type"], /image\/jpeg/);
        assert.ok(
          (await image.body()).equals(readFileSync("public/share/" + name)),
          name,
        );
      }),
    );
  process.stdout.write(names.length + " images verified\n");
  const login = await client.get("/login?area=admin");
  assert.match(await login.text(), /Editorial sign-in/);
  for (const path of ["/admin", "/admin/copy"]) {
    const response = await client.get(path, { maxRedirects: 0 });
    assert.equal(response.status(), 307);
    assert.match(response.headers().location, /\/login/);
  }
  process.stdout.write(
    "Editorial sign-in and unauthenticated redirects verified\n",
  );
} finally {
  await client.dispose();
}
