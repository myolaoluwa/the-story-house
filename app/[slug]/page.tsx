import { getPublicCopy } from "@/lib/managed-copy";
import CopyParagraphs from "@/app/copy-paragraphs";
import { notFound } from "next/navigation";
import { policies } from "@/lib/content";
import Link from "next/link";
export const metadata = { robots: { index: false, follow: false } };
export function generateStaticParams() {
  return policies.map(([, slug]) => ({ slug }));
}
export default async function Policy({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = policies.find(([, s]) => s === slug);
  if (!item) notFound();
  const copy = await getPublicCopy("policy/" + slug);
  if (copy)
    return (
      <article className="shell page">
        <h1>{copy.title}</h1>
        <p>{copy.intro}</p>
        <CopyParagraphs body={copy.body} />
      </article>
    );
  return (
    <div className="shell page">
      <div className="page-intro">
        <div className="eyebrow">Author information</div>
        <h1>{item[0]}</h1>
        <p>
          This policy is currently unavailable. If you need these terms before
          sharing your work, <Link href="/contact">ask the team</Link> first.
        </p>
      </div>
    </div>
  );
}
