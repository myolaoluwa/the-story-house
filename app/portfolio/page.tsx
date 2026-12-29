import Catalog, { type Filters } from "./catalog";
import { getPublicCopy } from "@/lib/managed-copy";
import CopyParagraphs from "@/app/copy-paragraphs";
import Link from "next/link";
import { samples } from "@/lib/work-samples";
import { pageMeta } from "@/lib/site";
import { Mark } from "@/app/marks";
import SampleArt from "./sample-art";
import CmsGallery from "./cms-gallery";

const baseMeta = pageMeta(
  "/portfolio",
  "Studio portfolio",
  "Explore book covers, interiors, editorial work, audiobook production and launch materials across fiction and nonfiction.",
);
export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Filters>;
}) {
  return Object.keys(await searchParams).length
    ? { ...baseMeta, robots: { index: false, follow: true } }
    : baseMeta;
}
export default async function Portfolio({
  searchParams,
}: {
  searchParams: Promise<Filters>;
}) {
  const copy = await getPublicCopy("portfolio");
  const { category } = await searchParams;
  const filter = samples.find((item) => item.label === category)?.label;
  const visible = filter
    ? samples.filter((item) => item.label === filter)
    : samples;
  return (
    <div className="folioBody studio-page">
      <div className="folioIntro">
        <h1>{copy?.title ?? "Portfolio"}</h1>
        <p>
          {copy?.intro ??
            "Browse original cover designs, book interiors and illustrations from The Story House. Search by title or genre, or explore how we prepare a book for print, audio and launch."}
        </p>
        <CopyParagraphs body={copy?.body} />
      </div>
      <Catalog filters={await searchParams} />
      <CmsGallery />
      <p>
        Looking for published titles?{" "}
        <Link href="/books">Browse the book catalogue</Link>
      </p>
      <h2 className="craftHeading">A closer look at the craft</h2>
      <nav aria-label="Filter craft articles" className="work-filters">
        <Link href="/portfolio" aria-current={!filter ? "page" : undefined}>
          All articles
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
