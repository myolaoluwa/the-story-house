# Local setup

1. Copy `.env.example` to `.env.local` and keep secrets out of source control.
2. Run `npm ci` with Node 26.
3. Run `npm run dev` for the reviewable local staging app.
4. Run `npm run typecheck`, `npm test` and `npm run build` before a checkpoint.

See [Supabase and Vercel setup](DEPLOYMENT.md) for migrations through 0020, hosted environment settings and staging checks. [Review handover](REVIEW_HANDOVER.md) describes the older cutover and the SQLite development fallback. For staff, scouts and referral links, follow [Phase 4 setup](PHASE_4.md).

## Production gates

Production requires a real canonical domain, HTTPS, owner-approved content and policies, verified sender/reply-to, Supabase/Auth/Storage, a working malware scanner, durable worker/scheduler, monitoring and tested backup/restore. The current app uses `noindex` defaults and has no live sender, scanner, payment provider or configured privileged accounts. See [Phase 3 setup](PHASE_3.md) for the Supabase editorial integration.
