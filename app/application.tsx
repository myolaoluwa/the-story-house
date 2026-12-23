import { database, feature } from "@/lib/discovery";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { intakeLimit } from "@/lib/intake-limit";
import { connection } from "next/server";
import { randomUUID } from "node:crypto";
import Form from "./feature-form";

export default async function Application({
  kind,
}: {
  kind: "books" | "authors" | "testimonials";
}) {
  await connection();
  const [heading, title, context, body] = {
    books: [
      "Submit your book",
      "Book title",
      "Author, genre, formats, publication date and reader category",
      "Book description",
    ],
    authors: [
      "Introduce yourself",
      "Public author name",
      "Published titles and website or social links",
      "Author biography",
    ],
    testimonials: [
      "Share your experience",
      "Preferred attribution",
      "Service or project",
      "Your feedback",
    ],
  }[kind];
  async function submit(previous: string, data: FormData) {
    "use server";
    const parsed = feature.safeParse({ ...Object.fromEntries(data), kind });
    if (!parsed.success)
      return "Check your email, title, project details and permissions. The main text needs at least 20 characters.";
    const db = database(undefined, true);
    if (!db) return "Applications are unavailable. Please try again later.";
    const traffic = await intakeLimit(await headers(), db);
    if (traffic === "limited")
      return "Too many requests. Please try again in a few minutes.";
    if (traffic === "unavailable")
      return "Applications are unavailable. Please try again later.";
    const { data: id, error } = await db.rpc("apply_feature", {
      payload: parsed.data,
    });
    if (error || !id)
      return "We could not confirm receipt. Keep this page open and retry later.";
    redirect("/received/" + id);
  }
  return (
    <div className="shell page">
      <h1>{heading}</h1>
      <p>
        We review submissions privately. Applying does not guarantee a feature
        or a purchase. Please leave out manuscripts and confidential details.
      </p>
      <Form action={submit} available={!!database(undefined, true)}>
        <input type="hidden" name="retry" value={randomUUID()} />
        <input type="hidden" name="trap" value="" />
        <label className="field">
          Private contact email
          <input type="email" name="email" required maxLength={254} />
        </label>
        <label className="field">
          {title}
          <input name="title" required minLength={2} maxLength={150} />
        </label>
        <label className="field">
          {context}
          <input name="context" required minLength={2} maxLength={600} />
        </label>
        <label className="field">
          {body} (20–5,000 characters)
          <textarea name="body" required minLength={20} maxLength={5000} />
        </label>
        <label className="field">
          <span>
            <input type="checkbox" required name="confirmed" /> I confirm the
            details are accurate, I have the right to submit them and the team
            may contact me about this application.
          </span>
        </label>
        <label className="field">
          <span>
            <input
              type="checkbox"
              required={kind !== "testimonials"}
              name="permission"
            />{" "}
            I permit publication of reviewed text and attribution.{" "}
            {kind === "testimonials"
              ? "Optional. Leave unchecked for private feedback."
              : ""}
          </span>
        </label>
      </Form>
    </div>
  );
}
