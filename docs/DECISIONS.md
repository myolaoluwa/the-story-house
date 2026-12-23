# Architecture decisions

## 2026-12-18 — Greenfield baseline

- Use Next.js App Router + TypeScript for server-rendered public content and small client form interactions.
- Use Supabase PostgreSQL/Auth/Storage as the production persistence and authorization boundary; the initial migration includes explicit RLS policies.
- Use a server-side JSON adapter only for local staging when Supabase is not configured. It is not production-ready storage and is deliberately excluded from client bundles.
- Keep content structured in code for the first reviewable staging checkpoint. The CMS/content tables are the next migration boundary; public content must not be treated as a final approval of business facts.
- Use durable `notification_outbox` rows for eventual email delivery. No automatic real outreach is enabled.
- Production metadata remains noindex until the real canonical domain and owner-approved content/configuration exist.
