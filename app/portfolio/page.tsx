import { getPublicCopy } from "@/lib/managed-copy";
import CopyParagraphs from "@/app/copy-paragraphs";
import Link from "next/link";
import { samples } from "@/lib/work-samples";
import { pageMeta } from "@/lib/site";
import { Mark } from "@/app/marks";
import SampleArt from "./sample-art";

export const metadata = pageMeta(
  "/portfolio",
  "Studio samples",
  "Explore a sample line edit, a concept book cover and a typeset chapter opening.",
);
export default async function Portfolio({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const copy = await getPublicCopy("portfolio");
  const { category } = await searchParams;
  const filter = samples.find((item) => item.label === category)?.label;
  const visible = filter
    ? samples.filter((item) => item.label === filter)
    : samples;
  return (
    <div className="wrap page studio-page">
      <div className="studio-intro">
        <h1>{copy?.title ?? "Studio samples"}</h1>
        <p>
          {copy?.intro ??
            "See what changes in a line edit, how a cover sets expectations and what makes a print page easy to read. Each piece is a demonstration made for The Story House."}
        </p>
        <CopyParagraphs body={copy?.body} />
      </div>
      <nav aria-label="Filter studio samples" className="work-filters">
        <Link href="/portfolio" aria-current={!filter ? "page" : undefined}>
          All samples
        </Link>
        {samples.map((item) => (
          <Link
            key={item.label}
            href={"/portfolio?category=" + encodeURIComponent(item.label)}
            aria-current={filter === item.label ? "page" : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="work-grid">
        {visible.map((sample) => (
          <article key={sample.slug}>
            <Link href={"/portfolio/" + sample.slug} className="work-link">
              <SampleArt sample={sample} />
              <h2>
                {sample.title} <Mark name="diagonal" />
              </h2>
            </Link>
            <p>{sample.description}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
