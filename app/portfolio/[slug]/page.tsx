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
  return samples.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const work = samples.find((sample) => sample.slug === slug);
  if (!work) notFound();
  return pageMeta(
    "/portfolio/" + slug,
    work.title + " · Studio sample",
    work.description,
  );
}
export default async function SamplePage({ params }: Props) {
  const { slug } = await params;
  const copy = await getPublicCopy("sample/" + slug);
  const work = samples.find((sample) => sample.slug === slug);
  if (!work) notFound();
  return (
    <>
      <div className="wrap page studio-page">
        <div className="studio-intro">
          <Link className="lineLink" href="/portfolio">
            All studio samples
          </Link>
          <h1>{copy?.title ?? work.title}</h1>
          <p>Studio demonstration · {work.label}</p>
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
      {work.label === "Editing" && <EditingExample />}
    </>
  );
}
