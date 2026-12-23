import { getPublicCopy, getCopyGroup } from "@/lib/managed-copy";
import CopyParagraphs from "@/app/copy-paragraphs";
import StructuredData from "./structured-data";
import { origin } from "@/lib/site";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("/", undefined);
import Link from "next/link";
import Image from "next/image";
import { Mark, Engraving } from "./marks";
import EditingExample from "./editing-example";
import QuoteForm from "./quote-form";

import { faqs } from "@/lib/content";
import Highlights from "./highlights";
import { Suspense } from "react";
import { FilePenLine, BookOpenCheck, MessagesSquare } from "lucide-react";
import coast from "../public/coastal-pop-up.webp";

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
  const [copy, answers] = await Promise.all([
    getPublicCopy("home"),
    getCopyGroup("faq"),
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
      <section className="opening wrap">
        <div className="lead">
          <div className="kicker">Author &amp; publishing services</div>
          <h1>
            {copy?.title ?? (
              <>
                Your story deserves
                <br /> a thoughtful
                <br /> <em>next chapter.</em>
              </>
            )}
          </h1>
          <p>
            {copy?.intro ??
              "From shaping a rough draft to designing the cover, we help you write, edit, publish and promote your book."}
          </p>
          <CopyParagraphs body={copy?.body} />
          <div className="choices">
            <Link className="action" href="#enquire">
              Request a Quote <Mark />
            </Link>
            <Link className="lineLink" href="#our-work">
              See a Sample Edit <Mark name="diagonal" size={18} />
            </Link>
          </div>
          <p className="assurance">
            No account or manuscript needed to enquire.
          </p>
        </div>
        <Image
          src={coast}
          alt="A pop-up book opens onto a pine-lined coast with a lighthouse against an orange sun."
          className="coast"
          preload
          sizes="(max-width: 760px) 95vw, (max-width: 1480px) 52vw, 770px"
        />
      </section>
      <ul className="wrap promises" aria-label="Working with The Story House">
        <li>
          <FilePenLine aria-hidden="true" />
          Start with a short brief
        </li>
        <li>
          <BookOpenCheck aria-hidden="true" />
          Review the scope and cost
        </li>
        <li>
          <MessagesSquare aria-hidden="true" />
          Agree when to give feedback
        </li>
      </ul>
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
      <section className="questions">
        <div className="wrap spread">
          <div>
            <div className="kicker">Before you enquire</div>
            <h2>Questions authors ask</h2>
            <Link href="#enquire" className="lineLink">
              Ask about your book <Mark />
            </Link>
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
      <QuoteForm embedded />
    </div>
  );
}
