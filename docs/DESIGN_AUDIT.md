# Reference redesign

Public source map for https://hmdpublishing.com/ and its sitemap, 27 December 2026. No access to private applications. Only structure and behaviour inform the design. See the route inventory for individual mappings.

## Direction

The original Story House palette uses forest #123f36, ink #123d35, paper #faf6ed and terracotta #b34421. A light terracotta tint #ffb89b keeps highlighted type legible over the dark shelf film. DM Sans leads the hero and navigation. Newsreader remains on the wordmark and book excerpts. The desktop heading changes its final phrase every four seconds. Mobile centres the ending below the fixed first line. CMS titles replace the full composition. The decorative background has no playback controls. The separate studio film retains native controls. The spotlight resumes after a swipe, and reduced motion disables automatic movement.

    [mark    services  work  pricing  tools  resources      consultation]
    [author promise + actions            | two-step enquiry             ]
    [editing               | design               | publishing          ]
    [custom motion study of three jackets          | studio introduction]

A centred splash screen would push the brief below the fold. Use a split opening, stack on phones, keep full service detail, proof, process, tools and answers reachable without a carousel. Use concept covers instead of unapproved client imagery. Do not import prices, reviews, contacts, video or seasonal promotions.

## Work map

1. STRUCT-0004–0018 header, enquiry, service entry, original film, work, pricing, tools, guides and FAQ.
2. Education tools and AI workflows with local document handling. No third-party manuscript uploads.
3. Extend the current revision CMS and review public equivalents, integration dependencies and gaps.
4. Validate behaviour, accessible layouts, source coverage and deployment boundaries.

## What was checked

The inventory in [REFERENCE_ROUTES.csv](REFERENCE_ROUTES.csv) covers 409 public sitemap paths plus /book, the portfolio index on its subdomain and one example of the package checkout. These were read-only HTTP requests. The homepage was also inspected as a rendered layout with external pictures and media blocked. The CSV counts headings and named or typed controls in the initial markup, capped at 35 per category. Counts may include responsive duplicates or script fragments and miss controls inserted by JavaScript. All 412 returned HTTP 200. This is an inventory, not a manual review of every sentence, a crawl of every external site, or proof of a working purchase.

| Reference area | Story House equivalent | Deliberate limits |
| --- | --- | --- |
| Navigation, opening and quick links | Grouped service navigation, pricing, tools, quote and consultation. Seventeen service pages share the two-step form. | No invented numbers, ratings, seasonal countdowns, social accounts, offices or phone lines. No tracking cookies added. |
| First-step email and form | Step one holds the email in React. The second step uses the existing consent, idempotency and receipt handling. | No abandoned-form collection, email reminders or automatic signup. |
| Services and checkout | Four-way scope switcher and 17 quote routes. Consultation requests reach the existing intake workflow. | No public fixed pricing, charges, calendar reservations, or ISBN sales. Unconfirmed services are mapped to general contact. |
| Film and portfolio | Separate local 12 s silent H.264 film, accessible text description, native controls, three original portrait covers, studio samples, category filters and before / after editing demo. | No third-party video, reviews, authors or images. Owner permission still required for replacement work. |
| About, teams, reviews and journal | About page, permission-gated publication collections and versioned copy. | No replicated staff, vacancies, article archives, testimonials, case studies or lead magnets. |
| Resource, support and delivery | Existing author guides, new search over approved FAQ text, consultation and authenticated project support. | No separate community, external help centre, or automatic deletion. |
| CMS | Existing Supabase /admin/copy flow with editorial review, admin approval, release, scheduling, withdrawal and version history. Added film copy, tools directory, 26 tool targets and support. Home comparison reads package revisions. AI suggestions do not publish. | Public markup cannot establish HMD’s admin screens, private logic, analytics or model configuration. Media are repo assets. No database changes. |

## Tool coverage

The searchable /tools library has 26 entries. The same number of entries does not imply exact parity. Country and genre landing pages are consolidated. File operations are local and intended for text proofs, not certification. No protected file unlocking is provided.

- Draft analysis counts words, paragraphs, pace, long sentences, placeholders, repeated words and spacing. These checks do not certify editorial quality.
- The optional browser LanguageModel interface runs only on explicit request. Supported browsers may offer an additional model download after confirmation. The first 5,000 characters are used for drafting ideas, metadata planning, manuscript feedback, ebook structure or CMS suggestions. Outputs require human review. Templates and calculators work without AI. No server model, remote manuscript transfer or bookstore scraping.
- Six calculators use author-supplied assumptions. Rates, fees, taxes, availability, dimensions and regional requirements require confirmation. Keyword and shelf suggestions are planning aids without live marketplace data.
- ISBN checksum and EAN-13 output, an external Open Library lookup link, QR and cover presentation PNG exports and a credit block are available. These do not issue ISBNs or verify legal rights.
- Plain-text DOCX extraction, English EPUB assembly and navigation, selected package checks, an EPUB text proof and PDF text to DOCX are implemented. No OCR, layout preservation, automated EPUB repair, comprehensive EPUBCheck or platform submission. Use simple unprotected documents under 8 MB. Check proof character coverage and chapter order before sharing.

## Replacement and review

Use approved 2:3 images in public/study-0.webp through public/study-2.webp. Update corresponding alternative text in app/page.tsx. Replace public/studio.mp4 and its matching 16:9 public/studio.jpg together and review home/film in the CMS. Provide captions if adding speech. The silent film is not preloaded. Keep samples identified as concepts. The original artwork remains on the portfolio example and share metadata. See [film source](STUDIO_FILM.md).

Owner decisions remain in [OWNER_INPUTS.md](OWNER_INPUTS.md). No private service was accessed, and no account registration, paid transaction or external message was attempted during reference review.

## Studio and spotlight follow-up

Reviewed the live homepage spotlight and portfolio at desktop and phone widths and inspected a portfolio detail view. The Story House uses an edge-to-edge moving cover row between process and pricing, a consultation panel and a separate white portfolio with mixed single and double column designs. Title pages include related work and service-specific enquiries. The reference publication statistics, retail identifiers, author credits and client assets are excluded. The published book catalogue remains permission-controlled. See STUDIO_ART.md for artwork provenance.
