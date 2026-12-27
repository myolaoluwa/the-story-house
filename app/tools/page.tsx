import { getPublicCopy } from "@/lib/managed-copy";
import CopyParagraphs from "../copy-paragraphs";
import { pageMeta } from "@/lib/site";
import Directory from "./directory";
export const metadata = pageMeta("/tools", "Author tools");
export default async function Tools() {
  const copy = await getPublicCopy("tools");
  return (
    <div className="wrap bench">
      <h1>{copy?.title ?? "Author tools"}</h1>
      <p>
        {copy?.intro ??
          "Work on a draft, plan your budget or prepare files for a proof. Your text and documents stay in this browser."}
      </p>
      <CopyParagraphs body={copy?.body} />
      <Directory />
    </div>
  );
}
