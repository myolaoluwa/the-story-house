import { formatTime, workspace } from "@/lib/operations";
import Link from "next/link";
import { signOut } from "@/app/team/actions";
import { Offers } from "./offers";
import { clientPreferences } from "./record-time";

const projectStatus: Record<string, string> = {
  active: "In progress",
  review: "Awaiting author review",
  revision: "In revision",
  delivered: "Delivered",
  archived: "Archived",
};

export async function Overview({
  client = false,
  result,
}: {
  client?: boolean;
  result?: string;
}) {
  const { db, user, admin } = await workspace(client ? "client" : "staff");
  let query = db
    .from("projects")
    .select("id,title,state,target_date,milestones(completed_at)")
    .order("target_date", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(100);
  if (client)
    query = query.eq("client_id", user.id).eq("client_revoked", false);
  else if (!admin)
    query = query.or("manager_id.eq." + user.id + ",staff_id.eq." + user.id);
  const [projects, preferences] = await Promise.all([
    query,
    client ? clientPreferences(db, user.id) : null,
  ]);
  const ids = projects.data?.map((project) => project.id) ?? [];
  const [invoices, requests] = await Promise.all([
    client
      ? db
          .from("invoice_balances")
          .select("id,number,due")
          .eq("client_id", user.id)
          .eq("client_revoked", false)
          .eq("state", "issued")
          .gt("remaining", 0)
          .order("due")
          .limit(10)
      : null,
    !client && ids.length
      ? db
          .from("correspondence")
          .select("id,project_id,kind,created_at")
          .in("project_id", ids)
          .in("kind", ["support", "scope"])
          .is("resolved_at", null)
          .order("created_at")
          .limit(30)
      : null,
  ]);
  const review =
    projects.data?.filter((project) => project.state === "review") ?? [];
  const titles = new Map(
    projects.data?.map((project) => [project.id, project.title]),
  );
  return (
    <div className="wrap desk studio">
      <div className="row">
        <div>
          <h1>{client ? "Your books" : "Assigned projects"}</h1>
          {preferences?.name && <p>Welcome, {preferences.name}.</p>}
        </div>
        <form action={signOut}>
          <button>Sign out</button>
        </form>
      </div>
      {client ? (
        <nav aria-label="Client workspace">
          <Link href="/request-a-quote">Submit a new project</Link>
          <Link href="/client/invoices">Invoices</Link>
          <Link href="/client/support">Support</Link>
          <Link href="/client/account">Account</Link>
        </nav>
      ) : (
        <Link href="/staff/dashboard">Back to lead desk</Link>
      )}
      {result === "error" && (
        <p role="alert">
          The offer may have changed or expired. Review your current quotes
          before trying again.
        </p>
      )}
      {result === "saved" && <p role="status">Decision recorded.</p>}
      {client && (
        <section className="portal-actions">
          <h2>Needs your attention</h2>
          {projects.error || invoices?.error ? (
            <p role="alert">Some project or billing updates are unavailable.</p>
          ) : !review.length && !invoices?.data?.length ? (
            <p>
              No files awaiting review or invoices with a remaining balance.
            </p>
          ) : null}
          <ul>
            {review.map((project) => (
              <li key={project.id}>
                <Link href={"/client/projects/" + project.id + "#deliverables"}>
                  Review {project.title}
                </Link>
              </li>
            ))}
            {invoices?.data?.map((invoice) => (
              <li key={invoice.id}>
                <Link href={"/client/invoices/" + invoice.id}>
                  Invoice #{invoice.number} · due {invoice.due}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {!client && (
        <section className="portal-actions">
          <h2>Open support requests</h2>
          {projects.error || requests?.error ? (
            <p role="alert">The project support queue is unavailable.</p>
          ) : !requests?.data?.length ? (
            <p>No open support requests for the projects shown.</p>
          ) : (
            <ul>
              {requests.data.map((item) => (
                <li key={item.id}>
                  <Link
                    href={
                      "/client/projects/" + item.project_id + "#correspondence"
                    }
                  >
                    {titles.get(item.project_id)} ·{" "}
                    {item.kind === "scope"
                      ? "Scope question"
                      : "Support request"}
                  </Link>{" "}
                  <small>{formatTime(item.created_at)}</small>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
      {client && <Offers />}
      <h2>Projects</h2>
      {projects.error ? (
        <p role="alert">Projects are unavailable.</p>
      ) : !projects.data.length ? (
        <p>There are no projects to show yet.</p>
      ) : (
        <div className="file-list">
          {projects.data.map((project) => {
            const milestones = project.milestones as {
              completed_at: string | null;
            }[];
            return (
              <article key={project.id}>
                <div>
                  <h3>
                    <Link href={"/client/projects/" + project.id}>
                      {project.title}
                    </Link>
                  </h3>
                  <p>
                    {projectStatus[project.state] ?? project.state} ·{" "}
                    {milestones.filter((item) => item.completed_at).length} of{" "}
                    {milestones.length} milestones complete
                  </p>
                </div>
                {project.target_date && <p>Target {project.target_date}</p>}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
