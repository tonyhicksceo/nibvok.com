/* NIBVOK shared legal footer — injects the required Terms / Privacy / Refund /
   Disclaimer links on pages that carry no legal link of their own.

   WHY (Lex compliance run 2026-12-21): ~99 of 210 frontend HTML files had NO
   link to any legal page. The homepage-visible case was /console/ (0 legal
   links). This is the one place the legal strip lives: one script, one set of
   hrefs, so a future legal-page move is a one-line change.

   Idempotent: a page that already links a legal page is left alone
   (href match, or a #nibvok-legal element already present).
   Opt out: <html data-nibvok-legal="off">.
   Destinations: /pages/terms/, /pages/privacy/, /pages/refund/, /pages/legal/
   (all 200 at the origin). */
(function () {
  'use strict';

  if (typeof document === 'undefined' || !document.body) return;
  if (document.getElementById('nibvok-legal')) return;
  if (document.documentElement.getAttribute('data-nibvok-legal') === 'off') return;

  /* If the page already links a legal page anywhere, do not add a second strip. */
  var existing = document.querySelector(
    'a[href*="/pages/terms"], a[href*="/pages/privacy"], a[href*="/pages/refund"], ' +
    'a[href*="/pages/legal"], a[href*="terms/index.html"], a[href*="privacy/index.html"], ' +
    'a[href*="refund/index.html"], a[href*="disclaimer/index.html"]'
  );
  if (existing) return;

  var LINKS = [
    ['Terms', '/pages/terms/'],
    ['Privacy', '/pages/privacy/'],
    ['Refunds', '/pages/refund/'],
    ['Disclaimer', '/pages/legal/']
  ];

  function build() {
    var wrap = document.createElement('footer');
    wrap.id = 'nibvok-legal';
    wrap.className = 'nibvok-legal';
    wrap.setAttribute('role', 'contentinfo');
    wrap.style.cssText =
      'margin:32px 0 24px;padding:18px 20px 0;border-top:1px solid rgba(0,0,0,0.12);' +
      'font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace;font-size:12.5px;' +
      'line-height:1.7;color:#575146;text-align:center';
    var parts = [];
    for (var i = 0; i < LINKS.length; i++) {
      parts.push('<a href="' + LINKS[i][1] + '" style="color:#17328F;text-decoration:none;' +
        'padding:0 6px">' + LINKS[i][0] + '</a>');
    }
    wrap.innerHTML = parts.join('<span aria-hidden="true" style="opacity:.4">·</span>') +
      '<div style="margin-top:6px;opacity:.75">&copy; 2026 NIBVOK LLC</div>';
    return wrap;
  }

  function mount() {
    if (document.getElementById('nibvok-legal')) return;
    if (document.querySelector('a[href*="/pages/terms"], a[href*="/pages/privacy"]')) return;
    var el = build();
    /* place after the last existing footer if there is one, else at the end of body */
    var foot = document.querySelector('footer');
    if (foot && foot.parentNode) {
      foot.parentNode.insertBefore(el, foot.nextSibling);
    } else {
      document.body.appendChild(el);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
