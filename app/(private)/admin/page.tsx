import Link from "next/link";
import { editorial } from "@/lib/session";
import { kinds, topics } from "@/lib/discovery";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
export const metadata = { robots: { index: false, follow: false } };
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
        Type
        <select name="kind" defaultValue={row.kind}>
          {kinds.map((k) => (
            <option key={k}>{k}</option>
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
          {key.replaceAll("_", " ")}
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
          <small>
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
    <div className="shell page">
      <h1>Editorial desk</h1>
      <nav aria-label="Administration">
        <Link href="/admin/copy">Manage website copy</Link>
      </nav>
      {admin && <a href="/staff/dashboard">Lead desk and team approvals</a>}
      <form
        action={async () => {
          "use server";
          (await cookies()).delete("editor-session");
          redirect("/login");
        }}
      >
        <button>Sign out</button>
      </form>
      {admin && (
        <section className="card">
          <h2>Operations queue</h2>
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
          <h3>Notifications and background jobs</h3>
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
                    {job.cancelled_at ? "cancelled" : job.status} ·{" "}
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
                      <button>Retry</button>
                    </form>
                  )}
              </article>
            ))
          ) : (
            <p>No queued or failed jobs.</p>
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
          <h2>Private applications</h2>
          {applications?.data?.map((s) => (
            <details className="card" key={s.id}>
              <summary>
                {s.title} · {s.state}
              </summary>
              <p>
                {s.kind} · {s.id} · {s.email}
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
                    {x}
                  </button>
                ))}
              </form>
            </details>
          ))}
        </>
      )}
      <h2>Public copy</h2>
      <p>
        Write a separate public version. Include the approved submission ID
        except for articles. Record permission evidence privately and verify
        every claim and link before approval. Use UTC timestamps and an end date
        for collections.
      </p>
      <p>Article topics — {topics.join(", ")}</p>
      <details>
        <summary>New draft</summary>
        {editor()}
      </details>
      {entries.data?.map((e) => (
        <details key={e.id} className="card">
          <summary>
            {e.title} · {e.status}
          </summary>
          <p>
            {e.kind} · {e.id}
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
                  : x}
              </button>
            ))}
            {admin && !e.revoked && (
              <button name="state" value="withdraw">
                Withdraw permanently
              </button>
            )}
          </form>
        </details>
      ))}
      {admin && (
        <details>
          <summary>Last 50 revisions</summary>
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
