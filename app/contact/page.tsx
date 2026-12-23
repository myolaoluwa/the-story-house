import { getPublicCopy } from "@/lib/managed-copy";
import CopyParagraphs from "@/app/copy-paragraphs";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("/contact", "Contact the team");
import Link from "next/link";
export default async function Page() {
  const copy = await getPublicCopy("contact");
  return (
    <div className="shell page">
      <div className="page-intro">
        <div className="eyebrow">Contact</div>
        <h1>{copy?.title ?? "Tell us where you’re stuck."}</h1>
        <p>
          {copy?.intro ??
            "Choose a consultation to discuss your next step, request a quote for work you can describe or send a general question."}
        </p>
        <CopyParagraphs body={copy?.body} />
      </div>
      <div className="hero-actions">
        <Link className="action" href="/request-a-quote">
          Request a quote
        </Link>
        <Link className="lineLink" href="/contact/consultation">
          Request a consultation
        </Link>
        <Link className="lineLink" href="/contact/general">
          Send a general enquiry
        </Link>
      </div>
      <div className="prose">
        <h2>Already working with us?</h2>
        <p>
          For questions about an invoice, a revision or a file,{" "}
          <Link href="/client/support">open your private support area</Link> so
          the conversation stays with your project.
        </p>
      </div>
    </div>
  );
}
