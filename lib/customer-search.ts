export type Entry = {
  kind: string;
  title: string;
  text: string;
  href: string;
  tags?: string[];
  body?: string;
};

const ignore = new Set(
  "a an the of my for do i we us me about you your this can have that with on from like could would should how to get are is what does it where offer or and at much need please help book books author authors story house want looking in show find some any just me".split(
    " ",
  ),
);
const synonyms: Record<string, string> = {
  cost: "price",
  costs: "price",
  pricing: "price",
  prices: "price",
  fees: "price",
  charge: "price",
  charges: "price",
  rates: "price",
  pay: "price",
  packages: "package",
  plans: "package",
  publish: "publishing",
  published: "publishing",
  publisher: "publishing",
  edit: "editing",
  editors: "editing",
  editor: "editing",
  proofreader: "proofreading",
  proofread: "proofreading",
  format: "formatting",
  formatted: "formatting",
  layout: "formatting",
  covers: "cover",
  designs: "design",
  designer: "design",
  write: "writing",
  written: "writing",
  ghostwriter: "ghostwriting",
  illustrated: "illustration",
  illustrations: "illustration",
  illustrator: "illustration",
  market: "marketing",
  promote: "marketing",
  royalties: "royalty",
  calculate: "calculator",
  audio: "audiobook",
  narration: "audiobook",
  trailer: "trailers",
  websites: "website",
  samples: "examples",
  example: "examples",
  guaranteed: "guarantee",
  guarantees: "guarantee",
  tools: "tool",
  enquiry: "quote",
  estimate: "quote",
  manuscripts: "manuscript",
};
function terms(input: string) {
  const clean = input
    .toLowerCase()
    .replace(/how much/g, "price")
    .replace(/proof[ -]read/g, "proofread")
    .replace(/audio[ -]book/g, "audiobook")
    .replace(/ghost[ -]writ/g, "ghostwrit")
    .replace(/copyedit/g, "copy edit");
  return [
    ...new Set(
      (clean.match(/[a-z0-9]+/g) ?? [])
        .filter((t) => !ignore.has(t) && t.length > 1)
        .map((t) => (Object.hasOwn(synonyms, t) ? synonyms[t] : t)),
    ),
  ];
}

// Nearest-neighbour intent classification from example questions.
// Only retrieval scores are affected. No model produces answer text or URLs.
const examples: Record<string, string[]> = {
  Price: [
    "how much does editing cost",
    "cover price",
    "what do you charge for an audiobook",
    "price per month",
    "how much to design a cover",
    "pricing for formatting",
  ],
  Packages: [
    "compare packages",
    "how much to publish my book",
    "publishing pricing",
    "publishing plans",
  ],
  FAQ: [
    "do I need a manuscript",
    "can you guarantee sales",
    "do I need an account",
    "can I start with an idea",
    "which service do I need",
    "deadline for launch",
  ],
  Portfolio: ["show me examples", "show portfolio", "design samples"],
  Tool: [
    "calculate royalties",
    "count words",
    "word counter",
    "convert epub",
    "tools",
  ],
  Contact: ["talk to a human", "book a call", "speak to someone"],
  "Client area": [
    "where is my project",
    "login",
    "my invoice",
    "client support",
  ],
  Enquiries: ["request a quote", "start a project"],
  Service: [
    "edit my manuscript",
    "design my cover",
    "get published on amazon",
    "narrate my book",
    "help with writing",
  ],
};
export function trainSearch(entries: Entry[]) {
  const samples = Object.entries(examples).flatMap(([kind, phrases]) =>
    phrases.map((p) => ({ kind, words: terms(p) })),
  );
  const docs = entries.map((entry) => ({
    entry,
    title: terms(entry.title),
    tags: (entry.tags ?? []).map(terms),
    body: terms(entry.text),
  }));
  const frequency = new Map<string, number>();
  for (const d of docs)
    for (const word of new Set([...d.title, ...d.tags.flat(), ...d.body]))
      frequency.set(word, (frequency.get(word) ?? 0) + 1);
  const weight = (t: string) =>
    1 + Math.log((1 + docs.length) / (1 + (frequency.get(t) ?? 0)));
  const norm = (words: string[]) =>
    Math.sqrt(words.reduce((n, t) => n + weight(t) ** 2, 0)) || 1;
  return (input: string) => {
    const query = terms(input.slice(0, 240));
    if (!query.length && /help.*book/i.test(input))
      return entries.filter((e) => e.kind === "Enquiries");
    if (
      !query.length ||
      /\b(?:refunds?|discount|promo code|coupon|password|bank|cancel(?:lation)?|tax|vat|how long|turnaround|phone number|address|office|hours|days|weeks|free|policy|policies|tomorrow)\b/i.test(
        input,
      ) ||
      /[@$£€]|\d{3}/.test(input)
    )
      return [];
    const queryNorm = norm(query);
    const similarity = (words: string[]) =>
      words.reduce((n, t) => n + (query.includes(t) ? weight(t) ** 2 : 0), 0) /
      (norm(words) * queryNorm);
    const votes = new Map<string, number>();
    for (const { kind, score } of samples
      .map((s) => ({ kind: s.kind, score: similarity(s.words) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)) {
      votes.set(kind, (votes.get(kind) ?? 0) + score ** 2);
    }
    const money = query.includes("price");
    const subject = query.filter(
      (t) =>
        ![
          "price",
          "service",
          "services",
          "package",
          "tool",
          "support",
        ].includes(t),
    );
    return docs
      .map(({ entry, title, tags, body }) => {
        const all = new Set([...title, ...tags.flat(), ...body]);
        const matches = subject.filter((t) => all.has(t)).length;
        if (subject.length && matches < Math.ceil(subject.length * 0.55))
          return null;
        if (money && subject.length && !subject.every((t) => all.has(t)))
          return null;
        if (money && !["Price", "Package", "Packages"].includes(entry.kind))
          return null;
        if (entry.kind === "Price" && !money) return null;
        if (!subject.length && money && entry.kind !== "Packages") return null;
        const relevance = Math.max(
          similarity(title),
          ...tags.map(similarity),
          similarity(body) * 0.5,
        );
        if (relevance < 0.22) return null;
        const score =
          relevance +
          0.22 * (votes.get(entry.kind) ?? 0) +
          (entry.kind === "Packages" && money ? 0.22 : 0);
        return { entry, score };
      })
      .filter((item) => item !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((item) => item.entry);
  };
}
