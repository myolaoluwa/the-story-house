import { EditorialAssistant } from "@/app/tools/assistant";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { editorial } from "@/lib/session";
import {
  copyTargets,
  copySchema,
  copyRevisionSchema,
  getPublicCopy,
} from "@/lib/managed-copy";
import { origin } from "@/lib/site";
import "@/app/team/desk.css";

export const metadata = {
  title: "Website copy",
  robots: { index: false, follow: false },
};
const linkTo = (page: string) => "/admin/copy?page=" + encodeURIComponent(page);
const operations = z.enum([
  "save",
  "review",
  "revise",
  "approve",
  "publish",
  "withdraw",
]);

async function save(form: FormData) {
  "use server";
  const session = await editorial();
  if (!session) redirect("/login?failed=1");
  const target = copyTargets.find((item) => item.key === form.get("page"));
  if (!target) notFound();
  const location = linkTo(target.key);
  const operation = operations.safeParse(form.get("operation"));
  const expected = z.coerce
    .number()
    .int()
    .nonnegative()
    .safeParse(form.get("version"));
  if (!expected.success || !operation.success)
    redirect(location + "&status=invalid");
  let content;
  if (operation.data === "save") {
    const parsed = copySchema.safeParse({
      title: form.get("title"),
      intro: form.get("intro"),
      body: form.get("body"),
    });
    if (!parsed.success) redirect(location + "&status=invalid");
    content = parsed.data;
  }
  let releaseTime: string | undefined;
  if (operation.data === "publish") {
    if (
      (process.env.VERCEL_ENV === "production" ||
        process.env.ALLOW_INDEXING === "true") &&
      !origin
    )
      redirect(location + "&status=origin");
    if (form.get("release_time")) {
      const raw = form.get("release_time") + "Z";
      if (!z.iso.datetime({ local: false }).safeParse(raw).success)
        redirect(location + "&status=invalid");
      releaseTime = raw;
    }
  }
  const { error } = await session.db.rpc("edit_public_copy", {
    target: target.key,
    expected: expected.data,
    operation: operation.data,
    content,
    release_time: releaseTime,
  });
  redirect(
    location +
      "&status=" +
      (error?.message === "version changed"
        ? "stale"
        : error
          ? "failed"
          : "saved"),
  );
}

export default async function WebsiteCopy({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string }>;
}) {
  const session = await editorial();
  if (!session) redirect("/login?failed=1");
  const query = await searchParams;
  const target = copyTargets.find(
    (item) => item.key === (query.page ?? "home"),
  );
  if (!target) notFound();
  const [result, live] = await Promise.all([
    session.db
      .from("copy_revisions")
      .select("id,version,state,title,intro,body,created_at,release_at")
      .eq("page_key", target.key)
      .order("version", { ascending: false })
      .limit(30),
    getPublicCopy(target.key),
  ]);
  const parsed = copyRevisionSchema.array().safeParse(result.data);
  const versions = parsed.success ? parsed.data : [];
  const current = versions[0];
  const events = current
    ? await session.db
        .from("copy_events")
        .select("id,action,recorded_at,revision_id")
        .in(
          "revision_id",
          versions.map((item) => item.id),
        )
        .order("id", { ascending: false })
        .limit(40)
    : null;
  const editable =
    !current || ["draft", "released", "withdrawn"].includes(current.state);
  const hidden = (
    <>
      <input type="hidden" name="page" value={target.key} />
      <input type="hidden" name="version" value={current?.version ?? 0} />
    </>
  );
  const messages: Record<string, string> = {
    invalid: "Check the field lengths and the UTC release time.",
    stale:
      "Another editor saved a newer version. Review it before trying again.",
    failed:
      "The change could not be saved. Check access and the revision state.",
    origin:
      "Set the approved HTTPS website address before publishing to production.",
  };
  return (
    <div className="wrap desk">
      <Link href="/admin">Editorial desk</Link>
      <h1>Website copy</h1>
      <form method="get" className="row">
        <label>
          Page
          <select name="page" defaultValue={target.key}>
            {copyTargets.map((item) => (
              <option key={item.key} value={item.key}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <button type="submit">Open page</button>
        <Link href={target.path}>Open public page</Link>
      </form>
      <h2>{target.label}</h2>
      <p>
        {live
          ? "Live copy · " + live.title
          : "The page uses its built-in copy until a revision is released."}
      </p>
      {query.status === "saved" && <p role="status">Change saved.</p>}
      {query.status && messages[query.status] && (
        <p role="alert">{messages[query.status]}</p>
      )}
      {result.error || !parsed.success ? (
        <p role="alert">
          Website revisions are unavailable. Check that the CMS migration is
          applied.
        </p>
      ) : (
        <>
          {current && (
            <p>
              Revision {current.version} · {current.state}
              {current.release_at
                ? " · " + new Date(current.release_at).toUTCString()
                : ""}
            </p>
          )}
          {editable && (
            <form id="copy-draft" action={save} className="fields">
              {hidden}
              <label>
                Heading
                <input
                  name="title"
                  required
                  minLength={3}
                  maxLength={120}
                  defaultValue={current?.title}
                />
              </label>
              <label>
                Introduction
                <textarea
                  name="intro"
                  required
                  minLength={12}
                  maxLength={350}
                  defaultValue={current?.intro}
                />
              </label>
              <label className="wide">
                Additional text
                <textarea
                  name="body"
                  rows={8}
                  maxLength={18000}
                  defaultValue={current?.body}
                />
              </label>
              <p>
                {target.key.startsWith("package/")
                  ? "Use the introduction for inclusions and additional text for scope and exclusions. "
                  : "Use blank lines to separate paragraphs. "}{" "}
                Include only copy cleared for public use.
              </p>
              <EditorialAssistant />
              <button name="operation" value="save">
                Save a new draft revision
              </button>
            </form>
          )}
          {current && (
            <form action={save} className="row">
              {hidden}
              <Link href={"/admin/copy/preview/" + current.id}>
                Preview revision
              </Link>
              {current.state === "draft" && (
                <button name="operation" value="review">
                  Send for review
                </button>
              )}
              {(current.state === "review" ||
                (session.admin && current.state === "approved")) && (
                <button name="operation" value="revise">
                  Return to draft
                </button>
              )}
              {session.admin && current.state === "review" && (
                <button name="operation" value="approve">
                  Approve reviewed copy
                </button>
              )}
              {session.admin && current.state === "approved" && (
                <>
                  <label>
                    Release time in UTC (optional)
                    <input
                      type="datetime-local"
                      name="release_time"
                      step="60"
                    />
                  </label>
                  <button name="operation" value="publish">
                    Release approved copy
                  </button>
                </>
              )}
            </form>
          )}
          {session.admin &&
            versions.some((item) => item.state === "released") && (
              <details className="panel">
                <summary>Withdraw live and scheduled copy</summary>
                <form action={save} className="row">
                  {hidden}
                  <p>The page will revert to its built-in copy.</p>
                  <button name="operation" value="withdraw">
                    Withdraw copy
                  </button>
                </form>
              </details>
            )}
          <h2>Revision history</h2>
          {versions.length ? (
            <ul>
              {versions.map((item) => (
                <li key={item.id}>
                  <Link href={"/admin/copy/preview/" + item.id}>
                    Revision {item.version} · {item.state} ·{" "}
                    {new Date(item.created_at).toUTCString()}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p>No revisions yet.</p>
          )}
          {events?.error && (
            <p role="alert">Revision activity is unavailable.</p>
          )}
          {!!events?.data?.length && (
            <details className="panel">
              <summary>Publication activity</summary>
              <ul>
                {events.data.map((event) => (
                  <li key={event.id}>
                    {event.action} · revision{" "}
                    {
                      versions.find((item) => item.id === event.revision_id)
                        ?.version
                    }{" "}
                    · {new Date(event.recorded_at).toUTCString()}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </div>
  );
}
