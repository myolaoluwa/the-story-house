import { getPublicCopy } from "@/lib/managed-copy";
import CopyParagraphs from "@/app/copy-paragraphs";
import Link from "next/link";
import { notFound } from "next/navigation";
import { guides } from "@/lib/author-guides";
import { pageMeta } from "@/lib/site";
import { quoteLink } from "@/lib/service-guide";
import { Mark } from "@/app/marks";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return guides.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const guide = guides.find((item) => item.slug === slug);
  if (!guide) notFound();
  return pageMeta("/resources/guides/" + slug, guide.title, guide.description);
}
export default async function Guide({ params }: Props) {
  const { slug } = await params;
  const copy = await getPublicCopy("guide/" + slug);
  const guide = guides.find((item) => item.slug === slug);
  if (!guide) notFound();
  return (
    <article className="wrap page studio-page">
      <div className="studio-intro">
        <Link className="lineLink" href="/resources">
          All author guides
        </Link>
        <h1>{copy?.title ?? guide.title}</h1>
        <p>{copy?.intro ?? guide.description}</p>
        <CopyParagraphs body={copy?.body} />
      </div>
      <div className="guide-content">
        {guide.sections.map(([title, copy]) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{copy}</p>
          </section>
        ))}
      </div>
      <div className="studio-end">
        <Link className="action" href={quoteLink(guide.service)}>
          Request a quote <Mark />
        </Link>
        <Link className="lineLink" href={"/services/" + guide.service}>
          See what this service covers <Mark />
        </Link>
      </div>
    </article>
  );
}
