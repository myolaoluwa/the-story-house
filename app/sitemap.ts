import { projects } from "@/lib/portfolio";
import { catalogue } from "@/lib/tools";
import type { MetadataRoute } from "next";
import { guides } from "@/lib/author-guides";
import { samples } from "@/lib/work-samples";
import { database } from "@/lib/discovery";
import { serviceFamilies } from "@/lib/content";
import { canIndex, origin as base } from "@/lib/site";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!canIndex || !base) return [];
  const routes = [
    "/",
    "/about",
    "/tools",
    "/support",
    ...catalogue.map(([slug]) => "/tools/" + slug),
    "/services",
    "/services/finder",
    "/portfolio",
    "/pricing",
    "/how-it-works",
    "/faq",
    "/contact",
    "/contact/general",
    "/contact/consultation",
    "/resources",
    "/request-a-quote",
  ];
  for (const service of serviceFamilies)
    routes.push("/services/" + service.slug);
  for (const item of projects) routes.push("/portfolio/" + item.id);
  for (const sample of samples) routes.push("/portfolio/" + sample.slug);
  for (const guide of guides) routes.push("/resources/guides/" + guide.slug);
  const db = database();
  if (db) {
    for (let start = 0; ; start += 500) {
      const { data, error } = await db
        .from("publications")
        .select("kind,slug")
        .order("kind")
        .order("slug")
        .range(start, start + 499);
      if (error) throw new Error("Unable to verify published entries");
      for (const item of data) routes.push("/" + item.kind + "/" + item.slug);
      if (data.length < 500) break;
    }
  }
  return routes.map((path) => ({ url: new URL(path, base).href }));
}
