# Source coverage and task map

The 684 extracted traceability rows are preserved in `REQUIREMENTS_TRACEABILITY.csv`. Rows are grouped here by the implementation destination so scope is not silently dropped. The CSV remains the detailed source register; this map does not mark unverified work complete.

| Source area | Implementation destination | Current evidence | Status |
| --- | --- | --- | --- |
| Home, About, navigation, footer | `app/page.tsx`, `app/about/page.tsx`, `app/layout.tsx` | Built and prerendered | implemented; content approval pending |
| Service families A–L and distinct routes | `lib/content.ts`, `app/services/*` | 17 families and 17 SSG service routes | implemented as draft-safe catalogue |
| Quote/general intake | `app/request-a-quote`, `app/api/enquiries`, `lib/store.ts`, `lib/validation.ts` | validated POST, idempotency smoke test | local staging only |
| Process, FAQ, pricing, contact | `app/how-it-works`, `app/faq`, `app/pricing`, `app/contact` | built and prerendered | implemented; owner facts pending |
| Nine policies | `app/[slug]`, `lib/content.ts` | nine routes prerendered | draft/legal review required |
| Portfolio, testimonials, authors/books, resources | route shells and safe empty states | no private data leakage; no approved fixtures | Phase 3 incomplete |
| Auth, roles, client/staff/scout/admin | private route shells; Supabase role tables/RLS foundation | no credentials or integration identities | Phase 1/4/5 incomplete |
| Secure files and scanning | `media_assets` schema foundation | no scanner/storage integration | Phase 5 incomplete |
| Leads, referrals, quotes, projects, invoices, support | `0007–0009` migrations and client project/detail/invoice/support routes | embedded delivery test; live Supabase/Storage/scanner pending | Phase 5 locally implemented; production verification incomplete |
| SEO | `app/robots.ts`, `app/sitemap.ts`, metadata, redirects, security headers | build output, robots and private-route smoke pass; `ALLOW_INDEXING=false` | technical baseline; real-domain crawl pending |
| CMS, jobs, email, analytics, recovery | migration outbox plus docs | preview/browser, embedded RLS and build evidence; provider/worker/restore absent | locally hardened; external setup incomplete |
| Operational CMS queue, failed jobs and conversion reports | Admin operations panel, pipeline report/export, notification retry function | migration tests, build and browser redirect evidence; live provider absent | Phase 7 locally implemented; provider verification incomplete |

## Verification evidence

- `npm run typecheck` — passed on 2026-12-19.
- `npm test` — passed, 2 domain tests on 2026-12-19.
- `npm run build` — passed, 53 routes generated on 2026-12-19.
- API smoke — first enquiry persisted, duplicate retry returned the same reference, one record remained; smoke record removed afterward.
- Not run: Supabase/RLS integration with distinct identities, scanner failure/clean flows, email failure/retry worker, browser accessibility audit, SEO crawl, performance lab, restore exercise, auth/recovery and full client delivery journey.

## Phase 3 update

The earlier table is a historical checkpoint. See PHASE_3.md and tests/discovery.test.ts for the current editorial workflow and limitations. The 53 partial rows in REQUIREMENTS_TRACEABILITY.csv identify work touched, without asserting full acceptance. The migration closes the permissive anonymous enquiry insert policy.

## Phase 4 update

52 additional rows have partial references in the CSV. See PHASE_4.md, tests/operations.test.ts and tests/team.mjs. Client and project workflows, file submission and verified conversion remain open. No row has been promoted to fully verified from an embedded database test alone.
