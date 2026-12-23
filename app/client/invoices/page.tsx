import Link from "next/link";
import { workspace } from "@/lib/operations";
import { money } from "@/lib/billing";
import "@/app/team/desk.css";
import "@/app/client/delivery.css";

export const metadata = { robots: { index: false, follow: false } };

export default async function InvoicesPage() {
  const { db, user } = await workspace("client");
  const { data: invoices, error } = await db
    .from("invoice_balances")
    .select("*")
    .eq("client_id", user.id)
    .eq("client_revoked", false)
    .neq("state", "draft")
    .order("issued_at", { ascending: false });

  return (
    <div className="wrap desk studio">
      <div className="row">
        <div>
          <div className="kicker">Billing</div>
          <h1>Invoices</h1>
        </div>
        <Link href="/client/dashboard">Project list</Link>
      </div>
      {error ? (
        <p role="alert">Invoices are unavailable.</p>
      ) : !invoices?.length ? (
        <p>No issued invoices are available.</p>
      ) : (
        <div className="bill-list">
          {invoices.map((invoice) => {
            return (
              <article key={invoice.id}>
                <div>
                  <strong>Invoice #{invoice.number}</strong>
                  <p>
                    {invoice.status} · Due {invoice.due}
                  </p>
                  <p>
                    Remaining:{" "}
                    {money(
                      invoice.remaining,
                      invoice.currency,
                      invoice.precision_digits,
                    )}
                  </p>
                  <Link
                    className="lineLink"
                    href={"/client/invoices/" + invoice.id}
                  >
                    Open invoice
                  </Link>{" "}
                  <Link href={`/client/projects/${invoice.project_id}`}>
                    View project
                  </Link>
                </div>
                <strong>
                  {money(
                    invoice.amount,
                    invoice.currency,
                    invoice.precision_digits,
                  )}
                </strong>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
