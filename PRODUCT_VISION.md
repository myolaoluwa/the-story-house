# The Story House — Product Vision, Content and UI/UX Specification

Status: Codex implementation specification, version 1.0. Planning date: 18 December 2026.
Brand approved by the owner: **The Story House**. Domain, trademark availability, logo, legal entity, contact details, prices and operational claims are not verified. Do not assume this is the same business as any other agency in the owner's history.

## 1. Product purpose

Build a premium author-services agency website and secure operations platform. Help an author understand what their book needs, assess the team's work, request a relevant quotation, and become a supported client. Give the agency one reliable system to manage public content, author/book submissions, scout referrals, enquiries, projects, client files, approvals, invoices and support.

The site is primarily a service business, with a curated author and book showcase. Retailer links lead to external purchase pages; a direct bookshop, royalty accounting, automated publishing-platform access and referral commissions are not requirements. Preserve all requested features in the phased backlog. A phase is not permission to omit the remaining scope.

Source documents: OFFICE WEBSITE STRUCTURE.pdf, 15 pages; Website_Planning_Proposal.pdf, 6 pages. Their complete extracted requirement register is supplied separately. This specification consolidates overlapping items into coherent pages without deleting their underlying capabilities. The technical plan governs implementation, permissions and acceptance evidence.

## 2. Positioning and audience

**Positioning:** A coordinated creative and publishing partner for authors, from developing a manuscript to presenting, publishing and promoting the finished book.

**Working tagline:** “A home for your story. A team for your next chapter.” This is proposed copy, not a historical brand claim.

Primary audiences:

- First-time authors who need a clear sequence and help choosing services.
- Authors with a manuscript seeking editorial, cover, formatting or publishing support.
- Published authors seeking better branding, visibility, marketing or new formats.
- Children's book authors needing illustration, layout and publishing preparation.
- Author entrepreneurs and experts seeking ghostwriting and author websites.
- Returning clients who need progress updates, revisions and repeat services.

Internal audiences: scouts/referrers, production staff, project managers, content editors and administrators. Readers and book browsers are a secondary audience. The site must distinguish a reader browsing books from an author requesting paid services.

**Core author questions:** Can this team help with my type of book? What will I receive? What does the process involve? What affects the price and timeline? Can I see relevant work? How will my manuscript be handled? What happens after I enquire?

## 3. Business outcomes and measurement

Primary outcome: qualified author enquiries that progress to an agreed project. Secondary outcomes: useful consultations, repeat business, permission-backed portfolio growth, discoverable educational content and accurate referral attribution.

Implement measurement definitions before claiming improvement:

| Measure | Definition | Use |
| --- | --- | --- |
| Valid enquiry | Persisted, non-spam, non-test service enquiry | Reliable lead count |
| Qualified enquiry rate | Qualified enquiries / valid enquiries in a defined cohort | Lead quality |
| Quote acceptance | Accepted quotes / issued quotes, by issue-date cohort | Offer effectiveness |
| Enquiry conversion | Confirmed clients / qualified enquiries, by cohort | Agency conversion |
| Landing-page conversion | Valid enquiries attributed to page / measured eligible sessions | Content usefulness |
| Response time | Business-defined duration from enquiry receipt to first human response | Team operations |
| Referral conversion | Confirmed clients attributed to scout / eligible scout leads | Scout reporting |
| Search performance | Search impressions, clicks and relevant landing-page enquiries | Organic acquisition |

Filter bots and tests, state date range/timezone, distinguish event time from cohort time, and disclose incomplete consent-based analytics. Do not invent starting numbers or conversion targets. Establish a launch baseline and set targets after sufficient traffic and business review. Referral performance is not a payment entitlement.

## 4. Brand and visual direction

Create a literary, contemporary editorial identity that feels like an established creative studio. Use expressive typography, real book artwork and generous space. Avoid an overloaded catalogue on the home page.

Proposed design tokens, subject to visual verification:

- Paper #F8F5EF, ink #182C29, forest #234B43, muted terracotta #A94D37, border #DDD7CC. Verify each actual foreground/background combination; colors are starting points, not guaranteed contrast pairs.
- A readable editorial serif for display headings and an accessible sans serif for body/interface text. Use properly licensed, locally hosted fonts with minimal weights and fallbacks.
- Body 16–18px, line height about 1.6; comfortable reading width 60–75 characters. Responsive heading scales, consistent spacing tokens, restrained corner radii.
- Desktop layout up to approximately 1200px; mobile layouts must work from 320px. Book covers retain their aspect ratio and full artwork. Use curated mockups only when licensed and clearly representative.
- Gentle reveal and hover motion; respect reduced-motion preferences. Never hide core content until an animation runs. No autoplay audio, forced video or decorative effects that obstruct reading.
- Visible focus, accessible dialogs, keyboard menus, semantic headings, descriptive labels, contrast verification and comfortably sized touch controls. Target WCAG 2.2 AA.

Design all states: loading, empty, success, validation error, failed delivery, missing content, permission denied, expired session, unavailable integration, upload scanning, rejected upload and archived project. No dead buttons or false success messages.

## 5. Information architecture

Main navigation: Home; Services; Our Work; Authors & Books; Resources; About; Contact. Persistent primary action: **Request a Quote**. Client sign-in is a quiet utility link. Staff/scout/admin login belongs in a utility area, not as four competing author CTAs.

Services use a keyboard-accessible grouped menu. Resources contains Blog/Guides and FAQs. About contains company/team, How It Works and testimonials. Pricing remains a standalone accessible page linked from Services, quote sections and the footer. This preserves the detailed source menu destinations while simplifying the visible navigation.

### Public routes

| Destination | Canonical route | Required content |
| --- | --- | --- |
| Home | `/` | Brand introduction, services, proof, books/authors, process, resources and enquiry CTA |
| About | `/about` | Story, mission, vision, values, goals, differentiators, process, quality, people and expertise |
| Service directory | `/services` | All service families, author-stage guide, matching enquiry routes |
| Individual service | `/services/[slug]` | Benefit, scope, deliverables, process, proof, inputs, price factors, FAQ, CTA |
| Portfolio | `/portfolio` | Filterable approved samples across all media and service types |
| Project case study | `/portfolio/[slug]` | Context, approved assets, work performed, verified outcomes and permission |
| Authors | `/authors` | Searchable/filterable approved author directory and featured selections |
| Author profile | `/authors/[slug]` | Approved photo, bio, books, interview, achievements, website/social links |
| Books | `/books` | Genre/format/category search, new, recommended, upcoming and featured books |
| Book detail | `/books/[slug]` | Cover, author, description, genre, formats, publication details, reader category and retailer links |
| Submit a book | `/books/submit` | Feature application, metadata, rights/accuracy confirmation and review explanation |
| Submit an author | `/authors/submit` | Author profile application, media, linked books and consent |
| Resources hub | `/resources` | Guides, publishing tutorials, interviews, news and topical collections |
| Blog listing/article | `/blog`, `/blog/[slug]` | Human-reviewed resources with bylines, dates and relevant service links |
| Resource category | `/resources/[slug]` | Curated useful topic landing page, only when populated |
| Pricing | `/pricing` | All requested package families, inclusion/exclusion rules and custom quotation |
| How It Works | `/how-it-works` | Complete enquiry-to-delivery and aftercare process |
| Testimonials | `/testimonials` | Permission-backed reviews and success stories, filters where useful |
| Submit testimonial | `/testimonials/submit` | Moderated feedback and separate permission to publish |
| FAQs | `/faq` | All requested FAQ categories, useful answers and relevant CTAs |
| Contact | `/contact` | General, quote, consultation and support paths; verified contact details |
| Request a quote | `/request-a-quote` | Progressive enquiry, service preselection and confirmation |
| Policies | See build plan | All nine requested legal/policy documents |

`/home` permanently redirects to `/`. Do not create one page for every list item if it would duplicate another page. Each source subservice must still appear in its appropriate service family, offering details or CMS catalogue.

### Home page, in order

1. Header, concise welcome and hero. **H1: “Your story deserves a thoughtful next chapter.”** Supporting copy: “Writing, editing, design, publishing support and promotion—choose the help your book needs, with a clear scope and a coordinated process.” CTAs: **Tell Us About Your Book** and **Explore Our Work**. Link the first to the quote form.
2. Brief company introduction: “The Story House brings the creative and practical sides of making a book into one coordinated journey. Whether you are shaping an idea, preparing a manuscript or promoting a published title, we help you choose the next useful step.” Treat this as the proposed service model and only publish services actually staffed.
3. “Where are you in your author journey?” Four options: I have an idea; My manuscript is ready; I am preparing to publish; My book is already published. Each filters or links to appropriate services and preserves the choice in the enquiry.
4. Featured service families with concise outcome-led descriptions and links to the full directory. Every service is reachable without filling a form.
5. Featured projects/portfolio highlights with real covers, approved interior spreads and examples. Include before-and-after comparisons only with approval and explanatory captions.
6. How support works: Share your project → Agree the scope → Create and review → Receive your final files. Link to the detailed process.
7. Featured authors and books; latest published books/new releases; link to upcoming releases and submission forms. Monthly spotlights require dated scheduling rather than permanent labels.
8. Genuine testimonials and author success stories. Do not invent praise, star counts, customer names, sales or bestseller claims. If proof is unavailable, use a useful process/quality section and keep testimonial placeholders private.
9. Why The Story House: explain scope clarity, coordinated communication, review stages and file handling only to the degree the actual workflow supports them.
10. Latest resources with three to six useful articles; no fabricated publication history.
11. Final enquiry CTA: **“Let’s find the right next step for your book.”** Secondary text: “Tell us what you are working on and which parts you would like help with.”
12. Optional, explicitly consented newsletter signup and full footer/contact information. Do not require newsletter consent to enquire.

## 6. Complete services catalogue

All subservices below are required in the content model and service directory. They can be grouped sensibly on substantive pages. Distinguish actual deliverable offerings from informational guidance. Use an availability state: draft, available, partner-delivered, temporarily unavailable or retired. Partner delivery must be accurately described.

### A. Book writing and ghostwriting

Book writing; ebook writing; ghostwriting; fiction; nonfiction; children's book writing; manuscript development; outlining; book research; book descriptions; author biographies; book content development.

### B. Editing and proofreading

Developmental editing; manuscript editing; line editing; copyediting; grammar and punctuation correction; proofreading; structural editing; manuscript review/assessment. Explain the difference between the levels so authors can select appropriate help.

### C. Book cover and graphic design

Ebook, paperback and hardcover covers; full-wrap covers; children's book covers; coloring book design; book illustrations; interior book design; promotional graphics; social graphics; author branding design; marketing flyers/banners; posters; book mockups.

### D. Formatting and typesetting

Ebook, Kindle, paperback, hardcover and print-ready formatting; interior layout; children's and coloring book formatting; Amazon KDP, IngramSpark, Lulu and other publishing-platform file preparation.

### E. Publishing support and distribution

- Amazon KDP: Kindle ebook, paperback and hardcover preparation/publishing support; account/book setup guidance; metadata; categories/keywords; ISBN guidance; upload support; publishing file preparation.
- IngramSpark: paperback/hardcover support; ebook and print distribution guidance/setup; interior and cover preparation; ISBN/metadata guidance; account/book setup.
- Lulu: ebook/paperback/hardcover support where currently supported; print-on-demand; distribution setup; file preparation.
- Other platforms: Barnes & Noble Press, Apple Books, Kobo, Google Play Books and other digital/print platforms as capability is verified.

Publishing services assist authors; they do not imply platform affiliation, guaranteed acceptance, ISBN ownership or ownership of author accounts. Check current platform rules before offering format-specific distribution or account actions.

### F. Audiobook production

Audiobook creation/coordination; human narration; AI-assisted narration when the intended platform and rights permit it; narrator/voice selection; recording; editing; mastering; chapter splitting; file preparation; cover design; ACX/Audible support; distribution guidance. Specify commercial voice rights, disclosure and destination-specific technical checks in each agreement.

### G. Book marketing and promotion

Strategy; market research analysis (MRA); audience discovery; target reader, competitor and genre research; positioning; launch campaigns; Amazon promotion/advertising support; Goodreads visibility; social promotion; author brand promotion; influencer and blogger outreach; reader engagement; email marketing; paid advertising strategy; visibility campaigns; long-term marketing.

No guaranteed sales, rankings, reviews or bestseller labels. No purchased/fabricated reader reviews or misleading author endorsements. Separate agency fees from media spend and third-party costs.

### H. Social media marketing

Facebook, Instagram, TikTok, X/Twitter, Threads, Pinterest and LinkedIn; account setup; profile optimization; content creation/scheduling; management; audience engagement; community building; author brand development; social advertising. State actual channels and scope per quotation.

### I. Video and multimedia

Book trailers; AI videos; UGC/UGC-style promotional content; author introductions; promotional videos; teasers; social reels; TikTok videos; Instagram Reels; YouTube Shorts; video editing; animated promotions; advertisements; motion graphics; video scripts; promotional copy. Synthetic presenters must not be presented as real customer testimonials.

### J. Author branding and online presence

Author website design; portfolio websites; branding; biography development; profile setup; Goodreads author profiles; social profiles; media kits; press kits; online visibility.

### K. Additional author support

Publishing consultation; launch planning; publishing/distribution guidance; author business consultation; project management; general author assistance.

### L. Author and book visibility

Featured author profiles/interviews; featured books and spotlights; release announcements; directory listings; optional sponsored placements. Sponsored content requires an explicit paid-placement label and appropriate outbound-link attributes. Editorial selection and paid promotion are distinct.

## 7. Service-page content contract

Every published service page must have:

1. A specific H1, clear target author and benefit without unverified results.
2. A concise explanation of the problem and who the service fits, including when another service is more suitable.
3. Itemized deliverables and explicit exclusions: file formats, number of concepts/assets, intended destination and handover details when approved.
4. Required author inputs, workflow, review checkpoints and scope boundaries.
5. Approved timelines/pricing or an honest explanation of the factors assessed before a quote. Do not invent “from” prices, response times or revision allowances.
6. Relevant real examples and attributable testimonials where available.
7. Helpful FAQs that answer buying objections, such as ownership, files, review process and third-party fees.
8. Primary **Request a [Service] Quote** action; secondary **View Relevant Work**. Carry service ID and landing page into the form without exposing private data.
9. Related services, practical guide and useful next step. Avoid excessive cross-selling.
10. Unique title, description, canonical URL, appropriate structured data and reviewed content. No guaranteed rich-result appearance.

Proposed short service introductions:

| Family | Lead copy |
| --- | --- |
| Writing | “Turn your idea into a clear, developed manuscript with support shaped around your voice and goals.” |
| Editing | “Choose the level of editorial attention your manuscript needs, from structure and clarity to final proofreading.” |
| Design | “Give your book a considered visual identity, from its cover to the materials that introduce it to readers.” |
| Formatting | “Prepare readable ebook and print interiors for your chosen formats and publishing destinations.” |
| Publishing | “Navigate files, metadata and upload requirements with a defined publishing-support plan.” |
| Audiobooks | “Plan a listening edition with appropriate narration, production checks and distribution guidance.” |
| Marketing | “Build a promotion plan around your book, its readers and a realistic campaign scope.” |
| Author websites | “Create an online home where readers can discover your books and connect with your work.” |

## 8. Showcase, portfolio and resources

**Authors:** Approved name, biography, photo, website, social profiles, interviews, achievements and linked publications. Include Author of the Month and success stories. Never infer achievements from a scout's private notes.

**Books:** Cover, title/subtitle, author relationship, description, genre, publication information/date, formats, reader categories and verified purchase links. Collections: featured, latest/new releases, recommended, bestsellers when independently substantiated, upcoming, Book of the Month and Featured Books of the Month. Keep an achievement evidence field and editorial decision trail.

**Applications:** Submit Your Book and Submit Your Author Profile; acknowledgement and review status; approval before public appearance. Submission does not guarantee acceptance or purchase. Private contact information is never automatically exposed.

**Portfolio:** Cover, graphic and formatting samples; published book projects; ebook/paperback/hardcover projects; audio; trailers; UGC and AI videos; social marketing; branding; websites; campaigns; case studies; before/after work. Each item declares work performed, media rights, attribution and whether it is client work or a labelled concept. Case studies distinguish observed results from objectives and confounding factors.

**Resource taxonomy:** Writing; publishing guides; KDP; IngramSpark; Lulu; formatting; cover design; editing/proofreading; audiobooks; book marketing; social marketing; branding; launches; industry news; publishing updates; author interviews; FAQs. Maintain author/byline, reviewer where applicable, meaningful dates, citations for platform requirements and scheduled review. Tutorials must not instruct authors to share account passwords with staff.

## 9. Pricing, trust, contact and policy content

Pricing must support writing, ghostwriting, editing, proofreading, covers, formatting, KDP, IngramSpark, Lulu, audiobooks, marketing, social media, trailers, UGC, AI video and custom packages. Offer a Request a Custom Quote path. Store actual inclusions, scope limits, approved currency/price, revision terms and taxes/third-party-cost treatment. Until approved, show “Request a tailored quote” with genuine inclusions; keep blank numeric prices and experimental packages unpublished.

How It Works must cover: choose service; submit details; consultation; assessment; quotation; confirmation; commencement; progress updates; client review; revisions; final approval; delivery; after-service support. Specify support scope in the agreement rather than promising indefinite service.

Testimonials cover publishing, marketing, design and audiobook reviews, feedback, author success stories and before/after results. Submit-a-testimonial is moderated; publishing permission is a separate explicit choice.

FAQs cover company, writing, editing, design, formatting, KDP, IngramSpark, Lulu, audiobooks, marketing, videos, pricing, payment, delivery and revisions. Questions can exist without unsupported operational answers; unresolved policy answers stay draft.

Contact supports general enquiries, service requests, consultation, quotation and customer support. Show only verified business email, phone, WhatsApp, office address, hours/timezone and social links. Do not borrow details from another brand. No promise of an immediate response unless operationally agreed.

Create Privacy, Terms and Conditions, Cookie, Refund, Cancellation, Copyright, Intellectual Property, Service Agreement and Disclaimer pages. Draft using actual business practices and mark legal review status in admin. Owner-approved policies are required for public launch; this plan is not legal advice or a final contract.

Footer: approved logo/wordmark, concise description, navigation, services, authors/books, portfolio, resources, contact/email/WhatsApp, socials, newsletter, all policy links and copyright notice.

## 10. Conversion and enquiry experience

An enquiry must work without account creation or a manuscript upload. The primary form uses two or three short steps:

1. Project: service(s), author stage, genre, format, short brief. Conditional fields such as word count, illustration count, target publishing platform or campaign scope.
2. Timing and context: desired timeframe, optional budget band/currency, optional existing book/site link, optional sample upload via secure intake. Provide “I need guidance” and “Not sure yet”.
3. Contact and review: name, email, optional contact method/timezone, privacy acknowledgement, optional marketing consent, summary and submit.

Request only necessary data; keep phone and budget optional unless the service genuinely requires them. Provide validation beside fields and an error summary. Preserve progress within the active form without storing manuscripts or contact details in public analytics/browser storage. Use safe recovery after network failures.

Success copy: **“Your enquiry has been received.”** Show a reference, next steps and a truthful notification status. A form success means the enquiry is persisted; email failures must not discard it. A confirmation email contains a summary, safe reference and next steps, never confidential attachments or private download URLs.

Do not use fabricated scarcity, intrusive exit popups, forced registration, guaranteed sales or fabricated social proof. Newsletter has separate consent, confirmation, preferences and unsubscribe. A lead magnet is optional only when the actual resource is available and approved.

## 11. Private product areas

### Client area

Registration, verified sign-in, recovery and invited-project linking. Dashboard shows only their projects: submit new projects; progress/timeline; uploaded manuscripts, covers/materials; deliverable versions; review, approve and request revisions; project-manager communication; invoices/payment records; secure downloads; support requests. Distinguish “client feedback requested” from “approved”; revisions create a new version. Do not send manuscript attachments by routine email.

### Staff/team area

Invitation-controlled staff access; profiles; assigned author leads; enquiries; client information only when assigned/authorized; project assignments and progress; internal communication; referral records; follow-up tasks; portfolio upload; author-feature submissions; team performance reports within role scope. Internal notes cannot be seen by clients or scouts.

### Author scouting and referral portal

Scout registration application, approved login and dashboard. Submit author name/contact/email, social profiles/site, book titles/genres, publishing status, requirements/interested services, referral source and scout identity. Track own eligible lead history, follow-ups, success records and performance. Provide unique revocable referral codes/links. Do not include mass scraping or unsolicited bulk sending.

Preserve source lead statuses: New Lead; Contacted; Interested; Consultation Scheduled; Quotation Sent; Project Confirmed; Converted to Client; Not Interested; Follow-Up Required. Store follow-up tasks separately while retaining this requested status for compatibility and reporting.

### Administration

Manage public pages/content, services/categories, accounts/roles, authors/books, feature approvals, monthly selections, portfolio, blog, testimonials, pricing, enquiries/referrals/projects, assets, reports, user activity, security and site settings. Include revision history, preview, publication checks and an audit trail. Admin content editing must not require code deployment for routine updates.

## 12. SEO and discovery vision

Make substantive public pages crawlable, understandable, fast and useful. Organize service pages around distinct author needs, supported by original guides, permission-backed work and connected authors/books. Search eligibility and quality are implementation requirements; rankings, indexing, AI citations and specific traffic levels are outcomes that cannot be guaranteed.

Plan for Google and Bing, general web search, image/video discovery, social previews and AI-assisted discovery through sound accessible content and verified information. No special file or schema guarantees AI visibility. Keep public content consistent for visitors and crawlers. Private data is never an SEO asset.

Editorial priorities: establish the main service pages; publish genuine samples and focused useful guides; connect each guide to relevant service and portfolio pages; monitor real search queries and conversion quality; improve existing content before expanding. Validate query opportunities with actual data; the seed ideas in the build plan are hypotheses, not keyword-volume research.

## 13. Release scope and dependencies

| Release | Scope | Exit condition |
| --- | --- | --- |
| Foundation | Design system, schema, authorization, CMS foundation, SEO primitives | Architecture and permission tests pass |
| Public agency launch | Home/About/all service families/portfolio/pricing/process/FAQ/contact/policies, real enquiry and notifications | All public paths work; approved facts/policies; technical SEO verified |
| Author discovery | Authors/books, applications, moderation, monthly collections, blog/resources | Approval/rights and search/indexing checks pass |
| Team operations | Staff/scout access, leads, referral attribution, assignment, follow-ups, reports | Cross-role isolation and attribution verified |
| Client delivery | Client accounts, files, messages, milestones, versioned reviews, invoices/payment records/support | End-to-end delivery and unauthorized-access checks pass |
| Hardening/growth | Performance, recovery, SEO monitoring, evidence-led editorial operation | Complete scope register verified and handover delivered |

Missing business facts are configurable content dependencies, not a reason to stop reversible implementation. Hide unverified claims and label integrations honestly in previews. Required owner inputs before production: chosen domain and brand clearance decision; legal/contact details; service capability and staffing; approved price/revision/support/payment policies; approved rights-backed work/testimonials; policy approval; deployment/email/storage access; retention and attribution settings; editorial owners.

## 14. Definition of product completion

The product is complete when the complete source requirement register maps to implemented and verified behavior; every public conversion route produces a durable record; private data is isolated by role/project; all published content is truthful and approved; search-facing pages have functioning SEO metadata and discovery files; staff can operate the content and workflow; backups and a restore procedure are tested; responsive/accessibility and failure paths are verified; and the owner has operating instructions and an honest list of any external dependencies.

A polished front end alone is not completion. Stubbed dashboards, local-only form submissions, fabricated success data and empty route placeholders do not satisfy this specification.
