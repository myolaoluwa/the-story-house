import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { workspace } from "@/lib/operations";
import { money } from "@/lib/billing";
import PrintRecord from "../../print-record";
import { clientPreferences, recordTime } from "../../record-time";

export const metadata = { robots: { index: false, follow: false } };
export default async function Invoice({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const { db, user } = await workspace("client");
  const result = await db
    .from("invoice_balances")
    .select(
      "id,project_id,number,amount,currency,precision_digits,due,status,remaining,issued_at",
    )
    .eq("id", id)
    .eq("client_id", user.id)
    .eq("client_revoked", false)
    .neq("state", "draft")
    .maybeSingle();
  if (result.error)
    return (
      <div className="wrap desk">
        <p role="alert">Invoice details are unavailable.</p>
      </div>
    );
  const invoice = result.data;
  if (!invoice) notFound();
  const [project, payments, preferences] = await Promise.all([
    db
      .from("projects")
      .select("title")
      .eq("id", invoice.project_id)
      .maybeSingle(),
    db
      .from("payments")
      .select("id,amount,currency,verified_at")
      .eq("invoice_id", id)
      .order("verified_at", { ascending: false })
      .order("id")
      .limit(51),
    clientPreferences(db, user.id),
  ]);
  const amount = (value: number) =>
    money(value, invoice.currency, invoice.precision_digits);
  return (
    <article className="wrap desk studio printable-record">
      <div className="row record-controls">
        <Link href="/client/invoices">All invoices</Link>
        <PrintRecord />
      </div>
      <p className="kicker">The Story House</p>
      <h1>Invoice #{invoice.number}</h1>
      <p>
        {project.data?.title ?? "Book project"} · {invoice.status}
      </p>
      <dl className="record-totals">
        <div>
          <dt>Issued</dt>
          <dd>
            {invoice.issued_at
              ? recordTime(invoice.issued_at, preferences.zone)
              : "Unavailable"}
          </dd>
        </div>
        <div>
          <dt>Due date</dt>
          <dd>{invoice.due}</dd>
        </div>
        <div>
          <dt>Total</dt>
          <dd>{amount(invoice.amount)}</dd>
        </div>
        <div>
          <dt>Remaining</dt>
          <dd>{amount(invoice.remaining)}</dd>
        </div>
      </dl>
      <h2>Verified transactions</h2>
      {payments.error ? (
        <p role="alert">Payment history is unavailable.</p>
      ) : payments.data.length === 0 ? (
        <p>No verified payments or refunds have been recorded.</p>
      ) : (
        <div className="bill-list">
          {payments.data.slice(0, 50).map((payment) => (
            <article key={payment.id}>
              <div>
                <strong>{payment.amount < 0 ? "Refund" : "Payment"}</strong>
                <p>{recordTime(payment.verified_at, preferences.zone)}</p>
              </div>
              <strong>{amount(payment.amount)}</strong>
            </article>
          ))}
          {payments.data.length > 50 && (
            <p>
              Most recent 50 transactions. The invoice balance includes the
              complete ledger.
            </p>
          )}
        </div>
      )}
      <Link
        className="record-controls"
        href={"/client/projects/" + invoice.project_id}
      >
        Open project
      </Link>
    </article>
  );
}
