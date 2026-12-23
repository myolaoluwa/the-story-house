# Review handover

## Safe setup

Use the locked packages with npm ci. The development fallback uses node:sqlite. Verification used Node 26.13.0. Keep .env.local, staging tokens and data out of version control. With no Supabase configured, only localhost development can use the SQLite fallback. The first write imports legacy data/enquiries.json in one transaction if the database is empty. Preserve the source until a separate backup has been verified. Stop local writes before copying SQLite files. Restore to a new directory, open the copy, compare record counts and reference uniqueness, then reconcile before switching paths.

On a new isolated Supabase instance apply all numbered migrations in order. For an existing 0010 installation, snapshot the database and private bucket first. Deploy 0011 through 0015 with the new application and workers during a paused upload window. Migration 0013 requires reservations for registration. Older upload handlers cannot commit after this change. Do not roll back only the application. Rehearse restoration of the database and matching objects into another isolated instance with workers disabled. Check memberships, policies, object keys and counts before cutover. Retain any newer submissions separately for reconciliation.

## Operation

- Administrators alone see queue totals, notification records and retry controls. Failed or exhausted jobs can be retried if eligible. Cancellation is permanent. Check monitoring for overdue uploads, exhausted scans, queue age and nonzero worker exits.
- The project screen shows assigned work according to role. Personal invoice lists use client identity and revocation status. Balances come from invoice_balances. Enter verified transactions in major currency units, check the resulting balance and use a unique evidence reference. Receipts never establish payment.
- To correct an entry, an administrator chooses Unpublish and revise. Its URL disappears from discovery during editing. Edit the draft, submit for review, approve and publish. Check the revision history. Permanent withdrawal is irreversible in this workflow.
- Keep ALLOW_INDEXING false until legal pages, brand, domain, content and rights are approved. Replace the unavailable policy pages with approved versions and restore footer links before launch. Only add indexable pages to the sitemap. Recheck canonical URLs and crawl after rebuilding with the approved HTTPS origin.

## Workers

Run node scripts/scan.mjs on a trusted scheduler with the existing private scanner configuration. Each run leases up to ten scans and reconciles up to twenty expired reservations. Uncommitted reservations expire after one hour. Cleanup claims prevent late registration. Failed removals become eligible again after ten minutes. Never manually mark a scan clean. After correcting an outage, an authorised database operator can requeue only unfinished scans that have exhausted six attempts and whose lease has expired. Reset attempts to zero, clear the lease and set due to now in a reviewed transaction. Record a support ticket and verify the subsequent verdict. Pre-migration orphans need a separate private inventory comparison with project_files and uploads. Preserve unmatched objects pending retention review.

Transactional delivery is disabled by default. Configure EMAIL_FROM, EMAIL_TEAM_INBOX, EMAIL_GATEWAY_URL and EMAIL_GATEWAY_TOKEN on the worker only. The HTTPS gateway must accept JSON fields from, to, subject and text, use bearer authentication, persist Idempotency-Key across retries and return a successful HTTP response with JSON {"accepted":true} only after durable acceptance. Gateway acceptance does not confirm inbox delivery. Require an approved gateway, restricted internal mailbox and synthetic recipients for staging. Never run staging against production records.

With explicit delivery approval, set ENABLE_TRANSACTIONAL_EMAIL=true in the worker environment and schedule node scripts/notify.mjs every minute. Each invocation handles at most twenty notices. Claims expire after five minutes. Six attempts use exponential backoff. Check provider records before replaying ambiguous deliveries, especially beyond provider deduplication retention. Keep request bodies, tokens, recipient addresses and links out of logs. Disable the scheduler first during a restore.

## Checks

Run npm run lint, npm run typecheck, npm test -- --maxWorkers=2, npm audit and npm run build. Start the production preview on loopback port 3197. Run node tests/landing.mjs 3197, node tests/preview.mjs, node tests/team.mjs and node tests/crawl.mjs with Edge installed and no external services configured. The browser tests assume a nonindexable preview. Automated accessibility scans cover representative routes and do not replace assistive technology testing.

For node tests/staging.mjs use an isolated HTTPS staging project with STAGING_FIXTURES_ONLY=true, STAGING_SUPABASE_URL, STAGING_PUBLISHABLE_KEY and six short-lived verified test JWTs named STAGING_CLIENT_A_JWT, STAGING_STAFF_A_JWT, STAGING_SCOUT_A_JWT and corresponding B variants. STAGING_FIXTURES is JSON containing two objects in A and B order, each with project and file UUIDs and a scoutRef. Use distinct private projects, a clean shared deliverable on each, assigned staff and eligible scout records. Download authorisation creates audit events. Never paste tokens into reports. Also verify revocation, scanner outage, clean downloads through the app, provider sandbox delivery and a full database and object restore before approving deployment.

## Access checks for sign-off

| Identity | Allowed scope | Denial to verify |
| --- | --- | --- |
| Visitor | Public releases and intake | Drafts and direct storage |
| Client | Own active membership and issued invoices | Other projects and revoked membership |
| Scout | Own eligible referrals | Another scout’s leads and internal notes |
| Staff | Assigned projects and tasks | Receipts, billing and unassigned projects |
| Project manager | Managed assignments and project invoices | Global queue and transaction verification |
| Content editor | Editable drafts and review | Final publication and operational summary |
| Administrator | Audited grants, publication, queue retries and payment verification | Cancelled notices and stale operations |
| Service worker | Server-only RPC and private object operations | No key in a browser bundle |

Run isolated accounts for each role before testing combinations. Confirm suspension and reassignments take effect with the existing session. Repeat with an already open download page. Use synthetic work only and keep staff test identifiers outside public reports.
