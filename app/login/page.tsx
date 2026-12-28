import { Access, AccessMessage } from "@/app/login/access";
import Credentials from "@/app/login/credentials";
import Link from "next/link";
import { database } from "@/lib/discovery";
import { saveAuthSession } from "@/lib/auth-cookies";
import { redirect } from "next/navigation";
export const metadata = { title: "Sign in", robots: { index: false } };
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ failed?: string; area?: string; issue?: string }>;
}) {
  const query = await searchParams;
  const destinations = {
    client: "/client/dashboard",
    admin: "/admin",
    staff: "/staff/dashboard",
    scout: "/scout/dashboard",
    apply: "/team/apply",
  };
  const area =
    query.area === "client" ||
    query.area === "scout" ||
    query.area === "staff" ||
    query.area === "apply"
      ? query.area
      : "admin";
  const failure = "/login?failed=1&area=" + area;
  async function signIn(data: FormData) {
    "use server";
    const db = database();
    if (!db) redirect(failure);
    const {
      data: { session, user },
      error,
    } = await db.auth.signInWithPassword({
      email: String(data.get("email")),
      password: String(data.get("password")),
    });
    if (error?.code === "email_not_confirmed")
      redirect("/login?area=" + area + "&issue=verification");
    if (!session || !user) redirect(failure);
    if (!user.email_confirmed_at)
      redirect("/login?area=" + area + "&issue=verification");
    if (area === "admin") {
      const assigned = database(session.access_token);
      const has = async (role: string) =>
        (await assigned?.rpc("has_role", { required_role: role }))?.data === true;
      if (!(await has("administrator")) && !(await has("content_editor")))
        redirect("/login?area=admin&issue=approval");
    }
    await saveAuthSession(session);
    redirect(destinations[area]);
  }

  const client = area === "client";
  const enabled = Boolean(database());
  const areas = {
    client: [
      "Clients",
      "Client sign-in",
      "Review your quotes, follow your book’s progress and access your project files.",
    ],
    staff: [
      "Staff",
      "Staff sign-in",
      "Sign in with your approved team account to manage assigned projects.",
    ],
    scout: [
      "Scout",
      "Scout sign-in",
      "Sign in to manage your referrals and follow their progress.",
    ],
    admin: [
      "Editorial",
      "Editorial sign-in",
      "Use your approved editorial account to review and manage website content.",
    ],
    apply: [
      "Apply for access",
      "Team application",
      "Sign in with your verified email to continue your application.",
    ],
  };
  const [, heading, description] = areas[area];
  return (
    <Access key={area} heading={heading} description={description}>
      {!enabled ? (
        <AccessMessage>
          Sign-in is currently unavailable.{" "}
          <Link href="/contact/general">Contact the team</Link> for help with
          your project.
        </AccessMessage>
      ) : query.issue === "verification" ? (
        <AccessMessage error>
          Verify your email using the invitation or confirmation message before
          signing in.
        </AccessMessage>
      ) : query.issue === "approval" ? (
        <AccessMessage error>
          This account does not have editorial access yet. Contact the site
          administrator to review your role.
        </AccessMessage>
      ) : query.failed ? (
        <AccessMessage error>
          We couldn’t sign you in. Check your email, password and account type,
          then try again.
        </AccessMessage>
      ) : null}
      <form action={signIn}>
        <Credentials mode={client ? "client" : "team"} disabled={!enabled} />
      </form>
      {client && (
        <p className="accessSwitch">
          New to The Story House?{" "}
          <Link href="/client/register">Create a client account</Link>
        </p>
      )}
      <details className="accessAreas">
        <summary>Other account types</summary>
        <nav aria-label="Account areas">
          {Object.entries(areas)
            .filter(([key]) => key !== area)
            .map(([key, [title]]) => (
              <Link key={key} href={"/login?area=" + key}>
                {title}
              </Link>
            ))}
        </nav>
      </details>
    </Access>
  );
}
