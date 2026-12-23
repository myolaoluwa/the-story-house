import Link from "next/link";
import { workspace, formatTime } from "@/lib/operations";
import SupportForm from "./form";
import "@/app/team/desk.css";
import "@/app/client/delivery.css";

export const metadata = { robots: { index: false, follow: false } };
export default async function SupportPage() {
  const { db, user } = await workspace("client");
  const { data: projects, error } = await db
    .from("projects")
    .select("id,title")
    .eq("client_id", user.id)
    .eq("client_revoked", false)
    .order("created_at", { ascending: false });
  const tickets = projects?.length
    ? await db
        .from("correspondence")
        .select("id,project_id,kind,body,created_at,resolved_at")
        .in(
          "project_id",
          projects.map((project) => project.id),
        )
        .in("kind", ["support", "scope"])
        .order("created_at", { ascending: false })
        .limit(50)
    : null;
  return (
    <div className="wrap desk studio">
      <div className="row">
        <div>
          <div className="kicker">Private support</div>
          <h1>Project support</h1>
        </div>
        <Link href="/client/dashboard">Project dashboard</Link>
      </div>
      {error ? (
        <p role="alert">Projects are unavailable.</p>
      ) : projects?.length ? (
        <SupportForm projects={projects} />
      ) : (
        <p>You need a project to contact its support team.</p>
      )}
      <section>
        <h2>Recent requests</h2>
        {tickets?.error ? (
          <p role="alert">Support history is unavailable.</p>
        ) : !tickets?.data?.length && !error ? (
          <p>No support requests yet.</p>
        ) : (
          <div className="thread">
            {tickets?.data?.map((ticket) => (
              <article key={ticket.id}>
                <div>
                  <p>
                    <strong>{ticket.resolved_at ? "Resolved" : "Open"}</strong>{" "}
                    ·{" "}
                    {ticket.kind === "scope"
                      ? "Scope question"
                      : "Support request"}
                  </p>
                  <p>{ticket.body}</p>
                  <small>
                    Opened {formatTime(ticket.created_at)}
                    {ticket.resolved_at
                      ? " · Resolved " + formatTime(ticket.resolved_at)
                      : ""}
                  </small>
                </div>
                <Link
                  href={
                    "/client/projects/" + ticket.project_id + "#correspondence"
                  }
                >
                  {projects?.find((project) => project.id === ticket.project_id)
                    ?.title ?? "Open project"}
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
