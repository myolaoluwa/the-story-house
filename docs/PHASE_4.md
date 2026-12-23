# Lead desk and scout operations

## Configure staging

Apply migrations 0001–0006 in order to an isolated Supabase staging project. Back up existing data first. Apply 0004 through 0006 only if the first three are already installed. The migrations keep existing enquiries and replace the earlier broad manager policies. Keep the operations schema outside the exposed API schemas. Keep the service key server-side. Use the Phase 3 environment setup, HTTPS and a staging site URL. Keep indexing disabled.

The quote API uses receive_enquiry when the service client is configured. An error never falls back to the file. Unconfigured loopback previews still support plain JSON quotes. Referral submissions require PostgreSQL. The old file is neither imported nor displayed in the lead desk. Reconcile any old preview data manually before sharing a database.

## Accounts

- Use managed Supabase invitations and confirmed emails for test accounts. No invitations are sent by this build. An authorised operator must provision the initial active administrator and project manager memberships following the Phase 3 procedure.
- Visit /login?area=apply with a verified account and request staff or scout access. An administrator can approve or reject pending applications at /staff/dashboard. Verify the auth ID independently before approval. Rejected applicants and revoked accounts need operator review before reapplication. The desk cannot promote an administrator or manager.
- Administrators see all enquiries and manage initial assignment, roster coverage, role revocation and referral corrections. Project managers can see and reassign records within their roster, plus their own assigned records. Staff see assigned records only. Administrators must reassign any orphaned work after revocation.
- Scouts at /scout/dashboard see eligible summaries only. Website referrals omit author identity. Staff notes, enquiry text, emails and duplicate matches stay private. Content editors have no lead access from their editorial role.

## Workflow

1. A scout creates a link at /r/[code]. Use only with permission. Choosing once carries the code into the quote form. Choosing remember stores opaque touch IDs in an HTTP-only first-party cookie for 30 days. Skipping or choosing once clears remembered referrals. Direct returns keep the first eligible remembered touch. Revoked codes and inactive scouts are checked at intake. Rotation preserves existing attribution. The cookie keeps at most 12 touches. The staging SQL window defaults to 30 days in operations.settings. Review the consent text and cookie duration together before changing it.
2. Manual leads require a source and a book. They queue only internal intake. Same trimmed case-insensitive email triggers review, never an automatic merge. Reviewers can flag duplicates or release a distinct project. A manual override requires an administrator and a reason. See enquiry_events for previous owners and changes. No commissions, campaigns or payment actions run here.
3. Assign work before scheduling. Notes are staff-only. Dates are UTC. A scheduled consultation requires a task before status change. Quote Sent records a reported milestone only. Project Confirmed and Converted to Client await the verified acceptance and delivery workflow in Phase 5. Never infer conversion from an enquiry.
4. Check Next activities for overdue work. Internal reminders persist in notification_outbox. A future authenticated worker must lease each job and resolve task_recipient immediately before dispatch. Skip null recipients. Review suppression before any other delivery. No worker, sender or external outreach is activated. Record opt-outs in the lead detail. Suppression blocks new scheduling, pending acknowledgements and reminder recipient resolution.
5. Filter by owner, status, scout, duplicate review and due date as permitted. Text search stays in the browser and narrows only the displayed list. Report counts follow the filters. Export downloads all currently authorised summaries without contact fields, regardless of filters. operations.audit records access changes and export counts. Treat downloads as confidential.

## Verification boundaries

tests/operations.test.ts runs the real migrations against embedded PostgreSQL using test roles and simulated auth.uid values. It exercises authorisation, retry, private manual submissions, multiple touches, expiry, revocation, reassignment, opt-out and export boundaries. tests/team.mjs exercises signed-out browser behaviour against an unconfigured local production build. No real users, provider accounts, staging mail or object storage are used.

Before release, verify real Supabase invitations, MFA, token expiry, independent live RLS and REST permissions, consent settings and recovery. The current list loads the full authorised cohort and needs server pagination before high volume. Formal date-cohort reports, activity notifications, uploaded portfolio material, automated account provisioning and client/project linkage remain open. Staff can submit authorised author text through the existing moderated application. No manuscript or portfolio uploads are enabled.
