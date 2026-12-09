# Everything from this session

Built 2026-11-17.

## HFC_Company/ — financial work

Documents, sources, and the interactive view for H F C Company.

    documents/          final deliverables (PDF, XLSX, CSV)
    documents/archive/  superseded versions
    sources/            Python that builds every document
    view/               tabbed statements page

Key figures, Oct 31 2026:
  A/R $296,823.00 · A/P $66,206.08 · Revenue $319,323.00
  Net income $154,207.85 · Assets $310,513.93 · Liabilities $156,306.08

Trial balance proves at $475,981.29 both sides.
Cash $5,890.93 agrees to combined bank balances.

Open items:
  1. $7,800 Natural Cure Service — booked as receivable, confirm direction
  2. Robert Murphy $90,100 has no written note — loan or capital?
  3. $1,500 Signify card + $650 ATM withdrawals unallocated

## nibvok_site/ — editable rebuild of nibvok.com

11 pages, hand-written CSS, no dependencies, no build step.

    index.html            homepage
    pricing.html          3 tiers, consoles, FAQ
    ai-products.html      catalogue, add-ons, FAQ
    payroll.html          Flooring Suite dashboard
    chat.html             SafeChat with blocked-message demo
    book-*.html           six book landing pages
    shared.css            all styles — colors are variables at the top
    shared.js             mobile drawer, dropdowns, FAQ, tabs
    assets/               hero image
    whitepaper.pdf        27-page whitepaper

Run it:

    cd nibvok_site
    python3 -m http.server 8080

## nibvok_original_scrape/ — the raw pull from the live site

Minified Tailwind output, kept for reference. Not for editing.
The chat/ folder is a shell only — its JS bundle 404s publicly.
