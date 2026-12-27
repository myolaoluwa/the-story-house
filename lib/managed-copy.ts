import { catalogue } from "./tools";
import { cache } from "react";
import { z } from "zod";
import { serviceFamilies, policies, faqs } from "./content";
import { guides } from "./author-guides";
import { samples } from "./work-samples";
import { database } from "./discovery";

export const copyTargets = [
  { key: "support", label: "Support centre", path: "/support" },
  ...catalogue.map(([slug, title]) => ({
    key: "tool/" + slug,
    label: "Tool · " + title,
    path: "/tools/" + slug,
  })),
  { key: "home/film", label: "Homepage film", path: "/#film" },
  { key: "tools", label: "Author tools", path: "/tools" },
  { key: "home", label: "Homepage", path: "/" },
  { key: "about", label: "About", path: "/about" },
  { key: "contact", label: "Contact", path: "/contact" },
  { key: "pricing", label: "Pricing", path: "/pricing" },
  { key: "faq", label: "FAQs", path: "/faq" },
  { key: "services", label: "Service directory", path: "/services" },
  { key: "portfolio", label: "Portfolio", path: "/portfolio" },
  { key: "resources", label: "Author resources", path: "/resources" },
  ...serviceFamilies.map(({ slug, name }) => ({
    key: "service/" + slug,
    label: name,
    path: "/services/" + slug,
  })),
  ...samples.map(({ slug, title }) => ({
    key: "sample/" + slug,
    label: title,
    path: "/portfolio/" + slug,
  })),
  ...guides.map(({ slug, title }) => ({
    key: "guide/" + slug,
    label: title,
    path: "/resources/guides/" + slug,
  })),
  ...serviceFamilies.map(({ slug, name }) => ({
    key: "package/" + slug,
    label: "Pricing scope · " + name,
    path: "/pricing",
  })),
  ...faqs.map(([question], index) => ({
    key: "faq/item-" + (index + 1),
    label: "FAQ · " + question,
    path: "/faq",
  })),
  ...policies.map(([label, slug]) => ({
    key: "policy/" + slug,
    label,
    path: "/" + slug,
  })),
];

export const copySchema = z.object({
  title: z.string().trim().min(3).max(120),
  intro: z.string().trim().min(12).max(350),
  body: z.string().trim().max(18000),
});
export type Copy = z.infer<typeof copySchema>;
export const copyRevisionSchema = copySchema.extend({
  id: z.uuid(),
  version: z.number().int().positive(),
  state: z.enum([
    "draft",
    "review",
    "approved",
    "released",
    "withdrawn",
    "superseded",
  ]),
  created_at: z.string(),
  release_at: z.string().nullable(),
});

export const getPublicCopy = cache(
  async (key: string): Promise<Copy | null> => {
    const db = database();
    if (!db) return null;
    try {
      const { data, error } = await db
        .from("published_copy")
        .select("title,intro,body")
        .eq("page_key", key)
        .abortSignal(AbortSignal.timeout(1800))
        .maybeSingle();
      if (error) return null;
      const result = copySchema.safeParse(data);
      return result.success ? result.data : null;
    } catch {
      return null;
    }
  },
);

export const getCopyGroup = cache(
  async (group: "package" | "faq" | "service" | "guide" | "tool") => {
    const db = database();
    const content = new Map<string, Copy>();
    if (!db) return content;
    try {
      const { data, error } = await db
        .from("published_copy")
        .select("page_key,title,intro,body")
        .like("page_key", group + "/%")
        .abortSignal(AbortSignal.timeout(1800));
      if (error) return content;
      for (const item of data) {
        const parsed = copySchema.safeParse(item);
        if (parsed.success) content.set(item.page_key, parsed.data);
      }
    } catch {
      return content;
    }
    return content;
  },
);
