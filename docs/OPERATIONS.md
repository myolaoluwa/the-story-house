# Operations and handover

- Enquiries: review persisted records, confirm notification status, and retry only through an authenticated worker. Never ask an author to resubmit solely because email delivery failed.
- Content: publish only approved, rights-backed records. A withdrawn permission must unpublish the affected asset and invalidate caches.
- Files: keep private storage keys non-guessable; allow downloads only after current membership, project scope, clean scan and rights checks. The server checks current access through authorize_download at /api/files/[id].
- Roles: clients are membership-scoped; scouts see only eligible own referrals; staff see assigned scope; editors cannot view manuscripts or invoices; admins have audited grants.
- Recovery: back up database and storage separately and perform a staging restore exercise before production launch. Local SQLite restore was exercised with synthetic data. Supabase and bucket restoration are unverified. See [review handover](REVIEW_HANDOVER.md).
- Reporting: define the business timezone and cohort windows before using enquiry, quote, conversion or referral reports.

## Editing website copy

Apply migration 0017 before opening Website copy from the editorial desk. Choose a page, write the heading and introduction, and separate additional paragraphs with blank lines. Each save creates a revision. Preview the revision before review. An administrator approves and releases reviewed copy, immediately or at a specified UTC time. The live page keeps its previous released copy until the new revision takes effect. Edits to released copy begin a separate draft. To take down approved copy and any scheduled replacement, use Withdraw copy. The page falls back to its built-in text. Review publication activity in the page editor. Publish legal copy only after the owner has approved the full text.

## Portal workflow

Apply migration 0018 before using the project support form, target dates and account preferences. Staff open Assigned projects from the lead desk and follow open support or scope requests to project correspondence. Mark a request resolved only after the team has handled it. Project managers and administrators can set a project target date. Authors can review issued invoices and verified payments and refunds, print records or save them as PDF in the browser. The displayed balance comes from the full ledger. A preferred time zone changes portal timestamps and does not change the verified email or marketing consent. Scout referral links can be copied without contacting anyone.

## Direct uploads and public intake controls

Apply migration 0019 before deploying the updated portal and scanner. The browser transfers the file to the private bucket using a signed, non-overwriting upload URL. The application checks object size and current access before recording the file. The worker checks the actual file type and then calls the malware scanner. A pending, rejected or unavailable scan leaves the file locked. The legacy upload endpoint accepts up to 4 MiB. Keep unused direct-upload reservations for three hours so reconciliation happens after the signed URL expires. Preserve any private objects that lack an approved cleanup decision.

On Vercel, set ENABLE_SOURCE_LIMIT=true and INTAKE_RATE_SECRET to a dedicated secret of at least 32 characters. The limiter uses the platform-provided client IP and stores a keyed digest with a ten-minute window. Twelve attempts are allowed per window across quote and editorial submission forms. Keep the worker scheduled to prune buckets older than 24 hours. Keep the existing email limits enabled. Do not enable source limits on a different host until its trusted request source is supported.

The production preview sends a static Content Security Policy that allows Next.js inline scripts, restricts scripts and connections to the configured origins, and blocks embedded objects and framing. Verify Storage CORS and headers on the actual preview domain before launch. The administration desk reads aggregate counts of persisted public requests over 30 days. Configure a consent design and provider before adding any visitor or campaign analytics.
