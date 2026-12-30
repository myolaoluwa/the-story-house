# Implementation status

Updated: 2026-12-19

## Phase 0 — Discovery and scope lock

Status: implemented and verified for this greenfield workspace.

- Read `AGENTS.md`, `PRODUCT_VISION.md`, `BUILD_PLAN (3).md` and `REQUIREMENTS_TRACEABILITY.csv`.
- Confirmed there was no existing application, package manager, migration, test or deployment configuration.
- Created owner-input register, architecture decisions and this status file.
- Mapped the source register to public content, forms/intake, auth/roles, operations, files, client delivery, SEO and handover modules.

## Phase 1 — Foundation and authorization

Status: implemented baseline; integration verification blocked on Supabase credentials.

- Added Next.js/TypeScript foundation, design tokens, responsive layout, route metadata, robots and sitemap.
- Added SQL foundation migration with UUIDs, status constraints, idempotency, outbox, media scan state and initial RLS policies.
- Added complete service-family catalogue in draft-safe code content.
- Added private portal route shells that do not expose records.

Evidence: `supabase/migrations/0001_foundation.sql`, `lib/content.ts`, `app/layout.tsx`.

## Phase 2 — Public agency and durable conversion

Status: implemented local staging slice; production email/Supabase verification pending.

- Added home, about, services, service detail, portfolio, pricing, process, FAQ, contact, quote and policy routes.
- Added server-side validated quote endpoint with honeypot handling, idempotency and persisted local staging records plus queued notification state.
- Added honest empty/private states for unavailable proof, contact details and policies.

## Later phases

Status: earlier historical checkpoints superseded below.

- Phase 3: editorial submissions, moderation, publication and rights controls implemented locally; live Supabase and provider verification remain open.
- Phase 4: staff/scout applications, leads, attribution, follow-ups and scoped reports implemented locally; live provider/identity verification remains open.
- Phase 5: client project delivery, quarantine, revisions, invoices and support are implemented locally; live Auth/Storage/scanner verification remains open.
- Phase 6: local production hardening, browser smoke, security headers and route inventory are complete; live RLS/storage, restore, crawl, performance and accessibility verification remain open.
- Phase 7: no operational CMS/reporting queue yet.

## Verification run log

Verification evidence from this checkpoint:

- `npm install`: completed; registry reported 4 audit vulnerabilities after the Next.js upgrade. Review with `npm audit` before production.
- `npm run typecheck`: passed.
- `npm test`: passed (2 domain tests).
- `npm run build`: passed; 53 routes generated.
- `npm run lint`: passed with ESLint 0 findings.
- API smoke: passed idempotency check; record removed after the test.

Dependency audit: `npm audit --omit=dev --audit-level=high` reports 0 production vulnerabilities after the Zod upgrade; development/transitive audit output still reports 3 vulnerabilities and requires a later dependency review.

Detailed source grouping and evidence: `docs/SOURCE_COVERAGE.md`.

External blockers: no Supabase, mail, scanner, canonical domain, approved contact details, legal review, rights-backed media or production deployment credentials are present.

## Phase 3 checkpoint — partial
STRUCT-0201–0231, 0250–0267 and 0399–0408 map to the discovery pages, private submissions, editorial review, release controls and discovery tests. The earlier empty routes did not establish these capabilities. See PHASE_3.md for the setup, evidence and remaining work.

The new migrations, Supabase editorial session, review interface, intake actions, search and detail routes supersede the Phase 3 empty states above. The register contains 53 partial, 610 planned and 21 reference rows. The local quote endpoint remains JSON-backed and does not send mail.

npm run lint, npm run typecheck, npm test (three tests), npm run build and npm audit --omit=dev passed locally. Embedded PostgreSQL exercised the editorial workflow and RLS with simulated auth identities. Edge checked five widths, noindex, unavailable intake, missing details, admin redirect and quote retry. Live Supabase Auth, storage and provider verification remain open.

## Landing page review · 19 December 2026

Rebuilt the home page and shared header and footer. The book-and-house mark is a proposed identity. See LANDING_ART.md for illustration provenance. No client media, testimonials, brand clearance or operational approvals were inferred.

Lint, unit and embedded PostgreSQL tests, production build and a separate post-build typecheck passed. An overlapping typecheck encountered transient missing .next/dev types during the build. Run the two commands consecutively.

Edge on the local production build passed node tests/landing.mjs 3197 at 320, 390, 768, 1024, 1280 and 1440 pixels, including Escape dismissal, services disclosure and manuscript stage plus editing preselection. node tests/preview.mjs also passed. No full accessibility audit, live submission or deployment was performed. Earlier phase limitations remain.

## Landing page and enquiry refinement

Replaced stock stage icons with original SVG illustrations and unified navigation controls. The portfolio and home page share a fictional line-edit demonstration. No client work or endorsement is implied. The home page now embeds the same quote form as /request-a-quote. Choosing “I’m not sure yet” routes the brief to author support.

npm run lint, npm run typecheck, npm test and npm run build passed. On the production build at port 3197 both node tests/landing.mjs 3197 and node tests/preview.mjs passed. Edge verified the six landing widths, keyboard comparison, guidance selection, failed-request text preservation, menu dismissal and service preselection. No live email was sent. Local JSON persistence, missing approved portfolio records and unmeasured conversion remain limitations.

## Phase 4 — implemented locally, partial verification

STRUCT-0330–0344 and PROP-0112–0120 cover staff access, assignment, internal notes, follow-ups and reporting. STRUCT-0345–0374 cover scout approval, lead intake, referral codes, attribution and status history. Extend enquiries as the lead record and separate scout-visible summaries from private operations. Verify the new migration with distinct identities before marking any coverage.

Added migrations 0004–0006, verified-session role checks, applications, team approvals, scoped lead and scout views, referral choices, durable intake and reminder jobs, history, follow-ups, suppression, reporting and audited summary exports. See PHASE_4.md. This supersedes the earlier JSON-only and dashboard shell notes.

Passed npm run build, npm run typecheck, npm run lint and npm test (four tests). tests/operations.test.ts exercised seven identities using embedded PostgreSQL and a simulated auth schema. A malformed code initially returned 200. Corrected UUID validation and reran node tests/team.mjs on port 3197 successfully. Signed-out redirects, invalid code 404, one-time referral without cookie, missing database rejection and export origin checks passed. node tests/landing.mjs 3197 and node tests/preview.mjs passed on the rebuilt preview.

No signed-in browser session against Supabase, mail worker, uploads or production release was verified. No invitation or outreach was sent. The register now contains 105 partial, 558 planned and 21 reference-only rows.

## Phase 5 — in progress

STRUCT-0312–0318 and 0336–0338 map to managed client access, quote acceptance, team assignment and milestones. STRUCT-0319–0325 and 0328 cover quarantine, versions, review, messaging and delivery. STRUCT-0326–0327 and 0329 map to invoice and support controls. Test the database with two clients and separate staff identities. Keep provider verification separate.

## Phase 5 — implemented locally, provider and live-RLS verification partial

STRUCT-0312–0338 map to client access, quote acceptance, projects, assignments, milestones, private files, versioned reviews, correspondence, invoices, manual payment verification and support. The Phase 5 implementation now includes client project and invoice pages, private support, project detail, upload quarantine, clean-scan downloads, delivery decisions and server actions for project, billing and review operations.

Evidence:
- `app/client/projects/[id]/page.tsx`
- `app/client/invoices/page.tsx`
- `app/client/support/page.tsx`
- `app/client/delivery.css`
- `app/api/projects/[id]/files/route.ts`
- `app/api/files/[id]/route.ts`
- `supabase/migrations/0007_agreements.sql`
- `supabase/migrations/0008_delivery.sql`
- `supabase/migrations/0009_billing.sql`
- `tests/delivery.test.ts`

Fresh verification:
- `npm run lint` passed.
- `npm run typecheck` passed.
- `npm test` passed with 4 test files and 5 tests.
- `npm run build` passed and generated 60 routes, including `/client/dashboard`, `/client/projects/[id]`, `/client/invoices` and `/client/support`.

Verification boundary: embedded PostgreSQL exercises private role, file, revision and payment behavior, but live Supabase Auth, Storage, a real scanner, real storage objects and separate production identities are not configured. No online Pay action is enabled; payment and refund records remain manually verified and are not treated as payment by the database. Live upload/download, invoice display and staff/client authorization require Supabase credentials and scanner setup.

## Phase 5 review close

The Phase 5 acceptance review found and closed local implementation gaps:
- Added project-detail milestones, clean deliverable sharing, staff assignment controls and support resolution.
- Added issued-invoice and support routes.
- Tightened `quote_items` and `payments` RLS to require project, client or authorised role scope.
- Added a private 404 state and production security headers.
- Added service and policy routes to the indexing sitemap when indexing is explicitly enabled.

Phase 5 is locally complete and remains production-partially-unverified because live Auth, Storage and scanner identities are unavailable.

## Phase 6 — local hardening in progress

Completed:
- Production build compiles all public and private routes.
- Private routes redirect signed-out visitors to the relevant login route.
- Robots and private `noindex` behavior pass local production smoke.
- Public sitemap excludes private routes and includes approved public route families only when indexing is enabled.
- Public route metadata has `metadataBase` when a real HTTPS site URL is configured.
- `npm audit --omit=dev --audit-level=high` reports zero production vulnerabilities.
- Responsive preview and landing browser smoke tests pass on the local production build.

Remaining external and operational verification:
- Live Supabase identities and independent RLS/storage integration
- Real malware scanner, upload interruption and download recovery
- Database/storage backup and staged restore exercise
- Canonical-domain crawl, approved public content, search verification and performance lab
- Formal accessibility and WCAG manual review
- Notification provider, worker, scheduler, monitoring and dead-letter alerting
- Retention/export/deletion and recovery runbooks

## Phase 7 — locally implemented, provider verification pending

Completed:
- Added an administrator operations queue with notification counts and queued/failed/dead-letter job visibility.
- Added audited notification retry behavior with an administrator-only database function.
- Added an operational summary function for administrator, project-manager and content-editor roles.
- Preserved role scope and no private applicant/lead text is included in summary counts.
- Documented the review and retry procedure in `docs/PHASE_7.md`.

Verification boundary:
- Embedded migrations test the operational summary and retry function.
- Live notification delivery, scheduler, provider retry, monitoring and real staging data remain external setup.
- No real outreach or campaign is enabled.

Fresh verification:
- `npm run lint` passed.
- `npm run typecheck` passed.
- `npm test` passed with 4 test files and 5 tests.
- `npm run build` passed.
- `npm audit --omit=dev --audit-level=high` reports zero production vulnerabilities.
- Production preview and responsive landing browser smoke passed.
- Signed-out `/admin` returns a login redirect.

## Review remediation map
8 ? operations 0005?0010, permissions, billing and dependencies.
9 ? intake, notification delivery, storage and recovery.
10 ? public and portal design, accessibility.
11 ? editorial revisions, crawl eligibility and traceability.
12 ? regression, browser, recovery and staging checks.

### 8 — local controls
0011 limits queue access and enforces retry eligibility. Invoice balances use the caller’s RLS context. Typecheck and billing tests passed. The operations test passed after correcting its simulated role fixture. Full npm audit returned zero after upgrading Vitest.

### 9 — local recovery
0012–0013, SQLite development fallback, scripts/notify.mjs and scripts/scan.mjs. Typecheck and embedded database tests passed including stale delivery leases. Recovery and delivery rerun passed with expired reservations, duplicate requests and malformed JSON. No external sends or live storage calls.

### 10 — public and portal experience
Updated contact, pricing, agency, FAQ, empty directories, invoice lists and focus styles. Edge landing, preview and team tests passed. Initial automated crawl found a missing homepage title.

### 11 — publication and SEO
0014 supports unpublishing for corrections through the existing approval chain. Embedded discovery test passed. Policy pages are noindex and contain no draft legal text. Removed noindex sections from the sitemap. Mapped 12 more requirements to partial evidence.

### 12 — local verification and remaining gates

- npm run lint and npm run typecheck passed. Final directory adjustment also passed targeted ESLint and npm run build with 60 static outputs.
- npm test -- --maxWorkers=2 passed 10 tests across seven files. Recovery was rerun after adding a copy and restore check for six synthetic SQLite references. PGlite uses simulated Auth and Storage schemas. Notification tests exercise cancellation, simulated gateway outage, idempotent request keys and acknowledgement.
- npm audit reported zero findings including development dependencies.
- Edge on loopback port 3197 passed tests/landing.mjs 3197, tests/preview.mjs and tests/team.mjs. After the homepage metadata fix and final directory update, node tests/crawl.mjs passed 35 public routes, noindex checks, /home redirect, representative axe and overflow checks. Reviewed desktop homepage, quotation and directory screenshots. One local Edge navigation load event was 436 ms. FCP was unavailable. No field performance or full accessibility certification.
- 0015 restricts global operational counts to administrators and separates cancellation and scan failures. No production migrations, live mail, client data transfer or external deployment performed.
- Register now has 546 planned, 117 partial, 21 reference-only. Counts track evidence, not percent delivered. Project history, legal content and real-service acceptance still require further verification. See [handover](REVIEW_HANDOVER.md) for staging, workers, role testing, rollback and recovery procedures.

### Phase 13 — homepage and author enquiries
Scope map: STRUCT-0004–0007 hero and services, 0008–0015 eligible publication highlights and illustrative edit, 0016–0018 process, questions, navigation and enquiry. Newsletter signup, unverified team details and client work remain unpublished.

Implemented the persistent quote link with a short-screen exception, sample edit shortcut, three enquiry reassurances, illustrative memoir brief, six keyboard-accessible FAQs, revised footer and optional publication links through the public view. Highlights omit unavailable or empty groups. The memoir example is original illustrative copy. No private client work, unverified contact details, team identities or testimonials were supplied. The header and footer also apply to the other routes.

Verification: npm run build, npm run typecheck and npm run lint passed. npm test -- --maxWorkers=2 passed 11 tests across eight files after fixing a timestamp tie in the queue test fixture. Public-view fetch simulation checked empty and unavailable sections. Edge node tests/landing.mjs 3197 passed at 320, 390, 768, 1024, 1280 and 1440 px including FAQ keyboard interaction, sticky header clearance, failed submission retention and stage selection. Reviewed 390 and 1440 screenshots. node tests/crawl.mjs passed 35 routes with representative automated accessibility checks. Eleven public-home rows now have partial evidence. Live CMS, email, real submissions, conversion impact and hosting remain unverified.

### Phase 14 — services, quote scopes and sample work

Scope covers the services catalogue, pricing and quotes, portfolio and case studies, and author enquiry journey. The public catalogue remains the source of service identifiers.

All 17 service families have tailored guidance and quote links. Pricing compares deliverables and scope without fixed prices. The service finder makes a recommendation from the selected task, uses book stage when the author is unsure and gives genre-specific guidance. Service and stage carry into the quote form. Three original samples cover line editing, cover design and typesetting. The editing sample retains its interactive comparison. Approved client work and other media categories remain open. Updated 22 rows with partial evidence.

The production build, lint and typecheck passed. All 11 existing automated tests passed. Edge passed the Phase 14 journey across all 17 service pages, three viewport widths, sample filters, quote prefill and a missing sample route. Automated axe checks passed on five representative Phase 14 routes. The landing regression test also passed. Preview ran locally on port 3199 and used no live Supabase, email or Vercel services.

### Phase 15 — enquiries, consultations and author resources

Scope covers contact and intake, the author enquiry journey, resources and the existing staff consultation workflow.

Implemented separate quote, consultation and general enquiry routes with optional project context and accessible receipt and retry feedback. Migration 0016 persists intent and optional details with the existing scoped lead, referral and transactional outbox workflow. Consultation requests collect preferred availability for staff review and do not create appointments. Added three original author guides with relevant service and quote links. Mapped three contact requirements to partial evidence.

The build, TypeScript, lint and all 11 tests passed. The database suite verified consultation persistence, notification queue entries, identical retries and rejection of changed availability under the same key. Edge passed the homepage regression and Phase 15 checks at 320, 390 and 1440 pixels. The Phase 15 browser test simulated intake responses and verified retry, request type, quote prefill, guide navigation and representative automated accessibility. Reviewed desktop consultation and guide screenshots. Live email, Supabase migration and real-time appointment scheduling remain unverified or pending configuration.

### Phase 16 — administration and structured CMS

Scope maps to public pages, content versions, publication events, permissions and private previews. Existing moderation, staff and notification controls remain entry points from the administration desk.

Website copy now supports headings, introductions and plain-language paragraphs for existing pages, services, samples, guides and policies. Individual FAQ entries and package descriptions use the same approval workflow. Migration 0017 adds role-scoped revision history, publication activity and the effective public view. Editors can draft, preview and request review. Administrators can approve, release in UTC and withdraw. Pending drafts preserve active copy. No schema change was applied to a hosted environment. Full media library, new portfolio item creation, category management and broader site settings remain open.

Production build, TypeScript, lint and all 12 tests passed. The CMS migration test exercised editor and administrator permissions, anonymous and client isolation, stale edit rejection, scheduled visibility, fallback to the active version and withdrawal. Edge verified signed-out redirects for the copy desk and previews, public fallback copy, homepage interactions and service journeys. Local preview ran on port 3201. Authenticated browser verification against hosted Supabase is pending.

### Phase 17 — client, staff and scout portals

Scope covers client project actions, support history, quote and billing records, account preferences, staff project work and scoped scout reporting. The existing RLS and operations functions remain the source of access decisions.

Clients now have dashboard review and billing actions, tracked support, private printable invoice and quote records, verified payment history, and name and time-zone preferences. Staff have an assigned-project queue and open support requests. Managers can set project target dates. Scouts can copy their existing revocable referral links and see upcoming follow-ups in the scoped desk. Uploads report transfer progress and keep the existing quarantine route. Migration 0018 adds retry-safe support, permissions for scoped quote items, dates and preferences. Three scope rows have partial evidence.

The production build, TypeScript, lint and all 12 tests passed. Delivery tests covered duplicate support requests, revised retry payloads, cross-client and revoked access, staff assignment, manager target dates, preferences isolation and quote-line visibility. Preview requests verified redirects on nine private routes. Hosted sign-in, printable document review with real account fixtures and live storage verification remain pending. An in-app notification inbox and server-generated PDFs remain outside this pass.

### Phase 18 — production hardening

Scope maps to direct private uploads, application controls, search readiness, conversion reporting and performance verification. Hosted acceptance is tracked separately.

The portal reserves a non-overwriting direct upload, sends manuscript bytes to private Storage and finalizes with current authorization and Storage size checks. The scan worker validates actual content before requesting the malware verdict. Added an opt-in durable Vercel intake limit, static CSP and private response headers. Hosted previews suppress search indexing, while configured canonical pages support share images, verification tags and factual Organization and Service markup. Admin reporting counts saved public intake without browser tracking.

Build, lint, TypeScript and all 15 tests passed. npm audit reported zero findings. Embedded database tests and mocked Storage API tests covered 25 MiB registration, size mismatch, repeat finalization, quarantine isolation, rate limits and administrator-only reporting. The Edge crawl passed 44 routes with representative axe checks. The browser header check passed. One 390 px loopback lab run measured 325 ms TTFB, 1,328 ms LCP and 0.015 CLS. No field metrics were collected.

Supabase signed upload and browser CORS, live scanner, rate-limit configuration, administrative MFA, strict nonce CSP and hosted recovery remain open. The static CSP permits framework inline scripts. No deployment, hosted migration, email or real manuscript was sent in this pass. The next hosted phase must verify all these prerequisites with test accounts and synthetic files.

### Phase 19 — Supabase and Vercel preparation

Added local Supabase configuration and Auth OTP templates, explicit hosted API grants in 0020, Vercel configuration, Node 26 runtime and redacted build preflight. The staging probe exercises read-only Data API and Storage checks. The deployment guide covers separate Preview and Production projects, migration dry runs, configuration, account bootstrap and acceptance. Hosted connections and deployments are pending access.

Verified npm ci --dry-run --ignore-scripts, production build, TypeScript, lint and 17 automated tests. The hosted Preview preflight correctly rejected the missing credentials and printed variable names only. Supabase CLI 3.1 parsed the local project config and attempted to list migrations, but the local PostgreSQL port was unavailable. Migration and permission tests ran in embedded Postgres. No hosted database was linked or changed and no deployment ran.

### Phase 19 hosted connection — December 21, 2026

The owner confirmed Supabase project onyxpublishing for The Story House. The initialized database had zero public application tables, Auth users and Storage buckets before migration. The CLI dry run listed 0001–0020, the push applied all 20, and a read-only history check confirmed version 0020. Hosted API checks passed for publication views, the server receipt grant, anonymous denial and the private 25 MiB bucket.

Created and linked the Vercel project the-story-house, set the Next.js framework and configured its Preview environment. Vercel rejected the Preview deployment because the first deployment for a new project must target Production. Approval for the first frontend release was requested. The Vercel-assigned domain is the-story-house-delta.vercel.app.

### First Vercel Production release — December 21, 2026

The owner explicitly approved the first Production deployment with indexing, Auth email and outbound notifications disabled. Vercel deployed the full Next.js app and aliased the ready deployment to https://the-story-house-delta.vercel.app. The production build preflight passed. Supabase project onyxpublishing remains at migration 0020. Server keys and the intake rate secret were configured as sensitive environment variables without printing values.

Hosted checks passed for the homepage, canonical URL, noindex, empty sitemap, security policy, quote page, public catalogue, signed-out client and administrator redirects, disabled Auth email and rejection of an invalid intake request. Edge verified mobile layout, the sample edit interaction and the quote link. No production test enquiry, account, email or upload was created. Hosted sign-in with real roles, live scanning, inbox delivery and recovery checks remain open.

## Homepage artwork follow-up (STRUCT-0004)

The homepage and share image use a generated pop-up interpretation of the lighthouse scene. See docs/LANDING_ART.md for provenance. The 206,610-byte WebP is below the 250 KB budget. npm run lint, npm run typecheck, npm run build and npm test (17 tests) passed before the shadow adjustment. Edge decoded the image and reached #enquire without horizontal overflow at 320, 390, 768 and 1440 px. Final shadow checked locally with desktop and mobile captures in test-results/preview-{1440,390}.png. Vercel denied preview deployment and project access for the active CLI account. Production remains unchanged.

## 2026-12-27 · Reference redesign and tools

Source map and exclusions in [design audit](DESIGN_AUDIT.md) and [reference routes](REFERENCE_ROUTES.csv). Local review build only. No GitHub push, Vercel release, live enquiry or Supabase mutation.

1. Public design and conversion. Shared header, navigation, split homepage and 17 service introductions, two-step enquiry, service shortcuts, editable scope comparison and original silent film with replaceable cover examples. Edge tests/landing.mjs checked widths 320, 390, 768, 1024, 1280 and 1440, mobile navigation, sample editing, FAQ, failed receipt retry state and quote context. tests/services.mjs passed on the initial redesign build.
2. Author tools. Twenty-six local tools with search, on-device suggestions where supported, calculators and text file exports. tests/tools.mjs passed on the final build for film playback, scope selection, support search, service prefill, word counting, template and unavailable-model fallback, royalty calculation, barcode, QR, mockup and synthetic EPUB → PDF → DOCX → draft. No real AI inference was observed. Full-format document fidelity, real external integrations and hosted role tests remain open.
3. CMS and support. Existing revision targets extended to film copy, tools, tool pages and support. Added an optional on-device draft assistant. No new database privilege or migration. Existing PGlite tests passed. Hosted editorial workflow was not exercised.
4. Verification. npm run lint, npm run typecheck, npm run build and npm test (21 tests in 12 files) passed during implementation. Final production build generated 100 pages. node tests/crawl.mjs 3162 reached 72 routes with no reported navigation, noindex, sampled overflow or automated accessibility issues under the test’s selection rules. No field performance claim. Final local screenshots in test-results/home-{width}.png. The project is awaiting owner review of content, asset rights and external dependencies.

## Hero background video

The homepage now plays an original 10-second silent bookshelf loop behind the headline and quote form. Source and export notes are in STUDIO_FILM.md. The MP4 is 712,201 bytes, with a 57,878-byte still fallback. This optional motion asset exceeds the original 250 KB static hero target. It loads on visibility with reduced motion and browser data saving respected. The separate below-hero film remains click-to-play. Lint, typecheck, production build and node tests/hero-film.mjs 3171 passed. Edge verified automatic playback, pause, resume, reduced motion and email handoff at 1440 and 390 px. No horizontal overflow at 320, 390, 768, 1052 or 1440 px. Data saver was not tested on a physical device. No hosted deployment.

## Typography and responsive alignment

Newsreader now carries the wordmark, page titles and main editorial headings. DM Sans is used for controls, navigation, supporting headings and body copy. Existing self-hosted fonts were reused. Shared section spacing and responsive type scales cover the landing page. The menu collapses at 1100 px and below. At 340 px and below the header keeps the full business name and omits the decorative mark.

Measured the default headline at 26 widths from 320 to 1920 px. Production-build checks passed with npm run lint, npm run typecheck, npm run build, node tests/landing.mjs 3176 and node tests/services.mjs 3176. The landing test exercises seven widths and checks font family, three-line heading, shared gutters, button alignment and desktop panel baseline. The service suite covers all 17 service routes, with sampled responsive and accessibility checks. Local only.

## Account access and publishing portfolio

Replaced the outdated preview on port 3171 after confirming its CSS request returned 404. A dedicated layout now serves sign-in, registration and recovery, with role-specific descriptions and disabled controls when unavailable. Existing Supabase actions and role destinations are preserved. tests/access.mjs and tests/portal-preview.mjs passed on 3171, including unavailable states and role guards. Real sign-in, recovery email and the live failure path remain unverified without local credentials.

Twelve AI-generated publishing visuals in public/studio/ appear across the home page, portfolio and related service pages. [Asset notes and prompts](STUDIO_ART.md) record provenance. No title is represented as a commissioned project or customer publication. Confirm title clearance and media approval before release. tests/gallery.mjs passed on 3171 for image decoding, dialog keyboard navigation, three widths and quote destinations. npm run lint, npm run typecheck and npm run build passed during implementation. Final build generated 100 pages. tests/landing.mjs, tests/services.mjs and tests/cms-preview.mjs passed on port 3176. No GitHub push or production deployment.

## 2026-12-27 — Studio portfolio and homepage spotlight

Reference coverage and artwork sources are recorded in DESIGN_AUDIT.md and STUDIO_ART.md. Replaced the six-photo home gallery with a motion-aware linked bookshelf and consultation CTA. Added 12 covers, four illustrations and four typeset interiors to the existing 12 photographs. Added portfolio filtering, search, pagination, title detail pages, dimensional cover views, related designs, sitemap entries and service-specific quote links. Retained the three craft articles and CMS introduction.

Local verification with npm run lint, npm run typecheck and npm run build succeeded. Edge against the local production build passed node tests/gallery.mjs 3176, node tests/services.mjs 3176 and node tests/landing.mjs 3176. Checked 32 project responses, 11 service selections, keyboard navigation, motion controls, reduced motion, mobile overflow and desktop and phone screenshots. The archive is test-results/Story-House-Studio.zip. No deployment, public client credits, rights clearance or external integrations were performed in this pass.

## 2026-12-27 — Pricing comparison and quote handoff

Reviewed HMD homepage pricing on desktop and mobile and cross-checked the public package and individual service pages. See [pricing sources](PRICING.md) for scope, reference USD amounts and units. Added shared package cards and mobile switching on /#pricing and /pricing, plus 16 rates across 12 service families. Five families remain individually quoted. Selected packages populate editable enquiry text and the service selector. No checkout, database updates or live deployment.

Passed npm run build, npm run typecheck, npm run lint and node tests/{pricing,services,cms-preview,tools,landing}.mjs individually against port 3176. Verified prices, responsive layouts at five widths, three package selections and visual captures in test-results/price1440.jpg and price390.jpg. Agency review of scope and commercial terms remains in OWNER_INPUTS.md.

## 2026-12-27 — Brand palette, headline and automatic shelf

Restored the original forest, paper, ink and terracotta palette from app/house.css. The hero uses the local DM Sans font and an eight-second two-phrase cycle based on the desktop and phone reference. Only the first phrase is exposed to assistive technology. The decorative hero film has no playback control. The independent film and shelf retain their own controls. The shelf scrolls automatically and resumes 1.4 seconds after touch. Reduced motion leaves the poster, a static headline and a manually scrollable shelf.

Passed npm run lint, npm run typecheck and npm run build. Local Edge tests landing, gallery, cms-preview, pricing and access passed against port 3176. The first hero-film transition check detected overlap. Adjusted the CSS timing, then passed hero-film on 3171 and the rebuilt 3176 production preview. Confirmed the heading fits at 320, 390, 768, 960, 1024, 1280 and 1440 px. Touch events were simulated. No hosted deployment.

## 2026-12-27 — Customer search and Studio spotlight

Removed the spotlight button and retained auto-scroll, swipe recovery, keyboard focus handling and reduced motion. Added a public-page search dialog and shared support search, local nearest-neighbour intent ranking, linked excerpts, no-match guidance, retry and separate human contact links. See CUSTOMER_SEARCH.md for reference evidence and scope. The reference chat backend was not tested and no customer messages were sent.

Passed build, lint, typecheck, gallery, tools and landing checks. Initial Escape behaviour was corrected. The development test failed on 127.0.0.1 and passed using localhost:3171 after guarding launcher availability. Final node tests/customer-search.mjs 3176 passed on the local production build including keyboard, privacy, missing answers, outage recovery and automated dialog accessibility checks. Inspected desktop and mobile captures. Checked all 102 distinct destinations for the 109 local entries, including pricing and FAQ anchors and the client support redirect. No live CMS integration, external deployment or staffed chat tested.

## 2026-12-28 — Agency sharing previews and CMS access

Replaced the lighthouse and initial per-book preview designs with one branded 1200 × 630 JPEG combining six original covers and the agency service list. Public metadata uses Open Graph and X large image cards with page-specific titles and canonical destinations. Regenerate with node scripts/social-cards.mjs on a workstation with Edge. Use node tests/social-live.mjs https://the-story-house-delta.vercel.app to check crawler HTML and served bytes. No external social posts or search indexing changes.

Lint, typecheck, production build and four SEO tests passed. Vercel CLI production deployment dpl_24xUERFUc7i6npR2KswsSwXvRA14 passed crawler checks on eight routes, image comparison, editorial login and unauthenticated CMS redirects. Platform caches were not refreshed. The first Supabase invitation was generated with delivery and verified administrator activation pending. No privileged credentials are stored here.

## 2026-12-28 — Look inside

All 32 Studio projects and three craft pages have an inline reader with an expanded view. Related editions share original sample writing. Each preview has a title page and three reading pages, presented as two spreads on desktop. These are design samples. No client manuscripts were used.

For CMS books, enter the description in Public text, then put [Look inside] on its own line before the authorized excerpt. Separate pages with [Page] on its own line. The book's existing publication review and withdrawal apply. Empty excerpts hide the reader. No published CMS books were available to test live.

Local production build, lint, typecheck and npm test -- tests/inside.test.ts passed. node tests/inside.mjs 3176 checked all 35 reader links and tested representative layouts at 320, 390, 768 and 1440 pixels, including keyboard controls, focus return, simulated touch and a scoped axe check at 390 pixels. node tests/gallery.mjs 3176 passed the gallery and service selection regression checks. Local preview only.

## 2026-12-28 — Supplied book samples and portfolio review

The owner supplied a Google Drive folder and confirmed rights-holder permission and The Story House portfolio attribution in chat. The source inventory and match register are stored locally under ignored data/*.json. Four manuscript and cover pairs were confirmed by visible title. Ten PDF manuscripts had no supplied cover, so the build script creates original typographic cover studies. Five supplied covers had no matching manuscript, so original Story House sample writing was created for them. The unrelated Portlix document was excluded. Nineteen supplied titles plus thirteen retained original studio studies plus three craft pages keep the portfolio at 35 entries.

The PDF previews use ten consecutive pages selected after front matter where feasible. Each PDF image is a rendered page from the supplied source, preserving its interior layout and language. Cover-only titles receive a title page and nine short pages of original sample writing. Existing studio studies remain placeholders with shorter excerpts. The public reader label is now Read a sample. CMS accepts [Read a sample] and retains support for the earlier [Look inside] marker. Source PDFs and the private match inventory stay in ignored local data/source-files and data/*.json.

Verification passed: npm.cmd run lint, npm.cmd run typecheck, npm.cmd test -- tests/inside.test.ts, npm.cmd run build, node tests/inside.mjs 3176 and node tests/gallery.mjs 3176. Browser checks covered 35 links, ten-page navigation, four viewport widths, keyboard, touch, expanded view and a scoped accessibility audit. Source PDF first pages and all 19 covers were reviewed in contact sheets. A mobile page counter defect was found and fixed. The 16 retained placeholders have shorter original excerpts pending replacement. New cover studies need final art direction review. No deployment or Git push was requested for this phase. Media build dependencies are pinned in scripts/requirements-media.txt.

## 2026-12-28 — Reader page-turn interaction

Inspected the Crowded Margins reference in a browser. Its interior is a whole-spread image with a page-flip transition, clickable page surface, arrow buttons and keyboard navigation. A direct browser wheel check scrolled the reference page without advancing the spread. The Story House reader now advances from left/right page clicks and wheel input over the reader, with a 620 ms page-entry turn, reduced-motion fallback, existing arrow buttons, keyboard controls and touch swipes. Wheel input is prevented from scrolling the document while a page turn is available. At first/last page, normal document scrolling resumes. Supplied PDF interiors and original sample writing remain unchanged.

Verification passed: npm.cmd run lint, npm.cmd run typecheck, npm.cmd test -- tests/inside.test.ts, npm.cmd run build, node tests/inside.mjs 3176 and node tests/gallery.mjs 3176. Browser checks include click turn, wheel turn, document scroll position, navigation boundaries, modal focus return, mobile touch, four viewport sizes and scoped axe analysis. No deployment or push in this phase.

## 2026-12-28 — Reference-matched spread rebuild

The owner rejected the earlier wide spread and page-entry effect. Re-inspected Crowded Margins at 1440 px and 390 px. Its book is approximately 710 × 558 px on desktop, keeps a 1.27253 aspect ratio on mobile, and turns a 3D half-sheet with front and reverse faces over a whole-spread base. Rebuilt the reader to use the same compact proportions and front/reverse page-turn structure while retaining The Story House content. Mobile also shows two pages per spread. The 10-page supplied samples show five spreads. Existing arrow, keyboard, click, swipe, wheel and expanded controls remain. Wheel page turns were retained from the owner's earlier request. Reduced-motion mode finishes the turn without relying on an animation event.

A global .spread CSS rule initially introduced blank bands in the new component. The reader spread class was isolated and final screenshots at both viewport sizes show pages filling the frame. The latest production build, lint, typecheck, unit tests, 35-link browser reader check, accessibility check and gallery regression passed. The normal-motion browser check confirmed the front/reverse faces and completed turn. No deployment or Git push in this phase.

## 2026-12-28 — Homepage hero copy for authors

Revised the homepage hero fallback to focus on the manuscript-to-publication journey, with visible book formatting and publishing support language. The headline alternates between publication and finished book. The supporting copy names print and ebook formatting, cover design, publishing setup and a scoped quote. The primary Request a Quote link and embedded enquiry remain unchanged. Homepage metadata uses the revised title and description when there is no released CMS home copy. A released CMS home record can override the fallback and should be reviewed before production publication.

Verification passed: npm.cmd run lint, npm.cmd run typecheck, npm.cmd run build, node tests/cms-preview.mjs 3176, plus browser inspection at 1440, 768, 390 and 320 pixels. Both animated headline states fit at mobile widths without horizontal scrolling. No deployment or Git push in this phase.
## 2026-12-28 — Production release of approved changes

The approved portfolio reader, supplied book covers and excerpts, homepage copy, and social sharing asset were committed as ec2b361 and pushed to GitHub main. Vercel CLI production deployment dpl_CQye1R7g3bAH98vJdG59GGZqQQf7 reached READY and was aliased to https://the-story-house-delta.vercel.app. No Supabase migration was included in this release.

Before deployment, npm.cmd run lint, npm.cmd run typecheck, npm.cmd test (13 files, 24 tests), and npm.cmd run build passed. After deployment, the public alias returned HTTP 200. The live social check passed on eight routes, verified the 1200 × 630 JPEG bytes, and confirmed unauthenticated editorial routes redirect to login. A 390-pixel browser check confirmed the new portfolio reader reaches spread 2 of 5. The social test's earlier home-description assertion expected the agency name in every description; it was corrected to accept the approved manuscript and publishing copy. The alternative hero wording proposed later in chat was not applied.

## 2026-12-28 - CMS access repair

Hosted onyxpublishing migrations 0001-0020 are present. The intended administrator Auth user is unverified, has never signed in, and has no profile or approved role. Hosted copy_revisions and entries contain no records. Authenticated CMS checks remain blocked until email verification and the guarded first administrator grant in DEPLOYMENT.md. No production role, content or Auth user changed.

Private routes now refresh and rotate HTTP-only Supabase session cookies; sign-out and failed refresh clear both cookies. Editorial access rejects unverified users and sign-in explains verification or missing approval. Server authorization still uses Supabase Auth and RLS. npm.cmd run lint, npm.cmd run typecheck, npm.cmd test (14 files, 26 tests), npm.cmd run build and node tests/access.mjs 3176 passed locally. Hosted authenticated publishing, email delivery and session renewal remain untested.

Committed as 44560af and pushed to GitHub main. Vercel CLI production deployment dpl_6YTamqH1HE4gzqZsjYWRn1NeMCsT reached READY at https://the-story-house-delta.vercel.app. Hosted login returned HTTP 200 and unauthenticated /admin returned HTTP 307 to login. No Supabase migration was included.

## 2026-12-29 - Client sign-in removal

Removed public client authentication entry points from the header, footer, support search, customer search index, login area selector, registration and verification pages. Legacy `/client-login` and `/client-dashboard` URLs now redirect to the general contact page. Public support copy asks visitors to contact the team with a project reference. Staff, scout and editorial authentication remains unchanged. Existing private client data models and staff-side project tooling remain in the codebase for operational continuity, but no public client sign-in CTA or recovery path is exposed.

Verification passed with `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test` (14 files, 26 tests), `npm.cmd run build`, `node tests/access.mjs 3176`, `node tests/portal-preview.mjs 3176`, and `node tests/customer-search.mjs 3176`. The browser checks confirmed the removed client entry points redirect to contact, staff and scout guards still redirect to their team sign-in areas, public search contains no client portal result, and the account layout remains accessible.

## 2026-12-29 - Password reset diagnostics

The reset page now distinguishes a short password, mismatched fields, missing or expired reset session, and Supabase password rejection. The production build, lint and typecheck passed. This improves recovery feedback without exposing Auth or password details.

The final password update now validates the reset session with `auth.getUser` and performs the password change through the server-only Supabase Admin client for that verified user ID. This addresses the hosted failure where the reset page was reached but the browser-scoped `updateUser` call was rejected. Lint, typecheck, build and all 26 tests passed. A fresh recovery email is required because Supabase consumes each reset link once.

## 2026-12-29 - Editorial dashboard usability

Reshaped `/admin` for editors who do not work with database terminology. The page now opens with a three-step Review, Prepare, Release guide, plain-language navigation, readable status names, clearer submission actions, a focused public content area, explicit empty states and a calmer mobile layout. Field labels use publishing language while preserving the existing server actions, role checks, RLS and workflow transitions. Lint and production build passed after the UI change. Authenticated dashboard interaction still requires the verified administrator account.

## 2026-12-29 - Administrator portfolio media library

Added an administrator-only portfolio library at `/admin/portfolio`. An approved administrator can upload JPG, PNG or WebP cover art, book-interior artwork, illustrations and campaign assets up to 15 MB, supply a title, service, genre, accessible image description and rights confirmation, then save the item privately. The dashboard lists private drafts and live items, provides a manual rights/file review step before publishing, and supports withdrawing published work without exposing client delivery files.

Added migration `0021_portfolio_media.sql` with separate private quarantine and public portfolio buckets, portfolio item/asset records, public-read RLS limited to published and rights-approved content, and public storage read policy. The portfolio page now renders approved CMS-managed work alongside the existing studio archive. Existing `story-private` client storage remains separate.

Verification: Supabase CLI applied `0021_portfolio_media.sql` to production project `onyxpublishing` (`xhozanakvdalpvwuudyx`). `npm run lint`, `npm run typecheck`, `npm test` (14 files, 26 tests) and `npm run build` passed; the build includes `/admin/portfolio`. No real portfolio asset was uploaded or published during verification. Automated malware scanning is not connected: publishing is an explicit administrator manual-review step and this remains an external production limitation. Rights confirmation is recorded as an approval flag, so the administrator must only publish work for which The Story House has permission.

Follow-up audit closed two CMS gaps: existing non-archived portfolio entries can now have their title, description, genre, service and accessibility text corrected; publish and withdraw actions now validate affected rows and roll back public storage/database state when a release update fails. Re-ran lint, typecheck, all 26 tests and the production build successfully. No live portfolio asset was created during the audit.

The first parallel full-suite rerun had one unrelated SEO test exceed its 5-second timeout under worker contention; `npx vitest run tests/seo.test.ts --pool=threads --maxWorkers=1` passed all 4 SEO tests in 1.02s. The production build passed after the final consistency fixes.

## 2026-12-29 - Editorial navigation correction

The shared public masthead was also rendered inside `/admin`, so its logo incorrectly returned editors to the public homepage. Editorial routes now use the logo as a home control for `/admin`, expose direct Editorial desk, Website copy and Portfolio library links, and provide a deliberate View public website exit. Public routes retain the original masthead behavior. Lint, typecheck and production build passed; deployed as Vercel production deployment `dpl_3mUbVRd9Us1fVatjHcmHqYdDwTjQ` and pushed as commit `58be031`.

## 2026-12-30 - Supplied welcome video in the story section

Added the owner-supplied `IMG_6151.MP4` as `public/story-house-welcome.mp4` and replaced the previous concept-cover film in the homepage section with id `film`. The section remains the second post-hero story moment, keeps native controls and inline playback, and now has accurate accessible labeling and supporting copy for the welcome message. The original `public/studio.mp4` remains in place for preservation but is no longer used by the homepage section.

Verification: `npm run lint`, `npm run typecheck`, `npm test` (14 files, 26 tests) and `npm run build` passed. The supplied video is 35 seconds, 960×540, 25 fps and includes audio. Rights/provenance were supplied by the owner; no additional public claim was inferred.

The owner later supplied `IMG_6154.MP4` as the replacement. It now occupies the same `public/story-house-welcome.mp4` path used by the story section. The replacement is 35 seconds, 1920×1080, 25 fps and includes audio; no page layout or playback behavior changed.

## 2026-12-30 - Compact enquiry page layout

Reduced the standalone `/request-a-quote` form page at desktop and mobile widths without changing the embedded homepage enquiry panel. The page now uses a narrower content measure, smaller heading scale, tighter field gaps, reduced section padding and a shorter message field for a more focused completion path.

Verification: `npm run lint`, `npm run typecheck`, `npm test` (14 files, 26 tests) and `npm run build` passed.
