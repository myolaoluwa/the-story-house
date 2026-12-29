import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { editorial } from "@/lib/session";
import { database } from "@/lib/discovery";
import { portfolioKindLabel, portfolioKinds, publicPortfolioUrl } from "@/lib/cms-portfolio";
import "@/app/team/desk.css";

export const metadata = { robots: { index: false, follow: false } };
const maxBytes = 15 * 1024 * 1024;
const acceptedTypes = ["image/jpeg", "image/png", "image/webp"] as const;
const contentSchema = z.object({
  title: z.string().trim().min(2).max(150),
  description: z.string().trim().min(20).max(1200),
  genre: z.string().trim().max(80),
  service: z.string().trim().max(120),
  altText: z.string().trim().min(5).max(300),
});
const uploadSchema = contentSchema.extend({ kind: z.enum(portfolioKinds), rights: z.literal("on") });

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "studio-work";
}
async function accessAdmin() {
  const session = await editorial();
  if (!session?.admin) redirect("/admin?failed=1");
  return session;
}

async function uploadPortfolio(form: FormData) {
  "use server";
  const { user } = await accessAdmin();
  const file = form.get("file");
  const parsed = uploadSchema.safeParse({ title: form.get("title"), description: form.get("description"), genre: form.get("genre") ?? "", service: form.get("service") ?? "", kind: form.get("kind"), altText: form.get("altText"), rights: form.get("rights") });
  if (!parsed.success || !(file instanceof File) || file.size < 1 || file.size > maxBytes || !acceptedTypes.includes(file.type as (typeof acceptedTypes)[number])) redirect("/admin/portfolio?failed=upload");
  const db = database(undefined, true);
  if (!db) redirect("/admin/portfolio?failed=setup");
  const id = crypto.randomUUID();
  const extension = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1];
  const storageKey = `portfolio/${id}.${extension}`;
  const uploaded = await db.storage.from("story-portfolio-quarantine").upload(storageKey, await file.arrayBuffer(), { contentType: file.type, upsert: false });
  if (uploaded.error) redirect("/admin/portfolio?failed=upload");
  const item = await db.from("portfolio_items").insert({ id, slug: `${slugify(parsed.data.title)}-${id.slice(0, 8)}`, title: parsed.data.title, description: parsed.data.description, genre: parsed.data.genre, service: parsed.data.service, kind: parsed.data.kind, rights_status: "approved", created_by: user.id }).select("id").single();
  if (item.error) { await db.storage.from("story-portfolio-quarantine").remove([storageKey]); redirect("/admin/portfolio?failed=save"); }
  const asset = await db.from("portfolio_assets").insert({ portfolio_id: id, storage_key: storageKey, file_name: file.name.slice(0, 255), mime_type: file.type, bytes: file.size, alt_text: parsed.data.altText });
  if (asset.error) { await db.from("portfolio_items").delete().eq("id", id); await db.storage.from("story-portfolio-quarantine").remove([storageKey]); redirect("/admin/portfolio?failed=save"); }
  redirect("/admin/portfolio?saved=1");
}

async function updatePortfolio(form: FormData) {
  "use server";
  await accessAdmin();
  const id = String(form.get("id"));
  const parsed = contentSchema.safeParse({ title: form.get("title"), description: form.get("description"), genre: form.get("genre") ?? "", service: form.get("service") ?? "", altText: form.get("altText") });
  if (!z.uuid().safeParse(id).success || !parsed.success) redirect("/admin/portfolio?failed=edit");
  const db = database(undefined, true);
  if (!db) redirect("/admin/portfolio?failed=setup");
  const { data: previous } = await db.from("portfolio_items").select("title,description,genre,service").eq("id", id).neq("status", "archived").single();
  const { data: previousAsset } = await db.from("portfolio_assets").select("id,alt_text").eq("portfolio_id", id).neq("status", "archived").single();
  if (!previous || !previousAsset) redirect("/admin/portfolio?failed=edit");
  const asset = await db.from("portfolio_assets").update({ alt_text: parsed.data.altText }).eq("id", previousAsset.id).select("id");
  if (asset.error || !asset.data?.length) redirect("/admin/portfolio?failed=edit");
  const item = await db.from("portfolio_items").update({ title: parsed.data.title, description: parsed.data.description, genre: parsed.data.genre, service: parsed.data.service, updated_at: new Date().toISOString() }).eq("id", id).select("id");
  if (item.error || !item.data?.length) {
    await db.from("portfolio_assets").update({ alt_text: previousAsset.alt_text }).eq("id", previousAsset.id);
    await db.from("portfolio_items").update({ ...previous, updated_at: new Date().toISOString() }).eq("id", id);
    redirect("/admin/portfolio?failed=edit");
  }
  redirect("/admin/portfolio?saved=1");
}

async function publishPortfolio(form: FormData) {
  "use server";
  await accessAdmin();
  const id = String(form.get("id"));
  if (!z.uuid().safeParse(id).success || form.get("reviewed") !== "on") redirect("/admin/portfolio?failed=review");
  const db = database(undefined, true);
  if (!db) redirect("/admin/portfolio?failed=setup");
  const { data: asset } = await db.from("portfolio_assets").select("storage_key,mime_type").eq("portfolio_id", id).eq("status", "draft").single();
  const { data: item } = await db.from("portfolio_items").select("rights_status").eq("id", id).eq("status", "draft").single();
  if (!asset || item?.rights_status !== "approved") redirect("/admin/portfolio?failed=review");
  const downloaded = await db.storage.from("story-portfolio-quarantine").download(asset.storage_key);
  if (downloaded.error || !downloaded.data) redirect("/admin/portfolio?failed=publish");
  const copied = await db.storage.from("story-portfolio").upload(asset.storage_key, downloaded.data, { contentType: asset.mime_type, upsert: false });
  if (copied.error) redirect("/admin/portfolio?failed=publish");
  const updatedAsset = await db.from("portfolio_assets").update({ public_key: asset.storage_key, status: "published", scan_status: "clean" }).eq("portfolio_id", id).eq("status", "draft").select("id");
  const updatedItem = updatedAsset.data?.length ? await db.from("portfolio_items").update({ status: "published", updated_at: new Date().toISOString() }).eq("id", id).eq("status", "draft").select("id") : { data: null, error: new Error("Asset was not updated") };
  if (updatedAsset.error || !updatedAsset.data?.length || updatedItem.error || !updatedItem.data?.length) {
    await db.storage.from("story-portfolio").remove([asset.storage_key]);
    await db.from("portfolio_assets").update({ public_key: null, status: "draft", scan_status: "pending" }).eq("portfolio_id", id);
    await db.from("portfolio_items").update({ status: "draft" }).eq("id", id);
    redirect("/admin/portfolio?failed=publish");
  }
  redirect("/admin/portfolio?published=1");
}

async function withdrawPortfolio(form: FormData) {
  "use server";
  await accessAdmin();
  const id = String(form.get("id"));
  if (!z.uuid().safeParse(id).success) redirect("/admin/portfolio?failed=withdraw");
  const db = database(undefined, true);
  if (!db) redirect("/admin/portfolio?failed=setup");
  const { data: assets } = await db.from("portfolio_assets").select("public_key").eq("portfolio_id", id);
  const keys = (assets ?? []).map((asset) => asset.public_key).filter((key): key is string => Boolean(key));
  const assetsUpdate = await db.from("portfolio_assets").update({ status: "archived", public_key: null }).eq("portfolio_id", id).select("id");
  const itemUpdate = await db.from("portfolio_items").update({ status: "archived", updated_at: new Date().toISOString() }).eq("id", id).select("id");
  if (itemUpdate.error || !itemUpdate.data?.length) {
    await db.from("portfolio_assets").update({ status: "published", public_key: keys[0] ?? null }).eq("portfolio_id", id);
    redirect("/admin/portfolio?failed=withdraw");
  }
  if (assetsUpdate.error) redirect("/admin/portfolio?failed=withdraw");
  if (keys.length) { const removed = await db.storage.from("story-portfolio").remove(keys); if (removed.error) redirect("/admin/portfolio?failed=withdraw"); }
  redirect("/admin/portfolio?withdrawn=1");
}

function message(params: { saved?: string; published?: string; withdrawn?: string; failed?: string }) {
  if (params.saved) return <p className="deskNotice" role="status">Changes saved privately. Review the item before publishing.</p>;
  if (params.published) return <p className="deskNotice" role="status">Published on the public portfolio.</p>;
  if (params.withdrawn) return <p className="deskNotice" role="status">Removed from the public portfolio.</p>;
  if (params.failed) return <p className="error" role="alert">That action could not be completed. Check the file, rights confirmation and required fields, then try again.</p>;
  return null;
}

export default async function PortfolioAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; published?: string; withdrawn?: string; failed?: string }> }) {
  const { db } = await accessAdmin();
  const { data, error } = await db.from("portfolio_items").select("id,slug,title,description,genre,service,kind,status,rights_status,created_at,portfolio_assets(id,public_key,file_name,mime_type,bytes,alt_text,status,scan_status)").order("created_at", { ascending: false });
  const params = await searchParams;
  return (
    <main className="shell page desk deskAdmin">
      <header className="deskHeader"><div><p className="deskKicker">The Story House · Portfolio</p><h1>Portfolio library</h1><p className="deskLead">Add finished covers, interiors and campaign artwork without touching the website code.</p></div><Link className="deskQuietButton" href="/admin">Back to editorial desk</Link></header>
      <nav className="deskNav" aria-label="Editorial tools"><Link className="deskNavPrimary" href="#add-work">Add portfolio work</Link><Link href="/portfolio">View the public portfolio</Link></nav>
      {message(params)}
      <section className="card deskSection portfolioUpload" id="add-work"><div className="deskSectionHeading"><div><p className="deskKicker">Add new work</p><h2>Upload a portfolio item</h2></div><p>Start with one strong image and clear, permission-ready details.</p></div><p className="deskHint">Accepted files: JPG, PNG or WebP up to 15 MB. Uploads remain private until you publish them.</p><form action={uploadPortfolio} className="form" encType="multipart/form-data"><div className="deskFields"><label className="field">Work title<input name="title" required maxLength={150} placeholder="e.g. A considered book cover" /></label><label className="field">Work type<select name="kind" defaultValue="book_cover">{portfolioKinds.map((kind) => <option key={kind} value={kind}>{portfolioKindLabel(kind)}</option>)}</select></label><label className="field">Genre or audience<input name="genre" maxLength={80} placeholder="e.g. Literary fiction" /></label><label className="field">Service delivered<input name="service" maxLength={120} placeholder="e.g. Cover design and typesetting" /></label><label className="field deskWide">Short description<textarea name="description" required minLength={20} maxLength={1200} placeholder="Explain what The Story House delivered and what makes this work useful to an author." /></label><label className="field deskWide">Image description for accessibility<input name="altText" required minLength={5} maxLength={300} placeholder="Describe the cover or artwork for someone who cannot see it" /></label><label className="field deskWide">Image file<input name="file" type="file" accept="image/jpeg,image/png,image/webp" required /></label></div><label className="deskCheck"><input name="rights" type="checkbox" required /> I confirm The Story House has permission to show this work publicly.</label><button className="button" type="submit">Save privately for review</button></form></section>
      <section className="deskSection"><div className="deskSectionHeading"><div><p className="deskKicker">Review and release</p><h2>Portfolio work</h2></div><p>Only published items appear on the public portfolio.</p></div>{error && <p className="error" role="alert">Portfolio records are unavailable. Check the database migration and reload.</p>}{!data?.length && <p className="deskEmpty">No portfolio work has been added yet. Upload the first item above.</p>}{data?.map((item) => { const asset = item.portfolio_assets?.[0]; const image = publicPortfolioUrl(asset?.public_key ?? null); return <article className="deskItem portfolioAdminItem" key={item.id}><div className="portfolioAdminPreview">{image ? <img src={image} alt="" /> : <span>Private</span>}</div><div className="portfolioAdminCopy"><div className="portfolioAdminTitle"><h3>{item.title}</h3><em>{item.status === "published" ? "Live on website" : item.status === "archived" ? "Withdrawn" : "Private draft"}</em></div><p>{portfolioKindLabel(item.kind)}{item.genre ? ` · ${item.genre}` : ""}</p><p>{item.description}</p><small>{asset?.file_name ?? "No image"} · {asset?.scan_status === "clean" ? "Manually reviewed" : "Awaiting manual review"}</small>{item.status !== "archived" && <details className="portfolioEdit"><summary>Edit details</summary><form action={updatePortfolio} className="form"><input type="hidden" name="id" value={item.id} /><label className="field">Work title<input name="title" required maxLength={150} defaultValue={item.title} /></label><label className="field">Genre or audience<input name="genre" maxLength={80} defaultValue={item.genre} /></label><label className="field">Service delivered<input name="service" maxLength={120} defaultValue={item.service} /></label><label className="field">Short description<textarea name="description" required minLength={20} maxLength={1200} defaultValue={item.description} /></label><label className="field">Image description for accessibility<input name="altText" required minLength={5} maxLength={300} defaultValue={asset?.alt_text ?? ""} /></label><button type="submit">Save details</button></form></details>}{item.status !== "published" && item.status !== "archived" && <form action={publishPortfolio} className="portfolioRelease"><input type="hidden" name="id" value={item.id} /><label className="deskCheck"><input name="reviewed" type="checkbox" required /> I reviewed this file, confirmed permission and found no issue.</label><button type="submit">Publish on website</button></form>}{item.status === "published" && <form action={withdrawPortfolio}><input type="hidden" name="id" value={item.id} /><button type="submit">Withdraw from website</button></form>}</div></article>; })}</section>
      <aside className="deskNotice portfolioSafety"><strong>Important review note</strong><p>Publishing is a manual review step. Automated malware scanning is not connected yet, so only upload files your team has checked and has permission to display.</p></aside>
    </main>
  );
}
