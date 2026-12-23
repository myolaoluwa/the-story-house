export const stages = [
  "I have an idea",
  "I am writing my book",
  "My manuscript is ready",
  "I am preparing to publish",
  "My book is already published",
  "I need guidance",
] as const;

export const genres = [
  "Fiction",
  "Nonfiction",
  "Memoir",
  "Children’s",
  "Poetry",
  "Educational",
  "Other",
] as const;

export const serviceGuide: Record<
  string,
  readonly [
    fit: string,
    deliverables: string,
    inputs: string,
    review: string,
    boundary: string,
    related: string,
  ]
> = {
  "book-writing": [
    "A book idea, interview notes or an unfinished draft that needs an agreed direction.",
    "An outline and chapter plan for a writing brief, or sample chapters and agreed manuscript sections for ghostwriting.",
    "Reader, premise, approximate length and any source material you have permission to share.",
    "Review the outline and a sample section before agreeing the drafting scope.",
    "Fact-checking, permissions and source interviews need their own scope.",
    "editing-proofreading",
  ],
  "editing-proofreading": [
    "A draft with plot or structure questions, uneven prose or pages ready for a final check.",
    "An editorial report or marked-up manuscript for editing. For proofreading, marked corrections on the final text or pages.",
    "Genre, word count, draft status and the changes you’re most concerned about.",
    "Review an excerpt to agree on the depth of intervention and how changes will be marked.",
    "A proofread covers final corrections. Structural changes need a separate editorial pass.",
    "book-writing",
  ],
  "book-cover-design": [
    "A book with a clear audience that needs a cover suited to its genre and editions.",
    "An ebook front cover or a print wrap with spine and back cover.",
    "Synopsis, title, reference covers, trim size, editions and printer specifications.",
    "Review a visual direction before refining the artwork and typography.",
    "Interior layout, illustrations and image licensing are scoped separately.",
    "book-formatting",
  ],
  "graphic-design": [
    "A book or author campaign that needs a consistent look across pages and promotional material.",
    "Interior design samples, graphics, banners or book mockups in agreed formats.",
    "Brand files, artwork permissions, dimensions and a list of placements.",
    "Review a sample layout before adapting the design to the remaining assets.",
    "Custom illustration and print production need their own scope.",
    "book-cover-design",
  ],
  "book-formatting": [
    "An edited manuscript ready for print layout or ebook conversion.",
    "A print PDF, reflowable EPUB or layout proof for the destination you choose.",
    "Trim size, manuscript, artwork and a list of tables, notes or special layouts.",
    "Review representative pages before checking the finished files.",
    "Editing, cover design and printer charges are scoped separately.",
    "book-cover-design",
  ],
  "amazon-kdp": [
    "An author preparing files and listing details for Amazon’s self-publishing platform.",
    "File checks, a metadata worksheet and upload guidance for the chosen editions.",
    "Target editions, current file status and decisions about ISBN and imprint.",
    "Review the preview and listing details before the author submits.",
    "Account access stays with the author. Platform decisions and fees are separate.",
    "book-formatting",
  ],
  ingramspark: [
    "An author assessing print distribution and the files needed for it.",
    "A format and metadata checklist, file preparation guidance and a proof review plan.",
    "Distribution goals, editions, ISBN decisions and any existing print files.",
    "Check the intended formats and review proofs before deciding whether to proceed.",
    "Printing, shipping and distribution terms are separate from agency fees.",
    "book-formatting",
  ],
  lulu: [
    "An author evaluating a print-on-demand edition or preparing an existing project for Lulu.",
    "A print file checklist, setup guidance and a plan for reviewing a sample copy.",
    "Project format, trim, intended distribution and current cover and interior files.",
    "Agree the edition specifications before checking the preview and sample.",
    "Sample copy, shipping and platform charges are separate.",
    "book-cover-design",
  ],
  "audiobook-production": [
    "A stable manuscript eligible for audio rights and ready for narration planning.",
    "Narration samples, edited chapters or final audio to agreed specifications.",
    "Word count, rights, pronunciation notes, voice direction and intended distributor.",
    "Approve a voice sample and pronunciation before committing to the full recording.",
    "Voice licensing, music rights and distribution fees need explicit agreement.",
    "author-support",
  ],
  "book-marketing": [
    "An author planning a launch or finding new readers for an existing title.",
    "A reader and channel assessment, campaign plan or agreed set of promotional assets.",
    "Book summary, audience, launch date, existing channels and spending limits.",
    "Agree audience, assets and how progress will be reviewed.",
    "Advertising spend is separate. Sales and placement are not promised.",
    "social-media-marketing",
  ],
  "social-media-marketing": [
    "An author who wants a workable publishing rhythm for one or more channels.",
    "A content calendar, sample posts, social graphics or platform recommendations.",
    "Channels, available time, existing content and assets approved for reuse.",
    "Review sample posts before preparing the rest of the calendar.",
    "Account management and paid promotion require a separate agreement.",
    "author-branding",
  ],
  "book-trailers": [
    "An author who needs a short visual introduction for a launch or campaign.",
    "A script, storyboard, approved edits and exports sized for the agreed channels.",
    "Book premise, audience, running time, placements and licensed assets.",
    "Approve the script and storyboard before reviewing a rough cut.",
    "Music, footage and voice licensing are scoped separately.",
    "book-marketing",
  ],
  "ugc-video": [
    "A campaign that calls for a creator-style video with clear disclosure.",
    "A draft script, captions, cut-downs and agreed delivery files.",
    "Platform, audience, usage period and creator or talent permissions.",
    "Review the script and disclosure before approving the final cut.",
    "Scripted endorsements cannot be presented as genuine customer reviews.",
    "book-trailers",
  ],
  "ai-video": [
    "A project where synthetic or assisted production suits the creative brief and usage rights.",
    "A concept board, reviewed edits and channel-ready video files.",
    "Audience, references, consent for any likeness or voice and intended usage.",
    "Approve the treatment and review rights and disclosure before delivery.",
    "Third-party rights and permission for synthetic voice or likeness need explicit clearance.",
    "book-trailers",
  ],
  "author-branding": [
    "An author establishing a public identity or aligning existing profiles around several books.",
    "A positioning brief, biography options, brand references or a media kit.",
    "Books, audience, biography facts, existing profiles and permission-backed photos.",
    "Review positioning and a sample application before preparing final assets.",
    "Photography, website production and trademark review need separate scope.",
    "author-websites",
  ],
  "author-websites": [
    "An author who needs a clear home for their books, biography and reader enquiries.",
    "A site outline, responsive page designs or a configured author site.",
    "Book list, links, approved media, domain details and your preferred reader action.",
    "Approve the page structure before reviewing the design and key user journeys.",
    "Domains, hosting, shop integrations and ongoing maintenance are separately scoped.",
    "author-branding",
  ],
  "author-support": [
    "A book project with an unclear next step or several possible routes to publication.",
    "A project assessment, next-step plan or a scope for additional work.",
    "Current stage, desired outcome, open questions and any deadline constraints.",
    "Agree the decision you want help making before committing to further services.",
    "Editing, production and marketing are quoted separately when needed.",
    "book-writing",
  ],
};

export function quoteLink(service?: string, stage?: string) {
  const query = new URLSearchParams();
  if (service) query.set("service", service);
  if (stage) query.set("stage", stage);
  return query.size ? "/request-a-quote?" + query : "/request-a-quote";
}
