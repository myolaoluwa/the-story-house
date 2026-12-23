import { workspace } from "@/lib/operations";
import { money } from "@/lib/billing";
import { offer } from "./actions";
import Link from "next/link";
export async function Offers({ lead }: { lead?: string }) {
  const { db, user } = await workspace(lead ? "staff" : "client");
  let query = db
    .from("quotes")
    .select("*,quote_items(label,amount)")
    .order("created_at", { ascending: false });
  if (lead) query = query.eq("enquiry_id", lead);
  else
    query = query.in("state", ["issued", "declined"]).eq("client_id", user.id);
  const { data, error } = await query;
  if (error) return <p role="alert">Could not load quotes.</p>;
  const accepted = data.find((q) => q.state === "accepted");
  return (
    <section className="offers">
      <h2>{lead ? "Quotations" : "Quotes and decisions"}</h2>
      {!data.length && <p>No quotes yet.</p>}
      {data.map((q) => (
        <details key={q.id} className="panel">
          <summary>
            {q.title} · Version {q.version} · {q.state}
          </summary>
          <h3>Scope and deliverables</h3>
          <p>{q.scope}</p>
          <p>{q.schedule}</p>
          <p>Revision rounds included · {q.revisions}</p>
          <ul>
            {q.quote_items.map(
              (item: { label: string; amount: number }, i: number) => (
                <li key={i}>
                  {item.label} ·{" "}
                  {money(item.amount, q.currency, q.precision_digits)}
                </li>
              ),
            )}
          </ul>
          <p>
            Total ·{" "}
            {money(
              q.quote_items.reduce(
                (sum: number, line: { amount: number }) => sum + line.amount,
                0,
              ),
              q.currency,
              q.precision_digits,
            )}
          </p>
          <h3>Terms and payment schedule</h3>
          <p>{q.terms}</p>
          <p>Expires {new Date(q.expires_at).toUTCString()}</p>
          {!lead && (
            <p>
              <Link href={"/client/quotes/" + q.id}>Open quote record</Link>
            </p>
          )}
          {!accepted &&
            (lead || q.state === "issued") &&
            Date.parse(q.expires_at) > Date.now() && (
              <form action={offer}>
                <input type="hidden" name="quote" value={q.id} />
                <input type="hidden" name="lead" value={q.enquiry_id} />
                {lead ? (
                  q.state === "draft" &&
                  q.id === data[0].id && (
                    <button name="op" value="issue">
                      Approve and issue version {q.version}
                    </button>
                  )
                ) : (
                  <>
                    <button name="op" value="accept">
                      Accept version {q.version} and start project
                    </button>{" "}
                    <button name="op" value="decline">
                      Decline quote
                    </button>
                  </>
                )}
              </form>
            )}
        </details>
      ))}
      {lead && !accepted && (
        <details className="panel">
          <summary>Draft a new version</summary>
          <p>
            Issue only after confirming the enquiry email belongs to the
            intended registered client. Previous offers remain valid until you
            issue a replacement.
          </p>
          <form action={offer} className="fields">
            <input type="hidden" name="lead" value={lead} />
            <label>
              Title
              <input required name="title" minLength={2} maxLength={160} />
            </label>
            <label>
              Expires (UTC)
              <input required name="expires" type="datetime-local" />
            </label>
            <label>
              Scope and deliverables
              <textarea required name="scope" minLength={10} />
            </label>
            <label>
              Timeline and dependencies
              <textarea required name="schedule" minLength={5} />
            </label>
            <label className="wide">
              Terms version, fees and payment schedule
              <textarea required name="terms" minLength={5} />
            </label>
            <label>
              Revision rounds
              <input
                required
                type="number"
                name="revisions"
                min={0}
                max={100}
              />
            </label>
            <label>
              Currency code
              <input required name="currency" pattern="[A-Z]{3}" />
            </label>
            <label>
              Currency decimal places
              <input required name="digits" type="number" min={0} max={3} />
            </label>
            <p>Enter each amount in minor units. Leave unused lines blank.</p>
            {[1, 2, 3, 4].map((i) => (
              <div key={i}>
                <label>
                  Item {i}
                  <input required={i === 1} name="label" />
                </label>
                <label>
                  Amount {i}
                  <input
                    name="amount"
                    required={i === 1}
                    type="number"
                    min={0}
                  />
                </label>
              </div>
            ))}
            <button className="action" name="op" value="draft">
              Save draft
            </button>
          </form>
        </details>
      )}
      {accepted && <Link href="/client/dashboard">Open project list</Link>}
    </section>
  );
}
