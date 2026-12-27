import PackagePricing from "../package-pricing";
import { rates, usd } from "@/lib/pricing";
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
    <>
      <PackagePricing standalone title={copy?.title} intro={copy?.intro} />
      <div className="wrap page studio-page">
        <div className="studio-intro">
          <h2>Individual services</h2>
          <p>
            Choose the part of your book you need help with. For work without a
            listed price, send us your brief for a tailored estimate.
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
              const service = serviceFamilies.find(
                (item) => item.slug === slug,
              )!;
              const [, deliverables, , , boundary] = serviceGuide[slug];
              const revision = scopes.get("package/" + slug);
              return (
                <article
                  id={"rate-" + slug}
                  className="comparison-row"
                  key={slug}
                >
                  <h3>
                    <Link href={"/services/" + slug}>
                      {revision?.title ?? service.name}
                    </Link>
                    {rates[slug]?.map((rate) => (
                      <span className="rateLine" key={rate.label}>
                        {rate.label} from {usd(rate.cents)} {rate.unit}
                      </span>
                    ))}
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
    </>
  );
}
