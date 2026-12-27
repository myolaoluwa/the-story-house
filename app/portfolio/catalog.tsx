import { ArrowRight, Search } from "lucide-react";
import Link from "next/link";
import { projects, groups, groupOf } from "@/lib/portfolio";
import Gallery from "../gallery";
import Genre from "./genre";

export type Filters = {
  type?: string;
  genre?: string;
  q?: string;
  page?: string;
  category?: string;
};
export default function Catalog({ filters }: { filters: Filters }) {
  const type = groups.find((g) => g === filters.type) ?? groups[0];
  const genres = [...new Set(projects.map((p) => p.genre))].sort();
  const genre = genres.find((g) => g === filters.genre) ?? "";
  const q = typeof filters.q === "string" ? filters.q.trim().slice(0, 100) : "";
  const byType = projects.filter(
    (p) => type === groups[0] || groupOf(p) === type,
  );
  const matches = byType.filter(
    (p) =>
      (!genre || p.genre === genre) &&
      [p.title, p.genre, p.craft]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  const pages = Math.ceil(matches.length / 24);
  const page = Math.max(
    1,
    Math.min(pages, parseInt(filters.page ?? "1", 10) || 1),
  );
  const start = (page - 1) * 24;
  function url(group: string, n = 1) {
    const params = new URLSearchParams();
    if (group !== groups[0]) params.set("type", group);
    if (genre) params.set("genre", genre);
    if (q) params.set("q", q);
    if (n > 1) params.set("page", String(n));
    return "/portfolio" + (params.size ? "?" + params : "") + "#work";
  }
  return (
    <section id="work" aria-label="Portfolio projects">
      <div className="folioTools">
        <nav aria-label="Type of work">
          {groups.map((g) => (
            <Link
              href={url(g)}
              key={g}
              aria-current={type === g ? "page" : undefined}
            >
              {g}{" "}
              <span>
                {g === groups[0]
                  ? projects.length
                  : projects.filter((p) => groupOf(p) === g).length}
              </span>
            </Link>
          ))}
        </nav>
        <form action="/portfolio#work" role="search" key={type + genre + q}>
          {type !== groups[0] && (
            <input type="hidden" name="type" value={type} />
          )}
          <Genre
            value={genre}
            options={genres.map(
              (g) => [g, byType.filter((p) => p.genre === g).length] as const,
            )}
          />
          <label>
            <Search size={18} />
            <input
              type="search"
              aria-label="Search by title, genre or service"
              name="q"
              placeholder="Search title, genre or service"
              defaultValue={q}
              maxLength={100}
            />
            <button aria-label="Search portfolio">
              <ArrowRight size={16} />
            </button>
          </label>
        </form>
      </div>
      <div className="folioSummary">
        {matches.length
          ? "Showing " +
            (start + 1) +
            "–" +
            Math.min(matches.length, start + 24) +
            " of " +
            matches.length +
            (matches.length === 1 ? " project" : " projects")
          : "No matching projects. Try a different title or genre."}{" "}
        {(q || genre || type !== groups[0]) && (
          <Link href="/portfolio#work">Clear filters</Link>
        )}
      </div>
      <Gallery items={matches.slice(start, start + 24)} />
      {pages > 1 && (
        <nav className="folioPager" aria-label="Portfolio pages">
          {page > 1 && <Link href={url(type, page - 1)}>Previous</Link>} Page{" "}
          {page} of {pages}{" "}
          {page < pages && <Link href={url(type, page + 1)}>Next</Link>}
        </nav>
      )}
    </section>
  );
}
