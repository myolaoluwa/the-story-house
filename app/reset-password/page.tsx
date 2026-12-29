import { Access, AccessMessage } from "@/app/login/access";
import { clearAuthSession } from "@/lib/auth-cookies";
import { database } from "@/lib/discovery";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const metadata = { title: "Set a new password", robots: { index: false } };

export default async function ResetPassword({
  searchParams,
}: {
  searchParams: Promise<{ invite?: string; error?: string }>;
}) {
  const query = await searchParams;
  async function update(form: FormData) {
    "use server";
    const password = String(form.get("password") ?? "");
    const confirmation = String(form.get("confirmation") ?? "");
    const token = (await cookies()).get("editor-session")?.value;
    const db = token ? database(token) : null;
    if (!db || !token) redirect("/reset-password?error=session");
    if (password.length < 12) redirect("/reset-password?error=length");
    if (password !== confirmation) redirect("/reset-password?error=match");
    const {
      data: { user },
    } = await db.auth.getUser(token);
    const trusted = database(undefined, true);
    if (!user || !trusted) redirect("/reset-password?error=session");
    const result = await trusted.auth.admin.updateUserById(user.id, {
      password,
    });
    if (result.error) redirect("/reset-password?error=update");
    await clearAuthSession();
    redirect("/login?area=admin&reset=1");
  }

  return (
    <Access
      heading="Set a new password"
      description="Choose a private password for your Story House account."
    >
      {query.error === "length" ? (
        <AccessMessage error>
          Use at least 12 characters in the new password.
        </AccessMessage>
      ) : query.error === "match" ? (
        <AccessMessage error>
          The two password fields do not match. Type the same password in both
          fields.
        </AccessMessage>
      ) : query.error === "session" ? (
        <AccessMessage error>
          This reset link has expired or was opened in a different browser.
          Request a new reset email and open the newest link in the same browser.
        </AccessMessage>
      ) : query.error === "update" ? (
        <AccessMessage error>
          Supabase rejected that password. Use a new password with at least 12
          characters and try again.
        </AccessMessage>
      ) : null}
      {query.invite ? (
        <AccessMessage>
          Your invitation is verified. Set your password to finish creating the
          account.
        </AccessMessage>
      ) : null}
      <form action={update} className="accessForm">
        <div className="accessField">
          <label htmlFor="password">New password</label>
          <input
            id="password"
            name="password"
            type="password"
            minLength={12}
            autoComplete="new-password"
            required
          />
        </div>
        <div className="accessField">
          <label htmlFor="confirmation">Confirm new password</label>
          <input
            id="confirmation"
            name="confirmation"
            type="password"
            minLength={12}
            autoComplete="new-password"
            required
          />
        </div>
        <button className="accessSubmit" type="submit">
          Save new password
        </button>
      </form>
    </Access>
  );
}
