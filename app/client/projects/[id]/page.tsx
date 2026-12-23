import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { workspace } from "@/lib/operations";
import { money } from "@/lib/billing";
import PaymentFields from "../../payment-fields";
import { changeProject } from "@/app/client/actions";
import SupportForm from "@/app/client/support/form";
import Upload from "@/app/client/upload";
import "@/app/team/desk.css";
import "@/app/client/delivery.css";

export const metadata = { robots: { index: false, follow: false } };

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ result?: string }>;
};

export default async function ProjectPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const query = await searchParams;
  if (!z.uuid().safeParse(id).success) notFound();

  const { db, user } = await workspace("project");
  const projectResult = await db
    .from("projects")
    .select("*,milestones(id,position,label,completed_at)")
    .eq("id", id)
    .maybeSingle();
  if (projectResult.error || !projectResult.data) notFound();

  const project = projectResult.data;
  const roleResult = await db.rpc("project_role", { pid: id });
  const role = roleResult.data as string | null;
  if (!role) notFound();
  const client = role === "client";

  const [filesResult, threadResult, invoiceResult, decisionsResult] =
    await Promise.all([
      db
        .from("project_files")
        .select(
          "id,label,kind,extension,bytes,scan,version,shared_at,created_at",
        )
        .eq("project_id", id)
        .order("created_at", { ascending: false }),
      db
        .from("correspondence")
        .select("id,sender_role,kind,body,resolved_at,created_at")
        .eq("project_id", id)
        .order("created_at"),
      db
        .from("invoice_balances")
        .select("*")
        .eq("project_id", id)
        .maybeSingle(),
      db
        .from("decisions")
        .select("id,file_id,decision,comment,created_at")
        .eq("project_id", id)
        .order("created_at", { ascending: false }),
    ]);

  if (
    [filesResult, threadResult, decisionsResult, invoiceResult].some(
      (result) => result.error,
    )
  )
    return (
      <div className="wrap desk">
        <p role="alert">
          Project details are temporarily unavailable. Reload before making
          changes.
        </p>
        <Link href="/client/dashboard">Return to projects</Link>
      </div>
    );
  const files = filesResult.data || [];
  const thread = threadResult.data || [];
  const invoice = invoiceResult.data;

  const decisions = decisionsResult.data || [];
  const active = project.state === "active" || project.state === "revision";
  const review = project.state === "review";
  const latest = [...files]
    .filter((file) => file.kind === "deliverable" && file.shared_at)
    .sort((a, b) => (b.version || 0) - (a.version || 0))[0];

  return (
    <div className="wrap desk studio">
      <div className="row">
        <div>
          <div className="kicker">Private project</div>
          <h1>{project.title}</h1>
        </div>
        <Link href={client ? "/client/dashboard" : "/staff/projects"}>
          Project list
        </Link>
        {user.email && <span>{user.email}</span>}
      </div>

      {query.result === "saved" && (
        <p className="success" role="status">
          Project updated.
        </p>
      )}
      {query.result === "error" && (
        <p className="error" role="alert">
          The action could not be completed. Check the project state and access.
        </p>
      )}

      <p>
        Status: <strong>{project.state}</strong>
      </p>
      {project.target_date && (
        <p>
          Project target date <strong>{project.target_date}</strong>
        </p>
      )}
      {client && (
        <p>
          <Link href={"/client/quotes/" + project.quote_id}>
            View accepted quote
          </Link>
        </p>
      )}
      {(role === "admin" || role === "manager") && (
        <form action={changeProject} className="row">
          <input type="hidden" name="pid" value={id} />
          <label>
            Project target date
            <input
              type="date"
              name="date"
              defaultValue={project.target_date ?? ""}
              min="0001-01-01"
              max="9999-12-31"
            />
          </label>
          <button name="op" value="target_date">
            Save target date
          </button>
        </form>
      )}
      <ol className="timeline" aria-label="Project milestones">
        {(
          project.milestones as Array<{
            id: string;
            position: number;
            label: string;
            completed_at: string | null;
          }>
        )
          .sort((a, b) => a.position - b.position)
          .map((milestone) => (
            <li
              className={milestone.completed_at ? "done" : ""}
              key={milestone.id}
            >
              <strong>{milestone.label}</strong>
              <br />
              {milestone.completed_at ? "Complete" : "Pending"}
            </li>
          ))}
      </ol>

      {!client && (
        <section>
          <h2>Project controls</h2>
          {project.state === "active" || project.state === "revision" ? (
            <div className="decision">
              <form action={changeProject}>
                <input type="hidden" name="pid" value={id} />
                <input type="hidden" name="op" value="milestone" />
                <label>
                  Next milestone
                  <select name="target" required>
                    {(
                      project.milestones as Array<{
                        id: string;
                        position: number;
                        label: string;
                        completed_at: string | null;
                      }>
                    )
                      .filter(
                        (milestone) =>
                          !milestone.completed_at && milestone.position < 3,
                      )
                      .sort((a, b) => a.position - b.position)
                      .map((milestone) => (
                        <option key={milestone.id} value={milestone.id}>
                          {milestone.label}
                        </option>
                      ))}
                  </select>
                </label>
                <button>Complete milestone</button>
              </form>
              <form action={changeProject}>
                <input type="hidden" name="pid" value={id} />
                <input type="hidden" name="op" value="share" />
                <label>
                  Clean deliverable to share
                  <select name="target" required>
                    {files
                      .filter(
                        (file) =>
                          file.kind === "deliverable" &&
                          file.scan === "clean" &&
                          !file.shared_at,
                      )
                      .sort((a, b) => (b.version || 0) - (a.version || 0))
                      .map((file) => (
                        <option key={file.id} value={file.id}>
                          Version {file.version} · {file.label}
                        </option>
                      ))}
                  </select>
                </label>
                <button>Share for review</button>
              </form>
              <form action={changeProject}>
                <input type="hidden" name="pid" value={id} />
                <input type="hidden" name="op" value="assign" />
                <label>
                  Staff user ID
                  <input
                    name="target"
                    type="text"
                    placeholder="UUID; leave blank to unassign"
                  />
                </label>
                <button>Assign staff</button>
              </form>
            </div>
          ) : null}
          {(role === "manager" || role === "admin") && (
            <div className="decision">
              <form action={changeProject}>
                <input type="hidden" name="pid" value={id} />
                <input type="hidden" name="op" value="revoke" />
                <button>Revoke client access</button>
              </form>
              {project.state === "delivered" && (
                <form action={changeProject}>
                  <input type="hidden" name="pid" value={id} />
                  <input type="hidden" name="op" value="archive" />
                  <button>Archive delivered project</button>
                </form>
              )}
            </div>
          )}
        </section>
      )}

      <section id="deliverables">
        <h2>Files</h2>
        {files.length === 0 ? (
          <p>No files have been added.</p>
        ) : (
          <div className="file-list">
            {files.map((file) => (
              <article key={file.id}>
                <div>
                  <strong>{file.label}</strong>
                  <p>
                    {file.kind} · {file.scan} · {file.extension.toUpperCase()} ·{" "}
                    {file.bytes} bytes
                  </p>
                  {file.kind === "deliverable" && file.shared_at && (
                    <p>Shared for review</p>
                  )}
                </div>
                {file.scan === "clean" && (
                  <Link href={`/api/files/${file.id}`} className="lineLink">
                    Download
                  </Link>
                )}
              </article>
            ))}
          </div>
        )}
        {active && <Upload id={id} client={client} active={active} />}
      </section>

      {review && latest && client && (
        <section>
          <h2>Review the latest deliverable</h2>
          <p>
            Feedback applies to version {latest.version}. Approval locks this
            exact delivered version.
          </p>
          <form action={changeProject} className="decision">
            <input type="hidden" name="pid" value={id} />
            <input type="hidden" name="target" value={latest.id} />
            <label className="wide">
              Revision or approval note
              <textarea name="body" maxLength={4000} />
            </label>
            <button name="op" value="approve">
              Approve this version
            </button>
            <button name="op" value="revise">
              Request revision
            </button>
          </form>
        </section>
      )}

      {decisions.length > 0 && (
        <section>
          <h2>Review decisions</h2>
          {decisions.map((decision) => (
            <p key={decision.id}>
              <strong>{decision.decision}</strong> ·{" "}
              {new Date(decision.created_at).toUTCString()}
              {decision.comment ? ` — ${decision.comment}` : ""}
            </p>
          ))}
        </section>
      )}

      <section id="correspondence">
        <h2>Project correspondence</h2>
        {thread.length === 0 ? (
          <p>No correspondence has been recorded.</p>
        ) : (
          <div className="thread">
            {thread.map((message) => (
              <article key={message.id}>
                <div>
                  <strong>
                    {message.kind} · {message.sender_role}
                  </strong>
                  <p>{message.body}</p>
                </div>
                <div>
                  <small>
                    {message.resolved_at
                      ? "Resolved"
                      : new Date(message.created_at).toUTCString()}
                  </small>
                  {!client &&
                    !message.resolved_at &&
                    ["support", "scope"].includes(message.kind) && (
                      <form action={changeProject}>
                        <input type="hidden" name="pid" value={id} />
                        <input type="hidden" name="op" value="resolve" />
                        <input type="hidden" name="target" value={message.id} />
                        <button>Resolve</button>
                      </form>
                    )}
                </div>
              </article>
            ))}
          </div>
        )}
        {client ? (
          <SupportForm projects={[{ id, title: project.title }]} />
        ) : (
          <form action={changeProject} className="fields">
            <input type="hidden" name="pid" value={id} />
            <label className="wide">
              Project message
              <textarea name="body" required minLength={1} maxLength={4000} />
            </label>
            <button name="op" value="message">
              Send message
            </button>
          </form>
        )}
      </section>

      {invoice && (
        <section>
          <h2>Invoice</h2>
          {(() => {
            const summary = invoice;
            return (
              <div className="bill-list">
                <article>
                  <div>
                    <strong>Invoice #{invoice.number}</strong>
                    <p>
                      {summary.status} · Due {invoice.due}
                    </p>
                    <p>
                      Remaining ·{" "}
                      {money(
                        summary.remaining,
                        invoice.currency,
                        invoice.precision_digits,
                      )}
                    </p>
                  </div>
                  <span>
                    {money(
                      invoice.amount,
                      invoice.currency,
                      invoice.precision_digits,
                    )}
                  </span>
                </article>
              </div>
            );
          })()}
        </section>
      )}

      {(role === "manager" || role === "admin") && (
        <section>
          <h2>Manual invoice controls</h2>
          {!invoice ? (
            <form action={changeProject} className="fields">
              <input type="hidden" name="pid" value={id} />
              <input type="hidden" name="billing" value="1" />
              <input type="hidden" name="op" value="draft" />
              <label>
                Due date
                <input type="date" name="due" required />
              </label>
              <button className="action">
                Create invoice draft from accepted quote
              </button>
            </form>
          ) : (
            <div className="decision">
              {invoice.state === "draft" && (
                <form action={changeProject}>
                  <input type="hidden" name="pid" value={id} />
                  <input type="hidden" name="billing" value="1" />
                  <input type="hidden" name="invoice" value={invoice.id} />
                  <button name="op" value="issue">
                    Issue invoice
                  </button>
                </form>
              )}
              {invoice.state !== "void" && invoice.paid === 0 && (
                <form action={changeProject}>
                  <input type="hidden" name="pid" value={id} />
                  <input type="hidden" name="billing" value="1" />
                  <input type="hidden" name="invoice" value={invoice.id} />
                  <button name="op" value="void">
                    Void unpaid invoice
                  </button>
                </form>
              )}
              {role === "admin" && invoice.state === "issued" && (
                <form action={changeProject} className="fields">
                  <input type="hidden" name="pid" value={id} />
                  <input type="hidden" name="billing" value="1" />
                  <input type="hidden" name="invoice" value={invoice.id} />
                  <input
                    type="hidden"
                    name="currency"
                    value={invoice.currency}
                  />
                  <input
                    type="hidden"
                    name="retry"
                    value={crypto.randomUUID()}
                  />
                  <PaymentFields
                    currency={invoice.currency}
                    digits={invoice.precision_digits}
                    remaining={invoice.remaining}
                    paid={invoice.paid}
                  />
                </form>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
