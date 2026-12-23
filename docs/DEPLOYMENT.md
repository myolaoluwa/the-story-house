# Supabase and Vercel setup

The Next.js app runs on Vercel with server routes and Server Actions. Supabase supplies Postgres, Auth and private Storage. The scanner and transactional email worker run on a trusted scheduler. Use an isolated Supabase project for Vercel Preview and a separate Supabase project for Production. Keep the Vercel root at the directory containing package.json.

## 1. Prepare Supabase

Create the staging project with PostgreSQL 17 and the Data API enabled for the public schema. Keep automatic grants disabled. Apply the ordered migrations through 0020. They create the private story-private bucket and its policies. Keep the project-wide upload ceiling at 25 MiB or higher. Keep the bucket private with its own 25 MiB limit.

With the Supabase CLI installed and authenticated, point the workspace at the isolated staging project. Inspect the linked project and migration history before pushing. If someone previously applied SQL outside the CLI, reconcile the existing schema and migration history before any push.

```powershell
supabase link --project-ref <staging-project-ref>
supabase migration list --linked
supabase db push --dry-run
supabase db push
```

Repeat the migration review for production only after staging sign-off and deployment approval. Always back up existing data and private objects before a production migration. Do not run supabase config push against a hosted project using the local config. Configure hosted Auth and Storage explicitly in the dashboard.

For local development with Docker, run supabase start from the workspace. The local config uses ports 54321 through 54324 and the OTP templates under supabase/templates. Copy your local URL, client key and server key into .env.local. Keep the hosted service credentials out of this file when using local data. If Supabase is unset, the existing local development fallback still works for basic enquiries.

## 2. Configure Auth

In Supabase Authentication, set Site URL to the site that matches that Supabase project. For staging, use a stable Vercel Preview hostname or a dedicated staging domain. Keep redirect allowlists limited to approved sites. Enable email confirmations. Configure SMTP and paste the confirmation, recovery and invite templates from supabase/templates into their corresponding Auth template slots. Each displays the OTP and links to the matching site page. This Auth sender is separate from the app’s notification gateway.

Leave CLIENT_AUTH_EMAIL disabled until signup, confirmation, invitation and password reset have been exercised using test mailboxes. Use a manually confirmed test user in staging to verify sign-in before enabling self-registration.

### First administrator

Use the SQL Editor in the intended project to grant the first administrator to a verified Auth user. Replace the placeholder with the exact Auth user UUID after checking their identity in the dashboard. Use the application’s team access controls for subsequent administrators.

```sql
do $$
declare first_admin uuid := '<verified-auth-user-uuid>'::uuid;
begin
  if not exists (
    select 1 from auth.users where id=first_admin and email_confirmed_at is not null
  ) then raise exception 'Verified Auth user required'; end if;
  if exists (
    select 1 from public.role_memberships
    where role='administrator' and status='approved' and user_id<>first_admin
  ) then raise exception 'An administrator is already configured'; end if;
  insert into public.profiles(id,account_status)
    values(first_admin,'active') on conflict(id) do nothing;
  update public.profiles set account_status='active'
    where id=first_admin and account_status='pending';
  if not exists (
    select 1 from public.profiles where id=first_admin and account_status='active'
  ) then raise exception 'An active profile is required'; end if;
  insert into public.role_memberships(user_id,role,status)
    values(first_admin,'administrator','approved')
    on conflict(user_id,role) do nothing;
  if found then
    insert into operations.audit(actor,action,target,rationale)
      values(first_admin,'bootstrap_admin',first_admin,'Verified first administrator');
  end if;
  if not exists (
    select 1 from public.role_memberships
    where user_id=first_admin and role='administrator' and status='approved'
  ) then raise exception 'Review the existing membership in the admin workflow'; end if;
end $$;
```

## 3. Configure Vercel

Import the project as Next.js. vercel.json uses npm ci and npm run build. The package pins Node 26.x. Use native Next.js output so Auth, intake and private endpoints remain available. Enable Vercel’s system environment variables so the build detects Preview and Production. Add the following values in the correct environment scope. A .env.local file stays local and is not needed on Vercel.

| Variable | Preview | Production |
| --- | --- | --- |
| NEXT_PUBLIC_SUPABASE_URL | Staging API origin | Production API origin |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | Staging publishable or legacy anon key | Production publishable or legacy anon key |
| SUPABASE_SERVICE_ROLE_KEY | Staging server secret or legacy service role key | Production server secret or legacy service role key |
| NEXT_PUBLIC_SITE_URL | Optional stable staging HTTPS origin | Required approved HTTPS origin |
| ALLOW_INDEXING | false | false until launch clearance |
| CLIENT_AUTH_EMAIL | disabled until staging mail checks pass | disabled until production mail is approved and verified |
| ENABLE_SOURCE_LIMIT | true after configuring its secret | true after configuring its secret |
| INTAKE_RATE_SECRET | Dedicated staging secret, at least 32 characters | Separate production secret, at least 32 characters |
| GOOGLE_SITE_VERIFICATION and BING_SITE_VERIFICATION | Unset | Use approved verification values when applicable |

Store the server key and limiter secret as sensitive values. Keep the SMTP, email gateway and scanner credentials in their intended services or worker environments. Never use a NEXT_PUBLIC_ name for any secret. Rebuild after changing public URL or key variables.

npm run check:deploy -- preview validates the shape of local hosted settings from .env.local and the shell without making a network request. Use production as the target for the production settings check. Vercel runs the equivalent check before building. Treat the hosted preview as private during acceptance with Vercel Deployment Protection when available.

## 4. Verify staging before launch

1. Confirm the Vercel Preview is noindex and canonical URLs point to the approved production origin only in the Production environment.
2. Run the read-only Supabase probe with STAGING_FIXTURES_ONLY=true and set STAGING_SUPABASE_URL, STAGING_PUBLISHABLE_KEY and STAGING_SUPABASE_SERVICE_ROLE_KEY to staging credentials. Run node scripts/check-supabase-staging.mjs. It checks Data API access, the server-only receipt grant and the private manuscript bucket.
3. Use the distinct client, staff and scout fixtures in [Review handover](REVIEW_HANDOVER.md) to verify RLS and revoked access. Check the first administrator’s access and publication approval on a synthetic draft.
4. Submit one labelled test enquiry and editorial application. Confirm their records, receipt and queued notifications. Try an identical retry and verify it produces one record.
5. Test a near-limit synthetic manuscript from the Vercel Preview. Check the signed upload, browser CORS, size check, pending quarantine and scanner outage. Verify download only after a clean verdict and denial after membership revocation.
6. Schedule the scanner and optional notification worker using [Operations](OPERATIONS.md) and [Review handover](REVIEW_HANDOVER.md). Use isolated staging destinations. Verify delivery, suppression, provider retries and cleanup. Confirm each worker runs with Node 26 and sees only its own project and credentials.
7. Verify password recovery, administrative MFA and hosted access using approved test accounts. Rehearse database and matching object restoration. Record results and unresolved launch gates before enabling public indexing or accepting real submissions.

The staging probe reads view permissions and bucket attributes. The full identity and file tests require deliberately provisioned staging fixtures.
