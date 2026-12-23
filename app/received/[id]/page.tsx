import { notFound } from "next/navigation";
import { database } from "@/lib/discovery";
import { z } from "zod";
export const metadata = { robots: { index: false, follow: false } };
export default async function Receipt({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const db = database(undefined, true);
  if (!db || !z.uuid().safeParse(id).success) notFound();
  const { data } = await db
    .from("submissions")
    .select("state")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();
  return (
    <div className="shell page">
      <h1>Submission received</h1>
      <p>Reference {id}</p>
      <p>
        Review status — {data.state.replaceAll("_", " ")}. Keep this page
        private. Approval is separate from publication.
      </p>
    </div>
  );
}
