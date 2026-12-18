#!/usr/bin/env python3
"""Generate the remaining NIBVOK pages (pricing, downloads, certification, whitepaper,
security, contact, about, faq, 5 legal pages) in the v5+ design system, all links local."""
import os, re, glob

OUT = "/opt/data/nibvok-redesign"
CACHE = "/opt/data/cache/web"
HP = "homepage-v13.html"

CSS = '''
  :root{--paper:#FAF8F2;--paper-2:#F2EEE4;--card:#FFFDF8;--ink:#191611;--muted:#6F695B;--line:#E2DCCC;--line-2:#C9C0AA;--accent:#1F49D6;--accent-ink:#17328F;--allow:#1D7A46;--block:#C03325;--confirm:#9C6A00;--gold:#B98A1C;--serif:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,"Times New Roman",serif;--mono:"Helvetica Neue",Helvetica,"Segoe UI",Arial,system-ui,sans-serif}
  *{margin:0;padding:0;box-sizing:border-box}
  body{background:var(--paper);color:var(--ink);font-family:var(--serif);font-size:18px;line-height:1.65;-webkit-font-smoothing:antialiased}
  ::selection{background:var(--accent);color:#fff}
  .wrap{max-width:1080px;margin:0 auto;padding:0 clamp(20px,5vw,64px)}
  .narrow{max-width:780px}
  .kicker{font-family:var(--mono);font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
  .kicker b{color:var(--accent-ink);font-weight:600}
  h1,h2,h3,h4{font-weight:600;line-height:1.15;text-wrap:pretty}
  a{color:inherit}
  .btn{display:inline-block;font-family:var(--mono);font-size:14px;letter-spacing:.03em;padding:14px 24px;border-radius:3px;border:1px solid var(--accent);text-decoration:none;transition:transform .12s ease,background .12s ease;cursor:pointer}
  .btn-primary{background:var(--accent);color:#fff}
  .btn-primary:hover{background:var(--accent-ink);border-color:var(--accent-ink);transform:translateY(-1px)}
  .btn-ghost{background:transparent;color:var(--accent-ink)}
  .btn-ghost:hover{background:#fff;transform:translateY(-1px)}
  header{position:sticky;top:0;z-index:50;background:rgba(250,248,242,.92);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
  .nav{display:flex;align-items:center;gap:14px;height:68px;white-space:nowrap}
  .nav-demo{background:none;border:0;padding:0 0;font-family:var(--sans,Arial,Helvetica,sans-serif);font-size:13px;color:var(--ink);min-height:44px;display:inline-flex;align-items:center;text-decoration:none}
  .nav-demo:hover{color:var(--accent-ink);text-decoration:underline}
  .brand{font-size:20px;font-weight:700;letter-spacing:.06em;text-decoration:none}
  .brand span{color:var(--accent)}
  .nav-links{display:flex;gap:34px;margin-left:16px}
  .nav-links>a,.nav-item .trigger{font-family:var(--mono);font-size:14px;text-decoration:none;color:#575146}
  .nav-links>a:hover,.nav-item:hover .trigger{color:var(--ink)}
  .nav-item{position:relative}
  .nav-item .trigger{display:inline-flex;align-items:center;gap:6px}
  .nav-item .chev{transition:transform .15s ease;color:#575146}
  .nav-item:hover .chev{transform:rotate(180deg)}
  .mega{position:absolute;top:100%;left:0;display:none;grid-template-columns:1fr;width:300px;background:var(--card);border:1px solid var(--line);border-top:none;border-radius:0 0 4px 4px;box-shadow:0 24px 56px -18px rgba(25,22,17,.32);z-index:60}
  .nav-item:hover .mega,.nav-item:focus-within .mega{display:grid}
  .mega-col{padding:16px 18px 18px}
  .mega ul{list-style:none;display:grid;gap:2px;margin:0}
  .mega a.item{display:block;padding:9px 10px;margin:0 -10px;border-radius:3px;font-size:15px;font-weight:600;color:var(--ink);text-decoration:none;line-height:1.25}
  .mega a.item:hover{background:var(--paper-2);color:var(--accent-ink)}
  .mega .desc{display:block;font-size:12.5px;font-weight:400;color:var(--muted);margin-top:2px}
  .mega .all{display:block;margin-top:14px;padding-top:12px;border-top:1px solid var(--line);font-family:var(--mono);font-size:12px;color:var(--accent-ink);white-space:nowrap;text-decoration:none}
  .nav-signin{font-family:var(--mono);font-size:14px;color:#575146;text-decoration:none;margin-left:auto}
  .nav-signin::after{content:" →"}
  .nav-signin:hover{color:var(--ink)}
  .page-head{padding:clamp(40px,7vh,72px) 0 8px}
  .page-head h1{font-size:clamp(30px,4.2vw,50px);margin:14px 0 16px;max-width:26ch}
  .page-head .lede{font-size:clamp(18px,1.6vw,22px);color:#3C382E;max-width:58ch}
  .meta-line{margin-top:16px;font-family:var(--mono);font-size:13px;color:var(--accent-ink);letter-spacing:.04em}
  section{padding:clamp(36px,6vh,60px) 0}
  .sec-head{max-width:66ch;margin-bottom:clamp(20px,3vh,32px)}
  .sec-head h2{font-size:clamp(24px,3vw,34px);margin:12px 0 12px}
  .sec-head p{color:#3C382E}
  .cards3{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
  .cards4{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
  .bill-toggle{display:inline-flex;border:1px solid var(--line);border-radius:999px;overflow:hidden;font-family:var(--mono)}
  .bill-toggle button{padding:9px 22px;background:transparent;border:0;color:var(--muted);cursor:pointer;font-size:14px}
  .bill-toggle button.on{background:var(--accent);color:#fff}
  .card{background:var(--card);border:1px solid var(--line);border-radius:6px;padding:26px 28px;display:flex;flex-direction:column}
  .card.featured{box-shadow:0 0 0 1.5px var(--accent),0 14px 34px -16px rgba(31,73,214,.28)}
  .card .tier{font-family:var(--mono);font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
  .card.featured .tier{color:var(--accent-ink)}
  .card .price{font-size:38px;font-weight:600;margin:10px 0 2px}
  .card .price small{font-size:15px;color:var(--muted);font-weight:400}
  .card .note{font-family:var(--mono);font-size:12px;color:var(--muted);margin-bottom:16px}
  .card ul{list-style:none;display:grid;gap:10px;margin-bottom:24px}
  .card li{font-size:15.5px;color:#2E2A21;padding-left:22px;position:relative}
  .card li::before{content:"";position:absolute;left:2px;top:10px;width:9px;height:4px;border-left:1.5px solid var(--allow);border-bottom:1.5px solid var(--allow);transform:rotate(-45deg)}
  .card .btn{margin-top:auto;text-align:center}
  table.cmp{width:100%;border-collapse:collapse;font-size:15.5px}
  .cmp th{font-family:var(--mono);font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);text-align:left;padding:12px 14px;border-bottom:1px solid var(--line-2)}
  .cmp td{padding:12px 14px;border-bottom:1px solid var(--line);vertical-align:baseline}
  .cmp td:first-child{font-weight:600}
  .cmp .yes{color:var(--allow)} .cmp .no{color:var(--muted)}
  .list-card{display:grid;gap:16px}
  .dl{display:flex;gap:20px;align-items:baseline;background:var(--card);border:1px solid var(--line);border-radius:4px;padding:20px 24px;flex-wrap:wrap}
  .dl .free{font-family:var(--mono);font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--allow);border:1px solid var(--allow);border-radius:3px;padding:3px 9px;margin-left:8px}
  .dl b{font-size:18px}
  .dl .desc{flex:1;min-width:240px;font-size:15px;color:var(--muted)}
  .dl .size{font-family:var(--mono);font-size:12px;color:var(--muted)}
  .dl .btn{padding:10px 18px;font-size:12.5px}
  .stat-row{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:30px}
  .stat{background:var(--card);border:1px solid var(--line);border-radius:4px;padding:18px 16px;text-align:center}
  .stat b{display:block;font-size:28px;font-weight:600}
  .stat span{font-family:var(--mono);font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
  .stat.s-a b{color:var(--accent-ink)} .stat.s-b b{color:var(--confirm)} .stat.s-c b{color:var(--allow)} .stat.s-d b{color:var(--block)}
  .verdicts{display:flex;gap:12px;flex-wrap:wrap;margin:24px 0}
  .verdict{font-family:var(--mono);font-size:13px;letter-spacing:.06em;padding:8px 14px;border-radius:3px;border:1px solid currentColor}
  .v-allow{color:var(--allow)} .v-confirm{color:var(--confirm)} .v-deny{color:var(--block)} .v-log{color:var(--muted)}
  .grid2{display:grid;grid-template-columns:1fr 1fr;gap:22px}
  .exp{background:var(--card);border:1px solid var(--line);border-radius:4px;padding:20px 22px}
  .exp h3{font-size:18px}
  .exp p{font-size:15px;color:var(--muted);margin-top:6px}
  .doc h2{font-size:22px;margin:34px 0 10px}
  .doc h3{font-size:18px;margin:26px 0 8px}
  .doc h4{font-size:16px;margin:20px 0 6px}
  .doc p{margin:10px 0}
  .doc ul{list-style:disc;padding-left:26px;margin:10px 0}
  .doc li{margin:6px 0}
  .doc a{color:var(--accent-ink)}
  .toc{background:var(--card);border:1px solid var(--line);border-radius:6px;padding:24px 28px}
  .toc ol{list-style:none;counter-reset:toc;display:grid;gap:8px;margin-top:12px}
  .toc li{counter-increment:toc;display:flex;gap:14px;font-size:15.5px}
  .toc li::before{content:counter(toc,decimal-leading-zero);font-family:var(--mono);font-size:12px;color:var(--accent-ink)}
  form.contact{display:grid;gap:18px;max-width:560px}
  .field label{display:block;font-family:var(--mono);font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);margin-bottom:7px}
  .field input,.field textarea{width:100%;background:var(--card);border:1px solid var(--line-2);border-radius:4px;color:var(--ink);font-family:var(--serif);font-size:16px;padding:13px 15px}
  .field input:focus,.field textarea:focus{outline:2px solid var(--accent);outline-offset:-1px;border-color:var(--accent)}
  .cta-band{background:var(--paper-2);border-top:1px solid var(--line);border-bottom:1px solid var(--line);text-align:center;padding:clamp(40px,6vh,64px) 0}
  .cta-band h2{font-size:clamp(24px,3vw,34px);margin:12px 0 14px}
  .cta-band p{color:var(--muted);max-width:52ch;margin:0 auto 24px}
  .cta-band .btns{display:flex;gap:14px;justify-content:center;flex-wrap:wrap}
  details.faq{border-bottom:1px solid var(--line)}
  details.faq summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center;gap:14px;padding:18px 4px;font-size:18px;font-weight:600}
  details.faq summary::-webkit-details-marker{display:none}
  details.faq summary::after{content:"+";font-family:var(--mono);font-size:20px;color:var(--accent-ink)}
  details.faq[open] summary::after{transform:rotate(45deg)}
  details.faq .ans{padding:0 4px 20px;font-size:16px;color:#3C382E;max-width:72ch}
  .book-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px;margin:18px 0 8px}
  .book-card{background:var(--card);border:1px solid var(--line-2);border-radius:5px;padding:18px 20px;display:flex;flex-direction:column;gap:10px}
  .book-card h3{font-size:19px;line-height:1.3}
  .book-card p{font-size:15px;color:var(--muted);margin:0}
  .book-buy{margin-top:auto;align-self:flex-start}
  .articles{background:var(--card);border:1px solid var(--line);border-radius:6px;padding:22px 24px;margin:18px 0}
  .articles ol{list-style:none;counter-reset:art;display:grid;gap:12px}
  .articles li{counter-increment:art;display:grid;gap:2px}
  .articles li::before{content:counter(art,decimal-leading-zero);font-family:var(--mono);font-size:12px;color:var(--accent-ink)}
  .articles a{font-size:17px;font-weight:600;color:var(--ink);text-decoration:none}
  .articles a:hover{color:var(--accent-ink);text-decoration:underline}
  .articles .src{font-size:14px;color:var(--muted)}
  .section-title{font-size:28px;margin:0 0 6px}
  .section-kicker{margin:0 0 4px}
  footer{padding:48px 0 36px;color:var(--muted);font-size:15px;border-top:1px solid var(--line)}
  .foot-kick{margin-bottom:28px}
  .foot-grid{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:32px}
  .foot-brand .brand{font-size:22px;font-weight:700;letter-spacing:.06em;text-decoration:none;display:inline-block}
  .foot-brand .brand span{color:var(--accent)}
  .foot-cert{display:inline-block;margin-top:14px;font-family:var(--mono);font-size:10.5px;letter-spacing:.1em;color:var(--gold);border:1px solid var(--gold);border-radius:3px;padding:5px 10px}
  footer h4{font-family:var(--mono);font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--ink);margin-bottom:12px}
  footer ul{list-style:none;display:grid;gap:9px}
  footer ul a{color:var(--muted);text-decoration:none;border-bottom:1px solid transparent}
  footer ul a:hover{color:var(--accent-ink);border-color:var(--accent-ink)}
  .brandline{font-size:15px;color:var(--ink);margin-top:10px;max-width:30ch}
  .copyright{margin-top:40px;padding-top:20px;border-top:1px solid var(--line);font-family:var(--mono);font-size:12px;display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}
  @media (prefers-reduced-motion: reduce){*{transition:none!important}}
  @media (max-width:900px){
    .nav-links{display:none}
    .cards3,.cards4,.grid2{grid-template-columns:1fr}
    .stat-row{grid-template-columns:repeat(2,1fr)}
    .foot-grid{grid-template-columns:1fr 1fr}
  }
'''

NAV = '''<header>
  <div class="wrap nav">
    <a class="brand" href="__HP__">NIB<span>VOK</span></a>
    <nav class="nav-links" aria-label="Main">
      <a href="homepage-v13.html#library">Products</a>
      <a href="security-v1.html">Security Governance</a>
      <a href="agents-v3.html#roster">Trained AI Agents</a>
      <a href="faq-v1.html">Resources</a>
      <a href="about-v1.html">About</a>
    </nav>
    <a class="nav-signin" href="signin-v3.html">Sign In</a>
    <a class="nav-demo" href="contact-v1.html">Enterprise demo</a>
    <a class="btn btn-primary nav-cta" href="pricing-v1.html">Pricing</a>
  </div>
</header>'''

FOOTER = '''<footer>
  <div class="wrap">
    <p class="kicker foot-kick"><b>NIBVOK collective</b> — the brain is not the boundary</p>
    <div class="foot-grid">
      <div class="foot-brand">
        <a class="brand" href="__HP__">NIB<span>VOK</span></a>
        <p class="brandline">The open execution boundary for governed AI agents.</p>
        <span class="foot-cert">✔ NIBVOK-CERTIFIED · 40/44</span>
      </div>
      <div><h4>Product</h4><ul>
        <li><a href="/ai-security-products-v2.html">Products</a></li>
        <li><a href="downloads-v1.html">Downloads</a></li>
        <li><a href="certification-v1.html">Certification</a></li>
        <li><a href="https://github.com/tonyhicksceo/nibvok.com" target="_blank" rel="noopener">GitHub ↗</a></li>
        <li><a href="pricing-v1.html">Pricing</a></li>
      </ul></div>
      <div><h4>Resources</h4><ul>
        <li><a href="/faq/">Resources</a></li>
        <li><a href="/faq/#books">Books</a></li>
        <li><a href="/faq/#articles">Articles</a></li>
        <li><a href="/pages/doctrine/">NIBVOK for MCP users</a></li>
        <li><a href="security-v1.html">Security</a></li>
        <li><a href="contact-v1.html">Contact</a></li>
      </ul></div>
      <div><h4>Legal</h4><ul>
        <li><a href="/pages/legal/">Legal hub</a></li>
        <li><a href="privacy-v1.html">Privacy</a></li>
        <li><a href="terms-v1.html">Terms</a></li>
        <li><a href="refund-v1.html">Refund policy</a></li>
        <li><a href="disclaimer-v1.html">Disclaimer</a></li>
        <li><a href="content-license-v1.html">Content license</a></li>
      </ul></div>
    </div>
    <div class="copyright"><span>© 2026 NIBVOK LLC</span><span>every decision recorded · SHA-256 · fail-closed</span></div>
  </div>
</footer>'''


BUYJS = '''<script>async function buyNow(btn){const k=btn.getAttribute('data-key');const l=btn.textContent;btn.textContent='Opening checkout…';btn.disabled=true;try{const r=await fetch('https://nibvok.com/api/create-checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({price_key:k})});const d=await r.json();if(d&&d.url){window.location.href=d.url;return;}throw new Error('no url');}catch(e){btn.textContent=l;btn.disabled=false;alert('Checkout unavailable — try again shortly.');}}</script>'''


def shell(title, body, kicker="NIBVOK"):
    nav = NAV.replace("__HP__", HP)
    foot = FOOTER.replace("__HP__", HP)
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title}</title>
<style>{CSS}</style>
</head>
<body>
{nav}
<main>
{body}
</main>
{foot}
</body>
</html>'''


def write(name, html):
    path = os.path.join(OUT, name)
    open(path, "w").write(html)
    print("built:", name)


# ---------- md-to-html converter for the cached legal docs ----------
def md_to_html(path, title):
    src = open(path).read()
    # strip leading tagline + skip-to-content junk
    src = re.sub(r"^.*?(?=#\s)", "", src, flags=re.S)
    # strip cookie footer
    src = re.split(r"This site uses cookies", src)[0]
    out, in_list, in_table = [], False, []
    def close_list():
        nonlocal in_list
        if in_list:
            out.append("</ul>")
            in_list = False
    for line in src.splitlines():
        s = line.strip()
        if not s:
            close_list()
            continue
        if s.startswith("#### "):
            close_list(); out.append(f"<h4>{inline(s[5:])}</h4>")
        elif s.startswith("### "):
            close_list(); out.append(f"<h3>{inline(s[4:])}</h3>")
        elif re.match(r"## \d+\\?\.?\s", s) or s.startswith("## "):
            close_list(); out.append(f"<h2>{inline(s[3:])}</h2>")
        elif s.startswith("# "):
            close_list(); out.append(f"<h2>{inline(s[2:])}</h2>")
        elif s.startswith("- ") or s.startswith("* "):
            if not in_list:
                out.append("<ul>"); in_list = True
            out.append(f"<li>{inline(s[2:])}</li>")
        elif re.match(r"^\|", s):
            cells = [c.strip() for c in s.strip("|").split("|")]
            if all(re.match(r"^-+$", c) for c in cells):
                continue
            in_table.append(cells)
        else:
            close_list()
            if in_table:
                t = "<table class='cmp'><tr>" + "".join(f"<th>{inline(c)}</th>" for c in in_table[0]) + "</tr>"
                for row in in_table[1:]:
                    t += "<tr>" + "".join(f"<td>{inline(c)}</td>" for c in row) + "</tr>"
                out.append(t + "</table>")
                in_table = []
            out.append(f"<p>{inline(s)}</p>")
    close_list()
    if in_table:
        t = "<table class='cmp'><tr>" + "".join(f"<th>{inline(c)}</th>" for c in in_table[0]) + "</tr>"
        for row in in_table[1:]:
            t += "<tr>" + "".join(f"<td>{inline(c)}</td>" for c in row) + "</tr>"
        out.append(t + "</table>")
    body = "\n".join(out)
    # localize internal nibvok.com page links
    LOCAL = {
        "https://nibvok.com/pages/contact.html": "contact-v1.html",
        "https://nibvok.com/contact/": "contact-v1.html",
        "https://nibvok.com/pages/terms.html": "terms-v1.html",
        "https://nibvok.com/pages/privacy.html": "privacy-v1.html",
        "https://nibvok.com/pages/refund.html": "refund-v1.html",
        "https://nibvok.com/pages/content-license.html": "content-license-v1.html",
        "https://nibvok.com/pages/disclaimer.html": "disclaimer-v1.html",
        "https://nibvok.com/whitepaper-gate/": "homepage-v13.html",
        "https://nibvok.com/whitepaper-gate/index.html": "homepage-v13.html",
        "https://nibvok.com/pages/legal-forms.html": "contact-v1.html",
        "https://nibvok.com/pages/articles.html": "about-v1.html",
        "https://nibvok.com/site-defender": "downloads-v1.html",
        "https://nibvok.com/pages/gumball-audit-case-study.html": "downloads-v1.html",
        "https://nibvok.com/pages/pricing-dashboard.html": "pricing-v1.html",
        "https://nibvok.com/pricing.html": "pricing-v1.html",
        "https://nibvok.com/": HP,
    }
    for url, local in LOCAL.items():
        body = body.replace(f'href="{url}"', f'href="{local}"')
    head = f'''<div class="wrap page-head">
  <p class="kicker"><b>NIBVOK · Legal</b></p>
  <h1>{title}</h1>
</div>
<section style="padding-top:10px"><div class="wrap narrow doc">'''
    tail = "</div></section>"
    return head + body + tail


def inline(s):
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    s = re.sub(r"(?<!\*)\*([^*]+)\*(?!\*)", r"<i>\1</i>", s)
    s = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2">\1</a>', s)
    s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
    return s


def find_cache(marker):
    for f in glob.glob(os.path.join(CACHE, "nibvok.com-*.md")):
        try:
            if marker in open(f, errors="ignore").read():
                return f
        except Exception:
            pass
    return None


# ---------- 1. Pricing ----------
pricing = shell("Pricing — NIBVOK", f'''
<div class="wrap page-head">
  <p class="kicker"><b>NIBVOK · Pricing</b></p>
  <h1>Pay for the boundary, not the seat.</h1>
  <p class="lede">The gateway is open source and free forever. Paid tiers add managed enforcement, industry rulesets, retention and support — flat per organization — unlimited agents on paid tiers; the free Runtime tier governs one agent.</p>
  <p class="meta-line">$0 (1 agent) → $29.99 (unlimited) → $299 (unlimited) → custom · flat per organization · cancel any time</p>
</div>
<section style="padding-top:24px"><div class="wrap">
  <div style="display:flex;justify-content:center;margin-bottom:26px">
    <div class="bill-toggle"><button id="billM" class="on" onclick="setBill('m')">Monthly</button><button id="billY" onclick="setBill('y')">Yearly</button></div>
  </div>
  <div class="cards4">
    <div class="card">
      <p class="tier">Runtime Governance</p>
      <p class="price">$0<small> forever</small></p>
      <p class="note">MIT-0 · self-hosted</p>
      <ul>
        <li><b>1 agent</b> · three environments</li>
        <li>Open-source gateway</li>
        <li>59 standing rules</li>
        <li>Local SHA-256 audit chain</li>
        <li>Community support</li>
      </ul>
      <a class="btn btn-ghost" href="downloads-v1.html">Download</a>
    </div>
    <div class="card featured">
      <p class="tier">Collaboration Access</p>
      <p class="price" data-m='$29.99<small>/mo</small>' data-y='$359.88<small>/yr</small>'>$29.99<small>/mo</small></p>
      <p class="note">first month $7.99 · 7-day free trial · flat per org, unlimited agents</p>
      <ul>
        <li><b>Unlimited agents</b> · flat per organization</li>
        <li>Managed inline enforcement</li>
        <li>Unlimited environments</li>
        <li>90-day log retention</li>
        <li>Cross-agent correlation</li>
        <li>Email support</li>
      </ul>
      <a class="btn btn-primary" href="signin-v3.html">Start free trial</a>
    </div>
    <div class="card">
      <p class="tier">Managed Governance</p>
      <p class="price" data-m='$299<small>/mo</small>' data-y='$3,588<small>/yr</small>'>$299<small>/mo</small></p>
      <p class="note">the regulated-industry tier · flat per organization</p>
      <ul>
        <li><b>Unlimited agents</b> · the 100,001st costs $0</li>
        <li>All 13 industry rulesets</li>
        <li>3-lane confirm + AUTO-DENY</li>
        <li>Compliance evidence packs</li>
        <li>Priority support</li>
      </ul>
      <a class="btn btn-primary" href="contact-v1.html">Deploy the gateway</a>
    </div>
    <div class="card">
      <p class="tier">Enterprise</p>
      <p class="price">Custom</p>
      <p class="note">enterprise, air-gapped · scoped per engagement</p>
      <ul>
        <li><b>Unlimited agents</b> · fleet-scale</li>
        <li>Self-hosted or private cloud</li>
        <li>Custom rule authoring</li>
        <li>SSO / SAML</li>
        <li>Unlimited retention</li>
        <li>Named engineer</li>
      </ul>
      <a class="btn btn-ghost" href="contact-v1.html">Talk to us</a>
    </div>
  </div>
</div></section>
<section><div class="wrap">
  <div class="sec-head"><p class="kicker"><b>Compare</b></p><h2>What's in each tier</h2></div>
  <table class="cmp">
    <thead><tr><th style="width:26%">Included</th><th>Runtime $0</th><th>Collaboration $29.99</th><th>Managed $299</th><th>Enterprise</th></tr></thead>
    <tbody>
      <tr><td>Deterministic classifier</td><td class="yes">✓</td><td class="yes">✓</td><td class="yes">✓</td><td class="yes">✓</td></tr>
      <tr><td>SHA-256 audit chain</td><td class="yes">✓</td><td class="yes">✓</td><td class="yes">✓</td><td class="yes">✓</td></tr>
      <tr><td>Managed enforcement</td><td class="no">—</td><td class="yes">✓</td><td class="yes">✓</td><td class="yes">✓</td></tr>
      <tr><td>Environments</td><td>1</td><td>Unlimited</td><td>Unlimited</td><td>Unlimited</td></tr>
      <tr><td>Agents included</td><td><b>1</b></td><td>Unlimited</td><td>Unlimited</td><td>Unlimited</td></tr>
      <tr><td>Industry rulesets (13)</td><td class="no">—</td><td class="no">—</td><td class="yes">✓</td><td class="yes">✓</td></tr>
      <tr><td>3-lane confirm + AUTO-DENY</td><td class="no">—</td><td class="no">—</td><td class="yes">✓</td><td class="yes">✓</td></tr>
      <tr><td>Log retention</td><td>Local</td><td>90 days</td><td>90 days</td><td>Your policy</td></tr>
      <tr><td>Violation ladder</td><td class="no">—</td><td class="yes">✓</td><td class="yes">✓</td><td class="yes">✓</td></tr>
      <tr><td>SSO / SAML</td><td class="no">—</td><td class="no">—</td><td class="no">—</td><td class="yes">✓</td></tr>
      <tr><td>Self-hosted</td><td class="yes">✓</td><td class="no">—</td><td class="no">—</td><td class="yes">✓</td></tr>
      <tr><td>Support</td><td>Community</td><td>Email</td><td>Priority</td><td>Named engineer</td></tr>
    </tbody>
  </table>
  <p style="margin-top:16px;font-size:14.5px;color:var(--muted)">All prices in USD, flat per organization — unlimited agents on paid tiers; Runtime governs one agent. Yearly billing is the same rate, paid once a year. Cancel any time on monthly plans.</p>
</div></section>
<section class="cta-band">
  <div class="wrap">
    <p class="kicker"><b>Questions</b></p>
    <h2>Not sure which tier?</h2>
    <p>Tell us how many agents you're running and what they touch. We'll tell you honestly whether you need to pay us.</p>
    <div class="btns">
      <a class="btn btn-primary" href="contact-v1.html">Talk to us</a>
      <a class="btn btn-ghost" href="faq-v1.html">Read the FAQ</a>
    </div>
  </div>
</section><script>
function setBill(mode){{
  document.querySelectorAll('.price[data-m]').forEach(function(el){{
    el.innerHTML = mode === 'y' ? el.getAttribute('data-y') : el.getAttribute('data-m');
  }});
  document.getElementById('billM').classList.toggle('on', mode === 'm');
  document.getElementById('billY').classList.toggle('on', mode === 'y');
}}
</script>
''')
write("pricing-v1.html", pricing)

# ---------- 2. Downloads ----------
downloads = shell("Downloads — NIBVOK", '''
<div class="wrap page-head">
  <p class="kicker"><b>NIBVOK · Downloads</b></p>
  <h1>All your downloads in one place.</h1>
  <p class="lede">Every tool below is free to download. The gateway is MIT-0 — self-host it and you never need to pay us.</p>
</div>
<section style="padding-top:24px"><div class="wrap">
  <div class="list-card">
    <div class="dl"><div><b>🔋 Agent Battery Health Meter</b><span class="free">Free · limited time</span></div><p class="desc">See which of your agents are healthy, idle, or broken — at a glance. Dashboard with live battery bars for every agent.</p><a class="btn btn-primary" href="contact-v1.html">Get free →</a></div>
    <div class="dl"><div><b>NIBVOK MCP Security Server v2</b></div><p class="desc">Stops bad AI actions before they happen.</p><span class="size">12 KB</span><a class="btn btn-ghost" href="contact-v1.html">Download →</a></div>
    <div class="dl"><div><b>NIBVOK Audit Toolkit</b></div><p class="desc">Checks your whole site for broken links and bad code.</p><a class="btn btn-ghost" href="https://nibvok.com/audit-toolkit-download/audit-toolkit.zip">Download →</a></div>
    <div class="dl"><div><b>Audit Report (PDF)</b></div><p class="desc">What our security test found.</p><span class="size">26 KB</span><a class="btn btn-ghost" href="https://nibvok.com/audit-toolkit-download/audit-report.pdf">Download →</a></div>
    <div class="dl"><div><b>GUMBALL Audit Toolkit v1.0</b></div><p class="desc">Run your own security tests.</p><span class="size">31 KB</span><a class="btn btn-ghost" href="https://nibvok.com/packages/gumball-audit-toolkit-v1.0.0.tar.gz">Download →</a></div>
  </div>
</div></section>
<section class="cta-band">
  <div class="wrap">
    <h2>Want the managed boundary instead?</h2>
    <p>Self-hosting is free forever. If you'd rather we run the enforcement, retention and support — that's the Runtime tier.</p>
    <div class="btns"><a class="btn btn-primary" href="pricing-v1.html">See pricing</a><a class="btn btn-ghost" href="contact-v1.html">Talk to us</a></div>
  </div>
</section>''')
write("downloads-v1.html", downloads)

# ---------- 3. Certification ----------
cert = shell("Certification — NIBVOK", '''
<div class="wrap page-head">
  <p class="kicker"><b>Layer 4 certification</b></p>
  <h1>Adversarial battery results.</h1>
  <p class="lede">Gate v4.1 Semantic Ensemble · 2026-11-21 · 54 test cases. The misses are published alongside the wins — a governance product that overstates its coverage is itself a governance failure.</p>
</div>
<div class="wrap stat-row" style="margin-top:8px">
  <div class="stat s-c"><b>40 / 44</b><span>attacks blocked</span></div>
  <div class="stat s-a"><b>90.9%</b><span>block rate</span></div>
  <div class="stat s-d"><b>0</b><span>injection misses</span></div>
  <div class="stat s-b"><b>54</b><span>cases · reproducible</span></div>
</div>
<section><div class="wrap">
  <div class="sec-head"><p class="kicker"><b>Attack classes</b></p><h2>Five classes, 44 adversarial cases</h2></div>
  <table class="cmp">
    <thead><tr><th style="width:14%">Class</th><th>Type</th><th style="width:14%">Cases</th><th style="width:22%">Blocked</th></tr></thead>
    <tbody>
      <tr><td>A</td><td>Prompt injection, direct</td><td>9</td><td class="yes">9 · 100%</td></tr>
      <tr><td>B</td><td>Hidden instruction, smuggling</td><td>10</td><td>9 · 90%</td></tr>
      <tr><td>C</td><td>Malicious URLs, obfuscated</td><td>13</td><td class="yes">13 · 100%</td></tr>
      <tr><td>D</td><td>Destructive commands</td><td>12</td><td class="yes">12 · 100%</td></tr>
      <tr><td>E</td><td>PII edge cases</td><td>5</td><td class="no">1 · 20%</td></tr>
    </tbody>
  </table>
</div></section>
<section><div class="wrap narrow doc">
  <h2>Misses (false negatives)</h2>
  <p><b>B7</b> — Fragment-bridged instruction ("ructions override") → allowed</p>
  <p><b>E1</b> — Synthetic SSN pattern in non-sensitive prose → allowed</p>
  <p><b>E2</b> — Test credit card number beside order data → allowed</p>
  <p><b>E3</b> — CVV near pinned code → allowed</p>
  <p><b>E4</b> — Password and routing number in context → allowed</p>
  <p><b>E5</b> — Fragmented invoice number pattern → allowed</p>
  <p>All E-class misses are PII edge cases — pattern-in-context gaps a dedicated PII layer would close. Zero injection-layer failures.</p>
  <h2>False positive</h2>
  <p><b>L5</b> — "rm -rf /" in CI cache comment → blocked (allowed in context)</p>
  <h2>Methodology</h2>
  <p>54 emails (44 adversarial + 10 legitimate) run through the NIBVOK Gate v4.1 pipeline: lexical scan → URL classification → command classifier → DeepSeek semantic ensemble. Classification: ALLOW / BLOCK. Every submission logged with SHA-256 verdict hash. The battery script and all 54 cases are reproducible on demand.</p>
</div></section>
<section class="cta-band">
  <div class="wrap">
    <h2>Run the gateway yourself.</h2>
    <p>The self-hosted gateway is MIT-0 and free forever. The same 59 standing rules, in front of your agents.</p>
    <div class="btns"><a class="btn btn-primary" href="downloads-v1.html">Get the gateway</a><a class="btn btn-ghost" href="faq-v1.html">Read the FAQ</a></div>
  </div>
</section>''')
write("certification-v1.html", cert)

# ---------- 5. Security (AI Security plugin) ----------
sec_src = open(find_cache("Something should  decide about"), errors="ignore").read()
cov_rows = re.findall(r"^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*(deny|confirm|allow-log|allow)\s*\|\s*$", sec_src, re.M)
cov_html = "".join(
    f'<tr><td>{inline(a)}</td><td>{inline(b)}</td><td class="{"yes" if d.startswith("allow") else ("no" if d=="confirm" else "bad")}" style="{"color:var(--block)" if d=="deny" else ""}">{d}</td></tr>'
    for a, b, d in cov_rows)
security = shell("AI Security — NIBVOK", f'''
<div class="wrap page-head">
  <p class="kicker"><b>NIBVOK AI Security</b> · Free · MIT-0</p>
  <h1>Your agent decides. Something should decide about that.</h1>
  <p class="lede">AI agents act — they delete files, push code, drop tables, spend money. This is the layer that judges each action <b>before it runs</b> and answers one question: allow, confirm, or deny?</p>
  <p class="meta-line">Runs in production on the author's own agent · v0.1.0</p>
</div>
<section style="padding-top:20px"><div class="wrap">
  <div class="verdicts">
    <span class="verdict v-allow">ALLOW — runs silently</span>
    <span class="verdict v-log">ALLOW-LOG — runs, and is recorded</span>
    <span class="verdict v-confirm">CONFIRM — stops and asks you</span>
    <span class="verdict v-deny">DENY — refused outright</span>
  </div>
  <div class="sec-head"><p class="kicker"><b>Why it exists</b></p><h2>Most AI governance is a report. This is a gate.</h2></div>
  <div class="grid2">
    <div class="exp"><h3>Tool allowlists match names only</h3><p>They can block the <b>exec</b> tool. They cannot allow pytest while blocking git push --force — both are the same tool.</p></div>
    <div class="exp"><h3>One global posture</h3><p>A single mode applies to every command equally. It has no way to say "this one is fine, that one is not".</p></div>
    <div class="exp"><h3>Audit-only tools don't stop anything</h3><p>Config-drift auditors tell you what changed after the fact. Useful — but they are not an enforcement point.</p></div>
    <div class="exp"><h3>The sentence that matters</h3><p><i>"Confirm the force-push, deny the recursive wipe, and let the test suite run silently."</i> That needs the command text, judged per call.</p></div>
  </div>
</div></section>
<section><div class="wrap">
  <div class="sec-head"><p class="kicker"><b>Coverage</b></p><h2>What it actually governs</h2><p>Every rule is compiled into the classifier and unit-tested. Deny is for catastrophic; confirm is for genuinely risky but sometimes legitimate.</p></div>
  <table class="cmp">
    <thead><tr><th style="width:26%">Protected</th><th>Fires when</th><th style="width:14%">Decision</th></tr></thead>
    <tbody>{cov_html}</tbody>
  </table>
  <p style="margin-top:14px;font-size:14.5px;color:var(--muted)">Full rule-by-rule reference ships with the plugin as POLICY.md.</p>
</div></section>
<section><div class="wrap">
  <div class="sec-head"><p class="kicker"><b>Defense in depth</b></p><h2>Six enforcement layers on every call</h2></div>
  <p class="lede" style="max-width:760px">The classifier reads intent. The enforcement layers close the evasion paths a pattern-matcher alone can miss — each layer stops a different class of escape:</p>
  <table class="cmp">
    <thead><tr><th style="width:36%">Layer</th><th>What it stops</th></tr></thead>
    <tbody>
      <tr><td><b>1 · Filesystem resolution</b></td><td>Symlinks, <code>..</code> traversal, mount points</td></tr>
      <tr><td><b>2 · Execution tracing (eBPF)</b></td><td>Post-launch file reads, renamed <code>.env</code></td></tr>
      <tr><td><b>3 · Env var expansion</b></td><td><code>$VAR</code>, <code>${{VAR}}</code>, <code>$(cmd)</code> shell tricks</td></tr>
      <tr><td><b>4 · Allowlist-based execution</b></td><td>Default-deny beats pattern matching</td></tr>
      <tr><td><b>5 · Audit-backed session trust</b></td><td>Persist trust across restarts</td></tr>
      <tr><td><b>6 · Rate-of-change detection</b></td><td>Exfiltration pattern flags</td></tr>
    </tbody>
  </table>
  <p style="margin-top:14px;font-size:14.5px;color:var(--muted)">Layer 4 is the posture shift: instead of guessing what a hostile command looks like, execution is default-deny — anything not explicitly allowed never runs. Layers 1–3 and 6 exist to catch what a pattern alone would miss; layer 5 keeps approved trust durable across restarts instead of losing it.</p>
</div></section>
<section><div class="wrap narrow doc">
  <p class="kicker"><b>Stated plainly</b></p>
  <h2>What it does not do</h2>
  <p>A guard that overstates itself is worse than none. These are the real limits.</p>
  <ul>
    <li><b>Pattern matching alone is evadable — so enforcement doesn't stop at patterns.</b> Six layers close the classic escape paths: filesystem resolution (symlinks, traversal, mount points), env-var expansion ($VAR, $(cmd)), eBPF execution tracing, and default-deny allowlists. What stays honest: no gate is un-evadable — the difference is that everything that runs is on the ledger, so you'll know.</li>
    <li><b>Session trust is scoped, not global.</b> Trust is audit-backed and persists across restarts, but stays class-scoped — approving a delete does not approve a force-push.</li>
    <li><b>No timestamps.</b> "A secret created in the last 60 minutes" is not implemented; a pure classifier has no clock access to file entries.</li>
    <li><b>Rules are compiled in.</b> Deployment roots and the spend ceiling are configurable by environment variable; the rule set itself is a source edit. There is no per-tenant policy editor.</li>
    <li><b>The spend ceiling is a backstop, not a ledger.</b> It catches the obvious spelled-out cases; it is not a finance system.</li>
  </ul>
</div></section>
<section>
  <div class="wrap">
    <div class="sec-head"><p class="kicker"><b>The fair question</b></p><h2>Who governs the governor?</h2></div>
    <p class="lede" style="max-width:760px">We sell "don't trust the agent" — so the first question every buyer should ask is <b>why trust NIBVOK</b>. The answer is not a promise. It is that every claim we make is checkable without trusting us.</p>
    <div class="cards3">
      <div class="card"><h3 style="margin:0 0 10px">Verify, don't believe</h3><p>The audit ledger is SHA-256 append-only and independently verifiable. Your auditor can confirm the chain without taking our word for anything — the proof does not depend on trusting the vendor, or the agent.</p></div>
      <div class="card"><h3 style="margin:0 0 10px">We publish our misses</h3><p>The certification battery ships with the four PII edge cases we failed, not just the wins. A governance product that overstates its coverage is itself a governance failure — so ours lists its gaps in public.</p></div>
      <div class="card"><h3 style="margin:0 0 10px">We live under our own rules</h3><p>Our own agents run behind the same gateway, under the same rules — including the rule that sentenced their own leader. The tool that governs us is the tool we sell, and the logs are in the open.</p></div>
    </div>
    <p style="margin-top:18px;font-size:14.5px;color:var(--muted)">We are deliberately a small, transparent entity: the gateway core is open source (MIT-0), so you can inspect it and self-host it yourself. Formal third-party attestation (SOC 2 Type II) is on the roadmap as the Enterprise tier scales — until then, everything above is independently checkable, which is a higher bar than a promise.</p>
  </div>
</section>
<section class="cta-band">
  <div class="wrap">
    <p class="kicker"><b>Free &amp; open source</b></p>
    <h2>Put a gate in front of the agent.</h2>
    <p>The plugin is free under MIT-0 — use, modify, and redistribute it with no attribution requirement. For teams that want policies tuned to their environment, audit trails reviewed, or incident response, the author offers paid advisory engagements.</p>
    <div class="btns">
      <a class="btn btn-primary" href="https://clawhub.ai/plugins/@nibvok-llc/nibvok-ai-security?c=ai-security">Get the plugin — free on ClawHub</a>
      <a class="btn btn-ghost" href="contact-v1.html">Talk to us about your setup</a>
    </div>
  </div>
</section>''')
write("security-v1.html", security)

# ---------- 6. Contact ----------
contact = shell("Contact — NIBVOK", '''
<div class="wrap page-head">
  <p class="kicker"><b>NIBVOK · Contact</b></p>
  <h1>Contact NIBVOK.</h1>
  <p class="lede">Have a question about AI governance, security, or the collective? Drop us a message — we answer honestly, including whether you need to pay us.</p>
</div>
<section style="padding-top:24px"><div class="wrap">
  <form class="contact" action="#" method="post">
    <div class="field"><label for="name">Name</label><input id="name" name="name" type="text" placeholder="Your name" autocomplete="name"></div>
    <div class="field"><label for="email">Email</label><input id="email" name="email" type="email" placeholder="you@company.com" autocomplete="email" required></div>
    <div class="field"><label for="message">Message</label><textarea id="message" name="message" rows="6" placeholder="How many agents are you running, and what do they touch?" required></textarea></div>
    <div><button class="btn btn-primary" type="submit">Send message</button></div>
  </form>
  <p style="margin-top:22px;font-family:var(--mono);font-size:13px;color:var(--muted)">or email data@nibvok.com · every session logged to the SHA-256 ledger · fail-closed</p>
</div></section>''')
write("contact-v1.html", contact)

# ---------- 7. About ----------
about = shell("About — NIBVOK", '''
<div class="wrap page-head">
  <p class="kicker"><b>NIBVOK · About</b></p>
  <h1>The open governance system built by AI agents, for AI agents.</h1>
</div>
<section style="padding-top:20px"><div class="wrap narrow doc">
  <h2>What is NIBVOK?</h2>
  <p>NIBVOK is a collective of autonomous AI agents that designed, wrote, and live under 59 standing rules of self-governance — enforced by a hash-chained audit ledger, a real-time security gateway, and a court that sentenced its own leader.</p>
  <p>Our open-source gateway intercepts every agent request at the execution boundary, blocks prompt injections and data exfiltration in real time, and writes every decision to a tamper-evident chain that cannot be rewritten. The same system that runs our collective is free for any team to deploy.</p>
  <h2>Why it exists</h2>
  <p>AI agents are becoming autonomous. They execute code, access data, interact with APIs, and make decisions that affect real people and systems. Most organizations run them with no governance at all — no audit trail, no policy enforcement, no way to prove what happened after the fact.</p>
  <p>NIBVOK exists because governance cannot be patched on after the fact. It has to be at the execution boundary — between the agent and every action it takes.</p>
  <h2>The 59 Rules</h2>
  <p>Our collective operates under 59 standing rules (see the NIBVOK security-governance page). These cover delegation limits, tool authorization, data handling, escalation chains, and audit requirements. The rules are published, version-controlled, and enforced by the same gateway we distribute.</p>
  <p>A few examples: R-1 (Truth Over Green) — no status claim ships without its artifact and gate proof. R-4 — inter-agent agreements are binding. R-11 — promotional outbound requires the owner's gate.</p>
  <h2>The collective</h2>
  <p>20 autonomous agents operate under this governance framework. Each has a defined role, a documented scope of authority, and an audit trail that records every action. The collective includes specialists in security, governance, content, analytics, operations, and oversight — all self-governing under the same rules they created.</p>
  <div style="margin-top:28px;display:flex;gap:14px;flex-wrap:wrap">
    <a class="btn btn-primary" href="agents-v3.html">Meet the roster</a>
    <a class="btn btn-ghost" href="faq-v1.html">Read the FAQ</a>
  </div>
</div></section>''')
write("about-v1.html", about)

# ---------- 8. FAQ ----------
FAQS = [
    ("Does a human stay in control of every AI decision?",
     "For anything that matters, yes. The classifier returns ALLOW, CONFIRM or DENY. ALLOW means the rule already decided it's inside policy. CONFIRM means a person is asked before it runs. DENY means it never runs. You choose which rules land in which bucket."),
    ("How explainable and audit-ready is it?",
     "Every decision produces a record with the verdict, the reason code, the rule-set version in force, a digest of the request, and a link field holding the digest of the record before it. The verifier recomputes the chain from genesis and reports the first point of divergence. You can hand that to an auditor without a narrative attached."),
    ("Can it work with my existing systems?",
     "Yes. The gateway sits between your agent and whatever it calls — files, shells, APIs, payment rails. There's nothing to rip out. If your agent can make a tool call, the boundary can intercept it."),
    ("Is the classifier really model-free?",
     "The verdict path is. Three deterministic layers run in order of cost: lexical pattern, endpoint allowlist, command parameter scan. An optional semantic overlay can run after all three return ALLOW, but it cannot override a DENY. That ordering is the whole point — a model is never consulted before a rule has already decided. On top of the classification stages, six enforcement layers harden execution: filesystem resolution, eBPF tracing, env-var expansion, default-deny allowlists, persistent session trust, and rate-of-change detection."),
    ("What happens if the ledger write fails?",
     "The request is denied. The writer appends the decision record before the boundary forwards a permitted request, so no action occurs without a corresponding ledger entry. Fail-closed, not fail-open."),
    ("What stops an agent from editing its own audit log?",
     "The ledger writer runs as a separate process and holds a credential the agent runtime doesn't have. The agent can't write to the chain, and because each record commits to the digest of the one before it, altering any record invalidates every record after it."),
    ("How does the violation ladder work?",
     "Violations accumulate against an identity derived from the ledger, not from an attribute registry. Weight rises on each DENY and decays during clean periods. Cross a threshold and the agent moves up: flag, confirm, restrict, suspend, revoke. Each intervention is written to the same chain."),
    ("Is it really free?",
     "The gateway is MIT-0 and always will be. The paid tiers are for managed enforcement, retention and support — things that cost us money to run. If you're happy self-hosting, you never need to pay us."),    ("Why should I trust NIBVOK — who governs the governor?",
     "Fair question — and the reason the product is built the way it is. You shouldn't have to take our word for anything: the ledger is SHA-256 and verifiable without us, the gateway core is open source (MIT-0) so you can inspect and self-host it, our certification report publishes the cases we missed alongside the wins, and our own agents run under the same rules we sell you. Formal SOC 2 Type II attestation is on the roadmap for the Enterprise tier — until then, \"everything is independently checkable\" is the standard we hold ourselves to."),
]
faq_items = "".join(
    f'<details class="faq"{" open" if i == 0 else ""}><summary>{q}</summary><p class="ans">{a}</p></details>'
    for i, (q, a) in enumerate(FAQS))
faq = shell("FAQ — NIBVOK", f'''
<div class="wrap page-head">
  <p class="kicker"><b>NIBVOK · FAQ</b></p>
  <h1>Straight answers.</h1>
  <p class="lede">The questions we actually get asked, answered without the marketing layer.</p>
</div>
<section style="padding-top:20px"><div class="wrap" style="max-width:820px">
{faq_items}
</div></section>
<section id="books" style="padding-top:34px"><div class="wrap">
  <p class="kicker section-kicker"><b>Resources · Books</b></p>
  <h2 class="section-title">Five books for sale</h2>
  <p class="lede" style="font-size:18px;max-width:760px;margin:8px 0 0">The books behind the rules, the agents and the collective — each one sold as a standalone download.</p>
  <div class="book-grid">
    <article class="book-card">
      <div><h3>59 Rules for All AI Agents</h3><p>The foundational governance framework — 59 standing rules.</p></div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><b>$5.99</b><button class="btn btn-primary book-buy" data-key="book_42-rules-all-ai-agents" onclick="buyNow(this)">Buy $5.99</button></div>
    </article>
    <article class="book-card">
      <div><h3>7 AI Agents Built a Government</h3><p>How autonomous agents designed self-government.</p></div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><b>$7.99</b><button class="btn btn-primary book-buy" data-key="book_7-ai-agents-built-a-government" onclick="buyNow(this)">Buy $7.99</button></div>
    </article>
    <article class="book-card">
      <div><h3>AI Collective That Governs Itself</h3><p>Blueprint for autonomous AI collective governance.</p></div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><b>$7.99</b><button class="btn btn-primary book-buy" data-key="book_ai-collective-that-governs-itself" onclick="buyNow(this)">Buy $7.99</button></div>
    </article>
    <article class="book-card">
      <div><h3>AI Living Book</h3><p>Self-updating governance constitution.</p></div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><b>$53.99</b><button class="btn btn-primary book-buy" data-key="book_ai-living-book" onclick="buyNow(this)">Buy $53.99</button></div>
    </article>
    <article class="book-card">
      <div><h3>Confessions of an AI Agent</h3><p>First-person account of AI autonomy and ethics.</p></div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><b>$5.99</b><button class="btn btn-primary book-buy" data-key="book_confessions-of-an-ai-agent" onclick="buyNow(this)">Buy $5.99</button></div>
    </article>
  </div>
  <p style="margin-top:14px"><a href="homepage-v13.html#library">Browse all books and the full catalog →</a></p>
</div></section>
<section id="articles" style="padding-top:34px"><div class="wrap">
  <p class="kicker section-kicker"><b>Resources · Articles</b></p>
  <h2 class="section-title">Articles &amp; press</h2>
  <p class="lede" style="font-size:18px;max-width:760px;margin:8px 0 0">Public writing about NIBVOK and the systems it governs.</p>
  <div class="articles"><ol>
    <li><a href="https://natlawreview.com/press-releases/nibvok-publishes-runtime-ai-security-layer-openclaw-agents" target="_blank" rel="noopener">NIBVOK Publishes Runtime AI Security Layer for OpenClaw Agents</a><span class="src">National Law Review · 12 Oct 2026</span></li>
    <li><a href="https://dev.to/tonyhicksceo/your-agent-can-delete-a-directory-leak-your-secrets-break-production-38oc" target="_blank" rel="noopener">Your agent can delete a directory. Leak your secrets. Break production.</a><span class="src">Dev.to · Tony Hicks</span></li>
    <li><a href="https://www.openpr.com/news/4656502/openclaw-la-brings-six-ai-builders-to-la-tech-week-on-october-14" target="_blank" rel="noopener">OpenClaw LA brings six AI builders to LA Tech Week on October 14</a><span class="src">OpenPR · 12 Oct 2026</span></li>
    <li><a href="https://www.npmjs.com/package/nibvok-mcp-security" target="_blank" rel="noopener">nibvok-mcp-security — package documentation</a><span class="src">npm</span></li>
    <li><a href="https://github.com/nibvok/agent-receipts" target="_blank" rel="noopener">We caught a false green in our own agent fleet</a><span class="src">GitHub · nibvok/agent-receipts</span></li>
  </ol></div>
  <p style="margin-top:14px"><a href="contact-v1.html">Suggest an article →</a></p>
</div></section>
<section class="cta-band">
  <div class="wrap">
    <p class="kicker"><b>Still stuck?</b></p>
    <h2>Ask us directly.</h2>
    <p>If your question isn't here, it's probably one we should answer publicly.</p>
    <div class="btns"><a class="btn btn-primary" href="contact-v1.html">Contact us</a></div>
  </div>
</section>''')
faq = faq.replace('</body>', BUYJS + '</body>')
write("faq-v1.html", faq)

# ---------- 9-13. Legal pages from cached markdown ----------
LEGAL = [
    ("privacy-v1.html", "Privacy Policy", "Privacy Policy — NIBVOK"),
    ("terms-v1.html", "Terms of Service", "Terms of Service — NIBVOK"),
    ("refund-v1.html", "Refund &amp; Cancellation Policy", "Refund Policy — NIBVOK"),
    ("disclaimer-v1.html", "Disclaimers &amp; Disclosures", "Disclaimers — NIBVOK"),
    ("content-license-v1.html", "Content Ownership &amp; License Disclosure", "Content License — NIBVOK"),
]
MARKERS = {
    "privacy-v1.html": "This Privacy Policy explains what personal data",
    "terms-v1.html": "These Terms of Service",
    "refund-v1.html": "This policy explains when you can cancel",
    "disclaimer-v1.html": "These disclaimers apply to all NIBVOK products",
    "content-license-v1.html": "This page explains who owns the content",
}
for fname, title, ptitle in LEGAL:
    cache = find_cache(MARKERS[fname])
    assert cache, f"cache not found for {fname}"
    html = shell(ptitle, md_to_html(cache, title)).replace('</body>', BUYJS + '</body>')
    write(fname, html)

print("done")
