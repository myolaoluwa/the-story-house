import LookInside, { LookLink } from "@/app/look-inside";
import { studioReading } from "@/lib/studio-readings";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { projects, isJacket, groupOf } from "@/lib/portfolio";
import { isSuppliedProject } from "@/lib/supplied-portfolio";
import type { StudioPiece } from "@/lib/studio-art";
import Preview from "./preview";
import Gallery from "../gallery";
export default function Project({ item }: { item: StudioPiece }) {
  const other = projects.filter((p) => p.id !== item.id);
  const siblings = other.filter((p) => p.title === item.title);
  const related = other
    .filter((p) => p.title !== item.title && groupOf(p) === groupOf(item))
    .slice(0, isJacket(item) ? 6 : 3);
  return (
    <article className="folioBody">
      <nav className="folioTrail" aria-label="Breadcrumb">
        <Link href="/portfolio">Portfolio</Link> /{" "}
        <Link href={"/portfolio?type=" + groupOf(item)}>{groupOf(item)}</Link> /{" "}
        {item.title}
      </nav>
      <div className="folioProject">
        <Preview
          key={item.id}
          jacket={isJacket(item)}
          id={item.id}
          alt={item.alt}
        />
        <div>
          <b>{item.craft}</b> · {item.genre}
          <h1>{item.title}</h1>
          {!isSuppliedProject(item.id) && <p>Studio concept</p>}
          <LookLink />
          {siblings.length > 0 && (
            <nav aria-label="Designs for this title">
              {[item, ...siblings].map((p) => (
                <Link
                  key={p.id}
                  href={"/portfolio/" + p.id}
                  aria-current={p === item ? "page" : undefined}
                >
                  {p.craft}
                </Link>
              ))}
            </nav>
          )}
          <p>{item.detail}</p>
          <dl>
            <dt>Genre</dt>
            <dd>{item.genre}</dd>
            <dt>Studio work</dt>
            <dd>{item.craft}</dd>
          </dl>
          <Link
            className="folioAction"
            href={"/request-a-quote?service=" + item.service}
          >
            Request a quote <ArrowRight size={16} />
          </Link>
          <Link className="folioService" href={"/services/" + item.service}>
            Explore this service
          </Link>
        </div>
      </div>
      <LookInside
        key={item.id}
        studio
        title={item.title}
        genre={item.genre}
        {...studioReading(item.id)}
      />
      <h2>More from the studio</h2>
      <Gallery items={related} />
    </article>
  );
}
