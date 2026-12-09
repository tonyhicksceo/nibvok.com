# NIBVOK — Nous redesign (full site replacement)

This branch is the complete redesigned site from Nous. 30 static pages, no build step,
all internal links relative, all external nibvok.com URLs kept where no redesigned page exists yet.

## Route map
- `/` — homepage
- `/agents/` — AI employees (roster)
- `/industries/{slug}/` — 13 industry ruleset pages
- `/dashboard/` — member gate (sign-in)
- `/console/` — governed console
- `/pricing/`, `/downloads/`, `/certification/` (under /pages/), `/whitepaper/`, `/security/` (under /pages/),
  `/contact/`, `/about/`, `/faq/`, legal pages under `/pages/{privacy,terms,refund,disclaimer,content-license}/`

## API calls (already wired)
- `POST https://nibvok.com/api/create-checkout` `{price_key}` -> Stripe redirect (Buy buttons)

## Still external (pending URLs)
catalog, SiteDefender, Gumball case study, Articles, Vuln Disclosure, GitHub repo URL (github.com/nibvok unverified)

## Merging
Merging this branch into main replaces the entire previous site. Old backup folders are intentionally absent.
