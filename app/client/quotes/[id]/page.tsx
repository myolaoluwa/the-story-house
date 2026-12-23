import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { workspace } from "@/lib/operations";
import { money } from "@/lib/billing";
import PrintRecord from "../../print-record";
import { clientPreferences, recordTime } from "../../record-time";

export const metadata = { robots: { index: false, follow: false } };
export default async function QuoteRecord({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const { db, user } = await workspace("client");
  const { data: quote, error } = await db
    .from("quotes")
    .select(
      "id,title,version,scope,schedule,revisions,terms,currency,precision_digits,state,expires_at,decided_at,quote_items(id,label,amount)",
    )
    .eq("id", id)
    .eq("client_id", user.id)
    .in("state", ["issued", "accepted", "declined"])
    .maybeSingle();
  if (error)
    return (
      <div className="wrap desk">
        <p role="alert">The quote is unavailable.</p>
      </div>
    );
  if (!quote) notFound();
  if (quote.state === "accepted") {
    const project = await db
      .from("projects")
      .select("id")
      .eq("quote_id", id)
      .eq("client_id", user.id)
      .eq("client_revoked", false)
      .maybeSingle();
    if (project.error)
      return (
        <div className="wrap desk">
          <p role="alert">The quote is unavailable.</p>
        </div>
      );
    if (!project.data) notFound();
  }
  const items = quote.quote_items as {
    id: string;
    label: string;
    amount: number;
  }[];
  const total = items.reduce((sum, item) => sum + item.amount, 0);
  const amount = (value: number) =>
    money(value, quote.currency, quote.precision_digits);
  const { zone } = await clientPreferences(db, user.id);
  return (
    <article className="wrap desk studio printable-record">
      <div className="row record-controls">
        <Link href="/client/dashboard">Project dashboard</Link>
        <PrintRecord />
      </div>
      <p className="kicker">The Story House · Quote version {quote.version}</p>
      <h1>{quote.title}</h1>
      <p>
        {quote.state === "issued" && Date.parse(quote.expires_at) < Date.now()
          ? "Expired"
          : quote.state}{" "}
        ·{" "}
        {quote.decided_at
          ? "Decision made " + recordTime(quote.decided_at, zone)
          : "Expires " + recordTime(quote.expires_at, zone)}
      </p>
      <h2>Scope and deliverables</h2>
      <p className="record-text">{quote.scope}</p>
      <h2>Schedule and revisions</h2>
      <p className="record-text">{quote.schedule}</p>
      <p>Revision rounds included · {quote.revisions}</p>
      <h2>Quote breakdown</h2>
      <div className="bill-list">
        {items.map((item) => (
          <article key={item.id}>
            <span>{item.label}</span>
            <strong>{amount(item.amount)}</strong>
          </article>
        ))}
        <article>
          <strong>Total</strong>
          <strong>{amount(total)}</strong>
        </article>
      </div>
      <h2>Terms and payment schedule</h2>
      <p className="record-text">{quote.terms}</p>
    </article>
  );
}
