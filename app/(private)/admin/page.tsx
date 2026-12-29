import Link from "next/link";
import { editorial } from "@/lib/session";
import { kinds, topics } from "@/lib/discovery";
import { clearAuthSession } from "@/lib/auth-cookies";
import { redirect } from "next/navigation";
import { z } from "zod";
import "@/app/team/desk.css";
export const metadata = { robots: { index: false, follow: false } };

const statusLabels: Record<string, string> = {
  draft: "Draft",
  review: "Ready for review",
  approved: "Approved",
  published: "Live on the website",
  archived: "Archived",
  submitted: "New submission",
  under_review: "Under review",
  changes_requested: "Changes requested",
  rejected: "Rejected",
};
const fieldLabels: Record<string, string> = {
  slug: "Page address",
  submission_id: "Approved submission ID",
  title: "Title",
  byline: "Byline",
  author_id: "Author record ID",
  genre: "Genre",
  format: "Format",
  category: "Category",
  link: "External link",
  published_on: "Publication date",
  starts: "Start showing date",
  ends: "Stop showing date",
  rights_until: "Rights end date",
  claim_source: "Claim source",
  evidence: "Private evidence",
};
const label = (value: string) =>
  fieldLabels[value] ?? value.replaceAll("_", " ");
async function access() {
  const user = await editorial();
  if (!user) redirect("/login?failed=1");
  return user;
}
async function save(form: FormData) {
  "use server";
  const { db, admin } = await access();
  const id = String(form.get("id")),
    op = String(form.get("op"));
  const fail = "/admin?failed=1";
  if (op === "retry_job" && admin) {
    if (!z.uuid().safeParse(id).success) redirect(fail);
    const result = await db.rpc("retry_notification", { job: id });
    if (result.error) redirect(fail);
  } else if (op === "new" || op === "edit") {
    const fields = Object.fromEntries(
      [
        "title",
        "body",
        "byline",
        "genre",
        "category",
        "format",
        "evidence",
      ].map((key) => [key, String(form.get(key) || "").trim()]),
    );
    const optional = Object.fromEntries(
      [
        "published_on",
        "rights_until",
        "ends",
        "slot",
        "link",
        "author_id",
        "claim_source",
      ].map((key) => [key, form.get(key) || null]),
    );
    const values = {
      ...fields,
      ...optional,
      starts: form.get("starts") || new Date().toISOString(),
    };
    const kind = z.enum(kinds).safeParse(form.get("kind"));
    if (
      !kind.success ||
      (kind.data === "blog" && !topics.includes(fields.category))
    )
      redirect(fail);
    const result =
      op === "new"
        ? await db
            .from("entries")
            .insert({
              ...values,
              kind: kind.data,
              slug: form.get("slug"),
              submission_id: form.get("submission_id") || null,
            })
            .select("id")
        : await db
            .from("entries")
            .update(values)
            .eq("id", id)
            .eq("kind", kind.data)
            .eq("status", "draft")
            .select("id");
    if (!result.data?.length) redirect(fail);
  } else {
    const state = String(form.get("state"));
    if (!z.uuid().safeParse(id).success) redirect(fail);
    if (op === "decision" && admin) {
      const res = await db
        .from("submissions")
        .update({ state })
        .eq("id", id)
        .select("id");
      if (!res.data?.length) redirect(fail);
    } else if (
      op === "status" &&
      (admin || ["draft", "review"].includes(state))
    ) {
      const res = await db
        .from("entries")
        .update(
          state === "withdraw"
            ? { revoked: true, status: "archived" }
            : { status: state },
        )
        .eq("id", id)
        .select("id");
      if (!res.data?.length) redirect(fail);
    } else redirect(fail);
  }
  redirect("/admin");
}
function editor(row: Record<string, string> = {}) {
  return (
    <form action={save} className="form">
      <input type="hidden" name="id" value={row.id || ""} />
      <label className="field">
        Content type
        <select name="kind" defaultValue={row.kind}>
          {kinds.map((k) => (
            <option key={k} value={k}>
              {k[0].toUpperCase() + k.slice(1)}
            </option>
          ))}
        </select>
      </label>
      {[
        "slug",
        "submission_id",
        "title",
        "byline",
        "author_id",
        "genre",
        "format",
        "category",
        "link",
        "published_on",
        "starts",
        "ends",
        "rights_until",
        "claim_source",
        "evidence",
      ].map((key) => (
        <label className="field" key={key}>
          {label(key)}
          <input
            name={key}
            readOnly={!!row.id && ["slug", "submission_id"].includes(key)}
            defaultValue={row[key] || ""}
            type={key === "published_on" ? "date" : "text"}
          />
        </label>
      ))}
      <label className="field">
        Collection
        <select name="slot" defaultValue={row.slot || ""}>
          {[
            "",
            "monthly",
            "recommended",
            "featured",
            "bestseller",
            "success",
          ].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </label>
      <label className="field">
        Public text
        {(!row.kind || row.kind === "books") && (
          <small className="fieldHelp">
            For books, place [Read a sample] on its own line after the
            description. Add only an excerpt cleared for public display.
            Separate pages with [Page] on its own line.
          </small>
        )}
        <textarea name="body" required defaultValue={row.body} />
      </label>
        <button className="button" name="op" value={row.id ? "edit" : "new"}>
        Save draft
      </button>
    </form>
  );
}
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ failed?: string }>;
}) {
  const { db, admin } = await access();
  const entries = await db.from("entries").select("*").order("title");
  const jobs = admin
    ? await db
        .from("notification_outbox")
        .select(
          "id,kind,status,attempts,next_attempt_at,last_error,cancelled_at,created_at",
        )
        .in("status", ["queued", "processing", "failed", "dead_letter"])
        .is("cancelled_at", null)
        .order("next_attempt_at")
        .limit(100)
    : null;
  const summary = admin ? await db.rpc("operational_summary") : null;
  const intake = admin ? await db.rpc("public_intake_summary") : null;
  const applications = admin
    ? await db
        .from("submissions")
        .select("*")
        .order("confirmed_at", { ascending: false })
    : null;
  const history = admin
    ? await db
        .from("editorial_history")
        .select("*")
        .order("recorded", { ascending: false })
        .limit(50)
    : null;
  return (
    <div className="shell page desk deskAdmin">
      <header className="deskHeader">
        <div>
          <p className="deskKicker">The Story House · Editorial</p>
          <h1>Editorial desk</h1>
          <p className="deskLead">
            Review submissions, prepare website content and publish only when
            every detail is ready.
          </p>
        </div>
        <form
          action={async () => {
            "use server";
            await clearAuthSession();
            redirect("/login");
          }}
        >
          <button className="deskQuietButton">Sign out</button>
        </form>
      </header>
      <nav className="deskNav" aria-label="Editorial tools">
        <Link className="deskNavPrimary" href="/admin/copy">
          Manage website copy
        </Link>
        {admin && <Link href="/admin/portfolio">Manage portfolio media</Link>}
        {admin && <Link href="/staff/dashboard">Lead desk and team approvals</Link>}
        <Link href="/">View the public website</Link>
      </nav>
      <section className="deskGuide" aria-labelledby="desk-guide-title">
        <div>
          <p className="deskKicker">A simple publishing rhythm</p>
          <h2 id="desk-guide-title">What would you like to do?</h2>
        </div>
        <ol>
          <li>
            <strong>Review</strong>
            <span>Check new submissions and confirm the next action.</span>
          </li>
          <li>
            <strong>Prepare</strong>
            <span>Write a draft, then send it for review.</span>
          </li>
          <li>
            <strong>Release</strong>
            <span>Approve and publish only cleared content.</span>
          </li>
        </ol>
      </section>
      {admin && (
        <section className="card deskSection">
          <div className="deskSectionHeading">
            <div>
              <p className="deskKicker">Administrator view</p>
              <h2>Operations at a glance</h2>
            </div>
            <p>These counts help you see what needs attention today.</p>
          </div>
          {typeof summary?.data === "object" && summary.data && (
            <dl>
              {Object.entries(summary.data as Record<string, number>).map(
                ([label, count]) => (
                  <div key={label}>
                    <dt>{label.replaceAll("_", " ")}</dt>
                    <dd>{count}</dd>
                  </div>
                ),
              )}
            </dl>
          )}
          <h3>Public submissions in the last 30 days</h3>
          {intake?.error ? (
            <p role="alert">Intake counts are unavailable.</p>
          ) : (
            intake?.data && (
              <dl>
                {Object.entries(intake.data as Record<string, number>).map(
                  ([label, count]) => (
                    <div key={label}>
                      <dt>{label.replaceAll("_", " ")}</dt>
                      <dd>{count}</dd>
                    </div>
                  ),
                )}
              </dl>
            )
          )}
          <p>
            Counts reflect saved submissions, including those awaiting duplicate
            review.
          </p>
          <h3>Delivery notifications</h3>
          {jobs?.error || summary?.error ? (
            <p role="alert">
              Queue information is unavailable. Reload before retrying any
              notifications.
            </p>
          ) : jobs?.data?.length ? (
            jobs.data.map((job) => (
              <article className="event" key={job.id}>
                <div>
                  <strong>{job.kind}</strong>
                  <p>
                    {job.cancelled_at
                      ? "Cancelled"
                      : statusLabels[job.status] ?? job.status} ·{" "}
                    {job.attempts} attempts
                  </p>
                  <small>
                    Next attempt · {new Date(job.next_attempt_at).toUTCString()}
                  </small>
                  {job.last_error && <p>{job.last_error}</p>}
                </div>
                {!job.cancelled_at &&
                  (job.status === "failed" || job.status === "dead_letter") && (
                    <form action={save}>
                      <input type="hidden" name="id" value={job.id} />
                      <input type="hidden" name="op" value="retry_job" />
                      <button>Try sending again</button>
                    </form>
                  )}
              </article>
            ))
          ) : (
            <p className="deskEmpty">Nothing needs attention in notifications.</p>
          )}
        </section>
      )}
      {((await searchParams).failed ||
        entries.error ||
        jobs?.error ||
        summary?.error ||
        applications?.error ||
        history?.error) && (
        <p className="error" role="alert">
          Operation failed. Check access, permissions, required fields and
          review state.
        </p>
      )}
      {admin && (
        <>
          <h2>Submissions to review</h2>
          <p className="deskHint">Open a submission to read it and choose the next step.</p>
          {!applications?.data?.length && (
            <p className="deskEmpty">There are no submissions waiting for review.</p>
          )}
          {applications?.data?.map((s) => (
            <details className="deskItem" key={s.id}>
              <summary>
                <span>{s.title}</span>
                <em>{statusLabels[s.state] ?? s.state}</em>
              </summary>
              <p>
                {s.kind} · {s.email}
              </p>
              <p>{s.context}</p>
              <p>{s.body}</p>
              <strong>
                {s.permission ? "Permission granted" : "Private only"}
              </strong>
              <form action={save}>
                <input type="hidden" name="op" value="decision" />
                <input type="hidden" name="id" value={s.id} />
                {(s.state === "under_review"
                  ? ["approved", "changes_requested", "rejected"]
                  : ["submitted", "changes_requested"].includes(s.state)
                    ? ["under_review"]
                    : s.state === "archived"
                      ? []
                      : ["archived"]
                ).map((x) => (
                  <button name="state" key={x} value={x}>
                    {statusLabels[x] ?? x}
                  </button>
                ))}
              </form>
            </details>
          ))}
        </>
      )}
      <h2>Public content</h2>
      <p>
        Draft, review and release the words visitors see on the website. Keep
        permission evidence and claim sources with every approved item.
      </p>
      <p>Article topics — {topics.join(", ")}</p>
      <details className="deskItem deskNewItem">
        <summary>Create a new draft</summary>
        <p className="deskHint">Start with a title and content type, then save the draft before sending it for review.</p>
        {editor()}
      </details>
      {entries.data?.map((e) => (
        <details key={e.id} className="deskItem">
          <summary>
            <span>{e.title}</span>
            <em>{statusLabels[e.status] ?? e.status}</em>
          </summary>
          <p>
            {e.kind} · {e.byline || "No byline yet"}
          </p>
          <h3>{e.title}</h3>
          <p>{e.byline}</p>
          <p>{e.body}</p>
          <p>{e.link}</p>
          <p>
            Private evidence — {e.evidence} {e.claim_source}
          </p>
          {e.status === "draft" && editor(e)}
          <form action={save}>
            <input type="hidden" name="op" value="status" />
            <input type="hidden" name="id" value={e.id} />
            {(e.status === "draft"
              ? ["review"]
              : e.status === "review"
                ? ["draft", ...(admin ? ["approved"] : [])]
                : e.status === "approved"
                  ? ["published", "draft"]
                  : e.status === "published" && admin
                    ? ["draft"]
                    : []
            ).map((x) => (
              <button key={x} name="state" value={x}>
                {x === "draft" && e.status === "published"
                  ? "Unpublish and revise"
                  : x === "review"
                    ? "Send for review"
                    : x === "approved"
                      ? "Approve"
                      : x === "published"
                        ? "Publish on website"
                        : "Return to draft"}
              </button>
            ))}
            {admin && !e.revoked && (
              <button name="state" value="withdraw">
                Withdraw from website
              </button>
            )}
          </form>
        </details>
      ))}
      {admin && (
        <details>
          <summary>Show revision history</summary>
          {history?.data?.map((h) => (
            <p key={h.id}>
              {h.recorded} · {h.actor} · {h.resource} ·{" "}
              {JSON.stringify(h.snapshot)}
            </p>
          ))}
        </details>
      )}
    </div>
  );
}
