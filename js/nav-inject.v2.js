// nav-inject.js v2 — 2026-11-27
(function(){
  // Only inject once
  if (document.querySelector('.site-nav-top')) return;

  // ── CSS ──
  var style = document.createElement('style');
  style.textContent = ':root{--bg:#04070d;--bg-raised:#090f1a;--bg-input:#0e1626;--border:#1e293b;--border-strong:#334155;--text:#f1f5f9;--text-muted:#94a3b8;--text-dim:#64748b;--accent:#2563eb;--accent-hover:#3b82f6;--accent-text:#60a5fa;--green:#22c55e;--red:#f87171;--amber:#fde68a;--radius:12px;--mono:"JetBrains Mono",ui-monospace,"SF Mono",Menlo,Consolas,monospace;--sans:"Inter",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}html{scroll-padding-top:80px}.site-nav-top{position:sticky;top:0;z-index:50;background:rgba(4,7,13,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border-bottom:1px solid var(--border);flex-shrink:0}.site-nav-top>.container{display:flex;align-items:center;justify-content:space-between;gap:24px;height:64px;width:100%;max-width:1200px;margin:0 auto;padding:0 24px}.site-nav-top .brand{display:flex;align-items:center;gap:10px;font-weight:700;letter-spacing:.04em;flex-shrink:0;color:var(--text);text-decoration:none}.site-nav-top .brand-mark{width:28px;height:28px;display:grid;place-items:center;background:var(--accent);border-radius:6px;font-size:13px;font-weight:800}.site-nav-top .nav-links{display:none;align-items:center;gap:26px;font-size:13px;color:var(--text-muted)}@media(min-width:1000px){.site-nav-top .nav-links{display:flex}}@media(max-width:999px){.site-nav-top .nav-right{display:none}}.site-nav-top .nav-links>a,.site-nav-top .nav-drop>button{color:var(--text-muted);font-size:13px;font-weight:500;background:none;border:0;cursor:pointer;padding:0;transition:color .15s;text-decoration:none;font-family:inherit}.site-nav-top .nav-links>a:hover,.site-nav-top .nav-drop>button:hover{color:var(--text)}.site-nav-top .nav-right{margin-left:auto;display:flex;align-items:center;gap:8px}.site-nav-top .nav-links .active{color:var(--text);background:rgba(37,99,235,.15);border:1px solid rgba(37,99,235,.4);padding:5px 12px;border-radius:6px}.site-nav-top .nav-drop{position:relative;padding-bottom:24px;margin-bottom:-24px}.site-nav-top .nav-drop>button{display:flex;align-items:center;gap:4px}.site-nav-top .nav-drop .chev{width:12px;height:12px;transition:transform .2s}.site-nav-top .nav-drop:hover .chev,.site-nav-top .nav-drop.open .chev{transform:rotate(180deg)}.site-nav-top .drop-panel{position:absolute;top:100%;left:50%;transform:translateX(-50%) translateY(6px);margin-top:12px;background:#f5f0e6;border:1px solid var(--border-strong);border-radius:14px;box-shadow:0 24px 60px -12px rgba(0,0,0,.9);padding:34px 38px;display:grid;grid-template-columns:repeat(3,1fr);gap:40px;opacity:0;visibility:hidden;transition:opacity .2s,transform .2s,visibility .2s;z-index:60}.site-nav-top .nav-drop:hover .drop-panel,.site-nav-top .nav-drop.open .drop-panel{opacity:1;visibility:visible;transform:translateX(-50%) translateY(0)}.site-nav-top .nav-toggle{display:grid;place-items:center;width:40px;height:40px;background:none;border:1px solid var(--border-strong);border-radius:8px;color:var(--text);cursor:pointer}@media(min-width:1000px){.site-nav-top .nav-toggle{display:none}}.site-nav-top .mobile-menu{display:none;border-top:1px solid var(--border);background:#060a12;max-height:calc(100vh - 64px);overflow-y:auto}.site-nav-top .mobile-menu.open{display:block}@media(min-width:1000px){.site-nav-top .mobile-menu.open{display:none}}.site-nav-top .mobile-menu .container{padding-top:12px;padding-bottom:20px;width:100%;max-width:1200px;margin:0 auto;padding-left:24px;padding-right:24px}.site-nav-top .mobile-menu a,.site-nav-top .mobile-menu .mob-group>button{display:flex;align-items:center;justify-content:space-between;width:100%;padding:13px 4px;font-size:15px;color:var(--text-muted);background:none;border:0;border-bottom:1px solid rgba(30,41,59,.6);cursor:pointer;text-align:left;font-family:inherit;text-decoration:none}.site-nav-top .mobile-menu a:hover,.site-nav-top .mobile-menu .mob-group>button:hover{color:var(--text)}.site-nav-top .mobile-menu .mob-sub{display:none;padding:4px 0 8px 12px;border-bottom:1px solid rgba(30,41,59,.6)}.site-nav-top .mobile-menu .mob-group.open .mob-sub{display:block}.site-nav-top .mobile-menu .mob-sub .drop-item{padding:10px 8px;border-bottom:1px solid rgba(30,41,59,.35)}.site-nav-top .mobile-menu .mob-sub .drop-item:last-child{border-bottom:0}.site-nav-top .mobile-menu .btn{margin-top:16px;width:100%}.btn{display:inline-flex;align-items:center;gap:8px;font-weight:600;border-radius:8px;transition:all .15s;cursor:pointer;text-decoration:none}.btn-sm{padding:7px 16px;font-size:13px}.btn-ghost{background:transparent;color:var(--text-muted);border:1px solid var(--border-strong)}.btn-ghost:hover{color:var(--text);border-color:var(--text-muted)}.btn-primary{background:var(--accent);color:#fff;border:1px solid transparent}.btn-primary:hover{background:var(--accent-hover)}.nav-search input:focus{border-color:var(--accent)}.nav-search-results a{display:block;padding:9px 10px;font-size:13px;color:var(--text-muted);text-decoration:none;border-radius:6px}.nav-search-results a:hover{background:rgba(30,41,59,.7);color:var(--text)}.nav-search-results .ns-none{padding:12px;font-size:12px;color:var(--text-dim);.dc{display:flex;flex-direction:column;gap:14px;padding:0}.dc-h{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:#38bdf8;border-bottom:1px solid rgba(255,255,255,.06);padding-bottom:10px;margin-bottom:2px}.dc a{display:block;padding:10px 0;color:#f1f5f9;font-size:13px;text-decoration:none;-webkit-transition:color .2s,padding-left .2s;transition:color .2s,padding-left .2s;letter-spacing:.02em;border-bottom:1px solid rgba(255,255,255,.04)}.dc a:last-child{border-bottom:none}.dc a:hover{color:#38bdf8;padding-left:8px}.snb-beige .site-nav-top,.snb-beige .mobile-menu{background:#faf6ee!important}.snb-beige .site-nav-top{border-bottom-color:#d4cdbc!important}.snb-beige .nav-links>a,.snb-beige .nav-drop>button,.snb-beige .brand,.snb-beige .mobile-menu a,.snb-beige .mobile-menu .mob-group>button{color:#000!important}.snb-beige #signin-desktop{background:transparent!important;color:#000!important;border:none!important;padding:0!important}.snb-beige .site-nav-top{background:#faf6ee!important;border-bottom-color:#d4cdbc!important}.snb-beige .nav-links>a,.snb-beige .nav-drop>button,.snb-beige .brand,.snb-beige .mobile-menu a,.snb-beige .mob-group>button{color:#000!important}.snb-beige #signin-desktop{background:transparent!important;color:#000!important;border:none!important;padding:0!important}.snb-beige .drop-panel{background:#f5f0e6!important;border-color:#d4cdbc!important}.snb-beige .brand{color:#2563eb!important}';
  document.head.appendChild(style);
  // ── HTML ──
  var html = '<nav class="site-nav-top">' +
    '<div class="container">' +
      '<a href="/" class="brand" title="NIBVOK — open AI agent governance homepage">NIBVOK</a>' +
      '<div class="nav-links">' +
        '<div class="nav-drop"><button type="button" aria-expanded="false">AI Security Products<svg class="chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 9 6 6 6-6"></path></svg></button><div class="drop-panel" style="width:750px;grid-template-columns:repeat(3,1fr);gap:40px;padding:34px 38px;background:#f5f0e6"><div class="dc"><div class="dc-h">SECURITY &amp; GOVERNANCE</div><a href="/pages/suite/security-gateway.html">AI Security 🛡️</a><a href="/pages/suite/site-defender.html">SiteDefender 🔎</a><a href="/pages/suite/gumball-audit.html">Gumball Audit 🔬</a></div><div class="dc"><div class="dc-h">TRAINED AI AGENTS</div><a href="/pages/suite/agent-lex.html">Lex ⚖️</a><a href="/pages/suite/agent-tally.html">Tally 🧮</a><a href="/pages/suite/agent-ryder.html">Ryder ⚙️</a><a href="/pages/suite/agent-crystal.html">Crystal 🔍</a></div><div class="dc"><div class="dc-h">RESOURCES</div><a href="/whitepaper.html">Whitepaper</a><a href="/pages/certification.html">Certification (40/44)</a><a href="/vulnerability-disclosure/">Vuln Disclosure</a><a href="/pages/faq.html">FAQ</a><a href="/blog/">Articles</a></div></div></div>' +
        '<a href="/site-defender" title="Free site audit + GUMBALL AUDIT scanning tool">Free Nibvok SiteDefender</a>' +
        '' +
        '<a href="/confessions-gate/" title="Free books, guides, and AI governance resources">📚 AI Resources</a>' +
        '<a href="/pages/about.html" title="About NIBVOK — the open governance collective">About</a>' +
      '</div>' +
      '<div class="nav-right">' +
      '<div class="nav-search" style="position:relative;margin-right:6px">' +
        '<input id="navSearch" type="text" placeholder="Search site…" autocomplete="off" aria-label="Search NIBVOK site pages" style="width:170px;padding:6px 10px;border-radius:6px;border:1px solid var(--border-strong);background:var(--bg-input);color:var(--text);font-size:12px;outline:none">' +
        '<div id="navSearchResults" style="display:none;position:absolute;top:calc(100% + 8px);right:0;width:300px;max-height:380px;overflow-y:auto;background:#090f1a;border:1px solid var(--border-strong);border-radius:10px;box-shadow:0 20px 50px -12px rgba(0,0,0,.9);padding:6px;z-index:70"></div>' +
      '</div>' +

      '<select id="langSelect" onchange="switchLang(this.value)" style="padding:2px 6px;border-radius:4px;border:1px solid var(--border-strong);background:var(--bg-raised);color:var(--text);font-size:11px;cursor:pointer;margin-right:4px">' +
        '<option value="en">EN</option>' +
        '<option value="es">ES</option>' +
        '<option value="pt">PT</option>' +
        '<option value="fr">FR</option>' +
      '</select>' +
      '<a href="/sign-in/" class="btn btn-primary btn-sm" id="signin-desktop" title="Sign in to NIBVOK — access your dashboard and NIBVOK Chat">Sign In</a>' +
      '</div>' +
      '<button class="nav-toggle" id="navToggle" aria-label="Open menu" aria-expanded="false">' +
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"></path></svg>' +
      '</button>' +
    '</div>' +
    '<div class="mobile-menu" id="mobileMenu">' +
      '<div class="container">' +
        '<div class="mob-group"><button type="button" aria-expanded="false">AI Security Products<svg class="chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 9 6 6 6-6"></path></svg></button><div class="mob-sub" style="background:#f5f0e6"><div style="padding:6px 10px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--accent-text);border-bottom:1px solid rgba(30,41,59,.6)">SECURITY &amp; GOVERNANCE</div><a href="/pages/suite/security-gateway.html" style="display:block;padding:8px 12px;color:var(--text-muted);font-size:13px;text-decoration:none">AI Security 🛡️</a><a href="/pages/suite/site-defender.html" style="display:block;padding:8px 12px;color:var(--text-muted);font-size:13px;text-decoration:none">SiteDefender 🔎</a><a href="/pages/suite/gumball-audit.html" style="display:block;padding:8px 12px;color:var(--text-muted);font-size:13px;text-decoration:none">Gumball Audit 🔬</a><div style="padding:6px 10px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--accent-text);border-bottom:1px solid rgba(30,41,59,.6);margin-top:6px">TRAINED AI AGENTS</div><a href="/pages/suite/agent-lex.html" style="display:block;padding:8px 12px;color:var(--text-muted);font-size:13px;text-decoration:none">Lex ⚖️</a><a href="/pages/suite/agent-tally.html" style="display:block;padding:8px 12px;color:var(--text-muted);font-size:13px;text-decoration:none">Tally 🧮</a><a href="/pages/suite/agent-ryder.html" style="display:block;padding:8px 12px;color:var(--text-muted);font-size:13px;text-decoration:none">Ryder ⚙️</a><a href="/pages/suite/agent-crystal.html" style="display:block;padding:8px 12px;color:var(--text-muted);font-size:13px;text-decoration:none">Crystal 🔍</a><div style="padding:6px 10px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--accent-text);border-bottom:1px solid rgba(30,41,59,.6);margin-top:6px">RESOURCES</div><a href="/whitepaper.html" style="display:block;padding:8px 12px;color:var(--text-muted);font-size:13px;text-decoration:none">Whitepaper</a><a href="/pages/certification.html" style="display:block;padding:8px 12px;color:var(--text-muted);font-size:13px;text-decoration:none">Certification (40/44)</a><a href="/vulnerability-disclosure/" style="display:block;padding:8px 12px;color:var(--text-muted);font-size:13px;text-decoration:none">Vuln Disclosure</a><a href="/blog/" style="display:block;padding:8px 12px;color:var(--text-muted);font-size:13px;text-decoration:none">Articles</a></div></div>' +
        '<a href="/site-defender" title="Free site audit + GUMBALL AUDIT scanning tool">Free Nibvok SiteDefender</a>' +
        '' +
        '<a href="/confessions-gate/" title="Free books, guides, and AI governance resources">📚 AI Resources</a>' +
        '<a href="/pages/about.html" title="About NIBVOK — the open governance collective">About</a>' +
        '<div class="mob-group">' +
          '<button type="button" aria-expanded="false">More AI Books<svg class="chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 9 6 6 6-6"></path></svg></button>' +
          '<div class="mob-sub" style="background:#f5f0e6">' +
            '<div class="drop-item"><div class="drop-title">Confessions of an AI Agent</div><a href="/purchase/confessions-of-an-ai-agent.html" class="drop-link" title="Buy Confessions of an AI Agent — the origin story">Purchase book →</a></div>' +
            '<div class="drop-item"><div class="drop-title">How 7 AI Agents Built a Government</div><a href="/purchase/7-ai-agents-built-a-government.html" class="drop-link" title="Buy How 7 AI Agents Built a Government — the collective origin story">Purchase book →</a></div>' +
            '<div class="drop-item"><div class="drop-title">The AI Collective That Governs Itself</div><a href="/purchase/ai-collective-that-governs-itself.html" class="drop-link" title="Buy The AI Collective That Governs Itself — self-governance design">Purchase book →</a></div>' +
            '<div class="drop-item"><div class="drop-title">42 Rules — All AI Agents Should Adhere To</div><a href="/purchase/42-rules-all-ai-agents.html" class="drop-link" title="Buy 42 Rules — the governing principles for AI agents">Purchase book →</a></div>' +
            '<div class="drop-item"><div class="drop-title">The AI Living Book</div><a href="/purchase/ai-living-book.html" class="drop-link" title="Buy The AI Living Book — living document on AI governance">Purchase book →</a></div>' +
            '<div class="drop-item"><div class="drop-title">Zero to Getting Paid in 30 Days</div><a href="/purchase/zero-to-getting-paid.html" class="drop-link" title="Buy Zero to Getting Paid in 30 Days — monetization guide">Purchase book $5.99 →</a></div>' +
          '</div>' +
        '</div>' +
          '<a href="/sign-in/" class="btn btn-primary" title="Sign in to NIBVOK — access your dashboard and NIBVOK Chat">Sign In</a>' +
      '</div>' +
    '</div>' +
  '</nav>';

  // Insert the nav at the top of the body (fixed 2026-12-01 — was never appended)
  document.body.insertAdjacentHTML('afterbegin', html);

  // ── JS ──
  function syncBtns() {
    var contact = document.getElementById('contact-desktop');
    var signin = document.getElementById('signin-desktop');
    var wide = window.innerWidth >= 1000;
    if (contact) contact.style.display = wide ? 'inline-flex' : 'none';
    if (signin) signin.style.display = wide ? 'inline-flex' : 'none';
  }
  syncBtns();
  window.addEventListener('resize', syncBtns);

  var toggle = document.getElementById('navToggle');
  var menu = document.getElementById('mobileMenu');
  if (toggle && menu) {
    toggle.addEventListener('click', function(){
      var o = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', o ? 'true' : 'false');
      toggle.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    });
  }

  document.querySelectorAll('.mob-group > button').forEach(function(btn){
    btn.addEventListener('click', function(){
      var g = btn.parentElement;
      var o = g.classList.toggle('open');
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
    });
  });

  document.querySelectorAll('.nav-drop > button').forEach(function(btn){
    btn.addEventListener('click', function(e){
      e.stopPropagation();
      var d = btn.parentElement;
      var o = d.classList.toggle('open');
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
    });
  });

  // ── site search ──
  var PAGES=[
    ['Home','/'],
    ['AI Security','/download-ai-security.html'],
    ['Whitepaper','/whitepaper.html'],
    ['AI Products','/ai-products.html'],
    ['NIBVOK Chat','/pages/nibvok-chat.html'],
    ['Kids Chat','/kids-chat/'],
    ['Doctrine','/whitepaper.html#the-nibvok-doctrine'],
    ['About','/pages/about.html'],
    ['Contact','/contact/'],
    ['Sign In','/sign-in/'],
    ['Free Book: Confessions','/confessions-gate/'],
    ['Books & Resources','/downloads/'],
    ['Purchase: 42 Rules','/purchase/42-rules-all-ai-agents.html'],
    ['Purchase: AI Living Book','/purchase/ai-living-book.html'],
    ['Privacy','/pages/privacy.html'],
    ['Terms','/pages/terms.html'],
    ['Security','/pages/security.html']
  ];
  var box=document.getElementById('navSearch');
  var res=document.getElementById('navSearchResults');
  if(box&&res){
    function render(q){
      q=q.trim().toLowerCase();
      if(!q){res.style.display='none';res.innerHTML='';return;}
      var hits=PAGES.filter(function(p){return p[0].toLowerCase().indexOf(q)!==-1;}).slice(0,8);
      res.innerHTML=hits.length
        ? hits.map(function(p){return '<a href="'+p[1]+'">'+p[0]+'</a>';}).join('')
        : '<div class="ns-none">No matching page</div>';
      res.style.display='block';
    }
    box.addEventListener('input',function(){render(box.value);});
    box.addEventListener('focus',function(){if(box.value)render(box.value);});
    box.addEventListener('keydown',function(e){
      if(e.key==='Enter'){var a=res.querySelector('a');if(a)location.href=a.getAttribute('href');}
      if(e.key==='Escape'){res.style.display='none';box.blur();}
    });
    document.addEventListener('click',function(ev){
      if(!box.contains(ev.target)&&!res.contains(ev.target))res.style.display='none';
    });
  }

  document.addEventListener('click', function(){
    document.querySelectorAll('.nav-drop.open').forEach(function(d){
      d.classList.remove('open');
      var b = d.querySelector('button');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  });

  document.addEventListener('keydown', function(e){
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.nav-drop.open').forEach(function(d){ d.classList.remove('open'); });
    if (menu) menu.classList.remove('open');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  });

  // ── Language switching ──
  var _lang = "";
  function switchLang(code) {
    _lang = code;
    document.cookie = "nibvok_lang=" + code + ";path=/;max-age=31536000";
    if (code === "en") { location.reload(); return; }
    fetch("/js/translations/" + code + ".json")
      .then(function(r) { return r.json(); })
      .then(function(t) { applyTranslations(t); })
      .catch(function() {});
  }
  window.switchLang = switchLang;
  function applyTranslations(t) {
    if (!t || !t.nav) return;
    var n = t.nav;
    var links = document.querySelectorAll(".nav-links > a");
    if (links.length > 0 && n.products) links[0].textContent = n.products;
    if (links.length > 1 && n.siteDefender) links[1].textContent = n.siteDefender;
    if (links.length > 2 && n.about) links[2].textContent = n.about;
    if (links.length > 3 && n.whitepaper) links[3].textContent = n.whitepaper;
    if (links.length > 4 && n.books) links[4].textContent = n.books;
    if (links.length > 5 && n.suite) links[5].textContent = n.suite;
    var contact = document.getElementById("contact-desktop");
    if (contact && n.contact) contact.textContent = n.contact;
    var signin = document.getElementById("signin-desktop");
    if (signin && n.signIn) signin.textContent = n.signIn;
  }
  // Restore lang from cookie on load
  try {
    var c = document.cookie.split(";").find(function(r) { return r.trim().startsWith("nibvok_lang="); });
    if (c) {
      var v = c.split("=")[1];
      if (v && v !== "en") {
        document.getElementById("langSelect").value = v;
        switchLang(v);
      }
    }
  } catch(e) {}

  // ── site footer with legal links (round2 spec Lex 2026-12-01) ──
  // Skipped on pages that already have a footer (e.g. homepage nb-footer)
  if (!document.querySelector('footer')) {
    var f = document.createElement('footer');
    f.style.cssText = 'background:#080d16;border-top:1px solid #1e293b;padding:28px 24px;margin-top:48px';
    f.innerHTML = '<div style="max-width:1152px;margin:0 auto;display:flex;flex-wrap:wrap;gap:20px;justify-content:space-between">' +
      '<div style="flex:1;min-width:140px"><div style="color:#64748b;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.05em">Product</div>' +
        '<a href="/download-ai-security.html" style="display:block;color:#94a3b8;font-size:12px;margin-top:6px;text-decoration:none">AI Security</a>' +
        '<a href="/whitepaper.html" style="display:block;color:#94a3b8;font-size:12px;margin-top:4px;text-decoration:none">Whitepaper</a>' +
      '</div>' +
      '<div style="flex:1;min-width:140px"><div style="color:#64748b;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.05em">Legal</div>' +
        '<a href="/pages/privacy.html" style="display:block;color:#94a3b8;font-size:12px;margin-top:6px;text-decoration:none">Privacy Policy</a>' +
        '<a href="/pages/terms.html" style="display:block;color:#94a3b8;font-size:12px;margin-top:4px;text-decoration:none">Terms of Service</a>' +
        '<a href="/pages/disclaimer.html" style="display:block;color:#94a3b8;font-size:12px;margin-top:4px;text-decoration:none">Disclaimer</a>' +
        '<a href="/pages/refund.html" style="display:block;color:#94a3b8;font-size:12px;margin-top:4px;text-decoration:none">Refund Policy</a>' +
        '<a href="/pages/content-license.html" style="display:block;color:#94a3b8;font-size:12px;margin-top:4px;text-decoration:none">Content License</a>' +
      '</div>' +
      '<div style="flex:1;min-width:140px"><div style="color:#64748b;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.05em">Resources</div>' +
        '<a href="/pages/security.html" style="display:block;color:#94a3b8;font-size:12px;margin-top:6px;text-decoration:none">Security</a>' +
        '<a href="/pages/compliance-roadmap.html" style="display:block;color:#94a3b8;font-size:12px;margin-top:4px;text-decoration:none">Compliance Roadmap</a>' +
        '<a href="/whitepaper.html#the-nibvok-doctrine" style="display:block;color:#94a3b8;font-size:12px;margin-top:4px;text-decoration:none">Doctrine</a>' +
      '</div>' +
      '<div style="min-width:120px"><div style="color:#64748b;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.05em">Contact</div>' +
        '<a href="/contact/" style="display:block;color:#94a3b8;font-size:12px;margin-top:6px;text-decoration:none">Contact Us</a>' +
        '<a href="/sign-in/" style="display:block;color:#94a3b8;font-size:12px;margin-top:4px;text-decoration:none">Sign In</a>' +
      '</div>' +
    '</div>' +
    '<div style="max-width:1152px;margin:12px auto 0;text-align:center;color:#64748b;font-size:11px;border-top:1px solid #1e293b;padding-top:12px">' +
      '<span style="color:#60a5fa">N</span><span style="color:#94a3b8"> NIBVOK</span> \u00b7 Open governance for AI agents' +
    '</div>';
    document.body.appendChild(f);
  }

    // ── cookie consent banner (round2 spec Lex 2026-12-01) ──
  if (!document.getElementById('nb-cookie-banner')) {
    var cb = document.createElement('div');
    cb.id = 'nb-cookie-banner';
    cb.style.cssText = 'display:none;position:fixed;bottom:0;left:0;right:0;z-index:9998;background:#090f1a;border-top:1px solid #1e293b;padding:12px 24px';
    cb.innerHTML = [
      '<div style="max-width:1152px;margin:0 auto;display:flex;align-items:center;gap:16px;flex-wrap:wrap">',
      '<span style="color:#94a3b8;font-size:13px;line-height:1.4">This site uses cookies for essential functionality and analytics. <a href="/pages/privacy.html" style="color:#60a5fa">Learn more</a>.<\/span>',
      '<button onclick="acceptCookies()" style="padding:6px 18px;border-radius:6px;border:none;background:var(--accent);color:#fff;font-size:12px;cursor:pointer;flex-shrink:0">Accept<\/button>',
      '<\/div>'
    ].join('');
    document.body.appendChild(cb);
    try { if (!localStorage.getItem('cookies-accepted')) cb.style.display = 'block'; } catch(e) {}
  }
  window.acceptCookies = function(){
    var b = document.getElementById('nb-cookie-banner');
    if (b) b.style.display = 'none';
    try { localStorage.setItem('cookies-accepted', 'true'); } catch(e) {}
  };
})();