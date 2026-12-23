import { it, expect, vi, afterEach } from "vitest";
import Highlights from "@/app/highlights";
import { renderToStaticMarkup } from "react-dom/server";
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
it("shows only available public highlights and hides the section during an outage", async () => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://fixture.example.test");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "test-only");
  const urls: URL[] = [];
  vi.stubGlobal("fetch", async (input: URL | string) => {
    const url = new URL(input);
    urls.push(url);
    return Response.json(
      url.searchParams.get("kind") === "eq.books"
        ? [
            {
              slug: "example",
              title: "Fixture book",
              byline: "Test",
              release: "new",
            },
          ]
        : [],
    );
  });
  const html = renderToStaticMarkup(await Highlights());
  expect(urls).toHaveLength(4);
  expect(urls.every((url) => url.pathname === "/rest/v1/publications")).toBe(
    true,
  );
  expect(
    urls
      .find((url) => url.searchParams.get("kind") === "eq.authors")
      ?.searchParams.get("slot"),
  ).toEqual("eq.featured");
  expect(html).toContain("/books/example");
  expect(html).not.toContain("Author experiences");
  vi.stubGlobal("fetch", async () =>
    Response.json({ message: "unavailable" }, { status: 403 }),
  );
  expect(await Highlights()).toBeNull();
});
