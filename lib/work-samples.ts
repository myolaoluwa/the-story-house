export const samples = [
  {
    slug: "lighthouse-line-edit",
    label: "Editing",
    title: "A light at dusk",
    service: "editing-proofreading",
    description:
      "A line edit that sharpens the opening and leaves the reveal until the end.",
    brief:
      "The first line reveals that a familiar ritual has ended. Can the scene hold back that information until the reader has pictured it?",
    decisions: [
      "Replace a habitual phrase with a concrete action.",
      "Locate the gesture at dusk to establish mood and time.",
      "Keep the final sentence as the point of surprise.",
    ],
  },
  {
    slug: "headland-cover",
    label: "Cover design",
    title: "Beyond the Headland",
    service: "book-cover-design",
    description:
      "A cover concept for an imagined coastal novel, built around a striking silhouette and a spare title.",
    brief:
      "An imagined literary novel set on a remote coast needs a cover that reads clearly at thumbnail size and establishes its setting at a glance.",
    decisions: [
      "Use a short stacked title to keep the type legible at small sizes.",
      "Repeat the rust colour in the title and illustration to tie the composition together.",
      "Leave open space around the central image so the design can adapt to a print wrap.",
    ],
  },
  {
    slug: "headland-interior",
    label: "Typesetting",
    title: "The first page",
    service: "book-formatting",
    description:
      "A chapter opening that balances line length, type size and white space.",
    brief:
      "Prepare a readable first page for an imagined print edition of Beyond the Headland.",
    decisions: [
      "Reserve extra space before the opening paragraph to distinguish the chapter break.",
      "Keep the opening paragraph flush left and indent the paragraphs that follow.",
      "Balance the margins and keep the page number away from the reading area.",
    ],
  },
] as const;
export type WorkSample = (typeof samples)[number];
