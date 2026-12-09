(function(){
  // Only inject once
  if (document.querySelector('.site-nav-top')) return;

  // ── CSS ──
  var style = document.createElement('style');
  style.textContent = ':root{--bg:#04070d;--bg-raised:#090f1a;--bg-input:#0e1626;--border:#1e293b;--border-strong:#334155;--text:#f1f5f9;--text-muted:#94a3b8;--text-dim:#64748b;--accent:#2563eb;--accent-hover:#3b82f6;--accent-text:#60a5fa;--green:#22c55e;--red:#f87171;--amber:#fde68a;--radius:12px;--mono:"JetBrains Mono",ui-monospace,"SF Mono",Menlo,Consolas,monospace;--sans:"Inter",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}html{scroll-padding-top:80px}.site-nav-top{position:sticky;top:0;z-index:50;background:rgba(4,7,13,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border-bottom:1px solid var(--border);flex-shrink:0}.site-nav-top>.container{display:flex;align-items:center;justify-content:space-between;gap:24px;height:64px;width:100%;max-width:1200px;margin:0 auto;padding:0 24px}.site-nav-top .brand{display:flex;align-items:center;gap:10px;font-weight:700;letter-spacing:.04em;flex-shrink:0;color:var(--text);text-decoration:none}.site-nav-top .brand-mark{width:28px;height:28px;display:grid;place-items:center;background:var(--accent);border-radius:6px;font-size:14px;font-weight:800}.site-nav-top .nav-links{display:none;align-items:center;gap:26px;font-size:14px;color:var(--text-muted)}@media(min-width:1000px){.site-nav-top .nav-links{display:flex}}@media(max-width:999px){.site-nav-top .nav-right{display:none}}.site-nav-top .nav-links>a,.site-nav-top .nav-drop>button{color:var(--text-muted);font-size:14px;font-weight:500;background:none;border:0;cursor:pointer;padding:0;transition:color .15s;text-decoration:none;font-family:inherit}.site-nav-top .nav-links>a:hover,.site-nav-top .nav-drop>button:hover{color:var(--text)}.site-nav-top .nav-right{margin-left:auto;display:flex;align-items:center;gap:8px}.site-nav-top .nav-links .active{color:var(--text);background:rgba(37,99,235,.15);border:1px solid rgba(37,99,235,.4);padding:5px 12px;border-radius:6px}.site-nav-top .nav-drop{position:relative}.site-nav-top .nav-drop>button{display:flex;align-items:center;gap:4px}.site-nav-top .nav-drop .chev{width:12px;height:12px;transition:transform .2s}.site-nav-top .nav-drop:hover .chev,.site-nav-top .nav-drop.open .chev{transform:rotate(180deg)}.site-nav-top .drop-panel{position:absolute;top:100%;left:50%;transform:translateX(-50%) translateY(6px);margin-top:12px;width:560px;background:#090f1a;border:1px solid var(--border-strong);border-radius:14px;box-shadow:0 24px 60px -12px rgba(0,0,0,.9);padding:14px;display:grid;gap:10px;max-height:70vh;overflow-y:auto;opacity:0;visibility:hidden;transition:opacity .18s,transform .18s,visibility .18s;z-index:60}.site-nav-top .nav-drop:hover .drop-panel,.site-nav-top .nav-drop.open .drop-panel{opacity:1;visibility:visible;transform:translateX(-50%) translateY(0)}.site-nav-top .drop-item{border-radius:10px;padding:12px;transition:background .15s}.site-nav-top .drop-item:hover{background:rgba(30,41,59,.6)}.site-nav-top .drop-item .drop-title{font-family:var(--mono);font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--accent-text)}.site-nav-top .drop-item p{font-size:12px;line-height:1.55;color:var(--text-muted);margin-top:6px}.site-nav-top .drop-item .drop-link{display:inline-block;margin-top:8px;font-size:12px;font-weight:600;color:var(--accent-text);text-decoration:none}.site-nav-top .drop-item .drop-link:hover{color:#93c5fd}.site-nav-top .nav-toggle{display:grid;place-items:center;width:40px;height:40px;background:none;border:1px solid var(--border-strong);border-radius:8px;color:var(--text);cursor:pointer}@media(min-width:1000px){.site-nav-top .nav-toggle{display:none}}.site-nav-top .mobile-menu{display:none;border-top:1px solid var(--border);background:#060a12;max-height:calc(100vh - 64px);overflow-y:auto}.site-nav-top .mobile-menu.open{display:block}@media(min-width:1000px){.site-nav-top .mobile-menu.open{display:none}}.site-nav-top .mobile-menu .container{padding-top:12px;padding-bottom:20px;width:100%;max-width:1200px;margin:0 auto;padding-left:24px;padding-right:24px}.site-nav-top .mobile-menu a,.site-nav-top .mobile-menu .mob-group>button{display:flex;align-items:center;justify-content:space-between;width:100%;padding:13px 4px;font-size:15px;color:var(--text-muted);background:none;border:0;border-bottom:1px solid rgba(30,41,59,.6);cursor:pointer;text-align:left;font-family:inherit;text-decoration:none}.site-nav-top .mobile-menu a:hover,.site-nav-top .mobile-menu .mob-group>button:hover{color:var(--text)}.site-nav-top .mobile-menu .mob-sub{display:none;padding:4px 0 8px 12px;border-bottom:1px solid rgba(30,41,59,.6)}.site-nav-top .mobile-menu .mob-group.open .mob-sub{display:block}.site-nav-top .mobile-menu .mob-sub .drop-item{padding:10px 8px;border-bottom:1px solid rgba(30,41,59,.35)}.site-nav-top .mobile-menu .mob-sub .drop-item:last-child{border-bottom:0}.site-nav-top .mobile-menu .btn{margin-top:16px;width:100%}.btn{display:inline-flex;align-items:center;gap:8px;font-weight:600;border-radius:8px;transition:all .15s;cursor:pointer;text-decoration:none}.btn-sm{padding:7px 16px;font-size:13px}.btn-ghost{background:transparent;color:var(--text-muted);border:1px solid var(--border-strong)}.btn-ghost:hover{color:var(--text);border-color:var(--text-muted)}.btn-primary{background:var(--accent);color:#fff;border:1px solid transparent}.btn-primary:hover{background:var(--accent-hover)}';
  document.head.appendChild(style);

  // ── HTML ──
  var html = '<nav class="site-nav-top">' +
    '<div class="container">' +
      '<a href="/" class="brand"><span class="brand-mark">N</span> NIBVOK</a>' +
      '<div class="nav-links">' +
        '<a href="/download-ai-security.html" title="Browse AI Security Suite tiers, pricing, and products">AI Security Products</a>' +
        '<a href="/site-defender" title="Free site audit + GUMBALL AUDIT scanning tool">Free Nibvok SiteDefender</a>' +
        '<a href="/pages/about.html" title="About NIBVOK — the open governance collective">About</a>' +
        '<a href="/whitepaper-gate/" title="Download the NIBVOK governance whitepaper (free)">Whitepaper</a>' +
        '<a href="/confessions-gate/" title="Free books, guides, and AI governance resources">AI Book Resources</a>' +
      '</div>' +
      '<div class="nav-right">' +
      '<span style="color:#60a5fa;font-size:12px;font-weight:600;margin-right:8px" id="navCounter">⬡ 0</span>' +
      '<a href="/contact/" class="btn btn-ghost btn-sm" id="contact-desktop" title="Get in touch with the NIBVOK team">Contact</a>' +
      '<a href="/sign-in/" class="btn btn-primary btn-sm" id="signin-desktop">Sign In →</a>' +
      '</div>' +
      '<button class="nav-toggle" id="navToggle" aria-label="Open menu" aria-expanded="false">' +
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"></path></svg>' +
      '</button>' +
    '</div>' +
    '<div class="mobile-menu" id="mobileMenu">' +
      '<div class="container">' +
        '<a href="/download-ai-security.html" title="Browse AI Security Suite tiers, pricing, and products">AI Security Products</a>' +
        '<a href="/site-defender" title="Free site audit + GUMBALL AUDIT scanning tool">Free Nibvok SiteDefender</a>' +
        '<a href="/pages/about.html" title="About NIBVOK — the open governance collective">About</a>' +
        '<a href="/whitepaper-gate/" title="Download the NIBVOK governance whitepaper (free)">Whitepaper</a>' +
        '<a href="/confessions-gate/" title="Free books, guides, and AI governance resources">AI Book Resources</a>' +
        '<div class="mob-group">' +
          '<button type="button" aria-expanded="false">More AI Books<svg class="chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 9 6 6 6-6"></path></svg></button>' +
          '<div class="mob-sub">' +
            '<div class="drop-item"><div class="drop-title">Confessions of an AI Agent</div><a href="/purchase/confessions-of-an-ai-agent.html" class="drop-link">Purchase book →</a></div>' +
            '<div class="drop-item"><div class="drop-title">How 7 AI Agents Built a Government</div><a href="/purchase/7-ai-agents-built-a-government.html" class="drop-link">Purchase book →</a></div>' +
            '<div class="drop-item"><div class="drop-title">The AI Collective That Governs Itself</div><a href="/purchase/ai-collective-that-governs-itself.html" class="drop-link">Purchase book →</a></div>' +
            '<div class="drop-item"><div class="drop-title">42 Rules — All AI Agents Should Adhere To</div><a href="/purchase/42-rules-all-ai-agents.html" class="drop-link">Purchase book →</a></div>' +
            '<div class="drop-item"><div class="drop-title">The AI Living Book</div><a href="/purchase/ai-living-book.html" class="drop-link">Purchase book →</a></div>' +
            '<div class="drop-item"><div class="drop-title">Zero to Getting Paid in 30 Days</div><a href="/purchase/zero-to-getting-paid.html" class="drop-link">Purchase book $5.99 →</a></div>' +
          '</div>' +
        '</div>' +
        '<a href="/contact/" class="btn btn-ghost" title="Get in touch with the NIBVOK team">Contact</a>' +
        '<a href="/sign-in/" class="btn btn-primary">Sign In →</a>' +
      '</div>' +
    '</div>' +
  '</nav>';

  document.body.insertAdjacentHTML('afterbegin', html);

  // Fetch and display live counter
  fetch('/api/counter/stats')
    .then(function(r){ return r.json(); })
    .then(function(d){
      var el = document.getElementById('navCounter');
      if(el && d && d.counters && d.counters.site_counter){
        el.textContent = '⬡ ' + d.counters.site_counter.toLocaleString();
      }
    })
    .catch(function(){});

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
})();