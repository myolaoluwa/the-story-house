import { it, expect } from "vitest";
import { projects } from "@/lib/portfolio";
import { samples } from "@/lib/work-samples";
import { studioReading } from "@/lib/studio-readings";
import { bookPreview } from "@/lib/book-preview";
import { suppliedProjects, suppliedPageImages } from "@/lib/supplied-portfolio";
it("covers every studio and craft page, sharing the same work across editions", () => {
  const byTitle = new Map<string, string>();
  for (const p of projects) {
    const preview = studioReading(p.id);
    expect((preview.pageImages?.length ?? preview.pages.length)).toBeGreaterThanOrEqual(3);
    expect(preview.pages.every((page) => page.trim().length > 40)).toBe(true);
    if (byTitle.has(p.title))
      expect(JSON.stringify(preview)).toEqual(byTitle.get(p.title));
    byTitle.set(p.title, JSON.stringify(preview));
  }
  expect(new Set(byTitle.values()).size).toBe(byTitle.size);
  for (const s of samples) expect(studioReading(s.slug).heading).toBeTruthy();
  expect(studioReading("headland-interior")).toEqual(
    studioReading("headland-cover"),
  );
  expect(suppliedProjects).toHaveLength(19);
  expect(projects).toHaveLength(32);
  expect(suppliedPageImages("master-the-martini")).toHaveLength(10);
  expect(studioReading("the-strange-sound").pages).toHaveLength(9);
});
it("keeps catalogue descriptions separate from explicit approved excerpts", () => {
  expect(bookPreview("Only a description.")).toEqual({
    blurb: "Only a description.",
    pages: [],
  });
  expect(
    bookPreview(
      "A novel.\r\n[Look inside]\r\nFirst page.\r\n[Page]\r\nSecond page.",
    ),
  ).toEqual({ blurb: "A novel.", pages: ["First page.", "Second page."] });
  expect(bookPreview("A novel.\n[Look inside]\n[Page]")).toEqual({
    blurb: "A novel.",
    pages: [],
  });
  expect(bookPreview("A novel.\n[Read a sample]\nFirst page.").pages).toEqual(["First page."]);
});
