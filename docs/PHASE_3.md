# Phase 3 · Discovery and editorial review

## Staging setup

Use a separate Supabase staging project. Apply 0001 through 0003 in order with the Supabase migration runner. 0002 closes direct enquiry inserts, locks the earlier media policies and enables RLS on earlier catalogue and enquiry history tables. Phase 4 replaces the configured quote adapter. See PHASE_4.md for the current migration sequence. Keep this build private.

Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY and server-only SUPABASE_SERVICE_ROLE_KEY in .env.local. Keep ALLOW_INDEXING=false. Restart after changing environment variables. Use HTTPS for staging session cookies. With no connection the directory reports downtime and submission controls are disabled.

Use Supabase Auth to invite test accounts. A trusted database operator must provision an active profiles row matching the Auth UUID and an approved role_memberships row for administrator or content_editor. No role provisioning UI is available. Use /login. The session ends at token expiry. Sign-out removes the local cookie. Revoke the membership to deny further requests.

## Review

1. Submit via /books/submit, /authors/submit or /testimonials/submit. Keep the receipt URL private. Its random ID reveals review state only. Applications have a four-per-address hourly limit. Additional abuse controls are needed before opening intake.
2. An administrator opens /admin and moves a submission to under_review, then approves, requests changes or rejects. Permission remains mandatory for publication. Archive the application to remove public eligibility.
3. Create a separate draft using the approved ID and matching type. Keep contact information out of public fields. For blog articles use a topic from the list, a byline and publication date. For a book, author_id accepts a public author entry UUID. Use a single HTTPS source, website or retailer link. Keep proof references free of personal information. Editors can read draft evidence.
4. Check the draft and submit for review. Administrators can return it to draft, approve, then publish. The start time gates visibility. An end time removes the collection label while rights expiry removes the record. Withdrawal permanently locks that version. Published corrections currently need a replacement record. A bestseller label needs an HTTPS evidence link and human verification.
5. Verify the result in a separate browser session. Test withdrawal on the detail URL and in search. Outbox records are pending. Delivery, applicant corrections, media processing, MFA enforcement, role administration and a full revision editor remain open.

## Evidence and limits

- npm test runs tests/discovery.test.ts with embedded PostgreSQL. It runs the migrations with a local auth.users and auth.uid harness and built-in UUID generation, omitting extension installation. It covers retry, outbox count, anonymous and unrelated identity denial, approval, missing bestseller proof, publication, full-text search, withdrawal, future starts, expired rights and ended collection windows. This does not exercise Supabase Auth, Storage, PostgREST or a real mail provider.
- Start the built preview with npm run start -- --hostname 127.0.0.1 --port 3197 and run node tests/preview.mjs with Edge installed. This covers unconfigured forms, directory layout and noindex at five widths, unknown slugs, unauthenticated admin access and a simulated quote outage. No private records are sent.
- The scope register links related work as partial. Taxonomy options do not constitute finished articles. No real public records, reviewed guides or licensed images were supplied. Multiple authors, rich profiles, multiple retailers, media rights and applicant edits remain open. The staging sitemap is empty. Production origin, indexing and structured data still need a crawl with approved records.
