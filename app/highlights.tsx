import Link from "next/link";
import { database, kinds } from "@/lib/discovery";
import { Mark } from "./marks";

const headings = {
  authors: "Featured author",
  books: "On the bookshelf",
  testimonials: "Author experiences",
  blog: "From the journal",
};
export default async function Highlights() {
  const db = database();
  if (!db) return null;
  const signal = AbortSignal.timeout(2500);
  const sections = await Promise.all(
    kinds.map(async (kind) => {
      let query = db
        .from("publications")
        .select("title,slug,byline,slot,published_on,release")
        .eq("kind", kind);
      if (kind === "authors") query = query.eq("slot", "featured");
      if (kind === "books") query = query.or("slot.eq.featured,release.eq.new");
      const { data, error } = await query
        .order("published_on", { ascending: false, nullsFirst: false })
        .order("slug")
        .limit(kind === "authors" ? 1 : 3)
        .abortSignal(signal);
      return !error && data?.length ? { kind, items: data } : null;
    }),
  );
  if (!sections.some(Boolean)) return null;
  return (
    <section className="wrap highlights" aria-label="From The Story House">
      {sections.map(
        (group) =>
          group && (
            <div key={group.kind}>
              <h2>{headings[group.kind]}</h2>
              <div>
                {group.items.map((item) => (
                  <Link
                    key={item.slug}
                    href={"/" + group.kind + "/" + item.slug}
                  >
                    <span>
                      {item.title}
                      <small>
                        {item.byline}
                        {item.release === "new" && group.kind === "books"
                          ? " · New release"
                          : ""}
                      </small>
                    </span>
                    <Mark name="diagonal" />
                  </Link>
                ))}
              </div>
            </div>
          ),
      )}
    </section>
  );
}
