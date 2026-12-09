#!/usr/bin/env python3
"""
nibvok_audit.py — the toolkit used to test nibvok.com.

One file, no dependencies beyond `requests`. Every check writes JSON so runs
can be diffed against each other.

    python3 nibvok_audit.py crawl      # walk the site from the homepage
    python3 nibvok_audit.py probe      # status-code every URL (sitemap + crawl + seeds)
    python3 nibvok_audit.py assets     # every <link>/<script>/<img> on every live page
    python3 nibvok_audit.py seo        # title/description/canonical/h1/viewport/og
    python3 nibvok_audit.py links      # which live pages link to a dead URL
    python3 nibvok_audit.py headers    # security headers
    python3 nibvok_audit.py sitemap    # status of every <loc> in sitemap.xml
    python3 nibvok_audit.py checkout   # Stripe session per store SKU + per book page
    python3 nibvok_audit.py gates      # email-gate POST -> download token -> fetch PDF
    python3 nibvok_audit.py report     # roll everything up into one summary

Options:
    --base https://nibvok.com     site to test
    --out  ./audit                where JSON goes
    --workers 10                  concurrency
"""

import argparse
import json
import os
import re
import sys
import time
import urllib.parse
from collections import Counter, deque
from concurrent.futures import ThreadPoolExecutor

import requests

UA = ("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36")
HEAD = {"User-Agent": UA}
TIMEOUT = 25

# Paths that are never pages: don't crawl into them, don't count them as broken.
ASSET_EXT = re.compile(
    r"\.(png|jpe?g|webp|gif|svg|ico|css|js|mjs|woff2?|ttf|otf|eot|mp4|webm|mov|"
    r"mp3|wav|zip|gz|tar|pdf|xml|txt|json|webmanifest)$", re.I)


# --------------------------------------------------------------------------- io
def save(outdir, name, data):
    os.makedirs(outdir, exist_ok=True)
    path = os.path.join(outdir, name)
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(data, fh, indent=1, ensure_ascii=False)
    return path


def load(outdir, name):
    path = os.path.join(outdir, name)
    if not os.path.exists(path):
        sys.exit(f"missing {path} — run the step that produces it first")
    with open(path, encoding="utf-8") as fh:
        return json.load(fh)


def get(url, **kw):
    kw.setdefault("headers", HEAD)
    kw.setdefault("timeout", TIMEOUT)
    return requests.get(url, **kw)


def title_of(html):
    m = re.search(r"<title[^>]*>(.*?)</title>", html, re.S | re.I)
    return re.sub(r"\s+", " ", m.group(1)).strip() if m else ""


def meta(html, attr, value):
    """Content of <meta name|property=value content=...>."""
    pat = (r'<meta[^>]+' + attr + r'=["\']' + re.escape(value) +
           r'["\'][^>]*content=["\']([^"\']*)')
    m = re.search(pat, html, re.I)
    if not m:  # attribute order can be reversed
        pat2 = (r'<meta[^>]+content=["\']([^"\']*)["\'][^>]*' + attr +
                r'=["\']' + re.escape(value) + r'["\']')
        m = re.search(pat2, html, re.I)
    return m.group(1).strip() if m else ""


# ------------------------------------------------------------------------ crawl
def cmd_crawl(base, outdir, workers, **_):
    """Breadth-first walk of internal links from the homepage."""
    seen, queue, rows = {}, deque(["/"]), []

    while queue and len(seen) < 400:
        path = queue.popleft()
        if path in seen:
            continue
        seen[path] = True
        url = urllib.parse.urljoin(base, path)
        try:
            r = get(url)
        except Exception as exc:
            rows.append({"path": path, "code": "ERR", "error": str(exc)[:120]})
            continue

        ctype = r.headers.get("content-type", "")
        body = r.text if "html" in ctype else ""
        internal, external = set(), set()
        if body:
            for href in re.findall(r'href=["\']([^"\']+)["\']', body, re.I):
                if href.startswith(("mailto:", "tel:", "javascript:", "#", "data:")):
                    continue
                full = urllib.parse.urljoin(url, href)
                if not full.startswith(base):
                    external.add(full)
                    continue
                p = urllib.parse.urlparse(full).path or "/"
                internal.add(p)
                if p not in seen and not ASSET_EXT.search(p):
                    queue.append(p)

        rows.append({
            "path": path, "code": r.status_code, "bytes": len(r.content),
            "ctype": ctype.split(";")[0], "title": title_of(body),
            "internal_links": sorted(internal), "external_links": sorted(external),
        })

    save(outdir, "crawl.json", rows)
    print(f"crawled {len(rows)}  {dict(Counter(str(r['code']) for r in rows))}")
    for r in rows:
        if r["code"] != 200:
            print(f"  {r['code']}  {r['path']}")


# ------------------------------------------------------------------------ probe
def cmd_probe(base, outdir, workers, **_):
    """Status-code every URL we can name: sitemap, crawl results, plus seeds."""
    seeds = set()

    try:
        sm = get(base + "/sitemap.xml").text
        for u in re.findall(r"<loc>([^<]+)</loc>", sm):
            seeds.add(urllib.parse.urlparse(u).path or "/")
    except Exception as exc:
        print("sitemap unreadable:", exc)

    for name in ("crawl.json", "crawl_old.json"):
        try:
            for row in load(outdir, name):
                seeds.add(row["path"])
        except SystemExit:
            pass

    # Things a crawl can't reach: assets, APIs, form actions, known-broken paths.
    # POST-only endpoints answer GET with 404/405 by design; probe() flags them
    # so they don't get reported as outages.
    seeds.update([
        "/", "/robots.txt", "/sitemap.xml", "/site.webmanifest",
        "/favicon.ico", "/favicon.svg", "/apple-touch-icon.png",
        "/shared.css", "/js/load-nav.js", "/css/nibvok-theme.css",
        "/assets/css/styles.css", "/chat/shared.css", "/chat/shared.js",
        "/api/health", "/api/store/catalog", "/api/pricing/plans",
        "/api/pricing/add-ons", "/api/counter/gate", "/api/email/send",
        "/api/create-checkout", "/api/payments/checkout",
        "/zzz-does-not-exist.html", "/pages/zzz-does-not-exist.html",
    ])

    seeds = sorted(s for s in seeds if s.startswith("/"))
    POST_ONLY = {"/api/create-checkout", "/api/payments/checkout",
                 "/api/counter/gate", "/api/email/send", "/api/counter/verify-dl"}

    def one(path):
        url = base + path
        try:
            r = get(url, allow_redirects=True)
            return {
                "path": path, "code": r.status_code,
                "post_only": path in POST_ONLY,
                "final": urllib.parse.urlparse(r.url).path or "/",
                "redirected": (urllib.parse.urlparse(r.url).path or "/") != path,
                "bytes": len(r.content),
                "ctype": r.headers.get("content-type", "").split(";")[0],
                "title": title_of(r.text) if "html" in r.headers.get("content-type", "") else "",
            }
        except Exception as exc:
            return {"path": path, "code": "ERR", "error": str(exc)[:120]}

    with ThreadPoolExecutor(max_workers=workers) as ex:
        rows = list(ex.map(one, seeds))

    save(outdir, "probe.json", rows)
    print(f"probed {len(rows)}  {dict(Counter(str(r['code']) for r in rows))}")
    for r in rows:
        if r["code"] != 200:
            if r.get("post_only"):
                print(f"  (POST-only, GET {r['code']})  {r['path']}")
                continue
            extra = f" -> {r['final']}" if r.get("redirected") else ""
            print(f"  {r['code']}  {r['path']}{extra}")


# ----------------------------------------------------------------------- assets
def cmd_assets(base, outdir, workers, **_):
    """Every stylesheet, script, image and media file referenced by a live page."""
    pages = [r["path"] for r in load(outdir, "probe.json")
             if r["code"] == 200 and r["ctype"] == "text/html"]

    cache = {}

    def status(url):
        if url in cache:
            return cache[url]
        try:
            cache[url] = get(url, stream=True).status_code
        except Exception:
            cache[url] = "ERR"
        return cache[url]

    def one(path):
        url = base + path
        try:
            html = get(url).text
        except Exception as exc:
            return {"path": path, "error": str(exc)[:80]}

        refs = set()
        for m in re.findall(
                r'(?:src|href)=["\']([^"\']+\.(?:css|js|mjs|png|jpe?g|webp|gif|svg|ico|'
                r'woff2?|ttf|mp4|webm|mp3|pdf))["\']', html, re.I):
            refs.add(urllib.parse.urljoin(url, m))

        broken = []
        for ref in sorted(refs):
            if not ref.startswith(base):
                continue
            code = status(ref)
            if code != 200:
                broken.append({"asset": ref.replace(base, ""), "code": code})

        return {"path": path, "refs": len(refs), "broken": broken}

    with ThreadPoolExecutor(max_workers=workers) as ex:
        rows = list(ex.map(one, pages))

    save(outdir, "assets.json", rows)

    tally = Counter()
    for row in rows:
        for b in row.get("broken", []):
            tally[(b["asset"], b["code"])] += 1
    pages_hit = sum(1 for r in rows if r.get("broken"))

    print(f"pages checked: {len(rows)}   pages with a broken asset: {pages_hit}")
    print(f"broken references: {sum(tally.values())}")
    for (asset, code), n in tally.most_common(30):
        print(f"  {code}  {n:>3} pages  {asset}")


# -------------------------------------------------------------------------- seo
def cmd_seo(base, outdir, workers, **_):
    pages = [r["path"] for r in load(outdir, "probe.json")
             if r["code"] == 200 and r["ctype"] == "text/html"]

    def one(path):
        try:
            r = get(base + path)
        except Exception as exc:
            return {"path": path, "error": str(exc)[:80]}
        h = r.text
        return {
            "path": path,
            "title": title_of(h),
            "title_len": len(title_of(h)),
            "description": meta(h, "name", "description"),
            "canonical": bool(re.search(r'rel=["\']canonical', h, re.I)),
            "viewport": bool(re.search(r'name=["\']viewport', h, re.I)),
            "favicon": bool(re.search(r'rel=["\'](?:shortcut )?icon', h, re.I)),
            "og_image": bool(re.search(r'property=["\']og:image', h, re.I)),
            "h1": len(re.findall(r"<h1[\s>]", h, re.I)),
            "imgs": len(re.findall(r"<img[\s>]", h, re.I)),
            "imgs_no_alt": len(re.findall(r"<img(?![^>]*\balt=)[^>]*>", h, re.I)),
            "forms": len(re.findall(r"<form[\s>]", h, re.I)),
            "inline_scripts": len(re.findall(r"<script(?![^>]*\bsrc=)[^>]*>", h, re.I)),
            "fetch_calls": sorted(set(re.findall(r"fetch\(\s*['\"]([^'\"]+)", h))),
            "markers": sorted(set(re.findall(
                r"\b(TODO|FIXME|Lorem ipsum|PLACEHOLDER|Coming soon)\b", h))),
        }

    with ThreadPoolExecutor(max_workers=workers) as ex:
        rows = list(ex.map(one, pages))

    save(outdir, "seo.json", rows)
    n = len(rows)
    print(f"pages: {n}")
    print(f"  no meta description : {sum(1 for r in rows if not r.get('description'))}")
    print(f"  no canonical        : {sum(1 for r in rows if not r.get('canonical'))}")
    print(f"  no viewport         : {sum(1 for r in rows if not r.get('viewport'))}")
    print(f"  no favicon link     : {sum(1 for r in rows if not r.get('favicon'))}")
    print(f"  no og:image         : {sum(1 for r in rows if not r.get('og_image'))}")
    print(f"  images missing alt  : {sum(r.get('imgs_no_alt', 0) for r in rows)}")
    bad_h1 = [(r["path"], r["h1"]) for r in rows if r.get("h1") != 1]
    if bad_h1:
        print(f"  h1 count != 1       : {len(bad_h1)}")
        for p, c in bad_h1[:15]:
            print(f"      {c} h1  {p}")


# ------------------------------------------------------------------------ links
def cmd_links(base, outdir, workers, **_):
    """Which live pages point at a URL that isn't 200."""
    probe = load(outdir, "probe.json")
    dead = {r["path"] for r in probe if r["code"] != 200}
    live = [r["path"] for r in probe if r["code"] == 200 and r["ctype"] == "text/html"]

    def one(path):
        try:
            html = get(base + path).text
        except Exception:
            return None
        targets = set()
        for href in re.findall(r'href=["\']([^"\']+)["\']', html, re.I):
            if href.startswith(("http", "mailto:", "tel:", "#", "javascript:", "data:")):
                continue
            if href.startswith("/"):
                targets.add(href)
            else:
                # resolve relative to the page's own directory
                targets.add(urllib.parse.urljoin(base + path, href).replace(base, ""))
        hits = sorted(t for t in targets if t in dead)
        return {"path": path, "dead_links": hits} if hits else None

    with ThreadPoolExecutor(max_workers=workers) as ex:
        rows = [r for r in ex.map(one, live) if r]

    save(outdir, "links.json", rows)
    tally = Counter()
    for row in rows:
        for d in row["dead_links"]:
            tally[d] += 1

    print(f"live pages: {len(live)}   linking to a dead URL: {len(rows)}")
    print("most-referenced dead targets:")
    for target, n in tally.most_common(20):
        print(f"  {n:>3} pages  {target}")


# ---------------------------------------------------------------------- headers
def cmd_headers(base, outdir, workers=10, **_):
    want = ["strict-transport-security", "content-security-policy",
            "x-content-type-options", "x-frame-options", "referrer-policy",
            "permissions-policy"]
    r = get(base + "/")
    have = {h: r.headers.get(h) for h in want}
    save(outdir, "headers.json", have)
    for h in want:
        print(f"  {'OK  ' if have[h] else 'MISS'}  {h}"
              + (f": {have[h][:70]}" if have[h] else ""))


# ---------------------------------------------------------------------- sitemap
def cmd_sitemap(base, outdir, workers, **_):
    try:
        xml = get(base + "/sitemap.xml").text
    except Exception as exc:
        sys.exit(f"sitemap unreadable: {exc}")
    urls = re.findall(r"<loc>([^<]+)</loc>", xml)

    def one(u):
        try:
            return {"url": u, "code": get(u, allow_redirects=True).status_code}
        except Exception:
            return {"url": u, "code": "ERR"}

    with ThreadPoolExecutor(max_workers=workers) as ex:
        rows = list(ex.map(one, urls))

    save(outdir, "sitemap.json", rows)
    bad = [r for r in rows if r["code"] != 200]
    print(f"sitemap entries: {len(rows)}   not 200: {len(bad)}")
    for r in bad:
        print(f"  {r['code']}  {r['url']}")


# --------------------------------------------------------------------- checkout
def cmd_checkout(base, outdir, workers=10, **_):
    """
    Two different checkout systems live on this site:
      /api/payments/checkout  {email, product_id}  — the 89-product store
      /api/create-checkout    {price_key}          — the book pages
    This checks both, and reports what each book page actually asks Stripe for.
    """
    result = {"store": [], "books": []}

    # --- store: every SKU in the live catalog
    try:
        catalog = get(base + "/api/store/catalog").json()["products"]
    except Exception as exc:
        sys.exit(f"catalog unreadable: {exc}")

    for p in catalog:
        try:
            r = requests.post(base + "/api/payments/checkout",
                              json={"email": "audit@example.com", "product_id": p["sku"]},
                              headers=HEAD, timeout=TIMEOUT)
            ok = r.status_code == 200 and r.json().get("success") is True
            result["store"].append({"sku": p["sku"], "price": p["price"],
                                    "status": r.status_code, "ok": ok})
        except Exception as exc:
            result["store"].append({"sku": p["sku"], "status": "ERR", "ok": False,
                                    "error": str(exc)[:80]})
        time.sleep(0.1)

    # --- books: read the price_key each page sends, then ask the API for it
    try:
        home = get(base + "/").text
        pages = sorted(set(re.findall(r'href="(purchase/[^"]+\.html)"', home)))
    except Exception:
        pages = []

    for rel in pages:
        url = urllib.parse.urljoin(base + "/", rel)
        try:
            html = get(url).text
        except Exception:
            continue
        keys = re.findall(r"price_key:\s*'([^']+)'", html)
        shown = sorted(set(re.findall(r"\$[\d,]+(?:\.\d{2})?", html)))
        key = keys[0] if keys else None
        entry = {"page": "/" + rel, "price_key": key, "prices_shown": shown}

        if key:
            try:
                r = requests.post(base + "/api/create-checkout",
                                  json={"price_key": key}, headers=HEAD, timeout=TIMEOUT)
                body = r.json()
                entry["status"] = r.status_code
                entry["ok"] = body.get("success") is True
                entry["detail"] = body.get("detail") or ""
                entry["checkout_url"] = (body.get("url") or "")[:60]
            except Exception as exc:
                entry["status"] = "ERR"
                entry["ok"] = False
                entry["detail"] = str(exc)[:80]
        result["books"].append(entry)
        time.sleep(0.2)

    save(outdir, "checkout.json", result)

    good = sum(1 for r in result["store"] if r["ok"])
    print(f"store: {good}/{len(result['store'])} SKUs create a Stripe session")
    for r in result["store"]:
        if not r["ok"]:
            print(f"  FAIL  {r['sku']}  {r.get('status')}")

    print()
    print("books — what the page advertises vs the key it sends:")
    for b in result["books"]:
        flag = "OK  " if b.get("ok") else "FAIL"
        print(f"  {flag}  {b['page']}")
        print(f"        shows {', '.join(b['prices_shown']) or '(none)'}"
              f"   sends price_key={b['price_key']!r}")
        if not b.get("ok"):
            print(f"        {b.get('detail')}")

    keys = {b["price_key"] for b in result["books"] if b.get("price_key")}
    if len(keys) == 1 and len(result["books"]) > 1:
        print()
        print(f"  !! all {len(result['books'])} book pages send the same key "
              f"({keys.pop()!r}) — every button charges the same product")


# ------------------------------------------------------------------------- gates
def cmd_gates(base, outdir, workers=10, **_):
    """POST the email gate, follow the token, confirm a real PDF comes back."""
    rows = []
    for resource in ("confessions", "whitepaper"):
        entry = {"resource": resource}
        try:
            r = requests.post(base + "/api/counter/gate",
                              json={"email": "audit@example.com", "resource": resource},
                              headers=HEAD, timeout=TIMEOUT)
            entry["gate_status"] = r.status_code
            body = r.json()
            entry["ok"] = body.get("ok") is True
            url = body.get("download_url")
            entry["download_url"] = url
            if url:
                d = get(urllib.parse.urljoin(base, url))
                entry["download_status"] = d.status_code
                entry["download_bytes"] = len(d.content)
                entry["content_type"] = d.headers.get("content-type", "")
                entry["is_pdf"] = d.content[:4] == b"%PDF"
                if entry["is_pdf"]:
                    try:
                        import fitz
                        doc = fitz.open(stream=d.content, filetype="pdf")
                        entry["pages"] = doc.page_count
                        entry["words"] = sum(len(doc[i].get_text().split())
                                             for i in range(doc.page_count))
                        entry["text_layer"] = len(doc[1].get_text()) > 200
                    except Exception:
                        pass
        except Exception as exc:
            entry["ok"] = False
            entry["error"] = str(exc)[:100]
        rows.append(entry)

    save(outdir, "gates.json", rows)
    for e in rows:
        print(f"  {e['resource']}: gate={e.get('gate_status')} "
              f"download={e.get('download_status')} "
              f"{e.get('download_bytes', 0)} bytes "
              f"pdf={e.get('is_pdf')} "
              f"pages={e.get('pages', '?')} "
              f"text_layer={e.get('text_layer', '?')}")


# ------------------------------------------------------------------------ render
def cmd_render(base, outdir, workers=10, **_):
    """
    Headless-browser checks. A status code says the HTML arrived; this says
    whether the page actually renders. Needs playwright:
        pip install playwright && playwright install chromium
    """
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        sys.exit("needs playwright: pip install playwright && playwright install chromium")

    pages = [r["path"] for r in load(outdir, "probe.json")
             if r["code"] == 200 and r["ctype"] == "text/html"]
    # sample if the site is large
    pages = pages[:80]

    rows = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for path in pages:
            ctx = browser.new_context(viewport={"width": 1280, "height": 900})
            page = ctx.new_page()
            failed, console = [], []
            page.on("response", lambda r: failed.append(
                {"url": r.url.replace(base, ""), "status": r.status})
                if r.status >= 400 else None)
            page.on("console", lambda m: console.append(m.text[:160])
                    if m.type == "error" else None)
            try:
                page.goto(base + path, wait_until="load", timeout=30000)
                page.wait_for_timeout(600)
                info = page.evaluate("""() => ({
                    sheets: document.styleSheets.length,
                    bodyBg: getComputedStyle(document.body).backgroundColor,
                    bodyFont: getComputedStyle(document.body).fontFamily,
                    textLen: document.body.innerText.length,
                    scrollW: document.documentElement.scrollWidth,
                    viewportW: window.innerWidth
                })""")
                info["console"] = console[:8]
                info.update({"path": path, "failed": failed})
                rows.append(info)
            except Exception as exc:
                rows.append({"path": path, "error": str(exc)[:100]})
            finally:
                ctx.close()
        browser.close()

    save(outdir, "render.json", rows)

    # A page that bounces to a login route which doesn't exist looks "empty" in
    # a render check. Separate that from a genuinely broken page.
    bounced = [r for r in rows
               if r.get("textLen", 0) < 200
               and any(f["url"].endswith(("login.html", "signup.html", "sign-in/"))
                       and f["status"] >= 400 for f in r.get("failed", []))]
    unstyled = [r for r in rows if r.get("bodyBg") in ("rgba(0, 0, 0, 0)", "transparent")
                and r not in bounced]
    heavy = [r for r in rows if len(r.get("failed", [])) >= 5]
    empty = [r for r in rows if r.get("textLen", 0) < 200 and r not in bounced]
    overflow = [r for r in rows if r.get("scrollW", 0) > r.get("viewportW", 0) + 2]

    print(f"rendered {len(rows)} pages")
    print(f"  unstyled body (transparent bg) : {len(unstyled)}")
    for r in unstyled[:12]:
        print(f"      {r['path']}")
    print(f"  5+ failed resources            : {len(heavy)}")
    for r in heavy[:12]:
        print(f"      {r['path']}  ({len(r['failed'])} failed)")
    print(f"  bounced to a dead login route  : {len(bounced)}")
    for r in bounced[:15]:
        print(f"      {r['path']}  -> {r['failed'][0]['url']} ({r['failed'][0]['status']})")
    print(f"  near-empty text                : {len(empty)}")
    for r in empty[:12]:
        note = ("  <- " + r["console"][0][:90]) if r.get("console") else ""
        print(f"      {r['path']}  ({r.get('textLen')} chars){note}")
    print(f"  horizontal overflow            : {len(overflow)}")
    for r in overflow[:12]:
        print(f"      {r['path']}  scrollW={r['scrollW']} vw={r['viewportW']}")


# --------------------------------------------------------------------------- nav
def cmd_nav(base, outdir, workers=10, **_):
    """
    Two checks a crawl misses:
      1. nav label vs where it actually goes
      2. catch-all routes — a URL that should 404 but returns 200
    """
    result = {"mismatches": [], "catch_all": []}

    # --- 1. label vs target on the main nav
    for page_path in ("/", "/pricing.html", "/ai-products.html"):
        try:
            html = get(base + page_path).text
        except Exception:
            continue
        for m in re.finditer(r'<a[^>]+href=["\']([^"\']+)["\'][^>]*>([^<]{2,40})</a>', html):
            href, label = m.group(1), m.group(2).strip()
            if not label or href.startswith(("#", "http", "mailto", "tel")):
                continue
            low = label.lower()
            # a nav label that names a product but points at an unrelated page
            if low in ("ai security", "business suite", "studio", "chat", "whitepaper"):
                target = urllib.parse.urljoin(base + page_path, href).replace(base, "")
                expected = {"ai security": "security", "business suite": "suite",
                            "studio": "studio", "chat": "chat",
                            "whitepaper": "whitepaper"}[low]
                if expected not in target.lower():
                    result["mismatches"].append(
                        {"page": page_path, "label": label, "href": target})

    # --- 2. catch-all: nonsense paths that return 200
    probes = ["/chat/zzz-not-a-page", "/chat/foo/bar", "/pages/zzz-not-a-page",
              "/zzz-not-a-page", "/zzz-not-a-page.html"]
    for path in probes:
        try:
            r = get(base + path, allow_redirects=True)
            if r.status_code == 200:
                result["catch_all"].append({"path": path, "code": 200,
                                            "title": title_of(r.text),
                                            "bytes": len(r.content)})
        except Exception:
            pass

    save(outdir, "nav.json", result)

    print(f"nav label/target mismatches: {len(result['mismatches'])}")
    for m in result["mismatches"][:15]:
        print(f"  {m['page']}  \"{m['label']}\" -> {m['href']}")
    print(f"catch-all routes (200 for a nonsense URL): {len(result['catch_all'])}")
    for c in result["catch_all"]:
        print(f"  {c['path']}  -> \"{c['title']}\" ({c['bytes']} bytes)")


# ------------------------------------------------------------------------- forms
def cmd_forms(base, outdir, workers=10, **_):
    """Submit every form action found on the site and report what comes back."""
    pages = [r["path"] for r in load(outdir, "probe.json")
             if r["code"] == 200 and r["ctype"] == "text/html"]
    # probe.json only covers the URL set; crawl.json has every page actually linked
    try:
        pages += [r["path"] for r in load(outdir, "crawl.json")
                  if r.get("code") == 200 and "html" in r.get("ctype", "")]
    except SystemExit:
        pass
    pages = sorted(set(pages))

    actions = {}
    for path in pages:
        try:
            html = get(base + path).text
        except Exception:
            continue
        for m in re.finditer(r"fetch\(\s*['\"]([/][^'\"]+)['\"]", html):
            actions.setdefault(m.group(1), []).append(path)

    rows = []
    for action, sources in sorted(actions.items()):
        entry = {"action": action, "used_by": sources[:5], "used_by_count": len(sources)}
        try:
            r = requests.post(urllib.parse.urljoin(base, action),
                              json={"email": "audit@example.com", "name": "Audit",
                                    "message": "automated audit probe",
                                    "subject": "audit", "type": "contact",
                                    "resource": "confessions"},
                              headers=HEAD, timeout=TIMEOUT)
            entry["status"] = r.status_code
            entry["response"] = r.text[:200]
            entry["ok"] = r.status_code < 400
            # 400/422 for a body missing required fields is the endpoint working
            # correctly, not a failure. Flag it so it isn't reported as broken.
            entry["expected_rejection"] = (
                r.status_code in (400, 422)
                and any(k in r.text.lower() for k in
                        ("field required", "consent is required", "unknown price_key")))
        except Exception as exc:
            entry["status"] = "ERR"
            entry["error"] = str(exc)[:100]
            entry["ok"] = False
        rows.append(entry)

    save(outdir, "forms.json", rows)

    print(f"form/API endpoints referenced by a fetch(): {len(rows)}")
    for r in rows:
        if r.get("ok"):
            flag = "OK  "
        elif r.get("expected_rejection"):
            flag = "OK* "
        else:
            flag = "FAIL"
        print(f"  {flag}  {r['status']}  {r['action']}  (used by {r['used_by_count']} pages)")
        if not r.get("ok") and not r.get("expected_rejection"):
            print(f"        {r.get('response', r.get('error', ''))[:120]}")
    print()
    print("  OK* = rejected the probe body for a missing field, which is correct")


# -------------------------------------------------------------------------- book
def cmd_book(base, outdir, workers=10, **_):
    """
    Pull the book through the gate and check the file itself: does the table of
    contents match the body, is the text layer real, how long is it.
    """
    try:
        import fitz
    except ImportError:
        sys.exit("needs pymupdf: pip install pymupdf")

    r = requests.post(base + "/api/counter/gate",
                      json={"email": "audit@example.com", "resource": "confessions"},
                      headers=HEAD, timeout=TIMEOUT)
    body = r.json()
    if not body.get("ok"):
        sys.exit(f"gate refused: {body}")

    pdf = get(urllib.parse.urljoin(base, body["download_url"]))
    doc = fitz.open(stream=pdf.content, filetype="pdf")
    full = "\n".join(doc[i].get_text() for i in range(doc.page_count))

    # split the TOC region from the body
    marker = re.search(r"^FOREWORD", full, re.M)
    toc = full[:marker.start()] if marker else ""
    bodytext = full[marker.start():] if marker else full

    # every "Chapter N" the TOC promises vs what the body delivers
    toc_ch = sorted({int(n) for n in re.findall(r"Chapter (\d+)", toc)})
    body_ch = sorted({int(n) for n in re.findall(r"^Chapter (\d+)", bodytext, re.M)})

    # back-matter headings the TOC lists
    back = ["Epilogue", "Appendix A", "Appendix B", "Appendix C",
            "Glossary", "Acknowledgments", "About the Author", "Index", "Colophon"]
    missing_back = [b for b in back
                    if b.lower() in toc.lower() and b.lower() not in bodytext.lower()]

    result = {
        "pages": doc.page_count,
        "words": len(full.split()),
        "text_layer": len(doc[1].get_text()) > 200,
        "toc_chapters": toc_ch,
        "body_chapters": body_ch,
        "chapters_missing_from_body": sorted(set(toc_ch) - set(body_ch)),
        "chapters_not_in_toc": sorted(set(body_ch) - set(toc_ch)),
        "back_matter_promised_but_absent": missing_back,
        "title": doc[0].get_text().strip()[:120],
    }
    save(outdir, "book.json", result)

    print(f"pages {result['pages']}  words {result['words']}  "
          f"text layer: {result['text_layer']}")
    print(f"chapters in TOC: {len(toc_ch)}   in body: {len(body_ch)}")
    if result["chapters_missing_from_body"]:
        print(f"  promised but absent: {result['chapters_missing_from_body']}")
    if result["chapters_not_in_toc"]:
        print(f"  in body but not listed: {result['chapters_not_in_toc']}")
    if missing_back:
        print(f"  back matter promised but absent: {missing_back}")


# ------------------------------------------------------------------------ report
def cmd_report(base, outdir, workers=10, **_):
    def try_load(name):
        try:
            return load(outdir, name)
        except SystemExit:
            return None

    probe = try_load("probe.json") or []
    assets = try_load("assets.json") or []
    seo = try_load("seo.json") or []
    links = try_load("links.json") or []
    checkout = try_load("checkout.json") or {}
    gates = try_load("gates.json") or []
    render = try_load("render.json") or []
    nav = try_load("nav.json") or {}
    forms = try_load("forms.json") or []
    book = try_load("book.json") or {}

    lines = [f"# {base} — audit summary", ""]

    if probe:
        c = Counter(str(r["code"]) for r in probe)
        lines += ["## Availability", "", f"probed {len(probe)} URLs", ""]
        for code, n in c.most_common():
            lines.append(f"- {code}: {n}")
        lines.append("")
        bad = [r for r in probe if r["code"] != 200 and not r.get("post_only")]
        if bad:
            lines.append("### Not 200")
            lines.append("")
            for r in bad:
                lines.append(f"- {r['code']} `{r['path']}`")
            lines.append("")

    if assets:
        tally = Counter()
        for row in assets:
            for b in row.get("broken", []):
                tally[(b["asset"], b["code"])] += 1
        lines += ["## Broken assets", "",
                  f"{sum(tally.values())} references across "
                  f"{sum(1 for r in assets if r.get('broken'))} pages", ""]
        for (asset, code), n in tally.most_common(15):
            lines.append(f"- {code} `{asset}` — {n} pages")
        lines.append("")

    if seo:
        lines += ["## SEO", "",
                  f"- no meta description: {sum(1 for r in seo if not r.get('description'))}",
                  f"- no canonical: {sum(1 for r in seo if not r.get('canonical'))}",
                  f"- no viewport: {sum(1 for r in seo if not r.get('viewport'))}",
                  f"- h1 count != 1: {sum(1 for r in seo if r.get('h1') != 1)}",
                  ""]

    if links:
        lines += ["## Dead links", "",
                  f"{len(links)} live pages link to a URL that isn't 200", ""]
        tally = Counter()
        for row in links:
            for d in row["dead_links"]:
                tally[d] += 1
        for target, n in tally.most_common(15):
            lines.append(f"- `{target}` — {n} pages")
        lines.append("")

    if checkout:
        store = checkout.get("store", [])
        books = checkout.get("books", [])
        lines += ["## Checkout", "",
                  f"- store: {sum(1 for r in store if r['ok'])}/{len(store)} SKUs OK"]
        for b in books:
            lines.append(f"- {b['page']}: shows {', '.join(b['prices_shown']) or '—'}, "
                         f"key `{b['price_key']}`, "
                         f"{'OK' if b.get('ok') else 'FAIL ' + str(b.get('detail'))}")
        lines.append("")

    if gates:
        lines += ["## Email gates", ""]
        for g in gates:
            lines.append(f"- {g['resource']}: gate {g.get('gate_status')}, "
                         f"download {g.get('download_status')}, "
                         f"{g.get('download_bytes', 0)} bytes, "
                         f"pdf={g.get('is_pdf')}, pages={g.get('pages', '?')}")
        lines.append("")

    if render:
        heavy = [r for r in render if len(r.get("failed", [])) >= 5]
        bounced = [r for r in render
                   if r.get("textLen", 0) < 200
                   and any(f["url"].endswith(("login.html", "signup.html", "sign-in/"))
                           and f["status"] >= 400 for f in r.get("failed", []))]
        unstyled = [r for r in render
                    if r.get("bodyBg") in ("rgba(0, 0, 0, 0)", "transparent")
                    and r not in bounced]
        lines += ["## Rendering", "",
                  f"- pages rendered: {len(render)}",
                  f"- unstyled body: {len(unstyled)}",
                  f"- 5+ failed resources: {len(heavy)}",
                  f"- bounced to a dead login route: {len(bounced)}", ""]
        for r in bounced[:12]:
            lines.append(f"  - `{r['path']}` -> {r['failed'][0]['url']} "
                         f"({r['failed'][0]['status']})")
        lines.append("")
        for r in heavy[:10]:
            lines.append(f"  - `{r['path']}` — {len(r['failed'])} failed requests")
        lines.append("")

    if nav:
        lines += ["## Navigation", ""]
        for m in nav.get("mismatches", [])[:12]:
            lines.append(f"- `{m['page']}` \"{m['label']}\" -> `{m['href']}`")
        for c in nav.get("catch_all", []):
            lines.append(f"- catch-all: `{c['path']}` returns 200")
        lines.append("")

    if forms:
        bad = [f for f in forms if not f.get("ok") and not f.get("expected_rejection")]
        lines += ["## Forms", "", f"- endpoints: {len(forms)}, failing: {len(bad)}", ""]
        for f in bad:
            lines.append(f"- `{f['action']}` — {f['status']}")
        lines.append("")

    if book:
        lines += ["## Book PDF", "",
                  f"- {book.get('pages')} pages, {book.get('words')} words, "
                  f"text layer: {book.get('text_layer')}"]
        if book.get("chapters_missing_from_body"):
            lines.append(f"- chapters promised but absent: "
                         f"{book['chapters_missing_from_body']}")
        if book.get("back_matter_promised_but_absent"):
            lines.append(f"- back matter promised but absent: "
                         f"{book['back_matter_promised_but_absent']}")
        lines.append("")

    text = "\n".join(lines)
    path = os.path.join(outdir, "SUMMARY.md")
    os.makedirs(outdir, exist_ok=True)
    open(path, "w", encoding="utf-8").write(text)
    print(text)
    print(f"\nwrote {path}")


# -------------------------------------------------------------------------- cli
def main():
    ap = argparse.ArgumentParser(description="Audit a website end to end.")
    ap.add_argument("command", choices=["crawl", "probe", "assets", "seo", "links",
                                        "headers", "sitemap", "checkout", "gates",
                                        "render", "nav", "forms", "book",
                                        "report", "all"])
    ap.add_argument("--base", default="https://nibvok.com")
    ap.add_argument("--out", default="./audit")
    ap.add_argument("--workers", type=int, default=10)
    args = ap.parse_args()

    order = ["crawl", "probe", "assets", "seo", "links", "headers",
             "sitemap", "checkout", "gates", "nav", "forms", "book",
             "render", "report"]
    todo = order if args.command == "all" else [args.command]

    for name in todo:
        print(f"\n=== {name} ===")
        globals()[f"cmd_{name}"](args.base.rstrip("/"), args.out, args.workers)


if __name__ == "__main__":
    main()
