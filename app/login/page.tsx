import { database } from "@/lib/discovery";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
export const metadata = { robots: { index: false } };
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ failed?: string; area?: string }>;
}) {
  const query = await searchParams;
  const destinations = {
    client:"/client/dashboard",admin: "/admin",
    staff: "/staff/dashboard",
    scout: "/scout/dashboard",
    apply: "/team/apply",
  };
  const area =
    query.area === "client" ||query.area === "scout" || query.area === "staff" || query.area === "apply"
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
  return (
    <div className="shell page">
      <h1>
        {
          {
            client:"Client sign-in",admin: "Editorial sign-in",
            staff: "Staff sign-in",
            scout: "Scout sign-in",
            apply: "Team application",
          }[area]
        }
      </h1>
      <p>Use your verified email address. Team access requires approval.</p>
      <nav aria-label="Account areas" className="hero-actions">
        <a href="/login?area=client">Clients</a><a href="/login?area=staff">Staff</a>
        <a href="/login?area=scout">Scout</a>
        <a href="/login?area=admin">Editorial</a>
        <a href="/login?area=apply">Apply for access</a>
      </nav>
      {area==="client"&&<p><a href="/client/register">Create a client account</a> · <a href="/client/register?mode=recovery">Reset password</a></p>}{query.failed && (
        <p role="alert">
          Sign-in failed or access expired. Check your credentials and role
          access.
        </p>
      )}
      {database() ? (
        <form action={signIn} className="form">
          <label className="field">
            Email
            <input type="email" required name="email" />
          </label>
          <label className="field">
            Password
            <input type="password" required name="password" />
          </label>
          <button className="button">Sign in</button>
        </form>
      ) : (
        <p className="notice">
          Sign-in is unavailable until Supabase is connected.
        </p>
      )}
    </div>
  );
}
