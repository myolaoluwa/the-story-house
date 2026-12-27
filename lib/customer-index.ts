import { getCopyGroup } from "./managed-copy";
import { faqs, serviceFamilies } from "./content";
import { serviceGuide } from "./service-guide";
import { catalogue } from "./tools";
import { guides } from "./author-guides";
import { packages, rates, usd } from "./pricing";
import { projects } from "./portfolio";
import type { Entry } from "./customer-search";

// Only summaries from public routes. The browser never sends search text.
export async function customerIndex(): Promise<Entry[]> {
  const [answers, services, articles, tools] = await Promise.all([
    getCopyGroup("faq"),
    getCopyGroup("service"),
    getCopyGroup("guide"),
    getCopyGroup("tool"),
  ]);
  const entries: Entry[] = [];
  faqs.forEach(([q, a], i) => {
    const item = answers.get("faq/item-" + (i + 1));
    entries.push({
      kind: "FAQ",
      title: item?.title ?? q,
      text: item?.intro ?? a,
      href: "/faq#answer-" + (i + 1),
      body: item?.body ?? "",
      tags: [
        ["start with an idea"],
        ["which service should I choose"],
        ["only one task"],
        ["what affects cost"],
        ["deadline launch date"],
        ["upload manuscript account needed"],
        ["guarantee sales bestseller publication"],
      ][i],
    });
  });
  for (const s of serviceFamilies) {
    const item = services.get("service/" + s.slug);
    entries.push({
      kind: "Service",
      title: item?.title ?? s.name,
      text: item?.intro ?? serviceGuide[s.slug][1],
      href: "/services/" + s.slug,
      tags: [
        s.slug,
        ...s.items,
        ...(s.slug === "amazon-kdp" ? ["publish on amazon"] : []),
      ],
    });
    for (const rate of rates[s.slug] ?? [])
      entries.push({
        kind: "Price",
        title: rate.label,
        text: "From " + usd(rate.cents) + (rate.unit ? " " + rate.unit : ""),
        href: "/pricing#rate-" + s.slug,
        tags: [
          rate.label + " price",
          ...(rate.label === "Editing or proofreading"
            ? ["editing price", "proofreading price"]
            : []),
        ],
      });
  }
  entries.push({
    kind: "Packages",
    title: "Publishing packages",
    text:
      packages.map((p) => p.name + " " + usd(p.cents)).join(" · ") +
      ". For manuscripts up to 60,000 words. Printing, ad spend and third-party fees are separate.",
    href: "/pricing",
    tags: ["how much to publish my book", "compare plans", "publishing price"],
  });
  for (const plan of packages)
    entries.push({
      kind: "Package",
      title: plan.name,
      text:
        usd(plan.cents) +
        " · " +
        plan.summary +
        " For manuscripts up to 60,000 words.",
      href: "/pricing",
      tags: [plan.name + " package"],
    });
  for (const [slug, title, , desc] of catalogue) {
    const item = tools.get("tool/" + slug);
    entries.push({
      kind: "Tool",
      title: item?.title ?? title,
      text: item?.intro ?? desc,
      href: "/tools/" + slug,
      tags: [slug],
    });
  }
  for (const g of guides) {
    const item = articles.get("guide/" + g.slug);
    entries.push({
      kind: "Guide",
      title: item?.title ?? g.title,
      text: item?.intro ?? g.description,
      href: "/resources/guides/" + g.slug,
    });
  }
  for (const p of projects)
    entries.push({
      kind: "Studio",
      title: p.title,
      text: p.genre + " · " + p.craft,
      href: "/portfolio/" + p.id,
      tags: [p.genre + " " + p.craft + " examples"],
    });
  entries.push(
    {
      kind: "Portfolio",
      title: "Studio portfolio",
      text: "Browse cover designs, interior layouts and illustrations.",
      href: "/portfolio",
      tags: ["show me cover examples", "design samples", "previous work"],
    },
    {
      kind: "Enquiries",
      title: "Request a quote",
      text: "Describe your project and choose a service.",
      href: "/request-a-quote",
      tags: [
        "help with my book",
        "get an estimate",
        "request quote",
        "start a project",
      ],
    },
    {
      kind: "Contact",
      title: "Request a consultation",
      text: "Tell the team what you would like to discuss.",
      href: "/contact/consultation",
      tags: [
        "contact",
        "contact a human",
        "talk to someone",
        "book a call",
        "speak with the team",
      ],
    },
    {
      kind: "Client area",
      title: "Private project support",
      text: "Sign in for help with an existing project.",
      href: "/client/support",
      tags: [
        "where is my project",
        "my project status",
        "client login",
        "invoice",
        "client dashboard",
        "existing order",
      ],
    },
  );
  return entries;
}
