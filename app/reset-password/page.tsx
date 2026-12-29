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
    if (!db || password.length < 12 || password !== confirmation)
      redirect("/reset-password?error=1");
    const result = await db.auth.updateUser({ password });
    if (result.error) redirect("/reset-password?error=1");
    await clearAuthSession();
    redirect("/login?area=admin&reset=1");
  }

  return (
    <Access
      heading="Set a new password"
      description="Choose a private password for your Story House account."
    >
      {query.error ? (
        <AccessMessage error>
          The passwords must match and contain at least 12 characters. The reset
          link may also have expired. Request a new reset email if needed.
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
