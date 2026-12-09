// NIBVOK Universal Nav Injector
(function() {
  var navHTML = `<div class="bg-light-primary text-light-on-primary text-center py-1.5 px-4 text-xs font-medium tracking-wide" style="background:#0B57D0;color:#FFFFFF">ChatGPT and its buddies sell you the brain. NIBVOK governs what the brain is allowed to do.</div>
<header class="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant">
      <div class="max-w-7xl mx-auto px-4 md:px-page-margin h-14 flex items-center justify-between gap-4">
        <div class="flex items-center gap-6">
          <a href="#top" class="font-headline text-title-lg font-bold tracking-tight text-light-on-surface" data-design-text-token="title-lg">NIBVOK</a>

          <nav aria-label="Primary navigation" class="hidden lg:flex items-center gap-5">
            <div class="relative">
              <button type="button" id="nav-products-btn" aria-expanded="false" aria-haspopup="true" aria-controls="nav-products-menu" class="font-body text-body-sm font-normal text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center gap-1 py-1.5">
                <span data-design-text-token="body-sm">AI Security Products</span>
                <span class="material-symbols-outlined text-body-md" aria-hidden="true">expand_more</span>
              </button>

              <div id="nav-products-menu" role="menu" aria-labelledby="nav-products-btn" class="hidden absolute left-0 top-full mt-2 w-64 rounded-md bg-light-surface-container-lowest border border-light-outline-variant py-2 z-50 shadow-xl">
                <div class="px-4 py-1 font-mono text-label-xs text-light-on-surface-variant uppercase tracking-wide">Industries</div>
                <a href="/industries/healthcare/" role="menuitem" class="flex items-center gap-2.5 px-4 py-2 font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low">
                  <span data-design-text-token="body-sm">🏥 Healthcare</span>
                </a>
                <a href="/industries/finance/" role="menuitem" class="flex items-center gap-2.5 px-4 py-2 font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low">
                  <span data-design-text-token="body-sm">💰 Finance</span>
                </a>
                <a href="/industries/legal/" role="menuitem" class="flex items-center gap-2.5 px-4 py-2 font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low">
                  <span data-design-text-token="body-sm">⚖️ Legal</span>
                </a>
                <a href="/industries/ecommerce/" role="menuitem" class="flex items-center gap-2.5 px-4 py-2 font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low">
                  <span data-design-text-token="body-sm">🛒 E-commerce</span>
                </a>
                <a href="/industries/education/" role="menuitem" class="flex items-center gap-2.5 px-4 py-2 font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low">
                  <span data-design-text-token="body-sm">🎓 Education</span>
                </a>
                <a href="/industries/real-estate/" role="menuitem" class="flex items-center gap-2.5 px-4 py-2 font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low">
                  <span data-design-text-token="body-sm">🏠 Real Estate</span>
                </a>
                <a href="/industries/hr/" role="menuitem" class="flex items-center gap-2.5 px-4 py-2 font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low">
                  <span data-design-text-token="body-sm">👥 HR</span>
                </a>
                <a href="/industries/logistics/" role="menuitem" class="flex items-center gap-2.5 px-4 py-2 font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low">
                  <span data-design-text-token="body-sm">🚚 Logistics</span>
                </a>
                <a href="/industries/transportation/" role="menuitem" class="flex items-center gap-2.5 px-4 py-2 font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low">
                  <span data-design-text-token="body-sm">🚗 Transportation</span>
                </a>
                <a href="/industries/airlines/" role="menuitem" class="flex items-center gap-2.5 px-4 py-2 font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low">
                  <span data-design-text-token="body-sm">✈️ Airlines</span>
                </a>
                <a href="/industries/construction/" role="menuitem" class="flex items-center gap-2.5 px-4 py-2 font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low">
                  <span data-design-text-token="body-sm">🏗️ Construction</span>
                </a>
              </div>
            </div>

            <div class="relative">
              <button type="button" id="nav-agents-btn" aria-expanded="false" aria-haspopup="true" aria-controls="nav-agents-menu" class="font-body text-body-sm font-normal text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center gap-1 py-1.5">
                <span data-design-text-token="body-sm">Trained AI Agents</span>
                <span class="material-symbols-outlined text-body-md" aria-hidden="true">expand_more</span>
              </button>

              <div id="nav-agents-menu" role="menu" aria-labelledby="nav-agents-btn" class="hidden absolute left-0 top-full mt-2 w-64 rounded-md bg-light-surface-container-lowest border border-light-outline-variant py-2 z-50">
                <div class="px-4 py-1 font-mono text-label-sm text-light-on-surface-variant tracking-wider uppercase" data-design-text-token="label-sm">Agent Resumes</div>
                <button type="button" data-agent="lex" role="menuitem" class="agent-resume-trigger w-full flex items-center justify-between gap-2 px-4 py-2 text-left font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low">
                  <span class="inline-flex items-center gap-2.5">
                    <span class="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">balance</span>
                    <span><strong class="block font-medium text-light-on-surface">Lex</strong><span class="block text-label-sm text-light-on-surface-variant">Legal &amp; Governance</span></span>
                  </span>
                  <span class="font-mono text-label-sm text-light-primary" data-design-text-token="label-sm">Resume</span>
                </button>
                <button type="button" data-agent="tally" role="menuitem" class="agent-resume-trigger w-full flex items-center justify-between gap-2 px-4 py-2 text-left font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low">
                  <span class="inline-flex items-center gap-2.5">
                    <span class="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">calculate</span>
                    <span><strong class="block font-medium text-light-on-surface">Tally</strong><span class="block text-label-sm text-light-on-surface-variant">Finance &amp; Accounting</span></span>
                  </span>
                  <span class="font-mono text-label-sm text-light-primary" data-design-text-token="label-sm">Resume</span>
                </button>
                <button type="button" data-agent="ryder" role="menuitem" class="agent-resume-trigger w-full flex items-center justify-between gap-2 px-4 py-2 text-left font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low">
                  <span class="inline-flex items-center gap-2.5">
                    <span class="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">settings</span>
                    <span><strong class="block font-medium text-light-on-surface">Ryder</strong><span class="block text-label-sm text-light-on-surface-variant">Engineering &amp; Ops</span></span>
                  </span>
                  <span class="font-mono text-label-sm text-light-primary" data-design-text-token="label-sm">Resume</span>
                </button>
                <button type="button" data-agent="crystal" role="menuitem" class="agent-resume-trigger w-full flex items-center justify-between gap-2 px-4 py-2 text-left font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low">
                  <span class="inline-flex items-center gap-2.5">
                    <span class="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">manage_search</span>
                    <span><strong class="block font-medium text-light-on-surface">Crystal</strong><span class="block text-label-sm text-light-on-surface-variant">Marketing &amp; Research</span></span>
                  </span>
                  <span class="font-mono text-label-sm text-light-primary" data-design-text-token="label-sm">Resume</span>
                </button>
                <button type="button" data-agent="james" role="menuitem" class="agent-resume-trigger w-full flex items-center justify-between gap-2 px-4 py-2 text-left font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low">
                  <span class="inline-flex items-center gap-2.5">
                    <span class="material-symbols-outlined text-title-md text-light-secondary" aria-hidden="true">verified_user</span>
                    <span><strong class="block font-medium text-light-on-surface">James</strong><span class="block text-label-sm text-light-on-surface-variant">Boundary &amp; Security Ops</span></span>
                  </span>
                  <span class="font-mono text-label-sm text-light-primary" data-design-text-token="label-sm">Resume</span>
                </button>
              </div>
            </div>

            <a href="#gumball-audit" class="font-body text-body-sm text-light-on-surface-variant hover:text-light-on-surface" data-design-text-token="body-sm">Free Nibvok SiteDefender</a>

            <div class="relative">
              <button type="button" id="nav-resources-btn" aria-expanded="false" aria-haspopup="true" aria-controls="nav-resources-menu" class="font-body text-body-sm font-normal text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center gap-1 py-1.5">
                <span class="material-symbols-outlined text-body-md text-light-primary" aria-hidden="true">menu_book</span>
                <span data-design-text-token="body-sm">AI Resources</span>
                <span class="material-symbols-outlined text-body-md" aria-hidden="true">expand_more</span>
              </button>

              <div id="nav-resources-menu" role="menu" aria-labelledby="nav-resources-btn" class="hidden absolute left-0 top-full mt-2 w-56 rounded-md bg-light-surface-container-lowest border border-light-outline-variant py-2 z-50">
                <a href="/whitepaper.html" role="menuitem" class="block px-4 py-2 font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low" data-design-text-token="body-sm">Whitepaper</a>
                <a href="/pages/certification.html" role="menuitem" class="block px-4 py-2 font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low" data-design-text-token="body-sm">Certification (40/44)</a>
                <a href="/vulnerability-disclosure/" role="menuitem" class="block px-4 py-2 font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low" data-design-text-token="body-sm">Vuln Disclosure</a>
                <a href="/pages/faq.html" role="menuitem" class="block px-4 py-2 font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low" data-design-text-token="body-sm">FAQ</a>
                <a href="/blog/" role="menuitem" class="block px-4 py-2 font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low" data-design-text-token="body-sm">Articles</a>
              </div>
            </div>

            <a href="/about/" class="font-body text-body-sm text-light-on-surface-variant hover:text-light-on-surface" data-design-text-token="body-sm">About</a>
            <a href="/chat/" class="font-body text-body-sm text-light-on-surface-variant hover:text-light-on-surface" data-design-text-token="body-sm">Chat</a>
          </nav>
        </div>

        <div class="flex items-center gap-3">
          <div class="hidden md:flex items-center rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-3 py-1.5 gap-2">
            <span class="material-symbols-outlined text-body-md opacity-70" aria-hidden="true">search</span>
            <input type="search" id="site-search" placeholder="Search site..." aria-label="Search site" class="bg-transparent border-0 p-0 text-body-sm text-light-inverse-on-surface placeholder-light-outline focus:ring-0 w-32">
          </div>

          <div class="relative hidden sm:block">
            <button type="button" id="lang-btn" aria-expanded="false" aria-haspopup="true" aria-controls="lang-menu" class="inline-flex items-center gap-1 rounded-default bg-light-surface-container-lowest border border-light-outline-variant px-2.5 py-1 font-body text-body-sm text-light-on-surface">
              <span id="lang-label" data-design-text-token="body-sm">EN</span>
              <span class="material-symbols-outlined text-body-sm" aria-hidden="true">expand_more</span>
            </button>
            <div id="lang-menu" role="menu" aria-labelledby="lang-btn" class="hidden absolute right-0 top-full mt-1.5 w-24 rounded-default bg-light-surface-container-lowest border border-light-outline-variant py-1 z-50">
              <button type="button" data-lang="EN" role="menuitem" class="lang-opt w-full text-left px-3 py-1.5 font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low">EN</button>
              <button type="button" data-lang="ES" role="menuitem" class="lang-opt w-full text-left px-3 py-1.5 font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low">ES</button>
              <button type="button" data-lang="PT" role="menuitem" class="lang-opt w-full text-left px-3 py-1.5 font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low">PT</button>
              <button type="button" data-lang="FR" role="menuitem" class="lang-opt w-full text-left px-3 py-1.5 font-body text-body-sm text-light-on-surface hover:bg-light-surface-container-low">FR</button>
            </div>
          </div>

          <a href="/sign-in/" class="font-body text-body-sm text-light-on-surface hover:text-light-primary px-2 py-1" data-design-text-token="body-sm">Sign In</a>
          <button type="button" id="mobile-menu-btn" aria-label="Toggle navigation" aria-expanded="false" aria-controls="mobile-nav-drawer" class="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface lg:hidden">
            <span class="material-symbols-outlined text-title-md" aria-hidden="true">menu</span>
          </button>
        </div>
      </div>
    </header>
<div class="bg-light-primary text-light-on-primary text-center py-2.5 px-4 font-body text-title-md font-semibold tracking-wide" style="background:#0B57D0;color:#FFFFFF">
  <a href="/free-products/" class="inline-flex items-center gap-2 text-light-on-primary hover:opacity-90 transition-opacity no-underline">
    <span class="material-symbols-outlined text-body-md" aria-hidden="true">redeem</span>
    CLICK HERE FOR FREE PRODUCTS
    <span class="material-symbols-outlined text-body-md" aria-hidden="true">arrow_forward</span>
  </a>
</div>`;
  var existingHeader = document.querySelector('header.sticky');
  if (existingHeader) {
    existingHeader.outerHTML = navHTML;
  } else {
    // No header found — prepend to body so every page gets navigation
    var body = document.querySelector('body');
    if (body) {
      var wrapper = document.createElement('div');
      wrapper.innerHTML = navHTML;
      body.insertBefore(wrapper.firstElementChild || wrapper.firstChild, body.firstChild);
    }
  }
})();

  // Wire up mobile menu toggle
  var menuBtn = document.getElementById('mobile-menu-btn');
  var drawer = document.getElementById('mobile-nav-drawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', function () {
      var expanded = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', '' + !expanded);
      drawer.classList.toggle('hidden');
    });
  }

  // Wire up mobile dropdown groups
  document.querySelectorAll('.mob-group-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = document.getElementById(btn.getAttribute('data-mob-group'));
      if (target) {
        target.classList.toggle('hidden');
        var expanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', '' + !expanded);
      }
    });
  });

  // Wire up desktop dropdown menus
  ['nav-products-btn', 'nav-agents-btn', 'nav-resources-btn', 'lang-btn'].forEach(function (id) {
    var btn = document.getElementById(id);
    var menuId = btn ? btn.getAttribute('aria-controls') : null;
    var menu = menuId ? document.getElementById(menuId) : null;
    if (btn && menu) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var expanded = btn.getAttribute('aria-expanded') === 'true';
        // Close all other menus
        document.querySelectorAll('[id$="-menu"]:not(.hidden)').forEach(function (m) {
          if (m.id !== menuId) {
            m.classList.add('hidden');
            var b = document.querySelector('[aria-controls="' + m.id + '"]');
            if (b) b.setAttribute('aria-expanded', 'false');
          }
        });
        btn.setAttribute('aria-expanded', '' + !expanded);
        menu.classList.toggle('hidden');
      });
    }
  });

  // Close dropdowns on outside click
  document.addEventListener('click', function () {
    document.querySelectorAll('[id$="-menu"]').forEach(function (m) {
      m.classList.add('hidden');
    });
    document.querySelectorAll('[aria-expanded="true"]').forEach(function (b) {
      b.setAttribute('aria-expanded', 'false');
    });
  });

  // Wire up language selector
  document.querySelectorAll('.lang-opt').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var lang = btn.getAttribute('data-lang');
      document.getElementById('lang-label').textContent = lang;
      var langMenu = document.getElementById('lang-menu');
      if (langMenu) langMenu.classList.add('hidden');
    });
  });

  // Wire up agent resume triggers
  document.querySelectorAll('.agent-resume-trigger').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var agentKey = btn.getAttribute('data-agent');
      var modal = document.getElementById('agent-resume-modal');
      if (modal && agentKey) {
        modal.classList.remove('hidden');
      }
    });
  });
