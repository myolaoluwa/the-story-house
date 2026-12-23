# The Story House — Codex Technical Build Plan and Acceptance Criteria

Version 1.0 • 18 December 2026 • Full scope implementation contract.
Read PRODUCT_VISION.md and AGENTS.md first. REQUIREMENTS_TRACEABILITY.csv preserves the complete source content, page references and module mapping. Deliver the whole backlog in phases. Do not quietly reduce this to a brochure website.

## 1. Implementation starting point

Inspect the repository, existing instructions, package manager, migrations, hosting and integrations before editing. If this is an existing production project, keep its sound architecture and data; propose changes only when needed. Create an implementation checklist and record deviations. Preserve unrelated user work and secrets. Use a task branch/checkpoints where Git exists; do not overwrite or invent repository history.

For a greenfield project, default to TypeScript, Next.js App Router with server-rendered/static public pages, a token-based CSS/Tailwind design system, Supabase PostgreSQL/Auth/Storage, SQL migrations, server-side schema validation, Playwright for critical flows and a unit/integration runner appropriate to the repository. Use server components for content and small client components for interactivity. Pin compatible maintained package versions after checking official documentation; do not blindly copy dated API examples. This is an architecture choice, not a claim that a specific version is installed.

Use an internal, role-protected structured CMS built on the same database unless an existing CMS already meets the requirements. Keep page templates constrained and accessible rather than allowing arbitrary script/HTML insertion. Email provider is adapter-based: use the owner's existing compatible provider or configure Brevo/another established transactional provider. Jobs need durable database/outbox persistence and an actual scheduler/worker, not in-memory timers.

Proposed deployment: a managed Next.js-compatible host plus Supabase and a separately configured job runner where needed. Document scheduling limits, storage limits, email cost, observability and backup features of the selected plans. Do not assume free tiers include production recovery or large video transcoding.

### Configuration

Separate local, preview/staging and production databases, storage and sender configuration. Maintain a redacted `.env.example`, typed environment validation and setup instructions. Configuration names may include `NEXT_PUBLIC_SITE_URL`, Supabase public URL/publishable key, server-only service credentials, mail provider credentials, sender/reply-to, scheduler credential, upload scanner endpoint, error monitoring DSN and optional analytics/verification IDs. Do not invent live values.

Only public configuration may use a client-exposed prefix. Privileged credentials remain server-side. Validate production origin and known callback URLs. Production publishing must fail clearly if the canonical origin is missing or a preview/example domain. Preview deployment remains possible with noindex and controlled fake data. Domain verification, DNS changes and real credentials are external setup steps; report them precisely if unavailable.

## 2. Suggested repository structure

```text
app/
  (public)/                 public layouts and all canonical pages
  (auth)/                   sign-in, registration, verification and recovery
  (portal)/                 client, staff, scout and admin routes
  api/                      validated public intake, scoped private APIs, webhooks/jobs
components/                 shared UI, public templates, forms and portal components
lib/
  auth/ permissions/ db/ storage/ validation/
  services/ content/ seo/ analytics/ email/ jobs/
supabase/migrations/        schema, constraints, indexes and RLS policies
content/                    approved seed copy, labelled development fixtures
scripts/                    source coverage, SEO crawl and health checks
 tests/                     unit, integration, RLS, browser and accessibility tests
 docs/                      setup, architecture decisions, operations, test evidence
```

Adapt names to the actual repository. Keep source documents and planning files in project documentation. No requirement depends on this exact folder spelling.

## 3. Data model and integrity

Use UUID primary keys, UTC timestamps and explicit ownership. Display dates with a configurable business timezone; do not infer the agency timezone from the developer's machine. Use foreign keys, checks, unique constraints, indexed joins, transactions and role-scoped queries. Separate public publishing data from private intake/client data. Avoid a single unrestricted JSON blob as the application database.

| Entities | Required fields and relationships |
| --- | --- |
| `site_settings`, `navigation_items`, `policy_documents` | Approved brand/contact/social fields, operational flags, canonical origin, menu/footer links; versioned policy body, effective date, owner approval |
| `profiles`, `role_memberships`, `staff_profiles`, `scout_applications` | Auth user ID, account status, roles, staff/scout approval, invitation history; self-registration can never grant privilege |
| `service_categories`, `services`, `service_offerings` | Stable IDs/slugs, full A–L catalogue, availability, audience, deliverables, exclusions, required inputs, process, related content, SEO fields |
| `packages`, `package_services` | Package family, scope, numeric price nullable, currency, price basis, inclusion/exclusion, revisions, third-party costs, approved/public flags |
| `pages`, `content_versions`, `publication_events` | Structured blocks, revision snapshots, author/reviewer, status, preview and publishing history |
| `authors`, `books`, `book_authors`, `retailer_links` | Approved public author/book information, multiple author support, genres/formats, publication status/date, retailer destination, ownership and rights references |
| `taxonomies`, `content_taxonomies`, `featured_slots` | Genres, formats, reader categories, resource topics; featured target, slot type, start/end time and editorial evidence |
| `submissions`, `submission_assets`, `submission_reviews` | Private applicant contact, author/book payload, accuracy confirmation, consent, moderation state, reviewer and revision trail |
| `portfolio_items`, `case_studies`, `testimonials` | Work category, media, service relationships, actual scope, measured outcome/evidence where present, permission status and public flag |
| `posts`, `post_sources` | Article type/topic, body, byline/reviewer, citation links, publication/review/update dates, related services/portfolio and SEO fields |
| `media_assets`, `rights_records` | Storage key, media type/size, owner/project, scan status, visibility, alt/caption, consent/licence scope, provenance, expiry/revocation |
| `enquiries`, `enquiry_services`, `enquiry_events` | Reference, author stage, brief, contact, conditional scope fields, assignment/status, consent, source page, deduplication/idempotency key |
| `leads`, `lead_contacts`, `lead_books`, `lead_status_events` | Scout-supplied author/contact/book/service information, source/provenance, duplicate-review result, current status and transition history |
| `referral_codes`, `referral_touches`, `lead_attributions` | Revocable code, verified owner, eligible touch, configured window/model, assigned attribution, adjustment reason |
| `follow_up_tasks`, `consultations`, `quotes`, `quote_items`, `quote_versions` | Due date/assignee, consultation time/status, scoped proposal, currency, items, version, expiry, accepted/rejected timestamps and actor |
| `clients`, `client_memberships`, `projects`, `project_memberships` | Client identity separate from public author profile; project scope snapshot, PM, accepted quote, status, access grants |
| `milestones`, `deliverables`, `deliverable_versions`, `approvals`, `revision_requests` | Ordered stages, immutable uploaded versions, client decisions tied to exact version and acceptance/revision history |
| `messages`, `message_attachments`, `internal_notes` | Project conversation and attachment access; internal notes are separate from client-visible messages |
| `invoices`, `invoice_items`, `payment_records`, `support_tickets` | Invoice number/currency/status, agreed charge items, manual verified or provider-confirmed payments/refunds, support scope and assignment |
| `newsletter_subscriptions`, `consent_events`, `suppression_entries` | Address confirmation, purpose/policy version, opt-in/out timestamps, unsubscribe token handling and suppression |
| `notification_outbox`, `job_runs`, `webhook_receipts` | Durable retry schedule, attempt counts, idempotency, delivery status, provider event reference and failure reason |
| `audit_events`, `redirects`, `seo_checks`, `analytics_events` | Actor/action/resource/time with redacted metadata; old/new paths; crawl findings; minimal non-sensitive event payload |

Separate `content_status` (draft/review/approved/published/archived) from `visibility` and scan approval. A published row alone must not expose an asset without rights and access checks. Unique slugs per entity, unique provider event IDs and invoice numbering constraints. Public records expose approved fields through controlled views/queries, not private source records.

Store monetary values in integer minor units with currency metadata and explicit currency precision; never aggregate different currencies as a single total. Approval of a quote snapshots scope, price and terms so later CMS edits do not rewrite a signed agreement. Avoid storing card details. Record payment verification separately from a client-uploaded receipt.

## 4. Authorization contract

Use server-side authorization plus database RLS/storage policies. UI hiding, guessed URLs and browser role values are not access controls. Public clients must never use a service credential. Any privileged worker bypassing RLS must explicitly scope and authorize its operation.

| Role | Read/write scope | Explicit exclusions |
| --- | --- | --- |
| Visitor | Published approved content; create rate-limited enquiries and submissions | No private lead/client records; no direct database anonymous bulk writes |
| Client | Own client membership/projects, client-visible messages, invoices and approved upload/download actions | Other clients, internal notes, scouts, private drafts |
| Scout | Own approved profile, referral codes, eligible submitted leads/status summaries and follow-ups | Other scouts' contacts, confidential project assets, invoices, broad client lists |
| Staff | Assigned leads/projects and authorized production tasks; submit portfolio/features for review | Role changes, unrelated records, unrestricted publication or site settings |
| Project manager/team leader | Assigned team scope, lead assignment, projects, quotations and reports | Global security/roles unless separately granted |
| Content editor | Public content drafts, approved media and content workflow | Manuscripts, contact database, invoices and confidential lead notes |
| Administrator | Configured operations/content/user management, reporting and approvals | Secrets in the browser; unlogged privilege changes |
| Superadministrator | Controlled admin provisioning and recovery if required | Self-granted privilege from a public sign-up |

Default to least privilege; staff/scouts are invited or approved after application. Clients self-register with email verification and gain no project access until a verified membership/invitation is linked. Use MFA for privileged accounts where supported. Audit role grants, assignment changes, publication, exports, payments and access to sensitive files. Revocation takes effect across database, storage, jobs and sessions.

## 5. Routes, publishing and compatibility

Use the complete public route table in PRODUCT_VISION.md. Required service routes from the source:

`/services/book-writing`, `/services/ghostwriting`, `/services/editing-proofreading`, `/services/book-cover-design`, `/services/graphic-design`, `/services/book-formatting`, `/services/amazon-kdp`, `/services/ingramspark`, `/services/lulu`, `/services/audiobook-production`, `/services/book-marketing`, `/services/social-media-marketing`, `/services/book-trailers`, `/services/ugc-video`, `/services/ai-video`, `/services/author-branding`.

Add `/services/author-websites` and `/services/author-support` for the requested distinct offerings. Add other distinct routes only when substantive content justifies them. The catalogue includes all subservices even if a subservice is presented within a broader page. Closely related pages must explain genuinely different deliverables rather than repeat the same copy.

All nine policies have routes: `/privacy-policy`, `/terms-and-conditions`, `/cookie-policy`, `/refund-policy`, `/cancellation-policy`, `/copyright-policy`, `/intellectual-property-policy`, `/service-agreement`, `/disclaimer`.

Private canonical routes: `/client/dashboard`, `/client/projects/[id]`, `/client/invoices`, `/client/support`; `/staff/dashboard` with scoped leads/projects/follow-ups/reports; `/scout/dashboard` with submissions/referrals/history; `/admin` with the complete management modules. Shared sign-in can support `/login?area=client|staff|scout|admin` and verified internal return paths.

Preserve the source paths using permanent redirects when safe: `/client-login` → client sign-in; `/client-dashboard` → `/client/dashboard`; `/staff-login` → staff sign-in; `/staff-dashboard` → `/staff/dashboard`; `/referral-portal` → scout sign-in/dashboard according to session; `/admin-login` → admin sign-in; `/admin-dashboard` → `/admin`. Role-specific sign-in does not grant that role. Validate redirect parameters against internal allowlists to prevent open redirects. Authenticated pages always enforce authorization on arrival.

Missing content returns a real 404, permanently removed material a 410 where appropriate, and changed slugs a single-hop 301/308 to the relevant replacement. Never redirect all removed pages to Home. Schedule publishing and monthly features using stored UTC windows and the configured display timezone. Clear/revalidate the correct caches after publishing, editing, unpublishing or rights withdrawal.

## 6. Public experience implementation

### Content management

Build authenticated CRUD and revision history for every content entity: public pages, services/categories/offerings, packages, authors/books/retailers, collections, portfolio, posts, testimonials, policies, navigation/footer and media. Include preview, draft/review/publish, scheduled publication, approval checklists, slug uniqueness, redirects on slug changes, featured dates, related records and alt-text fields. Sanitize structured rich text. Only allow safe protocols for public links; never evaluate script from CMS content.

Publishing gates: approved capability/claims, required copy/metadata, rights for public media, valid relationships and links, appropriate review. Unknown claims are marked private `needs_owner_input`; do not ship placeholder brackets, fake statistics, demo contacts or empty sections into production. Consent withdrawal unpublishes/replaces the affected asset/content and invalidates caches.

### Forms and durable intake

Provide separate form intents for general enquiry, quotation, consultation, author/book feature application, testimonial, newsletter and support. General/service/quote requests may share a validated endpoint and UI components, but preserve intent and conditional fields.

Public intake flow: validate shape/size → apply rate limit and accessible anti-spam → create record + outbox entry transactionally → return a reference → worker sends acknowledgement and scoped staff notification. A duplicate browser retry with the same idempotency key returns the existing result. Do not identify two genuinely different projects as duplicates merely because their email matches.

A session-bound upload token ties optional files to the intake/submitter. Finish the intake even if the author chooses to skip upload. Never create anonymous public buckets. Avoid logging raw form bodies or manuscript names/content. Notification failures are visible to authorized staff and retried; the author does not need to resubmit a received enquiry.

### Author/book submissions

State machine: submitted → under_review → changes_requested or approved/rejected → published (separate editorial act) → archived. Preserve reviewer decisions and applicant corrections. Convert approved submissions into explicit public author/book records; do not publish the private submission row wholesale. Validate authorship relationships, cover/photo rights and link protocols. Send safe status notifications. Sponsored placements have disclosure and separate eligibility rules.

### Search/media

Use database full-text search with indexed public fields, paginated queries and controlled taxonomies for books/authors/resources/portfolio. Search/filter results never include drafts, private contacts or quarantined assets. Preserve usable URL states and keyboard interactions. Add empty-state suggestions without claiming nonexistent books. Keep faceted URLs out of the sitemap; indexing rules are defined below.

Images use responsive sources, fixed dimensions/aspect ratios and modern encodings. Audio/video samples have explicit play controls, captions/transcripts where applicable, posters and lightweight loading. Long video transcoding is a background/provider job, not a request-time task.

## 7. Lead, referral and team workflows

### Lead status and assignment

Implement the nine exact source labels. Suggested main path: New Lead → Contacted → Interested → Consultation Scheduled → Quotation Sent → Project Confirmed → Converted to Client. Permit Not Interested and Follow-Up Required with reasons. Movement is not forced to be linear: an inbound author can request a quote directly; reopening requires an audited reason. Every change stores actor/time, previous/new state and notes. Project Confirmed indicates agreement; Converted to Client links the actual client/project. Do not create duplicate clients/projects on a repeated action.

Create scoped list/detail/search views; assignee and due-date filters; author enquiry/contact/book/service records; notes; consultation records; follow-up queue; referral history; successful referral records; staff/scout reports and controlled export. Manual author contact email/social/website provenance is required. Respect opt-outs and suppression entries. Follow-up reminders notify staff; this plan does not authorize automatic unsolicited outreach or bulk email campaigns.

Team leader assignment supports reassignment, absence cover and audited overrides. Internal communication uses internal notes plus authorized staff threads; client messages are separate. Export actions enforce column and row scopes and are audited.

### Referral attribution

Create unguessable, revocable referral codes mapped to approved scout accounts. Validate codes server-side. Never let a form-provided scout ID override verified attribution. Capture referral source page and minimal UTM data subject to consent/settings; do not put private author details in URLs or analytics.

Proposed configurable default: first eligible scout referral within a 30-day window, followed by an audited staff override for verified direct referrals. This is a product assumption requiring owner confirmation before production attribution is relied upon. Store model/window/version with each assignment. Distinguish technical last-touch analytics from referral ownership.

Where consent rules prevent cookie storage, support a visible referral code carried in the active enquiry without covert cross-site tracking. Define direct returning traffic, expired/revoked codes, multiple scout touches and manual author referrals. Deduplicate using normalized author/contact indicators and a review workflow; do not reveal another scout's author identity during duplicate checks. Reports distinguish submitted, duplicate, qualified, quoted and converted leads. No commission calculation is implied.

## 8. Client project and commercial workflow

1. Quote: PM creates itemized scope/deliverables, timeline assumptions, revision allowance, dependencies, currency, fees, payment schedule and terms version. Draft is not sent until approved.
2. Client accepts the exact quote version in an authenticated or suitably verified flow. Persist acceptance actor/time/version; do not imply a legally certified e-signature product.
3. Create/link client and project once, with staff assignment and milestones. Send membership invitation with an expiring, single-use access flow supported by the auth provider.
4. Client uploads materials to their project; team receives authorized notifications. List progress, tasks/milestones and next required action.
5. Staff upload versioned work, mark ready for review and send a safe notification. Client reviews the exact version, comments, requests revisions or approves. Approval is append-only; later work creates a new reviewable version.
6. Track revision allowance from the accepted agreement, with transparent scope-change requests. Do not silently bill extra revisions or fabricate availability.
7. Final approval transitions to delivery. Authorized final files remain available according to the agreed retention/support policy. Client can download, see invoices/payment records and open support tickets.
8. Follow-up asks for feedback and optional showcase/testimonial permission. A completed project never automatically becomes public portfolio content.

Invoices initially support administrative issue/export/download and manual payment verification with an evidence/audit field. Statuses include draft, issued, partially paid, paid, overdue, void and refunded as applicable. Compute balances from verified records and enforce currency consistency. A client's receipt upload is pending review, not payment confirmation. If online payments are added, use established hosted payment flows, signed webhooks, duplicate-event handling and provider reconciliation; a return-page redirect cannot mark an invoice paid. Never collect card data directly.

## 9. Files, privacy, security and resilience

### Upload/download contract

Private bucket paths are scoped to project/submission and random asset IDs. Proposed configurable intake limits: documents PDF/DOCX/TXT/EPUB up to 25 MiB; cover/image PNG/JPEG/WebP up to 15 MiB; authenticated audio/video samples up to 100 MiB when hosting/scanner supports them. Limits are product defaults, not provider guarantees. Reject scripts/executables and unapproved archives; check extension, detected content type, signature and size. Limit pages/processing resources where parsing is used. Do not trust browser MIME type.

Upload into quarantine; scan with a maintained malware-scanning service; only `clean` assets can be opened/downloaded by recipients or considered for publication. If the scanner is unavailable, retain pending quarantine and show status; never treat a timeout as safe. Sanitized thumbnails/previews must not execute document content. Download authorizes current membership on each request and returns a short-lived signed URL or streamed response with safe headers. Public showcase copies are separate rights-approved derivatives. Remove orphaned uploads by documented retention jobs. Test revoked access, expired links and cross-project object keys.

### Application controls

Use established auth/crypto libraries, secure sessions/cookies, safe recovery flows, server validation, CSRF protection appropriate to the framework, safe redirect/origin checks, scoped CORS and rate limiting. Sanitize content to prevent stored XSS; parameterize queries; protect against mass assignment, object access bypass and malicious remote media/URL fetching. Do not server-fetch arbitrary user-provided URLs; if link checks/previews are required, constrain protocols/destinations and block private/internal address access with established protections. Never store publishing-platform passwords. Use delegated access when explicitly approved.

Set security headers/CSP compatible with actual providers; HSTS after HTTPS configuration; safe content disposition and MIME handling; redact errors and logs. Monitor dependencies and secrets. Use established cryptographic implementations; no custom security primitives.

### Privacy and reliability

Marketing opt-in is separate from necessary service correspondence. Configure actual consent requirements and policy text with owner review for served markets. Suppress unsubscribed marketing addresses, handle signed unsubscribe flows and record policy versions. Define owner-approved retention periods per entity; build administrator-assisted export/deletion, legal/contract retention exceptions and audit retention without promising instant deletion from backups.

Transactional outbox: bounded exponential retry with jitter, attempt history, idempotent sends, dead-letter state and operator retry. Process email bounce/complaint/delivery webhooks with signature verification; distinguish provider acceptance, delivery and human response. Scheduler/worker endpoints require authentication and lock/lease jobs to prevent concurrent duplicate processing. Back up database and storage separately, encrypt with established provider mechanisms, restrict backup access and perform an actual staging restore exercise. Proposed recovery objectives (to approve/fund): maximum 24-hour data loss and restoration within one business day; do not claim them achieved without evidence.

## 10. SEO implementation — mandatory from the foundation

This is a search-ready architecture and operating plan, not a ranking guarantee. SEO includes public services, work, books/authors and resources. Do not index private dashboards, leads, files or drafts. Use official documentation listed in section 16 and verify provider APIs before implementation.

### A. Rendering, metadata and crawlability

- Return meaningful headings, copy, links and critical content in initial HTML through server rendering/static generation. JavaScript enhances, rather than supplies, the only copy. Avoid client-only marketing pages and user-agent-specific copy.
- Use a unique descriptive title, useful meta description, absolute canonical, language, Open Graph/Twitter preview and share image per substantive public page. Title length and description length are editorial previews, not rigid Google requirements. Do not implement meta keywords as an SEO feature.
- Set the real canonical origin centrally. Normalize HTTPS/host/trailing-slash policy with single-hop redirects; strip attribution/tracking parameters from canonicals while retaining safe operational attribution. Use real 404/410 responses. Author pages must not return a soft-404 empty template.
- Generate sitemap index/files from the same approved public query as the site; include only canonical, public, indexable 200 URLs. Use truthful content-change `lastmod`, not a fresh timestamp on each request. Split as needed within published sitemap limits; include public image/video references only where valid and helpful. Exclude private, pending, preview, search and filter URLs.
- Provide `/robots.txt` pointing to the production sitemap. Allow public CSS/JS/images needed to render. Auth protects private content; robots directives do not provide confidentiality. For crawlable pages intended to be excluded, provide `noindex` through metadata/headers and do not block the crawler from observing it.
- Login, registration, recovery, thank-you, internal search and non-curated faceted result pages use noindex. Equivalent tracking/sort URLs use a clean canonical. Curated taxonomy landings may self-canonicalize and index only with useful distinct content. Paginated indexable collections get unique page URLs, correct links and appropriate self-canonicals, rather than all canonicalizing to page 1.
- Preview/staging is access-controlled where possible and sends noindex headers. CI must assert production is indexable and previews are not. Do not expose authenticated cached pages through shared public caches; use appropriate private/no-store handling.

### B. Structured data and entities

Use validated JSON-LD that matches visible approved content: Organization (or a more specific type only if accurate), WebSite, BreadcrumbList, appropriate Article/BlogPosting, Person for consented author profiles, Book for public book records and VideoObject for real playable public videos where properties are available. Service schema is descriptive, not a promised Google rich result. Do not add offers/prices/ratings that are absent or unapproved. Prefer Organization over an invented physical LocalBusiness location. Add `sameAs` only for verified official profiles. Connect stable entity `@id` values and canonical URLs; do not imply ownership of third-party authors or books.

FAQ content is useful, but rich-result eligibility is restricted and must not be promised for an agency. Do not add self-serving aggregate review stars to manufacture search ratings. Validate structured data syntactically and use supported Google/Bing validation tools where applicable; a passing syntax test does not guarantee display.

### C. Search-led architecture and content production

Create an editable keyword/intent map with one principal destination per intent. These are seed hypotheses, not measured volume/difficulty claims:

| Intent cluster | Destination | Supporting content |
| --- | --- | --- |
| Book writing / ghostwriting help | Distinct writing and ghostwriting pages | Briefing, author voice, manuscript development |
| Book editing / proofreading | Editorial service page, subsections for levels | Which type of editing do I need? |
| Book cover / full-wrap design | Cover service page | Preparing a cover brief; print specification inputs |
| Ebook / paperback formatting | Formatting page | Formatting checklist; print vs ebook differences |
| KDP / IngramSpark / Lulu support | Separate substantive platform pages | Verified platform-specific preparation guides |
| Audiobook production | Audiobook page | Narration options, rights and production preparation |
| Book marketing / reader research | Marketing page | Reader positioning, launch planning, scope/measurement |
| Author website / branding | Author websites / branding pages | Website content checklist and author identity |
| Book trailers / UGC / AI video | Distinct scoped video pages | Brief, script, permitted assets and format choices |

For each page store intent, audience, differentiating value, related proof, review owner, metadata and conversion action. Avoid keyword stuffing or spinning similar text. Add descriptive internal links among service → relevant portfolio → guide → related services, and author ↔ books; no orphan published pages. Breadcrumbs and visible crawlable HTML links support navigation.

Seed a draft editorial calendar: editing levels; preparing an editing brief; ebook vs print formatting; assembling a cover brief; publishing-file preparation; ISBN questions to discuss with a provider; planning an audiobook; researching target readers; building an author website; organizing a launch; preparing a book-trailer brief; manuscript-to-delivery workflow. Publish only reviewed, accurate drafts with actual value and cited platform facts. News/posts need verified event dates, not invented reporting.

Programmatic publishing is **not** a license to produce thousands of thin pages. Structured templates for real books, authors, services and useful guides are allowed. Each indexable page needs genuine unique information, approved rights, intent differentiation, working links and a useful next step. No automatically generated city/service permutations, fake local offices, scraped biographies, fabricated reviews or auto-published AI text. Add a human editorial quality gate and audit stale/low-value content. Scheduled publication acts on approved content only. Future bulk content tools must preserve these gates.

### D. Search engines, AI discovery and off-site presence

Provide configurable verification support and setup documentation for Google Search Console and Bing Webmaster Tools. Submit the verified production sitemap after the actual domain is available and ownership is configured; record status honestly. Prepare a durable IndexNow adapter: host its ownership key file correctly, submit eligible changed/deleted production URLs on publish/update/unpublish, deduplicate events, retry bounded failures, and record submission receipts. Never submit previews/private files or claim IndexNow guarantees indexing. It is separate from Google's ordinary indexing workflow; do not misuse Google's restricted Indexing API for general service pages.

Other search engines can discover standard crawlable pages/sitemaps; do not promise coverage across all platforms. Provide official social profiles, consistent brand/entity facts and working share previews. YouTube/social distribution uses real approved assets and owned account access when configured; no fabricated social links or automated account posting is required by this plan. For AI-assisted search, use clear answers, evidence, bylines, meaningful entities and accessible text; `llms.txt` or special AI markup is not a required ranking mechanism. Search crawler and AI-training controls are separate owner decisions; do not enable or block all bots indiscriminately.

Only build geographic pages where the agency actually has useful location-specific information or service facts. Verify any local listing eligibility and address before using a business profile; do not claim offices in target countries.

### E. Performance, accessibility and media discovery

Field targets: LCP ≤ 2.5 seconds, INP ≤ 200 milliseconds, CLS ≤ 0.1 at the 75th percentile, separately for mobile and desktop when sufficient field data exists. Before launch use lab diagnostics and scripted performance tests as proxies; do not report a Lighthouse run as proof of field INP or ranking.

Set budgets for representative pages: optimized hero normally ≤250KB, small self-hosted font set, limited marketing-page client JavaScript, deferred nonessential embeds and reserved media dimensions. Measure against real content and revise budgets transparently. Preload only genuinely critical assets; lazy-load below-fold media; cache public assets/content safely. No huge background video blocking the hero CTA. Verify mobile keyboard, readable forms, captions/transcripts, alt text, contrast, focus and touch areas. Accessibility is an independent quality requirement, not a guarantee of ranking.

### F. Analytics, reporting and SEO acceptance

Capture minimal events: service_view, portfolio_view, quote_start, quote_step_complete, enquiry_received, consultation_requested, book/author_submission_received, retailer_outbound_click, newsletter_confirmed and approved CRM lifecycle events. A conversion fires from a successful persisted record, not merely a button click. Use a non-sensitive random reference for deduplication; never send names, email, manuscripts, messages or full form payloads to analytics. Apply required consent and respect provider/account settings.

Build reports by service, landing page, referral source, stage and date. Integrate Search Console/Bing data only with actual credentials; otherwise deliver setup/export instructions and an honest unconfigured state. Distinguish organic search clicks, sessions, qualified enquiries and confirmed projects; do not combine them as equivalent outcomes. Track crawl errors, broken links, missing metadata, accidental noindex, canonical/sitemap mismatches and content-review dates.

Acceptance: crawl all published canonical routes; inspect raw HTML; validate status/title/canonical/indexing rules; assert private routes/assets absent from sitemap; verify important pages are internally linked; test redirects and JS-disabled essential reading; validate JSON-LD/preview cards; inspect mobile performance; document search verification/submission receipts or missing access. Review search performance after launch on a business-owned cadence, using observed data rather than automatic page-volume targets.

## 11. Delivery phases, checkpoints and tests

At each phase: implement real behavior, run relevant checks, save a coherent Git checkpoint if available, update the scope register and report evidence. Do not request approval for routine reversible coding. Production launch, live messages/payments or public publication requires the authorization appropriate to the actual implementation session; this planning request alone does not publish a site.

### Phase 0 — Discovery and scope lock

Inventory repository and owner inputs; convert the source register into trackable tasks; record architecture choices, canonical route inventory, roles and unresolved content/integration facts. Deliver `docs/IMPLEMENTATION_STATUS.md`, `docs/DECISIONS.md`, `docs/OWNER_INPUTS.md` and `.env.example`. Inspect source PDFs if available; do not assume a reference filename makes its bytes available in Codex.

**Pass:** Every source requirement has a feature/module destination; no unexplained scope deletions; domain/contact/price facts marked accurately; current app/database risks documented.

### Phase 1 — Foundation and authorization

Build tokens/components/layout, database/migrations, auth, role approvals, RLS/storage rules, CMS scaffolding, content status/rights model, error handling and SEO primitives. Seed complete service families/offerings in draft mode; fixtures remain clearly labelled in development.

**Pass:** Clean migrations and repeatable development seed; verified login/recovery; visitor/client/scout/staff/editor/PM/admin authorization tests; server-only secrets absent from browser bundles; draft and private records inaccessible anonymously; preview noindex confirmed.

### Phase 2 — Public agency and durable conversion

Implement all public agency/service routes, portfolio, packages, process/FAQ/contact/policies/footer, quote/general/consultation forms, transactional intake/outbox, approved contact links and initial SEO. No real automatic outreach.

**Pass:** Mobile/desktop author journey completes; service ID and author stage retained; double-submit yields one enquiry; invalid/spam input handled; mail failure preserves enquiry and appears in staff queue; direct links/404/redirects work; content and policy dependencies reported; conversion event reflects a persisted record. A launch candidate can exist without claiming full platform completion.

### Phase 3 — Authors, books and resources

Implement directory/search/filters, book and author detail, retailers, feature applications/moderation, monthly slots, new/upcoming/recommended collections, approved bestsellers/success stories, testimonials submissions, resource categories/blog/bylines/citations, rights controls and CMS publishing workflows.

**Pass:** A pending application is invisible publicly; approval produces only approved public fields; rights withdrawal removes content/caches; time-windowed features start/end correctly; drafts never appear in search/sitemap; article and Book/Person metadata correct; unsupported bestseller claims cannot publish.

### Phase 4 — Team/scout operations

Implement invitation/application approval, staff/scout dashboards, source lead fields and nine statuses, assignment, referrals, attribution, duplicate review, follow-up queue, internal communication, staff uploads/submissions and scoped reports.

**Pass:** Scout A cannot view Scout B's contacts or reports; unapproved user cannot grant a role; revoked code cannot claim new leads; repeated intake/conversion is idempotent; lead status history retained; staff see assigned scope; duplicate review does not leak contacts; attribution tests cover multiple touches, expired code, direct return and override; exports respect scope.

### Phase 5 — Client project delivery

Implement client registration/invitations, project creation/submission, assignments/milestones, uploads/quarantine/scanning, versioned deliverables, comments, approvals/revisions, client communication, invoices/manual payment verification, completed downloads and support. Add online payment only if configured and explicitly included during implementation.

**Pass:** Client A cannot access B's project, invoice, message, guessed object key or signed-link issuance; staff revocation works; quarantined uploads stay unreadable; failed scan stays pending; revisions preserve prior versions; approval references an immutable exact version; received payment evidence remains unverified until authorized action; repeat acceptance creates one project; support remains private.

### Phase 6 — Production hardening and search readiness

Complete accessibility/manual responsive review, SEO crawl, performance diagnostics, security checks, notification retry/alerts, storage/database recovery test, retention/export/deletion routines and operating documentation. Run the end-to-end business journey from referral visit through quotation, project review and final download in staging with labelled test data.

**Pass:** Applicable critical tests pass; complete scope register has evidence; no known blocking access/data-loss defect; production configuration gates and approved public content verified; staging restore documented; canonical/robots/sitemap output correct; search setup receipts or external gaps stated; monitoring works. Missing external integration setup is not marked implemented/verified.

### Phase 7 — Editorial and conversion operation

Deliver an approved-content queue, review reminders, SEO/CRM report views and an evidence-led maintenance guide. Audit actual search opportunities, weak enquiry paths and stale content. Make changes based on useful content/observed friction; avoid repeated low-traffic A/B tests that cannot support conclusions. Newsletter campaigns/social posting need actual assets, consent and applicable session authorization.

**Pass:** Staff can publish an approved guide, see accurate enquiry/referral reports, identify failed jobs and maintain metadata without a code deployment. Remaining work is explicitly closed or listed with owner, reason and next step.

## 12. Test matrix and evidence requirements

| Area | Required meaningful verification |
| --- | --- |
| Unit/domain | Quote/invoice currency math, allowed status transitions, referral resolution, metadata/canonical builders, validation boundaries |
| Database/RLS/storage | Separate real test identities; reads and writes across clients/scouts/staff; anonymous/draft isolation; membership revocation; worker scoping |
| Integration | Transactional intake/outbox, idempotency, retry/dead-letter, consent/unsubscribe, submission approval, rights revocation/cache invalidation |
| Browser | Visitor service → enquiry; applicant submission → moderation; scout → assignment → quote; client invitation → review → revisions → final delivery; invoice/support |
| File safety | Oversize/type mismatch, expired token, guessed key, scanner unavailable/rejected/clean, unauthorized download and public derivative permission |
| SEO | Full canonical-route crawl, raw HTML, sitemap/robots/noindex, structured data, redirects/statuses, pagination, parameter handling, orphan links |
| Accessibility/responsive | Keyboard and screen-reader spot checks, automated accessibility checks with manual review, dialogs/errors, 320/390/768/1280/1440px with real media |
| Reliability | Email provider failure, repeated job/webhook, upload interruption, missing credentials, database/storage restore and observable alerts |

Run lint/typecheck/build plus the phase-relevant tests. Use real integration boundaries in tests; mocked Supabase UI tests do not prove RLS. No arbitrary test-count claims. Record command, environment, outcome and evidence path, and clearly mark not-run checks and why. Keep sensitive screenshots/logs private and sanitize exports. A failed test is not waived by saying “implementation complete”.

## 13. Complete source-to-module coverage

The CSV includes every nonempty source line, document/page/line references, proposed module and evidence fields. Rows include section headings as context; repeated headers are labelled reference-only. This is a lossless extraction register, not a claim that each line requires a separate URL or component. Codex must review each requirement in context, split compound rows when needed, link the final task/test and update verification status.

| Source section / proposal feature | Implementation home |
| --- | --- |
| 1 Home | Vision §5 and public home template |
| 2 About | Vision §5 and About/team/quality content |
| 3 Services A–K | Vision §6–7, complete service offerings and required route list |
| 4 Authors/Books showcase | Public directory/details, collections, applications, moderation |
| 5 Portfolio/projects | Portfolio media, cases, categories and permission controls |
| 6 Blog/resources | Resource taxonomy, articles, authorship, tutorials/news/review workflow |
| 7 Pricing/packages | All 16 requested package/custom-quote families, terms and CMS |
| 8 How It Works | Detailed consultation/quote/project/revision/delivery/aftercare workflow |
| 9 Contact | Intent-specific enquiries plus verified contact channels/hours/support |
| 10 Client dashboard | Registration, progress/files/review/revision/messages/invoices/payments/downloads/support |
| 11 Team dashboard | Profiles, leads/clients/assignments, internal comms, referrals/follow-ups/content submissions/reports |
| 12 Scout/referral portal | Application/login, complete lead fields, referral history/statuses/performance |
| 13 Admin | Full content/accounts/approvals/enquiries/projects/media/reports/settings/security management |
| 14 Testimonials/success | Approved reviews, stories/results and testimonial intake |
| 15 FAQs | Every requested category across FAQ/service content |
| 16 Policies | All nine policy pages and approval/version workflow |
| 17 Footer | Complete footer/navigation/newsletter/contact/policies |
| Source menus/URL proposal | Vision routes; build §5 routes/aliases, no silent broken links |
| Proposal secure submission | Quarantine/scanning, file limits, access policies |
| Proposal search/filter/mobile | Public search, responsive UI and accessibility |
| Proposal CMS and roles | Structured CMS, publishing workflow, RLS permissions |
| Proposal notifications/analytics | Durable outbox, minimal events, scoped reports |
| Proposal unique referral links | Revocable codes, tested attribution and owner-configurable policy |
| Proposal team leader assignment | PM/team scope and audited reassignment |
| Proposal author journey/phases | Complete phased plan retaining every later feature |
| Proposal marketing/rights safeguards | Truthful copy, no guarantees, publication permissions, confirmed terms |
| Proposal sponsored placements | Explicit labels, review and proper outbound link treatment |

## 14. Production readiness and handover

Deliver repository code/migrations/seeds, configuration template, reusable content system, role matrix, complete route inventory, implementation status, SEO audit, test evidence, setup/operations instructions, backup/restore runbook, notification failure guide and remaining-dependency list. Explain CMS editing, feature moderation, lead/referral assignment, client review, invoices/payment verification, privacy requests and content rights withdrawal.

Public release gate: correct production origin/HTTPS; verified sender/reply-to and appropriate DNS authentication; owner-approved business facts/capability/pricing/policies; real approved portfolio/media; staff approvals/roles; working scanner/storage; authorized jobs/monitoring; backup recovery; no demo/test content; public indexing correct and private data protected. An unconfigured payment provider does not block manual invoice records, but no active Pay button may falsely imply checkout works. An unconfigured scanner must block file release, not plain enquiries.

Provide a concrete reviewable staging result before asking about deployment where that authorization is missing. Do not buy a domain, change DNS, post on social, send real campaigns, charge a client or publish the production site merely because this specification describes those operations.

## 15. Final completion report format for Codex

Report: implemented capabilities by phase; verified routes/flows; commands and check results; scope-register coverage with evidence; migrations and operational setup; performance/SEO findings; remaining owner inputs or third-party blockers; material limitations and safe next steps. Distinguish implemented, verified, externally configured and publicly launched. These are different states.

## 16. Official references and rationale

Consulted 18 December 2026. Recheck current details when implementing. These references inform the technical recommendations; the source PDFs define the requested business scope.

- Google Search developer guidance: https://developers.google.com/search/docs/fundamentals/get-started-developers — crawlable content and search implementation foundations.
- Google sitemap guidance: https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview — sitemaps help discovery and do not guarantee indexing.
- Google canonical guidance: https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls — consistent canonical selection signals.
- Google noindex guidance: https://developers.google.com/search/docs/crawling-indexing/block-indexing — noindex must be observable; robots.txt is not an access-control system.
- Google spam policies: https://developers.google.com/search/docs/essentials/spam-policies — avoid doorway, scaled low-value and manipulative content.
- Google generative search guidance: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide — established SEO and useful content remain the foundation; no special AI ranking guarantee.
- Bing IndexNow setup: https://www.bing.com/indexnow/getstarted — host verification key and notify participating engines of changed URLs.
- Bing Webmaster Guidelines: https://www.bing.com/webmasters/help/bing-webmaster-guidelines-30fba23a — confirm current Bing requirements before production setup.
- Web Vitals: https://web.dev/articles/vitals — LCP, INP, CLS field thresholds and percentile measurement.

The architecture, content drafts, suggested referral defaults and phased delivery choices are project recommendations derived from the requirements; they are not externally verified claims about this agency's existing capabilities.
