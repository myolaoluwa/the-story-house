import { expect, it } from "vitest";
import { catalogue, estimate, validISBN, inspectDraft } from "@/lib/tools";
import { ebook } from "@/app/tools/documents";
import { strFromU8, unzipSync } from "fflate";
it("counts words and flags incomplete draft notes", () => {
  const r = inspectDraft("Go go home.\nTODO: come back.", 120);
  expect(r.words).toBe(6);
  expect(r.seconds).toBe(3);
  expect(r.issues.slice(0, 2)).toEqual(["Draft notes: 1", "Repeated words: 1"]);
  expect(new Set(catalogue.map((t) => t[0])).size).toBe(catalogue.length);
});
it("checks ISBN prefixes and digits", () => {
  expect(validISBN("9780306406157")).toBe(true);
  expect(validISBN("9780306406156")).toBe(false);
  expect(validISBN("0000000000000")).toBe(false);
});
it("checks royalty assumptions before calculating margins", () => {
  expect(estimate("income-calculator", [10, 60, 2, 100, 20])).toContain(
    "380.00",
  );
  expect(estimate("price-optimizer", [4, 60, 2])).toContain("10.00");
  expect(() => estimate("price-optimizer", [4, 0, 2])).toThrow();
  expect(estimate("cover-calculator", [6, 9, 0.5, 0.125])).toContain(
    "12.75 × 9.25",
  );
});
it("escapes draft markup and produces chapter navigation", () => {
  const zip = unzipSync(
    ebook(
      "Sea & Sky",
      "Example",
      "Chapter One\nTest <script>\nChapter Two\nFinish",
    ),
  );
  expect(Object.keys(zip)[0]).toBe("mimetype");
  expect(strFromU8(zip["nav.xhtml"])).toContain("Chapter Two");
  expect(strFromU8(zip["c0.xhtml"])).toContain("&lt;script&gt;");
  expect(strFromU8(zip["book.opf"])).toContain("Sea &amp; Sky");
});
