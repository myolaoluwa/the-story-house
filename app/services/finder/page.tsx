import Link from "next/link";
import { Mark } from "@/app/marks";
import { serviceFamilies } from "@/lib/content";
import { genres, stages, quoteLink, serviceGuide } from "@/lib/service-guide";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta(
  "/services/finder",
  "Find a book service",
  "Choose a stage, book type and goal to get a starting point for your enquiry.",
);

const goals = {
  plan: ["Develop an idea or draft", "book-writing"],
  revise: ["Improve the manuscript", "editing-proofreading"],
  cover: ["Design the cover", "book-cover-design"],
  layout: ["Prepare the print or ebook files", "book-formatting"],
  publish: ["Choose a publishing route", "author-support"],
  listen: ["Make an audiobook", "audiobook-production"],
  readers: ["Reach more readers", "book-marketing"],
  unsure: ["I’m not sure yet", "author-support"],
} as const;
const defaults = [
  "book-writing",
  "book-writing",
  "editing-proofreading",
  "book-formatting",
  "book-marketing",
  "author-support",
];
const considerations: Record<(typeof genres)[number], string> = {
  Fiction:
    "Mention the genre and any concerns about pacing, characters or point of view.",
  Nonfiction:
    "Tell us who the book is for and what readers should be able to do with it.",
  Memoir:
    "Mention passages you want to preserve in your voice and any permissions you still need.",
  "Children’s": "Include the target age, page count and illustration status.",
  Poetry:
    "Flag line breaks, page breaks and any typography that needs to stay as written.",
  Educational:
    "Tell us about the intended level, diagrams and accessibility requirements.",
  Other:
    "Tell us what a reader should get from the book and how you plan to share it.",
};
export default async function Finder({
  searchParams,
}: {
  searchParams: Promise<{ stage?: string; genre?: string; goal?: string }>;
}) {
  const query = await searchParams;
  const stage = stages.find((item) => item === query.stage);
  const genre = genres.find((item) => item === query.genre);
  const goal = Object.keys(goals).find((item) => item === query.goal) as
    keyof typeof goals | undefined;
  const slug =
    stage &&
    genre &&
    goal &&
    (goal === "unsure" ? defaults[stages.indexOf(stage)] : goals[goal][1]);
  const match = serviceFamilies.find((item) => item.slug === slug);
  return (
    <div className="wrap page studio-page">
      <div className="studio-intro">
        <Link className="lineLink" href="/services">
          All services
        </Link>
        <h1>Where should your book go next?</h1>
        <p>
          Choose the stage, book type and task that best describe your project.
        </p>
      </div>
      <div className="studio-split">
        <form action="/services/finder" className="brief finder">
          <label>
            What stage is your book at?
            <select required name="stage" defaultValue={stage ?? ""}>
              <option value="">Choose a stage</option>
              {stages.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            What kind of book is it?
            <select required name="genre" defaultValue={genre ?? ""}>
              <option value="">Choose a book type</option>
              {genres.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            What would you like help with?
            <select required name="goal" defaultValue={goal ?? ""}>
              <option value="">Choose a goal</option>
              {Object.entries(goals).map(([key, [label]]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <button className="action">
            Find a service <Mark />
          </button>
        </form>
        <section
          className="studio-notes"
          aria-labelledby="finder-result"
          id="recommendation"
        >
          <h2 id="finder-result">
            {match ? match.name : "Choosing a starting point"}
          </h2>
          {match && genre ? (
            <>
              <p>{serviceGuide[match.slug][0]}</p>
              <p>{considerations[genre]}</p>
              <Link className="action" href={quoteLink(match.slug, stage)}>
                Request a quote <Mark />
              </Link>
              <p>
                <Link className="lineLink" href={"/services/" + match.slug}>
                  Read the service details <Mark />
                </Link>
              </p>
            </>
          ) : (
            <p>
              Choose “I’m not sure yet” if you’d like a suggestion based on how
              far along you are.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
