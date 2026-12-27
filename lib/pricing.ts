// USD cents. See docs/PRICING.md for the dated benchmark and scope.
export const packages = [
  {
    id: "publish",
    label: "Publish",
    name: "Design & publish",
    cents: 69790,
    service: "amazon-kdp",
    summary:
      "Your text is edited and ready for a cover, page layout and Amazon listing.",
    features: [
      "Front, spine and back cover",
      "Three-dimensional book mockup",
      "Print PDF and EPUB",
      "Amazon KDP setup guidance",
      "Book description and search terms",
    ],
  },
  {
    id: "edit",
    label: "Edit",
    name: "Editorial edition",
    cents: 118790,
    service: "editing-proofreading",
    summary:
      "Your draft is complete and needs a copy edit before it goes into design.",
    features: [
      "All design and publishing work",
      "Copy edit with tracked changes",
      "Style and consistency checks",
      "IngramSpark setup guidance",
      "Amazon product page graphics",
    ],
  },
  {
    id: "launch",
    label: "Launch",
    name: "Publication & launch",
    cents: 202790,
    service: "book-marketing",
    summary:
      "You want help reaching readers as well as preparing your book for publication.",
    features: [
      "The full editorial edition",
      "Launch calendar and coordination",
      "Amazon advertising support",
      "Reader outreach plan",
      "Single-page author website",
    ],
  },
] as const;
const dollars = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
export function usd(cents: number) {
  return "USD " + dollars.format(cents / 100);
}

type Rate = { label: string; cents: number; unit?: string };
export const rates: Record<string, Rate[]> = {
  "book-writing": [{ label: "Ghostwriting", cents: 69790 }],
  "editing-proofreading": [
    { label: "Editing or proofreading", cents: 17430 },
    { label: "Copy editing", cents: 34790 },
  ],
  "book-cover-design": [
    { label: "Cover design", cents: 17430 },
    { label: "Print wrap and mockups", cents: 34790 },
  ],
  "book-formatting": [
    { label: "Formatting", cents: 17430 },
    { label: "Print and ebook layout", cents: 34790 },
  ],
  "amazon-kdp": [{ label: "KDP publishing", cents: 26390 }],
  ingramspark: [{ label: "KDP and IngramSpark together", cents: 43890 }],
  "audiobook-production": [
    { label: "Audio production", cents: 34790, unit: "per finished hour" },
  ],
  "book-marketing": [
    { label: "Book marketing", cents: 26390, unit: "per month" },
    { label: "Amazon Ads management", cents: 41790 },
  ],
  "social-media-marketing": [
    { label: "Social media", cents: 17430, unit: "per month" },
  ],
  "book-trailers": [{ label: "Book trailer", cents: 26390 }],
  "author-websites": [{ label: "Author website", cents: 34790 }],
  "author-support": [{ label: "Strategy session", cents: 8890 }],
};
