import { getPublicCopy } from "@/lib/managed-copy";
import CopyParagraphs from "@/app/copy-paragraphs";
import Link from "next/link";
import { guides } from "@/lib/author-guides";
import { pageMeta } from "@/lib/site";
import { Mark } from "@/app/marks";

export const metadata = pageMeta(
  "/resources",
  "Guides for authors",
  "Practical guides for preparing a manuscript, planning book editions and organising a launch.",
);

export default async function Resources() {
  const copy = await getPublicCopy("resources");
  return (
    <div className="wrap page studio-page">
      <div className="studio-intro">
        <h1>{copy?.title ?? "Guides for authors"}</h1>
        <p>
          {copy?.intro ??
            "Prepare a brief for an editor, plan your book’s formats or list what you need before launch."}
        </p>
        <CopyParagraphs body={copy?.body} />
      </div>
      <div className="guide-list">
        {guides.map((guide) => (
          <article key={guide.slug}>
            <h2>
              <Link href={"/resources/guides/" + guide.slug}>
                {guide.title} <Mark name="diagonal" />
              </Link>
            </h2>
            <p>{guide.description}</p>
          </article>
        ))}
      </div>
      <div className="studio-end">
        <Link className="lineLink" href="/blog">
          Guides and interviews from the journal <Mark />
        </Link>
        <Link className="lineLink" href="/services/finder">
          Find a service <Mark />
        </Link>
      </div>
    </div>
  );
}
