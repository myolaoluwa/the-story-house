import { Access, AccessMessage } from "@/app/login/access";
import Credentials from "@/app/login/credentials";
import Link from "next/link";
import { database } from "@/lib/discovery";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
export const metadata = { title: "Sign in", robots: { index: false } };
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ failed?: string; area?: string }>;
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
      data: { session },
    } = await db.auth.signInWithPassword({
      email: String(data.get("email")),
      password: String(data.get("password")),
    });
    if (!session) redirect(failure);
    (await cookies()).set("editor-session", session.access_token, {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      maxAge: session.expires_in,
      path: "/",
    });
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
