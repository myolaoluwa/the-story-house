import Link from "next/link";
import { z } from "zod";
import { redirect } from "next/navigation";
import { workspace } from "@/lib/operations";

export const metadata = { robots: { index: false, follow: false } };
async function save(form: FormData) {
  "use server";
  const { db } = await workspace("client");
  const input = z
    .object({
      preferred_name: z.string().trim().max(100),
      time_zone: z.string().trim().min(1).max(80),
    })
    .safeParse({
      preferred_name: form.get("name"),
      time_zone: form.get("timezone"),
    });
  if (!input.success) redirect("/client/account?result=error");
  const { error } = await db.rpc("save_portal_preferences", input.data);
  redirect("/client/account?result=" + (error ? "error" : "saved"));
}
export default async function Account({
  searchParams,
}: {
  searchParams: Promise<{ result?: string }>;
}) {
  const { db, user } = await workspace("client");
  const { result } = await searchParams;
  const preferences = await db
    .from("portal_preferences")
    .select("display_name,timezone")
    .eq("user_id", user.id)
    .maybeSingle();
  const zones = Intl.supportedValuesOf("timeZone");
  const current = preferences.data?.timezone ?? "UTC";
  return (
    <div className="wrap desk studio">
      <div className="row">
        <h1>Account</h1>
        <Link href="/client/dashboard">Project dashboard</Link>
      </div>
      <p>
        Verified email <strong>{user.email}</strong>
      </p>
      {result === "saved" && <p role="status">Preferences saved.</p>}
      {(preferences.error || result === "error") && (
        <p role="alert">Preferences are unavailable or could not be saved.</p>
      )}
      {!preferences.error && (
        <form action={save} className="fields">
          <label>
            Preferred name
            <input
              name="name"
              maxLength={100}
              defaultValue={preferences.data?.display_name}
            />
          </label>
          <label>
            Time zone for portal dates
            <select name="timezone" defaultValue={current}>
              <option>UTC</option>
              {current !== "UTC" && !zones.includes(current) && (
                <option>{current}</option>
              )}
              {zones.map((zone) => (
                <option key={zone}>{zone}</option>
              ))}
            </select>
          </label>
          <button>Save preferences</button>
        </form>
      )}
      <p>
        <Link className="lineLink" href="/client/register?mode=recovery">
          Reset your password
        </Link>
      </p>
    </div>
  );
}
