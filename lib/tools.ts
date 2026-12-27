export const catalogue = [
  [
    "word-count",
    "Word counter",
    "Draft",
    "Count words, characters and paragraphs, including dialogue.",
  ],
  [
    "reading-time",
    "Reading time",
    "Draft",
    "Estimate how long your sample takes to read at your chosen pace.",
  ],
  [
    "readability-checker",
    "Sentence review",
    "Draft",
    "Find long sentences and review the rhythm of your paragraphs.",
  ],
  [
    "manuscript-readiness-checker",
    "Manuscript check",
    "Draft",
    "Spot drafting notes, repeated words and spacing issues in pasted text or a DOCX.",
  ],
  [
    "outline-generator",
    "Chapter outline",
    "Ideas",
    "Map a premise into chapters, each with a question and a turning point.",
  ],
  [
    "title-generator",
    "Title workshop",
    "Ideas",
    "Explore several titles built around the central image of your book.",
  ],
  [
    "pen-name-generator",
    "Pen names",
    "Ideas",
    "Try bylines for your genre. Check availability before publishing.",
  ],
  [
    "character-name-generator",
    "Character names",
    "Ideas",
    "Find names for a character based on place, period and tone.",
  ],
  [
    "description-generator",
    "Book description",
    "Ideas",
    "Turn your premise and stakes into a short back-cover pitch.",
  ],
  [
    "keyword-research",
    "Keyword planner",
    "Ideas",
    "Brainstorm search phrases, then check them manually in your bookstore. No live search volumes.",
  ],
  [
    "category-finder",
    "Shelf planner",
    "Ideas",
    "Explore likely reader interests and shelf directions. Confirm categories with your retailer.",
  ],
  [
    "royalty-calculator",
    "Royalty calculator",
    "Budget",
    "Estimate earnings per copy using your own retailer terms.",
  ],
  [
    "print-cost",
    "Print cost",
    "Budget",
    "Combine a base fee with your printer’s rate per page.",
  ],
  [
    "price-optimizer",
    "Target list price",
    "Budget",
    "Work backwards from the royalty you want to earn per copy.",
  ],
  [
    "publishing-cost",
    "Publishing budget",
    "Budget",
    "Add your editorial, design, production and launch quotes.",
  ],
  [
    "income-calculator",
    "Income forecast",
    "Budget",
    "Compare projected royalties with upfront costs and find the break-even point.",
  ],
  [
    "cover-calculator",
    "Cover dimensions",
    "Production",
    "Size a paperback spread from trim, spine and bleed measurements.",
  ],
  [
    "isbn-lookup",
    "ISBN lookup",
    "Production",
    "Validate an ISBN-13 and look up its public catalogue record on Open Library.",
  ],
  [
    "isbn-barcode-generator",
    "ISBN barcode",
    "Production",
    "Turn a valid 978 or 979 ISBN-13 into an EAN-13 barcode for proofing.",
  ],
  [
    "qr-code-generator",
    "QR code",
    "Production",
    "Make a scannable link to your author page or a reader resource.",
  ],
  [
    "copyright-page",
    "Copyright page",
    "Production",
    "Prepare a basic credit block for your book’s front matter.",
  ],
  [
    "mockup-generator",
    "Cover mockup",
    "Production",
    "Preview a jacket on a book and save a presentation image.",
  ],
  [
    "ebook-designer",
    "Ebook studio",
    "Files",
    "Turn plain text or Word paragraphs into a reflowable EPUB with chapter navigation.",
  ],
  [
    "epub-validator",
    "EPUB inspection",
    "Files",
    "Check package metadata, reading order and missing chapter files before a full validation.",
  ],
  [
    "epub-to-pdf",
    "EPUB proof",
    "Files",
    "Make a printable text proof of unprotected EPUB chapters.",
  ],
  [
    "pdf-to-word",
    "PDF text to Word",
    "Files",
    "Extract selectable text from a simple PDF into an editable DOCX file.",
  ],
] as const;
export type Tool = (typeof catalogue)[number];
export const toolBySlug = (slug: string) =>
  catalogue.find((t) => t[0] === slug);

export function inspectDraft(value: string, pace = 240) {
  const words = value.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? [];
  const sentences = value.split(/[.!?]+(?:\s+|$)/u).filter((x) => x.trim());
  const long = sentences.filter((s) => s.trim().split(/\s+/).length > 30);
  const flags = [
    [/\b(?:todo|tk|fixme|insert here)\b/gi, "Draft notes"],
    [/\b([a-z]+)\s+\1\b/gi, "Repeated words"],
    [/ {2,}/g, "Extra spaces"],
  ] as const;
  return {
    words: words.length,
    characters: [...value].length,
    paragraphs: value.split(/\n+/).filter((p) => p.trim()).length,
    seconds: Math.ceil((words.length * 60) / pace),
    sentences: sentences.length,
    long,
    issues: flags.map(
      ([re, label]) => label + ": " + (value.match(re)?.length ?? 0),
    ),
  };
}
export function validISBN(code: string) {
  return (
    /^97[89]\d{10}$/.test(code) &&
    [...code].reduce((sum, n, i) => sum + Number(n) * (i % 2 ? 3 : 1), 0) %
      10 ===
      0
  );
}
export const fields: Record<string, string[]> = {
  "royalty-calculator": ["List price", "Royalty rate (%)", "Cost per copy"],
  "income-calculator": [
    "List price",
    "Royalty rate (%)",
    "Cost per copy",
    "Copies sold",
    "Upfront cost",
  ],
  "price-optimizer": [
    "Target income per copy",
    "Royalty rate (%)",
    "Cost per copy",
  ],
  "print-cost": ["Fixed cost", "Page count", "Rate per page"],
  "publishing-cost": [
    "Editing",
    "Design",
    "Production",
    "Promotion",
    "Other costs",
  ],
  "cover-calculator": [
    "Trim width",
    "Trim height",
    "Spine width",
    "Bleed per edge",
  ],
};
export function estimate(id: string, v: number[]) {
  const [a, b, c, d, e] = v;
  if (
    v.length !== fields[id]?.length ||
    v.some((x) => !Number.isFinite(x) || x < 0)
  )
    throw Error("Enter a non-negative value for every field.");
  if (fields[id][1].includes("%") && (b <= 0 || b > 100))
    throw Error("Use a rate above 0 and up to 100 percent.");
  const net = (a * b) / 100 - c;
  switch (id) {
    case "royalty-calculator":
      return "Net per copy: " + net.toFixed(2);
    case "income-calculator":
      return (
        "Net after costs: " +
        (net * d - e).toFixed(2) +
        "\nBreak-even copies: " +
        (net > 0 ? Math.ceil(e / net) : "No positive margin")
      );
    case "print-cost":
      return "Cost per copy: " + (a + b * c).toFixed(2);
    case "price-optimizer":
      return (
        "Minimum list price: " +
        (Math.ceil(((a + c) * 10000) / b) / 100).toFixed(2)
      );
    case "publishing-cost":
      return "Total: " + v.reduce((n, x) => n + x, 0).toFixed(2);
    case "cover-calculator":
      return (
        "Flat cover: " +
        Number((2 * a + c + 2 * d).toFixed(4)) +
        " × " +
        Number((b + 2 * d).toFixed(4))
      );
    default:
      throw Error("Choose a calculator.");
  }
}
