import { database } from "./discovery";

export const portfolioKinds = [
  "book_cover",
  "book_interior",
  "illustration",
  "campaign_asset",
  "other",
] as const;
export type PortfolioKind = (typeof portfolioKinds)[number];

export type PortfolioAsset = {
  id: string;
  portfolio_id: string;
  storage_key: string;
  public_key: string | null;
  file_name: string;
  mime_type: string;
  bytes: number;
  alt_text: string;
  scan_status: string;
  status: string;
};

export type PortfolioItem = {
  id: string;
  slug: string;
  title: string;
  description: string;
  genre: string;
  service: string;
  kind: PortfolioKind;
  status: string;
  rights_status: string;
  created_at: string;
  updated_at: string;
  portfolio_assets?: PortfolioAsset[];
};

export function publicPortfolioUrl(key: string | null) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base || !key) return null;
  return `${base}/storage/v1/object/public/story-portfolio/${key
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}

export async function getPublicPortfolio() {
  const db = database();
  if (!db) return [] as PortfolioItem[];
  const { data, error } = await db
    .from("portfolio_items")
    .select(
      "id,slug,title,description,genre,service,kind,status,rights_status,created_at,updated_at,portfolio_assets(id,portfolio_id,storage_key,public_key,file_name,mime_type,bytes,alt_text,scan_status,status)",
    )
    .eq("status", "published")
    .eq("rights_status", "approved")
    .order("updated_at", { ascending: false });
  if (error) return [] as PortfolioItem[];
  return ((data ?? []) as PortfolioItem[]).filter((item) =>
    item.portfolio_assets?.some(
      (asset) => asset.status === "published" && asset.scan_status === "clean",
    ),
  );
}

export function portfolioKindLabel(kind: PortfolioKind) {
  return {
    book_cover: "Book cover",
    book_interior: "Book interior",
    illustration: "Illustration",
    campaign_asset: "Campaign asset",
    other: "Studio work",
  }[kind];
}
