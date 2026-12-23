import { getPublicCopy, getCopyGroup } from "@/lib/managed-copy";
import CopyParagraphs from "@/app/copy-paragraphs";
import { pageMeta } from "@/lib/site";
import { serviceFamilies } from "@/lib/content";
import { quoteLink, serviceGuide } from "@/lib/service-guide";
import { Mark } from "@/app/marks";
import Link from "next/link";

export const metadata = pageMeta(
  "/pricing",
  "Pricing and estimates",
  "Compare deliverables and scope for writing, editing, design, publishing and book promotion.",
);
const groups = [
  ["Manuscript", ["book-writing", "editing-proofreading", "author-support"]],
  [
    "Design and production",
    [
      "book-cover-design",
      "graphic-design",
      "book-formatting",
      "audiobook-production",
    ],
  ],
  ["Publishing platforms", ["amazon-kdp", "ingramspark", "lulu"]],
  [
    "Marketing and author presence",
    [
      "book-marketing",
      "social-media-marketing",
      "book-trailers",
      "ugc-video",
      "ai-video",
      "author-branding",
      "author-websites",
    ],
  ],
] as const;
export default async function Pricing() {
  const [copy, scopes] = await Promise.all([
    getPublicCopy("pricing"),
    getCopyGroup("package"),
  ]);
  return (
    <div className="wrap page studio-page">
      <div className="studio-intro">
        <h1>{copy?.title ?? "What goes into your quote?"}</h1>
        <p>
          {copy?.intro ??
            "Compare what each service can cover. In your quote, look for the deliverables, review rounds, fees and any third-party costs before you decide."}
        </p>
        <CopyParagraphs body={copy?.body} />
        <Link className="action" href={quoteLink()}>
          Request a custom quote <Mark />
        </Link>
      </div>
      {groups.map(([label, slugs]) => (
        <section className="comparison" key={label}>
          <h2>{label}</h2>
          {slugs.map((slug) => {
            const service = serviceFamilies.find((item) => item.slug === slug)!;
            const [, deliverables, , , boundary] = serviceGuide[slug];
            const revision = scopes.get("package/" + slug);
            return (
              <article className="comparison-row" key={slug}>
                <h3>
                  <Link href={"/services/" + slug}>
                    {revision?.title ?? service.name}
                  </Link>
                </h3>
                <p>
                  <strong>Can include</strong>
                  {revision?.intro ?? deliverables}
                </p>
                <p>
                  <strong>Scope to check</strong>
                  {revision?.body || boundary}
                </p>
                <Link
                  className="lineLink"
                  href={quoteLink(slug)}
                  aria-label={"Request a quote for " + service.name}
                >
                  Request a quote <Mark />
                </Link>
              </article>
            );
          })}
        </section>
      ))}
    </div>
  );
}
