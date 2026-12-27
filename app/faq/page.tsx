import { getPublicCopy, getCopyGroup } from "@/lib/managed-copy";
import CopyParagraphs from "@/app/copy-paragraphs";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("/faq", "Questions from authors");
import { faqs } from "@/lib/content";
export default async function Faq() {
  const [copy, answers] = await Promise.all([
    getPublicCopy("faq"),
    getCopyGroup("faq"),
  ]);
  return (
    <div className="shell page">
      <div className="page-intro">
        <div className="eyebrow">FAQs</div>
        <h1>{copy?.title ?? "Questions authors often need answered first."}</h1>
        <p>
          {copy?.intro ?? "Find out what to prepare before asking for a quote."}
        </p>
        <CopyParagraphs body={copy?.body} />
      </div>
      {faqs.map(([q, a], index) => {
        const revision = answers.get("faq/item-" + (index + 1));
        return (
          <details id={"answer-" + (index + 1)} className="card" key={q}>
            <summary>
              <strong>{revision?.title ?? q}</strong>
            </summary>
            <p>{revision?.intro ?? a}</p>
            <CopyParagraphs body={revision?.body} />
          </details>
        );
      })}
    </div>
  );
}
