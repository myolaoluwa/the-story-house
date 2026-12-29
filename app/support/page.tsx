import { customerIndex } from "@/lib/customer-index";
import { getPublicCopy } from "@/lib/managed-copy";

import CopyParagraphs from "@/app/copy-paragraphs";
import { pageMeta } from "@/lib/site";
import Search from "./search";
export const metadata = pageMeta("/support", "Author support");
export default async function Support() {
  const [copy, entries] = await Promise.all([
    getPublicCopy("support"),
    customerIndex(),
  ]);
  return (
    <div className="wrap bench">
      <h1>{copy?.title ?? "How can we help?"}</h1>
      <p>
        {copy?.intro ??
          "Find guidance for a new book or get help with a project already in progress. Include your project reference when you contact the team."}
      </p>
      <CopyParagraphs body={copy?.body} />
      <Search entries={entries} />
    </div>
  );
}
