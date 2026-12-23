import { workspace } from "@/lib/operations";
import { redirect } from "next/navigation";
export const metadata = { robots: { index: false } };
export default async function Apply({
  searchParams,
}: {
  searchParams: Promise<{ result?: string }>;
}) {
  await workspace("apply");
  async function apply(data: FormData) {
    "use server";
    const { db } = await workspace("apply");
    const { error } = await db.rpc("team_access", {
      op: "apply",
      args: {
        name: data.get("name"),
        requested: data.get("requested"),
        reason: data.get("reason"),
      },
    });
    redirect("/team/apply?result=" + (error ? "error" : "saved"));
  }
  const { result } = await searchParams;
  return (
    <div className="wrap page">
      <h1>Join the team</h1>
      {result === "saved" ? (
        <p role="status">Application received for administrator review.</p>
      ) : (
        <form className="form" action={apply}>
          {result === "error" && (
            <p role="alert">
              Unable to apply. Check for a previous application.
            </p>
          )}
          <label className="field">
            Display name
            <input name="name" required minLength={2} maxLength={100} />
          </label>
          <label className="field">
            Requested role
            <select name="requested">
              <option>scout</option>
              <option>staff</option>
            </select>
          </label>
          <label className="field">
            Tell us about your experience
            <textarea name="reason" minLength={5} maxLength={1000} required />
          </label>
          <button className="action">Apply for review</button>
        </form>
      )}
    </div>
  );
}
