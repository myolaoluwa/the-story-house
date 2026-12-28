import Image from "next/image";
import { artFor } from "@/lib/studio-art";
import QuoteForm from "@/app/quote-form";
import StructuredData from "@/app/structured-data";
import { origin } from "@/lib/site";
import { getPublicCopy } from "@/lib/managed-copy";
import CopyParagraphs from "@/app/copy-paragraphs";
import Link from "next/link";
import { notFound } from "next/navigation";
import { serviceFamilies } from "@/lib/content";
import { pageMeta } from "@/lib/site";
import { quoteLink, serviceGuide, stages } from "@/lib/service-guide";
import { samples } from "@/lib/work-samples";
import { Mark } from "@/app/marks";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ stage?: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const service = serviceFamilies.find((item) => item.slug === slug);
  if (!service) notFound();
  const copy = await getPublicCopy("service/" + slug);
  return pageMeta(
    "/services/" + service.slug,
    copy?.title ?? service.name,
    copy?.intro ?? service.summary,
  );
}
export function generateStaticParams() {
  return serviceFamilies.map(({ slug }) => ({ slug }));
}
export default async function ServicePage({ params, searchParams }: Props) {
  const { slug } = await params;
  const copy = await getPublicCopy("service/" + slug);
  const { stage } = await searchParams;
  const service = serviceFamilies.find((item) => item.slug === slug);
  if (!service) notFound();
  const [fit, deliverables, inputs, review, boundary, relatedSlug] =
    serviceGuide[slug];
  const related = serviceFamilies.find((item) => item.slug === relatedSlug);
  const piece = artFor(slug);
  const sample = samples.find((item) => item.service === slug);
  const href = quoteLink(
    slug,
    stages.find((option) => option === stage),
  );
  return (
    <div className="studio-page servicePage">
      <StructuredData
        value={{
          "@type": "Service",
          name: copy?.title ?? service.name,
          description: copy?.intro ?? fit,
          url: origin ? origin + "/services/" + slug : undefined,
          provider: {
            "@type": "Organization",
            name: "The Story House",
            url: origin,
          },
        }}
      />
      <div className="night">
        <div className="opening wrap">
          <div className="lead">
            <Link className="lineLink" href="/services">
              All services
            </Link>
            <h1>{copy?.title ?? service.name}</h1>
            <p>{copy?.intro ?? fit}</p>
            <CopyParagraphs body={copy?.body} />
            <div className="choices">
              <Link className="action" href={href}>
                Ask about this service <Mark />
              </Link>
              {sample && (
                <Link className="lineLink" href={"/portfolio/" + sample.slug}>
                  View a sample <Mark />
                </Link>
              )}
            </div>
          </div>
          <QuoteForm
            embedded
            service={slug}
            bookStage={stages.find((option) => stage === option)}
          />
        </div>
      </div>
      <div className="wrap page">
        <div className="studio-split">
          <section>
            <h2>What we can scope</h2>
            <p>{deliverables}</p>
            <ul className="scope-list">
              {service.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
          <section className="studio-notes">
            <h2>Before you enquire</h2>
            <dl>
              <dt>What to share</dt>
              <dd>{inputs}</dd>
              <dt>What to review</dt>
              <dd>{review}</dd>
              <dt>What to confirm separately</dt>
              <dd>{boundary}</dd>
            </dl>
            <Link className="lineLink" href="/pricing">
              Compare quote scopes <Mark />
            </Link>
          </section>
        </div>
        {piece && (
          <section className="serviceArtwork">
            <Image
              src={"/studio/" + piece.id + ".webp"}
              width={762}
              height={508}
              alt={piece.alt}
              sizes="(max-width:760px) 89vw, 46vw"
            />
            <div>
              <span className="artCredit">
                {piece.genre} · {piece.craft}
              </span>
              <h2>{piece.title}</h2>
              <p>{piece.detail}</p>
              <Link className="lineLink" href="/portfolio">
                Explore the portfolio <Mark />
              </Link>
            </div>
          </section>
        )}
        <div className="studio-end">
          {related && (
            <Link className="lineLink" href={"/services/" + related.slug}>
              Related service · {related.name} <Mark />
            </Link>
          )}
          <Link className="lineLink" href="/how-it-works">
            How a project works <Mark />
          </Link>
        </div>
      </div>
    </div>
  );
}
