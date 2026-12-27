# Customer search

The [reference homepage](https://hmdpublishing.com/) displayed a floating launcher after a delay. Opening it showed a greeting and conversation entry point. No messages were submitted and the reference provider’s internal AI, routing and live staffing could not be verified. The [support centre](https://hmdpublishing.com/support) also offered support search.

## How it works

The Story House opens an accessible search dialog on public paths allowed in app/customer-search.tsx. The support page uses the same ranking and results. The dialog requests /api/public-search on open without credentials or search terms. The public index uses only allowlisted application content and published CMS summaries. Search text is kept in component state and discarded when the panel closes. Search result links have prefetch disabled. No live chat, email, model download, external API key or transcript storage is involved.

The local nearest-neighbour classifier in lib/customer-search.ts uses three example questions to vote on a query’s likely intent, weighted by similarity. Document frequency weights and a curated vocabulary help rank matching titles, subject tags and excerpts. The interface shows up to four source matches. It never asks a language model to compose facts. Matches can still be incomplete or irrelevant. Verify the linked source and route questions with no published answer to the team.

## Maintaining content

Update prices in lib/pricing.ts, service scopes in lib/service-guide.ts and published summaries through the existing CMS release workflow. Catalogue sources are assembled in lib/customer-index.ts. The fallback text comes from the site when CMS access is unavailable. No private client data or unapproved revision tables are read. Client requests get a link to the sign-in protected support area. Open the panel again to fetch a fresh index.

Review new search examples with node tests/customer-search.mjs 3176. Run the gallery test separately to check the automatically scrolling shelf, keyboard focus and motion preferences. The separate studio film still has native playback controls.
