import Link from "next/link";
import { notFound } from "next/navigation";
import { toolBySlug, catalogue } from "@/lib/tools";
import { getPublicCopy } from "@/lib/managed-copy";
import CopyParagraphs from "@/app/copy-paragraphs";
import { pageMeta } from "@/lib/site";
import Workbench from "../workbench";
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return catalogue.map(([slug]) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const tool = toolBySlug((await params).slug);
  if (!tool) notFound();
  const copy = await getPublicCopy("tool/" + tool[0]);
  return pageMeta(
    "/tools/" + tool[0],
    copy?.title ?? tool[1],
    copy?.intro ?? tool[3],
  );
}
export default async function ToolPage({ params }: Props) {
  const tool = toolBySlug((await params).slug);
  if (!tool) notFound();
  const [slug, title, group, desc] = tool;
  const copy = await getPublicCopy("tool/" + slug);
  return (
    <div className="wrap bench">
      <Link href="/tools">All author tools</Link>
      <h1>{copy?.title ?? title}</h1>
      <p>{copy?.intro ?? desc}</p>
      <CopyParagraphs body={copy?.body} />
      <div className="deskGrid">
        <Workbench key={slug} tool={tool} />
        <aside>
          <h2>Related tools</h2>
          {catalogue
            .filter((t) => t[2] === group && t[0] !== slug)
            .map((t) => (
              <Link key={t[0]} href={"/tools/" + t[0]}>
                {t[1]}
              </Link>
            ))}
          <h2>Prefer a second opinion?</h2>
          <Link href="/request-a-quote">Ask for a quote</Link>
        </aside>
      </div>
    </div>
  );
}
