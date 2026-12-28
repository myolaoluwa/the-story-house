import PackagePricing from "./package-pricing";
import HeroFilm from "./hero-film";
import ScopeSelector from "./scope-selector";
import { serviceGuide } from "@/lib/service-guide";
import { serviceFamilies } from "@/lib/content";
import { getPublicCopy, getCopyGroup } from "@/lib/managed-copy";
import CopyParagraphs from "@/app/copy-paragraphs";
import StructuredData from "./structured-data";
import { origin } from "@/lib/site";
import { pageMeta } from "@/lib/site";
export async function generateMetadata() {
  const copy = await getPublicCopy("home");
  return pageMeta(
    "/",
    copy?.title ?? "Book formatting and publishing support",
    copy?.intro ?? heroIntro,
  );
}
import Link from "next/link";
import Spotlight from "./spotlight";
import { Mark, Engraving } from "./marks";
import EditingExample from "./editing-example";
import QuoteForm from "./quote-form";

const heroIntro =
  "Format your manuscript for print and ebook, shape its cover, and get practical help with publishing setup. Tell us what you have and we’ll quote the work you need.";

import { faqs } from "@/lib/content";
import Highlights from "./highlights";
import { Suspense } from "react";
import {
  FilePenLine,
  BookOpenCheck,
  Megaphone,
  Phone,
  Star,
} from "lucide-react";
import { guides } from "@/lib/author-guides";

const stages = [
  ["I have an idea", "book-writing", "quill"],
  ["My manuscript is ready", "editing-proofreading", "draft"],
  ["I am preparing to publish", "book-formatting", "book"],
  ["My book is already published", "book-marketing", "beacon"],
] as const;
const services = [
  [
    "Writing & ghostwriting",
    "book-writing",
    "Start with a conversation about your readers, the story you want to tell and how you want to sound. An outline gives you a chance to shape the book before drafting begins.",
  ],
  [
    "Editing & proofreading",
    "editing-proofreading",
    "Choose a developmental edit for the structure of your story, a line edit for voice and rhythm, or a final proofread for slips in the finished pages.",
  ],
  [
    "Cover & interior design",
    "book-cover-design",
    "Bring a synopsis, a few visual references and the formats you plan to publish. Use them to shape the cover concept, typography and print wrap.",
  ],
  [
    "Formatting & publishing",
    "book-formatting",
    "Turn the edited manuscript into a print layout or a reflowable ebook. The trim size, images and publishing platform determine which files you need.",
  ],
  [
    "Audiobook production",
    "audiobook-production",
    "Choose a voice for the book, prepare pronunciation notes and plan how you’ll review the narration before the final audio is mastered.",
  ],
  [
    "Marketing & promotion",
    "book-marketing",
    "Identify the readers most likely to care about your book. Build a launch plan around the channels you use and the time you have to reach them.",
  ],
];
const steps = [
  [
    "Share your project",
    "Tell us about your readers, your draft and where you’d like a hand.",
  ],
  [
    "Agree the scope",
    "Review the proposed work, costs, timing and revision rounds before you decide.",
  ],
  [
    "Create and review",
    "Discuss drafts and give feedback at the agreed points in the project.",
  ],
  [
    "Receive your files",
    "Check the final version and confirm the formats you need for your next step.",
  ],
];
export default async function Home() {
  const [copy, answers, film, tools, scopes] = await Promise.all([
    getPublicCopy("home"),
    getCopyGroup("faq"),
    getPublicCopy("home/film"),
    getPublicCopy("tools"),
    getCopyGroup("package"),
  ]);
  return (
    <div className="home">
      <StructuredData
        value={{
          "@type": "Organization",
          name: "The Story House",
          url: origin,
        }}
      />
      <div className="night">
        <HeroFilm />
        <section className="opening wrap">
          <div className="lead">
            <div className="imprint">
              <Star size={17} fill="currentColor" />
              Book formatting & publishing support
            </div>
            <h1>
              {copy?.title ?? (
                <>
                  <span className="heroStart">
                    From <span>manuscript</span>
                  </span>{" "}
                  to{" "}
                  <span className="heroWords">
                    <span>publication.</span>
                    <span aria-hidden="true">finished book.</span>
                  </span>
                </>
              )}
            </h1>
            <p>
              {copy?.intro ?? heroIntro}
            </p>
            <CopyParagraphs body={copy?.body} />
            <div className="choices">
              <Link className="action" href="#enquire">
                Request a Quote <Mark />
              </Link>
              <Link className="call" href="/contact/consultation">
                <Phone size={17} /> Talk to us
              </Link>
            </div>
          </div>
          <QuoteForm embedded />
        </section>
        <div className="wrap shortcuts">
          {(
            [
              [
                "Editing",
                "Structure, style and clarity",
                "editing-proofreading",
                FilePenLine,
              ],
              [
                "Book design",
                "Covers and interior layouts",
                "book-cover-design",
                BookOpenCheck,
              ],
              [
                "Publishing & launch",
                "Distribution and promotion",
                "amazon-kdp",
                Megaphone,
              ],
            ] as const
          ).map(([label, sub, url, Icon]) => (
            <Link key={url} href={"/services/" + url}>
              <Icon size={30} strokeWidth={1.55} />
              <span>
                <strong>{label}</strong>
                {sub}
              </span>
              <Mark name="diagonal" size={18} />
            </Link>
          ))}
        </div>
      </div>
      <section id="film" className="wrap motion">
        <video
          aria-label="Three concept book covers rotating in the studio"
          aria-describedby="film-note"
          controls
          playsInline
          preload="none"
          poster="/studio.jpg"
          src="/studio.mp4"
        />
        <div>
          <h2>{film?.title ?? "What does your story look like?"}</h2>
          <p id="film-note">
            {film?.intro ??
              "Watch three original cover studies turn in the light. A quiet seascape, a bold sunburst and a spiral of petals each suggest a different kind of story."}
          </p>
          <CopyParagraphs body={film?.body} />
          <Link className="lineLink" href="/portfolio">
            Explore the studio <Mark />
          </Link>
        </div>
      </section>
      <section className="paths">
        <div className="wrap">
          <h2>Where are you with your book?</h2>
          <div className="stages">
            {stages.map(([stage, slug, mark]) => (
              <Link
                href={
                  "/services/" + slug + "?stage=" + encodeURIComponent(stage)
                }
                key={slug}
              >
                <Engraving name={mark} />
                <span>
                  {stage} <Mark size={17} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="wrap spread" id="services">
        <div>
          <div className="kicker">Our services</div>
          <h2>What does your book need?</h2>
          <p>
            A first draft might need a new structure. A finished manuscript
            might only need a proofread. Explore the work involved before you
            choose.
          </p>
          <Link href="/services" className="lineLink">
            Explore all services <Mark />
          </Link>
          <p>
            <Link className="lineLink" href="/services/finder">
              Find a service for your book <Mark />
            </Link>
          </p>
        </div>
        <div>
          {services.map(([label, slug, body], i) => (
            <details key={slug} name="services" open={i === 0}>
              <summary>
                <small>0{i + 1}</small>
                {label}
                <Mark name="plus" size={22} />
              </summary>
              <div>
                <p>{body}</p>
                <div className="serviceActions">
                  <Link className="lineLink" href={"/services/" + slug}>
                    Service details <Mark size={17} />
                  </Link>
                  <Link
                    className="lineLink"
                    href={"/request-a-quote?service=" + slug}
                  >
                    Request a quote <Mark size={17} />
                  </Link>
                </div>
              </div>
            </details>
          ))}
        </div>
      </section>
      <EditingExample />
      <Suspense fallback={null}>
        <Highlights />
      </Suspense>
      <section className="process">
        <div className="wrap">
          <div className="kicker">How it works</div>
          <h2>What happens after you enquire?</h2>
          <ol>
            {steps.map(([title, body], i) => (
              <li key={title}>
                <small>0{i + 1}</small>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
          <Link className="lineLink" href="/how-it-works">
            See the full process <Mark />
          </Link>
        </div>
      </section>
      <Spotlight />
      <PackagePricing />
      <ScopeSelector
        scopes={[
          "editing-proofreading",
          "book-cover-design",
          "amazon-kdp",
          "book-marketing",
        ].map((slug) => {
          const revision = scopes.get("package/" + slug);
          const [, intro, , , boundary] = serviceGuide[slug];
          return {
            slug,
            title:
              revision?.title ??
              serviceFamilies.find((s) => s.slug === slug)!.name,
            intro: revision?.intro ?? intro,
            boundary: revision?.body || boundary,
          };
        })}
      />
      <section className="wrap approach">
        <div>
          <div className="kicker">Why The Story House</div>
          <h2>
            Your voice stays <em>at the centre.</em>
          </h2>
          <p>
            Before we talk about changes, tell us what you want to keep. It
            might be the rhythm of your dialogue, a family expression or the way
            a chapter ends.
          </p>
          <p>
            We use that starting point to discuss which pages need attention,
            what you’ll receive and where you’ll have a say.
          </p>
          <Link href="/about" className="lineLink">
            Our approach <Mark />
          </Link>
        </div>
        <figure>
          <figcaption>
            Example enquiry <span>Memoir</span>
          </figcaption>
          <blockquote>
            “I’ve finished a 52,000-word memoir. The first chapters feel slow,
            but I want to keep my grandmother’s stories in her own words. Where
            should I start?”
          </blockquote>
          <p>
            <strong>What we’d explore</strong> How the opening is structured,
            where the reader first meets your grandmother and which scenes could
            move closer to the beginning.
          </p>
        </figure>
      </section>
      <section className="wrap shelves">
        <div>
          <h2>Find your starting point</h2>
          <div>
            <p>
              Start with the part of your book you want to improve. Compare
              deliverables before asking for an estimate.
            </p>
            <Link href="/pricing">
              Explore pricing and packages <Mark />
            </Link>
            <Link href="#our-work">
              See a sample edit <Mark />
            </Link>
            <Link href="/services/finder">
              Find the right service <Mark />
            </Link>
          </div>
        </div>
        <div>
          <h2>{tools?.title ?? "Author tools"}</h2>
          <div>
            <p>
              {tools?.intro ??
                "Check a draft, estimate royalties or prepare an ebook in your browser."}
            </p>
            <Link href="/tools/royalty-calculator">
              Royalty calculator <Mark />
            </Link>
            <Link href="/tools/manuscript-readiness-checker">
              Manuscript check <Mark />
            </Link>
            <Link href="/tools">
              Browse all tools <Mark />
            </Link>
          </div>
        </div>
        <div>
          <h2>Author guides</h2>
          <div>
            {guides.slice(0, 3).map((g) => (
              <Link key={g.slug} href={"/resources/guides/" + g.slug}>
                {g.title}
                <Mark />
              </Link>
            ))}
            <Link href="/resources">
              All resources <Mark />
            </Link>
          </div>
        </div>
      </section>
      <section className="questions">
        <div className="wrap spread">
          <div>
            <div className="kicker">Before you enquire</div>
            <h2>Questions authors ask</h2>
            <Link href="#enquire" className="lineLink">
              Ask about your book <Mark />
            </Link>
            <p>
              <Link href="/support" className="lineLink">
                Search all answers <Mark />
              </Link>
            </p>
          </div>
          <div>
            {faqs.slice(0, 6).map(([question, answer], i) => {
              const revision = answers.get("faq/item-" + (i + 1));
              return (
                <details key={question} name="questions">
                  <summary>
                    <small>0{i + 1}</small>
                    {revision?.title ?? question}
                    <Mark name="plus" size={22} />
                  </summary>
                  <div>
                    {revision?.intro ?? answer}
                    <CopyParagraphs body={revision?.body} />
                  </div>
                </details>
              );
            })}
          </div>
        </div>
      </section>
      <section className="endcap">
        <h2>Ready to talk about your book?</h2>
        <Link className="action" href="#enquire">
          Start your enquiry <Mark />
        </Link>
      </section>
    </div>
  );
}
