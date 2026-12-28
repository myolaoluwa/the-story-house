import LookInside, { LookLink } from "@/app/look-inside";
import { studioReading } from "@/lib/studio-readings";
import Project from "../project";
import { projects } from "@/lib/portfolio";
import { getPublicCopy } from "@/lib/managed-copy";
import CopyParagraphs from "@/app/copy-paragraphs";
import Link from "next/link";
import { notFound } from "next/navigation";
import { samples } from "@/lib/work-samples";
import { quoteLink } from "@/lib/service-guide";
import { pageMeta } from "@/lib/site";
import { Mark } from "@/app/marks";
import EditingExample from "@/app/editing-example";
import SampleArt from "../sample-art";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return [
    ...projects.map(({ id }) => ({ slug: id })),
    ...samples.map(({ slug }) => ({ slug })),
  ];
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const item = projects.find((p) => p.id === slug);
  if (item)
    return pageMeta(
      "/portfolio/" + slug,
      item.title + " · " + item.craft,
      "Explore " +
        item.craft.toLowerCase() +
        " for " +
        item.genre.toLowerCase() +
        " at The Story House. Discover our editing, design, publishing and marketing services.",
    );
  const work = samples.find((sample) => sample.slug === slug);
  if (!work) notFound();
  return pageMeta(
    "/portfolio/" + slug,
    work.title + " · Studio portfolio",
    work.description,
  );
}
export default async function SamplePage({ params }: Props) {
  const { slug } = await params;
  const item = projects.find((p) => p.id === slug);
  if (item) return <Project item={item} />;
  const copy = await getPublicCopy("sample/" + slug);
  const work = samples.find((sample) => sample.slug === slug);
  if (!work) notFound();
  return (
    <>
      <div className="wrap page studio-page">
        <div className="studio-intro">
          <Link className="lineLink" href="/portfolio">
            Studio portfolio
          </Link>
          <h1>{copy?.title ?? work.title}</h1>
          <p>{work.label}</p>
          <LookLink />
          {copy && <p>{copy.intro}</p>}
          <CopyParagraphs body={copy?.body} />
        </div>
        <div className="studio-split">
          <section>
            <h2>The brief</h2>
            <p>{work.brief}</p>
            <h2>Design and editorial decisions</h2>
            <ul className="scope-list">
              {work.decisions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <Link className="action" href={quoteLink(work.service)}>
              Request similar work <Mark />
            </Link>
          </section>
          {work.label !== "Editing" && (
            <SampleArt sample={work} decorative={false} />
          )}
        </div>
      </div>
      <div className="wrap">
        <LookInside
          key={slug}
          studio
          title={
            slug.startsWith("headland-") ? "Beyond the Headland" : work.title
          }
          genre="Literary fiction"
          {...studioReading(slug)}
        />
      </div>
      {work.label === "Editing" && <EditingExample />}
    </>
  );
}
