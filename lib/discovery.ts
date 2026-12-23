import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
export const kinds = ["authors", "books", "testimonials", "blog"] as const;
export type Kind = (typeof kinds)[number];
export const topics = [
  "writing",
  "publishing",
  "kdp",
  "ingramspark",
  "lulu",
  "formatting",
  "cover-design",
  "editing",
  "audiobooks",
  "book-marketing",
  "social-media",
  "branding",
  "launches",
  "industry-news",
  "publishing-updates",
  "interviews",
  "faqs",
];
export const feature = z
  .object({
    kind: z.enum(["authors", "books", "testimonials"]),
    retry: z.uuid(),
    email: z.email().max(254),
    title: z.string().trim().min(2).max(150),
    context: z.string().trim().min(2).max(600),
    body: z.string().trim().min(20).max(5000),
    confirmed: z.literal("on"),
    trap: z.literal(""),
    permission: z.literal("on").optional(),
  })
  .transform((v) => ({ ...v, permission: !!v.permission }))
  .refine((v) => v.kind === "testimonials" || v.permission);
export function database(token?: string, privileged = false) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    key = privileged
      ? process.env.SUPABASE_SERVICE_ROLE_KEY
      : process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      headers: token ? { Authorization: "Bearer " + token } : {},
      fetch: (url, init) => fetch(url, { ...init, cache: "no-store" }),
    },
  });
}
export type Query = Record<string, string | undefined>;
export type Publication = {
  kind: Kind;
  slug: string;
  title: string;
  body: string;
  byline: string;
  genre: string;
  format: string;
  category: string;
  slot: string | null;
  author_slug: string | null;
  link: string | null;
  published_on: string | null;
};
export async function browse(kind: Kind, p: Query = {}, slug?: string) {
  const db = database();
  if (!db) return { items: [], offline: true };
  let query = db
    .from("publications")
    .select(
      "kind,slug,title,body,byline,genre,format,category,slot,author_slug,link,published_on",
    )
    .eq("kind", kind);
  if (slug) query = query.eq("slug", slug);
  for (const key of [
    "genre",
    "format",
    "category",
    "slot",
    "release",
    "author_slug",
  ])
    if (typeof p[key] === "string" && p[key])
      query = query.eq(key, p[key].slice(0, 100));
  if (typeof p.q === "string" && p.q.trim())
    query = query.textSearch("search", p.q.slice(0, 100), {
      config: "simple",
      type: "plain",
    });
  const offset = pageNumber(p) * 12;
  const { data, error } = await query
    .order("published_on", { ascending: false, nullsFirst: false })
    .order("slug")
    .range(offset, offset + 12);
  return { items: (data ?? []) as Publication[], offline: !!error };
}
export function pageNumber(p: Query) {
  return Math.max(0, Math.min(9999, Math.floor(Number(p.page) || 1) - 1));
}
