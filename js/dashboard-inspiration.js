/**
 * Dashboard top section — the offer banner and the inspiration wall.
 *
 * WHY THIS PAGE STARTS WITH VIDEO: creators are visual. They decide what the
 * product can do by looking at output, not by reading a list of features, so the
 * samples come before the editor and before the account furniture.
 *
 * WHERE THE SAMPLES COME FROM: GET /api/gallery?media_type=video, which returns
 * the stock videos this app actually holds (47 of them, six categories, Pexels
 * License, direct mp4 URLs). Nothing here is a mock — if the gallery is empty the
 * wall says so and links to the studio instead of showing placeholder tiles.
 *
 * WHY THE VIDEOS LOAD LAZILY: eight tiles each autoplaying a 1080p file is
 * hundreds of megabytes on page load. Each <video> gets its `src` only when it
 * scrolls into view, plays while visible, and pauses when it leaves, so an idle
 * dashboard costs almost nothing.
 */
(function () {
  const API_BASE = window.NIBVOK_API_BASE || window.location.origin;
  const TILES = 8;

  // WHERE "Open the studio" LEADS. This file renders the band on two pages: the
  // dashboard, where the visitor is already signed in and wants the real editor,
  // and the landing page, where they are not and need the demo instead. The page
  // states its target with `data-studio-href` on the band; the default keeps the
  // dashboard's behaviour exactly as it was.
  const STUDIO_HREF = (function () {
    const host = document.querySelector("[data-studio-href]");
    const href = host && host.getAttribute("data-studio-href");
    return href || "studio.html";
  })();
  // The tile button says which studio it opens. On landing that is the demo, so
  // it must say "demo" rather than implying the visitor's own editor (owner
  // 2026-09-19: "open the studio link should say open demo studio"). The
  // dashboard declares no href, keeps `studio.html`, and keeps its old label.
  const STUDIO_LABEL = STUDIO_HREF === "studio.html" ? "Open the studio" : "Open demo studio";
  // On the landing page a sample tile is a way IN to the demo, so the whole card
  // becomes a target and carries the video it is showing. On the dashboard the
  // tiles stay as they were — no linking, no behaviour change.
  const TILE_LINKS = STUDIO_HREF.indexOf("demo-studio") !== -1;

  // "When user hits the video of what they want to see, they should see that
  // particular video in the demo studio" (owner 2026-09-19). The clip's url,
  // poster and caption ride along on the query string so the demo can open on
  // exactly this one instead of its default.
  function demoUrl(url, thumb, title) {
    if (!TILE_LINKS || !url) return STUDIO_HREF;
    const q = new URLSearchParams();
    q.set("video", url);
    if (thumb) q.set("poster", thumb);
    if (title) q.set("title", title);
    return `${STUDIO_HREF.split("?")[0]}?${q.toString()}`;
  }

  // ---------------------------------------------------------------------
  // THE OFFER
  // -----------------------------------------------------------------
  // This code is REAL and verified: Stripe promotion code `FIRSTMONTH9` (coupon
  // `A1dpKcsm`, $40 off once) turns the GROWTH plan's $49 first month into $9.
  // Verified 2026-09-16 by creating a Checkout Session that applied the code and
  // reading the total back ($49.00 - $40.00 = $9.00), then expiring that session
  // so it could never be paid. Checkout already sets allow_promotion_codes=True,
  // so the code is enterable at checkout.
  //
  // CAVEAT: the account this was created on is Stripe TEST mode
  // (livemode=false, charges_enabled=false). The wiring is proven, but no real
  // money moves until live keys replace the test credential. Do not describe this
  // as a live, chargeable discount until that changes.
  //
  // History: an earlier version of this file advertised `FIRSTMONTH1` / "first
  // month $1" - both invented, with nothing behind them. Never ship a price or
  // promo code that checkout cannot honour.
  // OWNER AUDIT 2026-10-12: this offer was pitching a Growth DOWNGRADE at Scale
  // accounts, and "$9 first month" has no signed source we can honour. DISABLED.
  // Tally is ruling on whether the FIRSTMONTH9 Stripe promo stays at all.
  // DELETED 2026-10-12 (owner: "delete 9 promo"). The FIRSTMONTH9 promo object is gone
  // entirely — no price, no code, no CTA. Tally ruled retire; the owner deleted.
  // Do not re-add a promo without a signed source AND a Tally cost sign-off (R-18).

  const store = {
    get(key) { try { return window.localStorage.getItem(key); } catch (e) { return null; } },
    set(key, value) { try { window.localStorage.setItem(key, value); } catch (e) { /* private mode */ } },
  };

  function el(id) { return document.getElementById(id); }

  function esc(v) {
    if (v == null) return '';
    return String(v).replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }

  function renderOffer() {
    const host = el('offerBanner');
    if (!host) return;
    // DELETED 2026-10-12 (owner): the offer banner is removed from the dashboard
    // outright. Nothing renders, and nothing references a promo code.
    host.remove();
    return;
    host.innerHTML = `
      <div class="offer-inner">
        <span class="offer-badge"><i class="fas fa-bolt"></i> ${esc(OFFER.badge)}</span>
        <div class="offer-copy">
          <p class="offer-headline">${esc(OFFER.headline)}</p>
          <p class="offer-sub">${esc(OFFER.sub)}${OFFER.code
            ? ` <span class="offer-code" title="Use this code at checkout">${esc(OFFER.code)}</span>`
            : ''}
          </p>
        </div>
        <div class="offer-actions">
          <a class="offer-cta" href="${esc(OFFER.href)}">${esc(OFFER.cta)} <i class="fas fa-arrow-right"></i></a>
          <button class="offer-close" type="button" aria-label="Dismiss offer">
            <i class="fas fa-xmark"></i>
          </button>
        </div>
      </div>`;
    host.querySelector('.offer-close').addEventListener('click', function () {
      store.set('nibvok_offer_dismissed', '1');
      host.remove();
    });
  }

  // ---------------------------------------------------------------------
  // THE INSPIRATION WALL
  // ---------------------------------------------------------------------
  const wall = {
    all: [],
    category: 'All',
    start: 0,
    observer: null,
    reduceMotion: false,
  };

  function tileHtml(v) {
    const thumb = v.thumbnail || '';
    const url = v.url || '';
    const secs = v.duration ? `${Math.round(v.duration)}s` : '';
    const meta = [v.category, secs].filter(Boolean).join(' · ');
    return `
      <article class="insp-card${TILE_LINKS ? ' insp-card-link' : ''}" data-category="${esc(v.category || '')}"
               data-video-url="${esc(url)}" data-video-thumb="${esc(thumb)}" data-video-title="${esc(meta)}">
        <video class="insp-video" muted loop playsinline preload="none"
               ${thumb ? `poster="${esc(thumb)}"` : ''}
               data-src="${esc(url)}" aria-label="${esc((v.category || 'Stock') + ' sample video')}"></video>
        <div class="insp-over">
          <p class="insp-meta">${esc(meta)}</p>
          <p class="insp-cap">Make yours like this</p>
          <a class="insp-cta" href="${esc(demoUrl(url, thumb, meta))}"><i class="fas fa-wand-magic-sparkles"></i> ${esc(STUDIO_LABEL)}</a>
        </div>
      </article>`;
  }

  function visibleSet() {
    const pool = wall.category === 'All'
      ? wall.all
      : wall.all.filter((v) => (v.category || '') === wall.category);
    if (!pool.length) return [];
    // Wrap around so "Shuffle" always yields a full row of tiles.
    const out = [];
    for (let i = 0; i < Math.min(TILES, pool.length); i += 1) {
      out.push(pool[(wall.start + i) % pool.length]);
    }
    return out;
  }

  function paint() {
    const grid = el('inspGrid');
    if (!grid) return;
    const set = visibleSet();
    if (!set.length) {
      grid.innerHTML = '<p class="insp-empty">No stock video for that category yet.</p>';
      return;
    }
    grid.innerHTML = set.map(tileHtml).join('');
    observeTiles(grid);

    // Whole-card click on the landing page: hitting the video of what they want
    // to see opens the demo on that clip. The button inside the card is a real
    // link to the same place, so a click on it is left alone.
    if (TILE_LINKS) {
      grid.querySelectorAll('.insp-card').forEach((card) => {
        card.addEventListener('click', function (e) {
          if (e.target.closest('a, button')) return;
          const link = card.querySelector('.insp-cta');
          if (link && link.getAttribute('href')) window.location.href = link.getAttribute('href');
        });
      });
    }
  }

  function observeTiles(grid) {
    if (wall.observer) wall.observer.disconnect();
    if (!('IntersectionObserver' in window)) {
      // No observer: load them, but keep it honest and simple.
      grid.querySelectorAll('.insp-video').forEach((v) => {
        v.src = v.dataset.src;
        if (!wall.reduceMotion) v.play().catch(() => {});
      });
      return;
    }
    wall.observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const v = entry.target;
        if (entry.isIntersecting) {
          if (!v.src) v.src = v.dataset.src;
          if (!wall.reduceMotion) v.play().catch(() => { /* autoplay blocked */ });
        } else if (!v.paused) {
          v.pause();
        }
      });
    }, { rootMargin: '200px 0px' });
    grid.querySelectorAll('.insp-video').forEach((v) => wall.observer.observe(v));
  }

  // The band on the landing page shows these categories as plain labels rather
  // than controls (owner 2026-09-19: "do not make these words linkable"). The
  // page marks the band with `data-chips-static`; the dashboard's own copy is
  // unmarked, so it keeps the filtering behaviour it has always had.
  const CHIPS_STATIC = !!document.querySelector('[data-chips-static]');

  function renderFilters() {
    const host = el('inspFilters');
    if (!host) return;
    // Only categories we can actually show, so no chip leads to an empty wall.
    const cats = ['All'].concat(
      Array.from(new Set(wall.all.map((v) => v.category).filter(Boolean))).sort()
    );
    if (CHIPS_STATIC) {
      // Rendered as <span>, not <button>: nothing to click, nothing to tab to.
      host.innerHTML = cats.map((c) =>
        `<span class="insp-chip insp-chip-static${c === wall.category ? ' is-active' : ''}">${esc(c)}</span>`
      ).join('');
      return;
    }
    host.innerHTML = cats.map((c) => `
      <button class="insp-chip${c === wall.category ? ' is-active' : ''}" type="button" data-cat="${esc(c)}">${esc(c)}</button>
    `).join('');
    host.querySelectorAll('.insp-chip').forEach((chip) => {
      chip.addEventListener('click', function () {
        wall.category = this.dataset.cat;
        wall.start = 0;
        host.querySelectorAll('.insp-chip').forEach((c) => c.classList.remove('is-active'));
        this.classList.add('is-active');
        paint();
      });
    });
  }

  async function loadVideos() {
    try {
      const res = await fetch(`${API_BASE}/api/gallery?media_type=video&limit=60`);
      if (!res.ok) throw new Error('gallery unavailable');
      const data = await res.json();
      const rows = data.images || data.items || [];
      // A video with no playable url is not a sample; drop it rather than render a dead tile.
      wall.all = rows.filter((v) => v && v.url);
      return wall.all.length;
    } catch (err) {
      wall.all = [];
      return 0;
    }
  }

  function renderWallError() {
    const grid = el('inspGrid');
    if (grid) {
      grid.innerHTML = `<div class="insp-empty">
        <p>Samples could not load just now.</p>
        <p class="insp-empty-sub">Your studio still works —
          <a class="insp-empty-link" href="studio.html">open the editor</a>.</p>
      </div>`;
    }
    const f = el('inspFilters');
    if (f) f.innerHTML = '';
  }

  async function initWall() {
    if (!el('inspGrid')) return;
    wall.reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const shuffle = el('inspShuffle');
    if (shuffle) {
      shuffle.addEventListener('click', function () {
        wall.start = (wall.start + TILES) % Math.max(1, wall.all.length);
        paint();
      });
    }

    const count = await loadVideos();
    if (!count) { renderWallError(); return; }
    renderFilters();
    paint();
  }

  renderOffer();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWall);
  } else {
    initWall();
  }
})();
