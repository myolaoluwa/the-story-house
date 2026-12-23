import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { editorial } from "@/lib/session";
import { copyTargets, copySchema } from "@/lib/managed-copy";
import CopyParagraphs from "@/app/copy-paragraphs";

export const metadata = {
  title: "Private copy preview",
  robots: { index: false, follow: false },
};
export default async function Preview({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await editorial();
  if (!session) redirect("/login?failed=1");
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const { data, error } = await session.db
    .from("copy_revisions")
    .select("page_key,title,intro,body,version,state")
    .eq("id", id)
    .maybeSingle();
  const parsed = copySchema.safeParse(data);
  if (error || !parsed.success || !data) notFound();
  const target = copyTargets.find((item) => item.key === data.page_key);
  if (!target) notFound();
  return (
    <article className="wrap page studio-page">
      <Link href={"/admin/copy?page=" + encodeURIComponent(target.key)}>
        Back to {target.label}
      </Link>
      <p>
        Private copy preview · Revision {data.version} · {data.state}
      </p>
      <div className="studio-intro">
        <h1>{parsed.data.title}</h1>
        <p>{parsed.data.intro}</p>
      </div>
      <CopyParagraphs body={parsed.data.body} />
    </article>
  );
}
