# nibvok.com audit toolkit

The scripts used to test nibvok.com. One file, `requests` is the only hard
dependency. `pymupdf` is needed for the `book` and `gates` steps, `playwright`
for the `render` step.

## Install

```bash
pip install requests pymupdf
pip install playwright && playwright install chromium   # only for `render`
```

## Run everything

```bash
python3 nibvok_audit.py all --base https://nibvok.com --out ./audit
```

Runs all 14 steps in order, writing one JSON file per step plus `SUMMARY.md`.

## Run one step

```bash
python3 nibvok_audit.py crawl      # BFS the site from /
python3 nibvok_audit.py probe      # status-code sitemap + crawl + known paths
python3 nibvok_audit.py assets     # every css/js/img/video a live page loads
python3 nibvok_audit.py seo        # title, description, canonical, h1, viewport
python3 nibvok_audit.py links      # which live pages link to a dead URL
python3 nibvok_audit.py headers    # security headers
python3 nibvok_audit.py sitemap    # status of every <loc>
python3 nibvok_audit.py checkout   # Stripe session per SKU and per book page
python3 nibvok_audit.py gates      # email gate -> token -> fetch the PDF
python3 nibvok_audit.py nav        # nav label vs target, catch-all routes
python3 nibvok_audit.py forms      # POST every fetch() endpoint the site uses
python3 nibvok_audit.py book       # pull the book, check TOC vs body
python3 nibvok_audit.py render     # headless browser: does the page actually render
python3 nibvok_audit.py report     # roll the JSON up into SUMMARY.md
```

## What each step actually does

**crawl** — breadth-first from `/`, following internal `href`s, skipping asset
extensions. Records status, byte size, content-type, title, and both internal and
external links per page. Capped at 400 pages.

**probe** — the important one. Builds a URL set from three sources: every `<loc>`
in `sitemap.xml`, every path the crawl found, and a hardcoded list of things a
crawl can never reach (assets, API endpoints, form actions, and deliberately
invalid paths like `/zzz-does-not-exist.html`). Requests them all concurrently
and records the final status after redirects.

The deliberately-invalid paths are the point. Requesting a URL that *should not
exist* tells you whether the server returns an honest 404 or a 520. That single
probe is what identified the root-handler bug — the site was returning 520 for
every unknown root path while `/pages/*` returned proper 404s.

POST-only endpoints are flagged so a GET returning 404/405 isn't reported as an
outage.

**assets** — for every live HTML page, extracts every `src`/`href` pointing at a
css/js/image/font/video/pdf, resolves it absolute, and requests it once
(memoised across pages). Reports which assets 404 and how many pages depend on
each one.

**seo** — per page: title and length, meta description, canonical, viewport,
favicon link, `og:image`, `<h1>` count, image count and how many lack `alt`, form
count, inline script count, every `fetch()` target, and TODO/FIXME/Lorem/
PLACEHOLDER markers.

**links** — cross-references probe results against each live page's links,
resolving relative hrefs against the page's own directory. This is what catches
the `/book-*.html` links: they're written relative, so from `/pricing.html` they
resolve to the root, where nothing exists.

**headers** — HSTS, CSP, X-Content-Type-Options, X-Frame-Options,
Referrer-Policy, Permissions-Policy.

**sitemap** — requests every `<loc>` and reports any that aren't 200.

**checkout** — two different checkout systems exist, so both are tested:

- `/api/payments/checkout` with `{email, product_id}` — the 89-product store.
  Every SKU from `/api/store/catalog` is exercised.
- `/api/create-checkout` with `{price_key}` — the book pages. For each
  `/purchase/*.html` the script scrapes the `price_key` the page sends and the
  prices it displays, then asks the API for that key. If all pages send the same
  key it says so — that's how the $53.99 subscription charging $5.99 surfaced.

**gates** — POSTs an email to `/api/counter/gate`, takes the returned
`download_url`, fetches it, verifies the `%PDF` magic bytes, then opens the file
to count pages, words, and whether the text layer is readable. A 200 with a
broken file passes a status check and fails this one.

**nav** — two checks a crawl misses: nav labels that point somewhere unrelated
("Business Suite" → the homepage), and catch-all routes (a nonsense URL that
returns 200 instead of 404).

**forms** — finds every `fetch('/api/...')` across the site, POSTs a probe body
to each, and reports the response. A 400/422 for a missing required field is
classified as `expected_rejection` — the endpoint working correctly — so it isn't
counted as a failure.

**book** — pulls the book through the gate and checks the file itself: page
count, word count, whether the text layer is real, whether every chapter the TOC
promises exists in the body, and whether back-matter sections the TOC lists
(Index, Colophon) are actually there.

**render** — headless Chromium. For each page it records computed body
background and font, visible text length, `document.styleSheets.length`, every
resource that returned 4xx/5xx, console errors, and whether the page overflows
horizontally. This is the only step that can tell you a page is unstyled or
blank — a 200 status says the HTML arrived, not that anything rendered.

Pages that bounce to a dead login route are separated from genuinely broken
pages, because a redirect to a 404 login page looks identical to an empty page
in a naive check.

**report** — rolls every JSON file into `SUMMARY.md`.

## Notes on the approach

- **Nothing is inferred.** Every finding came from a request that was actually
  made and a response that was actually read.
- **Retest before reporting.** The site changed mid-audit — the root handler went
  from 520 to 404, the asset layer came back, the gates started working. A
  finding is only true as of the run that produced it, which is why every step
  writes a timestamped JSON file you can diff.
- **Check the artifact, not the status.** The gate showed "✓ Access granted" in
  the browser while the API returned 405. The only way to know was to follow the
  token and open the file.
- **Test the negative case.** Requesting a URL that shouldn't exist is as
  informative as requesting one that should.
- **Distinguish "broken" from "correctly rejected."** A form endpoint returning
  422 for a missing field is working. A login route returning 404 is not.

## Output files

```
audit/crawl.json      every page found, with its links
audit/probe.json      status of every URL in the set
audit/assets.json     per-page asset references and which are broken
audit/seo.json        per-page metadata
audit/links.json      per-page dead outbound links
audit/headers.json    security headers
audit/sitemap.json    status of every sitemap entry
audit/checkout.json   store SKUs + book price keys
audit/gates.json      gate tokens and the PDFs behind them
audit/nav.json        nav mismatches + catch-all routes
audit/forms.json      every fetch() endpoint and its response
audit/book.json       book PDF structure and TOC integrity
audit/render.json     headless render results per page
audit/SUMMARY.md      the rollup
```
