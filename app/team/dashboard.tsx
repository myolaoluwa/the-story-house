import { Offers } from "@/app/client/offers";
import CopyReferral from "./copy-referral";
import { origin } from "@/lib/site";
import Search from "./search";
import Link from "next/link";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { serviceFamilies } from "@/lib/content";
import {
  workspace,
  statuses,
  formatTime,
  pipelineSchema,
  directorySchema,
  type Lead,
  type Area,
} from "@/lib/operations";
import { change, signOut } from "./actions";
import "./desk.css";
type Directory = z.infer<typeof directorySchema>;
type Params = Record<string, string | undefined>;
const label = (slug: string) =>
  serviceFamilies.find((s) => s.slug === slug)?.name ?? slug;
const display = (d: Directory, id?: string | null) =>
  id
    ? d.members?.find((m) => m.id === id)?.name || id.slice(0, 8)
    : "Unassigned";
function StaffOptions({
  directory: d,
  role,
}: {
  directory: Directory;
  role: string;
}) {
  return d.members
    ?.filter((m) => m.role === role)
    .map((m) => (
      <option key={m.id} value={m.id}>
        {m.name || m.id.slice(0, 8)}
      </option>
    ));
}
function Access({ directory: d }: { directory: Directory }) {
  const action = change.bind(null, "staff");
  return (
    <details className="panel">
      <summary>Team access · {d.applications?.length || 0} pending</summary>
      {d.applications?.map((a) => (
        <form key={a.applicant} action={action}>
          <h3>
            {a.display_name} · {a.requested}
          </h3>
          <small>{a.applicant}</small>
          <p>{a.reason}</p>
          <input type="hidden" name="person" value={a.applicant} />
          <label>
            Decision reason
            <input name="reason" required minLength={5} />
          </label>
          <button name="op" value="approve">
            Approve
          </button>{" "}
          <button name="op" value="reject">
            Reject
          </button>
        </form>
      ))}
      <h3>Manager coverage</h3>
      {d.roster?.map((r) => (
        <p key={r.manager + r.member}>
          {display(d, r.manager)} → {display(d, r.member)}
        </p>
      ))}
      <form action={action} className="row">
        <label>
          Manager
          <select required name="manager">
            <StaffOptions directory={d} role="project_manager" />
          </select>
        </label>
        <label>
          Staff
          <select name="person" required>
            <StaffOptions directory={d} role="staff" />
          </select>
        </label>
        <label>
          Reason
          <input required minLength={5} name="reason" />
        </label>
        <button name="op" value="add_member">
          Add
        </button>
        <button name="op" value="remove_member">
          Remove
        </button>
      </form>
      <details>
        <summary>Revoke access</summary>
        {d.members
          ?.filter((m) => m.role !== "project_manager")
          .map((m) => (
            <form key={m.id + m.role} action={action} className="row">
              <input type="hidden" name="person" value={m.id} />
              <input type="hidden" name="requested" value={m.role} />
              <label>
                {m.name || m.id} · {m.role}
                <input
                  aria-label="Revocation reason"
                  required
                  minLength={5}
                  name="reason"
                />
              </label>
              <button name="op" value="remove_role">
                Revoke
              </button>
            </form>
          ))}
      </details>
    </details>
  );
}
function ScoutTools({ directory: d }: { directory: Directory }) {
  const action = change.bind(null, "scout");
  return (
    <>
      <details className="panel">
        <summary>My referral link</summary>
        <p>
          Share this link only with permission. Replacing a code invalidates the
          previous link for new enquiries.
        </p>
        {d.code && (
          <p>
            <Link href={"/r/" + d.code}>{(origin ?? "") + "/r/" + d.code}</Link>{" "}
            <CopyReferral path={"/r/" + d.code} canonical={origin} />
          </p>
        )}
        <form action={action}>
          <input
            type="hidden"
            name="reason"
            value="Scout managed referral link"
          />
          <button name="op" value="issue">
            {d.code ? "Replace code" : "Create code"}
          </button>{" "}
          {d.code && (
            <button name="op" value="revoke_code">
              Revoke code
            </button>
          )}
        </form>
      </details>
      <details className="panel">
        <summary>Submit an author lead</summary>
        <p>
          Only submit information you’re authorised to share. No message will be
          sent to this author.
        </p>
        <form action={action} className="fields">
          <input type="hidden" name="idempotencyKey" value={randomUUID()} />
          <label>
            Author name
            <input name="name" required minLength={2} maxLength={120} />
          </label>
          <label>
            Email
            <input name="email" type="email" required maxLength={240} />
          </label>
          <label>
            Other contact details
            <input name="contact" maxLength={250} />
          </label>
          <label>
            Social profiles
            <input name="social" maxLength={500} />
          </label>
          <label>
            Website (HTTPS)
            <input type="url" pattern="https://.+" name="site" />
          </label>
          <label>
            Book title or working title
            <input name="book" required maxLength={300} />
          </label>
          <label>
            Genre
            <input name="genre" maxLength={120} />
          </label>
          <label>
            Publishing status
            <select name="stage">
              {[
                "Idea",
                "Draft",
                "Manuscript ready",
                "Preparing to publish",
                "Published",
              ].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Service
            <select name="service">
              {serviceFamilies.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Source and permission to share
            <input name="source" required minLength={5} maxLength={500} />
          </label>
          <label className="wide">
            Author’s requirements
            <textarea name="brief" required minLength={10} maxLength={4000} />
          </label>
          <button className="action" name="op" value="manual">
            Submit lead
          </button>
        </form>
      </details>
    </>
  );
}
function Detail({
  lead: l,
  directory: d,
  admin,
  manager,
  record,
  events,
  tasks,
}: {
  lead: Lead;
  directory: Directory;
  admin: boolean;
  manager: boolean;
  record: Record<string, string>;
  events: Record<string, string>[];
  tasks: Record<string, string>[];
}) {
  const action = change.bind(null, "staff");
  const hidden = <input type="hidden" name="lead" value={l.id} />;
  const note = (
    <label>
      Reason or internal note
      <input required minLength={3} maxLength={1800} name="note" />
    </label>
  );
  const paused = l.blocked || l.review !== "clear";
  return (
    <section className="panel">
      <Link href="/staff/dashboard">← All leads</Link>
      <h2>{l.name}</h2>
      <p>
        {statuses[l.status]} · {label(l.service)} · {l.reference}
      </p>
      {paused && (
        <p className="error">
          Do not contact · {l.blocked ? "Suppressed" : "Duplicate review"}
        </p>
      )}
      <dl>
        {Object.entries(record).map(
          ([key, value]) =>
            value && (
              <div key={key}>
                <dt>{key.replaceAll("_", " ")}</dt>
                <dd>{value}</dd>
              </div>
            ),
        )}
      </dl>
      {(manager || admin) && !paused && l.assigned && <Offers lead={l.id} />}
      {(manager || admin) && (
        <>
          <form className="row" action={action}>
            {hidden}
            <label>
              Assigned staff
              <select
                name="target"
                required={!admin}
                defaultValue={l.assigned || ""}
              >
                <option value="">Unassigned</option>
                <StaffOptions directory={d} role="staff" />
                {admin && <StaffOptions directory={d} role="project_manager" />}
              </select>
            </label>
            {note}
            <button name="op" value="assign">
              Assign
            </button>
          </form>
          <form className="row" action={action}>
            {hidden}
            <label>
              Duplicate review
              <select name="result" required defaultValue="">
                <option value="">Choose decision</option>
                <option value="clear">Distinct project</option>
                <option value="duplicate">Duplicate</option>
              </select>
            </label>
            {note}
            <button name="op" value="review">
              Record decision
            </button>
          </form>
        </>
      )}
      {admin && (
        <form className="row" action={action}>
          {hidden}
          <label>
            Referral override
            <select name="target" defaultValue={l.scout || ""}>
              <option value="">No scout</option>
              <StaffOptions directory={d} role="scout" />
            </select>
          </label>
          {note}
          <button name="op" value="override">
            Update credit
          </button>
        </form>
      )}
      <form className="row" action={action}>
        {hidden}
        <label>
          Lead status
          <select name="status" required defaultValue="">
            <option value="">Select status</option>
            {Object.entries(statuses).map(([value, name]) => (
              <option
                key={value}
                value={value}
                disabled={
                  value === l.status ||
                  ["converted_to_client", "project_confirmed"].includes(
                    value,
                  ) ||
                  (!!paused && value !== "not_interested")
                }
              >
                {name}
              </option>
            ))}
          </select>
        </label>
        {note}
        <button name="op" value="status">
          Update status
        </button>
      </form>
      <p>
        Schedule a consultation before selecting its status. Project
        confirmation and conversion require the client delivery workflow.
      </p>
      <h3>Tasks and consultations</h3>
      {tasks.map((t) => (
        <form className="row" action={action} key={t.id}>
          {hidden}
          <input type="hidden" name="target" value={t.id} />
          <input type="hidden" name="note" value={"Completed " + t.id} />
          <span>
            {formatTime(t.due_at)} · {t.kind} · {t.task}
          </span>
          {t.completed ? (
            "Completed"
          ) : (
            <button name="op" value="complete">
              Mark done
            </button>
          )}
        </form>
      ))}
      {!paused && l.assigned ? (
        <form className="row" action={action}>
          {hidden}
          <label>
            Activity
            <select name="op">
              <option value="followup">Follow-up</option>
              <option value="consultation">Consultation</option>
            </select>
          </label>
          <label>
            Due (UTC)
            <input name="due" type="datetime-local" required />
          </label>
          {note}
          <button>Schedule</button>
        </form>
      ) : (
        <p>Scheduling requires an assigned, cleared lead.</p>
      )}
      <h3>Staff discussion and history</h3>
      <form action={action} className="row">
        {hidden}
        {note}
        <button name="op" value="note">
          Add note
        </button>
        {!l.blocked && (
          <button name="op" value="suppress">
            Record opt-out
          </button>
        )}
      </form>
      {events.map((e) => (
        <div className="event" key={e.id}>
          <small>
            {formatTime(e.created_at)} ·{" "}
            {e.actor_id ? display(d, e.actor_id) : "Website"} · {e.action}
          </small>
          {e.action === "status" && (
            <p>
              {statuses[e.previous_status as Lead["status"]]} →{" "}
              {statuses[e.new_status as Lead["status"]]}
            </p>
          )}
          {e.action === "assign" && (
            <p>
              {display(d, e.previous_owner)} → {display(d, e.next_owner)}
            </p>
          )}
          <p>{e.note}</p>
        </div>
      ))}
    </section>
  );
}
export type Props = { searchParams: Promise<Params> };
export default async function Desk({
  area,
  searchParams,
}: { area: Area } & Props) {
  const { db, admin, manager, user } = await workspace(area);
  const p = await searchParams;
  const [dir, records] = await Promise.all([
    db.rpc("team_directory"),
    db.rpc("pipeline", { area }),
  ]);
  const directory = directorySchema.safeParse(dir.data),
    parsed = pipelineSchema.safeParse(records.data);
  const fail = (
    <p className="wrap page" role="alert">
      Could not load your workspace. Refresh or sign in again.
    </p>
  );
  if (!directory.success || !parsed.success) return fail;
  const d = directory.data,
    all = parsed.data,
    staff = area === "staff";
  const selected = staff ? all.find((l) => l.id === p.lead) : undefined;
  let detail;
  if (selected) {
    const [record, events, tasks] = await Promise.all([
      db
        .from("enquiries")
        .select(
          "request_kind,email,contact,site,social,book,genre,author_stage,word_count,target_date,availability,brief,source,attribution,window_days",
        )
        .eq("id", selected.id)
        .single(),
      db
        .from("enquiry_events")
        .select("*")
        .eq("enquiry_id", selected.id)
        .order("created_at", { ascending: false }),
      db
        .from("follow_up_tasks")
        .select("*")
        .eq("enquiry_id", selected.id)
        .order("due_at"),
    ]);
    if (!record.data || !events.data || !tasks.data) return fail;
    detail = (
      <Detail
        lead={selected}
        directory={d}
        admin={admin}
        manager={manager}
        record={record.data}
        events={events.data}
        tasks={tasks.data}
      />
    );
  }
  const filtered = all.filter(
    (l) =>
      (!p.status || l.status === p.status) &&
      (!p.owner || (l.assigned || "none") === p.owner) &&
      (!p.due || (l.due && l.due.slice(0, 10) <= p.due)) &&
      (!p.review || p.review === l.review) &&
      (!p.scout || l.scout === p.scout),
  );
  const eligible = filtered.filter((l) => !l.review || l.review === "clear");
  const demand = new Map<string, number>();
  for (const l of eligible)
    demand.set(l.service, (demand.get(l.service) || 0) + 1);
  const metrics = {
    Total: filtered.length,
    ...(staff
      ? {
          New: filtered.filter((l) => l.status === "new").length,
          Pending: filtered.filter((l) => l.review === "pending").length,
          Unassigned: filtered.filter((l) => !l.assigned).length,
          Duplicates: filtered.filter((l) => l.review === "duplicate").length,
        }
      : {}),
    Qualified: eligible.filter((l) => l.qualified).length,
    Quoted: eligible.filter((l) => l.quoted).length,
    Converted: eligible.filter((l) => l.status === "converted_to_client")
      .length,
  };
  const due = eligible
    .filter((l) => l.due && !l.blocked)
    .sort((a, b) => Date.parse(a.due!) - Date.parse(b.due!));
  return (
    <div className="wrap desk">
      <div className="row">
        <div>
          <div className="kicker">{d.display || user.email}</div>
          <h1>{staff ? "Lead desk" : "My referrals"}</h1>
        </div>
        {staff && <Link href="/staff/projects">Assigned projects</Link>}
        {admin && <Link href="/admin">Editorial desk</Link>}
        <form action={signOut}>
          <button>Sign out</button>
        </form>
      </div>
      {p.result && (
        <p role="status" className={p.result === "saved" ? "success" : "error"}>
          {p.result === "saved"
            ? "Saved."
            : "Unable to save. Check access, required details and lead state."}
        </p>
      )}
      {detail || (
        <>
          {p.lead && <p role="alert">Lead unavailable.</p>}
          {staff && admin && <Access directory={d} />}
          {staff && (
            <p>
              <Link href="/authors/submit">
                Submit an authorised author feature for review
              </Link>
            </p>
          )}
          {!staff && (
            <>
              <ScoutTools directory={d} />
              <p>
                Only eligible referrals are shown. New submissions may need
                review. Performance does not imply commission.
              </p>
            </>
          )}
          <form className="row filters">
            <label>
              Status
              <select name="status" defaultValue={p.status}>
                <option value="">All statuses</option>
                {Object.entries(statuses).map(([key, name]) => (
                  <option key={key} value={key}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Due by (UTC)
              <input type="date" name="due" defaultValue={p.due} />
            </label>
            {staff && (
              <>
                <label>
                  Owner
                  <select name="owner" defaultValue={p.owner}>
                    <option value="">All staff</option>
                    <option value="none">Unassigned</option>
                    <StaffOptions directory={d} role="staff" />
                    <StaffOptions directory={d} role="project_manager" />
                  </select>
                </label>
                {admin && (
                  <label>
                    Scout
                    <select name="scout" defaultValue={p.scout}>
                      <option value="">All scouts</option>
                      <StaffOptions directory={d} role="scout" />
                    </select>
                  </label>
                )}
                <label>
                  Review
                  <select name="review" defaultValue={p.review}>
                    <option value="">All</option>
                    <option value="pending">Pending</option>
                    <option value="duplicate">Duplicate</option>
                    <option value="clear">Clear</option>
                  </select>
                </label>
              </>
            )}
            <button className="action">Filter</button>
            <Link href={"/" + area + "/dashboard"}>Clear</Link>
          </form>
          <div className="metrics">
            {Object.entries(metrics).map(([title, n]) => (
              <div key={title}>
                <strong>{n}</strong>
                {title}
              </div>
            ))}
          </div>
          <details className="panel">
            <summary>Service demand and reports</summary>
            <p>
              All-time counts for filtered records in UTC. Demand and milestones
              exclude duplicates and pending reviews. Interest, consultation or
              quotation marks qualification. Counts include test data in
              preview.
            </p>
            {[...demand].map(([service, n]) => (
              <p key={service}>
                {label(service)} · {n}
              </p>
            ))}
            <form method="post" action="/team/export">
              <input type="hidden" name="area" value={area} />
              <button>Export all accessible summaries (JSON)</button>
            </form>
          </details>
          <details className="panel" open={due.length > 0}>
            <summary>
              {staff ? "Next activities" : "Upcoming referral follow-ups"} ·{" "}
              {due.length}
            </summary>
            {due.map((l) => (
              <p key={l.reference}>
                {Date.parse(l.due!) < Date.now() ? "Overdue · " : ""}
                {formatTime(l.due!)} ·{" "}
                {staff ? (
                  <Link href={"?lead=" + l.id}>{l.name}</Link>
                ) : (
                  l.book || l.reference
                )}
              </p>
            ))}
          </details>
          <h2>{staff ? "Enquiries" : "Referral history"}</h2>
          <Search
            rows={filtered.map((l) => ({
              id: staff ? l.id : undefined,
              reference: l.reference,
              title: l.name || "Website referral",
              book: l.book,
              service: label(l.service),
              created: formatTime(l.created),
              status: statuses[l.status],
              warning: l.blocked
                ? "Do not contact"
                : l.review !== "clear"
                  ? l.review
                  : undefined,
              owner: staff ? display(d, l.assigned) : l.method,
            }))}
          />
        </>
      )}
    </div>
  );
}
