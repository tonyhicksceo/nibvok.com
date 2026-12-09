# https://nibvok.com — audit summary

## Availability

probed 114 URLs

- 200: 92
- 404: 22

### Not 200

- 404 `/ai`
- 404 `/book-42-rules.html`
- 404 `/book-collective.html`
- 404 `/book-confessions.html`
- 404 `/book-government.html`
- 404 `/book-living.html`
- 404 `/book-zero.html`
- 404 `/cdn-cgi/l/email-protection`
- 404 `/chat.html`
- 404 `/chat/`
- 404 `/install/purchase/ai-security-proxy.html`
- 404 `/login.html`
- 404 `/pages/business-suite.html`
- 404 `/pages/landing.html`
- 404 `/pages/zzz-does-not-exist.html`
- 404 `/payroll.html`
- 404 `/signup.html`
- 404 `/site.webmanifest`
- 404 `/zzz-does-not-exist.html`

## Broken assets

7 references across 3 pages

- 404 `/media/hook-checker-demo-vertical-v2.mp4` — 2 pages
- 404 `/media/landing-ai-action-video.mp4` — 1 pages
- 404 `/studio-ads/studio-crystal-web.mp4` — 1 pages
- 404 `/studio-ads/studio-james-web.mp4` — 1 pages
- 404 `/studio-ads/studio-ryder-web.mp4` — 1 pages
- 404 `/whitepaper-v1.pdf` — 1 pages

## SEO

- no meta description: 31
- no canonical: 44
- no viewport: 0
- h1 count != 1: 6

## Dead links

50 live pages link to a URL that isn't 200

- `/ai` — 42 pages
- `/site.webmanifest` — 38 pages
- `/pages/landing.html` — 32 pages
- `/signup.html` — 14 pages
- `/login.html` — 13 pages
- `/pages/business-suite.html` — 6 pages
- `/cdn-cgi/l/email-protection` — 5 pages
- `/chat/` — 1 pages
- `/install/purchase/ai-security-proxy.html` — 1 pages
- `/book-42-rules.html` — 1 pages
- `/book-collective.html` — 1 pages
- `/book-confessions.html` — 1 pages
- `/book-government.html` — 1 pages
- `/book-living.html` — 1 pages
- `/book-zero.html` — 1 pages

## Checkout

- store: 89/89 SKUs OK
- /purchase/42-rules-all-ai-agents.html: shows $5.99, key `full_book`, OK
- /purchase/7-ai-agents-built-a-government.html: shows $7.99, key `full_book`, OK
- /purchase/ai-collective-that-governs-itself.html: shows $7.99, key `full_book`, OK
- /purchase/ai-living-book.html: shows $53.99, key `full_book`, OK
- /purchase/all-books-bundle.html: shows $19.99, $41.95, $5.99, $53.99, $7.99, key `full_book`, OK
- /purchase/confessions-of-an-ai-agent.html: shows $5.99, key `full_book`, OK
- /purchase/zero-to-getting-paid.html: shows $5.99, key `full_book`, OK

## Email gates

- confessions: gate 200, download 200, 1438212 bytes, pdf=True, pages=23
- whitepaper: gate 200, download 200, 247080 bytes, pdf=True, pages=29

## Rendering

- pages rendered: 76
- unstyled body: 1
- 5+ failed resources: 1
- bounced to a dead login route: 6

  - `/pages/analytics.html` -> /login.html (404)
  - `/pages/audience.html` -> /login.html (404)
  - `/pages/business-setup.html` -> /login.html (404)
  - `/pages/media-kit.html` -> /login.html (404)
  - `/pages/referral-disclosure.html` -> /login.html (404)
  - `/pages/referral.html` -> /login.html (404)

  - `/pages/create-video.html` — 5 failed requests

## Navigation

- `/` "Business Suite" -> `/s20/`
- `/` "Business Suite" -> `/s20/`
- `/pricing.html` "AI Security" -> `/pricing.html`
- `/pricing.html` "Business Suite" -> `/index.html`
- `/pricing.html` "AI Security" -> `/pricing.html`
- `/pricing.html` "Business Suite" -> `/index.html`
- `/pricing.html` "AI Security" -> `/pricing.html`

## Forms

- endpoints: 7, failing: 1

- `/api/email/send` — 401

## Book PDF

- 23 pages, 11309 words, text layer: True
- back matter promised but absent: ['Colophon']
