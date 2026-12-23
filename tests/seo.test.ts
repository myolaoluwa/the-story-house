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
