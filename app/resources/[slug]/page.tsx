import { Directory } from "../../discovery";
import { topics } from "@/lib/discovery";
import { notFound } from "next/navigation";
export default async function Topic({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!topics.includes(slug)) notFound();
  return <Directory kind="blog" params={{}} topic={slug} />;
}
