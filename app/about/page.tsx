import { getPublicCopy } from "@/lib/managed-copy";
import CopyParagraphs from "@/app/copy-paragraphs";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("/about", "About The Story House");
import Link from "next/link";
export default async function Page() {
  const copy = await getPublicCopy("about");
  return (
    <div className="shell page">
      <div className="page-intro">
        <div className="eyebrow">About The Story House</div>
        <h1>{copy?.title ?? "A book begins with a reader."}</h1>
        <p>
          {copy?.intro ??
            "Who do you hope will pick up your book? What should stay with them when they close it? Your answers guide the work, from the first outline to the back cover."}
        </p>
        <CopyParagraphs body={copy?.body} />
      </div>
      <div className="prose">
        <h2>Where we start</h2>
        <p>
          A memoir might need help finding its opening scene. A finished novel
          might need a careful line edit. Tell us what feels unresolved and
          which parts you want to keep exactly as they are.
        </p>
        <h2>What to look for in a proposal</h2>
        <p>
          Check what you’ll receive, when you’ll see a draft and how revisions
          work. Ask about costs for anything outside the agreed scope, including
          printing or distribution.
        </p>
        <Link className="button" href="/request-a-quote">
          Request a quote
        </Link>
      </div>
    </div>
  );
}
