/**
 * NIBVOK Studio DEMO — the studio a visitor can taste before signing up.
 *
 * WHY THIS FILE EXISTS SEPARATELY FROM studio.js: studio.js is the real
 * dashboard. It reads and spends a real token balance and writes real projects,
 * so everything it does is gated behind a verified session (`canSpend`). A
 * logged-out visitor arriving from the landing page must never reach any of
 * that. Rather than bolt a demo flag into a file that handles money, the demo
 * gets its own driver and the real one is never loaded on this page.
 *
 * WHAT IT MAY TOUCH: exactly one endpoint, `GET /api/gallery`, which is public
 * and read-only (verified: it serves the 155-row stock catalogue). There is no
 * auth call, no write, and no spend anywhere below. If the catalogue is
 * unreachable the page says so in plain words instead of faking tiles.
 *
 * WHAT IT SHOWS: the real editor UI — preview, timeline, tool panels — filled
 * with real stock media so a visitor sees the actual product rather than
 * screenshots. Anything that would create or change something (generate,
 * save, publish, buy tokens, open another app page) is intercepted and answers
 * with the sign-up invitation instead of pretending to work.
 */
(function () {
  "use strict";

  const API_BASE = window.NIBVOK_API_BASE || window.location.origin;
  const GALLERY_API = API_BASE + "/api/gallery";
  const SIGNUP = "../signup.html";

  // The clip the visitor clicked on the landing page, if any. The whole card
  // there links here with the video's url, poster and caption, so the demo can
  // open on "that particular video" instead of its own default.
  const REQUESTED = (function () {
    try {
      const q = new URLSearchParams(window.location.search);
      // The query string is untrusted input, so the media url is only accepted
      // when it is a plain http(s) address; anything else falls back to the
      // catalogue. The label is inserted with textContent, never as markup.
      const raw = q.get("video") || "";
      const safe = /^https?:\/\//i.test(raw) ? raw : "";
      return {
        url: safe,
        poster: /^https?:\/\//i.test(q.get("poster") || "") ? q.get("poster") : "",
        title: q.get("title") || "",
      };
    } catch (e) {
      return { url: "", poster: "", title: "" };
    }
  })();

  // The demo shows NO tokens. Owner 2026-09-19: "demo page of studio does not
  // need a token, we dont want the users to use the system at this point, only
  // view what it looks like." So there is no balance to display: the sidebar
  // readout, the generator's balance box and the Tokens stat card are all
  // removed rather than filled with a number that looks like the visitor's.
  const DEMO = {
    name: "Demo Creator",
    plan: "View-only demo",
  };

  function el(id) { return document.getElementById(id); }

  function esc(v) {
    if (v == null) return "";
    return String(v).replace(/[&<>"']/g, (c) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
    ));
  }

  function fmtTime(secs) {
    const s = Math.max(0, Math.round(Number(secs) || 0));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }

  // Which clip is on screen, named. This matters most when the visitor arrived
  // from a specific sample: they should see THAT one, labelled as theirs.
  function showNowShowing(text) {
    const host = el("nowShowing");
    if (!host) return;
    if (!text) { host.hidden = true; host.innerHTML = ""; return; }
    host.hidden = false;
    host.innerHTML = '<i class="fas fa-circle-play"></i> <span>Now showing: <strong></strong></span>';
    host.querySelector("strong").textContent = text;
    host.title = text;
  }

  // Compare clips by file, ignoring any query string the CDN adds.
  function sameUrl(a, b) {
    const clean = (u) => String(u || "").split("?")[0];
    return !!clean(a) && clean(a) === clean(b);
  }

  // ---------------------------------------------------------------------
  // THE ONE DOOR OUT: everything that would do real work lands here.
  // ---------------------------------------------------------------------
  function invite(action) {
    showToast(action
      ? `Create a free account to ${action}.`
      : "Create a free account to use the full studio.", true);
  }

  let toastTimer = null;
  function showToast(message, withCta) {
    const existing = document.querySelector(".toast");
    if (existing) existing.remove();
    if (toastTimer) clearTimeout(toastTimer);

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.style.cssText = `
      position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%);
      background: var(--text, #16152b); color: #fff; padding: 12px 20px;
      border-radius: 12px; font-family: Inter, sans-serif; font-size: 14px;
      font-weight: 500; box-shadow: 0 10px 30px rgba(0,0,0,.28);
      z-index: 2147483000; max-width: 92%; text-align: center;
      display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
      justify-content: center;
    `;
    const span = document.createElement("span");
    span.textContent = message;
    toast.appendChild(span);
    if (withCta) {
      const a = document.createElement("a");
      a.href = SIGNUP;
      a.textContent = "Create free account →";
      a.style.cssText = "color:#fff;font-weight:800;text-decoration:underline;white-space:nowrap;";
      toast.appendChild(a);
    }
    document.body.appendChild(toast);
    toastTimer = setTimeout(() => toast.remove(), 5200);
  }

  // ---------------------------------------------------------------------
  // Identity and numbers. Labelled as demo so nothing reads as a real account.
  // ---------------------------------------------------------------------
  function paintIdentity() {
    document.body.classList.add("dash", "is-demo");
    const name = el("userName"); if (name) name.textContent = DEMO.name;
    const plan = el("userPlan"); if (plan) plan.textContent = DEMO.plan;
    const av = el("userAvatar"); if (av) av.textContent = "D";
    // The Videos Created read-out was deleted on 2026-09-25 ("get rid of video
    // created") in the Studio AND here, per the standing parity rule. There is no
    // count tile left to fill.

    // No tokens anywhere: drop the readouts so nothing on the page shows an amount
    // a visitor might think is theirs.
    ["tokenBalance", "aiGenBalance", "buyTokensBtn"].forEach((id) => {
      const node = el(id);
      if (node) node.remove();
    });
    const packages = el("tokenPackages");
    if (packages) packages.remove();

    // Matches studio.js: these two are genuinely not measured, so they say so
    // rather than showing a number that implies data exists.
    ["statViews", "statEngagement"].forEach((id) => {
      const node = el(id);
      if (!node) return;
      node.textContent = "Not tracked";
      node.classList.add("is-na");
      node.title = "NIBVOK does not measure this yet.";
    });

    const wt = el("welcomeTitle"); if (wt) wt.textContent = "Welcome to the studio demo";
    const wc = el("welcomeCopy");
    if (wc) wc.textContent = "This is the real studio to look around. Nothing here is yours, nothing is saved, and nothing can be used — click any video below to watch it play.";
    // NOTE: the "General dashboard" pill and the "Your toolkit" band are both gone
    // from the Studio, so the demo no longer has either to fill. The view-only
    // message lives in the `.demo-bar` above the header, which is unchanged.
  }

  // ---------------------------------------------------------------------
  // STOCK MEDIA — real rows from the public catalogue.
  // ---------------------------------------------------------------------
  function mediaKind(item) {
    const k = String(item.media_type || item.type || "").toLowerCase();
    if (k === "video") return "video";
    if (k === "photo" || k === "image") return "photo";
    return /\.(mp4|webm|mov)(\?|$)/i.test(item.url || "") ? "video" : "photo";
  }

  let firstVideo = null;

  function loadCatalogue() {
    fetch(`${GALLERY_API}?limit=200`)
      .then((r) => { if (!r.ok) throw new Error("gallery"); return r.json(); })
      .then((data) => {
        const rows = (data.images || data.items || []).filter((x) => x && x.url);
        if (!rows.length) throw new Error("empty");
        const videos = rows.filter((x) => mediaKind(x) === "video");
        const photos = rows.filter((x) => mediaKind(x) === "photo");
        firstVideo = videos[0] || null;

        renderStrip(rows.slice(0, 8));
        renderLibrary(el("videoLibrary"), videos.slice(0, 8), "video");
        renderLibrary(el("photoLibrary"), photos.slice(0, 8), "photo");
        renderGalleryTab(rows);

        // Open on the clip the visitor clicked on the landing page; if there is
        // none, on the first catalogue video so the demo is never a blank player.
        // For a requested clip we prefer the real catalogue row, so the caption
        // is true; the query parameters are the fallback and still load the exact
        // file that was clicked.
        let opening = firstVideo;
        if (REQUESTED.url) {
          const match = rows.find((r) => sameUrl(r.url, REQUESTED.url));
          opening = match || {
            url: REQUESTED.url,
            thumbnail: REQUESTED.poster || "",
            category: REQUESTED.title || "Selected clip",
            duration: 0,
          };
        }
        if (opening) loadIntoPreview(opening);

        paintTimeline();
      })
      .catch(() => {
        const msg = '<p class="gallery-strip-empty">Stock library unavailable right now.</p>';
        ["galleryStripRow", "videoLibrary", "photoLibrary", "studioGalleryGrid"]
          .forEach((id) => { const n = el(id); if (n) n.innerHTML = msg; });
      });
  }

  function renderStrip(rows) {
    const host = el("galleryStripRow");
    if (!host) return;
    // Same card anatomy as studio.js: the TILE is the click/keyboard target and the
    // caption overlays the image inside it, with the button under the tile. The
    // demo previously put the image straight in the card, which the shared
    // `.studio-page .gallery-strip-card` (flex column, 132px wide) then squashed to
    // a 132x69 strip instead of a square tile.
    host.innerHTML = rows.map((img, i) => `
      <article class="gallery-strip-card" data-strip-index="${i}">
        <div class="gallery-strip-tile" role="button" tabindex="0"
          title="Load this into the preview">
          <img src="${esc(img.thumbnail || img.url)}" alt="${esc(`${img.category || "Stock media"} by ${img.photographer || "unknown"}`)}" loading="lazy">
          <span><b>${esc(img.category || "Stock")}</b> · ${esc(img.photographer || "Unknown")}</span>
        </div>
        <button type="button" class="gallery-strip-add" data-add-index="${i}">Add to project</button>
      </article>`).join("");
    host.querySelectorAll(".gallery-strip-card").forEach((card) => {
      const item = rows[Number(card.getAttribute("data-strip-index"))];
      if (!item) return;
      const open = () => loadIntoPreview(item);
      // The card opens the preview EXCEPT on the Add button, which has its own
      // handler (and is fenced, like every other write action in the demo).
      card.addEventListener("click", (e) => { if (e.target.closest("[data-add-index]")) return; open(); });
      const tile = card.querySelector(".gallery-strip-tile");
      if (tile) tile.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    });
  }

  function renderLibrary(container, rows, kind) {
    if (!container) return;
    if (!rows.length) {
      container.innerHTML = `<p class="gallery-strip-empty">No stock ${kind === "video" ? "videos" : "photos"} in the library yet.</p>`;
      return;
    }
    container.innerHTML = rows.map((item, index) => {
      const alt = `${item.category || "Stock media"} by ${item.photographer || "unknown"}`;
      const tile = kind === "video" && !item.thumbnail
        ? `<span class="media-card-fallback" role="img" aria-label="${esc(alt)}">Preview unavailable</span>`
        : `<img src="${esc(kind === "video" ? (item.thumbnail || "") : (item.thumbnail || item.url))}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
      const badges = kind === "video"
        ? `<span class="media-card-play" aria-hidden="true">▶</span>${item.duration ? `<span class="media-card-duration">${Number(item.duration) || 0}s</span>` : ""}`
        : "";
      return `
      <article class="media-library-card${kind === "video" ? " video-card" : ""}" data-library-kind="${kind}">
        <span class="media-card-tile" role="button" tabindex="0"
          title="Load ${kind === "video" ? "this video" : "this photo"} into the preview">${tile}${badges}</span>
        <span class="media-card-caption">${esc(item.category || "Stock")} · ${esc(item.photographer || "Unknown")}</span>
        <button type="button" class="media-card-add" data-add-index="${index}" data-kind="${kind}">Add to project</button>
      </article>`;
    }).join("");
    container.querySelectorAll(".media-library-card").forEach((card, i) => {
      const item = rows[i];
      if (!item) return;
      const open = () => loadIntoPreview(item);
      // The card opens the preview except on the Add button, and the TILE is the
      // keyboard target (the card contains a real <button> now, so a role=button
      // wrapper around it would announce the action twice).
      card.addEventListener("click", (e) => { if (e.target.closest("[data-add-index]")) return; open(); });
      const tile = card.querySelector(".media-card-tile");
      if (tile) tile.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    });
  }

  function renderGalleryTab(rows) {
    const grid = el("studioGalleryGrid");
    if (!grid) return;
    grid.innerHTML = rows.slice(0, 12).map((item) => `
      <article class="media-library-card${mediaKind(item) === "video" ? " video-card" : ""}"
        role="button" tabindex="0" title="Load this into the preview">
        <span class="media-card-tile">
          <img src="${esc(item.thumbnail || item.url)}" alt="${esc(item.category || "Stock media")}" loading="lazy" decoding="async">
          ${mediaKind(item) === "video" ? '<span class="media-card-play" aria-hidden="true">▶</span>' : ""}
        </span>
        <span class="media-card-caption">${esc(item.category || "Stock")} · ${esc(item.photographer || "Unknown")}</span>
      </article>`).join("");
    grid.querySelectorAll(".media-library-card").forEach((card, i) => {
      const item = rows[i];
      if (item) card.addEventListener("click", () => { loadIntoPreview(item); showView("studio"); });
    });
  }

  // ---------------------------------------------------------------------
  // THE PREVIEW — the point of the demo. A real clip, really playing.
  // ---------------------------------------------------------------------
  let previewReady = false;

  // A clip's label, built the same way for a catalogue row and for a requested
  // clip that was not in the catalogue, so "Now showing" always reads the same.
  function clipLabel(item) {
    const secs = item.duration ? `${Math.round(item.duration)}s` : "";
    return [item.category, secs].filter(Boolean).join(" · ") || "Stock clip";
  }

  function loadIntoPreview(item) {
    const video = el("previewVideo");
    if (!video) return;
    if (mediaKind(item) === "video") {
      video.setAttribute("poster", item.thumbnail || "");
      video.setAttribute("src", item.url);
      video.muted = true;
      video.load();
      const p = video.play();
      if (p && p.catch) p.catch(() => { /* autoplay blocked — controls remain */ });
      const overlay = document.querySelector(".preview-overlay");
      if (overlay) overlay.style.display = "none";
      previewReady = true;
      // Label whatever is really on screen, including a clip the visitor picked
      // out on the landing page, so the player never lies about what it shows.
      showNowShowing(clipLabel(item));
    } else {
      // A photo has no motion to scrub, so it shows as the poster and says so.
      video.removeAttribute("src");
      video.setAttribute("poster", item.thumbnail || item.url || "");
      video.load();
      previewReady = false;
      showNowShowing("");
      showToast("That is a photo — pick a video to play it here.");
    }
    syncPreview();
  }

  function syncPreview() {
    const video = el("previewVideo");
    if (!video) return;
    const dur = Number.isFinite(video.duration) ? video.duration : 0;
    const cur = Number.isFinite(video.currentTime) ? video.currentTime : 0;
    const pct = dur ? (cur / dur) * 100 : 0;
    const bar = el("timelineProgress"); if (bar) bar.style.width = pct + "%";
    const ph = el("playhead"); if (ph) ph.style.left = pct + "%";
    const scrub = el("timelineScrub");
    if (scrub) {
      scrub.disabled = !dur;
      if (dur) { scrub.max = String(Math.round(dur * 10) / 10); scrub.value = String(cur); }
    }
    const time = el("previewTime");
    if (time && dur) time.textContent = `${fmtTime(cur)} / ${fmtTime(dur)}`;
    // Time marks + the label row are derived from the SAME real duration, so a
    // mark and the number under it can never disagree (owner 2026-09-22).
    paintBarTicks(dur);
    paintTimeRow(dur);
    // The play/pause buttons, wherever they are, mirror the element's real state.
    const icon = video.paused ? "fa-play" : "fa-pause";
    ["playBtn", "togglePlayBtn"].forEach((id) => {
      const b = el(id);
      if (b) { const i = b.querySelector("i"); if (i) i.className = "fas " + icon; }
    });
  }

  // Round a raw step up to a readable one, so ticks land on 1s/2s/5s rather than
  // at 3.7s intervals. Same idea as the real studio's niceTimeStep.
  function niceStep(raw) {
    const steps = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600];
    for (let i = 0; i < steps.length; i++) if (raw <= steps[i]) return steps[i];
    return Math.ceil(raw / 600) * 600;
  }

  // Draw the `|` marks ON the preview bar. Nothing is drawn for an unknown
  // duration: an empty row is honest, invented marks on a bar are not.
  function paintBarTicks(dur) {
    const host = el("barTicks");
    if (!host) return;
    if (!dur) { host.innerHTML = ""; return; }
    const step = niceStep(dur / 8);
    let html = "";
    for (let t = 0; t <= dur + 1e-6; t += step) {
      const x = (t / dur) * 100;
      html += `<div class="bar-tick${t === 0 ? " is-zero" : ""}" style="left:${x.toFixed(2)}%"></div>`;
    }
    host.innerHTML = html;
  }

  // The five labels under the bar, spread evenly across the REAL duration. Hidden
  // until a duration exists, so the demo never shows a scale it does not have.
  function paintTimeRow(dur) {
    const row = el("timelineTime");
    if (!row) return;
    if (!dur) { row.hidden = true; return; }
    const spans = row.querySelectorAll("span");
    if (spans.length < 2) return;
    spans.forEach((s, i) => {
      s.textContent = fmtTime((dur * i) / (spans.length - 1));
    });
    row.hidden = false;
  }

  // ---------------------------------------------------------------------
  // TIMELINE — the example project, drawn the way the real Studio draws it.
  //
  // WHY THIS MIRRORS studio.js RATHER THAN REUSING THE OLD MARKUP
  // -------------------------------------------------------------
  // The demo now carries the Studio's page class and the same timeline
  // structure, so the shared rules apply: `.track-clip` is `position: absolute`
  // (both `.studio-page .track-clip` and `.timeline-lane .track-clip`) and
  // expects inline `left`/`width` from a px scale. The old demo emitted IN-FLOW
  // clips with a `max-width` and no position, which under the shared rules
  // stacked all three video clips at the same x - measured `clipXs`
  // [349, 349, 349] on the real page.
  //
  // So the demo computes the SAME px scale the Studio does (same constants, same
  // viewport arithmetic) and positions every clip and mark from it. One total
  // drives the ruler, the bars, the lane readouts and the lane marks, so a bar
  // and the mark above it cannot disagree.
  // ---------------------------------------------------------------------
  const TL_PX_PER_SEC = 6;   // the Studio's default seconds->px rate
  const TL_MIN_CLIP_PX = 8;  // a zero-length clip still shows a grab handle
  const TL_MINOR_PER_SECOND = 10;
  const TL_MINOR_MIN_PX = 4;

  // Zoom, clamped exactly as the Studio clamps it (0.5x - 3x). Local and
  // harmless, which is why the demo's zoom buttons stay interactive.
  let timelineZoom = 1;

  function fmtTimePrecise(seconds) {
    const v = Math.max(0, Number(seconds) || 0);
    const m = Math.floor(v / 60);
    return `${m}:${String((v - m * 60).toFixed(1)).padStart(4, "0")}`;
  }

  // The label-column width is read from the stylesheet (studio.css declares
  // `--tl-label-col` once). The demo must not carry its own copy of that number:
  // it shares the same `.project-timeline` markup, so a separate value here would
  // put the demo's ruler out of line with the real Studio's.
  function labelColPx() {
    const panel = document.querySelector(".project-timeline");
    if (!panel) return 150;
    const parsed = parseFloat(
      getComputedStyle(panel).getPropertyValue("--tl-label-col")
    );
    return isNaN(parsed) || parsed <= 0 ? 150 : parsed;
  }

  // The scroll viewport minus the label column and the grid gap, so the scale
  // applies to the TRACK area only. Same arithmetic as studio.js::timelineViewportPx.
  function timelineViewportPx() {
    const sc = document.querySelector(".timeline-scroll");
    const w = sc ? sc.clientWidth : 0;
    return Math.max(200, (w > 0 ? w : 666) - (labelColPx() + 6));
  }

  function timelineScalePx(total) {
    const viewport = timelineViewportPx();
    if (!total) return viewport * timelineZoom;
    return total * Math.max(TL_PX_PER_SEC, viewport / total) * timelineZoom;
  }

  // Ruler ticks + labels, in px from the shared scale. `is-minor` subdivisions are
  // drawn only when there is room for them (see studio.js), so a zoomed-out scale
  // stays legible instead of smearing into a grey band.
  function renderDemoRuler(total, scale) {
    const host = el("timelineRuler");
    if (!host) return;
    if (!total || !scale) { host.innerHTML = ""; return; }
    const minorStep = (scale / total) >= TL_MINOR_MIN_PX * TL_MINOR_PER_SECOND
      ? 1 / TL_MINOR_PER_SECOND : 0;
    let html = "";
    if (minorStep) {
      const count = Math.round(total / minorStep);
      for (let i = 0; i <= count; i++) {
        const t = i * minorStep;
        // A tenth landing exactly on a second IS that second's mark.
        if (Math.abs(t - Math.round(t)) < 1e-6) continue;
        html += `<div class="ruler-tick is-minor" style="left:${((t / total) * scale).toFixed(1)}px"></div>`;
      }
    }
    const step = niceStep(total / 6);
    for (let t = 0; t <= total + 1e-6; t += step) {
      const x = (t / total) * scale;
      html += `<div class="ruler-tick" style="left:${x.toFixed(1)}px"></div>`
        + `<span class="ruler-label" style="left:${x.toFixed(1)}px">${fmtTime(t)}</span>`;
    }
    host.innerHTML = html;
  }

  // Each lane's own marks overlay (`.lane-span` + the start/stop `|` pair), plus
  // that lane's seconds ruler. Same two-step as studio.js: the marks are data, the
  // ticks are decoration layered over them.
  function renderDemoLane(laneId, laid, total, scale) {
    const host = el(laneId);
    if (!host) return;
    if (!total || !scale) { host.innerHTML = ""; return; }
    host.innerHTML = laid.map((item) => {
      const a = (item.start / total) * scale;
      const b = ((item.start + item.dur) / total) * scale;
      return `<div class="lane-span" style="left:${a.toFixed(1)}px;width:${Math.max(0, b - a).toFixed(1)}px"></div>`
        + `<div class="lane-mark" style="left:${a.toFixed(1)}px"></div>`
        + `<div class="lane-mark" style="left:${b.toFixed(1)}px"></div>`;
    }).join("");
    let html = "";
    const minorStep = (scale / total) >= TL_MINOR_MIN_PX * TL_MINOR_PER_SECOND
      ? 1 / TL_MINOR_PER_SECOND : 0;
    if (minorStep) {
      const count = Math.round(total / minorStep);
      for (let i = 0; i <= count; i++) {
        const t = i * minorStep;
        if (Math.abs(t - Math.round(t)) < 1e-6) continue;
        html += `<div class="lane-tick is-minor" style="left:${((t / total) * scale).toFixed(1)}px"></div>`;
      }
    }
    const step = niceStep(total / 6);
    for (let t = 0; t <= total + 1e-6; t += step) {
      html += `<div class="lane-tick" style="left:${((t / total) * scale).toFixed(1)}px"></div>`;
    }
    host.insertAdjacentHTML("beforeend", html);
  }

  function wirePreview() {
    const video = el("previewVideo");
    if (!video) return;
    video.muted = true;

    const toggle = () => { if (!video.getAttribute("src")) { invite("play a video"); return; }
      if (video.paused) { const p = video.play(); if (p && p.catch) p.catch(() => {}); } else video.pause(); };
    ["playBtn", "togglePlayBtn"].forEach((id) => { const b = el(id); if (b) b.addEventListener("click", toggle); });

    const mute = el("muteBtn");
    // Volume bar (owner 2026-09-25: "video controls should have a volume bar").
    // The demo has no real clip to play, but the control is wired so it behaves
    // exactly like the Studio's instead of being dead decoration. Mute and the
    // slider are two views of the same `muted`/`volume` pair, so each writes
    // through syncVolume and the icon can never disagree with the bar.
    const volume = el("volumeSlider");
    function syncVolume() {
      const level = video.muted ? 0 : video.volume;
      if (volume) volume.value = String(level);
      const i = el("muteBtn") && el("muteBtn").querySelector("i");
      if (i) {
        i.className =
          level === 0 ? "fas fa-volume-mute"
          : level < 0.5 ? "fas fa-volume-down"
          : "fas fa-volume-up";
      }
    }
    if (mute) mute.addEventListener("click", () => {
      if (video.muted && video.volume === 0) video.volume = 1;
      video.muted = !video.muted;
      syncVolume();
    });
    if (volume) volume.addEventListener("input", () => {
      const level = parseFloat(volume.value);
      if (isNaN(level)) return;
      video.volume = Math.max(0, Math.min(1, level));
      video.muted = level === 0;
      syncVolume();
    });
    syncVolume();

    const back = el("backBtn");
    if (back) back.addEventListener("click", () => { video.currentTime = Math.max(0, video.currentTime - 5); });
    const fwd = el("fwdBtn");
    if (fwd) fwd.addEventListener("click", () => { video.currentTime = Math.min(video.duration || 0, video.currentTime + 5); });

    const expand = el("expandBtn");
    if (expand) expand.addEventListener("click", () => {
      if (video.requestFullscreen) video.requestFullscreen().catch(() => {});
    });

    const scrub = el("timelineScrub");
    if (scrub) scrub.addEventListener("input", () => { video.currentTime = Number(scrub.value) || 0; });

    ["timeupdate", "loadedmetadata", "play", "pause", "ended"].forEach((ev) => video.addEventListener(ev, syncPreview));
    syncPreview();
  }

  // ---------------------------------------------------------------------
  // TIMELINE — finished example clips, so the editor does not read as empty.
  // ---------------------------------------------------------------------
  function paintTimeline() {
    // The example project: Hook 3s + B-roll 6s + CTA 4s = 13s. ONE total drives
    // the ruler, every bar, the lane readouts and the lane marks, so a bar and the
    // mark above it cannot disagree. These are EXAMPLE clips in a view-only demo,
    // which is why the meta line says so rather than implying they are the
    // visitor's own work.
    const TOTAL = 13;
    const scale = timelineScalePx(TOTAL);

    const lanes = {
      video: [
        { name: "Hook", start: 0, dur: 3 },
        { name: "B-roll", start: 3, dur: 6 },
        { name: "CTA", start: 9, dur: 4 },
      ],
      audio: [{ name: "Track", start: 0, dur: 13 }],
      image: [],
      text: [{ name: "Caption", start: 0, dur: 13 }],
    };
    const trackIds = { video: "videoTrack", audio: "audioTrack", image: "imageTrack", text: "textTrack" };
    const markIds = { video: "videoLaneRuler", audio: "audioLaneRuler", image: "imageLaneRuler", text: "textLaneRuler" };
    const timeIds = { video: "videoLaneTime", audio: "audioLaneTime", image: "imageLaneTime", text: "textLaneTime" };

    // Same lane-colour source as the real Studio: `--lane` comes from
    // `.track[data-track="x"]` in studio.css, so the bar, its marks and its time
    // readout all inherit one colour and cannot drift apart.
    Object.keys(lanes).forEach((lane) => {
      const track = el(trackIds[lane]);
      const laid = lanes[lane];
      if (track) {
        if (!laid.length) {
          // An empty lane still paints its coloured outline, so all four bars are
          // visible from the first paint instead of the section reading as empty.
          track.innerHTML = '<div class="lane-empty" aria-hidden="true"></div>';
        } else {
          track.innerHTML = laid.map((c) => {
            const left = (c.start / TOTAL) * scale;
            const w = Math.max(TL_MIN_CLIP_PX, (c.dur / TOTAL) * scale);
            return `<div class="track-clip" data-track="${lane}"`
              + ` title="${esc(c.name)} · ${c.dur}s · starts ${fmtTime(c.start)}"`
              + ` style="left:${left.toFixed(1)}px;width:${w.toFixed(1)}px">`
              + `${esc(c.name)}<span class="clip-seconds">${c.dur}s</span></div>`;
          }).join("");
        }
      }
      renderDemoLane(markIds[lane], laid, TOTAL, scale);

      // The lane readout, in the Studio's own format: `starts X` for a single
      // clip, `a-b` for a span of several. fmtTimePrecise, not fmtTime - this is
      // the number a creator would dial an overlap in with.
      const timeEl = el(timeIds[lane]);
      if (timeEl) {
        if (!laid.length) { timeEl.textContent = "0:00"; }
        else if (laid.length === 1) { timeEl.textContent = `starts ${fmtTimePrecise(laid[0].start)}`; }
        else {
          const start = Math.min(...laid.map((c) => c.start));
          const end = Math.max(...laid.map((c) => c.start + c.dur));
          timeEl.textContent = `${fmtTimePrecise(start)}-${fmtTimePrecise(end)}`;
        }
      }
    });

    // The ruler lane reports the total - that is the scale's value.
    const timeLane = el("timeLaneTime");
    if (timeLane) timeLane.textContent = fmtTimePrecise(TOTAL);

    // The inner track area is widened to the computed scale (plus the label
    // column), exactly as studio.js does, so the shared ruler/lane positions mean
    // the same thing on both pages.
    const inner = el("timelineInner");
    if (inner) inner.style.width = `calc(${labelColPx()}px + ${Math.round(scale)}px)`;

    renderDemoRuler(TOTAL, scale);

    const empty = el("timelineEmpty");
    if (empty) empty.hidden = true;
    const meta = el("timelineMeta");
    if (meta) meta.textContent = "Example project · 3 clip(s) · 0:13 (demo data — nothing is saved)";

    // Zoom is local and harmless, so it stays interactive. It re-renders from the
    // scaled total rather than nudging font-size, so zooming means the same thing
    // here as it does in the Studio.
    // Zoom re-renders from the scaled total rather than nudging font-size, so
    // zooming means the same thing here as it does in the Studio. The listeners
    // are bound once (`dataset.wired`), so a re-render cannot stack duplicates.
    const rerender = () => paintTimeline();
    const zoom = el("zoomInBtn");
    if (zoom && !zoom.dataset.wired) { zoom.dataset.wired = "1"; zoom.addEventListener("click", () => { timelineZoom = Math.min(3, timelineZoom + 0.25); rerender(); }); }
    const zout = el("zoomOutBtn");
    if (zout && !zout.dataset.wired) { zout.dataset.wired = "1"; zout.addEventListener("click", () => { timelineZoom = Math.max(0.5, timelineZoom - 0.25); rerender(); }); }
  }

  // ---------------------------------------------------------------------
  // PROJECTS + ACTIVITY — clearly labelled as examples.
  // ---------------------------------------------------------------------
  function paintProjects() {
    const grid = el("projectGrid");
    if (!grid) return;
    const rows = [
      { name: "Neon LA — teardown", clips: 4, secs: 34 },
      { name: "Product drop — 3 hooks", clips: 3, secs: 21 },
    ];
    grid.innerHTML = rows.map((p) => `
      <article class="project-card" data-demo-project="1">
        <div class="project-thumbnail"><i class="fas fa-film"></i></div>
        <div class="project-info">
          <h4>${esc(p.name)}</h4>
          <p>${p.clips} clip(s) · ${fmtTime(p.secs)}</p>
          <span class="project-status completed">Example</span>
        </div>
      </article>`).join("");
    const empty = el("projectEmpty"); if (empty) empty.hidden = true;
    grid.querySelectorAll("[data-demo-project]").forEach((c) => {
      c.addEventListener("click", () => invite("open and edit a project"));
    });
  }

  function paintActivity() {
    const list = el("activityList");
    if (!list) return;
    const rows = [
      { icon: "fa-video", action: "Video generated", detail: "Neon LA — 5s cinematic", when: "Example" },
      { icon: "fa-closed-captioning", action: "Captions added", detail: "Auto captions, bottom", when: "Example" },
      { icon: "fa-rocket", action: "Published", detail: "TikTok + Instagram", when: "Example" },
    ];
    list.innerHTML = rows.map((r) => `
      <div class="activity-item">
        <i class="fas ${r.icon}"></i>
        <div><p><strong>${esc(r.action)}</strong> — ${esc(r.detail)}</p><span>${esc(r.when)}</span></div>
      </div>`).join("");
    const empty = el("activityEmpty"); if (empty) empty.hidden = true;
  }

  // ---------------------------------------------------------------------
  // VIEWS — dashboard and the stock gallery both work; app pages do not.
  // ---------------------------------------------------------------------
  function showView(view) {
    const dash = el("dashboardView");
    const gal = el("galleryTab");
    const wantGallery = view === "gallery";
    if (dash) dash.hidden = wantGallery;
    if (gal) gal.hidden = !wantGallery;
    const crumb = el("crumbActive");
    if (crumb) crumb.textContent = wantGallery ? "Stock Gallery" : "Creative Studio";
    document.querySelectorAll("#sidebarNav li").forEach((li) => {
      const v = li.getAttribute("data-view");
      li.classList.toggle("active", v === view || (view === "dashboard" && v === "dashboard"));
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function wireNav() {
    document.querySelectorAll("#sidebarNav li").forEach((li) => {
      li.addEventListener("click", () => {
        const href = li.getAttribute("data-href");
        if (href) { invite(`open ${li.textContent.trim()}`); return; }
        const v = li.getAttribute("data-view");
        if (v === "dashboard" || v === "studio" || v === "gallery") { showView(v); return; }
        // "My Library" group (and the inert heading): nothing is saved in the demo,
        // so there is no library to open. Say why rather than doing nothing - the
        // same answer the fenced buttons give.
        if (v && v.indexOf("library") === 0) invite("open your library");
      });
    });
    const link = document.querySelector('.gallery-link[data-view="gallery"]');
    if (link) link.addEventListener("click", (e) => { e.preventDefault(); showView("gallery"); });

    // The gallery is a separate view that hides the studio, so the back control is
    // the way out. In the demo it is simply a local view switch (studio.html wires
    // the same id to its own handler).
    const back = el("galleryBackBtn");
    if (back) back.addEventListener("click", () => showView("studio"));

    // Library search filters the ALREADY-LOADED catalogue locally. No backend call,
    // so it works without a session and teaches nothing false about the demo.
    [
      ["videoLibrarySearch", "videoLibrary"],
      ["photoLibrarySearch", "photoLibrary"],
    ].forEach(([inputId, gridId]) => {
      const input = el(inputId);
      const grid = el(gridId);
      if (!input || !grid) return;
      input.addEventListener("input", () => {
        const q = input.value.trim().toLowerCase();
        grid.querySelectorAll(".media-library-card").forEach((card) => {
          const text = (card.querySelector(".media-card-caption") || card).textContent.toLowerCase();
          card.style.display = !q || text.indexOf(q) !== -1 ? "" : "none";
        });
      });
    });

    document.querySelectorAll(".mobile-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        const v = tab.getAttribute("data-view");
        if (v === "settings") { invite("open Settings"); return; }
        document.querySelectorAll(".mobile-tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        showView(v);
      });
    });

    const mt = el("menuToggle");
    if (mt) mt.addEventListener("click", () => {
      const sb = el("sidebar");
      if (sb) sb.classList.toggle("open");
    });

    const more = el("studioLoadMore");
    if (more) more.addEventListener("click", () => invite("browse the full library"));
    const toggle = el("studioMediaToggle");
    if (toggle) toggle.addEventListener("click", () => invite("browse the full library"));
  }

  // ---------------------------------------------------------------------
  // OVERLAYS — the prompt panel and the model panel, same idiom as the Studio.
  //
  // The description box is `readonly` (a trigger, not an input), so it NEEDS the
  // prompt panel to be usable at all: without it a visitor could not type a prompt
  // anywhere. The panel is local-only - "Use this prompt" writes into #aiPrompt,
  // and the Generate button that would act on it is fenced.
  // ---------------------------------------------------------------------
  const MODEL_NOTES = {
    ltx_video: "Cheapest, charged as a flat price per video. Quick for drafts and ideas, but it is the weakest model here at drawing people - treat it as a preview, not a finished hero shot.",
    kling_standard: "The default. Priced per second. Chosen because it draws people and camera motion far more reliably than the cheap tier.",
    veo_fast: "The highest resolution on offer, priced per second, so it costs the most per clip. Best kept for the shots that matter most.",
    kling_standard_i2v: "Animates a still image you supply instead of starting from text alone.",
    veo_fast_i2v: "Animates a still image you supply, at the higher resolution.",
  };

  let modelsByKey = {};

  function modelFacts(m) {
    const tokens = m.tokens_needed;
    let line = "";
    if (tokens != null) {
      line = m.cost_type === "per_second" ? `${tokens} token(s)/second` : `${tokens} token(s)/video`;
    }
    const price = m.creator_price;
    return price ? (line ? `${line} · ${price}` : price) : line;
  }

  // The models payload is PUBLIC and read-only (GET /api/ai/models), and it is the
  // SAME endpoint the real Studio reads, so the demo shows the real model names,
  // the real token rates and the server's own availability verdict rather than
  // invented numbers. Nothing here is about the visitor's account.
  function loadModels() {
    const select = el("aiModel");
    if (!select) return;
    fetch(`${API_BASE}/api/ai/models`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("models"))))
      .then((models) => {
        const keys = Object.keys(models || {});
        if (!keys.length) return;
        modelsByKey = models;
        select.innerHTML = keys.map((key) => {
          const m = models[key];
          const price = m.tokens_needed != null ? ` — ${m.tokens_needed} token(s)` : "";
          // A model that cannot render is offered DISABLED with the server's own
          // reason, not as a normal choice.
          if (m.available === false) {
            const why = m.unavailable_reason ? ` — ${m.unavailable_reason}` : " — currently unavailable";
            return `<option value="${key}" disabled>${esc(m.name || key)}${esc(why)}</option>`;
          }
          return `<option value="${key}">${esc(m.name || key)}${esc(price)}</option>`;
        }).join("");
        if (models.kling_standard) select.value = "kling_standard";
        else if (models.ltx_video) select.value = "ltx_video";
        updateModelCost();
      })
      .catch(() => {
        // Honest failure: say the details are unavailable rather than showing a
        // picker that looks loaded but holds nothing.
        select.innerHTML = '<option value="">Model details unavailable</option>';
      });
  }

  function updateModelCost() {
    const out = el("aiModelCost");
    const select = el("aiModel");
    if (!out) return;
    const m = modelsByKey[(select && select.value) || ""];
    if (!m || m.tokens_needed == null) { out.textContent = "—"; return; }
    const n = m.tokens_needed;
    if (m.cost_type === "per_second") {
      const frames = Number((el("aiFrames") && el("aiFrames").value) || 120) || 120;
      const seconds = Math.max(1, Math.round(frames / 24));
      out.textContent = `${n} token(s)/sec · ~${n * seconds} for ${seconds}s`;
    } else {
      out.textContent = `${n} token(s)`;
    }
  }

  function renderModelOverlay() {
    const list = el("modelOverlayList");
    if (!list) return;
    const keys = Object.keys(modelsByKey || {});
    if (!keys.length) {
      list.innerHTML = '<p class="model-row-note">Model details are still loading. Try again in a moment.</p>';
      return;
    }
    list.innerHTML = keys.map((key) => {
      const m = modelsByKey[key] || {};
      const unavailable = m.available === false;
      const note = MODEL_NOTES[key] || "";
      const meta = [m.resolution || "", m.cost_type === "per_second" ? "priced per second" : "flat price per video"]
        .filter(Boolean).join(" · ");
      return `<div class="model-row${unavailable ? " is-unavailable" : ""}">`
        + '<div class="model-row-head">'
        + `<span class="model-row-name">${esc(m.name || key)}</span>`
        + `<span class="model-row-tokens">${esc(modelFacts(m))}</span>`
        + "</div>"
        + `<div class="model-row-meta">${esc(meta)}</div>`
        + (note ? `<p class="model-row-note">${esc(note)}</p>` : "")
        + (unavailable ? `<span class="model-row-flag">Currently unavailable — ${esc(m.unavailable_reason || "no working endpoint")}</span>` : "")
        + "</div>";
    }).join("");
  }

  function wireOverlays() {
    const promptOverlay = el("promptOverlay");
    const promptInput = el("promptOverlayInput");
    const promptBox = el("aiPrompt");

    const openPrompt = () => {
      if (!promptOverlay) return;
      if (promptInput) promptInput.value = (promptBox && promptBox.value) || "";
      promptOverlay.hidden = false;
      if (promptInput) promptInput.focus();
    };
    // `commit` separates "Use this prompt" from Cancel/dismiss: only a deliberate
    // save writes the text back into the box.
    const closePrompt = (commit) => {
      if (!promptOverlay) return;
      if (commit && promptBox && promptInput) promptBox.value = promptInput.value;
      promptOverlay.hidden = true;
    };

    // The box is a readonly textarea used as a button. `focus()` alone would raise
    // the on-screen keyboard on touch and do nothing else, so the click opens the
    // panel and focus goes to the real input inside it.
    if (promptBox) {
      promptBox.addEventListener("click", openPrompt);
      promptBox.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPrompt(); }
      });
    }
    const pSave = el("promptOverlaySave");
    const pCancel = el("promptOverlayCancel");
    const pClose = el("promptOverlayClose");
    if (pSave) pSave.addEventListener("click", () => closePrompt(true));
    if (pCancel) pCancel.addEventListener("click", () => closePrompt(false));
    if (pClose) pClose.addEventListener("click", () => closePrompt(false));
    if (promptOverlay) {
      // Click the dimmed backdrop (never the card) to dismiss.
      promptOverlay.addEventListener("click", (e) => { if (e.target === promptOverlay) closePrompt(false); });
    }

    const modelOverlay = el("modelOverlay");
    const openModel = () => {
      if (!modelOverlay) return;
      renderModelOverlay();
      modelOverlay.hidden = false;
      const c = el("modelOverlayClose"); if (c) c.focus();
    };
    const closeModel = () => { if (modelOverlay) modelOverlay.hidden = true; };
    const mInfo = el("aiModelInfoBtn");
    const mClose = el("modelOverlayClose");
    const toggleModel = () => {
      // Owner 2026-10-10: the Model pill expands the panel INLINE (mirrors the
      // Studio), so the click TOGGLES it; hover-to-open is gone with it.
      if (!modelOverlay) return;
      if (modelOverlay.hidden) openModel(); else closeModel();
      if (mInfo) mInfo.setAttribute("aria-expanded", modelOverlay.hidden ? "false" : "true");
    };
    if (mInfo) mInfo.addEventListener("click", toggleModel);
    if (mClose) mClose.addEventListener("click", closeModel);

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (promptOverlay && !promptOverlay.hidden) { closePrompt(false); return; }
      if (modelOverlay && !modelOverlay.hidden) closeModel();
    });

    const select = el("aiModel");
    const frames = el("aiFrames");
    if (select) select.addEventListener("change", updateModelCost);
    if (frames) frames.addEventListener("change", updateModelCost);

    loadModels();
  }

  // ---------------------------------------------------------------------
  // THE FENCE. Everything that would create, spend or navigate away is caught
  // here, in the capture phase, so no other listener can act first.
  // ---------------------------------------------------------------------
  // TYPE OF TEXT - TAB ROW (owner 2026-09-23: "the text on video tools do not have
  // a text selector tab to show the different types to select from").
  //
  // The tabs are VISUALLY live here because selecting a type changes nothing but this
  // strip's own selection state - it is part of what the page looks like. The action
  // behind it (Add text) is already fenced, so a visitor sees the control and is told
  // to sign up if they try to USE it. Note `[data-text-type]` is deliberately NOT in
  // BLOCKED: blocking it would make the demo's own control look broken.
  function wireTextTypeTabs() {
    const tabs = document.querySelectorAll(".text-type-tab");
    if (!tabs.length) return;
    const hidden = el("textOverlayType");
    const select = (tab) => {
      if (hidden) hidden.value = tab.getAttribute("data-text-type") || "caption";
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-checked", on ? "true" : "false");
        t.setAttribute("tabindex", on ? "0" : "-1");
      });
    };
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => select(tab));
      tab.addEventListener("keydown", function (e) {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (step === undefined && e.key !== "Home" && e.key !== "End") return;
        e.preventDefault();
        const list = Array.prototype.slice.call(tabs);
        let next;
        if (e.key === "Home") next = 0;
        else if (e.key === "End") next = list.length - 1;
        else next = (list.indexOf(tab) + step + list.length) % list.length;
        select(list[next]);
        list[next].focus();
      });
    });
  }

  const BLOCKED = [
    "#aiGenerateBtn", "#saveBtn", "#publishBtn", "#buyTokensBtn",
    "#newProjectBtn", "#importBtn", "#viewAllProjects", "#addTextBtn",
    ".btn-package", ".tool-btn", ".platform-btn", ".btn-buy-tokens",
    "#searchBtn", "#notifyBtn", "#helpBtn",
    // The stock cards' Add-to-project buttons (data-add-index) exist because the
    // demo now renders the Studio's card anatomy. Adding to a project is a WRITE,
    // so they belong in the fence: without an entry here the click would fall
    // through to the card's own handler and just load the preview, i.e. the
    // button would look real and silently do the wrong thing.
    "[data-add-index]",
  ];

  const LABELS = [
    ["#aiGenerateBtn", "generate a video"],
    ["#saveBtn", "save a project"],
    ["#publishBtn", "publish to your platforms"],
    ["#buyTokensBtn", "buy tokens"],
    [".btn-buy-tokens", "buy tokens"],
    [".btn-package", "buy tokens"],
    ["#newProjectBtn", "start a project"],
    ["#importBtn", "import your own media"],
    ["#viewAllProjects", "see all your projects"],
    ["#addTextBtn", "put text on a video"],
    [".tool-btn", "use the editing tools"],
    [".platform-btn", "connect a platform"],
    ["#searchBtn", "search your library"],
    ["#notifyBtn", "see notifications"],
    ["#helpBtn", "open help"],
    ["[data-add-index]", "add media to a project"],
  ];

  function labelFor(node) {
    for (const [sel, label] of LABELS) { if (node.matches(sel)) return label; }
    return "";
  }

  function fence() {
    // Controls that only OPEN a panel or change local view state are not writes,
    // so they are exempted and allowed to reach their own handler. Without this the
    // capture-phase fence would swallow the click and the demo's Music library
    // button would look dead. Everything that would search or WRITE stays fenced.
    const localOnly = (node) => node.hasAttribute("data-demo-local");

    document.addEventListener("click", (e) => {
      const hit = e.target.closest(BLOCKED.join(","));
      if (!hit) return;
      if (localOnly(hit)) return;
      e.preventDefault();
      e.stopPropagation();
      invite(labelFor(hit));
    }, true);

    // Submitting anything is out too.
    document.addEventListener("submit", (e) => { e.preventDefault(); invite("save your work"); }, true);

    // Keyboard users get the same answer as mouse users.
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const hit = e.target.closest && e.target.closest(".btn-package,.tool-btn,.platform-btn");
      if (!hit) return;
      if (localOnly(hit)) return;
      e.preventDefault();
      invite(labelFor(hit));
    }, true);
  }

  // ---------------------------------------------------------------------
  // MUSIC LIBRARY (demo mirror of the Studio's panel).
  //
  // The real Studio opens a live browser here: search, All/Oldies/Modern filters,
  // preview, and Add to track. The demo mirrors the PANEL - same title, same
  // controls, same licence wording - because the owner's standing rule is that the
  // demo must look like the real studio.
  //
  // What it does NOT do is invent tracks. The catalogue endpoint is session-gated
  // and the demo has no session or local copy, so the results area says so plainly
  // instead of showing example rows. Fake tracks would teach a visitor something
  // false about what the library contains.
  //
  // Opening the panel is not a write, so the Library button and Close are exempted
  // from the fence via `data-demo-local`; Search, the filters and anything that
  // would add music stay fenced and answer with the sign-up invite. That is the
  // convention this page already uses for every other studio control.
  // ---------------------------------------------------------------------
  function wireMusicLibrary() {
    const box = el("musicLibBox");
    const pop = el("musicLibPop");
    if (!box || !pop) return;
    const query = el("musicLibQuery");
    const open = () => box.classList.add("is-open");
    const close = () => {
      // Move focus out before hiding: `visibility: hidden` takes the panel out of
      // the accessibility tree, so leaving focus inside it strands a keyboard user
      // in a region they can no longer see. Blur rather than focusing the search
      // input, which would re-fire the open handler and undo the close.
      if (pop.contains(document.activeElement) && document.activeElement.blur) {
        document.activeElement.blur();
      }
      box.classList.remove("is-open");
    };
    // The Audio group's Library button TOGGLES the panel, exactly as the real
    // Studio's does now that the box lives permanently in the rail. It carries
    // `data-demo-local` so the fence lets the click through.
    const trigger = document.querySelector("[data-music-open]");
    if (trigger) {
      trigger.addEventListener("click", () => {
        box.classList.contains("is-open") ? close() : open();
      });
    }
    if (query) query.addEventListener("focus", open);
    // Close is not a write, so it must actually close rather than invite.
    const closeBtn = el("musicLibClose");
    if (closeBtn) closeBtn.addEventListener("click", close);
    // Enter in the search box is the other way in; give it the same answer as the
    // Search button rather than letting the keystroke do nothing.
    if (query) query.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      invite("search the music library");
    });
    // A keyboard way out of the overlay, same as the real Studio.
    pop.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      close();
    });
  }

  // ---------------------------------------------------------------------
  // BACKGROUND THEME (demo mirror of the Studio's swatch box).
  //
  // The Studio writes ONE page variable (`--studio-surface`) that only the background
  // reads; tool boxes colour themselves from `--group`/`--group-ink`, so a theme cannot
  // recolour a tool. That is held by construction in the shared stylesheet, which this
  // page also loads - so the demo cannot drift from that constraint.
  //
  // Changing the background is local view state, not a write, so it is allowed to work
  // rather than being fenced. It is deliberately NOT persisted: this page promises
  // nothing is saved, and a stored theme here must not leak into the real Studio.
  // ---------------------------------------------------------------------
  const THEME_SURFACES = {
    default: "#F7F7FB",
    slate: "#EEF1F7",
    mint: "#EAF6F0",
    sand: "#F7F1E8",
    rose: "#FBEDF1",
    sky: "#E9F2FC",
  };

  function applyDemoTheme(name) {
    const key = THEME_SURFACES[name] ? name : "default";
    document.documentElement.setAttribute("data-studio-theme", key);
    document.documentElement.style.setProperty("--studio-surface", THEME_SURFACES[key]);
    document.querySelectorAll(".studio-theme-swatch").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.theme === key));
    });
  }

  function wireTheme() {
    const row = el("themeSwatches");
    if (!row) return;
    row.addEventListener("click", (e) => {
      const btn = e.target.closest(".studio-theme-swatch");
      if (!btn) return;
      applyDemoTheme(btn.dataset.theme);
      showToast(`Background theme: ${btn.getAttribute("title") || btn.dataset.theme}.`);
    });
  }

  // ---------------------------------------------------------------------
  // ---------------------------------------------------------------------
  // AI TOOLS (sidebar) — demo mirror of the Studio.
  // Owner 2026-10-10: the AI Tools box lives in the editor's RIGHT RAIL on both
  // pages (under the model box). Expanding the group and revealing the Colour-grade
  // list are LOCAL view state,
  // so they work in the demo; applying any tool is a write, so those rows answer
  // with the sign-up invite (the same fence the editor buttons used). The nested
  // grade presets are example "looks" — the live studio reads the real list from
  // the server, so the demo labels them as examples rather than quoting them.
  // ---------------------------------------------------------------------
  function wireAiToolsBar() {
    const bar = el("aiToolsBar");
    const item = el("aiToolsPanelItem");
    const menu = el("aiToolsMenu");
    if (!bar || !item) return;

    bar.setAttribute("aria-controls", "aiToolsPanelItem");
    bar.setAttribute("aria-expanded", "false");

    function setOpen(open) {
      item.hidden = !open;
      bar.classList.toggle("is-open", open);
      bar.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) {
        const c = el("aiToolsOverlayClose");
        if (c) c.focus();
      }
    }
    const toggle = () => setOpen(item.hidden);
    bar.addEventListener("click", toggle);
    // AI Tools is an overlay POPUP: close via X, backdrop, or Escape.
    const aiClose = el("aiToolsOverlayClose");
    if (aiClose) aiClose.addEventListener("click", () => setOpen(false));
    item.addEventListener("click", (e) => { if (e.target === item) setOpen(false); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !item.hidden) setOpen(false);
    });

    if (!menu) return;
    // Clicks inside the panel are not sidebar navigation; stop them reaching the
    // generic `#sidebarNav li` loop in wireNav().
    menu.addEventListener("click", (e) => {
      if (e.target.closest("a")) return; // let the link reach its own handler
      e.stopPropagation();
    });

    const GRADE_LABELS = { broll: "generate B-roll", captions: "add auto captions", enhance: "enhance a video" };
    menu.querySelectorAll(".ai-tools-subitem[data-ai-tool]").forEach((row) => {
      row.addEventListener("click", () => {
        const tool = row.getAttribute("data-ai-tool");
        if (tool === "grade") {
          const sub = el("aiGradeSub");
          if (!sub) return;
          const open = sub.hidden;
          sub.hidden = !open;
          row.classList.toggle("is-open", open);
          row.setAttribute("aria-expanded", open ? "true" : "false");
          return;
        }
        invite(GRADE_LABELS[tool] || "use the AI tools");
      });
    });
    menu.querySelectorAll("[data-grade]").forEach((li) => {
      li.addEventListener("click", (e) => { e.stopPropagation(); invite("apply a colour grade"); });
    });
  }

  // Owner 2026-10-10 (19:22Z): the Help "?" opens a description box on the demo too.
  // studio-help.js provides the SAME panel studio.html uses (textarea #shQ + "Ask the
  // assistant" -> /api/ai/chat). The button is exempted from the sign-up fence via
  // data-demo-local (it only OPENS a panel, which is not a write). /api/ai/chat is
  // session-gated, so an anonymous demo visitor gets the panel and an honest
  // "unavailable" answer - no fabricated reply, and no tokens spent.
  function wireHelp() {
    const btn = el("helpBtn");
    if (!btn) return;
    btn.addEventListener("click", () => {
      if (window.StudioHelp) window.StudioHelp.open();
      else invite("open the help box");
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    paintIdentity();
    wirePreview();
    wireNav();
    wireAiToolsBar();
    wireOverlays();
    wireTextTypeTabs();
    wireMusicLibrary();
    wireTheme();
    wireHelp();
    paintProjects();
    paintActivity();
    fence();
    loadCatalogue();
    // Owner 2026-10-10: "My Library" control beside the Describe box. Nothing is
    // saved in the demo, so it answers with the sign-up invite.
    const aiMyLibraryBtn = el("aiMyLibraryBtn");
    if (aiMyLibraryBtn) aiMyLibraryBtn.addEventListener("click", () => invite("open your library"));
  });
})();
