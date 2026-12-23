# The Story House — Persistent Codex Instructions

## Read first

Read PRODUCT_VISION.md, BUILD_PLAN.md and REQUIREMENTS_TRACEABILITY.csv. Inspect repository-local instructions and existing architecture. Build the complete author-services website and private operations platform, in the specified phases. Do not treat an attractive home page as completion or silently remove later phases.

## Working rules

- Brand: The Story House. Never substitute another agency's contacts, location, team, projects or credentials. Domain/logo/legal clearance is unverified.
- Preserve existing user work, data, valid architecture and production behavior. Use migrations and reviewable checkpoints. Do not reset a repository or perform destructive data changes to simplify work.
- Implement reversible work autonomously; record unknown business facts in docs/OWNER_INPUTS.md. Keep unapproved prices, timelines, claims, policy answers and proof private. Missing production credentials do not justify fake success.
- Start with a source coverage/task map. Update docs/IMPLEMENTATION_STATUS.md after each phase with implementation and verification status. Scope register statuses must have evidence, not a blanket complete flag.
- Use maintained compatible dependencies and official docs. Pin versions and document environment setup. Keep secrets server-side. Do not create custom authentication/cryptography.
- Use the accepted database/CMS architecture unless repository evidence justifies a documented alternative. All public forms persist real records; all async work uses durable jobs/outbox and retries.

## Content and author conversion

- Use clear agency voice, concrete scope and useful next steps. Primary conversion: Request a Quote; visitors can enquire without an account or mandatory manuscript upload.
- Include every source service/subservice, package family, policy, portal and workflow through the appropriate substantive pages/data models. Consolidation must preserve functionality and content.
- No invented testimonials, awards, statistics, bestseller claims, guarantees, partners, reviews, prices or publication dates. Development fixtures must be labelled and excluded from production.
- Public media/author/book/testimonial content needs permission. Publishing private intake data wholesale is prohibited. Preserve moderation, rights withdrawal and version history.
- No unsolicited bulk outreach or automatic paid campaigns as part of this build. Follow-up queues and reminder notifications do not authorize contacting real leads.

## Privacy and authorization

- Server-side authorization, database RLS and storage policies must agree. Test with distinct clients/scouts/staff identities. UI hiding is insufficient.
- Clients see their projects; scouts see their own eligible lead data; staff see assigned scope; editors edit public content; admin grants are controlled and audited.
- Manuscripts, raw enquiries, invoices and internal notes are private. Assets enter quarantine, remain unavailable until clean, and require current authorization for downloads. Never use public buckets for client files.
- Email/analytics/logs must not expose manuscripts, private contact records or privileged URLs. Marketing consent is separate. Record opt-outs and suppression.
- Quote acceptance, project creation, enquiry retry, jobs and payment webhooks must be idempotent. A payment receipt or redirect is not verified payment.

## SEO and UI requirements

- Public content renders meaningful HTML; use substantive unique pages, working internal links, canonical metadata, share previews, validated matching JSON-LD, production robots/sitemaps and safe redirects.
- Private/preview/search/thank-you pages are excluded appropriately; authentication protects confidential data. Never use robots.txt as security or block crawlers from observing needed noindex rules.
- No mass thin-page generation, copied location pages, fake offices, keyword stuffing or guaranteed rankings/AI citations. Publish only reviewed, useful content with approved rights.
- Configure search verification/IndexNow only with the actual production domain and required access. Do not claim indexing/rankings from submission receipts.
- Responsive, keyboard-accessible interface; WCAG 2.2 AA target; reduced motion; error/success/empty states; real media with correct aspect ratios. Verify performance with lab evidence and distinguish field metrics.

## Verification and finish

- Run lint, typecheck, build and meaningful phase-relevant tests. RLS/storage isolation needs actual integration checks, not frontend mocks.
- Test failure paths: email outage, duplicate submissions/jobs, unauthorized downloads, scanner failure, revoked membership, draft leakage and broken canonical/redirect behavior.
- Record commands/results, SEO crawl, scope coverage, recovery exercise and unresolved external setup honestly. Never state unrun checks passed.
- Handover setup, CMS/workflow guidance, role matrix, backups/restore, SEO operation and limitations. Produce a reviewable staging result before any necessary production-deployment approval.
- This planning request does not itself authorize production deployment, domain purchase/DNS changes, live marketing messages, social posts or real charges. Continue all authorized local/staging implementation without unnecessary permission questions.
