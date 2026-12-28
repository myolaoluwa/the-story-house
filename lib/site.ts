const raw = process.env.NEXT_PUBLIC_SITE_URL;
function validOrigin() {
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    if (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      url.pathname === "/" &&
      !url.search &&
      !url.hash &&
      !/^(localhost|127\.|0\.|\[::1\])|\.(test|local|invalid|localhost)$/i.test(
        url.hostname,
      )
    )
      return url.origin;
  } catch {
    return undefined;
  }
}
export const origin = validOrigin();
export const canIndex =
  !!origin &&
  process.env.ALLOW_INDEXING === "true" &&
  process.env.VERCEL_ENV !== "preview";
const descriptions: Record<string, string> = {
  "/": "The Story House helps authors write, edit, design, publish and market their books, from the first chapter to the launch.",
  "/about":
    "Learn how The Story House works with authors on writing, editing, book design, publishing and promotion.",
  "/pricing":
    "Compare publishing packages and individual service prices for editing, cover design, formatting, distribution and launch support.",
  "/services":
    "Explore writing, editing, design, publishing and book marketing services for independent authors.",
  "/faq":
    "Find answers about manuscript requirements, quotes, scheduling and the steps to publishing your book.",
  "/support":
    "Search publishing questions, compare services or find private support for an existing project.",
  "/how-it-works":
    "Follow a book project from the initial enquiry through scope, review and delivery.",
  "/tools":
    "Use author tools to review a draft, calculate royalties and prepare your book files.",
  "/contact":
    "Contact The Story House about your book, request a consultation or get support with a current project.",
  "/contact/general":
    "Ask The Story House a question about your book or the services you need.",
  "/request-a-quote":
    "Tell us about your book and request a tailored quote. You can start without an account or a manuscript upload.",
  "/books":
    "Explore books in The Story House catalogue and learn how to submit a title for editorial review.",
  "/authors":
    "Browse author profiles or submit your biography to The Story House for review.",
  "/blog": "Read publishing guides and interviews from The Story House.",
  "/testimonials":
    "Explore author experiences or share your story for editorial review.",
};
export function pageMeta(path: string, title?: string, description?: string) {
  const socialTitle = title
    ? title.includes("The Story House")
      ? title
      : title + " | The Story House"
    : "The Story House | Writing, Editing, Book Design & Publishing";
  const summary = (
    description?.trim() ||
    descriptions[path] ||
    descriptions["/"]
  ).replace(/\s+/g, " ");
  const url = origin ? origin + path : undefined;
  const image = origin
    ? {
        url: origin + "/share/author-services.jpg",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "The Story House offers writing, editing, book design, publishing and marketing for authors. Six book covers from the studio.",
      }
    : undefined;
  const common = {
    title: socialTitle,
    description: summary,
    images: image ? [image] : undefined,
  };
  return {
    ...(title ? { title } : {}),
    description: summary,
    alternates: url ? { canonical: url } : undefined,
    openGraph: {
      ...common,
      siteName: "The Story House",
      type:
        path.startsWith("/blog/") || path.startsWith("/resources/guides/")
          ? ("article" as const)
          : ("website" as const),
      url,
    },
    twitter: { ...common, card: "summary_large_image" as const },
  };
}
