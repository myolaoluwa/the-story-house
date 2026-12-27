export type Service = {
  slug: string;
  name: string;
  summary: string;
  items: string[];
};

export const serviceFamilies: Service[] = [
  {
    slug: "book-writing",
    name: "Book writing & ghostwriting",
    summary:
      "Shape an idea, develop a manuscript or bring a carefully scoped ghostwriting project forward.",
    items: [
      "Book writing",
      "Ebook writing",
      "Ghostwriting",
      "Fiction",
      "Nonfiction",
      "Children’s book writing",
      "Manuscript development",
      "Outlining",
      "Book research",
      "Book descriptions",
      "Author biographies",
      "Book content development",
    ],
  },
  {
    slug: "editing-proofreading",
    name: "Editing & proofreading",
    summary:
      "Find the right level of editorial attention, from a developmental read to a final proof pass.",
    items: [
      "Developmental editing",
      "Manuscript editing",
      "Line editing",
      "Copyediting",
      "Grammar and punctuation correction",
      "Proofreading",
      "Structural editing",
      "Manuscript review / assessment",
    ],
  },
  {
    slug: "book-cover-design",
    name: "Book cover design",
    summary:
      "Present the promise of the book with a cover system suited to its format and readership.",
    items: [
      "Ebook covers",
      "Paperback and hardcover covers",
      "Full-wrap covers",
      "Children’s book covers",
      "Coloring book design",
    ],
  },
  {
    slug: "graphic-design",
    name: "Graphic & interior design",
    summary:
      "Create a consistent visual language for the book and the materials around it.",
    items: [
      "Book illustrations",
      "Interior book design",
      "Promotional graphics",
      "Social graphics",
      "Author branding design",
      "Marketing flyers and banners",
      "Posters",
      "Book mockups",
    ],
  },
  {
    slug: "book-formatting",
    name: "Formatting & typesetting",
    summary:
      "Prepare readable, production-ready files for the formats and platforms you choose.",
    items: [
      "Ebook formatting",
      "Kindle formatting",
      "Paperback formatting",
      "Hardcover formatting",
      "Print-ready formatting",
      "Interior layout",
      "Children’s and coloring book formatting",
      "Amazon KDP, IngramSpark, Lulu and other platform file preparation",
    ],
  },
  {
    slug: "amazon-kdp",
    name: "Amazon KDP support",
    summary:
      "Prepare KDP-ready files, metadata and a practical publishing-support plan without implying platform affiliation.",
    items: [
      "Kindle ebook, paperback and hardcover preparation",
      "Account and book setup guidance",
      "Metadata, categories and keywords",
      "ISBN guidance",
      "Upload support",
    ],
  },
  {
    slug: "ingramspark",
    name: "IngramSpark support",
    summary:
      "Coordinate print and ebook preparation with distribution guidance for your chosen publishing route.",
    items: [
      "Paperback and hardcover support",
      "Ebook and print distribution guidance",
      "Interior and cover preparation",
      "ISBN and metadata guidance",
      "Account and book setup",
    ],
  },
  {
    slug: "lulu",
    name: "Lulu support",
    summary:
      "Prepare files and setup guidance for Lulu where the requested format and current platform rules fit.",
    items: [
      "Ebook, paperback and hardcover support",
      "Print-on-demand guidance",
      "Distribution setup",
      "File preparation",
    ],
  },
  {
    slug: "audiobook-production",
    name: "Audiobook production",
    summary:
      "Plan a listening edition around appropriate narration, production checks and distribution guidance.",
    items: [
      "Audiobook narration",
      "Production and mastering",
      "Audio editing",
      "Audiobook formatting",
      "Distribution guidance",
    ],
  },
  {
    slug: "book-marketing",
    name: "Book marketing & promotion",
    summary:
      "Build a realistic promotional scope around the book, its readers and the available campaign assets.",
    items: [
      "Book launch planning",
      "Market and reader research",
      "Amazon book promotion and advertising support",
      "Book promotion strategy",
      "Ongoing promotion",
    ],
  },
  {
    slug: "social-media-marketing",
    name: "Social media marketing",
    summary:
      "Plan useful, permission-led content that supports an author’s wider platform.",
    items: [
      "Social media marketing",
      "Content planning",
      "Platform strategy",
      "Campaign assets",
      "Author profile optimization",
      "Goodreads profile and book visibility support",
    ],
  },
  {
    slug: "book-trailers",
    name: "Book trailers & promotional video",
    summary:
      "Use a clear brief to create video assets that support a book launch or ongoing visibility.",
    items: [
      "Book trailers",
      "Short-form social videos",
      "Motion graphics",
      "Video scripts",
      "Promotional copy",
    ],
  },
  {
    slug: "ugc-video",
    name: "UGC-style video",
    summary:
      "Create clearly labelled UGC-style promotional concepts when the brief and permissions support them.",
    items: [
      "UGC-style promotional videos",
      "Social cut-downs",
      "Creator-style scripts",
      "Captions and delivery files",
    ],
  },
  {
    slug: "ai-video",
    name: "AI-assisted video",
    summary:
      "Explore AI-assisted creative production with human review, rights checks and transparent scope.",
    items: [
      "AI-assisted video creation",
      "Concept development",
      "Motion graphics",
      "Voice and caption planning",
    ],
  },
  {
    slug: "author-branding",
    name: "Author branding",
    summary:
      "Create a coherent author presence that gives readers a useful place to discover the work.",
    items: [
      "Author profile and platform optimization",
      "Author brand direction",
      "Media kit",
      "Online presence guidance",
    ],
  },
  {
    slug: "author-websites",
    name: "Author websites",
    summary:
      "Create an online home where readers can discover your books and connect with your work.",
    items: [
      "Author website planning",
      "Content structure",
      "Accessible responsive pages",
      "Launch guidance",
    ],
  },
  {
    slug: "author-support",
    name: "Additional author support",
    summary:
      "Get help choosing the next practical step when the right scope is not yet clear.",
    items: [
      "Consultation",
      "Project assessment",
      "Publishing guidance",
      "Custom support plan",
    ],
  },
];

export const nav = [
  ["Home", "/"],
  ["Services", "/services"],
  ["Our Work", "/portfolio"],
  ["Pricing", "/pricing"],
  ["Tools", "/tools"],
  ["Authors & Books", "/authors"],
  ["Resources", "/resources"],
  ["About", "/about"],
  ["Contact", "/contact"],
] as const;

export const policies = [
  ["Privacy policy", "privacy-policy"],
  ["Terms and conditions", "terms-and-conditions"],
  ["Cookie policy", "cookie-policy"],
  ["Refund policy", "refund-policy"],
  ["Cancellation policy", "cancellation-policy"],
  ["Copyright policy", "copyright-policy"],
  ["Intellectual property policy", "intellectual-property-policy"],
  ["Service agreement", "service-agreement"],
  ["Disclaimer", "disclaimer"],
] as const;

export const faqs = [
  [
    "Can I enquire with just an idea?",
    "Yes. Tell us who you’re writing for, what you’d like the book to do and what you’ve put together so far. A few sentences will do.",
  ],
  [
    "What if I don’t know which service I need?",
    "Choose “I’m not sure yet” on the form. Describe one thing you’d like to improve, such as a slow opening or a cover that feels wrong for the genre.",
  ],
  [
    "Can I ask for help with just one part of my book?",
    "Yes. You can ask about a single task, such as proofreading a finished draft, designing a cover or preparing the interior for print.",
  ],
  [
    "What determines the cost?",
    "An editor looks at the length of your draft and the kind of changes you need. For design and production, the number of illustrations, formats and editions matters. Include any details you already know.",
  ],
  [
    "What if I have a launch date in mind?",
    "Include the date and what needs to be ready by then. Mention any earlier milestones, such as sending proofs to a printer or advance copies to readers, so we can discuss what’s feasible.",
  ],
  [
    "Do I need an account or a manuscript?",
    "Neither is needed to request a quote. Keep your manuscript private for now. Describe the project in the form and use an email address where we can reach you.",
  ],
  [
    "Do you guarantee publication or sales?",
    "No. We can help you prepare and promote a book. Publication decisions rest with publishers and platforms, and readers decide what they buy.",
  ],
] as const;
