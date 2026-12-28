import LookInside, { LookLink } from "./look-inside";
import { bookPreview } from "@/lib/book-preview";
import {
  browse,
  pageNumber,
  topics,
  type Query,
  type Kind,
} from "@/lib/discovery";
import { Engraving, Mark } from "./marks";
import Link from "next/link";
import { pageMeta } from "@/lib/site";
import { notFound } from "next/navigation";
import { cache } from "react";
const labels = {
  books: "Books",
  authors: "Authors",
  testimonials: "Author stories",
  blog: "Guides & interviews",
};
export function directory(kind: Kind) {
  return async function Listing({
    searchParams,
  }: {
    searchParams: Promise<Query>;
  }) {
    return <Directory kind={kind} params={await searchParams} />;
  };
}
export async function Directory({
  kind,
  params: p,
  topic,
}: {
  kind: Kind;
  params: Query;
  topic?: string;
}) {
  const { items, offline } = await browse(
    kind,
    topic ? { ...p, category: topic } : p,
  );
  if (topic && !offline && !items.length) notFound();
  const page = pageNumber(p);
  const empty = !items.length && (offline || !Object.keys(p).length);
  const invitation = {
    authors: [
      "Introduce yourself to readers",
      "Write a short biography in your own voice. Include the subjects you return to and a book you would recommend as a starting point.",
    ],
    books: [
      "Give readers a way into your book",
      "Begin with the central question or conflict. Include the genre, available formats and a link to the edition you want readers to find.",
    ],
    testimonials: [
      "What changed between drafts?",
      "If we worked on your book, tell us about a specific decision you made during the process. You can share feedback for editorial review.",
    ],
    blog: [
      "See a line edit in practice",
      "Compare two versions of the same passage and follow the editorial decisions behind each change.",
    ],
  }[kind];
  function href(n: number) {
    const qs = new URLSearchParams();
    for (const [key, value] of Object.entries(p))
      if (typeof value === "string") qs.set(key, value);
    qs.set("page", String(n + 1));
    return "?" + qs;
  }
  return (
    <div className={empty ? "wrap page reading-room" : "shell page"}>
      <div className="eyebrow">The Story House · Discover</div>
      <h1>{topic?.replaceAll("-", " ") || labels[kind]}</h1>
      <nav className="hero-actions" aria-label="Discover">
        {Object.entries(labels).map(([key, name]) => (
          <Link
            key={key}
            aria-current={kind === key ? "page" : undefined}
            href={"/" + key}
          >
            {name}
          </Link>
        ))}
        <Link href="/faq">FAQs</Link>
      </nav>
      {!empty && (
        <form className="filters">
          <label>
            Search
            <input name="q" maxLength={100} defaultValue={p.q} />
          </label>
          {kind === "books" && (
            <>
              <label>
                Genre
                <input name="genre" defaultValue={p.genre} />
              </label>
              <label>
                Format
                <input name="format" defaultValue={p.format} />
              </label>
              <label>
                Release
                <select name="release" defaultValue={p.release}>
                  <option value="">All dates</option>
                  <option value="new">Last 30 days</option>
                  <option value="upcoming">Upcoming</option>
                </select>
              </label>
            </>
          )}
          {!topic && (
            <label>
              {kind === "blog" ? "Topic" : "Category"}
              {kind === "blog" ? (
                <select name="category" defaultValue={p.category}>
                  <option value="">All topics</option>
                  {topics.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              ) : (
                <input name="category" defaultValue={p.category} />
              )}
            </label>
          )}
          <label>
            Collection
            <select name="slot" defaultValue={p.slot}>
              <option value="">All</option>
              <option value="featured">Featured</option>
              <option value="monthly">Of the month</option>
              {kind === "books" && (
                <>
                  <option value="recommended">Recommended</option>
                  <option value="bestseller">Bestsellers</option>
                </>
              )}
              <option value="success">Success stories</option>
            </select>
          </label>
          <button className="button">Search</button>
          <Link href={"/" + kind}>Clear</Link>
        </form>
      )}
      {empty ? (
        <section className="directory-intro">
          <div className="bookplate">
            <Engraving
              name={
                (
                  {
                    authors: "quill",
                    books: "book",
                    blog: "draft",
                    testimonials: "beacon",
                  } as const
                )[kind]
              }
            />
          </div>
          <div>
            <h2>{invitation[0]}</h2>
            <p>{invitation[1]}</p>
            <Link className="lineLink" href="/portfolio">
              Explore a sample edit
            </Link>
            {offline && (
              <p role="status">
                Published listings are temporarily unavailable.
              </p>
            )}
          </div>
        </section>
      ) : offline ? (
        <p className="notice">
          The directory is temporarily unavailable. Please try again later.
        </p>
      ) : !items.length ? (
        <p>No published matches. Try a broader search or clear the filters.</p>
      ) : (
        <div className="grid">
          {items.slice(0, 12).map((item) => (
            <article className="card" key={item.slug}>
              <small>
                {item.slot} {item.category}
              </small>
              <h3>
                <Link href={"/" + kind + "/" + item.slug}>{item.title}</Link>
              </h3>
              <p>{item.byline}</p>
              <p>
                {(kind === "books"
                  ? bookPreview(item.body).blurb
                  : item.body
                ).slice(0, 180)}
              </p>
              {kind === "blog" && topics.includes(item.category) && (
                <Link href={"/resources/" + item.category}>
                  More on {item.category}
                </Link>
              )}
            </article>
          ))}
        </div>
      )}
      <div className="hero-actions">
        {page > 0 && <Link href={href(page - 1)}>Previous</Link>}
        {items.length > 12 && <Link href={href(page + 1)}>Next</Link>}
        {kind !== "blog" && (
          <Link className="action" href={"/" + kind + "/submit"}>
            {kind === "authors"
              ? "Submit an author profile"
              : kind === "books"
                ? "Submit your book"
                : "Share feedback"}{" "}
            <Mark />
          </Link>
        )}
      </div>
    </div>
  );
}
type Props = { params: Promise<{ slug: string }> };
const get = cache(async (kind: Kind, slug: string) => {
  const { items } = await browse(kind, {}, slug);
  if (!items.length) notFound();
  return items[0];
});
export function meta(kind: Kind) {
  return async function generateMetadata({ params }: Props) {
    const item = await get(kind, (await params).slug);
    const title = item.title,
      description = (
        kind === "books" ? bookPreview(item.body).blurb : item.body
      ).slice(0, 155);
    return pageMeta("/" + kind + "/" + item.slug, title, description);
  };
}
export function detail(kind: Kind) {
  return async function Detail({ params }: Props) {
    const item = await get(kind, (await params).slug);
    const { blurb, pages } =
      kind === "books"
        ? bookPreview(item.body)
        : { blurb: item.body, pages: [] };
    const schema = {
      "@context": "https://schema.org",
      "@type": {
        authors: "Person",
        books: "Book",
        blog: "Article",
        testimonials: "CreativeWork",
      }[kind],
      name: item.title,
      description: blurb,
      ...(kind === "authors"
        ? {}
        : {
            author: { "@type": "Person", name: item.byline },
            datePublished: item.published_on || undefined,
          }),
      ...(kind === "blog" ? { headline: item.title } : {}),
    };
    return (
      <article className="shell page prose">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replaceAll("<", "\\u003c"),
          }}
        />
        <Link href={"/" + kind}>← {labels[kind]}</Link>
        <h1>{item.title}</h1>
        <p>
          {item.author_slug ? (
            <Link href={"/authors/" + item.author_slug}>{item.byline}</Link>
          ) : (
            item.byline
          )}{" "}
          · {item.published_on}
        </p>
        <p>
          {[item.genre, item.format, item.category].filter(Boolean).join(" · ")}
        </p>
        {pages.length > 0 && <LookLink />}
        <p style={{ whiteSpace: "pre-wrap" }}>{blurb}</p>
        {pages.length > 0 && (
          <LookInside
            key={item.slug}
            title={item.title}
            genre={item.genre || item.format}
            heading={item.title}
            pages={pages}
          />
        )}
        {item.link && (
          <a href={item.link} rel="noreferrer">
            {kind === "books"
              ? "Visit retailer"
              : kind === "blog"
                ? "View source"
                : "Visit website"}
          </a>
        )}
        {kind === "authors" && (
          <Link href={"/books?author_slug=" + item.slug}>
            Browse publications
          </Link>
        )}
      </article>
    );
  };
}
