import { afterEach, expect, it, vi } from "vitest";
afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});
it("excludes drafts and noindex collections from canonical production paths", async () => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://house.example/");
  vi.stubEnv("ALLOW_INDEXING", "true");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
  const { default: sitemap } = await import("@/app/sitemap");
  const { pageMeta } = await import("@/lib/site");
  const urls = (await sitemap()).map((x) => x.url);
  expect(urls).toContain("https://house.example/request-a-quote");
  expect(urls).not.toContain("https://house.example/privacy-policy");
  expect(urls).not.toContain("https://house.example/authors");
  expect(new Set(urls).size).toBe(urls.length);
  for (const url of urls)
    expect(pageMeta(new URL(url).pathname).alternates?.canonical).toBe(url);
});
it("keeps local previews out of the sitemap even with the flag set", async () => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://localhost:3000");
  vi.stubEnv("ALLOW_INDEXING", "true");
  const { default: sitemap } = await import("@/app/sitemap");
  expect(await sitemap()).toEqual([]);
});

it("does not index Vercel Preview builds even when an indexing origin is set", async () => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://house.example");
  vi.stubEnv("ALLOW_INDEXING", "true");
  vi.stubEnv("VERCEL_ENV", "preview");
  const { default: sitemap } = await import("@/app/sitemap");
  const { default: robots } = await import("@/app/robots");
  expect(await sitemap()).toEqual([]);
  expect(robots().sitemap).toBeUndefined();
});

it("shares only local, branded cards with canonical HTTPS URLs", async () => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://house.example");
  const { pageMeta } = await import("@/lib/site");
  const { projects } = await import("@/lib/portfolio");
  const { readFileSync } = await import("node:fs");
  const { default: sharp } = await import("sharp");
  for (const id of ["author-services"]) {
    const bytes = readFileSync("public/share/" + id + ".jpg");
    expect(await sharp(bytes).metadata()).toMatchObject({
      width: 1200,
      height: 630,
      format: "jpeg",
    });
  }
  for (const p of projects) {
    const path = "/portfolio/" + p.id;
    const { twitter, openGraph } = pageMeta(path, p.title, p.detail);
    expect(openGraph.url).toBe("https://house.example" + path);
    expect(openGraph.images?.[0]).toMatchObject({
      url: "https://house.example/share/author-services.jpg",
      alt: expect.stringContaining("editing"),
    });
    expect(twitter.card).toBe("summary_large_image");
    expect(twitter.images).toEqual(openGraph.images);
  }
  expect(pageMeta("/").openGraph.description).toContain("The Story House");
  expect(pageMeta("/blog/example").openGraph.type).toBe("article");
});
