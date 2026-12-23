import { getPublicCopy } from "@/lib/managed-copy";
import CopyParagraphs from "@/app/copy-paragraphs";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("/services", "Book services for authors");
import Link from "next/link";
import { serviceFamilies } from "@/lib/content";
export default async function ServicesPage() {
  const copy = await getPublicCopy("services");
  return (
    <div className="shell page">
      <div className="page-intro">
        <div className="eyebrow">Services</div>
        <h1>{copy?.title ?? "Choose the help your book needs."}</h1>
        <p>
          {copy?.intro ??
            "Our service catalogue is organised around the real work involved in developing, preparing, presenting and promoting a book. Availability and scope are confirmed before quotation."}
        </p>
        <CopyParagraphs body={copy?.body} />
        <Link className="action" href="/services/finder">
          Find a service for your book
        </Link>
      </div>
      <div className="service-list">
        {serviceFamilies.map((s) => (
          <Link
            className="card card-link"
            href={`/services/${s.slug}`}
            key={s.slug}
          >
            <h2>{s.name}</h2>
            <p>{s.summary}</p>
            <span>View service →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
